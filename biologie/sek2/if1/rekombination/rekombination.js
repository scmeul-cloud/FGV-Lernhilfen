/* Rekombination und Karyogramm
   Teil 1  zufällige Verteilung der homologen Chromosomen in der Meiose
   Teil 2  Crossing-over zwischen zwei Genorten
   Teil 3  Karyogramm: vom Metaphasebild zur geordneten Darstellung
   Teil 4  Chromosomen selbst zuordnen */
{
const ART = nr => [1, 3, 16, 19, 20].includes(+nr) ? 'metazentrisch' : ['13', '14', '15', '21', '22', 'Y'].includes(nr) ? 'akrozentrisch' : 'submetazentrisch';

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), NR = ['2', '8', '17'], TE = 10;
  let lage = [0, 0, 0]; const gefunden = new Set();                     // lage[i] = 1: väterliches Chromosom links
  const TITEL = ['Homologe paarweise', 'Trennung der Homologen', 'Anordnung für Meiose II', 'Trennung der Chromatiden', 'vier Keimzellen'];
  const TEXTE = ['Metaphase I: Die homologen Chromosomen liegen sich in der Zellmitte gegenüber. Welches links liegt, ist bei jedem Paar Zufall.', 'Anaphase I: Die homologen Chromosomen werden getrennt. Jede Tochterzelle erhält von jedem Paar eines.', 'Metaphase II: In beiden Zellen ordnen sich die Zwei-Chromatid-Chromosomen in der Mitte an.', 'Anaphase II: Die Schwesterchromatiden werden getrennt.', 'Es sind vier Keimzellen mit je drei Ein-Chromatid-Chromosomen entstanden, je zwei haben dieselbe Kombination.'];
  const st = t => t < 1.5 ? 0 : t < 4 ? 1 : t < 5.4 ? 2 : t < 7.5 ? 3 : 4;
  const kombis = () => [lage.join(''), lage.map(x => 1 - x).join('')];
  const stand = () => { $('stand1').textContent = `Gefundene Kombinationen: ${gefunden.size} von 8`; };
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: TE, tempo: 1.15, beiWert: t => { $('ut1').textContent = TEXTE[st(t)]; $('wegWert1').textContent = 'Schritt ' + (st(t) + 1); if (t >= 8.5){ kombis().forEach(k => gefunden.add(k)); stand(); } }});
  $('neu1').addEventListener('click', () => { lage = lage.map(() => Math.random() < 0.5 ? 1 : 0); a.start(); });
  a.setzen(0); stand();
  return dt => {
    a.schritt(dt); const t = a.t; hintergrund(ctx);
    meiose(ctx, t, {cx: 306, cy: 310, m: 0.46, w: 13, fehler: 0, paare: NR.map((n, i) => ({nr: [n, n], pal: lage[i] ? ['vater', 'mutter'] : ['mutter', 'vater']}))});
    kasten(ctx, 624, 14, 322, 40); kasten(ctx, 636, 24, 20, 20, bandfarbe('mutter', 3)); text(ctx, 'von der Mutter', 664, 35, {px: 14.5}); kasten(ctx, 788, 24, 20, 20, bandfarbe('vater', 3)); text(ctx, 'vom Vater', 816, 35, {px: 14.5});
    schritte(ctx, 624, 82, 322, TITEL, st(t));
    text(ctx, 'Mögliche Kombinationen', 626, 268, {px: 15.5, farbe: '#ffd7ae'});
    const jetzt = t >= 8.5 ? kombis() : [];
    for (let i = 0; i < 8; i++){ const k = i.toString(2).padStart(3, '0'), x = 624 + (i % 4)*82, y = 284 + (i >> 2)*92, da = gefunden.has(k);
      kasten(ctx, x, y, 76, 86, da ? 'rgba(232,241,250,0.2)' : 'rgba(8,20,35,0.5)', jetzt.includes(k) ? Szene.ORANGE : null);
      if (da) NR.forEach((n, j) => chromosom(ctx, ganz(n, k[j] === '1' ? 'vater' : 'mutter'), x + 18 + j*20, y + 42, {m: 0.24, w: 9, eins: true})); else text(ctx, '?', x + 38, y + 44, {aus: 'center', px: 24, farbe: 'rgba(210,224,240,0.4)'}); }
    kasten(ctx, 624, 476, 322, 126); text(ctx, '3 Chromosomenpaare', 640, 500, {px: 15}); text(ctx, '2 · 2 · 2 = 8 Kombinationen', 640, 523, {px: 16, farbe: '#ffd7ae'});
    text(ctx, 'Mensch: 23 Chromosomenpaare', 640, 557, {px: 15}); text(ctx, '2²³ = 8 388 608 Kombinationen', 640, 580, {px: 16, farbe: '#ffd7ae'});
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), TE = 10, NR = '2', C = CHR[NR], m = 1.62, w = 29, CX = 300, CY = 60 + C.cen*m, GA = 42, GB = 168;
  let bruch = 135;
  const TITEL = ['Paarung der Homologen', 'Bruch an gleicher Stelle', 'Verbindung über Kreuz', 'Trennung der Homologen', 'Trennung der Chromatiden'];
  const TEXTE = ['Prophase I: Zwei homologe Chromosomen lagern sich genau aneinander. Sie tragen verschiedene Allele der Gene A und B.', 'Zwei Chromatiden, die nicht zum selben Chromosom gehören, brechen an der gleichen Stelle.', 'Die Bruchstücke werden über Kreuz verbunden. Die Überkreuzung heißt Chiasma.', 'Anaphase I: Die homologen Chromosomen trennen sich und nehmen die ausgetauschten Stücke mit.', ''];
  const ENDE = {135: 'Vier verschiedene Keimzellen: Zwei tragen die ursprünglichen Kombinationen, zwei tragen neue Kombinationen der Allele.', 200: 'Es wurde ein Stück unterhalb von Gen B getauscht. Die Allele von A und B sind deshalb nicht neu kombiniert.'};
  const st = t => t < 2 ? 0 : t < 3.4 ? 1 : t < 4.8 ? 2 : t < 7 ? 3 : 4;
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: TE, tempo: 0.9, beiWert: t => { $('ut2').textContent = TEXTE[st(t)] || ENDE[bruch]; $('wegWert2').textContent = 'Schritt ' + (st(t) + 1); }});
  auswahl('bruch', '135', v => { bruch = +v; a.start(); }); a.setzen(0);
  const allel = (x, y, s, gross) => { kugel(ctx, x, y, 13, gross ? ['#fff3c4', '#ffd54a', '#c98d0c'] : ['#ffffff', '#dfe7ef', '#93a4b5']); text(ctx, s, x, y + 1, {aus: 'center', px: 17, farbe: '#1b1207'}); };
  return dt => {
    a.schritt(dt); const t = a.t; hintergrund(ctx);
    const yb = (bruch - C.cen)*m, yA = (GA - C.cen)*m, yB = (GB - C.cen)*m, eng = schwester(1, w), zu = phase(t, 0.2, 1.9), weg = phase(t, 4.9, 6.7), einzeln = phase(t, 7, 9);
    const mitteH = lerp(lerp(150, 38, zu), 142, weg), ziel = [84, 228, 372, 516];
    // Mittellinien der vier Chromatiden: 0 außen links, 1 innen links, 2 innen rechts, 3 außen rechts
    const grund = i => { const h = i < 2 ? -1 : 1, s = i % 2 ? 1 : -1; return y => lerp(CX + h*mitteH + s*eng(y), ziel[i], einzeln); };
    const G = [0, 1, 2, 3].map(grund), kreuz = 1 - phase(t, 5.3, 6.9), S = y => glatt((y - yb)/(46 + 110*weg) + 0.5);
    const L = [G[0], y => G[1](y) + kreuz*S(y)*(G[2](y) - G[1](y)), y => G[2](y) + kreuz*S(y)*(G[1](y) - G[2](y)), G[3]];
    const stueck = (pal, von, bis) => ({nr: NR, von, bis, pal}), alt = phase(t, 2.2, 2.9), neu = phase(t, 3.5, 4.4);
    const mal = (seg, f, y0 = 0) => { ctx.save(); ctx.translate(0, CY + y0); chromatide(ctx, seg, m, w, f); ctx.restore(); };
    if (einzeln > 0) ziel.forEach(x => { ctx.save(); ctx.globalAlpha = einzeln; ctx.fillStyle = 'rgba(150,190,225,0.16)'; ctx.strokeStyle = 'rgba(200,226,248,0.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, CY + (C.len/2 - C.cen)*m, 62, 236, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
    mal(ganz(NR, 'mutter'), L[0]); mal(ganz(NR, 'vater'), L[3]);
    if (neu < 1){                                                      // innere Chromatiden vor dem Austausch, beim Bruch mit Lücke
      ctx.save(); ctx.globalAlpha = 1 - neu; const l = alt*5;
      if (alt === 0){ mal(ganz(NR, 'mutter'), G[1]); mal(ganz(NR, 'vater'), G[2]); }
      else [['mutter', 1], ['vater', 2]].forEach(([p, i]) => { mal([stueck(p, 0, bruch)], G[i], -l); const mb = (bruch + C.len)/2 - C.cen; mal([stueck(p, bruch, C.len)], y => G[i](y + mb*m), mb*m + l); });
      ctx.restore(); }
    if (neu > 0){ ctx.save(); ctx.globalAlpha = neu; mal([stueck('vater', 0, bruch), stueck('mutter', bruch, C.len)], L[2]); mal([stueck('mutter', 0, bruch), stueck('vater', bruch, C.len)], L[1]); ctx.restore(); }
    if (alt > 0 && neu < 1){ const g = ctx.createRadialGradient(CX, CY + yb, 4, CX, CY + yb, 70); g.addColorStop(0, `rgba(255,226,130,${0.5*alt*(1 - neu)})`); g.addColorStop(1, 'rgba(255,226,130,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY + yb, 70, 0, 7); ctx.fill(); }
    // Allele
    const tausch = bruch < GB, f = neu > 0.5, x1 = f ? L[1] : G[1], x2 = f ? L[2] : G[2];
    allel(L[0](yA), CY + yA, 'A', true); allel(L[0](yB), CY + yB, 'B', true); allel(L[3](yA), CY + yA, 'a'); allel(L[3](yB), CY + yB, 'b');
    allel(x1(yA), CY + yA, 'A', true); allel(x2(yA), CY + yA, 'a');
    const l1 = f && tausch ? 'b' : 'B', l2 = f && tausch ? 'B' : 'b'; allel(x1(yB), CY + yB, l1, l1 === 'B'); allel(x2(yB), CY + yB, l2, l2 === 'B');
    if (t < 1.6){ Szene.marke(ctx, L[0](0) - 12, CY, 24, CY + 4, 'Centromer', true, W); Szene.marke(ctx, L[3](yA) + 12, CY + yA, 520, CY + yA - 40, 'Genort A', true, W); Szene.marke(ctx, L[3](yB) + 12, CY + yB, 520, CY + yB + 30, 'Genort B', true, W); }
    if (t > 4.2 && t < 5.4) Szene.marke(ctx, CX + 6, CY + yb, 440, CY + yb + 4, 'Chiasma', true, W);
    // rechte Seite
    kasten(ctx, 624, 14, 322, 40); kasten(ctx, 636, 24, 20, 20, bandfarbe('mutter', 3)); text(ctx, 'von der Mutter', 664, 35, {px: 14.5}); kasten(ctx, 788, 24, 20, 20, bandfarbe('vater', 3)); text(ctx, 'vom Vater', 816, 35, {px: 14.5});
    schritte(ctx, 624, 82, 322, TITEL, st(t));
    kasten(ctx, 624, 272, 322, 190); text(ctx, 'Allele in den Keimzellen', 640, 296, {px: 15.5, farbe: '#ffd7ae'});
    const erg = [['A', 'B'], ['A', l1], ['a', l2], ['a', 'b']];
    erg.forEach((e, i) => { const y = 328 + i*34, sichtbar = einzeln > 0.6; text(ctx, `Zelle ${i + 1}`, 640, y, {px: 15}); if (!sichtbar) return text(ctx, '?', 724, y, {px: 15, farbe: '#9fb2c6'}); allel(724, y, e[0], e[0] === 'A'); allel(756, y, e[1], e[1] === 'B'); const n = i % 3 && tausch; text(ctx, n ? 'neu kombiniert' : 'wie bei den Eltern', 784, y, {px: 14.5, farbe: n ? '#b9e07a' : '#cbd8e6'}); });
    kasten(ctx, 624, 476, 322, 126); umbruch(ctx, bruch === 135 ? 'Bruchstelle zwischen den Genorten A und B' : 'Bruchstelle unterhalb von Genort B', 640, 500, 296, {px: 15}); umbruch(ctx, 'Beim Menschen findet fast an jedem Chromosomenpaar mindestens ein Crossing-over statt.', 640, 548, 296, {px: 14.5, fett: false});
  };
})();

/* ====================================================================== Teil 3 und 4: gemeinsames */
function vergroessert(ctx, x, y, seg){                                  // großes Paar
  const m = 1.2; seg.forEach((s, i) => chromosom(ctx, s, x + (i - (seg.length - 1)/2)*58, y, {m, w: 20}));
}
function infotafel(ctx, nr, seg, name){
  const C = CHR[nr], X = 718; kasten(ctx, X, 14, 228, 592); text(ctx, name || `Chromosom ${nr}`, X + 16, 40, {px: 20, farbe: '#ffd7ae'});
  const y = 74 + 124*1.2; vergroessert(ctx, X + 126, y, seg);
  text(ctx, 'p', X + 18, y - Math.max(16, C.cen*0.6), {px: 19}); text(ctx, 'q', X + 18, y + Math.max(16, (C.len - C.cen)*0.6), {px: 19}); linie(ctx, [[X + 34, y], [X + 56, y]], Szene.ORANGE, 2); text(ctx, 'C', X + 18, y, {px: 17, farbe: Szene.ORANGE});
  const u = 442; [['Gruppe', GRUPPE(nr)], ['Länge', `${Math.round(C.len)} Mio. Basenpaare`], ['Bau', ART(nr)]].forEach(([k, v], i) => { text(ctx, k, X + 16, u + i*26, {px: 14, fett: false}); text(ctx, v, X + 72, u + i*26, {px: 14}); });
  text(ctx, 'p kurzer Arm, q langer Arm', X + 16, 540, {px: 13.5, fett: false}); text(ctx, 'C Centromer', X + 16, 562, {px: 13.5, fett: false});
}

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), cv = $('szene3'), TE = 10; let sex = 'XX', gewaehlt = '1';
  const liste = s => Object.entries(karyotyp(s)).flatMap(([p, l]) => l.map((seg, i) => ({p, n: l.length, i, seg, nr: seg[0].nr, r: Math.max(16, CHR[seg[0].nr].len*KM/2)})));
  function streuen(l){                                                  // Metaphasebild: Chromosomen liegen ungeordnet, aber überschneiden sich kaum
    const w = wuerfel(5), fertig = [];
    for (const c of [...l].sort((a, b) => b.r - a.r)){
      let best = null; const C = CHR[c.nr];
      for (let k = 0; k < 900; k++){
        const rot = w()*2*Math.PI, x = lerp(44, 674, w()), y = lerp(44, 576, w()), dx = -Math.sin(rot), dy = Math.cos(rot), l = Math.max(0, c.r - 8);
        const pkt = [-1, -0.5, 0, 0.5, 1].map(f => [x + dx*l*f, y + dy*l*f]); if (pkt.some(([a, b]) => a < 36 || a > 682 || b < 36 || b > 584)) continue;
        let ab = 90; for (const q of fertig) for (const [a, b] of q.pkt) for (const [u, v] of pkt) ab = Math.min(ab, Math.hypot(a - u, b - v));
        if (!best || ab > best.ab) best = {ab, x, y, rot, dx, dy, pkt};
        if (ab > 34 && k > 40) break;
      }
      const v = (C.cen - C.len/2)*KM; Object.assign(c, {pkt: best.pkt, rot: best.rot, sx: best.x + best.dx*v, sy: best.y + best.dy*v, bogen: (w() - 0.5)*0.003}); fertig.push(c);
    }
    return l; }
  let alle = streuen(liste(sex));
  const TEXTE = ['Metaphasebild: So liegen die 46 Chromosomen einer Zelle nach dem Färben unter dem Mikroskop.', 'Die Chromosomen werden nach Größe, Lage des Centromers und Bandenmuster geordnet.', 'Karyogramm: 22 Paare Autosomen und ein Paar Gonosomen. Tippe auf ein Paar, um es zu vergrößern.'];
  const st = t => t < 0.6 ? 0 : t < 9 ? 1 : 2;
  const a = ablauf({regler: 'weg3', knopf: 'play3', ende: TE, tempo: 1.6, beiWert: t => { $('ut3').textContent = TEXTE[st(t)]; $('wegWert3').textContent = 'Schritt ' + (st(t) + 1); }});
  auswahl('sex', 'XX', v => { sex = v; alle = streuen(liste(sex)); }); a.setzen(0);
  cv.addEventListener('click', e => { if (a.t < 9) return; const p = feldBei(stelle(cv, e)); if (p) gewaehlt = p; });
  cv.style.cursor = 'pointer';
  return dt => {
    a.schritt(dt); const t = a.t, da = phase(t, 7.6, 9.2); hintergrund(ctx); karte(ctx); platzNamen(ctx, da, sex);
    if (t >= 9) markieren(ctx, gewaehlt);
    alle.forEach((c, j) => { const f = phase(t, 0.6 + j*0.15, 2.4 + j*0.15), [zx, zy] = imPlatz(c.p, c.n, c.i), rot = Math.atan2(Math.sin(c.rot), Math.cos(c.rot)); chromosom(ctx, c.seg, lerp(c.sx, zx, f), lerp(c.sy, zy, f) - Math.sin(f*Math.PI)*18, {m: KM, w: KW, rot: rot*(1 - f), bogen: f > 0.5 ? 0 : c.bogen}); });
    if (t >= 9){ const g = karyotyp(sex)[gewaehlt]; if (gewaehlt === 'G') infotafel(ctx, 'X', g, sex === 'XX' ? 'Gonosomen X und X' : 'Gonosomen X und Y'); else infotafel(ctx, gewaehlt, g); }
    else { kasten(ctx, 718, 14, 228, 592); text(ctx, 'Ordnen nach', 734, 44, {px: 19, farbe: '#ffd7ae'}); [['1', 'Größe', 'vom größten zum kleinsten'], ['2', 'Centromer', 'mittig oder am Rand'], ['3', 'Banden', 'Muster heller und dunkler Streifen']].forEach(([n, k, v], i) => { const y = 92 + i*92; kugel(ctx, 750, y, 15, F_AZ); text(ctx, n, 750, y + 1, {aus: 'center', px: 16, farbe: '#1b1207'}); text(ctx, k, 776, y, {px: 17}); umbruch(ctx, v, 736, y + 30, 200, {px: 14.5, fett: false}); });
      text(ctx, `${alle.filter((c, j) => t > 2.4 + j*0.15).length} von 46 geordnet`, 734, 392, {px: 16}); umbruch(ctx, 'Für das Karyogramm verwendet man Zellen in der Metaphase der Mitose, weil die Chromosomen dann am stärksten verdichtet sind.', 734, 440, 198, {px: 14.5, fett: false}); }
  };
})();

/* ====================================================================== Teil 4 */
const teil4 = (() => {
  const ctx = leinwand('szene4'), cv = $('szene4'), kar = karyotyp('XY'); let lose = [], griff = null, falsch = 0, blitz = null, uhr = 0;
  const RUNDEN = [['1', '4', '7', '14', '17', '21'], ['2', '6', '9', '13', '16', '19'], ['3', '5', '8', '15', '18', '20'], ['1', '6', '10', '14', '16', '22'], ['2', '4', '9', '15', '17', '20']]; let runde = -1;
  function neu(){ runde = (runde + 1) % RUNDEN.length; const w = wuerfel(runde*77 + 3), l = [...RUNDEN[runde]]; for (let i = l.length - 1; i > 0; i--){ const j = Math.floor(w()*(i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    lose = l.map((nr, i) => { const hx = 778 + (i % 2)*108, hy = 150 + (i >> 1)*160; return {nr, hx, hy, x: hx, y: hy, fest: false}; }); griff = null; falsch = 0; meldung('Ziehe jedes Chromosom zu seinem Partner. Du kannst auch erst das Chromosom und dann den Platz antippen.'); }
  const meldung = s => { $('ut4').textContent = s; };
  const mitteY = c => c.y + (CHR[c.nr].len/2 - CHR[c.nr].cen)*KM;
  function treffer([x, y]){ return lose.filter(c => !c.fest).map(c => ({c, d: Math.max(0, Math.abs(x - c.x) - 24) + Math.max(0, Math.abs(y - mitteY(c)) - CHR[c.nr].len*KM/2 - 14)})).filter(q => q.d === 0).sort((a, b) => Math.abs(a.c.x - x) - Math.abs(b.c.x - x))[0]?.c; }
  function ablegen(p){ const c = griff.c; if (p === c.nr){ c.fest = true; [c.x, c.y] = imPlatz(p, 2, 1); const r = lose.filter(q => !q.fest).length; blitz = {p, ok: true, t: uhr}; meldung(r ? `Richtig, das ist Chromosom ${c.nr} aus Gruppe ${GRUPPE(c.nr)}. Noch ${r}.` : `Geschafft! Das Karyogramm ist vollständig: 46, XY. Fehlversuche: ${falsch}.`); }
    else { c.x = c.hx; c.y = c.hy; if (p){ falsch++; blitz = {p, ok: false, t: uhr}; meldung(`Das passt nicht zu Platz ${p === 'G' ? 'X/Y' : p}. Vergleiche Länge, Lage des Centromers und Bandenmuster mit dem Partner.`); } }
    griff = null; }
  cv.addEventListener('pointerdown', e => { const s = stelle(cv, e), c = treffer(s); if (c){ griff = {c, dx: c.x - s[0], dy: c.y - s[1], x0: s[0], y0: s[1], zieht: true}; try { cv.setPointerCapture(e.pointerId); } catch (_){} } else if (griff){ const p = feldBei(s); if (p) ablegen(p); else griff = null; } });
  cv.addEventListener('pointermove', e => { if (!griff || !griff.zieht) return; const s = stelle(cv, e); griff.c.x = s[0] + griff.dx; griff.c.y = s[1] + griff.dy; });
  const los = e => { if (!griff || !griff.zieht) return; const s = stelle(cv, e); if (e.type === 'pointercancel' || Math.hypot(s[0] - griff.x0, s[1] - griff.y0) < 9){ griff.zieht = false; griff.c.x = griff.c.hx; griff.c.y = griff.c.hy; } else ablegen(feldBei([griff.c.x, griff.c.y]) || feldBei(s)); };
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
  cv.addEventListener('touchstart', e => { const b = e.touches[0]; if (treffer(stelle(cv, b))) e.preventDefault(); }, {passive: false});   // nur beim Greifen nicht scrollen
  $('neu4').addEventListener('click', neu); neu();
  return dt => {
    uhr += dt; hintergrund(ctx); karte(ctx); platzNamen(ctx, 1, 'XY'); kasten(ctx, 718, 14, 228, 592); text(ctx, 'Noch zuzuordnen', 734, 40, {px: 18, farbe: '#ffd7ae'});
    for (const p in kar) kar[p].forEach((s, i) => { const fehlt = i === 1 && lose.some(c => c.nr === p && !c.fest), [x, y] = imPlatz(p, 2, i); if (!fehlt) chromosom(ctx, s, x, y, {m: KM, w: KW}); });
    if (blitz && uhr - blitz.t < 1.1) markieren(ctx, blitz.p, blitz.ok ? '#3f8f3a' : '#c0392b', 4);
    for (const c of lose) if (!c.fest && c !== griff?.c) chromosom(ctx, ganz(c.nr), c.x, c.y, {m: KM, w: KW});
    if (griff){ const c = griff.c; if (griff.zieht){ const p = feldBei([c.x, c.y]); if (p) markieren(ctx, p, 'rgba(240,136,62,0.6)'); } const y = mitteY(c); ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(c.x - 20, y - CHR[c.nr].len*KM/2 - 8, 40, CHR[c.nr].len*KM + 16, 8); ctx.stroke(); chromosom(ctx, ganz(c.nr), c.x, c.y, {m: KM, w: KW}); }
    text(ctx, `${lose.filter(c => c.fest).length} von ${lose.length} zugeordnet`, 734, 584, {px: 15});
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4});
}
