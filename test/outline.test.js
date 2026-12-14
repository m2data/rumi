/* Hierarchieprüfung: buildOutline() liest die Übersicht (Baum aus Diagrammen)
   und normalisiert sie. Ohne DOM — yaml.js + model.js + hierarchie.js. */
const fs = require('fs');
const path = require('path');
const {load} = require('./harness');

let fail = 0, pass = 0;
const t = (name, cond, info)=>{
  if(cond){ pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FEHL ' + name + (info ? '  → ' + info : '')); }
};

const {api, S} = load(['yaml.js', 'model.js', 'hierarchie.js'],
  ['buildModel', 'buildOutline', 'outlineFind', 'outlineFlat', 'renderMarkdown', 'outlineToYaml']);
const {buildModel, buildOutline, outlineFind, outlineFlat, renderMarkdown, outlineToYaml} = api;
S.hierShown = {}; S.hierText = {};   // Overlays leer für den Serializer
const has = (msgs, level, frag)=> msgs.some(m => m.level === level && (m.title + ' ' + m.body).includes(frag));

const model = buildModel(fs.readFileSync(path.join(__dirname, '..', 'models', 'willibald-attr.yaml'), 'utf8'));
const uebersicht = fs.readFileSync(path.join(__dirname, '..', 'models', 'williibald-übersicht.yaml'), 'utf8');
const {roots, messages} = buildOutline(uebersicht, model);

console.log('== Baum aus der Übersicht ==');
t('genau eine Wurzel „Übersicht“', roots.length === 1 && roots[0].name === 'Übersicht',
  roots.map(r => r.name).join(', '));
const top = roots[0] || {};
t('Wurzel hat Beschreibung', typeof top.beschreibung === 'string' && top.beschreibung.length > 0);
t('Wurzel zeigt Kunde und Bestellung', JSON.stringify(top.objekte) === JSON.stringify(['Kunde', 'Bestellung']),
  JSON.stringify(top.objekte));
t('zwei Domänen darunter', (top.kinder || []).map(k => k.name).join(',') === 'webshop,roadshow',
  (top.kinder || []).map(k => k.name).join(','));

console.log('== Verschachtelung und Kennungen ==');
const webshop = (top.kinder || []).find(k => k.name === 'webshop') || {};
t('webshop hat zwei Themen', (webshop.kinder || []).map(k => k.name).join(',') === 'Produkt,Lieferung',
  (webshop.kinder || []).map(k => k.name).join(','));
t('Kennung ist der Pfad', webshop.id === 'Übersicht›webshop', webshop.id);
const lieferung = (webshop.kinder || []).find(k => k.name === 'Lieferung') || {};
t('tiefe Kennung ist der volle Pfad', lieferung.id === 'Übersicht›webshop›Lieferung', lieferung.id);
t('Lieferadresse im Thema Lieferung', (lieferung.objekte || []).includes('Lieferadresse'),
  JSON.stringify(lieferung.objekte));

console.log('== Suche und flache Liste ==');
t('outlineFind trifft über den Pfad', !!outlineFind(roots, 'Übersicht›roadshow›Produkt'));
t('outlineFind gibt bei Unbekanntem null', outlineFind(roots, 'gibtsnicht') === null);
t('outlineFlat listet alle sechs Diagramme', outlineFlat(roots).length === 6,
  outlineFlat(roots).length + ' Diagramme');

console.log('== Prüfregeln ==');
t('ausgeliefertes Übersicht-YAML ohne unbekannte Objekte',
  !has(messages, 'warn', 'unbekannt'),
  messages.filter(m => m.level === 'warn').map(m => m.title).join(' | '));

const {messages: dm} = buildOutline(`Test:
  objekte:
    - Kunde
    - Gibtsnicht
`, model);
t('unbekanntes Objekt wird gemeldet', has(dm, 'warn', 'unbekannt'),
  dm.map(m => m.title).join(' | '));

console.log('== YAML-Rundlauf der Übersicht ==');
{
  const proj = ns => ns.map(n => ({name:n.name, beschreibung:n.beschreibung, objekte:n.objekte, kinder:proj(n.kinder)}));
  const yaml2 = outlineToYaml(roots);
  const wieder = buildOutline(yaml2, model);
  t('Struktur, Texte und Objekte überleben den Rundlauf',
    JSON.stringify(proj(roots)) === JSON.stringify(proj(wieder.roots)));
  // mehrzeiliger Text mit Raute (Markdown) muss verlustfrei zurückkommen
  S.hierText = { [top.id]: 'Zeile eins\n\nZeile zwei # mit Raute\n- Punkt' };
  const y3 = outlineToYaml(roots);
  const rt = buildOutline(y3, model);
  t('mehrzeilige Beschreibung mit Raute überlebt den Rundlauf',
    rt.roots[0].beschreibung === 'Zeile eins\n\nZeile zwei # mit Raute\n- Punkt',
    JSON.stringify(rt.roots[0].beschreibung));
  // Wie die Beschreibungen der Objekte: als Block, Zeilenumbrüche sichtbar
  S.hierText = { [top.id]: '**fett**\n\n- Punkt: x' };
  const y4 = outlineToYaml(roots);
  t('Übersichtsbeschreibung steht als Block in der Datei',
    y4.includes('  beschreibung: |\n    **fett**\n\n    - Punkt: x\n'), y4.split('\n').slice(0, 6).join('⏎'));
  t('und kommt so zurück', buildOutline(y4, model).roots[0].beschreibung === '**fett**\n\n- Punkt: x');
  S.hierText = {};
}

console.log('== Markdown-Renderer ==');
t('Überschrift wird zu <h2>', renderMarkdown('# Titel') === '<h2>Titel</h2>', renderMarkdown('# Titel'));
t('**fett** wird <strong>', renderMarkdown('a **b** c').includes('<strong>b</strong>'));
t('*kursiv* wird <em>', renderMarkdown('a *b* c').includes('<em>b</em>'));
t('Liste wird <ul><li>', renderMarkdown('- eins\n- zwei') === '<ul><li>eins</li><li>zwei</li></ul>',
  renderMarkdown('- eins\n- zwei'));
t('Link wird <a>', renderMarkdown('[x](https://e.de)').includes('<a href="https://e.de" target="_blank"'));
t('HTML wird maskiert (keine Injektion)', (()=>{
  const h = renderMarkdown('<script>alert(1)</script>');
  return h.includes('&lt;script&gt;') && !h.includes('<script>');
})());

console.log('== Quelltabellen: Diagramme der Quellsysteme ==');
{
  const {api: q, S: qs} = load(['yaml.js', 'model.js', 'hierarchie.js'],
    ['buildModel', 'buildOutline', 'quellsystemKnoten', 'outlineToYaml']);
  qs.hierShown = {}; qs.hierText = {};
  const tab = q.buildModel(fs.readFileSync(path.join(__dirname, '..', 'models', 'willibald-quelltabellen.yaml'), 'utf8'), 'quelle');
  const wurzel = q.quellsystemKnoten(tab);
  t('Wurzel „Quellsysteme" mit allen Tabellen', wurzel.name === 'Quellsysteme' && wurzel.auto && wurzel.objekte.length === 13,
    wurzel.objekte.length);
  t('je Quellsystem ein Kind, alphabetisch', wurzel.kinder.map(k => k.name).join(',') === 'Referenzdaten,Roadshow,Webshop',
    wurzel.kinder.map(k => k.name).join(','));
  const rs = wurzel.kinder.find(k => k.name === 'Roadshow');
  t('Roadshow zeigt genau seine Tabellen, qualifiziert',
    rs.objekte.slice().sort().join(',') === 'Roadshow.Bestellung_VRS,Roadshow.Position_VRS,Roadshow.VereinsPartner',
    rs.objekte.join(','));
  t('Kennungen als Pfad', rs.id === 'Quellsysteme›Roadshow' && rs.auto);

  const text = 'Gegenüberstellung:\n  beschreibung: "Webshop gegen Roadshow"\n  tabellen:\n    - Webshop.Bestellung\n    - Roadshow.Bestellung_VRS\n';
  const o = q.buildOutline(text, tab);
  t('„tabellen:" mit System.Tabelle wird gelesen', o.roots[0].objekte.join(',') === 'Webshop.Bestellung,Roadshow.Bestellung_VRS',
    o.roots[0].objekte.join(','));
  qs.mode = 'quellen';
  const aus = q.outlineToYaml([wurzel, ...o.roots]);
  t('geschrieben wird „tabellen:" mit System.Tabelle', /^  tabellen:\n {4}- Webshop\.Bestellung$/m.test(aus) && !/objekte:/.test(aus), aus);
  t('die automatischen Diagramme stehen nicht in der Datei', !/Quellsysteme|Roadshow:/.test(aus), aus);
  t('Rundlauf ergibt denselben Baum', JSON.stringify(q.buildOutline(aus, tab).roots) === JSON.stringify(o.roots));
  qs.mode = undefined;
  t('in der Hierarchie bleibt es bei „objekte:"', /objekte:/.test(q.outlineToYaml(o.roots)));

  const alt = q.buildOutline('Alt:\n  tabellen:\n    - Bestellung_VRS\n', tab);
  t('ein eindeutiger Name ohne System wird aufgelöst', alt.roots[0].objekte.join(',') === 'Roadshow.Bestellung_VRS'
    && !alt.messages.length, alt.roots[0].objekte.join(',') + ' / ' + alt.messages.map(m => m.title).join(' | '));
  const zwei = q.buildModel('SourceTables:\n  Webshop:\n    Bestellung:\n      Domain: D\n  Roadshow:\n    Bestellung:\n      Domain: D\n', 'quelle');
  const mehr = q.buildOutline('Alt:\n  tabellen:\n    - Bestellung\n', zwei);
  t('ein mehrdeutiger Name wird gemeldet', mehr.messages.length === 1 && /mehrdeutig/.test(mehr.messages[0].title)
    && /Webshop, Roadshow/.test(mehr.messages[0].body), mehr.messages.map(m => m.title + ' ' + m.body).join(' | '));
  t('und nicht gezeigt', mehr.roots[0].objekte.every(n => !zwei.objects[n]));
}

console.log('== Ohne Hierarchie: Überblick und je Domäne ein Diagramm ==');
{
  const {api: d, S: ds} = load(['yaml.js', 'model.js', 'hierarchie.js'],
    ['buildModel', 'buildOutline', 'domaenenUebersicht']);
  ds.hierShown = {}; ds.hierText = {}; ds.mode = 'hierarchie';
  const m = d.buildModel('BusinessObjects:\n  A:\n    Domain: D1\n  B:\n    Domain:\n      - D2\n      - D1\n  C:\n    desc: ohne Domäne\n');
  const text = d.domaenenUebersicht(m);
  const o = d.buildOutline(text, m);
  const r = o.roots;
  t('Wurzeln Überblick, D1, D2', r.map(n => n.name).join(',') === 'Überblick,D1,D2', r.map(n => n.name).join(','));
  t('Überblick zeigt alle Objekte', (r[0] || {}).objekte + '' === 'A,B,C', (r[0] || {}).objekte);
  t('D1 zeigt die Objekte mit D1, auch nicht führend', (r[1] || {}).objekte + '' === 'A,B', (r[1] || {}).objekte);
  t('D2 zeigt B', (r[2] || {}).objekte + '' === 'B', (r[2] || {}).objekte);
  t('Rundlauf ohne Meldungen', !o.messages.length, o.messages.map(x => x.title).join(' | '));
  t('Kennzeichnung geschrieben', /^Überblick:\n  alle_objekte: true$/m.test(text) && /^D1:\n  domäne: D1$/m.test(text), text);
  t('Kennzeichnung gelesen', r[0] && r[0].alleObjekte === true && r[1] && r[1].domaene === 'D1' && !r[0].domaene, JSON.stringify(r[0]));
  t('leeres Modell ergibt keine Diagramme', d.domaenenUebersicht(d.buildModel('BusinessObjects:\n')) === '');
  const hand = d.buildOutline('Thema:\n  domain: D1\n  objekte:\n    - A\n', m);
  t('Kennzeichnung von Hand (domain:)', hand.roots[0].domaene === 'D1' && !hand.messages.length,
    JSON.stringify(hand.roots[0]) + hand.messages.map(x => x.title).join(' | '));
}

console.log('\n' + (fail ? `${fail} Prüfung(en) fehlgeschlagen, ${pass} bestanden`
                          : `Alle ${pass} Prüfungen bestanden`));
process.exit(fail ? 1 : 0);
