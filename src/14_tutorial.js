/* ---------- weapon tutorial: live, scripted clips that run in the real engine ---------- */
const TUTV=440,TUTY=340;
const TUTB={x:330,y:470,w:300,h:54},TUTBACK={x:60,y:574,w:150,h:44};
const TLIST=i=>({x:60,y:102+i*46,w:250,h:40}),TTAB=i=>({x:340+i*112,y:520,w:104,h:34});
let tu={w:-1,c:0,n:0,sc:null,a:null,b:null,chg:0,m1:null,auto:false};
function tutLevel(walls){
  grid=[];eSpots=[];
  for(let r=0;r<ROWS;r++){grid.push([]);for(let c=0;c<COLS;c++)grid[r].push((r===0||c===0||r===ROWS-1||c===COLS-1)?3:0);}
  for(const q of walls)grid[q[1]][q[0]]=1;
  bhp=grid.map(row=>row.map(v=>v===1?BLOCK_HP:0));assignHeights();renderStatic(0);
}
function tutMechs(ax,bx){
  mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];
  const a=makeMech(ax,TUTY,0,false),b=makeMech(bx,TUTY,1,true);
  a.brain=b.brain=BR.classic;a.tor=a.legA=0;b.tor=b.legA=Math.PI;
  a.hp=a.maxhp=b.hp=b.maxhp=100;
  mechs.push(a,b);player=makeMech(0,0,-1,false);player.alive=false;
  hasHuman=false;manual=false;tu.a=a;tu.b=b;tu.chg=0;tu.m1=null;
}
function tuMove(m,x,y){const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);if(d>.5){const s=Math.min(d,1.6);moveMech(m,dx/d*s,dy/d*s);m.moving=1;m.phase+=.16;}}
function tuFace(){const a=tu.a,b=tu.b;a.tor=turn(a.tor,Math.atan2(b.y-a.y,b.x-a.x),.25);b.tor=turn(b.tor,Math.atan2(a.y-b.y,a.x-b.x),.25);a.legA=a.tor;b.legA=b.tor;}
function tuStrafe(n,amp){tuMove(tu.a,tu.a.x,TUTY+Math.sin(n/38)*amp);tuMove(tu.b,tu.b.x,TUTY+Math.cos(n/60)*18);tuFace();}
function tuFire(m,wi,chg,ang){fireWeapon(m,WEAPONS[wi],chg||0,ang);}
/* shoot a missile or shell down: aim the bolt at where it will be when the bolt arrives */
function tuShootDown(from,wi,k){
  const sp=WEAPONS[wi].spd;let ang=from.tor;
  for(let pass=0;pass<2;pass++){
    const o=muz(from,WEAPONS[wi].mount);let t=Math.hypot(k.x-o[0],k.y-k.z-o[1])/sp,X=k.x,Y=k.y-k.z;
    for(let i=0;i<4;i++){
      if(k.type==='seeker'){X=k.x+Math.cos(k.a)*k.spd*t;Y=k.y-k.z+Math.sin(k.a)*k.spd*t;}
      else{const p=Math.min(1,(k.age+t)/k.ft);X=lerp(k.sx,k.tx,p);Y=lerp(k.sy,k.ty,p)-64*Math.sin(Math.PI*p);}
      t=Math.hypot(X-o[0],Y-o[1])/sp;
    }
    ang=Math.atan2(Y-o[1],X-o[0]);from.tor=ang;
  }
  tuFire(from,wi);const q=projs[projs.length-1];
  if(q&&q.type==='bolt'){q.vx=Math.cos(ang)*sp;q.vy=Math.sin(ang)*sp;}
}
function tuDash(m,dx,dy){
  m.dash={dx,dy,t:0,dur:DASH_DUR,vmax:DASH_DIST*2/(DASH_DUR+1)};m.legA=Math.atan2(dy,dx);
  rings.push({x:m.x,y:m.y,t:0,max:16,r:34,a:.7});spark(m.x,m.y,10,['rgba(235,235,235,.8)','rgba(190,200,210,.7)'],2.4);
}
const tcol=(c,r0,r1)=>{const o=[];for(let r=r0;r<=r1;r++)o.push([c,r]);return o;};
const tchg=n=>n<30?n*28.6/30:(n>=100&&n<130?(n-100)*28.6/30:0);
const TUTS=[
 [{len:230,cap:[[0,'Fires in 3-round bursts. 6 damage a hit']],init(){tutLevel([]);tutMechs(330,630);},step(n){tuStrafe(n,45);const m=(n-30)%45;if(n>=30&&(m===0||m===12||m===24))tuFire(tu.a,0);}}],
 [{len:250,cap:[[0,'Slow, heavy red bolts. 14 damage a hit']],init(){tutLevel([]);tutMechs(330,630);},step(n){tuStrafe(n,40);if(n>=30&&n%42===0)tuFire(tu.a,1);}}],
 [{len:230,cap:[[0,'Rapid 5-round bursts. 2 damage a hit']],init(){tutLevel([]);tutMechs(330,630);},step(n){tuStrafe(n,45);const m=(n-30)%20;if(n>=30&&n<190&&m<=12&&m%3===0)tuFire(tu.a,2);}}],
 [{len:240,cap:[[0,'A rocket from each shoulder, straight flight']],init(){tutLevel([]);tutMechs(330,630);},step(n){tuStrafe(n,30);if(n>=30&&n%48===30)tuFire(tu.a,3);}},
  {len:330,cap:[[0,'Blasts crack and break blocks'],[150,'...so rockets can open a path']],init(){tutLevel(tcol(12,7,9));tutMechs(330,640);tu.b.y=TUTY+19;},step(n){tu.a.tor=0;tu.b.tor=Math.PI;tu.a.legA=0;tu.b.legA=Math.PI;if(n>=20&&n%40===20)tuFire(tu.a,3);}}],
 [{len:170,cap:[[0,'Short range flames shred mechs up close']],init(){tutLevel([]);tutMechs(400,530);},step(n){tuFace();if(n>=20&&n<110&&n%3===0)tuFire(tu.a,4);}},
  {len:200,cap:[[0,'Melts through blocks in a second or two']],init(){tutLevel(tcol(11,7,9));tutMechs(380,560);},step(n){tuFace();if(n>=20&&n<140&&n%3===0)tuFire(tu.a,4);}}],
 [{len:340,cap:[[0,'Lobbed in an arc, left where it lands'],[70,'It blinks for 2 seconds...'],[170,'...sinks underground for 1 more...'],[232,'Armed: blows when an enemy steps on it']],init(){tutLevel([]);tutMechs(330,650);},
   step(n){tuFace();if(n===25)tuFire(tu.a,5,160);if(n>=150)tuMove(tu.b,500,TUTY);}}],
 [{len:280,cap:[[0,'Flies straight for 2 tiles, then locks on'],[70,'...and arcs over walls to its target']],init(){tutLevel(tcol(12,3,12));tutMechs(330,640);},step(n){tuFace();if(n===20||n===70)tuFire(tu.a,6);}},
  {len:300,cap:[[0,'Seekers lock on and chase'],[45,'But they can be shot down in mid-air'],[105,'Beam 2 hits, Autocannon 2, Chain Gun 3'],[165,'Ones that get through hit for 26']],init(){tutLevel([]);tutMechs(330,640);},
   step(n){tuFace();if(n===20){tuFire(tu.a,6);tu.m1=projs[projs.length-1];}if(n===150)tuFire(tu.a,6);const k=tu.m1;if(k&&!k.dead&&n>=40&&n%8===0){tuShootDown(tu.b,1,k);}}}],
 [{len:260,cap:[[0,'Hold to charge: longer hold, farther shot'],[45,'The shell arcs over walls'],[155,'Landing blast: 38 damage']],init(){tutLevel([...tcol(11,5,10),...tcol(12,5,10)]);tutMechs(330,640);},
   step(n){tuFace();tu.chg=tchg(n);if(n===30||n===130)tuFire(tu.a,7,28.6);}},
  {len:300,cap:[[0,'Rail Lance shells can be shot down'],[70,'Beam and Autocannon need 2 hits, Chain Gun 3'],[160,'A shell that lands hits for 38']],init(){tutLevel([]);tutMechs(330,640);},
   step(n){tuFace();tu.chg=tchg(n);if(n===30){tuFire(tu.a,7,28.6);tu.m1=projs[projs.length-1];}if(n===150)tuFire(tu.a,7,28.6);const k=tu.m1;if(k&&!k.dead&&n>=31&&n<110&&n%3===0){tuShootDown(tu.b,1,k);}}}],
 [{len:270,cap:[[0,'Hold to charge: more charge, more damage'],[45,'Phases through walls up to 3 tiles thick'],[85,'...and splinters into 3 shards beyond']],init(){tutLevel([...tcol(11,5,11),...tcol(12,5,11),...tcol(13,5,11)]);tutMechs(330,650);},
   step(n){tuFace();tu.chg=n<30?n*2:(n>=110&&n<140?(n-110)*2:0);if(n===30||n===140)tuFire(tu.a,8,SAFE);}},
  {len:230,cap:[[0,'Plasma and Rail Lance charge while held'],[40,'Past the white mark is the danger zone'],[114,'Hold too long and the arm blows off!']],init(){tutLevel([]);tutMechs(330,650);},
   step(n){tuFace();if(n>=20&&n<=20+OVER)tu.chg=n-20;if(n===21+OVER){tu.chg=0;blowArm(tu.a);}}}],
 [{len:290,cap:[[0,'Dash: a quick burst of speed to dodge fire'],[45,'Press Space (or tap the Dash button)'],[110,'Ready again after about 2.5 seconds'],[197,'Dodge the next volley']],init(){tutLevel([]);tutMechs(330,630);},
   step(n){const a=tu.a,b=tu.b;a.tor=turn(a.tor,Math.atan2(b.y-a.y,b.x-a.x),.25);if(!a.dash)a.legA=a.tor;
     if(n===20||n===170){b.legA=b.tor=Math.atan2(a.y-b.y,a.x-b.x);}
     if([20,26,32,170,176,182].includes(n)){b.tor=Math.atan2(a.y-b.y,a.x-b.x);tuFire(b,0);}
     if(n===45)tuDash(a,0,-1);if(n===197)tuDash(a,0,1);}}]
];
function tutPlay(w,c){tu.w=w;tu.c=c;tu.n=0;tu.sc=TUTS[w][c];tu.sc.init();}
function tutLoadoutW(){let hv=-1;for(let i=0;i<9;i++)if(inRect(mx,my,cellRect(i)))hv=i;return hv>=0?hv:hoverW>=0?hoverW:sel[0];}
function tutSync(){const w=tutLoadoutW();if(tu.w!==w||!tu.auto){tu.auto=true;tutPlay(w,0);}}
function tutTick(){
  if(tu.w<0||!tu.sc)return;
  const sc=tu.sc,keep=camp;camp=null;tutSim=true;
  try{sc.step(tu.n);for(const m of mechs)if(m.dash)dashStep(m);if(tu.a&&player){player.x=tu.a.x;player.y=tu.a.y;player.dash=tu.a.dash||null;}updateWorld();}finally{camp=keep;tutSim=false;}
  for(const m of mechs)if(m.alive&&m.hp<12)m.hp=12;
  if(++tu.n>=sc.len+40){tutPlay(tu.w,tu.auto?(tu.c+1)%TUTS[tu.w].length:tu.c);}
}
function tutEnter(w){tu.auto=false;tutPlay(w||0,0);setState('tutorial');tone(520,.05,'triangle',.04);}
function tutClick(){
  if(inRect(mx,my,TUTBACK)){setState('menu');return;}
  for(let i=0;i<10;i++)if(inRect(mx,my,TLIST(i))){if(tu.w!==i)tutPlay(i,0);tone(520,.05,'triangle',.04);return;}
  for(let i=0;i<TUTS[tu.w].length;i++)if(inRect(mx,my,TTAB(i))){tutPlay(tu.w,i);return;}
}
function tutKey(k){
  if(k==='escape'){setState('menu');return;}
  if(k==='arrowdown'||k==='s')tutPlay((tu.w+1)%10,0);
  else if(k==='arrowup'||k==='w')tutPlay((tu.w+9)%10,0);
  else if(k==='arrowleft'||k==='a'){if(tu.c>0)tutPlay(tu.w,tu.c-1);}
  else if(k==='arrowright'||k==='d'){if(tu.c<TUTS[tu.w].length-1)tutPlay(tu.w,tu.c+1);}
}
/* draw the live scene into a square on screen */
function tutDraw(x,y,s){
  const sc=tu.sc;if(!sc)return;
  ctx.save();rr(ctx,x,y,s,s,10);ctx.clip();
  ctx.translate(x,y);ctx.scale(s/TUTV,s/TUTV);ctx.translate(-(480-TUTV/2),-(TUTY-TUTV/2));
  drawWorld();
  if(tu.chg>0&&tu.a){const a=tu.a,bx=a.x-30,by=a.y-42,p=Math.min(1,tu.chg/OVER);
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(bx-2,by-2,64,11);
    ctx.fillStyle=tu.chg>SAFE?'#ff5a3c':'#7fe9ff';ctx.fillRect(bx,by,60*p,7);
    ctx.fillStyle='#fff';ctx.fillRect(bx+60*SAFE/OVER-1,by-4,2,15);}
  ctx.restore();
  ctx.strokeStyle='rgba(255,244,214,.55)';ctx.lineWidth=2;rr(ctx,x,y,s,s,10);ctx.stroke();
}
function drawTutorial(){
  ctx.drawImage(floorC,0,0,W,H);ctx.fillStyle='rgba(30,16,4,.84)';ctx.fillRect(0,0,W,H);
  outlined('Weapon tutorial',W/2,48,34,'#fff4d6');
  outlined('Click a weapon to watch what it does',W/2,82,15,'#d8c7a0');
  for(let i=0;i<10;i++){
    const r=TLIST(i),on=tu.w===i,hh=inRect(mx,my,r);
    ctx.fillStyle=on?'rgba(255,212,90,.18)':hh?'rgba(255,255,255,.1)':'rgba(255,255,255,.05)';rr(ctx,r.x,r.y,r.w,r.h,10);ctx.fill();
    ctx.strokeStyle=on?'#ffd45a':hh?'rgba(255,255,255,.5)':'rgba(255,255,255,.16)';ctx.lineWidth=on?3:1.5;ctx.stroke();
    ctx.save();ctx.translate(r.x+32,r.y+r.h/2);ctx.scale(.55,.55);if(i===9){ctx.strokeStyle='#e6e6e6';ctx.lineWidth=4;ctx.lineCap='round';for(const y of [-10,0,10]){ctx.beginPath();ctx.moveTo(-24+Math.abs(y),y);ctx.lineTo(8,y);ctx.stroke();}ctx.fillStyle='#ffd45a';ctx.beginPath();ctx.moveTo(8,-14);ctx.lineTo(26,0);ctx.lineTo(8,14);ctx.fill();}else icon(i,0,0);ctx.restore();
    outlined(i===9?'Dash':WEAPONS[i].name,r.x+64,r.y+r.h/2+1,16,on?'#fff4d6':'#e6d9b8','left');
  }
  tutDraw(340,110,360);
  const sc=tu.sc;let cap='';if(sc)for(const q of sc.cap)if(tu.n>=q[0])cap=q[1];
  outlined(cap,520,494,17,'#ffd45a');
  const nc=TUTS[tu.w].length;
  if(nc>1)for(let i=0;i<nc;i++){const r=TTAB(i),on=tu.c===i,hh=inRect(mx,my,r);
    ctx.fillStyle=on?'#ffd45a':hh?'rgba(255,255,255,.18)':'rgba(255,255,255,.08)';rr(ctx,r.x,r.y,r.w,r.h,8);ctx.fill();
    if(on){ctx.font='800 14px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#1a1405';ctx.fillText('Clip '+(i+1)+' of '+nc,r.x+r.w/2,r.y+r.h/2+1);}else outlined('Clip '+(i+1)+' of '+nc,r.x+r.w/2,r.y+r.h/2,14,'#fff4d6');}
  const w=tu.w===9?{name:'Dash',tier:0,mount:'',ammo:0,desc:'A quick burst of speed in the direction you are walking. Dodges bullets and rockets, and stops early if you hit a wall. Ready again after about 2.5 seconds. Press Space, or tap the Dash button on a phone.'}:WEAPONS[tu.w],px=728;
  outlined(w.name,px,126,22,'#fff4d6','left');
  if(tu.w===9)outlined('Movement  -  Space',px,154,14,'#ffd45a','left');
  else{outlined(TIERS[w.tier]+'  -  '+MOUNTN[w.mount],px,154,14,'#ffd45a','left');
  outlined('Ammo: '+w.ammo+(w.dmg?'   Damage: '+w.dmg:''),px,178,14,'#d8c7a0','left');}
  const ey=wrapText(w.desc,px,212,200,18,'#f3e6c4');
  if(w.charge)wrapText('Overcharging blows the arm off.',px,ey+24,200,18,'#ff9a82');
  const r=TUTBACK,hh=inRect(mx,my,r);
  ctx.fillStyle=hh?'rgba(255,255,255,.2)':'rgba(255,255,255,.1)';rr(ctx,r.x,r.y,r.w,r.h,10);ctx.fill();
  outlined('< Back',r.x+r.w/2,r.y+r.h/2,18,'#fff4d6');
  outlined('Up / Down: weapon   -   Left / Right: clip   -   Esc: back',W/2,H-18,13,'#d8c7a0');
}
