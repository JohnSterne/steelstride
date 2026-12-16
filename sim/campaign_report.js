// Merge raw files from sim/campaign.js and print advanced stats.  Usage: node sim/campaign_report.js a.json [b.json ...]
const fs=require('fs');
const files=process.argv.slice(2),all={mode:null,res:[]};
for(const f of files){const d=JSON.parse(fs.readFileSync(f,'utf8'));all.mode=d.mode;all.strat=d.strat;all.brain=d.brain;all.res.push(...d.res);}
const NAMES=['Beam','Auto','Chain','Rockets','Flame','Mine','Seeker','Rail','Plasma','other'];
const ci=(w,n)=>{if(!n)return 0;const p=w/n;return 1.96*Math.sqrt(p*(1-p)/n)*100;};
const pct=(a,q)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(q*s.length))];};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const sum=(rows,k)=>{const o=new Array(10).fill(0);for(const r of rows)r[k].forEach((v,i)=>o[i]+=v);return o;};
console.log('mode',all.mode,'| player strategy',all.strat,'| player bot brain',all.brain,'| samples',all.res.length);
if(all.mode==='levels'){
  console.log('\nPER LEVEL (each level played in isolation, weapons unlocked for that level)');
  console.log('lvl foes  clear%  +-95%   timeouts  time s (avg/p50/p90)  hp left on win  dmg taken/att  kills/att');
  const by={};for(const r of all.res)(by[r.lv]=by[r.lv]||[]).push(r);
  for(const L of Object.keys(by).map(Number).sort((a,b)=>a-b)){
    const rows=by[L],w=rows.filter(r=>r.win),n=rows.length,ts=w.map(r=>r.t/60);
    const taken=avg(rows.map(r=>r.taken.reduce((a,b)=>a+b,0))),kills=avg(rows.map(r=>r.foes-r.left));
    console.log(String(L).padStart(3),String(rows[0].foes).padStart(4),(100*w.length/n).toFixed(1).padStart(8),(ci(w.length,n)).toFixed(1).padStart(6),String(rows.filter(r=>r.timeout).length).padStart(9),
      ('  '+avg(ts).toFixed(1)+' / '+pct(ts,.5).toFixed(0)+' / '+pct(ts,.9).toFixed(0)).padEnd(22),String(Math.round(avg(w.map(r=>r.hp)))).padStart(8),taken.toFixed(0).padStart(14),kills.toFixed(2).padStart(10));
  }
  console.log('\nDAMAGE BY WEAPON, per attempt  (taken = enemy weapons hitting the player; dealt = player weapons hitting enemies)');
  const bands=[[1,5],[6,10],[11,15],[16,20]];
  for(const [a,b] of bands){const rows=all.res.filter(r=>r.lv>=a&&r.lv<=b),T=sum(rows,'taken'),D=sum(rows,'dealt'),K=sum(rows,'kills'),n=rows.length;
    console.log('levels '+a+'-'+b+' ('+n+' attempts)');
    console.log('  taken : '+NAMES.map((nm,i)=>T[i]>0?nm+' '+(T[i]/n).toFixed(1):'').filter(Boolean).join('  '));
    console.log('  dealt : '+NAMES.map((nm,i)=>D[i]>0?nm+' '+(D[i]/n).toFixed(1):'').filter(Boolean).join('  '));
    console.log('  kills : '+NAMES.map((nm,i)=>K[i]>0?nm+' '+(K[i]/n).toFixed(2):'').filter(Boolean).join('  '));}
  console.log('\nPLAYER WEAPON vs CLEAR RATE (levels 6-20; win% of attempts that carried the weapon)');
  const rows=all.res.filter(r=>r.lv>=6);const line=[];
  for(let i=0;i<9;i++){const c=rows.filter(r=>r.loadout.includes(i));if(c.length>20)line.push(NAMES[i]+' '+(100*c.filter(r=>r.win).length/c.length).toFixed(1)+'% (n='+c.length+')');}
  console.log('  '+line.join('   '));
  const br={};for(const r of all.res)for(const k in r.brains)br[k]=(br[k]||0)+r.brains[k];
  console.log('\nenemy brains spawned: '+Object.entries(br).map(e=>e[0]+' '+e[1]).join('  '));
}else{
  const R=all.res,n=R.length,done=R.filter(r=>r.done).length,reached=R.map(r=>r.done?21:r.reached);
  console.log('\nFULL CAMPAIGN RUNS  (3 lives, +1 life after levels 5/10/15, weapons unlock as you go)');
  console.log('completed all 20: '+(100*done/n).toFixed(1)+'% +-'+ci(done,n).toFixed(1)+'   deaths/run avg '+avg(R.map(r=>r.deaths)).toFixed(1));
  console.log('game-over level  p10 '+pct(reached,.1)+'  p25 '+pct(reached,.25)+'  median '+pct(reached,.5)+'  p75 '+pct(reached,.75)+'  p90 '+pct(reached,.9));
  const lv={};for(const r of R)for(const a of r.att){const o=lv[a.lv]=lv[a.lv]||{n:0,w:0};o.n++;if(a.win)o.w++;}
  console.log('\nlvl  attempts  clear%   runs reaching it');
  for(let L=1;L<=20;L++){const o=lv[L]||{n:0,w:0};console.log(String(L).padStart(3),String(o.n).padStart(9),(o.n?(100*o.w/o.n).toFixed(1):'-').padStart(8),String(R.filter(r=>r.att.some(a=>a.lv===L)).length).padStart(10));}
  const tot=avg(R.map(r=>r.att.reduce((s,a)=>s+a.t,0)/60));
  console.log('\navg play time per run (sim, bot): '+(tot/60).toFixed(1)+' min   attempts per run '+avg(R.map(r=>r.att.length)).toFixed(1));
}
