/* Übungen mit direkter Kontrolle und Übungstests für Mathematik.
   Schreibweise in Texten: ~A = A mit Strich, _A = tiefgestellt, {a/b} = Bruch.
   Eine Aufgabe: {t:Titel, x:Text, f:[Felder], tipp, weg}. Statt einer Aufgabe kann auch eine Funktion stehen,
   die eine Aufgabe mit neuen Zufallszahlen liefert.
   Felder: {l:Beschriftung, a:Lösung, art:'p' (Wahrscheinlichkeit/Anteil) | 'n' (Zahl) | 'w' (Auswahl, o:[…], a:Nummer)}
   oder art:'L' (Lösungsmenge, a:[…]; Eingabe wie −3; 5 oder „keine“; k:[a,b,c] = Gleichung ax²+bx+c=0 zum Nachprüfen). tol = erlaubte Abweichung bei gerundeten Werten.
   Zusätzlich im Text: √{…} = Wurzel, ❴ ❵ = geschweifte Klammern, ‹SA′› = Strecke von S bis A′ (Strich darüber),
   ^x und ^{−2} = hochgestellt, _{0,8} = lang tiefgestellt, √^3{…} = dritte Wurzel.
   oder {tafel:[[…]], art} mit Zahlen; Eingabefelder stehen dort als {a:Lösung}. */
const Mathe=(()=>{
  const m=s=>String(s).replace(/(<strong>[a-f]\)<\/strong>) <\/p><p>/g,'$1 ').replace(/√\^(\w)\{/g,'<sup class="wi">$1</sup>√{').replace(/√\^(\w)/g,'<sup class="wi">$1</sup>√').replace(/\^\{([^{}]*)\}/g,(_,a)=>'⟦'+a.replace(/\//g,'⁄')+'⟧').replace(/\^(\w)/g,'⟦$1⟧').replace(/_\{([^{}]*)\}/g,'⦅$1⦆').replace(/\{((?:[^{}/])+)\/((?:[^{}])+)\}/g,(_,a,b)=>`<span class="br"><span>${m(a)}</span><span>${m(b)}</span></span>`)
    .replace(/√\{([^{}]*)\}/g,'√<span class="wz">$1</span>').replace(/❴/g,'{').replace(/❵/g,'}').replace(/_\//g,'<sub>/</sub>').replace(/_~(\w)/g,'<sub><span class="q">$1</span></sub>').replace(/_(\w)/g,'<sub>$1</sub>').replace(/~(\w)/g,'<span class="q">$1</span>').replace(/‹([^›]*)›/g,'<span class="q">$1</span>').replace(/′/g,"'").replace(/⟦/g,'<sup>').replace(/⟧/g,'</sup>').replace(/⁄/g,'/').replace(/⦅/g,'<sub>').replace(/⦆/g,'</sub>');
  const de=(x,n=4)=>String(+x.toFixed(n)).replace('.',',').replace('-','−');
  const pz=x=>{const v=+(x*100+1e-9).toFixed(1),genau=Math.abs(v-x*100)<1e-9;return(genau?'= ':'≈ ')+de(v,1)+' %'};
  /* Rechenwege Schritt für Schritt (Mathe.weg):
     R('2x + 6 = 0 | − 6','2x = −6 | : 2','x = −3') setzt die Zeilen untereinander: Gleichheitszeichen in einer Spalte, rechts nach dem Strich der Rechenschritt.
     P = erklärender Satz, A = Antwortsatz, T(b,Satz) = Teilaufgabe b mit Satz, an(l,z,n) = Zeilen für einen Anteil z/n. */
  const weg=(()=>{
    const R=(...z)=>'<div class="rech"><table>'+z.flat().filter(Boolean).map(t=>{const[g,op]=t.split(' | '),k=g.match(/^(.*?) ?([=≈]) (.*)$/)||[0,'','',g];return`<tr><td>${k[1]}</td><td>${k[2]}</td><td>${k[3]}</td><td>${op?`<b>|</b> ${op}`:''}</td></tr>`}).join('')+'</table></div>';
    const P=t=>`<p>${t}</p>`,A=t=>`<p class="antwort"><strong>Antwort:</strong> ${t}</p>`,T=(b,t='')=>`<p><strong>${b})</strong> ${t}</p>`;
    const glatt=(x,n=4)=>Math.abs(+x.toFixed(n)-x)<1e-9,ist=(x,n=4)=>(glatt(x,n)?'= ':'≈ ')+de(x,n);
    const an=(l,z,n)=>[`${l} = {${de(z)}/${de(n)}}`,ist(z/n),pz(z/n)];
    const plus=n=>n?(n<0?' − ':' + ')+de(Math.abs(n)):'',in_=n=>n<0?`(${de(n)})`:de(n),kl=(d,v='x')=>d?`(${v}${plus(-d)})`:v,gegen=d=>`${d>0?'+':'−'} ${de(Math.abs(d))}`;
    const L=(...a)=>`L = ❴${a.length?[...new Set(a)].sort((p,q)=>p-q).map(x=>de(x)).join('; '):'\u00a0'}❵`;
    // Linearfaktor null setzen: x − d = 0
    const nf=(d,v='x')=>d?[`${v}${plus(-d)} = 0 | ${gegen(d)}`,`${v} = ${de(d)}`]:[`${v} = 0`];
    const produkt=(r,s,v='x')=>P('Ein Produkt ist null, wenn einer der Faktoren null ist. Du setzt also beide Faktoren gleich null.')+R(nf(r,v))+R(nf(s,v));
    // Satz von Vieta: x² + px + q = 0 mit den Lösungen r und s
    const vieta=(r,s,v='x')=>P(`Gesucht sind zwei Zahlen mit dem Produkt ${de(r*s)} und der Summe ${de(-r-s)}. Das sind ${de(-r)} und ${de(-s)}.`)+R(`${in_(-r)} · ${in_(-s)} = ${de(r*s)}`,`${de(-r)} + ${in_(-s)} = ${de(-r-s)}`)+P('Damit schreibst du die Gleichung als Produkt.')
      +R(`${term(1,-r-s,r*s).replace(/x/g,v)} = 0`,`${kl(r,v)} · ${kl(s,v)} = 0`)+(r===s?P('Beide Klammern sind gleich, also gibt es nur eine Lösung.')+R(nf(r,v)):produkt(r,s,v))+R(L(r,s));
    // pq-Formel mit allen Zwischenschritten; ohne = Lösungsmenge weglassen
    const pq=(p,q,v='x',ohne)=>{const h=-p/2,D=h*h-q,w=Math.sqrt(D),P2=p<0?`({${de(p)}/2})`:`{${de(p)}/2}`,a=v+'_1_/_2',k=[`${a} = −{p/2} ± √{({p/2})² − q}`,`= −${P2} ± √{({${de(p)}/2})² − ${in_(q)}}`,`= ${de(h)} ± √{${de(h*h)}${plus(-q)}}`,`= ${de(h)} ± √{${de(D)}}`];
      const kopf=P(`Lies p und q mit ihren Vorzeichen ab: p = ${de(p)} und q = ${de(q)}. Setze sie in die pq-Formel ein.`);
      if(D<0)return kopf+R(k)+P('Unter der Wurzel steht eine negative Zahl. Daraus kannst du keine Wurzel ziehen.')+R(L());
      if(!D)return kopf+R(k,`= ${de(h)} ± 0`)+R(`${v} = ${de(h)}`)+(ohne?'':R(L(h)));
      const g=glatt(w),n=g?4:2,z=g?'=':'≈';
      return kopf+R(k,`${z} ${de(h)} ± ${de(w,n)}`)+R(`${v}_1 ${z} ${de(h)} + ${de(w,n)}`,`${z} ${de(h+w,n)}`)+R(`${v}_2 ${z} ${de(h)} − ${de(w,n)}`,`${z} ${de(h-w,n)}`)+(ohne||!g?'':R(L(h-w,h+w)))};
    // x² = n lösen, rechts die Wurzel
    const wurzel=(n,v='x')=>{const w=Math.sqrt(n),g=glatt(w),z=g?'=':'≈';return R(`${v}² = ${de(n)} | √`)+P('Es gibt eine positive und eine negative Lösung.')+(g?R(`${v}_1 = √{${de(n)}}`,`= ${de(w)}`)+R(`${v}_2 = −√{${de(n)}}`,`= ${de(-w)}`):R(`${v}_1 = √{${de(n)}}`,`${z} ${de(w,2)}`)+R(`${v}_2 = −√{${de(n)}}`,`${z} ${de(-w,2)}`))};
    // Verhältnisgleichung {x/c} = {n/d} lösen: beide Seiten mal c
    const vg=(c,n,d,v='x')=>{const q=n/d;return R(`{${v}/${de(c)}} = {${de(n)}/${de(d)}} | · ${de(c)}`,`${v} = {${de(n)}/${de(d)}} · ${de(c)}`,glatt(q)&&n%d!==0||q===Math.round(q)?`= ${de(q)} · ${de(c)}`:`= {${de(+(n*c).toFixed(6))}/${de(d)}}`,ist(q*c,2))};
    // Logarithmus berechnen: v = log_a(b), umgerechnet auf Basis 10
    const lo=(a,b,v='x')=>{const x=Math.log(b)/Math.log(a);return[`${v} = log_{${de(a)}}(${de(b)})`,`= {log(${de(b)})/log(${de(a)})}`,ist(x,2)]};
    // Trigonometrie: f = 'sin', 'cos' oder 'tan', w = Winkel in Grad; gesuchte Seite v oben oder unten im Bruch, Winkel aus zwei Seiten
    const tf=(f,w)=>Math[f](w*Math.PI/180),au=(f,x)=>Math['a'+f](x)*180/Math.PI;
    const oben=(f,w,n,v)=>R(`${f}(${de(w)}°) = {${v}/${de(n)}} | · ${de(n)}`,`${de(n)} · ${f}(${de(w)}°) = ${v}`,`${v} = ${de(n)} · ${f}(${de(w)}°)`,ist(n*tf(f,w),2));
    const unten=(f,w,z,v)=>R(`${f}(${de(w)}°) = {${de(z)}/${v}} | · ${v}`,`${v} · ${f}(${de(w)}°) = ${de(z)} | : ${f}(${de(w)}°)`,`${v} = {${de(z)}/${f}(${de(w)}°)}`,ist(z/tf(f,w),2));
    const winkel=(f,z,n,v='α')=>R(`${f}(${v}) = {${de(z)}/${de(n)}} | ${f}^{−1}`,`${v} = ${f}^{−1}({${de(z)}/${de(n)}})`,ist(au(f,z/n),1)+'°');
    // Satz des Pythagoras: Hypotenuse v aus zwei Katheten oder Kathete v aus Hypotenuse h und Kathete k
    const hyp=(v,a,b)=>R(`${v}² = ${de(a)}² + ${de(b)}²`,`${v}² = ${de(a*a+b*b)} | √`,`${v} = √{${de(a*a+b*b)}}`,ist(Math.hypot(a,b),2)),kath=(v,h,k)=>R(`${v}² = ${de(h)}² − ${de(k)}²`,`${v}² = ${de(h*h-k*k)} | √`,`${v} = √{${de(h*h-k*k)}}`,ist(Math.sqrt(h*h-k*k),2));
    // Kosinussatz: Seite v aus zwei Seiten und dem eingeschlossenen Winkel, Winkel v gegenüber von a aus drei Seiten
    const kosS=(v,b,c,w)=>{const q=b*b+c*c-2*b*c*tf('cos',w);let n=2;while(n<6&&Math.sqrt(+q.toFixed(n)).toFixed(2)!==Math.sqrt(q).toFixed(2))n++;return R(`${v}² = ${de(b)}² + ${de(c)}² − 2 · ${de(b)} · ${de(c)} · cos(${de(w)}°)`,`${v}² = ${de(b*b)} + ${de(c*c)} − ${de(2*b*c)} · cos(${de(w)}°)`,`${v}² ${ist(q,n)} | √`,`${v} = √{${de(q,n)}}`,ist(Math.sqrt(q),2))};
    const kosW=(v,a,b,c)=>{const s=b*b+c*c,l=a*a-s,n=2*b*c,q=-l/n,t=glatt(q,3)?de(q):(q<0?'−':'')+`{${de(Math.abs(l))}/${de(n)}}`;return R(`${de(a)}² = ${de(b)}² + ${de(c)}² − 2 · ${de(b)} · ${de(c)} · cos(${v})`,`${de(a*a)} = ${de(s)} − ${de(n)} · cos(${v}) | − ${de(s)}`,`${de(l)} = −${de(n)} · cos(${v}) | : (−${de(n)})`,`${t} = cos(${v}) | cos^{−1}`,`${v} = cos^{−1}(${t})`,ist(au('cos',q),1)+'°')};
    // Trigonometrische Funktionen: pi(z,n) = gekürztes Vielfaches z/n von π als Text, zweiS/zweiC = beide Winkel zu einem Sinus- oder Kosinuswert
    const pi=(z,n=1)=>{while(Math.abs(z-Math.round(z))>1e-9||Math.abs(n-Math.round(n))>1e-9){z*=10;n*=10}z=Math.round(z);n=Math.round(n);let a=Math.abs(z),b=n;while(b)[a,b]=[b,a%b];z/=a;n/=a;const k=(Math.abs(z)===1?'':Math.abs(z))+'π';return(z<0?'−':'')+(n===1?k:`{${k}/${n}}`)};
    const zweiS=v=>{const a=+au('sin',v).toFixed(1),neg=v<0;return R(`sin(α) = ${de(v)} | sin^{−1}`,`α_1 = sin^{−1}(${de(v)})`,ist(au('sin',v),1)+'°')+(neg?P('Dieser Winkel ist negativ. Zähle eine ganze Drehung dazu.')+R(`${de(a)}° + 360° = ${de(a+360,1)}°`)+P('Der zweite Punkt liegt gespiegelt auf der anderen Seite.')+R(`α_2 = 180° − (${de(a)}°)`,`= ${de(180-a,1)}°`):P('Der zweite Punkt liegt gespiegelt auf der linken Seite.')+R(`α_2 = 180° − ${de(a)}°`,`= ${de(180-a,1)}°`))};
    const zweiC=v=>{const a=+au('cos',v).toFixed(1);return R(`cos(α) = ${de(v)} | cos^{−1}`,`α_1 = cos^{−1}(${de(v)})`,ist(au('cos',v),1)+'°')+P('Der zweite Punkt liegt gespiegelt auf der anderen Seite der x-Achse.')+R(`α_2 = 360° − ${de(a)}°`,`= ${de(360-a,1)}°`)};
    // Periode aus b, b aus der Periode (Zahl oder Vielfaches von π), Umrechnen zwischen Gradmaß und Bogenmaß
    const periode=b=>R(`p = {2π/${de(b)}}`,...(pi(2,b)===`{2π/${de(b)}}`?[]:[`= ${pi(2,b)}`]),`≈ ${de(2*Math.PI/b,2)}`);
    const bAus=(p,mitPi,v='p')=>{const t=mitPi?pi(p):de(p),q=mitPi?2/p:2*Math.PI/p,e=`{2π/${t}}`;return R(`${v} = {2π/b}`,`${t} = {2π/b} | · b`,`${t} · b = 2π | : ${t}`,`b = ${e}`,...(mitPi?[ist(q,2)]:[...(pi(2,p)===e?[]:[`= ${pi(2,p)}`]),`≈ ${de(q,2)}`]))};
    const bogen=w=>R(`x = ${de(w)}° · {π/180°}`,`= ${pi(w,180)}`,`≈ ${de(w*Math.PI/180,2)}`),grad=(x,t=de(x))=>R(`α = ${t} · {180°/π}`,ist(x*180/Math.PI,1)+'°');
    // Mittellinie d und Amplitude a aus größtem und kleinstem Wert
    const mitte=(g,k)=>R(`d = {${de(g)} + ${in_(k)}/2}`,`= {${de(g+k)}/2}`,`= ${de((g+k)/2)}`),ampl=(g,k)=>R(`a = {${de(g)} − ${in_(k)}/2}`,`= {${de(g-k)}/2}`,`= ${de((g-k)/2)}`);
    return{pi,zweiS,zweiC,periode,bAus,bogen,grad,mitte,ampl,tf,au,oben,unten,winkel,hyp,kath,kosS,kosW,vg,lo,R,P,A,T,an,ist,plus,in_,kl,gegen,L,nf,produkt,vieta,pq,wurzel}})();
  const zuf=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  // Eingabe lesen: 3/12, 0,25, 25 %, 25% oder 1.000, auch Vielfache von π wie 3π/4 oder 2pi
  function lesen(s){
    let t=s.replace(/[\s=≈]/g,'').replace(/−/g,'-');if(!t)return null;
    const proz=/%$/.test(t);t=t.replace(/%$/,'').replace(/prozent$/i,'');
    const zahl=q=>{const p=q.match(/^(.*?)\*?(?:π|pi)$/i);if(p)return/^[+-]?$/.test(p[1])?+(p[1]+1)*Math.PI:zahl(p[1])*Math.PI;if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(q))q=q.replace(/\./g,'');q=q.replace(',','.');return/^[+-]?(\d+\.?\d*|\.\d+)$/.test(q)?+q:NaN};
    const b=t.split(/[\/:]/);let v=b.length===2?zahl(b[0])/zahl(b[1]):b.length===1?zahl(t):NaN;
    return{v:proz?v/100:v,proz,bruch:b.length===2}}
  // Lösungsmenge lesen: „−3; 5“, „x1 = −3 und x2 = 5“, „{−3; 5}“, „keine“
  function menge(f,s){
    if(!s.trim())return[null,'Hier fehlt noch eine Eingabe.'];
    const t=s.replace(/^\s*L\s*=/i,'').replace(/[{}]/g,' ').trim(),leer=!t||/^(keine|leer|∅)/i.test(t);
    if(leer)return f.a.length?[false,'Es gibt mindestens eine Lösung.']:[true,'Richtig!'];
    if(!/[;]|und|oder/i.test(t)&&/,\s*[-−]|,\s+\d|\d,\d+,/.test(t))return[null,'Trenne die Lösungen mit einem Semikolon, zum Beispiel −2; 5.'];
    const v=t.replace(/(x\s*=\s*)?±\s*([\d.,\/]+)/g,'-$2;$2').split(/;|und|oder/i).map(q=>q.replace(/^\s*x?_?[12₁₂]?\s*=/i,'').trim()).filter(Boolean).map(q=>(lesen(q)||{v:NaN}).v);
    if(!v.length||v.some(q=>!isFinite(q)))return[null,'Das kann ich nicht lesen. Schreibe zum Beispiel −2; 5 oder „keine“.'];
    if(!f.a.length)return[false,'Das stimmt noch nicht. Mach die Probe.'];
    const nah=(p,q)=>Math.abs(p-q)<=(f.tol||1e-6),da=f.a.filter(a=>v.some(q=>nah(a,q))).length,zuviel=v.some(q=>!f.a.some(a=>nah(a,q)));
    if(da===f.a.length&&!zuviel)return[true,'Richtig!'];
    if(da===f.a.length)return[false,'Da ist eine Zahl zu viel dabei.'];
    if(da)return[false,zuviel?'Eine Zahl stimmt, die andere noch nicht.':'Diese Zahl stimmt, es fehlt aber noch eine.'];
    const k=t.split(',').map(q=>(lesen(q)||{v:NaN}).v);if(k.length===2&&f.a.length===2&&k.every(q=>f.a.some(a=>nah(a,q))))return[null,'Trenne die Lösungen mit einem Semikolon, zum Beispiel −2; 5.'];
    if(f.a.every(a=>v.some(q=>nah(-a,q))))return[false,'Achte auf die Vorzeichen.'];
    return[false,'Das stimmt noch nicht. Mach die Probe.']}
  // Ergebnis: [richtig?, Meldung]
  function pruefen(f,s){
    if(f.art==='w')return s===''?[null,'Wähle eine Antwort aus.']:+s===f.a?[true,'Richtig!']:[false,'Das passt noch nicht.'];
    if(f.art==='L')return menge(f,s);
    const e=lesen(s);if(!e)return[null,'Hier fehlt noch eine Eingabe.'];
    if(!isFinite(e.v))return[null,'Das kann ich nicht lesen. Schreibe zum Beispiel '+(f.art==='n'?'−3 oder 2,5.':'3/8, 0,375 oder 37,5 %.')];
    const d=Math.abs(e.v-f.a);
    if(f.art==='p'){
      if(d<=(e.bruch?1e-6:.00051))return[true,'Richtig!'];
      if(!e.proz&&!e.bruch&&Math.abs(e.v/100-f.a)<=.00051)return[false,'Fast! Dir fehlt das Prozentzeichen: Schreibe '+de(e.v)+' %.'];
      if(d<.0055&&!e.bruch)return[false,'Fast! Runde genauer, in Prozent auf eine Nachkommastelle.'];
      return[false,'Das stimmt noch nicht.']}
    return d<=(f.tol||1e-6)?[true,'Richtig!']:[false,'Das stimmt noch nicht.']}

  // Bilder zu den Aufgaben
  const tafelText=(z)=>'<div class="breit"><table class="vft">'+z.map((r,i)=>'<tr>'+r.map((v,j)=>i&&j?`<td>${m(v)}</td>`:`<th>${m(v)}</th>`).join('')+'</tr>').join('')+'</table></div>';
  function saeulen(o){const Y=v=>250-(v-o.von)/(o.bis-o.von)*210;let g='';
    for(let v=o.von;v<=o.bis+1e-9;v+=o.schritt)g+=`<path d="M64 ${Y(v)}H520" stroke="currentColor" opacity=".25"/><text x="56" y="${Y(v)+6}" text-anchor="end">${v}</text>`;
    o.werte.forEach((v,i)=>{const x=92+i*(420/o.werte.length),b=260/o.werte.length;g+=`<rect x="${x}" y="${Y(v)}" width="${b}" height="${250-Y(v)}" fill="var(--chem)" stroke="currentColor" stroke-width="1.5"/><text x="${x+b/2}" y="${Y(v)-7}" text-anchor="middle" font-weight="700">${v}</text><text x="${x+b/2}" y="274" text-anchor="middle">${o.namen[i]}</text>`});
    return`<svg class="bild" viewBox="0 0 540 290" role="img" aria-label="${o.alt}">${g}<path d="M64 24V250H528" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>`}
  // Term a·x² + b·x + c als Text
  function term(a,b,c){const g=(k,x,erst)=>k?((k<0?(erst?'−':' − '):erst?'':' + ')+(Math.abs(k)===1&&x?'':de(Math.abs(k)))+x):'';const t=g(a,'x²',true);return(t+g(b,'x',!t)+g(c,'',!t&&!b))||'0'}
  // Koordinatensystem mit Graphen: x,y = Bereiche, k = Liste aus [a,b,c], fn = Liste aus [Funktion, Farbe 0/1], nx/ny = Achsennamen, punkte = [[x,y,Text]]
  function graph(o){const[xa,xb]=o.x,[ya,yb]=o.y,B=540,u=(B-20)/(xb-xa),v=o.v?u*o.v:u,H=(yb-ya)*v+20,X=a=>10+(a-xa)*u,Y=b=>10+(yb-b)*v,sy=o.sy||1,id='g'+(++gnr);let g='',z='';
    for(let a=Math.ceil(xa);a<=xb;a++){g+=`<path d="M${X(a)} 10V${H-10}" stroke="currentColor" opacity=".18"/>`;if(a&&a<xb)z+=`<text x="${X(a)}" y="${Y(0)+20}" text-anchor="middle">${o.xl?o.xl(a):de(a)}</text>`}
    for(let b=Math.ceil(ya/sy)*sy;b<=yb;b+=sy){g+=`<path d="M10 ${Y(b)}H${B-10}" stroke="currentColor" opacity=".18"/>`;if(b&&b<yb)z+=`<text x="${X(0)-7}" y="${Y(b)+6}" text-anchor="end">${de(b)}</text>`}
    g+=`<path d="M10 ${Y(0)}H${B-4}M${X(0)} ${H-10}V4M${B-12} ${Y(0)-6}l8 6l-8 6M${X(0)-6} 12l6-8l6 8" fill="none" stroke="currentColor" stroke-width="2"/><text x="${B-14}" y="${Y(0)-10}">${o.nx||'x'}</text><text x="${X(0)+10}" y="18">${o.ny||'y'}</text>`;
    let q='';(o.fn||[]).forEach(([f,i])=>{let d='';for(let j=0;j<=160;j++){const x=xa+(xb-xa)*j/160,y=f(x);if(y<ya-1||y>yb+(yb-ya))continue;d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1)}q+=`<path d="${d}" fill="none" stroke="${['var(--chem)','currentColor'][i]}" stroke-width="3.5"/>`});(o.k||[]).forEach(([a,b,c],i)=>{let d='';for(let j=0;j<=120;j++){const x=xa+(xb-xa)*j/120;d+=(j?'L':'M')+X(x).toFixed(1)+' '+Y(a*x*x+b*x+c).toFixed(1)}q+=`<path d="${d}" fill="none" stroke="${['var(--chem)','currentColor'][i]}" stroke-width="3.5"/>`});
    (o.fig||[]).forEach(([p,f,n])=>{const w=['var(--chem)','currentColor'][f],mx=p.reduce((a,c)=>a+c[0],0)/p.length,my=p.reduce((a,c)=>a+c[1],0)/p.length;q+=`<path d="${[...p,p[0]].map(([a,b],i)=>(i?'L':'M')+X(a).toFixed(1)+' '+Y(b).toFixed(1)).join('')}" fill="none" stroke="${w}" stroke-width="3.5"/>`;
      p.forEach(([a,b],i)=>{const l=Math.hypot(a-mx,b-my)||1;q+=`<circle cx="${X(a).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="4.5" fill="${w}"/>`;z+=`<text x="${(X(a)+(a-mx)/l*19).toFixed(1)}" y="${(Y(b)-(b-my)/l*19+6).toFixed(1)}" text-anchor="middle" font-weight="700">${n[i]}</text>`})});
    (o.punkte||[]).forEach(([a,b,t])=>{q+=`<circle cx="${X(a)}" cy="${Y(b)}" r="6" fill="var(--chem)"/><text x="${X(a)+10}" y="${Y(b)-8}">${t||''}</text>`});
    return`<svg class="bild" viewBox="0 0 ${B} ${H.toFixed(0)}" role="img" aria-label="${o.alt}"><clipPath id="${id}"><rect x="10" y="10" width="${B-20}" height="${(H-20).toFixed(0)}"/></clipPath>${g}<g clip-path="url(#${id})">${q}</g><g style="paint-order:stroke;stroke:var(--bg2);stroke-width:4px">${z}</g></svg>`}
  let gnr=0;
  // Sinusgraphen: k = Liste aus [a, b, d, Farbe, c] für a·sin(b·(x−c))+d; ohne o.zahl ist die x-Achse in Schritten von π/2 beschriftet
  function sinus(k,o={}){const s=o.zahl?1:Math.PI/2,xl=a=>{const n=Math.abs(a),v=a<0?'−':'';return v+(n%2?`${n===1?'':n}π/2`:`${n===2?'':n/2}π`)},g=Math.max(...k.map(q=>(q[2]||0)+Math.abs(q[0]))),h=Math.min(...k.map(q=>(q[2]||0)-Math.abs(q[0])));
    const[x0,x1]=o.x||[0,4.6];return graph({x:[x0-(x1-x0)*.09,x1],y:o.y||[Math.min(h,0)-.6,Math.max(g,0)+.8],v:o.v||1,sy:o.sy,nx:o.nx,ny:o.ny,xl:o.zahl?a=>a<x0?'':de(a):xl,fn:k.map(([a,b,d=0,f=0,c=0])=>[x=>x<x0-1e-9?1e9:a*Math.sin(b*(x*s-c))+d,f]),punkte:o.punkte,alt:o.alt||'Graph einer Sinusfunktion'})}
  // Einheitskreis mit Zeiger beim Winkel w (Grad): txt = Winkelbeschriftung, lot = Sinus und Kosinus einzeichnen, hoehe / breite = waagerechte / senkrechte Hilfslinie
  function kreis(w,o={}){const X=270,Y=148,R=112,q=(a,k=1)=>[X+R*k*Math.cos(a*Math.PI/180),Y-R*k*Math.sin(a*Math.PI/180)],b=(a,e,r)=>{let d='';const n=Math.max(4,Math.round(Math.abs(e-a)/6));for(let i=0;i<=n;i++){const p=q(a+(e-a)*i/n,r/R);d+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}return d};
    let g=`<path d="M${X-150} ${Y}H${X+150}M${X} ${Y+140}V8M${X+142} ${Y-6}l8 6l-8 6M${X-6} 16l6-8l6 8" fill="none" stroke="currentColor" stroke-width="2"/><path d="${b(0,360,R)}" fill="none" stroke="currentColor" stroke-width="2.5"/>`,z=wort('1',X+R+10,Y+14)+wort('−1',X-R-14,Y+14)+wort('1',X+12,Y-R-10)+wort('−1',X+16,Y+R+12)+wort('x',X+146,Y-18)+wort('y',X+18,12);
    if(o.hoehe!=null)g+=strecke([X-140,Y-R*o.hoehe],[X+140,Y-R*o.hoehe],'var(--chem)',2.5);if(o.breite!=null)g+=strecke([X+R*o.breite,14],[X+R*o.breite,Y+134],'var(--chem)',2.5);
    if(w!=null){const P=q(w);if(o.lot)g+=strecke([P[0],Y],P,'var(--chem)',4)+strecke([X,Y],[P[0],Y],'var(--chem)',4);g+=strecke([X,Y],P,'currentColor',3.5)+`<path d="${b(0,w,30)}" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="${P[0].toFixed(1)}" cy="${P[1].toFixed(1)}" r="5" fill="currentColor"/>`;const m=q(w/2,56/R),e=q(w,1.17);z+=wort(o.txt,m[0],m[1])+wort('P',e[0],e[1])}
    return`<svg class="bild" data-breit="96" viewBox="0 0 540 296" role="img" aria-label="${o.alt||'Einheitskreis mit einem Zeiger zum Punkt P'}">${g}${halo(z)}</svg>`}
  // Bausteine für Strahlensatzfiguren: Text mit weißem Rand, Maßpfeil
  const halo=t=>`<g style="paint-order:stroke;stroke:var(--bg2);stroke-width:5px">${t}</g>`,wort=(t,x,y,a='middle')=>t?`<text x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}" text-anchor="${a}" font-weight="${/^[a-zA-Zα-ω]'?$/.test(t)?700:400}">${t}</text>`:'';
  const strecke=(p,q,f='currentColor',w=2.5)=>`<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="${f}" stroke-width="${w}" fill="none"/>`;
  /* Strahlensatzfigur als Skizze (nicht maßstabsgetreu). k = Verhältnis der langen zur kurzen Strecke, art 'V' (S außen) oder 'X' (S in der Mitte), senk = Parallelen senkrecht.
     m = Beschriftungen {sa,aa,sa2,sb,bb,sb2,ab,ab2}; sa2 und sb2 stehen an einem Maßpfeil für die ganze Strecke; namen:false lässt A, B, A', B' weg */
  function strahl(o){const M=o.m||{},auf=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],mitte=(p,q)=>auf(p,q,.5),pk=(p,n,dx,dy)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="currentColor"/>`+(n?`<text x="${(p[0]+dx).toFixed(1)}" y="${(p[1]+dy).toFixed(1)}" text-anchor="middle" font-weight="700">${n}</text>`:'');
    const N=o.namen===false?['','','','']:['A','B',"A'","B'"];let g='',z='',S,A,B,C,D,H;
    if(o.art==='X'){const q=Math.max(.55,Math.min(.95,o.k));S=[285,140];A=[80,240];B=[80,o.senk?52:70];if(o.senk){A=[80,225]}C=auf(A,S,1+q);D=auf(B,S,1+q);H=280;
      g+=strecke(auf(A,C,-.05),auf(A,C,1.06))+strecke(auf(B,D,-.05),auf(B,D,1.06))+strecke(auf(A,B,-.14),auf(A,B,1.14),'var(--chem)',3.5)+strecke(auf(C,D,-.2),auf(C,D,1.2),'var(--chem)',3.5);
      const t=(p,q,w,dy)=>{const c=mitte(p,q);z+=wort(w,c[0],c[1]+dy)};t(S,A,M.sa,24);t(S,C,M.sa2,-24);t(S,B,M.sb,-24);t(S,D,M.sb2,24);z+=wort(M.ab,70,mitte(A,B)[1],'end')+wort(M.ab2,C[0]+10,mitte(C,D)[1],'start');
      g+=pk(A,N[0],-16,N[0]?-8:0)+pk(B,N[1],-16,18)+pk(C,N[2],18,20)+pk(D,N[3],18,-8)+pk(S,'S',0,-14)}
    else{const q=Math.max(1.45,Math.min(2.3,o.k));S=[40,235];C=[430,235];D=[o.senk?430:372,48];A=auf(S,C,1/q);B=auf(S,D,1/q);H=M.sa2?300:272;
      g+=strecke(S,auf(S,C,1.12))+strecke(S,auf(S,D,1.1))+strecke(auf(A,B,o.senk?0:-.18),auf(A,B,o.senk?1:1.3),'var(--chem)',3.5)+strecke(auf(C,D,o.senk?0:-.1),auf(C,D,o.senk?1:1.16),'var(--chem)',3.5);
      z+=wort(M.sa,mitte(S,A)[0],254)+wort(M.aa,mitte(A,C)[0],254);const L=Math.hypot(D[0]-S[0],D[1]-S[1]),n=[(D[1]-S[1])/L,-(D[0]-S[0])/L],neb=(p,d)=>[p[0]+n[0]*d,p[1]+n[1]*d],an=(w,p,d)=>{const c=neb(p,d);z+=wort(w,c[0],c[1])};an(M.sb,mitte(S,B),22);an(M.bb,mitte(B,D),22);
      const pfeil=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l*9,(q[1]-p[1])/l*9],sp=(r,s)=>strecke(r,[r[0]+s*u[0]-u[1]*.5,r[1]+s*u[1]+u[0]*.5],'currentColor',1.5)+strecke(r,[r[0]+s*u[0]+u[1]*.5,r[1]+s*u[1]-u[0]*.5],'currentColor',1.5);return strecke(p,q,'currentColor',1.5)+sp(p,1)+sp(q,-1)};
      if(M.sa2){g+=pfeil([S[0],280],[C[0],280]);z+=wort(M.sa2,235,280)}if(M.sb2){const p=neb(S,46),r=neb(D,46);g+=pfeil(p,r);z+=wort(M.sb2,...mitte(p,r))}
      z+=wort(M.ab,mitte(A,B)[0]+(o.senk?9:12),mitte(A,B)[1]+6,'start')+wort(M.ab2,mitte(C,D)[0]+(o.senk?9:12),mitte(C,D)[1],'start');
      g+=pk(S,'S',-16,6)+pk(A,N[0],12,-9)+pk(B,N[1],15,16)+pk(C,N[2],15,-9)+pk(D,N[3],18,16)}
    const oben=M.sb2&&o.art!=='X'?-26:0;return`<svg class="bild" data-breit="108" viewBox="0 0 540 ${H-oben}" role="img" aria-label="${o.alt||'Strahlensatzfigur mit den angegebenen Maßen'}">${verschiebe(g+halo(z),-oben)}</svg>`}
  // alles um dy nach unten rücken, ohne transform (das Arbeitsblatt kennt nur einfache Formen)
  const verschiebe=(t,dy)=>dy?t.replace(/ d="([^"]*)"/g,(_,d)=>` d="${d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g,(_,b,x,y)=>b+x+' '+(+y+dy).toFixed(1))}"`).replace(/ (cy|y)="(-?[\d.]+)"/g,(_,a,y)=>` ${a}="${(+y+dy).toFixed(1)}"`):t;
  // Zwei ähnliche Dreiecke nebeneinander: klein und gross = [unten, rechts, links] als Beschriftung
  function paar(klein,gross,alt){let g='',z='';const d=(x,k,l,f)=>{const P=[[x,220],[x+150*k,220],[x+55*k,220-125*k]];g+=strecke(P[0],P[1],f,3.5)+strecke(P[1],P[2],f,3.5)+strecke(P[2],P[0],f,3.5);z+=wort(l[0],x+75*k,242)+wort(l[1],x+102*k+12,220-62*k-4,'start')+wort(l[2],x+27*k-12,220-62*k-4,'end')};
    d(60,.9,klein,'var(--chem)');d(300,1.4,gross,'currentColor');return`<svg class="bild" data-breit="108" viewBox="0 0 580 262" role="img" aria-label="${alt||'Zwei ähnliche Dreiecke mit den angegebenen Seitenlängen'}">${g}${halo(z)}</svg>`}
  /* Dreieck als Skizze: P = [A, B, C] in beliebigen Einheiten (y nach oben), s = [a, b, c] Seitenbeschriftung, w = [α, β, γ] Winkelbeschriftung, recht = Ecke mit rechtem Winkel (0 bis 2),
     n = Namen der Ecken, hoehe = Beschriftung der Höhe von C auf AB (mit p, q für die beiden Stücke), blau = Nummern der blauen Seiten */
  function dreieck(o){const xs=o.P.map(p=>p[0]),ys=o.P.map(p=>p[1]),x0=Math.min(...xs),y1=Math.max(...ys),br=Math.max(...xs)-x0,ho=y1-Math.min(...ys),f=Math.min(330/br,190/ho),B=540,rx=(B-br*f)/2,H=ho*f+76;
    const P=o.P.map(([x,y])=>[rx+(x-x0)*f,36+(y1-y)*f]),M=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3],n=o.n||['A','B','C'];let g='',z='';
    const bogen=(E,U,V,r,t,re)=>{const a=Math.atan2(U[1]-E[1],U[0]-E[0]);let b=Math.atan2(V[1]-E[1],V[0]-E[0])-a;while(b>Math.PI)b-=2*Math.PI;while(b<-Math.PI)b+=2*Math.PI;let d='';for(let i=0;i<=14;i++)d+=(i?'L':'M')+(E[0]+Math.cos(a+b*i/14)*r).toFixed(1)+' '+(E[1]+Math.sin(a+b*i/14)*r).toFixed(1);
      g+=`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/>`;const m=a+b/2,k=re?r*.55:Math.max(r+12+t.length*3.4,Math.min(120,11/Math.sin(Math.abs(b)/2))),q=[E[0]+Math.cos(m)*k,E[1]+Math.sin(m)*k];if(re)g+=`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.2" fill="currentColor"/>`;else z+=wort(t,q[0],q[1])};
    [[1,2],[2,0],[0,1]].forEach(([i,j],k)=>{const blau=(o.blau||[]).includes(k);g+=strecke(P[i],P[j],blau?'var(--chem)':'currentColor',blau?4:3);const t=(o.s||[])[k];if(!t)return;const m=[(P[i][0]+P[j][0])/2,(P[i][1]+P[j][1])/2],l=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);let q=[(P[j][1]-P[i][1])/l,-(P[j][0]-P[i][0])/l];if((m[0]-M[0])*q[0]+(m[1]-M[1])*q[1]<0)q=[-q[0],-q[1]];
      const e=Math.abs(q[0])<.35?'middle':q[0]>0?'start':'end';z+=wort(t,m[0]+q[0]*(e==='middle'?0:12),m[1]+q[1]*(e==='middle'?20:14),e)});
    P.forEach((p,i)=>{const U=P[(i+1)%3],V=P[(i+2)%3],t=(o.w||[])[i];if(o.recht===i)bogen(p,U,V,26,'',true);else if(t)bogen(p,U,V,t.length>2?36:32,t);const l=Math.hypot(p[0]-M[0],p[1]-M[1]);if(n[i])z+=wort(n[i],p[0]+(p[0]-M[0])/l*17,p[1]+(p[1]-M[1])/l*17)});
    if(o.hoehe){const F=[P[2][0],P[0][1]];g+=strecke(P[2],F,'var(--chem)',3);z+=wort(o.hoehe,F[0]+(o.hs==='l'?-9:9),(P[2][1]+F[1])/2+8,o.hs==='l'?'end':'start');bogen(F,P[1],P[2],20,'',true)}
    return`<svg class="bild" data-breit="96" viewBox="0 0 ${B} ${H.toFixed(0)}" role="img" aria-label="${o.alt||'Dreieck mit den angegebenen Größen'}">${g}${halo(z)}</svg>`}
  // rechtwinkliges Dreieck wie im Video: A links unten, rechter Winkel bei C rechts unten, B darüber; al = Winkel bei A in Grad (nur für die Zeichnung)
  const rechtw=(al,o={})=>{const w=Math.max(24,Math.min(62,al))*Math.PI/180;return dreieck({recht:2,...o,P:[[0,0],[Math.cos(w),Math.sin(w)],[Math.cos(w),0]]})};
  // beliebiges Dreieck aus b, c und dem Winkel bei A: A links, B rechts, C oben
  const dreieckSws=(b,c,al,o={})=>dreieck({...o,P:[[0,0],[c,0],[b*Math.cos(al*Math.PI/180),b*Math.sin(al*Math.PI/180)]]});
  function baum(o){const svg=(s,x,y,a)=>{ // kleine Formelsetzung im SVG
      const strich=s.startsWith('~'),t=strich?s.slice(1):s;return`<text x="${x}" y="${y}" text-anchor="${a}" font-weight="700"${strich?' text-decoration="overline"':''}>${t}</text>`};
    const A=[140,400],B=[70,210,330,470];let g='';const ast=(x1,y1,x2,y2,t)=>{g+=`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" stroke-width="2"/>`;const l=x2<x1;g+=svg(t,(x1+x2)/2+(l?-12:12),(y1+y2)/2+2,l?'end':'start')};
    const kn=(x,y,t)=>{g+=`<circle cx="${x}" cy="${y}" r="19" fill="var(--bg2)" stroke="currentColor" stroke-width="2"/>`+svg(t,x,y+6,'middle')};
    A.forEach((x,i)=>ast(270,16,x,100,o.p[i]));B.forEach((x,i)=>ast(A[i>>1],100,x,210,o.p[2+i]));A.forEach((x,i)=>kn(x,100,o.n[i]));B.forEach((x,i)=>kn(x,210,o.n[2+i%2]));
    return`<svg class="bild" viewBox="0 0 540 236" role="img" aria-label="Zweistufiges Baumdiagramm">${g}</svg>`}

  // Felder einer Aufgabe aufbauen; liefert Liste {f,ein,meld}
  let nr=0;
  function felder(a,ziel){const liste=[];
    for(const[i,f]of a.f.entries()){const nummer=a.f.length>1?`<strong>${'abcdefgh'[i]})</strong> `:''; // a), b), c) wie im Rechenweg
      if(f.tafel){const box=document.createElement('div');box.className='breit';let h=(nummer?`<p>${nummer}Fülle die Tafel aus.</p>`:'')+'<table class="vft">';const q=[];
        f.tafel.forEach((r,i)=>{h+='<tr>';r.forEach((v,j)=>{if(!i||!j)h+=`<th>${m(v)}</th>`;else if(typeof v==='object'){q.push([v,f.tafel[i][0],f.tafel[0][j]]);h+='<td><input type="text" autocomplete="off" autocapitalize="off"></td>'}else h+=`<td>${m(v)}</td>`});h+='</tr>'});
        box.innerHTML=h+'</table>';ziel.append(box);const meld=document.createElement('p');meld.className='meld';meld.setAttribute('role','status');ziel.append(meld);
        box.querySelectorAll('input').forEach((ein,k)=>{const w=t=>t.replace('~','nicht ');ein.setAttribute('aria-label',`Zeile ${w(q[k][1])}, Spalte ${w(q[k][2])}`);liste.push({f:{art:f.art,a:q[k][0].a},ein,meld,tafel:true})});continue}
      const d=document.createElement('div');d.className='feld';const id='f'+(++nr);
      d.innerHTML=`<label for="${id}">${nummer}${m(f.l)}</label>`+(f.art==='w'?`<select id="${id}"><option value="">bitte wählen</option>${f.o.map((o,i)=>`<option value="${i}">${o}</option>`).join('')}</select>`:`<input id="${id}" type="text" autocomplete="off" autocapitalize="off">`)+'<span class="meld" role="status"></span>';
      if(f.art==='w'&&f.o.some(o=>o.length>30||/[_~{‹^]/.test(o))){ // lange Antworten zum Antippen statt im Auswahlmenü
        const sel=d.querySelector('select'),g=document.createElement('div');g.className='wahl';g.setAttribute('role','radiogroup');g.setAttribute('aria-label',d.querySelector('label').textContent);d.classList.add('lang');sel.hidden=true;
        f.o.forEach((o,i)=>{const l=document.createElement('label');l.innerHTML=`<input type="radio" name="${id}"> <span>${m(o)}</span>`;l.firstChild.addEventListener('change',()=>{sel.value=i;sel.classList.remove('gut','falsch')});g.append(l)});sel.after(g)}
      ziel.append(d);liste.push({f,ein:d.querySelector('select,input'),meld:d.querySelector('.meld')})}
    return liste}
  function auswerten(liste){let ok=0,offen=0;const tm=new Map();
    for(const q of liste){const[r,t]=pruefen(q.f,q.ein.value);q.ein.classList.toggle('gut',r===true);q.ein.classList.toggle('falsch',r===false);q.ein.setAttribute('aria-invalid',r===false);
      if(r)ok++;if(r===null)offen++;
      if(q.tafel){const e=tm.get(q.meld)||[0,0,0];e[0]++;if(r)e[1]++;if(r===null)e[2]++;tm.set(q.meld,e)}else{q.meld.textContent=t;q.meld.className='meld '+(r?'ja':'nein')}}
    for(const[el,[n,r,o]]of tm){el.textContent=r===n?'Alle Felder sind richtig!':`${r} von ${n} Feldern sind richtig.`+(o?' Einige Felder sind noch leer.':'');el.className='meld '+(r===n?'ja':'nein')}
    return{ok,offen,alle:ok===liste.length}}
  const knopf=(t,k,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(k)b.className=k;b.addEventListener('click',fn);return b};
  const kasten=(k,h)=>{const d=document.createElement('div');d.className=k;d.innerHTML=h;return d};

  const training=[]; // Zufallsaufgaben der Seite, auch für das Arbeitsblatt
  function uebungen(id,aufgaben){training.push(...aufgaben.filter(a=>typeof a==='function'));const ziel=document.getElementById(id),stand=document.createElement('p');stand.className='stand';stand.setAttribute('role','status');ziel.append(stand);
    const fest=aufgaben.filter(a=>typeof a!=='function').length,fertig=new Set();const zeig=()=>{stand.textContent=fertig.size===fest?`Super, du hast alle ${fest} Aufgaben gelöst!`:`${fertig.size} von ${fest} Aufgaben gelöst`};zeig();
    aufgaben.forEach((q,i)=>{const karte=document.createElement('section');karte.className='ueb';ziel.append(karte);
      const bau=()=>{const a=typeof q==='function'?q():q;let versuche=0;karte.className='ueb';karte.innerHTML=`<h3>${typeof q==='function'?'Training':'Aufgabe '+(i+1)}: ${a.t}</h3>${m2(a.x)}`;
        const L=felder(a,karte),kn=document.createElement('div');kn.className='knoepfe';
        const weg=kasten('weg',`<p><strong>Rechenweg</strong></p>${m2(a.weg)}`),tipp=kasten('tipp',`<p><strong>Tipp:</strong> ${m(a.tipp)}</p>`);weg.hidden=tipp.hidden=true;
        const zeigWeg=knopf('Rechenweg zeigen','sec',()=>{weg.hidden=!weg.hidden;zeigWeg.textContent=weg.hidden?'Rechenweg zeigen':'Rechenweg ausblenden'});zeigWeg.hidden=true;
        const los=()=>{const e=auswerten(L);if(e.offen<L.length&&!e.alle)versuche++;if(e.alle){karte.classList.add('fertig');if(typeof q!=='function'){fertig.add(i);zeig()}}else karte.classList.remove('fertig');if(e.alle||versuche>1)zeigWeg.hidden=false};
        kn.append(knopf('Kontrollieren','',los),knopf('Tipp','sec',()=>{tipp.hidden=!tipp.hidden}),zeigWeg);if(typeof q==='function')kn.append(knopf('Neue Zahlen','sec',bau));
        L.forEach(l=>l.ein.addEventListener('keydown',ev=>{if(ev.key==='Enter')los()}));
        karte.append(kn,tipp,weg,kasten('nur-lehrer weg',`<p><strong>Lösung</strong></p>${m2(a.weg)}`))};bau()})}
  const m2=s=>{const t=m(s);return/^<(p|div|svg|table)/.test(t)?t:`<p>${t}</p>`};

  /* Übungstest: Rückmeldung erst nach dem Abgeben. varianten(v) liefert die Aufgaben der Fassung v (0, 1, …), jede mit thema:[Name,Link] */
  let fassung,testAufgaben,testWechseln;
  function test(id,anzahl,varianten){const ziel=document.getElementById(id);let v=0;fassung=()=>v;testAufgaben=()=>varianten(v);testWechseln=()=>{v=(v+1)%anzahl;bau()};
    const bau=()=>{ziel.innerHTML='';const A=varianten(v);const alle=A.map((a,i)=>{const k=document.createElement('section');k.className='ueb';k.innerHTML=`<h3>Aufgabe ${i+1}: ${a.t}</h3>${m2(a.x)}`;ziel.append(k);const L=felder(a,k);k.querySelector('h3').insertAdjacentHTML('beforeend',` <small>(${L.length} ${L.length===1?'Punkt':'Punkte'})</small>`);const w=kasten('weg',`<p><strong>Rechenweg</strong></p>${m2(a.weg)}`);w.hidden=true;k.append(w,kasten('nur-lehrer weg',`<p><strong>Lösung</strong></p>${m2(a.weg)}`));return{a,k,L,w}});
      const ende=document.createElement('section');ende.className='ueb ergebnis';ende.setAttribute('role','status');ende.innerHTML='<p>Prüfe deine Antworten noch einmal. Nach dem Abgeben kannst du nichts mehr ändern.</p>';let gewarnt=false;
      const ab=knopf('Test abgeben','',()=>{const leer=alle.flatMap(q=>q.L).filter(l=>!l.ein.value.trim()).length;
        if(leer&&!gewarnt){gewarnt=true;ende.querySelector('p').textContent=`Es ${leer===1?'ist noch 1 Feld':'sind noch '+leer+' Felder'} leer. Wenn du trotzdem abgeben möchtest, tippe noch einmal auf „Test abgeben“.`;return}
        let p=0,n=0;const th=new Map();for(const q of alle){const e=auswerten(q.L);p+=e.ok;n+=q.L.length;q.L.forEach(l=>{l.ein.disabled=true;if(!l.tafel&&!l.ein.classList.contains('gut')){l.meld.textContent='Nicht richtig';l.ein.classList.add('falsch')}else if(l.tafel&&!l.ein.classList.contains('gut'))l.ein.classList.add('falsch')});q.w.hidden=false;if(e.alle)q.k.classList.add('fertig');
          const s=th.get(q.a.thema[0])||{l:q.a.thema[1],p:0,n:0};s.p+=e.ok;s.n+=q.L.length;th.set(q.a.thema[0],s)}
        const r=Math.round(p/n*100);ende.innerHTML=`<h3>Dein Ergebnis</h3><p class="punkte">${p} von ${n} Punkten</p><div class="balken"><i style="width:${r}%"></i></div><p>${r>=85?'Sehr stark, das Thema sitzt!':r>=60?'Gut gemacht! Schau dir die Themen mit den fehlenden Punkten noch einmal an.':'Hier lohnt sich Üben. Sieh dir die Videos noch einmal an und versuche es dann erneut.'}</p><ul>${[...th].map(([t,s])=>`<li><a href="${s.l}">${t}</a>: ${s.p} von ${s.n} Punkten${s.p<s.n*.7?' <strong>(noch einmal üben)</strong>':''}</li>`).join('')}</ul><p>Bei jeder Aufgabe steht jetzt der Rechenweg.</p>`;
        ende.append(knopf('Neuer Test mit anderen Zahlen','',()=>{v=(v+1)%anzahl;bau();ziel.scrollIntoView()}));ende.scrollIntoView({block:'center'})});
      ende.append(ab);ziel.append(ende)};bau()}
  return{uebungen,test,training,fassung:()=>fassung(),testAufgaben:()=>testAufgaben(),testWechseln:()=>testWechseln(),weg,term,graph,strahl,paar,sinus,kreis,dreieck,rechtw,dreieckSws,m,de,pz,zuf,tafelText,saeulen,baum,lesen,pruefen}})();
document.querySelectorAll('[data-formel]').forEach(e=>{e.innerHTML=Mathe.m(e.innerHTML)});
