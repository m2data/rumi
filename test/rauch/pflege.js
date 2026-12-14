/* Rauchtest: Geschäftsobjekte und Beziehungen pflegen — Formular im Reiter
   „Details", Text-Chirurgie am Modell-YAML (nur geänderte Stellen), Umbenennen
   samt Verweisen und Kennungen, Anlegen, Löschen, Rückgängig. */
const {bootApp, makeT} = require('./start');

(async ()=>{
const {S, api, win, document, dispatch} = await bootApp();
const {t, finish} = makeT();

// Der Start steht in der Hierarchie (oberste Stufe); dieses Thema prüft die
// Komplettansicht und stellt sie darum ausdrücklich her.
api.setMode('komplett');

const detail = ()=> document.getElementById('detailBody');
const $ = id => document.getElementById(id);
const formularOeffnen = id => {
  api.setSelection([id]);
  const b = detail().querySelector('[data-edit]');
  if(b) dispatch(b, 'click', {});
  return !!$('pfName');
};

console.log('== Nur geänderte Stellen: Kommentare und Formatierung bleiben ==');
{
  const text = [
    'BusinessObjects:',
    '  A:',
    '    # gehört zum Vertrieb',
    '    Domain: Alt',
    '    source_systems:',
    '    - Q1          # Hauptquelle',
    '    - Q2',
    '    attributes:',
    '    - name: AID',
    '      type: bigint',
    '      primary_key: true',
    '    relationships:',
    '    - to: B',
    '      name: hat',
    '      cardinality:',
    '        from: exactly_one',
    '        to: zero_or_many',
    '  B:',
    '    Domain: Alt',
    ''
  ].join('\n');
  const alt = {name:'A', domain:'Alt', desc:null, keys:[], sources:['Q1','Q2'],
    attrs:[{name:'AID', type:'bigint', nullable:false, pk:true, fk:false, ref:null}],
    rels:[{to:'B', name:'hat', from:'exactly_one', toCard:'zero_or_many'}]};
  const entwurf = (aenderung)=> Object.assign({
    name:'A', domain:'Alt', desc:'', keys:[], sources:alt.sources.slice(),
    attrs: alt.attrs.map(a => Object.assign({}, a, {_alt:a})),
    rels:  alt.rels.map(r => Object.assign({}, r, {_alt:r}))
  }, aenderung || {});

  const nurDomain = api.goObjektAendern(text, 'A', entwurf({domain:'Neu'}), alt);
  t('der Kommentar über dem Feld bleibt stehen', /# gehört zum Vertrieb/.test(nurDomain), nurDomain);
  t('der Kommentar am Listeneintrag bleibt stehen', /- Q1 +# Hauptquelle/.test(nurDomain));
  t('geändert wird nur die eine Zeile', /Domain: Neu/.test(nurDomain)
    && (nurDomain.match(/Domain: Alt/g) || []).length === 1);
  t('unberührte Attribute stehen Zeichen für Zeichen wie zuvor',
    nurDomain.includes('    - name: AID\n      type: bigint\n      primary_key: true'));
  t('die unberührte Beziehung bleibt samt Kardinalität',
    nurDomain.includes('    - to: B\n      name: hat\n      cardinality:\n        from: exactly_one\n        to: zero_or_many'));

  const andereKard = api.goObjektAendern(text, 'A',
    entwurf({rels:[{to:'B', name:'hat', from:'exactly_one', toCard:'one_or_many', _alt:alt.rels[0]}]}), alt);
  t('eine geänderte Kardinalität wird neu geschrieben',
    /to: one_or_many/.test(andereKard) && !/zero_or_many/.test(andereKard), andereKard);
  t('das Ziel der Beziehung bleibt dasselbe', /- to: B/.test(andereKard));

  const neuesAttr = api.goObjektAendern(text, 'A', entwurf({attrs:[
    Object.assign({}, alt.attrs[0], {_alt:alt.attrs[0]}),
    {name:'BID', type:'int', nullable:false, pk:false, fk:true, ref:'B.BID', _alt:null}]}), alt);
  t('ein neues Attribut kommt mit Typ, FK und Verweis dazu',
    neuesAttr.includes('    - name: BID\n      type: int\n      foreign_key: true\n      references: B.BID'), neuesAttr);

  const neuerAK = api.goObjektAendern(text, 'A', entwurf({attrs:[
    Object.assign({}, alt.attrs[0], {_alt:alt.attrs[0]}),
    {name:'Nr', type:'int', nullable:false, pk:false, ak:true, fk:true, ref:'B.Nr', _alt:null}]}), alt);
  t('ein neues Attribut kommt mit AK vor FK dazu',
    neuerAK.includes('    - name: Nr\n      type: int\n      alternate_key: true\n      foreign_key: true\n'), neuerAK);

  const nurAK = api.goObjektAendern(text, 'A', entwurf({attrs:[
    Object.assign({}, alt.attrs[0], {ak:true, _alt:alt.attrs[0]})]}), alt);
  t('nur AK angehakt: das Attribut wird neu geschrieben',
    nurAK.includes('      primary_key: true\n      alternate_key: true\n'), nurAK);

  const wenigerQuellen = api.goObjektAendern(text, 'A', entwurf({sources:['Q2']}), alt);
  t('eine entfernte Quelle ist raus, die andere unverändert',
    !/Q1/.test(wenigerQuellen) && /- Q2/.test(wenigerQuellen), wenigerQuellen);

  const ohneRels = api.goObjektAendern(text, 'A', entwurf({rels:[]}), alt);
  t('die letzte Beziehung entfernt auch das leere Feld',
    !/relationships/.test(ohneRels) && !/- to: B/.test(ohneRels), ohneRels);

  const mitDesc = api.goObjektAendern(text, 'A', entwurf({desc:'Erste Zeile\nZweite Zeile'}), alt);
  t('ein noch fehlendes Feld wird ergänzt, als Block mit sichtbaren Zeilenumbrüchen',
    mitDesc.includes('    desc: |\n      Erste Zeile\n      Zweite Zeile\n'), mitDesc);
}

console.log('== Ein Listenfeld, das schon einen Wert hinter dem Doppelpunkt trägt ==');
{
  /* „source_systems: []" steht so in echten Modelldateien (models/verquer_bo.yaml).
     Die Zeile trägt bereits einen Wert und taugt darum nicht als Kopf einer
     Blockliste: Einträge darunter ergäben kein YAML mehr, und die gepflegte
     Quelle wäre beim nächsten Lesen still verschwunden. */
  const text = [
    'BusinessObjects:',
    '  A:',
    '    Domain: Haushalt',
    '    source_systems: []',
    '    attributes:',
    '    - name: AID',
    ''
  ].join('\n');
  const alt = {name:'A', domain:'Haushalt', desc:null, keys:[], sources:[],
    attrs:[{name:'AID', type:null, nullable:false, pk:false, fk:false, ref:null}], rels:[]};
  const entwurf = {name:'A', domain:'Haushalt', desc:'', keys:[], sources:['Q9'],
    attrs: alt.attrs.map(a => Object.assign({}, a, {type:'', ref:'', _alt:a})), rels:[]};

  const mitQuelle = api.goObjektAendern(text, 'A', entwurf, alt);
  t('die leere Inline-Liste wird zur Kopfzeile einer Blockliste',
    /\n {4}source_systems:\n {4}- Q9\n/.test(mitQuelle) && !/source_systems: \[\]/.test(mitQuelle), mitQuelle);
  t('das unberührte Attribut steht unverändert dahinter',
    /\n {4}attributes:\n {4}- name: AID\n/.test(mitQuelle), mitQuelle);

  // Auch eine gefüllte Inline-Liste zerfiele sonst in Kopfzeile plus Einträge.
  const inline = api.goObjektAendern(text.replace('source_systems: []', 'source_systems: [Q1]'), 'A',
    Object.assign({}, entwurf, {sources:['Q1','Q9']}),
    Object.assign({}, alt, {sources:['Q1']}));
  t('eine gefüllte Inline-Liste wird gleichfalls zur Blockliste',
    /\n {4}source_systems:\n {4}- Q1\n {4}- Q9\n/.test(inline) && !/\[Q1\]/.test(inline), inline);

  // Gegenprobe: eine wertlose Kopfzeile bleibt Zeichen für Zeichen stehen.
  const wertlos = api.goObjektAendern(
    text.replace('    source_systems: []', '    source_systems:      # noch offen'), 'A', entwurf, alt);
  t('eine wertlose Kopfzeile bleibt samt Kommentar unangetastet',
    /\n {4}source_systems: {6}# noch offen\n {4}- Q9\n/.test(wertlos), wertlos);
}

console.log('== Leerzeilen trennen und rutschen nicht mitten hinein ==');
{
  /* Eine Leerzeile am Ende eines Eintrags oder Blocks trennt vom Folgenden.
     Die Zerleger schlagen sie dem letzten Eintrag bzw. dem letzten Feld zu —
     käme sie mit zurück, rutschte sie mitten in die Liste, sobald darunter
     etwas dazukommt. */
  const alt = {name:'A', domain:'D', desc:null, keys:[], sources:['Q1'], attrs:[], rels:[]};
  const entwurf = (s)=> ({name:'A', domain:'D', desc:'', keys:[], sources:s, attrs:[], rels:[]});

  const inListe = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','    source_systems:','    - Q1',''].join('\n'),
    'A', entwurf(['Q1','Q2']), alt);
  t('in der Liste steht die Leerzeile hinter dem neuen Eintrag',
    /\n {4}- Q1\n {4}- Q2\n$/.test(inListe), inListe);

  const vorFeld = api.goObjektAendern(
    ['BusinessObjects:','  A:','    source_systems:','    - Q1','','    attributes:','    - name: X',''].join('\n'),
    'A', Object.assign(entwurf(['Q1','Q2']),
      {attrs:[{name:'X', type:'', nullable:false, pk:false, fk:false, ref:'',
               _alt:{name:'X', type:null, nullable:false, pk:false, fk:false, ref:null}}]}),
    Object.assign({}, alt, {attrs:[{name:'X', type:null, nullable:false, pk:false, fk:false, ref:null}]}));
  t('die Leerzeile trennt weiter vom nächsten Feld',
    /\n {4}- Q1\n {4}- Q2\n\n {4}attributes:\n/.test(vorFeld), vorFeld);

  const imBlock = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D',''].join('\n'),
    'A', entwurf(['Q1']), Object.assign({}, alt, {sources:[]}));
  t('im Block steht die Leerzeile hinter dem ergänzten Feld',
    /\n {4}Domain: D\n {4}source_systems:\n {4}- Q1\n$/.test(imBlock), imBlock);

  const zweiObjekte = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','','  B:','    Domain: D',''].join('\n'),
    'A', entwurf(['Q1']), Object.assign({}, alt, {sources:[]}));
  t('die Leerzeile bleibt zwischen den beiden Objekten',
    /\n {4}- Q1\n\n {2}B:\n/.test(zweiObjekte), zweiObjekte);

  // Gegenproben: ohne Zuwachs bleibt alles, wo es ist.
  const unberuehrt = ['BusinessObjects:','  A:','    Domain: D','    source_systems:','    - Q1',''].join('\n');
  t('ohne neuen Eintrag ist der Text Zeichen für Zeichen der alte',
    api.goObjektAendern(unberuehrt, 'A', entwurf(['Q1']), alt) === unberuehrt,
    JSON.stringify(api.goObjektAendern(unberuehrt, 'A', entwurf(['Q1']), alt)));

  const gruppiert = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','    source_systems:','    - Q1','','    - Q2',''].join('\n'),
    'A', entwurf(['Q1','Q2','Q3']), Object.assign({}, alt, {sources:['Q1','Q2']}));
  t('eine Leerzeile zwischen zwei Einträgen bleibt liegen',
    /\n {4}- Q1\n\n {4}- Q2\n {4}- Q3\n$/.test(gruppiert), gruppiert);

  const mitKomm = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','    source_systems:','    - Q1','    # Ende',''].join('\n'),
    'A', entwurf(['Q1','Q2']), alt);
  t('ein Kommentar am Ende bleibt, wo er steht',
    /\n {4}- Q1\n {4}# Ende\n {4}- Q2\n$/.test(mitKomm), mitKomm);

  /* Ein Blockskalar als letztes Feld: die Leerzeile dahinter wandert vor das
     ergänzte Feld, der Blockskalar selbst bleibt Zeichen für Zeichen stehen.
     Für den Wert ist das folgenlos — der Leser wirft Leerzeilen am Blockende
     ohnehin weg (expandBlockScalars). */
  const blockText = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','    desc: |','      Zeile eins',
     '      Zeile zwei',''].join('\n'),
    'A', Object.assign(entwurf(['Q1']), {desc:'Zeile eins\nZeile zwei'}),
    Object.assign({}, alt, {sources:[], desc:'Zeile eins\nZeile zwei'}));
  t('ein Blockskalar bleibt unangetastet',
    blockText.includes('    desc: |\n      Zeile eins\n      Zeile zwei\n'), blockText);

  /* Zwischen Kopfzeile und erstem Eintrag: so steht es in models/sap-finanz.yaml.
     Diese Zeilen gehören zu keinem Eintrag und verschwanden beim Neuschreiben. */
  const nachKopf = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','    source_systems:','','    - Q1',''].join('\n'),
    'A', entwurf(['Q1','Q2']), alt);
  t('eine Leerzeile hinter der Kopfzeile bleibt dort',
    /\n {4}source_systems:\n\n {4}- Q1\n {4}- Q2\n$/.test(nachKopf), nachKopf);

  const kommKopf = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','    source_systems:','    # alle Altsysteme','    - Q1',''].join('\n'),
    'A', entwurf(['Q1','Q2']), alt);
  t('ein Kommentar hinter der Kopfzeile bleibt dort',
    /\n {4}source_systems:\n {4}# alle Altsysteme\n {4}- Q1\n {4}- Q2\n$/.test(kommKopf), kommKopf);

  const leerListe = api.goObjektAendern(
    ['BusinessObjects:','  A:','    Domain: D','    source_systems:','','  B:','    Domain: D',''].join('\n'),
    'A', entwurf(['Q1']), Object.assign({}, alt, {sources:[]}));
  t('ohne Eintrag trennt die Leerzeile weiter nach unten',
    /\n {4}source_systems:\n {4}- Q1\n\n {2}B:\n/.test(leerListe), leerListe);
  t('und das ergänzte Feld steht davor, nicht hinter der Lücke',
    /\n {6}Zeile zwei\n {4}source_systems:\n {4}- Q1\n$/.test(blockText), blockText);
}

console.log('== Umbenennen zieht jeden Verweis mit ==');
{
  // Das Objekt heißt wie ein Kardinalitätswert: „to: many" unter „cardinality:"
  // darf dabei NICHT mitwandern — dort steht dasselbe Wort für etwas anderes.
  const text = [
    'BusinessObjects:',
    '  many:',
    '    Domain: D',
    '  C:',
    '    attributes:',
    '    - name: X',
    '      references: many.X',
    '    relationships:',
    '    - to: many',
    '      cardinality:',
    '        to: many',
    ''
  ].join('\n');
  const neu = api.goUmbenennen(text, 'many', 'Menge');
  t('die Kopfzeile trägt den neuen Namen', /^ {2}Menge:/m.test(neu), neu);
  t('das Ziel der fremden Beziehung wandert mit', /- to: Menge/.test(neu));
  t('der Verweis im Attribut wandert mit', /references: Menge\.X/.test(neu));
  t('die Kardinalität bleibt unangetastet', /\n {8}to: many/.test(neu), neu);

  // Form B: das Ziel steht unter dem Namen, eine Ebene tiefer
  const formB = api.goUmbenennen([
    'BusinessObjects:', '  many:', '    Domain: D', '  C:', '    relationships:',
    '    - hat:', '        to: many', '        cardinality:', '          to: many', ''].join('\n'), 'many', 'Menge');
  t('Form B: das Ziel wandert mit, die Kardinalität nicht',
    /- hat:\n {8}to: Menge\n {8}cardinality:\n {10}to: many/.test(formB), formB);
}

console.log('== Beziehungen behalten ihre Schreibweise ==');
{
  // Der Leser versteht label/bezeichnung/rolle, kardinalitaet und die Formen
  // B–D. Was der Nutzer nicht anfasst, bleibt Zeichen für Zeichen stehen.
  const rels = [
    '    - to: B', '      label: kauft',
    '    - to: B', '      rolle: liefert', '      kardinalitaet:', '        from: exactly_one', '        to: zero_or_many',
    '    - storniert:', '        to: B'];
  const text = ['BusinessObjects:', '  A:', '    Domain: Alt', '    relationships:', ...rels,
    '  B:', '    Domain: Alt', ''].join('\n');
  const o = api.buildModel(text).objects.A;
  const e = aend => Object.assign({name:'A', domain:'Alt', domains:['Alt'], desc:'', keys:[], sources:[], attrs:[], extra:{},
    rels: o.rels.map(r => Object.assign({}, r, {_alt:r}))}, aend || {});
  const nurDomain = api.goObjektAendern(text, 'A', e({domain:'Neu', domains:['Neu']}), o);
  t('eine reine Domain-Änderung lässt alle Beziehungen wörtlich stehen',
    nurDomain.includes(['    relationships:', ...rels].join('\n')), nurDomain);

  const geaendert = o.rels.map(r => Object.assign({}, r, {_alt:r}));
  geaendert[0] = Object.assign({}, geaendert[0], {toCard:'exactly_one'});
  const eineAnders = api.goObjektAendern(text, 'A', e({rels:geaendert}), o);
  t('ist eine Beziehung geändert, bleiben die anderen wörtlich',
    eineAnders.includes(rels.slice(2).join('\n')) && !/label: kauft/.test(eineAnders), eineAnders);
  t('die geänderte steht in der Grundform',
    eineAnders.includes('    - to: B\n      name: kauft\n      cardinality:\n        to: exactly_one'), eineAnders);

  const textD = ['BusinessObjects:', '  A:', '    Domain: Alt', '    relationships:',
    '      kauft:', '        to: B', '  B:', '    Domain: Alt', ''].join('\n');
  const oD = api.buildModel(textD).objects.A;
  const nurDomainD = api.goObjektAendern(textD, 'A', Object.assign(e({domain:'Neu', domains:['Neu']}),
    {rels: oD.rels.map(r => Object.assign({}, r, {_alt:r}))}), oD);
  t('Form D bleibt ebenso stehen', nurDomainD.includes('    relationships:\n      kauft:\n        to: B\n'), nurDomainD);
}

console.log('== Löschen nimmt die eingehenden Beziehungen mit ==');
{
  const text = [
    'BusinessObjects:',
    '  A:',
    '    relationships:',
    '    - to: B',
    '      name: hat',
    '    - to: C',
    '  B:',
    '    Domain: D',
    '  C:',
    '    Domain: D',
    ''
  ].join('\n');
  const neu = api.goObjektLoeschen(text, 'B');
  t('der Block ist weg', !/^ {2}B:/m.test(neu), neu);
  t('die Beziehung darauf ist weg', !/- to: B/.test(neu));
  t('die andere Beziehung bleibt', /- to: C/.test(neu));

  const leer = api.goObjektLoeschen(api.goObjektLoeschen(text, 'B'), 'C');
  t('fällt die letzte Beziehung weg, verschwindet auch das leere Feld',
    !/relationships/.test(leer), leer);
}

console.log('== Umbenennen und Löschen erreichen relationships als Abbildung ==');
{
  // Form D: der Name ist der Schlüssel, das Ziel steht darunter
  const kennt = '      kennt:\n        to: X\n';
  const text = ['BusinessObjects:', '  many:', '    Domain: D', '  X:', '    Domain: D',
    '  C:', '    Domain: D', '    relationships:',
    '      hat:', '        to: many', '        cardinality:', '          to: many',
    '      kennt:', '        to: X', ''].join('\n');
  const umb = api.goUmbenennen(text, 'many', 'Menge');
  t('Form D: das Ziel wandert mit, die Kardinalität nicht',
    umb.includes('      hat:\n        to: Menge\n        cardinality:\n          to: many\n'), umb);
  t('Form D: die andere Beziehung bleibt wörtlich', umb.includes(kennt), umb);
  t('Form D: das Modell liest das neue Ziel',
    (api.buildModel(umb).objects.C.rels.find(r => r.name === 'hat') || {}).to === 'Menge', umb);

  const weg = api.goObjektLoeschen(text, 'many');
  t('Form D: die Beziehung auf das gelöschte Objekt ist weg', !/hat:/.test(weg) && weg.includes(kennt), weg);
  const leer = api.goObjektLoeschen(weg, 'X');
  t('Form D: fällt die letzte weg, verschwindet das Feld', !/relationships/.test(leer), leer);
}

console.log('== Anlegen hängt einen leeren Block in derselben Einrückung an ==');
{
  const neu = api.goObjektAnlegen('BusinessObjects:\n  A:\n    Domain: D\n', 'Neuling');
  t('der neue Block steht unter BusinessObjects', /^ {2}Neuling:$/m.test(neu), neu);
  t('das Vorhandene bleibt unberührt', /^ {2}A:\n {4}Domain: D$/m.test(neu));
}

console.log('== Namen wirken auch in der Hierarchiebeschreibung ==');
{
  const txt = 'Übersicht:\n  objekte:\n    - Kunde\n    - Bestellung\n  Details:\n    Kunde:\n      objekte:\n        - Kunde\n';
  const um = api.uebersichtObjekt(txt, 'Kunde', 'Klient');
  t('jeder Listeneintrag wird umbenannt', (um.match(/- Klient/g) || []).length === 2, um);
  t('der gleichnamige Diagrammname bleibt stehen', /\n {4}Kunde:/.test(um));
  const weg = api.uebersichtObjekt(txt, 'Kunde', null);
  t('Löschen nimmt die Einträge aus den Diagrammen', !/- Kunde/.test(weg) && /- Bestellung/.test(weg), weg);
}

console.log('== Einstellung: Bearbeiten ist zunächst aus ==');
{
  t('die Vorgabe ist „aus"', S.pflegeAn === false);
  api.setSelection(['o:Bestellung']);
  t('die Details zeigen keinen „Bearbeiten"-Knopf', !detail().querySelector('[data-edit]'));
  t('„＋ Objekt" ist ausgeblendet', $('objNew').hidden === true);
  t('auch über die Schnittstelle geht nichts', (api.pflegeObjektNeu('Heimlich'), !S.model.objects.Heimlich));

  dispatch($('btnEinst'), 'click', {});
  t('der Knopf in der Kopfzeile öffnet das Menü', $('einstMenu').classList.contains('open'));
  t('der Haken steht auf dem gemerkten Stand', $('optPflege').getAttribute('aria-checked') === 'false');
  dispatch($('optPflege'), 'click', {});
  t('der Menüpunkt schaltet die Pflege ein', S.pflegeAn === true);
  t('und setzt den Haken', $('optPflege').getAttribute('aria-checked') === 'true');
  t('„＋ Objekt" ist jetzt da', $('objNew').hidden === false);
  t('die Details zeigen „Bearbeiten"', !!detail().querySelector('[data-edit]'));
  dispatch($('btnEinst'), 'click', {});
  t('ein zweiter Klick auf den Knopf schließt das Menü', !$('einstMenu').classList.contains('open'));

  // Strg+Z nimmt auch Einstellungen zurück, Strg+Y bringt sie wieder.
  api.undo();
  t('Rückgängig schaltet die Pflege wieder ab', S.pflegeAn === false);
  t('und nimmt den „Bearbeiten"-Knopf mit', !detail().querySelector('[data-edit]'));
  api.redo();
  t('Wiederherstellen schaltet sie wieder ein', S.pflegeAn === true);
}

console.log('== Ausschalten schließt ein offenes Formular ==');
{
  formularOeffnen('o:Bestellung');
  dispatch($('btnEinst'), 'click', {});
  dispatch($('optPflege'), 'click', {});
  t('das Formular ist zu', !$('pfName'));
  t('und der „Bearbeiten"-Knopf verschwunden', !detail().querySelector('[data-edit]'));
  dispatch($('optPflege'), 'click', {});
  dispatch($('btnEinst'), 'click', {});
  t('wieder eingeschaltet steht die Pflege bereit', !!detail().querySelector('[data-edit]'));
}

console.log('== Bedienweg: wählen, „Bearbeiten", ändern, speichern ==');
{
  t('die Details bieten „Bearbeiten" an', formularOeffnen('o:Bestellung'));
  t('der Name ist vorbelegt', $('pfName').value === 'Bestellung', $('pfName').value);
  t('die Attribute stehen als Zeilen im Formular',
    detail().querySelectorAll('.pfa-name').length === S.model.objects.Bestellung.attrs.length);
  $('pfDomain').value = 'Vertrieb';
  $('pfKeys').value = 'BestellungID, Auftragsnummer';
  dispatch($('pfSave'), 'click', {});
  t('das Formular ist wieder zu', !$('pfName'));
  t('die Domain steht im Modell', S.model.objects.Bestellung.domain === 'Vertrieb');
  t('der zweite Business Key ist dazugekommen',
    S.model.objects.Bestellung.keys.join(',') === 'BestellungID,Auftragsnummer',
    S.model.objects.Bestellung.keys.join(','));
  t('der Modelltext trägt beides', /Domain: Vertrieb/.test(S.yamlText) && /- Auftragsnummer/.test(S.yamlText));
  t('die Beschreibung blieb unangetastet', S.model.objects.Bestellung.desc.startsWith('Repräsentiert einen Kundenauftrag'));
  t('der Kasten im Diagramm zeigt den neuen Stand',
    S.graph.byId.get('o:Bestellung').ref.domain === 'Vertrieb');
}

console.log('== Bedienweg: Attribut und Beziehung über die Knöpfe ==');
{
  formularOeffnen('o:Produkt');
  const vorher = S.model.objects.Produkt.attrs.length;
  dispatch(detail().querySelector('[data-neu="attr"]'), 'click', {});
  const namen = detail().querySelectorAll('.pfa-name');
  t('„＋ Attribut" hängt eine leere Zeile an', namen.length === vorher + 1, namen.length + '');
  namen[vorher].value = 'Testattribut';
  detail().querySelectorAll('.pfa-type')[vorher].value = 'text';
  detail().querySelectorAll('.pfa-null')[vorher].checked = true;
  dispatch(detail().querySelector('[data-neu="rel"]'), 'click', {});
  const ziele = detail().querySelectorAll('.pfb-to');
  ziele[ziele.length-1].value = 'Kunde';
  detail().querySelectorAll('.pfb-name')[ziele.length-1].value = 'Probebeziehung';
  detail().querySelectorAll('.pfb-toc')[ziele.length-1].value = 'zero_or_many';
  dispatch($('pfSave'), 'click', {});

  const a = S.model.objects.Produkt.attrs.find(x => x.name === 'Testattribut');
  t('das Attribut steht mit Typ und nullable im Modell', !!a && a.type === 'text' && a.nullable === true,
    JSON.stringify(a));
  const r = S.model.objects.Produkt.rels.find(x => x.name === 'Probebeziehung');
  t('die Beziehung steht mit Ziel und Kardinalität im Modell',
    !!r && r.to === 'Kunde' && r.toCard === 'zero_or_many', JSON.stringify(r));
  t('sie ist als Kante gezeichnet',
    S.graph.edges.some(e => e.from === 'o:Produkt' && e.to === 'o:Kunde' && e.label === 'Probebeziehung'));

  // und wieder heraus
  formularOeffnen('o:Produkt');
  const idx = S.model.objects.Produkt.attrs.findIndex(x => x.name === 'Testattribut');
  const ri = S.model.objects.Produkt.rels.findIndex(x => x.name === 'Probebeziehung');
  dispatch(detail().querySelectorAll('[data-weg="attr"]')[idx], 'click', {});
  dispatch(detail().querySelectorAll('[data-weg="rel"]')[ri], 'click', {});
  dispatch($('pfSave'), 'click', {});
  t('das Attribut ist wieder weg', !S.model.objects.Produkt.attrs.some(x => x.name === 'Testattribut'));
  t('die Beziehung ist wieder weg', !S.model.objects.Produkt.rels.some(x => x.name === 'Probebeziehung'));
  t('die übrigen Attribute sind vollzählig geblieben', S.model.objects.Produkt.attrs.length === vorher,
    S.model.objects.Produkt.attrs.length + ' statt ' + vorher);
}

console.log('== Ein neues Objekt wirft keinen Kantenzug weg ==');
{
  const kante = S.graph.edges.find(e => e.kind === 'rel' && e.from !== e.to);
  kante.bends = [{x:11, y:12}];
  const schluessel = api.edgeKey(kante);
  api.persist();
  const gelegt = Object.assign({}, S.saved[S.view]);

  api.pflegeObjektNeu('Neuling');
  t('das Objekt steht im Modell', !!S.model.objects.Neuling);
  t('das Formular dazu ist gleich offen', !!$('pfName') && $('pfName').value === 'Neuling');
  const wieder = S.graph.edges.find(e => api.edgeKey(e) === schluessel);
  t('der Kantenzug des anderen Objekts steht noch',
    !!wieder && !!wieder.bends && wieder.bends.length === 1, JSON.stringify(wieder && wieder.bends));
  t('die bisherige Anordnung liegt unverändert',
    Object.keys(gelegt).every(id => S.saved[S.view][id]
      && S.saved[S.view][id].x === gelegt[id].x && S.saved[S.view][id].y === gelegt[id].y));
  const n = S.graph.byId.get('o:Neuling');
  t('der neue Kasten liegt unter den vorhandenen',
    !!n && n.y >= Math.max(...Object.keys(gelegt).map(id => gelegt[id].y)), n && n.y + '');
}

console.log('== Umbenennen behält Anordnung und Kantenzug ==');
{
  const alt = 'o:Kategorie', neu = 'o:Warengruppe';
  const kante = S.graph.edges.find(e => (e.from === alt || e.to === alt) && e.from !== e.to);
  kante.bends = [{x:21, y:22}];
  api.persist();
  const pos = Object.assign({}, S.saved[S.view][alt]);

  formularOeffnen(alt);
  $('pfName').value = 'Warengruppe';
  dispatch($('pfSave'), 'click', {});

  t('das Objekt heißt jetzt anders', !!S.model.objects.Warengruppe && !S.model.objects.Kategorie);
  t('kein Verweis zeigt mehr auf den alten Namen',
    Object.values(S.model.objects).every(o => o.rels.every(r => r.to !== 'Kategorie')
      && o.attrs.every(a => !a.ref || a.ref.split('.')[0] !== 'Kategorie')));
  t('die Prüfung meldet kein unbekanntes Ziel',
    !S.model.messages.some(m => m.group === 'Ziel unbekannt'),
    (S.model.messages.find(m => m.group === 'Ziel unbekannt') || {}).title);
  t('die Anordnung wandert auf die neue Kennung mit',
    S.saved[S.view][neu] && S.saved[S.view][neu].x === pos.x && S.saved[S.view][neu].y === pos.y,
    JSON.stringify(S.saved[S.view][neu]) + ' statt ' + JSON.stringify(pos));
  const wieder = S.graph.edges.find(e => (e.from === neu || e.to === neu) && e.bends && e.bends.length);
  t('der Kantenzug hängt am umbenannten Objekt',
    !!wieder && wieder.bends[0].x === 21, JSON.stringify(wieder && wieder.bends));
  t('das umbenannte Objekt ist ausgewählt', S.selected === neu, S.selected);
}

console.log('== Löschen über den Bedienweg ==');
{
  const ziel = 'Warengruppe';
  const rein = Object.values(S.model.objects)
    .reduce((s,o)=> s + o.rels.filter(r => r.to === ziel).length, 0);
  api.pflegeObjektWeg(ziel);
  t('das Objekt ist aus dem Modell', !S.model.objects[ziel]);
  t('es hatte eingehende Beziehungen, keine ist geblieben',
    rein > 0 && Object.values(S.model.objects).every(o => o.rels.every(r => r.to !== ziel)), rein + ' eingehende');
  t('es steht auch nicht mehr im Diagramm', !S.graph.byId.get('o:' + ziel));
  t('die Objektliste zeigt den neuen Stand',
    document.getElementById('objectList').querySelectorAll('button[data-id]').length === S.graph.nodes.length);
}

console.log('== Das letzte Objekt löschen ==');
{
  const vorher = S.yamlText, anzahl = Object.keys(S.model.objects).length;
  let fehler = null;
  try{ Object.keys(S.model.objects).forEach(n => api.pflegeObjektWeg(n)); }catch(e){ fehler = e.message; }
  t('kein Fehler, auch beim letzten', !fehler, fehler);
  t('das Modell ist leer und passt zum Text', !Object.keys(S.model.objects).length
    && /BusinessObjects:\s*$/.test(S.yamlText), S.yamlText.slice(-80));
  t('das Diagramm ist leer', !S.graph.nodes.length);
  for(let k = 0; k < anzahl; k++) api.undo();
  t('Strg+Z bringt alles zurück', S.yamlText === vorher && Object.keys(S.model.objects).length === anzahl);
}

console.log('== Bearbeiten ist rückgängig zu machen ==');
{
  const vorher = S.yamlText;
  formularOeffnen('o:Kunde');
  $('pfDomain').value = 'Testdomäne';
  dispatch($('pfSave'), 'click', {});
  t('die Änderung ist da', S.model.objects.Kunde.domain === 'Testdomäne');
  api.undo();
  t('Rückgängig nimmt sie zurück', S.model.objects.Kunde.domain !== 'Testdomäne'
    && S.yamlText === vorher, S.model.objects.Kunde.domain);
  api.redo();
  t('Wiederherstellen bringt sie zurück', S.model.objects.Kunde.domain === 'Testdomäne');
  api.undo();
}

console.log('== Ein offenes Formular blockiert das Sichern ==');
{
  // Das Formular steht nur im DOM: würde still gesichert, fehlten dem Stand
  // genau die Änderungen, wegen derer gespeichert wird.
  formularOeffnen('o:Kunde');
  $('pfDomain').value = 'Ungespeichert';
  let gefragt = false;
  win.showSaveFilePicker = async ()=>{ gefragt = true; throw new Error('darf nicht kommen'); };
  const toastEl = document.getElementById('toast');
  await api.speichernInDatei();
  t('der Dateidialog kommt gar nicht erst', gefragt === false);
  t('stattdessen ein Hinweis auf das offene Formular',
    toastEl.textContent.includes('Bearbeiten-Formular'), toastEl.textContent);
  {
    const zeile = [...toastEl.querySelectorAll('.toast-msg')]
      .find(z => /Bearbeiten-Formular/.test(z.textContent));
    t('der Hinweis bleibt bis zum OK', !!(zeile && zeile.querySelector('.toast-ok')), toastEl.innerHTML);
  }
  dispatch($('pfCancel'), 'click', {});
  await api.speichernInDatei();
  t('nach dem Abbrechen wird gesichert', gefragt === true);
  delete win.showSaveFilePicker;
}

console.log('== Das Formular wehrt sich gegen kaputte Eingaben ==');
{
  formularOeffnen('o:Kunde');
  const text = S.yamlText;
  $('pfName').value = '';
  dispatch($('pfSave'), 'click', {});
  t('ein leerer Name wird abgelehnt', !!$('pfName') && S.yamlText === text);
  $('pfName').value = 'Bestellung';
  dispatch($('pfSave'), 'click', {});
  t('ein schon vergebener Name wird abgelehnt', !!$('pfName') && S.yamlText === text,
    document.getElementById('toast').textContent);
  $('pfName').value = 'Kunde:X';
  dispatch($('pfSave'), 'click', {});
  t('ein Name mit Doppelpunkt wird abgelehnt', !!$('pfName') && S.yamlText === text);
  $('pfName').value = 'Kunde';
  dispatch($('pfCancel'), 'click', {});
  t('„Abbrechen" schließt das Formular ohne Änderung', !$('pfName') && S.yamlText === text);
}

console.log('== Anlegen und Löschen über die Dialoge ==');
{
  /* pflegeNeu()/pflegeLoeschen() fragen über prompt/confirm nach — im Mini-DOM
     stellt die niemand, also hier gesetzt. Die Arbeit dahinter ist oben schon
     geprüft; hier geht es um den Knopf und darum, dass ein Nein nichts tut. */
  global.prompt = ()=> global.__antwort;
  global.confirm = ()=> global.__ja !== false;
  if(!S.pflegeAn) S.pflegeAn = true;

  global.__antwort = 'Testobjekt';
  document.getElementById('objNew').click();
  t('„＋ Objekt" legt das Objekt an', !!S.model.objects.Testobjekt,
    Object.keys(S.model.objects).join(','));
  t('und öffnet gleich sein Formular', S.pflege === 'o:Testobjekt', String(S.pflege));

  global.__antwort = '';
  const vorher = Object.keys(S.model.objects).length;
  document.getElementById('objNew').click();
  t('ein abgebrochener Dialog legt nichts an',
    Object.keys(S.model.objects).length === vorher);

  api.pflegeStart('o:Testobjekt');
  global.__ja = false;
  document.getElementById('pfDelete').click();
  t('ein Nein im Löschdialog lässt das Objekt stehen', !!S.model.objects.Testobjekt);

  global.__ja = true;
  document.getElementById('pfDelete').click();
  t('ein Ja löscht es', !S.model.objects.Testobjekt, Object.keys(S.model.objects).join(','));
}

console.log('== Löschen im Hierarchie-Diagramm behält die Anordnung ==');
{
  /* Regression: der Neuaufbau nach dem Löschen lief über setView(), und dessen
     persist() legte die Lagen der Komplettansicht als Anordnung des gewählten
     Diagramms ab — alle übrigen Kästen sprangen. */
  if(!S.pflegeAn) S.pflegeAn = true;
  global.confirm = ()=> true;
  const [a, b, c] = Object.keys(S.model.objects);
  api.loadUebersicht('Drei:\n  objekte:\n    - ' + a + '\n    - ' + b + '\n    - ' + c + '\n');
  api.setMode('hierarchie');
  api.selectDiagram('Drei');
  const vis = S.graph.nodes.filter(n => !n.hidden && !n.eltern && !n.abgeleitet);
  vis.forEach((n, i)=>{ n.x = 1000 + i * 300; n.y = 2000 + i * 11; });
  api.persist();
  const lage = Object.fromEntries(vis.map(n => [n.id, n.x + '/' + n.y]));
  const kasten = [...document.getElementById('nodes').querySelectorAll('.node')]
    .find(el => el.dataset.id === 'o:' + c);
  dispatch(kasten, 'contextmenu', {clientX:100, clientY:100});
  dispatch(document.getElementById('ctxMenu').querySelector('[data-ctx="delete"]'), 'click', {});
  t('das Objekt ist gelöscht', !S.model.objects[c]);
  const bewegt = [a, b].map(x => S.graph.byId.get('o:' + x))
    .filter(n => !n || lage[n.id] !== n.x + '/' + n.y);
  t('die übrigen Kästen bleiben liegen', !bewegt.length,
    bewegt.map(n => n && (n.id + ' ' + lage[n.id] + ' → ' + n.x + '/' + n.y)).join(', '));
  const merk = S.hierSaved[S.hierSel] || {};
  t('und das Diagramm merkt sich diese Lagen',
    [a, b].every(x => merk['o:' + x] && lage['o:' + x] === merk['o:' + x].x + '/' + merk['o:' + x].y),
    JSON.stringify(merk));
  api.undo();
  api.setMode('komplett'); api.setView();
}

console.log('== Umbenennen zieht den Hierarchie-Ausschnitt mit ==');
{
  /* Die Kennung eines Objekts steckt in seinem Namen (o:Kunde). Beim Umbenennen
     muss sie in jeder Ablage mitwandern — auch in der Liste der Objekte, die ein
     Diagramm zeigt. Sonst fällt das Objekt beim Umbenennen aus dem Diagramm. */
  if(!S.pflegeAn) S.pflegeAn = true;
  const alt = Object.keys(S.model.objects)[0];
  const neu = alt + 'Neu';
  api.loadUebersicht('Thema:\n  objekte:\n    - ' + alt + '\n');
  api.setMode('hierarchie');
  api.selectDiagram('Thema');
  api.addRelated('o:' + alt);          // ein- und ausblenden merkt den Ausschnitt
  t('das Diagramm merkt sich seine Objekte', (S.hierShown['Thema'] || []).includes('o:' + alt),
    JSON.stringify(S.hierShown['Thema']));
  api.setMode('komplett'); api.setView();   // umbenannt wird in der Komplettansicht

  t('das Formular lässt sich öffnen', formularOeffnen('o:' + alt));
  $('pfName').value = neu;
  dispatch($('pfSave'), 'click', {});

  t('das Objekt heißt jetzt anders', !!S.model.objects[neu] && !S.model.objects[alt],
    Object.keys(S.model.objects).join(','));
  t('der Ausschnitt trägt die neue Kennung',
    (S.hierShown['Thema'] || []).includes('o:' + neu)
    && !(S.hierShown['Thema'] || []).includes('o:' + alt),
    JSON.stringify(S.hierShown['Thema']));
  const n = S.graph.byId.get('o:' + neu);
  t('und das Objekt bleibt im Diagramm sichtbar', !!n && n.hidden === false,
    n ? ('hidden=' + n.hidden) : 'nicht im Graphen');
}

console.log('== Bedienweg: erste Quelle bei „source_systems: []" pflegen ==');
{
  /* Derselbe Fall über das Formular: eingetippt, gespeichert — und beim
     nächsten Lesen muss die Quelle im Modell stehen, nicht bloß im Text. */
  api.loadYaml([
    'BusinessObjects:',
    '  Topflappen:',
    '    Domain: Haushalt',
    '    source_systems: []',
    ''
  ].join('\n'), 'inline.yaml');
  api.setMode('komplett'); api.setView();
  if(!S.pflegeAn) S.pflegeAn = true;

  t('das Objekt hat noch keine Quelle', S.model.objects.Topflappen.sources.length === 0);
  t('das Formular lässt sich öffnen', formularOeffnen('o:Topflappen'));
  dispatch($('detailBody').querySelector('[data-neu="src"]'), 'click', {});   // „＋ Quelle"
  $('detailBody').querySelector('.pfq-name[data-i="0"]').value = 'Küchenschrank';
  dispatch($('pfSave'), 'click', {});

  t('die gepflegte Quelle steht im Modell',
    S.model.objects.Topflappen.sources.join(',') === 'Küchenschrank',
    JSON.stringify(S.model.objects.Topflappen.sources));
  t('der Modelltext trägt sie als Listeneintrag',
    /\n {4}source_systems:\n {4}- Küchenschrank\n/.test(S.yamlText), S.yamlText);
  t('die Warnung „keine Quelle" ist weg',
    !(S.model.messages || []).some(m => m.group === 'keine Quelle'),
    (S.model.messages || []).map(m => m.title).join(' | '));
}

console.log('== Bedienweg: Business Keys in einem Feld „BusinessKeys" ==');
{
  /* Steht die Schreibvariante schon in der Datei, wird sie weiterbenutzt —
     ein zweites Feld daneben trüge dieselbe Sache zweimal. */
  api.loadYaml([
    'BusinessObjects:',
    '  Kelle:',
    '    Domain: Haushalt',
    '    BusinessKeys:',
    '    - KelleID',
    '    source_systems:',
    '    - Schublade',
    ''
  ].join('\n'), 'gross.yaml');
  api.setMode('komplett'); api.setView();
  if(!S.pflegeAn) S.pflegeAn = true;

  t('der vorhandene Business Key ist gelesen',
    S.model.objects.Kelle.keys.join(',') === 'KelleID',
    JSON.stringify(S.model.objects.Kelle.keys));
  t('das Formular lässt sich öffnen', formularOeffnen('o:Kelle'));
  t('und hat ihn vorbelegt', $('pfKeys').value === 'KelleID', $('pfKeys').value);

  $('pfKeys').value = 'KelleID, Kellennummer';
  dispatch($('pfSave'), 'click', {});

  t('der zweite Business Key steht im Modell',
    S.model.objects.Kelle.keys.join(',') === 'KelleID,Kellennummer',
    JSON.stringify(S.model.objects.Kelle.keys));
  t('geschrieben wird in das vorhandene Feld',
    /\n {4}BusinessKeys:\n {4}- KelleID\n {4}- Kellennummer\n/.test(S.yamlText), S.yamlText);
  t('und kein zweites Feld daneben', !/business_keys/.test(S.yamlText), S.yamlText);
}

console.log('== Bedienweg: Quellen im alten Feld „sources" ==');
{
  /* „source_systems" hat „sources" abgelöst. Eine ältere Datei wird weiter
     gelesen, und gepflegt wird in das Feld, das dasteht. */
  api.loadYaml([
    'BusinessObjects:',
    '  Sieb:',
    '    Domain: Haushalt',
    '    sources:',
    '    - Schublade',
    ''
  ].join('\n'), 'alt.yaml');
  api.setMode('komplett'); api.setView();
  if(!S.pflegeAn) S.pflegeAn = true;

  t('die vorhandene Quelle ist gelesen', S.model.objects.Sieb.sources.join(',') === 'Schublade',
    JSON.stringify(S.model.objects.Sieb.sources));
  t('das Formular lässt sich öffnen', formularOeffnen('o:Sieb'));
  dispatch($('detailBody').querySelector('[data-neu="src"]'), 'click', {});   // „＋ Quelle"
  $('detailBody').querySelector('.pfq-name[data-i="1"]').value = 'Haken';
  dispatch($('pfSave'), 'click', {});

  t('die zweite Quelle steht im Modell', S.model.objects.Sieb.sources.join(',') === 'Schublade,Haken',
    JSON.stringify(S.model.objects.Sieb.sources));
  t('geschrieben wird in das vorhandene Feld',
    /\n {4}sources:\n {4}- Schublade\n {4}- Haken\n/.test(S.yamlText), S.yamlText);
  t('und kein zweites Feld daneben', !/source_systems/.test(S.yamlText), S.yamlText);
}

console.log('== Bedienweg: Alternativschlüssel (AK) anhaken ==');
{
  api.loadYaml([
    'BusinessObjects:',
    '  Dose:',
    '    Domain: Haushalt',
    '    business_keys:',
    '    - DoseID',
    '    source_systems:',
    '    - Regal',
    '    attributes:',
    '    - name: DoseID',
    '      primary_key: true',
    '    - name: Etikett',
    '      type: text',
    ''
  ].join('\n'), 'dose.yaml');
  api.setMode('komplett'); api.setView();
  if(!S.pflegeAn) S.pflegeAn = true;

  t('das Formular lässt sich öffnen', formularOeffnen('o:Dose'));
  const ak = detail().querySelectorAll('.pfa-ak');
  t('jede Attributzeile hat ein Kästchen „AK"', ak.length === 2, ak.length + '');
  ak[1].checked = true;
  dispatch($('pfSave'), 'click', {});
  t('AK steht im Modell', S.model.objects.Dose.attrs[1].ak === true, JSON.stringify(S.model.objects.Dose.attrs[1]));
  t('und im Modelltext', /- name: Etikett\n {6}type: text\n {6}alternate_key: true\n/.test(S.yamlText), S.yamlText);
  t('die Details zeigen „AK"', /<span class="alt">AK<\/span>/.test(detail().innerHTML), detail().innerHTML);
  t('keine Prüfmeldung dazu', !S.model.messages.some(m => m.group === 'PK und AK zugleich'));

  t('erneut geöffnet', formularOeffnen('o:Dose'));
  t('ist „AK" vorbelegt', detail().querySelectorAll('.pfa-ak')[1].checked === true);
  detail().querySelectorAll('.pfa-pk')[1].checked = true;
  dispatch($('pfSave'), 'click', {});
  t('PK dazu angehakt: die Prüfung meldet einen Fehler',
    S.model.messages.some(m => m.level === 'err' && m.title === 'Dose.Etikett: PK und AK zugleich'),
    S.model.messages.map(m => m.title).join(' | '));
}

/* Entwurf wie im Formular, aber ohne Oberfläche: `extra` sind die
   eingeschalteten Zusatzattribute des Objekts. */
const entwurfAus = (o, aenderung)=> Object.assign({
  name:o.name, domain:o.domain || '', desc:o.desc || '', keys:o.keys.slice(), sources:o.sources.slice(),
  extra:{},
  attrs:o.attrs.map(a => Object.assign({}, a, {extra:Object.assign({}, a.extra), _alt:a})),
  rels:o.rels.map(r => Object.assign({}, r, {_alt:r}))
}, aenderung || {});
const willibald = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'models', 'willibald-attr.yaml'), 'utf8');
const block = (text, name)=>{
  const m = text.match(new RegExp('\\n  ' + name + ':\\n([\\s\\S]*?)(?=\\n  [^\\s]|$)'));
  return m ? m[1] : '';
};
const anzahl = (text, re)=> (text.match(re) || []).length;

console.log('== Lesen/Schreiben: Bestellung und Bestellung_VRS ==');
{
  const vorher = anzahl(willibald, /schema\.org:/g);
  const M = api.buildModel(willibald), o = M.objects.Bestellung;
  t('gelesen: genau die beiden Quellen', JSON.stringify(o.sources) === '["Bestellung","Bestellung_VRS"]',
    JSON.stringify(o.sources));
  t('„schema.org" steht als Zusatzattribut, nicht in den Quellen', o.extra['schema.org'] === ''
    && !o.sources.some(s => /schema/.test(s)), JSON.stringify(o.extra));

  t('unverändert gespeichert bleibt der Text Zeichen für Zeichen gleich',
    api.goObjektAendern(willibald, 'Bestellung', entwurfAus(o), o) === willibald);

  const pruefe = (titel, quellen)=>{
    const text = api.goObjektAendern(willibald, 'Bestellung', entwurfAus(o, {sources:quellen}), o);
    const neu = api.buildModel(text).objects.Bestellung;
    t(titel + ': gelesen wird, was geschrieben wurde', JSON.stringify(neu.sources) === JSON.stringify(quellen),
      JSON.stringify(neu.sources));
    t(titel + ': „schema.org" bleibt', anzahl(text, /schema\.org:/g) === vorher
      && /\n {4}schema\.org:/.test(block(text, 'Bestellung')), block(text, 'Bestellung'));
    t(titel + ': „schema.org" wird kein Quelleneintrag', neu.extra['schema.org'] === '');
    return text;
  };
  pruefe('Bestellung_VRS entfernt', ['Bestellung']);
  pruefe('Bestellung entfernt', ['Bestellung_VRS']);
  const leer = pruefe('beide entfernt', []);
  t('beide entfernt: kein „source_systems" mehr', !/source_systems:/.test(block(leer, 'Bestellung')), block(leer, 'Bestellung'));
  const dazu = pruefe('Bestellung_Neu ergänzt', ['Bestellung', 'Bestellung_VRS', 'Bestellung_Neu']);
  t('die neue Quelle steht vor „schema.org", nicht dahinter',
    /- Bestellung_VRS\n {4}- Bestellung_Neu\n {4}schema\.org:/.test(block(dazu, 'Bestellung')), block(dazu, 'Bestellung'));
}

const sonder = [
  'BusinessObjects:',
  '  A:',
  '    Domain: D',
  '    dq-regel: nie leer',
  '    quelle/system: SAP',
  '    fach_owner: Meier',
  '    schema.org: https://schema.org/Thing',
  '    source_systems:',
  '    - Q1',
  '    attributes:',
  '    - name: AID',
  '      type: int',
  '      schema.org: https://schema.org/identifier',
  '      herkunft:',
  '      - Q1',
  ''
].join('\n');

console.log('== Zusatzattribute: Sonderzeichen in Feldnamen ==');
{
  const M = api.buildModel(sonder), o = M.objects.A;
  t('alle vier Schlüssel sind als Zusatzattribute erkannt',
    [...M.zusatz.objekt.keys()].join(',') === 'dq-regel,quelle/system,fach_owner,schema.org',
    [...M.zusatz.objekt.keys()].join(','));
  t('die Werte sind gelesen', o.extra['quelle/system'] === 'SAP' && o.extra['schema.org'] === 'https://schema.org/Thing',
    JSON.stringify(o.extra));
  t('am Attribut ebenso, auch eine Liste',
    [...M.zusatz.attribut.keys()].join(',') === 'schema.org,herkunft' && JSON.stringify(o.attrs[0].extra.herkunft) === '["Q1"]',
    [...M.zusatz.attribut.keys()].join(','));

  const extra = {'dq-regel':'nie leer', 'quelle/system':'SAP ERP', fach_owner:'Meier', 'schema.org':'https://schema.org/Thing'};
  const text = api.goObjektAendern(sonder, 'A', entwurfAus(o, {extra}), o);
  t('geändert wird genau die eine Zeile', text === sonder.replace('quelle/system: SAP', 'quelle/system: SAP ERP'), text);

  const geleert = api.goObjektAendern(sonder, 'A', entwurfAus(o, {extra:Object.assign({}, extra, {fach_owner:''})}), o);
  t('geleert bleibt der Schlüssel als Platzhalter', /\n {4}fach_owner:\n/.test(geleert), geleert);

  const neu = api.goObjektAendern(sonder, 'A', entwurfAus(o, {extra:{'neu-feld':'x'}}), o);
  t('ein fehlendes Feld kommt ans Blockende', /\n {6}- Q1\n {4}neu-feld: x\n$/.test(neu), neu);
}

console.log('== Zusatzattribute: bleiben beim Neuschreiben eines Attributs ==');
{
  const o = api.buildModel(sonder).objects.A;
  const e = entwurfAus(o);
  e.attrs[0].type = 'bigint';
  const text = api.goObjektAendern(sonder, 'A', e, o);
  t('der Typ ist geändert', /type: bigint/.test(text), text);
  t('„schema.org" am Attribut bleibt (auch ausgeschaltet)', /\n {6}schema\.org: https:\/\/schema\.org\/identifier/.test(text), text);
  t('die Liste „herkunft" am Attribut ebenso', /\n {6}herkunft:\n {6}- Q1\n$/.test(text), text);
}

console.log('== Bedienweg: Zusatzattribute einschalten und pflegen ==');
{
  api.loadYaml(willibald, 'willibald-attr.yaml');
  api.setMode('komplett'); api.setView();
  if(!S.pflegeAn) S.pflegeAn = true;
  S.zusatzAn = {objekt:[], attribut:[]};

  dispatch($('btnEinst'), 'click', {});
  dispatch($('optZusatz'), 'click', {});
  t('„Zusatzattribute …" öffnet den Dialog', $('zusatzDlg').hidden === false);
  t('und schließt das Menü', !$('einstMenu').classList.contains('open'));
  const box = $('zusatzListe').querySelector('input[data-ebene="objekt"]');
  t('„schema.org" wird mit Anzahl angeboten', !!box && box.dataset.k === 'schema.org'
    && /an 11 Objekten/.test($('zusatzListe').textContent), $('zusatzListe').textContent);
  t('zunächst ausgeschaltet', box && !box.checked);
  box.checked = true;
  dispatch(box, 'change', {});
  t('Anhaken schaltet es ein', S.zusatzAn.objekt.join(',') === 'schema.org');
  dispatch($('zusatzZu'), 'click', {});
  t('„Schließen" schließt den Dialog', $('zusatzDlg').hidden === true);

  t('das Formular lässt sich öffnen', formularOeffnen('o:Bestellung'));
  const feld = detail().querySelector('.pfo-extra');
  t('es hat ein Feld „schema.org"', !!feld && feld.value === '');
  feld.value = 'https://schema.org/Order';
  dispatch($('pfSave'), 'click', {});
  t('der Wert steht im Modell', S.model.objects.Bestellung.extra['schema.org'] === 'https://schema.org/Order');
  t('und an seiner Stelle im Modelltext',
    /- Bestellung_VRS\n {4}schema\.org: https:\/\/schema\.org\/Order\n {4}attributes:/.test(block(S.yamlText, 'Bestellung')),
    block(S.yamlText, 'Bestellung'));
  t('die übrigen Platzhalter bleiben', anzahl(S.yamlText, /schema\.org:\s*\n/g) === 10);
  t('die Details zeigen den Wert', /https:\/\/schema\.org\/Order/.test(detail().textContent));

  const gemerkt = api.layoutFile();
  t('die Einstellung wird gemerkt', gemerkt.zusatzfelder && gemerkt.zusatzfelder.objekt.join(',') === 'schema.org');
  api.undo();
  t('Rückgängig nimmt die Bearbeitung zurück', !S.model.objects.Bestellung.extra['schema.org']);
  t('zunächst nicht die Einstellung', S.zusatzAn.objekt.join(',') === 'schema.org');
  api.undo();
  t('ein Schritt weiter auch die Einstellung', S.zusatzAn.objekt.length === 0, S.zusatzAn.objekt.join(','));
  api.redo(); api.redo();
  t('Wiederherstellen bringt beides zurück', S.zusatzAn.objekt.join(',') === 'schema.org'
    && S.model.objects.Bestellung.extra['schema.org'] === 'https://schema.org/Order');

  dispatch($('optZusatz'), 'click', {});
  const aus = $('zusatzListe').querySelector('input[data-k="schema.org"]');
  aus.checked = false;
  dispatch(aus, 'change', {});
  dispatch($('zusatzZu'), 'click', {});
  formularOeffnen('o:Bestellung');
  t('ausgeschaltet verschwindet das Feld aus dem Formular', !detail().querySelector('.pfo-extra'));
  dispatch($('pfSave'), 'click', {});
  t('der Wert bleibt in der Datei', /schema\.org: https:\/\/schema\.org\/Order/.test(S.yamlText));
}

console.log('== Bedienweg: Zusatzattribut an einem Attribut ==');
{
  api.loadYaml(sonder, 'sonder.yaml');
  api.setMode('komplett'); api.setView();
  S.zusatzAn = {objekt:[], attribut:[]};
  dispatch($('optZusatz'), 'click', {});
  const box = $('zusatzListe').querySelector('input[data-ebene="attribut"]');
  t('am Attribut wird „schema.org" angeboten', !!box && box.dataset.k === 'schema.org');
  box.checked = true;
  dispatch(box, 'change', {});
  dispatch($('zusatzZu'), 'click', {});
  formularOeffnen('o:A');
  const feld = detail().querySelector('.pfa-extra');
  t('die Attributzeile hat das Feld, vorbelegt', !!feld && feld.value === 'https://schema.org/identifier');
  feld.value = 'https://schema.org/productID';
  dispatch($('pfSave'), 'click', {});
  t('geschrieben wird am Attribut',
    /\n {6}schema\.org: https:\/\/schema\.org\/productID\n/.test(S.yamlText), S.yamlText);
  t('eine Liste am Attribut bleibt mit ihren Zeilen stehen', /\n {6}herkunft:\n {6}- Q1/.test(S.yamlText), S.yamlText);
  t('die Details zeigen den Wert', /productID/.test(detail().textContent));
}

console.log('== Bedienweg: Quellen ordnen und überschneidend gruppieren ==');
{
  const GO = [
    'BusinessObjects:',
    '  Bestellung:',
    '    Domain: Willibald',
    '    source_systems:',
    '    - Bestellung   # Shop',
    '    - Bestellung_VRS',
    ''
  ].join('\n');
  await api.loadYaml(GO, 'quellen.yaml');
  api.setMode('komplett'); api.setView();
  S.pflegeAn = true;
  const zeilen = ()=> [...detail().querySelectorAll('.pfq-name')].map(f => f.value);
  const knopf = sel => dispatch(detail().querySelector(sel), 'click', {});
  const markiere = (...is)=> is.forEach(i => { detail().querySelector('.pfq-mark[data-i="' + i + '"]').checked = true; });
  const quellBlock = ()=> S.yamlText.slice(S.yamlText.indexOf('    source_systems:'));

  t('das Formular hat eine Quellenliste statt des Kommafeldes', formularOeffnen('o:Bestellung')
    && !$('pfSources') && zeilen().join(',') === 'Bestellung,Bestellung_VRS', zeilen().join(','));
  t('oben kein ↑, unten kein ↓', detail().querySelector('[data-qzug="-1"][data-i="0"]').getAttribute('disabled') !== null
    && detail().querySelector('[data-qzug="1"][data-i="1"]').getAttribute('disabled') !== null);
  knopf('[data-qzug="1"][data-i="0"]');
  t('↓ verschiebt die Zeile', zeilen().join(',') === 'Bestellung_VRS,Bestellung', zeilen().join(','));
  dispatch($('pfSave'), 'click', {});
  t('die Reihenfolge ist gespeichert', S.model.objects.Bestellung.sources.join(',') === 'Bestellung_VRS,Bestellung');
  t('verschobene Zeilen bleiben Zeichen für Zeichen (der Kommentar auch)',
    quellBlock() === '    source_systems:\n    - Bestellung_VRS\n    - Bestellung   # Shop\n', JSON.stringify(quellBlock()));

  formularOeffnen('o:Bestellung');
  markiere(0);
  knopf('#pfqGruppieren');
  t('eine markierte Quelle allein lässt sich nicht gruppieren', !detail().querySelector('.pfq-grp').textContent && /zwei/.test($('toast').textContent));
  markiere(0, 1);
  knopf('#pfqGruppieren');
  t('zwei markierte bilden Gruppe 1', [...detail().querySelectorAll('.pfq-grp')].map(g => g.textContent).join(',') === '∩1,∩1');
  t('das Formular nennt 1 disjunkte Einheit', /1 disjunkte Einheit(?!en)/.test(detail().textContent));
  const vorher = S.yamlText;
  dispatch($('pfSave'), 'click', {});
  t('geschrieben als Einträge mit overlap_group',
    quellBlock() === '    source_systems:\n    - name: Bestellung_VRS\n      overlap_group: 1\n    - name: Bestellung\n      overlap_group: 1\n', JSON.stringify(quellBlock()));
  t('gelesen als Gruppe', JSON.stringify(S.model.objects.Bestellung.quellGruppe) === '{"Bestellung_VRS":"1","Bestellung":"1"}');
  api.setSelection(['o:Bestellung']);
  t('die Details zeigen Reihenfolge, Gruppe und Einheiten', /1\. Bestellung_VRS/.test(detail().textContent)
    && /∩1/.test(detail().innerHTML) && /1 disjunkte Einheit(?!en)/.test(detail().textContent));
  api.undo();
  t('Strg+Z nimmt das Gruppieren zurück', S.yamlText === vorher);

  // 5 Quellen, zwei Gruppen zu je zwei, eine allein → 3 disjunkte Einheiten
  S.pflegeAn = true;
  formularOeffnen('o:Bestellung');
  ['C', 'D', 'E'].forEach(()=> knopf('[data-neu="src"]'));
  ['C', 'D', 'E'].forEach((n, k)=> { detail().querySelector('.pfq-name[data-i="' + (k + 2) + '"]').value = n; });
  markiere(0, 1); knopf('#pfqGruppieren');
  markiere(2, 3); knopf('#pfqGruppieren');
  t('zwei Gruppen, die fünfte disjunkt', [...detail().querySelectorAll('.pfq-grp')].map(g => g.textContent).join(',') === '∩1,∩1,∩2,∩2,',
    [...detail().querySelectorAll('.pfq-grp')].map(g => g.textContent).join(','));
  t('3 disjunkte Einheiten', /3 disjunkte Einheiten/.test(detail().textContent));
  dispatch($('pfSave'), 'click', {});
  const B = S.model.objects.Bestellung;
  t('gespeichert: neue Quellen hinten, E als Kurzform', B.sources.join(',') === 'Bestellung_VRS,Bestellung,C,D,E'
    && /\n    - E\n$/.test(S.yamlText) && B.quellGruppe.C === '2' && B.quellGruppe.D === '2' && !B.quellGruppe.E, quellBlock());

  formularOeffnen('o:Bestellung');
  markiere(2);
  knopf('#pfqLoesen');
  dispatch($('pfSave'), 'click', {});
  t('aufgelöst: C disjunkt, D allein verliert die Gruppe', !S.model.objects.Bestellung.quellGruppe.C && !S.model.objects.Bestellung.quellGruppe.D
    && /\n    - C\n    - D\n    - E\n$/.test(S.yamlText), quellBlock());

  formularOeffnen('o:Bestellung');
  knopf('[data-weg="src"][data-i="4"]');
  dispatch($('pfSave'), 'click', {});
  t('× entfernt eine Quelle', S.model.objects.Bestellung.sources.join(',') === 'Bestellung_VRS,Bestellung,C,D');

  const quellenVorher = quellBlock();
  formularOeffnen('o:Bestellung');
  $('pfDomain').value = 'Shop';
  dispatch($('pfSave'), 'click', {});
  t('nur Domain geändert: die Quellen bleiben Zeichen für Zeichen, auch die Langform', quellBlock() === quellenVorher, quellBlock());
}

console.log('== Beschreibung, neues Beziehungsziel, leerer Name — in beiden Bereichen ==');
{
  const tricky = '"\nEr sagte "Hallo" # dazu';
  const neueBeziehung = ziel=>{
    dispatch(detail().querySelector('[data-neu="rel"]'), 'click', {});
    const z = detail().querySelectorAll('.pfb-to');
    z[z.length - 1].value = ziel;
  };
  await api.loadYaml("BusinessObjects:\n  A:\n    Domain: D\n    relationships:\n    - to: B\n      name: '  '\n  B:\n    Domain: D\n", 'neu.yaml');
  api.setMode('komplett'); S.pflegeAn = true;

  formularOeffnen('o:A');
  $('pfDesc').value = tricky;
  dispatch($('pfSave'), 'click', {});
  t('Geschäftsobjekt: Beschreibung mit " und # übersteht das Speichern', S.model.objects.A.desc === tricky, JSON.stringify(S.model.objects.A.desc));
  t('Geschäftsobjekt: der Name aus Leerzeichen ist beim Speichern weggefallen',
    !/name:/.test(S.yamlText) && /- to: B\n/.test(S.yamlText), S.yamlText);

  formularOeffnen('o:A');
  neueBeziehung('Neu');
  dispatch($('pfSave'), 'click', {});
  t('ein neues Ziel legt das Geschäftsobjekt an', !!S.model.objects.Neu
    && S.model.objects.A.rels.some(r => r.to === 'Neu'), S.yamlText);
  t('die Meldung nennt das neue Objekt', /neu angelegt: Neu/.test($('toast').textContent), $('toast').textContent);

  api.loadQuellen("SourceTables:\n  S:\n    T:\n      Domain: D\n      relationships:\n      - to: S.U\n        name: '  '\n    U:\n      Domain: D\n", 'q.yaml');
  S.quellenAn = true; S.quellPflegeAn = true;
  api.setMode('quellen');
  formularOeffnen('o:S.T');
  $('pfDesc').value = tricky;
  dispatch($('pfSave'), 'click', {});
  t('Quelltabelle: Beschreibung mit " und # übersteht das Speichern', S.quellModell.objects['S.T'].desc === tricky,
    JSON.stringify(S.quellModell.objects['S.T'].desc));
  t('Quelltabelle: der Name aus Leerzeichen ist beim Speichern weggefallen', !/name:/.test(S.quellText), S.quellText);

  formularOeffnen('o:S.T');
  neueBeziehung('NeuSys.NeuTab');
  dispatch($('pfSave'), 'click', {});
  t('eine neue Quelltabelle in einem neuen System als Ziel', !!S.quellModell.objects['NeuSys.NeuTab']
    && /\n  NeuSys:\n    NeuTab:/.test(S.quellText)
    && S.quellModell.objects['S.T'].rels.some(r => r.to === 'NeuSys.NeuTab'), S.quellText);

  const vorher = S.quellText;
  formularOeffnen('o:S.T');
  neueBeziehung('OhnePunkt');
  dispatch($('pfSave'), 'click', {});
  t('ein neues Ziel ohne System wird abgewiesen', S.quellText === vorher && !S.quellModell.objects.OhnePunkt
    && /System\.Tabelle/.test($('toast').textContent), $('toast').textContent);
  api.pflegeEnde();
  api.setMode('komplett');
}

console.log('== Beschreibung einheitlich als Block, danach im Reiter „Details" ==');
{
  const reiter = ()=> (document.querySelector('.sidetab[aria-selected="true"]') || {dataset:{}}).dataset.pane;
  await api.loadYaml('BusinessObjects:\n  A:\n    Domain: D\n    desc: "a\\nb"\n  B:\n    Domain: D\n', 'block.yaml');
  api.setMode('komplett'); S.pflegeAn = true;

  formularOeffnen('o:A');
  $('pfDomain').value = 'E';
  dispatch($('pfSave'), 'click', {});
  t('eine unveränderte Beschreibung wird beim Speichern zum Block',
    S.yamlText.includes('    desc: |\n      a\n      b\n') && S.model.objects.A.desc === 'a\nb', S.yamlText);

  formularOeffnen('o:A');
  $('pfDesc').value = 'Zeile 1\n\nZeile 3: x';
  dispatch($('pfSave'), 'click', {});
  t('Geschäftsobjekt: Beschreibung als Block, Leerzeile ohne Leerzeichen',
    S.yamlText.includes('    desc: |\n      Zeile 1\n\n      Zeile 3: x\n') && S.model.objects.A.desc === 'Zeile 1\n\nZeile 3: x', S.yamlText);

  formularOeffnen('o:A');
  $('pfDesc').value = 'Hinweis: wichtig';
  dispatch($('pfSave'), 'click', {});
  t('einzeilige Beschreibung ebenfalls als Block', S.yamlText.includes('    desc: |\n      Hinweis: wichtig\n'), S.yamlText);

  formularOeffnen('o:A');
  $('pfDesc').value = 'a\n   \nb';
  dispatch($('pfSave'), 'click', {});
  t('Ausweichweg: was als Block nicht verlustfrei ginge, kommt exakt zurück',
    S.model.objects.A.desc === 'a\n   \nb', JSON.stringify(S.model.objects.A.desc));

  // In der Hierarchie baut das Speichern das Diagramm neu auf — danach
  // stand der Reiter „Beschreibung" des Diagramms vorn, die Auswahl war weg.
  api.setMode('hierarchie');
  const imDiagramm = id => S.graph.byId.has(id);
  const id = ['o:A', 'o:B'].find(imDiagramm) || 'o:A';
  formularOeffnen(id);
  $('pfDesc').value = 'Neu in der Hierarchie';
  dispatch($('pfSave'), 'click', {});
  t('Hierarchie: nach dem Speichern stehen die Details des Objekts vorn',
    S.selected === id && reiter() === 'details' && !$('pfDesc')
    && ((detail().querySelector('.descbox') || {}).textContent || '').includes('Neu in der Hierarchie'),
    JSON.stringify({sel: S.selected, reiter: reiter(), formular: !!$('pfDesc')}));

  api.loadQuellen('SourceTables:\n  S:\n    T:\n      Domain: D\n      desc: alt\n', 'qb.yaml');
  S.quellenAn = true; S.quellPflegeAn = true;
  api.setMode('quellen');
  formularOeffnen('o:S.T');
  $('pfDesc').value = 'Tabelle 1\n\nTabelle 3';
  dispatch($('pfSave'), 'click', {});
  t('Quelltabelle: Beschreibung als Block', S.quellText.includes('      desc: |\n        Tabelle 1\n\n        Tabelle 3\n')
    && S.quellModell.objects['S.T'].desc === 'Tabelle 1\n\nTabelle 3', S.quellText);
  t('Quelltabellen: nach dem Speichern stehen die Details der Tabelle vorn',
    S.selected === 'o:S.T' && reiter() === 'details' && !$('pfDesc')
    && ((detail().querySelector('.descbox') || {}).textContent || '').includes('Tabelle 3'),
    JSON.stringify({sel: S.selected, reiter: reiter(), formular: !!$('pfDesc')}));
  api.setMode('komplett');
}

console.log('== Ein Wert, den der Leser als Zahl oder null läse, wird angeführt ==');
{
  await api.loadYaml('BusinessObjects:\n  A:\n    Domain: D\n    attributes:\n    - name: X\n', 'zahl.yaml');
  api.setMode('komplett'); S.pflegeAn = true;
  formularOeffnen('o:A');
  detail().querySelector('.pfa-type[data-i="0"]').value = '1e3';
  detail().querySelector('.pfa-ref[data-i="0"]').value = 'NULL';
  dispatch($('pfSave'), 'click', {});
  const a = S.model.objects.A.attrs[0];
  t('Typ 1e3 und Verweis NULL bleiben Text', /type: "1e3"/.test(S.yamlText) && /references: "NULL"/.test(S.yamlText)
    && a.type === '1e3' && a.ref === 'NULL', S.yamlText);
}

console.log('== Speichern macht alle Beschreibungen der Datei einheitlich ==');
{
  const go = [
    'BusinessObjects:',
    '  A:',
    '    Domain: D',
    '    desc: schlicht: mit Doppelpunkt',
    '  B:',
    '    desc: >',
    '      gefaltet über',
    '      zwei Zeilen',
    '    Domain: D',
    '  C:',
    "    desc: 'eins",
    '',
    "      zwei'",
    '    Domain: D',
    '  E:',
    "    desc: ''",
    '    Domain: D',
    '  F:',
    '    desc: "endet auf Umbruch\\n"',
    '    Domain: D',
    ''].join('\n');
  await api.loadYaml(go, 'einheitlich.yaml');
  api.setMode('komplett'); S.pflegeAn = true;
  const vorher = Object.fromEntries(Object.values(S.model.objects).map(o => [o.name, o.desc]));
  formularOeffnen('o:A');
  $('pfDomain').value = 'E2';
  dispatch($('pfSave'), 'click', {});
  const nachher = Object.fromEntries(Object.values(S.model.objects).map(o => [o.name, o.desc]));
  t('jede Beschreibung steht als Block in der Datei',
    S.yamlText.includes('    desc: |\n      schlicht: mit Doppelpunkt\n')
    && S.yamlText.includes('    desc: |\n      gefaltet über zwei Zeilen\n')
    && S.yamlText.includes('    desc: |\n      eins\n      zwei\n'), S.yamlText);
  t('ein Umbruch am Ende fällt wie im Formular weg, der Text wird Block',
    S.yamlText.includes('    desc: |\n      endet auf Umbruch\n') && nachher.F === 'endet auf Umbruch', JSON.stringify(nachher.F));
  delete vorher.F; delete nachher.F;
  t('die Beschreibungen selbst sind unverändert', JSON.stringify(vorher) === JSON.stringify(nachher)
    && nachher.C === 'eins\nzwei', JSON.stringify(nachher));
  t("desc: '' bleibt stehen", /\n {4}desc: ''\n/.test(S.yamlText), S.yamlText);

  formularOeffnen('o:B');
  $('pfDesc').value = 'a\u2028b';
  dispatch($('pfSave'), 'click', {});
  t('U+2028 aus dem Textfeld wird eine echte Zeile', S.yamlText.includes('    desc: |\n      a\n      b\n')
    && S.model.objects.B.desc === 'a\nb', JSON.stringify(S.model.objects.B.desc));

  api.loadQuellen([
    'SourceTables:',
    '  S:',
    '    T:',
    '      desc: "x\\',
    '        \\ y\\nz"',
    '      Domain: D',
    '    U:',
    '      desc: schlicht',
    '      Domain: D',
    ''].join('\n'), 'einheitlich-q.yaml');
  S.quellenAn = true; S.quellPflegeAn = true;
  api.setMode('quellen');
  formularOeffnen('o:S.U');
  $('pfDomain').value = 'D2';
  dispatch($('pfSave'), 'click', {});
  t('Quelltabellen: jede Beschreibung als Block, Wert unverändert',
    S.quellText.includes('      desc: |\n        x y\n        z\n') && S.quellText.includes('      desc: |\n        schlicht\n')
    && S.quellModell.objects['S.T'].desc === 'x y\nz', S.quellText);
  api.setMode('komplett');
}

console.log('== Speichern ordnet die Felder wie im Handbuch ==');
{
  await api.loadYaml(['BusinessObjects:', '  A:', '    relationships:', '    - to: B', '    desc: |', '      d', '    Domain: D',
    '  B:', '    Domain: D', ''].join('\n'), 'ordnen.yaml');
  api.setMode('komplett'); S.pflegeAn = true;
  formularOeffnen('o:B');
  $('pfDomain').value = 'E';
  dispatch($('pfSave'), 'click', {});
  t('auch das unberührte Objekt steht danach in Handbuch-Reihenfolge',
    S.yamlText.includes('  A:\n    Domain: D\n    desc: |\n      d\n    relationships:\n    - to: B\n'), S.yamlText);

  api.loadQuellen(['SourceTables:', '  S:', '    T:', '      Domain: D', '      business_object: A', ''].join('\n'), 'ordnen-q.yaml');
  S.quellenAn = true; S.quellPflegeAn = true;
  api.setMode('quellen');
  formularOeffnen('o:S.T');
  $('pfDesc').value = 'neu';
  dispatch($('pfSave'), 'click', {});
  t('Quelltabelle: business_object, Domain, dann die neue Beschreibung',
    S.quellText.includes('    T:\n      business_object: A\n      Domain: D\n      desc: |\n        neu\n'), S.quellText);
  api.setMode('komplett');
}

console.log('== Löschen aus der Objektliste ==');
{
  const el = id => document.getElementById(id);
  const zeile = id => [...el('objectList').querySelectorAll('button')].find(b => b.dataset.id === id);
  const ctxWeg = ()=> el('ctxMenu').querySelector('[data-ctx="delete"]');
  const da = n => !!S.model.objects[n];
  const reiter = ()=> document.querySelector('.sidetab[aria-selected="true"]').dataset.pane;
  const YAML = ['BusinessObjects:',
    ...['A','B','C','D','E'].flatMap((n, i, l)=> ['  ' + n + ':', '    Domain: X', '    source_systems:', '    - Q',
      '    relationships:', '    - to: ' + l[(i + 1) % 5]]), ''].join('\n');
  let frage = '';
  global.confirm = f => { frage = f; return true; };
  await api.loadYaml(YAML, 'liste.yaml');
  S.quellenAn = false; S.pflegeAn = true;
  api.setMode('komplett');

  dispatch(zeile('o:E'), 'contextmenu', {clientX:5, clientY:5});
  t('Rechtsklick auf die Zeile wählt sie und öffnet das Menü', [...S.sel].join() === 'o:E' && !!ctxWeg());
  dispatch(ctxWeg(), 'click', {});
  t('einzeln gelöscht, der Rest bleibt', !da('E') && ['A','B','C','D'].every(da), frage);
  t('die Rückfrage nennt die eingehende Beziehung', /1 eingehende/.test(frage), frage);

  const box = id => el('objectList').querySelector(`.ochk[data-id="${id}"]`);
  const boxen = ()=> [...el('objectList').querySelectorAll('.ochk')].filter(c => c.checked).map(c => c.dataset.id).join();
  const setze = (id, an)=>{ const c = box(id); c.checked = an; dispatch(c, 'change', {}); };
  const modus = ()=> !el('objDelAb').hidden;
  const sichtbar = ()=> S.graph.nodes.filter(n => !n.hidden).map(n => n.id).join();
  setze('o:D', false);
  const anzeige = sichtbar(), boxenVor = boxen();
  t('„Löschen" ist ohne Auswahl anklickbar', !el('objDel').disabled && !modus());
  el('objDel').click();
  t('Löschmodus: alle Kästchen leer, Knopf grau, „Abbrechen" da', modus() && boxen() === '' && el('objDel').disabled
    && el('objNew').hidden && el('listWas').textContent === 'Zum Löschen wählen:');
  el('showAll').click();
  t('„alle" wählt alle', el('objDel').textContent === 'Löschen (4)', el('objDel').textContent);
  el('showNone').click();
  t('„keine" wählt ab', el('objDel').textContent === 'Löschen' && el('objDel').disabled && boxen() === '');
  el('objectList').querySelector('.gtools button').click();
  t('„alle" der Domäne wählt deren Objekte', el('objDel').textContent === 'Löschen (4)');
  el('showNone').click();
  el('search').value = 'zzz'; S.filter = 'zzz'; dispatch(el('search'), 'input', {});
  el('showAll').click();
  t('„alle" greift bei einer Suche nur die Treffer', el('objDel').disabled);
  el('search').value = ''; dispatch(el('search'), 'input', {});
  dispatch(document.querySelector('.sidetab[data-pane="objects"]'), 'click', {});
  dispatch(zeile('o:C'), 'click', {});
  t('ein Klick auf den Namen schaltet das Kästchen, der Reiter bleibt', boxen() === 'o:C' && reiter() !== 'details', boxen());
  el('search').value = 'zzz'; dispatch(el('search'), 'input', {});
  t('die Suche behält die Wahl', el('objDel').textContent === 'Löschen (1)');
  el('search').value = ''; dispatch(el('search'), 'input', {});
  t('und danach ist sie wieder zu sehen', boxen() === 'o:C');
  setze('o:A', true);
  t('das Diagramm bleibt beim Wählen unverändert', sichtbar() === anzeige);
  el('objDelAb').click();
  t('„Abbrechen": die Kästchen zeigen wieder die Anzeige', !modus() && boxen() === boxenVor && sichtbar() === anzeige);
  el('objDel').click(); setze('o:A', true);
  dispatch(document.body, 'keydown', {key:'Escape'});
  t('Escape beendet den Löschmodus', !modus() && boxen() === boxenVor);
  el('objDel').click(); setze('o:A', true);
  dispatch(box('o:A'), 'keydown', {key:'Escape'});
  t('auch vom Kästchen aus', !modus());
  el('objDel').click(); setze('o:A', true);
  api.setMode('hierarchie');
  t('ein Bereichswechsel beendet ihn', !modus());
  api.setMode('komplett');
  el('objDel').click();
  dispatch(el('optPflege'), 'click', {});
  t('Bearbeiten aus beendet ihn', !modus() && el('objDel').hidden);
  dispatch(el('optPflege'), 'click', {});
  t('und er bleibt danach aus', !modus() && !el('objDel').hidden && boxen() === boxenVor);
  el('objDel').click();
  api.undo();
  t('Strg+Z beendet ihn', !modus());
  api.redo();
  el('objDel').click();
  setze('o:A', true);
  setze('o:B', true);
  t('der Knopf zählt die Auswahl', el('objDel').textContent === 'Löschen (2)' && !el('objDel').disabled, el('objDel').textContent);
  const vor = S.yamlText;
  global.confirm = ()=> false;
  el('objDel').click();
  t('ein Nein lässt den Modelltext unverändert', S.yamlText === vor && modus() && boxen() === 'o:A,o:B');
  global.confirm = f => { frage = f; return true; };
  // B wird nur von A erreicht, und A geht mit: nichts Eingehendes zu melden
  el('objDel').click();
  t('mehrere gelöscht', !da('A') && !da('B') && da('C') && da('D'));
  t('danach steuern die Kästchen wieder die Anzeige', !modus() && boxen() === 'o:C' && sichtbar() === 'o:C', boxen() + ' / ' + sichtbar());
  t('die Rückfrage nennt beide und zählt nur Beziehungen, die bleiben sollten', /2 Objekte.*A, B\?/.test(frage) && !/eingehende/.test(frage), frage);
  api.undo();
  t('ein Strg+Z holt alle zurück', S.yamlText === vor && da('A') && da('B'));

  dispatch(zeile('o:C'), 'click', {});
  const chk = el('objectList').querySelector('.ochk[data-id="o:C"]');
  chk.checked = false; dispatch(chk, 'change', {});
  dispatch(zeile('o:C'), 'contextmenu', {clientX:5, clientY:5});
  t('ein ausgeblendetes Objekt: Löschen ja, Ausblenden nein',
    !!ctxWeg() && !el('ctxMenu').querySelector('[data-ctx="hide"]'));
  dispatch(ctxWeg(), 'click', {});
  t('Ausgeblendetes wird gelöscht', !da('C') && da('D'));
  api.undo();

  dispatch(el('optQuelle'), 'click', {});
  const anh = S.graph.nodes.find(n => n.eltern);
  api.setSelection([anh.id, 'o:D']);
  dispatch(zeile('o:D'), 'contextmenu', {clientX:5, clientY:5});
  t('ein Anhängsel zählt nicht mit', /Objekt löschen/.test(ctxWeg().textContent), ctxWeg().textContent);
  dispatch(el('optQuelle'), 'click', {});

  api.loadUebersicht('Alle:\n  objekte:\n    - A\n    - B\n    - D\n');
  api.setMode('hierarchie');
  api.selectDiagram('Alle');
  S.hierShown.Alle = ['o:A', 'o:B', 'o:D'];
  dispatch(document.querySelector('.sidetab[data-pane="objects"]'), 'click', {});
  dispatch(zeile('o:B'), 'contextmenu', {clientX:5, clientY:5});
  dispatch(ctxWeg(), 'click', {});
  t('in der Hierarchie bleibt der Reiter „Objekte" vorn', !da('B') && reiter() === 'objects', reiter());
  api.outlineAdd(null, 'Neu');
  t('das Gelöschte taucht in der Übersicht nicht wieder auf', !/- B\b/.test(S.outlineText) && /- A\b/.test(S.outlineText), S.outlineText);

  api.setMode('komplett');
  S.pflegeAn = false;
  api.setSelection(['o:A', 'o:D']);
  dispatch(zeile('o:A'), 'contextmenu', {clientX:5, clientY:5});
  t('ohne „Bearbeiten" weder Knopf noch Eintrag', el('objDel').hidden && !ctxWeg());
  api.pflegeObjektWeg(['A', 'D']);
  t('und kein Löschen', da('A') && da('D'));
  S.pflegeAn = true;

  api.setMode('komplett');
  el('objDel').click();
  await api.loadYaml(YAML, 'liste.yaml');
  t('Laden beendet den Löschmodus', !modus());
  S.pflegeAn = true;
  api.setMode('komplett');
  el('objDel').click();
  el('showAll').click();
  let fehler = '';
  try{ el('objDel').click(); }catch(e){ fehler = e.message; }
  t('alle auf einmal: leeres Modell, kein Fehler', !fehler && !Object.keys(S.model.objects).length, fehler);
}

finish();
})();
