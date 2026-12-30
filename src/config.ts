import * as fs from 'node:fs/promises';
import * as path from 'node:path';

export interface Config {
    /** Datei mit dem API-Token */
    token: string;
    /** Verzeichnis für die gesicherten Daten */
    data: string;
    /** Verzeichnis für die Log-Datei */
    log: string;
}

/** Liest die Konfigurationsdatei. Relative Pfade darin beziehen sich auf das
 *  Verzeichnis der Konfigurationsdatei, nicht auf das aktuelle Verzeichnis. */
export async function read_config(filename: string): Promise<Config> {
    let text = await fs.readFile(filename, "utf8");
    let json: unknown;
    try {
        json = JSON.parse(text);
    } catch (e) {
        throw new Error(`invalid JSON in config file ${filename}`, { cause: e });
    }
    if (typeof json !== "object" || json == null) {
        throw new Error(`config file ${filename} does not contain an object`);
    }
    let fields = json as Record<string, unknown>;
    let dir = path.dirname(path.resolve(filename));
    let get_path = (name: string): string => {
        let value = fields[name];
        if (typeof value !== "string" || value === "") {
            throw new Error(`config file ${filename}: "${name}" is missing or not a string`);
        }
        return path.resolve(dir, value);
    };
    return { token: get_path("token"),
             data: get_path("data"),
             log: get_path("log")
           };
}
