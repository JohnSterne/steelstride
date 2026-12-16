/* ---------- AI ---------- */
function findThreat(e){
  let best=null,bt=1e9;
  for(const k of projs){
    if(k.dead||k.team===e.team)continue;
    if(k.type==='seeker'){
      const vx=Math.cos(k.a)*k.spd,vy=Math.sin(k.a)*k.spd,px=e.x-k.x,py=e.y-(k.y-k.z),d=Math.hypot(px,py);
      if(d<480&&px*vx+py*vy>0&&d/k.spd<bt){bt=d/k.spd;best=k;}
    }else if(k.type==='lob'){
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
  if(e.brain.retreat&&!hasHuman){for(const m of mechs)if(m.alive&&m.team!==e.team&&m.am)for(let i=0;i<3;i++)if(WEAPONS[m.slots[i]].kind==='seeker'&&m.am[i]>0)left=true;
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
  classic:{name:'classic',retreat:false,breakAfter:null,near:170,far:330,cdMul:1.7,push:null,dashFlame:false},
};
function mkBrain(name,o){BR[name]=Object.assign({},BR.classic,{name},o);return BR[name];}
/* Watch-mode personalities, tuned from 1000+ duel simulations (see ai_sim notes). Only used when every seat is a bot. */
mkBrain('Sniper', {label:'Sniper', cdMul:1.1,near:230,far:420});
mkBrain('Sapper', {label:'Sapper', cdMul:1.1,near:230,far:420,breakAfter:60});
mkBrain('Ghost',  {label:'Ghost',  cdMul:1.1,near:230,far:420,breakAfter:60,retreat:true});
mkBrain('Charger',{label:'Charger',cdMul:1.1,near:230,far:420,breakAfter:60,dashFlame:true});
BR.classic.label='Classic';
const PERSONAS=['classic','Sniper','Sapper','Ghost','Charger'];
/* Anti-standoff: after 15 s with no damage and no shots, every bot hunts - closes in and breaks walls. */
mkBrain('hunter',{push:0,breakAfter:0,near:120,far:240,label:'Hunter'});
function wallAhead(e){
  let t=0,dd=0;
  for(let r=20;r<=360;r+=10){const tt=tileAt(e.x+Math.cos(e.tor)*r,e.y+Math.sin(e.tor)*r);if(tt===1||tt===3){t=tt;dd=r;break;}}
  let near=false;for(let k=0;k<8&&!near;k++)if(tileAt(e.x+Math.cos(k*Math.PI/4)*48,e.y+Math.sin(k*Math.PI/4)*48)===1)near=true;
  return {t,d:dd,near};
}
function aiMech(e){
  const P=nearestFoe(e.x,e.y,e.team);if(!P)return;
  const B=stall>900?BR.hunter:(e.brain||BR.classic),lim=true;
  e.t--;
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
  const thr=findThreat(e),bw=WEAPONS[e.slots[0]];
  if(thr){if(e.pd<0)e.pd=6;if(e.pd>0)e.pd--;}else e.pd=-1;
  const can=i=>!lim||e.am[i]>0||WEAPONS[e.slots[i]].reserve,slowOf=i=>lim&&e.am[i]<=0?RESERVE_SLOW:1,spend=i=>{if(lim)e.am[i]=Math.max(0,e.am[i]-WEAPONS[e.slots[i]].use);};
  const engage=!!thr&&e.pd===0&&bw.kind==='bolt'&&can(0);
  let pdA=0;
  if(engage){pdA=leadAngle(e,thr,bw.spd);e.tor=turn(e.tor,pdA,.1);}
  else e.tor=turn(e.tor,a+e.aimErr,.032);
  if(e.t<=0){e.t=60+rand()*90|0;e.strafe=rand()<.5?1:-1;e.aimErr=(rand()-.5)*.14;}
  const fi=e.slots.indexOf(4),flamer=B.dashFlame&&fi>=0&&(!lim||e.am[fi]>0),near=flamer?70:B.near;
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
  if(flamer&&!e.dash&&!(e.dashCd>0)&&!thr&&lineClear(e.x,e.y,P.x,P.y)&&d>185&&d<300&&Math.abs(angDiff(e.tor,a))<.35){
    e.dash={dx:Math.cos(a),dy:Math.sin(a),t:0,dur:DASH_DUR,vmax:DASH_DIST*2/(DASH_DUR+1)};e.dashCd=DASH_CD+30;e.legA=a;
    rings.push({x:e.x,y:e.y,t:0,max:16,r:34,a:.7});spark(e.x,e.y,10,['rgba(235,235,235,.8)','rgba(190,200,210,.7)'],2.4);tone(260,.22,'sawtooth',.04,1100);
  }
  e.legA=turn(e.legA,want,.1);
  const f=Math.max(0,Math.cos(angDiff(e.legA,want))),ox=e.x,oy=e.y;
  if(e.dash)dashStep(e);else moveMech(e,Math.cos(e.legA)*1.5*f,Math.sin(e.legA)*1.5*f);
  const mv=Math.hypot(e.x-ox,e.y-oy);e.phase+=mv*.22;
  if(mv<.3){if(++e.stuck>20){e.strafe=-e.strafe;e.stuck=0;e.t=50;}}else e.stuck=0;
  const los=lineClear(e.x,e.y,P.x,P.y),aligned=!engage&&Math.abs(angDiff(e.tor,a))<.1;
  e.nl=los?0:(e.nl|0)+1;
  const brk=B.breakAfter!==null&&e.nl>=B.breakAfter,wb=brk?wallAhead(e):{t:0,d:0,near:false};
  for(let i=0;i<3;i++){
    if(--e.cdE[i]>0)continue;
    if(engage&&i===0){
      if(Math.abs(angDiff(e.tor,pdA))<.05){{const sl=slowOf(0);fireWeapon(e,bw,0);spend(0);e.cdE[0]=(bw.cd>20?Math.round(bw.cd*.45):bw.cd+2)*sl;}}else e.cdE[0]=0;
      continue;
    }
    if(!can(i)){e.cdE[i]=20;continue;}
    const w=WEAPONS[e.slots[i]];let fire=false,chg=0;
    switch(w.kind){
      case 'bolt':fire=los&&aligned&&d<520;break;
      case 'rocket':fire=(los&&aligned&&d>180)||(!los&&aligned&&wb.t===1&&wb.d>95&&wb.d<340);break;
      case 'flame':fire=(los&&aligned&&d<125)||(!los&&aligned&&wb.t===1&&wb.d<105);break;
      case 'mine':fire=d<190&&rand()<.04;break;
      case 'seeker':fire=Math.abs(angDiff(e.tor,a))<.5&&d>140;break;
      case 'lob':fire=aligned&&d>130;chg=8+clamp((d-130)/430,0,1)*(SAFE-8);break;
      case 'arcbolt':{const wr=los?null:wallRuns(e.x,e.y,P.x,P.y),oneWall=wr&&wr.runs===1&&!wr.border&&wr.len<=T*1.45;fire=(los||oneWall)&&aligned&&d<560;}chg=8+clamp((d+60-150)/470,0,1)*(SAFE-8);break;
    }
    if(fire){const sl=slowOf(i);fireWeapon(e,w,chg);spend(i);e.cdE[i]=Math.round((w.cd*B.cdMul+(rand()*10|0))*sl);}
    else e.cdE[i]=0;
  }
}

