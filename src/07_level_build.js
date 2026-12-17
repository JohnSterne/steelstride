/* ---------- level build ---------- */
function loadLevel(idx,th){buildLevel(LAY[idx%LAY.length],th);}
function buildLevel(rows,th){
  grid=[];eSpots=[];
  for(let r=0;r<ROWS;r++){grid.push([]);for(let c=0;c<COLS;c++){
    if(r===0||c===0||r===ROWS-1||c===COLS-1){grid[r].push(3);continue;}
    const ch=(rows[r-1]||'')[c-1]||'.';let v=0;
    if(ch==='#')v=1;else if(ch==='o')v=2;
    else if(ch==='P')pStart={x:c*T+T/2,y:r*T+T/2};
    else if(ch==='E')eSpots.push({x:c*T+T/2,y:r*T+T/2});
    grid[r].push(v);
  }}
  bhp=grid.map(row=>row.map(v=>v===1?BLOCK_HP:0));
  assignHeights();
  renderStatic(th|0);
}
const THEMES=[{name:'Grass',shadow:'rgba(20,45,15,.32)'},{name:'Mech',shadow:'rgba(0,0,0,.32)'},{name:'Snow',shadow:'rgba(40,70,110,.28)'}];
let terrain=3;
function floorTile(th,r,c,x,y){
  if(th===0){
    fx.fillStyle=(r+c)%2?'#6aa84f':'#63a049';fx.fillRect(x,y,T,T);
    if(rand()<.1){fx.fillStyle='rgba(120,90,50,.22)';fx.beginPath();fx.ellipse(x+8+rand()*(T-16),y+8+rand()*(T-16),7,4.5,rand()*3,0,TAU);fx.fill();}
    for(let k=0;k<16;k++){const px=x+rand()*T,py=y+4+rand()*(T-4);fx.strokeStyle=rand()<.5?'rgba(35,90,30,.45)':'rgba(160,215,115,.45)';fx.lineWidth=1.2;fx.beginPath();fx.moveTo(px,py);fx.lineTo(px+(rand()-.5)*3,py-3-rand()*3);fx.stroke();}
    if(rand()<.09){fx.fillStyle=rand()<.5?'#fff6c8':'#ffc8da';fx.beginPath();fx.arc(x+4+rand()*(T-8),y+4+rand()*(T-8),1.9,0,TAU);fx.fill();}
  }else if(th===1){
    fx.fillStyle=(r+c)%2?'#3b424b':'#353c45';fx.fillRect(x,y,T,T);
    fx.strokeStyle='rgba(0,0,0,.28)';fx.lineWidth=1;fx.strokeRect(x+.5,y+.5,T-1,T-1);
    fx.fillStyle='rgba(255,255,255,.07)';for(const [p,q] of [[4,4],[T-6,4],[4,T-6],[T-6,T-6]])fx.fillRect(x+p,y+q,2,2);
    if(rand()<.07){fx.fillStyle='#1b2025';fx.fillRect(x+8,y+8,T-16,T-16);fx.strokeStyle='rgba(255,255,255,.12)';fx.lineWidth=1;for(let i=11;i<T-8;i+=4){fx.beginPath();fx.moveTo(x+8,y+i);fx.lineTo(x+T-8,y+i);fx.stroke();}}
    else if(rand()<.06){for(let i=0;i<T;i+=8){fx.fillStyle=(i/8)%2?'#c9a227':'#1a1d21';fx.fillRect(x+i,y+T-5,8,4);}}
  }else{
    fx.fillStyle=(r+c)%2?'#eef3f8':'#e5edf5';fx.fillRect(x,y,T,T);
    if(rand()<.3){fx.fillStyle='rgba(150,190,220,.2)';fx.beginPath();fx.ellipse(x+8+rand()*(T-16),y+8+rand()*(T-16),9,5,rand()*3,0,TAU);fx.fill();}
    for(let k=0;k<5;k++){fx.fillStyle='rgba(110,150,195,.35)';fx.fillRect(x+rand()*T,y+rand()*T,1.6,1.6);}
    if(rand()<.06){fx.strokeStyle='rgba(120,150,185,.35)';fx.lineWidth=1.5;fx.beginPath();fx.arc(x+10+rand()*(T-20),y+10+rand()*(T-20),3,0,TAU);fx.stroke();}
  }
}
function holeTile(th,x,y){
  const cx=x+T/2,cy=y+T/2;
  if(th===0){const g=fx.createRadialGradient(cx,cy,2,cx,cy,18);g.addColorStop(0,'#1f5670');g.addColorStop(1,'#2f7ea0');fx.fillStyle=g;fx.beginPath();fx.arc(cx,cy,17,0,TAU);fx.fill();fx.strokeStyle='#a9dff0';fx.lineWidth=2;fx.beginPath();fx.arc(cx,cy,17,0,TAU);fx.stroke();fx.strokeStyle='rgba(255,255,255,.4)';fx.lineWidth=1.2;fx.beginPath();fx.arc(cx,cy,9,.3,2.2);fx.stroke();}
  else if(th===1){const g=fx.createRadialGradient(cx,cy,3,cx,cy,18);g.addColorStop(0,'#050709');g.addColorStop(1,'#1d2229');fx.fillStyle=g;fx.beginPath();fx.arc(cx,cy,17,0,TAU);fx.fill();fx.strokeStyle='#c9a227';fx.lineWidth=2;fx.setLineDash([5,4]);fx.beginPath();fx.arc(cx,cy,17,0,TAU);fx.stroke();fx.setLineDash([]);}
  else{fx.fillStyle='#1d4d6e';fx.beginPath();fx.arc(cx,cy,17,0,TAU);fx.fill();fx.strokeStyle='#d4f0fb';fx.lineWidth=3;fx.beginPath();fx.arc(cx,cy,17,0,TAU);fx.stroke();fx.strokeStyle='#e8f7ff';fx.lineWidth=1.3;fx.beginPath();fx.moveTo(cx-9,cy-4);fx.lineTo(cx-1,cy+1);fx.lineTo(cx+8,cy-6);fx.moveTo(cx-1,cy+1);fx.lineTo(cx+2,cy+10);fx.stroke();}
}
function blockTile(th,border,x,y,lost){
  let sd=((x*73856093)^(y*19349663)^(th*83492791))>>>0;
  const rnd=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=sd;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
  let top,strip;
  if(th===0){top=border?'#2f5a2a':'#a9a89e';strip=border?'#1f3d1b':'#74736a';}
  else if(th===1){top=border?'#4b535c':'#7e8791';strip=border?'#2f353c':'#58606a';}
  else{top=border?'#6f8396':'#c4e6f6';strip=border?'#44586b':'#86bcd9';}
  bx.fillStyle=top;bx.fillRect(x,y,T,T-5);bx.fillStyle=strip;bx.fillRect(x,y+T-5,T,5);
  if(th===0&&border){for(let k=0;k<9;k++){bx.fillStyle=rnd()<.5?'#4f8a3f':'#183416';bx.beginPath();bx.arc(x+4+rnd()*(T-8),y+4+rnd()*(T-14),3+rnd()*3,0,TAU);bx.fill();}}
  else if(th===0){bx.strokeStyle='rgba(60,55,45,.45)';bx.lineWidth=1.2;for(let k=0;k<2;k++){bx.beginPath();bx.moveTo(x+6+rnd()*(T-12),y+4);bx.lineTo(x+6+rnd()*(T-12),y+T-10);bx.stroke();}bx.fillStyle='rgba(255,255,255,.18)';bx.fillRect(x+4,y+4,10,3);bx.fillStyle='rgba(70,130,60,.5)';bx.fillRect(x+T-12,y+T-12,8,4);}
  else if(th===1){bx.fillStyle=border?'rgba(255,255,255,.1)':'rgba(255,255,255,.25)';for(const [p,q] of [[5,5],[T-7,5],[5,T-12],[T-7,T-12]])bx.fillRect(x+p,y+q,2,2);if(!border){bx.strokeStyle='rgba(0,0,0,.22)';bx.lineWidth=1.5;bx.beginPath();bx.moveTo(x+5,y+5);bx.lineTo(x+T-5,y+T-10);bx.moveTo(x+T-5,y+5);bx.lineTo(x+5,y+T-10);bx.stroke();}}
  else if(border){bx.fillStyle='#f4f9fd';bx.fillRect(x,y,T,8);for(let i=0;i<4;i++){bx.beginPath();bx.arc(x+5+i*10,y+8,5,0,Math.PI);bx.fill();}}
  else{bx.fillStyle='rgba(255,255,255,.6)';bx.beginPath();bx.moveTo(x+6,y+T-12);bx.lineTo(x+18,y+4);bx.lineTo(x+24,y+4);bx.lineTo(x+12,y+T-12);bx.fill();bx.strokeStyle='rgba(100,160,200,.6)';bx.lineWidth=1.2;bx.beginPath();bx.moveTo(x+T-10,y+6);bx.lineTo(x+T-16,y+16);bx.lineTo(x+T-8,y+22);bx.stroke();}
  if(lost>0){const n=Math.ceil(lost*5);bx.strokeStyle=th===2?'rgba(40,90,130,.85)':'rgba(15,10,5,.75)';bx.lineWidth=1.7;for(let i=0;i<n;i++){let px=x+4+rnd()*(T-8),py=y+3+rnd()*6;bx.beginPath();bx.moveTo(px,py);for(let k=0;k<3;k++){px+=(rnd()-.5)*12;py+=5+rnd()*5;bx.lineTo(clamp(px,x+2,x+T-2),Math.min(py,y+T-6));}bx.stroke();}}
  bx.strokeStyle=th===2&&!border?'rgba(60,110,150,.55)':'rgba(0,0,0,.5)';bx.lineWidth=1.5;bx.strokeRect(x+.75,y+.75,T-1.5,T-1.5);
}
function raisedBlock(c,r,x,lost){
  const th=curTheme,n=bl[r][c]||1,h=n*UNIT,y=PAD,fx_=bx;
  const strip=[['#74736a','#5b5a52'],['#58606a','#3f464e'],['#86bcd9','#6ba3c2']][th];
  fx_.fillStyle=strip[0];fx_.fillRect(x,y+T-h,T,h);
  fx_.fillStyle='rgba(0,0,0,.16)';fx_.fillRect(x,y+T-Math.min(h,UNIT*.6),T,Math.min(h,UNIT*.6));
  fx_.strokeStyle=strip[1];fx_.lineWidth=1.3;
  for(let i=1;i<n;i++){const yy=y+T-h+i*UNIT;fx_.beginPath();fx_.moveTo(x,yy);fx_.lineTo(x+T,yy);fx_.stroke();}
  for(let i=0;i<n;i++){const yy=y+T-h+i*UNIT,off=(i+c+r)%2?T/3:2*T/3;fx_.beginPath();fx_.moveTo(x+off,yy);fx_.lineTo(x+off,yy+UNIT);fx_.stroke();}
  if(th===1){fx_.fillStyle='rgba(255,255,255,.22)';for(let i=0;i<n;i++){fx_.fillRect(x+4,y+T-h+i*UNIT+3,2,2);fx_.fillRect(x+T-6,y+T-h+i*UNIT+3,2,2);}}
  if(th===2){fx_.fillStyle='rgba(255,255,255,.5)';fx_.fillRect(x+3,y+T-h+2,T-6,2);}
  blockTile(th,false,x,y-h,lost);
}
function renderBlocks(){
  bx=bx0;bx0.clearRect(0,0,W,H);
  bx0.fillStyle=THEMES[curTheme].shadow;bx0.beginPath();
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(grid[r][c]===1){const d=(bl[r][c]||1)*UNIT*.6;for(let k=0;k<=3;k++)bx0.rect(c*T+d*k/3,r*T+d*k/3,T,T);}
  bx0.fill();
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(grid[r][c]===3)blockTile(curTheme,true,c*T,r*T,0);
  for(let r=0;r<ROWS;r++){const rx=rowX[r];rx.clearRect(0,0,W,80);bx=rx;
    for(let c=0;c<COLS;c++)if(grid[r][c]===1)raisedBlock(c,r,c*T,1-bhp[r][c]/BLOCK_HP);}
  bx=bx0;
}
function drawRow(g,r){g.drawImage(rowC[r],0,r*T-PAD,W,80);}
function renderStatic(th){
  curTheme=th;fx.clearRect(0,0,W,H);dx_.clearRect(0,0,W,H);
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){floorTile(th,r,c,c*T,r*T);if(grid[r][c]===2)holeTile(th,c*T,r*T);}
  renderBlocks();
}
function scorch(x,y,r,a){const g=dx_.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');dx_.fillStyle=g;dx_.beginPath();dx_.arc(x,y,r,0,TAU);dx_.fill();}

