/* Genom- und Chromosomenmutationen
   Teil 1  sechs Karyogramme vergleichen und die auffällige Stelle finden
   Teil 2  Nondisjunction in Meiose I oder II und die Folgen nach der Befruchtung
   Teil 3  Translokation 14;21 und ihre Weitergabe
   Teil 4  Deletion, Duplikation, Inversion, Translokation */
{
const LANG21 = {nr: '21', von: CHR[21].cen, bis: CHR[21].len}, LANG14 = {nr: '14', von: CHR[14].cen, bis: CHR[14].len};
const t1421 = (p21 = 'giemsa', p14 = 'giemsa') => [{...LANG21, um: true, pal: p21}, {...LANG14, pal: p14}];

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), cv = $('szene1');
  const bau = (sex, f) => { const k = karyotyp(sex); if (f) f(k); return k; };
  const FALL = {
    A: {kar: bau('XY'), ort: null, name: 'unauffällig', formel: '46, XY', satz: 'Alle Chromosomen sind in der üblichen Zahl und Form vorhanden.'},
    B: {kar: bau('XXY'), ort: 'G', name: 'Klinefelter-Syndrom', formel: '47, XXY', art: 'Genommutation', satz: 'Drei statt zwei Gonosomen: zwei X-Chromosomen und ein Y-Chromosom.'},
    C: {kar: bau('XX', k => { k[14] = [ganz('14'), t1421()]; }), ort: '14', name: 'Translokationstrisomie 21', formel: '46, XX, der(14;21)(q10;q10), +21', art: 'Chromosomenmutation', satz: 'An einem Chromosom 14 hängt der lange Arm eines dritten Chromosoms 21. Es sind nur 46 Chromosomen, das Material von Chromosom 21 ist aber dreifach vorhanden.'},
    D: {kar: bau('X'), ort: 'G', name: 'Turner-Syndrom', formel: '45, X', art: 'Genommutation', satz: 'Es ist nur ein Gonosom vorhanden, ein X-Chromosom.'},
    E: {kar: bau('XX', k => { k[5] = [ganz('5'), [{nr: '5', von: 28.9, bis: CHR[5].len, pal: 'giemsa'}]]; }), ort: '5', name: 'Katzenschrei-Syndrom', formel: '46, XX, del(5)(p14)', art: 'Chromosomenmutation', satz: 'Einem Chromosom 5 fehlt das Ende des kurzen Arms. Das ist eine Deletion.'},
    F: {kar: bau('XY', k => { k[21].push(ganz('21')); }), ort: '21', name: 'freie Trisomie 21', formel: '47, XY, +21', art: 'Genommutation', satz: 'Chromosom 21 ist dreifach vorhanden.'}
  };
  let fall = 'A', platz = null, geloest = false; const erledigt = new Set();
  const sag = s => { $('ut1').textContent = s; }, stand = () => { $('stand1').textContent = `Bestimmt: ${erledigt.size} von 6 Karyogrammen`; };
  const loesen = () => { geloest = true; platz = FALL[fall].ort; };
  auswahl('fall', 'A', f => { fall = f; platz = null; geloest = false; frage(); });
  const frage = () => sag('Vergleiche alle Paare. Tippe auf die Stelle, die dir auffällt.');
  cv.style.cursor = 'pointer';
  cv.addEventListener('click', e => { const p = feldBei(stelle(cv, e)); if (!p) return; const F = FALL[fall];
    if (p === F.ort){ loesen(); erledigt.add(fall); stand(); return sag(`Richtig: ${F.satz}`); }
    if (geloest){ platz = p; return; } platz = p;
    if (fall === 'C' && p === '21') return sag('Hier liegen zwei Chromosomen 21, das ist unauffällig. Suche, ob sich ein drittes an einer anderen Stelle verbirgt.');
    sag(p === 'G' ? 'Die Gonosomen sind unauffällig. Vergleiche weiter.' : `Paar ${p} ist unauffällig, beide Chromosomen sind gleich. Vergleiche weiter.`); });
  $('keine1').addEventListener('click', () => { if (fall === 'A'){ loesen(); erledigt.add('A'); stand(); sag('Richtig: Dieses Karyogramm zeigt die übliche Zahl und Form, 46, XY.'); } else sag('Hier gibt es eine Auffälligkeit. Zähle die Chromosomen und vergleiche die beiden Partner jedes Paares.'); });
  $('zeigen1').addEventListener('click', () => { loesen(); sag(FALL[fall].satz); });
  frage(); stand();
  return () => {
    const F = FALL[fall], X = 718; hintergrund(ctx); karte(ctx); platzNamen(ctx, 1, 'X/Y');
    for (const p in F.kar) F.kar[p].forEach((s, i) => { const [x, y] = imPlatz(p, F.kar[p].length, i); chromosom(ctx, s, x, y, {m: KM, w: KW}); });
    if (platz) markieren(ctx, platz, geloest && platz === F.ort ? Szene.ORANGE : '#7d90a6');
    kasten(ctx, X, 14, 228, 592); text(ctx, `Karyogramm ${fall}`, X + 16, 40, {px: 20, farbe: '#ffd7ae'});
    if (platz){ const l = F.kar[platz], gr = platz === 'G' ? 156 : CHR[platz].len, m = Math.min(1.25, 215/gr); l.forEach((s, i) => { chromosom(ctx, s, X + 114 + (i - (l.length - 1)/2)*62, 70 + Math.max(...l.map(q => masse(q).cen))*m, {m, w: 21}); });
      text(ctx, platz === 'G' ? 'Gonosomen' : `Paar ${platz}`, X + 114, 318, {aus: 'center', px: 15}); }
    else umbruch(ctx, 'Tippe auf ein Paar, um es hier vergrößert zu sehen.', X + 16, 150, 196, {px: 15, fett: false});
    if (geloest){ let y = umbruch(ctx, F.name, X + 16, 362, 200, {px: 18, farbe: '#ffd7ae'}); if (F.art) y = umbruch(ctx, F.art, X + 16, y + 4, 200, {px: 15}); y = umbruch(ctx, `Karyotyp: ${F.formel}`, X + 16, y + 8, 200, {px: 15, farbe: '#b9e07a'}); }
    const n = Object.values(F.kar).reduce((a, l) => a + l.length, 0); text(ctx, geloest ? `${n} Chromosomen` : 'Wie viele Chromosomen?', X + 16, 582, {px: 15});
  };
})();

/* ====================================================================== Teil 2 */
function spermium(ctx, x, y, rot, uhr, alpha){
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); const p = []; for (let i = 0; i <= 24; i++) p.push([-14 - i*3.2, Math.sin(uhr*11 - i*0.42)*(1.5 + i*0.32)]);
  ctx.lineCap = 'round'; linie(ctx, p, '#bcd8f5', 3); const g = ctx.createRadialGradient(4, -4, 1, 0, 0, 18); g.addColorStop(0, '#f2f8ff'); g.addColorStop(0.5, '#8bb9e8'); g.addColorStop(1, '#2b5e95'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 17, 11, 0, 0, 7); ctx.fill(); ctx.restore();
}
const teil2 = (() => {
  const ctx = leinwand('szene2'), TE = 12; let fehler = 1, paar = '21', uhr = 0;
  const TITEL = ['Meiose I', 'Meiose II', 'vier Zellen', 'Befruchtung'], st = t => t < 4 ? 0 : t < 7.6 ? 1 : t < 9 ? 2 : 3;
  const name = () => paar === '21' ? 'Chromosomen 21' : 'X-Chromosomen';
  const TEXTE = {
    0: ['Die beiden homologen Chromosomen werden in der Anaphase I getrennt.', 'In der Anaphase II werden die Schwesterchromatiden getrennt.', 'Jede Zelle enthält genau ein Chromosom dieses Paares.', 'Nach der Befruchtung liegt das Chromosom in jeder Zelle zweimal vor.'],
    1: ['Fehler in der Anaphase I: Beide homologen Chromosomen wandern in dieselbe Zelle.', 'Die Meiose II verläuft normal, der Fehler bleibt aber bestehen.', 'Zwei Zellen enthalten zwei Chromosomen, zwei Zellen enthalten keines.', 'Nach der Befruchtung ist das Chromosom dreimal oder nur einmal vorhanden.'],
    2: ['Die Meiose I verläuft normal, die homologen Chromosomen werden getrennt.', 'Fehler in der Anaphase II: In der linken Zelle wandern beide Chromatiden in dieselbe Tochterzelle.', 'Eine Zelle enthält zwei Chromosomen, eine keines, zwei enthalten genau eines.', 'Nur aus den beiden rechten Zellen entsteht eine Zygote mit üblicher Chromosomenzahl.']};
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: TE, tempo: 1.15, beiWert: t => { $('ut2').textContent = TEXTE[fehler][st(t)]; $('wegWert2').textContent = 'Schritt ' + (st(t) + 1); }});
  auswahl('fehler', '1', v => { fehler = +v; a.start(); }); auswahl('paar', '21', v => { paar = v; a.setzen(a.t); }); a.setzen(0);
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t, m = paar === '21' ? 1.7 : 0.72, w = 21; hintergrund(ctx);
    const Z = meiose(ctx, Math.min(t, 8.5), {cx: 306, cy: 310, m, w, fehler, paare: [{nr: [paar, paar], pal: ['mutter', 'orange']}]});
    if (fehler === 1 && t > 1.7 && t < 3.9) Szene.marke(ctx, 306 - 100, 262, 330, 196, 'beide wandern nach links', true, W);
    if (fehler === 2 && t > 6 && t < 7.8) Szene.marke(ctx, 306 - 152, 170, 210, 60, 'beide Chromatiden oben', true, W);
    Z.forEach((z, f) => { const n = z.chr.length, sp = paar === '21' ? '21' : n === 2 ? 'Y' : n === 0 ? 'X' : f % 2 ? 'Y' : 'X', rein = phase(t, 9, 10.4), da = phase(t, 10.3, 11), li = f < 2, C = CHR[sp];
      if (t > 8.9 && da < 1){ ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 614, H); ctx.clip(); spermium(ctx, li ? lerp(z.x - 190, z.x - 60, rein) : lerp(z.x + 190, z.x + 60, rein), z.y + 40, li ? 0 : Math.PI, uhr + f, (1 - da)*phase(t, 8.9, 9.2)); ctx.restore(); }
      if (da > 0) chromosom(ctx, ganz(sp, 'vater'), z.x + (C.cen - C.len/2)*m, z.y + (n ? (n - 1)*22 + 36 : 0), {m, w, rot: -Math.PI/2, eins: true, alpha: da});
      const s = t < 8.6 ? null : da > 0.6 ? (paar === '21' ? ['Monosomie 21', 'zwei Chromosomen 21', 'Trisomie 21'][n] : n === 2 ? 'XXY: Klinefelter' : n === 0 ? 'X: Turner' : sp === 'X' ? 'XX' : 'XY') : ['kein', 'ein', 'zwei'][n] + (paar === '21' ? ' Chromosom 21' : ' X-Chromosom') + (n === 2 ? 'en' : ''); const txt = s && s.replace('zwei Chromosom 21en', 'zwei Chromosomen 21');
      if (txt){ ctx.font = `600 15px ${SCHRIFT}`; const b = ctx.measureText(txt).width + 20; kasten(ctx, z.x - b/2, z.y - 104, b, 28, n === 1 ? 'rgba(8,20,35,0.8)' : 'rgba(240,136,62,0.95)'); text(ctx, txt, z.x, z.y - 89, {aus: 'center', px: 15, farbe: n === 1 ? '#e6eef7' : '#1b1207'}); } });
    kasten(ctx, 624, 14, 322, 96); [['mutter', 'Eizelle: von der Großmutter'], ['orange', 'Eizelle: vom Großvater'], ['vater', 'aus dem Spermium']].forEach(([p, s], i) => { kasten(ctx, 638, 24 + i*27, 20, 20, bandfarbe(p, 3)); text(ctx, s, 668, 35 + i*27, {px: 14.5}); });
    schritte(ctx, 624, 138, 322, TITEL, st(t));
    kasten(ctx, 624, 292, 322, 314); text(ctx, ['Meiose ohne Fehler', 'Nondisjunction in Meiose I', 'Nondisjunction in Meiose II'][fehler], 640, 318, {px: 17, farbe: '#ffd7ae'});
    let y = umbruch(ctx, `Zahl der ${name()} in den vier Zellen:`, 640, 350, 290, {px: 15, fett: false});
    const zahlen = [[1, 1, 1, 1], [2, 2, 0, 0], [2, 0, 1, 1]][fehler], fertig = t >= 7.8; zahlen.forEach((n, i) => { const x = 672 + i*76; ctx.strokeStyle = 'rgba(200,226,248,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y + 30, 27, 0, 7); ctx.fillStyle = fertig && n !== 1 ? 'rgba(240,136,62,0.9)' : 'rgba(150,190,225,0.18)'; ctx.fill(); ctx.stroke(); text(ctx, fertig ? String(n) : '?', x, y + 31, {aus: 'center', px: 24, farbe: fertig && n !== 1 ? '#1b1207' : '#fff'}); });
    umbruch(ctx, paar === '21' ? 'Embryonen mit nur einem Chromosom 21 sind nicht lebensfähig. Mit drei Chromosomen 21 entwickelt sich ein Kind mit Down-Syndrom.' : 'Das zusätzliche oder fehlende Gonosom kann ebenso aus einem Fehler bei der Bildung der Spermien stammen.', 640, y + 88, 290, {px: 14.5, fett: false});
  };
})();

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), TE = 12, v = (nr, von, bis, pal) => [{nr, von, bis, pal}];
  const TITEL = ['zwei normale Chromosomen', 'Bruch am Centromer', 'Verschmelzung', 'Überträger: 45 Chromosomen', 'Keimzellen und Befruchtung'];
  const TEXTE = ['Chromosom 14 und Chromosom 21 sind akrozentrisch. Ihre kurzen Arme enthalten keine unverzichtbaren Gene.', 'Beide Chromosomen brechen nahe am Centromer.', 'Die langen Arme verschmelzen, die kurzen Arme gehen verloren. Das ist eine Robertson-Translokation.', 'Wer ein solches Chromosom trägt, hat 45 Chromosomen, aber fast das gesamte Erbmaterial. Meist fällt das nicht auf.', 'In der Meiose können sechs verschiedene Keimzellen entstehen. Nur drei führen zu lebensfähigen Kindern.'];
  const st = t => t < 1 ? 0 : t < 2.2 ? 1 : t < 4.2 ? 2 : t < 6 ? 3 : 4;
  const G = [[['14'], ['21'], 'unauffällig', '46 Chromosomen', '#4f9a45'], [['t'], [], 'Überträger', '45 Chromosomen', '#4f9a45'], [['t'], ['21'], 'Trisomie 21', '46 Chromosomen', '#f0883e'], [['14'], [], 'Monosomie 21', 'nicht lebensfähig', '#8593a3'], [['t'], ['14'], 'Trisomie 14', 'nicht lebensfähig', '#8593a3'], [[], ['21'], 'Monosomie 14', 'nicht lebensfähig', '#8593a3']];
  const a = ablauf({regler: 'weg3', knopf: 'play3', ende: TE, tempo: 0.95, beiWert: t => { $('ut3').textContent = TEXTE[st(t)]; $('wegWert3').textContent = 'Schritt ' + (st(t) + 1); }}); a.setzen(0);
  return dt => {
    a.schritt(dt); const t = a.t, m = 1.9, w = 24, c14 = CHR[14].cen, c21 = CHR[21].cen; hintergrund(ctx);
    const br = phase(t, 1, 2), zu = phase(t, 2.3, 3.9), x14 = lerp(120, 190, zu), y14 = lerp(74, 106, zu), x21 = lerp(270, 190, zu), y21 = lerp(74, 106, zu);
    if (t < 1){ chromosom(ctx, ganz('14', 'gruen'), 120, 74, {m, w, eins: true}); chromosom(ctx, ganz('21', 'orange'), 270, 74, {m, w, eins: true}); }
    else if (zu < 1){ const weg = 1 - phase(t, 2.6, 3.9);
      chromosom(ctx, v('14', 0, c14, 'gruen'), 120 - br*10 - (1 - weg)*50, 74 - br*9, {m, w, eins: true, alpha: weg, rot: -(1 - weg)*0.8}); chromosom(ctx, v('21', 0, c21, 'orange'), 270 + br*10 + (1 - weg)*50, 74 - br*9, {m, w, eins: true, alpha: weg, rot: (1 - weg)*0.8});
      chromosom(ctx, v('14', c14, CHR[14].len, 'gruen'), x14, y14 + br*2, {m, w, eins: true}); chromosom(ctx, v('21', c21, CHR[21].len, 'orange'), x21 + Math.sin(zu*Math.PI)*24, y21, {m, w, eins: true, rot: Math.PI*zu}); }
    else chromosom(ctx, t1421('orange', 'gruen'), 190, 106, {m, w, eins: true});
    if (t < 1){ text(ctx, 'Chromosom 14', 148, 200, {px: 15}); text(ctx, 'Chromosom 21', 298, 120, {px: 15}); }
    if (t > 4){ text(ctx, 'langer Arm von 21', 216, 74, {px: 14.5, farbe: '#ffd7ae'}); text(ctx, 'langer Arm von 14', 216, 190, {px: 14.5, farbe: '#d2ecab'}); linie(ctx, [[206, 106], [350, 106]], Szene.ORANGE, 1.5, [5, 4]); }
    const zs = phase(t, 4.3, 5.2); if (zs > 0){ ctx.save(); ctx.globalAlpha = zs; ctx.fillStyle = 'rgba(150,190,225,0.16)'; ctx.strokeStyle = 'rgba(200,226,248,0.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(490, 146, 112, 126, 0, 0, 7); ctx.fill(); ctx.stroke(); const k = {m: 1, w: 15, eins: true}; chromosom(ctx, ganz('14', 'gruen'), 430, 116, k); chromosom(ctx, t1421('orange', 'gruen'), 490, 124, k); chromosom(ctx, ganz('21', 'orange'), 550, 126, k); ['14', '14/21', '21'].forEach((s, i) => text(ctx, s, 430 + i*60, 232, {aus: 'center', px: 14.5})); ctx.restore(); }
    schritte(ctx, 624, 34, 322, TITEL, st(t));
    kasten(ctx, 624, 196, 322, 92); [['gruen', 'Chromosom 14, Überträger'], ['orange', 'Chromosom 21, Überträger'], ['vater', '14 und 21 des anderen Elternteils']].forEach(([p, s], i) => { kasten(ctx, 638, 206 + i*26, 18, 18, bandfarbe(p, 3)); text(ctx, s, 666, 216 + i*26, {px: 14}); });
    text(ctx, 'Mögliche Keimzellen, befruchtet von einer Keimzelle mit üblichem Chromosomensatz', 16, 312, {px: 15, farbe: '#ffd7ae'});
    G.forEach(([p, q, n, z, f], i) => { const x = 14 + i*156, an = phase(t, 6 + i*0.7, 6.7 + i*0.7), bef = phase(t, 6.5 + i*0.7, 7.2 + i*0.7), l = [...p, ...q]; kasten(ctx, x, 328, 150, 278, 'rgba(8,20,35,0.55)', an > 0.9 ? f : null); if (an <= 0) return text(ctx, '?', x + 75, 440, {aus: 'center', px: 26, farbe: 'rgba(210,224,240,0.4)'});
      ctx.save(); ctx.globalAlpha = an; ctx.fillStyle = 'rgba(150,190,225,0.14)'; ctx.strokeStyle = 'rgba(200,226,248,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + 75, 432, 69, 92, 0, 0, 7); ctx.fill(); ctx.stroke(); const k = {m: 0.78, w: 13, eins: true}; const s = c => c === 't' ? t1421('orange', 'gruen') : ganz(c, c === '14' ? 'gruen' : 'orange');
      l.forEach((c, j) => chromosom(ctx, s(c), x + 75 + (j - (l.length - 1)/2)*28 - 26*bef, 412, k)); ctx.globalAlpha = an*bef; chromosom(ctx, ganz('14', 'vater'), x + 95, 412, k); chromosom(ctx, ganz('21', 'vater'), x + 121, 412, k); text(ctx, n, x + 75, 548, {aus: 'center', px: 16.5}); text(ctx, z, x + 75, 574, {aus: 'center', px: 14, fett: false}); ctx.restore(); });
  };
})();

/* ====================================================================== Teil 4 */
const teil4 = (() => {
  const ctx = leinwand('szene4'), TE = 10, m = 2.1, w = 30, Y0 = 74, L5 = CHR[5].len, L8 = CHR[8].len, X5 = 320, X8 = 500;
  const B = {A: [0, 28.9], B: [28.9, 51.4], C: [51.4, 85], D: [85, 115], E: [115, 147], F: [147, L5]}, B8 = {R: [0, 45.2], S: [45.2, 112], T: [112, L8]};
  let art = 'del';
  const INFO = {
    del: ['Deletion', 'Ein Abschnitt geht verloren.', 'B C D E F', 'Fehlt das Ende des kurzen Arms von Chromosom 5, entsteht das Katzenschrei-Syndrom.', ['Chromosom 5 mit den Abschnitten A bis F.', 'Das Chromosom bricht zwischen A und B. Das Stück A ohne Centromer geht bei der Zellteilung verloren.', 'Dem Chromosom fehlt der Abschnitt A mit allen Genen, die darauf liegen.']],
    dup: ['Duplikation', 'Ein Abschnitt ist doppelt vorhanden.', 'A B C D D E F', 'Duplikationen entstehen oft durch ungleiches Crossing-over. Verdoppelte Gene spielen auch in der Evolution eine Rolle.', ['Chromosom 5 mit den Abschnitten A bis F.', 'Eine zweite Kopie des Abschnitts D wird eingebaut, zum Beispiel vom homologen Chromosom.', 'Der Abschnitt D liegt doppelt vor, das Chromosom ist länger.']],
    inv: ['Inversion', 'Ein Abschnitt ist umgedreht.', 'A B C E D F', 'Es fehlt kein Erbmaterial, deshalb bleiben Inversionen oft unbemerkt. Liegt eine Bruchstelle in einem Gen, kann es ausfallen.', ['Chromosom 5 mit den Abschnitten A bis F.', 'Das Chromosom bricht an zwei Stellen. Das Mittelstück dreht sich um 180 Grad und wird wieder eingebaut.', 'Die Reihenfolge der Abschnitte D und E ist umgekehrt.']],
    tra: ['Translokation', 'Abschnitte wechseln auf ein nicht homologes Chromosom.', 'A B C D E T  und  R S F', 'Werden zwei Stücke getauscht, spricht man von einer reziproken Translokation. Der Träger ist oft gesund, seine Keimzellen können aber unbalanciert sein.', ['Chromosom 5 mit den Abschnitten A bis F und Chromosom 8 mit R bis T.', 'Beide Chromosomen brechen, die Endstücke F und T werden ausgetauscht.', 'Beide Chromosomen tragen am Ende ein Stück des anderen Chromosoms.']]
  };
  const st = t => t < 1.2 ? 0 : t < 7.5 ? 1 : 2;
  const a = ablauf({regler: 'weg4', knopf: 'play4', ende: TE, tempo: 1.2, beiWert: t => { $('ut4').textContent = INFO[art][4][st(t)]; $('wegWert4').textContent = 'Schritt ' + (st(t) + 1); }});
  auswahl('art', 'del', v => { art = v; a.start(); }); a.setzen(0);
  /* Stück mit Buchstaben. yMb = Lage der Oberkante in Mb */
  function stueck(seg, x, yMb, o = {}){
    const M = masse(seg), c = M.cen ?? M.len/2, y = Y0 + (yMb + c)*m; chromosom(ctx, seg, x, y, {m, w, eins: true, rot: o.rot, alpha: o.alpha});
    let u = 0; for (const s of seg){ const T = s.nr === '8' ? B8 : B; for (const k in T){ const [p, q] = T[k]; if (p < s.von - 0.1 || q > s.bis + 0.1) continue; const v = (p + q)/2, d = (u + (s.um ? s.bis - v : v - s.von) - c)*m, r = o.rot || 0; ctx.save(); ctx.globalAlpha = o.alpha ?? 1; const bx = x - Math.sin(r)*d + (o.links ? -1 : 1)*(34 + (o.dx || 0)), by = y + Math.cos(r)*d; kugel(ctx, bx, by, 13, s.nr === '8' ? ['#e3f0ff', '#7db2ea', '#235a95'] : ['#f2fbdc', '#a9cf62', '#4e6a25']); text(ctx, k, bx, by + 1, {aus: 'center', px: 16, farbe: '#10180a'}); ctx.restore(); } u += s.bis - s.von; }
  }
  const s5 = (von, bis, um) => ({nr: '5', von, bis, um, pal: 'gruen'}), s8 = (von, bis) => ({nr: '8', von, bis, pal: 'vater'});
  return dt => {
    a.schritt(dt); const t = a.t; hintergrund(ctx);
    text(ctx, 'vorher', 96, 40, {aus: 'center', px: 17, farbe: '#ffd7ae'}); stueck([s5(0, L5)], 96, 0); text(ctx, t < 7.5 ? 'Veränderung' : 'nachher', X5, 40, {aus: 'center', px: 17, farbe: '#ffd7ae'}); if (t > 1.2) pfeil(ctx, 178, 270, 240, 270, '#dfe8f2', 4);
    if (art === 'del'){ const l = phase(t, 1.4, 2.4), g = phase(t, 2.8, 6.5); if (t < 1.4) stueck([s5(0, L5)], X5, 0); else { stueck([s5(28.9, L5)], X5, 28.9); stueck([s5(0, 28.9)], X5 + g*120, -l*4 + g*8, {rot: g*1.1, alpha: 1 - phase(t, 5.2, 7.4), dx: g*10}); } }
    if (art === 'dup'){ const l = phase(t, 1.4, 3.6), r = phase(t, 3.4, 6.6); if (r >= 1) stueck([s5(0, 115), s5(85, L5)], X5, 0); else if (t < 1.4) stueck([s5(0, L5)], X5, 0); else { stueck([s5(0, 115)], X5, 0); stueck([s5(115, L5)], X5, 115 + 30*l); stueck([s5(85, 115)], lerp(X5 + 150, X5, r), 115, {alpha: phase(t, 1.6, 2.8)}); } }
    if (art === 'inv'){ const o = phase(t, 1.4, 2.8), d = phase(t, 2.8, 5.4), z = phase(t, 5.4, 7), v = o - z; if (z >= 1) stueck([s5(0, 85), s5(85, 147, true), s5(147, L5)], X5, 0); else if (t < 1.4) stueck([s5(0, L5)], X5, 0); else { stueck([s5(0, 85)], X5, 0); stueck([s5(147, L5)], X5, 147); stueck([s5(85, 147)], X5 + v*110, 85, {rot: d*Math.PI}); } }
    if (art === 'tra'){ text(ctx, 'Chromosom 8', X8, 40, {aus: 'center', px: 15}); const l = phase(t, 1.4, 2.4), g = phase(t, 2.6, 6.8), h = Math.sin(g*Math.PI);
      if (g >= 1){ stueck([s5(0, 147), s8(112, L8)], X5, 0); stueck([s8(0, 112), s5(147, L5)], X8, 0); } else if (t < 1.4){ stueck([s5(0, L5)], X5, 0); stueck([s8(0, L8)], X8, 0); }
      else { stueck([s5(0, 147)], X5, 0); stueck([s8(0, 112)], X8, 0); stueck([s5(147, L5)], lerp(X5, X8, g), lerp(147 + 4*l, 112, g) + 22*h); stueck([s8(112, L8)], lerp(X8, X5, g), lerp(112 + 4*l, 147, g) - 22*h); } }
    const I = INFO[art]; kasten(ctx, 624, 14, 322, 592); text(ctx, I[0], 642, 46, {px: 23, farbe: '#ffd7ae'}); umbruch(ctx, I[1], 642, 84, 288, {px: 16.5});
    text(ctx, 'Reihenfolge vorher', 642, 156, {px: 14.5, fett: false}); text(ctx, art === 'tra' ? 'A B C D E F  und  R S T' : 'A B C D E F', 642, 182, {px: 20}); text(ctx, 'Reihenfolge nachher', 642, 224, {px: 14.5, fett: false}); text(ctx, t >= 7.5 ? I[2] : '?', 642, 250, {px: 20, farbe: '#b9e07a'});
    umbruch(ctx, I[3], 642, 306, 288, {px: 15.5, fett: false});
    text(ctx, 'grün Chromosom 5', 642, 552, {px: 14.5, farbe: '#d2ecab'}); if (art === 'tra') text(ctx, 'blau Chromosom 8', 642, 578, {px: 14.5, farbe: '#c3dfff'});
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4});
}
