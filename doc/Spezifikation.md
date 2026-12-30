# Back-Up des easyVerein-Finanzmoduls

## Ausführungsumgebung

Es soll ein Skript sein, das automatisch durch einen cron-Job aufgerufen
wird. Meldungen werden in eine Log-Datei geschrieben, die regelmäßig
rotiert wird. In der Regel ist stdout/stderr leer - außer bei fatalem
Abbruch (in diesem Fall wird cron eine E-Mail schicken).

Auch bei erfolgreichem Abschluss der Sicherung soll eine Zeile in die
Log-Datei geschrieben werden.

Es gibt eine Konfigurationsdatei, die vom Skript getrennt ist, und die
nicht in github eingecheckt wird. Hier wird gesetzt:

 - Die Datei $token mit dem aktuellen API-Token
 - Datenverzeichnis $data zum Speichern der Back-Up-Daten
 - Logverzeichnis $log für die Meldungen

Die Konfigurationsdatei ist eine JSON-Datei mit den Feldern `token`, `data`
und `log` (siehe `config.example.json`). Relative Pfade beziehen sich auf das
Verzeichnis der Konfigurationsdatei. Die Datei $token enthält nur das Token
als Text. Die Meldungen stehen in $log/backup.log; die Rotation übernimmt
logrotate (siehe `doc/logrotate.example`).

Das API-Token von easyVerein läuft regelmäßig ab. Per API kann man es
allerdings erneuern. Dies soll automatisch geschehen wenn nötig: das Skript
fragt bei jedem Aufruf zuerst den Endpunkt `refresh-token`, der nach der Hälfte
der Gültigkeit ein neues Token liefert und sonst das aktuelle.
Das aktualisierte API-Token wird dann die in der Konfigurationsdatei
genannte Datei $token geschrieben.

## Umfang der Datensicherung

Bei einem Aufruf werden nur Daten aus dem aktuellen Kalenderjahr und dem
vorherigen Kalenderjahr gesichert. Ältere Daten werden ignoriert.

## Allgemeine Daten

$data/Kontenplan.json: der aktuelle Kontenplan. Enthalten sind nur Konten, die
in einem Kontenplan aktiviert sind (`accounting_plans` ist nicht leer), nicht
alle Konten des Kontenrahmens. Felder:
 - Buchungskontonummer (`number`)
 - Buchungskontoname (`name`)
 - ob das Konto händisch hinzugefügt worden ist (`is_custom`; in der API ist
   dann `org` gesetzt)
 - Standard-Sphäre (`default_sphere`)

$data/Bankkonten.json: die hinterlegten Bankkonten mit:
 - Name (`name`)
 - verbundene Buchungskontonummer (`billing_account`)
 - Startsaldo (`startsaldo`)
 - ggf. IBAN, wenn mit einem echten Bankkonto gekoppelt (`iban`, sonst null)

$data/Projekte.json: die hinterlegten Projekte mit:
 - Name (`name`)
 - Kurzname (`short`)

Diese Dateien werden bei jedem Aufruf neu geschrieben.

## Belege

$data/$jahr/$nummer.json: Belegdaten für den Beleg $nummer im $jahr
 - ID in easyVerein (`id`)
 - Nummer (`inv_number`)
 - Belegdatum (`date`)
 - Art (Ausgabe, Umsatz usw) (`kind`)
 - ob hochgeladenes Belegbild (`is_receipt`)
 - Beschreibung (`description`)
 - Schlusstext (`closing_description`)
 - Belegzeilen (`invoice_items`, jeweils mit Titel/Beschreibung/Betrag:
   `title`, `description`, `total_price`)
 - Gesamtbetrag (`total_price`, immer Absolutwert)
 - ID der zugeordneten Adresse (`related_address`)
 - Text der zugeordneten Adresse (`receiver`)
 - bei einem Stornobeleg die ID des stornierten Belegs (`canceled_invoice`)

$data/$jahr/$nummer-Bild.{pdf,jpeg}: das Belegbild (kann ggf. fehlen;
bei anderen Dateitypen mit entsprechender Endung)

In Dateinamen nicht erlaubte Zeichen der Nummer, z.B. "/", werden durch "_"
ersetzt. Die Nummer kann vom Lieferanten stammen und ist daher nicht unbedingt
eindeutig: ist der Dateiname schon durch einen anderen Beleg belegt, wird
$nummer-$id statt $nummer verwendet.

Entwürfe werden nicht gespeichert (`is_draft`), ebenso Vorlagen, Anträge und
Angebote (`mode` ist nicht "invoice"). Belege können in easyVerein
nicht mehr verändert werden, sobald der Entwurfsmodus verlassen wird.
Daher müssen sie auch nicht noch einmal heruntergeladen werden, wenn sie
bereits existieren.

## Buchungen

$data/$jahr/Buchungen.csv: Alle Buchungen die in dieses Jahr Fallen. Die
Spalten sind:
 - Datum
 - Bankkonto (Name)
 - Buchungskonto (Nummer)
 - Betrag (kann negativ sein)
 - Projekt-Kurzname
 - Sphärennummer
 - Buchungstext
 - Gegenkonto-Name (`receiver`)
 - Transaktionsnummer (`billing_id`)
 - Liste der zugeordneten Belege (Dateinamen ohne Endung, also normalerweise
   die Nummer; mit Komma getrennt)

Die Datei wird bei jedem Aufruf neu geschrieben, sortiert nach Datum. Format:
UTF-8 mit BOM, Semikolon als Trennzeichen, Dezimalkomma.

## Adressen

$data/Adressen/$id.json: alle Adressangaben zu dieser ID, so wie die API sie
liefert (`contact-details`)

Gesichert werden nur Adressen, die einem gesicherten Beleg zugeordnet sind. Die
Dateien werden bei jedem Aufruf neu geschrieben. Ist eine Adresse in easyVerein
gelöscht, bleibt die zuletzt gesicherte Datei erhalten.

## Was nicht gesichert wird

Es wird nicht gesichert:
 - Buchungen ohne Konto und ohne zugeordnete Belege
 - Belege, die noch Entwürfe sind
 - Belege und Buchungen im Papierkorb
 - Belegbilder von gelöschten Belegen
 - zusätzliche Anhänge von Belegen, die man in der Web-Oberfläche hochladen
   kann: die API v3.0 dokumentiert keinen Zugriff darauf. Sie liefert pro Beleg
   nur eine Datei (`path`), das Belegbild.

 
