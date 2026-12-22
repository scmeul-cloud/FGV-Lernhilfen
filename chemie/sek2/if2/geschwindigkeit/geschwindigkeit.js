/* Reaktionsgeschwindigkeit bestimmen: Steigungsdreieck (Sekante) und Tangente an Messkurven.
   Diagramm als SVG, Kurven als Funktionen der Zeit. */
{
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (t, a, k) => { const e = document.createElementNS(NS, t); for (const x in a) e.setAttribute(x, a[x]); (k || []).forEach(c => c && e.append(c)); return e; };
const txt = (x, y, s, a) => { const t = el('text', Object.assign({x, y, 'font-size':15, fill:'#1f2a24', 'text-anchor':'middle', 'font-family':'Source Sans 3, sans-serif'}, a || {})); t.textContent = s; return t; };
const fmt = (v, d) => v.toFixed(d ?? 2).replace('.', ',');

/* Diagrammtypen: f(t) liefert die Messgröße, Einheit, Achsen, Vorzeichen der Geschwindigkeit */
const TYPEN = {
  volumen: {name:'Volumen des Produkts', y:'V(CO₂) in mL', groesse:'V', einheit:'mL', vEinheit:'mL/s', tMax:240, yMax:60, schritt:10,
    f: t => 48 * (1 - Math.exp(-t / 60)), vorz: 1,
    text:'Gemessen wird das Volumen des entstehenden Gases, zum Beispiel mit der Gasspritze. Die Kurve steigt. v = ΔV : Δt.'},
  edukt: {name:'Konzentration eines Edukts', y:'c(HCl) in mol/L', groesse:'c', einheit:'mol/L', vEinheit:'mol/(L·s)', tMax:240, yMax:2, schritt:0.5,
    f: t => 1.2 + 0.8 * Math.exp(-t / 60), vorz: -1,
    text:'Das Edukt wird verbraucht, seine Konzentration nimmt ab. Δc ist negativ. Damit die Geschwindigkeit positiv ist, setzt man ein Minuszeichen: v = −Δc : Δt.'},
  masse: {name:'Masse des Reaktionsgemischs', y:'m in g', groesse:'m', einheit:'g', vEinheit:'g/s', tMax:240, yMax:0.12, schritt:0.02, yMin:0, offset:0,
    f: t => 0.096 * (1 - Math.exp(-t / 60)), vorz: 1, massenverlust:true,
    text:'Steht das Gefäß offen auf einer Waage, entweicht das CO₂. Gemessen wird die Massenabnahme Δm = m(Start) − m(t). Aus Δm berechnet man die Stoffmenge: n(CO₂) = Δm : M(CO₂) mit M = 44 g/mol.'},
  produktc: {name:'Konzentration des Produkts (umgerechnet)', y:'c(CO₂, gebildet) in mmol/L', groesse:'c', einheit:'mmol/L', vEinheit:'mmol/(L·s)', tMax:240, yMax:250, schritt:50,
    f: t => 200 * (1 - Math.exp(-t / 60)), vorz: 1,
    text:'Aus dem Volumen rechnet man in eine Konzentration um: n = V : V<sub>m</sub> (V<sub>m</sub> ≈ 24 L/mol bei 20 °C), dann c = n : V(Lösung). Beispiel: 48 mL CO₂ ≙ 2 mmol, bezogen auf 10 mL Säure sind das 200 mmol/L.'}
};
let typ = 'volumen', modus = 'sekante';
let t1 = 20, t2 = 80, tT = 60;
let animSchritt = 99;     // für die Schritt-für-Schritt-Animation (99 = alles zeigen)

const svg = $('diagramm');
const X0 = 80, Y0 = 400, BW = 640, BH = 340;
function sx(t){ return X0 + t / TYPEN[typ].tMax * BW; }
function sy(v){ const T = TYPEN[typ]; return Y0 - (v - (T.yMin || 0)) / (T.yMax - (T.yMin || 0)) * BH; }
function tAus(x){ return Math.max(0, Math.min(TYPEN[typ].tMax, (x - X0) / BW * TYPEN[typ].tMax)); }
function ablesen(t){ const T = TYPEN[typ]; const st = T.schritt / 10; return Math.round(T.f(t) / st) * st; }  // auf ein Zehntel Kästchen

function zeichnen(){
  const T = TYPEN[typ];
  svg.textContent = '';
  // Raster
  for (let t = 0; t <= T.tMax; t += 10){ svg.append(el('line', {x1:sx(t), y1:Y0, x2:sx(t), y2:Y0 - BH, stroke: t % 60 ? '#e6edf4' : '#c9d6e3'})); }
  const n = Math.round((T.yMax - (T.yMin || 0)) / T.schritt);
  for (let i = 0; i <= n; i++){ const v = (T.yMin || 0) + i * T.schritt; svg.append(el('line', {x1:X0, y1:sy(v), x2:X0 + BW, y2:sy(v), stroke:'#c9d6e3'})); svg.append(txt(X0 - 10, sy(v) + 5, fmt(v, T.schritt < 0.1 ? 2 : T.schritt < 1 ? 1 : 0), {'text-anchor':'end', 'font-size':14})); }
  for (let t = 0; t <= T.tMax; t += 30) svg.append(txt(sx(t), Y0 + 22, String(t), {'font-size':14}));
  svg.append(el('line', {x1:X0, y1:Y0, x2:X0 + BW + 14, y2:Y0, stroke:'#1f2a24', 'stroke-width':2}));
  svg.append(el('line', {x1:X0, y1:Y0, x2:X0, y2:Y0 - BH - 14, stroke:'#1f2a24', 'stroke-width':2}));
  svg.append(txt(X0 + BW, Y0 + 44, 't in s', {'text-anchor':'end', 'font-weight':600}));
  svg.append(txt(X0 + 4, Y0 - BH - 22, (T.massenverlust ? 'Δm (Massenabnahme) in g' : T.y), {'text-anchor':'start', 'font-weight':600}));
  // Kurve
  let d = ''; for (let t = 0; t <= T.tMax; t += 2) d += (t ? 'L' : 'M') + sx(t).toFixed(1) + ',' + sy(T.f(t)).toFixed(1);
  svg.append(el('path', {d, fill:'none', stroke:'#365a87', 'stroke-width':3}));
  for (let t = 0; t <= T.tMax; t += 20) svg.append(el('circle', {cx:sx(t), cy:sy(T.f(t)), r:3.5, fill:'#365a87'}));

  if (modus === 'sekante') sekante(T); else tangente(T);
}

function punkt(t, name){
  const T = TYPEN[typ];
  const g = el('g', {class:'zieh', 'data-p':name, style:'cursor:grab'});
  g.append(el('circle', {cx:sx(t), cy:sy(T.f(t)), r:16, fill:'rgba(255,228,92,.35)'}));
  g.append(el('circle', {cx:sx(t), cy:sy(T.f(t)), r:7, fill:'#c0392b', stroke:'#fff', 'stroke-width':2}));
  svg.append(g);
}

function sekante(T){
  const a = Math.min(t1, t2), b = Math.max(t1, t2);
  const va = ablesen(a), vb = ablesen(b);
  const s = animSchritt;
  const rot = '#c0392b';
  // 1: Hilfslinien zu den Achsen
  if (s >= 1){
    [[a, va], [b, vb]].forEach(([t, v]) => {
      svg.append(el('line', {x1:sx(t), y1:sy(v), x2:sx(t), y2:Y0, stroke:'#7b4fa0', 'stroke-dasharray':'5 4', 'stroke-width':1.5}));
      svg.append(el('line', {x1:sx(t), y1:sy(v), x2:X0, y2:sy(v), stroke:'#7b4fa0', 'stroke-dasharray':'5 4', 'stroke-width':1.5}));
    });
    svg.append(txt(sx(a), Y0 - 6, `t₁ = ${fmt(a, 0)} s`, {'font-size':13, fill:'#7b4fa0', 'font-weight':700}));
    svg.append(txt(sx(b), Y0 - 6, `t₂ = ${fmt(b, 0)} s`, {'font-size':13, fill:'#7b4fa0', 'font-weight':700}));
  }
  // 2: Sekante
  if (s >= 2){
    const m = (vb - va) / (b - a), x0 = Math.max(0, a - 20), x1 = Math.min(T.tMax, b + 20);
    svg.append(el('line', {x1:sx(x0), y1:sy(va + m * (x0 - a)), x2:sx(x1), y2:sy(va + m * (x1 - a)), stroke:rot, 'stroke-width':2.5}));
  }
  // 3: Steigungsdreieck
  if (s >= 3){
    svg.append(el('path', {d:`M${sx(a)},${sy(va)} L${sx(b)},${sy(va)} L${sx(b)},${sy(vb)}Z`, fill:'rgba(255,228,92,.35)', stroke:'#b7791f', 'stroke-width':2.5}));
    svg.append(txt((sx(a) + sx(b)) / 2, sy(va) + (T.vorz > 0 ? 20 : -10), `Δt = ${fmt(b - a, 0)} s`, {'font-weight':700, fill:'#7a5410'}));
    svg.append(txt(sx(b) + 8, (sy(va) + sy(vb)) / 2 + 5, `Δ${T.groesse} = ${fmt(vb - va, T.schritt < 0.1 ? 3 : 2)} ${T.einheit}`, {'text-anchor':'start', 'font-weight':700, fill:'#7a5410'}));
  }
  if (animSchritt >= 99 || true){ punkt(t1, 't1'); punkt(t2, 't2'); }
  // Rechnung
  const dv = vb - va, dt = b - a, v = T.vorz * dv / dt;
  const zeilen = [
    `<strong>1. Zeitpunkte wählen und ablesen:</strong> t₁ = ${fmt(a, 0)} s → ${T.groesse}₁ = ${fmt(va, 3)} ${T.einheit}; t₂ = ${fmt(b, 0)} s → ${T.groesse}₂ = ${fmt(vb, 3)} ${T.einheit}`,
    `<strong>2. Sekante</strong> durch beide Kurvenpunkte zeichnen.`,
    `<strong>3. Steigungsdreieck:</strong> Δt = t₂ − t₁ = ${fmt(dt, 0)} s; Δ${T.groesse} = ${T.groesse}₂ − ${T.groesse}₁ = ${fmt(dv, 3)} ${T.einheit}`,
    `<strong>4. Einsetzen:</strong> v̄ = ${T.vorz < 0 ? '−' : ''}Δ${T.groesse} : Δt = ${T.vorz < 0 ? '−(' : ''}${fmt(dv, 3)} ${T.einheit}${T.vorz < 0 ? ')' : ''} : ${fmt(dt, 0)} s = <strong>${fmt(v, 4)} ${T.vEinheit}</strong>`
  ];
  $('rechnung').innerHTML = (s >= 99 ? zeilen : zeilen.slice(0, Math.max(1, Math.min(4, s + 1)))).map(z => `<p>${z}</p>`).join('') +
    (T.massenverlust && s >= 3 ? `<p>Umrechnung: Δn(CO₂) = Δm : M = ${fmt(dv, 3)} g : 44 g/mol = ${fmt(dv / 44 * 1000, 2)} mmol in ${fmt(dt, 0)} s</p>` : '');
}

function tangente(T){
  const h = 0.5, m = (T.f(tT + h) - T.f(tT - h)) / (2 * h);
  const v0 = T.f(tT);
  const x0 = Math.max(0, tT - 70), x1 = Math.min(T.tMax, tT + 70);
  svg.append(el('line', {x1:sx(x0), y1:sy(v0 + m * (x0 - tT)), x2:sx(x1), y2:sy(v0 + m * (x1 - tT)), stroke:'#1e7a46', 'stroke-width':2.5}));
  // Steigungsdreieck an der Tangente über 40 s
  const a = tT, b = Math.min(T.tMax, tT + 40), va = v0, vb = v0 + m * (b - a);
  svg.append(el('path', {d:`M${sx(a)},${sy(va)} L${sx(b)},${sy(va)} L${sx(b)},${sy(vb)}Z`, fill:'rgba(125,220,154,.3)', stroke:'#1e7a46', 'stroke-width':2}));
  svg.append(txt((sx(a) + sx(b)) / 2, sy(va) + (T.vorz > 0 ? 20 : -10), `Δt = ${fmt(b - a, 0)} s`, {'font-weight':700, fill:'#1e7a46'}));
  svg.append(txt(sx(b) + 8, (sy(va) + sy(vb)) / 2 + 5, `Δ${T.groesse} = ${fmt(vb - va, 3)} ${T.einheit}`, {'text-anchor':'start', 'font-weight':700, fill:'#1e7a46'}));
  punkt(tT, 'tT');
  $('rechnung').innerHTML = `<p><strong>Momentangeschwindigkeit bei t = ${fmt(tT, 0)} s:</strong> Die <strong>Tangente</strong> berührt die Kurve nur in diesem Punkt. Ihre Steigung ist die Geschwindigkeit genau in diesem Moment.</p>
  <p>v(${fmt(tT, 0)} s) = ${T.vorz < 0 ? '−' : ''}Δ${T.groesse} : Δt = ${T.vorz < 0 ? '−(' : ''}${fmt(vb - va, 3)} ${T.einheit}${T.vorz < 0 ? ')' : ''} : ${fmt(b - a, 0)} s = <strong>${fmt(T.vorz * m, 4)} ${T.vEinheit}</strong></p>
  <p>Ziehe den Punkt nach rechts: Die Tangente wird flacher, die Reaktion wird langsamer.</p>`;
}

/* ---------- Ziehen ---------- */
let zieht = null;
function svgX(e){ const r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 800; }
svg.addEventListener('pointerdown', e => {
  const g = e.target.closest('.zieh'); if (!g) return;
  zieht = g.dataset.p; svg.setPointerCapture(e.pointerId); e.preventDefault();
});
svg.addEventListener('pointermove', e => {
  if (!zieht) return;
  const t = Math.round(tAus(svgX(e)) / 10) * 10;      // auf volle 10 s einrasten
  if (zieht === 't1') t1 = Math.min(t, TYPEN[typ].tMax); if (zieht === 't2') t2 = t; if (zieht === 'tT') tT = Math.max(10, Math.min(t, TYPEN[typ].tMax - 10));
  if (t1 === t2) t2 = t1 + 10;
  animSchritt = 99; zeichnen();
});
['pointerup','pointercancel'].forEach(ev => svg.addEventListener(ev, () => zieht = null));

/* ---------- Bedienung ---------- */
document.querySelectorAll('[data-typ]').forEach(b => b.addEventListener('click', () => {
  typ = b.dataset.typ;
  document.querySelectorAll('[data-typ]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  $('typ-text').innerHTML = TYPEN[typ].text;
  animSchritt = 99; zeichnen();
}));
document.querySelectorAll('[data-modus]').forEach(b => b.addEventListener('click', () => {
  modus = b.dataset.modus;
  document.querySelectorAll('[data-modus]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  animSchritt = 99; zeichnen();
}));
let timer = null;
$('vorfuehren').addEventListener('click', () => {
  modus = 'sekante'; document.querySelectorAll('[data-modus]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.modus === 'sekante')));
  clearInterval(timer); animSchritt = 0; zeichnen();
  timer = setInterval(() => { animSchritt++; if (animSchritt > 3){ clearInterval(timer); animSchritt = 99; } zeichnen(); }, 2200);
});

/* ---------- Üben ---------- */
let aufgabe = null;
function neueAufgabe(){
  const tt = Object.keys(TYPEN).filter(k => k !== 'produktc');
  const k = tt[Math.floor(Math.random() * tt.length)];
  const T = TYPEN[k];
  const a = 10 * Math.floor(Math.random() * 12), b = a + 10 * (3 + Math.floor(Math.random() * 6));
  const st = T.schritt / 10;
  const va = Math.round(T.f(a) / st) * st, vb = Math.round(T.f(b) / st) * st;
  aufgabe = {k, a, b, v: T.vorz * (vb - va) / (b - a)};
  typ = k; t1 = a; t2 = b; modus = 'sekante'; animSchritt = 1;
  document.querySelectorAll('[data-typ]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.typ === k)));
  document.querySelectorAll('[data-modus]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.modus === 'sekante')));
  $('typ-text').innerHTML = T.text;
  $('ueben-frage').innerHTML = `Diagramm „${T.name}“: Bestimme die mittlere Reaktionsgeschwindigkeit zwischen <strong>t₁ = ${a} s</strong> und <strong>t₂ = ${b} s</strong> in ${T.vEinheit}.`;
  $('ueben-wert').value = ''; $('ueben-rueck').textContent = '';
  zeichnen();
  $('rechnung').innerHTML = '<p>Lies die Werte an den gestrichelten Linien ab und rechne selbst.</p>';
}
$('ueben-neu').addEventListener('click', neueAufgabe);
$('ueben-pruefen').addEventListener('click', () => {
  if (!aufgabe) return;
  const w = parseFloat(String($('ueben-wert').value).replace(',', '.'));
  const r = $('ueben-rueck');
  if (isNaN(w)){ r.textContent = 'Gib eine Zahl ein.'; return; }
  const ok = Math.abs(w - aufgabe.v) <= Math.max(0.08 * Math.abs(aufgabe.v), 0.0006);
  if (ok){ r.innerHTML = `<strong style="color:var(--ok)">Richtig!</strong> v̄ ≈ ${fmt(aufgabe.v, 4)} ${TYPEN[aufgabe.k].vEinheit}.`; animSchritt = 99; zeichnen(); }
  else if (Math.abs(w + aufgabe.v) <= 0.08 * Math.abs(aufgabe.v)) r.innerHTML = '<strong style="color:var(--warn)">Vorzeichen prüfen!</strong> Die Reaktionsgeschwindigkeit ist immer positiv. Bei Edukten setzt man ein Minus vor Δc.';
  else r.innerHTML = '<strong style="color:var(--warn)">Noch nicht.</strong> Prüfe die abgelesenen Werte und rechne Δ(Größe) : Δt.';
});

$('typ-text').innerHTML = TYPEN[typ].text;
zeichnen();
}
