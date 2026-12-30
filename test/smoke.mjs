// Startet das gebaute Skript gegen einen lokalen HTTP-Server. Läuft ohne
// vitest, damit es auch mit der Node-Version des Produktivsystems geht:
//   npm run build && node test/smoke.mjs
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import http from 'node:http';
import * as os from 'node:os';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HOST = "https://easyverein.com";
const API = HOST + "/api/v3.0";
const PDF = Buffer.from([0, 255, 128, 10]);

const year = new Date().getFullYear();

const lists = {
    "invoice": [{
        id: 1, delete_after_date: null, path: HOST + "/app/file?path=a#1.pdf",
        related_address: API + "/contact-details/5", canceled_invoice: null,
        invoice_items: [API + "/invoice-item/9"], date: `${year}-01-02`, inv_number: "R-1",
        receiver: "", description: "", closing_description: "", total_price: "1.00",
        kind: "expense", mode: "invoice", is_draft: false, is_template: false,
        is_request: false, is_receipt: true,
    }],
    "contact-details": [{ id: 5, name: "Name" }],
    "billing-account": [{
        id: 20, org: null, delete_after_date: null, name: "Erlöse", number: 42000,
        default_sphere: null, accounting_plans: [API + "/accounting-plan/1"],
    }],
    "bank-account": [],
    "booking-project": [],
    "booking": [{
        id: 1, delete_after_date: null, related_invoice: [API + "/invoice/1"], amount: "-1.50",
        bank_account: null, billing_account: API + "/billing-account/20", description: "",
        date: `${year}-01-13T00:00:00+01:00`, receiver: "", billing_id: "",
        booking_project: null, sphere: 4,
    }],
};

const server = http.createServer((req, res) => {
    const send = (body) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(body));
    };
    const { pathname } = new URL(req.url, HOST);
    const name = pathname.split("/")[3];
    if (name === "refresh-token") {
        send({ Bearer: "neu" });
    } else if (req.headers.authorization !== "Bearer neu") {
        res.statusCode = 401;
        res.end();
    } else if (pathname === "/app/file") {
        res.setHeader("Content-Type", "application/pdf");
        res.end(PDF);
    } else if (name === "invoice-item") {
        send({ title: "Titel", description: "", total_price: 1 });
    } else if (name in lists) {
        send({ next: null, results: lists[name] });
    } else {
        res.statusCode = 404;
        res.end();
    }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const local = `http://127.0.0.1:${server.address().port}`;
const real_fetch = globalThis.fetch;
globalThis.fetch = (url, init) => real_fetch(url.replace(HOST, local), init);

const dir = await fs.mkdtemp(path.join(os.tmpdir(), "easyverein-smoke-"));
try {
    // Kopieren, um die Datei allein zu testen, ohne package.json daneben.
    const script = path.join(dir, "get-invoices.js");
    await fs.copyFile(fileURLToPath(new URL("../dist/get-invoices.js", import.meta.url)), script);
    await fs.writeFile(path.join(dir, "config.json"),
        JSON.stringify({ token: "token.txt", data: "data", log: "log" }));
    await fs.writeFile(path.join(dir, "token.txt"), "alt\n");

    process.argv[2] = path.join(dir, "config.json");
    await import(pathToFileURL(script).href);
    assert.equal(process.exitCode, 0);

    const read = (name) => fs.readFile(path.join(dir, name));
    assert.equal(String(await read("token.txt")), "neu\n");
    assert.equal(JSON.parse(await read(`data/${year}/R-1.json`)).id, 1);
    assert.deepEqual(await read(`data/${year}/R-1-Bild.pdf`), PDF);
    assert.match(String(await read(`data/${year}/Buchungen.csv`)), /;42000;-1,50;.*;R-1\r\n$/);
    assert.equal(JSON.parse(await read("data/Adressen/5.json")).name, "Name");
    assert.equal(JSON.parse(await read("data/Kontenplan.json")).length, 1);
    assert.match(String(await read("log/backup.log")), /erfolgreich abgeschlossen/);
    console.log(`ok (Node ${process.version})`);
} finally {
    server.close();
    server.closeAllConnections();
    await fs.rm(dir, { recursive: true });
}
