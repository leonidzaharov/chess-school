/* Teacher-operated chess warm-up. All runtime files are local. */
(() => {
 'use strict';
 const C=ChessCore,D=ChessContent,B=ChessBoard,$=id=>document.querySelector('#'+id);
 const board=new B.Board($('boardHost'));
 const state={view:'menu',generation:0,phase:'start',busy:false,round:0,example:null,questions:[],questionIndex:0,score:0,missed:new Set(),stats:{correct:0,wrong:0,skipped:0},pieceType:'pawn',next:C.createCycle(),demoCounts:{}};
 const views=['queenView','menuView','introView','recognitionView','boardView','resultView','linearIntroView','linearBankView','linearTaskView','linearResultView'];
 function show(mode,view){
  if(state.view==='linear'&&mode!=='linear')linear.leave();
  if(state.view==='queen'&&mode!=='queen')queen.leave();
  if(!['queen','linear'].includes(mode)&&location.hash.startsWith('#/lesson/'))history.replaceState(null,'',location.pathname+location.search);
  board.cancel();state.generation++;state.busy=false;state.view=mode;
  for(const id of views)$(id).hidden=id!==view;
  $('homeButton').hidden=mode==='menu';$('guideButton').hidden=mode==='reference';
  window.scrollTo({top:0,behavior:'auto'});
 }
 function home(){show('menu','menuView');}
 const linear=WarmupLinearLesson.mount(view=>{
   show('linear',view);
   if(location.hash!=='#/lesson/2')history.replaceState(null,'','#/lesson/2');
 });
 const queen=mountQueen(()=>show('queen','queenView'));
 function route(){
   if(location.hash==='#/lesson/3')queen.open();
   else if(location.hash==='#/lesson/2')linear.open();
   else home();
 }
 window.addEventListener('hashchange',route);
 if(location.hash)route();
 function button(action,label,kind='primary',disabled=false){return '<button type="button" data-action="'+action+'" class="'+kind+'"'+(disabled?' disabled':'')+'>'+label+'</button>';}
 function cycle(host,current){$(host).innerHTML=C.ORDER.map(type=>'<span class="cycle-item'+(type===current?' current':'')+'"'+(type===current?' aria-current="step"':'')+'><img src="assets/cburnett/w-'+type+'.svg" alt=""><span>'+C.NAMES[type]+'</span></span>').join('');}
 function start(mode){
  if(mode==='reference'){begin(mode);return;}
  const introductions={
   trap:{title:'Ловушка на внимательность',copy:'Сначала вспомним названия фигур. В игре подпись может быть неверной — называйте саму фигуру.',controls:'Пробел — засчитать и открыть ответ. Другая буква — не засчитать.\nПосле раскрытия ответа пробел показывает следующую фигуру.'},
   blitz:{title:'Супер-блиц',copy:'Дети называют фигуру вслух. Педагог отмечает ответ. Каждая фигура встретится один раз за круг.',controls:'Пробел — засчитать. Другая буква — не засчитать.\nДля пропуска используйте кнопку «Пропустить».'},
   move:{title:'Как я хожу?',copy:'Покажите рукой путь фигуры. Затем посмотрите направление стрелки и сам ход на доске.',controls:'Пробел — следующий этап: показать направление, выполнить ход, перейти к следующей фигуре.\nМожно пользоваться кнопками на экране.'},
   challenge:{title:'Можно так ходить?',copy:'На доске предложен ход. Решите, можно ли его сделать, и объясните почему. В серии 12 заданий.',controls:'1 — можно. 2 — нельзя.\nПосле ответа пробел переключает задание. Можно пользоваться кнопками на экране.'}
  };
  const intro=introductions[mode];if(!intro)return;
  state.pendingMode=mode;show('intro','introView');
  $('introTitle').textContent=intro.title;$('introCopy').textContent=intro.copy;
  $('introControls').textContent=intro.controls;cycle('introCycle',null);
  $('beginSession').focus({preventScroll:true});
 }
 function begin(mode){
  state.next=C.createCycle();state.round=0;state.demoCounts={};state.phase='start';
  state.stats={correct:0,wrong:0,skipped:0};state.score=0;state.missed=new Set();
  if(mode==='trap'||mode==='blitz'){
   show(mode,'recognitionView');$('recognitionTitle').textContent=mode==='trap'?'Ловушка на внимательность':'Супер-блиц';
   $('recognitionInstruction').textContent=mode==='trap'?'Назовите фигуру. Подпись может вас запутать.':'Назовите фигуру — педагог засчитает ответ.';
   nextRecognition();return;
  }
  show(mode,'boardView');$('boardView').classList.toggle('reference-mode',mode==='reference');
  $('referenceTabs').hidden=mode!=='reference';$('referenceRules').hidden=mode!=='reference';$('generalRule').hidden=mode!=='reference';
  if(mode==='reference'){
   $('referenceTabs').innerHTML=C.ORDER.map(type=>'<button class="piece-tab" data-piece="'+type+'" aria-pressed="'+(type==='pawn')+'"><img src="assets/cburnett/w-'+type+'.svg" alt="">'+C.NAMES[type]+'</button>').join('');
   loadNextDemo('pawn');
  }else if(mode==='challenge'){
   state.questions=D.createChallengeSession();state.questionIndex=0;loadQuestion();
  }else loadNextDemo(state.next());
 }
 function recognitionScore(){
  const s=state.stats;$('recognitionScore').innerHTML='<span class="score-tag">Засчитано <b>'+s.correct+'</b></span><span class="score-tag">Не засчитано <b>'+s.wrong+'</b></span>'+(state.view==='blitz'?'<span class="score-tag">Пропущено <b>'+s.skipped+'</b></span>':'');
 }
 function nextRecognition(){
  state.pieceType=state.next();state.round++;state.phase='start';
  const type=state.pieceType,name=C.NAMES[type],others=C.ORDER.filter(t=>t!==type);
  $('recognitionPiece').setAttribute('src','assets/cburnett/w-'+type+'.svg');$('recognitionPiece').setAttribute('alt',name);
  $('recognitionLabel').classList.remove('truth');
  $('recognitionLabel').textContent=state.view==='trap'?(Math.random()<.2?name:C.NAMES[others[Math.floor(Math.random()*others.length)]]):'Кто это?';
  recognitionScore();
  $('recognitionActions').innerHTML=state.view==='trap'?button('reveal-trap','Показать правду!'):button('blitz-yes','✓ Засчитать','answer-button yes')+button('blitz-no','✕ Не засчитать','answer-button no')+button('blitz-skip','Пропустить','answer-button skip');
 }
 function revealTrap(result){
  if(state.view!=='trap'||state.phase!=='start')return;
  if(result){state.stats[result]++;recognitionScore();}
  state.phase='done';$('recognitionLabel').textContent=C.NAMES[state.pieceType];$('recognitionLabel').classList.add('truth');
  $('recognitionActions').innerHTML=button('next-trap','Следующая фигура','primary next');
 }
 function recordBlitz(result){if(state.view!=='blitz')return;state.stats[result]++;nextRecognition();}
 function steps(){
  const index=state.phase==='start'?0:state.phase==='arrow'?1:2;
  $('lessonSteps').innerHTML=['Подумай','Направление','Ход'].map((s,i)=>'<span class="step'+(i===index?' active':'')+'"'+(i===index?' aria-current="step"':'')+'>'+(i+1)+'. '+s+'</span>').join('');
 }
 function loadNextDemo(type){
  const count=state.demoCounts[type]||0;state.demoCounts[type]=count+1;state.round++;
  loadDemo({...D.DEMOS[type][count%D.DEMOS[type].length],type});
 }
 function loadDemo(example){
  board.cancel();state.generation++;state.example=example;state.pieceType=example.type;state.phase='start';state.busy=false;
  const isRef=state.view==='reference',ref=D.REFERENCE[example.type];
  $('roundInfo').textContent=isRef?'Памятка · '+example.title:'Как я хожу? · Круг '+Math.ceil(state.round/6);
  $('lessonTitle').textContent=C.NAMES[example.type];$('lessonPrompt').textContent=isRef?ref.tag:'Как может пойти эта фигура? Покажите рукой.';
  $('referenceRules').innerHTML=ref.rules.map(s=>'<li>'+s+'</li>').join('');
  for(const tab of $('referenceTabs').querySelectorAll('[data-piece]'))tab.setAttribute('aria-pressed',String(tab.dataset.piece===example.type));
  $('lessonFeedback').hidden=true;board.render(example.position,{from:example.from});
  $('boardCaption').textContent='Начало: '+example.from+'. Выбранная фигура выделена жёлтым.';
  steps();lessonActions();
 }
 function lessonActions(){
  const isRef=state.view==='reference';let label=state.phase==='start'?'Показать направление':state.phase==='arrow'?'Показать ход':state.phase==='moving'?'Фигура идёт…':isRef?'Повторить пример':'Следующая фигура';
  $('lessonActions').innerHTML=button('lesson',label,state.phase==='done'?'primary next':'primary',state.busy)+(isRef?button('reference-next','Другой пример','quiet-button',state.busy):'');
 }
 async function advanceLesson(){
  if(!['move','reference'].includes(state.view)||state.busy)return;
  const ex=state.example;
  if(state.phase==='start'){
   state.phase='arrow';board.arrow(ex,'#ffea00',ex.type==='knight');
   $('lessonFeedback').hidden=false;$('lessonFeedback').classList.remove('incorrect');
   $('lessonFeedback').textContent=ex.type==='knight'?'Считаем по клеткам: две прямо и одна в сторону. Затем конь прыгнет.':ex.title+'. Посмотрите на направление стрелки.';
   $('boardCaption').textContent=ex.from+' → '+ex.to;steps();lessonActions();return;
  }
  if(state.phase==='arrow'){
   state.busy=true;state.phase='moving';steps();lessonActions();const token=state.generation;
   const finished=await board.animate(ex);
   if(!finished||token!==state.generation)return;
   state.busy=false;state.phase='done';$('lessonFeedback').textContent=ex.note;steps();lessonActions();return;
  }
  if(state.phase==='done'){if(state.view==='reference')loadDemo(ex);else loadNextDemo(state.next());}
 }
 function loadQuestion(){
  board.cancel();state.generation++;state.phase='question';state.busy=false;
  const q=state.questions[state.questionIndex];state.example=q;state.pieceType=q.type;
  $('roundInfo').textContent='Задание '+(state.questionIndex+1)+' из 12 · Верно: '+state.score;
  $('lessonTitle').textContent='Можно так ходить?';$('lessonPrompt').textContent=C.NAMES[q.type]+': '+q.from+' → '+q.to+'. Посмотрите на путь и другие фигуры.';
  $('lessonSteps').innerHTML='';$('lessonFeedback').hidden=true;
  $('lessonActions').innerHTML=button('yes','✓ Можно','answer-button yes')+button('no','✕ Нельзя','answer-button no');
  $('boardCaption').textContent='Стрелка показывает предложенный ход. Он может быть неверным.';
  board.render(q.position,{from:q.from});board.arrow(q,'#ffea00',q.type==='knight');
 }
 async function answerQuestion(answer){
  if(state.view!=='challenge'||state.phase!=='question'||state.busy)return;
  const q=state.example,result=C.evaluateMove(q.position,q.from,q.to),correct=answer===result.legal;
  state.phase='answered';if(correct)state.score++;else state.missed.add(q.type);
  $('roundInfo').textContent='Задание '+(state.questionIndex+1)+' из 12 · Верно: '+state.score;
  $('lessonFeedback').hidden=false;$('lessonFeedback').classList.toggle('incorrect',!correct);
  $('lessonFeedback').innerHTML='<strong>'+(correct?'Верно!':result.legal?'Так ходить можно.':'Так ходить нельзя.')+'</strong>'+q.explanation;
  board.explain(q,result.legal,result.focus);
  if(result.legal){
   state.busy=true;$('lessonActions').innerHTML=button('next-question','Показываем ход…','primary',true);const token=state.generation;
   const finished=await board.animate(q);if(!finished||token!==state.generation)return;state.busy=false;
  }
  $('lessonActions').innerHTML=button('next-question',state.questionIndex===11?'Посмотреть результат':'Следующее задание','primary next');
 }
 function nextQuestion(){
  if(state.view!=='challenge'||state.phase!=='answered'||state.busy)return;
  state.questionIndex++;if(state.questionIndex<12){loadQuestion();return;}
  show('result','resultView');$('resultScore').textContent=state.score+' / 12';
  $('resultCopy').textContent=state.missed.size?'Можно повторить: '+[...state.missed].map(t=>C.NAMES[t].toLowerCase()).join(', ')+'. Откройте памятку и посмотрите примеры.':'Все ответы верные. Теперь объясните правила друг другу!';
 }
 function action(name){
  if(name==='begin-mode'&&state.view==='intro'){const mode=state.pendingMode;state.pendingMode=null;begin(mode);}
  else if(name==='lesson')advanceLesson();
  else if(name==='reference-next'&&state.view==='reference'&&!state.busy)loadNextDemo(state.pieceType);
  else if(name==='yes')answerQuestion(true);
  else if(name==='no')answerQuestion(false);
  else if(name==='next-question')nextQuestion();
  else if(name==='reveal-trap')revealTrap();
  else if(name==='next-trap'&&state.view==='trap'&&state.phase==='done')nextRecognition();
  else if(name==='blitz-yes')recordBlitz('correct');
  else if(name==='blitz-no')recordBlitz('wrong');
  else if(name==='blitz-skip')recordBlitz('skipped');
 }
 document.addEventListener('click',event=>{
  const game=event.target.closest?.('[data-game]');if(game){start(game.dataset.game);return;}
  const choice=event.target.closest?.('[data-piece]');if(choice&&state.view==='reference'){loadNextDemo(choice.dataset.piece);return;}
  const control=event.target.closest?.('[data-action]');if(control&&!control.disabled)action(control.dataset.action);
 });
 $('homeButton').addEventListener('click',home);$('resultHome').addEventListener('click',home);
 $('brandHome').addEventListener('click',e=>{e.preventDefault();home();});
 $('guideButton').addEventListener('click',()=>start('reference'));$('playAgain').addEventListener('click',()=>start('challenge'));
 $('fullscreenButton').addEventListener('click',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else $('fullscreenButton').title='Разверните окно браузера или нажмите F11';}catch{$('fullscreenButton').title='Для полного экрана нажмите F11';}
 });
 document.addEventListener('fullscreenchange',()=>{$('fullscreenButton').setAttribute('aria-label',document.fullscreenElement?'Выйти из полного экрана':'На весь экран');});
 document.addEventListener('keydown',event=>{
  if($('lessonsMenu').open)return;
  if(event.repeat||event.ctrlKey||event.altKey||event.metaKey)return;
  if(event.key==='Escape'){if(!document.fullscreenElement)home();return;}
  if(event.target.closest?.('.topbar'))return;
  const space=event.key===' '||event.code==='Space',letter=event.key.length===1&&!space;
  if(state.view==='intro'&&space){event.preventDefault();action('begin-mode');}
  else if(state.view==='blitz'&&(space||letter)){event.preventDefault();recordBlitz(space?'correct':'wrong');}
  else if(state.view==='trap'&&(space||letter)){
   event.preventDefault();if(state.phase==='done'){if(space)nextRecognition();}else revealTrap(space?'correct':'wrong');
  }else if(['move','reference'].includes(state.view)&&space&&!event.target.closest?.('button,a,input,select,textarea')){event.preventDefault();advanceLesson();}
  else if(state.view==='challenge'){
   if(state.phase==='question'&&(event.key==='1'||event.key==='2')){event.preventDefault();answerQuestion(event.key==='1');}
   else if(state.phase==='answered'&&space&&!event.target.closest?.('button,a,input,select,textarea')){event.preventDefault();nextQuestion();}
  }
 });
})();


