import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/** Schreibt über eine temporäre Datei, damit nach einem Abbruch keine halbe
 *  Datei unter dem endgültigen Namen liegt. Legt das Verzeichnis ggf. an. */
export async function write_file(filename: string, content: string | Uint8Array): Promise<void> {
    await fs.mkdir(path.dirname(filename), { recursive: true });
    let tmp = filename + ".tmp";
    await fs.writeFile(tmp, content);
    await fs.rename(tmp, filename);
}

export async function write_json(filename: string, value: unknown): Promise<void> {
    await write_file(filename, JSON.stringify(value, null, 2) + "\n");
}

/** CSV für Excel und LibreOffice: Semikolon als Trennzeichen, UTF-8 mit BOM. */
export async function write_csv(filename: string, rows: string[][]): Promise<void> {
    let lines = rows.map((row) => row.map(csv_field).join(";") + "\r\n");
    await write_file(filename, "\ufeff" + lines.join(""));
}

function csv_field(value: string): string {
    return /[;"\r\n]|^\s|\s$/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}
