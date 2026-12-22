/* Das Teilchenmodell
   Eine Szene (800 × 480) mit vier Teilen:
   1 Zoom vom Becherglas über Lupe und Mikroskop bis zu den Teilchen
   2 Die drei Aggregatzustände im Teilchenmodell, mit den Übergängen
   3 Der Iodversuch: Sublimation und Resublimation
   4 Die Aussagen des Teilchenmodells */
{
const $ = id => document.getElementById(id);
const cv = $('szene'), ctx = cv.getContext('2d');
const W = 800, H = 480;
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zufall = (a, b) => a + Math.random()*(b - a);
const glatt = f => (1 - Math.cos(Math.PI*Math.max(0, Math.min(1, f))))/2;
const SCHRIFT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';

const A = { teil: 1, pause: false, tempo: 1, beschriftung: true };

/* ---------- Teilchenkugeln in verschiedenen Farben ---------- */
const FARBEN = {
  wasser:  ['#bfe6ff', '#3fa0ef', '#0d4c9c'],
  dampf:   ['#e3f4ff', '#7cc4f5', '#2f6fb0'],
  iod:     ['#d8cbe6', '#5e477a', '#1d1229'],
  ioddampf:['#f6dcff', '#b765e6', '#5a1d86']
};
function kugel(c, x, y, r, art){
  const f = FARBEN[art] || FARBEN.wasser;
  const g = c.createRadialGradient(x - r*0.35, y - r*0.4, r*0.1, x, y, r);
  g.addColorStop(0, f[0]); g.addColorStop(0.35, f[1]); g.addColorStop(1, f[2]);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}

/* ---------- Teilchenkästen: fest, flüssig, gasförmig ---------- */
function kasten(o){
  const k = Object.assign({speed: 1, farbe: 'wasser', bg: '#0c2440'}, o, {t: []});
  const rp = k.rp;
  if (k.art === 'gas'){
    for (let i = 0; i < k.n; i++){
      let x, y, n = 0;
      do { x = zufall(k.bx0, k.bx1); y = zufall(k.by0, k.by1); } while ((!innen(k, x, y, rp) || k.t.some(q => Math.hypot(q.x - x, q.y - y) < 2.2*rp)) && n++ < 200);
      const a = zufall(0, 7), v = 16*rp*zufall(0.8, 1.25);
      k.t.push({x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v});
    }
  } else {
    const d = 2*rp + (k.art === 'fest' ? 1 : 1.5), dy = d*0.866;
    let r = 0;
    for (let y = k.by1 - rp; y >= k.by0 + rp - 0.1; y -= dy, r++){
      for (let x = k.bx0 + rp + (r % 2 ? d/2 : 0); x <= k.bx1 - rp + 0.1; x += d){
        if (innen(k, x, y, rp)) k.t.push({gx: x, gy: y, x, y, vx: 0, vy: 0, ph: zufall(0, 7), f: zufall(9, 14)});
      }
    }
    if (k.art === 'fluessig'){
      k.t = k.t.filter(() => Math.random() > 0.13);
      for (const p of k.t){ p.x += zufall(-2, 2); p.y += zufall(-2, 2); }
    }
  }
  return k;
}
function innen(k, x, y, m){
  if (k.form === 'kreis') return Math.hypot(x - k.cx, y - k.cy) <= k.r - m;
  return x >= k.x + m && x <= k.x + k.w - m && y >= k.y + m && y <= k.y + k.h - m;
}
// Grenzen des Kastens als Rechteck (für die Erzeugung)
function kastenBox(o){
  if (o.form === 'kreis') return Object.assign(o, {bx0: o.cx - o.r, bx1: o.cx + o.r, by0: o.cy - o.r, by1: o.cy + o.r});
  return Object.assign(o, {bx0: o.x, bx1: o.x + o.w, by0: o.y, by1: o.y + o.h});
}
const neuerKasten = o => kasten(kastenBox(o));

function begrenzen(k, p, prall){
  const rp = k.rp;
  if (k.form === 'kreis'){
    const dx = p.x - k.cx, dy = p.y - k.cy, d = Math.hypot(dx, dy), lim = k.r - rp;
    if (d > lim){
      const nx = dx/d, ny = dy/d;
      p.x = k.cx + nx*lim; p.y = k.cy + ny*lim;
      const vn = p.vx*nx + p.vy*ny;
      if (vn > 0){ p.vx -= prall*vn*nx; p.vy -= prall*vn*ny; }
    }
  } else {
    if (p.x < k.x + rp){ p.x = k.x + rp; if (p.vx < 0) p.vx *= -prall + 1; }
    if (p.x > k.x + k.w - rp){ p.x = k.x + k.w - rp; if (p.vx > 0) p.vx *= -prall + 1; }
    if (p.y < k.y + rp){ p.y = k.y + rp; if (p.vy < 0) p.vy *= -prall + 1; }
    if (p.y > k.y + k.h - rp){ p.y = k.y + k.h - rp; if (p.vy > 0) p.vy *= -prall + 1; }
  }
}

function kastenSchritt(k, dt){
  const s = k.speed*(reduziert ? 0.5 : 1), rp = k.rp, T = k.t;
  if (k.art === 'fest'){
    const amp = rp*0.14*s;
    for (const p of T){ p.ph += p.f*dt*(0.5 + 0.5*s); p.x = p.gx + Math.sin(p.ph)*amp; p.y = p.gy + Math.cos(p.ph*1.3)*amp; }
    return;
  }
  if (k.art === 'fluessig'){
    const kick = 190*rp*s;
    for (const p of T){
      p.vx += (Math.random() - 0.5)*kick*dt; p.vy += (Math.random() - 0.5)*kick*dt;
      p.vx *= 1 - 4*dt; p.vy *= 1 - 4*dt;
      p.x += p.vx*dt; p.y += p.vy*dt;
    }
    const md = 2*rp - 0.5;
    for (let it = 0; it < 2; it++){
      for (let i = 0; i < T.length; i++){
        const p = T[i];
        for (let j = i + 1; j < T.length; j++){
          const q = T[j], dx = q.x - p.x, dy = q.y - p.y;
          if (dx > md || dx < -md || dy > md || dy < -md) continue;
          const d2 = dx*dx + dy*dy;
          if (d2 < md*md && d2 > 1e-4){
            const d = Math.sqrt(d2), ov = (md - d)/2, nx = dx/d, ny = dy/d;
            p.x -= nx*ov; p.y -= ny*ov; q.x += nx*ov; q.y += ny*ov;
          }
        }
        begrenzen(k, p, 1.5);
      }
    }
    return;
  }
  // gasförmig
  const v0 = 16*rp*s;
  for (const p of T){
    const v = Math.hypot(p.vx, p.vy) || 1, soll = p.soll || (p.soll = zufall(0.8, 1.25));
    const f = 1 + (v0*soll/v - 1)*Math.min(1, dt*2);   // Geschwindigkeit passt sich der Temperatur an
    p.vx *= f; p.vy *= f;
    p.x += p.vx*dt; p.y += p.vy*dt;
    begrenzen(k, p, 2);
  }
  stoesse(T, rp);
}
function stoesse(T, rp){
  const md = 2*rp;
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++){
    const p = T[i], q = T[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx*dx + dy*dy;
    if (d2 < md*md && d2 > 1e-4){
      const d = Math.sqrt(d2), nx = dx/d, ny = dy/d;
      const dv = (p.vx - q.vx)*nx + (p.vy - q.vy)*ny;
      if (dv > 0){ p.vx -= dv*nx; p.vy -= dv*ny; q.vx += dv*nx; q.vy += dv*ny; }
      const ov = (md - d)/2; p.x -= nx*ov; p.y -= ny*ov; q.x += nx*ov; q.y += ny*ov;
    }
  }
}
function schweif(c, p, rp, farbe){
  const v = Math.hypot(p.vx, p.vy) || 1, l = Math.min(3, v/(8*rp))*rp;
  const tx = p.x - p.vx/v*l, ty = p.y - p.vy/v*l;
  const g = c.createLinearGradient(tx, ty, p.x, p.y);
  g.addColorStop(0, farbe + '0)'); g.addColorStop(1, farbe + '0.55)');
  c.strokeStyle = g; c.lineWidth = rp*0.75; c.lineCap = 'round';
  c.beginPath(); c.moveTo(tx, ty); c.lineTo(p.x, p.y); c.stroke();
}
function kastenZeichnen(c, k, ohneRahmen){
  c.save();
  c.beginPath();
  if (k.form === 'kreis') c.arc(k.cx, k.cy, k.r, 0, 7); else c.rect(k.x, k.y, k.w, k.h);
  c.fillStyle = k.bg; c.fill();
  c.clip();
  const gas = k.art === 'gas';
  const art = gas ? (k.farbe === 'iod' ? 'ioddampf' : 'dampf') : k.farbe;
  for (const p of k.t){
    if (gas) schweif(c, p, k.rp, k.farbe === 'iod' ? 'rgba(200,140,255,' : 'rgba(160,210,255,');
    kugel(c, p.x, p.y, k.rp, art);
  }
  c.restore();
  if (!ohneRahmen){
    c.strokeStyle = 'rgba(220,232,245,0.8)'; c.lineWidth = 2;
    c.beginPath();
    if (k.form === 'kreis') c.arc(k.cx, k.cy, k.r, 0, 7); else c.rect(k.x, k.y, k.w, k.h);
    c.stroke();
  }
}

/* ---------- Text-Helfer ---------- */
function schrift(c, gewicht, groesse){ c.font = `${gewicht} ${groesse}px ${SCHRIFT}`; }
function umbrechen(c, text, x, y, breite, zeile){
  const woerter = text.split(' '); let z = '', n = 0;
  for (const w of woerter){
    const t = z ? z + ' ' + w : w;
    if (c.measureText(t).width > breite && z){ c.fillText(z, x, y + n*zeile); n++; z = w; } else z = t;
  }
  if (z){ c.fillText(z, x, y + n*zeile); n++; }
  return n;
}
const marke = (px, py, tx, ty, text, rechts) => Szene.marke(ctx, px, py, tx, ty, text, rechts, W);
function hinweis(text, y, alpha){
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; schrift(ctx, 700, 16);
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(8,20,35,0.9)'; ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(W/2 - w/2, y, w, 34, 8) : ctx.rect(W/2 - w/2, y, w, 34); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W/2, y + 17.5);
  ctx.restore();
}

/* =====================================================================
   TEIL 1: Zoom vom Becherglas bis zu den Teilchen
   ===================================================================== */
const C = {x: 400, y: 238}, RB = 190;          // Sichtfeld von Lupe, Mikroskop und Modell
const FOKUS = [ {x: 466, y: 226, r: 19}, {x: 352, y: 306, r: 5}, {x: 400, y: 238, r: 6} ];
const STUFEN = [
  {name: 'Mit bloßem Auge', vergr: 'Originalgröße', mmProPx: 0.5,
   text: 'Ein Becherglas mit Wasser. Mit bloßem Auge sieht das Wasser überall gleich aus: klar und durchsichtig. Wir vergrößern den markierten Ausschnitt am Rand der Wasseroberfläche.'},
  {name: 'Mit der Lupe', vergr: 'etwa 10-fach vergrößert', mmProPx: 0.05,
   text: 'Mit der Lupe, etwa 10-fach vergrößert: Am Glas wölbt sich die Wasseroberfläche ein wenig nach oben. Einzelne Bausteine des Wassers sind nicht zu erkennen.'},
  {name: 'Im Lichtmikroskop', vergr: 'etwa 400-fach vergrößert', mmProPx: 0.00125,
   text: 'Im Lichtmikroskop, etwa 400-fach vergrößert: Das Wasser sieht immer noch gleichmäßig aus. Auch mit dem besten Lichtmikroskop kann man keine einzelnen Wasserteilchen sehen.'},
  {name: 'Im Teilchenmodell', vergr: 'etwa 50 000 000-fach vergrößert', mmProPx: 1e-8,
   text: 'Im Teilchenmodell stellen wir uns vor: Wasser besteht aus winzigen Wasserteilchen, hier als Kugeln gezeichnet. Sie bewegen sich ständig und sind gegeneinander verschiebbar. Zwischen den Teilchen ist nichts.'}
];
const SPRUNG_TEXT = 'Jetzt hilft kein Mikroskop mehr. Wir machen einen Gedankensprung und vergrößern noch einmal über 100 000-mal.';
const Z = { z: 0, ziel: 0, fahrt: false, warte: 0, luecke: null, lueckeT: 0,
  modell: neuerKasten({form: 'kreis', cx: C.x, cy: C.y, r: RB, art: 'fluessig', rp: 13, bg: '#0c2440'}) };

function becherGross(){
  const l = 320, r = 480, o = 150, u = 414, ob = 216;
  // Wasser
  ctx.fillStyle = 'rgba(70,140,220,0.30)'; ctx.fillRect(l + 4, ob, r - l - 8, u - ob - 4);
  ctx.strokeStyle = 'rgba(160,205,255,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(l + 4, ob - 4); ctx.quadraticCurveTo(l + 8, ob, l + 16, ob); ctx.lineTo(r - 16, ob); ctx.quadraticCurveTo(r - 8, ob, r - 4, ob - 4); ctx.stroke();
  // Glas
  ctx.fillStyle = 'rgba(200,225,250,0.08)'; ctx.fillRect(l, o, r - l, u - o);
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(l + 2, o); ctx.lineTo(l + 2, u - 2); ctx.lineTo(r - 2, u - 2); ctx.lineTo(r - 2, o); ctx.stroke();
  ctx.fillStyle = '#f2f7fb'; ctx.fillRect(l - 4, o - 4, r - l + 8, 4);
  ctx.beginPath(); ctx.ellipse(l - 6, o - 3, 6, 3, 0, 0, 7); ctx.fill();
  // Glanz und Skala
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(l + 14, o + 10, 8, u - o - 30);
  ctx.strokeStyle = 'rgba(235,245,255,0.7)'; ctx.lineWidth = 1.5; schrift(ctx, 600, 11); ctx.fillStyle = 'rgba(235,245,255,0.8)'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  [[380, '50'], [340, '100'], [300, '150'], [260, '200'], [220, '250']].forEach(([y, t]) => {
    ctx.beginPath(); ctx.moveTo(l + 30, y); ctx.lineTo(l + 50, y); ctx.stroke(); ctx.fillText(t, l + 54, y);
  });
  ctx.fillText('ml', l + 30, 180);
}
function stufe0(voll){
  Szene.hintergrund(ctx, -800, -800, W + 1600, H + 1600, 418);
  becherGross();
  if (voll){
    const F = FOKUS[0];
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(F.x, F.y, F.r, 0, 7); ctx.stroke(); ctx.restore();
  }
}
// Lupe: Ausschnitt am Glasrand, Wasseroberfläche mit Randwölbung
function stufe1Inhalt(){
  const wl = C.x + 118, wr = C.x + 150, sy = C.y - 34;
  const g = ctx.createLinearGradient(0, C.y - RB, 0, C.y + RB);
  g.addColorStop(0, '#1b4268'); g.addColorStop(1, '#123251');
  ctx.fillStyle = g; ctx.fillRect(C.x - RB, C.y - RB, 2*RB, 2*RB);
  // Wasser mit Randwölbung (Meniskus)
  const wg = ctx.createLinearGradient(0, sy, 0, C.y + RB);
  wg.addColorStop(0, 'rgba(90,160,235,0.75)'); wg.addColorStop(1, 'rgba(40,105,190,0.85)');
  ctx.fillStyle = wg;
  ctx.beginPath(); ctx.moveTo(C.x - RB, sy); ctx.lineTo(wl - 46, sy); ctx.quadraticCurveTo(wl - 6, sy - 2, wl, sy - 34); ctx.lineTo(wl, C.y + RB); ctx.lineTo(C.x - RB, C.y + RB); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,230,255,0.95)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(C.x - RB, sy); ctx.lineTo(wl - 46, sy); ctx.quadraticCurveTo(wl - 6, sy - 2, wl, sy - 34); ctx.stroke();
  // Lichtreflexe im Wasser
  ctx.strokeStyle = 'rgba(220,240,255,0.18)'; ctx.lineWidth = 3;
  for (const [x, y, l] of [[300, 260, 60], [240, 320, 40], [350, 360, 50]]){ ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y - 6); ctx.stroke(); }
  // Glaswand
  const gg = ctx.createLinearGradient(wl, 0, wr, 0);
  gg.addColorStop(0, 'rgba(225,240,252,0.55)'); gg.addColorStop(0.5, 'rgba(200,225,250,0.25)'); gg.addColorStop(1, 'rgba(235,245,255,0.6)');
  ctx.fillStyle = gg; ctx.fillRect(wl, C.y - RB, wr - wl, 2*RB);
  ctx.fillStyle = '#1b4268'; ctx.fillRect(wr, C.y - RB, RB, 2*RB);
}
function stufe1Rahmen(a){
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  // Griff
  ctx.lineCap = 'round'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(C.x + RB*0.78, C.y + RB*0.62); ctx.lineTo(C.x + RB*0.78 + 120, C.y + RB*0.62 + 70); ctx.stroke();
  ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = 22; ctx.stroke();
  // Fassung
  const rg = ctx.createLinearGradient(C.x - RB, C.y - RB, C.x + RB, C.y + RB);
  rg.addColorStop(0, '#f1f4f7'); rg.addColorStop(0.5, '#8d97a2'); rg.addColorStop(1, '#dfe4e9');
  ctx.strokeStyle = rg; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(C.x, C.y, RB + 6, 0, 7); ctx.stroke();
  // Glanz auf der Linse
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(C.x, C.y, RB - 22, 3.6, 4.4); ctx.stroke();
  ctx.restore();
}
// Mikroskop: helles, gleichmäßiges Sehfeld
function stufe2Inhalt(){
  const g = ctx.createRadialGradient(C.x - 30, C.y - 30, 10, C.x, C.y, RB);
  g.addColorStop(0, '#f4f9fd'); g.addColorStop(0.75, '#dbe9f4'); g.addColorStop(1, '#b8cde0');
  ctx.fillStyle = g; ctx.fillRect(C.x - RB, C.y - RB, 2*RB, 2*RB);
}
function stufe2Rahmen(a){
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = '#05080c'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(C.x, C.y, RB + 9, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#3a434d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(C.x, C.y, RB + 19, 0, 7); ctx.stroke();
  const v = ctx.createRadialGradient(C.x, C.y, RB*0.75, C.x, C.y, RB);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = v; ctx.beginPath(); ctx.arc(C.x, C.y, RB, 0, 7); ctx.fill();
  ctx.restore();
}
function stufe3Inhalt(){ kastenZeichnen(ctx, Z.modell, true); }
function stufe3Rahmen(a){
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([10, 6]); ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(C.x, C.y, RB + 5, 0, 7); ctx.stroke(); ctx.restore();
}
const INHALT = [null, stufe1Inhalt, stufe2Inhalt, stufe3Inhalt];
const RAHMEN = [null, stufe1Rahmen, stufe2Rahmen, stufe3Rahmen];
function fokusKreis(i){
  const F = FOKUS[i]; if (!F || i === 0) return;
  ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(F.x, F.y, F.r, 0, 7); ctx.stroke(); ctx.restore();
}
// Eine Stufe vollständig zeichnen (mit Hintergrund und Rahmen)
function stufeVoll(i, mitFokus){
  if (i === 0){ stufe0(mitFokus); return; }
  Szene.hintergrund(ctx, -800, -800, W + 1600, H + 1600, null);
  ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, RB, 0, 7); ctx.clip(); INHALT[i](); if (mitFokus) fokusKreis(i); ctx.restore();
  RAHMEN[i](1);
}
function zoomZeichnen(){
  const zr = Z.z, i = Math.min(2, Math.floor(zr)), f = zr >= 3 ? 1 : zr - i;
  if (f < 0.002){ stufeVoll(Math.round(zr), true); return; }
  if (f > 0.998){ stufeVoll(i + 1, true); return; }
  const e = glatt(f);
  const F = FOKUS[i], k = Math.pow(RB/F.r, e);
  const P = {x: F.x + (C.x - F.x)*e, y: F.y + (C.y - F.y)*e};
  ctx.save(); ctx.translate(P.x, P.y); ctx.scale(k, k); ctx.translate(-F.x, -F.y);
  stufeVoll(i, true);
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(P.x, P.y, F.r*k, 0, 7); ctx.clip();
  const s = k*F.r/RB;
  ctx.translate(P.x, P.y); ctx.scale(s, s); ctx.translate(-C.x, -C.y);
  INHALT[i + 1]();
  ctx.restore();
  RAHMEN[i + 1](glatt((e - 0.75)/0.25));
}
function massstab(i, a){
  if (a <= 0) return;
  const st = STUFEN[i];
  const werte = [[50, '5 cm'], [5, '5 mm'], [0.1, '0,1 mm'], [0.000001, '0,000001 mm']];
  const [mm, txt] = werte[i], px = mm/st.mmProPx;
  ctx.save(); ctx.globalAlpha = a;
  const x = 22, y = 448;
  ctx.fillStyle = 'rgba(8,20,35,0.85)'; ctx.fillRect(x - 10, y - 34, Math.max(px, 120) + 20, 50);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.moveTo(x, y); ctx.lineTo(x + px, y); ctx.moveTo(x + px, y - 6); ctx.lineTo(x + px, y + 6); ctx.stroke();
  schrift(ctx, 600, 13); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(txt, x, y - 14);
  ctx.restore();
}
function lueckeFinden(){
  // Punkt im Modell, der am weitesten von allen Teilchen entfernt ist
  let best = null, bd = 0;
  for (let n = 0; n < 160; n++){
    const a = zufall(0, 7), r = Math.sqrt(Math.random())*(RB - 50);
    const x = C.x + Math.cos(a)*r, y = C.y + Math.sin(a)*r;
    let d = Infinity; for (const p of Z.modell.t){ const q = Math.hypot(p.x - x, p.y - y); if (q < d) d = q; }
    if (d > bd){ bd = d; best = {x, y}; }
  }
  return best;
}
function teil1Zeichnen(dt){
  zoomZeichnen();
  const zr = Z.z, nah = Math.round(zr), f = zr - Math.floor(zr);
  const kopf = zr >= 3 ? 3 : (f < 0.7 ? Math.floor(zr) : Math.floor(zr) + 1);
  const ruhig = Math.abs(zr - nah) < 0.03;
  const a = ruhig ? 1 : Math.max(0, 1 - Math.abs(zr - nah)*6);
  // Kopfzeile
  Szene.schild(ctx, 12, 12, STUFEN[kopf].name, '#ffd28a');
  Szene.schild(ctx, 12, 40, STUFEN[kopf].vergr, '#e8eef5');
  massstab(nah, a);
  if (zr > 2 && zr < 3) hinweis('Gedankensprung: noch über 100 000-mal stärker vergrößern', 430, Math.sin(Math.PI*(zr - 2)));
  if (A.beschriftung && ruhig){
    if (nah === 0){
      marke(326, 300, 250, 260, 'Becherglas', false);
      marke(400, 330, 560, 330, 'Wasser', true);
      marke(FOKUS[0].x + 14, FOKUS[0].y - 12, 560, 190, 'Ausschnitt, der vergrößert wird', true);
    } else if (nah === 1){
      marke(C.x + 134, C.y - 120, 640, 90, 'Glaswand', true);
      marke(C.x + 60, C.y - 48, 640, 150, 'Wasseroberfläche (am Glas leicht gewölbt)', true);
      marke(C.x - 120, C.y + 10, 180, 300, 'Wasser', false);
      marke(C.x - 80, C.y - 110, 180, 90, 'Luft', false);
      marke(FOKUS[1].x - 4, FOKUS[1].y + 4, 180, 410, 'nächster Ausschnitt', false);
    } else if (nah === 2){
      marke(C.x - 60, C.y + 60, 180, 390, 'Wasser: keine Teilchen zu erkennen', false);
      marke(FOKUS[2].x + 5, FOKUS[2].y - 3, 640, 120, 'nächster Ausschnitt', true);
    } else {
      Z.lueckeT -= dt;
      if (Z.lueckeT <= 0 || !Z.luecke){ Z.luecke = lueckeFinden(); Z.lueckeT = 1.2; }
      const p = Z.modell.t.reduce((b, q) => (!b || q.x - q.y*0.3 > b.x - b.y*0.3) ? q : b, null);
      if (p) marke(p.x, p.y, 640, 150, 'Wasserteilchen (als Kugel gezeichnet)', true);
      if (Z.luecke) marke(Z.luecke.x, Z.luecke.y, 640, 330, 'Zwischen den Teilchen: nichts', true);
      marke(C.x - RB*0.71, C.y - RB*0.71, 150, 110, 'Modell', false);
    }
  }
  // Legende
  if (nah === 3 && ruhig){
    ctx.save(); schrift(ctx, 600, 13); ctx.textBaseline = 'middle';
    kugel(ctx, 610, 461, 6, 'wasser'); ctx.fillStyle = '#e8eef5'; ctx.textAlign = 'left'; ctx.fillText('= Wasserteilchen (Modell)', 622, 461);
    ctx.restore();
  }
}
function teil1Schritt(dt){
  if (Z.fahrt){
    if (Math.abs(Z.z - Z.ziel) < 1e-3){
      Z.warte -= dt;
      if (Z.warte <= 0){
        if (Z.ziel >= 3) Z.fahrt = false;
        else { Z.ziel = Math.round(Z.z) + 1; }
        ui();
      }
    }
  }
  const d = Z.ziel - Z.z;
  if (Math.abs(d) > 1e-4){
    const v = (Z.z > 2 && Z.ziel > 2) || (Z.z < 3 && Z.z > 2) ? 0.33 : 0.42;
    Z.z += Math.sign(d)*Math.min(Math.abs(d), v*dt);
    if (Math.abs(Z.ziel - Z.z) < 1e-3){ Z.z = Z.ziel; Z.warte = 3.5; ui(); }
    $('zoom').value = Z.z;
    text();
  }
  if (Z.z > 2) kastenSchritt(Z.modell, dt);
}

/* =====================================================================
   TEIL 2: Die drei Aggregatzustände
   ===================================================================== */
const ZU = [
  {id: 'fest', name: 'fest', stoff: 'Eis', x: 130,
   eig: ['Anordnung: regelmäßig', 'Abstand: sehr klein', 'Bewegung: schwingen am Platz'],
   text: 'Fest, zum Beispiel Eis: Die Teilchen sitzen dicht und regelmäßig angeordnet auf festen Plätzen. Sie bewegen sich nur, indem sie an ihrem Platz hin und her schwingen.'},
  {id: 'fluessig', name: 'flüssig', stoff: 'Wasser', x: 400,
   eig: ['Anordnung: unregelmäßig', 'Abstand: klein', 'Bewegung: gegeneinander verschiebbar'],
   text: 'Flüssig, zum Beispiel Wasser: Die Teilchen liegen dicht beieinander, aber ungeordnet. Sie sind gegeneinander verschiebbar und wechseln ständig ihre Plätze.'},
  {id: 'gas', name: 'gasförmig', stoff: 'Wasserdampf', x: 670,
   eig: ['Anordnung: unregelmäßig', 'Abstand: sehr groß', 'Bewegung: frei und schnell'],
   text: 'Gasförmig, zum Beispiel Wasserdampf: Die Teilchen sind weit voneinander entfernt und fliegen schnell und frei durch den Raum, bis sie aneinander oder an eine Wand stoßen.'}
];
const KR = 90, KY = 160;
const G = { auswahl: null, eigenschaften: false, uebergaenge: false };
function teil2Neu(){
  G.k = {
    fest: neuerKasten({form: 'kreis', cx: ZU[0].x, cy: KY, r: KR, art: 'fest', rp: 9}),
    fluessig: neuerKasten({form: 'kreis', cx: ZU[1].x, cy: KY, r: KR, art: 'fluessig', rp: 9}),
    gas: neuerKasten({form: 'kreis', cx: ZU[2].x, cy: KY, r: KR, art: 'gas', rp: 9, n: 7})
  };
}
function eiswuerfel(x, y, s, a){
  ctx.save(); ctx.translate(x, y); ctx.rotate(a || 0);
  const g = ctx.createLinearGradient(-s/2, -s/2, s/2, s/2);
  g.addColorStop(0, 'rgba(245,250,255,0.95)'); g.addColorStop(1, 'rgba(170,205,235,0.85)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-s/2, -s/2, s, s, s*0.18) : ctx.rect(-s/2, -s/2, s, s); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-s*0.3, -s*0.3, s*0.25, s*0.12);
  ctx.restore();
}
function teil2Objekte(t){
  const boden = 462;
  ctx.fillStyle = '#262c34'; ctx.fillRect(0, boden, W, H - boden); ctx.fillStyle = '#3a424d'; ctx.fillRect(0, boden, W, 3);
  // Eis in einer Glasschale
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(82, 430); ctx.quadraticCurveTo(84, boden - 2, 130, boden - 2); ctx.quadraticCurveTo(176, boden - 2, 178, 430); ctx.stroke();
  eiswuerfel(112, 436, 30, -0.15); eiswuerfel(148, 438, 28, 0.2); eiswuerfel(131, 414, 26, 0.05);
  // Becherglas mit Wasser
  const l = 362, r = 438, o = 384, u = boden - 1;
  ctx.fillStyle = 'rgba(70,140,220,0.35)'; ctx.fillRect(l + 3, 412, r - l - 6, u - 412 - 2);
  ctx.strokeStyle = 'rgba(160,205,255,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(l + 3, 412); ctx.lineTo(r - 3, 412); ctx.stroke();
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(l + 1, o); ctx.lineTo(l + 1, u - 1); ctx.lineTo(r - 1, u - 1); ctx.lineTo(r - 1, o); ctx.stroke();
  // Rundkolben auf Heizplatte, Wasser siedet
  const hx = 670;
  ctx.fillStyle = '#d7dbe0'; ctx.fillRect(hx - 52, boden - 16, 104, 16); ctx.fillStyle = '#9aa2ab'; ctx.fillRect(hx - 52, boden - 16, 104, 3);
  ctx.fillStyle = '#d3362a'; ctx.beginPath(); ctx.arc(hx + 38, boden - 7, 3, 0, 7); ctx.fill();
  const ky = 418, kr = 27;
  ctx.save(); ctx.beginPath(); ctx.arc(hx, ky, kr - 2, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(70,140,220,0.38)'; ctx.fillRect(hx - kr, ky + 2, 2*kr, kr);
  ctx.strokeStyle = 'rgba(235,245,255,0.8)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++){
    const ph = (t*0.9 + i*0.37) % 1, bx = hx - 16 + (i*13) % 32, by = ky + 22 - ph*20;
    ctx.beginPath(); ctx.arc(bx, by, 1.5 + ph*2.5, 0, 7); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hx, ky, kr, -Math.PI/2 + 0.3, Math.PI*1.5 - 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 8, ky - kr + 1); ctx.lineTo(hx - 8, 372); ctx.moveTo(hx + 8, ky - kr + 1); ctx.lineTo(hx + 8, 372); ctx.stroke();
  // sichtbarer Nebel weiter oben (kondensierte Tröpfchen)
  ctx.fillStyle = 'rgba(235,242,250,0.10)';
  for (let i = 0; i < 4; i++){ const ph = (t*0.25 + i*0.25) % 1; ctx.beginPath(); ctx.arc(hx + 30 + ph*40, 360 - ph*40, 8 + ph*12, 0, 7); ctx.fill(); }
  // Ausschnitte
  ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 1.6;
  for (const [x, y] of [[131, 438], [400, 440], [hx, 362]]){ ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.stroke(); }
  ctx.restore();
}
function pfeil(x0, y0, x1, y1, farbe){
  ctx.strokeStyle = farbe; ctx.fillStyle = farbe; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 10*Math.cos(a - 0.45), y1 - 10*Math.sin(a - 0.45)); ctx.lineTo(x1 - 10*Math.cos(a + 0.45), y1 - 10*Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
}
function uebergaengeZeichnen(){
  const warm = '#f5a35f', kalt = '#9fd0ff';
  ctx.save(); schrift(ctx, 700, 12); ctx.textAlign = 'center';
  const paare = [[ZU[0].x + KR + 6, ZU[1].x - KR - 6, 'Schmelzen', 'Erstarren'], [ZU[1].x + KR + 6, ZU[2].x - KR - 6, 'Verdampfen', 'Kondensieren']];
  for (const [a, b, hin, rueck] of paare){
    const m = (a + b)/2;
    pfeil(a, KY - 14, b, KY - 14, warm); pfeil(b, KY + 14, a, KY + 14, kalt);
    ctx.fillStyle = warm; ctx.fillText(hin, m, KY - 24);
    ctx.fillStyle = kalt; ctx.fillText(rueck, m, KY + 36);
  }
  // Sublimieren und Resublimieren als Bogen über die Mitte
  const y0 = KY - KR + 6;
  ctx.strokeStyle = warm; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(ZU[0].x + 30, y0 - 4); ctx.quadraticCurveTo(400, -46, ZU[2].x - 30, y0 - 4); ctx.stroke();
  pfeil(ZU[2].x - 44, y0 - 16, ZU[2].x - 30, y0 - 4, warm);
  ctx.fillStyle = warm; ctx.fillText('Sublimieren', 400, 14);
  ctx.strokeStyle = kalt;
  ctx.beginPath(); ctx.moveTo(ZU[2].x - 44, y0 + 8); ctx.quadraticCurveTo(400, -20, ZU[0].x + 44, y0 + 8); ctx.stroke();
  pfeil(ZU[0].x + 58, y0 - 4, ZU[0].x + 44, y0 + 8, kalt);
  ctx.fillStyle = kalt; ctx.fillText('Resublimieren', 400, 52);
  ctx.restore();
}
function teil2Zeichnen(t){
  Szene.hintergrund(ctx, -100, -100, W + 200, H + 200, null);
  teil2Objekte(t);
  for (const z of ZU){
    const dim = G.auswahl && G.auswahl !== z.id;
    ctx.save(); if (dim) ctx.globalAlpha = 0.3;
    kastenZeichnen(ctx, G.k[z.id]);
    if (G.auswahl === z.id){ ctx.strokeStyle = '#ffe45c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(z.x, KY, KR + 4, 0, 7); ctx.stroke(); }
    schrift(ctx, 700, 17); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(z.name, z.x, KY + KR + 28);
    schrift(ctx, 600, 13); ctx.fillStyle = '#c9d6e3'; ctx.fillText('z. B. ' + z.stoff, z.x, KY + KR + 46);
    if (G.eigenschaften){
      schrift(ctx, 600, 12.5); ctx.fillStyle = '#ffe08a';
      z.eig.forEach((e, i) => ctx.fillText(e, z.x, KY + KR + 68 + i*17));
    }
    ctx.restore();
  }
  if (G.uebergaenge) uebergaengeZeichnen();
  if (A.beschriftung && !G.eigenschaften){
    schrift(ctx, 600, 12); ctx.fillStyle = 'rgba(232,238,245,0.75)'; ctx.textAlign = 'center';
    ctx.fillText('Tippe auf einen Kreis, um ihn genauer anzusehen.', 400, 350);
  }
}
function teil2Schritt(dt){ for (const k of Object.values(G.k)) kastenSchritt(k, dt); }

/* =====================================================================
   TEIL 3: Iodversuch zur Sublimation
   ===================================================================== */
const IB = { BODEN: 452, NETZ: 312, MUND: 330, X: 300 };
const BAD = {l: 168, r: 432, o: 172, u: 308, spiegel: 212};
const ROHR = {l: 244, r: 356, o: 74, u: 292};               // inneres Becherglas
const IN = {l: 250, r: 350, u: 287};
const RI = 6;
const uhrTop = x => 70 + 8*(1 - Math.pow((x - 300)/80, 2));  // Unterseite des Uhrglases
const I = {};
function teil3Neu(){
  Object.assign(I, { T: 20, brenner: false, eis: I.eis ?? false, t: 0, tz: []});
  const reihen = [8, 7, 8, 7, 6, 5, 4];
  let y = IN.u - RI;
  reihen.forEach((n, r) => {
    const x0 = 300 - (n - 1)*RI;
    for (let i = 0; i < n; i++) I.tz.push({z: 'fest', gx: x0 + i*2*RI, gy: y, x: x0 + i*2*RI, y, ph: zufall(0, 7), f: zufall(9, 14), vx: 0, vy: 0});
    y -= 2*RI*0.866;
  });
  I.verd = 0;
}
const zahl = z => I.tz.reduce((n, p) => n + (p.z === z ? 1 : 0), 0);
function freieKristallteilchen(){
  // Teilchen des Kristalls unten, über denen kein anderes Teilchen liegt
  const fest = I.tz.filter(p => p.z === 'fest');
  return fest.filter(p => !fest.some(q => q !== p && q.gy < p.gy - 1 && Math.abs(q.gx - p.gx) < RI*1.2 && p.gy - q.gy < 2.2*RI));
}
function anlagern(p, wo){
  p.z = wo; p.vx = 0; p.vy = 0; p.ph = zufall(0, 7); p.f = zufall(9, 14);
  if (wo === 'oben'){
    // Kristall wächst Schicht für Schicht: nächster freier Platz in der obersten freien Schicht
    const belegt = I.tz.filter(q => q !== p && q.z === 'oben');
    let wahl = null;
    for (let L = 0; L < 8 && !wahl; L++){
      let bd = Infinity;
      for (let x = IN.l + RI + (L % 2 ? RI : 0); x <= IN.r - RI + 0.1; x += 2*RI){
        const y = uhrTop(x) + RI + L*2*RI*0.866;
        if (belegt.some(q => Math.hypot(q.gx - x, q.gy - y) < 2*RI - 1)) continue;
        if (L > 0 && !belegt.some(q => Math.hypot(q.gx - x, q.gy - y) < 2*RI + 1)) continue; // muss an Kristall anliegen
        const d = Math.abs(x - p.x);
        if (d < bd){ bd = d; wahl = {x, y}; }
      }
    }
    if (!wahl) wahl = {x: p.x, y: uhrTop(p.x) + RI};
    p.gx = wahl.x; p.gy = wahl.y;
  } else { // an der Wand
    const links = p.x < 300;
    p.gx = links ? IN.l + RI : IN.r - RI; p.gy = p.y;
    let n = 0;
    while (I.tz.some(q => q !== p && q.z === 'wand' && Math.hypot(q.gx - p.gx, q.gy - p.gy) < 2*RI - 0.5) && n++ < 20){
      p.gx += links ? 2*RI*0.866 : -2*RI*0.866;
    }
    p.z = 'wand';
  }
}
function teil3Schritt(dt){
  I.t += dt;
  // Wasserbad: wird auf 80 °C geregelt, kühlt ohne Brenner langsam ab
  if (I.brenner) I.T = Math.min(80, I.T + 6*dt);
  else I.T = Math.max(20, I.T - 0.035*(I.T - 20)*dt);
  // Sublimation an der Kristalloberfläche
  const gesaettigt = zahl('gas') >= 16;            // Dampf ist gesättigt
  const rate = gesaettigt ? 0 : 0.7*Math.exp((I.T - 80)/9);
  I.verd += rate*dt;
  while (I.verd >= 1){
    I.verd--;
    const frei = freieKristallteilchen();
    if (!frei.length) break;
    const p = frei[Math.floor(Math.random()*frei.length)];
    p.z = 'gas'; const a = zufall(-2.5, -0.65), v = zufall(150, 200);
    p.vx = Math.cos(a)*v; p.vy = Math.sin(a)*v;
  }
  const kaltWand = I.T < 45;
  const s = reduziert ? 0.6 : 1;
  for (const p of I.tz){
    if (p.z === 'gas'){
      const v = Math.hypot(p.vx, p.vy) || 1, soll = (120 + 1.2*I.T)*s, f = 1 + (soll/v - 1)*Math.min(1, dt);
      p.vx *= f; p.vy *= f;
      p.x += p.vx*dt; p.y += p.vy*dt;
      if (p.x < IN.l + RI){ p.x = IN.l + RI; p.vx = Math.abs(p.vx); if (kaltWand && Math.random() < 0.25) anlagern(p, 'wand'); }
      else if (p.x > IN.r - RI){ p.x = IN.r - RI; p.vx = -Math.abs(p.vx); if (kaltWand && Math.random() < 0.25) anlagern(p, 'wand'); }
      if (p.z !== 'gas') continue;
      const top = uhrTop(p.x) + RI;
      const oben = I.tz.filter(q => q.z === 'oben');
      const hindernis = oben.find(q => Math.hypot(q.x - p.x, q.y - p.y) < 2*RI);
      if (p.y < top || hindernis){
        if (I.eis && Math.random() < 0.55){ anlagern(p, 'oben'); continue; }
        p.y = Math.max(p.y, top); p.vy = Math.abs(p.vy);
      }
      if (p.y > IN.u - RI){ p.y = IN.u - RI; p.vy = -Math.abs(p.vy); }
      // Abprallen am Kristall
      for (const q of I.tz){
        if (q.z !== 'fest' && q.z !== 'wand') continue;
        const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
        if (d < 2*RI && d > 0.01){
          const nx = dx/d, ny = dy/d, vn = p.vx*nx + p.vy*ny;
          p.x = q.x + nx*2*RI; p.y = q.y + ny*2*RI;
          if (vn < 0){ p.vx -= 2*vn*nx; p.vy -= 2*vn*ny; }
          if (kaltWand && Math.random() < 0.2 && q.z === 'fest'){ p.z = 'fest'; p.gx = p.x; p.gy = p.y; p.vx = p.vy = 0; }
          break;
        }
      }
    } else {
      const amp = 0.6 + 1.2*(I.T - 20)/60;
      p.ph += p.f*dt; p.x = p.gx + Math.sin(p.ph)*amp; p.y = p.gy + Math.cos(p.ph*1.3)*amp;
    }
  }
  stoesse(I.tz.filter(p => p.z === 'gas'), RI);
}
function flamme(x, mund, netz, t){
  const f = reduziert ? 1 : 1 + 0.03*Math.sin(t*40);
  const glow = ctx.createRadialGradient(x, netz + 4, 4, x, netz + 4, 70);
  glow.addColorStop(0, 'rgba(150,170,255,0.55)'); glow.addColorStop(1, 'rgba(60,80,220,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(x, netz + 8, 70, 30, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(110,130,255,0.55)';
  ctx.beginPath(); ctx.moveTo(x - 12, mund); ctx.quadraticCurveTo(x - 30, netz + 2, x - 50, netz); ctx.lineTo(x + 50, netz); ctx.quadraticCurveTo(x + 30, netz + 2, x + 12, mund); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(225,245,255,0.95)';
  ctx.beginPath(); ctx.moveTo(x - 7, mund); ctx.lineTo(x, mund - 13*f); ctx.lineTo(x + 7, mund); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function teil3Zeichnen(t){
  const {BODEN, NETZ, MUND, X} = IB;
  Szene.hintergrund(ctx, -100, -100, W + 200, H + 200, BODEN);
  // Stativ mit Klemme
  ctx.fillStyle = '#5c6670'; ctx.fillRect(500, 40, 8, BODEN - 40); ctx.fillRect(470, BODEN - 9, 70, 9);
  ctx.fillStyle = '#9aa4af'; ctx.fillRect(ROHR.r + 4, 136, 500 - ROHR.r - 4, 7);
  ctx.fillStyle = '#2a2f35'; ctx.beginPath(); ctx.arc(504, 139, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#b4561c'; ctx.fillRect(ROHR.r - 2, 126, 10, 26);
  Szene.teclu(ctx, {x: X, mundY: MUND, bodenY: BODEN, luft: I.brenner ? 0.75 : 0.2, schlauchBisX: W + 20});
  // Dreifuß und Drahtnetz
  ctx.strokeStyle = '#7f8a96'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(X - 92, NETZ + 4); ctx.lineTo(X - 122, BODEN); ctx.moveTo(X + 92, NETZ + 4); ctx.lineTo(X + 122, BODEN); ctx.stroke();
  ctx.fillStyle = '#8a949f'; ctx.fillRect(X - 140, NETZ - 4, 280, 4);
  ctx.fillStyle = '#5f6872'; ctx.fillRect(X - 132, NETZ, 264, 5);
  ctx.fillStyle = I.brenner ? '#f3a36b' : '#d9dde2'; ctx.fillRect(X - 50, NETZ - 4, 100, 4);
  if (I.brenner) flamme(X, MUND, NETZ, t);
  // Wasserbad
  const warm = (I.T - 20)/60;
  ctx.fillStyle = `rgba(${70 + 60*warm},${140 - 20*warm},${220 - 60*warm},0.30)`;
  ctx.fillRect(BAD.l + 4, BAD.spiegel, BAD.r - BAD.l - 8, BAD.u - BAD.spiegel - 4);
  ctx.strokeStyle = 'rgba(160,205,255,0.85)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(BAD.l + 4, BAD.spiegel); ctx.lineTo(BAD.r - 4, BAD.spiegel); ctx.stroke();
  if (I.T > 50){ // Wärmeschlieren
    ctx.strokeStyle = `rgba(255,220,190,${0.12*warm})`; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++){ const x = BAD.l + 20 + i*52 + (i > 1 ? 112 : 0); if (x > ROHR.l - 6 && x < ROHR.r + 6) continue; const ph = (t*0.6 + i*0.3) % 1;
      ctx.beginPath(); ctx.moveTo(x, BAD.u - 10 - ph*60); ctx.quadraticCurveTo(x + 6, BAD.u - 20 - ph*60, x, BAD.u - 30 - ph*60); ctx.stroke(); }
  }
  // inneres Becherglas: violetter Ioddampf
  const gas = zahl('gas');
  ctx.fillStyle = `rgba(170,70,200,${Math.min(0.5, gas*0.022)})`;
  ctx.fillRect(IN.l, uhrTop(300) - 8, IN.r - IN.l, IN.u - uhrTop(300) + 8);
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(ROHR.l + 2, ROHR.o); ctx.lineTo(ROHR.l + 2, ROHR.u - 2); ctx.lineTo(ROHR.r - 2, ROHR.u - 2); ctx.lineTo(ROHR.r - 2, ROHR.o); ctx.stroke();
  ctx.fillStyle = 'rgba(200,225,250,0.08)'; ctx.fillRect(ROHR.l, ROHR.o, ROHR.r - ROHR.l, ROHR.u - ROHR.o);
  // Außenglas des Wasserbads
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(BAD.l + 2, BAD.o); ctx.lineTo(BAD.l + 2, BAD.u - 2); ctx.lineTo(BAD.r - 2, BAD.u - 2); ctx.lineTo(BAD.r - 2, BAD.o); ctx.stroke();
  ctx.fillStyle = '#f2f7fb'; ctx.fillRect(BAD.l - 3, BAD.o - 3, BAD.r - BAD.l + 6, 3);
  // Uhrglas
  ctx.strokeStyle = 'rgba(230,242,252,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(220, 62); ctx.quadraticCurveTo(300, 86, 380, 62); ctx.stroke();
  ctx.fillStyle = 'rgba(200,225,250,0.15)'; ctx.beginPath(); ctx.moveTo(220, 62); ctx.quadraticCurveTo(300, 86, 380, 62); ctx.closePath(); ctx.fill();
  if (I.eis){
    ctx.fillStyle = 'rgba(120,180,240,0.35)'; ctx.beginPath(); ctx.moveTo(236, 66); ctx.quadraticCurveTo(300, 80, 364, 66); ctx.lineTo(352, 62); ctx.lineTo(248, 62); ctx.closePath(); ctx.fill();
    eiswuerfel(268, 52, 26, -0.12); eiswuerfel(300, 48, 28, 0.08); eiswuerfel(333, 53, 25, 0.2);
  }
  // Iodteilchen
  for (const p of I.tz){
    if (p.z === 'gas'){ schweif(ctx, p, RI, 'rgba(200,140,255,'); kugel(ctx, p.x, p.y, RI, 'ioddampf'); }
    else kugel(ctx, p.x, p.y, RI, 'iod');
  }
  // Anzeigen rechts
  Szene.schild(ctx, 12, 12, `Wasserbad: ${Math.round(I.T)} °C`, '#ffd28a');
  Szene.schild(ctx, 12, 40, 'Iod schmilzt erst bei 114 °C', '#e8eef5');
  const fx = 560;
  ctx.save(); schrift(ctx, 700, 15); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('Iodteilchen zählen', fx, 196);
  schrift(ctx, 600, 13);
  const zeilen = [['iod', 'fest, unten im Glas', zahl('fest')], ['ioddampf', 'gasförmig (Ioddampf)', gas], ['iod', 'fest, am Uhrglas', zahl('oben') + zahl('wand')]];
  zeilen.forEach(([art, txt, n], i) => {
    const y = 222 + i*24; kugel(ctx, fx + 6, y - 4, 6, art);
    ctx.fillStyle = '#e8eef5'; ctx.fillText(txt, fx + 20, y);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd28a'; ctx.fillText(String(n), 790, y); ctx.textAlign = 'left';
  });
  // Zustandsübergang hervorheben
  const sub = I.T > 45 && gas > 0, resub = zahl('oben') + zahl('wand') > 0 && (I.eis || I.T < 45);
  schrift(ctx, 700, 14);
  ctx.fillStyle = sub ? '#f5a35f' : 'rgba(245,163,95,0.35)'; ctx.fillText('fest → gasförmig: Sublimieren', fx, 312);
  ctx.fillStyle = resub ? '#9fd0ff' : 'rgba(159,208,255,0.35)'; ctx.fillText('gasförmig → fest: Resublimieren', fx, 336);
  ctx.restore();
  if (A.beschriftung){
    marke(ROHR.l + 2, 110, 150, 96, 'Becherglas', false);
    marke(BAD.l + 2, 260, 150, 250, 'Wasserbad', false);
    const k = I.tz.find(p => p.z === 'fest');
    if (k) marke(k.x, k.y, 150, 330, 'festes Iod (Kristalle)', false);
    const g = I.tz.find(p => p.z === 'gas');
    if (g) marke(g.x, g.y, 150, 180, 'violetter Ioddampf', false);
    marke(372, 64, 560, 64, I.eis ? 'Uhrglas mit Eiswürfeln' : 'Uhrglas', true);
    const o = I.tz.find(p => p.z === 'oben' || p.z === 'wand');
    if (o) marke(o.x, o.y, 560, 130, 'neue Iodkristalle', true);
    marke(X - 10, 380, 150, 400, 'Teclubrenner', false);
    marke(504, 410, 560, 410, 'Stativ', true);
  }
}

/* =====================================================================
   TEIL 4: Die Aussagen des Teilchenmodells
   ===================================================================== */
const AU = { gezeigt: 1, karten: [] };
const KARTEN = [
  {text: '1. Alle Stoffe bestehen aus kleinsten Teilchen. Man kann sie nicht sehen, auch nicht mit dem Lichtmikroskop.',
   kaesten: [{art: 'fluessig', farbe: 'wasser', rp: 8, label: 'Wasser'}, {art: 'fest', farbe: 'iod', rp: 8, label: 'Iod'}]},
  {text: '2. Die Teilchen eines Stoffes sind untereinander gleich. Teilchen verschiedener Stoffe unterscheiden sich, zum Beispiel in Größe und Masse.',
   kaesten: [{art: 'fest', farbe: 'wasser', rp: 7, label: 'Eis: kleine Teilchen'}, {art: 'fest', farbe: 'iod', rp: 11, label: 'Iod: große Teilchen'}]},
  {text: '3. Die Teilchen bewegen sich ständig. Je höher die Temperatur, desto schneller bewegen sie sich.',
   kaesten: [{art: 'gas', farbe: 'wasser', rp: 7, n: 6, speed: 0.4, label: 'kälter: langsam'}, {art: 'gas', farbe: 'wasser', rp: 7, n: 6, speed: 1.6, label: 'heißer: schnell'}]},
  {text: '4. Zwischen den Teilchen ist nichts, also auch keine Luft. Man nennt das leeren Raum.',
   kaesten: [{art: 'gas', farbe: 'wasser', rp: 8, n: 6, speed: 0.8, label: 'Wasserdampf', breit: true}]}
];
const KW = 380, KH = 222;
function teil4Neu(){
  AU.karten = KARTEN.map((k, i) => {
    const x0 = 14 + (i % 2)*392, y0 = 12 + Math.floor(i/2)*234;
    const kaesten = k.kaesten.map((b, j) => {
      const w = b.breit ? KW - 28 : (KW - 40)/2, x = x0 + 14 + j*(w + 12);
      return Object.assign(neuerKasten({form: 'rechteck', x, y: y0 + 86, w, h: 110, art: b.art, rp: b.rp, n: b.n, farbe: b.farbe, speed: b.speed ?? 1, bg: '#0c2440'}), {label: b.label});
    });
    return {x0, y0, text: k.text, kaesten};
  });
}
function teil4Zeichnen(){
  Szene.hintergrund(ctx, -100, -100, W + 200, H + 200, null);
  AU.karten.forEach((k, i) => {
    const sichtbar = i < AU.gezeigt;
    ctx.save();
    ctx.fillStyle = sichtbar ? 'rgba(8,20,35,0.82)' : 'rgba(8,20,35,0.4)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(k.x0, k.y0, KW, KH, 10) : ctx.rect(k.x0, k.y0, KW, KH); ctx.fill();
    ctx.strokeStyle = sichtbar ? Szene.ORANGE : 'rgba(200,215,230,0.35)'; ctx.lineWidth = 1.5;
    if (!sichtbar) ctx.setLineDash([7, 6]);
    ctx.stroke(); ctx.setLineDash([]);
    if (!sichtbar){
      schrift(ctx, 700, 44); ctx.fillStyle = 'rgba(200,215,230,0.35)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', k.x0 + KW/2, k.y0 + KH/2); ctx.restore(); return;
    }
    schrift(ctx, 700, 14); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    umbrechen(ctx, k.text, k.x0 + 14, k.y0 + 24, KW - 28, 18);
    for (const b of k.kaesten){
      kastenZeichnen(ctx, b);
      schrift(ctx, 600, 12); ctx.fillStyle = '#ffe08a'; ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + b.w/2, b.y + b.h + 16);
    }
    if (i === 3 && A.beschriftung){
      // auf eine Lücke zeigen
      const b = k.kaesten[0];
      let best = null, bd = 0;
      for (let gx = b.x + 20; gx < b.x + b.w - 20; gx += 12) for (let gy = b.y + 20; gy < b.y + b.h - 20; gy += 12){
        let d = Infinity; for (const p of b.t) d = Math.min(d, Math.hypot(p.x - gx, p.y - gy));
        if (d > bd){ bd = d; best = {x: gx, y: gy}; }
      }
      if (!k.luecke) k.luecke = best; else { k.luecke.x += (best.x - k.luecke.x)*0.08; k.luecke.y += (best.y - k.luecke.y)*0.08; }
      ctx.strokeStyle = Szene.ORANGE; ctx.fillStyle = Szene.ORANGE; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(k.luecke.x, k.luecke.y, 3.2, 0, 7); ctx.fill();
      schrift(ctx, 700, 12); ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
      ctx.fillStyle = 'rgba(8,20,35,0.92)'; const tw = ctx.measureText('leerer Raum').width + 12;
      ctx.fillRect(k.luecke.x + 8, k.luecke.y - 9, tw, 18); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText('leerer Raum', k.luecke.x + 14, k.luecke.y);
    }
    ctx.restore();
  });
}
function teil4Schritt(dt){
  AU.karten.forEach((k, i) => { if (i < AU.gezeigt) for (const b of k.kaesten) kastenSchritt(b, dt); });
}

/* ---------- Untertitel ---------- */
function text(){
  let s = '';
  if (A.teil === 1){
    if (Z.z > 2.05 && Z.z < 2.95) s = SPRUNG_TEXT;
    else s = STUFEN[Math.round(Z.z)].text;
  } else if (A.teil === 2){
    s = G.auswahl ? ZU.find(z => z.id === G.auswahl).text
      : G.uebergaenge ? 'Die Übergänge zwischen den Aggregatzuständen haben eigene Namen. Beim Erwärmen (orange) werden die Teilchen schneller, beim Abkühlen (blau) langsamer. Iod kann direkt von fest zu gasförmig wechseln: Es sublimiert.'
      : 'Derselbe Stoff, drei Aggregatzustände: Eis, flüssiges Wasser und Wasserdampf bestehen alle aus denselben Wasserteilchen. Verschieden sind nur ihre Anordnung, ihr Abstand und ihre Bewegung.';
  } else if (A.teil === 3){
    const gas = zahl('gas'), neu = zahl('oben') + zahl('wand');
    if (neu > 2 && I.eis && I.brenner) s = 'Am kalten Uhrglas geben die Iodteilchen Energie ab, werden langsamer und lagern sich wieder geordnet aneinander. Es entstehen neue Iodkristalle. Den direkten Übergang von gasförmig zu fest nennt man Resublimieren.';
    else if (!I.brenner && I.t > 1 && (gas > 0 || neu > 0)) s = 'Der Brenner ist aus. Das Wasserbad kühlt ab, die Sublimation hört auf. Die Iodteilchen im Dampf lagern sich an den kälter werdenden Glaswänden wieder als Kristalle an.';
    else if (I.T >= 60 && gas > 2) s = 'Bei 80 °C wird das Iod nicht flüssig, denn es schmilzt erst bei 114 °C. Trotzdem lösen sich Teilchen aus dem Kristall: Iod geht direkt vom festen in den gasförmigen Zustand über. Es sublimiert.' + (I.eis ? '' : ' Lege nun die Eiswürfel auf das Uhrglas.');
    else if (I.brenner) s = 'Das Wasserbad wird erwärmt. Die Iodteilchen im Kristall schwingen stärker. Erste Teilchen lösen sich von der Oberfläche des Kristalls, der Dampf färbt sich violett.';
    else s = 'Im Becherglas liegt festes Iod: dunkelgraue, glänzende Kristalle. Das Becherglas steht in einem Wasserbad und ist mit einem Uhrglas abgedeckt. Schalte den Brenner an.';
  } else {
    s = AU.gezeigt < 4 ? 'Das Teilchenmodell in vier Aussagen. Mit „Nächste Aussage“ wird die nächste Karte aufgedeckt.' : 'Mit diesen vier Aussagen lassen sich die Aggregatzustände, das Schmelzen, Verdampfen und Sublimieren erklären.';
  }
  const el = $('untertitel'); if (el.textContent !== s) el.textContent = s;
}

/* ---------- Größe ---------- */
const sx = {s: 1, ox: 0, oy: 0};
let dpr = 1;
function groesse(){
  dpr = Math.min(2, devicePixelRatio || 1);
  const r = cv.getBoundingClientRect();
  cv.width = Math.round(r.width*dpr); cv.height = Math.round(r.height*dpr);
  sx.s = Math.min(r.width/W, r.height/H); sx.ox = (r.width - W*sx.s)/2; sx.oy = (r.height - H*sx.s)/2;
}
new ResizeObserver(groesse).observe(cv);

/* ---------- Bedienung ---------- */
function ui(){
  document.querySelectorAll('[data-teil]').forEach(b => { const an = +b.dataset.teil === A.teil; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  document.querySelectorAll('[data-fuer-teil]').forEach(g => g.hidden = +g.dataset.fuerTeil !== A.teil);
  const setz = (id, an) => { $(id).classList.toggle('on', an); $(id).setAttribute('aria-pressed', an); };
  setz('beschriftung', A.beschriftung); setz('pause', A.pause);
  $('pause').textContent = A.pause ? 'Weiter' : 'Pause';
  document.querySelectorAll('[data-tempo]').forEach(x => { const an = +x.dataset.tempo === A.tempo; x.classList.toggle('on', an); x.setAttribute('aria-pressed', an); });
  setz('fahrt', Z.fahrt); $('fahrt').textContent = Z.fahrt ? 'Zoomfahrt anhalten' : 'Zoomfahrt abspielen';
  $('rein').disabled = Z.ziel >= 3; $('raus').disabled = Z.ziel <= 0;
  document.querySelectorAll('[data-auswahl]').forEach(x => { const an = (x.dataset.auswahl || null) === (G.auswahl || '') || (x.dataset.auswahl === '' && !G.auswahl); x.classList.toggle('on', an); x.setAttribute('aria-pressed', an); });
  setz('eigenschaften', G.eigenschaften); setz('uebergaenge', G.uebergaenge);
  $('iodBrenner').textContent = I.brenner ? 'Brenner ausschalten' : 'Brenner anschalten'; $('iodBrenner').classList.toggle('on', I.brenner);
  setz('iodEis', I.eis); $('iodEis').textContent = I.eis ? 'Eiswürfel abnehmen' : 'Eiswürfel auf das Uhrglas legen';
  $('weiterAussage').disabled = AU.gezeigt >= 4;
  text();
}
function teilSetzen(n){ A.teil = n; ui(); }
document.querySelectorAll('[data-teil]').forEach(b => b.addEventListener('click', () => teilSetzen(+b.dataset.teil)));
$('beschriftung').addEventListener('click', () => { A.beschriftung = !A.beschriftung; ui(); });
$('pause').addEventListener('click', () => { A.pause = !A.pause; ui(); });
document.querySelectorAll('[data-tempo]').forEach(x => x.addEventListener('click', () => { A.tempo = +x.dataset.tempo; ui(); }));
// Teil 1
$('zoom').addEventListener('input', e => { Z.fahrt = false; Z.z = Z.ziel = +e.target.value; ui(); });
$('rein').addEventListener('click', () => { Z.fahrt = false; Z.ziel = Math.min(3, Math.floor(Z.ziel + 1e-6) + 1); ui(); });
$('raus').addEventListener('click', () => { Z.fahrt = false; Z.ziel = Math.max(0, Math.ceil(Z.ziel - 1e-6) - 1); ui(); });
$('fahrt').addEventListener('click', () => {
  if (Z.fahrt){ Z.fahrt = false; Z.ziel = Math.round(Z.z); }
  else { Z.fahrt = true; if (Z.z >= 2.999){ Z.z = 0; } Z.ziel = Math.round(Z.z); Z.warte = 1.5; }
  ui();
});
// Teil 2
function auswahl(id){ G.auswahl = G.auswahl === id ? null : id; ui(); }
document.querySelectorAll('[data-auswahl]').forEach(x => x.addEventListener('click', () => { G.auswahl = x.dataset.auswahl || null; ui(); }));
$('eigenschaften').addEventListener('click', () => { G.eigenschaften = !G.eigenschaften; ui(); });
$('uebergaenge').addEventListener('click', () => { G.uebergaenge = !G.uebergaenge; ui(); });
cv.addEventListener('click', e => {
  if (A.teil !== 2) return;
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left - sx.ox)/sx.s, y = (e.clientY - r.top - sx.oy)/sx.s;
  const z = ZU.find(z => Math.hypot(z.x - x, KY - y) < KR + 10);
  if (z) auswahl(z.id);
});
// Teil 3
$('iodBrenner').addEventListener('click', () => { I.brenner = !I.brenner; ui(); });
$('iodEis').addEventListener('click', () => { I.eis = !I.eis; ui(); });
$('iodNeu').addEventListener('click', () => { teil3Neu(); ui(); });
// Teil 4
$('weiterAussage').addEventListener('click', () => { AU.gezeigt = Math.min(4, AU.gezeigt + 1); ui(); });
$('vonVorn').addEventListener('click', () => { AU.gezeigt = 1; ui(); });

/* Lehrermodus: direkt springen */
function springen(ziel){
  if (ziel === 'teilchen'){ teilSetzen(1); Z.fahrt = false; Z.z = Z.ziel = 3; $('zoom').value = 3; }
  else if (ziel === 'uebergaenge'){ teilSetzen(2); G.eigenschaften = true; G.uebergaenge = true; G.auswahl = null; }
  else if (ziel === 'resub'){
    teilSetzen(3); teil3Neu(); I.brenner = true; I.eis = true;
    let n = 0; while ((zahl('oben') < 10 || zahl('gas') < 6) && n++ < 4000) teil3Schritt(1/30);
  }
  else if (ziel === 'aussagen'){ teilSetzen(4); AU.gezeigt = 4; }
  ui();
}
document.querySelectorAll('[data-springen]').forEach(x => x.addEventListener('click', () => springen(x.dataset.springen)));

/* ---------- Schleife ---------- */
let letzte = performance.now();
function bild(jetzt){
  const dt = Math.min(0.05, (jetzt - letzte)/1000); letzte = jetzt;
  const d = A.pause ? 0 : dt*A.tempo;
  const t = jetzt/1000;
  if (d > 0){
    if (A.teil === 1) teil1Schritt(d);
    else if (A.teil === 2) teil2Schritt(d);
    else if (A.teil === 3){ teil3Schritt(d); text(); }
    else teil4Schritt(d);
  }
  ctx.setTransform(dpr*sx.s, 0, 0, dpr*sx.s, dpr*sx.ox, dpr*sx.oy);
  ctx.clearRect(-sx.ox/sx.s, -sx.oy/sx.s, W + 2*sx.ox/sx.s, H + 2*sx.oy/sx.s);
  ctx.save(); ctx.beginPath(); ctx.rect(-sx.ox/sx.s, -sx.oy/sx.s, W + 2*sx.ox/sx.s, H + 2*sx.oy/sx.s); ctx.clip();
  if (A.teil === 1) teil1Zeichnen(d);
  else if (A.teil === 2) teil2Zeichnen(t);
  else if (A.teil === 3) teil3Zeichnen(t);
  else teil4Zeichnen();
  ctx.restore();
  requestAnimationFrame(bild);
}
teil2Neu(); teil3Neu(); teil4Neu();
groesse(); ui();
requestAnimationFrame(bild);
window.__teilchen = { A, Z, G, I, AU, springen, teilSetzen, teil3Schritt };
}
