/* ---------- player ---------- */
function triggerDash(){
  if(state!=='play'||!player||!player.alive||player.dash||dashCd>0)return;
  const ax=(keys.d?1:0)-(keys.a?1:0)+tmove.x,ay=(keys.s?1:0)-(keys.w?1:0)+tmove.y,l=Math.hypot(ax,ay);
  const ux=l?ax/l:Math.cos(player.legA),uy=l?ay/l:Math.sin(player.legA);
  player.dash={dx:ux,dy:uy,t:0,dur:DASH_DUR,vmax:DASH_DIST*2/(DASH_DUR+1)};
  player.legA=Math.atan2(uy,ux);dashCd=DASH_CD;
  rings.push({x:player.x,y:player.y,t:0,max:16,r:34,a:.7});
  spark(player.x,player.y,10,['rgba(235,235,235,.8)','rgba(190,200,210,.7)'],2.4);
  tone(260,.22,'sawtooth',.04,1100);
}
function dashStep(p){
  const d=p.dash,u=d.t/d.dur,v=d.vmax*(1-u),n=Math.ceil(v/5),ox=p.x,oy=p.y;
  for(let i=0;i<n;i++)moveMech(p,d.dx*v/n,d.dy*v/n);
  const moved=Math.hypot(p.x-ox,p.y-oy);
  p.phase+=1.1;
  if(d.t%2===0)ghosts.push({x:p.x,y:p.y,legA:p.legA,tor:p.tor,phase:p.phase,team:p.team,armR:true,fl:{},hurt:0,alive:true,life:13,max:13});
  parts.push({x:p.x-d.dx*10+(rand()-.5)*14,y:p.y-d.dy*10+(rand()-.5)*14,vx:-d.dx*1.2+(rand()-.5),vy:-d.dy*1.2+(rand()-.5),l:16+rand()*8,c:'rgba(225,225,225,.65)'});
  d.t++;
  const blocked=d.t>2&&moved<v*.35;
  if(d.t>=d.dur||blocked){
    p.dash=null;rings.push({x:p.x,y:p.y,t:0,max:18,r:blocked?26:40,a:.6});
    spark(p.x,p.y,blocked?12:8,['rgba(235,235,235,.8)','#ffd45a'],blocked?3:2);boom(.07,.14);
  }
}
function firing(i){return i===0?!!mb[0]||tfire[0]:i===1?!!mb[2]||tfire[1]:!!keys.shift||tfire[2];}
function padTurn(){
  let t=(keys.arrowright?1:0)-(keys.arrowleft?1:0);
  try{const gps=navigator.getGamepads?navigator.getGamepads():[];
    for(const g of gps){if(!g||!g.connected)continue;const b=g.buttons;
      if(b[14]&&b[14].pressed)t-=1;if(b[15]&&b[15].pressed)t+=1;}}catch(e){}
  return Math.max(-1,Math.min(1,t));
}
function playerUpdate(){
  const p=player;touchAim();
  const ax=(keys.d?1:0)-(keys.a?1:0)+tmove.x,ay=(keys.s?1:0)-(keys.w?1:0)+tmove.y,l=Math.hypot(ax,ay);
  const ox=p.x,oy=p.y;
  if(p.dash){dashStep(p);}
  else if(l>0){const want=Math.atan2(ay,ax);p.legA=turn(p.legA,want,.12);const f=Math.max(0,Math.cos(angDiff(p.legA,want)));moveMech(p,Math.cos(p.legA)*1.8*f,Math.sin(p.legA)*1.8*f);}
  if(!p.dash)p.phase+=Math.hypot(p.x-ox,p.y-oy)*.22;
  if(dashCd>0)dashCd--;
  const qe=padTurn();
  if(qe){p.tor+=qe*.05;manual=true;}
  else if(!manual)p.tor=turn(p.tor,Math.atan2(my-p.y,mx-p.x),.06);
  for(let i=0;i<3;i++){
    const w=WEAPONS[slotW[i]];cdT[i]--;
    const held=firing(i);
    if(w.charge){
      if(!p.armR){charge[i]=0;continue;}
      if(held&&ammo[i]>0){charge[i]++;if(charge[i]===SAFE)tone(900,.1,'square',.05);if(charge[i]>OVER){blowArm(p);charge[i]=0;}}
      else if(charge[i]>0){if(charge[i]>=8&&cdT[i]<=0&&ammo[i]>0){fireWeapon(p,w,charge[i]);ammo[i]-=w.use;cdT[i]=w.cd;}charge[i]=0;}
    }else if(w.burst){
      if(bleft[i]>0){
        if(--bnext[i]<=0){fireWeapon(p,w,0);ammo[i]=Math.max(0,ammo[i]-w.use);if(--bleft[i]>0)bnext[i]=w.gap*bslow[i];else cdT[i]=(w.cd*w.burst-w.gap*(w.burst-1))*bslow[i];}
      }else if(held&&cdT[i]<=0&&(ammo[i]>0||w.reserve)){
        bslow[i]=ammo[i]<=0?RESERVE_SLOW:1;fireWeapon(p,w,0);ammo[i]=Math.max(0,ammo[i]-w.use);bleft[i]=w.burst-1;bnext[i]=w.gap*bslow[i];
      }
    }else if(held&&cdT[i]<=0&&(ammo[i]>0||w.reserve)){
      const slow=ammo[i]<=0?RESERVE_SLOW:1;fireWeapon(p,w,w.kind==='mine'?(manual?240:Math.hypot(mx-p.x,my-p.y)):0);ammo[i]=Math.max(0,ammo[i]-w.use);cdT[i]=w.cd*slow;
    }
  }
}

