(()=>{
"use strict";
const W=960,H=640,T=40,COLS=24,ROWS=16;
const S=Math.min(window.devicePixelRatio||1,2);
const cv=document.getElementById('c');
cv.width=W*S;cv.height=H*S;
const ctx=cv.getContext('2d');ctx.setTransform(S,0,0,S,0,0);
function mk(){const c=document.createElement('canvas');c.width=W*S;c.height=H*S;const x=c.getContext('2d');x.setTransform(S,0,0,S,0,0);return [c,x];}
const [floorC,fx]=mk(),[blockC,bx0]=mk(),[decalC,dx_]=mk();let bx=bx0;
const PAD=40,UNIT=10,rowC=[],rowX=[];
for(let r=0;r<16;r++){const c=document.createElement('canvas');c.width=W*S;c.height=(40+40)*S;const x=c.getContext('2d');x.setTransform(S,0,0,S,0,0);rowC.push(c);rowX.push(x);}

