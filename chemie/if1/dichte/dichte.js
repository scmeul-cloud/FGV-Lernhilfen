/* Dichte: drei Stationen in einer Szene (760 × 460)
   1 Waage: zwei Würfel wiegen, Volumen und Dichte berechnen, optional Teilchenblick
   2 Messzylinder: Volumen eines unregelmäßigen Körpers über die Wasserverdrängung
   3 Becken: Schwimmen, Schweben, Sinken in Wasser, Öl oder Salzwasser */
{
const $ = id => document.getElementById(id);
const cv = $('szene'), ctx = cv.getContext('2d');
const W = 760, H = 460, BODEN = 420;
const SCHRIFT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
const ORANGE = Szene.ORANGE;

/* ---------- Stoffe ---------- */
const STOFFE = {
  fichte: {name: 'Fichtenholz', rho: 0.5,  f: ['#eccb93', '#c89a5c'], art: 'holz'},
  eiche:  {name: 'Eichenholz',  rho: 0.7,  f: ['#c99863', '#8f6234'], art: 'holz'},
  wachs:  {name: 'Kerzenwachs', rho: 0.9,  f: ['#f7f1db', '#d8cda2'], art: 'wachs'},
  eis:    {name: 'Eis',         rho: 0.92, f: ['#eaf7ff', '#9fcdee'], art: 'eis'},
  schwebe:{name: 'Schwebekörper', rho: 1.0, f: ['#b7e3c2', '#4f9e6a'], art: 'kunststoff'},
  alu:    {name: 'Aluminium',   rho: 2.7,  f: ['#eef1f4', '#959fab'], art: 'metall', last: 0},
  zink:   {name: 'Zink',        rho: 7.1,  f: ['#d3dade', '#7d8a93'], art: 'metall', last: 1},
  eisen:  {name: 'Eisen',       rho: 7.9,  f: ['#a8aeb5', '#50575f'], art: 'metall', last: 1},
  kupfer: {name: 'Kupfer',      rho: 8.96, f: ['#f4ae82', '#b0582a'], art: 'metall', last: 1},
  blei:   {name: 'Blei',        rho: 11.3, f: ['#9aa2ae', '#454c58'], art: 'metall', last: 2},
  gold:   {name: 'Gold',        rho: 19.3, f: ['#ffe383', '#c0951a'], art: 'metall', last: 2}
};
const FLUESSIG = {
  wasser: {name: 'Wasser', rho: 1.0, farbe: 'rgba(96,170,235,0.42)', rand: 'rgba(170,215,255,0.9)'},
  oel:    {name: 'Sonnenblumenöl', rho: 0.92, farbe: 'rgba(236,196,52,0.55)', rand: 'rgba(255,230,140,0.95)'},
  salz:   {name: 'Salzwasser (gesättigt)', rho: 1.2, farbe: 'rgba(150,190,215,0.5)', rand: 'rgba(215,235,250,0.95)'}
};
const GEGENSTAENDE = {
  alu:   {name: 'Metallklotz', stoff: 'alu',   m: 21.6, V: 8,  form: 'klotz'},
  eisen: {name: 'Schraube',    stoff: 'eisen', m: 39.5, V: 5,  form: 'schraube'},
  stein: {name: 'Kieselstein', stoff: null,    m: 26.5, V: 10, form: 'stein', rhoName: 'Kieselstein (Quarz)'},
  blei:  {name: 'Bleigewicht', stoff: 'blei',  m: 45.2, V: 4,  form: 'tropfen'},
  frage: {name: 'Unbekanntes Metall', stoff: 'zink', m: 56.8, V: 8, form: 'klotz2'}
};

/* ---------- Hilfen ---------- */
const zahl = (n, st = 2) => n.toLocaleString('de-DE', {maximumFractionDigits: st, minimumFractionDigits: 0});
const zahlFix = (n, st) => n.toLocaleString('de-DE', {maximumFractionDigits: st, minimumFractionDigits: st});
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = p => p < 0.5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2)/2;
function txt(s, x, y, groesse = 14, farbe = '#fff', ausr = 'left', gew = 600){
  ctx.font = `${gew} ${groesse}px ${SCHRIFT}`; ctx.fillStyle = farbe; ctx.textAlign = ausr; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function rund(x, y, w, h, r){ ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function tafel(x, y, w, h){
  ctx.fillStyle = 'rgba(8,20,35,0.88)'; rund(x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(240,136,62,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function mischen(a, b, t){ // zwei #rrggbb-Farben mischen
  const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v)*t)).join(',')})`;
}

/* ---------- Zustand ---------- */
const S = {
  station: 'waage', rechnung: true, teilchen: false,
  seiten: [
    {stoff: 'fichte', a: 1, fall: 1, anzeige: 0.5},
    {stoff: 'kupfer', a: 1, fall: 1, anzeige: 8.96}
  ],
  geg: 'alu', p: 0, ziel: 0, pegel: 30,
  fl: 'wasser', koerper: [], zieh: null
};

/* =====================================================================
   Station 1: Waage
   ===================================================================== */
const CM = 30; // Pixel pro Zentimeter in Station 1

function waage(cx, plattY, wert, breit = 230){
  const b = breit/2;
  // Füße und Gehäuse
  ctx.fillStyle = '#11151a'; ctx.fillRect(cx - b + 12, BODEN - 6, 18, 6); ctx.fillRect(cx + b - 30, BODEN - 6, 18, 6);
  const g = ctx.createLinearGradient(0, plattY + 10, 0, BODEN - 6);
  g.addColorStop(0, '#4a525d'); g.addColorStop(1, '#22272e');
  ctx.fillStyle = g; rund(cx - b, plattY + 10, breit, BODEN - 6 - plattY - 10, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(cx - b + 8, plattY + 14, breit - 16, 2);
  // Stiel und Wägeplatte
  ctx.fillStyle = '#7d8792'; ctx.fillRect(cx - 10, plattY + 4, 20, 8);
  const pg = ctx.createLinearGradient(0, plattY - 4, 0, plattY + 5);
  pg.addColorStop(0, '#f1f4f7'); pg.addColorStop(1, '#8f99a4');
  ctx.fillStyle = pg; rund(cx - b + 18, plattY - 4, breit - 36, 9, 3); ctx.fill();
  // Anzeige
  const dw = Math.min(130, breit - 60), dy = plattY + (breit > 200 ? 40 : 22), dh = BODEN - 16 - dy;
  ctx.fillStyle = '#0c1410'; rund(cx - dw/2 - 4, dy - 3, dw + 8, dh + 6, 5); ctx.fill();
  ctx.fillStyle = '#b9dcb3'; rund(cx - dw/2, dy, dw, dh, 3); ctx.fill();
  ctx.font = `700 ${Math.min(22, dh - 6)}px ui-monospace,"Cascadia Mono",Consolas,monospace`;
  ctx.fillStyle = '#1b2b1a'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(zahlFix(wert, 2) + ' g', cx + dw/2 - 8, dy + dh/2 + 1);
  // Taster
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(cx - b + 22, dy + dh/2, 6, 0, 7); ctx.fill();
}

/* Würfel in Schrägbild. (x, unten) = linke untere Ecke der Vorderseite, s = Kante in px */
function wuerfel(x, unten, s, stoff, alpha = 1){
  const st = STOFFE[stoff], d = s*0.4, o = unten - s;
  ctx.save(); ctx.globalAlpha = alpha;
  // Seite rechts
  ctx.fillStyle = mischen(st.f[1], '#000000', 0.25);
  ctx.beginPath(); ctx.moveTo(x + s, o); ctx.lineTo(x + s + d, o - d*0.7); ctx.lineTo(x + s + d, unten - d*0.7); ctx.lineTo(x + s, unten); ctx.closePath(); ctx.fill();
  // Deckfläche
  ctx.fillStyle = mischen(st.f[0], '#ffffff', 0.25);
  ctx.beginPath(); ctx.moveTo(x, o); ctx.lineTo(x + d, o - d*0.7); ctx.lineTo(x + s + d, o - d*0.7); ctx.lineTo(x + s, o); ctx.closePath(); ctx.fill();
  // Vorderseite
  const g = ctx.createLinearGradient(x, o, x + s, unten);
  g.addColorStop(0, st.f[0]); g.addColorStop(1, st.f[1]);
  ctx.fillStyle = g; ctx.fillRect(x, o, s, s);
  ctx.save(); ctx.beginPath(); ctx.rect(x, o, s, s); ctx.clip();
  if (st.art === 'holz'){ // Maserung
    ctx.strokeStyle = 'rgba(110,62,20,0.35)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 7; i++){
      const yy = o + (i + 0.5)*s/7;
      ctx.beginPath(); ctx.moveTo(x, yy);
      ctx.bezierCurveTo(x + s*0.3, yy + s*0.05*Math.sin(i*1.7), x + s*0.6, yy - s*0.06, x + s, yy + s*0.03*Math.cos(i));
      ctx.stroke();
    }
  } else if (st.art === 'metall'){ // Glanzstreifen
    const gl = ctx.createLinearGradient(x, o, x + s, unten);
    gl.addColorStop(0.25, 'rgba(255,255,255,0)'); gl.addColorStop(0.4, 'rgba(255,255,255,0.45)'); gl.addColorStop(0.55, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(x, o, s, s);
  } else if (st.art === 'eis'){
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + s*0.12, o + s*0.1, s*0.1, s*0.55);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + s*0.5, o + s*0.3); ctx.lineTo(x + s*0.7, o + s*0.55); ctx.lineTo(x + s*0.62, o + s*0.8); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, o + 0.5, s - 1, s - 1);
  ctx.restore();
  return {x, o, s, d};
}

function masseVon(seite){ return STOFFE[seite.stoff].rho * seite.a**3; }

function station1(dt, t){
  Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
  const PLATT = 330;
  S.seiten.forEach((sd, i) => {
    const cx = i ? 565 : 195;
    // Fallanimation und Anzeige
    if (sd.fall < 1) sd.fall = Math.min(1, sd.fall + dt*2.4);
    const m = masseVon(sd);
    const ziel = sd.fall >= 1 ? m : 0;
    sd.anzeige += (ziel - sd.anzeige)*Math.min(1, dt*7);
    if (Math.abs(sd.anzeige - ziel) < 0.004) sd.anzeige = ziel;
    waage(cx, PLATT, sd.anzeige);
    const s = sd.a*CM, fallY = -(1 - ease(sd.fall))*260;
    const k = wuerfel(cx - s/2 - s*0.2, PLATT - 4 + fallY, s, sd.stoff);
    // Kantenmaße
    if (S.beschr && sd.fall >= 1){
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1;
      const u = PLATT + 10;
      ctx.beginPath(); ctx.moveTo(k.x, u); ctx.lineTo(k.x + s, u); ctx.moveTo(k.x, u - 4); ctx.lineTo(k.x, u + 4); ctx.moveTo(k.x + s, u - 4); ctx.lineTo(k.x + s, u + 4);
      ctx.moveTo(k.x - 10, k.o); ctx.lineTo(k.x - 10, k.o + s); ctx.moveTo(k.x - 14, k.o); ctx.lineTo(k.x - 6, k.o); ctx.moveTo(k.x - 14, k.o + s); ctx.lineTo(k.x - 6, k.o + s);
      ctx.stroke();
      ctx.fillStyle = 'rgba(8,20,35,0.9)'; rund(k.x + s/2 - 22, u + 4, 44, 18, 4); ctx.fill();
      txt(sd.a + ' cm', k.x + s/2, u + 17, 12, '#fff', 'center');
      ctx.save(); ctx.translate(k.x - 16, k.o + s/2); ctx.rotate(-Math.PI/2); txt(sd.a + ' cm', 0, 0, 12, '#fff', 'center'); ctx.restore();
    }
    const fertig = sd.fall >= 1 && sd.anzeige === m;
    if (S.teilchen) teilchenLupe(cx, 100, 82, sd, k, t);
    else rechenTafel(cx, sd, fertig);
  });
  // Vergleichshinweis
  const [A, B] = S.seiten;
  if (A.a === B.a && A.stoff !== B.stoff && A.fall >= 1 && B.fall >= 1 && !S.teilchen){
    Szene.schild(ctx, W/2 - 88, 280, 'gleiches Volumen,', '#ffd8a8');
    Szene.schild(ctx, W/2 - 88, 304, 'verschiedene Masse', '#ffd8a8');
  }
}

function rechenTafel(cx, sd, fertig){
  const st = STOFFE[sd.stoff], x = cx - 170, y = 16, w = 340, h = 150;
  tafel(x, y, w, h);
  txt(st.name, x + 14, y + 26, 18, ORANGE, 'left', 700);
  const m = masseVon(sd), V = sd.a**3;
  const zeilen = [
    ['Masse', 'm = ' + (fertig ? zahl(m) + ' g' : '…')],
    ['Volumen', 'V = ' + `${sd.a} cm · ${sd.a} cm · ${sd.a} cm = ${V} cm³`],
    ['Dichte', 'ρ = m : V = ' + (fertig ? (S.rechnung ? `${zahl(m)} g : ${V} cm³` : '?') : '…')]
  ];
  zeilen.forEach(([l, r], i) => {
    txt(l, x + 14, y + 56 + i*26, 14, '#9fb4c8', 'left', 600);
    txt(r, x + 86, y + 56 + i*26, 14, '#fff', 'left', 600);
  });
  if (fertig && S.rechnung){
    ctx.fillStyle = 'rgba(255,228,92,0.16)'; rund(x + 80, y + 118, 230, 26, 5); ctx.fill();
    txt('ρ = ' + zahl(st.rho) + ' g/cm³', x + 90, y + 137, 18, '#ffe45c', 'left', 700);
  }
}

/* Lupe mit stark vereinfachtem Teilchenbild */
function teilchenLupe(cx, cy, r, sd, k, t){
  const st = STOFFE[sd.stoff];
  // Verbindungslinien zum Würfel
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]);
  const zx = k.x + k.s/2, zy = k.o + k.s/2;
  ctx.beginPath(); ctx.moveTo(cx - r*0.7, cy + r*0.7); ctx.lineTo(zx - 3, zy); ctx.moveTo(cx + r*0.7, cy + r*0.7); ctx.lineTo(zx + 3, zy); ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = '#071423'; ctx.fill(); ctx.clip();
  const zit = (i, a) => Math.sin(t*9 + i*1.3)*a; // leichtes Schwingen
  if (st.art === 'holz'){
    // Holzzellen: Zellwände, innen Luft
    const cw = st.rho > 0.6 ? 22 : 28, wand = st.rho > 0.6 ? 7 : 4.5;
    for (let yy = cy - r; yy < cy + r; yy += cw*0.8) for (let xx = cx - r; xx < cx + r; xx += cw){
      ctx.fillStyle = st.f[1]; rund(xx, yy, cw - 1, cw*0.8 - 1, 5); ctx.fill();
      ctx.fillStyle = '#0b1a2b'; rund(xx + wand/2, yy + wand/2, cw - 1 - wand, cw*0.8 - 1 - wand, 4); ctx.fill();
    }
    ctx.restore(); lupenRand(cx, cy, r);
    lupenText(cx, cy + r + 18, 'Holzzellen mit viel Luft dazwischen');
    return;
  }
  if (st.art === 'eis'){ // Wabengitter mit Lücken
    const a = 15;
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++){
      const bx = cx + i*a*1.5, by = cy + j*a*1.732 + (i & 1 ? a*0.866 : 0);
      for (let e = 0; e < 6; e += 2){
        const w = e*Math.PI/3;
        Szene.kugel(ctx, bx + a*Math.cos(w) + zit(i + j + e, 0.6), by + a*Math.sin(w), 6.2);
      }
    }
    ctx.restore(); lupenRand(cx, cy, r);
    lupenText(cx, cy + r + 18, 'Wasserteilchen im Gitter mit großen Lücken');
    return;
  }
  if (st.art === 'wachs' || st.art === 'kunststoff'){ // lockere Kettenstücke
    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++){
      const bx = cx - r + ((i*37) % (2*r)), by = cy - r + ((i*53) % (2*r)), w = (i*0.9) % 3;
      ctx.strokeStyle = st.f[1]; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(bx, by);
      for (let q = 1; q < 5; q++) ctx.lineTo(bx + q*10*Math.cos(w + Math.sin(q)*0.5), by + q*10*Math.sin(w + Math.sin(q)*0.5) + zit(i + q, 0.5));
      ctx.stroke();
    }
    ctx.restore(); lupenRand(cx, cy, r);
    lupenText(cx, cy + r + 18, 'leichte Teilchen, nicht so dicht gepackt');
    return;
  }
  // Metalle: dichte Kugelpackung, Größe ähnlich, Farbe nach Metall
  const rr = 9.5, dx = rr*2, dy = rr*1.732;
  let n = 0;
  for (let yy = cy - r - rr, z = 0; yy < cy + r + rr; yy += dy, z++) for (let xx = cx - r - rr + (z & 1 ? rr : 0); xx < cx + r + rr; xx += dx){
    const x2 = xx + zit(n, 0.7), y2 = yy + zit(n + 3, 0.7); n++;
    const g = ctx.createRadialGradient(x2 - rr*0.35, y2 - rr*0.4, rr*0.1, x2, y2, rr);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, st.f[0]); g.addColorStop(1, st.f[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x2, y2, rr - 0.6, 0, 7); ctx.fill();
  }
  ctx.restore(); lupenRand(cx, cy, r);
  lupenText(cx, cy + r + 18, ['dicht gepackte, leichte Metallteilchen', 'dicht gepackte, schwere Metallteilchen', 'dicht gepackte, sehr schwere Metallteilchen'][st.last]);
}
function lupenRand(cx, cy, r){
  ctx.strokeStyle = '#d7dee6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#5d6772'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.stroke();
}
function lupenText(x, y, s){
  ctx.font = `600 13px ${SCHRIFT}`;
  const w = ctx.measureText(s).width + 14;
  ctx.fillStyle = 'rgba(8,20,35,0.9)'; rund(x - w/2, y - 15, w, 22, 5); ctx.fill();
  txt(s, x, y + 0.5, 13, '#fff', 'center');
}

/* =====================================================================
   Station 2: Messzylinder
   ===================================================================== */
const MZ = {cx: 330, l: 298, r: 362, oben: 66, null: 382, proMl: 6}; // 0 ml bei y=382, 50 ml bei y=82
const WAAGE2 = {cx: 140, platt: 352};
const ml2y = ml => MZ.null - ml*MZ.proMl;

function gegenstandGroesse(g){ const k = Math.cbrt(g.V/8); return {w: Math.round(44*k), h: Math.round(36*k)}; }

function gegenstandZeichnen(g, x, y){ // (x, y) = Mitte
  const {w, h} = gegenstandGroesse(g);
  const f = g.stoff ? STOFFE[g.stoff].f : ['#c9c2b4', '#7b7466'];
  const gr = ctx.createLinearGradient(x - w/2, y - h/2, x + w/2, y + h/2);
  gr.addColorStop(0, f[0]); gr.addColorStop(1, f[1]);
  ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
  ctx.beginPath();
  if (g.form === 'stein'){
    ctx.moveTo(x - w/2, y + h*0.1);
    ctx.bezierCurveTo(x - w/2, y - h*0.5, x - w*0.1, y - h*0.55, x + w*0.2, y - h*0.45);
    ctx.bezierCurveTo(x + w*0.55, y - h*0.35, x + w*0.55, y + h*0.35, x + w*0.2, y + h*0.48);
    ctx.bezierCurveTo(x - w*0.15, y + h*0.6, x - w*0.5, y + h*0.45, x - w/2, y + h*0.1);
  } else if (g.form === 'schraube'){
    ctx.rect(x - w*0.45, y - h/2, w*0.9, h*0.28);         // Kopf
    ctx.rect(x - w*0.17, y - h*0.22, w*0.34, h*0.72);     // Schaft
  } else if (g.form === 'tropfen'){
    ctx.moveTo(x, y - h/2);
    ctx.bezierCurveTo(x + w*0.25, y - h*0.2, x + w*0.5, y + h*0.05, x + w*0.42, y + h*0.3);
    ctx.bezierCurveTo(x + w*0.3, y + h*0.55, x - w*0.3, y + h*0.55, x - w*0.42, y + h*0.3);
    ctx.bezierCurveTo(x - w*0.5, y + h*0.05, x - w*0.25, y - h*0.2, x, y - h/2);
  } else if (g.form === 'klotz2'){
    ctx.moveTo(x - w/2, y - h*0.3); ctx.lineTo(x - w*0.15, y - h/2); ctx.lineTo(x + w/2, y - h*0.4);
    ctx.lineTo(x + w*0.42, y + h/2); ctx.lineTo(x - w*0.45, y + h*0.45); ctx.closePath();
  } else {
    ctx.moveTo(x - w/2, y - h*0.4); ctx.lineTo(x + w*0.35, y - h/2); ctx.lineTo(x + w/2, y + h*0.3);
    ctx.lineTo(x + w*0.05, y + h/2); ctx.lineTo(x - w*0.48, y + h*0.42); ctx.closePath();
  }
  ctx.fill(); ctx.stroke();
  if (g.form === 'schraube'){
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath();
    for (let yy = y - h*0.12; yy < y + h*0.48; yy += 4){ ctx.moveTo(x - w*0.17, yy); ctx.lineTo(x + w*0.17, yy + 2); }
    ctx.stroke();
  }
  return {w, h};
}

/* Bahn: p = 0 auf der Waage, p = 1 im Messzylinder */
function bahn(p, g){
  const {h} = gegenstandGroesse(g);
  const start = {x: WAAGE2.cx, y: WAAGE2.platt - 4 - h/2}, oben = 16 + h/2, ende = {x: MZ.cx, y: MZ.null - 4 - h/2};
  if (p < 0.25){ const q = ease(p/0.25); return {x: start.x, y: start.y + (oben - start.y)*q}; }
  if (p < 0.55){ const q = ease((p - 0.25)/0.3); return {x: start.x + (ende.x - start.x)*q, y: oben}; }
  const q = ease((p - 0.55)/0.45); return {x: ende.x, y: oben + (ende.y - oben)*q};
}

function station2(dt){
  Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
  const g = GEGENSTAENDE[S.geg];
  const vor = S.p;
  S.p += klemme(S.ziel - S.p, -dt*0.45, dt*0.45);
  const pos = bahn(S.p, g), {h} = gegenstandGroesse(g);
  // Wasserstand: eingetauchter Anteil des Gegenstands
  const flY = ml2y(S.pegel);
  const anteil = S.p > 0.55 ? klemme((pos.y + h/2 - flY)/h, 0, 1) : 0;
  S.pegel = 30 + g.V*anteil;
  const amBoden = S.p >= 1;

  // Waage
  const aufWaage = S.p === 0;
  waage(WAAGE2.cx, WAAGE2.platt, aufWaage ? g.m : 0, 190);

  // Stativ-Faden
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(pos.x, 0); ctx.lineTo(pos.x, pos.y - h/2 + 2); ctx.stroke();

  // Messzylinder: Rückwand, Wasser, Gegenstand, Vorderglas
  const {l, r, oben} = MZ;
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(l, oben, r - l, MZ.null + 8 - oben);
  const wy = ml2y(S.pegel);
  ctx.fillStyle = 'rgba(96,170,235,0.45)'; ctx.fillRect(l + 2, wy, r - l - 4, MZ.null - wy);
  gegenstandZeichnen(g, pos.x, pos.y);
  if (anteil > 0){ ctx.fillStyle = 'rgba(96,170,235,0.28)'; ctx.fillRect(l + 2, Math.max(wy, pos.y - h/2), r - l - 4, pos.y + h/2 - Math.max(wy, pos.y - h/2)); }
  // Meniskus
  ctx.strokeStyle = 'rgba(200,230,255,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(l + 2, wy - 4); ctx.quadraticCurveTo((l + r)/2, wy + 3, r - 2, wy - 4); ctx.stroke();
  // Glas
  const gl = ctx.createLinearGradient(l, 0, r, 0);
  gl.addColorStop(0, 'rgba(255,255,255,0.28)'); gl.addColorStop(0.15, 'rgba(255,255,255,0.05)'); gl.addColorStop(0.85, 'rgba(255,255,255,0.03)'); gl.addColorStop(1, 'rgba(255,255,255,0.22)');
  ctx.fillStyle = gl; ctx.fillRect(l, oben, r - l, MZ.null + 8 - oben);
  ctx.strokeStyle = 'rgba(220,235,250,0.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(l - 4, oben - 4); ctx.quadraticCurveTo(l, oben - 2, l, oben + 6); ctx.lineTo(l, MZ.null + 8); ctx.lineTo(r, MZ.null + 8); ctx.lineTo(r, oben + 6); ctx.stroke();
  // Fuß
  ctx.fillStyle = 'rgba(200,220,240,0.35)';
  ctx.beginPath(); ctx.moveTo(MZ.cx - 70, BODEN); ctx.lineTo(MZ.cx - 52, MZ.null + 10); ctx.lineTo(MZ.cx + 52, MZ.null + 10); ctx.lineTo(MZ.cx + 70, BODEN); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,250,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
  // Skala
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let ml = 0; ml <= 50; ml++){
    const y = ml2y(ml) + 0.5, len = ml % 10 === 0 ? 22 : ml % 5 === 0 ? 15 : 9;
    ctx.moveTo(l + 3, y); ctx.lineTo(l + 3 + len, y);
  }
  ctx.stroke();
  for (let ml = 10; ml <= 50; ml += 10) txt(String(ml), l - 8, ml2y(ml) + 5, 13, '#fff', 'right');
  txt('ml', l - 8, ml2y(50) - 14, 12, '#9fb4c8', 'right');

  // Ablesemarken
  const lv = ml2y(30);
  if (S.beschr){
    ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ffe45c'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(l - 30, lv); ctx.lineTo(r + 28, lv); ctx.stroke(); ctx.setLineDash([]);
    txt('vorher: 30 ml', r + 34, lv + 5, 13, '#ffe45c', 'left');
    if (amBoden){
      const ln = ml2y(30 + g.V);
      ctx.setLineDash([5, 4]); ctx.strokeStyle = ORANGE;
      ctx.beginPath(); ctx.moveTo(l - 30, ln); ctx.lineTo(r + 28, ln); ctx.stroke(); ctx.setLineDash([]);
      txt('nachher: ' + (30 + g.V) + ' ml', r + 34, ln + 5, 13, ORANGE, 'left');
      // Klammer links
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(l - 34, ln); ctx.lineTo(l - 40, ln); ctx.lineTo(l - 40, lv); ctx.lineTo(l - 34, lv); ctx.stroke();
      txt(g.V + ' ml', l - 46, (ln + lv)/2 + 5, 14, '#fff', 'right', 700);
    }
  }
  if (S.beschr && aufWaage) Szene.marke(ctx, WAAGE2.cx - 6, pos.y, WAAGE2.cx - 50, 250, g.name, false, W);

  // Rechentafel
  const x = 520, y = 24, w = 226;
  tafel(x, y, w, 372);
  txt(g.name, x + 12, y + 26, 17, ORANGE, 'left', 700);
  const zeilen = [
    ['1  Masse wiegen', 'm = ' + zahl(g.m, 1) + ' g', true],
    ['2  Wasserstand vorher', '30 ml', true],
    ['3  Wasserstand nachher', amBoden ? (30 + g.V) + ' ml' : '…', true],
    ['4  Volumen', amBoden ? `V = ${30 + g.V} ml − 30 ml = ${g.V} ml` : '…', true],
    ['', amBoden ? `V = ${g.V} cm³` : '', amBoden],
    ['5  Dichte', amBoden ? (S.rechnung ? `ρ = ${zahl(g.m, 1)} g : ${g.V} cm³` : 'ρ = ?') : '…', true]
  ];
  let yy = y + 52;
  for (const [a, b, zeig] of zeilen){
    if (!zeig) continue;
    if (a){ txt(a, x + 12, yy, 12.5, '#9fb4c8', 'left', 600); yy += 17; }
    txt(b, x + 26, yy, 14, '#fff', 'left', 600); yy += 23;
  }
  if (amBoden && S.rechnung){
    const rho = g.m/g.V;
    ctx.fillStyle = 'rgba(255,228,92,0.16)'; rund(x + 18, yy - 6, w - 36, 28, 5); ctx.fill();
    txt('ρ = ' + zahl(rho, 2) + ' g/cm³', x + 28, yy + 14, 18, '#ffe45c', 'left', 700);
    yy += 44;
    txt('Stoff laut Tabelle:', x + 12, yy, 12.5, '#9fb4c8'); yy += 19;
    txt(g.stoff ? STOFFE[g.stoff].name : g.rhoName, x + 26, yy, 15, '#fff', 'left', 700);
  }
  txt('1 ml = 1 cm³', x + w - 12, y + 360, 12, '#9fb4c8', 'right');
  if (vor !== S.p) knoepfe2();
}

/* =====================================================================
   Station 3: Becken
   ===================================================================== */
const BK = {l: 24, r: 500, oben: 96, boden: 404, spiegel: 160};
const KANTE = 46, G = 900;
const SLOTS = [52, 144, 236, 328, 420];

function koerperDazu(stoff){
  const belegt = new Set(S.koerper.map(k => k.slot));
  let slot = SLOTS.findIndex((_, i) => !belegt.has(i));
  if (slot < 0){ slot = S.koerper.shift().slot; }
  S.koerper.push({stoff, slot, x: SLOTS[slot] - KANTE/2, y: 20, v: 0, ruhe: 0});
  text();
}

function physik(dt){
  const f = FLUESSIG[S.fl];
  const n = 4, h = dt/n;
  for (const k of S.koerper){
    if (k === S.zieh) { k.v = 0; k.ruhe = 0; continue; }
    const rk = STOFFE[k.stoff].rho;
    for (let i = 0; i < n; i++){
      const anteil = klemme((k.y + KANTE - BK.spiegel)/KANTE, 0, 1);
      const a = G*(1 - f.rho*anteil/rk);
      k.v += a*h;
      k.v *= Math.exp(-h*(0.2 + 5.5*anteil));
      k.y += k.v*h;
      if (k.y + KANTE > BK.boden){ k.y = BK.boden - KANTE; if (k.v > 0) k.v = 0; }
    }
    k.ruhe = Math.abs(k.v) < 4 && k.y > BK.spiegel - KANTE ? k.ruhe + dt : 0;
  }
}

function verhalten(k){
  const rk = STOFFE[k.stoff].rho, rf = FLUESSIG[S.fl].rho;
  return Math.abs(rk - rf) < 1e-6 ? 'schwebt' : rk < rf ? 'schwimmt' : 'sinkt';
}

function station3(dt){
  physik(dt);
  Szene.hintergrund(ctx, 0, 0, W, H, BODEN);
  const f = FLUESSIG[S.fl];
  // Becken: Rückwand
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(BK.l, BK.oben, BK.r - BK.l, BK.boden - BK.oben);
  // Körper (hinter der Flüssigkeitsfarbe, damit eingetauchte Teile getönt wirken)
  for (const k of S.koerper) wuerfel(k.x, k.y + KANTE, KANTE, k.stoff);
  ctx.fillStyle = f.farbe; ctx.fillRect(BK.l + 3, BK.spiegel, BK.r - BK.l - 6, BK.boden - BK.spiegel);
  // Oberfläche
  ctx.strokeStyle = f.rand; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(BK.l + 3, BK.spiegel); ctx.lineTo(BK.r - 3, BK.spiegel); ctx.stroke();
  // Teile oberhalb der Flüssigkeit nochmal ungetönt
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, BK.spiegel - 1); ctx.clip();
  for (const k of S.koerper) wuerfel(k.x, k.y + KANTE, KANTE, k.stoff);
  ctx.restore();
  // Glas
  ctx.strokeStyle = 'rgba(220,235,250,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(BK.l, BK.oben); ctx.lineTo(BK.l, BK.boden + 4); ctx.lineTo(BK.r, BK.boden + 4); ctx.lineTo(BK.r, BK.oben); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(BK.l + 4, BK.oben, 10, BK.boden - BK.oben);
  ctx.fillStyle = '#3a424d'; ctx.fillRect(BK.l - 6, BK.boden + 4, BK.r - BK.l + 12, BODEN - BK.boden - 4);
  // Beschriftung der Körper
  for (const k of S.koerper){
    const st = STOFFE[k.stoff], cx = k.x + KANTE/2 + KANTE*0.2;
    const zeile1 = st.name, zeile2 = 'ρ = ' + zahl(st.rho) + ' g/cm³';
    const vh = k.ruhe > 0.4 && S.beschr ? verhalten(k) : '';
    const zeilen = vh ? 3 : 2, bh = 8 + zeilen*14;
    const ly = k.y - 10 - bh;
    ctx.font = `600 11.5px ${SCHRIFT}`;
    const w = Math.max(ctx.measureText(zeile1).width, ctx.measureText(zeile2).width) + 12;
    ctx.fillStyle = 'rgba(8,20,35,0.85)'; rund(cx - w/2, ly, w, bh, 4); ctx.fill();
    txt(zeile1, cx, ly + 15, 11.5, '#fff', 'center');
    txt(zeile2, cx, ly + 29, 11.5, '#ffe45c', 'center');
    if (vh) txt(vh, cx, ly + 44, 12.5, {schwimmt: '#7ddc9a', schwebt: '#ffe45c', sinkt: '#ff9a8a'}[vh], 'center', 700);
  }
  if (!S.koerper.length){
    txt('Wähle unten einen Würfel aus.', (BK.l + BK.r)/2, 60, 16, '#cfe0f0', 'center');
    txt('Du kannst die Würfel auch mit der Maus oder dem Finger verschieben.', (BK.l + BK.r)/2, 82, 13, '#9fb4c8', 'center', 400);
  }
  // Seitentafel
  const x = 516, y = 24, w = 230;
  tafel(x, y, w, 236);
  txt('Flüssigkeit', x + 12, y + 24, 12.5, '#9fb4c8');
  txt(f.name, x + 12, y + 44, 16, ORANGE, 'left', 700);
  txt('ρ = ' + zahl(f.rho) + ' g/cm³', x + 12, y + 66, 16, '#ffe45c', 'left', 700);
  const regeln = [
    ['schwimmt', '#7ddc9a', 'ρ(Körper) kleiner'],
    ['schwebt', '#ffe45c', 'ρ(Körper) gleich'],
    ['sinkt', '#ff9a8a', 'ρ(Körper) größer']
  ];
  regeln.forEach(([w2, fa, b], i) => {
    const yy = y + 104 + i*44;
    txt(b, x + 12, yy, 13, '#fff');
    txt('als ρ(Flüssigkeit):', x + 12, yy + 16, 13, '#fff', 'left', 400);
    txt(w2, x + w - 12, yy + 8, 15, fa, 'right', 700);
  });
}

/* =====================================================================
   Untertitel, Bedienung, Schleife
   ===================================================================== */
function text(){
  let s = '';
  if (S.station === 'waage'){
    const [A, B] = S.seiten, a = STOFFE[A.stoff], b = STOFFE[B.stoff];
    if (S.teilchen) s = 'Die Lupe zeigt ein vereinfachtes Teilchenbild. Wie schwer die Teilchen sind und wie dicht sie gepackt sind, bestimmt die Dichte eines Stoffes.';
    else if (A.a === B.a && A.stoff !== B.stoff) s = `Beide Würfel haben das gleiche Volumen von ${A.a**3} cm³. Der Würfel aus ${a.rho < b.rho ? a.name : b.name} ist aber leichter: Er hat die geringere Dichte.`;
    else if (A.stoff === B.stoff && A.a !== B.a) s = `Zwei Würfel aus ${a.name}: Der größere hat mehr Masse und mehr Volumen. Die Dichte ist aber bei beiden gleich. Sie ist eine Stoffeigenschaft.`;
    else s = 'Die Dichte gibt an, welche Masse ein Kubikzentimeter eines Stoffes hat: ρ = m : V.';
  } else if (S.station === 'zylinder'){
    const g = GEGENSTAENDE[S.geg];
    s = S.p >= 1 ? `Der Wasserstand ist um ${g.V} ml gestiegen. Der Gegenstand hat also ein Volumen von ${g.V} cm³.`
      : S.p > 0 ? 'Der Gegenstand verdrängt beim Eintauchen Wasser. Der Wasserstand steigt.'
      : 'Unregelmäßige Körper kann man nicht ausmessen. Ihr Volumen bestimmt man im Messzylinder.';
  } else {
    s = S.koerper.length ? `Körper mit geringerer Dichte als ${FLUESSIG[S.fl].name} schwimmen, Körper mit gleicher Dichte schweben, Körper mit größerer Dichte sinken.`
      : 'Ob ein Körper schwimmt, schwebt oder sinkt, hängt von seiner Dichte und der Dichte der Flüssigkeit ab.';
  }
  $('untertitel').textContent = s;
}

function knoepfe2(){
  const b = $('eintauchen');
  b.textContent = S.ziel === 1 ? 'Zurück auf die Waage' : 'In den Messzylinder';
  b.classList.toggle('on', S.ziel === 1);
  text();
}

function ui(){
  document.querySelectorAll('[data-station]').forEach(b => {
    const an = b.dataset.station === S.station;
    b.classList.toggle('on', an); b.setAttribute('aria-pressed', an);
  });
  document.querySelectorAll('[data-nur]').forEach(g => g.hidden = g.dataset.nur !== S.station);
  document.querySelectorAll('[data-nur-knopf]').forEach(g => g.hidden = g.dataset.nurKnopf !== S.station);
  for (const [id, an] of [['rechnung', S.rechnung], ['beschriftung', S.beschr], ['teilchenblick', S.teilchen]]){
    $(id).classList.toggle('on', an); $(id).setAttribute('aria-pressed', an);
  }
  document.querySelectorAll('[data-fl]').forEach(b => { const an = b.dataset.fl === S.fl; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  knoepfe2();
  text();
}
S.beschr = true;

document.querySelectorAll('[data-station]').forEach(b => b.addEventListener('click', () => { S.station = b.dataset.station; ui(); }));
['links', 'rechts'].forEach((seite, i) => {
  $(seite + '-stoff').addEventListener('change', e => { S.seiten[i].stoff = e.target.value; S.seiten[i].fall = 0; text(); });
  $(seite + '-kante').addEventListener('change', e => { S.seiten[i].a = +e.target.value; S.seiten[i].fall = 0; text(); });
});
$('teilchenblick').addEventListener('click', () => { S.teilchen = !S.teilchen; ui(); });
$('rechnung').addEventListener('click', () => { S.rechnung = !S.rechnung; ui(); });
$('beschriftung').addEventListener('click', () => { S.beschr = !S.beschr; ui(); });
$('gegenstand').addEventListener('change', e => { S.geg = e.target.value; S.p = 0; S.ziel = 0; S.pegel = 30; knoepfe2(); });
$('eintauchen').addEventListener('click', () => { S.ziel = S.ziel === 1 ? 0 : 1; knoepfe2(); });
document.querySelectorAll('[data-fl]').forEach(b => b.addEventListener('click', () => {
  S.fl = b.dataset.fl; S.koerper.forEach(k => { k.ruhe = 0; k.y = 20; k.v = 0; k.x = SLOTS[k.slot] - KANTE/2; }); ui();
}));
document.querySelectorAll('[data-koerper]').forEach(b => b.addEventListener('click', () => koerperDazu(b.dataset.koerper)));
$('leeren').addEventListener('click', () => { S.koerper = []; text(); });

/* Ziehen im Becken */
function punkt(e){ const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left - sk.ox)/sk.s, y: (e.clientY - r.top - sk.oy)/sk.s}; }
let griff = {dx: 0, dy: 0};
cv.addEventListener('pointerdown', e => {
  if (S.station !== 'becken') return;
  const p = punkt(e);
  for (let i = S.koerper.length - 1; i >= 0; i--){
    const k = S.koerper[i];
    if (p.x >= k.x - 4 && p.x <= k.x + KANTE*1.4 + 4 && p.y >= k.y - KANTE*0.3 && p.y <= k.y + KANTE + 4){
      S.zieh = k; griff = {dx: p.x - k.x, dy: p.y - k.y};
      cv.setPointerCapture(e.pointerId); e.preventDefault(); return;
    }
  }
});
cv.addEventListener('pointermove', e => {
  if (!S.zieh) { if (S.station === 'becken'){ const p = punkt(e); cv.style.cursor = S.koerper.some(k => p.x >= k.x && p.x <= k.x + KANTE*1.4 && p.y >= k.y - KANTE*0.3 && p.y <= k.y + KANTE) ? 'grab' : ''; } return; }
  const p = punkt(e);
  S.zieh.x = klemme(p.x - griff.dx, BK.l + 6, BK.r - KANTE*1.4 - 6);
  S.zieh.y = klemme(p.y - griff.dy, 10, BK.boden - KANTE);
});
const loslassen = () => { S.zieh = null; };
cv.addEventListener('pointerup', loslassen); cv.addEventListener('pointercancel', loslassen);

/* Größe */
const sk = {s: 1, ox: 0, oy: 0};
let dpr = 1;
function groesse(){
  dpr = Math.min(2, devicePixelRatio || 1);
  const r = cv.getBoundingClientRect();
  cv.width = Math.round(r.width*dpr); cv.height = Math.round(r.height*dpr);
  sk.s = Math.min(r.width/W, r.height/H); sk.ox = (r.width - W*sk.s)/2; sk.oy = (r.height - H*sk.s)/2;
}
new ResizeObserver(groesse).observe(cv);

let letzte = performance.now();
function bild(jetzt){
  const dt = Math.min(0.05, (jetzt - letzte)/1000); letzte = jetzt;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b1d31'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(dpr*sk.s, 0, 0, dpr*sk.s, dpr*sk.ox, dpr*sk.oy);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const t = jetzt/1000;
  if (S.station === 'waage') station1(dt, t);
  else if (S.station === 'zylinder') station2(dt);
  else station3(dt);
  if (S.station !== 'becken') physik(dt); // Becken läuft im Hintergrund weiter
  ctx.restore();
  requestAnimationFrame(bild);
}
groesse(); ui();
requestAnimationFrame(bild);
window.__dichte = { zustand: () => S, koerperDazu, physik };
}
