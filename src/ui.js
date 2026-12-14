/* =====================================================================
   7 — Ansicht wechseln, Anordnung merken
   ===================================================================== */
/* Die Komplettansicht (neu) aufbauen. Früher gab es drei Ansichten; die
   Ablagen behalten den Schlüssel 1 (S.view), damit ältere Dateien gelten. */
function setView({autoFit = true} = {}){
  S.graph = makeGraph(S.model);
  S.graph.nodes.forEach(n=>{ n.hidden = S.hidden.has(n.id); });
  const saved = S.saved[S.view] || {};
  const known = S.graph.nodes.filter(n => saved[n.id]);
  if(known.length === S.graph.nodes.length && known.length){
    S.graph.nodes.forEach(n=>{ n.x = saved[n.id].x; n.y = saved[n.id].y; });
    applyRoutes();
  } else if(known.length){
    // Nur einzelne Kästen sind neu (Objekt angelegt, Delta eingespielt,
    // Quelle/Domäne eingeschaltet): das Gelegte bleibt liegen — samt
    // Kantenzügen. Ein volles Auto-Layout warf hier jeden von Hand gezogenen
    // Zug weg, weil applyAutoLayout die Knicke löscht und persist() gleich
    // darauf den leeren Stand merkt. Anhängsel kommen rechts an ihr Objekt.
    known.forEach(n=>{ n.x = saved[n.id].x; n.y = saved[n.id].y; });
    applyRoutes();
    const neu = S.graph.nodes.filter(n => !saved[n.id]);
    const neuObj = neu.filter(n => !n.eltern && !n.hidden);
    if(neuObj.length){
      platziereNeue(neuObj, known);
      separate(visNodes().filter(n => !n.eltern));
    }
    platziereAnhaengsel(S.graph, neu);
    persist();
  } else {
    applyAutoLayout(S.graph);
    persist();
  }
  S.sel = new Set([...S.sel].filter(id => S.graph.byId.has(id)));
  if(S.selected && !S.graph.byId.has(S.selected)) S.selected = [...S.sel].pop() || null;
  S.selEdge = null;
  draw();
  renderObjectList();
  renderDetails();
  renderLegend();
  renderHerkunft();
  renderContentMenu();
  updateAlignBar();
  persist();
  if(autoFit) fit();
}

function applyAutoLayout(g){
  // Ausgeblendete Knoten bleiben liegen, wo sie waren, und reißen keine Lücke
  const nodes = visNodes(), edges = visEdges();
  if(!nodes.length) return;
  g.edges.forEach(e=>{ e.bends = null; e.ortho = false; e.portFrom = null; e.portTo = null; });
  const algo = ALGOS[S.layout.algo] || ALGOS.hier;
  runByComponent(nodes, edges, algo.dir ? S.layout.dir : 'TB', algo.fn);
  spreadLabels();                          // überlappende Beziehungs-Labels entzerren
}

const layoutFile = ()=> ({
  version: 5,
  verfahren: S.layout,
  ansichten: S.saved,
  kantenzuege: S.routes,
  inhalt: S.content,
  ausgeblendet: [...S.hidden],
  kantenAusgeblendet: [...S.kantenAus],
  pflegeAn: S.pflegeAn,
  zusatzfelder: S.zusatzAn,
  schreibweisen: S.schreibweisen,
  lizenzhinweis: S.lizenzAn,
  elemente: S.elementeKomplett,              // die der Diagramme stehen bei ihrem Baum
  uebersichtText: S.bereiche.hierarchie.outlineText,
  hierarchie: baumAblage(S.bereiche.hierarchie),
  // Seit den Quelltabellen; fehlt der Schlüssel (ältere Datei), gelten die Vorgaben
  quelltabellen: Object.assign({an: S.quellenAn, pflegeAn: S.quellPflegeAn,
    uebersichtText: S.bereiche.quellen.outlineText}, baumAblage(S.bereiche.quellen))
});
const baumAblage = B => ({anordnung: B.hierSaved, kantenzuege: B.hierRoutes, sichtbar: B.hierShown, text: B.hierText,
  elemente: B.hierElemente, kantenAusgeblendet: B.hierKantenAus});
function baumUebernehmen(B, a){
  B.hierSaved = a.anordnung || {};
  B.hierRoutes = a.kantenzuege || {};
  B.hierShown = a.sichtbar || {};
  B.hierKantenAus = a.kantenAusgeblendet && typeof a.kantenAusgeblendet === 'object' ? a.kantenAusgeblendet : {};
  B.hierText = a.text || {};
  // Ältere Dateien kennen nur den einen Satz der Komplettansicht: Diagramme ohne Elemente
  B.hierElemente = Object.fromEntries(Object.entries(a.elemente && typeof a.elemente === 'object' ? a.elemente : {})
    .map(([id, e]) => [id, elementeLesen(e)]));
}
const elementeLesen = e => ({quelle: !!e.quelle, tabquellen: !!e.tabquellen, domaene: !!e.domaene,
  geschaeftsobjekt: !!e.geschaeftsobjekt});

function adoptLayoutFile(obj){
  if(!obj || typeof obj !== 'object') return false;
  const a = obj.ansichten || ((obj[1] || obj[2] || obj[3]) ? obj : null);
  if(a) S.saved = {1:a[1]||{}};               // Ansicht 2 und 3 älterer Dateien entfallen
  if(obj.verfahren && obj.verfahren.algo) S.layout = {
    algo: ALGOS[obj.verfahren.algo] ? obj.verfahren.algo : 'hier',
    dir: DIR_NAME[obj.verfahren.dir] ? obj.verfahren.dir : 'TB',
    labels: obj.verfahren.labels !== false
  };
  if(obj.kantenzuege) S.routes = {1:obj.kantenzuege[1]||{}};
  if(obj.inhalt) S.content = {1:obj.inhalt[1]||{}};
  if(Array.isArray(obj.ausgeblendet)) S.hidden = new Set(obj.ausgeblendet);
  // Ältere Dateien kennen keine ausgeblendeten Beziehungen: dann keine
  S.kantenAus = new Set(Array.isArray(obj.kantenAusgeblendet) ? obj.kantenAusgeblendet : []);
  if(typeof obj.pflegeAn === 'boolean') S.pflegeAn = obj.pflegeAn;
  if(obj.zusatzfelder && typeof obj.zusatzfelder === 'object') S.zusatzAn = {
    objekt:   Array.isArray(obj.zusatzfelder.objekt)   ? obj.zusatzfelder.objekt.slice()   : [],
    attribut: Array.isArray(obj.zusatzfelder.attribut) ? obj.zusatzfelder.attribut.slice() : []
  };
  if(swLesen(obj.schreibweisen)) S.schreibweisen = swLesen(obj.schreibweisen);
  S.lizenzAn = obj.lizenzhinweis !== false;      // ältere Dateien kennen den Schlüssel nicht: ein
  if(obj.elemente && typeof obj.elemente === 'object')
    S.elementeKomplett = elementeLesen(obj.elemente);
  if(obj.uebersichtText) S.bereiche.hierarchie.outlineText = obj.uebersichtText;
  if(obj.hierarchie) baumUebernehmen(S.bereiche.hierarchie, obj.hierarchie);
  const q = obj.quelltabellen;
  if(q && typeof q === 'object'){
    S.quellenAn = !!q.an;
    S.quellPflegeAn = !!q.pflegeAn;
    S.bereiche.quellen.outlineText = typeof q.uebersichtText === 'string' ? q.uebersichtText : '';
    baumUebernehmen(S.bereiche.quellen, q);
  }
  return true;
}

function positionsSnapshot(){
  const m = {};
  S.graph.nodes.forEach(n=>{ m[n.id] = {x:n.x, y:n.y}; });
  return m;
}

/* Der Browser merkt sich kein Modell: bei file:// teilen sich alle lokalen
   HTML-Dateien einen Speicher, und eine frisch geöffnete Datei zeigte dann
   das Modell einer anderen. Was bleiben soll, steckt in der Datei selbst
   („Stand speichern"); hier geht der Stand nur in den Verlauf. */
function writeStore(){
  recordHistory(verlaufsStand());
}

/* Gemerkt werden nur persönliche Einstellungen — gerade weil der Speicher
   geteilt ist, gelten sie für jede Datei. Die drei Schalter gewinnen gegen
   die Datei; die Zusatzattribute nur, wenn die Datei keine mitbringt. */
const EINST_KEY = 'geschaeftsobjekt-explorer:einstellungen';
const einstellungenText = ()=> JSON.stringify({pflegeAn:S.pflegeAn, quellenAn:S.quellenAn,
  quellPflegeAn:S.quellPflegeAn, zusatzAn:S.zusatzAn, schreibweisen:S.schreibweisen});
function einstellungenMerken(){
  try{ localStorage.setItem(EINST_KEY, einstellungenText()); }catch(_){}
}
function einstellungenAnwenden(mitZusatz){
  let e = null;
  try{ e = JSON.parse(localStorage.getItem(EINST_KEY)); }catch(_){}
  if(!e || typeof e !== 'object') return;
  if(typeof e.pflegeAn === 'boolean') S.pflegeAn = e.pflegeAn;
  if(typeof e.quellenAn === 'boolean') S.quellenAn = e.quellenAn;
  if(typeof e.quellPflegeAn === 'boolean') S.quellPflegeAn = e.quellPflegeAn;
  if(swLesen(e.schreibweisen)) S.schreibweisen = swLesen(e.schreibweisen);
  const z = e.zusatzAn;
  if(mitZusatz && z && typeof z === 'object') S.zusatzAn = {
    objekt:   Array.isArray(z.objekt)   ? z.objekt.slice()   : [],
    attribut: Array.isArray(z.attribut) ? z.attribut.slice() : []
  };
}
/* Angezeigt und gepflegt wird nur, was das geladene Modell auch kennt: die
   gemerkte Liste gilt für alle Modelle. */
const zusatzAktiv = ebene => S.zusatzAn[ebene].filter(k => aktModell().zusatz[ebene].has(k));
/* Die Modelldateien, die nicht in den Positionsinformationen stehen: das
   Geschäftsobjekt-Modell und die Quelltabellen (eigene Datei). */
const modellTexte = ()=> ({fileName:S.fileName, modellName:S.modellName, yaml:S.yamlText,
                           quellFileName:S.quellFileName, quellYaml:S.quellText});
const verlaufsStand = ()=> JSON.stringify({yaml:S.yamlText, quellYaml:S.quellText, stand:layoutFile()});

/* ---- Verlauf: Rückgängig (Strg+Z) / Wiederherstellen (Strg+Y) ----
   Schnappschuss-basiert: jede gespeicherte Aktion (Verschieben, Anordnen,
   Kante umlenken, Ein-/Ausblenden, Inhalt, Delta-Geschäftsobjekte, jede
   Einstellung) legt einen Stand aus Modelltext und layoutFile() ab. Das Modell gehört dazu, damit auch
   ein eingespieltes Delta rückgängig geht. Es werden die letzten 20 Aktionen
   behalten (also 21 Stände). */
const HIST_MAX = 20;
let hist = [], histPos = -1, restoringHistory = false;
function resetHistory(){ hist = [verlaufsStand()]; histPos = 0; gesichert = hist[0]; }

/* Zuletzt geladener oder als HTML gesicherter Stand. Weicht der aktuelle
   davon ab, fragt der Browser beim Verlassen (auch beim Neuladen) nach —
   ohne Ablage im Browser wäre die Arbeit sonst still verloren. */
let gesichert = null;
const ungesichert = ()=> !!S.pflege || verlaufsStand() !== gesichert;
function recordHistory(snap){
  if(restoringHistory) return;
  if(histPos >= 0 && hist[histPos] === snap) return;      // keine echte Änderung
  hist = hist.slice(0, histPos + 1);                       // ein neuer Zweig verwirft „Wiederherstellen"
  hist.push(snap);
  while(hist.length > HIST_MAX + 1) hist.shift();
  histPos = hist.length - 1;
}
function restoreHistory(snap){
  loeschModus(false);
  restoringHistory = true;                                 // die folgenden persist()/writeStore() nicht mitschreiben
  try{
    const p = JSON.parse(snap);
    // Anderer Modelltext (Delta rückgängig/wiederhergestellt): Modell neu bauen
    if(p.yaml !== S.yamlText){
      S.yamlText = p.yaml;
      S.model = buildModel(p.yaml);
    }
    S.quellText = p.quellYaml || '';
    quellModellBauen();
    const H = S.bereiche.hierarchie, Q = S.bereiche.quellen;
    const vorH = H.outlineText, vorQ = Q.outlineText;
    const vorEinst = einstellungenText();
    adoptLayoutFile(p.stand);
    // Einstellungen gehen mit zurück: ohne Pflege kein offenes Formular
    if(!pflegeErlaubt()){ S.pflege = null; pfEntwurf = null; }
    // Strg+Z nimmt auch das Gemerkte zurück — aber nur, wenn es einen Schalter
    // betraf: sonst ginge ein Stand aus einer Datei still in den Browser
    if(einstellungenText() !== vorEinst) einstellungenMerken();
    syncEinstMenu();
    // Änderte sich die Struktur eines Baums, ihn aus dem Text neu aufbauen.
    // Die Quelltabellen stets: ihre Systemdiagramme folgen den Tabellen.
    if(H.outlineText !== vorH){ H.outline = null; imBereich('hierarchie', parseOutline); }
    if(Q.outlineText !== vorQ) Q.outline = null;
    if(S.mode === 'quellen' && S.quellenAn) parseOutline();
    renderMessages();
    if(S.mode === 'quellen' && !S.quellenAn) setMode('hierarchie');   // Bereich zurückgenommen
    else if(S.mode !== 'komplett'){
      renderOutlineTree();
      if(S.hierSel && !(S.outline && outlineFind(S.outline.roots, S.hierSel))){
        const flat = S.outline ? outlineFlat(S.outline.roots) : [];
        S.hierSel = flat.length ? flat[0].id : null;
      }
      if(S.hierSel) selectDiagram(S.hierSel); else draw();
    }
    else setView({autoFit:false});
    syncLayoutMenu();
    writeStore();
  } finally { restoringHistory = false; }
}
function undo(){
  if(histPos <= 0){ toast('Nichts zum Rückgängigmachen'); return; }
  restoreHistory(hist[--histPos]); toast('Rückgängig');
}
function redo(){
  if(histPos < 0 || histPos >= hist.length - 1){ toast('Nichts zum Wiederherstellen'); return; }
  restoreHistory(hist[++histPos]); toast('Wiederhergestellt');
}

function persist(){
  if(S.mode !== 'komplett'){ hierPersist(); return; }
  S.saved[S.view] = positionsSnapshot();
  captureRoutes();
  writeStore();
}

/* Anordnung des aktuell gewählten Diagramms merken (wie persist() für Ansichten).
   Nur sichtbare Knoten: ein später hinzugeholtes Objekt gilt dann als neu und
   wird von hierPlaceFresh() platziert, statt bei (0,0) zu kleben. */
function hierPersist(){
  if(!S.hierSel) return;
  const m = {};
  visNodes().forEach(n=>{ m[n.id] = {x:n.x, y:n.y}; });
  S.hierSaved[S.hierSel] = m;
  S.hierRoutes[S.hierSel] = routesSnapshot();
  writeStore();
}

/* =====================================================================
   8 — Seitenleiste
   ===================================================================== */
/* Die Objektliste zeigt in beiden Modi alle Objekte des Modells: in der
   Hierarchie sind die im Diagramm sichtbaren angehakt, die übrigen lassen sich
   dort hinzuholen. Anhängsel (Quelle/Domäne) gehören zu ihrem Objekt und
   stehen nicht in der Liste. */
function listedNodes(){ return S.graph.nodes.filter(n => !n.eltern && !n.abgeleitet); }

const collapsedGroups = new Set();          // zugeklappte Domänen (nur diese Sitzung)

/* Löschmodus: solange eine Menge da ist, wählen die Kästchen der Liste zum
   Löschen, statt die Anzeige zu steuern. Reiner Ansichtszustand — weder im
   Verlauf noch in einer Datei. */
let loeschWahl = null;
function loeschModus(an){
  if(!an && !loeschWahl) return;
  loeschWahl = an ? new Set() : null;
  renderObjectList();
}
function loeschMarkieren(ids, on){
  ids.forEach(id => { if(on) loeschWahl.add(id); else loeschWahl.delete(id); });
  ids.forEach(id => document.querySelectorAll(`.olist .ochk[data-id="${CSS.escape(id)}"]`).forEach(c=>{ c.checked = on; }));
  syncLoeschKnopf();
}

function renderObjectList(){
  syncLoeschKnopf();                          // Einstellung „… bearbeiten" des Bereichs, Löschmodus
  const ul = $('objectList');
  const groups = new Map();
  // Tabellen nach ihrem Quellsystem, Geschäftsobjekte nach ihrer führenden Domäne
  const quellen = S.mode === 'quellen';
  // Während der Suche nur die Treffer, auch ausgeblendete — ein Häkchen holt sie ins Bild
  listedNodes().filter(n => matchesFilter(n, S.filter)).forEach(n=>{
    const g = quellen ? (n.ref.system || 'Ohne Quellsystem') : (n.ref.fuehrend || 'Ohne Domain');
    if(!groups.has(g)) groups.set(g, []);
    groups.get(g).push(n);
  });
  let html = '';
  const gidx = [];
  for(const [g, list] of groups){
    const gi = gidx.push(list) - 1;
    const collapsed = collapsedGroups.has(g);
    const shownOff = list.filter(n=>n.hidden).length;
    html += `<li class="grouphead${collapsed ? ' collapsed' : ''}">
      <button class="gcaret" data-grp="${esc(g)}" aria-expanded="${!collapsed}" aria-label="Domäne auf- oder zuklappen">▾</button>
      <span class="gname" data-grp="${esc(g)}">${esc(g.toUpperCase())}</span>
      ${collapsed ? `<span class="gcount">${list.length}</span>` : ''}
      <span class="gtools"><button data-gi="${gi}" data-on="1">alle</button>
      <button data-gi="${gi}" data-on="0">keine</button></span></li>`;
    if(collapsed) continue;
    list.sort((a,b)=> a.name.localeCompare(b.name, 'de')).forEach(n=>{
      const meta = `${n.ref.keys.length} BK · ${n.ref.attrs.length} A · ${n.ref.rels.length} B`;
      html += `<li class="row${n.hidden ? ' off' : ''}">
        <input type="checkbox" class="ochk" data-id="${esc(n.id)}" ${(loeschWahl ? loeschWahl.has(n.id) : !n.hidden) ? 'checked' : ''}
               aria-label="${esc(n.name)} ${loeschWahl ? 'zum Löschen wählen' : 'im Diagramm anzeigen'}">
        <button data-id="${esc(n.id)}" aria-current="${S.sel.has(n.id)}">
          <span class="nm">${esc(n.name)}</span><span class="meta">${esc(meta)}</span>
        </button></li>`;
    });
  }
  ul.innerHTML = html;
  ul.querySelectorAll('button[data-id]').forEach(b=> b.addEventListener('click', ev=>{
    if(loeschWahl) loeschMarkieren([b.dataset.id], !loeschWahl.has(b.dataset.id));
    else select(b.dataset.id, true, ev.shiftKey || ev.ctrlKey || ev.metaKey);
  }));
  ul.querySelectorAll('.ochk').forEach(c=> c.addEventListener('change', ()=>
    loeschWahl ? loeschMarkieren([c.dataset.id], c.checked) : setVisible(c.dataset.id, c.checked)));
  ul.querySelectorAll('.gtools button').forEach(b=> b.addEventListener('click', ()=>{
    const list = gidx[+b.dataset.gi], on = b.dataset.on === '1';
    if(loeschWahl) loeschMarkieren(list.map(n => n.id), on); else setGroupVisible(list, on);
  }));
  ul.querySelectorAll('.gcaret, .gname').forEach(el=> el.addEventListener('click', ()=>{
    const g = el.dataset.grp;
    if(collapsedGroups.has(g)) collapsedGroups.delete(g); else collapsedGroups.add(g);
    renderObjectList();
  }));
  ul.querySelectorAll('button[data-id]').forEach(b=> b.addEventListener('contextmenu', ev=>{
    const n = S.graph.byId.get(b.dataset.id);
    if(!n) return;
    ev.preventDefault();
    if(!S.sel.has(n.id)) setSelection([n.id]);
    ctxMenuOeffnen(n, ev.clientX, ev.clientY);
  }));
  updateVisCount();
}

/* Sichtbarkeit merken: in der Komplettsicht global (S.hidden), im Hierarchie-
   Modus als sichtbare Menge je Diagramm (S.hierShown[Diagramm]). */
function markVisible(id, on){
  if(S.mode !== 'komplett'){
    const shown = hierShownSet();
    if(on) shown.add(id); else shown.delete(id);
    S.hierShown[S.hierSel] = [...shown];
  } else {
    if(on) S.hidden.delete(id); else S.hidden.add(id);
  }
}

function setGroupVisible(list, on){
  list.forEach(n=>{
    n.hidden = !on;
    markVisible(n.id, on);
    if(!on) S.sel.delete(n.id);
  });
  if(S.selected && !S.sel.has(S.selected)) S.selected = [...S.sel].pop() || null;
  if(S.mode !== 'komplett') hierPlaceFresh();
  renderObjectList(); draw(); renderDetails(); updateAlignBar(); persist();
}

function updateVisCount(){
  const list = listedNodes();
  const total = list.length;
  const vis = list.filter(n => !n.hidden).length;
  $('visCount').textContent = vis === total ? `${total}` : `${vis} / ${total}`;
  if(S.mode !== 'komplett') renderOutlineTree();   // die Zahl am Diagramm im Baum zieht mit
}

function setVisible(id, on){
  const n = S.graph.byId.get(id);
  if(n) n.hidden = !on;
  markVisible(id, on);
  if(!on){ S.sel.delete(id); if(S.selected === id) S.selected = [...S.sel].pop() || null; }
  if(S.mode !== 'komplett') hierPlaceFresh();
  document.querySelectorAll(`.olist .ochk[data-id="${CSS.escape(id)}"]`).forEach(c=>{
    if(!loeschWahl) c.checked = on;
    c.closest('li').classList.toggle('off', !on);
  });
  updateVisCount(); draw(); renderDetails(); updateAlignBar(); persist();
}

function setAllVisible(on){
  // Zum Löschen nur, was die Liste zeigt: bei einer Suche allein die Treffer
  if(loeschWahl){ loeschMarkieren(listedNodes().filter(n => matchesFilter(n, S.filter)).map(n => n.id), on); return; }
  listedNodes().forEach(n=>{ n.hidden = !on; markVisible(n.id, on); });
  if(!on){ S.sel.clear(); S.selected = null; }
  if(S.mode !== 'komplett') hierPlaceFresh();
  renderObjectList(); draw(); renderDetails(); updateAlignBar(); persist();
}

/* Zu einer Entität alle über Beziehungen verknüpften Entitäten ins Diagramm
   holen. „zu 1"-Nachbarn (Kardinalität auf der Nachbarseite ist nicht „viele")
   an den Anfang der Flussrichtung, „zu n" ans Ende — TB: 1 oben / n unten,
   BT umgekehrt, LR: 1 links / n rechts, RL umgekehrt. Nur noch nicht enthaltene
   (versteckte) Objekte werden eingeblendet und platziert; vorhandene bleiben.
   Ohne wahl kommen alle Beziehungen des Objekts ins Bild, auch eigens
   ausgeblendete. Mit wahl (Menge von edgeKey, „Verknüpfte Objekte wählen …") nur die
   gewählten samt ihren Objekten; nicht gewählte, die gerade zu sehen sind,
   werden ausgeblendet — ihre Objekte bleiben. */
function addRelated(id, wahl){
  const A = S.graph.byId.get(id);
  if(!A) return;
  const gewaehlt = e => !wahl || wahl.has(edgeKey(e));
  const ausVor = kantenAusSet();
  let wieder = 0, weg = 0;
  S.graph.edges.forEach(e=>{
    if(e.kind !== 'rel' || (e.from !== id && e.to !== id)) return;
    const aus = ausVor.has(edgeKey(e));
    if(gewaehlt(e) && aus){ kanteSetzen(e, true); wieder++; }
    // Nur Sichtbares ausblenden: sonst bliebe die Kante zu einem später
    // hinzugeholten Objekt unsichtbar, ohne dass man es je so wollte
    else if(!gewaehlt(e) && !aus && isVisible(e.from) && isVisible(e.to)){ kanteSetzen(e, false); weg++; }
  });
  const neigh = new Map();
  S.graph.edges.forEach(e=>{
    if(e.from === e.to) return;                       // Selbstbezug übersprungen
    if(e.kind === 'rel' && !gewaehlt(e)) return;
    let nb, card;
    if(e.from === id){ nb = e.to; card = e.toCard; }
    else if(e.to === id){ nb = e.from; card = e.fromCard; }
    else return;
    const node = S.graph.byId.get(nb);
    if(!node || node.eltern || node.abgeleitet) return;   // Quelle/Domäne/GO-Element ist kein verknüpftes Objekt
    const many = /_or_many$/.test(card || '');
    const cur = neigh.get(nb);
    neigh.set(nb, {node, many: (cur ? cur.many : false) || many});   // mehrere Kanten: „viele" gewinnt
  });
  const neu = [...neigh.values()].filter(v => v.node.hidden);
  const selbst = A.hidden;                                   // Objekt selbst noch nicht im Diagramm?
  const anzahl = (n, eins, viele) => n + ' ' + (n === 1 ? eins : viele);
  const kantenText = [wieder ? anzahl(wieder, 'Beziehung eingeblendet', 'Beziehungen eingeblendet') : '',
                      weg ? anzahl(weg, 'Beziehung ausgeblendet', 'Beziehungen ausgeblendet') : ''].filter(Boolean);
  if(!neu.length && !selbst){
    if(kantenText.length){
      S.selEdge = null;
      draw(); renderDetails(); updateAlignBar(); persist();
      toast(kantenText.join(', '));
    } else toast(wahl ? 'Nichts geändert' : neigh.size ? 'Alle Verknüpften sind bereits im Diagramm' : 'Keine verknüpften Objekte');
    return;
  }

  const dir = (ALGOS[S.layout.algo] || ALGOS.hier).dir ? S.layout.dir : 'TB';
  const vertical = dir === 'TB' || dir === 'BT';
  const oneSign = (dir === 'TB' || dir === 'LR') ? -1 : 1;   // Anfang der Flussrichtung
  const GAP = 40, SEP = 24;

  if(selbst){                                                // Objekt selbst einblenden und platzieren
    A.hidden = false; markVisible(A.id, true);
    const others = visNodes().filter(n => n !== A);
    if(others.length){
      const x0 = Math.min(...others.map(n=>n.x)), x1 = Math.max(...others.map(n=>n.x + n.w));
      const y1 = Math.max(...others.map(n=>n.y + n.h));
      A.x = Math.round((x0 + x1)/2 - A.w/2); A.y = Math.round(y1 + 120);
    } else { A.x = 0; A.y = 0; }
  }

  neu.forEach(v => { v.node.hidden = false; markVisible(v.node.id, true); });   // sichtbar + in der Menge merken

  const place = (group, sign)=>{
    if(!group.length) return;
    if(vertical){
      const base = sign < 0 ? A.y - GAP : A.y + A.h + GAP;
      let x = A.x + A.w/2 - (group.reduce((t,v)=> t + v.node.w + SEP, -SEP)) / 2;
      group.forEach(v=>{ v.node.x = Math.round(x); v.node.y = Math.round(sign < 0 ? base - v.node.h : base); x += v.node.w + SEP; });
    } else {
      const base = sign < 0 ? A.x - GAP : A.x + A.w + GAP;
      let y = A.y + A.h/2 - (group.reduce((t,v)=> t + v.node.h + SEP, -SEP)) / 2;
      group.forEach(v=>{ v.node.x = Math.round(sign < 0 ? base - v.node.w : base); v.node.y = Math.round(y); y += v.node.h + SEP; });
    }
  };
  place(neu.filter(v => !v.many), oneSign);                 // „zu 1" an den Anfang
  place(neu.filter(v => v.many), -oneSign);                 // „zu n" ans Ende
  const bewegt = new Set(neu.map(v => v.node.id).concat(selbst ? [A.id] : []));
  platziereAnhaengsel(S.graph, S.graph.nodes.filter(n => bewegt.has(n.eltern)));

  S.selEdge = null;
  draw(); renderObjectList(); renderDetails(); updateAlignBar(); persist();
  const total = neu.length + (selbst ? 1 : 0);
  toast([anzahl(total, 'Objekt hinzugefügt', 'Objekte hinzugefügt')].concat(kantenText).join(', '));
}

function renderDetails(){
  const box = $('detailBody'), empty = $('detailEmpty');
  const n = S.selected && S.graph.byId.get(S.selected);
  if(!n){ box.hidden = true; empty.hidden = false; return; }
  box.hidden = false; empty.hidden = true;

  // Ein angefangenes Formular gehört zu genau einem Objekt: wechselt die
  // Auswahl, ist es vom Tisch (wie die Beschreibung im Hierarchie-Modus).
  if(S.pflege && (S.pflege !== n.id || S.sel.size > 1)){ S.pflege = null; pfEntwurf = null; }

  if(S.sel.size > 1){
    const list = [...S.sel].map(id => S.graph.byId.get(id)).filter(Boolean);
    box.innerHTML =
      `<div class="grouphead">${list.length} OBJEKTE GEWÄHLT</div>` +
      list.map(x=>`<div class="rel"><span class="arrow">•</span>
        <button data-goto="${esc(x.id)}">${esc(x.name)}</button></div>`).join('') +
      `<div class="empty">Ziehen bewegt alle gemeinsam. Über die Leiste am unteren Rand ausrichten oder verteilen.</div>`;
    box.querySelectorAll('[data-goto]').forEach(b=>
      b.addEventListener('click', ()=> select(b.dataset.goto, true)));
    return;
  }

  if(S.pflege === n.id){ pflegeFormular(box); return; }

  if(n.abgeleitet){
    // Geschäftsobjekt-Element: welche Tabellen es beliefern
    const tabellen = Object.values(aktModell().objects).filter(o => o.bo === n.name).map(o => o.name);
    box.innerHTML =
      `<div class="grouphead">GESCHÄFTSOBJEKT</div>
       <dl class="kv"><dt>Name</dt><dd>${esc(n.name)}</dd></dl>
       <div class="grouphead">QUELLTABELLEN</div>` +
      tabellen.map(u=>`<div class="rel"><span class="arrow">←</span>
        <button data-goto="o:${esc(u)}">${esc(u)}</button></div>`).join('');
  } else if(n.eltern){
    // Anhängsel: wer sonst noch diese Quelle bzw. Quelltabelle nutzt oder in dieser Domäne liegt
    const quelle = n.kind === 'source', tabelle = n.kind === 'tabsource';
    const nutzer = Object.values(aktModell().objects)
      .filter(o => quelle ? quellenVon(o).includes(n.name) : tabelle ? o.tabQuellen.includes(n.name) : o.fuehrend === n.name)
      .map(o => o.name);
    box.innerHTML =
      `<div class="grouphead">${quelle ? 'QUELLE' : tabelle ? 'QUELLTABELLE' : 'DOMÄNE'}</div>
       <dl class="kv"><dt>Name</dt><dd>${esc(n.name)}</dd></dl>
       <div class="grouphead">${quelle || tabelle ? 'VERSORGT' : 'GESCHÄFTSOBJEKTE'}</div>` +
      nutzer.map(u=>`<div class="rel"><span class="arrow">←</span>
        <button data-goto="o:${esc(u)}">${esc(u)}</button></div>`).join('');
  } else {
    const o = n.ref;
    const tabelle = S.mode === 'quellen';
    box.innerHTML =
      `<div class="grouphead">${tabelle ? 'QUELLTABELLE' : 'GESCHÄFTSOBJEKT'}</div>
       <dl class="kv"><dt>Name</dt><dd>${esc(o.name)}</dd></dl>
       ${pflegeErlaubt() ? `<button class="relbtn edit" data-edit="1" title="Name, Domain, Beschreibung, Schlüssel, Quellen, Attribute und Beziehungen dieses Objekts ändern">Bearbeiten</button>` : ''}
       ${pflegeErlaubt() && !tabelle ? `<button class="relbtn" data-attrdlg="1" title="Attribute aus mehreren Quellen zusammenführen, wieder trennen und umbenennen">Attribute zusammenführen …</button>` : ''}
       <button class="relbtn" data-related="1" title="Alle über Beziehungen verknüpften Objekte und alle Beziehungen dieses Objekts einblenden">Verknüpfte Objekte ins Diagramm holen</button>
       <button class="relbtn" data-bezdlg="1" title="Einzelne Beziehungen dieses Objekts samt ihrem Ziel ein- oder ausblenden">Verknüpfte Objekte wählen …</button>
       ${tabelle ? `<dl class="kv"><dt>Tabelle</dt><dd>${esc(o.tabelle || o.name)}</dd></dl>
       <dl class="kv"><dt>Quellsystem</dt><dd>${o.system ? esc(o.system) : '—'}</dd></dl>
       <dl class="kv"><dt>Geschäftsobjekt</dt><dd>${o.bo ? esc(o.bo) : '—'}</dd></dl>` : ''}
       <dl class="kv"><dt>Domain</dt><dd>${o.domains.length
         ? o.domains.map(d => esc(d) + (o.domains.length > 1 && d === o.leading ? ' (führend)' : '')).join(', ') : '—'}</dd></dl>
       ${o.leading && !o.domains.includes(o.leading) ? `<dl class="kv"><dt>Führende Domäne</dt><dd>${esc(o.leading)}</dd></dl>` : ''}
       ${zusatzAktiv('objekt').map(k=>`<dl class="kv"><dt>${esc(k)}</dt><dd>${esc(alsListe(o.extra[k]).join(', ')) || '—'}</dd></dl>`).join('')}
       ${o.desc ? `<div class="descbox">${esc(o.desc)}</div>` : ''}
       <div class="grouphead">BUSINESS KEYS</div>
       <div>${o.keys.length ? o.keys.map(k=>`<span class="chip key">${esc(k)}</span>`).join('') : '<span class="empty">keine</span>'}</div>
       ${tabelle ? '' : `<div class="grouphead">QUELLEN</div>
       <div>${o.sources.length ? o.sources.map((s, i)=>`<span class="chip src">${i + 1}. ${esc(s)}${o.quellGruppe[s]
           ? ` <span class="grp" title="überschneidet sich mit den anderen Quellen der Gruppe ${esc(o.quellGruppe[s])}">∩${esc(o.quellGruppe[s])}</span>` : ''}</span>`).join('') : '<span class="empty">keine</span>'}</div>
       ${Object.keys(o.quellGruppe).length ? (n => `<div class="pfq-info">${n} disjunkte Einheit${n === 1 ? '' : 'en'}</div>`)(disjunkteEinheiten(o.sources, o.quellGruppe)) : ''}`}
       ${o.tabQuellen.length ? `<div class="grouphead">ÜBERNOMMEN AUS (TABLE_SOURCES)</div>
       <div>${o.tabQuellen.map(s=>`<span class="chip src">${esc(s)}</span>`).join('')}</div>` : ''}
       <div class="grouphead">ATTRIBUTE${o.attrs.length ? ' (' + o.attrs.length + ')' : ''}</div>
       ${o.attrs.length ? `<table class="attrs">` + o.attrs.map(a=>`<tr>
          <td class="an">${esc(a.name)}</td>
          <td class="at">${a.type ? esc(a.type) : ''}${a.nullable ? ' ?' : ''}</td>
          <td class="ak">${a.pk ? '<span class="pk">PK</span>' : ''}${a.ak ? '<span class="alt">AK</span>' : ''}${a.fk ? '<span class="fk">FK</span>' : ''}</td>
          </tr>` + (a.ref ? `<tr><td class="aref" colspan="3">→ ${esc(a.ref)}</td></tr>` : '')
          + (a.quellen.length ? `<tr><td class="aref" colspan="3">aus ${a.quellen.map(esc).join(', ')}</td></tr>` : '')
          + zusatzAktiv('attribut').filter(k => alsListe(a.extra[k]).length).map(k=>
            `<tr><td class="aref" colspan="3">${esc(k)}: ${esc(alsListe(a.extra[k]).join(', '))}</td></tr>`).join('')).join('') + `</table>`
        : '<div class="empty">keine</div>'}
       <div class="grouphead">BEZIEHUNGEN AUSGEHEND</div>
       ${o.rels.length ? o.rels.map((r,ri)=>`<div class="rel"><span class="arrow">→</span>
          <button data-goto="o:${esc(r.to)}">${esc(r.to)}</button>
          ${r.name ? `<span class="relname">${esc(r.name)}</span>` : ''}
          <button class="pickedge" data-edge="o:${esc(o.name)}|o:${esc(r.to)}|${o.rels.slice(0,ri).filter(x=>x.to===r.to).length}" title="Kante im Diagramm auswählen und bearbeiten">Kante</button>
          <span class="card">${esc(CARD_LABEL[r.from]||r.from||'?')} : ${esc(CARD_LABEL[r.toCard]||r.toCard||'?')}</span></div>`
          + (r.quellen.length ? `<div class="aref relsrc">aus ${r.quellen.map(esc).join(', ')}</div>` : '')).join('')
        : '<div class="empty">keine</div>'}`;
  }
  box.querySelectorAll('[data-goto]').forEach(b=>
    b.addEventListener('click', ()=> select(b.dataset.goto, true)));
  box.querySelectorAll('[data-edge]').forEach(b=>
    b.addEventListener('click', ()=> selectEdgeByPair(b.dataset.edge)));
  box.querySelectorAll('[data-related]').forEach(b=>
    b.addEventListener('click', ()=> addRelated(n.id)));
  box.querySelectorAll('[data-bezdlg]').forEach(b=>
    b.addEventListener('click', ()=> beziehungsDialogAuf(n.id)));
  box.querySelectorAll('[data-attrdlg]').forEach(b=>
    b.addEventListener('click', ()=> attributDialogAuf(n.id)));
  box.querySelectorAll('[data-edit]').forEach(b=>
    b.addEventListener('click', ()=> pflegeStart(n.id)));
}

const expandedMsgGroups = new Set();        // aufgeklappte Hinweisgruppen (nur diese Sitzung)

function renderMessages(){
  const list = S.mode === 'quellen' ? aktModell().messages
    : aktModell().messages.concat(typAbweichungen(), abgleichMeldungen());
  const bad = list.filter(m => m.level !== 'info').length;
  const badge = $('msgBadge');
  badge.textContent = list.length;
  badge.classList.toggle('zero', bad === 0);
  const lvl = l => l === 'err' ? 'Fehler' : l === 'warn' ? 'Hinweis' : 'Info';
  // Gleichartige Hinweise (gleicher Typ hinter dem letzten „: ") zusammenfassen.
  const typeOf = t => { const i = t.lastIndexOf(': '); return i >= 0 ? t.slice(i + 2) : t; };
  const objOf  = t => { const i = t.lastIndexOf(': '); return i >= 0 ? t.slice(0, i) : t; };
  const groups = new Map();
  list.forEach(m=>{
    const label = m.group || typeOf(m.title);      // stabiler Typ, sonst aus dem Titel
    const key = m.level + '|' + label;
    if(!groups.has(key)) groups.set(key, {key, level:m.level, label, items:[]});
    groups.get(key).items.push(m);
  });
  // Betrifft der Hinweis ein Objekt (m.obj), wird sein Titel klickbar:
  // auswählen, bei Bedarf einblenden und im Diagramm zentrieren.
  const link = (m, text, cls)=> m.obj
    ? `<button class="${cls}" data-msgobj="${esc(m.obj)}" title="Im Diagramm zeigen">${esc(text)}</button>`
    : `<span class="${cls}">${esc(text)}</span>`;
  const one = m => `<div class="msg ${m.level}"><strong>${lvl(m.level)}</strong>${link(m, m.title, 'mlink')}<br>${esc(m.body)}</div>`;
  let html = '';
  for(const g of groups.values()){
    if(g.items.length === 1){ html += one(g.items[0]); continue; }
    const open = expandedMsgGroups.has(g.key);
    html += `<div class="msg ${g.level} mgroup${open ? ' open' : ''}">
      <button class="mgh" data-mk="${esc(g.key)}" aria-expanded="${open}">
        <span class="mcaret">▾</span><span class="mgt"><strong>${lvl(g.level)}</strong>${esc(g.label)}</span>
        <span class="mcount">${g.items.length}×</span></button>
      <div class="mgbody">${g.items.map(m=>
        `<div class="mgi">${link(m, objOf(m.title), 'mgi-obj')}<br>${esc(m.body)}</div>`).join('')}</div></div>`;
  }
  $('msgList').innerHTML = html || '<div class="empty">Keine Auffälligkeiten gefunden.</div>';
  $('msgList').querySelectorAll('.mgh').forEach(b=> b.addEventListener('click', ()=>{
    const k = b.dataset.mk;
    if(expandedMsgGroups.has(k)) expandedMsgGroups.delete(k); else expandedMsgGroups.add(k);
    renderMessages();
  }));
  $('msgList').querySelectorAll('[data-msgobj]').forEach(b=>
    b.addEventListener('click', ()=> gotoObject(b.dataset.msgobj)));
}

/* Aus der Prüfliste zum Objekt springen: auswählen, bei Bedarf einblenden und
   zentrieren. Anders als select(id, true) wird nicht umgeschaltet (ein zweiter
   Klick wählt nicht ab) und die Seitenleiste bleibt auf der Prüfliste stehen —
   wer Hinweise abarbeitet, will die Liste nicht bei jedem Sprung verlieren. */
function gotoObject(name){
  const n = S.graph.byId.get('o:' + name);
  if(!n){ toast(`„${name}" kommt in dieser Ansicht nicht vor`); return; }
  if(n.hidden){ setVisible(n.id, true); toast(name + ' eingeblendet'); }
  S.selEdge = null;
  S.sel = new Set([n.id]); S.selected = n.id;
  draw(); syncListSelection(); renderDetails(); updateAlignBar(); syncLayoutMenu();
  const r = svg.getBoundingClientRect();
  S.t.x = r.width/2 - (n.x + n.w/2)*S.t.k;
  S.t.y = r.height/2 - (n.y + n.h/2)*S.t.k;
  applyTransform();
}

/* Namensnennung nach CC-BY und Verwandtem: eine Zeile, überall dieselbe. */
function attributionLine(){
  const m = S.model && S.model.meta;
  if(!S.lizenzAn || !m || !(m.urheber || m.lizenz || m.lizenzUrl || m.hinweis)) return '';
  const teile = [];
  teile.push('Datenmodell' + (m.titel ? ' „' + m.titel + '"' : ''));
  if(m.urheber) teile.push('© ' + m.urheber);
  if(m.lizenz)  teile.push('lizenziert unter ' + m.lizenz);
  let s = teile.join(', ') + '.';
  if(m.lizenzUrl) s += ' ' + m.lizenzUrl;
  if(m.hinweis)   s += ' ' + m.hinweis;
  return s;
}

function renderHerkunft(){
  // Herkunft/Lizenz wird nicht mehr in der Seitenleiste angezeigt; der Hinweis
  // steht in der README. Die Modell-Metadaten (S.model.meta) bleiben als Daten
  // erhalten und wandern beim YAML-Speichern mit.
  const box = $('herkunft');
  box.hidden = true;
  box.innerHTML = '';
}

function renderLegend(){
  const row = (card, txt) => {
    const mk = markerMarkup({x:52, y:11}, Math.PI, card);
    return `<div><svg width="66" height="22" viewBox="0 0 66 22" aria-hidden="true">
      <g class="eg"><path class="e-path" d="M4 11H52"/>${mk}</g></svg>${txt}</div>`;
  };
  let html =
    row('exactly_one', 'genau eins') +
    row('zero_or_many', 'null bis viele') +
    row('one_or_many', 'eins bis viele') +
    row('zero_or_one', 'null oder eins');
  const ohne = (k, txt)=> `<div><svg width="66" height="22" viewBox="0 0 66 22" aria-hidden="true">
      <g class="eg ${k}"><path class="e-path" d="M4 11H60"/></g></svg>${txt}, ohne Kardinalität</div>`;
  const E = elementeAktiv();
  if(E.quelle)     html += ohne('quelle', 'Quelle');
  if(E.tabquellen) html += ohne('tabquelle', 'Quelltabelle');
  if(E.domaene)    html += ohne('domaene', 'Domäne');
  if(E.geschaeftsobjekt) html += ohne('go', 'Geschäftsobjekt');
  $('legend').innerHTML = html;
}

function syncListSelection(){
  document.querySelectorAll('#objectList button').forEach(b=>
    b.setAttribute('aria-current', String(S.sel.has(b.dataset.id))));
}

/* Kante über Quelle, Ziel und laufende Nummer auswählen — unabhängig davon,
   ob man die Linie im Diagramm trifft. */
function selectEdgeByPair(spec){
  const [from, to, ord] = String(spec).split('|');
  const e = S.graph.edges.find(x => x.from === from && x.to === to && (x.ord || 0) === +ord);
  if(!e) return;
  S.selected = null; S.sel.clear();
  S.selEdge = e.id;
  draw(); renderDetails(); syncLayoutMenu(); updateAlignBar();
  const A = S.graph.byId.get(e.from), B = S.graph.byId.get(e.to);
  if(A && B && !A.hidden && !B.hidden){
    const r = svg.getBoundingClientRect();
    S.t.x = r.width/2  - ((A.x + A.w/2 + B.x + B.w/2)/2) * S.t.k;
    S.t.y = r.height/2 - ((A.y + A.h/2 + B.y + B.h/2)/2) * S.t.k;
    applyTransform();
  }
  toast('Kante gewählt — Griffe erscheinen im Diagramm');
}

function setSelection(ids){
  S.selEdge = null;
  S.sel = new Set(ids);
  S.selected = ids.length ? ids[ids.length-1] : null;
  draw(); syncListSelection(); renderDetails(); updateAlignBar(); syncLayoutMenu();
}

function select(id, center, additive){
  S.selEdge = null;
  if(additive){
    if(S.sel.has(id)){
      S.sel.delete(id);
      if(S.selected === id) S.selected = [...S.sel].pop() || null;
    } else { S.sel.add(id); S.selected = id; }
  } else if(S.sel.size === 1 && S.sel.has(id)){
    S.sel.clear(); S.selected = null;
  } else {
    S.sel = new Set([id]); S.selected = id;
  }
  draw();
  syncListSelection();
  renderDetails();
  updateAlignBar();
  syncLayoutMenu();
  if(S.selected && center && !additive){
    setSidePane('details');
    const n = S.graph.byId.get(S.selected);
    if(n && !n.hidden && S.sel.size === 1){
      const r = svg.getBoundingClientRect();
      S.t.x = r.width/2 - (n.x + n.w/2)*S.t.k;
      S.t.y = r.height/2 - (n.y + n.h/2)*S.t.k;
      applyTransform();
    }
  }
}

function updateAlignBar(){
  const bar = $('alignBar');
  const n = [...S.sel].filter(id => isVisible(id)).length;
  bar.classList.toggle('on', n >= 2);
  $('alignCount').textContent = n + ' gewählt';
  syncLoeschKnopf();
}

function alignSelection(mode){
  const list = [...S.sel].map(id => S.graph.byId.get(id)).filter(n => n && !n.hidden);
  if(list.length < 2) return;
  const vorher = new Map(list.map(n => [n.id, {x:n.x, y:n.y}]));
  const x0 = Math.min(...list.map(n=>n.x)), x1 = Math.max(...list.map(n=>n.x+n.w));
  const y0 = Math.min(...list.map(n=>n.y)), y1 = Math.max(...list.map(n=>n.y+n.h));
  const move = (n, nx, ny)=>{ n.x = Math.round(nx); n.y = Math.round(ny); };
  if(mode === 'l')  list.forEach(n=> move(n, x0, n.y));
  if(mode === 'r')  list.forEach(n=> move(n, x1 - n.w, n.y));
  if(mode === 'ch') list.forEach(n=> move(n, (x0 + x1)/2 - n.w/2, n.y));
  if(mode === 't')  list.forEach(n=> move(n, n.x, y0));
  if(mode === 'b')  list.forEach(n=> move(n, n.x, y1 - n.h));
  if(mode === 'cv') list.forEach(n=> move(n, n.x, (y0 + y1)/2 - n.h/2));
  if(mode === 'dh' && list.length > 2){
    const s = list.slice().sort((a,b)=> a.x - b.x);
    const free = (x1 - x0) - s.reduce((t,n)=> t + n.w, 0);
    const gap = free / (s.length - 1);
    let c = x0;
    s.forEach(n=>{ n.x = Math.round(c); c += n.w + gap; });
  }
  if(mode === 'dv' && list.length > 2){
    const s = list.slice().sort((a,b)=> a.y - b.y);
    const free = (y1 - y0) - s.reduce((t,n)=> t + n.h, 0);
    const gap = free / (s.length - 1);
    let c = y0;
    s.forEach(n=>{ n.y = Math.round(c); c += n.h + gap; });
  }
  // Anhängsel folgen ihrem Objekt um denselben Versatz — außer sie sind selbst markiert
  S.graph.nodes.forEach(n=>{
    const v = vorher.get(n.eltern), p = S.graph.byId.get(n.eltern);
    if(!v || S.sel.has(n.id)) return;
    n.x += p.x - v.x; n.y += p.y - v.y;
  });
  // Umgelenkte Kanten zwischen bewegten Knoten sind danach nicht mehr stimmig;
  // die Kante zum mitgewanderten Anhängsel bleibt es
  S.graph.edges.forEach(e=>{
    const mit = vorher.has(e.from) && S.graph.byId.get(e.to).eltern === e.from && !S.sel.has(e.to);
    if((S.sel.has(e.from) || S.sel.has(e.to)) && !e.manual && !mit){
      e.bends = null; e.portFrom = null; e.portTo = null;
    }
  });
  draw(); persist();
}

$('alignBar').querySelectorAll('button').forEach(b=> b.onclick = ()=> alignSelection(b.dataset.al));

function renderContentMenu(){
  const C = contentOf();
  // Steht Quelle, Quelltabelle bzw. Domäne als eigener Kasten daneben, fehlt sie im Kasten
  const E = elementeAktiv();
  const gesperrt = {sources: E.quelle, tabSources: E.tabquellen, domain: E.domaene};
  let html = '';
  CONTENT_FIELDS.forEach(f=>{
    if(f.k === 'tabSources' && S.mode === 'quellen') return;   // Table_Sources gibt es nur am Geschäftsobjekt
    const locked = !!gesperrt[f.k];
    const off = (f.sub && !C[f.sub]) || locked;
    html += `<button class="opt${f.sub ? ' indent' : ''}${off ? ' off' : ''}" data-content="${f.k}"
      role="menuitemcheckbox" aria-checked="${!locked && !!C[f.k]}">${esc(f.label)}<span class="tick">✓</span></button>`;
  });
  const eigen = [gesperrt.domain && 'Domäne', gesperrt.sources && 'Quellen', gesperrt.tabSources && 'Quelltabellen'].filter(Boolean);
  if(eigen.length)
    html += `<div class="note">${eigen.length > 1 ? eigen.slice(0, -1).join(', ') + ' und ' + eigen[eigen.length - 1] : eigen[0]}
      stehen als eigene Elemente neben dem Objekt (Einstellungen).</div>`;
  $('contentList').innerHTML = html;
  $('contentList').querySelectorAll('[data-content]').forEach(b=> b.onclick = ()=>{
    if(b.classList.contains('off')) return;
    const k = b.dataset.content;
    const cur = contentOf();
    S.content[1] = Object.assign({}, cur, {[k]: !cur[k]});
    applyContent();
  });
}

/* Diagramm neu aufbauen, Lagen der Knoten behalten: nach geändertem Inhalt
   (Kästen neu vermessen) oder umgeschalteten Elementen (Einstellungen). */
function neuAufbauen(){
  if(S.mode !== 'komplett'){
    // Ausschnitt behalten: nur die Lagen der sichtbaren Knoten sichern und das
    // Diagramm neu aufbauen (showDiagram misst die Kästen neu). NICHT setView,
    // das wuerde alle Geschäftsobjekte einblenden.
    const keep = {};
    visNodes().forEach(n=>{ keep[n.id] = {x:n.x, y:n.y}; });
    if(S.hierSel) S.hierSaved[S.hierSel] = Object.assign({}, S.hierSaved[S.hierSel], keep);
    const node = S.hierSel && S.outline ? outlineFind(S.outline.roots, S.hierSel) : null;
    if(node) showDiagram(node);
  } else {
    const keep = {};
    S.graph.nodes.forEach(n=>{ keep[n.id] = {x:n.x, y:n.y}; });
    S.saved[S.view] = Object.assign({}, S.saved[S.view], keep);
    setView({autoFit:false});
  }
  renderContentMenu();
}

function applyContent(){
  neuAufbauen();
  toast('Inhalt geändert — bei Bedarf neu anordnen');
}

function setSidePane(name){
  document.querySelectorAll('.sidetab').forEach(t=> t.setAttribute('aria-selected', String(t.dataset.pane === name)));
  document.querySelectorAll('.pane').forEach(p=> p.classList.toggle('active', p.id === 'pane-'+name));
}

/* =====================================================================
   9b — Zoom und Tastatur (Zeiger-Interaktion: siehe interaktion.js)
   ===================================================================== */

svg.addEventListener('wheel', ev=>{
  ev.preventDefault();
  const r = svg.getBoundingClientRect();
  const mx = ev.clientX - r.left, my = ev.clientY - r.top;
  const k2 = Math.min(3, Math.max(0.15, S.t.k * Math.exp(-ev.deltaY * 0.0016)));
  S.t.x = mx - (mx - S.t.x) * (k2/S.t.k);
  S.t.y = my - (my - S.t.y) * (k2/S.t.k);
  S.t.k = k2;
  applyTransform();
}, {passive:false});

function zoomBy(f){
  const r = svg.getBoundingClientRect();
  const k2 = Math.min(3, Math.max(0.15, S.t.k * f));
  S.t.x = r.width/2 - (r.width/2 - S.t.x) * (k2/S.t.k);
  S.t.y = r.height/2 - (r.height/2 - S.t.y) * (k2/S.t.k);
  S.t.k = k2; applyTransform();
}
$('zIn').onclick = ()=> zoomBy(1.25);
$('zOut').onclick = ()=> zoomBy(0.8);

document.addEventListener('keydown', ev=>{
  // Strg+S sichert den Stand — auch aus einem Eingabefeld heraus, sonst öffnete
  // der Browser seinen eigenen „Seite speichern"-Dialog und legte eine Kopie an.
  // Ist ein Projektordner offen, gehen die Dateien ins Projekt, sonst in die HTML.
  if((ev.ctrlKey || ev.metaKey) && !ev.altKey && (ev.key === 's' || ev.key === 'S')){
    ev.preventDefault(); (projekt ? projektSpeichern : speichernInDatei)(); return;
  }
  // In einem Eingabefeld (Suche, Beschreibung, Umbenennen) gilt keine Kurztaste —
  // dort tippt man Text (auch Ziffern), nur Escape verlässt das Feld. Sonst löste
  // z. B. die Taste „f" ein Einpassen aus.
  if(ev.key === 'Escape' && !$('lizenzDlg').hidden){ lizenzZu(); return; }   // auch aus einem Feld heraus
  // Escape beendet den Löschmodus, auch vom Kästchen aus — nicht aus einem Textfeld
  if(ev.key === 'Escape' && loeschWahl && $('zusatzDlg').hidden && $('attrDlg').hidden && $('bezDlg').hidden
     && !(ev.target.matches && ev.target.matches('input:not(.ochk), textarea, select'))){
    loeschModus(false); closeMenus(); return;
  }
  const editable = ev.target.matches
    && (ev.target.matches('input, textarea, select') || ev.target.isContentEditable);
  if(editable){ if(ev.key === 'Escape') ev.target.blur(); return; }
  if((ev.ctrlKey || ev.metaKey) && !ev.altKey && (ev.key === 'z' || ev.key === 'Z')){
    ev.preventDefault();
    if(ev.shiftKey) redo(); else undo();       // Strg+Umschalt+Z = Wiederherstellen
    return;
  }
  if((ev.ctrlKey || ev.metaKey) && (ev.key === 'y' || ev.key === 'Y')){
    ev.preventDefault(); redo(); return;
  }
  if(ev.key === 'Escape'){
    if(!$('zusatzDlg').hidden){ zusatzZu(); return; }
    if(!$('attrDlg').hidden){ attributDialogZu(); return; }
    if(!$('bezDlg').hidden){ beziehungsDialogZu(); return; }
    if(S.selEdge){ S.selEdge = null; draw(); }
    else if(S.sel.size) setSelection([]);
    closeMenus();
  }
  if((ev.ctrlKey || ev.metaKey) && (ev.key === 'a' || ev.key === 'A')){
    ev.preventDefault();
    setSelection(visNodes().map(n=>n.id));
    toast(S.sel.size + ' Objekte gewählt');
  }
  // Auswahl mit den Pfeiltasten verschieben: fein, mit Umschalt ein Rasterfeld
  if(PFEIL[ev.key]){
    const [dx, dy] = PFEIL[ev.key], s = ev.shiftKey ? 24 : 4;
    if(moveSelection(dx * s, dy * s)) ev.preventDefault();
    return;
  }
  // Entf blendet die markierten Objekte aus (Strg+Z holt sie zurück) — oder
  // die gewählte Beziehung; ihre Objekte bleiben im Diagramm
  if(ev.key === 'Delete'){
    const kante = S.selEdge && S.graph.edges.find(x => x.id === S.selEdge);
    if(kante){
      if(kante.kind !== 'rel') return;       // Quelle/Domäne/GO hängen an ihrem Objekt
      ev.preventDefault();
      kanteSetzen(kante, false);
      S.selEdge = null;
      draw(); renderDetails(); syncLayoutMenu(); updateAlignBar(); persist();
      toast('Beziehung ausgeblendet');
      return;
    }
    // Anhängsel (Quelle/Domäne) gehen mit ihrem Objekt, nicht allein
    const list = [...S.sel].map(id => S.graph.byId.get(id)).filter(n => n && !n.hidden && !n.eltern && !n.abgeleitet);
    if(!list.length) return;
    ev.preventDefault();
    setGroupVisible(list, false);
    toast(list.length + (list.length === 1 ? ' Objekt ausgeblendet' : ' Objekte ausgeblendet'));
    return;
  }
  if(ev.key === 'f' || ev.key === 'F') fit();
});

const PFEIL = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};

/* Die markierten Objekte um dx/dy verschieben. Kanten INNERHALB der Auswahl
   wandern starr mit.

   Kanten über die Auswahlgrenze behalten ihren Zug. Anders als beim Ziehen mit
   der Maus, wo ein weiter Weg ein Neuziehen rechtfertigt, sind die Pfeiltasten
   zum Feinjustieren da: einen von Hand gelegten oder vom Verfahren geführten
   Zug für ein Rasterfeld wegzuwerfen, nimmt mehr weg, als die Bewegung wert
   ist. Anschlusspunkte sind Seite plus Anteil und wandern mit dem Kasten, die
   Stützpunkte bleiben liegen — es ändert sich also von selbst nur das Stück am
   bewegten Objekt. Gibt false zurück, wenn nichts markiert ist. */
function moveSelection(dx, dy){
  const ids = samtAnhaengseln([...S.sel].filter(id => isVisible(id)));
  if(!ids.size) return false;
  S.graph.edges.forEach(e=>{
    if(ids.has(e.from) && ids.has(e.to) && e.bends)
      e.bends.forEach(q=>{ q.x += dx; q.y += dy; });
  });
  ids.forEach(id=>{ const n = S.graph.byId.get(id); n.x = Math.round(n.x + dx); n.y = Math.round(n.y + dy); });

  /* Rechtwinklige Züge bleiben rechtwinklig: das Stück zwischen Anschluss und
     erstem Stützpunkt lief achsparallel, und der Anschluss ist gerade
     mitgewandert. Ohne Nachzug bliebe ein schräger Stummel am Kasten stehen —
     gezeichnet wird der Zug als gerade Strecke von Punkt zu Punkt. Die
     Anschlussseite gibt die Achse vor: oben/unten heißt senkrecht hinaus, also
     übernimmt der Stützpunkt die Querlage des Anschlusses.

     Erst ab zwei Stützpunkten: bei nur einem müssten beide Enden dieselbe
     Spalte fordern, und das Nachziehen des einen bräche die Achse am anderen. */
  const nachziehen = (e, port, bend, n)=>{
    if(!e.ortho || !port || !bend || !n) return;
    const p = portPoint(n, port);
    if(port.side === 'T' || port.side === 'B') bend.x = Math.round(p.x);
    else                                       bend.y = Math.round(p.y);
  };
  S.graph.edges.forEach(e=>{
    const a = ids.has(e.from), b = ids.has(e.to);
    if(a === b || !e.bends || e.bends.length < 2) return;   // nur über die Grenze
    if(a) nachziehen(e, e.portFrom, e.bends[0], S.graph.byId.get(e.from));
    else  nachziehen(e, e.portTo, e.bends[e.bends.length-1], S.graph.byId.get(e.to));
  });

  spreadLabels(S.graph.edges.filter(e => ids.has(e.from) || ids.has(e.to)));
  draw(); persist();
  return true;
}

/* =====================================================================
   10 — Kopfzeile und Menü
   ===================================================================== */
document.querySelectorAll('.sidetab').forEach(t=> t.onclick = ()=> setSidePane(t.dataset.pane));
$('btnFit').onclick = ()=> fit();

// Modus Komplettansicht ↔ Hierarchie
document.querySelectorAll('.mode-btn').forEach(b=> b.onclick = ()=> setMode(b.dataset.mode));
// Struktur bearbeiten (Werkzeugleiste über dem Baum)
$('hierTools').querySelectorAll('[data-hact]').forEach(b=> b.onclick = ()=> hierAction(b.dataset.hact));
// Baum: Ordner klappen oder Diagramm wählen
$('hierTree').addEventListener('click', ev=>{
  const tw = ev.target.closest('[data-toggle]');
  if(tw){ toggleOutline(tw.dataset.toggle); return; }
  const row = ev.target.closest('.dnode');
  if(row) selectDiagram(row.dataset.id);
});

// Diagramme im Baum per Drag verschieben: obere/untere Kante = davor/danach,
// Mitte = als Unterdiagramm.
let hierDragId = null;
const clearHierDrop = ()=> $('hierTree').querySelectorAll('.drop-before,.drop-after,.drop-inside')
  .forEach(e=>{ e.classList.remove('drop-before','drop-after','drop-inside'); delete e.dataset.dropPos; });
$('hierTree').addEventListener('dragstart', ev=>{
  const row = ev.target.closest('.dnode'); if(!row) return;
  hierDragId = row.dataset.id;
  ev.dataTransfer.effectAllowed = 'move';
  try{ ev.dataTransfer.setData('text/plain', hierDragId); }catch(_){}
});
$('hierTree').addEventListener('dragover', ev=>{
  if(!hierDragId) return;
  const row = ev.target.closest('.dnode');
  if(!row) return;
  ev.preventDefault();
  clearHierDrop();
  const r = row.getBoundingClientRect();
  const rel = (ev.clientY - r.top) / r.height;
  const pos = rel < 0.28 ? 'before' : rel > 0.72 ? 'after' : 'inside';
  row.classList.add('drop-' + pos);
  row.dataset.dropPos = pos;
});
$('hierTree').addEventListener('drop', ev=>{
  if(!hierDragId) return;
  ev.preventDefault();
  const row = ev.target.closest('.dnode');
  if(row && row.dataset.id !== hierDragId) outlineMove(hierDragId, row.dataset.id, row.dataset.dropPos || 'inside');
  clearHierDrop(); hierDragId = null;
});
$('hierTree').addEventListener('dragend', ()=>{ clearHierDrop(); hierDragId = null; });

const DIR_NAME = {TB:'oben nach unten', BT:'unten nach oben', LR:'links nach rechts', RL:'rechts nach links'};

function syncLayoutMenu(){
  const noDir = !(ALGOS[S.layout.algo] || ALGOS.hier).dir;
  document.querySelectorAll('.menu .opt[data-algo]').forEach(b=>
    b.setAttribute('aria-checked', String(b.dataset.algo === S.layout.algo)));
  document.querySelectorAll('#dirGrid button').forEach(b=>
    b.setAttribute('aria-checked', String(b.dataset.dir === S.layout.dir)));
  $('optLabels').setAttribute('aria-checked', String(S.layout.labels !== false));
  $('routeOne').disabled = !S.selEdge;
  $('dirGrid').classList.toggle('off', noDir);
  $('dirHead').classList.toggle('off', noDir);
}

/* Nur die markierten Objekte mit dem gewählten Verfahren anordnen. Der übrige
   Plan bleibt liegen: die Auswahl wird nach dem Anordnen an ihre alte Mitte
   zurückgeschoben. Kanten mit einem Ende in der Auswahl werden neu gezogen. */
function arrangeSelection(){
  const markiert = [...S.sel].map(id => S.graph.byId.get(id)).filter(n => n && !n.hidden);
  if(markiert.length < 2){ toast('Mindestens zwei Objekte markieren'); return; }
  // Anhängsel der markierten Objekte werden mit angeordnet, das Verfahren
  // setzt sie wieder neben ihr Objekt
  const ids = samtAnhaengseln(markiert.map(n => n.id));
  const sel = [...ids].map(id => S.graph.byId.get(id));
  const sub = visEdges().filter(e => ids.has(e.from) && ids.has(e.to));
  const bbox = list=>{
    const x0 = Math.min(...list.map(n=>n.x)), y0 = Math.min(...list.map(n=>n.y));
    const x1 = Math.max(...list.map(n=>n.x+n.w)), y1 = Math.max(...list.map(n=>n.y+n.h));
    return {cx:(x0+x1)/2, cy:(y0+y1)/2};
  };
  const before = bbox(sel);
  S.graph.edges.forEach(e=>{                    // Kanten an der Auswahl lösen
    if(ids.has(e.from) || ids.has(e.to)){ e.bends = null; e.ortho = false; e.portFrom = null; e.portTo = null; e.manual = false; }
  });
  const algo = ALGOS[S.layout.algo] || ALGOS.hier;
  runByComponent(sel, sub, algo.dir ? S.layout.dir : 'TB', algo.fn);
  const after = bbox(sel);
  const dx = Math.round(before.cx - after.cx), dy = Math.round(before.cy - after.cy);
  sel.forEach(n=>{ n.x += dx; n.y += dy; });    // zurück an die alte Mitte
  sub.forEach(e=>{ if(e.bends) e.bends.forEach(q=>{ q.x += dx; q.y += dy; }); });
  spreadLabels(S.graph.edges.filter(e => ids.has(e.from) || ids.has(e.to)));
  S.selEdge = null; persist(); draw();
  const a = ALGOS[S.layout.algo] || ALGOS.hier;
  toast(markiert.length + ' Objekte angeordnet (' + (a.dir ? a.name + ', ' + DIR_NAME[S.layout.dir] : a.name) + ')');
}

function relayout(announce){
  S.graph.edges.forEach(e=>{ e.manual = false; });
  S.selEdge = null;
  applyAutoLayout(S.graph);
  persist(); draw(); fit();
  syncLayoutMenu();
  const a = ALGOS[S.layout.algo] || ALGOS.hier;
  if(announce) toast(a.dir ? a.name + ', ' + DIR_NAME[S.layout.dir] : a.name + ' angeordnet');
}

// Ist ein Bereich markiert (>=2 sichtbare Knoten), wirkt das Verfahren nur auf
// ihn — so lässt sich für einen Teil ein anderes Auto-Layout wählen.
const selArrange = ()=> [...S.sel].filter(id => isVisible(id)).length >= 2;
function applyLayoutChoice(){
  if(selArrange()){ arrangeSelection(); syncLayoutMenu(); }
  else relayout(true);
}
$('layoutMenu').querySelectorAll('.opt[data-algo]').forEach(b => b.onclick = ()=>{
  S.layout.algo = b.dataset.algo; applyLayoutChoice();
});
$('layoutMenu').querySelectorAll('[data-route]').forEach(b => b.onclick = ()=>{
  if(b.disabled) return;
  if(b.dataset.route === 'one'){
    const e = S.graph.edges.find(x => x.id === S.selEdge);
    if(!e) return;
    rerouteEdges([e]); persist();
    toast('Kante neu gezogen');
  } else {
    S.selEdge = null;
    // Ist ein Bereich markiert, nur dessen Kanten (mind. ein Ende in der Auswahl)
    // neu ziehen; sonst alle.
    const selIds = new Set([...S.sel].filter(id => isVisible(id)));
    const list = selIds.size
      ? S.graph.edges.filter(e => selIds.has(e.from) || selIds.has(e.to))
      : S.graph.edges;
    const n = rerouteEdges(list);
    persist();
    toast(n + (selIds.size ? ' Kanten der Auswahl neu gezogen' : ' Kanten neu gezogen'));
  }
  syncLayoutMenu();
});

$('optLabels').onclick = ()=>{
  S.layout.labels = S.layout.labels === false;
  syncLayoutMenu(); draw(); persist();
  toast(S.layout.labels ? 'Beziehungsnamen eingeblendet' : 'Beziehungsnamen ausgeblendet');
};
$('dirGrid').querySelectorAll('button').forEach(b => b.onclick = ()=>{
  S.layout.dir = b.dataset.dir;
  if(!(ALGOS[S.layout.algo] || ALGOS.hier).dir) S.layout.algo = 'hier';
  applyLayoutChoice();
});

$('search').addEventListener('input', e=>{ S.filter = e.target.value.trim().toLowerCase(); draw(); renderObjectList(); });
/* Von Treffer zu Treffer: ab dem gewählten, sonst vom Anfang bzw. Ende, im Kreis */
function zumTreffer(schritt){
  const tr = suchTreffer();
  if(!tr.length) return;
  const i = tr.findIndex(n => n.id === S.selected);
  const ziel = tr[i < 0 ? (schritt > 0 ? 0 : tr.length - 1) : (i + schritt + tr.length) % tr.length];
  S.sel = new Set();                 // select() hebt eine Einzelauswahl desselben Objekts sonst auf
  select(ziel.id, true);
}
$('search').addEventListener('keydown', e=>{ if(e.key === 'Enter') zumTreffer(e.shiftKey ? -1 : 1); });
$('searchNext').onclick = ()=> zumTreffer(1);
$('searchPrev').onclick = ()=> zumTreffer(-1);
$('searchFit').onclick = ()=>{ const tr = suchTreffer(); if(tr.length) fit(tr); };
$('showAll').onclick = ()=> setAllVisible(true);
$('showNone').onclick = ()=> setAllVisible(false);

const menu = $('menu');
function closeMenus(except){
  document.querySelectorAll('.menu').forEach(m=>{ if(m !== except) m.classList.remove('open'); });
  document.querySelectorAll('[aria-haspopup]').forEach(b=>
    b.setAttribute('aria-expanded', String(b.nextElementSibling && b.nextElementSibling.classList.contains('open'))));
}
[['btnMenu','menu'], ['btnLayout','layoutMenu'], ['btnContent','contentMenu'], ['btnEinst','einstMenu']].forEach(([bid, mid])=>{
  const m = $(mid);
  $(bid).onclick = e=>{
    e.stopPropagation();
    const open = m.classList.toggle('open');
    closeMenus(open ? m : null);
    $(bid).setAttribute('aria-expanded', String(open));
  };
  m.addEventListener('click', e=> e.stopPropagation());
});
document.addEventListener('click', ()=> closeMenus());
menu.querySelectorAll('button').forEach(b=> b.onclick = ()=>{
  closeMenus();
  const a = b.dataset.act;
  // Laden
  if(a === 'open') $('fileInput').click();
  if(a === 'openDelta') $('deltaInput').click();
  if(a === 'loadUebersicht') $('uebersichtInput').click();
  if(a === 'loadLayout') $('layoutInput').click();
  // Speichern
  // Projektordner
  if(a === 'projektOeffnen') projektOeffnen();
  if(a === 'projektSpeichern') projektSpeichern();
  if(a === 'saveGO'){
    download(goDateiText(), dateiName('', '.yaml'), 'text/yaml');
    toast('Geschäftsobjekte gespeichert', BIS_OK);
  }
  if(a === 'uebersicht'){
    download(hierDateiText(), uebersichtName(), 'text/yaml');
    toast('Hierarchiebeschreibung gespeichert', BIS_OK);
  }
  if(a === 'layout') download(JSON.stringify(layoutFile(), null, 2), dateiName('_pos', '.json'), 'application/json');
  // Quelltabellen: zwei eigene Dateien, wie Modell und Hierarchiebeschreibung
  if(a === 'openQuellen') $('quellInput').click();
  if(a === 'openQuellDelta') $('quellDeltaInput').click();
  if(a === 'loadQuellDiagramme') $('quellDiagInput').click();
  if(a === 'saveQuellen'){
    download(quellDateiText(), dateiName('_quellen', '.yaml'), 'text/yaml');
    toast('Quelltabellen gespeichert', BIS_OK);
  }
  if(a === 'uebernehmen') uebernahmeAusfuehren('mitGo');
  if(a === 'uebernehmenOhneGo') uebernahmeAusfuehren('ohneGo');
  if(a === 'saveQuellDiagramme'){
    download(quellDiagrammeYaml(), dateiName('_quellhier', '.yaml'), 'text/yaml');
    toast('Quelltabellen-Diagramme gespeichert', BIS_OK);
  }
  if(a === 'saveHtml') speichernInDatei();
  // Diagramm exportieren
  if(a === 'svg') download(exportSVG(), dateiName('', '.svg'), 'image/svg+xml');
  if(a === 'png') exportPNG(+b.dataset.scale || 2);
});

/* Kontextmenü am Kasten und an der Zeile der Objektliste: dieselben Aktionen
   wie im Detailbereich und auf der Entf-Taste, dort erreichbar, wo das Objekt liegt; dazu
   der Export der Auswahl als YAML. Der Inhalt entsteht bei jedem Öffnen, denn welche
   Einträge gelten, hängt an der Größe der Auswahl, an der Art des Objekts und
   am Schalter „Geschäftsobjekte bearbeiten". Geschlossen wird es von
   closeMenus() — es trägt die Klasse .menu und hängt damit schon an Escape
   und am Klick daneben. */
function ctxMenuOeffnen(n, x, y){
  const m = $('ctxMenu');
  const list = [...S.sel].map(id => S.graph.byId.get(id)).filter(k => k && !k.hidden);
  const einzeln = S.sel.size <= 1 && n.kind === 'object';      // Quellen kennen weder Pflege noch Nachbarn
  const weg = loeschbar();                  // auch Ausgeblendetes, in der Liste wählbar
  m.innerHTML =
    (list.length ? `<button data-ctx="hide">${list.length > 1 ? list.length + ' Objekte ausblenden' : 'Ausblenden'}</button>` : '')
    + (einzeln && !n.hidden ? `<button data-ctx="related">Verknüpfte Objekte ins Diagramm holen</button>`
        + `<button data-ctx="bezdlg">Verknüpfte Objekte wählen …</button>` : '')
    + (einzeln && pflegeErlaubt()
        ? `<button data-ctx="edit">Bearbeiten …</button>`
          + (S.mode !== 'quellen' ? `<button data-ctx="attrdlg">Attribute zusammenführen …</button>` : '')
        : '')
    + (weg.length
        ? `<button data-ctx="export">${weg.length} ${S.mode === 'quellen'
            ? (weg.length > 1 ? 'Quelltabellen' : 'Quelltabelle')
            : (weg.length > 1 ? 'Geschäftsobjekte' : 'Geschäftsobjekt')} als YAML exportieren</button>` : '')
    + (pflegeErlaubt() && weg.length
        ? `<hr><button data-ctx="delete">${weg.length > 1 ? weg.length + ' Objekte' : 'Objekt'} löschen …</button>` : '');
  if(!m.innerHTML){ closeMenus(); return; }
  m.querySelectorAll('[data-ctx]').forEach(b=> b.onclick = ()=>{
    closeMenus();
    const a = b.dataset.ctx;
    if(a === 'hide'){
      setGroupVisible(list, false);
      toast(list.length + (list.length === 1 ? ' Objekt ausgeblendet' : ' Objekte ausgeblendet'));
    }
    if(a === 'related') addRelated(n.id);
    if(a === 'bezdlg') beziehungsDialogAuf(n.id);
    if(a === 'edit') pflegeStart(n.id);
    if(a === 'attrdlg') attributDialogAuf(n.id);
    if(a === 'export'){
      const text = auswahlDateiText(weg.map(id => id.slice(2)));
      if(text == null){ toast('Die Auswahl steht so nicht im Modelltext'); return; }
      download(text, dateiName(S.mode === 'quellen' ? '_quellen_auswahl' : '_auswahl', '.yaml'), 'text/yaml');
      toast(weg.length + (weg.length === 1 ? ' Objekt exportiert' : ' Objekte exportiert'));
    }
    if(a === 'delete') pflegeLoeschen(weg);
  });
  closeMenus(m);
  m.style.left = x + 'px'; m.style.top = y + 'px';
  m.classList.add('open');
  // Am rechten und unteren Rand nach innen klappen, sonst stünde das Menü
  // halb außerhalb des Fensters.
  const r = m.getBoundingClientRect();
  if(r.right > window.innerWidth) m.style.left = Math.max(0, x - r.width) + 'px';
  if(r.bottom > window.innerHeight) m.style.top = Math.max(0, y - r.height) + 'px';
}

/* Alle gespeicherten Dateien heißen nach dem Modellnamen oben links, die Art
   steht im Zusatz: _hier, _pos, _quellen, _quellhier. */
const dateiName = (zusatz, endung)=> S.modellName + zusatz + endung;
const uebersichtName = ()=> dateiName('_hier', '.yaml');
/* Was im Dateinamen nicht stehen darf, fällt weg; ein leerer Name gilt nicht. */
const modellNameSauber = s => String(s).replace(/[\\/:*?"<>|]/g, '').trim();
const modellNameFeld = $('modellName');
modellNameFeld.addEventListener('change', ()=>{
  const name = modellNameSauber(modellNameFeld.value);
  if(name) S.modellName = name;
  modellNameFeld.value = S.modellName;
});
modellNameFeld.addEventListener('keydown', ev=>{ if(ev.key === 'Enter') modellNameFeld.blur(); });
/* Die Texte der gespeicherten Dateien — dieselben für die Einzelknöpfe und den
   Projektordner, damit beide nicht auseinanderlaufen. Jede YAML einheitlich. */
const goDateiText = ()=> yamlEinheitlich(S.yamlText);
const quellDateiText = ()=> yamlEinheitlich(quellTextAkt());
/* Ein Auszug der aktuellen Datei mit nur den genannten Objekten bzw.
   Quelltabellen. Er entsteht aus dem Modelltext wie beim Löschen: Kopf (meta,
   Lizenz) und Schreibweise bleiben, Verweise auf nicht Ausgewählte auch — der
   Auszug ist eine wörtliche Kopie der Blöcke. Ein Systemabschnitt ohne
   gewählte Tabelle entfällt. */
function auswahlDateiText(namen){
  const B = aktZerleger()(aktText());
  if(!B) return null;
  const rein = new Set(namen);
  // An Ort und Stelle: aufraeumen() hält die Liste der Zerlegung fest
  for(let i = B.blocks.length - 1; i >= 0; i--)
    if(B.blocks[i].name && !rein.has(B.blocks[i].name)) B.blocks.splice(i, 1);
  if(B.aufraeumen) B.aufraeumen();
  return yamlEinheitlich(pfZusammen(B));
}
/* Die Hierarchiebeschreibung, aus jedem Modus heraus. */
function hierDateiText(){
  return imBereich('hierarchie', ()=>{
    if(!S.outline) parseOutline();
    return outlineToYaml(S.outline.roots);
  });
}
/* Die Diagramm-YAML der Quelltabellen, aus jedem Modus heraus. */
function quellDiagrammeYaml(){
  return imBereich('quellen', ()=>{
    if(!S.outline){ quellModellBauen(); parseOutline(); }
    return outlineToYaml(S.outline.roots);
  });
}

/* Meldungen unten im Bild. Jede Meldung eines Lade- oder Speichervorgangs
   (BIS_OK), Erfolg wie Fehler, und der Hinweis aufs offene Bearbeiten-
   Formular bleiben stehen, bis sie mit OK bestätigt sind —
   sonst ginge eine unter, sobald die nächste kommt. Sie stapeln sich, die
   neueste unten. Kurze Quittungen verschwinden von selbst und ersetzen
   einander. Der Timer sucht seine Zeile über die Kennung: nach standAlsHtml
   sind es neue Knoten. */
const TOAST_KURZ = 1800;
const BIS_OK = Infinity;
function toast(msg, ms = TOAST_KURZ){
  const box = $('toast');
  const bleibt = ms > TOAST_KURZ;
  box.querySelectorAll('.toast-msg').forEach(z=>{
    if(z.querySelector('.toast-text').textContent === String(msg) || (!bleibt && !z.querySelector('.toast-ok'))) z.remove();
  });
  const id = 't' + (toast._n = (toast._n || 0) + 1);
  const z = document.createElement('div');
  z.className = 'toast-msg';
  z.dataset.id = id;
  z.innerHTML = `<span class="toast-text">${esc(msg)}</span>`
    + (bleibt ? '<button class="toast-ok" title="Meldung schließen">OK</button>' : '');
  box.appendChild(z);
  if(!bleibt) setTimeout(()=>{ const alt = box.querySelector(`[data-id="${id}"]`); if(alt) alt.remove(); }, ms);
}
$('toast').addEventListener('click', e=>{
  const z = e.target.closest && e.target.closest('.toast-ok') && e.target.closest('.toast-msg');
  if(z) z.remove();
});

/* ---------- Export ---------- */
function exportSVG(){
  // Auswahl und Filter kurz aufheben, damit das Bild neutral herauskommt
  const sel = S.selected, flt = S.filter, se = S.selEdge, ss = S.sel;
  let b, inner;
  try{
    S.selected = null; S.filter = ''; S.selEdge = null; S.sel = new Set(); S.exporting = true;
    draw();
    b = bbox(30);
    inner = gEdges.outerHTML + gNodes.outerHTML;
  } finally {
    // Muss auch bei einem Fehler zurückgesetzt werden: bleibt der Schalter
    // stehen, verlieren alle Kanten ihre Klickfläche.
    S.selected = sel; S.filter = flt; S.selEdge = se; S.sel = ss; S.exporting = false;
    draw();
  }
  const att = attributionLine();
  const foot = att ? 20 : 0;
  const head = hierExportHeader(b);            // Titel + Beschreibung (nur Hierarchie)
  const headH = head ? head.height : 0;
  const topY = b.y - headH, totalH = headH + b.h + foot;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(b.w)}" height="${Math.round(totalH)}" viewBox="${b.x} ${topY} ${b.w} ${totalH}">
<style>${SVG_CSS}
.att{font:400 10px "IBM Plex Mono",ui-monospace,monospace;fill:#5E717F}
.hx-ttl{font:600 20px "Space Grotesk",sans-serif;fill:#122029}
.hx-dsc{font:400 12px "Space Grotesk",sans-serif;fill:#5E717F}
.hx-h{font-family:"Space Grotesk",sans-serif;font-weight:700;fill:#122029}
.hx-q{font-family:"Space Grotesk",sans-serif;font-style:italic;fill:#5E717F}</style>
<rect x="${b.x}" y="${topY}" width="${b.w}" height="${totalH}" fill="#E7ECF1"/>
${head ? head.svg : ''}
${inner}
${att ? `<text class="att" x="${b.x + 12}" y="${b.y + b.h + 13}">${esc(att)}</text>` : ''}
</svg>`;
}
/* Browser deckeln Canvas-Flächen (üblich 16384 px je Seite); darüber liefert
   toBlob kommentarlos nichts. Vorab prüfen und benennen statt still scheitern. */
const PNG_MAX_SIDE = 16384;

function exportPNG(scale){
  scale = scale || 2;
  const b = bbox(30);
  const head = hierExportHeader(b);
  const headH = head ? head.height : 0;
  const w = Math.round(b.w*scale), h = Math.round((headH + b.h + (attributionLine() ? 20 : 0))*scale);
  if(w > PNG_MAX_SIDE || h > PNG_MAX_SIDE){
    toast(`PNG wäre ${w} × ${h} px — zu groß für den Browser. Kleinerer Maßstab oder SVG.`);
    return;
  }
  const blob = new Blob([exportSVG()], {type:'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = ()=>{
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#E7ECF1'; ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(bl=>{
      URL.revokeObjectURL(url);
      if(!bl){ toast('PNG-Export fehlgeschlagen — SVG nutzen'); return; }
      downloadBlob(bl, dateiName('', '.png'));
    });
  };
  img.onerror = ()=>{ toast('PNG-Export fehlgeschlagen — SVG nutzen'); URL.revokeObjectURL(url); };
  img.src = url;
}
function download(text, name, type){ downloadBlob(new Blob([text], {type}), name); }
function downloadBlob(blob, name){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=> URL.revokeObjectURL(a.href), 4000);
}

/* ---------- Dateien laden ---------- */
$('fileInput').addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(t => loadYaml(swEinlesen(t, 'go', null), f.name));
  e.target.value = '';
});
$('deltaInput').addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(t => loadDelta(t));
  e.target.value = '';
});

/* ---------- Delta-Geschäftsobjekte einspielen ----------
   Neue Objekte kommen hinzu; bei Namensgleichheit entsteht ein Superset aus
   beiden Fassungen: Listen (Quellen, Business Keys, Attribute, Beziehungen)
   werden vereinigt, einzelne Werte (Domain, Beschreibung) nimmt das Delta.
   Zusammenführung auf Textebene (Objektblöcke), damit Attribute, Beschreibungen
   und Kommentare erhalten bleiben; danach wird das Ganze neu geprüft. */
const BO_HEAD = /^\s*(BusinessObjects|businessObjects|business_objects|Geschaeftsobjekte)\s*:\s*(#.*)?$/;
function splitBusinessObjects(text, kopf = BO_HEAD){
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const col = s => s.replace(/\t/g, '    ').match(/^ */)[0].length;
  const isBlank = s => s.trim() === '' || /^\s*#/.test(s);
  const hi = lines.findIndex(l => kopf.test(l));
  if(hi < 0) return null;
  const headCol = col(lines[hi]);
  let childCol = null, firstIdx = -1;
  for(let i = hi + 1; i < lines.length; i++){
    if(isBlank(lines[i])) continue;
    if(col(lines[i]) <= headCol) break;
    childCol = col(lines[i]); firstIdx = i; break;
  }
  const blocks = []; let endIdx = lines.length;
  if(childCol != null){
    let cur = null;
    for(let i = firstIdx; i < lines.length; i++){
      const l = lines[i];
      if(!isBlank(l) && col(l) <= headCol){ endIdx = i; break; }
      if(!isBlank(l) && col(l) === childCol){
        const m = l.match(/^\s*"?([^":]+?)"?\s*:/);
        if(cur) blocks.push(cur);
        cur = {name: m ? m[1].trim() : l.trim(), lines: [l]};
      } else if(cur) cur.lines.push(l);
    }
    if(cur) blocks.push(cur);
  }
  const preEnd = firstIdx < 0 ? hi + 1 : firstIdx;
  return {childCol, blocks, pre: lines.slice(0, preEnd), post: lines.slice(endIdx)};
}
/* Die Quelltabellen-Datei zerlegen wie splitBusinessObjects, aber zwei Ebenen
   tief: SourceTables › System › Tabelle. Heraus kommt dieselbe Form — pre,
   blocks, post —, damit die Eingriffe der Pflege unverändert arbeiten: jede
   Tabelle ist ein Block mit Kennung „System.Tabelle", die Kopfzeile eines
   Systemabschnitts (samt Kommentaren bis zur ersten Tabelle) ein namenloser
   Block dazwischen. Eine Tabelle der flachen Form (direkt unter SourceTables,
   System im Feld source_system) ist ein Block mit flach: true. Dazu die
   Werkzeuge, die nur hier gebraucht werden: Kopfname beim Umbenennen,
   Umhängen in ein anderes System, Einhängen einer neuen Tabelle. */
function splitQuellTabellen(text){
  const B = splitBusinessObjects(text, QT_HEAD);
  if(!B) return null;
  const blocks = [];
  let tabCol = null;
  B.blocks.forEach(b=>{
    const F = splitObjectFields(b.lines);
    if(F.fields.some(f => QT_TABELLENFELDER.has(f.key))){
      const sf = F.fields.find(f => QT_SYSTEM.includes(f.key));
      const m = sf && sf.lines[0].match(/:\s*"?([^"#]*?)"?\s*(#.*)?$/);
      const system = m && m[1].trim() ? m[1].trim() : null;
      blocks.push({name: system ? system + '.' + b.name : b.name, system, flach: true, lines: b.lines});
      return;
    }
    blocks.push({name: null, system: b.name, lines: [F.head, ...F.vorspann]});
    F.fields.forEach(f=>{
      if(tabCol == null) tabCol = yCol(f.lines[0]);
      blocks.push({name: b.name + '.' + f.key, system: b.name, flach: false, lines: f.lines});
    });
  });
  const sysCol = B.childCol != null ? B.childCol : 2;
  const spalte = () => tabCol != null ? tabCol : sysCol + 2;
  const R = {pre: B.pre, post: B.post, blocks, childCol: sysCol};
  // Im Kopf einer Tabelle steht nur ihr eigener Name, das System steht darüber
  R.kopfName = neu => neu.includes('.') ? neu.slice(neu.indexOf('.') + 1) : neu;
  // Eine Tabelle in den Abschnitt ihres Systems setzen; fehlt er, am Ende anlegen
  R.einhaengen = (blk, system)=>{
    let kopf = blocks.findIndex(x => !x.name && x.system === system);
    if(kopf < 0){
      blocks.push({name: null, system, lines: [' '.repeat(sysCol) + system + ':']});
      kopf = blocks.length - 1;
    }
    let i = kopf + 1;
    while(i < blocks.length && blocks[i].name && blocks[i].system === system && !blocks[i].flach) i++;
    const lines = shiftLines(blk.lines, spalte() - yCol(blk.lines[0]));
    blocks.splice(i, 0, Object.assign({}, blk, {system, flach: false, lines}));
  };
  // Nach einem Systemwechsel die Tabelle umhängen; ein leerer Abschnitt entfällt
  R.umhaengen = name=>{
    const i = blocks.findIndex(x => x.name === name);
    const system = name.slice(0, name.indexOf('.'));
    if(i < 0 || blocks[i].flach || blocks[i].system === system) return;
    const [blk] = blocks.splice(i, 1);
    pfNachspann(blk.lines);
    R.einhaengen(blk, system);
    R.aufraeumen();
  };
  R.aufraeumen = ()=>{
    for(let i = blocks.length - 1; i >= 0; i--){
      const b = blocks[i];
      if(!b.name && b.system && !blocks.some(x => x.name && x.system === b.system && !x.flach)) blocks.splice(i, 1);
    }
  };
  return R;
}

const yCol = s => s.replace(/\t/g, '    ').match(/^ */)[0].length;
const yBlank = s => s.trim() === '' || /^\s*#/.test(s);
const shiftLines = (lines, d)=> d === 0 ? lines.slice() : lines.map(l => l.trim() === '' ? l
  : (d > 0 ? ' '.repeat(d) + l.replace(/\t/g, '    ') : l.replace(/\t/g, '    ').slice(-d)));

function reindentBlock(block, from, to){
  if(from === to || from == null || to == null) return block;
  return {name: block.name, lines: shiftLines(block.lines, to - from)};
}

/* Einen Objektblock in Kopfzeile und Felder zerlegen. Ein Feld ist entweder ein
   Einzelwert („Domain: X", auch mehrzeilig bei „desc: >") oder eine Liste
   („source_systems:" mit eingerückten Einträgen darunter). Was vor dem ersten Feld
   steht — ein Kommentar zum ganzen Objekt — gehört zu keinem Feld und käme
   sonst beim Neuschreiben abhanden: es steht als `vorspann` bereit. */
function splitObjectFields(lines){
  let fieldCol = null;
  for(let i = 1; i < lines.length; i++) if(!yBlank(lines[i])){ fieldCol = yCol(lines[i]); break; }
  const fields = [], vorspann = [];
  let cur = null;
  for(let i = 1; i < lines.length; i++){
    const l = lines[i];
    // Umlaute im Feldnamen: „Geschäftsobjekt:" an Quelltabellen
    const m = (!yBlank(l) && yCol(l) === fieldCol) ? l.match(/^\s*"?([A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß.\/-]*)"?\s*:/) : null;
    if(m){ cur = {key: m[1], lines: [l]}; fields.push(cur); }
    else if(cur) cur.lines.push(l);
    else vorspann.push(l);
  }
  return {head: lines[0], fieldCol, fields, vorspann};
}

/* Die Listeneinträge eines Feldes. Ein Eintrag beginnt mit „- " und reicht bis
   zum nächsten Eintrag derselben Einrückung. */
function splitListItems(field){
  const items = [];
  let cur = null, itemCol = null;
  for(let i = 1; i < field.lines.length; i++){
    const l = field.lines[i];
    if(yBlank(l)){ if(cur) cur.lines.push(l); continue; }
    const c = yCol(l);
    if(/^\s*-\s/.test(l) && (itemCol === null || c === itemCol)){
      itemCol = c; cur = {lines: [l]}; items.push(cur);
    } else if(cur) cur.lines.push(l);
  }
  return {items, itemCol};
}

/* Wodurch ein Listeneintrag identifiziert wird: eine Beziehung über Ziel UND
   Name (unterschiedlich benannte Beziehungen zum selben Objekt sind zwei
   verschiedene), ein Attribut über seinen Namen, ein einfacher Wert über sich
   selbst. Nur die direkten Felder des Eintrags zählen — „to:" unter
   „cardinality:" ist die Kardinalität, nicht das Ziel. */
function listItemKey(item){
  const itemCol = yCol(item.lines[0]);
  // Eine Beziehung erkennt derselbe Leser, der die Datei liest: Name auch
  // unter label/bezeichnung/rolle, Formen B und C. Wer hier nur „name:" sähe,
  // hielte „kauft" und „liefert" zum selben Ziel für eine Beziehung.
  if(item.lines.some(l => /^\s*(-\s*)?to\s*:/.test(l))){
    let roh = null;
    // (der Leser nimmt keine Liste auf oberster Ebene: darum unter einen Schlüssel)
    try { roh = readYaml('x:\n' + item.lines.map(l => l.slice(Math.min(itemCol, yCol(l)))).join('\n')).doc.x; } catch(e){}
    const r = Array.isArray(roh) ? readRel(roh[0]) : null;
    // Ein Name aus Leerzeichen zählt als unbenannt und soll beim Speichern
    // wegfallen: so ein Eintrag gleicht keinem gelesenen und wird neu geschrieben
    const leer = o => o && typeof o === 'object' && ['name','label','bezeichnung','rolle'].some(k => typeof o[k] === 'string' && !o[k].trim());
    if(r) return 'bez:' + r.to + '\u0000' + (r.name || '')
      + (leer(roh[0]) || Object.values(roh[0]).some(leer) ? '\u0000leer' : '');
  }
  const direkt = item.lines
    .filter(l => !yBlank(l) && yCol(l) <= itemCol + 2)
    .map(l => l.replace(/^\s*-\s*/, '').trim());
  let ziel = null, name = null;
  for(const l of direkt){
    const to = l.match(/^to\s*:\s*"?([^"#]+?)"?\s*$/);
    if(to && ziel === null) ziel = to[1].trim();
    const nm = l.match(/^name\s*:\s*"?([^"#]+?)"?\s*$/);
    if(nm && name === null) name = nm[1].trim();
  }
  if(ziel !== null) return 'bez:' + ziel + '\u0000' + (name || '');
  if(name !== null) return 'attr:' + name;
  return 'wert:' + (direkt[0] || '');
}

/* Zwei gleichnamige Objektblöcke zu einem Superset verschmelzen: Listenfelder
   werden vereinigt (Einträge des Deltas ersetzen gleiche der Basis, neue kommen
   dazu), Einzelwerte nimmt das Delta, Felder nur einer Seite bleiben erhalten. */
/* Felder, die der Leser unter mehreren Namen kennt. Schreibt das Delta
   „domain", die Basis „Domain", ist es dasselbe Feld — sonst stünden beide da,
   und gelesen würde das alte. */
const FELD_SCHREIBWEISEN = [['Domain','domain'], ['desc','beschreibung','description'],
  ['business_keys','BusinessKeys'], ['source_systems','sources'], LEADING_KEYS, QT_SYSTEM, QT_GO];
const feldGruppe = k => (FELD_SCHREIBWEISEN.find(g => g.includes(k)) || [k])[0];

/* abgleich: Felder, deren Liste nicht vereinigt, sondern mit dem Delta
   abgeglichen wird — Einträge nur der Basis entfallen. Hat das Delta dort
   keine Einträge, bleibt die Liste der Basis; ist sein Feld eine Abbildung
   (Beziehungen in Form D), gilt sie als Ganzes. Gilt nur auf dieser Ebene.
   behalten(feld, zeilen): ein Eintrag nur der Basis, der trotz Abgleich
   bleibt — etwa eine Beziehung auf eine Tabelle, die das Delta nicht kennt. */
function mergeObjectBlocks(baseLines, deltaLines, abgleich = new Set(), behalten = ()=> false){
  const B = splitObjectFields(baseLines), D = splitObjectFields(deltaLines);
  if(B.fieldCol == null) return deltaLines.slice();
  if(D.fieldCol == null) return baseLines.slice();
  const dByKey = new Map();
  D.fields.forEach(f=>{ const g = feldGruppe(f.key); if(!dByKey.has(g)) dByKey.set(g, f); });
  const out = [B.head], benutzt = new Set();

  B.fields.forEach(bf=>{
    const g = feldGruppe(bf.key);
    benutzt.add(g);
    let df = dByKey.get(g);
    if(!df){ out.push(...bf.lines); return; }
    // geschrieben wird unter dem Namen der Basis
    if(df.key !== bf.key) df = {key: bf.key, lines: [df.lines[0].replace(df.key, bf.key), ...df.lines.slice(1)]};
    const bl = splitListItems(bf), dl = splitListItems(df);
    const abgleichen = abgleich.has(g);
    const ohneWert = f => /:\s*(#.*)?$/.test(f.lines[0]);
    if(abgleichen && !dl.items.length){
      const DA = ohneWert(df) ? splitObjectFields(df.lines) : null;
      if(!DA || DA.fieldCol == null){ out.push(...bf.lines); return; }          // Delta ohne Einträge: Basis bleibt
      // Abbildung (Form D): sie gilt, dazu was nur die Basis hat und bleiben soll
      const BA = !bl.items.length && ohneWert(bf) ? splitObjectFields(bf.lines) : null;
      const zeilen = df.lines.slice(), nachspann = pfNachspann(zeilen);
      if(BA && BA.fieldCol != null) BA.fields.forEach(sub=>{
        if(!DA.fields.some(x => x.key === sub.key) && behalten(g, sub.lines)){
          const z = sub.lines.slice(); pfNachspann(z);
          zeilen.push(...shiftLines(z, DA.fieldCol - BA.fieldCol));
        }
      });
      out.push(...zeilen, ...nachspann); return;
    }
    // Abbildung gegen Abbildung (relationships in Form D): Einträge vereinigen
    // wie die Felder eines Objekts, statt die Abbildung der Basis zu verwerfen
    // (nur bei leerer Kopfzeile — „desc: |" mit „Hinweis: …" darunter ist Text)
    if(!bl.items.length && !dl.items.length && ohneWert(bf) && ohneWert(df) && splitObjectFields(bf.lines).fieldCol != null
       && splitObjectFields(df.lines).fieldCol != null){ out.push(...mergeObjectBlocks(bf.lines, df.lines)); return; }
    if(!bl.items.length || !dl.items.length){ out.push(...df.lines); return; }  // Einzelwert: Delta gewinnt
    const dShift = bl.itemCol - dl.itemCol;                                     // Einrückung angleichen
    const dRest = new Map();
    dl.items.forEach(it=>{ const k = listItemKey(it); if(!dRest.has(k)) dRest.set(k, it); });
    out.push(bf.lines[0]);
    bl.items.forEach(bi=>{
      const k = listItemKey(bi);
      const di = dRest.get(k);
      if(di){ out.push(...shiftLines(di.lines, dShift)); dRest.delete(k); }     // Delta ist die neuere Fassung
      else if(!abgleichen || behalten(g, bi.lines)) out.push(...bi.lines);      // beim Abgleich entfällt er, wenn nicht behalten
    });
    dRest.forEach(di => out.push(...shiftLines(di.lines, dShift)));             // was das Delta zusätzlich hat
  });
  D.fields.forEach(df=>{                                                        // Felder, die nur das Delta hat
    if(!benutzt.has(feldGruppe(df.key))) out.push(...shiftLines(df.lines, B.fieldCol - D.fieldCol));
  });
  return out;
}

function mergeGoText(baseText, deltaText){
  const B = splitBusinessObjects(baseText), D = splitBusinessObjects(deltaText);
  if(!B || !D) return null;
  const order = [], map = new Map();
  B.blocks.forEach(b=>{ if(!map.has(b.name)) order.push(b.name); map.set(b.name, b); });
  let added = 0, merged = 0;
  const ziel = B.childCol != null ? B.childCol : D.childCol;
  D.blocks.forEach(d=>{
    const dd = reindentBlock(d, D.childCol, ziel);
    const vorhanden = map.get(d.name);
    if(vorhanden){
      merged++;
      map.set(d.name, {name: d.name, lines: mergeObjectBlocks(vorhanden.lines, dd.lines)});
    } else {
      added++; order.push(d.name);
      map.set(d.name, dd);
    }
  });
  const body = [];
  order.forEach(nm => body.push(...map.get(nm).lines));
  return {text: [...B.pre, ...body, ...B.post].join('\n'), added, merged};
}
function loadDelta(text){
  const merged = mergeGoText(S.yamlText, swEinlesen(text, 'go', S.model));
  if(!merged){ toast('Keine Geschäftsobjekte in der Datei gefunden', BIS_OK); return; }
  const alt = S.model;
  S.model = buildModel(merged.text);
  domaenenNachziehen(alt, S.model);
  S.yamlText = merged.text;
  quellModellBauen();
  renderMessages(); syncLayoutMenu();
  // Kein resetHistory: die Verlaufsstände tragen den Modelltext mit, ein Delta
  // ist damit eine ganz normale Aktion — Strg+Z nimmt es wieder heraus.
  ansichtNeu();                          // vorhandene bleiben, neue werden platziert; persistiert in den Verlauf
  toast(`Delta: ${merged.added} neu, ${merged.merged} zusammengeführt`, BIS_OK);
}
$('layoutInput').addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(t=>{
    try{
      const obj = JSON.parse(t);
      adoptLayoutFile(obj);
      einstellungenAnwenden(!(obj && obj.zusatzfelder));
      syncLayoutMenu(); syncEinstMenu();
      ansichtNeu();
      toast('Positionsinformationen übernommen', BIS_OK);
    }
    catch(_){ toast('Die JSON-Datei lässt sich nicht lesen', BIS_OK); }
  });
  e.target.value = '';
});

/* Hierarchiebeschreibung aus einer Datei laden. Ersetzt die Übersicht; die je
   Diagramm gespeicherten Bearbeitungen (die auf die alten Kennungen zeigen)
   werden dabei verworfen. */
function loadUebersicht(text){
  const fehler = diagrammDateiFehler(text);
  if(fehler){ toast('Hierarchiebeschreibung nicht geladen: ' + fehler, BIS_OK); return; }
  text = swDiagrammeEinlesen(text, 'go');
  const H = S.bereiche.hierarchie = Object.assign(neuerBaum(), {outlineText: text});
  imBereich('hierarchie', parseOutline);
  writeStore();
  if(S.mode === 'hierarchie') setMode('hierarchie');
  const bad = H.outline.messages.filter(m => m.level !== 'info').length;
  toast(bad ? `Hierarchiebeschreibung geladen · ${bad} Hinweise` : 'Hierarchiebeschreibung geladen', BIS_OK);
}

$('uebersichtInput').addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(t => loadUebersicht(t));
  e.target.value = '';
});

/* Nach geändertem Modell die laufende Ansicht neu aufbauen. Im Bereich der
   Quelltabellen nie über setView: das legte die Lagen der Geschäftsobjekte
   unter den gleichlautenden Kennungen der Tabellen ab. In der Hierarchie
   ebenso wenig: dort wird persist() zu hierPersist(), und setView legte die
   Lagen der Komplettansicht als Anordnung des gewählten Diagramms ab. */
function ansichtNeu(opts){
  if(S.mode === 'quellen'){ setMode('quellen'); return; }
  if(S.mode === 'hierarchie'){ setMode('hierarchie'); hierPersist(); return; }
  setView(opts);
}

/* Quelltabellen laden: eine eigene Datei. Ist sie nicht lesbar, bleibt der
   bisherige Stand. Die Diagramme behalten ihre Anordnung; neue Tabellen
   werden platziert. Fehlen Tabellen der bisherigen Datei, wird gefragt, ob
   die Geschäftsobjekte, die nur aus ihnen stammen, mitgelöscht werden; dann
   verlieren auch die übrigen die Herkunft aus diesen Tabellen. */
function loadQuellen(text, name){
  if(S.pflege){ toast('Erst das offene Bearbeiten-Formular speichern oder abbrechen', BIS_OK); return; }
  try{ buildModel(text, 'quelle'); }
  catch(err){ toast('Quelltabellen nicht lesbar: ' + err.message, BIS_OK); return; }
  text = swEinlesen(text, 'quelle', S.quellModell || null);
  const altTabellen = S.quellModell ? S.quellModell.objects : {};
  S.quellText = text;
  S.quellFileName = name || 'quelltabellen.yaml';
  quellModellBauen();
  S.bereiche.quellen.outline = null;
  const weg = new Set(Object.keys(altTabellen).filter(n => !S.quellModell.objects[n]));
  /* Zur bisherigen Datei gehört ein Objekt über Table_Sources oder weil eine
     ihrer Tabellen es unter business_object nennt — die mitgelieferte Vorlage
     ist nie übernommen, ihre Objekte haben keine Table_Sources. Verwaist ist
     es, wenn ihm keine Tabelle bleibt und die neue Datei es nicht nennt. */
  const zuAlt = new Set(zuordnung(altTabellen).values());
  const zuNeu = new Set(zuordnung(S.quellModell.objects).values());
  const waisen = Object.values(S.model.objects)
    .filter(o => (o.tabQuellen.length || zuAlt.has(o.name))
      && o.tabQuellen.every(n => weg.has(n)) && !zuNeu.has(o.name)).map(o => o.name);
  const loeschen = waisen.length > 0 && confirm(waisenFrage(waisen));
  if(loeschen) waisenLoeschen(waisen);
  else weg.clear();                      // ohne Zustimmung bleibt es beim Bisherigen
  // Beim Laden läuft die Übernahme in die Geschäftsobjekte mit — ein Schritt im Verlauf
  const u = goAusQuellenUebernehmen(weg);
  // Erst die Ansicht, dann ablegen: der Neuaufbau legt neue Kästen ab, und
  // davor geschrieben entstünden zwei Verlaufsschritte statt einem
  if(S.mode === 'quellen') setMode('quellen');
  else if(u.geaendert || loeschen){ renderMessages(); syncLayoutMenu(); ansichtNeu({autoFit:false}); }
  else renderMessages();                 // der Abgleich hängt auch an den Tabellen allein
  writeStore();
  const n = Object.keys(S.quellModell.objects).length;
  const bad = S.quellModell.messages.filter(m => m.level !== 'info').length;
  toast(n + ' Quelltabellen geladen' + (bad ? ` · ${bad} Hinweise` : '')
    + (loeschen ? ` · ${waisen.length} gelöscht` : '') + ' · ' + uebernahmeText(u), BIS_OK);
}

const namenKurz = namen => namen.length > 8 ? namen.slice(0, 8).join(', ') + ` … und ${namen.length - 8} weitere` : namen.join(', ');
function waisenFrage(namen){
  return `${namen.length} Geschäftsobjekt(e) stammen nur aus Tabellen, die in der neuen Datei fehlen: ${namenKurz(namen)}.`
    + ' Mitlöschen? Beziehungen auf sie werden mit entfernt.';
}

/* Wie das Löschen in der Pflege: der Block samt eingehender Beziehungen und
   der Eintrag in der Hierarchie. */
function waisenLoeschen(namen){
  let text = S.yamlText;
  namen.forEach(n => { text = goObjektLoeschen(text, n) ?? text; });
  S.yamlText = text;
  S.model = buildModel(text);
  const H = S.bereiche.hierarchie;
  const roh = H.outlineText;
  const neu = namen.reduce((t, n)=> uebersichtObjekt(t, n, null), roh);
  if(neu !== roh){ H.outlineText = neu; H.outline = null; }
}

/* Delta Quelltabellen: wie das Delta der Geschäftsobjekte, nur zwei Ebenen
   tief. Neue Tabellen kommen in den Abschnitt ihres Systems (fehlt er, wird
   er angelegt), gleichnamige werden zum Superset verschmolzen. Nur Spalten
   (attributes) und Beziehungen (relationships) werden abgeglichen: nennt das
   Delta welche, entfallen die, die nur im Bestand stehen; nennt es keine,
   bleiben sie. Eine Beziehung auf eine Tabelle, die das Delta nicht
   enthält, bleibt stehen: über sie sagt das Delta nichts. Tabellen werden
   nie gelöscht. */
function mergeQuellText(baseText, deltaText){
  const B = splitQuellTabellen(baseText), D = splitQuellTabellen(deltaText);
  if(!B || !D) return null;
  const spalte = blk => yCol(blk.lines[0]);
  let added = 0, merged = 0;
  const imDelta = new Set(D.blocks.filter(d => d.name).map(d => d.name));
  D.blocks.filter(d => d.name).forEach(d=>{
    const da = B.blocks.find(b => b.name === d.name);
    if(da){
      merged++;
      // Das Ziel einer Beziehung: ihr flachstes „to:" (tiefer steht die Kardinalität),
      // ohne System das der eigenen Tabelle
      const ausserhalb = (feld, zeilen)=>{
        if(feld !== 'relationships') return false;
        const to = zeilen.filter(l => !yBlank(l) && /^\s*(-\s*)?to\s*:/.test(l)).sort((a, b)=> yCol(a) - yCol(b))[0];
        const m = to && to.match(/to\s*:\s*"?([^"#]*?)"?\s*(#.*)?$/);
        if(!m || !m[1]) return false;
        const ziel = m[1].includes('.') || !da.system ? m[1] : da.system + '.' + m[1];
        return !imDelta.has(ziel);
      };
      da.lines = mergeObjectBlocks(da.lines, shiftLines(d.lines, spalte(da) - spalte(d)), new Set(['attributes', 'relationships']), ausserhalb);
    } else {
      added++;
      B.einhaengen({name: d.name, lines: d.lines}, d.name.slice(0, d.name.indexOf('.')));
    }
  });
  return {text: pfZusammen(B), added, merged};
}

function loadQuellDelta(text){
  if(S.pflege){ toast('Erst das offene Bearbeiten-Formular speichern oder abbrechen', BIS_OK); return; }
  try{ buildModel(text, 'quelle'); }
  catch(err){ toast('Quelltabellen nicht lesbar: ' + err.message, BIS_OK); return; }
  const m = mergeQuellText(quellTextAkt(), swEinlesen(text, 'quelle', S.quellModell));
  if(!m){ toast('Keine Quelltabellen in der Datei gefunden', BIS_OK); return; }
  S.quellText = m.text;
  quellModellBauen();
  S.bereiche.quellen.outline = null;
  const u = goAusQuellenUebernehmen();
  if(S.mode === 'quellen') setMode('quellen');
  else if(u.geaendert){ renderMessages(); syncLayoutMenu(); ansichtNeu({autoFit:false}); }
  else renderMessages();                 // der Abgleich hängt auch an den Tabellen allein
  writeStore();
  toast(`Delta Quelltabellen: ${m.added} neu, ${m.merged} zusammengeführt · ` + uebernahmeText(u), BIS_OK);
}

/* Die Diagramme der Quelltabellen aus einer Datei: ersetzt sie samt den je
   Diagramm gespeicherten Bearbeitungen, wie bei der Hierarchiebeschreibung. */
function loadQuellDiagramme(text){
  const fehler = diagrammDateiFehler(text);
  if(fehler){ toast('Quelltabellen-Diagramme nicht geladen: ' + fehler, BIS_OK); return; }
  text = swDiagrammeEinlesen(text, 'quelle');
  S.bereiche.quellen = Object.assign(neuerBaum(), {outlineText: text});
  writeStore();
  if(S.mode === 'quellen') setMode('quellen');
  // Wie bei der Hierarchie: unbekannte Tabellen nennt die Meldung, statt still zu fehlen
  const bad = buildOutline(text, S.quellModell).messages.filter(m => m.level !== 'info').length;
  toast(bad ? `Quelltabellen-Diagramme geladen · ${bad} Hinweise` : 'Quelltabellen-Diagramme geladen', BIS_OK);
}

$('quellInput').addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(t => loadQuellen(t, f.name));
  e.target.value = '';
});
$('quellDeltaInput').addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(t => loadQuellDelta(t));
  e.target.value = '';
});
$('quellDiagInput').addEventListener('change', e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(t => loadQuellDiagramme(t));
  e.target.value = '';
});

const dz = $('dropzone'), wrap = $('canvasWrap');
let dragDepth = 0;
['dragenter','dragover'].forEach(t => wrap.addEventListener(t, e=>{
  e.preventDefault(); if(t === 'dragenter') dragDepth++; dz.classList.add('on');
}));
['dragleave','drop'].forEach(t => wrap.addEventListener(t, e=>{
  e.preventDefault();
  if(t === 'dragleave'){ dragDepth--; if(dragDepth > 0) return; }
  dragDepth = 0; dz.classList.remove('on');
}));
wrap.addEventListener('drop', e=>{
  const f = e.dataTransfer.files[0]; if(!f) return;
  f.text().then(t => loadYaml(swEinlesen(t, 'go', null), f.name));
});

/* Eingebettet steht das Beispielmodell ohne Leerraum am Ende und mit LF */
const istBeispielmodell = text => typeof DEFAULT_YAML !== 'undefined' && typeof DEFAULT_UEBERSICHT !== 'undefined'
  && String(text).replace(/\r\n?/g, '\n').trimEnd() === DEFAULT_YAML.trimEnd();
async function loadYaml(text, name, preset){
  try{
    const model = buildModel(text);
    S.model = model;
    S.yamlText = text;
    S.fileName = name || 'modell.yaml';
    S.modellName = (preset && preset.modellName) || modellNameSauber(S.fileName.replace(/\.[^.]+$/, '')) || 'modell';
    S.selected = null;
    // Nur Ansicht 1 wie in adoptLayoutFile — sonst wiche ein zurückgenommener
    // Stand der Form nach vom geladenen ab und gälte als ungesichert
    S.saved = {1:{}};
    S.routes = {1:{}};
    S.content = {1:{}};
    S.hidden = new Set();
    S.kantenAus = new Set();
    S.lizenzAn = true;
    // Übersicht und Quelltabellen-Diagramme zum neuen Modell neu prüfen
    S.bereiche = {hierarchie: neuerBaum(), quellen: neuerBaum()};
    loeschWahl = null;
    // Die Quelltabellen sind eine eigene Datei: ein neues Modell lässt sie stehen
    if(preset && typeof preset.quellYaml === 'string'){
      S.quellText = preset.quellYaml;
      if(preset.quellFileName) S.quellFileName = preset.quellFileName;
    }
    if(preset) adoptLayoutFile(preset);
    // Die mitgelieferte Übersicht gehört nur zum mitgelieferten Beispielmodell.
    // Ein anderes Modell ohne Hierarchie beginnt leer — sonst erschiene sie, sobald
    // es ein gleichnamiges Objekt (Kunde) hat, wie eine eigene, alte Hierarchie.
    // Jedes andere ohne Hierarchie bekommt „Überblick" und je Domäne ein Diagramm.
    if(!S.bereiche.hierarchie.outlineText)
      S.bereiche.hierarchie.outlineText = istBeispielmodell(text) ? DEFAULT_UEBERSICHT
        : imBereich('hierarchie', ()=> domaenenUebersicht(model));
    einstellungenAnwenden(!(preset && preset.zusatzfelder));   // vor resetHistory: kein ungesicherter Start
    quellModellBauen();
    modellNameFeld.value = S.modellName;
    syncEinstMenu();
    renderMessages();
    syncLayoutMenu();
    ansichtNeu();
    resetHistory();                      // geladener Stand ist der Anfang des Verlaufs
    const bad = model.messages.filter(m => m.level !== 'info').length;
    toast(bad ? `${Object.keys(model.objects).length} Objekte geladen · ${bad} Hinweise`
              : `${Object.keys(model.objects).length} Objekte geladen`, BIS_OK);
  }catch(err){
    toast('Datei nicht lesbar: ' + err.message, BIS_OK);
  }
}

/* ---------- Stand sichern ----------
   Der ganze Stand — Modelltext, Hierarchie, Anordnung, Kantenzüge,
   Einstellungen — wird in das Dokument selbst eingebacken. Beim Öffnen liest
   boot() ihn aus <script id="bakedState"> und ist sofort wieder dort, wo man
   aufgehört hat. Die Datei bleibt dabei eigenständig und ohne Nachladen. */
function standAlsHtml(){
  const el = $('bakedState');
  const before = el.textContent;
  // Die eingebetteten Dateien einheitlich wie beim Herunterladen (yamlEinheitlich)
  const texte = modellTexte();
  if(texte.yaml) texte.yaml = yamlEinheitlich(texte.yaml);
  if(texte.quellYaml) texte.quellYaml = yamlEinheitlich(texte.quellYaml);
  el.textContent = JSON.stringify(
    Object.assign(texte, layoutFile())
  ).replace(/</g, '\\u003c');

  // Generierte Bereiche leeren, damit die Datei klein bleibt; stehende
  // Meldungen gehören nicht in die Datei, bleiben aber auf dem Schirm
  const meldungen = $('toast').innerHTML;
  ['canvas','objectList','msgList','legend','detailBody','toast'].forEach(id => $(id).innerHTML = '');
  const html = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  el.textContent = before;
  $('toast').innerHTML = meldungen;

  initSvg(); draw(); renderObjectList(); renderMessages(); renderLegend(); renderDetails();
  return html;
}

function exportHTML(){
  download(standAlsHtml(), dateiName('', '.html'), 'text/html');
  gesichert = verlaufsStand();
  toast('Eigenständige HTML-Datei gesichert', BIS_OK);
}

/* Der Name der gerade geöffneten Datei als Vorschlag im Dialog — nur so lässt
   sich im Dateiauswahlfenster genau sie wieder treffen und überschreiben. */
function htmlDateiname(){
  const pfad = (window.location && window.location.pathname) || '';
  let roh = '';
  try{ roh = decodeURIComponent(pfad.split('/').pop() || ''); }catch(_){ roh = ''; }
  return /\.html?$/i.test(roh) ? roh : dateiName('', '.html');
}

/* In eine bestehende Datei zurückschreiben, statt bei jedem Sichern eine neue
   anzulegen. Der Dialog kommt vor jedem Speichern: der Browser vergibt die
   Schreiberlaubnis nur auf ausdrückliche Wahl des Nutzers, und so ist zugleich
   immer zu sehen, welche Datei überschrieben wird. Wo der Browser das nicht
   kann (Firefox, Safari, Sandkasten), bleibt es beim Download. */
async function speichernInDatei(){
  // Ein offenes Formular steht nur im DOM, nicht im Modell — es stillschweigend
  // zu übergehen sicherte einen Stand ohne die gerade getippten Änderungen.
  if(S.pflege){ toast('Erst das offene Bearbeiten-Formular speichern oder abbrechen', BIS_OK); return; }
  // Den Dateizugriff gibt der Browser nur einer über http(s) geladenen Seite.
  // Direkt aus einer Datei geöffnet (file://) fehlt er — dann bleibt der
  // Download, und der Grund gehört benannt statt verschwiegen.
  if(!window.showSaveFilePicker){
    const ausDatei = window.location && window.location.protocol === 'file:';
    toast(ausDatei
      ? 'Aus einer Datei geöffnet kann der Browser nicht zurückschreiben — es wird heruntergeladen'
      : 'Dieser Browser kann nicht in eine Datei zurückschreiben — es wird heruntergeladen', BIS_OK);
    exportHTML();
    return;
  }
  let datei;
  try{
    datei = await window.showSaveFilePicker({
      suggestedName: htmlDateiname(),
      types:[{description:'HTML-Datei', accept:{'text/html':['.html', '.htm']}}]
    });
  }catch(_){ return; }                   // Dialog abgebrochen — das ist keine Störung
  try{
    const schreiber = await datei.createWritable();
    await schreiber.write(standAlsHtml());
    await schreiber.close();
    gesichert = verlaufsStand();
    toast('Stand gespeichert: ' + datei.name, BIS_OK);
  }catch(err){
    toast('Speichern fehlgeschlagen: ' + err.message, BIS_OK);
  }
}

/* ---------- Projektordner ----------
   Die Dateien eines Modells liegen gemeinsam in einem Ordner, so wie sie im Git
   gepflegt werden: <name>.yaml, <name>_hier.yaml, <name>_pos.json und — sobald
   es Quelltabellen gibt — <name>_quellen.yaml und <name>_quellhier.yaml. Chrome
   und Edge schreiben direkt in den Ordner zurück (showDirectoryPicker). Firefox
   und Safari können einen Ordner nur lesen (webkitdirectory); dort wird beim
   Speichern heruntergeladen. Die Einzelpunkte im Menü bleiben daneben stehen. */
const PROJEKT_ZUSATZ = ['_hier', '_pos', '_quellen', '_quellhier'];
let projekt = null;                      // {ordner: Handle (null beim Nur-Lesen), name}

/* Name und Text jeder Projektdatei. Die Diagrammtexte stehen in _hier und
   _quellhier — in der _pos.json nicht noch einmal, sonst zeigte Git jede
   Änderung doppelt und beide Stellen könnten sich widersprechen. */
function projektDateien(){
  const pos = layoutFile();
  delete pos.uebersichtText;
  delete pos.quelltabellen.uebersichtText;
  const d = [
    [dateiName('', '.yaml'), goDateiText()],
    [uebersichtName(), hierDateiText()],
    [dateiName('_pos', '.json'), JSON.stringify(pos, null, 2)]
  ];
  if(S.quellenAn || S.quellText){
    d.push([dateiName('_quellen', '.yaml'), quellDateiText()]);
    d.push([dateiName('_quellhier', '.yaml'), quellDiagrammeYaml()]);
  }
  return d;
}

const ohneEndung = n => n.replace(/\.[^.]+$/, '');
/* Geschäftsobjekt-Dateien sind die YAML ohne einen der Zusätze. */
const goKandidaten = namen => namen.filter(n => /\.ya?ml$/i.test(n)
  && !PROJEKT_ZUSATZ.some(z => ohneEndung(n).endsWith(z)));

/* Die Dateien eines Ordners laden — [{name, text()}], gleich ob aus dem
   Ordner-Handle oder aus dem Dateifeld. Geladen wird über denselben Weg wie
   beim Öffnen einer gesicherten HTML: ein Stand aus der _pos.json, ergänzt um
   die Texte der übrigen Dateien, geht an loadYaml. So bleiben die je Diagramm
   gespeicherten Bearbeitungen erhalten, die loadUebersicht verwürfe. Ist eine
   Datei falsch, wird nichts geladen und der bisherige Stand bleibt. */
async function projektLaden(dateien, ordnerName){
  if(S.pflege){ toast('Erst das offene Bearbeiten-Formular speichern oder abbrechen', BIS_OK); return false; }
  const nachName = new Map(dateien.map(f => [f.name, f]));
  let kand = goKandidaten([...nachName.keys()]);
  if(kand.length > 1){
    const mitPos = kand.filter(n => nachName.has(ohneEndung(n) + '_pos.json'));
    if(mitPos.length) kand = mitPos;
  }
  if(!kand.length){ toast('Im Ordner liegt keine Geschäftsobjekt-Datei (Name.yaml) — nichts geladen', BIS_OK); return false; }
  if(kand.length > 1){
    toast('Mehrere Geschäftsobjekt-Dateien im Ordner: ' + kand.join(', ') + ' — nichts geladen', BIS_OK);
    return false;
  }
  const goName = kand[0];
  let b = ohneEndung(goName);
  // Heißt die GO-Datei anders als ihre Begleitdateien (etwa „x(1).yaml" nach einem
  // Download neben „x_hier.yaml"), gehören diese dazu — wenn es nur einen solchen Namen gibt
  const begleitGrund = n => { const o = ohneEndung(n), z = PROJEKT_ZUSATZ.find(z => o.endsWith(z));
    return z && /\.(ya?ml|json)$/i.test(n) ? o.slice(0, -z.length) : null; };
  const gruende = new Set([...nachName.keys()].map(begleitGrund).filter(g => g !== null));
  const abweichend = !gruende.has(b) && gruende.size === 1;
  if(abweichend) b = [...gruende][0];
  const lies = async n => nachName.has(n) ? nachName.get(n).text() : null;
  const go = await lies(goName);
  const hier = await lies(b + '_hier.yaml'), posText = await lies(b + '_pos.json');
  const quell = await lies(b + '_quellen.yaml'), quellhier = await lies(b + '_quellhier.yaml');
  let pos = {};
  if(posText !== null){
    try{ pos = JSON.parse(posText); }
    catch(_){ toast(b + '_pos.json lässt sich nicht lesen — nichts geladen', BIS_OK); return false; }
  }
  for(const [n, t] of [[b + '_hier.yaml', hier], [b + '_quellhier.yaml', quellhier]]){
    const fehler = t !== null && t.trim() && diagrammDateiFehler(t);
    if(fehler){ toast(n + ' nicht geladen: ' + fehler, BIS_OK); return false; }
  }
  const q = Object.assign({}, pos.quelltabellen, {uebersichtText: quellhier || ''});
  if(typeof q.an !== 'boolean') q.an = quell !== null;
  const stand = Object.assign({}, pos, {modellName: b, uebersichtText: hier || '', quelltabellen: q,
    quellYaml: quell || '', quellFileName: b + '_quellen.yaml'});
  await loadYaml(go, goName, stand);
  if(S.yamlText !== go || S.modellName !== b) return false;   // loadYaml hat den Grund schon gemeldet
  const dabei = [[hier, '_hier'], [posText, '_pos'], [quell, '_quellen'], [quellhier, '_quellhier']]
    .filter(([t]) => t !== null).map(([, z]) => z);
  toast(`Projekt ${ordnerName || b}: ${Object.keys(S.model.objects).length} Objekte`
    + (dabei.length ? ' · ' + dabei.join(', ') : '')
    + (abweichend ? ` · Geschäftsobjekte aus ${goName}, Modellname ${b}` : ''), BIS_OK);
  return true;
}

/* Der Ordnerdialog — beim Öffnen wie beim Speichern, damit sich der
   Projektordner jederzeit wechseln lässt. Vorgeschlagen wird der offene,
   sonst der zuletzt gewählte Ordner. Lässt sich ein gemerkter Ordner nicht
   mehr als Startpunkt nutzen (verschoben, gelöscht), geht der Dialog ohne ihn
   auf. Abgebrochen gibt es null. */
async function ordnerWaehlen(){
  const vorschlag = (projekt && projekt.ordner) || await gemerkterOrdner();
  const opt = {id:'projekt', mode:'readwrite'};
  if(vorschlag) opt.startIn = vorschlag;
  try{ return await window.showDirectoryPicker(opt); }
  catch(err){
    if(!vorschlag || err.name === 'AbortError') return null;
  }
  delete opt.startIn;
  try{ return await window.showDirectoryPicker(opt); }
  catch(_){ return null; }
}

async function projektOeffnen(){
  if(!window.showDirectoryPicker){ $('projektInput').click(); return; }
  const ordner = await ordnerWaehlen();
  if(ordner) await projektAusOrdner(ordner);
}
async function projektAusOrdner(ordner){
  const dateien = [];
  for await (const h of ordner.values())
    if(h.kind === 'file') dateien.push({name: h.name, text: async ()=> (await h.getFile()).text()});
  if(await projektLaden(dateien, ordner.name)) projektSetzen(ordner, ordner.name);
}
$('projektInput').addEventListener('change', async e=>{
  const alle = [...(e.target.files || [])];
  e.target.value = '';
  // Nur die Dateien direkt im gewählten Ordner, nicht die aus Unterordnern
  const pfad = f => (f.webkitRelativePath || '').split('/');
  const oben = alle.filter(f => pfad(f).length <= 2);
  const name = alle.length && pfad(alle[0]).length > 1 ? pfad(alle[0])[0] : '';
  if(await projektLaden(oben, name)) projektSetzen(null, name);
});

async function projektSpeichern(){
  if(S.pflege){ toast('Erst das offene Bearbeiten-Formular speichern oder abbrechen', BIS_OK); return; }
  const dateien = projektDateien();
  let ziel = null;
  // Chrome/Edge: der Dialog fragt jedes Mal, mit dem bisherigen Ordner als Vorschlag
  if(window.showDirectoryPicker){
    ziel = await ordnerWaehlen();
    if(!ziel) return;
  }
  if(!ziel){
    dateien.forEach(([n, t]) => download(t, n, n.endsWith('.json') ? 'application/json' : 'text/yaml'));
    gesichert = verlaufsStand();
    toast(dateien.length + ' Dateien heruntergeladen — dieser Browser kann nicht in den Ordner schreiben;'
      + ' sie liegen im Download-Ordner und gehören von dort ins Projektverzeichnis', BIS_OK);
    return;
  }
  try{
    for(const [n, t] of dateien){
      const schreiber = await (await ziel.getFileHandle(n, {create:true})).createWritable();
      await schreiber.write(t);
      await schreiber.close();
    }
  }catch(err){ toast('Speichern fehlgeschlagen: ' + err.message, BIS_OK); return; }
  gesichert = verlaufsStand();
  if(!projekt || projekt.ordner !== ziel) projektSetzen(ziel, ziel.name);
  // Nach einem neuen Modellnamen liegen die alten Dateien noch daneben — und
  // machten das nächste Laden mehrdeutig
  const namen = [];
  for await (const h of ziel.values()) if(h.kind === 'file') namen.push(h.name);
  const fremd = goKandidaten(namen).filter(n => ohneEndung(n) !== S.modellName);
  toast(`${dateien.length} Dateien in ${ziel.name} gespeichert`
    + (fremd.length ? ` · im Ordner liegen noch ${fremd.join(', ')} — bitte entfernen, sonst ist das Laden nicht eindeutig` : ''),
    BIS_OK);
}

function projektSetzen(ordner, name){
  projekt = {ordner, name};
  if(ordner) ordnerMerken(ordner);
  $('projektSpeichern').title = ordner
    ? `Alle Dateien des Projekts speichern — der Dialog schlägt „${name}" vor`
    : 'Alle Dateien des Projekts herunterladen — dieser Browser kann nicht in den Ordner schreiben';
}

/* Gemerkt wird nur der Ordner-Handle, nie ein Modellstand — den bringen die
   Dateien selbst mit. */
function projektDb(){
  return new Promise((ok, nein)=>{
    const r = window.indexedDB.open('geschaeftsobjekt-explorer', 1);
    r.onupgradeneeded = ()=> r.result.createObjectStore('ordner');
    r.onsuccess = ()=> ok(r.result);
    r.onerror = ()=> nein(r.error);
  });
}
async function ordnerMerken(ordner){
  try{ (await projektDb()).transaction('ordner', 'readwrite').objectStore('ordner').put(ordner, 'zuletzt'); }
  catch(_){}
}
async function gemerkterOrdner(){
  try{
    const db = await projektDb();
    return await new Promise(ok=>{
      const r = db.transaction('ordner').objectStore('ordner').get('zuletzt');
      r.onsuccess = ()=> ok(r.result || null);
      r.onerror = ()=> ok(null);
    });
  }catch(_){ return null; }
}
/* ---------- Start ---------- */
/* Frühere Fassungen legten die Sitzung im Browser ab. Die Reste werden
   gelöscht — nur unsere Schlüssel: den localStorage teilen sich alle lokalen
   Dateien. */
function altesMerkenLoeschen(){
  try{ sessionStorage.removeItem('sitzung'); }catch(_){}
  try{
    const weg = [];
    for(let i = 0; i < localStorage.length; i++){
      const k = localStorage.key(i);
      if(k === 'sitzung' || k.startsWith('layouts:')) weg.push(k);
    }
    weg.forEach(k => localStorage.removeItem(k));
  }catch(_){}
}

async function boot(){
  initSvg();
  let preset = null;
  altesMerkenLoeschen();
  try{ preset = JSON.parse($('bakedState').textContent); }catch(_){}
  if(preset && preset.yaml) await loadYaml(preset.yaml, preset.fileName, preset);
  else await loadYaml(DEFAULT_YAML, 'willibald-attr.yaml');
  // Angezeigt wird zum Start die Hierarchie mit ihrer obersten Stufe: sie
  // erklärt das Modell, die Komplettansicht zeigt es nur. Erst NACH dem Laden,
  // denn die Übersicht entsteht aus dem fertigen Modell.
  //
  // Nur wenn es eine gibt und sie dazu passt — sonst wäre das Diagramm leer.
  // Geprüft wird an einer Probe, die nichts am Zustand ändert; erst setMode()
  // legt Übersicht und Auswahl wirklich an.
  if(S.model){
    const roh = S.outlineText;
    const oben = buildOutline(roh, S.model).roots[0];
    if(oben && oben.objekte.some(o => S.model.objects[o])) setMode('hierarchie');
  }
}
boot();
window.addEventListener('resize', ()=> applyTransform());

/* ---------- Breite der Seitenleiste ----------
   Reine Ansichtseinstellung: sie hängt am Bildschirm des Betrachters, nicht am
   Modell, und wird darum weder im Browser noch in den Positionsinformationen
   gemerkt — nach dem Neuladen gilt wieder die Standardbreite. Die Breite steht
   in einer Variablen, damit sie nicht aus dem Layout zurückgelesen werden muss. */
const SEITE_STANDARD = 268, SEITE_MIN = 220;
const seiteMax = ()=> Math.min(640, Math.round(window.innerWidth * 0.6));
let seitenBreite = SEITE_STANDARD, seitenZug = null;
function seiteBreiteSetzen(w){
  const neu = Math.round(Math.max(SEITE_MIN, Math.min(seiteMax(), w)));
  // Die Zeichenfläche rückt mit der Kante — das Diagramm bleibt am Bildschirm stehen
  S.t.x -= neu - seitenBreite;
  seitenBreite = neu;
  $('sidebar').style.flexBasis = neu + 'px';
  $('seitenGriff').setAttribute('aria-valuenow', neu);
  applyTransform();
}
{
  const griff = $('seitenGriff');
  griff.addEventListener('pointerdown', ev=>{
    ev.preventDefault();
    seitenZug = {x: ev.clientX, w: seitenBreite};
    griff.setPointerCapture(ev.pointerId);
    griff.classList.add('zieht');
  });
  griff.addEventListener('pointermove', ev=>{
    if(seitenZug) seiteBreiteSetzen(seitenZug.w + ev.clientX - seitenZug.x);
  });
  const ende = ()=>{ seitenZug = null; griff.classList.remove('zieht'); };
  griff.addEventListener('pointerup', ende);
  griff.addEventListener('pointercancel', ende);
  griff.addEventListener('dblclick', ()=> seiteBreiteSetzen(SEITE_STANDARD));
}
window.addEventListener('beforeunload', e=>{
  if(!ungesichert()) return;
  e.preventDefault();
  e.returnValue = '';                    // ältere Browser brauchen beides
});
/* Sind die Schriften da, stimmen die Kastenmaße erst wirklich — also einmal
   neu messen und anordnen. Im Hierarchie-Modus über das gewählte Diagramm:
   setView() würde den Ausschnitt aufheben und wieder alle Objekte zeigen. */
function nachSchriftMessen(){
  if(!S.graph) return;
  const sauber = !ungesichert();         // das Nachmessen allein ist keine Änderung
  if(S.mode !== 'komplett'){ if(S.hierSel) selectDiagram(S.hierSel); }
  else setView();
  if(sauber) gesichert = verlaufsStand();
}
document.fonts && document.fonts.ready.then(nachSchriftMessen);
