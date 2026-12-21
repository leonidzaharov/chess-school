function mountQueen(show){
 'use strict';
 const $=id=>document.getElementById(id);
 const board=new ChessBoard.Board($('qArt')), {Chess}=WarmupChess;
 const view=$('queenView'),tiles=$('qSquares'),actions=$('qActions'),copy=$('qText');
 const {total,levelFor,options,score,defense}=QueenRules;
 const samples=[0,2].map(n=>makeQueenLesson(Chess,n));
 let storage;
 try{storage=localStorage}catch{}
 const deck=WarmupLessonRules.createDecks(QueenData.bank,storage,Math.random,'school.queen.v1');
 let game,mode,frame,side,timer,selected,busy,results,level,left,clean,hinted,epoch=0;
 const used=new Set();
 const titles=['Поставьте мат','Мат в один ход','Мат в два хода','Мат в три хода'];
 const btn=(id,label,primary=true)=>'<button data-q="'+id+'" class="'+(primary?'primary':'qLink')+'">'+label+'</button>';
 function say(stage,title,text,buttons){
  $('qStage').textContent=stage;
  $('qTitle').textContent=title;
  copy.textContent=text;
  actions.innerHTML=buttons;
 }
 function modeOf(value){
  mode=view.dataset.mode=value;
  tiles.hidden=mode!=='play';
  $('qTurn').hidden=mode!=='play';
  $('qTrack').hidden=!['play','success','end'].includes(mode);
 }
 function render(){
  const pos=WarmupLessonRules.positionMap(game);
  board.render(pos,{from:selected});
  if(tiles.hidden)return;
  for(const tile of tiles.children){
   const s=tile.dataset.square;
   tile.toggleAttribute('data-grab',pos[s]?.startsWith('w'));
   tile.setAttribute('aria-label',s+' '+({wk:'белый король',wq:'белый ферзь',bk:'чёрный король'}[pos[s]]||''));
  }
  if(hinted)board.arrow(options(game,left)[0],'#00765b');
 }
 function leave(){
  clearTimeout(timer);epoch++;cancelDrag();board.cancel();busy=false;selected=null;mode='off';
 }
 function open(){
  $('lessonsMenu').close();show();
  if(location.hash!=='#/lesson/3')history.replaceState(null,'','#/lesson/3');
  $('qUrl').hidden=true;intro();
 }
 function auto(delay){
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(document.hidden||$('lessonsMenu').open){auto(1200);return}
   advance();
  },delay);
 }
 function intro(){
  leave();modeOf('intro');side=0;frame=-1;game=new Chess(samples[0].fen);render();
  say('Занятие 3','Мат ферзём и королём','Сейчас вы узнаете, как поставить мат. Посмотрите два примера.',btn('step','Далее'));
  auto(4600);
 }
 function explain(){
  modeOf('demo');render();
  const last=frame===15&&side===1;
  const title=frame===15?'Мат!':frame%2?'Ответ чёрных':samples[side].step[frame/2][0];
  say(side?'Пример 2 из 2 · Нижний угол':'Пример 1 из 2 · Верхний угол',title,'',
    last?btn('start','Решить задачи')+btn('repeat','Вернуться к объяснению',false):btn('step','Далее'));
  Teaching.queenFrame(board,copy,frame,samples[side].moves,side===1);
  if(!last)auto(Math.max(3200,copy.textContent.length*64));
 }
 async function move(m){
  const token=epoch;
  busy=true;
  const played=game.move(m);
  await board.animate({...played,afterPosition:WarmupLessonRules.positionMap(game)},520);
  if(token!==epoch)return false;
  busy=false;return true;
 }
 async function advance(){
  if(busy||!['intro','demo'].includes(mode))return;
  clearTimeout(timer);
  if(frame===15){
   if(side)return;
   side=1;frame=0;game=new Chess(samples[side].fen);
  }else{
   if(frame>=0&&!await move(samples[side].moves[frame]))return;
   frame++;
  }
  explain();
 }
 function track(){
  $('qTrack').innerHTML=Array.from({length:total},(_,i)=>{
   const state=results[i]?(results[i].clean?'clean':'helped'):i===results.length?'current':'';
   return '<i class="'+state+'"></i>';
  }).join('');
 }
 function next(){
  leave();level=levelFor(results);
  if(level===null){end();return}
  if(!level){
   const sample=makeQueenLesson(Chess,[0,2,1][results.length]);
   game=new Chess(sample.fen);
   for(const m of sample.moves.slice(0,-1))game.move(m);
  }else{
   let fen;
   do{fen=deck.draw('queen'+level).fen}while(used.has(fen.split(' ')[0]));
   game=new Chess(fen);
  }
  used.add(game.fen().split(' ')[0]);
  left=level||1;clean=true;hinted=false;
  modeOf('play');track();practice();
 }
 function practice(message=''){
  render();
  const prompt=!level?'Поставьте ферзя рядом с чёрным королём под защитой белого.':
    level>1?'Ваш ход '+(level-left+1)+' из '+level:'';
  say('Задача '+(results.length+1)+' из '+total,titles[level],message||prompt,
   hinted?'':btn('hint','Подсказка',false));
 }
 function finish(){
  results.push({level,clean});
  if(results.length===total){end();return}
  modeOf('success');render();track();
  const upcoming=levelFor(results);
  say('Задача '+results.length+' из '+total,'Мат!',
   upcoming>level?['','Теперь найдите мат в один ход.','Четыре подряд! Попробуйте мат в два хода.','Теперь попробуйте мат в три хода.'][upcoming]:
    clean?'С первой попытки!':'Вы нашли решение!',btn('next','Далее'));
 }
 function end(){
  modeOf('end');render();track();
  const good=results.filter(r=>r.clean).length;
  say('Решено 15 из 15','Урок пройден!', 'С первой попытки без подсказок — '+good+' из 15 ('+Math.round(good*100/total)+'%).',
   btn('start','Повторить заново')+btn('home','В меню',false));
 }
 function mistake(text){
  clean=false;practice(text);
 }
 async function play(m){
  game.move(m);
  const distance=score(game);
  if(!distance||distance>left){
   const why=game.isStalemate()?'Пат. Как оставить королю ход без шаха?':
    game.moves({verbose:true}).some(r=>r.captured==='q')?'Король может взять ферзя. Кто его защитит?':
    left===1&&!game.isCheck()?'Нет шаха. Как напасть на короля?':
    left===1?'У короля есть выход. Как его закрыть?':'Так мат займёт больше ходов. Какие поля можно отрезать?';
   game.undo();mistake(why);return;
  }
  game.undo();
  if(!await move(m))return;
  if(game.isCheckmate()){finish();return}
  left=distance-1;hinted=false;
  const reply=defense(game,left);
  if(!await move(reply))return;
  practice();board.arrow(reply,'#137c52');
 }
 for(let r=8;r>0;r--)for(const file of 'abcdefgh'){
  const tile=document.createElement('button');
  tile.dataset.square=file+r;tile.className='linear-square';tiles.append(tile);
 }
 const cancelDrag=bindChessDrag(tiles,board,s=>mode==='play'&&!busy&&game.get(s)?.color==='w',(from,to)=>{
  if(to)selected=from;choose(to||from);
 });
 tiles.onclick=e=>choose(e.target.dataset.square);
 function choose(s){
  if(mode!=='play'||!s||busy)return;
  if(game.get(s)?.color==='w'){selected=selected===s?null:s;render();return}
  if(!selected)return;
  const m=game.moves({square:selected,verbose:true}).find(m=>m.to===s);
  selected=null;
  if(m)play(m);else mistake('Так ходить нельзя. Попробуйте другое поле.');
 }
 actions.onclick=e=>{
  if(busy)return;
  switch(e.target.dataset.q){
   case 'step':advance();break;
   case 'repeat':intro();break;
   case 'start':results=[];used.clear();next();break;
   case 'home':$('homeButton').click();break;
   case 'hint':clean=false;hinted=true;selected=null;practice('Попробуйте ход по стрелке.');break;
   case 'next':next();break;
  }
 };
 $('qOpen').onclick=open;
 for(const [id,n] of [['q',3],['l',2]]){
  $(id+'Share').onclick=async()=>{
   const out=$(id+'Url');out.hidden=false;
   if(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)){
    out.textContent='Для отправки ссылки откройте урок на опубликованном сайте.';return;
   }
   const url=new URL('#/lesson/'+n,location.href).href;
   try{await navigator.clipboard.writeText(url);out.textContent='Ссылка скопирована · '+url}
   catch{out.textContent=url}
  };
 }

 return {open,leave};
}
