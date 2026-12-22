/* Mitose
   Teil 1  Quetschpräparat der Wurzelspitze herstellen und mikroskopieren
   Teil 2  Vom Chromatinfaden zum Zwei-Chromatid-Chromosom
   Teil 3  Phasen der Mitose, tierische Zelle oder Pflanzenzelle
   Teil 4  Phasen im Präparat wiederfinden und Mitoseindex
   Das Präparat ist gezeichnet (kein Foto), Zellen und Verteilung stammen aus festem Zufall. */
{
/* ---------- Gezeichnetes Präparat, mit Karminessigsäure gefärbt ---------- */
const phase = (t, a, b) => glatt((t - a)/(b - a));
const KARMIN = '#7d1440', NAMEN = {I: 'Interphase', P: 'Prophase', M: 'Metaphase', A: 'Anaphase', T: 'Telophase'};
function kernbild(c, art, b, h, w){                    // Ursprung = Zellmitte, b × h = Zellgröße, w = Zufall
  const r = h*0.27; c.save(); c.rotate((w() - 0.5)*0.16); c.lineCap = 'round'; c.lineJoin = 'round';
  const wurm = (x, y, l, wi, bogen, d) => { c.lineWidth = d; const a = Math.cos(wi), s = Math.sin(wi); c.beginPath(); c.moveTo(x - a*l, y - s*l); c.quadraticCurveTo(x - s*bogen, y + a*bogen, x + a*l, y + s*l); c.stroke(); };
  const scheibe = (al) => { const g = c.createRadialGradient(-r*0.2, -r*0.2, r*0.1, 0, 0, r); g.addColorStop(0, `rgba(196,88,128,${al*0.75})`); g.addColorStop(0.85, `rgba(172,58,104,${al})`); g.addColorStop(1, `rgba(150,40,90,${al*0.6})`); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r*1.08, r*0.96, 0, 0, 7); c.fill(); };
  if (art === 'I'){
    scheibe(0.85); for (let i = 0; i < 90; i++){ const a = w()*7, q = Math.sqrt(w())*r*0.93; c.fillStyle = `rgba(110,16,58,${0.16 + w()*0.3})`; c.beginPath(); c.arc(Math.cos(a)*q, Math.sin(a)*q*0.93, 0.8 + w()*1.3, 0, 7); c.fill(); }
    for (let i = 0; i < 1 + (w() > 0.5); i++){ c.fillStyle = 'rgba(92,8,46,0.72)'; c.beginPath(); c.arc((w() - 0.5)*r, (w() - 0.5)*r, r*0.17, 0, 7); c.fill(); }
  } else if (art === 'P'){
    scheibe(0.28); for (let i = 0; i < 17; i++){ const a = w()*7, q = Math.sqrt(w())*r*0.82; c.strokeStyle = i % 3 ? KARMIN : '#94265a'; const x = Math.cos(a)*q, y = Math.sin(a)*q, wi = w()*3.1; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - Math.cos(wi)*9, y - Math.sin(wi)*9); c.bezierCurveTo(x + (w() - 0.5)*16, y + (w() - 0.5)*16, x + (w() - 0.5)*16, y + (w() - 0.5)*16, x + Math.cos(wi)*9, y + Math.sin(wi)*9); c.stroke(); }
  } else if (art === 'M'){
    c.strokeStyle = KARMIN; for (let i = 0; i < 17; i++){ const y = lerp(-r*1.12, r*1.12, i/16), s = i % 2 ? 1 : -1; wurm(s*(3 + w()*4), y, 5 + w()*3, (w() - 0.5)*1.1, (w() - 0.5)*7, 3.7); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) wurm(s*(11 + w()*3), (w() - 0.5)*r*2, 5, (w() - 0.5)*1.5, 3, 3);
  } else if (art === 'A'){
    c.strokeStyle = KARMIN; const d = b*(0.13 + w()*0.05); for (const s of [-1, 1]) for (let i = 0; i < 13; i++){ const y = lerp(-r*0.72, r*0.72, i/12), l = 9 + w()*8, x = s*(d + 3 - Math.abs(y)*0.12); c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s*l*0.5, y*1.15 + (w() - 0.5)*4, x - s*l, y*1.32 + (w() - 0.5)*6); c.stroke(); }
  } else {
    const d = b*0.27; for (const s of [-1, 1]){ c.save(); c.translate(s*d, 0); c.fillStyle = 'rgba(125,20,64,0.92)'; c.beginPath(); for (let i = 0; i <= 26; i++){ const a = i/26*2*Math.PI, q = 1 + 0.1*Math.sin(5*a + s) + 0.07*Math.sin(9*a); i ? c.lineTo(Math.cos(a)*r*0.42*q, Math.sin(a)*r*0.78*q) : c.moveTo(r*0.42*q, 0); } c.fill(); c.strokeStyle = 'rgba(190,80,125,0.6)'; for (let i = 0; i < 6; i++) wurm((w() - 0.5)*r*0.4, (w() - 0.5)*r, 3, w()*3, 3, 1.2); c.restore(); }
    c.strokeStyle = 'rgba(150,80,105,0.75)'; c.lineWidth = 1.8; c.setLineDash([4, 2.5]); c.beginPath(); c.moveTo(0, -h*0.33); c.lineTo(1.5, h*0.33); c.stroke();
  }
  c.restore();
}
/* o: {spalten, zeilen, b, h, saat, arten (Liste oder Funktion), rand (ausgefranster Rand)} */
function praeparat(o){
  const w = wuerfel(o.saat), RAND = 50, B = o.spalten*o.b + 2*RAND, Hh = o.zeilen*o.h + 2*RAND, bild = document.createElement('canvas'), f = o.fein || 2; bild.width = B*f; bild.height = Hh*f;
  const c = bild.getContext('2d'); c.scale(f, f); const P = [];
  for (let j = 0; j <= o.zeilen; j++){ P.push([]); for (let i = 0; i <= o.spalten; i++) P[j].push([RAND + (i + (j % 2 ? 0.16 : -0.16) + (w() - 0.5)*0.24)*o.b, RAND + (j + (w() - 0.5)*0.2)*o.h]); }
  const zellen = [];
  for (let j = 0; j < o.zeilen; j++) for (let i = 0; i < o.spalten; i++){
    const e = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], n = j*o.spalten + i, u = (i + 0.5)/o.spalten*2 - 1, v = (j + 0.5)/o.zeilen*2 - 1; const art = typeof o.arten === 'function' ? o.arten(w) : o.arten[n];
    if (o.rand && u*u*0.95 + v*v*1.05 > 0.86 + w()*0.3) continue;
    zellen.push({e, art, x: e.reduce((a, q) => a + q[0], 0)/4, y: e.reduce((a, q) => a + q[1], 0)/4});
  }
  const pfad = (z, k) => { const q = z.e.map(([x, y]) => [lerp(z.x, x, k), lerp(z.y, y, k)]); c.beginPath(); c.moveTo((q[0][0] + q[1][0])/2, (q[0][1] + q[1][1])/2); for (let i = 1; i <= 4; i++){ const a = q[i % 4], b = q[(i + 1) % 4]; c.arcTo(a[0], a[1], b[0], b[1], 13); } c.closePath(); };
  for (const z of zellen){
    pfad(z, 0.985); const g = c.createRadialGradient(z.x, z.y, 4, z.x, z.y, o.b*0.62), t = w()*14; g.addColorStop(0, `rgb(${246 - t},${216 - t},${221 - t})`); g.addColorStop(1, `rgb(${238 - t},${196 - t},${206 - t})`); c.fillStyle = g; c.fill(); c.strokeStyle = '#b77189'; c.lineWidth = 2; c.stroke();
    c.save(); pfad(z, 0.93); c.clip(); for (let i = 0; i < 46; i++){ c.fillStyle = `rgba(160,70,105,${0.06 + w()*0.12})`; c.beginPath(); c.arc(z.x + (w() - 0.5)*o.b, z.y + (w() - 0.5)*o.h, 1 + w()*2.4, 0, 7); c.fill(); }
    c.translate(z.x + (z.art === 'I' ? (w() - 0.5)*o.b*0.14 : 0), z.y); kernbild(c, z.art, o.b, o.h, w); c.restore();
  }
  return {bild, zellen, B, H: Hh};
}
const zufallsart = w => { const z = w(); return z < 0.84 ? 'I' : z < 0.92 ? 'P' : z < 0.95 ? 'M' : z < 0.975 ? 'A' : 'T'; };

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), TE = 12, GRENZ = [0, 2.4, 4.8, 7, 9.2];
  const TITEL = ['Wurzelspitze abschneiden', 'Färben und erwärmen', 'Auf den Objektträger', 'Quetschen', 'Mikroskopieren'];
  const TEXTE = ['Schneide von einer frischen Zwiebelwurzel die äußerste Spitze ab, etwa 3 bis 5 Millimeter. Dort liegt das Bildungsgewebe, in dem sich viele Zellen teilen.', 'Erwärme die Wurzelspitzen in Karminessigsäure, sie soll nicht sieden. Die Essigsäure tötet und lockert das Gewebe, der Farbstoff Karmin färbt die Chromosomen rot.', 'Lege eine Wurzelspitze mit einem Tropfen Karminessigsäure auf den Objektträger. Senke das Deckglas schräg ab, damit keine Luftblasen entstehen.', 'Lege Filterpapier auf das Deckglas und drücke senkrecht, ohne es zu verschieben. Die Zellen verteilen sich zu einer einzelnen Schicht.', 'Beginne mit dem kleinsten Objektiv. Suche eine Stelle mit einzeln liegenden Zellen und vergrößere dann schrittweise bis 400-fach.'];
  const st = t => GRENZ.filter(g => t >= g).length - 1;
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: TE, tempo: 0.5, beiWert: t => { $('ut1').textContent = TEXTE[st(t)]; $('wegWert1').textContent = 'Schritt ' + (st(t) + 1); }}); a.setzen(0);
  const feld = praeparat({spalten: 13, zeilen: 15, b: 104, h: 80, saat: 5, arten: zufallsart, rand: true, fein: 1.6});
  const glas = (x, y, b, h, r = 4, f = 'rgba(190,225,245,0.25)') => { ctx.fillStyle = f; ctx.strokeStyle = 'rgba(225,242,252,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, b, h, r); ctx.fill(); ctx.stroke(); };
  const wurzelstueck = (x, y, s, rot, farbe) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const g = ctx.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, farbe[0]); g.addColorStop(1, farbe[1]); ctx.fillStyle = g; ctx.strokeStyle = farbe[2]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-17, -6.5); ctx.lineTo(8, -6); ctx.quadraticCurveTo(21, -3, 21, 0); ctx.quadraticCurveTo(21, 3, 8, 6); ctx.lineTo(-17, 6.5); ctx.quadraticCurveTo(-14, 0, -17, -6.5); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const HELL = ['#fffdf2', '#dcd3b4', '#a3966c'], ROSA = ['#d9688f', '#8f1f4d', '#5c0c2e'], misch = f => f < 0.5 ? HELL : ROSA;
  function zwiebel(x, y){
    const pf = k => { ctx.beginPath(); ctx.moveTo(x - 10*k, y - 128); ctx.bezierCurveTo(x - 22*k, y - 96, x - 98*k, y - 78, x - 98*k, y - 10); ctx.bezierCurveTo(x - 98*k, y + 44, x - 40*k, y + 62, x, y + 64); ctx.bezierCurveTo(x + 40*k, y + 62, x + 98*k, y + 44, x + 98*k, y - 10); ctx.bezierCurveTo(x + 98*k, y - 78, x + 22*k, y - 96, x + 10*k, y - 128); };
    pf(1); const g = ctx.createRadialGradient(x - 36, y - 40, 10, x, y, 118); g.addColorStop(0, '#f6cf83'); g.addColorStop(0.55, '#cf8a35'); g.addColorStop(1, '#7c4413'); ctx.fillStyle = g; ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5e300b'; ctx.lineWidth = 2; ctx.stroke();
    ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(94,48,11,0.5)'; for (const k of [0.78, 0.54, 0.29, 0.05, -0.2]){ pf(k); ctx.stroke(); }
    ctx.fillStyle = '#b99a62'; for (const [d, l] of [[-7, 26], [1, 34], [8, 22]]){ ctx.beginPath(); ctx.moveTo(x + d - 5, y - 124); ctx.quadraticCurveTo(x + d*1.4, y - 124 - l*0.6, x + d*2.2, y - 124 - l); ctx.quadraticCurveTo(x + d*1.2 + 4, y - 130, x + d + 5, y - 124); ctx.fill(); }
  }
  const WURZ = [[-34, -70, 118], [-22, -42, 160], [-9, -14, 138], [4, 14, 176], [17, 44, 148], [30, 74, 122]];
  function schritt1(t){
    const X = 260, Y = 206, oben = Y + 40, s = phase(t, 0.7, 1.4), ab = phase(t, 1.5, 2.3);
    const gb = (y) => { ctx.beginPath(); ctx.moveTo(X - 86, oben); ctx.lineTo(X - 72, oben + 262); ctx.quadraticCurveTo(X - 70, oben + 274, X - 58, oben + 274); ctx.lineTo(X + 58, oben + 274); ctx.quadraticCurveTo(X + 70, oben + 274, X + 72, oben + 262); ctx.lineTo(X + 86, oben); };
    ctx.save(); gb(); ctx.clip(); const w = ctx.createLinearGradient(0, oben + 40, 0, oben + 274); w.addColorStop(0, 'rgba(120,190,232,0.42)'); w.addColorStop(1, 'rgba(60,130,190,0.5)'); ctx.fillStyle = w; ctx.fillRect(X - 90, oben + 34, 180, 250); ctx.fillStyle = 'rgba(220,242,255,0.7)'; ctx.fillRect(X - 90, oben + 33, 180, 2.5); ctx.restore();
    const wurzel = (dx, ex, l, i) => { const ende = i === 3 ? 1 - 0.13*(t > 1.25) : 1; const n = 24; for (const [f, b] of [['#a3966c', 11], ['#f4eed8', 8.5]]){ ctx.strokeStyle = f; ctx.lineCap = 'round'; for (let k = 1; k <= n*ende; k++){ const u = k/n, v = (k - 1)/n, q = z => [X + lerp(dx, ex, z*z), Y + 58 + l*z + 4*Math.sin(z*5 + i)]; ctx.lineWidth = b*(u > 0.93 ? 0.78 : 1); ctx.beginPath(); ctx.moveTo(...q(v)); ctx.lineTo(...q(u)); ctx.stroke(); } } };
    WURZ.forEach(([a, b, l], i) => wurzel(a, b, l, i)); zwiebel(X, Y);
    gb(); ctx.strokeStyle = 'rgba(225,242,252,0.85)'; ctx.lineWidth = 3; ctx.stroke(); linie(ctx, [[X - 60, oben + 60], [X - 53, oben + 210]], 'rgba(255,255,255,0.4)', 5);
    // vergrößerte Wurzelspitze mit Schere
    ctx.save(); ctx.beginPath(); ctx.arc(690, 236, 176, 0, 7); ctx.fillStyle = '#143250'; ctx.fill(); ctx.strokeStyle = '#d9e6f2'; ctx.lineWidth = 5; ctx.stroke(); ctx.clip();
    const cy = 268; const wg = (von, bis) => { const g = ctx.createLinearGradient(652, 0, 728, 0); g.addColorStop(0, '#cbbf98'); g.addColorStop(0.35, '#fffdf3'); g.addColorStop(1, '#b3a67b'); ctx.fillStyle = g; };
    wg(); ctx.beginPath(); ctx.rect(655, 40, 70, cy - 40); ctx.fill();
    ctx.save(); ctx.translate(ab*30, ab*58); ctx.rotate(ab*0.22*0.3); wg(); ctx.beginPath(); ctx.moveTo(655, cy + 1); ctx.lineTo(725, cy + 1); ctx.lineTo(724, cy + 44); ctx.bezierCurveTo(722, cy + 84, 704, cy + 104, 690, cy + 104); ctx.bezierCurveTo(676, cy + 104, 658, cy + 84, 656, cy + 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(217,104,143,0.35)'; ctx.beginPath(); ctx.ellipse(690, cy + 42, 25, 30, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(130,110,60,0.4)'; ctx.lineWidth = 1; for (let i = -3; i <= 3; i++){ ctx.beginPath(); ctx.moveTo(690 + i*9.5, cy + 4); ctx.quadraticCurveTo(690 + i*9.5, cy + 60, 690 + i*4, cy + 86); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = 'rgba(130,110,60,0.4)'; for (let i = -3; i <= 3; i++) linie(ctx, [[690 + i*9.5, 50], [690 + i*9.5, cy - 2]], 'rgba(130,110,60,0.35)', 1);
    for (const q of [[652, 130, -30, 18], [728, 150, 34, 24], [652, 172, -26, 12], [728, 186, 24, 16]]){ ctx.strokeStyle = '#efe8cf'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + q[2]*0.6, q[1], q[0] + q[2], q[1] + q[3]); ctx.stroke(); }
    // Skalpell
    const sx = lerp(900, 640, s), sy = cy + lerp(-26, 0, s); ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.1); const k = ctx.createLinearGradient(0, -14, 0, 14); k.addColorStop(0, '#f5f9fc'); k.addColorStop(1, '#8b9aa8'); ctx.fillStyle = k; ctx.strokeStyle = '#5b6875'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, 9); ctx.quadraticCurveTo(34, -16, 92, -17); ctx.lineTo(100, -9); ctx.lineTo(100, 9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4b9a78'; ctx.beginPath(); ctx.roundRect(98, -12, 190, 23, 8); ctx.fill(); ctx.restore(); ctx.restore();
    linie(ctx, [[X + 24, Y + 226], [530, 160]], 'rgba(217,230,242,0.5)', 2); linie(ctx, [[X + 24, Y + 226], [610, 392]], 'rgba(217,230,242,0.5)', 2);
    if (ab < 0.5) Szene.marke(ctx, 700, cy + 44 + ab*52, 812, 440, 'Bildungsgewebe (Meristem)', false, W); Szene.marke(ctx, X + 60, Y - 30, 390, 62, 'Küchenzwiebel', true, W); Szene.marke(ctx, X + 40, Y + 170, 26, 594, 'Wurzeln im Wasser', true, W);
  }
  let uhr = 0;
  function schritt2(t){
    const f = phase(t, 2.8, 4.5), X = 400, Y = 392;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; const g = ctx.createLinearGradient(0, Y, 0, Y + 110); g.addColorStop(0, '#e6ebf0'); g.addColorStop(1, '#8c98a5'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(X - 210, Y + 20, 420, 96, 14); ctx.fill(); ctx.restore();
    const hp = ctx.createLinearGradient(0, Y, 0, Y + 24); hp.addColorStop(0, `rgb(${lerp(90, 214, f)},${lerp(98, 92, f)},${lerp(108, 60, f)})`); hp.addColorStop(1, '#39424c'); ctx.fillStyle = hp; ctx.beginPath(); ctx.roundRect(X - 168, Y, 336, 24, 6); ctx.fill();
    kugel(ctx, X + 150, Y + 68, 23, ['#7a8794', '#3a4550', '#151c23']); linie(ctx, [[X + 150, Y + 68], [X + 150 + Math.sin(-2 + f*2.6)*17, Y + 68 - Math.cos(-2 + f*2.6)*17]], '#ffd7ae', 4); kugel(ctx, X - 170, Y + 68, 7, f > 0.05 ? ['#ffd0c8', '#ff4a2e', '#8a1408'] : ['#b88', '#633', '#311']); text(ctx, 'Heizplatte', X - 146, Y + 69, {px: 16, farbe: '#26313c'});
    // Uhrglas mit Karminessigsäure
    ctx.beginPath(); ctx.moveTo(X - 132, Y - 46); ctx.quadraticCurveTo(X, Y + 42, X + 132, Y - 46); ctx.closePath(); const r = ctx.createLinearGradient(0, Y - 46, 0, Y); r.addColorStop(0, 'rgba(196,42,72,0.88)'); r.addColorStop(1, 'rgba(120,12,40,0.95)'); ctx.fillStyle = r; ctx.fill(); ctx.fillStyle = 'rgba(236,110,130,0.85)'; ctx.beginPath(); ctx.ellipse(X, Y - 46, 132, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(232,246,255,0.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X - 172, Y - 72); ctx.quadraticCurveTo(X, Y + 74, X + 172, Y - 72); ctx.stroke();
    [[-58, -46, 0.2], [2, -42, -0.35], [56, -47, 0.5]].forEach(([dx, dy, w], i) => { const y0 = 150 + i*16, rein = phase(t, 2.4 + i*0.12, 2.9 + i*0.12); wurzelstueck(X + dx, lerp(y0, Y + dy, rein), 1.35, w + (1 - rein), misch(phase(t, 2.9, 3.9))); });
    for (let i = 0; i < 5; i++){ const u = (uhr*0.28 + i/5) % 1; ctx.strokeStyle = `rgba(235,240,248,${0.3*f*Math.sin(Math.PI*u)})`; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); const x = X - 90 + i*45, y = Y - 80 - u*150; ctx.moveTo(x, y); ctx.bezierCurveTo(x + 18, y - 18, x - 18, y - 36, x + 6, y - 54); ctx.stroke(); }
    Szene.marke(ctx, X + 100, Y - 40, 660, 310, 'Karminessigsäure', true, W); Szene.marke(ctx, X - 164, Y - 62, 60, 260, 'Uhrglas', true, W); Szene.marke(ctx, X + 6, Y - 48, 470, 196, 'Wurzelspitzen', true, W);
    kasten(ctx, 640, 440, 304, 156); text(ctx, 'Achtung, stark ätzend!', 658, 466, {px: 18, farbe: '#ffb3a8'}); ['Schutzbrille und Handschuhe', 'unter dem Abzug arbeiten', 'nicht sieden lassen'].forEach((s, i) => text(ctx, '•  ' + s, 658, 498 + i*28, {px: 16, fett: false}));
  }
  function objekttraeger(y, b = 560){ const g = ctx.createLinearGradient(0, y, 0, y + 20); g.addColorStop(0, 'rgba(225,243,252,0.9)'); g.addColorStop(1, 'rgba(120,170,200,0.65)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(330 - b/2, y, b, 20, 3); ctx.fill(); }
  function schritt3(t){
    const Y = 430, tr = phase(t, 4.9, 5.4), wu = phase(t, 5.3, 5.8), dg = phase(t, 5.9, 6.8);
    objekttraeger(Y); ctx.fillStyle = '#39424c'; ctx.fillRect(0, Y + 20, W, 10); ctx.fillStyle = '#232b34'; ctx.fillRect(0, Y + 30, W, H);
    const fl = lerp(1, 1.42, phase(t, 6.4, 6.9)); ctx.fillStyle = 'rgba(196,42,72,0.72)'; ctx.beginPath(); ctx.ellipse(330, Y, 82*fl*tr, 30*tr/fl/fl, 0, Math.PI, 0); ctx.fill();
    wurzelstueck(330 - 4, lerp(210, Y - 10, wu), 1.7, 0, ROSA);
    // Pipette
    const px = 330 + 150*phase(t, 5.2, 5.6), py = lerp(120, 190, tr) - 60*phase(t, 5.2, 5.6); ctx.globalAlpha = 1 - phase(t, 5.5, 5.9); glas(px - 9, py - 110, 18, 130, 6); ctx.fillStyle = 'rgba(196,42,72,0.85)'; ctx.fillRect(px - 6, py - 50, 12, 66); ctx.fillStyle = 'rgba(190,225,245,0.5)'; ctx.beginPath(); ctx.moveTo(px - 9, py + 18); ctx.lineTo(px + 9, py + 18); ctx.lineTo(px + 3, py + 62); ctx.lineTo(px - 3, py + 62); ctx.fill(); kugel(ctx, px, py - 118, 20, ['#ff9b88', '#c23a2a', '#651408']); if (tr > 0.05 && tr < 0.95) kugel(ctx, px, lerp(py + 70, Y - 14, tr), 8, ['#f3a0b2', '#c42a48', '#6c0c22']); ctx.globalAlpha = 1;
    if (dg > 0){ const w = lerp(0.75, 0, phase(t, 6.1, 6.9)); ctx.save(); ctx.translate(450, Y - 5 + 0); ctx.rotate(w); ctx.globalAlpha = Math.min(1, dg*4); const g = ctx.createLinearGradient(0, -5, 0, 1); g.addColorStop(0, '#f3fbff'); g.addColorStop(1, '#8dbad2'); ctx.fillStyle = g; ctx.fillRect(-240, -5, 240, 6); if (w > 0.02){ const nx = -236; linie(ctx, [[nx, 4], [nx - 40, -150]], '#c9d3dc', 5); } ctx.restore(); Szene.marke(ctx, 440, Y - 8, 560, 330, 'Deckglas', true, W); }
    Szene.marke(ctx, 120, Y + 10, 60, 530, 'Objektträger', true, W); if (tr > 0.9) Szene.marke(ctx, 268, Y - 6, 60, 340, 'Tropfen Karminessigsäure', true, W); if (wu > 0.9) Szene.marke(ctx, 340, Y - 12, 330, 550, 'gefärbte Wurzelspitze', true, W);
  }
  const PUNKTE = (() => { const w = wuerfel(8); return Array.from({length: 34}, (_, i) => ({x: (w() - 0.5)*110, y: -w()*62, z: (i - 16.5)*9.4, k: w()})); })();
  function schritt4(t){
    const Y = 430, d = phase(t, 7.2, 8.9), druck = phase(t, 7.1, 7.6) - phase(t, 8.9, 9.2);
    ctx.fillStyle = '#39424c'; ctx.fillRect(0, Y + 20, W, 10); ctx.fillStyle = '#232b34'; ctx.fillRect(0, Y + 30, W, H); objekttraeger(Y);
    const h = lerp(17, 5, d); ctx.fillStyle = 'rgba(160,26,62,0.8)'; ctx.beginPath(); ctx.ellipse(330, Y - h/2, lerp(46, 104, d), h/2 + 1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(225,245,255,0.95)'; ctx.fillRect(210, Y - h - 6, 240, 5);
    ctx.fillStyle = '#f7f2e4'; ctx.strokeStyle = '#b8ac8a'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++){ ctx.beginPath(); ctx.roundRect(188 - i*3, Y - h - 13 - i*6, 284 + i*6, 6, 2); ctx.fill(); ctx.stroke(); }
    const sy = Y - h - 26 - 46*(1 - druck); ctx.save(); ctx.translate(330, sy); const kg = ctx.createLinearGradient(-44, 0, 44, 0); kg.addColorStop(0, '#6d4a26'); kg.addColorStop(0.35, '#e0b77c'); kg.addColorStop(1, '#5d3c1b'); ctx.fillStyle = kg; ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.lineTo(34, -86); ctx.lineTo(-34, -86); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#b98a50'; ctx.beginPath(); ctx.ellipse(0, -86, 34, 7, 0, 0, 7); ctx.fill(); ctx.restore(); pfeil(ctx, 330, sy - 172, 330, sy - 104, '#ffd166', 7);
    Szene.marke(ctx, 356, sy - 50, 420, sy - 112, 'Korkstopfen (oder Daumen)', true, 600); Szene.marke(ctx, 200, Y - h - 22, 40, 330, 'Filterpapier', true, W);
    // Lupe: Zellen von der Seite
    ctx.save(); ctx.beginPath(); ctx.arc(772, 236, 168, 0, 7); ctx.fillStyle = '#143250'; ctx.fill(); ctx.strokeStyle = '#d9e6f2'; ctx.lineWidth = 5; ctx.stroke(); ctx.clip(); const by = 330, dy = lerp(112, 34, d); ctx.fillStyle = 'rgba(196,42,72,0.4)'; ctx.fillRect(600, by - dy, 344, dy); ctx.fillStyle = 'rgba(225,243,252,0.9)'; ctx.fillRect(600, by, 344, 22); ctx.fillRect(600, by - dy - 10, 344, 10);
    for (const p of PUNKTE){ const x = 772 + lerp(p.x, p.z, d), y = by - 15 + lerp(p.y, 0, d); ctx.fillStyle = '#efc3cd'; ctx.strokeStyle = '#a65a76'; ctx.lineWidth = 1.5; const r = lerp(13, 11.5, d); ctx.beginPath(); ctx.ellipse(x, y, r*lerp(1, 0.42, d), r, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = KARMIN; ctx.beginPath(); ctx.arc(x, y, lerp(5, 3.6, d), 0, 7); ctx.fill(); } ctx.restore();
    text(ctx, 'stark vergrößert, von der Seite', 772, 428, {aus: 'center', px: 15}); text(ctx, d < 0.3 ? 'viele Zellschichten übereinander' : d > 0.8 ? 'einzelne Zellschicht' : 'Zellen werden verteilt', 772, 124, {aus: 'center', px: 16, farbe: '#ffd7ae'});
    linie(ctx, [[400, Y - 6], [606, 270]], 'rgba(217,230,242,0.4)', 2); linie(ctx, [[400, Y - 6], [660, 360]], 'rgba(217,230,242,0.4)', 2);
  }
  function schritt5(t){
    const X = 320, Y = 310, z = spur(t, [[9.3, 0.36], [10.1, 0.36], [10.6, 0.8], [11.1, 0.8], [11.7, 1.95]]), zx = feld.B*0.47, zy = feld.H*0.45;
    ctx.save(); ctx.beginPath(); ctx.arc(X, Y, 286, 0, 7); ctx.fillStyle = '#fbf4e8'; ctx.fill(); ctx.clip(); ctx.translate(X, Y); ctx.scale(z, z); ctx.drawImage(feld.bild, -zx, -zy, feld.B, feld.H); ctx.restore();
    const g = ctx.createRadialGradient(X, Y, 200, X, Y, 288); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,4,0.42)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, 287, 0, 7); ctx.fill(); ctx.strokeStyle = '#05080c'; ctx.lineWidth = 9; ctx.stroke();
    const n = t < 10.35 ? 0 : t < 11.4 ? 1 : 2; kasten(ctx, 640, 226, 304, 180); text(ctx, 'Blick durch das Mikroskop', 658, 252, {px: 17, farbe: '#ffd7ae'}); [['Objektiv 4×', '40-fach'], ['Objektiv 10×', '100-fach'], ['Objektiv 40×', '400-fach']].forEach(([u, v], i) => { const y = 290 + i*36; if (i === n){ ctx.fillStyle = 'rgba(240,136,62,0.94)'; ctx.beginPath(); ctx.roundRect(650, y - 15, 284, 30, 5); ctx.fill(); } const f = i === n ? '#1b1207' : '#cbd8e6'; text(ctx, u, 664, y, {px: 16, farbe: f}); text(ctx, v, 922, y, {px: 16, aus: 'right', farbe: f}); });
    text(ctx, 'gezeichnetes Modell, kein Foto', 792, 588, {aus: 'center', px: 14, fett: false});
  }
  const S = [schritt1, schritt2, schritt3, schritt4, schritt5];
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t, i = st(t); hintergrund(ctx); S[i](t);
    if (i === 1) phasenliste(ctx, 640, 40, 304, TITEL.map((s, j) => `${j + 1}   ${s}`), i); else if (i === 4) phasenliste(ctx, 640, 40, 304, TITEL.map((s, j) => `${j + 1}   ${s}`), i); else phasenliste(ctx, 640, 474, 304, TITEL.map((s, j) => `${j + 1}   ${s}`), i, 31);
    const nah = Math.min(...GRENZ.slice(1).map(q => Math.abs(t - q))); if (nah < 0.09 && a.laeuft){ ctx.fillStyle = `rgba(11,32,56,${1 - nah/0.09})`; ctx.fillRect(0, 0, W, H); }
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), X = 300, Y = 292, S = 3.2, c = SATZ[0];
  const P = [['Chromatinfaden', 0], ['Replikation', 1.6], ['Verdichtung', 4], ['Zwei-Chromatid-Chromosom', 6.4], ['Trennung der Chromatiden', 7.9]];
  const TEXTE = ['In der Interphase liegt jedes Chromosom als langer, dünner Chromatinfaden vor. Er ist im Lichtmikroskop nicht einzeln zu erkennen.', 'In der S-Phase wird die DNA verdoppelt. Der neue Faden bleibt am Zentromer mit dem alten verbunden.', 'Zu Beginn der Mitose verdichtet sich das Chromatin. Der Faden wird immer kürzer und dicker.', 'Das Chromosom liegt jetzt in der Transportform vor. Seine beiden Chromatiden sind genetisch gleich.', 'In der Anaphase trennen sich die Chromatiden. Jedes ist nun ein eigenes Ein-Chromatid-Chromosom.'];
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: 10, tempo: 0.7, beiWert: t => { const i = phaseVon(P, t); $('ut2').textContent = TEXTE[i]; $('wegWert2').textContent = 'Schritt ' + (i + 1); }}); a.setzen(0);
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t, i = phaseVon(P, t); hintergrund(ctx);
    const repl = klemm((t - 1.6)/2.3, 0, 1), k = spur(t, [[4, 0], [6.4, 1]]), tr = spur(t, [[7.9, 0], [9.4, 1]]), kern = {x: 0, y: 0, r: 80};
    zellkern(ctx, X, Y, 80*S, 1 - spur(t, [[4.6, 0], [6, 1]]));
    bildIn(ctx, X, Y - 16*k, S, () => { for (const s of [-1, 1]) if (s < 0 || repl > 0) chromatid(ctx, c, {x: s*tr*34, y: 0, rot: 0, seite: s, spreiz: 1 - 0.7*tr, zug: tr ? s : 0, biege: 0.85*tr, k, kern, teil: s > 0 ? repl : 1}); });
    if (i === 0) Szene.marke(ctx, X + 118, Y - 132, 470, 40, 'Chromatinfaden', true, 600);
    if (i === 1) Szene.marke(ctx, X + 118, Y - 132, 440, 40, 'zwei gleiche Fäden entstehen', true, 640);
    if (i === 3){ const y = Y - 16; Szene.marke(ctx, X, y, 470, 292, 'Zentromer', true, 600); Szene.marke(ctx, X - 46, y + 90, 40, 470, 'Chromatid', true, W); Szene.marke(ctx, X + 46, y + 90, 440, 470, 'Schwesterchromatid', true, 620); Szene.marke(ctx, X - 44, y - 78, 40, 150, 'kurzer Arm', true, W); Szene.marke(ctx, X - 48, y + 40, 40, 350, 'langer Arm', true, W); }
    if (t > 9.2){ text(ctx, 'zwei Ein-Chromatid-Chromosomen', X, 556, {aus: 'center', px: 18}); }
    // Lupe: DNA um Histone, je nach Verdichtung enger gepackt
    ctx.save(); ctx.beginPath(); ctx.arc(782, 158, 124, 0, 7); ctx.fillStyle = '#143250'; ctx.fill(); ctx.strokeStyle = '#d9e6f2'; ctx.lineWidth = 4; ctx.stroke(); ctx.clip();
    const eng = lerp(1, 0.42, k), pkt = q => { const u = q*62*eng; return [782 + (k > 0 ? lerp(u, Math.sin(q*1.25 + 0.4)*70*1, k) : u) + 0, 158 + lerp(Math.sin(q*1.1 + uhr*0.5)*30, q*17, k)]; };
    ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 3.5; ctx.beginPath(); for (let q = -8; q <= 8; q += 0.1){ const [x, y] = pkt(q); q > -8 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    for (let q = -8; q <= 8; q++){ const [x, y] = pkt(q); kugel(ctx, x, y, 17, ['#ffe9b8', '#e2a23a', '#7d4c0a']); ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 3.5; for (const d of [-6, 5]){ ctx.beginPath(); ctx.ellipse(x, y + d, 17, 5.5, -0.15, 0.1, Math.PI - 0.1); ctx.stroke(); } } ctx.restore();
    text(ctx, 'DNA (blau) um Histone (gelb)', 782, 302, {aus: 'center', px: 15}); text(ctx, k > 0.6 ? 'dicht gepackt' : 'locker', 782, 326, {aus: 'center', px: 15, farbe: '#ffd7ae'});
    kasten(ctx, 640, 362, 304, 176); const w = t < 1.6 ? ['1', '1', '1'] : t < 3.9 ? ['1', '1 → 2', '1 → 2'] : t < 8 ? ['1', '2', '2'] : ['2', '1', '1']; text(ctx, P[i][0], 658, 390, {px: 18, farbe: '#ffd7ae'});
    [['Chromosomen im Bild', w[0]], ['Chromatiden je Chromosom', w[1]], ['DNA-Doppelstränge je Chr.', w[2]]].forEach(([l, v], j) => { text(ctx, l, 658, 432 + j*36, {px: 15.5}); text(ctx, v, 926, 432 + j*36, {px: 18, aus: 'right', farbe: '#ffd7ae'}); });
  };
})();

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), X = 306, Y = 300; let pflanze = false;
  const TEXTE = () => ['Interphase (G₂): Die DNA ist verdoppelt und liegt als lockeres Chromatin im Zellkern.', 'Prophase: Die Chromosomen verdichten sich. Der Spindelapparat entsteht, die Kernhülle löst sich auf.', 'Metaphase: Die Spindelfasern ordnen alle Chromosomen in der Äquatorialebene an.', 'Anaphase: Die Schwesterchromatiden trennen sich und wandern zu entgegengesetzten Zellpolen.', 'Telophase: Um beide Chromosomengruppen entstehen Kernhüllen. Die Chromosomen lockern sich auf.', pflanze ? 'Zytokinese: Bläschen verschmelzen in der Mitte zur Zellplatte. Daraus entsteht eine neue Zellwand.' : 'Zytokinese: Das Zellplasma wird von außen eingeschnürt, bis zwei Tochterzellen entstanden sind.'];
  const zeigen = t => { const i = phaseVon(MITOSE_PHASEN, t); $('ut3').textContent = TEXTE()[i]; $('wegWert3').textContent = MITOSE_PHASEN[i][0]; };
  const a = ablauf({regler: 'weg3', knopf: 'play3', ende: 10, tempo: 0.55, beiWert: zeigen});
  const waehlen = p => { pflanze = p; document.querySelectorAll('[data-zellart]').forEach(b => { const an = (b.dataset.zellart === 'pflanze') === p; b.setAttribute('aria-pressed', an); b.classList.toggle('on', an); }); zeigen(a.t); };
  document.querySelectorAll('[data-zellart]').forEach(b => b.addEventListener('click', () => waehlen(b.dataset.zellart === 'pflanze'))); waehlen(false); a.setzen(0);
  return dt => {
    a.schritt(dt); const t = a.t, i = phaseVon(MITOSE_PHASEN, t); hintergrund(ctx);
    const e = bildIn(ctx, X, Y, 1, () => mitoseBild(ctx, t, {pflanze})), m = (x, y, tx, ty, s) => Szene.marke(ctx, X + x, Y + y, tx, ty, s, true, 624);
    if (t < 1){ m(-62, -56, 14, 40, 'Kernhülle'); m(24, 0, 430, 40, 'Chromatin'); if (!pflanze) m(10, -118, 250, 40, 'Centrosomen'); else m(-272, 60, 14, 560, 'Zellwand'); }
    if (t > 1.7 && t < 2.5) m(e.bilder[2][1].x, e.bilder[2][1].y, 380, 556, 'Chromosomen werden sichtbar');
    if (t > 2.5 && t < 3.2) m(-66, -66, 14, 40, 'Kernhülle zerfällt');
    if (t > 3.8 && t < 5.2){ m(8, -112, 390, 40, 'Zwei-Chromatid-Chromosom'); m(-90, 40, 14, 560, 'Spindelfaser'); m(pflanze ? 168 : 158, 0, 540, 520, 'Zellpol'); linie(ctx, [[X, Y - 176], [X, Y - 146]], 'rgba(20,60,90,0.8)', 2, [5, 4]); m(0, 172, 250, 560, 'Äquatorialebene'); }
    if (t > 5.8 && t < 6.9) m(e.bilder[1][1].x + 4, e.bilder[1][1].y - 12, 390, 40, 'Ein-Chromatid-Chromosom');
    if (t > 7.9 && t < 8.6) m(-e.nx - 40, -44, 14, 40, 'neue Kernhülle');
    if (t > 8.3 && t < 9.3) pflanze ? m(4, -40, 330, 40, 'Zellplatte') : m(0, -108, 330, 60, 'Einschnürung');
    if (t > 9.6) text(ctx, 'zwei genetisch gleiche Tochterzellen', X, 546, {aus: 'center', px: 18});
    phasenliste(ctx, 650, 52, 294, MITOSE_PHASEN.map(p => p[0]), i, 38);
    ctx.strokeStyle = '#ffd7ae'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(644, 73); ctx.lineTo(638, 73); ctx.lineTo(638, 221); ctx.lineTo(644, 221); ctx.stroke(); ctx.save(); ctx.translate(624, 147); ctx.rotate(-Math.PI/2); text(ctx, 'Mitose', 0, 0, {aus: 'center', px: 15, farbe: '#ffd7ae'}); ctx.restore();
    kasten(ctx, 650, 296, 294, 190); text(ctx, 'In dieser Modellzelle', 668, 322, {px: 16}); const z = t < 5.3 ? ['4', '2', '1'] : t < 8 ? ['2 × 4', '1', t < 7.4 ? '–' : '2'] : ['je 4', '1', '2'];
    [['Chromosomen', z[0]], ['Chromatiden je Chromosom', z[1]], ['Zellkerne', t > 2.8 && t < 7.4 ? 'aufgelöst' : z[2]]].forEach(([l, v], j) => { text(ctx, l, 668, 360 + j*36, {px: 15.5}); text(ctx, v, 926, 360 + j*36, {px: 17, aus: 'right', farbe: '#ffd7ae'}); });
    kasten(ctx, 650, 506, 294, 86); bildIn(ctx, 680, 532, 0.3, () => chromosom(ctx, SATZ[0], {x: 0, y: 0})); text(ctx, 'von der Mutter', 706, 532, {px: 15}); bildIn(ctx, 680, 568, 0.3, () => chromosom(ctx, SATZ[1], {x: 0, y: 0})); text(ctx, 'vom Vater', 706, 568, {px: 15});
  };
})();

/* ====================================================================== Teil 4 */
const teil4 = (() => {
  const ctx = leinwand('szene4'), cv = $('szene4'), FX = 12, FY = 12;
  const ARTEN = 'IIPIIAIIMIPITIIIPIIAIIMIPITIII'.split(''), feld = praeparat({spalten: 5, zeilen: 6, b: 113, h: 84, saat: 23, arten: ARTEN});
  const z = feld.zellen, stand = z.map(() => null), RF = Object.keys(NAMEN); let wahl = 1, falsch = 0, blink = 0, uhr = 0;
  const HINWEIS = {I: 'Der Zellkern ist rund und gleichmäßig gefärbt, einzelne Chromosomen sind nicht zu sehen.', P: 'Im Bereich des Zellkerns sind dicke, verschlungene Fäden zu erkennen.', M: 'Alle Chromosomen liegen in einem schmalen Streifen in der Zellmitte.', A: 'Zwei Gruppen von Chromosomen wandern auseinander, ihre Arme hängen nach hinten.', T: 'An beiden Zellpolen liegt je ein dichter Zellkern, dazwischen beginnt die neue Zellwand.'};
  const sagen = s => { $('ut4').textContent = s; }, offen = () => stand.filter(s => !s).length;
  const START = 'Tippe eine Zelle an und ordne ihr eine Phase zu.'; sagen(START);
  function tabelle(){ RF.forEach(k => { $('n' + k).textContent = stand.filter(s => s === k).length; }); $('nS').textContent = z.length - offen(); }
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left)/r.width*W - FX, y = (e.clientY - r.top)/r.height*H - FY; let b = -1, d = 1e9; z.forEach((q, i) => { const m = Math.hypot((q.x - x)/113, (q.y - y)/84); if (m < d){ d = m; b = i; } }); if (d < 0.75){ wahl = b; sagen(stand[b] ? `Diese Zelle hast du schon bestimmt: ${NAMEN[stand[b]]}. ${HINWEIS[stand[b]]}` : 'In welcher Phase befindet sich die markierte Zelle?'); } });
  document.querySelectorAll('[data-phase]').forEach(b => b.addEventListener('click', () => {
    const p = b.dataset.phase, i = wahl; if (stand[i]){ sagen('Diese Zelle ist schon bestimmt. Tippe eine andere an.'); return; }
    if (z[i].art === p){ stand[i] = p; tabelle(); if (offen()){ let n = i; do n = (n + 1) % z.length; while (stand[n]); wahl = n; sagen(`Richtig, ${NAMEN[p]}. ${HINWEIS[p]} Die nächste Zelle ist markiert.`); } else sagen('Geschafft, alle Zellen sind bestimmt. Berechne jetzt mit deiner Tabelle den Mitoseindex.'); }
    else { falsch++; blink = 1; sagen(`Noch nicht richtig. Sieh genau hin: ${HINWEIS[z[i].art]}`); } }));
  $('aufloesen').addEventListener('click', () => { z.forEach((q, i) => { stand[i] = q.art; }); tabelle(); sagen('Alle Zellen sind aufgelöst.'); });
  $('neu4').addEventListener('click', () => { stand.fill(null); wahl = 1; falsch = 0; tabelle(); sagen(START); }); tabelle();
  const FARBE = {I: '#8d97a6', P: '#4f9bd0', M: '#6fae5c', A: '#e0a13a', T: '#a468d6'};
  return dt => {
    uhr += dt; blink = Math.max(0, blink - dt*1.6); hintergrund(ctx);
    ctx.save(); ctx.beginPath(); ctx.roundRect(FX, FY, 646, 596, 12); ctx.fillStyle = '#fbf4e8'; ctx.fill(); ctx.clip(); ctx.drawImage(feld.bild, FX - 8, FY - 2, feld.B, feld.H); ctx.restore();
    const ox = FX - 8, oy = FY - 2;
    z.forEach((q, i) => { if (stand[i]){ ctx.fillStyle = FARBE[stand[i]]; ctx.beginPath(); ctx.roundRect(ox + q.x - 47, oy + q.y - 36, 21, 21, 5); ctx.fill(); text(ctx, stand[i], ox + q.x - 36.5, oy + q.y - 25, {aus: 'center', px: 14, farbe: '#fff'}); } });
    const q = z[wahl], p = 0.5 + 0.5*Math.sin(uhr*4); ctx.lineJoin = 'round'; ctx.strokeStyle = blink > 0 ? '#d8261a' : `rgba(240,120,30,${0.7 + 0.3*p})`; ctx.lineWidth = 5; ctx.beginPath(); q.e.forEach(([x, y], i) => i ? ctx.lineTo(ox + x, oy + y) : ctx.moveTo(ox + x, oy + y)); ctx.closePath(); ctx.stroke();
    // markierte Zelle vergrößert
    kasten(ctx, 676, 12, 272, 300); text(ctx, 'markierte Zelle, vergrößert', 812, 36, {aus: 'center', px: 15, farbe: '#ffd7ae'}); ctx.save(); ctx.beginPath(); ctx.arc(812, 178, 122, 0, 7); ctx.fillStyle = '#fbf4e8'; ctx.fill(); ctx.clip(); ctx.translate(812, 178); ctx.scale(2.15, 2.15); ctx.drawImage(feld.bild, -q.x, -q.y, feld.B, feld.H); ctx.restore(); ctx.strokeStyle = '#05080c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(812, 178, 122, 0, 7); ctx.stroke();
    kasten(ctx, 676, 328, 272, 280); RF.forEach((k, i) => { const y = 356 + i*36; ctx.fillStyle = FARBE[k]; ctx.beginPath(); ctx.roundRect(692, y - 12, 24, 24, 5); ctx.fill(); text(ctx, k, 704, y + 1, {aus: 'center', px: 15, farbe: '#fff'}); text(ctx, NAMEN[k], 728, y + 1, {px: 16}); text(ctx, String(stand.filter(s => s === k).length), 932, y + 1, {px: 18, aus: 'right', farbe: '#ffd7ae'}); });
    linie(ctx, [[692, 534], [932, 534]], 'rgba(255,255,255,0.3)', 1.5); text(ctx, 'bestimmt', 692, 558, {px: 16}); text(ctx, `${z.length - offen()} von ${z.length}`, 932, 558, {px: 18, aus: 'right', farbe: '#ffd7ae'}); text(ctx, 'gezeichnetes Modell, kein Foto', 692, 588, {px: 13, fett: false});
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4});
}
