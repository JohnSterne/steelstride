/* ---------- mechs ---------- */
function makeMech(x,y,team,ai){
  return {x,y,r:15,legA:0,tor:0,phase:0,hp:100,maxhp:100,alive:true,team,ai:!!ai,armR:true,fl:{},hurt:0,side:0,dmgMul:1,
    cdE:[40+rand()*40,80+rand()*60,150+rand()*100],slots:[0,3,6],pd:-1,strafe:rand()<.5?1:-1,aimErr:0,t:0,stuck:0,ox:x,oy:y,moving:0,wary:false,waryT:0};
}
function startRound(){
  let lay;do{lay=rand()*LAY.length|0;}while(lay===lastLay);lastLay=lay;loadLevel(lay,terrain===3?(rand()*3|0):terrain);
  mechs=[];projs=[];mines=[];expl=[];parts=[];ghosts=[];rings=[];zaps=[];dashCd=0;
  hasHuman=false;for(let i=0;i<nP;i++)if(!seatCPU[i])hasHuman=true;
  slotW=sel.slice();for(let i=0;i<3;i++){ammo[i]=WEAPONS[slotW[i]].ammo;cdT[i]=0;charge[i]=0;}
  manual=false;player=null;
  const spots=[{x:pStart.x,y:pStart.y},...eSpots.map(q=>({x:q.x,y:q.y}))];
  {const n=Math.min(nP,spots.length);for(let i=n-1;i>0;i--){const j=rand()*(i+1)|0;[spots[i],spots[j]]=[spots[j],spots[i]];}}   /* Versus: seats get shuffled start spots each round */
  for(let i=0;i<nP;i++){
    let sp=spots[i];
    if(!sp){for(const gap of [260,200,150,110,80]){for(let k=0;k<160&&!sp;k++){const c=2+rand()*20|0,r=2+rand()*12|0,sx=c*T+T/2,sy=r*T+T/2;if(grid[r]&&grid[r][c]===0&&spots.every(q=>Math.hypot(sx-q.x,sy-q.y)>gap)){sp={x:sx,y:sy};break;}}if(sp)break;}}
    if(!sp)sp={x:W-90,y:90+i*70};
    spots[i]=sp;
    const cpu=seatCPU[i],m=makeMech(sp.x,sp.y,i,cpu);
    m.legA=m.tor=Math.atan2(H/2-sp.y,W/2-sp.x);
    if(cpu)m.slots=[rand()*3|0,3+(rand()*3|0),6+(rand()*3|0)];
    else player=m;
    m.am=m.slots.map(k=>WEAPONS[k].ammo);m.brain=BR.classic;
    mechs.push(m);
  }
  {const pool=PERSONAS.slice();for(let i=pool.length-1;i>0;i--){const j=rand()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]];}
    mechs.forEach((m,i)=>{m.brain=BR[pool[i%pool.length]];});}
  if(!player){player=makeMech(pStart.x,pStart.y,-1,false);player.alive=false;}
  setState('intro');
}
function endRound(){
  if(camp){campEnd();return;}
  let best=-1;for(let i=0;i<nP;i++)if(score[i]>=target&&(best<0||score[i]>score[best]))best=i;
  if(best>=0){matchWinner=best;matchWon=hasHuman&&mechs.some(m=>m.team===best&&!m.ai);setState('win');}
  else{round++;startRound();}
}
function setState(s){state=s;stateT=0;}
const foes=()=>mechs.filter(m=>m.alive&&m.ai);

