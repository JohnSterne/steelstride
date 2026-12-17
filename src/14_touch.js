/* ---------- touch controls: phones and tablets only ----------
   Shown only when the device's main pointer is a finger (or after the first touch). Mouse and keyboard play never sees any of this. */
let touchOn=false;
const TOUCH_PRIMARY=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(e){return false;}})();
touchOn=TOUCH_PRIMARY;
const tmove={x:0,y:0},tfire=[false,false,false],tpts={};
let taim=null;
const TB={dash:{x:80,y:350,r:36},tac:{x:895,y:405,r:38},hvy:{x:800,y:335,r:38},pause:{x:920,y:76,r:22}};
/* The screen is usually wider than the 3:2 arena. vx0..vx1 is the whole screen in game units, so controls can sit in the empty bars beside the arena. */
let vx0=0,vx1=W,tmid=W/2;
function layoutTouch(){
  const r=cv.getBoundingClientRect(),k=W/r.width;
  vx0=-r.left*k;vx1=(innerWidth-r.left)*k;tmid=(vx0+vx1)/2;
  TB.dash.x=vx0+85;TB.tac.x=vx1-70;TB.hvy.x=vx1-165;TB.pause.x=vx1-40;
}
const QUITB={x:W/2-130,y:410,w:260,h:54},BACKB={x:14,y:12,w:96,h:34};
const tcInPlay=()=>touchOn&&!demo&&((state==='boss'&&bs&&(bs.phase==='fight'||bs.phase==='intro'))||state==='play'||state==='intro'||state==='clear'||state==='dead');
function tpos(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
const thit=(x,y,b,pad)=>Math.hypot(x-b.x,y-b.y)<=b.r+(pad||0);
function touchDown(e){
  const [x,y]=tpos(e);
  layoutTouch();mx=x;my=y;
  if(fsDown(e,x,y))return true;
  if(state==='paused'){if(inRect(x,y,QUITB)){if(prevState==='boss')bossBack();else{camp=null;setState('loadout');}}else setState(prevState);return true;}
  if(state==='boss'&&bs&&(bs.phase==='lost'||bs.phase==='won')){bossEndClick();return true;}
  if(!tcInPlay())return false;
  let role;
  if(thit(x,y,TB.pause,10)){prevState=state;setState('paused');return true;}
  else if(thit(x,y,TB.dash,8)){role='dash';triggerDash();}
  else if(thit(x,y,TB.tac,8)){role='tac';tfire[1]=true;}
  else if(thit(x,y,TB.hvy,8)){role='hvy';tfire[2]=true;}
  else if(x<tmid){if(Object.values(tpts).some(p=>p.role==='move'))return true;role='move';}
  else{if(Object.values(tpts).some(p=>p.role==='aim'))return true;role='aim';}
  let ox=x,oy=y;
  if(role==='move'||role==='aim'){const R=role==='aim'?AIM_R:MOVE_R;ox=Math.max(vx0+R+6,Math.min(vx1-R-6,x));oy=Math.max(R+6,Math.min(H-R-6,y));}
  tpts[e.pointerId]={role,ox,oy,x,y};
  try{cv.setPointerCapture(e.pointerId);}catch(_){}
  touchCalc();return true;
}
function touchMove(e){const p=tpts[e.pointerId];if(!p)return;const q=tpos(e);p.x=q[0];p.y=q[1];touchCalc();}
function touchUp(e){
  const p=tpts[e.pointerId];if(!p)return;delete tpts[e.pointerId];
  if(p.role==='tac')tfire[1]=false;if(p.role==='hvy')tfire[2]=false;
  touchCalc();
}
function touchReset(){for(const k in tpts)delete tpts[k];tfire[0]=tfire[1]=tfire[2]=false;tmove.x=tmove.y=0;taim=null;}
const MOVE_R=60,AIM_R=70,AIM_FIRE=46;
function touchCalc(){
  tmove.x=tmove.y=0;tfire[0]=false;taim=null;
  for(const k in tpts){const p=tpts[k],dx=p.x-p.ox,dy=p.y-p.oy,d=Math.hypot(dx,dy);
    if(p.role==='move'&&d>MOVE_R*.25){tmove.x=dx/d;tmove.y=dy/d;}
    if(p.role==='aim'&&d>12){taim=Math.atan2(dy,dx);if(d>AIM_FIRE)tfire[0]=true;}}
}
/* called from playerUpdate: point the (virtual) cursor along the aim stick */
function touchAim(){if(taim!==null&&player){mx=player.x+Math.cos(taim)*220;my=player.y+Math.sin(taim)*220;manual=false;}}
function drawTouch(){
  if(!touchOn||demo)return;
  drawFS();
  if(state==='menu'||state==='loadout'||state==='bosssel'){
    ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';rr(ctx,BACKB.x,BACKB.y,BACKB.w,BACKB.h,10);ctx.fill();ctx.restore();
    outlined('< Back',BACKB.x+BACKB.w/2,BACKB.y+BACKB.h/2,16,'#fff4d6');return;
  }
  if(state==='paused'){
    ctx.save();ctx.fillStyle='rgba(120,40,20,.85)';rr(ctx,QUITB.x,QUITB.y,QUITB.w,QUITB.h,14);ctx.fill();ctx.restore();
    outlined(prevState==='boss'?'Quit to boss select':'Quit to weapon select',QUITB.x+QUITB.w/2,QUITB.y+QUITB.h/2,18,'#fff4d6');return;
  }
  if(!tcInPlay()){if(Object.keys(tpts).length||tfire[1]||tfire[2])touchReset();return;}
  /* nothing here: play controls are drawn on the full-screen layer by drawTouchLayer() */
}
/* full-screen layer so the controls can be drawn in the bars beside the arena */
const tcv=document.createElement('canvas');tcv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:5';
if(CSS.supports&&CSS.supports('height','100dvh'))tcv.style.height='100dvh';
document.body.appendChild(tcv);const tg=tcv.getContext('2d');
function otxt(t,x,y,size,fill){tg.font=`800 ${size}px "Trebuchet MS","Segoe UI",system-ui,sans-serif`;tg.textAlign='center';tg.textBaseline='middle';tg.lineWidth=Math.max(3,size/7);tg.strokeStyle='rgba(40,20,0,.85)';tg.lineJoin='round';tg.strokeText(t,x,y);tg.fillStyle=fill;tg.fillText(t,x,y);}
function drawTouchLayer(){
  if(!touchOn){if(tcv.style.display!=='none')tcv.style.display='none';return;}
  if(tcv.style.display==='none')tcv.style.display='';
  const dpr=Math.min(devicePixelRatio||1,2),cw=Math.round(innerWidth*dpr),ch=Math.round(innerHeight*dpr);
  if(tcv.width!==cw||tcv.height!==ch){tcv.width=cw;tcv.height=ch;}
  tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,tcv.width,tcv.height);
  if(!tcInPlay())return;
  layoutTouch();
  const r=cv.getBoundingClientRect(),k=r.width/W;
  tg.setTransform(dpr*k,0,0,dpr*k,dpr*r.left,dpr*r.top);
  const g=tg,ps=Object.values(tpts),mv=ps.find(p=>p.role==='move'),am=ps.find(p=>p.role==='aim');
  g.lineWidth=3;
  const ring=(x,y,rad,a,dash)=>{g.globalAlpha=a;g.strokeStyle='#fff4d6';g.setLineDash(dash||[]);g.beginPath();g.arc(x,y,rad,0,TAU);g.stroke();g.setLineDash([]);};
  const knob=(x,y,rad)=>{g.globalAlpha=.6;g.fillStyle='#ffd45a';g.beginPath();g.arc(x,y,rad,0,TAU);g.fill();};
  const hx=Math.min(vx0+170,tmid-90),ax=Math.max(vx1-250,tmid+90);
  if(mv){ring(mv.ox,mv.oy,MOVE_R,.5);const dx=mv.x-mv.ox,dy=mv.y-mv.oy,d=Math.min(MOVE_R,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);knob(mv.ox+Math.cos(a)*d,mv.oy+Math.sin(a)*d,24);}
  else{ring(hx,500,MOVE_R,.3);g.globalAlpha=1;otxt('MOVE',hx,500,14,'rgba(255,244,214,.55)');}
  if(am){ring(am.ox,am.oy,AIM_R,.5);ring(am.ox,am.oy,AIM_FIRE,.4,[6,6]);const dx=am.x-am.ox,dy=am.y-am.oy,d=Math.min(AIM_R,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);knob(am.ox+Math.cos(a)*d,am.oy+Math.sin(a)*d,24);}
  else{ring(ax,500,AIM_R,.3);ring(ax,500,AIM_FIRE,.2,[6,6]);g.globalAlpha=1;otxt('AIM + FIRE',ax,500,14,'rgba(255,244,214,.55)');}
  const btn=(b,label,sub,on)=>{g.globalAlpha=on?.9:.6;g.fillStyle=on?'#ffd45a':'rgba(20,24,30,.8)';g.beginPath();g.arc(b.x,b.y,b.r,0,TAU);g.fill();g.strokeStyle='#fff4d6';g.stroke();g.globalAlpha=1;otxt(label,b.x,b.y-(sub?6:0),sub?12:15,on?'#1a1405':'#fff4d6');if(sub)otxt(sub,b.x,b.y+12,12,on?'#1a1405':'#d8c7a0');};
  btn(TB.dash,'DASH','',false);
  const slotOpen=i=>!camp||i<campSlotsOn(camp.lv);
  if(slotOpen(1))btn(TB.tac,WEAPONS[slotW[1]].name.split(' ')[0],''+ammo[1],tfire[1]);
  if(slotOpen(2))btn(TB.hvy,WEAPONS[slotW[2]].name.split(' ')[0],''+ammo[2],tfire[2]);
  g.globalAlpha=.6;g.fillStyle='rgba(20,24,30,.8)';g.beginPath();g.arc(TB.pause.x,TB.pause.y,TB.pause.r,0,TAU);g.fill();g.strokeStyle='#fff4d6';g.stroke();
  g.globalAlpha=1;g.fillStyle='#fff4d6';g.fillRect(TB.pause.x-7,TB.pause.y-8,5,16);g.fillRect(TB.pause.x+2,TB.pause.y-8,5,16);
}
/* phones: fit the game to the part of the screen that is actually visible (browser toolbars shrink it), and offer fullscreen */
const wrapEl=document.getElementById('wrap');
function fitTouch(){
  if(!TOUCH_PRIMARY)return;
  const vv=window.visualViewport,w=vv?vv.width:innerWidth,h=vv?vv.height:innerHeight,ww=Math.min(w,h*1.5);
  wrapEl.style.width=ww+'px';wrapEl.style.height=(ww/1.5)+'px';
}
fitTouch();addEventListener('resize',fitTouch);addEventListener('orientationchange',()=>setTimeout(fitTouch,200));
if(window.visualViewport)visualViewport.addEventListener('resize',fitTouch);
const FSB={x:W-122,y:12,w:108,h:34};
const fsOK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const inFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function toggleFS(){
  try{
    if(inFS()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return;}
    const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;
    const pr=rq.call(el);const lock=()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(_){}};
    if(pr&&pr.then)pr.then(lock).catch(()=>{});else lock();
  }catch(_){}
}
let fsId=null;
function fsDown(e,x,y){if(!fsOK||!touchOn)return false;if((state==='menu'||state==='loadout'||state==='paused')&&inRect(x,y,FSB)){fsId=e.pointerId;return true;}return false;}
function fsUp(e){if(fsId===e.pointerId){fsId=null;toggleFS();return true;}return false;}
function drawFS(){
  if(!fsOK||!touchOn||demo||!(state==='menu'||state==='loadout'||state==='paused'))return;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';rr(ctx,FSB.x,FSB.y,FSB.w,FSB.h,10);ctx.fill();ctx.restore();
  outlined(inFS()?'Exit full':'Fullscreen',FSB.x+FSB.w/2,FSB.y+FSB.h/2,14,'#fff4d6');
}
