/* Spritzentechnik und Dreiwegehahn
   Szene als SVG in logischen Koordinaten 1100 × 440.
   Teil 1: Bauteile antippen, Ablesen üben. Teil 2: Hahn erkunden mit Wasser. Teil 3: Messversuch Marmor + Salzsäure. */
{
const $ = id => document.getElementById(id);
const svg = $('szene');
const NS = 'http://www.w3.org/2000/svg';
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Geometrie ---------- */
const HX = 550, HY = 250;                 // Mitte des Dreiwegehahns
const L = {x0:460, px:9,   max:20, y:250, h:50, rod:205};   // Reaktionsspritze, Spitze rechts
const R = {x0:640, px:3.6, max:60, y:250, h:60, rod:226};   // Gasspritze, Spitze links
const BECHER = {x:300, y:100, w:120, h:92, spiegel:138};

/* ---------- Zustand ---------- */
let S = null;
let teil = 1;
const kurven = [];             // gespeicherte Messkurven (Teil 3)
const FARBEN = ['#365a87','#c0392b','#1e7a46','#b7791f','#7b4fa0'];
let partikel = [];

function spritze(max, fl, gs, fest){ return {max, fl, gs, fest:fest||0, get p(){return this.fest+this.fl+this.gs;}}; }

function neu(t){
  teil = t;
  const alt = S;
  S = {
    off: 180,                       // Richtung der OFF-Markierung: 0 oben, 90 rechts, 180 unten, 270 links
    L: spritze(20, 0, 0, 0), R: spritze(60, 0, 0, 0),
    flLabel: 'Wasser',
    brille: false, zeit: 0, kontakt: null, x: 0, verlust: 0,
    uhrLauf: false, uhrStart: 0, uhrT: 0, punkte: [], v0: 0, fertig: false, kaputt: false,
    fehler: [], gemeldet: {},
    raffer: alt ? alt.raffer : 5,
    wackel: {L:0, R:0}
  };
  partikel = [];
  if (t === 2){ S.L.fl = 8; S.off = 180; }
  if (t === 1 || t === 3){
    S.L = spritze(20, 0, 18, 2);   // Marmor 2 mL (Platzbedarf), 18 mL Luft
    S.R = spritze(60, 0, 14, 0);   // Gasspritze nicht leer
    S.flLabel = 'Salzsäure';
  }
  if (t === 3) bedingungenSperren(false);
}

/* ---------- Dreiwegehahn ---------- */
const PORTWINKEL = {O:0, R:90, L:270};
function offen(port){ const o = ((S.off % 360) + 360) % 360; return o % 90 === 0 && PORTWINKEL[port] !== o; }
function verb(a, b){ return a !== b && offen(a) && offen(b); }
function partner(port){ return ['L','O','R'].filter(x => verb(port, x)); }
function wegText(){
  const o = ((S.off % 360) + 360) % 360;
  if (o % 90) return 'nichts, alle drei Anschlüsse sind gesperrt';
  const n = {L: teil === 3 || teil === 1 ? 'Reaktionsspritze' : 'linke Spritze', R: teil === 3 || teil === 1 ? 'Gasspritze' : 'rechte Spritze', O: teil === 3 || teil === 1 ? 'Schlauch' : 'Öffnung oben'};
  const auf = ['L','O','R'].filter(offen).map(p => n[p]);
  return auf.length === 3 ? 'alle drei sind verbunden' : auf.join(' ↔ ');
}
function hahnDrehen(d){
  if (S.kaputt) return;
  S.off = ((S.off + d) % 360 + 360) % 360;
  $('weg').textContent = wegText();
  if (teil === 2) aufgabeAutomatisch();
  render();
}

/* ---------- Meldungen ---------- */
function melden(titel, text, art){
  const m = $('meldung'); m.className = art || ''; m.innerHTML = '';
  const t = document.createElement('strong'); t.textContent = titel;
  m.append(t, document.createTextNode(text));
}
function einmal(schl, titel, text, art){ if (S.gemeldet[schl]) return; S.gemeldet[schl] = true; melden(titel, text, art); }
function fehler(schl, text){
  if (S.fehler.some(f => f.schl === schl)) return;
  S.fehler.push({schl, text}); fehlerZeigen();
}
function fehlerZeigen(){
  const el = $('fehlerliste');
  if (!S.fehler.length){ el.style.color = 'var(--muted)'; el.textContent = S.fertig ? 'Fehlerfrei durchgeführt.' : 'Noch keine Fehler.'; if (S.fertig) el.style.color = 'var(--ok)'; return; }
  el.style.color = 'var(--warn)';
  el.innerHTML = '<strong>Fehler:</strong><br>' + S.fehler.map(f => '• ' + f.text).join('<br>');
}

/* ---------- Kolben bewegen ---------- */
function holen(sp, menge){ // entnimmt zuerst Gas, dann Flüssigkeit; gibt {gs, fl} zurück
  const g = Math.min(sp.gs, menge); sp.gs -= g; menge -= g;
  const f = Math.min(sp.fl, menge); sp.fl -= f;
  return {gs:g, fl:f};
}
function name(seite){ return seite === 'L' ? (teil === 2 ? 'Die linke Spritze' : 'Die Reaktionsspritze') : (teil === 2 ? 'Die rechte Spritze' : 'Die Gasspritze'); }

function kolben(seite, dv){
  if (teil === 1 || S.kaputt) return false;
  const sp = S[seite], andere = seite === 'L' ? 'R' : 'L';
  const wege = partner(seite);
  if (!offen(seite) || !wege.length){
    S.wackel[seite] = 1;
    if (dv < 0) melden('Der Kolben bewegt sich nicht.', `${name(seite)} ist am Dreiwegehahn gesperrt. Was in der Spritze ist, kann nirgendwo hin. Drehe den Griff.`, 'warn');
    else melden('Unterdruck!', `${name(seite)} ist am Dreiwegehahn gesperrt. Ziehst du trotzdem, entsteht ein Unterdruck und der Kolben schnellt beim Loslassen zurück. Drehe den Griff.`, 'warn');
    return false;
  }
  const zumSchlauch = wege.includes('O');
  if (dv < 0){                                   // drücken
    const raus = holen(sp, Math.min(-dv, sp.gs + sp.fl));
    const menge = raus.gs + raus.fl;
    if (menge <= 0){ melden('Weiter geht es nicht.', `Der Kolben von ${name(seite).replace(/^Die /,'der ')} liegt schon ganz vorne${sp.fest ? ' am Marmor' : ''}.`, ''); return false; }
    if (zumSchlauch){
      ausstroemen(raus);
      if (teil === 2){
        if (raus.fl > 0) einmal('spritzt', 'Das Wasser spritzt oben heraus!', 'Der Weg nach oben ist offen. Dort ist der Widerstand am kleinsten, deshalb fließt das Wasser nicht in die andere Spritze.', 'warn');
        else einmal('luftraus', 'Luft entweicht oben.', 'Der Weg nach oben ist offen, die Luft strömt hinaus.', '');
      } else {
        if (raus.gs > 0 && seite === 'R') einmal('r-leer', 'Die Gasspritze wird geleert.', 'Die Luft strömt über den Schlauch hinaus und perlt durch die Salzsäure.', '');
        if (raus.gs > 0 && seite === 'L' && !S.kontakt) einmal('l-leer', 'Die Reaktionsspritze wird entlüftet.', 'Die Luft strömt über den Schlauch hinaus. Drücke, bis der Kolben am Marmor anliegt.', '');
        if (raus.fl > 0 && seite === 'L') einmal('saeure-zurueck', 'Säure fließt zurück.', 'Du drückst die Salzsäure wieder in das Becherglas.', 'warn');
      }
    } else {
      const ziel = S[andere];
      const platz = ziel.max - ziel.p;
      const passt = Math.min(platz, menge);
      ziel.gs += Math.min(raus.gs, passt); ziel.fl += Math.max(0, passt - raus.gs);
      const zurueck = menge - passt;
      if (zurueck > 0){ sp.gs += Math.min(raus.gs, zurueck); S.wackel[seite] = 1; melden('Die andere Spritze ist voll.', 'Ihr Kolben steht schon am Ende der Skala.', 'warn'); }
      if (teil === 3 && seite === 'L' && raus.gs > 0 && !S.uhrLauf) einmal('luft-in-gs', 'Luft in der Gasspritze!', 'Du hast die Luft aus der Reaktionsspritze in die Gasspritze gedrückt. Sie muss vor dem Start leer sein.', 'warn');
      if (teil === 3 && seite === 'R' && raus.gs > 0) einmal('luft-in-rs', 'Luft in der Reaktionsspritze.', 'Die Luft aus der Gasspritze strömt in die Reaktionsspritze. Zum Leeren muss die Gasspritze mit dem Schlauch verbunden sein.', 'warn');
    }
    S.wackel[seite] = 0;
  } else {                                       // ziehen
    const platz = sp.max - sp.p;
    let menge = Math.min(dv, platz);
    if (menge <= 0){ melden('Der Kolben ist am Anschlag.', 'Zieh ihn nicht weiter heraus, sonst fällt er aus dem Zylinder.', 'warn'); S.wackel[seite] = 1; return false; }
    if (zumSchlauch){
      if (teil === 2){ sp.gs += menge; einmal('luftrein', 'Luft wird angesaugt.', 'Der Weg nach oben ist offen, deshalb strömt Luft in die Spritze.', ''); }
      else {
        sp.fl += menge;                          // Schlauch taucht in die Salzsäure
        if (seite === 'R'){ fehler('saeure-gs', 'Salzsäure in die Gasspritze gezogen'); melden('Salzsäure in der Gasspritze!', 'Die Gasspritze war mit dem Schlauch verbunden. Die Säure gehört in die Reaktionsspritze.', 'warn'); }
        else {
          if (!S.brille){ fehler('brille', 'Ohne Schutzbrille mit Salzsäure gearbeitet'); melden('Schutzbrille!', 'Du arbeitest mit Salzsäure. Ohne Schutzbrille darfst du nicht weitermachen.', 'warn'); }
          S.letzteSaeure = S.zeit;
          if (S.kontakt === null && S.L.fest){ S.kontakt = S.zeit; melden('Die Reaktion beginnt!', 'Die Säure berührt den Marmor. Ziehe 10 mL auf, stelle dann sofort den Hahn um und starte die Stoppuhr.', 'ok'); }
        }
      }
    } else {
      const quelle = S[andere];
      const rein = holen(quelle, menge);
      if (rein.gs + rein.fl <= 0){ S.wackel[seite] = 1; melden('Unterdruck!', 'In der anderen Spritze ist nichts mehr, das du herüberziehen kannst.', 'warn'); return false; }
      sp.gs += rein.gs; sp.fl += rein.fl;
      if (teil === 3 && seite === 'R' && rein.fl > 0) fehler('saeure-gs', 'Salzsäure in die Gasspritze gezogen');
    }
  }
  if (teil === 2) aufgabeAutomatisch();
  render();
  return true;
}

function ausstroemen(raus){
  for (let i = 0; i < Math.ceil((raus.gs + raus.fl) * 2); i++){
    if (teil === 2) partikel.push({x:HX + (Math.random()-.5)*6, y:200, vx:(Math.random()-.5)*60, vy:-120 - Math.random()*80, art: raus.fl > 0 ? 'tropfen' : 'luft', t:0});
    else if (raus.gs > 0) partikel.push({x:BECHER.x + 60 + (Math.random()-.5)*8, y:178, vx:(Math.random()-.5)*10, vy:-30 - Math.random()*20, art:'blase', t:0});
  }
}

/* ---------- Teil 3: Reaktion ---------- */
function bedingungen(){ return {c0:+$('w-c').value, f:+$('w-z').value, T:+$('w-t').value}; }
function bedingungenSperren(an){ ['w-c','w-z','w-t'].forEach(id => $(id).disabled = an); }

function reaktion(dt){
  if (teil !== 3 || S.kaputt || !S.L.fest || S.L.fl <= 0 || S.x >= 1) return;
  const b = bedingungen();
  bedingungenSperren(true);
  const kT = b.T === 40 ? 4 : 1;
  const nmax = 0.002, vSaeure = Math.max(S.L.fl, 5) / 1000;
  const c = Math.max(0, b.c0 - 2 * nmax * S.x / vSaeure);
  const dx = 0.008 * (c / 2) * b.f * kT * Math.pow(Math.max(0, 1 - S.x), 2/3) * dt;
  const neuX = Math.min(1, S.x + dx);
  const gas = (neuX - S.x) * 48;
  S.x = neuX;
  gasLeiten(gas);
}
/* Entstehendes Gas (und vorher gestautes Gas) folgt dem offenen Weg. Luft in der Spritze bleibt, wo sie ist. */
function gasLeiten(gas){
  S.stau = (S.stau || 0) + gas;
  S.L.gs += gas;
  const g = Math.min(S.stau, S.L.gs);
  if (g <= 0) return;
  const wege = partner('L');
  if (offen('L') && wege.includes('O')){
    S.L.gs -= g; S.stau -= g; ausstroemen({gs:g, fl:0});
    if (S.kontakt !== null && S.zeit - (S.letzteSaeure || 0) > 3) S.verlust += g;   // kurze Zeit zum Umstellen wird nicht gewertet
    if (S.verlust > 0.5){
      fehler('verlust', 'Gas ist über den Schlauch entwichen: Hahn nicht rechtzeitig umgestellt');
      einmal('verlust', 'Das Gas entweicht!', 'Der Hahn ist zum Schlauch hin offen. Das Gas perlt durch die Säure und fehlt in der Gasspritze. Stelle den Hahn so, dass nur Reaktionsspritze und Gasspritze verbunden sind.', 'warn');
    }
  } else if (offen('L') && wege.includes('R')){
    const rein = Math.min(S.R.max - S.R.p, g);
    S.R.gs += rein; S.L.gs -= rein; S.stau -= rein;
    if (g - rein > 0.01){ fehler('gs-voll', 'Die Gasspritze ist übergelaufen'); einmal('gs-voll', 'Die Gasspritze ist voll!', 'Ihr Kolben steht am Ende der Skala. Weiteres Gas staut sich in der Reaktionsspritze. War die Gasspritze beim Start leer?', 'warn'); }
  }
  if (S.stau > 1.5){
    fehler('druck', 'Reaktionsspritze war verschlossen: Überdruck');
    einmal('druck', 'Überdruck!', 'Die Reaktionsspritze ist gesperrt. Das Gas kann nicht weg und drückt ihren Kolben heraus. Öffne sofort den Weg zur Gasspritze!', 'warn');
  }
  if (S.L.p > S.L.max){
    S.kaputt = true; S.uhrLauf = false;
    fehler('knall', 'Der Kolben der Reaktionsspritze wurde herausgedrückt, Säure ist ausgelaufen');
    melden('Der Kolben ist herausgesprungen!', 'Durch den Überdruck wurde der Kolben aus der Reaktionsspritze gedrückt und Salzsäure ist ausgelaufen. Der Versuch ist beendet. Starte einen neuen Versuch.', 'warn');
    for (let i = 0; i < 30; i++) partikel.push({x:L.x0 - L.max*L.px - 30, y:L.y, vx:-80 - Math.random()*120, vy:(Math.random()-.5)*160, art:'tropfen', t:0});
  }
}

function uhrStart(){
  if (teil !== 3 || S.uhrLauf || S.fertig || S.kaputt) return;
  S.uhrLauf = true; S.uhrStart = S.zeit; S.uhrT = 0;
  S.v0 = S.R.p;
  S.punkte = [{t:0, v:runden(S.R.p)}];
  if (S.kontakt === null) fehler('uhr-frueh', 'Stoppuhr vor der Säurezugabe gestartet');
  else if (S.zeit - S.kontakt > 10) fehler('uhr-spaet', `Stoppuhr erst ${Math.round(S.zeit - S.kontakt)} s nach der Säurezugabe gestartet`);
  if (S.v0 > 0.5) fehler('v0', `Gasspritze beim Start nicht leer (${runden(S.v0).toString().replace('.',',')} mL)`);
  if (S.kontakt !== null && Math.abs(S.L.fl - 10) > 1) fehler('menge', `Nicht 10 mL Salzsäure aufgezogen (${runden(S.L.fl).toString().replace('.',',')} mL)`);
  if (!verb('L','R') || offen('O')) melden('Stoppuhr läuft.', 'Prüfe den Hahn: Ist nur der Weg von der Reaktionsspritze zur Gasspritze offen?', 'warn');
  else melden('Stoppuhr läuft.', 'Beobachte, wie der Kolben der Gasspritze nach außen wandert. Alle 10 s wird das Volumen notiert.', 'ok');
  $('uhr-start').disabled = true;
  tabelleZeigen(); diagramm();
}
function uhrEnde(){
  if (!S.uhrLauf) return;
  S.uhrLauf = false; S.fertig = true;
  const b = bedingungen();
  const label = `${b.c0} mol/L, ${b.f > 1 ? 'Pulver' : 'Stücke'}, ${b.T} °C`;
  kurven.push({label, farbe: FARBEN[kurven.length % FARBEN.length], pts: S.punkte.slice()});
  if (kurven.length > 5) kurven.shift();
  $('uhr-ende').disabled = true;
  if (!S.fehler.length) melden('Geschafft!', 'Fehlerfrei gemessen. Deine Kurve bleibt im Diagramm. Ändere eine Bedingung und starte einen neuen Versuch.', 'ok');
  else melden('Messung beendet.', `Dabei ${S.fehler.length === 1 ? 'ist 1 Fehler' : 'sind ' + S.fehler.length + ' Fehler'} passiert, siehe Rückmeldung. Versuche es noch einmal ohne Fehler.`, 'warn');
  fehlerZeigen(); diagramm(); tabelleZeigen();
}
const runden = v => Math.round(v * 2) / 2;

/* ---------- Zeichnen ---------- */
function el(tag, attr, kinder){
  const e = document.createElementNS(NS, tag);
  for (const k in attr) e.setAttribute(k, attr[k]);
  if (kinder) (Array.isArray(kinder) ? kinder : [kinder]).forEach(k => k && e.append(k));
  return e;
}
function txt(x, y, s, attr){ const t = el('text', Object.assign({x, y, fill:'#e9eef5', 'font-size':15, 'font-family':'Source Sans 3, sans-serif'}, attr||{})); t.textContent = s; return t; }

function zylinderSkala(g, sp, geo, rechts){
  // Skala an der Oberkante des Zylinders
  const top = geo.y - geo.h/2;
  const schritt = geo.max <= 20 ? 1 : 1;
  for (let v = 0; v <= geo.max; v += schritt){
    const x = rechts ? geo.x0 + v*geo.px : geo.x0 - v*geo.px;
    const lang = v % 10 === 0 ? 12 : v % 5 === 0 ? 9 : 5;
    if (geo.px < 4 && v % 2 && v % 5) continue;
    g.append(el('line', {x1:x, y1:top, x2:x, y2:top+lang, stroke:'#1f2a24', 'stroke-width': v % 5 ? 1 : 1.6}));
    if (v % (geo.max <= 20 ? 5 : 10) === 0) g.append(txt(x, top - 6, String(v), {'text-anchor':'middle', 'font-size':13, fill:'#cfe0f2'}));
  }
  g.append(txt(rechts ? geo.x0 + geo.max*geo.px + 16 : geo.x0 - geo.max*geo.px - 16, top - 6, 'mL', {'font-size':13, fill:'#cfe0f2', 'text-anchor': rechts ? 'start' : 'end'}));
}

function zeichneSpritze(g, sp, geo, rechts, farbeFl){
  const d = rechts ? 1 : -1;
  const top = geo.y - geo.h/2, bot = geo.y + geo.h/2;
  const xEnde = geo.x0 + d*(geo.max*geo.px + 14);
  const xa = Math.min(geo.x0 - d*10, xEnde), xb = Math.max(geo.x0 - d*10, xEnde);
  const w = S.wackel[rechts ? 'R' : 'L'] ? Math.sin(performance.now()/30)*2 : 0;
  // Spitze mit Luer-Lock
  const sx = rechts ? geo.x0 - 10 : geo.x0 + 10;
  g.append(el('rect', {x: rechts ? HX+45 : sx, y: geo.y-9, width: rechts ? sx-(HX+45) : (HX-45)-sx, height:18, fill:'#dfe8f1', stroke:'#1f2a24', 'stroke-width':1.5}));
  for (let i = 0; i < 3; i++){ const xx = rechts ? HX+50+i*7 : HX-56-i*7; g.append(el('line', {x1:xx, y1:geo.y-9, x2:xx+(rechts?4:-4), y2:geo.y+9, stroke:'#8aa0b6', 'stroke-width':1.5})); }
  // Zylinder
  g.append(el('rect', {x:xa, y:top, width:xb-xa, height:geo.h, rx:4, fill:'rgba(230,242,255,.16)', stroke:'#e9eef5', 'stroke-width':2}));
  // Inhalt: von der Spitze aus erst Feststoff+Flüssigkeit, dann Gas
  const xKolben = geo.x0 + d*sp.p*geo.px + w;
  const xFl = geo.x0 + d*(sp.fest + sp.fl)*geo.px;
  if (sp.fl + sp.fest > 0){
    const a = Math.min(geo.x0, xFl), b = Math.max(geo.x0, xFl);
    if (sp.fl > 0) g.append(el('rect', {x:a, y:top+2, width:b-a, height:geo.h-4, fill:farbeFl, opacity:.75}));
  }
  if (sp.gs > 0.05){
    const a = Math.min(xFl, xKolben), b = Math.max(xFl, xKolben);
    g.append(el('rect', {x:a, y:top+2, width:b-a, height:geo.h-4, fill:'rgba(255,255,255,.07)'}));
  }
  // Marmor
  if (sp === S.L && (teil === 1 || teil === 3) && S.x < 1){
    const b = bedingungen();
    const s = Math.max(0.15, Math.pow(1 - S.x, 1/3));
    if (b.f > 1){ for (let i = 0; i < 26; i++){ const xx = geo.x0 - 4 - (i*7.3 % 22), yy = bot - 5 - (i*5.1 % 12); g.append(el('circle', {cx:xx, cy:yy, r:2.2*s+.6, fill:'#ecebe4', stroke:'#8a8a80', 'stroke-width':.6})); } }
    else { [[geo.x0-8, bot-9, 7], [geo.x0-20, bot-7, 6], [geo.x0-12, bot-20, 5.5]].forEach(([cx,cy,r]) => g.append(el('path', {d:`M${cx-r*s},${cy} L${cx-r*.4*s},${cy-r*s} L${cx+r*.7*s},${cy-r*.8*s} L${cx+r*s},${cy+r*.2*s} L${cx+r*.2*s},${cy+r*.9*s} L${cx-r*.8*s},${cy+r*.6*s}Z`, fill:'#ecebe4', stroke:'#8a8a80', 'stroke-width':1}))); }
    // Bläschen bei laufender Reaktion
    if (teil === 3 && S.L.fl > 0 && S.x > 0 && S.x < .995 && !reduziert){
      const n = 6, tt = performance.now()/1000;
      for (let i = 0; i < n; i++){ const ph = (tt*1.6 + i/n) % 1; g.append(el('circle', {cx: geo.x0 - 6 - ((i*13)%Math.max(8, sp.fl*geo.px*.8)), cy: bot - 8 - ph*(geo.h-14), r:2.2, fill:'none', stroke:'#fff', 'stroke-width':1, opacity:1-ph})); }
    }
  }
  zylinderSkala(g, sp, geo, rechts);
  // Kolben: Dichtring (zwei Rippen), Stange, Platte
  const dicht = 16;
  const xd = rechts ? xKolben : xKolben - dicht;
  g.append(el('rect', {x:xd, y:top+1, width:dicht, height:geo.h-2, rx:3, fill:'#2b2b2b'}));
  g.append(el('rect', {x: rechts ? xKolben : xKolben - 4, y:top, width:4, height:geo.h, fill:'#111'}));
  g.append(el('rect', {x: rechts ? xKolben + dicht - 4 : xKolben - dicht, y:top, width:4, height:geo.h, fill:'#111'}));
  const xs0 = xKolben + d*dicht, xs1 = xKolben + d*(dicht + geo.rod);
  g.append(el('rect', {x:Math.min(xs0,xs1), y:geo.y-6, width:Math.abs(xs1-xs0), height:12, fill:'#e9eef5', opacity:.85}));
  g.append(el('rect', {x: rechts ? xs1 : xs1 - 10, y:geo.y - geo.h/2 - 6, width:10, height:geo.h + 12, rx:3, fill:'#e9eef5', opacity:.9}));
  // Fingerplatte am Zylinderende
  g.append(el('rect', {x: rechts ? xb - 6 : xa, y:top - 14, width:6, height:geo.h + 28, rx:2, fill:'#e9eef5'}));
  return xKolben;
}

function zeichneHahn(g){
  // Körper
  g.append(el('rect', {x:HX-45, y:HY-12, width:90, height:24, rx:5, fill:'#f2f6fa', stroke:'#1f2a24', 'stroke-width':2}));
  g.append(el('rect', {x:HX-12, y:HY-46, width:24, height:40, rx:4, fill:'#f2f6fa', stroke:'#1f2a24', 'stroke-width':2}));
  g.append(el('rect', {x:HX-16, y:HY-58, width:32, height:14, rx:3, fill:'#cfdbe7', stroke:'#1f2a24', 'stroke-width':1.5}));
  // Kanäle
  const auf = ['L','O','R'].filter(offen);
  if (auf.length >= 2){
    const ende = {L:[HX-45, HY], R:[HX+45, HY], O:[HX, HY-56]};
    auf.forEach(p => g.append(el('line', {x1:HX, y1:HY, x2:ende[p][0], y2:ende[p][1], stroke:'#4fa3ff', 'stroke-width':7, 'stroke-linecap':'round'})));
  }
  // Griff
  const griff = el('g', {transform:`rotate(${S.off} ${HX} ${HY})`, class:'griff', style:'cursor:pointer'});
  [90,180,270].forEach(a => griff.append(el('rect', {x:HX-8, y:HY-48, width:16, height:44, rx:7, fill:'#3a7bd5', stroke:'#1f2a24', 'stroke-width':1.5, transform:`rotate(${a} ${HX} ${HY})`})));
  griff.append(el('rect', {x:HX-10, y:HY-54, width:20, height:50, rx:6, fill:'#d9483b', stroke:'#1f2a24', 'stroke-width':1.5}));
  const off = txt(HX, HY-30, 'OFF', {'text-anchor':'middle', 'font-size':11, 'font-weight':700, fill:'#fff', transform:`rotate(-90 ${HX} ${HY-30})`});
  griff.append(off);
  griff.append(el('circle', {cx:HX, cy:HY, r:17, fill:'#3a7bd5', stroke:'#1f2a24', 'stroke-width':1.5}));
  griff.append(el('circle', {cx:HX, cy:HY, r:5, fill:'#1f2a24', opacity:.5}));
  griff.append(el('circle', {cx:HX, cy:HY, r:58, fill:'transparent'}));
  griff.addEventListener('click', e => { e.stopPropagation(); if (teil !== 1) hahnDrehen(45); else zeigeTeil('griff'); });
  g.append(griff);
}

function zeichneSchlauch(g){
  const b = BECHER;
  // Stativ-Brettchen
  g.append(el('rect', {x:b.x - 20, y:b.y + b.h, width:b.w + 40, height:10, fill:'#8a6a44'}));
  // Säure
  g.append(el('rect', {x:b.x + 3, y:b.spiegel, width:b.w - 6, height:b.y + b.h - b.spiegel - 3, fill:'#bfe3ff', opacity:.7}));
  // Becherglas
  g.append(el('path', {d:`M${b.x - 6},${b.y} L${b.x},${b.y + 6} L${b.x},${b.y + b.h} L${b.x + b.w},${b.y + b.h} L${b.x + b.w},${b.y + 6} L${b.x + b.w + 6},${b.y}`, fill:'none', stroke:'#e9eef5', 'stroke-width':2.5}));
  g.append(txt(b.x - 14, b.y + 60, 'Salzsäure', {'text-anchor':'end', 'font-size':15, fill:'#cfe0f2'}));
  // Schlauch
  g.append(el('path', {d:`M${HX},${HY-58} V60 Q${HX},40 ${HX-20},40 H${b.x + 80} Q${b.x + 60},40 ${b.x + 60},60 V${b.y + b.h - 10}`, fill:'none', stroke:'rgba(230,242,255,.55)', 'stroke-width':9, 'stroke-linejoin':'round'}));
  g.append(el('path', {d:`M${HX},${HY-58} V60 Q${HX},40 ${HX-20},40 H${b.x + 80} Q${b.x + 60},40 ${b.x + 60},60 V${b.y + b.h - 10}`, fill:'none', stroke:'#0f2740', 'stroke-width':4, opacity:.6}));
}

let klickZiel = null;
function render(){
  if (!S) return;
  svg.textContent = '';
  const g = el('g');
  svg.append(g);
  // Tisch
  g.append(el('rect', {x:0, y:340, width:1100, height:100, fill:'#173554'}));
  g.append(el('line', {x1:0, y1:340, x2:1100, y2:340, stroke:'#2d5277', 'stroke-width':2}));
  if (teil !== 2) zeichneSchlauch(g);
  else {
    g.append(el('rect', {x:HX-10, y:HY-74, width:20, height:18, rx:3, fill:'#cfdbe7', stroke:'#1f2a24', 'stroke-width':1.5}));
    g.append(txt(HX + 30, HY - 64, 'offene Öffnung', {'font-size':14, fill:'#cfe0f2'}));
  }
  const flFarbe = teil === 2 ? '#3d8bff' : '#bfe3ff';
  zeichneSpritze(g, S.L, L, false, flFarbe);
  zeichneSpritze(g, S.R, R, true, flFarbe);
  zeichneHahn(g);
  // Beschriftung unten
  const nL = teil === 2 ? 'linke Spritze (20 mL)' : 'Reaktionsspritze (20 mL)';
  const nR = teil === 2 ? 'rechte Spritze (60 mL)' : 'Gasspritze (60 mL)';
  g.append(txt(L.x0 - L.max*L.px/2, 368, nL, {'text-anchor':'middle', 'font-size':17, 'font-family':'Kalam, cursive', 'font-weight':700}));
  g.append(txt(R.x0 + R.max*R.px/2, 368, nR, {'text-anchor':'middle', 'font-size':17, 'font-family':'Kalam, cursive', 'font-weight':700}));
  g.append(txt(HX, 368, 'Dreiwegehahn', {'text-anchor':'middle', 'font-size':17, 'font-family':'Kalam, cursive', 'font-weight':700}));
  // Volumen-Anzeige
  if (teil !== 1){
    g.append(txt(L.x0 - L.max*L.px/2, 396, `${fmt(S.L.p - S.L.fest)} mL${S.L.fl > 0 ? ' (davon ' + fmt(S.L.fl) + ' mL ' + (teil === 2 ? 'Wasser' : 'Säure') + ')' : ''}`, {'text-anchor':'middle', 'font-size':15, fill:'#cfe0f2'}));
    g.append(txt(R.x0 + R.max*R.px/2, 396, `${fmt(S.R.p)} mL${S.R.fl > 0 ? ' (davon ' + fmt(S.R.fl) + ' mL ' + (teil === 2 ? 'Wasser' : 'Säure') + ')' : ''}`, {'text-anchor':'middle', 'font-size':15, fill:'#cfe0f2'}));
  }
  if (teil === 3){
    // Schutzbrille-Symbol
    g.append(txt(1080, 420, S.brille ? '🥽 Schutzbrille auf' : 'ohne Schutzbrille', {'text-anchor':'end', 'font-size':15, fill: S.brille ? '#7ddc9a' : '#ff8a80'}));
  }
  // Partikel
  partikel.forEach(p => {
    if (p.art === 'tropfen') g.append(el('circle', {cx:p.x, cy:p.y, r:3.5, fill: teil === 2 ? '#3d8bff' : '#bfe3ff', opacity:1 - p.t}));
    else if (p.art === 'luft') g.append(el('circle', {cx:p.x, cy:p.y, r:3, fill:'none', stroke:'#e9eef5', opacity:1 - p.t}));
    else g.append(el('circle', {cx:p.x, cy:p.y, r:3, fill:'none', stroke:'#fff', 'stroke-width':1.2, opacity:1 - p.t}));
  });
  // Klickflächen Teil 1
  if (teil === 1) klickflaechen(g);
}
const fmt = v => (Math.round(v * 2) / 2).toString().replace('.', ',');

/* ---------- Teil 1: Bauteile ---------- */
const TEILE = {
  rs: {name:'Reaktionsspritze', text:'In dieser Spritze (20 mL) läuft die Reaktion ab. Sie enthält den Feststoff, hier Marmor, und nimmt über den Schlauch die Salzsäure auf.', hit:[L.x0 - L.max*L.px - 12, L.y - 34, L.max*L.px - 20, 68]},
  marmor: {name:'Marmor', text:'Marmor besteht aus Calciumcarbonat. Mit Salzsäure entsteht Kohlenstoffdioxid. Man gibt ihn vor dem Versuch in die Reaktionsspritze: Kolben herausziehen, Marmor hineinlegen, Kolben wieder einsetzen.', hit:[L.x0 - 32, L.y - 30, 42, 60]},
  gs: {name:'Gasspritze mit Skala', text:'Die Gasspritze (60 mL) fängt das Gas auf. Das Gas schiebt ihren Kolben nach außen. Auf dem durchsichtigen Zylinder ist eine Skala in Millilitern aufgedruckt.', hit:[R.x0 + 60, R.y - 42, R.max*R.px - 40, 84]},
  kolben: {name:'Kolben mit Dichtring', text:'Der schwarze Dichtring aus Gummi dichtet den Kolben ab. Abgelesen wird an seiner vorderen Kante, also an der Kante, die zur Spritzenspitze zeigt. Lies auf Augenhöhe ab.', hit:null},
  luer: {name:'Luer-Lock-Anschluss', text:'Schraubanschluss an der Spritzenspitze. Spritze mit einer leichten Drehung handfest am Hahn festschrauben, nicht mit Gewalt. Locker sitzende Verbindungen sind undicht.', hit:[HX + 44, R.y - 16, R.x0 - HX - 44, 32]},
  hahn: {name:'Dreiwegehahn', text:'Der Hahn hat drei Anschlüsse: links die Reaktionsspritze, rechts die Gasspritze, oben den Schlauch. Mit dem Griff stellt man ein, welche Wege offen sind.', hit:[HX - 45, HY + 14, 90, 30]},
  griff: {name:'Griff mit OFF-Markierung', text:'Die drei blauen Arme zeigen zu den offenen Anschlüssen. Der Anschluss, auf den der rote Arm mit „OFF“ zeigt, ist gesperrt. Zeigt OFF nach unten, wo kein Anschluss ist, sind alle drei verbunden. Steht der Griff schräg, ist alles gesperrt.', hit:null},
  schlauch: {name:'Schlauch an der Einfüllöffnung', text:'Der Schlauch am oberen Anschluss taucht in die Salzsäure. Über ihn zieht man die Säure auf. Drückt man Luft hinaus, perlt sie durch die Säure.', hit:[HX - 14, 34, 28, 150]},
  becher: {name:'Becherglas mit Salzsäure', text:'Vorrat an Salzsäure (10 mL werden gebraucht). Salzsäure reizt Haut und Augen: Schutzbrille tragen.', hit:[BECHER.x - 10, BECHER.y - 6, BECHER.w + 20, BECHER.h + 10]}
};
function klickflaechen(g){
  const xk = R.x0 + S.R.p*R.px;
  TEILE.kolben.hit = [xk - 4, R.y - 40, 16 + R.rod + 14, 80];
  ['rs','gs','becher','schlauch','luer','hahn','kolben','marmor'].forEach(k => {
    const [x,y,w,h] = TEILE[k].hit;
    const gr = el('g', {class:'klick' + (klickZiel === k ? ' aktiv' : '')}, el('rect', {x, y, width:w, height:h, rx:8, class:'hit', fill:'transparent'}));
    gr.addEventListener('click', () => zeigeTeil(k));
    g.append(gr);
  });
}
function zeigeTeil(k){
  klickZiel = k;
  const t = TEILE[k];
  $('info').innerHTML = '';
  const s = document.createElement('strong'); s.textContent = t.name;
  $('info').append(s, document.createTextNode(t.text));
  document.querySelectorAll('#teilliste button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
  render();
}
function teillisteBauen(){
  const box = $('teilliste'); box.innerHTML = '';
  Object.keys(TEILE).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = TEILE[k].name; b.addEventListener('click', () => zeigeTeil(k)); box.append(b); });
}

/* Ablesen üben */
let ablese = {wert:0, richtig:0};
function ableseNeu(){
  ablese.wert = (10 + Math.floor(Math.random() * 81)) / 2;   // 5 bis 45 mL in 0,5-Schritten
  $('ablese-wert').value = ''; lupe();
}
function lupe(){
  const l = $('lupe'); l.textContent = '';
  const px = 34, mitte = 260, v = ablese.wert;
  const xv = w => mitte + (w - v) * px;
  l.append(el('rect', {x:0, y:40, width:520, height:90, fill:'rgba(230,242,255,.16)', stroke:'#e9eef5', 'stroke-width':2}));
  for (let w = Math.floor(v - 9); w <= Math.ceil(v + 9); w++){
    if (w < 0 || w > 60) continue;
    const x = xv(w), lang = w % 10 === 0 ? 26 : w % 5 === 0 ? 20 : 12;
    l.append(el('line', {x1:x, y1:40, x2:x, y2:40 + lang, stroke:'#1f2a24', 'stroke-width': w % 5 ? 1.5 : 2.5}));
    if (w % 5 === 0) l.append(txt(x, 30, String(w), {'text-anchor':'middle', 'font-size':20, fill:'#e9eef5', 'font-weight':700}));
  }
  // Gas links (zur Spitze), Kolben rechts
  const x = xv(v);
  l.append(el('rect', {x, y:42, width:48, height:86, rx:4, fill:'#2b2b2b'}));
  l.append(el('rect', {x, y:40, width:7, height:90, fill:'#111'}));
  l.append(el('rect', {x:x + 41, y:40, width:7, height:90, fill:'#111'}));
  l.append(el('rect', {x:x + 48, y:76, width:520, height:18, fill:'#e9eef5', opacity:.85}));
  l.append(txt(14, 160, '← zur Spitze', {'font-size':15, fill:'#cfe0f2'}));
  l.append(txt(506, 160, 'Kolben →', {'font-size':15, fill:'#cfe0f2', 'text-anchor':'end'}));
}
function ablesePruefen(){
  const ein = parseFloat(String($('ablese-wert').value).replace(',', '.'));
  if (isNaN(ein)){ melden('Gib einen Wert ein.', 'Lies das Volumen an der Skala ab und trage es in mL ein.', ''); return; }
  if (Math.abs(ein - ablese.wert) < 0.26){
    ablese.richtig++; $('ablese-stand').textContent = `Richtig abgelesen: ${ablese.richtig}`;
    melden('Richtig!', `Das Volumen beträgt ${fmt(ablese.wert)} mL. Du hast an der vorderen Kante des Dichtrings abgelesen.`, 'ok');
    setTimeout(ableseNeu, 900);
  } else if (Math.abs(ein - (ablese.wert + 48/34)) < 0.6){
    melden('Fast!', 'Du hast an der hinteren Kante des Dichtrings abgelesen. Die Ablesemarke ist die vordere Kante, die zur Spitze zeigt.', 'warn');
  } else melden('Noch nicht.', 'Suche die vordere Kante des schwarzen Dichtrings und zähle die Striche vom nächsten beschrifteten Strich aus. Jeder kleine Strich ist 1 mL.', 'warn');
}

/* ---------- Teil 2: Hahn-Aufgaben ---------- */
const AUFGABEN = [
  {text:'Verbinde nur die beiden Spritzen miteinander. Die Öffnung oben soll gesperrt sein.', ok:() => verb('L','R') && !offen('O')},
  {text:'Die linke Spritze soll nach oben offen sein, die rechte Spritze gesperrt.', ok:() => verb('L','O') && !offen('R')},
  {text:'Die rechte Spritze soll nach oben offen sein, die linke Spritze gesperrt.', ok:() => verb('R','O') && !offen('L')},
  {text:'Alle drei Anschlüsse sollen miteinander verbunden sein.', ok:() => offen('L') && offen('R') && offen('O')},
  {text:'Sperre alle drei Anschlüsse.', ok:() => !offen('L') && !offen('R') && !offen('O')},
  {text:'Bringe genau 4 mL Wasser in die rechte Spritze, ohne dass Wasser oben herausspritzt.', ok:() => Math.abs(S.R.fl - 4) < 0.3 && !S.gemeldet.spritzt, wasser:true}
];
let aufg = {nr:0, geloest:new Set()};
function aufgabeZeigen(){
  const a = AUFGABEN[aufg.nr];
  $('h-aufgabe').textContent = `${aufg.nr + 1}. ${a.text}`;
  $('h-aufgabe').classList.toggle('geloest', aufg.geloest.has(aufg.nr));
  $('h-punkte').innerHTML = AUFGABEN.map((_, i) => `<i class="${aufg.geloest.has(i) ? 'ok' : ''} ${i === aufg.nr ? 'jetzt' : ''}"></i>`).join('');
  weganzeige();
}
function weganzeige(){
  // Während der Hahn-Aufgaben 1–5 verrät die Textanzeige im Schülermodus nichts
  const verstecken = teil === 2 && aufg.nr < 5 && !aufg.geloest.has(aufg.nr) && !Modus.istLehrer();
  $('weg-zeile').hidden = verstecken;
}
function aufgabePruefen(){
  const a = AUFGABEN[aufg.nr];
  if (a.ok()){
    aufg.geloest.add(aufg.nr);
    melden('Richtig!', aufg.geloest.size === AUFGABEN.length ? 'Du hast alle Hahn-Aufgaben gelöst. Weiter geht es mit dem Messversuch in Teil 3.' : `Offen ist jetzt: ${wegText()}.`, 'ok');
  } else melden('Noch nicht.', a.wasser ? 'Prüfe den Weg und die Wassermenge in der rechten Spritze. Wenn Wasser herausgespritzt ist, fülle neu ein.' : 'Schau dir an, wohin die blauen Arme und der rote OFF-Arm zeigen.', 'warn');
  aufgabeZeigen();
}
function aufgabeAutomatisch(){ /* nur Anzeige aktualisieren */ weganzeige(); }

/* ---------- Diagramm und Tabelle ---------- */
function diagramm(){
  const d = $('diagramm'); d.textContent = '';
  const X0 = 60, Y0 = 290, W = 560, H = 260;
  const alle = kurven.map(k => k.pts).concat(teil === 3 && S.punkte.length ? [S.punkte] : []);
  const tMax = Math.max(180, ...alle.map(p => p.length ? p[p.length - 1].t : 0));
  const tA = Math.min(480, Math.ceil(tMax / 60) * 60);
  const sx = t => X0 + t / tA * W, sy = v => Y0 - v / 60 * H;
  for (let t = 0; t <= tA; t += 30){ d.append(el('line', {x1:sx(t), y1:Y0, x2:sx(t), y2:Y0 - H, stroke:'#dce5ee'})); if (t % 60 === 0){ const s = el('text', {x:sx(t), y:Y0 + 20, 'text-anchor':'middle', 'font-size':14, fill:'#1f2a24'}); s.textContent = t; d.append(s); } }
  for (let v = 0; v <= 60; v += 10){ d.append(el('line', {x1:X0, y1:sy(v), x2:X0 + W, y2:sy(v), stroke:'#dce5ee'})); const s = el('text', {x:X0 - 8, y:sy(v) + 5, 'text-anchor':'end', 'font-size':14, fill:'#1f2a24'}); s.textContent = v; d.append(s); }
  d.append(el('line', {x1:X0, y1:Y0, x2:X0 + W + 10, y2:Y0, stroke:'#1f2a24', 'stroke-width':2}));
  d.append(el('line', {x1:X0, y1:Y0, x2:X0, y2:Y0 - H - 10, stroke:'#1f2a24', 'stroke-width':2}));
  const tx = el('text', {x:X0 + W, y:Y0 + 38, 'text-anchor':'end', 'font-size':15, fill:'#1f2a24', 'font-weight':600}); tx.textContent = 'Zeit t in s'; d.append(tx);
  const ty = el('text', {x:X0 + 6, y:Y0 - H - 14, 'font-size':15, fill:'#1f2a24', 'font-weight':600}); ty.textContent = 'Volumen V in mL'; d.append(ty);
  const kurve = (pts, farbe, dick) => {
    if (!pts.length) return;
    d.append(el('polyline', {points: pts.map(p => `${sx(p.t)},${sy(p.v)}`).join(' '), fill:'none', stroke:farbe, 'stroke-width':dick}));
    pts.forEach(p => d.append(el('circle', {cx:sx(p.t), cy:sy(p.v), r:3.5, fill:farbe})));
  };
  kurven.forEach(k => kurve(k.pts.filter(p => p.t <= tA), k.farbe, 2));
  if (teil === 3 && S.uhrLauf) kurve(S.punkte, '#1f2a24', 2.5);
  $('legende').innerHTML = kurven.map(k => `<span style="--f:${k.farbe}">${k.label}</span>`).join('') + (S && S.uhrLauf ? '<span style="--f:#1f2a24">laufende Messung</span>' : '');
}
function tabelleZeigen(){
  const pts = S.uhrLauf || S.fertig ? S.punkte : [];
  if (!pts.length){ $('tabelle').innerHTML = ''; return; }
  $('tabelle').innerHTML = '<table><thead><tr><th>t in s</th><th>V in mL</th></tr></thead><tbody>' + pts.map(p => `<tr><td>${p.t}</td><td>${fmt(p.v)}</td></tr>`).join('') + '</tbody></table>';
  const tb = $('tabelle'); tb.scrollTop = tb.scrollHeight;
}

/* ---------- Schleife ---------- */
let letzt = performance.now(), letztRender = 0;
function schleife(jetzt){
  const dtEcht = Math.min(0.1, (jetzt - letzt) / 1000); letzt = jetzt;
  if (S){
    if (teil === 3){
      const dt = dtEcht * (S.uhrLauf ? S.raffer : 1);   // Zeitraffer erst ab Start der Stoppuhr
      // in kleinen Schritten rechnen
      let rest = dt;
      while (rest > 0){
        const h = Math.min(0.05, rest); rest -= h;
        S.zeit += h;
        reaktion(h);
        if (S.uhrLauf){
          S.uhrT = S.zeit - S.uhrStart;
          const naechster = S.punkte.length * 10;
          if (S.uhrT >= naechster){ S.punkte.push({t:naechster, v:runden(S.R.p)}); tabelleZeigen(); diagramm(); }
          if (S.uhrT >= 480){ uhrEnde(); break; }
        }
      }
      const t = Math.floor(S.uhrT);
      $('uhr').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
      $('uhr-ende').disabled = !(S.uhrLauf && S.uhrT >= 120);
      $('weg').textContent = wegText();
    }
    partikel.forEach(p => { p.t += dtEcht * 1.2; p.x += p.vx * dtEcht; p.y += p.vy * dtEcht; if (p.art === 'tropfen') p.vy += 400 * dtEcht; });
    partikel = partikel.filter(p => p.t < 1);
    ['L','R'].forEach(k => { if (S.wackel[k]) { S.wackel[k] = Math.max(0, S.wackel[k] - dtEcht * 3); } });
    const bewegt = partikel.length || S.wackel.L || S.wackel.R || (teil === 3 && S.L.fl > 0 && S.x > 0 && S.x < .995);
    if (bewegt || jetzt - letztRender > 500){ if (jetzt - letztRender > 33){ render(); letztRender = jetzt; } }
  }
  requestAnimationFrame(schleife);
}

/* ---------- Bedienung ---------- */
function teilWechseln(t){
  document.querySelectorAll('[data-teil]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.teil === t)));
  document.body.classList.remove('t1','t2','t3'); document.body.classList.add('t' + t);
  neu(t);
  $('name-l').textContent = t === 2 ? 'Linke Spritze' : 'Reaktionsspritze';
  $('name-r').textContent = t === 2 ? 'Rechte Spritze' : 'Gasspritze';
  $('weg').textContent = wegText();
  if (t === 1){ melden('Bauteile kennenlernen', 'Tippe in der Szene auf ein Bauteil. Unten kannst du üben, das Volumen an einer Spritze richtig abzulesen.', ''); if (klickZiel) zeigeTeil(klickZiel); }
  if (t === 2){ melden('Dreiwegehahn erkunden', 'In der linken Spritze ist gefärbtes Wasser. Drehe den Griff und bewege die Kolben. Beobachte, wohin das Wasser fließt.', ''); aufgabeZeigen(); }
  if (t === 3){
    melden('Messversuch: Marmor und Salzsäure', 'Die Apparatur ist aufgebaut, aber noch nicht bereit: Die Gasspritze enthält Luft, die Reaktionsspritze auch. Bereite alles vor, ziehe 10 mL Salzsäure auf und miss das Gasvolumen.', '');
    $('brille').setAttribute('aria-pressed', 'false'); $('brille').textContent = 'Schutzbrille aufsetzen';
    $('uhr-start').disabled = false; $('uhr-ende').disabled = true; $('uhr').textContent = '0:00';
    fehlerZeigen(); tabelleZeigen(); diagramm();
  }
  render();
}

document.querySelectorAll('[data-teil]').forEach(b => b.addEventListener('click', () => teilWechseln(+b.dataset.teil)));
$('hahn-links').addEventListener('click', () => hahnDrehen(-45));
$('hahn-rechts').addEventListener('click', () => hahnDrehen(45));

// Kolbenknöpfe: gedrückt halten bewegt weiter
document.querySelectorAll('[data-kolben]').forEach(b => {
  let timer = null, zeiger = false;
  const schritt = () => kolben(b.dataset.kolben, +b.dataset.dv * 0.5);
  const stopp = () => { clearInterval(timer); timer = null; };
  b.addEventListener('pointerdown', e => {
    zeiger = true; e.preventDefault();
    try { b.setPointerCapture(e.pointerId); } catch(_){}
    if (schritt() === false) return;
    timer = setInterval(() => { if (schritt() === false) stopp(); }, 90);
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev => b.addEventListener(ev, stopp));
  b.addEventListener('click', e => { if (zeiger){ zeiger = false; return; } kolben(b.dataset.kolben, +b.dataset.dv); });
  b.addEventListener('contextmenu', e => e.preventDefault());
});

$('h-pruefen').addEventListener('click', aufgabePruefen);
$('h-weiter').addEventListener('click', () => { aufg.nr = (aufg.nr + 1) % AUFGABEN.length; aufgabeZeigen(); if (AUFGABEN[aufg.nr].wasser){ S.R.fl = 0; S.R.gs = 0; S.L.fl = 8; S.L.gs = 0; S.gemeldet = {}; render(); } });
$('t2-neu').addEventListener('click', () => { const off = S.off; neu(2); S.off = off; aufg.geloest.delete(5); aufgabeZeigen(); melden('Neu eingefüllt.', 'Links sind wieder 8 mL Wasser, rechts ist die Spritze leer.', ''); render(); });

$('brille').addEventListener('click', () => { S.brille = !S.brille; $('brille').setAttribute('aria-pressed', String(S.brille)); $('brille').textContent = S.brille ? 'Schutzbrille ist auf' : 'Schutzbrille aufsetzen'; render(); });
$('t3-neu').addEventListener('click', () => teilWechseln(3));
$('uhr-start').addEventListener('click', uhrStart);
$('uhr-ende').addEventListener('click', uhrEnde);
document.querySelectorAll('[data-raffer]').forEach(b => b.addEventListener('click', () => {
  S.raffer = +b.dataset.raffer;
  document.querySelectorAll('[data-raffer]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
}));
['w-c','w-z','w-t'].forEach(id => $(id).addEventListener('change', () => render()));

$('ablese-pruefen').addEventListener('click', ablesePruefen);
$('ablese-neu').addEventListener('click', ableseNeu);
$('ablese-wert').addEventListener('keydown', e => { if (e.key === 'Enter') ablesePruefen(); });
document.addEventListener('moduswechsel', () => { if (teil === 2) weganzeige(); });

teillisteBauen();
ableseNeu();
const start = location.hash === '#messung' ? 3 : location.hash === '#hahn' ? 2 : 1;
teilWechseln(start);
requestAnimationFrame(schleife);
}
