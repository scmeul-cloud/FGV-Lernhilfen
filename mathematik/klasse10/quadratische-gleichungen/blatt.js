/* Aufgaben mit Zufallszahlen für die Arbeitsblätter (PDF) zum Thema Quadratische Gleichungen */
(()=>{
  const{zuf:z,de,term,graph}=Mathe,{R,P,A:Ant,T,an,ist,gegen,nf,produkt,vieta,pq,wurzel}=Mathe.weg,aus=a=>a[z(0,a.length-1)],vz=()=>Math.random()<.5?-1:1,thema='Quadratische Gleichungen';
  const misch=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=z(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  const auswahl=(l,o,richtig)=>({l,art:'w',o,a:o.indexOf(richtig)});
  const plus=n=>n?(n<0?' − ':' + ')+de(Math.abs(n)):'',in_=n=>n<0?`(${de(n)})`:de(n);
  const kl=d=>`(x${plus(-d)})`; // Linearfaktor zur Nullstelle d
  const sf=(a,d,e)=>(a===1?'':a===-1?'−':de(a))+kl(d)+'²'+plus(e); // Scheitelpunktform
  const L=(...a)=>`L = ❴${a.length?[...new Set(a)].sort((p,q)=>p-q).map(x=>de(x)).join('; '):'\u00a0'}❵`;
  const teil=j=>'abcdef'[j];
  const menge=(l,k,a,tol)=>({l,art:'L',a:[...new Set(a)],k,...(tol?{tol}:{})});
  const ungleich=(v,b,ok=()=>true)=>{let r,s;do{r=z(v,b);s=z(v,b)}while(!r||!s||r===s||r===-s||!ok(r,s));return[r,s]};
  const weit=(r,s)=>Math.abs(r-s)>1; // Schnittpunkte gut unterscheidbar
  // x² − mx − n = 0 zu x² = mx + n umstellen
  const mx=m=>`${m<0?'−':'+'} ${Math.abs(m)===1?'':de(Math.abs(m))}x`;
  const stelleUm=(m,n)=>[`${term(1,-m,-n)} = 0 | ${gegen(n)}`,`${term(1,-m,0)} = ${de(n)} | ${mx(m)}`,`x² = ${term(0,m,n)}`];
  const anz=['keine Lösung','eine Lösung','zwei Lösungen'];

  Mathe.blaetter={
  darstellungsformen:{titel:'Darstellungsformen',thema,
    merke:'In der <strong>Scheitelpunktform</strong> f(x) = a(x − d)² + e liest du den <strong>Scheitelpunkt</strong> S(d|e) ab. In der <strong>faktorisierten Form</strong> f(x) = a(x − r)(x − s) liest du die <strong>Nullstellen</strong> r und s ab, und der Scheitelpunkt liegt genau in der Mitte. Von der <strong>allgemeinen Form</strong> f(x) = ax² + bx + c kommst du mit der <strong>quadratischen Ergänzung</strong> zur Scheitelpunktform.',
    aufgaben:[
    ()=>{const[d,g]=ungleich(-7,7),e=z(-9,9),h=z(1,9)*vz(),a=aus([2,3,4,.5,.25]),o=['breiter','gleich breit','schmaler'];
      return{t:'Scheitelpunkt ablesen',platz:3,x:`<p>Gegeben sind f(x) = ${sf(1,d,e)} und g(x) = ${sf(a,g,h)}.</p>`,f:[{l:'x-Koordinate des Scheitelpunkts von f',art:'n',a:d},{l:'y-Koordinate des Scheitelpunkts von f',art:'n',a:e},{l:'x-Koordinate des Scheitelpunkts von g',art:'n',a:g},{l:'y-Koordinate des Scheitelpunkts von g',art:'n',a:h},auswahl('Der Graph von g ist im Vergleich zur Normalparabel',o,o[a>1?2:0])],
        weg:P('In der Scheitelpunktform a(x − d)² + e liest du S(d|e) direkt ab. In der Klammer drehst du das Vorzeichen um, dahinter nicht.')+R(`f(x) = ${sf(1,d,e)}`)+P(`Der Scheitelpunkt von f ist also S(${de(d)}|${de(e)}).`)+R(`g(x) = ${sf(a,g,h)}`)+P(`Der Scheitelpunkt von g ist also S(${de(g)}|${de(h)}).`)
          +P(`Der Streckfaktor von g ist ${de(a)}. Er ist ${a>1?'größer':'kleiner'} als 1.`)+Ant(`f hat den Scheitelpunkt (${de(d)}|${de(e)}), g hat den Scheitelpunkt (${de(g)}|${de(h)}). Der Graph von g ist ${a>1?'schmaler':'breiter'} als die Normalparabel.`)}},
    ()=>{const m=z(-4,4),k=z(1,5),r=m-k,s=m+k;if(!r||!s)return Mathe.blaetter.darstellungsformen.aufgaben[1]();
      return{t:'Nullstellen und Scheitelpunkt',platz:6,x:`<p>Gegeben ist f(x) = ${kl(r)} · ${kl(s)}.</p>`,f:[menge('Alle Nullstellen',[1,-r-s,r*s],[r,s]),{l:'x-Koordinate des Scheitelpunkts',art:'n',a:m},{l:'y-Koordinate des Scheitelpunkts',art:'n',a:-k*k}],
        weg:T('a','Setze f(x) gleich null.')+R(`${kl(r)} · ${kl(s)} = 0`)+produkt(r,s)+Ant(`Die Nullstellen sind ${de(r)} und ${de(s)}.`)
          +T('b','Der Scheitelpunkt liegt genau in der Mitte zwischen den Nullstellen.')+R(`x = (${de(r)} + ${in_(s)}) : 2`,`= ${de(r+s)} : 2`,`= ${de(m)}`)
          +T('c',`Setze x = ${de(m)} in f(x) ein.`)+R(`f(${de(m)}) = (${de(m)}${plus(-r)}) · (${de(m)}${plus(-s)})`,`= ${k} · (−${k})`,`= ${de(-k*k)}`)+Ant(`Der Scheitelpunkt ist S(${de(m)}|${de(-k*k)}).`)}},
    ()=>{const d=z(1,8)*vz(),e=z(1,9)*vz();
      return{t:'Ausmultiplizieren',platz:5,x:`<p>Bringe f(x) = ${sf(1,d,e)} in die allgemeine Form f(x) = x² + bx + c.</p>`,f:[{l:'b =',art:'n',a:-2*d},{l:'c =',art:'n',a:d*d+e}],
        weg:P(`Löse die Klammer mit der ${d>0?'zweiten':'ersten'} binomischen Formel auf und fasse zusammen.`)+R(`f(x) = ${sf(1,d,e)}`,`= x² ${d>0?'−':'+'} 2 · ${Math.abs(d)} · x + ${Math.abs(d)}²${plus(e)}`,`= ${term(1,-2*d,d*d)}${plus(e)}`,`= ${term(1,-2*d,d*d+e)}`)+P('Vergleiche mit x² + bx + c.')+R(`b = ${de(-2*d)}`)+R(`c = ${de(d*d+e)}`)}},
    ()=>{const a=aus([2,3,4,-2]),d=z(1,4)*vz(),e=z(1,9)*vz(),b=-2*a*d,c=a*d*d+e;
      return{t:'Mit Streckfaktor',platz:7,x:`<p>Bringe f(x) = ${term(a,b,c)} in die Scheitelpunktform f(x) = a(x − d)² + e.</p>`,f:[{l:'a =',art:'n',a},{l:'d =',art:'n',a:d},{l:'e =',art:'n',a:e}],
        weg:P(`Klammere ${de(a)} aus den Teilen mit x aus. Halbiere dann die Zahl vor x, quadriere sie, addiere das Ergebnis und ziehe es wieder ab.`)+R(`${2*Math.abs(d)} : 2 = ${Math.abs(d)}`,`${Math.abs(d)}² = ${d*d}`)
          +R(`f(x) = ${term(a,b,c)}`,`= ${de(a)}(${term(1,-2*d,0)})${plus(c)}`,`= ${de(a)}(${term(1,-2*d,0)} + ${d*d} − ${d*d})${plus(c)}`,`= ${de(a)}(${kl(d)}² − ${d*d})${plus(c)}`,`= ${de(a)}${kl(d)}²${plus(-a*d*d)}${plus(c)}`,`= ${sf(a,d,e)}`)+P('Vergleiche mit a(x − d)² + e.')+R(`a = ${de(a)}`)+R(`d = ${de(d)}`)+R(`e = ${de(e)}`)}},
    ()=>{const a=vz(),d=z(1,2)*vz(),k=z(1,2),e=-a*k*k,q=[sf(a,d,e),sf(-a,d,e),sf(a,-d,e)],o=misch(q);
      return{t:'Vom Graphen zur Gleichung',platz:3,x:'<p>Lies die Eigenschaften der Parabel ab.</p>'+graph({x:[-5,5],y:[-5,5],v:.7,k:[[a,-2*a*d,a*d*d+e]],alt:''}),f:[{l:'x-Koordinate des Scheitelpunkts',art:'n',a:d},{l:'y-Koordinate des Scheitelpunkts',art:'n',a:e},menge('Alle Nullstellen',[a,-2*a*d,a*d*d+e],[d-k,d+k]),auswahl('Welche Gleichung passt?',o.map(t=>'f(x) = '+t),'f(x) = '+q[0])],
        weg:T('a und b',`Der ${a>0?'tiefste':'höchste'} Punkt der Parabel ist S(${de(d)}|${de(e)}).`)+T('c','Lies ab, wo die Parabel die x-Achse schneidet.')+R(`x_1 = ${de(d-k)}`)+R(`x_2 = ${de(d+k)}`)
          +T('d',`Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet, also ist a ${a>0?'positiv':'negativ'}. Setze den Scheitelpunkt in die Scheitelpunktform ein.`)+R(`f(x) = ${a<0?'−':''}(x − d)² + e`,`= ${q[0]}`)+Ant(`Die passende Gleichung ist f(x) = ${q[0]}.`)}}]},

  'grafisch-loesen':{titel:'Quadratische Gleichungen grafisch lösen',thema,
    merke:'Die Lösungen von ax² + bx + c = 0 sind die <strong>Nullstellen</strong> der Parabel. Du kannst die Gleichung auch zu x² = mx + n umformen. Dann zeichnest du die <strong>Normalparabel</strong> und die Gerade y = mx + n. Die x-Werte der <strong>Schnittpunkte</strong> sind die Lösungen. Es gibt zwei, eine oder keine Lösung.',
    aufgaben:[
    ()=>{const[r,s]=ungleich(-3,3,weit),m=r+s,n=-r*s;
      return{t:'Normalparabel und Gerade',platz:3,x:`<p>Löse die Gleichung ${term(1,-m,-n)} = 0. Forme sie zuerst zu x² = mx + n um und lies dann die Schnittpunkte ab.</p>`+graph({x:[-4,4],y:[-1,10],v:.5,k:[[1,0,0],[0,m,n]],alt:''}),f:[{l:'m =',art:'n',a:m},{l:'n =',art:'n',a:n},menge('Lösungsmenge',[1,-m,-n],[r,s])],
        weg:P('Stelle die Gleichung um, bis x² allein steht.')+R(...stelleUm(m,n))+R(`m = ${de(m)}`)+R(`n = ${de(n)}`)+P(`Lies die Schnittpunkte der Normalparabel mit der Geraden ab: (${de(r)}|${r*r}) und (${de(s)}|${s*s}). Nur die x-Werte sind Lösungen.`)+R(`x_1 = ${de(Math.min(r,s))}`)+R(`x_2 = ${de(Math.max(r,s))}`)+R(L(r,s))}},
    ()=>{const d=()=>z(1,6)*vz(),q=misch([[1,d(),z(1,7),0],[aus([1,-1]),d(),0,1],[-1,d(),z(1,7),2],[1,d(),-z(1,7),2],[-1,d(),-z(1,7),0]]).slice(0,3);
      return{t:'Wie viele Lösungen?',platz:4,x:'<p>Überlege mit dem Scheitelpunkt und der Öffnung der Parabel, wie viele Lösungen jede Gleichung hat. Eine Skizze hilft dir.</p>',f:q.map(([a,b,e,i])=>auswahl(sf(a,b,e)+' = 0',anz,anz[i])),
        weg:q.map(([a,b,e,i],j)=>T(teil(j),`Der Scheitelpunkt ist S(${de(b)}|${de(e)}). Er liegt ${e>0?'über':e<0?'unter':'auf'} der x-Achse. Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet, sie ${i===2?'schneidet die x-Achse also zweimal':i?'berührt die x-Achse also nur':'trifft die x-Achse also nicht'}.`)+Ant(`Die Gleichung hat ${anz[i]}.`)).join('')}},
    ()=>{const w=aus([1.5,2.5,2,3]),n=z(1,9),o=[menge(`x² = ${de(w*w)}`,[1,0,-w*w],[-w,w]),menge(`x² = −${n}`,[1,0,n],[])];
      return{t:'Waagerechte Geraden',platz:14,x:'<p>Zeichne die Normalparabel in ein Koordinatensystem und löse die Gleichungen mit einer waagerechten Geraden.</p>',f:o,
        weg:T('a',`Zeichne die Gerade y = ${de(w*w)}. Sie schneidet die Normalparabel an zwei Stellen.`)+R(`x² = ${de(w*w)}`)+R(`x_1 = −${de(w)}`)+R(`x_2 = ${de(w)}`)+R(L(-w,w))+T('b',`Zeichne die Gerade y = −${n}. Sie liegt ganz unter der Normalparabel und trifft sie nicht.`)+R(`x² = −${n}`)+R(L())}},
    ()=>{const a=z(2,4),[r,s]=ungleich(-3,3,weit),m=r+s,n=-r*s;
      return{t:'Selbst zeichnen',platz:16,x:`<p>Löse die Gleichung ${term(a,-a*m,-a*n)} = 0. Teile zuerst durch ${a}, zeichne dann die Normalparabel und die Gerade y = mx + n.</p>`,f:[{l:'m =',art:'n',a:m},{l:'n =',art:'n',a:n},menge('Lösungsmenge',[a,-a*m,-a*n],[r,s])],
        weg:P(`Teile durch ${a} und stelle dann nach x² um.`)+R(`${term(a,-a*m,-a*n)} = 0 | : ${a}`,...stelleUm(m,n))+R(`m = ${de(m)}`)+R(`n = ${de(n)}`)+P(`Zeichne die Normalparabel und die Gerade y = ${term(0,m,n)}. Die Schnittpunkte sind (${de(r)}|${r*r}) und (${de(s)}|${s*s}).`)+graph({x:[-4,4],y:[-1,10],v:.4,k:[[1,0,0],[0,m,n]],alt:''})+P('Nur die x-Werte sind Lösungen.')+R(`x_1 = ${de(Math.min(r,s))}`)+R(`x_2 = ${de(Math.max(r,s))}`)+R(L(r,s))}}]},

  'einfache-gleichungen':{titel:'Einfache quadratische Gleichungen',thema,
    merke:'Fehlt der Teil mit x, löst du nach x² auf und ziehst die <strong>Wurzel</strong>. Denk an beide Lösungen, die positive und die negative. Fehlt die Zahl ohne x, kannst du x <strong>ausklammern</strong> und den <strong>Satz vom Nullprodukt</strong> anwenden: Ein Produkt ist genau dann null, wenn mindestens ein Faktor null ist. Teile nie durch x, sonst geht die Lösung 0 verloren.',
    aufgaben:[
    ()=>{const n=z(2,15),a=z(2,6),m=z(2,9),k=z(2,30);
      return{t:'Wurzel ziehen',platz:7,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`x² = ${n*n}`,[1,0,-n*n],[-n,n]),menge(`${term(a,0,-a*m*m)} = 0`,[a,0,-a*m*m],[-m,m]),menge(`x² + ${k} = 0`,[1,0,k],[])],
        weg:T('a','Ziehe auf beiden Seiten die Wurzel.')+wurzel(n*n)+R(L(-n,n))+T('b','Stelle zuerst nach x² um.')+R(`${term(a,0,-a*m*m)} = 0 | + ${a*m*m}`,`${a}x² = ${a*m*m} | : ${a}`)+wurzel(m*m)+R(L(-m,m))+T('c','Stelle nach x² um.')+R(`x² + ${k} = 0 | − ${k}`,`x² = −${k}`)+P('Ein Quadrat ist nie negativ. Die Gleichung hat keine Lösung.')+R(L())}},
    ()=>{const a=z(2,5),m=aus([2,3,5,6,7,8,10,11,13,14,15,17,19,21]),w=Math.sqrt(m);
      return{t:'Mit gerundeten Lösungen',platz:5,x:`<p>Löse ${term(a,0,-a*m)} = 0. Runde auf zwei Nachkommastellen.</p>`,f:[menge('Lösungsmenge',[a,0,-a*m],[-w,w],.0051)],
        weg:P('Stelle zuerst nach x² um und ziehe dann die Wurzel.')+R(`${term(a,0,-a*m)} = 0 | + ${a*m}`,`${a}x² = ${a*m} | : ${a}`)+wurzel(m)+Ant(`Die Lösungen sind ungefähr ${de(-w,2)} und ${de(w,2)}.`)}},
    ()=>{const n=z(2,12)*vz(),a=z(2,5),m=z(2,9)*vz();
      return{t:'Ausklammern',platz:6,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`${term(1,-n,0)} = 0`,[1,-n,0],[0,n]),menge(`${term(a,-a*m,0)} = 0`,[a,-a*m,0],[0,m])],
        weg:T('a','In beiden Teilen steckt ein x. Klammere es aus.')+R(`${term(1,-n,0)} = 0`,`x · ${kl(n)} = 0`)+produkt(0,n)+R(L(0,n))+T('b',`Teile zuerst durch ${a} und klammere dann x aus.`)+R(`${term(a,-a*m,0)} = 0 | : ${a}`,`${term(1,-m,0)} = 0`,`x · ${kl(m)} = 0`)+produkt(0,m)+R(L(0,m))}},
    ()=>{const d=z(1,9)*vz(),n=z(2,9),e=z(1,9)*vz();
      return{t:'Eine Klammer im Quadrat',platz:6,x:'<p>Auch hier hilft das Wurzelziehen. Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`${kl(d)}² = ${n*n}`,[1,-2*d,d*d-n*n],[d-n,d+n]),menge(`${kl(e)}² = 0`,[1,-2*e,e*e],[e])],
        weg:T('a','Ziehe auf beiden Seiten die Wurzel. Es gibt eine positive und eine negative Möglichkeit.')+R(`${kl(d)}² = ${n*n} | √`)+R(`x${plus(-d)} = ${n} | ${gegen(d)}`,`x_1 = ${de(d+n)}`)+R(`x${plus(-d)} = −${n} | ${gegen(d)}`,`x_2 = ${de(d-n)}`)+R(L(d-n,d+n))+T('b','Ein Quadrat ist nur null, wenn die Klammer null ist.')+R(`${kl(e)}² = 0 | √`,...nf(e))+R(L(e))}},
    ()=>{const k=z(2,6),s=z(3,12),t=z(2,6);
      return{t:'Quadrate und fallende Steine',platz:7,x:`<p>${k} gleich große quadratische Beete sind zusammen ${k*s*s} m² groß. Ein Stein fällt in einen Schacht. Nach t Sekunden ist er etwa 5t² Meter gefallen. Der Schacht ist ${5*t*t} m tief.</p>`,f:[{l:'Seitenlänge eines Beetes (in m)',art:'n',a:s},{l:'Fallzeit des Steins (in Sekunden)',art:'n',a:t}],
        weg:T('a','Ein Beet mit der Seitenlänge x hat die Fläche x².')+R(`${k}x² = ${k*s*s} | : ${k}`)+wurzel(s*s)+P('Eine Länge ist nicht negativ. Die negative Lösung passt nicht.')+Ant(`Ein Beet ist ${s} m lang und ${s} m breit.`)+T('b','Der Stein ist unten, wenn er so weit gefallen ist, wie der Schacht tief ist.')+R(`5t² = ${5*t*t} | : 5`)+wurzel(t*t,'t')+P('Eine Zeit ist nicht negativ. Die negative Lösung passt nicht.')+Ant(`Der Stein fällt ${t} Sekunden lang.`)}}]},

  linearfaktorzerlegung:{titel:'Linearfaktorzerlegung',thema,
    merke:'Aus x² + px + q = (x + r)(x + s) kannst du die Lösungen sofort ablesen. Die beiden <strong>Linearfaktoren</strong> findest du mit dem <strong>Satz von Vieta</strong>: Suche zwei Zahlen mit der Summe r + s = p und dem Produkt r · s = q. Die Lösungen sind dann −r und −s, also mit <strong>umgekehrten Vorzeichen</strong>. Steht eine Zahl vor x², teilst du zuerst durch diese Zahl.',
    aufgaben:[
    ()=>{const[r,s]=ungleich(-9,9),d=z(1,9)*vz(),a=z(2,5),[t,u]=ungleich(-9,9);
      return{t:'Direkt ablesen',platz:4,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:[menge(`${kl(r)} · ${kl(s)} = 0`,[1,-r-s,r*s],[r,s]),menge(`${kl(d)}² = 0`,[1,-2*d,d*d],[d]),menge(`${a} · ${kl(t)} · ${kl(u)} = 0`,[a,-a*(t+u),a*t*u],[t,u])],
        weg:T('a')+R(`${kl(r)} · ${kl(s)} = 0`)+produkt(r,s)+R(L(r,s))+T('b','Ein Quadrat ist nur null, wenn die Klammer null ist.')+R(`${kl(d)}² = 0 | √`,...nf(d))+R(L(d))+T('c',`Der Faktor ${a} wird nie null. Du kannst durch ${a} teilen.`)+R(`${a} · ${kl(t)} · ${kl(u)} = 0 | : ${a}`,`${kl(t)} · ${kl(u)} = 0`)+produkt(t,u)+R(L(t,u))}},
    ()=>{const r=z(1,8),s=r+z(1,6);
      return{t:'Zwei Zahlen gesucht',platz:6,x:`<p>Löse ${term(1,r+s,r*s)} = 0. Suche zuerst die Zahlen r und s mit r + s = ${r+s} und r · s = ${r*s}.</p>`,f:[{l:'Die kleinere Zahl',art:'n',a:r},{l:'Die größere Zahl',art:'n',a:s},menge('Lösungsmenge',[1,r+s,r*s],[-r,-s])],
        weg:vieta(-r,-s)}},
    ()=>{const g=[ungleich(-9,9,(r,s)=>r*s<0),ungleich(1,9)],k=g.map(([r,s])=>[1,-r-s,r*s]);
      return{t:'Mit negativen Zahlen',platz:8,x:'<p>Bestimme jeweils die Lösungsmenge.</p>',f:g.map((q,i)=>menge(term(...k[i])+' = 0',k[i],q)),
        weg:g.map(([r,s],i)=>T(teil(i))+vieta(r,s)).join('')}},
    ()=>{const a=z(2,5)*aus([1,1,-1]),[r,s]=ungleich(-7,7),p=-r-s,q=r*s;
      return{t:'Erst durch die Zahl vor x² teilen',platz:7,x:`<p>Löse ${term(a,a*p,a*q)} = 0. Bringe die Gleichung zuerst in die Form x² + px + q = 0.</p>`,f:[{l:'p =',art:'n',a:p},{l:'q =',art:'n',a:q},menge('Lösungsmenge',[a,a*p,a*q],[r,s])],
        weg:P(`Teile die ganze Gleichung durch ${de(a)}, damit vor x² keine Zahl mehr steht.`)+R(`${term(a,a*p,a*q)} = 0 | : ${in_(a)}`,`${term(1,p,q)} = 0`)+R(`p = ${de(p)}`)+R(`q = ${de(q)}`)+vieta(r,s)}},
    ()=>{const[r,s]=ungleich(-9,9);
      return{t:'Eine Gleichung bauen',platz:5,x:`<p>Eine Gleichung x² + px + q = 0 hat die Lösungen ${de(r)} und ${de(s)}.</p>`,f:[{l:'p =',art:'n',a:-r-s},{l:'q =',art:'n',a:r*s}],
        weg:P('Schreibe die Lösungen mit umgekehrtem Vorzeichen in die Linearfaktoren und multipliziere aus.')+R(`${kl(r)} · ${kl(s)} = x²${plus(-s)}x${plus(-r)}x${plus(r*s)}`.replace(/ ([+−]) 1x/g,' $1 x'),`= ${term(1,-r-s,r*s)}`)+P('Vergleiche mit x² + px + q.')+R(`p = ${de(-r-s)}`)+R(`q = ${de(r*s)}`)+Ant(`Die Gleichung heißt ${term(1,-r-s,r*s)} = 0.`)}}]},

  loesungsformel:{titel:'Lösungsformel',thema,
    merke:'Jede Gleichung der Form x² + px + q = 0 kannst du mit der <strong>pq-Formel</strong> lösen: x_1_/_2 = −{p/2} ± √{D} mit der <strong>Diskriminante</strong> D = ({p/2})² − q. Ist D positiv, gibt es zwei Lösungen. Ist D null, gibt es eine Lösung. Ist D negativ, gibt es keine Lösung. Vorher muss vor x² eine 1 stehen und auf der rechten Seite eine 0.',
    aufgaben:[
    ()=>{let r,s;do{[r,s]=ungleich(-9,9)}while((r+s)%2===0);const p=-r-s,q=r*s,D=((r-s)/2)**2;
      return{t:'p und q ablesen',platz:7,x:`<p>Löse ${term(1,p,q)} = 0 mit der pq-Formel.</p>`,f:[{l:'p =',art:'n',a:p},{l:'q =',art:'n',a:q},{l:'Diskriminante D =',art:'n',a:D},menge('Lösungsmenge',[1,p,q],[r,s])],
        weg:P('Berechne zuerst die Diskriminante. Sie steht in der pq-Formel unter der Wurzel.')+R('D = ({p/2})² − q',`= ({${de(p)}/2})² − ${in_(q)}`,`= ${de(p*p/4)}${plus(-q)}`,`= ${de(D)}`)+pq(p,q)}},
    ()=>{const o=['keine','eine','zwei'],q=misch([0,-z(1,6),z(1,20)]).map(D=>{const h=z(1,7)*vz();return[2*h,h*h-D,D]});
      return{t:'Wie viele Lösungen?',platz:7,x:'<p>Berechne jeweils die Diskriminante D und gib die Anzahl der Lösungen an.</p>',f:q.flatMap(([p,c,D])=>[{l:`${term(1,p,c)} = 0: D =`,art:'n',a:D},auswahl('Anzahl der Lösungen',o,o[D<0?0:D?2:1])]),
        weg:P('Berechne D = ({p/2})² − q und achte auf das Vorzeichen von D.')+q.map(([p,c,D],i)=>T(teil(2*i)+' und '+teil(2*i+1),`${term(1,p,c)} = 0`)+R(`D = ({${de(p)}/2})² − ${in_(c)}`,`= ${in_(p/2)}² − ${in_(c)}`,...(c?[`= ${p*p/4}${plus(-c)}`]:[]),`= ${de(D)}`)+Ant(`D ist ${D<0?'negativ':D?'positiv':'null'}. Die Gleichung hat ${anz[D<0?0:D?2:1]}.`)).join('')}},
    ()=>{const a=z(2,4),[r,s]=ungleich(-7,7,(r,s)=>(r+s)%2===0),p=-r-s,q=r*s,h=p/2,D=h*h-q;
      return{t:'Erst umformen',platz:8,x:`<p>Löse ${term(a,0,a*q)} = ${term(0,-a*p,0)}. Bringe die Gleichung zuerst in die Form x² + px + q = 0.</p>`,f:[{l:'p =',art:'n',a:p},{l:'q =',art:'n',a:q},menge('Lösungsmenge',[a,a*p,a*q],[r,s])],
        weg:P('Bringe alles auf die linke Seite und teile durch die Zahl vor x².')+R(`${term(a,0,a*q)} = ${term(0,-a*p,0)} | ${gegen(a*p).replace(/([\d,]+)$/,(_,k)=>(k==='1'?'':k)+'x')}`,`${term(a,a*p,a*q)} = 0 | : ${a}`,`${term(1,p,q)} = 0`)+pq(p,q)}},
    ()=>{const o=['Wurzel ziehen','ausklammern','pq-Formel'],n=z(2,12),q=misch([[term(1,0,-n*n),0,'es fehlt der Teil mit x'],[term(1,z(2,15)*vz(),0),1,'es fehlt die Zahl ohne x'],[term(1,(z(1,5)+.3)*vz(),-z(1,5)),2,'nichts fehlt, und ganze Zahlen passen nicht']]);
      return{t:'Welcher Weg ist am schnellsten?',platz:0,x:'<p>Entscheide, welcher Weg am günstigsten ist.</p>',f:q.map(([t,i])=>auswahl(t+' = 0',o,o[i])),weg:q.map(([t,i,w],j)=>T(teil(j),`In ${t} = 0 ${w.startsWith('es')?'fehlt'+w.slice(8):'fehlt nichts, und ganze Zahlen passen nicht'}.`)+Ant(['Am schnellsten ziehst du die Wurzel.','Am schnellsten klammerst du x aus.','Am schnellsten nimmst du die pq-Formel.'][i])).join('')}},
    ()=>{const h=z(2,9)*vz(),c=h*h,k=z(2,6),o=['keine','eine','zwei'];
      return{t:'Genau eine Lösung',platz:6,x:`<p>Gegeben ist die Gleichung x²${plus(2*h)}x + c = 0.</p>`,f:[{l:'Für welche Zahl c gibt es genau eine Lösung?',art:'n',a:c},{l:'Wie heißt diese Lösung?',art:'n',a:-h},auswahl(`Wie viele Lösungen gibt es für c = ${c+k}?`,o,o[0])],
        weg:T('a','Es gibt genau eine Lösung, wenn die Diskriminante null ist.')+R(`D = ({${de(2*h)}/2})² − c`,`= ${in_(h)}² − c`,`= ${c} − c`)+R(`${c} − c = 0 | + c`,`${c} = c`)+Ant(`Für c = ${c} gibt es genau eine Lösung.`)+T('b','Die Wurzel ist dann null. Es bleibt nur der vordere Teil der pq-Formel.')+R(`x = −{p/2}`,`= −${h<0?`({${de(2*h)}/2})`:`{${2*h}/2}`}`,`= ${de(-h)}`)+Ant(`Die Lösung ist ${de(-h)}.`)+T('c',`Setze c = ${c+k} ein.`)+R(`D = ${c} − ${c+k}`,`= −${k}`)+Ant(`D ist negativ. Für c = ${c+k} gibt es keine Lösung.`)}}]},

  'probleme-loesen':{titel:'Probleme lösen mit quadratischen Gleichungen',thema,
    merke:'Bei <strong>Sachaufgaben</strong> gehst du immer gleich vor. Lege zuerst fest, wofür x steht, und stelle eine <strong>Gleichung</strong> auf. Bringe sie in die Form x² + px + q = 0 und löse sie. Prüfe danach, welche Lösung zur Aufgabe passt, denn Längen und Zeiten sind nicht negativ. Einen <strong>größten Wert</strong> findest du am Scheitelpunkt, genau in der Mitte zwischen den Nullstellen.',
    aufgaben:[
    ()=>{const n=z(6,24);
      return{t:'Zahlenrätsel',platz:7,x:`<p>Multipliziert man eine natürliche Zahl x mit der nächstgrößeren Zahl, erhält man ${n*(n+1)}.</p>`,f:[menge(`Lösungsmenge von x · (x + 1) = ${n*(n+1)}`,[1,1,-n*(n+1)],[n,-n-1]),{l:'Die gesuchte natürliche Zahl',art:'n',a:n}],
        weg:T('a','Stelle eine Gleichung auf und bringe sie in die Form x² + px + q = 0.')+R(`x · (x + 1) = ${n*(n+1)}`,`x² + x = ${n*(n+1)} | − ${n*(n+1)}`,`x² + x − ${n*(n+1)} = 0`)+pq(1,-n*(n+1))+T('b','Eine natürliche Zahl ist nicht negativ. Mache die Probe.')+R(`${n} · ${n+1} = ${n*(n+1)}`)+Ant(`Die gesuchte Zahl ist ${n}.`)}},
    ()=>{const b=z(2,5)*5,h=b+z(1,3)*5,r=z(2,6),A=(b+2*r)*(h+2*r),k=(b+h)/2,o=misch([`(${b} + x) · (${h} + x) = ${A}`,`(${b} + 2x) · (${h} + 2x) = ${A}`,`${b} · ${h} + 2x = ${A}`]);
      return{t:'Der Bilderrahmen',platz:9,x:`<p>Ein Foto ist ${b} cm breit und ${h} cm hoch. Es bekommt einen Rahmen, der überall gleich breit ist. Foto und Rahmen haben zusammen eine Fläche von ${A} cm².</p>`,f:[auswahl('Welche Gleichung passt?',o,`(${b} + 2x) · (${h} + 2x) = ${A}`),{l:'Breite des Rahmens (in cm)',art:'n',a:r}],
        weg:T('a',`x ist die Breite des Rahmens. Er kommt auf beiden Seiten dazu. Zusammen ist das Bild also ${b} + 2x breit und ${h} + 2x hoch.`)+Ant(`Die passende Gleichung ist (${b} + 2x) · (${h} + 2x) = ${A}.`)+T('b','Multipliziere aus und bringe die Gleichung in die Form x² + px + q = 0.')
          +R(`(${b} + 2x) · (${h} + 2x) = ${A}`,`${b*h} + ${2*b}x + ${2*h}x + 4x² = ${A}`,`4x² + ${2*(b+h)}x + ${b*h} = ${A} | − ${A}`,`${term(4,2*(b+h),b*h-A)} = 0 | : 4`,`${term(1,k,(b*h-A)/4)} = 0`)+pq(k,(b*h-A)/4,'x',1)+P('Eine Breite ist nicht negativ. Mache die Probe mit der positiven Lösung.')+R(`(${b} + 2 · ${r}) · (${h} + 2 · ${r}) = ${b+2*r} · ${h+2*r}`,`= ${A}`)+Ant(`Der Rahmen ist ${r} cm breit.`)}},
    ()=>{const[T_,u]=aus([[3,1],[4,2],[5,1],[6,2],[5,3],[7,1]]),b=5*(T_-u),c=5*T_*u,m=(T_-u)/2,H=5*m*m+c;
      return{t:'Die Wasserrakete',platz:9,x:`<p>Eine Wasserrakete startet von einem Dach. Ihre Höhe über dem Boden nach t Sekunden beträgt etwa h(t) = −5t² + ${b}t + ${c} (in Metern).</p>`,f:[{l:'Höhe des Daches (in m)',art:'n',a:c},{l:'Nach wie vielen Sekunden landet sie auf dem Boden?',art:'n',a:T_},{l:'Nach wie vielen Sekunden ist sie am höchsten?',art:'n',a:m},{l:'Größte Höhe (in m)',art:'n',a:H}],
        weg:T('a','Beim Start ist t = 0.')+R(`h(0) = −5 · 0² + ${b} · 0 + ${c}`,`= ${c}`)+Ant(`Das Dach ist ${c} m hoch.`)+T('b','Am Boden ist die Höhe null.')+R(`${term(-5,b,c).replace(/x/g,'t')} = 0 | : (−5)`,`${term(1,u-T_,-T_*u).replace(/x/g,'t')} = 0`)+pq(u-T_,-T_*u,'t',1)+P('Eine Zeit ist nicht negativ.')+Ant(`Die Rakete landet nach ${T_} Sekunden.`)
          +T('c','Der höchste Punkt liegt genau in der Mitte zwischen den beiden Nullstellen.')+R(`t = (−${u} + ${T_}) : 2`,`= ${T_-u} : 2`,`= ${de(m)}`)+Ant(`Nach ${m===1?'einer Sekunde':de(m)+' Sekunden'} ist sie am höchsten.`)+T('d',`Setze t = ${de(m)} ein.`)+R(`h(${de(m)}) = −5 · ${de(m)}² + ${b} · ${de(m)} + ${c}`,`= ${de(-5*m*m)} + ${de(b*m)} + ${c}`,`= ${de(H)}`)+Ant(`Die größte Höhe beträgt ${de(H)} m.`)}},
    ()=>{const k=z(3,12),Z=4*k,o=misch([`A(x) = x · (${Z} − x)`,`A(x) = x · (${Z} − 2x)`,`A(x) = 2x · (${Z} − 2x)`]),t=aus(['Kaninchengehege','Gemüsebeet','Hühnergehege']);
      return{t:'Die größte Fläche',platz:8,x:`<p>An einer Hauswand soll mit ${Z} m Zaun ein rechteckiges ${t} entstehen. An der Hauswand braucht man keinen Zaun. Die beiden Seiten, die von der Wand weggehen, sind jeweils x Meter lang.</p>`,f:[auswahl('Welcher Term beschreibt die Fläche?',o,`A(x) = x · (${Z} − 2x)`),{l:'Für welches x ist die Fläche am größten? (in m)',art:'n',a:k},{l:'Größte Fläche (in m²)',art:'n',a:2*k*k}],
        weg:T('a',`Zwei Seiten sind je x Meter lang. Für die Seite gegenüber der Wand bleiben ${Z} − 2x Meter Zaun.`)+Ant(`Der passende Term ist A(x) = x · (${Z} − 2x).`)+T('b','Berechne die Nullstellen. Der größte Wert liegt genau in der Mitte.')+R(`x · (${Z} − 2x) = 0`)+R('x_1 = 0')+R(`${Z} − 2x = 0 | − ${Z}`,`−2x = −${Z} | : (−2)`,`x_2 = ${2*k}`)+R(`x = (0 + ${2*k}) : 2`,`= ${k}`)+Ant(`Für x = ${k} m ist die Fläche am größten.`)
          +T('c',`Setze x = ${k} ein.`)+R(`A(${k}) = ${k} · (${Z} − 2 · ${k})`,`= ${k} · ${2*k}`,`= ${2*k*k}`)+Ant(`Die größte Fläche beträgt ${2*k*k} m².`)}},
    ()=>{const[a,b,c]=aus([[3,4,5],[5,12,13],[8,15,17],[6,8,10],[9,12,15],[7,24,25],[12,16,20],[20,21,29]]),d=b-a;
      return{t:'Das rechtwinklige Dreieck',platz:9,x:`<p>In einem rechtwinkligen Dreieck ist eine Kathete ${d} cm länger als die andere. Die Hypotenuse ist ${c} cm lang.</p>`,f:[{l:'Kürzere Kathete (in cm)',art:'n',a},{l:'Längere Kathete (in cm)',art:'n',a:b}],
        weg:P(`x ist die Länge der kürzeren Kathete. Die längere ist dann x + ${d}. Setze in den Satz des Pythagoras ein.`)+R(`x² + (x + ${d})² = ${c}²`,`x² + x² + ${2*d}x + ${d*d} = ${c*c}`,`2x² + ${2*d}x + ${d*d} = ${c*c} | − ${c*c}`,`${term(2,2*d,d*d-c*c)} = 0 | : 2`,`${term(1,d,(d*d-c*c)/2)} = 0`)+pq(d,(d*d-c*c)/2,'x',1)+P('Eine Länge ist nicht negativ. Berechne jetzt die zweite Kathete und mache die Probe.')+R(`${a} + ${d} = ${b}`)+R(`${a}² + ${b}² = ${a*a} + ${b*b}`,`= ${c*c}`,`= ${c}²`)+Ant(`Die Katheten sind ${a} cm und ${b} cm lang.`)}}]}
  };
})();
