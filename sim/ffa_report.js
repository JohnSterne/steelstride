// Report for sim/ffa.js output: node sim/ffa_report.js out1.json [out2.json ...]
const fs=require('fs');
const R=process.argv.slice(2).flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8')));
const WN=['Auto','Beam','Chain','Rockets','Flame','Mine','Seeker','Rail','Plasma'];
const BASE_W={Plasma:30.7,Mine:29.0,Rockets:26.7,Rail:25.6,Chain:25.6,Beam:25.3,Auto:24.0,Flame:19.4,Seeker:18.7};
const BASE_P={Ghost:29.9,Sniper:29.0,Sapper:28.2,Charger:26.7,Classic:11.4};
const ci=(w,n)=>n?1.96*Math.sqrt((w/n)*(1-w/n)/n)*100:0;
const pct=(w,n)=>n?100*w/n:0;
const row=(name,w,n,base)=>{const p=pct(w,n);return `${name.padEnd(9)} ${p.toFixed(1).padStart(5)}% +-${ci(w,n).toFixed(1)}  (${w}/${n})`+(base!==undefined?`  base ${base.toFixed(1)}  ${(p-base>=0?'+':'')+(p-base).toFixed(1)}`:'');};
const N=R.length;let draws=0,timeouts=0;
const wt={},pt={},seat=[[0,0],[0,0],[0,0],[0,0]],pw={};
const lens=[];let ml=0,mb=0;const mineOwn={w:0,n:0},noMine={w:0,n:0};const mineLaid=[];
for(const r of R){
  if(r.w<0||r.w===undefined)draws++;if(r.t>=9000)timeouts++;lens.push(r.t/60);ml+=r.ml;mb+=r.mb;
  r.info.forEach((m,i)=>{const win=r.w===i;
    seat[i][1]++;if(win)seat[i][0]++;
    const pn=m.br==='classic'?'Classic':m.br;(pt[pn]=pt[pn]||[0,0])[1]++;if(win)pt[pn][0]++;
    for(const k of m.sl){const n=WN[k];(wt[n]=wt[n]||[0,0])[1]++;if(win)wt[n][0]++;}
    const hasMine=m.sl.includes(5);const o=hasMine?mineOwn:noMine;o.n++;if(win)o.w++;
    if(hasMine){const key=pn;(pw[key]=pw[key]||[0,0])[1]++;if(win)pw[key][0]++;}
  });
}
lens.sort((a,b)=>a-b);const q=p=>lens[Math.min(lens.length-1,Math.floor(p*lens.length))];
const mean=lens.reduce((a,b)=>a+b,0)/N;
console.log(`Rounds: ${N}   draws: ${draws}   timeouts (150 s): ${timeouts}   chance 25%, 95% CI about +-${ci(N/4,N).toFixed(1)}\n`);
console.log('WIN % BY WEAPON in the loadout (vs baseline)');Object.entries(wt).sort((a,b)=>pct(...b[1])-pct(...a[1])).forEach(([k,v])=>console.log(' '+row(k,v[0],v[1],BASE_W[k])));
console.log('\nWIN % BY PERSONALITY (vs baseline)');Object.entries(pt).sort((a,b)=>pct(...b[1])-pct(...a[1])).forEach(([k,v])=>console.log(' '+row(k,v[0],v[1],BASE_P[k])));
console.log('\nWIN % BY SEAT (start position)');seat.forEach((v,i)=>console.log(' '+row('Seat '+(i+1),v[0],v[1])));
console.log(`\nROUND LENGTH (s): mean ${mean.toFixed(1)}  median ${q(.5).toFixed(1)}  p10 ${q(.1).toFixed(1)}  p90 ${q(.9).toFixed(1)}  max ${lens[N-1].toFixed(1)}`);
console.log(`\nMINES: ${(ml/N).toFixed(2)} laid per round, ${(mb/N).toFixed(2)} detonated per round (${pct(mb,ml).toFixed(0)}% of those laid ever blew)`);
console.log(' win% with a mine in the loadout: '+row('has mine',mineOwn.w,mineOwn.n)+'\n win% without one:                '+row('no mine',noMine.w,noMine.n));
console.log(' mine owners by personality:');Object.entries(pw).sort((a,b)=>pct(...b[1])-pct(...a[1])).forEach(([k,v])=>console.log('   '+row(k,v[0],v[1])));
