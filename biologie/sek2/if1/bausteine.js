/* Gemeinsame Zeichenbausteine der Enzym-Seiten (Biologie Sekundarstufe II)
   Helfer, Moleküle, Enzym als Kugelkette, Spritzen mit Dreiwegehahn, Diagramme.
   Wird vor dem Skript der jeweiligen Seite geladen und braucht assets/szene.js. */
const $ = id => document.getElementById(id);
const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a)*t;
const glatt = t => { t = klemm(t, 0, 1); return t*t*(3 - 2*t); };
const zufall = (a, b) => a + Math.random()*(b - a);
const zahl = (x, st = 1) => x.toFixed(st).replace('.', ',');
const SCHRIFT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
const W = 960, H = 620;
/* fester Zufall, damit das Enzym immer gleich aussieht */
function wuerfel(s){ return () => { s = (s*1664525 + 1013904223) >>> 0; return s/4294967296; }; }
function leinwand(id){
  const cv = $(id), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
function text(ctx, t, x, y, o = {}){
  ctx.font = `${o.fett === false ? 400 : 600} ${o.px || 14}px ${SCHRIFT}`;
  ctx.fillStyle = o.farbe || '#e6eef7'; ctx.textAlign = o.aus || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(t, x, y);
}

/* ---------- Kugeln und Moleküle ---------- */
function kugel(ctx, x, y, r, f){
  const g = ctx.createRadialGradient(x - r*0.35, y - r*0.4, r*0.1, x, y, r);
  g.addColorStop(0, f[0]); g.addColorStop(0.4, f[1]); g.addColorStop(1, f[2]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
const F_O = ['#ffb3a8', '#e5382c', '#7d120c'], F_H = ['#ffffff', '#e4e9ef', '#8e9aa8'];
const F_ENZ = [['#dcecb4', '#8fb14c', '#40591b'], ['#cfe3a2', '#7da03c', '#364d15'], ['#e6f1c8', '#a0be63', '#4e6a25']];
const F_AZ = ['#ffe3bd', '#f0a03e', '#8a4a10'], F_FE = ['#ffd9b0', '#c8602a', '#5c210a'];
/* Moleküle als Kugelmodelle; s = Radius des Sauerstoffatoms */
const FORM = {
  S:  [[-0.72, 0, 'O'], [0.72, 0, 'O'], [-1.25, -0.95, 'H'], [1.25, 0.95, 'H']],
  W:  [[0, 0, 'O'], [-0.85, 0.7, 'H'], [0.85, 0.7, 'H']],
  O2: [[-0.68, 0, 'O'], [0.68, 0, 'O']]
};
function molekuel(ctx, typ, x, y, s, rot = 0, alpha = 1){
  ctx.globalAlpha = alpha;
  const c = Math.cos(rot), n = Math.sin(rot);
  for (const [a, b, e] of FORM[typ]) kugel(ctx, x + (a*c - b*n)*s, y + (a*n + b*c)*s, e === 'O' ? s : s*0.62, e === 'O' ? F_O : F_H);
  ctx.globalAlpha = 1;
}

/* ---------- Enzym als Kugelkette ----------
   gefaltet: dichte Kugelpackung mit Tasche (aktives Zentrum, Öffnung nach oben);
   entfaltet: dieselbe Kette als lockeres Knäuel. e = 0 … 1 mischt beide Formen. */
function enzymBauen(abstand, saat, tasche){
  const r = wuerfel(saat), pkt = [];
  for (let k = 0; k < 9000; k++){
    const a = r()*Math.PI*2, d = Math.sqrt(r()), rand = 0.93 + 0.07*Math.sin(3*a + 1) + 0.04*Math.sin(5*a);
    const x = Math.cos(a)*d*rand*1.05, y = Math.sin(a)*d*rand;
    const breite = y < tasche.boden ? tasche.breite*(1 + 0.35*klemm(-(y - tasche.boden), 0, 1)) : 0;
    if (Math.abs(x) < breite + abstand*0.35 && y < tasche.boden + abstand*0.3) continue;
    if (pkt.every(p => (p.x - x)**2 + (p.y - y)**2 > abstand**2))
      pkt.push({x, y, z: r(), f: Math.floor(r()*3), az: Math.abs(x) < tasche.breite + abstand*1.15 && y < tasche.boden + abstand*1.1 && y > tasche.boden - 0.45});
  }
  const kette = [pkt.splice(0, 1)[0]];               // Kettenreihenfolge: immer zum nächsten Nachbarn
  while (pkt.length){
    const l = kette.at(-1); let b = 0, bd = 9;
    pkt.forEach((p, i) => { const d = (p.x - l.x)**2 + (p.y - l.y)**2; if (d < bd){ bd = d; b = i; } });
    kette.push(pkt.splice(b, 1)[0]);
  }
  let w = 0.3, x = 0, y = 0; const n = kette.length;
  for (const p of kette){                            // Zufallsknäuel
    w += (r() - 0.5)*1.5; x += Math.cos(w)*abstand*0.8; y += Math.sin(w)*abstand*0.8;
    if (Math.hypot(x, y) > 1.25) w = Math.atan2(-y, -x) + (r() - 0.5);
    p.ux = x; p.uy = y;
  }
  const mx = kette.reduce((s, p) => s + p.ux, 0)/n, my = kette.reduce((s, p) => s + p.uy, 0)/n;
  kette.forEach((p, i) => { p.ux -= mx; p.uy -= my; p.i = i; });
  kette.tiefe = [...kette].sort((a, b) => a.z - b.z);
  kette.r = abstand*0.76;
  return kette;
}
function enzymZeichnen(ctx, k, x, y, R, e = 0){
  const px = p => x + lerp(p.x, p.ux, e)*R, py = p => y + lerp(p.y, p.uy, e)*R;
  if (e > 0.05){
    ctx.strokeStyle = `rgba(190,214,140,${0.8*Math.min(1, e*2)})`; ctx.lineWidth = Math.max(1.5, R*0.035); ctx.lineJoin = 'round';
    ctx.beginPath(); k.forEach((p, i) => i ? ctx.lineTo(px(p), py(p)) : ctx.moveTo(px(p), py(p))); ctx.stroke();
  }
  const r = k.r*R*lerp(1, 0.72, e);
  if (e < 0.5){ ctx.fillStyle = `rgba(38,56,15,${1 - 2*e})`; ctx.beginPath(); for (const p of k){ ctx.moveTo(px(p), py(p)); ctx.arc(px(p), py(p), r*1.3, 0, 7); } ctx.fill(); }   // dunkler Grund schließt Lücken
  for (const p of k.tiefe) kugel(ctx, px(p), py(p), r*(0.9 + 0.2*p.z), p.az ? F_AZ : F_ENZ[p.f]);
}
const ENZ_KLEIN = enzymBauen(0.22, 11, {boden: -0.12, breite: 0.25});
const ENZ_GROSS = enzymBauen(0.135, 5, {boden: -0.28, breite: 0.34});
const bilder = new Map();
function enzymBild(R, e){                            // gezeichnete Enzyme zwischenspeichern
  const s = `${R}|${Math.round(e*20)}`;
  if (!bilder.has(s)){
    const c = document.createElement('canvas'), g = 1.7*R; c.width = c.height = 4*g;
    const x = c.getContext('2d'); x.scale(2, 2); enzymZeichnen(x, ENZ_KLEIN, g, g, R, Math.round(e*20)/20); c.g = g; bilder.set(s, c);
  }
  return bilder.get(s);
}

/* ---------- Lupe mit Enzymen und Molekülen ---------- */
class Lupe {
  constructor(cx, cy, R, enzyme, s){ Object.assign(this, {cx, cy, R, s, mol: [], uhr: 0, tempo: 1, soll: 10, rate: 1, entf: 0, abbau: false, ionen: null, bleibt: false});
    this.enz = enzyme.map(([x, y, r, w]) => ({x: cx + x*R, y: cy + y*R, r: r*R, w, frei: 0})); }
  tasche(e){ return {x: e.x + Math.sin(e.w)*e.r*0.3, y: e.y - Math.cos(e.w)*e.r*0.3}; }
  neu(typ, x, y, extra){ const w = zufall(0, 6.28); this.mol.push({typ, x, y, vx: Math.cos(w)*26, vy: Math.sin(w)*26, rot: zufall(0, 6), dr: zufall(-1, 1), a: 0, alter: 0, ...extra}); }
  schritt(dt){
    const {cx, cy, R, s} = this;
    let frei = this.mol.filter(m => m.typ === 'S' && !m.ziel && !m.weg);
    for (let i = frei.length; i < this.soll; i++){ const w = zufall(0, 6.28), d = this.erst ? R*0.88 : R*Math.sqrt(zufall(0.05, 0.8)); this.neu('S', cx + Math.cos(w)*d, cy + Math.sin(w)*d); }
    this.erst = true;
    if (frei.length > this.soll + 2) for (let i = this.soll; i < frei.length; i++) frei[i].weg = true;
    this.uhr += dt*this.rate;
    if (this.uhr >= 1){
      this.uhr = Math.min(this.uhr - 1, 1);
      const e = this.enz.filter(e => !e.frei && !e.hemm), S = frei.filter(m => !m.weg);
      if (e.length && S.length){
        let b = null, bd = 1e9;
        for (const en of e){ const t = this.tasche(en); for (const m of S){ const d = Math.hypot(m.x - t.x, m.y - t.y); if (d < bd){ bd = d; b = [en, m]; } } }
        b[0].frei = 1; b[1].ziel = b[0];
      }
    }
    for (const m of this.mol){
      m.alter += dt; m.rot += m.dr*dt*this.tempo;
      m.a = m.weg ? m.a - dt*2.5 : Math.min(1, m.a + dt*3);
      if (m.ziel){
        const t = this.tasche(m.ziel), aussen = {x: m.ziel.x + Math.sin(m.ziel.w)*m.ziel.r*1.25, y: m.ziel.y - Math.cos(m.ziel.w)*m.ziel.r*1.25};
        const z = m.vor ? t : aussen, dx = z.x - m.x, dy = z.y - m.y, d = Math.hypot(dx, dy), v = 150*dt*Math.max(0.5, this.tempo);
        if (d > v){ m.x += dx/d*v; m.y += dy/d*v; }
        else if (!m.vor) m.vor = true;
        else { m.x = t.x; m.y = t.y; m.halt = (m.halt || 0) + dt;
          if (m.halt > 0.45/Math.max(0.5, this.tempo)){
            m.a = 0; m.weg = true; const w = m.ziel.w - Math.PI/2, k = {vx: Math.cos(w)*70, vy: Math.sin(w)*70, a: 1, raus: m.ziel};
            this.neu('W', t.x, t.y, k); m.ziel.zahl = (m.ziel.zahl || 0) + 1;
            if (m.ziel.zahl % 2 === 0) this.neu('O2', t.x, t.y - s, {...k, vx: k.vx*1.25 + 12, vy: k.vy*1.25});
            m.ziel.frei = 0;
          } }
        continue;
      }
      if (m.typ !== 'S' && m.alter > 3.2 && !this.bleibt)   // bleibt: Produkte sammeln sich an
        m.weg = true;
      const f = this.tempo;
      m.vx += zufall(-1, 1)*260*dt; m.vy += zufall(-1, 1)*260*dt;
      const v = Math.hypot(m.vx, m.vy); if (v > 42 && m.alter > 0.5){ m.vx *= 0.94; m.vy *= 0.94; }
      m.x += m.vx*dt*f; m.y += m.vy*dt*f;
      if (m.alter > 0.9) m.raus = null;
      for (const e of this.enz){                     // Enzyme sind undurchdringlich
        if (m.raus === e) continue;
        const dx = m.x - e.x, dy = m.y - e.y, d = Math.hypot(dx, dy) || 1, g = e.r*1.08 + s*1.3;
        if (d < g){ m.x = e.x + dx/d*g; m.y = e.y + dy/d*g; const n = (m.vx*dx + m.vy*dy)/d; if (n < 0){ m.vx -= 2*n*dx/d; m.vy -= 2*n*dy/d; } }
      }
      const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy) || 1, g = R - s*2;
      if (d > g){ m.x = cx + dx/d*g; m.y = cy + dy/d*g; const n = (m.vx*dx + m.vy*dy)/d; if (n > 0){ m.vx -= 2*n*dx/d; m.vy -= 2*n*dy/d; } }
    }
    this.mol = this.mol.filter(m => m.a > 0 || !m.weg);
  }
  zeichnen(ctx, px, py){
    const {cx, cy, R} = this;
    if (px != null){
      const a = Math.atan2(py - cy, px - cx), d = Math.hypot(px - cx, py - cy), w = Math.acos(Math.min(1, R/d));
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(cx + R*Math.cos(a + w), cy + R*Math.sin(a + w));
      ctx.moveTo(px, py); ctx.lineTo(cx + R*Math.cos(a - w), cy + R*Math.sin(a - w)); ctx.stroke();
      ctx.setLineDash([]); ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    ctx.fillStyle = '#0a1a2c'; ctx.fillRect(cx - R, cy - R, 2*R, 2*R);
    if (this.ionen) this.ionen(ctx);
    for (const e of this.enz){
      const b = enzymBild(e.r, e.entf ?? this.entf);
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.w); ctx.drawImage(b, -b.g, -b.g, 2*b.g, 2*b.g); ctx.restore();
    }
    for (const e of this.enz) if (e.hemm && this.hemmstoff) this.hemmstoff(ctx, e, this.tasche(e));
    for (const m of this.mol) molekuel(ctx, m.typ, m.x, m.y, this.s, m.rot, klemm(m.a, 0, 1));
    ctx.restore();
    ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R - 3.5, 0, 7); ctx.stroke();
  }
}
function legende(ctx, x, y){
  for (const [t, n] of [['S', 'H₂O₂'], ['W', 'H₂O'], ['O2', 'O₂']]){ molekuel(ctx, t, x + 10, y, 6, 0); text(ctx, n, x + 25, y + 1, {px: 13}); x += 76; }
}

/* ---------- Versuchsaufbau: zwei Spritzen am Dreiwegehahn ----------
   Große Spritze 60 ml (5,4 px je ml), kleine Spritze 10 ml (15 px je ml), beide liegend. */
const HX = 318, BX = HX + 62, PX = 5.4, RG = 41, RK = 24;
const gasblasen = [];
function segmentHoehe(anteil){                       // Füllhöhe im liegenden Zylinder (0 … 2) aus dem Volumenanteil
  if (anteil >= 0.999) return 2;
  let a = 0, b = 2;
  for (let i = 0; i < 30; i++){ const h = (a + b)/2, A = Math.acos(1 - h) - (1 - h)*Math.sqrt(2*h - h*h); if (A/Math.PI < anteil) a = h; else b = h; }
  return (a + b)/2;
}
function glasrohr(ctx, x, y, w, r){
  const g = ctx.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, 'rgba(225,240,255,0.42)'); g.addColorStop(0.16, 'rgba(255,255,255,0.20)'); g.addColorStop(0.3, 'rgba(200,225,250,0.05)');
  g.addColorStop(0.8, 'rgba(190,215,240,0.06)'); g.addColorStop(1, 'rgba(200,225,250,0.34)');
  ctx.fillStyle = g; ctx.fillRect(x, y - r, w, 2*r);
  ctx.strokeStyle = 'rgba(222,236,250,0.85)'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + w, y - r); ctx.moveTo(x, y + r); ctx.lineTo(x + w, y + r); ctx.stroke();
}
function kolben(ctx, x, y, r, dir, stange){          // x = Stirnfläche, dir = Richtung der Stange
  const s = ctx.createLinearGradient(0, y - r*0.55, 0, y + r*0.55);
  s.addColorStop(0, '#f4f7fa'); s.addColorStop(0.45, '#cdd6df'); s.addColorStop(0.5, '#8995a2'); s.addColorStop(0.55, '#d5dde5'); s.addColorStop(1, '#8a96a3');
  ctx.fillStyle = s; const x1 = x + dir*stange;
  ctx.fillRect(Math.min(x, x1), y - r*0.5, stange, r);
  ctx.beginPath(); ctx.roundRect(x1 - 5, y - r*1.12, 10, r*2.24, 4); ctx.fill();
  const g = ctx.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, '#5a636e'); g.addColorStop(0.3, '#2c333b'); g.addColorStop(1, '#0d1013');
  ctx.fillStyle = g; const b = r*0.42, xl = dir > 0 ? x : x - b;
  ctx.beginPath(); ctx.roundRect(xl, y - r + 1, b, 2*r - 2, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xl + b*0.5, y - r + 3); ctx.lineTo(xl + b*0.5, y + r - 3); ctx.stroke();
}
/* o: {cy, klein (ml), gross (ml Kolbenstellung), fluessig (ml), hahn (0 = Durchfluss, 1 = kleine Spritze gesperrt), rate (ml/s), dt, gemischt (0…1)}
   wahlweise: winkel (Richtung von OFF in Grad, 0 = oben, statt hahn), kleinFl (ml Flüssigkeit in der kleinen Spritze, Rest ist Luft),
   farbe ([oben, unten] der Flüssigkeit in beiden Spritzen), offen (oberer Anschluss ohne Stopfen), ohneMarke (Ablesewert nicht anzeigen) */
function apparat(ctx, o){
  const y = o.cy, x1 = BX + o.gross*PX, kl = HX - 62;
  // Schatten auf dem Tisch
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(HX + 150, y + RG + 13, 330, 7, 0, 0, 7); ctx.fill();
  // Flüssigkeit kleine Spritze
  const kx = kl - o.klein*15;
  ctx.fillStyle = o.farbe ? o.farbe[1] : 'rgba(150,205,255,0.38)';
  const kh = o.kleinFl == null ? 2 : o.klein > 0 ? segmentHoehe(o.kleinFl/o.klein) : 0;
  if (kh > 0.01) ctx.fillRect(kx, y + RK - 1 - kh*(RK - 1), kl - kx, kh*(RK - 1));
  // Gasraum und Flüssigkeit große Spritze
  ctx.save(); ctx.beginPath(); ctx.rect(BX, y - RG + 1, x1 - BX, 2*RG - 2); ctx.clip();
  const h = segmentHoehe(o.fluessig/(Math.max(o.gross, o.fluessig) || 1)), sp = y + RG - h*RG;
  const g = ctx.createLinearGradient(0, sp, 0, y + RG), m = o.gemischt;
  g.addColorStop(0, `rgba(${lerp(222,232,m)},${lerp(190,212,m)},${lerp(128,164,m)},0.86)`); g.addColorStop(1, `rgba(${lerp(178,190,m)},${lerp(143,163,m)},${lerp(84,112,m)},0.9)`);
  if (o.farbe){ const f = ctx.createLinearGradient(0, sp, 0, y + RG); f.addColorStop(0, o.farbe[0]); f.addColorStop(1, o.farbe[1]); ctx.fillStyle = f; } else ctx.fillStyle = g;
  if (o.fluessig > 0.01) ctx.fillRect(BX, sp, x1 - BX, 2*RG);
  // Blasen im Reaktionsgemisch und Schaum an der Oberfläche
  const br = x1 - BX;
  if (o.dt > 0 && o.rate > 0) for (let i = 0; i < 5; i++) if (gasblasen.length < 170 && Math.random() < o.rate*1.1) gasblasen.push({u: Math.random(), y: y + RG - zufall(3, 9), r: zufall(1.2, 3.4), l: 0});
  for (let i = gasblasen.length - 1; i >= 0; i--){
    const b = gasblasen[i]; b.y -= (22 + b.r*7)*o.dt;
    if (b.y < sp + b.r){ b.y = Math.max(y - RG + b.r + 1, sp - b.r*0.4); b.l += o.dt; }
    if (b.l > 1.3 || (o.rate <= 0 && b.l > 0.5) || o.weg){ gasblasen.splice(i, 1); continue; }
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(BX + 4 + b.u*(br - 8), b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
  }
  if (h < 1.98 && o.fluessig > 0.01){ ctx.strokeStyle = 'rgba(255,250,235,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(BX, sp); ctx.lineTo(x1, sp); ctx.stroke(); }
  ctx.restore();
  // Spitzen und Hahnkörper
  const met = ctx.createLinearGradient(0, y - 12, 0, y + 12);
  met.addColorStop(0, '#eef4fa'); met.addColorStop(0.5, '#b9c8d8'); met.addColorStop(1, '#7488a0');
  ctx.fillStyle = met; ctx.strokeStyle = 'rgba(20,40,64,0.6)'; ctx.lineWidth = 1;
  for (const [a, b, r] of [[BX, HX + 42, RG], [kl, HX - 42, RK]]){
    const d = Math.sign(b - a);
    ctx.beginPath(); ctx.moveTo(a, y - r); ctx.lineTo(a + d*7, y - r*0.75); ctx.lineTo(a + d*9, y - 8); ctx.lineTo(b, y - 7); ctx.lineTo(b, y + 7); ctx.lineTo(a + d*9, y + 8); ctx.lineTo(a + d*7, y + r*0.75); ctx.lineTo(a, y + r); ctx.closePath();
    ctx.fillStyle = 'rgba(214,230,246,0.5)'; ctx.fill(); ctx.strokeStyle = 'rgba(222,236,250,0.8)'; ctx.stroke();
    ctx.fillStyle = met; ctx.beginPath(); ctx.roundRect(Math.min(b, b + d*-1) - 9, y - 12, 18, 24, 4); ctx.fill();   // Luer-Lock-Ringe
    ctx.strokeStyle = 'rgba(30,50,75,0.45)'; ctx.beginPath(); for (let i = -5; i <= 5; i += 5){ ctx.moveTo(b + i, y - 10); ctx.lineTo(b + i, y + 10); } ctx.stroke();
  }
  ctx.fillStyle = met; ctx.fillRect(HX - 36, y - 8, 72, 16); ctx.fillRect(HX - 8, y - 38, 16, 36);
  if (o.offen){ ctx.fillStyle = '#0b1d31'; ctx.beginPath(); ctx.ellipse(HX, y - 38, 6, 2.5, 0, 0, 7); ctx.fill(); }
  else { ctx.fillStyle = '#d24a3d'; ctx.beginPath(); ctx.roundRect(HX - 11, y - 50, 22, 15, 4); ctx.fill(); }          // Verschlussstopfen
  ctx.fillStyle = met; ctx.beginPath(); ctx.arc(HX, y, 17, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(20,40,64,0.6)'; ctx.stroke();
  // Griff wie auf der Seite „Spritzentechnik“ (Chemie): drei blaue Arme, der rote Arm mit OFF zeigt zum gesperrten Anschluss
  const dreh = o.winkel == null ? -Math.PI/2*glatt(o.hahn) : o.winkel*Math.PI/180;
  ctx.save(); ctx.translate(HX, y); ctx.rotate(dreh); ctx.strokeStyle = 'rgba(12,28,46,0.8)'; ctx.lineWidth = 1.2;
  for (const w of [1, 2, 3, 0]){
    ctx.save(); ctx.rotate(w*Math.PI/2);
    const hg = ctx.createLinearGradient(-7, 0, 7, 0); hg.addColorStop(0, w ? '#6fb0f5' : '#ff8a7c'); hg.addColorStop(1, w ? '#1d5aa3' : '#b52a1e');
    ctx.fillStyle = hg; ctx.beginPath(); w ? ctx.roundRect(-5.5, -29, 11, 27, 5) : ctx.roundRect(-8, -36, 16, 34, 5); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const kg = ctx.createRadialGradient(-3, -4, 1, 0, 0, 12); kg.addColorStop(0, '#9ccbfb'); kg.addColorStop(1, '#1d5aa3');
  ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
  ctx.translate(0, -23); ctx.rotate(Math.PI/2); text(ctx, 'OFF', 0, 0.5, {aus: 'center', px: 10, farbe: '#fff'});
  ctx.restore();
  // Kolben, Glas, Griffplatten
  kolben(ctx, x1, y, RG, 1, 345 - 22); kolben(ctx, kx, y, RK, -1, 165);
  glasrohr(ctx, BX, y, 340, RG); glasrohr(ctx, kl - 160, y, 160, RK);
  ctx.fillStyle = 'rgba(214,230,246,0.75)';
  ctx.beginPath(); ctx.roundRect(BX + 338, y - RG - 12, 7, 2*RG + 24, 3); ctx.roundRect(kl - 164, y - RK - 11, 6, 2*RK + 22, 3); ctx.fill();
  // Skalen
  ctx.strokeStyle = 'rgba(245,250,255,0.95)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let v = 0; v <= 60; v++){ const x = BX + v*PX, l = v % 10 === 0 ? 20 : v % 5 === 0 ? 14 : 8; ctx.moveTo(x, y - RG + 2); ctx.lineTo(x, y - RG + 2 + l); }
  for (let v = 0; v <= 10; v++){ const x = kl - v*15; ctx.moveTo(x, y - RK + 2); ctx.lineTo(x, y - RK + (v % 5 ? 8 : 13)); }
  ctx.stroke();
  for (let v = 10; v <= 60; v += 10){                  // Zahlen mit dunklem Rand, damit sie auch vor der hellen Kolbenstange lesbar sind
    ctx.font = `700 13px ${SCHRIFT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(12,28,46,0.95)'; ctx.lineWidth = 4; ctx.strokeText(v, BX + v*PX, y - RG + 30); ctx.fillStyle = '#fff'; ctx.fillText(v, BX + v*PX, y - RG + 30);
  }
  text(ctx, 'ml', BX + 325, y + RG - 11, {aus: 'center', px: 11});
  // Ablesemarke an der Kolbenkante
  if (o.ohneMarke) return {x1, sp, kx, kl};
  ctx.fillStyle = Szene.ORANGE; ctx.beginPath(); ctx.moveTo(x1, y - RG - 3); ctx.lineTo(x1 - 6, y - RG - 14); ctx.lineTo(x1 + 6, y - RG - 14); ctx.closePath(); ctx.fill();
  text(ctx, zahl(o.gross, 1) + ' ml', x1, y - RG - 24, {aus: 'center', px: 14, farbe: '#ffd7ae'});
  return {x1, sp, kx, kl};
}

/* ---------- Diagramm ---------- */
function diagramm(ctx, d){
  const X = v => d.x + (v - d.x0)/(d.x1 - d.x0)*d.w, Y = v => d.y + d.h - v/d.ymax*d.h;
  ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(d.x - 58, d.y - 34, d.w + 80, d.h + 88, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let v = 0; v <= d.ymax + 1e-9; v += d.dy){ ctx.moveTo(d.x, Y(v)); ctx.lineTo(d.x + d.w, Y(v)); }
  for (const v of d.xt){ ctx.moveTo(X(v), d.y); ctx.lineTo(X(v), d.y + d.h); } ctx.stroke();
  ctx.strokeStyle = '#dfe8f2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.x, d.y - 8); ctx.lineTo(d.x, d.y + d.h); ctx.lineTo(d.x + d.w + 10, d.y + d.h); ctx.stroke();
  for (let v = 0; v <= d.ymax + 1e-9; v += d.dy) text(ctx, String(v), d.x - 9, Y(v), {aus: 'right', px: 13, fett: false});
  for (const v of d.xt) text(ctx, String(v).replace('.', ','), X(v), d.y + d.h + 15, {aus: 'center', px: 13, fett: false});
  text(ctx, d.yn, d.x - 48, d.y - 20, {px: 13.5}); text(ctx, d.xn, d.x + d.w + 12, d.y + d.h + 37, {aus: 'right', px: 13.5});
  return {X, Y};
}
function linie(ctx, pkt, farbe, dicke = 3, strich){
  ctx.save(); ctx.strokeStyle = farbe; ctx.lineWidth = dicke; ctx.lineJoin = 'round'; if (strich) ctx.setLineDash(strich);
  ctx.beginPath(); pkt.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.restore();
}
function hintergrund(ctx, tischY){
  Szene.hintergrund(ctx, 0, 0, W, H, null);
  if (tischY){ const g = ctx.createLinearGradient(0, tischY, 0, tischY + 22); g.addColorStop(0, '#46505c'); g.addColorStop(1, '#1d242c'); ctx.fillStyle = g; ctx.fillRect(0, tischY, W, 14); }
}

/* ---------- Teile umschalten, Zeichenschleife ----------
   teile: {1: dt => …, 2: …}, jeder Teil zeichnet seine Leinwand; beimWechsel(n) räumt auf */
function teileStarten(teile, beimWechsel){
  let aktiv = 1, vorher = 0;
  function waehlen(n){
    aktiv = n; if (beimWechsel) beimWechsel(n);
    document.querySelectorAll('.teile [data-teil]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.teil === n); });
    document.querySelectorAll('[data-inhalt]').forEach(s => { s.hidden = +s.dataset.inhalt !== n; });
  }
  document.querySelectorAll('.teile [data-teil]').forEach(b => b.addEventListener('click', () => { waehlen(+b.dataset.teil); try { history.replaceState(null, '', '#teil' + b.dataset.teil); } catch (e){} }));
  const start = +(location.hash.match(/^#teil(\d)$/) || [0, 1])[1];
  waehlen(teile[start] ? start : 1);
  function bild(z){ const dt = klemm((z - vorher)/1000, 0, 0.05); vorher = z; teile[aktiv](dt); requestAnimationFrame(bild); }
  requestAnimationFrame(bild);
}

/* Regler mit Abspielknopf: ein Wert t von 0 bis ende, der von selbst läuft.
   o: {regler, knopf, ende, tempo (pro Sekunde), beiWert(t)} */
function ablauf(o){
  const r = $(o.regler), k = $(o.knopf), a = {t: 0, laeuft: false};
  const knopf = () => { k.textContent = a.laeuft ? 'Pause' : a.t >= o.ende ? 'Noch einmal' : 'Abspielen'; };
  a.setzen = x => { a.t = klemm(x, 0, o.ende); r.value = a.t; o.beiWert(a.t); knopf(); };
  a.start = () => { a.laeuft = true; a.setzen(0); };
  a.schritt = dt => { if (!a.laeuft) return; const n = a.t + dt*o.tempo; if (n >= o.ende) a.laeuft = false; a.setzen(n); };
  r.addEventListener('input', () => { a.laeuft = false; a.setzen(+r.value); });
  k.addEventListener('click', () => { if (!a.laeuft && a.t >= o.ende) a.t = 0; a.laeuft = !a.laeuft; a.setzen(a.t); });
  return a;
}
