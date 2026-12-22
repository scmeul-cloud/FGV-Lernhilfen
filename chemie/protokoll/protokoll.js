/* Protokolle schreiben: Erkenntnisweg, Protokoll ordnen, Beobachtung oder Deutung, Fehlerprotokoll, Druckvorlage.
   Reihenfolge der Protokollteile nach der Schulvorlage: Versuchsfrage, Vermutung (Hypothese), Durchführung,
   Versuchsskizze, Beobachtung, Deutung. */
{
const $ = id => document.getElementById(id);
const mischen = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
function melden(el, t, text, art){
  el.className = 'meldung ' + (art || '');
  el.innerHTML = ''; const s = document.createElement('strong'); s.textContent = t;
  el.append(s, document.createTextNode(' ' + text));
}

/* ================= 1. Erkenntnisweg ================= */
const WEG = [
  {id:'problem', titel:'Etwas fällt auf', teil:null,
   text:'Am Anfang steht eine Beobachtung aus dem Alltag oder aus einem Versuch, die dich neugierig macht.',
   bsp:'Beim Gasbrenner kann man eine gelbe, leuchtende und eine blaue, rauschende Flamme einstellen.'},
  {id:'frage', titel:'Versuchsfrage', teil:'Versuchsfrage',
   text:'Du formulierst eine Frage, die man mit einem Versuch beantworten kann. Sie endet mit einem Fragezeichen.',
   satz:'Welche …? Wie verändert sich …? Hängt … davon ab, ob …?',
   bsp:'Mit welcher Flamme siedet Wasser schneller: mit der leuchtenden oder mit der rauschenden Flamme?'},
  {id:'vermutung', titel:'Vermutung (Hypothese)', teil:'Vermutung',
   text:'Du stellst eine begründete Vermutung auf, wie die Antwort lauten könnte. Sie muss durch den Versuch überprüfbar sein.',
   satz:'Ich vermute, dass …, weil …',
   bsp:'Ich vermute, dass das Wasser mit der rauschenden Flamme schneller siedet, weil diese Flamme heißer ist.'},
  {id:'durchfuehrung', titel:'Planen und Durchführen', kurz:'Versuch durchführen', teil:'Durchführung und Versuchsskizze',
   text:'Du planst einen Versuch, mit dem du die Vermutung überprüfst, und führst ihn durch. Damit der Vergleich fair ist, änderst du nur eine Sache, alles andere bleibt gleich. Im Protokoll beschreibst du die Durchführung so genau, dass jemand anderes den Versuch nachmachen kann, und zeichnest eine Versuchsskizze.',
   satz:'Zuerst wird …, dann …, anschließend …',
   bsp:'Zwei Bechergläser mit je 100 mL Wasser werden auf Dreifuß und Drahtnetz erhitzt, eines mit der leuchtenden, eines mit der rauschenden Flamme. Gemessen wird die Zeit bis zum Sieden.'},
  {id:'beobachtung', titel:'Beobachtung', teil:'Beobachtung',
   text:'Du schreibst auf, was du siehst, hörst, riechst oder misst, und zwar nur das. Erklärungen gehören hier noch nicht hin.',
   satz:'Ich sehe / höre / messe, dass …',
   bsp:'Mit der rauschenden Flamme siedet das Wasser nach etwa 3 Minuten, mit der leuchtenden erst nach etwa 7 Minuten. Unter dem zweiten Becherglas bildet sich ein schwarzer Belag.'},
  {id:'deutung', titel:'Deutung', teil:'Deutung',
   text:'Du erklärst die Beobachtung mit deinem Fachwissen und beantwortest die Versuchsfrage. Am Ende prüfst du: Wurde die Vermutung bestätigt oder widerlegt?',
   satz:'Das liegt daran, dass … Daraus folgt … Die Vermutung wurde bestätigt / widerlegt.',
   bsp:'Die rauschende Flamme ist heißer als die leuchtende. Der schwarze Belag ist Ruß, weil das Gas in der leuchtenden Flamme unvollständig verbrennt. Die Vermutung wurde bestätigt.'},
  {id:'neu', titel:'Neue Frage', teil:null,
   text:'Ein Ergebnis wirft oft eine neue Frage auf. Wird die Vermutung widerlegt, stellst du eine neue Vermutung auf. So beginnt der Weg von vorn.',
   bsp:'Neue Frage: An welcher Stelle ist die rauschende Flamme am heißesten?'}
];
function wegZeichnen(){
  const cx = 400, cy = 250, rx = 300, ry = 190;
  const pos = WEG.map((_, i) => { const a = -Math.PI/2 + i*2*Math.PI/WEG.length; return [cx + rx*Math.cos(a), cy + ry*Math.sin(a)]; });
  let b = `<defs><marker id="pfeil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#365a87"/></marker></defs>`;
  b += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" class="mitte">Naturwissenschaftlicher</text><text x="${cx}" y="${cy + 24}" text-anchor="middle" class="mitte">Erkenntnisweg</text>`;
  for (let i = 0; i < WEG.length; i++){
    const [x1, y1] = pos[i], [x2, y2] = pos[(i + 1) % WEG.length];
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), k = 90/l;
    const mx = (x1 + x2)/2 - dy*0.12, my = (y1 + y2)/2 + dx*0.12;
    b += `<path d="M${x1 + dx*k} ${y1 + dy*k*0.7}Q${mx} ${my} ${x2 - dx*k} ${y2 - dy*k*0.7}" stroke="#365a87" stroke-width="3" fill="none" marker-end="url(#pfeil)" ${i === WEG.length - 1 ? 'stroke-dasharray="8 6"' : ''}/>`;
  }
  WEG.forEach((w, i) => {
    const [x, y] = pos[i];
    const imProtokoll = !!w.teil;
    b += `<g class="knoten${imProtokoll ? ' prot' : ''}" data-id="${w.id}" tabindex="0" role="button" aria-label="${w.titel}">
      <rect x="${x - 94}" y="${y - 30}" width="188" height="60" rx="10"/>
      <text x="${x}" y="${y + 7}" text-anchor="middle">${w.kurz || w.titel.replace(' (Hypothese)', '')}</text></g>`;
  });
  $('weg-svg').innerHTML = b;
  $('weg-svg').querySelectorAll('.knoten').forEach(k => {
    k.addEventListener('click', () => wegZeigen(k.dataset.id));
    k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); wegZeigen(k.dataset.id); } });
  });
}
function wegZeigen(id){
  const w = WEG.find(x => x.id === id);
  $('weg-svg').querySelectorAll('.knoten').forEach(k => k.classList.toggle('aktiv', k.dataset.id === id));
  $('weg-info').innerHTML = `<h3>${w.titel}</h3><p>${w.text}</p>` +
    (w.satz ? `<p><strong>Satzanfänge:</strong> ${w.satz}</p>` : '') +
    `<p class="bsp"><strong>Beispiel:</strong> ${w.bsp}</p>` +
    `<p class="teil">${w.teil ? 'Im Protokoll: Abschnitt „' + w.teil + '“' : 'Gehört nicht ins Protokoll, ist aber Teil des Erkenntniswegs.'}</p>`;
}

/* ================= 2. Protokoll ordnen ================= */
const TEILE = [
  {id:'frage', name:'Versuchsfrage'}, {id:'vermutung', name:'Vermutung'}, {id:'durchfuehrung', name:'Durchführung'},
  {id:'skizze', name:'Versuchsskizze'}, {id:'beobachtung', name:'Beobachtung'}, {id:'deutung', name:'Deutung'}
];
const KARTEN = [
  ['frage', 'Mit welcher Flamme siedet Wasser schneller: mit der leuchtenden oder mit der rauschenden Flamme?', 'Eine Frage, die der Versuch beantworten soll.'],
  ['vermutung', 'Ich vermute, dass das Wasser mit der rauschenden Flamme schneller siedet, weil diese Flamme heißer ist.', 'Eine begründete Annahme, bevor man den Versuch macht.'],
  ['durchfuehrung', 'Material: Gasbrenner, Dreifuß, Drahtnetz, zwei Bechergläser (250 mL), Messzylinder, Thermometer, Stoppuhr', 'Die Materialliste gehört zur Durchführung.'],
  ['durchfuehrung', 'Zwei Bechergläser werden mit je 100 mL Wasser gefüllt.', 'Hier steht, was man tut, mit genauer Menge.'],
  ['durchfuehrung', 'Ein Becherglas wird über der leuchtenden, das andere über der rauschenden Flamme erhitzt. Die Gasmenge bleibt gleich.', 'Hier steht, was man tut. Nur eine Sache wird verändert.'],
  ['durchfuehrung', 'Mit der Stoppuhr wird die Zeit gemessen, bis das Wasser siedet.', 'Auch die Messung gehört zur Durchführung.'],
  ['beobachtung', 'Über der rauschenden Flamme siedet das Wasser nach etwa 3 Minuten.', 'Ein Messergebnis, ohne Erklärung.'],
  ['beobachtung', 'Über der leuchtenden Flamme siedet das Wasser erst nach etwa 7 Minuten.', 'Ein Messergebnis, ohne Erklärung.'],
  ['beobachtung', 'Unter dem Becherglas über der leuchtenden Flamme bildet sich ein schwarzer Belag.', 'Das sieht man. Was der Belag ist, wird erst in der Deutung erklärt.'],
  ['deutung', 'Die rauschende Flamme ist heißer als die leuchtende Flamme. Deshalb siedet das Wasser schneller.', 'Eine Erklärung der Beobachtung.'],
  ['deutung', 'Der schwarze Belag ist Ruß. Er entsteht, weil das Gas in der leuchtenden Flamme unvollständig verbrennt.', 'Hier wird mit Fachwissen erklärt.'],
  ['deutung', 'Die Vermutung wurde bestätigt.', 'Am Ende der Deutung prüft man die Vermutung.']
];
const SKIZZEN = [
  {id:'a', ok:true, grund:'Eine einfache Schnittzeichnung von der Seite, mit Bleistift und Lineal, alle Teile beschriftet.'},
  {id:'b', ok:false, grund:'Das ist ein schönes Bild, aber keine Versuchsskizze. Eine Skizze ist eine einfache Zeichnung von der Seite, ohne Schatten und Farben, und alle Teile sind beschriftet.'},
  {id:'c', ok:false, grund:'Hier fehlen Dreifuß und Drahtnetz. Das Becherglas würde direkt in der Flamme stehen. So wurde der Versuch nicht aufgebaut.'}
];
function skizze(id){
  const st = 'stroke="#2b2f36" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const marke = (x1, y1, x2, y2, t, links) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#2b2f36" stroke-width="1.2"/><text x="${links ? x2 - 4 : x2 + 4}" y="${y2 + 4}" text-anchor="${links ? 'end' : 'start'}" class="beschr">${t}</text>`;
  const brennerS = `<path d="M128 214h44M136 214q0-8 8-8h12q8 0 8 8M146 206v-50h8v50" ${st}/><path d="M142 156q8-30 8-40q0 10 8 40z" ${st}/>`;
  if (id === 'a') return `<rect x="-34" width="368" height="230" fill="#fff"/>
    ${brennerS}
    <path d="M100 214l12-88M200 214l-12-88M106 126h88" ${st}/><path d="M104 121h92" stroke="#2b2f36" stroke-width="1.6" stroke-dasharray="3 2"/>
    <path d="M118 121v-56h64v56M114 65h4M182 65h4" ${st}/><path d="M119 92h62" stroke="#2b2f36" stroke-width="1.5"/>
    <path d="M160 40v74" ${st}/><circle cx="160" cy="112" r="3" fill="#2b2f36"/>
    ${marke(160, 50, 214, 36, 'Thermometer')}${marke(130, 104, 70, 92, 'Wasser', true)}${marke(120, 74, 70, 60, 'Becherglas', true)}
    ${marke(188, 121, 238, 112, 'Drahtnetz')}${marke(195, 180, 238, 172, 'Dreifuß')}${marke(140, 190, 70, 196, 'Gasbrenner', true)}`;
  if (id === 'b') return `<rect x="-34" width="368" height="230" fill="#fff"/>
    <ellipse cx="150" cy="214" rx="70" ry="10" fill="#e8e3d8"/>
    <path d="M98 214l14-90M202 214l-14-90M120 214l6-90" stroke="#9aa3ad" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="150" cy="124" rx="56" ry="12" fill="#c9cdd2" stroke="#7a828c" stroke-width="2"/>
    <path d="M118 122v-52q0-6 6-6h52q6 0 6 6v52q0 8-32 8t-32-8z" fill="rgba(160,200,255,.5)" stroke="#5a7fa5" stroke-width="2"/>
    <ellipse cx="150" cy="92" rx="30" ry="6" fill="#7fb6ff"/>
    <rect x="144" y="168" width="12" height="42" fill="#d9b25c"/><path d="M142 168q8-34 8-44q2 12 8 44z" fill="#6f8cff"/>
    <path d="M30 40l20 10M260 30l-16 16" stroke="#ffb03a" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="190" r="14" fill="#ffd45c"/>`;
  return `<rect x="-34" width="368" height="230" fill="#fff"/>
    ${brennerS}
    <path d="M118 150v-56h64v56M114 94h4M182 94h4" ${st}/><path d="M119 120h62" stroke="#2b2f36" stroke-width="1.5"/>
    <path d="M160 66v76" ${st}/>
    ${marke(160, 76, 214, 62, 'Thermometer')}${marke(130, 134, 70, 124, 'Wasser', true)}${marke(120, 100, 70, 88, 'Becherglas', true)}${marke(140, 190, 70, 196, 'Gasbrenner', true)}`;
}
const O = {gewaehlt: null, fehler: 0, skizze: null};
function ordnenStart(){
  O.gewaehlt = null; O.fehler = 0; O.skizze = null;
  $('ord-stapel').innerHTML = '';
  for (const [teil, text, grund] of mischen(KARTEN)){
    const b = document.createElement('button'); b.type = 'button'; b.className = 'karte';
    b.textContent = text; b.dataset.teil = teil; b.dataset.grund = grund;
    b.addEventListener('click', () => waehlen(b));
    $('ord-stapel').appendChild(b);
  }
  $('ord-blatt').innerHTML = TEILE.map(t => t.id === 'skizze'
    ? `<div class="abschnitt skizze-abschnitt" data-teil="skizze"><h4>${t.name}</h4><p class="hinweis">Welche Zeichnung ist eine richtige Versuchsskizze? Tippe sie an.</p>
       <div class="skizzen">${mischen(SKIZZEN).map(s => `<button type="button" class="skizze-wahl" data-id="${s.id}" aria-label="Zeichnung ${s.id.toUpperCase()}"><svg viewBox="-34 0 368 230">${skizze(s.id)}</svg></button>`).join('')}</div></div>`
    : `<div class="abschnitt" data-teil="${t.id}" tabindex="0" role="button" aria-label="Abschnitt ${t.name}"><h4>${t.name}</h4><div class="liste"></div></div>`).join('');
  $('ord-blatt').querySelectorAll('.abschnitt:not(.skizze-abschnitt)').forEach(a => {
    a.addEventListener('click', () => ablegen(a));
    a.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); ablegen(a); } });
  });
  $('ord-blatt').querySelectorAll('.skizze-wahl').forEach(b => b.addEventListener('click', () => skizzeWaehlen(b)));
  melden($('ord-meldung'), 'Ordne das Protokoll.', 'Tippe auf eine Karte und dann auf den passenden Abschnitt im Protokoll. Wähle außerdem die richtige Versuchsskizze.', '');
}
function waehlen(b){
  if (b.disabled) return;
  if (O.gewaehlt) O.gewaehlt.classList.remove('gewaehlt');
  O.gewaehlt = O.gewaehlt === b ? null : b;
  if (O.gewaehlt){ b.classList.add('gewaehlt'); melden($('ord-meldung'), 'Ausgewählt.', 'Tippe jetzt auf den passenden Abschnitt.', ''); }
}
function ablegen(a){
  const b = O.gewaehlt; if (!b) { melden($('ord-meldung'), 'Erst eine Karte wählen.', 'Tippe zuerst oben auf eine Karte.', ''); return; }
  b.classList.remove('gewaehlt'); O.gewaehlt = null;
  if (b.dataset.teil === a.dataset.teil){
    const d = document.createElement('div'); d.className = 'karte richtig'; d.textContent = b.textContent; a.querySelector('.liste').appendChild(d); b.remove();
    melden($('ord-meldung'), 'Richtig.', b.dataset.grund, 'ok');
    ordnenFertig();
  } else {
    O.fehler++;
    b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln');
    const tipp = {beobachtung:'Steht hier nur, was man sieht oder misst, oder schon eine Erklärung?', deutung:'Wird hier etwas erklärt?', durchfuehrung:'Beschreibt der Satz, was man tut?', frage:'Ist das eine Frage?', vermutung:'Ist das eine Annahme vor dem Versuch?'}[a.dataset.teil];
    melden($('ord-meldung'), 'Das passt nicht.', tipp || 'Versuche es noch einmal.', 'warn');
  }
}
function skizzeWaehlen(b){
  const s = SKIZZEN.find(x => x.id === b.dataset.id);
  $('ord-blatt').querySelectorAll('.skizze-wahl').forEach(x => x.classList.remove('richtig', 'falsch'));
  b.classList.add(s.ok ? 'richtig' : 'falsch');
  if (s.ok) O.skizze = true; else O.fehler++;
  melden($('ord-meldung'), s.ok ? 'Richtig.' : 'Nicht ganz.', s.grund.replace(/^Richtig: /, ''), s.ok ? 'ok' : 'warn');
  if (s.ok) ordnenFertig();
}
function ordnenFertig(){
  if ($('ord-stapel').querySelector('.karte') || !O.skizze) return;
  melden($('ord-meldung'), 'Das Protokoll ist vollständig!', O.fehler === 0 ? 'Alles auf Anhieb richtig.' : `Du hattest ${O.fehler} ${O.fehler === 1 ? 'Fehlversuch' : 'Fehlversuche'}.`, 'ok');
}
$('ord-neu').addEventListener('click', ordnenStart);

/* ================= 3. Beobachtung oder Deutung? ================= */
const AUSSAGEN = [
  ['Die Flamme ist blau.', 'b', 'Das sieht man.'],
  ['Die Flamme ist blau, weil das Gas vollständig verbrennt.', 'd', 'Das Wort „weil“ verrät eine Erklärung.'],
  ['Das Wasser siedet nach 3 Minuten.', 'b', 'Das misst man mit der Stoppuhr.'],
  ['Die rauschende Flamme ist heißer.', 'd', 'Die Temperatur der Flamme wurde nicht gemessen. Man schließt es aus der kürzeren Zeit.'],
  ['Am Becherglas bildet sich ein schwarzer Belag.', 'b', 'Das sieht man.'],
  ['Der schwarze Belag ist Ruß.', 'd', 'Was der Belag ist, sieht man nicht. Man weiß es aus dem Unterricht.'],
  ['Die Flamme rauscht laut.', 'b', 'Das hört man.'],
  ['Im Wasser steigen Blasen auf.', 'b', 'Das sieht man.'],
  ['Die Blasen bestehen aus Wasserdampf.', 'd', 'Woraus die Blasen bestehen, sieht man nicht. Das ist eine Erklärung.'],
  ['Das Thermometer zeigt 100 °C.', 'b', 'Das liest man ab.'],
  ['Das Wasser verdampft, weil sich seine Teilchen schneller bewegen.', 'd', 'Teilchen kann man nicht sehen. Das ist eine Erklärung mit dem Teilchenmodell.'],
  ['Nach dem Umrühren ist der Zucker nicht mehr zu sehen.', 'b', 'Das sieht man.'],
  ['Der Zucker hat sich im Wasser gelöst.', 'd', 'Dass der Zucker noch da ist und sich gelöst hat, ist eine Deutung. Man sieht nur, dass er verschwindet.'],
  ['Das Eisenpulver wird von einem Magneten angezogen.', 'b', 'Das sieht man.']
];
const BD = {liste: [], i: 0, richtig: 0};
function bdStart(){ BD.liste = mischen(AUSSAGEN); BD.i = 0; BD.richtig = 0; bdZeigen(); }
function bdZeigen(){
  $('bd-weiter').hidden = true;
  $('bd-b').disabled = $('bd-d').disabled = false;
  if (BD.i >= BD.liste.length){
    $('bd-aussage').textContent = `Geschafft: ${BD.richtig} von ${BD.liste.length} richtig.`;
    $('bd-b').disabled = $('bd-d').disabled = true;
    melden($('bd-meldung'), BD.richtig === BD.liste.length ? 'Perfekt!' : 'Fertig.', BD.richtig === BD.liste.length ? 'Du kannst Beobachtung und Deutung sicher unterscheiden.' : 'Starte noch einmal und achte auf Wörter wie „weil“ und auf Dinge, die man nicht sehen kann.', 'ok');
    return;
  }
  $('bd-aussage').textContent = `„${BD.liste[BD.i][0]}“`;
  $('bd-zahl').textContent = `Aussage ${BD.i + 1} von ${BD.liste.length} · ${BD.richtig} richtig`;
  melden($('bd-meldung'), 'Beobachtung oder Deutung?', 'Entscheide.', '');
}
function bdAntwort(art){
  const [, richtig, grund] = BD.liste[BD.i];
  $('bd-b').disabled = $('bd-d').disabled = true;
  if (art === richtig){ BD.richtig++; melden($('bd-meldung'), 'Richtig!', grund, 'ok'); }
  else melden($('bd-meldung'), richtig === 'b' ? 'Das ist eine Beobachtung.' : 'Das ist eine Deutung.', grund, 'warn');
  $('bd-zahl').textContent = `Aussage ${BD.i + 1} von ${BD.liste.length} · ${BD.richtig} richtig`;
  BD.i++; $('bd-weiter').hidden = false; $('bd-weiter').focus();
}
$('bd-b').addEventListener('click', () => bdAntwort('b'));
$('bd-d').addEventListener('click', () => bdAntwort('d'));
$('bd-weiter').addEventListener('click', bdZeigen);
$('bd-neu').addEventListener('click', bdStart);

/* ================= 4. Fehler im Protokoll ================= */
const ZEILEN = [
  {teil:'Versuchsfrage', text:'Wir erhitzen Wasser mit dem Brenner.', fehler:'Das ist keine Frage. Besser: „Mit welcher Flamme siedet Wasser schneller: mit der leuchtenden oder mit der rauschenden Flamme?“'},
  {teil:'Vermutung', text:'Ich vermute, dass das Wasser mit der rauschenden Flamme schneller siedet, weil sie heißer ist.'},
  {teil:'Durchführung', text:'Wir haben etwas Wasser in zwei Gläser getan und es erhitzt.', fehler:'Zu ungenau: Wie viel Wasser? Welche Geräte? Was wurde gemessen? So kann niemand den Versuch nachmachen. Besser: „Zwei Bechergläser werden mit je 100 mL Wasser gefüllt und auf Dreifuß und Drahtnetz erhitzt …“'},
  {teil:'Versuchsskizze', skizze:true, fehler:'Die Skizze ist nicht beschriftet. Man erkennt nicht sicher, welche Geräte verwendet wurden. Jedes Teil bekommt eine Beschriftung.'},
  {teil:'Beobachtung', text:'Mit der rauschenden Flamme siedet das Wasser nach etwa 3 Minuten, mit der leuchtenden nach etwa 7 Minuten.'},
  {teil:'Beobachtung', text:'Unter dem Becherglas bildet sich Ruß, weil das Gas unvollständig verbrennt.', fehler:'Hier steckt eine Deutung in der Beobachtung. Beobachten kann man nur: „Unter dem Becherglas bildet sich ein schwarzer Belag.“ Die Erklärung gehört in die Deutung.'},
  {teil:'Deutung', text:'Das Wasser hat mit der rauschenden Flamme nach 3 Minuten gekocht.', fehler:'Das wiederholt nur die Beobachtung. In der Deutung wird erklärt: „Die rauschende Flamme ist heißer als die leuchtende, deshalb siedet das Wasser schneller.“'},
  {teil:'Deutung', text:'Die Vermutung wurde bestätigt.'}
];
const FP = {gefunden: new Set(), falsch: 0};
function fpStart(){
  FP.gefunden.clear(); FP.falsch = 0;
  let letzter = '';
  $('fp-blatt').innerHTML = ZEILEN.map((z, i) => {
    const kopf = z.teil !== letzter ? `<h4>${z.teil}</h4>` : ''; letzter = z.teil;
    const inhalt = z.skizze ? `<svg viewBox="0 0 300 230" class="mini-skizze">${skizze('a').replace(/<path d="M[^"]*" stroke="#2b2f36" stroke-width="1.2"\/><text[^>]*>[^<]*<\/text>/g, '')}</svg>` : z.text;
    return `${kopf}<button type="button" class="zeile" data-i="${i}">${inhalt}</button><p class="korrektur" id="fp-k${i}" hidden></p>`;
  }).join('');
  $('fp-blatt').querySelectorAll('.zeile').forEach(b => b.addEventListener('click', () => fpTippen(+b.dataset.i, b)));
  fpZaehler();
  melden($('fp-meldung'), 'Finde 5 Fehler.', 'Lies das Protokoll von Lena. Tippe auf jede Stelle, die nicht stimmt.', '');
}
function fpZaehler(){ $('fp-zaehler').textContent = `${FP.gefunden.size} von 5 Fehlern gefunden`; }
function fpTippen(i, b){
  const z = ZEILEN[i];
  if (!z.fehler){ FP.falsch++; b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); melden($('fp-meldung'), 'Diese Stelle ist in Ordnung.', z.teil === 'Vermutung' ? 'Die Vermutung ist begründet und lässt sich überprüfen.' : 'Suche weiter.', ''); return; }
  if (FP.gefunden.has(i)) return;
  FP.gefunden.add(i); b.classList.add('fehlerhaft');
  const k = $('fp-k' + i); k.textContent = z.fehler; k.hidden = false;
  fpZaehler();
  if (FP.gefunden.size === 5) melden($('fp-meldung'), 'Alle 5 Fehler gefunden!', FP.falsch ? `Du hast ${FP.falsch}-mal eine richtige Stelle angetippt.` : 'Ohne Fehlklick.', 'ok');
  else melden($('fp-meldung'), 'Gefunden!', z.fehler, 'ok');
}
$('fp-neu').addEventListener('click', fpStart);

/* ================= Reiter ================= */
const REITER = ['weg', 'ordnen', 'bd', 'fp', 'vorlage'];
function zeigen(t){ for (const r of REITER){ $('tab-' + r).setAttribute('aria-selected', r === t); $('teil-' + r).hidden = r !== t; } }
REITER.forEach(r => $('tab-' + r).addEventListener('click', () => zeigen(r)));
$('vorlage-drucken').addEventListener('click', () => {
  document.body.classList.add('druck-vorlage'); window.print();
  setTimeout(() => document.body.classList.remove('druck-vorlage'), 500);
});

wegZeichnen(); wegZeigen('frage'); ordnenStart(); bdStart(); fpStart();
zeigen(REITER.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'weg');
window.__protokoll = { KARTEN, AUSSAGEN, ZEILEN, O, FP, BD };
}
