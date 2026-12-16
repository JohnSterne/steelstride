// AI duel simulator. Runs headless 1v1 bot rounds (same loadout, sides swapped) of a brain against a baseline.
// Usage: node sim/duel.js <pairs> <brain,brain,...> [baseline=classic]     (pairs=500 -> 1000 duels per brain)
// Example: node sim/duel.js 500 Sniper,Sapper,Ghost,Charger
// Run `node build.js` first. Experimental brains live in the HOOK section below (mkBrain calls).
const fs=require('fs');
const NPAIRS=+process.argv[2]||10, ONLY=process.argv[3]||'';
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
let js=html.match(/<script>([\s\S]*)<\/script>/)[1].replace('"use strict";','');
const noop=()=>{};
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[null]},configurable:true});
global.window={devicePixelRatio:1,addEventListener:noop};global.performance={now:()=>0};global.requestAnimationFrame=noop;
const ctxStub=new Proxy({}, {get:(t,k)=>k==='createRadialGradient'?()=>({addColorStop:noop}):k==='measureText'?()=>({width:40}):noop,set:()=>true});
const cvs={width:0,height:0,getContext:()=>ctxStub,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:960,height:640}),focus:noop,setPointerCapture:noop};
cvs.style={};global.matchMedia=()=>({matches:false});global.CSS={supports:()=>false};global.innerWidth=960;global.innerHeight=640;global.addEventListener=noop;
global.document={getElementById:()=>cvs,createElement:()=>cvs,body:{appendChild:noop},documentElement:{}};
globalThis.seed=1;Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
js=js.replace('/*TESTHOOK*/',`
mkBrain('retreat',{retreat:true});
mkBrain('dDodge',{dashDodge:true});mkBrain('dCover',{dashCover:true});mkBrain('dEngage',{dashEngage:true});
mkBrain('dAll',{dashDodge:true,dashCover:true,dashEngage:true});
mkBrain('mineLay',{mineLayer:true});
mkBrain('noMineLay',{mineLayer:false});
mkBrain('oldSniper',{cdMul:1.1,near:230,far:420});
mkBrain('oldSapper',{cdMul:1.1,near:230,far:420,breakAfter:60});
mkBrain('oldGhost',{cdMul:1.1,near:230,far:420,breakAfter:60,retreat:true});
mkBrain('oldCharger',{cdMul:1.1,near:230,far:420,breakAfter:60,dashFlame:true});
mkBrain('volley',{volley:true});mkBrain('vp70',{volley:true,volleyWin:70});mkBrain('vp100',{volley:true,volleyWin:100});mkBrain('volley45',{volley:true,volleyWin:45});mkBrain('volley12',{volley:true,volleyWin:12});
const _S={dashDodge:true,dashCover:true,dashEngage:true,mineLayer:true,mineBias:true,mineD:380};
mkBrain('prevSniper',Object.assign({cdMul:1.1,near:230,far:420},_S));
mkBrain('prevSapper',Object.assign({cdMul:1.1,near:230,far:420,breakAfter:60},_S));
mkBrain('mineBias',{mineLayer:true,mineBias:true});mkBrain('mineFar',{mineLayer:true,mineBias:true,mineD:380});
mkBrain('brkNow',{breakAfter:0});mkBrain('brk60',{breakAfter:60});mkBrain('brk180',{breakAfter:180});
mkBrain('push120',{push:120});mkBrain('kite',{near:230,far:420});mkBrain('rush',{near:110,far:230});
mkBrain('rapid',{cdMul:1.1});mkBrain('dashFlame',{dashFlame:true});
mkBrain('fast10',{cdMul:1.0});mkBrain('fast08',{cdMul:.8});
mkBrain('rapidKite',{cdMul:1.1,near:230,far:420});
mkBrain('rapidBrk',{cdMul:1.1,breakAfter:60});
mkBrain('rapidKiteBrk',{cdMul:1.1,near:230,far:420,breakAfter:60});
mkBrain('rapidDash',{cdMul:1.1,dashFlame:true});
mkBrain('rapidKiteBrkDash',{cdMul:1.1,near:230,far:420,breakAfter:60,dashFlame:true});
mkBrain('rapidKiteBrkRet',{cdMul:1.1,near:230,far:420,breakAfter:60,retreat:true});mkBrain('thrifty',{cdMul:2.6});
globalThis.__BD=()=>botDashes;
globalThis.__duel=function(a,b,sd){
  seed=sd;nP=2;seatCPU[0]=true;seatCPU[1]=true;terrain=3;target=1;confirmLoadout();
  const sl=[rand()*3|0,3+(rand()*3|0),6+(rand()*3|0)];
  if(process.env.FORCE_SLOT1!==undefined)sl[1]=+process.env.FORCE_SLOT1;
  const M=mechs.filter(m=>m.ai);
  M[0].brain=BR[a];M[1].brain=BR[b];
  for(const m of M){m.slots=sl.slice();m.am=sl.map(k=>WEAPONS[k].ammo);}
  let t=0;const bd0=botDashes;
  while(state!=='clear'&&state!=='win'&&t<6000){tick();t++;}
  const w=state==='clear'||state==='win'?roundWinner:-1;
  const hp=M.map(m=>m.alive?m.hp:0);
  return {w,t,hp,sl,dashes:botDashes-bd0,bl:grid.flat().filter(v=>v===1).length};
};
globalThis.__BR=Object.keys(BR);
`);
(0,eval)(js);
const BASE=process.argv[4]||'classic';const names=__BR.filter(n=>n!==BASE&&n!=='classic'||(n==='classic'&&BASE!=='classic'&&ONLY.split(',').includes('classic'))).filter(n=>ONLY.split(',').includes(n));
const t0=Date.now();
const out={};
for(const v of names){
  let W=0,L=0,D=0,tt=0,n=0,fW=0,fL=0,fn=0,dd=0;
  for(let i=0;i<NPAIRS;i++){
    const sd=1000+i*7;
    for(const sw of [0,1]){
      const r=sw?__duel(BASE,v,sd):__duel(v,BASE,sd),me=sw?1:0;
      if(r.w===me)W++;else if(r.w===1-me)L++;else D++;tt+=r.t;dd+=r.dashes;n++;
      if(r.sl[1]===4){fn++;if(r.w===me)fW++;else if(r.w===1-me)fL++;}
    }
  }
  out[v]={W,L,D,n};
  const pc=(a,b)=>(100*a/Math.max(1,a+b)).toFixed(1)+'%';
  console.log(v.padEnd(10),'W',W,'L',L,'D',D,'/',n,'  win% '+pc(W,L),'  | flame loadouts: W',fW,'L',fL,'win% '+pc(fW,fL),'  | avg round '+(tt/n/60).toFixed(1)+'s  | dashes/round '+(dd/n).toFixed(2));
}
console.log('elapsed s',((Date.now()-t0)/1000).toFixed(1));
