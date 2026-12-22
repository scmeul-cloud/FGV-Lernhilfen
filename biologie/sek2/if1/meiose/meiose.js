/* Meiose
   Teil 1  Ablauf der Reduktionsteilung (Meiose I) und Äquationsteilung (Meiose II)
   Teil 2  Rekombination: zwei Anordnungen in der Metaphase I und ihre Keimzellen
   Teil 3  Mitose und Meiose nebeneinander mit DNA-Menge je Zellkern
   Der ausführliche Teil zur Rekombination liegt auf der Seite „Rekombination und Karyogramm“. */
{
const phase = (t, a, b) => glatt((t - a)/(b - a));
const stufen = (t, p) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], klemm((t - p[i - 1][0])/(p[i][0] - p[i - 1][0]), 0, 1)); return p.at(-1)[1]; };

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), X = 304, Y = 300;
  const TEXTE = ['Interphase: Die DNA ist bereits verdoppelt. Im Zellkern liegen zwei Chromosomensätze, einer von der Mutter (rot) und einer vom Vater (blau).', 'Prophase I: Homologe Chromosomen lagern sich zu Paaren zusammen. Dabei können sie Stücke austauschen (Crossing-over).', 'Metaphase I: Die Chromosomenpaare ordnen sich in der Äquatorialebene an. Welcher Partner auf welcher Seite liegt, ist Zufall.', 'Anaphase I: Die homologen Chromosomen werden getrennt. Jedes besteht weiterhin aus zwei Chromatiden.', 'Telophase I: Zwei Zellen entstehen. Jede hat nur noch einen Chromosomensatz, die Reduktionsteilung ist abgeschlossen.', 'Prophase II: Ohne erneute Verdopplung der DNA entsteht in beiden Zellen ein neuer Spindelapparat.', 'Metaphase II: Die Zwei-Chromatid-Chromosomen liegen einzeln in der Äquatorialebene, wie bei einer Mitose.', 'Anaphase II: Jetzt trennen sich die Schwesterchromatiden (Äquationsteilung).', 'Telophase II: Vier Zellen mit je einem Chromosomensatz aus Ein-Chromatid-Chromosomen sind entstanden. Alle vier sind genetisch verschieden.'];
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: 14, tempo: 0.55, beiWert: t => { const i = phaseVon(MEIOSE_PHASEN, t); $('ut1').textContent = TEXTE[i]; $('wegWert1').textContent = MEIOSE_PHASEN[i][0]; }}); a.setzen(0);
  return dt => {
    a.schritt(dt); const t = a.t, i = phaseVon(MEIOSE_PHASEN, t); hintergrund(ctx);
    const e = bildIn(ctx, X, Y, 1, () => meioseBild(ctx, t)), m = (x, y, tx, ty, s) => Szene.marke(ctx, X + x, Y + y, tx, ty, s, true, 622), q = n => e.items[n][1];
    if (t < 1){ m(-62, -56, 14, 40, 'Zellkern'); m(24, 0, 430, 40, 'Chromatin (verdoppelt)'); }
    if (t > 2.2 && t < 2.7) m(q(4).x, q(4).y, 330, 560, 'homologe Chromosomen finden sich');
    if (t > 2.8 && t < 4.2){ m(-24, 14, 14, 560, 'Crossing-over'); m(42, 24, 390, 560, 'homologes Chromosomenpaar'); }
    if (t > 4.6 && t < 5.7){ m(-2, -26, 390, 40, 'Überkreuzung (Chiasma)'); m(22, 74, 390, 560, 'homologes Paar'); m(-100, 26, 14, 560, 'Spindelfaser'); }
    if (t > 6.1 && t < 6.9) m(q(2).x + 8, q(2).y - 8, 360, 40, 'Zwei-Chromatid-Chromosom');
    if (t > 7.7 && t < 8.7) text(ctx, 'zwei Zellen mit je einem Chromosomensatz (n)', X, 520, {aus: 'center', px: 17});
    if (t > 9.3 && t < 10.3){ text(ctx, 'keine Replikation zwischen Meiose I und II', X, 520, {aus: 'center', px: 17}); }
    if (t > 11 && t < 11.8) m(q(6).x, q(6).y - 6, 390, 40, 'Ein-Chromatid-Chromosom');
    if (t > 13){ ctx.globalAlpha = phase(t, 13, 13.7);          // Inhalt der vier Zellen, verdichtet gezeichnet
      for (const [c, , w] of e.items) chromatid(ctx, c, {x: X + w.pol*(w.lang ? 37 : 17), y: Y + w.s*98, k: 1, tausch: w.lang && w.s === -w.pol ? 1 : 0});
      ctx.globalAlpha = 1; text(ctx, 'verdichtet gezeichnet', X, Y - 172, {aus: 'center', px: 14, fett: false}); }
    if (t > 13.4) text(ctx, 'vier haploide Zellen, genetisch verschieden', X, 552, {aus: 'center', px: 17});
    phasenliste(ctx, 660, 38, 284, MEIOSE_PHASEN.map(p => p[0]), i, 32);
    [['Meiose I', 1, 4], ['Meiose II', 5, 8]].forEach(([n, u, o]) => { const y1 = 38 + u*32 - 12, y2 = 38 + o*32 + 12; ctx.strokeStyle = '#ffd7ae'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(655, y1); ctx.lineTo(649, y1); ctx.lineTo(649, y2); ctx.lineTo(655, y2); ctx.stroke(); ctx.save(); ctx.translate(635, (y1 + y2)/2); ctx.rotate(-Math.PI/2); text(ctx, n, 0, 0, {aus: 'center', px: 15, farbe: '#ffd7ae'}); ctx.restore(); });
    kasten(ctx, 660, 324, 284, 184); text(ctx, 'Je Zellkern oder Pol', 678, 350, {px: 16}); const z = t < 5.7 ? ['4', '2n (diploid)', '2', '4C'] : t < 10.3 ? ['2', 'n (haploid)', '2', '2C'] : ['2', 'n (haploid)', '1', '1C'];
    [['Chromosomen', z[0]], ['Chromosomensatz', z[1]], ['Chromatiden je Chromosom', z[2]], ['DNA-Menge', z[3]]].forEach(([l, v], j) => { text(ctx, l, 678, 384 + j*32, {px: 15.5}); text(ctx, v, 928, 384 + j*32, {px: 17, aus: 'right', farbe: '#ffd7ae'}); });
    kasten(ctx, 660, 524, 284, 78); bildIn(ctx, 688, 546, 0.3, () => chromosom(ctx, SATZ[0], {x: 0, y: 0})); text(ctx, 'von der Mutter', 712, 546, {px: 15}); bildIn(ctx, 688, 580, 0.3, () => chromosom(ctx, SATZ[1], {x: 0, y: 0})); text(ctx, 'vom Vater', 712, 580, {px: 15});
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), TE = 10;
  const TEXTE = ['In der Metaphase I gibt es für zwei Chromosomenpaare zwei gleich wahrscheinliche Anordnungen.', 'Meiose I: Die homologen Chromosomen werden getrennt. Je nach Anordnung entstehen andere Kombinationen.', 'Meiose II: Die Schwesterchromatiden werden getrennt. Zusammen sind vier verschiedene Kombinationen möglich.'];
  const st = t => t < 2.4 ? 0 : t < 6 ? 1 : 2;
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: TE, tempo: 0.8, beiWert: t => { $('ut2').textContent = TEXTE[st(t)]; $('wegWert2').textContent = 'Schritt ' + (st(t) + 1); }}); a.setzen(0);
  return dt => {
    a.schritt(dt); const t = a.t; hintergrund(ctx);
    const m = stufen(t, [[0, 5], [2.4, 5.5], [6, 8], [7, 9.9], [10, 14]]);
    [false, true].forEach((andere, i) => {
      const x = 240 + i*480; kasten(ctx, x - 228, 14, 456, 420); text(ctx, i ? 'Anordnung B' : 'Anordnung A', x, 40, {aus: 'center', px: 20, farbe: '#ffd7ae'});
      bildIn(ctx, x, 236, 0.76, () => meioseBild(ctx, m, {andere, ohneCO: true}));
    });
    // Ergebnis: vier Kombinationen, verdichtet gezeichnet
    const f = phase(t, 9.2, 9.9); kasten(ctx, 12, 448, 936, 158); text(ctx, 'Kombinationen in den Keimzellen, verdichtet gezeichnet', 480, 470, {aus: 'center', px: 16});
    [[0, 2], [1, 3], [0, 3], [1, 2]].forEach(([l, k], i) => { const x = [140, 340, 620, 820][i]; ctx.globalAlpha = 0.45 + 0.55*f; const g = ctx.createRadialGradient(x - 12, 520, 6, x, 536, 56); g.addColorStop(0, '#f3faf5'); g.addColorStop(1, '#a7cdbf'); ctx.fillStyle = g; ctx.strokeStyle = '#4d8a78'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(x, 540, 62, 54, 0, 0, 7); ctx.fill(); ctx.stroke(); if (f > 0) { ctx.globalAlpha = f; bildIn(ctx, x, 540, 0.95, () => { chromatid(ctx, SATZ[l], {x: -20, y: -4, k: 1, rot: 0.12}); chromatid(ctx, SATZ[k], {x: 22, y: 0, k: 1, rot: -0.15}); }); } else text(ctx, '?', x, 542, {aus: 'center', px: 30, farbe: '#33584b'}); ctx.globalAlpha = 1; });
  };
})();

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), TE = 12;
  const TEXTE = ['Vor beiden Teilungen wurde die DNA einmal verdoppelt. Die Ausgangszellen sind gleich.', 'Mitose: Alle Chromosomen ordnen sich einzeln an. Meiose I: Homologe Chromosomen liegen als Paare nebeneinander.', 'Mitose: Die Schwesterchromatiden werden getrennt. Meiose I: Die homologen Chromosomen werden getrennt.', 'Die Mitose ist abgeschlossen. In der Meiose folgt eine zweite Teilung ohne Verdopplung der DNA.', 'Ergebnis: zwei genetisch gleiche diploide Zellen bei der Mitose, vier genetisch verschiedene haploide Zellen bei der Meiose.'];
  const st = t => t < 2.6 ? 0 : t < 4.6 ? 1 : t < 6 ? 2 : t < 11 ? 3 : 4;
  const mi = t => stufen(t, [[0, 0], [1.2, 1], [2.6, 3], [4.6, 5.2], [6, 6.8], [7.6, 10]]), me = t => stufen(t, [[0, 0], [1.2, 1], [2.6, 4], [4.6, 5.7], [6, 6.9], [7.6, 8], [12, 14]]);
  const a = ablauf({regler: 'weg3', knopf: 'play3', ende: TE, tempo: 0.6, beiWert: t => { $('ut3').textContent = TEXTE[st(t)]; $('wegWert3').textContent = 'Schritt ' + (st(t) + 1); }}); a.setzen(0);
  function treppe(x, y, b, h, pkt, t){
    const Xp = v => x + v/TE*b, Yp = v => y + h - v/4.6*h; ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.beginPath(); for (const v of [1, 2, 3, 4]){ ctx.moveTo(x, Yp(v)); ctx.lineTo(x + b, Yp(v)); } ctx.stroke(); for (const v of [0, 1, 2, 4]) text(ctx, v ? v + 'C' : '0', x - 8, Yp(v), {aus: 'right', px: 13, fett: false});
    linie(ctx, [[x, y - 4], [x, y + h], [x + b, y + h]], '#dfe8f2', 2); linie(ctx, pkt.map(p => [Xp(p[0]), Yp(p[1])]), 'rgba(255,255,255,0.28)', 3, [6, 6]); linie(ctx, [...pkt.filter(p => p[0] < t), [t, stufen(t, pkt)]].map(p => [Xp(p[0]), Yp(p[1])]), '#ffd166', 4); kugel(ctx, Xp(t), Yp(stufen(t, pkt)), 7, F_AZ);
  }
  return dt => {
    a.schritt(dt); const t = a.t; hintergrund(ctx);
    [['Mitose', 240], ['Meiose', 720]].forEach(([n, x], i) => { kasten(ctx, x - 228, 14, 456, 592); text(ctx, n, x, 40, {aus: 'center', px: 22, farbe: '#ffd7ae'}); });
    bildIn(ctx, 240, 220, 0.74, () => mitoseBild(ctx, mi(t))); bildIn(ctx, 720, 220, 0.74, () => meioseBild(ctx, me(t)));
    text(ctx, t < 4.9 ? 'eine Zelle, 2n = 4' : t < 7.4 ? 'Kernteilung läuft' : 'zwei Zellen, je 2n = 4', 240, 394, {aus: 'center', px: 16}); text(ctx, t < 5 ? 'eine Zelle, 2n = 4' : t < 7.6 ? 'Meiose I: homologe Chromosomen' : t < 11 ? 'zwei Zellen, je n = 2, dann Meiose II' : 'vier Zellen, je n = 2', 720, 394, {aus: 'center', px: 16});
    text(ctx, 'DNA-Menge je Zellkern oder Pol', 62, 436, {px: 14}); text(ctx, 'DNA-Menge je Zellkern oder Pol', 542, 436, {px: 14});
    treppe(68, 456, 372, 124, [[0, 4], [4.7, 4], [5, 2], [12, 2]], t); treppe(548, 456, 372, 124, [[0, 4], [4.7, 4], [5, 2], [9.3, 2], [9.6, 1], [12, 1]], t);
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3});
}
