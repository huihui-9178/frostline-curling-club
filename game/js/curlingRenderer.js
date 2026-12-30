// Canvas renderer: pebbled ice, painted house, granite stones, brush trails, scorebug.
window.CurlingRenderer = (() => {
  const HOUSE = { x: 1015, y: 310, radius: 132 };
  const HACK = { x: 150, y: 310 };
  function drawPebbledIce(ctx, w, h) {
    const gradient = ctx.createLinearGradient(0,0,w,h);
    gradient.addColorStop(0,'#f4fbff'); gradient.addColorStop(.5,'#d9edf8'); gradient.addColorStop(1,'#eef8ff');
    ctx.fillStyle = gradient; ctx.fillRect(0,0,w,h);
    ctx.save(); ctx.globalAlpha=.16;
    for (let i=0;i<900;i++){ const x=(i*173)%w, y=(i*97)%h; ctx.fillStyle=i%2?'#fff':'#9fc6dd'; ctx.beginPath(); ctx.arc(x,y,1.4,0,7); ctx.fill(); }
    ctx.restore();
    // Sheet boards and centre line
    ctx.fillStyle='#173a5e'; ctx.fillRect(0,0,w,34); ctx.fillRect(0,h-34,w,34);
    ctx.fillStyle='#ffd75e'; ctx.font='bold 19px system-ui'; ctx.fillText('FROSTLINE CURLING CLUB  •  SHEET 3',34,23);
    ctx.strokeStyle='#7fb2d955'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(40,HOUSE.y); ctx.lineTo(w-40,HOUSE.y); ctx.stroke();
    ctx.strokeStyle='#d33a2c88'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(HOUSE.x-HOUSE.radius-58,54); ctx.lineTo(HOUSE.x-HOUSE.radius-58,h-54); ctx.stroke();
    ctx.fillStyle='#335'; ctx.font='bold 13px system-ui'; ctx.save(); ctx.translate(HOUSE.x-HOUSE.radius-66,470); ctx.rotate(-Math.PI/2); ctx.fillText('HOG LINE',0,0); ctx.restore();
    // Hack
    ctx.fillStyle='#263746'; ctx.fillRect(HACK.x-28,HACK.y-42,12,84); ctx.fillRect(HACK.x-28,HACK.y-42,34,10); ctx.fillRect(HACK.x-28,HACK.y+32,34,10);
  }
  function drawHouse(ctx) {
    const rings=[['#2f6fb2',132],['#ffffff',96],['#d33a2c',60],['#ffffff',28]];
    for(const [color,r] of rings){ctx.fillStyle=color;ctx.beginPath();ctx.arc(HOUSE.x,HOUSE.y,r,0,7);ctx.fill();}
    ctx.strokeStyle='#234';ctx.lineWidth=2;ctx.beginPath();ctx.arc(HOUSE.x,HOUSE.y,132,0,7);ctx.stroke();
    ctx.fillStyle='#173a5e';ctx.beginPath();ctx.arc(HOUSE.x,HOUSE.y,5,0,7);ctx.fill();
  }
  function drawBrushTrail(ctx, stone) {
    if (stone.trail.length < 2) return;
    ctx.save(); ctx.lineCap='round';
    for(let i=1;i<stone.trail.length;i++){ const p=stone.trail[i];
      ctx.strokeStyle=p.sweeping?'rgba(255,190,60,.55)':'rgba(90,150,190,.28)'; ctx.lineWidth=p.sweeping?15:7;
      ctx.beginPath();ctx.moveTo(stone.trail[i-1].x,stone.trail[i-1].y);ctx.lineTo(p.x,p.y);ctx.stroke(); }
    ctx.restore();
  }
  function drawGraniteStone(ctx, stone, isShotStone) {
    ctx.save(); ctx.translate(stone.x,stone.y);
    ctx.fillStyle='rgba(20,50,80,.28)'; ctx.beginPath(); ctx.ellipse(4,7,19,13,0,0,7); ctx.fill();
    const granite=ctx.createRadialGradient(-6,-7,2,0,0,19); granite.addColorStop(0,'#f7fbff'); granite.addColorStop(.65,'#aebbc4'); granite.addColorStop(1,'#5d6b74');
    ctx.fillStyle=granite; ctx.beginPath(); ctx.arc(0,0,17,0,7); ctx.fill();
    ctx.strokeStyle='#43515a'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle=stone.team==='red'?'#d92323':'#f7c948'; ctx.beginPath(); ctx.arc(0,0,11.5,0,7); ctx.fill();
    ctx.rotate(stone.rotation); ctx.strokeStyle='#263746'; ctx.lineWidth=5; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(-8,0); ctx.quadraticCurveTo(0,-8,9,0); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,-2,3.2,0,7); ctx.fill(); ctx.restore();
    if(isShotStone){ctx.strokeStyle='#ffcf4d';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(stone.x,stone.y,24,0,7);ctx.stroke();ctx.setLineDash([]);}
  }
  function drawAimGuide(ctx, aim, power, curl) {
    ctx.save(); ctx.strokeStyle='rgba(20,90,160,.75)'; ctx.lineWidth=3; ctx.setLineDash([10,9]); ctx.beginPath(); ctx.moveTo(HACK.x,HACK.y);
    const length=260+power*4.6; ctx.quadraticCurveTo(HACK.x+length*.55,HACK.y+aim*180+curl*46,HACK.x+length,HACK.y+aim*300+curl*92); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#145aa0'; ctx.beginPath(); ctx.arc(HACK.x+length,HACK.y+aim*300+curl*92,7,0,7); ctx.fill(); ctx.restore();
  }
  function drawScorebug(ctx, state) {
    ctx.save(); ctx.fillStyle='rgba(7,25,45,.92)'; roundRect(ctx,28,48,430,104,16); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 25px system-ui';
    ctx.fillText(`END ${state.end} / ${state.totalEnds}`,48,84);
    ctx.fillStyle='#ff6b5e'; ctx.fillText(`● RED  ${state.score.red}`,48,118);
    ctx.fillStyle='#ffd75e'; ctx.fillText(`● YELLOW  ${state.score.yellow}`,218,118);
    ctx.fillStyle='#d8ecff'; ctx.font='bold 17px system-ui';
    ctx.fillText(`HAMMER: ${state.hammer==='red'?'RED 🔨':'YELLOW 🔨'}   STONES LEFT  R ${state.left.red} · Y ${state.left.yellow}`,48,143);
    ctx.fillStyle='rgba(7,25,45,.88)'; roundRect(ctx,760,48,492,62,16); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; wrapText(ctx,state.message,782,76,450,24);
    ctx.restore();
  }
  function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function wrapText(ctx,text,x,y,max,line){const words=text.split(' ');let row='';for(const word of words){if(ctx.measureText(row+word).width>max){ctx.fillText(row,x,y);y+=line;row='';}row+=word+' ';}ctx.fillText(row,x,y);}
  function render(ctx,state){
    drawPebbledIce(ctx,1280,620); drawHouse(ctx);
    state.stones.forEach(s=>drawBrushTrail(ctx,s));
    if(state.phase==='aim'&&state.turn==='red') drawAimGuide(ctx,state.aim,state.power,state.curl);
    const shot=state.shotStone();
    state.stones.filter(s=>!s.removed).forEach(s=>drawGraniteStone(ctx,s,s===shot));
    if(state.phase==='aim'){const preview=CurlingPhysics.createStone(state.turn,HACK.x,HACK.y);preview.rotation=state.curl;drawGraniteStone(ctx,preview,false);}
    if(state.sweeping&&state.movingStone){ctx.font='44px system-ui';ctx.fillText('🧹',state.movingStone.x+18,state.movingStone.y-24);}
    drawScorebug(ctx,state);
  }
  return { HOUSE, HACK, render };
})();
