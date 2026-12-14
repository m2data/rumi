/* Rauchtest: Beziehungen gezielt aus- und einblenden. Eine gewählte Kante
   verschwindet mit Entf aus dem Diagramm, ihre Objekte bleiben. Zurück kommt
   sie über „Verknüpfte Objekte ins Diagramm holen" (alle) oder den Dialog
   „Verknüpfte Objekte wählen …", der je Beziehung Namen und Objekt zeigt und Ziele
   außerhalb des Diagramms ausgegraut. */
const {bootApp, makeT} = require('./start');

(async ()=>{
const {S, api, document, dispatch} = await bootApp();
const {t, finish} = makeT();

const $ = id => document.getElementById(id);
const klick = el => dispatch(typeof el === 'string' ? $(el) : el, 'click', {});
const taste = (key, opts={}) => dispatch($('canvas'), 'keydown', {key, ...opts});
const kante = (von, nach) => S.graph.edges.find(e => e.from === 'o:' + von && e.to === 'o:' + nach);
const sichtbar = (von, nach) => api.visEdges().includes(kante(von, nach));
const gezeichnet = (von, nach) => $('edges').innerHTML.includes('data-id="' + kante(von, nach).id + '"');
const zeilen = ()=> [...$('bezDlgListe').querySelectorAll('.bd-zeile')];
const zeile = obj => zeilen().find(z => z.querySelector('.bd-obj').textContent === obj);

const GO = [
  'BusinessObjects:',
  '  Auftrag:',
  '    Domain: Vertrieb',
  '    relationships:',
  '    - to: Kunde',
  '      cardinality: {from: zero_or_many, to: exactly_one}',
  '      name: bestellt_von',
  '    - to: Lager',
  '      cardinality: {from: zero_or_many, to: exactly_one}',
  '      name: geliefert_aus',
  '  Kunde:',
  '    Domain: Vertrieb',
  '  Lager:',
  '    Domain: Logistik',
  '  Rechnung:',
  '    Domain: Finanzen',
  '    relationships:',
  '    - to: Auftrag',
  '      cardinality: {from: zero_or_many, to: exactly_one}',
  '      name: rechnet_ab',
  ''].join('\n');
await api.loadYaml(GO, 'auftrag.yaml');
api.setMode('komplett'); api.setView();

console.log('== Entf blendet die gewählte Beziehung aus ==');
{
  t('Ausgangslage: die Kante ist zu sehen', sichtbar('Auftrag', 'Kunde') && gezeichnet('Auftrag', 'Kunde'));
  S.selEdge = kante('Auftrag', 'Kunde').id; S.sel.clear(); S.selected = null; api.draw();
  taste('Delete');
  t('die Kante ist nicht mehr sichtbar', !sichtbar('Auftrag', 'Kunde'));
  t('und nicht mehr gezeichnet', !gezeichnet('Auftrag', 'Kunde'));
  t('beide Objekte bleiben im Diagramm', !S.graph.byId.get('o:Auftrag').hidden && !S.graph.byId.get('o:Kunde').hidden);
  t('die Auswahl der Kante ist aufgehoben', S.selEdge === null);
  t('die andere Kante bleibt', sichtbar('Auftrag', 'Lager'));
  t('die Positionsdatei trägt sie', api.layoutFile().kantenAusgeblendet.includes(api.edgeKey(kante('Auftrag', 'Kunde'))),
    JSON.stringify(api.layoutFile().kantenAusgeblendet));
  taste('z', {ctrlKey:true});
  t('Strg+Z holt sie zurück', sichtbar('Auftrag', 'Kunde'));
  taste('y', {ctrlKey:true});
  t('Strg+Y blendet sie wieder aus', !sichtbar('Auftrag', 'Kunde'));
}

console.log('== Der Stand überlebt Speichern und Laden ==');
{
  const stand = JSON.parse(JSON.stringify(api.layoutFile()));
  api.adoptLayoutFile(Object.assign({}, stand, {kantenAusgeblendet: []})); api.setView();
  t('ohne Eintrag ist sie wieder da', sichtbar('Auftrag', 'Kunde'));
  api.adoptLayoutFile(stand); api.setView();
  t('mit Eintrag bleibt sie aus', !sichtbar('Auftrag', 'Kunde'));
}

console.log('== Neu anordnen lässt die ausgeblendete Kante liegen ==');
{
  const n = api.rerouteEdges(S.graph.edges);
  t('neu gezogen werden nur sichtbare Kanten', n === api.visEdges().filter(e => e.from !== e.to).length,
    n + ' gezogen, ' + api.visEdges().length + ' sichtbar');
}

console.log('== „Verknüpfte Objekte ins Diagramm holen" holt alle Beziehungen zurück ==');
{
  api.addRelated('o:Auftrag');
  t('die ausgeblendete Kante ist wieder da', sichtbar('Auftrag', 'Kunde'));
}

console.log('== Dialog „Verknüpfte Objekte wählen …" ==');
{
  // Rechnung aus dem Diagramm nehmen: ihr Ziel ist dann „nicht im Diagramm"
  api.setSelection(['o:Rechnung']); taste('Delete');
  t('Rechnung ist ausgeblendet', S.graph.byId.get('o:Rechnung').hidden);
  api.setSelection(['o:Auftrag']);
  const knopf = $('detailBody').querySelector('[data-bezdlg]');
  t('der Knopf steht in den Details', !!knopf);
  klick(knopf);
  t('der Dialog ist offen', !$('bezDlg').hidden);
  t('eine Zeile je Beziehung, auch eingehend', zeilen().length === 3, zeilen().length + ' Zeilen');
  const k = zeile('Kunde'), r = zeile('Rechnung');
  t('Beziehungsname und Objekt stehen in der Zeile',
    !!k && k.querySelector('.bd-name').textContent === 'bestellt_von');
  t('eingehende Beziehung trägt ihren Namen', !!r && r.querySelector('.bd-name').textContent === 'rechnet_ab');
  t('Ziel außerhalb des Diagramms ist ausgegraut', !!r && r.classList.contains('aus') && !r.querySelector('input').checked);
  t('Ziel im Diagramm ist nicht ausgegraut und angehakt', !k.classList.contains('aus') && k.querySelector('input').checked);

  // Kunde abwählen, Rechnung anwählen
  k.querySelector('input').checked = false;
  r.querySelector('input').checked = true;
  klick('bezOk');
  t('der Dialog ist zu', $('bezDlg').hidden);
  t('die abgewählte Beziehung ist ausgeblendet', !sichtbar('Auftrag', 'Kunde'));
  t('ihr Objekt bleibt', !S.graph.byId.get('o:Kunde').hidden);
  t('das gewählte Ziel ist ins Diagramm geholt', !S.graph.byId.get('o:Rechnung').hidden);
  t('und seine Beziehung ist zu sehen', sichtbar('Rechnung', 'Auftrag'));
  t('die übrige bleibt', sichtbar('Auftrag', 'Lager'));
  taste('z', {ctrlKey:true});
  t('ein Schritt Strg+Z nimmt alles zurück',
    sichtbar('Auftrag', 'Kunde') && S.graph.byId.get('o:Rechnung').hidden);
  taste('y', {ctrlKey:true});

  api.beziehungsDialogAuf('o:Auftrag');
  t('beim nächsten Öffnen ist die ausgeblendete abgehakt', !zeile('Kunde').querySelector('input').checked
    && !zeile('Kunde').classList.contains('aus'));
  klick('bezAbbruch');
  t('Abbrechen ändert nichts', $('bezDlg').hidden && !sichtbar('Auftrag', 'Kunde'));
}

console.log('== Ein Ziel außerhalb bleibt abgewählt ohne Folgen ==');
{
  // Lager ausblenden, im Dialog nichts tun: die Kante zu Lager darf nicht als
  // ausgeblendet gemerkt werden, sonst fehlte sie, wenn Lager zurückkommt
  api.setSelection(['o:Lager']); taste('Delete');
  api.beziehungsDialogAuf('o:Auftrag');
  t('Lager steht ausgegraut und abgehakt', zeile('Lager').classList.contains('aus') && !zeile('Lager').querySelector('input').checked);
  klick('bezOk');
  t('die Kante zu Lager ist nicht gemerkt', !S.kantenAus.has(api.edgeKey(kante('Auftrag', 'Lager'))),
    JSON.stringify([...S.kantenAus]));
}

console.log('== Kontextmenü bietet den Dialog ==');
{
  api.setView();
  const kasten = $('nodes').querySelector('[data-id="o:Auftrag"]');
  if(kasten){
    dispatch(kasten, 'contextmenu', {clientX:10, clientY:10, button:2});
    t('Eintrag „Verknüpfte Objekte wählen …"', ($('ctxMenu').querySelector('[data-ctx="bezdlg"]') || {}).textContent === 'Verknüpfte Objekte wählen …');
  } else t('Kasten im Diagramm gefunden', false);
}

console.log('== Je Diagramm in der Hierarchie ==');
{
  api.loadUebersicht('Eins:\n  objekte:\n    - Auftrag\n    - Kunde\nZwei:\n  objekte:\n    - Auftrag\n    - Kunde\n');
  api.setMode('hierarchie');
  api.selectDiagram('Eins');
  t('im Diagramm Eins zu sehen', sichtbar('Auftrag', 'Kunde'));
  S.selEdge = kante('Auftrag', 'Kunde').id; taste('Delete');
  t('in Eins ausgeblendet', !sichtbar('Auftrag', 'Kunde'));
  t('gemerkt bei Eins', (S.hierKantenAus['Eins'] || []).length === 1, JSON.stringify(S.hierKantenAus));
  api.selectDiagram('Zwei');
  t('in Zwei weiter zu sehen', sichtbar('Auftrag', 'Kunde'));
  api.selectDiagram('Eins');
  t('zurück in Eins weiter aus', !sichtbar('Auftrag', 'Kunde'));
  const stand = JSON.parse(JSON.stringify(api.layoutFile()));
  t('die Positionsdatei trägt es je Diagramm',
    !!stand.hierarchie.kantenAusgeblendet && (stand.hierarchie.kantenAusgeblendet['Eins'] || []).length === 1);
}

console.log('== Umbenennen behält die ausgeblendete Beziehung ==');
{
  api.setMode('komplett'); api.setView();
  S.pflegeAn = true;
  t('in der Komplettansicht ist Auftrag→Kunde aus', !sichtbar('Auftrag', 'Kunde'));
  api.setSelection(['o:Kunde']);
  klick($('detailBody').querySelector('[data-edit]'));
  $('pfName').value = 'Kundin';
  klick('pfSave');
  t('umbenannt', !!S.model.objects.Kundin);
  t('die Beziehung bleibt ausgeblendet', !!kante('Auftrag', 'Kundin') && !sichtbar('Auftrag', 'Kundin'),
    JSON.stringify([...S.kantenAus]));
  t('auch im Diagramm Eins', (S.bereiche.hierarchie.hierKantenAus['Eins'] || []).some(k => k.includes('o:Kundin')),
    JSON.stringify(S.bereiche.hierarchie.hierKantenAus));
}

finish();
})();
