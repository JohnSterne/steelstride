/* ---------- wall heights ---------- */
function assignHeights(){
  const reg=grid.map(row=>row.map(()=>-1)),lv=[];
  const cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(grid[r][c]===1)cells.push([r,c]);
  for(let i=cells.length-1;i>0;i--){const j=rand()*(i+1)|0;[cells[i],cells[j]]=[cells[j],cells[i]];}
  for(const [r0,c0] of cells){
    if(reg[r0][c0]>=0)continue;
    const id=lv.length,q=rand(),level=q<.28?1:q<.56?2:q<.8?3:4,size=3+(rand()*4|0);
    lv.push(level);const queue=[[r0,c0]];reg[r0][c0]=id;let n=1;
    while(queue.length&&n<size){const [r,c]=queue.shift();
      for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;
        if(n<size&&grid[rr]&&grid[rr][cc]===1&&reg[rr][cc]<0){reg[rr][cc]=id;n++;queue.push([rr,cc]);}}}
  }
  for(let it=0;it<40;it++){let changed=false;
    for(const [r,c] of cells){const a=reg[r][c];
      if(grid[r+1]&&grid[r+1][c]===1){const b=reg[r+1][c];if(b!==a&&lv[b]>lv[a]){lv[b]=lv[a];changed=true;}}
      for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;
        const rr=r+dr,cc=c+dc;if(!grid[rr]||grid[rr][cc]!==1)continue;const b=reg[rr][cc];
        if(b!==a&&lv[a]>=3&&lv[b]>=3){const k=b>a?b:a;lv[k]=2;changed=true;}}
    }
    if(!changed)break;
  }
  bl=grid.map((row,r)=>row.map((v,c)=>v===1?lv[reg[r][c]]:0));bregs=reg;
}

