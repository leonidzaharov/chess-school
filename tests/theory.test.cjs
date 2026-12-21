const assert=require('node:assert/strict'),test=require('node:test');
global.ChessBoard=require('../board');
global.WarmupChess=require('../vendor/chess');
global.WarmupLessonRules=require('../lesson-rules');
global.document={createElement:()=>({style:{}})};
require('../theory');
test('theory labels every named square and finishes with mate',()=>{
 const sample=require('../queen-method')(WarmupChess.Chess,0);
 const el={replaceChildren(){},append(){}};
 let tags=[],pos;
 const svg={insertAdjacentHTML(_,s){if(s.includes('theory-tag'))tags.push(s.match(/>([a-h][1-8])<\/text>/)[1])}};
 const board={render(p){pos=p},mark(){},host:{querySelector:()=>svg,querySelectorAll:()=>[]}};
 for(let i=0;i<36;i++){
  tags=[];
  if(i<16)Teaching.queenFrame(board,el,i,sample.moves);
  else if(i<32)Teaching.queenFrame(board,el,i-16,require('../queen-method')(WarmupChess.Chess,2).moves,true);else Teaching.ladderFrame(board,el,i-32);
  assert.deepEqual(tags,[...new Set(el.textContent.match(/[a-h][1-8]/g))]);
  assert.ok(tags.length>1);
 }
 const g=new WarmupChess.Chess('8/4k3/R7/1R6/8/8/8/4K3 w - - 0 1');
 for(const m of ['b5b7','e7d8','a6a8'])g.move(m);
 assert.equal(g.isCheckmate(),true);
 assert.deepEqual(pos,WarmupLessonRules.positionMap(g));
});

