import { read_config, read_token } from './config';
import { get_and_save_invoice_images, get_invoices_loop, save_invoices } from './invoices';
import { format_error, Logger } from './logger';

/** Führt die Sicherung aus und liefert den Exit-Code. Auf stderr wird nur bei
 *  einem fatalen Fehler etwas ausgegeben, damit cron dann eine E-Mail schickt. */
export async function run_backup(config_file: string, now: Date = new Date()): Promise<number> {
    let logger: Logger | null = null;
    try {
        let config = await read_config(config_file);
        logger = new Logger(config.log);
        // aktuelles und vorheriges Kalenderjahr
        let min_year = now.getFullYear() - 1;
        logger.info(`Sicherung gestartet (ab ${min_year})`);
        let key = await read_token(config.token);
        let docs = await get_invoices_loop(key, min_year);
        await save_invoices(config.data, docs);
        await get_and_save_invoice_images(key, config.data, docs);
        logger.info(`Sicherung erfolgreich abgeschlossen: ${docs.length} Belege`);
        return 0;
    } catch (e) {
        let message = `Sicherung abgebrochen: ${format_error(e)}`;
        console.error(message);
        try {
            logger?.error(message);
        } catch (log_e) {
            console.error(`Log-Datei nicht beschreibbar: ${format_error(log_e)}`);
        }
        return 1;
    }
}
