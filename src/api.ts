//import { parseSetCookie } from 'set-cookie-parser';

//let cookies = {};

/** Eine Seite einer paginierten API-Antwort. */
interface Page<T> {
    next: string | null;
    results: T[];
}

const MAX_ATTEMPTS = 5;
const DEFAULT_WAIT_SECONDS = 60;

/** GET mit Token. Bei Überschreiten des Rate-Limits (Status 429) wird gewartet
 *  und der Abruf wiederholt; jeder andere Fehlerstatus ist ein Fehler. */
export async function api_get(key: string, url: string): Promise<Response> {
    let headers = {
        "Authorization": "Bearer " + key
    };
    for (let attempt = 1; ; attempt++) {
        let r = await fetch(url, { headers });
        if (r.ok) {
            //let new_cookies = parseSetCookie(r);
            //for (let c of new_cookies) {
            //    cookies[c.name] = c;
            //};
            return r;
        }
        await r.body?.cancel();
        if (r.status !== 429 || attempt >= MAX_ATTEMPTS) {
            throw new Error(`HTTP not successful: status=${r.status}, url=${url}`);
        }
        let retry_after = r.headers.get("Retry-After") ?? "";
        let seconds = /^[0-9]+$/.test(retry_after) ? parseInt(retry_after) : DEFAULT_WAIT_SECONDS;
        await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    }
}

/** Holt alle Seiten einer Liste. */
export async function api_get_list<T>(key: string, first_url: string): Promise<T[]> {
    let docs: T[] = [];
    let url: string | null = first_url;
    while (url != null) {
        let r: Response = await api_get(key, url);
        let j = await r.json() as Page<T>;
        let results = j.results;
        if (!Array.isArray(results)) {
            throw new Error(`did not get an array back: url=${url}`);
        }
        docs.push(...results);
        url = j.next;
    }
    return docs;
}

/** Die API verweist auf andere Objekte per URL; liefert die ID am Ende. */
export function id_from_url(url: string): number {
    let m = url.match(/\/([0-9]+)\/?$/);
    if (m == null) {
        throw new Error("cannot find ID in URL: " + url);
    }
    return parseInt(m[1]!);
}
