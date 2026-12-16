// Single Player campaign simulator. A bot plays the player's mech so the 20 levels can be balanced without playing them.
// Usage: node sim/campaign.js <mode> <count> <seedBase> <out.json> [strategy=random] [brain=Sniper]
//   mode levels : <count> attempts at each of the 20 levels, in isolation (weapons unlocked for that level, 1 life, no carry-over)
//   mode runs   : <count> full campaign runs (3 lives, +1 life every 5 levels, weapons unlock as the run progresses)
//   strategy    : random (random unlocked weapon per slot, every mission) | meta (strongest unlocked weapon per slot)
// Raw results go to the JSON file; `node sim/campaign_report.js a.json b.json ...` merges files and prints the tables.
// Run `node build.js` first.
const fs=require('fs'),path=require('path');
const MODE=process.argv[2]||'levels',COUNT=+process.argv[3]||10,SB=+process.argv[4]||1,OUT=process.argv[5]||'/tmp/camp.json',STRAT=process.argv[6]||'random',BRAIN=process.argv[7]||'Sniper';
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let js=html.match(/<script>([\s\S]*)<\/script>/)[1].replace('"use strict";','');
const noop=()=>{};
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[null]},configurable:true});
global.window={devicePixelRatio:1,addEventListener:noop};global.performance={now:()=>0};global.requestAnimationFrame=noop;
global.localStorage={getItem:()=>null,setItem:noop};
const ctxStub=new Proxy({}, {get:(t,k)=>k==='createRadialGradient'?()=>({addColorStop:noop}):k==='measureText'?()=>({width:40}):noop,set:()=>true});
const cvs={width:0,height:0,getContext:()=>ctxStub,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:960,height:640}),focus:noop,setPointerCapture:noop};
cvs.style={};global.matchMedia=()=>({matches:false});global.CSS={supports:()=>false};global.innerWidth=960;global.innerHeight=640;global.addEventListener=noop;
global.document={getElementById:()=>cvs,createElement:()=>cvs,body:{appendChild:noop},documentElement:{}};
globalThis.seed=1;Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function patch(a,b){if(js.split(a).length!==2)throw new Error('patch anchor not unique: '+a.slice(0,50));js=js.replace(a,b);}
/* damage attribution: every projectile and mine carries the index of the weapon that made it */
patch("mines.push({x:b.tx,y:b.ty,age:0,arm:20,team:b.team,","mines.push({wp:b.wp,x:b.tx,y:b.ty,age:0,arm:20,team:b.team,");
patch("mines.splice(mines.indexOf(m),1);blast(m.x,m.y,m.r,m.dmg,m.team,m.terr);","mines.splice(mines.indexOf(m),1);__cx=m.wp;blast(m.x,m.y,m.r,m.dmg,m.team,m.terr);");
js=js.replace('/*TESTHOOK*/',`
let __cx=9;const DD=new Array(10).fill(0),DT=new Array(10).fill(0),KILL=new Array(10).fill(0);
const _fw=fireWeapon;fireWeapon=function(m,w,chg,ang){__cx=WEAPONS.indexOf(w);_fw(m,w,chg,ang);};
const _sp=spawn;spawn=function(o){if(o.wp===undefined)o.wp=__cx;return _sp(o);};
const _st=stepProj;stepProj=function(b){__cx=b.wp===undefined?9:b.wp;_st(b);};
const _h=hurt;hurt=function(m,d){if(m.alive&&d>0){(m.team===0?DT:DD)[__cx]+=Math.min(d,m.hp);const was=m.alive;_h(m,d);if(was&&!m.alive&&m.team===1)KILL[__cx]++;return;}_h(m,d);};
let __strat='${STRAT}';
const META=[[0,1,2],[5,3,4],[8,7,6]];
function __pickLoadout(){
  const lv=camp.lv;
  for(let t=0;t<3;t++){
    const un=[t*3,t*3+1,t*3+2].filter(i=>UNL[i]<=lv);
    sel[t]=__strat==='meta'?META[t].find(i=>UNL[i]<=lv):un[rand()*un.length|0];
  }
}
const _sm=startMission;startMission=function(){__pickLoadout();_sm();};
campBot=true;campBotBrain='${BRAIN}';Object.assign(CAMP_T,JSON.parse(process.env.CAMPT||'{}'));
function __play(cap){
  let t=0;DD.fill(0);DT.fill(0);KILL.fill(0);
  while(state!=='clear'&&state!=='dead'&&state!=='win'&&t<cap){__cx=9;tick();t++;for(let i=0;i<3;i++)ammo[i]=player.am[i];}
  const timeout=t>=cap&&state!=='clear'&&state!=='dead';
  const win=state==='clear'&&roundWinner===0;
  return {win,timeout,t,hp:player.alive?Math.round(player.hp):0,left:campLeft(),foes:camp.total,
    dealt:DD.map(Math.round),taken:DT.map(Math.round),kills:KILL.slice(),loadout:sel.slice(),
    brains:mechs.filter(m=>m.team===1).reduce((o,m)=>{o[m.brain.label||m.brain.name]=(o[m.brain.label||m.brain.name]||0)+1;return o;},{})};
}
globalThis.__level=function(L,sd){
  seed=sd;campPlan=null;campBest=L;camp={lv:L,start:L,lives:99,deaths:0,prep:false,bonus:false,done:false};
  startMission();return Object.assign({lv:L},__play(9000));
};
globalThis.__run=function(sd){
  seed=sd;campPlan=null;campBest=1;camp={lv:1,start:1,lives:3,deaths:0,prep:false,bonus:false,done:false};
  const att=[];startMission();
  for(let guard=0;guard<80&&state!=='win';guard++){
    const lv=camp.lv,r=__play(9000);att.push({lv,win:r.win,t:r.t,hp:r.hp,taken:r.taken,dealt:r.dealt});
    if(!r.win&&!(state==='dead')){state='dead';roundWinner=-1;}
    campEnd();
  }
  return {att,done:camp.done,reached:camp.lv,deaths:camp.deaths,lives:camp.lives};
};
`);
(0,eval)(js);
const t0=Date.now(),res=[];
if(MODE==='levels'){
  const LVS=(process.env.LV||'1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20').split(',').map(Number);
  for(const L of LVS)for(let i=0;i<COUNT;i++)res.push(__level(L,SB*100000+L*1000+i));
}else{
  for(let i=0;i<COUNT;i++)res.push(__run(SB*100000+i));
}
fs.writeFileSync(OUT,JSON.stringify({mode:MODE,strat:STRAT,brain:BRAIN,res}));
console.log(MODE,'done',res.length,'in',((Date.now()-t0)/1000).toFixed(1)+'s');
