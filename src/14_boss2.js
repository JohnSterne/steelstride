/* ---------- Boss Battle: data-driven bosses (17 more) ----------
   Every boss needs: inspired (which Zelda or Punch-Out boss), timing (its rhythm), attacks (its attack types), weak (its weak spot).
   A boss is a list of heads (each with its own pattern list) plus optional attached parts. Weak spot types (g.weak):
   window = only hurt while open (after an attack, or while a live pattern runs), rear = only hurt from behind, armor = break the mask first,
   inv = never hurt (armor body parts), none = always hurt. Attack patterns live in GP: tell, then attack, then an opening. */
const gaim=e=>Math.atan2(player.y-e.y,player.x-e.x);
const tossP=(kind,r,life)=>({tell:26,dur:90,open:40,fn(e,t){if(t===1)e.a0=rand()*TAU;if(t>=10&&t%10===0&&t<=40){const an=e.a0+(t-10)/10*TAU/4;bossToss(e,player.x+Math.cos(an)*115,player.y+Math.sin(an)*115,kind,r,life);tone(160,.1,'sine',.05);}}});
const GP={
  jab:{tell:26,dur:24,open:46,fn(e,t){if(t===1)bossBolt(e.x,e.y,gaim(e),6.5,10,e.col,14);}},
  combo:{tell:26,dur:56,open:50,fn(e,t){if(t===1||t===18||t===36)bossBolt(e.x,e.y,gaim(e),6.2,8,e.col,12);}},
  fan:{tell:26,dur:30,open:50,fn(e,t){if(t===1){const a=gaim(e);for(let k=-2;k<=2;k++)bossBolt(e.x,e.y,a+k*.2,5.2,7,e.col,12);}}},
  fire3:{tell:22,dur:30,open:0,fn(e,t){if(t===1){const a=gaim(e);for(let k=-1;k<=1;k++)bossBolt(e.x,e.y,a+k*.28,4.8,10,'#ff7a2a',16,34);}}},
  ring:{tell:30,dur:24,open:60,fn(e,t){if(t===1){const o=rand()*TAU;for(let k=0;k<16;k++)bossBolt(e.x,e.y,o+k*TAU/16,3.4,6,e.col,9);}}},
  gap:{tell:30,dur:70,open:50,fn(e,t){if(t===1||t===45){const n=22,gp=gaim(e)+(t===1?0:.5);for(let k=0;k<n;k++){const an=gp+(k+.5)*TAU/n;if(Math.abs(Math.atan2(Math.sin(an-gp),Math.cos(an-gp)))<.42)continue;bossBolt(e.x,e.y,an,3.3,6,'#bfefff',9);}}}},
  spiral:{tell:20,dur:140,open:60,fn(e,t){if(t%5===0)for(let k=0;k<2;k++)bossBolt(e.x,e.y,t*.15+k*Math.PI,3.6,5,e.col,9);}},
  cross:{tell:20,dur:120,open:60,fn(e,t){if(t%4===0)for(let k=0;k<4;k++)bossBolt(e.x,e.y,t*.045+k*Math.PI/2,3.8,5,'#bfefff',9);}},
  rain:{tell:12,dur:100,open:50,fn(e,t){if(t===1)for(let k=0;k<5;k++)bs.acts.push({t:k*13,fn:()=>bossTele(clamp(player.x+(k?(rand()-.5)*240:0),80,bs.ww-80),clamp(player.y+(k?(rand()-.5)*240:0),80,bs.wh-80),62,55,20)});}},
  lunge:{tell:34,dur:44,open:80,root:1,line:1,start(e){e.ca=gaim(e);e.hit=false;},fn(e,t){if(t<=40){e.x+=Math.cos(e.ca)*10;e.y+=Math.sin(e.ca)*10;resolve(e);if(e.g.mover==='worm')e.wa=e.ca;
    if(!e.hit&&Math.hypot(player.x-e.x,player.y-e.y)<e.r+player.r+6){e.hit=true;hurt(player,18);bs.shake=10;}}}},
  spin:{tell:24,dur:100,open:120,fn(e,t){if(t%4===0)for(let k=0;k<3;k++)bossBolt(e.x,e.y,t*.22+k*TAU/3,4,5,e.col,9);const a=gaim(e);e.x+=Math.cos(a)*1.6;e.y+=Math.sin(a)*1.6;resolve(e);}},
  blink:{tell:28,dur:34,open:80,root:1,start(e){let x,y,n=0;do{x=clamp(bs.ww*(.15+rand()*.7),120,bs.ww-120);y=clamp(bs.wh*(.12+rand()*.6),120,bs.wh-120);}while(Math.hypot(x-player.x,y-player.y)<320&&++n<30);e.bx=x;e.by=y;bs.tele.push({x,y,r:46,t:0,max:0,dmg:0,col:'180,120,255',life:62});},
    fn(e,t){if(t===1){spark(e.x,e.y,14,['#c8a0ff','#fff'],3);e.x=e.bx;e.y=e.by;rings.push({x:e.x,y:e.y,t:0,max:18,r:90,a:.8});spark(e.x,e.y,14,['#c8a0ff','#fff'],3);tone(700,.12,'sine',.05,200);}}},
  acid:tossP('acid',72,560),ice:tossP('ice',72,640),oil:tossP('oil',74,700),fire:tossP('fire',70,520),
  mortar:{tell:26,dur:80,open:40,fn(e,t){if(t===1||t===16||t===31)bossLob(e,player.x+(t>1?(rand()-.5)*160:0),player.y+(t>1?(rand()-.5)*160:0),24,60);}},
  seek:{tell:24,dur:44,open:60,fn(e,t){if(t===1)for(let k=0;k<3;k++){const sa=gaim(e)+(k-1)*.7;spawn({type:'seeker',x:e.x+Math.cos(sa)*40,y:e.y+Math.sin(sa)*40,a:sa,sx:e.x,sy:e.y,spd:3.6,dmg:14,blast:38,team:1,life:300,z:0,hp:5,maxhp:5,hit:0});}}},
  stomp:{tell:10,dur:50,open:70,fn(e,t){if(t===1)bs.tele.push({x:e.x,y:e.y,r:125,t:0,max:40,dmg:0,col:'255,70,50',cb:()=>{blast(e.x,e.y,125,22,1,0);rings.push({x:e.x,y:e.y,t:0,max:24,r:150,a:.9});bs.shake=14;}});}},
  inhale:{tell:30,dur:112,open:0,live:1,root:1,fn(e,t){if(t>8&&t<100){const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;if(d>e.r+player.r+4){player.x+=dx/d*2.2;player.y+=dy/d*2.2;resolve(player);}}
    if(t===104){blast(e.x,e.y,85,18,1,0);rings.push({x:e.x,y:e.y,t:0,max:20,r:110,a:.9});bs.shake=10;}}},
  stare:{tell:0,dur:120,open:0,live:1,root:1,fn(e,t){if(t===100){const a=gaim(e);for(let k=-1;k<=1;k++)bossBolt(e.x,e.y,a+k*.25,5,8,'#ff5a3a',12);}}},
  drink:{tell:0,dur:80,open:0,live:1,root:1,fn(e,t){if(t===1)tone(240,.3,'sine',.05);}},
  summon:{tell:30,dur:40,open:60,fn(e,t){if(t===1){const n=bs.ents.filter(m=>m.alive&&m.minion).length;for(let k=0;k<2&&n+k<4;k++)genMinion(e.x+(k?70:-70),e.y+50);}}}
};
function genMinion(x,y){const e=bossEntity(x,y,15,18);Object.assign(e,{kind:'gen',shape:'minion',minion:true,g:{},main:false,inv:false,solid:false,col:'#e05a5a',tor:0,open:0,tellT:0,cc:0});e.guard=null;mechs.push(e);bs.ents.push(e);}
function genGuard(m,d){const w=m.g.weak;
  if(m.inv){m.flash=6;spark(m.x+rand()*20-10,m.y+rand()*20-10,1,['#fff','#8aa'],1.5);return 0;}
  if(w==='window'){if(m.open>0)return d;m.flash=5;spark(m.x+rand()*30-15,m.y+rand()*30-15,1,['#fff'],1.5);return 0;}
  if(w==='rear'){const a=gaim(m),df=Math.abs(Math.atan2(Math.sin(a-m.tor),Math.cos(a-m.tor)));if(df>1.9)return d;m.flash=5;return 0;}
  if(w==='armor'){if(m.arm>0){m.arm-=d;m.flash=5;if(m.arm<=0){m.exp=380;bs.msg='Mask broken: double damage';bs.msgT=90;bs.shake=10;}return 0;}return d*2;}
  return d;}
function genDeath(m){if(!bs.ents.some(e=>e.main&&e.alive)){bossWin();return;}if(bs.B.onDown)bs.B.onDown(m);}
function genStart(B){
  bossGrid(B.pill||[]);bs.oa=0;bs.trail=[];
  const mk=d=>{const g=d.g||{},e=bossEntity(B.ww*(d.x==null?.5:d.x),B.wh*(d.y==null?.3:d.y),d.r,d.hp);
    Object.assign(e,{kind:'gen',shape:d.shape||'boxer',col:d.col||B.col,g:Object.assign({},g),inv:!!d.inv,main:!d.inv&&d.main!==false,pi:0,pn:null,pt:0,rest:g.rest0||80,open:0,tellT:0,off:d.off||0,tor:Math.PI/2,arm:g.armor||0,exp:0,solid:d.solid!==false,worm:!!d.worm,cc:0});
    e.guard=genGuard;e.onDeath=genDeath;return e;};
  const hs=B.heads.map(mk);bs.ents=hs.slice();
  for(const p of B.parts||[]){const e=mk(p);e.att={to:hs[p.of],dx:p.dx,dy:p.dy};e.x=hs[p.of].x+p.dx;e.y=hs[p.of].y+p.dy;bs.ents.push(e);}
  bs.nHeads=bs.ents.filter(e=>e.main).length;
  if(B.worm){bs.segs=bs.ents.filter(e=>e.worm&&e!==bs.ents[0]);bs.tail=bs.segs[bs.segs.length-1];bs.ents[0].wa=Math.PI/2;}
}
function genRun(e){
  const g=e.g;if(e.open>0)e.open--;
  if(!(g.pats||g.lists))return;
  if(e.pn){const pd=GP[e.pn];
    if(e.tellT>0){e.tellT--;if(pd.line)bs.line={x1:e.x,y1:e.y,x2:e.x+Math.cos(e.ca)*600,y2:e.y+Math.sin(e.ca)*600,p:1-e.tellT/pd.tell};if(e.tellT===0){if(pd.line)bs.line=null;e.pt=0;}return;}
    e.pt++;pd.fn(e,e.pt);if(pd.live)e.open=Math.max(e.open,3);
    if(e.pt>=pd.dur){e.pn=null;e.rest=g.rest||60;const o=Math.round((pd.open||0)*(g.openMul||1));if(o)e.open=o;}
  }else if(--e.rest<=0){const f=e.hp/e.maxhp,ph=f>.6?0:f>.3?1:2,list=g.lists?g.lists[Math.min(ph,g.lists.length-1)]:g.pats;
    e.pn=list[e.pi++%list.length];const pd=GP[e.pn];e.tellT=pd.tell;e.pt=0;bs.pname=e.pn;if(pd.start)pd.start(e);}
}
function genMove(e){
  const g=e.g,P=player,cx=bs.ww/2,cy=bs.wh/2,a=gaim(e),d=Math.hypot(P.x-e.x,P.y-e.y);
  if(g.mover==='kite'){let v=g.spd*.5,ma=a+(e.side||(e.side=1))*Math.PI/2;if(d>g.dist[1]){v=g.spd;ma=a;}else if(d<g.dist[0]){v=g.spd*.7;ma=a+Math.PI;}else if(rand()<.004)e.side=-e.side;e.x+=Math.cos(ma)*v;e.y+=Math.sin(ma)*v;resolve(e);}
  else if(g.mover==='orbit'){e.x=cx+Math.cos(bs.oa+e.off)*g.R;e.y=cy+Math.sin(bs.oa+e.off)*g.R*.78;}
  else if(g.mover==='sway'){e.x=cx+Math.sin(bs.t/g.per)*g.rng;e.y=bs.wh*g.y;}
  else if(g.mover==='chase'){if(d>e.r+P.r+24){e.x+=Math.cos(a)*g.spd;e.y+=Math.sin(a)*g.spd;resolve(e);}}
  else if(g.mover==='mirror'){const tx=clamp(bs.ww-P.x,e.r+80,bs.ww-e.r-80),ty=clamp(bs.wh-P.y,e.r+80,bs.wh-e.r-80);e.x+=(tx-e.x)*.07;e.y+=(ty-e.y)*.07;}
}
function genWorm(){
  const head=bs.ents[0],tail=bs.tail,fr=tail.hp/tail.maxhp,sp=2.3*(1+(1-fr)*.9);
  if(!(head.pn&&GP[head.pn].root)){head.wa=turn(head.wa,gaim(head),.012)+Math.sin(bs.t/23)*.045;head.x+=Math.cos(head.wa)*sp;head.y+=Math.sin(head.wa)*sp;
    if(head.x<120||head.x>bs.ww-120)head.wa=Math.PI-head.wa;if(head.y<120||head.y>bs.wh-120)head.wa=-head.wa;head.x=clamp(head.x,100,bs.ww-100);head.y=clamp(head.y,100,bs.wh-100);}
  bs.trail.unshift({x:head.x,y:head.y});if(bs.trail.length>120)bs.trail.pop();
  bs.segs.forEach((e,i)=>{const p=bs.trail[Math.min(bs.trail.length-1,(i+1)*12)];e.x=p.x;e.y=p.y;});
}
function genUpdate(){
  const P=player,B=bs.B,mains=bs.ents.filter(e=>e.main&&e.alive).length;
  bs.oa+=(B.orbW||0)*(1+(bs.nHeads-mains)*.7);
  if(B.worm)genWorm();
  for(const e of bs.ents){if(!e.alive||e.kind!=='gen')continue;if(e.flash>0)e.flash--;
    if(e.minion){const a=gaim(e),d=Math.hypot(P.x-e.x,P.y-e.y);if(d>e.r+P.r+2){e.x+=Math.cos(a)*1.7;e.y+=Math.sin(a)*1.7;resolve(e);}else if(--e.cc<=0){hurt(P,6);e.cc=40;}e.tor=a;continue;}
    if(e.exp>0&&--e.exp===0){e.arm=e.g.armor;bs.msg='The mask grows back';bs.msgT=80;}
    if(e.att){e.x=e.att.to.x+e.att.dx;e.y=e.att.to.y+e.att.dy;}else if(!(e.pn&&GP[e.pn].root)&&!e.worm)genMove(e);
    if(!(e.pn&&GP[e.pn].root&&e.tellT===0))e.tor=turn(e.tor,gaim(e),e.g.turn||.06);
    genRun(e);}
  if(B.contact){P.cc=(P.cc||0)-1;if(P.cc<=0)for(const e of bs.ents)if(e.alive&&e.worm&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r+2){hurt(P,B.contact);P.cc=40;bs.shake=6;break;}}
}
function genDraw(m){
  const a=m.tor,flash=m.hurt>0||m.flash>0,col=flash?'#fff':m.col,r=m.r,sh=m.shape,P=player,X=m.x,Y=m.y;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(X+4,Y+r*.4,r,r*.7,0,0,TAU);ctx.fill();
  ctx.lineWidth=4;ctx.strokeStyle='#14161a';
  const circ=(x,y,rad,f)=>{ctx.fillStyle=f;ctx.beginPath();ctx.arc(x,y,rad,0,TAU);ctx.fill();ctx.stroke();};
  const eyes=(dist,sp,rad)=>{ctx.fillStyle='#111';for(const s of[-1,1]){ctx.beginPath();ctx.arc(X+Math.cos(a)*dist+Math.cos(a+1.57)*s*sp,Y+Math.sin(a)*dist+Math.sin(a+1.57)*s*sp,rad,0,TAU);ctx.fill();}};
  const tl=m.tellT>0&&(m.tellT>>2)%2===0;
  if(sh==='boxer'){for(const s of[-1,1])circ(X+Math.cos(a+s*.85)*(r+4),Y+Math.sin(a+s*.85)*(r+4),tl?r*.5:r*.36,tl?'#fff':'#c33');circ(X,Y,r,col);circ(X+Math.cos(a)*r*.35,Y+Math.sin(a)*r*.35,r*.5,flash?'#fff':'#f0d0a8');eyes(r*.5,r*.17,2.5);}
  else if(sh==='eye'){const op=m.open>0||(m.pn==='stare'&&m.tellT===0);for(let k=0;k<10;k++){const an=k*TAU/10+frame/80;ctx.fillStyle=col;ctx.beginPath();ctx.arc(X+Math.cos(an)*(r+6),Y+Math.sin(an)*(r+6),8,0,TAU);ctx.fill();}
    circ(X,Y,r,flash?'#fff':'#e8e0d0');if(op){const ia=Math.atan2(P.y-Y,P.x-X);circ(X+Math.cos(ia)*r*.25,Y+Math.sin(ia)*r*.25,r*.55,'#e02a1a');circ(X+Math.cos(ia)*r*.35,Y+Math.sin(ia)*r*.35,r*.22,'#111');}else{ctx.fillStyle=col;ctx.beginPath();ctx.arc(X,Y,r*.98,0,TAU);ctx.fill();ctx.strokeStyle='#14161a';ctx.beginPath();ctx.moveTo(X-r*.7,Y);ctx.lineTo(X+r*.7,Y);ctx.stroke();}}
  else if(sh==='dragon'){for(let k=-2;k<=2;k++){ctx.fillStyle='#2a6a3a';ctx.beginPath();ctx.moveTo(X-Math.cos(a)*r*.9+Math.cos(a+1.57)*k*r*.4,Y-Math.sin(a)*r*.9+Math.sin(a+1.57)*k*r*.4);ctx.lineTo(X-Math.cos(a)*(r+16)+Math.cos(a+1.57)*k*r*.4,Y-Math.sin(a)*(r+16)+Math.sin(a+1.57)*k*r*.4);ctx.lineTo(X-Math.cos(a)*r*.6+Math.cos(a+1.57)*(k*r*.4+8),Y-Math.sin(a)*r*.6+Math.sin(a+1.57)*(k*r*.4+8));ctx.fill();}
    circ(X,Y,r,col);circ(X-Math.cos(a)*r*.2,Y-Math.sin(a)*r*.2,r*.55,flash?'#fff':'#7fc08a');eyes(r*.55,r*.3,3);if(m.pn==='inhale'&&m.tellT===0)circ(X+Math.cos(a)*r*.6,Y+Math.sin(a)*r*.6,r*.34,'#3a0a0a');}
  else if(sh==='head'){circ(X,Y,r,col);eyes(r*.35,r*.4,3);circ(X+Math.cos(a)*r*.55,Y+Math.sin(a)*r*.55,r*(m.tellT>0||m.pn?.38:.2),'#3a0a0a');}
  else if(sh==='flower'){for(let k=0;k<7;k++){const an=k*TAU/7+frame/60;circ(X+Math.cos(an)*r*.85,Y+Math.sin(an)*r*.85,r*.45,flash?'#fff':'#d94a8c');}circ(X,Y,r*.7,flash?'#fff':'#f0c040');eyes(r*.15,r*.28,3);if(tl)circ(X+Math.cos(a)*r*.5,Y+Math.sin(a)*r*.5,r*.3,'#fff');}
  else if(sh==='mask'){circ(X,Y,r,col);const ex=m.arm>0;if(ex){circ(X+Math.cos(a)*r*.3,Y+Math.sin(a)*r*.3,r*.78,flash?'#fff':'#d8b040');for(const s of[-1,1]){ctx.fillStyle='#d8b040';ctx.beginPath();ctx.moveTo(X+Math.cos(a+s*.9)*r,Y+Math.sin(a+s*.9)*r);ctx.lineTo(X+Math.cos(a+s*.9)*(r+22),Y+Math.sin(a+s*.9)*(r+22));ctx.lineTo(X+Math.cos(a+s*.6)*r,Y+Math.sin(a+s*.6)*r);ctx.fill();ctx.stroke();}}else{circ(X+Math.cos(a)*r*.3,Y+Math.sin(a)*r*.3,r*.55,'#e8b090');}eyes(r*.55,r*.28,3.5);}
  else if(sh==='mage'){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(X+Math.cos(a)*r*.2,Y+Math.sin(a)*r*.2);ctx.lineTo(X+Math.cos(a+2.4)*r*1.15,Y+Math.sin(a+2.4)*r*1.15);ctx.lineTo(X+Math.cos(a-2.4)*r*1.15,Y+Math.sin(a-2.4)*r*1.15);ctx.closePath();ctx.fill();ctx.stroke();
    circ(X+Math.cos(a)*r*.15,Y+Math.sin(a)*r*.15,r*.42,flash?'#fff':'#e8d0b0');const sx=X+Math.cos(a+1.1)*(r+10),sy=Y+Math.sin(a+1.1)*(r+10);circ(sx,sy,tl?13:7,tl?'#fff':m.g.orb||'#9be3ff');}
  else if(sh==='worm'){circ(X,Y,r,col);if(m.g.mover==='worm'){eyes(r*.4,r*.4,3.5);}else if(m.main){circ(X,Y,r*.5,'#ff9a3a');}}
  else if(sh==='minion'){circ(X,Y,r,col);eyes(r*.3,r*.35,2.5);}
  if(m.open>0&&!m.inv){ctx.strokeStyle='rgba(255,212,90,'+(.55+.35*Math.sin(frame/4))+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(X,Y,r+10,0,TAU);ctx.stroke();}
  if(m.exp>0){ctx.strokeStyle='rgba(255,120,60,'+(.5+.3*Math.sin(frame/4))+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(X,Y,r+10,0,TAU);ctx.stroke();}
  if(!m.inv&&!m.minion)bossBar(X-r,Y-r-18,r*2,6,m.hp/m.maxhp,m.col);
}
/* ---------- the 17 bosses ---------- */
const PS=[[8,9],[26,9],[17,14],[8,18],[26,18]];
const WORM=(()=>{const h=[{r:24,hp:999,inv:true,worm:true,solid:false,shape:'worm',col:'#5ad0c0',g:{mover:'worm',pats:['lunge'],rest:130,rest0:160}}];for(let i=0;i<5;i++)h.push({r:19,hp:99,inv:true,worm:true,solid:false,shape:'worm',col:'#43b0a2'});h.push({r:23,hp:300,worm:true,solid:false,shape:'worm',col:'#ffb347'});return h;})();
const TW_ALL=['fire','ice','fan','ring','fire','ice','gap'];
BOSSES.push(
 {id:'gohma',name:'Gohma',col:'#c0392b',inspired:'Gohma (Zelda)',timing:'Skitters around firing, then freezes and stares with its eye wide open for two seconds. Repeats.',attacks:'Aimed fans and falling rocks that are marked first.',weak:'Only the eye hurts it, and only while it stares. Shoot it then.',ww:1440,wh:1040,floor:['#4a3a3a','#443434'],pill:PS,
  heads:[{y:.3,r:44,hp:420,shape:'eye',g:{mover:'kite',dist:[300,520],spd:1,pats:['fan','rain','stare'],rest:60,weak:'window'}}]},
 {id:'joe',name:'Glass Jaw',col:'#9ad0ff',inspired:'Glass Joe (Punch-Out)',timing:'Slow and obvious. A long wind-up before every punch, same rhythm every time.',attacks:'Single punches and one slow lunge.',weak:'Wide open after every punch. The tutorial boss.',ww:1440,wh:1040,floor:['#3a4a60','#34445a'],pill:PS,
  heads:[{y:.3,r:32,hp:160,g:{mover:'kite',dist:[170,270],spd:.7,pats:['jab','jab','lunge'],rest:90,weak:'window',openMul:1.5}}]},
 {id:'kaiser',name:'Kaiser',col:'#d8d8d8',inspired:'Von Kaiser (Punch-Out)',timing:'His gloves flash before every attack. Jab, then a 3-shot combo, then a fan.',attacks:'Quick jabs, 3-shot combos, one fan.',weak:'Opens after each string. The combo leaves the longest opening.',ww:1440,wh:1040,floor:['#40404a','#3a3a44'],pill:PS,
  heads:[{y:.3,r:34,hp:260,g:{mover:'kite',dist:[200,320],spd:.9,pats:['jab','combo','jab','fan'],rest:70,weak:'window'}}]},
 {id:'matador',name:'Matador',col:'#e0405a',inspired:'Don Flamenco (Punch-Out)',timing:'Struts, then lunges on a fixed beat. Slow to turn around afterward.',attacks:'Lunging charges, combos and fans.',weak:'Armor covers his front. Hit him from behind or the side.',ww:1440,wh:1040,floor:['#5a3a3a','#543434'],pill:PS,
  heads:[{y:.3,r:34,hp:360,g:{mover:'kite',dist:[260,420],spd:1,pats:['lunge','combo','lunge','fan'],rest:60,weak:'rear',turn:.016}}]},
 {id:'tiger',name:'Tiger Mage',col:'#e0b030',inspired:'Great Tiger (Punch-Out)',timing:'Vanishes and reappears on a fixed beat, throwing gems right after he lands.',attacks:'Teleports, gem combos and gem rings.',weak:'Open for about a second and a half after every teleport.',ww:1440,wh:1040,floor:['#4a3a5a','#443454'],pill:PS,
  heads:[{y:.3,r:34,hp:380,shape:'mage',g:{mover:'none',pats:['blink','combo','blink','ring'],rest:50,weak:'window',orb:'#ffd45a'}}]},
 {id:'soda',name:'Soda Brawler',col:'#ff6a9a',inspired:'Soda Popinski (Punch-Out)',timing:'Throws bottles, punches, then stops to swig a drink on a repeating loop.',attacks:'Bottles that burst into acid fizz pools, jabs and combos.',weak:'Wide open for the whole swig between rounds.',ww:1440,wh:1040,floor:['#4a3a4a','#443444'],pill:PS,
  heads:[{y:.3,r:36,hp:420,g:{mover:'kite',dist:[220,340],spd:.8,pats:['acid','jab','combo','drink'],rest:55,weak:'window'}}]},
 {id:'macho',name:'Macho Spinner',col:'#ffd02a',inspired:'Super Macho Man (Punch-Out)',timing:'Fast and flashy. Chases you, then spins. Dizzy for two seconds after each spin.',attacks:'Spinning bullet arms and combos.',weak:'The dizzy spell after every spin leaves him wide open.',ww:1440,wh:1040,floor:['#5a4a30','#544430'],pill:PS,
  heads:[{y:.3,r:34,hp:460,g:{mover:'chase',spd:1.6,pats:['spin','combo','spin','fan'],rest:40,weak:'window'}}]},
 {id:'sandman',name:'Sandman',col:'#8aa05a',inspired:'Mr. Sandman (Punch-Out)',timing:'Heavy and patient. Three-hit combo, then a short pause. The pause is the opening.',attacks:'3-hit combos, ground-pound shockwaves, cross shots.',weak:'His guard drops briefly after each combo. Short window.',ww:1440,wh:1040,floor:['#4a5a3a','#445434'],pill:PS,
  heads:[{y:.3,r:40,hp:520,g:{mover:'kite',dist:[250,380],spd:.55,pats:['combo','jab','stomp','combo','cross'],rest:60,weak:'window',openMul:.8}}]},
 {id:'dream',name:'Dream Champion',col:'#ff4a4a',inspired:'Mike Tyson / Mr. Dream (Punch-Out)',timing:'Fast and relentless with the shortest gaps in the game. Speeds up as he is hurt.',attacks:'Rapid combos, lunges, rings and spirals.',weak:'Only a brief opening after each string.',ww:1440,wh:1040,floor:['#40303a','#3a2a34'],pill:PS,
  heads:[{y:.3,r:38,hp:700,g:{mover:'kite',dist:[200,300],spd:1.25,lists:[['jab','combo','jab','fan'],['combo','combo','lunge','ring'],['combo','lunge','fan','gap','spiral']],rest:38,weak:'window',openMul:.7}}]},
 {id:'aqua',name:'Fire Drake',col:'#3a8a4a',inspired:'Aquamentus (Zelda)',timing:'Sways along the top edge and breathes fire in threes, then a short pause.',attacks:'Three-way fireballs and a spread fan.',weak:'Only the head can be hurt. The body is armor.',ww:1440,wh:1040,floor:['#3a4a3a','#344434'],pill:PS,
  heads:[{y:.16,r:52,hp:999,inv:true,shape:'dragon',col:'#2f7a40',g:{mover:'sway',per:70,rng:420,y:.16}}],
  parts:[{of:0,dx:0,dy:70,r:26,hp:300,shape:'head',col:'#4aa05a',g:{pats:['fire3','fire3','fan'],rest:70,rest0:90}}]},
 {id:'dodongo',name:'King Dodongo',col:'#a06a3a',inspired:'King Dodongo (Zelda)',timing:'Stomps on a steady beat, then opens wide and inhales on every second turn.',attacks:'Inhale that drags you in, stomp shockwaves, fireballs.',weak:'Mouth wide open while inhaling. Shoot it and resist the pull.',ww:1440,wh:1040,floor:['#5a4a34','#544430'],pill:PS,
  heads:[{y:.3,r:46,hp:460,shape:'dragon',col:'#a0602a',g:{mover:'chase',spd:.7,pats:['stomp','fire3','inhale','stomp','inhale'],rest:50,weak:'window'}}]},
 {id:'manhandla',name:'Manhandla',col:'#d94a8c',inspired:'Manhandla (Zelda)',timing:'Four heads circle the arena. Every head you kill makes the rest spin faster.',attacks:'Aimed combos and fans from every head.',weak:'Only the heads can be hurt. Destroy all four.',ww:1440,wh:1040,floor:['#3a4a34','#344430'],pill:[[17,12]],orbW:.011,
  heads:[0,1,2,3].map(k=>({r:30,hp:110,shape:'flower',off:k*TAU/4,col:'#d94a8c',g:{mover:'orbit',R:230,pats:['combo','fan'],rest:90,rest0:70+k*40,weak:'none'}})),
  onDown(){bs.msg='Faster!';bs.msgT=80;bs.shake=8;}},
 {id:'moldorm',name:'Moldorm',col:'#5ad0c0',inspired:'Moldorm (Zelda)',timing:'Never stops slithering; speeds up as it is hurt and lunges now and then.',attacks:'Body contact and sudden lunges.',weak:'Only the glowing tail takes damage.',ww:1760,wh:1200,floor:['#3a5050','#344a4a'],pill:[],worm:true,contact:8,heads:WORM},
 {id:'helma',name:'Helm King',col:'#6a5a8a',inspired:'Helmasaur King (Zelda)',timing:'Stomps on a steady beat and calls minions every cycle.',attacks:'Stomp shockwaves, mortar shells and summoned minions.',weak:'Break the mask first, then it takes double damage until the mask regrows.',ww:1440,wh:1040,floor:['#40384a','#3a3244'],pill:PS,
  heads:[{y:.3,r:46,hp:520,shape:'mask',g:{mover:'kite',dist:[260,380],spd:.7,pats:['stomp','mortar','summon','stomp'],rest:55,weak:'armor',armor:70}}]},
 {id:'dark',name:'Dark Mirror',col:'#2a2a3a',inspired:'Dark Link (Zelda)',timing:'Copies your movement mirrored across the arena. Attacks on a fixed beat.',attacks:'Mirrored positioning, jabs, combos and fans.',weak:'Opens after each attack string. Use the mirror: move so he lines up.',ww:1440,wh:1040,floor:['#303038','#2a2a32'],pill:PS,
  heads:[{y:.3,r:32,hp:450,g:{mover:'mirror',pats:['jab','combo','fan'],rest:55,weak:'window'}}]},
 {id:'ganon',name:'Dark Lord',col:'#8a2a5a',inspired:'Ganon (Zelda)',timing:'Vanishes and reappears on a beat, firing homing orbs between teleports.',attacks:'Teleports, homing orbs you can shoot down, rings, meteors.',weak:'Open after every teleport.',ww:2000,wh:1400,floor:['#38283a','#322234'],pill:[[10,12],[34,12],[22,20],[10,28],[34,28]],
  heads:[{y:.25,r:48,hp:800,shape:'mage',g:{mover:'none',lists:[['seek','ring','blink'],['seek','gap','blink','rain'],['seek','spiral','blink','rain','cross']],rest:45,weak:'window',orb:'#ff5ad0'}}]},
 {id:'twinrova',name:'Twin Witches',col:'#ff7a2a',inspired:'Twinrova (Zelda)',timing:'Two witches orbit and cast in turn: fire pools, then ice pools.',attacks:'Fire pools and ice pools (slow and reversed), fans and rings.',weak:'Each sister opens after her spell. Kill both; the survivor learns both spells.',ww:1440,wh:1040,floor:['#4a3a4a','#443444'],pill:[[17,12]],orbW:.008,
  heads:[{r:34,hp:260,shape:'mage',off:0,col:'#ff7a2a',g:{mover:'orbit',R:230,pats:['fire','fan','fire','combo'],rest:50,rest0:60,weak:'window',orb:'#ff9a3a'}},
         {r:34,hp:260,shape:'mage',off:Math.PI,col:'#5ab0ff',g:{mover:'orbit',R:230,pats:['ice','ring','ice','combo'],rest:50,rest0:110,weak:'window',orb:'#bfefff'}}],
  onDown(){const o=bs.ents.find(e=>e.main&&e.alive);if(o){o.g.pats=TW_ALL;o.g.rest=36;bs.msg='The survivor learns both spells';bs.msgT=120;}}}
);
for(const B of BOSSES)for(const k of BOSS_REQ)if(!B[k])console.warn('boss '+B.id+' is missing '+k);
