# Anmerkungen zu der API

## easyVerein

Die v3.0-Version der API ist hier dokumentiert:
https://docs.easyverein.com/api/reference/#v30/v30/description/introduction

Das Token muss am "Authorization"-Header als Bearer-Token gesendet werden.

Das Rate-Limit ist zu beachten.

### `bank-account`-Endpunkt

Pfad: /api/v3.0/bank-account

Einfaches GET

Beispiel-Antwort:
```
{
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 575636385,
      "org": "https://easyverein.com/api/v3.0/organization/47811",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-09-20T23:53:44.460223+02:00",
      "updated_at": "2026-09-20T23:53:44.487548+02:00",
      "name": "Mollie",
      "color": "#23985d",
      "short": "MOLL",
      "billing_account": "https://easyverein.com/api/v3.0/billing-account/57886",
      "account_holder": null,
      "bank_name": null,
      "iban": "",
      "bic": "",
      "startsaldo": "0.00",
      "import_saldo": "0.00",
      "sphere": 9,
      "compute_startsaldo_on_import": false,
      "last_imported_date": null,
      "creditor_address": null,
      "order_sequence": null
    }
  ],
  "current": 1
}
```

### `billing-account`-Endpunkt

Pfad: /api/v3.0/billing-account

Einfaches GET mit Query-Parametern:
 - "skr": Name des Kontenrahmens, z.B. "skr=42"
 - "number__gte": minimale Nummer des Buchungskontos, z.B. "number__gte=42000"
 - "number__lte": maximale Nummer des Buchungskontos, z.B. "number__lte=42999"

Beispiel-Antwort:
```
{
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 58279,
      "org": null,
      "delete_after_date": null,
      "deleted_by": "",
      "accounting_plans": [],
      "name": "Erlöse",
      "exclude_in_eur": false,
      "skr": "42",
      "number": 42000,
      "number_length": 5,
      "linked_bookings": 0,
      "default_sphere": null,
      "category": "Betriebliche Erträge"
    }
  ],
  "current": 1
}
```

Die Seite "Buchungen" holt alle SKR-42-Konten mit
`skr=42&number__gte=10000&number__lte=99999&limit=100` und folgt dem Link
`next` bis zur letzten Seite.

### `booking-project`-Endpunkt

Pfad: /api/v3.0/booking-project

Einfaches GET

Beispiel-Antwort:
```
{
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 575638914,
      "org": "https://easyverein.com/api/v3.0/organization/47811",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-09-21T01:24:53.299874+02:00",
      "updated_at": "2026-09-21T01:24:53.323080+02:00",
      "name": "Fetish Flat",
      "color": "#23985d",
      "short": "FF",
      "budget": "0.00",
      "completed": false,
      "project_cost_centre": ""
    }
  ],
  "current": 1
}
```

### `booking`-Endpunkt

Pfad: /api/v3.0/booking

GET mit Parametern:
 - `date__gt`: Datum großer oder gleich
 - `date__lt`: Datum kleiner oder gleich
 - und andere

Beispiel-Antwort:
```
{
  "next": "https://easyverein.com/api/v3.0/booking?page=2",
  "previous": null,
  "results": [
    {
      "id": 237173253,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:23:53.654450+02:00",
      "updated_at": "2026-11-28T20:24:28.176577+01:00",
      "related_invoice": [
        "https://easyverein.com/api/v3.0/invoice/402051705"
      ],
      "amount": "84.00",
      "bank_account": "https://easyverein.com/api/v3.0/bank-account/402040509",
      "billing_account": "https://easyverein.com/api/v3.0/billing-account/153000",
      "description": "Verkauf 2xHoodie an Edgar W.",
      "date": "2026-01-13T00:00:00+01:00",
      "import_date": null,
      "receiver": "Edgar Johannes Weghorst (Mitglied)",
      "billing_id": "",
      "blocked": false,
      "payment_difference": "0.00",
      "counterpart_iban": "",
      "counterpart_bic": "",
      "twingle_donation": false,
      "booking_project": "https://easyverein.com/api/v3.0/booking-project/402045972",
      "sphere": 4,
      "cancels": null,
      "cancellation": null,
      "original_booking": null,
      "correction_booking": null
    },
    {
      "id": 237174219,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:23:53.654450+02:00",
      "updated_at": "2026-11-28T20:23:17.286268+01:00",
      "related_invoice": [
        "https://easyverein.com/api/v3.0/invoice/402054114"
      ],
      "amount": "-235.00",
      "bank_account": "https://easyverein.com/api/v3.0/bank-account/402040509",
      "billing_account": "https://easyverein.com/api/v3.0/billing-account/57780",
      "description": "Übertrag auf Girokonto",
      "date": "2026-01-23T00:00:00+01:00",
      "import_date": null,
      "receiver": "",
      "billing_id": "",
      "blocked": false,
      "payment_difference": "0.00",
      "counterpart_iban": "",
      "counterpart_bic": "",
      "twingle_donation": false,
      "booking_project": null,
      "sphere": 2,
      "cancels": null,
      "cancellation": null,
      "original_booking": null,
      "correction_booking": null
    },
    {
      "id": 237174237,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:23:53.654450+02:00",
      "updated_at": "2026-05-27T06:23:53.795413+02:00",
      "related_invoice": [
        "https://easyverein.com/api/v3.0/invoice/402055632"
      ],
      "amount": "2715.00",
      "bank_account": "https://easyverein.com/api/v3.0/bank-account/402040509",
      "billing_account": "https://easyverein.com/api/v3.0/billing-account/58280",
      "description": "Einnahmen Abendkasse Approved vom 31.1.26",
      "date": "2026-01-31T00:00:00+01:00",
      "import_date": null,
      "receiver": "Barverkauf",
      "billing_id": "",
      "blocked": false,
      "payment_difference": "0.00",
      "counterpart_iban": "",
      "counterpart_bic": "",
      "twingle_donation": false,
      "booking_project": "https://easyverein.com/api/v3.0/booking-project/401287632",
      "sphere": 4,
      "cancels": null,
      "cancellation": null,
      "original_booking": null,
      "correction_booking": null
    },
    {
      "id": 237174732,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:23:53.654450+02:00",
      "updated_at": "2026-05-27T06:23:53.795413+02:00",
      "related_invoice": [
        "https://easyverein.com/api/v3.0/invoice/402060543",
        "https://easyverein.com/api/v3.0/invoice/410421747",
        "https://easyverein.com/api/v3.0/invoice/410421855",
        "https://easyverein.com/api/v3.0/invoice/410422236"
      ],
      "amount": "-1779.70",
      "bank_account": "https://easyverein.com/api/v3.0/bank-account/402040509",
      "billing_account": "https://easyverein.com/api/v3.0/billing-account/58757",
      "description": "Ausgaben auf der Approved vom 31.1.26",
      "date": "2026-01-31T00:00:00+01:00",
      "import_date": null,
      "receiver": "",
      "billing_id": "",
      "blocked": false,
      "payment_difference": "0.00",
      "counterpart_iban": "",
      "counterpart_bic": "",
      "twingle_donation": false,
      "booking_project": "https://easyverein.com/api/v3.0/booking-project/401287632",
      "sphere": 4,
      "cancels": null,
      "cancellation": null,
      "original_booking": null,
      "correction_booking": null
    },
    {
      "id": 237174825,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:23:53.654450+02:00",
      "updated_at": "2026-05-27T06:23:53.795413+02:00",
      "related_invoice": [
        "https://easyverein.com/api/v3.0/invoice/402063513"
      ],
      "amount": "297.50",
      "bank_account": "https://easyverein.com/api/v3.0/bank-account/402040509",
      "billing_account": "https://easyverein.com/api/v3.0/billing-account/58282",
      "description": "Einnahmen aus der Garderobe auf der Approved vom 31.1.26",
      "date": "2026-01-31T00:00:00+01:00",
      "import_date": null,
      "receiver": "Barverkauf",
      "billing_id": "",
      "blocked": false,
      "payment_difference": "0.00",
      "counterpart_iban": "",
      "counterpart_bic": "",
      "twingle_donation": false,
      "booking_project": "https://easyverein.com/api/v3.0/booking-project/401287632",
      "sphere": 4,
      "cancels": null,
      "cancellation": null,
      "original_booking": null,
      "correction_booking": null
    }
  ],
  "current": 1
}
```

Hinweis Sphären:
 - 1 = Ideeller Bereich
 - 2 = Vermögensverwaltung
 - 4 = Wirtschaftlicher Geschäftsbetrieb
 - 41 = Wirtschaftlicher Geschäftsbetrieb 1
 - 9 = Sammelposten (nicht zugeordnet)

Andere Sphären sollten nicht vorkommen.


### `invoice`-Endpunkz

```
{
  "next": "https://easyverein.com/api/v3.0/invoice?date__gt=2025-12-31&limit=20&page=2",
  "previous": null,
  "results": [
    {
      "id": 402051705,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:24:00.136082+02:00",
      "updated_at": "2026-05-27T06:24:00.377100+02:00",
      "related_bookings": [
        "https://easyverein.com/api/v3.0/booking/237173253"
      ],
      "path": "https://easyverein.com/app/file?category=invoice&path=2026/01/Rechnungen/1770563123245885-scan_2026-02-08_001.pdf&storedInS3=True",
      "related_address": null,
      "payed_from_user": null,
      "approved_from_admin": null,
      "canceled_invoice": null,
      "cancel_invoice": null,
      "charges": { "charge": 0, "chargeBack": 0, "total": 84.0 },
      "bank_account": null,
      "invoice_items": [
        "https://easyverein.com/api/v3.0/invoice-item/402051708"
      ],
      "gross": false,
      "cancellation_description": null,
      "template_name": "",
      "date": "2026-01-13",
      "date_it_happend": "2026-01-13",
      "date_sent": null,
      "dispatch_state": "pending",
      "inv_number": "R-2026-001",
      "receiver": "John X. (Mitglied)",
      "description": "",
      "total_price": "84.00",
      "tax": "0.00",
      "kind": "revenue",
      "ref_number": "65V3JPSNB",
      "payment_difference": "0.00",
      "is_draft": false,
      "is_template": false,
      "creation_date_for_recurring_invoices": null,
      "recurring_invoices_interval": -1,
      "payment_information": "nothing",
      "is_request": false,
      "tax_rate": "0.00",
      "tax_name": null,
      "actual_call_state_name": "",
      "call_state_delay_days": 0,
      "accnumber": 0,
      "guid": "0",
      "selection_acc": null,
      "remove_file_on_delete": false,
      "custom_payment_method": null,
      "is_receipt": true,
      "is_tax_rate_per_invoice_item": false,
      "is_subject_to_tax": false,
      "mode": "invoice",
      "offer_status": "open",
      "offer_valid_until": null,
      "offer_number": "",
      "related_offer": null,
      "closing_description": "",
      "note": "",
      "use_address_balance": false,
      "status_label": "Gebucht",
      "is_payment_difference_shared": false
    },
    { // Beispiel: stornierter Beleg
      "id": 609991578,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-12-25T18:39:26.059555+01:00",
      "updated_at": "2026-12-25T18:46:21.153159+01:00",
      "related_bookings": [
        "https://easyverein.com/api/v3.0/booking/249828477"
      ],
      "path": "https://easyverein.com/app/file?category=invoice&path=2026/12/Rechnungen/1798219715831828-Rechnung_E0070FC14D.pdf&storedInS3=True",
      "related_address": "https://easyverein.com/api/v3.0/contact-details/556814430",
      "payed_from_user": null,
      "approved_from_admin": null,
      "canceled_invoice": null,
      "cancel_invoice": "https://easyverein.com/api/v3.0/invoice/609991632",
      "charges": { "charge": 0, "chargeBack": 0, "total": 0.95 },
      "bank_account": null,
      "invoice_items": [
        "https://easyverein.com/api/v3.0/invoice-item/647879604"
      ],
      "gross": true,
      "cancellation_description": null,
      "template_name": "None",
      "date": "2026-12-12",
      "date_it_happend": null,
      "date_sent": null,
      "dispatch_state": "pending",
      "inv_number": "R-2026-520",
      "receiver": "Deutsche Post AG\r\n",
      "description": "Vielen Dank für Ihre Bestellung E0070FC14D bei Deutsche Post DHL",
      "total_price": "0.95",
      "tax": "0.00",
      "kind": "expense",
      "ref_number": "E0070FC14D",
      "payment_difference": "0.00",
      "is_draft": false,
      "is_template": false,
      "creation_date_for_recurring_invoices": null,
      "recurring_invoices_interval": -1,
      "payment_information": "nothing",
      "is_request": false,
      "tax_rate": "0.00",
      "tax_name": null,
      "actual_call_state_name": "",
      "call_state_delay_days": 0,
      "accnumber": 0,
      "accnumber": 0,
      "guid": "0",
      "selection_acc": null,
      "remove_file_on_delete": false,
      "custom_payment_method": null,
      "is_receipt": true,
      "is_tax_rate_per_invoice_item": false,
      "is_subject_to_tax": false,
      "mode": "invoice",
      "offer_status": "open",
      "offer_valid_until": null,
      "offer_number": "",
      "related_offer": null,
      "closing_description": "",
      "note": "",
      "use_address_balance": false,
      "status_label": "Storniert",
      "is_payment_difference_shared": false
    },
    { // Beispiel: Stornobeleg
      "id": 609991632,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-12-25T18:46:20.937974+01:00",
      "updated_at": "2026-12-25T18:46:21.083914+01:00",
      "related_bookings": [
        "https://easyverein.com/api/v3.0/booking/249828474"
      ],
      "path": "https://easyverein.com/app/file?category=invoice&path=2026/12/Rechnungen/1798220780804068-R-2026-521.pdf&storedInS3=True",
      "related_address": "https://easyverein.com/api/v3.0/contact-details/556814430",
      "payed_from_user": null,
      "approved_from_admin": null,
      "canceled_invoice": "https://easyverein.com/api/v3.0/invoice/609991578",
      "cancel_invoice": null,
      "charges": { "charge": 0, "chargeBack": 0, "total": 0.95 },
      "bank_account": null,
      "invoice_items": [
        "https://easyverein.com/api/v3.0/invoice-item/647879913"
      ],
      "gross": true,
      "cancellation_description": "Duplikat",
      "template_name": "None",
      "date": "2026-12-25",
      "date_it_happend": null,
      "date_sent": null,
      "dispatch_state": "pending",
      "inv_number": "R-2026-521",
      "receiver": "Deutsche Post AG\r\n",
      "description": "<p style=\"text-align:left;\">Vielen Dank für Ihre Bestellung E0070FC14D bei Deutsche Post DHL</p>",
      "total_price": "0.95",
      "tax": "0.00",
      "kind": "cancel",
      "ref_number": "E0070FC14D",
      "payment_difference": "0.00",
      "is_draft": false,
      "is_template": false,
      "creation_date_for_recurring_invoices": null,
      "recurring_invoices_interval": -1,
      "payment_information": "nothing",
      "is_request": false,
      "tax_rate": "0.00",
      "tax_name": null,
      "actual_call_state_name": "",
      "call_state_delay_days": 0,
      "accnumber": 0,
      "guid": "0",
      "selection_acc": null,
      "remove_file_on_delete": false,
      "custom_payment_method": null,
      "is_receipt": false,
      "is_tax_rate_per_invoice_item": false,
      "is_subject_to_tax": false,
      "mode": "invoice",
      "offer_status": "open",
      "offer_valid_until": null,
      "offer_number": "",
      "related_offer": null,
      "closing_description": "",
      "note": "",
      "use_address_balance": false,
      "status_label": "Storno zu R-2026-520",
      "is_payment_difference_shared": false
    },
    { // Beispiel: Beleg ohne Bild
      "id": 568465599,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-09-09T13:05:03.121251+02:00",
      "updated_at": "2026-09-09T13:05:03.293433+02:00",
      "related_bookings": [
        "https://easyverein.com/api/v3.0/booking/243323922"
      ],
      "path": "",
      "related_address": "https://easyverein.com/api/v3.0/contact-details/529343835",
      "payed_from_user": null,
      "approved_from_admin": null,
      "canceled_invoice": null,
      "cancel_invoice": null,
      "charges": { "charge": 0, "chargeBack": 0, "total": 3.0 },
      "bank_account": null,
      "invoice_items": [
        "https://easyverein.com/api/v3.0/invoice-item/568465602"
      ],
      "gross": false,
      "cancellation_description": null,
      "template_name": "",
      "date": "2026-09-07",
      "date_it_happend": null,
      "date_sent": null,
      "dispatch_state": "pending",
      "inv_number": "R-2026-385",
      "receiver": "Postbank\r\n53243 Bonn\r\n",
      "description": "",
      "total_price": "3.00",
      "tax": "0.00",
      "kind": "expense",
      "ref_number": "R1RE5HTDM",
      "payment_difference": "0.00",
      "is_draft": false,
      "is_template": false,
      "creation_date_for_recurring_invoices": null,
      "recurring_invoices_interval": -1,
      "payment_information": "nothing",
      "is_request": false,
      "tax_rate": "0.00",
      "tax_name": null,
      "actual_call_state_name": "",
      "call_state_delay_days": 0,
      "accnumber": 0,
      "guid": "0",
      "selection_acc": null,
      "remove_file_on_delete": false,
      "custom_payment_method": null,
      "is_receipt": true,
      "is_tax_rate_per_invoice_item": false,
      "is_subject_to_tax": false,
      "mode": "invoice",
      "offer_status": "open",
      "offer_valid_until": null,
      "offer_number": "",
      "related_offer": null,
      "closing_description": "",
      "note": "",
      "use_address_balance": false,
      "status_label": "Gebucht",
      "is_payment_difference_shared": false
    },
    { // Beispiel: Beleg mit mehreren Zeilen
      "id": 568540365,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-09-09T13:36:48.239623+02:00",
      "updated_at": "2026-09-09T13:36:48.610985+02:00",
      "related_bookings": [
        "https://easyverein.com/api/v3.0/booking/242442531"
      ],
      "path": "https://easyverein.com/app/file?category=invoice&path=2026/04/Rechnungen/1788953808088106-Rechnung_R-IN-26-463_FLC_-_Frankfurter_Leder_Club_e.V._2026-04-30-4.pdf&storedInS3=True",
      "related_address": null,
      "payed_from_user": null,
      "approved_from_admin": null,
      "canceled_invoice": null,
      "cancel_invoice": null,
      "charges": { "charge": 0, "chargeBack": 0, "total": 364.2 },
      "bank_account": null,
      "invoice_items": [
        "https://easyverein.com/api/v3.0/invoice-item/568540380",
        "https://easyverein.com/api/v3.0/invoice-item/568540389",
        "https://easyverein.com/api/v3.0/invoice-item/568540398"
      ],
      "gross": false,
      "cancellation_description": null,
      "template_name": "",
      "date": "2026-04-30",
      "date_it_happend": "2026-07-19",
      "date_sent": null,
      "dispatch_state": "pending",
      "inv_number": "R-IN-26-463",
      "receiver": "CSD Frankfurt e.V.\r\nBad Vilbel DE-61118\r\nAm Webergarten 4",
      "description": "",
      "total_price": "364.20",
      "tax": "34.20",
      "kind": "expense",
      "ref_number": "AXX418DXF",
      "payment_difference": "0.00",
      "is_draft": false,
      "is_template": false,
      "creation_date_for_recurring_invoices": null,
      "recurring_invoices_interval": -1,
      "payment_information": "nothing",
      "is_request": false,
      "tax_rate": "0.00",
      "tax_name": null,
      "actual_call_state_name": "",
      "call_state_delay_days": 0,
      "accnumber": 0,
      "guid": "0",
      "selection_acc": null,
      "remove_file_on_delete": false,
      "custom_payment_method": null,
      "is_receipt": true,
      "is_tax_rate_per_invoice_item": false,
      "is_subject_to_tax": false,
      "mode": "invoice",
      "offer_status": "open",
      "offer_valid_until": null,
      "offer_number": "",
      "related_offer": null,
      "closing_description": "",
      "note": "",
      "use_address_balance": false,
      "status_label": "Gebucht",
      "is_payment_difference_shared": false
    }
  ],
  "current": 1
}
```

Hier eine der Belegzeilen (GET von https://easyverein.com/api/v3.0/invoice-item/568540380):

```
{
  "id": 568540380,
  "org": "https://easyverein.com/api/v3.0/organization/35967",
  "related_invoice": "https://easyverein.com/api/v3.0/invoice/568540365",
  "billing_account": null,
  "total_price": 95.2,
  "article_object": null,
  "created_at": "2026-09-09T13:36:48.380341+02:00",
  "updated_at": "2026-09-09T13:36:48.380481+02:00",
  "quantity": "1.00",
  "unit_price": "80.00",
  "title": "Standplatz 3x3m (Vereine/Gruppen/Gemeinnütziges)",
  "description": "",
  "tax_rate": "19.00",
  "gross": false,
  "tax_name": " ",
  "sphere": 9,
  "cost_centre": "",
  "deducted_existing_balance": false,
  "electronic_total_price_with_tax": "95.20",
  "copied_from_parent": null
}
```

### `contact-details`-Endpunkt

Beispieldaten von `GET https://easyverein.com/api/v3.0/contact-details`:

```
{
  "next": "https://easyverein.com/api/v3.0/contact-details?page=2",
  "previous": null,
  "results": [
    {
      "id": 410421972,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:23:51.243344+02:00",
      "updated_at": "2026-05-27T06:23:51.401175+02:00",
      "contact_details_groups": [],
      "name": "Bauhaus GmbH & Co KG",
      "first_name": "",
      "family_name": "",
      "age": null,
      "private_email": "",
      "company_email": "",
      "is_company": true,
      "member": null,
      "method_of_payment_name": "Nicht ausgewählt",
      "copied_instances": [],
      "copied_from_parent": null,
      "custom_fields": [],
      "gps_coordinates": {},
      "salutation": "",
      "name_affix": "",
      "date_of_birth": null,
      "preferred_email_field": 0,
      "preferred_communication_way": 0,
      "company_name": "Bauhaus GmbH & Co KG",
      "invoice_company": false,
      "send_invoice_company_mail": false,
      "company_email_invoice": "",
      "address_company": false,
      "private_phone": "",
      "company_phone": "",
      "mobile_phone": "",
      "street": "",
      "city": "",
      "state": "",
      "zip": "",
      "country": "",
      "country_code": "other",
      "company_street": "Edisonstr. 3",
      "company_city": "Hanau",
      "company_state": "Hessen",
      "company_zip": "63457",
      "company_country": "Deutschland",
      "company_country_code": "other",
      "company_name_invoice": "",
      "company_street_invoice": "",
      "company_city_invoice": "",
      "company_state_invoice": "",
      "company_zip_invoice": "",
      "company_country_invoice": "",
      "company_country_code_invoice": "other",
      "company_address_suffix_invoice": "",
      "company_phone_invoice": "",
      "professional_role": "",
      "balance": "0.00",
      "iban": "",
      "bic": "",
      "internal_note": "",
      "bank_account_owner": "",
      "sepa_mandate": null,
      "sepa_date": null,
      "method_of_payment": 0,
      "datev_account_number": 0,
      "datev_creditor_number": 0,
      "buyer_reference": "",
      "copied_from_parent_start_date": null,
      "copied_from_parent_end_date": null,
      "copied_from_parent_end_date_action": null,
      "address_suffix": "",
      "company_address_suffix": "",
      "primary_email": "",
      "address_string_invoice": "Bauhaus GmbH & Co KG\nEdisonstr. 3\n63457 Hanau\nDeutschland",
      "change_requests": [],
      "custom_payment_method": null,
      "former_member_data": null,
      "deletable": true
    },
    {
      "id": 415472151,
      "org": "https://easyverein.com/api/v3.0/organization/35967",
      "delete_after_date": null,
      "deleted_by": "",
      "created_at": "2026-05-27T06:23:51.243344+02:00",
      "updated_at": "2026-08-10T00:39:21.222826+02:00",
      "contact_details_groups": [],
      "name": "Hannes Woltermann",
      "first_name": "Hannes",
      "family_name": "Woltermannmann",
      "age": 52,
      "private_email": "woltermann@googlemail.com",
      "company_email": "",
      "is_company": false,
      "member": "https://easyverein.com/api/v3.0/member/5659047",
      "method_of_payment_name": "Nicht ausgewählt",
      "copied_instances": [],
      "copied_from_parent": null,
      "custom_fields": [],
      "gps_coordinates": {
        "latitude": "50.17",
        "longitude": "9.52"
      },
      "salutation": "",
      "name_affix": "",
      "date_of_birth": "1972-07-17",
      "preferred_email_field": 1,
      "preferred_communication_way": 0,
      "company_name": "",
      "invoice_company": false,
      "send_invoice_company_mail": false,
      "company_email_invoice": "",
      "address_company": false,
      "private_phone": "",
      "company_phone": "",
      "mobile_phone": "0162-123456",
      "street": "An der Müllhalde 15",
      "city": "Kronberg",
      "state": "",
      "zip": "61476",
      "country": "Deutschland",
      "country_code": "DE",
      "company_street": "",
      "company_city": "",
      "company_state": "",
      "company_zip": "",
      "company_country": "",
      "company_country_code": "DE",
      "company_name_invoice": "",
      "company_street_invoice": "",
      "company_city_invoice": "",
      "company_state_invoice": "",
      "company_zip_invoice": "",
      "company_country_invoice": "",
      "company_street_invoice": "",
      "company_city_invoice": "",
      "company_state_invoice": "",
      "company_zip_invoice": "",
      "company_country_invoice": "",
      "company_country_code_invoice": "DE",
      "company_address_suffix_invoice": "",
      "company_phone_invoice": "",
      "professional_role": "",
      "balance": "0.00",
      "iban": "",
      "bic": "",
      "internal_note": "",
      "bank_account_owner": "",
      "sepa_mandate": null,
      "sepa_date": null,
      "method_of_payment": 0,
      "datev_account_number": 0,
      "datev_creditor_number": 0,
      "buyer_reference": "",
      "copied_from_parent_start_date": null,
      "copied_from_parent_end_date": null,
      "copied_from_parent_end_date_action": null,
      "address_suffix": "",
      "company_address_suffix": "",
      "primary_email": "woltermann@googlemail.com",
      "address_string_invoice": "Hannes Woltermann\nAn der Müllhalde 15\n61476 Kronberg\nDeutschland",
      "change_requests": [],
      "custom_payment_method": null,
      "former_member_data": null,
      "deletable": false
    }
  ],
  "current": 1
}
```

### `refresh-token`-Endpunkt

`GET https://easyverein.com/api/v3.0/refresh-token`

"Get the new token. Every new token is expiresIn days valid (usually
30 days) but should be replaced after half the valid time. -- If a
token is only valid for 10 minutes or less, we tell the client to
immediately refresh the token.​"

Response:
```
{
  "Bearer": "<new token>"
}
```

Laut der allgemeinen Beschreibung in `easyVerein-v3.0.json` ersetzt das neue
Token das alte sofort. Ist noch keine Erneuerung nötig, liefert der Endpunkt das
aktuelle Token unverändert zurück.
