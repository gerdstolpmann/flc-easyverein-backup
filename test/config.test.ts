import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { read_config, read_token } from '../src/config';

let dir: string;
let file: string;

beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "easyverein-"));
    file = path.join(dir, "file");
});

afterEach(async () => {
    await fs.rm(dir, { recursive: true });
});

test("relative Pfade beziehen sich auf die Konfigurationsdatei", async () => {
    await fs.writeFile(file, JSON.stringify({ token: "t.txt", data: "../d", log: "/var/log/x" }));
    expect(await read_config(file)).toEqual({
        token: path.join(dir, "t.txt"),
        data: path.join(path.dirname(dir), "d"),
        log: "/var/log/x",
    });
});

test.each([
    ["{", /invalid JSON/],
    ["null", /does not contain an object/],
    ['{"token":"t","data":"d"}', /"log" is missing/],
    ['{"token":"t","data":7,"log":"l"}', /"data" is missing or not a string/],
])("ungültige Konfiguration %s", async (text, error) => {
    await fs.writeFile(file, text);
    await expect(read_config(file)).rejects.toThrow(error);
});

test("Token wird ohne Zeilenende gelesen", async () => {
    await fs.writeFile(file, "abc123\n");
    expect(await read_token(file)).toBe("abc123");
});

test.each(["\n", "geheim\nzwei"])("ungültiges Token erscheint nicht in der Meldung", async (text) => {
    await fs.writeFile(file, text);
    let error = await read_token(file).catch((e: Error) => e);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toMatch(/empty or contains invalid/);
    expect((error as Error).message).not.toContain("geheim");
});
