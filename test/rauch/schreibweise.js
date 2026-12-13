/* Rauchtest: Schreibweisen. Unter „Einstellungen → Schreibweisen …" lässt
   sich abschalten, dass Delta und Übernahme Groß- und Kleinschreibung
   unterscheiden (Kunde = KUNDE, der Name im Bestand bleibt), und je Bereich
   eine Schreibweise wählen, in die eingelesene Namen gebracht werden — auf
   Wunsch auch der Bestand. Verweise wandern jeweils mit. */
const {bootApp, makeT} = require('./start');

(async ()=>{
const {S, api, win, document, dispatch} = await bootApp();
const {t, finish} = makeT();

const $ = id => document.getElementById(id);
const klick = el => dispatch(typeof el === 'string' ? $(el) : el, 'click', {});
global.confirm = ()=> false;
const tabellen = ()=> Object.keys(S.quellModell.objects).sort().join(',');
const attrs = o => o.attrs.map(a => a.name).join(',');

const GO = [
  'BusinessObjects:',
  '  Kunde:',
  '    Domain: D',
  '    business_keys:',
  '    - KundeID',
  '    attributes:',
  '    - name: KundeID',
  '    - name: Name',
  '    relationships:',
  '    - to: Auftrag',
  '      name: erteilt',
  '  Auftrag:',
  '    Domain: D',
  '    business_keys:',
  '    - AuftragNr',
  '    attributes:',
  '    - name: AuftragNr',
  '    - name: KundeID',
  '      references: Kunde.KundeID',
  ''
].join('\n');
const TAB = [
  'SourceTables:',
  '  Webshop:',
  '    Kunde:',
  '      business_object: Kunde',
  '      attributes:',
  '      - name: KundeID',
  '        primary_key: true',
  '    Auftrag:',
  '      attributes:',
  '      - name: AuftragNr',
  '        primary_key: true',
  '      - name: KundeID',
  '        references: Webshop.Kunde.KundeID',
  '      relationships:',
  '      - to: Webshop.Kunde',
  '        name: gehört zu',
  ''
].join('\n');
const frisch = async ()=>{
  S.schreibweisen = {unterscheiden:true, quelle:'', go:''};
  await api.loadYaml(GO, 'go.yaml');
  api.setMode('komplett');
  S.quellenAn = true;
  api.loadQuellen(TAB, 'q.yaml');
};
await frisch();

console.log('== Namen in einer Schreibweise ==');
{
  t('kleinbuchstaben', api.swName('kunden_STAMM', 'klein') === 'kunden_stamm');
  t('GROSSBUCHSTABEN', api.swName('kunden_STAMM', 'gross') === 'KUNDEN_STAMM');
  t('jedes Wort groß, getrennt durch _', api.swName('kunden_STAMM', 'wort') === 'Kunden_Stamm');
  t('… durch Leerzeichen und -', api.swName('kunden stamm-DATEN', 'wort') === 'Kunden Stamm-Daten',
    api.swName('kunden stamm-DATEN', 'wort'));
  t('unverändert', api.swName('kunden_STAMM', '') === 'kunden_STAMM');
  t('Vorgabe: unterscheiden, nichts anpassen',
    S.schreibweisen.unterscheiden === true && S.schreibweisen.quelle === '' && S.schreibweisen.go === '');
}

const DELTA_GROSS = [
  'SourceTables:',
  '  Webshop:',
  '    KUNDE:',
  '      attributes:',
  '      - name: KUNDEID',
  '        primary_key: true',
  '      - name: Mail',
  '    AUFTRAG:',
  '      relationships:',
  '      - to: Webshop.KUNDE',
  '        name: GEHÖRT ZU',
  ''
].join('\n');

console.log('== Delta Quelltabellen: Groß/Klein unterschieden (bisher) ==');
{
  api.loadQuellDelta(DELTA_GROSS);
  t('KUNDE und AUFTRAG kommen als eigene Tabellen dazu',
    tabellen() === 'Webshop.AUFTRAG,Webshop.Auftrag,Webshop.KUNDE,Webshop.Kunde', tabellen());
  api.undo();
  t('Strg+Z nimmt das Delta zurück', tabellen() === 'Webshop.Auftrag,Webshop.Kunde', tabellen());
}

console.log('== Delta Quelltabellen: Kunde = KUNDE ==');
{
  api.schreibweisenSetzen({unterscheiden:false});
  api.loadQuellDelta(DELTA_GROSS);
  const k = S.quellModell.objects['Webshop.Kunde'], a = S.quellModell.objects['Webshop.Auftrag'];
  t('keine neue Tabelle', tabellen() === 'Webshop.Auftrag,Webshop.Kunde', tabellen());
  t('Spalten abgeglichen, Name des Bestands bleibt', k && attrs(k) === 'KundeID,Mail', k && attrs(k));
  t('Beziehung zeigt auf die Tabelle des Bestands, Name wie im Bestand',
    a && a.rels.length === 1 && a.rels[0].to === 'Webshop.Kunde' && a.rels[0].name === 'gehört zu', a && JSON.stringify(a.rels));
  t('kein KUNDE mehr im Text', !/KUNDE/.test(S.quellText), S.quellText);
}

console.log('== Delta Geschäftsobjekte: Kunde = KUNDE ==');
{
  api.loadDelta([
    'BusinessObjects:',
    '  KUNDE:',
    '    Domain: D',
    '    business_keys:',
    '    - KUNDEID',
    '    attributes:',
    '    - name: KUNDEID',
    '      type: int',
    '    relationships:',
    '    - to: AUFTRAG',
    '      name: ERTEILT',
    ''
  ].join('\n'));
  const k = S.model.objects.Kunde;
  t('kein neues Objekt', Object.keys(S.model.objects).sort().join(',') === 'Auftrag,Kunde', Object.keys(S.model.objects).join(','));
  t('ein Attribut KundeID, mit dem Typ des Deltas',
    k.attrs.filter(a => a.name.toLowerCase() === 'kundeid').length === 1 && k.attrs.find(a => a.name === 'KundeID').type === 'int', attrs(k));
  t('Business Key unter dem Namen des Bestands', k.keys.join(',') === 'KundeID', k.keys.join(','));
  t('eine Beziehung erteilt → Auftrag', k.rels.length === 1 && k.rels[0].to === 'Auftrag' && k.rels[0].name === 'erteilt',
    JSON.stringify(k.rels));
}

console.log('== Übernahme: Spalte und Geschäftsobjekt anders geschrieben ==');
{
  api.loadQuellDelta([
    'SourceTables:',
    '  Shop2:',
    '    Kunden:',
    '      business_object: KUNDE',
    '      attributes:',
    '      - name: KUNDEID',
    '        primary_key: true',
    ''
  ].join('\n'));
  const k = S.model.objects.Kunde;
  t('kein Geschäftsobjekt KUNDE', !S.model.objects.KUNDE);
  t('die Tabelle ergänzt Kunde', k.tabQuellen.includes('Shop2.Kunden'), k.tabQuellen.join(','));
  t('die Spalte KUNDEID landet am Attribut KundeID',
    !k.attrs.some(a => a.name === 'KUNDEID') && k.attrs.find(a => a.name === 'KundeID').quellen.includes('Shop2.Kunden.KUNDEID'), attrs(k));
  // business_object, das schon so in der Datei steht: die Übernahme findet das Objekt selbst
  S.quellText = S.quellText.replace('business_object: Kunde\n', 'business_object: KUNDE\n');
  api.goAusQuellenUebernehmen();
  t('auch ein business_object KUNDE in der Datei legt nichts an', !S.model.objects.KUNDE);
}

console.log('== Schreibweise beim Einlesen: jedes Wort groß ==');
{
  await frisch();
  api.schreibweisenSetzen({quelle:'wort'});
  api.loadQuellDelta([
    'SourceTables:',
    '  Webshop:',
    '    LAGER_ORT:',
    '      attributes:',
    '      - name: LAGER_ID',
    '        primary_key: true',
    '      - name: KUNDE_ID',
    '        references: Webshop.KUNDE_STAMM.KUNDE_ID',
    '      relationships:',
    '      - to: Webshop.KUNDE_STAMM',
    '        name: LIEGT_BEI',
    '    KUNDE_STAMM:',
    '      attributes:',
    '      - name: KUNDE_ID',
    ''
  ].join('\n'));
  const l = S.quellModell.objects['Webshop.Lager_Ort'];
  t('Tabellen angepasst, das Quellsystem bleibt', !!l && !!S.quellModell.objects['Webshop.Kunde_Stamm'], tabellen());
  t('Spalten angepasst', l && attrs(l) === 'Lager_Id,Kunde_Id', l && attrs(l));
  t('references folgt', l && l.attrs[1].ref === 'Webshop.Kunde_Stamm.Kunde_Id', l && l.attrs[1].ref);
  t('Beziehung: Ziel und Name folgen', l && l.rels[0].to === 'Webshop.Kunde_Stamm' && l.rels[0].name === 'Liegt_Bei', l && JSON.stringify(l.rels));
  t('der Bestand bleibt unberührt', !!S.quellModell.objects['Webshop.Kunde']);
}

console.log('== Schreibweise und Kunde = KUNDE zugleich ==');
{
  /* Beides in einem Durchgang: was der Bestand kennt, bekommt dessen
     Schreibweise (KundeID, nicht Kundeid), alles Neue die eingestellte. */
  await frisch();
  api.schreibweisenSetzen({unterscheiden:false, quelle:'wort'});
  api.loadQuellDelta([
    'SourceTables:',
    '  Webshop:',
    '    KUNDE:',
    '      attributes:',
    '      - name: KUNDEID',
    '        primary_key: true',
    '      - name: NEUE_SPALTE',
    '    NEUE_TABELLE:',
    '      attributes:',
    '      - name: KUNDEID',
    '        references: Webshop.KUNDE.KUNDEID',
    '      relationships:',
    '      - to: Webshop.KUNDE',
    '        name: GEHÖRT_ZU',
    ''
  ].join('\n'));
  const k = S.quellModell.objects['Webshop.Kunde'], n = S.quellModell.objects['Webshop.Neue_Tabelle'];
  t('keine zweite Kunde-Tabelle, die neue in der Schreibweise',
    tabellen() === 'Webshop.Auftrag,Webshop.Kunde,Webshop.Neue_Tabelle', tabellen());
  t('Spalte des Bestands wie im Bestand, die neue in der Schreibweise',
    k && attrs(k) === 'KundeID,Neue_Spalte', k && attrs(k));
  t('Verweise zeigen auf die Namen des Bestands',
    n && attrs(n) === 'Kundeid' && n.attrs[0].ref === 'Webshop.Kunde.KundeID' && n.rels[0].to === 'Webshop.Kunde'
    && n.rels[0].name === 'Gehört_Zu', n && JSON.stringify({a: attrs(n), ref: n.attrs[0].ref, r: n.rels}));
}

/* Gemeldet: eine Diagrammdatei der Quelltabellen lud mit „geladen", das
   Diagramm blieb aber leer — die Tabellen standen in der Schreibweise
   „Jedes Wort groß" (Accountbase), die Datei nannte AccountBase. Die Namen
   werden darum beim Einlesen angeglichen wie die der Tabellen selbst. */
const sichtbar = ()=> S.graph.nodes.filter(n => !n.hidden).map(n => n.id).sort().join(',');
console.log('== Diagramme der Quelltabellen: Kunde = KUNDE ==');
{
  await frisch();
  api.schreibweisenSetzen({unterscheiden:false, quelle:'wort'});
  api.loadQuellDiagramme('Test:\n  tabellen:\n    - Webshop.KUNDE\n    - AUFTRAG\n    - Webshop.Gibtsnicht\n');
  t('die Meldung nennt die unbekannte Tabelle', /1 Hinweis/.test($('toast').textContent), $('toast').textContent);
  api.setMode('quellen');
  api.selectDiagram('Test');
  t('beide Tabellen erscheinen im Diagramm', sichtbar() === 'o:Webshop.Auftrag,o:Webshop.Kunde', sichtbar());
  t('der Diagrammtext nennt die Namen des Bestands',
    /- Webshop\.Kunde\n/.test(S.bereiche.quellen.outlineText) && !/KUNDE/.test(S.bereiche.quellen.outlineText),
    S.bereiche.quellen.outlineText);
}

console.log('== Diagramme der Quelltabellen: in der eingestellten Schreibweise ==');
{
  await frisch();
  api.schreibweisenSetzen({quelle:'klein'});
  S.quellPflegeAn = true;
  api.bestandAnpassen('quelle');
  api.loadQuellDiagramme('Test:\n  tabellen:\n    - Webshop.KUNDE\n');
  api.setMode('quellen');
  api.selectDiagram('Test');
  t('Webshop.KUNDE findet Webshop.kunde, auch wenn Groß/Klein zählt', sichtbar() === 'o:Webshop.kunde', sichtbar());
}

console.log('== Hierarchie der Geschäftsobjekte: Kunde = KUNDE ==');
{
  await frisch();
  api.schreibweisenSetzen({unterscheiden:false});
  api.loadUebersicht('Thema:\n  objekte:\n    - KUNDE\n');
  api.setMode('hierarchie');
  api.selectDiagram('Thema');
  t('KUNDE erscheint als Kunde', sichtbar() === 'o:Kunde', sichtbar());
}

console.log('== Schreibweisen kosten beim Delta kaum Zeit ==');
{
  /* Gemeldet: Delta Quelltabellen dauerte mit Schreibweise „wort" und
     Kunde = KUNDE doppelt so lange wie ohne. Die Datei wurde zweimal
     umgeschrieben und dazwischen der ganze Bestand neu gelesen, obwohl er
     als Modell schon vorlag. Gemessen wird das Verhältnis im selben Lauf —
     mit beiden Einstellungen gegen ohne —, damit der Rechner herausfällt.
     Bei gerissener Grenze bis zu dreimal, der beste Lauf zählt.
     Gemessen am 2026-12-13: vorher 4,8- bis 7,9-mal so lang, nach dem
     Umschreiben in einem Durchgang am einmal zerlegten Text 0,7- bis 1,1-mal. */
  const GRENZE = 1.6;
  let basis = 'SourceTables:\n  Sys:\n';
  for(let i = 0; i < 400; i++){
    basis += `    Tab_${i}:\n      attributes:\n`;
    for(let j = 0; j < 8; j++) basis += `      - name: Spalte_${j}\n`;
    if(i) basis += `      relationships:\n      - to: Sys.Tab_${i - 1}\n        name: Vorgaenger\n`;
  }
  let delta = 'SourceTables:\n  Sys:\n';
  for(let i = 0; i < 400; i += 4){
    delta += `    TAB_${i}:\n      attributes:\n`;
    for(let j = 0; j < 9; j++) delta += `      - name: SPALTE_${j}\n`;
  }
  const dauer = async sw=>{
    S.schreibweisen = {unterscheiden:true, quelle:'', go:''};
    await api.loadYaml(GO, 'go.yaml');
    api.setMode('komplett');
    S.quellenAn = true;
    api.loadQuellen(basis, 'gross.yaml');
    S.schreibweisen = sw;
    const t0 = Date.now();
    api.loadQuellDelta(delta);
    return Date.now() - t0;
  };
  const quoten = [];
  let mit, ohne;
  do {
    ohne = await dauer({unterscheiden:true, quelle:'', go:''});
    mit = await dauer({unterscheiden:false, quelle:'wort', go:''});
    quoten.push(mit / ohne);
  } while(quoten.length < 3 && Math.min(...quoten) >= GRENZE);
  const q = Math.min(...quoten);
  t(`mit Schreibweise und Kunde = KUNDE höchstens ${GRENZE}-mal so lang wie ohne`, q < GRENZE,
    quoten.map(x => x.toFixed(2)).join(' / ') + ` (zuletzt ${mit} ms gegen ${ohne} ms)`);}

console.log('== Bestand der Geschäftsobjekte anpassen ==');
{
  await frisch();
  api.schreibweisenSetzen({go:'gross'});
  S.pflegeAn = false;
  const vorher = S.yamlText;
  api.bestandAnpassen('go');
  t('ohne „Geschäftsobjekte bearbeiten" geschieht nichts', S.yamlText === vorher);
  S.pflegeAn = true;
  const lage = S.saved[1]['o:Kunde'];
  api.bestandAnpassen('go');
  const k = S.model.objects.KUNDE, a = S.model.objects.AUFTRAG;
  t('Objekte umbenannt', !!k && !!a && !S.model.objects.Kunde, Object.keys(S.model.objects).join(','));
  t('Attribute, Business Keys, Beziehungsname angepasst',
    k && attrs(k) === 'KUNDEID,NAME' && k.keys.join() === 'KUNDEID' && k.rels[0].name === 'ERTEILT' && k.rels[0].to === 'AUFTRAG',
    k && JSON.stringify({a: attrs(k), k: k.keys, r: k.rels}));
  t('references folgt', a && a.attrs.find(x => x.name === 'KUNDEID').ref === 'KUNDE.KUNDEID');
  t('die Lage wandert mit', !!lage && S.saved[1]['o:KUNDE'] && S.saved[1]['o:KUNDE'].x === lage.x, JSON.stringify(S.saved[1]['o:KUNDE']));
  t('die Zuordnung der Quelltabellen folgt', /business_object: KUNDE/.test(S.quellText));
  api.undo();
  t('Strg+Z stellt den Bestand wieder her', !!S.model.objects.Kunde && !S.model.objects.KUNDE);
}

console.log('== Bestand der Quelltabellen anpassen ==');
{
  await frisch();
  api.schreibweisenSetzen({quelle:'klein'});
  S.quellPflegeAn = true;
  api.bestandAnpassen('quelle');
  const k = S.quellModell.objects['Webshop.kunde'], a = S.quellModell.objects['Webshop.auftrag'];
  t('Tabellen umbenannt, das System bleibt', tabellen() === 'Webshop.auftrag,Webshop.kunde', tabellen());
  t('Spalten, Verweise, Beziehungen folgen', k && attrs(k) === 'kundeid' && a.attrs[1].ref === 'Webshop.kunde.kundeid'
    && a.rels[0].to === 'Webshop.kunde' && a.rels[0].name === 'gehört zu', a && JSON.stringify(a.rels));
  t('business_object bleibt, wie es ist', k && k.bo === 'Kunde');
  const go = S.model.objects.Kunde;
  t('die Herkunft am Geschäftsobjekt folgt', go.tabQuellen.join() === 'Webshop.kunde'
    && go.attrs.find(x => x.name === 'KundeID').quellen.join() === 'Webshop.kunde.kundeid', JSON.stringify(go.tabQuellen));
  const vorher = S.yamlText;
  api.goAusQuellenUebernehmen();
  t('eine Übernahme danach ändert nichts', S.yamlText === vorher);
}

console.log('== Dialog und Einstellung ==');
{
  klick('optSchreibweisen');
  t('der Dialog öffnet sich', $('swDlg').hidden === false);
  t('je Bereich vier Schreibweisen', $('swQuelle').innerHTML.split('<option').length - 1 === 4
    && $('swGo').innerHTML.split('<option').length - 1 === 4);
  klick('swZu');
  t('und schließt sich', $('swDlg').hidden === true);
  api.schreibweisenSetzen({unterscheiden:false, go:'wort'});
  const gemerkt = JSON.parse(win.localStorage.getItem('geschaeftsobjekt-explorer:einstellungen'));
  t('der Browser merkt sich die Schreibweisen', gemerkt.schreibweisen.go === 'wort' && gemerkt.schreibweisen.unterscheiden === false);
  t('die Positionsinformationen tragen sie mit', api.layoutFile().schreibweisen.go === 'wort');
  api.adoptLayoutFile({schreibweisen:{unterscheiden:true, quelle:'klein', go:'unsinn'}});
  t('aus einer Datei gelesen, Unbekanntes wird „unverändert"',
    S.schreibweisen.unterscheiden === true && S.schreibweisen.quelle === 'klein' && S.schreibweisen.go === '');
}

finish();
})();
