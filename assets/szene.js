/* Gemeinsame Zeichenbausteine für alle Szenen im Stil der Erklärvideos:
   dunkelblauer Hintergrund mit feinem Raster, Teclubrenner aus Messing,
   dunkle Beschriftungsschilder mit orangefarbener Hinweislinie, glänzende Teilchen. */
const Szene = (() => {
  const ORANGE = '#f0883e';
  const SCHRIFT = '600 13px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';

  function hintergrund(ctx, x0, y0, w, h, bodenY){
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, '#173b5e'); g.addColorStop(1, '#0b2038');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.floor(x0/40)*40; x < x0 + w; x += 40){ ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); }
    for (let y = Math.floor(y0/40)*40; y < y0 + h; y += 40){ ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); }
    ctx.stroke();
    if (bodenY != null){
      ctx.fillStyle = '#262c34'; ctx.fillRect(x0, bodenY, w, y0 + h - bodenY);
      ctx.fillStyle = '#3a424d'; ctx.fillRect(x0, bodenY, w, 3);
    }
  }

  /* Teclubrenner. o: {x, mundY, bodenY, luft (0..1), hitze (0..1), schlauchBisX} */
  function teclu(ctx, o){
    const x = o.x, m = o.mundY, b = o.bodenY;
    const fussH = 22, stielH = 24, scheibeH = 12;
    const fussY = b - fussH, stielY = fussY - stielH;
    const spalt = 2 + 9*(o.luft || 0);              // Rändelscheibe senkt sich beim Öffnen
    const scheibeY = stielY - scheibeH;
    const kegelUnten = scheibeY - spalt;
    const kegelOben = kegelUnten - 52;
    // Schlauch
    const sx = o.schlauchBisX ?? (x + 240);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#b4561c'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(x + 42, b - 9); ctx.bezierCurveTo(x + 110, b - 2, sx - 80, b - 2, sx, b - 12); ctx.stroke();
    ctx.strokeStyle = '#f08a3a'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,210,160,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    // Fuß
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x, b + 1, 62, 5, 0, 0, 7); ctx.fill();
    const fg = ctx.createLinearGradient(0, fussY, 0, b);
    fg.addColorStop(0, '#3b414a'); fg.addColorStop(1, '#16191e');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(x - 56, b); ctx.quadraticCurveTo(x - 54, fussY + 2, x - 30, fussY); ctx.lineTo(x + 30, fussY); ctx.quadraticCurveTo(x + 54, fussY + 2, x + 56, b); ctx.closePath(); ctx.fill();
    // Anschlussstutzen
    const st = ctx.createLinearGradient(0, b - 14, 0, b - 4);
    st.addColorStop(0, '#e6eaef'); st.addColorStop(1, '#9aa3ad');
    ctx.fillStyle = st; ctx.fillRect(x + 18, b - 14, 30, 9);
    // Gasregulierung (roter Knopf)
    const rg = ctx.createRadialGradient(x - 46, b - 13, 1, x - 44, b - 11, 8);
    rg.addColorStop(0, '#ff8f8f'); rg.addColorStop(0.4, '#e02a2a'); rg.addColorStop(1, '#7a0d0d');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x - 44, b - 11, 7, 0, 7); ctx.fill();
    // Stiel
    const sg = ctx.createLinearGradient(x - 7, 0, x + 7, 0);
    sg.addColorStop(0, '#8e98a3'); sg.addColorStop(0.5, '#e9edf1'); sg.addColorStop(1, '#7d8792');
    ctx.fillStyle = sg; ctx.fillRect(x - 7, stielY, 14, stielH);
    // Spalt (Luftöffnung) mit Düse dahinter
    if (spalt > 2.5){
      ctx.fillStyle = '#05101c'; ctx.fillRect(x - 22, kegelUnten, 44, spalt);
      ctx.fillStyle = '#8e98a3'; ctx.fillRect(x - 3, kegelUnten, 6, spalt);
    }
    // Rändelscheibe
    const dg = ctx.createLinearGradient(0, scheibeY, 0, scheibeY + scheibeH);
    dg.addColorStop(0, '#eef1f4'); dg.addColorStop(1, '#8c96a1');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 30, scheibeY, 60, scheibeH, 4) : ctx.rect(x - 30, scheibeY, 60, scheibeH); ctx.fill();
    ctx.strokeStyle = 'rgba(60,68,78,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = -26; i <= 26; i += 4){ ctx.moveTo(x + i, scheibeY + 2); ctx.lineTo(x + i, scheibeY + scheibeH - 2); }
    ctx.stroke();
    // Messingkegel und Rohr
    const mg = ctx.createLinearGradient(x - 30, 0, x + 30, 0);
    mg.addColorStop(0, '#9b6d22'); mg.addColorStop(0.35, '#e3bd6a'); mg.addColorStop(0.55, '#f1d48f'); mg.addColorStop(1, '#a5772a');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(x - 27, kegelUnten);
    ctx.bezierCurveTo(x - 20, kegelUnten - 14, x - 11, kegelOben + 16, x - 10, kegelOben);
    ctx.lineTo(x - 10, m + 6); ctx.lineTo(x + 10, m + 6); ctx.lineTo(x + 10, kegelOben);
    ctx.bezierCurveTo(x + 11, kegelOben + 16, x + 20, kegelUnten - 14, x + 27, kegelUnten);
    ctx.closePath(); ctx.fill();
    if (o.hitze > 0){ // glühendes Rohr bei zurückgeschlagener Flamme
      ctx.fillStyle = `rgba(255,70,20,${0.6*Math.min(1, o.hitze)})`; ctx.fill();
    }
    // Lippe oben
    ctx.fillStyle = '#c89a45'; ctx.fillRect(x - 12, m, 24, 7);
    ctx.fillStyle = '#f6dea2'; ctx.fillRect(x - 12, m, 24, 2);
    return { scheibeY, kegelUnten, spalt, fussY, knopf: {x: x - 44, y: b - 11}, stutzen: {x: x + 40, y: b - 10}, mitteRohr: {x: x + 10, y: (m + kegelOben)/2}, kegel: {x: x + 18, y: kegelUnten - 14} };
  }

  /* Beschriftungsschild: Punkt am Bauteil (px,py), Schild mit Text bei (tx,ty) */
  function marke(ctx, px, py, tx, ty, text, rechts, breite = 480){
    ctx.save();
    ctx.font = SCHRIFT;
    const w = ctx.measureText(text).width + 14, h = 22;
    let bx = rechts ? tx : tx - w;
    bx = Math.max(4, Math.min(breite - w - 4, bx));   // Schild bleibt im Bild
    const by = ty - h/2;
    const ax = px < bx ? bx : px > bx + w ? bx + w : px;
    ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ax, ty); ctx.stroke();
    ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(8,20,35,0.92)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, w, h, 5) : ctx.rect(bx, by, w, h); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 7, ty + 0.5);
    ctx.restore();
  }

  /* Kleines Schild ohne Linie (Statusanzeigen) */
  function schild(ctx, x, y, text, farbe, rechtsbuendig){
    ctx.save(); ctx.font = SCHRIFT;
    const w = ctx.measureText(text).width + 14;
    const bx = rechtsbuendig ? x - w : x;
    ctx.fillStyle = 'rgba(8,20,35,0.85)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, y, w, 22, 5) : ctx.rect(bx, y, w, 22); ctx.fill();
    ctx.fillStyle = farbe || '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(text, bx + 7, y + 11.5); ctx.restore();
  }

  /* Glänzende Teilchenkugel */
  function kugel(ctx, x, y, r, hell){
    const g = ctx.createRadialGradient(x - r*0.35, y - r*0.4, r*0.1, x, y, r);
    g.addColorStop(0, hell ? '#e3f4ff' : '#bfe6ff');
    g.addColorStop(0.35, hell ? '#7cc4f5' : '#3fa0ef');
    g.addColorStop(1, hell ? '#2f6fb0' : '#0d4c9c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  return { hintergrund, teclu, marke, schild, kugel, ORANGE };
})();
