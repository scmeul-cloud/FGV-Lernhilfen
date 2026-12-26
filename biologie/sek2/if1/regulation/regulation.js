/* Regulation der Enzymaktivität
   Teil 1  Allosterisches Enzym mit positivem und negativem Effektor (Modell)
   Teil 2  Phosphofructokinase im Muskel, Regler = Belastung (Rechenmodell)
   Teil 3  Stoffwechselkette: Substratinduktion und Endprodukthemmung */
{
const ueber = (t, a, b) => glatt((t - a)/(b - a));
const pfeil = (ctx, a, b, f = '#dfe8f2', d = 3) => { linie(ctx, [a, b], f, d); const w = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 11; linie(ctx, [[b[0] - s*Math.cos(w - 0.5), b[1] - s*Math.sin(w - 0.5)], b, [b[0] - s*Math.cos(w + 0.5), b[1] - s*Math.sin(w + 0.5)]], f, d); };

/* ====================================================================== Teil 1 */
const EX = 290, EY = 372, ES = 1.22, NL = [EX - 141*ES, EY + 83*ES], NR = [EX + 141*ES, EY + 83*ES];
const ST1 = [[2, 'Dieses Enzym hat neben dem aktiven Zentrum zwei regulatorische Zentren. Das Substrat bindet nur mäßig gut.', 'Enzym ohne Effektor'], [4.6, 'Ein positiver Effektor bindet links. Das aktive Zentrum nimmt die passende Form an.', 'positiver Effektor bindet'], [7, 'Jetzt bindet das Substrat sehr gut und wird schnell umgesetzt. Das Enzym ist aktiviert.', 'Enzym aktiviert'], [9.6, 'Der positive Effektor hat sich gelöst. Nun bindet rechts ein negativer Effektor.', 'negativer Effektor bindet'], [99, 'Das aktive Zentrum ist verformt. Das Substrat bindet schlechter, das Enzym arbeitet langsamer.', 'Enzym gehemmt']];
const teil1 = versuch({nr: 1, ende: 12.5, tempo: 1, stufen: ST1, zeichnen(ctx, t){
  const an = ueber(t, 3.4, 4.4) - ueber(t, 7.2, 8), aus = ueber(t, 9, 10), v = 0.42*(1 - an)*(1 - aus) + aus;
  modellEnzym(ctx, EX, EY, {s: ES, verzerrt: v, nische: true, nischeLinks: true, name: 'Enzym'});
  const p = bahn(t, [[0, 60, 590], [3.3, ...NL], [7, ...NL], [8.4, 50, 580], [13, 60, 590]]), n = bahn(t, [[0, 560, 596], [7.6, 560, 590], [9, ...NR], [13, ...NR]]);
  modellKlein(ctx, p[0], p[1], 'klein', '+'); modellKlein(ctx, n[0], n[1], 'hemm', '–');
  const s = bahn(t, [[0, 120, 100, -0.4], [1.6, EX - 30, EY - 120, -0.25], [2.6, 190, 130, -0.3], [4.4, 190, 130, -0.3], [5.4, EX, EY, 0], [6, EX, EY, 0]]);
  if (t < 6) modellMolekuel(ctx, s[0], s[1], 'substrat', {rot: s[2], s: ES, name: 'Substrat'});
  else { const f = ueber(t, 6, 7.4); if (f < 1) for (const [k, l] of [['l', -1], ['r', 1]]) modellMolekuel(ctx, EX + l*f*110, EY - f*230, 'substrat', {teil: k, rot: l*0.35*f, s: ES, alpha: 1 - ueber(t, 7, 7.4)}); }
  if (t > 7.8){ const q = bahn(t, [[7.8, 120, 90, -0.4], [10.2, 170, 120, -0.3], [11.2, EX - 8, EY - 78, 0.1], [12.2, 420, 130, 0.5], [13, 430, 120, 0.5]]); modellMolekuel(ctx, q[0], q[1], 'substrat', {rot: q[2], s: ES, name: 'Substrat'}); }
  Szene.marke(ctx, EX + 56, EY + 30, 500, 300, 'aktives Zentrum', true, W);
  if (t < 2.6){ Szene.marke(ctx, NR[0] - 16, NR[1], 500, 545, 'regulatorische Zentren', true, W); }
  // Tacho für die Aktivität
  const k = 0.35 + 0.6*an - 0.25*aus; ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(640, 60, 290, 230, 8); ctx.fill(); text(ctx, 'Enzymaktivität', 785, 86, {aus: 'center', px: 16});
  const M = [785, 230], bogen = (a, b, f) => { ctx.strokeStyle = f; ctx.lineWidth = 20; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(...M, 96, Math.PI*(1 + a), Math.PI*(1 + b)); ctx.stroke(); };
  bogen(0, 0.33, '#c0563b'); bogen(0.345, 0.655, '#e9b949'); bogen(0.67, 1, '#7fae3d'); const w = Math.PI*(1 + k); linie(ctx, [M, [M[0] + Math.cos(w)*90, M[1] + Math.sin(w)*90]], '#fff', 5); kugel(ctx, ...M, 11, F_H);
  text(ctx, 'gering', 690, 262, {aus: 'center', px: 13}); text(ctx, 'hoch', 880, 262, {aus: 'center', px: 13});
  schritte(ctx, 640, 340, 290, ST1.map(e => e[2]), ST1.findIndex(e => t <= e[0]));
}});

/* ====================================================================== Teil 2: Phosphofructokinase
   Modell: v = S^n/(K^n + S^n); K und n hängen von der Belastung b (0 … 1) ab */
const kurve = (S, K, n) => 100*S**n/(K**n + S**n), REF = [['nur AMP', 0.5, 1.5, '#7fb8f0'], ['ohne Effektor', 1, 2, '#e08ac8'], ['nur ATP', 2, 3, '#8fc46a']];
const lage = b => b < 0.5 ? [lerp(2, 1, b*2), lerp(3, 2, b*2)] : [lerp(1, 0.5, b*2 - 1), lerp(2, 1.5, b*2 - 1)];
window.PFK_MODELL = {kurve, REF};
const teil2 = versuch({nr: 2, ende: 100, tempo: 12, einheit: t => t < 20 ? 'Ruhe' : t < 50 ? 'Gehen' : t < 80 ? 'Joggen' : 'Sprint', stufen: [[20, 'In Ruhe ist reichlich ATP vorhanden. ATP bindet als negativer Effektor. Der Glucoseabbau läuft langsam.'], [50, 'Der Muskel verbraucht mehr ATP. Dabei entstehen ADP und AMP. Die Hemmung lässt nach.'], [80, 'AMP und ADP binden als positive Effektoren. Die Phosphofructokinase arbeitet schneller.'], [100, 'Der Glucoseabbau läuft jetzt schnell, und es wird viel ATP nachgebildet.']], zeichnen(ctx, t){
  const b = t/100, z = performance.now()/1000, [K, n] = lage(b), v = kurve(0.8, K, n)/100;
  // Balken: relative Mengen
  ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(24, 26, 250, 230, 8); ctx.fill(); text(ctx, 'Gehalt in der Muskelzelle', 149, 48, {aus: 'center', px: 14});
  [['ATP', lerp(1, 0.78, b), '#f0963c'], ['ADP', lerp(0.12, 0.42, b), '#4fc4b2'], ['AMP', lerp(0.02, 0.3, b*b), '#36b7a4']].forEach(([k, h, f], i) => { const x = 58 + i*72; ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(x, 224 - h*150, 44, h*150, 4); ctx.fill(); text(ctx, k, x + 22, 240, {aus: 'center', px: 14}); });
  // Enzym
  const X0 = 190, Y0 = 418, s = 0.86, e = b < 0.42 ? 1 : 0, a = b > 0.55 ? 1 : 0, w = e ? lerp(1, 0.6, b/0.42) : a ? 0 : 0.42;
  modellEnzym(ctx, X0, Y0, {s, verzerrt: w, nische: true, nischeLinks: true, name: ''}); text(ctx, 'Phosphofructokinase', X0, Y0 + 96, {aus: 'center', px: 15, farbe: '#17240a'});
  const u = Math.sin(z*1.3)*7; modellKlein(ctx, a ? X0 - 141*s : 46, a ? Y0 + 83*s : 585 + u*0.5, 'klein', 'AMP'); modellKlein(ctx, e ? X0 + 141*s : 370, e ? Y0 + 83*s : 580 - u*0.5, 'hemm', 'ATP');
  const q = (z*(0.16 + 0.75*v)) % 1; if (q < 0.55) modellMolekuel(ctx, lerp(330, X0, glatt(q/0.4)), lerp(270, Y0, glatt(q/0.4)), 'substrat', {s, rot: 0.4*(1 - glatt(q/0.4))}); else modellMolekuel(ctx, lerp(X0, 60, (q - 0.55)/0.45), lerp(Y0, 290, (q - 0.55)/0.45), 'substrat', {s, farbe: 'gelb', alpha: 1 - glatt((q - 0.8)/0.2), rot: -0.5*(q - 0.55)/0.45});
  // Diagramm
  const D = {x: 520, y: 76, w: 400, h: 250, x0: 0, x1: 3, ymax: 100, dy: 20, xt: [0, 1, 2, 3], xn: 'Substrat in mmol/l', yn: 'Geschwindigkeit in % vom Maximum'}, {X, Y} = diagramm(ctx, D);
  for (const [name, k, m, f] of REF) linie(ctx, Array.from({length: 91}, (_, i) => [X(i/30), Y(kurve(i/30, k, m))]), f, 2, [6, 5]);
  linie(ctx, Array.from({length: 91}, (_, i) => [X(i/30), Y(kurve(i/30, K, n))]), '#ffffff', 4); linie(ctx, [[X(0.8), Y(0)], [X(0.8), Y(100)]], 'rgba(255,215,174,0.7)', 1.5, [4, 4]);
  ctx.fillStyle = Szene.ORANGE; ctx.beginPath(); ctx.arc(X(0.8), Y(v*100), 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(8,20,35,0.88)'; ctx.beginPath(); ctx.roundRect(X(1.7), Y(54), 168, 122, 6); ctx.fill();
  [...REF.map(r => [r[0], r[3]]), ['aktueller Zustand', '#fff']].forEach(([k, f], i) => { linie(ctx, [[X(1.75), Y(48 - i*11)], [X(1.92), Y(48 - i*11)]], f, i > 2 ? 4 : 2, i > 2 ? undefined : [5, 4]); text(ctx, k, X(1.98), Y(48 - i*11), {px: 13, farbe: f}); });
  // Glucoseabbau: Punkte laufen umso schneller, je höher v ist
  const N = ['Glucose', 'Zwischenstoff', 'Zwischenstoff', 'Pyruvat'], xs = [480, 610, 750, 890]; teil2.weg = (teil2.weg || 0) + Math.min(0.05, Math.max(0, z - (teil2.z || z)))*(0.08 + v)*1.1; teil2.z = z;
  text(ctx, 'Glucoseabbau', 440, 404, {px: 14, farbe: '#ffd7ae'}); linie(ctx, [[470, 480], [900, 480]], 'rgba(223,232,242,0.35)', 4);
  for (let i = 0; i < 9; i++) kugel(ctx, 470 + ((teil2.weg + i/9) % 1)*430, 480, 7, ['#ffe0b4', '#f0963c', '#8a4510']); xs.forEach((x, i) => text(ctx, N[i], x, 508, {aus: 'center', px: 12.5, fett: false}));
  pfeil(ctx, [610, 446], [610, 468], '#c4e486'); text(ctx, 'Phosphofructokinase', 610, 434, {aus: 'center', px: 13, farbe: '#c4e486'});
  text(ctx, 'Neubildung von ATP', 480, 552, {px: 14}); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(640, 543, 270, 18, 9); ctx.fill(); ctx.fillStyle = Szene.ORANGE; ctx.beginPath(); ctx.roundRect(640, 543, Math.max(18, 270*v), 18, 9); ctx.fill();
}});

/* ====================================================================== Teil 3: Stoffwechselkette */
const RUND = [[-40, -10], [-38, 20], [-20, 36], [0, 40], [20, 36], [38, 20], [40, -10]], FA = {A: FARBEN.substrat, B: FARBEN.gelb, C: FARBEN.blau, D: FARBEN.co};
const stoff = (ctx, k, x, y, r = 15) => { kugel(ctx, x, y, r, FA[k]); text(ctx, k, x, y + 1, {aus: 'center', px: r*0.95, farbe: k === 'B' ? '#2a2003' : '#fff'}); };
const ST3 = [[3, 'Wenig Stoff A ist vorhanden. Enzym 1 arbeitet langsam, die Kette liefert wenig Endprodukt D.', ''], [6.4, 'Nun gibt es viel A. Ein Molekül A bindet am regulatorischen Zentrum und aktiviert Enzym 1. Das ist die Substratinduktion.', ''], [9.6, 'Das Endprodukt D sammelt sich an. D bindet als negativer Effektor an Enzym 1. Das ist die Endprodukthemmung.', ''], [99, 'Die Zelle verbraucht D. Der Effektor löst sich, und Enzym 1 arbeitet wieder.', '']];
const teil3 = versuch({nr: 3, ende: 12.5, tempo: 0.7, stufen: ST3, zeichnen(ctx, t){
  const z = performance.now()/1000, ind = ueber(t, 3.4, 4.4), hemm = ueber(t, 6.8, 7.8) - ueber(t, 9.9, 10.9), v = 0.18 + 0.72*ind*(1 - hemm) - 0.14*hemm, viel = ueber(t, 3, 3.8), dv = ueber(t, 5, 7.4) - ueber(t, 9.4, 11)*0.8;
  teil3.weg = (teil3.weg || 0) + Math.min(0.05, Math.max(0, z - (teil3.z || z)))*v*0.75; teil3.z = z;
  const E = [[230, 330], [480, 330], [730, 330]], S = 0.62;
  E.forEach(([x, y], i) => { modellEnzym(ctx, x, y, {s: S, kontur: RUND, verzerrt: i ? 0 : hemm*0.9, nische: !i, nischeLinks: !i, name: ''}); text(ctx, 'Enzym ' + (i + 1), x, y + 54, {aus: 'center', px: 16, farbe: '#17240a'}); });
  // wandernde Stoffe: Stoff springt im Bogen von Enzym zu Enzym und wird im aktiven Zentrum umgewandelt
  const HA = [[95, 200], [E[0][0], E[0][1] + 8], [E[1][0], E[1][1] + 8], [E[2][0], E[2][1] + 8], [875, 205]], K = 'ABCD';
  for (let i = 0; i < 4; i++){ const u = ((teil3.weg + i/4) % 1)*4, j = Math.min(3, Math.floor(u)), f = glatt((u - j)*1.25), a = HA[j], b = HA[j + 1]; stoff(ctx, K[j], lerp(a[0], b[0], f), lerp(a[1], b[1], f) - Math.sin(f*Math.PI)*(j === 0 || j === 3 ? 40 : 110)); }
  const r = wuerfel(17); for (let i = 0; i < 16; i++){ const x = 40 + r()*130, y = 90 + r()*130, da = i < 3 ? 1 : viel*(1 - 0.45*ueber(t, 5, 8)*(i % 2)); if (da > 0.02){ ctx.globalAlpha = da; stoff(ctx, 'A', x + Math.sin(z + i)*4, y + Math.cos(z*0.8 + i)*4, 13); ctx.globalAlpha = 1; } }
  for (let i = 0; i < 16; i++){ const x = 800 + r()*125, y = 90 + r()*130, da = i < 1 ? 1 : klemm(dv*15 - i + 1, 0, 1); if (da > 0.02){ ctx.globalAlpha = da; stoff(ctx, 'D', x + Math.sin(z + i)*4, y + Math.cos(z*0.8 + i)*4, 13); ctx.globalAlpha = 1; } }
  text(ctx, 'Ausgangsstoff A', 105, 54, {aus: 'center', px: 15, farbe: '#e6c8ff'}); text(ctx, 'Endprodukt D', 862, 54, {aus: 'center', px: 15, farbe: '#ffc2b0'});
  const nl = [E[0][0] - 141*S, E[0][1] + 83*S], nr = [E[0][0] + 141*S, E[0][1] + 83*S], a = bahn(t, [[0, 90, 240], [3, 90, 240], [4, ...nl], [13, ...nl]]), d = bahn(t, [[0, 850, 240], [6, 850, 240], [6.8, 700, 500], [7.4, ...nr], [9.8, ...nr], [11, 420, 560], [13, 480, 650]]);
  if (t > 3) stoff(ctx, 'A', a[0], a[1], 14); if (t > 6) stoff(ctx, 'D', d[0], d[1], 14);
  if (t > 6){ ctx.save(); ctx.globalAlpha = Math.max(0.25, hemm); ctx.strokeStyle = '#e2694a'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(862, 240); ctx.quadraticCurveTo(840, 520, 480, 500); ctx.quadraticCurveTo(360, 490, nr[0] + 20, nr[1] + 12); ctx.stroke(); ctx.restore(); text(ctx, 'Endprodukthemmung', 600, 530, {aus: 'center', px: 15, farbe: '#ffc2b0'}); }
  if (t > 3.4 && t < 6.8) Szene.marke(ctx, nl[0], nl[1] + 6, 130, 470, 'Substratinduktion: A als positiver Effektor', true, W);
  text(ctx, 'Geschwindigkeit der Kette', 40, 588, {px: 14}); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(240, 579, 320, 18, 9); ctx.fill(); ctx.fillStyle = Szene.ORANGE; ctx.beginPath(); ctx.roundRect(240, 579, Math.max(18, 320*v), 18, 9); ctx.fill();
}});
teileStarten({1: teil1, 2: teil2, 3: teil3});
}
