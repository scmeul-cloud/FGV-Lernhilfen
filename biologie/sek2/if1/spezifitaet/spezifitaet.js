/* Spezifität der Enzyme
   Teil 1  Schlüssel-Schloss-Prinzip: Saccharase und drei Zweifachzucker
   Teil 2  Induzierte Passform: Hexokinase umschließt Glucose
   Teil 3  Wirkungsspezifität: ein Substrat, drei Enzyme, drei Produkte
   Zucker sind Symbole (Glucose Sechseck, Fructose Fünfeck, Galactose Sechseck mit Höcker), keine Molekülmodelle. */
{
const A = 40;                                          // Radius eines Zuckerrings
const BLAU = ['#b9dcff', '#4d97e0', '#1b4f8c'], VIOLETT = ['#ecd2ff', '#a468d6', '#54287a'], TUERKIS = ['#c8f7ef', '#36b3a1', '#10584d'], GOLD = ['#fff0b8', '#f2b632', '#8a5a08'], ROSA = ['#ffd6e2', '#dd6f95', '#7a2a47'];
const vieleck = (n, start, r) => Array.from({length: n}, (_, i) => [Math.cos(start + i*2*Math.PI/n)*r, Math.sin(start + i*2*Math.PI/n)*r]);
const RING = {
  Glucose:   {p: vieleck(6, 0, A), f: BLAU},
  Fructose:  {p: vieleck(5, Math.PI/2, A), f: VIOLETT},
  Galactose: {p: vieleck(6, 0, A), f: TUERKIS, hoecker: 17},
  Lacton:    {p: vieleck(6, 0, A), f: ROSA}
};
/* untere Kante eines Rings an der Stelle x (y nach unten), rand = Abstand rundum */
function unterkante(art, x, rand = 0){
  const R = RING[art], q = R.p.map(([a, b]) => [a*(1 + rand/A), b*(1 + rand/A)]); let y = -1e9;
  q.forEach((a, i) => { const b = q[(i + 1) % q.length], [u, v] = a[0] < b[0] ? [a, b] : [b, a]; if (x >= u[0] && x <= v[0] && v[0] > u[0]) y = Math.max(y, lerp(u[1], v[1], (x - u[0])/(v[0] - u[0]))); });
  if (R.hoecker){ const r = R.hoecker + rand; if (Math.abs(x) < r) y = Math.max(y, A*0.866 + Math.sqrt(r*r - x*x)*0.9); }
  return y;
}
const LAGE = 43;                                       // Ringe eines Zweifachzuckers liegen bei -LAGE und +LAGE
const unten2 = ([l, r], x, rand) => Math.max(unterkante(l, x + LAGE, rand), unterkante(r, x - LAGE, rand), Math.abs(x) < 14 ? 0 : -1e9);

function ring(ctx, art, x, y, o = {}){                  // o: {rot, s, alpha, name}
  const R = RING[art], s = o.s || 1; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.globalAlpha *= o.alpha ?? 1;
  const form = k => { ctx.beginPath(); R.p.forEach(([a, b], i) => i ? ctx.lineTo(a*k, b*k) : ctx.moveTo(a*k, b*k)); ctx.closePath(); };
  if (R.hoecker) kugel(ctx, 0, A*0.866, R.hoecker, R.f);
  const g = ctx.createLinearGradient(-A*0.6, -A, A*0.5, A); g.addColorStop(0, R.f[0]); g.addColorStop(0.45, R.f[1]); g.addColorStop(1, R.f[2]);
  form(0.95); ctx.fillStyle = g; ctx.strokeStyle = R.f[2]; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill();
  form(0.78); const h = ctx.createLinearGradient(0, -A, 0, A*0.3); h.addColorStop(0, 'rgba(255,255,255,0.45)'); h.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = h; ctx.fill();
  if (art === 'Lacton'){ kugel(ctx, A*0.98, -A*0.3, 11, F_O); }
  ctx.rotate(-(o.rot || 0)); text(ctx, o.name || (art === 'Lacton' ? 'Lacton' : art), 0, 1, {aus: 'center', px: art === 'Galactose' ? 13 : 14, farbe: '#fff'}); ctx.restore();
}
function phosphat(ctx, x, y, r = 14){ kugel(ctx, x, y, r, GOLD); text(ctx, 'P', x, y + 1, {aus: 'center', px: r, farbe: '#3d2700'}); }
/* ATP als Kette: n Phosphatgruppen nach unten, oben das Adenosin */
function atp(ctx, x, y, n, s = 1){                      // (x, y) = Platz der untersten von drei Phosphatgruppen
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  linie(ctx, [[0, n === 3 ? 0 : -27], [0, -84]], '#d9a83a', 5);
  const g = ctx.createLinearGradient(-30, -110, 30, -70); g.addColorStop(0, '#ffd0b8'); g.addColorStop(0.5, '#e0764a'); g.addColorStop(1, '#7c3315');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-40, -110, 80, 32, 14); ctx.fill(); text(ctx, 'Adenosin', 0, -93, {aus: 'center', px: 13.5, farbe: '#fff'});
  for (let i = 3 - n; i < 3; i++) phosphat(ctx, 0, -27*i); ctx.restore();
}
function wasser(ctx, x, y, alpha = 1){ molekuel(ctx, 'W', x, y, 13, 0, alpha); }

/* Enzymkörper aus dicht gepackten Kugeln mit ausgeschnittener Tasche.
   o: {rx, ry, saat, farben, loch(c): Pfad der Tasche füllen, innen(x, y): liegt in der Tasche, rand: Punkte der Taschenwand, teil: nur diese Seite} */
function koerper(o){
  const g = Math.max(o.rx, o.ry) + 24, c = document.createElement('canvas'); c.width = c.height = 4*g; c.g = g;
  const x = c.getContext('2d'); x.scale(2, 2); x.translate(g, g);
  const w = wuerfel(o.saat), umriss = a => 1 + 0.045*Math.sin(3*a + o.saat) + 0.03*Math.sin(5*a + 1), pkt = [], ab = o.abstand || 19;
  for (let i = 0; i < 9000; i++){
    const a = w()*2*Math.PI, d = Math.sqrt(w())*umriss(a), p = {x: Math.cos(a)*d*(o.rx - 9), y: Math.sin(a)*d*(o.ry - 9), z: w(), f: Math.floor(w()*3)};
    if (!o.innen(p.x, p.y) && pkt.every(q => (p.x - q.x)**2 + (p.y - q.y)**2 > ab*ab)) pkt.push(p);
  }
  x.save();
  if (o.teil){ x.beginPath(); const s = o.teil; x.moveTo(-s*2*g, -2*g); x.lineTo(0, -2*g); x.lineTo(0, 40); x.bezierCurveTo(0, 70, s*60, 60, s*70, 2*g); x.lineTo(-s*2*g, 2*g); x.closePath(); x.clip(); }
  x.fillStyle = o.farben[0][2]; x.beginPath(); for (const p of pkt){ x.moveTo(p.x, p.y); x.arc(p.x, p.y, ab*0.95, 0, 7); } x.fill();
  pkt.sort((a, b) => a.z - b.z); for (const p of pkt) kugel(x, p.x, p.y, ab*(0.66 + 0.16*p.z), o.farben[p.f]);
  for (const [a, b] of o.rand) if (Math.hypot(a/o.rx, b/o.ry) < 0.95*umriss(Math.atan2(b/o.ry, a/o.rx))) kugel(x, a, b, 10, F_AZ);
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; o.loch(x); x.restore();
  return c;
}
const stempel = (ctx, b, x, y, rot = 0, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.drawImage(b, -b.g, -b.g, 2*b.g, 2*b.g); ctx.restore(); };
/* Tasche, die nach oben offen ist: boden(x) liefert die Tiefe oder null */
function offeneTasche(boden, halb, ty){
  const kante = []; for (let x = -halb; x <= halb; x += 1){ const y = boden(x); if (y > -1e8) kante.push([x, ty + y]); }
  const [l, r] = [kante[0], kante.at(-1)], rand = [];
  let letzt = null; for (const [x, y] of [...Array.from({length: 12}, (_, i) => [l[0], l[1] - 90 + i*8]), ...kante, ...Array.from({length: 12}, (_, i) => [r[0], r[1] - 2 - i*8])]){
    if (letzt && Math.hypot(x - letzt[0], y - letzt[1]) < 14) continue; letzt = [x, y];
    const seite = x <= l[0] + 1 ? [-7, 0] : x >= r[0] - 1 ? [7, 0] : [0, 7]; rand.push([x + seite[0], y + seite[1]]); }
  return {rand, innen: (x, y) => x > l[0] - 4 && x < r[0] + 4 && y < (kante[Math.round(klemm(x - l[0], 0, kante.length - 1))][1]) + 4,
    loch: c => { c.beginPath(); c.moveTo(l[0], -400); kante.forEach(p => c.lineTo(...p)); c.lineTo(r[0], -400); c.closePath(); c.fill(); }};
}
function liste(ctx, x, y, b, eintraege, an){
  eintraege.forEach((s, i) => { const z = y + i*34; ctx.fillStyle = i === an ? 'rgba(240,136,62,0.94)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(x, z - 14, b, 29, 5); ctx.fill(); text(ctx, `${i + 1}   ${s}`, x + 14, z + 1, {px: 15, farbe: i === an ? '#1b1207' : '#cbd8e6'}); });
}
function zeichen(ctx, x, y, ja){                        // Haken oder Kreuz
  ctx.fillStyle = ja ? '#3f8f3a' : '#b8372b'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
  linie(ctx, ja ? [[x - 6, y], [x - 1.5, y + 5], [x + 6, y - 5]] : [[x - 5, y - 5], [x + 5, y + 5]], '#fff', 3); if (!ja) linie(ctx, [[x + 5, y - 5], [x - 5, y + 5]], '#fff', 3);
}
function leuchten(ctx, x, y, r, st){ if (st <= 0) return; const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(255,226,130,${0.75*st})`); g.addColorStop(1, 'rgba(255,226,130,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
const phase = (t, a, b) => glatt((t - a)/(b - a));

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), EX = 310, EY = 408, TY = -78, TE = 10;
  const ZUCKER = {Saccharose: ['Glucose', 'Fructose'], Maltose: ['Glucose', 'Glucose'], Lactose: ['Galactose', 'Glucose']};
  const PASST = ZUCKER.Saccharose, HALB = LAGE + A + 6, boden = x => unten2(PASST, x, 3);
  const tasche = offeneTasche(boden, HALB, TY), bild = koerper({rx: 214, ry: 172, saat: 7, farben: F_ENZ, ...tasche});
  /* Berührpunkt: wie tief ein Zucker in die Tasche rutschen kann und wo er anstößt */
  const tief = Z => { let y = 1e9, o = 0; for (let x = -HALB; x <= HALB; x++){ const a = unten2(Z, x, 0), b = boden(x), d = (b > -1e8 ? b : -40) - a; if (a > -1e8 && d < y - 0.01){ y = d; o = x; } } return {y, x: o, u: unten2(Z, o, 0)}; };
  let art = 'Saccharose';
  const S_JA = ['Annäherung', 'Substrat passt', 'Enzym-Substrat-Komplex', 'Spaltung mit Wasser', 'Produkte werden frei'], S_NEIN = ['Annäherung', 'passt nicht', 'kein Komplex', 'keine Reaktion', 'Zucker bleibt unverändert'];
  const T_JA = ['Saccharose bewegt sich zufällig auf das Enzym Saccharase zu.', 'Die Form der Saccharose passt genau in das aktive Zentrum, wie ein Schlüssel in ein Schloss.', 'Der Enzym-Substrat-Komplex ist entstanden. Die Bindung zwischen den beiden Ringen wird gelockert.', 'Ein Wassermolekül wird eingebaut, die Bindung zwischen Glucose und Fructose wird gespalten.', 'Glucose und Fructose verlassen das aktive Zentrum. Das Enzym ist unverändert.'];
  const T_NEIN = {Maltose: ['Maltose besteht aus zwei Glucose-Ringen. Sie bewegt sich auf das Enzym zu.', 'Der rechte Ring der Maltose passt nicht in die Vertiefung für Fructose.', 'Es kann kein Enzym-Substrat-Komplex entstehen.', 'Ohne passende Bindung findet keine Reaktion statt.', 'Die Maltose entfernt sich unverändert wieder. Für sie gibt es ein eigenes Enzym, die Maltase.'],
    Lactose: ['Lactose besteht aus Galactose und Glucose. Sie bewegt sich auf das Enzym zu.', 'Beide Ringe der Lactose passen nicht genau in das aktive Zentrum.', 'Es kann kein Enzym-Substrat-Komplex entstehen.', 'Ohne passende Bindung findet keine Reaktion statt.', 'Die Lactose entfernt sich unverändert wieder. Für sie gibt es ein eigenes Enzym, die Lactase.']};
  const st = t => t < 2 ? 0 : t < 3.4 ? 1 : t < 4.8 ? 2 : t < 6.6 ? 3 : 4;
  const a = ablauf({regler: 'weg1', knopf: 'play1', ende: TE, tempo: 0.95, beiWert: t => { const i = st(t); $('ut1').textContent = art === 'Saccharose' ? T_JA[i] : T_NEIN[art][i]; $('wegWert1').textContent = 'Schritt ' + (i + 1); }});
  const waehlen = z => { art = z; document.querySelectorAll('[data-zucker]').forEach(b => { const an = b.dataset.zucker === z; b.setAttribute('aria-pressed', an); b.classList.toggle('on', an); }); };
  document.querySelectorAll('[data-zucker]').forEach(b => b.addEventListener('click', () => { waehlen(b.dataset.zucker); a.start(); }));
  waehlen(art); a.setzen(0);
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t, Z = ZUCKER[art], ja = art === 'Saccharose';
    hintergrund(ctx);
    const stoss = tief(Z), y1 = EY + TY + stoss.y, ruhe = EY + TY, wackel = Math.sin(uhr*2.2)*3;
    leuchten(ctx, EX, ruhe, 170, ja ? Math.min(phase(t, 3, 3.6), 1 - phase(t, 6, 6.8)) : 0);
    stempel(ctx, bild, EX, EY);
    let x = EX, y, rot = 0, spalt = 0, offen = 0;
    if (t < 2){ x = EX + lerp(-120, 0, phase(t, 0, 2)); y = lerp(66, 150, phase(t, 0, 2)) + wackel; rot = lerp(-0.5, 0, phase(t, 0.4, 2)); }
    else if (ja){ y = lerp(150 + wackel, ruhe, phase(t, 2, 3.2)); offen = phase(t, 5, 5.7); spalt = phase(t, 6.4, 8.6); }
    else { const h = phase(t, 2, 2.9), w = phase(t, 5.6, 8.4); y = lerp(lerp(150 + wackel, y1, h), 84 + wackel, w); x = EX + w*130; rot = (t > 2.9 && t < 5.6 ? Math.sin((t - 2.9)*7)*0.045 : 0) + 0.5*w; }
    // Zucker: zwei Ringe mit Sauerstoffbrücke
    const [c, s] = [Math.cos(rot), Math.sin(rot)], g = 5*offen, l = [-LAGE - g, 0], r = [LAGE + g, 0];
    const L = [x + l[0]*c - spalt*70, y + l[0]*s - spalt*190], R = [x + r[0]*c + spalt*95, y + r[0]*s - spalt*215];
    if (offen < 1){ ctx.globalAlpha = 1 - offen; linie(ctx, [L, R], '#e7eef6', 8); kugel(ctx, x + 16*s, y - 16*c, 12, F_O); linie(ctx, [[x - 6, y - 2], [x + 6, y - 2]], '#e7eef6', 4); ctx.globalAlpha = 1; }
    ring(ctx, Z[0], ...L, {rot: rot - spalt*0.4}); ring(ctx, Z[1], ...R, {rot: rot + spalt*0.4});
    if (ja && t > 3.4 && offen < 1){ const f = phase(t, 3.6, 5); wasser(ctx, lerp(560, EX, f), lerp(120, ruhe - 44, f), 1 - offen); if (t < 5) Szene.marke(ctx, lerp(560, EX, f) + 12, lerp(120, ruhe - 44, f) - 8, lerp(585, EX + 80, f), lerp(84, ruhe - 88, f), 'Wasser', true, W); }
    if (!ja && t > 2.8 && t < 5.8){                    // Stelle, an der der Zucker anstößt
      const p = 0.5 + 0.5*Math.sin(uhr*6); ctx.strokeStyle = `rgba(255,96,80,${0.6 + 0.4*p})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(EX + stoss.x, y1 + stoss.u, 13 + 4*p, 0, 7); ctx.stroke();
      Szene.marke(ctx, EX + stoss.x + 9, y1 + stoss.u - 10, 436, y1 - 84, 'stößt hier an', true, W); zeichen(ctx, 420, y1 - 84, false); }
    if (ja && t > 3.2 && t < 4.8) zeichen(ctx, EX + 150, ruhe - 56, true);
    Szene.marke(ctx, EX - 60, EY + 104, 26, 592, 'Enzym Saccharase', true, W);
    Szene.marke(ctx, EX + 62, EY + TY + 34, 470, 560, 'aktives Zentrum', true, W);
    if (t < 1.7) Szene.marke(ctx, x + 50*c, y + 50*s - 20, 340, 30, art, true, W);
    // rechte Seite: Übersicht
    ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(610, 20, 334, 212, 8); ctx.fill();
    text(ctx, art, 628, 48, {px: 20, farbe: '#ffd7ae'}); text(ctx, `${Z[0]} + ${Z[1]}`, 628, 76, {px: 15});
    ctx.save(); ctx.translate(777, 134); ctx.scale(0.86, 0.86); linie(ctx, [[-LAGE, 0], [LAGE, 0]], '#e7eef6', 8); kugel(ctx, 0, -16, 12, F_O); ring(ctx, Z[0], -LAGE, 0); ring(ctx, Z[1], LAGE, 0); ctx.restore();
    zeichen(ctx, 642, 206, ja); text(ctx, ja ? 'wird von Saccharase gespalten' : 'wird von Saccharase nicht gespalten', 664, 207, {px: 15});
    liste(ctx, 610, 272, 334, ja ? S_JA : S_NEIN, st(t));
    if (ja){ text(ctx, 'Saccharose + Wasser', 628, 462, {px: 16}); text(ctx, '→ Glucose + Fructose', 628, 488, {px: 16}); } else text(ctx, 'keine Reaktion', 628, 466, {px: 16, farbe: '#ffb3a8'});
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), EX = 310, EY = 386, TY = -40, AN = 0.27, HY = 128, TE = 10, PX = 17;
  // Tasche: Sechseck der Glucose und ein Schacht für ATP, beides nach dem Schließen ganz umschlossen
  const k = 1 + 4/A, hex = vieleck(6, 0, A*k).map(([x, y]) => [x, y + TY]);
  const inHex = (x, y, z = 0) => { const a = Math.abs(x), b = Math.abs(y - TY), r = A*k + z; return b < r*0.866 && a < r - b*0.577; };
  const schacht = z => [PX - 17 - z, PX + 17 + z];
  const form = {innen: (x, y) => inHex(x, y, 3) || (x > schacht(3)[0] && x < schacht(3)[1] && y < TY),
    loch: c => { c.beginPath(); hex.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); c.fillRect(PX - 17, -400, 34, 400 + TY - 8); },
    rand: [...hex.flatMap((p, i) => { const q = hex[(i + 1) % 6]; return [0, 1/3, 2/3].map(f => [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]); }).map(([x, y]) => [x*1.14, TY + (y - TY)*1.14]).filter(([x, y]) => !(y < TY && x > -6 && x < 38)), ...[0, 1, 2, 3].map(i => [PX + 25, TY - 58 - i*17])]};
  const links = koerper({rx: 190, ry: 170, saat: 21, farben: F_ENZ, ...form, teil: 1}), rechts = koerper({rx: 190, ry: 170, saat: 21, farben: F_ENZ, ...form, teil: -1});
  const TITEL = ['Enzym ist geöffnet', 'Glucose bindet', 'Enzym schließt sich', 'Phosphat wird übertragen', 'Enzym öffnet sich'];
  const TEXTE = ['Vor der Bindung ist die Hexokinase geöffnet. Das aktive Zentrum passt noch nicht genau zur Glucose.', 'Glucose lagert sich in der Spalte zwischen den beiden Hälften an.', 'Die Bindung verändert die Form des Enzyms. Beide Hälften klappen zusammen, jetzt passt das aktive Zentrum genau. Auch ATP bindet.', 'Eine Phosphatgruppe geht vom ATP auf die Glucose über. Das Wasser der Umgebung bleibt dabei ausgeschlossen.', 'Glucose-6-phosphat und ADP werden frei. Das Enzym hat wieder seine ursprüngliche Form.'];
  const st = t => t < 1 ? 0 : t < 2.6 ? 1 : t < 5.2 ? 2 : t < 6.8 ? 3 : 4;
  const a = ablauf({regler: 'weg2', knopf: 'play2', ende: TE, tempo: 0.85, beiWert: t => { $('ut2').textContent = TEXTE[st(t)]; $('wegWert2').textContent = 'Schritt ' + (st(t) + 1); }}); a.setzen(0);
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t;
    hintergrund(ctx);
    const zu = Math.min(0.45*phase(t, 2.5, 3.5) + 0.55*phase(t, 4.3, 5.2), 1 - phase(t, 6.8, 7.8)), w = AN*(1 - zu) + Math.sin(uhr*1.6)*0.008*(1 - zu);
    const gl = [lerp(150, EX, phase(t, 0.3, 2.4)), lerp(70, EY + TY, phase(t, 0.9, 2.5))], raus = phase(t, 7.7, 9.8), ueber = phase(t, 5.5, 6.5);
    const A0 = [560, 150], A1 = [EX + PX, EY + TY - 58], an = phase(t, 3, 4.5), ax = lerp(lerp(A0[0], A1[0], phase(t, 2.8, 3.9)), 540, raus), ay = lerp(lerp(A0[1], A1[1], an), 150, raus);
    leuchten(ctx, EX, EY + TY, 190, Math.min(phase(t, 5, 5.6), 1 - phase(t, 6.4, 7)));
    const hx = lerp(gl[0], 130, raus), hy = lerp(gl[1], 92, raus) + (t < 0.9 ? Math.sin(uhr*2)*3 : 0);
    const haelfte = (b, r) => { ctx.save(); ctx.translate(EX, EY + HY); ctx.rotate(r); ctx.drawImage(b, -b.g, -HY - b.g, 2*b.g, 2*b.g); ctx.restore(); };
    ring(ctx, 'Glucose', hx, hy);
    atp(ctx, ax, ay, ueber > 0 ? 2 : 3);
    if (ueber > 0){ const px = lerp(A1[0], EX + PX, ueber), py = lerp(A1[1], EY + TY - 44, ueber); phosphat(ctx, px + hx - EX, py + hy - EY - TY); }
    haelfte(links, -w); haelfte(rechts, w);
    // Beschriftung
    if (t < 1) Szene.marke(ctx, hx - 20, hy + 22, 40, 150, 'Glucose (Substrat)', true, W);
    Szene.marke(ctx, ax + 36, ay - 104, ax + 58, ay - 126, ueber >= 1 ? 'ADP' : 'ATP', true, W);
    if (t > 8.8) Szene.marke(ctx, hx - 10, hy + 26, 30, 166, 'Glucose-6-phosphat', true, W);
    Szene.marke(ctx, EX - 70, EY + 110, 26, 592, 'Enzym Hexokinase', true, W);
    if (zu < 0.05 && t < 2) Szene.marke(ctx, EX + 48, EY + TY + 30, 470, 566, 'aktives Zentrum (offen)', true, W);
    if (zu > 0.95) Szene.marke(ctx, EX + 48, EY + TY + 24, 470, 566, 'aktives Zentrum (passt genau)', true, W);
    // rechts: Ablauf und Vergleich der Form
    liste(ctx, 640, 226, 304, TITEL, st(t));
    ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(640, 396, 304, 66, 8); ctx.fill();
    text(ctx, 'Glucose + ATP', 656, 416, {px: 16}); text(ctx, '→ Glucose-6-phosphat + ADP', 656, 442, {px: 16});
    text(ctx, 'Passform', 656, 492, {px: 14}); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(736, 484, 196, 16, 5); ctx.fill(); ctx.fillStyle = zu > 0.95 ? '#a9cf62' : '#f0a03e'; ctx.beginPath(); ctx.roundRect(736, 484, 40 + 156*zu, 16, 5); ctx.fill();
  };
})();

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const ctx = leinwand('szene3'), TE = 10, EY = 392, TY = -58, s = 0.8;
  const GRUEN = F_ENZ, PETROL = [['#c9eef0', '#4aa3ad', '#174a52'], ['#b8e3e6', '#3b919c', '#123f47'], ['#d9f5f6', '#5fb4bd', '#1c565e']], PFLAUME = [['#e6d3ee', '#9a75b3', '#452b58'], ['#dac3e5', '#8a64a4', '#3a2349'], ['#efe1f5', '#ab8ac2', '#523569']];
  const tasche = offeneTasche(x => unterkante('Glucose', x, 3), A + 6, TY);
  const E = [
    {x: 164, name: 'Hexokinase', f: GRUEN, saat: 3, co: 'ATP', gl: ['Glucose + ATP', '→ Glucose-6-phosphat + ADP']},
    {x: 480, name: 'Glucose-Oxidase', f: PETROL, saat: 12, co: 'O2', gl: ['Glucose + Sauerstoff', '→ Gluconolacton + H₂O₂']},
    {x: 796, name: 'Glucose-Isomerase', f: PFLAUME, saat: 31, co: null, gl: ['Glucose', '→ Fructose']}
  ].map(e => ({...e, bild: koerper({rx: 146, ry: 128, saat: e.saat, farben: e.f, ...tasche})}));
  const TEXTE = ['Drei verschiedene Enzyme, aber überall dasselbe Substrat: Glucose.', 'Glucose passt in das aktive Zentrum aller drei Enzyme.', 'Jedes Enzym führt mit der Glucose eine andere Reaktion durch.', 'Es entstehen drei verschiedene Produkte. Jedes Enzym ist wirkungsspezifisch.'];
  const st = t => t < 1 ? 0 : t < 3.6 ? 1 : t < 6 ? 2 : 3;
  const a = ablauf({regler: 'weg3', knopf: 'play3', ende: TE, tempo: 1, beiWert: t => { $('ut3').textContent = TEXTE[st(t)]; $('wegWert3').textContent = 'Schritt ' + (st(t) + 1); }}); a.setzen(0);
  let uhr = 0;
  return dt => {
    a.schritt(dt); uhr += dt; const t = a.t;
    hintergrund(ctx);
    const rein = phase(t, 1, 3.2), um = phase(t, 4.6, 5.6), raus = phase(t, 6.4, 8.8), ruhe = EY + TY*s;
    E.forEach((e, i) => {
      ctx.fillStyle = 'rgba(8,20,35,0.4)'; ctx.beginPath(); ctx.roundRect(e.x - 152, 14, 304, 592, 8); ctx.fill();
      text(ctx, e.name, e.x, 40, {aus: 'center', px: 19, farbe: e.f[0][0]});
      leuchten(ctx, e.x, ruhe, 130, Math.min(phase(t, 4, 4.6), 1 - phase(t, 5.8, 6.4)));
      stempel(ctx, e.bild, e.x, EY, 0, s);
      const y = lerp(lerp(126 + Math.sin(uhr*2 + i)*3, ruhe, rein), 160 + Math.sin(uhr*2 + i)*3*raus, raus), x = e.x - 62*(1 - rein) - (e.co ? 62*raus : 0);
      // zweiter Reaktionspartner
      const cr = phase(t, 2.4, 4), cx = lerp(e.x + 84, e.x + 40, cr) + 46*raus;
      if (i === 0){ const by = lerp(lerp(176, ruhe - 24, cr), 176, raus); atp(ctx, cx - 4, by - 6, um > 0.5 ? 2 : 3, 0.72); }
      if (i === 1){ const by = lerp(lerp(150, ruhe - 44, cr), 150, raus); um < 0.5 ? molekuel(ctx, 'O2', cx, by, 13, 0.6) : molekuel(ctx, 'S', cx, by, 13, 0.3); if (t < 2.4 || raus > 0.95) text(ctx, um < 0.5 ? 'O₂' : 'H₂O₂', cx, by + 36, {aus: 'center', px: 15}); }
      const nach = ['Glucose', 'Lacton', 'Fructose'][i];
      if (um < 1) ring(ctx, 'Glucose', x, y, {s, alpha: 1 - (i ? um : 0)});
      if (um > 0 && i) ring(ctx, nach, x, y, {s, alpha: um});
      if (i === 0 && um > 0){ if (um >= 1) ring(ctx, 'Glucose', x, y, {s}); phosphat(ctx, lerp(cx - 4, x + 26, um), lerp(ruhe - 30, y - 33, um), 11); }
      ctx.fillStyle = 'rgba(8,20,35,0.75)'; ctx.beginPath(); ctx.roundRect(e.x - 140, 530, 280, 62, 6); ctx.fill();
      text(ctx, e.gl[0], e.x, 548, {aus: 'center', px: 15.5}); text(ctx, e.gl[1], e.x, 574, {aus: 'center', px: 15.5, farbe: um > 0.5 ? '#ffd7ae' : 'rgba(230,238,247,0.35)'});
    });
  };
})();

/* ====================================================================== Teil 4: Lactase und Glucose-Teststreifen */
const teil4 = (() => {
  const KL = [214, 230, 244, 0.34], MI = [246, 244, 236, 0.97];
  const G = [['1', 'Lactose', KL], ['2', 'Saccharose', KL], ['3', 'Maltose', KL], ['4', 'Milch', MI], ['5', 'Wasser', KL]].map(([name, z, farbe], i) => ({name, inhalt: [z, '+ Lactase'], bild: () => ({farbe, truebe: i === 3 ? 1 : 0.1})}));
  const GELB = [240, 214, 60], GRUEN = [28, 122, 84], zu = t => 1 - Math.exp(-t/3.2), wert = (i, t) => i === 0 ? zu(t) : i === 3 ? 0.92*zu(t) : 0;
  return versuch({nr: 4, ende: 10, tempo: 0.9, einheit: t => zahl(t, 1) + ' min', stufen: [[0.05, 'In allen Gläsern ist Lactase. Zu Beginn zeigt kein Teststreifen Glucose an, alle Testfelder sind gelb.'], [3, 'Die Gläser stehen bei 37 °C. In regelmäßigen Abständen wird mit einem Teststreifen geprüft.'], [9.9, 'Bei Lactose und bei Milch wird das Testfeld grün. Es ist Glucose entstanden.'], [99, 'Bei Saccharose, Maltose und Wasser bleibt das Testfeld gelb. Lactase spaltet nur Lactose.']], zeichnen(ctx, t, dt){
    gestell(ctx, {x: 34, y: 400, w: 570}, G, t, dt);
    ctx.fillStyle = 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(636, 66, 300, 352, 8); ctx.fill(); text(ctx, 'Teststreifen für Glucose', 656, 92, {px: 16});
    G.forEach((g, i) => { const y = 132 + i*46, f = mischfarbe(GELB, GRUEN, wert(i, t)).map(Math.round); ctx.fillStyle = '#f7f6f1'; ctx.beginPath(); ctx.roundRect(656, y - 12, 156, 24, 3); ctx.fill(); ctx.fillStyle = `rgb(${f})`; ctx.fillRect(784, y - 11, 24, 22); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(784, y - 11, 24, 22); text(ctx, `${g.name}  ${g.inhalt[0]}`, 664, y + 1, {px: 14, farbe: '#26323f'}); text(ctx, wert(i, t) > 0.08 ? 'Glucose' : 'keine Glucose', 824, y + 1, {px: 13, farbe: wert(i, t) > 0.08 ? '#a9e6c4' : '#cbd8e6'}); });
    const sk = ctx.createLinearGradient(656, 0, 912, 0); sk.addColorStop(0, `rgb(${GELB})`); sk.addColorStop(1, `rgb(${GRUEN})`); ctx.fillStyle = sk; ctx.fillRect(656, 368, 256, 14); text(ctx, 'keine', 656, 398, {px: 12}); text(ctx, 'viel Glucose', 912, 398, {px: 12, aus: 'right'});
  }});
})();

/* ====================================================================== Teil 5: Gruppenspezifität der Alkoholdehydrogenase */
const teil5 = (() => {
  const ctx = leinwand('szene5'), r5 = $('kette5'), NAMEN = ['Methanol', 'Ethanol', '1-Propanol', '1-Butanol'], AUS = ['Methanal', 'Ethanal', 'Propanal', 'Butanal'];
  const TASCHE = [[-46, -10], [-40, 18], [-34, 40], [-14, 58], [16, 58], [34, 40], [40, 18], [46, -10]], EX = 300, EY = 400;
  let n = 2, uhr = 0;
  const ui = () => { n = +r5.value; uhr = 0; $('ketteWert5').textContent = n; $('ut5').textContent = `${NAMEN[n - 1]} hat ${n === 1 ? 'ein Kohlenstoffatom' : n + ' Kohlenstoffatome'}. Die OH-Gruppe passt in das aktive Zentrum, der Rest der Kette ragt heraus.`; };
  r5.addEventListener('input', ui); ui();
  const KOHLE = ['#9aa3ad', '#4c545e', '#15181c'];
  return dt => {
    uhr += dt; hintergrund(ctx); modellEnzym(ctx, EX, EY, {s: 1.25, kontur: TASCHE, name: 'Alkohol-'}); text(ctx, 'dehydrogenase', EX - 38, EY + 163, {aus: 'center', px: 23, farbe: '#17240a'});
    const y = EY + 34 - 215*(1 - glatt(uhr/1.6)) + Math.sin(uhr*2)*1.5, x = EX, C = i => [x + (i % 2 ? 17 : -13), y - 46 - i*42];
    linie(ctx, [[x, y], ...Array.from({length: n}, (_, i) => C(i))], '#d5dde6', 7); linie(ctx, [[x, y], [x + 26, y + 16]], '#d5dde6', 6);
    for (let i = 0; i < n; i++){ const [a, b] = C(i), s = i % 2 ? 1 : -1, h = [[a + s*27, b - 9], [a + s*22, b + 17]]; if (i === n - 1) h.push([a - s*4, b - 31]); for (const q of h){ linie(ctx, [[a, b], q], '#d5dde6', 5); kugel(ctx, ...q, 10.5, F_H); } kugel(ctx, a, b, 19, KOHLE); text(ctx, 'C', a, b + 1, {aus: 'center', px: 16, farbe: '#fff'}); }
    kugel(ctx, x + 26, y + 16, 11, F_H); kugel(ctx, x, y, 19, F_O); text(ctx, 'O', x, y + 1, {aus: 'center', px: 16, farbe: '#fff'}); text(ctx, 'H', x + 26, y + 17, {aus: 'center', px: 11, farbe: '#26323f'});
    if (uhr > 1.5){ Szene.marke(ctx, x + 26, y + 16, 470, EY + 10, 'OH-Gruppe (polar), wird erkannt', true, W); const [a, b] = C(n - 1); Szene.marke(ctx, a + 14, b, 470, Math.max(80, b - 6), 'Kohlenwasserstoffrest (unpolar)', true, W); }
    ctx.fillStyle = 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(560, 440, 380, 112, 8); ctx.fill(); text(ctx, 'Alkoholdehydrogenase', 750, 466, {aus: 'center', px: 15, farbe: '#c4e486'}); text(ctx, `${NAMEN[n - 1]} + NAD⁺`, 750, 496, {aus: 'center', px: 17}); text(ctx, `→ ${AUS[n - 1]} + NADH + H⁺`, 750, 526, {aus: 'center', px: 17, farbe: '#ffd7ae'});
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4, 5: teil5});
}
