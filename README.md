# flc-easyverein-backup
Automatisches Back-Up der Belege und Buchungen in easyVerein

Siehe [Spezifikation](doc/Spezifikation.md) und
[Anmerkungen zur API](doc/API-Anmerkungen.md).

## Bauen

Zum Bauen und Testen wird Node.js ab Version 22.12 benötigt. Das fertige Skript
läuft ab Version 20.19.

```bash
npm ci
npm run build
```

`npm run build` prüft die Typen und erzeugt mit vite das Skript
`dist/get-invoices.js`. Alle Abhängigkeiten sind darin eingebettet, zum
Ausführen wird nur Node.js benötigt. Nur die Typen prüfen:
`npm run typecheck`.

Tests ausführen: `npm test`. Mit `npm run smoke` wird das gebaute Skript gegen
einen lokalen Server gestartet; das geht auch mit Node.js 20.

## Konfigurieren

`config.example.json` nach `config.json` kopieren und anpassen:

 - `token`: Datei, die nur das API-Token enthält
 - `data`: Verzeichnis für die gesicherten Daten
 - `log`: Verzeichnis für die Log-Datei `backup.log`

Relative Pfade beziehen sich auf das Verzeichnis der Konfigurationsdatei. Die
Verzeichnisse werden bei Bedarf angelegt. Die Token-Datei sollte nur für den
ausführenden Benutzer lesbar sein (`chmod 600`).

### API-Token

Ein Token gilt 30 Tage. Das Skript erneuert es automatisch nach etwa 15 Tagen
und schreibt es in die Token-Datei, die daher beschreibbar sein muss. Zu
beachten ist:

 - Das alte Token wird bei der Erneuerung sofort ungültig. Das Token darf daher
   nur an einer Stelle benutzt werden, nicht auf einem zweiten Rechner oder in
   einem anderen Programm.
 - Läuft das Skript länger als etwa zwei Wochen nicht, kann das Token
   ablaufen. Das Skript bricht dann mit `status=401` ab, und in easyVerein muss
   ein neues Token angelegt und in die Token-Datei geschrieben werden.

## Ausführen

```bash
node dist/get-invoices.js /pfad/zu/config.json
```

Ohne Argument wird `config.json` im aktuellen Verzeichnis gelesen. Gesichert
werden Belege und Buchungen ab dem 1. Januar des vorherigen Kalenderjahres nach
`$data/$jahr/` sowie Kontenplan, Bankkonten und Projekte nach `$data/`.
Die Adressen zu den Belegen stehen in `$data/Adressen/`; sie enthalten
persönliche Daten, das Verzeichnis sollte daher nicht allgemein lesbar sein. Bereits gesicherte Belege werden nicht noch einmal
heruntergeladen.

Meldungen stehen nur in der Log-Datei. Bei einem fatalen Fehler wird er
zusätzlich auf stderr ausgegeben und der Exit-Code ist 1, so dass cron eine
E-Mail schickt. Beispiel für die crontab:

```
17 3 * * * node /opt/flc-easyverein-backup/dist/get-invoices.js /opt/flc-easyverein-backup/config.json
```

Eine Vorlage für die Rotation der Log-Datei ist
[doc/logrotate.example](doc/logrotate.example).
