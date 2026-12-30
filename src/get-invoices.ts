#!/usr/bin/env node

// TODO
// - API-Token in Datei speichern (config/key.json)
//   automatisch nach 14 Tagen erneuern (get-token-Endpunkt)
// - Minimales Jahr in Datei speichern (config/config.json)
// - Nebendatensätze auch speichern (und ggf. auch löschen):
//   * Buchung (related_booking)
//   * Adresse (related_address)
//   * Anhänge (unklar, wie das geht)
// - nur mode=="invoice" speichern (nicht draft, request, template)


import { printf } from 'fast-printf';
//import { parseSetCookie } from 'set-cookie-parser';
import * as fs from 'node:fs/promises';
import { URL } from 'node:url';

//let cookies = {};

/** Beleg, wie ihn der invoice-Endpunkt liefert. Nur die hier benutzten Felder
 *  sind typisiert; gespeichert wird immer das vollständige Objekt. */
interface Invoice {
    date: string;
    inv_number: string;
    path: string;
    [field: string]: unknown;
}

/** Eine Seite einer paginierten API-Antwort. */
interface Page<T> {
    next: string | null;
    results: T[];
}

interface InvoiceFile {
    suffix: string;
    body: Uint8Array;
}

interface SimpleDate {
    year: number;
    month: number;
    day: number;
}

async function get_invoices_loop(key: string, min_year: number): Promise<Invoice[]> {
    let date_gt = "" + (min_year-1) + "-12-31";
    let url: string | null = "https://easyverein.com/api/v3.0/invoice?date__gt=" + date_gt;
    let headers = {
        "Authorization": "Bearer " + key
    };
    let docs: Invoice[] = [];
    while (url != null) {
        let r: Response = await fetch(url, { headers });
        if (!r.ok) {
            let status = r.status;
            throw new Error(`HTTP not successful: status=${status}, url=${url}`);
        }
        //let new_cookies = parseSetCookie(r);
        //for (let c of new_cookies) {
        //    cookies[c.name] = c;
        //};
        
        let j = await r.json() as Page<Invoice>;
        console.log(r.headers);
        let results = j.results;
        if (!Array.isArray(results)) {
            throw new Error(`did not get an array back: url=${url}`);
        }
        docs.push(...results);
        url = j.next;
    }
    console.log(docs);
    return docs;
}

async function get_invoice_file(key: string, doc: Invoice): Promise<InvoiceFile> {
    // NB. This requires that a cookie is already set!
    let url = new URL(doc.path.replaceAll("#", "%23"));
    let headers = {
        "Authorization": "Bearer " + key
    };
    console.log(url.toString());
    let r = await fetch(url.toString(), { headers });
    if (!r.ok) {
        let status = r.status;
        throw new Error(`HTTP not successful: status=${status}, url=${url}`);
    }
    let ty = r.headers.get("Content-Type");
    if (ty == null) {
        throw new Error(`no Content-Type in response: url=${url}`);
    }
    let suffix = suffix_from_content_type(ty);
    let body = new Uint8Array(await r.arrayBuffer());
    return { suffix: suffix,
             body: body
           };
}

function suffix_from_content_type(ty: string): string {
    let semi = ty.indexOf(";");
    if (semi >= 0) {
        ty = ty.substring(0, semi);
    };
    let suffix = ".data";
    switch (ty) {
    case "application/pdf":
        suffix = ".pdf";
        break;
    case "application/xml":
        suffix = ".xml";
        break;
    case "image/jpeg":
        suffix = ".jpg";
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

function parse_date(date: string): SimpleDate {
    let m = date.match(/^([0-9]+)-([0-9]+)-([0-9]+)$/);
    if (m == null) {
        throw new Error("cannot parse date: " + date);
    };
    return { year: parseInt(m[1]!),
             month: parseInt(m[2]!),
             day: parseInt(m[3]!)
           };
}

async function save_invoice(root: string, doc: Invoice): Promise<void> {
    let doc_str = JSON.stringify(doc);
    let date = parse_date(doc.date);
    let filename = printf("%s/%04d/%04d%02d%02d-%s.json", root, date.year, date.year, date.month, date.day, doc.inv_number);
    let f = await fs.open(filename, "w");
    await f.write(doc_str);
    await f.close();
}

async function save_invoices(root: string, docs: Invoice[]): Promise<void> {
    for (let doc of docs) {
        await save_invoice(root, doc);
    }
}

async function save_invoice_image(root: string, doc: Invoice, img_bytes: Uint8Array, img_suffix: string): Promise<void> {
    let date = parse_date(doc.date);
    let filename = printf("%s/%04d/%04d%02d%02d-%s%s", root, date.year, date.year, date.month, date.day, doc.inv_number, img_suffix);
    let f = await fs.open(filename, "w");
    await f.write(img_bytes);
    await f.close();
}

async function get_and_save_invoice_images(key: string, root: string, docs: Invoice[]): Promise<void> {
    for (let doc of docs) {
        let file = await get_invoice_file(key, doc);
        await save_invoice_image(root, doc, file.body, file.suffix);
    }
}

async function main(): Promise<void> {
    let root = "Rechnungen";
    let key = "XXX";
    let docs = await get_invoices_loop(key, 2026);
    await save_invoices(root, docs);
    await get_and_save_invoice_images(key, root, docs);
}

await main();
