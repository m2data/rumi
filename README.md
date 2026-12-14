# rumi — Geschäftsobjekt-Explorer

Ein Werkzeug, das ein Unternehmensdatenmodell anzeigt: welche Geschäftsobjekte
es gibt, wie sie zusammenhängen, aus welchen Quellen sie stammen und mit welchen
Attributen sie beschrieben sind. Die Anwendung ist eine einzelne HTML-Datei,
läuft offline und lädt nichts nach.

Zur Bedienung siehe das [Benutzerhandbuch](HANDBUCH.md); diese Seite gibt den
Überblick.

## Was das Tool kann

- **Geschäftsobjekte** – das ganze Geschäftsobjektmodell. Unter
  „Einstellungen" lassen sich **Quellen** und **Domäne** als eigene Kästen
  rechts neben jedes Objekt stellen (verbunden über „quelle" bzw. „Domäne");
  das gilt auch in der Hierarchie.
- **GO-Hierarchie** – redaktionell gestaltete Diagramme: ein Baum aus Diagrammen
  (Übersicht → Domänen → Themen), jedes zeigt nur einen Ausschnitt der Objekte
  und hat einen Beschreibungstext (leichtes Markdown). Diagramme sind frei
  anordenbar; verknüpfte Objekte lassen sich zu einer Auswahl hinzuholen. Im Baum
  lassen sich Diagramme per Ziehen umsortieren und umhängen (obere/untere Kante =
  davor/danach, Mitte = als Unterdiagramm).
  Kommt ein Modell ohne Hierarchie, entstehen „Überblick" mit allen Objekten
  und daneben je Domäne ein Diagramm mit deren Objekten. Es sind gewöhnliche
  Diagramme, nur gekennzeichnet (`alle_objekte`, `domäne`): neue Objekte und
  neu zugewiesene Domänen kommen auch nach Speichern und Laden hinzu, eine neue
  Domäne bekommt ein eigenes Diagramm.
- **Pflegen** – zunächst **ausgeschaltet**: im Menü „Einstellungen" der
  Kopfzeile über „Geschäftsobjekte bearbeiten" einschalten. Dann lassen sich
  Geschäftsobjekte und ihre Beziehungen
  im Reiter „Details"
  bearbeiten: Name, Domain (eine oder mehrere, dazu die führende, die als
  einzige angezeigt wird), Beschreibung, Business Keys, Quellen (nach
  Wichtigkeit sortiert, sich überschneidende als Gruppe markiert), Attribute
  (Typ, nullable, PK/AK/FK, Verweisziel) und ausgehende Beziehungen (Ziel, Name,
  Kardinalitäten). „＋ Objekt" über der Objektliste legt ein neues Objekt an,
  „Objekt löschen" nimmt eines samt der Beziehungen darauf wieder heraus. In der
  Objektliste schaltet „Löschen" die Kästchen um: sie wählen dann zum Löschen
  aus (auch über „alle"/„keine", bei einer Suche nur die Treffer), „Löschen (n)"
  löscht in einem Schritt, „Abbrechen" oder Escape beendet. Danach steuern sie
  wieder die Anzeige. Der Rechtsklick auf eine Zeile löscht die Auswahl direkt. Bei einer
  Quelltabelle geht ihre Herkunft an den Geschäftsobjekten mit (Table_Sources,
  attribut_sources, Relation_Sources), dazu ihr Quellsystem in source_systems,
  wenn dem Objekt keine Tabelle daraus bleibt; die Objekte bleiben stehen.
  Umbenennen zieht `to:` und `references:` in allen anderen Objekten mit,
  ebenso Anordnung, Kantenzüge und die Hierarchiebeschreibung. Geschrieben wird
  **in die vorhandene YAML hinein**: geändert wird nur die bearbeitete Stelle —
  Kommentare, Einrückung und Schreibvarianten des Übrigen bleiben stehen; die
  Felder jedes Objekts stehen nach dem Speichern in der Reihenfolge des
  Handbuchs (Anhang A und D). Jede Bearbeitung ist eine Aktion im Verlauf, Strg+Z nimmt sie zurück.
  Der Schalter selbst ist keine: er wandert in Export und
  Positionsinformationen mit — so gibt man einen Stand zum Ansehen weiter, an
  dem sich die Fachdaten nicht verstellen lassen. Anordnen, Kanten umlenken und
  die Hierarchie bleiben davon unberührt.
  **Lizenzhinweis**: „Einstellungen → Lizenzhinweis …" zeigt die Angaben unter
  `meta` und schaltet mit einem Haken, ob sie als Zeile unter SVG- und
  PNG-Bildern stehen (Vorgabe ein; der Haken gehört zum Modell). Ändern lassen
  sich die Angaben mit „Geschäftsobjekte bearbeiten".
  **Im Browser gemerkt** werden nur persönliche Einstellungen, und zwar für
  alle Dateien: „Geschäftsobjekte bearbeiten", „Quelltabellen verwenden" und
  „Quelltabellen bearbeiten" setzen sich gegen die Datei durch, sobald man sie
  einmal umgeschaltet hat. Die Auswahl der Zusatzattribute ist eine gemeinsame
  Liste. Bringt eine Datei eine eigene mit, gilt die der Datei. Angezeigt wird
  nur, was das geladene Modell auch kennt.
- **Quelltabellen** – zunächst **ausgeschaltet** („Einstellungen →
  Quelltabellen verwenden"; ausgeschaltet bleibt alles wie zuvor). Die Einträge
  unter `source_systems` ausformuliert: Tabellen mit denselben Feldern wie ein
  Geschäftsobjekt, dazu genau ein Quellsystem und das zugeordnete
  Geschäftsobjekt, in einer eigenen Datei. Eindeutig ist eine Tabelle erst mit
  ihrem System: `Webshop.Bestellung`. Ein eigener Bereich wie die
  Hierarchie: je Quellsystem ein automatisches Diagramm, daneben frei angelegte
  Gegenüberstellungen (eigene YAML). „Einstellungen → Geschäftsobjekt" stellt
  das zugeordnete Objekt als Kasten ins Diagramm, einmal je Diagramm und mit
  allen seinen Tabellen verbunden. Gepflegt wird über „Quelltabellen
  bearbeiten" wie bei den Geschäftsobjekten; das zugeordnete Geschäftsobjekt
  lässt sich auswählen oder eintippen, ein neues legt erst die Übernahme an. Beim Laden der Tabellen und über
  „Datei & Export → Geschäftsobjekte übernehmen" entstehen aus ihnen die
  zugeordneten Geschäftsobjekte bzw. werden ergänzt — Domäne, Beschreibung
  (keine gleiche doppelt), Beziehungen, Attribute (gleichnamige werden eins,
  Primärschlüssel werden Business Keys), eingeschaltete Zusatzfelder — mit
  Herkunft in `Table_Sources`, `Relation_Sources` und `attribut_sources`. Dabei
  zählen nur Tabellen mit `business_object`; die übrigen übernimmt
  „Quelltabellen als Geschäftsobjekte übernehmen" unter ihrem Tabellennamen,
  bis dahin meldet die Prüfung sie. Der Dialog „Attribute
  zusammenführen …“ vereint, trennt und benennt Attribute am Objekt um.
  Siehe
  [Handbuch, Kapitel 17](HANDBUCH.md#17-quelltabellen).
- **Zusatzattribute** – jeder Schlüssel an einem Objekt oder Attribut, den die
  App nicht selbst auswertet (etwa `schema.org:`), wird übernommen.
  „Einstellungen → Zusatzattribute …" schaltet je Feld ein, ob es im Formular
  gepflegt und in den Details gezeigt wird; ausgeschaltete bleiben in der Datei
  unberührt stehen.
- **Anordnen**: hierarchisch, orthogonal, organisch, kreisförmig; Kanten von
  Hand umlenken, Anschlusspunkte und Selbstbezüge verschieben (Doppelklick auf
  eine Kante löscht alle ihre Stützpunkte und wählt die kürzeste Verbindung).
  Beziehungsbeschriftungen sitzen auf der Kante und lassen sich frei entlang der
  Beziehung ziehen; überlappende Beschriftungen werden beim Auto-Layout, beim
  Anordnen einer Auswahl, beim Neuziehen von Kanten und nach dem Verschieben
  automatisch entzerrt — von Hand platzierte bleiben stehen. Ist ein Bereich
  markiert (mindestens zwei Objekte), wirkt das gewählte Verfahren nur auf ihn —
  so lässt sich für einen Teil ein anderes Auto-Layout verwenden, der übrige
  Plan bleibt liegen.
- **Auswählen**: Umschalt+Ziehen wählt einen Rahmen, Strg+Klick einzelne Objekte
  dazu oder weg. Die **Pfeiltasten** verschieben die Auswahl (fein, mit Umschalt
  um ein Rasterfeld), **Entf** blendet sie aus.
  **Rückgängig/Wiederherstellen** der letzten 20 Aktionen mit
  Strg+Z bzw. Strg+Y (auch Strg+Umschalt+Z); auch ein eingespieltes
  Delta-Modell und jede geänderte Einstellung lassen sich so zurücknehmen.
- **Inhalt**: wählen, was im Kasten steht (Beschreibung, Domain,
  Business Keys, Quellen, Quelltabellen, Attribute, nur Schlüsselattribute,
  Datentypen, Beziehungsnamen).
- **Suchen**: das Feld über den Reitern der Seitenleiste — also aus jedem
  Reiter erreichbar — hebt passende Objekte im Diagramm hervor und blendet den
  Rest ab; rechts daneben steht die Trefferzahl. Gesucht wird in allem, was ein
  Objekt beschreibt: Name, Domain, Business Keys, Quellen, Attributnamen samt
  Verweisziel, Beziehungsnamen, Beschreibung und Zusatzfeldern — auch was
  gerade nicht im Kasten steht. „KundeID" zeigt also auch, wer darauf
  verweist. Datentypen bleiben außen vor, „int" träfe sonst fast jedes Objekt.
  Gezählt werden Objekte, nicht ihre Quellen- und Domänenkästen; „+3
  ausgeblendet" nennt Treffer, die nicht im Diagramm stehen, und die
  Objektliste zeigt während der Suche nur die Treffer (ein Häkchen holt sie
  ins Bild). Enter bzw. ▶ springt zum nächsten Treffer, Umschalt+Enter bzw. ◀
  zum vorigen, die Anzeige lautet dann „3 von 12"; ⤢ passt alle Treffer ein.
- **Projektordner** für die Pflege im Git: „Projektordner öffnen …" lädt alle
  Dateien eines Ordners auf einmal (`Name.yaml`, `_hier.yaml`, `_pos.json`,
  `_quellen.yaml`, `_quellhier.yaml`), „Projekt speichern" (Strg+S) schreibt
  sie alle zurück. Direkt in den Ordner geht das nur in Chrome und Edge über
  `http(s)` (`showDirectoryPicker`). Firefox und Safari lesen den Ordner und
  laden beim Speichern herunter. Näheres im
  [Handbuch, Kapitel 14](HANDBUCH.md#14-laden-speichern-weitergeben).
- **Stand speichern** (Strg+S ohne Projektordner) schreibt den ganzen Stand — Modell, Hierarchie,
  Anordnung, Kantenzüge, Einstellungen — in eine **bestehende** HTML-Datei
  zurück, statt jedes Mal eine neue anzulegen. Der Dialog fragt vor jedem
  Speichern, welche Datei es sein soll; beim nächsten Öffnen ist alles wieder
  da. **Voraussetzung:** die Seite muss über `http(s)` geladen sein — den
  Dateizugriff gibt der Browser einer `file://`-Seite nicht (siehe
  [Zum Zurückschreiben: lokal ausliefern](#zum-zurückschreiben-lokal-ausliefern)).
  Fehlt er, wird stattdessen heruntergeladen und die App sagt warum.
- **Laden/Speichern** der drei Dateien (siehe unten) und **Export** als
  SVG oder PNG (Maßstab 1×, 2× oder 4×, etwa für Druck).
- Alles offline, ohne externe Abhängigkeiten. Schriften optional lokal
  einbettbar (`node fonts-einbetten.js <ordner-mit-woff2>`).

## Zum Zurückschreiben: lokal ausliefern

Eine direkt aus dem Dateisystem geöffnete Seite (`file://…`) bekommt vom
Browser keinen Schreibzugriff auf Dateien — die File System Access API
(`showSaveFilePicker`) steht dort nicht zur Verfügung, und es gibt keinen Weg
daran vorbei. „Stand speichern" fällt dann auf einen Download zurück, der eine
neue Datei anlegt.

Soll wirklich dieselbe Datei überschrieben werden, die Datei über einen
lokalen Server öffnen — offline bleibt dabei alles, es wird nichts
nachgeladen:

    npx http-server dist -p 8080     # oder: python -m http.server 8080 -d dist

und dann `http://localhost:8080/geschaeftsobjekt-explorer.html` aufrufen. Dort
schreibt Strg+S nach dem Dateidialog in genau die gewählte Datei.

Ohne Server bleibt der Download; in Chrome lässt er sich über die Einstellung
„Speicherort für jede Datei erfragen" auf die vorhandene Datei lenken, die
dann ersetzt wird. Firefox und Safari kennen die API überhaupt nicht — dort
gilt derselbe Weg.

## Die drei Dateien

Über „Datei & Export → Laden/Speichern" werden drei Dateien einzeln geladen und
gespeichert:

1. **Geschäftsobjekte** – YAML (`models/willibald-attr.yaml`). Über „Delta
   Geschäftsobjekte" lässt sich eine weitere YAML einspielen, die die Objekte
   *ergänzt*. Trägt ein Objekt denselben Namen, entsteht ein **Superset** aus
   beiden Fassungen: Quellen, Business Keys, Attribute und Beziehungen werden
   vereinigt. Dieselbe Sache ist dabei ein Attribut mit gleichem Namen bzw. eine
   Beziehung mit gleichem Ziel *und* gleichem Namen — dort gilt die Fassung des
   Deltas. Unterschiedlich benannte Beziehungen zum selben Ziel bleiben als zwei
   Beziehungen erhalten. Einzelwerte wie Domain und Beschreibung nimmt das
   Delta; eine Domain-Liste auf beiden Seiten wird vereinigt, und ein Feld in
   anderer Schreibweise (`domain`) landet im Feld der Basis. So lassen sich zwei Modelle, die dieselben Objekte aus verschiedenen
   Blickwinkeln beschreiben, zusammenführen. Die Objekte selbst lassen sich
   auch **in der App** pflegen (siehe „Pflegen") und über „Speichern" wieder
   als diese YAML ausgeben.
2. **Hierarchiebeschreibung** – YAML (`models/williibald-übersicht.yaml`)
3. **Positionsinformationen** – JSON (Anordnungen, Kantenzüge und
   Diagramm-Bearbeitungen)

Mit eingeschalteten Quelltabellen kommen zwei weitere dazu (Format siehe
[Handbuch, Anhang D und E](HANDBUCH.md#anhang-d--quelltabellen-yaml)):

4. **Quelltabellen** – YAML (`models/willibald-quelltabellen.yaml`), Abschnitt
   `SourceTables`, darunter je Quellsystem die Tabellen mit `business_object`;
   eindeutig ist `System.Tabelle` (etwa `Webshop.Bestellung`), Verweise sind
   voll qualifiziert
5. **Quelltabellen-Diagramme** – YAML wie die Hierarchiebeschreibung, Liste
   `tabellen`; die Diagramme der Quellsysteme entstehen aus den Tabellen

### 1. Geschäftsobjekt-Modell (YAML)

Beschreibt die Geschäftsobjekte mit ihren Attributen, Quellen und Beziehungen.
Die Vorlagen hier und im Handbuch nennen statt Werten Datentypen; ohne
`optional` ist ein Feld Pflicht, `<Name: string>` ist ein frei wählbarer
Schlüssel (Notation im [Handbuch](HANDBUCH.md#strukturvorlagen)).

```
meta: object, optional                       # Herkunft und Lizenz der Daten
  titel: string, optional
  urheber: string, optional
  lizenz: string, optional
  lizenz_url: string, optional
  hinweis: string, optional

BusinessObjects:
  <Geschäftsobjekt: string>:
    Domain: string | list[string], optional
    desc: string, optional
    business_keys: list[string], optional
    source_systems: list[string], optional   # Quellsysteme/-tabellen, die wichtigste zuerst
    <Zusatzattribut: string>: string, optional   # frei wählbar, z. B. schema.org

    attributes: list[object], optional
      - name: string
        type: string, optional
        nullable: boolean, optional
        primary_key: boolean, optional
        alternate_key: boolean, optional     # nie zugleich primary_key
        foreign_key: boolean, optional
        references: string, optional         # Objekt.Attribut

    relationships: list[object], optional
      - to: string                           # Zielobjekt
        name: string, optional
        cardinality: object, optional
          from: string, optional             # Kardinalität an der Quelle
          to: string, optional               # … und am Ziel
```

- Nur `BusinessObjects` ist Pflicht, alles andere optional. Der Leser ist
  tolerant: Tabs als Einrückung sind erlaubt, Feldnamen gibt es deutsch wie
  englisch (`Domain`/`domain`, `desc`/`beschreibung`, …), und Beziehungen dürfen
  in mehreren Schreibweisen notiert sein. Mehrzeilige Texte gehen auch als
  Blockskalar (`desc: |-` bzw. `>`). Was der Leser nicht versteht, steht mit
  Zeilennummer in der Prüfliste; gespeichert wird jede YAML einheitlich
  (Beschreibungen als `desc: |`) — Einzelheiten im Handbuch.
- **Zusatzattribute:** Jeder weitere Schlüssel mit Einzelwert an einem Objekt
  oder Attribut (Buchstaben, Ziffern, `_ - / .`) wird mitgeführt und lässt
  sich über „Einstellungen → Zusatzattribute …" zur Pflege einschalten.
- **Kardinalitäten:** `exactly_one`, `zero_or_one`, `zero_or_many`,
  `one_or_many`.
- Die App prüft das Modell und meldet Auffälligkeiten (unbekanntes Ziel,
  fehlende Domain, doppelte Beziehung, unbekannte Kardinalität, doppelter
  Attributname, Selbstbezug …) im Reiter „Prüfung". Ein Klick auf den
  Objektnamen im Hinweis springt zum Objekt: auswählen, bei Bedarf einblenden,
  zentrieren.
  Als doppelt gilt eine Beziehung nur, wenn zwischen denselben Objekten eine
  **gleichnamige** noch einmal steht; zwei verschieden benannte Beziehungen
  (auch benannt gegen unbenannt) sind zwei Sachverhalte und in Ordnung.

### 2. Hierarchiebeschreibung (YAML)

Definiert den Baum der redaktionellen Diagramme: welche Objekte ein Diagramm
zeigt, seine Beschreibung und seine Unterdiagramme.

```
<Diagramm: string>:                          # Name ist zugleich Titel im Baum
  beschreibung: string, optional             # leichtes Markdown
  objekte: list[string], optional            # Objektnamen wie im Modell
  alle_objekte: true, optional               # neue Objekte kommen hinzu
  domäne: string, optional                   # neue Objekte dieser Domäne kommen hinzu
  Details: object, optional                  # Unterdiagramme
    <Diagramm: string>: object               # rekursiv gleich aufgebaut
```

- Jeder Knoten ist ein Diagramm mit `beschreibung` (optional), `objekte` (Liste
  von Objektnamen aus dem Modell) und optional `Details` (untergeordnete
  Diagramme). Übliche Tiefe: Übersicht → Domänen → Spezialthemen, frei wählbar.
- Objektnamen, die es im Modell nicht gibt, werden ignoriert und als Hinweis
  gemeldet.
- Struktur, Objektmengen und Texte lassen sich auch **in der App** bearbeiten
  und über „Speichern" wieder als diese YAML ausgeben.

## Beispieldaten

Die Beispieldaten sind mit den Willibald-Daten der DDVUG e.V. entstanden. Diese
Daten stehen unter www.dwa-compare.info und unter der Creative-Commons-Lizenz
CC BY 4.0 zur Verfügung.

## Entwicklung

Die App wird aus `src/` mit `node build.js` zu
`dist/geschaeftsobjekt-explorer.html` zusammengebaut — kein Bündler, keine
Abhängigkeiten. Zu Tests und Absicherung siehe [TESTS.md](TESTS.md).

Projektstruktur:

    src/        Quellen: index.html (Gerüst), style.css/svg.css und die
                JS-Module (yaml, model, layout, render, app, route, edit,
                interaktion, hierarchie, pflege, uebernahme, schreibweise,
                attributdialog, beziehungsdialog, ui)
    build.js    fügt src/ + models/ zur einzelnen dist-Datei zusammen
    dist/       geschaeftsobjekt-explorer.html (die Datei zum Weitergeben)
    models/     Beispiel-YAML (Geschäftsobjekte, Hierarchie, Quelltabellen)
    test/       Rauch-/Modell-/Layout-/Outline-Tests (nur Node, ohne Abhängigkeiten)
    hooks/      pre-commit (baut, testet, warnt bei Code ohne Test);
                aktiv über: git config core.hooksPath hooks
    fonts-einbetten.js   Schriften optional lokal einbetten
