import * as fs from 'node:fs/promises';
import { API, api_get } from './api';

export interface TokenResult {
    token: string;
    renewed: boolean;
}

/** Liest das API-Token und erneuert es, wenn easyVerein das für nötig hält
 *  (nach der Hälfte der Gültigkeit). Andernfalls liefert der Endpunkt das
 *  aktuelle Token unverändert zurück; er kann also immer aufgerufen werden.
 *
 *  Bei einer Erneuerung wird das alte Token sofort ungültig, das neue darf
 *  daher nicht verloren gehen. Deshalb wird die Datei schon vor dem Abruf zum
 *  Schreiben geöffnet: ist sie nicht beschreibbar, scheitert das, solange das
 *  alte Token noch gilt. */
export async function get_current_token(filename: string): Promise<TokenResult> {
    let f = await fs.open(filename, "r+");
    try {
        let old_token = (await f.readFile("utf8")).trim();
        // Hier prüfen, denn fetch würde ein ungültiges Token in seiner
        // Fehlermeldung ausgeben. Das Token darf nicht ins Log gelangen.
        if (!is_valid_token(old_token)) {
            throw new Error(`token file ${filename} is empty or contains invalid characters`);
        }
        let new_token = await request_token(old_token);
        if (new_token === old_token) {
            return { token: old_token, renewed: false };
        }
        let content = Buffer.from(new_token + "\n");
        await f.write(content, 0, content.length, 0);
        await f.truncate(content.length);
        await f.sync();
        return { token: new_token, renewed: true };
    } finally {
        await f.close();
    }
}

function is_valid_token(token: unknown): token is string {
    return typeof token === "string" && /^[\x21-\x7e]+$/.test(token);
}

async function request_token(old_token: string): Promise<string> {
    let url = `${API}/refresh-token`;
    let text = await (await api_get(old_token, url)).text();
    let new_token: unknown;
    try {
        new_token = JSON.parse(text)?.Bearer;
    } catch {
        // Die Meldung von JSON.parse würde Teile der Antwort enthalten.
    }
    if (!is_valid_token(new_token)) {
        throw new Error(`unexpected response, no token found: url=${url}`);
    }
    return new_token;
}
