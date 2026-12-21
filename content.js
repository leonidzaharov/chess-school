(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./core.js'):root.ChessCore);if(typeof module==='object'&&module.exports)module.exports=api;else root.ChessContent=api;})(typeof globalThis!=='undefined'?globalThis:this,function(C){
 'use strict';
 const base={h1:'wk',a8:'bk'};
 const demo=(title,from,to,position,note)=>({title,from,to,position:{...base,...position},note});
 const DEMOS={
  pawn:[
   demo('Один шаг вперёд','e2','e3',{e2:'wp'},'Белая пешка идёт вверх по доске, на одну свободную клетку.'),
   demo('Первый ход — на две клетки','e2','e4',{e2:'wp'},'С начального поля можно на одну или две клетки. Обе клетки впереди должны быть свободны.'),
   demo('Пешка бьёт по диагонали','e4','d5',{e4:'wp',d5:'br'},'Пешка бьёт на одну клетку по диагонали вперёд. Назад она не ходит.'),
   demo('Превращение пешки','e7','e8',{e7:'wp'},'На последней горизонтали пешка превращается в ферзя, ладью, слона или коня. Здесь выбираем ферзя.')
  ],
  rook:[
   demo('Ладья идёт по вертикали','d4','d7',{d4:'wr'},'На любое число свободных клеток по одной прямой. Через фигуры нельзя.'),
   demo('Ладья идёт по горизонтали','d2','g2',{d2:'wr'},'За один ход — одно направление: вправо, влево, вперёд или назад.')
  ],
  bishop:[
   demo('Слон идёт по диагонали','c1','h6',{c1:'wb'},'На любое число свободных клеток по диагонали. Цвет полей не меняется.'),
   demo('Ещё одна диагональ','f1','b5',{f1:'wb'},'Слон может идти по диагонали вперёд и назад. Через фигуры нельзя.')
  ],
  knight:[
   demo('Прыжок коня','b1','c3',{b1:'wn',b2:'wp',c2:'wp'},'Две клетки прямо и одна в сторону. Конь перепрыгивает, а пешки остаются на месте.'),
   demo('Конь берёт на поле приземления','d4','f5',{d4:'wn',e4:'bp',f5:'br'},'На поле приземления — ладья соперника. Конь берёт её; пешка на e4 остаётся.')
  ],
  queen:[
   demo('Ферзь идёт по прямой','d4','d7',{d4:'wq'},'Ферзь ходит по горизонтали, вертикали или диагонали. Здесь — одна вертикаль.'),
   demo('Ферзь идёт по диагонали','d4','g7',{d4:'wq'},'На любое число свободных клеток. За один ход нельзя повернуть или перепрыгнуть.')
  ],
  king:[
   demo('Один шаг короля','e3','f4',{h1:undefined,e3:'wk'},'На одну клетку в любую сторону. На атакованное поле нельзя.'),
   demo('Король идёт в сторону','e1','f1',{h1:undefined,e1:'wk'},'Король проверяет безопасность конечной клетки. Здесь f1 не под ударом.')
  ]
 };
 for(const list of Object.values(DEMOS))for(const s of list)for(const k of Object.keys(s.position))if(!s.position[k])delete s.position[k];
 const REFERENCE={
  pawn:{tag:'Вперёд — ходит. По диагонали — бьёт.',rules:['Ходит вперёд на одну свободную клетку. Назад и вбок нельзя.','С начального поля может на две клетки, если обе клетки впереди свободны.','Бьёт на одну клетку по диагонали вперёд.','На последней горизонтали превращается в ферзя, ладью, слона или коня.']},
  rook:{tag:'По горизонтали и вертикали',rules:['На любое число свободных клеток по одной прямой.','Через свои и чужие фигуры не перепрыгивает.','Берёт фигуру соперника на конечном поле.']},
  bishop:{tag:'По диагоналям',rules:['На любое число свободных клеток по диагонали.','Через фигуры не перепрыгивает.','Всю игру остаётся на полях одного цвета.']},
  knight:{tag:'Две клетки прямо и одна в сторону',rules:['Прыгает буквой «Г» в любую сторону.','Может перепрыгивать через свои и чужие фигуры.','Берёт только фигуру на поле приземления; остальные остаются на месте.','Каждый ход меняет цвет поля.']},
  queen:{tag:'Прямая или диагональ',rules:['Ходит как ладья и слон: по горизонтали, вертикали или диагонали.','На любое число свободных клеток в одном направлении.','Через фигуры не перепрыгивает.']},
  king:{tag:'Одна безопасная клетка',rules:['Обычный ход — на одну клетку в любую сторону.','На атакованное поле ходить нельзя.','Нельзя оставлять своего короля под шахом.']}
 };
 const TASKS=[];
 function task(type,id,allowed,from,to,p,explanation){const position={...base,...p};for(const k of Object.keys(position))if(!position[k])delete position[k];TASKS.push({type,id,allowed,from,to,position,explanation});}
 task('pawn','pawn-step',true,'e2','e3',{e2:'wp'},'Можно: пешка идёт на одну свободную клетку вперёд.');
 task('pawn','pawn-double',true,'e2','e4',{e2:'wp'},'Можно: это первое движение пешки с начального поля, обе клетки свободны.');
 task('pawn','pawn-capture',true,'e4','d5',{e4:'wp',d5:'br'},'Можно: пешка бьёт фигуру соперника по диагонали вперёд.');
 task('pawn','pawn-promote',true,'e7','e8',{e7:'wp'},'Можно: на последней горизонтали пешка превращается. Здесь — в ферзя.');
 task('pawn','pawn-right',false,'e4','f4',{e4:'wp'},'Нельзя: пешка не ходит вбок. Она ходит вперёд, а бьёт по диагонали.');
 task('pawn','pawn-back',false,'e4','e3',{e4:'wp'},'Нельзя: пешка не ходит назад.');
 task('pawn','pawn-blocked',false,'e2','e4',{e2:'wp',e3:'bp'},'Нельзя: пешка на e3 закрывает дорогу. Перепрыгнуть её нельзя.');
 task('pawn','pawn-empty',false,'e4','d5',{e4:'wp'},'Нельзя: по диагонали пешка ходит только при взятии. Поле d5 пустое.');
 task('pawn','pawn-front-capture',false,'e4','e5',{e4:'wp',e5:'br'},'Нельзя: пешка не бьёт прямо перед собой.');
 task('rook','rook-line',true,'d4','d7',{d4:'wr'},'Можно: ладья идёт по свободной вертикали.');
 task('rook','rook-capture',true,'d2','g2',{d2:'wr',g2:'br'},'Можно: ладья берёт чужую ладью на конечном поле. Путь свободен.');
 task('rook','rook-jump',false,'a1','a6',{a8:undefined,h8:'bk',a1:'wr',a3:'wp',a6:'br'},'Нельзя: пешка на a3 закрывает путь к ладье. Ладья не перепрыгивает.');
 task('rook','rook-diagonal',false,'d4','f6',{d4:'wr'},'Нельзя: ладья не ходит по диагонали.');
 task('bishop','bishop-line',true,'c1','h6',{c1:'wb'},'Можно: свободная диагональ, все поля одного цвета.');
 task('bishop','bishop-capture',true,'f1','b5',{f1:'wb',b5:'bp'},'Можно: слон берёт пешку на конце свободной диагонали.');
 task('bishop','bishop-jump',false,'c1','h6',{c1:'wb',d2:'wp'},'Нельзя: своя пешка на d2 закрывает диагональ.');
 task('bishop','bishop-straight',false,'c1','c4',{c1:'wb'},'Нельзя: слон ходит только по диагонали.');
 task('knight','knight-jump',true,'b1','c3',{b1:'wn',b2:'wp',c2:'wp'},'Можно: конь перепрыгивает через фигуры. Обе пешки остаются.');
 task('knight','knight-capture',true,'d4','f5',{d4:'wn',e4:'bp',f5:'br'},'Можно: конь берёт ладью на f5, а пешка на e4 остаётся.');
 task('knight','knight-straight',false,'b1','b3',{b1:'wn'},'Нельзя: конь не ходит прямо. Нужно две клетки прямо и одну в сторону.');
 task('knight','knight-own',false,'d4','f5',{d4:'wn',f5:'wp'},'Нельзя: на поле приземления стоит своя пешка.');
 task('queen','queen-straight',true,'d4','d7',{d4:'wq'},'Можно: ферзь идёт по свободной вертикали.');
 task('queen','queen-diagonal',true,'d4','g7',{d4:'wq'},'Можно: ферзь идёт по свободной диагонали.');
 task('queen','queen-knight',false,'d4','f5',{d4:'wq'},'Нельзя: ферзь не ходит как конь. Нужна прямая или диагональ.');
 task('queen','queen-blocked',false,'d4','d7',{d4:'wq',d5:'bp'},'Нельзя: пешка на d5 закрывает дорогу. Ферзь не перепрыгивает.');
 task('king','king-step',true,'e1','f1',{h1:undefined,e1:'wk'},'Можно: одна клетка, и она не под ударом.');
 task('king','king-diagonal',true,'e3','f4',{h1:undefined,e3:'wk'},'Можно: король идёт на одну безопасную клетку по диагонали.');
 task('king','king-double',false,'e1','e3',{h1:undefined,e1:'wk'},'Нельзя: обычный ход короля — только на одну клетку.');
 task('king','king-danger',false,'e1','d1',{h1:undefined,e1:'wk',d8:'br'},'Нельзя: поле d1 находится под ударом чёрной ладьи.');
 task('king','king-pawn-danger',false,'e1','f1',{h1:undefined,e1:'wk',g2:'bp'},'Нельзя: чёрная пешка на g2 бьёт поле f1.');
 function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 function createChallengeSession(){const used=new Set(),questions=[];for(let round=0;round<2;round++){
  const flags=shuffle([true,true,true,false,false,false]);
  C.ORDER.forEach((type,i)=>{let pool=TASKS.filter(t=>t.type===type&&t.allowed===flags[i]&&!used.has(t.id));const q=pool[Math.floor(Math.random()*pool.length)];used.add(q.id);questions.push(q);});
 }return questions;}
 return {DEMOS,REFERENCE,TASKS,createChallengeSession};
});
