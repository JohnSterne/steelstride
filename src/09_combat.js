/* ---------- combat ---------- */
function muz(m,k){const o=OFS[k],c=Math.cos(m.tor),s=Math.sin(m.tor);return [m.x+c*o[0]-s*o[1],m.y+s*o[0]+c*o[1]];}
function spawn(o){o.dead=false;o.age=0;projs.push(o);return o;}
function spark(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=rand()*TAU,v=(.4+rand())*sp;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:14+rand()*18,c:cols[rand()*cols.length|0]});}}
function fxBoom(x,y,r){expl.push({x,y,t:0,max:30,r});boom(.22,.5);spark(x,y,18,['#ffe08a','#ff8a2a','#444','#222'],3);scorch(x,y,r*.7,.35);}
function hurt(m,d){
  if(!m.alive||d<=0)return;if(m.guard){d=m.guard(m,d);if(d<=0)return;}m.hp-=d;m.hurt=5;
  if(m.hp<=0){
    m.alive=false;if(m.onDeath)m.onDeath(m);fxBoom(m.x,m.y,52);spark(m.x,m.y,30,['#ffb347','#888','#222','#c2492f'],4);scorch(m.x,m.y,40,.6);
    if(camp){if(m.team===1&&player.alive&&CAMP_T.heal>0)player.hp=Math.min(player.maxhp,player.hp+CAMP_T.heal);if(state==='play'||state==='clear')campCheck();}
    else if(state==='play'){const al=mechs.filter(q=>q.alive);if(al.length<=1){roundWinner=al.length?al[0].team:-1;if(roundWinner>=0)score[roundWinner]++;setState('clear');}}
  }
}
function destroyBlock(c,r){
  grid[r][c]=0;bhp[r][c]=0;const x=c*T+T/2,y=r*T+T/2;
  spark(x,y,20,[['#a9a89e','#74736a','#6aa84f'],['#7e8791','#58606a','#c9a227'],['#c4e6f6','#86bcd9','#ffffff']][curTheme],3.4);
  scorch(x,y,26,.3);boom(.14,.3);
}
function damageBlock(c,r,d){
  if(grid[r]&&grid[r][c]===1){bhp[r][c]-=d;blocksDirty=true;if(bhp[r][c]<=0)destroyBlock(c,r);}
}
function hitTerrain(x,y,rad,dmg){
  const c0=Math.floor((x-rad)/T),c1=Math.floor((x+rad)/T),r0=Math.floor((y-rad)/T),r1=Math.floor((y+rad)/T);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    if(r<0||c<0||r>=worldR||c>=worldC||grid[r][c]!==1)continue;
    const nx=clamp(x,c*T,c*T+T),ny=clamp(y,r*T,r*T+T),d=Math.hypot(x-nx,y-ny);
    if(d<=rad)damageBlock(c,r,dmg*(1-.5*d/rad));
  }
}
function blast(x,y,r,dmg,team,terr){
  fxBoom(x,y,r*1.1);if(terr)hitTerrain(x,y,r,terr);
  for(const mn of mines)if(mn.fuse<0&&Math.hypot(mn.x-x,mn.y-y)<r*.9)mn.fuse=8+(rand()*8|0);
  for(const m of mechs){if(!m.alive||m.team===team)continue;const d=Math.hypot(m.x-x,m.y-y),R=r+m.r*.6;if(d<R)hurt(m,dmg*(1-.5*clamp(d/R,0,1)));}
}
function fireWeapon(m,w,chg,ang){
  const mul=m.dmgMul,team=m.team;
  switch(w.kind){
  case 'bolt':{
    const k=w.mount,[x,y]=muz(m,k),a=m.tor+(w.spread?(rand()-.5)*2*w.spread:0);
    spawn({type:'bolt',x,y,vx:Math.cos(a)*w.spd,vy:Math.sin(a)*w.spd,dmg:w.dmg*mul,team,col:w.col,len:w.len,life:140,blast:0,small:1,sa:w.sa,wd:w.wd,ol:w.ol});
    m.fl[k]=4;tone(w.dmg>10?160:w.cd<6?260:210,.07,'square',.03,90);break;}
  case 'rocket':{
    for(const k of ['shL','shR']){const [x,y]=muz(m,k);spawn({type:'rocket',x,y,vx:Math.cos(m.tor)*w.spd,vy:Math.sin(m.tor)*w.spd,dmg:w.dmg*mul,blast:w.blast,terr:6,team,life:140});m.fl[k]=5;}
    tone(300,.18,'sawtooth',.035,120);break;}
  case 'flame':{
    m.side^=1;const k=m.side?'shL':'shR',[x,y]=muz(m,k),a=m.tor+(rand()-.5)*.32;
    spawn({type:'flame',x,y,vx:Math.cos(a)*6,vy:Math.sin(a)*6,dmg:w.dmg*mul,team,life:27,hit:new Set(),ai:!!m.ai});m.fl[k]=3;
    if(frame%6===0)tone(90+rand()*40,.08,'sawtooth',.03);break;}
  case 'mine':{
    const [x,y]=muz(m,'armR'),a=ang!==undefined?ang:m.tor,d=clamp(chg>0?chg:220,70,420);
    let tx=clamp(m.x+Math.cos(a)*d,T+8,worldW-T-8),ty=clamp(m.y+Math.sin(a)*d,T+8,worldH-T-8);
    for(let k=0;k<40&&tileAt(tx,ty)!==0;k++){tx-=Math.cos(a)*10;ty-=Math.sin(a)*10;}
    if(tileAt(tx,ty)!==0){tx=m.x;ty=m.y;}
    const dist=Math.hypot(tx-x,ty-y);
    spawn({type:'lob',mine:1,sx:x,sy:y,tx,ty,x,y,z:0,ft:Math.max(20,dist/7|0),dmg:w.dmg*mul,blast:w.blast,team,hp:99,maxhp:99,hit:0});
    tone(160,.14,'triangle',.07,70);break;}
  case 'seeker':{
    m.side^=1;const k=m.side?'shL':'shR',[x,y]=muz(m,k);
    spawn({type:'seeker',x,y,a:m.tor,sx:x,sy:y,spd:4.2,dmg:w.dmg*mul,blast:w.blast,team,life:320,z:0,hp:5,maxhp:5,hit:0});m.fl[k]=6;
    tone(500,.25,'sawtooth',.04,220);break;}
  case 'lob':{
    const [x,y]=muz(m,'armR'),d=lerp(130,560,clamp((chg-8)/(SAFE-8),0,1));
    const tx=clamp(m.x+Math.cos(m.tor)*d,T+8,worldW-T-8),ty=clamp(m.y+Math.sin(m.tor)*d,T+8,worldH-T-8),dist=Math.hypot(tx-x,ty-y);
    spawn({type:'lob',sx:x,sy:y,tx,ty,x,y,z:0,ft:Math.max(24,Math.round(dist/8.1)),dmg:w.dmg*mul,blast:w.blast,team,hp:5,maxhp:5,hit:0});m.fl.armR=7;
    tone(110,.3,'square',.07,50);boom(.12,.25);break;}
  case 'arcbolt':{
    const [x,y]=muz(m,'armR'),cf=clamp((chg-8)/(SAFE-8),0,1);
    spawn({type:'bolt',x,y,vx:Math.cos(m.tor)*w.spd,vy:Math.sin(m.tor)*w.spd,dmg:w.dmg*mul*(1+cf*.5625),col:'#7fe9ff',team,len:16,big:1,life:200,range:1e9,trav:0,blast:0});m.fl.armR=7;
    tone(700,.25,'sawtooth',.05,180);break;}
  }
}
function blowArm(p){
  p.armR=false;const [x,y]=muz(p,'armR');fxBoom(x,y,34);spark(x,y,20,['#ffd45a','#888','#333'],4);hurt(p,12);boom(.25,.5);
}

function nearestFoe(x,y,team){let b=null,bd=1e9;for(const m of mechs){if(!m.alive||m.team===team)continue;const d=Math.hypot(m.x-x,m.y-y);if(d<bd){bd=d;b=m;}}return b;}

function stepProj(b){
  b.age++;
  if(b.type==='lob'){
    if(b.hit>0)b.hit--;const p=b.age/b.ft;b.x=lerp(b.sx,b.tx,Math.min(p,1));b.y=lerp(b.sy,b.ty,Math.min(p,1));b.z=Math.sin(Math.PI*Math.min(p,1))*64;
    if(p>=1){b.dead=true;if(b.mine){mines.push({x:b.tx,y:b.ty,age:0,arm:MINE_ARM,team:b.team,dmg:b.dmg,r:b.blast,terr:40,fuse:-1});spark(b.tx,b.ty,6,['rgba(200,190,170,.7)','rgba(150,150,140,.6)'],1.6);tone(130,.08,'triangle',.05,60);}else blast(b.tx,b.ty,b.blast,b.dmg,b.team);}return;
  }
  if(b.type==='seeker'){
    const tg=nearestFoe(b.x,b.y,b.team);
    if(Math.hypot(b.x-b.sx,b.y-b.sy)>=80&&tg)b.a=turn(b.a,Math.atan2(tg.y-b.y,tg.x-b.x),.07);
    const sp=b.spd;b.x+=Math.cos(b.a)*sp;b.y+=Math.sin(b.a)*sp;
    b.z=14+10*Math.sin(b.age/8);b.life--;if(b.hit>0)b.hit--;
    if(b.age%2===0)parts.push({x:b.x,y:b.y-b.z,vx:0,vy:0,l:12,c:'rgba(220,220,220,.8)'});
    if(b.x<T||b.y<T||b.x>worldW-T||b.y>worldH-T){b.x=clamp(b.x,T,worldW-T);b.y=clamp(b.y,T,worldH-T);}
    if(tg&&Math.hypot(tg.x-b.x,tg.y-b.y)<tg.r+6){b.dead=true;blast(b.x,b.y,b.blast,b.dmg,b.team);}
    else if(b.life<=0){b.dead=true;blast(b.x,b.y,b.blast,b.dmg,b.team);}
    return;
  }
  if(b.type==='flame'){
    b.x+=b.vx;b.y+=b.vy;b.life--;if(b.life<=0||bulletSolid(b.x,b.y)){b.dead=true;if(b.life>0){const fc=Math.floor(b.x/T),fr=Math.floor(b.y/T);damageBlock(fc,fr,6);damageBlock(fc+1,fr,1.5);damageBlock(fc-1,fr,1.5);damageBlock(fc,fr+1,1.5);damageBlock(fc,fr-1,1.5);spark(b.x,b.y,3,['#ff8a2a','#ffd45a','#ff5a1a'],2);}return;}
    for(const m of mechs){if(!m.alive||m.team===b.team||b.hit.has(m))continue;if(Math.hypot(m.x-b.x,m.y-b.y)<m.r+7){b.hit.add(m);hurt(m,b.dmg);spark(b.x,b.y,2,['#ff8a2a','#ffd45a'],1.5);}}
    /* bots can burn incoming Seekers and Rail Lance shells out of the air (players cannot, yet) */
    if(b.ai)for(const k of projs){
      if((k.type!=='seeker'&&k.type!=='lob')||k.mine||k.dead||k.team===b.team||(b.hp2&&b.hp2.has(k)))continue;
      if(Math.hypot(k.x-b.x,(k.y-k.z)-b.y)<16){
        (b.hp2=b.hp2||new Set()).add(k);k.hp-=FLAME_SA;k.hit=4;spark(k.x,k.y-k.z,3,['#ff8a2a','#ffd45a'],1.5);
        if(k.hp<=0){k.dead=true;expl.push({x:k.x,y:k.y-k.z,t:0,max:18,r:26});spark(k.x,k.y-k.z,10,['#ffb84a','#ddd','#555'],3);boom(.1,.25);}
      }
    }
    return;
  }
  const sp=Math.hypot(b.vx,b.vy),n=Math.ceil(sp/3);
  for(let i=0;i<n&&!b.dead;i++){
    const ox=b.x,oy=b.y;b.x+=b.vx/n;b.y+=b.vy/n;
    if(b.range!==undefined){b.trav+=sp/n;if(b.trav>=b.range){b.dead=true;spark(b.x,b.y,6,['#7fe9ff','#fff'],2);break;}}
    const phasing=b.big&&b.range!==undefined&&!b.shard,solidNow=bulletSolid(b.x,b.y);
    if(phasing&&solidNow){
      if(tileAt(b.x,b.y)===3||(b.pd||0)>T*3+4){b.dead=true;spark(ox,oy,6,['#7fe9ff','#fff'],2);break;}
      if(!b.ph){b.ph=1;b.ex=ox;b.ey=oy;b.pd=0;spark(ox,oy,10,['#7fe9ff','#fff'],3);tone(620,.08,'sawtooth',.04,100);}
      b.pd+=sp/n;if(b.age%2===0&&i===0)parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,l:10,c:'rgba(160,240,255,.9)'});
    }else if(phasing&&b.ph){b.ph=0;emerge(b,sp);b.dead=true;break;}
    else if(solidNow){b.dead=true;if(b.blast>0)blast(ox,oy,b.blast,b.dmg,b.team,b.terr);else{spark(ox,oy,4,[b.col||'#ddd','#fff'],1.6);}break;}
    for(const m of mechs){
      if(!m.alive||m.team===b.team)continue;
      if(Math.hypot(m.x-b.x,m.y-b.y)<m.r+3){
        b.dead=true;if(b.blast>0)blast(b.x,b.y,b.blast,b.dmg,b.team,b.terr);else{hurt(m,b.dmg);spark(b.x,b.y,b.big?10:4,[b.col||'#fff','#fff'],2);tone(380,.04,'triangle',.02,200);}
        break;
      }
    }
    if(!b.dead&&b.small){
      for(const k of projs){
        if((k.type!=='seeker'&&k.type!=='lob')||k.mine||k.dead||k.team===b.team)continue;
        if(Math.hypot(k.x-b.x,(k.y-k.z)-b.y)<14){
          b.dead=true;k.hp-=(b.sa||b.dmg);k.hit=4;spark(k.x,k.y-k.z,4,['#fff','#ffd45a'],2);tone(520,.04,'square',.025,260);
          if(k.hp<=0){k.dead=true;expl.push({x:k.x,y:k.y-k.z,t:0,max:18,r:26});spark(k.x,k.y-k.z,14,['#ffb84a','#ddd','#555'],3);boom(.1,.25);}
          break;
        }
      }
    }
    if(!b.dead&&b.type==='rocket'&&b.age%2===0)parts.push({x:b.x,y:b.y,vx:0,vy:0,l:10,c:'rgba(255,170,70,.8)'});
  }
  if(!b.dead&&b.type!=='flame'){b.life--;if(b.life<=0)b.dead=true;}
}

function emerge(b,sp){
  const ux=b.vx/sp,uy=b.vy/sp,x=b.x,y=b.y,ox=b.ex,oy=b.ey;
  const rest=Math.max(130,b.range-b.trav),base=Math.atan2(uy,ux);
  for(const off of [-.42,0,.42]){
    const a=base+off;
    spawn({type:'bolt',x,y,vx:Math.cos(a)*9,vy:Math.sin(a)*9,dmg:b.dmg*.5,team:b.team,col:'#9ff4ff',len:12,life:120,range:rest,trav:0,blast:0,shard:1});
  }
  const pts=[[ox,oy]],L=Math.hypot(x-ox,y-oy),n=Math.max(4,Math.round(L/10));
  for(let i=1;i<n;i++){const f=i/n,j=(Math.random()-.5)*16;pts.push([ox+(x-ox)*f-uy*j,oy+(y-oy)*f+ux*j]);}
  pts.push([x,y]);zaps.push({pts,t:0,max:14});
  spark(x,y,14,['#7fe9ff','#fff','#c8fbff'],4);rings.push({x,y,t:0,max:12,r:22,a:.6});
  tone(900,.12,'sawtooth',.05,120);boom(.06,.2);
}
