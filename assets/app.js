/* Gemeinsame Logik aller Seiten: Passwortabfrage, Schüler-/Lehrermodus, Vollbild.
   Keine Cookies, keine Tracker.

   ZWEI PASSWÖRTER: eines für den Schülermodus (öffnet die Website) und eines für den Lehrermodus
   (zeigt zusätzlich Lösungen). Hier stehen nur Prüfwerte, nie die Passwörter selbst.
   Neue Prüfwerte berechnen:  node werkzeuge/pruefwerte.mjs
   Ist ein Prüfwert leer, wird das zugehörige Passwort nicht abgefragt.
   Das ist ein einfacher Sichtschutz im Browser: Wer den Quelltext liest, kommt an die Inhalte. */
const PRUEFWERTE = {
  schueler: '97808a589b94ac2e5fcd7a117578c09a348577a330a0216d391abac2770e3934',
  lehrer: '62166ff5a7ca14113812b0c83dc206fe82aa5d14eb6e412002ee6883d04ea17c'
};
const PRUEF_SALZ = 'interaktive-uebungen', PRUEF_RUNDEN = 300000;
const SCHLUESSEL = 'chemie-animationen-modus', ZUGANG = 'interaktive-uebungen-zugang';

/* Groß- und Kleinschreibung und Leerzeichen spielen beim Passwort keine Rolle. */
const einheitlich = pw => pw.normalize('NFC').replace(/\s+/g,'').toLowerCase();
async function pruefwert(passwort){
  const enc=new TextEncoder();
  const k=await crypto.subtle.importKey('raw',enc.encode(einheitlich(passwort)),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(PRUEF_SALZ),iterations:PRUEF_RUNDEN},k,256);
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}

/* Zugang: Das Schülerpasswort merkt sich das Gerät (localStorage), bis es geändert wird. */
const Zugang = {
  offen(){
    if(!PRUEFWERTE.schueler) return true;
    try{ return localStorage.getItem(ZUGANG)===PRUEFWERTE.schueler }catch(e){ return false }
  },
  merken(){ try{ localStorage.setItem(ZUGANG,PRUEFWERTE.schueler); return true }catch(e){ return false } }
};

const Modus = {
  istLehrer(){ try{return sessionStorage.getItem(SCHLUESSEL)==='lehrer'}catch(e){return document.body.classList.contains('lehrer')} },
  setzen(lehrer){
    try{ lehrer?sessionStorage.setItem(SCHLUESSEL,'lehrer'):sessionStorage.removeItem(SCHLUESSEL) }catch(e){}
    document.body.classList.toggle('lehrer',lehrer);
    document.querySelectorAll('[data-modus-text]').forEach(el=>el.textContent=lehrer?'Lehrermodus':'Schülermodus');
    document.querySelectorAll('[data-modus-knopf]').forEach(el=>el.textContent=lehrer?'Zum Schülermodus':'Lehrermodus');
    document.dispatchEvent(new CustomEvent('moduswechsel',{detail:{lehrer}}));
  },
  umschalten(){
    if(Modus.istLehrer()||!PRUEFWERTE.lehrer) Modus.setzen(!Modus.istLehrer());
    else passwortDialog('lehrer');
  }
};

/* art 'schueler': Eingang zur Website (auch das Lehrerpasswort gilt), art 'lehrer': Wechsel in den Lehrermodus */
function passwortDialog(art){
  const eingang=art==='schueler', d=document.createElement('dialog');
  d.className='zugang';
  d.setAttribute('aria-labelledby','zugang-titel');
  d.innerHTML=`<form>
    <h2 id="zugang-titel">${eingang?'Interaktive Übungen':'Lehrermodus'}</h2>
    <p>${eingang?'Gib das Passwort ein, das du im Unterricht bekommen hast.':'Der Lehrermodus zeigt Lösungen und Hinweise. Bitte das Lehrerpasswort eingeben.'}</p>
    <label for="zugang-pw">Passwort</label>
    <input id="zugang-pw" type="password" required autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false">
    <p class="zugang-fehler" role="alert"></p>
    <div class="zugang-knoepfe"><button type="submit">${eingang?'Öffnen':'Lehrermodus öffnen'}</button>${eingang?'':'<button type="button" class="sec">Abbrechen</button>'}</div>
  </form>`;
  document.body.append(d);
  const feld=d.querySelector('input'), fehler=d.querySelector('.zugang-fehler'), los=d.querySelector('[type=submit]');
  if(eingang){
    d.addEventListener('close',()=>d.showModal()); /* Escape oder Zurück-Geste: Abfrage bleibt stehen */
    const a=document.createElement('a');
    a.href=new URL('../impressum.html',APP_ADRESSE); a.textContent='Impressum und Datenschutz';
    d.querySelector('form').append(a);
  }else{
    d.querySelector('.sec').addEventListener('click',()=>d.close());
    d.addEventListener('close',()=>d.remove());
  }
  d.querySelector('form').addEventListener('submit',async e=>{
    e.preventDefault(); los.disabled=true; fehler.textContent='';
    try{
      const w=await pruefwert(feld.value);
      const lehrer=!!PRUEFWERTE.lehrer&&w===PRUEFWERTE.lehrer;
      if(lehrer||(eingang&&w===PRUEFWERTE.schueler)){
        if(!eingang){ d.close(); Modus.setzen(true); return; }
        if(lehrer) Modus.setzen(true);
        /* neu laden, damit alle Animationen mit der richtigen Größe starten */
        if(Zugang.merken()) location.reload();
        else fehler.textContent='Der Browser speichert nichts. Bitte den privaten Modus beenden und Websitedaten erlauben.';
      }else{ fehler.textContent='Das Passwort stimmt nicht.'; feld.select(); }
    }catch(err){ fehler.textContent='Das Passwort lässt sich in diesem Browser nicht prüfen.'; }
    los.disabled=false;
  });
  d.showModal();
}

/* Vor der Eingabe zeigt style.css nur den Hintergrund. Impressum und Datenschutz sind immer frei. */
const APP_ADRESSE=document.currentScript.src;
if(Zugang.offen()||document.documentElement.hasAttribute('data-frei')) document.documentElement.classList.add('offen');
else passwortDialog('schueler');

/* Umschalter zwischen mehreren Animationen auf einer Seite deutlich machen:
   Überschrift „Diese Seite hat N Animationen“, nummerierte große Knöpfe. */
function umschalterAufbauen(el){
  const knoepfe=[...el.querySelectorAll(':scope>button')];
  if(knoepfe.length<2) return;
  el.classList.add('umschalter');
  let t=el.querySelector(':scope>.umschalter-titel');
  if(!t){ t=document.createElement('div'); t.className='umschalter-titel'; el.prepend(t); }
  t.textContent=`Diese Seite hat ${knoepfe.length} Teile. Tippe, um zu wechseln:`;
  knoepfe.forEach((b,i)=>{
    if(b.querySelector('.umschalter-nr')) return;
    const text=b.textContent.replace(/^\s*\d+\s*[·.:]?\s+/,'');
    b.textContent='';
    const n=document.createElement('span'); n.className='umschalter-nr'; n.textContent=i+1;
    b.append(n, document.createTextNode(text));
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  Modus.setzen(Modus.istLehrer());
  document.querySelectorAll('main .reiter, main .stationen, main .teile').forEach(el=>{
    umschalterAufbauen(el);
    new MutationObserver(()=>umschalterAufbauen(el)).observe(el,{childList:true});
  });
  document.querySelectorAll('[data-modus-knopf]').forEach(b=>b.addEventListener('click',Modus.umschalten));
  document.querySelectorAll('[data-vollbild]').forEach(b=>b.addEventListener('click',()=>{
    const el=document.querySelector(b.dataset.vollbild)||document.documentElement;
    const fs=document.fullscreenElement||document.webkitFullscreenElement;
    try{
      if(fs){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
      else{const req=el.requestFullscreen||el.webkitRequestFullscreen; req&&Promise.resolve(req.call(el)).catch(()=>{})}
    }catch(e){}
  }));
});
