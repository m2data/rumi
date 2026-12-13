/* =====================================================================
   12 — Übernahme: Geschäftsobjekte aus den Quelltabellen
   Jede Tabelle mit „business_object" legt ihr Geschäftsobjekt an oder
   ergänzt es. Die Herkunft wird festgehalten: Table_Sources am Objekt,
   Relation_Sources an der Beziehung, attribut_sources am Attribut. Jeder Lauf
   gleicht alle zugeordneten Tabellen ab: Fehlendes kommt dazu, Übernommenes
   wird aus den Quellen erneuert, Weggefallenes entfernt (ein Attribut oder
   eine Beziehung ohne verbliebene Quelle ganz); ohne neue Daten
   ändert ein Lauf nichts.
   Geschrieben wird über dieselbe Text-Chirurgie wie beim Bearbeiten
   (goObjektAnlegen, goObjektAendern): nur die betroffenen Stellen ändern sich.
   ===================================================================== */
const qtMarke = tabelle => '--->aus ' + tabelle + ' kopiert';
// Eine Attributquelle System.Tabelle.Spalte zerlegen
const qtSpalte  = q => String(q).split('.').slice(2).join('.');
const qtTabelle = q => String(q).split('.').slice(0, 2).join('.');

const leeresObjekt = name => ({name, domains:[], domain:null, desc:null, keys:[], sources:[],
  attrs:[], rels:[], extra:{}, tabQuellen:[]});

/* Welche Tabelle welchem Geschäftsobjekt zugeordnet ist — fortgeschrieben:
   Zeigt eine Beziehung einer Tabelle mit eigenem business_object auf eine
   ohne, wird diese ihrem eigenen Namen zugeordnet (Webshop.Lager → Lager).
   Nur diese eine Stufe, keine Kette; geschrieben wird die abgeleitete
   Zuordnung nicht, jeder Lauf leitet sie neu ab. */
function zuordnungFortschreiben(tabellen){
  const mit = Object.values(tabellen).filter(t => t.bo);
  const zu = new Map(mit.map(t => [t.name, t.bo]));
  const neu = [];
  mit.forEach(t => t.rels.forEach(b=>{
    const z = tabellen[b.to];
    if(!z || zu.has(z.name)) return;
    zu.set(z.name, z.tabelle || z.name);
    neu.push(z);
  }));
  return {zu, neu};
}

/* Steht der Text schon in der Beschreibung — als Ganzes oder als ein schon
   angehängter Teil (Teile durch Leerzeile getrennt, ohne Herkunftszeile)? */
const descEnthalten = (desc, text)=>
  String(desc || '').split(/\n\s*\n/).map(b => b.replace(/\n?--->aus \S+ kopiert\s*$/, '').trim()).includes(text);

/* Den Beschreibungsblock einer Tabelle erneuern: der Block mit ihrer
   Herkunftszeile bekommt den aktuellen Text, leer entfällt er. Ohne Block
   wird angehängt, außer der Text steht schon da. Von Hand geschriebener
   Text (ohne Herkunftszeile) bleibt; ändert sich nichts, kommt die
   Beschreibung unverändert zurück. */
function descErneuern(desc, tabelle, text){
  const marke = qtMarke(tabelle);
  const bloecke = desc ? String(desc).split(/\n\s*\n/) : [];
  const i = bloecke.findIndex(b => b.trim() === marke || b.replace(/\s+$/, '').endsWith('\n' + marke));
  if(i >= 0){
    const neu = text ? text + '\n' + marke : null;
    if(bloecke[i] === neu) return desc;
    if(neu) bloecke[i] = neu; else bloecke.splice(i, 1);
    return bloecke.join('\n\n');
  }
  if(!text || descEnthalten(desc, text)) return desc;
  return desc ? desc + '\n\n' + text + '\n' + marke : text + '\n' + marke;
}

/* Einen Zusatzwert aus der Quelle anhängen: was noch fehlt, kommt hinten
   dazu, aus einem Einzelwert wird so eine Liste. Bringt die Quelle nichts
   Neues, kommt der Wert unverändert zurück. Entfernt wird nichts — ein
   Zusatzwert trägt keine Herkunft. */
function zwAnhaengen(alt, neu){
  const bisher = alsListe(alt);
  const dazu = alsListe(neu).filter((w, i, l) => !bisher.includes(w) && l.indexOf(w) === i);
  return dazu.length ? zwAus(bisher.concat(dazu)) : alt;
}

/* Die Rechnung ohne Seiteneffekt: welche Objekte sich wie ändern. Jede
   zugeordnete Tabelle wird bei jedem Lauf abgeglichen — Fehlendes kommt dazu,
   schon Übernommenes wird aus der Quelle erneuert. Jeder Schritt trägt
   nichts doppelt ein; ändert sich nichts, bleibt der Text gleich. */
function uebernahmeRechnen(goModell, quellModell, zusatzAn, weg = new Set(), sw = {unterscheiden:true, go:''}){
  const tabellen = quellModell.objects;
  const {zu, neu} = zuordnungFortschreiben(tabellen);
  /* Namen am Geschäftsobjekt in dessen Schreibweise (schreibweise.js); zählt
     Groß/Klein nicht, findet ein Name das vorhandene Objekt, Attribut, die
     Beziehung auch anders geschrieben — und deren Schreibweise bleibt. */
  const gleich = (a, b)=> swGleich(a, b, sw.unterscheiden);
  const goName = b=>{
    const n = swName(b, sw.go);
    if(sw.unterscheiden || goModell.objects[n]) return n;
    return Object.keys(goModell.objects).find(x => gleich(x, n)) || n;
  };
  const ziel = name => { const b = zu.get(name); return b && !PF_VERBOTEN.test(b) ? goName(b) : null; };
  const entwuerfe = new Map();
  const r = {entwuerfe, ohneZiel:0, ungueltig:[], zuordnen:[], ausZiel:[]};
  const entFuer = bo=>{
    if(!entwuerfe.has(bo)){
      const alt = goModell.objects[bo] || leeresObjekt(bo);
      entwuerfe.set(bo, {alt, e: pfEntwurfAus(alt), neu: !goModell.objects[bo]});
    }
    return entwuerfe.get(bo);
  };
  const verweis = ref=>{                     // Webshop.Kunde.KundeID → Kunde.KundeID
    const teile = String(ref || '').split('.');
    const zielGo = ref ? ziel(teile.slice(0, 2).join('.')) : null;
    return zielGo ? zielGo + (teile[2] ? '.' + swName(teile[2], sw.go) : '') : '';
  };

  /* Weggefallenes zuerst — nur für Tabellen der geladenen Datei. Eine Tabelle,
     die hier gar nicht vorkommt, kann ebenso aus einer anderen Datei stammen:
     sie bleibt unangetastet. Außer sie steht in `weg`: dann fehlt sie in einer
     neu geladenen Datei, und der Nutzer hat ihr Entfernen bestätigt. */
  for(const o of Object.values(goModell.objects)){
    const betroffen = new Set([...o.tabQuellen, ...o.attrs.flatMap(a => a.quellen.map(qtTabelle)),
      ...o.rels.flatMap(x => x.quellen.map(h => h.split('→')[0]))].filter(n => tabellen[n] || weg.has(n)));
    if(!betroffen.size) continue;
    const e = entFuer(o.name).e;
    betroffen.forEach(n=>{
      const t = tabellen[n];
      if(ziel(n) === o.name){
        // noch zugeordnet: Spalten und Beziehungen, die es nicht mehr gibt
        e.attrs.forEach(a => { a.quellen = a.quellen.filter(q => qtTabelle(q) !== n || t.attrs.some(s => s.name === qtSpalte(q))); });
        e.rels.forEach(x => { x.quellen = x.quellen.filter(h => h.split('→')[0] !== n || t.rels.some(b => n + '→' + b.to === h)); });
        return;
      }
      // einem anderen (oder keinem) Objekt zugeordnet: alles von ihr entfernen
      e.tabQuellen = e.tabQuellen.filter(x => x !== n);
      e.attrs.forEach(a => { a.quellen = a.quellen.filter(q => qtTabelle(q) !== n); });
      e.rels.forEach(x => { x.quellen = x.quellen.filter(h => h.split('→')[0] !== n); });
      e.desc = descErneuern(e.desc, n, '');
    });
  }
  /* Hat ein übernommenes Attribut oder eine übernommene Beziehung dabei die
     letzte Quelle verloren, entfällt es — ein Business Key auf das Attribut
     mit. Was nie eine Quelle hatte, ist von Hand gepflegt und bleibt. */
  for(const {e} of entwuerfe.values()){
    const verwaist = x => x._alt && x._alt.quellen.length && !x.quellen.length;
    const entfallen = e.attrs.filter(verwaist).map(a => a.name);
    e.attrs = e.attrs.filter(a => !verwaist(a));
    e.keys = e.keys.filter(k => !entfallen.includes(k));
    e.rels = e.rels.filter(x => !verwaist(x));
  }

  for(const t of Object.values(tabellen)){
    const bo = zu.get(t.name);
    if(!bo) continue;
    if(PF_VERBOTEN.test(bo)){ if(!r.ungueltig.includes(bo)) r.ungueltig.push(bo); continue; }
    const ent = entFuer(ziel(t.name)), e = ent.e;
    if(neu.includes(t)){
      r.zuordnen.push({t, bo});                       // für die Info „aus Beziehungsziel angelegt"
      if(ent.neu && !r.ausZiel.includes(ziel(t.name))) r.ausZiel.push(ziel(t.name));
    }

    // Wird aus einer Domäne eine Liste, bleibt die bisherige führend — sonst
    // verschwände die Anzeige bei einem Objekt, das bisher eine hatte
    const bisher = e.domains.length === 1 && !e.leading ? e.domains[0] : null;
    t.domains.forEach(d=>{ if(!e.domains.includes(d)) e.domains.push(d); });
    if(bisher && e.domains.length > 1) e.leading = bisher;
    // Das Quellsystem wird Quelle — hinten angehängt, Gepflegtes bleibt wie es ist
    if(t.system && !e.sources.includes(t.system)) e.sources.push(t.system);
    e.desc = descErneuern(e.desc, t.name, String(t.desc || '').trim());
    const kopie = a => ({name:swName(a.name, sw.go), type:a.type||'', nullable:!!a.nullable, pk:!!a.pk, ak:!!a.ak, fk:!!a.fk,
      ref: verweis(a.ref), quellen:[t.name + '.' + a.name], extra:Object.assign({}, a.extra), _alt:null});
    // Jedes Attribut kommt ins Objekt. Gleichnamige werden eins: gleicher Name
    // wie das Objekt-Attribut oder wie eine Spalte in dessen Quellen (so
    // findet auch ein umbenanntes Attribut neue Quellen). Steht die Quelle
    // schon an einem Attribut, bleibt es dabei — Getrenntes bleibt getrennt.
    t.attrs.forEach(a=>{
      const q = t.name + '.' + a.name;
      let da = e.attrs.find(x => x.quellen.includes(q));
      if(!da){
        const nm = swName(a.name, sw.go);
        da = e.attrs.find(x => gleich(x.name, nm)) || e.attrs.find(x => x.quellen.some(s => gleich(qtSpalte(s), a.name)));
        if(da) da.quellen = da.quellen.concat(q);
        else e.attrs.push(da = kopie(a));
      }
      // Ein Primärschlüssel wird Business Key — unter dem Namen am Objekt
      if(a.pk && !e.keys.includes(da.name)) e.keys.push(da.name);
      zusatzAn.attribut.forEach(k=>{ if(alsListe(a.extra[k]).length) da.extra[k] = zwAnhaengen(da.extra[k], a.extra[k]); });
    });
    t.rels.forEach(b=>{
      const zielGo = ziel(b.to);
      if(!zielGo){ r.ohneZiel++; return; }
      const herkunft = t.name + '→' + b.to;
      const relName = swName(b.name || '', sw.go);
      const da = e.rels.find(x => x.to === zielGo && gleich(x.name || '', relName));
      if(da){ if(!da.quellen.includes(herkunft)) da.quellen = da.quellen.concat(herkunft); }
      else e.rels.push({to:zielGo, name:relName, from:b.from||'', toCard:b.toCard||'', quellen:[herkunft], _alt:null});
    });
    // Zusatzfelder nur, wenn sie unter „Zusatzattribute …" eingeschaltet sind;
    // neue Werte werden angehängt
    zusatzAn.objekt.forEach(k=>{ if(alsListe(t.extra[k]).length) e.extra[k] = zwAnhaengen(e.extra[k], t.extra[k]); });
    if(!e.tabQuellen.includes(t.name)) e.tabQuellen.push(t.name);
  }

  /* Eigenschaften aus den Quellen: stimmen alle bekannten Quellspalten eines
     Attributs in einer Eigenschaft überein, gilt ihr Wert; weichen sie ab,
     bleibt der am Attribut (die Prüfung meldet abweichende Typen). Hängt nur
     an den Quellen, nicht an der Vorgeschichte — jeder Lauf ergibt dasselbe. */
  const eigenschaften = {type: s => s.type || '', nullable: s => !!s.nullable, pk: s => !!s.pk,
                         ak: s => !!s.ak, fk: s => !!s.fk, ref: s => verweis(s.ref)};
  for(const {e} of entwuerfe.values()) e.attrs.forEach(a=>{
    const spalten = a.quellen.map(q=>{ const t = tabellen[qtTabelle(q)]; return t && t.attrs.find(s => s.name === qtSpalte(q)); }).filter(Boolean);
    if(!spalten.length) return;
    Object.entries(eigenschaften).forEach(([k, wert])=>{
      const v = spalten.map(wert);
      if(v.every(x => x === v[0])) a[k] = v[0];
    });
  });
  return r;
}

/* Rechnen und schreiben: das Geschäftsobjekt-Modell; die Tabellen-YAML bleibt
   unberührt. Gezählt wird je Geschäftsobjekt: angelegt, aktualisiert (der
   Text hat sich geändert) oder unverändert. Hat sich etwas geändert
   (r.geaendert), ist das Modell neu gebaut. Ansicht, Ablage und Verlauf sind
   Sache des Aufrufers. */
function goAusQuellenUebernehmen(weg){
  const r = uebernahmeRechnen(S.model, S.quellModell, S.zusatzAn, weg, S.schreibweisen);
  Object.assign(r, {angelegt:0, aktualisiert:0, unveraendert:0});
  let text = S.yamlText;
  for(const [name, ent] of r.entwuerfe){
    const vorher = text;
    if(ent.neu) text = goObjektAnlegen(text, name);
    if(text != null) text = goObjektAendern(text, name, ent.e, ent.alt);
    if(text == null){ toast('Im Modelltext fehlt der Abschnitt "BusinessObjects"'); r.geaendert = false; return r; }
    if(ent.neu) r.angelegt++;
    else if(text !== vorher) r.aktualisiert++;
    else r.unveraendert++;
  }
  r.geaendert = text !== S.yamlText;
  if(r.geaendert){ S.yamlText = text; S.model = buildModel(text); }
  // Die Info in der Prüfung: steht in keinen Daten, gilt bis zur nächsten Übernahme
  if(r.geaendert) S.uebernahmeMeldungen = r.ausZiel.map(bo=>{
    const tab = r.zuordnen.filter(z => z.bo === bo).map(z => z.t.name);
    return {level:'info', group:'aus Beziehungsziel angelegt', obj:bo, title:`${bo}: aus Beziehungsziel angelegt`,
      body:`Eine Beziehung der Quelltabellen zeigt auf ${tab.join(', ')} ohne Geschäftsobjekt. Die Übernahme hat „${bo}" angelegt; die Zuordnung steht nicht in der Tabellen-YAML.`};
  });
  return r;
}

/* Die Herkunft aus gelöschten Tabellen von den Geschäftsobjekten nehmen:
   Table_Sources, attribut_sources, Relation_Sources (die Tabelle als Anfang
   oder Ziel) und die Zeile „--->aus … kopiert", dazu das Quellsystem, wenn
   dem Objekt keine Tabelle daraus bleibt. Verknüpft ist eine Tabelle auch
   über business_object, ohne dass je übernommen wurde. Objekt, Attribute,
   Beziehungen und Text bleiben — es ist keine Übernahme, die legte Gelöschtes
   wieder an. Geliefert werden nur Objekte, an denen sich etwas ändert. */
function herkunftEntwuerfe(namen){
  const weg = new Set(namen), marken = new Set(namen.map(qtMarke));
  const {zu} = zuordnungFortschreiben(S.quellModell.objects);
  const systemVon = n => n.includes('.') ? n.slice(0, n.indexOf('.')) : null;
  return Object.values(S.model.objects).map(alt=>{
    const e = imBereich('komplett', ()=> pfEntwurfAus(alt));
    const verknuepft = [...alt.tabQuellen, ...alt.attrs.flatMap(a => a.quellen.map(qtTabelle)),
      ...[...zu].filter(([, bo]) => bo === alt.name).map(([n]) => n)];
    const bleibt = new Set(verknuepft.filter(n => !weg.has(n)).map(systemVon));
    const systemWeg = new Set(verknuepft.filter(n => weg.has(n)).map(systemVon).filter(s => !bleibt.has(s)));
    if(e.sources.some(s => systemWeg.has(s))){
      // die Arbeitsliste kürzen; eine Gruppe mit nur einer Quelle entfällt dabei
      e.quellListe = e.quellListe.filter(q => !systemWeg.has(q.name));
      pfQuellenUebernehmen(e);
    }
    e.tabQuellen = e.tabQuellen.filter(n => !weg.has(n));
    e.attrs.forEach(a => { a.quellen = a.quellen.filter(q => !weg.has(qtTabelle(q))); });
    e.rels.forEach(x => { x.quellen = x.quellen.filter(h => !h.split('→').some(n => weg.has(n))); });
    const zeilen = e.desc.split('\n');
    if(zeilen.some(z => marken.has(z.trim()))) e.desc = zeilen.filter(z => !marken.has(z.trim())).join('\n').trim();
    const anders = e.sources.length !== alt.sources.length || e.desc !== (alt.desc || '') || e.tabQuellen.length !== alt.tabQuellen.length
      || e.attrs.some((a, i) => a.quellen.length !== alt.attrs[i].quellen.length)
      || e.rels.some((x, i) => x.quellen.length !== alt.rels[i].quellen.length);
    return anders ? {alt, e} : null;
  }).filter(Boolean);
}
function herkunftLoesen(namen){
  let text = S.yamlText;
  for(const {alt, e} of herkunftEntwuerfe(namen)){
    text = imBereich('komplett', ()=> goObjektAendern(text, alt.name, e, alt));
    if(text == null){ toast('Im Modelltext fehlt der Abschnitt "BusinessObjects"'); return false; }
  }
  if(text !== S.yamlText){ S.yamlText = text; S.model = buildModel(text); }
  return true;
}

/* Die Infos der letzten Übernahme, soweit sie noch zutreffen: das Objekt gibt
   es, und eine Tabelle ist ihm weiter nur als Beziehungsziel zugeordnet. */
function uebernahmeMeldungenGueltig(){
  if(!S.quellenAn || !S.quellModell || !S.model) return [];
  const ausZiel = new Set(zuordnungFortschreiben(S.quellModell.objects).neu.map(z => z.tabelle || z.name));
  return S.uebernahmeMeldungen.filter(m => S.model.objects[m.obj] && ausZiel.has(m.obj));
}

/* Prüfung über beide Modelle: hat ein Attribut des Geschäftsobjekts Quellen,
   deren Spalten einen anderen Typ tragen als es selbst oder als einander?
   Es gilt der Typ am Attribut — gemeldet wird, damit es jemand entscheidet. */
function typAbweichungen(){
  if(!S.quellenAn || !S.quellModell || !S.model) return [];
  const out = [];
  for(const o of Object.values(S.model.objects)) for(const a of o.attrs){
    const typen = a.quellen.map(q=>{
      const t = S.quellModell.objects[qtTabelle(q)];
      const sp = t && t.attrs.find(x => x.name === qtSpalte(q));
      return sp && sp.type ? {q, typ: sp.type} : null;
    }).filter(Boolean);
    if(new Set(typen.map(x => x.typ).concat(a.type ? [a.type] : [])).size < 2) continue;
    out.push({level:'warn', group:'Quellen mit abweichendem Typ', obj:o.name, title:`${o.name}.${a.name}: Quellen mit abweichendem Typ`,
      body:`Am Attribut ${a.type || '—'}; ${typen.map(x => x.q + ': ' + x.typ).join(', ')}. Es gilt der Typ am Attribut.`});
  }
  return out;
}

/* Prüfung über beide Modelle: was zwischen Geschäftsobjekten und
   Quelltabellen nicht zusammenpasst. Beim Laden eines Projekts läuft keine
   Übernahme — wird die Tabellen-Datei draußen geändert, zeigt die Herkunft an
   den Objekten ins Leere. Je Objekt und Art eine Meldung mit allen Verweisen;
   geändert wird nichts. */
function abgleichMeldungen(){
  if(!S.quellenAn || !S.quellModell || !S.model) return [];
  const tabellen = S.quellModell.objects;
  const systeme = new Set(Object.values(tabellen).map(t => t.system).filter(Boolean));
  const nachTabelle = new Map();
  Object.values(tabellen).forEach(t=>{
    const k = t.tabelle || t.name;
    if(!nachTabelle.has(k)) nachTabelle.set(k, []);
    nachTabelle.get(k).push(t.name);
  });
  // Steht die Tabelle unter genau einem anderen System, ist sie vermutlich umgezogen
  const mitHinweis = n=>{
    const andere = (nachTabelle.get(n.slice(n.indexOf('.') + 1)) || []).filter(x => x !== n);
    return andere.length === 1 ? `${n} (gibt es als ${andere[0]})` : n;
  };
  const out = [];
  const melde = (o, group, liste, text)=>{
    if(liste.length) out.push({level:'warn', group, obj:o.name, title:`${o.name}: ${group}`, body: text(liste.join(', '))});
  };
  for(const o of Object.values(S.model.objects)){
    const fehlt = new Set(), spalten = [], bez = [];
    const pruefe = n => { if(!tabellen[n]) fehlt.add(n); return !!tabellen[n]; };
    o.tabQuellen.forEach(pruefe);
    o.attrs.forEach(a => a.quellen.forEach(q=>{
      const n = qtTabelle(q);
      if(pruefe(n) && !tabellen[n].attrs.some(s => s.name === qtSpalte(q))) spalten.push(q);
    }));
    o.rels.forEach(x => x.quellen.forEach(h=>{
      const [von, nach] = h.split('→');
      const da = pruefe(von);
      if(pruefe(nach) && da && !tabellen[von].rels.some(b => b.to === nach)) bez.push(h);
    }));
    for(const m of String(o.desc || '').matchAll(/--->aus (\S+) kopiert/g)) pruefe(m[1]);
    melde(o, 'Quelltabelle fehlt', [...fehlt].map(mitHinweis),
      l => `Die Herkunft nennt ${l} — in den Quelltabellen gibt es keine solche Tabelle.`);
    melde(o, 'Quellspalte fehlt', spalten, l => `Die Attributquellen nennen ${l} — die Tabelle hat keine solche Spalte.`);
    melde(o, 'Quellbeziehung fehlt', bez, l => `Relation_Sources nennt ${l} — die Quelltabelle hat keine solche Beziehung.`);
    // Von Hand gepflegte Objekte dürfen freie Quellnamen tragen
    if(o.tabQuellen.length) melde(o, 'Quellsystem ohne Tabellen', o.sources.filter(s => !systeme.has(s)),
      l => `source_systems nennt ${l} — zu diesem System gibt es keine Quelltabelle.`);
  }
  const offen = new Map();
  Object.values(tabellen).forEach(t=>{
    const g = t.bo && S.model.objects[t.bo];
    if(!t.bo || (g && g.tabQuellen.includes(t.name))) return;
    if(!offen.has(t.bo)) offen.set(t.bo, []);
    offen.get(t.bo).push(t.name);
  });
  offen.forEach((namen, bo)=>{
    const g = S.model.objects[bo];
    out.push({level:'info', group:'noch nicht übernommen', obj: g ? bo : undefined, title:`${bo}: noch nicht übernommen`,
      body:`${namen.join(', ')} nennt ${bo} unter business_object, ` + (g ? 'das Objekt führt sie aber nicht unter Table_Sources.' : 'das Objekt gibt es noch nicht.')
        + ' „Geschäftsobjekte übernehmen" gleicht ab.'});
  });
  // Ohne business_object und nicht Ziel einer zugeordneten Tabelle: wird nicht übernommen
  const {zu} = zuordnungFortschreiben(tabellen);
  Object.values(tabellen).filter(t => !zu.has(t.name)).forEach(t => out.push({level:'warn', group:'Quelltabelle ohne Geschäftsobjekt',
    title:`${t.name}: Quelltabelle ohne Geschäftsobjekt`,
    body:'Kein business_object und kein Ziel einer Tabelle mit business_object — die Tabelle wird nicht übernommen.'}));
  return out;
}

const uebernahmeText = r => `Übernahme: ${r.angelegt} angelegt, ${r.aktualisiert} aktualisiert, ${r.unveraendert} unverändert`
  + (r.ausZiel.length ? `, ${r.ausZiel.length} aus Beziehungsziel angelegt: ${r.ausZiel.join(', ')}` : '')
  + (r.ohneZiel ? `, ${r.ohneZiel} Beziehung(en) ohne Ziel` : '')
  + (r.ungueltig.length ? `, ungültiger Name: ${r.ungueltig.join(', ')}` : '');

/* Menü „Datei & Export → Geschäftsobjekte übernehmen": ein Schritt im
   Verlauf, ohne Änderung keiner. */
function uebernahmeAusfuehren(){
  if(S.pflege){ toast('Erst das offene Bearbeiten-Formular speichern oder abbrechen'); return; }
  const r = goAusQuellenUebernehmen();
  if(r.geaendert){
    renderMessages(); syncLayoutMenu();
    ansichtNeu({autoFit:false});
    writeStore();
  }
  toast(uebernahmeText(r));
}
