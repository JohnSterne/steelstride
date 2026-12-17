/* ---------- drawing ---------- */
function outlined(txt,x,y,size,fill,align){
  ctx.font=`800 ${size}px "Trebuchet MS","Segoe UI",system-ui,sans-serif`;ctx.textAlign=align||'center';ctx.textBaseline='middle';
  ctx.lineWidth=Math.max(3,size/7);ctx.strokeStyle='rgba(40,20,0,.85)';ctx.lineJoin='round';ctx.strokeText(txt,x,y);ctx.fillStyle=fill||'#fff4d6';ctx.fillText(txt,x,y);
}
/* AI personality colours (classic is the grey one) */
const AICOL={Default:'#d0d0d0',Sniper:'#4fb3ff',Sapper:'#ffa530',Ghost:'#b98aff',Charger:'#ff5a4a'};
/* look only - hit boxes and stats are unchanged */
const AIDES={Default:7,Sniper:6,Sapper:11,Ghost:8,Charger:5};   /* Warden, Striker, Bulwark, Phantom, Tank */
const AIBODY={Default:'#d8b45a',Sniper:'#2f6fd0',Sapper:'#1f9a8a',Ghost:'#5b3d8f',Charger:'#c2492f'};
const aiCol=m=>m.ai&&m.brain?AICOL[m.brain.label]:null;
/* chassis designs: body w/h, shoulder pod size, arm length */
const DESIGNS=[{n:'Standard',bw:28,bh:24,pw:17,ph:10,al:22},{n:'Heavy',bw:34,bh:28,pw:20,ph:13,al:20},{n:'Scout',bw:22,bh:18,pw:12,ph:7,al:24},{n:'Lancer',bw:24,bh:20,pw:14,ph:8,al:32},{n:'Brawler',bw:32,bh:26,pw:22,ph:14,al:16},
  {n:'Tank',bw:36,bh:30,pw:22,ph:14,al:18,r:12,vis:'dome',plates:1},
  {n:'Striker',bw:24,bh:20,pw:13,ph:8,al:26,r:2,vis:'slit',fin:1},
  {n:'Warden',bw:30,bh:26,pw:18,ph:12,al:22,r:13,vis:'dome',plates:1,ant:1},
  {n:'Phantom',bw:21,bh:17,pw:11,ph:7,al:28,r:6,vis:'slit',ant:1,fin:1},
  {n:'Titan',bw:40,bh:32,pw:26,ph:16,al:20,r:4,vis:'twin',plates:1,spike:1},
  {n:'Hornet',bw:20,bh:20,pw:12,ph:8,al:20,r:9,vis:'twin',spike:1,fin:1},
  {n:'Bulwark',bw:34,bh:24,pw:20,ph:12,al:24,r:2,vis:'slit',plates:1},
  {n:'Dragoon',bw:28,bh:22,pw:16,ph:10,al:26,r:8,vis:'dome',ant:1,spike:1}];
function drawMech(m,alpha){
  const ac=aiCol(m),D=DESIGNS[m.design!==undefined?m.design:(ac?AIDES[m.brain.label]:9)||0]   /* human players: Titan */;
  const bx=-D.bw/2-1,by=-D.bh/2;
  const base=m.col||(ac&&AIBODY[m.brain.label])||SEATC[m.team]||'#c2492f',dark='#2a3038',mid='#4b535c';
  ctx.save();ctx.translate(m.x,m.y);if(alpha!==undefined)ctx.globalAlpha=alpha;
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(6,8,24,18,m.legA,0,TAU);ctx.fill();
  ctx.save();ctx.rotate(m.legA);{const k=m.ls||1.3;ctx.scale(k,k);}   /* legs 130% */
  const s=Math.sin(m.phase)*7;
  ctx.fillStyle=mid;rr(ctx,-4,-9,8,18,2);ctx.fill();
  for(const side of [-1,1]){
    const fxp=side<0?s:-s,fy=side*11;
    ctx.strokeStyle=dark;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,side*5);ctx.lineTo(fxp,fy);ctx.stroke();
    ctx.fillStyle='#59616b';rr(ctx,fxp-10,fy-5,20,10,3);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.5;ctx.stroke();
  }
  ctx.restore();
  ctx.rotate(m.tor);{const k=m.ts||.75;ctx.scale(k,k);}   /* torso 75% */
  const rec=k=>m.fl[k]>0?-2:0;
  for(const [sy,k] of [[-1,'shL'],[1,'shR']]){
    ctx.fillStyle=shade(base,-35);rr(ctx,-3,sy<0?by-D.ph-2:-by+2,D.pw,D.ph,3);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.3;ctx.stroke();
    ctx.fillStyle='#111';ctx.beginPath();ctx.arc(11,sy*19-2,1.9,0,TAU);ctx.arc(11,sy*19+2,1.9,0,TAU);ctx.fill();
  }
  if(D.fin){ctx.fillStyle=shade(base,-30);ctx.beginPath();ctx.moveTo(bx+2,-6);ctx.lineTo(bx-11,0);ctx.lineTo(bx+2,6);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.3;ctx.stroke();}
  if(D.ant){ctx.strokeStyle='#222';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx+5,-D.bh/2+4);ctx.lineTo(bx-12,-D.bh/2-6);ctx.stroke();ctx.fillStyle='#f5d34a';ctx.beginPath();ctx.arc(bx-12,-D.bh/2-6,2,0,TAU);ctx.fill();}
  ctx.fillStyle=base;rr(ctx,bx,by,D.bw,D.bh,D.r===undefined?7:D.r);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1.6;ctx.stroke();
  if(D.plates){ctx.fillStyle=shade(base,-25);for(const sy of [-1,1]){rr(ctx,bx+4,sy<0?by-2:-by-2,D.bw-10,4,2);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.stroke();}}
  if(D.spike){ctx.fillStyle=shade(base,-40);for(const sy of [-1,1]){ctx.beginPath();ctx.moveTo(bx+D.bw-4,sy*(D.bh/2-3));ctx.lineTo(bx+D.bw+8,sy*(D.bh/2-1));ctx.lineTo(bx+D.bw-4,sy*(D.bh/2+3));ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.stroke();}}
  ctx.fillStyle=ac||shade(base,25);rr(ctx,-10,-D.bh/2+4,10,D.bh-8,3);ctx.fill();
  ctx.fillStyle='rgba(170,225,255,.92)';
  if(D.vis==='slit')rr(ctx,3,-2.5,12,5,2);else if(D.vis==='twin'){rr(ctx,4,-7,9,5,2);ctx.fill();ctx.stroke();rr(ctx,4,2,9,5,2);}else if(D.vis==='dome'){ctx.beginPath();ctx.arc(8,0,6.5,0,TAU);}else rr(ctx,3,-5.5,11,11,3);
  ctx.fill();ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle=mid;rr(ctx,4+rec('armL'),by-3,D.al,8,2);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1.3;ctx.stroke();
  ctx.fillStyle='#14181d';rr(ctx,4+D.al+2+rec('armL'),by-1.5,9,5,1);ctx.fill();
  if(m.armR){ctx.fillStyle=mid;rr(ctx,4+rec('armR'),-by-5,D.al,8,2);ctx.fill();ctx.stroke();ctx.fillStyle='#14181d';rr(ctx,4+D.al+2+rec('armR'),-by-3.5,9,5,1);ctx.fill();}
  else{ctx.fillStyle='#2b2220';rr(ctx,4,7,8,8,2);ctx.fill();if(frame%4===0)parts.push({x:m.x+Math.cos(m.tor)*10-Math.sin(m.tor)*11,y:m.y+Math.sin(m.tor)*10+Math.cos(m.tor)*11,vx:(rand()-.5),vy:-.5,l:16,c:'rgba(120,120,120,.7)'});}
  for(const k in m.fl){if(m.fl[k]>0&&OFS[k]){const o=OFS[k],r=7+m.fl[k]*1.2;ctx.fillStyle='rgba(255,236,160,.95)';ctx.beginPath();ctx.arc(o[0]+3,o[1],r*.7,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,150,60,.8)';ctx.beginPath();ctx.arc(o[0]+6,o[1],r*.4,0,TAU);ctx.fill();}}
  if(m.hurt>0){ctx.fillStyle='rgba(255,255,255,.55)';rr(ctx,bx,by,D.bw,D.bh,7);ctx.fill();}
  ctx.restore();
  if(m.ai&&m.alive&&!hiddenBehindWall(m)){ctx.fillStyle=ac||'rgba(0,0,0,.55)';ctx.fillRect(m.x-19,m.y-31,38,7);ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(m.x-18,m.y-30,36,5);ctx.fillStyle=m.hp>40?'#8be07a':'#ff7a5a';ctx.fillRect(m.x-17,m.y-29,34*Math.max(0,m.hp)/m.maxhp,3);}
}
function drawProj(b){
  if(b.type==='bolt'){
    const a=Math.atan2(b.vy,b.vx);ctx.lineCap='round';if(b.ol){ctx.strokeStyle=b.ol;ctx.lineWidth=(b.wd||3)+2;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-Math.cos(a)*b.len,b.y-Math.sin(a)*b.len);ctx.stroke();}ctx.strokeStyle=b.col;ctx.lineWidth=b.big?5:(b.wd||3);
    ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-Math.cos(a)*b.len,b.y-Math.sin(a)*b.len);ctx.stroke();
    if(b.big){ctx.fillStyle='rgba(180,245,255,.6)';ctx.beginPath();ctx.arc(b.x,b.y,7,0,TAU);ctx.fill();}
  }else if(b.type==='rocket'){
    const a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);
    ctx.fillStyle='rgba(255,150,50,.8)';ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-12-rand()*4,-2.5);ctx.lineTo(-12-rand()*4,2.5);ctx.fill();
    ctx.fillStyle='#e3e7ec';rr(ctx,-5,-2.5,11,5,2);ctx.fill();ctx.fillStyle='#d23a32';ctx.beginPath();ctx.moveTo(6,-2.5);ctx.lineTo(10,0);ctx.lineTo(6,2.5);ctx.fill();ctx.restore();
  }else if(b.type==='flame'){
    const p=1-b.life/19,r=4+p*9;ctx.globalAlpha=Math.max(0,1-p)*.9;
    ctx.fillStyle=p<.4?'#ffe08a':'#ff7a2a';ctx.beginPath();ctx.arc(b.x,b.y,r,0,TAU);ctx.fill();ctx.globalAlpha=1;
  }else if(b.type==='seeker'){
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(b.x+3,b.y+3,6,3,b.a,0,TAU);ctx.fill();
    ctx.save();ctx.translate(b.x,b.y-b.z);ctx.rotate(b.a);ctx.fillStyle=b.hit>0?'#ffffff':'#e3e7ec';rr(ctx,-7,-3,14,6,2);ctx.fill();ctx.fillStyle='#ffb84a';ctx.beginPath();ctx.moveTo(7,-3);ctx.lineTo(12,0);ctx.lineTo(7,3);ctx.fill();ctx.fillStyle='rgba(255,140,40,.85)';ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-13-rand()*4,-2);ctx.lineTo(-13-rand()*4,2);ctx.fill();ctx.restore();
    if(b.hp<b.maxhp){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(b.x-8,b.y-b.z-13,16,4);ctx.fillStyle=b.hp>3?'#ffd45a':'#ff6a4a';ctx.fillRect(b.x-7,b.y-b.z-12,14*Math.max(0,b.hp)/b.maxhp,2);}
  }else if(b.type==='lob'&&b.mine){
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(b.tx,b.ty,10,0,TAU);ctx.stroke();
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(b.x,b.y,6,3.5,0,0,TAU);ctx.fill();
    ctx.fillStyle='#4a5058';ctx.beginPath();ctx.arc(b.x,b.y-b.z,6,0,TAU);ctx.fill();ctx.strokeStyle='#1c2025';ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle=(frame>>2)%2?'#ff4a3a':'#702018';ctx.beginPath();ctx.arc(b.x,b.y-b.z,2,0,TAU);ctx.fill();
  }else if(b.type==='lob'){
    const pulse=4+Math.sin(frame/5)*2;ctx.strokeStyle='rgba(255,90,90,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.tx,b.ty,b.blast*.5+pulse,0,TAU);ctx.stroke();
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(b.x,b.y,7,4,0,0,TAU);ctx.fill();
    ctx.fillStyle=b.hit>0?'#ffffff':'#2b3138';ctx.beginPath();ctx.arc(b.x,b.y-b.z,6,0,TAU);ctx.fill();ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.arc(b.x-1.5,b.y-b.z-1.5,2.4,0,TAU);ctx.fill();
    if(b.hp<b.maxhp){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(b.x-8,b.y-b.z-14,16,4);ctx.fillStyle=b.hp>2?'#ffd45a':'#ff6a4a';ctx.fillRect(b.x-7,b.y-b.z-13,14*Math.max(0,b.hp)/b.maxhp,2);}
  }
}
function hiddenBehindWall(m){
  const r0=Math.floor(m.y/T);
  for(let rb=r0+1;rb<=r0+2&&rb<ROWS;rb++)for(let c=Math.floor((m.x-8)/T);c<=Math.floor((m.x+8)/T);c++)
    if(grid[rb]&&grid[rb][c]===1&&rb*T-(bl[rb][c]||1)*UNIT<m.y+6)return true;
  return false;
}
const MINEFLOOR=['#6aa84a','#2c313a','#e4edf4'];
function mixHex(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')';}
function drawMine(m){
  const camo=clamp((m.age-MINE_BLINK)/MINE_SINK,0,1),r=9-camo*3,fl=MINEFLOOR[curTheme],blink=m.age<MINE_BLINK&&m.fuse<0,lit=blink&&(m.age>>2)%2===0;
  ctx.save();ctx.translate(m.x,m.y);if(blink)ctx.globalAlpha=lit?1:.4;
  ctx.fillStyle='rgba(0,0,0,'+(.3*(1-camo)+.1*camo)+')';ctx.beginPath();ctx.arc(2*(1-camo)+1,3*(1-camo)+1,r,0,TAU);ctx.fill();
  ctx.fillStyle=mixHex('#4a5058',fl,camo*.7);ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
  ctx.strokeStyle=mixHex('#1c2025',fl,camo*.4);ctx.lineWidth=2-camo*.8;ctx.stroke();
  if(camo<1||(frame>>5)%3===0){const on=m.fuse>=0?(frame>>1)%2===0:blink?lit:camo>0?false:(frame>>4)%2===0;
    ctx.fillStyle=m.fuse>=0&&on?'#ff3b30':mixHex(on?'#ff3b30':'#761a14',fl,camo*.85);ctx.beginPath();ctx.arc(0,0,3.6-camo*1.6,0,TAU);ctx.fill();}
  ctx.restore();
}
function drawWorld(){
  ctx.drawImage(floorC,0,0,W,H);ctx.drawImage(decalC,0,0,W,H);ctx.drawImage(blockC,0,0,W,H);
  const byRow=Array.from({length:ROWS},()=>[]),rowOf=y=>Math.max(0,Math.min(ROWS-1,Math.floor(y/T)));
  for(const m of mines)byRow[rowOf(m.y)].push(()=>drawMine(m));
  for(const g of ghosts)byRow[rowOf(g.y)].push(()=>drawMech(g,.38*g.life/g.max));
  for(const m of mechs)if(m.alive)byRow[rowOf(m.y)].push(()=>drawMech(m));
  for(let r=0;r<ROWS;r++){for(const f of byRow[r])f();drawRow(ctx,r);}
  if(player&&player.dash){
    const d=player.dash;ctx.lineCap='round';
    for(let i=0;i<7;i++){const off=(rand()-.5)*34,len=26+rand()*40,sx=player.x-d.dy*off-d.dx*(10+rand()*10),sy=player.y+d.dx*off-d.dy*(10+rand()*10);
      ctx.strokeStyle=`rgba(255,255,255,${.25+rand()*.4})`;ctx.lineWidth=1.5+rand()*1.5;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-d.dx*len,sy-d.dy*len);ctx.stroke();}
  }
  for(const z of zaps){const p=z.t/z.max;ctx.lineJoin='round';ctx.lineCap='round';for(const [w,c] of [[7,`rgba(127,233,255,${.35*(1-p)})`],[2.5,`rgba(255,255,255,${.95*(1-p)})`]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();z.pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();}}
  for(const r of rings){const p=r.t/r.max;ctx.strokeStyle=`rgba(255,255,255,${r.a*(1-p)})`;ctx.lineWidth=3*(1-p)+1;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r*(.4+p),r.r*(.4+p)*.7,0,0,TAU);ctx.stroke();}
  for(const b of projs)drawProj(b);
  for(const e of expl){const p=e.t/e.max,r=e.r*(.35+.75*p),g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,r);g.addColorStop(0,`rgba(255,240,170,${1-p})`);g.addColorStop(.5,`rgba(255,140,40,${.85*(1-p)})`);g.addColorStop(1,'rgba(120,40,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,r,0,TAU);ctx.fill();}
  for(const p of parts){ctx.globalAlpha=Math.min(1,p.l/12);ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y-2,4,4);}ctx.globalAlpha=1;
}
function banner(l1,l2,l3){
  ctx.fillStyle='rgba(30,16,4,.62)';ctx.fillRect(0,H/2-86,W,172);
  outlined(l1,W/2,H/2-30,56,'#fff4d6');
  if(l2)outlined(l2,W/2,H/2+22,26,'#ffd45a');
  if(l3)outlined(l3,W/2,H/2+58,20,'#d8c7a0');
}
function drawCursor(){
  if(touchOn)return;
  ctx.save();ctx.translate(mx,my);
  for(const pass of [0,1]){ctx.strokeStyle=pass?'#fff':'rgba(30,10,0,.8)';ctx.lineWidth=pass?1.6:3.6;ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.moveTo(-15,0);ctx.lineTo(-5,0);ctx.moveTo(15,0);ctx.lineTo(5,0);ctx.moveTo(0,-15);ctx.lineTo(0,-5);ctx.moveTo(0,15);ctx.lineTo(0,5);ctx.stroke();}
  ctx.restore();
}
const SHORT=['Beam','Auto','Chain','Rockets','Flame','Mine','Seeker','Rail','Plasma'];
function botPanel(){
  const cw=Math.min(226,(W-8)/nP),x0=W/2-nP*cw/2,cmp=cw<200;
  for(let i=0;i<nP;i++){
    const m=mechs.find(q=>q.team===i);if(!m||!m.am)continue;
    const x=x0+i*cw+3,y=602,al=m.alive;
    ctx.fillStyle=al?'rgba(0,0,0,.62)':'rgba(0,0,0,.4)';rr(ctx,x,y,cw-6,34,6);ctx.fill();
    ctx.strokeStyle=al?SEATC[i]:'rgba(255,255,255,.15)';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle=al?SEATC[i]:'#666';ctx.beginPath();ctx.arc(cmp?x+8:x+13,cmp?y+9:y+17,cmp?4:6,0,TAU);ctx.fill();
    if(!cmp){const lb=m.brain.label||m.brain.name;ctx.font='bold 10px system-ui,sans-serif';const tw=ctx.measureText(lb).width+10;
     ctx.fillStyle='#1c120a';rr(ctx,x+(cw-6)/2-tw/2,y-6,tw,12,4);ctx.fill();outlined(lb,x+(cw-6)/2,y,10,al?SEATC[i]:'#888','center');}
    if(cmp){
      const lb=m.brain.label||m.brain.name;outlined(lb.slice(0,4),x+(cw-6)/2+4,y+9,9,al?'#d8c7a0':'#888','center');
      for(let k=0;k<3;k++){const n=Math.ceil(m.am[k]),empty=n<=0;outlined(String(n),x+3+k*((cw-12)/3)+(cw-12)/6,y+24,11,!al?'#888':empty?(WEAPONS[m.slots[k]].reserve?'#ffb347':'#ff6a4a'):'#ffd45a','center');}
      continue;}
    for(let k=0;k<3;k++){
      const w=WEAPONS[m.slots[k]],cx=x+28+k*65,n=Math.ceil(m.am[k]),empty=n<=0;
      outlined(SHORT[m.slots[k]],cx+30,y+11,10,al?'#d8c7a0':'#888','center');
      outlined(empty&&w.reserve?'0 (1/3)':String(n),cx+30,y+25,empty&&w.reserve?12:14,!al?'#888':empty?(w.reserve?'#ffb347':'#ff6a4a'):'#ffd45a','center');
    }
  }
}
function campHUD(){
  outlined('Level '+camp.lv+' / '+CAMP_N,60,21,18,'#fff4d6','left');
  const left=campLeft();
  outlined('Enemies: '+left,W/2-60,21,18,'#ff9a82','center');
  outlined('Lives: '+camp.lives,W/2+70,21,18,'#ffd45a','center');
  for(const m of mechs){if(!m.alive||m.team!==1)continue;const f=Math.max(0,m.hp/m.maxhp);
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(m.x-17,m.y-30,34,5);ctx.fillStyle=f>.5?'#e0584a':f>.25?'#e89a4a':'#ffd45a';ctx.fillRect(m.x-16,m.y-29,32*f,3);}
}
function drawHUD(){
  if(camp)campHUD();else{
  outlined('Round '+(round+1),60,21,18,'#fff4d6','left');
  {const k=Math.min(1,520/(nP*64));
  for(let i=0;i<nP;i++){const cx=W/2-nP*32*k+i*64*k+8*k;
    ctx.fillStyle=SEATC[i];ctx.beginPath();ctx.arc(cx,21,8*k,0,TAU);ctx.fill();ctx.strokeStyle=!seatCPU[i]?'#fff':'rgba(0,0,0,.6)';ctx.lineWidth=!seatCPU[i]?2.5:1.5;ctx.stroke();
    outlined(String(score[i]),cx+22*k,21,Math.max(11,18*k),'#ffd45a');}}
  }
  if(!hasHuman){outlined('Esc: back to menu',W-70,21,12,'#d8c7a0','right');botPanel();return;}
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(W-250,12,190,16);
  const f=Math.max(0,player.hp)/player.maxhp;ctx.fillStyle=f>.5?'#6fd36a':f>.25?'#e8c14a':'#ff6a4a';ctx.fillRect(W-248,14,186*f,12);
  outlined('Armor',W-262,21,13,'#d8c7a0','right');
  {const ready=dashCd<=0,f=ready?1:1-dashCd/DASH_CD;outlined('Dash',175,21,13,ready?'#8be7ff':'#d8c7a0','left');
   ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(216,14,84,12);ctx.fillStyle=ready?'#8be7ff':'#7aa0b0';ctx.fillRect(218,16,80*f,8);
   if(!ready)outlined((dashCd/60).toFixed(1)+'s',308,21,12,'#d8c7a0','left');}
  for(let i=0;i<3;i++){
    const w=WEAPONS[slotW[i]],x=70+i*280,y=605,bw=250,sel_=firing(i),dis=w.charge&&!player.armR;
    ctx.fillStyle=sel_?'rgba(255,212,90,.22)':'rgba(255,255,255,.07)';rr(ctx,x,y,bw,30,6);ctx.fill();
    ctx.strokeStyle=sel_?'#ffd45a':'rgba(255,255,255,.2)';ctx.lineWidth=sel_?2.5:1;ctx.stroke();
    if(w.charge&&charge[i]>0){const p=Math.min(1,charge[i]/OVER);ctx.fillStyle=charge[i]>SAFE?'rgba(255,70,50,.85)':'rgba(120,230,255,.8)';ctx.fillRect(x+4,y+24,(bw-8)*p,4);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x+4+(bw-8)*SAFE/OVER,y+22,1.5,8);}
    outlined(['L-click','R-click','Shift'][i],x+8,y+15,12,sel_?'#ffd45a':'#f3e6c4','left');
    outlined(w.name+(dis?' (arm lost)':''),x+62,y+13,13,dis?'#ff8a70':'#fff4d6','left');
    if(camp&&i>=campSlotsOn(camp.lv))outlined('locked',x+bw-10,y+13,13,'#8a8a8a','right');
    else if(ammo[i]<=0&&w.reserve)outlined('0  (1/3 rate)',x+bw-10,y+13,13,'#ffb347','right');
    else outlined(String(Math.ceil(ammo[i])),x+bw-10,y+13,14,ammo[i]<=0?'#ff6a4a':'#ffd45a','right');
  }
}
/* loadout screen */
const CELL={x0:210,y0:150,s:96,gx:14,gy:24};
const cellRect=(i)=>{const t=i/3|0,c=i%3;return {x:CELL.x0+c*(CELL.s+CELL.gx),y:CELL.y0+t*(CELL.s+CELL.gy),w:CELL.s,h:CELL.s};};
const BTN={x:330,y:574,w:300,h:48};
const SEATB=[0,1,2,3].map(i=>({x:722+i*58,y:504,w:54,h:36}));
const OPPB=[0,1].map(i=>({x:770+i*92,y:420,w:38,h:34}));
const TERB=[0,1,2,3].map(i=>({x:722+i*52,y:462,w:50,h:34}));
const MENUB=[0,1].map(i=>({x:110+i*390,y:250,w:360,h:190}));
const TNAMES=['Grass','Mech','Snow','Mix'];
const inRect=(x,y,r)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
function icon(id,cx,cy){
  ctx.save();ctx.translate(cx,cy);ctx.lineCap='round';ctx.lineJoin='round';
  const k=WEAPONS[id].kind;
  if(id===1){ctx.strokeStyle='#ff5a5a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-26,8);ctx.lineTo(26,-8);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
  else if(id===0){ctx.fillStyle='#ffd45a';for(let i=0;i<3;i++){rr(ctx,-24+i*14,-5,11,10,3);ctx.fill();}}
  else if(id===2){ctx.fillStyle='#fff0b8';for(let i=0;i<4;i++)for(let j=0;j<2;j++){ctx.beginPath();ctx.arc(-21+i*14,-8+j*16,4,0,TAU);ctx.fill();}}
  else if(id===3){for(const y of [-10,10]){ctx.fillStyle='#e3e7ec';rr(ctx,-22,y-4,34,8,3);ctx.fill();ctx.fillStyle='#d23a32';ctx.beginPath();ctx.moveTo(12,y-4);ctx.lineTo(22,y);ctx.lineTo(12,y+4);ctx.fill();}}
  else if(id===4){ctx.fillStyle='#ff7a2a';ctx.beginPath();ctx.moveTo(0,-26);ctx.quadraticCurveTo(24,-2,10,22);ctx.quadraticCurveTo(0,28,-10,22);ctx.quadraticCurveTo(-24,-2,0,-26);ctx.fill();ctx.fillStyle='#ffe08a';ctx.beginPath();ctx.moveTo(0,-8);ctx.quadraticCurveTo(10,6,5,16);ctx.quadraticCurveTo(0,20,-5,16);ctx.quadraticCurveTo(-10,6,0,-8);ctx.fill();}
  else if(id===5){ctx.fillStyle='#4a5058';ctx.beginPath();ctx.arc(0,0,20,0,TAU);ctx.fill();ctx.strokeStyle='#1c2025';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#ff3b30';ctx.beginPath();ctx.arc(0,0,6,0,TAU);ctx.fill();}
  else if(id===6){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(-26,18);ctx.quadraticCurveTo(-4,-30,22,-6);ctx.stroke();ctx.setLineDash([]);ctx.save();ctx.translate(22,-6);ctx.rotate(.5);ctx.fillStyle='#e3e7ec';rr(ctx,-10,-4,20,8,3);ctx.fill();ctx.fillStyle='#ffb84a';ctx.beginPath();ctx.moveTo(10,-4);ctx.lineTo(17,0);ctx.lineTo(10,4);ctx.fill();ctx.restore();}
  else if(id===7){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,14,26,Math.PI*1.15,Math.PI*1.85);ctx.stroke();ctx.fillStyle='#2b3138';ctx.beginPath();ctx.arc(0,-12,9,0,TAU);ctx.fill();ctx.fillStyle='#9aa7b4';ctx.beginPath();ctx.arc(-3,-15,3.5,0,TAU);ctx.fill();}
  else {ctx.strokeStyle='#7fe9ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-22,-14);ctx.lineTo(-4,-2);ctx.lineTo(-12,4);ctx.lineTo(8,16);ctx.lineTo(22,10);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();}
  ctx.restore();
}
function drawMenu(){
  ctx.drawImage(floorC,0,0,W,H);ctx.fillStyle='rgba(30,16,4,.78)';ctx.fillRect(0,0,W,H);
  outlined('STEELSTRIDE',W/2,150,84,'#fff4d6');
  outlined('Choose a mode',W/2,214,24,'#ffd45a');
  const T2=[['Versus','Free-for-all against 1 to 15 mechs','Human or CPU seats  -  terrain  -  round wins'],['Single Player','20 levels against the CPU','Unlock weapons  -  3 lives  -  squad every 5th']];
  for(let i=0;i<2;i++){const r=MENUB[i],hh=inRect(mx,my,r);
    ctx.fillStyle=hh?'#ffd45a':'rgba(255,244,214,.12)';rr(ctx,r.x,r.y,r.w,r.h,18);ctx.fill();
    ctx.strokeStyle=hh?'#fff4d6':'rgba(255,212,90,.55)';ctx.lineWidth=3;ctx.stroke();
    ctx.font='900 46px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=hh?'#1a1405':'#fff4d6';ctx.fillText(T2[i][0],r.x+r.w/2,r.y+64);
    ctx.font='700 17px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=hh?'#2c2008':'#ffd45a';ctx.fillText(T2[i][1],r.x+r.w/2,r.y+114);
    ctx.font='600 13px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=hh?'#3a2c0a':'#d8c7a0';ctx.fillText(T2[i][2],r.x+r.w/2,r.y+146);}
  {const r=TUTB,hh=inRect(mx,my,r);ctx.fillStyle=hh?'#ffd45a':'rgba(255,244,214,.12)';rr(ctx,r.x,r.y,r.w,r.h,14);ctx.fill();ctx.strokeStyle=hh?'#fff4d6':'rgba(255,212,90,.55)';ctx.lineWidth=3;ctx.stroke();
    ctx.font='900 24px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=hh?'#1a1405':'#fff4d6';ctx.fillText('Weapon tutorial',r.x+r.w/2,r.y+r.h/2-6);
    ctx.font='600 13px "Trebuchet MS",system-ui,sans-serif';ctx.fillStyle=hh?'#3a2c0a':'#d8c7a0';ctx.fillText('See what every gun does',r.x+r.w/2,r.y+r.h/2+16);}
  outlined('Click a mode  -  or press V for Versus, S for Single Player, T for the tutorial  -  Esc for the title',W/2,H-50,15,'#d8c7a0');
  drawBossBtn();
}
/* campaign: who is coming and how they fight */
function drawThreat(lv){
  const ro=campPlanFor(lv).roster,cnt={};for(const e of ro)cnt[e.brain]=(cnt[e.brain]||0)+1;
  const keys=PERSONAS.filter(k=>cnt[k]);
  ctx.fillStyle='rgba(255,255,255,.06)';rr(ctx,24,491,596,80,12);ctx.fill();
  outlined('Incoming: '+ro.length+(ro.length>1?' enemies':' enemy'),38,507,15,'#ffd45a','left');
  keys.forEach((k,i)=>{const c=i%2,r=i/2|0,x=38+c*310,y=527+r*16,t=THREATS[k];
    outlined(cnt[k]+' x '+t.name,x,y,13,t.col,'left');
    outlined(t.txt,x+92,y,12,'#f3e6c4','left');});
}
function drawLoadout(){
  ctx.drawImage(floorC,0,0,W,H);ctx.fillStyle='rgba(30,16,4,.78)';ctx.fillRect(0,0,W,H);
  const sp=mode==='sp',prep=!!(camp&&camp.prep);
  outlined(prep?(camp.failed?'Mech destroyed':'Level '+(camp.lv-1)+' cleared'):sp?'Campaign - choose your loadout':'Match setup - choose your loadout',W/2,52,34,'#fff4d6');
  outlined(prep?(camp.failed?'Lives left: '+camp.lives+'   -   adjust your loadout and retry level '+camp.lv:'Adjust your loadout for level '+camp.lv+(camp.bonus?'   -   bonus life awarded':'')):sp?'Pick one weapon from each row. Clear levels to unlock more weapons.':'Pick one weapon from each row, then set players, seats and terrain. First to '+target+' round wins takes it.',W/2,90,16,'#d8c7a0');
  if(touchOn)outlined('Left thumb walks  -  right thumb aims, push far to fire  -  buttons for tactical, heavy and dash',W/2,116,13,'#f3e6c4');
  else outlined('WASD walk  -  Space dash  -  mouse aims  -  Left / Right click and Shift fire  -  Left / Right arrows turn  -  P pause  -  M sound  -  Esc back',W/2,116,13,'#f3e6c4');
  for(let t=0;t<3;t++){
    const y=CELL.y0+t*(CELL.s+CELL.gy)+CELL.s/2;
    outlined(TIERS[t],CELL.x0-18,y-8,18,'#fff4d6','right');
    outlined(['Left click','Right click','Shift'][t],CELL.x0-18,y+14,13,'#ffd45a','right');
  }
  for(let i=0;i<9;i++){
    const r=cellRect(i),chosen=sel[i/3|0]===i,hov=inRect(mx,my,r),lock=sp&&!campCellOpen(i);
    if(lock)ctx.globalAlpha=.4;
    ctx.fillStyle=chosen?'rgba(255,212,90,.16)':hov?'rgba(255,255,255,.1)':'rgba(255,255,255,.05)';rr(ctx,r.x,r.y,r.w,r.h,10);ctx.fill();
    ctx.strokeStyle=chosen?'#ffd45a':hov?'rgba(255,255,255,.55)':'rgba(255,255,255,.18)';ctx.lineWidth=chosen?3.5:1.5;ctx.stroke();
    icon(i,r.x+r.w/2,r.y+r.h/2-6);
    outlined(lock?'Level '+(wUnlocked(i)?(i/3|0)+1:UNL[i]):String(WEAPONS[i].ammo),r.x+r.w/2,r.y+r.h-10,13,lock?'#ffb08a':'#ffd45a');
    ctx.globalAlpha=1;
  }
  let hv=-1;for(let i=0;i<9;i++)if(inRect(mx,my,cellRect(i)))hv=i;
  const info=hv>=0?hv:hoverW>=0?hoverW:sel[0];hoverW=hv>=0?hv:hoverW;
  const px=640,py=150;
  ctx.fillStyle='rgba(255,255,255,.06)';rr(ctx,px-14,py-10,300,270,12);ctx.fill();
  if(tu.w>=0)tutDraw(px+11,py,250);
  if(sp){
  {const lv=prep?camp.lv:Math.min(campStart,campBest);
   outlined(prep?'Next: level '+lv+' of '+CAMP_N:'Start at level',px,437,16,'#fff4d6','left');
   if(!prep){for(let i=0;i<2;i++){const r=OPPB[i],hh=inRect(mx,my,r),off=i?campStart>=campBest:campStart<=1;ctx.globalAlpha=off?.3:1;ctx.fillStyle=hh?'rgba(255,255,255,.18)':'rgba(255,255,255,.08)';rr(ctx,r.x,r.y,r.w,r.h,8);ctx.fill();ctx.font='800 20px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff4d6';ctx.fillText(i?'+':'-',r.x+r.w/2,r.y+r.h/2+1);ctx.globalAlpha=1;}
    ctx.font='800 22px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffd45a';ctx.fillText(String(lv),OPPB[0].x+OPPB[0].w+27,OPPB[0].y+OPPB[0].h/2+1);}
   outlined((campSquad(lv)?'Squad level: ':'Level '+lv+': ')+CAMP_FOES[lv-1]+(CAMP_FOES[lv-1]>1?' enemies':' enemy'),px,479,16,'#fff4d6','left');
   outlined('Enemy weapon strength '+Math.round(campDmg(lv)*100)+'%',px,503,13,'#d8c7a0','left');
   outlined('Lives: '+(camp?camp.lives:3)+'   (+1 every 5 levels cleared)',px,527,13,'#d8c7a0','left');
   const nx=UNL.map((u,i)=>[u,i]).filter(q=>q[0]>lv).sort((p,q)=>p[0]-q[0])[0];
   outlined(nx?'Next weapon: '+WEAPONS[nx[1]].name+' at level '+nx[0]:'All weapons unlocked',px,551,13,'#ffd45a','left');
   outlined('Furthest level reached: '+campBest,px,571,12,'#d8c7a0','left');}
  }else{
  outlined('Terrain',px,479,16,'#fff4d6','left');
  for(let i=0;i<4;i++){const r=TERB[i],on=terrain===i,hh=inRect(mx,my,r);ctx.fillStyle=on?'#ffd45a':hh?'rgba(255,255,255,.18)':'rgba(255,255,255,.08)';rr(ctx,r.x,r.y,r.w,r.h,8);ctx.fill();ctx.font='800 13px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=on?'#1a1405':'#fff4d6';ctx.fillText(TNAMES[i],r.x+r.w/2,r.y+r.h/2);}
  outlined('Players',px,437,16,'#fff4d6','left');
  for(let i=0;i<2;i++){const r=OPPB[i],hh=inRect(mx,my,r),off=i?nP>=MAXP:nP<=2;ctx.globalAlpha=off?.3:1;ctx.fillStyle=hh?'rgba(255,255,255,.18)':'rgba(255,255,255,.08)';rr(ctx,r.x,r.y,r.w,r.h,8);ctx.fill();ctx.font='800 20px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff4d6';ctx.fillText(i?'+':'-',r.x+r.w/2,r.y+r.h/2+1);ctx.globalAlpha=1;}
  ctx.font='800 22px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffd45a';ctx.fillText(String(nP),OPPB[0].x+OPPB[0].w+27,OPPB[0].y+OPPB[0].h/2+1);
  outlined('Seats',px,521,16,'#fff4d6','left');
  for(let i=0;i<4;i++){const r=SEATB[i],act=i<nP,hum=!seatCPU[i],hh=act&&inRect(mx,my,r);
    ctx.globalAlpha=act?1:.25;ctx.fillStyle=SEATC[i];rr(ctx,r.x,r.y,r.w,r.h,8);ctx.fill();
    if(hh){ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.stroke();}
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='700 10px "Trebuchet MS",system-ui,sans-serif';ctx.fillText('P'+(i+1),r.x+r.w/2,r.y+10);
    ctx.font='800 13px "Trebuchet MS",system-ui,sans-serif';ctx.fillText(hum?'Human':'CPU',r.x+r.w/2,r.y+25);ctx.globalAlpha=1;}
  outlined(seatCPU.slice(0,nP).every(v=>v)?'All CPU - you will just watch the match':'One human seat at a time (Human / CPU)',px,553,12,'#d8c7a0','left');
  if(nP>4)outlined('Seats 5+ are always CPU',px,567,11,'#d8c7a0','left');
  }
  if(sp)drawThreat(prep?camp.lv:Math.min(campStart,campBest));
  else{const sum='Left click: '+WEAPONS[sel[0]].name+'    Right click: '+WEAPONS[sel[1]].name+'    Shift: '+WEAPONS[sel[2]].name;
  outlined(sum,320,545,15,'#f3e6c4');}
  const hb=inRect(mx,my,BTN);
  ctx.fillStyle=hb?'#ffd45a':'#e6b93f';rr(ctx,BTN.x,BTN.y,BTN.w,BTN.h,10);ctx.fill();
  ctx.font='800 22px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#1a1405';ctx.fillText(sp?(prep?(camp.failed?'Retry level ':'Start level ')+camp.lv+(touchOn?'':' (Enter)'):'Start campaign'+(touchOn?'':' (Enter)')):seatCPU.slice(0,nP).every(v=>v)?'Watch match'+(touchOn?'':' (Enter)'):'Start match'+(touchOn?'':' (Enter)'),BTN.x+BTN.w/2,BTN.y+BTN.h/2);
}
function wrapText(txt,x,y,maxW,lh,col){
  ctx.font='500 15px "Trebuchet MS",system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=col;
  const words=txt.split(' ');let line='',yy=y;
  for(const wd of words){const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>maxW&&line){ctx.fillText(line,x,yy);line=wd;yy+=lh;}else line=t;}
  if(line)ctx.fillText(line,x,yy);
  return yy;
}
function campBanner(){
  const n=camp.lv;
  if(state==='intro'){const nw=campNewWeapons(n),f=CAMP_FOES[n-1];
    banner('Level '+n+(campSquad(n)?' - squad':''),(campSquad(n)?CAMP_FOES[n-1]+' weaker enemies together  -  ':'')+f+(f>1?' enemies':' enemy')+'  -  weapon strength '+Math.round(campDmg(n)*100)+'%',nw.length?'New weapon unlocked: '+nw.map(i=>WEAPONS[i].name).join(', '):n<3?(n<2?'Main gun only this level':'Main gun and tactical this level'):'Esc abandons the run');return true;}
  if(state==='clear'&&stateT>25){banner(roundWinner===0?'Level cleared!':'Draw',roundWinner===0&&n%5===0&&n<CAMP_N?'Bonus life awarded':'','');return true;}
  if(state==='dead'&&stateT>20){banner('Mech destroyed',camp.lives>1?'Lives left: '+(camp.lives-1):'No lives left','');return true;}
  if(state==='win'){banner(matchWon?'Campaign complete!':'Game over',matchWon?'All '+CAMP_N+' levels cleared  -  '+camp.deaths+' mechs lost':'Reached level '+n+' of '+CAMP_N,'Click to return to the menu');return true;}
  return false;
}
function render(){
  drawTouchLayer();
  ctx.clearRect(0,0,W,H);
  if(demo){
    drawWorld();
    ctx.fillStyle='rgba(20,12,4,.38)';ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,150,0,330);g.addColorStop(0,'rgba(20,12,4,0)');g.addColorStop(.25,'rgba(20,12,4,.62)');g.addColorStop(.75,'rgba(20,12,4,.62)');g.addColorStop(1,'rgba(20,12,4,0)');
    ctx.fillStyle=g;ctx.fillRect(0,150,W,180);
    outlined('STEELSTRIDE',W/2,226,104,'#fff4d6');
    outlined('Mech arena',W/2,296,26,'#ffd45a');
    outlined(Math.floor(frame/30)%2?(touchOn?'Tap to start':'Click or press Enter to start'):'',W/2,H-60,28,'#fff4d6');
    drawCursor();return;
  }
  if(state==='menu'){drawMenu();drawTouch();drawCursor();return;}
  if(state==='loadout'){drawLoadout();drawTouch();drawCursor();return;}
  if(state==='tutorial'){drawTutorial();drawCursor();return;}
  if(state==='bosssel'){drawBossSel();drawTouch();drawCursor();return;}
  if(state==='boss'||(state==='paused'&&prevState==='boss'&&bs)){drawBoss();if(state==='paused'){ctx.fillStyle='rgba(30,16,4,.6)';ctx.fillRect(0,0,W,H);banner('Paused',touchOn?'Tap to resume':'Click or P / Esc to resume','Q: quit to boss select');}drawTouch();drawCursor();return;}
  drawWorld();drawHUD();
  if(camp&&campBanner()){}
  else if(state==='intro')banner('Round '+(round+1),hasHuman?('You vs '+(nP-1)+(nP>2?' mechs':' mech')+'  -  first to '+target):(nP+' bots, free-for-all  -  first to '+target),hasHuman?'Left click, right click and Shift fire  -  Space dashes':'Sit back and watch  -  Esc returns to the menu');
  else if(state==='clear'&&stateT>25){const hs=mechs.find(m=>!m.ai&&m.team>=0);const sc=score.slice(0,nP).join(' - ');
    if(roundWinner<0)banner('Round drawn','Score: '+sc,'');
    else if(hasHuman)banner(hs&&hs.team===roundWinner?'Round won':'Round lost','Score: '+sc,'');
    else banner(SEATN[roundWinner]+' wins the round','Score: '+sc,'');}
  else if(state==='paused'){ctx.fillStyle='rgba(30,16,4,.6)';ctx.fillRect(0,0,W,H);banner('Paused',touchOn?'Tap to resume':'Click or press P to resume','');}
  else if(state==='win')banner(hasHuman?(matchWon?'You win the match':'You lose the match'):SEATN[matchWinner]+' wins the match','Final score: '+score.slice(0,nP).join(' - '),'Click to return to the menu');
  if(hasHuman&&state==='play'&&!player.alive)outlined('You were eliminated - watching it play out',W/2,H-20,18,'#ffb08a');
  if(muted)outlined('sound off',W-70,H-12,13,'#d8c7a0');
  drawTouch();drawCursor();
}

