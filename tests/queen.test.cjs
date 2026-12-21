const test=require('node:test'),assert=require('node:assert/strict');
const {Chess}=require('../vendor/chess');
require('../queen-data');require('../queen-rules');
const {options,defense}=QueenRules;

test('256 distinct exercises, legal solutions against all replies',()=>{
 const seen=new Set();
 function prove(g,n){
  const best=options(g,n);
  assert.ok(best.length);
  g.move(best[0]);
  if(n===1||g.isCheckmate())assert.ok(g.isCheckmate());
  else {
   const replies=g.moves();
   assert.ok(replies.length);
   for(const m of replies){
    g.move(m);
    prove(g,n-1);
    g.undo();
   }
  }
  g.undo();
 }
 for(const t of Object.values(QueenData.bank).flat()){
  seen.add(t.fen);
  const g=new Chess(t.fen);
  assert.equal(options(g,t.depth-1).length,0);
  prove(g,t.depth);
  for(let n=t.depth;n>0;n--){
   g.move(options(g,n)[0]);
   if(n>1)g.move(defense(g,n-1));
  }
  assert.ok(g.isCheckmate());
 }
 assert.equal(seen.size,256);
});


test('64 guided routes, knight distance, stalemate trap and mate',()=>{
 const make=require('../queen-method');
 const seen=new Set();
 for(let i=0;i<64;i++){
  const t=make(Chess,i),g=new Chess(t.fen);
  seen.add(t.fen);
  for(const [j,m] of t.moves.entries()){
   if(j===6){
    const a=t.moves[4],b=t.moves[5];
    const to=String.fromCharCode(a.to.charCodeAt(0)+b.to.charCodeAt(0)-b.from.charCodeAt(0))+(+a.to[1]+Number(b.to[1])-Number(b.from[1]));
    g.move({from:m.from,to});
    assert.ok(g.isStalemate());g.undo();
   }
   g.move(m);
   if(j<6&&j%2===0){
    const k=t.moves[j+1].from;
    assert.equal(Math.abs((m.to.charCodeAt(0)-k.charCodeAt(0))*(m.to[1]-k[1])),2);
   }
   if(j<14)assert.ok(!g.isGameOver());
  }
  assert.ok(g.isCheckmate());
 }
 assert.equal(seen.size,64);



});
