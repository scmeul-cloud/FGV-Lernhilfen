/* Spritzentechnik und Dreiwegehahn für die Enzymversuche
   Teil 1  Bauteile (Regler oder Antippen), Lupe zeigt das Bauteil vergrößert
   Teil 2  Volumen ablesen (Regler = eigener Ablesewert)
   Teil 3  Hahnstellungen mit Schnittbild und Aufgaben, Kolben lassen sich ziehen
   Teil 4  Versuchsablauf in der richtigen Reihenfolge
   Aufbau wie auf der Seite „Enzyme mit der Spritzentechnik“: links 10 ml, rechts 60 ml, oben Stopfen. */
{
const BLAUWASSER = ['rgba(120,190,255,0.85)', 'rgba(38,112,205,0.9)'];
const tafel = (ctx, x, y, w, h) => { ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); };
/* Zeigerposition in Zeichenkoordinaten */
const stelle = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)/r.width*W, (e.clientY - r.top)/r.height*H]; };
function umbruch(ctx, t, x, y, b, o){                  // mehrzeiliger Text, gibt die nächste freie Zeile zurück
  const px = o.px || 16; let z = ''; ctx.font = `600 ${px}px ${SCHRIFT}`;
  for (const w of t.split(' ')){ if (z && ctx.measureText(z + ' ' + w).width > b){ text(ctx, z, x, y, o); y += px*1.45; z = w; ctx.font = `600 ${px}px ${SCHRIFT}`; } else z = z ? z + ' ' + w : w; }
  text(ctx, z, x, y, o); return y + px*1.45;
}

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const cv = $('szene1'), ctx = leinwand('szene1'), regler = $('bauteil1'), CY = 128, kl = HX - 62, x1 = BX + 14*PX;
  const ZUSTAND = {cy: CY, klein: 5, kleinFl: 5, gross: 14, fluessig: 5, winkel: 0, rate: 0, dt: 0, gemischt: 0};
  // m = Marke (Nummer), f = Trefferfläche, z = Mitte und Vergrößerung der Lupe
  const T = [
    {n: 'Große Spritze (60 ml)', t: 'In der großen Spritze läuft die Reaktion ab. Sie enthält den Kartoffelsaft mit dem Enzym und fängt gleichzeitig den Sauerstoff auf.', m: [BX + 200, CY - 62], f: [BX + 110, CY - 44, 230, 88], z: [BX + 95, CY, 1.15]},
    {n: 'Kleine Spritze (10 ml)', t: 'Die kleine Spritze enthält die Lösung mit dem Substrat Wasserstoffperoxid. Durch das Einspritzen startet man die Reaktion zu einem genauen Zeitpunkt.', m: [kl - 120, CY - 46], f: [kl - 160, CY - 30, 158, 60], z: [kl - 76, CY, 1.5]},
    {n: 'Kolben', t: 'Der Kolben schließt die Spritze ab und lässt sich verschieben. Entsteht Gas, schiebt es den Kolben der großen Spritze nach außen. Er muss deshalb leicht laufen.', m: [x1 + 330, CY - 62], f: [x1 + 285, CY - 50, 60, 100], z: [x1 + 250, CY, 1.15]},
    {n: 'Dichtring', t: 'Der schwarze Dichtring aus Gummi verhindert, dass Gas entweicht. Seine vordere Kante zeigt auf der Skala das Volumen an.', m: [x1 + 9, CY + 62], f: [x1 - 6, CY - 41, 32, 82], z: [x1 + 6, CY, 2.1]},
    {n: 'Skala', t: 'An der Skala liest man das Volumen in Milliliter ab. Bei der großen Spritze entspricht ein kleiner Strich 1 ml, bei der kleinen ebenfalls 1 ml.', m: [BX + 40, CY - 62], f: [BX, CY - 44, 72, 40], z: [BX + 56, CY - 22, 2.3]},
    {n: 'Luer-Lock-Anschluss', t: 'Mit dem genormten Schraubgewinde verbindet man Spritze und Hahn luftdicht. Eine leichte Drehung genügt, handfest reicht aus.', m: [HX + 46, CY + 34], f: [HX + 34, CY - 16, 26, 32], z: [HX + 44, CY, 3]},
    {n: 'Dreiwegehahn', t: 'Der Hahn hat drei Anschlüsse. Hier sind links und rechts die Spritzen angeschlossen, oben sitzt der Stopfen.', m: [HX - 34, CY + 44], f: [HX - 46, CY + 12, 92, 34], z: [HX, CY - 8, 2]},
    {n: 'Griff mit OFF', t: 'Mit dem Griff stellt man ein, welche Wege offen sind. Der rote Arm mit der Aufschrift OFF zeigt zum gesperrten Anschluss. Die blauen Arme zeigen zu den offenen.', m: [HX + 34, CY - 32], f: [HX - 28, CY - 30, 56, 58], z: [HX, CY - 6, 2.9]},
    {n: 'Verschlussstopfen', t: 'Der Stopfen verschließt den dritten Anschluss. So bleibt der Sauerstoff in der Spritze. Zum Ablassen des Gases nimmt man ihn ab.', m: [HX - 30, CY - 52], f: [HX - 16, CY - 60, 32, 24], z: [HX, CY - 40, 3]}
  ];
  let n = 0;
  function setzen(i){ n = klemm(i, 0, T.length - 1); regler.value = n + 1; $('bauteilWert1').textContent = `${n + 1} von ${T.length}`; $('ut1').textContent = `${T[n].n}: ${T[n].t}`; }
  regler.addEventListener('input', () => setzen(+regler.value - 1));
  const treffer = ([x, y]) => {
    if (x > 520 && y > 268 && y < 592) return Math.floor((y - 268)/36);
    for (const i of [8, 7, 5, 6, 3, 4, 2, 1, 0]){ const [a, b, w, h] = T[i].f, [p, q] = T[i].m; if ((x >= a && x <= a + w && y >= b && y <= b + h) || Math.hypot(x - p, y - q) < 16) return i; }
    return -1;
  };
  cv.addEventListener('click', e => { const i = treffer(stelle(cv, e)); if (i >= 0) setzen(i); });
  cv.addEventListener('pointermove', e => { cv.style.cursor = treffer(stelle(cv, e)) >= 0 ? 'pointer' : 'default'; });
  setzen(0);
  let sicht = [...T[0].z], uhr = 0;
  return dt => {
    uhr += dt; sicht = sicht.map((v, i) => lerp(v, T[n].z[i], 1 - Math.exp(-dt*7)));
    hintergrund(ctx, 186); apparat(ctx, {...ZUSTAND, ohneMarke: true});
    const [a, b, w, h] = T[n].f; ctx.strokeStyle = `rgba(255,228,92,${0.7 + 0.3*Math.sin(uhr*4)})`; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.roundRect(a - 3, b - 3, w + 6, h + 6, 8); ctx.stroke(); ctx.setLineDash([]);
    T.forEach((t, i) => { const [x, y] = t.m; ctx.fillStyle = i === n ? '#ffe45c' : 'rgba(8,20,35,0.92)'; ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.stroke(); text(ctx, String(i + 1), x, y + 1, {aus: 'center', px: 14, farbe: i === n ? '#1f2a24' : '#fff'}); });
    // Lupe
    const LX = 262, LY = 424, R = 166;
    ctx.save(); ctx.beginPath(); ctx.arc(LX, LY, R, 0, 7); ctx.clip(); ctx.fillStyle = '#12304f'; ctx.fillRect(LX - R, LY - R, 2*R, 2*R);
    ctx.translate(LX, LY); ctx.scale(sicht[2], sicht[2]); ctx.translate(-sicht[0], -sicht[1]); apparat(ctx, {...ZUSTAND, ohneMarke: true}); ctx.restore();
    ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(LX, LY, R, 0, 7); ctx.stroke();
    T.forEach((t, i) => { const y = 284 + i*36, an = i === n; ctx.fillStyle = an ? 'rgba(240,136,62,0.94)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(520, y - 15, 420, 31, 5); ctx.fill(); text(ctx, `${i + 1}   ${t.n}`, 536, y + 1, {px: 16, farbe: an ? '#1b1207' : '#dbe6f1'}); });
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), regler = $('wert2'), PXG = 44, CY = 262, R = 104, MX = 440;
  let v = 23.5, richtig = 0, geprueft = false, zeigen = 0;
  function anzeige(){ $('wertWert2').textContent = zahl(+regler.value) + ' ml'; }
  function neu(){ let z; do z = Math.round(zufall(13, 38)*2)/2; while (Math.abs(z - v) < 2); v = z; geprueft = false; $('ut2').textContent = 'Lies das Gesamtvolumen ab und stelle deinen Wert mit dem Regler ein. Tippe dann auf „Prüfen“.'; }
  function pruefen(){
    const e = +regler.value, d = e - v; geprueft = Math.abs(d) < 0.3;
    if (geprueft){ richtig++; $('stand2').textContent = 'Richtig abgelesen: ' + richtig; $('ut2').textContent = `Richtig, ${zahl(v)} ml. Zieht man die 10 ml Flüssigkeit ab, sind ${zahl(v - 10)} ml Sauerstoff entstanden.`; }
    else $('ut2').textContent = Math.abs(d - 1) < 0.3 ? 'Fast. Du hast an der hinteren Kante des Dichtrings abgelesen. Es zählt die vordere Kante, die zur Spritzenspitze zeigt.' : d > 0 ? 'Dein Wert ist zu groß. Zähle die kleinen Striche ab der letzten beschrifteten Zahl. Jeder Strich ist 1 ml.' : 'Dein Wert ist zu klein. Zähle die kleinen Striche ab der letzten beschrifteten Zahl. Jeder Strich ist 1 ml.';
  }
  regler.addEventListener('input', () => { anzeige(); if (geprueft) geprueft = false; }); $('pruefen2').addEventListener('click', pruefen); $('neu2').addEventListener('click', neu);
  anzeige(); neu(); v = 23.5;
  let vz = v;
  return dt => {
    vz = lerp(vz, v, 1 - Math.exp(-dt*5)); zeigen = lerp(zeigen, geprueft ? 1 : 0, 1 - Math.exp(-dt*8));
    hintergrund(ctx, 400);
    // Ausschnitt so verschoben, dass der Kolben nie genau an derselben Stelle steht
    const xk = MX + Math.sin(vz*1.7)*70, X = w => xk + (w - vz)*PXG;
    text(ctx, 'Vergrößerter Ausschnitt der großen Spritze', 24, 34, {px: 17}); text(ctx, '◀ zur Spitze und zum Hahn', 24, 62, {px: 14.5, farbe: '#ffd7ae'}); text(ctx, 'Kolbenstange ▶', W - 24, 62, {px: 14.5, farbe: '#ffd7ae', aus: 'right'});
    // Flüssigkeit liegt unten, darüber Gas
    const h = segmentHoehe(10/Math.max(vz, 10)), sp = CY + R - h*R, x0 = Math.max(-20, X(0));
    const g = ctx.createLinearGradient(0, sp, 0, CY + R); g.addColorStop(0, 'rgba(232,212,164,0.9)'); g.addColorStop(1, 'rgba(190,163,112,0.95)'); ctx.fillStyle = g; ctx.fillRect(x0, sp, xk - x0, CY + R - sp);
    linie(ctx, [[x0, sp], [xk, sp]], 'rgba(255,250,235,0.8)', 2.5);
    kolben(ctx, xk, CY, R, 1, 900); glasrohr(ctx, x0, CY, W + 40 - x0, R);
    ctx.strokeStyle = '#f5faff'; for (let w = Math.max(0, Math.ceil(vz - 14)); w <= 60 && X(w) < W + 10; w++){ const x = X(w), l = w % 10 === 0 ? 48 : w % 5 === 0 ? 36 : 22; ctx.lineWidth = w % 5 ? 2 : 3.2; ctx.beginPath(); ctx.moveTo(x, CY - R + 3); ctx.lineTo(x, CY - R + 3 + l); ctx.stroke();
      if (w % 10 === 0 || w % 5 === 0){ const f = w % 10 === 0 ? 26 : 19; ctx.font = `700 ${f}px ${SCHRIFT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(12,28,46,0.95)'; ctx.strokeText(w, x, CY - R + 66); ctx.fillStyle = '#fff'; ctx.fillText(w, x, CY - R + 66); ctx.strokeStyle = '#f5faff'; } }
    Szene.marke(ctx, Math.max(30, xk - 270), CY + R - 22, 60, 440, 'Reaktionsgemisch (10 ml)', true, W); { const yg = sp > CY ? CY - 8 : (CY - R + sp)/2; Szene.marke(ctx, xk - 110, yg, xk - 245, yg, 'Sauerstoff', true, W); }
    Szene.marke(ctx, xk + 22, CY + R - 20, xk + 70, 440, 'Dichtring', true, W);
    if (zeigen > 0.02){ ctx.globalAlpha = zeigen; linie(ctx, [[xk, CY - R - 34], [xk, CY + R + 6]], '#ffe45c', 3, [8, 5]); ctx.fillStyle = '#ffe45c'; ctx.beginPath(); ctx.roundRect(xk - 48, CY - R - 64, 96, 30, 6); ctx.fill(); text(ctx, zahl(v) + ' ml', xk, CY - R - 48, {aus: 'center', px: 18, farbe: '#1f2a24'}); ctx.globalAlpha = 1; }
    // Rechnung
    tafel(ctx, 24, 482, 912, 116); text(ctx, 'So berechnest du das Volumen des Sauerstoffs:', 44, 508, {px: 16});
    text(ctx, 'abgelesenes Volumen', 44, 540, {px: 15, farbe: '#cbd8e6'}); text(ctx, '− Reaktionsgemisch', 300, 540, {px: 15, farbe: '#cbd8e6'}); text(ctx, '= Sauerstoff', 560, 540, {px: 15, farbe: '#cbd8e6'});
    text(ctx, geprueft ? zahl(v) + ' ml' : '?', 44, 572, {px: 23, farbe: '#ffd7ae'}); text(ctx, '− 10,0 ml', 300, 572, {px: 23, farbe: '#ffd7ae'}); text(ctx, geprueft ? '= ' + zahl(v - 10) + ' ml' : '= ?', 560, 572, {px: 23, farbe: '#ffd7ae'});
  };
})();

/* ====================================================================== Teil 3 */
const teil3 = (() => {
  const cv = $('szene3'), ctx = leinwand('szene3'), regler = $('griff3'), CY = 132, kl = HX - 62;
  const PORT = {O: 0, R: 90, L: 270};
  let off = 135, bild = 135, z, tropfen = [], fluss = 0, richtung = 1, ziehen = null, nr = 0, geloest = new Set(), spritzer = false;
  const fuellen = () => { z = {L: {fl: 6, gs: 0}, R: {fl: 0, gs: 2}}; spritzer = false; tropfen = []; };
  const vol = s => z[s].fl + z[s].gs, MAX = {L: 10, R: 16};
  const offen = p => off % 90 === 0 && PORT[p] !== off;
  const verb = (a, b) => offen(a) && offen(b);
  const NAME = {L: 'kleine Spritze', R: 'große Spritze', O: 'Öffnung oben'};
  const weg = () => { const a = ['L', 'R', 'O'].filter(offen); return a.length === 3 ? 'Alle drei Anschlüsse sind verbunden.' : a.length ? `Verbunden: ${NAME[a[0]]} und ${NAME[a[1]]}.` : 'Alle drei Anschlüsse sind gesperrt.'; };
  const AUFG = [
    ['Verbinde nur die beiden Spritzen miteinander. So spritzt man später das Wasserstoffperoxid ein.', () => verb('L', 'R') && !offen('O')],
    ['Sperre die kleine Spritze. Diese Stellung brauchst du während der Messung.', () => verb('R', 'O') && !offen('L')],
    ['Sperre die große Spritze und öffne den Weg von der kleinen Spritze nach oben. So drückt man Luftblasen hinaus.', () => verb('L', 'O') && !offen('R')],
    ['Verbinde alle drei Anschlüsse.', () => offen('L') && offen('R') && offen('O')],
    ['Sperre alle drei Anschlüsse.', () => off % 90 !== 0],
    ['Drücke genau 4 ml Wasser in die große Spritze, ohne dass oben Wasser herausspritzt.', () => Math.abs(z.R.fl - 4) < 0.35 && !spritzer]
  ];
  const sagen = t => { $('ut3').textContent = t; };
  function drehen(w){ off = ((w % 360) + 360) % 360; regler.value = off; $('griffWert3').textContent = {0: 'oben', 90: 'rechts', 180: 'unten', 270: 'links'}[off] || 'schräg'; if (geloest.has(nr) || nr === 5) sagen(weg()); else sagen('Beobachte im Schnittbild, welche Wege jetzt offen sind.'); }
  function kolbenBewegen(s, dv){                       // dv < 0 drückt, dv > 0 zieht; gibt den bewegten Anteil zurück
    const a = s === 'L' ? 'R' : 'L', q = z[s];
    if (!offen(s)){ sagen(dv < 0 ? `Der Kolben bewegt sich nicht. Die ${NAME[s]} ist am Hahn gesperrt.` : `Unterdruck! Die ${NAME[s]} ist gesperrt, beim Ziehen strömt nichts nach.`); return 0; }
    const nimm = (o, m) => { const g = Math.min(o.gs, m); o.gs -= g; const f = Math.min(o.fl, m - g); o.fl -= f; return {g, f}; };
    let m = Math.abs(dv);
    if (dv < 0){
      m = Math.min(m, vol(s)); if (!offen('O')) m = Math.min(m, MAX[a] - vol(a)); if (m <= 0) return 0;
      const n = nimm(q, m);
      if (offen('O')){ if (n.f > 0){ spritzer = true; for (let i = 0; i < n.f*8; i++) tropfen.push({x: HX + zufall(-3, 3), y: CY - 40, vx: zufall(-70, 70), vy: zufall(-260, -150)}); sagen('Wasser spritzt oben heraus! Dort ist der Widerstand am kleinsten.'); } else sagen('Luft entweicht oben.'); }
      else { z[a].fl += n.f; z[a].gs += n.g; sagen(weg()); }
    } else {
      m = Math.min(m, MAX[s] - vol(s)); if (!offen('O')) m = Math.min(m, vol(a)); if (m <= 0){ sagen(vol(s) >= MAX[s] - 0.01 ? 'Weiter solltest du nicht ziehen, sonst rutscht der Kolben heraus.' : 'In der anderen Spritze ist nichts mehr.'); return 0; }
      if (offen('O')){ q.gs += m; sagen('Luft strömt von oben in die Spritze.'); } else { const n = nimm(z[a], m); q.fl += n.f; q.gs += n.g; sagen(weg()); }
    }
    fluss = 0.35; richtung = (s === 'L') === (dv < 0) ? 1 : -1; return m;
  }
  regler.addEventListener('input', () => drehen(+regler.value));
  const wo = ([x, y]) => Math.hypot(x - HX, y - CY) < 44 || Math.hypot(x - 200, y - 425) < 120 ? 'G' : y > CY - 60 && y < CY + 60 ? (x < kl ? 'L' : x > BX ? 'R' : null) : null;
  let bewegt = false;
  cv.addEventListener('pointerdown', e => { const p = stelle(cv, e), w = wo(p); bewegt = false; if (w === 'L' || w === 'R'){ ziehen = {s: w, x: p[0]}; try { cv.setPointerCapture(e.pointerId); } catch (_){} e.preventDefault(); } });
  cv.addEventListener('pointermove', e => { const p = stelle(cv, e); cv.style.cursor = wo(p) === 'G' ? 'pointer' : wo(p) ? 'ew-resize' : 'default';
    if (!ziehen) return; const je = ziehen.s === 'L' ? -15 : PX, dv = (p[0] - ziehen.x)/je; if (Math.abs(dv) < 0.05) return; bewegt = true; kolbenBewegen(ziehen.s, dv); ziehen.x = p[0]; });
  ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { ziehen = null; }));
  cv.addEventListener('click', e => { if (!bewegt && wo(stelle(cv, e)) === 'G') drehen(off + 45); });
  document.querySelectorAll('[data-druck]').forEach(b => {   // gedrückt halten bewegt weiter
    let uhr = null, zeiger = false; const s = () => kolbenBewegen(b.dataset.druck, -0.25), stopp = () => { clearInterval(uhr); uhr = null; };
    b.addEventListener('pointerdown', e => { zeiger = true; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_){} if (s()) uhr = setInterval(() => { if (!s()) stopp(); }, 70); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => b.addEventListener(k, stopp)); b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('click', () => { if (zeiger){ zeiger = false; return; } kolbenBewegen(b.dataset.druck, -1); });
  });
  $('pruefen3').addEventListener('click', () => {
    if (AUFG[nr][1]()){ geloest.add(nr); sagen(geloest.size === AUFG.length ? 'Geschafft, alle sechs Aufgaben sind gelöst! Weiter geht es mit Teil 4.' : 'Richtig! ' + weg() + ' Tippe auf „Nächste Aufgabe“.'); }
    else sagen(nr === 5 ? (spritzer ? 'Es ist Wasser oben herausgespritzt. Fülle neu ein und prüfe zuerst den Hahn.' : `In der großen Spritze sind ${zahl(z.R.fl)} ml Wasser. Es sollen 4 ml sein.`) : 'Noch nicht. Achte darauf, wohin der rote Arm mit OFF zeigt.');
  });
  $('weiter3').addEventListener('click', () => { nr = (nr + 1) % AUFG.length; fuellen(); sagen('Drehe den Griff mit dem Regler oder tippe ihn an.'); });
  $('neu3').addEventListener('click', () => { fuellen(); sagen('Links sind wieder 6 ml Wasser, rechts 2 ml Luft.'); });
  fuellen(); drehen(135); sagen('Drehe den Griff mit dem Regler oder tippe ihn an. Die Kolben kannst du mit dem Finger ziehen.');
  /* Schnittbild: Gehäuse mit drei Kanälen, drehbarer Kern mit T-förmiger Bohrung */
  function schnitt(X, Y, w, uhr){
    const met = ctx.createLinearGradient(X - 120, Y - 120, X + 100, Y + 100); met.addColorStop(0, '#eef4fa'); met.addColorStop(0.5, '#b4c3d3'); met.addColorStop(1, '#6f839b');
    const farbe = p => offen(p) ? '#2f8fe8' : '#22384f', arm = (g, a, b, br) => { ctx.save(); ctx.translate(X, Y); ctx.rotate(g*Math.PI/180); if (br > 30){ const q = ctx.createLinearGradient(-br/2, 0, br/2, 0); q.addColorStop(0, '#dfe8f1'); q.addColorStop(0.5, '#aebdcd'); q.addColorStop(1, '#7f93a9'); ctx.fillStyle = q; } ctx.fillRect(-br/2, -b, br, b - a); ctx.restore(); };
    ctx.fillStyle = met; arm(0, 40, 124, 50); arm(90, 40, 142, 50); arm(270, 40, 142, 50); ctx.fillStyle = met; ctx.beginPath(); ctx.arc(X, Y, 78, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(16,34,56,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    for (const p of ['O', 'R', 'L']){ ctx.fillStyle = farbe(p); arm(PORT[p], 58, p === 'O' ? 124 : 142, 24); }
    ctx.save(); ctx.translate(X, Y); ctx.rotate(w*Math.PI/180);
    const k = ctx.createRadialGradient(-18, -22, 6, 0, 0, 62); k.addColorStop(0, '#7db7f3'); k.addColorStop(1, '#1b549a'); ctx.fillStyle = k; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(8,24,44,0.8)'; ctx.stroke();
    ctx.fillStyle = off % 90 ? '#22384f' : '#2f8fe8'; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 59, 0, 7); ctx.clip(); ctx.beginPath(); ctx.moveTo(-64, -12); ctx.lineTo(64, -12); ctx.lineTo(64, 12); ctx.lineTo(12, 12); ctx.lineTo(12, 64); ctx.lineTo(-12, 64); ctx.lineTo(-12, 12); ctx.lineTo(-64, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#d9483b'; ctx.beginPath(); ctx.moveTo(-30, -18); ctx.lineTo(-37, -46); ctx.quadraticCurveTo(0, -72, 37, -46); ctx.lineTo(30, -18); ctx.closePath(); ctx.fill(); ctx.translate(0, -36); text(ctx, 'OFF', 0, 0, {aus: 'center', px: 19, farbe: '#fff'}); ctx.restore();
    if (fluss > 0){                                    // fließende Punkte durch die offenen Wege
      const pfad = off === 0 ? [[-142, 0], [142, 0]] : offen('O') && off === 90 ? [[-142, 0], [0, 0], [0, -124]] : off === 270 ? [[142, 0], [0, 0], [0, -124]] : off === 180 ? [[-142*richtung, 0], [0, 0], [0, -124]] : null;
      if (pfad){ const len = pfad.slice(1).map((p, i) => Math.hypot(p[0] - pfad[i][0], p[1] - pfad[i][1])), L = len.reduce((a, b) => a + b, 0), vor = off === 0 ? richtung : 1;
        for (let i = 0; i < 9; i++){ let s = ((((uhr*0.9*vor + i/9) % 1) + 1) % 1)*L, j = 0; while (s > len[j]){ s -= len[j]; j++; } const f = s/len[j]; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(X + lerp(pfad[j][0], pfad[j + 1][0], f), Y + lerp(pfad[j][1], pfad[j + 1][1], f), 4.5, 0, 7); ctx.fill(); } }
    }
    for (const p of ['L', 'R', 'O']){ const s = offen(p); text(ctx, {L: 'klein', R: 'groß', O: 'oben'}[p], X + {L: -122, R: 122, O: 62}[p], Y + {L: 42, R: 42, O: -108}[p], {aus: 'center', px: 14, farbe: s ? '#bfe0ff' : '#ffb3a8'}); text(ctx, s ? 'offen' : 'gesperrt', X + {L: -122, R: 122, O: 62}[p], Y + {L: 60, R: 60, O: -90}[p], {aus: 'center', px: 12.5, fett: false, farbe: s ? '#bfe0ff' : '#ffb3a8'}); }
  }
  let uhr = 0;
  return dt => {
    uhr += dt; fluss = Math.max(0, fluss - dt); const d = ((off - bild + 540) % 360) - 180; bild += d*(1 - Math.exp(-dt*12));
    hintergrund(ctx, 192);
    apparat(ctx, {cy: CY, klein: vol('L'), kleinFl: z.L.fl, gross: vol('R'), fluessig: z.R.fl, winkel: bild, rate: 0, dt: 0, gemischt: 0, farbe: BLAUWASSER, offen: true, ohneMarke: true});
    tropfen.forEach(p => { p.vy += 600*dt; p.x += p.vx*dt; p.y += p.vy*dt; kugel(ctx, p.x, p.y, 3.6, ['#e3f4ff', '#4fa3ff', '#154f9c']); }); tropfen = tropfen.filter(p => p.y < 190);
    text(ctx, `klein: ${zahl(z.L.fl)} ml Wasser`, 40, 222, {px: 15}); text(ctx, `groß: ${zahl(z.R.fl)} ml Wasser`, BX + 40, 222, {px: 15});
    tafel(ctx, 24, 246, 352, 352); text(ctx, 'Blick in den Hahn', 40, 270, {px: 16}); schnitt(200, 440, bild, uhr);
    tafel(ctx, 396, 246, 540, 352); text(ctx, `Aufgabe ${nr + 1} von ${AUFG.length}`, 420, 278, {px: 19, farbe: '#ffd7ae'});
    umbruch(ctx, AUFG[nr][0], 420, 316, 492, {px: 18});
    AUFG.forEach((_, i) => { const x = 434 + i*44, y = 440, g = geloest.has(i); ctx.fillStyle = g ? '#3f8f3a' : 'rgba(255,255,255,0.08)'; ctx.strokeStyle = i === nr ? '#ffe45c' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = i === nr ? 3 : 1.5; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill(); ctx.stroke(); text(ctx, g ? '✓' : String(i + 1), x, y + 1, {aus: 'center', px: 15}); });
    if (geloest.has(nr) || Modus.istLehrer()) umbruch(ctx, weg(), 420, 492, 492, {px: 16, farbe: '#bfe0ff'}); else umbruch(ctx, 'Tipp: Vergleiche den roten Arm am Hahn mit dem Schnittbild links.', 420, 492, 492, {px: 15, farbe: '#a9bccf'});
  };
})();

/* ====================================================================== Teil 4 */
const teil4 = (() => {
  const ctx = leinwand('szene4'), CY = 118, box = $('wahl4');
  const VMESS = 8;                                     // ml Sauerstoff nach 30 s, wie auf der Seite zur Enzymaktivität
  // je Schritt: Frage, richtige Handlung, falsche Handlungen mit Begründung, Zustand danach
  const S = [
    {f: 'Womit beginnst du?', k: 'Schutzbrille aufsetzen', r: 'Schutzbrille aufsetzen', x: [['Wasserstoffperoxid aufziehen', 'Halt! Wasserstoffperoxid reizt die Augen. Zuerst kommt die Schutzbrille.'], ['Stoppuhr starten', 'Die Zeit läuft erst, wenn Enzym und Substrat zusammenkommen.']], z: {}},
    {f: 'Wie füllst du die große Spritze?', k: '5 ml Kartoffelsaft in die große Spritze', r: '5 ml Kartoffelsaft luftfrei aufziehen', x: [['5 ml Kartoffelsaft und 5 ml Luft aufziehen', 'Die Luft würdest du später für Sauerstoff halten. Dein Messwert wäre 5 ml zu groß.'], ['60 ml Kartoffelsaft aufziehen', 'Dann hat der Sauerstoff keinen Platz mehr, und der Kolben rutscht heraus.']], z: {gross: 5, fluessig: 5}},
    {f: 'Wohin kommt das Wasserstoffperoxid?', k: '5 ml H₂O₂-Lösung in die kleine Spritze', r: '5 ml in die kleine Spritze', x: [['5 ml ebenfalls in die große Spritze', 'Dann startet die Reaktion sofort, bevor alles dicht verschlossen ist. Der erste Sauerstoff geht verloren.'], ['5 ml in den oberen Anschluss gießen', 'So läuft die Lösung daneben, und das Volumen stimmt nicht.']], z: {klein: 5}},
    {f: 'Beide Spritzen sind angeschraubt. Was geschieht mit dem oberen Anschluss?', k: 'Stopfen auf den oberen Anschluss', r: 'Mit dem Stopfen verschließen', x: [['Offen lassen, damit kein Druck entsteht', 'Der Sauerstoff würde oben entweichen, und der Kolben bliebe stehen.'], ['Während des Versuchs mit dem Finger zuhalten', 'Das wird nie ganz dicht, und du brauchst beide Hände. Außerdem kann Lösung auf die Haut gelangen.']], z: {offen: false}},
    {f: 'Welche Stellung braucht der Hahn zum Einspritzen?', k: 'OFF nach oben drehen', r: 'OFF nach oben', x: [['OFF nach links', 'Dann ist die kleine Spritze gesperrt. Ihr Kolben lässt sich nicht eindrücken.'], ['OFF nach rechts', 'Dann ist die große Spritze gesperrt. Das Wasserstoffperoxid kommt nicht zum Enzym.']], z: {winkel: 0}},
    {f: 'Jetzt geht es los. Was tust du?', k: 'Wasserstoffperoxid zügig einspritzen', r: 'Kleinen Kolben zügig ganz eindrücken', x: [['Kleinen Kolben ganz langsam eindrücken', 'Dann ist schon viel Sauerstoff entstanden, bevor alles gemischt ist. Der Startzeitpunkt wäre unklar.'], ['Großen Kolben eindrücken', 'Dann gelangt der Kartoffelsaft in die kleine Spritze. Dort ist kein Platz für den Sauerstoff.']], z: {klein: 0, gross: 10, fluessig: 10, gemischt: 1}},
    {f: 'Was machst du sofort danach?', k: 'OFF nach links, Stoppuhr starten', r: 'OFF nach links drehen und Stoppuhr starten', x: [['Eine Minute warten, dann die Stoppuhr starten', 'Die Reaktion ist am Anfang am schnellsten. Genau diese Zeit würde dir fehlen.'], ['Den Hahn so lassen und Stoppuhr starten', 'Dann kann der Sauerstoff auch in die kleine Spritze strömen und ihren Kolben verschieben. Dein Messwert wäre zu klein.']], z: {winkel: -90}},
    {f: '30 Sekunden sind um. Der große Kolben steht bei 18 ml. Was notierst du?', k: 'Ablesen und 10 ml Flüssigkeit abziehen', r: '18 ml − 10 ml = 8 ml Sauerstoff', x: [['18 ml Sauerstoff', 'In der Spritze sind auch 10 ml Flüssigkeit. Die musst du abziehen.'], ['18 ml − 5 ml = 13 ml Sauerstoff', 'Es sind 5 ml Kartoffelsaft und 5 ml Wasserstoffperoxid-Lösung, zusammen also 10 ml Flüssigkeit.']], z: {}},
    {f: 'Die Messung ist fertig. Wie beendest du den Versuch?', k: 'Stopfen abnehmen, Gas ablassen', r: 'Stopfen vorsichtig abnehmen und das Gas ablassen', x: [['Kolben der großen Spritze herausziehen', 'Die Lösung würde herausspritzen. Lass zuerst das Gas über den oberen Anschluss ab.'], ['Geschlossene Spritze bis zur nächsten Stunde liegen lassen', 'Es entsteht weiter Sauerstoff. Der Druck kann den Kolben herausschieben.']], z: {offen: true, gross: 10}}
  ];
  const START = {klein: 0, gross: 0, fluessig: 0, winkel: -45, gemischt: 0, offen: true};
  let i, fehler, ziel, ist, messung;
  const sagen = t => { $('ut4').textContent = t; }, misst = () => i === 7 && messung < 30;   // während der Messung gibt es nichts zu wählen
  function fragen(){
    box.textContent = ''; if (i >= S.length || misst()) return;
    const s = S[i], w = [[s.r, null], ...s.x], o = [1, 2, 3].map(j => w[(i + j) % 3]);
    for (const [t, grund] of o){ const b = document.createElement('button'); b.type = 'button'; b.className = 'sec'; b.textContent = t; b.addEventListener('click', () => {
      if (grund){ fehler++; b.disabled = true; sagen(grund); return; }
      Object.assign(ziel, s.z); if (i === 6) messung = 0; i++; if (misst()) sagen('Richtig! Die Stoppuhr läuft im Zeitraffer. Beobachte den großen Kolben.'); else if (i < S.length) sagen('Richtig! ' + S[i].f); else sagen(fehler ? `Fertig. Du hast ${fehler} Mal eine falsche Handlung gewählt. Versuche es noch einmal ohne Fehler.` : 'Perfekt, der Versuch ist ohne Fehler gelungen!'); fragen(); }); box.append(b); }
  }
  function neu(){ i = 0; fehler = 0; ziel = {...START}; ist = {...START}; messung = null; gasblasen.length = 0; sagen(S[0].f); fragen(); }
  $('neu4').addEventListener('click', neu); neu();
  return dt => {
    if (messung != null && misst()){ messung = Math.min(30, messung + dt*7); ziel.gross = 10 + VMESS*(1 - Math.exp(-messung/60))/(1 - Math.exp(-0.5)); if (!misst()){ sagen(S[7].f); fragen(); } }
    for (const k of ['klein', 'gross', 'fluessig', 'winkel', 'gemischt']) ist[k] = lerp(ist[k], ziel[k], 1 - Math.exp(-dt*5));
    const gibtGas = i === 6 || i === 7; hintergrund(ctx, 172);
    const p = apparat(ctx, {cy: CY, ...ist, gross: Math.max(ist.gross, ist.fluessig), offen: ziel.offen, rate: gibtGas ? 0.25*3.5 : 0, dt, weg: i > 8 || i < 6});
    if (i > 2 && i < 6) Szene.marke(ctx, p.kl - 30, CY + 8, 60, 204, 'Wasserstoffperoxid-Lösung', true, W);
    if (i > 1 && i < 6) Szene.marke(ctx, BX + 14, CY + 8, BX + 40, 204, 'Kartoffelsaft mit Katalase', true, W);
    if (messung != null){ ctx.fillStyle = 'rgba(8,20,35,0.85)'; ctx.beginPath(); ctx.roundRect(24, 14, 128, 40, 8); ctx.fill(); text(ctx, `⏱ ${Math.floor(messung)} s`, 88, 35, {aus: 'center', px: 22, farbe: '#ffd7ae'}); }
    tafel(ctx, 24, 232, 912, 372); text(ctx, 'Dein Versuchsprotokoll', 44, 258, {px: 17, farbe: '#ffd7ae'}); text(ctx, `falsche Handlungen: ${fehler}`, 916, 258, {px: 14.5, aus: 'right', farbe: fehler ? '#ffb3a8' : '#c4e486'});
    S.forEach((s, j) => { const y = 292 + j*34, da = j < i, an = j === i; ctx.fillStyle = an ? 'rgba(240,136,62,0.94)' : da ? 'rgba(90,140,60,0.35)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(40, y - 14, 880, 29, 5); ctx.fill(); text(ctx, da ? '✓' : String(j + 1), 58, y + 1, {aus: 'center', px: 15, farbe: an ? '#1b1207' : '#e6eef7'}); text(ctx, da ? s.k : an ? (misst() ? 'Die Messung läuft …' : s.f) : '…', 80, y + 1, {px: 15.5, farbe: an ? '#1b1207' : da ? '#e6eef7' : 'rgba(230,238,247,0.4)'}); });
  };
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4}, () => { gasblasen.length = 0; });
}
