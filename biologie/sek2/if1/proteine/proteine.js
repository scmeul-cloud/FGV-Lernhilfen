/* Vom Aminosäure-Baustein zum Hämoglobin: sechs Stufen, jede als Zeitachse t = 0 … 1.
   SVG in logischen Koordinaten 1000 × 520. */
{
const $ = id => document.getElementById(id);
const svg = $('szene');
const NS = 'http://www.w3.org/2000/svg';
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;

const FARBE = {u:'#f2c94c', p:'#6fcf97', s:'#eb5757', b:'#56ccf2'};
const ART = {u:'unpolar', p:'polar', s:'sauer', b:'basisch'};
// Beginn der β-Kette des menschlichen Hämoglobins (Hb A), ohne Start-Methionin
const BETA = [['Val','u'],['His','b'],['Leu','u'],['Thr','p'],['Pro','u'],['Glu','s'],['Glu','s'],['Lys','b'],['Ser','p'],['Ala','u'],
              ['Val','u'],['Thr','p'],['Ala','u'],['Leu','u'],['Trp','u'],['Gly','u'],['Lys','b'],['Val','u'],['Asn','p'],['Val','u']];

const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const teil = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;

function el(tag, attr, kinder){
  const e = document.createElementNS(NS, tag);
  for (const k in attr) e.setAttribute(k, attr[k]);
  (kinder || []).forEach(k => k && e.append(k));
  return e;
}
function txt(x, y, s, attr){ const t = el('text', Object.assign({x, y, fill:'#e9eef5', 'font-size':18, 'font-family':'Source Sans 3, sans-serif', 'text-anchor':'middle'}, attr || {})); t.textContent = s; return t; }
function linie(x1, y1, x2, y2, attr){ return el('line', Object.assign({x1, y1, x2, y2, stroke:'#e9eef5', 'stroke-width':2.5}, attr || {})); }
function perle(x, y, r, art, label, attr){
  const g = el('g', attr || {});
  g.append(el('circle', {cx:x, cy:y, r, fill:FARBE[art], stroke:'#0f2740', 'stroke-width':2}));
  if (label) g.append(txt(x, y + 5, label, {'font-size': r > 16 ? 13 : 11, fill:'#0f2740', 'font-weight':700}));
  return g;
}
function titel(g, s, u){ g.append(txt(500, 38, s, {'font-size':26, 'font-family':'Kalam, cursive', 'font-weight':700})); if (u) g.append(txt(500, 64, u, {'font-size':16, fill:'#cfe0f2'})); }

/* ---------- Stufe 1: Aminosäuren ---------- */
function aminosaeure(g, x, y, rest, alpha, opt){
  // allgemeine Strukturformel, Mitte = Cα
  const o = opt || {};
  const gr = el('g', {opacity: alpha});
  gr.append(txt(x - 92, y + 7, 'H₂N', {'font-size':24, 'font-weight':700}));
  gr.append(linie(x - 66, y, x - 18, y));
  gr.append(txt(x, y + 8, 'C', {'font-size':24, 'font-weight':700}));
  gr.append(linie(x, y - 16, x, y - 44)); gr.append(txt(x, y - 50, 'H', {'font-size':22}));
  gr.append(linie(x, y + 16, x, y + 44)); gr.append(txt(x, y + 68, rest, {'font-size':22, 'font-weight':700, fill:'#a6e3a1'}));
  gr.append(linie(x + 18, y, x + 62, y));
  gr.append(txt(x + 78, y + 8, 'C', {'font-size':24, 'font-weight':700}));
  gr.append(linie(x + 74, y - 16, x + 74, y - 42)); gr.append(linie(x + 82, y - 16, x + 82, y - 42)); gr.append(txt(x + 78, y - 48, 'O', {'font-size':22}));
  gr.append(linie(x + 94, y, x + 120, y));
  gr.append(txt(x + 144, y + 8, 'OH', {'font-size':24, 'font-weight':700}));
  if (o.kaesten){
    const k = o.kaesten;
    gr.append(el('rect', {x:x - 124, y:y - 22, width:64, height:42, rx:8, fill:'none', stroke:'#56ccf2', 'stroke-width':3, opacity:k}));
    gr.append(txt(x - 92, y + 48, 'Aminogruppe', {'font-size':16, fill:'#56ccf2', opacity:k}));
    gr.append(el('rect', {x:x + 58, y:y - 72, width:118, height:96, rx:8, fill:'none', stroke:'#eb5757', 'stroke-width':3, opacity:k}));
    gr.append(txt(x + 118, y + 46, 'Carboxygruppe', {'font-size':16, fill:'#eb5757', opacity:k}));
    gr.append(el('rect', {x:x - 26, y:y + 44, width:52, height:34, rx:8, fill:'none', stroke:'#a6e3a1', 'stroke-width':3, opacity:k}));
    gr.append(txt(x + 34, y + 96, 'Rest (Seitenkette)', {'font-size':16, fill:'#a6e3a1', opacity:k, 'text-anchor':'start'}));
    gr.append(txt(x + 22, y - 22, 'Cα', {'font-size':14, fill:'#ffe45c', opacity:k}));
  }
  g.append(gr);
}
const BEISPIELE = [['Glycin','Gly','H','u'],['Alanin','Ala','CH₃','u'],['Valin','Val','CH(CH₃)₂','u'],['Serin','Ser','CH₂OH','p'],['Cystein','Cys','CH₂SH','p'],['Glutaminsäure','Glu','CH₂CH₂COO⁻','s'],['Lysin','Lys','(CH₂)₄NH₃⁺','b'],['Histidin','His','Imidazol','b']];
function stufe1(g, t){
  titel(g, 'Aminosäuren: die Bausteine der Proteine', '20 verschiedene Aminosäuren, alle nach demselben Bauplan');
  aminosaeure(g, 430, 170, 'R', teil(t, 0, .2), {kaesten: teil(t, .2, .4)});
  BEISPIELE.forEach((b, i) => {
    const k = teil(t, .45 + i * .06, .55 + i * .06);
    const x = 95 + i * 115, y = 360;
    g.append(perle(x, y + (1 - k) * 30, 30, b[3], b[1], {opacity:k}));
    g.append(txt(x, y + 52, b[0], {'font-size':14, opacity:k}));
    g.append(txt(x, y + 72, 'R = ' + b[2], {'font-size':13, fill:'#cfe0f2', opacity:k}));
  });
  const k = teil(t, .9, 1);
  ['u','p','s','b'].forEach((a, i) => { g.append(el('circle', {cx:250 + i * 150, cy:478, r:9, fill:FARBE[a], opacity:k})); g.append(txt(265 + i * 150, 484, ART[a], {'text-anchor':'start', 'font-size':15, opacity:k})); });
}

/* ---------- Stufe 2: Peptidbindung ---------- */
function stufe2(g, t){
  titel(g, 'Die Peptidbindung', 'Kondensation: Zwei Aminosäuren verbinden sich unter Abspaltung von Wasser');
  const zus = teil(t, 0, .3), wasser = teil(t, .35, .6), weg = teil(t, .65, .85), rot = teil(t, .7, .9);
  const y = 230;
  const x1 = lerp(200, 300, zus), x2 = lerp(700, 560, zus) - weg * 16;
  // Aminosäure 1: H2N–CαH(R1)–C(=O)–OH
  g.append(txt(x1 - 92, y + 7, 'H₂N', {'font-size':24, 'font-weight':700}));
  g.append(linie(x1 - 66, y, x1 - 18, y));
  g.append(txt(x1, y + 8, 'C', {'font-size':24, 'font-weight':700}));
  g.append(linie(x1, y - 16, x1, y - 44)); g.append(txt(x1, y - 50, 'H', {'font-size':22}));
  g.append(linie(x1, y + 16, x1, y + 44)); g.append(txt(x1, y + 68, 'R₁', {'font-size':22, 'font-weight':700, fill:'#a6e3a1'}));
  g.append(linie(x1 + 18, y, x1 + 62, y));
  g.append(txt(x1 + 78, y + 8, 'C', {'font-size':24, 'font-weight':700}));
  g.append(linie(x1 + 74, y - 16, x1 + 74, y - 42)); g.append(linie(x1 + 82, y - 16, x1 + 82, y - 42)); g.append(txt(x1 + 78, y - 48, 'O', {'font-size':22}));
  // OH von AS 1 wandert nach unten
  const ohX = lerp(x1 + 140, (x1 + 140 + x2 - 52) / 2 - 18, wasser), ohY = lerp(y, y + 120, wasser) - weg * 150;
  if (weg < 1){
    g.append(linie(x1 + 94, y, x1 + 120, y, {opacity:1 - wasser}));
    g.append(txt(ohX, ohY + 8, 'OH', {'font-size':24, 'font-weight':700, fill: wasser > 0 ? '#9fd0ff' : '#e9eef5', opacity:1 - weg}));
  }
  // Aminosäure 2: H–N(H)–CαH(R2)–C(=O)–OH
  const hX = lerp(x2 - 70, (x1 + 140 + x2 - 52) / 2 + 22, wasser), hY = lerp(y, y + 120, wasser) - weg * 150;
  if (weg < 1){
    g.append(linie(x2 - 58, y, x2 - 46, y, {opacity:1 - wasser}));
    g.append(txt(hX, hY + 8, 'H', {'font-size':24, 'font-weight':700, fill: wasser > 0 ? '#9fd0ff' : '#e9eef5', opacity:1 - weg}));
  }
  if (wasser > .95) g.append(txt((x1 + 140 + x2 - 52) / 2 + 2, y + 160 - weg * 150, '→ H₂O wird abgespalten', {'font-size':16, fill:'#9fd0ff', opacity:1 - weg}));
  g.append(txt(x2 - 32, y + 8, 'N', {'font-size':24, 'font-weight':700}));
  g.append(linie(x2 - 32, y - 16, x2 - 32, y - 40)); g.append(txt(x2 - 32, y - 46, 'H', {'font-size':22}));
  g.append(linie(x2 - 14, y, x2 + 22, y));
  g.append(txt(x2 + 40, y + 8, 'C', {'font-size':24, 'font-weight':700}));
  g.append(linie(x2 + 40, y - 16, x2 + 40, y - 44)); g.append(txt(x2 + 40, y - 50, 'H', {'font-size':22}));
  g.append(linie(x2 + 40, y + 16, x2 + 40, y + 44)); g.append(txt(x2 + 40, y + 68, 'R₂', {'font-size':22, 'font-weight':700, fill:'#a6e3a1'}));
  g.append(linie(x2 + 58, y, x2 + 102, y));
  g.append(txt(x2 + 118, y + 8, 'C', {'font-size':24, 'font-weight':700}));
  g.append(linie(x2 + 114, y - 16, x2 + 114, y - 42)); g.append(linie(x2 + 122, y - 16, x2 + 122, y - 42)); g.append(txt(x2 + 118, y - 48, 'O', {'font-size':22}));
  g.append(linie(x2 + 134, y, x2 + 160, y)); g.append(txt(x2 + 184, y + 8, 'OH', {'font-size':24, 'font-weight':700}));
  // neue Bindung C–N
  if (rot > 0){
    g.append(linie(x1 + 96, y, x2 - 50, y, {stroke:'#ff6b5e', 'stroke-width':5, opacity:rot}));
    g.append(el('rect', {x:x1 + 56, y:y - 76, width:(x2 - 10) - (x1 + 56), height:104, rx:10, fill:'none', stroke:'#ffe45c', 'stroke-width':3, 'stroke-dasharray':'8 5', opacity:rot}));
    g.append(txt((x1 + x2) / 2 + 20, y + 108, 'Peptidbindung', {'font-size':22, 'font-weight':700, fill:'#ffe45c', opacity:rot}));
    g.append(txt(500, 470, 'Dipeptid: Am Anfang bleibt eine freie Aminogruppe (N-Terminus), am Ende eine freie Carboxygruppe (C-Terminus).', {'font-size':16, fill:'#cfe0f2', opacity:teil(t, .9, 1)}));
  }
}

/* ---------- Stufe 3: Primärstruktur ---------- */
function stufe3(g, t){
  titel(g, 'Primärstruktur: die Reihenfolge der Aminosäuren', 'Das Ribosom knüpft Aminosäure an Aminosäure, hier der Anfang der β-Kette von Hämoglobin');
  // Ribosom
  g.append(el('ellipse', {cx:110, cy:200, rx:80, ry:52, fill:'#8e9aaf', stroke:'#0f2740', 'stroke-width':2}));
  g.append(el('ellipse', {cx:110, cy:268, rx:96, ry:38, fill:'#6c7a91', stroke:'#0f2740', 'stroke-width':2}));
  g.append(txt(110, 205, 'Ribosom', {'font-size':16, fill:'#0f2740', 'font-weight':700}));
  g.append(el('rect', {x:0, y:300, width:260, height:10, fill:'#c99bd9'}));
  g.append(txt(130, 330, 'mRNA', {'font-size':14, fill:'#c99bd9'}));
  const n = Math.floor(teil(t, .05, .85) * BETA.length + 0.0001);
  const pos = i => { const reihe = Math.floor(i / 10), s = i % 10; const x = reihe % 2 === 0 ? 250 + s * 70 : 250 + (9 - s) * 70; return [x, 170 + reihe * 120]; };
  // Rückgrat
  for (let i = 1; i < n; i++){ const [a, b] = pos(i - 1), [c, d] = pos(i); g.append(linie(a, b, c, d, {stroke:'#e9eef5', 'stroke-width':4})); }
  for (let i = 0; i < n; i++){
    const [x, y] = pos(i);
    const neu = i === n - 1 && t < .85 ? teil(t * BETA.length, i + .05 * BETA.length, i + 1 + .05 * BETA.length) : 1;
    g.append(perle(lerp(190, x, neu), lerp(220, y, neu), 24, BETA[i][1], BETA[i][0]));
    g.append(txt(x, y - 32, String(i + 1), {'font-size':12, fill:'#cfe0f2', opacity:neu}));
    if (i === 5) g.append(el('circle', {cx:x, cy:y, r:30, fill:'none', stroke:'#ffe45c', 'stroke-width':3, 'stroke-dasharray':'5 4', opacity:teil(t, .88, 1)}));
  }
  if (n > 0){ const [x, y] = pos(0); g.append(txt(x - 4, y + 50, 'N-Terminus', {'font-size':15, fill:'#56ccf2'})); }
  const k = teil(t, .88, 1);
  g.append(txt(600, 445, '… insgesamt 146 Aminosäuren bis zum C-Terminus', {'font-size':17, opacity:k}));
  g.append(txt(600, 475, 'Position 6 (Glu): Bei Sichelzellanämie steht hier Valin. Eine einzige Änderung der Primärstruktur!', {'font-size':15, fill:'#ffe45c', opacity:k}));
}

/* ---------- Stufe 4: Sekundärstruktur ---------- */
function stufe4(g, t){
  titel(g, 'Sekundärstruktur: α-Helix und β-Faltblatt', 'Wasserstoffbrücken zwischen den C=O- und N–H-Gruppen des Rückgrats');
  const k = teil(t, .05, .6), hb = teil(t, .55, .8);
  // α-Helix links
  g.append(txt(250, 110, 'α-Helix', {'font-size':22, 'font-family':'Kalam, cursive', 'font-weight':700}));
  const n = 18, A = 70 * k;
  const ort = u => { const w = u * 100 * Math.PI / 180; return {x: lerp(70 + u * 20, 160 + u * 11, k), y: 290 + Math.sin(w) * A, z: Math.cos(w)}; };
  // Rückgrat als glatte Kurve, hintere Abschnitte gedämpft
  for (let u = 0; u < n - 1; u += 0.1){ const a = ort(u), b = ort(u + 0.1); g.append(linie(a.x, a.y, b.x, b.y, {stroke:'#e9eef5', 'stroke-width':4, 'stroke-linecap':'round', opacity: k > .3 && a.z < 0 ? .35 : 1})); }
  const punkte = []; for (let i = 0; i < n; i++) punkte.push(Object.assign(ort(i), {i}));
  for (let i = 0; i + 4 < n; i++) g.append(linie(punkte[i].x, punkte[i].y, punkte[i + 4].x, punkte[i + 4].y, {stroke:'#ffe45c', 'stroke-width':2, 'stroke-dasharray':'4 4', opacity:hb * .8}));
  punkte.slice().sort((a, b) => a.z - b.z).forEach(p => g.append(perle(p.x, p.y, 11, BETA[p.i % BETA.length][1], null, {opacity: k > .3 && p.z < 0 ? .5 : 1})));
  g.append(txt(250, 410, '3,6 Aminosäuren pro Windung', {'font-size':15, fill:'#cfe0f2', opacity:hb}));
  g.append(txt(250, 432, 'H-Brücke von Aminosäure n zu n + 4', {'font-size':15, fill:'#ffe45c', opacity:hb}));
  // β-Faltblatt rechts
  g.append(txt(730, 110, 'β-Faltblatt', {'font-size':22, 'font-family':'Kalam, cursive', 'font-weight':700}));
  const strang = [0, 1, 2];
  strang.forEach(s => {
    const y0 = lerp(170 + s * 120, 200 + s * 80, k);
    const richtung = s % 2 === 0 ? 1 : -1;
    const pts = [];
    for (let i = 0; i < 9; i++){ const x = 560 + i * 42; pts.push([x, y0 + (i % 2 ? 10 : -10) * k]); }
    g.append(el('polyline', {points: pts.map(p => p.join(',')).join(' '), fill:'none', stroke:'#e9eef5', 'stroke-width':4}));
    const [ex, ey] = richtung > 0 ? pts[8] : pts[0];
    g.append(el('path', {d: richtung > 0 ? `M${ex + 4},${ey} l-14,-9 l0,18z` : `M${ex - 4},${ey} l14,-9 l0,18z`, fill:'#e9eef5', opacity:k}));
    pts.forEach((p, i) => g.append(perle(p[0], p[1], 10, BETA[(i + s * 5) % BETA.length][1])));
    if (s < 2) pts.forEach((p, i) => { if (i % 2 === 0) g.append(linie(p[0], p[1] + 12, p[0], p[1] + 68, {stroke:'#ffe45c', 'stroke-width':2, 'stroke-dasharray':'4 4', opacity:hb * .9})); });
  });
  g.append(txt(730, 432, 'Benachbarte Stränge, verbunden durch H-Brücken', {'font-size':15, fill:'#ffe45c', opacity:hb}));
  g.append(txt(500, 480, 'Die Hämoglobin-Ketten bestehen zu etwa drei Vierteln aus α-Helices und enthalten kein β-Faltblatt.', {'font-size':16, fill:'#cfe0f2', opacity:teil(t, .85, 1)}));
}

/* ---------- Stufe 5: Tertiärstruktur ---------- */
const HELICES = [   // Lage der 8 Helices A–H einer Globinkette (vereinfacht), x, y, Winkel, Länge
  ['A', 330, 190, -20, 90], ['B', 430, 150, 30, 90], ['C', 520, 200, 80, 40], ['D', 500, 300, 10, 40],
  ['E', 400, 330, -40, 110], ['F', 300, 300, 50, 60], ['G', 260, 220, 95, 100], ['H', 380, 250, 100, 130]];
function stufe5(g, t){
  titel(g, 'Tertiärstruktur: die räumliche Faltung einer Kette', 'Wechselwirkungen zwischen den Seitenketten falten die Kette zur β-Untereinheit');
  const k = teil(t, .05, .55), h = teil(t, .5, .7);
  // Helices: von einer Reihe in die gefaltete Lage
  const lage = HELICES.map(([n, x, y, w, l], i) => ({n, l, x: lerp(70 + i * 70 + l / 4, x, k), y: lerp(140, y + 40, k), w: lerp(0, w, k)}));
  for (let i = 1; i < lage.length; i++){ const a = lage[i - 1], b = lage[i]; g.append(el('path', {d:`M${a.x},${a.y} Q${(a.x + b.x) / 2},${(a.y + b.y) / 2 - 40} ${b.x},${b.y}`, fill:'none', stroke:'#e9eef5', 'stroke-width':3})); }
  // Häm in der Tasche zwischen E und F
  g.append(el('g', {opacity:h}, [el('rect', {x:325, y:255, width:56, height:40, rx:6, fill:'#c0392b', stroke:'#ffe45c', 'stroke-width':2, transform:'rotate(-15 353 275)'}), txt(353, 281, 'Fe²⁺', {'font-size':15, 'font-weight':700})]));
  lage.forEach(l => g.append(el('g', {transform:`rotate(${l.w} ${l.x} ${l.y})`}, [el('rect', {x:l.x - l.l / 2, y:l.y - 13, width:l.l, height:26, rx:13, fill:'#56a0e8', stroke:'#0f2740', 'stroke-width':2}), txt(l.x, l.y + 6, l.n, {'font-size':16, 'font-weight':700, fill:'#0f2740'})])));
  g.append(txt(390, 470, 'β-Untereinheit: 8 Helices (A bis H) umschließen die Häm-Gruppe', {'font-size':16, opacity:h}));
  // Bindungsarten rechts
  const arten = [
    ['hydrophobe Wechselwirkungen', 'unpolare Reste lagern sich innen zusammen', 'u', 'u', ''],
    ['Wasserstoffbrücken', 'zwischen polaren Resten', 'p', 'p', '···'],
    ['Ionenbindungen', 'zwischen sauren und basischen Resten', 's', 'b', '− +'],
    ['Disulfidbrücken', 'kovalent zwischen zwei Cysteinen (nicht in Hb)', 'p', 'p', 'S–S']];
  arten.forEach((a, i) => {
    const kk = teil(t, .6 + i * .08, .7 + i * .08), y = 130 + i * 85;
    g.append(perle(620, y, 14, a[2], null, {opacity:kk})); g.append(perle(668, y, 14, a[3], null, {opacity:kk}));
    g.append(linie(634, y, 654, y, {stroke:'#ffe45c', 'stroke-width':3, 'stroke-dasharray': i === 1 ? '3 3' : i === 0 ? '1 6' : '0', opacity:kk}));
    g.append(txt(644, y - 18, a[4], {'font-size':13, fill:'#ffe45c', opacity:kk}));
    g.append(txt(696, y + 2, a[0], {'text-anchor':'start', 'font-size':17, 'font-weight':700, opacity:kk}));
    g.append(txt(696, y + 22, a[1], {'text-anchor':'start', 'font-size':13, fill:'#cfe0f2', opacity:kk}));
  });
}

/* ---------- Stufe 6: Quartärstruktur ---------- */
function untereinheit(g, x, y, art, name, haem, o2){
  const farbe = art === 'a' ? '#e8838a' : '#5fa8e8';
  g.append(el('path', {d:`M${x - 70},${y} C${x - 75},${y - 60} ${x - 10},${y - 78} ${x + 30},${y - 62} C${x + 80},${y - 45} ${x + 78},${y + 30} ${x + 45},${y + 60} C${x + 10},${y + 85} ${x - 60},${y + 60} ${x - 70},${y}Z`, fill:farbe, stroke:'#0f2740', 'stroke-width':3}));
  g.append(txt(x - 10, y + 40, name, {'font-size':22, 'font-weight':700, fill:'#0f2740'}));
  g.append(el('rect', {x:x - 16, y:y - 26, width:34, height:24, rx:4, fill:'#c0392b', stroke:'#ffe45c', 'stroke-width':2, opacity:haem}));
  if (o2 > 0){ g.append(el('g', {opacity:o2}, [el('circle', {cx:x - 6, cy:y - 40 - (1 - o2) * 60, r:8, fill:'#ff8a80'}), el('circle', {cx:x + 8, cy:y - 40 - (1 - o2) * 60, r:8, fill:'#ff8a80'}), txt(x + 1, y - 56 - (1 - o2) * 60, 'O₂', {'font-size':13})])); }
}
function stufe6(g, t){
  titel(g, 'Quartärstruktur: Hämoglobin aus vier Untereinheiten', 'Zwei α-Ketten (141 Aminosäuren) und zwei β-Ketten (146 Aminosäuren), jede mit einer Häm-Gruppe');
  const k = teil(t, .05, .55), o = teil(t, .65, .9);
  const ziel = [[420, 220, 'a', 'α₁'], [580, 220, 'b', 'β₁'], [420, 370, 'b', 'β₂'], [580, 370, 'a', 'α₂']];
  const start = [[130, 160], [870, 160], [130, 420], [870, 420]];
  ziel.forEach((z, i) => untereinheit(g, lerp(start[i][0], z[0], k), lerp(start[i][1], z[1], k), z[2], z[3], 1, o));
  g.append(el('ellipse', {cx:500, cy:295, rx:200, ry:175, fill:'none', stroke:'#ffe45c', 'stroke-width':3, 'stroke-dasharray':'10 6', opacity:teil(t, .55, .65)}));
  g.append(txt(500, 500, 'Hämoglobin (α₂β₂) bindet bis zu vier Sauerstoffmoleküle, eines an jedem Häm.', {'font-size':17, opacity:teil(t, .85, 1)}));
}

const STUFEN = [
  {name:'Aminosäuren', f:stufe1, text:'Proteine sind aus <strong>Aminosäuren</strong> aufgebaut. Jede Aminosäure hat ein zentrales C-Atom (Cα), an dem eine <strong>Aminogruppe</strong> (–NH₂), eine <strong>Carboxygruppe</strong> (–COOH), ein Wasserstoffatom und ein <strong>Rest</strong> (Seitenkette, R) hängen. Die 20 Aminosäuren unterscheiden sich nur im Rest. Nach ihren Resten teilt man sie ein: <strong>unpolar</strong>, <strong>polar</strong>, <strong>sauer</strong> und <strong>basisch</strong>.'},
  {name:'Peptidbindung', f:stufe2, text:'Die Carboxygruppe der ersten Aminosäure reagiert mit der Aminogruppe der zweiten. Dabei wird ein Molekül <strong>Wasser</strong> abgespalten (<strong>Kondensation</strong>), und es entsteht eine <strong>Peptidbindung</strong> –CO–NH–. Aus zwei Aminosäuren wird ein <strong>Dipeptid</strong>. In der Zelle verknüpft das <strong>Ribosom</strong> die Aminosäuren. Es wirkt dabei als Katalysator.'},
  {name:'Primärstruktur', f:stufe3, text:'Das Ribosom hängt nach der Bauanleitung der <strong>mRNA</strong> eine Aminosäure nach der anderen an. Die Reihenfolge der Aminosäuren heißt <strong>Primärstruktur</strong>. Man schreibt sie vom <strong>N-Terminus</strong> zum <strong>C-Terminus</strong>. Die β-Kette des Hämoglobins hat 146 Aminosäuren. Schon der Austausch einer einzigen Aminosäure kann die Funktion verändern.'},
  {name:'Sekundärstruktur', f:stufe4, text:'Noch während die Kette entsteht, falten sich Abschnitte. <strong>Wasserstoffbrücken</strong> zwischen den C=O- und N–H-Gruppen des Rückgrats bilden regelmäßige Muster: die schraubenförmige <strong>α-Helix</strong> und das <strong>β-Faltblatt</strong> aus nebeneinanderliegenden Strängen. Die Reste ragen dabei nach außen und sind an der Sekundärstruktur nicht beteiligt.'},
  {name:'Tertiärstruktur', f:stufe5, text:'Die ganze Kette faltet sich zu einer bestimmten räumlichen Form, der <strong>Tertiärstruktur</strong>. Sie wird durch Wechselwirkungen zwischen den <strong>Resten</strong> stabilisiert: <strong>hydrophobe Wechselwirkungen</strong>, <strong>Wasserstoffbrücken</strong>, <strong>Ionenbindungen</strong> und kovalente <strong>Disulfidbrücken</strong>. Hilfsproteine (<strong>Chaperone</strong>) verhindern Fehlfaltungen, Enzyme können Disulfidbrücken knüpfen. Jede Kette des Hämoglobins faltet sich aus acht Helices zu einer Tasche, in der die <strong>Häm-Gruppe</strong> mit einem Eisen-Ion sitzt.'},
  {name:'Quartärstruktur', f:stufe6, text:'Manche Proteine bestehen aus mehreren Ketten, den <strong>Untereinheiten</strong>. Ihr Zusammenschluss ist die <strong>Quartärstruktur</strong>. Hämoglobin besteht aus zwei α- und zwei β-Untereinheiten, die durch dieselben Wechselwirkungen wie in der Tertiärstruktur zusammenhalten. Jede Untereinheit trägt ein Häm und kann ein Sauerstoffmolekül binden.'}
];

/* ---------- Ablauf ---------- */
let stufe = 0, t = 0, spielt = false, alles = false;
const DAUER = 7;   // Sekunden pro Stufe
function zeichnen(){
  svg.textContent = '';
  const g = el('g'); svg.append(g);
  g.append(el('rect', {x:0, y:0, width:1000, height:520, fill:'#0f2740'}));
  STUFEN[stufe].f(g, t);
  $('regler').value = Math.round(t * 1000);
}
function stufeSetzen(i, tNeu){
  stufe = Math.max(0, Math.min(STUFEN.length - 1, i)); t = tNeu ?? 0;
  document.querySelectorAll('[data-stufe]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.stufe === stufe)));
  $('erklaerung').innerHTML = `<strong>${stufe + 1}. ${STUFEN[stufe].name}</strong>` + STUFEN[stufe].text;
  $('zurueck').disabled = stufe === 0; $('weiter').disabled = stufe === STUFEN.length - 1;
  zeichnen();
}
function knopf(){ $('spielen').textContent = spielt ? 'Pause' : (t >= 1 ? 'Nochmal' : 'Abspielen'); }
let letzt = 0;
function schleife(jetzt){
  const dt = Math.min(.1, (jetzt - (letzt || jetzt)) / 1000); letzt = jetzt;
  if (spielt){
    t += dt / DAUER;
    if (t >= 1){
      t = 1;
      if (alles && stufe < STUFEN.length - 1){ stufeSetzen(stufe + 1, 0); }
      else { spielt = false; alles = false; knopf(); }
    }
    zeichnen();
  }
  requestAnimationFrame(schleife);
}
document.querySelectorAll('[data-stufe]').forEach(b => b.addEventListener('click', () => { spielt = !reduziert; alles = false; stufeSetzen(+b.dataset.stufe, reduziert ? 1 : 0); knopf(); }));
$('spielen').addEventListener('click', () => { if (t >= 1 && !spielt) t = 0; spielt = !spielt; knopf(); });
$('alles').addEventListener('click', () => { alles = true; spielt = true; stufeSetzen(0, 0); knopf(); });
$('zurueck').addEventListener('click', () => { spielt = !reduziert; alles = false; stufeSetzen(stufe - 1, reduziert ? 1 : 0); knopf(); });
$('weiter').addEventListener('click', () => { spielt = !reduziert; alles = false; stufeSetzen(stufe + 1, reduziert ? 1 : 0); knopf(); });
$('regler').addEventListener('input', e => { spielt = false; t = e.target.value / 1000; knopf(); zeichnen(); });
stufeSetzen(0, reduziert ? 1 : 0);
spielt = !reduziert; knopf();
requestAnimationFrame(schleife);
window.__protein = (s, tt) => { stufeSetzen(s, tt); spielt = false; };
}
