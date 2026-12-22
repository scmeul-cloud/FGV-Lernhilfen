/* Teilchen-Animation für die Einflussfaktoren der Reaktionsgeschwindigkeit.
   Eine Seite setzt vor diesem Skript window.KINETIK = {modus, optionen, ...}.
   modus: 'mg' (Magnesium + Säure), 'marmor' (Calciumcarbonat + Säure), 'h2o2' (Zerfall von Wasserstoffperoxid).
   Modell (vereinfacht): Teilchen bewegen sich im Wasser, Geschwindigkeiten nach einer 2D-Maxwell-Verteilung.
   Ein Stoß auf die Oberfläche ist wirksam, wenn die Bewegungsenergie die Aktivierungsenergie übersteigt. */
{
const K = window.KINETIK;
const $ = id => document.getElementById(id);
const cv = $('kasten'), ctx = cv.getContext('2d');
const W = 900, H = 460;
const RAND = {l:40, r:860, o:170, u:440};       // Wasser
const RA = 9, ABST = 19, RT = 6;               // Atomradius, Gitterabstand, Teilchenradius
const SIGMA0 = 190;                              // Geschwindigkeitsskala bei Grundtemperatur (px/s)
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;

let wahl = K.start;                             // gewählte Option (Schlüssel)
let S, laeufe = [], lauf = 0, pausiert = false, zeitlupe = false, markieren = K.markieren !== false;
const FARBEN = ['#365a87','#c0392b','#1e7a46','#b7791f','#7b4fa0'];

function opt(){ return K.optionen[wahl]; }

function zufallsSpeed(tf){ const u = Math.max(1e-6, Math.random()); return SIGMA0 * Math.sqrt(tf) * Math.sqrt(-2 * Math.log(u)); }
function neuesTeilchen(tf, y){
  const s = zufallsSpeed(tf), a = Math.random() * Math.PI * 2;
  let x, yy, versuch = 0;
  do {   // nicht in oder zwischen Atomen des Feststoffs starten
    x = RAND.l + 20 + Math.random() * (RAND.r - RAND.l - 40);
    yy = (y !== undefined && versuch < 5) ? y : RAND.o + 20 + Math.random() * 200;
    versuch++;
  } while (S && S.atome && S.atome.some(at => at.da && (at.x - x) ** 2 + (at.y - yy) ** 2 < 30 * 30) && versuch < 50);
  return {x, y: yy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, weg: false, t: 0};
}

/* Feststoff als Blöcke aus Atomen. Jeder Block: {x0, cols, rows}. Atome liegen von unten nach oben. */
function bloeckeBauen(anordnung){
  const atome = [];
  anordnung.forEach((b, bi) => {
    for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++)
      atome.push({b: bi, c, r, x: b.x0 + c * ABST + RA, y: RAND.u - RA - r * ABST - (b.yb || 0), hp: 2, da: true, kat: !!b.kat});
  });
  return atome;
}

function neu(){
  const o = opt();
  const tf = o.tf || 1;
  S = {
    zeit: 0, tf, eaRel: o.ea ?? K.ea ?? 1,
    teilchen: [], atome: [], blasen: [], ionen: [], wasser: [],
    stoesse: [], wirksam: [], produkt: 0, halb: 0, punkte: [{t: 0, n: 0}], fertig: false
  };
  S.atome = bloeckeBauen(o.bloecke || K.bloecke || []);
  const n = o.n || K.n || 24;
  for (let i = 0; i < n; i++) S.teilchen.push(neuesTeilchen(tf));
  lauf = laeufe.length;
  laeufe.push({label: o.label, farbe: FARBEN[lauf % FARBEN.length], pts: S.punkte});
  if (laeufe.length > 5){ laeufe.shift(); lauf = laeufe.length - 1; }
  laeufe.forEach((l, i) => l.farbe = FARBEN[i % FARBEN.length]);
  pausiert = false; knoepfe();
  diagramm();
}

function energie(p){ return p.vx * p.vx + p.vy * p.vy; }
function ea(kat){ // absolute Schwelle; mittlere Energie bei Grundtemperatur ist 2·SIGMA0²
  if (K.modus === 'h2o2') return (kat ? K.eaKat : K.eaOhne) * 2 * SIGMA0 * SIGMA0;
  return S.eaRel * 2 * SIGMA0 * SIGMA0;
}

function offenesAtom(a){
  // Oberfläche: mindestens ein Nachbarplatz im Block ist leer oder außerhalb des Blocks
  const nb = [[0,1],[0,-1],[1,0],[-1,0]];
  return nb.some(([dc, dr]) => {
    const r = a.r + dr, c = a.c + dc;
    if (r < 0) return false;                 // unten ist der Boden
    const n = S.atome.find(x => x.b === a.b && x.c === c && x.r === r);
    return !n || !n.da;
  });
}

function stossZaehlen(wirk){ S.stoesse.push(S.zeit); S.nSt = (S.nSt || 0) + 1; if (wirk){ S.wirksam.push(S.zeit); S.nWi = (S.nWi || 0) + 1; } }

function schritt(dt){
  S.zeit += dt;
  const tf = S.tf;
  for (const p of S.teilchen){
    if (p.weg) continue;
    // Wärmebad: Jedes Teilchen bekommt im Mittel alle 2 s eine neue Geschwindigkeit (Stöße mit Wassermolekülen),
    // unabhängig von seiner Geschwindigkeit, damit die Energieverteilung erhalten bleibt
    if (Math.random() < 0.5 * dt){ const s = zufallsSpeed(tf), a = Math.random() * Math.PI * 2; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    let wand = false;
    if (p.x < RAND.l + RT){ p.x = RAND.l + RT; p.vx = Math.abs(p.vx); wand = true; }
    if (p.x > RAND.r - RT){ p.x = RAND.r - RT; p.vx = -Math.abs(p.vx); wand = true; }
    if (p.y < RAND.o + RT){ p.y = RAND.o + RT; p.vy = Math.abs(p.vy); wand = true; }
    if (p.y > RAND.u - RT){ p.y = RAND.u - RT; p.vy = -Math.abs(p.vy); wand = true; }
    if (wand){
      // ohne Katalysator zerfällt H2O2 nur sehr selten (hohe Aktivierungsenergie)
      if (K.modus === 'h2o2' && energie(p) > ea(false)){ zerfall(p); continue; }
    }
    // Stöße mit Atomen des Feststoffs (kurze Sperrzeit, damit ein Abprall nicht mehrfach zählt)
    if (p.sperre > 0) p.sperre -= dt;
    for (const a of S.atome){
      if (!a.da) continue;
      const dx = p.x - a.x, dy = p.y - a.y, d2 = dx * dx + dy * dy, rr = RA + RT;
      if (d2 >= rr * rr) continue;
      const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d;
      const vn = p.vx * nx + p.vy * ny;
      if (vn >= 0) continue;
      // Mehrfaches Abprallen in einer Mulde der Oberfläche zählt als ein Stoß
      if (!(p.sperre > 0)){
        const wirk = energie(p) > ea(a.kat);
        if (K.modus === 'h2o2'){
          if (a.kat){ stossZaehlen(wirk); if (wirk){ zerfall(p, a); break; } }
        } else {
          stossZaehlen(wirk);
          if (wirk){ reagiert(p, a); break; }
        }
      }
      p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny;
      p.sperre = 0.3;
      break;
    }
  }
  S.teilchen = S.teilchen.filter(p => !p.weg);
  // Blasen steigen auf
  S.blasen.forEach(b => { b.y -= (40 + b.r * 4) * dt; b.x += Math.sin(S.zeit * 3 + b.ph) * 10 * dt; });
  S.blasen = S.blasen.filter(b => b.y > RAND.o - 4);
  S.ionen.forEach(i => { i.t += dt; i.x += i.vx * dt; i.y += i.vy * dt; if (i.y < RAND.o + 10) i.vy = Math.abs(i.vy); });
  S.ionen = S.ionen.filter(i => i.t < 4);
  S.wasser.forEach(w => { w.t += dt; });
  S.wasser = S.wasser.filter(w => w.t < 2.5);
  // Fenster für Raten
  S.stoesse = S.stoesse.filter(t => t > S.zeit - 5);
  S.wirksam = S.wirksam.filter(t => t > S.zeit - 5);
  // Messpunkte jede Sekunde
  const naechster = S.punkte.length;
  if (S.zeit >= naechster && naechster <= 60){ S.punkte.push({t: naechster, n: S.produkt}); diagramm(); }
  if (S.zeit >= 60 && !S.fertig){ S.fertig = true; pausiert = true; knoepfe(); melden('60 Sekunden sind um.', 'Die Kurve bleibt im Diagramm stehen. Wähle eine andere Einstellung und vergleiche.'); }
  if (!S.fertig && K.modus !== 'h2o2' && !S.atome.some(a => a.da)){ S.fertig = true; pausiert = true; knoepfe(); melden('Der Feststoff hat vollständig reagiert.', 'Die Kurve bleibt im Diagramm stehen. Wähle eine andere Einstellung und vergleiche.'); }
  if (!S.fertig && !S.teilchen.length){ S.fertig = true; pausiert = true; knoepfe(); melden(K.modus === 'h2o2' ? 'Alles Wasserstoffperoxid ist zerfallen.' : 'Alle Säureteilchen sind verbraucht.', 'Die Kurve bleibt im Diagramm stehen.'); }
}

function reagiert(p, a){
  p.weg = true;
  // Säure liegt im Überschuss vor: ein neues Säureteilchen kommt von oben nach, die Konzentration bleibt etwa gleich
  S.teilchen.push(neuesTeilchen(S.tf, RAND.o + 10));
  a.hp--;
  S.ionen.push({x: p.x, y: p.y, vx: (Math.random() - .5) * 20, vy: -15 - Math.random() * 10, t: 0, art: 'wasser'});
  if (a.hp <= 0){
    a.da = false;
    S.produkt++;
    S.blasen.push({x: a.x, y: a.y - 8, r: K.modus === 'mg' ? 7 : 8, ph: Math.random() * 6});
    S.ionen.push({x: a.x, y: a.y, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 20, t: 0, art: 'kation'});
  }
}
function zerfall(p, a){
  p.weg = true;
  S.wasser.push({x: p.x, y: p.y, t: 0});
  S.halb++;
  if (S.halb % 2 === 0){ S.produkt++; S.blasen.push({x: p.x, y: p.y - 6, r: 8, ph: Math.random() * 6}); }
}

/* ---------- Zeichnen ---------- */
function zeichnen(){
  const sk = cv.width / W;
  ctx.setTransform(sk, 0, 0, sk, 0, 0);
  ctx.clearRect(0, 0, W, H);
  // Hintergrund und Wasser
  ctx.fillStyle = '#0f2740'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(90,160,230,.16)'; ctx.fillRect(RAND.l, RAND.o, RAND.r - RAND.l, RAND.u - RAND.o);
  ctx.strokeStyle = '#e9eef5'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(RAND.l - 4, 30); ctx.lineTo(RAND.l - 4, RAND.u + 4); ctx.lineTo(RAND.r + 4, RAND.u + 4); ctx.lineTo(RAND.r + 4, 30); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,225,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(RAND.l, RAND.o); ctx.lineTo(RAND.r, RAND.o); ctx.stroke();
  // Feststoff
  for (const a of S.atome){
    if (!a.da) continue;
    ctx.beginPath(); ctx.arc(a.x, a.y, RA, 0, Math.PI * 2);
    ctx.fillStyle = K.farbeFest(a); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.stroke();
    if (a.hp === 1 && !a.kat){ ctx.fillStyle = 'rgba(15,39,64,.55)'; ctx.beginPath(); ctx.arc(a.x, a.y, RA, -Math.PI / 2, Math.PI / 2); ctx.fill(); }
  }
  // gelöste Ionen und Wasser
  for (const i of S.ionen){
    ctx.globalAlpha = Math.max(0, 1 - i.t / 4);
    if (i.art === 'kation'){ ctx.fillStyle = K.farbeKation; ctx.beginPath(); ctx.arc(i.x, i.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0f2740'; ctx.font = '700 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('2+', i.x, i.y + 3); }
    else { ctx.fillStyle = '#9fd0ff'; ctx.beginPath(); ctx.arc(i.x, i.y, 4, 0, Math.PI * 2); ctx.fill(); }
  }
  for (const w of S.wasser){ ctx.globalAlpha = Math.max(0, 1 - w.t / 2.5); ctx.fillStyle = '#9fd0ff'; ctx.beginPath(); ctx.arc(w.x, w.y, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // Teilchen
  const schwelle = ea(false), schwelleKat = ea(true);
  for (const p of S.teilchen){
    const e = energie(p);
    const reich = K.modus === 'h2o2' ? e > schwelleKat && S.atome.length > 0 : e > schwelle;
    if (markieren && reich){ ctx.beginPath(); ctx.arc(p.x, p.y, RT + 5, 0, Math.PI * 2); ctx.strokeStyle = '#ffe45c'; ctx.lineWidth = 2.5; ctx.stroke(); }
    if (K.modus === 'h2o2'){
      const a = Math.atan2(p.vy, p.vx), dx = Math.cos(a) * 4, dy = Math.sin(a) * 4;
      ctx.fillStyle = '#e8574a'; ctx.beginPath(); ctx.arc(p.x - dx, p.y - dy, 5, 0, Math.PI * 2); ctx.arc(p.x + dx, p.y + dy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x - dx * 2.2, p.y - dy * 2.2 + 3, 2.6, 0, Math.PI * 2); ctx.arc(p.x + dx * 2.2, p.y + dy * 2.2 - 3, 2.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ff7a6b'; ctx.beginPath(); ctx.arc(p.x, p.y, RT, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a0f0a'; ctx.font = '700 8px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+', p.x, p.y + 3);
    }
  }
  // Gasblasen
  for (const b of S.blasen){
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(K.gas, b.x, b.y + 3);
  }
  // Gasraum: aufgefangenes Gas sammelt sich oben (wie in der Gasspritze)
  ctx.fillStyle = 'rgba(233,238,245,.75)'; ctx.font = '600 14px "Source Sans 3", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`aufgefangenes Gas: ${S.produkt} ${K.gasName} → zur Gasspritze`, W / 2, 52);
  for (let i = 0; i < Math.min(S.produkt, 120); i++){
    const x = RAND.l + 22 + (i % 40) * 20, y = RAND.o - 18 - Math.floor(i / 40) * 20;
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // Anzeigen
  ctx.fillStyle = '#e9eef5'; ctx.font = '600 15px "Source Sans 3", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`t = ${Math.floor(S.zeit)} s`, RAND.l + 8, 24);
  ctx.textAlign = 'right';
  ctx.fillText(opt().label, RAND.r - 8, 24);
}

/* ---------- Zahlen und Diagramm ---------- */
function anzeigen(){
  const st = S.stoesse.length / Math.min(5, Math.max(0.5, S.zeit));
  const wi = S.wirksam.length / Math.min(5, Math.max(0.5, S.zeit));
  $('z-stoesse').textContent = st.toFixed(1).replace('.', ',');
  $('z-wirksam').textContent = wi.toFixed(1).replace('.', ',');
  $('z-anteil').textContent = st > 0 ? Math.round(wi / st * 100) + ' %' : '–';
  $('z-produkt').textContent = S.produkt;
}
function diagramm(){
  const d = $('kurve'); d.textContent = '';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const X0 = 50, Y0 = 210, BW = 560, BH = 180;
  const nMax = Math.max(10, ...laeufe.map(l => l.pts[l.pts.length - 1]?.n || 0));
  const yMax = Math.ceil(nMax / 10) * 10;
  const sx = t => X0 + t / 60 * BW, sy = n => Y0 - n / yMax * BH;
  for (let t = 0; t <= 60; t += 10){ d.append(el('line', {x1: sx(t), y1: Y0, x2: sx(t), y2: Y0 - BH, stroke: '#dce5ee'})); const s = el('text', {x: sx(t), y: Y0 + 18, 'text-anchor': 'middle', 'font-size': 13, fill: '#1f2a24'}); s.textContent = t; d.append(s); }
  for (let n = 0; n <= yMax; n += yMax / 5){ d.append(el('line', {x1: X0, y1: sy(n), x2: X0 + BW, y2: sy(n), stroke: '#dce5ee'})); const s = el('text', {x: X0 - 6, y: sy(n) + 4, 'text-anchor': 'end', 'font-size': 13, fill: '#1f2a24'}); s.textContent = n; d.append(s); }
  d.append(el('line', {x1: X0, y1: Y0, x2: X0 + BW + 8, y2: Y0, stroke: '#1f2a24', 'stroke-width': 2}));
  d.append(el('line', {x1: X0, y1: Y0, x2: X0, y2: Y0 - BH - 8, stroke: '#1f2a24', 'stroke-width': 2}));
  const tx = el('text', {x: X0 + BW, y: Y0 + 34, 'text-anchor': 'end', 'font-size': 14, fill: '#1f2a24', 'font-weight': 600}); tx.textContent = 'Zeit t in s'; d.append(tx);
  const ty = el('text', {x: X0 + 4, y: Y0 - BH - 12, 'font-size': 14, fill: '#1f2a24', 'font-weight': 600}); ty.textContent = `Anzahl entstandener ${K.gasName}`; d.append(ty);
  laeufe.forEach((l, i) => d.append(el('polyline', {points: l.pts.map(p => `${sx(p.t)},${sy(p.n)}`).join(' '), fill: 'none', stroke: l.farbe, 'stroke-width': i === lauf ? 3 : 2})));
  $('kurve-legende').innerHTML = laeufe.map(l => `<span style="--f:${l.farbe}">${l.label}</span>`).join('');
}

/* ---------- Bedienung ---------- */
function melden(titel, text){ const m = $('k-meldung'); m.innerHTML = ''; const s = document.createElement('strong'); s.textContent = titel; m.append(s, document.createTextNode(text)); }
function knoepfe(){
  $('k-pause').textContent = pausiert ? (S && S.fertig ? 'Fertig' : 'Weiter') : 'Pause';
  $('k-pause').disabled = !!(S && S.fertig);
  document.querySelectorAll('[data-wahl]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.wahl === wahl)));
  $('k-zeitlupe').setAttribute('aria-pressed', String(zeitlupe));
  $('k-markieren').setAttribute('aria-pressed', String(markieren));
}
function groesse(){
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.width * H / W * dpr);
}

const box = $('k-wahl');
Object.keys(K.optionen).forEach(k => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.wahl = k; b.textContent = K.optionen[k].knopf || K.optionen[k].label;
  b.addEventListener('click', () => { wahl = k; neu(); melden(K.optionen[k].label, K.optionen[k].hinweis || 'Beobachte die Stöße und vergleiche die Kurven.'); });
  box.append(b);
});
$('k-pause').addEventListener('click', () => { if (S.fertig) return; pausiert = !pausiert; knoepfe(); });
$('k-neu').addEventListener('click', () => { laeufe.pop(); neu(); });
$('k-loeschen').addEventListener('click', () => { laeufe = []; neu(); });
$('k-zeitlupe').addEventListener('click', () => { zeitlupe = !zeitlupe; knoepfe(); });
$('k-markieren').addEventListener('click', () => { markieren = !markieren; knoepfe(); });
new ResizeObserver(groesse).observe(cv);

let letzt = performance.now(), letztAnz = 0;
function schleife(jetzt){
  const dtE = Math.min(0.05, (jetzt - letzt) / 1000); letzt = jetzt;
  if (!pausiert){
    let dt = dtE * (zeitlupe ? 0.3 : 1);
    while (dt > 0){ const h = Math.min(0.01, dt); dt -= h; schritt(h); if (S.fertig) break; }
  }
  zeichnen();
  if (jetzt - letztAnz > 250){ anzeigen(); letztAnz = jetzt; }
  requestAnimationFrame(schleife);
}
groesse();
neu();
melden(opt().label, K.startText);
requestAnimationFrame(schleife);
// für Tests
window.__kinetik = () => S;
window.__lauf = sek => { for (let i = 0; i < sek * 100 && !S.fertig; i++) schritt(0.01); return S; };
}
