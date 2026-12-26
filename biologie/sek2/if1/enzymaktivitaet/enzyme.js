/* Enzyme mit der Spritzentechnik (Katalase zersetzt Wasserstoffperoxid)
   Teil 1  Versuch mit zwei Spritzen und Dreiwegehahn, Zeitregler, Volumen-Zeit-Diagramm
   Teil 2  Reaktion im aktiven Zentrum, Energiediagramm
   Teil 3  Temperatur   Teil 4  pH-Wert   Teil 5  Substratkonzentration
   Teil 6  Hemmung (Teile 3 bis 6 je: einstellen, 30 s messen, Punkt eintragen)
   Alle Volumina stammen aus einem Rechenmodell (Michaelis-Menten mit Substratverbrauch), siehe KIN. */
{
/* ---------- Rechenmodell ---------- */
const KIN = (() => {
  const VMAX25 = 24;      // ml Sauerstoff pro Minute bei 25 °C und pH 7, Substratsättigung
  const KM = 0.05;        // mol/l im Reaktionsgemisch
  const VM = 24;          // l/mol, molares Gasvolumen bei Raumtemperatur
  const fT = T => (1/(1 + Math.exp((T - 45)/3)))*2**((T - 25)/10);        // RGT-Regel und Denaturierung
  const pHroh = p => 1/(1 + 10**(5 - p) + 10**(p - 9));
  const fP = p => pHroh(p)/pHroh(7);
  const c0 = proz => proz*10/34.01/2;                                      // 5 ml + 5 ml: Konzentration halbiert
  const vGes = proz => c0(proz)*0.010/2*VM*1000;                           // ml Sauerstoff bei vollständigem Umsatz
  function verlauf(proz, akt, tEnde, kmF = 1, dt = 0.25){                  // kmF: Km-Faktor bei kompetitiver Hemmung; Volumen nach 0, dt, 2dt … Sekunden
    const S0 = c0(proz), Vg = vGes(proz), out = [0];
    let V = 0;
    const rate = v => { const S = S0*(1 - v/(Vg || 1)); return S <= 0 ? 0 : VMAX25*akt*S/(KM*kmF + S)/60; };
    for (let t = 0; t < tEnde - 1e-9; t += dt){ const k = rate(V); V = Math.min(Vg, V + dt*rate(V + k*dt/2)); out.push(V); }
    return out;
  }
  const bei = (kurve, t, dt = 0.25) => { const u = klemm(t/dt, 0, kurve.length - 1), i = Math.floor(u); return lerp(kurve[i], kurve[Math.min(i + 1, kurve.length - 1)], u - i); };
  const v30 = (proz, akt, kmF) => 2*verlauf(proz, akt, 30, kmF).at(-1);              // ml pro Minute aus der 30-s-Messung
  return {VMAX25, fT, fP, vGes, verlauf, bei, v30};
})();
window.ENZYM_MODELL = KIN; // zum Nachrechnen in der Konsole

/* ====================================================================== Teil 1 */
const teil1 = (() => {
  const ctx = leinwand('szene1'), regler = $('zeit1'), TV = 12, TE = 180;     // t < 0: Vorbereitung
  const kurve = KIN.verlauf(1, 1, TE), lup = new Lupe(800, 438, 122, [[-0.38, 0.32, 0.3, -0.3], [0.42, -0.05, 0.3, 0.5]], 5.5);
  let t = -TV, laeuft = false, kontrolle = false;
  const V = s => kontrolle ? 0 : KIN.bei(kurve, Math.max(0, s));
  function untertitel(){
    const v = zahl(V(t));
    $('ut1').textContent =
      t <= -TV + 0.1 ? 'Ausgangslage: Links 5 ml Wasserstoffperoxid-Lösung (1 %), rechts 5 ml Kartoffelsaft. Der Hahn verbindet beide Spritzen.' :
      t < -4 ? 'Das Wasserstoffperoxid wird zügig in die große Spritze gedrückt.' :
      t < 0 ? 'Der Hahn wird gedreht: OFF zeigt zur kleinen Spritze, sie ist jetzt gesperrt. Die Stoppuhr startet.' :
      kontrolle ? 'Kontrollversuch mit gekochtem Kartoffelsaft: Es entsteht kein Gas, der Kolben bleibt bei 10 ml stehen.' :
      t < 5 ? 'Im Gemisch steigen sofort Gasblasen auf.' :
      t < 45 ? `Nach ${Math.round(t)} s sind ${v} ml Sauerstoff entstanden. Der Kolben bewegt sich gleichmäßig und schnell nach außen.` :
      t < 120 ? `Nach ${Math.round(t)} s sind ${v} ml Sauerstoff entstanden. Der Kolben wird immer langsamer.` :
      `Nach ${Math.round(t)} s sind ${v} ml Sauerstoff entstanden. Fast das gesamte Wasserstoffperoxid ist verbraucht.`;
  }
  function setzen(x){ t = klemm(x, -TV, TE); regler.value = t; $('zeitWert1').textContent = t < 0 ? 'Start' : Math.round(t) + ' s'; untertitel(); }
  function knopf(){ $('play1').textContent = laeuft ? 'Pause' : t >= TE ? 'Noch einmal' : 'Abspielen'; }
  regler.addEventListener('input', () => { laeuft = false; setzen(+regler.value); knopf(); });
  $('play1').addEventListener('click', () => { if (!laeuft && t >= TE) setzen(-TV); laeuft = !laeuft; knopf(); });
  $('kontrolle1').addEventListener('click', e => { kontrolle = !kontrolle; e.currentTarget.setAttribute('aria-pressed', kontrolle); e.currentTarget.classList.toggle('on', kontrolle); gasblasen.length = 0; lup.mol = []; lup.erst = false; setzen(-TV); laeuft = true; knopf(); });
  setzen(-TV);
  return dt => {
    if (laeuft){ setzen(t + dt*(t < 0 ? 4 : 10)); if (t >= TE){ laeuft = false; knopf(); } }
    const inj = glatt((t + TV - 1)/7), v = V(t), rate = t < 0 ? 0 : (V(t + 1) - V(t));
    const rest = kontrolle ? 1 : 1 - v/KIN.vGes(1), da = t > -7;
    hintergrund(ctx, 172);
    const a = apparat(ctx, {cy: 118, klein: 5*(1 - inj), gross: 5 + 5*inj + v, fluessig: 5 + 5*inj, hahn: (t + 3.5)/3, rate: rate*3.5, dt, gemischt: inj, weg: t < 0});
    // Diagramm
    const D = {x: 84, y: 250, w: 500, h: 272, x0: 0, x1: TE, ymax: 20, dy: 5, xt: [0, 30, 60, 90, 120, 150, 180], xn: 'Zeit in s', yn: 'Volumen Sauerstoff in ml'};
    const {X, Y} = diagramm(ctx, D);
    if (t > 0){
      const p = []; for (let s = 0; s <= t; s += 1) p.push([X(s), Y(V(s))]); p.push([X(t), Y(v)]);
      linie(ctx, p, kontrolle ? '#c7b9a0' : '#ffb35c', 3.5);
      linie(ctx, [[X(t), Y(0)], [X(t), Y(v)], [X(0), Y(v)]], 'rgba(255,255,255,0.45)', 1.2, [4, 4]);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(t), Y(v), 6, 0, 7); ctx.fill(); ctx.fillStyle = Szene.ORANGE; ctx.beginPath(); ctx.arc(X(t), Y(v), 4, 0, 7); ctx.fill();
    }
    // Lupe
    lup.entf = kontrolle ? 1 : 0; lup.soll = da ? Math.round(18*rest) : 0; lup.rate = t < 0 || kontrolle ? 0 : 5*rate/0.3; lup.schritt(dt);
    lup.zeichnen(ctx, BX + 26, 146); legende(ctx, 698, 582);
    if (t < 0){
      Szene.marke(ctx, 215, 118, 120, 208, 'Wasserstoffperoxid-Lösung', false, W);
      Szene.marke(ctx, HX - 10, 118, HX - 30, 40, 'Dreiwegehahn', false, W);
      Szene.marke(ctx, BX + 14, 130, 440, 208, kontrolle ? 'gekochter Kartoffelsaft (Kontrolle)' : 'Kartoffelsaft mit Katalase', true, W);
      Szene.marke(ctx, a.x1 + 90, 118, 660, 40, 'beweglicher Kolben', true, W);
    } else if (t > 5 && !kontrolle) Szene.marke(ctx, BX + (a.x1 - BX)*0.7, 88, 700, 40, 'Sauerstoff', true, W);
    if (lup.entf) Szene.schild(ctx, 722, 300, 'Katalase denaturiert', '#ffd7ae');
  };
})();

/* ====================================================================== Teil 2 */
const teil2 = (() => {
  const ctx = leinwand('szene2'), regler = $('weg2'), TE = 11, FX = 285, FY = 392, RE = 176;
  let t = 0, laeuft = false, bild = null;
  /* Atome: O1 O2 H1 H2 (erstes Molekül), O3 O4 H3 H4 (zweites Molekül) */
  const per = (n, x, y) => ({['O' + n]: [x - 13, y + 4], ['O' + (n + 1)]: [x + 13, y - 4], ['H' + n]: [x - 28, y - 10], ['H' + (n + 1)]: [x + 28, y + 10]});
  const wasser = (o, a, b, x, y) => ({[o]: [x, y], [a]: [x - 17, y - 13], [b]: [x + 17, y - 13]});
  const o2 = (x, y) => ({O3: [x - 12, y], O4: [x + 12, y]});
  const AG = {O1: [-6, -34], O2: [12, -56], H1: [-28, -46], H2: [32, -70]}, BG = {O3: [-14, -84], O4: [14, -88], H3: [-30, -70], H4: [30, -74]};
  const KEY = [
    [0, {...per(1, -175, -325), ...per(3, 185, -325)}],
    [1.2, {...per(1, -5, -225), ...per(3, 190, -318)}],
    [2, {...AG, ...per(3, 186, -322)}], [3, {...AG, ...per(3, 190, -326)}],
    [4, {O1: [0, -32], ...wasser('O2', 'H1', 'H2', 6, -84), ...per(3, 185, -322)}],
    [5.2, {O1: [0, -32], ...wasser('O2', 'H1', 'H2', -8, -225), ...per(3, 188, -326)}],
    [6, {O1: [0, -32], ...wasser('O2', 'H1', 'H2', -180, -325), ...per(3, 120, -290)}],
    [6.8, {O1: [0, -32], ...wasser('O2', 'H1', 'H2', -184, -322), ...per(3, 0, -215)}],
    [7.5, {O1: [0, -32], ...wasser('O2', 'H1', 'H2', -180, -326), ...BG}],
    [8.4, {O1: [0, -32], ...wasser('O2', 'H1', 'H2', -184, -322), ...BG}],
    [9.2, {...wasser('O1', 'H3', 'H4', 0, -40), ...wasser('O2', 'H1', 'H2', -180, -326), ...o2(0, -98)}],
    [10, {...wasser('O1', 'H3', 'H4', 0, -90), ...wasser('O2', 'H1', 'H2', -183, -323), ...o2(10, -225)}],
    [11, {...wasser('O1', 'H3', 'H4', -20, -262), ...wasser('O2', 'H1', 'H2', -180, -326), ...o2(180, -325)}]
  ];
  const STUFE = [
    [2, 'Das Substrat Wasserstoffperoxid gelangt in das aktive Zentrum. Es passt genau hinein.', 'Enzym + Substrat'],
    [3, 'Der Enzym-Substrat-Komplex ist entstanden. Die Bindungen im Substrat werden gelockert.', 'Enzym-Substrat-Komplex'],
    [6, 'Ein Sauerstoffatom bleibt am Eisen-Ion gebunden. Das erste Wassermolekül verlässt das aktive Zentrum.', 'Zwischenstufe, erstes Wasser'],
    [8.4, 'Ein zweites Molekül Wasserstoffperoxid bindet im aktiven Zentrum.', 'Zweites Substratmolekül'],
    [99, 'Ein Sauerstoffmolekül und das zweite Wassermolekül werden frei. Das Enzym ist unverändert und sofort wieder einsatzbereit.', 'Enzym + Produkte']
  ];
  const lage = () => { let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const [a, A] = KEY[i], [b, B] = KEY[i + 1], f = glatt((t - a)/(b - a)), r = {}; for (const k in A) r[k] = [lerp(A[k][0], B[k][0], f), lerp(A[k][1], B[k][1], f)]; return r; };
  function setzen(x){ t = klemm(x, 0, TE); regler.value = t; const i = STUFE.findIndex(s => t <= s[0]); $('ut2').textContent = STUFE[i][1]; $('wegWert2').textContent = 'Schritt ' + (i + 1); }
  function knopf(){ $('play2').textContent = laeuft ? 'Pause' : t >= TE ? 'Noch einmal' : 'Abspielen'; }
  regler.addEventListener('input', () => { laeuft = false; setzen(+regler.value); knopf(); });
  $('play2').addEventListener('click', () => { if (!laeuft && t >= TE) setzen(0); laeuft = !laeuft; knopf(); });
  setzen(0);
  /* Energieverlauf: Edukte oben, Produkte unten; ohne Enzym ein hoher Berg, mit Enzym zwei kleine */
  const huegel = (x, m, b) => Math.exp(-(((x - m)/b)**2));
  const basis = x => lerp(0.56, 0.13, glatt((x - 0.3)/0.45));
  const ohne = x => basis(x) + 0.40*huegel(x, 0.46, 0.13), mit = x => basis(x) + 0.10*huegel(x, 0.36, 0.055) + 0.13*huegel(x, 0.58, 0.06);
  const fort = s => s < 2 ? lerp(0, 0.27, s/2) : s < 3 ? lerp(0.27, 0.32, s - 2) : s < 4 ? lerp(0.32, 0.45, s - 3) : s < 7.5 ? lerp(0.45, 0.5, (s - 4)/3.5) : s < 8.4 ? lerp(0.5, 0.55, (s - 7.5)/0.9) : s < 9.2 ? lerp(0.55, 0.7, (s - 8.4)/0.8) : lerp(0.7, 1, (s - 9.2)/1.8);
  return dt => {
    if (laeuft){ setzen(t + dt*1.1); if (t >= TE){ laeuft = false; knopf(); } }
    hintergrund(ctx);
    if (!bild){ bild = document.createElement('canvas'); bild.width = bild.height = 860; const c = bild.getContext('2d'); c.scale(2, 2); enzymZeichnen(c, ENZ_GROSS, 215, 215, RE); }
    ctx.drawImage(bild, FX - 215, FY + 44 - 215, 430, 430);
    // Häm-Gruppe mit Eisen-Ion am Boden der Tasche
    const hg = ctx.createLinearGradient(0, FY - 7, 0, FY + 9); hg.addColorStop(0, '#e2685a'); hg.addColorStop(1, '#6d1712');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(FX - 52, FY - 5, 104, 13, 6); ctx.fill(); kugel(ctx, FX, FY, 15, F_FE);
    text(ctx, 'Fe', FX, FY + 1, {aus: 'center', px: 13, farbe: '#fff'});
    const p = lage(), bind = (a, b, x) => { if (x <= 0) return; ctx.strokeStyle = `rgba(255,236,170,${x})`; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(FX + p[a][0], FY + p[a][1]); ctx.lineTo(b ? FX + p[b][0] : FX, b ? FY + p[b][1] : FY); ctx.stroke(); ctx.setLineDash([]); };
    for (const k of ['O1', 'O2', 'O3', 'O4', 'H1', 'H2', 'H3', 'H4']) kugel(ctx, FX + p[k][0], FY + p[k][1], k[0] === 'O' ? 16 : 10, k[0] === 'O' ? F_O : F_H);
    for (const k in p) text(ctx, k[0], FX + p[k][0], FY + p[k][1] + 1, {aus: 'center', px: k[0] === 'O' ? 14 : 11, farbe: k[0] === 'O' ? '#fff' : '#26323f'});
    if (t >= 2 && t < 3.6) bind('O1', null, 0.9);
    if (t < 1.5){ Szene.marke(ctx, FX - 175 + (p.O1[0] + 188), FY + p.O1[1] - 14, 130, 24, 'Wasserstoffperoxid (Substrat)', true, W); }
    if (t > 5.9) Szene.marke(ctx, FX - 180, FY - 312, 60, 118, 'Wasser', true, W);
    if (t > 10.6){ Szene.marke(ctx, FX + p.O4[0], FY + p.O4[1], 480, 30, 'Sauerstoff', true, W); }
    Szene.marke(ctx, FX + 63, FY - 34, 408, 214, 'aktives Zentrum', true, W);
    Szene.marke(ctx, FX - 120, FY + 120, 20, 594, 'Enzym Katalase', true, W);
    Szene.marke(ctx, FX - 46, FY + 1, 20, 250, 'Häm-Gruppe mit Eisen-Ion', true, W);
    // Energiediagramm
    const d = {x: 600, y: 70, w: 325, h: 330}, X = u => d.x + u*d.w, Y = e => d.y + d.h - e*d.h;
    ctx.fillStyle = 'rgba(8,20,35,0.55)'; ctx.beginPath(); ctx.roundRect(d.x - 40, d.y - 48, d.w + 62, d.h + 92, 8); ctx.fill();
    linie(ctx, [[d.x, d.y - 10], [d.x, d.y + d.h], [d.x + d.w + 6, d.y + d.h]], '#dfe8f2', 2);
    ctx.save(); ctx.translate(d.x - 18, d.y + d.h/2); ctx.rotate(-Math.PI/2); text(ctx, 'Energie', 0, 0, {aus: 'center'}); ctx.restore();
    text(ctx, 'Reaktionsverlauf', d.x + d.w, d.y + d.h + 22, {aus: 'right'});
    const pk = f => Array.from({length: 101}, (_, i) => [X(i/100), Y(f(i/100))]);
    linie(ctx, pk(ohne), '#9fb4cb', 2.5, [7, 5]); linie(ctx, pk(mit), '#a9cf62', 3.5);
    text(ctx, 'ohne Enzym', X(0.63), Y(0.80), {farbe: '#c3d2e2'}); text(ctx, 'mit Katalase', X(0.70), Y(0.36), {farbe: '#c4e486'});
    const mx = 0.455, my = Math.max(...Array.from({length: 101}, (_, i) => ohne(i/100)));
    linie(ctx, [[X(0.02), Y(0.56)], [X(0.5), Y(0.56)]], 'rgba(255,255,255,0.35)', 1, [3, 4]);
    const pfeil = (x, u, o, f) => { linie(ctx, [[x, u], [x, o + 3]], f, 2); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(x, o); ctx.lineTo(x - 5, o + 9); ctx.lineTo(x + 5, o + 9); ctx.fill(); };
    pfeil(X(0.12), Y(0.56), Y(my), '#c3d2e2'); linie(ctx, [[X(0.08), Y(my)], [X(0.46), Y(my)]], 'rgba(255,255,255,0.35)', 1, [3, 4]);
    text(ctx, 'Aktivierungsenergie', X(0.03), Y(my) - 14, {px: 13, farbe: '#c3d2e2'});
    text(ctx, '2 H₂O₂', X(0.02), Y(0.50), {px: 14}); text(ctx, '2 H₂O + O₂', X(0.99), Y(0.07), {px: 14, aus: 'right'});
    const u = fort(t); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(u), Y(mit(u)), 8, 0, 7); ctx.fill(); ctx.fillStyle = Szene.ORANGE; ctx.beginPath(); ctx.arc(X(u), Y(mit(u)), 5.5, 0, 7); ctx.fill();
    // Schrittleiste
    const akt = STUFE.findIndex(s => t <= s[0]);
    STUFE.forEach((s, i) => { const y = 462 + i*30; ctx.fillStyle = i === akt ? 'rgba(240,136,62,0.92)' : 'rgba(8,20,35,0.6)'; ctx.beginPath(); ctx.roundRect(560, y - 13, 387, 26, 5); ctx.fill(); text(ctx, `${i + 1}   ${s[2]}`, 572, y + 1, {farbe: i === akt ? '#1b1207' : '#cbd8e6'}); });
  };
})();

/* ====================================================================== Teile 3 bis 5: messen und Punkt eintragen */
function messreihe(o){
  const ctx = leinwand('szene' + o.nr), regler = $('regler' + o.nr), wert = $('reglerWert' + o.nr), bMess = $('messen' + o.nr), bKurve = $('kurve' + o.nr);
  const lup = new Lupe(778, 420, 142, o.enzyme, 6), D = {x: 84, y: 250, w: 452, h: 280, ...o.dia};
  const arten = o.arten || [{}], wahl = [...document.querySelectorAll(`[data-art${o.nr}]`)]; let art = 0;
  let x = +regler.value, lauf = null, punkte = [], zeigen = false, stand = null;   // stand: Ergebnis der letzten Messung
  const akt = (u, a = art) => o.akt(u)*(arten[a].akt ?? 1);
  const theorie = arten.map((A, a) => Array.from({length: 161}, (_, i) => { const u = lerp(D.x0, D.x1, i/160); return [u, KIN.v30(o.proz(u), akt(u, a), A.km)]; }));
  const meine = () => punkte.filter(p => p.art === art);
  const verschieden = () => new Set(meine().map(p => p.x)).size;
  function ui(){
    wert.textContent = o.text(x); regler.disabled = bMess.disabled = !!lauf; wahl.forEach((b, i) => { b.disabled = !!lauf; b.setAttribute('aria-pressed', i === art); b.classList.toggle('on', i === art); });
    bMess.textContent = lauf ? 'Messung läuft …' : '30 s messen';
    const darf = verschieden() >= 5 || document.body.classList.contains('lehrer'); if (!darf) zeigen = false;
    bKurve.disabled = !darf; bKurve.setAttribute('aria-pressed', zeigen); bKurve.textContent = zeigen ? 'Kurve ausblenden' : darf ? 'Kurve zeigen' : `Kurve zeigen (noch ${5 - verschieden()} Werte)`;
    $('ut' + o.nr).textContent = stand != null && !lauf ? `Nach 30 s sind ${zahl(stand)} ml Sauerstoff entstanden, also ${zahl(stand*2, 0)} ml pro Minute. ${(arten[art].satz || o.satz)(x)}` : lauf ? 'Die Lösungen sind gemischt, die Stoppuhr läuft im Zeitraffer.' : `${o.vorher(x, art)} Miss jetzt, wie viel Sauerstoff in 30 s entsteht.`;
    const s = meine().sort((a, b) => a.x - b.x);
    $('tab' + o.nr).innerHTML = s.length ? `<tr><th>${o.spalte}</th>${s.map(p => `<td>${String(p.x).replace('.', ',')}</td>`).join('')}</tr><tr><th>Sauerstoff nach 30 s in ml</th>${s.map(p => `<td>${zahl(p.V)}</td>`).join('')}</tr><tr><th>Geschwindigkeit in ml/min</th>${s.map(p => `<td>${zahl(p.V*2, 0)}</td>`).join('')}</tr>` : '<tr><td>Hier entsteht deine Messwerttabelle.</td></tr>';
  }
  wahl.forEach((b, i) => b.addEventListener('click', () => { art = i; stand = null; gasblasen.length = 0; ui(); }));
  regler.addEventListener('input', () => { x = +regler.value; stand = null; gasblasen.length = 0; ui(); });
  bMess.addEventListener('click', () => { const k = KIN.verlauf(o.proz(x), akt(x), 30, arten[art].km), f = 1 + zufall(-0.03, 0.03); lauf = {t: -8, k, f}; stand = null; gasblasen.length = 0; ui(); });
  bKurve.addEventListener('click', () => { zeigen = !zeigen; ui(); });
  $('neu' + o.nr).addEventListener('click', () => { punkte = []; lauf = stand = null; zeigen = false; gasblasen.length = 0; ui(); });
  document.addEventListener('moduswechsel', ui); ui();
  return dt => {
    let V = stand ?? 0, inj = stand != null ? 1 : 0, rate = 0, uhr = stand != null ? 30 : 0;
    if (lauf){
      lauf.t = Math.min(30, lauf.t + dt*9); const s = lauf.t; inj = glatt((s + 7.5)/4.5); uhr = Math.max(0, s);
      V = KIN.bei(lauf.k, uhr)*lauf.f; rate = s > 0 ? (KIN.bei(lauf.k, uhr + 1) - KIN.bei(lauf.k, uhr - 1))/2 : 0;
      if (s >= 30){ stand = Math.round(V*2)/2; punkte = punkte.filter((p, i, a) => a.length < 40); punkte.push({x, art, V: stand}); lauf = null; ui(); }
    }
    hintergrund(ctx, 172); if (o.hinten) o.hinten(ctx, x);
    apparat(ctx, {cy: 118, klein: 5*(1 - inj), gross: 5 + 5*inj + V, fluessig: 5 + 5*inj, hahn: lauf ? (lauf.t + 3)/3 : inj, rate: rate*3.5, dt, gemischt: inj});
    if (o.vorn) o.vorn(ctx, x, art);
    Szene.schild(ctx, 24, 200 - 12, `Stoppuhr ${Math.round(uhr)} s`, '#ffd7ae');
    const {X, Y} = diagramm(ctx, {...D, yn: 'Reaktionsgeschwindigkeit in ml Sauerstoff pro min'});
    ctx.fillStyle = 'rgba(240,136,62,0.9)'; ctx.beginPath(); ctx.moveTo(X(x), Y(0) + 1); ctx.lineTo(X(x) - 6, Y(0) + 8); ctx.lineTo(X(x) + 6, Y(0) + 8); ctx.fill();
    if (zeigen){ if (art) linie(ctx, theorie[0].map(([a, b]) => [X(a), Y(b)]), 'rgba(169,207,98,0.6)', 2.5, [7, 5]); linie(ctx, theorie[art].map(([a, b]) => [X(a), Y(b)]), arten[art].farbe || '#a9cf62', 3); if (o.kurvenNotiz) o.kurvenNotiz(ctx, X, Y, theorie[art], D, art); }
    for (const p of punkte){ const a = X(p.x), b = Y(p.V*2); ctx.strokeStyle = arten[p.art].farbe || '#ffb35c'; ctx.globalAlpha = p.art === art ? 1 : 0.45; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a - 5, b - 5); ctx.lineTo(a + 5, b + 5); ctx.moveTo(a + 5, b - 5); ctx.lineTo(a - 5, b + 5); ctx.stroke(); ctx.globalAlpha = 1; }
    o.lupe(lup, x, art, dt); lup.schritt(dt); lup.zeichnen(ctx, BX + 24, 146); legende(ctx, 672, 590);
    if (o.nachLupe) o.nachLupe(ctx, lup, x, art);
  };
}
const EINS = [[0, 0.12, 0.42, 0]];

const teil3 = messreihe({nr: 3, enzyme: EINS, proz: () => 3, akt: KIN.fT, spalte: 'Temperatur in °C', text: T => T + ' °C',
  dia: {x0: 0, x1: 80, ymax: 60, dy: 10, xt: [0, 10, 20, 30, 40, 50, 60, 70, 80], xn: 'Temperatur in °C'},
  vorher: T => `Beide Lösungen stehen im Wasserbad und haben jetzt ${T} °C.`,
  satz: T => T < 15 ? 'Enzym und Substrat bewegen sich langsam und treffen selten zusammen.' : T < 35 ? 'Je wärmer es ist, desto häufiger treffen Enzym und Substrat zusammen.' : T <= 45 ? 'Hier arbeitet die Katalase am schnellsten.' : T < 60 ? 'Ein Teil der Enzyme ist bereits denaturiert.' : 'Die Katalase ist denaturiert, das aktive Zentrum ist zerstört.',
  hinten: (ctx, T) => { const h = klemm(T/80, 0, 1); ctx.fillStyle = `rgba(${lerp(60,235,h)},${lerp(150,110,h)},${lerp(235,80,h)},0.20)`; ctx.fillRect(12, 62, 936, 110); },
  vorn: (ctx, T) => {
    ctx.strokeStyle = 'rgba(215,232,250,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 40); ctx.lineTo(10, 172); ctx.lineTo(950, 172); ctx.lineTo(950, 40); ctx.stroke();
    linie(ctx, [[12, 62], [948, 62]], 'rgba(235,245,255,0.6)', 1.5);
    const x = 926; ctx.fillStyle = '#f2f6fa'; ctx.beginPath(); ctx.roundRect(x - 7, 8, 14, 140, 7); ctx.arc(x, 150, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8342a'; ctx.beginPath(); ctx.arc(x, 150, 9, 0, 7); ctx.fill(); const y = lerp(138, 18, T/80); ctx.fillRect(x - 2.5, y, 5, 150 - y);
    ctx.strokeStyle = '#33404e'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= 8; i++){ ctx.moveTo(x + 3, 138 - i*15); ctx.lineTo(x + 7, 138 - i*15); } ctx.stroke();
    Szene.schild(ctx, 908, 14, `Wasserbad ${T} °C`, '#fff', true);
  },
  lupe: (l, T) => { l.entf = 1 - 1/(1 + Math.exp((T - 50)/2.5)); l.tempo = lerp(0.3, 2.2, T/80); l.soll = 12; l.rate = 1.9*KIN.fT(T)/2.2; },
  nachLupe: (ctx, l, T) => Szene.schild(ctx, 700, 246, l.entf > 0.5 ? 'Katalase denaturiert' : T < 15 ? 'langsame Teilchenbewegung' : l.entf > 0.05 ? 'Katalase entfaltet sich' : 'Katalase intakt', '#ffd7ae'),
  kurvenNotiz: (ctx, X, Y, th) => { const m = th.reduce((a, b) => b[1] > a[1] ? b : a); linie(ctx, [[X(m[0]), Y(0)], [X(m[0]), Y(m[1])]], 'rgba(255,255,255,0.5)', 1.3, [4, 4]); text(ctx, 'Temperaturoptimum', X(m[0]), Y(m[1]) - 13, {aus: 'center', farbe: '#c4e486'}); }
});

const teil4 = messreihe({nr: 4, enzyme: EINS, proz: () => 3, akt: KIN.fP, spalte: 'pH-Wert', text: p => 'pH ' + p,
  dia: {x0: 2, x1: 12, ymax: 25, dy: 5, xt: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], xn: 'pH-Wert'},
  vorher: p => `Der Kartoffelsaft ist mit einer Pufferlösung auf pH ${p} eingestellt (25 °C).`,
  satz: p => p < 4 ? 'Im stark sauren Bereich ist die Katalase fast unwirksam.' : p < 6 ? 'Im sauren Bereich passen Ladungen im aktiven Zentrum nicht mehr zum Substrat.' : p <= 8 ? 'Im neutralen Bereich arbeitet die Katalase am besten.' : p <= 10 ? 'Im basischen Bereich passen Ladungen im aktiven Zentrum nicht mehr zum Substrat.' : 'Im stark basischen Bereich ist die Katalase fast unwirksam.',
  vorn: (ctx, p) => { const f = {2: '#e4322b', 3: '#ec5a26', 4: '#f08423', 5: '#f2ad2b', 6: '#e6d03a', 7: '#7dbb42', 8: '#3f9f5a', 9: '#2b8a86', 10: '#2c6db0', 11: '#3f4fa8', 12: '#53358f'}[p];
    ctx.fillStyle = 'rgba(8,20,35,0.85)'; ctx.beginPath(); ctx.roundRect(BX, 10, 172, 24, 5); ctx.fill(); ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(BX + 5, 14, 34, 16, 3); ctx.fill(); text(ctx, `Pufferlösung pH ${p}`, BX + 47, 22.5, {px: 13}); },
  lupe: (l, p) => { l.entf = 0.75*(1 - KIN.fP(p))**3; l.tempo = 1; l.soll = 12; l.rate = 1.6*KIN.fP(p);
    if (!l.io) l.io = Array.from({length: 26}, () => { const w = zufall(0, 6.28), d = Math.sqrt(zufall(0.1, 0.85))*l.R; return {x: l.cx + Math.cos(w)*d, y: l.cy + Math.sin(w)*d, p: zufall(0, 6)}; });
    l.ionen = ctx => { const n = Math.round(Math.abs(p - 7)/5*26), z = performance.now()/900; for (const i of l.io.slice(0, n)){ const a = i.x + Math.sin(z + i.p)*6, b = i.y + Math.cos(z*1.2 + i.p)*6; ctx.fillStyle = p < 7 ? '#f7d154' : '#6db3f2'; ctx.beginPath(); ctx.arc(a, b, p < 7 ? 8 : 10, 0, 7); ctx.fill(); text(ctx, p < 7 ? 'H⁺' : 'OH⁻', a, b + 0.5, {aus: 'center', px: p < 7 ? 10 : 9.5, farbe: '#10202f'}); } }; },
  nachLupe: (ctx, l, p) => Szene.schild(ctx, 690, 246, p === 7 ? 'neutral' : p < 7 ? 'sauer: viele Oxonium-Ionen (H⁺)' : 'basisch: viele Hydroxid-Ionen (OH⁻)', '#ffd7ae'),
  kurvenNotiz: (ctx, X, Y, th) => { const m = th.reduce((a, b) => b[1] > a[1] ? b : a); linie(ctx, [[X(m[0]), Y(0)], [X(m[0]), Y(m[1])]], 'rgba(255,255,255,0.5)', 1.3, [4, 4]); text(ctx, 'pH-Optimum', X(m[0]), Y(m[1]) - 13, {aus: 'center', farbe: '#c4e486'}); }
});

const teil5 = messreihe({nr: 5, enzyme: [[-0.42, -0.34, 0.24, -0.5], [0.4, -0.38, 0.24, 0.6], [-0.36, 0.46, 0.24, -1.2], [0.42, 0.4, 0.24, 1.4]], proz: c => c, akt: () => 1, spalte: 'H₂O₂ in %', text: c => zahl(c, 2) + ' %',
  dia: {x0: 0, x1: 3, ymax: 25, dy: 5, xt: [0, 0.5, 1, 1.5, 2, 2.5, 3], xn: 'Konzentration der Wasserstoffperoxid-Lösung in %'},
  vorher: c => c ? `Die kleine Spritze enthält Wasserstoffperoxid-Lösung mit ${zahl(c, 2)} % (25 °C, pH 7).` : 'Die kleine Spritze enthält nur Wasser (25 °C, pH 7).',
  satz: c => c === 0 ? 'Ohne Substrat gibt es keine Reaktion.' : c < 0.75 ? 'Viele aktive Zentren sind unbesetzt und warten auf Substrat.' : c < 2 ? 'Immer mehr aktive Zentren sind gleichzeitig besetzt.' : 'Fast alle aktiven Zentren sind besetzt. Mehr Substrat hilft kaum noch.',
  vorn: (ctx, c) => Szene.schild(ctx, 128, 58, c ? `H₂O₂ ${zahl(c, 2)} %` : 'nur Wasser', '#fff'),
  lupe: (l, c) => { l.tempo = 1; l.soll = Math.round(c*11); l.rate = 7*KIN.v30(c, 1)/KIN.VMAX25; },
  nachLupe: (ctx, l, c) => Szene.schild(ctx, 690, 246, c === 0 ? 'kein Substrat' : c < 0.75 ? 'viele freie aktive Zentren' : c < 2 ? 'mehr besetzte aktive Zentren' : 'aktive Zentren fast immer besetzt', '#ffd7ae'),
  kurvenNotiz: (ctx, X, Y, th, D) => {
    const v = KIN.VMAX25, km = th.find(p => p[1] >= v/2)[0];
    linie(ctx, [[X(0), Y(v)], [X(3), Y(v)]], '#ffd7ae', 1.6, [7, 5]); text(ctx, 'Maximalgeschwindigkeit', X(1.45), Y(v) + 12, {farbe: '#ffd7ae', px: 13});
    linie(ctx, [[X(0), Y(v/2)], [X(km), Y(v/2)], [X(km), Y(0)]], 'rgba(255,255,255,0.65)', 1.5, [4, 4]);
    text(ctx, 'halbe Maximalgeschwindigkeit', X(km) + 10, Y(v/2) + 4, {px: 13}); text(ctx, `Kₘ ≈ ${zahl(km)} %`, X(km) + 10, Y(1.6), {px: 13, farbe: '#c4e486'});
  }
});

/* Teil 6: Hemmung. Vier Ansätze, gleiche Menge Enzym:
   kompetitiv: Km steigt; allosterisch: Maximalgeschwindigkeit sinkt; Schwermetall: Enzyme dauerhaft zerstört */
const VIOLETT = ['#efd6ff', '#a864d8', '#4c1f70'], TUERKIS = ['#d2fbf4', '#35b9a6', '#0e5449'], METALL = ['#ffffff', '#b4c0cc', '#4e5c6a'];
function hemmstoffMalen(ctx, art, x, y, s, rot = 0){
  if (art === 1) for (const [a, b, q] of [[-0.75, 0, 1], [0.75, 0, 1], [0, -1, 0.75]]) kugel(ctx, x + (a*Math.cos(rot) - b*Math.sin(rot))*s, y + (a*Math.sin(rot) + b*Math.cos(rot))*s, s*q, VIOLETT);
  else if (art === 2) for (let i = 0; i < 3; i++) kugel(ctx, x + Math.cos(rot + i*2.09)*s*0.85, y + Math.sin(rot + i*2.09)*s*0.85, s, TUERKIS);
  else { kugel(ctx, x, y, s*1.35, METALL); text(ctx, 'Cu²⁺', x, y + 0.5, {aus: 'center', px: s*1.15, farbe: '#16222e'}); }
}
const teil6 = messreihe({nr: 6, enzyme: [[-0.42, -0.34, 0.24, -0.5], [0.4, -0.38, 0.24, 0.6], [-0.36, 0.46, 0.24, -1.2], [0.42, 0.4, 0.24, 1.4]], proz: c => c, akt: () => 1, spalte: 'H₂O₂ in %', text: c => zahl(c, 2) + ' %',
  dia: {x0: 0, x1: 3, ymax: 25, dy: 5, xt: [0, 0.5, 1, 1.5, 2, 2.5, 3], xn: 'Konzentration der Wasserstoffperoxid-Lösung in %'},
  arten: [
    {satz: () => 'Dieser Ansatz ohne Hemmstoff dient zum Vergleich.'},
    {km: 3, farbe: '#cf97f2', satz: c => c < 1.5 ? 'Der Hemmstoff besetzt viele aktive Zentren.' : 'Viel Substrat verdrängt den Hemmstoff aus den aktiven Zentren.'},
    {akt: 0.45, farbe: '#5fdcc9', satz: () => 'Auch viel Substrat hebt diese Hemmung nicht auf.'},
    {akt: 0.12, farbe: '#c9d3dd', satz: () => 'Die meisten Enzyme sind dauerhaft unwirksam.'}],
  vorher: (c, a) => ['Im Kartoffelsaft ist kein Hemmstoff.', 'Der Kartoffelsaft enthält einen kompetitiven Hemmstoff.', 'Der Kartoffelsaft enthält einen allosterischen Hemmstoff.', 'Der Kartoffelsaft enthält Kupfer-Ionen.'][a] + (c ? ` Die kleine Spritze enthält ${zahl(c, 2)} % H₂O₂.` : ' Die kleine Spritze enthält nur Wasser.'),
  vorn: (ctx, c, a) => { Szene.schild(ctx, 128, 58, c ? `H₂O₂ ${zahl(c, 2)} %` : 'nur Wasser', '#fff'); if (a) Szene.schild(ctx, BX, 12, ['', 'mit kompetitivem Hemmstoff', 'mit allosterischem Hemmstoff', 'mit Kupfer-Ionen'][a], '#ffd7ae'); },
  lupe: (l, c, a, dt) => {
    if (l.art !== a){ l.art = a; l.takt = 9; l.enz.forEach(e => { e.hemm = 0; e.entf = 0; e.stoff = 0; }); }
    l.soll = Math.round(c*11); l.rate = 7*KIN.v30(c, [1, 1, 0.45, 0.12][a], a === 1 ? 3 : 1)/KIN.VMAX25; l.takt += dt;
    const n = [0, Math.round(4*3/(4 + c/0.34)), 2, 3][a];                     // so viele der vier Enzyme sind gerade gehemmt
    if (a && (l.takt > (a === 3 ? 1e9 : 2.2) || (a === 3 && !l.enz.some(e => e.hemm)) || (a === 1 && l.enz.filter(e => e.hemm).length > n))){
      l.takt = 0; l.dreh = ((l.dreh || 0) + 1) % 4;                              // reversible Hemmstoffe wechseln das Enzym
      const frei = [0, 1, 2, 3].map(i => l.enz[(i + l.dreh) % 4]);
      frei.forEach(e => { e.hemm = 0; }); frei.filter(e => !e.frei).slice(0, n).forEach(e => { e.hemm = a; });
    }
    for (const e of l.enz){ const z = e.hemm === 2 ? 0.3 : e.hemm === 3 ? 0.55 : 0; e.entf += klemm(z - e.entf, -dt*0.8, dt*0.8); e.stoff = klemm((e.stoff || 0) + (e.hemm ? dt*2 : -9), 0, 1); }
    l.hemmstoff = (ctx, e, t) => { ctx.globalAlpha = e.stoff; const rx = -Math.sin(e.w)*e.r*1.1, ry = Math.cos(e.w)*e.r*1.1;
      if (e.hemm === 1) hemmstoffMalen(ctx, 1, t.x, t.y, 6.5, e.w); else if (e.hemm === 2) hemmstoffMalen(ctx, 2, e.x + rx, e.y + ry, 7, e.w);
      else { hemmstoffMalen(ctx, 3, e.x + rx*0.6, e.y + ry*0.6, 7); hemmstoffMalen(ctx, 3, e.x - rx*0.35 + ry*0.5, e.y - ry*0.35 - rx*0.5, 7); } ctx.globalAlpha = 1; };
    l.ionen = a ? ctx => { const z = performance.now()/1000; for (let i = 0; i < 5; i++){ const w = i*1.26 + 0.3 + Math.sin(z*0.4 + i)*0.12, d = l.R*(i % 2 ? 0.78 : 0.12 + 0.05*i); hemmstoffMalen(ctx, a, l.cx + Math.cos(w)*d + Math.sin(z + i)*5, l.cy + Math.sin(w)*d + Math.cos(z*1.1 + i)*5, 6.5, z*0.5 + i); } } : null;
  },
  nachLupe: (ctx, l, c, a) => Szene.schild(ctx, 672, 246, ['ohne Hemmstoff', 'Hemmstoff sitzt im aktiven Zentrum', 'Hemmstoff bindet an anderer Stelle', 'Kupfer-Ionen verändern das Enzym'][a], '#ffd7ae'),
  kurvenNotiz: (ctx, X, Y, th, D, a) => { if (!a) return; text(ctx, 'ohne Hemmstoff', X(0.3), Y(20.8), {px: 13, farbe: '#c4e486'}); const p = th[a === 1 ? 120 : 130]; text(ctx, ['', 'kompetitiv', 'allosterisch', 'mit Kupfer-Ionen'][a], X(p[0]), Y(p[1]) + (a === 3 ? -13 : 19), {aus: 'center', px: 13, farbe: ['', '#dcb4f7', '#8deadb', '#dbe3ea'][a]}); }
});

/* ====================================================================== Teil 7: Pepsin verdaut Eiklar */
const teil7 = (() => {
  const EI = [226, 232, 236, 0.4], trueb = (k, t) => 1 - k*glatt(t/17), G = [
    {name: 'A', inhalt: ['Pepsin', 'Salzsäure'], bild: t => ({farbe: EI, truebe: 0.95*trueb(0.96, t)})}, {name: 'B', inhalt: ['Pepsin', 'Wasser'], bild: t => ({farbe: EI, truebe: 0.95*trueb(0.05, t)})},
    {name: 'C', inhalt: ['kein Pepsin', 'Salzsäure'], bild: t => ({farbe: EI, truebe: 0.95*trueb(0.07, t)})}, {name: 'D', inhalt: ['Pepsin (gekocht)', 'Salzsäure'], bild: t => ({farbe: EI, truebe: 0.95*trueb(0.07, t)})}];
  const A = ['#ffd0b8', '#e0764a', '#7c3315'], B = ['#c3e0ff', '#4d97e0', '#1b4f8c'], C = ['#fff0b8', '#f2b632', '#8a5a08'];
  return versuch({nr: 7, ende: 20, tempo: 2, einheit: t => Math.round(t) + ' min', stufen: [[0.1, 'Alle Gläser enthalten trübes, geronnenes Eiklar und stehen im Wasserbad bei 37 °C.'], [6, 'Noch sehen alle Gläser ähnlich aus.'], [14, 'Glas A wird langsam klarer. Pepsin zerlegt die Proteine in kurze, lösliche Ketten.'], [99, 'Nur Glas A ist klar. Pepsin braucht eine saure Umgebung und muss seine Raumstruktur behalten haben.']], zeichnen(ctx, t, dt){
    gestell(ctx, {x: 34, y: 400, w: 540}, G, t, dt); const z = performance.now()/1000;
    lupenkreis(ctx, 778, 280, 158, c => {                // Peptidketten werden an drei Stellen gespalten
      for (let k = 0; k < 3; k++){ const y0 = 196 + k*84, s = [0, 1, 2].map(i => glatt((t - 3 - i*3.6 - k*1.3)/2.4)); let vor = null;
        for (let i = 0; i < 16; i++){ const g = Math.floor(i/4), x = 640 + i*19 + (g > 0 ? s[0]*(g > 0) *8 : 0) + (g > 1 ? s[1]*8 : 0) + (g > 2 ? s[2]*8 : 0), y = y0 + Math.sin(i*0.8 + z*0.7 + k)*10 + (g % 2 ? 1 : -1)*(s[Math.min(2, g)] || 0)*16; const p = [x, y]; if (vor && !(i % 4 === 0 && s[g - 1] > 0.3)) linie(c, [vor, p], '#dfe8f2', 3); vor = p; kugel(c, x, y, 9, [A, B, C][(i*7 + k) % 3]); } }
      const q = (t*0.35) % 1, b = enzymBild(40, 0); c.save(); c.translate(664 + 230*Math.abs(2*q - 1), 196 + 84*Math.min(2, Math.floor(t/6.7)) - 36); c.rotate(Math.PI); c.drawImage(b, -b.g, -b.g, 2*b.g, 2*b.g); c.restore(); }, [34 + 67, 370]);
    Szene.schild(ctx, 650, 458, 'Glas A: Pepsin spaltet Peptidbindungen', '#ffd7ae');
  }});
})();

teileStarten({1: teil1, 2: teil2, 3: teil3, 4: teil4, 5: teil5, 6: teil6, 7: teil7}, () => { gasblasen.length = 0; });
}
