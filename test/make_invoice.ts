import type { Invoice } from '../src/invoices';

let next_id = 1000;

/** Beleg mit Standardwerten nach dem Beispiel in doc/API-Anmerkungen.md. */
export function make_invoice(fields: Partial<Invoice> = {}): Invoice {
    return {
        id: next_id++,
        delete_after_date: null,
        path: "",
        related_address: null,
        canceled_invoice: null,
        invoice_items: [],
        date: "2026-04-30",
        inv_number: "R-1",
        receiver: "",
        description: "",
        closing_description: "",
        total_price: "1.00",
        kind: "expense",
        mode: "invoice",
        is_draft: false,
        is_template: false,
        is_request: false,
        is_receipt: true,
        ...fields,
    };
}
