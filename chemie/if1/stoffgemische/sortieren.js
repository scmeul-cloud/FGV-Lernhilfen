/* Sortierspiel: Stoffkarten in Reinstoff, homogenes Gemisch, heterogenes Gemisch einordnen.
   Bedienung mit Maus, Finger (Ziehen oder erst Karte, dann Spalte antippen) und Tastatur. */
{
const KARTEN = [
  ['Destilliertes Wasser', 'rein', 'Es enthält nur Wasserteilchen.'],
  ['Zucker', 'rein', 'Zucker besteht nur aus Zuckerteilchen.'],
  ['Reines Gold', 'rein', 'Reines Gold enthält nur Goldteilchen.'],
  ['Sauerstoff', 'rein', 'Sauerstoff ist ein einzelnes Gas, nur eine Teilchensorte.'],
  ['Leitungswasser', 'homogen', 'Im Leitungswasser sind Mineralstoffe gelöst. Es ist eine Lösung.'],
  ['Tee', 'homogen', 'Tee ist klar. Die Farb- und Aromastoffe sind im Wasser gelöst.'],
  ['Luft', 'homogen', 'Luft ist ein Gasgemisch, vor allem aus Stickstoff und Sauerstoff.'],
  ['Messing', 'homogen', 'Messing ist eine Legierung aus Kupfer und Zink.'],
  ['Milch', 'heterogen', 'Milch ist eine Emulsion: Fetttröpfchen in Wasser.'],
  ['Handcreme', 'heterogen', 'Creme ist eine Emulsion aus Öl und Wasser.'],
  ['Orangensaft mit Fruchtfleisch', 'heterogen', 'Die Fruchtfleischstückchen schweben im Saft: eine Suspension.'],
  ['Nebel', 'heterogen', 'Nebel besteht aus Wassertröpfchen in Luft.'],
  ['Rauch', 'heterogen', 'Im Rauch schweben feine Rußteilchen in der Luft.'],
  ['Granit', 'heterogen', 'Im Granit erkennt man verschiedene Körnchen: ein Gemenge.'],
  ['Müsli', 'heterogen', 'Im Müsli liegen verschiedene Feststoffe nebeneinander: ein Gemenge.']
];
const NAMEN = {rein: 'Reinstoffen', homogen: 'homogenen Gemischen', heterogen: 'heterogenen Gemischen'};
const stapel = document.getElementById('stapel'), meldung = document.getElementById('sort-meldung');
const ablagen = [...document.querySelectorAll('.ablage')];
let gewaehlt = null, fehler = 0;

function neu(){
  stapel.innerHTML = ''; ablagen.forEach(a => a.querySelector('.liste').innerHTML = '');
  fehler = 0; gewaehlt = null; meldung.textContent = ''; meldung.className = 'rueckmeldung';
  const liste = KARTEN.map(k => k).sort(() => Math.random() - 0.5);
  for (const [name, art, grund] of liste){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'karte'; b.textContent = name;
    b.dataset.art = art; b.dataset.grund = grund;
    stapel.appendChild(b);
    ziehenEinrichten(b);
  }
}
function waehlen(b){
  if (gewaehlt) gewaehlt.classList.remove('gewaehlt');
  gewaehlt = gewaehlt === b ? null : b;
  if (gewaehlt){ gewaehlt.classList.add('gewaehlt'); meldung.textContent = `„${b.textContent}“ ausgewählt. Tippe jetzt auf die passende Spalte.`; meldung.className = 'rueckmeldung'; }
}
function ablegen(b, zone){
  if (!b || b.disabled) return;
  const ziel = zone.dataset.art;
  b.classList.remove('gewaehlt'); gewaehlt = null;
  if (b.dataset.art === ziel){
    b.disabled = true; b.classList.add('richtig');
    zone.querySelector('.liste').appendChild(b);
    meldung.textContent = `Richtig. ${b.dataset.grund}`; meldung.className = 'rueckmeldung ok';
    if (!stapel.querySelector('.karte')){
      meldung.textContent = fehler === 0 ? 'Alles richtig sortiert, ohne einen Fehler. Stark!' : `Alles sortiert. Du hattest ${fehler} ${fehler === 1 ? 'Fehlversuch' : 'Fehlversuche'}.`;
    }
  } else {
    fehler++;
    b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln');
    meldung.textContent = `„${b.textContent}“ gehört nicht zu den ${NAMEN[ziel]}. Versuche es noch einmal.`;
    meldung.className = 'rueckmeldung falsch';
  }
}
function ziehenEinrichten(b){
  let start = null, geist = null;
  b.addEventListener('pointerdown', e => {
    if (b.disabled || e.button > 0) return;
    start = {x: e.clientX, y: e.clientY}; b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove', e => {
    if (!start) return;
    if (!geist && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8){
      geist = b.cloneNode(true); geist.classList.add('geist'); document.body.appendChild(geist);
      b.classList.add('wird-gezogen');
    }
    if (geist){ geist.style.left = e.clientX + 'px'; geist.style.top = e.clientY + 'px'; }
  });
  const ende = e => {
    if (!start) return;
    start = null;
    if (geist){
      geist.remove(); geist = null; b.classList.remove('wird-gezogen');
      const el = document.elementFromPoint(e.clientX, e.clientY), zone = el && el.closest('.ablage');
      if (zone) ablegen(b, zone);
      b.dataset.gezogen = '1';
    }
  };
  b.addEventListener('pointerup', ende);
  b.addEventListener('pointercancel', () => { start = null; if (geist){ geist.remove(); geist = null; b.classList.remove('wird-gezogen'); } });
  b.addEventListener('click', () => { if (b.dataset.gezogen){ delete b.dataset.gezogen; return; } waehlen(b); });
}
ablagen.forEach(z => {
  z.addEventListener('click', e => { if (e.target.closest('.karte')) return; if (gewaehlt) ablegen(gewaehlt, z); });
  z.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && gewaehlt){ e.preventDefault(); ablegen(gewaehlt, z); } });
});
document.getElementById('sort-neu').addEventListener('click', neu);
document.getElementById('sort-loesung').addEventListener('click', () => {
  for (const b of [...stapel.querySelectorAll('.karte')]){
    b.disabled = true; b.classList.add('richtig');
    ablagen.find(z => z.dataset.art === b.dataset.art).querySelector('.liste').appendChild(b);
  }
  meldung.textContent = 'Alle Karten liegen jetzt in der richtigen Spalte.'; meldung.className = 'rueckmeldung ok';
});
neu();
}
