/* Aufgaben mit Zufallszahlen für die Arbeitsblätter (PDF) zum Thema Daten und Wahrscheinlichkeit */
(()=>{
  const{zuf:z,de,pz,tafelText,saeulen,baum}=Mathe,aus=a=>a[z(0,a.length-1)],r=x=>+x.toFixed(6);
  const misch=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=z(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  const auswahl=(l,o,richtig)=>({l,art:'w',o,a:o.indexOf(richtig)});
  const thema='Daten und Wahrscheinlichkeit',un=['unabhängig','abhängig'],runden=' Runde Prozentwerte auf eine Nachkommastelle.';
  // Vierfeldertafel aus den vier inneren Feldern
  const tafel=(A,B,[a,b,c,d],s=de)=>[['',B,'~'+B,'Summe'],[A,s(a),s(b),s(r(a+b))],['~'+A,s(c),s(d),s(r(c+d))],['Summe',s(r(a+c)),s(r(b+d)),s(r(a+b+c+d))]];

  Mathe.blaetter={
  statistiken:{titel:'Statistiken beurteilen',thema,
    merke:'Bei einem <strong>Säulendiagramm</strong> schaust du zuerst, wo die senkrechte Achse beginnt. Beginnt sie nicht bei null, wirkt ein Anstieg viel größer, als er ist. Den <strong>prozentualen Anstieg</strong> berechnest du, indem du die Zunahme durch den alten Wert teilst. Bei Umfragen zählt der <strong>Stichprobenumfang</strong>, also die Zahl der Befragten.'+runden,
    aufgaben:[
    ()=>{const s=aus([5,10,20]),V=s*z(8,40),k=z(3,5),h=[1,2,k===5?4:k-1,k],w=h.map(q=>V+q*s),[wer,was]=aus([['Ein Streaming-Dienst','Abos (in Tausend)'],['Ein Sportverein','Mitglieder'],['Eine Bäckerei','Kunden pro Woche'],['Ein Kino','Besucher pro Monat']]);
      return{t:'Der steile Anstieg',platz:6,x:`<p>${wer} wirbt mit diesem Diagramm. Es zeigt die Zahl der ${was}.</p>`+saeulen({von:V,bis:V+(k+1)*s,schritt:s,werte:w,namen:['Jan','Feb','Mär','Apr'],alt:''}),
        f:[{l:'Bei welchem Wert beginnt die senkrechte Achse?',art:'n',a:V},{l:'Wie viele Male so hoch wie die erste Säule ist die letzte Säule gezeichnet?',art:'n',a:k},{l:'Um wie viel Prozent ist der Wert von Januar bis April wirklich gestiegen?',art:'p',a:(k-1)*s/w[0]}],
        weg:`<p>Die Achse beginnt bei ${V}. Die erste Säule ist ${w[0]} − ${V} = ${s} hoch gezeichnet, die letzte ${w[3]} − ${V} = ${k*s}. ${k*s} : ${s} = ${k}. Wirklicher Anstieg: {${w[3]-w[0]}/${w[0]}} ${pz((k-1)*s/w[0])}.</p>`}},
    ()=>{const k=z(2,5),n=z(3,15)*20,[wer,was,tat]=aus([['Eine Stadt','Bäume','gepflanzt'],['Eine Schule','Bücher','gekauft'],['Ein Verein','Fahrräder','repariert']]);
      return{t:'Flächen und Körper im Bild',platz:5,x:`${wer} hat im ersten Jahr ${n} ${was} ${tat}, im zweiten Jahr ${k*n}. In der Grafik wird dafür ein Quadrat gezeichnet und daneben ein zweites Quadrat mit ${k}-facher Seitenlänge.`,
        f:[{l:'Auf das Wievielfache ist die Zahl gestiegen?',art:'n',a:k},{l:'Wie viele Male so groß ist die Fläche des zweiten Quadrats?',art:'n',a:k*k},{l:`Wie viele Male so groß wäre das Volumen bei zwei Würfeln mit ${k}-facher Kantenlänge?`,art:'n',a:k**3}],
        weg:`<p>${k*n} : ${n} = ${k}. Fläche: ${k} · ${k} = ${k*k}. Volumen: ${k} · ${k} · ${k} = ${k**3}. Die Grafik übertreibt den Zuwachs also deutlich.</p>`}},
    ()=>{const k=z(2,4),s=z(2,6),wo=aus(['eines Museums','eines Schwimmbads','eines Zoos','einer Bücherei']);
      return{t:'Eine ehrliche Grafik zeichnen',platz:7,x:`Die Zahl der Besucher ${wo} ist auf das ${k*k}-Fache gestiegen. Der alte Wert wird mit einem Quadrat der Seitenlänge ${s} cm gezeichnet. Zeichne das alte Quadrat auf und berechne das neue.`,
        f:[{l:'Welche Fläche hat das alte Quadrat (in cm²)?',art:'n',a:s*s},{l:'Welche Fläche muss das neue Quadrat haben (in cm²)?',art:'n',a:s*s*k*k},{l:'Welche Seitenlänge hat das neue Quadrat (in cm)?',art:'n',a:s*k}],
        weg:`<p>Alt: ${s} · ${s} = ${s*s} cm². Neu: ${k*k} · ${s*s} = ${s*s*k*k} cm². Die Seitenlänge ist ${s*k} cm, denn ${s*k} · ${s*k} = ${s*s*k*k}. Sie wird also nur mit ${k} multipliziert.</p>`}},
    ()=>{const N=z(8,20)*100,p=z(62,88),n=aus([10,20]),m=n===10?z(7,9):z(14,19),kl=z(3,6),A=['Anbieter A','Anbieter B','Anbieter C'],o=misch(['g','m','k']),name=q=>A[o.indexOf(q)],txt={g:`„${p} % zufrieden“ bei ${N} Befragten.`,m:`„${m/n*100} % zufrieden“ bei ${n} Befragten.`,k:`„100 % zufrieden“ bei ${kl} Befragten.`};
      txt.m=`„${Math.round(m/n*100)} % zufrieden“ bei ${n} Befragten.`;
      return{t:'Wem kannst du trauen?',platz:6,x:`<p>Drei Anbieter von ${aus(['Kopfhörern','Rucksäcken','Handyhüllen','Fahrradhelmen'])} werben mit ihren Umfragen. ${o.map((q,i)=>A[i]+': '+txt[q]).join(' ')}</p>`,
        f:[auswahl('Welche Umfrage ist am aussagekräftigsten?',A,name('g')),{l:`Wie viele Personen waren bei ${name('g')} zufrieden?`,art:'n',a:Math.round(N*p/100)},{l:`Bei ${name('m')} wird eine weitere Person befragt, und sie ist unzufrieden. Wie hoch ist der Anteil der Zufriedenen jetzt?`,art:'p',a:m/(n+1)}],
        weg:`<p>${name('g')} hat den größten Stichprobenumfang. ${p} % von ${N} sind ${de(p/100)} · ${N} = ${Math.round(N*p/100)}. Bei ${name('m')} sind es dann ${m} von ${n+1}, also {${m}/${n+1}} ${pz(m/(n+1))}.</p>`}}]},

  vierfeldertafel:{titel:'Vierfeldertafel',thema,
    merke:'In einer <strong>Vierfeldertafel</strong> stehen zwei Merkmale. Die vier inneren Felder zeigen, wie oft die Merkmale zusammen auftreten, am Rand stehen die <strong>Summen</strong>. Jede Zeile und jede Spalte muss ihre Randsumme ergeben. Bei einem <strong>Anteil</strong> achtest du auf den <strong>Grundwert</strong>: von allen, von einer Zeile oder von einer Spalte. Ein Strich über dem Buchstaben bedeutet „nicht“.'+runden,
    aufgaben:[
    ()=>{const[a,b,c,d]=[z(6,20)*2,z(10,30)*2,z(6,20)*2,z(10,30)*2],n=a+b+c+d,[A,ta,B,tb]=aus([['F','kommen mit dem Fahrrad','M','essen in der Mensa'],['S','sind in einem Sportverein','I','spielen ein Instrument'],['H','haben ein Haustier','G','haben Geschwister']]);
      return{t:'Tafel ergänzen und Anteile berechnen',platz:7,x:`${n} Jugendliche wurden befragt. ${a+b} ${ta} (${A}), ${a+c} ${tb} (${B}). Auf ${a} trifft beides zu. Ergänze die Vierfeldertafel und berechne dann die Anteile.`,
        f:[{art:'n',tafel:[['',B,'~'+B,'Summe'],[A,{a},{a:b},{a:a+b}],['~'+A,{a:c},{a:d},{a:c+d}],['Summe',{a:a+c},{a:b+d},{a:n}]]},{l:`Anteil von ${A}∩${B} an allen`,art:'p',a:a/n},{l:`Anteil von ${B} unter denen mit ${A}`,art:'p',a:a/(a+b)},{l:`Anteil von ${A} unter denen mit ${B}`,art:'p',a:a/(a+c)}],
        weg:`<p>${a+b} − ${a} = ${b}, ${a+c} − ${a} = ${c}, ${n} − ${a+b} = ${c+d}, ${n} − ${a+c} = ${b+d}, ${c+d} − ${c} = ${d}.</p><p>Anteile: {${a}/${n}} ${pz(a/n)}, {${a}/${a+b}} ${pz(a/(a+b))}, {${a}/${a+c}} ${pz(a/(a+c))}.</p>`}},
    ()=>{const N=aus([200,300,400,500]),p=z(4,7),q=z(2,6),J=N*p/10,T=J*q/10,c=z(2,Math.floor((N-J)/6))*2,d=N-J-c,[wo,B,tb]=aus([['Bei einem Konzert','T','haben ein T-Shirt gekauft'],['Bei einem Schulfest','L','haben ein Los gekauft'],['In einem Freizeitpark','A','sind mit der Achterbahn gefahren']]);
      return{t:'Von Prozenten zur Tafel',platz:7,x:`${wo} sind ${N} Gäste. ${p*10} % sind Jugendliche (J). Von den Jugendlichen ${tb.replace('haben','haben '+q*10+' %').replace('sind','sind '+q*10+' %')} (${B}). Insgesamt trifft das auf ${T+c} Gäste zu. Fülle die Tafel aus.`,
        f:[{art:'n',tafel:[['',B,'~'+B,'Summe'],['J',{a:T},{a:J-T},{a:J}],['~J',{a:c},{a:d},{a:N-J}],['Summe',{a:T+c},{a:N-T-c},N]]}],
        weg:`<p>Jugendliche: ${de(p/10)} · ${N} = ${J}. Davon ${de(q/10)} · ${J} = ${T}. Rest: ${J} − ${T} = ${J-T}, ${T+c} − ${T} = ${c}, ${N} − ${J} = ${N-J}, ${N-J} − ${c} = ${d}, ${N} − ${T+c} = ${N-T-c}.</p>`}},
    ()=>{const[a,b,c]=[z(5,30),z(10,30),z(5,30)].map(v=>v/100),d=r(1-a-b-c);
      return{t:'Tafel mit Dezimalzahlen',platz:5,x:'In dieser Tafel stehen Anteile an der Gesamtzahl. Deshalb steht unten rechts eine 1. Ergänze die fehlenden Werte.',
        f:[{art:'p',tafel:[['','B','~B','Summe'],['A',de(a),{a:b},de(r(a+b))],['~A',{a:c},{a:d},{a:r(c+d)}],['Summe',de(r(a+c)),{a:r(b+d)},'1']]}],
        weg:`<p>${de(a+b)} − ${de(a)} = ${de(b)}. ${de(a+c)} − ${de(a)} = ${de(c)}. 1 − ${de(a+b)} = ${de(c+d)}. 1 − ${de(a+c)} = ${de(b+d)}. ${de(c+d)} − ${de(c)} = ${de(d)}.</p>`}},
    ()=>{let n,m,p,q;do{n=z(4,8)*20;m=z(1,3)*20;p=z(8,18)*5;q=z(8,18)*5}while(Math.abs(p-q)<10||n*p<=m*q);const a=n*p/100,b=m*q/100,name=aus(['Leon','Mila','Emir','Lea']),o=['Jugendliche mit Training','Jugendliche ohne Training'],gut=p>q;
      return{t:'Mit Anteilen argumentieren',platz:6,x:`<p>${n+m} Jugendliche haben eine Prüfung gemacht. ${n} haben vorher trainiert, ${m} nicht. Bestanden haben ${a} mit Training und ${b} ohne Training. ${name} sagt: „${a} ist mehr als ${b}, also hilft das Training.“</p>`,
        f:[{l:'Welcher Anteil hat mit Training bestanden?',art:'p',a:p/100},{l:'Welcher Anteil hat ohne Training bestanden?',art:'p',a:q/100},auswahl('Welche Gruppe hat besser abgeschnitten?',o,o[gut?0:1])],
        weg:`<p>Mit Training: {${a}/${n}} = ${p} %. Ohne Training: {${b}/${m}} = ${q} %. ${gut?'Die Gruppe mit Training war besser. Die Begründung mit den Anzahlen reicht aber nicht, weil die Gruppen verschieden groß sind.':'Die Gruppe ohne Training war besser. Der Vergleich der Anzahlen führt in die Irre, weil die Gruppen verschieden groß sind.'}</p>`}}]},

  'bedingte-wahrscheinlichkeiten':{titel:'Bedingte Wahrscheinlichkeiten',thema,
    merke:'P_E(F) ist die <strong>bedingte Wahrscheinlichkeit</strong>: Wie wahrscheinlich ist F, wenn man schon weiß, dass E eingetreten ist? Die <strong>Bedingung</strong> steht unten am P, und ihr Wert kommt in den Nenner: P_E(F) = {P(E∩F)/P(E)}. Im <strong>Baumdiagramm</strong> steht die bedingte Wahrscheinlichkeit am zweiten Ast. Entlang eines Pfades wird multipliziert.'+runden,
    aufgaben:[
    ()=>{const b=z(3,9),ro=b+z(4,12),s=b+z(2,8),n=ro+s-b+z(8,20),[f,F]=aus([['rot','R'],['blau','B'],['grün','G']]),[st,S]=aus([['einen Stern','S'],['einen Kreis','K'],['ein Dreieck','D']]);
      return{t:'Karten ziehen',platz:6,x:`In einem Stapel liegen ${n} Karten. ${ro} davon sind ${f} (${F}). ${s} Karten haben ${st} (${S}). ${b} Karten sind ${f} und haben ${st}. Du ziehst blind eine Karte.`,
        f:[{l:`P(${S}) =`,art:'p',a:s/n},{l:`Du siehst: Die Karte ist ${f}. P_${F}(${S}) =`,art:'p',a:b/ro},{l:`Du siehst: Die Karte hat ${st}. P_${S}(${F}) =`,art:'p',a:b/s}],
        weg:`<p>P(${S}) = {${s}/${n}} ${pz(s/n)}. P_${F}(${S}) = {${b}/${ro}} ${pz(b/ro)}. P_${S}(${F}) = {${b}/${s}} ${pz(b/s)}.</p>`}},
    ()=>{const a=z(1,6)*5,b=z(1,6)*5,c=z(1,5)*5,d=100-a-b-c,q=[a,b,c,d].map(v=>v/100);
      return{t:'Aus der Tafel ablesen',platz:6,x:'<p>Berechne die bedingten Wahrscheinlichkeiten mit dieser Vierfeldertafel.</p>'+tafelText(tafel('A','B',q)),
        f:[{l:'P_A(B) =',art:'p',a:a/(a+b)},{l:'P_B(A) =',art:'p',a:a/(a+c)},{l:'P_~A(B) =',art:'p',a:c/(c+d)}],
        weg:`<p>P_A(B) = {${de(q[0])}/${de((a+b)/100)}} ${pz(a/(a+b))}. P_B(A) = {${de(q[0])}/${de((a+c)/100)}} ${pz(a/(a+c))}. P_~A(B) = {${de(q[2])}/${de((c+d)/100)}} ${pz(c/(c+d))}.</p>`}},
    ()=>{let p,q,s;do{p=z(2,8)/10;q=z(1,9)/10;s=z(1,9)/10}while(q===s);const x=r(p*q),y=r((1-p)*s),g=r(x+y),[E,F,t]=aus([['E','F',`Bei einer Fluglinie reisen ${p*100} % der Gäste privat (E). Von ihnen haben ${q*100} % einen Fensterplatz (F), von den anderen ${s*100} %.`],['S','M',`An einer Schule sind ${p*100} % in der Sekundarstufe I (S). Von ihnen essen ${q*100} % in der Mensa (M), von den anderen ${s*100} %.`]]);
      return{t:'Das Baumdiagramm',platz:7,x:`<p>${t.replace(/\d+\.\d+/g,v=>Math.round(v))}</p>`+baum({n:[E,'~'+E,F,'~'+F],p:[de(p),'?',de(q),'?',de(s),'?']}),
        f:[{l:`P_${E}(~${F}) =`,art:'p',a:r(1-q)},{l:`P(${E}∩${F}) =`,art:'p',a:x},{l:`P(${F}) =`,art:'p',a:g},{l:`P_${F}(${E}) =`,art:'p',a:x/g}],
        weg:`<p>P_${E}(~${F}) = 1 − ${de(q)} = ${de(1-q)}. P(${E}∩${F}) = ${de(p)} · ${de(q)} = ${de(x)}. P(${F}) = ${de(x)} + ${de(1-p)} · ${de(s)} = ${de(g)}. P_${F}(${E}) = {${de(x)}/${de(g)}} ${pz(x/g)}.</p>`}},
    ()=>{const N=aus([1000,2000]),k=N*aus([.02,.04]),se=aus([80,90,95]),fa=aus([5,10]),a=Math.round(k*se/100),g=N-k,c=Math.round(g*fa/100);
      return{t:'Ein positiver Test',platz:7,x:`Von ${N} Menschen haben ${k/N*100} % eine bestimmte Krankheit (K). Ein Schnelltest erkennt ${se} % der Kranken (T: Test positiv). Bei den Gesunden zeigt er in ${fa} % der Fälle auch ein positives Ergebnis. Fülle zuerst die Tafel aus.`,
        f:[{art:'n',tafel:[['','T','~T','Summe'],['K',{a},{a:k-a},{a:k}],['~K',{a:c},{a:g-c},{a:g}],['Summe',{a:a+c},{a:N-a-c},N]]},{l:'Eine Person hat einen positiven Test. Wie wahrscheinlich ist sie wirklich krank? P_T(K) =',art:'p',a:a/(a+c)}],
        weg:`<p>Kranke: ${k}, davon positiv ${de(se/100)} · ${k} = ${a}. Gesunde: ${g}, davon positiv ${de(fa/100)} · ${g} = ${c}. Positiv insgesamt: ${a} + ${c} = ${a+c}.</p><p>P_T(K) = {${a}/${a+c}} ${pz(a/(a+c))}. Es gibt viel mehr Gesunde als Kranke, deshalb sind ${c>a?'die meisten':'viele'} positiven Tests falsch.</p>`}}]},

  'stochastische-unabhaengigkeit':{titel:'Stochastische Unabhängigkeit',thema,
    merke:'Zwei Ereignisse E und F sind <strong>stochastisch unabhängig</strong>, wenn das Eintreten von E die Wahrscheinlichkeit von F nicht verändert, also P_E(F) = P(F). Das prüfst du mit der <strong>Produktregel</strong> P(E∩F) = P(E) · P(F). Stimmt die Gleichung, sind die Ereignisse unabhängig, sonst sind sie <strong>abhängig</strong>.'+runden,
    aufgaben:[
    ()=>{const n=z(6,15),b=z(2,n-3),f=aus(['blau','rot','grün','gelb']),o=['nur mit Zurücklegen','nur ohne Zurücklegen','in beiden Fällen'];
      return{t:'Mit und ohne Zurücklegen',platz:5,x:`In einem Beutel sind ${n} Kugeln, ${b} davon sind ${f}. Du ziehst zweimal. E: Die erste Kugel ist ${f}. F: Die zweite Kugel ist ${f}.`,
        f:[{l:'Mit Zurücklegen: P_E(F) =',art:'p',a:b/n},{l:'Ohne Zurücklegen: P_E(F) =',art:'p',a:(b-1)/(n-1)},auswahl('Wann sind E und F stochastisch unabhängig?',o,o[0])],
        weg:`<p>Mit Zurücklegen: {${b}/${n}} ${pz(b/n)}, genauso groß wie P(F). Ohne Zurücklegen: Es sind noch ${n-1} Kugeln, davon ${b-1} in dieser Farbe, also {${b-1}/${n-1}} ${pz((b-1)/(n-1))}. Nur mit Zurücklegen hat der erste Zug keinen Einfluss.</p>`}},
    ()=>{const p=z(2,9)/10,q=z(3,19)/20,s=z(2,9)/10,t=z(1,9)/10,u=z(3,19)/20;
      return{t:'Mit der Formel rechnen',platz:6,x:'Die Ereignisse E und F sind stochastisch unabhängig.',
        f:[{l:`P(E) = ${de(p)} und P(F) = ${de(q)}. Dann ist P(E∩F) =`,art:'p',a:r(p*q)},{l:`P(E) = ${de(s)} und P(E∩F) = ${de(s*t)}. Dann ist P(F) =`,art:'p',a:t},{l:`P(F) = ${de(u)}. Dann ist P_E(F) =`,art:'p',a:u}],
        weg:`<p>${de(p)} · ${de(q)} = ${de(p*q)}. Umgestellt: P(F) = {${de(s*t)}/${de(s)}} = ${de(t)}. Bei Unabhängigkeit ist P_E(F) = P(F) = ${de(u)}.</p>`}},
    ()=>{const p=z(1,9)/10,q=z(1,9)/10,a=r(p*q),b=r(p-a),c=r(q-a),d=r(1-p-c);
      return{t:'Eine Tafel für unabhängige Ereignisse',platz:5,x:`E und F sind stochastisch unabhängig mit P(E) = ${de(p)} und P(F) = ${de(q)}. Fülle die Tafel aus.`,
        f:[{art:'p',tafel:[['','F','~F','Summe'],['E',{a},{a:b},de(p)],['~E',{a:c},{a:d},{a:r(1-p)}],['Summe',de(q),{a:r(1-q)},'1']]}],
        weg:`<p>E∩F: ${de(p)} · ${de(q)} = ${de(a)}. ${de(p)} − ${de(a)} = ${de(b)}, ${de(q)} − ${de(a)} = ${de(c)}, 1 − ${de(p)} = ${de(1-p)}, 1 − ${de(q)} = ${de(1-q)}, ${de(1-p)} − ${de(c)} = ${de(d)}.</p>`}},
    ()=>{const M=[['gerade Zahl',[2,4,6]],['ungerade Zahl',[1,3,5]],['Zahl größer als 4',[5,6]],['Zahl größer als 3',[4,5,6]],['Zahl kleiner als 3',[1,2]],['Zahl kleiner als 5',[1,2,3,4]],['Primzahl',[2,3,5]],['durch 3 teilbare Zahl',[3,6]]];let E,F,s;do{[E,F]=misch(M);s=E[1].filter(v=>F[1].includes(v))}while(!s.length);
      const e=E[1].length,f=F[1].length,ok=e*f===6*s.length,l=a=>'❴'+a.join('; ')+'❵';
      return{t:'Einmal würfeln',platz:6,x:`Du wirfst einen normalen Würfel einmal. E: ${E[0]}. F: ${F[0]}. Schreibe zuerst die passenden Augenzahlen auf.`,
        f:[{l:'P(E) · P(F) =',art:'p',a:e*f/36},{l:'P(E∩F) =',art:'p',a:s.length/6},auswahl('E und F sind stochastisch',un,un[ok?0:1])],
        weg:`<p>E = ${l(E[1])}, F = ${l(F[1])}, E∩F = ${l(s)}.</p><p>P(E) · P(F) = {${e}/6} · {${f}/6} = {${e*f}/36} ${pz(e*f/36)} und P(E∩F) = {${s.length}/6} ${pz(s.length/6)}. Die Werte sind ${ok?'gleich, also sind E und F unabhängig':'verschieden, also sind E und F abhängig'}.</p>`}},
    ()=>{const p=z(10,19)/20,g=r(1-p),wer=aus(['Eine Basketballspielerin trifft bei Freiwürfen','Ein Handballspieler trifft bei Siebenmetern','Eine Bogenschützin trifft das Ziel']);
      return{t:'Zweimal werfen',platz:6,x:`${wer} mit einer Wahrscheinlichkeit von ${Math.round(p*100)} %. Es gibt zwei Versuche. Wir nehmen an, dass sie stochastisch unabhängig sind.`,
        f:[{l:'P(beide Versuche treffen) =',art:'p',a:p*p},{l:'P(beide Versuche gehen daneben) =',art:'p',a:g*g},{l:'P(mindestens ein Treffer) =',art:'p',a:1-g*g}],
        weg:`<p>Beide treffen: ${de(p)} · ${de(p)} = ${de(p*p)}. Beide daneben: ${de(g)} · ${de(g)} = ${de(g*g)}. Mindestens ein Treffer: 1 − ${de(g*g)} = ${de(1-g*g)}.</p>`}}]}
  };
})();
