/* ---------- single player campaign: 20 levels, same layouts and enemy ramp as the Tanks game ---------- */
const CAMP_N=20;
/* level at which each weapon (by index) unlocks */
const UNL=[1,3,7,1,12,5,1,9,15];
/* enemies per level */
const CAMP_FOES=[1,1,1,1,2,1,1,1,1,2,1,1,1,1,3,1,1,1,1,3];   /* one enemy per level; squad levels every 5th level, ramping slowly: 2, 2, 3, 3 */
let mode='vs',camp=null,campStart=1,campBest=1,campBot=false,campBotBrain='Sniper';
try{const v=+localStorage.getItem('steelstride_best2');if(v>=1&&v<=CAMP_N)campBest=v;}catch(e){}
const campSave=()=>{try{localStorage.setItem('steelstride_best2',String(campBest));}catch(e){}};
const campD=n=>(n-1)/(CAMP_N-1);
/* Level design. Enemies are exactly the Versus bots (full skill, damage, armour, ammo, random loadout and personality).
   Difficulty comes from how many there are and from their weapon strength. */
const CAMP_T={heal:30};   /* armour repaired per kill */
/* weapons available follow the level you are about to play, not your furthest level */
const campLevelNow=()=>camp&&camp.prep?camp.lv:Math.min(campStart,campBest);
const wUnlocked=(i,lv)=>UNL[i]<=(lv===undefined?campLevelNow():lv);
const campNewWeapons=n=>n>1?UNL.map((u,i)=>u===n?i:-1).filter(i=>i>=0):[];
/* weapon slots in play: level 1 main gun only, level 2 adds the tactical, level 3 on all three (enemies too) */
const campSlotsOn=n=>n<2?1:n<3?2:3;
const campCellOpen=i=>wUnlocked(i)&&(i/3|0)<campSlotsOn(campLevelNow());
/* Enemies are the Versus bots with one change: their weapon strength (damage) climbs linearly from 30% at level 1 to 100% at level 20.
   Every 5th level is a squad level: weaker enemies (60% of that level's strength; 2 on levels 5 and 10, 3 on 15 and 20) arrive together as a team. */
const campSquad=n=>n%5===0;
/* SINGLE PLAYER IS TUNED SEPARATELY FROM VERSUS.
   CBR is the campaign's own copy of the bot brains (taken from the Versus brains when the game loads). Edit CBR / CAMP_LV to change Single Player;
   Versus keeps reading BR and never sees any of this.
   CAMP_LV[n-1] = per-level enemy settings:  dmg = weapon strength, cd = firing cooldown multiplier (1 = same as Versus, above 1 = slower, below 1 = faster),
   hp = armour multiplier, map = the level's own layout (CAMP_MAPS), name, brain = 'classic' (the Default bot), a personality name, or null for a random personality. */
const CBR={};for(const k in BR)CBR[k]=Object.assign({},BR[k]);
const CAMP_LV=Array.from({length:CAMP_N},(_,i)=>{const n=i+1;return {dmg:(.3+.7*(n-1)/(CAMP_N-1))*(campSquad(n)?.6:1),cd:1,hp:n===1?.5:1,brain:n<=3?'classic':null,map:CAMP_MAPS[i],name:CAMP_NAMES[i]};});   /* level 1 enemy has half armour so the opener is quick */
const campCd=n=>CAMP_LV[n-1].cd;
const campDmg=n=>CAMP_LV[n-1].dmg;
function campFixSel(lv){for(let t=0;t<3;t++)if(!wUnlocked(sel[t],lv)){for(let i=t*3;i<t*3+3;i++)if(wUnlocked(i,lv)){sel[t]=i;break;}}}
/* The enemies for a level are rolled once, so the weapon select screen can say what is coming and the level then plays exactly that. */
let campPlan=null;
const campRoster=n=>Array.from({length:CAMP_FOES[n-1]},()=>({slots:[rand()*3|0,3+(rand()*3|0),6+(rand()*3|0)],brain:CAMP_LV[n-1].brain||PERSONAS[rand()*PERSONAS.length|0]}));
const campPlanFor=n=>{if(!campPlan||campPlan.lv!==n)campPlan={lv:n,roster:campRoster(n)};return campPlan;};
const THREATS={
  classic:{name:'Default',col:'#d0d0d0',txt:'No dashes or mines'},
  Sniper:{name:'Sniper',col:'#4fb3ff',txt:'Long range, dodges, mines'},
  Sapper:{name:'Sapper',col:'#ffa530',txt:'Sniper + breaks walls'},
  Ghost:{name:'Ghost',col:'#b98aff',txt:'Evades seekers, breaks walls'},
  Charger:{name:'Charger',col:'#ff5a4a',txt:'Rushes in with flames'}};
function startCampaign(lv){
  campFixSel(lv);
  camp={lv,start:lv,lives:3,deaths:0,prep:false,bonus:false,done:false,t0:frame};
  startMission();
}
function startMission(){
  const n=camp.lv,pick=a=>a[rand()*a.length|0];
  buildLevel(CAMP_LV[n-1].map,((n-1)/2|0)%3);
  mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];dashCd=0;stall=0;stallSig=0;
  hasHuman=!campBot;manual=false;roundWinner=-1;
  slotW=sel.slice();for(let i=0;i<3;i++){ammo[i]=WEAPONS[slotW[i]].ammo;cdT[i]=0;charge[i]=0;}
  const so=campSlotsOn(n);for(let i=so;i<3;i++)ammo[i]=0;
  const p=makeMech(pStart.x,pStart.y,0,campBot);
  p.slots=slotW.slice();p.am=p.slots.map((k,j)=>j<so?WEAPONS[k].ammo:0);p.brain=CBR[campBotBrain]||CBR.classic;
  p.legA=p.tor=Math.atan2(H/2-p.y,W/2-p.x);
  mechs.push(p);player=p;
  camp.total=CAMP_FOES[n-1];
  for(let i=0;i<camp.total;i++)spawnFoe(i);
  setState('intro');
}
function spawnFoe(i){
  const n=camp.lv,p=player,pick=a=>a[rand()*a.length|0];
  const taken=mechs.filter(q=>q.alive).map(q=>({x:q.x,y:q.y}));
  let sp=null;
  const free=eSpots.filter(q=>taken.every(t=>Math.hypot(q.x-t.x,q.y-t.y)>120));
  if(free.length)sp=free[0];
  if(!sp){for(const gap of [220,160,110,80]){for(let k=0;k<200&&!sp;k++){
    const c=2+rand()*20|0,r=2+rand()*12|0,sx=c*T+T/2,sy=r*T+T/2;
    if(grid[r]&&grid[r][c]===0&&Math.hypot(sx-p.x,sy-p.y)>300&&taken.every(q=>Math.hypot(sx-q.x,sy-q.y)>gap))sp={x:sx,y:sy};}
    if(sp)break;}}
  if(!sp)sp={x:W-90,y:90+(i%8)*60};
  const m=makeMech(sp.x,sp.y,1,true);
  const ro=campPlanFor(n).roster[i];
  m.slots=ro.slots.slice();m.am=m.slots.map((k,j)=>j<campSlotsOn(n)?WEAPONS[k].ammo:0);m.brain=CBR[ro.brain];m.cmp=true;
  m.legA=m.tor=Math.atan2(p.y-sp.y,p.x-sp.x);
  m.dmgMul=campDmg(n);m.cdMod=campCd(n);m.hp=m.maxhp=Math.round(100*CAMP_LV[n-1].hp);
  mechs.push(m);
}
const campLeft=()=>mechs.filter(m=>m.alive&&m.team===1).length;
/* called when someone dies during a mission */
function campCheck(){
  if(!player.alive){if(state!=='dead'){roundWinner=-1;setState('dead');}}
  else if(state==='play'&&campLeft()===0){roundWinner=0;setState('clear');}
}
/* after the dead / clear banner */
function campEnd(){
  if(state==='clear'&&roundWinner===0){
    const n=camp.lv;
    campPlan=null;camp.failed=false;camp.bonus=n%5===0&&n<CAMP_N;if(camp.bonus)camp.lives++;
    if(n>=CAMP_N){camp.done=true;matchWon=true;campBest=CAMP_N;campSave();setState('win');return;}
    camp.lv=n+1;if(camp.lv>campBest){campBest=camp.lv;campSave();}
    if(campBot){startMission();return;}
    campFixSel(camp.lv);camp.prep=true;setState('loadout');
  }else{
    camp.deaths++;camp.lives--;
    if(camp.lives<=0){matchWon=false;setState('win');}
    else if(campBot)startMission();
    else{camp.failed=true;campFixSel(camp.lv);camp.prep=true;setState('loadout');}
  }
}
function confirmStart(){
  if(mode==='sp'){if(camp&&camp.prep){camp.prep=false;startMission();}else startCampaign(Math.min(campStart,campBest));}
  else confirmLoadout();
}
