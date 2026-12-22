/* Reinstoffe und Stoffgemische
   Szene 960 × 540: links die Stoffebene (gezeichnetes Alltagsbeispiel), rechts die Teilchenebene im Zoomkreis.
   Zwei Betriebsarten: "Proben untersuchen" (zehn Proben einordnen) und "Selbst mischen" (zwei Reinstoffe zusammengeben).
   Teilchen sind bewusst einfache Kugeln ohne Atom- oder Molekülbau (IF1). */
{
const $ = id => document.getElementById(id);
const cv = $('szene'), ctx = cv.getContext('2d');
const W = 960, H = 540, BODEN = 478;
const ZX = 715, ZY = 268, ZR = 192;          // Zoomkreis
const R = 9, D = 2*R, RIN = ZR - R - 2;       // Teilchenradius, Innenradius für Mittelpunkte
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zufall = (a, b) => a + Math.random()*(b - a);
const hash = i => { const x = Math.sin(i*127.1 + 311.7)*43758.5453; return x - Math.floor(x); };
const mischen = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Teilchensorten (Modellfarben, frei gewählt) ---------- */
const SORTEN = {
  wasser:     {name: 'Wasser',     f: ['#bfe6ff', '#3fa0ef', '#0d4c9c']},
  salz:       {name: 'Salz',       f: ['#ffe3f3', '#d76aa8', '#7a2358']},
  fett:       {name: 'Fett',       f: ['#fff7cf', '#f2cc3d', '#9a7410']},
  oel:        {name: 'Öl',         f: ['#fff7cf', '#f2cc3d', '#9a7410']},
  farbe:      {name: 'Farbpigment',f: ['#d9ffdc', '#3fbf5a', '#16632a']},
  sand:       {name: 'Sand',       f: ['#fbe9c8', '#cfa060', '#6e4a1c']},
  eisen:      {name: 'Eisen',      f: ['#d4d9df', '#6b737d', '#22272e']},
  russ:       {name: 'Ruß',        f: ['#8d939b', '#3e434a', '#101215']},
  kupfer:     {name: 'Kupfer',     f: ['#ffdcc6', '#da7a4b', '#7a3416']},
  zink:       {name: 'Zink',       f: ['#f4f7fa', '#aab4bf', '#535d68']},
  stickstoff: {name: 'Stickstoff', f: ['#eafaff', '#94d6f0', '#2f7ea6']},
  sauerstoff: {name: 'Sauerstoff', f: ['#ffd8d2', '#ef5a48', '#8a1d12']}
};
/* Vorgezeichnete Kugeln (schneller als jedes Mal einen Verlauf zu bauen) */
const SPRITE = {};
function sprites(skal){
  for (const [k, s] of Object.entries(SORTEN)){
    const n = Math.ceil((D + 2)*skal), c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'); g.scale(skal, skal);
    const m = (D + 2)/2, gr = g.createRadialGradient(m - R*0.35, m - R*0.4, R*0.1, m, m, R);
    gr.addColorStop(0, s.f[0]); gr.addColorStop(0.38, s.f[1]); gr.addColorStop(1, s.f[2]);
    g.fillStyle = gr; g.beginPath(); g.arc(m, m, R, 0, 7); g.fill();
    SPRITE[k] = c;
  }
}

/* ---------- Teilchen-Bausteine ---------- */
function gitterPunkte(abstand, rin = RIN){
  const pts = [], zh = abstand*Math.sqrt(3)/2, nj = Math.ceil(rin/zh), ni = Math.ceil(rin/abstand) + 1;
  for (let j = -nj; j <= nj; j++) for (let i = -ni; i <= ni; i++){
    const x = i*abstand + (j & 1 ? abstand/2 : 0), y = j*zh;
    if (x*x + y*y <= rin*rin) pts.push({x, y});
  }
  return pts;
}
function teilchen(s, z, x, y, seite = 0){
  const v = z === 'gas' ? 150 : z === 'fl' ? 30 : 0, w = zufall(0, 7);
  return {s, z, x, y, hx: x, hy: y, vx: Math.cos(w)*v, vy: Math.sin(w)*v, k: -1, ph: zufall(0, 7), fr: zufall(9, 14), a: 1, seite};
}
/* Gruppe (Klümpchen eines Feststoffs oder Tröpfchen einer Flüssigkeit) */
function gruppe(L, s, n, cx, cy, art){
  const abst = art === 'fest' ? D : D*1.04;
  const pts = gitterPunkte(abst, 80).map(p => ({...p, d: Math.hypot(p.x, p.y) + zufall(0, art === 'fest' ? 7 : 3)}))
    .sort((a, b) => a.d - b.d).slice(0, n);
  const k = {x: cx, y: cy, vx: zufall(-8, 8), vy: zufall(-8, 8), a: zufall(0, 6), w: zufall(-0.15, 0.15), art, m: [], rad: 0, seite: 0};
  const idx = L.K.length; L.K.push(k);
  for (const p of pts){
    const ox = p.x + (art === 'fest' ? 0 : zufall(-1.2, 1.2)), oy = p.y + (art === 'fest' ? 0 : zufall(-1.2, 1.2));
    const t = teilchen(s, 'kl', 0, 0); t.k = idx; t.ox = ox; t.oy = oy;
    k.m.push(t); L.T.push(t);
    k.rad = Math.max(k.rad, Math.hypot(ox, oy) + R);
  }
  gruppeSetzen(k, 0);
  return k;
}
function gruppeSetzen(k, t){
  const c = Math.cos(k.a), s = Math.sin(k.a), amp = k.art === 'fest' ? 0.9 : 1.6;
  for (const p of k.m){
    p.x = k.x + c*p.ox - s*p.oy + Math.sin(t*p.fr + p.ph)*amp;
    p.y = k.y + s*p.ox + c*p.oy + Math.cos(t*p.fr*0.9 + p.ph)*amp;
  }
}
/* Gruppen zufällig und ohne Überlappung im Bereich verteilen */
function gruppenVerteilen(L, liste, bereich = () => true){
  for (const g of liste){
    let ok = false, cx = 0, cy = 0;
    for (let v = 0; v < 400 && !ok; v++){
      cx = zufall(-RIN, RIN); cy = zufall(-RIN, RIN);
      const rad = Math.sqrt(g.n)*R*1.05 + R;
      if (Math.hypot(cx, cy) > RIN - rad + R || !bereich(cx, cy)) continue;
      ok = L.K.every(k => Math.hypot(k.x - cx, k.y - cy) > k.rad + rad + 10);
    }
    const k = gruppe(L, g.s, g.n, cx, cy, g.art);
    k.seite = g.seite || 0;
  }
}
function frei(L, x, y, abst = D*0.95){ return L.T.every(p => p.z === 'gas' || (p.x - x)**2 + (p.y - y)**2 > abst*abst); }
function fluessigkeit(L, s, bereich = () => true, seite = 0){
  for (const p of gitterPunkte(D*1.08)){
    if (!bereich(p.x, p.y) || Math.random() < 0.05) continue;
    const x = p.x + zufall(-1.5, 1.5), y = p.y + zufall(-1.5, 1.5);
    if (!frei(L, x, y)) continue;
    L.T.push(teilchen(s, 'fl', x, y, seite));
  }
}
function gase(L, anteile, n, bereich = () => true, seite = 0){
  let gesamt = anteile.reduce((a, b) => a + b[1], 0);
  for (let i = 0, v = 0; i < n && v < 5000; v++){
    const x = zufall(-RIN, RIN), y = zufall(-RIN, RIN);
    if (x*x + y*y > RIN*RIN || !bereich(x, y) || !frei(L, x, y, D*2.4)) continue;
    let w = zufall(0, gesamt), s = anteile[0][0];
    for (const [a, g] of anteile){ if (w < g){ s = a; break; } w -= g; }
    L.T.push(teilchen(s, 'gas', x, y, seite)); i++;
  }
}
function feststoffGitter(L, s, bereich = () => true, ersatz = null, seite = 0){
  for (const p of gitterPunkte(D)){
    if (!bereich(p.x, p.y)) continue;
    const art = ersatz && Math.random() < ersatz[1] ? ersatz[0] : s;
    L.T.push(teilchen(art, 'fix', p.x, p.y, seite));
  }
}
function gemengeGitter(L, sorten, bereich = () => true, seite = 0, koerner = 9){
  const keime = [];
  for (let i = 0; i < koerner; i++){
    const w = zufall(0, 7), d = Math.sqrt(Math.random())*RIN;
    keime.push({x: Math.cos(w)*d, y: Math.sin(w)*d, s: sorten[i % sorten.length]});
  }
  for (const p of gitterPunkte(D)){
    if (!bereich(p.x, p.y)) continue;
    const ds = keime.map(k => ({k, d: Math.hypot(k.x - p.x, k.y - p.y)})).sort((a, b) => a.d - b.d);
    if (ds[1].d - ds[0].d < R*1.2) continue;          // Korngrenze als Lücke
    L.T.push(teilchen(ds[0].k.s, 'fix', p.x, p.y, seite));
  }
}

/* ---------- Gemischtypen ---------- */
const TYPEN = {
  reinstoff:  {klasse: 'Reinstoff', name: '', farbe: '#9fe0a8',
    teilchen: 'Es gibt nur eine Teilchensorte. Alle Teilchen sind gleich.'},
  loesung:    {klasse: 'Homogenes Gemisch', name: 'Lösung', farbe: '#9cd0ff',
    teilchen: 'Einzelne Teilchen eines Stoffes verteilen sich gleichmäßig zwischen den Teilchen einer Flüssigkeit. Die Lösung ist klar, man erkennt die Bestandteile nicht.'},
  gasgemisch: {klasse: 'Homogenes Gemisch', name: 'Gasgemisch', farbe: '#9cd0ff',
    teilchen: 'Einzelne Teilchen verschiedener Gase sind gleichmäßig zwischen einander verteilt. Man erkennt die Bestandteile nicht.'},
  legierung:  {klasse: 'Homogenes Gemisch', name: 'Legierung', farbe: '#9cd0ff',
    teilchen: 'Einzelne Teilchen eines Metalls sitzen zwischen den Teilchen eines anderen Metalls. Das Metall sieht einheitlich aus.'},
  suspension: {klasse: 'Heterogenes Gemisch', name: 'Suspension', farbe: '#ffc58a',
    teilchen: 'Gruppen von Teilchen eines Feststoffs schweben zwischen den Teilchen einer Flüssigkeit. Die Flüssigkeit ist trüb, mit der Zeit setzt sich der Feststoff ab.'},
  emulsion:   {klasse: 'Heterogenes Gemisch', name: 'Emulsion', farbe: '#ffc58a',
    teilchen: 'Tröpfchen, also Gruppen von Teilchen einer Flüssigkeit, sind in einer anderen Flüssigkeit verteilt. Das Gemisch ist trüb.'},
  nebel:      {klasse: 'Heterogenes Gemisch', name: 'Nebel', farbe: '#ffc58a',
    teilchen: 'Tröpfchen, also Gruppen von Teilchen einer Flüssigkeit, schweben zwischen den Teilchen eines Gases.'},
  rauch:      {klasse: 'Heterogenes Gemisch', name: 'Rauch', farbe: '#ffc58a',
    teilchen: 'Gruppen von Teilchen eines Feststoffs schweben zwischen den Teilchen eines Gases.'},
  gemenge:    {klasse: 'Heterogenes Gemisch', name: 'Gemenge', farbe: '#ffc58a',
    teilchen: 'Körnchen, also Gruppen von Teilchen verschiedener Feststoffe, liegen nebeneinander. Oft erkennt man sie schon mit der Lupe.'}
};
const LUFT = [['stickstoff', 4], ['sauerstoff', 1]];

/* ---------- Proben ---------- */
const PROBEN = {
  wasser:      {titel: 'Destilliertes Wasser', typ: 'reinstoff', legende: ['wasser'],
    bau(L){ fluessigkeit(L, 'wasser'); }},
  kupfer:      {titel: 'Kupferblech', typ: 'reinstoff', legende: ['kupfer'],
    bau(L){ feststoffGitter(L, 'kupfer'); }},
  salzwasser:  {titel: 'Salzwasser', typ: 'loesung', legende: ['wasser', 'salz'],
    bau(L){ fluessigkeit(L, 'wasser'); for (const p of L.T) if (Math.random() < 0.1) p.s = 'salz'; }},
  luft:        {titel: 'Luft im Luftballon', typ: 'gasgemisch', legende: ['stickstoff', 'sauerstoff'],
    bau(L){ gase(L, LUFT, 30); }},
  messing:     {titel: 'Messing (Schraubenmutter)', typ: 'legierung', legende: ['kupfer', 'zink'],
    bau(L){ feststoffGitter(L, 'kupfer', undefined, ['zink', 0.3]); }},
  wasserfarbe: {titel: 'Wasserfarbe im Wasserglas', typ: 'suspension', legende: ['wasser', 'farbe'],
    bau(L){ gruppenVerteilen(L, Array.from({length: 5}, () => ({s: 'farbe', n: 14, art: 'fest'}))); fluessigkeit(L, 'wasser'); }},
  milch:       {titel: 'Milch', typ: 'emulsion', legende: ['wasser', 'fett'],
    bau(L){ gruppenVerteilen(L, Array.from({length: 6}, () => ({s: 'fett', n: 13, art: 'tropfen'}))); fluessigkeit(L, 'wasser'); }},
  nebel:       {titel: 'Nebel über den Bergen', typ: 'nebel', legende: ['wasser', 'stickstoff', 'sauerstoff'],
    bau(L){ gruppenVerteilen(L, Array.from({length: 4}, () => ({s: 'wasser', n: 12, art: 'tropfen'}))); gase(L, LUFT, 22); }},
  rauch:       {titel: 'Rauch einer ausgeblasenen Kerze', typ: 'rauch', legende: ['russ', 'stickstoff', 'sauerstoff'],
    bau(L){ gruppenVerteilen(L, Array.from({length: 4}, () => ({s: 'russ', n: 12, art: 'fest'}))); gase(L, LUFT, 22); }},
  gemenge:     {titel: 'Sand, Salz und Eisenpulver', typ: 'gemenge', legende: ['sand', 'salz', 'eisen'],
    bau(L){ gemengeGitter(L, ['sand', 'salz', 'eisen']); }}
};

/* ---------- Stoffe zum Selbstmischen ---------- */
const STOFFE = {
  wasser:     {name: 'Wasser',     zustand: 'fl'},
  oel:        {name: 'Öl',         zustand: 'fl'},
  salz:       {name: 'Salz',       zustand: 'fest', loeslich: true},
  sand:       {name: 'Sand',       zustand: 'fest'},
  russ:       {name: 'Ruß',        zustand: 'fest'},
  kupfer:     {name: 'Kupfer',     zustand: 'fest', metall: true},
  zink:       {name: 'Zink',       zustand: 'fest', metall: true},
  stickstoff: {name: 'Stickstoff', zustand: 'gas'},
  sauerstoff: {name: 'Sauerstoff', zustand: 'gas'}
};
const MAKRO = {wasser: 'rgba(110,170,235,0.38)', oel: 'rgba(240,200,70,0.75)', salz: '#f3f1ee', sand: '#d8b77a', russ: '#26282c',
  kupfer: '#c8703f', zink: '#aab4bf', stickstoff: 'rgba(200,230,255,0.10)', sauerstoff: 'rgba(200,230,255,0.10)'};

function mischRegel(a, b){
  const A = STOFFE[a], B = STOFFE[b];
  if (a === b) return {typ: 'reinstoff'};
  const z = [A.zustand, B.zustand].sort().join('+');
  const fest = A.zustand === 'fest' ? a : B.zustand === 'fest' ? b : null;
  const fl = A.zustand === 'fl' ? a : B.zustand === 'fl' ? b : null;
  const gas = A.zustand === 'gas' ? a : B.zustand === 'gas' ? b : null;
  if (z === 'gas+gas') return {typ: 'gasgemisch'};
  if (z === 'fest+fest') return A.metall && B.metall ? {typ: 'legierung', hinweis: 'Dazu werden beide Metalle geschmolzen, gemischt und wieder abgekühlt.'} : {typ: 'gemenge'};
  if (z === 'fest+fl') return STOFFE[fest].loeslich && fl === 'wasser' ? {typ: 'loesung', geloest: fest, mittel: fl} : {typ: 'suspension', fest, fl};
  if (z === 'fl+fl') return {typ: 'emulsion', hinweis: 'Dazu muss man kräftig schütteln. Lässt man das Gemisch stehen, trennen sich die Flüssigkeiten wieder.'};
  if (z === 'fl+gas') return {typ: 'nebel', fl, gas, hinweis: 'Dazu wird die Flüssigkeit fein zerstäubt, zum Beispiel mit einer Sprühflasche.'};
  return {typ: 'rauch', fest, gas, hinweis: 'Dazu wird der Feststoff sehr fein im Gas verwirbelt.'};
}
function mischLayout(a, b, regel){
  const L = {T: [], K: []};
  const n = (x, m) => Array.from({length: m}, () => x);
  switch (regel.typ){
    case 'reinstoff': einzelLayout(L, a); break;
    case 'gasgemisch': gase(L, [[a, 1], [b, 1]], 30); break;
    case 'legierung': feststoffGitter(L, a, undefined, [b, 0.4]); break;
    case 'gemenge': gemengeGitter(L, [a, b]); break;
    case 'loesung': fluessigkeit(L, regel.mittel); for (const p of L.T) if (Math.random() < 0.1) p.s = regel.geloest; break;
    case 'suspension': gruppenVerteilen(L, n({s: regel.fest, n: 14, art: 'fest'}, 5)); fluessigkeit(L, regel.fl); break;
    case 'emulsion': gruppenVerteilen(L, n({s: a === 'wasser' ? b : a, n: 13, art: 'tropfen'}, 6)); fluessigkeit(L, 'wasser'); break;
    case 'nebel': gruppenVerteilen(L, n({s: regel.fl, n: 12, art: 'tropfen'}, 4)); gase(L, [[regel.gas, 1]], 22); break;
    case 'rauch': gruppenVerteilen(L, n({s: regel.fest, n: 12, art: 'fest'}, 4)); gase(L, [[regel.gas, 1]], 22); break;
  }
  return L;
}
/* Ein Reinstoff, wie er vor dem Mischen aussieht (optional nur in einer Hälfte) */
function einzelLayout(L, s, seite = 0){
  const bereich = seite < 0 ? (x => x < -R - 2) : seite > 0 ? (x => x > R + 2) : () => true;
  const z = STOFFE[s].zustand;
  if (z === 'fl') fluessigkeit(L, s, bereich, seite);
  else if (z === 'gas') gase(L, [[s, 1]], seite ? 15 : 30, bereich, seite);
  else feststoffGitter(L, s, seite ? (x, y) => bereich(x) && y > -40 && Math.abs(x) < 150 : bereich, null, seite);
}

/* ---------- Zustand ---------- */
const S = {modus: 'proben', probe: 'wasser', T: [], K: [], t: 0, pause: false, beschriftung: true, zoom: 0,
  aufgedeckt: false, versuche: 0, immerZeigen: false,
  m1: 'wasser', m2: 'salz', gemischt: false, regel: null, morph: null};

function grenzenSetzen(L){ S.T = L.T; S.K = L.K; }
function probeWaehlen(k){
  S.modus = 'proben'; S.probe = k; S.zoom = reduziert ? 1 : 0; S.morph = null;
  S.aufgedeckt = S.immerZeigen; S.versuche = 0;
  const L = {T: [], K: []}; PROBEN[k].bau(L); grenzenSetzen(L);
  $('rueckmeldung').textContent = '';
  ui(); text();
}
function mischenStart(){
  S.modus = 'mischen'; S.gemischt = false; S.morph = null; S.zoom = reduziert ? 1 : 0;
  const L = {T: [], K: []};
  einzelLayout(L, S.m1, -1);
  einzelLayout(L, S.m2, 1);
  grenzenSetzen(L);
  S.regel = mischRegel(S.m1, S.m2);
  ui(); text();
}
function zusammengeben(){
  if (S.gemischt) return;
  const ziel = mischLayout(S.m1, S.m2, S.regel);
  // Startpositionen: gleiche Teilchensorte wird zugeordnet, überzählige werden ein- oder ausgeblendet
  const vorher = {};
  for (const p of S.T) (vorher[p.s] ||= []).push(p);
  for (const s in vorher) mischen(vorher[s]);
  const aus = [];
  const nachher = {};
  for (const p of ziel.T) (nachher[p.s] ||= []).push(p);
  for (const s in nachher){
    const v = vorher[s] || [], n = mischen(nachher[s]);
    n.forEach((p, i) => {
      if (i < v.length){ p.sx = v[i].x; p.sy = v[i].y; p.fade = 0; }
      else { const q = v.length ? v[Math.floor(Math.random()*v.length)] : {x: 0, y: 0}; p.sx = q.x + zufall(-8, 8); p.sy = q.y + zufall(-8, 8); p.fade = 1; }
      p.ex = p.x; p.ey = p.y;
    });
    for (let i = n.length; i < v.length; i++) aus.push(v[i]);
  }
  for (const s in vorher) if (!nachher[s]) aus.push(...vorher[s]);
  S.morph = {t: 0, dauer: reduziert ? 0.01 : 3, ziel, aus};
  S.gemischt = true;
  ui(); text();
}

/* ---------- Physik ---------- */
const ZIEL_V = {fl: 34, gas: 150};
function schritt(dt){
  S.t += dt;
  if (S.zoom < 1) S.zoom = Math.min(1, S.zoom + dt*2.2);
  if (S.morph){
    S.morph.t += dt;
    if (S.morph.t >= S.morph.dauer){ grenzenSetzen(S.morph.ziel); S.morph = null; text(); }
    else return;
  }
  const wand = S.modus === 'mischen' && !S.gemischt;
  const T = S.T, K = S.K, t = S.t;
  // Gruppen bewegen
  for (const k of K){
    const imGas = T.some(p => p.z === 'gas');
    const ziel = imGas ? 14 : 7;
    k.vx += zufall(-1, 1)*ziel*0.4; k.vy += zufall(-1, 1)*ziel*0.4;
    const v = Math.hypot(k.vx, k.vy) || 1; const f = 1 + 0.03*(ziel/v - 1);
    k.vx *= f; k.vy *= f; k.w = Math.max(-0.25, Math.min(0.25, k.w + zufall(-0.02, 0.02)));
    k.x += k.vx*dt; k.y += k.vy*dt; k.a += k.w*dt;
    const d = Math.hypot(k.x, k.y), grenz = RIN - k.rad + R;
    if (d > grenz){ const nx = k.x/d, ny = k.y/d; k.x = nx*grenz; k.y = ny*grenz; const vn = k.vx*nx + k.vy*ny; if (vn > 0){ k.vx -= 2*vn*nx; k.vy -= 2*vn*ny; } }
    gruppeSetzen(k, t);
  }
  // Freie Teilchen
  for (const p of T){
    if (p.z === 'fix'){ p.x = p.hx + Math.sin(t*p.fr + p.ph)*0.9; p.y = p.hy + Math.cos(t*p.fr*0.9 + p.ph)*0.9; continue; }
    if (p.z === 'kl') continue;
    if (p.z === 'fl'){ p.vx += zufall(-1, 1)*40*dt*6; p.vy += zufall(-1, 1)*40*dt*6; }
    const v = Math.hypot(p.vx, p.vy) || 1, f = 1 + 0.04*(ZIEL_V[p.z]/v - 1);
    p.vx *= f; p.vy *= f;
    p.x += p.vx*dt; p.y += p.vy*dt;
  }
  // Stöße über ein Raster
  const zelle = D, n = Math.ceil(2*ZR/zelle) + 2, gitter = new Map();
  const schl = (x, y) => (Math.floor((x + ZR)/zelle) + 1) + (Math.floor((y + ZR)/zelle) + 1)*n;
  T.forEach((p, i) => { const s = schl(p.x, p.y); const l = gitter.get(s); l ? l.push(i) : gitter.set(s, [i]); });
  for (let i = 0; i < T.length; i++){
    const p = T[i], cx = Math.floor((p.x + ZR)/zelle) + 1, cy = Math.floor((p.y + ZR)/zelle) + 1;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++){
      const l = gitter.get(cx + ox + (cy + oy)*n); if (!l) continue;
      for (const j of l){
        if (j <= i) continue;
        const q = T[j];
        const pBeweg = p.z === 'fl' || p.z === 'gas', qBeweg = q.z === 'fl' || q.z === 'gas';
        if (!pBeweg && !qBeweg && (p.k === q.k || p.k < 0 || q.k < 0)) continue;
        if (p.k >= 0 && p.k === q.k) continue;
        const dx = q.x - p.x, dy = q.y - p.y, d2 = dx*dx + dy*dy;
        if (d2 >= D*D || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx/d, ny = dy/d, ueber = D - d;
        if (pBeweg && qBeweg){
          p.x -= nx*ueber/2; p.y -= ny*ueber/2; q.x += nx*ueber/2; q.y += ny*ueber/2;
          const rv = (q.vx - p.vx)*nx + (q.vy - p.vy)*ny;
          if (rv < 0){ p.vx += rv*nx; p.vy += rv*ny; q.vx -= rv*nx; q.vy -= rv*ny; }
        } else if (pBeweg || qBeweg){
          const b = pBeweg ? p : q, fest = pBeweg ? q : p, s = pBeweg ? -1 : 1;
          b.x += s*nx*ueber; b.y += s*ny*ueber;
          const vn = (b.vx*nx + b.vy*ny)*s;
          if (vn < 0){ b.vx -= 2*vn*nx*s; b.vy -= 2*vn*ny*s; }
          if (fest.k >= 0){ const k = K[fest.k]; k.vx -= s*nx*ueber*0.6; k.vy -= s*ny*ueber*0.6; }
        } else {
          // zwei Gruppen stoßen sich ab
          for (const [x, sg] of [[p, -1], [q, 1]]) if (x.k >= 0){ const k = K[x.k]; k.x += sg*nx*ueber*0.5; k.y += sg*ny*ueber*0.5; k.vx += sg*nx*4; k.vy += sg*ny*4; }
        }
      }
    }
  }
  // Rand und Trennwand
  for (const p of T){
    if (p.z !== 'fl' && p.z !== 'gas') continue;
    const d = Math.hypot(p.x, p.y);
    if (d > RIN){ const nx = p.x/d, ny = p.y/d; p.x = nx*RIN; p.y = ny*RIN; const vn = p.vx*nx + p.vy*ny; if (vn > 0){ p.vx -= 2*vn*nx; p.vy -= 2*vn*ny; } }
    if (wand && p.seite){
      if (p.seite < 0 && p.x > -R - 2){ p.x = -R - 2; p.vx = -Math.abs(p.vx); }
      if (p.seite > 0 && p.x < R + 2){ p.x = R + 2; p.vx = Math.abs(p.vx); }
    }
  }
}

/* ---------- Zeichnen: Stoffebene ---------- */
function glasKontur(x, u, b, h, ausguss = true){
  const l = x - b/2, r = x + b/2, o = u - h;
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(l, o); ctx.lineTo(l, u - 6); ctx.quadraticCurveTo(l, u, l + 6, u); ctx.lineTo(r - 6, u); ctx.quadraticCurveTo(r, u, r, u - 6); ctx.lineTo(r, o); ctx.stroke();
  ctx.fillStyle = '#f2f7fb'; ctx.fillRect(l - 4, o - 4, b + 8, 4);
  if (ausguss){ ctx.beginPath(); ctx.ellipse(l - 6, o - 3, 7, 3.5, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(225,238,250,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 1; i <= 4; i++){ const y = u - h*i/5.2; ctx.moveTo(l + 8, y); ctx.lineTo(l + (i % 2 ? 30 : 20), y); }
  ctx.stroke();
}
/* Becherglas mit Inhalt; gibt den Lupenpunkt zurück */
function becherglas(x, u, b, h, o){
  const l = x - b/2, spiegel = u - h*(o.fuellung ?? 0.72);
  ctx.fillStyle = 'rgba(200,225,250,0.07)'; ctx.fillRect(l, u - h, b, h);
  if (o.fluessig){
    ctx.fillStyle = o.fluessig; ctx.fillRect(l + 3, spiegel, b - 6, u - spiegel - 3);
    if (o.truebung){ ctx.fillStyle = o.truebung; ctx.fillRect(l + 3, spiegel, b - 6, u - spiegel - 3); }
    if (o.punkte){
      ctx.fillStyle = o.punkte;
      for (let i = 0; i < 70; i++){ const px = l + 8 + hash(i)*(b - 16), py = spiegel + 8 + hash(i + 500)*(u - spiegel - 20) + Math.sin(S.t*0.6 + i)*3; ctx.fillRect(px, py, 2.2, 2.2); }
    }
    if (o.bodensatz){ ctx.fillStyle = o.bodensatz; ctx.beginPath(); ctx.moveTo(l + 4, u - 4); ctx.quadraticCurveTo(x, u - 22, x + b/2 - 4, u - 4); ctx.closePath(); ctx.fill(); }
    if (o.tropfen){ ctx.fillStyle = o.tropfen; for (let i = 0; i < 26; i++){ const px = l + 10 + hash(i + 900)*(b - 20), py = spiegel + 10 + hash(i + 1300)*(u - spiegel - 22) + Math.sin(S.t*0.5 + i)*3; ctx.beginPath(); ctx.arc(px, py, 2 + (i % 3), 0, 7); ctx.fill(); } }
    if (o.schicht){ ctx.fillStyle = o.schicht; ctx.fillRect(l + 3, spiegel, b - 6, 18); }
    ctx.strokeStyle = 'rgba(235,245,255,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(l + 3, spiegel); ctx.lineTo(x + b/2 - 3, spiegel); ctx.stroke();
  }
  glasKontur(x, u, b, h);
  return {x: x + b*0.12, y: (spiegel + u)/2 + 6};
}
function standzylinder(x, u, b, h, o = {}){
  const l = x - b/2, oben = u - h;
  ctx.fillStyle = 'rgba(200,225,250,0.07)'; ctx.fillRect(l, oben, b, h);
  if (o.wolke){
    for (let i = 0; i < 16; i++){
      const px = x + Math.sin(S.t*0.5 + i*1.7)*b*0.28, py = oben + 18 + ((i*31 + S.t*6) % (h - 36));
      const wg = ctx.createRadialGradient(px, py, 2, px, py, b*0.32);
      wg.addColorStop(0, o.wolke); wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(px, py, b*0.32, 0, 7); ctx.fill();
    }
  }
  // Fuß und Glasplatte
  ctx.fillStyle = 'rgba(225,238,250,0.55)'; ctx.fillRect(x - b/2 - 14, u, b + 28, 6);
  ctx.fillStyle = 'rgba(225,238,250,0.65)'; ctx.fillRect(l - 8, oben - 7, b + 16, 5);
  glasKontur(x, u, b, h, false);
  return {x: x + b*0.1, y: oben + h*0.45};
}
function schale(x, u, b, farben, o = {}){
  ctx.save();
  // Haufen
  const hh = b*0.32;
  ctx.beginPath(); ctx.moveTo(x - b*0.42, u - 10); ctx.quadraticCurveTo(x - b*0.2, u - hh*1.2, x, u - hh); ctx.quadraticCurveTo(x + b*0.22, u - hh*1.15, x + b*0.42, u - 10); ctx.closePath();
  ctx.fillStyle = o.metall ? farben[0] : farben[0]; ctx.fill();
  if (!o.metall && farben.length){
    ctx.clip();
    for (let i = 0; i < 520; i++){
      const px = x - b*0.42 + hash(i + 2000)*b*0.84, py = u - 10 - hash(i + 3000)*hh;
      ctx.fillStyle = farben[i % farben.length]; ctx.fillRect(px, py, 3, 3);
    }
  }
  ctx.restore();
  // Uhrglasschale
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - b/2, u - 18); ctx.quadraticCurveTo(x, u + 14, x + b/2, u - 18); ctx.stroke();
  return {x: x + b*0.06, y: u - hh*0.55};
}
function metallStueck(x, u, b, farbe){
  const h = b*0.3;
  const g = ctx.createLinearGradient(x - b/2, 0, x + b/2, 0);
  g.addColorStop(0, farbe); g.addColorStop(0.45, '#fff3dd'); g.addColorStop(0.6, farbe); g.addColorStop(1, '#3a2a1c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - b/2, u); ctx.lineTo(x - b/2 + 22, u - h); ctx.lineTo(x + b/2, u - h); ctx.lineTo(x + b/2 - 22, u); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.85; ctx.fillStyle = farbe; ctx.fillRect(x - b/2, u, b - 22, 10); ctx.globalAlpha = 1;
  return {x: x + 10, y: u - h/2};
}
function kupferblech(){
  const x = 235, u = 430;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, BODEN, 170, 10, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(80, 300, 390, 420);
  g.addColorStop(0, '#9a4a22'); g.addColorStop(0.35, '#f0a27a'); g.addColorStop(0.5, '#ffd5bb'); g.addColorStop(0.65, '#d9784a'); g.addColorStop(1, '#7a3416');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(70, u + 30); ctx.lineTo(150, 310); ctx.lineTo(400, 310); ctx.lineTo(330, u + 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6c2e12'; ctx.beginPath(); ctx.moveTo(70, u + 30); ctx.lineTo(330, u + 30); ctx.lineTo(330, u + 42); ctx.lineTo(70, u + 42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a260f'; ctx.beginPath(); ctx.moveTo(330, u + 30); ctx.lineTo(400, 310); ctx.lineTo(400, 322); ctx.lineTo(330, u + 42); ctx.closePath(); ctx.fill();
  return {x: 255, y: 380};
}
function messingmutter(){
  const x = 235, y = 315, r = 125;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, BODEN, 150, 10, 0, 0, 7); ctx.fill();
  const sechs = (rr, dy = 0) => { ctx.beginPath(); for (let i = 0; i < 6; i++){ const w = Math.PI/6 + i*Math.PI/3; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(w)*rr, y + dy + Math.sin(w)*rr*0.98); } ctx.closePath(); };
  sechs(r, 26); ctx.fillStyle = '#7d5a17'; ctx.fill();
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#a57a26'); g.addColorStop(0.35, '#f4d98f'); g.addColorStop(0.5, '#fff0c4'); g.addColorStop(0.7, '#d9b057'); g.addColorStop(1, '#8a6418');
  sechs(r); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(80,55,10,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#0b1d31'; ctx.beginPath(); ctx.arc(x, y, 48, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b48a35'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 51, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 55, Math.PI*1.1, Math.PI*1.6); ctx.stroke();
  return {x: x + 82, y: y - 10};
}
function luftballon(){
  const x = 235, y = 225, t = S.t;
  const sx = x + Math.sin(t*0.8)*4;
  ctx.strokeStyle = 'rgba(230,230,230,0.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(sx, y + 135); ctx.bezierCurveTo(sx + 30, y + 180, sx - 30, y + 210, x - 10, BODEN); ctx.stroke();
  const g = ctx.createRadialGradient(sx - 40, y - 50, 10, sx, y, 140);
  g.addColorStop(0, '#ffb3a8'); g.addColorStop(0.35, '#e8574a'); g.addColorStop(1, '#8c1f17');
  ctx.globalAlpha = 0.93; ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(sx, y, 108, 128, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#a92b20'; ctx.beginPath(); ctx.moveTo(sx - 8, y + 136); ctx.lineTo(sx + 8, y + 136); ctx.lineTo(sx, y + 126); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(sx - 45, y - 60, 18, 34, -0.5, 0, 7); ctx.fill();
  return {x: sx + 20, y: y - 5};
}
function nebelbild(){
  const l = 40, o = 78, b = 390, h = 380;
  ctx.save(); ctx.translate(l + b/2, o + h/2); ctx.rotate(-0.025); ctx.translate(-(l + b/2), -(o + h/2));
  ctx.fillStyle = '#f2f0ea'; ctx.fillRect(l - 10, o - 10, b + 20, h + 34);
  ctx.beginPath(); ctx.rect(l, o, b, h); ctx.clip();
  const g = ctx.createLinearGradient(0, o, 0, o + h); g.addColorStop(0, '#6f8fae'); g.addColorStop(1, '#c9d3da');
  ctx.fillStyle = g; ctx.fillRect(l, o, b, h);
  const berg = (pts, farbe) => { ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(l, o + h); for (const [px, py] of pts) ctx.lineTo(l + px, o + py); ctx.lineTo(l + b, o + h); ctx.closePath(); ctx.fill(); };
  berg([[0, 170], [70, 110], [140, 150], [210, 80], [300, 140], [390, 100]], '#4e5f70');
  berg([[0, 260], [90, 200], [170, 240], [260, 190], [390, 230]], '#5e4a3c');
  for (let i = 0; i < 9; i++){
    const px = l + ((i*83 + S.t*8) % (b + 200)) - 100, py = o + 240 + (i % 3)*38;
    const ng = ctx.createRadialGradient(px, py, 5, px, py, 120);
    ng.addColorStop(0, 'rgba(255,255,255,0.85)'); ng.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(px, py, 140, 46, 0, 0, 7); ctx.fill();
  }
  berg([[0, 360], [120, 330], [250, 350], [390, 320]], '#2f3a2c');
  ctx.restore();
  return {x: 250, y: 300};
}
function kerzenrauch(){
  const x = 235, docht = 300, t = S.t;
  // Rauchfahne
  for (let i = 0; i < 46; i++){
    const y = docht - 6 - i*5.4, a = Math.max(0, 0.42 - i*0.008);
    const px = x + Math.sin(y*0.035 - t*1.4)*(6 + i*0.9);
    ctx.fillStyle = `rgba(150,158,168,${a})`; ctx.beginPath(); ctx.arc(px, y, 6 + i*0.45, 0, 7); ctx.fill();
  }
  // Kerze
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, BODEN, 60, 7, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(x - 30, 0, x + 30, 0); g.addColorStop(0, '#d8d2c4'); g.addColorStop(0.45, '#fffaf0'); g.addColorStop(1, '#bfb6a5');
  ctx.fillStyle = g; ctx.fillRect(x - 30, docht + 18, 60, BODEN - docht - 18);
  ctx.fillStyle = '#efe8da'; ctx.beginPath(); ctx.ellipse(x, docht + 18, 30, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, docht + 16); ctx.quadraticCurveTo(x + 2, docht + 6, x + 5, docht); ctx.stroke();
  ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.arc(x + 5, docht, 2, 0, 7); ctx.fill();
  const y = 175;
  return {x: x + Math.sin(y*0.035 - t*1.4)*(6 + (docht - 6 - y)/5.4*0.9), y};
}
function pinsel(){
  ctx.save(); ctx.translate(300, 190); ctx.rotate(0.38);
  ctx.fillStyle = '#7a4a24'; ctx.fillRect(-5, -150, 10, 150);
  ctx.fillStyle = '#c7ccd2'; ctx.fillRect(-6, 0, 12, 28);
  ctx.fillStyle = '#2f8a43'; ctx.beginPath(); ctx.moveTo(-6, 28); ctx.quadraticCurveTo(0, 70, 6, 28); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function gemengeschale(){
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(235, BODEN, 170, 9, 0, 0, 7); ctx.fill();
  return schale(235, 440, 330, ['#d8b77a', '#f3f1ee', '#4b525b']);
}

function stoffebene(){
  const k = S.probe;
  switch (k){
    case 'wasser': return becherglas(235, 455, 190, 250, {fluessig: 'rgba(110,170,235,0.30)'});
    case 'salzwasser': return becherglas(235, 455, 190, 250, {fluessig: 'rgba(110,170,235,0.30)'});
    case 'wasserfarbe': { const p = becherglas(235, 455, 190, 250, {fluessig: 'rgba(60,170,90,0.55)', truebung: 'rgba(120,200,130,0.25)', punkte: 'rgba(20,90,40,0.8)', bodensatz: '#2d7a40'}); pinsel(); return p; }
    case 'milch': return becherglas(235, 455, 190, 250, {fluessig: 'rgba(250,248,240,0.96)', fuellung: 0.7});
    case 'kupfer': return kupferblech();
    case 'messing': return messingmutter();
    case 'luft': return luftballon();
    case 'nebel': return nebelbild();
    case 'rauch': return kerzenrauch();
    case 'gemenge': return gemengeschale();
  }
}
/* Behälter für einen Reinstoff im Mischmodus */
function behaelter(s, x, u, gross){
  const st = STOFFE[s], f = gross ? 1 : 0.62;
  if (st.zustand === 'fl') return becherglas(x, u, 190*f, 250*f, {fluessig: MAKRO[s]});
  if (st.zustand === 'gas') return standzylinder(x, u - 6, 110*f, 300*f);
  if (st.metall) return metallStueck(x, u, 200*f, MAKRO[s]);
  return schale(x, u, 300*f, [MAKRO[s]]);
}
function gemischBehaelter(){
  const r = S.regel, a = S.m1, b = S.m2, x = 235, u = 455;
  const fl = STOFFE[a].zustand === 'fl' ? a : b;
  switch (r.typ){
    case 'reinstoff': return behaelter(a, x, u, true);
    case 'loesung': return becherglas(x, u, 190, 250, {fluessig: MAKRO.wasser});
    case 'suspension': return becherglas(x, u, 190, 250, {fluessig: MAKRO[r.fl], truebung: r.fest === 'russ' ? 'rgba(30,30,30,0.55)' : 'rgba(200,170,120,0.35)', punkte: r.fest === 'salz' ? '#fff' : MAKRO[r.fest], bodensatz: MAKRO[r.fest]});
    case 'emulsion': return becherglas(x, u, 190, 250, {fluessig: 'rgba(250,240,200,0.85)', tropfen: 'rgba(240,200,70,0.9)'});
    case 'gasgemisch': return standzylinder(x, u - 6, 110, 300);
    case 'nebel': return standzylinder(x, u - 6, 110, 300, {wolke: fl === 'oel' ? 'rgba(245,225,150,0.5)' : 'rgba(255,255,255,0.5)'});
    case 'rauch': return standzylinder(x, u - 6, 110, 300, {wolke: r.fest === 'russ' ? 'rgba(40,40,40,0.6)' : 'rgba(220,200,160,0.5)'});
    case 'legierung': return metallStueck(x, u, 200, '#d6b25a');
    case 'gemenge': return schale(x, u, 300, [MAKRO[a], MAKRO[b]]);
  }
}

/* ---------- Zeichnen: Zoom ---------- */
function zoomLinien(p, rz){
  const dx = ZX - p.x, dy = ZY - p.y, d = Math.hypot(dx, dy);
  if (d <= rz) return;
  const w = Math.atan2(dy, dx), a = Math.asin(rz/d);
  const l = Math.sqrt(d*d - rz*rz);
  const e1 = {x: p.x + Math.cos(w - a)*l, y: p.y + Math.sin(w - a)*l}, e2 = {x: p.x + Math.cos(w + a)*l, y: p.y + Math.sin(w + a)*l};
  ctx.fillStyle = 'rgba(240,136,62,0.10)';
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(e1.x, e1.y);
  ctx.arc(ZX, ZY, rz, Math.atan2(e1.y - ZY, e1.x - ZX), Math.atan2(e2.y - ZY, e2.x - ZX), true);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(w - a)*l, p.y + Math.sin(w - a)*l);
  ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(w + a)*l, p.y + Math.sin(w + a)*l);
  ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 7); ctx.stroke();
}
function kreis(rz){
  ctx.save();
  ctx.fillStyle = '#0a1a2b'; ctx.beginPath(); ctx.arc(ZX, ZY, rz, 0, 7); ctx.fill();
  ctx.clip();
  const sk = rz/ZR;
  ctx.translate(ZX, ZY); ctx.scale(sk, sk);
  if (S.morph){
    const m = S.morph, u = Math.min(1, m.t/m.dauer), e = u < 0.5 ? 2*u*u : 1 - (-2*u + 2)**2/2;
    const dreh = 2.4*Math.sin(Math.PI*u), c = Math.cos(dreh), s = Math.sin(dreh);
    for (const p of m.aus){ ctx.globalAlpha = Math.max(0, 1 - u*2.5); ctx.drawImage(SPRITE[p.s], p.x - R - 1, p.y - R - 1, D + 2, D + 2); }
    for (const p of m.ziel.T){
      const x = p.sx + (p.ex - p.sx)*e, y = p.sy + (p.ey - p.sy)*e;
      ctx.globalAlpha = p.fade ? Math.min(1, u*1.6) : 1;
      ctx.drawImage(SPRITE[p.s], c*x - s*y - R - 1, s*x + c*y - R - 1, D + 2, D + 2);
    }
    ctx.globalAlpha = 1;
  } else {
    for (const p of S.T) ctx.drawImage(SPRITE[p.s], p.x - R - 1, p.y - R - 1, D + 2, D + 2);
  }
  if (S.modus === 'mischen' && !S.gemischt){
    ctx.fillStyle = 'rgba(225,238,250,0.85)'; ctx.fillRect(-2.5, -ZR, 5, 2*ZR);
  }
  ctx.restore();
  ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ZX, ZY, rz, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ZX, ZY, rz + 4, 0, 7); ctx.stroke();
}
function legende(sorten){
  ctx.save(); ctx.font = '600 13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; ctx.textBaseline = 'middle';
  const teile = sorten.map(s => ({s, w: ctx.measureText(SORTEN[s].name).width + 34}));
  const ges = teile.reduce((a, b) => a + b.w, 0) + 8;
  let x = Math.min(W - ges - 8, ZX - ges/2); const y = 22;
  ctx.fillStyle = 'rgba(8,20,35,0.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - 13, ges, 26, 6) : ctx.rect(x, y - 13, ges, 26); ctx.fill();
  x += 8;
  for (const t of teile){
    ctx.drawImage(SPRITE[t.s], x, y - 9, 18, 18);
    ctx.fillStyle = '#fff'; ctx.fillText(SORTEN[t.s].name, x + 23, y + 0.5);
    x += t.w;
  }
  ctx.restore();
}
function grossesSchild(x, y, zeile1, zeile2, farbe){
  ctx.save();
  ctx.font = '700 19px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
  const w1 = ctx.measureText(zeile1).width;
  ctx.font = '600 15px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
  const w2 = zeile2 ? ctx.measureText(zeile2).width : 0;
  const w = Math.max(w1, w2) + 28, h = zeile2 ? 58 : 36;
  ctx.fillStyle = 'rgba(8,20,35,0.94)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 8) : ctx.rect(x, y, w, h); ctx.fill();
  ctx.fillStyle = farbe; ctx.fillRect(x, y, 5, h);
  ctx.textBaseline = 'middle'; ctx.fillStyle = farbe;
  ctx.font = '700 19px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; ctx.fillText(zeile1, x + 16, y + 18);
  if (zeile2){ ctx.fillStyle = '#fff'; ctx.font = '600 15px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; ctx.fillText(zeile2, x + 16, y + 42); }
  ctx.restore();
}

function szene(){
  Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
  const rz = ZR*(0.15 + 0.85*(1 - (1 - S.zoom)**3));
  let lupe, sorten, titel;
  if (S.modus === 'proben'){
    lupe = stoffebene(); sorten = PROBEN[S.probe].legende; titel = PROBEN[S.probe].titel;
    zoomLinien(lupe, rz);
  } else if (!S.gemischt){
    const pa = behaelter(S.m1, 125, 455, false), pb = behaelter(S.m2, 345, 455, false);
    sorten = S.m1 === S.m2 ? [S.m1] : [S.m1, S.m2];
    titel = S.m1 === S.m2 ? `Zweimal ${STOFFE[S.m1].name}` : `${STOFFE[S.m1].name} und ${STOFFE[S.m2].name}, noch getrennt`;
    // Linien zu den beiden Hälften
    ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 2;
    const wa = Math.PI*1.18, wb = Math.PI*0.62;
    ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(ZX + Math.cos(wa)*rz, ZY + Math.sin(wa)*rz);
    ctx.moveTo(pb.x, pb.y); ctx.lineTo(ZX + Math.cos(wb)*rz, ZY + Math.sin(wb)*rz); ctx.stroke(); ctx.restore();
    for (const p of [pa, pb]){ ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, 7); ctx.stroke(); }
    if (S.beschriftung){
      Szene.schild(ctx, 125 - 40, 470 + 20, STOFFE[S.m1].name, '#fff');
      Szene.schild(ctx, 345 - 40, 470 + 20, STOFFE[S.m2].name, '#fff');
    }
  } else {
    lupe = gemischBehaelter();
    sorten = S.m1 === S.m2 ? [S.m1] : [S.m1, S.m2];
    titel = S.regel.typ === 'reinstoff' ? STOFFE[S.m1].name : `${STOFFE[S.m1].name} und ${STOFFE[S.m2].name}, gemischt`;
    zoomLinien(lupe, rz);
  }
  kreis(rz);
  if (S.beschriftung){
    Szene.schild(ctx, 16, 14, titel, '#fff');
    if (S.zoom > 0.9){ legende(sorten); }
    Szene.schild(ctx, 16, 44, 'Stoffebene', '#ffd9a8');
    Szene.schild(ctx, ZX + ZR - 8, ZY + ZR - 14, 'Teilchenebene', '#ffd9a8', true);
  }
  // Einordnung
  let typ = null;
  if (S.modus === 'proben' && S.aufgedeckt) typ = PROBEN[S.probe].typ;
  if (S.modus === 'mischen' && S.gemischt && !S.morph) typ = S.regel.typ;
  if (typ){
    const T = TYPEN[typ];
    grossesSchild(16, 76, T.klasse, T.name || '', T.farbe);
  }
}

/* ---------- Texte ---------- */
function text(){
  let t = '';
  if (S.modus === 'proben'){
    const P = PROBEN[S.probe], T = TYPEN[P.typ];
    if (!S.aufgedeckt) t = `${P.titel}: Schau genau in den Zoomkreis. Wie viele Teilchensorten erkennst du? Sind die Teilchen einzeln und gleichmäßig verteilt, oder bilden sie Gruppen? Ordne die Probe dann unten ein.`;
    else t = `${P.titel} ist ${P.typ === 'reinstoff' ? 'ein Reinstoff' : `ein ${T.klasse.replace('Homogenes', 'homogenes').replace('Heterogenes', 'heterogenes')}, genauer ${artikel(T.name)}`}. ${T.teilchen}`;
  } else if (!S.gemischt){
    t = S.m1 === S.m2 ? `Zweimal derselbe Stoff: ${STOFFE[S.m1].name}. Was passiert wohl, wenn du beides zusammengibst?`
      : `Links im Zoomkreis ist ${STOFFE[S.m1].name}, rechts ${STOFFE[S.m2].name}. Noch trennt eine Wand die beiden Stoffe. Drücke auf „Zusammengeben“.`;
  } else if (S.morph){
    t = 'Die Stoffe werden zusammengegeben und vermischt …';
  } else {
    const r = S.regel, T = TYPEN[r.typ];
    if (r.typ === 'reinstoff') t = `Es kommt nur mehr vom selben Stoff dazu. ${STOFFE[S.m1].name} bleibt ein Reinstoff: Es gibt weiterhin nur eine Teilchensorte.`;
    else t = `Es entsteht ${artikel(T.name)}, ${T.klasse === 'Homogenes Gemisch' ? 'ein homogenes Gemisch' : 'ein heterogenes Gemisch'}. ${T.teilchen}${r.hinweis ? ' ' + r.hinweis : ''}`;
  }
  $('untertitel').textContent = t;
}
function artikel(name){ return ({Lösung: 'eine Lösung', Gasgemisch: 'ein Gasgemisch', Legierung: 'eine Legierung', Suspension: 'eine Suspension', Emulsion: 'eine Emulsion', Nebel: 'Nebel', Rauch: 'Rauch', Gemenge: 'ein Gemenge'})[name] || name; }

/* ---------- Bedienung ---------- */
const HINWEIS = {
  reinstoff: 'Achte darauf, ob es mehr als eine Teilchensorte gibt.',
  homogen: 'Gibt es mehrere Teilchensorten? Und bilden die Teilchen einer Sorte Gruppen, oder sind sie einzeln verteilt?',
  heterogen: 'Gibt es Gruppen aus Teilchen derselben Sorte, also Klümpchen oder Tröpfchen?'
};
function einordnen(wahl){
  if (S.modus !== 'proben' || S.aufgedeckt) return;
  const typ = PROBEN[S.probe].typ, kl = TYPEN[typ].klasse;
  const richtig = (wahl === 'reinstoff' && typ === 'reinstoff') || (wahl === 'homogen' && kl === 'Homogenes Gemisch') || (wahl === 'heterogen' && kl === 'Heterogenes Gemisch');
  const r = $('rueckmeldung');
  if (richtig){
    S.aufgedeckt = true;
    r.textContent = typ === 'reinstoff' ? 'Richtig! Es ist ein Reinstoff.' : `Richtig! Es ist ${artikel(TYPEN[typ].name)}.`;
    r.className = 'rueckmeldung ok';
  } else {
    S.versuche++;
    if (S.versuche >= 2){ S.aufgedeckt = true; r.textContent = `Nicht ganz. Die Lösung steht jetzt im Bild.`; }
    else r.textContent = `Noch nicht. ${HINWEIS[wahl === 'reinstoff' ? 'reinstoff' : wahl]}`;
    r.className = 'rueckmeldung falsch';
  }
  text();
}
function ui(){
  const pr = S.modus === 'proben';
  document.querySelectorAll('[data-modus-teil]').forEach(el => el.hidden = el.dataset.modusTeil !== S.modus);
  for (const [id, an] of [['tab-proben', pr], ['tab-mischen', !pr]]){ $(id).classList.toggle('on', an); $(id).setAttribute('aria-pressed', an); }
  document.querySelectorAll('[data-probe]').forEach(b => { const an = b.dataset.probe === S.probe; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  document.querySelectorAll('[data-stoff1]').forEach(b => { const an = b.dataset.stoff1 === S.m1; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  document.querySelectorAll('[data-stoff2]').forEach(b => { const an = b.dataset.stoff2 === S.m2; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  $('zusammen').disabled = S.gemischt;
  for (const [id, an] of [['beschriftung', S.beschriftung], ['pause', S.pause], ['immer', S.immerZeigen]]){ $(id).classList.toggle('on', an); $(id).setAttribute('aria-pressed', an); }
  $('pause').textContent = S.pause ? 'Weiter' : 'Pause';
}
document.querySelectorAll('[data-probe]').forEach(b => b.addEventListener('click', () => probeWaehlen(b.dataset.probe)));
document.querySelectorAll('[data-einordnen]').forEach(b => b.addEventListener('click', () => einordnen(b.dataset.einordnen)));
document.querySelectorAll('[data-stoff1]').forEach(b => b.addEventListener('click', () => { S.m1 = b.dataset.stoff1; mischenStart(); }));
document.querySelectorAll('[data-stoff2]').forEach(b => b.addEventListener('click', () => { S.m2 = b.dataset.stoff2; mischenStart(); }));
$('tab-proben').addEventListener('click', () => probeWaehlen(S.probe));
$('tab-mischen').addEventListener('click', mischenStart);
$('zusammen').addEventListener('click', zusammengeben);
$('nochmal').addEventListener('click', mischenStart);
$('beschriftung').addEventListener('click', () => { S.beschriftung = !S.beschriftung; ui(); });
$('pause').addEventListener('click', () => { S.pause = !S.pause; ui(); });
$('immer').addEventListener('click', () => { S.immerZeigen = !S.immerZeigen; if (S.immerZeigen && S.modus === 'proben'){ S.aufgedeckt = true; text(); } ui(); });

/* ---------- Größe und Schleife ---------- */
const sx = {s: 1, ox: 0, oy: 0};
let dpr = 1;
function groesse(){
  dpr = Math.min(2, devicePixelRatio || 1);
  const r = cv.getBoundingClientRect();
  cv.width = Math.round(r.width*dpr); cv.height = Math.round(r.height*dpr);
  sx.s = Math.min(r.width/W, r.height/H); sx.ox = (r.width - W*sx.s)/2; sx.oy = (r.height - H*sx.s)/2;
  sprites(Math.max(1, dpr*sx.s));
}
new ResizeObserver(groesse).observe(cv);
let letzte = performance.now();
function bild(jetzt){
  const dt = Math.min(0.05, (jetzt - letzte)/1000); letzte = jetzt;
  if (!S.pause) schritt(dt);
  ctx.setTransform(dpr*sx.s, 0, 0, dpr*sx.s, dpr*sx.ox, dpr*sx.oy);
  szene();
  requestAnimationFrame(bild);
}
groesse();
probeWaehlen('wasser');
requestAnimationFrame(bild);
window.__gemische = {zustand: () => S, schritt, probeWaehlen, mischenStart, zusammengeben, einordnen};
}
