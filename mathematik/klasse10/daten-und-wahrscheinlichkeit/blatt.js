/* Aufgaben mit Zufallszahlen für die Arbeitsblätter (PDF) zum Thema Daten und Wahrscheinlichkeit */
(()=>{
  const{zuf:z,de,pz,tafelText,saeulen,baum}=Mathe,{R,P,A:Ant,T,an,ist}=Mathe.weg,aus=a=>a[z(0,a.length-1)],r=x=>+x.toFixed(6);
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
        weg:T('a',`Du liest unten an der senkrechten Achse ab: Sie beginnt bei ${V}.`)
          +T('b','Gezeichnet ist nur der Teil oberhalb dieses Wertes. Ziehe ihn von beiden Säulen ab.')+R(`Höhe Januar = ${w[0]} − ${V}`,`= ${s}`)+R(`Höhe April = ${w[3]} − ${V}`,`= ${k*s}`)+R(`Vergleich = ${k*s} : ${s}`,`= ${k}`)+Ant(`Die letzte Säule ist ${k}-mal so hoch gezeichnet wie die erste.`)
          +T('c','Teile die Zunahme durch den alten Wert.')+R(`Zunahme = ${w[3]} − ${w[0]}`,`= ${w[3]-w[0]}`)+R(an('Anstieg',w[3]-w[0],w[0]))+Ant(`Der Wert ist in Wirklichkeit nur um ${pz((k-1)*s/w[0]).slice(2)} gestiegen.`)}},
    ()=>{const k=z(2,5),n=z(3,15)*20,[wer,was,tat]=aus([['Eine Stadt','Bäume','gepflanzt'],['Eine Schule','Bücher','gekauft'],['Ein Verein','Fahrräder','repariert']]);
      return{t:'Flächen und Körper im Bild',platz:5,x:`${wer} hat im ersten Jahr ${n} ${was} ${tat}, im zweiten Jahr ${k*n}. In der Grafik wird dafür ein Quadrat gezeichnet und daneben ein zweites Quadrat mit ${k}-facher Seitenlänge.`,
        f:[{l:'Auf das Wievielfache ist die Zahl gestiegen?',art:'n',a:k},{l:'Wie viele Male so groß ist die Fläche des zweiten Quadrats?',art:'n',a:k*k},{l:`Wie viele Male so groß wäre das Volumen bei zwei Würfeln mit ${k}-facher Kantenlänge?`,art:'n',a:k**3}],
        weg:T('a','Teile den neuen Wert durch den alten.')+R(`Faktor = ${k*n} : ${n}`,`= ${k}`)+Ant(`Die Zahl ist auf das ${k}-Fache gestiegen.`)
          +T('b',`Beim Quadrat werden Länge und Breite ${k}-mal so groß.`)+R(`Faktor der Fläche = ${k} · ${k}`,`= ${k*k}`)+Ant(`Die Fläche ist ${k*k}-mal so groß.`)
          +T('c',`Beim Würfel werden Länge, Breite und Höhe ${k}-mal so groß.`)+R(`Faktor des Volumens = ${k} · ${k} · ${k}`,`= ${k*k} · ${k}`,`= ${k**3}`)+Ant(`Das Volumen wäre ${k**3}-mal so groß. Beide Bilder übertreiben den Zuwachs also deutlich.`)}},
    ()=>{const k=z(2,4),s=z(2,6),wo=aus(['eines Museums','eines Schwimmbads','eines Zoos','einer Bücherei']);
      return{t:'Eine ehrliche Grafik zeichnen',platz:7,x:`Die Zahl der Besucher ${wo} ist auf das ${k*k}-Fache gestiegen. Der alte Wert wird mit einem Quadrat der Seitenlänge ${s} cm gezeichnet. Zeichne das alte Quadrat auf und berechne das neue.`,
        f:[{l:'Welche Fläche hat das alte Quadrat (in cm²)?',art:'n',a:s*s},{l:'Welche Fläche muss das neue Quadrat haben (in cm²)?',art:'n',a:s*s*k*k},{l:'Welche Seitenlänge hat das neue Quadrat (in cm)?',art:'n',a:s*k}],
        weg:T('a','Fläche eines Quadrats: Seitenlänge mal Seitenlänge.')+R(`A_1 = ${s} · ${s}`,`= ${s*s}`)+Ant(`Das alte Quadrat hat eine Fläche von ${s*s} cm².`)
          +T('b',`Die neue Fläche muss ${k*k}-mal so groß sein.`)+R(`A_2 = ${k*k} · ${s*s}`,`= ${s*s*k*k}`)+Ant(`Das neue Quadrat muss ${s*s*k*k} cm² groß sein.`)
          +T('c','Die Seitenlänge ist die Wurzel aus der Fläche.')+R(`a = √{${s*s*k*k}}`,`= ${s*k}`)+Ant(`Das neue Quadrat hat die Seitenlänge ${s*k} cm. Die Seite wird also nur mit ${k} multipliziert.`)}},
    ()=>{const N=z(8,20)*100,p=z(62,88),n=aus([10,20]),m=n===10?z(7,9):z(14,19),kl=z(3,6),A=['Anbieter A','Anbieter B','Anbieter C'],o=misch(['g','m','k']),name=q=>A[o.indexOf(q)],txt={g:`„${p} % zufrieden“ bei ${N} Befragten.`,m:`„${m/n*100} % zufrieden“ bei ${n} Befragten.`,k:`„100 % zufrieden“ bei ${kl} Befragten.`};
      txt.m=`„${Math.round(m/n*100)} % zufrieden“ bei ${n} Befragten.`;
      return{t:'Wem kannst du trauen?',platz:6,x:`<p>Drei Anbieter von ${aus(['Kopfhörern','Rucksäcken','Handyhüllen','Fahrradhelmen'])} werben mit ihren Umfragen. ${o.map((q,i)=>A[i]+': '+txt[q]).join(' ')}</p>`,
        f:[auswahl('Welche Umfrage ist am aussagekräftigsten?',A,name('g')),{l:`Wie viele Personen waren bei ${name('g')} zufrieden?`,art:'n',a:Math.round(N*p/100)},{l:`Bei ${name('m')} wird eine weitere Person befragt, und sie ist unzufrieden. Wie hoch ist der Anteil der Zufriedenen jetzt?`,art:'p',a:m/(n+1)}],
        weg:T('a','Vergleiche die Stichprobenumfänge. Je mehr Personen befragt wurden, desto aussagekräftiger ist die Umfrage.')+Ant(`${name('g')} hat mit ${N} Befragten die aussagekräftigste Umfrage.`)
          +T('b',`Berechne ${p} % von ${N}.`)+R(`Zufriedene = ${de(p/100)} · ${N}`,`= ${Math.round(N*p/100)}`)+Ant(`Bei ${name('g')} waren ${Math.round(N*p/100)} Personen zufrieden.`)
          +T('c',`Vorher waren ${m} von ${n} Personen zufrieden. Jetzt sind es ${m} von ${n+1}.`)+R(an('Anteil',m,n+1))+Ant(`Der Anteil der Zufriedenen beträgt jetzt ${pz(m/(n+1)).slice(2)}. Eine einzige Person verändert das Ergebnis deutlich.`)}}]},

  vierfeldertafel:{titel:'Vierfeldertafel',thema,
    merke:'In einer <strong>Vierfeldertafel</strong> stehen zwei Merkmale. Die vier inneren Felder zeigen, wie oft die Merkmale zusammen auftreten, am Rand stehen die <strong>Summen</strong>. Jede Zeile und jede Spalte muss ihre Randsumme ergeben. Bei einem <strong>Anteil</strong> achtest du auf den <strong>Grundwert</strong>: von allen, von einer Zeile oder von einer Spalte. Ein Strich über dem Buchstaben bedeutet „nicht“.'+runden,
    aufgaben:[
    ()=>{const[a,b,c,d]=[z(6,20)*2,z(10,30)*2,z(6,20)*2,z(10,30)*2],n=a+b+c+d,[A,ta,B,tb]=aus([['F','kommen mit dem Fahrrad','M','essen in der Mensa'],['S','sind in einem Sportverein','I','spielen ein Instrument'],['H','haben ein Haustier','G','haben Geschwister']]);
      return{t:'Tafel ergänzen und Anteile berechnen',platz:7,x:`${n} Jugendliche wurden befragt. ${a+b} ${ta} (${A}), ${a+c} ${tb} (${B}). Auf ${a} trifft beides zu. Ergänze die Vierfeldertafel und berechne dann die Anteile.`,
        f:[{art:'n',tafel:[['',B,'~'+B,'Summe'],[A,{a},{a:b},{a:a+b}],['~'+A,{a:c},{a:d},{a:c+d}],['Summe',{a:a+c},{a:b+d},{a:n}]]},{l:`Anteil von ${A}∩${B} an allen`,art:'p',a:a/n},{l:`Anteil von ${B} unter denen mit ${A}`,art:'p',a:a/(a+b)},{l:`Anteil von ${A} unter denen mit ${B}`,art:'p',a:a/(a+c)}],
        weg:T('a','Trage zuerst die gegebenen Zahlen ein. Berechne dann die Lücken als Unterschied zur Randsumme.')+R(`${A}∩~${B} = ${a+b} − ${a}`,`= ${b}`)+R(`~${A}∩${B} = ${a+c} − ${a}`,`= ${c}`)+R(`Summe ~${A} = ${n} − ${a+b}`,`= ${c+d}`)+R(`Summe ~${B} = ${n} − ${a+c}`,`= ${b+d}`)+R(`~${A}∩~${B} = ${c+d} − ${c}`,`= ${d}`)
          +T('b',`Der Grundwert sind alle ${n} Jugendlichen.`)+R(an('Anteil',a,n))
          +T('c',`Der Grundwert sind nur die ${a+b} Jugendlichen mit ${A}.`)+R(an('Anteil',a,a+b))
          +T('d',`Der Grundwert sind nur die ${a+c} Jugendlichen mit ${B}.`)+R(an('Anteil',a,a+c))
          +Ant(`Der Anteil beträgt ${pz(a/n).slice(2)} von allen, ${pz(a/(a+b)).slice(2)} von denen mit ${A} und ${pz(a/(a+c)).slice(2)} von denen mit ${B}.`)}},
    ()=>{const N=aus([200,300,400,500]),p=z(4,7),q=z(2,6),J=N*p/10,T_=J*q/10,c=z(2,Math.floor((N-J)/6))*2,d=N-J-c,[wo,B,tb]=aus([['Bei einem Konzert','T','haben ein T-Shirt gekauft'],['Bei einem Schulfest','L','haben ein Los gekauft'],['In einem Freizeitpark','A','sind mit der Achterbahn gefahren']]);
      return{t:'Von Prozenten zur Tafel',platz:7,x:`${wo} sind ${N} Gäste. ${p*10} % sind Jugendliche (J). Von den Jugendlichen ${tb.replace('haben','haben '+q*10+' %').replace('sind','sind '+q*10+' %')} (${B}). Insgesamt trifft das auf ${T_+c} Gäste zu. Fülle die Tafel aus.`,
        f:[{art:'n',tafel:[['',B,'~'+B,'Summe'],['J',{a:T_},{a:J-T_},{a:J}],['~J',{a:c},{a:d},{a:N-J}],['Summe',{a:T_+c},{a:N-T_-c},N]]}],
        weg:P('Berechne zuerst die Anzahlen aus den Prozentangaben.')+R(`Summe J = ${de(p/10)} · ${N}`,`= ${J}`)+R(`J∩${B} = ${de(q/10)} · ${J}`,`= ${T_}`)
          +P('Die übrigen Felder ergeben sich aus den Randsummen.')+R(`J∩~${B} = ${J} − ${T_}`,`= ${J-T_}`)+R(`~J∩${B} = ${T_+c} − ${T_}`,`= ${c}`)+R(`Summe ~J = ${N} − ${J}`,`= ${N-J}`)+R(`~J∩~${B} = ${N-J} − ${c}`,`= ${d}`)+R(`Summe ~${B} = ${N} − ${T_+c}`,`= ${N-T_-c}`)}},
    ()=>{const[a,b,c]=[z(5,30),z(10,30),z(5,30)].map(v=>v/100),d=r(1-a-b-c);
      return{t:'Tafel mit Dezimalzahlen',platz:5,x:'In dieser Tafel stehen Anteile an der Gesamtzahl. Deshalb steht unten rechts eine 1. Ergänze die fehlenden Werte.',
        f:[{art:'p',tafel:[['','B','~B','Summe'],['A',de(a),{a:b},de(r(a+b))],['~A',{a:c},{a:d},{a:r(c+d)}],['Summe',de(r(a+c)),{a:r(b+d)},'1']]}],
        weg:P('Jede Lücke ist der Unterschied zwischen der Randsumme und dem bekannten Feld.')+R(`P(A∩~B) = ${de(a+b)} − ${de(a)}`,`= ${de(b)}`)+R(`P(~A∩B) = ${de(a+c)} − ${de(a)}`,`= ${de(c)}`)+R(`P(~A) = 1 − ${de(a+b)}`,`= ${de(c+d)}`)+R(`P(~B) = 1 − ${de(a+c)}`,`= ${de(b+d)}`)+R(`P(~A∩~B) = ${de(c+d)} − ${de(c)}`,`= ${de(d)}`)}},
    ()=>{let n,m,p,q;do{n=z(4,8)*20;m=z(1,3)*20;p=z(8,18)*5;q=z(8,18)*5}while(Math.abs(p-q)<10||n*p<=m*q);const a=n*p/100,b=m*q/100,name=aus(['Leon','Mila','Emir','Lea']),o=['Jugendliche mit Training','Jugendliche ohne Training'],gut=p>q;
      return{t:'Mit Anteilen argumentieren',platz:6,x:`<p>${n+m} Jugendliche haben eine Prüfung gemacht. ${n} haben vorher trainiert, ${m} nicht. Bestanden haben ${a} mit Training und ${b} ohne Training. ${name} sagt: „${a} ist mehr als ${b}, also hilft das Training.“</p>`,
        f:[{l:'Welcher Anteil hat mit Training bestanden?',art:'p',a:p/100},{l:'Welcher Anteil hat ohne Training bestanden?',art:'p',a:q/100},auswahl('Welche Gruppe hat besser abgeschnitten?',o,o[gut?0:1])],
        weg:T('a',`${a} von ${n} Jugendlichen mit Training haben bestanden.`)+R(an('Anteil',a,n))+T('b',`${b} von ${m} Jugendlichen ohne Training haben bestanden.`)+R(an('Anteil',b,m))
          +T('c',`Vergleiche die Anteile: ${p} % sind ${gut?'mehr':'weniger'} als ${q} %.`)+Ant(gut?`Die Jugendlichen mit Training haben besser abgeschnitten. Die Begründung von ${name} reicht aber nicht, weil die Gruppen verschieden groß sind. Man muss die Anteile vergleichen.`:`Die Jugendlichen ohne Training haben besser abgeschnitten. ${name} hat nicht recht, denn die Gruppen sind verschieden groß. Man muss die Anteile vergleichen.`)}}]},

  'bedingte-wahrscheinlichkeiten':{titel:'Bedingte Wahrscheinlichkeiten',thema,
    merke:'P_E(F) ist die <strong>bedingte Wahrscheinlichkeit</strong>: Wie wahrscheinlich ist F, wenn man schon weiß, dass E eingetreten ist? Die <strong>Bedingung</strong> steht unten am P, und ihr Wert kommt in den Nenner: P_E(F) = {P(E∩F)/P(E)}. Im <strong>Baumdiagramm</strong> steht die bedingte Wahrscheinlichkeit am zweiten Ast. Entlang eines Pfades wird multipliziert.'+runden,
    aufgaben:[
    ()=>{const b=z(3,9),ro=b+z(4,12),s=b+z(2,8),n=ro+s-b+z(8,20),[f,F]=aus([['rot','R'],['blau','B'],['grün','G']]),[st,S]=aus([['einen Stern','S'],['einen Kreis','K'],['ein Dreieck','D']]);
      return{t:'Karten ziehen',platz:6,x:`In einem Stapel liegen ${n} Karten. ${ro} davon sind ${f} (${F}). ${s} Karten haben ${st} (${S}). ${b} Karten sind ${f} und haben ${st}. Du ziehst blind eine Karte.`,
        f:[{l:`P(${S}) =`,art:'p',a:s/n},{l:`Du siehst: Die Karte ist ${f}. P_${F}(${S}) =`,art:'p',a:b/ro},{l:`Du siehst: Die Karte hat ${st}. P_${S}(${F}) =`,art:'p',a:b/s}],
        weg:T('a',`${s} von allen ${n} Karten haben ${st}.`)+R(an(`P(${S})`,s,n))+T('b',`Du weißt, dass die Karte ${f} ist. Es zählen nur noch diese ${ro} Karten.`)+R(an(`P_${F}(${S})`,b,ro))+T('c',`Du weißt, dass die Karte ${st} hat. Es zählen nur noch diese ${s} Karten.`)+R(an(`P_${S}(${F})`,b,s))
          +Ant(`Die Wahrscheinlichkeiten sind ${pz(s/n).slice(2)}, ${pz(b/ro).slice(2)} und ${pz(b/s).slice(2)}. Es kommt also darauf an, was du schon weißt.`)}},
    ()=>{const a=z(1,6)*5,b=z(1,6)*5,c=z(1,5)*5,d=100-a-b-c,q=[a,b,c,d].map(v=>v/100);
      return{t:'Aus der Tafel ablesen',platz:6,x:'<p>Berechne die bedingten Wahrscheinlichkeiten mit dieser Vierfeldertafel.</p>'+tafelText(tafel('A','B',q)),
        f:[{l:'P_A(B) =',art:'p',a:a/(a+b)},{l:'P_B(A) =',art:'p',a:a/(a+c)},{l:'P_~A(B) =',art:'p',a:c/(c+d)}],
        weg:T('a','Die Bedingung ist A. Teile durch die Summe der Zeile A.')+R(`P_A(B) = {P(A∩B)/P(A)}`,an('',q[0],r((a+b)/100)).map(v=>v.trim()))+T('b','Die Bedingung ist B. Teile durch die Summe der Spalte B.')+R(`P_B(A) = {P(A∩B)/P(B)}`,an('',q[0],r((a+c)/100)).map(v=>v.trim()))+T('c','Die Bedingung ist ~A. Teile durch die Summe der Zeile ~A.')+R(`P_~A(B) = {P(~A∩B)/P(~A)}`,an('',q[2],r((c+d)/100)).map(v=>v.trim()))}},
    ()=>{let p,q,s;do{p=z(2,8)/10;q=z(1,9)/10;s=z(1,9)/10}while(q===s);const x=r(p*q),y=r((1-p)*s),g=r(x+y),[E,F,t]=aus([['E','F',`Bei einer Fluglinie reisen ${p*100} % der Gäste privat (E). Von ihnen haben ${q*100} % einen Fensterplatz (F), von den anderen ${s*100} %.`],['S','M',`An einer Schule sind ${p*100} % in der Sekundarstufe I (S). Von ihnen essen ${q*100} % in der Mensa (M), von den anderen ${s*100} %.`]]);
      return{t:'Das Baumdiagramm',platz:7,x:`<p>${t.replace(/\d+\.\d+/g,v=>Math.round(v))}</p>`+baum({n:[E,'~'+E,F,'~'+F],p:[de(p),'?',de(q),'?',de(s),'?']}),
        f:[{l:`P_${E}(~${F}) =`,art:'p',a:r(1-q)},{l:`P(${E}∩${F}) =`,art:'p',a:x},{l:`P(${F}) =`,art:'p',a:g},{l:`P_${F}(${E}) =`,art:'p',a:x/g}],
        weg:T('a','Die beiden Äste an einem Knoten ergeben zusammen 1.')+R(`P_${E}(~${F}) = 1 − ${de(q)}`,`= ${de(1-q)}`,pz(1-q))
          +T('b','Entlang eines Pfades wird multipliziert.')+R(`P(${E}∩${F}) = P(${E}) · P_${E}(${F})`,`= ${de(p)} · ${de(q)}`,`= ${de(x)}`,pz(x))
          +T('c',`Zwei Pfade führen zu ${F}. Berechne beide und addiere sie.`)+R(`P(~${E}) = 1 − ${de(p)}`,`= ${de(1-p)}`)+R(`P(~${E}∩${F}) = ${de(1-p)} · ${de(s)}`,`= ${de(y)}`)+R(`P(${F}) = ${de(x)} + ${de(y)}`,`= ${de(g)}`,pz(g))
          +T('d',`Die Bedingung ist jetzt ${F}. Teile durch P(${F}).`)+R(`P_${F}(${E}) = {P(${E}∩${F})/P(${F})}`,an('',x,g).map(v=>v.trim()))}},
    ()=>{const N=aus([1000,2000]),k=N*aus([.02,.04]),se=aus([80,90,95]),fa=aus([5,10]),a=Math.round(k*se/100),g=N-k,c=Math.round(g*fa/100);
      return{t:'Ein positiver Test',platz:7,x:`Von ${N} Menschen haben ${k/N*100} % eine bestimmte Krankheit (K). Ein Schnelltest erkennt ${se} % der Kranken (T: Test positiv). Bei den Gesunden zeigt er in ${fa} % der Fälle auch ein positives Ergebnis. Fülle zuerst die Tafel aus.`,
        f:[{art:'n',tafel:[['','T','~T','Summe'],['K',{a},{a:k-a},{a:k}],['~K',{a:c},{a:g-c},{a:g}],['Summe',{a:a+c},{a:N-a-c},N]]},{l:'Eine Person hat einen positiven Test. Wie wahrscheinlich ist sie wirklich krank? P_T(K) =',art:'p',a:a/(a+c)}],
        weg:T('a','Berechne zuerst die Randsummen und dann die positiven Tests.')+R(`Kranke = ${de(k/N)} · ${N}`,`= ${k}`)+R(`Gesunde = ${N} − ${k}`,`= ${g}`)+R(`K∩T = ${de(se/100)} · ${k}`,`= ${a}`)+R(`K∩~T = ${k} − ${a}`,`= ${k-a}`)+R(`~K∩T = ${de(fa/100)} · ${g}`,`= ${c}`)+R(`~K∩~T = ${g} − ${c}`,`= ${g-c}`)+R(`Summe T = ${a} + ${c}`,`= ${a+c}`)+R(`Summe ~T = ${N} − ${a+c}`,`= ${N-a-c}`)
          +T('b',`Der Test ist positiv. Es zählen nur noch diese ${a+c} Personen.`)+R(an('P_T(K)',a,a+c))+Ant(`Die Person ist mit einer Wahrscheinlichkeit von ${pz(a/(a+c)).slice(2)} wirklich krank. Es gibt viel mehr Gesunde als Kranke, deshalb sind ${c>a?'die meisten':'viele'} positiven Tests falsch.`)}}]},

  'stochastische-unabhaengigkeit':{titel:'Stochastische Unabhängigkeit',thema,
    merke:'Zwei Ereignisse E und F sind <strong>stochastisch unabhängig</strong>, wenn das Eintreten von E die Wahrscheinlichkeit von F nicht verändert, also P_E(F) = P(F). Das prüfst du mit der <strong>Produktregel</strong> P(E∩F) = P(E) · P(F). Stimmt die Gleichung, sind die Ereignisse unabhängig, sonst sind sie <strong>abhängig</strong>.'+runden,
    aufgaben:[
    ()=>{const n=z(6,15),b=z(2,n-3),f=aus(['blau','rot','grün','gelb']),o=['nur mit Zurücklegen','nur ohne Zurücklegen','in beiden Fällen'];
      return{t:'Mit und ohne Zurücklegen',platz:5,x:`In einem Beutel sind ${n} Kugeln, ${b} davon sind ${f}. Du ziehst zweimal. E: Die erste Kugel ist ${f}. F: Die zweite Kugel ist ${f}.`,
        f:[{l:'Mit Zurücklegen: P_E(F) =',art:'p',a:b/n},{l:'Ohne Zurücklegen: P_E(F) =',art:'p',a:(b-1)/(n-1)},auswahl('Wann sind E und F stochastisch unabhängig?',o,o[0])],
        weg:T('a',`Die erste Kugel wird zurückgelegt. Es sind wieder ${b} von ${n} Kugeln ${f}.`)+R(an('P_E(F)',b,n))+T('b',`Eine Kugel dieser Farbe fehlt jetzt.`)+R(`Alle Kugeln = ${n} − 1`,`= ${n-1}`)+R(`Passende Kugeln = ${b} − 1`,`= ${b-1}`)+R(an('P_E(F)',b-1,n-1))
          +T('c','Mit Zurücklegen hat der erste Zug keinen Einfluss auf den zweiten. Ohne Zurücklegen verändert er die Wahrscheinlichkeit.')+Ant('Nur mit Zurücklegen sind E und F stochastisch unabhängig.')}},
    ()=>{const p=z(2,9)/10,q=z(3,19)/20,s=z(2,9)/10,t=z(1,9)/10,u=z(3,19)/20;
      return{t:'Mit der Formel rechnen',platz:6,x:'Die Ereignisse E und F sind stochastisch unabhängig.',
        f:[{l:`P(E) = ${de(p)} und P(F) = ${de(q)}. Dann ist P(E∩F) =`,art:'p',a:r(p*q)},{l:`P(E) = ${de(s)} und P(E∩F) = ${de(s*t)}. Dann ist P(F) =`,art:'p',a:t},{l:`P(F) = ${de(u)}. Dann ist P_E(F) =`,art:'p',a:u}],
        weg:T('a','Bei unabhängigen Ereignissen gilt die Produktregel.')+R('P(E∩F) = P(E) · P(F)',`= ${de(p)} · ${de(q)}`,`= ${de(p*q)}`,pz(r(p*q)))
          +T('b','Setze in die Produktregel ein und löse nach P(F) auf.')+R('P(E) · P(F) = P(E∩F)',`${de(s)} · P(F) = ${de(s*t)} | : ${de(s)}`,`P(F) = {${de(s*t)}/${de(s)}}`,`= ${de(t)}`,pz(t))
          +T('c','E hat keinen Einfluss auf F.')+R('P_E(F) = P(F)',`= ${de(u)}`,pz(u))}},
    ()=>{const p=z(1,9)/10,q=z(1,9)/10,a=r(p*q),b=r(p-a),c=r(q-a),d=r(1-p-c);
      return{t:'Eine Tafel für unabhängige Ereignisse',platz:5,x:`E und F sind stochastisch unabhängig mit P(E) = ${de(p)} und P(F) = ${de(q)}. Fülle die Tafel aus.`,
        f:[{art:'p',tafel:[['','F','~F','Summe'],['E',{a},{a:b},de(p)],['~E',{a:c},{a:d},{a:r(1-p)}],['Summe',de(q),{a:r(1-q)},'1']]}],
        weg:P('Berechne zuerst das Feld E∩F mit der Produktregel.')+R('P(E∩F) = P(E) · P(F)',`= ${de(p)} · ${de(q)}`,`= ${de(a)}`)+P('Die anderen Felder ergeben sich aus den Randsummen.')+R(`P(E∩~F) = ${de(p)} − ${de(a)}`,`= ${de(b)}`)+R(`P(~E∩F) = ${de(q)} − ${de(a)}`,`= ${de(c)}`)+R(`P(~E) = 1 − ${de(p)}`,`= ${de(1-p)}`)+R(`P(~F) = 1 − ${de(q)}`,`= ${de(1-q)}`)+R(`P(~E∩~F) = ${de(1-p)} − ${de(c)}`,`= ${de(d)}`)}},
    ()=>{const M=[['gerade Zahl',[2,4,6]],['ungerade Zahl',[1,3,5]],['Zahl größer als 4',[5,6]],['Zahl größer als 3',[4,5,6]],['Zahl kleiner als 3',[1,2]],['Zahl kleiner als 5',[1,2,3,4]],['Primzahl',[2,3,5]],['durch 3 teilbare Zahl',[3,6]]];let E,F,s;do{[E,F]=misch(M);s=E[1].filter(v=>F[1].includes(v))}while(!s.length);
      const e=E[1].length,f=F[1].length,ok=e*f===6*s.length,l=a=>'❴'+a.join('; ')+'❵';
      return{t:'Einmal würfeln',platz:6,x:`Du wirfst einen normalen Würfel einmal. E: ${E[0]}. F: ${F[0]}. Schreibe zuerst die passenden Augenzahlen auf.`,
        f:[{l:'P(E) · P(F) =',art:'p',a:e*f/36},{l:'P(E∩F) =',art:'p',a:s.length/6},auswahl('E und F sind stochastisch',un,un[ok?0:1])],
        weg:P('Schreibe die passenden Augenzahlen auf und zähle sie.')+R(`E = ${l(E[1])}`)+R(`F = ${l(F[1])}`)+R(`E∩F = ${l(s)}`)
          +T('a')+R(`P(E) · P(F) = {${e}/6} · {${f}/6}`,`= {${e*f}/36}`,ist(e*f/36),pz(e*f/36))+T('b')+R(an('P(E∩F)',s.length,6))
          +T('c',`Vergleiche beide Werte: Sie sind ${ok?'gleich':'verschieden'}.`)+Ant(`E und F sind stochastisch ${un[ok?0:1]}.`)}},
    ()=>{const p=z(10,19)/20,g=r(1-p),wer=aus(['Eine Basketballspielerin trifft bei Freiwürfen','Ein Handballspieler trifft bei Siebenmetern','Eine Bogenschützin trifft das Ziel']);
      return{t:'Zweimal werfen',platz:6,x:`${wer} mit einer Wahrscheinlichkeit von ${Math.round(p*100)} %. Es gibt zwei Versuche. Wir nehmen an, dass sie stochastisch unabhängig sind.`,
        f:[{l:'P(beide Versuche treffen) =',art:'p',a:p*p},{l:'P(beide Versuche gehen daneben) =',art:'p',a:g*g},{l:'P(mindestens ein Treffer) =',art:'p',a:1-g*g}],
        weg:T('a','Die Versuche sind unabhängig. Du darfst die Wahrscheinlichkeiten multiplizieren.')+R(`P(beide treffen) = ${de(p)} · ${de(p)}`,`= ${de(p*p)}`,pz(r(p*p)))
          +T('b','Berechne zuerst die Wahrscheinlichkeit, dass ein Versuch danebengeht.')+R(`P(daneben) = 1 − ${de(p)}`,`= ${de(g)}`)+R(`P(beide daneben) = ${de(g)} · ${de(g)}`,`= ${de(g*g)}`,pz(r(g*g)))
          +T('c','„Mindestens ein Treffer“ ist das Gegenereignis zu „beide daneben“.')+R(`P(mindestens ein Treffer) = 1 − ${de(g*g)}`,`= ${de(1-g*g)}`,pz(r(1-g*g)))+Ant(`Mit einer Wahrscheinlichkeit von ${pz(r(1-g*g)).slice(2)} trifft mindestens ein Versuch.`)}}]}
  };
})();
