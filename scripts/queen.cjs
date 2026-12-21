// Retrograde analysis. Key = white king, queen, black king in base 64.
const fs=require('node:fs');
const {Chess}=require('../vendor/chess.js');
const range=Array.from({length:64},(_,i)=>i);
const x=i=>i%8,y=i=>i>>3;
const near=(a,b)=>Math.max(Math.abs(x(a)-x(b)),Math.abs(y(a)-y(b)))<=1;
const adj=range.map(a=>range.filter(b=>a!==b&&near(a,b)));
const rays=range.map(a=>adj[a].map(b=>{
  const line=[b];
  while(line.at(-1)+b-a>=0&&line.at(-1)+b-a<64&&near(line.at(-1),line.at(-1)+b-a))line.push(line.at(-1)+b-a);
  return line;
}));
const key=(k,q,b)=>k*4096+q*64+b;
const attacks=new Uint8Array(64**3);
for(const k of range)for(const q of range)for(const ray of rays[q])for(const b of ray){
  if(k===b)break;
  attacks[key(k,q,b)]=1;
}
const white=new Uint8Array(64**3),black=white.slice(), groups=[[],[],[],[],[]];
for(let d=1;d<=4;d++){
  for(const k of range)for(const q of range)if(k!==q)for(const b of range){
    const i=key(k,q,b);
    if(black[i]||q===b||near(k,b))continue;
    let worst=0;
    for(const t of adj[b]){
      if(near(k,t)||attacks[key(k,q,t)])continue;
      const score=white[key(k,q,t)];
      if(t===q||!score){worst=99;break}
      worst=Math.max(worst,score);
    }
    if(worst<99&&(worst||attacks[i]))black[i]=worst+1;
  }
  for(const k of range)for(const q of range)if(k!==q)for(const b of range){
    const i=key(k,q,b);
    if(white[i]||q===b||near(k,b)||attacks[i])continue;
    let win=adj[k].some(t=>t!==q&&!near(t,b)&&black[key(t,q,b)]);
    if(!win)outer:for(const ray of rays[q])for(const t of ray){
      if(t===k||t===b)break;
      if(black[key(k,t,b)]){win=true;break outer}
    }
    if(win){white[i]=d;groups[d].push([k,q,b])}
  }
}
let seed=789;
const square=i=>'abcdefgh'[x(i)]+(1+y(i));
const bank={};
for(let d=1;d<=4;d++){
 const pool=groups[d]; console.log(d,pool.length);
 bank['queen'+d]=Array.from({length:64},()=>{
  seed=seed*16807%2147483647;
  const [k,q,b]=pool.splice(seed%pool.length,1)[0];
  const g=new Chess();g.clear();
  for(const [color,type,i] of [['w','k',k],['w','q',q],['b','k',b]])g.put({type,color},square(i));
  return {id:key(k,q,b),fen:g.fen(),depth:d};
 });
}
// Only store positions reachable in time, grouped by queen and kings.
fs.writeFileSync('queen-data.js','globalThis.QueenData='+JSON.stringify({bank,black:Buffer.from(black).toString('base64')})+';\n');

