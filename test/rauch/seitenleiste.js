/* Rauchtest: Breite der Seitenleiste — Ziehgriff an ihrer Kante zur
   Zeichenfläche, Grenzen, Doppelklick auf die Standardbreite. Die Breite ist
   eine reine Ansichtseinstellung: sie zählt nicht als Änderung und landet
   weder im Browser noch in den Positionsinformationen. */
const {bootApp, makeT} = require('./start');

(async ()=>{
const {S, api, win, document, dispatch, html} = await bootApp();
const {t, finish} = makeT();

const griff = document.getElementById('seitenGriff');
const seite = document.getElementById('sidebar');
const breite = ()=> seite.style.flexBasis;
const ziehen = (von, nach)=>{
  dispatch(griff, 'pointerdown', {clientX:von});
  dispatch(griff, 'pointermove', {clientX:nach});
  dispatch(griff, 'pointerup', {clientX:nach});
};

console.log('== Griff ==');
t('Griff vorhanden', !!griff);
if(!griff){ finish(); return; }
t('Griff ist ein Trenner', griff.getAttribute('role') === 'separator');

console.log('== Ziehen ==');
{
  const sauber = !api.ungesichert();
  const x0 = S.t.x;
  ziehen(268, 368);
  t('breiter gezogen', breite() === '368px', breite());
  t('Diagramm bleibt stehen', S.t.x === x0 - 100, x0 + ' → ' + S.t.x);
  t('Ziehen ist keine Änderung', !api.ungesichert() === sauber);
  dispatch(griff, 'pointermove', {clientX:500});
  t('Bewegen ohne Drücken ändert nichts', breite() === '368px', breite());
  ziehen(368, 50);
  t('Mindestbreite 220', breite() === '220px', breite());
  ziehen(220, 5000);
  t('Höchstbreite 640 (60 % von 1600, gedeckelt)', breite() === '640px', breite());
  dispatch(griff, 'dblclick');
  t('Doppelklick holt 268 zurück', breite() === '268px', breite());
  t('Diagramm wieder am Ausgangspunkt', S.t.x === x0, x0 + ' → ' + S.t.x);
}

console.log('== Inhalt bestimmt die Breite nicht ==');
/* Ein langes Wort ohne Umbruchstelle (URL, Bezeichner_mit_Unterstrichen) zog
   die Leiste früher bis aufs Mehrfache auf und ließ sie beim nächsten Objekt
   zurückspringen: als Flex-Element hatte sie min-width:auto, und das längste
   Wort setzte die Untergrenze. Das Mini-DOM rechnet kein Layout — geprüft wird
   die Regel am Rohtext, der Bedienweg an der gesetzten Breite. */
{
  const regel = (html.match(/(?:^|[}\s])aside\{[^}]*\}/) || [''])[0];
  t('Leiste hat Mindestbreite 0', /min-width:0[;}]/.test(regel), regel);
  t('lange Wörter brechen in der Leiste um', /overflow-wrap:anywhere/.test(regel), regel);

  ziehen(268, 300);
  const x0 = S.t.x;
  const [a, b] = [...S.graph.byId.values()].filter(n => n.kind === 'object').map(n => n.id);
  S.graph.byId.get(a).ref.desc = 'Langes_Wort_ohne_Umbruch_'.repeat(20);
  api.setSelection([a]);
  const lang = document.getElementById('detailBody').innerHTML.includes('Langes_Wort');
  t('Beschreibung steht im Detailbereich', lang);
  t('Breite bleibt beim Gezogenen', breite() === '300px', breite());
  api.setSelection([b]);
  t('und auch beim nächsten Objekt', breite() === '300px', breite());
  t('Diagramm unverschoben', S.t.x === x0, x0 + ' → ' + S.t.x);
  dispatch(griff, 'dblclick');
}

console.log('== Nichts gemerkt ==');
t('nichts im localStorage', win.localStorage.length === 0, Object.keys(win.localStorage._d).join(','));
t('nicht in den Positionsinformationen', !/268|640|breite/i.test(Object.keys(api.layoutFile()).join(',')));

finish();
})();
