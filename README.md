# flc-easyverein-backup
Automatisches Back-Up der Belege und Buchungen in easyVerein

Siehe [Spezifikation](doc/Spezifikation.md) und
[Anmerkungen zur API](doc/API-Anmerkungen.md).

## Bauen

Benötigt wird Node.js ab Version 22.12.

```bash
npm ci
npm run build
```

`npm run build` prüft die Typen und erzeugt mit vite das Skript
`dist/get-invoices.js`. Alle Abhängigkeiten sind darin eingebettet, zum
Ausführen wird nur Node.js benötigt. Nur die Typen prüfen:
`npm run typecheck`.

## Ausführen

```bash
node dist/get-invoices.js
```

Vorläufig (bis es die Konfigurationsdatei gibt) sind API-Token, Startjahr und
Zielverzeichnis in `main()` in `src/get-invoices.ts` fest eingetragen. Die
Belege landen in `Rechnungen/$jahr/` relativ zum aktuellen Verzeichnis; die
Jahresverzeichnisse müssen bereits existieren.
