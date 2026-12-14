/* Rauchtest: die Ebene der Quelltabellen. Ein Schalter „Quelltabellen
   verwenden" (Vorgabe aus) gibt den Bereich frei; dort ein Baum wie die
   Hierarchie mit einem Diagramm je Quellsystem und frei angelegten
   Gegenüberstellungen, das Geschäftsobjekt als eigenes Element (einmal je
   Diagramm) und die Pflege über „Quelltabellen bearbeiten". */
const {bootApp, makeT, letzteMeldung} = require('./start');

(async ()=>{
const {S, api, document, dispatch, html} = await bootApp();
const {t, finish} = makeT();

const $ = id => document.getElementById(id);
const klick = el => dispatch(typeof el === 'string' ? $(el) : el, 'click', {});
const modusKnopf = m => document.querySelector(`.mode-btn[data-mode="${m}"]`);
const sichtbar = ()=> S.graph.nodes.filter(n => !n.hidden);
const namen = liste => liste.map(n => n.name).sort().join(',');
const menu = $('menu');
const akt = a => [...menu.querySelectorAll('button')].find(b => b.dataset.act === a);
const detail = ()=> $('detailBody');
const formularOeffnen = id =>{
  api.setSelection([id]);
  const b = detail().querySelector('[data-edit]');
  if(b) klick(b);
  return !!$('pfName');
};
const warte = async ()=>{ for(let k = 0; k < 60; k++) await Promise.resolve(); };

console.log('== Vorgabe: ausgeschaltet ==');
{
  t('der Schalter ist aus', S.quellenAn === false && $('optQuellen').getAttribute('aria-checked') === 'false');
  t('alles zu den Quelltabellen ist verborgen', !document.body.classList.contains('quellen-an'));
  t('Modus-Knopf, Dateien und Schalter tragen die Klasse dafür',
    modusKnopf('quellen').classList.contains('nur-quellen')
    && ['openQuellen','loadQuellDiagramme','saveQuellen','saveQuellDiagramme'].every(a => akt(a) && akt(a).classList.contains('nur-quellen'))
    && $('optQuellPflege').classList.contains('nur-quellen') && $('optGO').classList.contains('nur-quellen'));
  api.setMode('quellen');
  t('ohne Schalter führt der Modus in die Hierarchie', S.mode === 'hierarchie', S.mode);
  t('die Positionsinformationen tragen den Schalter mit', api.layoutFile().quelltabellen.an === false);
}

console.log('== Einschalten ==');
{
  klick('optQuellen');
  t('der Haken ist gesetzt', S.quellenAn && $('optQuellen').getAttribute('aria-checked') === 'true');
  t('der Bereich ist eingeblendet', document.body.classList.contains('quellen-an'));
  api.undo();
  t('Strg+Z schaltet wieder aus', !S.quellenAn && !document.body.classList.contains('quellen-an'));
  api.redo();
  t('Strg+Y wieder ein', S.quellenAn && document.body.classList.contains('quellen-an'));
}

console.log('== Bereich öffnen: je Quellsystem ein Diagramm ==');
{
  klick(modusKnopf('quellen'));
  t('der Modus wechselt', S.mode === 'quellen' && modusKnopf('quellen').getAttribute('aria-selected') === 'true');
  t('Baum und Werkzeugleiste stehen da', !$('hierTree').hidden && !$('hierTools').hidden);
  t('„＋ Domäne" heißt hier „＋ Diagramm"',
    $('hierTools').querySelector('[data-hact="add-top"]').textContent === '＋ Diagramm');
  const baum = $('hierTree').innerHTML;
  t('der Baum zeigt Quellsysteme, Referenzdaten, Roadshow, Webshop',
    ['Quellsysteme','Referenzdaten','Roadshow','Webshop'].every(n => baum.includes('>' + n + '<')), baum.slice(0, 200));
  t('gewählt ist „Quellsysteme" mit allen 13 Tabellen', S.hierSel === 'Quellsysteme' && sichtbar().length === 13,
    S.hierSel + ' / ' + sichtbar().length);
  klick(document.querySelector('.dnode[data-id="Quellsysteme›Roadshow"]'));
  t('Roadshow zeigt genau seine Tabellen', namen(sichtbar()) === 'Roadshow.Bestellung_VRS,Roadshow.Position_VRS,Roadshow.VereinsPartner', namen(sichtbar()));
  t('Kästen heißen System.Tabelle', $('nodes').innerHTML.includes('>Roadshow.Bestellung_VRS</text>'));
  t('die Objektliste gruppiert nach Quellsystem', /ROADSHOW/.test($('objectList').innerHTML) && /WEBSHOP/.test($('objectList').innerHTML));
  t('die Prüfung ist da und gilt den Tabellen',
    /Kategorie/.test($('msgList').innerHTML) && !/keine Quelle/.test($('msgList').innerHTML));
  api.setSelection(['o:Roadshow.Bestellung_VRS']);
  const d = detail().innerHTML;
  t('die Details nennen Tabelle, Quellsystem und Geschäftsobjekt', /QUELLTABELLE/.test(d)
    && d.includes('<dt>Tabelle</dt><dd>Bestellung_VRS</dd>') && d.includes('<dt>Quellsystem</dt><dd>Roadshow</dd>')
    && d.includes('<dt>Geschäftsobjekt</dt><dd>Bestellung</dd>'));
  S.filter = 'referenz'; api.draw();
  // Im Roadshow-Diagramm passt nichts; die Tabelle aus dem anderen System ist ausgeblendet und wird gemeldet
  t('die Suche trifft das Quellsystem', $('searchHits').textContent === '0/3 +1 ausgeblendet', $('searchHits').textContent);
  S.filter = ''; api.draw();
}

console.log('== Automatische Diagramme sind geschützt ==');
{
  global.prompt = ()=> global.__antwort;
  global.confirm = ()=> true;
  api.selectDiagram('Quellsysteme›Webshop');
  global.__antwort = 'Anders';
  api.hierAction('rename');
  t('Umbenennen geht nicht', !!S.outline.roots[0].kinder.find(k => k.id === 'Quellsysteme›Webshop'));
  api.hierAction('delete');
  t('Löschen geht nicht', S.outline.roots[0].kinder.length === 3);
  api.hierAction('add-child');
  t('kein Unterdiagramm darunter', S.outline.roots[0].kinder.every(k => !k.kinder.length));
  global.__antwort = 'Quellsysteme';
  api.hierAction('add-top');
  t('der Name „Quellsysteme" ist vergeben', S.outline.roots.filter(r => r.name === 'Quellsysteme').length === 1);
}

console.log('== Eigenes Diagramm: Gegenüberstellung ==');
{
  global.__antwort = 'Bestellung Webshop/Roadshow';
  klick($('hierTools').querySelector('[data-hact="add-top"]'));
  t('das Diagramm ist angelegt und gewählt', S.hierSel === 'Bestellung Webshop/Roadshow', S.hierSel);
  t('es ist leer', sichtbar().length === 0);
  ['o:Webshop.Bestellung', 'o:Roadshow.Bestellung_VRS'].forEach(id=>{
    const c = $('objectList').querySelector(`.ochk[data-id="${id}"]`);
    c.checked = true; dispatch(c, 'change', {});
  });
  t('über die Liste kommen Tabellen aus zwei Systemen hinein',
    namen(sichtbar()) === 'Roadshow.Bestellung_VRS,Webshop.Bestellung', namen(sichtbar()));
  const lage = S.hierSaved[S.hierSel] || {};
  t('ihre Anordnung ist gemerkt', lage['o:Webshop.Bestellung'] && lage['o:Roadshow.Bestellung_VRS']);
  const yaml = api.quellDiagrammeYaml();
  t('die Diagramm-YAML enthält es mit „tabellen:" und System.Tabelle',
    /^Bestellung Webshop\/Roadshow:/m.test(yaml)
    && yaml.includes('  tabellen:\n    - Webshop.Bestellung\n    - Roadshow.Bestellung_VRS'), yaml);
  t('aber nicht die Diagramme der Quellsysteme', !/Quellsysteme|Webshop:/.test(yaml));
  t('die Hierarchie bleibt unberührt', !/Bestellung Webshop/.test(S.bereiche.hierarchie.outlineText || ''));
}

console.log('== Geschäftsobjekt als eigenes Element ==');
{
  klick('optGO');
  t('der Haken ist gesetzt', $('optGO').getAttribute('aria-checked') === 'true');
  const g = S.graph.nodes.filter(n => n.kind === 'gobj' && !n.hidden);
  t('Bestellung genau einmal im Diagramm', g.length === 1 && g[0].id === 'g:Bestellung', g.map(n => n.id).join(','));
  const k = S.graph.edges.filter(e => e.kind === 'go' && e.to === 'g:Bestellung');
  t('verbunden mit beiden Tabellen', k.map(e => e.from).sort().join(',') === 'o:Roadshow.Bestellung_VRS,o:Webshop.Bestellung',
    k.map(e => e.from).join(','));
  const tab = ['o:Webshop.Bestellung', 'o:Roadshow.Bestellung_VRS'].map(id => S.graph.byId.get(id));
  const wirt = S.graph.byId.get(g[0].eltern);
  t('es ist Trabant einer seiner Tabellen', !!wirt && tab.includes(wirt), g[0].eltern);
  t('es steht rechts neben ihr, auf ihrer Mitte', wirt && g[0].x === wirt.x + wirt.w + 24
    && Math.abs(g[0].y + g[0].h/2 - (wirt.y + wirt.h/2)) <= 1, wirt && [g[0].x, g[0].y, wirt.x, wirt.y]);
  t('Farbe Petrol wie die anderen Elemente eigen', /\.node\.gobj \.n-head\{fill:#0E6A78\}/.test(html));
  t('wer die Tabelle bewegt, bewegt das Element mit', api.samtAnhaengseln([wirt.id]).has(g[0].id));
  t('die gelegten Tabellen bleiben liegen',
    tab.every(n => n.x === S.hierSaved[S.hierSel][n.id].x && n.y === S.hierSaved[S.hierSel][n.id].y));
  t('nicht in der Objektliste', !$('objectList').querySelector('.ochk[data-id="g:Bestellung"]'));
  t('die Legende erklärt die Kante', /Geschäftsobjekt, ohne Kardinalität/.test($('legend').innerHTML));
  api.setSelection(['g:Bestellung']);
  t('die Details nennen seine Tabellen', /QUELLTABELLEN/.test(detail().innerHTML) && /Bestellung_VRS/.test(detail().innerHTML));
  api.selectDiagram('Quellsysteme');
  t('der Haken gilt je Diagramm: im großen erst aus', !S.graph.nodes.some(n => n.kind === 'gobj')
    && $('optGO').getAttribute('aria-checked') === 'false');
  klick('optGO');
  t('im großen Diagramm je Geschäftsobjekt ein Kasten',
    S.graph.nodes.filter(n => n.kind === 'gobj' && !n.hidden).length === new Set(Object.values(S.quellModell.objects).map(o => o.bo)).size);
  {
    const algo = S.layout.algo;
    const neben = ()=> S.graph.nodes.filter(n => n.kind === 'gobj' && !n.hidden).filter(n=>{
      const p = S.graph.byId.get(n.eltern);
      return !(p && n.x === p.x + p.w + 24 && n.y < p.y + p.h && p.y < n.y + n.h);
    }).map(n => n.name);
    $('layoutMenu').querySelector('.opt[data-algo="hier"]').onclick();
    t('Hierarchisch: jedes Element steht als Trabant rechts neben seiner Tabelle', !neben().length, neben().join(','));
    $('layoutMenu').querySelector('.opt[data-algo="org"]').onclick();
    t('Organisch ebenso', !neben().length, neben().join(','));
    $('layoutMenu').querySelector('.opt[data-algo="' + algo + '"]').onclick();
  }
  api.selectDiagram('Bestellung Webshop/Roadshow');
  ['o:Webshop.Bestellung', 'o:Roadshow.Bestellung_VRS'].forEach(id=>{
    const c = $('objectList').querySelector(`.ochk[data-id="${id}"]`);
    c.checked = false; dispatch(c, 'change', {});
  });
  t('ohne seine Tabellen ist es ausgeblendet', S.graph.byId.get('g:Bestellung').hidden);
  api.undo(); api.undo();
  api.setMode('komplett');
  t('in der Komplettansicht gibt es das Element nicht', !S.graph.nodes.some(n => n.kind === 'gobj'));
  api.setMode('hierarchie');
  t('in der Hierarchie auch nicht', !S.graph.nodes.some(n => n.kind === 'gobj'));
  api.setMode('quellen');
}

console.log('== Pflege: ausgeschaltet ==');
{
  api.selectDiagram('Quellsysteme');
  api.setSelection(['o:Webshop.Kunde']);
  t('ohne den Schalter kein „Bearbeiten"', !detail().querySelector('[data-edit]'));
  t('und kein „＋ Objekt"', $('objNew').hidden);
  S.pflegeAn = true; api.renderDetails();
  t('„Geschäftsobjekte bearbeiten" gilt hier nicht', !detail().querySelector('[data-edit]'));
  S.pflegeAn = false;
}

console.log('== Pflege: Systemwechsel hängt die Tabelle um ==');
{
  klick('optQuellPflege');
  t('der Haken ist gesetzt', S.quellPflegeAn && $('optQuellPflege').getAttribute('aria-checked') === 'true');
  t('das Formular öffnet', formularOeffnen('o:Webshop.Kunde'));
  t('„Tabelle" ohne System, daneben „Quellsystem" statt „Quellen"',
    $('pfName').value === 'Kunde' && !!$('pfSystem') && !$('pfSources') && $('pfSystem').value === 'Webshop');
  t('und eine Auswahl „Geschäftsobjekt"', !!$('pfBO') && $('pfBO').value === 'Kunde');
  $('pfSystem').value = 'Roadshow';
  $('pfBO').value = 'VereinsPartner';
  klick('pfSave');
  const text = S.quellText;
  const ab = name => text.indexOf('\n  ' + name + ':\n');
  const pos = text.indexOf('\n    Kunde:\n');
  t('der Block steht jetzt unter Roadshow', pos > ab('Roadshow') && (ab('Referenzdaten') < 0 || pos < ab('Referenzdaten')),
    [ab('Webshop'), ab('Roadshow'), pos].join(' / '));
  t('und nicht mehr unter Webshop', !(pos > ab('Webshop') && pos < ab('Roadshow')));
  t('ein source_system-Feld wird nicht geschrieben', !/source_system/.test(text));
  t('die Zuordnung ist geschrieben', /\n    Kunde:\n      business_object: VereinsPartner\n/.test(text), text.slice(pos, pos + 80));
  const Q = S.quellModell.objects;
  t('die Kennung ist Roadshow.Kunde', !!Q['Roadshow.Kunde'] && !Q['Webshop.Kunde']);
  t('„references:" darauf zieht qualifiziert mit', /references: Roadshow\.Kunde\.KundeID/.test(text)
    && !/references: Webshop\.Kunde\./.test(text));
  t('keine Meldung „Ziel unbekannt" oder „Verweisziel unbekannt"',
    !S.quellModell.messages.some(m => /unbekannt/.test(m.title) && m.level === 'err'),
    S.quellModell.messages.filter(m => m.level === 'err').map(m => m.title).join(' | '));
  t('die Tabelle wandert ins Systemdiagramm Roadshow',
    S.outline.roots[0].kinder.find(k => k.name === 'Roadshow').objekte.includes('Roadshow.Kunde'));
  t('das Geschäftsobjekt-Modell bleibt unberührt', !/Roadshow/.test(S.yamlText));
  api.undo();
  t('Strg+Z nimmt es zurück', !!S.quellModell.objects['Webshop.Kunde'] && S.quellModell.objects['Webshop.Kunde'].bo === 'Kunde');
}

console.log('== Pflege: Wechsel in ein neues System ==');
{
  formularOeffnen('o:Referenzdaten.href_termintreue');
  $('pfSystem').value = 'CRM';
  klick('pfSave');
  const text = S.quellText;
  t('der Abschnitt CRM steht neu am Ende', /\n  CRM:\n    href_termintreue:\n/.test(text) && text.indexOf('\n  CRM:') > text.indexOf('\n  Roadshow:'),
    text.slice(text.indexOf('\n  CRM:'), text.indexOf('\n  CRM:') + 60));
  t('der leere Abschnitt Referenzdaten entfällt', !/\n  Referenzdaten:/.test(text));
  t('der Baum folgt', S.outline.roots[0].kinder.map(k => k.name).join(',') === 'CRM,Roadshow,Webshop',
    S.outline.roots[0].kinder.map(k => k.name).join(','));
  api.undo();
}

// Die Beschreibung des gespeicherten Objekts wird zum Block „desc: |" (gewollt);
// der Zeilenvergleich gilt dem Rest
const ohneDesc = text => { const out = []; let col = -1;
  text.split('\n').forEach(l => { const c = l.match(/^ */)[0].length;
    if(col >= 0 && (l.trim() === '' || c > col)) return; col = -1;
    if(/^\s*desc:/.test(l)){ col = c; return; } out.push(l); });
  return out; };
console.log('== Pflege: nur die geänderten Zeilen ==');
{
  const vorher = S.quellText || '';
  // leer = die eingebettete Vorlage (ohne Leerraum am Ende, plus Zeilenende)
  const basis = vorher || require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'models', 'willibald-quelltabellen.yaml'), 'utf8').replace(/\s+$/, '') + '\n';
  formularOeffnen('o:Webshop.Produkt');
  $('pfBO').value = '';
  klick('pfSave');
  const a = ohneDesc(basis), b = ohneDesc(S.quellText);
  t('die Beschreibung steht danach als Block', /\n {6}desc: \|\n {8}Beschreibt einen angebotenen Artikel/.test(S.quellText));
  t('genau eine Zeile weniger', b.length === a.length - 1, a.length + ' → ' + b.length);
  t('es fehlt nur die Zuordnung von Produkt',
    a.filter(l => !b.includes(l)).join('|') === '      business_object: Produkt', a.filter(l => !b.includes(l)).join('|'));
  t('jetzt ohne Geschäftsobjekt gemeldet', S.quellModell.messages.some(m => m.title === 'Webshop.Produkt: ohne Geschäftsobjekt'));
  api.undo();
}

console.log('== Pflege: Tabelle umbenennen ==');
{
  api.selectDiagram('Bestellung Webshop/Roadshow');
  ['o:Webshop.Bestellung', 'o:Webshop.Position'].forEach(id=>{
    const c = $('objectList').querySelector(`.ochk[data-id="${id}"]`);
    if(!c.checked){ c.checked = true; dispatch(c, 'change', {}); }
  });
  const lage = Object.assign({}, S.hierSaved[S.hierSel]['o:Webshop.Position']);
  const komplettVorher = JSON.stringify(S.saved[1]);
  formularOeffnen('o:Webshop.Position');
  $('pfName').value = 'Bestellposition';
  klick('pfSave');
  const Q = S.quellModell.objects;
  t('die Tabelle heißt neu', Q['Webshop.Bestellposition'] && !Q['Webshop.Position']);
  t('im Kopf steht nur der Tabellenname', /\n    Bestellposition:\n/.test(S.quellText));
  t('„to:" zieht mit', Q['Webshop.Bestellung'].rels.some(r => r.to === 'Webshop.Bestellposition'));
  t('„references:" zieht mit', Object.values(Q).every(o => o.attrs.every(a => !/^Webshop\.Position\./.test(a.ref || ''))));
  t('die gleichnamige Tabelle der Roadshow bleibt', !!Q['Roadshow.Position_VRS']);
  const dy = api.quellDiagrammeYaml();
  t('die Diagramm-YAML zieht mit', dy.includes('- Webshop.Bestellposition') && !dy.includes('- Webshop.Position\n'), dy);
  const neu = S.hierSaved['Bestellung Webshop/Roadshow']['o:Webshop.Bestellposition'];
  t('die Anordnung bleibt', neu && neu.x === lage.x && neu.y === lage.y, JSON.stringify(neu) + ' / ' + JSON.stringify(lage));
  t('die Komplettansicht der Geschäftsobjekte bleibt unberührt', JSON.stringify(S.saved[1]) === komplettVorher);
  t('das Geschäftsobjekt Position heißt weiter so', !!S.model.objects.Position);
  api.undo();
}

console.log('== Pflege: Punkt im Namen ==');
{
  const vorher = S.quellText;
  formularOeffnen('o:Webshop.Kunde');
  $('pfName').value = 'A.B';
  klick('pfSave');
  t('wird abgelehnt, nichts geändert', S.quellText === vorher && !!S.quellModell.objects['Webshop.Kunde']);
  $('pfName').value = 'Kunde';
  $('pfSystem').value = 'Web.shop';
  klick('pfSave');
  t('auch im Quellsystem', S.quellText === vorher);
  klick('pfCancel');
}

console.log('== Pflege: anlegen und löschen ==');
{
  api.selectDiagram('Quellsysteme');
  api.pflegeObjektNeu('Neu_Tab');
  t('ohne System wird nichts angelegt', !Object.keys(S.quellModell.objects).some(n => /Neu_Tab/.test(n)));
  api.pflegeObjektNeu('Roadshow.Neu_Tab');
  const text = S.quellText;
  t('eine neue Tabelle ist angelegt', !!S.quellModell.objects['Roadshow.Neu_Tab']);
  t('sie steht im Abschnitt Roadshow', text.indexOf('\n    Neu_Tab:') > text.indexOf('\n  Roadshow:')
    && text.indexOf('\n    Neu_Tab:') < text.indexOf('\n  Referenzdaten:'));
  t('und gleich im Formular', S.pflege === 'o:Roadshow.Neu_Tab' && $('pfSystem').value === 'Roadshow');
  global.confirm = ()=> true;
  api.pflegeObjektWeg('Roadshow.Neu_Tab');
  t('und wieder gelöscht', !S.quellModell.objects['Roadshow.Neu_Tab'] && !/Neu_Tab/.test(S.quellText));
  t('das Geschäftsobjekt-Modell blieb dabei unberührt', !/Neu_Tab/.test(S.yamlText));
}

console.log('== Zwei gleichnamige Tabellen ==');
// Ab hier werden eigene Tabellendateien geladen: die Frage nach verwaisten
// Geschäftsobjekten verneinen, damit das Modell für die Folgeabschnitte bleibt
global.confirm = ()=> false;
{
  const vorher = S.quellText, name = S.quellFileName;
  api.loadQuellen([
    'SourceTables:',
    '  Webshop:',
    '    Bestellung:',
    '      business_object: Bestellung',
    '      relationships:',
    '      - to: Roadshow.Bestellung',
    '  Roadshow:',
    '    Bestellung:',
    '      business_object: Bestellung',
    ''
  ].join('\n'), 'zwei.yaml');
  t('beide Tabellen sind da', Object.keys(S.quellModell.objects).join(',') === 'Webshop.Bestellung,Roadshow.Bestellung',
    Object.keys(S.quellModell.objects).join(','));
  api.selectDiagram('Quellsysteme');
  t('beide im Diagramm „Quellsysteme"', namen(sichtbar().filter(n => !n.abgeleitet)) === 'Roadshow.Bestellung,Webshop.Bestellung',
    namen(sichtbar()));
  t('die Kante zwischen ihnen wird gezeichnet', S.graph.edges.some(e => e.kind === 'rel'
    && e.from === 'o:Webshop.Bestellung' && e.to === 'o:Roadshow.Bestellung'));
  api.selectDiagram('Quellsysteme›Webshop');
  t('im Systemdiagramm Webshop nur die eine', namen(sichtbar().filter(n => !n.abgeleitet)) === 'Webshop.Bestellung');
  t('das Geschäftsobjekt-Element einmal, mit beiden verbunden', (()=>{
    api.selectDiagram('Quellsysteme');
    return S.graph.nodes.filter(n => n.kind === 'gobj' && !n.hidden).length === 1
      && S.graph.edges.filter(e => e.kind === 'go' && !S.graph.byId.get(e.from).hidden && !S.graph.byId.get(e.to).hidden).length === 2;
  })());
  api.loadQuellen(vorher || require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'models', 'willibald-quelltabellen.yaml'), 'utf8'), name);
}

console.log('== Mehr als 20 Tabellen: je Tabelle ein Geschäftsobjekt-Element ==');
{
  const vorher = S.quellText, name = S.quellFileName;
  const zeilen = ['SourceTables:', '  Webshop:'];
  for(let i = 1; i <= 21; i++) zeilen.push('    Bestellung' + i + ':', '      business_object: Bestellung');
  api.loadQuellen(zeilen.concat('').join('\n'), 'viele.yaml');
  api.selectDiagram('Quellsysteme');
  const go = ()=> S.graph.nodes.filter(n => n.kind === 'gobj' && !n.hidden);
  t('21 Tabellen im Bild', sichtbar().filter(n => n.kind === 'object').length === 21);
  t('je Tabelle ein eigenes Element', go().length === 21
    && new Set(go().map(n => n.eltern)).size === 21, go().length);
  t('der gemeinsame Kasten ist verborgen', S.graph.byId.get('g:Bestellung').hidden);
  t('jedes steht rechts neben seiner Tabelle', go().every(n=>{
    const p = S.graph.byId.get(n.eltern);
    return n.x === p.x + p.w + 24 && n.y < p.y + p.h && p.y < n.y + n.h;
  }));
  t('je Element genau eine sichtbare Kante', go().every(n =>
    S.graph.edges.filter(e => e.to === n.id && !S.graph.byId.get(e.from).hidden).length === 1));
  const c = $('objectList').querySelector('.ochk[data-id="o:Webshop.Bestellung21"]');
  c.checked = false; dispatch(c, 'change', {});
  t('bei 20 Tabellen wieder ein gemeinsamer Kasten', go().length === 1 && go()[0].id === 'g:Bestellung',
    go().map(n => n.id).slice(0, 3).join(','));
  api.undo();
  t('Strg+Z: wieder je Tabelle eines', go().length === 21, go().length);
  api.loadQuellen(vorher, name);
}

console.log('== Flache Datei vom 2026-10-07 pflegen ==');
{
  const vorher = S.quellText, name = S.quellFileName;
  const flach = [
    'SourceTables:',
    '  Bestellung:',
    '    source_system: Webshop',
    '    business_object: Bestellung',
    '    relationships:',
    '    - to: Position',
    '  Position:',
    '    source_system: Webshop',
    '    business_object: Position',
    ''
  ].join('\n');
  api.loadQuellen(flach, 'flach.yaml');
  t('wird gelesen', Object.keys(S.quellModell.objects).join(',') === 'Webshop.Bestellung,Webshop.Position');
  t('der unqualifizierte Verweis trifft', S.quellModell.objects['Webshop.Bestellung'].rels[0].to === 'Webshop.Position');
  api.selectDiagram('Quellsysteme');
  formularOeffnen('o:Webshop.Position');
  $('pfBO').value = 'Kunde';
  klick('pfSave');
  const a = flach.split('\n'), b = S.quellText.split('\n');
  t('nur die Zuordnung ist geändert', b.length === a.length
    && a.filter(l => !b.includes(l)).join('|') === '    business_object: Position'
    && b.filter(l => !a.includes(l)).join('|') === '    business_object: Kunde',
    b.filter(l => !a.includes(l)).join('|'));
  formularOeffnen('o:Webshop.Position');
  $('pfName').value = 'Pos';
  klick('pfSave');
  t('umbenannt bleibt die Form flach', /\n  Pos:\n    source_system: Webshop\n/.test(S.quellText), S.quellText);
  t('der unqualifizierte Verweis zieht mit', !!S.quellModell.objects['Webshop.Pos']
    && S.quellModell.objects['Webshop.Bestellung'].rels[0].to === 'Webshop.Pos');
  api.loadQuellen(vorher || require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'models', 'willibald-quelltabellen.yaml'), 'utf8'), name);
}

console.log('== Umbenennen eines Geschäftsobjekts zieht die Zuordnung mit ==');
{
  api.setMode('komplett');
  S.pflegeAn = true;
  formularOeffnen('o:Bestellung');
  $('pfName').value = 'Auftrag';
  klick('pfSave');
  const Q = S.quellModell.objects;
  t('das Geschäftsobjekt heißt neu', !!S.model.objects.Auftrag);
  t('beide Tabellen sind ihm weiter zugeordnet',
    Q['Webshop.Bestellung'].bo === 'Auftrag' && Q['Roadshow.Bestellung_VRS'].bo === 'Auftrag');
  t('die Tabellen selbst heißen weiter so', !!Q['Webshop.Bestellung'] && !Q['Webshop.Auftrag']);
  t('keine Meldung „Geschäftsobjekt unbekannt"', !S.quellModell.messages.some(m => m.group === 'Geschäftsobjekt unbekannt'));
  t('ein Feld mit Kommentar behält ihn',
    api.quellBoUmbenennen('SourceTables:\n  S:\n    T:\n      business_object: A  # wichtig\n', 'A', 'B')
      === 'SourceTables:\n  S:\n    T:\n      business_object: B  # wichtig\n');
  t('ein gleichnamiger Wert anderswo bleibt',
    /desc: A/.test(api.quellBoUmbenennen('SourceTables:\n  S:\n    T:\n      desc: A\n      business_object: A\n', 'A', 'B')));
  api.undo();
  S.pflegeAn = false;
  t('Strg+Z nimmt beides zurück', !!S.model.objects.Bestellung && S.quellModell.objects['Webshop.Bestellung'].bo === 'Bestellung');
  api.setMode('quellen');
}

console.log('== Laden und Speichern ==');
{
  const geladen = [];
  const echtesElement = document.createElement;
  document.createElement = tag=>{ const el = echtesElement(tag); if(tag === 'a') geladen.push(el); return el; };
  const letzter = ()=> geladen.length ? geladen[geladen.length-1].download : '(keiner)';
  akt('saveQuellen').click();
  t('Quelltabellen heißen nach dem Modell mit _quellen', letzter() === S.modellName + '_quellen.yaml', letzter());
  akt('saveQuellDiagramme').click();
  t('die Diagramme mit _quellhier', letzter() === S.modellName + '_quellhier.yaml', letzter());
  document.createElement = echtesElement;

  const gerufen = [];
  ['quellInput','quellDiagInput'].forEach(id => $(id).onclick = ()=> gerufen.push(id));
  akt('openQuellen').click(); akt('loadQuellDiagramme').click();
  t('jeder Lade-Knopf öffnet sein Dateifeld', gerufen.join(',') === 'quellInput,quellDiagInput', gerufen.join(','));

  const fuettern = async (id, name, text)=>{
    const feld = $(id);
    feld.files = [{name, text: ()=> Promise.resolve(text)}];
    dispatch(feld, 'change', {});
    await warte();
  };
  await fuettern('quellInput', 'crm-tabellen.yaml',
    'SourceTables:\n  SAP:\n    KNA1:\n      business_object: Kunde\n    ADRC:\n      Domain: CRM\n');
  t('die geladene Datei ersetzt die Tabellen', Object.keys(S.quellModell.objects).join(',') === 'SAP.KNA1,SAP.ADRC',
    Object.keys(S.quellModell.objects).join(','));
  t('der Dateiname wird übernommen', S.quellFileName === 'crm-tabellen.yaml');
  t('der Baum folgt: ein Diagramm SAP', S.outline.roots[0].kinder.map(k => k.name).join(',') === 'SAP');
  t('das Geschäftsobjekt-Modell bleibt', Object.keys(S.model.objects).length === 11);
  await fuettern('quellInput', 'kaputt.yaml', 'BusinessObjects:\n  X:\n');
  t('eine unlesbare Datei lässt den Stand stehen', S.quellFileName === 'crm-tabellen.yaml');
  await fuettern('quellDiagInput', 'd.yaml', 'Vergleich:\n  tabellen:\n    - SAP.KNA1\n');
  t('die Diagramme werden ersetzt', S.outline.roots.map(r => r.name).join(',') === 'Quellsysteme,Vergleich',
    S.outline.roots.map(r => r.name).join(','));
  t('die Hierarchie bleibt', /Übersicht/.test(S.bereiche.hierarchie.outlineText));
  const diagVorher = S.bereiche.quellen.outlineText;
  await fuettern('quellDiagInput', 'go.yaml', 'BusinessObjects:\n  Kunde:\n    Domain: D\n');
  t('eine Geschäftsobjekt-Datei als Diagramme: Meldung',
    /Quelltabellen-Diagramme nicht geladen/.test($('toast').textContent) && /Geschäftsobjekt-Datei/.test($('toast').textContent),
    $('toast').textContent);
  t('… und die Diagramme bleiben', S.bereiche.quellen.outlineText === diagVorher
    && S.outline.roots.map(r => r.name).join(',') === 'Quellsysteme,Vergleich');
}

console.log('== Sitzung und Stand ==');
{
  api.selectDiagram('Vergleich');
  const lage = JSON.stringify(S.hierSaved.Vergleich);
  // Das Mini-DOM wirft <script>-Blöcke weg; der Platzhalter wird nachgereicht (wie in sitzung.js)
  const baked = document.createElement('script');
  baked.setAttribute('id', 'bakedState'); baked.setAttribute('type', 'application/json');
  baked.textContent = 'null';
  document.body.appendChild(baked);
  const html = api.standAlsHtml();
  const roh = (html.match(/<script id="bakedState" type="application\/json">([\s\S]*?)<\/script>/) || [])[1] || 'null';
  const p = JSON.parse(roh) || {quelltabellen:{anordnung:{}}};
  t('der Stand trägt die Quelltabellen mit', /KNA1/.test(p.quellYaml) && p.quellFileName === 'crm-tabellen.yaml');
  t('und Schalter, Diagramme und Anordnung', p.quelltabellen.an === true && p.quelltabellen.pflegeAn === true
    && /Vergleich/.test(p.quelltabellen.uebersichtText) && JSON.stringify(p.quelltabellen.anordnung.Vergleich) === lage);
  // Derselbe Weg wie boot() mit eingebackenem Stand: loadYaml mit dem Stand als Vorgabe
  const neu = await bootApp();
  await neu.api.loadYaml(p.yaml, p.fileName, p); await warte();
  t('nach dem Öffnen sind die Tabellen wieder da', Object.keys(neu.S.quellModell.objects).join(',') === 'SAP.KNA1,SAP.ADRC');
  t('und die Schalter', neu.S.quellenAn && neu.S.quellPflegeAn && neu.document.body.classList.contains('quellen-an'));
  neu.api.setMode('quellen'); neu.api.selectDiagram('Vergleich');
  t('und die Anordnung des eigenen Diagramms', JSON.stringify(neu.S.hierSaved.Vergleich) === lage);
}

console.log('== Ältere Positionsinformationen ==');
{
  const alt = api.layoutFile();
  delete alt.quelltabellen;
  alt.elemente = {quelle:false, domaene:false};
  S.quellenAn = false;
  api.adoptLayoutFile(alt);
  t('ohne den Schlüssel bleibt der Schalter, wie er ist', S.quellenAn === false);
  t('der alte Satz gilt der Komplettansicht, das Geschäftsobjekt-Element ist aus', S.elementeKomplett.geschaeftsobjekt === false);
  S.quellenAn = true;
}

console.log('== Ausschalten im Bereich ==');
{
  api.setMode('quellen');
  klick('optQuellen');
  t('führt in die Hierarchie', S.mode === 'hierarchie' && !document.body.classList.contains('modus-quellen'));
  t('der Bereich ist wieder verborgen', !document.body.classList.contains('quellen-an'));
  t('die Hierarchie zeigt ihre Objekte', S.graph.nodes.some(n => !n.hidden && n.name === 'Kunde'));
}

console.log('== Quelltabellen löschen: die Herkunft geht mit ==');
{
  const da = n => !!S.quellModell.objects[n];
  const zeile = id => [...$('objectList').querySelectorAll('button')].find(b => b.dataset.id === id);
  const reiter = ()=> document.querySelector('.sidetab[aria-selected="true"]').dataset.pane;
  const go = ()=> S.model.objects;
  const TABELLEN = ['SourceTables:',
    '  Alt:', '    Kunde:', '      business_object: Kunde', '      Domain: D', '      desc: Text aus Alt.',
    '      attributes:', '      - name: ID', '        type: int', '      - name: Ort', '        type: text',
    '    Lager:', '      business_object: Lager', '      attributes:', '      - name: LID', '        type: int',
    '  Shop:', '    Auftrag:', '      business_object: Auftrag', '      attributes:', '      - name: Nr', '        type: int',
    '      relationships:', '      - to: Alt.Kunde', '        name: von',
    '    Kunde:', '      business_object: Kunde', '      attributes:', '      - name: ID', '        type: int', ''].join('\n');
  let frage = '';
  global.confirm = ()=> false;
  await api.loadYaml('BusinessObjects:\n  Rest:\n    Domain: D\n', 'herkunft.yaml');
  S.quellenAn = true; S.quellPflegeAn = true;
  api.loadQuellen(TABELLEN, 'herkunft-q.yaml');
  api.setMode('quellen');
  t('Ausgangslage: Herkunft aus Alt.Kunde steht da', go().Kunde.tabQuellen.includes('Alt.Kunde') && /--->aus Alt.Kunde/.test(go().Kunde.desc)
    && go().Auftrag.rels[0].quellen.join() === 'Shop.Auftrag→Alt.Kunde', S.yamlText);
  const vorGo = S.yamlText, vorQ = S.quellText;
  dispatch(document.querySelector('.sidetab[data-pane="objects"]'), 'click', {});
  global.confirm = f => { frage = f; return true; };

  // einzeln
  dispatch(zeile('o:Alt.Kunde'), 'contextmenu', {clientX:5, clientY:5});
  dispatch($('ctxMenu').querySelector('[data-ctx="delete"]'), 'click', {});
  const k = go().Kunde;
  t('die Tabelle ist weg, der Reiter bleibt', !da('Alt.Kunde') && da('Alt.Lager') && reiter() === 'objects', reiter());
  t('die Rückfrage nennt die Geschäftsobjekte', /2 Geschäftsobjekt/.test(frage) && /Kunde/.test(frage) && /Auftrag/.test(frage), frage);
  t('keine Herkunft mehr im Modelltext', !S.yamlText.includes('Alt.Kunde'), S.yamlText);
  t('Objekt, Attribute, Text und die andere Quelle bleiben', k && k.attrs.map(a => a.name).join() === 'ID,Ort'
    && k.desc.trim() === 'Text aus Alt.' && k.tabQuellen.join() === 'Shop.Kunde'
    && k.attrs[0].quellen.join() === 'Shop.Kunde.ID' && !k.attrs[1].quellen.length, S.yamlText);
  t('die Beziehung bleibt ohne Herkunft', go().Auftrag.rels.length === 1 && !go().Auftrag.rels[0].quellen.length);
  t('nichts anderes ändert sich: Lager behält seine Herkunft', go().Lager.tabQuellen.join() === 'Alt.Lager');
  api.undo();
  t('ein Strg+Z bringt Tabelle und Herkunft zurück', S.quellText === vorQ && S.yamlText === vorGo);
  api.redo();
  api.setMode('komplett');
  t('die Prüfung meldet keine fehlende Quelltabelle', !/Quelltabelle fehlt/.test($('msgList').innerHTML));
  api.setMode('quellen');
  for(let i = 0; i < 5 && S.quellText !== vorQ; i++) api.undo();       // der Moduswechsel kann selbst ein Schritt sein

  // mehrere, ein ganzes System
  dispatch(document.querySelector('.sidetab[data-pane="objects"]'), 'click', {});
  $('objDel').click();
  const alt = [...$('objectList').querySelectorAll('.gtools')].find(g => /ALT/.test(g.closest('li').innerHTML));
  klick(alt.querySelector('[data-on="1"]'));
  t('„alle" am Quellsystem wählt dessen Tabellen', $('objDel').textContent === 'Löschen (2)', $('objDel').textContent);
  const bleibt = sichtbar().filter(n => !/^Alt\./.test(n.name)).map(n => n.id).join();
  $('objDel').click();
  t('der Reiter und die übrigen im Diagramm bleiben', reiter() === 'objects' && $('objDelAb').hidden && sichtbar().map(n => n.id).join() === bleibt);
  t('beide weg, der leere Systemabschnitt entfällt', !da('Alt.Kunde') && !da('Alt.Lager') && !/^  Alt:/m.test(S.quellText) && da('Shop.Kunde'), S.quellText);
  t('alle Geschäftsobjekte stehen noch, ohne Herkunft aus Alt', go().Kunde && go().Lager && !/Alt\./.test(S.yamlText.replace('aus Alt.', '')), S.yamlText);
  api.undo();

  // Gelöschtes Geschäftsobjekt entsteht nicht neu
  api.setMode('komplett'); S.pflegeAn = true;
  $('objDel').click();
  klick(zeile('o:Lager'));
  $('objDel').click();
  t('die Rückfrage warnt vor der nächsten Übernahme', /Übernahme legt wieder an: Lager/.test(frage), frage);
  api.setMode('quellen');
  api.pflegeObjektWeg('Alt.Kunde');
  t('das Löschen einer Tabelle legt kein Geschäftsobjekt an', !go().Lager && !da('Alt.Kunde'));

  S.quellPflegeAn = false;
  api.pflegeObjektWeg(['Shop.Kunde']);
  t('ohne „Quelltabellen bearbeiten" wird nichts gelöscht', da('Shop.Kunde'));
  api.setMode('komplett');
}

console.log('== Quelltabellen löschen: source_systems geht mit ==');
{
  const tab = (n, bo, mehr = [])=> ['    ' + n + ':', '      business_object: ' + bo, '      attributes:', '      - name: ID', '        type: int', ...mehr];
  const TABELLEN = ['SourceTables:', '  Alt:', ...tab('Kunde', 'Kunde'), ...tab('Wohnort', 'Kunde'), ...tab('Vorlage', 'Vorlage'),
    '  Shop:', ...tab('Kunde', 'Kunde'), ...tab('Auftrag', 'Auftrag', ['      relationships:', '      - to: Alt.Kunde', '        name: von']), ''].join('\n');
  const q = n => S.model.objects[n].sources.join();
  let frage = '';
  global.confirm = ()=> false;
  await api.loadYaml('BusinessObjects:\n  Kunde:\n    source_systems:\n    - name: Alt\n      overlap_group: 1\n    - name: Shop\n      overlap_group: 1\n    - Altsystem\n'
    + '  Auftrag:\n    source_systems:\n    - Alt\n', 'systeme.yaml');
  api.loadQuellen(TABELLEN, 'systeme-q.yaml');
  S.quellenAn = true; S.quellPflegeAn = true;
  api.setMode('quellen');
  const vor = S.yamlText;
  t('Ausgangslage', q('Kunde') === 'Alt,Shop,Altsystem' && q('Auftrag') === 'Alt,Shop', q('Kunde') + ' / ' + q('Auftrag'));
  api.pflegeObjektWeg('Alt.Wohnort');
  t('bleibt eine Tabelle des Systems, bleibt source_systems', q('Kunde') === 'Alt,Shop,Altsystem', q('Kunde'));
  api.pflegeObjektWeg('Alt.Kunde');
  t('mit der letzten geht das System, der Rest bleibt', q('Kunde') === 'Shop,Altsystem', q('Kunde'));
  t('die Gruppe mit nur einer Quelle entfällt', !/overlap_group/.test(S.yamlText) && !Object.keys(S.model.objects.Kunde.quellGruppe).length, S.yamlText);
  t('nur Beziehungsziel: source_systems unverändert', q('Auftrag') === 'Alt,Shop', q('Auftrag'));
  api.undo(); api.undo();
  t('Strg+Z stellt den Text wieder her', S.yamlText === vor);
  api.pflegeObjektWeg(['Alt.Kunde', 'Alt.Wohnort']);
  t('beide zusammen ebenso', q('Kunde') === 'Shop,Altsystem', q('Kunde'));

  // nur über business_object verknüpft, nie übernommen
  S.yamlText = 'BusinessObjects:\n  Vorlage:\n    source_systems:\n    - Alt\n    - Shop\n';
  S.model = api.buildModel(S.yamlText);
  global.confirm = f => { frage = f; return true; };
  api.setMode('quellen');
  dispatch([...$('objectList').querySelectorAll('button')].find(b => b.dataset.id === 'o:Alt.Vorlage'), 'contextmenu', {clientX:5, clientY:5});
  dispatch($('ctxMenu').querySelector('[data-ctx="delete"]'), 'click', {});
  t('auch ohne Table_Sources geht das System', q('Vorlage') === 'Shop', S.yamlText);
  t('die Rückfrage nennt Herkunft und Quellsystem', /Herkunft und Quellsystem.*Vorlage/.test(frage), frage);
  api.setMode('komplett');
}

console.log('== Geschäftsobjekt an der Quelltabelle eintippen ==');
{
  global.confirm = ()=> false;
  await api.loadYaml('BusinessObjects:\n  Kunde:\n    Domain: D\n  Ware:\n    Domain: D\n', 'eintippen.yaml');
  api.loadQuellen('SourceTables:\n  Shop:\n    Rueck:\n      attributes:\n      - name: ID\n    Alt:\n      business_object: "A: B"\n', 'eintippen-q.yaml');
  S.quellenAn = true; S.quellPflegeAn = true;
  api.setMode('quellen');
  const id = 'o:Shop.Rueck', bo = ()=> S.quellModell.objects['Shop.Rueck'].bo || '';
  const speichere = wert => { formularOeffnen(id); $('pfBO').value = wert; klick('pfSave'); };
  formularOeffnen(id);
  t('das Feld ist ein Textfeld mit allen Geschäftsobjekten als Vorschlag', detail().innerHTML.includes('<input id="pfBO"')
    && $('pfBO').getAttribute('list') === 'pfBOListe'
    && [...$('pfBOListe').querySelectorAll('option')].map(o => o.getAttribute('value')).join() === 'Kunde,Ware');
  const vorText = S.quellText;
  $('pfBO').value = 'A: C';
  klick('pfSave');
  t('unzulässige Zeichen werden abgewiesen, die Eingabe bleibt', S.quellText === vorText && S.pflege === id && $('pfBO').value === 'A: C');
  $('pfBO').value = ' Retoure ';
  klick('pfSave');
  t('ein neuer Name ist zugeordnet', bo() === 'Retoure' && /business_object: Retoure\n/.test(S.quellText), S.quellText);
  t('angelegt wird dabei nichts', !S.model.objects.Retoure);
  t('die Meldung nennt die Übernahme', /„Retoure.{1,6} legt erst die Übernahme an/.test($('toast').textContent), $('toast').textContent);
  api.setMode('komplett');
  t('die Prüfung meldet „noch nicht übernommen"', /noch nicht übernommen/.test($('msgList').innerHTML) && /Retoure/.test($('msgList').innerHTML), $('msgList').innerHTML);
  api.setMode('quellen');
  formularOeffnen(id);
  t('der neue Name steht beim nächsten Öffnen im Feld', $('pfBO').value === 'Retoure');
  for(let i = 0; i < 5 && S.quellText !== vorText; i++) api.undo();
  t('Strg+Z nimmt die Zuordnung zurück', S.quellText === vorText && !bo());

  speichere('Kunde');
  t('ein vorhandenes lässt sich ebenso eintippen', bo() === 'Kunde' && !/Übernahme/.test(letzteMeldung(document)), letzteMeldung(document));
  speichere('');
  t('leer heißt keine Zuordnung', !bo() && !/Rueck:\n(?:      .*\n)*      business_object/.test(S.quellText), S.quellText);

  formularOeffnen('o:Shop.Alt');
  $('pfDesc').value = 'neu';
  klick('pfSave');
  t('ein älterer unzulässiger Name hindert das Speichern nicht', S.quellModell.objects['Shop.Alt'].desc === 'neu' && S.quellModell.objects['Shop.Alt'].bo === 'A: B');

  speichere('Retoure');
  api.uebernahmeAusfuehren();
  t('die Übernahme legt das eingetippte Objekt an', !!S.model.objects.Retoure && S.model.objects.Retoure.tabQuellen.join() === 'Shop.Rueck');
}

finish();
})().catch(e=>{ console.error(e); process.exit(1); });
