/* ---------- main loop ---------- */
loadLevel(7,rand()*3|0);
let last=performance.now(),acc=0;
function loop(now){
  requestAnimationFrame(loop);
  let dt=now-last;last=now;if(dt>250)dt=250;acc+=dt;let n=0;
  while(acc>=16.667&&n<5){tick();acc-=16.667;n++;}if(n===5)acc=0;
  render();
}
requestAnimationFrame(loop);
/*TESTHOOK*/
})();
