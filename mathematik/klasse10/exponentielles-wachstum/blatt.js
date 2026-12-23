/* Aufgaben mit Zufallszahlen für die Arbeitsblätter (PDF) zum Thema Exponentielles Wachstum */
(()=>{
  const{zuf:z,de:d,graph,tafelText}=Mathe,{R,P,A:Ant,T,lo,ist}=Mathe.weg,aus=a=>a[z(0,a.length-1)],thema='Exponentielles Wachstum';
  const auswahl=(l,o,richtig)=>({l,art:'w',o,a:o.indexOf(richtig)}),n=(l,a)=>({l,art:'n',a:+a.toFixed(6)}),glatt=a=>Math.abs(a-+a.toFixed(2))<1e-9,ea=a=>(glatt(a)?'':'etwa ')+d(a,2),nr=(l,a)=>({l:l+(glatt(a)?'':', gerundet'),art:'n',a:+a.toFixed(2),tol:.011}),fak=(zu,p)=>+(zu?1+p/100:1-p/100).toFixed(4);
  const qWeg=(zu,p)=>R(`q = 1 ${zu?'+':'−'} ${d(p/100)}`,`= ${d(fak(zu,p))}`),satz=(zu,p)=>`${d(p)} % sind ${d(p/100)}. Es ist eine ${zu?'Zunahme':'Abnahme'}.`;
  const wz=(e,x)=>(e===2?'√{':`√^${e}{`)+x+'}',op=e=>e===2?'√':`√^${e}`;
  // a · q^e = b nach q auflösen
  const qAus=(a,q,e)=>R(`${d(a)} · q^${e} = ${d(a*q**e)} | : ${d(a)}`,`q^${e} = ${d(q**e)} | ${op(e)}`,`q = ${wz(e,d(q**e))}`,`= ${d(q)}`)+(e===2?P('q ist immer positiv. Deshalb gibt es nur diese Lösung.'):'');

  Mathe.blaetter={
  'wachstum-und-wachstumsfaktor':{titel:'Wachstum und Wachstumsfaktor',thema,
    merke:'<strong>Lineares Wachstum</strong>: In jedem Schritt kommt der gleiche <strong>Summand</strong> dazu. <strong>Exponentielles Wachstum</strong>: In jedem Schritt wird mit dem gleichen <strong>Faktor</strong> q multipliziert. Bei einer Zunahme ist q = 1 + p, bei einer Abnahme ist q = 1 − p. Den Bestand berechnest du mit B(t) = B(0) · q^t.',
    aufgaben:[
    ()=>{const a=z(2,19),b=z(3,45),c=aus([.5,1.5,2.5,3.5]);
      return{t:'Vom Prozentsatz zum Faktor',platz:4,x:'<p>Bestimme jeweils den Wachstumsfaktor q.</p>',f:[n(`Zunahme um ${a} %`,fak(1,a)),n(`Abnahme um ${b} %`,fak(0,b)),n(`Zunahme um ${d(c)} %`,fak(1,c))],
        weg:T('a',satz(1,a))+qWeg(1,a)+T('b',satz(0,b))+qWeg(0,b)+T('c',satz(1,c))+qWeg(1,c)}},
    ()=>{const a=z(2,30),b=z(2,30),o=['Zunahme','Abnahme'];
      return{t:'Vom Faktor zum Prozentsatz',platz:3,x:'<p>Wie verändert sich der Bestand in jedem Schritt?</p>',f:[auswahl(`q = ${d(fak(1,a))}`,o,'Zunahme'),n(`Prozentsatz bei q = ${d(fak(1,a))} (in %)`,a),auswahl(`q = ${d(fak(0,b))}`,o,'Abnahme'),n(`Prozentsatz bei q = ${d(fak(0,b))} (in %)`,b)],
        weg:T('a und b',`${d(fak(1,a))} ist größer als 1.`)+R(`p = ${d(fak(1,a))} − 1`,`= ${d(a/100)}`,`= ${a} %`)+Ant(`Es ist eine Zunahme um ${a} %.`)+T('c und d',`${d(fak(0,b))} ist kleiner als 1.`)+R(`p = 1 − ${d(fak(0,b))}`,`= ${d(b/100)}`,`= ${b} %`)+Ant(`Es ist eine Abnahme um ${b} %.`)}},
    ()=>{const a=z(3,9)*10,s=z(3,15),q=aus([1.1,1.2,1.5,2]),b=z(2,8)*(q===2?10:100),A=[0,1,2,3].map(t=>a+s*t),B=[0,1,2,3].map(t=>+(b*q**t).toFixed(4)),o=['linear','exponentiell'];
      return{t:'Linear oder exponentiell?',platz:5,x:'<p>Untersuche die beiden Tabellen.</p>'+tafelText([['t','0','1','2','3'],['A(t)',...A.map(x=>d(x))],['B(t)',...B.map(x=>d(x))]]),f:[auswahl('Das Wachstum von A ist',o,'linear'),n('Summand bei A',s),auswahl('Das Wachstum von B ist',o,'exponentiell'),n('Faktor bei B',q)],
        weg:T('a und b','Berechne die Differenzen von A.')+[1,2,3].map(i=>R(`${A[i]} − ${A[i-1]} = ${s}`)).join('')+Ant(`Es kommt immer ${s} dazu. Das Wachstum ist linear.`)+T('c und d','Berechne die Quotienten von B.')+[1,2,3].map(i=>R(`{${d(B[i])}/${d(B[i-1])}} = ${d(q)}`)).join('')+Ant(`Es wird immer mit ${d(q)} multipliziert. Das Wachstum ist exponentiell.`)}},
    ()=>{const k=z(4,40)*100,p=z(1,5),q=fak(1,p),t=z(4,9);
      return{t:'Das Sparkonto',platz:6,x:`<p>Auf einem Sparkonto liegen ${k} €. Jedes Jahr kommen ${p} % Zinsen dazu.</p>`,f:[n('Wachstumsfaktor q',q),n('Guthaben nach einem Jahr (in €)',k*q),nr(`Guthaben nach ${t} Jahren (in €)`,k*q**t)],
        weg:T('a',satz(1,p))+qWeg(1,p)+T('b',`Die Gleichung lautet G(t) = ${k} · ${d(q)}^t.`)+R(`G(1) = ${k} · ${d(q)}`,`= ${d(k*q)}`)+Ant(`Nach einem Jahr sind es ${d(k*q)} €.`)+T('c','Rechne zuerst die Potenz aus.')+R(`G(${t}) = ${k} · ${d(q)}^${t}`,ist(k*q**t,2))+Ant(`Nach ${t} Jahren sind es ${ea(k*q**t)} €.`)}},
    ()=>{const k=z(8,30)*100,p=aus([10,12,15,20,25]),q=fak(0,p),t=z(2,5);let h=1;while(q**h>.5)h++;
      return{t:'Ein Gerät verliert an Wert',platz:7,x:`<p>Ein Computer kostet neu ${k} €. Jedes Jahr verliert er ${p} % seines Werts.</p>`,f:[n('Wachstumsfaktor q',q),nr(`Wert nach ${t} Jahren (in €)`,k*q**t),n('Nach wie vielen ganzen Jahren ist er zum ersten Mal weniger als die Hälfte wert?',h)],
        weg:T('a',satz(0,p))+qWeg(0,p)+T('b',`Setze t = ${t} in W(t) = ${k} · ${d(q)}^t ein.`)+R(`W(${t}) = ${k} · ${d(q)}^${t}`,ist(k*q**t,2))+Ant(`Nach ${t} Jahren ist er ${ea(k*q**t)} € wert.`)+T('c',`Die Hälfte sind ${k/2} €. Probiere ganze Jahre aus.`)+R(`W(${h-1}) = ${k} · ${d(q)}^${h-1}`,ist(k*q**(h-1),2))+P(`Das ist mehr als ${k/2} €.`)+R(`W(${h}) = ${k} · ${d(q)}^${h}`,ist(k*q**h,2))+P(`Das ist weniger als ${k/2} €.`)+Ant(`Nach ${h} Jahren ist er weniger als die Hälfte wert.`)}}]},

  exponentialfunktionen:{titel:'Exponentialfunktionen',thema,
    merke:'Eine <strong>Exponentialfunktion</strong> hat die Form f(x) = a · q^x. Der <strong>Anfangswert</strong> a = f(0) steht auf der y-Achse. Ist der <strong>Wachstumsfaktor</strong> q größer als 1, steigt der Graph. Liegt q zwischen 0 und 1, fällt er. Regeln: q^0 = 1, q^{−n} = {1/q^n} und q^{1/n} = √^n{q}.',
    aufgaben:[
    ()=>{const q=aus([2,4,5]),a=q*z(1,4)*(q===2?2:1),e=z(2,3);
      return{t:'Funktionswerte berechnen',platz:5,x:`<p>Gegeben ist f(x) = ${a} · ${q}^x.</p>`,f:[n('f(0)',a),n(`f(${e})`,a*q**e),n('f(−1)',a/q)],
        weg:T('a','Hoch null ergibt immer 1.')+R(`f(0) = ${a} · ${q}^0`,`= ${a} · 1`,`= ${a}`)+T('b')+R(`f(${e}) = ${a} · ${q}^${e}`,`= ${a} · ${q**e}`,`= ${a*q**e}`)+T('c','Ein negativer Exponent bedeutet Kehrwert.')+R(`f(−1) = ${a} · ${q}^{−1}`,`= ${a} · {1/${q}}`,`= ${a/q}`)}},
    ()=>{const A=aus([1,2,4,5]),f1=aus({1:[2,3],2:[3,4],4:[1,2,3],5:[1,2,3,4]}[A]),Q=f1/A,ex=Q*Q*A;
      return{t:'Die Gleichung ablesen',platz:5,x:'<p>Lies zwei Punkte am Graphen ab und bestimme f(x) = a · q^x.</p>'+graph({x:[-2,6],y:[-1,7],v:.8,fn:[[x=>A*Q**x,0]],punkte:[[0,A,''],[1,f1,'']],alt:''}),f:[n('Anfangswert a',A),n('Wachstumsfaktor q',Q),nr('f(2)',ex)],
        weg:T('a')+R('a = f(0)',`= ${A}`)+T('b',`Am Graphen liest du f(1) = ${f1} ab.`)+R('q = {f(1)/f(0)}',`= {${f1}/${A}}`,`= ${d(Q)}`)+Ant(`Die Gleichung lautet f(x) = ${A} · ${d(Q)}^x.`)+T('c')+R(`f(2) = ${A} · ${d(Q)}^2`,ist(ex,2))}},
    ()=>{const a=z(2,9),e=z(2,3),q=aus(e===2?[3,4,5,6]:[2,3,4]);
      return{t:'Gleichung aus zwei Punkten',platz:6,x:`<p>Der Graph von f(x) = a · q^x geht durch P(0|${a}) und Q(${e}|${a*q**e}).</p>`,f:[n('Anfangswert a',a),n('Wachstumsfaktor q',q)],weg:T('a','P liegt auf der y-Achse.')+R(`a = ${a}`)+T('b','Setze Q ein.')+qAus(a,q,e)+Ant(`Die Gleichung lautet f(x) = ${a} · ${q}^x.`)}},
    ()=>{const a=z(2,7),q=aus([2,3,4,5]);
      return{t:'Der Anfangswert fehlt',platz:7,x:`<p>Der Graph von f(x) = a · q^x geht durch A(1|${a*q}) und B(3|${a*q**3}).</p>`,f:[n('Wachstumsfaktor q',q),n('Anfangswert a',a)],
        weg:T('a','Setze beide Punkte ein.')+R(`a · q^3 = ${a*q**3}`)+R(`a · q = ${a*q}`)+P('Teile die erste Gleichung durch die zweite. Dabei fällt a weg.')+R(`{a · q^3/a · q} = {${a*q**3}/${a*q}}`)+R(`q^2 = ${q*q} | √`,`q = ${q}`)+P('q ist immer positiv. Deshalb gibt es nur diese Lösung.')+T('b',`Setze q = ${q} in a · q = ${a*q} ein.`)+R(`a · ${q} = ${a*q} | : ${q}`,`a = ${a}`)+Ant(`Die Gleichung lautet f(x) = ${a} · ${q}^x.`)}},
    ()=>{const zu=Math.random()<.5,h=z(2,6),b=zu?z(2,9)*100:z(2,9)*80,k=zu?2:.5,wort=zu?'verdoppelt':'halbiert';
      return{t:zu?'Die Verdopplungszeit':'Die Halbwertszeit',platz:6,x:`<p>Ein Bestand von ${b} ${wort} sich alle ${h} Stunden.</p>`,f:[n(`Bestand nach ${2*h} Stunden`,b*k**2),n(`Bestand nach ${3*h} Stunden`,b*k**3),nr('Wachstumsfaktor q für eine Stunde',k**(1/h))],
        weg:T('a',`${2*h} Stunden sind 2 mal ${h} Stunden.`)+R(`${b} · ${d(k)} · ${d(k)} = ${b*k**2}`)+T('b',`${3*h} Stunden sind 3 mal ${h} Stunden.`)+R(`${b} · ${d(k)} · ${d(k)} · ${d(k)} = ${b*k**3}`)+T('c',`In ${h} Stunden wird ${h}-mal mit q multipliziert.`)+R(`q^${h} = ${d(k)} | ${op(h)}`)+R(`q = ${wz(h,d(k))}`,ist(k**(1/h),2))}}]},

  'exponentialgleichungen-und-logarithmen':{titel:'Exponentialgleichungen und Logarithmen',thema,
    merke:'Bei einer <strong>Exponentialgleichung</strong> steht die gesuchte Zahl im <strong>Exponenten</strong>. Aus a^x = b wird x = log_a(b). Das ist der <strong>Logarithmus</strong> von b zur <strong>Basis</strong> a. Mit dem Taschenrechner rechnest du log_a(b) = {log(b)/log(a)}. Bringe vorher die <strong>Potenz</strong> allein auf eine Seite.',
    aufgaben:[
    ()=>{const a=aus([2,3,5]),x=z(2,a===2?6:a===3?4:3),y=z(2,6),b=aus([2,3,4,5]),v=z(1,b===2?4:2);
      return{t:'Logarithmen im Kopf',platz:4,x:'<p>Bestimme die Logarithmen ohne Taschenrechner.</p>',f:[n(`log_${a}(${a**x})`,x),n(`log(${10**y})`,y),n(`log_${b}({1/${b**v}})`,-v),n(`log_${b+4}(1)`,0)],
        weg:T('a',`${a} hoch wie viel ergibt ${a**x}?`)+R(`${a}^${x} = ${a**x}`)+R(`log_${a}(${a**x}) = ${x}`)+T('b','Ohne Angabe ist die Basis 10.')+R(`10^${y} = ${10**y}`)+R(`log(${10**y}) = ${y}`)+T('c','Ein Bruch entsteht durch einen negativen Exponenten.')+R(`${b}^{−${v}} = {1/${b**v}}`)+R(`log_${b}({1/${b**v}}) = −${v}`)+T('d','Hoch null ergibt immer 1.')+R(`${b+4}^0 = 1`)+R(`log_${b+4}(1) = 0`)}},
    ()=>{const a=aus([2,3,4,5]),k=z(1,a===2?6:3),c=z(a**k+1,a**(k+1)-1);
      return{t:'Erst schätzen, dann rechnen',platz:5,x:`<p>Löse die Gleichung ${a}^x = ${c}. Schätze zuerst, zwischen welchen ganzen Zahlen x liegt.</p>`,f:[n('x ist größer als',k),n('x ist kleiner als',k+1),nr('x',Math.log(c)/Math.log(a))],
        weg:T('a und b','Probiere ganze Zahlen aus.')+R(`${a}^${k} = ${a**k}`)+P(`${a**k} ist zu klein.`)+R(`${a}^${k+1} = ${a**(k+1)}`)+P(`${a**(k+1)} ist zu groß.`)+Ant(`x liegt zwischen ${k} und ${k+1}.`)+T('c')+R(lo(a,c))}},
    ()=>{const b=aus([2,3,4]),x=z(2,b===2?6:b===3?4:3),a=z(2,6),r=a*b**x,c=z(1,Math.min(20,r-1));
      return{t:'Gleichung umformen',platz:7,x:`<p>Löse die Gleichung ${a} · ${b}^x − ${c} = ${r-c}.</p>`,f:[n(`Zwischenergebnis: ${b}^x =`,b**x),n('Lösung x =',x)],
        weg:T('a','Bringe die Potenz allein auf eine Seite.')+R(`${a} · ${b}^x − ${c} = ${r-c} | + ${c}`,`${a} · ${b}^x = ${r} | : ${a}`,`${b}^x = ${b**x}`)+T('b','Schreibe x als Logarithmus.')+R(`x = log_${b}(${b**x})`,`= ${x}`)+P('Denn es gilt:')+R(`${b}^${x} = ${b**x}`)}},
    ()=>{const a=z(2,9)*100,m=z(2,6),p=z(4,30),q=fak(1,p),t=Math.log(m)/Math.log(q);
      return{t:'Wann ist es so weit?',platz:8,x:`<p>Ein Kanal hat ${a} Abonnenten. Jede Woche kommen ${p} % dazu. Wann sind es ${a*m}?</p>`,f:[n('Wachstumsfaktor q',q),nr('Zeit t (in Wochen)',t)],
        weg:T('a',satz(1,p))+qWeg(1,p)+T('b')+R(`${a} · ${d(q)}^t = ${a*m} | : ${a}`,`${d(q)}^t = ${m}`)+P('Schreibe t als Logarithmus.')+R(lo(q,m,'t'))+Ant(`Nach ${ea(t)} Wochen sind es ${a*m} Abonnenten.`)}},
    ()=>{const m=z(2,20)*10,p=z(4,30),q=fak(0,p),t=Math.log(.5)/Math.log(q);
      return{t:'Die Halbwertszeit',platz:8,x:`<p>Von ${m} mg eines Medikaments werden jede Stunde ${p} % abgebaut.</p>`,f:[n('Wachstumsfaktor q',q),n('Hälfte der Anfangsmenge (in mg)',m/2),nr('Halbwertszeit (in Stunden)',t)],
        weg:T('a',satz(0,p))+qWeg(0,p)+T('b')+R(`${m} : 2 = ${m/2}`)+T('c')+R(`${m} · ${d(q)}^t = ${m/2} | : ${m}`,`${d(q)}^t = 0,5`)+R(lo(q,.5,'t'))+Ant(`Die Halbwertszeit beträgt ${ea(t)} Stunden.`)}}]},

  'wachstumsprozesse-modellieren':{titel:'Wachstumsprozesse modellieren',thema,
    merke:'Vier Schritte: <strong>Modell wählen</strong>, <strong>Gleichung aufstellen</strong>, <strong>Modell prüfen</strong>, <strong>Modell nutzen und hinterfragen</strong>. Sind die <strong>Differenzen</strong> fast gleich, passt ein lineares Modell f(t) = m · t + n. Sind die <strong>Quotienten</strong> fast gleich, passt ein exponentielles Modell f(t) = a · q^t.',
    aufgaben:[
    ()=>{const ex=Math.random()<.5,a=ex?z(3,8)*100:z(5,9)*10,q=aus([1.2,1.3,1.4]),m=z(40,60),r=()=>ex?z(-3,3):z(-1,1),W=[0,1,2,3].map(t=>Math.round(ex?a*q**t:a+m*t)+(t?r():0)),D=[1,2,3].map(i=>W[i]-W[i-1]),Q=[1,2,3].map(i=>W[i]/W[i-1]),o=['linear','exponentiell'];
      return{t:'Welches Modell passt?',platz:6,x:'<p>Untersuche die Messwerte. Runde die Quotienten auf zwei Nachkommastellen.</p>'+tafelText([['t','0','1','2','3'],['Messwert',...W.map(String)]]),f:[n('Erste Differenz',D[0]),n('Letzte Differenz',D[2]),nr('Erster Quotient',Q[0]),nr('Letzter Quotient',Q[2]),auswahl('Welches Modell passt?',o,ex?'exponentiell':'linear')],
        weg:T('a und b','Berechne die Differenzen.')+[0,1,2].map(i=>R(`${W[i+1]} − ${W[i]} = ${D[i]}`)).join('')+T('c und d','Berechne die Quotienten.')+[0,1,2].map(i=>R(`{${W[i+1]}/${W[i]}} ${ist(Q[i],2)}`)).join('')+T('e',ex?'Die Quotienten sind fast gleich, die Differenzen werden größer.':'Die Differenzen sind fast gleich, die Quotienten werden kleiner.')+Ant(`Es passt ein ${ex?'exponentielles':'lineares'} Modell.`)}},
    ()=>{const q=aus([1.1,1.2,1.3,1.4,1.5]),a=z(2,9)*1000,t=z(4,6),e=z(2,3);
      return{t:'Die Modellfunktion aufstellen',platz:7,x:`<p>Am Anfang wurden ${a} Bakterien gezählt, nach ${e} Stunden ${d(a*q**e)}. Das Wachstum ist exponentiell.</p>`,f:[n('Anfangswert a',a),n('Wachstumsfaktor q',q),nr(`Vorhersage für t = ${t}`,a*q**t)],
        weg:T('a')+R(`a = ${a}`)+T('b','Setze den zweiten Messwert in f(t) = a · q^t ein.')+qAus(a,q,e)+Ant(`Die Modellfunktion ist f(t) = ${a} · ${d(q)}^t.`)+T('c')+R(`f(${t}) = ${a} · ${d(q)}^${t}`,ist(a*q**t,2))+Ant(`Nach ${t} Stunden sind es etwa ${d(a*q**t,0)} Bakterien.`)}},
    ()=>{const m=z(2,12),h=z(6,12),b=m*h,e=z(2,4);
      return{t:'Ein lineares Modell',platz:7,x:`<p>Ein Wassertank enthält am Anfang ${b} Liter. Nach ${e} Stunden sind es noch ${b-m*e} Liter. Der Tank wird gleichmäßig leerer.</p>`,f:[n('Änderung pro Stunde (in Litern, mit Vorzeichen)',-m),n('Wassermenge nach 5 Stunden (in Litern)',b-5*m),n('Nach wie vielen Stunden ist der Tank leer?',h)],
        weg:T('a','Teile die Änderung der Menge durch die Zeit.')+R(`{${b-m*e} − ${b}/${e}} = {−${m*e}/${e}}`,`= −${m}`)+Ant(`Das Modell ist f(t) = −${m} · t + ${b}.`)+T('b')+R(`f(5) = −${m} · 5 + ${b}`,`= −${5*m} + ${b}`,`= ${b-5*m}`)+Ant(`Nach 5 Stunden sind es ${b-5*m} Liter.`)+T('c','Leer heißt: Die Menge ist 0.')+R(`−${m} · t + ${b} = 0 | − ${b}`,`−${m} · t = −${b} | : (−${m})`,`t = ${h}`)+Ant(`Nach ${h} Stunden ist der Tank leer.`)}},
    ()=>{const q=aus([1.1,1.2,1.5]),a=z(2,8)*1000,W=[a,a*q*q,a*q**3].map(x=>+x.toFixed(4));
      return{t:'Messwerte mit Lücken',platz:6,x:'<p>Das Wachstum ist exponentiell. Der Wert bei t = 1 fehlt.</p>'+tafelText([['t','0','2','3'],['f(t)',...W.map(x=>d(x))]]),f:[n('Quotient {f(2)/f(0)}',q*q),n('Wachstumsfaktor q',q),n('Fehlender Wert bei t = 1',a*q)],
        weg:T('a')+R(`{${d(W[1])}/${d(a)}} = ${d(q*q)}`)+T('b','Von 0 bis 2 sind es zwei Schritte.')+R(`q^2 = ${d(q*q)} | √`,`q = √{${d(q*q)}}`,`= ${d(q)}`)+P('Mache die Probe mit den letzten beiden Werten.')+R(`{${d(W[2])}/${d(W[1])}} = ${d(q)}`)+T('c')+R(`f(1) = ${d(a)} · ${d(q)}`,`= ${d(a*q)}`)}},
    ()=>{const q=aus([.8,.9]),a=z(5,12)*10,s=z(2,3),F=[1,2,3,4].map(t=>a*q**t),W=F.map((x,i)=>Math.round(x)+(i+1===s?-z(12,18):0));
      return{t:'Der Ausreißer',platz:6,x:`<p>Das Modell ist f(t) = ${a} · ${d(q)}^t. Ein Messwert ist ein Ausreißer.</p>`+tafelText([['t','1','2','3','4'],['Messwert',...W.map(String)]]),f:[...F.map((x,i)=>nr(`f(${i+1})`,x)),n('Der Ausreißer liegt bei t =',s)],
        weg:F.map((x,i)=>T('abcd'[i])+R(`f(${i+1}) = ${a} · ${d(q)}${i?'^'+(i+1):''}`,ist(x,2))).join('')+T('e','Vergleiche die Modellwerte mit den Messwerten.')+Ant(`Bei t = ${s} ist der Messwert viel kleiner als der Modellwert. Dort liegt der Ausreißer.`)}}]}};
})();
