/* Gasbrenner-Animation
   Szene in logischen Koordinaten 480 × 640, wird auf die Canvas-Größe skaliert. */
{
const $ = id => document.getElementById(id);
const cv = $('szene'), ctx = cv.getContext('2d');
const W = 480, H = 640;
const MUND = {x:240, y:330};           // Brenneröffnung
const ROHR = {l:230, r:250, oben:330, unten:530};
const HAHN = {x:432, y:548};
const BODEN = 590;
let geo = null;                          // Lage der Brennerteile (für Beschriftung)
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Zustand ---------- */
let S;
function grundzustand(modus){
  const ueben = modus !== 'erkunden';
  S = {
    modus,
    gasHahn: !ueben, gas: 60, luft: ueben ? 50 : 70,
    brille: !ueben, flamme: !ueben, rueck: false, rohrHitze: 0,
    wolke: 0, streich: 'keins', streichZeit: 0, nachZuenden: 0,
    puff: 0, puffGroesse: 0,
    fuehler: S ? S.fuehler : false, fx: 330, fy: 230, tMess: 20,
    schale: false, russ: 0,
    beschriftung: S ? S.beschriftung : false,
    ton: S ? S.ton : false,
    gemeldet: {}, erledigt: new Set(), fehler: [], fertig: false
  };
  $('gas').value = S.gas; $('luft').value = S.luft;
  ui();
  if (modus === 'fs') melden('Stufe 2: Brenner bedienen', 'Zünde den Brenner nach Vorschrift an, stelle eine rauschende Flamme ein und schalte ihn wieder aus. Jeder Handgriff muss in der richtigen Reihenfolge kommen, sonst wirst du gestoppt.', '');
  else if (ueben) melden('Anzünden üben', 'Zünde den Brenner sicher an und stelle eine rauschende Flamme ein. Achtung: Die Luftzufuhr ist noch offen und du trägst keine Schutzbrille.', '');
  else melden('Flamme erkunden', 'Verändere Gas und Luft mit den Reglern und beobachte die Flamme.', '');
  schritteZeigen();
}

/* ---------- Übungsschritte ---------- */
const SCHRITTE = [
  {id:'brille',  text:'Schutzbrille aufsetzen'},
  {id:'luftzu',  text:'Luftzufuhr schließen'},
  {id:'streich', text:'Streichholz anzünden'},
  {id:'gasauf',  text:'Gashahn öffnen'},
  {id:'zuenden', text:'Gas an der Brenneröffnung entzünden'},
  {id:'luftauf', text:'Luftzufuhr öffnen (rauschende Flamme)'},
  {id:'luftzu2', text:'Zum Ausschalten: Luftzufuhr schließen'},
  {id:'gaszu',   text:'Gashahn schließen'}
];
function schritteZeigen(){
  const naechster = SCHRITTE.findIndex(x=>!S.erledigt.has(x.id));
  $('schritte').innerHTML = SCHRITTE.map((x,i)=> S.erledigt.has(x.id)
    ? `<li class="erledigt">${x.text}</li>`
    : `<li>${i === naechster ? 'Nächster Schritt: ?' : '…'}</li>`).join('');
  $('fehlerliste').innerHTML = S.fehler.length
    ? '<strong>Fehler:</strong><br>' + S.fehler.map(f=>'• '+f).join('<br>') : '';
}
function schritt(id){
  if (S.modus === 'erkunden' || S.fertig || S.erledigt.has(id)) return;
  if ((id === 'luftzu2' || id === 'gaszu') && !S.erledigt.has('luftauf')) return;
  S.erledigt.add(id);
  if (id === 'luftauf'){
    melden('Der Brenner läuft.', S.fehler.length ? 'Die Flamme rauscht. Schalte den Brenner jetzt richtig aus.' : 'Alles in der richtigen Reihenfolge. Schalte den Brenner jetzt richtig aus.', 'ok');
  }
  if (id === 'gaszu'){
    if (!S.erledigt.has('luftzu2')) fehler('Luftzufuhr vor dem Ausschalten nicht geschlossen');
    S.fertig = true;
    if (S.modus === 'fs'){
      melden('Stufe 2 geschafft!', S.fehler.length ? `Der Brenner ist aus. Du wurdest ${S.fehler.length}-mal gestoppt.` : 'Fehlerfrei angezündet und ausgeschaltet.', 'ok');
      schritteZeigen();
      document.dispatchEvent(new CustomEvent('brenner-fertig', {detail:{fehler: S.fehler.slice()}}));
      return;
    }
    melden('Geschafft!', S.fehler.length
      ? `Der Brenner ist aus. Dabei ${S.fehler.length === 1 ? 'ist 1 Fehler' : 'sind ' + S.fehler.length + ' Fehler'} passiert, siehe Liste. Versuche es noch einmal ohne Fehler.`
      : 'Fehlerfrei angezündet und ausgeschaltet. Schreibe die Reihenfolge jetzt als Anleitung auf.', S.fehler.length ? 'warn' : 'ok');
  }
  schritteZeigen();
}
function fehler(text){
  if (S.modus !== 'erkunden' && !S.fehler.includes(text)){ S.fehler.push(text); schritteZeigen(); }
}

/* ---------- Brenner-Führerschein: strenge Reihenfolge ----------
   Im Modus 'fs' wird jeder Handgriff vor der Ausführung geprüft. Ein falscher Handgriff
   wird nicht ausgeführt, sondern gestoppt und erklärt. */
const WARUM = {
  brille: 'Zuerst kommt die Schutzbrille. Ohne Brille wird am Brenner nichts angefasst.',
  luftzu: 'Schließe zuerst die Luftzufuhr. Bei offener Luftzufuhr würde die Flamme beim Anzünden zurückschlagen.',
  streich: 'Zünde zuerst das Streichholz an. Öffnest du den Gashahn vorher, strömt unverbranntes Gas aus.',
  gasauf: 'Jetzt kommt der Gashahn: Das Streichholz brennt, also öffne den Gashahn.',
  zuenden: 'Halte das brennende Streichholz an die Brenneröffnung, damit das Gas sich entzündet.',
  luftauf: 'Öffne jetzt die Luftzufuhr, bis die Flamme blau ist und rauscht.',
  luftzu2: 'Zum Ausschalten schließt du zuerst die Luftzufuhr. Sonst schlägt die Flamme beim Abdrehen zurück.',
  gaszu: 'Schließe jetzt den Gashahn.'
};
function naechsterSchritt(){ const n = SCHRITTE.find(x => !S.erledigt.has(x.id)); return n ? n.id : null; }
function streng(id, fehlerText){
  if (S.modus !== 'fs' || S.fertig) return true;
  const n = naechsterSchritt();
  if (id === n) return true;
  melden('Stopp!', WARUM[n] || 'Das ist jetzt nicht dran.', 'warn');
  fehler(fehlerText || `Falsche Reihenfolge: ${WARUM[n].split('.')[0]}`);
  return false;
}

/* ---------- Meldungen ---------- */
function melden(titel, text, art){
  const m = $('meldung');
  m.className = art || '';
  m.innerHTML = '';
  const t = document.createElement('strong'); t.textContent = titel;
  m.append(t, document.createTextNode(text));
}
function einmal(schl, titel, text, art){
  if (S.gemeldet[schl]) return; S.gemeldet[schl] = true; melden(titel, text, art);
}

/* ---------- Bedienung ---------- */
function gasFluss(){ return S.gasHahn ? S.gas/100 : 0; }
function mischung(){ // 0 = leuchtend, 1 = rauschend
  const a = S.luft/100, x = Math.min(1, Math.max(0, (a-0.05)/0.55));
  return x*x*(3-2*x);
}

$('gashahn').addEventListener('click', ()=> hahnUmschalten());
function hahnUmschalten(){
  if (!S.gasHahn){
    if (S.modus === 'fs'){
      if (!streng('gasauf', 'Gashahn zu früh geöffnet')) { ui(); return; }
      if (S.streich !== 'brennt' && S.streich !== 'gehalten'){ melden('Kein Feuer', 'Dein Streichholz brennt nicht mehr. Zünde zuerst ein neues an.', 'warn'); return; }
    }
    S.gasHahn = true;
    if (S.modus === 'ueben' && S.streich !== 'brennt' && S.streich !== 'gehalten' && !S.flamme){
      fehler('Gashahn geöffnet, bevor das Streichholz brannte');
    }
    schritt('gasauf');
  } else {
    if (S.modus === 'fs' && !S.fertig && S.flamme && !streng('gaszu', 'Gashahn bei offener Luftzufuhr geschlossen')) { ui(); return; }
    S.gasHahn = false;
    if (S.flamme && S.luft > 40){
      S.puff = 0.35; S.puffGroesse = 0.25; knall(0.35);
      melden('Knall beim Ausschalten', 'Bei offener Luftzufuhr schlägt die Flamme beim Abdrehen kurz zurück. Schließe vor dem Gashahn erst die Luftzufuhr.', 'warn');
      fehler('Gashahn bei offener Luftzufuhr geschlossen');
    } else if (S.rueck){
      melden('Gas abgedreht', 'Richtig: Bei einer zurückgeschlagenen Flamme sofort den Gashahn schließen. Das Rohr muss jetzt abkühlen.', 'ok');
    } else if (S.flamme){
      melden('Brenner aus', 'Die Flamme ist erloschen.', '');
    }
    if (S.flamme || S.rueck) schritt('gaszu');
    S.flamme = false; S.rueck = false;
  }
  ui();
}
$('gas').addEventListener('input', e=>{ S.gas = +e.target.value; ui(); });
$('luft').addEventListener('input', e=>{
  if (S.modus === 'fs' && !S.fertig){
    const n = naechsterSchritt(), neu = +e.target.value;
    let ok = true;
    if (!S.flamme){
      if (n === 'brille') ok = streng('luftzu');
      else if (n !== 'luftzu' && neu > 0){ melden('Stopp!', 'Die Luftzufuhr bleibt beim Anzünden geschlossen. Sonst schlägt die Flamme zurück.', 'warn'); fehler('Luftzufuhr vor dem Anzünden wieder geöffnet'); ok = false; }
    }
    if (!ok){ e.target.value = S.luft; return; }
  }
  S.luft = +e.target.value;
  if (S.luft === 0 && !S.flamme) schritt('luftzu');
  if (S.flamme && S.luft >= 50) { schritt('luftauf'); }
  if (S.flamme && S.luft <= 5) schritt('luftzu2');
  ui();
});
$('brille').addEventListener('click', ()=>{
  if (S.modus === 'fs' && !S.fertig){
    if (S.brille){ melden('Die Brille bleibt auf!', 'Die Schutzbrille wird erst abgesetzt, wenn der Versuch beendet und aufgeräumt ist.', 'warn'); return; }
    if (!streng('brille')) return;
  }
  S.brille = !S.brille; if (S.brille) schritt('brille'); ui();
});
$('streich-an').addEventListener('click', ()=>{
  if (S.modus === 'fs' && !S.fertig && !S.flamme){
    const n = naechsterSchritt();
    const nachzuenden = S.erledigt.has('streich') && (n === 'gasauf' || n === 'zuenden');
    if (!nachzuenden && !streng('streich', 'Streichholz zu früh angezündet')) return;
  }
  S.streich = 'brennt'; S.streichZeit = 12; knall(0.08, 2500);
  if (S.modus === 'ueben' && S.gasHahn && !S.flamme) fehler('Gashahn geöffnet, bevor das Streichholz brannte');
  schritt('streich'); ui();
});
$('streich-halten').addEventListener('click', ()=>{
  if (S.modus === 'fs' && !S.gasHahn && !S.fertig){
    melden('Noch nicht.', 'Das Streichholz brennt. Öffne jetzt zuerst den Gashahn und halte es dann an die Brenneröffnung.', 'warn');
    return;
  }
  if (S.streich === 'brennt'){ S.streich = 'gehalten'; ui(); }
});
for (const [id, k] of [['fuehler','fuehler'],['schale','schale'],['beschriftung','beschriftung']]){
  $(id).addEventListener('click', ()=>{ S[k] = !S[k]; if (k==='schale' && S[k]) S.russ = 0; ui(); });
}
$('ton').addEventListener('click', ()=>{ S.ton = !S.ton; if (S.ton) audioStart(); ui(); });
$('neustart').addEventListener('click', ()=> grundzustand(S.modus));
const TABS = [['tab-erkunden','erkunden'],['tab-ueben','ueben'],['tab-fs','fs']];
for (const [id, m] of TABS){
  $(id).addEventListener('click', ()=>{
    for (const [id2, m2] of TABS) $(id2).setAttribute('aria-selected', m2 === m);
    document.body.classList.toggle('ueben', m==='ueben');
    document.body.classList.toggle('fs', m==='fs');
    grundzustand(m);
    if (m !== 'fs' && location.hash === '#fuehrerschein') history.replaceState(null, '', location.pathname);
  });
}

function knopf(id, an, textAn, textAus){
  const b = $(id); b.classList.toggle('on', an); b.setAttribute('aria-pressed', an);
  if (textAn) b.textContent = an ? textAn : textAus;
}
function ui(){
  knopf('gashahn', S.gasHahn, 'Gashahn schließen', 'Gashahn öffnen');
  knopf('brille', S.brille, 'Schutzbrille auf ✓', 'Schutzbrille aufsetzen');
  knopf('fuehler', S.fuehler); knopf('schale', S.schale); knopf('beschriftung', S.beschriftung); knopf('ton', S.ton);
  $('streich-an').textContent = S.streich === 'keins' ? 'Streichholz anzünden' : 'Neues Streichholz anzünden';
  $('streich-halten').disabled = S.streich !== 'brennt';
  $('gas-wert').textContent = S.gas + ' %';
  $('luft-wert').textContent = S.luft === 0 ? 'geschlossen' : S.luft + ' %';
  $('fuehler-hinweis').hidden = !S.fuehler;
  cv.style.touchAction = S.fuehler ? 'none' : 'manipulation';
  const m = mischung();
  $('zustand').textContent = S.rueck ? 'zurückgeschlagen, brennt unten an der Düse!'
    : !S.flamme ? (gasFluss() > 0 ? 'aus, Gas strömt unverbrannt aus!' : 'aus')
    : m < 0.25 ? 'leuchtende Flamme' : m > 0.75 ? 'rauschende Flamme' : 'Übergang';
}

/* ---------- Simulation ---------- */
function zuenden(){
  const g = gasFluss();
  if (S.wolke > 1.5){
    const gross = S.wolke > 3;
    S.puff = 1; S.puffGroesse = Math.min(1, 0.35 + S.wolke/4); knall(0.6 + 0.4*S.puffGroesse);
    melden(gross ? 'Verpuffung!' : 'Stichflamme!',
      'Das ausgeströmte Gas hat sich mit Luft gemischt und ist schlagartig abgebrannt. ' +
      (S.brille ? 'Die Schutzbrille hat deine Augen geschützt, aber Haare und Hände sind in Gefahr. ' : 'Ohne Schutzbrille können dabei die Augen verletzt werden. ') +
      'Zünde zuerst das Streichholz an und öffne erst dann den Gashahn.', 'warn');
    fehler(gross ? 'Verpuffung durch ausgeströmtes Gas' : 'Stichflamme durch ausgeströmtes Gas');
    S.wolke = 0; S.gemeldet.wolke = false;
  }
  if (S.luft > 30){
    S.rueck = true; S.flamme = false; S.rohrHitze = 0; knall(0.3);
    if (S.puff < 0.5) melden('Die Flamme schlägt zurück!', 'Bei offener Luftzufuhr zündet das Gas-Luft-Gemisch im Brennerrohr. Die Flamme brennt jetzt unten an der Düse, das Rohr wird heiß. Schließe sofort den Gashahn.', 'warn');
    fehler('Beim Anzünden war die Luftzufuhr offen: Flamme schlägt zurück');
  } else {
    S.flamme = true;
    if (S.puff < 0.5) melden('Die Flamme brennt.', S.luft === 0 ? 'Gelb und gut sichtbar. Jetzt kannst du die Luftzufuhr öffnen.' : 'Die Flamme brennt.', 'ok');
    schritt('zuenden');
  }
  if (!S.brille) { fehler('Ohne Schutzbrille angezündet'); if (S.puff < 0.5 && !S.rueck) melden('Die Flamme brennt, aber …', 'Du hast keine Schutzbrille getragen. Beim Arbeiten mit dem Gasbrenner gehört sie immer dazu.', 'warn'); }
  S.nachZuenden = 0.6;
  ui();
}

function schritt_sim(dt){
  const g = gasFluss();
  // Streichholz
  if (S.streich === 'brennt' || S.streich === 'gehalten'){
    S.streichZeit -= dt;
    if (S.streich === 'gehalten' && g > 0 && !S.flamme && !S.rueck) zuenden();
    if (S.nachZuenden > 0){ S.nachZuenden -= dt; if (S.nachZuenden <= 0){ S.streich = 'keins'; ui(); } }
    else if (S.streichZeit <= 0){
      S.streich = 'abgebrannt';
      melden('Streichholz abgebrannt', S.streichZeit > -1 && g === 0 ? 'Autsch, fast an den Fingern! Das Streichholz brennt nur kurz. Öffne den Gashahn zügig, sobald das Streichholz brennt.' : 'Zünde ein neues Streichholz an.', 'warn');
      ui();
    }
  }
  // Gas strömt unverbrannt aus
  if (g > 0 && !S.flamme && !S.rueck){
    S.wolke = Math.min(6, S.wolke + g*0.5*dt);
    if (S.wolke > 0.8) einmal('wolke', 'Gas strömt aus!', 'Unverbranntes Gas mischt sich mit der Luft. Gas ist unsichtbar, man riecht es nur am zugesetzten Geruchsstoff. Gashahn schließen oder sofort anzünden?', 'warn');
  } else {
    S.wolke = Math.max(0, S.wolke - 0.5*dt);
  }
  // Flamme kann zurückschlagen, wenn zu wenig Gas für viel Luft
  if (S.flamme && g < 0.2 && S.luft > 60){
    S.flamme = false; S.rueck = true; S.rohrHitze = 0; knall(0.25);
    melden('Die Flamme schlägt zurück!', 'Zu wenig Gas für so viel Luft: Die Flamme wandert in das Brennerrohr und brennt unten an der Düse. Schließe den Gashahn.', 'warn');
    fehler('Flamme ist zurückgeschlagen');
    ui();
  }
  if (S.rueck){
    S.rohrHitze = Math.min(20, S.rohrHitze + dt);
    if (S.rohrHitze > 5) einmal('heiss', 'Das Brennerrohr wird sehr heiß!', 'Gashahn sofort schließen! Sonst kann der Gasschlauch am heißen Brenner schmelzen.', 'warn');
  } else S.rohrHitze = Math.max(0, S.rohrHitze - dt*0.7);
  // Ruß
  if (S.schale && S.flamme){
    const m = mischung();
    S.russ = Math.min(1, Math.max(0, S.russ + dt*(0.3*(1-m)*g - 0.12*m*m)));
    if (S.russ > 0.35) einmal('russ', 'Schwarzer Belag', 'An der Unterseite der Schale setzt sich Ruß ab.', '');
  }
  if (S.puff > 0) S.puff = Math.max(0, S.puff - dt*1.3);
  // Temperaturfühler
  const T = temperatur(S.fx, S.fy);
  S.tMess += (T - S.tMess)*Math.min(1, dt*2.5);
}

/* ---------- Flammenmodell ---------- */
function flammenMasse(){
  const g = gasFluss(), m = mischung();
  const Hy = 90 + 190*g, Hb = 60 + 120*g;
  return { g, m, h: Hy + (Hb-Hy)*m, w: (26 + 12*g) + ((16 + 6*g) - (26 + 12*g))*m };
}
function halbBreite(u, w){ return w*Math.pow(Math.sin(Math.PI*Math.min(1, 0.25 + u*0.75)), 0.8); }

function temperatur(x, y){
  const raum = 20;
  if (S.rueck){ // Fühler am Rohr
    if (x > ROHR.l-6 && x < ROHR.r+6 && y > ROHR.oben && y < ROHR.unten) return raum + 30*S.rohrHitze;
    return raum;
  }
  if (!S.flamme) return raum;
  const {m, h, w} = flammenMasse();
  const u = (MUND.y - y)/h;
  if (u < -0.02) return raum;
  const hw = halbBreite(Math.max(0, Math.min(1, u)), w);
  const v = (x - MUND.x)/hw;
  if (u > 1){ // Abgase über der Flamme
    return raum + 650*Math.exp(-(u-1)*2.2)*Math.exp(-v*v*0.25);
  }
  if (Math.abs(v) > 1){
    return raum + 500*Math.exp(-(Math.abs(v)-1)*1.6);
  }
  // leuchtend
  const Ty = Math.min(1000, 420 + 560*u + 120*Math.abs(v));
  // rauschend
  const kegel = 0.42;
  let Tb;
  if (u < kegel*(1 - Math.abs(v)*0.9)) Tb = 300 + 220*(u/kegel);
  else {
    const d = Math.hypot((u - (kegel+0.08))*1.4, v*0.8);
    Tb = Math.max(1050, 1520 - 520*d);
  }
  return Ty + (Tb - Ty)*m;
}

/* ---------- Zeichnen ---------- */
let skala = 1, ox = 0, oy = 0, dpr = 1;
function groesse(){
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const r = cv.getBoundingClientRect();
  if (!r.width || !r.height) return;          // Szene ausgeblendet (Führerschein Stufe 1 und 3)
  cv.width = Math.round(r.width*dpr); cv.height = Math.round(r.height*dpr);
  skala = Math.min(r.width/W, r.height/H);
  ox = (r.width - W*skala)/2; oy = (r.height - H*skala)/2;
}
const ro = new ResizeObserver(groesse); ro.observe(cv);

function hintergrund(t, glut){
  Szene.hintergrund(ctx, -ox/skala, -oy/skala, W + 2*ox/skala, H + 2*oy/skala, BODEN);
  if (glut > 0.01){
    const rg = ctx.createRadialGradient(MUND.x, MUND.y-90, 10, MUND.x, MUND.y-90, 320);
    rg.addColorStop(0, `rgba(255,170,60,${0.25*glut})`); rg.addColorStop(1,'rgba(255,170,60,0)');
    ctx.fillStyle = rg; ctx.fillRect(-ox/skala, -oy/skala, W + 2*ox/skala, BODEN + oy/skala);
  }
}

function brenner(){
  // Gashahn am Tisch (rechts)
  const pg = ctx.createLinearGradient(HAHN.x-6, 0, HAHN.x+6, 0);
  pg.addColorStop(0, '#7d8792'); pg.addColorStop(0.5, '#dfe4ea'); pg.addColorStop(1, '#6f7984');
  ctx.fillStyle = pg; ctx.fillRect(HAHN.x-6, HAHN.y, 12, BODEN-HAHN.y);
  ctx.beginPath(); ctx.arc(HAHN.x, HAHN.y, 12, 0, 7); ctx.fillStyle = '#c3cad3'; ctx.fill();
  ctx.save(); ctx.translate(HAHN.x, HAHN.y); ctx.rotate(S.gasHahn ? 0 : Math.PI/2);
  ctx.fillStyle = '#f2b51d'; ctx.fillRect(-4, -40, 8, 34); ctx.restore();
  geo = Szene.teclu(ctx, {x: MUND.x, mundY: MUND.y, bodenY: BODEN, luft: S.luft/100, hitze: S.rohrHitze/10, schlauchBisX: HAHN.x - 10});
  if (S.rueck && !reduziert){ // Flamme brennt unten an der Düse, im Spalt sichtbar
    const f = 0.7 + 0.3*Math.sin(performance.now()/40);
    const y = geo.kegelUnten + geo.spalt/2;
    const rg = ctx.createRadialGradient(MUND.x, y, 1, MUND.x, y, 26*f);
    rg.addColorStop(0, 'rgba(200,240,255,0.95)'); rg.addColorStop(0.4, 'rgba(90,170,255,0.7)'); rg.addColorStop(1, 'rgba(60,90,255,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(MUND.x, y, 26*f, 0, 7); ctx.fill();
  }
  // Statusleiste unten wie im Video
  ctx.save(); ctx.font = '600 13px system-ui,sans-serif'; ctx.fillStyle = '#e8eef5'; ctx.textBaseline = 'middle';
  ctx.textAlign = 'right'; ctx.fillText(S.flamme ? 'Brenner an' : S.rueck ? 'Flamme zurückgeschlagen!' : 'Brenner aus', W - 12, 622);
  ctx.restore();
}

function pfadFlamme(h, w, t, wackel, skalaB){
  const N = 28, pts = [];
  for (let i = 0; i <= N; i++){
    const u = i/N;
    const dx = wackel*Math.pow(u,1.5)*(Math.sin(t*8 + u*6) + 0.5*Math.sin(t*13.7 - u*9));
    pts.push([u, halbBreite(u, w)*skalaB, dx]);
  }
  ctx.beginPath();
  ctx.moveTo(MUND.x - pts[0][1], MUND.y);
  for (const [u, hw, dx] of pts) ctx.lineTo(MUND.x - hw + dx, MUND.y - u*h);
  for (let i = N; i >= 0; i--){ const [u, hw, dx] = pts[i]; ctx.lineTo(MUND.x + hw + dx, MUND.y - u*h); }
  ctx.closePath();
}

function flamme(t){
  const {g, m, h: h0, w} = flammenMasse();
  if (g <= 0) return;
  const flacker = reduziert ? 0 : 1;
  const h = h0*(1 + flacker*((1-m)*0.07*Math.sin(t*11) + (1-m)*0.04*Math.sin(t*23.3) + m*0.015*Math.sin(t*47)));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // leuchtende Flamme
  if (m < 0.98){
    const a = 1 - m, unten = a*a, oben = Math.sqrt(a); // beim Übergang bleibt nur die gelbe Spitze
    pfadFlamme(h, w, t, 9*a*flacker, 1);
    const lg = ctx.createLinearGradient(0, MUND.y, 0, MUND.y - h);
    lg.addColorStop(0, `rgba(70,110,255,${0.55*unten})`);
    lg.addColorStop(0.12, `rgba(255,140,40,${0.75*unten})`);
    lg.addColorStop(0.45, `rgba(255,214,80,${0.95*(unten+oben)/2})`);
    lg.addColorStop(0.85, `rgba(255,150,30,${0.85*oben})`);
    lg.addColorStop(1, `rgba(255,90,20,${0.2*oben})`);
    ctx.fillStyle = lg; ctx.fill();
    pfadFlamme(h*0.8, w*0.5, t+0.3, 6*a*flacker, 1);
    ctx.fillStyle = `rgba(255,240,170,${0.45*unten})`; ctx.fill();
  }
  // rauschende Flamme
  if (m > 0.02){
    const glow = ctx.createRadialGradient(MUND.x, MUND.y - h*0.35, 4, MUND.x, MUND.y - h*0.35, h*0.75);
    glow.addColorStop(0, `rgba(110,140,255,${0.35*m})`); glow.addColorStop(1, 'rgba(60,80,200,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(MUND.x, MUND.y - h*0.35, h*0.75, 0, 7); ctx.fill();
    pfadFlamme(h, w, t, 1.5*m*flacker, 1);
    const bg = ctx.createLinearGradient(0, MUND.y, 0, MUND.y - h);
    bg.addColorStop(0, `rgba(90,110,255,${0.5*m})`);
    bg.addColorStop(0.6, `rgba(120,100,255,${0.38*m})`);
    bg.addColorStop(1, `rgba(170,90,240,${0.12*m})`);
    ctx.fillStyle = bg; ctx.fill();
    // innerer Kegel
    const hc = h*0.42, bw = 11.5;
    ctx.beginPath();
    ctx.moveTo(MUND.x - bw, MUND.y);
    ctx.quadraticCurveTo(MUND.x - bw*0.8, MUND.y - hc*0.6, MUND.x, MUND.y - hc);
    ctx.quadraticCurveTo(MUND.x + bw*0.8, MUND.y - hc*0.6, MUND.x + bw, MUND.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(170,225,255,${0.75*m})`; ctx.fill();
    ctx.strokeStyle = `rgba(235,248,255,${0.95*m})`; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

function gaswolke(t){
  if (S.wolke < 0.05) return;
  const a = Math.min(1, S.wolke/1.5);
  ctx.save();
  for (let i = 0; i < 6; i++){
    const r = 18 + 22*Math.min(3, S.wolke)*(0.6 + 0.4*Math.sin(t*0.8 + i));
    const x = MUND.x + Math.sin(i*1.9 + t*0.3)*r*0.6, y = MUND.y - 20 - i*16 - S.wolke*8;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = `rgba(160,220,140,${0.07*a})`; ctx.fill();
  }
  ctx.setLineDash([5,5]); ctx.strokeStyle = `rgba(190,240,170,${0.6*a})`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(MUND.x, MUND.y - 60 - S.wolke*6, 45 + 20*Math.min(3,S.wolke), 50 + 25*Math.min(3,S.wolke), 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(210,245,195,${0.9*a})`; ctx.font = '600 13px system-ui,sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('unverbranntes Gas', MUND.x, MUND.y - 150 - S.wolke*14);
  ctx.fillText('(in Wirklichkeit unsichtbar)', MUND.x, MUND.y - 134 - S.wolke*14);
  ctx.restore();
}

function puff(){
  if (S.puff <= 0) return;
  const p = 1 - S.puff, R = 30 + 190*S.puffGroesse*p;
  const rg = ctx.createRadialGradient(MUND.x, MUND.y-60, 5, MUND.x, MUND.y-60, R);
  rg.addColorStop(0, `rgba(255,250,200,${S.puff})`);
  rg.addColorStop(0.4, `rgba(255,170,40,${0.85*S.puff})`);
  rg.addColorStop(1, 'rgba(255,80,0,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg;
  ctx.beginPath(); ctx.arc(MUND.x, MUND.y-60, R, 0, 7); ctx.fill(); ctx.restore();
}

function streichholz(t){
  if (S.streich === 'keins') return;
  let x1, y1, x2, y2;
  if (S.streich === 'gehalten'){ x1 = 150; y1 = 380; x2 = MUND.x - 18; y2 = MUND.y - 4; }
  else { x1 = 60; y1 = 480; x2 = 110; y2 = 420; }
  const len = S.streich === 'abgebrannt' ? 0.35 : 0.35 + 0.65*Math.max(0, S.streichZeit/12);
  const sx = x2 + (x1-x2)*(1-len), sy = y2 + (y1-y2)*(1-len);
  ctx.strokeStyle = '#e3c48f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(sx, sy); ctx.stroke();
  ctx.fillStyle = S.streich === 'abgebrannt' ? '#222' : '#a3261c';
  ctx.beginPath(); ctx.arc(sx, sy, 5, 0, 7); ctx.fill();
  if (S.streich === 'brennt' || S.streich === 'gehalten'){
    const f = reduziert ? 1 : 0.85 + 0.15*Math.sin(t*20);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(sx, sy-10, 1, sx, sy-10, 16*f);
    rg.addColorStop(0, 'rgba(255,240,180,1)'); rg.addColorStop(0.5,'rgba(255,170,40,0.8)'); rg.addColorStop(1,'rgba(255,90,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(sx, sy-10, 8*f, 16*f, 0, 0, 7); ctx.fill(); ctx.restore();
  }
}

function schale(){
  if (!S.schale) return;
  const {h} = flammenMasse();
  const y = S.flamme ? MUND.y - Math.max(60, h*0.55) : MUND.y - 110;
  ctx.strokeStyle = '#9aa4b9'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(470, y - 30); ctx.lineTo(300, y - 6); ctx.stroke();
  ctx.fillStyle = '#f4f4f0';
  ctx.beginPath(); ctx.moveTo(190, y - 12); ctx.quadraticCurveTo(240, y + 22, 290, y - 12); ctx.closePath(); ctx.fill();
  if (S.russ > 0.01){
    ctx.fillStyle = `rgba(15,15,15,${Math.min(0.95, S.russ)})`;
    ctx.beginPath(); ctx.moveTo(198, y - 9); ctx.quadraticCurveTo(240, y + 21, 282, y - 9); ctx.quadraticCurveTo(240, y + 4, 198, y - 9); ctx.fill();
  }
}

function fuehler(){
  if (!S.fuehler) return;
  const x = S.fx, y = S.fy, T = S.tMess;
  ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(470, 470); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(470, 470); ctx.lineTo(470 - (470-x)*0.18, 470 - (470-y)*0.18); ctx.stroke();
  const glow = Math.min(1, Math.max(0, (T - 500)/900));
  ctx.fillStyle = glow > 0 ? `rgb(255,${Math.round(200 - 120*glow)},${Math.round(120 - 100*glow)})` : '#e5e7eb';
  ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
  const text = `${Math.round(T/10)*10} °C`;
  ctx.font = '700 18px system-ui,sans-serif';
  const tw = ctx.measureText(text).width + 18;
  const bx = Math.min(W - tw - 6, Math.max(6, x + 14)), by = Math.max(8, y - 44);
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, tw, 30, 8) : ctx.rect(bx, by, tw, 30); ctx.fill();
  ctx.fillStyle = '#121a2e'; ctx.textAlign = 'left'; ctx.fillText(text, bx + 9, by + 21);
}

function beschriftung(){
  if (!S.beschriftung || !geo) return;
  const mk = Szene.marke;
  mk(ctx, MUND.x - 10, 420, 120, 400, 'Brennerrohr', false);
  mk(ctx, MUND.x - 28, geo.scheibeY + 6, 120, 470, 'Luftregulierung (Rändelscheibe)', false);
  mk(ctx, geo.knopf.x, geo.knopf.y, 120, 545, 'Gasregulierung', false);
  mk(ctx, MUND.x - 20, BODEN - 6, 120, 612, 'Brennerfuß', false);
  mk(ctx, MUND.x + 4, geo.kegelUnten + 1, 300, 480, 'Düse (innen)', true);
  mk(ctx, 350, 586, 320, 560, 'Gasschlauch', true);
  mk(ctx, HAHN.x, HAHN.y - 30, 470, 500, 'Gashahn', false);
  if (S.flamme){
    const {m, h, w} = flammenMasse();
    if (m > 0.6){
      mk(ctx, MUND.x + 3, MUND.y - h*0.2, 330, MUND.y - h*0.12, 'Innerer Flammenkegel', true);
      mk(ctx, MUND.x, MUND.y - h*0.5, 120, MUND.y - h*0.55, 'Heißeste Stelle', false);
      mk(ctx, MUND.x + w*0.7, MUND.y - h*0.65, 330, MUND.y - h*0.75, 'Rauschende Flamme: blau und sehr heiß', true);
    } else if (m < 0.4){
      mk(ctx, MUND.x + w*0.6, MUND.y - h*0.5, 320, MUND.y - h*0.55, 'Leuchtende Flamme: glühende Rußteilchen', true);
    }
  }
}

function hinweisBrille(){
  Szene.schild(ctx, 12, 12, S.brille ? 'Schutzbrille: auf' : 'Schutzbrille: fehlt', S.brille ? '#8ee0a8' : '#ff9b8f');
}

/* ---------- Ton (Rauschen, erst nach Klick) ---------- */
let ac = null, rauschGain, rauschFilter, rauschBuf;
function audioStart(){
  try{
    if (!ac){
      ac = new (window.AudioContext || window.webkitAudioContext)();
      rauschBuf = ac.createBuffer(1, ac.sampleRate*2, ac.sampleRate);
      const d = rauschBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
      const src = ac.createBufferSource(); src.buffer = rauschBuf; src.loop = true;
      rauschFilter = ac.createBiquadFilter(); rauschFilter.type = 'bandpass'; rauschFilter.Q.value = 0.6;
      rauschGain = ac.createGain(); rauschGain.gain.value = 0;
      src.connect(rauschFilter).connect(rauschGain).connect(ac.destination); src.start();
    }
    ac.resume && ac.resume();
  }catch(e){ S.ton = false; }
}
function knall(staerke, freq){
  if (!S.ton || !ac) return;
  const src = ac.createBufferSource(); src.buffer = rauschBuf;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 900;
  const gn = ac.createGain(); const t = ac.currentTime;
  gn.gain.setValueAtTime(staerke, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.25 + staerke*0.6);
  src.connect(f).connect(gn).connect(ac.destination); src.start(t); src.stop(t + 1.2);
}
function tonAktualisieren(){
  if (!ac) return;
  const g = gasFluss(), m = mischung();
  let ziel = 0, freq = 400;
  if (S.ton){
    if (S.flamme){ ziel = 0.015 + 0.3*m*m*g; freq = 300 + 1400*m; }
    else if (S.rueck){ ziel = 0.12; freq = 180; }
    else if (S.wolke > 0.05 && g > 0){ ziel = 0.01; freq = 3000; }
  }
  rauschGain.gain.setTargetAtTime(ziel, ac.currentTime, 0.08);
  rauschFilter.frequency.setTargetAtTime(freq, ac.currentTime, 0.08);
}

/* ---------- Zeiger (Finger/Maus) ---------- */
function logisch(e){
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left - ox)/skala, y: (e.clientY - r.top - oy)/skala };
}
let ziehen = false;
cv.addEventListener('pointerdown', e=>{
  const p = logisch(e);
  if (S.fuehler){
    ziehen = true; cv.setPointerCapture(e.pointerId);
    S.fx = Math.max(10, Math.min(W-10, p.x)); S.fy = Math.max(10, Math.min(580, p.y));
    e.preventDefault();
  } else if (Math.hypot(p.x - HAHN.x, p.y - (HAHN.y - 20)) < 40){
    hahnUmschalten();
  }
});
cv.addEventListener('pointermove', e=>{
  if (!ziehen) return;
  const p = logisch(e);
  S.fx = Math.max(10, Math.min(W-10, p.x)); S.fy = Math.max(10, Math.min(580, p.y));
});
const loslassen = ()=>{ ziehen = false; };
cv.addEventListener('pointerup', loslassen); cv.addEventListener('pointercancel', loslassen);

/* ---------- Schleife ---------- */
let letzte = performance.now();
function bild(jetzt){
  requestAnimationFrame(bild);
  const dt = Math.min(0.05, (jetzt - letzte)/1000); letzte = jetzt;
  schritt_sim(dt);
  tonAktualisieren();
  if (!cv.width || !cv.offsetParent) return;
  const t = jetzt/1000;
  ctx.setTransform(dpr*skala, 0, 0, dpr*skala, dpr*ox, dpr*oy);
  const {g, m} = flammenMasse();
  const glut = S.flamme ? (1-m)*g + S.puff : S.puff;
  const wackeln = (S.puff > 0.5 && !reduziert) ? (Math.random()-0.5)*8*S.puffGroesse : 0;
  ctx.save(); ctx.translate(wackeln, 0);
  hintergrund(t, glut);
  brenner();
  if (S.flamme) flamme(t);
  schale();
  gaswolke(t);
  puff();
  streichholz(t);
  beschriftung();
  fuehler();
  hinweisBrille();
  ctx.restore();
}

grundzustand('erkunden');
groesse();
requestAnimationFrame(bild);

// Für automatische Tests
window.__gasbrenner = { zustand: ()=>S, temperatur, neu: m => grundzustand(m) };
}
