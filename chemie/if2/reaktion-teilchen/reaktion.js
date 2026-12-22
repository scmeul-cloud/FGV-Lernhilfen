/* Chemische Reaktion auf Teilchenebene
   Szene 800 × 480. Links der Versuchsaufbau mit Teclubrenner, rechts eine Lupe mit den Teilchen.
   Versuch 1 (Hauptversuch): Kupferoxid + Kohlenstoff (Holzkohle) -> Kupfer + Kohlenstoffdioxid, Kalkwasserprobe
   Versuch 2 (Transfer):     Eisen + Schwefel -> Eisensulfid, Magnetprobe
   Ablauf: erhitzen bis zur Zündtemperatur (Aktivierungsenergie), danach läuft die Reaktion von selbst weiter (exotherm). */
{
const $ = id => document.getElementById(id);
const cv = $('szene'), ctx = cv.getContext('2d');
const W = 800, H = 480, BODEN = 440;
const dpr = Math.min(2, window.devicePixelRatio || 1);
cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCHRIFT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
const glatt = f => (1 - Math.cos(Math.PI*Math.max(0, Math.min(1, f))))/2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, f) => a + (b - a)*f;
function mischFarbe(c1, c2, f){
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], f))).join(',') + ')';
}

/* ---------- Teilchen ---------- */
const FARBE = {
  Cu: ['#ffd9b3', '#d07a3e', '#6b3512'],
  O:  ['#ffc9c9', '#e23b3b', '#7a0d0d'],
  C:  ['#b0b0b0', '#454545', '#101010'],
  Fe: ['#eef1f4', '#8f98a3', '#3c434b'],
  S:  ['#fff7b0', '#f0cf28', '#8a6d00']
};
const NAME = { Cu: 'Kupfer', O: 'Sauerstoff', C: 'Kohlenstoff', Fe: 'Eisen', S: 'Schwefel' };
const R = 13;
function atom(x, y, el, alpha = 1){
  const f = FARBE[el];
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - R*0.35, y - R*0.4, R*0.1, x, y, R);
  g.addColorStop(0, f[0]); g.addColorStop(0.4, f[1]); g.addColorStop(1, f[2]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}

const LUPE = { x: 625, y: 215, r: 160 };
const GLAS = { x: 190, oben: 110, unten: 250, b: 30 };   // Reagenzglas mit dem Gemisch
const GEMISCH_OBEN = 205;
const MUND = 290;                                          // Brenneröffnung
const KALK = { x: 340, oben: 215, unten: 405, b: 28, spiegel: 300 };

/* ---------- Versuche ---------- */
const VERSUCHE = {
  kupfer: {
    gleichungVor: 'Kupferoxid + Kohlenstoff',
    gleichungNach: 'Kupfer + Kohlenstoffdioxid',
    vorFarbe: '#1b1b1b', nachFarbe: '#a4512a',
    gemischText: 'Kupferoxid und Holzkohle (schwarz)', produktText: 'Kupfer (rotbraun)',
    legende: ['Cu', 'O', 'C'],
    gruppen(){
      const liste = [];
      const reihen = [[-25, [-100, 0, 100]], [40, [-100, 0, 100]], [100, [-50, 50]]];
      reihen.forEach(([dy, xs], zi) => xs.forEach(dx => {
        const gx = LUPE.x + dx, gy = LUPE.y + dy;
        liste.push({ art: 'kupfer', gx, gy, reihe: zi, p: 0, atome: [
          { el: 'Cu', hx: gx - 32, hy: gy + 14 }, { el: 'O', hx: gx - 32, hy: gy - 12 },
          { el: 'Cu', hx: gx + 32, hy: gy + 14 }, { el: 'O', hx: gx + 32, hy: gy - 12 },
          { el: 'C', hx: gx, hy: gy + 4 }
        ].map(a => Object.assign(a, { ph: Math.random()*7, f: 7 + Math.random()*5 })) });
      }));
      return liste;
    }
  },
  eisen: {
    gleichungVor: 'Eisen + Schwefel',
    gleichungNach: 'Eisensulfid',
    vorFarbe: '#8c8a5a', nachFarbe: '#333536',
    gemischText: 'Eisenpulver und Schwefel (grau-gelb)', produktText: 'Eisensulfid (grauschwarz)',
    legende: ['Fe', 'S'],
    gruppen(){
      const liste = [];
      const reihen = [[-25, [-105, -35, 35, 105]], [20, [-105, -35, 35, 105]], [65, [-105, -35, 35, 105]], [108, [-40, 40]]];
      reihen.forEach(([dy, xs], zi) => xs.forEach(dx => {
        const gx = LUPE.x + dx, gy = LUPE.y + dy;
        liste.push({ art: 'eisen', gx, gy, reihe: zi, p: 0, atome: [
          { el: 'Fe', hx: gx - 17, hy: gy }, { el: 'S', hx: gx + 17, hy: gy }
        ].map(a => Object.assign(a, { ph: Math.random()*7, f: 7 + Math.random()*5 })) });
      }));
      return liste;
    }
  }
};

const A = { versuch: 'kupfer', brenner: false, T: 0, gezuendet: false, front: 0, fertig: false,
            pause: false, tempo: 1, beschriftung: true, magnet: false, m: 0, zeit: 0, warAus: false };
let gruppen = [], blasen = [];

function neu(){
  Object.assign(A, { brenner: false, T: 0, gezuendet: false, front: 0, fertig: false, magnet: false, m: 0, warAus: false });
  gruppen = VERSUCHE[A.versuch].gruppen();
  // Schwelle: die Reaktion läuft von unten nach oben durch das Gemisch
  for (const g of gruppen) g.schwelle = clamp((LUPE.y + 130 - g.gy)/170, 0, 1)*0.85;
  blasen = [];
  knoepfe(); text();
}

/* ---------- Simulation ---------- */
function schritt(dt){
  A.zeit += dt;
  if (!A.gezuendet){
    A.T = A.brenner ? Math.min(1, A.T + dt*0.11) : Math.max(0, A.T - dt*0.06);
    if (A.T >= 0.7) A.gezuendet = true;
  } else if (!A.fertig){
    A.front = Math.min(1, A.front + dt*0.075);
    A.T = Math.min(1, A.T + dt*0.3);                 // das Gemisch glüht: Energie wird frei
  } else {
    A.T = A.brenner ? Math.max(0.75, A.T - dt*0.02) : Math.max(0.05, A.T - dt*0.05);
  }
  if (A.gezuendet && !A.brenner) A.warAus = true;
  for (const g of gruppen){
    if (A.gezuendet && g.p < 1 && A.front >= g.schwelle) g.p = Math.min(1, g.p + dt/1.6);
  }
  if (A.gezuendet && !A.fertig && A.front >= 1 && gruppen.every(g => g.p >= 1)){ A.fertig = true; text(); }
  A.m = clamp(A.m + (A.magnet ? dt : -dt)*1.5, 0, 1);
  // Gasblasen im Kalkwasser
  if (A.versuch === 'kupfer'){
    const aktiv = gruppen.filter(g => g.p > 0.4 && g.p < 1).length;
    if (aktiv && Math.random() < dt*8*Math.min(1, aktiv/2)) blasen.push({ x: KALK.x + (Math.random() - 0.5)*8, y: 392, r: 2 + Math.random()*2.5 });
    for (const b of blasen){ b.y -= dt*55; b.x += Math.sin(b.y/9)*0.3; }
    blasen = blasen.filter(b => b.y > KALK.spiegel + 3);
  }
}

/* Lage aller Teilchen einer Gruppe zum Zeitpunkt t */
function lage(g, t){
  const amp = (reduziert ? 0.4 : 1)*(1 + A.T*3.2);
  const wackel = (a, k = 1) => [Math.sin(t*a.f + a.ph)*amp*k, Math.cos(t*a.f*1.3 + a.ph)*amp*k];
  const out = [];
  if (g.art === 'kupfer'){
    const q1 = glatt(g.p/0.5), q2 = glatt((g.p - 0.5)/0.5);
    const [cu1, o1, cu2, o2, c] = g.atome;
    const cx = c.hx, cy = c.hy - 8*q1;
    const steig = -q2*(cy - (LUPE.y - LUPE.r) + 40);
    const alpha = q2 > 0.6 ? 1 - (q2 - 0.6)/0.4 : 1;
    for (const a of [cu1, cu2]){ const [jx, jy] = wackel(a); out.push({ el: 'Cu', x: a.hx + jx, y: a.hy + jy, a: 1 }); }
    const k = 1 - q1*0.6;
    const [cjx, cjy] = wackel(c, k);
    const ox1 = lerp(o1.hx, cx - 2*R + 1, q1), oy1 = lerp(o1.hy, cy, q1);
    const ox2 = lerp(o2.hx, cx + 2*R - 1, q1), oy2 = lerp(o2.hy, cy, q1);
    const [j1x, j1y] = wackel(o1, k), [j2x, j2y] = wackel(o2, k);
    out.push({ el: 'O', x: ox1 + j1x, y: oy1 + j1y + steig, a: alpha, gas: g.p > 0.5 });
    out.push({ el: 'O', x: ox2 + j2x, y: oy2 + j2y + steig, a: alpha, gas: g.p > 0.5 });
    out.push({ el: 'C', x: cx + cjx, y: cy + cjy + steig, a: alpha, gas: g.p > 0.5 });
  } else {
    const q = glatt(g.p);
    const [fe, s] = g.atome;
    const mitte = (fe.hx + s.hx)/2;
    // Magnet: nur freie Eisenteilchen werden angezogen
    const frei = g.p < 0.05;
    const mf = frei ? glatt(A.m) : 0;
    const zielY = LUPE.y - LUPE.r + 38 + g.reihe*27, zielX = LUPE.x + (fe.hx - LUPE.x)*0.6;
    const [fx, fy] = wackel(fe), [sx, sy] = wackel(s);
    out.push({ el: 'Fe', x: lerp(lerp(fe.hx, mitte - R + 1, q), zielX, mf) + fx, y: lerp(fe.hy, zielY, mf) + fy, a: 1 });
    out.push({ el: 'S', x: lerp(s.hx, mitte + R - 1, q) + sx, y: s.hy + sy, a: 1 });
  }
  return out;
}

/* ---------- Zeichnen ---------- */
function reagenzglasPfad(x, oben, unten, b){
  ctx.beginPath();
  ctx.moveTo(x - b/2, oben); ctx.lineTo(x - b/2, unten - b/2);
  ctx.arc(x, unten - b/2, b/2, Math.PI, 0, true);
  ctx.lineTo(x + b/2, oben);
}
function glasZeichnen(x, oben, unten, b){
  reagenzglasPfad(x, oben, unten, b);
  ctx.fillStyle = 'rgba(200,230,255,0.10)'; ctx.fill();
  ctx.strokeStyle = 'rgba(225,242,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - b/2 + 5, oben + 8); ctx.lineTo(x - b/2 + 5, unten - b/2); ctx.stroke();
}

function flamme(x, m){
  const fl = 1 + Math.sin(A.zeit*30)*0.04;
  ctx.fillStyle = 'rgba(106,111,240,0.45)';
  ctx.beginPath(); ctx.moveTo(x - 11, m); ctx.quadraticCurveTo(x - 13, m - 34*fl, x, m - 62*fl); ctx.quadraticCurveTo(x + 13, m - 34*fl, x + 11, m); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(95,208,255,0.9)';
  ctx.beginPath(); ctx.moveTo(x - 6, m); ctx.quadraticCurveTo(x - 6, m - 16, x, m - 26*fl); ctx.quadraticCurveTo(x + 6, m - 16, x + 6, m); ctx.closePath(); ctx.fill();
}

function stativ(){
  ctx.fillStyle = '#3a424d'; ctx.fillRect(40, BODEN - 8, 110, 8);
  const sg = ctx.createLinearGradient(92, 0, 99, 0);
  sg.addColorStop(0, '#8e98a3'); sg.addColorStop(0.5, '#e9edf1'); sg.addColorStop(1, '#7d8792');
  ctx.fillStyle = sg; ctx.fillRect(92, 60, 7, BODEN - 68);
  ctx.fillStyle = '#5b6470'; ctx.fillRect(88, 132, 16, 18);
  ctx.fillStyle = '#c9d0d8'; ctx.fillRect(104, 138, GLAS.x - GLAS.b/2 - 112, 6);
  ctx.fillStyle = '#2f343b'; ctx.fillRect(GLAS.x - GLAS.b/2 - 10, 130, 10, 22); ctx.fillRect(GLAS.x + GLAS.b/2, 130, 6, 22);
}

function gemisch(){
  const V = VERSUCHE[A.versuch];
  ctx.save();
  reagenzglasPfad(GLAS.x, GLAS.oben, GLAS.unten, GLAS.b); ctx.clip();
  const hoehe = GLAS.unten - GEMISCH_OBEN;
  const fy = GLAS.unten - A.front*hoehe;
  ctx.fillStyle = V.vorFarbe; ctx.fillRect(GLAS.x - 20, GEMISCH_OBEN, 40, hoehe);
  // Körnung
  for (let i = 0; i < 40; i++){
    const x = GLAS.x - 13 + (i*37 % 26), y = GEMISCH_OBEN + 3 + (i*53 % (hoehe - 4));
    ctx.fillStyle = A.versuch === 'eisen' ? (i % 2 ? '#e8cf3a' : '#7a7f86') : (i % 2 ? '#2b2b2b' : '#0c0c0c');
    ctx.fillRect(x, y, 2, 2);
  }
  if (A.front > 0){
    ctx.fillStyle = V.nachFarbe; ctx.fillRect(GLAS.x - 20, fy, 40, GLAS.unten - fy);
    if (!A.fertig){
      const g = ctx.createLinearGradient(0, fy - 10, 0, fy + 14);
      g.addColorStop(0, 'rgba(255,120,20,0)'); g.addColorStop(0.5, `rgba(255,${150 + Math.round(Math.sin(A.zeit*12)*40)},40,0.95)`); g.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = g; ctx.fillRect(GLAS.x - 20, fy - 10, 40, 24);
    }
  }
  if (!A.gezuendet && A.T > 0.15){  // Erwärmung von unten
    ctx.fillStyle = `rgba(255,80,20,${(A.T - 0.15)*0.45})`; ctx.fillRect(GLAS.x - 20, GLAS.unten - 16, 40, 16);
  }
  ctx.restore();
  // Leuchten nach außen
  if (A.gezuendet && !A.fertig){
    const gl = ctx.createRadialGradient(GLAS.x, fy, 2, GLAS.x, fy, 46);
    gl.addColorStop(0, 'rgba(255,150,40,0.45)'); gl.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(GLAS.x, fy, 46, 0, 7); ctx.fill();
  }
}

function kalkwasser(){
  const fertigAnteil = gruppen.filter(g => g.p >= 0.8).length/gruppen.length;
  ctx.save();
  reagenzglasPfad(KALK.x, KALK.oben, KALK.unten, KALK.b); ctx.clip();
  ctx.fillStyle = mischFarbe('#9fc9e8', '#eef0ee', fertigAnteil);
  ctx.globalAlpha = 0.35 + 0.55*fertigAnteil;
  ctx.fillRect(KALK.x - 20, KALK.spiegel, 40, KALK.unten - KALK.spiegel);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1;
  for (const b of blasen){ ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke(); }
  ctx.restore();
  glasZeichnen(KALK.x, KALK.oben, KALK.unten, KALK.b);
  // Gasableitungsrohr mit Stopfen
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(225,242,255,0.75)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(GLAS.x, GLAS.oben - 6); ctx.lineTo(GLAS.x, 72); ctx.lineTo(KALK.x, 72); ctx.lineTo(KALK.x, 390); ctx.stroke();
  ctx.strokeStyle = 'rgba(11,32,56,0.9)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#7a4a2a'; ctx.fillRect(GLAS.x - GLAS.b/2 - 2, GLAS.oben - 12, GLAS.b + 4, 18);
  // Reagenzglasständer
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(KALK.x - 34, 386, 68, BODEN - 386);
  ctx.fillStyle = '#a8713f'; ctx.fillRect(KALK.x - 34, 386, 68, 6);
}

function magnetZeichnen(x, y, s){
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 12; ctx.lineCap = 'butt';
  ctx.strokeStyle = '#d23b3b'; ctx.beginPath(); ctx.arc(0, 0, 18, Math.PI, Math.PI*1.5); ctx.lineTo(0, -18); ctx.stroke();
  ctx.strokeStyle = '#3b7bd2'; ctx.beginPath(); ctx.moveTo(0, -18); ctx.arc(0, 0, 18, Math.PI*1.5, 0); ctx.stroke();
  ctx.fillStyle = '#d23b3b'; ctx.fillRect(-24, 0, 12, 14);
  ctx.fillStyle = '#3b7bd2'; ctx.fillRect(12, 0, 12, 14);
  ctx.fillStyle = '#e6e9ee'; ctx.fillRect(-24, 14, 12, 6); ctx.fillRect(12, 14, 12, 6);
  ctx.restore();
}

function lupe(t){
  const V = VERSUCHE[A.versuch];
  ctx.save();
  ctx.beginPath(); ctx.arc(LUPE.x, LUPE.y, LUPE.r, 0, 7); ctx.clip();
  const g = ctx.createRadialGradient(LUPE.x, LUPE.y - 40, 20, LUPE.x, LUPE.y, LUPE.r);
  g.addColorStop(0, '#16385c'); g.addColorStop(1, '#0a1c31');
  ctx.fillStyle = g; ctx.fillRect(LUPE.x - LUPE.r, LUPE.y - LUPE.r, 2*LUPE.r, 2*LUPE.r);
  // Glühen der reagierenden Gruppen
  for (const gr of gruppen){
    if (gr.p > 0 && gr.p < 1){
      const st = Math.sin(gr.p*Math.PI);
      const hg = ctx.createRadialGradient(gr.gx, gr.gy, 4, gr.gx, gr.gy, 60);
      hg.addColorStop(0, `rgba(255,150,40,${0.45*st})`); hg.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(gr.gx, gr.gy, 60, 0, 7); ctx.fill();
    }
  }
  // Verbindungen (Eisensulfid) als heller Rahmen
  for (const gr of gruppen){
    const L = lage(gr, t);
    if (gr.art === 'eisen' && gr.p > 0.6){
      const [a, b] = L;
      ctx.strokeStyle = `rgba(255,255,255,${0.35*(gr.p - 0.6)/0.4})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse((a.x + b.x)/2, (a.y + b.y)/2, 2*R + 4, R + 4, Math.atan2(b.y - a.y, b.x - a.x), 0, 7); ctx.stroke();
    }
    for (const a of L) atom(a.x, a.y, a.el, a.a);
  }
  ctx.restore();
  // Rand der Lupe
  ctx.strokeStyle = '#c9d3de'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(LUPE.x, LUPE.y, LUPE.r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#6b7684'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(LUPE.x, LUPE.y, LUPE.r + 4, 0, 7); ctx.stroke();
  // Legende
  ctx.font = `600 13px ${SCHRIFT}`; ctx.textBaseline = 'middle';
  const teile = V.legende.map(el => ({ el, w: ctx.measureText(NAME[el]).width + 30 }));
  let x = LUPE.x - teile.reduce((s, p) => s + p.w, 0)/2 + 10;
  for (const p of teile){
    const g2 = ctx.createRadialGradient(x - 2, 411, 1, x, 413, 8);
    g2.addColorStop(0, FARBE[p.el][0]); g2.addColorStop(0.4, FARBE[p.el][1]); g2.addColorStop(1, FARBE[p.el][2]);
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, 413, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8eef5'; ctx.textAlign = 'left'; ctx.fillText(NAME[p.el], x + 12, 414);
    x += p.w;
  }
  if (A.versuch === 'eisen' && A.m > 0.02){
    ctx.globalAlpha = A.m; magnetZeichnen(LUPE.x, LUPE.y - LUPE.r - 6, 0.9); ctx.globalAlpha = 1;
  }
}

function anzeige(){
  // Temperatur mit Zündtemperatur
  ctx.font = `600 13px ${SCHRIFT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(8,20,35,0.85)';
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(14, 14, 200, 72, 6) : ctx.rect(14, 14, 200, 72); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText('Temperatur im Gemisch', 24, 28);
  ctx.fillStyle = '#26384d'; ctx.fillRect(24, 42, 180, 12);
  const tg = ctx.createLinearGradient(24, 0, 204, 0);
  tg.addColorStop(0, '#3f8fd8'); tg.addColorStop(0.6, '#f0a030'); tg.addColorStop(1, '#ff4a1a');
  ctx.fillStyle = tg; ctx.fillRect(24, 42, 180*A.T, 12);
  ctx.fillStyle = '#ffe45c'; ctx.fillRect(24 + 180*0.7 - 1, 38, 2, 20);
  if (A.beschriftung){ ctx.font = `600 11px ${SCHRIFT}`; ctx.fillStyle = '#ffe45c'; ctx.fillText('Zündtemperatur', 24 + 180*0.7 - 40, 75); }
  let status = null, farbe = '#fff';
  if (A.fertig){ status = 'Reaktion beendet'; farbe = '#7ddc9a'; }
  else if (A.gezuendet){ status = A.brenner ? 'Reaktion läuft, das Gemisch glüht' : 'Brenner aus: es glüht trotzdem weiter'; farbe = '#ffb15c'; }
  if (status) Szene.schild(ctx, 14, 94, status, farbe);
  // Wortgleichung auf dem Tisch
  const V = VERSUCHE[A.versuch];
  ctx.font = `700 18px ${SCHRIFT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  const rechts = A.fertig ? V.gleichungNach : A.gezuendet ? '…' : '?';
  ctx.fillText(`${V.gleichungVor}  →  ${rechts}`, W/2, BODEN + 21);
  if (A.fertig){ ctx.font = `600 14px ${SCHRIFT}`; ctx.fillStyle = '#ffb15c'; ctx.textAlign = 'right'; ctx.fillText('exotherm', W - 18, BODEN + 21); }
}

function beschriftung(){
  if (!A.beschriftung) return;
  const V = VERSUCHE[A.versuch];
  Szene.marke(ctx, GLAS.x - GLAS.b/2 + 2, 175, 150, 178, 'Reagenzglas', false, W);
  Szene.marke(ctx, GLAS.x - 8, 230, 150, 214, A.fertig ? V.produktText : V.gemischText, false, W);
  Szene.marke(ctx, GLAS.x - 25, 395, 150, 395, 'Teclubrenner', false, W);
  if (A.versuch === 'kupfer'){
    Szene.marke(ctx, 265, 72, 230, 44, 'Gasableitungsrohr', true, W);
    Szene.marke(ctx, KALK.x + 10, 345, 372, 345, A.fertig ? 'Kalkwasser (trüb)' : 'Kalkwasser', true, W);
  }
  // Markierung: hierhin schaut die Lupe
  ctx.strokeStyle = Szene.ORANGE; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(GLAS.x, 232, 9, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `600 13px ${SCHRIFT}`; ctx.fillStyle = '#e8eef5'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Blick in das Gemisch: die Teilchen von', LUPE.x, LUPE.y + LUPE.r + 18);
}

function zeichnen(){
  const t = A.zeit;
  Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
  stativ();
  if (A.versuch === 'kupfer') kalkwasser();
  Szene.teclu(ctx, { x: GLAS.x, mundY: MUND, bodenY: BODEN, luft: A.brenner ? 0.8 : 0, hitze: 0, schlauchBisX: 280 });
  if (A.brenner) flamme(GLAS.x, MUND);
  gemisch();
  glasZeichnen(GLAS.x, GLAS.oben, GLAS.unten, GLAS.b);
  if (A.versuch === 'eisen' && A.m > 0.02){ ctx.globalAlpha = A.m; magnetZeichnen(GLAS.x + 52, 232, 0.8); ctx.globalAlpha = 1; }
  lupe(t);
  anzeige();
  beschriftung();
}

/* ---------- Untertitel ---------- */
let letzterText = '';
function text(){
  const k = A.versuch === 'kupfer';
  let s;
  if (A.fertig){
    s = k ? 'Fertig: Im Reagenzglas ist rotbraunes Kupfer entstanden, das Kalkwasser ist trüb. Es sind dieselben Teilchen wie vorher, sie sind nur neu verbunden: Die Sauerstoffteilchen sitzen jetzt am Kohlenstoff.'
          : (A.magnet ? 'Der Magnet zieht nichts mehr heraus. Eisen- und Schwefelteilchen sind fest verbunden: Eisensulfid ist ein neuer Stoff mit neuen Eigenschaften.'
                      : 'Fertig: Ein grauschwarzer, spröder Stoff ist entstanden, das Eisensulfid. Halte den Magneten daneben und prüfe, ob sich das Eisen noch herausziehen lässt.');
  } else if (A.gezuendet){
    if (!A.brenner) s = 'Der Brenner ist aus, und das Gemisch glüht trotzdem weiter. Die Reaktion setzt selbst Energie frei: Sie ist exotherm.';
    else s = k ? 'Das Gemisch glüht auf! Die Sauerstoffteilchen lösen sich vom Kupfer und verbinden sich mit dem Kohlenstoff. Es entsteht Kohlenstoffdioxid, das als Gas ins Kalkwasser perlt.'
               : 'Das Gemisch glüht auf! Eisen- und Schwefelteilchen verbinden sich fest miteinander. Es entsteht ein neuer Stoff, das Eisensulfid.';
  } else if (A.brenner){
    s = 'Der Brenner erhitzt das Gemisch. Die Teilchen schwingen immer stärker, aber es entsteht noch kein neuer Stoff. Die Reaktion braucht erst genug Energie zum Starten, bis zur Zündtemperatur.';
  } else if (A.T > 0.02){
    s = 'Der Brenner ist aus, bevor die Reaktion gestartet ist. Das Gemisch kühlt ab, und es ist nichts passiert. Ohne genug Energie zum Starten läuft keine Reaktion an.';
  } else if (A.magnet && !k){
    s = 'Der Magnet zieht die Eisenteilchen aus dem Gemisch heraus. In einem Gemisch behalten die Stoffe ihre Eigenschaften.';
  } else {
    s = k ? 'Im Reagenzglas liegt ein Gemisch aus schwarzem Kupferoxid und Holzkohle. In der Lupe siehst du: Im Kupferoxid sind Kupfer- und Sauerstoffteilchen verbunden, daneben liegen Kohlenstoffteilchen. Schalte den Brenner an.'
          : 'Im Reagenzglas liegt ein Gemisch aus grauem Eisenpulver und gelbem Schwefel. Die Eisen- und Schwefelteilchen liegen nebeneinander, sind aber nicht verbunden. Probiere den Magneten aus oder schalte den Brenner an.';
  }
  if (s !== letzterText){ $('untertitel').textContent = s; letzterText = s; }
}

/* ---------- Knöpfe ---------- */
function knoepfe(){
  $('brenner').textContent = A.brenner ? 'Brenner ausschalten' : 'Brenner anschalten';
  document.querySelectorAll('[data-versuch]').forEach(b => {
    const an = b.dataset.versuch === A.versuch;
    b.classList.toggle('on', an); b.setAttribute('aria-pressed', an);
  });
  $('magnet').hidden = A.versuch !== 'eisen';
  $('magnet').setAttribute('aria-pressed', A.magnet);
  $('magnet').classList.toggle('on', A.magnet);
  $('pause').setAttribute('aria-pressed', A.pause); $('pause').classList.toggle('on', A.pause);
  $('beschriftung').setAttribute('aria-pressed', A.beschriftung); $('beschriftung').classList.toggle('on', A.beschriftung);
  document.querySelectorAll('[data-tempo]').forEach(b => b.classList.toggle('on', +b.dataset.tempo === A.tempo));
  cv.setAttribute('aria-label', A.versuch === 'kupfer'
    ? 'Reagenzglas mit Kupferoxid und Holzkohle über einem Teclubrenner, Gasableitungsrohr in Kalkwasser, daneben eine Lupe mit den Teilchen'
    : 'Reagenzglas mit Eisen und Schwefel über einem Teclubrenner, daneben eine Lupe mit den Teilchen');
}
$('brenner').addEventListener('click', () => { A.brenner = !A.brenner; knoepfe(); text(); });
$('neu').addEventListener('click', neu);
$('magnet').addEventListener('click', () => { A.magnet = !A.magnet; knoepfe(); text(); });
$('pause').addEventListener('click', () => { A.pause = !A.pause; knoepfe(); });
$('beschriftung').addEventListener('click', () => { A.beschriftung = !A.beschriftung; knoepfe(); });
document.querySelectorAll('[data-tempo]').forEach(b => b.addEventListener('click', () => { A.tempo = +b.dataset.tempo; knoepfe(); }));
document.querySelectorAll('[data-versuch]').forEach(b => b.addEventListener('click', () => { A.versuch = b.dataset.versuch; neu(); }));
document.querySelectorAll('[data-springen]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.springen === 'zuenden'){ neu(); A.T = 0.62; A.brenner = true; }
  else { A.gezuendet = true; A.front = 1; A.T = 0.8; for (const g of gruppen) g.p = 1; A.fertig = true; blasen = []; }
  knoepfe(); text();
}));

let vorher = performance.now();
function loop(jetzt){
  const dt = Math.min(0.05, (jetzt - vorher)/1000); vorher = jetzt;
  if (!A.pause) schritt(dt*A.tempo);
  text(); zeichnen();
  requestAnimationFrame(loop);
}
neu();
requestAnimationFrame(loop);
}
