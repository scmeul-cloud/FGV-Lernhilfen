/* Enzyme als Biokatalysatoren
   Teil 1  Energieverlauf einer Reaktion, Aktivierungsenergie (Regler: Reaktionsverlauf)
   Teil 2  Zerfall ohne und mit Katalase im Vergleich (Regler: Temperatur)
   Teil 3  Enzym wird nicht verbraucht (Regler: Anzahl der Enzyme)
   Energien in kJ je Mol Wasserstoffperoxid: ohne Enzym 75, mit Katalase 23, Reaktionsenergie -98. */
{
const EA_OHNE = 75, EA_MIT = 23, E_REAKTION = -98;
/* Energieverlauf über dem Reaktionsweg u = 0 … 1; Gipfel bei u = 0,45 */
const verlauf = (u, ea) => u < 0.18 ? 0 : u < 0.45 ? ea*glatt((u - 0.18)/0.27) : u < 0.8 ? lerp(ea, E_REAKTION, glatt((u - 0.45)/0.35)) : E_REAKTION;
const punkte = (X, Y, ea) => Array.from({length: 121}, (_, i) => [X(i/120), Y(verlauf(i/120, ea))]);
function pfeil(ctx, x, y0, y1, farbe, dicke = 3){
  const r = Math.sign(y1 - y0);
  linie(ctx, [[x, y0], [x, y1 - r*8]], farbe, dicke);
  ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x - 8, y1 - r*13); ctx.lineTo(x + 8, y1 - r*13); ctx.closePath(); ctx.fill();
}
function tafel(ctx, x, y, w, h){ ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); }

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), CX = 782, CY = 218, R = 150;
  const TEXT = [
    [0.18, 'Zwei Moleküle Wasserstoffperoxid. Sie sind energiereich, zerfallen aber nicht von selbst.', 'Ausgangsstoffe'],
    [0.40, 'Die Moleküle nehmen Energie auf. Die Bindungen zwischen den Atomen werden gedehnt.', 'Energie wird aufgenommen'],
    [0.50, 'Der Übergangszustand ist erreicht. Die nötige Energie bis hierher heißt Aktivierungsenergie.', 'Übergangszustand'],
    [0.80, 'Neue Bindungen entstehen. Dabei wird mehr Energie frei, als vorher aufgenommen wurde.', 'Energie wird frei'],
    [9, 'Wasser und Sauerstoff sind entstanden. Sie enthalten weniger Energie als das Wasserstoffperoxid.', 'Produkte']
  ];
  const stufe = t => TEXT.findIndex(s => t <= s[0]);
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: 1, tempo: 0.11, beiWert: t => { $('ut1').textContent = TEXT[stufe(t)][1]; $('wegWert1').textContent = Math.round(t*100) + ' %'; }});
  a.setzen(0);
  /* Atomlagen: zwei H2O2 -> Übergangszustand -> zwei H2O und ein O2 */
  const LAGE = [
    [0,    {O1: [-84, -24], O2: [-50, -38], H1: [-106, -46], H2: [-30, -16], O3: [50, 38], O4: [84, 24], H3: [30, 16], H4: [106, 46]}],
    [0.18, {O1: [-74, -20], O2: [-40, -34], H1: [-96, -42], H2: [-20, -12], O3: [40, 34], O4: [74, 20], H3: [20, 12], H4: [96, 42]}],
    [0.45, {O1: [-56, -4], O2: [0, -52], H1: [-78, -24], H2: [28, -42], O3: [-10, 32], O4: [40, 20], H3: [-36, 22], H4: [34, -16]}],
    [0.66, {O1: [-64, -8], O2: [16, -66], H1: [-84, -26], H2: [38, -78], O3: [-2, 44], O4: [30, 38], H3: [-52, 14], H4: [26, -44]}],
    [0.82, {O1: [-84, -30], O2: [58, -70], H1: [-104, -46], H2: [78, -86], O3: [-12, 72], O4: [22, 72], H3: [-74, -8], H4: [70, -48]}],
    [1,    {O1: [-88, -34], O2: [66, -72], H1: [-108, -50], H2: [86, -88], O3: [-14, 84], O4: [20, 84], H3: [-78, -12], H4: [78, -50]}]
  ];
  const lage = t => { let i = 0; while (i < LAGE.length - 2 && t > LAGE[i + 1][0]) i++; const [p, A] = LAGE[i], [q, B] = LAGE[i + 1], f = glatt((t - p)/(q - p)), r = {}; for (const k in A) r[k] = [lerp(A[k][0], B[k][0], f), lerp(A[k][1], B[k][1], f)]; return r; };
  const ALT = [['O1', 'O2'], ['O1', 'H1'], ['O2', 'H2'], ['O3', 'O4'], ['O3', 'H3'], ['O4', 'H4']], NEU = [['O1', 'H1'], ['O1', 'H3'], ['O2', 'H2'], ['O2', 'H4'], ['O3', 'O4']];
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t;
    hintergrund(ctx);
    const d = {x: 86, y: 66, w: 480, h: 480}, X = u => d.x + u*d.w, Y = e => d.y + (95 - e)/215*d.h;
    tafel(ctx, 14, 14, 574, 592);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let e = -100; e <= 75; e += 25){ ctx.moveTo(d.x, Y(e)); ctx.lineTo(d.x + d.w, Y(e)); } ctx.stroke();
    for (let e = -100; e <= 75; e += 25) text(ctx, String(e).replace('-', '−'), d.x - 10, Y(e), {aus: 'right', px: 13, fett: false});
    linie(ctx, [[d.x, d.y - 14], [d.x, d.y + d.h], [d.x + d.w + 6, d.y + d.h]], '#dfe8f2', 2);
    text(ctx, 'Energie in kJ/mol', 28, 34, {px: 14}); text(ctx, 'Reaktionsverlauf', d.x + d.w, d.y + d.h + 24, {aus: 'right', px: 14});
    // Fläche unter der Kurve, damit der Berg als Berg erkennbar ist
    const p = punkte(X, Y, EA_OHNE), g = ctx.createLinearGradient(0, Y(EA_OHNE), 0, d.y + d.h);
    g.addColorStop(0, 'rgba(120,165,215,0.55)'); g.addColorStop(1, 'rgba(60,95,140,0.12)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(d.x, d.y + d.h); p.forEach(q => ctx.lineTo(...q)); ctx.lineTo(d.x + d.w, d.y + d.h); ctx.fill();
    linie(ctx, p, '#a9c8ea', 3.5);
    linie(ctx, [[X(0.12), Y(0)], [X(0.96), Y(0)]], 'rgba(255,255,255,0.45)', 1.2, [5, 5]);
    text(ctx, '2 H₂O₂', X(0.035), Y(0) + 20, {px: 16}); text(ctx, '2 H₂O + O₂', X(0.99), Y(E_REAKTION) + 21, {px: 16, aus: 'right'});
    if (t >= 0.4){ linie(ctx, [[X(0.12), Y(75)], [X(0.45), Y(75)]], 'rgba(255,255,255,0.45)', 1.2, [5, 5]); pfeil(ctx, X(0.14), Y(0), Y(75), '#ffb35c'); text(ctx, 'Aktivierungsenergie', X(0.03), Y(75) - 32, {px: 15, farbe: '#ffd7ae'}); text(ctx, '75 kJ/mol', X(0.03), Y(75) - 14, {px: 14, farbe: '#ffd7ae'}); }
    if (t >= 0.8){ pfeil(ctx, X(0.9), Y(0), Y(E_REAKTION) , '#a9cf62'); text(ctx, 'Reaktions-', X(0.87), Y(-28), {px: 15, farbe: '#d4efa0', aus: 'right'}); text(ctx, 'energie', X(0.87), Y(-28) + 19, {px: 15, farbe: '#d4efa0', aus: 'right'}); text(ctx, '−98 kJ/mol', X(0.87), Y(-28) + 38, {px: 14, farbe: '#d4efa0', aus: 'right'}); }
    const bx = X(t), by = Y(verlauf(t, EA_OHNE)) - 11; kugel(ctx, bx, by, 11, ['#ffe3bd', '#f0883e', '#8a4010']);
    // Moleküle
    const glut = verlauf(t, EA_OHNE)/75;
    const h = ctx.createRadialGradient(CX, CY, 20, CX, CY, R); h.addColorStop(0, glut > 0 ? `rgba(255,150,60,${0.5*glut})` : 'rgba(90,130,180,0.18)'); h.addColorStop(1, 'rgba(10,26,44,0)');
    ctx.fillStyle = '#0a1a2c'; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.fill(); ctx.fillStyle = h; ctx.fill();
    ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 6; ctx.stroke();
    const q = lage(t), z = 1 + 2.4*Math.max(0, glut);
    for (const k in q){ const n = k.charCodeAt(0)*3 + k.charCodeAt(1)*7; q[k] = [CX + q[k][0] + Math.sin(uhr*(5 + 4*glut) + n)*z, CY + q[k][1] + Math.cos(uhr*(6 + 4*glut) + n)*z]; }
    const staerke = v => klemm(v/0.22, 0, 1), s = [staerke(0.45 - t), staerke(t - 0.42)];
    [[ALT, s[0]], [NEU, s[1]]].forEach(([B, x]) => { if (x > 0) for (const [m, n] of B) linie(ctx, [q[m], q[n]], `rgba(214,226,240,${0.25 + 0.75*x})`, x > 0.85 ? 7 : 5, x > 0.85 ? null : [5, 5]); });
    for (const k of ['O1', 'O2', 'O3', 'O4', 'H1', 'H2', 'H3', 'H4']){ const o = k[0] === 'O'; kugel(ctx, ...q[k], o ? 17 : 11, o ? F_O : F_H); text(ctx, k[0], q[k][0], q[k][1] + 1, {aus: 'center', px: o ? 14 : 11, farbe: o ? '#fff' : '#26323f'}); }
    // Energiezufuhr und Energieabgabe als Pfeile am Rand der Lupe
    const rein = t > 0.18 && t < 0.45, raus = t > 0.48 && t < 0.8;
    if (rein || raus) for (let i = 0; i < 8; i++){
      const w = i*Math.PI/4 + 0.39, f = (uhr*0.9 + i*0.13) % 1, r0 = R + (rein ? lerp(38, 12, f) : lerp(12, 38, f)), v = rein ? -1 : 1;
      ctx.save(); ctx.translate(CX + Math.cos(w)*r0, CY + Math.sin(w)*r0); ctx.rotate(w + (rein ? Math.PI : 0)); ctx.globalAlpha = Math.sin(f*Math.PI);
      ctx.fillStyle = rein ? '#ffb35c' : '#a9cf62'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-5, -8); ctx.lineTo(-5, 8); ctx.fill(); ctx.restore();
    }
    // Ablaufleiste
    TEXT.forEach((s, i) => { const y = 440 + i*34, an = i === stufe(t); ctx.fillStyle = an ? 'rgba(240,136,62,0.94)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(606, y - 14, 340, 29, 5); ctx.fill(); text(ctx, `${i + 1}   ${s[2]}`, 620, y + 1, {px: 15, farbe: an ? '#1b1207' : '#cbd8e6'}); });
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), regler = $('temp2'), N = 14;
  let zeit = 0;
  /* Mittlere Energie der Teilchen im Modell, so gewählt, dass bei 37 °C mit Enzym etwa jeder vierte Anlauf gelingt */
  const mittel = T => 16.6*(1 + (T - 37)*0.012);
  const seite = (x0, ea, titel, farbe) => ({x0, ea, titel, farbe, zahl: 0, teil: Array.from({length: N}, (_, i) => ({p: zufall(0, 1), i, e: 5, dauer: zufall(1.1, 1.7), art: 'S'}))});
  const S = [seite(24, EA_OHNE, 'ohne Enzym', '#a9c8ea'), seite(492, EA_MIT, 'mit Katalase', '#a9cf62')];
  function neu(){ zeit = 0; S.forEach(s => { s.zahl = 0; s.teil.forEach(m => { m.art = 'S'; m.p = zufall(0, 1); m.e = 5; }); }); }
  function wert(){ $('tempWert2').textContent = regler.value + ' °C'; $('ut2').textContent = +regler.value < 15 ? 'Bei Kälte haben nur wenige Teilchen viel Energie. Mit Enzym gelingt der Zerfall trotzdem ab und zu.' : +regler.value < 30 ? 'Mit Katalase ist der Energieberg niedrig, viele Moleküle kommen hinüber. Ohne Enzym schafft es fast keines.' : 'Bei Körpertemperatur läuft die Reaktion mit Katalase sehr schnell. Ohne Enzym reicht die Wärme noch immer kaum aus.'; }
  regler.addEventListener('input', () => { wert(); neu(); }); $('neu2').addEventListener('click', neu); wert();
  const B = 444, Y0 = 72, H = 380, Y = e => Y0 + (92 - e)/205*H;
  const uZu = (e, ea) => { let a = 0.18, b = 0.45; for (let i = 0; i < 18; i++){ const m = (a + b)/2; if (verlauf(m, ea) < e) a = m; else b = m; } return a; };
  return dt => {
    zeit += dt;
    hintergrund(ctx);
    for (const s of S){
      const X = u => s.x0 + 14 + u*(B - 28), p = punkte(X, Y, s.ea);
      tafel(ctx, s.x0, 14, B, 460);
      const g = ctx.createLinearGradient(0, Y(s.ea), 0, Y0 + H + 14), gr = s.ea === EA_MIT;
      g.addColorStop(0, gr ? '#7f9f48' : '#6f8fb3'); g.addColorStop(1, gr ? '#2a3b14' : '#22364f');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(0), Y0 + H + 14); p.forEach(q => ctx.lineTo(...q)); ctx.lineTo(X(1), Y0 + H + 14); ctx.fill();
      linie(ctx, p, s.farbe, 4);
      text(ctx, s.titel, s.x0 + 18, 38, {px: 19, farbe: gr ? '#d4efa0' : '#d3e4f6'});
      linie(ctx, [[X(0.02), Y(s.ea)], [X(0.45), Y(s.ea)]], 'rgba(255,255,255,0.4)', 1.2, [5, 5]);
      pfeil(ctx, X(0.04), Y(0), Y(s.ea), '#ffb35c', 2.5); text(ctx, `${s.ea} kJ/mol`, X(0.075), Y(s.ea) - 13, {px: 14, farbe: '#ffd7ae'});
      if (gr){ const b = enzymBild(52, 0); ctx.drawImage(b, s.x0 + 316 - b.g, 128 - b.g, 2*b.g, 2*b.g); Szene.marke(ctx, s.x0 + 316, 150, s.x0 + 270, 206, 'Katalase', true, W); }
      for (const m of s.teil){
        m.p += dt/m.dauer;
        if (m.art === 'S'){
          if (m.p >= 1){ m.p = 0; m.dauer = zufall(1.1, 1.7); m.e = -mittel(+regler.value)*Math.log(1 - Math.random()); }
          const platz = 0.03 + 0.012*m.i, durch = m.e >= s.ea;
          if (durch && m.p > 0.97){ m.art = 'P'; m.p = 0; m.dauer = 1.6; s.zahl++; continue; }
          const u1 = durch ? 0.82 + 0.011*m.i : m.e < 1 ? platz + 0.02 : uZu(m.e, s.ea), u = durch ? lerp(platz, u1, glatt(m.p)) : platz + (u1 - platz)*Math.sin(m.p*Math.PI);
          molekuel(ctx, 'S', X(u), Y(verlauf(u, s.ea)) - 9 - (m.i % 3)*3, 6.5, 0.4 + u*9);
        } else {
          if (m.p >= 1){ m.art = 'S'; m.p = 0; m.e = 3; continue; }
          const u = 0.82 + 0.011*m.i, a = klemm((1 - m.p)*3, 0, 1);
          molekuel(ctx, 'W', X(u), Y(E_REAKTION) - 9, 6, 0, a); if (m.i % 2) molekuel(ctx, 'O2', X(u), Y(E_REAKTION) - 24 - m.p*26, 6, 0.3, a);
        }
      }
      text(ctx, 'H₂O₂', X(0.05), Y(0) + 24, {px: 15}); text(ctx, 'H₂O und O₂', X(0.98), Y(E_REAKTION) + 21, {px: 15, aus: 'right'});
    }
    // Vergleich: umgesetzte Moleküle
    tafel(ctx, 24, 486, 912, 120); text(ctx, `Umgesetzte Moleküle nach ${Math.floor(zeit)} s`, 42, 508, {px: 15});
    const max = Math.max(40, S[1].zahl*1.12, S[0].zahl*1.12);
    S.forEach((s, i) => { const y = 542 + i*36, b = 650*s.zahl/max; text(ctx, s.titel, 42, y, {px: 15, farbe: s.farbe}); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(156, y - 11, 650, 22); ctx.fillStyle = s.farbe; ctx.beginPath(); ctx.roundRect(156, y - 11, Math.max(2, b), 22, [0, 4, 4, 0]); ctx.fill(); text(ctx, String(s.zahl), 822, y + 1, {px: 19}); });
  };
})();

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), regler = $('zahl3'), N0 = 20, TE = 40;
  const PLATZ = [[0, 0, 0.27, 0.2], [-0.5, -0.36, 0.27, -0.6], [0.5, 0.36, 0.27, 1], [0.46, -0.46, 0.27, 0.5]];
  const FARBE = ['#9fb4cb', '#ffb35c', '#a9cf62', '#7cc4f5', '#dcb4f7'];
  let l, t = 0, n = 2, daten = [], alte = {}, fertig = false;
  const umgesetzt = () => l.enz.reduce((s, e) => s + (e.zahl || 0), 0);
  function neu(){
    if (fertig || t > 8) alte[n] = daten;
    n = +regler.value; t = 0; fertig = false; daten = [[0, 0]]; delete alte[n];
    l = new Lupe(248, 306, 224, PLATZ.slice(0, n), 8); l.bleibt = true; l.soll = N0; l.rate = 0;
    $('zahlWert3').textContent = n; $('ut3').textContent = n ? `${N0} Moleküle Wasserstoffperoxid und ${n === 1 ? 'ein Enzymmolekül' : n + ' Enzymmoleküle'}. Achte darauf, ob die Zahl der Enzyme abnimmt.` : 'Ohne Enzym passiert in dieser Zeit praktisch nichts.';
  }
  regler.addEventListener('input', neu); $('neu3').addEventListener('click', neu); neu();
  return dt => {
    const u = umgesetzt(), arbeit = l.mol.filter(m => m.ziel && !m.weg).length;
    if (!fertig && t < TE){ t += dt; if (daten.at(-1)[1] !== u || t - daten.at(-1)[0] > 0.5) daten.push([t, u]);
      if (u >= N0 || t >= TE){ fertig = true; if (n) $('ut3').textContent = u >= N0 ? `Nach ${Math.round(t)} s ist alles umgesetzt. ${n === 1 ? 'Das Enzymmolekül ist' : 'Alle ' + n + ' Enzymmoleküle sind'} unverändert vorhanden.` : 'Die Zeit ist um. Das Enzym arbeitet unverändert weiter.'; } }
    l.soll = Math.max(0, N0 - u - arbeit); l.rate = n*2*(N0 - u)/(N0 - u + 8); l.schritt(dt);
    hintergrund(ctx); l.zeichnen(ctx); legende(ctx, 146, 578);
    Szene.schild(ctx, 14, 14, 'Enzym: ' + n, '#c4e486'); Szene.schild(ctx, 14, 42, 'Substrat: ' + (N0 - u), '#ffd7ae'); Szene.schild(ctx, 482, 14, 'Wasser: ' + u, '#cfe6ff', true); Szene.schild(ctx, 482, 42, 'Sauerstoff: ' + Math.floor(u/2), '#ffb3a8', true);
    const {X, Y} = diagramm(ctx, {x: 578, y: 66, w: 350, h: 440, x0: 0, x1: TE, ymax: 25, dy: 5, xt: [0, 10, 20, 30, 40], xn: 'Zeit in s', yn: 'umgesetzte H₂O₂-Moleküle'});
    linie(ctx, [[X(0), Y(N0)], [X(TE), Y(N0)]], 'rgba(255,255,255,0.5)', 1.2, [5, 5]); text(ctx, 'alles umgesetzt', X(TE) - 2, Y(N0) - 14, {aus: 'right', px: 13});
    for (const k in alte) linie(ctx, stufen(alte[k]), FARBE[k], 2, [6, 4]);
    linie(ctx, stufen([...daten, [t, u]]), FARBE[n], 4);
    function stufen(d){ return d.map(([a, b]) => [X(a), Y(b)]); }
    [0, 1, 2, 3, 4].filter(k => k === n || alte[k]).forEach((k, i) => { const y = Y(8.2) + i*22; linie(ctx, [[X(23), y], [X(27), y]], FARBE[k], k === n ? 4 : 2, k === n ? null : [6, 4]); text(ctx, k === 1 ? '1 Enzym' : k + ' Enzyme', X(28), y + 1, {px: 13}); });
  };
})();

/* ====================================================================== Teil 4: Katalase und Braunstein im Reagenzglas
   0 bis 60 s: Reaktion, ab 60 s frische Kartoffel in Glas B, ab 80 s frische Wasserstoffperoxid-Lösung in Glas B */
const teil4 = (() => {
  const P = [198, 224, 246, 0.32], lup = new Lupe(790, 280, 150, [[-0.36, 0.34, 0.3, -0.3], [0.4, -0.12, 0.3, 0.5]], 7);
  const stueck = (x0, y0, w, f, dreh) => (ctx, x, y) => { ctx.save(); ctx.translate(x + x0, y + y0); ctx.rotate(dreh); const g = ctx.createLinearGradient(-w, -w, w, w); g.addColorStop(0, f[0]); g.addColorStop(1, f[1]); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-w/2, -w/2, w, w, 4); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,20,0.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); };
  const roh = stueck(-3, -20, 24, ['#fdf3c4', '#d9bb62'], 0.3), neu = stueck(4, -46, 22, ['#fff8d6', '#e4c872'], -0.4), gek = stueck(1, -19, 24, ['#f3ecd2', '#cbbd91'], -0.2);
  const pulver = (ctx, x, y) => { const w = wuerfel(3); for (let i = 0; i < 90; i++){ ctx.fillStyle = i % 3 ? '#2a2422' : '#4a403b'; ctx.beginPath(); ctx.arc(x + (w() - 0.5)*40, y - 4 - w()*12, 2 + w()*1.6, 0, 7); ctx.fill(); } };
  const st = t => t < 1 ? 0 : t < 60 ? Math.exp(-t/16) : t < 81 ? 0 : 0.95*Math.exp(-(t - 81)/16);                       // Gasentwicklung in Glas B
  const schaum = t => t < 60 ? 74*glatt(t/16)*(t > 34 ? lerp(1, 0.35, glatt((t - 34)/26)) : 1) : t < 81 ? lerp(26, 12, (t - 60)/21) : lerp(12, 78, glatt((t - 81)/14));
  const G = [
    {name: 'A', inhalt: ['H₂O₂', 'ohne Zusatz'], bild: () => ({farbe: P})},
    {name: 'B', inhalt: ['H₂O₂', 'rohe Kartoffel'], bild: t => ({farbe: P, truebe: 0.12, rate: st(t)*2.4, schaum: schaum(t), fuell: t > 81 ? 112 : 92, koerper: (c, x, y) => { roh(c, x, y); if (t > 60) neu(c, x, y - 120*(1 - glatt((t - 60)/1.6))); }})},
    {name: 'C', inhalt: ['H₂O₂', 'gekochte Kartoffel'], bild: () => ({farbe: P, truebe: 0.06, koerper: gek})},
    {name: 'D', inhalt: ['H₂O₂', 'Braunstein'], bild: t => ({farbe: P, rate: t < 1 ? 0 : 1.7*Math.exp(-t/26), schaum: 10*glatt(t/6)*(1 - 0.7*glatt((t - 40)/30)), koerper: pulver})}];
  return versuch({nr: 4, ende: 100, tempo: 7, einheit: t => t < 60 ? Math.round(t) + ' s' : t < 80 ? 'Zusatz 1' : 'Zusatz 2', stufen: [[1, 'In jedem Glas sind 3 ml Wasserstoffperoxid-Lösung (3 %). Die Zusätze werden gleichzeitig hineingegeben.'], [25, 'In Glas B entsteht sofort Schaum. In Glas D steigen viele Bläschen auf. In A und C ist nichts zu sehen.'], [60, 'Die Gasentwicklung lässt nach und hört schließlich auf.'], [80, 'Zusatz 1: Ein frisches Stück Kartoffel wird in Glas B gegeben. Es geschieht fast nichts.'], [99.9, 'Zusatz 2: Frische Wasserstoffperoxid-Lösung wird in Glas B gegeben. Es schäumt wieder.'], [100, 'Das Substrat war verbraucht, das Enzym nicht. Mit neuem Substrat läuft die Reaktion sofort weiter.']], zeichnen(ctx, t, dt){
    gestell(ctx, {x: 34, y: 400, w: 560}, G, t, dt);
    lup.soll = Math.round(14*(t < 60 ? Math.exp(-t/20) : t < 81 ? 0 : Math.exp(-(t - 81)/22))); lup.rate = t < 0.5 ? 0 : 5*st(t); lup.schritt(dt); lup.zeichnen(ctx, 34 + 140*1.5, 374); legende(ctx, 690, 462);
    Szene.schild(ctx, 640, 100, 'Glas B: Katalase aus der Kartoffel', '#ffd7ae');
  }});
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4});
}
