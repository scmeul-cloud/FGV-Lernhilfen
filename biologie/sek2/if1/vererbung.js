/* Gemeinsame Bausteine der Seiten „Vererbung und Chromosomen“ (Biologie Sekundarstufe II)
   Chromosomen mit Bandenmuster, Karyogramm, Meiose. Wird nach bausteine.js geladen.
   Bandendaten: menschliches Referenzgenom GRCh38, 550 Banden, aus ideogram.js (gemeinfrei, CC0).
   Jede Angabe: Typ der Bande und Ende in Millionen Basenpaaren (Mb).
   Typen: n hell, 1 bis 4 zunehmend dunkel, a am Centromer, v variabel, s Stiel der Satelliten. */
const BANDEN = {
  1: 'n7.1 415.9 n27.6 434.3 n39.6 143.7 n46.3 350.2 n55.6 258.5 n60.8 268.5 n69.3 484.4 n87.9 391.5 n94.3 4106.7 n111.2 2115.5 n117.2 2120.4 a123.4 a125.1 v143.2 n147.5 2150.6 n155.1 2156.6 n165.5 4173 n185.8 4198.7 n207.1 1211.3 n214.4 4223.9 n230.5 2234.6 n236.4 3243.5 n249',
  2: 'n4.4 26.9 n12 423.8 n31.8 441.5 n47.5 461 n63.9 268.4 n74.8 483.1 n91.8 a93.9 a96 n102.1 4108.7 n112.2 2118.1 n121.6 2129.1 n131.7 1134.3 n136.1 4147.9 n154 3158.9 n162.9 3168.9 n182.1 3188.5 n191.1 3196.6 n208.2 4214.5 n220.7 4230.1 n234.7 2236.4 n242.2',
  3: '48.1 n16.3 423.8 n26.3 330.8 n32 443.6 n50.6 152.3 n54.4 258.6 n63.8 269.7 n74.1 487.1 a90.9 a94 v98.6 n103.1 4111.6 n113.7 4122.2 n129.5 4139 n143.1 4149.2 n152.3 2155.3 n161 4167.9 n171.2 4183 n188.2 3192.6 n198.3',
  4: 'n11.3 421.3 n27.7 435.8 n41.2 244.6 n48.2 a50 a51.8 n58.5 465.5 n69.4 375.3 n78 486 n87.1 497.9 n100.1 2106.7 n113.2 3119.9 n122.8 4138.5 n140.6 4150.2 n154.6 4169.2 n171 4182.3 n190.2',
  5: 'n9.9 215 n18.4 428.9 n33.8 138.4 n42.5 246.1 a48.8 a51.4 n59.6 467.4 n69.1 274 n77.6 493 n98.9 4110.2 n115.9 3122.1 n127.9 3131.2 n136.9 1140.1 n145.1 3150.4 n153.3 2156.3 n160.5 4169 n173.3 1177.1 n181.5',
  6: 'n7.1 413.4 n15.2 325.2 n27.1 230.5 n36.6 140.5 n46.2 457.2 n58.5 a59.8 a62.7 469.2 n75.2 487.3 n92.5 498.9 n100 4105 n114.2 3117.9 n118.1 4130 n130.9 2134.7 n138.3 4148.5 n152.1 2155.2 n160.6 2164.1 n170.8',
  7: 'n7.2 420.9 n25.5 227.9 n28.8 443.3 n45.4 453.9 n58.1 a60.1 a62.1 n67.5 272.7 n77.9 491.5 n93.3 398.4 n107.8 3115 n117.7 4127.5 n132.9 2138.5 n143.4 3148.2 n159.3',
  8: 'n2.3 36.3 n12.8 419.2 n23.5 227.5 n29 336.7 n43.2 a45.2 a47.2 n51.3 351.7 n54.6 465.1 n72 483.5 n85.9 492.3 n97.9 1100.5 n105.1 4116.7 n126.3 4138.9 n145.1',
  9: 'n9 314.2 n19.9 433.2 n39 240 a43 a45.5 v61.5 n65 476.6 n78.5 487.8 n89.2 191.2 n99.8 4112.1 n114.9 4127.5 n133.1 1134.5 n138.4',
  10: 'n6.6 312.2 n17.3 422.3 n24.3 229.3 n38 a39.8 a41.6 n51.1 459.4 n62.8 468.8 n73.1 275.9 n80.3 486.1 n87.7 495.3 n97.5 2100.1 n104 4110.1 n113.1 3117.3 n125.7 2128.8 n133.8',
  11: 'n2.8 211.7 n13.8 216.9 n22 431 n36.4 443.4 n48.8 351 a53.4 a55.8 463.6 n66.1 168.7 n70.5 275.5 n77.4 485.9 n88.6 493 n97.4 4102.3 n103 4110.6 n112.7 2114.6 n121.3 4130.9 n135.1',
  12: 'n10 312.6 n14.6 419.8 n21.1 426.3 n33.2 a35.5 a37.8 446 n54.5 156.2 n57.7 467.3 n71.1 375.3 n79.9 492.2 n95.8 4108.6 n113.9 4120.3 n125.4 2128.7 n133.3',
  13: 'v4.6 s10.1 v16.5 a17.7 a18.9 n27.2 128.3 n31.6 439.5 n46.7 250.3 n54.7 459 n61.8 472.8 n78.5 494.4 n101.1 4109.6 n114.4',
  14: 'v3.6 s8 v16.1 a17.2 a18.2 n24.1 432.9 n37.4 450.4 n57.6 467.4 n69.8 273.3 n78.8 489.3 n95.8 2100.9 n107',
  15: 'v4.2 s9.7 v17.5 a19 a20.5 n25.5 227.8 n33.4 339.8 n44.5 349.2 n52.6 358.8 n59 163.4 n67.2 172.4 n78 488.5 n93.8 298 n102',
  16: 'n7.8 210.4 n16.7 428.5 n35.3 a36.8 a38.4 v47 n52.6 256 n57.3 466.6 n74.1 484.1 n90.3',
  17: 'n10.8 316.1 n22.7 a25.1 a27.4 n33.5 239.8 n40.2 142.8 n52.1 359.5 n64.6 472.9 n83.3',
  18: 'n2.9 27.2 n15.4 a18.5 a21.5 n27.5 435.1 n39.5 345.9 n50.7 356.2 n63.9 475.4 n80.4',
  19: 'n6.9 112.6 n19.9 v24.2 a26.2 a28.1 v31.9 n38.2 442.9 n50.9 458.6',
  20: 'n5.1 417.9 n25.7 a28.1 a30.4 n39 343.1 n51.2 356.4 n64.4',
  21: 'v3.1 s7 v10.9 a12 a13 n15 430.2 n38.3 241.2 n46.7',
  22: 'v4.3 s9.4 v13.7 a15 a17.4 n25.5 229.2 n31.8 237.2 n40.6 243.8 n50.8',
  X: 'n9.6 417.4 n24.9 429.3 n31.5 437.8 n42.5 347.6 n50.1 154.8 n58.1 a61 a65.4 268.5 n76.8 485.4 n87 499.1 n103.3 2104.5 n109.4 3117.4 n121.8 4129.5 n138.9 4148 n156',
  Y: '40.6 n10.3 a10.4 a10.6 n12.4 217.1 n19.6 223.8 n26.6 v57.2'
};
const CHR = {};
for (const nr in BANDEN){
  let a = 0; const b = BANDEN[nr].split(' ').map(s => { const e = +s.slice(1), r = {typ: s[0], a, b: e}; a = e; return r; });
  CHR[nr] = {baender: b, len: a, cen: b.find(x => x.typ === 'a').b};   // Grenze zwischen kurzem und langem Arm
}

/* ---------- Farben ---------- */
const PAL = {
  giemsa: ['#ece7ef', '#37294a'], mutter: ['#ffc6d2', '#a3284a'], vater: ['#c3dfff', '#1b5296'],
  orange: ['#ffdcb0', '#a9590f'], gruen: ['#d9efb8', '#43691a']
};
const STAERKE = {n: 0.1, 1: 0.3, 2: 0.48, 3: 0.68, 4: 0.9, a: 0.6, v: 0.5, s: 0.22};
const FARBSPEICHER = {};
function bandfarbe(pal, typ){
  const k = pal + typ; if (FARBSPEICHER[k]) return FARBSPEICHER[k];
  const [h, d] = PAL[pal].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), s = STAERKE[typ];
  return FARBSPEICHER[k] = `rgb(${h.map((v, i) => Math.round(lerp(v, d[i], s))).join(',')})`;
}

/* ---------- Chromatide ----------
   Eine Chromatide ist eine Liste von Abschnitten {nr, von, bis, um (umgedreht), pal}. Damit lassen sich
   auch Crossing-over, Deletion, Duplikation, Inversion und Translokation darstellen. */
const ganz = (nr, pal = 'giemsa') => [{nr, von: 0, bis: CHR[nr].len, pal}];
function masse(seg){
  let y = 0, cen = null; const baender = [];
  for (const s of seg){
    const c = CHR[s.nr], l = s.bis - s.von, ort = v => y + (s.um ? s.bis - v : v - s.von);
    for (const b of c.baender){ const a = Math.max(b.a, s.von), e = Math.min(b.b, s.bis); if (e > a){ const p = ort(a), q = ort(e); baender.push({typ: b.typ, a: Math.min(p, q), b: Math.max(p, q), pal: s.pal || 'giemsa'}); } }
    if (cen === null && c.cen >= s.von && c.cen <= s.bis) cen = ort(c.cen);
    y += l;
  }
  return {len: y, cen, baender};
}
/* Zeichnet eine Chromatide, das Centromer (oder die Mitte) liegt bei (0, 0).
   m = Pixel je Mb, w = Breite, mitte(y) = seitliche Lage der Mittellinie */
function chromatide(ctx, seg, m, w, mitte){
  const M = masse(seg), c = M.cen ?? M.len/2, y0 = -c*m, y1 = (M.len - c)*m, r = Math.min(w/2, (y1 - y0)/2), stiel = M.baender.filter(b => b.typ === 's').map(b => [(b.a - c)*m, (b.b - c)*m]);
  const halb = y => { const d = Math.min(y - y0, y1 - y); let h = d < r ? w/2*Math.sqrt(Math.max(0, 1 - ((r - d)/r)**2)) : w/2; if (M.cen !== null) h *= 1 - 0.5*Math.exp(-((y/(w*0.32))**2)); for (const [a, b] of stiel) if (y > a && y < b) h *= 0.6; return h; };
  const pkt = [], n = Math.max(14, Math.ceil((y1 - y0)/1.6)); for (let i = 0; i <= n; i++){ const f = i/n, y = lerp(y0, y1, f); const x = mitte ? mitte(y) : 0, st = mitte ? mitte(y + 1) - x : 0; pkt.push([y, x, halb(y)*Math.min(2.6, Math.hypot(1, st))]); }   // schräge Stücke behalten ihre Dicke
  const pfad = () => { ctx.beginPath(); pkt.forEach(([y, x, h], i) => i ? ctx.lineTo(x - h, y) : ctx.moveTo(x - h, y)); for (let i = n; i >= 0; i--) ctx.lineTo(pkt[i][1] + pkt[i][2], pkt[i][0]); ctx.closePath(); };
  let xl = 1e9, xr = -1e9; for (const [, x] of pkt){ xl = Math.min(xl, x); xr = Math.max(xr, x); }
  ctx.save(); pfad(); ctx.save(); ctx.clip();
  for (const b of M.baender){ ctx.fillStyle = bandfarbe(b.pal, b.typ); ctx.fillRect(xl - w, (b.a - c)*m - 0.4, xr - xl + 2*w, (b.b - b.a)*m + 0.8); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';                       // Glanz und Schatten machen das Chromosom rund
  const strich = (dx, dicke, farbe) => { ctx.strokeStyle = farbe; ctx.lineWidth = dicke; ctx.beginPath(); pkt.forEach(([y, x, h], i) => { const u = x + dx*h; i ? ctx.lineTo(u, y) : ctx.moveTo(u, y); }); ctx.stroke(); };
  strich(0.95, w*0.42, 'rgba(10,8,30,0.2)'); strich(-0.38, w*0.26, 'rgba(255,255,255,0.3)'); strich(-0.42, w*0.1, 'rgba(255,255,255,0.4)');
  ctx.restore(); pfad(); ctx.strokeStyle = seg.some(q => q.pal !== seg[0].pal) ? 'rgba(24,18,48,0.7)' : bandfarbe(seg[0].pal || 'giemsa', 4); ctx.lineWidth = Math.max(0.7, w*0.06); ctx.stroke(); ctx.restore();
}
/* Lage der Schwesterchromatiden: am Centromer eng, an den Armen etwas weiter */
const schwester = (seite, w, bogen = 0) => y => seite*w*(0.56 - 0.2*Math.exp(-((y/(w*0.7))**2))) + bogen*y*y;
/* o: {m, w, rot, eins (nur eine Chromatide), bogen, alpha}; seg oder {l, r} für ungleiche Chromatiden */
function chromosom(ctx, seg, x, y, o){
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); if (o.s) ctx.scale(o.s, o.s); ctx.globalAlpha *= o.alpha ?? 1;
  const b = chromosomBild(seg, o); ctx.drawImage(b, -b.mx, -b.my, b.b, b.h); ctx.restore();
}
const BILDER = new Map();
function chromosomBild(seg, o){
  const k = JSON.stringify([seg, o.m, o.w, o.eins, o.bogen]); let b = BILDER.get(k); if (b) return b;
  const M = masse(seg), c = M.cen ?? M.len/2, rand = o.w*2 + 6 + Math.abs(o.bogen || 0)*(Math.max(c, M.len - c)*o.m)**2, f = 3;
  b = document.createElement('canvas'); b.mx = rand; b.my = c*o.m + 4; b.b = 2*rand; b.h = M.len*o.m + 8; b.width = Math.ceil(b.b*f); b.height = Math.ceil(b.h*f);
  const x = b.getContext('2d'); x.scale(f, f); x.translate(b.mx, b.my); const bg = o.bogen || 0;
  if (o.eins) chromatide(x, seg, o.m, o.w, y => bg*y*y); else { chromatide(x, seg, o.m, o.w, schwester(-1, o.w, bg)); chromatide(x, seg, o.m, o.w, schwester(1, o.w, bg)); }
  if (BILDER.size > 700) BILDER.clear(); BILDER.set(k, b); return b;
}

/* ---------- kleine Helfer ---------- */
const phase = (t, a, b) => glatt((t - a)/(b - a));
function kasten(ctx, x, y, b, h, farbe = 'rgba(8,20,35,0.55)', rand){
  ctx.fillStyle = farbe; ctx.beginPath(); ctx.roundRect(x, y, b, h, 8); ctx.fill(); if (rand){ ctx.strokeStyle = rand; ctx.lineWidth = 2.5; ctx.stroke(); }
}
function umbruch(ctx, t, x, y, b, o = {}){                              // Text mit Zeilenumbruch, liefert die nächste Zeile
  const px = o.px || 15, zh = o.zh || px*1.4; ctx.font = `${o.fett === false ? 400 : 600} ${px}px ${SCHRIFT}`; let z = '';
  for (const w of t.split(' ')){ if (z && ctx.measureText(z + ' ' + w).width > b){ text(ctx, z, x, y, o); y += zh; z = w; ctx.font = `${o.fett === false ? 400 : 600} ${px}px ${SCHRIFT}`; } else z = z ? z + ' ' + w : w; }
  text(ctx, z, x, y, o); return y + zh;
}
function schritte(ctx, x, y, b, liste, an){
  liste.forEach((s, i) => { const z = y + i*34; ctx.fillStyle = i === an ? 'rgba(240,136,62,0.94)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(x, z - 14, b, 29, 5); ctx.fill(); text(ctx, `${i + 1}   ${s}`, x + 12, z + 1, {px: 14.5, farbe: i === an ? '#1b1207' : '#cbd8e6'}); });
}
function pfeil(ctx, x0, y0, x1, y1, farbe = '#dfe8f2', dicke = 3){
  const a = Math.atan2(y1 - y0, x1 - x0), k = 6 + dicke*1.6; linie(ctx, [[x0, y0], [x1 - Math.cos(a)*k*0.7, y1 - Math.sin(a)*k*0.7]], farbe, dicke);
  ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.45)*k*1.5, y1 - Math.sin(a - 0.45)*k*1.5); ctx.lineTo(x1 - Math.cos(a + 0.45)*k*1.5, y1 - Math.sin(a + 0.45)*k*1.5); ctx.closePath(); ctx.fill();
}
/* Punkt der Leinwand unter dem Finger oder der Maus */
function stelle(cv, e){ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*W/r.width, (e.clientY - r.top)*H/r.height]; }
/* Gruppe von Knöpfen, von denen genau einer gewählt ist: data-<name>="wert" */
function auswahl(name, start, beiWahl){
  const alle = [...document.querySelectorAll(`[data-${name}]`)], setzen = w => alle.forEach(b => { const an = b.dataset[name] === w; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  alle.forEach(b => b.addEventListener('click', () => { setzen(b.dataset[name]); beiWahl(b.dataset[name]); })); setzen(start);
}

/* ---------- Karyogramm ---------- */
const PLAETZE = [['1', '2', '3', '4', '5'], ['6', '7', '8', '9', '10', '11', '12'], ['13', '14', '15', '16', '17', '18'], ['19', '20', '21', '22', 'G']];
const GRUPPE = nr => nr === 'X' ? 'C' : nr === 'Y' ? 'G' : +nr <= 3 ? 'A' : +nr <= 5 ? 'B' : +nr <= 12 ? 'C' : +nr <= 15 ? 'D' : +nr <= 18 ? 'E' : +nr <= 20 ? 'F' : 'G';
const KM = 0.58, KW = 9.5;
/* Karyotyp: Platz → Liste von Chromosomen. sex: 'XX', 'XY', 'XXY', 'X' */
function karyotyp(sex){ const k = {}; for (let i = 1; i <= 22; i++) k[i] = [ganz(String(i)), ganz(String(i))]; k.G = [...sex].map(c => ganz(c)); return k; }
const KARTE = {x: 14, y: 14, b: 690, h: 592};
const PLATZ = {};                                       // Mittelpunkte: x, y des Centromers, Grenzen des Felds
{ const cy = [100, 254, 373, 498], ob = [20, 211, 344, 456], un = [210, 343, 455, 602];
  PLAETZE.forEach((z, i) => z.forEach((p, j) => { const b = KARTE.b/z.length; PLATZ[p] = {x: KARTE.x + b*(j + 0.5), y: cy[i], x0: KARTE.x + b*j, x1: KARTE.x + b*(j + 1), y0: ob[i], y1: un[i]}; })); }
const imPlatz = (p, n, i) => [PLATZ[p].x + (i - (n - 1)/2)*30, PLATZ[p].y];
const feldBei = ([x, y]) => Object.keys(PLATZ).find(p => { const f = PLATZ[p]; return x >= f.x0 && x < f.x1 && y >= f.y0 && y < f.y1; });
function karte(ctx, titel){                             // heller Fotoabzug, auf dem die Chromosomen liegen
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; ctx.fillStyle = '#f7f4ee'; ctx.beginPath(); ctx.roundRect(KARTE.x, KARTE.y, KARTE.b, KARTE.h, 6); ctx.fill(); ctx.restore();
  if (titel) text(ctx, titel, KARTE.x + 14, KARTE.y + 18, {px: 15, farbe: '#4a4057'});
}
function platzNamen(ctx, alpha = 1, sex){
  ctx.save(); ctx.globalAlpha = alpha;
  for (const p in PLATZ){ const f = PLATZ[p], y = f.y1 - (f.y1 > 600 ? 28 : 9); linie(ctx, [[f.x - 32, y - 11], [f.x + 32, y - 11]], '#a79fb3', 1.5); text(ctx, p === 'G' ? (sex || 'X/Y') : p, f.x, y, {aus: 'center', px: 14.5, farbe: '#3b3148'}); }
  ctx.restore();
}
function markieren(ctx, p, farbe = Szene.ORANGE, dicke = 3){ const f = PLATZ[p]; ctx.strokeStyle = farbe; ctx.lineWidth = dicke; ctx.beginPath(); ctx.roundRect(Math.max(f.x0 + 3, f.x - 60), f.y0 + 2, Math.min(f.x1 - f.x0 - 6, 120), f.y1 - f.y0 - 4, 8); ctx.stroke(); }

/* ---------- Zellen und Meiose ---------- */
/* Zelle, die sich entlang einer Achse einschnürt: d = Abstand der Pole, ein = 0 … 1 */
function zelle(ctx, cx, cy, r, d, ein, senkrecht){
  ctx.save(); ctx.translate(cx, cy); if (senkrecht) ctx.rotate(Math.PI/2);
  const haut = () => { const g = ctx.createRadialGradient(0, 0, r*0.2, 0, 0, r + d); g.addColorStop(0, 'rgba(150,190,225,0.24)'); g.addColorStop(1, 'rgba(120,170,215,0.1)'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(200,226,248,0.75)'; ctx.lineWidth = 3; ctx.stroke(); };
  if (ein >= 0.995){ for (const s of [-1, 1]){ ctx.beginPath(); ctx.arc(s*d, 0, r, 0, 7); haut(); } ctx.restore(); return; }
  const ob = []; for (let i = 0; i <= 24; i++){ const a = Math.PI - i/24*Math.PI/2; ob.push([-d + Math.cos(a)*r, -Math.sin(a)*r]); }
  if (d > 0.5) for (let i = 1; i <= 30; i++){ const x = lerp(-d, d, i/30); ob.push([x, -r*(1 - ein*Math.cos(Math.PI*x/(2*d))**2)]); }
  for (let i = 1; i <= 24; i++){ const a = Math.PI/2 - i/24*Math.PI/2; ob.push([d + Math.cos(a)*r, -Math.sin(a)*r]); }
  ctx.beginPath(); ob.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); for (let i = ob.length - 1; i >= 0; i--) ctx.lineTo(ob[i][0], -ob[i][1]); ctx.closePath(); haut(); ctx.restore();
}
function spindel(ctx, pol, ziele, alpha){ if (alpha <= 0) return; ctx.save(); ctx.globalAlpha = alpha; for (const z of ziele) linie(ctx, [pol, z], 'rgba(205,236,190,0.75)', 1.6); kugel(ctx, pol[0], pol[1], 6, F_AZ); ctx.restore(); }
/* Meiose von t = 0 (Metaphase I) bis t = 8,5 (vier Keimzellen).
   o: {cx, cy, m, w, paare: [{nr: [links, rechts], pal: [links, rechts]}], fehler: 0, 1 oder 2}
   liefert die vier Keimzellen {x, y, r, chr: [{nr, pal}]} in der Reihenfolge links oben, links unten, rechts oben, rechts unten */
function meiose(ctx, t, o){
  const {cx, cy, m, w} = o, D1 = 152, D2 = 146, R = [232, 150, 126];
  const alle = []; o.paare.forEach((p, i) => [0, 1].forEach(h => { const seite = o.fehler === 1 && i === 0 ? 0 : h; alle.push({i, h, nr: p.nr[h], pal: p.pal[h], z: seite, seg: ganz(p.nr[h], p.pal[h]), len: CHR[p.nr[h]].len*m, cen: CHR[p.nr[h]].cen*m}); }));
  // senkrechte Lage der Paare in der Äquatorialebene
  const hoch = o.paare.map(p => Math.max(...p.nr.map(n => CHR[n].len*m))), summe = hoch.reduce((a, b) => a + b + 22, -22); let yy = -summe/2; const reihe = hoch.map(h => { const y = yy + h/2; yy += h + 22; return y; });
  // Plätze in den beiden Tochterzellen (nebeneinander, liegend) und in den Keimzellen (übereinander)
  for (const z of [0, 1]){ const l = alle.filter(c => c.z === z), b = l.reduce((a, c) => a + c.len + 9, -9); let x = -b/2; l.forEach(c => { c.x2 = x + c.len/2; x += c.len + 9; }); }
  const zellen = [0, 1, 2, 3].map(() => []); alle.forEach(c => [0, 1].forEach(k => { const oben = o.fehler === 2 && c.i === 0 && c.z === 0 ? 0 : k; zellen[c.z*2 + oben].push({c, k}); }));
  const an1 = phase(t, 1.5, 3.9), ein1 = phase(t, 2.5, 4), quer = phase(t, 4, 5.2), an2 = phase(t, 5.5, 7.4), ein2 = phase(t, 6.1, 7.6), ruhe = phase(t, 7.2, 8.5);
  if (t < 4) zelle(ctx, cx, cy, lerp(R[0], R[1], an1), D1*an1, ein1); else for (const s of [-1, 1]) zelle(ctx, cx + s*D1, cy, lerp(R[1], R[2], an2), D2*an2, ein2, true);
  const s1 = Math.min(phase(t, -1, 0), 1 - phase(t, 3.2, 3.9)), s2 = Math.min(phase(t, 4.6, 5.3), 1 - phase(t, 6.9, 7.4));
  const ort = c => { const mitteAbst = 26, q = c.z*2 - 1, h = c.h*2 - 1; const x1 = lerp(h*mitteAbst, q*D1 + (c.z !== c.h ? 34 : 0) + (o.fehler === 1 && c.i === 0 && c.h === 0 ? -34 : 0), an1); const y1 = reihe[c.i] + c.cen - c.len/2; return {x: lerp(cx + x1, cx + q*D1 + c.x2 + (c.cen - c.len/2), quer), y: lerp(cy + y1, cy, quer)}; };
  if (s1 > 0) for (const s of [-1, 1]) spindel(ctx, [cx + s*lerp(205, 285, an1), cy], alle.filter(c => c.z === (s + 1)/2).map(c => { const p = ort(c); return [p.x, p.y]; }), s1);
  if (s2 > 0) for (const z of [0, 1]) for (const k of [0, 1]) spindel(ctx, [cx + (z*2 - 1)*D1, cy + (k*2 - 1)*lerp(120, 250, an2)], zellen[z*2 + k].map(({c, k: kk}) => [ort(c).x, cy + (k*2 - 1)*D2*an2 + (kk*2 - 1)*(1 - an2)*4]), s2);
  if (t < 5.5) for (const c of alle){ const p = ort(c); chromosom(ctx, c.seg, p.x, p.y, {m, w, rot: -quer*Math.PI/2}); }
  else zellen.forEach((l, f) => { const zx = cx + ((f >> 1)*2 - 1)*D1, zy = cy + ((f & 1)*2 - 1)*D2; l.forEach(({c, k}, j) => {
    const p = ort(c), start = cy + (k ? -1 : 1)*-w*0.5, ab = l.length > 1 ? Math.min(44, 130/l.length) : 0, zielY = zy + (j - (l.length - 1)/2)*ab, zielX = zx + (c.cen - c.len/2);
    const versatz = o.fehler === 2 && c.i === 0 && c.z === 0 ? (k*2 - 1)*w*0.6 : 0, yb = lerp(start, zy + versatz, an2);
    chromosom(ctx, c.seg, lerp(p.x, zielX, ruhe), lerp(yb, zielY, ruhe), {m, w, rot: -Math.PI/2, eins: true}); }); });
  return zellen.map((l, f) => ({x: cx + ((f >> 1)*2 - 1)*D1, y: cy + ((f & 1)*2 - 1)*D2, r: R[2], chr: l.map(({c}) => ({nr: c.nr, pal: c.pal}))}));
}
