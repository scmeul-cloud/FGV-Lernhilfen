/* Aufgaben mit Zufallszahlen für die Arbeitsblätter (PDF) zum Thema Trigonometrische Funktionen */
(()=>{
  const{zuf:z,de:d,kreis,sinus}=Mathe,{R,P,A:Ant,T,ist,tf,au,pi,zweiS,zweiC,periode,bAus,bogen,grad,mitte,ampl}=Mathe.weg,aus=a=>a[z(0,a.length-1)],thema='Trigonometrische Funktionen';
  const auswahl=(l,o,richtig)=>({l,art:'w',o,a:o.indexOf(richtig)}),n=(l,a)=>({l,art:'n',a:+a.toFixed(6)});
  // sonstige Werte auf zwei, Winkel auf eine Nachkommastelle
  const nr=(l,a,t=.011)=>({l,art:'n',a:+a.toFixed(2),tol:t}),na=(l,a)=>({l,art:'n',a:+a.toFixed(1),tol:.11});
  const VZ=['positiv','negativ'],vz=x=>x<0?'negativ':'positiv',plusD=e=>e?(e<0?' − ':' + ')+d(Math.abs(e)):'';

  Mathe.blaetter={
  einheitskreis:{titel:'Sinus und Kosinus am Einheitskreis',thema,
    merke:'Der <strong>Einheitskreis</strong> hat den Radius 1. Für den Punkt P auf dem Kreis gilt P(cos(α)|sin(α)): Der <strong>Kosinus</strong> ist die <strong>x-Koordinate</strong>, der <strong>Sinus</strong> ist die <strong>y-Koordinate</strong>. Den gleichen Sinus haben α und 180° − α, den gleichen Kosinus haben α und 360° − α.',
    aufgaben:[
    ()=>{const w=aus([z(15,75),z(105,165)]),x=tf('cos',w),y=tf('sin',w);
      return{t:'Koordinaten von P',platz:4,x:`<p>Der Zeiger steht bei ${w}°. Berechne die Koordinaten von P.</p>`+kreis(w,{txt:w+'°',lot:1}),f:[nr('x-Koordinate',x),nr('y-Koordinate',y)],
        weg:T('a','Die x-Koordinate ist der Kosinus.')+R(`x = cos(${w}°)`,ist(x,2))+T('b','Die y-Koordinate ist der Sinus.')+R(`y = sin(${w}°)`,ist(y,2))+Ant(`Der Punkt ist etwa P(${d(x,2)}|${d(y,2)}).`)}},
    ()=>{const a=z(95,175),b=aus([z(185,265),z(275,355)]),lage=w=>w<180?'links oben':w<270?'links unten':'rechts unten';
      return{t:'Positiv oder negativ?',platz:0,x:'<p>Überlege, wo P auf dem Einheitskreis liegt.</p>',f:[auswahl(`sin(${a}°)`,VZ,vz(tf('sin',a))),auswahl(`cos(${a}°)`,VZ,vz(tf('cos',a))),auswahl(`sin(${b}°)`,VZ,vz(tf('sin',b))),auswahl(`cos(${b}°)`,VZ,vz(tf('cos',b)))],
        weg:P(`Bei ${a}° liegt P ${lage(a)}.`)+T('a')+R(`sin(${a}°) ${ist(tf('sin',a),2)}`)+T('b')+R(`cos(${a}°) ${ist(tf('cos',a),2)}`)+P(`Bei ${b}° liegt P ${lage(b)}.`)+T('c')+R(`sin(${b}°) ${ist(tf('sin',b),2)}`)+T('d')+R(`cos(${b}°) ${ist(tf('cos',b),2)}`)}},
    ()=>{const v=z(1,9)/10,a=au('sin',v);
      return{t:'Zwei Winkel zum Sinus',platz:5,x:`<p>Für welche Winkel zwischen 0° und 360° gilt sin(α) = ${d(v)}?</p>`+kreis(null,{hoehe:v,alt:'Einheitskreis mit einer waagerechten Linie'}),f:[na('kleinerer Winkel (in °)',a),na('größerer Winkel (in °)',180-a)],weg:zweiS(v)+Ant(`Die Winkel sind etwa ${d(a,1)}° und ${d(180-a,1)}° groß.`)}},
    ()=>{const v=z(1,9)/10,a=au('cos',v);
      return{t:'Zwei Winkel zum Kosinus',platz:5,x:`<p>Für welche Winkel zwischen 0° und 360° gilt cos(α) = ${d(v)}?</p>`,f:[na('kleinerer Winkel (in °)',a),na('größerer Winkel (in °)',360-a)],weg:zweiC(v)+Ant(`Die Winkel sind etwa ${d(a,1)}° und ${d(360-a,1)}° groß.`)}},
    ()=>{const v=-z(1,9)/10,a=au('sin',v);
      return{t:'Ein negativer Sinus',platz:6,x:`<p>Für welche Winkel zwischen 0° und 360° gilt sin(α) = ${d(v)}?</p>`,f:[na('kleinerer Winkel (in °)',180-a),na('größerer Winkel (in °)',360+a)],weg:zweiS(v)+Ant(`Die Winkel sind etwa ${d(180-a,1)}° und ${d(360+a,1)}° groß.`)}}]},

  sinusfunktion:{titel:'Die Sinusfunktion',thema,
    merke:'Der Graph der <strong>Sinusfunktion</strong> schwingt zwischen −1 und 1. Nach 360° oder 2π wiederholt er sich, das ist die <strong>Periode</strong>. Das <strong>Bogenmaß</strong> x zum Winkel α ist x = α · {π/180°}, zurück gilt α = x · {180°/π}. Für Werte im Bogenmaß steht der Taschenrechner auf <strong>RAD</strong>.',
    aufgaben:[
    ()=>{const a=15*z(1,11),b=15*z(13,23);
      return{t:'Vom Gradmaß zum Bogenmaß',platz:5,x:'<p>Gib das Bogenmaß als Vielfaches von π und gerundet an.</p>',f:[nr(`${a}°`,a*Math.PI/180),nr(`${b}°`,b*Math.PI/180)],weg:T('a')+bogen(a)+T('b')+bogen(b)}},
    ()=>{const m=aus([3,4,6,5,9,10,12]),k=aus([1,2,3,5,7].filter(q=>q%m)),t=pi(k,m),x=z(5,60)/10;
      return{t:'Vom Bogenmaß zum Gradmaß',rad:1,platz:5,x:'<p>Rechne in das Gradmaß um.</p>',f:[n(`${t} (in °)`,180*k/m),na(`${d(x)} (in °)`,x*180/Math.PI)],weg:T('a')+grad(Math.PI*k/m,t)+T('b')+grad(x)}},
    ()=>{const a=aus([30,90,150,180,210,270,330]),k=z(1,2),b=aus([30,90,150]),A=a+360*k,s=Math.round(tf('sin',a)*2)/2,r=Math.round(tf('sin',360-b)*2)/2;
      return{t:'Große und negative Winkel',platz:4,x:'<p>Finde zuerst einen Winkel zwischen 0° und 360° mit dem gleichen Sinus. Gib dann den Wert an.</p>',f:[n(`sin(${A}°)`,s),n(`sin(−${b}°)`,r)],
        weg:T('a',`Ziehe ${k===1?'eine volle Drehung':'zwei volle Drehungen'} ab: ${A}° − ${360*k}° = ${a}°.`)+R(`sin(${A}°) = sin(${a}°)`,`= ${d(s)}`)+T('b',`Zähle eine volle Drehung dazu: −${b}° + 360° = ${360-b}°.`)+R(`sin(−${b}°) = sin(${360-b}°)`,`= ${d(r)}`)}},
    ()=>{const x=z(5,30)/10,y=z(35,62)/10;
      return{t:'Werte im Bogenmaß',rad:1,platz:3,x:'<p>Stelle den Taschenrechner auf RAD und berechne.</p>',f:[nr(`sin(${d(x)})`,Math.sin(x)),nr(`cos(${d(x)})`,Math.cos(x)),nr(`sin(${d(y)})`,Math.sin(y))],
        weg:T('a')+R(`sin(${d(x)}) ${ist(Math.sin(x),2)}`)+T('b')+R(`cos(${d(x)}) ${ist(Math.cos(x),2)}`)+T('c')+R(`sin(${d(y)}) ${ist(Math.sin(y),2)}`)}},
    ()=>{const v=z(1,9)/10,a=Math.asin(v);
      return{t:'Stellen zu einem Wert',rad:1,platz:6,x:`<p>Gesucht sind Stellen x im Bogenmaß mit sin(x) = ${d(v)}.</p>`+sinus([[1,1],[0,1,v,1]],{alt:'Sinusgraph mit einer waagerechten Linie'}),f:[nr('kleinste positive Stelle',a),nr('zweite Stelle',Math.PI-a),nr('dritte Stelle',2*Math.PI+a)],
        weg:T('a')+R(`sin(x) = ${d(v)} | sin^{−1}`,`x_1 = sin^{−1}(${d(v)})`,ist(a,2))+T('b','Der Bogen ist symmetrisch. Rechne im Taschenrechner mit dem genauen Wert für x_1.')+R(`x_2 = π − x_1`,`= π − sin^{−1}(${d(v)})`,ist(Math.PI-a,2))+T('c','Nach 2π wiederholt sich der Wert.')+R(`x_3 = x_1 + 2π`,`= sin^{−1}(${d(v)}) + 2π`,ist(2*Math.PI+a,2))}}]},

  transformationen:{titel:'Transformationen der Sinusfunktion',thema,
    merke:'Bei f(x) = a · sin(b · x) + d ist a die <strong>Amplitude</strong>, also der größte Ausschlag. Aus b berechnest du die <strong>Periode</strong> p = {2π/b}. Die Zahl d verschiebt den Graphen in y-Richtung, er schwingt um die <strong>Mittellinie</strong> y = d. Der größte Wert ist d + a, der kleinste ist d − a.',
    aufgaben:[
    ()=>{const a=aus([.5,1.5,2,3,4,5]),b=aus([.25,.5,2,3,4,5,6,8]);
      return{t:'Amplitude und Periode',rad:1,platz:4,x:`<p>Gegeben ist f(x) = ${d(a)} · sin(${d(b)}x).</p>`,f:[n('Amplitude',a),nr('Periode',2*Math.PI/b),n('größter Wert',a),n('kleinster Wert',-a)],
        weg:T('a','Die Amplitude steht vor dem Sinus.')+R(`a = ${d(a)}`)+T('b',`Vor dem x steht b = ${d(b)}.`)+periode(b)+T('c')+R(`${d(a)} · 1 = ${d(a)}`)+T('d')+R(`${d(a)} · (−1) = ${d(-a)}`)}},
    ()=>{const a=aus([.5,1,1.5,2,3]),e=aus([-4,-3,-2,-1,1,2,3,4,5]);
      return{t:'Verschoben in y-Richtung',platz:3,x:`<p>Gegeben ist f(x) = ${a===1?'':d(a)+' · '}sin(x)${plusD(e)}.</p>`,f:[n('Die Mittellinie liegt bei y =',e),n('größter Wert',e+a),n('kleinster Wert',e-a)],
        weg:T('a',`Am Ende steht d = ${d(e)}.`)+Ant(`Die Mittellinie ist y = ${d(e)}.`)+T('b',`Gehe um die Amplitude ${d(a)} nach oben.`)+R(`${d(e)} + ${d(a)} = ${d(e+a)}`)+T('c','Gehe um die Amplitude nach unten.')+R(`${d(e)} − ${d(a)} = ${d(e-a)}`)}},
    ()=>{const p=z(3,12),q=aus([4,6,8,10]);
      return{t:'Den Faktor b bestimmen',rad:1,platz:7,x:'<p>Von f(x) = sin(b · x) kennst du die Periode p. Berechne b.</p>',f:[nr(`p = ${p}`,2*Math.PI/p),nr(`p = ${pi(q)}`,2/q)],weg:T('a')+bAus(p)+T('b')+bAus(q,1)}},
    ()=>{const a=z(1,3),p=z(3,8);
      return{t:'Vom Graphen zur Gleichung',rad:1,platz:6,x:'<p>Der Graph gehört zu f(x) = a · sin(b · x). Lies a und die Periode p ab und berechne b.</p>'+sinus([[a,2*Math.PI/p]],{zahl:1,x:[0,p+2.6],alt:`Sinusgraph mit der Amplitude ${a} und der Periode ${p}`}),f:[n('a',a),n('Periode p',p),nr('b',2*Math.PI/p)],
        weg:T('a',`Der höchste Punkt liegt bei ${a}.`)+R(`a = ${a}`)+T('b',`Ein Berg und ein Tal reichen zusammen von 0 bis ${p}.`)+R(`p = ${p}`)+T('c')+bAus(p)+Ant(`Die Gleichung ist f(x) = ${a===1?'':a+' · '}sin(${pi(2,p)} · x).`)}},
    ()=>{const a=z(2,5),b=aus([.5,2,3]),e=z(1,6),x=z(1,6)*.5,y=a*Math.sin(b*x)+e;
      return{t:'Werte berechnen',rad:1,platz:4,x:`<p>Gegeben ist f(x) = ${a} · sin(${d(b)}x) + ${e}. Rechne im Bogenmaß.</p>`,f:[n('f(0)',e),nr(`f(${d(x)})`,y)],
        weg:T('a')+R(`f(0) = ${a} · sin(${d(b)} · 0) + ${e}`,`= ${a} · 0 + ${e}`,`= ${e}`)+T('b')+R(`f(${d(x)}) = ${a} · sin(${d(b)} · ${d(x)}) + ${e}`,`= ${a} · sin(${d(b*x)}) + ${e}`,ist(y,2))}}]},

  'periodische-vorgaenge':{titel:'Periodische Vorgänge beschreiben',thema,
    merke:'Ein <strong>periodischer Vorgang</strong> lässt sich oft mit f(t) = a · sin(b · t) + d beschreiben. Es gilt d = {größter + kleinster Wert/2}, a = {größter − kleinster Wert/2} und b = {2π/T}. Dabei ist T die <strong>Periodendauer</strong>. Der Taschenrechner steht auf <strong>RAD</strong>.',
    aufgaben:[
    ()=>{const k=z(2,12),g=k+2*z(3,14),t=aus([4,5,6,8,10,12,16,20]);
      return{t:'Das Karussell',rad:1,platz:7,x:`<p>Eine Gondel schwebt zwischen ${k} m und ${g} m Höhe auf und ab. Nach ${t} Sekunden wiederholt sich die Bewegung. Stelle das Modell f(t) = a · sin(b · t) + d auf.</p>`,f:[n('Amplitude a',(g-k)/2),n('Mittellinie d',(g+k)/2),nr('Faktor b',2*Math.PI/t)],
        weg:T('a')+ampl(g,k)+T('b')+mitte(g,k)+T('c',`Die Periodendauer ist T = ${t}.`)+bAus(t,0,'T')+Ant(`Das Modell ist f(t) = ${(g-k)/2} · sin(${pi(2,t)} · t) + ${d((g+k)/2)}.`)}},
    ()=>{const a=z(3,9),e=z(a+1,20),t=aus([6,8,10,12,24]),b=pi(2,t),br=b.startsWith('{')?b.slice(1,-1).split('/'):[b,'1'];
      return{t:'Ein Modell lesen',rad:1,platz:4,x:`<p>Eine Temperatur in °C wird durch f(t) = ${a} · sin(${b} · t) + ${e} beschrieben. Dabei ist t die Zeit in Stunden.</p>`,f:[n('höchste Temperatur (in °C)',e+a),n('niedrigste Temperatur (in °C)',e-a),n('Periodendauer T (in Stunden)',t)],
        weg:T('a')+R(`${e} + ${a} = ${e+a}`)+T('b')+R(`${e} − ${a} = ${e-a}`)+T('c','Teilen durch einen Bruch heißt: mit dem Kehrwert malnehmen.')+R(`T = 2π : ${b}`,`= 2π · {${br[1]}/${br[0]}}`,`= ${t}`)}},
    ()=>{const a=z(2,9),e=z(a+1,18),t=aus([6,8,10,12]),x=z(1,t-1),y=x+t,b=pi(2,t),v=a*Math.sin(2*Math.PI/t*x)+e;
      return{t:'Mit dem Modell rechnen',rad:1,platz:4,x:`<p>Es gilt f(t) = ${a} · sin(${b} · t) + ${e}. Die Periodendauer ist ${t}.</p>`,f:[nr(`f(${x})`,v),nr(`f(${y})`,v)],
        weg:T('a')+R(`f(${x}) = ${a} · sin(${b} · ${x}) + ${e}`,ist(v,2))+T('b',`${y} − ${t} = ${x}. Nach einer Periodendauer wiederholt sich der Wert.`)+R(`f(${y}) = f(${x})`,ist(v,2))}},
    ()=>{const a=z(3,8),e=z(a+2,20),t=aus([8,12]),x=z(1,3),v=a*Math.sin(2*Math.PI/t*x)+e,V=+v.toFixed(2),ab=aus([-.4,-.3,-.2,.2,.3,.4]),m=+(V+ab).toFixed(1),q=Math.abs(m-V);
      return{t:'Passt das Modell?',rad:1,platz:4,x:`<p>Das Modell ist f(t) = ${a} · sin(${pi(2,t)} · t) + ${e}. Gemessen wurde bei t = ${x} der Wert ${d(m)}.</p>`,f:[nr(`f(${x})`,v),nr('Abweichung (als positive Zahl)',q,.021)],
        weg:T('a')+R(`f(${x}) = ${a} · sin(${pi(2,t)} · ${x}) + ${e}`,ist(v,2))+T('b','Ziehe den kleineren vom größeren Wert ab.')+R(`${d(Math.max(m,V),2)} − ${d(Math.min(m,V),2)} = ${d(q,2)}`)+Ant(`Die Abweichung ist mit ${d(q,2)} klein.`)}},
    ()=>{const k=z(1,5),a=z(5,20),g=k+2*a,t=4*z(2,6),c=t/4;
      return{t:'Start am tiefsten Punkt',rad:1,platz:7,x:`<p>Ein Riesenrad startet mit deiner Gondel ganz unten in ${k} m Höhe. Ganz oben bist du ${g} m hoch. Eine Runde dauert ${t} Minuten. Das Modell ist f(t) = a · sin(b · (t − c)) + d.</p>`+sinus([[a,2*Math.PI/t,k+a,0,c]],{zahl:1,x:[0,Math.min(t+1,18)],y:[-g*.09,g+4],v:Math.min(t+1,18)/(g+4)*.5,sy:10,nx:'t',ny:'Höhe in m',alt:'Sinusgraph der Höhe, der am tiefsten Punkt startet'}),f:[n('Amplitude a',a),n('Mittellinie d',k+a),nr('Faktor b',2*Math.PI/t),n('Verschiebung c (in Minuten)',c)],
        weg:T('a')+ampl(g,k)+T('b')+mitte(g,k)+T('c')+bAus(t,0,'T')+T('d','Von ganz unten bis zur Mitte dauert es ein Viertel der Periodendauer.')+R(`c = ${t} : 4`,`= ${c}`)+Ant(`Das Modell ist f(t) = ${a} · sin(${pi(2,t)} · (t − ${c})) + ${k+a}.`)}}]}};
})();
