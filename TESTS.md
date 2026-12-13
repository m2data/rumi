# Regressionstest für den Geschäftsobjekt-Explorer

Alles in `test/`, keine Abhängigkeiten, nur Node.

    node test/smoke.js [pfad/zur/geschaeftsobjekt-explorer.html]

Ohne Pfadangabe wird die gebaute Datei `dist/geschaeftsobjekt-explorer.html`
geprüft. Zusammenbau und Prüfung hängen so zusammen:

    node build.js && node test/smoke.js

Rückgabewert 0 bei Erfolg, 1 bei mindestens einem Fehlschlag — damit lässt sich
der Aufruf in einen Pre-Commit-Hook oder eine Pipeline hängen.

## Was die Dateien tun

**`domshim.js`** ist ein sehr kleines DOM: HTML-Parser, Selektoren, `classList`,
`dataset`, `innerHTML`, Ereignisverteilung. Gerade genug, um die App wirklich zu
starten. Kein Browser, kein npm-Paket.

**`harness.js`** lädt einzelne `src`-Module (statt der gebauten Datei) in einen
gemeinsamen Gültigkeitsbereich und reicht `document`/`S` hinein. Damit prüfen
Modell- und Layout-Test einzelne Funktionen, ohne die ganze App zu starten.

**`geo.js`** bündelt die Geometrie-Helfer der Tests (Streckenschnitt,
Kreuzungszählung Zentrum-zu-Zentrum und entlang gerouteter Segmente,
Kantenpfad-Aufbau). Neue Tests nutzen diese Zähler statt eigener Kopien —
sonst messen zwei Tests still Verschiedenes.

**`model.test.js`** prüft `yaml.js` + `model.js` (auch die Modellart der
Quelltabellen): YAML-Rundlauf (Tabs wie
Leerzeichen), Aufbau von Objekten, Attributen und Beziehungen sowie die
Prüfregeln (unbekanntes Ziel, fehlende Domain, doppelte Beziehung, Selbstbezug …)
und einen Rundlauf am ausgelieferten Modell. Dazu die YAML-Besonderheiten
(Inline-Sammlungen, Anker/Alias/Merge, Tags, mehrzeilige Zeichenketten in
Anführungszeichen, Zahlen und null nach YAML 1.2, Meldung jeder nicht
gelesenen Zeile) und `yamlEinheitlich`: einheitliche Schreibweise, einmal
angewandt genügt, und an jeder Datei unter `models/` bleibt der Inhalt gleich.

**`layout.test.js`** prüft `layout.js` (mit `render.js` fürs orthogonale
Verfahren): alle vier Anordnungsverfahren liefern brauchbare Koordinaten,
`separate()` löst Überdeckungen auf, kein Knoten verdeckt einen anderen, und die
Kantenführung bleibt bei einer Kette kreuzungsfrei.

**`outline.test.js`** prüft `hierarchie.js`: `buildOutline()` liest die Übersicht
zu einem Diagramm-Baum (Beschreibung, Objektliste, Kinder), vergibt pfadbasierte
Kennungen und meldet Objekte, die es im Modell nicht gibt. Dazu der kleine
Markdown-Renderer (`renderMarkdown`): Überschriften, fett/kursiv, Listen, Links
und HTML-Maskierung gegen Einschleusen.

**`smoke.js`** ist der Läufer des Rauchtests: er startet die Themendateien
unter **`rauch/`** nacheinander, jede in einem eigenen Node-Prozess mit einer
frischen App-Instanz — die Themen teilen also keinen Zustand und lassen sich
auch einzeln ausführen (`node test/rauch/kanten.js`). Der gemeinsame Start
(HTML laden, App im Mini-DOM booten) liegt in `rauch/start.js`. Die Themen:

- **`kanten.js`** — Kanten bearbeiten: auswählen, Stützpunkte, Anschlusspunkte,
  Segmente, Doppelklick, Ortho-Formen, Selbstbezug.
- **`beschriftung.js`** — Beziehungsbeschriftungen: frei verschiebbar auf Kante
  und Schleife, automatisches Entzerren.
- **`auswahl.js`** — Auswahl und Tastatur: Klick-Verhalten, Bereichs-Layout,
  Pfeiltasten/Entf, Rückgängig/Wiederherstellen, Ausrichten und Verteilen über
  die Leiste, Strg+Klick/Escape/Strg+A, Anordnen-Menü.
- **`zeiger.js`** — was auf der leeren Fläche beginnt: Rahmen aufziehen,
  Schwenken, Zoom (Rad, Knöpfe, Grenzen), dazu das Versetzen eines Mittelstücks
  in einem Zug, der schon Knicke hat.
- **`anzeige.js`** — Seitenleiste und Kästen: Inhaltsauswahl, Prüfliste
  (Gruppen, Sprung zum Objekt), Objektliste, Kastengeometrie.
- **`seitenleiste.js`** — Breite der Seitenleiste: Ziehgriff an ihrer Kante,
  Grenzen, Doppelklick auf die Standardbreite; der Inhalt bestimmt die Breite
  nicht (lange Wörter brechen um, die Leiste springt nicht auf); eine reine
  Ansichtseinstellung, weder Änderung noch Teil der Positionsinformationen.
- **`elemente.js`** — Quelle und Domäne als eigene Elemente (Einstellungen):
  je Objekt eigene Kästen rechts daneben, gesperrter Inhalt-Eintrag, Ein- und
  Ausblenden mit dem Objekt, gemerkte Einstellung, dasselbe in der Hierarchie;
  die Haken gelten je Diagramm (Komplettansicht und jedes Diagramm für sich,
  gemerkt, Strg+Z, Umbenennen).
- **`tabquellen.js`** — Table_Sources als eigenes Element und als Zeilen im
  Kasten, nur bei den Geschäftsobjekten: bei den Quelltabellen weder
  „Quellen" noch „Quelltabellen", gemerkte Einstellung.
- **`hierarchie.js`** — Hierarchie-Modus: Baum, Ausschnitte, Beschreibung,
  Strukturänderungen, verknüpfte Objekte, Markdown im Export.
- **`sitzung.js`** — Sitzung, Dateien, Export: PNG-Maßstab und -Limit,
  Delta-Merge, kein Merken im Browser samt Warnung beim Verlassen, keine
  externen Quellen; dazu das
  Dateimenü Knopf für Knopf, die Ladewege über die Dateifelder und das Ablegen
  einer Datei auf der Zeichenfläche; dazu „Stand speichern" in dieselbe Datei
  (Dateizugriff vorhanden, Dialog abgebrochen, Dateizugriff fehlt → Download);
  dazu, dass jede heruntergeladene YAML und der eingebettete Stand einheitlich
  geschrieben sind (die Test-Attrappe für `Blob` behält dafür ihren Inhalt).
- **`pflege.js`** — Geschäftsobjekte bearbeiten: Einstellung „Geschäftsobjekte
  bearbeiten" (Vorgabe aus, Haken im Menü „Einstellungen", nicht im Verlauf),
  Formular im Reiter „Details" (Quellen ordnen und überschneidend gruppieren),
  Text-Chirurgie am Modell-YAML (Kommentare und
  Formatierung unberührter Stellen bleiben), Umbenennen samt Verweisen und
  Kennungen, Anlegen, Löschen (einzeln per Rechtsklick, mehrere über den
  Löschmodus der Objektliste — Kästchen, alle/keine, Suche, Abbrechen —, ein Verlaufsschritt, kein Wiederauftauchen in der Übersicht), Rückgängig; Zusatzattribute (Dialog, Feldnamen
  mit `_ - / .`, Lesen/Schreiben von Bestellung und Bestellung_VRS neben
  `schema.org`, Erhalt beim Neuschreiben eines Attributs).
- **`einstellungen.js`** — was sich der Browser merkt: die drei Schalter
  (Bearbeiten, Quelltabellen verwenden/bearbeiten) überleben das Neuladen und
  gewinnen gegen die Datei, die Zusatzattribute nur ohne Liste in der Datei;
  Strg+Z nimmt das Gemerkte mit zurück, schreibt aber sonst nichts; gemerkte
  Schlüssel, die das Modell nicht kennt, erscheinen weder in Details noch im
  Formular. Dazu der Lizenzhinweis: Haken für SVG und PNG (Verlauf, Stand,
  Vorgabe ein), die Angaben unter `meta` ändern, ohne anderes anzufassen.
- **`schreibweise.js`** — „Schreibweisen …": Delta der Quelltabellen und
  Geschäftsobjekte sowie die Übernahme ohne Groß/Klein (Name des Bestands
  bleibt, Verweise folgen), Namen beim Einlesen in eine Schreibweise bringen
  (Tabelle, Spalte, `references`, Beziehungsziel und -name; System bleibt),
  Bestand anpassen samt Lage, Zuordnung und Herkunft, Strg+Z, Dialog,
  Merken und Positionsinformationen.
- **`uebernahme.js`** — Geschäftsobjekte aus den Quelltabellen übernehmen:
  beim Laden der Datei und über das Menü, Anlegen und Ergänzen (Domäne,
  Beschreibung mit Herkunftsmarke und ohne Doppel, Business Keys aus den
  Primärschlüsseln, jedes Attribut, gleichnamige werden eins, umgesetzte Beziehungen und
  Verweise, eingeschaltete Zusatzfelder), nur Tabellen mit
  `business_object` (auch per Delta), die übrigen als Hinweis gemeldet und
  über „Quelltabellen als Geschäftsobjekte übernehmen" unter ihrem
  Tabellennamen übernommen, ohne dass einer der beiden Läufe die Herkunft
  des anderen anfasst, Quelltabellen
  ohne Business Keys, die
  Herkunftsfelder `Table_Sources`/`Relation_Sources`/`attribut_sources`,
  Aktualisieren bei jedem Lauf (Beschreibungsblock erneuern, Eigenschaften aus
  übereinstimmenden Quellen, Weggefallenes entfernen — Attribute und
  Beziehungen ohne verbliebene Quelle ganz, von Hand gepflegte bleiben —, Schutzregel für Tabellen
  anderer Dateien, zweiter Lauf ohne Änderung), Rückfrage nach verwaisten
  Geschäftsobjekten beim Laden (Ja/Nein, Hierarchie, eingehende Beziehungen,
  teilweise Betroffene), Delta Quelltabellen (ergänzen, zusammenführen, Spalten
  und Beziehungen abgleichen, auch in Form D, ohne oder mit leerem Feld bleiben
  sie, an den Geschäftsobjekten entfällt, was keine Quelle mehr hat, keine Tabelle
  löschen, neues System), ein Verlaufsschritt, Erhalt der Herkunft beim
  Bearbeiten; dazu Domain als Liste und die führende Domäne (leading_domain) in
  Objektliste, Kasten, Domänen-Element,
  Suche, Details und Formular.
- **`attributdialog.js`** — Attribute aus mehreren Quellen: die Übernahme
  führt gleichnamige zusammen und bringt alle anderen ein; der Dialog
  „Attribute zusammenführen“ (nur mit Pflegeschalter, nur am
  Geschäftsobjekt) führt markierte zusammen, trennt Quellen ab, benennt um —
  Business Keys und `references` ziehen mit; Prüfung auf abweichende Typen,
  Ablehnung ungültiger Namen, Abbrechen, ein Verlaufsschritt, nur geänderte
  Zeilen.
- **`quellen.js`** — die Ebene der Quelltabellen: Schalter „Quelltabellen
  verwenden" (Vorgabe aus, im Verlauf), Bereich mit den automatischen
  Diagrammen je Quellsystem (geschützt) und eigenen Gegenüberstellungen, das
  Geschäftsobjekt als eigenes Element (einmal je Diagramm, nur dort),
  Kennungen `System.Tabelle` (zwei gleichnamige Tabellen in verschiedenen
  Systemen), „Quelltabellen bearbeiten" (Systemwechsel hängt die Tabelle um,
  Zuordnung auch eingetippt, nur geänderte Zeilen, Umbenennen, Punkt im Namen, Anlegen,
  Löschen (auch mehrere; Herkunft und source_systems an den
  Geschäftsobjekten gehen mit, die
  Objekte bleiben), die flache Form vom 2026-10-07), das Nachziehen der Zuordnung beim Umbenennen
  eines Geschäftsobjekts, die beiden Dateien laden und speichern, Stand und
  ältere Positionsinformationen.
- **`fuehrung.js`** — weiche Kantenführung im dichten kombinierten Modell
  (willibald + Delta crm + sap-finanz): kein Pendeln zwischen den Seiten
  (Blitzmuster), kaum Züge außerhalb ihres Anschluss-Intervalls (Kringel),
  Anschlüsse zeigen dorthin, wohin ihr Zug läuft (Knickwinkel). Der letzte
  Abschnitt deckelt zusätzlich **Kästen mit Domain, Business Keys und Quellen
  in echten Maßen** (der Inhalt der früheren Ansicht 2) in allen vier
  Richtungen und beiden Verfahren — die Darstellung der Praxis, deren
  Geometrie sich von der vereinheitlichten deutlich unterscheidet.
- **`ortho.js`** — rechtwinklige Führung im dichten Modell `verquer_bo.yaml`:
  keine Haken weit außerhalb des Anschluss-Intervalls, parallele Beziehungen
  zwischen denselben zwei Objekten kreuzen einander nicht, Deckel je
  Flussrichtung. Dazu die Gegenprobe, dass die weiche Führung unberührt
  bleibt. Zwei Abweichungen von den übrigen Themen, beide notwendig, um die
  gemeldete Anordnung überhaupt zu treffen: das Modell wird **geladen** statt
  als Delta ergänzt (sonst liegt es auf dem ausgelieferten Willibald-Modell,
  und dessen elf Objekte verschieben Ebenen und Reihenfolge), und die
  Kastenmaße bleiben, wie die App sie rechnet, statt vereinheitlicht zu
  werden. Beides war zuvor falsch — der Test bestand, während der gemeldete
  Fehler unverändert im Bild stand.

Ein neuer Rauchtest gehört in die passende Themendatei; wächst ein Thema aus
dem Rahmen, bekommt es eine eigene Datei — der Läufer nimmt jede `*.js` unter
`rauch/` automatisch mit.

## Abdeckung messen

    node test/abdeckung.js

Baut zusammen, lässt die vier Einstiege noch einmal mit eingeschalteter
V8-Coverage laufen und rechnet das Ergebnis auf die Dateien in `src/` zurück:
eine Tabelle je Modul und die längsten ungedeckten Strecken mit Zeilennummern.
Der Aufruf gehört **nicht** in die Pflichtkette — er führt die Suite ein zweites
Mal aus und ist zum Nachsehen da, wo Prüfungen fehlen, nicht als Tor.

Zwei Dinge daran sind nicht offensichtlich:

- Die App läuft in den Tests über `new Function` (gebaute HTML bzw. Module aus
  `src/`); V8 meldet solche Skripte ohne Namen. `abdeckung-hook.js` wird deshalb
  vorgeschaltet und schreibt die Rümpfe mit, zugeordnet wird über die Länge.
- Gemessen wird je Prozess getrennt und danach **verodert**. Verschmilzt man die
  Bereiche aller Prozesse vor der Auswertung, löscht ein in Prozess A nie
  betretener Zweig, was Prozess B durchlaufen hat — die Quote hängt dann an der
  Dateireihenfolge und fällt um mehr als zehn Punkte zu tief aus.

## Warum das nötig ist

Prüfungen am reinen Modell — Layoutgüte, Kreuzungen, YAML-Rundlauf — laufen ohne
DOM und sagen nichts darüber aus, **ob man die Funktion erreicht**. Ein
hängengebliebener Zustandsschalter, ein fehlendes Element, ein Ereignis, das nicht
mehr ankommt: alles davon lässt die Rechenlogik intakt und macht die Bedienung
trotzdem unbenutzbar. Genau diese Lücke schließt der Rauchtest.

## Nach jeder Änderung

    node build.js && node test/smoke.js && node test/model.test.js && node test/layout.test.js && node test/outline.test.js && echo "ok"

## Definition of Done

Jede Änderung gilt erst als fertig, wenn sie einen Test hat:

- **Fehlerbehebung:** ein Test, der auf dem *alten* Stand **fehlschlägt** und mit
  dem Fix besteht. Nur so ist bewiesen, dass der Test den Fehler wirklich
  abdeckt (Beispiel: Selbstbezug verschiebbar — der Test scheitert, solange die
  Schleife keinen Griff bekommt).
- **Feature:** ein Test, der den **Bedienweg** abbildet (klicken, ziehen,
  umschalten), nicht nur das Rechenergebnis.
- **Reines Refactoring** darf ohne neuen Test auskommen, wenn die
  Verhaltensgleichheit anders belegt ist (z. B. byte-/zeichengleiche Ausgabe).

**Layout-Geometrie prüfen:** über den Bedienweg (Klick auf das Verfahren im
Anordnen-Menü), nicht per direktem `ALGOS.…fn(...)`. Der direkte Aufruf umgeht
`runByComponent`, dessen Tiefensuche die Knotenreihenfolge und damit die
Ebenenzuteilung bestimmt — der Test misst sonst eine andere Anordnung als die
App und behauptet Geometrie, die es im Browser nicht gibt. Dazu die Kastenmaße
vereinheitlichen (`n.w = 152; n.h = 38`), sonst hängt das Ergebnis an der
Schriftmessung des Mini-DOM. Beispiele in [`rauch/fuehrung.js`](test/rauch/fuehrung.js).

## Zeitgrenzen

[`rauch/ortho.js`](test/rauch/ortho.js) misst am Ende, wie lange ein erzeugtes
Modell (72 Objekte, 153 Kanten, fester Keim) orthogonal und hierarchisch
braucht. Die Grenzen sind das Doppelte des Medians aus fünf Läufen, geeicht auf
dem Entwicklungsrechner — rot heißt also: mindestens doppelt so langsam wie zum
Zeitpunkt der Eichung. Unter Last werden die Läufe bis zu 1,7-mal so lang;
darum wird bei gerissener Grenze bis zu dreimal gemessen und der schnellste
Lauf gewertet.

Ändert sich die Laufzeit gewollt (oder läuft der Test auf einem deutlich
langsameren Rechner), sind die Konstanten `GRENZE_ORTHO` und `GRENZE_HIER` neu
zu setzen: Median aus mehreren Läufen × 2, Datum und Messwerte in den
Kommentar.

[`rauch/schreibweise.js`](test/rauch/schreibweise.js) misst statt einer
festen Zeit ein Verhältnis im selben Lauf: Delta Quelltabellen (400 Tabellen)
mit Schreibweise und „Kunde = KUNDE" darf höchstens 1,6-mal so lange dauern
wie ohne. So fällt der Rechner heraus; auch hier zählt bei gerissener Grenze
der beste von bis zu drei Läufen.

## Absicherung im Hook

Der Pre-Commit-Hook liegt versioniert unter `hooks/` und wird pro Klon einmalig
aktiviert:

    git config core.hooksPath hooks

Er baut zusammen, lässt alle Tests laufen (bricht bei rot ab) und **weist darauf
hin**, wenn `src/` ohne `test/` geändert wurde — als Erinnerung an die Definition
of Done. Der Hinweis blockiert nicht (Refactorings sind erlaubt), macht das
Weglassen eines Tests aber sichtbar.
