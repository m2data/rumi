/* =====================================================================
   14 — Verknüpfte Objekte wählen
   Welche Beziehungen eines Objekts das Diagramm zeigt: eine Zeile je
   Beziehung (aus- und eingehend), mit Beziehungsname, Objekt am anderen Ende
   und Kardinalität. Ein Haken heißt „im Diagramm zu sehen". Steht das Objekt
   am anderen Ende noch nicht im Diagramm, ist die Zeile ausgegraut; ein Haken
   holt es dazu. Erst „Übernehmen" ändert — über addRelated(), in einem
   Verlaufsschritt.
   ===================================================================== */
let bdObjekt = null;            // Kennung des Objekts, dessen Beziehungen offen sind

function beziehungsDialogAuf(id){
  const A = S.graph.byId.get(id);
  if(!A || A.kind !== 'object') return;
  closeMenus();
  const kanten = S.graph.edges.filter(e => e.kind === 'rel' && (e.from === id || e.to === id));
  if(!kanten.length){ toast('Keine Beziehungen'); return; }
  bdObjekt = id;
  const aus = kantenAusSet();
  const zeilen = kanten.map(e=>{
    const anderes = S.graph.byId.get(e.from === id ? e.to : e.from);
    return {e, anderes, ein: e.from !== id};
  }).sort((a, b)=> a.ein - b.ein || a.anderes.name.localeCompare(b.anderes.name, 'de'));
  $('bezDlgTitel').textContent = 'Verknüpfte Objekte — ' + A.name;
  $('bezDlgListe').innerHTML = zeilen.map(({e, anderes, ein})=>{
    const drin = !A.hidden && !anderes.hidden;
    const an = drin && !aus.has(edgeKey(e));
    const card = esc(CARD_LABEL[e.fromCard] || e.fromCard || '?') + ' : ' + esc(CARD_LABEL[e.toCard] || e.toCard || '?');
    return `<label class="bd-zeile${drin ? '' : ' aus'}">
      <input type="checkbox" class="bd-mark" data-key="${esc(edgeKey(e))}"${an ? ' checked' : ''}>
      <span class="bd-pfeil" title="${e.from === e.to ? 'Selbstbezug' : ein ? 'eingehend' : 'ausgehend'}">${e.from === e.to ? '↻' : ein ? '←' : '→'}</span>
      <span class="bd-name">${e.label ? esc(e.label) : '<i>ohne Namen</i>'}</span>
      <span class="bd-obj">${esc(anderes.name)}</span>
      <span class="bd-card">${card}</span></label>`;
  }).join('');
  $('bezDlg').hidden = false;
}
function beziehungsDialogZu(){ bdObjekt = null; $('bezDlg').hidden = true; }

function beziehungsDialogOk(){
  const wahl = new Set([...$('bezDlgListe').querySelectorAll('.bd-mark')].filter(c => c.checked).map(c => c.dataset.key));
  const id = bdObjekt;
  beziehungsDialogZu();
  addRelated(id, wahl);
}

const bdAlle = an => $('bezDlgListe').querySelectorAll('.bd-mark').forEach(c=>{ c.checked = an; });
$('bezAlle').addEventListener('click', ()=> bdAlle(true));
$('bezKeine').addEventListener('click', ()=> bdAlle(false));
$('bezOk').addEventListener('click', beziehungsDialogOk);
$('bezAbbruch').addEventListener('click', beziehungsDialogZu);
$('bezDlg').addEventListener('click', ev=>{ if(ev.target === $('bezDlg')) beziehungsDialogZu(); });
