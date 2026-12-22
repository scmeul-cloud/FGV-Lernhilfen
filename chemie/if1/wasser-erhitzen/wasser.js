/* Wasser erhitzen auf Teilchenebene
   Szene (480 × 480) mit Becherglas, Dreifuß und Teclubrenner, daneben die live laufende Erwärmungskurve (420 × 480). */
{
const $ = id => document.getElementById(id);
const cv = $('szene'), ctx = cv.getContext('2d');
const kv = $('kurve'), kc = kv.getContext('2d');
const W = 480, H = 480, KW = 420, KH = 480;
const BODEN = 440, NETZ = 300, R = 7;
const BECHER = {l:125, r:275, o:128, u:294}, INNEN = {l:131, r:269, u:288};
const KALT = {l:150, r:250, o:42, u:96};
const BRENNER = {x:200, mund:318};
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Energie-Modell (vereinfacht, für gut sichtbare Haltepunkte) */
const P = 1, C_EIS = 1/600, L_SCHMELZ = 1/15, C_WASSER = 1/750, L_VERD = 0.45, K_ABKUEHL = 0.02;

let S;
const zufall = (a, b) => a + Math.random()*(b - a);

function gitter(){
  const pts = [], cols = 9, rows = 10, x0 = INNEN.l + R, dx = (INNEN.r - R - x0)/(cols - 1);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    pts.push({gx: x0 + c*dx + (r % 2 ? 2.5 : -2.5), gy: INNEN.u - R - r*13.2});
  return pts;
}

function neu(){
  const g = gitter();
  S = {
    T: -20, t: 0, brenner: false, tempo: 1, pause: false,
    kalt: S ? S.kalt : false, beschriftung: S ? S.beschriftung : true,
    teilchen: g.map((p, i) => ({...p, x: p.gx, y: p.gy, vx: 0, vy: 0, z: 'fest', ph: Math.random()*7, f: zufall(9, 14), i})),
    blasen: [], schmelzAcc: 0, siedeAcc: 0, verdAcc: 0, entwichen: 0,
    verlauf: [{t: 0, T: -20}], abschnitte: [{name: 'fest', t0: 0, t1: 0}], ausMarken: [], aufzeichnung: 0,
    leer: false, phase: 'fest'
  };
  // Schmelzreihenfolge: unten zuerst (nahe am Brenner), außen vor innen
  S.schmelzReihe = [...S.teilchen].sort((a, b) => (b.gy - a.gy) || (Math.abs(b.gx - 200) - Math.abs(a.gx - 200)));
  ui(); text();
}

/* ---------- Phasen ---------- */
function zaehle(z){ let n = 0; for (const p of S.teilchen) if (p.z === z) n++; return n; }
function phaseBestimmen(){
  const eis = zaehle('fest'), fl = zaehle('fluessig');
  let ph;
  if (eis + fl === 0) ph = 'leer';
  else if (eis > 0 && S.T < 0) ph = 'fest';
  else if (eis > 0) ph = 'schmelzen';
  else if (S.T >= 99.95 && S.brenner) ph = 'sieden';
  else if (!S.brenner && S.ausMarken.length && S.T < 99.95 && zaehle('gas') + zaehle('tropfen') + zaehle('fallend') > 0) ph = 'abkuehlen';
  else ph = 'fluessig';
  if (ph !== S.phase){
    S.phase = ph;
    const letzt = S.abschnitte[S.abschnitte.length - 1];
    letzt.t1 = S.t;
    const name = {fest:'fest', schmelzen:'Schmelzen (0 °C)', fluessig:'flüssig', sieden:'Sieden (100 °C)', abkuehlen:'', leer:''}[ph];
    S.abschnitte.push({name, t0: S.t, t1: S.t});
    text();
  }
  S.abschnitte[S.abschnitte.length - 1].t1 = S.t;
}

const UNTERTITEL = {
  fest: 'Im Becherglas liegt Eis mit −20 °C. Die Wasserteilchen sitzen dicht und geordnet auf festen Plätzen und schwingen nur leicht.',
  fest_an: 'Der Brenner erwärmt das Eis. Die Teilchen schwingen stärker auf ihren Plätzen, die Temperatur steigt.',
  schmelzen: 'Bei 0 °C schmilzt das Eis. Die Temperatur bleibt gleich: Die Energie wird gebraucht, um die feste Ordnung der Teilchen aufzubrechen.',
  fluessig: 'Das Wasser ist flüssig. Die Teilchen sind gegeneinander verschiebbar und werden schneller. Schon jetzt lösen sich einzelne Teilchen von der Oberfläche: Das Wasser verdunstet.',
  sieden: 'Bei 100 °C siedet das Wasser. Die Temperatur bleibt konstant: Die Teilchen lösen sich voneinander und entweichen als Wasserdampf.',
  kalt: 'Über die Öffnung wird ein kaltes Becherglas mit Eiswasser gehalten. Am kalten Glas geben Gasteilchen Energie ab und werden wieder flüssig: Sie kondensieren. Die Tropfen fallen zurück.',
  abkuehlen: 'Der Brenner ist aus, das Wasser siedet nicht mehr. Nicht alles Wasser kommt zurück: Ein Teil des Wasserdampfs ist in die Raumluft entwichen.',
  leer: 'Das ganze Wasser ist verdampft. Der Brenner wurde ausgeschaltet.'
};
function text(){
  let k = S.phase;
  if (k === 'fest' && S.brenner) k = 'fest_an';
  if (S.kalt && (k === 'sieden' || k === 'abkuehlen')) k = 'kalt';
  $('untertitel').textContent = UNTERTITEL[k] || '';
}

/* ---------- Simulation ---------- */
function oberflaeche(){
  let min = INNEN.u;
  for (const p of S.teilchen) if ((p.z === 'fest' || p.z === 'fluessig') && p.y < min) min = p.y;
  return min - R;
}
function obersterFluessig(nahX){
  let best = null, bs = Infinity;
  for (const p of S.teilchen){
    if (p.z !== 'fluessig') continue;
    const s = p.y*3 + (nahX == null ? 0 : Math.abs(p.x - nahX)*0.5);
    if (s < bs){ bs = s; best = p; }
  }
  return best;
}
function zuGas(p, steil){
  p.z = 'gas';
  const a = steil ? zufall(-2.2, -0.95) : zufall(-2.5, -0.65), v = zufall(160, 230);
  p.vx = Math.cos(a)*v; p.vy = Math.sin(a)*v;
}

function schritt(dt){
  S.t += dt;
  const eis = zaehle('fest'), fl = zaehle('fluessig'), nb = eis + fl;
  // Energie
  if (S.brenner && nb > 0){
    let E = P*dt;
    if (eis > 0 && S.T < 0){
      S.T = Math.min(0, S.T + E/(C_EIS*nb));
    } else if (eis > 0){
      S.T = 0; S.schmelzAcc += E/L_SCHMELZ;
      while (S.schmelzAcc >= 1){
        S.schmelzAcc--;
        const p = S.schmelzReihe.find(q => q.z === 'fest');
        if (!p) break;
        p.z = 'fluessig'; p.vx = zufall(-20, 20); p.vy = 0;
      }
    } else if (S.T < 100){
      S.T = Math.min(100, S.T + E/(C_WASSER*nb));
    } else {
      S.siedeAcc += E/L_VERD;
      while (S.siedeAcc >= 1){
        S.siedeAcc--;
        S.blasen.push({x: zufall(INNEN.l + 12, INNEN.r - 12), y: INNEN.u - 6, r: 2});
      }
    }
  } else if (!S.brenner && eis === 0 && S.T > 20){
    S.T -= K_ABKUEHL*(S.T - 20)*dt;
  }
  if (S.brenner && nb === 0 && !S.leer){
    S.leer = true; brennerSetzen(false);
  }
  // Verdunsten unter 100 °C
  if (eis === 0 && fl > 0 && S.T > 0 && S.T < 99.95){
    S.verdAcc += 0.4*Math.exp((S.T - 100)/18)*dt;
    if (S.verdAcc >= 1){ S.verdAcc--; const p = obersterFluessig(); if (p) zuGas(p, true); }
  }
  // Dampfblasen
  const ob = oberflaeche();
  for (const b of S.blasen){ b.y -= 70*dt; b.r = Math.min(7, b.r + 8*dt); }
  S.blasen = S.blasen.filter(b => {
    if (b.y > ob + 4) return true;
    const p = obersterFluessig(b.x); if (p) zuGas(p, true);
    return false;
  });
  if (!S.brenner) S.blasen.length = 0;

  // Teilchen bewegen
  const amp = Math.max(0.4, Math.min(2.4, 0.5 + 1.9*(S.T + 20)/20));
  const kick = 1800*(0.35 + Math.max(0, S.T)/100);
  for (const p of S.teilchen){
    if (p.z === 'fest'){
      p.ph += p.f*dt;
      p.x = p.gx + Math.sin(p.ph)*amp; p.y = p.gy + Math.cos(p.ph*1.3)*amp;
    } else if (p.z === 'fluessig'){
      p.vx += (Math.random() - 0.5)*kick*dt; p.vy += (Math.random() - 0.5)*kick*dt + 320*dt;
      p.vx *= 1 - 4*dt; p.vy *= 1 - 4*dt;
      p.x += p.vx*dt; p.y += p.vy*dt;
      if (p.x < INNEN.l + R){ p.x = INNEN.l + R; p.vx = Math.abs(p.vx)*0.5; }
      if (p.x > INNEN.r - R){ p.x = INNEN.r - R; p.vx = -Math.abs(p.vx)*0.5; }
      if (p.y > INNEN.u - R){ p.y = INNEN.u - R; p.vy = -Math.abs(p.vy)*0.4; }
    } else if (p.z === 'gas'){
      p.x += p.vx*dt; p.y += p.vy*dt;
      if (p.y < R){ p.y = R; p.vy = Math.abs(p.vy); }
      if (p.x < R || p.x > W - R){
        if (Math.random() < 0.25){ p.z = 'weg'; S.entwichen++; continue; } // in die Raumluft entwichen
        p.x = Math.max(R, Math.min(W - R, p.x)); p.vx = -p.vx;
      }
      const imBecher = p.x > BECHER.l && p.x < BECHER.r;
      if (!imBecher && p.y > NETZ - R){ p.y = NETZ - R; p.vy = -Math.abs(p.vy); }
      if (p.y > BECHER.o){ // Becherwände
        if (p.x < BECHER.l + 5 && p.x > BECHER.l - 5){ p.vx = -p.vx; p.x += Math.sign(p.vx)*2; }
        if (p.x > BECHER.r - 5 && p.x < BECHER.r + 5){ p.vx = -p.vx; p.x += Math.sign(p.vx)*2; }
      }
      if (imBecher && p.y > ob - R && p.vy > 0){
        if (S.T < 99.95 && zaehle('fluessig') > 0){ p.z = 'fluessig'; p.vx *= 0.1; p.vy = 0; }
        else p.vy = -Math.abs(p.vy);
      }
      if (S.kalt && p.x > KALT.l - R && p.x < KALT.r + R && p.y > KALT.o - R && p.y < KALT.u + R){
        p.z = 'tropfen'; p.x = Math.max(KALT.l + R, Math.min(KALT.r - R, p.x)); p.y = KALT.u + R - 1; p.warte = zufall(1, 3);
      }
    } else if (p.z === 'tropfen'){
      p.warte -= dt; if (p.warte <= 0 || !S.kalt){ p.z = 'fallend'; p.vy = 0; }
    } else if (p.z === 'fallend'){
      p.vy += 500*dt; p.y += p.vy*dt;
      if (p.y > ob - R){ p.z = 'fluessig'; p.vx = 0; p.vy = 0; }
    }
  }
  // Abstoßung im Becher (Flüssigkeit stapelt sich, Eis bleibt an seinem Platz)
  const b = S.teilchen.filter(p => p.z === 'fest' || p.z === 'fluessig');
  for (let k = 0; k < 2; k++){
    for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++){
      const p = b[i], q = b[j];
      if (p.z === 'fest' && q.z === 'fest') continue;
      const dx = q.x - p.x, dy = q.y - p.y, d2 = dx*dx + dy*dy, md = 2*R - 1;
      if (d2 < md*md && d2 > 0.0001){
        const d = Math.sqrt(d2), ov = (md - d), nx = dx/d, ny = dy/d;
        if (p.z === 'fest'){ q.x += nx*ov; q.y += ny*ov; }
        else if (q.z === 'fest'){ p.x -= nx*ov; p.y -= ny*ov; }
        else { p.x -= nx*ov/2; p.y -= ny*ov/2; q.x += nx*ov/2; q.y += ny*ov/2; }
      }
    }
  }
  for (const p of b) if (p.z === 'fluessig'){
    p.x = Math.max(INNEN.l + R, Math.min(INNEN.r - R, p.x)); p.y = Math.min(INNEN.u - R, p.y);
  }
  S.teilchen = S.teilchen.filter(p => p.z !== 'weg');
  // Verlauf aufzeichnen
  S.aufzeichnung += dt;
  if (S.aufzeichnung >= 0.2){ S.aufzeichnung = 0; S.verlauf.push({t: S.t, T: S.T}); }
  phaseBestimmen();
}

/* ---------- Szene zeichnen ---------- */
function dreifuss(){
  ctx.strokeStyle = '#7f8a96'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(112, NETZ + 4); ctx.lineTo(82, BODEN);
  ctx.moveTo(288, NETZ + 4); ctx.lineTo(318, BODEN);
  ctx.moveTo(200, NETZ + 4); ctx.lineTo(200, NETZ + 14);
  ctx.stroke();
  // Drahtnetz
  ctx.fillStyle = '#8a949f'; ctx.fillRect(98, NETZ - 4, 204, 4);
  ctx.fillStyle = '#5f6872'; ctx.fillRect(104, NETZ, 192, 5);
  const heiss = S.brenner ? 1 : 0;
  ctx.fillStyle = heiss ? '#f3a36b' : '#d9dde2'; ctx.fillRect(150, NETZ - 4, 100, 4);
  if (heiss){
    const g = ctx.createRadialGradient(200, NETZ, 2, 200, NETZ, 60);
    g.addColorStop(0, 'rgba(255,140,60,0.45)'); g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; ctx.fillRect(140, NETZ - 10, 120, 20);
  }
}
function flamme(t){
  if (!S.brenner) return;
  const f = reduziert ? 1 : 1 + 0.03*Math.sin(t*40);
  const glow = ctx.createRadialGradient(200, NETZ + 4, 4, 200, NETZ + 4, 70);
  glow.addColorStop(0, 'rgba(150,170,255,0.55)'); glow.addColorStop(1, 'rgba(60,80,220,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(200, NETZ + 8, 70, 30, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(110,130,255,0.55)';
  ctx.beginPath(); ctx.moveTo(188, BRENNER.mund); ctx.quadraticCurveTo(170, NETZ + 2, 150, NETZ); ctx.lineTo(250, NETZ); ctx.quadraticCurveTo(230, NETZ + 2, 212, BRENNER.mund); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(225,245,255,0.95)';
  ctx.beginPath(); ctx.moveTo(193, BRENNER.mund); ctx.lineTo(200, BRENNER.mund - 13*f); ctx.lineTo(207, BRENNER.mund); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function becher(){
  // Wasser (ab dem Schmelzen)
  const fl = zaehle('fluessig');
  const ob = oberflaeche();
  if (fl > 0){
    ctx.fillStyle = 'rgba(70,140,220,0.28)'; ctx.fillRect(INNEN.l, ob + 3, INNEN.r - INNEN.l, INNEN.u - ob - 3);
    ctx.strokeStyle = 'rgba(150,200,255,0.8)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(INNEN.l, ob + 3); ctx.quadraticCurveTo(200, ob + 6, INNEN.r, ob + 3); ctx.stroke();
  } else if (zaehle('fest') > 0){
    ctx.fillStyle = 'rgba(160,200,240,0.18)'; ctx.fillRect(INNEN.l, ob + 2, INNEN.r - INNEN.l, INNEN.u - ob - 2);
  }
  // Glas
  ctx.fillStyle = 'rgba(200,225,250,0.10)'; ctx.fillRect(BECHER.l, BECHER.o, BECHER.r - BECHER.l, BECHER.u - BECHER.o);
  ctx.strokeStyle = 'rgba(225,238,250,0.85)'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(BECHER.l + 2, BECHER.o); ctx.lineTo(BECHER.l + 2, BECHER.u - 2); ctx.lineTo(BECHER.r - 2, BECHER.u - 2); ctx.lineTo(BECHER.r - 2, BECHER.o); ctx.stroke();
  ctx.fillStyle = '#f2f7fb'; ctx.fillRect(BECHER.l - 4, BECHER.o - 4, BECHER.r - BECHER.l + 8, 4);
  ctx.beginPath(); ctx.ellipse(BECHER.l - 6, BECHER.o - 3, 6, 3, 0, 0, 7); ctx.fill();
}
function kaltesGlas(){
  if (!S.kalt) return;
  // Stativ mit Muffe und Klemme
  ctx.fillStyle = '#5c6670'; ctx.fillRect(28, 22, 7, BODEN - 22); ctx.fillRect(12, BODEN - 8, 50, 8);
  ctx.fillStyle = '#9aa4af'; ctx.fillRect(31, 30, KALT.l - 26, 6);
  ctx.fillStyle = '#2a2f35'; ctx.beginPath(); ctx.arc(31, 33, 7, 0, 7); ctx.fill(); ctx.fillRect(KALT.l - 10, 25, 12, 20);
  // Becherglas mit Eiswasser
  ctx.fillStyle = 'rgba(120,180,240,0.45)'; ctx.fillRect(KALT.l, KALT.o + 8, KALT.r - KALT.l, KALT.u - KALT.o - 8);
  ctx.fillStyle = 'rgba(235,245,255,0.9)';
  for (const [x, y, s] of [[165,58,14],[188,66,11],[214,56,15],[236,70,10],[200,80,9]]) ctx.fillRect(x - s/2, y - s/2, s, s);
  ctx.strokeStyle = 'rgba(225,238,250,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(KALT.l, KALT.o); ctx.lineTo(KALT.l, KALT.u); ctx.lineTo(KALT.r, KALT.u); ctx.lineTo(KALT.r, KALT.o); ctx.stroke();
}
function teilchenZeichnen(){
  for (const p of S.teilchen){
    if (p.z === 'gas'){
      const v = Math.hypot(p.vx, p.vy) || 1;
      const tx = p.x - p.vx/v*16, ty = p.y - p.vy/v*16;
      const g = ctx.createLinearGradient(tx, ty, p.x, p.y);
      g.addColorStop(0, 'rgba(160,210,255,0)'); g.addColorStop(1, 'rgba(160,210,255,0.55)');
      ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
      Szene.kugel(ctx, p.x, p.y, R - 0.5, true);
    } else Szene.kugel(ctx, p.x, p.y, R, false);
  }
  ctx.strokeStyle = 'rgba(235,245,255,0.8)'; ctx.lineWidth = 1.3;
  for (const b of S.blasen){ ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke(); }
}
function grenze(){
  if (zaehle('gas') === 0 && S.phase !== 'sieden') return;
  ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(200,215,230,0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, NETZ); ctx.lineTo(BECHER.l - 6, NETZ); ctx.moveTo(BECHER.r + 6, NETZ); ctx.lineTo(W, NETZ); ctx.stroke(); ctx.restore();
}
function beschriftung(geo){
  if (!S.beschriftung) return;
  const mk = Szene.marke;
  mk(ctx, BECHER.r - 2, 160, 330, 150, 'Becherglas', true);
  const eis = zaehle('fest') > 0;
  const p = S.teilchen.find(q => q.z === (eis ? 'fest' : 'fluessig'));
  if (p) mk(ctx, p.x, p.y, 110, 200, eis ? 'Wasserteilchen (Eis)' : 'Wasserteilchen (flüssig)', false);
  mk(ctx, 298, NETZ - 2, 330, NETZ - 22, 'Drahtnetz', true);
  mk(ctx, 306, 380, 340, 370, 'Dreifuß', true);
  mk(ctx, 190, 350, 110, 345, 'Teclubrenner', false);
  mk(ctx, 330, 432, 350, 412, 'Gasschlauch', true);
  if (S.blasen.length) mk(ctx, S.blasen[0].x, S.blasen[0].y, 330, 245, 'Dampfblasen (Wasserdampf)', true);
  if (zaehle('gas') > 0 && !S.kalt) mk(ctx, 420, NETZ, 470, NETZ + 26, 'Gedachte Grenze (vereinfacht)', false);
  if (S.kalt){
    mk(ctx, KALT.r, 60, 300, 40, 'Kaltes Becherglas mit Eiswasser', true);
    mk(ctx, 31, 255, 48, 272, 'Stativ', true);
    const t = S.teilchen.find(q => q.z === 'tropfen');
    if (t) mk(ctx, t.x, t.y, 300, 108, 'Tropfen (kondensiertes Wasser)', true);
  }
}
function szene(t){
  Szene.hintergrund(ctx, -sx.ox/sx.s, -sx.oy/sx.s, W + 2*sx.ox/sx.s, H + 2*sx.oy/sx.s, BODEN);
  const geo = Szene.teclu(ctx, {x: BRENNER.x, mundY: BRENNER.mund, bodenY: BODEN, luft: S.brenner ? 0.75 : 0.2, schlauchBisX: W + 20});
  dreifuss();
  flamme(t);
  kaltesGlas();
  grenze();
  becher();
  teilchenZeichnen();
  beschriftung(geo);
  Szene.schild(ctx, 12, 12, `Temperatur: ${Math.round(S.T).toString().replace('-', '−')} °C`, '#ffd28a');
  ctx.save(); ctx.font = '600 13px system-ui,sans-serif'; ctx.fillStyle = '#e8eef5'; ctx.textBaseline = 'middle';
  Szene.kugel(ctx, 20, 461, 5, false); ctx.fillStyle = '#e8eef5'; ctx.textAlign = 'left'; ctx.fillText('= Wasserteilchen', 30, 461);
  ctx.textAlign = 'right'; ctx.fillText(S.brenner ? 'Brenner an' : 'Brenner aus', W - 12, 461);
  ctx.restore();
}

/* ---------- Erwärmungskurve ---------- */
function kurve(){
  const x0 = 48, x1 = KW - 18, y0 = 70, y1 = 360;
  const tmax = Math.max(40, S.t*1.08);
  const X = t => x0 + (t/tmax)*(x1 - x0), Y = T => y1 - ((T + 30)/140)*(y1 - y0);
  Szene.hintergrund(kc, -kx.ox/kx.s, -kx.oy/kx.s, KW + 2*kx.ox/kx.s, KH + 2*kx.oy/kx.s, null);
  kc.fillStyle = '#fff'; kc.font = '700 17px system-ui,sans-serif'; kc.textAlign = 'left'; kc.textBaseline = 'alphabetic';
  kc.fillText('Erwärmungskurve von Wasser', 14, 30);
  kc.font = '12px system-ui,sans-serif'; kc.fillStyle = '#c9d6e3'; kc.fillText('Temperatur in °C', x0 - 30, 52);
  // Hilfslinien
  for (const T of [-20, 0, 20, 40, 60, 80, 100]){
    kc.strokeStyle = (T === 0 || T === 100) ? 'rgba(240,150,90,0.45)' : 'rgba(255,255,255,0.07)'; kc.lineWidth = 1;
    kc.beginPath(); kc.moveTo(x0, Y(T)); kc.lineTo(x1, Y(T)); kc.stroke();
    kc.fillStyle = '#c9d6e3'; kc.textAlign = 'right'; kc.fillText(String(T).replace('-', '−'), x0 - 8, Y(T) + 4);
  }
  // Achsen
  kc.strokeStyle = '#e8eef5'; kc.fillStyle = '#e8eef5'; kc.lineWidth = 1.5;
  kc.beginPath(); kc.moveTo(x0, y1 + 8); kc.lineTo(x0, y0 - 10); kc.moveTo(x0, y1 + 8); kc.lineTo(x1 + 6, y1 + 8); kc.stroke();
  kc.beginPath(); kc.moveTo(x0, y0 - 16); kc.lineTo(x0 - 4, y0 - 7); kc.lineTo(x0 + 4, y0 - 7); kc.fill();
  kc.beginPath(); kc.moveTo(x1 + 12, y1 + 8); kc.lineTo(x1 + 3, y1 + 4); kc.lineTo(x1 + 3, y1 + 12); kc.fill();
  kc.textAlign = 'right'; kc.fillStyle = '#c9d6e3'; kc.fillText('Zeit t', x1 + 8, y1 + 28);
  // Brenner-aus-Marken
  kc.save(); kc.setLineDash([4, 4]); kc.strokeStyle = 'rgba(220,230,240,0.6)';
  for (const t of S.ausMarken){
    kc.beginPath(); kc.moveTo(X(t), y0); kc.lineTo(X(t), y1 + 8); kc.stroke();
    kc.setLineDash([]); kc.fillStyle = '#e8eef5'; kc.font = '600 11px system-ui,sans-serif'; kc.textAlign = 'center';
    kc.fillText('Brenner aus', X(t), y1 + 2); kc.setLineDash([4, 4]);
  }
  kc.restore();
  // Kurve
  const v = S.verlauf.concat([{t: S.t, T: S.T}]);
  kc.strokeStyle = '#f0883e'; kc.lineWidth = 3; kc.lineJoin = 'round';
  kc.beginPath(); v.forEach((p, i) => i ? kc.lineTo(X(p.t), Y(p.T)) : kc.moveTo(X(p.t), Y(p.T))); kc.stroke();
  // Abschnittsnamen
  kc.font = '700 12px system-ui,sans-serif';
  for (const a of S.abschnitte){
    if (!a.name || a.t1 - a.t0 < 0.8) continue;
    const tm = (a.t0 + a.t1)/2, Tm = a.name === 'flüssig' ? 60 : a.name.startsWith('Schmelzen') ? 0 : a.name.startsWith('Sieden') ? 100 : -20;
    if (a.name === 'flüssig'){ kc.fillStyle = '#9fd0ff'; kc.textAlign = 'right'; kc.fillText('flüssig', X(tm) - 10, Y(Tm)); }
    else if (a.name === 'fest'){ kc.fillStyle = '#9fd0ff'; kc.textAlign = 'left'; kc.fillText('fest', X(a.t0) + 8, Y(Tm) - 9); }
    else if (Tm === 0){ kc.fillStyle = '#f5a35f'; kc.textAlign = 'left'; kc.fillText(a.name, Math.min(x1 - 105, X(a.t1) + 6), Y(0) + 16); }
    else { kc.fillStyle = '#f5a35f'; kc.textAlign = 'center'; kc.fillText(a.name, Math.max(x0 + 50, Math.min(x1 - 50, X(tm))), Y(Tm) - 9); }
  }
  // aktueller Punkt
  kc.fillStyle = '#fff'; kc.beginPath(); kc.arc(X(S.t), Y(S.T), 5, 0, 7); kc.fill();
  // Zustand
  const zust = {
    fest: 'Aggregatzustand: fest', schmelzen: 'Aggregatzustand: fest + flüssig (Schmelzen)',
    fluessig: 'Aggregatzustand: flüssig', sieden: 'Aggregatzustand: flüssig + gasförmig (Sieden)',
    abkuehlen: 'Brenner aus: Dampf kondensiert', leer: 'Das Wasser ist vollständig verdampft'
  }[S.phase];
  kc.textAlign = 'left'; kc.font = '700 14px system-ui,sans-serif'; kc.fillStyle = '#f5a35f';
  kc.fillText(zust, 14, 410);
  let notiz = '';
  if (S.kalt && zaehle('tropfen') + zaehle('fallend') > 0) notiz = 'Kondensieren: Am kalten Glas werden Gasteilchen|wieder flüssig und tropfen zurück.';
  else if (S.phase === 'sieden') notiz = 'Vereinfachung: An der gestrichelten Linie|prallen die Gasteilchen ab.';
  else if (S.phase === 'fluessig' && S.T > 30) notiz = 'Verdunsten: Einzelne Teilchen entweichen|schon unter 100 °C in die Luft.';
  else if (S.phase === 'abkuehlen' && S.entwichen > 0) notiz = 'Nicht alles Wasser kommt zurück: Ein Teil|ist in die Raumluft entwichen.';
  kc.font = '600 12px system-ui,sans-serif'; kc.fillStyle = S.kalt && notiz.startsWith('Kond') ? '#9fd0ff' : '#ffe08a';
  notiz.split('|').forEach((z, i) => kc.fillText(z, 14, 432 + i*16));
}

/* ---------- Größe ---------- */
const sx = {s: 1, ox: 0, oy: 0}, kx = {s: 1, ox: 0, oy: 0};
let dpr = 1;
function anpassen(c, m, w, h){
  const r = c.getBoundingClientRect();
  c.width = Math.round(r.width*dpr); c.height = Math.round(r.height*dpr);
  m.s = Math.min(r.width/w, r.height/h); m.ox = (r.width - w*m.s)/2; m.oy = (r.height - h*m.s)/2;
}
function groesse(){ dpr = Math.min(2, devicePixelRatio || 1); anpassen(cv, sx, W, H); anpassen(kv, kx, KW, KH); }
const ro = new ResizeObserver(groesse); ro.observe(cv); ro.observe(kv);

/* ---------- Bedienung ---------- */
function brennerSetzen(an){
  if (S.brenner === an) return;
  if (an && S.leer) return;
  S.brenner = an;
  if (!an) S.ausMarken.push(S.t);
  ui(); text();
}
function ui(){
  const b = $('brenner');
  b.textContent = S.brenner ? 'Brenner ausschalten' : 'Brenner anschalten';
  b.classList.toggle('on', S.brenner);
  b.disabled = S.leer;
  for (const [id, an] of [['kalt', S.kalt], ['beschriftung', S.beschriftung], ['pause', S.pause]]){
    $(id).classList.toggle('on', an); $(id).setAttribute('aria-pressed', an);
  }
  $('pause').textContent = S.pause ? 'Weiter' : 'Pause';
  document.querySelectorAll('[data-tempo]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.tempo === S.tempo));
  document.querySelectorAll('[data-tempo]').forEach(x => x.classList.toggle('on', +x.dataset.tempo === S.tempo));
}
$('brenner').addEventListener('click', () => brennerSetzen(!S.brenner));
$('kalt').addEventListener('click', () => { S.kalt = !S.kalt; ui(); text(); });
$('beschriftung').addEventListener('click', () => { S.beschriftung = !S.beschriftung; ui(); });
$('pause').addEventListener('click', () => { S.pause = !S.pause; ui(); });
$('neu').addEventListener('click', neu);
document.querySelectorAll('[data-tempo]').forEach(x => x.addEventListener('click', () => { S.tempo = +x.dataset.tempo; ui(); }));

/* Lehrermodus: direkt zu einer Phase springen */
function springen(ziel){
  neu();
  S.brenner = true;
  // Simulation im Zeitraffer vorspulen, damit Kurve und Teilchen stimmig sind
  const bis = ziel === 'schmelzen' ? () => S.phase === 'schmelzen' && zaehle('fest') < 70
            : ziel === 'fluessig' ? () => S.phase === 'fluessig' && S.T > 40
            : () => S.phase === 'sieden' && zaehle('gas') > 6;
  let n = 0;
  while (!bis() && n++ < 6000) schritt(1/30);
  ui(); text();
}
document.querySelectorAll('[data-springen]').forEach(x => x.addEventListener('click', () => springen(x.dataset.springen)));

/* ---------- Schleife ---------- */
let letzte = performance.now();
function bild(jetzt){
  const dt = Math.min(0.05, (jetzt - letzte)/1000); letzte = jetzt;
  if (!S.pause) schritt(dt*S.tempo);
  const t = jetzt/1000;
  ctx.setTransform(dpr*sx.s, 0, 0, dpr*sx.s, dpr*sx.ox, dpr*sx.oy);
  szene(t);
  kc.setTransform(dpr*kx.s, 0, 0, dpr*kx.s, dpr*kx.ox, dpr*kx.oy);
  kurve();
  requestAnimationFrame(bild);
}
neu();
groesse();
requestAnimationFrame(bild);
window.__wasser = { zustand: () => S, schritt, springen };
}
