/* Enzyme in Haushalt und Industrie
   Teil 1  Mehr Saft mit Pektinase (Schulversuch, Rechenmodell)
   Teil 2  Enzyme im Waschmittel, Regler = Waschtemperatur (Rechenmodell)
   Teil 3  PETase und MHETase zerlegen Kunststoff */
{
/* ====================================================================== Teil 1 */
const SAFT = {mit: t => 33*(1 - Math.exp(-t/9)), ohne: t => 21*(1 - Math.exp(-t/12))};
window.SAFT_MODELL = SAFT;
function messzylinder(ctx, x, y, ml, farbe){            // y = Boden, 50 ml = 200 px
  const r = 30, h = 232, q = v => y - 8 - v*4;
  ctx.fillStyle = 'rgba(210,228,246,0.07)'; ctx.fillRect(x - r, y - h, 2*r, h - 6);
  if (ml > 0.2){ const g = ctx.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, farbe[0]); g.addColorStop(0.35, farbe[1]); g.addColorStop(1, farbe[2]); ctx.fillStyle = g; ctx.fillRect(x - r + 2, q(ml), 2*r - 4, y - 8 - q(ml)); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x, q(ml), r - 2, 5, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(222,236,250,0.85)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - r - 5, y - h - 4); ctx.lineTo(x - r, y - h + 6); ctx.lineTo(x - r, y - 6); ctx.lineTo(x + r, y - 6); ctx.lineTo(x + r, y - h); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - h, r, 5, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(200,218,236,0.5)'; ctx.beginPath(); ctx.moveTo(x - 24, y - 6); ctx.lineTo(x + 24, y - 6); ctx.lineTo(x + 48, y + 8); ctx.lineTo(x - 48, y + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.beginPath(); for (let v = 0; v <= 50; v += 5){ ctx.moveTo(x + r - (v % 10 ? 10 : 18), q(v)); ctx.lineTo(x + r, q(v)); } ctx.stroke(); for (let v = 10; v <= 50; v += 10) text(ctx, String(v), x + 7, q(v), {aus: 'right', px: 11, fett: false});
}
function trichter(ctx, x, y, voll, farbe){              // y = Oberkante
  ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.moveTo(x - 62, y - 6); ctx.lineTo(x + 62, y - 6); ctx.lineTo(x + 6, y + 74); ctx.lineTo(x - 6, y + 74); ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(x - 20, y - 6, 4, x, y + 12, 70); g.addColorStop(0, farbe[0]); g.addColorStop(1, farbe[1]); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 50 + voll*6, y + 8); const r = wuerfel(5); for (let i = 0; i <= 10; i++) ctx.lineTo(x - 48 + i*9.6, y + 4 - r()*13 + voll*12); ctx.lineTo(x + 50 - voll*6, y + 8); ctx.lineTo(x + 5, y + 70); ctx.lineTo(x - 5, y + 70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(222,236,250,0.9)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - 70, y - 2); ctx.lineTo(x - 7, y + 84); ctx.lineTo(x - 7, y + 122); ctx.lineTo(x + 7, y + 116); ctx.lineTo(x + 7, y + 84); ctx.lineTo(x + 70, y - 2); ctx.stroke();
}
const teil1 = versuch({nr: 1, ende: 30, tempo: 3, einheit: t => Math.round(t) + ' min', stufen: [[0.2, 'Beide Portionen Apfelmus haben 20 Minuten bei 40 °C gestanden, eine mit Pektinase, eine mit Wasser. Jetzt beginnt das Filtrieren.'], [8, 'Aus dem Apfelmus mit Pektinase läuft der Saft schneller ab.'], [20, 'Die Pektinase zerlegt das Pektin. Es kann dann kaum noch Wasser festhalten.'], [99, 'Nach 30 Minuten ist mit Pektinase deutlich mehr Saft im Messzylinder. Er ist auch klarer.']], zeichnen(ctx, t){
  const z = performance.now()/1000;
  [[120, 'A', 'mit Pektinase', SAFT.mit, ['#c98a22', '#f0b843', '#a8690f']], [300, 'B', 'mit Wasser', SAFT.ohne, ['#a67c33', '#cfa250', '#7d5a20']]].forEach(([x, n, l, f, c], i) => {
    messzylinder(ctx, x, 500, f(t), c); trichter(ctx, x, 150, f(t)/33, ['#f0d38a', '#b98a3c']);
    const rate = f(t + 0.5) - f(t); if (rate > 0.12){ const u = (z*(0.5 + rate*1.6) + i*0.4) % 1, ziel = 492 - f(t)*4; ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(x, lerp(274, ziel, u*u), 4.5, 0, 7); ctx.fill(); }
    text(ctx, n, x - 74, 112, {px: 20, farbe: '#ffd7ae'}); text(ctx, l, x, 536, {aus: 'center', px: 15}); text(ctx, zahl(f(t), 0) + ' ml', x, 560, {aus: 'center', px: 15, farbe: '#ffd7ae'}); });
  text(ctx, 'je 50 g Apfelmus', 210, 60, {aus: 'center', px: 15});
  lupenkreis(ctx, 560, 160, 116, c => { for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++){ const g = Math.floor((i + k)/3), s = glatt(t/16 - k*0.12), x = 452 + i*21 + Math.sin(g*2 + k)*22*s, y = 96 + k*62 + Math.sin(i*0.8 + z*0.5 + k)*6 + Math.cos(g*3 + k)*24*s; if (i % 3 !== (3 - k) % 3 || s < 0.2) linie(c, [[x, y], [x - 19, y]], 'rgba(223,232,242,0.6)', 3); kugel(c, x, y, 8, ['#d6f0b4', '#7fae3d', '#38551a']); }
    const b = enzymBild(30, 0); for (let i = 0; i < 2; i++) c.drawImage(b, 500 + i*92 + Math.sin(z*0.7 + i)*20 - b.g, 128 + i*62 + Math.cos(z*0.6 + i)*10 - b.g, 2*b.g, 2*b.g); }, [128, 172]);
  Szene.schild(ctx, 452, 290, 'Pektinase spaltet Pektin', '#ffd7ae');
  const {X, Y} = diagramm(ctx, {x: 520, y: 372, w: 390, h: 170, x0: 0, x1: 30, ymax: 40, dy: 10, xt: [0, 10, 20, 30], xn: 'Zeit in min', yn: 'Saft in ml'});
  for (const [f, c, n] of [[SAFT.mit, '#f0b843', 'mit Pektinase'], [SAFT.ohne, '#c7d3df', 'mit Wasser']]){ const m = Math.max(1, Math.round(t*4)); linie(ctx, Array.from({length: m + 1}, (_, i) => [X(i/4), Y(f(i/4))]), c, 3.5); if (t > 12) text(ctx, n, X(11.6), Y(f(11.6)) + (f === SAFT.mit ? -30 : 24), {px: 13, farbe: c}); }
}});

/* ====================================================================== Teil 2: Waschmittel */
const AKT = {Protease: T => T < 55 ? Math.exp(-(((T - 55)/21)**2)) : Math.exp(-(((T - 55)/10)**2)), Lipase: T => T < 38 ? Math.exp(-(((T - 38)/24)**2)) : Math.exp(-(((T - 38)/16)**2)), Amylase: T => T < 68 ? Math.exp(-(((T - 68)/24)**2)) : Math.exp(-(((T - 68)/12)**2))};
window.WASCH_MODELL = AKT;
const FLECK = [['Protease', 'Ei', '#f29a85', [226, 176, 40]], ['Lipase', 'Salatöl', '#9bd17a', [196, 178, 92]], ['Amylase', 'Soße mit Stärke', '#7fb8f0', [122, 66, 28]]];
const teil2 = versuch({nr: 2, ende: 90, tempo: 9, einheit: t => Math.round(t) + ' °C', stufen: [[14, 'Im kalten Wasser arbeiten alle drei Enzyme langsam. Die Flecken bleiben fast vollständig.'], [30, 'Schon bei niedriger Temperatur ist die Lipase recht aktiv.'], [47, 'Bei 40 °C arbeiten alle drei Enzyme. Eine Wäsche bei dieser Temperatur spart Energie.'], [64, 'Protease und Amylase sind sehr aktiv, die Lipase verliert ihre Raumstruktur.'], [99, 'Bei hoher Temperatur denaturieren die Enzyme. Nur die Amylase hält etwas länger durch.']], zeichnen(ctx, T){
  // T-Shirt mit drei Flecken
  ctx.save(); ctx.translate(232, 292); ctx.beginPath(); ctx.moveTo(-58, -208); ctx.quadraticCurveTo(0, -164, 58, -208); ctx.lineTo(112, -188); ctx.lineTo(206, -92); ctx.lineTo(146, -38); ctx.lineTo(118, -66); ctx.quadraticCurveTo(110, 80, 120, 222); ctx.quadraticCurveTo(0, 240, -120, 222); ctx.quadraticCurveTo(-110, 80, -118, -66); ctx.lineTo(-146, -38); ctx.lineTo(-206, -92); ctx.lineTo(-112, -188); ctx.closePath();
  const g = ctx.createLinearGradient(-150, -150, 150, 200); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#eef2f6'); g.addColorStop(1, '#c9d3de'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#8fa0b2'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,140,160,0.35)'; ctx.lineWidth = 3; for (const p of [[-96, -40, -70, 90, -92, 200], [92, -20, 60, 80, 88, 205], [-20, 120, 6, 170, -14, 226]]){ ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-64, -200); ctx.quadraticCurveTo(0, -148, 64, -200); ctx.stroke();
  [[-46, -78, 40], [46, 14, 44], [-40, 112, 42]].forEach(([x, y, r], i) => { const [n, , , c] = FLECK[i], rest = Math.exp(-3.6*AKT[n](T)), q = wuerfel(31 + i); ctx.beginPath(); for (let k = 0; k <= 26; k++){ const a = k/26*Math.PI*2, d = r*(0.8 + 0.3*Math.sin(a*3 + i) * 0.6 + 0.12*Math.sin(a*7 + i*2)); ctx.lineTo(x + Math.cos(a)*d, y + Math.sin(a)*d*0.86); } ctx.closePath(); const h = ctx.createRadialGradient(x - 8, y - 8, 4, x, y, r*1.1); h.addColorStop(0, `rgba(${c},${0.95*rest})`); h.addColorStop(0.8, `rgba(${c.map(v => v*0.82|0)},${0.85*rest})`); h.addColorStop(1, `rgba(${c},${0.3*rest})`); ctx.fillStyle = h; ctx.fill(); for (let k = 0; k < 5; k++){ ctx.fillStyle = `rgba(${c},${0.8*rest})`; ctx.beginPath(); ctx.arc(x + (q()*2 - 1)*r*1.5, y + (q()*2 - 1)*r*1.3, 2 + q()*4, 0, 7); ctx.fill(); } }); ctx.restore();
  text(ctx, 'nach 30 Minuten waschen', 232, 566, {aus: 'center', px: 15});
  [[186, 214, 32, 170, 0], [278, 306, 330, 420, 1], [192, 404, 32, 470, 2]].forEach(([a, b, c, d, i]) => Szene.marke(ctx, a, b, c, d, FLECK[i][1], i === 1, W));
  const {X, Y} = diagramm(ctx, {x: 560, y: 72, w: 370, h: 270, x0: 0, x1: 90, ymax: 100, dy: 20, xt: [0, 20, 40, 60, 80], xn: 'Temperatur in °C', yn: 'Enzymaktivität in %'});
  linie(ctx, [[X(T), Y(0)], [X(T), Y(100)]], 'rgba(255,255,255,0.6)', 1.6, [5, 4]);
  FLECK.forEach(([n, , f], i) => { linie(ctx, Array.from({length: 91}, (_, k) => [X(k), Y(100*AKT[n](k))]), f, 3.5); ctx.fillStyle = f; ctx.beginPath(); ctx.arc(X(T), Y(100*AKT[n](T)), 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    const y = 450 + i*46; text(ctx, n, 510, y, {px: 15, farbe: f}); text(ctx, ['spaltet Proteine', 'spaltet Fette', 'spaltet Stärke'][i], 600, y, {px: 14, fett: false}); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(730, y - 9, 200, 18, 9); ctx.fill(); ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(730, y - 9, Math.max(18, 200*AKT[n](T)), 18, 9); ctx.fill(); });
}});

/* ====================================================================== Teil 3: PET */
const ueber = (t, a, b) => glatt((t - a)/(b - a));
const T_ = (ctx, x, y) => { ctx.save(); ctx.translate(x, y); ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i*Math.PI/3)*22, Math.sin(i*Math.PI/3)*22); ctx.closePath(); ctx.fillStyle = fuellung(ctx, FARBEN.blau, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke(); text(ctx, 'T', 0, 1, {aus: 'center', px: 16, farbe: '#fff'}); ctx.restore(); };
const E_ = (ctx, x, y) => { kugel(ctx, x, y, 14, FARBEN.gelb); text(ctx, 'E', x, y + 1, {aus: 'center', px: 14, farbe: '#2a2003'}); };
const ST3 = [[2, 'PET besteht aus langen Ketten. Zwei Bausteine wechseln sich ab: Terephthalsäure (T) und Ethylenglykol (E).', 'PET-Kette'], [6, 'Die PETase spaltet die Kette in kleine Bruchstücke aus je einem T und einem E. Sie heißen MHET.', 'PETase spaltet'], [9.4, 'Die MHETase zerlegt jedes MHET in die beiden Bausteine.', 'MHETase spaltet'], [99, 'Aus den Bausteinen lässt sich neues PET herstellen. So könnte ein Kreislauf entstehen.', 'neues PET']];
const teil3 = versuch({nr: 3, ende: 12.5, tempo: 0.9, stufen: ST3, zeichnen(ctx, t){
  const z = performance.now()/1000, n = 5, x0 = 110, d = 150, y0 = 170;
  schritte(ctx, 640, 420, 290, ST3.map(e => e[2]), ST3.findIndex(e => t <= e[0]));
  const zurueck = ueber(t, 10, 12.2);
  const k = [[-52, -8], [-44, 20], [-24, 28], [0, 30], [24, 28], [44, 20], [52, -8]];
  if (t > 1.2 && t < 6.6){ const x = lerp(-60, x0 + 4*d - 40, klemm((t - 1.4)/4, 0, 1)); ctx.globalAlpha = 1 - ueber(t, 6, 6.6); modellEnzym(ctx, x, y0 + 4, {s: 0.5, kontur: k, name: ''}); text(ctx, 'PETase', x, y0 + 56, {aus: 'center', px: 15, farbe: '#17240a'}); ctx.globalAlpha = 1; }
  if (t > 5.8 && t < 9.8){ const x = lerp(-60, x0 + 4*d + 40, klemm((t - 6)/2.9, 0, 1)); ctx.globalAlpha = 1 - ueber(t, 9.2, 9.8); modellEnzym(ctx, x, y0 + 98, {s: 0.5, kontur: k, name: ''}); text(ctx, 'MHETase', x, y0 + 150, {aus: 'center', px: 15, farbe: '#17240a'}); ctx.globalAlpha = 1; }
  const oben = [];
  for (let i = 0; i < n; i++){ const s = ueber(t, 2 + i*0.7, 2.7 + i*0.7), m = ueber(t, 6.2 + i*0.5, 7 + i*0.5), a = 1 - zurueck, sy = s*(70 + (i % 2)*46)*a, w = Math.sin(z*0.9 + i)*5*s*a;
    const p = [x0 + i*d, y0 + sy + w], q = [x0 + i*d + 74 + 10*m*a, y0 + sy + w + 62*m*a];
    if (i && s < 0.3) linie(ctx, [[x0 + (i - 1)*d + 74, y0], p], '#dfe8f2', 5); if (i && zurueck > 0.95) linie(ctx, [[x0 + (i - 1)*d + 74, y0], p], '#dfe8f2', 5);
    if (m < 0.4 || zurueck > 0.95) linie(ctx, [p, q], '#dfe8f2', 5); oben.push([p, q]); }
  for (const [p, q] of oben){ T_(ctx, ...p); E_(ctx, ...q); }
  T_(ctx, 60, 440); text(ctx, 'Terephthalsäure', 96, 440, {px: 15}); E_(ctx, 60, 490); text(ctx, 'Ethylenglykol', 96, 490, {px: 15}); T_(ctx, 330, 440); linie(ctx, [[354, 440], [380, 440]], '#dfe8f2', 5); E_(ctx, 392, 440); text(ctx, 'MHET (Bruchstück)', 418, 440, {px: 15});
  text(ctx, 'Kunststoff PET, zum Beispiel aus Flaschen', 480, 60, {aus: 'center', px: 16, farbe: '#ffd7ae'});
}});
teileStarten({1: teil1, 2: teil2, 3: teil3});
}
