/* Gemeinsamer Start der Rauchtests: lädt die gebaute HTML, startet die echte
   App im Mini-DOM und reicht App-Zustand, API und Helfer an die Themendatei.
   Jede Themendatei bootet ihre EIGENE App-Instanz — so teilen die Themen
   keinen Zustand und lassen sich einzeln ausführen:

       node test/rauch/<thema>.js [pfad/zur/geschaeftsobjekt-explorer.html]
*/
const fs = require('fs');
const path = require('path');
const {createDom, dispatch} = require('../domshim');

async function bootApp(file){
  const FILE = file || process.argv[2]
    || path.join(__dirname, '..', '..', 'dist', 'geschaeftsobjekt-explorer.html');
  const html = fs.readFileSync(FILE, 'utf8');
  const script = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
    .map(m => m[1]).filter(s => s.includes('function'))[0];

  const {document} = createDom(html);
  const win = {
    // Hörer werden gemerkt, damit ein Test z. B. „beforeunload" auslösen kann
    _hoerer:{}, addEventListener(typ, f){ (this._hoerer[typ] = this._hoerer[typ] || []).push(f); },
    requestAnimationFrame(f){ f(0); }, innerWidth:1600,
    setTimeout:(f)=>0, clearTimeout(){}, storage:undefined,
    localStorage:{ _d:{}, getItem(k){ return this._d[k] ?? null; }, setItem(k,v){ this._d[k]=v; }, removeItem(k){ delete this._d[k]; },
                   get length(){ return Object.keys(this._d).length; }, key(i){ return Object.keys(this._d)[i] ?? null; } },
    sessionStorage:{ _d:{}, getItem(k){ return this._d[k] ?? null; }, setItem(k,v){ this._d[k]=v; }, removeItem(k){ delete this._d[k]; } },
    CSS:{ escape:s=>String(s).replace(/["\\]/g,'\\$&') },
    URL:{ createObjectURL:()=>'blob:x', revokeObjectURL(){} },
    // Ein Blob behält seine Teile, damit ein Test den Inhalt eines Downloads lesen kann
    Blob:function(teile, opt){ this.teile = teile || []; this.type = opt && opt.type; }, Image:function(){}, FileReader:function(){}
  };

  let S, api = {};
  const runner = new Function('document','window','localStorage','sessionStorage','CSS','URL','Blob','Image','FileReader',
    'setTimeout','clearTimeout','__expose', script + '\n__expose({S, toast, samtAnhaengseln, buildModel, draw, drawEdges, setView, persist, routePoints, edgeKey, ALGOS, rerouteEdges, applyContent, nearestPort, nodeMarkup, contentOf, materializeOrtho, setMode, selectDiagram, exportSVG, outlineAdd, outlineRename, outlineDelete, outlineMove, addRelated, loadUebersicht, setSelection, arrangeSelection, uebersichtName, undo, redo, renderMessages, mergeGoText, loadDelta, loadYaml, spreadLabels, polyPoint, measure, boot, loopGeom, loopPoint, exportPNG, pflegeStart, pflegeSpeichern, pflegeEnde, pflegeObjektNeu, pflegeObjektWeg, goObjektAendern, goMetaAendern, attributionLine, goUmbenennen, goObjektLoeschen, goObjektAnlegen, uebersichtObjekt, renderDetails, speichernInDatei, standAlsHtml, projektLaden, projektSpeichern, projektOeffnen, projektDateien, htmlDateiname, nachSchriftMessen, loadQuellen, loadQuellDelta, loadQuellDiagramme, quellDiagrammeYaml, adoptLayoutFile, layoutFile, hierAction, quellBoUmbenennen, goAusQuellenUebernehmen, uebernahmeAusfuehren, attributDialogAuf, beziehungsDialogAuf, visEdges, kanteSetzen, goAttrVerweise, ungesichert, swName, namenUmschreiben, swEinlesen, bestandAnpassen, schreibweisenSetzen, mergeQuellText, einstellungenAnwenden});');
  runner(document, win, win.localStorage, win.sessionStorage, win.CSS, win.URL, win.Blob, win.Image, win.FileReader,
         win.setTimeout, win.clearTimeout, o => { api = o; S = o.S; });

  // boot() ist asynchron — offene Mikrotasks abarbeiten lassen
  for(let k=0;k<50;k++) await Promise.resolve();

  return {S, api, win, document, svg: document.getElementById('canvas'), dispatch, FILE, html};
}

/* Zähler und Abschluss — dieselbe Ausgabe wie bisher, je Themendatei. */
function makeT(){
  let fail = 0, pass = 0;
  const t = (name, cond, info)=>{
    if(cond){ pass++; console.log('  ok   ' + name); }
    else { fail++; console.log('  FEHL ' + name + (info ? '  → ' + info : '')); }
  };
  const finish = ()=>{
    console.log('\n' + (fail ? fail + ' von ' + (fail+pass) + ' Prüfungen fehlgeschlagen'
                             : 'Alle ' + pass + ' Prüfungen bestanden'));
    process.exit(fail ? 1 : 0);
  };
  return {t, finish};
}

/* Die unterste, also neueste Meldung. Lade- und Speichermeldungen stapeln
   sich bis zum OK — der ganze Kasten enthält dann auch ältere. */
function letzteMeldung(document){
  const z = document.getElementById('toast').querySelectorAll('.toast-text');
  return z.length ? z[z.length - 1].textContent : '';
}

module.exports = {bootApp, makeT, letzteMeldung};
