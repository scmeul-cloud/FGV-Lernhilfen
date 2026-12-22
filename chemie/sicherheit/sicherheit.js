/* Sicher experimentieren: Fehlersuchbild, Chemieraum erkunden, Gefahrenpiktogramme zuordnen.
   Alle Bilder sind SVG und werden hier erzeugt. Bedienung mit Finger, Maus und Tastatur. */
{
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';

/* ================= Gemeinsame Zeichenhelfer ================= */
function hintergrund(w, h){
  let raster = '';
  for (let x = 40; x < w; x += 40) raster += `M${x} 0V${h}`;
  for (let y = 40; y < h; y += 40) raster += `M0 ${y}H${w}`;
  return `<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173b5e"/><stop offset="1" stop-color="#0b2038"/></linearGradient>
    <radialGradient id="flb" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#d8f0ff"/><stop offset=".35" stop-color="#7fb6ff"/><stop offset="1" stop-color="#5a5cff" stop-opacity=".15"/></radialGradient>
    <linearGradient id="messing" x1="0" x2="1"><stop offset="0" stop-color="#8e6a2a"/><stop offset=".5" stop-color="#f1d48a"/><stop offset="1" stop-color="#7a5a20"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#hg)"/><path d="${raster}" stroke="rgba(255,255,255,.045)" stroke-width="1"/>`;
}
/* kleiner Teclubrenner mit rauschender Flamme, steht bei y auf dem Tisch */
function brenner(x, y, flamme = true){
  return `<g>
    <rect x="${x-30}" y="${y-5}" width="60" height="5" fill="#c9c4b8"/>
    <path d="M${x-22} ${y-5}q2-10 12-10h20q10 0 12 10z" fill="#2b3038"/>
    <rect x="${x-4}" y="${y-58}" width="8" height="44" fill="url(#messing)"/>
    <rect x="${x-9}" y="${y-22}" width="18" height="6" rx="2" fill="#b89a52"/>
    <circle cx="${x-17}" cy="${y-9}" r="3.5" fill="#d9302c"/>
    <path d="M${x+14} ${y-8}q30 6 40-16" stroke="#f08a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${flamme ? `<g class="flackern" style="transform-origin:${x}px ${y-58}px"><path d="M${x-7} ${y-58}q-3-26 7-44q10 18 7 44z" fill="url(#flb)" opacity=".9"/>
    <path d="M${x-4} ${y-58}q0-12 4-20q4 8 4 20z" fill="#e8f7ff"/></g>` : ''}
  </g>`;
}
function person(o){
  const {x, haut = '#f1c7a5', shirt = '#4f7fbf', haar = 'kurz', haarFarbe = '#4a3222', brille = false, kopfX = 0, kopfY = 0, extra = ''} = o;
  const hx = x + kopfX, hy = 192 + kopfY;
  let haarSvg = '';
  if (haar === 'kurz') haarSvg = `<path d="M${hx-29} ${hy-2}q-2-34 29-34q31 0 29 34q-6-16-29-18q-21 2-29 18z" fill="${haarFarbe}"/>`;
  if (haar === 'zopf') haarSvg = `<path d="M${hx-29} ${hy}q-3-36 29-36q32 0 29 36q-8-18-29-20q-22 2-29 20z" fill="${haarFarbe}"/><circle cx="${hx+4}" cy="${hy-36}" r="11" fill="${haarFarbe}"/>`;
  if (haar === 'offen') haarSvg = `<path d="M${hx-31} ${hy+4}q-4-40 31-40q36 0 32 40l4 70q-8 6-14-2l-6-52q-10-16-16-20q-14 4-25 26l-2 50q-6 6-10 0z" fill="${haarFarbe}"/>
      <path d="M${hx+28} ${hy+10}c6 20 14 36 24 50" stroke="${haarFarbe}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M${hx+22} ${hy+16}c4 22 10 36 22 52" stroke="${haarFarbe}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const brilleSvg = brille ? `<path d="M${hx-30} ${hy-4}h60" stroke="#1d2a3a" stroke-width="4"/><rect x="${hx-25}" y="${hy-13}" width="50" height="20" rx="8" fill="rgba(170,220,255,.5)" stroke="#d6efff" stroke-width="2.5"/>` : '';
  return `<g>
    <rect x="${x-50}" y="236" width="100" height="120" rx="30" fill="${shirt}"/>
    <rect x="${hx-9}" y="${hy+22}" width="18" height="22" fill="${haut}"/>
    <circle cx="${hx}" cy="${hy}" r="30" fill="${haut}"/>
    <circle cx="${hx-10}" cy="${hy-2}" r="3" fill="#1f2a24"/><circle cx="${hx+10}" cy="${hy-2}" r="3" fill="#1f2a24"/>
    <path d="M${hx-7} ${hy+13}q7 5 14 0" stroke="#7a3b2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${haarSvg}${brilleSvg}${extra}
  </g>`;
}
function arm(x1, y1, x2, y2, shirt, haut = '#f1c7a5'){
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${shirt}" stroke-width="18" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="9" fill="${haut}"/>`;
}

/* ================= 1. Fehlersuchbild ================= */
const FEHLER = [
  {id:'haare', x:178, y:258, r:42, titel:'Offene lange Haare',
   regel:'Lange Haare werden zusammengebunden, bevor der Gasbrenner brennt. Offene Haare fangen in der Flamme sehr schnell Feuer.'},
  {id:'brille', x:330, y:192, r:36, titel:'Keine Schutzbrille',
   regel:'Bei jedem Versuch tragen alle am Tisch eine Schutzbrille, vom Aufbau bis zum Aufräumen. Spritzer können die Augen dauerhaft schädigen.'},
  {id:'reagenzglas', x:410, y:226, r:36, titel:'Reagenzglas zeigt auf den Nachbarn',
   regel:'Beim Erhitzen zeigt die Öffnung des Reagenzglases nie auf dich selbst oder auf andere Personen, sondern zur Wand. Siedende Flüssigkeit kann herausspritzen.'},
  {id:'essen', x:560, y:212, r:36, titel:'Essen im Chemieraum',
   regel:'Im Chemieraum wird nicht gegessen und nicht getrunken. Reste von Chemikalien an den Händen oder auf dem Tisch können so in den Mund gelangen.'},
  {id:'flasche', x:640, y:298, r:32, titel:'Chemikalie in einer Getränkeflasche',
   regel:'Chemikalien gehören nie in Getränkeflaschen oder Lebensmittelgefäße. Jedes Gefäß muss beschriftet sein, damit niemand die Flüssigkeit verwechselt.'},
  {id:'allein', x:740, y:262, r:48, titel:'Brenner brennt unbeaufsichtigt',
   regel:'Ein brennender Gasbrenner wird nie allein gelassen. Wer den Platz verlässt, schaltet den Brenner vorher aus.'},
  {id:'tasche', x:470, y:486, r:46, titel:'Schultasche im Gang',
   regel:'Taschen und Jacken bleiben außerhalb des Arbeitsbereichs. Im Gang wird man darüber stolpern, gerade wenn man etwas Heißes trägt oder schnell hinaus muss.'},
  {id:'riechen', x:880, y:262, r:40, titel:'Direkt an einem Stoff riechen',
   regel:'An Stoffen riecht man nie direkt über der Öffnung. Man fächelt sich den Geruch vorsichtig mit der Hand zu.'}
];
function fehlerbild(){
  const b = [];
  b.push(hintergrund(960, 540));
  // Regal mit Flaschen an der Wand
  b.push(`<rect x="60" y="112" width="300" height="8" fill="#5b4a36"/><rect x="600" y="112" width="300" height="8" fill="#5b4a36"/>`);
  for (const [x, f] of [[80,'#a9d6ff'],[120,'#f3d36b'],[160,'#c6f0c2'],[205,'#ffffff'],[250,'#f5b8a8'],[300,'#a9d6ff'],[625,'#f3d36b'],[670,'#c6f0c2'],[715,'#ffffff'],[760,'#a9d6ff'],[810,'#f5b8a8'],[855,'#c6f0c2']]){
    b.push(`<rect x="${x}" y="74" width="26" height="38" rx="5" fill="${f}" opacity=".75"/><rect x="${x+7}" y="64" width="12" height="12" fill="#3a2a1a"/><rect x="${x+4}" y="86" width="18" height="12" fill="#fff" opacity=".9"/>`);
  }
  // Fenster in der Mitte
  b.push(`<rect x="400" y="50" width="160" height="110" fill="#2d5f8f" stroke="#c8d6e4" stroke-width="5"/><path d="M480 50v110M400 105h160" stroke="#c8d6e4" stroke-width="4"/>`);

  // Personen (stehen hinter dem Tisch)
  // A: offene lange Haare, beugt sich über die Flamme, trägt Schutzbrille
  b.push(person({x:110, shirt:'#7b5ea8', haar:'offen', haarFarbe:'#8a5a2b', brille:true, kopfX:26, kopfY:14, haut:'#f3cfb0',
    extra:`<path d="M156 196c12 14 22 36 26 72M160 210c10 14 18 30 20 52M150 222c8 12 14 26 16 40" stroke="#8a5a2b" stroke-width="7" fill="none" stroke-linecap="round"/>`}));
  b.push(arm(140, 270, 168, 322, '#7b5ea8', '#f3cfb0'));
  // B: keine Schutzbrille, Reagenzglas zeigt auf C
  b.push(person({x:310, shirt:'#3f8a6a', haar:'kurz', haarFarbe:'#2a1d14', kopfX:20, haut:'#d9a27c'}));
  // C: isst ein Brötchen
  b.push(person({x:540, shirt:'#c0573f', haar:'kurz', haarFarbe:'#d2a24c', brille:true, haut:'#f1c7a5',
    extra:`<ellipse cx="568" cy="214" rx="20" ry="13" fill="#d99b4a"/><path d="M549 213h38" stroke="#7fbf5a" stroke-width="5"/><path d="M550 208q18-12 36 0" fill="#e8b26a"/>`}));
  b.push(arm(570, 262, 566, 226, '#c0573f'));
  // E: Zopf, Schutzbrille, riecht direkt am Kolben
  b.push(`<g transform="rotate(14 870 330)">${person({x:870, shirt:'#2f6db0', haar:'zopf', haarFarbe:'#1d1410', brille:true, kopfY:34, haut:'#b8825c'})}</g>`);

  // Labortisch
  b.push(`<rect x="10" y="330" width="940" height="16" fill="#4b545f"/><rect x="10" y="346" width="940" height="94" fill="#2a3038"/>`);
  for (let x = 30; x < 940; x += 186) b.push(`<rect x="${x}" y="356" width="170" height="74" rx="4" fill="none" stroke="#3d4550" stroke-width="2"/><rect x="${x+76}" y="388" width="18" height="5" rx="2" fill="#8a929c"/>`);
  b.push(`<rect x="0" y="440" width="960" height="100" fill="#1b2027"/><path d="M0 440h960" stroke="#3a424d" stroke-width="3"/>`);
  // Gashähne an der Tischrückseite
  for (const x of [230, 400, 790]) b.push(`<rect x="${x-4}" y="314" width="8" height="16" fill="#aab3bd"/><rect x="${x-3}" y="304" width="6" height="12" fill="#f2b51d"/>`);

  // A: Brenner, die Haarsträhnen hängen in Richtung Flamme
  b.push(brenner(182, 330));
  // B: Brenner, Reagenzglas mit Klammer, Öffnung zeigt nach rechts auf C
  b.push(brenner(352, 330));
  b.push(arm(336, 262, 372, 262, '#3f8a6a', '#d9a27c'));
  b.push(`<g transform="rotate(-24 352 262)"><rect x="345" y="252" width="80" height="16" rx="8" fill="rgba(220,240,255,.35)" stroke="#e6f3ff" stroke-width="2"/>
    <path d="M353 252h28v16h-28a8 8 0 0 1 0-16z" fill="#9fd0ff" opacity=".8"/><circle cx="360" cy="258" r="2.5" fill="#fff"/><circle cx="370" cy="263" r="2" fill="#fff"/>
    <rect x="384" y="249" width="10" height="22" rx="2" fill="#b9874a"/></g>`);
  b.push(`<path d="M420 214l14-6M422 222l16 0M418 206l10-10" stroke="#9fd0ff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
  // C: Getränkeflasche ohne Etikett mit blauer Flüssigkeit
  b.push(`<path d="M630 330v-44q0-10 5-16v-10h10v10q5 6 5 16v44z" fill="rgba(220,240,255,.35)" stroke="#e6f3ff" stroke-width="2"/><path d="M632 330v-30h16v30z" fill="#3f7fe0" opacity=".85"/><rect x="634" y="254" width="12" height="7" fill="#e04a3a"/>`);
  // D: leerer Platz, Brenner brennt
  b.push(brenner(740, 330));
  b.push(`<rect x="770" y="300" width="40" height="30" fill="#fdfcf7" opacity=".9" transform="rotate(-6 790 315)"/><path d="M776 308h26M776 316h22" stroke="#8a99aa" stroke-width="2" transform="rotate(-6 790 315)"/>`);
  // E: Erlenmeyerkolben mit Dampf
  b.push(`<path d="M890 330l-18-34v-14h12v14l18 34z" fill="rgba(220,240,255,.35)" stroke="#e6f3ff" stroke-width="2"/><path d="M878 316l-8 14h34l-8-14z" fill="#c6f07a" opacity=".85"/>
    <path class="dampf" d="M878 278q-6-8 0-14t0-14M886 278q6-8 0-14t0-14" stroke="#d9f6a0" stroke-width="2.5" fill="none" opacity=".75"/>`);
  // Tasche im Gang
  b.push(`<path d="M430 470h80l8 50h-96z" fill="#3c6f8f" stroke="#1d3a4c" stroke-width="2"/><path d="M450 470q20-30 40 0" stroke="#1d3a4c" stroke-width="6" fill="none"/><rect x="455" y="488" width="30" height="14" rx="3" fill="#ffe45c"/>`);
  return b.join('');
}

const fb = {gefunden: new Set(), daneben: 0};
function fehlerbildStart(){
  const svg = $('fb-svg');
  svg.innerHTML = fehlerbild() + '<g id="fb-marken"></g>';
  fb.gefunden.clear(); fb.daneben = 0;
  fehlerListe();
  meldenFB('Finde 8 Fehler.', 'Tippe im Bild auf alles, was im Chemieraum gefährlich ist.', '');
}
function fehlerListe(){
  $('fb-zaehler').textContent = `${fb.gefunden.size} von ${FEHLER.length} gefunden`;
  $('fb-liste').innerHTML = FEHLER.filter(f => fb.gefunden.has(f.id)).map(f => `<li><strong>${f.titel}.</strong> ${f.regel}</li>`).join('');
  $('fb-loesung').innerHTML = FEHLER.map(f => `<li><strong>${f.titel}.</strong> ${f.regel}</li>`).join('');
}
function meldenFB(t, text, art){
  const m = $('fb-meldung'); m.className = 'meldung ' + (art || '');
  m.innerHTML = ''; const s = document.createElement('strong'); s.textContent = t; m.append(s, document.createTextNode(text));
}
function svgPunkt(svg, e){
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function markieren(f, nr){
  const g = document.createElementNS(NS, 'g');
  g.innerHTML = `<circle cx="${f.x}" cy="${f.y}" r="${f.r}" fill="none" stroke="#ff5b4a" stroke-width="5" class="kringel"/>
    <circle cx="${f.x + f.r*0.75}" cy="${f.y - f.r*0.75}" r="14" fill="#ff5b4a"/><text x="${f.x + f.r*0.75}" y="${f.y - f.r*0.75 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${nr}</text>`;
  $('fb-marken').appendChild(g);
}
function fehlerTreffen(f){
  if (fb.gefunden.has(f.id)) { meldenFB(f.titel, ' Diesen Fehler hast du schon gefunden.', ''); return; }
  fb.gefunden.add(f.id);
  markieren(f, fb.gefunden.size);
  fehlerListe();
  if (fb.gefunden.size === FEHLER.length){
    meldenFB('Alle 8 Fehler gefunden!', fb.daneben === 0 ? ' Ohne einen einzigen Fehlklick. Du kennst die Laborregeln.' : ` Du hast ${fb.daneben}-mal daneben getippt. Lies dir die Regeln unten noch einmal durch.`, 'ok');
  } else meldenFB(f.titel + '.', ' ' + f.regel, 'ok');
}
$('fb-svg').addEventListener('click', e => {
  const p = svgPunkt($('fb-svg'), e);
  const f = FEHLER.find(f => Math.hypot(p.x - f.x, p.y - f.y) < f.r + 6);
  if (f) fehlerTreffen(f);
  else { fb.daneben++; meldenFB('Hier ist alles in Ordnung.', ' Suche weiter.', ''); }
});
$('fb-neu').addEventListener('click', fehlerbildStart);
$('fb-tipp').addEventListener('click', () => {
  const f = FEHLER.find(f => !fb.gefunden.has(f.id));
  if (!f) return;
  const g = document.createElementNS(NS, 'circle');
  g.setAttribute('cx', f.x); g.setAttribute('cy', f.y); g.setAttribute('r', f.r + 30);
  g.setAttribute('class', 'tipp'); $('fb-marken').appendChild(g);
  setTimeout(() => g.remove(), 1800);
  meldenFB('Tipp', ' Schau dir den gelb markierten Bereich genauer an.', '');
});

/* ================= 2. Der Chemieraum ================= */
const RAUM = [
  {id:'notaus', x:600, y:98, titel:'Not-Aus-Schalter', farbe:'#ffd400',
   text:'Der rote Pilzknopf auf gelbem Grund schaltet im Notfall sofort Gas und Strom an allen Schülertischen ab. Er wird nur im Notfall gedrückt. Danach muss die Lehrkraft die Anlage wieder freigeben.'},
  {id:'augendusche', x:70, y:206, titel:'Augendusche', farbe:'#1e8a4c',
   text:'Gelangt ein Stoff ins Auge, spült man das Auge sofort mindestens zehn Minuten lang mit der Augendusche. Das Auge dabei mit den Fingern weit offen halten, auch wenn es weh tut. Danach muss ein Arzt das Auge untersuchen.'},
  {id:'notdusche', x:740, y:540, titel:'Notdusche (Körperdusche)', farbe:'#1e8a4c',
   text:'Mit der Notdusche löscht man brennende Kleidung und spült große Mengen Chemikalien vom Körper. Man stellt sich darunter und zieht am Griff.'},
  {id:'loescher', x:912, y:462, titel:'Feuerlöscher', farbe:'#d62d20',
   text:'Mit dem Feuerlöscher bekämpft man größere Brände. Er wird in der Regel von der Lehrkraft bedient. Im Chemieraum hängen meist Kohlenstoffdioxid-Löscher, die keine Rückstände hinterlassen.'},
  {id:'decke', x:912, y:372, titel:'Löschdecke', farbe:'#d62d20',
   text:'Mit der Löschdecke erstickt man kleine Brände auf dem Tisch, zum Beispiel eine brennende Flüssigkeit in einer Schale. Die Decke schneidet dem Feuer den Sauerstoff ab.'},
  {id:'erstehilfe', x:70, y:470, titel:'Erste-Hilfe-Kasten', farbe:'#1e8a4c',
   text:'Im Verbandskasten liegen Pflaster, Verbände und Kühlkompressen. Jede Verletzung, auch eine kleine, wird sofort der Lehrkraft gemeldet und ins Verbandbuch eingetragen.'},
  {id:'ausgang', x:872, y:560, titel:'Notausgang und Fluchtweg', farbe:'#1e8a4c',
   text:'Der grüne Pfeil zeigt den Fluchtweg. Fluchtwege und Gänge müssen immer frei bleiben, deshalb stehen Taschen nie im Gang. Bei Alarm verlässt die Klasse ruhig den Raum.'},
  {id:'abzug', x:878, y:118, titel:'Abzug', farbe:'#5a6b7d',
   text:'Im Abzug arbeitet man mit Stoffen, die giftige oder übelriechende Gase bilden. Ein Lüfter saugt die Gase nach draußen ab. Die Frontscheibe schützt zusätzlich vor Spritzern.'},
  {id:'entsorgung', x:878, y:236, titel:'Entsorgungsbehälter', farbe:'#5a6b7d',
   text:'Reste von Chemikalien kommen nicht in den Ausguss, sondern in die beschrifteten Sammelbehälter. Welcher Behälter der richtige ist, sagt die Lehrkraft.'},
  {id:'gashahn', x:270, y:206, titel:'Gas- und Stromanschluss am Tisch', farbe:'#f2b51d',
   text:'An jedem Schülertisch gibt es einen Gashahn für den Gasbrenner und Steckdosen. Die Gashähne bleiben geschlossen, solange kein Brenner angezündet wird.'}
];
function symbol(r){
  const x = r.x, y = r.y, s = 22;
  const kasten = (farbe, inhalt) => `<rect x="${x-s}" y="${y-s}" width="${2*s}" height="${2*s}" rx="6" fill="${farbe}" stroke="#fff" stroke-width="2.5"/>${inhalt}`;
  switch (r.id){
    case 'notaus': return `<rect x="${x-s}" y="${y-s}" width="${2*s}" height="${2*s}" rx="6" fill="#ffd400" stroke="#1f2a24" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="13" fill="#d62d20" stroke="#7a0d0d" stroke-width="2"/>`;
    case 'augendusche': return kasten('#1e8a4c', `<path d="M${x-14} ${y+4}q14-14 28 0q-14 14-28 0z" fill="#fff"/><circle cx="${x}" cy="${y+4}" r="5" fill="#1e8a4c"/><path d="M${x-8} ${y-16}v6M${x} ${y-18}v6M${x+8} ${y-16}v6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
    case 'notdusche': return kasten('#1e8a4c', `<path d="M${x-12} ${y-12}h24l-4 6h-16z" fill="#fff"/><path d="M${x-8} ${y-2}v8M${x} ${y}v10M${x+8} ${y-2}v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
    case 'loescher': return kasten('#d62d20', `<rect x="${x-7}" y="${y-10}" width="14" height="26" rx="5" fill="#fff"/><path d="M${x-3} ${y-10}v-6h12" stroke="#fff" stroke-width="3" fill="none"/>`);
    case 'decke': return kasten('#d62d20', `<rect x="${x-13}" y="${y-13}" width="26" height="26" rx="3" fill="none" stroke="#fff" stroke-width="3"/><path d="M${x-7} ${y+8}q-2-10 7-16q2 6 5 8q2-4 1-8q6 6 1 16z" fill="#fff"/>`);
    case 'erstehilfe': return kasten('#1e8a4c', `<path d="M${x-5} ${y-14}h10v9h9v10h-9v9h-10v-9h-9v-10h9z" fill="#fff"/>`);
    case 'ausgang': return kasten('#1e8a4c', `<path d="M${x-14} ${y}h18M${x-2} ${y-9}l9 9l-9 9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="${x+9}" y="${y-14}" width="7" height="28" fill="#fff"/>`);
    case 'abzug': return kasten('#5a6b7d', `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="#fff" stroke-width="3"/><path d="M${x} ${y}l0-10M${x} ${y}l9 5M${x} ${y}l-9 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
    case 'entsorgung': return kasten('#5a6b7d', `<path d="M${x-12} ${y-6}h10v20h-10zM${x+2} ${y-10}h11v24h-11z" fill="#fff"/><rect x="${x-9}" y="${y-10}" width="4" height="4" fill="#fff"/>`);
    case 'gashahn': return kasten('#f2b51d', `<path d="M${x} ${y+14}v-18" stroke="#1f2a24" stroke-width="5"/><path d="M${x-12} ${y-8}h24" stroke="#1f2a24" stroke-width="6" stroke-linecap="round"/><path d="M${x+8} ${y+6}l6-4" stroke="#1f2a24" stroke-width="3"/>`);
  }
  return '';
}
function raumplan(){
  const b = [hintergrund(960, 620)];
  // Wände
  b.push(`<path d="M820 604H40V40H920V604H900" stroke="#dfe7ef" stroke-width="8" fill="none"/>`);
  // Tür unten rechts (Lücke 820-900) mit Türblatt
  b.push(`<path d="M820 604V524" stroke="#dfe7ef" stroke-width="4"/><path d="M900 604A80 80 0 0 0 820 524" stroke="#dfe7ef" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>`);
  // Fenster links
  b.push(`<path d="M40 280v60M40 360v60" stroke="#8fc3ff" stroke-width="8"/>`);
  // Tafel, Lehrertisch
  b.push(`<rect x="300" y="44" width="360" height="10" fill="#2c6e4a"/><text x="480" y="74" text-anchor="middle" fill="#bcd0e2" font-size="14" font-family="system-ui,sans-serif">Tafel</text>`);
  b.push(`<rect x="330" y="84" width="300" height="46" rx="4" fill="#4b545f" stroke="#8a95a2" stroke-width="2"/><text x="450" y="112" text-anchor="middle" fill="#e6edf4" font-size="15" font-weight="600" font-family="system-ui,sans-serif">Lehrertisch</text>`);
  // Abzug
  b.push(`<rect x="840" y="60" width="76" height="110" fill="#33404e" stroke="#9fb0c2" stroke-width="2"/>`);
  // Waschbecken links
  b.push(`<rect x="44" y="236" width="56" height="36" rx="6" fill="#c8d6e4"/><ellipse cx="72" cy="254" rx="18" ry="10" fill="#7f97ad"/>`);
  // Schülertische 3 Reihen × 2
  for (const y of [190, 300, 410]) for (const x of [120, 500]){
    b.push(`<rect x="${x}" y="${y}" width="300" height="56" rx="4" fill="#4b545f" stroke="#8a95a2" stroke-width="2"/>`);
    for (const gx of [x + 75, x + 225]) b.push(`<circle cx="${gx}" cy="${y + 10}" r="5" fill="#f2b51d"/>`);
    for (const sx of [x + 40, x + 110, x + 190, x + 260]) b.push(`<circle cx="${sx}" cy="${y + 78}" r="12" fill="#2f3741" stroke="#6a7584" stroke-width="2"/>`);
  }
  // Fluchtweg-Pfeile auf dem Boden
  b.push(`<path d="M460 520H780" stroke="#3fcf7f" stroke-width="4" stroke-dasharray="14 10" opacity=".7"/><path d="M780 520l-14-9v18z" fill="#3fcf7f" opacity=".8"/>`);
  b.push(`<g id="raum-marken"></g>`);
  for (const r of RAUM) b.push(`<g class="hotspot" data-id="${r.id}" tabindex="0" role="button" aria-label="${r.titel}">${symbol(r)}<circle cx="${r.x}" cy="${r.y}" r="30" fill="transparent"/></g>`);
  return b.join('');
}
let raumModus = 'erkunden', raumFrage = null, raumOffen = [], raumFehler = 0;
function raumStart(){
  $('raum-svg').innerHTML = raumplan();
  $('raum-svg').querySelectorAll('.hotspot').forEach(h => {
    h.addEventListener('click', () => raumTippen(h.dataset.id));
    h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); raumTippen(h.dataset.id); } });
  });
  raumModusSetzen(raumModus);
}
function raumInfo(titel, text, art){
  const m = $('raum-info'); m.className = 'meldung ' + (art || '');
  m.innerHTML = ''; const s = document.createElement('strong'); s.textContent = titel; m.append(s, document.createTextNode(text));
}
function raumModusSetzen(m){
  raumModus = m;
  $('raum-erkunden').setAttribute('aria-pressed', m === 'erkunden'); $('raum-erkunden').classList.toggle('on', m === 'erkunden');
  $('raum-suchen').setAttribute('aria-pressed', m === 'suchen'); $('raum-suchen').classList.toggle('on', m === 'suchen');
  $('raum-svg').querySelectorAll('.hotspot').forEach(h => h.classList.remove('gefunden', 'aktiv'));
  if (m === 'erkunden'){ raumInfo('Erkunden', ' Tippe auf ein Zeichen im Raumplan, um zu erfahren, wozu die Einrichtung dient.', ''); }
  else { raumOffen = RAUM.map(r => r.id).sort(() => Math.random() - 0.5); raumFehler = 0; naechsteFrage(); }
}
function naechsteFrage(){
  raumFrage = raumOffen.shift() || null;
  if (!raumFrage){ raumInfo('Alles gefunden!', raumFehler === 0 ? ' Du kennst dich im Chemieraum aus.' : ` Dabei hast du ${raumFehler}-mal falsch getippt.`, 'ok'); return; }
  const r = RAUM.find(r => r.id === raumFrage);
  raumInfo(`Wo ist: ${r.titel}?`, ` Noch ${raumOffen.length + 1} Einrichtungen.`, '');
}
function raumTippen(id){
  const r = RAUM.find(r => r.id === id);
  const h = $('raum-svg').querySelector(`[data-id="${id}"]`);
  if (raumModus === 'erkunden'){
    $('raum-svg').querySelectorAll('.hotspot').forEach(x => x.classList.toggle('aktiv', x === h));
    raumInfo(r.titel + '.', ' ' + r.text, '');
    return;
  }
  if (!raumFrage) return;
  if (id === raumFrage){ h.classList.add('gefunden'); raumInfo('Richtig: ' + r.titel + '.', ' ' + r.text, 'ok'); setTimeout(naechsteFrage, 2600); raumFrage = null; }
  else { raumFehler++; const ziel = RAUM.find(x => x.id === raumFrage); raumInfo('Nicht ganz.', ` Du hast getippt auf: ${r.titel}. Gesucht ist: ${ziel.titel}.`, 'warn'); }
}
$('raum-erkunden').addEventListener('click', () => raumModusSetzen('erkunden'));
$('raum-suchen').addEventListener('click', () => raumModusSetzen('suchen'));

/* ================= 3. Gefahrenpiktogramme ================= */
const GHS = [
  {nr:'GHS01', name:'Explodierende Bombe', bed:'explosionsgefährlich', bsp:'Feuerwerkskörper, Sprengstoffe',
   svg:`<circle cx="-8" cy="12" r="13"/><path d="M-1 1l6-8" stroke="#000" stroke-width="3"/><path d="M8-12l4-8 2 9 8-5-4 9 9 1-8 5 6 7-9-2" fill="#000"/><path d="M-26-2l6 4M-22-14l8 8M-6-22l2 9M20 8l-8-2M16 22l-8-4" stroke="#000" stroke-width="3" stroke-linecap="round"/>`},
  {nr:'GHS02', name:'Flamme', bed:'entzündbar, brennt leicht', bsp:'Brennspiritus, Benzin, Feuerzeuggas',
   svg:`<path d="M-14 20c-8-12-2-22 4-30c0 8 4 10 6 10c-2-10 4-20 12-26c-2 10 2 16 6 22c4 6 4 16-2 24z"/><rect x="-22" y="23" width="44" height="5"/>`},
  {nr:'GHS03', name:'Flamme über einem Kreis', bed:'brandfördernd, lässt andere Stoffe heftiger brennen', bsp:'Sauerstoff, Kaliumnitrat',
   svg:`<circle cx="0" cy="12" r="10" fill="none" stroke="#000" stroke-width="5"/><path d="M-9 0c-6-8-2-16 3-21c0 6 3 7 4 7c-1-7 3-12 8-16c-1 7 2 11 4 15c2 6 0 12-3 15z"/><rect x="-22" y="25" width="44" height="5"/>`},
  {nr:'GHS04', name:'Gasflasche', bed:'Gas unter Druck, kann bei Erwärmung platzen', bsp:'Gasflaschen mit Sauerstoff, Stickstoff oder Kohlenstoffdioxid',
   svg:`<g transform="rotate(-22)"><rect x="-24" y="-8" width="40" height="18" rx="9"/><rect x="15" y="-3" width="8" height="8"/><rect x="22" y="-6" width="4" height="14"/></g>`},
  {nr:'GHS05', name:'Ätzwirkung', bed:'ätzend, zerstört Haut, Augen und Metalle', bsp:'konzentrierte Salzsäure, Natronlauge, Rohrreiniger',
   svg:`<g transform="rotate(-40 -14 -20)"><rect x="-20" y="-34" width="12" height="26" rx="6" fill="#fff" stroke="#000" stroke-width="3"/><rect x="-18.5" y="-20" width="9" height="10" rx="4"/></g><g transform="rotate(40 14 -20)"><rect x="8" y="-34" width="12" height="26" rx="6" fill="#fff" stroke="#000" stroke-width="3"/><rect x="9.5" y="-20" width="9" height="10" rx="4"/></g><circle cx="-16" cy="-2" r="2.6"/><circle cx="-16" cy="6" r="2.6"/><circle cx="16" cy="-2" r="2.6"/><circle cx="16" cy="6" r="2.6"/><path d="M-30 13h24v10h-24z"/><path d="M-21 13l3 5 3-5z" fill="#fff"/><path d="M4 24v-8q0-3 3-3h3v-3h4v3h4v-2h4v2q5 0 5 4v7z"/><path d="M13 13l3 5 3-5z" fill="#fff"/>`},
  {nr:'GHS06', name:'Totenkopf mit gekreuzten Knochen', bed:'giftig, schon kleine Mengen können tödlich sein', bsp:'Methanol',
   svg:`<path d="M-24 18l48 10M-24 28l48-10" stroke="#000" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-8" r="15"/><rect x="-8" y="2" width="16" height="10" rx="2"/><circle cx="-6" cy="-9" r="4" fill="#fff"/><circle cx="6" cy="-9" r="4" fill="#fff"/><path d="M-4 8v4M0 8v4M4 8v4" stroke="#fff" stroke-width="1.5"/>`},
  {nr:'GHS07', name:'Ausrufezeichen', bed:'gesundheitsschädlich, reizt Haut, Augen oder Atemwege', bsp:'Zitronensäure, Kupfersulfat',
   svg:`<rect x="-5" y="-26" width="10" height="34" rx="4"/><circle cx="0" cy="18" r="6"/>`},
  {nr:'GHS08', name:'Gesundheitsgefahr', bed:'schwere Gesundheitsschäden, z. B. krebserzeugend oder schädlich für die Lunge', bsp:'Benzin, Methanol',
   svg:`<circle cx="0" cy="-20" r="8"/><path d="M-20 28v-22q0-16 20-16q20 0 20 16v22z"/><path d="M0-2l3 7 7 1-6 4 2 7-6-4-6 4 2-7-6-4 7-1z" fill="#fff"/>`},
  {nr:'GHS09', name:'Umwelt', bed:'umweltgefährlich, schädigt vor allem Lebewesen im Wasser', bsp:'Kupfersulfat, Benzin',
   svg:`<path d="M-16 26v-30M-16-4l-8-10M-16 4l8-10M-16-12l6-10" stroke="#000" stroke-width="4" stroke-linecap="round"/><path d="M-30 26h58" stroke="#000" stroke-width="3"/><path d="M-2 18q14-12 26 0q-12 10-26 0z"/><path d="M-2 18l-8-6v12z"/><path d="M16 15l3 3M19 15l-3 3" stroke="#fff" stroke-width="1.5"/>`}
];
function piktogramm(g){
  // offizielle GHS-Piktogramme (UNECE, gemeinfrei), lokal in assets/ghs
  return `<img class="ghs-bild" src="../../assets/ghs/${g.nr.toLowerCase()}.svg" alt="" width="96" height="96" draggable="false">`;
}
let ghsGewaehlt = null, ghsFehler = 0;
function ghsStart(){
  ghsGewaehlt = null; ghsFehler = 0;
  $('ghs-raster').innerHTML = GHS.map(g => `<button type="button" class="ghs-feld" data-nr="${g.nr}" aria-label="Piktogramm ${g.nr}">${piktogramm(g)}<span class="ghs-nr">${g.nr}</span><span class="ghs-ziel"></span></button>`).join('');
  const karten = GHS.map(g => g).sort(() => Math.random() - 0.5);
  $('ghs-karten').innerHTML = karten.map(g => `<button type="button" class="karte" data-nr="${g.nr}"><strong>${g.bed}</strong></button>`).join('');
  $('ghs-karten').querySelectorAll('.karte').forEach(k => k.addEventListener('click', () => {
    if (k.disabled) return;
    if (ghsGewaehlt) ghsGewaehlt.classList.remove('gewaehlt');
    ghsGewaehlt = ghsGewaehlt === k ? null : k;
    if (ghsGewaehlt){ k.classList.add('gewaehlt'); ghsMelden('Ausgewählt.', ' Tippe jetzt auf das passende Piktogramm.', ''); }
  }));
  $('ghs-raster').querySelectorAll('.ghs-feld').forEach(f => f.addEventListener('click', () => ghsAblegen(f)));
  $('ghs-tabelle').innerHTML = GHS.map(g => `<tr><td class="mini">${piktogramm(g)}</td><td><strong>${g.nr}</strong><br>${g.name}</td><td>${g.bed}</td><td>${g.bsp}</td></tr>`).join('');
  ghsMelden('Ordne zu.', ' Tippe erst auf eine Bedeutung und dann auf das passende Piktogramm.', '');
}
function ghsMelden(t, text, art){
  const m = $('ghs-meldung'); m.className = 'meldung ' + (art || '');
  m.innerHTML = ''; const s = document.createElement('strong'); s.textContent = t; m.append(s, document.createTextNode(text));
}
function ghsAblegen(feld){
  if (!ghsGewaehlt){ const g = GHS.find(x => x.nr === feld.dataset.nr); ghsMelden(g.nr + ': ' + g.name + '.', ' Wähle zuerst unten eine Bedeutung aus.', ''); return; }
  const k = ghsGewaehlt; k.classList.remove('gewaehlt'); ghsGewaehlt = null;
  if (k.dataset.nr === feld.dataset.nr && !feld.classList.contains('fertig')){
    const g = GHS.find(x => x.nr === feld.dataset.nr);
    feld.classList.add('fertig'); feld.querySelector('.ghs-ziel').textContent = g.bed;
    k.disabled = true; k.remove();
    if (!$('ghs-karten').querySelector('.karte')) ghsMelden('Alle Piktogramme richtig zugeordnet!', ghsFehler === 0 ? ' Ohne Fehler.' : ` Du hattest ${ghsFehler} ${ghsFehler === 1 ? 'Fehlversuch' : 'Fehlversuche'}.`, 'ok');
    else ghsMelden('Richtig.', ` ${g.name}: ${g.bed}. Beispiel: ${g.bsp}.`, 'ok');
  } else {
    ghsFehler++;
    feld.classList.remove('wackeln'); void feld.offsetWidth; feld.classList.add('wackeln');
    ghsMelden('Das passt nicht.', ' Schau dir das Bild noch einmal genau an.', 'warn');
  }
}
$('ghs-neu').addEventListener('click', ghsStart);

/* ================= Reiter ================= */
const TEILE = ['fehler', 'raum', 'ghs'];
function zeigen(teil){
  for (const t of TEILE){
    $('tab-' + t).setAttribute('aria-selected', t === teil);
    $('teil-' + t).hidden = t !== teil;
  }
}
TEILE.forEach(t => $('tab-' + t).addEventListener('click', () => zeigen(t)));
$('drucken').addEventListener('click', () => {
  document.body.classList.add('druck-belehrung');
  window.print();
  setTimeout(() => document.body.classList.remove('druck-belehrung'), 500);
});

fehlerbildStart(); raumStart(); ghsStart();
zeigen(TEILE.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'fehler');

window.__sicherheit = { FEHLER, RAUM, GHS, fehlerTreffen, raumTippen };
}
