/* Stammbaumanalyse
   Teil 1  vier Erbgänge: von den Chromosomen der Eltern zu den Kindern
   Teil 2  Faustregeln und Ausschlussregeln Schritt für Schritt
   Teil 3  Stammbäume auswerten; Ausschlüsse und Genotypen werden berechnet */
{
const F_JA = '#f0883e', F_NEIN = '#f4f7fa';
const ERB = {ad: 'autosomal-dominant', ar: 'autosomal-rezessiv', xd: 'X-chromosomal-dominant', xr: 'X-chromosomal-rezessiv'};
const istX = e => e[0] === 'x', istDom = e => e[1] === 'd';

/* ---------- Symbole ---------- */
function person(ctx, g, x, y, r, an, o = {}){                         // g: m Quadrat, w Kreis, ? Raute
  const pfad = () => { ctx.beginPath(); if (g === 'w') ctx.arc(x, y, r, 0, 7); else if (g === 'm') ctx.roundRect(x - r*0.92, y - r*0.92, 1.84*r, 1.84*r, 3); else { ctx.moveTo(x, y - r*1.15); ctx.lineTo(x + r*1.15, y); ctx.lineTo(x, y + r*1.15); ctx.lineTo(x - r*1.15, y); ctx.closePath(); } };
  if (o.ring){ ctx.save(); ctx.strokeStyle = o.ring; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.arc(x, y, r*1.55, 0, 7); ctx.stroke(); ctx.restore(); }
  pfad(); ctx.fillStyle = an === null ? '#5c6f84' : an ? F_JA : F_NEIN; ctx.fill(); ctx.strokeStyle = '#0b1d31'; ctx.lineWidth = 2; ctx.stroke(); pfad(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (o.text) text(ctx, o.text, x, y + 1, {aus: 'center', px: o.px || r*0.75, farbe: '#14202e'});
}
/* Genotyp als Text; bei X-chromosomalen Genen stehen die Allele hochgestellt */
function genotyp(ctx, g, x, y, o = {}){
  const px = o.px || 18, teile = []; if (typeof g === 'string') teile.push([g, 0]); else g.forEach(a => { if (a === 'Y') teile.push(['Y', 0]); else teile.push(['X', 0], [a, 1]); });
  const br = ([t, h]) => { ctx.font = `600 ${h ? px*0.72 : px}px ${SCHRIFT}`; return ctx.measureText(t).width + (h ? 2 : 0.5); }, b = teile.reduce((s, t) => s + br(t), 0); let u = x - b/2;
  for (const t of teile){ const w = br(t); text(ctx, t[0], u, y - (t[1] ? px*0.36 : 0), {px: t[1] ? px*0.72 : px, farbe: o.farbe}); u += w; }
}
const anzeige = (e, a, b) => istX(e) ? (a === 'Y' ? [b, a] : [a, b]) : [a, b].sort((p, q) => (p === 'a') - (q === 'a')).join('');
/* Chromosom mit Allel-Schild. al: 'A', 'a' oder 'Y' */
function chrom(ctx, e, al, pal, x, y, m, o = {}){
  const nr = al === 'Y' ? 'Y' : istX(e) ? 'X' : '7', C = CHR[nr], my = y + (C.cen - C.len/2)*m; chromosom(ctx, ganz(nr, pal), x, my, {m, w: o.w || 17, eins: true, alpha: o.alpha});
  if (al !== 'Y'){ ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; const wirkt = istDom(e) ? al === 'A' : al === 'a'; kugel(ctx, x, y + C.len*m*0.24, o.r || 12, wirkt ? ['#ffe0bf', F_JA, '#9c4a12'] : ['#ffffff', '#dfe7ef', '#93a4b5']); text(ctx, al, x, y + C.len*m*0.24 + 1, {aus: 'center', px: (o.r || 12)*1.3, farbe: '#14202e'}); ctx.restore(); }
}

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), TE = 10; let e = 'ad';
  const FAM = {   // Vater, Mutter
    ad: [['A', 'a'], ['a', 'a'], 'Ein Elternteil ist betroffen und mischerbig.', 'Jedes Kind hat eine Wahrscheinlichkeit von 50 %, betroffen zu sein. Töchter und Söhne sind gleich häufig betroffen.', 'Huntington-Krankheit'],
    ar: [['A', 'a'], ['A', 'a'], 'Beide Eltern sind gesund, aber Überträger.', 'Jedes Kind hat eine Wahrscheinlichkeit von 25 %, betroffen zu sein. Das Merkmal kann Generationen überspringen.', 'Mukoviszidose'],
    xr: [['A', 'Y'], ['A', 'a'], 'Der Vater ist gesund, die Mutter ist Überträgerin (Konduktorin).', 'Töchter sind nicht betroffen, Söhne mit einer Wahrscheinlichkeit von 50 %. Söhne haben nur ein X-Chromosom.', 'Rot-Grün-Sehschwäche'],
    xd: [['A', 'Y'], ['a', 'a'], 'Der Vater ist betroffen, die Mutter nicht.', 'Alle Töchter sind betroffen, denn sie erhalten das X-Chromosom des Vaters. Die Söhne erhalten sein Y-Chromosom.', 'erbliche Form der Rachitis (Phosphatdiabetes)']
  };
  const TITEL = ['Eltern', 'Keimzellen', 'Befruchtung', 'Merkmal bei den Kindern'];
  const st = t => t < 1.2 ? 0 : t < 4.4 ? 1 : t < 7.4 ? 2 : 3;
  const TEXTE = () => [FAM[e][2], 'Jede Keimzelle erhält nur eines der beiden homologen Chromosomen.', 'Bei der Befruchtung sind vier Kombinationen möglich, alle sind gleich wahrscheinlich.', FAM[e][3]];
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: TE, tempo: 1.1, beiWert: t => { $('ut1').textContent = TEXTE()[st(t)]; $('wegWert1').textContent = 'Schritt ' + (st(t) + 1); }});
  auswahl('erb', 'ad', v => { e = v; a.start(); }); a.setzen(0);
  const krank = (e, x, y) => istDom(e) ? x === 'A' || y === 'A' : !(x === 'A' || y === 'A');
  return dt => {
    a.schritt(dt); const t = a.t, [V, M] = FAM[e], X = istX(e); hintergrund(ctx);
    const vx = [118, 166], mx = [446, 494], py = 96, m = 0.62;
    kasten(ctx, 14, 14, 592, 168); text(ctx, 'Vater', 40, 38, {px: 15}); text(ctx, 'Mutter', 368, 38, {px: 15});
    person(ctx, 'm', 62, 96, 26, krank(e, ...V)); person(ctx, 'w', 390, 96, 26, krank(e, ...M)); genotyp(ctx, anzeige(e, ...V), 62, 146, {px: 20}); genotyp(ctx, anzeige(e, ...M), 390, 146, {px: 20});
    V.forEach((al, i) => chrom(ctx, e, al, 'vater', vx[i], py, m)); M.forEach((al, i) => chrom(ctx, e, al, 'mutter', mx[i], py, m));
    text(ctx, 'mögliche Kinder', 16, 206, {px: 15.5, farbe: '#ffd7ae'});
    const erg = phase(t, 7.4, 8.4);
    for (let k = 0; k < 4; k++){
      const x0 = 14 + (k % 2)*300, y0 = 222 + (k >> 1)*194, vi = k % 2, mi = k >> 1, sex = X ? (V[vi] === 'Y' ? 'm' : 'w') : '?', an = krank(e, V[vi], M[mi]);
      kasten(ctx, x0, y0, 292, 186, 'rgba(8,20,35,0.5)', erg > 0.9 && an ? F_JA : null);
      const f1 = phase(t, 1.4 + k*0.25, 4 + k*0.25), f2 = phase(t, 4.6, 6.6 + k*0.1), cy = y0 + 94;
      if (f1 > 0){ const zx = x0 + 52, zx2 = x0 + 122; for (const [von, ziel, al, pal] of [[vx[vi], zx, V[vi], 'vater'], [mx[mi], zx2, M[mi], 'mutter']]){ const nah = lerp(ziel, x0 + 87 + (pal === 'vater' ? -18 : 18), f2); if (f1 > 0.95){ ctx.strokeStyle = `rgba(200,226,248,${0.65*(1 - f2)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(nah, cy, 31, 74, 0, 0, 7); ctx.stroke(); } chrom(ctx, e, al, pal, lerp(von, nah, f1), lerp(py, cy, f1), m); } if (f2 > 0){ ctx.strokeStyle = `rgba(200,226,248,${0.8*f2})`; ctx.lineWidth = 3; ctx.fillStyle = `rgba(150,190,225,${0.12*f2})`; ctx.beginPath(); ctx.arc(x0 + 87, cy, 78, 0, 7); ctx.fill(); ctx.stroke(); } }
      if (f2 > 0.8) genotyp(ctx, anzeige(e, V[vi], M[mi]), x0 + 224, y0 + 40, {px: 22}); if (t > 7.2){ ctx.save(); ctx.globalAlpha = erg; person(ctx, sex, x0 + 224, y0 + 94, 26, an); text(ctx, an ? 'betroffen' : istDom(e) || !(V[vi] === 'a' || M[mi] === 'a') ? 'nicht betroffen' : 'Überträger' + (X ? 'in' : ''), x0 + 224, y0 + 148, {aus: 'center', px: 15}); ctx.restore(); }
    }
    schritte(ctx, 624, 34, 322, TITEL, st(t));
    kasten(ctx, 624, 162, 322, 142); text(ctx, 'Zeichen', 640, 184, {px: 15, farbe: '#ffd7ae'}); person(ctx, 'm', 656, 214, 13, false); text(ctx, 'Mann', 680, 215, {px: 14.5}); person(ctx, 'w', 746, 214, 13, false); text(ctx, 'Frau', 768, 215, {px: 14.5}); person(ctx, '?', 830, 214, 12, false); text(ctx, 'beides', 852, 215, {px: 14.5}); person(ctx, 'm', 656, 248, 13, true); person(ctx, 'w', 688, 248, 13, true); text(ctx, 'betroffen', 712, 249, {px: 14.5}); kugel(ctx, 656, 282, 11, ['#ffe0bf', F_JA, '#9c4a12']); text(ctx, 'Allel, das das Merkmal hervorruft', 678, 283, {px: 14.5});
    kasten(ctx, 624, 318, 322, 288); let y = umbruch(ctx, ERB[e], 640, 344, 290, {px: 18, farbe: '#ffd7ae'}); y = umbruch(ctx, 'Beispiel: ' + FAM[e][4], 640, y + 6, 290, {px: 14.5}); y = umbruch(ctx, istDom(e) ? 'Dominant: Schon ein Allel A führt zum Merkmal.' : X ? 'Rezessiv: Frauen sind nur mit zwei Allelen a betroffen, Männer schon mit einem.' : 'Rezessiv: Nur zwei Allele a führen zum Merkmal.', 640, y + 10, 290, {px: 15, fett: false}); if (t > 7.4) umbruch(ctx, FAM[e][3], 640, y + 10, 290, {px: 15});
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'); let r = 'r1', uhr = 0;
  /* v, m, k: betroffen? s: Schritte {t: Titel, u: Text, e: Erbgang für die Chromosomen, g: Genotypen von Vater, Mutter und Kind, von: wer vererbt gerade, falsch: Person im Widerspruch} */
  const REGEL = {
    r1: {v: 0, m: 0, k: 1, g: 'w', satz: 'Gesunde Eltern, betroffene Tochter: autosomal-rezessiv', s: [
      {t: 'Familie ansehen', u: 'Beide Eltern sind nicht betroffen, ihre Tochter ist betroffen.'},
      {t: 'Annahme: dominant', u: 'Bei einem dominanten Erbgang hätte die Tochter mindestens ein Allel A. Es müsste von einem Elternteil stammen.', e: 'ad', g: [['a', 'a'], ['a', 'a'], ['A', 'a']], falsch: 'k'},
      {t: 'Widerspruch', u: 'Wer das Allel A trägt, ist selbst betroffen. Kein Elternteil ist betroffen, also ist der Erbgang rezessiv.', e: 'ad', g: [['a', 'a'], ['a', 'a'], ['A', 'a']], falsch: 'k', nein: 'dominant ausgeschlossen'},
      {t: 'Annahme: X-rezessiv', u: 'Die Tochter hätte zwei Allele a. Eines davon läge auf dem X-Chromosom, das sie vom Vater erhält.', e: 'xr', g: [['a', 'Y'], ['A', 'a'], ['a', 'a']], von: 'v', falsch: 'v'},
      {t: 'Widerspruch', u: 'Der Vater hat nur ein X-Chromosom. Mit dem Allel a wäre er betroffen, das ist er nicht. X-chromosomal-rezessiv ist ausgeschlossen.', e: 'xr', g: [['a', 'Y'], ['A', 'a'], ['a', 'a']], falsch: 'v', nein: 'X-rezessiv ausgeschlossen'},
      {t: 'Ergebnis', u: 'Der Erbgang ist autosomal-rezessiv. Beide Eltern sind Überträger mit dem Genotyp Aa.', e: 'ar', g: [['A', 'a'], ['A', 'a'], ['a', 'a']], ja: 'autosomal-rezessiv'}]},
    r2: {v: 1, m: 1, k: 0, g: 'w', satz: 'Betroffene Eltern, gesunde Tochter: autosomal-dominant', s: [
      {t: 'Familie ansehen', u: 'Beide Eltern sind betroffen, ihre Tochter ist nicht betroffen.'},
      {t: 'Annahme: rezessiv', u: 'Bei einem rezessiven Erbgang hätten beide Eltern nur Allele a. Sie könnten kein Allel A weitergeben.', e: 'ar', g: [['a', 'a'], ['a', 'a'], ['a', 'a']], falsch: 'k'},
      {t: 'Widerspruch', u: 'Die Tochter müsste dann auch betroffen sein. Sie ist es nicht, also ist der Erbgang dominant.', e: 'ar', g: [['a', 'a'], ['a', 'a'], ['a', 'a']], falsch: 'k', nein: 'rezessiv ausgeschlossen'},
      {t: 'Annahme: X-dominant', u: 'Der betroffene Vater hätte das Allel A auf seinem einzigen X-Chromosom. Dieses gibt er an jede Tochter weiter.', e: 'xd', g: [['A', 'Y'], ['A', 'a'], ['A', 'a']], von: 'v', falsch: 'k'},
      {t: 'Widerspruch', u: 'Die Tochter müsste betroffen sein. Sie ist es nicht. X-chromosomal-dominant ist ausgeschlossen.', e: 'xd', g: [['A', 'Y'], ['A', 'a'], ['A', 'a']], falsch: 'k', nein: 'X-dominant ausgeschlossen'},
      {t: 'Ergebnis', u: 'Der Erbgang ist autosomal-dominant. Beide Eltern haben den Genotyp Aa, die Tochter aa.', e: 'ad', g: [['A', 'a'], ['A', 'a'], ['a', 'a']], ja: 'autosomal-dominant'}]},
    r3: {v: 0, m: 1, k: 0, g: 'm', satz: 'Kranke Mutter, gesunder Sohn: nicht X-chromosomal-rezessiv', s: [
      {t: 'Familie ansehen', u: 'Die Mutter ist betroffen, ihr Sohn ist nicht betroffen.'},
      {t: 'Annahme: X-rezessiv', u: 'Eine betroffene Frau hat bei diesem Erbgang auf beiden X-Chromosomen das Allel a.', e: 'xr', g: [['A', 'Y'], ['a', 'a'], null]},
      {t: 'Vererbung an den Sohn', u: 'Ein Sohn erhält sein X-Chromosom immer von der Mutter, vom Vater erhält er das Y-Chromosom. Er hätte sicher das Allel a.', e: 'xr', g: [['A', 'Y'], ['a', 'a'], ['Y', 'a']], von: 'm'},
      {t: 'Widerspruch', u: 'Mit dem Allel a auf seinem einzigen X-Chromosom müsste der Sohn betroffen sein. Er ist es nicht.', e: 'xr', g: [['A', 'Y'], ['a', 'a'], ['Y', 'a']], falsch: 'k', nein: 'X-rezessiv ausgeschlossen'},
      {t: 'Ergebnis', u: 'X-chromosomal-rezessiv ist ausgeschlossen. Die drei anderen Erbgänge bleiben möglich und müssen weiter geprüft werden.', ja: 'nicht X-rezessiv'}]},
    r4: {v: 1, m: 0, k: 0, g: 'w', satz: 'Kranker Vater, gesunde Tochter: nicht X-chromosomal-dominant', s: [
      {t: 'Familie ansehen', u: 'Der Vater ist betroffen, seine Tochter ist nicht betroffen.'},
      {t: 'Annahme: X-dominant', u: 'Der betroffene Vater hat bei diesem Erbgang das Allel A auf seinem einzigen X-Chromosom.', e: 'xd', g: [['A', 'Y'], ['a', 'a'], null]},
      {t: 'Vererbung an die Tochter', u: 'Jede Tochter erhält das X-Chromosom des Vaters. Sie hätte sicher das Allel A.', e: 'xd', g: [['A', 'Y'], ['a', 'a'], ['A', 'a']], von: 'v'},
      {t: 'Widerspruch', u: 'Schon ein Allel A führt zum Merkmal. Die Tochter müsste betroffen sein. Sie ist es nicht.', e: 'xd', g: [['A', 'Y'], ['a', 'a'], ['A', 'a']], falsch: 'k', nein: 'X-dominant ausgeschlossen'},
      {t: 'Ergebnis', u: 'X-chromosomal-dominant ist ausgeschlossen. Die drei anderen Erbgänge bleiben möglich und müssen weiter geprüft werden.', ja: 'nicht X-dominant'}]}
  };
  const st = t => Math.min(REGEL[r].s.length - 1, Math.floor(t/10*REGEL[r].s.length));
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: 10, tempo: 0.42, beiWert: t => { $('ut2').textContent = REGEL[r].s[st(t)].u; $('wegWert2').textContent = 'Schritt ' + (st(t) + 1); }});
  auswahl('regel', 'r1', v => { r = v; a.start(); }); a.setzen(0);
  return dt => {
    a.schritt(dt); uhr += dt; const R = REGEL[r], i = st(a.t), S = R.s[i], u = a.t/10*R.s.length - i, vor = R.s[i - 1], da = (vor?.g && vor.e === S.e) || a.t >= 10 ? 1 : glatt(u*3); hintergrund(ctx);
    const P = {v: [168, 160, 'm', R.v], m: [448, 160, 'w', R.m], k: [308, 446, R.g, R.k]};
    linie(ctx, [[168, 160], [448, 160]], '#dfe8f2', 3); linie(ctx, [[308, 160], [308, 446]], '#dfe8f2', 3);
    text(ctx, 'Vater', 168, 82, {aus: 'center', px: 16}); text(ctx, 'Mutter', 448, 82, {aus: 'center', px: 16}); text(ctx, R.g === 'w' ? 'Tochter' : 'Sohn', 308, 522, {aus: 'center', px: 16});
    const puls = 0.5 + 0.5*Math.sin(uhr*5);
    for (const k of ['v', 'm', 'k']) person(ctx, P[k][2], P[k][0], P[k][1], 38, !!P[k][3], {ring: S.falsch === k ? `rgba(255,120,100,${0.55 + 0.45*puls})` : null});
    if (S.g){ const L = {v: [62, 160], m: [554, 160], k: [470, 446]}, m = 0.5, o = {w: 15, r: 11};
      ['v', 'm', 'k'].forEach((k, j) => { const g = S.g[j]; if (!g) return; const [x, y] = L[k], kind = k === 'k'; g.forEach((al, q) => { const pal = k === 'v' ? 'vater' : k === 'm' ? 'mutter' : q ? 'mutter' : 'vater'; let zx = x + (q ? 19 : -19), zy = y, alpha = da;
          if (kind && S.von){ const vonV = q === 0, dran = S.von === (vonV ? 'v' : 'm'), Q = L[vonV ? 'v' : 'm'], f = glatt(u*1.9 - 0.25); if (dran){ zx = lerp(Q[0] + (vonV ? -19 : 19), zx, f); zy = lerp(Q[1], zy, f); alpha = 1; } else alpha = glatt(u*3 - 1.4); if (i === R.s.length - 1) alpha = 1; }
          chrom(ctx, S.e, al, pal, zx, zy, m, {...o, alpha}); });
        ctx.save(); ctx.globalAlpha = da; genotyp(ctx, anzeige(S.e, ...g), x, y + 66, {px: 20}); ctx.restore(); }); }
    if (S.nein){ kasten(ctx, 30, 556, 556, 44, 'rgba(184,55,43,0.95)'); text(ctx, S.nein, 308, 579, {aus: 'center', px: 19, farbe: '#fff'}); }
    if (S.ja){ kasten(ctx, 30, 556, 556, 44, 'rgba(63,143,58,0.95)'); text(ctx, S.ja, 308, 579, {aus: 'center', px: 19, farbe: '#fff'}); }
    schritte(ctx, 624, 34, 322, R.s.map(s => s.t), i);
    kasten(ctx, 624, 256, 322, 208); umbruch(ctx, S.u, 640, 284, 290, {px: 16.5});
    kasten(ctx, 624, 478, 322, 128); text(ctx, 'Merksatz', 640, 502, {px: 15, farbe: '#ffd7ae'}); umbruch(ctx, i === R.s.length - 1 ? R.satz : '?', 640, 532, 290, {px: 16.5});
  };
})();

/* ====================================================================== Teil 3 */
/* Familie: 3 Generationen, 12 Personen. eltern = [Vater, Mutter] */
const FAMILIE = [
  {id: 1, g: 'm', x: 330, y: 92}, {id: 2, g: 'w', x: 470, y: 92},
  {id: 3, g: 'm', x: 116, y: 266}, {id: 4, g: 'w', x: 236, y: 266, eltern: [1, 2]}, {id: 5, g: 'm', x: 400, y: 266, eltern: [1, 2]}, {id: 6, g: 'w', x: 564, y: 266, eltern: [1, 2]}, {id: 7, g: 'm', x: 684, y: 266},
  {id: 8, g: 'm', x: 76, y: 446, eltern: [3, 4]}, {id: 9, g: 'w', x: 176, y: 446, eltern: [3, 4]}, {id: 10, g: 'm', x: 276, y: 446, eltern: [3, 4]}, {id: 11, g: 'w', x: 574, y: 446, eltern: [7, 6]}, {id: 12, g: 'm', x: 674, y: 446, eltern: [7, 6]}
];
/* Genotypen, die zu Geschlecht und Merkmal passen */
function moeglich(e, g, krank){
  const alle = istX(e) && g === 'm' ? [['A', 'Y'], ['a', 'Y']] : [['A', 'A'], ['A', 'a'], ['a', 'a']];
  return alle.filter(x => (istDom(e) ? x.includes('A') : !x.includes('A')) === krank);
}
function erbt(e, kind, g, v, m){                                       // kann das Kind diesen Genotyp von diesen Eltern haben?
  if (istX(e) && g === 'm') return m.includes(kind[0]);
  const vv = istX(e) ? [v[0]] : v; return (vv.includes(kind[0]) && m.includes(kind[1])) || (vv.includes(kind[1]) && m.includes(kind[0]));
}
/* alle widerspruchsfreien Belegungen; liefert je Person die möglichen Genotypen oder null */
function loesen(e, krank){
  const wahl = {}, erg = Object.fromEntries(FAMILIE.map(p => [p.id, new Map()])); let n = 0;
  const reihe = [1, 2, 3, 7, 4, 5, 6, 8, 9, 10, 11, 12].map(i => FAMILIE[i - 1]);
  (function weiter(i){ if (i === reihe.length){ n++; for (const id in wahl) erg[id].set(wahl[id].join(''), wahl[id]); return; }
    const p = reihe[i]; for (const g of moeglich(e, p.g, krank.has(p.id))){ if (p.eltern && !erbt(e, g, p.g, wahl[p.eltern[0]], wahl[p.eltern[1]])) continue; wahl[p.id] = g; weiter(i + 1); } delete wahl[p.id]; })(0);
  return n ? erg : null;
}
/* Eltern und Kind, die einen Erbgang für sich allein ausschließen, mit Begründung */
function beweis(e, krank){
  for (const k of FAMILIE){ if (!k.eltern) continue; const [v, m] = k.eltern.map(i => FAMILIE[i - 1]);
    if (moeglich(e, 'm', krank.has(v.id)).some(a => moeglich(e, 'w', krank.has(m.id)).some(b => moeglich(e, k.g, krank.has(k.id)).some(c => erbt(e, c, k.g, a, b))))) continue;
    const V = krank.has(v.id), M = krank.has(m.id), K = krank.has(k.id), kind = k.g === 'w' ? 'Tochter' : 'Sohn', wer = [v.id, m.id, k.id];
    if (istDom(e) && !V && !M && K) return {wer, satz: `${v.id} und ${m.id} sind nicht betroffen, Kind ${k.id} schon. Bei einem dominanten Erbgang müsste ein Elternteil betroffen sein.`};
    if (!istDom(e) && V && M && !K) return {wer, satz: `${v.id} und ${m.id} sind betroffen, Kind ${k.id} nicht. Bei einem rezessiven Erbgang wären alle Kinder betroffen.`};
    if (e === 'xr' && M && k.g === 'm') return {wer: [m.id, k.id], satz: `Mutter ${m.id} ist betroffen, Sohn ${k.id} nicht. Er erhält sein X-Chromosom aber von ihr.`};
    if (e === 'xr') return {wer: [v.id, k.id], satz: `Tochter ${k.id} ist betroffen, Vater ${v.id} nicht. Sie hätte von ihm ein Allel a erhalten.`};
    if (V && k.g === 'w') return {wer: [v.id, k.id], satz: `Vater ${v.id} ist betroffen, Tochter ${k.id} nicht. Sie erhält aber sein X-Chromosom.`};
    return {wer: [m.id, k.id], satz: `Sohn ${k.id} ist betroffen, Mutter ${m.id} nicht. Er erhält sein X-Chromosom aber von ihr.`};
  }
  return null;
}
const teil3 = (() => {
  const ctx = leinwand('szene3');
  const FALL = {
    1: {k: [5, 9], e: 'ar', satz: 'Der Erbgang ist eindeutig autosomal-rezessiv.'},
    2: {k: [1, 2, 4, 5, 8, 9], e: 'ad', satz: 'Der Erbgang ist eindeutig autosomal-dominant.'},
    3: {k: [1, 8, 10, 12], e: 'xr', satz: 'Beide rezessiven Erbgänge sind möglich. X-chromosomal-rezessiv ist wahrscheinlicher: Nur Männer sind betroffen, und bei autosomal-rezessiv müssten 3 und 7 zufällig beide Überträger sein.'},
    4: {k: [1, 4, 6, 7, 8, 9, 11], e: 'xd', satz: 'Beide dominanten Erbgänge sind möglich. Für X-chromosomal-dominant spricht, dass die betroffenen Väter 1 und 7 das Merkmal an alle Töchter, aber an keinen Sohn weitergeben.'},
    5: {k: [1, 4, 9], e: 'ad', satz: 'Beide autosomalen Erbgänge sind möglich. Autosomal-dominant ist wahrscheinlicher, weil in jeder Generation jemand betroffen ist und sonst 2 und 3 zufällig Überträger sein müssten.'}
  };
  let krank, erb, satz, urteil, geprueft, zeigt = null, name = '';
  const sag = s => { $('ut3').textContent = s; }, knoepfe = [...document.querySelectorAll('[data-hyp]')];
  function male(){ knoepfe.forEach(b => { const an = urteil[b.dataset.hyp]; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); b.textContent = (an ? '✕ ' : '') + ERB[b.dataset.hyp] + (an ? ' ausgeschlossen' : ''); }); $('geno3').disabled = !geprueft; $('geno3').textContent = zeigt === 'g' ? 'Genotypen ausblenden' : 'Genotypen zeigen'; }
  function laden(k, e, s, n){ krank = new Set(k); erb = e; satz = s; name = n; urteil = {ad: false, ar: false, xd: false, xr: false}; geprueft = false; zeigt = null; $('erg3').innerHTML = ''; sag('Suche Eltern und Kinder, die eine Regel aus Teil 2 erfüllen. Tippe unten an, was ausgeschlossen ist.'); male(); }
  function zufaellig(){                                                  // neue Familie auswürfeln, die mindestens zwei Erbgänge ausschließt
    for (let v = 0; v < 4000; v++){ const e = ['ad', 'ar', 'xd', 'xr'][Math.floor(Math.random()*4)], g = {}, selten = istDom(e) ? 0.3 : 0.55, al = () => Math.random() < selten ? (istDom(e) ? 'A' : 'a') : (istDom(e) ? 'a' : 'A');
      const zieh = l => l[Math.floor(Math.random()*l.length)]; for (const i of [1, 2, 3, 7, 4, 5, 6, 8, 9, 10, 11, 12]){ const p = FAMILIE[i - 1], x = istX(e), m = p.g === 'm'; if (!p.eltern) g[i] = x && m ? [al(), 'Y'] : [al(), al()]; else { const [a, b] = p.eltern.map(q => g[q]); g[i] = x ? (m ? [zieh(b), 'Y'] : [a[0], zieh(b)]) : [zieh(a), zieh(b)]; } }
      const k = FAMILIE.filter(p => (istDom(e) ? g[p.id].includes('A') : !g[p.id].includes('A'))).map(p => p.id); if (k.length < 2 || k.length > 8) continue; const offen = Object.keys(ERB).filter(q => loesen(q, new Set(k))); if (offen.length > 2 || Object.keys(ERB).some(q => !offen.includes(q) && !beweis(q, new Set(k)))) continue;
      return laden(k, offen.length === 1 ? offen[0] : e, offen.length === 1 ? `Der Erbgang ist eindeutig ${ERB[offen[0]]}.` : `Möglich bleiben ${offen.map(q => ERB[q]).join(' und ')}. Mit dieser Familie allein lässt sich das nicht entscheiden. Die Genotypen sind für ${ERB[e]} angegeben.`, 'Zufall'); } }
  auswahl('stamm', '1', v => v === 'z' ? zufaellig() : laden(FALL[v].k, FALL[v].e, FALL[v].satz, v));
  knoepfe.forEach(b => b.addEventListener('click', () => { urteil[b.dataset.hyp] = !urteil[b.dataset.hyp]; geprueft = false; zeigt = null; $('erg3').innerHTML = ''; male(); }));
  $('pruefen3').addEventListener('click', () => {
    const falsch = []; for (const e in ERB){ const frei = !!loesen(e, krank); if (frei && urteil[e]){ falsch.push(`${ERB[e]} ist möglich und darf nicht ausgeschlossen werden.`); } if (!frei && !urteil[e]) falsch.push(''); }
    const fehlt = falsch.filter(s => !s).length, box = $('erg3'); box.innerHTML = '';
    if (falsch.length){ sag([...falsch.filter(Boolean), fehlt ? `Es ${fehlt === 1 ? 'lässt sich noch ein weiterer Erbgang' : `lassen sich noch ${fehlt} weitere Erbgänge`} ausschließen.` : ''].join(' ').trim()); return; }
    geprueft = true; sag('Richtig! ' + satz); const l = document.createElement('ul'); for (const e in ERB){ const b = beweis(e, krank); if (!b) continue; const li = document.createElement('li'), s = document.createElement('strong'); s.textContent = ERB[e] + ' ausgeschlossen: '; li.append(s, b.satz); l.append(li); } box.append(l); zeigt = Object.keys(ERB).find(e => beweis(e, krank)) || null; male(); });
  $('geno3').addEventListener('click', () => { zeigt = zeigt === 'g' ? null : 'g'; male(); });
  laden(FALL[1].k, FALL[1].e, FALL[1].satz, '1');
  return () => {
    hintergrund(ctx); const P = i => FAMILIE[i - 1], hell = '#dfe8f2'; kasten(ctx, 14, 14, 736, 592, 'rgba(8,20,35,0.35)');
    text(ctx, name === 'Zufall' ? 'Zufälliger Stammbaum' : `Stammbaum ${name}`, 32, 40, {px: 19, farbe: '#ffd7ae'});
    for (const [v, m, y, ...k] of [[1, 2, 186, 4, 5, 6], [3, 4, 364, 8, 9, 10], [6, 7, 364, 11, 12]]){ const A = P(v), B = P(m), mx = (A.x + B.x)/2; linie(ctx, [[A.x, A.y], [B.x, B.y]], hell, 2.5); linie(ctx, [[mx, A.y], [mx, y]], hell, 2.5); const xs = [mx, ...k.map(i => P(i).x)]; linie(ctx, [[Math.min(...xs), y], [Math.max(...xs), y]], hell, 2.5); k.forEach(i => linie(ctx, [[P(i).x, y], [P(i).x, P(i).y]], hell, 2.5)); }
    const G = zeigt === 'g' ? loesen(erb, krank) : null, ring = new Set(geprueft && zeigt !== 'g' ? Object.keys(ERB).flatMap(e => beweis(e, krank)?.wer || []) : []);
    ['I', 'II', 'III'].forEach((s, i) => text(ctx, s, 34, [92, 214, 394][i], {px: 16, farbe: '#9fb2c6'}));
    for (const p of FAMILIE){ person(ctx, p.g, p.x, p.y, 25, krank.has(p.id), {text: String(p.id), px: 17, ring: ring.has(p.id) ? '#ffd54a' : null});
      if (G){ const l = [...G[p.id].values()], x = istX(erb); const a = l.length === 1 ? anzeige(erb, ...l[0]) : null; kasten(ctx, p.x - 47, p.y + 31, 94, 27, 'rgba(8,20,35,0.92)'); if (a) genotyp(ctx, a, p.x, p.y + 46, {px: 17}); else if (x) genotyp(ctx, ['A', '?'], p.x, p.y + 46, {px: 17}); else text(ctx, 'AA / Aa', p.x, p.y + 45, {aus: 'center', px: 15}); } }
    kasten(ctx, 764, 14, 182, 592); text(ctx, 'Zeichen', 780, 40, {px: 17, farbe: '#ffd7ae'}); [['m', false, 'Mann'], ['w', false, 'Frau'], ['m', true, 'betroffen'], ['w', true, 'betroffen']].forEach(([g, k, s], i) => { person(ctx, g, 796, 78 + i*42, 14, k); text(ctx, s, 822, 79 + i*42, {px: 15}); });
    text(ctx, 'noch möglich', 780, 268, {px: 17, farbe: '#ffd7ae'}); Object.entries(ERB).forEach(([e, s], i) => { const y = 300 + i*52, an = urteil[e], [p, q] = [s.slice(0, s.lastIndexOf('-') + 1), s.slice(s.lastIndexOf('-') + 1)]; text(ctx, p, 780, y, {px: 14.5, farbe: an ? 'rgba(200,214,230,0.4)' : '#e6eef7'}); text(ctx, q, 780, y + 19, {px: 14.5, farbe: an ? 'rgba(200,214,230,0.4)' : '#e6eef7'}); if (an) linie(ctx, [[778, y + 20], [928, y - 2]], '#ff7a66', 2.5); });
    if (G){ text(ctx, 'Genotypen für', 780, 534, {px: 14.5, fett: false}); const i = ERB[erb].lastIndexOf('-') + 1; text(ctx, ERB[erb].slice(0, i), 780, 556, {px: 14.5, farbe: '#b9e07a'}); text(ctx, ERB[erb].slice(i), 780, 575, {px: 14.5, farbe: '#b9e07a'}); }
    else if (geprueft) umbruch(ctx, 'Gelb umrandet: Personen, die einen Erbgang ausschließen', 780, 534, 156, {px: 14.5, farbe: '#ffd54a'});
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3});
}
