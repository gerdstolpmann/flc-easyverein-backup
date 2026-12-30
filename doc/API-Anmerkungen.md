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
 - "number_gte": minimale Nummer des Buchungskontos, z.B. "number_gte=42000"
 - "number_lte": maximale Nummer des Buchungskontos, z.B. "number_lte=42999"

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
`skr=42&number_gte=10000&number_lte=99999&limit=100` und folgt dem Link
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
 - `date_gt`: Datum großer oder gleich
 - `date_lt`: Datum kleiner oder gleich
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
