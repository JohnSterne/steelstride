/* ---------- input ---------- */
function pos(e){const r=cv.getBoundingClientRect(),nx=(e.clientX-r.left)*W/r.width,ny=(e.clientY-r.top)*H/r.height;if(Math.hypot(nx-mx,ny-my)>2)manual=false;mx=nx;my=ny;}
function confirmLoadout(){score=new Array(MAXP).fill(0);round=0;lastLay=-1;startRound();}
/* Home screen: a silent, endless 4-bot free-for-all. Menu settings are saved and restored around it. */
function startDemo(){
  if(!demo){demoSaved={nP,seatCPU:seatCPU.slice(),terrain,target};demo=true;}
  nP=4;for(let i=0;i<4;i++)seatCPU[i]=true;terrain=3;target=3;confirmLoadout();
}
function exitDemo(){
  demo=false;if(demoSaved){nP=demoSaved.nP;for(let i=0;i<4;i++)seatCPU[i]=demoSaved.seatCPU[i];terrain=demoSaved.terrain;target=demoSaved.target;}
  mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];setState('loadout');
}
cv.addEventListener('pointermove',pos);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  pos(e);audio();cv.focus();try{cv.setPointerCapture(e.pointerId);}catch(_){}
  if(demo){exitDemo();return;}
  if(state==='loadout'){
    for(let i=0;i<9;i++)if(inRect(mx,my,cellRect(i))){sel[i/3|0]=i;tone(520,.05,'triangle',.04);return;}
    for(let i=0;i<2;i++)if(inRect(mx,my,OPPB[i])){nP=Math.max(2,Math.min(MAXP,nP+(i?1:-1)));tone(520,.05,'triangle',.04);return;}
    for(let i=0;i<4;i++)if(i<nP&&inRect(mx,my,SEATB[i])){if(seatCPU[i]){for(let q=0;q<MAXP;q++)seatCPU[q]=true;seatCPU[i]=false;}else seatCPU[i]=true;tone(520,.05,'triangle',.04);return;}
    for(let i=0;i<4;i++)if(inRect(mx,my,TERB[i])){terrain=i;tone(520,.05,'triangle',.04);return;}
    if(inRect(mx,my,BTN))confirmLoadout();return;
  }
  if(state==='win'){setState('loadout');return;}
  if(state==='paused'){setState(prevState);return;}
  if(e.button>=0&&e.button<=2)mb[e.button]=true;
});
window.addEventListener('pointerup',e=>{if(e.button>=0&&e.button<=2)mb[e.button]=false;});
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)||(e.ctrlKey&&k!=='control'))e.preventDefault();
  if(!e.repeat){
    audio();
    if(k==='m')muted=!muted;
    if((k==='p'||k==='escape')&&!demo&&(state==='play'||state==='intro'||state==='clear')){prevState=state;setState('paused');}
    else if((k==='p'||k==='escape')&&state==='paused')setState(prevState);
    if(k==='enter'&&state==='loadout')confirmLoadout();
    if(k==='escape'&&!demo&&(state==='play'||state==='intro'||state==='clear'||state==='paused'||state==='win')){setState('loadout');}
    if((k==='enter'||k===' ')&&demo){exitDemo();return;}
    if(k==='escape'&&state==='loadout')startDemo();
  }
  keys[k]=true;
  if(!e.repeat&&DASHK.has(k)){if(frame-(lastTap[k]===undefined?-99:lastTap[k])<=16){triggerDash();lastTap[k]=-99;}else lastTap[k]=frame;}
});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mb[0]=mb[1]=mb[2]=false;if(state==='play'){prevState='play';setState('paused');}});

/* side mouse buttons: never let the browser navigate */
for(const ev of ['pointerdown','pointerup','mousedown','mouseup','auxclick']){
  window.addEventListener(ev,e=>{
    if(e.button===3||e.button===4){
      e.preventDefault();e.stopPropagation();
    }else if(e.button===1&&e.target===cv)e.preventDefault();
  },{capture:true,passive:false});
}

