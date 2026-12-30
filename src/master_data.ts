import * as path from 'node:path';
import { API, api_get, api_get_list, id_from_url } from './api';
import { write_json } from './files';

export interface BillingAccount {
    id: number;
    /** null bei den Konten des Kontenrahmens, sonst der Verein */
    org: string | null;
    delete_after_date: string | null;
    name: string;
    number: number;
    /** Kontenpläne, in denen das Konto aktiviert ist */
    accounting_plans: unknown[];
    default_sphere: number | null;
}

export interface BankAccount {
    id: number;
    delete_after_date: string | null;
    name: string;
    billing_account: string | null;
    startsaldo: string;
    iban: string | null;
}

export interface BookingProject {
    id: number;
    delete_after_date: string | null;
    name: string;
    short: string;
}

/** Löst Verweise (URLs) auf Objekte auf. Was nicht in der bereits geholten
 *  Liste steht, wird einzeln abgerufen. */
export class Lookup<T extends { id: number }> {
    private readonly by_id: Map<number, T>;

    constructor(private readonly key: string, docs: T[]) {
        this.by_id = new Map(docs.map((doc) => [doc.id, doc]));
    }

    async get(url: string): Promise<T> {
        let id = id_from_url(url);
        let doc = this.by_id.get(id);
        if (doc == null) {
            doc = await (await api_get(this.key, url)).json() as T;
            this.by_id.set(id, doc);
        }
        return doc;
    }
}

export interface MasterData {
    billing_accounts: Lookup<BillingAccount>;
    bank_accounts: Lookup<BankAccount>;
    projects: Lookup<BookingProject>;
}

/** Schreibt Kontenplan.json, Bankkonten.json und Projekte.json. */
export async function save_master_data(key: string, root: string): Promise<MasterData> {
    // Der Filter spart nur Abrufe; unten wird accounting_plans noch einmal geprüft.
    let billing_accounts = await api_get_list<BillingAccount>(
        key, `${API}/billing-account?skr=42&number__gte=10000&number__lte=99999&accounting_plan__isnull=false&limit=100`);
    let bank_accounts = await api_get_list<BankAccount>(key, `${API}/bank-account?limit=100`);
    let projects = await api_get_list<BookingProject>(key, `${API}/booking-project?limit=100`);
    let data = { billing_accounts: new Lookup(key, billing_accounts),
                 bank_accounts: new Lookup(key, bank_accounts),
                 projects: new Lookup(key, projects)
               };

    await write_json(path.join(root, "Kontenplan.json"),
        billing_accounts.filter((a) => is_not_deleted(a) && a.accounting_plans.length > 0)
            .sort((a, b) => a.number - b.number || a.id - b.id)
            .map((a) => ({ number: a.number,
                           name: a.name,
                           is_custom: a.org != null,
                           default_sphere: a.default_sphere
                         })));

    let saved_bank_accounts = [];
    for (let a of bank_accounts.filter(is_not_deleted)) {
        let billing_account = a.billing_account == null
            ? null : await data.billing_accounts.get(a.billing_account);
        saved_bank_accounts.push({ name: a.name,
                                   billing_account: billing_account?.number ?? null,
                                   startsaldo: a.startsaldo,
                                   iban: a.iban || null
                                 });
    }
    await write_json(path.join(root, "Bankkonten.json"), saved_bank_accounts);

    await write_json(path.join(root, "Projekte.json"),
        projects.filter(is_not_deleted).map((p) => ({ name: p.name, short: p.short })));
    return data;
}

function is_not_deleted(doc: { delete_after_date: string | null }): boolean {
    return doc.delete_after_date == null;
}
