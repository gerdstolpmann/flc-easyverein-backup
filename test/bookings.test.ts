import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { save_bookings, type Booking } from '../src/bookings';
import { save_master_data } from '../src/master_data';
import { make_invoice } from './make_invoice';

const API = "https://easyverein.com/api/v3.0";
const PLAN = API + "/accounting-plan/1";
const BOOKINGS = API + "/booking?date__gt=2024-12-31&limit=100";

let root: string;
let responses: Record<string, unknown>;
let mock: ReturnType<typeof vi.fn>;

function list(...results: unknown[]) {
    return { next: null, results };
}

function booking(fields: Partial<Booking>): Booking {
    return {
        id: 1, delete_after_date: null, related_invoice: [], amount: "1.00",
        bank_account: API + "/bank-account/10", billing_account: API + "/billing-account/20",
        description: "", date: "2026-01-13T00:00:00+01:00", receiver: "", billing_id: "",
        booking_project: null, sphere: 4, ...fields,
    };
}

beforeEach(async () => {
    root = await fs.mkdtemp(path.join(os.tmpdir(), "easyverein-"));
    responses = {
        [API + "/billing-account?skr=42&number__gte=10000&number__lte=99999&accounting_plan__isnull=false&limit=100"]: list(
            { id: 21, org: API + "/organization/1", delete_after_date: null, name: "Eigenes", number: 42001, default_sphere: 4, accounting_plans: [PLAN] },
            { id: 20, org: null, delete_after_date: null, name: "Erlöse", number: 42000, default_sphere: null, accounting_plans: [PLAN] },
            { id: 23, org: null, delete_after_date: null, name: "Nicht aktiviert", number: 42003, default_sphere: null, accounting_plans: [] },
            { id: 22, org: API + "/organization/1", delete_after_date: "2027-01-01", name: "Weg", number: 42002, default_sphere: null, accounting_plans: [PLAN] }),
        [API + "/bank-account?limit=100"]: list(
            { id: 10, delete_after_date: null, name: "Giro", billing_account: API + "/billing-account/99", startsaldo: "5.00", iban: "DE1" },
            { id: 11, delete_after_date: null, name: "Bar", billing_account: null, startsaldo: "0.00", iban: "" }),
        [API + "/booking-project?limit=100"]: list(
            { id: 30, delete_after_date: null, name: "Fetish Flat", short: "FF" }),
        // nicht in der Liste, wird einzeln abgerufen
        [API + "/billing-account/99"]: { id: 99, org: null, delete_after_date: null, name: "Bank", number: 18000, default_sphere: null },
    };
    mock = vi.fn(async (url: string) =>
        url in responses ? Response.json(responses[url]) : new Response("", { status: 404 }));
    vi.stubGlobal("fetch", mock);
});

afterEach(async () => {
    vi.unstubAllGlobals();
    await fs.rm(root, { recursive: true });
});

async function read(name: string): Promise<string> {
    return await fs.readFile(path.join(root, name), "utf8");
}

test("Stammdaten", async () => {
    await save_master_data("k", root);
    expect(JSON.parse(await read("Kontenplan.json"))).toEqual([
        { number: 42000, name: "Erlöse", is_custom: false, default_sphere: null },
        { number: 42001, name: "Eigenes", is_custom: true, default_sphere: 4 },
    ]);
    expect(JSON.parse(await read("Bankkonten.json"))).toEqual([
        { name: "Giro", billing_account: 18000, startsaldo: "5.00", iban: "DE1" },
        { name: "Bar", billing_account: null, startsaldo: "0.00", iban: null },
    ]);
    expect(JSON.parse(await read("Projekte.json"))).toEqual([{ name: "Fetish Flat", short: "FF" }]);
});

test("Buchungen nach Jahr als CSV", async () => {
    responses[API + "/invoice/77"] = make_invoice({ id: 77, inv_number: "ALT-1", date: "2024-12-30" });
    responses[BOOKINGS] = list(
        booking({ id: 3, date: "2026-02-01T00:00:00+01:00", amount: "-1779.70", sphere: 2,
                  description: 'Text; mit "Zitat"\nund Umbruch', billing_id: "T1",
                  booking_project: API + "/booking-project/30",
                  related_invoice: [API + "/invoice/5", API + "/invoice/77"] }),
        booking({ id: 2, receiver: "Müller" }),
        booking({ id: 4, date: "2025-12-31T00:00:00+01:00", billing_account: null, related_invoice: [API + "/invoice/77"] }),
        // alle folgenden werden ausgelassen
        booking({ id: 5, description: "WEG", delete_after_date: "2027-01-01" }),
        booking({ id: 6, description: "WEG", billing_account: null }),
        booking({ id: 7, description: "WEG", date: "2024-12-31T00:00:00+01:00" }));
    let data = await save_master_data("k", root);
    mock.mockClear();
    expect(await save_bookings("k", root, 2025, 2026, data, new Map([[5, "R-1-5"]]))).toBe(3);

    let header = "\ufeffDatum;Bankkonto;Buchungskonto;Betrag;Projekt;Sphäre;Buchungstext;Gegenkonto;Transaktionsnummer;Belege\r\n";
    expect(await read("2025/Buchungen.csv")).toBe(header + "2025-12-31;Giro;;1,00;;4;;;;ALT-1\r\n");
    expect(await read("2026/Buchungen.csv")).toBe(header
        + "2026-01-13;Giro;42000;1,00;;4;;Müller;;\r\n"
        + '2026-02-01;Giro;42000;-1779,70;FF;2;"Text; mit ""Zitat""\nund Umbruch";;T1;R-1-5, ALT-1\r\n');
    // der ältere Beleg wird nur einmal abgerufen
    expect(mock.mock.calls.map(([url]) => url)).toEqual([BOOKINGS, API + "/invoice/77"]);
});

test("ein Jahr ohne Buchungen ergibt nur die Kopfzeile", async () => {
    responses[BOOKINGS] = list();
    let data = await save_master_data("k", root);
    expect(await save_bookings("k", root, 2025, 2026, data, new Map())).toBe(0);
    expect((await read("2026/Buchungen.csv")).split("\r\n")).toHaveLength(2);
});
