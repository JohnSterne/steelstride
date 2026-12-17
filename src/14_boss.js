/* ---------- Boss Battle (beta): separate one-on-one fights in big follow-camera arenas, infinite ammo ----------
   Entirely separate from Versus and Single Player. It borrows the player mech, weapons, projectiles and effects, and swaps in its own
   world size (worldW/worldH) while a fight runs. Leaving a fight puts the normal arena size back. */
const BOSSB={x:W-100,y:14,w:86,h:86};            /* small square on the main menu, top right */
const BOSSES=[
  {id:'tower',custom:true,name:'Tower Warden',col:'#7fe9ff',blurb:'A shielded core guarded by four gun towers. Smash the towers to drop the shield, then break the core. Weapon: acid balls that leave burning pools.',inspired:'King Hippo',timing:'Slow steady beat. A flashing ring warns before each acid volley.',attacks:'Acid balls that leave burning pools, ring and fan shots.',weak:'Immune until all 4 towers fall, then the core is wide open.',ww:1760,wh:1200,floor:['#3a4350','#343c48']},
  {id:'fists',custom:true,name:'Twin Fists',col:'#ffb347',blurb:'Two huge hands slam and sweep the arena. After each crash the eye on the palm is open: hit it. Weapon: ice that slows you and flips your controls.',inspired:'Piston Honda',timing:'Fixed combos on a loop: slam-slam, sweep, clap. Each move is marked first.',attacks:'Slams, sweeps and claps that leave ice (slow and reversed).',weak:'The palm eye opens after each crash. Hit it then.',ww:1440,wh:1040,floor:['#5a4a3a','#54443a']},
  {id:'colossus',custom:true,name:'Colossus',col:'#ff6a4a',blurb:'An oversized walking mech. Cannons, mortars, missiles. Weapon: oil that sends you sliding.',inspired:'Bald Bull',timing:'Volley, oil, charge on a loop. A red lane shows each charge.',attacks:'Cannon fans, oil slicks (sliding), a bull charge, later mortars and missiles.',weak:'Rear vents open after every charge. Hits do double.',ww:2400,wh:1600,floor:['#4a5a3a','#445435']}
];
const BOSS_REQ=['inspired','timing','attacks','weak'];/* every boss needs all four: who it is based on, its timing, its attack types, its weak spot */
for(const B of BOSSES)for(const k of BOSS_REQ)if(!B[k])console.warn('boss '+B.id+' is missing '+k);
let bsel=[0,3,6],bs=null,bossBeaten={};
try{bossBeaten=JSON.parse(localStorage.getItem('ss_boss')||'{}')||{};}catch(e){bossBeaten={};}
let bsSel=0;const BTILE=i=>({x:34+(i%5)*180,y:92+(i/5|0)*54,w:172,h:46}),BFIGHT={x:760,y:336,w:160,h:60},BWEAP=i=>({x:40+(i%3)*300,y:498+(i/3|0)*36,w:280,h:30});

function bossOpen(){camp=null;setState('bosssel');tone(520,.05,'triangle',.04);}
function bossLeave(){
  worldW=W;worldH=H;worldC=COLS;worldR=ROWS;grid=[];bhp=[];
  mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];bs=null;player=null;
  setState('menu');
}
function bossEntity(x,y,r,hp){const m=makeMech(x,y,1,false);m.r=r;m.hp=m.maxhp=hp;m.boss=true;m.solid=false;return m;}
function bossBolt(x,y,a,spd,dmg,col,len,blastR){spawn({type:'bolt',x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,dmg,team:1,col,len:len||10,life:260,blast:blastR||0});}
function bossTele(x,y,r,max,dmg,col){bs.tele.push({x,y,r,t:0,max,dmg,col:col||'255,70,50'});}
function bossGrid(pill){
  worldC=bs.ww/T;worldR=bs.wh/T;grid=Array.from({length:worldR},()=>Array(worldC).fill(0));bhp=grid.map(r=>r.map(()=>0));
  for(const [c,r] of pill)for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(grid[r+a]&&grid[r+a][c+b]!==undefined)grid[r+a][c+b]=3;
}
function bossStart(i){
  const B=BOSSES[i];bs={i,B,ww:B.ww,wh:B.wh,phase:'intro',t:0,cx:0,cy:0,shake:0,tele:[],msg:'',msgT:0,ents:[],nextAtk:150,enraged:false,won:0,zones:[],acts:[],tq:60,ti:0,fi:0,pname:'',line:null,rl:[0,BRL1,BRL2]};
  worldW=B.ww;worldH=B.wh;
  mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];dashCd=0;demo=false;camp=null;hasHuman=true;manual=false;
  slotW=bsel.slice();for(let k=0;k<3;k++){ammo[k]=WEAPONS[slotW[k]].ammo;cdT[k]=0;charge[k]=0;}
  const px=B.ww/2,py=B.wh-170;
  player=makeMech(px,py,0,false);player.tor=-Math.PI/2;player.legA=-Math.PI/2;mechs.push(player);
  if(B.heads){genStart(B);}
  else if(B.id==='tower'){
    bossGrid([[19,20],[24,20],[8,14],[35,14]]);
    const tw=[[440,280],[1320,280],[440,920],[1320,920]].map((p,k)=>{const t=bossEntity(p[0],p[1],34,70);t.kind='tower';t.cd=80+k*35;t.aim=0;t.solid=true;t.onDeath=bossTowerDown;return t;});
    const core=bossEntity(B.ww/2,B.wh/2-40,58,520);core.kind='core';core.ang=-Math.PI/2;core.pi=0;core.pn=null;core.pt=0;core.rest=70;
    core.guard=(m,d)=>{if(bs.towers.some(t=>t.alive)){m.flash=8;spark(m.x+rand()*40-20,m.y+rand()*40-20,2,['#7fe9ff','#fff'],1.5);return 0;}return d;};
    core.onDeath=bossWin;bs.towers=tw;bs.core=core;bs.ents=[...tw,core];
  }else if(B.id==='fists'){
    bossGrid([[8,10],[26,10],[17,15]]);
    const mkH=s=>{const h=bossEntity(B.ww/2+s*220,B.wh/2-120,46,170);h.kind='hand';h.side=s;h.st='hover';h.stT=0;h.z=18;h.hx=h.x;h.hy=h.y;
      h.guard=(m,d)=>{if(m.st==='stun')return d;m.flash=6;spark(m.x+rand()*60-30,m.y+rand()*60-30,2,['#fff','#ffb347'],1.5);return 0;};h.onDeath=bossHandDown;return h;};
    bs.hands=[mkH(-1),mkH(1)];bs.ents=[...bs.hands];
  }else{
    bossGrid([[8,8],[48,8],[28,6],[14,18],[42,18],[26,22],[8,28],[50,28],[20,32],[36,32],[28,14],[4,18],[54,18]]);
    const c=bossEntity(B.ww/2,420,56,900);c.kind='colossus';c.brain=BR.Charger;c.ai=true;c.pi=0;c.pn=null;c.pt=0;c.rest=80;c.side=1;c.vent=0;c.guard=(m,d)=>m.vent>0?d*2:d;
    c.onDeath=bossWin;bs.col=c;bs.ents=[c];
  }
  for(const e of bs.ents)mechs.push(e);
  bs.cx=clamp(px-W/2,0,B.ww-W);bs.cy=clamp(py-H/2,0,B.wh-H);
  setState('boss');tone(380,.2,'sawtooth',.05,140);
}
function bossTowerDown(){
  if(bs.towers.some(t=>t.alive)){bs.msg='Tower down: '+bs.towers.filter(t=>t.alive).length+' left';bs.msgT=90;bs.shake=10;return;}
  bs.enraged=true;bs.core.pn=null;bs.core.pi=0;bs.core.rest=50;bs.msg='Shield down! Break the core';bs.msgT=150;bs.shake=18;
  rings.push({x:bs.core.x,y:bs.core.y,t:0,max:30,r:180,a:.9});spark(bs.core.x,bs.core.y,40,['#7fe9ff','#fff'],4);
}
function bossHandDown(h){bs.shake=16;if(!bs.hands.some(x=>x.alive))bossWin();else{bs.msg='One hand down: the other is angry';bs.msgT=120;}}
function bossWin(){if(bs.phase==='won')return;bs.phase='won';bs.won=0;bossBeaten[bs.B.id]=true;try{localStorage.setItem('ss_boss',JSON.stringify(bossBeaten));}catch(e){}
  for(const e of bs.ents)if(e.alive){e.alive=false;fxBoom(e.x,e.y,50);}bs.shake=24;}
/* ---------- per-boss behaviour ---------- */
const ZCOL={fire:'255,120,40',acid:'120,255,80',ice:'150,220,255',oil:'80,50,110'};
function bossZone(kind,x,y,r,life){bs.zones.push({kind,x,y,r,t:0,life});if(bs.zones.length>40)bs.zones.shift();rings.push({x,y,t:0,max:16,r:r*1.1,a:.7});spark(x,y,10,kind==='acid'?['#7dff50','#d8ff9a']:kind==='ice'?['#bfe9ff','#fff']:['#2a1a3a','#6a4a8a'],2);}
function bossToss(m,tx,ty,kind,r,life){tx=clamp(tx,80,bs.ww-80);ty=clamp(ty,80,bs.wh-80);const ft=Math.max(40,Math.round(Math.hypot(tx-m.x,ty-m.y)/7));
  bs.tele.push({x:tx,y:ty,r,t:0,max:0,dmg:0,col:ZCOL[kind],life:ft,sx:m.x,sy:m.y,kind,cb:()=>bossZone(kind,tx,ty,r,life)});}
function bossZoneFx(P,ox,oy){
  let ice=false,oil=false,acid=false;
  for(const z of bs.zones){if(Math.hypot(P.x-z.x,P.y-z.y)<z.r){if(z.kind==='ice')ice=true;else if(z.kind==='oil')oil=true;else acid=true;}}
  const dx=P.x-ox,dy=P.y-oy;
  if(ice){P.x=ox-dx*.55;P.y=oy-dy*.55;}
  if(oil){if(Math.hypot(dx,dy)>.3)P.oil=Math.abs(dx)>Math.abs(dy)?{x:Math.sign(dx),y:0}:{x:0,y:Math.sign(dy)};
    if(P.oil){P.x=ox+P.oil.x*4.6;P.y=oy+P.oil.y*4.6;}}else P.oil=null;
  if(acid){P.acidT=(P.acidT||0)+1;if(P.acidT%16===0){hurt(P,4);spark(P.x,P.y,4,['#7dff50'],2);}}
  if(ice||oil||acid)resolve(P);
  bs.status=ice?'FROZEN: slowed and reversed':oil?'SLIPPING':acid?'ACID':'';
}
function runPat(o,fns,list,restT){
  if(o.pn){o.pt++;if(fns[o.pn](o,o.pt)){o.pn=null;o.rest=restT;}}
  else if(--o.rest<=0){o.pn=list[o.pi++%list.length];o.pt=0;bs.pname=o.pn;}
}
function bossLob(m,tx,ty,dmg,rad){tx=clamp(tx,80,bs.ww-80);ty=clamp(ty,80,bs.wh-80);const ft=Math.max(50,Math.round(Math.hypot(tx-m.x,ty-m.y)/6));
  spawn({type:'lob',sx:m.x,sy:m.y,tx,ty,x:m.x,y:m.y,z:0,ft,dmg,blast:rad,team:1,hp:5,maxhp:5,hit:0});bs.tele.push({x:tx,y:ty,r:rad,t:0,max:0,dmg:0,col:'255,170,60',life:ft});}
const TOWER_PATS={
  gapRing(o,t){if(t===1||t===45){const n=22,gap=Math.atan2(player.y-o.y,player.x-o.x)+(t===1?0:.5);for(let k=0;k<n;k++){const an=gap+(k+.5)*TAU/n;if(Math.abs(Math.atan2(Math.sin(an-gap),Math.cos(an-gap)))<.42)continue;bossBolt(o.x,o.y,an,3.3,6,'#bfefff',9);}tone(260,.08,'sawtooth',.04);}return t>70;},
  spiral(o,t){if(t%5===0){const arms=bs.enraged?3:2;for(let k=0;k<arms;k++)bossBolt(o.x,o.y,t*.14+k*TAU/arms,3.6,5,'#ff9a3a',9);}return t>150;},
  fan(o,t){if(t===1||t===26||t===51){const a=Math.atan2(player.y-o.y,player.x-o.x);for(let k=-2;k<=2;k++)bossBolt(o.x,o.y,a+k*.2,5.2,7,'#ff9a3a',12);tone(340,.06,'square',.04);}return t>70;},
  meteors(o,t){if(t===1){const a=Math.atan2(player.y-o.y,player.x-o.x),d=Math.hypot(player.x-o.x,player.y-o.y);for(let k=0;k<5;k++){const dd=d*(.4+k*.2),x=o.x+Math.cos(a)*dd,y=o.y+Math.sin(a)*dd;bs.acts.push({t:k*12,fn:()=>bossTele(clamp(x,80,bs.ww-80),clamp(y,80,bs.wh-80),64,55,20)});}}return t>110;},
  acid(o,t){if(t===1)o.a0=rand()*TAU;if(t>=30&&t%10===0&&t<=60){const k=(t-30)/10,an=o.a0+k*TAU/4;bossToss(o,player.x+Math.cos(an)*115,player.y+Math.sin(an)*115,'acid',72,560);tone(160,.1,'sine',.05);}return t>100;},
  cross(o,t){if(t%4===0)for(let k=0;k<4;k++)bossBolt(o.x,o.y,t*.045+k*Math.PI/2,3.8,5,'#bfefff',9);return t>140;}
};
function bossUpdTower(){
  const P=player,core=bs.core;
  for(const t of bs.towers){if(t.alive)t.aim=turn(t.aim,Math.atan2(P.y-t.y,P.x-t.x),.08);}
  /* towers fire one at a time, clockwise, in 3-shot bursts */
  if(--bs.tq<=0){bs.tq=46;const live=bs.towers.filter(t=>t.alive);
    if(live.length){const t=live[bs.ti++%live.length];if(Math.hypot(P.x-t.x,P.y-t.y)<820)for(let k=0;k<3;k++)bs.acts.push({t:k*9,fn:()=>{if(t.alive){bossBolt(t.x+Math.cos(t.aim)*36,t.y+Math.sin(t.aim)*36,t.aim,4.8,8,'#7fe9ff',12);tone(300,.05,'square',.03);}}});}}
  if(!core.alive)return;
  core.ang+=bs.enraged?.012:.0055;const R=bs.enraged?250:150;
  core.x=bs.ww/2+Math.cos(core.ang)*R;core.y=bs.wh/2-40+Math.sin(core.ang)*R*.7;if(core.flash>0)core.flash--;
  runPat(core,TOWER_PATS,bs.enraged?['acid','spiral','fan','meteors','gapRing','cross']:['acid','gapRing','spiral'],bs.enraged?40:70);
}
function bossUpdFists(){
  const P=player,hs=bs.hands,alive=hs.filter(h=>h.alive);
  for(const h of hs){if(!h.alive)continue;if(h.flash>0)h.flash--;
    if(h.st==='hover'){h.z=18+Math.sin(frame/18+h.side)*5;const tx=P.x+h.side*180,ty=P.y-130;h.x+=(clamp(tx,80,bs.ww-80)-h.x)*.035;h.y+=(clamp(ty,80,bs.wh-80)-h.y)*.035;}
    else if(h.st==='tele'){h.stT++;h.z=18+h.stT*.7;if(h.stT<40){h.tx=P.x;h.ty=P.y;}h.x+=(h.tx-h.x)*.12;h.y+=(h.ty-h.y)*.12;
      if(h.stT>=70){h.x=h.tx;h.y=h.ty;h.z=0;h.st='stun';h.stT=0;blast(h.x,h.y,88,26,1,0);bossZone('ice',h.x,h.y,95,720);bs.shake=16;rings.push({x:h.x,y:h.y,t:0,max:22,r:120,a:.9});}}
    else if(h.st==='sweepT'){h.stT++;h.z=24;h.x+=((h.side<0?70:bs.ww-70)-h.x)*.1;h.y+=(h.sy-h.y)*.2;if(h.stT>=62){h.st='sweep';h.stT=0;h.hit=false;}}
    else if(h.st==='sweep'){h.z=6;if(frame%5===0)bossZone('ice',h.x,h.y,46,420);h.x+=(h.side<0?1:-1)*15;if(!h.hit&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+16){h.hit=true;hurt(P,20);bs.shake=10;}
      if(h.x>bs.ww-70||h.x<70){h.x=clamp(h.x,70,bs.ww-70);h.z=0;h.st='stun';h.stT=-40;bs.shake=14;}}
    else if(h.st==='clapT'){h.stT++;h.z=26;h.x+=(bs.clx-h.side*260-h.x)*.12;h.y+=(bs.cly-h.y)*.12;if(h.stT>=60){h.st='clap';h.stT=0;h.hit=false;}}
    else if(h.st==='clap'){h.z=6;h.x+=-h.side*17;if(!h.hit&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+16){h.hit=true;hurt(P,20);bs.shake=10;}
      if(h.side*(h.x-bs.clx)<=h.r*.5){h.x=bs.clx-h.side*h.r*.5;h.z=0;h.st='stun';h.stT=0;if(h.side<0){blast(bs.clx,bs.cly,96,22,1,0);bossZone('ice',bs.clx,bs.cly,135,720);rings.push({x:bs.clx,y:bs.cly,t:0,max:24,r:140,a:.9});}bs.shake=18;}}
    else if(h.st==='stun'){h.stT++;if(h.stT>=170){h.st='rise';h.stT=0;}}
    else if(h.st==='rise'){h.stT++;h.z=Math.min(18,h.z+.7);if(h.stT>=26){h.st='hover';h.stT=0;}}
  }
  if(--bs.nextAtk<=0){
    if(!alive.every(h=>h.st==='hover')){bs.nextAtk=20;return;}
    const two=alive.length>1,list=two?['double','sweep','clap','double','sweep2']:['slam','sweep','slam','sweep'],pat=list[bs.fi++%list.length];bs.pname=pat;
    const slam=h=>{h.st='tele';h.stT=0;h.tx=P.x;h.ty=P.y;},swp=(h,y)=>{h.st='sweepT';h.stT=0;h.sy=clamp(y,100,bs.wh-100);};
    if(pat==='slam'||pat==='double'){const [h0,h1]=alive;slam(h0);if(h1)bs.acts.push({t:38,fn:()=>{if(h1.alive&&h1.st==='hover')slam(h1);}});}
    else if(pat==='sweep'){swp(alive[rand()*alive.length|0],P.y);}
    else if(pat==='sweep2'){const [h0,h1]=alive;swp(h0,P.y-110);bs.acts.push({t:44,fn:()=>{if(h1.alive&&h1.st==='hover')swp(h1,P.y+110);}});}
    else if(pat==='clap'){bs.clx=clamp(P.x,320,bs.ww-320);bs.cly=clamp(P.y,100,bs.wh-100);for(const h of alive){h.st='clapT';h.stT=0;}bs.tele.push({x:bs.clx,y:bs.cly,r:96,t:0,max:0,dmg:0,col:'255,230,90',life:78});}
    bs.nextAtk=alive.length>1?190:110;
  }
}
const COL_PATS={
  oil(m,t){if(t===1)m.a0=rand()*TAU;if(t>=10&&t%8===2&&t<=50){const k=(t-10)/8,an=m.a0+k*TAU/5;bossToss(m,player.x+Math.cos(an)*105,player.y+Math.sin(an)*105,'oil',74,700);tone(150,.1,'sine',.05);}return t>75;},
  volley(m,t){if(t===1||t===21||t===41){for(let k=-2;k<=2;k++)bossBolt(m.x+Math.cos(m.tor)*56,m.y+Math.sin(m.tor)*56,m.tor+k*.12,6,6,'#ff9a3a',12);tone(200,.06,'square',.04);}return t>70;},
  spiral(m,t){if(t%4===0)for(let k=0;k<2;k++)bossBolt(m.x,m.y,t*.18+k*Math.PI,4,5,'#ffcf6a',9);return t>120;},
  carpet(m,t){if(t===1)m.ca=Math.atan2(player.y-m.y,player.x-m.x);if(t%8===1&&t<50){const k=(t-1)/8,d=170+k*105;bossLob(m,m.x+Math.cos(m.ca)*d,m.y+Math.sin(m.ca)*d,24,60);}return t>90;},
  missiles(m,t){if(t===1)for(let k=0;k<4;k++){const sa=m.tor+(k-1.5)*.6;spawn({type:'seeker',x:m.x+Math.cos(sa)*50,y:m.y+Math.sin(sa)*50,a:sa,sx:m.x,sy:m.y,spd:3.6,dmg:14,blast:38,team:1,life:300,z:0,hp:5,maxhp:5,hit:0});}return t>40;},
  stomp(m,t){if(t===1)bs.tele.push({x:m.x,y:m.y,r:125,t:0,max:40,dmg:0,col:'255,70,50',cb:()=>{blast(m.x,m.y,125,22,1,0);rings.push({x:m.x,y:m.y,t:0,max:24,r:150,a:.9});bs.shake=14;}});return t>50;},
  charge(m,t){const P=player;
    if(t===1){m.ca=Math.atan2(P.y-m.y,P.x-m.x);m.hit=false;}
    if(t<50){m.tor=turn(m.tor,m.ca,.2);bs.line={x1:m.x,y1:m.y,x2:m.x+Math.cos(m.ca)*620,y2:m.y+Math.sin(m.ca)*620,p:t/50};}
    else if(t<92){bs.line=null;m.x+=Math.cos(m.ca)*9;m.y+=Math.sin(m.ca)*9;resolve(m);if(t%5===0)bossZone('oil',m.x,m.y,44,420);m.legA=m.ca;m.phase+=.4;
      if(!m.hit&&Math.hypot(P.x-m.x,P.y-m.y)<m.r+P.r+6){m.hit=true;hurt(P,20);bs.shake=12;}}
    if(t>=98){bs.line=null;m.vent=110;bs.msg='Vents open: double damage';bs.msgT=70;return true;}return false;}
};
const COL_LISTS={1:['volley','oil','spiral','volley'],2:['volley','oil','charge','carpet','spiral'],3:['oil','missiles','stomp','charge','spiral','carpet','volley']};
function bossUpdColossus(){
  const m=bs.col,P=player;if(!m.alive)return;if(m.flash>0)m.flash--;
  const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),f=m.hp/m.maxhp,ph=f>.66?1:f>.33?2:3,sp=ph===3?1.35:.95;
  if(m.vent>0){m.vent--;if(frame%4===0)spark(m.x-Math.cos(m.tor)*40,m.y-Math.sin(m.tor)*40,2,['#ffb347','#fff'],2);}
  if(m.pn!=='charge'){
    m.tor=turn(m.tor,a,.035);
    let v=sp*.5,ma=a+m.side*Math.PI/2;if(d>400){v=sp;ma=a;}else if(d<260){v=sp*.7;ma=a+Math.PI;}else if(rand()<.004)m.side=-m.side;
    const ox=m.x,oy=m.y;m.x+=Math.cos(ma)*v;m.y+=Math.sin(ma)*v;resolve(m);m.legA=turn(m.legA,ma,.1);m.phase+=Math.hypot(m.x-ox,m.y-oy)*.045;
  }
  if(ph!==m.ph){if(m.ph){bs.msg=ph===2?'Phase 2: mortars and charge':'Phase 3: missiles and stomp';bs.msgT=110;bs.shake=12;}m.ph=ph;}
  runPat(m,COL_PATS,COL_LISTS[ph],ph===3?34:50);
}
function bossTeleStep(){
  for(const q of bs.tele){q.t++;
    if(q.life){if(q.t>=q.life){q.done=true;if(q.cb)q.cb();}}
    else if(q.t>=q.max){q.done=true;if(q.cb)q.cb();else blast(q.x,q.y,q.r,q.dmg,1,0);}}
  bs.tele=bs.tele.filter(q=>!q.done);
}
/* ---------- tick ---------- */
function bossTick(){
  if(!bs)return;bs.t++;if(bs.shake>0)bs.shake*=.9;if(bs.msgT>0)bs.msgT--;
  const P=player;
  if(bs.phase==='intro'){fxUpdate();if(bs.t>=110){bs.phase='fight';bs.t=0;}bossCam();return;}
  if(bs.phase==='fight'||bs.phase==='won'||bs.phase==='lost'){
    if(bs.phase==='fight'&&P.alive){
      const sx=mx,sy=my;if(!touchOn){mx=sx+bs.cx;my=sy+bs.cy;}
      ammo[0]=WEAPONS[slotW[0]].ammo;
      for(let k=1;k<3;k++){if(ammo[k]<=0){bs.rl[k]--;if(bs.rl[k]<=0)ammo[k]=WEAPONS[slotW[k]].ammo;}else bs.rl[k]=k===1?BRL1:BRL2;}
      const ox=P.x,oy=P.y;playerUpdate();if(!touchOn){mx=sx;my=sy;}bossZoneFx(P,ox,oy);
      if(bs.B.heads)genUpdate();else if(bs.B.id==='tower')bossUpdTower();else if(bs.B.id==='fists')bossUpdFists();else bossUpdColossus();
      for(const e of bs.ents)if(e.alive&&e.solid){const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),mm=P.r+e.r;if(d<mm&&d>.01){P.x=e.x+dx/d*mm;P.y=e.y+dy/d*mm;resolve(P);}}
      if(bs.B.id==='colossus'){const m=bs.col;if(m.alive){const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy),mm=P.r+m.r;if(d<mm&&d>.01){P.x=m.x+dx/d*mm;P.y=m.y+dy/d*mm;resolve(P);}}}
      for(const z of bs.zones)z.t++;bs.zones=bs.zones.filter(z=>z.t<z.life);
      for(const q of bs.acts)if(--q.t<=0){q.fn();q.done=1;}bs.acts=bs.acts.filter(q=>!q.done);
      bossTeleStep();
      if(!P.alive){bs.phase='lost';bs.t=0;}
    }
    for(const m of mechs){if(m.hurt>0)m.hurt--;for(const k in m.fl)if(m.fl[k]>0)m.fl[k]--;}
    for(const b of projs)if(!b.dead)stepProj(b);projs=projs.filter(b=>!b.dead);
    for(const m of mines){m.age++;if(m.fuse>0){m.fuse--;continue;}if(m.fuse<0&&m.age>=m.arm)for(const q of mechs)if(q.alive&&q.team!==m.team&&Math.hypot(q.x-m.x,q.y-m.y)<q.r+8){m.fuse=0;break;}}
    for(const m of mines.filter(m=>m.fuse===0)){mines.splice(mines.indexOf(m),1);blast(m.x,m.y,m.r,m.dmg,m.team,m.terr);}
    if(bs.phase==='won'){bs.won++;if(bs.won%12===0&&bs.won<80){const e=bs.ents[rand()*bs.ents.length|0];fxBoom(e.x+(rand()-.5)*80,e.y+(rand()-.5)*80,40);}}
    fxUpdate();bossCam();
  }
}
function bossCam(){const P=player,B=bs.B;bs.cx+=(clamp(P.x-W/2,0,B.ww-W)-bs.cx)*.12;bs.cy+=(clamp(P.y-H/2,0,B.wh-H)-bs.cy)*.12;}
function bossEndClick(){
  if(!bs)return;
  if(bs.phase==='lost'&&bs.t>40)bossStart(bs.i);
  else if(bs.phase==='won'&&bs.won>110){bossBack();}
}
function bossBack(){worldW=W;worldH=H;worldC=COLS;worldR=ROWS;grid=[];bhp=[];mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];bs=null;player=null;setState('bosssel');}
function bossSelClick(){
  for(let i=0;i<BOSSES.length;i++)if(inRect(mx,my,BTILE(i))){if(bsSel===i&&bsDbl>0){bossStart(i);return;}bsSel=i;bsDbl=30;tone(520,.05,'triangle',.04);return;}
  if(inRect(mx,my,BFIGHT)){bossStart(bsSel);return;}
  for(let i=0;i<9;i++)if(inRect(mx,my,BWEAP(i))){bsel[i/3|0]=i;tone(520,.05,'triangle',.04);return;}
}
let bsDbl=0;
function drawBossBtn(){
  const r=BOSSB,hh=inRect(mx,my,r);
  ctx.fillStyle=hh?'#ffd45a':'rgba(255,244,214,.12)';rr(ctx,r.x,r.y,r.w,r.h,12);ctx.fill();ctx.strokeStyle=hh?'#fff4d6':'rgba(255,212,90,.55)';ctx.lineWidth=2;ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 17px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=hh?'#1a1405':'#fff4d6';ctx.fillText('BOSS',r.x+r.w/2,r.y+r.h/2-18);ctx.fillText('BATTLE',r.x+r.w/2,r.y+r.h/2+2);
  ctx.font='800 11px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=hh?'#3a2c0a':'#ff9a5a';ctx.fillText('BETA',r.x+r.w/2,r.y+r.h/2+26);
}
function drawBossSel(){
  if(bsDbl>0)bsDbl--;
  ctx.fillStyle='#14100a';ctx.fillRect(0,0,W,H);
  outlined('BOSS BATTLE',W/2,40,40,'#fff4d6');outlined('beta  -  separate fights, main gun infinite  -  '+BOSSES.length+' bosses',W/2,70,14,'#ff9a5a');
  for(let i=0;i<BOSSES.length;i++){const B=BOSSES[i],r=BTILE(i),on=i===bsSel,hh=inRect(mx,my,r);
    ctx.fillStyle=on?'#ffd45a':hh?'rgba(255,244,214,.22)':'rgba(255,244,214,.1)';rr(ctx,r.x,r.y,r.w,r.h,10);ctx.fill();ctx.strokeStyle=on?'#fff4d6':'rgba(255,212,90,.4)';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle=B.col;ctx.beginPath();ctx.arc(r.x+22,r.y+r.h/2,12,0,TAU);ctx.fill();ctx.strokeStyle='#1c1208';ctx.lineWidth=3;ctx.stroke();
    ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='800 13px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=on?'#1a1405':'#fff4d6';ctx.fillText((i+1)+'. '+B.name,r.x+42,r.y+r.h/2-(bossBeaten[B.id]?5:0));
    if(bossBeaten[B.id]){ctx.font='800 10px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=on?'#1b6b2a':'#7be08a';ctx.fillText('DEFEATED',r.x+42,r.y+r.h/2+10);}}
  const B=BOSSES[bsSel];
  ctx.fillStyle='rgba(255,244,214,.08)';rr(ctx,34,324,892,164,12);ctx.fill();ctx.strokeStyle='rgba(255,212,90,.35)';ctx.lineWidth=2;ctx.stroke();
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='900 24px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=B.col;ctx.fillText(B.name,52,346);
  ctx.font='800 14px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle='#ff9a5a';ctx.fillText('1. Inspired by: '+B.inspired,52,372);
  let yy=398;for(const [h,t] of [['2. Timing',B.timing],['3. Attacks',B.attacks],['4. Weak spot',B.weak]]){ctx.font='800 13px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='left';ctx.fillStyle='#ffd45a';ctx.fillText(h+':',52,yy);yy=wrapText(t,150,yy,590,16,'#e8dcc0')+22;}
  const hh=inRect(mx,my,BFIGHT);ctx.fillStyle=hh?'#fff4d6':'#ffd45a';rr(ctx,BFIGHT.x,BFIGHT.y,BFIGHT.w,BFIGHT.h,12);ctx.fill();ctx.textAlign='center';ctx.font='900 24px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle='#1a1405';ctx.fillText('FIGHT',BFIGHT.x+BFIGHT.w/2,BFIGHT.y+BFIGHT.h/2-6);ctx.font='700 11px "Trebuchet MS",system-ui,sans-serif';ctx.fillText('or press Enter',BFIGHT.x+BFIGHT.w/2,BFIGHT.y+BFIGHT.h/2+16);
  outlined('Pick your guns (slot 1, 2, 3)',W/2,484,15,'#ffd45a');
  for(let i=0;i<9;i++){const r=BWEAP(i),on=bsel[i/3|0]===i,hh=inRect(mx,my,r);
    ctx.fillStyle=on?'#ffd45a':hh?'rgba(255,244,214,.22)':'rgba(255,244,214,.1)';rr(ctx,r.x,r.y,r.w,r.h,8);ctx.fill();ctx.strokeStyle=on?'#fff4d6':'rgba(255,212,90,.4)';ctx.lineWidth=2;ctx.stroke();
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 16px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=on?'#1a1405':'#fff4d6';ctx.fillText(WEAPONS[i].name,r.x+r.w/2,r.y+r.h/2);}
  outlined('Click a boss, then FIGHT (or double-click)  -  Esc: back to the menu',W/2,H-14,13,'#d8c7a0');
}
function bossDrawEnt(m){
  const flash=m.hurt>0||m.flash>0;
  if(m.kind==='gen'){genDraw(m);return;}
  if(m.kind==='tower'){
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(m.x+4,m.y+6,m.r,m.r*.8,0,0,TAU);ctx.fill();
    ctx.fillStyle=flash?'#fff':'#59636f';ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,TAU);ctx.fill();ctx.strokeStyle='#1c2025';ctx.lineWidth=4;ctx.stroke();
    ctx.fillStyle='#3a4350';ctx.beginPath();ctx.arc(m.x,m.y,m.r*.62,0,TAU);ctx.fill();
    ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.aim);ctx.fillStyle='#262c34';rr(ctx,0,-7,m.r+8,14,4);ctx.fill();ctx.fillStyle='#7fe9ff';ctx.fillRect(m.r+4,-5,5,10);ctx.restore();
    ctx.fillStyle='#7fe9ff';ctx.globalAlpha=.5+.4*Math.sin(frame/10);ctx.beginPath();ctx.arc(m.x,m.y,7,0,TAU);ctx.fill();ctx.globalAlpha=1;
    bossBar(m.x-30,m.y-m.r-14,60,6,m.hp/m.maxhp,'#7fe9ff');
  }else if(m.kind==='core'){
    const sh=bs.towers.some(t=>t.alive);
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(m.x+6,m.y+10,m.r,m.r*.8,0,0,TAU);ctx.fill();
    for(let k=0;k<6;k++){const a=frame/50+k*TAU/6;ctx.fillStyle='#3a4350';ctx.beginPath();ctx.arc(m.x+Math.cos(a)*(m.r+8),m.y+Math.sin(a)*(m.r+8),12,0,TAU);ctx.fill();}
    ctx.fillStyle=flash?'#fff':'#4a5663';ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,TAU);ctx.fill();ctx.strokeStyle='#1c2025';ctx.lineWidth=5;ctx.stroke();
    ctx.fillStyle=bs.enraged?'#ff5a3a':'#7fe9ff';ctx.beginPath();ctx.arc(m.x,m.y,m.r*.5*(1+.08*Math.sin(frame/6)),0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(m.x,m.y,m.r*.2,0,TAU);ctx.fill();
    if(m.pn==='acid'&&m.pt<30&&(m.pt>>2)%2===0){ctx.strokeStyle='#d8ff60';ctx.lineWidth=6;ctx.beginPath();ctx.arc(m.x,m.y,m.r+10,0,TAU);ctx.stroke();}
    if(sh){ctx.strokeStyle='rgba(127,233,255,'+(.5+.3*Math.sin(frame/8))+')';ctx.fillStyle='rgba(127,233,255,.12)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(m.x,m.y,m.r+22,0,TAU);ctx.fill();ctx.stroke();}
  }else if(m.kind==='hand'){
    const ex=m.st==='stun',z=m.z||0;
    ctx.fillStyle='rgba(0,0,0,'+(.35-z*.006)+')';ctx.beginPath();ctx.ellipse(m.x+6,m.y+8,m.r*(1-z*.005),m.r*.8*(1-z*.005),0,0,TAU);ctx.fill();
    ctx.save();ctx.translate(m.x,m.y-z);const fa=m.side<0?-.35:.35;ctx.rotate(m.st==='sweep'?(m.side<0?0:Math.PI)+Math.PI/2:0);
    ctx.fillStyle=flash?'#fff':'#e8c9a0';ctx.strokeStyle='#4a3420';ctx.lineWidth=4;
    for(let k=0;k<4;k++){const a=-Math.PI/2+(k-1.5)*.38+fa*.2;ctx.save();ctx.rotate(a);rr(ctx,-9,-m.r-30,18,44,9);ctx.fill();ctx.stroke();ctx.restore();}
    ctx.save();ctx.rotate(m.side*1.1);rr(ctx,-8,-m.r-6,16,34,8);ctx.fill();ctx.stroke();ctx.restore();
    ctx.beginPath();ctx.arc(0,0,m.r,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,24,ex?20:11,0,0,TAU);ctx.fill();ctx.stroke();
    const pa=Math.atan2(player.y-m.y,player.x-m.x);ctx.fillStyle=ex?'#e02a1a':'#3a3a3a';ctx.beginPath();ctx.arc(Math.cos(pa)*7,Math.sin(pa)*(ex?7:3),ex?9:5,0,TAU);ctx.fill();
    if(!ex){ctx.fillStyle='#c9a77c';ctx.fillRect(-26,-14,52,14);ctx.strokeRect(-26,-14,52,14);}
    ctx.restore();bossBar(m.x-34,m.y-z-m.r-44,68,7,m.hp/m.maxhp,ex?'#ff5a3a':'#ffb347');
  }else if(m.kind==='colossus'){
    ctx.save();ctx.translate(m.x,m.y);ctx.scale(3.4,3.4);ctx.translate(-m.x,-m.y);drawMech(m);ctx.restore();
    if(m.vent>0){ctx.fillStyle='rgba(255,150,40,'+(.25+.2*Math.sin(frame/3))+')';ctx.beginPath();ctx.arc(m.x,m.y,m.r+6,0,TAU);ctx.fill();}
    if(m.flash>0){ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,TAU);ctx.fill();}
  }
}
function bossBar(x,y,w,h,f,col){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle=col;ctx.fillRect(x,y,w*clamp(f,0,1),h);}
function drawBoss(){
  const B=bs.B,sh=bs.shake>.5?bs.shake:0;
  ctx.fillStyle='#0b0f14';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(-bs.cx+(rand()-.5)*sh,-bs.cy+(rand()-.5)*sh);
  const c0=Math.max(0,Math.floor(bs.cx/T)),c1=Math.min(worldC-1,Math.floor((bs.cx+W)/T)),r0=Math.max(0,Math.floor(bs.cy/T)),r1=Math.min(worldR-1,Math.floor((bs.cy+H)/T));
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    ctx.fillStyle=B.floor[(c+r)&1];ctx.fillRect(c*T,r*T,T,T);
    if(((c*7+r*13)%11)===0){ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(c*T+8,r*T+10,10,5);}}
  ctx.strokeStyle='#e0b040';ctx.lineWidth=6;ctx.strokeRect(T-3,T-3,worldW-2*T+6,worldH-2*T+6);
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,worldW,T-3);ctx.fillRect(0,worldH-T+3,worldW,T);ctx.fillRect(0,0,T-3,worldH);ctx.fillRect(worldW-T+3,0,T,worldH);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(grid[r]&&grid[r][c]===3){
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(c*T+4,r*T+6,T,T);ctx.fillStyle='#6e7783';ctx.fillRect(c*T,r*T-6,T,T);ctx.fillStyle='#8a94a1';ctx.fillRect(c*T+2,r*T-4,T-4,T-8);ctx.fillStyle='#4a525c';ctx.fillRect(c*T,r*T+T-8,T,2);}
  for(const q of bs.tele){const p=q.life?q.t/q.life:q.t/q.max;ctx.fillStyle='rgba('+q.col+','+(.12+.2*p)+')';ctx.strokeStyle='rgba('+q.col+',.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,TAU);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(q.x,q.y,q.r*p,0,TAU);ctx.stroke();}
  if(B.id==='fists')for(const h of bs.hands)if(h.alive&&h.st==='sweepT'){const p=h.stT/62;ctx.fillStyle='rgba(255,70,50,'+(.12+.25*p)+')';ctx.fillRect(T,h.sy-42,worldW-2*T,84);}
  for(const z of bs.zones){const fade=Math.min(1,(z.life-z.t)/60),c=ZCOL[z.kind];
    ctx.fillStyle='rgba('+c+','+(z.kind==='oil'?.75:.4)*fade+')';ctx.strokeStyle='rgba('+c+','+.9*fade+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.fill();ctx.stroke();
    if(z.kind==='acid'){ctx.fillStyle='rgba(220,255,160,'+.6*fade+')';for(let k=0;k<4;k++){const a=k*1.7+z.t/25;ctx.beginPath();ctx.arc(z.x+Math.cos(a)*z.r*.5,z.y+Math.sin(a*1.3)*z.r*.5,3+((z.t/6+k*3)%6),0,TAU);ctx.fill();}}
    else if(z.kind==='ice'){ctx.strokeStyle='rgba(255,255,255,'+.8*fade+')';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<5;k++){const a=k*1.26+z.x;ctx.moveTo(z.x,z.y);ctx.lineTo(z.x+Math.cos(a)*z.r*.85,z.y+Math.sin(a)*z.r*.85);}ctx.stroke();}
    else{ctx.fillStyle='rgba(160,120,220,'+.35*fade+')';ctx.beginPath();ctx.ellipse(z.x-z.r*.25,z.y-z.r*.25,z.r*.35,z.r*.15,-.5,0,TAU);ctx.fill();}}
  for(const q of bs.tele)if(q.kind){const p=q.t/q.life,bx=q.sx+(q.x-q.sx)*p,by=q.sy+(q.y-q.sy)*p-Math.sin(p*Math.PI)*90;ctx.fillStyle='rgb('+q.col+')';ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,11,0,TAU);ctx.fill();ctx.stroke();}
  if(bs.line){const L=bs.line;ctx.strokeStyle='rgba(255,70,50,'+(.25+.5*L.p)+')';ctx.lineWidth=18;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(L.x1,L.y1);ctx.lineTo(L.x2,L.y2);ctx.stroke();}
  for(const m of mines)drawMine(m);
  for(const g of ghosts)drawMech(g,.38*g.life/g.max);
  const draws=[];if(player&&player.alive)draws.push([player.y,()=>drawMech(player)]);
  for(const e of bs.ents)if(e.alive)draws.push([e.y,()=>bossDrawEnt(e)]);
  draws.sort((a,b)=>a[0]-b[0]);for(const d of draws)d[1]();
  if(player&&player.dash){const d=player.dash;ctx.lineCap='round';for(let i=0;i<6;i++){const off=(rand()-.5)*34,len=26+rand()*40,sx=player.x-d.dy*off-d.dx*(10+rand()*10),sy=player.y+d.dx*off-d.dy*(10+rand()*10);ctx.strokeStyle='rgba(255,255,255,'+(.25+rand()*.4)+')';ctx.lineWidth=1.5+rand()*1.5;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-d.dx*len,sy-d.dy*len);ctx.stroke();}}
  for(const z of zaps){const p=z.t/z.max;ctx.lineJoin='round';ctx.lineCap='round';for(const [w,c] of [[7,'rgba(127,233,255,'+(.35*(1-p))+')'],[2.5,'rgba(255,255,255,'+(.95*(1-p))+')']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();z.pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();}}
  for(const r of rings){const p=r.t/r.max;ctx.strokeStyle='rgba(255,255,255,'+(r.a*(1-p))+')';ctx.lineWidth=3*(1-p)+1;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r*(.4+p),r.r*(.4+p)*.7,0,0,TAU);ctx.stroke();}
  for(const b of projs)drawProj(b);
  for(const e of expl){const p=e.t/e.max,r=e.r*(.35+.75*p),g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,r);g.addColorStop(0,'rgba(255,240,170,'+(1-p)+')');g.addColorStop(.5,'rgba(255,140,40,'+(.85*(1-p))+')');g.addColorStop(1,'rgba(120,40,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,r,0,TAU);ctx.fill();}
  for(const p of parts){ctx.globalAlpha=Math.min(1,p.l/12);ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y-2,4,4);}ctx.globalAlpha=1;
  ctx.restore();
  bossHUD();
}
const BRL1=150,BRL2=300; /* boss mode: right-click weapon reloads 2.5 s after it runs dry, Shift weapon 5 s; main gun is infinite */
function bossHUD(){
  const P=player;
  bossBar(16,16,200,14,P.hp/P.maxhp,P.hp<30?'#ff5a3a':'#5fd16a');outlined('HP',34,23,12,'#fff4d6');
  for(let k=0;k<3;k++){const dry=k>0&&ammo[k]<=0;outlined((k+1)+': '+WEAPONS[slotW[k]].name+'  '+(k===0?'\u221e':dry?'reload '+(bs.rl[k]/60).toFixed(1)+'s':Math.ceil(ammo[k])),16+k*170,46,12,dry?'#ff9a5a':'#d8c7a0','left');}
  outlined(dashCd>0?'dash ...':'dash ready',16,64,12,dashCd>0?'#9a8a6a':'#9be3ff','left');
  const B=bs.B;let f=0,label=B.name;
  if(B.id==='tower'){f=bs.core.hp/bs.core.maxhp;label=B.name+(bs.towers.some(t=>t.alive)?'  -  shielded, '+bs.towers.filter(t=>t.alive).length+' towers':'  -  exposed');}
  else if(B.id==='fists'){f=bs.hands.reduce((s,h)=>s+Math.max(0,h.hp),0)/bs.hands.reduce((s,h)=>s+h.maxhp,0);}
  else if(B.heads){const mm=bs.ents.filter(e=>e.main);f=mm.reduce((q,e)=>q+Math.max(0,e.hp),0)/mm.reduce((q,e)=>q+e.maxhp,0);}
  else f=bs.col.hp/bs.col.maxhp;
  bossBar(W/2-200,H-34,400,14,f,B.col);outlined(label,W/2,H-46,14,'#fff4d6');
  if(bs.status)outlined(bs.status,W/2,150,22,'#9be3ff');
  if(bs.pname&&bs.phase==='fight')outlined('Pattern: '+bs.pname,W/2,H-62,13,'#ff9a5a');
  if(bs.msgT>0&&bs.phase==='fight')outlined(bs.msg,W/2,110,26,'#ffd45a');
  if(bs.phase==='intro')banner(B.name,B.blurb?(B.blurb.length>70?B.blurb.slice(0,B.blurb.indexOf('.')+1):B.blurb):B.weak,'WASD move  -  mouse aim  -  click / Shift fire  -  Space dash');
  else if(bs.phase==='lost'&&bs.t>40)banner('Defeated','Click or press Enter to retry','Esc: boss select');
  else if(bs.phase==='won'&&bs.won>110)banner(B.name+' defeated','Click or press Enter to go back','');
}
