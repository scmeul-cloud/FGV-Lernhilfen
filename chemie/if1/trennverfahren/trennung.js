/* Stofftrennverfahren
   Eine Bühne im Stil der Erklärvideos (dunkler Hintergrund, Beschriftungsschilder, glänzende Teilchen)
   mit neun Verfahren zum Umschalten. Jede Animation hängt nur von der Zeit t ab, deshalb kann man
   mit dem Zeitregler vor- und zurückspulen. Die Teilchenlupe zeigt das Verfahren auf Teilchenebene. */
{
const $ = id => document.getElementById(id);
const W = 960, H = 540, BODEN = 478;
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a)*t;
const glatt = t => t*t*(3 - 2*t);
const ph = (t, a, b) => glatt(klemm((t - a)/(b - a), 0, 1));
const TAU = Math.PI*2;
function rng(s){ return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const ORANGE = '#f0883e';
const SCHRIFT = '600 16px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
const KLEIN = '600 14px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';

const cv = $('szene'), ctx = cv.getContext('2d');
function groesse(){
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
groesse();

/* ---------- Zustand ---------- */
let akt = 'sedimentieren', t = 0, z = 0, laeuft = false, beschr = true, lupeAn = true, tempoI = 1;
const TEMPI = [0.5, 1, 2];
const variante = {destillieren: 'rotwein', chromatografie: 'filz'};

/* ---------- Zeichenbausteine ---------- */
function rr(x, y, w, h, r){ ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function marke(px, py, tx, ty, text, rechts){
  ctx.save(); ctx.font = SCHRIFT;
  const w = ctx.measureText(text).width + 16, h = 26;
  let bx = rechts ? tx : tx - w;
  bx = klemm(bx, 4, W - w - 4);
  const ax = px < bx ? bx : px > bx + w ? bx + w : px;
  ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ax, ty); ctx.stroke();
  ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(8,20,35,0.92)'; rr(bx, ty - h/2, w, h, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + 8, ty + 0.5);
  ctx.restore();
}
function schild(x, y, text, farbe, rechtsbuendig, font){
  ctx.save(); ctx.font = font || SCHRIFT;
  const w = ctx.measureText(text).width + 16;
  const bx = rechtsbuendig ? x - w : x;
  ctx.fillStyle = 'rgba(8,20,35,0.88)'; rr(bx, y, w, 26, 6); ctx.fill();
  ctx.fillStyle = farbe || '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(text, bx + 8, y + 13.5); ctx.restore();
}
function kugel(x, y, r, f){
  const g = ctx.createRadialGradient(x - r*0.35, y - r*0.4, r*0.1, x, y, r);
  g.addColorStop(0, f[0]); g.addColorStop(0.35, f[1]); g.addColorStop(1, f[2]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const F = {
  wasser: ['#d6efff', '#3fa0ef', '#0d4c9c'],
  salz:   ['#ffffff', '#d3dce6', '#8392a3'],
  rot:    ['#ffd3d6', '#e0303a', '#7a0d16'],
  ethanol:['#fff1d6', '#f5a54a', '#a9511a'],
  tee:    ['#ffe6b0', '#c9862a', '#6e400c'],
  tinte:  ['#d9d2ff', '#5b4bd6', '#241a7a'],
  gelb:   ['#fffbd0', '#f2d02a', '#9c7d06'],
  blau:   ['#d8e6ff', '#2f5fd0', '#0f2a78']
};
function legende(x, y, eintraege){
  ctx.save(); ctx.font = KLEIN; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let yy = y;
  for (const [f, text, form] of eintraege){
    if (form === 'korn'){ ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x + 7, yy, 7, 0, TAU); ctx.fill(); }
    else if (form === 'faser'){ ctx.fillStyle = f; rr(x - 2, yy - 4, 18, 8, 3); ctx.fill(); }
    else kugel(x + 7, yy, 6.5, f);
    ctx.fillStyle = '#e8f0f8'; ctx.fillText(text, x + 22, yy + 1);
    yy += 22;
  }
  ctx.restore();
}
function eigenschaft(text){ schild(14, 14, 'Trennt nach: ' + text, '#ffd27a'); }

/* Lupe: Kreis mit Teilchenansicht, gestrichelte Linien zur Stelle im Bild */
const LUPE = {cx: 795, cy: 200, R: 112};
function lupe(L, px, py, zeichne, hell){
  const a = Math.atan2(py - L.cy, px - L.cx), d = Math.hypot(px - L.cx, py - L.cy), w = Math.acos(Math.min(1, L.R/d));
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(px, py); ctx.lineTo(L.cx + L.R*Math.cos(a + w), L.cy + L.R*Math.sin(a + w));
  ctx.moveTo(px, py); ctx.lineTo(L.cx + L.R*Math.cos(a - w), L.cy + L.R*Math.sin(a - w));
  ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(px, py, 12, 0, TAU); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(L.cx, L.cy, L.R, 0, TAU); ctx.clip();
  ctx.fillStyle = hell || '#0a1a2c'; ctx.fillRect(L.cx - L.R, L.cy - L.R, 2*L.R, 2*L.R);
  zeichne(); ctx.restore();
  ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(L.cx, L.cy, L.R, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(L.cx, L.cy, L.R - 3.5, 0, TAU); ctx.stroke();
  schild(L.cx, L.cy - L.R - 34, 'Teilchenlupe', '#fff', false);
}
/* zufällig verteilte Teilchen, die sich mit der Zeit z leicht bewegen */
function schwarm(seed, n, x0, y0, x1, y1){
  const r = rng(seed), a = [];
  for (let i = 0; i < n; i++) a.push({x: lerp(x0, x1, r()), y: lerp(y0, y1, r()), f1: 0.6 + r()*1.4, f2: 0.6 + r()*1.4, p1: r()*TAU, p2: r()*TAU, q: r(), q2: r()});
  return a;
}
const wx = (p, a) => p.x + a*Math.sin(p.f1*z + p.p1);
const wy = (p, a) => p.y + a*Math.sin(p.f2*z + p.p2);

/* Glasgeräte */
const GLAS = 'rgba(215,232,250,0.85)';
function strich(p, lw, farbe){ ctx.save(); ctx.strokeStyle = farbe || GLAS; ctx.lineWidth = lw || 3; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); ctx.restore(); }
function becherPfade(b){
  const rand = new Path2D();
  rand.moveTo(b.l - 7, b.o - 2); rand.quadraticCurveTo(b.l, b.o, b.l, b.o + 8); rand.lineTo(b.l, b.u - 9);
  rand.quadraticCurveTo(b.l, b.u, b.l + 9, b.u); rand.lineTo(b.r - 9, b.u); rand.quadraticCurveTo(b.r, b.u, b.r, b.u - 9); rand.lineTo(b.r, b.o + 6);
  rand.quadraticCurveTo(b.r, b.o, b.r + 6, b.o - 3);
  const innen = new Path2D();
  innen.moveTo(b.l + 1.5, b.o); innen.lineTo(b.l + 1.5, b.u - 9); innen.quadraticCurveTo(b.l + 1.5, b.u - 1.5, b.l + 9, b.u - 1.5);
  innen.lineTo(b.r - 9, b.u - 1.5); innen.quadraticCurveTo(b.r - 1.5, b.u - 1.5, b.r - 1.5, b.u - 9); innen.lineTo(b.r - 1.5, b.o); innen.closePath();
  return {rand, innen};
}
function becherRand(b, p){
  p = p || becherPfade(b);
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(b.l + 8, b.o + 14, 8, b.u - b.o - 30);
  strich(p.rand, 3);
  ctx.save(); ctx.strokeStyle = 'rgba(215,232,250,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let i = 1; i <= 4; i++){ const y = b.u - (b.u - b.o)*i/5; ctx.moveTo(b.r - 22, y); ctx.lineTo(b.r - 8, y); }
  ctx.stroke(); ctx.restore();
}
function fuellen(pfad, yOben, farbe, oberflaeche = true){
  ctx.save(); ctx.clip(pfad);
  ctx.fillStyle = farbe; ctx.fillRect(0, yOben, W, H - yOben);
  if (oberflaeche){ ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, yOben); ctx.lineTo(W, yOben); ctx.stroke(); }
  ctx.restore();
}
function becher(b, yOben, farbe){ const p = becherPfade(b); if (yOben != null) fuellen(p.innen, yOben, farbe); becherRand(b, p); return p; }
/* Becherglas, um die Ausgusslippe (b.r, b.o) gekippt. lip = Weltposition der Lippe, w = Winkel,
   surfY = Flüssigkeitsoberfläche in Weltkoordinaten (bleibt waagerecht). */
function becherGekippt(b, lip, w, surfY, farbe, innen){
  ctx.save();
  ctx.translate(lip.x, lip.y); ctx.rotate(w); ctx.translate(-b.r, -b.o);
  const p = becherPfade(b);
  ctx.save(); ctx.clip(p.innen);
  if (innen) innen();
  ctx.translate(b.r, b.o); ctx.rotate(-w); ctx.translate(-lip.x, -lip.y);
  ctx.fillStyle = farbe; ctx.fillRect(-200, surfY, W + 400, H + 600);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-200, surfY); ctx.lineTo(W + 200, surfY); ctx.stroke();
  ctx.restore();
  becherRand(b, p);
  ctx.restore();
}
function welt(b, lip, w, px, py){
  const dx = px - b.r, dy = py - b.o, c = Math.cos(w), s = Math.sin(w);
  return {x: lip.x + dx*c - dy*s, y: lip.y + dx*s + dy*c};
}
function strahl(x0, y0, x1, y1, breite, farbe){
  ctx.save(); ctx.strokeStyle = farbe; ctx.lineWidth = breite; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + (x1 - x0)*0.8, y0 + 4, x1, y1); ctx.stroke();
  ctx.restore();
}
function erlenmeyer(x, u, h, bw, hb){
  const top = u - h, hals = u - h*0.6;
  const rand = new Path2D();
  rand.moveTo(x - hb - 4, top - 2); rand.lineTo(x - hb, top + 2); rand.lineTo(x - hb, hals); rand.lineTo(x - bw, u - 8);
  rand.quadraticCurveTo(x - bw, u, x - bw + 8, u); rand.lineTo(x + bw - 8, u); rand.quadraticCurveTo(x + bw, u, x + bw, u - 8);
  rand.lineTo(x + hb, hals); rand.lineTo(x + hb, top + 2); rand.lineTo(x + hb + 4, top - 2);
  const innen = new Path2D();
  innen.moveTo(x - hb + 1.5, top); innen.lineTo(x - hb + 1.5, hals); innen.lineTo(x - bw + 1.5, u - 8); innen.lineTo(x - bw + 6, u - 1.5);
  innen.lineTo(x + bw - 6, u - 1.5); innen.lineTo(x + bw - 1.5, u - 8); innen.lineTo(x + hb - 1.5, hals); innen.lineTo(x + hb - 1.5, top); innen.closePath();
  return {rand, innen, top, hals};
}
/* Trichter mit Filterpapier */
function trichterGeom(x, oy, ow, ky, rohrU){
  const rand = new Path2D();
  rand.moveTo(x - ow - 5, oy - 3); rand.lineTo(x - 6, ky); rand.lineTo(x - 6, rohrU);
  rand.moveTo(x + ow + 5, oy - 3); rand.lineTo(x + 6, ky); rand.lineTo(x + 6, rohrU - 7);
  const filter = new Path2D();
  filter.moveTo(x - ow + 4, oy + 2); filter.lineTo(x, ky - 3); filter.lineTo(x + ow - 4, oy + 2); filter.closePath();
  return {rand, filter, x, oy, ow, ky, rohrU};
}
function filterpapier(T){
  ctx.save();
  ctx.fillStyle = 'rgba(244,241,230,0.22)'; ctx.fill(T.filter);
  ctx.strokeStyle = 'rgba(250,248,238,0.95)'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke(T.filter);
  ctx.strokeStyle = 'rgba(250,248,238,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
  for (const f of [-0.55, -0.2, 0.2, 0.55]){ ctx.moveTo(T.x + f*(T.ow - 4), T.oy + 2); ctx.lineTo(T.x, T.ky - 3); }
  ctx.stroke(); ctx.restore();
}
/* Gasbrenner, Flamme, Dreifuß */
function flamme(x, y, h, decke){
  const fl = 1 + 0.06*Math.sin(z*31) + 0.04*Math.sin(z*47);
  ctx.save();
  if (decke != null){ ctx.beginPath(); ctx.rect(x - 90, decke, 180, y - decke + 2); ctx.clip(); }
  ctx.fillStyle = 'rgba(120,165,255,0.42)';
  ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.quadraticCurveTo(x - 18, y - h*0.55*fl, x, y - h*fl); ctx.quadraticCurveTo(x + 18, y - h*0.55*fl, x + 11, y); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y - h*0.45);
  g.addColorStop(0, 'rgba(70,120,255,0.95)'); g.addColorStop(1, 'rgba(150,200,255,0.9)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x, y - h*0.45*fl); ctx.lineTo(x + 7, y); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (decke != null){
    const gl = ctx.createRadialGradient(x, decke, 2, x, decke, 46);
    gl.addColorStop(0, 'rgba(255,150,70,0.55)'); gl.addColorStop(1, 'rgba(255,150,70,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - 50, decke - 10, 100, 40);
  }
}
function brenner(x, mundY, an, flH, decke){
  Szene.teclu(ctx, {x, mundY, bodenY: BODEN, luft: 0.8, hitze: 0, schlauchBisX: x + 190});
  if (an > 0.02){ ctx.save(); ctx.globalAlpha = an; flamme(x, mundY, flH, decke); ctx.restore(); }
}
function dreifuss(x, top, halb, vorn){
  ctx.save(); ctx.lineCap = 'round';
  if (!vorn){
    ctx.strokeStyle = '#4b535e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 8, top); ctx.lineTo(x + 14, BODEN - 2); ctx.stroke();
  } else {
    ctx.strokeStyle = '#6d7682'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x - halb + 6, top); ctx.lineTo(x - halb - 10, BODEN - 1); ctx.moveTo(x + halb - 6, top); ctx.lineTo(x + halb + 10, BODEN - 1); ctx.stroke();
    ctx.fillStyle = '#7b8490'; ctx.fillRect(x - halb, top - 3, 2*halb, 7);
    // Drahtnetz mit Keramikmitte
    ctx.fillStyle = '#9aa3ad'; ctx.fillRect(x - halb - 14, top - 7, 2*halb + 28, 4);
    ctx.fillStyle = '#e8e2d6'; ctx.fillRect(x - halb*0.55, top - 8, halb*1.1, 5);
  }
  ctx.restore();
}
/* Dampfschwaden */
function dampf(x, y, breite, staerke, seed){
  if (staerke <= 0.01) return;
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < 9; i++){
    const ph0 = r(), xo = (r() - 0.5)*breite, sp = 26 + r()*18;
    const k = (ph0 + z*sp/120) % 1;
    const yy = y - k*120, xx = x + xo + Math.sin(z*1.3 + i)*8*k;
    ctx.fillStyle = `rgba(235,242,250,${0.22*staerke*(1 - k)})`;
    ctx.beginPath(); ctx.arc(xx, yy, 7 + 14*k, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/* ======================================================================
   Die Verfahren
   ====================================================================== */
const V = {};

/* ---------- 1 Sedimentieren ---------- */
{
  const b = {l: 250, r: 450, o: 190, u: 474}, spiegel = 222;
  const r = rng(11), koerner = [];
  for (let i = 0; i < 260; i++){
    const s = 1 + r()**2.2*4.2;
    const y0 = lerp(spiegel + 8, b.u - 10, r());
    const v = 5 + s*s*11;
    koerner.push({s, x: lerp(b.l + 9, b.r - 9, r()), y0, v, ta: (b.u - 6 - y0)/v, ph: r()*TAU,
      farbe: s > 2.7 ? '#d9b46f' : s > 1.7 ? '#a77c47' : '#7e5735'});
  }
  [...koerner].sort((a, c) => a.ta - c.ta).forEach((k, i) => { k.yEnd = b.u - 5 - i/koerner.length*36 + (r() - 0.5)*3; });
  const wasserT = schwarm(21, 34, LUPE.cx - 110, LUPE.cy - 110, LUPE.cx + 110, LUPE.cy + 110);
  const lr = rng(31), gross = [], fein = [];
  for (let i = 0; i < 6; i++) gross.push({x: LUPE.cx + (lr() - 0.5)*170, te: lerp(-2.2, 0.8, i/5) + lr()*0.3, v: 125, rot: lr()*TAU});
  for (let i = 0; i < 26; i++) fein.push({x: LUPE.cx + (lr() - 0.5)*190, te: lerp(-13, -1.6, lr()), v: 19});
  function lage(k){ return Math.min(k.y0 + k.v*t, Math.max(k.yEnd, k.y0)); }
  V.sedimentieren = {
    name: 'Sedimentieren', dauer: 14, eigenschaft: 'Dichte', lupe: true,
    schritte: [[0, 'Sand und Lehm sind im Wasser aufgewirbelt. Die Suspension ist trüb.'],
      [1.5, 'Die großen, schweren Sandkörner sinken schnell zu Boden.'],
      [4, 'Die feinen Lehmteilchen sinken viel langsamer. Von oben her wird das Wasser klar.'],
      [11, 'Am Boden liegt der Bodensatz: unten grober Sand, darüber feiner Lehm. Darüber steht klares Wasser.']],
    zeichne(){
      const p = becherPfade(b);
      fuellen(p.innen, spiegel, 'rgba(110,165,220,0.28)');
      // Trübung: je mehr Körner in einer Schicht noch schweben, desto trüber
      const band = 3, n = Math.ceil((b.u - spiegel)/band), zahl = new Array(n).fill(0);
      for (const k of koerner){ const y = lage(k); if (y < k.yEnd - 1){ const i = Math.floor((y - spiegel)/band); if (i >= 0 && i < n) zahl[i] += k.s < 1.8 ? 1.4 : 0.6; } }
      ctx.save(); ctx.clip(p.innen);
      for (let i = 0; i < n; i++){
        let m = 0, gw = 0; for (let j = -4; j <= 4; j++){ const v = zahl[klemm(i + j, 0, n - 1)], g = 5 - Math.abs(j); m += v*g; gw += g; } m = m/gw*(8/band);
        ctx.fillStyle = `rgba(150,108,62,${Math.min(0.72, m*0.075)})`;
        ctx.fillRect(b.l, spiegel + i*band, b.r - b.l, band + 0.5);
      }
      for (const k of koerner){
        const y = lage(k), x = k.x + (y < k.yEnd - 1 ? Math.sin(z*1.5 + k.ph)*0.8 : 0);
        ctx.fillStyle = k.farbe; ctx.beginPath(); ctx.arc(x, y, k.s, 0, TAU); ctx.fill();
      }
      ctx.restore();
      becherRand(b, p);
      eigenschaft(this.eigenschaft);
      if (lupeAn){
        lupe(LUPE, 350, 330, () => {
          for (const q of wasserT) kugel(wx(q, 3), wy(q, 3), 4, F.wasser);
          for (const k of fein){ const y = LUPE.cy - LUPE.R - 10 + k.v*(t - k.te); if (y < LUPE.cy + LUPE.R + 10){ ctx.fillStyle = '#8a6038'; ctx.beginPath(); ctx.arc(k.x, y, 5.5, 0, TAU); ctx.fill(); } }
          for (const k of gross){ const y = LUPE.cy - LUPE.R - 20 + k.v*(t - k.te); if (y < LUPE.cy + LUPE.R + 20){ ctx.save(); ctx.translate(k.x, y); ctx.rotate(k.rot); ctx.fillStyle = '#d9b46f'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-5, -4, 6, 4, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
        });
        legende(LUPE.cx - 80, LUPE.cy + LUPE.R + 24, [[F.wasser, 'Wasserteilchen'], ['#d9b46f', 'Sandkorn (groß, sinkt schnell)', 'korn'], ['#8a6038', 'Lehmkorn (fein, sinkt langsam)', 'korn']]);
      }
      if (beschr){
        if (t < 3.5) marke(300, 330, 230, 300, 'Suspension: Wasser, Sand, Lehm', false);
        if (t > 9){ marke(320, 250, 230, 220, 'klares Wasser', false); }
        if (t > 3){ marke(300, b.u - 8, 230, 420, 'grober Sand', false); }
        if (t > 10){ marke(380, b.u - 34, 230, 370, 'feiner Lehm', false); marke(420, b.u - 20, 510, 455, 'Bodensatz (Sediment)', true); }
      }
    }
  };
}

/* ---------- 2 Dekantieren ---------- */
{
  const A = {l: 150, r: 300, o: 230, u: 474}, B = {l: 560, r: 720, o: 250, u: 474};
  const r = rng(5), sed = [];
  for (let i = 0; i < 160; i++){ const y = A.u - 4 - r()*32; sed.push({x: lerp(A.l + 4, A.r - 4, r()), y, s: y > A.u - 18 ? 2.6 : 1.5, f: y > A.u - 18 ? '#d9b46f' : '#8a6038'}); }
  function lage(){
    const a = ph(t, 1.5, 4), zur = ph(t, 9.5, 11.5);
    const ziel = {x: 588, y: 185};
    const lip = {x: lerp(lerp(A.r, ziel.x, a), A.r, zur), y: lerp(lerp(A.o, ziel.y, a), A.o, zur)};
    const w = (0.85*a + 0.42*ph(t, 4, 9))*(1 - zur);
    let gap;
    if (t < 9.5) gap = 32*(1 - ph(t, 2.2, 4));
    else gap = lerp(0, (A.u - 44) - A.o, zur);
    return {lip, w, surf: lip.y + gap};
  }
  V.dekantieren = {
    name: 'Dekantieren', dauer: 12.5, eigenschaft: 'Dichte (nach dem Sedimentieren)', lupe: false,
    schritte: [[0, 'Der Bodensatz hat sich abgesetzt, darüber steht klares Wasser.'],
      [1.5, 'Das Becherglas wird langsam angehoben und vorsichtig gekippt.'],
      [4, 'Die klare Flüssigkeit läuft in das zweite Becherglas. Der Bodensatz bleibt im ersten Glas liegen.'],
      [9.5, 'Fertig. Im ersten Glas bleibt der Bodensatz mit einem kleinen Rest Wasser zurück.']],
    zeichne(){
      const L = lage();
      const fB = B.u - 2 - 92*ph(t, 4.2, 9.4);
      becher(B, t > 4.2 ? fB : null, 'rgba(110,165,220,0.3)');
      if (t > 3.9 && t < 9.4){
        const st = Math.min(1, (t - 3.9)*3, (9.4 - t)*3);
        strahl(L.lip.x + 2, L.lip.y + 2, 610, fB, 2 + 5*st, 'rgba(150,200,245,0.55)');
      }
      becherGekippt(A, L.lip, L.w, L.surf, 'rgba(120,175,230,0.4)', () => {
        for (const k of sed){ ctx.fillStyle = k.f; ctx.beginPath(); ctx.arc(k.x, k.y, k.s, 0, TAU); ctx.fill(); }
      });
      eigenschaft(this.eigenschaft);
      if (beschr){
        const s = welt(A, L.lip, L.w, 200, A.u - 16);
        marke(s.x, s.y, s.x - 30, Math.min(510, s.y + 60) > 500 ? 505 : s.y + 60, 'Bodensatz', false);
        if (t < 1.5) marke(200, 300, 120, 160, 'klares Wasser', false);
        if (t > 6) marke(640, fB + 25, 760, 200, 'abgegossene Flüssigkeit', true);
        if (t > 4 && t < 9.4) schild(W - 14, 14, 'Langsam kippen, damit nichts aufgewirbelt wird', '#fff', true);
      }
    }
  };
}

/* ---------- 3 Zentrifugieren ---------- */
{
  const M = {x: 270, y: 300}, OM = 14;
  const omega = tt => OM*(ph(tt, 1, 3) - ph(tt, 10.5, 12.5));
  const winkel = [0];
  for (let i = 1; i <= 1500; i++) winkel.push(winkel[i - 1] + omega(i*0.01)*0.01);
  const phi = tt => { const i = klemm(tt*100, 0, 1500), a = Math.floor(i); return winkel[a] + (winkel[Math.min(1500, a + 1)] - winkel[a])*(i - a); };
  const sep = () => ph(t, 3, 10.5);
  function inhalt(x0, y0, x1, y1, f){ // Röhrchen von innen (x0,y0) nach außen (x1,y1)
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    const pl = 0.55*f, rot = 1 - 0.45*f;
    g.addColorStop(0, f > 0.02 ? 'rgba(240,205,95,0.95)' : '#a51e2a');
    g.addColorStop(Math.max(0.001, pl), f > 0.02 ? 'rgba(240,205,95,0.95)' : '#a51e2a');
    g.addColorStop(Math.min(0.999, pl + 0.02), '#a51e2a');
    g.addColorStop(Math.min(0.999, Math.max(pl + 0.03, rot - 0.02)), '#a51e2a');
    g.addColorStop(Math.min(1, Math.max(pl + 0.04, rot)), '#6e0c16');
    g.addColorStop(1, '#6e0c16');
    return g;
  }
  V.zentrifugieren = {
    name: 'Zentrifugieren', dauer: 14, eigenschaft: 'Dichte', lupe: false,
    schritte: [[0, 'Vier Röhrchen mit Blut stecken in der Zentrifuge. Das Blut sieht einheitlich dunkelrot aus.'],
      [1, 'Der Rotor dreht sich immer schneller, bis zu 3000 Umdrehungen pro Minute.'],
      [3.5, 'Durch die schnelle Drehung werden alle Bestandteile stark nach außen gedrückt. Die Blutzellen haben die größere Dichte und sammeln sich außen.'],
      [10.5, 'Die Zentrifuge bremst ab.'],
      [12.5, 'Im Röhrchen liegen unten die roten Blutzellen, darüber steht das gelbliche Blutplasma.']],
    zeichne(){
      // Gehäuse von oben
      ctx.fillStyle = '#d9dee4'; rr(M.x - 170, M.y - 160, 340, 330, 26); ctx.fill();
      ctx.fillStyle = '#b8c0c9'; rr(M.x - 170, M.y + 130, 340, 40, 0); ctx.fill();
      ctx.fillStyle = '#1c2530'; ctx.beginPath(); ctx.arc(M.x, M.y - 10, 134, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8a95a1'; ctx.lineWidth = 4; ctx.stroke();
      const om = omega(t), a0 = phi(t), f = sep(), cy = M.y - 10;
      // Bewegungsunschärfe bei hoher Drehzahl
      const blur = klemm((om - 4)/8, 0, 1);
      for (let k = 0; k < 4; k++){
        const a = a0 + k*TAU/4, c = Math.cos(a), s = Math.sin(a);
        const x0 = M.x + 40*c, y0 = cy + 40*s, x1 = M.x + 118*c, y1 = cy + 118*s;
        ctx.save(); ctx.translate(M.x, cy); ctx.rotate(a);
        ctx.fillStyle = '#5b6672'; rr(18, -17, 112, 34, 8); ctx.fill();          // Halterung
        ctx.restore();
        ctx.save(); ctx.globalAlpha = 1 - 0.65*blur;
        ctx.translate(M.x, cy); ctx.rotate(a);
        ctx.fillStyle = inhalt(40, 0, 118, 0, f); rr(40, -11, 78, 22, 11); ctx.fill();
        ctx.strokeStyle = 'rgba(230,240,250,0.9)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#e9edf1'; rr(34, -13, 8, 26, 3); ctx.fill();            // Deckel
        ctx.restore();
        if (blur > 0 && om > 2){
          ctx.save(); ctx.globalAlpha = 0.18*blur; ctx.strokeStyle = '#a51e2a'; ctx.lineWidth = 20;
          ctx.beginPath(); ctx.arc(M.x, cy, 80, a - 0.9, a); ctx.stroke(); ctx.restore();
        }
      }
      ctx.fillStyle = '#c5ccd4'; ctx.beginPath(); ctx.arc(M.x, cy, 24, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7f8995'; ctx.beginPath(); ctx.arc(M.x, cy, 8, 0, TAU); ctx.fill();
      if (blur > 0.2){
        ctx.save(); ctx.globalAlpha = 0.2*blur; ctx.strokeStyle = '#ccd6e0'; ctx.lineWidth = 78;
        ctx.beginPath(); ctx.arc(M.x, cy, 80, 0, TAU); ctx.stroke(); ctx.restore();
      }
      // Anzeige
      const upm = Math.round(3000*om/OM/100)*100;
      ctx.fillStyle = '#0d1a12'; rr(M.x - 70, M.y + 136, 140, 28, 5); ctx.fill();
      ctx.fillStyle = '#69f08f'; ctx.font = '700 17px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(upm + ' U/min', M.x, M.y + 151);
      // Pfeile nach außen
      if (om > OM*0.5 && beschr){
        ctx.save(); ctx.strokeStyle = ORANGE; ctx.fillStyle = ORANGE; ctx.lineWidth = 3;
        for (let k = 0; k < 4; k++){
          const a = k*TAU/4 + TAU/8, c = Math.cos(a), s = Math.sin(a);
          const x0 = M.x + 100*c, y0 = cy + 100*s, x1 = M.x + 150*c, y1 = cy + 150*s;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x1 + 8*c, y1 + 8*s); ctx.lineTo(x1 - 6*s, y1 + 6*c); ctx.lineTo(x1 + 6*s, y1 - 6*c); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        schild(M.x - 70, 52, 'nach außen gedrückt', ORANGE);
      }
      // großes Röhrchen in Seitenansicht
      const RX = 690, RO = 130, RU = 440;
      ctx.fillStyle = inhalt(RX, RO + 40, RX, RU, f); rr(RX - 24, RO + 40, 48, RU - RO - 40, [0, 0, 24, 24]); ctx.fill();
      ctx.strokeStyle = 'rgba(230,240,250,0.9)'; ctx.lineWidth = 3; rr(RX - 26, RO, 52, RU - RO + 2, [0, 0, 26, 26]); ctx.stroke();
      ctx.fillStyle = '#e9edf1'; rr(RX - 30, RO - 18, 60, 26, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(RX - 18, RO + 44, 7, RU - RO - 70);
      schild(RX, RO - 58, 'Röhrchen von der Seite', '#fff', false);
      eigenschaft(this.eigenschaft);
      if (beschr){
        if (f < 0.1) marke(RX + 20, 300, RX + 60, 300, 'Blutprobe', true);
        if (f > 0.5){ marke(RX + 18, RO + 40 + (RU - RO - 40)*0.25, RX + 60, 230, 'Blutplasma', true); marke(RX + 18, RU - 40, RX + 60, 400, 'Blutzellen', true); }
        marke(M.x + 60, cy + 60, M.x + 200, 470, 'Rotor mit Röhrchen', true);
      }
    }
  };
}

/* ---------- 4 Filtrieren und 5 Adsorbieren (gemeinsame Filtrieranlage) ---------- */
const PB = {l: 130, r: 240, o: 296, u: 474};
const TR = trichterGeom(470, 170, 80, 268, 352);
const EK = {x: 470, u: 474, h: 190, bw: 86, hb: 20};
function filterAnlage(tt, o){
  // tt: Zeit relativ zum Beginn des Gießens (0 = Beginn)
  const a = ph(tt, 0, 2), zur = ph(tt, 6.5, 8.5);
  const ziel = {x: 404, y: 162};
  const lip = {x: lerp(lerp(PB.r, ziel.x, a), PB.r, zur), y: lerp(lerp(PB.o, ziel.y, a), PB.o, zur)};
  const w = (1.0*a + 0.4*ph(tt, 2, 6.5))*(1 - zur);
  const gap = tt < 6.5 ? 40*(1 - ph(tt, 0.6, 2)) : lerp(0, PB.u - PB.o - 2, zur);
  const fuell = ph(tt, 1.8, 4.5) - ph(tt, 6, 12.5);
  const rueckH = o.rueckMax*ph(tt, 2, 10);
  const rueckY = TR.ky - 4 - rueckH;
  const spiegel = lerp(rueckY, TR.oy + 34, fuell);
  const tropfAn = tt > 2.4 && tt < 13;
  const E = erlenmeyer(EK.x, EK.u, EK.h, EK.bw, EK.hb);
  const filtratY = EK.u - 2 - o.filtratMax*ph(tt, 2.6, 13);
  // Erlenmeyerkolben mit Filtrat
  if (tt > 2.6) fuellen(E.innen, filtratY, o.filtrat);
  // Tropfen
  if (tropfAn){
    const per = 0.32, k = ((tt - 2.4) % per)/per;
    const y = TR.rohrU + 4 + k*k*(filtratY - TR.rohrU - 4);
    ctx.fillStyle = o.tropfen; ctx.beginPath(); ctx.ellipse(TR.x, y, 3.2, 4.2, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(TR.x, TR.rohrU + 2, 3, 3*Math.min(1, k*2), 0, 0, TAU); ctx.fill();
  }
  strich(E.rand, 3);
  // Trichterinhalt
  ctx.save(); ctx.clip(TR.filter);
  if (rueckH > 0.5){
    ctx.fillStyle = o.rueck; ctx.fillRect(TR.x - TR.ow, rueckY, 2*TR.ow, TR.ky - rueckY + 4);
    const r = rng(77); ctx.fillStyle = o.rueckPunkte;
    for (let i = 0; i < 70; i++){ const x = TR.x + (r() - 0.5)*80, y = TR.ky - r()*rueckH; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.fill(); }
  }
  if (fuell > 0.01){ ctx.fillStyle = o.susp; ctx.fillRect(TR.x - TR.ow, spiegel, 2*TR.ow, rueckY - spiegel + 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(TR.x - TR.ow, spiegel); ctx.lineTo(TR.x + TR.ow, spiegel); ctx.stroke(); }
  ctx.restore();
  filterpapier(TR);
  strich(TR.rand, 3);
  // Strahl
  if (tt > 1.6 && tt < 6.4){
    const st = Math.min(1, (tt - 1.6)*3, (6.4 - tt)*3);
    strahl(lip.x + 2, lip.y + 2, 432, fuell > 0.05 ? spiegel : TR.ky - 20, 2 + 5*st, o.strahl);
  }
  becherGekippt(PB, lip, w, lip.y + gap, o.becher, o.becherInnen);
  return {E, spiegel, rueckY, rueckH, filtratY, fuell, lip, w};
}
function filterMarken(S, o){
  if (!beschr) return;
  marke(TR.x + 52, TR.oy + 30, 640, 110, 'Filterpapier', true);
  marke(TR.x + 6, TR.ky + 40, 590, 292, 'Trichter', true);
  if (S.rueckH > 6) marke(TR.x - 8, S.rueckY + S.rueckH*0.5, 405, 330, o.rueckName, false);
  if (S.filtratY < EK.u - 14) marke(TR.x + 30, S.filtratY + 10, 640, 430, o.filtratName, true);
}
{
  const wasserL = [], koerner = [];
  const r = rng(41), poren = [-84, -50, -16, 18, 52, 86].map(d => LUPE.cx + d);
  for (let i = 0; i < 42; i++){ const k = Math.floor(r()*poren.length); wasserL.push({pore: poren[k], dx: (r() - 0.5)*30, y0: r()*260, v: 38 + r()*14, ph: r()*TAU}); }
  const reihen = [];
  for (let i = 0; i < 16; i++){
    const row = Math.floor(i/5), col = i % 5;
    koerner.push({x: LUPE.cx - 76 + col*38 + (row % 2)*18 + (r() - 0.5)*6, ruhe: LUPE.cy - 22 - row*24 - r()*4, rad: 10 + r()*5, te: 4 + i*0.5, rot: r()*TAU, f: r() < 0.5 ? '#d9b46f' : '#8a6038'});
  }
  const O = {susp: 'rgba(150,108,62,0.75)', rueck: '#8a6038', rueckPunkte: '#d9b46f', filtrat: 'rgba(120,175,230,0.32)', tropfen: 'rgba(170,210,250,0.85)', strahl: 'rgba(150,108,62,0.8)', becher: 'rgba(150,108,62,0.72)', rueckMax: 30, filtratMax: 62, rueckName: 'Rückstand', filtratName: 'Filtrat'};
  V.filtrieren = {
    name: 'Filtrieren', dauer: 16, eigenschaft: 'Teilchengröße', lupe: true,
    schritte: [[0, 'Im Becherglas ist trübes Wasser mit Sand und Lehm, also eine Suspension.'],
      [2, 'Die Suspension wird vorsichtig in den Trichter mit dem gefalteten Filterpapier gegossen.'],
      [4.5, 'Das Wasser läuft durch die Poren des Filterpapiers und tropft klar in den Erlenmeyerkolben. Das ist das Filtrat.'],
      [9, 'Sand und Lehm sind zu groß für die Poren. Sie bleiben als Rückstand im Filter.'],
      [14.5, 'Fertig: Im Filter liegt der Rückstand, im Kolben das klare Filtrat.']],
    zeichne(){
      const S = filterAnlage(t - 2, O);
      eigenschaft(this.eigenschaft);
      if (lupeAn){
        lupe(LUPE, TR.x - 40, TR.oy + 40, () => {
          const bandO = LUPE.cy - 10, bandU = LUPE.cy + 10;
          const fl = klemm(t - 4, 0, 11);
          for (const q of wasserL){
            const y = LUPE.cy - LUPE.R + ((q.y0 + q.v*fl) % 260) - 20;
            const nah = Math.min(1, Math.abs(y - LUPE.cy)/45);
            kugel(q.pore + q.dx*nah + Math.sin(z*2 + q.ph)*1.2*nah, y, 4.2, F.wasser);
          }
          ctx.fillStyle = '#ece6d2';
          let x = LUPE.cx - LUPE.R;
          for (const p of poren){ rr(x, bandO, p - 7 - x, bandU - bandO, 6); ctx.fill(); x = p + 7; }
          rr(x, bandO, LUPE.cx + LUPE.R - x, bandU - bandO, 6); ctx.fill();
          ctx.fillStyle = 'rgba(180,170,140,0.6)';
          for (let i = 0; i < 14; i++){ ctx.fillRect(LUPE.cx - LUPE.R + i*17, bandO + 4 + (i % 3)*4, 12, 1.5); }
          for (const k of koerner){
            const y = Math.min(LUPE.cy - LUPE.R - 20 + 95*(t - k.te), k.ruhe);
            if (t < k.te) continue;
            ctx.save(); ctx.translate(k.x, y); ctx.rotate(k.rot); ctx.fillStyle = k.f;
            ctx.beginPath(); ctx.ellipse(0, 0, k.rad, k.rad*0.8, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(-3, -3, k.rad*0.35, k.rad*0.25, 0, 0, TAU); ctx.fill(); ctx.restore();
          }
        });
        legende(LUPE.cx - 80, LUPE.cy + LUPE.R + 24, [[F.wasser, 'Wasserteilchen (passen durch)'], ['#d9b46f', 'Sand- und Lehmkörner', 'korn'], ['#ece6d2', 'Papierfasern mit Poren', 'faser']]);
      }
      if (beschr && t < 2.5) marke(185, 400, 60, 240, 'Suspension', true);
      filterMarken(S, O);
    }
  };
}
{
  const r = rng(52), punkte = [];
  for (let i = 0; i < 90; i++) punkte.push({x: lerp(PB.l + 6, PB.r - 6, r()), y: lerp(PB.o + 54, PB.u - 6, r()), f1: 0.5 + r(), p1: r()*TAU, y0: PB.o - 40 - r()*60});
  // Aktivkohlekorn in der Lupe: unregelmäßige Form mit Poren
  const korn = [], nk = 22;
  for (let i = 0; i < nk; i++){ const a = i/nk*TAU; korn.push([Math.cos(a)*(58 + r()*16), Math.sin(a)*(46 + r()*14)]); }
  const plaetze = [];
  for (let i = 0; i < 24; i++){ const k = korn[Math.floor(i*nk/24)], k2 = korn[(Math.floor(i*nk/24) + 1) % nk]; const m = 0.5; plaetze.push([(k[0] + k2[0])*m*1.09, (k[1] + k2[1])*m*1.12]); }
  const farb = schwarm(61, 24, LUPE.cx - 100, LUPE.cy - 100, LUPE.cx + 100, LUPE.cy + 100).map((p, i) => ({...p, ta: 3 + r()*4.2, platz: plaetze[i]}));
  const wasserA = schwarm(62, 26, LUPE.cx - 105, LUPE.cy - 105, LUPE.cx + 105, LUPE.cy + 105);
  const O = {susp: 'rgba(30,30,34,0.85)', rueck: '#141416', rueckPunkte: '#3a3a40', filtrat: 'rgba(170,200,230,0.22)', tropfen: 'rgba(190,215,245,0.8)', strahl: 'rgba(30,30,34,0.85)', becher: 'rgba(30,30,34,0.85)', rueckMax: 22, filtratMax: 62, rueckName: 'Rückstand: Aktivkohle mit Farbstoff', filtratName: 'Filtrat: farblos'};
  V.adsorbieren = {
    name: 'Adsorbieren', dauer: 20, eigenschaft: 'Haften an einer Oberfläche', lupe: true,
    schritte: [[0, 'Das Wasser ist mit roter Tinte gefärbt. Der Farbstoff ist gelöst und lässt sich nicht einfach abfiltrieren.'],
      [1.2, 'Ein Spatel Aktivkohle wird zugegeben.'],
      [2.5, 'Beim Umrühren stoßen die Farbstoffteilchen an die riesige Oberfläche der Aktivkohle und bleiben dort haften.'],
      [7, 'Die schwarze Mischung wird filtriert.'],
      [10, 'Die Aktivkohle mit dem anhaftenden Farbstoff bleibt als Rückstand im Filter. Das Filtrat läuft farblos durch.']],
    zeichne(){
      const rot = 1 - ph(t, 2.5, 6.5), kohle = ph(t, 1.5, 3);
      const misch = `rgba(${Math.round(lerp(30, 200, rot))},${Math.round(lerp(30, 30, rot))},${Math.round(lerp(34, 50, rot))},${lerp(0.75, 0.85, kohle)})`;
      O.becher = t < 1.5 ? 'rgba(200,30,50,0.75)' : misch;
      O.becherInnen = () => {
        if (kohle > 0 && t < 7.5){
          ctx.fillStyle = '#111';
          for (const p of punkte){
            const y = t < 2.6 ? Math.min(p.y, lerp(p.y0, p.y, ph(t, 1.3, 2.6))) : p.y + Math.sin(z*p.f1 + p.p1)*4;
            ctx.beginPath(); ctx.arc(p.x + Math.sin(z*1.3 + p.p1)*3, y, 1.8, 0, TAU); ctx.fill();
          }
        }
      };
      const S = filterAnlage(t - 7, O);
      // Spatel
      if (t > 0.8 && t < 2.8){
        const k = ph(t, 0.8, 1.4)*(1 - ph(t, 2.2, 2.8)), kipp = ph(t, 1.3, 1.8);
        ctx.save(); ctx.globalAlpha = k; ctx.translate(175, 200); ctx.rotate(-0.15 + 0.6*kipp);
        ctx.fillStyle = '#c8d0d8'; ctx.fillRect(-90, -3, 100, 6);
        ctx.fillStyle = '#b5bec8'; rr(0, -7, 34, 14, 6); ctx.fill();
        if (kipp < 0.9){ ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(17, -7, 13, 5*(1 - kipp), 0, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      // Glasstab beim Umrühren
      if (t > 2.6 && t < 6.8){
        const k = ph(t, 2.6, 3)*(1 - ph(t, 6.4, 6.8)), x = 175 + Math.sin(z*5)*35;
        ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = 'rgba(220,235,250,0.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - 10, 160); ctx.lineTo(x + 6, PB.u - 14); ctx.stroke(); ctx.restore();
      }
      eigenschaft(this.eigenschaft);
      if (lupeAn){
        lupe(LUPE, t > 7 ? TR.x - 16 : 185, t > 7 ? TR.oy + 50 : 420, () => {
          const kx = LUPE.cx, ky = LUPE.cy + lerp(-200, 0, kohle);
          for (const q of wasserA) kugel(wx(q, 5), wy(q, 5), 4, F.wasser);
          if (kohle > 0){
            ctx.save(); ctx.translate(kx, ky);
            ctx.fillStyle = '#202024'; ctx.beginPath(); korn.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#3c3c44'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#08080a';
            for (const [x, y, rx] of [[-20, -10, 9], [14, 8, 7], [-6, 22, 6], [26, -18, 6], [-34, 14, 5], [4, -26, 5]]){ ctx.beginPath(); ctx.ellipse(x, y, rx, rx*0.6, 0.5, 0, TAU); ctx.fill(); }
            ctx.restore();
          }
          for (const q of farb){
            let x = wx(q, 6), y = wy(q, 6);
            if (t > q.ta && kohle > 0.9){ const k = ph(t, q.ta, q.ta + 0.7); x = lerp(x, kx + q.platz[0] + Math.sin(z*3 + q.p1)*0.8, k); y = lerp(y, ky + q.platz[1] + Math.sin(z*3 + q.p2)*0.8, k); }
            kugel(x, y, 5, F.rot);
          }
        });
        legende(LUPE.cx - 80, LUPE.cy + LUPE.R + 24, [[F.wasser, 'Wasserteilchen'], [F.rot, 'Farbstoffteilchen (rote Tinte)'], ['#202024', 'Aktivkohlekorn mit Poren', 'korn']]);
      }
      if (beschr){
        if (t < 1.2) marke(185, 400, 60, 230, 'Wasser mit roter Tinte', true);
        if (t > 1.2 && t < 7) marke(150, 450, 60, 230, 'Aktivkohle', true);
        if (t > 2.8 && t < 6.6) marke(175 + Math.sin(z*5)*35 - 4, 250, 60, 180, 'Glasstab', true);
      }
      if (t > 7) filterMarken(S, O);
    }
  };
}

/* ---------- 6 Extrahieren ---------- */
{
  const b = {l: 250, r: 440, o: 190, u: 474}, spiegel = 228;
  const r = rng(71), blatt = [];
  for (let i = 0; i < 40; i++) blatt.push([r()*56 - 28, r()*62 - 26, 1.5 + r()*2.2, r() < 0.5 ? '#4f3a1a' : '#3c4a1d']);
  const fahnen = [];
  for (let i = 0; i < 7; i++) fahnen.push({dx: (r() - 0.5)*50, amp: 6 + r()*12, f: 0.5 + r(), ph: r()*TAU, len: 80 + r()*110});
  // Lupe: Blattstück links, Wasser rechts
  const L = LUPE;
  const stoff = [];
  for (let i = 0; i < 26; i++) stoff.push({x: L.cx - 95 + r()*70, y: L.cy - 85 + r()*170, tl: 2.2 + r()*8.5, zx: L.cx - 10 + r()*110, zy: L.cy - 95 + r()*190, f1: 0.6 + r(), f2: 0.6 + r(), p1: r()*TAU, p2: r()*TAU});
  const wasserE = schwarm(72, 22, L.cx - 15, L.cy - 105, L.cx + 110, L.cy + 105);
  V.extrahieren = {
    name: 'Extrahieren', dauer: 14, eigenschaft: 'Löslichkeit', lupe: true,
    schritte: [[0, 'Ein Teebeutel wird in heißes Wasser gehängt.'],
      [2, 'Das heiße Wasser dringt in die Teeblätter ein und löst die Farb- und Aromastoffe heraus.'],
      [6, 'Die gelösten Stoffe verteilen sich im Wasser, der Tee wird immer dunkler.'],
      [11.5, 'Der Extrakt ist fertig. Die ausgelaugten Teeblätter bleiben als Rückstand im Beutel.']],
    zeichne(){
      const e = ph(t, 2, 12.5);
      const p = becherPfade(b);
      fuellen(p.innen, spiegel, 'rgba(110,165,220,0.25)');
      ctx.save(); ctx.clip(p.innen);
      ctx.fillStyle = `rgba(165,88,22,${0.62*e})`; ctx.fillRect(b.l, spiegel, b.r - b.l, b.u - spiegel);
      const by = lerp(110, 300, ph(t, 0, 2));
      // Teefahnen sinken aus dem Beutel
      if (t > 1.8){
        const st = ph(t, 1.8, 3)*(1 - ph(t, 9, 13));
        for (const f of fahnen){
          const len = f.len*ph(t, 1.8, 6);
          ctx.strokeStyle = `rgba(150,75,15,${0.35*st})`; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath();
          for (let k = 0; k <= 12; k++){ const yy = by + 40 + len*k/12, xx = 345 + f.dx + Math.sin(f.f*z*0.6 + f.ph + k*0.5)*f.amp*k/12; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
          ctx.stroke();
        }
      }
      ctx.restore();
      // Faden und Etikett
      ctx.strokeStyle = '#eee'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(345, by - 38); ctx.lineTo(320, b.o - 26); ctx.lineTo(b.l - 4, b.o - 6); ctx.lineTo(b.l - 14, b.o + 30); ctx.stroke();
      ctx.fillStyle = '#e9c548'; rr(b.l - 34, b.o + 30, 40, 26, 3); ctx.fill();
      // Teebeutel
      ctx.save(); ctx.translate(345, by);
      ctx.fillStyle = 'rgba(240,230,205,0.92)'; rr(-36, -40, 72, 86, 6); ctx.fill();
      for (const [x, y, s, f] of blatt){ ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y + 6, s, 0, TAU); ctx.fill(); }
      ctx.restore();
      becherRand(b, p);
      dampf(345, spiegel - 8, 140, 1, 9);
      eigenschaft(this.eigenschaft);
      if (lupeAn){
        lupe(L, 330, by + 20, () => {
          ctx.fillStyle = '#334a1e';
          ctx.beginPath(); ctx.moveTo(L.cx - L.R, L.cy - L.R); ctx.lineTo(L.cx - 32, L.cy - L.R);
          for (let k = 0; k <= 10; k++) ctx.lineTo(L.cx - 32 + Math.sin(k*1.7)*7, L.cy - L.R + k*2*L.R/10);
          ctx.lineTo(L.cx - L.R, L.cy + L.R); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(140,180,90,0.35)'; ctx.lineWidth = 2;
          for (let k = 0; k < 6; k++){ ctx.beginPath(); ctx.moveTo(L.cx - L.R, L.cy - 90 + k*36); ctx.bezierCurveTo(L.cx - 90, L.cy - 70 + k*36, L.cx - 70, L.cy - 100 + k*36, L.cx - 40, L.cy - 82 + k*36); ctx.stroke(); }
          for (const q of wasserE) kugel(wx(q, 4), wy(q, 4), 4, F.wasser);
          for (const s of stoff){
            const k = ph(t, s.tl, s.tl + 1.4);
            const x = lerp(s.x + Math.sin(z*2 + s.p1)*1, s.zx + 5*Math.sin(s.f1*z + s.p1), k);
            const y = lerp(s.y + Math.sin(z*2 + s.p2)*1, s.zy + 5*Math.sin(s.f2*z + s.p2), k);
            kugel(x, y, 4.6, F.tee);
          }
        });
        legende(L.cx - 80, L.cy + L.R + 24, [[F.wasser, 'Wasserteilchen'], [F.tee, 'Farb- und Aromastoffteilchen'], ['#334a1e', 'Teeblatt', 'korn']]);
      }
      if (beschr){
        marke(b.l + 20, 260, 200, 150, t < 7 ? 'heißes Wasser (Extraktionsmittel)' : 'Tee (Extrakt)', false);
        if (t < 9) marke(370, by + 20, 520, 470, 'Teebeutel mit Teeblättern', true);
        else marke(370, by + 20, 520, 470, 'Teeblätter bleiben zurück (Rückstand)', true);
      }
    }
  };
}

/* ---------- 7 Eindampfen ---------- */
{
  const X = 330, RIM = 252, RX = 100, TIEF = 48, NETZ = 304;
  const tiefe = () => 8 + 40*ph(t, 2, 13.5);
  const rxBei = d => RX*Math.sqrt(Math.max(0, 1 - (d/(TIEF + 4))**2));
  const r = rng(81), kristalle = [];
  for (let i = 0; i < 90; i++){ const d = 10 + r()*36; kristalle.push({d, a: Math.PI + r()*Math.PI, s: 2 + r()*2.5, rot: r()*TAU}); }
  for (let i = 0; i < 70; i++) kristalle.push({d: 47, a: r()*TAU, rr: Math.sqrt(r()), s: 2 + r()*2.5, rot: r()*TAU, boden: true});
  const L = LUPE;
  const wasserD = [], salzD = [];
  const r2 = rng(82);
  for (let i = 0; i < 48; i++) wasserD.push({x: L.cx - 100 + r2()*200, y: r2(), tl: 2 + r2()*11.3, f1: 0.6 + r2(), f2: 0.6 + r2(), p1: r2()*TAU, p2: r2()*TAU, vx: (r2() - 0.5)*40});
  for (let i = 0; i < 16; i++) salzD.push({x: L.cx - 90 + r2()*180, y: r2(), tc: 7 + r2()*6.5, gx: L.cx - 42 + (i % 4)*28, gy: L.cy + 92 - Math.floor(i/4)*22, f1: 0.6 + r2(), f2: 0.6 + r2(), p1: r2()*TAU, p2: r2()*TAU});
  function schale(){
    // Schale aus Porzellan, leicht von oben gesehen
    ctx.fillStyle = '#f1eee7';
    ctx.beginPath(); ctx.ellipse(X, RIM, RX, 14, 0, 0, Math.PI); ctx.ellipse(X, RIM, RX, TIEF + 4, 0, Math.PI, 0, true); ctx.fill();
    ctx.fillStyle = '#c9c4ba'; ctx.beginPath(); ctx.ellipse(X, RIM, RX - 4, 12, 0, 0, TAU); ctx.fill();
  }
  V.eindampfen = {
    name: 'Eindampfen', dauer: 16, eigenschaft: 'Siedetemperatur', lupe: true,
    schritte: [[0, 'In der Abdampfschale ist Salzwasser, eine klare Lösung.'],
      [1.5, 'Die Lösung wird erhitzt und siedet. Das Wasser verdampft und entweicht als Wasserdampf.'],
      [6, 'Je weniger Wasser übrig ist, desto weniger Salz kann gelöst bleiben. Am Rand bilden sich weiße Salzkristalle.'],
      [13.5, 'Das ganze Wasser ist verdampft. Zurück bleibt festes, weißes Salz.']],
    zeichne(){
      const an = ph(t, 0.3, 1) * (1 - ph(t, 14, 15));
      dreifuss(X, NETZ + 4, 70, false);
      brenner(X, 372, an, 70, NETZ);
      dreifuss(X, NETZ + 4, 70, true);
      schale();
      const d = tiefe(), kochen = ph(t, 1.5, 2.5)*(1 - ph(t, 13, 14));
      // Innenwand und Kristalle an der Wand
      ctx.save(); ctx.beginPath(); ctx.ellipse(X, RIM, RX - 4, 12, 0, 0, TAU); ctx.clip();
      const g = ctx.createLinearGradient(0, RIM - 12, 0, RIM + 12); g.addColorStop(0, '#b9b3a8'); g.addColorStop(1, '#ece8df');
      ctx.fillStyle = g; ctx.fillRect(X - RX, RIM - 14, 2*RX, 28);
      ctx.restore();
      // Flüssigkeit als Ellipse im Inneren (perspektivisch nach unten versetzt)
      const sy = RIM + d*0.28, srx = rxBei(d), sry = srx*0.12;
      ctx.save(); ctx.beginPath(); ctx.ellipse(X, RIM, RX - 4, 12, 0, 0, TAU); ctx.clip();
      for (const k of kristalle){
        if (k.boden){ if (t < 13) continue; const al = ph(t, 13, 14.5); const rx = rxBei(46)*k.rr; ctx.globalAlpha = al; kr(X + Math.cos(k.a)*rx, RIM + 46*0.28 + Math.sin(k.a)*rx*0.12, k.s, k.rot); ctx.globalAlpha = 1; continue; }
        if (t < 5.5 || d < k.d + 2) continue;
        const rx = rxBei(k.d); kr(X + Math.cos(k.a)*rx, RIM + k.d*0.28 + Math.sin(k.a)*rx*0.12, k.s, k.rot);
      }
      if (d < 46){
        ctx.fillStyle = 'rgba(150,200,240,0.55)'; ctx.beginPath(); ctx.ellipse(X, sy, srx, sry + 1, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
        if (kochen > 0){ const rb = rng(Math.floor(z*8)); ctx.fillStyle = `rgba(255,255,255,${0.7*kochen})`; for (let i = 0; i < 10; i++){ ctx.beginPath(); ctx.arc(X + (rb() - 0.5)*srx*1.6, sy + (rb() - 0.5)*sry*1.4, 1.5 + rb()*2, 0, TAU); ctx.fill(); } }
      }
      ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(X, RIM, RX, 14, 0, 0, TAU); ctx.stroke();
      dampf(X, RIM - 6, 120, kochen, 3);
      eigenschaft(this.eigenschaft);
      if (lupeAn){
        lupe(L, X + 20, sy, () => {
          const ob = L.cy - 50 + 72*ph(t, 2, 13.5);
          ctx.fillStyle = 'rgba(60,120,190,0.18)'; ctx.fillRect(L.cx - L.R, ob, 2*L.R, L.cy + L.R - ob);
          for (const q of wasserD){
            let x = q.x + 5*Math.sin(q.f1*z + q.p1), y;
            const yl = lerp(ob + 8, L.cy + L.R - 6, q.y) + 5*Math.sin(q.f2*z + q.p2);
            if (t < q.tl) y = Math.max(yl, ob + 6);
            else { const k = t - q.tl; y = Math.min(yl, ob + 6) - k*110; x += q.vx*k; }
            if (y > L.cy - L.R - 10) kugel(x, y, 4.2, F.wasser);
          }
          for (const s of salzD){
            const yl = Math.max(lerp(ob + 10, L.cy + L.R - 8, s.y) + 4*Math.sin(s.f2*z + s.p2), ob + 8);
            const xl = s.x + 4*Math.sin(s.f1*z + s.p1);
            const k = ph(t, s.tc, s.tc + 0.8);
            kugel(lerp(xl, s.gx, k), lerp(yl, s.gy, k), 6.5, F.salz);
          }
        });
        legende(L.cx - 80, L.cy + L.R + 24, [[F.wasser, 'Wasserteilchen'], [F.salz, 'Salzteilchen']]);
      }
      if (beschr){
        marke(X - 70, RIM + 30, 190, 200, 'Abdampfschale', false);
        if (d < 40) marke(X - 20, sy, 190, 150, t < 6 ? 'Salzwasser' : 'Salzlösung, immer konzentrierter', false);
        if (kochen > 0.3) marke(X + 30, RIM - 60, 520, 90, 'Wasserdampf entweicht', true);
        if (t > 7) marke(X + 50, RIM + 2, 520, 440, 'Salzkristalle', true);
        marke(X - 66, NETZ - 4, 190, 330, 'Drahtnetz auf Dreifuß', false);
        marke(X - 20, 420, 190, 420, 'Gasbrenner', false);
      }
    }
  };
  function kr(x, y, s, rot){ ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#ffffff'; ctx.fillRect(-s, -s, 2*s, 2*s); ctx.strokeStyle = '#c9d2dc'; ctx.lineWidth = 0.8; ctx.strokeRect(-s, -s, 2*s, 2*s); ctx.restore(); }
}

/* ---------- 8 Destillieren ---------- */
{
  const K = {x: 200, y: 272, r: 58, hb: 13};
  const NETZ = 334, MUND = 384;
  const A = {x: 300, y: 160}, Bp = {x: 640, y: 300};
  const lang = Math.hypot(Bp.x - A.x, Bp.y - A.y), wk = Math.atan2(Bp.y - A.y, Bp.x - A.x);
  const VK = {x: 662, u: 474, h: 140, bw: 60, hb: 15};
  const DAT = {
    rotwein: {name: 'Rotwein', fluessig: [130, 12, 38], dunkler: [70, 5, 20], tv: 4, Tb: tt => 78 + 4*ph(tt, 6, 14) + 16*ph(tt, 14, 21), blau: tt => 0.12 + 0.7*ph(tt, 14, 21), alpha: 0.92},
    salz: {name: 'Salzwasser', fluessig: [150, 200, 240], dunkler: [150, 200, 240], tv: 5, Tb: () => 100, blau: () => 1, alpha: 0.42},
    tinte: {name: 'Tintenwasser', fluessig: [40, 55, 175], dunkler: [18, 22, 95], tv: 5, Tb: () => 100, blau: () => 1, alpha: 0.85}
  };
  const SCHRITTE = {
    rotwein: [[0, 'Im Rundkolben ist Rotwein mit Siedesteinchen. Das Kühlwasser fließt von unten nach oben durch den Liebigkühler.'],
      [1, 'Der Brenner erhitzt den Wein.'],
      [4, 'Der Wein siedet. Zuerst verdampft vor allem Ethanol, denn es siedet schon bei 78 °C. Das Thermometer zeigt knapp 80 °C.'],
      [7, 'Im Liebigkühler kondensiert der Dampf. Das farblose Destillat tropft in die Vorlage. Es riecht nach Alkohol und ist brennbar.'],
      [14, 'Das Ethanol im Kolben wird weniger. Jetzt verdampft immer mehr Wasser mit, die Temperatur steigt Richtung 100 °C.'],
      [19, 'Der rote Farbstoff bleibt als Rückstand im Kolben. Das Destillat ist farblos.']],
    salz: [[0, 'Im Rundkolben ist Salzwasser mit Siedesteinchen. Das Kühlwasser fließt von unten nach oben durch den Liebigkühler.'],
      [1, 'Der Brenner erhitzt das Salzwasser.'],
      [5, 'Die Lösung siedet. Nur das Wasser verdampft, das Thermometer zeigt 100 °C.'],
      [7.5, 'Im Liebigkühler kondensiert der Wasserdampf. Reines, farbloses Wasser tropft als Destillat in die Vorlage.'],
      [16, 'Das Salz bleibt im Kolben zurück, die Lösung wird immer konzentrierter. Man hört auf, bevor der Kolben trocken ist.']],
    tinte: [[0, 'Im Rundkolben ist Tintenwasser mit Siedesteinchen. Das Kühlwasser fließt von unten nach oben durch den Liebigkühler.'],
      [1, 'Der Brenner erhitzt das Tintenwasser.'],
      [5, 'Die Lösung siedet. Nur das Wasser verdampft, das Thermometer zeigt 100 °C.'],
      [7.5, 'Im Liebigkühler kondensiert der Wasserdampf. Farbloses Wasser tropft als Destillat in die Vorlage.'],
      [16, 'Der Farbstoff bleibt als Rückstand im Kolben, die Tinte wird immer dunkler.']]
  };
  const kolbenPfad = () => {
    const a = Math.asin(K.hb/K.r), top = 108;
    const rand = new Path2D();
    rand.moveTo(K.x - K.hb, top); rand.lineTo(K.x - K.hb, K.y - K.r*Math.cos(a));
    rand.arc(K.x, K.y, K.r, -Math.PI/2 - a, -Math.PI/2 + a, true);
    rand.lineTo(K.x + K.hb, 146);
    const rand2 = new Path2D(); rand2.moveTo(K.x + K.hb, 128); rand2.lineTo(K.x + K.hb, top);
    const innen = new Path2D(); innen.arc(K.x, K.y, K.r - 1.5, 0, TAU);
    return {rand, rand2, innen};
  };
  const KP = kolbenPfad();
  // Dampfweg: vom Flüssigkeitsspiegel hoch durch den Hals, dann seitlich in den Kühler
  const WEG = [[K.x, K.y - 20], [K.x, 136], [K.x + 14, 137], [A.x, A.y], [A.x + (Bp.x - A.x)*0.55, A.y + (Bp.y - A.y)*0.55]];
  const WL = []; let ges = 0; for (let i = 1; i < WEG.length; i++){ const l = Math.hypot(WEG[i][0] - WEG[i - 1][0], WEG[i][1] - WEG[i - 1][1]); WL.push(l); ges += l; }
  function aufWeg(s){ for (let i = 0; i < WL.length; i++){ if (s <= WL[i]){ const k = s/WL[i]; return [lerp(WEG[i][0], WEG[i + 1][0], k), lerp(WEG[i][1], WEG[i + 1][1], k)]; } s -= WL[i]; } return WEG[WEG.length - 1]; }
  const r = rng(91), gas = [];
  for (let i = 0; i < 26; i++) gas.push({p: r(), h: r()});
  const L = {cx: 835, cy: 158, R: 88};
  const fl = [];
  for (let i = 0; i < 40; i++) fl.push({x: L.cx - 88 + r()*176, y: L.cy + 6 + r()*80, f1: 0.6 + r(), f2: 0.6 + r(), p1: r()*TAU, p2: r()*TAU, q: r()});
  const lgas = [];
  for (let i = 0; i < 10; i++) lgas.push({x: L.cx - 70 + r()*140, ph: r(), id: i});
  function hash(a, b){ const x = Math.sin(a*127.1 + b*311.7)*43758.5453; return x - Math.floor(x); }
  V.destillieren = {
    name: 'Destillieren', dauer: 22, eigenschaft: 'Siedetemperatur', lupe: true,
    varianten: [['rotwein', 'Rotwein'], ['salz', 'Salzwasser'], ['tinte', 'Tintenwasser']], variantenTitel: 'Gemisch im Kolben',
    get schritte(){ return SCHRITTE[variante.destillieren]; },
    zeichne(){
      const D = DAT[variante.destillieren];
      const an = ph(t, 0.5, 1.2);
      const T = t < D.tv ? 20 + 15*ph(t, 1, D.tv) : lerp(35, D.Tb(t), ph(t, D.tv, D.tv + 1.2));
      const siedet = ph(t, D.tv - 0.8, D.tv);
      const ab = ph(t, D.tv + 1.5, 22);
      // Stativ
      ctx.fillStyle = '#3b424c'; rr(30, BODEN - 10, 150, 10, 3); ctx.fill();
      ctx.fillStyle = '#9aa3ad'; ctx.fillRect(56, 60, 8, BODEN - 70);
      ctx.fillStyle = '#7b8490'; ctx.fillRect(60, 176, K.x - 60 - K.hb - 2, 7); rr(K.x - K.hb - 8, 170, 10, 20, 3); ctx.fill(); rr(K.x + K.hb - 2, 170, 10, 20, 3); ctx.fill();
      dreifuss(K.x, NETZ + 4, 64, false);
      brenner(K.x, MUND, an, 70, NETZ);
      dreifuss(K.x, NETZ + 4, 64, true);
      // Kolbeninhalt
      const spiegel = K.y - 14 + 36*ab;
      const c = D.fluessig.map((v, i) => Math.round(lerp(v, D.dunkler[i], ab)));
      fuellen(KP.innen, spiegel, `rgba(${c[0]},${c[1]},${c[2]},${D.alpha})`);
      ctx.save(); ctx.clip(KP.innen);
      ctx.fillStyle = '#8c939b'; for (const [x, y] of [[-16, 50], [4, 54], [20, 49]]){ ctx.beginPath(); ctx.arc(K.x + x, K.y + y, 4, 0, TAU); ctx.fill(); }
      if (siedet > 0){ const rb = rng(Math.floor(z*10)); ctx.fillStyle = `rgba(255,255,255,${0.55*siedet})`; for (let i = 0; i < 14; i++){ ctx.beginPath(); ctx.arc(K.x + (rb() - 0.5)*80, spiegel + 4 + rb()*(K.y + K.r - spiegel - 8), 1.5 + rb()*2.5, 0, TAU); ctx.fill(); } }
      if (variante.destillieren === 'salz' && t > 16){ const rs = rng(5); ctx.globalAlpha = ph(t, 16, 19); ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++){ ctx.fillRect(K.x - 40 + rs()*80, K.y + K.r - 8 - rs()*6, 3, 3); } ctx.globalAlpha = 1; }
      ctx.restore();
      strich(KP.rand, 3); strich(KP.rand2, 3);
      // Seitenarm
      ctx.save(); ctx.strokeStyle = GLAS; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(K.x + K.hb, 128); ctx.lineTo(A.x, A.y - 7); ctx.moveTo(K.x + K.hb, 146); ctx.lineTo(A.x, A.y + 7); ctx.stroke(); ctx.restore();
      // Stopfen und Thermometer
      ctx.fillStyle = '#5a5f66'; rr(K.x - 15, 100, 30, 14, 3); ctx.fill();
      ctx.fillStyle = 'rgba(235,240,245,0.9)'; rr(K.x - 4, 50, 8, 92, 4); ctx.fill();
      ctx.fillStyle = '#d23a3a'; ctx.beginPath(); ctx.arc(K.x, 138, 5, 0, TAU); ctx.fill();
      const hT = (T/110)*80; ctx.fillRect(K.x - 1.5, 138 - hT, 3, hT);
      schild(K.x + 22, 52, Math.round(T) + ' °C', T >= 77 ? '#ffd27a' : '#fff', false, '700 18px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif');
      // Liebigkühler
      ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(wk);
      ctx.fillStyle = 'rgba(120,180,240,0.28)'; rr(30, -20, lang - 60, 40, 8); ctx.fill();
      ctx.save(); ctx.strokeStyle = 'rgba(190,225,255,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([10, 12]); ctx.lineDashOffset = z*40;
      for (const yy of [-13, 13]){ ctx.beginPath(); ctx.moveTo(lang - 34, yy); ctx.lineTo(34, yy); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = GLAS; ctx.lineWidth = 3; rr(30, -20, lang - 60, 40, 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(lang, -7); ctx.moveTo(0, 7); ctx.lineTo(lang, 7); ctx.stroke();
      ctx.fillStyle = '#0b2038'; ctx.fillRect(31, -6, lang - 62, 12);
      // Stutzen
      ctx.beginPath(); ctx.moveTo(56, -20); ctx.lineTo(56, -34); ctx.moveTo(70, -20); ctx.lineTo(70, -34); ctx.moveTo(lang - 70, 20); ctx.lineTo(lang - 70, 34); ctx.moveTo(lang - 56, 20); ctx.lineTo(lang - 56, 34); ctx.stroke();
      // Kondensat im unteren Teil
      if (t > D.tv + 0.8){
        ctx.fillStyle = 'rgba(200,225,250,0.7)';
        for (let i = 0; i < 4; i++){ const k = ((z*0.5 + i/4) % 1); ctx.beginPath(); ctx.ellipse(lang*0.55 + k*lang*0.45, 4, 4, 2.5, 0, 0, TAU); ctx.fill(); }
      }
      ctx.restore();
      // Kühlwasserschläuche
      const s = Math.sin(wk), co = Math.cos(wk);
      const ein = {x: A.x + (lang - 63)*co - 34*s, y: A.y + (lang - 63)*s + 34*co};
      const aus = {x: A.x + 63*co + 34*s, y: A.y + 63*s - 34*co};
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#2b6fb3'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(ein.x, ein.y); ctx.bezierCurveTo(ein.x, ein.y + 60, 560, 470, 520, BODEN + 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(aus.x, aus.y); ctx.bezierCurveTo(aus.x, aus.y - 60, 470, 40, 560, -10); ctx.stroke();
      ctx.restore();
      // Vorstoß und Vorlage
      ctx.save(); ctx.strokeStyle = GLAS; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(Bp.x - 3, Bp.y - 7); ctx.quadraticCurveTo(VK.x + 4, Bp.y - 2, VK.x + 6, Bp.y + 30); ctx.lineTo(VK.x + 6, 356);
      ctx.moveTo(Bp.x - 3, Bp.y + 7); ctx.quadraticCurveTo(VK.x - 6, Bp.y + 8, VK.x - 6, Bp.y + 34); ctx.lineTo(VK.x - 6, 356); ctx.stroke(); ctx.restore();
      const E = erlenmeyer(VK.x, VK.u, VK.h, VK.bw, VK.hb);
      const dY = VK.u - 2 - 46*ab;
      if (ab > 0.01) fuellen(E.innen, dY, 'rgba(200,225,250,0.38)');
      if (t > D.tv + 1.5){ const k = (z*2.2) % 1; ctx.fillStyle = 'rgba(210,230,255,0.9)'; ctx.beginPath(); ctx.ellipse(VK.x, 360 + k*k*(dY - 360), 3, 4, 0, 0, TAU); ctx.fill(); }
      strich(E.rand, 3);
      // Dampfteilchen auf dem Weg
      if (t > D.tv - 0.5){
        const sicht = ph(t, D.tv - 0.5, D.tv + 1);
        for (const g of gas){
          const sp = ((g.p + z*0.18) % 1)*ges*Math.min(1, sicht*1.2);
          const [x, y] = aufWeg(sp);
          const blau = g.h < D.blau(t);
          kugel(x, y, 3.2, blau ? F.wasser : F.ethanol);
        }
      }
      eigenschaft(this.eigenschaft);
      if (lupeAn){
        lupe(L, K.x + 30, spiegel + 6, () => {
          ctx.fillStyle = 'rgba(60,120,190,0.2)'; ctx.fillRect(L.cx - L.R, L.cy, 2*L.R, L.R);
          ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(L.cx - L.R, L.cy); ctx.lineTo(L.cx + L.R, L.cy); ctx.stroke();
          const v = variante.destillieren, ethRest = v === 'rotwein' ? 1 - ph(t, 5, 19) : 0;
          fl.forEach((q, i) => {
            const x = wx(q, 4), y = wy(q, 4);
            let f = F.wasser;
            if (i < 10){ if (v === 'rotwein'){ if (q.q > ethRest) return; f = F.ethanol; } else return; }
            else if (i < 16){ f = v === 'rotwein' ? F.rot : v === 'salz' ? F.salz : F.tinte; }
            kugel(x, y, 5, f);
          });
          if (siedet > 0.5){
            for (const g of lgas){
              const zyk = z*0.7 + g.ph, n = Math.floor(zyk), k = zyk - n;
              const y = L.cy - 4 - k*(L.R + 10);
              const blau = hash(g.id, n) < D.blau(t);
              kugel(g.x + Math.sin(zyk*5)*4, y, 4.5, blau ? F.wasser : F.ethanol);
            }
          }
        });
        const leg = [[F.wasser, 'Wasserteilchen']];
        if (variante.destillieren === 'rotwein') leg.push([F.ethanol, 'Ethanolteilchen'], [F.rot, 'Farbstoffteilchen']);
        else if (variante.destillieren === 'salz') leg.push([F.salz, 'Salzteilchen']);
        else leg.push([F.tinte, 'Farbstoffteilchen']);
        legende(L.cx - 70, L.cy + L.R + 20, leg);
      }
      if (beschr){
        marke(K.x - 40, K.y + 20, 120, 470, D.name + (ab > 0.6 ? ' (Rückstand)' : ''), false);
        marke(K.x + 4, K.y + 50, 300, 520 - 30, 'Siedesteinchen', true);
        marke(K.x + 4, 84, 250, 96, 'Thermometer', true);
        marke(A.x + (Bp.x - A.x)*0.4, A.y + (Bp.y - A.y)*0.4 + 22, 420, 360, 'Liebigkühler', true);
        marke(ein.x + 6, ein.y + 30, 520, 410, 'Kühlwasser ein', true);
        marke(aus.x + 8, aus.y - 30, 470, 70, 'Kühlwasser aus', true);
        marke(VK.x + 30, VK.u - 20, 760, 470, ab > 0.05 ? 'Vorlage mit Destillat' : 'Vorlage', true);
      }
    }
  };
}

/* ---------- 9 Chromatografie ---------- */
{
  const b = {l: 150, r: 470, o: 104, u: 474}, WASSER = 442, START = 410;
  const PAP = {l: 196, r: 424, o: 92, u: 450};
  const FARBEN = {gelb: '#f2cf1d', rot: '#e2325a', magenta: '#d0308f', blau: '#2f5fd0', tuerkis: '#1d9bb0', orange: '#f08a24'};
  const SAETZE = {
    filz: {name: 'Filzstifte', punkte: [
      {name: 'schwarz', teile: [['gelb', 0.86, 1], ['magenta', 0.56, 1], ['blau', 0.28, 1.1]]},
      {name: 'grün', teile: [['gelb', 0.84, 1], ['tuerkis', 0.36, 1.1]]},
      {name: 'braun', teile: [['gelb', 0.8, 1], ['rot', 0.55, 1], ['blau', 0.3, 0.5]]}]},
    schoko: {name: 'Schokolinsen', punkte: [
      {name: 'rot', teile: [['rot', 0.6, 1.1]]},
      {name: 'orange', teile: [['gelb', 0.82, 1], ['rot', 0.6, 0.7]]},
      {name: 'grün', teile: [['gelb', 0.82, 1], ['blau', 0.42, 1]]},
      {name: 'braun', teile: [['gelb', 0.8, 0.9], ['rot', 0.6, 0.9], ['blau', 0.42, 0.8]]}]}
  };
  const front = () => WASSER - 290*(1 - Math.exp(-Math.max(0, t - 0.8)/5));
  const L = LUPE, r = rng(101);
  const lw = []; for (let i = 0; i < 26; i++) lw.push({x: L.cx - 100 + r()*200, y0: r()*260, v: 60 + r()*15});
  const ld = []; for (let i = 0; i < 24; i++){ const art = i % 3; ld.push({x: L.cx - 95 + r()*190, y0: L.cy + 60 + r()*40, art, v: [62, 38, 18][art], ph: r()*TAU}); }
  V.chromatografie = {
    name: 'Chromatografie', dauer: 16, eigenschaft: 'Löslichkeit und Haften am Papier', lupe: true,
    varianten: [['filz', 'Filzstifte'], ['schoko', 'Schokolinsen']], variantenTitel: 'Farbproben',
    schritte: [[0, 'Auf der Bleistift-Startlinie sitzen kleine Farbpunkte. Das Papier taucht unten in wenig Wasser, das Laufmittel.'],
      [1.5, 'Das Wasser steigt im Papier nach oben.'],
      [3.5, 'Erreicht das Wasser die Farbpunkte, löst es die Farbstoffe und nimmt sie mit nach oben.'],
      [7, 'Jeder Farbstoff wandert unterschiedlich weit. Gut lösliche, wenig haftende Farbstoffe wandern weit, die anderen bleiben weiter unten.'],
      [13, 'Das Chromatogramm ist fertig. Aus einem Farbpunkt sind mehrere Farbflecke geworden.']],
    zeichne(){
      const satz = SAETZE[variante.chromatografie];
      const p = becherPfade(b);
      fuellen(p.innen, WASSER, 'rgba(110,165,220,0.3)');
      // Papier
      ctx.fillStyle = '#f7f5ee'; ctx.fillRect(PAP.l, PAP.o, PAP.r - PAP.l, PAP.u - PAP.o);
      const fy = front();
      ctx.fillStyle = 'rgba(140,180,225,0.28)'; ctx.fillRect(PAP.l, fy, PAP.r - PAP.l, PAP.u - fy);
      ctx.strokeStyle = 'rgba(110,150,200,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let x = PAP.l; x <= PAP.r; x += 6) ctx.lineTo(x, fy + Math.sin(x*0.15)*1.5); ctx.stroke();
      ctx.strokeStyle = '#8b8f96'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(PAP.l + 8, START); ctx.lineTo(PAP.r - 8, START); ctx.stroke();
      // Farbflecken
      ctx.save(); ctx.beginPath(); ctx.rect(PAP.l, PAP.o, PAP.r - PAP.l, PAP.u - PAP.o); ctx.clip();
      ctx.globalCompositeOperation = 'multiply';
      const n = satz.punkte.length;
      satz.punkte.forEach((pt, i) => {
        const x = PAP.l + (PAP.r - PAP.l)*(i + 0.5)/n;
        for (const [farbe, rf, st] of pt.teile){
          const weg = Math.max(0, START - fy - 4);
          const y = START - rf*weg, sp = rf*weg/260;
          const rx = 7 + 6*sp, ry = 6 + 14*sp;
          const al = Math.min(1, st*(1 - 0.35*sp));
          const g = ctx.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
          g.addColorStop(0, hexA(FARBEN[farbe], al)); g.addColorStop(0.65, hexA(FARBEN[farbe], al*0.8)); g.addColorStop(1, hexA(FARBEN[farbe], 0));
          ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(rx/Math.max(rx, ry), ry/Math.max(rx, ry)); ctx.translate(-x, -y);
          ctx.beginPath(); ctx.arc(x, y, Math.max(rx, ry), 0, TAU); ctx.fill(); ctx.restore();
          if (weg > 6){ ctx.fillStyle = hexA(FARBEN[farbe], 0.12*st); ctx.fillRect(x - 4, y, 8, START - y); }
        }
      });
      ctx.restore();
      ctx.save(); ctx.font = KLEIN; ctx.fillStyle = '#6d7178'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      satz.punkte.forEach((pt, i) => ctx.fillText(pt.name, PAP.l + (PAP.r - PAP.l)*(i + 0.5)/n, START + 16));
      ctx.restore();
      becherRand(b, p);
      // Glasstab und Klammern
      ctx.fillStyle = 'rgba(220,235,250,0.9)'; rr(120, 84, 380, 8, 4); ctx.fill();
      ctx.fillStyle = '#d8a63a'; rr(PAP.l + 12, 80, 18, 26, 3); ctx.fill(); rr(PAP.r - 30, 80, 18, 26, 3); ctx.fill();
      eigenschaft(this.eigenschaft);
      if (lupeAn){
        const lx = PAP.l + (PAP.r - PAP.l)*0.5/n;
        lupe(L, lx, START - 70, () => {
          ctx.fillStyle = '#eef0f2'; ctx.fillRect(L.cx - L.R, L.cy - L.R, 2*L.R, 2*L.R);
          ctx.strokeStyle = 'rgba(160,165,175,0.55)'; ctx.lineWidth = 5;
          for (let i = 0; i < 9; i++){ ctx.beginPath(); const x0 = L.cx - L.R + i*28; ctx.moveTo(x0, L.cy - L.R); ctx.bezierCurveTo(x0 + 14, L.cy - 40, x0 - 14, L.cy + 40, x0 + 6, L.cy + L.R); ctx.stroke(); }
          const nass = fy < START - 70 + 0;
          const fl = Math.max(0, t - 2.6);
          if (fy < START + 5){
            const fLupe = L.cy + L.R - Math.min(2*L.R + 20, (START + 5 - fy)*1.6);
            ctx.fillStyle = 'rgba(120,170,225,0.2)'; ctx.fillRect(L.cx - L.R, fLupe, 2*L.R, L.cy + L.R - fLupe);
            for (const q of lw){ const y = L.cy + L.R - ((q.y0 + q.v*fl) % 260) + 20; if (y > fLupe) kugel(q.x, y, 3.6, F.wasser); }
          }
          for (const d of ld){
            const y = (fl > 0 ? L.cy + L.R + 15 - ((L.cy + L.R + 15 - d.y0 + d.v*fl) % (2*L.R + 30)) : d.y0) + Math.sin(z*2 + d.ph);
            kugel(d.x + Math.sin(z*1.5 + d.ph)*2, y, 5, [F.gelb, F.rot, F.blau][d.art]);
          }
        }, '#eef0f2');
        legende(L.cx - 80, L.cy + L.R + 24, [[F.wasser, 'Laufmittel (Wasser)'], [F.gelb, 'haftet kaum, wandert weit'], [F.blau, 'haftet stark, bleibt zurück']]);
      }
      if (beschr){
        marke(490, 88, 520, 130, 'Glasstab', true);
        marke(PAP.r - 6, 220, 520, 240, 'Filterpapier', true);
        marke(PAP.r - 10, START, 520, 330, 'Startlinie (Bleistift)', true);
        marke(440, WASSER + 12, 520, 470, 'Laufmittel (Wasser)', true);
        if (fy < START - 30) marke(PAP.l + 6, fy, 60, Math.max(140, fy - 30), 'Laufmittelfront', true);
        if (t > 12) marke(PAP.l + 4, 300, 60, 380, 'Chromatogramm', true);
      }
    }
  };
  function hexA(h, a){ const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${klemm(a, 0, 1)})`; }
}

/* ======================================================================
   Steuerung
   ====================================================================== */
const REIHE = ['sedimentieren', 'dekantieren', 'zentrifugieren', 'filtrieren', 'adsorbieren', 'extrahieren', 'eindampfen', 'destillieren', 'chromatografie'];
const reiter = $('reiter'), play = $('play'), zeit = $('zeit'), ut = $('untertitel');
REIHE.forEach((id, i) => {
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'sec'; bt.dataset.v = id;
  bt.textContent = (i + 1) + ' ' + V[id].name; bt.addEventListener('click', () => waehlen(id));
  reiter.appendChild(bt);
});
function varianten(){
  const v = V[akt], g = $('variantenGruppe'), box = $('varianten');
  box.innerHTML = '';
  if (!v.varianten){ g.hidden = true; return; }
  g.hidden = false; $('variantenTitel').textContent = v.variantenTitel;
  for (const [id, name] of v.varianten){
    const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = name;
    bt.className = variante[akt] === id ? '' : 'sec'; bt.setAttribute('aria-pressed', variante[akt] === id);
    bt.addEventListener('click', () => { variante[akt] = id; t = 0; laeuft = false; varianten(); knopf(); });
    box.appendChild(bt);
  }
}
function waehlen(id){
  akt = id; t = 0; laeuft = false;
  for (const bt of reiter.querySelectorAll(":scope>button")){ const an = bt.dataset.v === id; bt.className = an ? '' : 'sec'; bt.setAttribute('aria-pressed', an); }
  $('lupeKnopf').disabled = !V[id].lupe;
  varianten(); knopf();
}
function knopf(){ play.textContent = laeuft ? '❚❚ Pause' : (t >= V[akt].dauer ? '↻ Nochmal' : '▶ Abspielen'); }
play.addEventListener('click', () => {
  if (laeuft) laeuft = false;
  else { if (t >= V[akt].dauer) t = 0; laeuft = true; }
  knopf();
});
$('neu').addEventListener('click', () => { t = 0; laeuft = true; knopf(); });
zeit.addEventListener('input', () => { t = zeit.value/1000*V[akt].dauer; laeuft = false; knopf(); });
$('beschr').addEventListener('click', e => { beschr = !beschr; e.currentTarget.setAttribute('aria-pressed', beschr); });
$('lupeKnopf').addEventListener('click', e => { lupeAn = !lupeAn; e.currentTarget.setAttribute('aria-pressed', lupeAn); });
$('tempo').addEventListener('click', e => { tempoI = (tempoI + 1) % TEMPI.length; e.currentTarget.textContent = 'Tempo ' + String(TEMPI[tempoI]).replace('.', ',') + '×'; });
document.querySelectorAll('[data-zeige]').forEach(bt => bt.addEventListener('click', () => {
  waehlen(bt.dataset.zeige); laeuft = true; knopf();
  $('reiter').scrollIntoView({behavior: 'smooth', block: 'start'});
}));

let letzt = null, letzterText = '';
function bild(jetzt){
  const dt = letzt == null ? 0 : Math.min(0.1, (jetzt - letzt)/1000); letzt = jetzt;
  z += dt;
  const v = V[akt];
  if (laeuft){ t += dt*TEMPI[tempoI]; if (t >= v.dauer){ t = v.dauer; laeuft = false; knopf(); } }
  ctx.clearRect(0, 0, W, H);
  Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
  v.zeichne();
  if (document.activeElement !== zeit) zeit.value = Math.round(t/v.dauer*1000);
  let text = v.schritte[0][1]; for (const [ab, s] of v.schritte) if (t >= ab) text = s;
  if (text !== letzterText){ ut.textContent = text; letzterText = text; }
  requestAnimationFrame(bild);
}
waehlen('sedimentieren');
requestAnimationFrame(bild);
window.addEventListener('resize', groesse);
window.TRENNUNG = {V, setze: (id, zeitpunkt, varianteId) => { waehlen(id); if (varianteId) { variante[id] = varianteId; varianten(); } t = zeitpunkt; laeuft = false; knopf(); }, z: w => { z = w; }};

/* ---------- Quiz ---------- */
const QUIZ = [
  ['Sand soll aus schlammigem Wasser entfernt werden, das Wasser soll klar werden.', 'filtrieren', 'Sand ist zu groß für die Poren des Filters.'],
  ['Aus Meerwasser soll Salz gewonnen werden.', 'eindampfen', 'Das Wasser verdampft, das Salz bleibt zurück.'],
  ['Auf einem Schiff soll aus Meerwasser Trinkwasser gewonnen werden.', 'destillieren', 'Der Wasserdampf wird im Kühler wieder flüssig und aufgefangen.'],
  ['Man will herausfinden, welche Farbstoffe in einem Filzstift stecken.', 'chromatografie', 'Die Farbstoffe wandern unterschiedlich weit auf dem Papier.'],
  ['Aus gemahlenen Kaffeebohnen wird mit heißem Wasser Kaffee gemacht.', 'extrahieren', 'Heißes Wasser löst die Farb- und Aromastoffe heraus.'],
  ['Eine Dunstabzugshaube soll Küchengerüche aus der Luft entfernen.', 'adsorbieren', 'Die Geruchsstoffe haften an der Aktivkohle.'],
  ['Im Arztlabor sollen Blutzellen schnell vom Blutplasma getrennt werden.', 'zentrifugieren', 'Die Blutzellen haben die größere Dichte und werden nach außen gedrückt.'],
  ['In einem Klärbecken soll sich der Schlamm am Boden absetzen.', 'sedimentieren', 'Der Schlamm hat eine größere Dichte als Wasser und sinkt langsam.'],
  ['Alter Rotwein wird vorsichtig in eine Karaffe gegossen, der Bodensatz bleibt in der Flasche.', 'dekantieren', 'Die Flüssigkeit wird vom Bodensatz abgegossen.']
];
const quiz = $('quiz');
function quizBauen(){
  quiz.innerHTML = ''; $('quizErgebnis').textContent = ''; $('quizErgebnis').className = 'rm';
  const ordnung = QUIZ.map((q, i) => i).sort(() => Math.random() - 0.5);
  for (const i of ordnung){
    const [frage] = QUIZ[i];
    const li = document.createElement('li'); li.dataset.i = i;
    const p = document.createElement('span'); p.textContent = frage;
    const sel = document.createElement('select'); sel.setAttribute('aria-label', 'Trennverfahren für: ' + frage);
    sel.innerHTML = '<option value="">Verfahren wählen …</option>' + REIHE.map(id => `<option value="${id}">${V[id].name}</option>`).join('');
    const rm = document.createElement('p'); rm.className = 'rm'; rm.setAttribute('aria-live', 'polite');
    sel.addEventListener('change', () => { rm.textContent = ''; rm.className = 'rm'; });
    li.append(p, sel, rm); quiz.appendChild(li);
  }
}
$('quizPruefen').addEventListener('click', () => {
  let richtig = 0;
  for (const li of quiz.children){
    const [, loes, grund] = QUIZ[li.dataset.i], sel = li.querySelector('select'), rm = li.querySelector('.rm');
    if (!sel.value){ rm.textContent = 'Noch keine Antwort gewählt.'; rm.className = 'rm falsch'; continue; }
    if (sel.value === loes){ richtig++; rm.textContent = 'Richtig. ' + grund; rm.className = 'rm ok'; }
    else { rm.textContent = 'Das passt nicht. Überlege, worin sich die Stoffe unterscheiden.'; rm.className = 'rm falsch'; }
  }
  const e = $('quizErgebnis'); e.textContent = `${richtig} von ${QUIZ.length} richtig.`; e.className = 'rm ' + (richtig === QUIZ.length ? 'ok' : '');
});
$('quizNeu').addEventListener('click', quizBauen);
quizBauen();
}
