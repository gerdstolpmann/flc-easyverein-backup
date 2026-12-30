import { save_addresses } from './addresses';
import { save_bookings } from './bookings';
import { read_config } from './config';
import { get_invoices, save_new_invoices } from './invoices';
import { format_error, Logger } from './logger';
import { save_master_data } from './master_data';
import { get_current_token } from './token';

/** Führt die Sicherung aus und liefert den Exit-Code. Auf stderr wird nur bei
 *  einem fatalen Fehler etwas ausgegeben, damit cron dann eine E-Mail schickt. */
export async function run_backup(config_file: string, now: Date = new Date()): Promise<number> {
    let logger: Logger | null = null;
    try {
        let config = await read_config(config_file);
        logger = new Logger(config.log);
        // aktuelles und vorheriges Kalenderjahr
        let max_year = now.getFullYear();
        let min_year = max_year - 1;
        logger.info(`Sicherung gestartet (ab ${min_year})`);
        let { token: key, renewed } = await get_current_token(config.token);
        if (renewed) {
            logger.info("API-Token erneuert");
        }
        let docs = await get_invoices(key, min_year);
        let invoices = await save_new_invoices(key, config.data, docs);
        let addresses = await save_addresses(key, config.data, docs);
        if (addresses.missing.length > 0) {
            logger.info(`Adressen in easyVerein nicht gefunden: ${addresses.missing.join(", ")}`);
        }
        let master_data = await save_master_data(key, config.data);
        let bookings = await save_bookings(key, config.data, min_year, max_year, master_data, invoices.names);
        logger.info(`Sicherung erfolgreich abgeschlossen: ${invoices.count} neue Belege, `
            + `${addresses.count} Adressen, ${bookings} Buchungen`);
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
