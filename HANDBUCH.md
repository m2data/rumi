# Benutzerhandbuch — Geschäftsobjekt-Explorer

Diese Anleitung beschreibt die Bedienung des Werkzeugs. Was es überhaupt ist
und wozu es dient, steht in der [README.md](README.md); zum Aufbau der drei
Dateien siehe den [Anhang](#anhang-die-dateien) am Ende.

**Inhalt**

- [1. Loslegen](#1-loslegen)
- [2. Der Bildschirm](#2-der-bildschirm)
- [3. Quelle und Domäne als eigene Elemente](#3-quelle-und-domäne-als-eigene-elemente)
- [4. Objekte finden und lesen](#4-objekte-finden-und-lesen)
- [5. Suchen](#5-suchen)
- [6. Im Diagramm bewegen](#6-im-diagramm-bewegen)
- [7. Auswählen, verschieben, ausrichten](#7-auswählen-verschieben-ausrichten)
- [8. Anordnen](#8-anordnen)
- [9. Kanten von Hand](#9-kanten-von-hand)
- [10. Was im Kasten steht](#10-was-im-kasten-steht)
- [11. GO-Hierarchie: redaktionelle Diagramme](#11-go-hierarchie-redaktionelle-diagramme)
- [12. Prüfung](#12-prüfung)
- [13. Geschäftsobjekte bearbeiten](#13-geschäftsobjekte-bearbeiten)
- [14. Laden, Speichern, Weitergeben](#14-laden-speichern-weitergeben)
- [15. Tastenkürzel](#15-tastenkürzel)
- [16. Wenn etwas klemmt](#16-wenn-etwas-klemmt)
- [17. Quelltabellen](#17-quelltabellen)
- [Anhang: die Dateien](#anhang-die-dateien)

---

## 1. Loslegen

Die Anwendung ist **eine einzige HTML-Datei**:
`dist/geschaeftsobjekt-explorer.html`. Sie wird im Browser geöffnet — per
Doppelklick oder Ziehen ins Browserfenster. Es wird nichts installiert, nichts
nachgeladen und nichts an Dritte übertragen; die Datei läuft ohne Netz.

Beim ersten Start ist ein **Beispielmodell** eingebaut (Willibald). Ein eigenes
Modell kommt auf zwei Wegen hinein:

- **YAML-Datei auf die Zeichenfläche ziehen** — es erscheint „YAML-Datei hier
  ablegen", und das Modell wird sofort gezeichnet.
- **„Datei & Export → Geschäftsobjekte (YAML) …"** in der Kopfzeile.

Der Browser merkt sich **nichts**: Eine HTML-Datei zeigt beim Öffnen genau den
Stand, der in ihr steckt — oder, wenn keiner eingebacken ist, das mitgelieferte
Beispiel. Den Arbeitsstand — Anordnung, Kantenzüge, ausgeblendete Objekte,
Einstellungen — hebt man über „Datei & Export → Stand speichern" auf
(Kapitel 14). Wer den Tab schließt oder neu lädt, solange es ungesicherte
Änderungen gibt, wird vom Browser gefragt, ob er die Seite wirklich verlassen
will. Bloßes Umschalten zwischen Ansichten und Diagrammen zählt dabei nicht als
Änderung.

## 2. Der Bildschirm

**Kopfzeile**, von links nach rechts:

| Bereich | Bedeutung |
| --- | --- |
| Titel und Dateiname | welches Modell gerade geladen ist |
| **Geschäftsobjekte \| GO-Hierarchie** | die beiden Arbeitsweisen (Kapitel 3 bzw. 11); mit „Quelltabellen verwenden" kommt **Quelltabellen** dazu (Kapitel 17) |
| **Anordnen ▾** | Verfahren, Richtung, Kanten neu ziehen (Kapitel 8) |
| **Inhalt ▾** | was in den Kästen steht (Kapitel 10) |
| **Einpassen** | alles ins Bild rücken (Taste `F`) |
| **Einstellungen** | Quelle und Domäne als eigene Elemente (Kapitel 3), Bearbeiten ein- und ausschalten, Zusatzattribute und Schreibweisen wählen (Kapitel 13) |
| **Datei & Export** | Laden, Speichern, Export (Kapitel 14) |

**Seitenleiste** links: oben das **Suchfeld** — es steht bewusst *über* den
Reitern, weil es aufs Diagramm wirkt und aus jedem Reiter erreichbar sein soll.
Darunter die Reiter:

- **Beschreibung** — nur im Hierarchie-Modus: der Text zum gewählten Diagramm.
- **Objekte** — die Liste aller Objekte, nach Domänen gruppiert, mit Häkchen
  für „im Diagramm zeigen". Ganz unten die **Notation** (welches Kantenende
  welche Kardinalität bedeutet).
- **Details** — alles zum gewählten Objekt.
- **Prüfung** — Auffälligkeiten im Modell, mit Zähler am Reiter (in der
  Ansicht „Geschäftsobjekte" und bei den Quelltabellen, dort für das Tabellenmodell).

Die **Breite der Seitenleiste** lässt sich an ihrer Kante zur Zeichenfläche
mit der Maus ziehen — von 220 Pixeln bis 60 % der Fensterbreite, höchstens
640 Pixel. Das Diagramm bleibt dabei an seiner Stelle stehen. Ein Doppelklick
auf die Kante stellt die Standardbreite wieder her. Nur so ändert sich die
Breite: lange Einträge, etwa eine Beschreibung mit einer langen Adresse,
brechen innerhalb der Leiste um, statt sie aufzuweiten. Die Breite ist eine reine
Ansichtssache: sie wird nirgends gespeichert und gilt bis zum Neuladen.

**Zeichenfläche** rechts: das Diagramm auf einem Raster. Unten rechts die
Zoomanzeige mit `−` und `+`, unten mittig die **Ausrichten-Leiste** (erscheint,
sobald mindestens zwei Objekte markiert sind) und darunter eine Zeile mit den
wichtigsten Kürzeln. Kurze Rückmeldungen („12 Objekte geladen", „Kante
gewählt") blendet das Werkzeug unten links ein.

## 3. Quelle und Domäne als eigene Elemente

Die Ansicht „Geschäftsobjekte" zeigt das ganze Modell: die Objekte und ihre fachlichen
Beziehungen. Die Kästen tragen ab Werk nur den Objektnamen; Domain, Business
Keys, Quellen, Attribute und Beschreibung lassen sich über „Inhalt" dazunehmen
(Kapitel 10).

Unter **Einstellungen → Als eigenes Element** lassen sich drei Angaben aus dem
Kasten herausnehmen und als **eigener Kasten** daneben stellen:

- **Quellen** — jede Quelle eines Objekts wird ein eigener Kasten, verbunden
  über eine Linie mit der Beschriftung „quelle".
- **Quelltabellen** — jede Tabelle aus `Table_Sources` eines Objekts wird ein
  eigener Kasten, verbunden über eine Linie mit der Beschriftung „Quelltabelle".
- **Domäne** — die **führende** Domäne eines Objekts wird ein eigener Kasten,
  verbunden über eine Linie mit der Beschriftung „Domäne". Ohne führende
  Domäne (mehrere Domänen, keine festgelegt — Kapitel 13) gibt es keinen.

Die Haken sind unabhängig und gelten **je Diagramm**: die Ansicht „Geschäftsobjekte" und
jedes Diagramm der Hierarchie haben ihre eigenen. Wer sie in einem Diagramm
setzt, ändert kein anderes; das Menü zeigt immer den Stand des gewählten.
„Quellen" und „Quelltabellen" gibt es bei den Quelltabellen (Kapitel 17) nicht. Jedes Objekt bekommt seine **eigenen** Kästen, auch wenn mehrere
Objekte dieselbe Quelle oder Domäne haben. So läuft keine Linie quer durchs
Diagramm zu einem gemeinsamen Knoten. Die Linien tragen keine Kardinalität,
denn eine Zuordnung ist keine fachliche Beziehung. Ist ein Element
eingeschaltet, ist der passende Punkt im Inhalt-Menü gesperrt.

Die Kästen stehen **neben ihrem Objekt**. Bei einer Anordnung nach unten oder
oben (und bei „Organisch") stehen sie rechts davon, bei einer Anordnung nach
links oder rechts darunter. Bei „Kreisförmig" stehen sie **außerhalb des
Kreises**, als Reihe hinter ihrem Objekt; ein unverbundenes Objekt steht
neben dem Kreis, seine Kästen rechts davon. Schaltet man ein Element ohne
Neuanordnung ein, kommen die neuen Kästen rechts neben ihr Objekt. Die übrigen
Kästen bleiben liegen.

Wird ein Objekt **verschoben** — mit der Maus, den Pfeiltasten, über die
Ausrichten-Leiste oder durch Anordnen eines markierten Bereichs —, wandern
seine Kästen mit. Ein Kasten lässt sich auch allein greifen und an eine andere
Stelle ziehen; sein Objekt bleibt dabei liegen. Wird ein Objekt ausgeblendet,
verschwinden seine Kästen mit; einzeln aus- und einblenden lassen sie sich
nicht.

## 4. Objekte finden und lesen

### Die Objektliste

Der Reiter **Objekte** listet alle Objekte des Modells, gruppiert nach ihrer
**führenden Domäne** (Objekte ohne führende Domäne unter „Ohne Domain"). Zu jedem Eintrag steht
rechts eine Kurzbilanz: `3 BK · 12 A · 4 B` — Business Keys, Attribute,
Beziehungen. Quellen- und Domänenkästen (Kapitel 3) stehen nicht in der Liste,
sie gehören zu ihrem Objekt.

- **Klick auf den Namen** wählt das Objekt aus, zentriert es und schaltet auf
  den Reiter „Details". Strg- oder Umschalt-Klick nimmt es zur Auswahl hinzu
  oder wieder heraus.
- **Häkchen** schaltet ein Objekt im Diagramm ein und aus.
- **Klick auf den Gruppennamen** klappt eine Domäne zu; **alle** / **keine**
  daneben blenden die ganze Gruppe ein oder aus, oben `Anzeigen: alle | keine`
  das ganze Modell. Der Zähler zeigt `sichtbar / gesamt`.

Ausgeblendete Objekte sind nicht gelöscht: sie behalten ihre Lage und kommen
über das Häkchen unverändert zurück.

### Der Reiter „Details"

Zu einem gewählten Geschäftsobjekt stehen dort Name, Domain, Beschreibung,
Business Keys, Quellen, die Attribute (mit Typ, `?` für nullable und den
Marken `PK`/`AK`/`FK`, darunter gegebenenfalls das Verweisziel `→ Kunde.KundeID`)
sowie die **ausgehenden und eingehenden Beziehungen** mit Name und
Kardinalitäten.

In jeder Beziehungszeile führen zwei Schaltflächen weiter:

- der **Objektname** springt zum Objekt am anderen Ende,
- **Kante** wählt genau diese Verbindung im Diagramm aus und rückt sie in die
  Mitte — praktisch, wenn man die Linie im Gewirr nicht trifft.

**„Verknüpfte Objekte ins Diagramm holen"** blendet alle über Beziehungen
verbundenen Objekte ein und legt sie um das gewählte herum: Nachbarn, zu denen
„eins" führt, an den Anfang der Flussrichtung, „viele"-Nachbarn ans Ende.
Bereits sichtbare Objekte bleiben, wo sie sind. Eigens ausgeblendete
Beziehungen des Objekts kommen dabei ebenfalls zurück. So baut man sich Schritt
für Schritt einen Ausschnitt auf, statt mit allen Objekten anzufangen.

**„Verknüpfte Objekte wählen …"** öffnet eine Liste aller Beziehungen des Objekts,
ausgehende (→) und eingehende (←), je Zeile mit **Beziehungsname**,
**Geschäftsobjekt** am anderen Ende und Kardinalität. Ein Häkchen heißt: im
Diagramm zu sehen. Steht das Objekt am anderen Ende noch nicht im Diagramm, ist
die Zeile **ausgegraut** („nicht im Diagramm"); ein Häkchen holt es dazu und legt
es wie oben um das gewählte Objekt. Ein entferntes Häkchen blendet nur die
Beziehung aus, das Objekt am anderen Ende bleibt. „Übernehmen" wendet alles in
einem Schritt an (Strg+Z nimmt ihn zurück).

Ist ein **Quellenkasten** gewählt, zeigt der Reiter, welche Objekte die
Quelle versorgt; bei einem **Domänenkasten** alle Objekte der Domäne. Sind **mehrere Objekte** gewählt, zeigt er die Liste der Auswahl.

### Umgebung hervorheben

Ist **genau ein** Objekt gewählt, hebt das Diagramm dieses Objekt samt seinen
direkten Nachbarn hervor und blendet alles Übrige ab. Bei einer gewählten
**Kante** bleiben nur deren beide Enden hell. Eine Mehrfachauswahl tut das
nicht — sie dient dem Ordnen, nicht dem Erkunden.

### Diagramm gezielt gestalten

Ein Diagramm muss nicht alles zeigen, was das Modell hergibt. Was hineinkommt
und was draußen bleibt, lässt sich auf mehreren Wegen steuern — jeder davon
ist mit Strg+Z rückgängig zu machen und wird mit der Anordnung gespeichert:

| Was | Wie |
| --- | --- |
| Objekt ausblenden | Objekt wählen und **Entf**, Häkchen in der Objektliste entfernen oder Kontextmenü „Ausblenden" |
| Objekt einblenden | Häkchen in der Objektliste setzen (bei einer Suche auch ausgeblendete Treffer) |
| **Beziehung ausblenden** | Kante im Diagramm anklicken (oder in den Details „Kante") und **Entf** — beide Objekte bleiben stehen |
| Alle Nachbarn holen | „Verknüpfte Objekte ins Diagramm holen" (Details, Kontextmenü): alle verbundenen Objekte und alle Beziehungen des Objekts |
| **Verknüpfte Objekte einzeln wählen** | „Verknüpfte Objekte wählen …" (Details, Kontextmenü): Liste mit Beziehungsname und Geschäftsobjekt, Ziele außerhalb des Diagramms ausgegraut |
| Quelle, Domäne, Geschäftsobjekt als eigener Kasten | Einstellungen, siehe Kapitel 3 |
| Was im Kasten steht | Inhalt-Menü, siehe Kapitel 10 |
| Linienführung | Kanten von Hand, siehe Kapitel 9 |

In der Ansicht „Geschäftsobjekte" gilt das für das eine Gesamtdiagramm, in der
GO-Hierarchie und bei den Quelltabellen **je Diagramm** (Kapitel 11): eine dort
ausgeblendete Beziehung fehlt nur in diesem Diagramm.

## 5. Suchen

Das Feld über den Reitern hebt passende Objekte hervor und blendet den Rest ab;
rechts daneben steht die Trefferzahl (`4/37`).

Gesucht wird in allem, was ein Objekt beschreibt: **Objektname, Domain,
Business Keys, Quellen, Attributnamen samt Verweisziel und Beziehungsnamen**.
„KundeID" zeigt also auch, wer darauf verweist. Ein Quellen- oder
Domänenkasten wird zusätzlich über sein Objekt gefunden.

**Datentypen bleiben außen vor** — „int" träfe sonst fast jedes Objekt.

Das Feld leeren stellt die normale Darstellung wieder her. Solange der Cursor
im Feld steht, gelten die Tastenkürzel nicht (man tippt ja Text); `Esc`
verlässt das Feld.

## 6. Im Diagramm bewegen

| Aktion | Bedienung |
| --- | --- |
| Schwenken | auf den Hintergrund fassen und ziehen |
| Zoomen | Mausrad, oder `−` / `+` unten rechts (15 % bis 300 %) |
| Alles ins Bild | Schaltfläche **Einpassen** oder Taste `F` |

## 7. Auswählen, verschieben, ausrichten

**Auswählen**

| Aktion | Bedienung |
| --- | --- |
| Ein Objekt | anklicken (nochmals klicken hebt die Auswahl auf) |
| Einzeln dazu/weg | Strg+Klick (auch Umschalt+Klick) |
| Bereich | **Umschalt+Ziehen** zieht einen Rahmen auf |
| Alles Sichtbare | Strg+A |
| Auswahl aufheben | `Esc` oder Klick auf den Hintergrund |

**Verschieben**

Ein markiertes Objekt ziehen bewegt die **ganze Auswahl**. Dabei gilt: Kanten
*innerhalb* der Auswahl wandern starr mit — ihre Knicke bleiben also erhalten.
Kanten, die die Auswahlgrenze überschreiten, werden gelöst und neu gezogen;
von Hand bearbeitete Kanten bleiben unangetastet.

Die **Pfeiltasten** verschieben die Auswahl fein (4 Punkte), mit **Umschalt**
um ein Rasterfeld (24 Punkte). **Entf** blendet die Auswahl aus — ist eine
Kante gewählt, nur diese Beziehung (siehe „Diagramm gezielt gestalten" in
Kapitel 4).

**Ausrichten und verteilen**

Sobald mindestens zwei Objekte markiert sind, erscheint unten die
Ausrichten-Leiste: linksbündig, horizontal zentriert, rechtsbündig; oben,
vertikal zentriert, unten; waagrecht bzw. senkrecht gleichmäßig verteilen (ab
drei Objekten). Danach werden die betroffenen Kanten neu gezogen — außer den
von Hand bearbeiteten.

**Rückgängig**

Strg+Z nimmt die letzte Aktion zurück, Strg+Y (oder Strg+Umschalt+Z) stellt sie
wieder her; bis zu 20 Schritte. Das gilt für alles am Modell: Anordnen,
Ausblenden, Kanten umlenken, Bearbeiten — sogar ein eingespieltes Delta lässt
sich so wieder herausnehmen. Auch jede **Einstellung** ist ein Schritt im
Verlauf: Quelle/Domäne als eigene Elemente, „Geschäftsobjekte bearbeiten" und
die Auswahl der Zusatzattribute.

## 8. Anordnen

Das Menü **Anordnen ▾** hat drei Abschnitte.

**Verfahren** — die Wahl ordnet sofort neu an:

- **Hierarchisch** — Ebenen entlang der Flussrichtung; der Normalfall für
  Datenmodelle.
- **Orthogonal** — wie hierarchisch, aber mit rechtwinkligen Kantenzügen.
- **Organisch** — kräftebasiert, ohne feste Richtung.
- **Kreisförmig** — die Objekte auf einem Kreis.

**Richtung** — `↓ ↑ → ←` (oben nach unten, unten nach oben, links nach rechts,
rechts nach links). Sie gilt nur für die beiden hierarchischen Verfahren und
ist sonst ausgegraut; wählt man dort eine Richtung, schaltet das Werkzeug auf
„Hierarchisch".

**Kanten**

- **Kanten neu ziehen** — alle Kantenzüge verwerfen und automatisch neu legen.
  Ist ein Bereich markiert, betrifft das nur dessen Kanten.
- **Nur die gewählte Kante** — zieht die eine, gerade ausgewählte Kante neu
  (sonst nicht anwählbar).

> **Teilbereich anders anordnen.** Sind **mindestens zwei** Objekte markiert,
> wirkt das gewählte Verfahren **nur auf diese Auswahl** — der übrige Plan
> bleibt liegen, und die Auswahl behält ihre Mitte. So bekommt zum Beispiel
> eine Objektgruppe eine kreisförmige Anordnung, während der Rest hierarchisch
> bleibt.

Überlappende Beziehungsbeschriftungen werden dabei automatisch entzerrt — beim
Auto-Layout, beim Anordnen einer Auswahl, beim Neuziehen von Kanten und nach
dem Verschieben. Von Hand platzierte Beschriftungen bleiben stehen.

## 9. Kanten von Hand

Ein **Klick auf eine Kante** wählt sie aus; erst dann erscheinen ihre Griffe.
(Trifft man die Linie nicht, hilft die Schaltfläche „Kante" im Reiter Details.)

| Griff | Wirkung |
| --- | --- |
| **Stützpunkt** (Punkt auf der Linie) | ziehen verschiebt den Knick; er rastet sanft auf die Nachbarpunkte ein |
| **Zusatzpunkt** (kleiner Griff in der Segmentmitte) | anfassen fügt einen neuen Knick ein und zieht ihn gleich mit |
| **Teilstück** einer rechtwinkligen Kante | quer verschieben — die Stufe wandert, die Ecken bleiben rechtwinklig |
| **Anschlusspunkt** am Kastenrand | ziehen legt fest, wo die Kante am Kasten ansetzt |
| **Scheitel** eines Selbstbezugs | verschiebt die Schleife |
| **Beschriftung** | frei entlang der Kante ziehen |

- **Alt+Klick** auf einen Stützpunkt entfernt ihn.
- **Doppelklick auf die Kante** (zweimal binnen einer knappen Sekunde) löscht
  *alle* Stützpunkte und Anschlusspunkte und stellt die kürzeste Verbindung
  her.
- Eine von Hand angefasste Kante gilt als **manuell**: sie wird beim
  Verschieben der Kästen und beim Ausrichten nicht mehr automatisch neu
  gezogen. Über „Anordnen → Kanten neu ziehen" gibt man sie wieder frei.
- Eine von Hand verschobene **Beschriftung** bleibt beim automatischen
  Entzerren, wo sie ist.

> **Sieht eine Kante falsch aus?** Erst die Kästen ordentlich legen, dann
> „Kanten neu ziehen", und erst zuletzt einzelne Züge von Hand korrigieren.

## 10. Was im Kasten steht

Das Menü **Inhalt ▾** bestimmt, welche Bestandteile eines Objekts im Kasten
erscheinen. Die Auswahl gilt für die Ansicht „Geschäftsobjekte" und die GO-Hierarchie
gleichermaßen:

- Beschreibung
- Domain *(gesperrt, solange die Domäne als eigenes Element steht)*
- Business Keys
- Quellen *(gesperrt, solange die Quellen als eigene Elemente stehen)*
- Quelltabellen *(die Einträge aus `Table_Sources`; gesperrt, solange sie als eigene Elemente stehen)*
- Attribute
  - nur Schlüsselattribute *(zeigt nur PK, AK und FK)*
  - Datentypen zeigen
- **Beschriftung: Beziehungsnamen** — die Namen an den Kanten ein- und
  ausblenden

Nach einer Änderung werden die Kästen neu vermessen; die Lagen bleiben, aber
die Größen ändern sich. Bei größeren Umstellungen lohnt danach ein „Anordnen"
oder wenigstens „Kanten neu ziehen".

## 11. GO-Hierarchie: redaktionelle Diagramme

Die Ansicht „Geschäftsobjekte" zeigt *alles*. Der Modus **GO-Hierarchie** zeigt **erzählte
Ausschnitte**: einen Baum aus Diagrammen — üblich ist Übersicht → Domänen →
Spezialthemen —, jedes mit eigener Objektauswahl, eigener Anordnung und einem
erklärenden Text.

**Baum links.** Jede Zeile ist ein Diagramm; die Zahl rechts nennt die Anzahl
seiner Objekte. `▸`/`▾` klappt Unterdiagramme auf und zu, ein Klick wählt das
Diagramm und zeichnet es.

**Beschreibung.** Der Reiter „Beschreibung" zeigt den Text zum gewählten
Diagramm. „Bearbeiten" öffnet ein Textfeld, „Speichern" übernimmt. Erlaubt ist
leichtes Markdown: `# Überschrift` (bis `###`), `**fett**`, `*kursiv*`,
`` `code` ``, Aufzählungen mit `-` oder `1.`, Zitate mit `>`, Links als
`[Text](https://…)`.

**Struktur ändern** — die Leiste über dem Baum:

| Schaltfläche | Wirkung |
| --- | --- |
| **＋ Unterdiagramm** | ein Diagramm unter dem gewählten anlegen |
| **＋ Domäne** | ein neues Diagramm auf oberster Ebene |
| **Umbenennen** | das gewählte Diagramm umbenennen |
| **Löschen** | das gewählte Diagramm samt Unterdiagrammen entfernen |

**Umhängen per Ziehen:** ein Diagramm im Baum aufnehmen und über einem anderen
fallen lassen — an dessen **oberer Kante** wird es davor eingeordnet, an der
**unteren** danach, in der **Mitte** wird es zum Unterdiagramm. In sich selbst
lässt sich ein Diagramm nicht verschieben. Gespeicherte Anordnungen und Texte
wandern mit.

**Objekte je Diagramm.** Der Reiter „Objekte" zeigt auch hier das ganze Modell;
angehakt sind die Objekte, die *dieses* Diagramm zeigt. Häkchen setzen holt ein
Objekt hinzu, Häkchen entfernen nimmt es aus dem Diagramm (nicht aus dem
Modell). Neu hinzugekommene Kästen werden unter die schon platzierten gesetzt,
damit die bestehende Anordnung liegen bleibt. Auch „Verknüpfte Objekte ins
Diagramm holen" und „Verknüpfte Objekte wählen …" (Reiter Details) arbeiten hier je
Diagramm; eine mit Entf ausgeblendete Beziehung fehlt nur in diesem Diagramm.

Anordnen, Kanten umlenken und die Suche funktionieren wie in der
Ansicht „Geschäftsobjekte". Das Inhalt-Menü und die Elemente aus Kapitel 3 gelten hier
genauso; Quellen- und Domänenkästen erscheinen nur an den Objekten, die das
Diagramm zeigt.

## 12. Prüfung

Beim Laden prüft das Werkzeug das Modell und sammelt Auffälligkeiten im Reiter
**Prüfung**. Der Zähler am Reiter nennt die Gesamtzahl und ist grau, solange
nur Infos dabei sind.

Es gibt drei Stufen: **Fehler** (etwas wird nicht gezeichnet oder ist
widersprüchlich, z. B. ein unbekanntes Beziehungsziel oder ein Attribut, das
zugleich PK und AK ist), **Hinweis** (fehlende Domain, kein Business Key,
keine Quelle, doppelte Beziehung, unbekannte Kardinalität, doppelter
Attributname …) und **Info** (Selbstbezug, freistehendes Objekt, mehrfach
genutzte Quelle, unbenannte Beziehungen).

Gleichartige Meldungen sind zu einer aufklappbaren Gruppe zusammengefasst
(`12×`). Ein **Klick auf den Objektnamen** in einer Meldung springt zum Objekt:
es wird ausgewählt, bei Bedarf eingeblendet und zentriert — die Liste bleibt
dabei stehen, damit man Hinweise der Reihe nach abarbeiten kann.

## 13. Geschäftsobjekte bearbeiten

Ab Werk ist das Werkzeug ein **Betrachter**: Fachdaten lassen sich nicht
verstellen. Das Bearbeiten wird im Menü **Einstellungen** über den Punkt
**„Geschäftsobjekte bearbeiten"** eingeschaltet (Haken). Danach erscheinen
„Bearbeiten" im Reiter Details und „＋ Objekt" über der Objektliste.

Der Schalter wird gemerkt und wandert in den HTML-Export und in die
Positionsinformationen mit — so gibt man einen Stand zum Ansehen weiter, an dem
sich nichts verstellen lässt. Anordnen, Kanten umlenken und die Hierarchie
bleiben davon unberührt.

**Das Formular** (Details → Bearbeiten) umfasst Name, Domain, Beschreibung und
Business Keys (Domain und Keys jeweils durch Komma getrennt; eine Domäne wird
als Einzelwert geschrieben, mehrere als Liste), die **führende Domäne**
(Auswahl aus den Domänen), die **Quellen** (siehe unten), die **Attribute**
(Name, Typ, `PK` / `AK` / `FK` / `null`, Verweisziel in der Form `Objekt.Attribut`;
`×` entfernt eine Zeile, „＋ Attribut" hängt eine an) und die **ausgehenden
Beziehungen** (Ziel aus der Liste, Name, Kardinalität an Quelle und Ziel).
„Speichern" übernimmt, „Abbrechen" verwirft. Gespeichert wird nur, was
vollständig ist: jedes Attribut braucht einen Namen, jede Beziehung ein Ziel,
und der Objektname darf nicht doppelt vorkommen.

**Quellen ordnen und gruppieren.** Die Quellen stehen als Liste, die
**wichtigste zuerst**; ↑ und ↓ verschieben eine Zeile, „＋ Quelle“ hängt eine
an, × entfernt sie. Quellen können sich **überschneiden** (dieselben Kunden im
Webshop und in der Roadshow): mindestens zwei markieren und „Markierte
gruppieren“ — sie bilden eine Gruppe und tragen deren Marke („∩1“). Quellen
einer Gruppe überschneiden sich, Gruppen untereinander und Quellen ohne Gruppe
sind **disjunkt**. „Gruppe auflösen“ macht die markierten wieder disjunkt;
bleibt eine Gruppe mit nur einer Quelle übrig, entfällt sie beim Speichern.
Unter der Liste steht, wie viele disjunkte Einheiten es sind — bei fünf
Quellen mit zwei Gruppen zu je zwei sind es drei. Die Details zeigen die
Quellen nummeriert mit ihrer Gruppenmarke.

**Führende Domäne.** Hat ein Objekt mehrere Domänen, wird nur die führende
angezeigt — als Unterzeile im Kasten, als Domänen-Element und als Gruppe der
Objektliste; die Details nennen alle und markieren die führende. Ohne
festgelegte führende Domäne wird keine angezeigt, und die Prüfung meldet
„mehrere Domänen, keine führende". Bei genau einer Domäne ist diese von selbst
führend. Gespeichert wird sie als `leading_domain`; steht sie nicht unter
Domain, wird sie trotzdem angezeigt und gemeldet.

**Attribute zusammenführen.** Kommen die Attribute eines Objekts aus mehreren
Quelltabellen (Kapitel 17), bringt der Dialog „Attribute zusammenführen …“ sie
in Ordnung — erreichbar in den Details und im Kontextmenü eines
Geschäftsobjekts, wenn „Geschäftsobjekte bearbeiten“ an ist. Je Attribut eine
Zeile mit Namen, Typ und Schlüsseln, darunter seine Quellen
(`Webshop.Bestellung.KundeID · char(13) · PK`); weicht der Typ einer Quelle ab,
ist sie markiert.

- **Zusammenführen:** mindestens zwei markieren, „Markierte zusammenführen“ —
  das oberste bleibt mit Namen und Eigenschaften, die Quellen der anderen
  kommen dazu, die anderen entfallen.
- **Abtrennen:** an einer Quelle eines Attributs mit mehreren Quellen. Sie wird
  ein eigenes Attribut direkt darunter, mit den Eigenschaften ihrer Spalte und
  deren Namen; ist er vergeben, mit dem Tabellennamen angehängt
  (`BestellungID_Bestellung_VRS`), notfalls zusätzlich mit dem Quellsystem.
- **Umbenennen:** im Namensfeld.

„Übernehmen“ schreibt alles in einem Schritt (Strg+Z nimmt es zurück);
Business Keys und `references` in allen Objekten ziehen mit — auch ein
Verweis auf ein entfallenes Attribut zeigt danach auf das bleibende. Namen
müssen eindeutig sein und dürfen kein `:`, `#`, `"` oder `.` enthalten.
„Abbrechen“ verwirft alles.

**Anlegen und Löschen.** „＋ Objekt" über der Liste fragt nach einem Namen und
öffnet das Formular gleich. „Objekt löschen …" unten im Formular nimmt das
Objekt heraus — samt der Beziehungen, die auf es zeigen; die Nachfrage nennt
deren Anzahl.

**Umbenennen zieht mit:** `to:` und `references:` in allen anderen Objekten,
die gespeicherte Anordnung, die Kantenzüge und die Hierarchiebeschreibung.

Geschrieben wird **in die vorhandene YAML hinein**: geändert wird nur die
bearbeitete Stelle. Kommentare, Einrückung und Schreibvarianten des Übrigen
bleiben stehen; die Felder jedes Objekts ordnet das Speichern in die
Reihenfolge von Anhang A bzw. D (siehe dort). Jede Bearbeitung ist eine Aktion im Verlauf —
Strg+Z nimmt sie zurück.

**Zusatzattribute.** Jeder Schlüssel in der YAML, den die App nicht selbst
auswertet — etwa `schema.org:` an einem Objekt oder an einem Attribut —, gilt
als Zusatzattribut. Feldnamen dürfen Buchstaben, Ziffern und `_ - / .`
enthalten. **Einstellungen → „Zusatzattribute …"** listet, was das geladene
Modell mitbringt, getrennt nach Geschäftsobjekten und Attributen und mit der
Zahl der Vorkommen. Eingeschaltete Felder erscheinen im Formular (am Objekt
unter „Quellen", am Attribut als weitere Zeile) und lesend in den Details.
Ausgeschaltete bleiben in der Datei unberührt stehen, auch wenn das Attribut
daneben geändert wird. Ein geleertes Feld bleibt als Platzhalter (`schema.org:`)
stehen, wenn es schon in der Datei stand. Angeboten werden nur Einzelwerte;
Listen und Abbildungen bleiben unangetastet. Die Auswahl wird wie der
Bearbeiten-Schalter gemerkt und mitgegeben; Strg+Z nimmt sie zurück.

**Schreibweisen.** **Einstellungen → „Schreibweisen …"** regelt, wie Namen mit
unterschiedlicher Groß- und Kleinschreibung behandelt werden — Tabellen- bzw.
Objektnamen, Attribut- bzw. Spaltennamen und Beziehungsnamen; das Quellsystem
bleibt immer, wie es ist.

- **Groß-/Kleinschreibung beim Abgleich unterscheiden** (Vorgabe: an). Ist der
  Haken aus, gilt `Kunde` = `KUNDE` = `kunde` — beim Delta der
  Geschäftsobjekte, beim Delta und Laden der Quelltabellen und bei der
  Übernahme in die Geschäftsobjekte (Kapitel 17). Es bleibt die Schreibweise
  des **Bestands**; Verweise des Deltas (`to:`, `references:`,
  `business_keys`, `business_object`) werden auf sie umgestellt.
- **Namen anpassen beim Einlesen**, je für Quelltabellen und
  Geschäftsobjekte: *unverändert* (Vorgabe), *kleinbuchstaben*,
  *GROSSBUCHSTABEN* oder *Jedes Wort Groß* — Wortgrenzen sind `_`, `-` und
  Leerzeichen, aus `KUNDEN_STAMM` wird `Kunden_Stamm`. Angepasst wird jede
  eingelesene Datei (Laden und Delta, nicht das Öffnen eines Projektordners
  oder eines gesicherten Stands), mit allen Verweisen darauf. Die Schreibweise
  der Geschäftsobjekte gilt auch für `business_object` eingelesener
  Quelltabellen und für alles, was die Übernahme an Geschäftsobjekten anlegt.
  Beides zusammen: was der Bestand kennt, behält — wenn nicht unterschieden
  wird — dessen Schreibweise, alles Neue bekommt die eingestellte.
- **Diagrammdateien** (Hierarchiebeschreibung, Quelltabellen-Diagramme)
  folgen beim Laden denselben Regeln: ein Eintrag `Dynamics.AccountBase`
  findet die Tabelle `Dynamics.Accountbase`, ohne Groß/Klein oder in der
  eingestellten Schreibweise, und steht danach so im Diagramm. Tabellen, die
  es auch so nicht gibt, nennt die Meldung beim Laden als Hinweise.
- **Bestand in die Schreibweise bringen**: „Quelltabellen anpassen" bzw.
  „Geschäftsobjekte anpassen" schreibt die schon geladenen Namen um. Dazu muss
  „… bearbeiten" für den Bereich eingeschaltet sein. Mit umgeschrieben werden
  Anordnung, Kantenzüge und Diagramme, bei Geschäftsobjekten die Zuordnung
  der Quelltabellen (`business_object`), bei Quelltabellen die Herkunft an
  den Geschäftsobjekten (`Table_Sources`, `attribut_sources`,
  `Relation_Sources` und die Herkunftszeile der Beschreibung). Würden zwei
  Objekte gleich heißen (`Kunde` und `KUNDE` bei GROSSBUCHSTABEN), bleiben
  beide unverändert und werden gemeldet. Ein umgeschriebener Eintrag verliert
  seinen Zeilenkommentar, wie beim Bearbeiten im Formular. Strg+Z nimmt das
  Ganze in einem Schritt zurück.

Die Einstellungen werden wie der Bearbeiten-Schalter gemerkt und mitgegeben;
Strg+Z nimmt sie zurück.

## 14. Laden, Speichern, Weitergeben

Alles über **Datei & Export**.

### Projektordner (für Git)

Wer das Modell in einem Git-Repository pflegt, legt alle Dateien zusammen in
einen Ordner. Sie heißen nach dem **Modellnamen oben links**:

| Datei | Inhalt |
| --- | --- |
| `Name.yaml` | Geschäftsobjekte (Anhang A) |
| `Name_hier.yaml` | Hierarchiebeschreibung (Anhang B) |
| `Name_pos.json` | Positionsinformationen (Anhang C) |
| `Name_quellen.yaml` | Quelltabellen (Anhang D), sobald welche geladen oder eingeschaltet sind |
| `Name_quellhier.yaml` | Quelltabellen-Diagramme (Anhang E), ebenso |

- **Projektordner öffnen …** lädt alle Dateien des Ordners auf einmal. Die
  Geschäftsobjekt-Datei ist die `.yaml` ohne Zusatz; die übrigen werden über
  ihren Namen gefunden. Fehlt eine, ist das kein Fehler, sie wird übersprungen.
  Liegen mehrere Geschäftsobjekt-Dateien im Ordner, zählt die mit passender
  `_pos.json`. Bleibt es mehrdeutig, wird nichts geladen, und die Meldung nennt
  die Dateien. Unterordner werden nicht durchsucht.
- **Projekt speichern** (Strg+S) schreibt alle Dateien auf einmal in den Ordner,
  der im Dialog gewählt wird. Ihr Inhalt
  ist derselbe wie bei den Einzelpunkten unter „Speichern". Einzige Ausnahme:
  Die `_pos.json` enthält im Projekt die Texte der Hierarchie und der
  Quelltabellen-Diagramme **nicht**, denn sie stehen schon in `_hier.yaml` und
  `_quellhier.yaml`. So zeigt Git jede Änderung nur einmal.
- Ist ein Projektordner offen, speichert **Strg+S** das Projekt. Sonst sichert
  es wie bisher in die HTML-Datei.
- Wird der Modellname geändert, entstehen beim nächsten Speichern neue Dateien
  unter dem neuen Namen. Die alten bleiben liegen. Die Meldung nennt sie, und
  sie sollten entfernt werden, sonst ist das nächste Öffnen nicht eindeutig.

> **Welcher Browser?** Nur **Chrome und Edge** schreiben direkt in den Ordner
> zurück. Beim Öffnen und beim Speichern geht jedes Mal der Ordnerdialog auf.
> Vorgeschlagen ist der offene Projektordner, sonst der zuletzt gewählte, auch
> nach dem Neuladen. Bestätigen genügt. Wer einen anderen Ordner wählt, wechselt
> damit den Projektordner: Gespeichert wird dorthin, und ab dann wird er
> vorgeschlagen. Der Browser fragt dabei nach der Erlaubnis, im Ordner zu
> schreiben.
>
> **Firefox und Safari** können einen Ordner nur **lesen**. „Projektordner
> öffnen …" lädt dort genauso alle Dateien. Der Browser fragt vorher, ob er die
> Dateien „hochladen" darf; sie verlassen den Rechner dabei nicht. „Projekt
> speichern" lädt die Dateien dagegen **herunter**: Sie landen im
> Download-Ordner und müssen von dort ins Projektverzeichnis kopiert werden.
> Beim ersten Mal fragt der Browser eventuell, ob die Seite mehrere Dateien
> herunterladen darf. Das muss erlaubt werden, sonst kommt nur die erste an.
>
> Die Anwendung muss über `http(s)` geöffnet sein, nicht per Doppelklick als
> Datei, sonst gibt der Browser keinen Ordnerzugriff.

Die HTML-Datei („Stand speichern (HTML)") bleibt das Format zum
**Weitergeben**: Sie bringt alles in einer Datei mit, eignet sich aber nicht für
Git.

### Einzelne Dateien

**Laden**

| Punkt | Wirkung |
| --- | --- |
| Geschäftsobjekte (YAML) … | ersetzt das Modell (auch per Ziehen auf die Fläche) |
| Delta Geschäftsobjekte (YAML) … | **ergänzt** das Modell (siehe unten) |
| Hierarchiebeschreibung (YAML) … | ersetzt den Diagrammbaum |
| Positionsinformationen (JSON) … | übernimmt Anordnungen, Kantenzüge und Einstellungen |
| Quelltabellen (YAML) … | ersetzt die Tabellen; fragt nach verwaisten Geschäftsobjekten (Kapitel 17) |
| Delta Quelltabellen (YAML) … | **ergänzt** die Tabellen und gleicht ihre Spalten und Beziehungen ab, löscht keine Tabelle (Kapitel 17) |

**Ein Delta einspielen** vereinigt zwei Modelle: gleichnamige Objekte werden zu
einem **Superset** aus beiden Fassungen. Näheres im [Anhang A](#delta-zwei-modelle-vereinigen).
Das Einspielen ist eine ganz normale Aktion — Strg+Z nimmt es wieder heraus.
Ob `Kunde` und `KUNDE` dabei dasselbe Objekt sind und in welcher Schreibweise
die Namen ankommen, regelt „Einstellungen → Schreibweisen …" (Kapitel 13).

**Beziehungen über die Grenze des Deltas bleiben im Modell** — beim Delta der
Geschäftsobjekte wie bei dem der Quelltabellen: Steht ein Objekt bzw. eine
Tabelle im Delta und das andere Ende der Beziehung nicht, wird die Beziehung
weder gelöscht noch verändert. Das Delta der Geschäftsobjekte entfernt
ohnehin keine Beziehung (es vereinigt); das der Quelltabellen gleicht
Beziehungen nur zwischen Tabellen ab, die beide im Delta stehen
(Kapitel 17).

**Speichern** — die drei Dateien einzeln:

| Punkt | Ergebnis |
| --- | --- |
| Geschäftsobjekte (YAML) | das Modell, mit allen Bearbeitungen |
| Hierarchiebeschreibung (YAML) | der Diagrammbaum, `Name_hier.yaml` |
| Positionsinformationen (JSON) | Anordnungen, Kantenzüge, Einstellungen |

**Nur die Auswahl** — in der Objektliste mehrere Geschäftsobjekte bzw.
Quelltabellen mit Strg- oder Umschalt-Klick markieren (auch ausgeblendete),
dann im Kontextmenü „… als YAML exportieren". Heraus kommt ein Auszug der
Datei mit nur diesen Objekten, `Name_auswahl.yaml` bzw.
`Name_quellen_auswahl.yaml`. Kopf (`meta`) und Schreibweise bleiben wie in der
Datei, ein Quellsystem ohne markierte Tabelle entfällt. Beziehungen und
`references` auf nicht markierte Objekte bleiben wörtlich stehen — allein
geladen meldet die Prüfung sie als offene Ziele. Das Modell selbst bleibt
unverändert.

**Diagramm exportieren**

- **Stand als HTML sichern** — eine eigenständige HTML-Datei, die das Modell,
  die Anordnung, die Hierarchie und die Einstellungen mitbringt. Sie ist wieder
  die volle Anwendung, nur mit diesem Stand als Startpunkt: das Format zum
  Weitergeben.
- **Diagramm als SVG** — das aktuelle Diagramm als Vektorgrafik.
- **Diagramm als PNG** — mit Maßstab **1×** (Bildschirmgröße), **2×**
  (Standard) oder **4×** (etwa für Druck).

## 15. Tastenkürzel

| Taste | Wirkung |
| --- | --- |
| `F` | Einpassen |
| Strg+S | Projekt speichern, ist kein Projektordner offen: Stand in die HTML (Kapitel 14) |
| Strg+A | alle sichtbaren Objekte wählen |
| Pfeiltasten | Auswahl fein verschieben |
| Umschalt+Pfeiltasten | Auswahl um ein Rasterfeld verschieben |
| `Entf` | Auswahl ausblenden; bei gewählter Kante nur diese Beziehung |
| Strg+Z | rückgängig |
| Strg+Y, Strg+Umschalt+Z | wiederherstellen |
| `Esc` | Dialog schließen, Kante abwählen, Auswahl aufheben, Menüs zu |
| Umschalt+Ziehen | Auswahlrahmen |
| Strg+Klick | einzeln zur Auswahl hinzu oder weg |
| Alt+Klick auf Stützpunkt | Stützpunkt löschen |
| Doppelklick auf Kante | Stützpunkte löschen, kürzeste Verbindung |
| Mausrad | zoomen |

In Eingabefeldern (Suche, Beschreibung, Formular) gelten die Kürzel nicht;
`Esc` verlässt das Feld.

## 16. Wenn etwas klemmt

**„Speichern im Browser fehlgeschlagen (Speicher voll?)"** — bei großen
Modellen läuft der Browserspeicher über. Den Stand über „Datei & Export →
Positionsinformationen (JSON)" sichern und bei Bedarf wieder laden.

**„… kommt in dieser Ansicht nicht vor"** — der Sprung aus der Prüfliste
zielt auf ein Objekt, das es im Diagramm nicht gibt.

**Objekte sind verschwunden.** Vermutlich mit `Entf` ausgeblendet: im Reiter
Objekte das Häkchen wieder setzen oder `Anzeigen: alle` wählen. Strg+Z geht
auch.

**Eine Beziehung fehlt, obwohl beide Objekte zu sehen sind.** Sie wurde mit
`Entf` ausgeblendet. Eines der beiden Objekte wählen und „Verknüpfte Objekte wählen …"
öffnen: dort das Häkchen wieder setzen — oder „Verknüpfte Objekte ins Diagramm
holen", das alle Beziehungen des Objekts zurückbringt.

**Kanten springen beim Verschieben.** Das ist gewollt: Kanten über die
Auswahlgrenze werden neu gezogen. Wer einen Zug behalten will, fasst ihn einmal
von Hand an (Kapitel 9) — dann bleibt er.

**Mehrere Tabs zeigen verschiedene Modelle.** Ebenfalls gewollt: jeder Tab
behält beim Neuladen sein eigenes Modell. Ein neuer Tab startet mit dem zuletzt
gespeicherten Stand.

**„Hierarchiebeschreibung nicht geladen: …"** (ebenso „Quelltabellen-Diagramme
nicht geladen") — die Datei ist keine Diagrammdatei, meist eine verwechselte
Geschäftsobjekt- oder Quelltabellen-Datei. Die Meldung nennt den richtigen
Ladeweg; die bisherigen Diagramme bleiben unverändert.

**„Projekt speichern" lädt nur herunter.** Der Browser kann nicht in einen
Ordner schreiben. Das gilt für Firefox und Safari sowie für eine per
Doppelklick geöffnete Datei. Die Dateien liegen dann im Download-Ordner und
gehören von dort ins Projektverzeichnis. Direkt in den Ordner schreiben nur
Chrome und Edge, mit über `http(s)` geöffneter Seite (Kapitel 14).

**„Mehrere Geschäftsobjekt-Dateien im Ordner"** — meist liegen nach einem
geänderten Modellnamen noch die Dateien unter dem alten Namen daneben. Die
nicht mehr gebrauchten entfernen, dann ist das Öffnen wieder eindeutig.

**Der Knopf „Quelltabellen" fehlt.** Er erscheint erst mit „Einstellungen →
Quelltabellen verwenden" (Kapitel 17).

**Das Bild ist leer.** „Einpassen" (`F`) holt alles zurück ins Sichtfeld.

**Nach dem Neubauen der Anwendung sieht man den alten Stand.** Die Seite im
Browser **neu laden** — sonst läuft weiter die zuvor geladene Fassung.

## 17. Quelltabellen

Unter `source_systems` steht bei einem Geschäftsobjekt nur ein Name. Die Ebene
der **Quelltabellen** formuliert diese Einträge aus: jede Tabelle mit fast
denselben Feldern wie ein Geschäftsobjekt (Beschreibung, Attribute,
Beziehungen zwischen Tabellen), dazu genau **ein Quellsystem**, genau **eine
Domäne** und das **Geschäftsobjekt**, dem sie zugeordnet ist. Eine oder
mehrere Tabellen können demselben Geschäftsobjekt zugeordnet sein — kommen
sie aus verschiedenen Domänen, führt das Geschäftsobjekt die Liste dieser
Domänen samt einer führenden (Kapitel 13). Die Tabellen stehen in einer
eigenen Datei (Anhang D).

Eindeutig ist eine Tabelle erst **mit ihrem Quellsystem**: `Bestellung` kann es
im Webshop und in der Roadshow geben. Überall — im Kasten, in der Liste, in den
Details, in Verweisen und Diagrammen — heißt sie darum `Webshop.Bestellung`.

**Einschalten.** Die Ebene ist zunächst **aus** — das Werkzeug verhält sich
dann genau wie ohne sie. „Einstellungen → Quelltabellen verwenden" schaltet sie
ein: in der Kopfzeile erscheint der Knopf **Quelltabellen**, im Menü „Datei &
Export" die beiden Dateien der Quelltabellen, unter „Einstellungen" die
Schalter „Quelltabellen bearbeiten" und „Geschäftsobjekt". Der Schalter wird
gemerkt und wandert in Positionsinformationen und Stand mit; Strg+Z nimmt ihn
zurück. Wer ihn im Bereich selbst ausschaltet, landet in der Hierarchie.
Mitgeliefert sind die Quelltabellen zum Willibald-Beispiel.

**Der Bereich** ist gebaut wie die Hierarchie (Kapitel 11): links der Baum,
darunter die Beschreibung, rechts das Diagramm.

- Ganz oben steht **„Quellsysteme"** mit allen Tabellen und darunter **je
  Quellsystem ein Diagramm** mit genau dessen Tabellen. Diese Diagramme
  entstehen aus den Tabellen — kommt ein Quellsystem hinzu oder wechselt eine
  Tabelle ihr System, folgt der Baum von selbst. Umbenennen, löschen,
  verschieben oder Unterdiagramme anlegen lässt sich an ihnen nichts;
  Anordnung, Auswahl der gezeigten Tabellen und Beschreibung schon.
- Daneben lassen sich **eigene Diagramme** anlegen („＋ Diagramm",
  „＋ Unterdiagramm"), etwa um Tabellen aus mehreren Quellsystemen
  gegenüberzustellen. Tabellen kommen wie in der Hierarchie über die Häkchen der
  Objektliste hinein. Diese Diagramme stehen in einer eigenen Datei (Anhang E).
- Die **Objektliste** gruppiert nach Quellsystem; die **Prüfung** gilt den
  Tabellen; die **Suche** findet auch Quellsystem und Geschäftsobjekt.
- „Quellen" und „Quelltabellen" als eigenes Element gibt es hier nicht; sie
  gehören zu den Geschäftsobjekten.

**Geschäftsobjekt als eigenes Element.** „Einstellungen → Geschäftsobjekt"
stellt das zugeordnete Geschäftsobjekt als eigenen Kasten ins Diagramm — anders
als Quelle und Domäne **nur einmal je Diagramm**, verbunden mit allen seinen
Tabellen (gestrichelte Kante „Geschäftsobjekt"). So sieht man, welche Tabellen
dasselbe Objekt beliefern. Der Kasten ist sichtbar, solange es eine seiner
Tabellen ist; eingeschaltet in einem schon gelegten Diagramm kommt er rechts
neben seine Tabellen, das Übrige bleibt liegen. Das Element gibt es nur bei den
Quelltabellen; der Haken gilt wie alle unter „Als eigenes Element" je Diagramm.

**Bearbeiten.** „Einstellungen → Quelltabellen bearbeiten" funktioniert wie
„Geschäftsobjekte bearbeiten" (Kapitel 13), nur für die Tabellen: Formular im
Reiter „Details", „＋ Objekt" über der Liste, Löschen, Strg+Z. Im Formular
stehen **Tabelle** (der Name ohne System) und **Quellsystem** getrennt, statt
„Quellen" gibt es eine Auswahl **Geschäftsobjekt**. **Domain** nimmt genau
einen Wert auf (mehrere werden abgelehnt), eine führende Domäne gibt es an
Tabellen nicht. Ein Punkt ist in Tabelle und Quellsystem nicht erlaubt, er
trennt beide. „＋ Objekt" fragt nach
`System.Tabelle` und setzt die Tabelle in den Abschnitt ihres Systems.
Geschrieben wird in die Tabellen-YAML, nur an der bearbeiteten Stelle.
Umbenennen einer Tabelle zieht `to:`, `references:`, die Diagramme und die
Anordnung mit. Ein anderes Quellsystem **hängt die Tabelle um**: sie wandert in
den Abschnitt des neuen Systems (fehlt er, entsteht er am Ende; ein leer
gewordener Abschnitt entfällt), und alle Verweise auf sie ziehen mit. Wird ein **Geschäftsobjekt** umbenannt, zieht seine Zuordnung in
den Tabellen mit; wird es gelöscht, bleibt die Zuordnung stehen — die nächste
Übernahme legt es wieder an.

**Geschäftsobjekte übernehmen.** Aus den Tabellen entstehen die
Geschäftsobjekte, die sie unter `business_object` nennen. Die Übernahme läuft
**beim Laden einer Quelltabellen-Datei** (auch eines Deltas) und über
**„Datei & Export → Geschäftsobjekte übernehmen"**; abgeglichen werden dabei
**nur Tabellen mit `business_object`**. Die übrigen übernimmt der eigene
Menüpunkt **„Datei & Export → Quelltabellen als Geschäftsobjekte
übernehmen"**: jede Tabelle ohne Angabe wird Geschäftsobjekt unter ihrem
Tabellennamen ohne System (`Webshop.Lager` → `Lager`, gleichnamige Tabellen
verschiedener Systeme in einem Objekt); Tabellen mit Angabe fasst er nicht an.
Beide sind je ein Schritt im Verlauf (Strg+Z), ändert sich nichts, entsteht
keiner. Der Schalter „Geschäftsobjekte bearbeiten" wird dafür nicht gebraucht.
Je übernommener Tabelle:

| | Objekt fehlt → **anlegen** | Objekt vorhanden → **aktualisieren** |
| --- | --- | --- |
| Domain | die der Tabelle | fehlende Domänen kommen in die Liste; hatte das Objekt genau eine, wird sie `leading_domain`, damit die Anzeige bleibt |
| Quellen | das Quellsystem der Tabelle (`Webshop`) | fehlendes Quellsystem wird hinten angehängt; vorhandene Quellen, Reihenfolge und Gruppen bleiben, entfernt wird nichts |
| Beschreibung | die der Tabelle, darunter `--->aus Webshop.Bestellung kopiert` | ihr Block (Text mit dieser Herkunftszeile) wird erneuert; gibt es ihn noch nicht, wird angehängt — **nicht**, wenn derselbe Text schon dasteht |
| Business Keys | die Primärschlüssel (`primary_key`) der Tabelle | fehlende Primärschlüssel werden angehängt |
| Attribute | alle, je mit `attribut_sources: [Webshop.Bestellung.KundeID]` | alle; gleichnamige werden eins, Eigenschaften aus übereinstimmenden Quellen (s. u.) |
| Beziehungen | übernommen, Ziel umgesetzt | übernommen, Ziel umgesetzt |
| Zusatzfelder | die unter „Zusatzattribute …" eingeschalteten | dieselben; fehlende Werte werden angehängt, aus einem Einzelwert wird so eine Liste, entfernt wird nichts |
| `Table_Sources` | `Webshop.Bestellung` | Tabelle angehängt |

- **Ziel umsetzen:** `to: Webshop.Position` wird zum Geschäftsobjekt der
  Zieltabelle (`to: Position`). Gibt es am Objekt schon eine Beziehung mit
  gleichem Ziel und gleichem Namen, kommt keine zweite dazu, nur ihre Herkunft:
  `Relation_Sources` nennt dann `Webshop.Bestellung→Webshop.Position` und
  `Roadshow.Bestellung_VRS→Roadshow.Position_VRS`.
- **Ziel außerhalb des Laufs:** Zeigt eine Beziehung auf eine Tabelle, die
  der Lauf nicht abgleicht (bei „Geschäftsobjekte übernehmen" eine ohne
  `business_object`, beim anderen Menüpunkt eine mit), wird sie nur
  übernommen, wenn ein Geschäftsobjekt die Zieltabelle schon unter
  `Table_Sources` führt; sonst zählt die Rückmeldung sie als „ohne Ziel", und
  ein `references` darauf bleibt leer. Der nächste Lauf des anderen
  Menüpunkts verbindet sie dann. Die Herkunft aus Tabellen außerhalb des
  Laufs bleibt unangetastet.
- **Tabelle ohne Geschäftsobjekt:** Eine Tabelle ohne `business_object`,
  die kein Geschäftsobjekt unter `Table_Sources` führt, meldet die Prüfung
  der Geschäftsobjekte als Hinweis „Quelltabelle ohne Geschäftsobjekt" — bis
  sie eine Angabe bekommt oder „Quelltabellen als Geschäftsobjekte
  übernehmen" sie übernommen hat.
- **Attribute:** Jedes Attribut jeder Tabelle kommt ins Objekt. **Gleichnamige
  werden eins** — gleicher Name wie das Attribut am Objekt oder wie eine Spalte
  in dessen `attribut_sources` (so findet auch ein umbenanntes Attribut neue
  Quellen); die Quelle kommt in `attribut_sources` dazu (eine Liste, z. B.
  `[Webshop.Bestellung.BestellungID, Roadshow.Bestellung_VRS.BestellungID]`).
  Alle anderen kommen als eigene Attribute dazu und lassen sich im Dialog
  „Attribute zusammenführen“ vereinen (Kapitel 13). Steht eine Quelle schon an
  einem Attribut, bleibt sie dort — abgetrennte Attribute werden nicht wieder
  vereint.
- **Eigenschaften der Attribute:** Stimmen alle Quellspalten eines Attributs in
  einer Eigenschaft überein (Typ, nullable, PK/AK/FK, Verweis), bekommt das
  Attribut diesen Wert — auch ein von Hand angelegtes, das so seine erste
  Quelle bekommt. Weichen sie ab, bleibt der Wert am Attribut, und die Prüfung
  meldet „Quellen mit abweichendem Typ“. Der Name bleibt immer (Umbenennen im
  Dialog gilt).
- **Primärschlüssel:** Das Attribut, auf dem eine Spalte mit `primary_key`
  landet, wird Business Key des Objekts, wenn es den Schlüssel noch nicht gibt.
- **Verweise umsetzen:** `references: Webshop.Kunde.KundeID` wird
  `Kunde.KundeID`.
- **Aktualisieren:** Jeder Lauf gleicht **alle** zugeordneten Tabellen ab, auch
  schon übernommene: Fehlendes kommt dazu, Übernommenes wird erneuert, nichts
  wird doppelt eingetragen; ohne neue Daten ändert ein Lauf nichts. Ist eine
  Spalte oder Beziehung weggefallen, verschwindet sie aus `attribut_sources`
  bzw. `Relation_Sources`; bleibt dem Attribut oder der Beziehung damit keine
  Quelle, entfällt es ganz — ein Business Key auf das Attribut mit. Was nie
  eine Quelle hatte, ist von Hand gepflegt und bleibt. Ist eine Tabelle einem anderen oder keinem Objekt mehr zugeordnet,
  verschwindet sie beim bisherigen aus `Table_Sources`, `attribut_sources`,
  `Relation_Sources` und der Beschreibung. Eine Tabelle, die in der geladenen
  Tabellendatei gar nicht vorkommt, bleibt unangetastet — sie kann aus einer
  anderen Datei stammen.
- **Verwaiste Geschäftsobjekte beim Laden:** Ein Geschäftsobjekt gehört zur
  bisherigen Tabellendatei, wenn es aus ihren Tabellen stammt (`Table_Sources`)
  oder eine ihrer Tabellen es unter `business_object` nennt — so auch die
  Objekte zur mitgelieferten Vorlage, die nie übernommen wurde. Bleibt ihm in
  der neu geladenen Datei keine Tabelle und nennt die neue Datei es auch nicht,
  ist es verwaist, und das Laden fragt, ob die verwaisten Objekte mitgelöscht
  werden. Von Hand angelegte Objekte ohne Bezug zu Tabellen zählen nicht dazu. **Ja** löscht sie samt der Beziehungen auf sie und
  ihrer Einträge in der Hierarchie; Objekte, die noch eine Tabelle der neuen
  Datei haben, bleiben und verlieren nur die Herkunft aus den weggefallenen
  Tabellen. **Nein** lässt alles stehen. Ohne verwaiste Objekte kommt keine
  Frage. Das Ganze ist ein Schritt im Verlauf.
- **Delta Quelltabellen:** „Datei & Export → Delta Quelltabellen (YAML) …"
  ersetzt die Tabellen nicht, sondern ergänzt sie — wie das Delta der
  Geschäftsobjekte: neue Tabellen kommen in den Abschnitt ihres Systems (ein
  neues System entsteht am Ende), gleichnamige werden zusammengeführt
  (Einzelwerte wie Domain, desc, business_object nimmt das Delta). Die
  **Spalten** und **Beziehungen** werden abgeglichen: nennt das Delta zu einer
  Tabelle Spalten (`attributes`) bzw. Beziehungen (`relationships`, auch als
  Abbildung), gilt seine Liste — gleichnamige nimmt das Delta, neue kommen
  ans Ende, was nur im Bestand steht, entfällt. Nennt es keine (kein Feld oder
  ein leeres), bleiben sie stehen; so ergänzt man allein die Tabellenangaben.
  Die letzte Beziehung einer Tabelle entfernt darum nur das Laden der ganzen
  Datei.
- **Beziehungen über die Grenze des Deltas bleiben.** Verbindet eine
  Beziehung eine Tabelle im Delta mit einer, die **nicht** im Delta steht,
  bleibt sie im Modell — gleich in welche Richtung sie zeigt. Das Delta sagt
  über die fehlende Tabelle nichts, also auch nichts über Beziehungen zu ihr.
  Beispiel: Im Bestand zeigt `HR.PA001` auf `HR.PA002` und `HR.PA003`; ein
  Delta mit `PA001` und nur der Beziehung auf `PA002` lässt die auf `PA003`
  stehen. Abgeglichen (und damit entfernt) wird sie erst, wenn `PA003` ebenfalls
  im Delta steht — dafür genügt die Tabelle mit einer Angabe wie
  `business_object` — oder wenn die ganze Datei geladen wird. Ebenso bleibt
  die Beziehung am Geschäftsobjekt, denn ihr bleibt die Quelle. Tabellen werden nie gelöscht, gefragt wird darum auch nicht. Danach
  läuft die Übernahme; an den Geschäftsobjekten entfallen Attribute und
  Beziehungen, denen keine Quelle mehr bleibt (siehe „Aktualisieren").
- **Schreibweisen:** Ist unter „Einstellungen → Schreibweisen …" das
  Unterscheiden von Groß/Klein aus, sind `Webshop.KUNDE` und
  `Webshop.Kunde` dieselbe Tabelle, `KUNDEID` und `KundeID` dieselbe
  Spalte — beim Delta wie beim Laden der ganzen Datei; es bleibt der Name des
  Bestands. Ebenso findet die Übernahme ein Geschäftsobjekt, Attribut oder eine
  Beziehung in anderer Schreibweise, und was sie anlegt, bekommt die
  Schreibweise der Geschäftsobjekte (Kapitel 13).
- Die Rückmeldung zählt je Geschäftsobjekt: „Übernahme: 1 angelegt, 5
  aktualisiert, 3 unverändert".
- Ein Objektname mit `:`, `#` oder `"` wird nicht angelegt und gemeldet.

---

# Anhang: die Dateien

Ein vollständiger Arbeitsstand besteht aus drei Dateien, die einzeln geladen
und gespeichert werden; mit den Quelltabellen (Kapitel 17) kommen zwei dazu.
Nur die erste ist Pflicht.

## Strukturvorlagen

Die YAML-Dateien sind in den folgenden Anhängen als **Strukturvorlage**
beschrieben: in der gewohnten YAML-Struktur, aber mit Datentypen statt
konkreter Werte. Auch frei wählbare Schlüssel wie Objekt-, System- und
Tabellennamen tragen einen Typ. Die Vorlage dient der fachlichen Abstimmung
und Dokumentation, nicht der maschinellen Prüfung.

| Schreibweise | Bedeutung |
| --- | --- |
| `string` | Zeichenkette |
| `boolean` | Wahrheitswert (`true` oder `false`) |
| `integer` | Ganzzahl |
| `number` | Zahl |
| `object` | Abschnitt mit eingerückten Feldern darunter |
| `list[string]` | Liste von Zeichenketten |
| `list[object]` | Liste von Abschnitten, die Elemente stehen eingerückt darunter |
| `string, optional` | optionale Zeichenkette |
| `string \| list[string]` | Zeichenkette oder Liste von Zeichenketten |
| `<Quellsystem: string>` | frei wählbarer Schlüsselname vom Typ String |
| `<Tabelle: string>` | frei wählbarer Tabellenname vom Typ String |
| `- name: string` | Element einer Liste von Objekten |
| `# Kommentar` | Erläuterung oder fachliche Regel |

Ohne den Zusatz `optional` ist ein Feld verpflichtend. Die Darstellung ist
eine beschreibende, YAML-ähnliche Notation; vor allem die Typangaben und die
eingerückten Listenelemente sind nicht als unmittelbar einlesbare Datei
gedacht. Beispiele zum Laden liegen in `models/`.

### Eine Strukturvorlage erstellen

So entsteht aus einer YAML-Datei ihre Vorlage, etwa für ein neues Format oder
ein neues Feld:

1. **Von echten Dateien ausgehen.** Eine oder mehrere typische Dateien
   nehmen, möglichst mit allen Feldern, die vorkommen dürfen. Was in keiner
   Beispieldatei steht, aber erlaubt ist, gleich mit aufschreiben.
2. **Feste Schlüssel wörtlich übernehmen.** Abschnitts- und Feldnamen, die in
   jeder Datei gleich heißen (`SourceTables`, `attributes`, `name`), bleiben
   stehen, wie sie sind, mit derselben Einrückung.
3. **Frei wählbare Schlüssel ersetzen.** Ein Schlüssel, den der Autor der
   Datei selbst vergibt — ein System-, Tabellen-, Objekt- oder Diagrammname —,
   wird zu `<Rolle: Typ>`. Die Rolle sagt fachlich, wofür der Name steht
   (`<Quellsystem: string>`, nicht `<Name: string>`). Von mehreren
   gleichartigen Einträgen bleibt **einer** stehen.
4. **Werte durch Typen ersetzen.**
   - Text → `string`, `true`/`false` → `boolean`, ganze Zahl → `integer`,
     jede andere Zahl → `number`.
   - Ein Schlüssel mit eingerückten Feldern darunter → `object`; die Felder
     bleiben darunter stehen und werden ebenso beschrieben.
   - Eine Liste einfacher Werte → `list[string]` (bzw. `list[integer]` …),
     ohne Elemente darunter.
   - Eine Liste von Abschnitten → `list[object]`, darunter **ein**
     Musterelement, das mit `- ` vor dem ersten Feld beginnt
     (`- name: string`).
   - Darf an einer Stelle zweierlei stehen, beide Typen mit `|` verbinden
     (`string | list[string]`).
   - Ist ein Abschnitt in sich wiederholt aufgebaut (Unterdiagramme), genügt
     eine Ebene mit dem Kommentar `# rekursiv gleich aufgebaut`.
5. **Pflicht oder optional festlegen.** Alles, was fehlen darf, erhält
   `, optional` hinter dem Typ. Steht nichts dahinter, ist das Feld Pflicht —
   im Zweifel also lieber `optional` und die Regel in den Kommentar.
6. **Kommentieren, was der Typ nicht sagt.** Ein Kommentar mit `#` hinter dem
   Feld nennt die Regel: das Format (`# System.Tabelle.Spalte`), den
   Wertevorrat, Abhängigkeiten (`# nie zugleich primary_key`), Alias-Namen,
   Herkunft. Er wiederholt nicht den Typ und nicht den Feldnamen.
7. **Ordnen.** Einzelwerte zuerst, Listen und Unterabschnitte danach, vor
   großen Listen eine Leerzeile. Die Kommentare stehen auf einer gemeinsamen
   Spalte, damit die Struktur links lesbar bleibt.
8. **Gegenprüfen.** Jede Beispieldatei Zeile für Zeile gegen die Vorlage
   halten: Jedes Feld der Datei muss in der Vorlage vorkommen, und jedes
   Pflichtfeld der Vorlage in jeder Datei. Was nicht passt, ist entweder ein
   Fehler in der Datei oder eine Lücke in der Vorlage.

**Beispiel.** Aus dieser Datei

```yaml
SourceTables:
  Webshop:
    Kunde:
      business_object: Kunde
      attributes:
      - name: KundeID
        primary_key: true
      - name: Name
    Bestellung:
      business_object: Bestellung
```

wird nach den Schritten oben

```
SourceTables:
  <Quellsystem: string>:
    <Tabelle: string>:                       # nur ein Eintrag stellvertretend
      business_object: string, optional      # steht überall, darf fachlich aber fehlen

      attributes: list[object], optional     # fehlt bei Bestellung
        - name: string
          primary_key: boolean, optional     # fehlt bei Name
```

Die Kommentare im Beispiel zeigen nur, woher die Entscheidung kommt; in einer
fertigen Vorlage stünde dort die fachliche Regel.

## Anhang A — Geschäftsobjekte (YAML)

Das Modell: welche Geschäftsobjekte es gibt, wie sie beschrieben sind und wie
sie zusammenhängen.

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
    leading_domain: string, optional         # führende Domäne, steht unter Domain
    desc: string, optional
    business_keys: list[string], optional    # fehlt er, wird es gemeldet
    source_systems: list[string | object], optional   # die wichtigste zuerst
      - string                               # Kurzform: Name der Quelle
      - name: string                         # Quelle in einer Überschneidungsgruppe
        overlap_group: string | integer
    Table_Sources: list[string], optional    # System.Tabelle, von der Übernahme gesetzt
    <Zusatzattribut: string>: string | list[string], optional

    attributes: list[object], optional
      - name: string
        type: string, optional               # z. B. char(13)
        nullable: boolean, optional
        primary_key: boolean, optional
        alternate_key: boolean, optional     # nie zugleich primary_key
        foreign_key: boolean, optional
        references: string, optional         # Objekt.Attribut
        attribut_sources: string | list[string], optional   # System.Tabelle.Spalte
        <Zusatzattribut: string>: string | list[string], optional

    relationships: list[object], optional    # weitere Schreibweisen siehe unten
      - to: string                           # Zielobjekt
        name: string, optional
        cardinality: object, optional
          from: string, optional             # Kardinalität an der Quelle
          to: string, optional               # Kardinalität am Ziel
        Relation_Sources: list[string], optional   # System.Tabelle→System.Tabelle
```

### Felder

| Ebene | Feld | Bedeutung |
| --- | --- | --- |
| `meta` | `titel`, `urheber`, `lizenz`, `lizenz_url`, `hinweis` (auch `title`; `autor`, `author`, `quelle`; `license`; `license_url`, `url`; `note`) | Herkunft der Daten; wird beim Speichern mitgeführt |
| Objekt | `Domain` | fachliche Domäne, eine (`Domain: Willibald`) oder mehrere als Liste |
| | `leading_domain` | die führende Domäne (auch `Leading_Domain`, `Führende_Domäne`); nur sie wird angezeigt und gruppiert die Objektliste. Bei genau einer Domain ist diese führend |
| | `desc` | Beschreibung (auch mehrzeilig) |
| | `business_keys` | Liste fachlicher Schlüssel |
| | `source_systems` | Liste der Quellsysteme oder -tabellen, **die wichtigste zuerst**. Ein Eintrag ist ein Name (`- Kunde`) oder, wenn die Quelle zu einer Gruppe sich überschneidender Quellen gehört, `- name: Bestellung` mit `overlap_group: 1`. Quellen derselben Gruppe überschneiden sich, alle anderen sind disjunkt; eine Gruppe mit nur einer Quelle wird gemeldet |
| | `Table_Sources` | Liste der Quelltabellen (`System.Tabelle`), aus denen das Objekt übernommen wurde (Kapitel 17) |
| | `attributes` | Liste der Attribute |
| | `relationships` | Liste der ausgehenden Beziehungen; je Beziehung optional `Relation_Sources`: Liste der Quellbeziehungen `System.Tabelle→System.Tabelle` |
| Attribut | `name` | Pflicht; ohne Namen wird der Eintrag übergangen |
| | `type` | Datentyp, z. B. `char(13)` |
| | `nullable` | `true` zeigt im Kasten ein `?` hinter dem Typ |
| | `primary_key`, `alternate_key`, `foreign_key` | zeigen im Kasten `PK`, `AK` bzw. `FK`; PK und AK zugleich ist ein Fehler |
| | `references` | Verweisziel `Objekt.Attribut` |
| | `attribut_sources` | Liste der Herkünfte `System.Tabelle.Spalte`, gesetzt von der Übernahme (Kapitel 17); ein Einzelwert wird auch gelesen |
| Beziehung | `to` | Zielobjekt; Pflicht |
| | `name` | Beschriftung an der Kante |
| | `cardinality.from` / `.to` | Kardinalität an Quelle und Ziel |
| | `Relation_Sources` | Liste der Quellbeziehungen `System.Tabelle→System.Tabelle` (Kapitel 17) |

### Kardinalitäten

| Wert | Bedeutung | Zeichen am Kantenende |
| --- | --- | --- |
| `exactly_one` | genau eins | zwei Querstriche |
| `zero_or_one` | null oder eins | Kreis und Querstrich |
| `zero_or_many` | null bis viele | Krähenfuß und Kreis |
| `one_or_many` | eins bis viele | Krähenfuß und Querstrich |

Ein unbekannter Wert wird gemeldet und mit einem schlichten Querstrich
gezeichnet, damit er sich von „genau eins" abhebt; beim Anordnen zählt die
Seite nicht als „viele". Fehlt die Kardinalität ganz, bleibt das Kantenende
blank.

### Was der Leser verzeiht

Der eingebaute YAML-Leser deckt die für dieses Metamodell nötige Teilmenge ab
und ist absichtlich nachsichtig:

- **Tabulatoren** in der Einrückung sind erlaubt (ein Tab = vier Leerzeichen);
  es gibt einen Hinweis, weil echtes YAML das verbietet.
- **Feldnamen deutsch wie englisch:** `Domain`/`domain`,
  `desc`/`beschreibung`/`description`; als Wurzel neben `BusinessObjects` auch
  `businessObjects`, `business_objects`, `Geschaeftsobjekte`; als
  Beziehungsname auch `label`, `bezeichnung`, `rolle`; statt `cardinality` auch
  `kardinalitaet`; statt `business_keys` auch `BusinessKeys`; statt
  `source_systems` auch das ältere `sources`. Stehen beide Schreibweisen da,
  gilt die erstgenannte; beim Bearbeiten wird die vorhandene weitergeschrieben,
  und ein Delta schreibt in das Feld der Basis, unter deren Namen. Eine
  Beziehung, die man nicht anfasst, bleibt in ihrer Schreibweise stehen (auch
  in den Formen ohne `to:` auf erster Ebene); eine geänderte wird als
  `to:`/`name:`/`cardinality:` neu geschrieben.
- **Mehrzeilige Texte** als Blockskalar (`desc: |`, `|-`, `|+`, `>`, `>-`),
  als eingerückte Fortsetzungszeilen (eine Leerzeile wird ein Zeilenumbruch)
  oder in `'…'`/`"…"` über mehrere Zeilen, wie YAML-Werkzeuge lange Texte
  schreiben (mit `\`-Fortsetzung und Escapes wie `\uHHHH`). Ein unsichtbarer
  Zeilentrenner (U+2028, etwa aus Word eingefügt) gilt als Zeilenumbruch.
- **Kommentare** mit `#` — auch am Zeilenende, sofern nicht in
  Anführungszeichen.
- **Was YAML sonst kennt:** Inline-Listen und -Abbildungen (`[a, b]`,
  `{a: 1}`, auch über mehrere Zeilen), Anker, Alias und Merge (`&k`, `*k`,
  `<<: *k`), Tags wie `!!str`, Schlüssel in Anführungszeichen, `? schlüssel`,
  Listen in Listen, `null`/`Null`/`~`, Zahlen wie `1e3` oder `0x1F`, ein `---`
  am Anfang und `...` am Ende.

Was der Leser nicht versteht, verwirft er nicht still: jede solche Stelle steht
mit Zeilennummer in der Prüfliste — eine Zeile ohne `schlüssel: wert`, eine
tiefer eingerückte Zeile ohne Elternschlüssel, ein Anführungszeichen ohne
Schluss, ein Alias ohne Anker, ein eigenes Tag, ein zweites Dokument nach
`---` (gelesen wird nur das erste). Doppelte Schlüssel auf derselben Ebene
werden gemeldet: der spätere gewinnt.

**Gespeichert wird einheitlich:** Beim Herunterladen der Modell- und der
Quelltabellen-YAML, bei „Stand speichern“ und beim Speichern im Formular
stehen alle Beschreibungen als Block `desc: |`, anderer mehrzeiliger Text
ebenso; einzeiliger Text schlicht, wo es geht, sonst in `"…"`; Inline-Listen
als Blockliste. Kommentare und Einrückung bleiben, ebenso Zahlen,
Anker und Tags; die Zeilenenden werden LF.

**Gespeichert wird geordnet:** Die Felder jedes Geschäftsobjekts und jeder
Quelltabelle stehen danach in der Reihenfolge des Schemas oben (Anhang D für
Quelltabellen): erst die Felder des Objekts, dann Zusatzattribute in ihrer
bisherigen Folge, dann `attributes`, zuletzt `relationships`. Ebenso geordnet
werden die Felder jedes Attributs (`name`, `type`, … , Zusatzattribute) und
jeder Beziehung der Form `- to:` (`to`, `name`, `cardinality` mit `from` vor
`to`, `Relation_Sources`); Beziehungen der anderen Schreibweisen bleiben, wie
sie stehen. Ein Kommentar über einem Feld wandert mit ihm. Die Folge der
Objekte und alles außerhalb von `BusinessObjects` und `SourceTables` bleibt
unverändert; ergäbe die neue Folge einen anderen Inhalt (etwa ein Alias vor
seinem Anker), bleibt das Objekt, wie es war.

**Vier Schreibweisen für Beziehungen** werden gelesen:

```yaml
relationships:              # A: Name als Feld
- to: Position
  name: enthält

relationships:              # B: Name als Schlüssel, Rumpf eingerückt
- enthält:
    to: Position

relationships:              # C: Name als Schlüssel ohne Wert
- enthält:
  to: Position

relationships:              # D: Abbildung statt Liste
  enthält:
    to: Position
```

### Was geprüft wird

Der Reiter „Prüfung" meldet unter anderem: unbekanntes Beziehungsziel,
unbekanntes Verweisziel, fehlende Domain, fehlender Business Key, fehlende
Quelle, doppelter Attributname, Attribut zugleich PK und AK, unbekannte
Kardinalität, doppelte Beziehung, Selbstbezug, freistehendes Objekt, mehrfach genutzte Quelle, unbenannte
Beziehungen sowie Schlüssel auf oberster Ebene, die zu keinem Objekt gehören.

Als **doppelt** gilt eine Beziehung nur, wenn zwischen denselben Objekten eine
**gleichnamige** noch einmal steht. Zwei verschieden benannte Beziehungen —
auch benannt gegen unbenannt — sind zwei Sachverhalte und in Ordnung.

### Delta: zwei Modelle vereinigen

„Delta Geschäftsobjekte (YAML) …" spielt eine weitere Modelldatei ein, die die
Objekte **ergänzt**:

- Objekte, die es noch nicht gibt, kommen hinzu.
- Bei gleichem Namen entsteht ein **Superset**: Quellen, Business Keys,
  Attribute und Beziehungen werden vereinigt.
- **Dieselbe Sache** ist dabei ein Attribut mit gleichem Namen bzw. eine
  Beziehung mit gleichem Ziel *und* gleichem Namen — dort gilt die Fassung des
  Deltas. Unterschiedlich benannte Beziehungen zum selben Ziel bleiben als zwei
  Beziehungen erhalten. Eine Beziehung der Basis auf ein Objekt, das im Delta
  fehlt, bleibt ebenfalls — das Delta entfernt keine Beziehung. Ob Groß/Klein dabei zählt, regelt „Einstellungen →
  Schreibweisen …" (Kapitel 13); zählt es nicht, behalten Objekte, Attribute
  und Beziehungen den Namen der Basis.
- **Einzelwerte** wie Domain und Beschreibung nimmt das Delta. Steht `Domain`
  auf beiden Seiten als Liste, werden die Listen vereinigt wie die Quellen.
  Ein Feld in anderer Schreibweise (`domain` statt `Domain`) landet im Feld
  der Basis, unter deren Namen; `relationships` als Abbildung wird ebenfalls
  vereinigt.

So lassen sich zwei Modelle zusammenführen, die dieselben Objekte aus
verschiedenen Blickwinkeln beschreiben. Kommentare und Reihenfolge der
Grunddatei bleiben erhalten.

## Anhang B — Hierarchiebeschreibung (YAML)

Der Baum der redaktionellen Diagramme: welche Objekte ein Diagramm zeigt, sein
Text und seine Unterdiagramme.

```
<Diagramm: string>:                          # Name ist zugleich Titel im Baum
  beschreibung: string, optional             # leichtes Markdown
  objekte: list[string], optional            # Objektnamen wie im Modell
  Details: object, optional                  # Unterdiagramme
    <Diagramm: string>: object               # rekursiv gleich aufgebaut
```

- Jeder Knoten ist ein Diagramm mit `beschreibung` (optional), `objekte` (Liste
  von Objektnamen aus dem Modell) und optional `Details` (untergeordnete
  Diagramme). Der Name des Knotens ist zugleich sein Titel im Baum.
- Alternativ gelesen werden `objects`, `tabellen` und `tables` statt `objekte`, `text` oder
  `description` statt `beschreibung` sowie `details`/`kinder` statt `Details`.
- Objektnamen, die es im Modell nicht gibt, werden übergangen und gemeldet.
- Die Datei lässt sich vollständig **in der App** bearbeiten (Kapitel 11) und
  über „Speichern" wieder ausgeben. Beschreibungen stehen in der Ausgabe als
  Block (`beschreibung: |`); was sich so nicht verlustfrei schreiben lässt,
  steht maskiert in Anführungszeichen.
- Im Projektordner heißt sie `Name_hier.yaml` (Kapitel 14).

## Anhang C — Positionsinformationen (JSON)

Alles, was nicht zum Modell gehört, sondern zu seiner Darstellung. Die Datei
entsteht beim Arbeiten von selbst; sie wird nicht von Hand geschrieben. Sie zu
speichern lohnt, um eine Anordnung aufzuheben oder an andere weiterzugeben —
oder als Sicherung, wenn der Browserspeicher voll ist.

Sie enthält:

| Feld | Inhalt |
| --- | --- |
| `version` | Formatstand der Datei |
| `verfahren` | gewähltes Anordnungsverfahren, Richtung, Beziehungsnamen an/aus |
| `ansichten` | die Lage jedes Kastens (Schlüssel `1`; Einträge `2` und `3` älterer Dateien werden ignoriert) |
| `kantenzuege` | Stützpunkte, Anschlusspunkte und Beschriftungslagen |
| `inhalt` | was in den Kästen steht |
| `elemente` | ob in der Ansicht „Geschäftsobjekte" Quelle, Quelltabelle und Domäne als eigene Elemente stehen (die Diagramme tragen ihre unter `hierarchie` bzw. `quelltabellen`; ältere Dateien mit nur diesem Eintrag geben ihn an die Ansicht „Geschäftsobjekte") |
| `ausgeblendet` | die derzeit nicht gezeigten Objekte |
| `kantenAusgeblendet` | eigens ausgeblendete Beziehungen der Ansicht „Geschäftsobjekte" (`Von›Nach#Nr`); fehlt der Eintrag (ältere Datei), sind alle zu sehen |
| `pflegeAn` | ob „Geschäftsobjekte bearbeiten" eingeschaltet ist |
| `zusatzfelder` | die unter „Zusatzattribute …" zur Pflege gewählten Felder, je `objekt` und `attribut` |
| `schreibweisen` | „Schreibweisen …": `unterscheiden` (Groß/Klein beim Abgleich), `quelle` und `go` je `""`, `klein`, `gross` oder `wort` |
| `uebersichtText` | die Hierarchiebeschreibung |
| `hierarchie` | je Diagramm: Anordnung, Kantenzüge, sichtbare Objekte, ausgeblendete Beziehungen, Text, eigene Elemente |
| `quelltabellen` | Schalter „Quelltabellen verwenden" (`an`) und „… bearbeiten" (`pflegeAn`), die Diagramm-YAML (`uebersichtText`) und je Diagramm Anordnung, Kantenzüge, sichtbare Tabellen, ausgeblendete Beziehungen, Text, eigene Elemente. Fehlt der Eintrag (ältere Datei), gelten die Vorgaben. |

Der HTML-Export („Stand als HTML sichern") trägt dieselben Angaben zusammen mit
dem Modell in einer Datei — für die Weitergabe ist er der bequemere Weg. Er
enthält auch die Quelltabellen-YAML.

Im Projektordner heißt die Datei `Name_pos.json` und enthält `uebersichtText` und
`quelltabellen.uebersichtText` **nicht**, denn diese Texte stehen dort in
`Name_hier.yaml` und `Name_quellhier.yaml` (Kapitel 14).

## Anhang D — Quelltabellen (YAML)

Eine eigene Datei, aufgebaut wie die Geschäftsobjekte (Anhang A) — nur heißt
der Abschnitt `SourceTables`, darunter steht **je Quellsystem ein Abschnitt**
mit seinen Tabellen, und jede Tabelle trägt statt der Liste `source_systems`
ihre Zuordnung zu einem Geschäftsobjekt:

```
SourceTables:                                # auch: Quelltabellen, sourceTables, source_tables
  <Quellsystem: string>:                     # ohne Punkt
    <Tabelle: string>:                       # ohne Punkt; Kennung System.Tabelle
      business_object: string, optional      # auch: Business_Object, Geschäftsobjekt, Geschaeftsobjekt
      Domain: string, optional               # eine Domäne; bei einer Liste gilt die erste
      desc: string, optional
      <Zusatzattribut: string>: string | list[string], optional

      attributes: list[object], optional
        - name: string
          type: string, optional
          nullable: boolean, optional
          primary_key: boolean, optional     # wird Business Key des Geschäftsobjekts
          alternate_key: boolean, optional   # wird AK am Attribut des Geschäftsobjekts
          foreign_key: boolean, optional
          references: string, optional       # System.Tabelle.Spalte
          <Zusatzattribut: string>: string | list[string], optional

      relationships: list[object], optional  # auch über Systeme hinweg
        - to: string                         # System.Tabelle
          name: string, optional
          cardinality: object, optional      # wie bei den Geschäftsobjekten
```

Dieselbe Tabelle kann in mehreren Systemen vorkommen: `Webshop.Bestellung`
und `Roadshow.Bestellung` sind zwei Tabellen.

- `Domain` ist an einer Quelltabelle **ein Wert**. Steht doch eine Liste da,
  gilt die erste Domäne, und die Prüfung meldet „mehrere Domänen an einer
  Quelltabelle"; `leading_domain` wird an Tabellen nicht ausgewertet. Die
  Domänenliste mit führender Domäne gehört ans Geschäftsobjekt: die Übernahme
  hängt die Domäne jeder Tabelle an dessen Liste an.
- Quelltabellen haben **keine Business Keys**: die des Geschäftsobjekts kommen
  aus den Attributen mit `primary_key`. Ein `business_keys` aus älteren Dateien
  wird nicht gelesen und bleibt beim Bearbeiten unverändert stehen.
- Spalten tragen dieselben Schlüsselmarken wie Attribute: `primary_key`,
  `alternate_key`, `foreign_key` zeigen im Kasten `PK`, `AK` bzw. `FK`; PK und
  AK zugleich ist auch hier ein Fehler. Ein Alternativschlüssel wird kein
  Business Key — die Übernahme setzt ihn als `alternate_key` am Attribut.
- Eindeutig ist `System.Tabelle`. Ein Punkt im System- oder Tabellennamen ist
  ein Fehler.
- Verweise werden **voll qualifiziert** geschrieben: `to: System.Tabelle`,
  `references: System.Tabelle.Spalte`. Ein Verweis ohne System wird im eigenen
  System gesucht und als „Verweis ohne Quellsystem" gemeldet.
- Ältere Dateien (bis 2026-10-07) führen die Tabellen direkt unter
  `SourceTables` und das System im Feld `source_system:` (auch
  `Source_System:`). Sie werden weiter gelesen und gepflegt; ein Eintrag gilt
  als solche Tabelle, sobald er Tabellenfelder trägt (`source_system`,
  `business_object`, `attributes`, `business_keys`, `Domain`, `desc`,
  `relationships` oder eine ihrer Schreibweisen: `Source_System`,
  `Business_Object`, `Geschäftsobjekt`, `Geschaeftsobjekt`, `BusinessKeys`,
  `domain`, `beschreibung`, `description`).
- Geprüft wird wie bei den Geschäftsobjekten, dazu: **kein Quellsystem**
  (Hinweis, nur in der älteren Form möglich), **Quellsystem widersprüchlich**
  (Hinweis: `source_system:` passt nicht zum Abschnitt — es gilt der
  Abschnitt) und **ohne Geschäftsobjekt** (Info; in der Prüfung der
  Geschäftsobjekte als Hinweis „Quelltabelle ohne Geschäftsobjekt", solange
  kein Geschäftsobjekt sie unter `Table_Sources` führt). Nennt `business_object` ein
  Objekt, das es nicht gibt, ist das kein Befund: die Übernahme legt es an
  (Kapitel 17).

## Anhang E — Quelltabellen-Diagramme (YAML)

Die eigenen Diagramme des Bereichs Quelltabellen, aufgebaut wie die
Hierarchiebeschreibung (Anhang B); die Liste heißt `tabellen` (`tables`,
`objekte` und `objects` werden auch gelesen) und nennt `System.Tabelle`. Die Diagramme der Quellsysteme
stehen **nicht** darin, sie entstehen aus den Tabellen.

```
<Diagramm: string>:
  beschreibung: string, optional             # leichtes Markdown
  tabellen: list[string], optional           # System.Tabelle
  Details: object, optional                  # Unterdiagramme
    <Diagramm: string>: object               # rekursiv gleich aufgebaut
```

Ein Name ohne System (ältere Dateien) gilt, wenn genau eine Tabelle so heißt;
gibt es ihn in mehreren Systemen, wird er gemeldet und nicht gezeigt.
Anordnungen, die vor dem 2026-10-08 in diesen Diagrammen gelegt wurden, hängen
an den alten Kennungen und werden neu gelegt.

Im Projektordner heißt die Datei `Name_quellhier.yaml` (Kapitel 14).
