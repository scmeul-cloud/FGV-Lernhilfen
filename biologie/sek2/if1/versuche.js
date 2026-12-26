/* Bausteine für die Enzym-Seiten: Versuche in Reagenzgläsern und Modelle von Enzym, Substrat und Hemmstoff.
   Wird nach bausteine.js geladen. */

/* ---------- Reagenzglas ----------
   o: {farbe: [r,g,b,a], truebe 0…1, schaum (px), schaumFarbe, rate (Gasblasen), fuell (px), name, koerper(ctx, x, y), oel}
   (x, y) = Mitte des unteren Bodens. Das Glas merkt sich seine Blasen in o.merk. */
const GLAS_R = 27, GLAS_H = 236;
function glasPfad(ctx, x, y, r, h){ ctx.beginPath(); ctx.moveTo(x - r, y - h); ctx.lineTo(x - r, y - r); ctx.arc(x, y - r, r, Math.PI, 0, true); ctx.lineTo(x + r, y - h); }
function reagenzglas(ctx, x, y, o, dt){
  const r = GLAS_R, h = GLAS_H, f = o.fuell ?? 96, sp = y - f, m = o.merk || (o.merk = {b: []});
  ctx.fillStyle = 'rgba(210,228,246,0.07)'; glasPfad(ctx, x, y, r, h); ctx.fill();
  ctx.save(); glasPfad(ctx, x, y, r - 2, h); ctx.closePath(); ctx.clip();
  const [cr, cg, cb, ca] = o.farbe, t = o.truebe || 0, mix = (c, w) => Math.round(lerp(c, w, t*0.75)), al = lerp(ca, 0.97, t);
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0), farbe = (k, a) => `rgba(${[mix(cr, 246), mix(cg, 242), mix(cb, 230)].map(v => Math.round(klemm(v*k, 0, 255))).join(',')},${a})`;
  g.addColorStop(0, farbe(0.72, Math.min(1, al + 0.12))); g.addColorStop(0.3, farbe(1.08, al)); g.addColorStop(0.65, farbe(1, al)); g.addColorStop(1, farbe(0.62, Math.min(1, al + 0.15)));
  ctx.fillStyle = g; ctx.fillRect(x - r, sp, 2*r, f + 4);
  if (o.koerper) o.koerper(ctx, x, y, dt);
  if (dt > 0 && o.rate > 0 && m.b.length < 60 && Math.random() < o.rate*dt*30) m.b.push({x: x + zufall(-r + 7, r - 7), y: y - zufall(8, 34), r: zufall(1.3, 3.6), p: zufall(0, 6)});
  m.b = m.b.filter(b => { b.y -= (34 + b.r*9)*dt; return b.y > sp + 2; });
  for (const b of m.b){ ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x + Math.sin(b.y/9 + b.p)*1.6, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke(); }
  if (o.oel){ const og = ctx.createLinearGradient(x - r, 0, x + r, 0); og.addColorStop(0, 'rgba(200,170,70,0.75)'); og.addColorStop(0.4, 'rgba(250,228,140,0.7)'); og.addColorStop(1, 'rgba(170,140,50,0.8)'); ctx.fillStyle = og; ctx.fillRect(x - r, sp - 15, 2*r, 15); }
  const kopf = o.oel ? sp - 15 : sp;
  if (o.schaum > 1){                                    // Schaum: feste Zufallslage, damit nichts flimmert
    const w = wuerfel(Math.round(x)), s = Math.min(o.schaum, h - f - 8);
    ctx.fillStyle = o.schaumFarbe || 'rgba(232,236,240,0.55)'; ctx.fillRect(x - r, kopf - s + 5, 2*r, s);
    for (let i = 0; i < 260; i++){ const a = x + (w()*2 - 1)*(r - 3), z = w()*150, q = 2.4 + w()*4.4; if (z > s - 2) continue;
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(a, kopf - z, q, 0, 7); ctx.fill(); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.beginPath(); ctx.ellipse(x, kopf, r - 2, 5, 0, 0, 7); ctx.fill();
  ctx.restore();
  // Glaswand mit Glanz und Rand
  ctx.strokeStyle = 'rgba(222,236,250,0.85)'; ctx.lineWidth = 2.4; glasPfad(ctx, x, y, r, h); ctx.stroke();
  const gl = ctx.createLinearGradient(x - r, 0, x - r + 15, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.roundRect(x - r + 4, y - h + 12, 11, h - 44, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(235,244,253,0.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y - h, r + 3, 6, 0, 0, 7); ctx.stroke();
}
function holz(ctx, x, y, w, h){
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#d9ab72'); g.addColorStop(0.18, '#c08d52'); g.addColorStop(1, '#7c5327');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(80,48,18,0.35)'; ctx.lineWidth = 1; const r = wuerfel(9);
  for (let i = 0; i < 7; i++){ const z = y + r()*h; ctx.beginPath(); ctx.moveTo(x, z); ctx.bezierCurveTo(x + w*0.3, z + 4*r() - 2, x + w*0.6, z + 5*r() - 3, x + w, z + 3*r() - 1); ctx.stroke(); } ctx.restore();
}
/* Gläser im Holzgestell. glaeser: [{name, inhalt: [Zeilen], bild(t) → Angaben für reagenzglas()}], a = Fläche */
function gestell(ctx, a, glaeser, t, dt){
  const n = glaeser.length, d = a.w/n, y = a.y, mitte = i => a.x + d*(i + 0.5);
  holz(ctx, a.x - 8, y - 8, a.w + 16, 26);
  glaeser.forEach((g, i) => { g.merk = g.merk || {b: []}; reagenzglas(ctx, mitte(i), y, {...g.bild(t), merk: g.merk}, dt); });
  // vordere Leiste des Gestells, davor die Schildchen
  holz(ctx, a.x - 8, y - 172, a.w + 16, 16); holz(ctx, a.x - 8, y - 172, 14, 190); holz(ctx, a.x + a.w - 6, y - 172, 14, 190);
  glaeser.forEach((g, i) => {
    const x = mitte(i); ctx.fillStyle = '#fdf6c9'; ctx.strokeStyle = 'rgba(40,30,10,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - 13, y - 176, 26, 24, 4); ctx.fill(); ctx.stroke();
    text(ctx, g.name, x, y - 163.5, {aus: 'center', px: 16, farbe: '#1f2a24'});
    g.inhalt.forEach((z, k) => text(ctx, z, x, y + 36 + k*18, {aus: 'center', px: 13, fett: k === 0 || false, farbe: k ? '#cbd8e6' : '#ffffff'}));
  });
  return mitte;
}
/* Versuch mit einem Zeitregler. o: {nr, ende, tempo, einheit(t), stufen: [[bis, Text]], zeichnen(ctx, t, dt)} */
function versuch(o){
  const ctx = leinwand('szene' + o.nr);
  const a = ablauf({regler: 'weg' + o.nr, knopf: 'play' + o.nr, ende: o.ende, tempo: o.tempo, beiWert: t => {
    $('ut' + o.nr).textContent = (o.stufen.find(s => t <= s[0]) || o.stufen.at(-1))[1]; $('wegWert' + o.nr).textContent = o.einheit ? o.einheit(t) : 'Schritt ' + (o.stufen.findIndex(s => t <= s[0]) + 1); }});
  a.setzen(0);
  const f = dt => { a.schritt(dt); hintergrund(ctx); o.zeichnen(ctx, a.t, dt); };
  f.ablauf = a; return f;
}
/* Kreisrunde Vergrößerung; malen(ctx) zeichnet im Kreis */
function lupenkreis(ctx, cx, cy, R, malen, von){
  if (von){ const a = Math.atan2(von[1] - cy, von[0] - cx), d = Math.hypot(von[0] - cx, von[1] - cy), w = Math.acos(Math.min(1, R/d));
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); for (const s of [w, -w]){ ctx.moveTo(...von); ctx.lineTo(cx + R*Math.cos(a + s), cy + R*Math.sin(a + s)); } ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(...von, 9, 0, 7); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.fillStyle = '#0a1a2c'; ctx.fillRect(cx - R, cy - R, 2*R, 2*R); malen(ctx); ctx.restore();
  ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R - 3.5, 0, 7); ctx.stroke();
}
const mischfarbe = (a, b, t) => a.map((v, i) => lerp(v, b[i], klemm(t, 0, 1)));
/* Farbe des Stärkenachweises mit Iod: rest = Anteil der noch vorhandenen Stärke */
function iodfarbe(rest){
  const S = [[0, [226, 178, 62, 0.5]], [0.12, [196, 104, 40, 0.72]], [0.32, [132, 38, 52, 0.86]], [0.6, [58, 26, 92, 0.94]], [1, [16, 16, 52, 0.98]]];
  let i = 0; while (i < S.length - 2 && rest > S[i + 1][0]) i++;
  return mischfarbe(S[i][1], S[i + 1][1], (rest - S[i][0])/(S[i + 1][0] - S[i][0]));
}

/* ---------- Modell: Enzym mit Tasche, Substrat, Hemmstoff ----------
   Die Unterseite des Substrats und die Tasche haben dieselbe Kontur. */
const KONTUR = [[-62, -6], [-50, 26], [-26, 32], [-10, 56], [12, 50], [24, 24], [48, 20], [62, -6]];
function weich(ctx, p, zu){                             // glatte Linie durch Mittelpunkte
  p.forEach((q, i) => { const n = p[i + 1]; if (!i) ctx.lineTo(...q); else if (n) ctx.quadraticCurveTo(...q, (q[0] + n[0])/2, (q[1] + n[1])/2); else ctx.lineTo(...q); });
}
const FARBEN = {enzym: ['#d5e8a9', '#8fb14c', '#3c5518'], substrat: ['#f0d3ff', '#a96bd8', '#4f2375'], hemm: ['#ffe0b4', '#f0963c', '#8a4510'], klein: ['#c9f7ee', '#36b7a4', '#0f5449'], co: ['#ffd3c6', '#e2694a', '#7b2713'], blau: ['#c3e0ff', '#4d97e0', '#1b4f8c'], gelb: ['#fff6cf', '#e9c13c', '#80600c']};
function fuellung(ctx, f, r){ const g = ctx.createRadialGradient(-r*0.35, -r*0.45, r*0.08, 0, 0, r*1.15); g.addColorStop(0, f[0]); g.addColorStop(0.45, f[1]); g.addColorStop(1, f[2]); return g; }
/* verzerrt: 0 = Tasche passt, 1 = Tasche verformt; nische, nischeLinks: weitere Bindungsstellen rechts und links unten */
function modellEnzym(ctx, x, y, o = {}){
  const v = o.verzerrt || 0, s = o.s || 1, k = (o.kontur || KONTUR).map(([a, b]) => [a*(1 - 0.34*v) + 9*v, b*(1 - 0.28*v) + (a > 0 ? -16*v : 10*v)]);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-112, -34);
  ctx.quadraticCurveTo(k[0][0] - 12, -46, ...k[0]); weich(ctx, k); ctx.quadraticCurveTo(k.at(-1)[0] + 14, -46, 112, -32);
  ctx.bezierCurveTo(168, -8, 170, 40, 152, 62);
  if (o.nische){ ctx.quadraticCurveTo(116, 60, 118, 86); ctx.quadraticCurveTo(122, 106, 140, 106); }
  ctx.bezierCurveTo(130, 150, 60, 168, 0, 160);
  if (o.nischeLinks){ ctx.bezierCurveTo(-60, 168, -130, 150, -140, 106); ctx.quadraticCurveTo(-122, 106, -118, 86); ctx.quadraticCurveTo(-116, 60, -152, 62); ctx.bezierCurveTo(-170, 40, -168, -8, -112, -34); }
  else { ctx.bezierCurveTo(-80, 170, -160, 130, -164, 60); ctx.bezierCurveTo(-168, 10, -148, -24, -112, -34); } ctx.closePath();
  ctx.fillStyle = fuellung(ctx, FARBEN.enzym, 165); ctx.fill(); ctx.strokeStyle = '#dcebb9'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.clip(); const r = wuerfel(21); ctx.fillStyle = 'rgba(255,255,255,0.09)'; for (let i = 0; i < 70; i++){ ctx.beginPath(); ctx.arc((r()*2 - 1)*160, r()*200 - 40, 7 + r()*9, 0, 7); ctx.fill(); } ctx.restore();
  ctx.strokeStyle = '#ffc67d'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...k[0]); weich(ctx, k); ctx.stroke();
  text(ctx, o.name ?? 'Enzym', -30, o.nischeLinks ? 128 : 112, {aus: 'center', px: 19, farbe: '#17240a'}); ctx.restore();
}
/* teil: undefined = ganz, 'l'/'r' = Bruchstück; art 'substrat' oder 'hemm' (gleiche Unterseite, andere Oberseite) */
function modellMolekuel(ctx, x, y, art, o = {}){
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); const s = o.s || 1; ctx.scale(s, s); ctx.globalAlpha *= o.alpha ?? 1;
  if (o.teil){ ctx.beginPath(); const l = o.teil === 'l' ? -1 : 1; ctx.moveTo(0, -80); ctx.lineTo(-6, -40); ctx.lineTo(6, -10); ctx.lineTo(-5, 20); ctx.lineTo(3, 80); ctx.lineTo(l*110, 80); ctx.lineTo(l*110, -80); ctx.closePath(); ctx.clip(); }
  ctx.beginPath(); const k = KONTUR.map(([a, b]) => [a*0.93, b - 5]); ctx.moveTo(...k[0]); weich(ctx, k);
  if (art === 'hemm'){ ctx.bezierCurveTo(74, -30, 52, -44, 30, -40); ctx.quadraticCurveTo(22, -78, 0, -76); ctx.quadraticCurveTo(-22, -78, -30, -40); ctx.bezierCurveTo(-52, -44, -74, -30, k[0][0], k[0][1]); }
  else { ctx.bezierCurveTo(70, -44, 40, -52, 0, -48); ctx.bezierCurveTo(-40, -52, -70, -44, k[0][0], k[0][1]); }
  ctx.closePath(); ctx.fillStyle = fuellung(ctx, FARBEN[o.farbe || art], 72); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  if (o.name) text(ctx, o.name, o.teil ? (o.teil === 'l' ? -31 : 31) : 0, o.teil ? -14 : -18, {aus: 'center', px: o.px || 15, farbe: '#fff'}); ctx.restore();
}
function modellKlein(ctx, x, y, farbe = 'klein', name){  // kleiner Stoff für die Nischen
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.ellipse(0, 0, 25, 21, -0.4, 0, 7); ctx.fillStyle = fuellung(ctx, FARBEN[farbe], 25); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke(); if (name) text(ctx, name, 0, 1, {aus: 'center', px: 12, farbe: '#10202c'}); ctx.restore();
}
/* Zwischenlagen: punkte [[t, x, y, rot]], weich verbunden */
function bahn(t, p){ let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const a = p[i], b = p[i + 1], f = glatt((t - a[0])/((b[0] - a[0]) || 1)); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), lerp(a[3] || 0, b[3] || 0, f)]; }
/* Liste der Schritte rechts oder unten im Bild, der aktuelle ist hervorgehoben */
function schritte(ctx, x, y, b, eintraege, an){
  eintraege.forEach((s, i) => { const z = y + i*32; ctx.fillStyle = i === an ? 'rgba(240,136,62,0.94)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(x, z - 14, b, 28, 5); ctx.fill(); text(ctx, `${i + 1}   ${s}`, x + 12, z + 1, {px: 14, farbe: i === an ? '#1b1207' : '#cbd8e6'}); });
}
