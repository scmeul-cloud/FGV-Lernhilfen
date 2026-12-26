/* Hemmung von Enzymen
   Teil 1  Kompetitive Hemmung am Modell   Teil 2  Nichtkompetitive Hemmung am Modell
   Teil 3  Acarbose hemmt den Stärkeabbau (Rechenmodell, sechs Reagenzgläser)
   Teil 4  Kupfer-Ionen und Amylase (Schulversuch)   Teil 5  Allopurinol bei Gicht (Rechenmodell) */
{
const EX = 262, EY = 372, ES = 1.18;
const vmax = (S, km, v) => v*S/(km + S);
/* v-S-Diagramm mit ungehemmter und gehemmter Kurve; an = Stelle des Punkts auf der gehemmten Kurve */
function kurven(ctx, km, v, name, an){
  const D = {x: 640, y: 74, w: 284, h: 214, x0: 0, x1: 10, ymax: 10, dy: 100, xt: [], xn: 'Substratkonzentration', yn: 'Reaktionsgeschwindigkeit'}, {X, Y} = diagramm(ctx, D);
  const pk = (a, b) => Array.from({length: 81}, (_, i) => [X(i/8), Y(vmax(i/8, a, b))]);
  linie(ctx, [[X(0), Y(9.2)], [X(10), Y(9.2)]], 'rgba(255,215,174,0.7)', 1.4, [6, 5]); text(ctx, 'Maximalgeschwindigkeit', X(9.9), Y(9.2) - 11, {aus: 'right', px: 12, farbe: '#ffd7ae'});
  linie(ctx, pk(0.75, 9.2), '#a9cf62', 3); linie(ctx, pk(km, v), '#f0a04c', 3);
  [['ohne Hemmstoff', '#c4e486'], [name, '#ffc98f']].forEach(([n, f], i) => { linie(ctx, [[X(3.6), Y(1.9 - i)], [X(4.3), Y(1.9 - i)]], i ? '#f0a04c' : '#a9cf62', 3); text(ctx, n, X(4.55), Y(1.9 - i), {px: 13, farbe: f}); });
  const p = [X(an), Y(vmax(an, km, v))]; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(...p, 6, 0, 7); ctx.fill(); ctx.fillStyle = Szene.ORANGE; ctx.beginPath(); ctx.arc(...p, 4, 0, 7); ctx.fill();
}
const pfeilTeil = (t, a, b) => glatt((t - a)/(b - a));
function produkte(ctx, x, y, f){                        // zwei Bruchstücke verlassen die Tasche nach oben
  modellMolekuel(ctx, x - f*105, y - f*205, 'substrat', {teil: 'l', rot: -0.35*f, s: ES}); modellMolekuel(ctx, x + f*105, y - f*225, 'substrat', {teil: 'r', rot: 0.35*f, s: ES});
}

/* ====================================================================== Teil 1 */
const ST1 = [[2.2, 'Der Hemmstoff hat dieselbe Kontur wie das Substrat. Er gelangt in das aktive Zentrum.', 'Hemmstoff bindet'], [5, 'Das aktive Zentrum ist besetzt. Das Substrat trifft auf das Enzym, kann aber nicht binden.', 'Substrat wird abgewiesen'], [6.8, 'Der Hemmstoff wird nicht umgesetzt. Er löst sich nach kurzer Zeit wieder, die Hemmung ist reversibel.', 'Hemmstoff löst sich'], [8.8, 'Nun ist das Substrat zuerst da. Je mehr Substrat vorhanden ist, desto häufiger gewinnt es diesen Wettlauf.', 'Substrat bindet'], [99, 'Das Substrat wird umgesetzt, die Produkte verlassen das aktive Zentrum. Das Enzym ist unverändert.', 'Produkte werden frei']];
const teil1 = versuch({nr: 1, ende: 11.5, tempo: 1, stufen: ST1, zeichnen(ctx, t){
  modellEnzym(ctx, EX, EY, {s: ES});
  const h = bahn(t, [[0, 110, 110, 0.5], [2, EX, EY, 0], [5.2, EX, EY, 0], [6.8, 90, 160, -0.6], [11.5, 78, 120, -0.8]]), s = bahn(t, [[0, 440, 90, 0.4], [2.6, 420, 120, 0.2], [3.8, EX + 24, EY - 128, 0.1], [4.7, 415, 150, 0.35], [6.6, 400, 140, 0.2], [8.4, EX, EY, 0], [12, EX, EY, 0]]);
  if (t < 9.2) modellMolekuel(ctx, s[0], s[1], 'substrat', {rot: s[2], s: ES, name: 'Substrat'}); else produkte(ctx, EX, EY, pfeilTeil(t, 9.2, 11.4));
  modellMolekuel(ctx, h[0], h[1], 'hemm', {rot: h[2], s: ES, name: 'Hemmstoff', px: 14});
  if (t > 3.5 && t < 4.4) zeichenKreuz(ctx, EX + 92, EY - 96);
  Szene.marke(ctx, EX + 58, EY + 34, 470, 330, 'aktives Zentrum', true, W);
  kurven(ctx, 3, 9.2, 'kompetitiv gehemmt', lerp(0.7, 9.4, t/11.5)); schritte(ctx, 606, 398, 340, ST1.map(e => e[2]), ST1.findIndex(e => t <= e[0]));
}});
function zeichenKreuz(ctx, x, y){ ctx.fillStyle = '#b8372b'; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); linie(ctx, [[x - 5, y - 5], [x + 5, y + 5]], '#fff', 3); linie(ctx, [[x + 5, y - 5], [x - 5, y + 5]], '#fff', 3); }

/* ====================================================================== Teil 2 */
const ST2 = [[2, 'Dieser Hemmstoff ähnelt dem Substrat nicht. Er bindet an einer anderen Stelle, dem allosterischen Zentrum.', 'Hemmstoff bindet außen'], [3.6, 'Durch die Bindung verändert das Enzym seine Raumstruktur. Auch das aktive Zentrum verformt sich.', 'aktives Zentrum verformt'], [6, 'Das Substrat passt nicht mehr in das aktive Zentrum. Auch sehr viel Substrat ändert daran nichts.', 'Substrat passt nicht'], [8, 'Der Hemmstoff löst sich wieder. Das Enzym nimmt seine ursprüngliche Form an.', 'Hemmstoff löst sich'], [99, 'Jetzt kann das Substrat binden und wird umgesetzt.', 'Reaktion läuft wieder']];
const teil2 = versuch({nr: 2, ende: 12.5, tempo: 1, stufen: ST2, zeichnen(ctx, t){
  const v = pfeilTeil(t, 2, 3.4) - pfeilTeil(t, 6.9, 7.9), nx = EX + 141*ES, ny = EY + 83*ES;
  modellEnzym(ctx, EX, EY, {s: ES, verzerrt: v, nische: true});
  const h = bahn(t, [[0, 545, 590], [2, nx, ny], [6, nx, ny], [7.4, 520, 585], [13, 545, 596]]), s = bahn(t, [[0, 120, 100, -0.4], [3.4, 150, 120, -0.2], [4.6, EX - 4, EY - 58, 0], [5.6, EX - 60, EY - 170, -0.3], [8, 200, 130, -0.2], [9.4, EX, EY, 0], [13, EX, EY, 0]]);
  if (t < 10) modellMolekuel(ctx, s[0], s[1], 'substrat', {rot: s[2], s: ES, name: 'Substrat'}); else produkte(ctx, EX, EY, pfeilTeil(t, 10, 12.3));
  modellKlein(ctx, h[0], h[1]);
  if (t > 4.4 && t < 5.4) zeichenKreuz(ctx, EX + 88, EY - 92);
  Szene.marke(ctx, EX + 52, EY + 26, 470, 330, 'aktives Zentrum', true, W);
  if (t < 1.8 || t > 7.6) Szene.marke(ctx, nx - 14, ny, 440, 540, 'allosterisches Zentrum', true, W);
  Szene.marke(ctx, h[0] - 14, h[1] + 6, 400, 602, 'Hemmstoff', false, W);
  kurven(ctx, 0.75, 5, 'nichtkompetitiv gehemmt', lerp(0.7, 9.4, t/12.5)); schritte(ctx, 606, 398, 340, ST2.map(e => e[2]), ST2.findIndex(e => t <= e[0]));
}});

/* ====================================================================== Teil 3: Stärkeabbau mit Acarbose */
const ACARBOSE = [0, 0.02, 0.05, 0.1, 0.2];           // mg/ml, Rechenmodell: kompetitive Hemmung
const abbau = i => { const out = [1]; let S = 1; for (let k = 0; k < 1000; k++){ S = Math.max(0, S - 0.01*0.3*S/(0.45*(1 + i/0.045) + S)*1.35); out.push(S); } return t => out[Math.min(1000, Math.round(t*100))]; };
window.ACARBOSE_MODELL = {ACARBOSE, abbau};
const REST = ACARBOSE.map(abbau);
/* Stärkekette aus Glucose-Bausteinen */
function kette(ctx, x, y, n, u, farbe = FARBEN.blau){ let l = null; for (let i = 0; i < n; i++){ const p = [x + i*21, y + Math.sin(i*0.9 + u)*7]; if (l) linie(ctx, [l, p], '#dfe8f2', 3); l = p; } for (let i = 0; i < n; i++) sechseck(ctx, x + i*21, y + Math.sin(i*0.9 + u)*7, 10, farbe); }
function sechseck(ctx, x, y, r, f){ ctx.save(); ctx.translate(x, y); ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i*Math.PI/3)*r, Math.sin(i*Math.PI/3)*r); ctx.closePath(); ctx.fillStyle = fuellung(ctx, f, r); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
const GLAS3 = [{name: '1', inhalt: ['ohne Amylase', 'nur Stärke'], bild: () => ({farbe: iodfarbe(1)})}, ...ACARBOSE.map((c, i) => ({name: String(i + 2), inhalt: [c ? zahl(c, 2) + ' mg/ml' : 'keine Acarbose', c ? 'Acarbose' : 'nur Amylase'], bild: t => ({farbe: iodfarbe(REST[i](t))})}))];
const teil3 = versuch({nr: 3, ende: 10, tempo: 0.9, einheit: t => zahl(t, 1) + ' min', stufen: [[0.05, 'Alle Gläser enthalten gleich viel Stärke und Iod-Kaliumiodid-Lösung. In die Gläser 2 bis 6 wird im selben Moment Amylase gegeben.'], [2.5, 'Die Amylase spaltet Stärke zu Maltose. Die blauschwarze Farbe verschwindet nach und nach.'], [6, 'Mit mehr Acarbose verblasst die Farbe langsamer.'], [9.9, 'Glas 2 ist schon fast farblos bis gelb. In Glas 6 ist noch viel Stärke vorhanden.'], [99, 'Nach 10 Minuten: Je mehr Acarbose zugegeben wurde, desto dunkler ist die Lösung geblieben.']], zeichnen(ctx, t, dt){
  gestell(ctx, {x: 34, y: 400, w: 610}, GLAS3, t, dt); const z = performance.now()/1000;
  lupenkreis(ctx, 810, 158, 122, c => {
    const u = (z*0.45) % 1; c.save(); c.translate(790, 176); c.scale(0.42, 0.42); modellEnzym(c, 0, 0, {name: 'Amylase', kontur: [[-62, -6], [-54, 22], [-30, 30], [0, 32], [30, 30], [54, 22], [62, -6]]}); c.restore();
    kette(c, 700 + u*42 - 42, 176, 5, 0); kette(c, 806 + u*30, 176 - u*46, 2, 0); kette(c, 846, 108 - u*20, 2, 1); kette(c, 838, 246 + Math.sin(z)*5, 2, 2); }, [153, 380]);
  Szene.schild(ctx, 684, 294, 'Glas 2: Amylase spaltet Stärke', '#ffd7ae');
  lupenkreis(ctx, 810, 440, 122, c => {
    c.save(); c.translate(790, 456); c.scale(0.42, 0.42); modellEnzym(c, 0, 0, {name: 'Amylase', kontur: [[-62, -6], [-54, 22], [-30, 30], [0, 32], [30, 30], [54, 22], [62, -6]]}); c.restore();
    kette(c, 769, 455, 1, 0, FARBEN.hemm); kette(c, 790, 456, 2, 0, FARBEN.hemm); kette(c, 712, 368 + Math.sin(z)*6, 9, z*0.3); kette(c, 860, 520 + Math.cos(z)*4, 2, 1, FARBEN.hemm); }, [593, 380]);
  Szene.schild(ctx, 684, 576, 'Glas 6: Acarbose blockiert das Enzym', '#ffd7ae');
}});

/* ====================================================================== Teil 4: Kupfer-Ionen */
const ampel = (a, b) => t => ({farbe: t < 5.2 ? mischfarbe([236, 238, 236, 0.35], a, (t - 5)*8) : a, truebe: t < 5 ? 0.25 : 0});
const G4 = [
  {name: 'A', inhalt: ['Amylase', 'Stärke', '–'], bild: ampel([226, 178, 62, 0.55])},
  {name: 'B', inhalt: ['Amylase', 'Stärke', 'Kupfersulfat'], bild: t => ({...ampel([20, 18, 58, 0.97])(t), ...(t < 5 ? {farbe: [168, 214, 232, 0.4]} : {})})},
  {name: 'C', inhalt: ['Wasser', 'Stärke', '–'], bild: ampel([16, 16, 52, 0.98])},
  {name: 'D', inhalt: ['Wasser', 'Stärke', 'Kupfersulfat'], bild: t => ({...ampel([20, 18, 58, 0.97])(t), ...(t < 5 ? {farbe: [168, 214, 232, 0.4]} : {})})}];
function kupfer(ctx, x, y){ kugel(ctx, x, y, 15, ['#d8f0ff', '#4f9fd0', '#17486a']); text(ctx, 'Cu²⁺', x, y + 1, {aus: 'center', px: 12, farbe: '#fff'}); }
const teil4 = versuch({nr: 4, ende: 7, tempo: 0.7, einheit: t => t < 5 ? zahl(t, 1) + ' min' : 'Iod-Probe', stufen: [[0.05, 'Alle Gläser stehen im Wasserbad bei 40 °C. In B und D wurden vorher einige Tropfen Kupfersulfat-Lösung gegeben.'], [5, 'Die Amylase hat fünf Minuten Zeit, die Stärke abzubauen. Von außen ist kaum etwas zu sehen.'], [5.6, 'Jetzt werden in jedes Glas drei Tropfen Iod-Kaliumiodid-Lösung gegeben.'], [99, 'Nur Glas A bleibt gelbbraun. Dort ist die Stärke abgebaut. In B, C und D ist noch Stärke vorhanden.']], zeichnen(ctx, t, dt){
  gestell(ctx, {x: 34, y: 400, w: 540}, G4, t, dt); const e = pfeilTeil(t, 0.4, 3.4), z = performance.now()/1000;
  if (t > 5 && t < 5.7) for (let i = 0; i < 4; i++){ const x = 34 + 135*(i + 0.5), u = ((t - 5)*4.2) % 1; ctx.fillStyle = '#8a4a14'; ctx.beginPath(); ctx.arc(x, 150 + u*140, 4.5, 0, 7); ctx.fill(); }
  lupenkreis(ctx, 778, 288, 158, c => { const b = enzymBild(86, e*0.62); c.drawImage(b, 778 - b.g, 292 - b.g, 2*b.g, 2*b.g);
    [[-52, 30], [36, -44], [48, 46], [-30, -56]].forEach(([a, d], i) => { const f = pfeilTeil(t, 0.2 + i*0.25, 1.4 + i*0.35); kupfer(c, 778 + a*lerp(2.5, 1, f) + Math.sin(z + i)*(1 - f)*6, 292 + d*lerp(2.4, 1, f)); });
    kette(c, 650, 176 + Math.sin(z)*4, 13, z*0.3); }, [34 + 135*1.5, 370]);
  Szene.schild(ctx, 640, 470, t < 0.5 ? 'Glas B: Amylase mit Kupfer-Ionen' : 'Glas B: Raumstruktur zerstört, Stärke bleibt', '#ffd7ae');
}});
/* ====================================================================== Teil 5: Allopurinol, Regler = Xanthinkonzentration */
const OHNE = S => 100*S/(2 + S), MIT = S => 100*S/(9 + S);
function kasten(ctx, x, y, w, t, f){ ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(x, y - 19, w, 38, 6); ctx.fill(); text(ctx, t, x + w/2, y + 1, {aus: 'center', px: 15, farbe: '#14202b'}); }
const teil5 = versuch({nr: 5, ende: 24, tempo: 2.4, einheit: t => zahl(t, 1) + ' µmol/l', stufen: [[0.1, 'Ohne Xanthin entsteht keine Harnsäure. Erhöhe die Konzentration mit dem Regler.'], [6, 'Bei wenig Xanthin besetzt meistens Allopurinol das aktive Zentrum. Es entsteht viel weniger Harnsäure.'], [14, 'Je mehr Xanthin vorhanden ist, desto öfter bindet es vor dem Allopurinol.'], [99, 'Bei sehr viel Xanthin nähern sich beide Kurven an. Das spricht für eine kompetitive Hemmung.']], zeichnen(ctx, S){
  const z = performance.now()/1000;
  kasten(ctx, 30, 62, 96, 'Purine', '#ffd9a0'); kasten(ctx, 206, 62, 96, 'Xanthin', '#d9b8f2'); kasten(ctx, 418, 62, 110, 'Harnsäure', '#fff0a8');
  for (const [a, b] of [[130, 200], [308, 412]]){ linie(ctx, [[a, 62], [b, 62]], '#dfe8f2', 3); linie(ctx, [[b - 10, 55], [b, 62], [b - 10, 69]], '#dfe8f2', 3); }
  text(ctx, 'Xanthinoxidase', 360, 40, {aus: 'center', px: 13, farbe: '#c4e486'}); text(ctx, 'aus Nahrung und Zellabbau', 30, 98, {px: 12, fett: false, farbe: '#b9c8d8'}); text(ctx, 'zu viel davon: Gicht', 418, 98, {px: 12, fett: false, farbe: '#ffd7ae'});
  // Das aktive Zentrum wird abwechselnd besetzt, Anteil nach dem Modell
  const X0 = 270, Y0 = 380, n = Math.floor(z/2.4), u = (z/2.4) % 1, r = wuerfel(n*7 + 3)(), xan = r < S/(S + 7), fern = u < 0.25 ? 1 - glatt(u/0.25) : u > 0.75 ? glatt((u - 0.75)/0.25) : 0;
  modellEnzym(ctx, X0, Y0, {s: 1.1, name: 'Xanthinoxidase'});
  const m = [X0 + (u < 0.5 ? -120 : 130)*fern, Y0 - 230*fern], rot = (u < 0.5 ? -0.5 : 0.5)*fern;
  modellMolekuel(ctx, m[0], m[1], xan ? 'substrat' : 'hemm', {rot, s: 1.1, name: xan ? (u > 0.5 ? 'Harnsäure' : 'Xanthin') : 'Allopurinol', px: xan ? 14 : 12, farbe: xan && u > 0.5 ? 'gelb' : undefined, alpha: 1 - glatt((fern - 0.7)/0.3)});
  text(ctx, xan ? 'Xanthin wird umgesetzt' : 'Allopurinol besetzt das aktive Zentrum', X0, 588, {aus: 'center', px: 15, farbe: xan ? '#c4e486' : '#ffc98f'});
  const D = {x: 654, y: 160, w: 272, h: 270, x0: 0, x1: 24, ymax: 100, dy: 20, xt: [0, 6, 12, 18, 24], xn: 'Xanthin in µmol/l', yn: 'Geschwindigkeit in % vom Maximum'}, {X, Y} = diagramm(ctx, D);
  for (const [f, c] of [[OHNE, '#a9cf62'], [MIT, '#f0a04c']]){ linie(ctx, Array.from({length: 97}, (_, i) => [X(i/4), Y(f(i/4))]), c, 3); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(S), Y(f(S)), 6, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(S), Y(f(S)), 4, 0, 7); ctx.fill(); }
  linie(ctx, [[X(S), Y(0)], [X(S), Y(OHNE(S))]], 'rgba(255,255,255,0.5)', 1.3, [4, 4]);
  text(ctx, 'ohne Allopurinol: ' + Math.round(OHNE(S)) + ' %', 654, 510, {px: 15, farbe: '#c4e486'}); text(ctx, 'mit Allopurinol: ' + Math.round(MIT(S)) + ' %', 654, 534, {px: 15, farbe: '#ffc98f'});
}});
teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4, 5: teil5});
}
