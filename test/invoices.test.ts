import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { is_relevant, safe_filename, save_new_invoices } from '../src/invoices';
import { make_invoice } from './make_invoice';

const API = "https://easyverein.com/api/v3.0";

let root: string;
let responses: Record<string, () => Response>;
let mock: ReturnType<typeof vi.fn>;

beforeEach(async () => {
    root = await fs.mkdtemp(path.join(os.tmpdir(), "easyverein-"));
    responses = {};
    mock = vi.fn(async (url: string) => responses[url]?.() ?? new Response("", { status: 404 }));
    vi.stubGlobal("fetch", mock);
});

afterEach(async () => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    await fs.rm(root, { recursive: true });
});

async function read_json(name: string) {
    return JSON.parse(await fs.readFile(path.join(root, name), "utf8"));
}

function pdf(content: string) {
    return () => new Response(content, { headers: { "Content-Type": "application/pdf" } });
}

test("speichert die Felder der Spezifikation", async () => {
    responses[API + "/invoice-item/1"] = () =>
        Response.json({ id: 1, title: "Standplatz", description: "3x3m", total_price: 95.2, sphere: 9 });
    responses[API + "/invoice-item/2"] = () =>
        Response.json({ id: 2, title: "Rabatt", description: "", total_price: -5, sphere: 9 });
    let doc = make_invoice({
        id: 7, inv_number: "R-2026-521", date: "2026-12-25", kind: "cancel", is_receipt: false,
        description: "Text", closing_description: "Schluss", total_price: "-90.20",
        receiver: "Deutsche Post AG\r\n",
        invoice_items: [API + "/invoice-item/1", API + "/invoice-item/2"],
        related_address: API + "/contact-details/556814430",
        canceled_invoice: API + "/invoice/609991578",
    });
    expect((await save_new_invoices("k", root, [doc])).count).toBe(1);
    expect(await read_json("2026/R-2026-521.json")).toEqual({
        id: 7, inv_number: "R-2026-521", date: "2026-12-25", kind: "cancel", is_receipt: false,
        description: "Text", closing_description: "Schluss", total_price: "90.20",
        receiver: "Deutsche Post AG\r\n",
        invoice_items: [
            { title: "Standplatz", description: "3x3m", total_price: "95.20" },
            { title: "Rabatt", description: "", total_price: "-5.00" },
        ],
        related_address: 556814430,
        canceled_invoice: 609991578,
    });
    // kein Bild
    expect(await fs.readdir(path.join(root, "2026"))).toEqual(["R-2026-521.json"]);
});

test("bereits gesicherte Belege werden nicht erneut geladen", async () => {
    responses["https://easyverein.com/f"] = pdf("x");
    let doc = make_invoice({ path: "https://easyverein.com/f" });
    expect((await save_new_invoices("k", root, [doc])).count).toBe(1);
    mock.mockClear();
    expect((await save_new_invoices("k", root, [doc])).count).toBe(0);
    expect(mock).not.toHaveBeenCalled();
});

test("gleiche Nummer bei verschiedenen Belegen", async () => {
    responses["https://easyverein.com/a"] = pdf("a");
    responses["https://easyverein.com/b"] = pdf("b");
    let docs = [make_invoice({ id: 1, path: "https://easyverein.com/a" }),
                make_invoice({ id: 2, path: "https://easyverein.com/b" })];
    expect((await save_new_invoices("k", root, docs)).count).toBe(2);
    expect((await save_new_invoices("k", root, docs)).count).toBe(0);
    expect((await fs.readdir(path.join(root, "2026"))).sort()).toEqual(
        ["R-1-2-Bild.pdf", "R-1-2.json", "R-1-Bild.pdf", "R-1.json"]);
    expect(await fs.readFile(path.join(root, "2026/R-1-Bild.pdf"), "utf8")).toBe("a");
    expect(await fs.readFile(path.join(root, "2026/R-1-2-Bild.pdf"), "utf8")).toBe("b");
});

test("schlägt das Bild fehl, gilt der Beleg nicht als gesichert", async () => {
    let doc = make_invoice({ path: "https://easyverein.com/f" });
    await expect(save_new_invoices("k", root, [doc])).rejects.toThrow(/status=404/);
    responses["https://easyverein.com/f"] = () =>
        new Response("<html>", { headers: { "Content-Type": "text/html; charset=utf-8" } });
    await expect(save_new_invoices("k", root, [doc])).rejects.toThrow(/HTML page/);
    responses["https://easyverein.com/f"] = pdf("x");
    expect((await save_new_invoices("k", root, [doc])).count).toBe(1);
});

test.each([
    [{}, true],
    [{ is_draft: true }, false],
    [{ is_template: true }, false],
    [{ is_request: true }, false],
    [{ mode: "offer" }, false],
    [{ delete_after_date: "2027-01-31" }, false],
])("Auswahl der Belege: %o", (fields, expected) => {
    expect(is_relevant(make_invoice(fields))).toBe(expected);
});

test.each([
    ["R-2026-001", "R-2026-001"],
    ["2026/001", "2026_001"],
    ["../x", "_._x"],
    [" Nr. 5 ", "Nr. 5"],
])("Dateiname für %s", (name, expected) => {
    expect(safe_filename(name)).toBe(expected);
});

test("ohne Nummer wird die ID benutzt", async () => {
    await save_new_invoices("k", root, [make_invoice({ id: 5, inv_number: "" })]);
    expect((await read_json("2026/5.json")).id).toBe(5);
});

test("wartet bei Überschreiten des Rate-Limits", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    let calls = 0;
    responses["https://easyverein.com/f"] = () => ++calls === 1
        ? new Response("", { status: 429, headers: { "Retry-After": "30" } })
        : pdf("x")();
    let result = save_new_invoices("k", root, [make_invoice({ path: "https://easyverein.com/f" })]);
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
    await vi.advanceTimersByTimeAsync(29_000);
    expect(calls).toBe(1);
    await vi.advanceTimersByTimeAsync(1_000);
    expect((await result).count).toBe(1);
    expect(calls).toBe(2);
});

test("gibt bei dauerhaftem Rate-Limit auf", async () => {
    responses["https://easyverein.com/f"] = () =>
        new Response("", { status: 429, headers: { "Retry-After": "0" } });
    await expect(save_new_invoices("k", root, [make_invoice({ path: "https://easyverein.com/f" })]))
        .rejects.toThrow(/status=429/);
    expect(mock).toHaveBeenCalledTimes(5);
});
