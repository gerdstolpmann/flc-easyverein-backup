import * as fs from 'node:fs';
import * as path from 'node:path';

export type Level = "INFO" | "ERROR";

/** Schreibt Meldungen nach $log/backup.log. Die Datei wird für jede Meldung
 *  neu geöffnet, damit sie jederzeit rotiert werden kann. */
export class Logger {
    readonly filename: string;

    constructor(dir: string) {
        fs.mkdirSync(dir, { recursive: true });
        this.filename = path.join(dir, "backup.log");
    }

    info(message: string): void {
        this.write("INFO", message);
    }

    error(message: string): void {
        this.write("ERROR", message);
    }

    private write(level: Level, message: string): void {
        // immer genau eine Zeile pro Meldung
        let line = message.replace(/\s*[\r\n]+\s*/g, " ");
        fs.appendFileSync(this.filename, `${new Date().toISOString()} ${level} ${line}\n`);
    }
}

/** Fehlermeldung einschließlich der Ursachen; fetch meldet z.B. nur
 *  "fetch failed" und nennt den Grund in `cause`. */
export function format_error(e: unknown): string {
    if (!(e instanceof Error)) {
        return String(e);
    }
    let message = e.message || ("code" in e ? String(e.code) : e.name);
    return e.cause == null ? message : `${message}: ${format_error(e.cause)}`;
}
