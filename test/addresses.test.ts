import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { save_addresses } from '../src/addresses';
import { make_invoice } from './make_invoice';

const API = "https://easyverein.com/api/v3.0";

let root: string;
let existing: Set<number>;
let mock: ReturnType<typeof vi.fn>;

beforeEach(async () => {
    root = await fs.mkdtemp(path.join(os.tmpdir(), "easyverein-"));
    existing = new Set();
    mock = vi.fn(async (url: string) => {
        let ids = new URL(url).searchParams.get("id__in")!.split(",").map(Number);
        let results = ids.filter((id) => existing.has(id)).map((id) => ({ id, name: `Name ${id}`, iban: "" }));
        return Response.json({ next: null, results });
    });
    vi.stubGlobal("fetch", mock);
});

afterEach(async () => {
    vi.unstubAllGlobals();
    await fs.rm(root, { recursive: true });
});

function with_address(id: number, fields = {}) {
    return make_invoice({ related_address: `${API}/contact-details/${id}`, ...fields });
}

test("sichert nur die Adressen gesicherter Belege, jede einmal", async () => {
    existing = new Set([1, 2, 3]);
    let docs = [with_address(2), with_address(1), with_address(2), with_address(3, { is_draft: true }), make_invoice()];
    expect(await save_addresses("k", root, docs)).toEqual({ count: 2, missing: [] });
    expect(mock.mock.calls.map(([url]) => url)).toEqual([`${API}/contact-details?id__in=1,2&limit=100`]);
    expect((await fs.readdir(path.join(root, "Adressen"))).sort()).toEqual(["1.json", "2.json"]);
    expect(JSON.parse(await fs.readFile(path.join(root, "Adressen/1.json"), "utf8")))
        .toEqual({ id: 1, name: "Name 1", iban: "" });
});

test("nicht angeforderte Adressen werden ignoriert", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ next: null, results: [{ id: 1 }, { id: 9 }] }));
    expect(await save_addresses("k", root, [with_address(1)])).toEqual({ count: 1, missing: [] });
    expect(await fs.readdir(path.join(root, "Adressen"))).toEqual(["1.json"]);
});

test("gelöschte Adresse wird gemeldet, die alte Datei bleibt", async () => {
    existing = new Set([1]);
    await save_addresses("k", root, [with_address(1)]);
    existing.clear();
    expect(await save_addresses("k", root, [with_address(1)])).toEqual({ count: 0, missing: [1] });
    expect(await fs.readdir(path.join(root, "Adressen"))).toEqual(["1.json"]);
});

test("mehr als 100 Adressen werden in Blöcken abgerufen", async () => {
    let docs = Array.from({ length: 150 }, (_, i) => with_address(i + 1));
    existing = new Set(docs.map((_, i) => i + 1));
    expect(await save_addresses("k", root, docs)).toEqual({ count: 150, missing: [] });
    expect(mock).toHaveBeenCalledTimes(2);
});

test("ohne Adressen kein Abruf", async () => {
    expect(await save_addresses("k", root, [make_invoice()])).toEqual({ count: 0, missing: [] });
    expect(mock).not.toHaveBeenCalled();
});
