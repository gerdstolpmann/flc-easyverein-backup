import * as path from 'node:path';
import { API, api_get_list, id_from_url } from './api';
import { write_json } from './files';
import { is_relevant, type Invoice } from './invoices';

/** Adresse, wie sie der contact-details-Endpunkt liefert. Gespeichert wird
 *  immer das vollständige Objekt. */
interface Address {
    id: number;
    [field: string]: unknown;
}

export interface AddressResult {
    count: number;
    /** IDs, die ein Beleg nennt, die die API aber nicht liefert */
    missing: number[];
}

/** So viele Objekte liefert die API höchstens pro Seite. */
const BATCH_SIZE = 100;

/** Schreibt Adressen/$id.json für alle Adressen, die einem gesicherten Beleg
 *  zugeordnet sind. Andere Kontakte werden nicht gesichert. Ist eine Adresse
 *  in easyVerein gelöscht, bleibt eine früher gesicherte Datei erhalten. */
export async function save_addresses(key: string, root: string, docs: Invoice[]): Promise<AddressResult> {
    let ids = new Set<number>();
    for (let doc of docs) {
        if (is_relevant(doc) && doc.related_address != null) {
            ids.add(id_from_url(doc.related_address));
        }
    }
    let all = [...ids].sort((a, b) => a - b);
    let missing = new Set(all);
    for (let i = 0; i < all.length; i += BATCH_SIZE) {
        let batch = all.slice(i, i + BATCH_SIZE);
        let addresses = await api_get_list<Address>(
            key, `${API}/contact-details?id__in=${batch.join(",")}&limit=${BATCH_SIZE}`);
        for (let address of addresses) {
            // delete liefert false bei Adressen, die nicht angefordert waren
            if (missing.delete(address.id)) {
                await write_json(path.join(root, "Adressen", `${address.id}.json`), address);
            }
        }
    }
    return { count: all.length - missing.size, missing: [...missing] };
}
