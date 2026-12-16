/* ---------- touch controls: phones and tablets only ----------
   Shown only when the device's main pointer is a finger (or after the first touch). Mouse and keyboard play never sees any of this. */
let touchOn=false;
const TOUCH_PRIMARY=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(e){return false;}})();
touchOn=TOUCH_PRIMARY;
const tmove={x:0,y:0},tfire=[false,false,false],tpts={};
let taim=null;
const TB={dash:{x:80,y:350,r:36},tac:{x:895,y:405,r:38},hvy:{x:800,y:335,r:38},pause:{x:920,y:76,r:22}};
const QUITB={x:W/2-130,y:410,w:260,h:54},BACKB={x:14,y:12,w:96,h:34};
const tcInPlay=()=>touchOn&&!demo&&(state==='play'||state==='intro'||state==='clear'||state==='dead');
function tpos(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
const thit=(x,y,b,pad)=>Math.hypot(x-b.x,y-b.y)<=b.r+(pad||0);
function touchDown(e){
  const [x,y]=tpos(e);
  mx=x;my=y;
  if(fsDown(e,x,y))return true;
  if(state==='paused'){if(inRect(x,y,QUITB)){camp=null;setState('loadout');}else setState(prevState);return true;}
  if(!tcInPlay())return false;
  let role;
  if(thit(x,y,TB.pause,10)){prevState=state;setState('paused');return true;}
  else if(thit(x,y,TB.dash,8)){role='dash';triggerDash();}
  else if(thit(x,y,TB.tac,8)){role='tac';tfire[1]=true;}
  else if(thit(x,y,TB.hvy,8)){role='hvy';tfire[2]=true;}
  else if(x<W/2){if(Object.values(tpts).some(p=>p.role==='move'))return true;role='move';}
  else{if(Object.values(tpts).some(p=>p.role==='aim'))return true;role='aim';}
  tpts[e.pointerId]={role,ox:x,oy:y,x,y};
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
  if(state==='menu'||state==='loadout'){
    ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';rr(ctx,BACKB.x,BACKB.y,BACKB.w,BACKB.h,10);ctx.fill();ctx.restore();
    outlined('< Back',BACKB.x+BACKB.w/2,BACKB.y+BACKB.h/2,16,'#fff4d6');return;
  }
  if(state==='paused'){
    ctx.save();ctx.fillStyle='rgba(120,40,20,.85)';rr(ctx,QUITB.x,QUITB.y,QUITB.w,QUITB.h,14);ctx.fill();ctx.restore();
    outlined('Quit to weapon select',QUITB.x+QUITB.w/2,QUITB.y+QUITB.h/2,18,'#fff4d6');return;
  }
  if(!tcInPlay()){if(Object.keys(tpts).length||tfire[1]||tfire[2])touchReset();return;}
  const ps=Object.values(tpts),mv=ps.find(p=>p.role==='move'),am=ps.find(p=>p.role==='aim');
  ctx.save();ctx.lineWidth=3;ctx.textAlign='center';
  const ring=(x,y,r,a,dash)=>{ctx.globalAlpha=a;ctx.strokeStyle='#fff4d6';ctx.setLineDash(dash||[]);ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();ctx.setLineDash([]);};
  const knob=(x,y,r)=>{ctx.globalAlpha=.6;ctx.fillStyle='#ffd45a';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();};
  if(mv){ring(mv.ox,mv.oy,MOVE_R,.45);const dx=mv.x-mv.ox,dy=mv.y-mv.oy,d=Math.min(MOVE_R,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);knob(mv.ox+Math.cos(a)*d,mv.oy+Math.sin(a)*d,24);}
  else{ring(150,500,MOVE_R,.22);outlined('MOVE',150,500,14,'rgba(255,244,214,.45)');}
  if(am){ring(am.ox,am.oy,AIM_R,.45);ring(am.ox,am.oy,AIM_FIRE,.35,[6,6]);const dx=am.x-am.ox,dy=am.y-am.oy,d=Math.min(AIM_R,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);knob(am.ox+Math.cos(a)*d,am.oy+Math.sin(a)*d,24);}
  else{ring(720,500,AIM_R,.22);ring(720,500,AIM_FIRE,.16,[6,6]);outlined('AIM + FIRE',720,500,14,'rgba(255,244,214,.45)');}
  const btn=(b,label,sub,on)=>{ctx.globalAlpha=on?.85:.5;ctx.fillStyle=on?'#ffd45a':'rgba(20,24,30,.75)';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();ctx.strokeStyle='#fff4d6';ctx.stroke();ctx.globalAlpha=1;outlined(label,b.x,b.y-(sub?5:0),sub?11:14,on?'#1a1405':'#fff4d6');if(sub)outlined(sub,b.x,b.y+11,11,on?'#1a1405':'#d8c7a0');};
  btn(TB.dash,'DASH','',dashCd===0&&false);
  const slotOpen=i=>!camp||i<campSlotsOn(camp.lv);
  if(slotOpen(1))btn(TB.tac,WEAPONS[slotW[1]].name.split(' ')[0],''+ammo[1],tfire[1]);
  if(slotOpen(2))btn(TB.hvy,WEAPONS[slotW[2]].name.split(' ')[0],''+ammo[2],tfire[2]);
  ctx.globalAlpha=.55;ctx.fillStyle='rgba(20,24,30,.75)';ctx.beginPath();ctx.arc(TB.pause.x,TB.pause.y,TB.pause.r,0,TAU);ctx.fill();ctx.strokeStyle='#fff4d6';ctx.stroke();
  ctx.fillStyle='#fff4d6';ctx.fillRect(TB.pause.x-7,TB.pause.y-8,5,16);ctx.fillRect(TB.pause.x+2,TB.pause.y-8,5,16);
  ctx.restore();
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
