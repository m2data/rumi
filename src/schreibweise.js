/* =====================================================================
   13 — Schreibweisen: Groß/Klein beim Abgleich, einheitliche Namen
   Zwei Einstellungen unter „Schreibweisen …": ob der Abgleich (Delta,
   Übernahme) Groß- und Kleinschreibung unterscheidet, und je Bereich eine
   Schreibweise für Tabellen-/Objekt-, Attribut- und Beziehungsnamen.
   Umgeschrieben wird nie mit eigenen Mustern, sondern über das Modell und
   dieselbe Text-Chirurgie wie beim Bearbeiten (goObjektAendern,
   goUmbenennen): unberührte Stellen bleiben Zeichen für Zeichen stehen,
   und jeder Verweis (to:, references:, business_keys, Herkunft) wandert mit.
   ===================================================================== */
const SW_ARTEN = [['', 'unverändert'], ['klein', 'kleinbuchstaben'], ['gross', 'GROSSBUCHSTABEN'], ['wort', 'Jedes Wort Groß']];

/* Ein Name in der gewählten Schreibweise. „wort": jedes Wort beginnt groß,
   der Rest klein; Wortgrenzen sind _, - und Leerraum (KUNDEN_STAMM → Kunden_Stamm). */
function swName(name, art){
  const s = String(name == null ? '' : name);
  if(art === 'klein') return s.toLowerCase();
  if(art === 'gross') return s.toUpperCase();
  if(art === 'wort') return s.toLowerCase().replace(/(^|[_\s-])(\p{L})/gu, (m, vor, b)=> vor + b.toUpperCase());
  return s;
}
// Eine Quelltabelle heißt System.Tabelle: angepasst wird nur die Tabelle
const swTabelle = (id, art)=>{ const p = id.indexOf('.'); return p < 0 ? swName(id, art) : id.slice(0, p + 1) + swName(id.slice(p + 1), art); };
const swKlein = s => String(s == null ? '' : s).toLowerCase();
const swGleich = (a, b, unterscheiden)=> unterscheiden ? a === b : swKlein(a) === swKlein(b);

/* Die Namen eines Modelltextes umschreiben. `abb` bildet ab — jede Funktion
   bekommt den alten Namen, fehlt sie, bleibt er:
     objekt(name)          Objekt bzw. Tabelle (System.Tabelle)
     attr(objekt, name)    Attribut/Spalte des (alten) Objekts
     rel(objekt, name)     Beziehungsname
     bo(name)              Geschäftsobjekt einer Quelltabelle (business_object)
     tabelle(id), spalte(id, name)   Herkunft an Geschäftsobjekten
   Ein Objekt wird nur umbenannt, wenn sein neuer Name frei und eindeutig ist;
   sonst bleibt es beim alten (konflikte). Ändert sich nichts, kommt der Text
   unverändert zurück. */
function namenUmschreiben(text, art, abb){
  const quelle = art === 'quelle';
  const zerleger = quelle ? splitQuellTabellen : splitBusinessObjects;
  const ergebnis = {text, umbenannt: new Map(), konflikte: []};
  let modell;
  try{ modell = buildModel(text, quelle ? 'quelle' : 'go'); }catch(_){ return ergebnis; }
  const objekte = modell.objects;
  const fObj = abb.objekt || (n => n), fAttr = abb.attr || ((o, a)=> a), fRel = abb.rel || ((o, r)=> r);

  // Endgültige Namen zuerst: Verweise zeigen dann gleich auf den richtigen
  const zaehl = new Map();
  Object.keys(objekte).forEach(n=>{ const z = fObj(n); zaehl.set(z, (zaehl.get(z) || 0) + 1); });
  const neuName = new Map();
  Object.keys(objekte).forEach(n=>{
    const z = fObj(n);
    const frei = z === n || (zaehl.get(z) === 1 && !objekte[z]);
    if(!frei) ergebnis.konflikte.push(n);
    neuName.set(n, frei ? z : n);
  });
  // Ein Ziel außerhalb des Textes (etwa im Bestand) wird nur abgebildet
  const ziel = n => objekte[n] ? neuName.get(n) : fObj(n);
  const k = quelle ? 2 : 1;                       // Objektteil eines Verweises
  const verweis = ref=>{
    const t = String(ref).split('.');
    if(t.length <= k) return ziel(ref);
    const o = t.slice(0, k).join('.');
    return ziel(o) + '.' + fAttr(o, t.slice(k).join('.'));
  };
  const fTab = abb.tabelle, fSpalte = abb.spalte || ((t, s)=> s);
  const herkunft = q => fTab(qtTabelle(q)) + '.' + fSpalte(qtTabelle(q), qtSpalte(q));

  let t = text, geaendert = false;
  for(const o of Object.values(objekte)){
    const e = pfEntwurfAus(o);
    let anders = false;
    const neu = (alt, wert)=>{ if(alt !== wert) anders = true; return wert; };
    e.attrs.forEach(a=>{
      a.name = neu(a.name, fAttr(o.name, a.name));
      if(a.ref) a.ref = neu(a.ref, verweis(a.ref));
      if(fTab) a.quellen = a.quellen.map(q => neu(q, herkunft(q)));
    });
    e.keys = e.keys.map(x => neu(x, fAttr(o.name, x)));
    e.rels.forEach(r=>{
      r.to = neu(r.to, ziel(r.to));
      if(r.name) r.name = neu(r.name, fRel(o.name, r.name));
      if(fTab) r.quellen = r.quellen.map(h => neu(h, h.split('→').map(fTab).join('→')));
    });
    if(fTab){
      e.tabQuellen = e.tabQuellen.map(x => neu(x, fTab(x)));
      // Die Herkunftszeile der Beschreibung nennt die Tabelle mit
      o.tabQuellen.forEach(x=>{ if(e.desc && fTab(x) !== x) e.desc = neu(e.desc, e.desc.split(qtMarke(x)).join(qtMarke(fTab(x)))); });
    }
    if(quelle && e.bo && abb.bo) e.bo = neu(e.bo, abb.bo(e.bo));
    if(!anders) continue;
    const r = goObjektAendern(t, o.name, e, o, zerleger);
    if(r != null){ t = r; geaendert = true; }
  }
  for(const [alt, nn] of neuName){
    if(alt === nn) continue;
    const r = goUmbenennen(t, alt, nn, zerleger);
    if(r != null){ t = r; geaendert = true; ergebnis.umbenannt.set(alt, nn); }
  }
  if(geaendert) ergebnis.text = t;
  return ergebnis;
}

/* Abbildung auf eine Schreibweise. mitBo: auch business_object in der
   Schreibweise der Geschäftsobjekte — nur beim Einlesen, wo die Übernahme
   daraus erst Objekte anlegt. */
function swAbbSchreibweise(art, sw, goSw){
  const n = x => swName(x, sw);
  return {
    objekt: art === 'quelle' ? (id => swTabelle(id, sw)) : n,
    attr: (o, a)=> n(a), rel: (o, r)=> n(r),
    bo: art === 'quelle' && goSw ? (b => swName(b, goSw)) : null
  };
}

/* Abbildung auf den Bestand: jeder Name, der ohne Rücksicht auf Groß/Klein
   einem im Bestand gleicht, bekommt dessen Schreibweise. goModell: für
   business_object die Namen der Geschäftsobjekte. */
function swAbbBestand(bestand, goModell){
  const index = objs => new Map(Object.keys(objs).map(n => [swKlein(n), n]));
  const idx = index(bestand.objects);
  const obj = n => idx.get(swKlein(n)) || n;
  const finde = (liste, name) => { const x = liste.find(y => y.name && swKlein(y.name) === swKlein(name)); return x ? x.name : name; };
  const goIdx = goModell ? index(goModell.objects) : null;
  return {
    objekt: obj,
    attr: (o, a)=>{ const b = bestand.objects[obj(o)]; return b ? finde(b.attrs, a) : a; },
    rel: (o, r)=>{ const b = bestand.objects[obj(o)]; return b ? finde(b.rels, r) : r; },
    bo: goIdx ? (b => goIdx.get(swKlein(b)) || b) : null
  };
}

/* Eine eingelesene Datei vor dem Abgleich: erst die Schreibweise des
   Bereichs, dann — wenn Groß/Klein nicht zählt — die Namen des Bestands.
   Danach gleichen Delta und Laden exakt ab wie bisher. bestandText: null,
   wenn nichts anzugleichen ist (Laden der Geschäftsobjekte ersetzt alles). */
function swEinlesen(text, art, bestandText){
  const sw = S.schreibweisen, eigen = art === 'quelle' ? sw.quelle : sw.go;
  let t = text;
  if(eigen || (art === 'quelle' && sw.go)) t = namenUmschreiben(t, art, swAbbSchreibweise(art, eigen, sw.go)).text;
  if(!sw.unterscheiden && bestandText != null){
    let bestand = null;
    try{ bestand = buildModel(bestandText, art === 'quelle' ? 'quelle' : 'go'); }catch(_){}
    if(bestand) t = namenUmschreiben(t, art, swAbbBestand(bestand, art === 'quelle' ? S.model : null)).text;
  }
  return t;
}

/* Den Bestand eines Bereichs in seine Schreibweise bringen — samt allem, was
   an den Namen hängt: Lagen und Kantenzüge, Diagramme, bei Geschäftsobjekten
   die Zuordnung der Quelltabellen (business_object), bei Quelltabellen die
   Herkunft an den Geschäftsobjekten. Ein Schritt im Verlauf. */
function bestandAnpassen(art){
  const quelle = art === 'quelle';
  if(S.pflege){ toast('Erst das offene Bearbeiten-Formular speichern oder abbrechen'); return; }
  if(!(quelle ? S.quellPflegeAn : S.pflegeAn)){
    toast(quelle ? 'Erst „Quelltabellen bearbeiten" einschalten' : 'Erst „Geschäftsobjekte bearbeiten" einschalten'); return;
  }
  const sw = quelle ? S.schreibweisen.quelle : S.schreibweisen.go;
  if(!sw){ toast('Erst eine Schreibweise wählen'); return; }
  const r = namenUmschreiben(quelle ? quellTextAkt() : S.yamlText, art, swAbbSchreibweise(art, sw, null));
  if(r.text === (quelle ? quellTextAkt() : S.yamlText)){ toast('Die Namen stehen schon so da'); return; }
  const ids = (bereich, alt, neu)=> imBereich(bereich, ()=> pfIdsUmbenennen('o:' + alt, 'o:' + neu));
  if(quelle){
    const tabellen = S.quellModell ? S.quellModell.objects : {};
    const go = namenUmschreiben(S.yamlText, 'go', {
      tabelle: id => r.umbenannt.get(id) || id,
      spalte: (id, s)=> tabellen[id] ? swName(s, sw) : s
    });
    const Q = S.bereiche.quellen;
    r.umbenannt.forEach((neu, alt)=>{ ids('quellen', alt, neu); Q.outlineText = uebersichtObjekt(Q.outlineText, alt, neu); });
    Q.outline = null;
    S.quellText = r.text;
    quellModellBauen();
    if(go.text !== S.yamlText){ S.yamlText = go.text; S.model = buildModel(go.text); }
  } else {
    const H = S.bereiche.hierarchie;
    let uebersicht = H.outlineText || (typeof DEFAULT_UEBERSICHT !== 'undefined' ? DEFAULT_UEBERSICHT : '');
    let qt = quellTextAkt();
    r.umbenannt.forEach((neu, alt)=>{
      ids('komplett', alt, neu);
      uebersicht = uebersichtObjekt(uebersicht, alt, neu);
      qt = quellBoUmbenennen(qt, alt, neu);
    });
    if(uebersicht !== (H.outlineText || (typeof DEFAULT_UEBERSICHT !== 'undefined' ? DEFAULT_UEBERSICHT : ''))){ H.outlineText = uebersicht; H.outline = null; }
    if(qt !== quellTextAkt()) S.quellText = qt;
    S.yamlText = r.text;
    S.model = buildModel(r.text);
    quellModellBauen();
  }
  S.sel = new Set(); S.selected = null;
  renderMessages(); syncLayoutMenu();
  ansichtNeu({autoFit:false});
  writeStore();
  toast(`${quelle ? 'Quelltabellen' : 'Geschäftsobjekte'}: Schreibweise angepasst, ${r.umbenannt.size} umbenannt`
    + (r.konflikte.length ? ` · unverändert wegen Namensgleichheit: ${namenKurz(r.konflikte)}` : ''));
}

/* ---------- Dialog „Schreibweisen …" ---------- */
function schreibweisenAuf(){
  closeMenus();
  const sw = S.schreibweisen;
  $('swUnterscheiden').checked = sw.unterscheiden;
  [['swQuelle', sw.quelle], ['swGo', sw.go]].forEach(([id, wert])=>{
    $(id).innerHTML = SW_ARTEN.map(([k, n])=> `<option value="${k}"${k === wert ? ' selected' : ''}>${n}</option>`).join('');
  });
  swBeispiele();
  $('swDlg').hidden = false;
}
function schreibweisenZu(){ $('swDlg').hidden = true; }
function swBeispiele(){
  $('swQuelleBsp').textContent = 'kunden_STAMM → ' + swName('kunden_STAMM', S.schreibweisen.quelle);
  $('swGoBsp').textContent = 'kunden_STAMM → ' + swName('kunden_STAMM', S.schreibweisen.go);
  $('swQuelleAnpassen').disabled = !S.schreibweisen.quelle;
  $('swGoAnpassen').disabled = !S.schreibweisen.go;
}
/* Wie die anderen Einstellungen gemerkt und ein Schritt im Verlauf */
function schreibweisenSetzen(werte){
  S.schreibweisen = Object.assign({}, S.schreibweisen, werte);
  swBeispiele();
  writeStore(); einstellungenMerken();
}
const swLesen = sw => sw && typeof sw === 'object' ? {
  unterscheiden: sw.unterscheiden !== false,
  quelle: SW_ARTEN.some(([k]) => k === sw.quelle) ? sw.quelle : '',
  go: SW_ARTEN.some(([k]) => k === sw.go) ? sw.go : ''
} : null;

$('optSchreibweisen').addEventListener('click', schreibweisenAuf);
$('swZu').addEventListener('click', schreibweisenZu);
$('swUnterscheiden').addEventListener('change', e => schreibweisenSetzen({unterscheiden: e.target.checked}));
$('swQuelle').addEventListener('change', e => schreibweisenSetzen({quelle: e.target.value}));
$('swGo').addEventListener('change', e => schreibweisenSetzen({go: e.target.value}));
$('swQuelleAnpassen').addEventListener('click', ()=>{ schreibweisenZu(); bestandAnpassen('quelle'); });
$('swGoAnpassen').addEventListener('click', ()=>{ schreibweisenZu(); bestandAnpassen('go'); });
