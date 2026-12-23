/* Aufgaben mit Zufallszahlen für die Arbeitsblätter (PDF) zum Thema Trigonometrie */
(()=>{
  const{zuf:z,de:d,rechtw,dreieck,dreieckSws}=Mathe,{R,P,A:Ant,T,ist,tf,au,oben,unten,winkel,kath,kosS,kosW}=Mathe.weg,aus=a=>a[z(0,a.length-1)],thema='Trigonometrie';
  const auswahl=(l,o,richtig)=>({l,art:'w',o,a:o.indexOf(richtig)}),n=(l,a)=>({l,art:'n',a:+a.toFixed(6)}),glatt=(a,k=2)=>Math.abs(a-+a.toFixed(k))<1e-9;
  // Länge auf zwei, Winkel auf eine Nachkommastelle; r = gerundeter Wert mit „etwa“
  const nr=(l,a,t=.011)=>({l,art:'n',a:+a.toFixed(2),tol:t}),na=(l,a)=>({l,art:'n',a:+a.toFixed(1),tol:.11}),et=(a,k=2)=>(glatt(a,k)?'':'etwa ')+d(a,k);
  const seite=(b,c,al)=>Math.sqrt(b*b+c*c-2*b*c*tf('cos',al)),wink=(a,b,c)=>au('cos',(b*b+c*c-a*a)/2/b/c),FN=['Sinus','Kosinus','Tangens'];
  const misch=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=z(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};

  Mathe.blaetter={
  'sinus-und-kosinus':{titel:'Sinus und Kosinus',thema,
    merke:'Im <strong>rechtwinkligen Dreieck</strong> liegt die <strong>Hypotenuse</strong> gegenüber vom rechten Winkel. Die <strong>Gegenkathete</strong> liegt gegenüber vom Winkel α, die <strong>Ankathete</strong> liegt an α an. Es gilt sin(α) = {Gegenkathete/Hypotenuse} und cos(α) = {Ankathete/Hypotenuse}. Mit sin^{−1} und cos^{−1} berechnest du den Winkel.',
    aufgaben:[
    ()=>{const[r,s,t]=misch(['x','y','z']),o=['x','y','z'];
      return{t:'Seiten benennen',platz:2,x:'<p>Welche Seite ist gemeint?</p>'+rechtw(z(28,52),{n:['','',''],s:[r,s,t],w:['α','β','']}),f:[auswahl('Hypotenuse',o,t),auswahl('Gegenkathete von α',o,r),auswahl('Ankathete von α',o,s),auswahl('Ankathete von β',o,r)],
        weg:T('a',`Die Hypotenuse ist ${t}. Sie liegt gegenüber vom rechten Winkel.`)+T('b',`Die Gegenkathete von α ist ${r}. Sie liegt gegenüber von α.`)+T('c',`Die Ankathete von α ist ${s}. Sie liegt an α an.`)+T('d',`Die Ankathete von β ist ${r}. Sie liegt an β an.`)}},
    ()=>{const al=z(20,70),c=z(5,18);
      return{t:'Zwei Katheten berechnen',platz:7,x:'<p>Berechne die Längen der beiden Katheten.</p>'+rechtw(al,{s:['a','b',c+' cm'],w:[al+'°','',''],blau:[0,1]}),f:[nr('Seite a (in cm)',c*tf('sin',al)),nr('Seite b (in cm)',c*tf('cos',al))],
        weg:T('a',`a ist die Gegenkathete, ${c} cm ist die Hypotenuse. Nimm den Sinus.`)+oben('sin',al,c,'a')+Ant(`Die Seite a ist ${et(c*tf('sin',al))} cm lang.`)+T('b','b ist die Ankathete. Nimm den Kosinus.')+oben('cos',al,c,'b')+Ant(`Die Seite b ist ${et(c*tf('cos',al))} cm lang.`)}},
    ()=>{const al=z(20,70),k=z(0,1),v=z(3,15),f=k?'cos':'sin',c=v/tf(f,al);
      return{t:'Die Hypotenuse berechnen',platz:6,x:`<p>In einem Dreieck mit dem rechten Winkel bei C ist ${k?'b':'a'} = ${v} cm und α = ${al}°. Zeichne eine Skizze.</p>`,f:[nr('Hypotenuse c (in cm)',c),n('Winkel β (in °)',90-al)],
        weg:T('a',`${k?'b ist die Ankathete':'a ist die Gegenkathete'} von α. Nimm den ${k?'Kosinus':'Sinus'}.`)+unten(f,al,v,'c')+Ant(`Die Hypotenuse ist ${et(c)} cm lang.`)+T('b','α und β ergeben zusammen 90°.')+R(`β = 90° − ${al}°`,`= ${90-al}°`)+Ant(`Der Winkel β ist ${90-al}° groß.`)}},
    ()=>{const k=z(0,1),c=z(6,16),q=z(2,c-1),f=k?'cos':'sin',a=au(f,q/c),b=90-+a.toFixed(1);
      return{t:'Winkel berechnen',platz:6,x:'<p>Berechne die beiden spitzen Winkel.</p>'+rechtw(a,{s:[k?'':q+' cm',k?q+' cm':'',c+' cm'],w:['α','β','']}),f:[na('Winkel α (in °)',a),na('Winkel β (in °)',b)],
        weg:T('a',`${q} cm ist die ${k?'Ankathete':'Gegenkathete'} von α, ${c} cm ist die Hypotenuse.`)+winkel(f,q,c)+Ant(`Der Winkel α ist ${et(a,1)}° groß.`)+T('b','α und β ergeben zusammen 90°.')+R(`β = 90° − ${d(a,1)}°`,`= ${d(b,1)}°`)+Ant(`Der Winkel β ist ${et(a,1).startsWith('etwa')?'etwa ':''}${d(b,1)}° groß.`)}},
    ()=>{const l=z(6,16)/2,al=z(62,78),h=l*tf('sin',al),b=l*tf('cos',al);
      return{t:'Die Leiter an der Wand',platz:7,x:`<p>Eine ${d(l)} m lange Leiter lehnt an einer Wand. Sie bildet mit dem Boden einen Winkel von ${al}°.</p>`,f:[nr('Höhe, die sie erreicht (in m)',h),nr('Abstand von der Wand am Boden (in m)',b)],
        weg:P('Die Leiter ist die Hypotenuse. Die Höhe h ist die Gegenkathete, der Abstand b ist die Ankathete.')+T('a')+oben('sin',al,l,'h')+Ant(`Die Leiter reicht ${et(h)} m hoch.`)+T('b')+oben('cos',al,l,'b')+Ant(`Unten steht sie ${et(b)} m von der Wand entfernt.`)}}]},

  tangens:{titel:'Tangens',thema,
    merke:'Der <strong>Tangens</strong> verbindet die beiden <strong>Katheten</strong>: tan(α) = {Gegenkathete/Ankathete}. Mit tan^{−1} berechnest du den Winkel. Für die <strong>Steigung</strong> m einer Geraden und ihren <strong>Steigungswinkel</strong> α gilt tan(α) = m. 12 % Steigung bedeuten m = 0,12.',
    aufgaben:[
    ()=>{const al=z(18,72),b=z(3,15);
      return{t:'Die Gegenkathete berechnen',platz:4,x:'<p>Berechne die Seite a.</p>'+rechtw(al,{s:['a',b+' cm',''],w:[al+'°','',''],blau:[0]}),f:[nr('Seite a (in cm)',b*tf('tan',al))],
        weg:P(`a ist die Gegenkathete, ${b} cm ist die Ankathete. Nimm den Tangens.`)+oben('tan',al,b,'a')+Ant(`Die Seite a ist ${et(b*tf('tan',al))} cm lang.`)}},
    ()=>{const al=z(25,72),a=z(3,15),b=a/tf('tan',al);
      return{t:'Die Ankathete berechnen',platz:5,x:'<p>Berechne die Seite b.</p>'+rechtw(al,{s:[a+' cm','b',''],w:[al+'°','',''],blau:[1]}),f:[nr('Seite b (in cm)',b)],
        weg:P(`${a} cm ist die Gegenkathete, b ist die Ankathete. Die gesuchte Seite steht unten im Bruch.`)+unten('tan',al,a,'b')+Ant(`Die Seite b ist ${et(b)} cm lang.`)}},
    ()=>{let a,b;do{a=z(2,14);b=z(3,14)}while(a===b||a/b>3||b/a>3);const w=au('tan',a/b),be=90-+w.toFixed(1);
      return{t:'Winkel aus zwei Katheten',platz:5,x:'<p>Berechne die beiden spitzen Winkel.</p>'+rechtw(w,{s:[a+' cm',b+' cm',''],w:['α','β','']}),f:[na('Winkel α (in °)',w),na('Winkel β (in °)',be)],
        weg:T('a',`${a} cm ist die Gegenkathete, ${b} cm ist die Ankathete von α.`)+winkel('tan',a,b)+Ant(`Der Winkel α ist etwa ${d(w,1)}° groß.`)+T('b','α und β ergeben zusammen 90°.')+R(`β = 90° − ${d(w,1)}°`,`= ${d(be,1)}°`)+Ant(`Der Winkel β ist etwa ${d(be,1)}° groß.`)}},
    ()=>{const m=aus([.5,.8,1.2,1.5,2,2.5,3]),k=-aus([.2,.3,.6,.75,1.25,1.8]),t=z(1,6),u=z(1,6),zl=(v,m)=>[`tan(α) = ${d(m)} | tan^{−1}`,`α = tan^{−1}(${d(m)})`,ist(au('tan',m),1)+'°'];
      return{t:'Steigungswinkel von Geraden',platz:4,x:'<p>Bestimme die Steigungswinkel der beiden Geraden.</p>',f:[na(`y = ${d(m)}x + ${t} (in °)`,au('tan',m)),na(`y = ${d(k)}x + ${u} (in °)`,au('tan',k))],
        weg:T('a',`Die Steigung ist m = ${d(m)}.`)+R(...zl(0,m))+T('b',`Die Steigung ist m = ${d(k)}. Die Gerade fällt, deshalb ist der Winkel negativ.`)+R(...zl(0,k))}},
    ()=>{const p=z(5,24),s=z(3,20)*100,g=z(8,35),m=tf('tan',g);
      return{t:'Steigungen am Berg',platz:6,x:`<p>Eine Straße hat ${p} % Steigung. Eine Skipiste fällt unter einem Winkel von ${g}° ab.</p>`,f:[na('Steigungswinkel der Straße (in °)',au('tan',p/100)),n(`Höhenunterschied der Straße auf ${s} m waagerechter Strecke (in m)`,s*p/100),na('Gefälle der Skipiste (in %)',m*100)],
        weg:T('a',`${p} % sind ${d(p/100)}.`)+R(`tan(α) = ${d(p/100)} | tan^{−1}`,`α = tan^{−1}(${d(p/100)})`,ist(au('tan',p/100),1)+'°')+Ant(`Der Steigungswinkel ist etwa ${d(au('tan',p/100),1)}° groß.`)+T('b','Multipliziere die Strecke mit der Steigung.')+R(`h = ${s} · ${d(p/100)}`,`= ${d(s*p/100)}`)+Ant(`Der Höhenunterschied beträgt ${d(s*p/100)} m.`)+T('c','Berechne den Tangens und schreibe ihn in Prozent.')+R(`m = tan(${g}°)`,`≈ ${d(m,3)}`)+Ant(`Das Gefälle beträgt etwa ${d(m*100,1)} %.`)}}]},

  'probleme-loesen':{titel:'Probleme lösen mit Dreiecken',thema,
    merke:'So gehst du vor: <strong>1.</strong> Kläre, was gegeben und was gesucht ist. <strong>2.</strong> Zeichne eine <strong>Skizze</strong> und suche <strong>rechtwinklige Teildreiecke</strong>. Oft hilft eine <strong>Höhe</strong>. <strong>3.</strong> Wähle Sinus, Kosinus oder Tangens und rechne. <strong>4.</strong> Prüfe dein Ergebnis und schreibe einen Antwortsatz. Runde erst am Ende.',
    aufgaben:[
    ()=>{const s=z(15,70),al=z(20,58),a=aus([1.4,1.5,1.6,1.7]),x=s*tf('tan',al),[was,der]=aus([['ein Hochhaus','Das Hochhaus'],['ein Windrad','Das Windrad'],['einen Sendemast','Der Sendemast'],['eine Tanne','Die Tanne']]);
      return{t:'Höhen bestimmen',platz:6,x:`<p>Du siehst ${was} aus ${s} m Entfernung. Der Höhenwinkel zur Spitze ist ${al}° groß. Deine Augen sind ${d(a)} m über dem Boden.</p>`,f:[nr('Teil x über der Augenhöhe (in m)',x),nr('ganze Höhe (in m)',x+a,.031)],
        weg:T('a',`x ist die Gegenkathete von ${al}°, ${s} m ist die Ankathete.`)+oben('tan',al,s,'x')+T('b','Zähle die Augenhöhe dazu.')+R(`Höhe = ${d(x,2)} + ${d(a)}`,`= ${d(+x.toFixed(2)+a,2)}`)+Ant(`${der} ist etwa ${d(x+a,2)} m hoch.`)}},
    ()=>{const g=2*z(3,9),al=z(28,65),h=g/2*tf('tan',al),s=g/2/tf('cos',al);
      return{t:'Das gleichschenklige Dreieck',platz:9,x:`<p>Die Grundseite ist ${g} cm lang, die Winkel an der Grundseite sind ${al}° groß.</p>`+dreieck({P:[[0,0],[g,0],[g/2,h]],n:['','',''],s:['','s',g+' cm'],w:[al+'°',al+'°',''],hoehe:'h',blau:[1]}),f:[nr('Höhe h (in cm)',h),nr('Schenkel s (in cm)',s),nr('Flächeninhalt (in cm²)',g*h/2,.03+g*.006)],
        weg:P(`Die Höhe teilt die Grundseite in zwei gleiche Hälften: ${g} : 2 = ${g/2}.`)+T('a',`h ist die Gegenkathete, ${g/2} cm ist die Ankathete von ${al}°.`)+oben('tan',al,g/2,'h')+T('b','s ist die Hypotenuse.')+unten('cos',al,g/2,'s')+T('c','Fläche = {1/2} · Grundseite · Höhe. Rechne mit dem genauen Wert für h.')+R(`A = {1/2} · ${g} · ${g/2} · tan(${al}°)`,ist(g*h/2,2))+Ant(`Die Höhe ist ${et(h)} cm, ein Schenkel ${et(s)} cm lang. Die Fläche ist ${et(g*h/2)} cm² groß.`)}},
    ()=>{const b=z(6,14),al=z(30,48),be=z(50,70),h=b*tf('sin',al),p=b*tf('cos',al),q=h/tf('tan',be);
      return{t:'Zwei Teildreiecke',platz:10,x:'<p>Berechne die Höhe h und die Breite des Dachs. Die Höhe teilt die Breite in das linke Stück p und das rechte Stück q.</p>'+dreieck({P:[[0,0],[p+q,0],[p,h]],s:['',b+' m',''],w:[al+'°',be+'°',''],hoehe:'h',hs:'l'}),f:[nr('Höhe h (in m)',h),nr('linkes Stück p (in m)',p),nr('rechtes Stück q (in m)',q,.031),nr('ganze Breite (in m)',p+q,.041)],
        weg:T('a',`Im linken Dreieck ist ${b} m die Hypotenuse. h ist die Gegenkathete von ${al}°.`)+oben('sin',al,b,'h')+T('b',`p ist die Ankathete von ${al}°.`)+oben('cos',al,b,'p')+T('c',`Im rechten Dreieck ist h die Gegenkathete und q die Ankathete von ${be}°. Rechne im Taschenrechner mit dem genauen Wert für h.`)+R(`tan(${be}°) = {h/q} | · q`,`q · tan(${be}°) = h | : tan(${be}°)`,`q = {h/tan(${be}°)}`,`≈ ${d(q,2)}`)+T('d')+R(`p + q = ${d(p,2)} + ${d(q,2)}`,`= ${d(+p.toFixed(2)+ +q.toFixed(2),2)}`)+(Math.abs(+p.toFixed(2)+ +q.toFixed(2)-+(p+q).toFixed(2))>.001?P(`Mit genauen Werten erhältst du ${d(p+q,2)}.`):'')+Ant(`Das Dach ist etwa ${d(p+q,2)} m breit.`)}},
    ()=>{const h=z(4,18)*5,g=z(24,40),k=z(10,20),x=h/tf('tan',g),y=h/tf('tan',k);
      return{t:'Der Tiefenwinkel',platz:8,x:`<p>Von einem ${h} m hohen Leuchtturm siehst du zwei Boote in einer Linie. Die Tiefenwinkel sind ${g}° und ${k}° groß.</p>`,f:[nr(`Entfernung bei ${g}° (in m)`,x),nr(`Entfernung bei ${k}° (in m)`,y),nr('Abstand der Boote (in m)',y-x,.031)],
        weg:P(`Am Boot findest du den Tiefenwinkel als Wechselwinkel wieder. ${h} m ist die Gegenkathete, die Entfernung ist die Ankathete.`)+T('a')+unten('tan',g,h,'x')+T('b')+unten('tan',k,h,'y')+T('c')+R(`${d(y,2)} − ${d(x,2)} = ${d(+y.toFixed(2)-+x.toFixed(2),2)}`)+(Math.abs(+y.toFixed(2)-+x.toFixed(2)-+(y-x).toFixed(2))>.001?P(`Mit genauen Werten erhältst du ${d(y-x,2)}.`):'')+Ant(`Die Boote sind etwa ${d(y-x,2)} m voneinander entfernt.`)}},
    ()=>{const s=z(4,12),w=2*z(20,40),e=2*s*tf('cos',w/2),f=2*s*tf('sin',w/2);
      return{t:'Die Raute',platz:8,x:`<p>Eine Raute hat ${s} cm lange Seiten und bei A einen Winkel von ${w}°. Die Diagonalen stehen senkrecht aufeinander und halbieren die Winkel. Die Diagonale e geht durch A.</p>`,f:[nr('Diagonale e (in cm)',e,.021),nr('Diagonale f (in cm)',f,.021),nr('Flächeninhalt (in cm²)',e*f/2,.03+s*.012)],
        weg:P(`Betrachte eines der vier rechtwinkligen Teildreiecke. Die Hypotenuse ist ${s} cm lang, der Winkel bei A ist ${w}° : 2 = ${w/2}° groß.`)+T('a','Die halbe Diagonale ist die Ankathete. Verdopple sie.')+R(`e = 2 · ${s} · cos(${w/2}°)`,ist(e,2))+T('b','Die halbe Diagonale ist die Gegenkathete. Verdopple sie.')+R(`f = 2 · ${s} · sin(${w/2}°)`,ist(f,2))+T('c','Fläche = {1/2} · e · f. Rechne mit den genauen Werten.')+R(`A = {1/2} · ${2*s} · cos(${w/2}°) · ${2*s} · sin(${w/2}°)`,ist(e*f/2,2))+Ant(`Die Diagonalen sind ${et(e)} cm und ${et(f)} cm lang. Die Fläche ist ${et(e*f/2)} cm² groß.`)}}]},

  kosinussatz:{titel:'Der Kosinussatz',thema,
    merke:'Der <strong>Kosinussatz</strong> gilt in jedem Dreieck: a² = b² + c² − 2bc · cos(α), b² = a² + c² − 2ac · cos(β) und c² = a² + b² − 2ab · cos(γ). Der Winkel liegt gegenüber von der Seite links. Rechne <strong>Punkt vor Strich</strong>. Bei <strong>stumpfen Winkeln</strong> ist der Kosinus negativ. Die drei Winkel ergeben zusammen 180°.',
    aufgaben:[
    ()=>{const b=z(4,12),c=z(5,13),al=z(30,80),a=seite(b,c,al);
      return{t:'Eine Seite berechnen',platz:6,x:'<p>Berechne die Seite a.</p>'+dreieckSws(b,c,al,{s:['a',b+' cm',c+' cm'],w:[al+'°','',''],blau:[0]}),f:[nr('Seite a (in cm)',a,.021)],
        weg:P(`Die Seiten b = ${b} cm und c = ${c} cm schließen den Winkel α = ${al}° ein.`)+kosS('a',b,c,al)+Ant(`Die Seite a ist ${et(a)} cm lang.`)}},
    ()=>{const a=z(3,10),b=z(3,10),g=z(95,145),c=seite(a,b,g);
      return{t:'Ein stumpfer Winkel',platz:6,x:`<p>Gegeben sind a = ${a} cm, b = ${b} cm und γ = ${g}°.</p>`,f:[nr('Seite c (in cm)',c,.021)],
        weg:P(`c liegt gegenüber von γ. Der Winkel ist stumpf, deshalb ist cos(${g}°) negativ. Minus mal minus ergibt plus.`)+kosS('c',a,b,g)+Ant(`Die Seite c ist ${et(c)} cm lang.`)}},
    ()=>{let a,b,c;do{a=z(4,12);b=z(4,12);c=z(4,12)}while(a+b<c+2||a+c<b+2||b+c<a+2||a*a===b*b+c*c||b*b===a*a+c*c||c*c===a*a+b*b);const al=wink(a,b,c),be=wink(b,a,c),ga=180-+al.toFixed(1)-+be.toFixed(1);
      return{t:'Drei Winkel aus drei Seiten',platz:12,x:`<p>Ein Dreieck hat die Seiten a = ${a} cm, b = ${b} cm und c = ${c} cm.</p>`,f:[na('Winkel α (in °)',al),na('Winkel β (in °)',be),na('Winkel γ (in °)',ga)],
        weg:T('a',`α liegt gegenüber von a = ${a} cm.`)+kosW('α',a,b,c)+T('b',`β liegt gegenüber von b = ${b} cm.`)+kosW('β',b,a,c)+T('c','Die Winkelsumme ist 180°.')+R(`γ = 180° − ${d(al,1)}° − ${d(be,1)}°`,`= ${d(ga,1)}°`)+Ant(`Die Winkel sind ${d(al,1)}°, ${d(be,1)}° und ${d(ga,1)}° groß.`)}},
    ()=>{const F=misch([['rechtwinklig, eine Seite und ein spitzer Winkel bekannt','Sinus, Kosinus oder Tangens','Es gibt einen rechten Winkel und einen bekannten spitzen Winkel.'],['rechtwinklig, zwei Seiten bekannt, dritte Seite gesucht','Satz des Pythagoras','Es gibt einen rechten Winkel, und zwei Seiten sind bekannt.'],['nicht rechtwinklig, zwei Seiten und der eingeschlossene Winkel bekannt','Kosinussatz','Ohne rechten Winkel liefert der Kosinussatz die dritte Seite.'],['nicht rechtwinklig, alle drei Seiten bekannt','Kosinussatz','Ohne rechten Winkel liefert der Kosinussatz die Winkel.']]).slice(0,3),o=['Sinus, Kosinus oder Tangens','Satz des Pythagoras','Kosinussatz'];
      return{t:'Welcher Weg passt?',platz:0,x:'<p>Wähle für jedes Dreieck den passenden Weg.</p>',f:F.map(q=>auswahl(q[0],o,q[1])),weg:F.map((q,i)=>T('abc'[i],q[2])+Ant(`${q[1]}.`)).join('')}},
    ()=>{const p=z(8,40)*10,q=z(8,40)*10,w=z(35,130),e=seite(p,q,w);
      return{t:'Der Tunnel durch den Berg',platz:7,x:`<p>Von einem Messpunkt aus sind es ${p} m bis zum einen und ${q} m bis zum anderen Tunnelende. Der Winkel zwischen beiden Richtungen ist ${w}° groß. Wie lang wird der gerade Tunnel?</p>`,f:[nr('Länge des Tunnels (in m)',e,.021)],
        weg:P(`Nenne die Länge d. Die Seiten ${p} m und ${q} m schließen den Winkel ${w}° ein.`)+kosS('d',p,q,w)+Ant(`Der Tunnel wird ${et(e)} m lang.`)}}]}};
})();
