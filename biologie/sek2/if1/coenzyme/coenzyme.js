/* Coenzyme und Cofaktoren
   Teil 1  Alkoholdehydrogenase: Metall-Ion und Coenzym NAD⁺ am aktiven Zentrum
   Teil 2  Kreislauf von NAD⁺ und NADH zwischen zwei Enzymen
   Teil 3  Versuch mit Hefe-Extrakt und Dialyse   Teil 4  Methylenblau als Wasserstoffnehmer */
{
const EX = 280, EY = 380, ES = 1.3, uebergang = (t, a, b) => glatt((t - a)/(b - a));
const H2 = (ctx, x, y, s = 1) => { kugel(ctx, x - 9*s, y, 9*s, F_H); kugel(ctx, x + 9*s, y, 9*s, F_H); text(ctx, 'H', x - 9*s, y + 1, {aus: 'center', px: 10*s, farbe: '#26323f'}); text(ctx, 'H', x + 9*s, y + 1, {aus: 'center', px: 10*s, farbe: '#26323f'}); };

/* ====================================================================== Teil 1 */
const ST1 = [[3.2, 'Ethanol bindet im aktiven Zentrum. Ohne Coenzym geschieht nichts, denn der Wasserstoff kann nirgends hin.', 'Enzym ohne Coenzym'], [5.2, 'Das Coenzym NAD⁺ lagert sich neben dem Substrat an. Jetzt ist das Enzym vollständig.', 'Coenzym bindet'], [7.4, 'Zwei Wasserstoffatome werden vom Ethanol abgegeben und auf das Coenzym übertragen.', 'Wasserstoff wird übertragen'], [9.4, 'Das Produkt Ethanal und das veränderte Coenzym NADH + H⁺ verlassen das aktive Zentrum.', 'Produkte werden frei'], [99, 'Das Enzym ist unverändert. Das Coenzym muss in einer anderen Reaktion erst wieder zu NAD⁺ werden.', 'Coenzym regenerieren']];
const teil1 = versuch({nr: 1, ende: 11.5, tempo: 1, stufen: ST1, zeichnen(ctx, t){
  modellEnzym(ctx, EX, EY, {s: ES, name: 'Alkohol­dehydrogenase'.replace('\u00ad', '')});
  kugel(ctx, EX - 8, EY + 82, 17, ['#ffffff', '#aebccb', '#4a5868']); text(ctx, 'Zn²⁺', EX - 8, EY + 83, {aus: 'center', px: 13, farbe: '#16222e'});
  const s = bahn(t, [[0, 110, 110, -0.4], [2, EX, EY, 0], [7.6, EX, EY, 0], [9.4, 130, 130, -0.4], [12, 120, 110, -0.4]]), c = bahn(t, [[0, 480, 110, 0.4], [3.2, 470, 130, 0.3], [4.8, EX, EY, 0], [7.6, EX, EY, 0], [9.4, 440, 135, 0.4], [12, 450, 115, 0.4]]);
  modellMolekuel(ctx, s[0], s[1], 'substrat', {teil: 'l', rot: s[2], s: ES, name: t < 6.6 ? 'Ethanol' : 'Ethanal', px: 13});
  modellMolekuel(ctx, c[0], c[1], 'substrat', {teil: 'r', farbe: 'co', rot: c[2], s: ES, name: t < 6.6 ? 'NAD⁺' : 'NADH', px: 14});
  const f = uebergang(t, 5.4, 7), a = [s[0] - 34*ES, s[1] - 58*ES], b = [c[0] + 34*ES, c[1] - 58*ES]; H2(ctx, lerp(a[0], b[0], f), lerp(a[1], b[1], f) - Math.sin(f*Math.PI)*34, 1.05);
  Szene.marke(ctx, EX + 4, EY + 92, 500, 560, 'Zink-Ion (Metall-Ion als Cofaktor)', true, W);
  if (t < 4) Szene.marke(ctx, c[0] + 40, c[1] + 10, 560, 200, 'Coenzym (Cosubstrat)', true, W);
  ctx.fillStyle = 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(606, 262, 340, 78, 6); ctx.fill();
  text(ctx, 'Ethanol + NAD⁺', 776, 286, {aus: 'center', px: 17}); text(ctx, '→ Ethanal + NADH + H⁺', 776, 314, {aus: 'center', px: 17, farbe: t > 6.6 ? '#ffd7ae' : '#8fa3b8'});
  schritte(ctx, 606, 380, 340, ST1.map(e => e[2]), ST1.findIndex(e => t <= e[0]));
}});

/* ====================================================================== Teil 2: Kreislauf */
const ST2 = [[2.5, 'NAD⁺ bindet an ein Enzym des Glucoseabbaus und nimmt dort Wasserstoff auf.', ''], [5, 'Aus NAD⁺ ist NADH + H⁺ geworden. Es wurde reduziert und trägt nun Wasserstoff und Elektronen.', ''], [7.5, 'An einem zweiten Enzym gibt NADH den Wasserstoff an Pyruvat ab. Es entsteht Lactat.', ''], [99, 'NADH ist wieder zu NAD⁺ oxidiert worden. Der Kreislauf kann von vorn beginnen.', '']];
const teil2 = versuch({nr: 2, ende: 10, tempo: 1, stufen: ST2, zeichnen(ctx, t){
  const L = [205, 330], R = [755, 330];
  const enzyme = () => { for (const [p, n] of [[L, 'Enzym 1'], [R, 'Enzym 2']]) modellEnzym(ctx, p[0], p[1], {s: 0.86, name: n}); };
  if (t <= 7.5) enzyme();
  // Bahnen des Coenzyms
  const bogen = (o, f, an) => { ctx.save(); ctx.strokeStyle = f; ctx.lineWidth = an ? 5 : 3; ctx.globalAlpha = an ? 1 : 0.45; ctx.beginPath(); ctx.moveTo(L[0] + 70, L[1] - 55 + (o > 0 ? 210 : 0)); ctx.quadraticCurveTo(480, 330 + o*(o > 0 ? 1.25 : 1), R[0] - 70, R[1] - 55 + (o > 0 ? 210 : 0)); ctx.stroke(); ctx.restore(); };
  const hin = t > 2.5 && t <= 5, rueck = t > 7.5; bogen(-250, '#ffb35c', hin); bogen(185, '#8fc1f2', rueck);
  text(ctx, 'NADH + H⁺ (beladen)', 480, 116, {aus: 'center', px: 16, farbe: '#ffd7ae'}); text(ctx, 'NAD⁺ (leer)', 480, 588, {aus: 'center', px: 16, farbe: '#bfe0ff'});
  const q = (u, o, d) => { const a = [L[0] + 70, L[1] - 55 + d], b = [R[0] - 70, R[1] - 55 + d], m = [480, 330 + o], v = 1 - u; return [v*v*a[0] + 2*v*u*m[0] + u*u*b[0], v*v*a[1] + 2*v*u*m[1] + u*u*b[1]]; };
  let c, last = 0; const am = p => [p[0], p[1]];
  if (t <= 2.5){ c = am(L); last = 0; } else if (t <= 5){ const u = uebergang(t, 2.6, 5); c = u < 0.12 ? [lerp(L[0], L[0] + 70, u/0.12), lerp(L[1], L[1] - 55, u/0.12)] : u > 0.88 ? [lerp(R[0] - 70, R[0], (u - 0.88)/0.12), lerp(R[1] - 55, R[1], (u - 0.88)/0.12)] : q((u - 0.12)/0.76, -250, 0); last = 1; }
  else if (t <= 7.5){ c = am(R); last = 1; } else { const u = 1 - uebergang(t, 7.6, 10); c = u > 0.88 ? [lerp(R[0] - 70, R[0], (u - 0.88)/0.12), lerp(R[1] + 155, R[1], (u - 0.88)/0.12)] : u < 0.12 ? [lerp(L[0], L[0] + 70, u/0.12), lerp(L[1], L[1] + 155, u/0.12)] : q((u - 0.12)/0.76, 231, 210); last = 0; }
  // Stoffe, die Wasserstoff abgeben oder aufnehmen
  const a = bahn(t, [[0, L[0] - 90, 170, -0.3], [0.9, L[0], L[1], 0], [2.1, L[0], L[1], 0], [3.6, L[0] - 90, 160, -0.4], [10, L[0] - 95, 150, -0.4]]), b = bahn(t, [[0, R[0] + 90, 150, 0.3], [4.6, R[0] + 90, 150, 0.3], [5.7, R[0], R[1], 0], [6.9, R[0], R[1], 0], [8.4, R[0] + 92, 160, 0.4], [10, R[0] + 95, 150, 0.4]]);
  modellMolekuel(ctx, a[0], a[1], 'substrat', {teil: 'l', rot: a[2], s: 0.86, farbe: 'blau', name: t < 1.8 ? 'Stoff A' : 'Stoff B', px: 14}); modellMolekuel(ctx, b[0], b[1], 'substrat', {teil: 'r', spiegel: 1, rot: b[2], s: 0.86, farbe: 'klein', name: t < 6.6 ? 'Pyruvat' : 'Lactat', px: 14});
  const cl = c[0] < 480 ? 'r' : 'l', cx = c[0]; modellMolekuel(ctx, cx + (t > 2.6 && t < 5 || t > 7.6 ? 0 : 0), c[1], 'substrat', {teil: t <= 2.6 ? 'r' : t > 5 && t <= 7.6 ? 'l' : cl, s: 0.86, farbe: 'co', name: last && t > 1.8 || (t > 1.8 && t <= 6.6) ? 'NADH' : 'NAD⁺', px: 14}); if (t > 7.5) enzyme();
  const f1 = uebergang(t, 1, 2), f2 = uebergang(t, 6, 7), seite = t <= 2.6 || (t > 2.6 && cl === 'r' && t <= 7.6 && t <= 5) ? 1 : -1, P = [cx + seite*30, c[1] - 52], A = [a[0] - 28, a[1] - 52], B = [b[0] + 28, b[1] - 52];
  const h = t < 2.5 ? [lerp(A[0], P[0], f1), lerp(A[1], P[1], f1) - Math.sin(f1*Math.PI)*24] : t < 7.5 ? [lerp(P[0], B[0], f2), lerp(P[1], B[1], f2) - Math.sin(f2*Math.PI)*24] : B;
  H2(ctx, h[0], h[1], 0.95);
  text(ctx, 'Abbau von Glucose', L[0], 520, {aus: 'center', px: 15}); text(ctx, 'Milchsäuregärung', R[0], 520, {aus: 'center', px: 15});
}});

/* ====================================================================== Teil 3: Hefe-Extrakt und Dialyse */
const gas = (st, farbe, tr) => t => ({farbe, truebe: tr, rate: st*Math.min(1, t/3)*2.2, schaum: st*66*uebergang(t, 1, 14)});
const HEFE = [226, 176, 92, 0.75], KLAR = [196, 226, 205, 0.3], GEKOCHT = [214, 184, 132, 0.8];
const G3 = [
  {name: '1', inhalt: ['Filtrat', 'unbehandelt'], bild: gas(1, HEFE, 0.25)}, {name: '2', inhalt: ['Innenlösung', 'aus dem Schlauch'], bild: gas(0, HEFE, 0.2)}, {name: '3', inhalt: ['Dialysat', 'Außenlösung'], bild: gas(0, KLAR, 0)},
  {name: '4', inhalt: ['Innenlösung', '+ Dialysat'], bild: gas(0.9, HEFE, 0.15)}, {name: '5', inhalt: ['Innenlösung', '+ Dialysat', '(gekocht)'], bild: gas(0.9, HEFE, 0.15)}, {name: '6', inhalt: ['Innenlösung', '(gekocht)', '+ Dialysat'], bild: gas(0, GEKOCHT, 0.6)}];
const teil3 = versuch({nr: 3, ende: 20, tempo: 2, einheit: t => Math.round(t) + ' min', stufen: [[0.1, 'In jedes Glas wird gleich viel Glucose-Lösung gegeben. Alle Gläser stehen bei 30 °C.'], [8, 'In einigen Gläsern steigen Bläschen auf. Es entsteht Kohlenstoffdioxid.'], [19.9, 'In den Gläsern 1, 4 und 5 schäumt es, in 2, 3 und 6 geschieht nichts.'], [99, 'Ergebnis: Nur mit intaktem Enzym und mit den kleinen Molekülen aus dem Dialysat läuft die Gärung ab.']], zeichnen(ctx, t, dt){
  gestell(ctx, {x: 50, y: 440, w: 860}, G3, t, dt);
  Szene.schild(ctx, 50, 60, 'Alle Gläser: gleich viel Glucose-Lösung, 30 °C', '#ffd7ae');
}});

/* ====================================================================== Teil 4: Methylenblau */
const BLAU = [38, 84, 186, 0.9], CREME = [238, 218, 168, 0.85];
const blau = (tau, hefe) => t => { const s = t > 18 ? uebergang(t, 18, 19) : 0, r = tau ? 1/(1 + Math.exp((t - tau)/1.1)) : 1, v = Math.max(r, tau ? s*0.8 : 0); return {farbe: mischfarbe(hefe ? CREME : [215, 230, 245, 0.3], BLAU, v), truebe: hefe ? lerp(0.6, 0.22, v) : 0, oel: t <= 18, fuell: 92}; };
const G4 = [{name: 'A', inhalt: ['Hefe', 'Glucose'], bild: blau(6, 1)}, {name: 'B', inhalt: ['Hefe', 'Wasser'], bild: blau(15, 1)}, {name: 'C', inhalt: ['gekochte Hefe', 'Glucose'], bild: blau(0, 1)}, {name: 'D', inhalt: ['Wasser', 'Glucose'], bild: blau(0, 0)}];
const teil4 = versuch({nr: 4, ende: 20, tempo: 1.6, einheit: t => t < 18 ? Math.round(t) + ' min' : 'schütteln', stufen: [[0.1, 'Jedes Glas enthält einige Tropfen Methylenblau und eine dünne Schicht Speiseöl. Alle Gläser stehen im Wasserbad bei 37 °C.'], [5, 'Noch sind alle Gläser blau.'], [12, 'Glas A entfärbt sich zuerst. Das Methylenblau hat Wasserstoff aufgenommen und ist farblos geworden.'], [18, 'Auch Glas B entfärbt sich, aber deutlich später. C und D bleiben blau.'], [99, 'Glas A und B werden geschüttelt. Mit Sauerstoff aus der Luft wird das farblose Methylenblau wieder blau.']], zeichnen(ctx, t, dt){
  gestell(ctx, {x: 34, y: 400, w: 540}, G4, t, dt); const u = (performance.now()/3200) % 1, f = uebergang(u, 0.25, 0.65);
  lupenkreis(ctx, 778, 270, 158, c => {
    const s = 1.05; modellMolekuel(c, 725 + 18*f, 290, 'substrat', {teil: 'l', farbe: 'co', s, name: f < 0.6 ? 'NADH' : 'NAD⁺', px: 14});
    kugel(c, 835, 290, 44, f < 0.6 ? ['#a9c4ff', '#2e62d6', '#122a66'] : ['#ffffff', '#dfe5ea', '#98a4af']); text(c, 'Methylen-', 835, 283, {aus: 'center', px: 13, farbe: f < 0.6 ? '#fff' : '#26323f'}); text(c, 'blau', 835, 299, {aus: 'center', px: 13, farbe: f < 0.6 ? '#fff' : '#26323f'});
    H2(c, lerp(695, 835, f), lerp(232, 236, f) - Math.sin(f*Math.PI)*42, 1); }, [34 + 67, 370]);
  Szene.schild(ctx, 662, 446, 'Methylenblau: blau → farblos (+ 2 H)', '#ffd7ae');
}});
teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4});
}
