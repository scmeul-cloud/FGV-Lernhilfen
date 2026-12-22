/* Gemeinsame Zeichenbausteine der Seiten zur Zellteilung (Zellzyklus, Mitose, Meiose)
   Chromosomen als Chromatinfaden bis Transportform, Zellen, Zellkern, Spindelapparat sowie die
   vollständigen Abläufe mitoseBild(t) und meioseBild(t). Braucht assets/szene.js und bausteine.js.
   Modellzelle: 2n = 4, ein langes und ein kurzes Chromosomenpaar, rot von der Mutter, blau vom Vater. */
const ROT = {hell: '#ffb3a4', f: '#dd4a38', dunkel: '#7c1a10'}, BLAU_C = {hell: '#b4d6ff', f: '#3f82da', dunkel: '#153f7a'};
const LANG = {kurz: 33, lang: 45, w: 12.5}, KURZ = {kurz: 18, lang: 27, w: 12.5};
/* Reihenfolge der Chromosomen: lang Mutter, lang Vater, kurz Mutter, kurz Vater */
const SATZ = [{...LANG, f: ROT, g: BLAU_C, saat: 1}, {...LANG, f: BLAU_C, g: ROT, saat: 2}, {...KURZ, f: ROT, g: BLAU_C, saat: 3}, {...KURZ, f: BLAU_C, g: ROT, saat: 4}];
/* Wert auf einer Zeitspur [[t, wert], …], dazwischen weich */
function spur(t, p){
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], glatt((t - p[i - 1][0])/(p[i][0] - p[i - 1][0])));
  return p.at(-1)[1];
}

/* ---------- Chromatid ----------
   c: {kurz, lang (Armlängen), w (Dicke), f, g (Farben), saat}
   o: {x, y       Ort des Zentromers
       rot        Drehung der Längsachse (0 = senkrecht)
       seite      -1 | 0 | 1: Lage im Zwei-Chromatid-Chromosom, 0 = einzelnes Chromatid
       spreiz     0 … 1, wie weit die Arme der Schwesterchromatiden auseinanderstehen
       zug, biege Zugrichtung (lokales x, -1 | 1) und Winkel, um den die Arme zurückhängen
       k          Verdichtung: 0 = Chromatinfaden im Kern, 1 = Transportform
       kern       {x, y, r} Zellkern, den der Faden ausfüllt
       tausch     0 … 1: Endstück des langen Arms trägt die andere Farbe (Crossing-over)
       kreuz      seitlicher Versatz des Endstücks, solange sich die Chromatiden überkreuzen
       teil       0 … 1: nur dieser Anteil des Fadens ist schon da (Replikation)
       kino       true: Ansatzstelle der Spindelfaser zeigen, alpha} */
const CP = 72;
function chromatid(ctx, c, o){
  const k = o.k ?? 1, s = o.seite || 0, rot = o.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot), L = c.kurz + c.lang;
  const ganz = Math.max(2, Math.round((CP - 1)*(o.teil ?? 1))), tab = 0.52*c.lang, p = [];
  const b = o.biege || 0, z = o.zug || 0, sp = o.spreiz ?? 1, K = o.kern;
  for (let i = 0; i < CP; i++){
    const u = i/(CP - 1), t = u*L - c.kurz, a = Math.abs(t), sg = Math.sign(t);
    const trail = b*Math.min(1, a/14);
    let x = s*(c.w*0.47 + sp*9*glatt(a/26)) - z*Math.sin(b)*(Math.sqrt(a*a + 30) - 5.5), y = sg*a*lerp(1, Math.cos(b), Math.min(1, a/9));
    if (o.kreuz) x += o.kreuz*glatt((t - tab*0.6)/(tab*0.8));
    x += Math.sin(u*70 + c.saat)*c.w*0.55*Math.sin(Math.PI*k)*(k < 1 ? 1 : 0);
    let X = o.x + x*cr - y*sr, Y = o.y + x*sr + y*cr;
    if (k < 1 && K){
      const v = u*2*Math.PI, q = c.saat*1.7;
      let lx = 0.55*Math.sin(2*v + q) + 0.45*Math.sin(5*v + 2.3*q), ly = 0.55*Math.cos(3*v + 1.4*q) + 0.45*Math.sin(4*v + 3.1*q);
      const m = Math.hypot(lx, ly), f = 0.84*K.r/Math.max(1, m); lx = lx*f + s*2; ly = ly*f + s*2;
      X = lerp(K.x + lx, X, k); Y = lerp(K.y + ly, Y, k);
    }
    p.push([X, Y, t, o.tausch && t > tab ? 1 : 0]);
  }
  const dick = lerp(2.4, c.w, Math.pow(k, 2.4)), breite = t => dick*(1 - 0.42*k*Math.exp(-t*t/22));
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const zug = (farbe, br, dx = 0, dy = 0) => {
    // zusammenhängende Stücke gleicher Farbe; im dichten Zustand segmentweise wegen der Einschnürung
    if (k < 0.55){ ctx.lineWidth = Math.max(0.7, br(99)); ctx.strokeStyle = farbe(0); ctx.beginPath(); ctx.moveTo(p[0][0] + dx, p[0][1] + dy); for (let i = 1; i < ganz - 1; i++) ctx.quadraticCurveTo(p[i][0] + dx, p[i][1] + dy, (p[i][0] + p[i + 1][0])/2 + dx, (p[i][1] + p[i + 1][1])/2 + dy); ctx.stroke();
      if (o.tausch){ ctx.strokeStyle = farbe(1); ctx.globalAlpha *= o.tausch; ctx.beginPath(); let n = 0; for (const q of p) if (q[3]) n++ ? ctx.lineTo(q[0] + dx, q[1] + dy) : ctx.moveTo(q[0] + dx, q[1] + dy); ctx.stroke(); ctx.globalAlpha /= o.tausch; }
      return; }
    for (const nr of o.tausch ? [0, 1] : [0]){
      ctx.strokeStyle = farbe(nr); if (nr) ctx.globalAlpha *= o.tausch;
      for (let i = 1; i < ganz; i++){ if (nr && !p[i][3]) continue; ctx.lineWidth = br(p[i][2]); ctx.beginPath(); ctx.moveTo(p[i - 1][0] + dx, p[i - 1][1] + dy); ctx.lineTo(p[i][0] + dx, p[i][1] + dy); ctx.stroke(); }
      if (nr) ctx.globalAlpha /= o.tausch; }
  };
  const F = art => nr => (nr ? c.g : c.f)[art];
  if (k > 0.3) zug(F('dunkel'), t => breite(t) + 2.4);
  zug(F('f'), breite);
  if (k > 0.55){
    const st = glatt((k - 0.55)/0.4);
    ctx.save(); ctx.globalAlpha *= 0.28*st; ctx.strokeStyle = '#1d0a14'; ctx.lineWidth = 1.5; ctx.lineCap = 'butt'; ctx.beginPath();
    for (let i = 1; i < CP - 1; i++){ const dx = p[i + 1][0] - p[i - 1][0], dy = p[i + 1][1] - p[i - 1][1], m = Math.hypot(dx, dy) || 1, h = breite(p[i][2])*0.5; if (i % (L > 60 ? 3 : 5)) continue;
      ctx.moveTo(p[i][0] - dy/m*h + dx/m*1.5, p[i][1] + dx/m*h + dy/m*1.5); ctx.quadraticCurveTo(p[i][0] - dx/m*2, p[i][1] - dy/m*2, p[i][0] + dy/m*h + dx/m*1.5, p[i][1] - dx/m*h + dy/m*1.5); }
    ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalAlpha *= 0.75*st; zug(F('hell'), t => breite(t)*0.2, -dick*0.19, -dick*0.19); ctx.restore();
  }
  if (o.kino){ const kx = o.x + (s*c.w*0.47 + z*3)*cr, ky = o.y + (s*c.w*0.47 + z*3)*sr; kugel(ctx, kx, ky, 4.2, ['#fff3c4', '#f2b632', '#7c4d05']); }
  ctx.restore();
}
/* Zwei-Chromatid-Chromosom */
function chromosom(ctx, c, o){ for (const s of [-1, 1]) chromatid(ctx, c, {...o, seite: s, ...(o.je ? o.je(s) : {})}); }

/* ---------- Zelle ----------
   Umriss aus zwei Halbkreisen mit Radius R im Abstand 2d, p = Durchschnürung 0 … 1 */
function zellpfad(ctx, R, d, p){
  if (p >= 0.995){ for (const s of [-1, 1]){ ctx.moveTo(s*d + R, 0); ctx.arc(s*d, 0, R, 0, 7); } return; }
  const h = x => { const a = Math.abs(x); if (a >= d) return Math.sqrt(Math.max(0, R*R - (a - d)**2)); const c = Math.sqrt(Math.max(0, R*R - (d - a)**2)); return lerp(R, c, p); };
  const n = 90, X = i => -(d + R)*Math.cos(Math.PI*i/n);
  ctx.moveTo(X(0), 0); for (let i = 1; i <= n; i++) ctx.lineTo(X(i), -h(X(i))); for (let i = n - 1; i > 0; i--) ctx.lineTo(X(i), h(X(i))); ctx.closePath();
}
function mitochondrium(ctx, x, y, rot, s = 1){
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#f3cfa0'); g.addColorStop(1, '#c98a4d');
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 8.5, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#9a6230'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-11, 0); for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(-9 + i*4, i % 2 ? 7 : -7, -7 + i*4, 0); ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
}
function zelle(ctx, o){                                 // o: {x, y, R, d, p, rot, organellen}
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0);
  const R = o.R, d = o.d || 0, p = o.p || 0;
  ctx.beginPath(); zellpfad(ctx, R, d, p);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.fillStyle = '#a7cdbf'; ctx.fill('nonzero'); ctx.restore();
  ctx.save(); ctx.clip();
  const verlauf = (x, f) => { const g = ctx.createRadialGradient(-R*0.2 + x, -R*0.25, R*0.1, x, 0, R*1.12); g.addColorStop(0, '#f3faf5'); g.addColorStop(0.65, '#cfe6da'); g.addColorStop(1, '#8fbcab'); ctx.fillStyle = g; f(); };
  if (p < 1){ const st = (d + R)/R; ctx.save(); ctx.scale(st, 1); verlauf(0, () => ctx.fillRect(-R, -R, 2*R, 2*R)); ctx.restore(); }
  if (p > 0){ ctx.globalAlpha = p; for (const s of [-1, 1]) verlauf(s*d, () => ctx.fillRect(s < 0 ? -(d + R) : 0, -R, d + R, 2*R)); ctx.globalAlpha = 1; }
  if (o.organellen !== false) for (const s of [-1, 1]) [[0.55, 0.62, 0.5], [0.8, -0.28, 1.3], [0.42, -0.76, -0.3], [0.2, 0.84, 0.1]].forEach(([a, b, r]) => { const f = Math.min(1, d/(R*0.7)), x = s*(d + lerp(a, a*0.9, f)*R); if (Math.hypot(a, b) < 0.9) mitochondrium(ctx, x, b*R*0.96, s*r, R/190*0.95); });
  ctx.restore();
  ctx.beginPath(); zellpfad(ctx, R, d, p); ctx.lineWidth = 5; ctx.strokeStyle = '#4d8a78'; ctx.stroke(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#d6efe5'; ctx.stroke();
  ctx.restore();
}
/* Pflanzenzelle mit Zellwand; platte 0 … 1 = Bildung der neuen Zellwand */
function pflanzenzelle(ctx, o){
  const {x, y, a, b} = o, pl = o.platte || 0;
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.fillStyle = '#8c9a4a'; ctx.beginPath(); ctx.roundRect(-a, -b, 2*a, 2*b, 26); ctx.fill(); ctx.restore();
  ctx.lineWidth = 2; ctx.strokeStyle = '#d5dd9a'; ctx.beginPath(); ctx.roundRect(-a + 4, -b + 4, 2*a - 8, 2*b - 8, 22); ctx.stroke();
  const g = ctx.createRadialGradient(-a*0.2, -b*0.3, 20, 0, 0, a*1.05); g.addColorStop(0, '#f6faee'); g.addColorStop(0.7, '#dcebcf'); g.addColorStop(1, '#aac79c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-a + 11, -b + 11, 2*a - 22, 2*b - 22, 17); ctx.fill(); ctx.strokeStyle = '#5f8a4c'; ctx.lineWidth = 2; ctx.stroke();
  [[-0.8, 0.72, 0.4], [-0.45, -0.8, -0.2], [0.78, -0.7, 0.9], [0.5, 0.8, 0.1], [0.86, 0.5, 1.4], [-0.86, -0.45, 1.3]].forEach(([u, v, r]) => mitochondrium(ctx, u*a, v*b, r, 0.85));
  if (pl > 0){
    const h = (b - 6)*Math.min(1, pl*1.15), fest = glatt((pl - 0.6)/0.4);
    if (fest < 1){ ctx.globalAlpha = 1 - fest; for (let q = 0; q <= h; q += 12) for (const s of [-1, 1]) kugel(ctx, Math.sin(q*1.7)*2.5, s*q, 6.5, ['#f7f7d2', '#b9c566', '#66722a']); ctx.globalAlpha = 1; }
    if (fest > 0){ ctx.globalAlpha = fest; ctx.fillStyle = '#8c9a4a'; ctx.fillRect(-7, -b + 6, 14, 2*b - 12); ctx.fillStyle = '#d5dd9a'; ctx.fillRect(-1, -b + 6, 2, 2*b - 12); ctx.globalAlpha = 1; }
  }
  ctx.restore();
}
/* Zellkern: huelle 1 = geschlossen, 0 = aufgelöst */
function zellkern(ctx, x, y, r, huelle){
  if (huelle <= 0.01 || r < 2) return;
  ctx.save(); ctx.globalAlpha *= huelle;
  const g = ctx.createRadialGradient(x - r*0.3, y - r*0.35, r*0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#e6e4f4'); g.addColorStop(1, '#bab6dc');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  kugel(ctx, x + r*0.3, y + r*0.34, r*0.19, ['#d5cfee', '#9d93c9', '#6d62a0']);
  ctx.strokeStyle = '#6a5fa3'; const n = 20, st = 2*Math.PI/n;
  for (const q of [r, r - 4.5]){ ctx.lineWidth = 2.2; for (let i = 0; i < n; i++){ const l = st*(0.2 + 0.66*huelle); ctx.beginPath(); ctx.arc(x, y, Math.max(1, q), i*st, i*st + l); ctx.stroke(); } }
  ctx.restore();
}
function centrosom(ctx, x, y, alpha = 1){
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = 'rgba(150,100,30,0.75)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let i = 0; i < 14; i++){ const a = i*Math.PI/7; ctx.moveTo(x + Math.cos(a)*7, y + Math.sin(a)*7); ctx.lineTo(x + Math.cos(a)*18, y + Math.sin(a)*18); } ctx.stroke();
  for (const r of [0.5, 2.07]){ ctx.save(); ctx.translate(x, y); ctx.rotate(r); const g = ctx.createLinearGradient(0, -3.5, 0, 3.5); g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#b06f12'); ctx.fillStyle = g; ctx.strokeStyle = '#7c4d05'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.roundRect(-8, -3.5, 16, 7, 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
/* Spindel zwischen den Polen A und B; ziele: [[x, y, pol 0|1], …] Ansatzstellen; breit: Pole der Pflanzenzelle */
function spindel(ctx, A, B, alpha, ziele, breit = 0){
  if (alpha <= 0.01) return; ctx.save(); ctx.globalAlpha *= alpha;
  const mx = (A[0] + B[0])/2, my = (A[1] + B[1])/2, dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy/l, ny = dx/l;
  ctx.strokeStyle = 'rgba(120,105,60,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (const w of [-1, -0.72, -0.4, -0.1, 0.25, 0.55, 0.86, 1.1]){ const q = w*l*0.5, e = breit*w; ctx.moveTo(A[0] + nx*e, A[1] + ny*e); ctx.quadraticCurveTo(mx + nx*q, my + ny*q, B[0] + nx*e, B[1] + ny*e); } ctx.stroke();
  ctx.strokeStyle = '#a8781c'; ctx.lineWidth = 2.2; ctx.beginPath();
  for (const [x, y, pol] of ziele){ const P = pol ? B : A, e = klemm(((x - P[0])*nx + (y - P[1])*ny)*0.6, -breit, breit); ctx.moveTo(P[0] + nx*e, P[1] + ny*e); ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
}

/* ====================================================================== Mitose, t = 0 … 10
   Ursprung = Zellmitte, Platzbedarf etwa ±290 × ±195. o: {pflanze, repl (0 … 1, nur bei t = 0)} */
const MITOSE_PHASEN = [['Interphase', 0], ['Prophase', 1], ['Metaphase', 3.2], ['Anaphase', 5.2], ['Telophase', 6.8], ['Zytokinese', 8.2]];
const phaseVon = (P, t) => { let i = 0; P.forEach((p, j) => { if (t >= p[1]) i = j; }); return i; };
const PLATTE_Y = [-100, 38, 112, -30];                  // Lage in der Äquatorialebene
const PRO = [[-52, -46, 0.7], [44, -40, -0.6], [-30, 48, -1], [48, 40, 0.5]];
function mitoseBild(ctx, t, o = {}){
  const pf = o.pflanze, repl = o.repl ?? 1;
  const R = pf ? 0 : spur(t, [[5, 190], [6.8, 172], [9, 140]]), d = pf ? 0 : spur(t, [[5, 0], [6.8, 62], [9.2, 146]]), p = spur(t, [[7.6, 0], [9.4, 1]]), DE = pf ? 138 : 146;
  if (pf) pflanzenzelle(ctx, {x: 0, y: 0, a: 280, b: 186, platte: spur(t, [[7.2, 0], [9.6, 1]])}); else zelle(ctx, {x: 0, y: 0, R, d, p});
  const auf = 1 - spur(t, [[2.2, 0], [3.1, 1]]), zu = spur(t, [[7.4, 0], [9, 1]]), KR = pf ? 88 : 92, kr2 = 58;
  zellkern(ctx, 0, 0, KR, auf);
  const nx = t < 6.8 ? 0 : spur(t, [[6.8, 120], [8.6, DE]]); if (zu > 0) for (const s of [-1, 1]) zellkern(ctx, s*nx, 0, kr2, zu);
  const px = spur(t, pf ? [[1.4, 100], [3, 168], [5.4, 168], [7, 200]] : [[1, 0], [3, 152], [5.2, 158], [6.8, 196], [9, 224]]), w = pf ? 0 : spur(t, [[1, 1], [3, 0]]);
  const A = [-px - 9*w, -112*w], B = [px + 9*w, -112*w - 6*w];
  const k = spur(t, [[1, 0], [2.9, 1], [7, 1], [9.2, 0]]), an = spur(t, [[5.2, 0], [6.9, 1]]), pl = spur(t, [[2.8, 0], [4.3, 1]]), ziele = [], bilder = [];
  SATZ.forEach((c, i) => { for (const s of [-1, 1]){
    const x0 = lerp(PRO[i][0], 0, pl), y0 = lerp(PRO[i][1], PLATTE_Y[i], pl), x = x0 + s*an*122, y = lerp(y0, y0*0.68, an);
    const q = {x, y, rot: lerp(PRO[i][2], 0, pl), seite: s, spreiz: 1 - 0.8*an, zug: an > 0 ? s : 0, biege: 0.95*spur(t, [[5.2, 0], [5.9, 1], [7.2, 0.9], [8.4, 0.4]]), k, kern: t < 5 ? {x: 0, y: 0, r: KR} : {x: s*nx, y: 0, r: kr2}, kino: pl > 0.5 && t < 7.2, teil: s > 0 ? repl : 1, alpha: s > 0 && repl <= 0 ? 0 : 1};
    if (t > 7){ const f = spur(t, [[7, 0], [8.8, 1]]); q.x = lerp(x, s*nx, f*0.7); q.y = lerp(y, y*0.45, f); }
    ziele.push([q.x + s*6*Math.cos(q.rot), q.y + s*6*Math.sin(q.rot), s > 0 ? 1 : 0]); bilder.push([c, q]); } });
  const sa = spur(t, [[1.6, 0], [3, 1], [7, 1], [8, 0]]);
  spindel(ctx, A, B, sa, t > 3 ? ziele : [], pf ? 70 : 0);
  if (!pf){ centrosom(ctx, ...A); centrosom(ctx, ...B); }
  for (const [c, q] of bilder) chromatid(ctx, c, q);
  return {A, B, bilder, KR, nx, R, d};
}

/* ====================================================================== Meiose, t = 0 … 14
   Ursprung = Mitte der Ausgangszelle, Platzbedarf etwa ±290 × ±200. o: {andere (kurzes Paar umgekehrt angeordnet), ohneCO} */
const MEIOSE_PHASEN = [['Interphase', 0], ['Prophase I', 1], ['Metaphase I', 4.2], ['Anaphase I', 5.6], ['Telophase I', 6.9], ['Prophase II', 8.1], ['Metaphase II', 9], ['Anaphase II', 10.3], ['Telophase II', 11.6]];
const PRO1 = [[-54, -36, 0.8], [46, -46, -0.7], [-22, 52, -0.9], [52, 34, 0.6]];
function meioseBild(ctx, t, o = {}){
  const eins = t < 8, D1 = 146, D2 = 98;
  const R = spur(t, [[5.6, 190], [6.9, 172], [8, 138]]), d = spur(t, [[5.6, 0], [6.9, 66], [8, D1]]), p = spur(t, [[7, 0], [8, 1]]);
  const R2 = spur(t, [[10.3, 138], [11.6, 116], [13.2, 92]]), d2 = spur(t, [[10.3, 0], [11.6, 50], [13.2, D2]]), p2 = spur(t, [[11.9, 0], [13.2, 1]]);
  if (eins) zelle(ctx, {x: 0, y: 0, R, d, p}); else for (const s of [-1, 1]) zelle(ctx, {x: s*D1, y: 0, R: R2, d: d2, p: p2, rot: Math.PI/2});
  zellkern(ctx, 0, 0, 92, 1 - spur(t, [[3.4, 0], [4.2, 1]]));
  const zu = spur(t, [[12, 0], [13.4, 1]]); if (zu > 0) for (const a of [-1, 1]) for (const b of [-1, 1]) zellkern(ctx, a*D1, b*D2, 44, zu);
  const k = spur(t, [[1, 0], [2.3, 1], [6.9, 1], [7.7, 0.93], [8.2, 0.93], [8.9, 1], [11.6, 1], [13.6, 0]]), paar = spur(t, [[1.8, 0], [2.7, 1]]), pl = spur(t, [[3.6, 0], [4.5, 1]]);
  const an1 = spur(t, [[5.7, 0], [6.9, 1]]), m1 = spur(t, [[6.9, 0], [8, 1]]), pl2 = spur(t, [[8.1, 0], [9.2, 1]]), an2 = spur(t, [[10.3, 0], [11.6, 1]]), m2 = spur(t, [[11.6, 0], [13, 1]]);
  const co = o.ohneCO ? 0 : 1, kreuz = co*spur(t, [[2.6, 0], [3.1, 1], [5.6, 1], [6.1, 0]]), tausch = co*spur(t, [[3, 0], [3.5, 1]]);
  const items = [], z1 = [], z2 = {'-1': [], '1': []};
  SATZ.forEach((c, i) => {
    const lang = i < 2, mutter = i % 2 === 0, pol = (mutter ? -1 : 1)*(!lang && o.andere ? -1 : 1);
    const px = lang ? -38 : 46, py = lang ? -16 : 32, prot = lang ? 0.18 : -0.25, h = 21;
    const y1 = lang ? -52 : 74;
    // Prophase I: suchen, paaren; Metaphase I: Paare zu beiden Seiten der Äquatorialebene
    let x = lerp(lerp(PRO1[i][0], px + pol*h*Math.cos(prot), paar), pol*h, pl), y = lerp(lerp(PRO1[i][1], py + pol*h*Math.sin(prot), paar), y1, pl), rot = lerp(lerp(PRO1[i][2], prot, paar), 0, pl);
    x += pol*an1*103; y = lerp(y, y1*0.62, an1);
    x = lerp(x, pol*D1, m1); y = lerp(y, lang ? -30 : 30, m1); rot = lerp(rot, lang ? 0.5 : -0.4, m1);
    // Meiose II: Äquatorialebene liegt quer
    const x2 = pol*D1 + (lang ? -34 : 48); x = lerp(x, x2, pl2); y = lerp(y, 0, pl2); rot = lerp(rot, Math.PI/2, pl2);
    for (const s of [-1, 1]){
      const innen = s === -pol, sy = s*an2*78;
      const q = {x, y: y + sy, rot, seite: s, spreiz: 1 - 0.8*an2, zug: an2 > 0 ? s : an1 > 0 && m1 < 1 ? pol : 0, biege: an2 > 0 ? 0.95*spur(t, [[10.3, 0], [10.9, 1], [12.2, 0.8], [13, 0.3]]) : 0.75*spur(t, [[5.7, 0], [6.2, 1], [6.9, 0.9], [7.7, 0]]), k,
        kern: t < 6 ? {x: 0, y: 0, r: 92} : t < 10 ? {x: pol*D1, y: 0, r: 60} : {x: pol*D1, y: s*D2, r: 44}, kino: (pl > 0.5 && t < 7) || (pl2 > 0.6 && t < 12)};
      if (m2 > 0){ q.x = lerp(q.x, pol*D1 + (lang ? -14 : 18), m2); q.y = lerp(q.y, s*D2, m2); }
      if (lang && innen){ q.kreuz = -pol*25*kreuz; q.tausch = tausch; }
      items.push([c, q, {pol, s, lang, mutter}]);
      if (eins){ if (s === pol) z1.push([q.x, q.y, pol > 0 ? 1 : 0]); } else z2[pol].push([q.x, q.y + s*6, s > 0 ? 1 : 0]);
    }
  });
  const c1 = spur(t, [[1, 0], [3.8, 155], [5.6, 158], [6.9, 200], [8, 222]]), w1 = spur(t, [[1, 1], [3.8, 0]]), A = [-c1 - 9*w1, -112*w1], B = [c1 + 9*w1, -118*w1];
  if (eins){ spindel(ctx, A, B, spur(t, [[2.4, 0], [4.2, 1], [6.8, 1], [7.6, 0]]), t > 4 ? z1 : []); centrosom(ctx, ...A); centrosom(ctx, ...B); }
  else for (const s of [-1, 1]){ const e = spur(t, [[8, 0], [9, 1]]), c2 = spur(t, [[9, 108], [10.3, 108], [11.6, 138], [13.2, 156]]), P = [lerp(s*222, s*D1, e), -c2*e], Q = [lerp(s*222, s*D1, e), c2*e];
    spindel(ctx, P, Q, spur(t, [[8.2, 0], [9, 1], [11.6, 1], [12.4, 0]]), t > 9 ? z2[s] : []); centrosom(ctx, ...P); centrosom(ctx, ...Q); }
  items.forEach(([c, q]) => chromatid(ctx, c, q));
  return {items, A, B};
}

/* ---------- Kleinteile für die Seiten ---------- */
function kasten(ctx, x, y, b, h){ ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, b, h, 8); ctx.fill(); }
function phasenliste(ctx, x, y, b, namen, an, hoch = 34){
  namen.forEach((s, i) => { const z = y + i*hoch; ctx.fillStyle = i === an ? 'rgba(240,136,62,0.94)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(x, z - hoch/2 + 2.5, b, hoch - 5, 5); ctx.fill(); text(ctx, s, x + 14, z + 1, {px: 15.5, farbe: i === an ? '#1b1207' : '#cbd8e6'}); });
}
const bildIn = (ctx, x, y, s, f) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const r = f(); ctx.restore(); return r; };
function pfeil(ctx, x1, y1, x2, y2, farbe = '#cbd8e6', d = 3){ const a = Math.atan2(y2 - y1, x2 - x1); linie(ctx, [[x1, y1], [x2 - Math.cos(a)*6, y2 - Math.sin(a)*6]], farbe, d); ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - 0.45)*13, y2 - Math.sin(a - 0.45)*13); ctx.lineTo(x2 - Math.cos(a + 0.45)*13, y2 - Math.sin(a + 0.45)*13); ctx.fill(); }
