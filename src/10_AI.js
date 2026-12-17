/* ---------- AI ---------- */
function findThreat(e){
  let best=null,bt=1e9;
  for(const k of projs){
    if(k.dead||k.team===e.team)continue;
    if(k.type==='seeker'){
      const vx=Math.cos(k.a)*k.spd,vy=Math.sin(k.a)*k.spd,px=e.x-k.x,py=e.y-(k.y-k.z),d=Math.hypot(px,py);
      if(d<480&&px*vx+py*vy>0&&d/k.spd<bt){bt=d/k.spd;best=k;}
    }else if(k.type==='lob'&&!k.mine){
      if(Math.hypot(k.tx-e.x,k.ty-e.y)<110){const eta=k.ft-k.age;if(eta>4&&eta<bt){bt=eta;best=k;}}
    }
  }
  return best;
}
function seekerAlert(e){
  let flying=false;
  for(const k of projs){if(!k.dead&&k.team!==e.team&&k.type==='seeker'){flying=true;break;}}
  if(flying)e.wary=true;
  if(!e.wary)return false;
  let left=false;
  if(e.brain.retreat){for(const m of mechs)if(m.alive&&m.team!==e.team&&m.am)for(let i=0;i<3;i++)if(WEAPONS[m.slots[i]].kind==='seeker'&&m.am[i]>0)left=true;
    if(flying||left)e.waryT=120;else if(--e.waryT<=0)e.wary=false;}
  else{
  if(player&&player.alive&&player.team!==e.team)for(let i=0;i<3;i++)if(WEAPONS[slotW[i]].kind==='seeker'&&ammo[i]>0)left=true;
  if(flying||left)e.waryT=300;
  else if(!player||!player.alive||player.team===e.team){if(--e.waryT<=0)e.wary=false;}
  else e.wary=false;}
  return e.wary;
}
function wallRepel(e,strong){
  let rx=0,ry=0;
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,cx=Math.cos(a),cy=Math.sin(a);
    for(const r of (strong?[40,75,110,150]:[40,75,110])){
      const t=tileAt(e.x+cx*r,e.y+cy*r);
      if(t!==0){const w=1-r/(strong?190:150);rx-=cx*w;ry-=cy*w;break;}
    }
  }
  const m=Math.hypot(rx,ry);return m>1.2?[rx/m*1.2,ry/m*1.2]:[rx,ry];
}
function leadAngle(e,k,spd){
  const px=k.x,py=k.y-k.z;let vx,vy;
  if(k.type==='seeker'){vx=Math.cos(k.a)*k.spd;vy=Math.sin(k.a)*k.spd;}else{vx=(k.tx-k.sx)/k.ft;vy=(k.ty-k.sy)/k.ft;}
  let tx=px,ty=py;
  for(let n=0;n<3;n++){const t=Math.hypot(tx-e.x,ty-e.y)/spd;tx=px+vx*t;ty=py+vy*t;}
  return Math.atan2(ty-e.y,tx-e.x);
}
/* AI brains. 'classic' is the frozen original rival AI; every other brain only adds skills on top of it. */
const BR={
  classic:{name:'classic',retreat:false,breakAfter:null,near:170,far:330,cdMul:1.7,push:null,dashFlame:false,dashDodge:false,dashCover:false,dashEngage:false,mineLayer:false,mineBias:false,mineD:300,volley:false,volleyWin:70},
};
function mkBrain(name,o){BR[name]=Object.assign({},BR.classic,{name},o);return BR[name];}
/* Watch-mode personalities, tuned from 1000+ duel simulations (see ai_sim notes). Only used when every seat is a bot. */
const SKILLS={dashDodge:true,dashCover:true,dashEngage:true,mineLayer:true,mineBias:true,mineD:380,volley:true,volleyWin:70};
mkBrain('Sniper', Object.assign({label:'Sniper', cdMul:1.1,near:230,far:420},SKILLS));
mkBrain('Sapper', Object.assign({label:'Sapper', cdMul:1.1,near:230,far:420,breakAfter:60},SKILLS));
mkBrain('Ghost',  Object.assign({label:'Ghost',  cdMul:1.1,near:230,far:420,breakAfter:60,retreat:true},SKILLS));
mkBrain('Charger',Object.assign({label:'Charger',cdMul:1.1,near:230,far:420,breakAfter:60,dashFlame:true},SKILLS));
BR.classic.label='Classic';
const PERSONAS=['classic','Sniper','Sapper','Ghost','Charger'];
/* Anti-standoff: after 15 s with no damage and no shots, every bot hunts - closes in and breaks walls. */
mkBrain('hunter',{push:0,breakAfter:0,near:120,far:240,label:'Hunter'});
/* ---- dash skills (same dash as the player: 4 tiles, 2.5 s cooldown) ---- */
let botDashes=0;
function botDash(e,ang){
  if(e.dash||e.dashCd>0)return false;
  e.dash={dx:Math.cos(ang),dy:Math.sin(ang),t:0,dur:DASH_DUR,vmax:DASH_DIST*2/(DASH_DUR+1)};e.dashCd=DASH_CD;e.legA=ang;botDashes++;
  rings.push({x:e.x,y:e.y,t:0,max:16,r:34,a:.7});spark(e.x,e.y,10,['rgba(235,235,235,.8)','rgba(190,200,210,.7)'],2.4);tone(260,.22,'sawtooth',.04,1100);
  return true;
}
function dashPathOk(e,ang,len){const x=e.x+Math.cos(ang)*len,y=e.y+Math.sin(ang)*len;return !circleHitsSolid(x,y,e.r)&&lineClear(e.x,e.y,x,y);}
/* heavy shot or shell that will hit this mech soon: returns the angle to dash (sideways / away), or null */
function dodgeAngle(e){
  for(const k of projs){
    if(k.dead||k.team===e.team)continue;
    if(k.type==='lob'){
      if(!k.mine&&Math.hypot(k.tx-e.x,k.ty-e.y)<95&&k.ft-k.age>6){const a=Math.atan2(e.y-k.ty,e.x-k.tx);for(const o of [0,.6,-.6]){if(dashPathOk(e,a+o,150))return a+o;}}
    }else if((k.type==='bolt'&&k.dmg>=10)||k.type==='rocket'){
      const px=e.x-k.x,py=e.y-k.y,v2=k.vx*k.vx+k.vy*k.vy,t=(px*k.vx+py*k.vy)/v2;
      if(t<=1||t>22)continue;
      const mx_=k.x+k.vx*t-e.x,my_=k.y+k.vy*t-e.y;if(Math.hypot(mx_,my_)>(k.type==='rocket'?40:26))continue;
      const sp=Math.sqrt(v2),nx=-k.vy/sp,ny=k.vx/sp,side=(mx_*nx+my_*ny)>0?-1:1;
      for(const s of [side,-side]){const a=Math.atan2(ny*s,nx*s);if(dashPathOk(e,a,150))return a;}
    }
  }
  return null;
}
/* hurt and exposed: find a dash that ends out of the enemy's sight */
function coverAngle(e,P){
  let best=null,bd=1e9;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;if(!dashPathOk(e,a,150))continue;
    const x=e.x+Math.cos(a)*150,y=e.y+Math.sin(a)*150;if(lineClear(x,y,P.x,P.y))continue;
    const d=Math.hypot(P.x-x,P.y-y);if(d<bd){bd=d;best=a;}}
  return best;
}
/* mine laying: spots tucked beside blocks, spread out from other mines and away from enemies */
function pickMineSpot(e,P,bias){
  for(let k=0;k<60;k++){
    const c=1+(rand()*(COLS-2)|0),r=1+(rand()*(ROWS-2)|0);
    if(grid[r][c]!==0)continue;
    if(grid[r-1][c]!==1&&grid[r+1][c]!==1&&grid[r][c-1]!==1&&grid[r][c+1]!==1)continue;
    const x=c*T+T/2,y=r*T+T/2;
    if(mines.some(m=>Math.hypot(m.x-x,m.y-y)<110))continue;
    if(mechs.some(m=>m.alive&&m.team!==e.team&&Math.hypot(m.x-x,m.y-y)<200))continue;
    if(Math.hypot(e.x-x,e.y-y)<110||circleHitsSolid(x,y,e.r))continue;
    if(bias&&k<45&&Math.hypot(P.x-x,P.y-y)>460)continue;
    return {x,y};
  }
  return null;
}
function wallAhead(e){
  let t=0,dd=0;
  for(let r=20;r<=360;r+=10){const tt=tileAt(e.x+Math.cos(e.tor)*r,e.y+Math.sin(e.tor)*r);if(tt===1||tt===3){t=tt;dd=r;break;}}
  let near=false;for(let k=0;k<8&&!near;k++)if(tileAt(e.x+Math.cos(k*Math.PI/4)*48,e.y+Math.sin(k*Math.PI/4)*48)===1)near=true;
  return {t,d:dd,near};
}
function aiMech(e){
  if(tutSim)return;
  const P=nearestFoe(e.x,e.y,e.team);if(!P)return;
  const B=stall>900?BR.hunter:(e.brain||BR.classic),lim=true;
  e.t--;
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
  const thr=findThreat(e),bw=WEAPONS[e.slots[0]];
  if(thr){if(e.pd<0)e.pd=6;if(e.pd>0)e.pd--;}else e.pd=-1;
  const can=i=>!lim||e.am[i]>0||WEAPONS[e.slots[i]].reserve,slowOf=i=>lim&&e.am[i]<=0?RESERVE_SLOW:1,spend=i=>{if(lim)e.am[i]=Math.max(0,e.am[i]-WEAPONS[e.slots[i]].use);};
  if(e.bq)for(let i=0;i<3;i++){const q=e.bq[i];if(q&&--q.t<=0){const w=WEAPONS[e.slots[i]];if(can(i)){fireWeapon(e,w,0);spend(i);}else{e.bq[i]=0;continue;}if(--q.n>0)q.t=w.gap*slowOf(i);else e.bq[i]=0;}}
  const burstQ=(i,w,sl)=>{if(w.burst>1)(e.bq=e.bq||[0,0,0])[i]={n:w.burst-1,t:w.gap*sl};};
  const engage=!!thr&&e.pd===0&&bw.kind==='bolt'&&can(0);
  let pdA=0;
  if(engage){pdA=leadAngle(e,thr,bw.spd);e.tor=turn(e.tor,pdA,.1);}
  else e.tor=turn(e.tor,a+e.aimErr,.032);
  if(e.t<=0){e.t=60+rand()*90|0;e.strafe=rand()<.5?1:-1;e.aimErr=(rand()-.5)*.14;}
  /* Flame: a bot holds its flame back until the heavy weapon is spent, the round is late (20 s), or an enemy is rushing it. */
  e.rt=(e.rt|0)+1;if(e.cpT===P&&e.cpD!==undefined)e.cs=(e.cs||0)*.9+(e.cpD-d)*.1;else e.cs=0;e.cpT=P;e.cpD=d;
  const fi=e.slots.indexOf(4),flamer=fi>=0&&(!lim||e.am[fi]>0)&&(e.am[2]<=0||e.rt>1200||(d<320&&e.cs>1)),near=flamer?70:B.near;
  let want=d>B.far?a:d<near?a+Math.PI:a+e.strafe*Math.PI/2;
  if(thr&&thr.type==='lob'&&Math.hypot(thr.tx-e.x,thr.ty-e.y)<80)want=Math.atan2(e.y-thr.ty,e.x-thr.tx);
  if(seekerAlert(e)){
    if(B.retreat){
      if(d<430)want=Math.atan2(Math.sin(a+Math.PI)*.8+Math.sin(a+e.strafe*Math.PI/2)*.5,Math.cos(a+Math.PI)*.8+Math.cos(a+e.strafe*Math.PI/2)*.5);
      else want=a+e.strafe*Math.PI/2;
      const [rx,ry]=wallRepel(e,true);want=Math.atan2(Math.sin(want)+ry*2.6,Math.cos(want)+rx*2.6);
    }else{const [rx,ry]=wallRepel(e,false);want=Math.atan2(Math.sin(want)+ry*2.2,Math.cos(want)+rx*2.2);}
  }
  if(B.push!==null&&e.nl>=B.push&&!thr)want=a;
  if(circleHitsSolid(e.x+Math.cos(want)*26,e.y+Math.sin(want)*26,e.r-3)){want+=e.strafe*1.3;}
  if(e.dashCd>0)e.dashCd--;
  const mi=e.slots.indexOf(5);
  if(B.mineLayer&&mi>=0&&e.am[mi]>1&&!thr&&!e.wary&&stall<900){
    if(e.mineCd>0)e.mineCd--;
    const own=mines.reduce((n,m)=>n+(m.team===e.team?1:0),0);
    if(e.mp&&++e.mpT>420){e.mp=null;e.mineCd=120;}
    if(!e.mp&&!(e.mineCd>0)&&own<6&&(e.nl>30||d>B.mineD)){e.mp=pickMineSpot(e,P,B.mineBias);e.mpT=0;if(!e.mp)e.mineCd=120;}
    if(e.mp){
      const sx=e.mp.x-e.x,sy=e.mp.y-e.y,sd=Math.hypot(sx,sy);
      if(sd<340){fireWeapon(e,WEAPONS[5],Math.max(sd,70),Math.atan2(sy,sx));spend(mi);e.mp=null;e.mineCd=90;}
      else{want=Math.atan2(sy,sx);if(sd>190&&lineClear(e.x,e.y,e.mp.x,e.mp.y)&&dashPathOk(e,want,150))botDash(e,want);}
    }
  }else e.mp=null;
  if(B.dashDodge&&!e.dash&&!(e.dashCd>0)){const da=dodgeAngle(e);if(da!==null)botDash(e,da);}
  if(B.dashCover&&!e.dash&&!(e.dashCd>0)){
    if(e.hpPrev===undefined)e.hpPrev=e.hp;
    e.hpLog=(e.hpLog||[]);e.hpLog.push(e.hp);if(e.hpLog.length>40)e.hpLog.shift();
    if(e.hpLog[0]-e.hp>=8&&lineClear(e.x,e.y,P.x,P.y)){const ca=coverAngle(e,P);if(ca!==null)botDash(e,ca);}
  }
  if(B.dashEngage&&!e.dash&&!(e.dashCd>0)&&!e.wary&&!thr&&d>B.far+140&&lineClear(e.x,e.y,P.x,P.y)&&dashPathOk(e,a,150))botDash(e,a);
  if(flamer&&!e.dash&&!(e.dashCd>0)&&!thr&&lineClear(e.x,e.y,P.x,P.y)&&d>200&&d<470&&Math.abs(angDiff(e.tor,a))<.35){
    botDash(e,a);
  }
  e.legA=turn(e.legA,want,.1);
  const f=Math.max(0,Math.cos(angDiff(e.legA,want))),ox=e.x,oy=e.y;
  if(e.dash)dashStep(e);else if(!e.pHold)moveMech(e,Math.cos(e.legA)*1.5*f,Math.sin(e.legA)*1.5*f);
  const mv=Math.hypot(e.x-ox,e.y-oy);e.phase+=mv*.22;
  if(mv<.3){if(++e.stuck>20){e.strafe=-e.strafe;e.stuck=0;e.t=50;}}else e.stuck=0;
  const los=lineClear(e.x,e.y,P.x,P.y),aligned=!engage&&Math.abs(angDiff(e.tor,a))<.1;
  e.nl=los?0:(e.nl|0)+1;
  const brk=B.breakAfter!==null&&e.nl>=B.breakAfter,wb=brk?wallAhead(e):{t:0,d:0,near:false};
  const closeFlame=flamer&&los&&d<210,V=B.volley||closeFlame;let volley=false;
  /* Plasma: bots hold a full charge (SAFE ticks, like a player) and only shoot it through a single wall they cannot see past. Charge builds during the cooldown, so a bot behind cover keeps up a steady barrage. */
  let pcond=false,pla=a;e.pHold=false;const pi=e.slots.findIndex(k=>WEAPONS[k].kind==='arcbolt');
  if(pi>=0){
    if(e.lpT===P){e.pvx=(e.pvx||0)*.8+(P.x-e.lpx)*.2;e.pvy=(e.pvy||0)*.8+(P.y-e.lpy)*.2;}else{e.pvx=0;e.pvy=0;}
    e.lpT=P;e.lpx=P.x;e.lpy=P.y;
    const wr=los?null:wallRuns(e.x,e.y,P.x,P.y),ok=!!wr&&wr.runs===1&&!wr.border&&wr.len<=T*2.9&&d<900&&e.am[pi]>0;
    if(ok){let tx=P.x,ty=P.y;for(let n=0;n<3;n++){const t=Math.hypot(tx-e.x,ty-e.y)/WEAPONS[e.slots[pi]].spd;tx=P.x+e.pvx*t;ty=P.y+e.pvy*t;}
      pla=Math.atan2(ty-e.y,tx-e.x);e.tor=turn(e.tor,pla,.1);}
    pcond=ok&&Math.abs(angDiff(e.tor,pla))<.05;
    e.pc=ok?Math.min(SAFE,(e.pc|0)+1):Math.max(0,(e.pc|0)-1);
    e.hT=ok?(e.hT|0)+1:0;e.pHold=ok&&e.hT<240&&!thr;
  }
  const trySlot=(i,early)=>{
    if(engage&&i===0){
      if(early)return;
      if(Math.abs(angDiff(e.tor,pdA))<.05){const sl=slowOf(0);fireWeapon(e,bw,0);spend(0);burstQ(0,bw,sl);e.cdE[0]=(bw.cd>20?Math.round(bw.cd*.45):bw.cd+2)*sl*(bw.burst||1);}else e.cdE[0]=0;
      return;
    }
    if(!can(i)){if(!early)e.cdE[i]=20;return;}
    const w=WEAPONS[e.slots[i]];let fire=false,chg=0;
    switch(w.kind){
      case 'bolt':fire=los&&aligned&&d<520;break;
      case 'rocket':fire=(los&&aligned&&d>(V?90:180))||(!los&&aligned&&wb.t===1&&wb.d>95&&wb.d<340);break;
      case 'flame':fire=(engage&&thr&&Math.hypot(thr.x-e.x,thr.y-(thr.z||0)-e.y)<165&&Math.abs(angDiff(e.tor,pdA))<.3)||(los&&aligned&&d<170)||(!los&&aligned&&wb.t===1&&wb.d<145);break;
      case 'mine':fire=V?(los&&d<260&&rand()<.1):(d<190&&rand()<.04);chg=clamp(d-30,70,420);break;
      case 'seeker':fire=Math.abs(angDiff(e.tor,a))<.5&&d>(V?100:140);break;
      case 'lob':fire=aligned&&d>130;chg=8+clamp((d-130)/430,0,1)*(SAFE-8);break;
      case 'arcbolt':fire=pcond&&e.pc>=SAFE;chg=SAFE;break;
    }
    if(fire){const sl=slowOf(i),owed=early?e.cdE[i]:0;fireWeapon(e,w,chg);if(w.kind==='arcbolt')e.pc=0;spend(i);burstQ(i,w,sl);e.cdE[i]=Math.round((w.cd*B.cdMul+(rand()*10|0))*sl*(w.burst||1))+owed;volley=true;}
    else if(!early)e.cdE[i]=0;
  };
  for(let i=0;i<3;i++){if(--e.cdE[i]>0)continue;trySlot(i,false);}
  /* volley: when one weapon fires, every other weapon that is nearly ready and in range fires with it */
  if(V&&volley)for(let i=0;i<3;i++)if(e.cdE[i]>0&&e.cdE[i]<=(B.volley?B.volleyWin:120))trySlot(i,true);
}

