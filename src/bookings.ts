import * as path from 'node:path';
import { API, api_get, api_get_list, id_from_url, year_from_date } from './api';
import { write_csv } from './files';
import { invoice_name, type Invoice } from './invoices';
import type { MasterData } from './master_data';

/** Buchung, wie sie der booking-Endpunkt liefert (nur die benutzten Felder). */
export interface Booking {
    id: number;
    delete_after_date: string | null;
    related_invoice: string[];
    amount: string;
    bank_account: string | null;
    billing_account: string | null;
    description: string | null;
    date: string;
    receiver: string | null;
    billing_id: string | null;
    booking_project: string | null;
    sphere: number | null;
}

const HEADER = [
    "Datum",
    "Bankkonto",
    "Buchungskonto",
    "Betrag",
    "Projekt",
    "Sphäre",
    "Buchungstext",
    "Gegenkonto",
    "Transaktionsnummer",
    "Belege",
];

/** Schreibt für jedes Jahr ab `min_year` die Datei $jahr/Buchungen.csv neu und
 *  liefert die Anzahl der Buchungen. `invoice_names` enthält zu den IDs der
 *  gesicherten Belege die Dateinamen ohne Endung. */
export async function save_bookings(key: string, root: string, min_year: number, max_year: number,
                                    data: MasterData, invoice_names: Map<number, string>): Promise<number> {
    let all = await api_get_list<Booking>(key, `${API}/booking?date__gt=${min_year-1}-12-31&limit=100`);
    // Das Jahr hier noch einmal prüfen, unabhängig vom Filter der API.
    let bookings = all.filter((b) => is_relevant(b) && parseInt(year_from_date(b.date)) >= min_year);
    bookings.sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);

    let rows_by_year = new Map<string, string[][]>();
    for (let year = min_year; year <= max_year; year++) {
        rows_by_year.set(String(year), []);
    }
    let names = new Map(invoice_names);
    for (let booking of bookings) {
        let year = year_from_date(booking.date);
        let rows = rows_by_year.get(year) ?? [];
        rows.push(await get_row(key, booking, data, names));
        rows_by_year.set(year, rows);
    }
    for (let [year, rows] of rows_by_year) {
        await write_csv(path.join(root, year, "Buchungen.csv"), [HEADER, ...rows]);
    }
    return bookings.length;
}

/** Nicht gesichert werden Buchungen im Papierkorb sowie solche ohne Konto und
 *  ohne zugeordnete Belege. */
function is_relevant(booking: Booking): boolean {
    return booking.delete_after_date == null
        && (booking.billing_account != null || booking.related_invoice.length > 0);
}

async function get_row(key: string, booking: Booking, data: MasterData,
                       names: Map<number, string>): Promise<string[]> {
    let bank_account = booking.bank_account == null
        ? null : await data.bank_accounts.get(booking.bank_account);
    let billing_account = booking.billing_account == null
        ? null : await data.billing_accounts.get(booking.billing_account);
    let project = booking.booking_project == null
        ? null : await data.projects.get(booking.booking_project);
    let invoices: string[] = [];
    for (let url of booking.related_invoice) {
        let id = id_from_url(url);
        let name = names.get(id);
        if (name == null) {
            // z.B. ein Beleg aus einem älteren Jahr, der nicht gesichert wird
            name = invoice_name(await (await api_get(key, url)).json() as Invoice);
            names.set(id, name);
        }
        invoices.push(name);
    }
    return [booking.date.substring(0, 10),
            bank_account?.name ?? "",
            billing_account == null ? "" : String(billing_account.number),
            booking.amount.replace(".", ","),
            project == null ? "" : project.short || project.name,
            booking.sphere == null ? "" : String(booking.sphere),
            booking.description ?? "",
            booking.receiver ?? "",
            booking.billing_id ?? "",
            invoices.join(", ")
           ];
}
