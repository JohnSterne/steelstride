/* ---------- input ---------- */
function pos(e){const r=cv.getBoundingClientRect(),nx=(e.clientX-r.left)*W/r.width,ny=(e.clientY-r.top)*H/r.height;if(Math.hypot(nx-mx,ny-my)>2)manual=false;mx=nx;my=ny;}
function confirmLoadout(){score=new Array(MAXP).fill(0);round=0;lastLay=-1;startRound();}
/* Home screen: a silent, endless 4-bot free-for-all. Menu settings are saved and restored around it. */
function startDemo(){
  camp=null;
  if(!demo){demoSaved={nP,seatCPU:seatCPU.slice(),terrain,target};demo=true;}
  nP=4;for(let i=0;i<4;i++)seatCPU[i]=true;terrain=3;target=3;confirmLoadout();
}
function pickMode(i){campPlan=null;mode=i?'sp':'vs';if(i)campFixSel();setState('loadout');tone(520,.05,'triangle',.04);}
function exitDemo(){
  demo=false;if(demoSaved){nP=demoSaved.nP;for(let i=0;i<4;i++)seatCPU[i]=demoSaved.seatCPU[i];terrain=demoSaved.terrain;target=demoSaved.target;}
  mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];setState('menu');
}
/* Held buttons come from e.buttons: with one button already down, pressing or releasing the other fires only a pointermove, never a pointerdown/up */
function syncBtn(e){if(e.pointerType==='touch'||e.buttons===undefined||state==='paused'||state==='win')return;mb[0]=!!(e.buttons&1);mb[1]=!!(e.buttons&4);mb[2]=!!(e.buttons&2);}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch'){touchMove(e);return;}pos(e);syncBtn(e);});
window.addEventListener('pointermove',syncBtn);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')touchOn=true;else if(e.pointerType==='mouse'&&!TOUCH_PRIMARY)touchOn=false;
  if(e.pointerType==='touch'){audio();cv.focus();if(touchDown(e))return;}
  pos(e);audio();cv.focus();try{cv.setPointerCapture(e.pointerId);}catch(_){}
  if(demo){exitDemo();return;}
  if(touchOn&&(state==='menu'||state==='loadout'||state==='bosssel')&&inRect(mx,my,BACKB)){if(state==='loadout'||state==='bosssel'){camp=null;setState('menu');}else startDemo();return;}
  if(state==='tutorial'){tutClick();return;}
  if(state==='menu'){for(let i=0;i<2;i++)if(inRect(mx,my,MENUB[i]))pickMode(i);if(inRect(mx,my,TUTB))tutEnter();if(inRect(mx,my,BOSSB))bossOpen();return;}
  if(state==='bosssel'){bossSelClick();return;}
  if(state==='boss'&&bs&&(bs.phase==='lost'||bs.phase==='won')){bossEndClick();return;}
  if(state==='loadout'){
    const prep=!!(camp&&camp.prep);
    for(let i=0;i<9;i++)if(inRect(mx,my,cellRect(i))){if(mode==='sp'&&!campCellOpen(i))return;sel[i/3|0]=i;tone(520,.05,'triangle',.04);return;}
    if(mode==='sp'){
      if(!prep)for(let i=0;i<2;i++)if(inRect(mx,my,OPPB[i])){campStart=Math.max(1,Math.min(campBest,campStart+(i?1:-1)));campFixSel();tone(520,.05,'triangle',.04);return;}
      if(inRect(mx,my,BTN))confirmStart();return;
    }
    for(let i=0;i<2;i++)if(inRect(mx,my,OPPB[i])){nP=Math.max(2,Math.min(MAXP,nP+(i?1:-1)));tone(520,.05,'triangle',.04);return;}
    for(let i=0;i<4;i++)if(i<nP&&inRect(mx,my,SEATB[i])){if(seatCPU[i]){for(let q=0;q<MAXP;q++)seatCPU[q]=true;seatCPU[i]=false;}else seatCPU[i]=true;tone(520,.05,'triangle',.04);return;}
    for(let i=0;i<4;i++)if(inRect(mx,my,TERB[i])){terrain=i;tone(520,.05,'triangle',.04);return;}
    if(inRect(mx,my,BTN))confirmStart();return;
  }
  if(state==='win'){camp=null;campPlan=null;setState('loadout');return;}
  if(state==='paused'){setState(prevState);return;}
  if(e.button>=0&&e.button<=2)mb[e.button]=true;
  syncBtn(e);
});
window.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){if(!fsUp(e))touchUp(e);return;}if(e.button>=0&&e.button<=2)mb[e.button]=false;syncBtn(e);});
/* touches that land in the bars beside the arena (outside the canvas) still drive the controls */
window.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||e.target===cv)return;touchOn=true;audio();touchDown(e);});
window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&e.target!==cv)touchMove(e);});
window.addEventListener('pointercancel',e=>{if(e.pointerType==='touch')touchUp(e);});
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)||(e.ctrlKey&&k!=='control'))e.preventDefault();
  if(!e.repeat){
    audio();
    if(k==='m')muted=!muted;
    if((k==='p'||k==='escape')&&!demo&&(((state==='boss'&&bs&&(bs.phase==='fight'||bs.phase==='intro')))||state==='play'||state==='intro'||state==='clear'||state==='dead')){prevState=state;setState('paused');}
    else if((k==='p'||k==='escape')&&state==='paused')setState(prevState);
    if(k==='enter'&&state==='loadout')confirmStart();
    if(state==='paused'&&prevState==='boss'&&k==='q')bossBack();
    if(k==='escape'&&!demo&&state!=='boss'&&!(state==='paused'&&prevState==='boss')&&(state==='play'||state==='intro'||state==='clear'||state==='paused'||state==='dead'||state==='win')){camp=null;setState('loadout');}
    if((k==='enter'||k===' ')&&demo){exitDemo();return;}
    if(k==='escape'&&state==='loadout'){camp=null;setState('menu');}
    else if(k==='escape'&&state==='menu')startDemo();
    if(state==='menu'){if(k==='v')pickMode(0);if(k==='s')pickMode(1);if(k==='t')tutEnter();if(k==='b')bossOpen();}
    if(state==='bosssel'){if(k==='escape')setState('menu');else if(k==='enter')bossStart(bsSel);}
    if(state==='boss'){if(k==='escape'&&bs&&(bs.phase==='lost'||bs.phase==='won'))bossBack();else if((k==='enter'||k==='r')&&bs&&(bs.phase==='lost'||bs.phase==='won'))bossEndClick();}
    if(state==='tutorial')tutKey(k);
  }
  keys[k]=true;
  if(!e.repeat&&k===' ')triggerDash();
});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mb[0]=mb[1]=mb[2]=false;if(state==='play'){prevState='play';setState('paused');}else if((state==='boss'&&bs&&(bs.phase==='fight'||bs.phase==='intro'))&&bs.phase==='fight'){prevState='boss';setState('paused');}});

/* side mouse buttons: never let the browser navigate */
for(const ev of ['pointerdown','pointerup','mousedown','mouseup','auxclick']){
  window.addEventListener(ev,e=>{
    if(e.button===3||e.button===4){
      e.preventDefault();e.stopPropagation();
    }else if(e.button===1&&e.target===cv)e.preventDefault();
  },{capture:true,passive:false});
}

