/* Aufgaben mit Zufallszahlen für die Arbeitsblätter (PDF) zum Thema Quadratische Gleichungen */
(()=>{
  const{zuf:z,de,term,graph}=Mathe,aus=a=>a[z(0,a.length-1)],vz=()=>Math.random()<.5?-1:1,thema='Quadratische Gleichungen';
  const misch=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=z(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  const auswahl=(l,o,richtig)=>({l,art:'w',o,a:o.indexOf(richtig)});
  const plus=n=>n?(n<0?' − ':' + ')+de(Math.abs(n)):'',in_=n=>n<0?`(${de(n)})`:de(n);
  const kl=d=>`(x${plus(-d)})`; // Linearfaktor zur Nullstelle d
  const sf=(a,d,e)=>(a===1?'':a===-1?'−':de(a))+kl(d)+'²'+plus(e); // Scheitelpunktform
  const L=(...a)=>`L = ❴${a.length?[...new Set(a)].sort((p,q)=>p-q).map(x=>de(x)).join('; '):'\u00a0'}❵`;
  const menge=(l,k,a,tol)=>({l,art:'L',a:[...new Set(a)],k,...(tol?{tol}:{})});
  const ungleich=(v,b,ok=()=>true)=>{let r,s;do{r=z(v,b);s=z(v,b)}while(!r||!s||r===s||r===-s||!ok(r,s));return[r,s]};
  const weit=(r,s)=>Math.abs(r-s)>1; // Schnittpunkte gut unterscheidbar
  const anz=['keine Lösung','eine Lösung','zwei Lösungen'];

  Mathe.blaetter={
  darstellungsformen:{titel:'Darstellungsformen',thema,
    merke:'In der <strong>Scheitelpunktform</strong> f(x) = a(x − d)² + e liest du den <strong>Scheitelpunkt</strong> S(d|e) ab. In der <strong>faktorisierten Form</strong> f(x) = a(x − r)(x − s) liest du die <strong>Nullstellen</strong> r und s ab, und der Scheitelpunkt liegt genau in der Mitte. Von der <strong>allgemeinen Form</strong> f(x) = ax² + bx + c kommst du mit der <strong>quadratischen Ergänzung</strong> zur Scheitelpunktform.',
    aufgaben:[
    ()=>{const[d,g]=ungleich(-7,7),e=z(-9,9),h=z(1,9)*vz(),a=aus([2,3,4,.5,.25]),o=['breiter','gleich breit','schmaler'];
      return{t:'Scheitelpunkt ablesen',platz:3,x:`<p>Gegeben sind f(x) = ${sf(1,d,e)} und g(x) = ${sf(a,g,h)}.</p>`,f:[{l:'x-Koordinate des Scheitelpunkts von f',art:'n',a:d},{l:'y-Koordinate des Scheitelpunkts von f',art:'n',a:e},{l:'x-Koordinate des Scheitelpunkts von g',art:'n',a:g},{l:'y-Koordinate des Scheitelpunkts von g',art:'n',a:h},auswahl('Der Graph von g ist im Vergleich zur Normalparabel',o,o[a>1?2:0])],
        weg:`<p>f hat den Scheitelpunkt S(${de(d)}|${de(e)}), g hat den Scheitelpunkt S(${de(g)}|${de(h)}). Der Streckfaktor ${de(a)} ist ${a>1?'größer als 1, die Parabel ist also schmaler':'kleiner als 1, die Parabel ist also breiter'}.</p>`}},
    ()=>{const m=z(-4,4),k=z(1,5),r=m-k,s=m+k;if(!r||!s)return Mathe.blaetter.darstellungsformen.aufgaben[1]();
      return{t:'Nullstellen und Scheitelpunkt',platz:6,x:`<p>Gegeben ist f(x) = ${kl(r)} · ${kl(s)}.</p>`,f:[menge('Alle Nullstellen',[1,-r-s,r*s],[r,s]),{l:'x-Koordinate des Scheitelpunkts',art:'n',a:m},{l:'y-Koordinate des Scheitelpunkts',art:'n',a:-k*k}],
        weg:`<p>Nullstellen: ${de(r)} und ${de(s)}. Mitte: (${de(r)} + ${in_(s)}) : 2 = ${de(m)}. Einsetzen: f(${de(m)}) = ${k} · (−${k}) = ${de(-k*k)}. Der Scheitelpunkt ist S(${de(m)}|${de(-k*k)}).</p>`}},
    ()=>{const d=z(1,8)*vz(),e=z(1,9)*vz();
      return{t:'Ausmultiplizieren',platz:5,x:`<p>Bringe f(x) = ${sf(1,d,e)} in die allgemeine Form f(x) = x² + bx + c.</p>`,f:[{l:'b =',art:'n',a:-2*d},{l:'c =',art:'n',a:d*d+e}],
        weg:`<p>${sf(1,d,e)} = ${term(1,-2*d,d*d)}${plus(e)} = ${term(1,-2*d,d*d+e)}. Also b = ${de(-2*d)} und c = ${de(d*d+e)}.</p>`}},
    ()=>{const a=aus([2,3,4,-2]),d=z(1,4)*vz(),e=z(1,9)*vz(),b=-2*a*d,c=a*d*d+e;
      return{t:'Mit Streckfaktor',platz:7,x:`<p>Bringe f(x) = ${term(a,b,c)} in die Scheitelpunktform f(x) = a(x − d)² + e.</p>`,f:[{l:'a =',art:'n',a},{l:'d =',art:'n',a:d},{l:'e =',art:'n',a:e}],
        weg:`<p>f(x) = ${de(a)}(${term(1,-2*d,0)})${plus(c)} = ${de(a)}(${term(1,-2*d,0)} + ${d*d} − ${d*d})${plus(c)}</p><p>= ${de(a)}${kl(d)}²${plus(-a*d*d)}${plus(c)} = ${sf(a,d,e)}. Also a = ${de(a)}, d = ${de(d)} und e = ${de(e)}.</p>`}},
    ()=>{const a=vz(),d=z(1,2)*vz(),k=z(1,2),e=-a*k*k,q=[sf(a,d,e),sf(-a,d,e),sf(a,-d,e)],o=misch(q);
      return{t:'Vom Graphen zur Gleichung',platz:3,x:'<p>Lies die Eigenschaften der Parabel ab.</p>'+graph({x:[-5,5],y:[-5,5],v:.7,k:[[a,-2*a*d,a*d*d+e]],alt:''}),f:[{l:'x-Koordinate des Scheitelpunkts',art:'n',a:d},{l:'y-Koordinate des Scheitelpunkts',art:'n',a:e},menge('Alle Nullstellen',[a,-2*a*d,a*d*d+e],[d-k,d+k]),auswahl('Welche Gleichung passt?',o.map(t=>'f(x) = '+t),'f(x) = '+q[0])],
        weg:`<p>Der Scheitelpunkt ist S(${de(d)}|${de(e)}), die x-Achse wird bei ${de(d-k)} und ${de(d+k)} geschnitten. Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet, also f(x) = ${q[0]}.</p>`}}]},

  'grafisch-loesen':{titel:'Quadratische Gleichungen grafisch lösen',thema,
    merke:'Die Lösungen von ax² + bx + c = 0 sind die <strong>Nullstellen</strong> der Parabel. Du kannst die Gleichung auch zu x² = mx + n umformen. Dann zeichnest du die <strong>Normalparabel</strong> und die Gerade y = mx + n. Die x-Werte der <strong>Schnittpunkte</strong> sind die Lösungen. Es gibt zwei, eine oder keine Lösung.',
    aufgaben:[
    ()=>{const[r,s]=ungleich(-3,3,weit),m=r+s,n=-r*s;
      return{t:'Normalparabel und Gerade',platz:3,x:`<p>Löse die Gleichung ${term(1,-m,-n)} = 0. Forme sie zuerst zu x² = mx + n um und lies dann die Schnittpunkte ab.</p>`+graph({x:[-4,4],y:[-1,10],v:.5,k:[[1,0,0],[0,m,n]],alt:''}),f:[{l:'m =',art:'n',a:m},{l:'n =',art:'n',a:n},menge('Lösungsmenge',[1,-m,-n],[r,s])],
        weg:`<p>x² = ${term(0,m,n)}, also m = ${de(m)} und n = ${de(n)}. Die Schnittpunkte sind (${de(r)}|${r*r}) und (${de(s)}|${s*s}). Es zählen nur die x-Werte: ${L(r,s)}.</p>`}},
    ()=>{const d=()=>z(1,6)*vz(),q=misch([[1,d(),z(1,7),0],[aus([1,-1]),d(),0,1],[-1,d(),z(1,7),2],[1,d(),-z(1,7),2],[-1,d(),-z(1,7),0]]).slice(0,3);
      return{t:'Wie viele Lösungen?',platz:4,x:'<p>Überlege mit dem Scheitelpunkt und der Öffnung der Parabel, wie viele Lösungen jede Gleichung hat. Eine Skizze hilft dir.</p>',f:q.map(([a,b,e,i])=>auswahl(sf(a,b,e)+' = 0',anz,anz[i])),
        weg:'<p>'+q.map(([a,b,e,i],j)=>`${'abc'[j]}) S(${de(b)}|${de(e)}) liegt ${e>0?'über':e<0?'unter':'auf'} der x-Achse, die Parabel ist nach ${a>0?'oben':'unten'} geöffnet: ${anz[i]}.`).join(' ')+'</p>'}},
    ()=>{const w=aus([1.5,2.5,2,3]),n=z(1,9),o=[menge(`x² = ${de(w*w)}`,[1,0,-w*w],[-w,w]),menge(`x² = −${n}`,[1,0,n],[])];
      return{t:'Waagerechte Geraden',platz:14,x:'<p>Zeichne die Normalparabel in ein Koordinatensystem und löse die Gleichungen mit einer waagerechten Geraden.</p>',f:o,
        weg:`<p>Die Gerade y = ${de(w*w)} schneidet die Normalparabel bei −${de(w)} und ${de(w)}: ${L(-w,w)}. Die Gerade y = −${n} liegt ganz unter der Normalparabel: ${L()}.</p>`}},
    ()=>{const a=z(2,4),[r,s]=ungleich(-3,3,weit),m=r+s,n=-r*s;
      return{t:'Selbst zeichnen',platz:16,x:`<p>Löse die Gleichung ${term(a,-a*m,-a*n)} = 0. Teile zuerst durch ${a}, zeichne dann die Normalparabel und die Gerade y = mx + n.</p>`,f:[{l:'m =',art:'n',a:m},{l:'n =',art:'n',a:n},menge('Lösungsmenge',[a,-a*m,-a*n],[r,s])],
        weg:`<p>Durch ${a} teilen: ${term(1,-m,-n)} = 0, also x² = ${term(0,m,n)}. Die Schnittpunkte sind (${de(r)}|${r*r}) und (${de(s)}|${s*s}), also ${L(r,s)}.</p>`+graph({x:[-4,4],y:[-1,10],v:.4,k:[[1,0,0],[0,m,n]],alt:''})}}]},

  'einfache-gleichungen':{titel:'Einfache quadratische Gleichungen',thema,
    merke:'Fehlt der Teil mit x, löst du nach x² auf und ziehst die <strong>Wurzel</strong>. Denk an beide Lösungen, die positive und die negative. Fehlt die Zahl ohne x, kannst du x <strong>ausklammern</strong> und den <strong>Satz vom Nullprodukt</strong> anwenden: Ein Produkt ist genau dann null, wenn mindestens ein Faktor null ist. Teile nie durch x, sonst geht die Lösung 0 verloren.',
    aufgaben:[
    ()=>{const n=z(2,15),a=z(2,6),m=z(2,9),k=z(2,30);
      return{t:'Wurzel ziehen',platz:7,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`x² = ${n*n}`,[1,0,-n*n],[-n,n]),menge(`${term(a,0,-a*m*m)} = 0`,[a,0,-a*m*m],[-m,m]),menge(`x² + ${k} = 0`,[1,0,k],[])],
        weg:`<p>x = ${n} oder x = −${n}, also ${L(-n,n)}. ${a}x² = ${a*m*m}, also x² = ${m*m} und ${L(-m,m)}. x² = −${k}: Ein Quadrat ist nie negativ, also ${L()}.</p>`}},
    ()=>{const a=z(2,5),m=aus([2,3,5,6,7,8,10,11,13,14,15,17,19,21]),w=Math.sqrt(m);
      return{t:'Mit gerundeten Lösungen',platz:5,x:`<p>Löse ${term(a,0,-a*m)} = 0. Runde auf zwei Nachkommastellen.</p>`,f:[menge('Lösungsmenge',[a,0,-a*m],[-w,w],.0051)],
        weg:`<p>${a}x² = ${a*m}, also x² = ${m}. x = √{${m}} ≈ ${de(w,2)} oder x = −√{${m}} ≈ ${de(-w,2)}.</p>`}},
    ()=>{const n=z(2,12)*vz(),a=z(2,5),m=z(2,9)*vz();
      return{t:'Ausklammern',platz:6,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`${term(1,-n,0)} = 0`,[1,-n,0],[0,n]),menge(`${term(a,-a*m,0)} = 0`,[a,-a*m,0],[0,m])],
        weg:`<p>x · ${kl(n)} = 0, also ${L(0,n)}. Durch ${a} teilen: ${term(1,-m,0)} = 0, also x · ${kl(m)} = 0 und ${L(0,m)}.</p>`}},
    ()=>{const d=z(1,9)*vz(),n=z(2,9),e=z(1,9)*vz();
      return{t:'Eine Klammer im Quadrat',platz:6,x:'<p>Auch hier hilft das Wurzelziehen. Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`${kl(d)}² = ${n*n}`,[1,-2*d,d*d-n*n],[d-n,d+n]),menge(`${kl(e)}² = 0`,[1,-2*e,e*e],[e])],
        weg:`<p>x${plus(-d)} = ${n} oder x${plus(-d)} = −${n}, also ${L(d-n,d+n)}. Die zweite Klammer muss null sein: ${L(e)}.</p>`}},
    ()=>{const k=z(2,6),s=z(3,12),t=z(2,6);
      return{t:'Quadrate und fallende Steine',platz:7,x:`<p>${k} gleich große quadratische Beete sind zusammen ${k*s*s} m² groß. Ein Stein fällt in einen Schacht. Nach t Sekunden ist er etwa 5t² Meter gefallen. Der Schacht ist ${5*t*t} m tief.</p>`,f:[{l:'Seitenlänge eines Beetes (in m)',art:'n',a:s},{l:'Fallzeit des Steins (in Sekunden)',art:'n',a:t}],
        weg:`<p>${k}x² = ${k*s*s}, also x² = ${s*s} und x = ${s}. 5t² = ${5*t*t}, also t² = ${t*t} und t = ${t}. Negative Längen und Zeiten passen hier nicht.</p>`}}]},

  linearfaktorzerlegung:{titel:'Linearfaktorzerlegung',thema,
    merke:'Aus x² + px + q = (x + r)(x + s) kannst du die Lösungen sofort ablesen. Die beiden <strong>Linearfaktoren</strong> findest du mit dem <strong>Satz von Vieta</strong>: Suche zwei Zahlen mit der Summe r + s = p und dem Produkt r · s = q. Die Lösungen sind dann −r und −s, also mit <strong>umgekehrten Vorzeichen</strong>. Steht eine Zahl vor x², teilst du zuerst durch diese Zahl.',
    aufgaben:[
    ()=>{const[r,s]=ungleich(-9,9),d=z(1,9)*vz(),a=z(2,5),[t,u]=ungleich(-9,9);
      return{t:'Direkt ablesen',platz:4,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`${kl(r)} · ${kl(s)} = 0`,[1,-r-s,r*s],[r,s]),menge(`${kl(d)}² = 0`,[1,-2*d,d*d],[d]),menge(`${a} · ${kl(t)} · ${kl(u)} = 0`,[a,-a*(t+u),a*t*u],[t,u])],
        weg:`<p>Eine der Klammern muss null sein: a) ${L(r,s)}, b) ${L(d)}, c) ${L(t,u)}. Der Faktor ${a} kann nicht null werden.</p>`}},
    ()=>{const r=z(1,8),s=r+z(1,6);
      return{t:'Zwei Zahlen gesucht',platz:6,x:`<p>Löse ${term(1,r+s,r*s)} = 0. Suche zuerst die Zahlen r und s mit r + s = ${r+s} und r · s = ${r*s}.</p>`,f:[{l:'Die kleinere Zahl',art:'n',a:r},{l:'Die größere Zahl',art:'n',a:s},menge('Lösungsmenge',[1,r+s,r*s],[-r,-s])],
        weg:`<p>${r} · ${s} = ${r*s} und ${r} + ${s} = ${r+s}. Also ${kl(-r)} · ${kl(-s)} = 0 und ${L(-r,-s)}.</p>`}},
    ()=>{const g=[ungleich(-9,9,(r,s)=>r*s<0),ungleich(1,9)],k=g.map(([r,s])=>[1,-r-s,r*s]);
      return{t:'Mit negativen Zahlen',platz:8,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:g.map((q,i)=>menge(term(...k[i])+' = 0',k[i],q)),
        weg:'<p>'+g.map(([r,s])=>`${in_(-r)} · ${in_(-s)} = ${de(r*s)} und ${de(-r)} + ${in_(-s)} = ${de(-r-s)}: ${kl(r)} · ${kl(s)} = 0, ${L(r,s)}.`).join('</p><p>')+'</p>'}},
    ()=>{const a=z(2,5)*aus([1,1,-1]),[r,s]=ungleich(-7,7),p=-r-s,q=r*s;
      return{t:'Erst durch die Zahl vor x² teilen',platz:7,x:`<p>Löse ${term(a,a*p,a*q)} = 0. Bringe die Gleichung zuerst in die Form x² + px + q = 0.</p>`,f:[{l:'p =',art:'n',a:p},{l:'q =',art:'n',a:q},menge('Lösungsmenge',[a,a*p,a*q],[r,s])],
        weg:`<p>Durch ${in_(a)} teilen: ${term(1,p,q)} = 0, also p = ${de(p)} und q = ${de(q)}. ${kl(r)} · ${kl(s)} = 0, also ${L(r,s)}.</p>`}},
    ()=>{const[r,s]=ungleich(-9,9);
      return{t:'Eine Gleichung bauen',platz:5,x:`<p>Eine Gleichung x² + px + q = 0 hat die Lösungen ${de(r)} und ${de(s)}.</p>`,f:[{l:'p =',art:'n',a:-r-s},{l:'q =',art:'n',a:r*s}],
        weg:`<p>${kl(r)} · ${kl(s)} = ${term(1,-r-s,r*s)}. Also p = ${de(-r-s)} und q = ${de(r*s)}.</p>`}}]},

  loesungsformel:{titel:'Lösungsformel',thema,
    merke:'Jede Gleichung der Form x² + px + q = 0 kannst du mit der <strong>pq-Formel</strong> lösen: x_1_/_2 = −{p/2} ± √{D} mit der <strong>Diskriminante</strong> D = ({p/2})² − q. Ist D positiv, gibt es zwei Lösungen. Ist D null, gibt es eine Lösung. Ist D negativ, gibt es keine Lösung. Vorher muss vor x² eine 1 stehen und auf der rechten Seite eine 0.',
    aufgaben:[
    ()=>{let r,s;do{[r,s]=ungleich(-9,9)}while((r+s)%2===0);const p=-r-s,q=r*s,D=((r-s)/2)**2;
      return{t:'p und q ablesen',platz:7,x:`<p>Löse ${term(1,p,q)} = 0 mit der pq-Formel.</p>`,f:[{l:'p =',art:'n',a:p},{l:'q =',art:'n',a:q},{l:'Diskriminante D =',art:'n',a:D},menge('Lösungsmenge',[1,p,q],[r,s])],
        weg:`<p>p = ${de(p)} und q = ${de(q)}. D = ${in_(p/2)}² − ${in_(q)} = ${de(D)}. x_1_/_2 = ${de(-p/2)} ± √{${de(D)}} = ${de(-p/2)} ± ${de(Math.sqrt(D))}, also ${L(r,s)}.</p>`}},
    ()=>{const o=['keine','eine','zwei'],q=misch([0,-z(1,6),z(1,20)]).map(D=>{const h=z(1,7)*vz();return[2*h,h*h-D,D]});
      return{t:'Wie viele Lösungen?',platz:7,x:'<p>Berechne jeweils die Diskriminante D und gib die Anzahl der Lösungen an.</p>',f:q.flatMap(([p,c,D])=>[{l:`${term(1,p,c)} = 0: D =`,art:'n',a:D},auswahl('Anzahl der Lösungen',o,o[D<0?0:D?2:1])]),
        weg:'<p>'+q.map(([p,c,D])=>`D = ${in_(p/2)}² − ${in_(c)} = ${de(D)}: ${anz[D<0?0:D?2:1]}.`).join('</p><p>')+'</p>'}},
    ()=>{const a=z(2,4),[r,s]=ungleich(-7,7,(r,s)=>(r+s)%2===0),p=-r-s,q=r*s,h=p/2,D=h*h-q;
      return{t:'Erst umformen',platz:8,x:`<p>Löse ${term(a,0,a*q)} = ${term(0,-a*p,0)}. Bringe die Gleichung zuerst in die Form x² + px + q = 0.</p>`,f:[{l:'p =',art:'n',a:p},{l:'q =',art:'n',a:q},menge('Lösungsmenge',[a,a*p,a*q],[r,s])],
        weg:`<p>${term(a,a*p,a*q)} = 0, durch ${a} geteilt: ${term(1,p,q)} = 0. x_1_/_2 = ${de(-h)} ± √{${de(D)}} = ${de(-h)} ± ${de(Math.sqrt(D))}, also ${L(r,s)}.</p>`}},
    ()=>{const o=['Wurzel ziehen','ausklammern','pq-Formel'],n=z(2,12),q=misch([[term(1,0,-n*n),0,'es fehlt der Teil mit x'],[term(1,z(2,15)*vz(),0),1,'es fehlt die Zahl ohne x'],[term(1,(z(1,5)+.3)*vz(),-z(1,5)),2,'nichts fehlt, und ganze Zahlen passen nicht']]);
      return{t:'Welcher Weg ist am schnellsten?',platz:0,x:'<p>Entscheide, welcher Weg am günstigsten ist.</p>',f:q.map(([t,i])=>auswahl(t+' = 0',o,o[i])),weg:'<p>'+q.map(([t,i,w],j)=>`${'abc'[j]}) ${o[i]}, denn ${w}.`).join(' ')+'</p>'}},
    ()=>{const h=z(2,9)*vz(),c=h*h,k=z(2,6),o=['keine','eine','zwei'];
      return{t:'Genau eine Lösung',platz:6,x:`<p>Gegeben ist die Gleichung x²${plus(2*h)}x + c = 0.</p>`,f:[{l:'Für welche Zahl c gibt es genau eine Lösung?',art:'n',a:c},{l:'Wie heißt diese Lösung?',art:'n',a:-h},auswahl(`Wie viele Lösungen gibt es für c = ${c+k}?`,o,o[0])],
        weg:`<p>D = ${in_(h)}² − c = ${c} − c. D ist null für c = ${c}, dann ist x = ${de(-h)}. Für c = ${c+k} ist D = −${k}, also gibt es keine Lösung.</p>`}}]},

  'probleme-loesen':{titel:'Probleme lösen mit quadratischen Gleichungen',thema,
    merke:'Bei <strong>Sachaufgaben</strong> gehst du immer gleich vor. Lege zuerst fest, wofür x steht, und stelle eine <strong>Gleichung</strong> auf. Bringe sie in die Form x² + px + q = 0 und löse sie. Prüfe danach, welche Lösung zur Aufgabe passt, denn Längen und Zeiten sind nicht negativ. Einen <strong>größten Wert</strong> findest du am Scheitelpunkt, genau in der Mitte zwischen den Nullstellen.',
    aufgaben:[
    ()=>{const n=z(6,24);
      return{t:'Zahlenrätsel',platz:7,x:`<p>Multipliziert man eine natürliche Zahl x mit der nächstgrößeren Zahl, erhält man ${n*(n+1)}.</p>`,f:[menge(`Lösungsmenge von x · (x + 1) = ${n*(n+1)}`,[1,1,-n*(n+1)],[n,-n-1]),{l:'Die gesuchte natürliche Zahl',art:'n',a:n}],
        weg:`<p>x² + x − ${n*(n+1)} = 0, x_1_/_2 = −0,5 ± √{${de((n+.5)**2)}} = −0,5 ± ${de(n+.5)}, also ${n} und −${n+1}. Eine natürliche Zahl ist nicht negativ, also ${n}. Probe: ${n} · ${n+1} = ${n*(n+1)}.</p>`}},
    ()=>{const b=z(2,5)*5,h=b+z(1,3)*5,r=z(2,6),A=(b+2*r)*(h+2*r),k=(b+h)/2,o=misch([`(${b} + x) · (${h} + x) = ${A}`,`(${b} + 2x) · (${h} + 2x) = ${A}`,`${b} · ${h} + 2x = ${A}`]);
      return{t:'Der Bilderrahmen',platz:9,x:`<p>Ein Foto ist ${b} cm breit und ${h} cm hoch. Es bekommt einen Rahmen, der überall gleich breit ist. Foto und Rahmen haben zusammen eine Fläche von ${A} cm².</p>`,f:[auswahl('Welche Gleichung passt?',o,`(${b} + 2x) · (${h} + 2x) = ${A}`),{l:'Breite des Rahmens (in cm)',art:'n',a:r}],
        weg:`<p>Der Rahmen kommt auf beiden Seiten dazu: (${b} + 2x) · (${h} + 2x) = ${A}. Ausmultipliziert: 4x² + ${2*(b+h)}x + ${b*h} = ${A}, also ${term(1,k,(b*h-A)/4)} = 0. Lösungen sind ${r} und ${de(-r-k)}. Der Rahmen ist ${r} cm breit. Probe: ${b+2*r} · ${h+2*r} = ${A}.</p>`}},
    ()=>{const[T,u]=aus([[3,1],[4,2],[5,1],[6,2],[5,3],[7,1]]),b=5*(T-u),c=5*T*u,m=(T-u)/2,H=5*m*m+c;
      return{t:'Die Wasserrakete',platz:9,x:`<p>Eine Wasserrakete startet von einem Dach. Ihre Höhe über dem Boden nach t Sekunden beträgt etwa h(t) = −5t² + ${b}t + ${c} (in Metern).</p>`,f:[{l:'Höhe des Daches (in m)',art:'n',a:c},{l:'Nach wie vielen Sekunden landet sie auf dem Boden?',art:'n',a:T},{l:'Nach wie vielen Sekunden ist sie am höchsten?',art:'n',a:m},{l:'Größte Höhe (in m)',art:'n',a:H}],
        weg:`<p>h(0) = ${c}. Landung: −5t² + ${b}t + ${c} = 0, durch −5 geteilt: ${term(1,u-T,-T*u).replace(/x/g,'t')} = 0. Lösungen sind ${T} und −${u}, also nach ${T} Sekunden.</p><p>Der Scheitelpunkt liegt in der Mitte: (−${u} + ${T}) : 2 = ${m}. h(${m}) = ${de(-5*m*m)} + ${b*m} + ${c} = ${H}.</p>`}},
    ()=>{const k=z(3,12),Z=4*k,o=misch([`A(x) = x · (${Z} − x)`,`A(x) = x · (${Z} − 2x)`,`A(x) = 2x · (${Z} − 2x)`]),t=aus(['Kaninchengehege','Gemüsebeet','Hühnergehege']);
      return{t:'Die größte Fläche',platz:8,x:`<p>An einer Hauswand soll mit ${Z} m Zaun ein rechteckiges ${t} entstehen. An der Hauswand braucht man keinen Zaun. Die beiden Seiten, die von der Wand weggehen, sind jeweils x Meter lang.</p>`,f:[auswahl('Welcher Term beschreibt die Fläche?',o,`A(x) = x · (${Z} − 2x)`),{l:'Für welches x ist die Fläche am größten? (in m)',art:'n',a:k},{l:'Größte Fläche (in m²)',art:'n',a:2*k*k}],
        weg:`<p>A(x) = x · (${Z} − 2x). Die Nullstellen sind 0 und ${2*k}, die Mitte ist x = ${k}. A(${k}) = ${k} · (${Z} − ${2*k}) = ${2*k*k}.</p>`}},
    ()=>{const[a,b,c]=aus([[3,4,5],[5,12,13],[8,15,17],[6,8,10],[9,12,15],[7,24,25],[12,16,20],[20,21,29]]),d=b-a;
      return{t:'Das rechtwinklige Dreieck',platz:9,x:`<p>In einem rechtwinkligen Dreieck ist eine Kathete ${d} cm länger als die andere. Die Hypotenuse ist ${c} cm lang.</p>`,f:[{l:'Kürzere Kathete (in cm)',art:'n',a},{l:'Längere Kathete (in cm)',art:'n',a:b}],
        weg:`<p>Satz des Pythagoras: x² + (x + ${d})² = ${c}². Ausmultipliziert: 2x²${plus(2*d)}x${plus(d*d)} = ${c*c}, also ${term(1,d,(d*d-c*c)/2)} = 0. Lösungen sind ${a} und −${b}. Eine Länge ist nicht negativ, also ${a} cm und ${b} cm.</p>`}}]}
  };
})();
