/* ---------- helpers ---------- */
const TAU=Math.PI*2,rand=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const angDiff=(a,b)=>((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const turn=(a,b,r)=>a+clamp(angDiff(a,b),-r,r);
function shade(hex,amt){const n=parseInt(hex.slice(1),16);return `rgb(${clamp((n>>16)+amt,0,255)|0},${clamp(((n>>8)&255)+amt,0,255)|0},${clamp((n&255)+amt,0,255)|0})`;}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}

