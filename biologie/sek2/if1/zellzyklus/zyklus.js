/* Zellzyklus
   Teil 1  Ein Umlauf: Zelle und Phasenring laufen gemeinsam (G1, S, G2, Mitose, Zytokinese)
   Teil 2  DNA-Menge im Zellkern über anderthalb Zyklen
   Teil 3  G0-Phase und Kontrollpunkte an drei Zelltypen
   Zeiten nach einem Lehrbuchbeispiel: menschliche Zelle in Kultur, 24 h (G1 11 h, S 8 h, G2 4 h, M 1 h). */
{
const FARBE = {G1: '#6fae5c', S: '#e0a13a', G2: '#4f9bd0', M: '#d9573f', G0: '#8d97a6'};
const STUNDEN = [['G1', 0, 11], ['S', 11, 19], ['G2', 19, 23], ['M', 23, 24]];
const winkel = h => (h/24)*2*Math.PI - Math.PI/2;
function ring(ctx, x, y, r, dick, aktiv, namen = true){
  for (const [n, a, b] of STUNDEN){
    ctx.beginPath(); ctx.arc(x, y, r, winkel(a) + 0.012, winkel(b) - 0.012); ctx.lineWidth = aktiv === n ? dick + 8 : dick; ctx.strokeStyle = FARBE[n]; ctx.globalAlpha = !aktiv || aktiv === n ? 1 : 0.5; ctx.stroke(); ctx.globalAlpha = 1;
    if (namen){ const w = winkel((a + b)/2), q = n === 'M' ? r - dick/2 - 15 : r; text(ctx, n, x + Math.cos(w)*q, y + Math.sin(w)*q + 1, {aus: 'center', px: n === 'M' ? 18 : 20, farbe: n === 'M' ? '#ffb3a4' : '#0d1c2b'}); }
  }
}
const kompakt = (ctx, x, y, s, o, c = SATZ[0]) => bildIn(ctx, x, y, s, () => chromatid(ctx, c, {x: 0, y: 0, k: 1, ...o}));

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), CX = 300, CY = 300, TE = 10;
  const P = [['G₁-Phase', 0], ['S-Phase', 2.4], ['G₂-Phase', 5], ['Mitose', 6.4], ['Zytokinese', 9]], KURZN = ['G1', 'S', 'G2', 'M', 'M'];
  const TEXTE = ['G₁-Phase: Die Zelle wächst. Sie bildet Proteine und Zellorganellen. Jedes Chromosom besteht aus einem Chromatid.', 'S-Phase: Die DNA wird verdoppelt (Replikation). Danach besteht jedes Chromosom aus zwei Chromatiden.', 'G₂-Phase: Die Zelle kontrolliert die verdoppelte DNA und bereitet sich auf die Teilung vor.', 'Mitose: Die Chromosomen verdichten sich. Ihre Chromatiden werden auf zwei Zellkerne verteilt.', 'Zytokinese: Das Zellplasma wird geteilt. Zwei Tochterzellen entstehen, beide beginnen wieder mit der G₁-Phase.'];
  const stunde = t => spurLinear(t, [[0, 0], [2.4, 11], [5, 19], [6.4, 23], [9, 23.7], [10, 24]]);
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: TE, tempo: 0.42, beiWert: t => { const i = phaseVon(P, t); $('ut1').textContent = TEXTE[i]; $('wegWert1').textContent = P[i][0]; }}); a.setzen(0);
  return dt => {
    a.schritt(dt); const t = a.t, i = phaseVon(P, t), h = stunde(t);
    hintergrund(ctx);
    const s = spur(t, [[0, 0.76], [6, 1]]), repl = klemm((t - 2.4)/2.6, 0, 1);
    const mt = t < 6.4 ? 0 : t < 9 ? 1 + (t - 6.4)/2.6*7.2 : 8.2 + (t - 9)*1.8;
    const e = bildIn(ctx, CX, CY, s, () => mitoseBild(ctx, mt, {repl}));
    if (i < 3){ Szene.marke(ctx, CX - 60*s, CY - 60*s, 20, 40, 'Zellkern mit Chromatin', true, W); Szene.marke(ctx, CX + 118*s, CY + 96*s, 500, 560, 'Zellplasma', true, 600); }
    if (i === 1) Szene.marke(ctx, CX + 34*s, CY + 40*s, 40, 570, 'Replikation der DNA', true, W);
    if (mt > 3.4 && mt < 5.1) Szene.marke(ctx, CX + 14, CY - 118, 420, 60, 'Zwei-Chromatid-Chromosom', true, 600);
    if (mt > 5.6 && mt < 7.2) Szene.marke(ctx, CX + e.bilder[1][1].x, CY + e.bilder[1][1].y - 10, 420, 60, 'Ein-Chromatid-Chromosom', true, 600);
    if (t > 9.7) text(ctx, 'zwei Tochterzellen mit gleicher Erbinformation', CX, 520, {aus: 'center', px: 17});
    // Phasenring
    const X = 778, Y = 196, R = 122; ring(ctx, X, Y, R, 36, KURZN[i]);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(200,216,232,0.8)'; ctx.beginPath(); ctx.arc(X, Y, R - 50, winkel(0) + 0.1, winkel(22.6)); ctx.stroke(); text(ctx, 'Interphase', X, Y - 30, {aus: 'center', px: 16, farbe: '#cbd8e6'});
    const w = winkel(h); linie(ctx, [[X + Math.cos(w)*94, Y + Math.sin(w)*94], [X + Math.cos(w)*(R + 24), Y + Math.sin(w)*(R + 24)]], '#fff', 4); kugel(ctx, X + Math.cos(w)*(R + 24), Y + Math.sin(w)*(R + 24), 7, F_AZ);
    text(ctx, zahl(h, 0) + ' h', X, Y + 2, {aus: 'center', px: 25, farbe: '#ffd7ae'}); text(ctx, 'von 24 h', X, Y + 27, {aus: 'center', px: 14});
    // ein Chromosom, verdichtet gezeichnet
    kasten(ctx, 616, 384, 328, 212); text(ctx, 'Ein Chromosom (vergrößert,', 634, 408, {px: 15}); text(ctx, 'immer verdichtet gezeichnet)', 634, 428, {px: 15, fett: false});
    const an = klemm((mt - 5.2)/1.6, 0, 1), sp = repl*1; const q = {seite: 1, spreiz: 1 - 0.8*an};
    if (repl > 0){ kompakt(ctx, 700 - an*28, 508, 1.35, {seite: -1, spreiz: repl*(1 - 0.8*an), zug: an ? -1 : 0, biege: an*0.6}); kompakt(ctx, 700 + an*28, 508, 1.35, {...q, spreiz: repl*(1 - 0.8*an), alpha: glatt(sp*1.4), zug: an ? 1 : 0, biege: an*0.6}); } else kompakt(ctx, 700, 508, 1.35, {});
    const n = an > 0.1 ? ['zwei Ein-Chromatid-', 'Chromosomen'] : repl >= 1 ? ['zwei Chromatiden,', 'genetisch gleich'] : repl > 0 ? ['zweites Chromatid', 'entsteht'] : ['ein Chromatid']; n.forEach((z, j) => text(ctx, z, 772, 500 + j*24, {px: 15.5, farbe: '#ffd7ae'}));
  };
})();
function spurLinear(t, p){ for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], klemm((t - p[i - 1][0])/(p[i][0] - p[i - 1][0]), 0, 1)); return p.at(-1)[1]; }

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), TE = 36;
  const PHASEN = [['G1', 0, 11], ['S', 11, 19], ['G2', 19, 23], ['M', 23, 24], ['G1', 24, 35], ['S', 35, 36]];
  const KURVE = [[0, 2], [11, 2], [19, 4], [23.6, 4], [23.75, 2], [35, 2], [36, 2.25]], menge = h => spurLinear(h, KURVE);
  const TXT = {G1: 'In der G₁-Phase enthält der Zellkern die einfache DNA-Menge einer Körperzelle (2C). Jedes Chromosom besteht aus einem Chromatid.', S: 'In der S-Phase wird die DNA nach und nach verdoppelt. Die DNA-Menge steigt von 2C auf 4C.', G2: 'In der G₂-Phase bleibt die DNA-Menge bei 4C. Jedes Chromosom besteht aus zwei Chromatiden.', M: 'In der Mitose werden die Chromatiden getrennt. Jeder neue Zellkern erhält die Hälfte der DNA, also wieder 2C.'};
  const ph = h => PHASEN.find(p => h < p[2]) || PHASEN.at(-1);
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: TE, tempo: 2.6, beiWert: h => { $('ut2').textContent = TXT[ph(h)[0]]; $('wegWert2').textContent = zahl(h, 0) + ' h'; }}); a.setzen(0);
  return dt => {
    a.schritt(dt); const h = a.t, [name] = ph(h);
    hintergrund(ctx);
    const D = diagramm(ctx, {x: 84, y: 66, w: 520, h: 470, x0: 0, x1: 36, ymax: 5, dy: 1, xt: [0, 6, 12, 18, 24, 30, 36], yn: 'DNA-Menge pro Zellkern in C', xn: 'Zeit in Stunden'});
    for (const [n, x, y] of PHASEN){ ctx.globalAlpha = 0.2; ctx.fillStyle = FARBE[n]; ctx.fillRect(D.X(x), 66, D.X(y) - D.X(x), 470); ctx.globalAlpha = 1; ctx.fillStyle = FARBE[n]; ctx.fillRect(D.X(x) + 1, 510, D.X(y) - D.X(x) - 2, 26); if (y - x > 1) text(ctx, n, D.X((x + y)/2), 524, {aus: 'center', px: 16, farbe: '#0d1c2b'}); }
    text(ctx, 'M', D.X(23.5), 496, {aus: 'center', px: 16, farbe: '#ffb3a4'});
    linie(ctx, KURVE.map(([x, y]) => [D.X(x), D.Y(y)]), 'rgba(255,255,255,0.28)', 3, [7, 7]);
    linie(ctx, [...KURVE.filter(q => q[0] < h), [h, menge(h)]].map(([x, y]) => [D.X(x), D.Y(y)]), '#ffd166', 5);
    linie(ctx, [[D.X(h), 66], [D.X(h), 510]], 'rgba(255,255,255,0.5)', 1.5); kugel(ctx, D.X(h), D.Y(menge(h)), 9, F_AZ);
    // Chromosom und Anzeige
    kasten(ctx, 640, 32, 304, 558); const c = menge(h); text(ctx, name.replace('1', '₁').replace('2', '₂') + (name === 'M' ? 'itosephase' : '-Phase'), 792, 62, {aus: 'center', px: 22, farbe: '#ffd7ae'});
    const s1 = klemm((h - 11)/8, 0, 1), an = klemm((h - 23.2)/0.45, 0, 1), s2 = klemm((h - 35)/8, 0, 1), rep = h < 24 ? s1 : s2, tr = h < 24 ? an : 0;
    if (h < 11 || (h >= 24 && h < 35)) kompakt(ctx, 792, 226, 2.8, {}); else for (const s of [-1, 1]) kompakt(ctx, 792 + s*tr*76, 226, 2.8, {seite: s, spreiz: rep*(1 - 0.8*tr), alpha: s > 0 ? glatt(rep*1.5) : 1, zug: tr ? s : 0, biege: tr*0.7});
    text(ctx, 'ein Chromosom, verdichtet gezeichnet', 792, 392, {aus: 'center', px: 13.5, fett: false});
    const zeile = (y, l, w) => { text(ctx, l, 660, y, {px: 15.5}); text(ctx, w, 926, y, {px: 17, aus: 'right', farbe: '#ffd7ae'}); };
    zeile(446, 'DNA-Menge', zahl(c, 1) + ' C'); zeile(482, 'Chromatiden je Chromosom', h < 11 || h >= 23.6 && h < 35 ? '1' : name === 'S' ? '1 → 2' : '2'); zeile(518, 'Chromosomen (Mensch)', '46'); text(ctx, 'je Zellkern', 660, 548, {px: 13, fett: false});
  };
})();

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), CX = 226, CY = 300, R = 152, AUS = 8, GX = 500, GY = 372, TE = 10;
  /* Wege: [Zeit, Stunde im Ring, Anteil des Weges in die G0-Phase] */
  const TYP = {
    haut: {name: 'Stammzelle der Haut', weg: [[0, 1, 0], [10, 49, 0]], text: [[0, 'Stammzellen der Haut durchlaufen den Zellzyklus immer wieder.'], [4.6, 'Nach jeder Teilung beginnt ein neuer Umlauf. So werden abgestoßene Hautzellen ständig ersetzt.'], [8, 'Eine Tochterzelle bleibt Stammzelle, die andere wird zu einer Hautzelle.']]},
    leber: {name: 'Leberzelle', weg: [[0, AUS, 1], [3.4, AUS, 1], [4.6, AUS, 0], [8.4, 24 + AUS, 0], [9.6, 24 + AUS, 1], [10, 24 + AUS, 1]], text: [[0, 'Leberzellen befinden sich normalerweise in der G₀-Phase. Sie arbeiten, teilen sich aber nicht.'], [2.2, 'Ein Teil der Leber wird entfernt. Wachstumssignale erreichen die verbliebenen Leberzellen.'], [3.4, 'Die Zellen kehren in den Zellzyklus zurück und teilen sich.'], [8.4, 'Ist die Leber wieder groß genug, gehen die Zellen zurück in die G₀-Phase.']]},
    nerv: {name: 'Nervenzelle', weg: [[0, 9, 0], [3.6, 24 + AUS, 0], [5, 24 + AUS, 1], [10, 24 + AUS, 1]], text: [[0, 'Vor der Geburt teilt sich eine Vorläuferzelle.'], [3.6, 'Die Tochterzelle verlässt den Zellzyklus in der G₁-Phase.'], [5, 'Sie entwickelt sich zur Nervenzelle und bleibt dauerhaft in der G₀-Phase.']]}
  };
  let typ = 'haut';
  const lage = (t, i) => spurLinear(t, TYP[typ].weg.map(w => [w[0], w[i]]));
  const a = ablauf({regler: 'weg3', knopf: 'play3', ende: TE, tempo: 0.75, beiWert: t => { const z = TYP[typ].text.filter(q => q[0] <= t).at(-1); $('ut3').textContent = z[1]; const h = lage(t, 1) % 24, g = lage(t, 2); $('wegWert3').textContent = g > 0.5 ? 'G₀' : STUNDEN.find(p => h < p[2])[0].replace('1', '₁').replace('2', '₂'); }});
  const waehlen = z => { typ = z; document.querySelectorAll('[data-zelltyp]').forEach(b => { const an = b.dataset.zelltyp === z; b.setAttribute('aria-pressed', an); b.classList.toggle('on', an); }); };
  document.querySelectorAll('[data-zelltyp]').forEach(b => b.addEventListener('click', () => { waehlen(b.dataset.zelltyp); a.start(); })); waehlen(typ); a.setzen(0);
  const kern = (x, y, r) => { kugel(ctx, x, y, r, ['#f4f1ff', '#b3a9da', '#6d62a0']); ctx.fillStyle = '#5a4d92'; ctx.beginPath(); ctx.arc(x + r*0.2, y + r*0.15, r*0.26, 0, 7); ctx.fill(); };
  const huelle = (f, r) => { ctx.lineWidth = 2.5; ctx.strokeStyle = r; ctx.fillStyle = f; ctx.fill(); ctx.stroke(); };
  function nervenzelle(x, y, s){ ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
    const aeste = [[-30, -20, -78, -52, -104, -40], [-24, -30, -58, -84, -50, -110], [10, -34, 26, -84, 58, -104], [-34, 12, -84, 26, -108, 62], [-14, 32, -34, 76, -22, 104]];
    for (const [f, d] of [['#8a6a1e', 1], ['#f0cf7a', 0.72]]){ ctx.strokeStyle = f; for (const [x1, y1, x2, y2, x3, y3] of aeste){ ctx.lineWidth = 13*d; ctx.beginPath(); ctx.moveTo(x1*0.6, y1*0.6); ctx.lineTo(lerp(x1, x2, 0.6), lerp(y1, y2, 0.6)); ctx.stroke(); ctx.lineWidth = 7*d; ctx.beginPath(); ctx.moveTo(lerp(x1, x2, 0.55), lerp(y1, y2, 0.55)); ctx.quadraticCurveTo(x2, y2, x3, y3); const u = (lerp(x1, x2, 0.55) + 2*x2 + x3)/4, v = (lerp(y1, y2, 0.55) + 2*y2 + y3)/4, e = Math.atan2(y2 - y1, x2 - x1) + (Math.sign((x2 - x1)*(y3 - y2) - (y2 - y1)*(x3 - x2)) || 1)*-0.45; ctx.moveTo(u, v); ctx.lineTo(u + Math.cos(e)*24, v + Math.sin(e)*24); ctx.stroke(); }
      ctx.lineWidth = 11*d; ctx.beginPath(); ctx.moveTo(20, 6); ctx.bezierCurveTo(70, 10, 90, 44, 150, 34); ctx.stroke(); ctx.lineWidth = 5*d; for (const [u, v] of [[176, 12], [184, 34], [174, 58]]){ ctx.beginPath(); ctx.moveTo(148, 34); ctx.quadraticCurveTo(162, lerp(34, v, 0.3), u, v); ctx.stroke(); } }
    for (const q of [0, 1, 2]){ ctx.save(); ctx.translate(66 + q*27, [17, 32, 37][q]); ctx.rotate([0.5, 0.35, -0.02][q]); ctx.fillStyle = '#dbe6f2'; ctx.strokeStyle = '#7c8ea3'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-11, -9, 22, 18, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const g = ctx.createRadialGradient(-10, -12, 4, 0, 0, 42); g.addColorStop(0, '#fff3cf'); g.addColorStop(1, '#e4b850'); ctx.beginPath(); for (let i = 0; i <= 40; i++){ const w = i/40*2*Math.PI, r = 36 + 4*Math.sin(5*w + 1); i ? ctx.lineTo(Math.cos(w)*r, Math.sin(w)*r*0.92) : ctx.moveTo(Math.cos(w)*r, Math.sin(w)*r*0.92); } ctx.fillStyle = g; ctx.fill(); kern(-2, 0, 15); ctx.restore(); }
  function leberzellen(x, y, s, n){ const pl = [[0, 0], [1, 0], [-1, 0], [0.5, -1], [-0.5, -1], [0.5, 1], [-0.5, 1]]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    pl.forEach(([u, v], i) => { if (i >= Math.ceil(n)) return; const q = i === Math.ceil(n) - 1 ? glatt(n - Math.floor(n) || 1) : 1; ctx.save(); ctx.translate(u*78, v*68); ctx.scale(q, q); ctx.beginPath(); for (let k = 0; k < 6; k++){ const w = Math.PI/6 + k*Math.PI/3; ctx.lineTo(Math.cos(w)*43, Math.sin(w)*43); } ctx.closePath(); ctx.lineJoin = 'round'; const g = ctx.createRadialGradient(-10, -12, 4, 0, 0, 46); g.addColorStop(0, '#f6c6a8'); g.addColorStop(1, '#b9634a'); huelle(g, '#7a3626'); for (let k = 0; k < 7; k++) kugel(ctx, Math.cos(k*2.4)*27, Math.sin(k*2.4)*25, 3.5, ['#ffe6c8', '#d98d55', '#8a4a22']); if (i === 3) { kern(-10, 0, 10); kern(11, 2, 10); } else kern(0, 0, 14); ctx.restore(); }); ctx.restore(); }
  function hautzellen(x, y, s, f){ ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let r = 0; r < 4; r++) for (let i = -3; i <= 3; i++){ const hoch = [40, 26, 17, 9][r], my = [40, 2, -24, -42][r] - f*0, bx = i*42 + (r % 2 ? 21 : 0); if (Math.abs(bx) > 130) continue; const stamm = r === 0 && i === 0; ctx.beginPath(); ctx.roundRect(bx - 20, my - hoch/2, 40, hoch, Math.min(10, hoch/2)); const g = ctx.createLinearGradient(0, my - hoch/2, 0, my + hoch/2); g.addColorStop(0, stamm ? '#e9f7c9' : ['#ffdfd0', '#fbd3bf', '#efc2a8', '#d9ab8e'][r]); g.addColorStop(1, stamm ? '#8fb84a' : ['#e59a80', '#dd9378', '#cb8568', '#b07656'][r]); huelle(g, stamm ? '#4c6d1c' : '#8c4a35'); if (r < 2) kern(bx, my, r ? 7 : 10); else if (r === 2){ ctx.fillStyle = '#8c7bb8'; ctx.beginPath(); ctx.ellipse(bx, my, 8, 3, 0, 0, 7); ctx.fill(); } }
    ctx.strokeStyle = '#d9c9b0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-132, 66); ctx.lineTo(132, 66); ctx.stroke(); ctx.restore(); }
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t, h = lage(t, 1), g = lage(t, 2), hh = h % 24;
    hintergrund(ctx);
    ring(ctx, CX, CY, R, 46, null); text(ctx, 'Zellzyklus', CX, CY - 12, {aus: 'center', px: 21}); text(ctx, '24 Stunden', CX, CY + 14, {aus: 'center', px: 15, fett: false});
    // Abzweig in die G0-Phase
    const w0 = winkel(AUS), ex = CX + Math.cos(w0)*R, ey = CY + Math.sin(w0)*R;
    linie(ctx, [[ex + 32, ey + 6], [GX - 74, GY + 2]], FARBE.G0, 20); kugel(ctx, GX, GY, 72, ['#c9d1dc', '#8d97a6', '#4d5665']); text(ctx, 'G₀-Phase', GX, GY - 48, {aus: 'center', px: 18, farbe: '#101a26'}); text(ctx, 'keine Teilung', GX, GY + 50, {aus: 'center', px: 14, farbe: '#101a26'});
    // Kontrollpunkte
    [[AUS + 0.9, 'Kontrollpunkt in G₁', 330, 520], [22.7, 'Kontrollpunkt in G₂', 30, 62], [23.5, 'Kontrollpunkt in der Mitose', 250, 34]].forEach(([q, n, x, y]) => { const w = winkel(q), c = Math.cos(w), s = Math.sin(w); linie(ctx, [[CX + c*(R - 28), CY + s*(R - 28)], [CX + c*(R + 28), CY + s*(R + 28)]], '#fff', 4); Szene.marke(ctx, CX + c*(R + 28), CY + s*(R + 28), x, y, n, true, 600); });
    // die wandernde Zelle
    const w = winkel(hh), rx = CX + Math.cos(w)*R, ry = CY + Math.sin(w)*R, x = lerp(rx, GX, glatt(g)), y = lerp(ry, GY, glatt(g)), m = hh > 23 ? hh - 23 : 0;
    for (const s of m ? [-1, 1] : [0]) { kugel(ctx, x + s*m*13, y + 1, 21 - m*3, ['#ffffff', '#cfe6da', '#5d9682']); kern(x + s*m*13, y + 1, 9); }
    // rechte Seite
    kasten(ctx, 620, 32, 324, 330); text(ctx, TYP[typ].name, 782, 60, {aus: 'center', px: 20, farbe: '#ffd7ae'});
    if (typ === 'haut'){ hautzellen(782, 214, 1.02, 0); Szene.marke(ctx, 782, 268, 690, 336, 'Stammzelle (grün)', true, W); text(ctx, 'Oberhaut im Schnitt', 782, 100, {aus: 'center', px: 14, fett: false}); }
    if (typ === 'leber'){ leberzellen(782, 212, 0.98, t < 2.2 ? 7 : t < 5 ? 4 : lerp(4, 7, klemm((t - 6)/2.4, 0, 1))); if (t >= 2.2 && t < 4.6) text(ctx, 'Teil der Leber entfernt', 782, 340, {aus: 'center', px: 15, farbe: '#ffb3a8'}); }
    if (typ === 'nerv'){ const f = klemm((t - 4.2)/1.6, 0, 1); if (f < 1){ ctx.globalAlpha = 1 - f; kugel(ctx, 782, 212, 46, ['#ffffff', '#cfe6da', '#5d9682']); kern(782, 212, 20); text(ctx, 'Vorläuferzelle', 782, 290, {aus: 'center', px: 15}); ctx.globalAlpha = 1; } if (f > 0){ ctx.globalAlpha = f; nervenzelle(746, 216, 0.95); ctx.globalAlpha = 1; } }
    kasten(ctx, 620, 380, 324, 216); text(ctx, 'Teilt sich diese Zelle?', 638, 408, {px: 16});
    const Z = {haut: ['ja, regelmäßig', 'Signale zum Wachsen sind', 'ständig vorhanden.'], leber: ['nur bei Bedarf', 'G₀-Phase, aber eine Rückkehr', 'in die G₁-Phase ist möglich.'], nerv: ['nein, in der Regel nie mehr', 'dauerhafte G₀-Phase nach der', 'Spezialisierung (Differenzierung)']}[typ];
    text(ctx, Z[0], 638, 440, {px: 19, farbe: '#ffd7ae'}); text(ctx, Z[1], 638, 474, {px: 15.5, fett: false}); text(ctx, Z[2], 638, 498, {px: 15.5, fett: false});
    text(ctx, 'jetzt in der', 638, 552, {px: 15.5}); text(ctx, g > 0.5 ? 'G₀-Phase' : STUNDEN.find(p => hh < p[2])[0].replace('1', '₁').replace('2', '₂') + (hh >= 23 ? 'itosephase' : '-Phase'), 734, 551, {px: 21, farbe: '#ffd7ae'});
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3});
}
