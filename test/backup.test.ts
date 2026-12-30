import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { run_backup } from '../src/backup';
import { make_invoice } from './make_invoice';

const API = "https://easyverein.com/api/v3.0/invoice";
const BASE = "https://easyverein.com/api/v3.0";
const EMPTY = () => Response.json({ next: null, results: [] });
const NOW = new Date(2026, 5, 15);

let dir: string;
let config: string;
let stdout: ReturnType<typeof vi.spyOn>;
let stderr: ReturnType<typeof vi.spyOn>;

/** Ersetzt fetch; nicht aufgeführte URLs ergeben Status 404. */
function mock_fetch(responses: Record<string, () => Response>) {
    let mock = vi.fn(async (url: string, _init: RequestInit) =>
        responses[url]?.() ?? new Response("", { status: 404 }));
    vi.stubGlobal("fetch", mock);
    return mock;
}

function invoice(num: string, date: string) {
    return make_invoice({ date, inv_number: num, path: `https://easyverein.com/f/${num}#1` });
}

async function read_log(): Promise<string[]> {
    let text = await fs.readFile(path.join(dir, "log/backup.log"), "utf8");
    return text.trimEnd().split("\n");
}

beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "easyverein-"));
    config = path.join(dir, "config.json");
    await fs.writeFile(config, JSON.stringify({ token: "token.txt", data: "data", log: "log" }));
    await fs.writeFile(path.join(dir, "token.txt"), "geheim\n");
    stdout = vi.spyOn(console, "log").mockImplementation(() => {});
    stderr = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(async () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    await fs.rm(dir, { recursive: true });
});

test("sichert alle Seiten und bleibt auf stdout/stderr still", async () => {
    let a = invoice("A1", "2025-02-03");
    let b = invoice("B2", "2026-04-05");
    let image = new Uint8Array([0, 255, 10]);
    let mock = mock_fetch({
        [BASE + "/refresh-token"]: () => Response.json({ Bearer: "geheim" }),
        [API + "?date__gt=2024-12-31&limit=100"]: () => Response.json({ next: API + "?page=2", results: [a] }),
        [API + "?page=2"]: () => Response.json({ next: null, results: [b] }),
        [BASE + "/billing-account?skr=42&number__gte=10000&number__lte=99999&accounting_plan__isnull=false&limit=100"]: EMPTY,
        [BASE + "/bank-account?limit=100"]: EMPTY,
        [BASE + "/booking-project?limit=100"]: EMPTY,
        [BASE + "/booking?date__gt=2024-12-31&limit=100"]: EMPTY,
        "https://easyverein.com/f/A1%231": () =>
            new Response(image, { headers: { "Content-Type": "application/pdf; x=y" } }),
        "https://easyverein.com/f/B2%231": () =>
            new Response(image, { headers: { "Content-Type": "image/jpeg" } }),
    });

    expect(await run_backup(config, NOW)).toBe(0);

    let data = path.join(dir, "data");
    expect(JSON.parse(await fs.readFile(path.join(data, "2025/A1.json"), "utf8")).id).toBe(a.id);
    expect(JSON.parse(await fs.readFile(path.join(data, "2026/B2.json"), "utf8")).id).toBe(b.id);
    expect(new Uint8Array(await fs.readFile(path.join(data, "2025/A1-Bild.pdf")))).toEqual(image);
    expect(new Uint8Array(await fs.readFile(path.join(data, "2026/B2-Bild.jpeg")))).toEqual(image);
    expect((await fs.readdir(data)).sort()).toEqual(
        ["2025", "2026", "Bankkonten.json", "Kontenplan.json", "Projekte.json"]);
    for (let [, init] of mock.mock.calls) {
        expect(init.headers).toEqual({ Authorization: "Bearer geheim" });
    }
    let log = await read_log();
    expect(log).toHaveLength(2);
    expect(log[1]).toMatch(/^\S+Z INFO Sicherung erfolgreich abgeschlossen: 2 neue Belege, 0 Adressen, 0 Buchungen$/);
    expect(stdout).not.toHaveBeenCalled();
    expect(stderr).not.toHaveBeenCalled();
});

test("HTTP-Fehler steht im Log und auf stderr", async () => {
    mock_fetch({});
    expect(await run_backup(config, NOW)).toBe(1);
    expect((await read_log()).at(-1)).toMatch(/ ERROR Sicherung abgebrochen: .*status=404/);
    expect(stderr).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("status=404"));
});

test("Ursache eines Netzwerkfehlers wird genannt", async () => {
    vi.stubGlobal("fetch", async () => {
        throw new TypeError("fetch failed", { cause: new Error("getaddrinfo\nENOTFOUND") });
    });
    expect(await run_backup(config, NOW)).toBe(1);
    // auch mehrzeilige Meldungen ergeben nur eine Zeile
    expect((await read_log()).at(-1)).toMatch(/fetch failed: getaddrinfo ENOTFOUND$/);
});

test("fehlende Konfigurationsdatei wird auf stderr gemeldet", async () => {
    expect(await run_backup(path.join(dir, "fehlt.json"), NOW)).toBe(1);
    expect(stderr).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("fehlt.json"));
});

test("nicht beschreibbare Log-Datei verdeckt den Fehler nicht", async () => {
    await fs.mkdir(path.join(dir, "log/backup.log"), { recursive: true });
    expect(await run_backup(config, NOW)).toBe(1);
    expect(stderr.mock.calls.flat().join("\n")).toMatch(/abgebrochen: EISDIR[^]*nicht beschreibbar/);
});

test("ein erneuertes Token wird für alle weiteren Abrufe benutzt", async () => {
    let mock = mock_fetch({ [BASE + "/refresh-token"]: () => Response.json({ Bearer: "geheim-neu" }) });
    // die Belege ergeben 404, das neue Token muss trotzdem gespeichert sein
    expect(await run_backup(config, NOW)).toBe(1);
    expect(mock.mock.calls[1]![1].headers).toEqual({ Authorization: "Bearer geheim-neu" });
    expect(await fs.readFile(path.join(dir, "token.txt"), "utf8")).toBe("geheim-neu\n");
    let log = await read_log();
    expect(log[1]).toMatch(/ INFO API-Token erneuert$/);
    expect(log.join()).not.toContain("geheim");
});
