/* Löslichkeit von Stoffen
   Vier Szenen im Stil der Erklärvideos (dunkler Hintergrund, Beschriftungsschilder, glänzende Teilchen):
   A  Kupfersulfat portionsweise in 100 g Wasser lösen, mit Teilchenlupe
   B  Löslichkeiten verschiedener Stoffe im Vergleich
   C  Löslichkeitskurven zum Ausprobieren (Temperatur und Masse einstellen)
   D  Einen Alaunkristall in einer gesättigten Lösung wachsen lassen, mit Teilchenlupe */
{
const $ = id => document.getElementById(id);
const zufall = (a, b) => a + Math.random()*(b - a);
const lerp = (a, b, t) => a + (b - a)*t;
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const glatt = t => t*t*(3 - 2*t);
function zahl(x, st = 1){
  const r = Math.round(x*10**st)/10**st;
  return (Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : String(r)).replace('.', ',');
}
function leinwand(id, W, H){
  const cv = $(id), ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return {cv, ctx};
}

/* ---------- Löslichkeitsdaten (g Stoff pro 100 g Wasser, 0 bis 100 °C in 10-°C-Schritten) ---------- */
function spline(ys){ // monotone kubische Interpolation (Fritsch-Carlson)
  const n = ys.length, dx = 10, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i+1] - ys[i])/dx);
  m[0] = d[0]; m[n-1] = d[n-2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i-1]*d[i] <= 0 ? 0 : (d[i-1] + d[i])/2;
  for (let i = 0; i < n - 1; i++){
    if (d[i] === 0){ m[i] = m[i+1] = 0; continue; }
    const a = m[i]/d[i], b = m[i+1]/d[i], s = a*a + b*b;
    if (s > 9){ const t = 3/Math.sqrt(s); m[i] = t*a*d[i]; m[i+1] = t*b*d[i]; }
  }
  return T => {
    const u = klemm(T/dx, 0, n - 1 - 1e-9), i = Math.floor(u), t = u - i;
    return (2*t**3 - 3*t**2 + 1)*ys[i] + (t**3 - 2*t**2 + t)*dx*m[i] + (-2*t**3 + 3*t**2)*ys[i+1] + (t**3 - t**2)*dx*m[i+1];
  };
}
const STOFFE = {
  kno3:   {name: 'Kaliumnitrat', farbe: '#3fbf6f', L: spline([13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110, 138, 169, 202, 246]), lab: {T: 95, dx: -10, dy: -4, re: false}},
  nacl:   {name: 'Kochsalz',     farbe: '#4aa3ff', L: spline([35.7, 35.8, 36.0, 36.3, 36.6, 37.0, 37.3, 37.8, 38.4, 39.0, 39.8]), lab: {T: 92, dx: 0, dy: -10, re: false}},
  alaun:  {name: 'Alaun',        farbe: '#f0883e', L: spline([6, 8.5, 12, 16.5, 24, 36, 58, 100, 180, 320, 500]), lab: {T: 68, dx: -10, dy: 0, re: false}},
  zucker: {name: 'Rohrzucker',   farbe: '#f2e05a', L: spline([179, 190, 204, 219, 238, 260, 287, 320, 362, 415, 487]), lab: {T: 24, dx: 0, dy: -18, re: true}}
};
window.LOESLICHKEIT = STOFFE; // zum Nachrechnen in der Konsole

/* ---------- Zeichenbausteine ---------- */
const K_BLAU = ['#a8dcff', '#2f86e0', '#14508f'];
const K_WEISS = ['#ffffff', '#d3dce6', '#8392a3'];
const F_STOFF = ['#fff1d6', '#f5a54a', '#a9511a'];
function kugelF(ctx, x, y, r, f){
  const g = ctx.createRadialGradient(x - r*0.35, y - r*0.4, r*0.1, x, y, r);
  g.addColorStop(0, f[0]); g.addColorStop(0.35, f[1]); g.addColorStop(1, f[2]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function kristall(ctx, x, y, s, rot, f){
  if (s <= 0.2) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(-s, -s*0.3); ctx.lineTo(-s*0.3, -s*0.85); ctx.lineTo(s*0.85, -s*0.5); ctx.lineTo(s, s*0.35); ctx.lineTo(s*0.3, s*0.85); ctx.lineTo(-s*0.8, s*0.5); ctx.closePath();
  ctx.fillStyle = f[1]; ctx.fill();
  ctx.strokeStyle = f[2]; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s, -s*0.3); ctx.lineTo(-s*0.3, -s*0.85); ctx.lineTo(s*0.85, -s*0.5); ctx.lineTo(s*0.1, 0); ctx.closePath();
  ctx.fillStyle = f[0]; ctx.globalAlpha = 0.85; ctx.fill();
  ctx.restore();
}
/* Haufen-Plätze: unten zuerst, zur Mitte hin höher (wie ein Schüttkegel) */
function haufen(cx, unten, hw, n, s){
  const sl = [];
  for (let k = 0; k < 40; k++){
    const y = unten - k*s*0.55;
    for (let x = cx - hw + (k % 2)*s*0.45; x <= cx + hw; x += s*0.9)
      sl.push({x: x + zufall(-1.5, 1.5), y: y + zufall(-1, 1), rot: zufall(0, 6.28), s: s*zufall(0.5, 0.65), sc: Math.abs(x - cx)/hw + k*0.2 + zufall(0, 0.05)});
  }
  sl.sort((a, b) => a.sc - b.sc);
  const r = sl.slice(0, n);
  r.zeichenReihe = r.map((p, i) => i).sort((a, b) => r[b].y - r[a].y);
  return r;
}
function haufenZeichnen(ctx, slots, n, farbe, ausser){
  for (const i of slots.zeichenReihe){
    if (i >= n || (ausser && ausser.has(i))) continue;
    const p = slots[i]; kristall(ctx, p.x, p.y, p.s, p.rot, farbe);
  }
}
function becher(ctx, b, fuell, farbe){
  if (fuell != null){
    ctx.fillStyle = farbe;
    ctx.beginPath(); ctx.moveTo(b.l + 2, fuell); ctx.lineTo(b.r - 2, fuell); ctx.lineTo(b.r - 2, b.u - 9);
    ctx.quadraticCurveTo(b.r - 2, b.u - 2, b.r - 9, b.u - 2); ctx.lineTo(b.l + 9, b.u - 2); ctx.quadraticCurveTo(b.l + 2, b.u - 2, b.l + 2, b.u - 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(b.l + 2, fuell); ctx.lineTo(b.r - 2, fuell); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(b.l + 8, b.o + 14, 8, b.u - b.o - 30);
  ctx.strokeStyle = 'rgba(215,232,250,0.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(b.l - 7, b.o - 2); ctx.quadraticCurveTo(b.l, b.o, b.l, b.o + 8); ctx.lineTo(b.l, b.u - 9);
  ctx.quadraticCurveTo(b.l, b.u, b.l + 9, b.u); ctx.lineTo(b.r - 9, b.u); ctx.quadraticCurveTo(b.r, b.u, b.r, b.u - 9); ctx.lineTo(b.r, b.o + 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(215,232,250,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let i = 1; i <= 4; i++){ const y = b.u - (b.u - b.o)*i/5; ctx.moveTo(b.r - 22, y); ctx.lineTo(b.r - 8, y); }
  ctx.stroke();
}
/* Lupe: Kreis mit Teilchenansicht, gestrichelte Linien zur Stelle im Becherglas */
function lupe(ctx, L, px, py, zeichne){
  const a = Math.atan2(py - L.cy, px - L.cx), d = Math.hypot(px - L.cx, py - L.cy), w = Math.acos(Math.min(1, L.R/d));
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(px, py); ctx.lineTo(L.cx + L.R*Math.cos(a + w), L.cy + L.R*Math.sin(a + w));
  ctx.moveTo(px, py); ctx.lineTo(L.cx + L.R*Math.cos(a - w), L.cy + L.R*Math.sin(a - w));
  ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(L.cx, L.cy, L.R, 0, 7); ctx.clip();
  ctx.fillStyle = '#0a1a2c'; ctx.fillRect(L.cx - L.R, L.cy - L.R, 2*L.R, 2*L.R);
  zeichne(); ctx.restore();
  ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(L.cx, L.cy, L.R, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(L.cx, L.cy, L.R - 3.5, 0, 7); ctx.stroke();
}
function legende(ctx, x, y, eintraege){
  ctx.save(); ctx.font = '600 13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; ctx.textBaseline = 'middle';
  for (const [art, text] of eintraege){
    if (art === 'w') Szene.kugel(ctx, x + 7, y, 7); else kugelF(ctx, x + 7, y, 7, F_STOFF);
    ctx.fillStyle = '#e6eef7'; ctx.fillText(text, x + 20, y + 1);
    x += 30 + ctx.measureText(text).width;
  }
  ctx.restore();
}

/* ---------- Teilchenwelt für die Lupen ----------
   Typen: w Wasserteilchen, s gelöstes Stoffteilchen (beide beweglich),
   k fallender Kristallsplitter (geführt), a Teilchen auf dem Weg zum Gitterplatz, g Teilchen im Kristallgitter. */
const R_T = 8.5;
function welt(cx, cy, R){ return {cx, cy, R, t: [], acc: 0}; }
const beweglich = p => p.typ === 'w' || p.typ === 's';
function weltSchritt(W){
  const dt = 1/60, T = W.t, d0 = 2*R_T + 1.5;
  for (const p of T){
    if (beweglich(p)){
      p.vx = p.vx*0.9 + zufall(-1, 1)*20; p.vy = p.vy*0.9 + zufall(-1, 1)*20;
      p.x += p.vx*dt; p.y += p.vy*dt;
    } else if (p.typ === 'k'){ p.x += p.vx*dt; p.y += p.vy*dt; }
    else if (p.typ === 'a'){
      const dx = p.zx - p.x, dy = p.zy - p.y, d = Math.hypot(dx, dy), v = 75*dt;
      if (d <= v){ p.x = p.zx; p.y = p.zy; p.typ = 'g'; } else { p.x += dx/d*v; p.y += dy/d*v; }
    }
    if (p.weg) p.alpha = Math.max(0, (p.alpha ?? 1) - dt*2);
  }
  for (let it = 0; it < 2; it++){
    for (let i = 0; i < T.length; i++){
      const a = T[i], ab = beweglich(a);
      for (let j = i + 1; j < T.length; j++){
        const b = T[j], bb = beweglich(b);
        if (!ab && !bb) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        if (dx > d0 || dx < -d0 || dy > d0 || dy < -d0) continue;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d >= d0) continue;
        const u = (d0 - d)/d;
        if (ab && bb){ a.x -= dx*u*0.5; a.y -= dy*u*0.5; b.x += dx*u*0.5; b.y += dy*u*0.5; }
        else if (ab){ a.x -= dx*u; a.y -= dy*u; }
        else { b.x += dx*u; b.y += dy*u; }
      }
    }
    for (const p of T){
      if (!beweglich(p)) continue;
      const dx = p.x - W.cx, dy = p.y - W.cy, d = Math.hypot(dx, dy) || 0.01, m = W.R - R_T - 1;
      if (d > m){
        p.x = W.cx + dx/d*m; p.y = W.cy + dy/d*m;
        const vn = (p.vx*dx + p.vy*dy)/d; if (vn > 0){ p.vx -= 2*vn*dx/d; p.vy -= 2*vn*dy/d; }
      }
    }
  }
  W.t = T.filter(p => !(p.weg && p.alpha <= 0));
}
function weltLauf(W, dt){ W.acc = Math.min(W.acc + dt, 3/60); while (W.acc >= 1/60){ weltSchritt(W); W.acc -= 1/60; } }
function wasserFuellen(W, n){
  for (let i = 0; i < n; i++){
    const a = zufall(0, 6.28), r = Math.sqrt(Math.random())*(W.R - 12);
    W.t.push({typ: 'w', x: W.cx + Math.cos(a)*r, y: W.cy + Math.sin(a)*r, vx: 0, vy: 0});
  }
  for (let i = 0; i < 120; i++) weltSchritt(W);
}
function weltZeichnen(ctx, W){
  for (const p of W.t) if (p.typ === 'w'){ ctx.globalAlpha = p.alpha ?? 1; Szene.kugel(ctx, p.x, p.y, R_T); }
  ctx.globalAlpha = 1;
  for (const p of W.t) if (p.typ !== 'w') kugelF(ctx, p.x, p.y, R_T, F_STOFF);
}
/* Gitterplätze am Boden der Lupe, unterste Reihe zuerst, von der Mitte nach außen */
function bodenGitter(L, reihen, versatz = 0){
  const s = [], d = 18;
  for (let j = 0; j < reihen; j++){
    const y = L.cy + L.R - 13 - versatz - j*d*0.95;
    const hw = Math.sqrt(Math.max(0, L.R*L.R - (y - L.cy)**2)) - 12;
    const off = (j % 2) ? d/2 : 0;
    for (let i = -12; i <= 12; i++){ const x = L.cx + i*d + off; if (Math.abs(x - L.cx) <= hw) s.push({x, y, j, k: j*100 + Math.abs(x - L.cx)}); }
  }
  return s.sort((a, b) => a.k - b.k);
}

/* ======================================================================
   A  Kupfersulfat portionsweise lösen
   ====================================================================== */
const A = (() => {
  const {cv, ctx} = leinwand('versuchA', 720, 420);
  const W = 720, H = 420, BODEN = 392, B = {l: 180, r: 340, o: 130, u: 390}, FUELL = 205;
  const MAXG = 31.7, PORTION = 5, VORRAT = 60, KRIST = 8;
  const UHR = {x: 88, y: 390}, LU = {cx: 572, cy: 205, R: 136};
  const RUHE = {x: 120, y: 368, w: -0.12};          // Spatel liegt neben dem Uhrglas
  const UEBER = {x: 255, y: 112, w: 0.55};          // Spatel über dem Becherglas, gekippt
  const uhrSlots = haufen(UHR.x, UHR.y - 9, 38, VORRAT, 7);
  const bkSlots = haufen((B.l + B.r)/2, B.u - 7, (B.r - B.l)/2 - 16, 260, 7);
  const lgSlots = bodenGitter(LU, 4);
  let S;

  function neu(){
    S = {zug: 0, gel: 0, farbe: 0, fall: [], spuren: [], nBk: 0, aktiv: false, t: 0, n: null,
         welt: welt(LU.cx, LU.cy, LU.R), lsN: 0, lgN: 0, beschr: S ? S.beschr : true};
    wasserFuellen(S.welt, 92);
    ui(); text();
  }
  function zugeben(){
    if (S.aktiv || S.zug >= VORRAT) return;
    const vorher = S.gel;
    S.zug += PORTION; S.gel = Math.min(MAXG, S.zug);
    const nLoes = Math.round(KRIST*(S.gel - vorher)/PORTION);
    S.aktiv = true; S.t = 0; S.n = {nLoes, gespawnt: false};
    // Lupe: ein kleiner Kristallsplitter aus vier Teilchen sinkt herab
    const ziel = Math.round(S.gel/PORTION*4), neuS = ziel - S.lsN; S.lsN = ziel;
    const x0 = LU.cx + zufall(-35, 35), y0 = LU.cy - LU.R + 30;
    for (let i = 0; i < 4; i++){
      const p = {typ: 'k', x: x0 + (i % 2)*18 - 9, y: y0 - (i >> 1)*18, vx: 0, vy: 48, vx0: 0, vy0: 0, verz: 1.6 + i*0.4};
      if (i >= neuS){ const sl = lgSlots[Math.min(S.lgN++, lgSlots.length - 1)]; p.zx = sl.x; p.zy = sl.y; }
      S.welt.t.push(p);
    }
    ui(); text();
  }
  function spatelPos(t){
    if (t < 0.7){ const f = glatt(t/0.7); return {x: lerp(RUHE.x, UEBER.x, f), y: lerp(RUHE.y, UEBER.y, f) - Math.sin(f*Math.PI)*60, w: lerp(RUHE.w, 0, f), voll: true}; }
    if (t < 1.0){ const f = glatt((t - 0.7)/0.3); return {x: UEBER.x, y: UEBER.y, w: lerp(0, UEBER.w, f), voll: f < 0.5}; }
    if (t < 1.7){ const f = glatt((t - 1.0)/0.7); return {x: lerp(UEBER.x, RUHE.x, f), y: lerp(UEBER.y, RUHE.y, f) - Math.sin(f*Math.PI)*60, w: lerp(UEBER.w, RUHE.w, f), voll: false}; }
    return {...RUHE, voll: false};
  }
  function update(dt){
    if (S.aktiv){
      S.t += dt;
      if (!S.n.gespawnt && S.t >= 0.85){
        S.n.gespawnt = true;
        for (let i = 0; i < KRIST; i++){
          const loest = i < S.n.nLoes;
          const c = {x: UEBER.x + 40 + zufall(-8, 8), y: UEBER.y + 8, vy: zufall(0, 40), s: zufall(3.4, 4.4), rot: zufall(0, 6.28), loest};
          if (!loest){ c.slot = S.nBk + S.fall.filter(f => !f.loest).length; }
          S.fall.push(c);
        }
      }
      if (S.t > 2.2 && S.fall.length === 0) S.aktiv = false, ui(), text();
    }
    for (const c of S.fall){
      if (c.y < FUELL){ c.vy += 700*dt; }
      else {
        c.vy = lerp(c.vy, c.loest ? 45 : 85, 0.12);
        if (c.loest){
          c.s -= dt*2.6;
          if (Math.random() < 0.6) S.spuren.push({x: c.x + zufall(-3, 3), y: c.y, a: 0.45, vx: zufall(-12, 12)});
        } else {
          const sl = bkSlots[Math.min(c.slot, bkSlots.length - 1)];
          c.x += (sl.x - c.x)*Math.min(1, 2.2*dt);
          if (c.y >= sl.y){ c.fertig = true; S.nBk = Math.max(S.nBk, c.slot + 1); }
        }
      }
      c.y += c.vy*dt; c.rot += dt*1.5;
      if (c.loest && c.s <= 0.3) c.fertig = true;
    }
    S.fall = S.fall.filter(c => !c.fertig);
    for (const p of S.spuren){ p.a -= dt*0.35; p.x += p.vx*dt; p.y += zufall(-10, 10)*dt; }
    S.spuren = S.spuren.filter(p => p.a > 0);
    if (S.t > 0.9 || !S.aktiv){ const z = S.gel; S.farbe += klemm(z - S.farbe, -dt*6, dt*6); }
    // Lupe
    for (const p of S.welt.t){
      if (p.typ !== 'k') continue;
      p.verz -= dt;
      if (p.y > LU.cy + 10) p.vy = Math.max(10, p.vy*0.97);
      if (p.verz <= 0){
        if (p.zx != null) p.typ = 'a';
        else { p.typ = 's'; p.vx = zufall(-40, 40); p.vy = zufall(-40, 40); }
      }
    }
    weltLauf(S.welt, dt);
  }
  function draw(){
    Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
    // Uhrglas mit Kupfersulfat
    ctx.fillStyle = 'rgba(215,232,250,0.25)'; ctx.strokeStyle = 'rgba(215,232,250,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(UHR.x, UHR.y - 5, 52, 7, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
    haufenZeichnen(ctx, uhrSlots, VORRAT - S.zug - (S.aktiv && S.t < 0.85 ? 0 : 0), K_BLAU);
    // Becherglas
    const f = S.farbe/MAXG;
    becher(ctx, B, FUELL, `rgba(${lerp(150, 22, f)|0},${lerp(195, 105, f)|0},${lerp(240, 212, f)|0},${lerp(0.2, 0.8, f)})`);
    for (const p of S.spuren){ ctx.fillStyle = `rgba(40,130,230,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, 7); ctx.fill(); }
    haufenZeichnen(ctx, bkSlots, S.nBk, K_BLAU);
    for (const c of S.fall) kristall(ctx, c.x, c.y, c.s, c.rot, K_BLAU);
    // Glasstab beim Umrühren
    if (S.aktiv && S.t > 1.0){
      const ph = (S.t - 1.0)*7, cx = (B.l + B.r)/2;
      const x1 = cx + Math.cos(ph)*45, x0 = cx + Math.cos(ph)*15;
      ctx.strokeStyle = 'rgba(225,240,255,0.75)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, 70); ctx.lineTo(x1, B.u - 18); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // Spatel
    const sp = S.aktiv ? spatelPos(S.t) : {...RUHE, voll: false};
    ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(sp.w);
    const mg = ctx.createLinearGradient(0, -3, 0, 3); mg.addColorStop(0, '#eef2f6'); mg.addColorStop(1, '#8b96a2');
    ctx.fillStyle = mg; ctx.fillRect(-70, -2.5, 100, 5);
    ctx.beginPath(); ctx.ellipse(38, 0, 14, 5.5, 0, 0, 7); ctx.fill();
    if (sp.voll){ for (let i = 0; i < 5; i++) kristall(ctx, 32 + i*3, -5 - (i % 2)*2, 3.5, i, K_BLAU); }
    ctx.restore();
    // Beschriftung
    const satt = S.zug > MAXG;
    if (S.beschr){
      Szene.marke(ctx, UHR.x - 10, UHR.y - 16, 24, 318, 'Kupfersulfat', true, W);
      Szene.marke(ctx, B.l + 30, FUELL + 35, B.l - 14, 175, satt ? 'gesättigte Lösung' : S.zug > 0 ? 'Lösung' : 'Wasser', false, W);
      if (S.nBk > 0) Szene.marke(ctx, (B.l + B.r)/2 - 20, B.u - 10, B.l - 14, 255, 'Bodenkörper', false, W);
    }
    Szene.schild(ctx, 12, 12, 'Wasser: 100 g · 20 °C');
    Szene.schild(ctx, 12, 40, `zugegeben: ${zahl(S.zug)} g`);
    Szene.schild(ctx, 12, 68, `gelöst: ${zahl(Math.min(S.zug, MAXG))} g`);
    if (satt) Szene.schild(ctx, 12, 96, `Bodenkörper: ${zahl(S.zug - MAXG)} g`, Szene.ORANGE);
    // Lupe
    lupe(ctx, LU, B.l + 100, B.u - 34, () => weltZeichnen(ctx, S.welt));
    Szene.schild(ctx, LU.cx - 66, 22, 'Teilchenebene (Modell)');
    legende(ctx, 432, 372, [['w', 'Wasserteilchen'], ['s', 'Kupfersulfat-Teilchen']]);
  }
  function text(){
    let t;
    if (S.zug === 0) t = 'Im Becherglas sind 100 g Wasser mit 20 °C. Gib mit dem Spatel blaues Kupfersulfat dazu.';
    else if (S.zug <= MAXG) t = 'Das Kupfersulfat löst sich vollständig. Seine Teilchen lösen sich aus dem Kristall und verteilen sich zwischen den Wasserteilchen. Die Lösung wird immer blauer.';
    else if (S.zug - PORTION < MAXG) t = 'Jetzt löst sich nicht mehr alles: Die Lösung ist gesättigt. In 100 g Wasser lösen sich bei 20 °C nur 31,7 g Kupfersulfat. Der Rest sinkt als Bodenkörper auf den Boden.';
    else t = 'Weiteres Kupfersulfat löst sich nicht mehr. Der Bodenkörper wird größer, die Farbe der gesättigten Lösung bleibt gleich.';
    $('untertitelA').textContent = t;
  }
  function ui(){
    const b = $('zugebenA');
    b.disabled = S.aktiv || S.zug >= VORRAT;
    b.textContent = S.zug >= VORRAT ? 'Vorrat aufgebraucht' : '+ 5 g Kupfersulfat';
    $('beschrA').setAttribute('aria-pressed', S.beschr);
  }
  $('zugebenA').addEventListener('click', zugeben);
  $('neuA').addEventListener('click', neu);
  $('beschrA').addEventListener('click', () => { S.beschr = !S.beschr; ui(); });
  neu();
  return {cv, update, draw};
})();

/* ======================================================================
   B  Löslichkeiten im Vergleich (20 °C)
   ====================================================================== */
const B_ = (() => {
  const {cv, ctx} = leinwand('vergleichB', 720, 400);
  const W = 720, H = 400;
  const DATEN = [
    ['Rohrzucker', 204], ['Kochsalz', 36], ['Kupfersulfat', 31.7], ['Kaliumnitrat', 31.6],
    ['Alaun', 12], ['Gips', 0.2], ['Kalk', 0.001]
  ];
  const X0 = 150, X1 = 640, MAX = 220, Y0 = 52, DY = 44;
  const zustand = DATEN.map(() => ({ziel: 0, w: 0}));
  const box = $('knoepfeB');
  DATEN.forEach(([n], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sec'; b.textContent = n;
    b.addEventListener('click', () => { zustand[i].ziel = 1; b.classList.add('on'); });
    box.appendChild(b);
  });
  $('alleB').addEventListener('click', () => { zustand.forEach(z => z.ziel = 1); box.querySelectorAll('button').forEach(b => b.classList.add('on')); });
  $('resetB').addEventListener('click', () => { zustand.forEach(z => { z.ziel = 0; z.w = 0; }); box.querySelectorAll('button').forEach(b => b.classList.remove('on')); });
  function update(dt){ for (const z of zustand) z.w += klemm(z.ziel - z.w, -dt*2, dt*0.9); }
  function draw(){
    Szene.hintergrund(ctx, 0, 0, W, H, null);
    ctx.font = '600 14px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; ctx.textBaseline = 'middle';
    // Skala
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.fillStyle = '#9fb3c8'; ctx.lineWidth = 1; ctx.textAlign = 'center';
    for (let g = 0; g <= 200; g += 50){
      const x = X0 + (X1 - X0)*g/MAX;
      ctx.beginPath(); ctx.moveTo(x, Y0 - 18); ctx.lineTo(x, Y0 + DY*DATEN.length - 14); ctx.stroke();
      ctx.fillText(g + ' g', x, Y0 + DY*DATEN.length);
    }
    ctx.textAlign = 'left'; ctx.fillStyle = '#e6eef7';
    ctx.fillText('Löslichkeit in g pro 100 g Wasser bei 20 °C', X0, 20);
    DATEN.forEach(([n, v], i) => {
      const y = Y0 + i*DY, z = zustand[i], t = glatt(klemm(z.w, 0, 1));
      ctx.textAlign = 'right'; ctx.fillStyle = '#e6eef7'; ctx.fillText(n, X0 - 12, y);
      const w = Math.max(z.w > 0.01 ? 2 : 0, (X1 - X0)*v/MAX*t);
      const g = ctx.createLinearGradient(0, y - 13, 0, y + 13); g.addColorStop(0, '#7cc4f5'); g.addColorStop(1, '#2f6fb0');
      ctx.fillStyle = g; ctx.fillRect(X0, y - 13, w, 26);
      if (z.w > 0.98){
        ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff';
        const zusatz = v < 0.01 ? '  praktisch unlöslich' : v < 1 ? '  schwer löslich' : '';
        ctx.fillText(zahl(v, 3) + ' g' + zusatz, X0 + w + 10, y);
      } else if (z.ziel === 0){
        ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillText('?', X0 + 10, y);
      }
    });
  }
  return {cv, update, draw};
})();

/* ======================================================================
   C  Löslichkeitskurven
   ====================================================================== */
const C = (() => {
  const {cv, ctx} = leinwand('kurveC', 960, 480);
  const W = 960, H = 480, BODEN = 446, B = {l: 100, r: 290, o: 190, u: 404}, FUELL = 236;
  const PL = {x0: 470, x1: 935, y0: 36, y1: 420};
  const tx = T => PL.x0 + (PL.x1 - PL.x0)*T/100, my = m => PL.y1 - (PL.y1 - PL.y0)*m/250;
  const PRO_KRISTALL = 1.25;
  const slots = haufen((B.l + B.r)/2, B.u - 7, (B.r - B.l)/2 - 14, 210, 9);
  const S = {stoff: 'kno3', T: 20, m: 50, heiz: 0, n: 0, fall: [], demo: null, beschr: true};
  const L = () => STOFFE[S.stoff].L(S.T);
  const zielN = () => Math.round(Math.max(0, S.m - L())/PRO_KRISTALL);
  S.n = zielN();

  /* Beispiel aus dem Text: 60 °C, 110 g, +40 g, Erwärmen bis zum Lösen, Abkühlen */
  function tLoesen(stoff, m){ let a = 0, b = 100; for (let i = 0; i < 40; i++){ const c = (a + b)/2; STOFFE[stoff].L(c) < m ? a = c : b = c; } return (a + b)/2; }
  const T150 = tLoesen('kno3', 150);
  const DEMO = [
    {T: 60, m: 0, d: 1.2, p: 0.6, text: 'Beispiel: 100 g Wasser mit 60 °C. Gleich wird Kaliumnitrat zugegeben.'},
    {m: 110, d: 4, p: 2.5, text: 'Bei 60 °C lösen sich bis zu 110 g Kaliumnitrat in 100 g Wasser. Der Punkt erreicht genau die Kurve: Die Lösung ist gesättigt.'},
    {m: 150, d: 2.5, p: 3, text: 'Weitere 40 g lösen sich nicht mehr. Der Punkt liegt oberhalb der Kurve, 40 g bleiben als Bodenkörper liegen.'},
    {T: T150, d: 4, p: 3, text: `Beim Erwärmen löst sich der Bodenkörper nach und nach. Bei etwa ${Math.round(T150)} °C ist alles gelöst: Der Punkt liegt wieder genau auf der Kurve.`},
    {T: 20, d: 6, p: 3, text: `Beim Abkühlen bilden sich Kristalle. Bei 20 °C bleiben nur 31,6 g gelöst, etwa ${zahl(150 - 31.6, 0)} g Kaliumnitrat kristallisieren aus.`}
  ];
  function demoStart(){
    stoffSetzen('kno3', true); S.heiz = 0;
    S.demo = {i: 0, t: 0, von: {T: S.T, m: S.m}};
    $('untertitelC').textContent = DEMO[0].text; ui();
  }
  function demoStopp(){ if (S.demo){ S.demo = null; text(); ui(); } }
  function stoffSetzen(k, sofort){
    S.stoff = k; S.fall = []; S.n = zielN();
    document.querySelectorAll('[data-stoff]').forEach(b => b.classList.toggle('on', b.dataset.stoff === k));
    text();
  }
  function update(dt){
    if (S.demo){
      const d = S.demo, st = DEMO[d.i];
      d.t += dt;
      const f = glatt(klemm(d.t/st.d, 0, 1));
      if (st.T != null) S.T = lerp(d.von.T, st.T, f);
      if (st.m != null) S.m = lerp(d.von.m, st.m, f);
      if (d.t >= st.d + st.p){
        if (d.i + 1 < DEMO.length){ d.i++; d.t = 0; d.von = {T: S.T, m: S.m}; $('untertitelC').textContent = DEMO[d.i].text; }
        else { S.demo = null; text(); }
        ui();
      }
      syncRegler();
    } else if (S.heiz){
      const vorher = S.T;
      S.T = S.heiz > 0 ? Math.min(100, S.T + 6*dt) : Math.max(20, S.T - 5*dt);
      if (S.T === 100 || S.T === 20) S.heiz = 0, ui();
      if (Math.round(vorher) !== Math.round(S.T)) text();
      syncRegler();
    }
    // Bodenkörper: Kristalle bilden sich in der Lösung und sinken, oder lösen sich auf
    const ziel = zielN();
    if (ziel > S.n){
      const neu = Math.min(ziel - S.n, Math.max(1, Math.round(90*dt)));
      for (let i = 0; i < neu; i++){
        const sl = slots[Math.min(S.n, slots.length - 1)];
        S.fall.push({i: S.n, x: zufall(B.l + 18, B.r - 18), y: zufall(FUELL + 12, B.u - 80), s: 0, sl});
        S.n++;
      }
    } else if (ziel < S.n){
      const weg = Math.min(S.n - ziel, Math.max(1, Math.round(110*dt)));
      S.n -= weg; S.fall = S.fall.filter(c => c.i < S.n);
    }
    for (const c of S.fall){
      c.s = Math.min(c.sl.s, c.s + dt*9);
      c.x += (c.sl.x - c.x)*Math.min(1, 1.6*dt);
      c.y = Math.min(c.sl.y, c.y + 95*dt);
      if (c.y >= c.sl.y && c.s >= c.sl.s) c.fertig = true;
    }
    S.fall = S.fall.filter(c => !c.fertig);
  }
  function draw(){
    Szene.hintergrund(ctx, 0, 0, W, H, null);
    ctx.fillStyle = '#262c34'; ctx.fillRect(0, BODEN, 420, H - BODEN); ctx.fillStyle = '#3a424d'; ctx.fillRect(0, BODEN, 420, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(420, 0, 2, H);
    const st = STOFFE[S.stoff], Lw = L(), heiss = klemm((S.T - 22)/78, 0, 1);
    // Heizplatte
    const hg = ctx.createLinearGradient(0, B.u + 6, 0, BODEN); hg.addColorStop(0, '#d9dee4'); hg.addColorStop(1, '#7b8590');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(60, B.u + 6, 270, BODEN - B.u - 6, 6) : ctx.rect(60, B.u + 6, 270, BODEN - B.u - 6); ctx.fill();
    ctx.fillStyle = `rgb(${lerp(70, 230, heiss)|0},${lerp(76, 60, heiss)|0},${lerp(86, 30, heiss)|0})`; ctx.fillRect(72, B.u, 246, 6);
    if (heiss > 0.05){ const gl = ctx.createRadialGradient(195, B.u, 5, 195, B.u, 150); gl.addColorStop(0, `rgba(255,90,30,${0.35*heiss})`); gl.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = gl; ctx.fillRect(40, B.u - 150, 310, 160); }
    ctx.fillStyle = '#2b323b'; ctx.beginPath(); ctx.arc(300, B.u + 24, 9, 0, 7); ctx.fill();
    ctx.fillStyle = S.heiz > 0 ? '#ff5a3c' : '#55606c'; ctx.beginPath(); ctx.arc(90, B.u + 24, 5, 0, 7); ctx.fill();
    // Becherglas mit Lösung und Bodenkörper
    becher(ctx, B, FUELL, 'rgba(160,200,240,0.2)');
    const fallend = new Set(S.fall.map(c => c.i));
    haufenZeichnen(ctx, slots, S.n, K_WEISS, fallend);
    for (const c of S.fall) kristall(ctx, c.x, c.y, c.s, c.sl.rot, K_WEISS);
    // Thermometer
    const tX = 262, tO = 150, tU = B.u - 40;
    ctx.fillStyle = 'rgba(230,240,250,0.25)'; ctx.strokeStyle = 'rgba(230,240,250,0.8)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(tX - 5, tO, 10, tU - tO, 5) : ctx.rect(tX - 5, tO, 10, tU - tO); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8402f'; ctx.beginPath(); ctx.arc(tX, tU, 8, 0, 7); ctx.fill();
    const sY = lerp(tU - 10, tO + 12, S.T/100); ctx.fillRect(tX - 2, sY, 4, tU - sY);
    // Status
    Szene.schild(ctx, 12, 12, `${st.name} in 100 g Wasser`);
    Szene.schild(ctx, 12, 40, `Temperatur: ${Math.round(S.T)} °C`);
    Szene.schild(ctx, 12, 68, `zugegeben: ${zahl(S.m, 0)} g`);
    Szene.schild(ctx, 12, 96, `gelöst: ${zahl(Math.min(S.m, Lw), 0)} g`);
    const satt = S.m >= Lw - 0.5 && S.m > 0;
    if (S.m > Lw + 0.5) Szene.schild(ctx, 12, 124, `Bodenkörper: ${zahl(S.m - Lw, 0)} g`, Szene.ORANGE);
    Szene.schild(ctx, 12, 152, satt ? 'gesättigte Lösung' : S.m > 0 ? 'nicht gesättigt' : 'reines Wasser', satt ? Szene.ORANGE : '#8fe3a8');
    if (S.beschr){
      if (S.n > 3) Szene.marke(ctx, (B.l + B.r)/2 + 10, B.u - 14, 350, 330, 'Bodenkörper', false, 420);
      Szene.marke(ctx, tX, tO + 30, 350, 175, 'Thermometer', false, 420);
      Szene.marke(ctx, 180, B.u + 20, 210, BODEN + 18, 'Heizplatte', true, 420);
    }
    // Diagramm
    diagramm(Lw, satt);
  }
  function diagramm(Lw, satt){
    const st = STOFFE[S.stoff];
    ctx.save();
    ctx.font = '13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; ctx.textBaseline = 'middle';
    // Bereiche über und unter der gewählten Kurve
    ctx.save(); ctx.beginPath(); ctx.rect(PL.x0, PL.y0, PL.x1 - PL.x0, PL.y1 - PL.y0); ctx.clip();
    ctx.beginPath(); ctx.moveTo(tx(0), my(st.L(0)));
    for (let T = 1; T <= 100; T++) ctx.lineTo(tx(T), my(st.L(T)));
    ctx.lineTo(tx(100), PL.y0 - 300); ctx.lineTo(tx(0), PL.y0 - 300); ctx.closePath();
    ctx.fillStyle = 'rgba(240,136,62,0.10)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx(0), my(st.L(0)));
    for (let T = 1; T <= 100; T++) ctx.lineTo(tx(T), my(st.L(T)));
    ctx.lineTo(tx(100), PL.y1); ctx.lineTo(tx(0), PL.y1); ctx.closePath();
    ctx.fillStyle = 'rgba(63,191,111,0.08)'; ctx.fill();
    ctx.restore();
    // Raster und Achsen
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.fillStyle = '#b8c7d6';
    ctx.textAlign = 'center';
    for (let T = 0; T <= 100; T += 10){ ctx.beginPath(); ctx.moveTo(tx(T), PL.y0); ctx.lineTo(tx(T), PL.y1); ctx.stroke(); ctx.fillText(T, tx(T), PL.y1 + 14); }
    ctx.textAlign = 'right';
    for (let m = 0; m <= 250; m += 50){ ctx.beginPath(); ctx.moveTo(PL.x0, my(m)); ctx.lineTo(PL.x1, my(m)); ctx.stroke(); ctx.fillText(m, PL.x0 - 8, my(m)); }
    ctx.strokeStyle = '#dbe5ef'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(PL.x0, PL.y0 - 10); ctx.lineTo(PL.x0, PL.y1); ctx.lineTo(PL.x1 + 8, PL.y1); ctx.stroke();
    ctx.fillStyle = '#e6eef7'; ctx.font = '600 13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    ctx.textAlign = 'right'; ctx.fillText('Temperatur in °C', PL.x1, PL.y1 + 34);
    ctx.save(); ctx.translate(PL.x0 - 38, (PL.y0 + PL.y1)/2); ctx.rotate(-Math.PI/2); ctx.textAlign = 'center';
    ctx.fillText('Löslichkeit in g pro 100 g Wasser', 0, 0); ctx.restore();
    // Bereichstexte
    ctx.font = 'italic 13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    ctx.fillStyle = 'rgba(255,190,140,0.9)'; ctx.textAlign = 'left';
    ctx.fillText('oberhalb: gesättigt, mit Bodenkörper', tx(st.L(5) > 200 ? 48 : 3), my(242));
    ctx.fillStyle = 'rgba(150,235,180,0.9)'; ctx.textAlign = 'right';
    ctx.fillText('unterhalb: nicht gesättigt, alles gelöst', tx(99), my(st.L(99) > 30 ? 10 : 5) - (S.stoff === 'nacl' ? 0 : 0));
    // Kurven
    ctx.save(); ctx.beginPath(); ctx.rect(PL.x0, PL.y0 - 4, PL.x1 - PL.x0 + 4, PL.y1 - PL.y0 + 4); ctx.clip();
    for (const [k, s] of Object.entries(STOFFE)){
      const aktiv = k === S.stoff;
      ctx.strokeStyle = s.farbe; ctx.globalAlpha = aktiv ? 1 : 0.35; ctx.lineWidth = aktiv ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(tx(0), my(s.L(0)));
      for (let T = 1; T <= 100; T++){ const v = s.L(T); ctx.lineTo(tx(T), my(v)); if (v > 260) break; }
      ctx.stroke();
    }
    ctx.restore();
    ctx.font = '600 14px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    for (const [k, s] of Object.entries(STOFFE)){
      ctx.globalAlpha = k === S.stoff ? 1 : 0.55; ctx.fillStyle = s.farbe;
      ctx.textAlign = s.lab.re ? 'left' : 'right';
      ctx.fillText(s.name, tx(s.lab.T) + s.lab.dx, my(s.L(s.lab.T)) + s.lab.dy);
    }
    ctx.globalAlpha = 1;
    // Messpunkt
    const px = tx(S.T), py = my(Math.min(S.m, 250));
    ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, PL.y1); ctx.moveTo(px, py); ctx.lineTo(PL.x0, py); ctx.stroke(); ctx.setLineDash([]);
    if (S.m > Lw + 0.5 && Lw < 250){
      const ly = my(Lw);
      ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 9, py); ctx.lineTo(px + 9, ly); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 4, py); ctx.lineTo(px + 14, py); ctx.moveTo(px + 4, ly); ctx.lineTo(px + 14, ly); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, ly, 4, 0, 7); ctx.fill();
      ctx.font = '600 13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
      const lab = `Bodenkörper ${zahl(S.m - Lw, 0)} g`;
      const rechts = px < PL.x1 - 150;
      ctx.textAlign = rechts ? 'left' : 'right'; ctx.fillStyle = Szene.ORANGE;
      ctx.fillText(lab, rechts ? px + 20 : px - 12, (py + ly)/2);
    }
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = satt ? Szene.ORANGE : '#3fbf6f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function text(){
    if (S.demo) return;
    const st = STOFFE[S.stoff], Lw = L(), T = Math.round(S.T), m = Math.round(S.m), name = st.name;
    const max = Lw > 250 ? 'mehr als 250 g' : `bis zu ${zahl(Lw, 0)} g`;
    let t;
    if (m === 0) t = `Bei ${T} °C lösen sich ${max} ${name} in 100 g Wasser. Stelle mit dem Regler ein, wie viel ${name} du zugibst.`;
    else if (m < Lw - 0.5) t = `Bei ${T} °C lösen sich ${max} ${name} in 100 g Wasser. Die ${m} g lösen sich vollständig. Der Punkt liegt unterhalb der Kurve: Die Lösung ist nicht gesättigt.`;
    else if (m <= Lw + 0.5) t = `Bei ${T} °C lösen sich genau ${m} g ${name} in 100 g Wasser. Der Punkt liegt auf der Kurve: Die Lösung ist gesättigt, es bleibt aber noch kein Bodenkörper.`;
    else t = `Bei ${T} °C lösen sich nur ${zahl(Lw, 0)} g ${name} in 100 g Wasser. ${zahl(m - Lw, 0)} g bleiben als Bodenkörper liegen. Der Punkt liegt oberhalb der Kurve: Die Lösung ist gesättigt.`;
    $('untertitelC').textContent = t;
  }
  function syncRegler(){ $('tempC').value = Math.round(S.T); $('masseC').value = Math.round(S.m); $('tempWert').textContent = Math.round(S.T) + ' °C'; $('masseWert').textContent = Math.round(S.m) + ' g'; }
  function ui(){
    $('heizC').classList.toggle('on', S.heiz > 0); $('heizC').setAttribute('aria-pressed', S.heiz > 0);
    $('kuehlC').classList.toggle('on', S.heiz < 0); $('kuehlC').setAttribute('aria-pressed', S.heiz < 0);
    $('demoC').textContent = S.demo ? 'Beispiel stoppen' : 'Beispiel aus dem Text abspielen';
    $('beschrC').setAttribute('aria-pressed', S.beschr);
  }
  document.querySelectorAll('[data-stoff]').forEach(b => b.addEventListener('click', () => { demoStopp(); stoffSetzen(b.dataset.stoff); }));
  $('tempC').addEventListener('input', e => { demoStopp(); S.heiz = 0; S.T = +e.target.value; syncRegler(); text(); ui(); });
  $('masseC').addEventListener('input', e => { demoStopp(); S.m = +e.target.value; syncRegler(); text(); });
  $('heizC').addEventListener('click', () => { demoStopp(); S.heiz = S.heiz > 0 ? 0 : 1; ui(); });
  $('kuehlC').addEventListener('click', () => { demoStopp(); S.heiz = S.heiz < 0 ? 0 : -1; ui(); });
  $('demoC').addEventListener('click', () => { S.demo ? demoStopp() : demoStart(); ui(); });
  $('beschrC').addEventListener('click', () => { S.beschr = !S.beschr; ui(); });
  stoffSetzen('kno3', true); syncRegler(); ui();
  return {cv, update, draw};
})();

/* ======================================================================
   D  Alaunkristall wachsen lassen
   ====================================================================== */
const D = (() => {
  const {cv, ctx} = leinwand('kristallD', 720, 420);
  const W = 720, H = 420, BODEN = 392, B = {l: 150, r: 310, o: 120, u: 390}, LU = {cx: 562, cy: 210, R: 136};
  const MAXTAG = 14, KX = 230, KY = 300;
  const level = t => lerp(178, 250, t/MAXTAG);
  const groesse = t => 9 + 22*Math.sqrt(t/MAXTAG);
  const BODENKR = [[176, 0.4], [196, 2.1], [262, 1.2], [284, 3.0], [244, 5.2]];
  const gitter = bodenGitter(LU, 7, 0);
  const START = gitter.filter(g => g.j < 2).length, ENDE = gitter.filter(g => g.j < 6).length;
  let S;
  function neu(){
    S = {tag: 0, spielt: false, welt: welt(LU.cx, LU.cy, LU.R), gN: START, dampf: []};
    for (let i = 0; i < START; i++) S.welt.t.push({typ: 'g', x: gitter[i].x, y: gitter[i].y, vx: 0, vy: 0});
    for (let i = 0; i < 10; i++){ const a = zufall(0, 6.28), r = zufall(10, 100); S.welt.t.push({typ: 's', x: LU.cx + Math.cos(a)*r, y: LU.cy + Math.sin(a)*r, vx: 0, vy: 0}); }
    wasserFuellen(S.welt, 78);
    sync(); text();
  }
  const zielG = () => Math.round(lerp(START, ENDE, S.tag/MAXTAG));
  function update(dt){
    if (S.spielt){
      S.tag = Math.min(MAXTAG, S.tag + dt/1.1);
      if (S.tag >= MAXTAG) S.spielt = false;
      sync(); text();
      if (Math.random() < dt*14) S.dampf.push({x: zufall(B.l + 10, B.r - 10), y: level(S.tag) - 4, a: 0.9});
    }
    for (const p of S.dampf){ p.y -= 38*dt; p.x += zufall(-12, 12)*dt; p.a -= dt*0.45; }
    S.dampf = S.dampf.filter(p => p.a > 0);
    // Lupe: freie Stoffteilchen lagern sich an freien Gitterplätzen an
    const ziel = zielG();
    if (ziel < S.gN - 2){ const t = S.tag, sp = S.spielt; neu(); S.tag = t; S.spielt = sp; for (let i = S.gN; i < ziel; i++){ S.welt.t.push({typ: 'g', x: gitter[i].x, y: gitter[i].y}); } S.gN = ziel; sync(); text(); }
    const unterwegs = S.welt.t.filter(p => p.typ === 'a').length;
    if (ziel > S.gN && unterwegs < 3){
      const sl = gitter[S.gN];
      let best = null, bd = 1e9;
      for (const p of S.welt.t) if (p.typ === 's'){ const d = Math.hypot(p.x - sl.x, p.y - sl.y); if (d < bd){ bd = d; best = p; } }
      if (best){
        best.typ = 'a'; best.zx = sl.x; best.zy = sl.y; S.gN++;
        // Platz schaffen: ein Wasserteilchen in der Nähe verschwindet (verdunstet in der Wirklichkeit an der Oberfläche)
        let w = null, wd = 1e9;
        for (const p of S.welt.t) if (p.typ === 'w' && !p.weg){ const d = Math.hypot(p.x - sl.x, p.y - sl.y); if (d < wd){ wd = d; w = p; } }
        if (w && S.gN % 2 === 0) w.weg = true;
        // Nachschub aus der übrigen Lösung (die Lösung bleibt gesättigt)
        const a = zufall(0, 6.28), r = Math.sqrt(Math.random())*(LU.R - 20);
        S.welt.t.push({typ: 's', x: LU.cx + Math.cos(a)*r, y: Math.min(LU.cy + Math.sin(a)*r, LU.cy + 20), vx: 0, vy: 0});
      }
    }
    weltLauf(S.welt, dt);
  }
  function draw(){
    Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
    const lv = level(S.tag), g = groesse(S.tag);
    becher(ctx, B, lv, 'rgba(170,205,240,0.22)');
    // Kristallrand am Glas oberhalb der Lösung
    if (S.tag > 0.5){ ctx.strokeStyle = 'rgba(235,242,250,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(B.l + 3, level(0)); ctx.lineTo(B.l + 3, lv); ctx.moveTo(B.r - 3, level(0)); ctx.lineTo(B.r - 3, lv); ctx.stroke(); ctx.setLineDash([]); }
    // Glasstab und Faden
    ctx.strokeStyle = 'rgba(225,240,255,0.8)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(B.l - 30, B.o - 8); ctx.lineTo(B.r + 30, B.o - 8); ctx.stroke();
    ctx.strokeStyle = '#e9e2d0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(KX, B.o - 6); ctx.lineTo(KX, KY - g*0.9); ctx.stroke();
    // Kristall (Oktaeder in Seitenansicht)
    ctx.save(); ctx.translate(KX, KY);
    ctx.beginPath(); ctx.moveTo(0, -g); ctx.lineTo(g, 0); ctx.lineTo(0, g); ctx.lineTo(-g, 0); ctx.closePath();
    ctx.fillStyle = 'rgba(230,238,248,0.85)'; ctx.fill(); ctx.strokeStyle = '#8392a3'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -g); ctx.lineTo(g*0.25, 0); ctx.lineTo(0, g); ctx.moveTo(-g, 0); ctx.lineTo(g*0.25, 0); ctx.lineTo(g, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(0, -g); ctx.lineTo(-g, 0); ctx.lineTo(g*0.25, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    // kleine Kristalle am Boden
    const f = S.tag/MAXTAG;
    for (const [x, r] of BODENKR) kristall(ctx, x, B.u - 6, (2 + 5*f)*(0.8 + (r % 1)), r, K_WEISS);
    // verdunstende Wasserteilchen
    for (const p of S.dampf){ ctx.globalAlpha = p.a; Szene.kugel(ctx, p.x, p.y, 3.5); }
    ctx.globalAlpha = 1;
    // Wärmequelle andeuten
    ctx.fillStyle = 'rgba(255,170,60,0.85)'; ctx.font = '600 13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    Szene.schild(ctx, 12, 12, `Tag ${Math.floor(S.tag)} von ${MAXTAG}`);
    Szene.schild(ctx, 12, 40, 'offenes Gefäß, warmer Ort');
    if (S.tag > 0) Szene.schild(ctx, 12, 68, 'Lösung bleibt gesättigt', Szene.ORANGE);
    Szene.marke(ctx, KX - g*0.6, KY + g*0.2, 118, 230, 'Alaunkristall', false, W);
    if (S.dampf.length) Szene.marke(ctx, B.r - 30, lv - 18, 360, 90, 'Wasser verdunstet', true, W);
    Szene.marke(ctx, B.l + 25, B.u - 8, 118, 345, 'Kristalle am Boden', false, W);
    lupe(ctx, LU, KX + g*0.5, KY - g*0.5 + 1, () => {
      weltZeichnen(ctx, S.welt);
    });
    Szene.schild(ctx, LU.cx - 82, 26, 'Kristalloberfläche (Modell)');
    legende(ctx, 438, 376, [['w', 'Wasserteilchen'], ['s', 'Alaun-Teilchen']]);
  }
  function text(){
    let t;
    if (S.tag < 0.05) t = 'Ein kleiner Alaunkristall hängt an einem Faden in einer gesättigten Alaunlösung. Das Gefäß ist offen und steht an einem warmen Ort.';
    else if (S.tag < MAXTAG) t = 'Wasser verdunstet. Die übrige Wassermenge kann nicht mehr alle Alaun-Teilchen gelöst halten. Die überzähligen Teilchen lagern sich geordnet am Kristall an: Er wächst.';
    else t = 'Nach zwei Wochen ist der Kristall deutlich gewachsen. Auch am Boden sind kleine Kristalle entstanden. Die Lösung war die ganze Zeit gesättigt.';
    $('untertitelD').textContent = t;
  }
  function sync(){
    $('tagD').value = Math.floor(S.tag); $('tagWert').textContent = 'Tag ' + Math.floor(S.tag);
    $('playD').textContent = S.spielt ? 'Pause' : (S.tag >= MAXTAG ? 'Fertig' : 'Zeit laufen lassen');
    $('playD').disabled = S.tag >= MAXTAG && !S.spielt;
  }
  $('playD').addEventListener('click', () => { S.spielt = !S.spielt; sync(); });
  $('tagD').addEventListener('input', e => { S.spielt = false; S.tag = +e.target.value; sync(); text(); });
  $('neuD').addEventListener('click', neu);
  neu();
  return {cv, update, draw};
})();

/* ---------- gemeinsame Schleife: nur sichtbare Szenen werden gerechnet ---------- */
const szenen = [A, B_, C, D];
szenen.forEach(s => { s.sichtbar = true; s.draw(); });
if ('IntersectionObserver' in window){
  const io = new IntersectionObserver(es => es.forEach(e => { const s = szenen.find(s => s.cv === e.target); if (s) s.sichtbar = e.isIntersecting; }));
  szenen.forEach(s => io.observe(s.cv));
}
let zuletzt = performance.now();
function schleife(jetzt){
  const dt = Math.min(0.05, (jetzt - zuletzt)/1000); zuletzt = jetzt;
  for (const s of szenen) if (s.sichtbar || document.fullscreenElement){ s.update(dt); s.draw(); }
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);
}
