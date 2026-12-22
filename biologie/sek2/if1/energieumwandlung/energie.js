/* Energieumwandlung in der Zelle
   Teil 1  ATP-ADP-System mit Strukturmodell und Kreislauf (Regler: ein Umlauf)
   Teil 2  Redoxreaktion: Ethanol + NAD+ -> Ethanal + NADH + H+ (Regler: Reaktionsverlauf)
   Teil 3  Katabolismus und Anabolismus, durch ATP gekoppelt (Regler: Glucose-Zufuhr)
   Teil 4  Homöostase: ATP-Gehalt einer Muskelzelle (Regler: Belastung)
   Teil 5  Homöostase: Osmoregulation beim Pantoffeltierchen (Regler: Salzgehalt außen)
   Teil 3 bis 5 sind Rechenmodelle, keine Messwerte. */
{
const F_C = ['#a9b3be', '#4a545f', '#171c22'], F_N = ['#bcd4ff', '#3f74e0', '#142f78'], F_P = ['#ffe6ae', '#f0a02c', '#8a4d06'];
const F_E = ['#ffffff', '#ffe45c', '#c99a00'], F_AS = [['#ffd0dc', '#e0607f', '#7c1f38'], ['#cfe8ff', '#4f9be0', '#184a80'], ['#e3f5bd', '#94bd45', '#456216'], ['#ead6ff', '#a274d8', '#4c2580'], ['#ffe9b8', '#e8b23a', '#80560a']];
const ATOM = {O: [F_O, 13, '#fff'], C: [F_C, 13, '#fff'], N: [F_N, 14, '#fff'], P: [F_P, 18, '#2b1a02'], H: [F_H, 9, '#26323f']};
const TAU = Math.PI*2;
function tafel(ctx, x, y, w, h, farbe = 'rgba(8,20,35,0.55)'){ ctx.fillStyle = farbe; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); }
function pfeilspitze(ctx, x, y, w, farbe, g = 9){ ctx.save(); ctx.translate(x, y); ctx.rotate(w); ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(-g*0.8, -g*0.8); ctx.lineTo(-g*0.8, g*0.8); ctx.fill(); ctx.restore(); }
function bogen(ctx, a, k, b, farbe, dicke = 3, strich){
  ctx.save(); ctx.strokeStyle = farbe; ctx.lineWidth = dicke; if (strich) ctx.setLineDash(strich);
  ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...k, ...b); ctx.stroke(); ctx.restore();
  pfeilspitze(ctx, ...b, Math.atan2(b[1] - k[1], b[0] - k[0]), farbe, 5 + dicke*1.4);
}
function bindung(ctx, a, b, n = 1, alpha = 1){
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, v = n === 2 ? 4 : 0;
  for (const s of n === 2 ? [-1, 1] : [0]) linie(ctx, [[a[0] - dy/l*v*s, a[1] + dx/l*v*s], [b[0] - dy/l*v*s, b[1] + dx/l*v*s]], `rgba(214,226,240,${alpha})`, n === 2 ? 3.5 : 5.5);
}
function atom(ctx, e, p, o = {}){
  const [f, r, c] = ATOM[e], g = o.r || r; kugel(ctx, p[0], p[1], g, f);
  if (g > 7) text(ctx, o.t || e, p[0], p[1] + 1, {aus: 'center', px: g*0.95, farbe: c});
}
function glut(ctx, x, y, r, a, farbe = '255,190,70'){
  if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${farbe},${0.75*a})`); g.addColorStop(1, `rgba(${farbe},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function stufenliste(ctx, namen, an, x, y, b, h = 29){
  namen.forEach((n, i) => { const da = i === an; ctx.fillStyle = da ? 'rgba(240,136,62,0.94)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(x, y + i*(h + 4), b, h, 5); ctx.fill(); text(ctx, `${i + 1}   ${n}`, x + 12, y + i*(h + 4) + h/2 + 1, {px: 15, farbe: da ? '#1b1207' : '#cbd8e6'}); });
}
/* Kleines ATP bzw. ADP als Symbol: Adenin (blaues Ringpaar), Ribose, zwei oder drei Phosphatgruppen */
function atpSymbol(ctx, x, y, s, p3, energie = 0){
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (energie > 0) glut(ctx, 6, 0, 30, energie);
  linie(ctx, [[-17, 0], [p3 ? 25 : 16, 0]], '#d6e2f0', 2.4);
  const n = (cx, cy, r, k, w, f) => { ctx.beginPath(); for (let i = 0; i < k; i++) ctx.lineTo(cx + Math.cos(w + i*TAU/k)*r, cy + Math.sin(w + i*TAU/k)*r); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1; ctx.stroke(); };
  n(-26, -3, 7.5, 6, 0.5, '#3f74e0'); n(-15.5, -1, 6, 5, Math.PI, '#5b8cf0'); n(-3, 0, 6.5, 5, -Math.PI/2, '#93a3b5');
  for (let i = 0; i < (p3 ? 3 : 2); i++) kugel(ctx, 7.5 + i*9.5, 0, 5.2, F_P);
  ctx.restore();
}

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1');
  /* Strukturformel von ATP als Kugel-Stab-Modell (Atomlagen in Pixeln der Leinwand) */
  const A = {
    P3: ['P', 118, 186], a1: ['O', 118, 140], a2: ['O', 118, 232], a3: ['O', 72, 186], Oa: ['O', 166, 186],
    P2: ['P', 214, 186], b1: ['O', 214, 140], b2: ['O', 214, 232], Ob: ['O', 262, 186],
    P1: ['P', 310, 186], c1: ['O', 310, 140], c2: ['O', 310, 232], Oc: ['O', 356, 186],
    C5s: ['C', 398, 186], C4s: ['C', 424, 226], O4s: ['O', 468, 196], C1s: ['C', 512, 226], C2s: ['C', 496, 276], C3s: ['C', 440, 276], o2: ['O', 512, 318], o3: ['O', 424, 318], h2: ['H', 536, 330], h3: ['H', 400, 330],
    N9: ['N', 540, 186], C8: ['C', 526, 140], N7: ['N', 562, 112], C5: ['C', 600, 130], C4: ['C', 590, 176], C6: ['C', 644, 112], N1: ['N', 680, 142], C2: ['C', 674, 188], N3: ['N', 630, 206], n6: ['N', 650, 66], k1: ['H', 628, 48], k2: ['H', 674, 50]
  };
  const B = [['a1', 'P3', 2], ['a2', 'P3'], ['a3', 'P3'], ['Oa', 'P2'], ['b1', 'P2', 2], ['b2', 'P2'], ['P2', 'Ob'], ['Ob', 'P1'], ['c1', 'P1', 2], ['c2', 'P1'], ['P1', 'Oc'], ['Oc', 'C5s'], ['C5s', 'C4s'], ['C4s', 'O4s'], ['O4s', 'C1s'], ['C1s', 'C2s'], ['C2s', 'C3s'], ['C3s', 'C4s'], ['C2s', 'o2'], ['C3s', 'o3'], ['o2', 'h2'], ['o3', 'h3'],
    ['C1s', 'N9'], ['N9', 'C8'], ['C8', 'N7', 2], ['N7', 'C5'], ['C5', 'C4', 2], ['C4', 'N9'], ['C5', 'C6'], ['C6', 'N1', 2], ['N1', 'C2'], ['C2', 'N3', 2], ['N3', 'C4'], ['C6', 'n6'], ['n6', 'k1'], ['n6', 'k2']];
  const PI = new Set(['P3', 'a1', 'a2', 'a3']);
  const S = [
    [0.12, 'ATP', 'ATP besteht aus der Base Adenin, dem Zucker Ribose und drei Phosphatgruppen. Die Phosphatgruppen tragen negative Ladungen.'],
    [0.40, 'Hydrolyse von ATP', 'Ein Wassermolekül reagiert mit ATP. Die äußere Phosphatgruppe löst sich. Das nennt man Hydrolyse.'],
    [0.56, 'Energie wird genutzt', 'ADP und Phosphat (P) enthalten weniger Energie als ATP und Wasser. Die frei werdende Energie nutzt die Zelle für Bewegung, Transport und Aufbau.'],
    [0.72, 'Energie wird zugeführt', 'Beim Abbau von Nährstoffen wird Energie frei. Sie wird jetzt gebraucht, um ATP neu zu bilden.'],
    [0.94, 'Phosphorylierung von ADP', 'ADP und Phosphat verbinden sich wieder zu ATP. Dabei wird Wasser abgespalten.'],
    [9, 'ATP ist regeneriert', 'Das ATP kann erneut verwendet werden. Der Kreislauf beginnt von vorn.']
  ];
  const stufe = t => S.findIndex(s => t <= s[0]);
  /* 0 = ATP, 1 = ADP + P; Aufbau läuft als Umkehrung */
  const abbau = t => t < 0.56 ? klemm((t - 0.12)/0.28, 0, 1) : 1 - klemm((t - 0.70)/0.24, 0, 1);
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: 1, tempo: 0.06, beiWert: t => { $('ut1').textContent = S[stufe(t)][2]; $('wegWert1').textContent = Math.round(t*100) + ' %'; }});
  a.setzen(0);
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t, h = abbau(t), hin = t < 0.63, anl = glatt(h/0.42), sp = glatt((h - 0.42)/0.58);
    hintergrund(ctx);
    // Farbige Felder hinter den drei Bausteinen
    const feld = (x, y, w, hh, f, n, tx, ty) => { ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(x, y, w, hh, 26); ctx.fill(); text(ctx, n, tx, ty, {aus: 'center', px: 16}); };
    feld(188, 112, 150, 150, 'rgba(240,160,44,0.15)', h < 0.5 ? 'Phosphatgruppen' : 'zwei Phosphatgruppen', h < 0.5 ? 214 : 262, 92);
    feld(378, 166, 172, 186, 'rgba(160,178,198,0.16)', 'Ribose', 468, 246);
    feld(506, 34, 200, 194, 'rgba(63,116,224,0.18)', 'Adenin', 562, 60);
    const wack = (k, z = 1) => { const n = k.charCodeAt(0)*5 + k.charCodeAt(k.length - 1)*11; return [Math.sin(uhr*2.1 + n)*z, Math.cos(uhr*2.5 + n)*z]; };
    const pos = {}, vx = -18*sp, vy = 122*sp;
    for (const k in A){ const w = wack(k); pos[k] = [A[k][1] + w[0] + (PI.has(k) ? vx + 14*sp : 0), A[k][2] + w[1] + (PI.has(k) ? vy : 0)]; }
    // Wasser: O bindet an P3, ein H geht an das Sauerstoffatom des ADP, eines bleibt am Phosphat
    const wo = [lerp(lerp(250, 158, anl), pos.P3[0] + 44, sp), lerp(lerp(346, 238, anl), pos.P3[1] + 4, sp)];
    const h1 = [lerp(wo[0] + 18, pos.Oa[0] - 18, sp), lerp(wo[1] - 18, pos.Oa[1] + 18, sp)], hb = [wo[0] + 20, wo[1] + 14];
    const wa = hin ? glatt(h*8) : glatt(h*8);
    const um = Math.sin(klemm((h - 0.3)/0.6, 0, 1)*Math.PI);
    glut(ctx, 150, 210, 130, um, hin ? '255,180,60' : '150,205,90');
    for (const [m, n, z] of B) bindung(ctx, pos[m], pos[n], z || 1);
    bindung(ctx, pos.P3, pos.Oa, 1, 1 - glatt((h - 0.36)/0.2));
    if (wa > 0){ ctx.globalAlpha = wa; bindung(ctx, wo, pos.P3, 1, glatt((h - 0.4)/0.25)); bindung(ctx, wo, hb); bindung(ctx, h1, sp < 0.5 ? wo : pos.Oa, 1, Math.abs(sp - 0.5)*2); ctx.globalAlpha = 1; }
    for (const k in A) atom(ctx, A[k][0], pos[k]);
    if (h > 0.6) text(ctx, 'P', pos.P3[0], pos.P3[1] + 1, {aus: 'center', px: 17, farbe: '#2b1a02'});
    if (wa > 0){ ctx.globalAlpha = wa; atom(ctx, 'O', wo); atom(ctx, 'H', h1); atom(ctx, 'H', hb); ctx.globalAlpha = 1; }
    for (const k of ['a2', 'a3', 'b2', 'c2']) text(ctx, '−', pos[k][0] + (k === 'a3' ? -20 : 0), pos[k][1] + (k === 'a3' ? 0 : 20), {aus: 'center', px: 18, farbe: '#ffb3a8'});
    if (h < 0.5 && wa > 0.5) text(ctx, 'Wasser', wo[0] - 8, wo[1] + 40, {px: 15, aus: 'center'});
    if (h > 0.85){ text(ctx, 'Phosphat', 192, 290, {px: 16, farbe: '#ffd99a'}); text(ctx, 'ADP: Adenosindiphosphat', 60, 40, {px: 21, farbe: '#ffd99a'}); }
    else if (h < 0.15) text(ctx, 'ATP: Adenosintriphosphat', 60, 40, {px: 21, farbe: '#ffd99a'});

    // Energieniveaus
    tafel(ctx, 722, 14, 224, 366);
    text(ctx, 'Energie', 738, 36, {px: 15});
    const yo = 92, yu = 296, ey = lerp(yo, yu, glatt((h - 0.3)/0.7));
    linie(ctx, [[744, 356], [744, 56]], '#dfe8f2', 2); pfeilspitze(ctx, 744, 56, -Math.PI/2, '#dfe8f2', 7);
    linie(ctx, [[758, yo], [934, yo]], '#ffd99a', 4); linie(ctx, [[758, yu], [934, yu]], '#a9c8ea', 4);
    text(ctx, 'ATP + H₂O', 934, yo - 18, {px: 16, aus: 'right'}); text(ctx, 'ADP + P', 934, yu + 20, {px: 16, aus: 'right'});
    const f = hin ? '#ffb35c' : '#a9cf62', px = 908, [y0, y1] = hin ? [yo + 6, yu - 6] : [yu - 6, yo + 6];
    linie(ctx, [[px, y0], [px, y1 - Math.sign(y1 - y0)*8]], f, 4); pfeilspitze(ctx, px, y1 - Math.sign(y1 - y0)*8, hin ? Math.PI/2 : -Math.PI/2, f, 11);
    text(ctx, hin ? 'wird frei' : 'nötig', 892, 184, {px: 15, farbe: f, aus: 'right'}); text(ctx, hin ? '−30,5 kJ/mol' : '+30,5 kJ/mol', 892, 206, {px: 15, farbe: f, aus: 'right'});
    kugel(ctx, 774, ey - 13, 11, ['#ffe3bd', '#f0883e', '#8a4010']);

    // Kreislauf
    const cx = 308, cy = 488, rx = 118, ry = 74;
    tafel(ctx, 14, 392, 632, 214);
    const wnk = t < 0.12 ? 0 : t < 0.40 ? (t - 0.12)/0.28*Math.PI : t < 0.70 ? Math.PI : t < 0.94 ? Math.PI*(1 + (t - 0.70)/0.24) : TAU;   // 0 = oben, im Uhrzeigersinn
    const ort = w => [cx + Math.sin(w)*rx, cy - Math.cos(w)*ry];
    const bog = (v, b, farbe, an) => { const p = []; for (let i = 0; i <= 30; i++) p.push(ort(lerp(v, b, i/30))); linie(ctx, p, farbe, an ? 6 : 3); const q = ort(b - 0.02), r = ort(b - 0.14); pfeilspitze(ctx, ...ort(b), Math.atan2(q[1] - r[1], q[0] - r[0]), farbe, an ? 13 : 9); };
    bog(0.62, Math.PI - 0.72, '#ffb35c', t > 0.12 && t < 0.56); bog(Math.PI + 0.62, TAU - 0.72, '#a9cf62', t > 0.56 && t < 0.94);
    ctx.fillStyle = '#0d2136'; for (const y of [cy - ry, cy + ry]){ ctx.beginPath(); ctx.roundRect(cx - 66, y - 19, 142, 38, 8); ctx.fill(); ctx.strokeStyle = '#7f93a8'; ctx.lineWidth = 1.5; ctx.stroke(); }
    atpSymbol(ctx, cx - 22, cy - ry, 1, true, 0.5); text(ctx, 'ATP', cx + 42, cy - ry + 1, {aus: 'center', px: 16});
    atpSymbol(ctx, cx - 30, cy + ry, 0.95, false); kugel(ctx, cx + 3, cy + ry, 5, F_P); text(ctx, 'ADP + P', cx + 41, cy + ry + 1, {aus: 'center', px: 13});
    const q = ort(wnk); if (Math.abs(Math.sin(wnk)) > 0.5) kugel(ctx, ...q, 10, ['#ffe3bd', '#f0883e', '#8a4010']);
    const ein = t > 0.56 && t < 0.94, aus = t > 0.3 && t < 0.56;
    const zl = (s, x, y, an, f, au) => s.forEach((z, i) => text(ctx, z, x, y + i*21, {px: i ? 14.5 : 16, aus: au, farbe: an ? f : i ? '#b9c8d8' : '#e6eef7'}));
    zl(['Energie für die Zellarbeit', 'Bewegung (Muskel)', 'Transport (Membran)', 'Aufbau von Stoffen'], 442, 462, aus, '#ffcf95', 'left');
    zl(['Energie aus dem', 'Abbau von Nährstoffen,', 'z. B. Glucose'], 178, 468, ein, '#cdeb93', 'right');
    if (aus || ein) for (let i = 0; i < 3; i++){ const v = (uhr*0.8 + i/3) % 1; ctx.globalAlpha = Math.sin(v*Math.PI); aus ? kugel(ctx, lerp(422, 436, v), 488, 5, F_E) : kugel(ctx, lerp(180, 192, v), 494, 5, F_E); ctx.globalAlpha = 1; }
    stufenliste(ctx, S.map(s => s[1]), stufe(t), 660, 402, 286, 28);
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2');
  const S = [
    [0.14, 'Substrat und NAD⁺ sind gebunden', 'Ethanol und der Elektronenüberträger NAD⁺ liegen nebeneinander im aktiven Zentrum des Enzyms Alkohol-Dehydrogenase.'],
    [0.36, 'Ethanol gibt ab: Oxidation', 'Ethanol gibt zwei Elektronen und zwei Wasserstoff-Ionen ab. Es wird oxidiert. Ein H⁺ geht in die Lösung.'],
    [0.64, 'Elektronen werden übertragen', 'Zwei Elektronen wandern zusammen mit einem H⁺ vom Ethanol zum NAD⁺.'],
    [0.84, 'NAD⁺ nimmt auf: Reduktion', 'NAD⁺ nimmt die zwei Elektronen und das H⁺ auf. Es wird zu NADH reduziert. Aus Ethanol ist Ethanal entstanden.'],
    [9, 'NADH transportiert Elektronen', 'NADH verlässt das Enzym. Es trägt energiereiche Elektronen, die in der Zellatmung zur Bildung von ATP genutzt werden.']
  ];
  const stufe = t => S.findIndex(s => t <= s[0]);
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: 1, tempo: 0.07, beiWert: t => { $('ut2').textContent = S[stufe(t)][2]; $('wegWert2').textContent = Math.round(t*100) + ' %'; }});
  a.setzen(0);
  /* Enzym als Kugelpackung rund um das aktive Zentrum, einmal gezeichnet */
  const enz = document.createElement('canvas'); enz.width = 2*W; enz.height = 800;
  { const e = enz.getContext('2d'), r = wuerfel(23), pk = []; e.scale(2, 2);
    for (let i = 0; i < 9000; i++){
      const x = 24 + r()*912, y = 14 + r()*364, u = (x - 480)/478, v = (y - 196)/196, in1 = ((x - 480)/392)**2 + ((y - 172)/138)**2, w = Math.atan2(v, u);
      if (u*u*u*u + v*v*v*v > 0.86 + 0.08*Math.sin(5*w) || in1 < 1 || (Math.abs(x - 480) < 330 && y < 60)) continue;
      if (pk.every(p => (p.x - x)**2 + (p.y - y)**2 > 23**2)) pk.push({x, y, z: r(), f: Math.floor(r()*3), az: in1 < 1.2});
    }
    e.fillStyle = '#26380f'; for (const p of pk){ e.beginPath(); e.arc(p.x, p.y, 21, 0, 7); e.fill(); }
    pk.sort((p, q) => p.z - q.z).forEach(p => kugel(e, p.x, p.y, 16 + 3*p.z, p.az ? F_AZ : F_ENZ[p.f])); }
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t;
    const ox = glatt((t - 0.16)/0.2), weg = glatt((t - 0.36)/0.28), red = glatt((t - 0.60)/0.16), raus = glatt((t - 0.86)/0.14);
    hintergrund(ctx); ctx.drawImage(enz, 0, 0, W, 400);
    const z = (n, g = 1.2) => [Math.sin(uhr*2.3 + n*1.7)*g, Math.cos(uhr*2.7 + n*2.3)*g];
    // Ethanol -> Ethanal
    const L = (x, y, n) => { const w = z(n); return [x + w[0], y + w[1]]; }, dx = -16*raus;
    const c2 = L(212 + dx, 206, 1), c1 = L(276 + dx, 172, 2), o = L(276 + dx, lerp(108, 112, ox), 3), hm = [L(176 + dx, 172, 4), L(180 + dx, 240, 5), L(236 + dx, 250, 6)], hr = L(300 + dx, 222, 7);
    const hO = [lerp(312, 334, ox) + z(8)[0], lerp(86, 56, ox) + z(8)[1]];
    // Nicotinamid-Ring des NAD+
    const nx = 600 + 26*raus, ny = 176, R = 50, ri = i => L(nx + Math.cos(Math.PI + i*Math.PI/3)*R, ny + Math.sin(Math.PI + i*Math.PI/3)*R, 10 + i);
    const [k4, k3, kk2, n1, k6, k5] = [0, 1, 2, 3, 4, 5].map(ri);        // k4 zeigt nach links zum Ethanol
    const am = L(nx - 50, ny - 88, 17), amO = L(nx - 92, ny - 98, 18), amN = L(nx - 24, ny - 124, 19), rest = [nx + 100, ny + 26], h4 = L(nx - 74, ny + 34, 20);
    // wanderndes Hydrid-Ion
    const s0 = [316 + dx, 170], s1 = [k4[0] - 30, k4[1] - 22], hy = [lerp(s0[0], s1[0], weg) + z(21)[0], lerp(s0[1], s1[1], weg) - Math.sin(weg*Math.PI)*34 + z(21)[1]];
    if (weg > 0 && weg < 1) glut(ctx, ...hy, 60, 1, '255,228,92');
    bogen(ctx, [336, 150], [440, 92], [530, 142], `rgba(255,228,92,${0.25 + 0.5*Math.sin(weg*Math.PI)})`, 2.5, [7, 6]);
    bindung(ctx, c2, c1); hm.forEach(p => bindung(ctx, c2, p)); bindung(ctx, c1, hr); bindung(ctx, c1, o, ox > 0.6 && weg > 0.15 ? 2 : 1);
    bindung(ctx, o, hO, 1, 1 - glatt(ox*2.5)); bindung(ctx, c1, hy, 1, 1 - glatt(weg*6)); bindung(ctx, k4, hy, 1, glatt((weg - 0.8)*6));
    for (const p of [c2, c1]) atom(ctx, 'C', p, {r: 17}); atom(ctx, 'O', o, {r: 17}); hm.forEach(p => atom(ctx, 'H', p, {r: 11})); atom(ctx, 'H', hr, {r: 11});
    atom(ctx, 'H', hO, {r: 11}); if (ox > 0.4) text(ctx, 'H⁺ geht in die Lösung', hO[0] + 18, hO[1] - 1, {px: 14});
    const fertig = red > 0.5;
    [[k4, k3, fertig ? 1 : 2], [k3, kk2, fertig ? 2 : 1], [kk2, n1, fertig ? 1 : 2], [n1, k6, 1], [k6, k5, 2], [k5, k4, 1], [k3, am, 1], [am, amO, 2], [am, amN, 1], [n1, rest, 1], [k4, h4, 1]].forEach(b => bindung(ctx, ...b));
    for (const p of [k4, k3, kk2, k6, k5, am]) atom(ctx, 'C', p, {r: 15}); atom(ctx, 'O', amO, {r: 15}); atom(ctx, 'N', amN, {r: 16, t: 'NH₂'}); atom(ctx, 'N', n1, {r: 17}); atom(ctx, 'H', h4, {r: 11});
    if (!fertig) text(ctx, '+', n1[0] + 18, n1[1] - 18, {aus: 'center', px: 24, farbe: '#ffb3a8'});
    ctx.fillStyle = '#31567f'; ctx.strokeStyle = '#a9c8ea'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(rest[0] - 14, rest[1] - 24, 108, 48, 10); ctx.fill(); ctx.stroke();
    text(ctx, 'restliches', rest[0] + 40, rest[1] - 9, {aus: 'center', px: 13}); text(ctx, 'NAD-Molekül', rest[0] + 40, rest[1] + 9, {aus: 'center', px: 13});
    atom(ctx, 'H', hy, {r: 11});
    // die beiden Elektronen: erst in der C-H-Bindung, dann am wandernden H, dann im NADH
    for (const s of [0, Math.PI]){ const w = uhr*3 + s, r = 17; kugel(ctx, hy[0] + Math.cos(w)*r, hy[1] + Math.sin(w)*r*0.8, 6.5, F_E); text(ctx, '−', hy[0] + Math.cos(w)*r, hy[1] + Math.sin(w)*r*0.8 + 0.5, {aus: 'center', px: 11, farbe: '#4a3600'}); }
    const nm = (s, x, y, f) => { ctx.font = `700 19px ${SCHRIFT}`; const w = ctx.measureText(s).width + 22; tafel(ctx, x - w/2, y - 16, w, 32, 'rgba(8,20,35,0.88)'); text(ctx, s, x, y + 1, {aus: 'center', px: 19, farbe: f}); };
    nm(weg > 0.5 ? 'Ethanal' : 'Ethanol', 222, 284, weg > 0.5 ? '#ffcf95' : '#fff'); nm(fertig ? 'NADH' : 'NAD⁺', 624, 284, fertig ? '#cdeb93' : '#fff');
    // Teilreaktionen
    const kasten = (x, y, w, titel, zeilen, an, f) => { tafel(ctx, x, y, w, 92, 'rgba(8,20,35,0.7)'); ctx.strokeStyle = an ? f : 'rgba(255,255,255,0.18)'; ctx.lineWidth = an ? 3 : 1; ctx.beginPath(); ctx.roundRect(x, y, w, 92, 8); ctx.stroke(); text(ctx, titel, x + 16, y + 23, {px: 17, farbe: f}); text(ctx, zeilen[0], x + 16, y + 48, {px: 15, fett: false}); text(ctx, zeilen[1], x + 16, y + 72, {px: 16}); };
    kasten(14, 410, 560, 'Oxidation: Elektronenabgabe', ['Ethanol ist der Elektronendonator.', 'Ethanol  →  Ethanal + 2 H⁺ + 2 e⁻'], t > 0.14 && t <= 0.64, '#ffb35c');
    kasten(14, 512, 560, 'Reduktion: Elektronenaufnahme', ['NAD⁺ ist der Elektronenakzeptor.', 'NAD⁺ + H⁺ + 2 e⁻  →  NADH'], t > 0.36 && t <= 0.84, '#a9cf62');
    stufenliste(ctx, S.map(s => s[1]), stufe(t), 588, 410, 358, 35);
  };
})();

/* ====================================================================== Mitochondrium (Teil 3 und 4) */
const mitoBild = (() => {
  const c = document.createElement('canvas'); c.width = 480; c.height = 280; const x = c.getContext('2d'); x.scale(2, 2); x.translate(120, 70);
  const huelle = (a, b) => { x.beginPath(); for (let i = 0; i <= 80; i++){ const w = i/80*TAU, s = 1 + 0.025*Math.sin(3*w + 0.6); x.lineTo(Math.sign(Math.cos(w))*Math.abs(Math.cos(w))**0.8*a*s, Math.sin(w)*b*s); } x.closePath(); };
  let g = x.createRadialGradient(-30, -28, 8, 0, 0, 115); g.addColorStop(0, '#f3a184'); g.addColorStop(0.6, '#c65f42'); g.addColorStop(1, '#6d2716');
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 10; x.shadowOffsetY = 5; huelle(112, 58); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent';
  g = x.createLinearGradient(0, -48, 0, 48); g.addColorStop(0, '#8d3521'); g.addColorStop(1, '#5a1d0f'); huelle(101, 48); x.fillStyle = g; x.fill(); x.save(); x.clip();
  for (let i = -4; i <= 4; i++) for (const o of [1, -1]){                 // Einstülpungen der inneren Membran (Cristae)
    if ((i + 10) % 2 === (o > 0 ? 0 : 1)) continue; const px = i*21, l = 62 - Math.abs(i)*3;
    x.beginPath(); x.moveTo(px - 8, -o*56); x.bezierCurveTo(px - 10, -o*20, px - 3, o*(l - 62), px + 3, o*(l - 46)); x.bezierCurveTo(px + 12, o*(l - 50), px + 9, -o*20, px + 9, -o*56);
    x.fillStyle = '#d97b5b'; x.fill(); x.strokeStyle = '#ffc7ae'; x.lineWidth = 2; x.stroke();
  }
  x.restore(); huelle(101, 48); x.strokeStyle = '#ffc7ae'; x.lineWidth = 2; x.stroke(); huelle(112, 58); x.strokeStyle = '#ffd9c8'; x.lineWidth = 2; x.stroke();
  return c;
})();
const mito = (ctx, x, y, s = 1, g = 0) => { glut(ctx, x, y, 150*s, g, '255,160,70'); ctx.drawImage(mitoBild, x - 120*s, y - 70*s, 240*s, 140*s); };
/* Glucose als Sechsring in Sesseldarstellung, vereinfacht */
function glucose(ctx, x, y, s, alpha = 1){
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(s, s);
  const p = [[-15, 3], [-8, -8], [7, -8], [15, 2], [8, 11], [-8, 11]]; linie(ctx, [...p, p[0]], '#d6e2f0', 3);
  p.forEach((q, i) => { const o = [[-23, 9], [-12, -17], null, [23, 9], [12, 20], [-12, 20]][i]; if (o){ linie(ctx, [q, o], '#d6e2f0', 2.4); kugel(ctx, ...o, 4.2, F_O); } kugel(ctx, ...q, i === 2 ? 5 : 5.4, i === 2 ? F_O : F_C); });
  ctx.restore();
}
function co2(ctx, x, y, s){ kugel(ctx, x - s*1.5, y, s, F_O); kugel(ctx, x + s*1.5, y, s, F_O); kugel(ctx, x, y, s*1.05, F_C); }

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), regler = $('zufuhr3'), N = 14, JE_GLUCOSE = 6, LAENGE = 24;
  const M = {x: 236, y: 250}, RI = {x: 646, y: 250};
  let tok, zucker, abfall, kette, protein, fertig, lade, uhr = 0, naechste, bau, abbauZahl, abgelegt, probe;
  function neu(){
    tok = Array.from({length: N}, (_, i) => ({atp: i < 5, u: i < 5 ? 0.15 + i*0.15 : (i - 5)/9, ort: i < 5 ? 'hin' : 'rueck', a: i*1.9}));
    zucker = []; abfall = []; kette = Array.from({length: 4}, (_, i) => i % 5); protein = []; fertig = 0; lade = 0; naechste = 0.3; bau = 0; abbauZahl = 0; abgelegt = 0; probe = 0; schwund = 0;
  }
  let schwund = 0;
  const TXT = ['Ohne Nährstoffe wird kein ATP nachgebildet. Der Vorrat ist nach kurzer Zeit verbraucht, der Aufbau des Proteins bleibt stehen.', 'Wenig Glucose: Es entsteht wenig ATP. Der Abbau begrenzt, wie schnell die Zelle Proteine aufbauen kann.', 'Abbau und Aufbau laufen nebeneinander. ATP bringt die Energie vom Katabolismus zum Anabolismus, ADP kehrt zurück.', 'Viel Glucose: Fast alles ADP ist schon zu ATP geworden. Der Aufbau läuft mit voller Geschwindigkeit, Glucose bleibt übrig.'];
  function wert(){ const v = +regler.value; $('zufuhrWert3').textContent = ['keine', 'wenig', 'mittel', 'viel'][v]; $('ut3').textContent = TXT[v]; }
  regler.addEventListener('input', wert); $('neu3').addEventListener('click', neu); wert(); neu();
  /* Wege: ATP oben vom Mitochondrium zum Ribosom, ADP unten zurück */
  const hin = u => [lerp(M.x + 96, RI.x - 62, u), 214 - Math.sin(u*Math.PI)*92], rueck = u => [lerp(RI.x - 62, M.x + 96, u), 300 + Math.sin(u*Math.PI)*92];
  const zelle = (g) => { ctx.beginPath(); for (let i = 0; i <= 90; i++){ const w = i/90*TAU, s = 1 + 0.018*Math.sin(4*w) + 0.012*Math.sin(7*w + 1); ctx.lineTo(488 + Math.sign(Math.cos(w))*Math.abs(Math.cos(w))**0.62*(408 + g)*s, 246 + Math.sign(Math.sin(w))*Math.abs(Math.sin(w))**0.7*(216 + g)*s); } ctx.closePath(); };
  return dt => {
    uhr += dt; const v = +regler.value;
    // Nachschub: neue Glucose kommt durch die Membran, höchstens 4 warten
    naechste -= dt; if (v && naechste <= 0){ naechste = [0, 6.5, 3.2, 1.7][v]; if (zucker.length < 4) zucker.push({x: 20, y: 150 + zufall(-20, 20), a: 0}); }
    zucker.forEach((z, i) => { const zx = i === 0 ? M.x - 92 : 108 - (i % 2)*22, zy = i === 0 ? M.y : 130 + i*42 - 80*(i > 1); z.a = Math.min(1, z.a + dt*2); const d = Math.hypot(zx - z.x, zy - z.y), s = Math.min(d, 70*dt); if (d > 0.5){ z.x += (zx - z.x)/d*s; z.y += (zy - z.y)/d*s; } z.da = d < 3; });
    // Mitochondrium: eine Glucose lädt im Modell sechs ADP auf
    const adp = tok.filter(k => k.ort === 'M');
    if (lade < 1 && zucker[0] && zucker[0].da && adp.length){ zucker.shift(); lade = JE_GLUCOSE; schwund = 0; abbauZahl++; for (let i = 0; i < 6; i++) abfall.push({x: M.x - 40, y: M.y + 34, vx: zufall(-26, -8), vy: zufall(22, 40), l: -i*0.45, co: i % 2}); }
    schwund += dt;
    if (lade >= 1 && adp.length && schwund > 0.42){ schwund = 0; lade--; const k = adp[0]; k.atp = true; k.ort = 'hin'; k.u = 0; k.neu = 1; }
    // Wege
    for (const k of tok){
      k.a += dt; k.neu = Math.max(0, (k.neu || 0) - dt);
      if (k.ort === 'hin'){ const vor = tok.filter(o => o !== k && o.ort === 'hin' && o.u > k.u).reduce((m, o) => Math.min(m, o.u), 1.11); k.u = Math.max(k.u, Math.min(k.u + dt*0.26, vor - 0.105, 1)); }
      if (k.ort === 'rueck'){ k.u += dt*0.26; if (k.u >= 1){ k.ort = 'M'; k.u = 1; } }
    }
    // Ribosom: je Aminosäure ein ATP (im Modell)
    bau -= dt; const reif = tok.filter(k => k.ort === 'hin' && k.u > 0.985)[0];
    if (bau <= 0 && reif){ reif.atp = false; reif.ort = 'rueck'; reif.u = 0; reif.neu = 0.6; bau = 0.62; kette.push(Math.floor(Math.random()*5)); abgelegt++; if (kette.length >= LAENGE){ protein.push({k: kette, x: RI.x + 110, y: 330, t: 0}); kette = [0, 2]; fertig++; } }
    abfall.forEach(m => { m.l += dt; if (m.l > 0){ m.x += m.vx*dt; m.y += m.vy*dt; } }); abfall = abfall.filter(m => m.y < 520);

    hintergrund(ctx);
    zelle(7); ctx.fillStyle = '#c9a227'; ctx.fill(); zelle(0); const g = ctx.createRadialGradient(460, 200, 40, 488, 246, 430); g.addColorStop(0, '#2c5a68'); g.addColorStop(1, '#16343f'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#8a6d12'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'Katabolismus: Abbau', M.x, 62, {aus: 'center', px: 20, farbe: '#ffcf95'}); text(ctx, 'setzt Energie frei', M.x, 86, {aus: 'center', px: 15});
    text(ctx, 'Anabolismus: Aufbau', 710, 62, {aus: 'center', px: 20, farbe: '#cdeb93'}); text(ctx, 'benötigt Energie', 710, 86, {aus: 'center', px: 15});
    const weg = (f, farbe) => { linie(ctx, Array.from({length: 31}, (_, i) => f(i/30)), farbe, 2, [6, 7]); const p = f(0.54), q = f(0.5); pfeilspitze(ctx, ...p, Math.atan2(p[1] - q[1], p[0] - q[0]), farbe, 9); };
    weg(hin, 'rgba(255,207,149,0.6)'); weg(rueck, 'rgba(169,200,234,0.6)');
    // Kopf des Weges beschriften
    const wartet = tok.filter(k => k.ort === 'M').length;            // wartendes ADP braucht den Platz der Beschriftung
    if (wartet < 11) text(ctx, 'ATP bringt Energie', 440, 204, {aus: 'center', px: 15, farbe: '#ffd99a'}); if (wartet < 3) text(ctx, 'ADP + P kehren zurück', 440, 304, {aus: 'center', px: 15, farbe: '#a9c8ea'});
    mito(ctx, M.x, M.y, 0.86, lade >= 1 && adp.length ? 0.7 + 0.3*Math.sin(uhr*9) : 0);
    text(ctx, 'Mitochondrium', M.x + 8, M.y - 68, {aus: 'center', px: 14});
    zucker.forEach(z => glucose(ctx, z.x, z.y, 0.95, z.a)); text(ctx, 'Glucose', 150, 132, {aus: 'center', px: 14});
    abfall.forEach(m => { if (m.l <= 0) return; ctx.globalAlpha = klemm(m.l*3, 0, 1); m.co ? co2(ctx, m.x, m.y, 6) : molekuel(ctx, 'W', m.x, m.y, 7); ctx.globalAlpha = 1; }); text(ctx, 'CO₂ und H₂O', 252, 372, {aus: 'center', px: 14});
    // Ribosom mit mRNA und wachsender Kette
    linie(ctx, Array.from({length: 40}, (_, i) => [RI.x - 84 + i*6.2, RI.y + 26 + Math.sin(i*0.55)*3]), '#e9c46a', 5);
    const rib = (y, a, b, f0, f1) => { const q = ctx.createRadialGradient(RI.x + 16, y - b*0.4, 5, RI.x + 24, y, a); q.addColorStop(0, f0); q.addColorStop(1, f1); ctx.fillStyle = q; ctx.beginPath(); for (let i = 0; i <= 50; i++){ const w = i/50*TAU; ctx.lineTo(RI.x + 24 + Math.cos(w)*a*(1 + 0.05*Math.sin(3*w)), y + Math.sin(w)*b*(1 + 0.06*Math.cos(4*w))); } ctx.fill(); };
    if (bau > 0.35) glut(ctx, RI.x + 24, RI.y, 95, (bau - 0.35)*3);
    rib(RI.y - 12, 62, 38, '#d9c8f2', '#5a3f8c'); rib(RI.y + 47, 50, 20, '#c3adea', '#4a3178'); text(ctx, 'Ribosom', RI.x + 24, RI.y + 88, {aus: 'center', px: 14});
    const KP = i => [RI.x + 40 + i*8.4 + Math.sin(i*0.5)*5, RI.y - 44 - 26*Math.sin(Math.min(1, i/16)*2.3) + Math.sin(i*0.85 + uhr)*7];
    const n = kette.length; linie(ctx, kette.map((_, i) => KP(n - 1 - i)), '#d6e2f0', 2.5); kette.forEach((f, i) => kugel(ctx, ...KP(n - 1 - i), 7.6, F_AS[f]));
    text(ctx, 'wachsendes Protein', 752, 122, {aus: 'center', px: 14});
    for (let i = 0; i < 9; i++) kugel(ctx, 690 + (i*47 % 101) + Math.sin(uhr*0.9 + i*2)*7, 372 + (i*31 % 54) + Math.cos(uhr*1.1 + i)*6, 7.6, F_AS[i % 5]); text(ctx, 'Aminosäuren', 624, 400, {aus: 'center', px: 14});
    protein.forEach((p, j) => { p.t = Math.min(1, p.t + dt); const zx = 826 + (j % 2)*2, zy = 262 + (j % 3)*46; p.x += (zx - p.x)*dt*2; p.y += (zy - p.y)*dt*2; for (let i = 0; i < p.k.length; i++){ const w = i*2.4, r = 3.9*Math.sqrt(i); kugel(ctx, p.x + Math.cos(w)*r, p.y + Math.sin(w)*r, 5.6, F_AS[p.k[i]]); } }); if (protein.length > 3) protein.shift();
    // ATP und ADP
    let wm = 0;
    for (const k of tok){ let p = k.ort === 'hin' ? hin(k.u) : k.ort === 'rueck' ? rueck(k.u) : [M.x + 128 + (wm % 2)*50, M.y + 42 - 15*Math.floor(wm++/2)]; k.x = k.x == null ? p[0] : lerp(k.x, p[0], Math.min(1, dt*9)); k.y = k.y == null ? p[1] : lerp(k.y, p[1], Math.min(1, dt*9)); atpSymbol(ctx, k.x, k.y, 0.72, k.atp, k.atp ? 0.5 + k.neu : 0); if (k.ort === 'rueck') kugel(ctx, k.x + 21, k.y + 9, 3.8, F_P); }
    // Bilanz
    tafel(ctx, 14, 486, 932, 120, 'rgba(8,20,35,0.75)');
    const na = tok.filter(k => k.atp).length;
    text(ctx, 'ATP', 34, 516, {px: 16, farbe: '#ffd99a'}); text(ctx, 'ADP', 34, 552, {px: 16, farbe: '#a9c8ea'});
    for (let i = 0; i < N; i++){ ctx.fillStyle = i < na ? '#f0a02c' : 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(84 + i*23, 505, 19, 22, 4); ctx.fill(); ctx.fillStyle = i < N - na ? '#5f8fc4' : 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(84 + i*23, 541, 19, 22, 4); ctx.fill(); }
    text(ctx, String(na), 418, 517, {px: 18}); text(ctx, String(N - na), 418, 553, {px: 18}); text(ctx, `zusammen immer ${N}`, 84, 586, {px: 14, fett: false});
    [[472, 'Glucose abgebaut', abbauZahl], [640, 'Aminosäuren verknüpft', abgelegt], [826, 'Proteine fertig', fertig]].forEach(([x, s, z]) => { text(ctx, s, x, 516, {px: 14.5, farbe: '#cbd8e6'}); text(ctx, String(z), x, 556, {px: 30}); });
  };
})();

/* ====================================================================== Teil 4 */
const teil4 = (() => {
  const ctx = leinwand('szene4'), regler = $('last4'), knopf = $('regel4'), GES = 6, DAUER = 30;
  /* ATP + ADP = 6 mmol/l. Verbrauch 0,2 … 2,2 mmol/(l·s). Nachbildung steigt mit dem ADP-Gehalt (Hill-Funktion). */
  const VMAX = 3, K = 0.45, RUHE = 0.2, bedarf = l => RUHE + 2*l, nach = d => VMAX*d*d/(d*d + K*K);
  let A = 5.88, regelt = true, zeit = 0, spur = [], uhr = 0, phase = 0, ver = RUHE, bil = RUHE;
  function sagen(){
    const l = +regler.value/100; $('lastWert4').textContent = regler.value + ' %';
    $('ut4').textContent = regelt ? l < 0.1 ? 'Ruhe: Die Zelle braucht wenig ATP und bildet genauso wenig nach. Der ATP-Gehalt bleibt gleich.' : l < 0.6 ? 'Die Muskelzelle arbeitet. ADP steigt leicht an und beschleunigt die Zellatmung. Nachbildung und Verbrauch gleichen sich an.' : 'Starke Belastung: Der Verbrauch ist rund zehnmal so hoch wie in Ruhe. Trotzdem sinkt der ATP-Gehalt nur wenig.'
      : l < 0.05 ? 'Ohne Regelung bleibt die Nachbildung immer auf dem Ruhewert. In Ruhe fällt das nicht auf.' : A < 0.4 ? 'Ohne Regelung ist das ATP aufgebraucht. Die Muskelzelle kann kaum noch arbeiten.' : 'Ohne Regelung steigt die Nachbildung nicht mit. Der ATP-Gehalt sinkt immer weiter.';
    knopf.textContent = regelt ? 'Regelung ausschalten' : 'Regelung einschalten'; knopf.setAttribute('aria-pressed', !regelt);
  }
  regler.addEventListener('input', sagen); knopf.addEventListener('click', () => { regelt = !regelt; sagen(); });
  $('neu4').addEventListener('click', () => { A = 5.88; zeit = 0; spur = []; regelt = true; regler.value = 0; sagen(); }); sagen();
  return dt => {
    uhr += dt; const l = +regler.value/100;
    for (let i = 0; i < 5; i++){ const h = dt/5; ver = bedarf(l)*A/(A + 0.12); bil = (regelt ? nach(GES - A) : Math.min(RUHE, nach(GES - A)*4)); A = klemm(A + (bil - ver)*h, 0, GES); }
    const vorherT = zeit; zeit += dt; if (Math.floor(zeit*5) !== Math.floor(vorherT*5)){ spur.push([zeit, A/GES*100, ver, bil]); spur = spur.filter(s => s[0] > zeit - DAUER); if (!regelt) sagen(); }
    hintergrund(ctx);
    // Muskelfaser: zwei Sarkomere mit Aktin- und Myosinfilamenten, die ineinandergleiten
    text(ctx, 'Muskelzelle (Ausschnitt)', 30, 34, {px: 17});
    const kraft = ver/2.2, ph = phase += dt*(0.35 + 5*kraft), zg = 0.5 - 0.5*Math.cos(ph), hub = (l < 0.03 ? 0.08 : 0.35 + 0.65*Math.sqrt(kraft))*Math.min(1, A/0.5), L = 252 - 62*zg*hub, mx = 296, my = 128;
    ctx.save(); ctx.beginPath(); ctx.roundRect(20, 54, 552, 148, 30); ctx.fillStyle = '#6e2430'; ctx.fill(); ctx.strokeStyle = '#d98a94'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
    for (let s = -2; s <= 1; s++){ const xl = mx + s*L, xr = xl + L, m = (xl + xr)/2;
      for (let r = 0; r < 4; r++){ const y = my - 54 + r*36;
        linie(ctx, [[xl, y], [xl + 100, y]], '#ffc6cc', 3.5); linie(ctx, [[xr, y], [xr - 100, y]], '#ffc6cc', 3.5);
        for (let i = 0; i < 12; i++){ kugel(ctx, xl + 6 + i*8.4, y, 3.4, F_AS[0]); kugel(ctx, xr - 6 - i*8.4, y, 3.4, F_AS[0]); }
        if (r < 3){ const yy = y + 18; linie(ctx, [[m - 66, yy], [m + 66, yy]], '#8fc0f0', 7); for (let i = 0; i < 6; i++) for (const d of [-1, 1]) for (const o of [-1, 1]){ const bx = m + d*(16 + i*10), w = Math.sin(ph*3 + i)*3*Math.min(1, kraft*4 + 0.1); linie(ctx, [[bx, yy + o*3], [bx + d*4 + w, yy + o*10]], '#bfe0ff', 2.4); kugel(ctx, bx + d*4 + w, yy + o*10.5, 2.8, F_AS[1]); } } }
      ctx.strokeStyle = '#ffe3b0'; ctx.lineWidth = 5; ctx.beginPath(); for (let y = 56; y <= 202; y += 9) ctx.lineTo(xr + ((y/9 | 0) % 2 ? 3 : -3), y); ctx.stroke(); }
    ctx.restore();
    Szene.marke(ctx, mx - L/2, my - 36, 330, 34, 'Myosin', true, W); Szene.marke(ctx, mx + 60, my - 54, 440, 34, 'Aktin', true, W);
    // Mitochondrien, ATP-Strom nach oben, ADP-Strom nach unten
    for (const [x, y, s] of [[118, 292, 0.72], [296, 300, 0.76], [474, 292, 0.72]]) mito(ctx, x, y, s, klemm(bil/2.4, 0.05, 1)*(0.75 + 0.25*Math.sin(uhr*6 + x)));
    const zahlS = r => r < 0.03 ? 0 : 1 + Math.round(r*3);
    for (let i = 0; i < zahlS(bil); i++){ const f = (uhr*0.5 + i/zahlS(bil)) % 1; ctx.globalAlpha = Math.sin(f*Math.PI); atpSymbol(ctx, 206 + (i*173 % 200), lerp(262, 178, f), 0.62, true, 0.7); }
    for (let i = 0; i < zahlS(ver); i++){ const f = (uhr*0.5 + 0.4 + i/zahlS(ver)) % 1; ctx.globalAlpha = Math.sin(f*Math.PI); atpSymbol(ctx, 90 + (i*211 % 420), lerp(178, 262, f), 0.62, false); } ctx.globalAlpha = 1;
    text(ctx, 'Mitochondrien', 296, 362, {aus: 'center', px: 14});
    // Regelkreis
    tafel(ctx, 14, 378, 564, 228, 'rgba(8,20,35,0.72)'); text(ctx, regelt ? 'Regelkreis (negative Rückkopplung)' : 'Regelkreis unterbrochen', 32, 400, {px: 16, farbe: regelt ? '#e6eef7' : '#ff9d90'});
    const mehr = Math.abs(bil - ver) > 0.04 ? Math.sign(ver - bil) : 0;
    const kn = [[26, 420, ['ATP-Verbrauch', `${zahl(ver)} mmol/(l·s)`], '#ffb35c'], [328, 420, ['ADP-Gehalt', `${zahl(GES - A, 2)} mmol/l`], '#a9c8ea'], [328, 526, ['Zellatmung', `${zahl(bil)} mmol/(l·s) ATP`], '#ff9f7a'], [26, 526, ['ATP-Gehalt', `${zahl(A, 2)} mmol/l`], '#ffe08a']];
    kn.forEach(([x, y, z, f]) => { ctx.fillStyle = '#12304c'; ctx.strokeStyle = f; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, 232, 58, 9); ctx.fill(); ctx.stroke(); text(ctx, z[0], x + 116, y + 19, {aus: 'center', px: 16, farbe: f}); text(ctx, z[1], x + 116, y + 41, {aus: 'center', px: 15}); });
    const pf = (p, q, an) => { const f = an ? '#dfe8f2' : 'rgba(255,110,90,0.9)', w = Math.atan2(q[1] - p[1], q[0] - p[0]); linie(ctx, [p, q], f, 3, an ? null : [5, 6]); if (an) pfeilspitze(ctx, ...q, w, f, 9); };
    pf([262, 453], [314, 453], true); pf([440, 480], [440, 514], regelt); pf([324, 559], [272, 559], true); if (!regelt) text(ctx, '✕', 440, 497, {aus: 'center', px: 26, farbe: '#ff8a7a'});
    text(ctx, regelt ? 'beschleunigt' : 'wirkt nicht', regelt ? 456 : 462, 497, {px: 14}); text(ctx, 'füllt auf', 293, 543, {aus: 'center', px: 14}); text(ctx, 'erhöht', 291, 437, {aus: 'center', px: 14});
    text(ctx, A < 0.4 ? 'Vorrat ist leer' : mehr > 0 ? 'ATP sinkt' : mehr < 0 ? 'ATP steigt' : 'im Gleichgewicht', 154, 504, {aus: 'center', px: 15, farbe: mehr > 0 ? '#ff9d90' : mehr < 0 ? '#cdeb93' : '#e6eef7'});
    // Verlauf
    const z0 = Math.max(0, zeit - DAUER), xt = [0, 10, 20, 30], P = (d, i) => spur.map(s => [d.X(s[0] - z0), d.Y(s[i])]);
    const d1 = diagramm(ctx, {x: 652, y: 58, w: 268, h: 186, x0: 0, x1: DAUER, ymax: 100, dy: 25, xt, yn: 'ATP-Gehalt in %', xn: 'Zeit in s'});
    ctx.fillStyle = 'rgba(169,207,98,0.16)'; ctx.fillRect(652, d1.Y(100), 268, d1.Y(85) - d1.Y(100)); text(ctx, 'Sollbereich', 912, d1.Y(80), {aus: 'right', px: 13, farbe: '#cdeb93'});
    if (spur.length > 1) linie(ctx, P(d1, 1), '#ffe08a', 3.5);
    const d2 = diagramm(ctx, {x: 652, y: 366, w: 268, h: 150, x0: 0, x1: DAUER, ymax: 3, dy: 1, xt, yn: 'ATP in mmol/(l·s)', xn: 'Zeit in s'});
    if (spur.length > 1){ linie(ctx, P(d2, 2), '#ffb35c', 5); linie(ctx, P(d2, 3), '#ff6f61', 2.5, [6, 4]); }
    linie(ctx, [[628, 580], [654, 580]], '#ffb35c', 5); text(ctx, 'Verbrauch', 662, 580, {px: 13.5}); linie(ctx, [[762, 580], [788, 580]], '#ff6f61', 2.5, [6, 4]); text(ctx, 'Nachbildung', 796, 580, {px: 13.5});
  };
})();

/* ====================================================================== Teil 5 */
const teil5 = (() => {
  const ctx = leinwand('szene5'), regler = $('salz5'), knopf = $('gift5'), DAUER = 60;
  /* Rechenmodell: Volumen V (Ruhewert 1), osmotischer Wert innen als Salzgehalt (Ruhewert 0,3 %).
     Einstrom = P·(innen − außen); die Vakuolen pumpen umso schneller, je stärker V den Ruhewert überschreitet. */
  const INNEN = 0.3, P = 0.167, HUB = 0.15, PMAX = 0.08, PLATZ = 1.55;
  let V, pumpe, vak, zeit, spur, uhr = 0, atp = true, tot = 0, strom = 0;
  const innen = () => INNEN/V;
  function neu(){ V = 1.04; pumpe = 0.05; vak = [{f: 0.2, z: 0}, {f: 0.7, z: 0}]; zeit = 0; spur = []; tot = 0; }
  function sagen(){
    const s = +regler.value, d = s - INNEN; $('salzWert5').textContent = zahl(s, 2) + ' %';
    $('ut5').textContent = tot ? 'Die Zelle ist geplatzt. Ohne ATP konnte sie das eingeströmte Wasser nicht hinauspumpen.'
      : !atp && d < -0.02 ? 'Ohne ATP stehen die Vakuolen still. Wasser strömt weiter ein, die Zelle schwillt an.'
      : d < -0.02 ? 'Außen sind weniger Teilchen gelöst als innen (hypotonische Umgebung). Wasser strömt durch Osmose ein, die pulsierenden Vakuolen pumpen es unter ATP-Verbrauch hinaus.'
      : d < 0.02 ? 'Innen und außen ist der osmotische Wert gleich (isotonische Umgebung). Es strömt kaum noch Wasser ein, die Vakuolen ruhen.'
      : 'Außen sind mehr Teilchen gelöst als innen (hypertonische Umgebung). Die Zelle verliert Wasser und schrumpft. Die Vakuolen können dagegen nichts ausrichten.';
    knopf.textContent = atp ? 'ATP-Bildung hemmen' : 'ATP-Bildung wieder zulassen'; knopf.setAttribute('aria-pressed', !atp);
  }
  regler.addEventListener('input', sagen); knopf.addEventListener('click', () => { atp = !atp; sagen(); });
  $('neu5').addEventListener('click', () => { atp = true; regler.value = 0; neu(); sagen(); }); neu(); sagen();
  const r = wuerfel(77), salz = Array.from({length: 110}, () => ({x: 20 + r()*570, y: 22 + r()*334, n: r()*6})), drin = Array.from({length: 34}, () => ({u: -0.88 + r()*1.76, v: -0.8 + r()*1.6, n: r()*6})), koerner = Array.from({length: 130}, () => ({u: -0.95 + r()*1.9, v: -0.95 + r()*1.9, g: 0.8 + r()*1.8}));
  const CX = 304, CY = 206;
  const halb = (u, unten) => { const b = Math.pow(Math.max(0, 1 - Math.abs(u)**2.5), 0.58); return unten ? b*(1 + 0.12*u)*(1 - 0.34*Math.exp(-(((u + 0.2)/0.2)**2))) : b*(1 + 0.05*u); };
  const punkt = (u, v, a, b) => [CX + u*a, CY + v*b*halb(u, v > 0)];
  const umriss = (a, b) => { const p = []; for (let i = 0; i <= 60; i++) p.push(punkt(-Math.cos(i/60*Math.PI), -1, a, b)); for (let i = 1; i < 60; i++) p.push(punkt(Math.cos(i/60*Math.PI), 1, a, b)); return p; };
  return dt => {
    uhr += dt; const s = +regler.value;
    if (!tot){
      strom = P*(innen() - s); const soll = atp ? klemm((V - 1)*1.25, 0, PMAX) : 0; pumpe += (soll - pumpe)*Math.min(1, dt*3);
      V += (strom - pumpe)*dt;
      for (const k of vak){ if (k.z > 0) k.z = Math.max(0, k.z - dt*2.2); else { k.f += pumpe/2*dt/HUB*2; if (k.f >= 1){ k.f = 0; k.z = 1; } } }
      const alt = zeit; zeit += dt; if (Math.floor(zeit*4) !== Math.floor(alt*4)){ spur.push([zeit, V*100, pumpe/HUB*60]); spur = spur.filter(q => q[0] > zeit - DAUER); }
      if (V > PLATZ){ tot = 0.001; sagen(); }
    } else tot += dt;
    hintergrund(ctx); const wg = ctx.createLinearGradient(0, 12, 0, 396); wg.addColorStop(0, '#1d6076'); wg.addColorStop(1, '#0f3447'); ctx.fillStyle = wg; ctx.beginPath(); ctx.roundRect(12, 12, 584, 384, 10); ctx.fill();
    ctx.save(); ctx.clip();
    const a = 228*Math.pow(V, 0.36), b = 84*Math.pow(V, 0.64), rand = umriss(a, b), aus = tot ? klemm(tot/2.5, 0, 1) : 0;
    const teil = (x, y) => kugel(ctx, x, y, 4.2, ['#ffffff', '#c9b8f0', '#6a50a8']);
    salz.slice(0, Math.round(s/0.6*110)).forEach(q => teil(q.x + Math.sin(uhr + q.n)*5, q.y + Math.cos(uhr*1.2 + q.n)*5));
    ctx.globalAlpha = 1 - 0.75*aus;
    // Wimpern
    ctx.strokeStyle = 'rgba(214,238,210,0.75)'; ctx.lineWidth = 1.4; ctx.beginPath();
    rand.forEach((p, i) => { const q = rand[(i + 1) % rand.length], n = 4; for (let j = 0; j < n; j++){ const x = lerp(p[0], q[0], j/n), y = lerp(p[1], q[1], j/n), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1])/l, ny = -(q[0] - p[0])/l, w = tot ? 0 : Math.sin(uhr*7 - (i*n + j)*0.32)*5; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + nx*7, y + ny*7, x + nx*13 - ny*w, y + ny*13 + nx*w); } }); ctx.stroke();
    // Zellkörper
    ctx.beginPath(); rand.forEach(p => ctx.lineTo(...p)); ctx.closePath();
    const g = ctx.createRadialGradient(CX - 50, CY - 40, 20, CX, CY, a); g.addColorStop(0, '#cfe0a6'); g.addColorStop(0.6, '#93ad66'); g.addColorStop(1, '#5a7336'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = tot ? 'rgba(236,247,214,0.4)' : '#ecf7d6'; ctx.lineWidth = 3.5; if (tot) ctx.setLineDash([26, 18]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(70,92,38,0.4)'; for (const k of koerner){ const p = punkt(k.u, k.v*0.92, a, b); ctx.beginPath(); ctx.arc(...p, k.g, 0, 7); ctx.fill(); }
    // Mundbucht
    const m0 = punkt(-0.2, 1, a, b); ctx.strokeStyle = '#4d652b'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m0[0], m0[1] - 2); ctx.quadraticCurveTo(m0[0] + 8, m0[1] - 20, m0[0] + 28, m0[1] - 27); ctx.stroke(); ctx.lineCap = 'butt';
    // Nahrungsvakuolen und Zellkerne
    [[-0.25, -0.62, 11], [0.3, 0.55, 12], [0.12, -0.7, 9], [0.86, 0.2, 9], [-0.86, 0.1, 8]].forEach(([u, v, q]) => kugel(ctx, ...punkt(u, v, a, b), q, ['#e8d3a0', '#a98542', '#5d431a']));
    const kx = CX + 0.06*a; ctx.save(); ctx.translate(kx, CY - 4); ctx.rotate(-0.25); ctx.scale(1.55, 1); kugel(ctx, 0, 0, 25, ['#d9bfe8', '#8d5fae', '#4b2b66']); ctx.restore(); kugel(ctx, kx + 26, CY + 24, 8, ['#e6d4f0', '#7d4aa0', '#3f1f58']);
    drin.forEach(q => { const p = punkt(q.u, q.v*0.85, a, b), w = aus*170, n = q.n*1.05; teil(p[0] + Math.sin(uhr*0.9 + q.n)*4 + Math.cos(n)*w, p[1] + Math.cos(uhr + q.n)*4 + Math.sin(n)*w*0.7); });
    // pulsierende Vakuolen mit sternförmigen Zufuhrkanälen und Ausstoß nach oben
    vak.forEach((k, i) => {
      const [x, y] = punkt(i ? 0.58 : -0.56, -0.18, a, b), oben = punkt(i ? 0.58 : -0.56, -1, a, b), R = k.z > 0 ? 6 + 18*k.z : 6 + 18*Math.sqrt(k.f), f = k.z > 0 ? 0.3 : 1 - 0.6*k.f;
      ctx.strokeStyle = 'rgba(150,215,255,0.95)'; ctx.lineCap = 'round';
      for (let j = 0; j < 8; j++){ const w = j*Math.PI/4 + 0.2, c = Math.cos(w), n = Math.sin(w); ctx.lineWidth = 2 + 3*f; ctx.beginPath(); ctx.moveTo(x + c*(R + 2), y + n*(R + 2)); ctx.lineTo(x + c*36, y + n*31); ctx.stroke(); } ctx.lineCap = 'butt';
      kugel(ctx, x, y, R, ['#f2fbff', '#8fd0f7', '#2d79b5']);
      if (k.z > 0){ linie(ctx, [[x, y - R + 2], oben], '#8fd0f7', 6); for (let j = 0; j < 7; j++) molekuel(ctx, 'W', oben[0] + Math.sin(j*2.4)*16*(1 - k.z) , oben[1] - 8 - (1 - k.z)*(28 + j*7), 5, j, k.z); }
    });
    ctx.globalAlpha = 1;
    // Wasserstrom durch die Membran (Osmose)
    const st = tot ? 0 : klemm(Math.abs(strom)/0.05, 0, 1.4), rein = strom > 0;
    if (st > 0.08) for (let i = 0; i < 10; i++){
      const u = [-0.8, -0.3, 0.02, 0.3, 0.84, -0.7, 0.05, 0.35, 0.62, -0.42][i], v = i < 5 ? -1 : 1, p = punkt(u, v, a, b), f = (uhr*0.35 + i*0.137) % 1, w = rein ? lerp(46, -16, f) : lerp(-16, 46, f);
      ctx.globalAlpha = Math.sin(f*Math.PI)*klemm(st*1.3, 0.3, 1); molekuel(ctx, 'W', p[0], p[1] + v*w, 6.5, i); ctx.globalAlpha = 0.75*klemm(st, 0.3, 1); const da = v*(rein ? -1 : 1);
      linie(ctx, [[p[0] + 17, p[1] + v*(rein ? 38 : 14)], [p[0] + 17, p[1] + v*(rein ? 20 : 32)]], '#8fd0f7', 3); pfeilspitze(ctx, p[0] + 17, p[1] + v*(rein ? 20 : 32), da*Math.PI/2, '#8fd0f7', 8); ctx.globalAlpha = 1;
    }
    ctx.restore();
    text(ctx, 'Pantoffeltierchen (Paramecium)', 28, 34, {px: 17});
    if (!tot){ const v0 = punkt(-0.56, -0.18, a, b); Szene.marke(ctx, v0[0], v0[1] + 6, 40, 346, 'pulsierende Vakuole', true, W); Szene.marke(ctx, kx, CY + 4, 262, 346, 'Zellkern', true, W); Szene.marke(ctx, ...punkt(0.55, 1, a, b), 440, 346, 'Zellmembran', true, W); }
    else text(ctx, 'Zelle geplatzt', CX, 356, {aus: 'center', px: 20, farbe: '#ffb3a8'});
    teil(34, 376); text(ctx, 'gelöstes Teilchen', 45, 377, {px: 13.5}); molekuel(ctx, 'W', 190, 374, 5.5); text(ctx, 'Wasser', 204, 377, {px: 13.5});
    // Werte
    tafel(ctx, 14, 408, 582, 198, 'rgba(8,20,35,0.72)');
    const balken = (y, n, v, max, f, z) => { text(ctx, n, 32, y, {px: 15}); ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.beginPath(); ctx.roundRect(262, y - 10, 210, 20, 4); ctx.fill(); ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(262, y - 10, Math.max(3, 210*klemm(v/max, 0, 1)), 20, 4); ctx.fill(); text(ctx, z, 484, y + 1, {px: 15}); };
    const ci = tot ? s : innen();
    balken(434, 'osmotischer Wert außen', s, 0.6, '#c9b8f0', zahl(s, 2) + ' % Salz'); balken(470, 'osmotischer Wert innen', ci, 0.6, '#a98be0', tot ? '–' : zahl(ci, 2) + ' % Salz');
    balken(506, rein ? 'Wassereinstrom' : 'Wasserausstrom', tot ? 0 : Math.abs(strom), 0.06, '#8fd0f7', tot ? '–' : zahl(Math.abs(strom)*6000/100, 1) + ' je min');
    balken(542, 'Pumpleistung der Vakuolen', tot ? 0 : pumpe, 0.06, '#5fb0ea', tot ? '–' : zahl(pumpe*60, 1) + ' je min'); balken(578, 'ATP-Verbrauch der Vakuolen', tot ? 0 : pumpe, 0.06, '#f0a02c', !atp ? 'kein ATP' : pumpe > 0.035 ? 'hoch' : pumpe > 0.006 ? 'mittel' : 'sehr gering');
    const z0 = Math.max(0, zeit - DAUER), xt = [0, 20, 40, 60], Q = (d, i) => spur.map(q => [d.X(q[0] - z0), d.Y(q[i])]);
    const d1 = diagramm(ctx, {x: 668, y: 58, w: 252, h: 186, x0: 0, x1: DAUER, ymax: 160, dy: 40, xt, yn: 'Zellvolumen in %', xn: 'Zeit in s'});
    ctx.fillStyle = 'rgba(169,207,98,0.18)'; ctx.fillRect(668, d1.Y(110), 252, d1.Y(90) - d1.Y(110)); text(ctx, 'Sollbereich', 912, d1.Y(80), {aus: 'right', px: 13, farbe: '#cdeb93'}); if (spur.length > 1) linie(ctx, Q(d1, 1), '#d4efa0', 3.5);
    const d2 = diagramm(ctx, {x: 668, y: 366, w: 252, h: 172, x0: 0, x1: DAUER, ymax: 30, dy: 10, xt, yn: 'Entleerungen je Minute', xn: 'Zeit in s'}); if (spur.length > 1) linie(ctx, Q(d2, 2), '#8fd0f7', 3.5);
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4, 5: teil5});
}
