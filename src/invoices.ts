// TODO
// - API-Token automatisch nach 14 Tagen erneuern (get-token-Endpunkt)
// - Nebendatensätze auch speichern (und ggf. auch löschen):
//   * Buchung (related_booking)
//   * Adresse (related_address)
//   * Anhänge (unklar, wie das geht)

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { api_get, api_get_list, id_from_url } from './api';

/** Beleg, wie ihn der invoice-Endpunkt liefert (nur die benutzten Felder). */
export interface Invoice {
    id: number;
    delete_after_date: string | null;
    path: string | null;
    related_address: string | null;
    canceled_invoice: string | null;
    invoice_items: string[];
    date: string;
    inv_number: string | null;
    receiver: string;
    description: string;
    closing_description: string;
    total_price: string;
    kind: string;
    mode: string;
    is_draft: boolean;
    is_template: boolean;
    is_request: boolean;
    is_receipt: boolean;
}

/** Belegzeile, wie sie der invoice-item-Endpunkt liefert. */
interface InvoiceItem {
    title: string;
    description: string;
    total_price: number | string;
}

/** Inhalt von $data/$jahr/$nummer.json */
interface SavedInvoice {
    id: number;
    inv_number: string | null;
    date: string;
    kind: string;
    is_receipt: boolean;
    description: string;
    closing_description: string;
    invoice_items: { title: string, description: string, total_price: string }[];
    total_price: string;
    related_address: number | null;
    receiver: string;
    canceled_invoice: number | null;
}

interface InvoiceFile {
    suffix: string;
    body: Uint8Array;
}

/** Holt alle Belege ab dem 1. Januar von `min_year`. */
export async function get_invoices(key: string, min_year: number): Promise<Invoice[]> {
    let date_gt = "" + (min_year-1) + "-12-31";
    return await api_get_list(key, `https://easyverein.com/api/v3.0/invoice?date__gt=${date_gt}&limit=100`);
}

/** Entwürfe, Vorlagen, Anträge, Angebote sowie Belege im Papierkorb werden
 *  nicht gesichert. */
export function is_relevant(doc: Invoice): boolean {
    return doc.mode === "invoice"
        && !doc.is_draft
        && !doc.is_template
        && !doc.is_request
        && doc.delete_after_date == null;
}

/** Sichert die Belege, die noch nicht vorhanden sind, und liefert deren
 *  Anzahl. */
export async function save_new_invoices(key: string, root: string, docs: Invoice[]): Promise<number> {
    let count = 0;
    for (let doc of docs) {
        if (is_relevant(doc) && await save_invoice(key, root, doc)) {
            count++;
        }
    }
    return count;
}

/** Liefert false, wenn der Beleg bereits gesichert ist. */
async function save_invoice(key: string, root: string, doc: Invoice): Promise<boolean> {
    let dir = path.join(root, year_from_date(doc.date));
    let base = await find_free_name(dir, doc);
    if (base == null) {
        return false;
    }
    let saved = await get_saved_invoice(key, doc);
    let image = doc.path ? await get_invoice_file(key, doc.path) : null;
    await fs.mkdir(dir, { recursive: true });
    // Die JSON-Datei kommt zuletzt: existiert sie, ist der Beleg vollständig.
    if (image != null) {
        await write_file(path.join(dir, `${base}-Bild${image.suffix}`), image.body);
    }
    await write_file(path.join(dir, `${base}.json`), JSON.stringify(saved, null, 2) + "\n");
    return true;
}

/** Bestimmt den Dateinamen ohne Endung, oder null, wenn der Beleg bereits
 *  gesichert ist. Belegnummern können vom Lieferanten stammen und sind daher
 *  nicht unbedingt eindeutig. Ist der Name schon durch einen anderen Beleg
 *  belegt, wird die ID angehängt. */
async function find_free_name(dir: string, doc: Invoice): Promise<string | null> {
    let name = safe_filename(doc.inv_number ?? "") || String(doc.id);
    for (let base of [name, `${name}-${doc.id}`]) {
        let id = await read_saved_id(path.join(dir, `${base}.json`));
        if (id == null) {
            return base;
        }
        if (id === doc.id) {
            return null;
        }
    }
    throw new Error(`no free file name for invoice ${doc.inv_number} (id=${doc.id})`);
}

async function read_saved_id(filename: string): Promise<number | null> {
    let text: string;
    try {
        text = await fs.readFile(filename, "utf8");
    } catch (e) {
        if (e instanceof Error && "code" in e && e.code === "ENOENT") {
            return null;
        }
        throw e;
    }
    try {
        return (JSON.parse(text) as SavedInvoice).id;
    } catch (e) {
        throw new Error(`invalid JSON in ${filename}`, { cause: e });
    }
}

/** Ersetzt Zeichen, die in Dateinamen nicht erlaubt oder problematisch sind. */
export function safe_filename(name: string): string {
    return name.trim().replace(/[\x00-\x1f\x7f/\\:*?"<>|]/g, "_").replace(/^\./, "_");
}

async function get_saved_invoice(key: string, doc: Invoice): Promise<SavedInvoice> {
    let items: SavedInvoice["invoice_items"] = [];
    for (let url of doc.invoice_items) {
        let item = await (await api_get(key, url)).json() as InvoiceItem;
        items.push({ title: item.title,
                     description: item.description,
                     // kommt als Zahl, der Gesamtbetrag dagegen als String
                     total_price: Number(item.total_price).toFixed(2)
                   });
    }
    return { id: doc.id,
             inv_number: doc.inv_number,
             date: doc.date,
             kind: doc.kind,
             is_receipt: doc.is_receipt,
             description: doc.description,
             closing_description: doc.closing_description,
             invoice_items: items,
             total_price: doc.total_price.replace(/^-/, ""),
             related_address: doc.related_address == null ? null : id_from_url(doc.related_address),
             receiver: doc.receiver,
             canceled_invoice: doc.canceled_invoice == null ? null : id_from_url(doc.canceled_invoice)
           };
}

async function get_invoice_file(key: string, doc_path: string): Promise<InvoiceFile> {
    // NB. This requires that a cookie is already set!
    let url = new URL(doc_path.replaceAll("#", "%23")).toString();
    let r = await api_get(key, url);
    let ty = r.headers.get("Content-Type");
    if (ty == null) {
        throw new Error(`no Content-Type in response: url=${url}`);
    }
    if (ty.startsWith("text/html")) {
        // vermutlich eine Login- oder Fehlerseite
        throw new Error(`got an HTML page instead of an image: url=${url}`);
    }
    return { suffix: suffix_from_content_type(ty),
             body: new Uint8Array(await r.arrayBuffer())
           };
}

function suffix_from_content_type(ty: string): string {
    let semi = ty.indexOf(";");
    if (semi >= 0) {
        ty = ty.substring(0, semi);
    };
    let suffix = ".data";
    switch (ty.trim()) {
    case "application/pdf":
        suffix = ".pdf";
        break;
    case "application/xml":
        suffix = ".xml";
        break;
    case "image/jpeg":
        suffix = ".jpeg";
        break;
    case "image/png":
        suffix = ".png";
        break;
    case "image/tiff":
        suffix = ".tiff";
        break;
    };
    return suffix
}

function year_from_date(date: string): string {
    let m = date.match(/^([0-9]{4})-[0-9]{2}-[0-9]{2}$/);
    if (m == null) {
        throw new Error("cannot parse date: " + date);
    };
    return m[1]!;
}

/** Schreibt über eine temporäre Datei, damit nach einem Abbruch keine halbe
 *  Datei unter dem endgültigen Namen liegt. */
async function write_file(filename: string, content: string | Uint8Array): Promise<void> {
    let tmp = filename + ".tmp";
    await fs.writeFile(tmp, content);
    await fs.rename(tmp, filename);
}
