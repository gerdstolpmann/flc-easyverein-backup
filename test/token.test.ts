import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { get_current_token } from '../src/token';

let dir: string;
let file: string;

beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "easyverein-"));
    file = path.join(dir, "token.txt");
    await fs.writeFile(file, "geheim-alt\n", { mode: 0o600 });
});

afterEach(async () => {
    vi.unstubAllGlobals();
    await fs.rm(dir, { recursive: true });
});

function mock_response(make: () => Response) {
    let mock = vi.fn(async (_url: string, _init: RequestInit) => make());
    vi.stubGlobal("fetch", mock);
    return mock;
}

async function get_error(): Promise<string> {
    let e = await get_current_token(file).then(() => null, (e: Error) => e);
    expect(e).toBeInstanceOf(Error);
    expect(e!.cause).toBeUndefined();
    return e!.message;
}

test("unverändertes Token lässt die Datei, wie sie ist", async () => {
    let mock = mock_response(() => Response.json({ Bearer: "geheim-alt" }));
    expect(await get_current_token(file)).toEqual({ token: "geheim-alt", renewed: false });
    expect(await fs.readFile(file, "utf8")).toBe("geheim-alt\n");
    expect(mock).toHaveBeenCalledExactlyOnceWith("https://easyverein.com/api/v3.0/refresh-token",
        { headers: { Authorization: "Bearer geheim-alt" } });
});

test.each(["neu", "geheim-neu-und-deutlich-laenger"])("neues Token %s wird gespeichert", async (token) => {
    mock_response(() => Response.json({ Bearer: token }));
    expect(await get_current_token(file)).toEqual({ token, renewed: true });
    expect(await fs.readFile(file, "utf8")).toBe(token + "\n");
    expect((await fs.stat(file)).mode & 0o777).toBe(0o600);
});

test("Datei nicht zu öffnen: kein Abruf, das alte Token gilt weiter", async () => {
    let mock = mock_response(() => Response.json({ Bearer: "neu" }));
    await expect(get_current_token(dir)).rejects.toThrow(/EISDIR/);
    expect(mock).not.toHaveBeenCalled();
});

test.each(["\n", "geheim\nzwei"])("ungültiger Dateiinhalt erscheint nicht in der Meldung", async (text) => {
    let mock = mock_response(() => Response.json({ Bearer: "neu" }));
    await fs.writeFile(file, text);
    let message = await get_error();
    expect(message).toMatch(/empty or contains invalid/);
    expect(message).not.toContain("geheim");
    expect(mock).not.toHaveBeenCalled();
});

test.each(['geheim', '{}', 'null', '{"Bearer":7}', '{"Bearer":"geheim zwei"}'])(
    "unerwartete Antwort %s ändert die Datei nicht", async (body) => {
        mock_response(() => new Response(body));
        let message = await get_error();
        expect(message).toMatch(/no token found/);
        expect(message).not.toContain("geheim");
        expect(await fs.readFile(file, "utf8")).toBe("geheim-alt\n");
    });

test("abgelaufenes Token", async () => {
    mock_response(() => new Response("", { status: 401 }));
    expect(await get_error()).toMatch(/status=401/);
    expect(await fs.readFile(file, "utf8")).toBe("geheim-alt\n");
});
