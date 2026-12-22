/* Brenner-Führerschein: drei Stufen bis zum Führerschein.
   Stufe 1: Arbeitsplatz vorbereiten (Schrank + Kontrollen), Stufe 2: Brenner bedienen in strenger Reihenfolge
   (nutzt die Gasbrenner-Szene aus gasbrenner.js im Modus 'fs'), Stufe 3: Reagenzglas richtig erhitzen. */
{
const $ = id => document.getElementById(id);
const mischen = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/* ---------- Gegenstände (Symbole im Raster 64 × 56) ---------- */
const DINGE = [
  {id:'brille', name:'Schutzbrille', ok:true, grund:'Die Schutzbrille schützt deine Augen.',
   svg:`<path d="M6 26h52" stroke="#2b3a4a" stroke-width="4"/><rect x="10" y="16" width="44" height="22" rx="9" fill="#bfe3ff" stroke="#4a7fb0" stroke-width="3"/><path d="M30 30q2-4 4 0" stroke="#4a7fb0" stroke-width="2" fill="none"/>`},
  {id:'brenner', name:'Gasbrenner mit Schlauch', ok:true, grund:'Der Gasbrenner ist dein Werkzeug.',
   svg:`<path d="M14 52q2-8 10-8h16q8 0 10 8z" fill="#2b3038"/><rect x="29" y="10" width="6" height="36" fill="#d9b25c"/><rect x="25" y="34" width="14" height="5" rx="2" fill="#a98a44"/><circle cx="19" cy="48" r="3" fill="#d9302c"/><path d="M44 49q10 2 16-8" stroke="#f08a3a" stroke-width="4" fill="none" stroke-linecap="round"/>`},
  {id:'streich', name:'Streichhölzer', ok:true, grund:'Mit Streichhölzern zündest du den Brenner an.',
   svg:`<rect x="10" y="26" width="44" height="24" rx="3" fill="#e9d7a8" stroke="#8a6a2a" stroke-width="2"/><rect x="10" y="44" width="44" height="6" fill="#7a4a2a"/><path d="M20 26l-4-16M28 26l-2-18M36 26l2-17" stroke="#e3c48f" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="10" r="3.5" fill="#a3261c"/><circle cx="26" cy="8" r="3.5" fill="#a3261c"/><circle cx="38" cy="9" r="3.5" fill="#a3261c"/>`},
  {id:'unterlage', name:'Feuerfeste Unterlage', ok:true, grund:'Die feuerfeste Unterlage schützt den Tisch vor Hitze.',
   svg:`<path d="M4 38l12-12h44l-12 12z" fill="#d8d2c4" stroke="#8f887a" stroke-width="2"/><path d="M4 38h44v6h-44zM48 38l12-12v6l-12 12z" fill="#b5ad9c"/>`},
  {id:'wasser', name:'Becherglas mit Wasser für abgebrannte Streichhölzer', ok:true, grund:'Abgebrannte Streichhölzer kommen in das Wasser. So glimmt nichts weiter.',
   svg:`<path d="M18 12v36q0 4 4 4h20q4 0 4-4v-36" fill="rgba(200,230,255,.35)" stroke="#6a8fb0" stroke-width="2.5"/><path d="M19.5 30h25v18q0 2.5-2.5 2.5h-20q-2.5 0-2.5-2.5z" fill="#7fb6ff" opacity=".75"/><path d="M26 20l8 26" stroke="#3a2a1a" stroke-width="3" stroke-linecap="round"/><path d="M16 12h4" stroke="#6a8fb0" stroke-width="2.5"/>`},
  {id:'feuerzeug', name:'Feuerzeug', ok:false, grund:'Im Chemieraum zündet ihr mit Streichhölzern an. Ein Feuerzeug wird heiß und kann bei längerem Halten platzen.',
   svg:`<rect x="22" y="18" width="20" height="34" rx="4" fill="#3fa0d0" stroke="#1d5a7a" stroke-width="2"/><rect x="22" y="10" width="20" height="10" rx="2" fill="#aab3bd"/><circle cx="36" cy="14" r="4" fill="#5a636e"/>`},
  {id:'handy', name:'Handy', ok:false, grund:'Das Handy lenkt ab und hat am Arbeitsplatz nichts zu suchen. Es bleibt in der Tasche.',
   svg:`<rect x="20" y="6" width="24" height="44" rx="5" fill="#1f2a35" stroke="#5a6b7d" stroke-width="2"/><rect x="23" y="11" width="18" height="32" rx="2" fill="#4d7fb3"/><circle cx="32" cy="46.5" r="1.8" fill="#aab3bd"/>`},
  {id:'schal', name:'Wollschal', ok:false, grund:'Ein Schal kann in die Flamme hängen und Feuer fangen. Er wird vorher abgelegt.',
   svg:`<path d="M8 20q24-12 48 0v8q-24-12-48 0z" fill="#c0392b"/><path d="M38 24l4 24h8l-4-24z" fill="#c0392b"/><path d="M42 48v4M45 48v4M48 48v4" stroke="#c0392b" stroke-width="2"/><path d="M12 22h40" stroke="#e07a6e" stroke-width="2" stroke-dasharray="4 4"/>`},
  {id:'plastik', name:'Kunststoffschale für die Streichhölzer', ok:false, grund:'Kunststoff schmilzt und brennt. Abgebrannte Streichhölzer kommen ins Wasser.',
   svg:`<path d="M8 26h48l-6 20h-36z" fill="#f2b51d" stroke="#a5780a" stroke-width="2"/><ellipse cx="32" cy="26" rx="24" ry="5" fill="#ffd45c" stroke="#a5780a" stroke-width="2"/>`},
  {id:'brot', name:'Pausenbrot', ok:false, grund:'Im Chemieraum wird nicht gegessen und nicht getrunken.',
   svg:`<path d="M10 36q-2-16 22-18q24 2 22 18z" fill="#d99b4a" stroke="#8a5a20" stroke-width="2"/><path d="M10 36h44v6q0 4-4 4h-36q-4 0-4-4z" fill="#e8b26a" stroke="#8a5a20" stroke-width="2"/><path d="M10 37h44" stroke="#7fbf5a" stroke-width="4"/>`},
  {id:'spiritus', name:'Flasche Brennspiritus', ok:false, grund:'Brennspiritus ist leicht entzündbar und gehört nie in die Nähe eines Brenners.',
   svg:`<path d="M22 52v-30q0-6 6-8v-8h8v8q6 2 6 8v30z" fill="rgba(200,230,255,.45)" stroke="#6a8fb0" stroke-width="2"/><rect x="28" y="2" width="8" height="6" fill="#2b6fd0"/><path d="M32 26l8 8-8 8-8-8z" fill="#fff" stroke="#d62d20" stroke-width="2"/><path d="M30 39q-2-4 2-7q0 2 1 3q1-2 0-4q3 3 1 8z" fill="#000"/>`}
];
const KONTROLLEN = [
  {id:'haare', text:'Lange Haare zusammenbinden und den Schal ablegen', ok:true},
  {id:'schlauch', text:'Gasschlauch auf Risse und Knicke prüfen', ok:true},
  {id:'fest', text:'Gasschlauch fest auf den Gashahn und auf den Brenner stecken', ok:true},
  {id:'stand', text:'Brenner standsicher auf die feuerfeste Unterlage stellen, mit Abstand zur Tischkante', ok:true},
  {id:'weg', text:'Hefte, Papier und andere brennbare Dinge vom Brenner wegräumen', ok:true},
  {id:'riechen', text:'Den Gashahn kurz aufdrehen und riechen, ob Gas kommt', ok:false,
   grund:'Ausströmendes Gas bildet mit Luft ein explosives Gemisch. Der Gashahn wird erst geöffnet, wenn das Streichholz brennt.'},
  {id:'kante', text:'Den Brenner an die Tischkante stellen, damit man gut herankommt', ok:false,
   grund:'An der Tischkante kann der Brenner leicht umgestoßen werden.'},
  {id:'spaet', text:'Die Schutzbrille erst aufsetzen, wenn die Flamme brennt', ok:false,
   grund:'Die Schutzbrille wird schon vor dem Anzünden aufgesetzt. Gerade beim Anzünden kann eine Stichflamme entstehen.'}
];

const F = {stufe: 1, aufTisch: [], fehler: [0, 0, 0], s3Fehler: new Set(), laeuft: false};

function melden(t, text, art){
  const m = $('fs-meldung'); m.className = 'fs-meldung ' + (art || '');
  m.innerHTML = ''; const s = document.createElement('strong'); s.textContent = t;
  m.append(s, document.createTextNode(' ' + text));
}
function stufeZeigen(n){
  F.stufe = n;
  $('fs-stufen').querySelectorAll('li').forEach(li => {
    const s = +li.dataset.s;
    li.classList.toggle('aktiv', s === n); li.classList.toggle('fertig', s < n);
  });
  $('fs-s1').hidden = n !== 1; $('fs-s3').hidden = n !== 3; $('fs-ende').hidden = n !== 4;
  document.body.classList.toggle('fs-s2', n === 2);
}

/* ---------- Stufe 1 ---------- */
function hintergrund(w, h, boden){
  let r = ''; for (let x = 40; x < w; x += 40) r += `M${x} 0V${h}`; for (let y = 40; y < h; y += 40) r += `M0 ${y}H${w}`;
  return `<defs><linearGradient id="fsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173b5e"/><stop offset="1" stop-color="#0b2038"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#fsg)"/><path d="${r}" stroke="rgba(255,255,255,.045)"/>
    <rect y="${boden}" width="${w}" height="12" fill="#4b545f"/><rect y="${boden + 12}" width="${w}" height="${h - boden - 12}" fill="#2a3038"/>`;
}
function tischZeichnen(){
  const svg = $('fs-tisch');
  let b = hintergrund(640, 250, 196);
  b += `<rect x="586" y="168" width="10" height="28" fill="#aab3bd"/><rect x="584" y="156" width="14" height="14" rx="3" fill="#f2b51d"/><text x="591" y="150" fill="#cfdbe7" font-size="12" text-anchor="middle" font-family="system-ui,sans-serif">Gashahn</text>`;
  if (!F.aufTisch.length) b += `<text x="300" y="120" fill="#9fb3c8" font-size="17" text-anchor="middle" font-family="system-ui,sans-serif">Dein Tisch ist noch leer.</text>`;
  const breite = Math.min(100, 540 / Math.max(1, F.aufTisch.length));
  F.aufTisch.forEach((id, i) => {
    const d = DINGE.find(x => x.id === id);
    const x = 20 + i*breite + (breite - 96)/2;
    b += `<g transform="translate(${x} ${196 - 84}) scale(1.5)">${d.svg}</g>`;
  });
  svg.innerHTML = b;
}
function schrankBauen(){
  $('fs-schrank').innerHTML = mischen(DINGE).map(d => `<button type="button" class="ding" data-id="${d.id}" aria-pressed="false"><svg viewBox="0 0 64 56" aria-hidden="true">${d.svg}</svg>${d.name}</button>`).join('');
  $('fs-schrank').querySelectorAll('.ding').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id, i = F.aufTisch.indexOf(id);
    if (i >= 0) F.aufTisch.splice(i, 1); else F.aufTisch.push(id);
    b.setAttribute('aria-pressed', i < 0);
    tischZeichnen();
  }));
}
$('fs-pruefen1').addEventListener('click', () => {
  const falsch = F.aufTisch.map(id => DINGE.find(d => d.id === id)).filter(d => !d.ok);
  const fehlt = DINGE.filter(d => d.ok && !F.aufTisch.includes(d.id));
  if (!falsch.length && !fehlt.length){
    melden('Alles richtig bereitgestellt!', 'Schutzbrille, Gasbrenner, feuerfeste Unterlage, Streichhölzer und ein Becherglas mit Wasser. Jetzt kommen die Kontrollen vor dem Anzünden.', 'ok');
    $('fs-s1a').hidden = true; $('fs-s1b').hidden = false;
    return;
  }
  F.fehler[0]++;
  if (falsch.length){
    const d = falsch[0];
    melden(`${d.name}: Das gehört nicht auf den Tisch.`, d.grund + (falsch.length > 1 ? ` Auch ${falsch.length - 1 === 1 ? 'ein weiteres Teil gehört' : (falsch.length - 1) + ' weitere Teile gehören'} nicht dorthin.` : ''), 'warn');
  } else {
    melden('Es fehlt noch etwas.', `Dir ${fehlt.length === 1 ? 'fehlt noch ein Teil' : 'fehlen noch ' + fehlt.length + ' Teile'}. Überlege: Was brauchst du, um sicher anzuzünden, und wohin kommt das abgebrannte Streichholz?`, 'warn');
  }
});
function kontrollenBauen(){
  $('fs-kontrollen').innerHTML = mischen(KONTROLLEN).map(k => `<button type="button" data-id="${k.id}" aria-pressed="false">${k.text}</button>`).join('');
  $('fs-kontrollen').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    b.classList.remove('richtig', 'falsch');
  }));
}
$('fs-pruefen2').addEventListener('click', () => {
  const knoepfe = [...$('fs-kontrollen').querySelectorAll('button')];
  let falsch = null, fehlend = 0;
  for (const b of knoepfe){
    const k = KONTROLLEN.find(x => x.id === b.dataset.id), an = b.getAttribute('aria-pressed') === 'true';
    b.classList.remove('richtig', 'falsch');
    if (an && !k.ok){ b.classList.add('falsch'); falsch = falsch || k; }
    if (an && k.ok) b.classList.add('richtig');
    if (!an && k.ok) fehlend++;
  }
  if (!falsch && !fehlend){
    melden('Stufe 1 geschafft!', 'Dein Arbeitsplatz ist sicher vorbereitet. Weiter geht es mit dem Brenner.', 'ok');
    setTimeout(() => { stufeZeigen(2); window.__gasbrenner.neu('fs'); melden('Stufe 2: Brenner bedienen', 'Zünde den Brenner an, stelle eine rauschende Flamme ein und schalte ihn wieder aus. Bei jedem falschen Handgriff wirst du gestoppt.', ''); }, 1800);
    return;
  }
  F.fehler[0]++;
  if (falsch) melden('Das ist gefährlich!', `„${falsch.text}“: ${falsch.grund}`, 'warn');
  else melden('Noch nicht vollständig.', `Du hast ${fehlend === 1 ? 'einen wichtigen Punkt' : fehlend + ' wichtige Punkte'} vergessen.`, 'warn');
});

/* ---------- Stufe 2: Ergebnis aus gasbrenner.js ---------- */
document.addEventListener('brenner-fertig', e => {
  if (F.stufe !== 2) return;
  F.fehler[1] = e.detail.fehler.length;
  setTimeout(() => {
    stufeZeigen(3);
    melden('Stufe 3: Reagenzglas erhitzen', 'Wähle rechts aus, wie du das Reagenzglas füllst, hältst und bewegst. Dann drücke „Erhitzen“.', '');
    rgZeichnen();
    $('fs-bereich').scrollIntoView({behavior: 'smooth', block: 'start'});
  }, 2200);
});

/* ---------- Stufe 3: Reagenzglas ---------- */
const WAHL = [
  {id:'fuell', titel:'Füllmenge', opt:[['voll','fast bis zum Rand'],['drittel','höchstens zu einem Drittel']], richtig:'drittel',
   fehler:'Das Reagenzglas war zu voll. Beim Sieden schäumt die Flüssigkeit über. Fülle es höchstens zu einem Drittel.'},
  {id:'halt', titel:'Festhalten', opt:[['finger','mit den Fingern'],['klammer','mit der Reagenzglasklammer']], richtig:'klammer',
   fehler:'Autsch! Das Glas wird sehr heiß. Halte ein Reagenzglas beim Erhitzen immer mit der Reagenzglasklammer.'},
  {id:'lage', titel:'Haltung', opt:[['senkrecht','senkrecht'],['schraeg','schräg']], richtig:'schraeg',
   fehler:'Senkrecht wird nur der Boden erhitzt. Die Dampfblasen können die Flüssigkeit nach oben herausschleudern. Halte das Reagenzglas schräg.'},
  {id:'richtung', titel:'Die Öffnung zeigt …', opt:[['ich','auf mich'],['nachbar','auf meinen Nachbarn'],['wand','auf niemanden, zur Wand']], richtig:'wand',
   fehler:'Die Öffnung zeigte auf eine Person. Spritzt die Flüssigkeit heraus, trifft sie ins Gesicht. Richte die Öffnung zur Wand.'},
  {id:'bewegung', titel:'Beim Erhitzen', opt:[['still','still in die Flamme halten'],['schuetteln','leicht hin und her schütteln']], richtig:'schuetteln',
   fehler:'Siedeverzug! Ohne Schütteln wird das Wasser am Boden überhitzt. Plötzlich bildet sich eine große Dampfblase und schleudert das Wasser heraus. Schüttle das Reagenzglas leicht.'}
];
const R = {fuell:'voll', halt:'finger', lage:'senkrecht', richtung:'nachbar', bewegung:'still', phase:'ruhe'};
function wahlBauen(){
  $('fs-wahl').innerHTML = WAHL.map(w => `<fieldset><legend>${w.titel}</legend>${w.opt.map(([v, t]) =>
    `<label><input type="radio" name="rg-${w.id}" value="${v}" ${R[w.id] === v ? 'checked' : ''}>${t}</label>`).join('')}</fieldset>`).join('');
  $('fs-wahl').querySelectorAll('input').forEach(i => i.addEventListener('change', () => {
    R[i.name.slice(3)] = i.value; R.phase = 'ruhe'; rgZeichnen();
  }));
}
function rgZeichnen(){
  const svg = $('fs-rg');
  let b = hintergrund(520, 400, 350);
  const bx = 260;
  // Du (links) und Ziel rechts
  b += `<g><rect x="10" y="150" width="70" height="200" rx="30" fill="#4f7fbf"/><circle cx="45" cy="120" r="30" fill="#f1c7a5"/><path d="M16 118q-2-32 29-32q31 0 29 32q-8-16-29-18q-21 2-29 18z" fill="#4a3222"/><rect x="20" y="107" width="50" height="20" rx="8" fill="rgba(170,220,255,.5)" stroke="#d6efff" stroke-width="2.5"/><text x="45" y="388" fill="#cfdbe7" font-size="15" text-anchor="middle" font-family="system-ui,sans-serif">Du</text></g>`;
  if (R.richtung === 'nachbar') b += `<g><rect x="440" y="150" width="70" height="200" rx="30" fill="#c0573f"/><circle cx="475" cy="120" r="30" fill="#d9a27c"/><path d="M446 118q-2-32 29-32q31 0 29 32q-8-16-29-18q-21 2-29 18z" fill="#2a1d14"/><text x="475" y="388" fill="#cfdbe7" font-size="15" text-anchor="middle" font-family="system-ui,sans-serif">Nachbar</text></g>`;
  else b += `<g><rect x="460" y="0" width="60" height="350" fill="#3a5a7a"/>${[...Array(9)].map((_, i) => `<path d="M460 ${i*40}h60M${490 + (i%2)*0} ${i*40}v40" stroke="#5f7f9f" stroke-width="2"/>`).join('')}<text x="490" y="388" fill="#cfdbe7" font-size="15" text-anchor="middle" font-family="system-ui,sans-serif">Wand</text></g>`;
  // Brenner
  b += `<rect x="${bx-50}" y="342" width="100" height="8" fill="#c9c4b8"/><path d="M${bx-36} 342q3-14 18-14h36q15 0 18 14z" fill="#2b3038"/><rect x="${bx-7}" y="250" width="14" height="82" fill="#d9b25c"/><rect x="${bx-14}" y="306" width="28" height="9" rx="3" fill="#a98a44"/>`;
  b += `<g class="${R.phase !== 'ruhe' ? 'flackern' : ''}"><path d="M${bx-12} 250q-5-44 12-74q17 30 12 74z" fill="#6f8cff" opacity=".75"/><path d="M${bx-6} 250q0-20 6-32q6 12 6 32z" fill="#e8f7ff"/></g>`;
  // Reagenzglas: Boden über der Flammenspitze, Winkel je nach Wahl
  const winkel = R.lage === 'senkrecht' ? 0 : (R.richtung === 'ich' ? -50 : 50);
  const wackel = R.phase === 'heiz' && R.bewegung === 'schuetteln' ? ' rg-schuetteln' : '';
  const L = 170, Wd = 28, fuell = R.fuell === 'voll' ? 0.9 : 0.3;
  const fl = L*fuell;
  let glas = `<rect x="${-Wd/2}" y="${-L}" width="${Wd}" height="${L}" rx="${Wd/2}" fill="rgba(220,240,255,.18)" stroke="#e6f3ff" stroke-width="2.5"/>
    <path d="M${-Wd/2+2} ${-fl}h${Wd-4}v${fl-Wd/2}a${Wd/2-2} ${Wd/2-2} 0 0 1 ${-(Wd-4)} 0z" fill="#7fb6ff" opacity=".85"/>
    <rect x="${-Wd/2-3}" y="${-L-2}" width="${Wd+6}" height="6" rx="3" fill="#e6f3ff"/>`;
  if (R.phase === 'heiz' || R.phase === 'fertig') glas += [0,1,2,3].map(i => `<circle class="blase" style="animation-delay:${i*0.25}s" cx="${-6 + i*4}" cy="${-8 - i*3}" r="${2 + (i%2)}" fill="#fff"/>`).join('');
  if (R.phase === 'spritzer') glas += [0,1,2,3,4,5,6].map(i => `<circle cx="${(i%3 - 1)*10}" cy="${-L - 20 - i*16}" r="${4 + (i%2)*2}" fill="#7fb6ff"/>`).join('');
  if (R.halt === 'klammer') glas += `<rect x="${-Wd/2-4}" y="${-L*0.82}" width="${Wd+8}" height="14" rx="3" fill="#b9874a"/><path d="M0 ${-L*0.82+7}l-120 0" stroke="#b9874a" stroke-width="10" stroke-linecap="round" transform="rotate(${-winkel} 0 ${-L*0.82+7})"/>`;
  else glas += `<circle cx="${-Wd/2-2}" cy="${-L*0.62}" r="13" fill="#f1c7a5"/><rect x="${-Wd/2-4}" y="${-L*0.68}" width="${Wd+8}" height="9" rx="4" fill="#f1c7a5"/>`;
  b += `<g transform="translate(${bx} 214) rotate(${winkel})"><g class="${wackel.trim()}">${glas}</g></g>`;
  svg.innerHTML = b;
}
$('fs-erhitzen').addEventListener('click', () => {
  if (F.laeuft) return;
  F.laeuft = true; R.phase = 'heiz'; rgZeichnen();
  melden('Das Wasser wird erhitzt …', '', '');
  setTimeout(() => {
    F.laeuft = false;
    const falsch = WAHL.filter(w => R[w.id] !== w.richtig);
    if (!falsch.length){
      R.phase = 'fertig'; rgZeichnen();
      melden('Stufe 3 geschafft!', 'Das Wasser siedet ruhig. Du hast das Reagenzglas sicher erhitzt.', 'ok');
      setTimeout(fertig, 2200);
      return;
    }
    falsch.forEach(w => F.s3Fehler.add(w.id));
    F.fehler[2]++;
    R.phase = (R.bewegung === 'still' || R.fuell === 'voll' || R.lage === 'senkrecht') ? 'spritzer' : 'ruhe';
    rgZeichnen();
    const w = falsch[0];
    melden(falsch.length > 1 ? `${falsch.length} Dinge waren falsch. Das erste:` : 'Das war nicht sicher.', w.fehler, 'warn');
  }, 2400);
});

/* ---------- Führerschein ---------- */
function fertig(){
  stufeZeigen(4);
  melden('Glückwunsch!', 'Du hast alle drei Stufen bestanden. Trage deinen Namen ein und zeige deinen Führerschein deiner Lehrkraft.', 'ok');
  const z = n => n === 0 ? 'fehlerfrei' : `${n} ${n === 1 ? 'Fehlversuch' : 'Fehlversuche'}`;
  $('fs-tabelle').innerHTML = `<tr><td>Stufe 1: Arbeitsplatz vorbereiten</td><td>${z(F.fehler[0])}</td></tr>
    <tr><td>Stufe 2: Brenner bedienen</td><td>${z(F.fehler[1])}</td></tr>
    <tr><td>Stufe 3: Reagenzglas erhitzen</td><td>${z(F.fehler[2])}</td></tr>`;
  $('fs-datum').textContent = 'Ausgestellt am ' + new Date().toLocaleDateString('de-DE', {day:'numeric', month:'long', year:'numeric'});
  $('fs-bereich').scrollIntoView({behavior: 'smooth', block: 'start'});
}
$('fs-name').addEventListener('input', e => { $('fs-urkunde-name').textContent = e.target.value; });
$('fs-drucken').addEventListener('click', () => {
  document.body.classList.add('druck-urkunde'); window.print();
  setTimeout(() => document.body.classList.remove('druck-urkunde'), 500);
});

function start(){
  F.aufTisch = []; F.fehler = [0, 0, 0]; F.s3Fehler.clear(); F.laeuft = false;
  Object.assign(R, {fuell:'voll', halt:'finger', lage:'senkrecht', richtung:'nachbar', bewegung:'still', phase:'ruhe'});
  $('fs-s1a').hidden = false; $('fs-s1b').hidden = true;
  schrankBauen(); kontrollenBauen(); wahlBauen(); tischZeichnen(); rgZeichnen();
  stufeZeigen(1);
  melden('Stufe 1: Arbeitsplatz vorbereiten', 'Bevor du den Brenner anzündest, stellst du alles bereit, was du brauchst. Hol es aus dem Schrank.', '');
}
$('fs-nochmal').addEventListener('click', () => { start(); window.__gasbrenner.neu('fs'); });
$('tab-fs').addEventListener('click', start);
if (location.hash === '#fuehrerschein') $('tab-fs').click();

window.__fs = { F, R, start, stufeZeigen, fertig };
}
