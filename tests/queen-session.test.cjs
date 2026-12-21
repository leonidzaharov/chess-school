const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
require('../queen-data');require('../queen-rules');
const {levelFor}=QueenRules;
test('3 warmups, streak of four unaided, then accuracy, cap and finish',()=>{
 const results=[];
 for(const n of [0,0,0,1,1,1,1,2,2,2,2,2,3,3,3]){
  assert.equal(levelFor(results),n);results.push({level:n,clean:true});
 }
 assert.equal(levelFor(results),null);
 results.length=12;results[7].clean=false;results[0].clean=false;
 assert.equal(levelFor(results),3);
 results[1].clean=false;
 assert.equal(levelFor(results),2);
 results.length=7;results[5].clean=false;
 assert.equal(levelFor(results),1);
});
test('automatic demos, idle board, 15 solved tasks, hint, replay and cancellation',async()=>{
 const nodes={};let scheduled,position;
 function element(){return {dataset:{},children:[],innerHTML:'',append(el){this.children.push(el)},close(){},toggleAttribute(){},setAttribute(){}}}
 const context={
  document:{getElementById:id=>nodes[id]??=element(),createElement:element},
  location:{hash:'#/lesson/3'},clearTimeout(){scheduled=null},setTimeout(fn){scheduled=fn},
  ChessBoard:{Board:class{render(p){position=p} cancel(){} arrow(){} async animate(){}}},
  WarmupChess:require('../vendor/chess'),WarmupLessonRules:require('../lesson-rules'),
  makeQueenLesson:require('../queen-method'),bindChessDrag:()=>()=>{},Teaching:{queenFrame(){}},atob
 };
 vm.createContext(context);
 for(const file of ['queen-data','queen-rules','queen'])vm.runInContext(fs.readFileSync(require.resolve('../'+file+'.js'),'utf8'),context);
 const api=context.mountQueen(()=>{});api.open();
 const click=q=>nodes.qActions.onclick({target:{dataset:{q}}});
 const turn=()=>new Promise(resolve=>setImmediate(resolve));
 for(let n=0;n<32;n++){
  assert.equal(nodes.qSquares.hidden,true);
  assert.equal(nodes.qActions.innerHTML.match(/<button/g).length,1);
  scheduled();await turn();
 }
 assert.equal(scheduled,null);
 assert.match(nodes.qActions.innerHTML,/Решить задачи/);
 click('start');
 for(let i=0;i<15;i++){
  assert.equal(nodes.qStage.textContent,'Задача '+(i+1)+' из 15');
  if(i===1)click('hint');
  for(let n=3;nodes.queenView.dataset.mode==='play';n--){
   assert.ok(n>0);
   const game=new context.WarmupChess.Chess();game.clear();
   for(const [sq,p] of Object.entries(position))game.put({color:p[0],type:p[1]},sq);
   const opt=[1,2,3].map(d=>QueenRules.options(game,d)).find(a=>a.length)[0];
   for(const square of [opt.from,opt.to])nodes.qSquares.onclick({target:{dataset:{square}}});
   await turn();
  }
  if(i<14)click('next');
 }
 assert.equal(nodes.queenView.dataset.mode,'end');
 assert.match(nodes.qText.textContent,/14 из 15/);
 click('start');assert.equal(nodes.qStage.textContent,'Задача 1 из 15');
 api.open();api.leave();assert.equal(scheduled,null);
});
