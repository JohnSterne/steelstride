/* ---------- state ---------- */
let state='title',stateT=0,frame=0,prevState='play';
let stall=0,stallSig=0,nP=2,seatCPU=[false,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true],target=3,score=new Array(16).fill(0),round=0,lastLay=-1,matchWon=false,matchWinner=-1,roundWinner=-1,hasHuman=true;
const MAXP=16,SEATC=['#3b6fd4','#c2492f','#3f9a4a','#d6992a','#8a4fd0','#17a8a8','#d8559c','#8aa62a','#7a4a2a','#6b7a8c','#e8e0c8','#b8333f','#2f8f6a','#e0742a','#4a58b8','#9ad0e8'],SEATN=['Blue','Red','Green','Orange','Purple','Teal','Pink','Lime','Brown','Slate','Cream','Crimson','Jade','Amber','Indigo','Sky'];
let bhp=[],blocksDirty=false,curTheme=0;const BLOCK_HP=12;
let bl=[],bregs=[],grid=[],pStart={x:2*T,y:12*T},eSpots=[],mechs=[],projs=[],mines=[],expl=[],parts=[],player=null;
let mx=W*.75,my=H*.5,manual=false;const mb=[false,false,false];
const keys={};
let sel=[0,3,6],slotW=[0,3,6],ammo=[0,0,0],cdT=[0,0,0],charge=[0,0,0];
let hoverW=-1,dashCd=0,ghosts=[],rings=[],zaps=[];const lastTap={};const DASHK=new Set(['w','a','s','d']);const DASH_DIST=160,DASH_DUR=14,DASH_CD=150;

/* world size in pixels / tiles: the arena size for Versus and Single Player; Boss Battle swaps in a bigger world while it runs */
let worldW=W,worldH=H,worldC=COLS,worldR=ROWS;
const tileAt=(x,y)=>{const c=Math.floor(x/T),r=Math.floor(y/T);return (c<0||r<0||c>=worldC||r>=worldR)?3:grid[r][c];};
const bulletSolid=(x,y)=>{const t=tileAt(x,y);return t===1||t===3;};
function circleHitsSolid(x,y,r){
  const c0=Math.floor((x-r)/T),c1=Math.floor((x+r)/T),r0=Math.floor((y-r)/T),r1=Math.floor((y+r)/T);
  for(let a=r0;a<=r1;a++)for(let c=c0;c<=c1;c++){
    if(a<0||c<0||a>=worldR||c>=worldC)return true;
    if(!grid[a][c])continue;
    const nx=clamp(x,c*T,c*T+T),ny=clamp(y,a*T,a*T+T);
    if((x-nx)*(x-nx)+(y-ny)*(y-ny)<r*r)return true;
  }
  return false;
}
function resolve(t){
  const r=t.r,c0=Math.floor((t.x-r)/T),c1=Math.floor((t.x+r)/T),r0=Math.floor((t.y-r)/T),r1=Math.floor((t.y+r)/T);
  for(let a=r0;a<=r1;a++)for(let c=c0;c<=c1;c++){
    if(a<0||c<0||a>=worldR||c>=worldC||!grid[a][c])continue;
    const nx=clamp(t.x,c*T,c*T+T),ny=clamp(t.y,a*T,a*T+T),dx=t.x-nx,dy=t.y-ny,d2=dx*dx+dy*dy;
    if(d2<r*r&&d2>1e-6){const d=Math.sqrt(d2),p=(r-d)/d;t.x+=dx*p;t.y+=dy*p;}
  }
  t.x=clamp(t.x,T+r,worldW-T-r);t.y=clamp(t.y,T+r,worldH-T-r);
}
function moveMech(m,dx,dy){m.x+=dx;resolve(m);m.y+=dy;resolve(m);}
function wallRuns(x1,y1,x2,y2){
  const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/2);let runs=0,len=0,inside=false,border=false;
  for(let i=1;i<n;i++){const t=i/n,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t,tt=tileAt(x,y);
    if(tt===1||tt===3){if(tt===3)border=true;if(!inside){runs++;inside=true;}len+=d/n;}else inside=false;}
  return {runs,len,border};
}
function lineClear(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/8);for(let i=1;i<n;i++){const t=i/n;if(bulletSolid(x1+(x2-x1)*t,y1+(y2-y1)*t))return false;}return true;}

