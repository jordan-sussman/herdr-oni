// Dumps every plate picture, one byte a cell: whole dots across, half dots down. Fails on a blank patch in the ground.
const fs=require('fs');const {plate,REEL,PW,PH}=new Function(fs.readFileSync('relief.js','utf8')+';return {plate,REEL,PW,PH}')();
const index=[],out=[];
for(const [state,layer] of [['idle'],['working'],['blocked','body'],['blocked','eyeLines'],['blocked','eyes'],['done']]){const [sec,fps]=REEL[state],n=sec*fps,all=[];index.push([layer||state,n]);
 for(let i=0;i<n;i++){const f=plate(state,i/fps,layer),a=Buffer.alloc(PW*PH*2);for(let j=0;j<a.length;j++)a[j]=f(j%PW,Math.floor(j/PW)/2)?1:0;all.push(a);out.push(a)}
 // The first row must be whole in every column.
 // Far from the body every column must hold 18 plates on the same rows; nowhere may a slot be wider than 4 dots.
 let gap=0,top=0;const count=new Set();if(!/eye/.test(layer))for(const a of all){let run=0;for(let x=0;x<PW;x++){let on=0,n=0;if(x%20<16&&!(a[2*PW+x]&&a[3*PW+x]))top++;for(let y=0;y<PH*2;y++){const v=a[y*PW+x];on|=v;if(v&&!(y&&a[(y-1)*PW+x]))n++}run=on?0:run+1;gap=Math.max(gap,run);if(x>=222&&on)count.add(n)}}
 const diff=all.map((a,i)=>{const b=all[(i+1)%n];let d=0;for(let j=0;j<a.length;j++)d+=a[j]!==b[j];return d/a.length*100});
 console.log((layer||state).padEnd(9),n+' pictures','widest slot',gap,'plates in the last column',[...count].join('/')||'-','broken top plates',top,'change per step: max',Math.max(...diff).toFixed(1)+'%','at the loop seam',diff[n-1].toFixed(1)+'%');if(gap>4||top||[...count].some(n=>n!==18))process.exitCode=1}
fs.writeFileSync('frames.bin',Buffer.concat(out));fs.writeFileSync('frames.json',JSON.stringify(index));
