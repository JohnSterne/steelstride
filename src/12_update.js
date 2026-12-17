/* ---------- update ---------- */
function updateWorld(){
  if(state==='play'){
    let sig=0;for(const m of mechs)if(m.alive){sig+=m.hp;if(m.am)for(const v of m.am)sig+=v;}
    if(player&&player.alive)for(const v of ammo)sig+=v;
    if(Math.abs(sig-(stallSig||0))<.01)stall++;else{stall=0;stallSig=sig;}
    if(!hasHuman&&stall>2100){stall=0;roundWinner=-1;setState('clear');}
  }
  for(const m of mechs)if(m.alive&&m.ai)aiMech(m);
  if(player.alive&&!player.ai)playerUpdate();
  const al=mechs.filter(m=>m.alive);
  for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){
    const a=al[i],b=al[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),mm=a.r+b.r;
    if(d<mm&&d>.001){const p=(mm-d)/2/d;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p;resolve(a);resolve(b);}
  }
  for(const m of mechs){if(m.hurt>0)m.hurt--;for(const k in m.fl)if(m.fl[k]>0)m.fl[k]--;}
  for(const b of projs)if(!b.dead)stepProj(b);
  projs=projs.filter(b=>!b.dead);
  for(const m of mines){
    m.age++;
    if(m.fuse>0){m.fuse--;continue;}
    if(m.fuse<0&&m.age>=m.arm)for(const q of mechs)if(q.alive&&q.team!==m.team&&Math.hypot(q.x-m.x,q.y-m.y)<22){m.fuse=0;break;}
  }
  for(const m of mines.filter(m=>m.fuse===0)){mines.splice(mines.indexOf(m),1);blast(m.x,m.y,m.r,m.dmg,m.team,m.terr);}
  if(blocksDirty){renderBlocks();blocksDirty=false;}
  fxUpdate();
}
function fxUpdate(){
  for(const g of ghosts)g.life--;ghosts=ghosts.filter(g=>g.life>0);
  for(const r of rings)r.t++;rings=rings.filter(r=>r.t<r.max);for(const z of zaps)z.t++;zaps=zaps.filter(z=>z.t<z.max);
  for(const e of expl)e.t++;expl=expl.filter(e=>e.t<e.max);
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vx*=.93;p.vy*=.93;p.l--;}parts=parts.filter(p=>p.l>0);
}
function tick(){
  frame++;
  if(demo&&state==='win'){if(++stateT>150)startDemo();return;}
  if(tu.w>=0&&state!=='loadout'&&state!=='tutorial')tu.w=-1;
  if(state==='loadout'){tutSync();tutTick();}else if(state==='tutorial')tutTick();
  if(state==='boss'){bossTick();return;}
  if(state==='title'||state==='menu'||state==='loadout'||state==='paused'||state==='win'||state==='bosssel')return;
  stateT++;
  if(state==='intro'){if(player.alive&&!manual)player.tor=turn(player.tor,Math.atan2(my-player.y,mx-player.x),.1);fxUpdate();if(stateT>=(demo?30:100))setState('play');return;}
  if(state==='play'||state==='dead'||state==='clear')updateWorld();
  if((state==='dead'&&stateT>150)||(state==='clear'&&stateT>140))endRound();
}

