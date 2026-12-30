// Match flow: alternate throws, four stones per side, four ends, hammer passes to the team scored upon.
(() => {
  const canvas=document.getElementById('sheetCanvas'), ctx=canvas.getContext('2d');
  const powerRange=document.getElementById('powerRange'), curlRange=document.getElementById('curlRange');
  const scoreboard=document.getElementById('scoreboard');
  const STONES_PER_END=4, TOTAL_ENDS=4;
  let state;
  function freshMatch(){ state={stones:[],end:1,totalEnds:TOTAL_ENDS,score:{red:0,yellow:0},hammer:'red',turn:'red',
    left:{red:STONES_PER_END,yellow:STONES_PER_END},phase:'aim',aim:0,power:68,curl:.35,sweeping:false,movingStone:null,
    message:'Red has hammer. Aim with the mouse, then throw!',
    shotStone(){const inHouse=this.stones.filter(s=>!s.removed&&Math.hypot(s.x-CurlingRenderer.HOUSE.x,s.y-CurlingRenderer.HOUSE.y)<CurlingRenderer.HOUSE.radius);
      return inHouse.sort((a,b)=>Math.hypot(a.x-CurlingRenderer.HOUSE.x,a.y-CurlingRenderer.HOUSE.y)-Math.hypot(b.x-CurlingRenderer.HOUSE.x,b.y-CurlingRenderer.HOUSE.y))[0]||null;}}; syncHud(); }
  function syncHud(){ scoreboard.innerHTML=`END ${state.end}/${TOTAL_ENDS} &nbsp; <span style="color:#ff8a7a">RED ${state.score.red}</span> — <span style="color:#ffd75e">YELLOW ${state.score.yellow}</span><br><small>Hammer: ${state.hammer.toUpperCase()} · ${state.turn.toUpperCase()} to throw</small>`; }
  function throwStone(team,targetY,power,curl){
    if(state.left[team]<=0)return;
    const stone=CurlingPhysics.createStone(team,CurlingRenderer.HACK.x,CurlingRenderer.HACK.y);
    const dx=CurlingRenderer.HOUSE.x-stone.x, dy=targetY-stone.y, dist=Math.hypot(dx,dy);
    const launchSpeed=185+power*3.15;
    stone.vx=dx/dist*launchSpeed; stone.vy=dy/dist*launchSpeed; stone.curl=curl; stone.active=true;
    state.stones.push(stone); state.left[team]--; state.movingStone=stone; state.phase='sliding';
    CurlingAudio.playReleaseWhoosh(); syncHud();
  }
  function playerThrow(){ if(state.phase!=='aim'||state.turn!=='red')return;
    state.power=+powerRange.value; state.curl=+curlRange.value/100;
    state.message=state.power>82?'Red throws take-out weight — hit it square!':state.power<58?'Red lays a guard in front of the house…':'Red draws toward the four-foot…';
    throwStone('red',CurlingRenderer.HOUSE.y+state.aim*300,state.power,state.curl); }
  function aiThrow(){ const shot=CurlingAi.chooseAiShot(state.stones,CurlingRenderer.HOUSE,state.left.yellow);
    state.message=shot.call; throwStone('yellow',shot.targetY,shot.power,shot.curl); }
  function removeOutOfPlayStones(){ for(const s of state.stones){
    if(s.x>1245||s.y<48||s.y>572||(CurlingPhysics.speedOf(s)<3&&s.x<CurlingRenderer.HOUSE.x-CurlingRenderer.HOUSE.radius-58&&state.left.red+state.left.yellow<STONES_PER_END*2-1&&s.x<700)) s.removed=true; } }
  function scoreEnd(){
    const ranked=state.stones.filter(s=>!s.removed&&Math.hypot(s.x-CurlingRenderer.HOUSE.x,s.y-CurlingRenderer.HOUSE.y)<CurlingRenderer.HOUSE.radius)
      .sort((a,b)=>Math.hypot(a.x-CurlingRenderer.HOUSE.x,a.y-CurlingRenderer.HOUSE.y)-Math.hypot(b.x-CurlingRenderer.HOUSE.x,b.y-CurlingRenderer.HOUSE.y));
    if(!ranked.length){state.message=`End ${state.end} blanked. Hammer stays with ${state.hammer}.`;}
    else{const winner=ranked[0].team;let points=0;for(const s of ranked){if(s.team!==winner)break;points++;}
      state.score[winner]+=points;state.hammer=winner==='red'?'yellow':'red';
      state.message=`${winner.toUpperCase()} scores ${points} in end ${state.end}! Hammer passes.`;}
    if(state.end>=TOTAL_ENDS){state.phase='finished';
      state.message+=state.score.red===state.score.yellow?' Match tied — shake hands!':` ${state.score.red>state.score.yellow?'RED':'YELLOW'} wins the Frostline Cup! 🏆`;syncHud();return;}
    state.end++;state.stones=[];state.left={red:STONES_PER_END,yellow:STONES_PER_END};
    state.turn=state.hammer==='red'?'yellow':'red';state.phase='aim';syncHud();
    if(state.turn==='yellow')setTimeout(aiThrow,900);
  }
  function finishThrow(){
    removeOutOfPlayStones(); state.movingStone=null; state.sweeping=false;
    if(state.left.red===0&&state.left.yellow===0){scoreEnd();return;}
    state.turn=state.turn==='red'?'yellow':'red'; state.phase='aim'; syncHud();
    state.message=state.turn==='red'?'Your stone. Draw, freeze, guard — or hit it out!':'Yellow is in the hack…';
    if(state.turn==='yellow')setTimeout(aiThrow,850);
  }
  let last=performance.now(), brushTimer=0;
  function frame(now){ const dt=Math.min(.033,(now-last)/1000); last=now;
    if(state.phase==='sliding'){
      state.stones.forEach(s=>CurlingPhysics.stepStone(s,dt,state.sweeping&&s===state.movingStone));
      CurlingPhysics.resolveStoneCollisions(state.stones);
      if(state.sweeping&&(brushTimer+=dt)>.16){brushTimer=0;CurlingAudio.playBrushStroke();}
      if(CurlingPhysics.isSheetClearOfMotion(state.stones))finishThrow();
    }
    CurlingRenderer.render(ctx,state); requestAnimationFrame(frame); }
  canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();
    state.aim=Math.max(-1,Math.min(1,(((e.clientY-r.top)/r.height*620)-CurlingRenderer.HOUSE.y)/300));});
  canvas.addEventListener('click',playerThrow);
  document.getElementById('throwButton').onclick=playerThrow;
  document.getElementById('newMatchButton').onclick=freshMatch;
  const sweep=document.getElementById('sweepButton');
  sweep.onpointerdown=()=>state.sweeping=true; sweep.onpointerup=sweep.onpointerleave=()=>state.sweeping=false;
  addEventListener('keydown',e=>{ if(e.code==='Space'){e.preventDefault();playerThrow();}
    if(e.key==='ArrowLeft')state.aim-=.04; if(e.key==='ArrowRight')state.aim+=.04;
    if(e.key==='a'||e.key==='A')curlRange.value=Math.max(-100,+curlRange.value-8);
    if(e.key==='d'||e.key==='D')curlRange.value=Math.min(100,+curlRange.value+8);
    if(e.key==='s'||e.key==='S')state.sweeping=true; });
  addEventListener('keyup',e=>{if(e.key==='s'||e.key==='S')state.sweeping=false;});
  powerRange.oninput=()=>state.power=+powerRange.value; curlRange.oninput=()=>state.curl=+curlRange.value/100;
  // Demo mode for screenshots: ?demo=aim|slide|house|score builds a readable mid-match scene.
  function loadDemoScene(kind){ freshMatch(); state.end=3;state.score={red:3,yellow:2};state.hammer='yellow';
    const add=(team,x,y)=>{const s=CurlingPhysics.createStone(team,x,y);s.rotation=x/90;state.stones.push(s);return s;};
    add('yellow',1018,302);add('red',985,338);add('yellow',1062,356);add('red',940,286);add('yellow',880,310);add('red',1088,272);
    state.left={red:1,yellow:1};state.turn='red';state.phase='aim';
    if(kind==='slide'){const s=add('red',690,352);s.trail=Array.from({length:80},(_,i)=>({x:210+i*6,y:310+Math.sin(i/13)*24+i*.5,sweeping:i>48}));
      state.movingStone=s;state.sweeping=true;state.phase='demo-slide';state.message='Sweep! Red is curling toward the shot stone…';}
    else if(kind==='house')state.message='Yellow sits shot. Red has hammer stone to come!';
    else if(kind==='score'){state.phase='finished';state.message='RED scores 2 in end 3! Hammer passes to Yellow.';}
    else state.message='End 3: draw around the guard or take out yellow?';
    syncHud(); }
  const demo=new URLSearchParams(location.search).get('demo');
  if(demo)loadDemoScene(demo);else freshMatch();
  requestAnimationFrame(frame);
})();
