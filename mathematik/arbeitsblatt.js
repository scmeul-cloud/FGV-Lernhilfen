/* Arbeitsblätter als PDF: Das Blatt entsteht direkt im Browser, nichts wird verschickt.
   Mathe.arbeitsblatt(Mathe.blaetter[teil]) baut den Kasten mit den beiden Knöpfen in #blatt.
   Ein Blatt: {titel, thema, merke, aufgaben}, sie stehen in blatt.js des Themas. aufgaben: Liste von Funktionen, die je eine Aufgabe mit neuen Zufallszahlen liefern (Aufbau wie in uebung.js,
   zusätzlich platz = Kästchenreihen zum Rechnen). Zum Schluss kommt automatisch das Training der Seite dazu.
   Rechenwege aus Mathe.weg (div.rech) werden mit Gleichheitszeichen in einer Spalte und dem Rechenschritt rechts hinter einem Strich gesetzt. */
(()=>{
  const hier=document.currentScript.src,wurzel=new URL('../',hier).href;
  const laden=src=>new Promise((ok,nein)=>{const s=document.createElement('script');s.src=wurzel+src;s.onload=ok;s.onerror=()=>{s.remove();nein(new Error(src))};document.head.append(s)});
  let bereit=null;
  const vorbereiten=()=>bereit||(bereit=Promise.all([laden('assets/vendor/jspdf/jspdf.umd.min.js'),laden('assets/fonts/pdf-schriften.js'),laden('assets/logo/schullogo-grau.js')]).catch(e=>{bereit=null;throw e}));

  // Seitenmaße in mm (A4), Kästchen 5 mm
  const L=15,B=180,OBEN=16,UNTEN=280,K=5,PT=.3528,TINTE='#1c1c1c',BLAU='#1c3f94',KARO='#c9d6e4',LINIE='#5b5b5b';

  /* ---------- Satz: HTML-Knoten -> Kästchen mit Breite w, Höhe über (o) und unter (u) der Grundlinie ---------- */
  function setzer(d){
    const schrift=(s)=>{d.setFont(s.hand?'Hand':s.fett?'Fett':'Text','normal');d.setFontSize(s.g)};
    const breite=(t,s)=>{schrift(s);return d.getTextWidth(t)};
    const wort=(t,s)=>{const w=breite(t,s);return{w,o:s.g*PT*.78,u:s.g*PT*.24,z:(x,y)=>{schrift(s);d.setTextColor(s.farbe||TINTE);d.text(t,x,y);if(s.strich){d.setDrawColor(s.farbe||TINTE);d.setLineWidth(.2);d.line(x+w*.06,y-s.g*PT*.76,x+w*.98,y-s.g*PT*.76)}}}};
    const reihe=a=>{let w=0,o=0,u=0;a.forEach(k=>{w+=k.w;o=Math.max(o,k.o||0);u=Math.max(u,k.u||0)});return{w,o,u,z:(x,y)=>a.forEach(k=>{if(k.z)k.z(x,y);x+=k.w})}};
    function knoten(n,s,aus){
      if(n.nodeType===3){let t=n.nodeValue;const wurzel=t.endsWith('√')&&n.nextSibling&&n.nextSibling.classList&&n.nextSibling.classList.contains('wz');if(wurzel)t=t.slice(0,-1);
        t.split(/([ \n\t]+)/).forEach(q=>{if(!q)return;if(/^[ \n\t]+$/.test(q)){if(aus.length&&!aus.at(-1).leer)aus.push({leer:true,w:breite(' ',s)})}else{const k=wort(q,s);k.t=q;aus.push(k)}});return}
      if(n.nodeType!==1)return;
      const kl=n.classList;
      if(kl.contains('br')){const z=reihe(zeile(n.children[0],{...s,g:s.g*.86})),e=reihe(zeile(n.children[1],{...s,g:s.g*.86})),w=Math.max(z.w,e.w)+1.4,m=s.g*PT*.27;
        aus.push({w:w+.6,o:m+.5+z.o+z.u,u:e.o+e.u+.5-m,z:(x,y)=>{x+=.3;z.z(x+(w-z.w)/2,y-m-.5-z.u);e.z(x+(w-e.w)/2,y-m+.5+e.o);d.setDrawColor(s.farbe||TINTE);d.setLineWidth(.25);d.line(x,y-m,x+w,y-m)}});return}
      if(kl.contains('wz')){const i=reihe(zeile(n,s)),v=s.g*PT*.5;aus.push({w:v+i.w+1.4,o:i.o+.7,u:i.u,z:(x,y)=>{x+=.8;d.setDrawColor(s.farbe||TINTE);d.setLineWidth(.28);const h=y-i.o-.4,b=y+i.u*.6;d.lines([[v*.25,-.5],[v*.35,b-y+1.2],[v*.4,h-b]],x,y-.7);d.line(x+v,h,x+v+i.w+.5,h);i.z(x+v+.2,y)}});return}
      if(n.tagName==='SUB'){const i=reihe(zeile(n,{...s,g:s.g*.7})),t=s.g*PT*.2;aus.push({w:i.w+.2,o:i.o-t,u:i.u+t,z:(x,y)=>i.z(x,y+t)});return}
      if(n.tagName==='SUP'){const i=reihe(zeile(n,{...s,g:s.g*.7})),t=s.g*PT*(kl.contains('wi')?.4:.36);aus.push({w:i.w+(kl.contains('wi')?-.5:.2),o:i.o+t,u:0,z:(x,y)=>i.z(x,y-t)});return}
      if(n.tagName==='BR'){aus.push({umbruch:true,w:0});return}
      const t={...s};if(kl.contains('q'))t.strich=true;if(n.tagName==='STRONG'||n.tagName==='DT')t.fett=true;
      n.childNodes.forEach(c=>knoten(c,t,aus))}
    const zeile=(n,s)=>{const a=[];n.childNodes.forEach(c=>knoten(c,s,a));return a};
    // Umbruch: Leerzeichen neben Rechenzeichen trennen nur, wenn es nicht anders geht
    const zeichen=/^[=+−·:≈≠±]$/;
    function absatz(a,W,s){
      a.forEach((k,i)=>{if(k.leer){const v=a[i-1],n=a[i+1];k.fest=!!(v&&zeichen.test(v.t||'')||n&&zeichen.test(n.t||''))}});
      const teile=[];let akt=[];const zu=()=>{if(akt.length)teile.push(akt);akt=[]};
      a.forEach(k=>{if(k.umbruch){zu();teile.push('um')}else if(k.leer&&!k.fest)zu();else akt.push(k)});zu();
      const lz=breite(' ',s),zeilen=[];let z=[],w=0;const neu=()=>{zeilen.push(reihe(z));z=[];w=0};
      const setze=t=>{const b=reihe(t).w;if(z.length&&w+lz+b>W)neu();if(z.length){z.push({w:lz});w+=lz}z.push(...t);w+=b};
      teile.forEach(t=>{if(t==='um')return neu();
        if(reihe(t).w>W*.75&&(z.length?w+lz:0)+reihe(t).w>W){let q=[];t.forEach(k=>{if(k.leer){if(q.length)setze(q);q=[]}else q.push(k)});if(q.length)setze(q)}else setze(t)});
      if(z.length)neu();
      const zl=s.g*PT*1.42;let h=0;const y=zeilen.map(r=>{const o=Math.max(r.o,zl*.62),u=Math.max(r.u,zl*.38),g=h+o;h+=o+u+(r.o>zl*.62?.6:0);return g});
      return{h,b:Math.max(0,...zeilen.map(r=>r.w)),g:y[0]||0,z:(x,y0)=>zeilen.forEach((r,i)=>r.z(x,y0+y[i]))}}
    const text=(html,W,s)=>{const e=document.createElement('div');e.innerHTML=Mathe.m(html);return absatz(zeile(e,s),W,s)};

    function tabelle(z,s,felder){ // z: Zeilen aus HTML-Texten; null = leeres Feld
      const Z=z.map(r=>r.map(v=>v===null?null:text(String(v),60,s))),n=z[0].length,sp=[...Array(n)].map((_,j)=>Math.max(j?20:16,...Z.map(r=>(r[j]?r[j].b:0)+6))),W=sp.reduce((a,b)=>a+b),h=Math.max(8,...Z.flat().map(q=>(q?q.h:0)+2.5));
      return{h:h*Z.length+3,b:W,z:(x,y)=>{d.setDrawColor(TINTE);let X=x;Z.forEach((r,i)=>{X=x;r.forEach((q,j)=>{if(q)q.z(X+(sp[j]-q.b)/2,y+i*h+(h-q.h)/2);X+=sp[j]})});
        for(let i=1;i<Z.length;i++){d.setLineWidth(i===1?.6:.25);d.line(x,y+i*h,x+W,y+i*h)}X=x;for(let j=1;j<n;j++){X+=sp[j-1];d.setLineWidth(j===1?.6:.25);d.line(X,y,X,y+h*Z.length)}}}}

    const misch=(f,a)=>{const n=parseInt(f.slice(1),16);return'#'+[16,8,0].map(k=>Math.round(((n>>k)&255)*a+255*(1-a)).toString(16).padStart(2,'0')).join('')};
    function bild(svg,W){ // die Diagramme aus uebung.js als Linien in das PDF zeichnen
      const vb=svg.getAttribute('viewBox').split(' ').map(Number),f=W/vb[2];
      const FARBEN={'var(--chem)':BLAU}; // auf Papier nur Blau und Schwarz
      const farbe=(v,a)=>!v||v==='none'?null:misch(v==='currentColor'?TINTE:FARBEN[v]||(v.startsWith('#')?v:'#ffffff'),a);
      return{h:vb[3]*f+3,b:W,z:(x0,y0)=>{const X=v=>x0+v*f,Y=v=>y0+v*f;
        const geh=(e,halo)=>{const g=k=>e.getAttribute(k),z=k=>+(g(k)||0),a=+(g('opacity')||1),fl=farbe(g('fill'),a),st=farbe(g('stroke'),a);
          if(st)d.setDrawColor(st);if(fl)d.setFillColor(fl);d.setLineWidth(Math.max(.12,(+(g('stroke-width')||1))*f));const art=fl&&st?'FD':fl?'F':'S';
          switch(e.tagName.toLowerCase()){
            case'g':{const c=g('clip-path');if(c){const r=svg.querySelector(c.slice(4,-1)+' rect');d.saveGraphicsState();d.rect(X(+r.getAttribute('x')),Y(+r.getAttribute('y')),r.getAttribute('width')*f,r.getAttribute('height')*f,null);d.clip();d.discardPath()}
              [...e.children].forEach(k=>geh(k,halo||/paint-order/.test(g('style')||'')));if(c)d.restoreGraphicsState();break}
            case'rect':d.rect(X(z('x')),Y(z('y')),z('width')*f,z('height')*f,art);break;
            case'circle':d.circle(X(z('cx')),Y(z('cy')),z('r')*f,art);break;
            case'path':{const t=g('d').match(/[MLHVlz]|-?[\d.]+/g);let i=0,c='M',x=0,y=0;const n=()=>+t[i++];d.setLineCap('round');d.setLineJoin('round');
              while(i<t.length){if(/[A-Za-z]/.test(t[i]))c=t[i++];const px=x,py=y;if(c==='M'){x=n();y=n();c='L';d.moveTo(X(x),Y(y));continue}if(c==='L'){x=n();y=n()}else if(c==='l'){x+=n();y+=n()}else if(c==='H')x=n();else if(c==='V')y=n();d.lineTo(X(x),Y(y))}
              d.stroke();break}
            case'text':{const s={g:17*f/PT,fett:+(g('font-weight')||400)>500,strich:/overline/.test(g('text-decoration')||'')},k=wort(e.textContent,s),an=g('text-anchor'),q=X(z('x'))-(an==='middle'?k.w/2:an==='end'?k.w:0);
              if(halo){d.setFillColor('#ffffff');d.rect(q-.3,Y(z('y'))-k.o*.95,k.w+.6,k.o*1.02,'F')}k.z(q,Y(z('y')));break}}};
        [...svg.children].forEach(e=>{if(e.tagName!=='clipPath')geh(e)})}}}

    // Rechenwege einer Aufgabe: alle Gleichheitszeichen und alle Striche stehen in je einer Spalte
    function rechnungen(liste,W,s){
      const R=liste.map(e=>[...e.querySelectorAll('tr')].map(t=>{const c=[...t.children],op=c[3].childNodes.length;if(op)c[3].querySelector('b').remove();return[absatz(zeile(c[0],s),W*.55,s),wort(c[1].textContent||' ',s),c[2],op?c[3]:null]}));
      const l=Math.max(14,...R.flat().map(r=>r[0].b)),xr=l+7;R.flat().forEach(r=>{r[2]=absatz(zeile(r[2],s),r[3]?W-xr-34:W-xr,s);if(r[3])r[3]=absatz(zeile(r[3],{...s,farbe:BLAU}),32,s)});
      const xo=Math.max(95,...R.flat().map(r=>r[3]?xr+r[2].b+8:0));
      return R.map(z=>{let h=0;const y=z.map(r=>{const t=r.filter((k,i)=>i!==1&&k),g=Math.max(...t.map(k=>k.g)),q={y:h,g,h:g+Math.max(...t.map(k=>k.h-k.g))};h+=q.h;return q});
        return{h:h+1.5,b:W,antwort:z.length===1,z:(x,y0)=>z.forEach(([a,q,b,o],i)=>{const v=y0+y[i].y,g=y[i].g;a.z(x+l-a.b,v+g-a.g);if(q.w)q.z(x+l+3.5-q.w/2,v+g);b.z(x+xr,v+g-b.g);
          if(o){d.setDrawColor(BLAU);d.setLineWidth(.6);d.line(x+xo,v+.5,x+xo,v+y[i].h-.5);o.z(x+xo+3,v+g-o.g)}})}})}

    // HTML-Text einer Aufgabe -> Blöcke untereinander; mit = beim folgenden Block halten, antwort = beim vorigen Block halten
    function bloecke(html,W,s){const e=document.createElement('div');e.innerHTML=Mathe.m(html);const aus=[],re=[...e.querySelectorAll('.rech')],RE=rechnungen(re,W,s);let lose=[];
      const zu=()=>{if(lose.some(n=>n.textContent.trim())){const p=document.createElement('p');p.append(...lose);aus.push(absatz(zeile(p,s),W,s))}lose=[]};
      [...e.childNodes].forEach(n=>{const t=(n.tagName||'').toLowerCase();
        if(t==='p'){zu();const b=absatz(zeile(n,s),W,s);if(n.classList.contains('antwort')){b.h+=1.5;b.antwort=true}else b.mit=true;aus.push(b)}
        else if(n.classList&&n.classList.contains('rech')){zu();aus.push(RE[re.indexOf(n)])}
        else if(t==='svg'){zu();aus.push(bild(n,Math.min(W,+n.dataset.breit||82)))}
        else if(t==='div'){zu();aus.push(tabelle([...n.querySelectorAll('tr')].map(r=>[...r.children].map(c=>c.innerHTML)),s))}
        else lose.push(n)});zu();return aus}
    return{text,tabelle,bloecke,schrift,breite}}

  /* ---------- Aufgaben und Lösungen ---------- */
  const abstand=h=>({h,z:()=>{}});
  function pdf(o,liste,nummer){
    const d=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
    for(const[n,k]of[['Text','normal'],['Fett','fett'],['Hand','hand']]){d.addFileToVFS(n+'.ttf',PDF_SCHRIFTEN[k]);d.addFont(n+'.ttf',n,'normal')}
    d.setProperties({title:`Arbeitsblatt ${o.titel} (${nummer})`});
    const blatt=nummer.startsWith('Nr')?'Blatt '+nummer:nummer,S=setzer(d),T={g:11.5},GL={g:10.5},titel=(t,g=15,W=B)=>S.text(t,W,{g,hand:true,farbe:BLAU}),logo=()=>d.addImage(SCHULLOGO,'PNG',L+B-27,7,27,27,'logo','FAST');
    let y=OBEN,karo=null;const seiten=[];
    const gitter=()=>{if(!karo)return;const{y0,n}=karo;d.setDrawColor(KARO);d.setLineWidth(.15);for(let i=0;i<=n;i++)d.line(L,y0+i*K,L+B,y0+i*K);for(let j=0;j<=B/K;j++)d.line(L+j*K,y0,L+j*K,y0+n*K);karo=null};
    // Rest der Seite mit Kästchen auffüllen, dann neue Seite
    const neueSeite=()=>{if(karo&&karo.y0+karo.n*K>=y-7)karo.n+=Math.max(0,Math.min(12,Math.floor((UNTEN-karo.y0-karo.n*K)/K)));gitter();d.addPage();y=OBEN};
    const platz=h=>{if(y+h>UNTEN)neueSeite()};
    const setze=b=>{b.z(L,y);y+=b.h};

    // Kopf
    logo();titel(o.titel,o.titel.length>36?18:22,B-30).z(L,y-6);y+=o.titel.length>36?4:5.5;
    setze(S.text(`Mathematik Klasse 10, ${o.thema} · ${blatt}`,B-30,{g:10}));y+=8;
    d.setDrawColor(LINIE);d.setLineWidth(.25);S.text('Name:',30,T).z(L,y);d.line(L+14,y+4.6,L+112,y+4.6);S.text('Datum:',30,T).z(L+118,y);d.line(L+133,y+4.6,L+B,y+4.6);y+=11;
    if(o.merke){const t=S.text(o.merke,B-10,T);d.setFillColor('#eef3fb');d.setDrawColor(BLAU);d.setLineWidth(.4);d.roundedRect(L,y,B,t.h+6,2,2,'FD');t.z(L+5,y+3);y+=t.h+11}

    liste.forEach((a,i)=>{
      const teile=[titel(`Aufgabe ${i+1}: ${a.t}`),abstand(1),...S.bloecke(a.x,B,T),abstand(1)],mehr=a.f.length>1;
      a.f.forEach((f,j)=>{const nr=mehr?'abcdefgh'[j]+')':'';
        if(f.tafel){if(nr)teile.push(S.text(nr,B,T));teile.push(S.tabelle(f.tafel.map(r=>r.map(v=>typeof v==='object'?null:v)),T));return}
        const n=S.text(nr,8,T),ein=mehr?7:0;
        if(f.art==='w'){const l=S.text(f.l,B-ein,T);teile.push({h:l.h,z:(x,y)=>{n.z(x,y);l.z(x+ein,y)}});
          const kurz=f.o.map(q=>S.text(q,B,T)),w=kurz.reduce((s,q)=>s+q.b+14,0),kreuz=(x,y)=>{d.setDrawColor(TINTE);d.setLineWidth(.3);d.rect(x,y+1.2,3.4,3.4,'S')};
          if(w<B-ein)teile.push({h:kurz[0].h+1.5,z:(x,y)=>{x+=ein;kurz.forEach(q=>{kreuz(x,y);q.z(x+5.5,y);x+=q.b+14})}});
          else f.o.forEach(q=>{const t=S.text(q,B-ein-6,T);teile.push({h:t.h+.8,z:(x,y)=>{kreuz(x+ein,y);t.z(x+ein+5.5,y)}})});return}
        const l=S.text(f.l,B-ein-52,T),h=Math.max(l.h,8),ab=l.b<50?ein+l.b+3:B-48; // kurze Beschriftung: Linie direkt dahinter
        teile.push({h,z:(x,y)=>{n.z(x,y+(h-l.h)/2);l.z(x+ein,y+(h-l.h)/2);d.setDrawColor(LINIE);d.setLineWidth(.25);d.line(x+ab,y+h-1.8,x+ab+48,y+h-1.8)}})});
      const n=a.platz??Math.min(12,5+2*a.f.length),h=teile.reduce((s,t)=>s+t.h,0)+3;
      platz(h+Math.min(n,4)*K);gitter();teile.forEach(setze);y+=3;
      const reihen=Math.min(n,Math.floor((UNTEN-y)/K));if(reihen>0){karo={y0:y,n:reihen};y+=reihen*K+7}});
    gitter();
    // Lösungen auf eigener Seite
    d.addPage();y=OBEN;const loesungAb=d.getNumberOfPages();logo();titel('Lösungen Schritt für Schritt',22,B-30).z(L,y-6);y+=5.5;setze(S.text(`${o.titel} · ${blatt}`,B-30,{g:10}));y+=8;
    liste.forEach((a,i)=>{const teile=[Object.assign(titel(`Aufgabe ${i+1}: ${a.t}`,14),{mit:true})];
      a.f.filter(f=>f.tafel).forEach(f=>teile.push(S.tabelle(f.tafel.map(r=>r.map(v=>typeof v==='object'?Mathe.de(v.a):v)),GL)));
      teile.push(...S.bloecke(a.weg,B,GL));
      // Überschrift, erklärende Sätze und Antwort bleiben bei der Rechnung, zu der sie gehören
      for(let k=0;k<teile.length;){let e=k;while(e<teile.length-1&&(teile[e].mit||teile[e+1].antwort))e++;const g=teile.slice(k,e+1);if(y+g.reduce((s,t)=>s+t.h,0)>UNTEN){d.addPage();y=OBEN}g.forEach(setze);k=e+1}
      y+=5});
    // Fußzeile
    const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);S.schrift({g:9});d.setTextColor(TINTE);d.text('Franziskus-Gymnasium Vossenack',L,289);d.text(`${blatt}${i>=loesungAb?' · Lösungen':''}`,L+B/2,289,{align:'center'});d.text(`Seite ${i} von ${n}`,L+B,289,{align:'right'})}
    return d}

  /* ---------- Kasten auf der Seite ---------- */
  const datei=s=>s.replace(/[äöüÄÖÜß]/g,c=>({ä:'ae',ö:'oe',ü:'ue',Ä:'Ae',Ö:'Oe',Ü:'Ue',ß:'ss'})[c]);
  function arbeitsblatt(o){
    const ziel=document.getElementById('blatt');let stand;
    const neu=()=>{stand=o.test?{nummer:'Fassung '+(Mathe.fassung()+1),liste:Mathe.testAufgaben()}:{nummer:'Nr. '+Mathe.zuf(1000,9999),liste:[...o.aufgaben,...Mathe.training].map(f=>f())}};
    ziel.className='box blatt';
    ziel.innerHTML=(o.test?'<h2>Test zum Ausdrucken</h2><p>Du kannst den Test auch auf Papier schreiben: Lade ihn als PDF herunter und rechne ihn von Hand.':'<h2>Arbeitsblatt zum Ausdrucken</h2><p>Lade dir das Arbeitsblatt als PDF herunter und rechne die Aufgaben von Hand.')
      +' Unter den Aufgaben ist Platz zum Rechnen, die Lösungen stehen Schritt für Schritt am Ende auf eigenen Seiten. Mit „Zahlen austauschen“ bekommst du ein neues PDF mit anderen Zahlen.</p>';
    const kn=document.createElement('div');kn.className='knoepfe';const meld=document.createElement('p');meld.className='meld';meld.setAttribute('role','status');
    const lade=async wechsel=>{const b=[...kn.children];b.forEach(x=>{x.disabled=true});meld.textContent='Das PDF wird erstellt …';
      try{if(wechsel||!stand||o.test){if(o.test&&wechsel)Mathe.testWechseln();neu()}await vorbereiten();pdf(o,stand.liste,stand.nummer).save(datei(`${o.test?'Test':'Arbeitsblatt'} ${o.test?o.thema:o.titel} ${stand.nummer.replace('Nr. ','')}.pdf`));
        meld.textContent=`${wechsel?'Neue Zahlen, neues Blatt: ':''}${stand.nummer.startsWith('Nr')?'Blatt ':''}${stand.nummer} wurde heruntergeladen.`}
      catch(e){console.error(e);meld.textContent='Das PDF konnte nicht erstellt werden. Lade die Seite neu und versuche es noch einmal.'}
      b.forEach(x=>{x.disabled=false})};
    [['PDF herunterladen','',false],['Zahlen austauschen','sec',true]].forEach(([t,k,w])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=k;b.addEventListener('click',()=>lade(w));kn.append(b)});
    ziel.append(kn,meld)}
  Object.assign(Mathe,{arbeitsblatt,blattPdf:async(o,liste,nr)=>{await vorbereiten();return pdf(o,liste,nr)}});
})();
