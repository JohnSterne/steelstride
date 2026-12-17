// Versus regression check: 4-player free-for-all rounds, game-chosen random loadouts and personalities. node sim/ffa.js <rounds> <seedBase> <out.json>
// NOMINE=1 leaves the Drop Mine out of the random loadouts.
// NEUTRAL=1 gives every bot the same Classic brain (no personalities).
// Compare win rates with docs/vs-baseline.md after any change that should not touch Versus.
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
let js=html.match(/<script>([\s\S]*)<\/script>/)[1].replace('"use strict";','');
const noop=()=>{};
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[null]},configurable:true});
global.window={devicePixelRatio:1,addEventListener:noop};global.performance={now:()=>0};global.requestAnimationFrame=noop;global.localStorage={getItem:()=>null,setItem:noop};
const ctxStub=new Proxy({}, {get:(t,k)=>k==='createRadialGradient'?()=>({addColorStop:noop}):k==='measureText'?()=>({width:40}):noop,set:()=>true});
const cvs={width:0,height:0,getContext:()=>ctxStub,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:960,height:640}),focus:noop,setPointerCapture:noop};
cvs.style={};global.matchMedia=()=>({matches:false});global.CSS={supports:()=>false};global.innerWidth=960;global.innerHeight=640;global.addEventListener=noop;
global.document={getElementById:()=>cvs,createElement:()=>cvs,body:{appendChild:noop},documentElement:{}};
globalThis.seed=1;Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
if(process.env.NOMINE)js=js.replace('3+(rand()*3|0)','3+(rand()*2|0)');
if(process.env.NEUTRAL)js=js.replace('m.brain=BR[pool[i%pool.length]];','m.brain=BR.classic;');
js=js.replace('/*TESTHOOK*/',`let __ml=0,__mb=0;const _sp=spawn;spawn=function(b){if(b&&b.mine)__ml++;return _sp.apply(this,arguments);};const _bl=blast;blast=function(x,y,r,d,t,te){if(r===70&&te===40)__mb++;return _bl.apply(this,arguments);};
globalThis.__r=function(sd){seed=sd;__ml=0;__mb=0;nP=4;for(let i=0;i<16;i++)seatCPU[i]=true;terrain=3;target=1;confirmLoadout();
 const info=mechs.map(m=>({sl:m.slots.slice(),br:m.brain.label||m.brain.name}));let t=0;while(state!=='clear'&&state!=='win'&&t<9000){tick();t++;}
 return {w:roundWinner,t,info,ml:__ml,mb:__mb};};`);
(0,eval)(js);
const N=+process.argv[2],B=+process.argv[3],out=[];for(let i=0;i<N;i++)out.push(__r(B+i*13));
fs.writeFileSync(process.argv[4],JSON.stringify(out));
