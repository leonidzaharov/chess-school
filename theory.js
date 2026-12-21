(function(root){
 const green='#00765b',gold='#ffea00',ochre='#835600',red='#b6204d',blue='#145899';
 const center=ChessBoard.center;
 function label(board,s,color){
  const [x,y]=center(s);
  board.host.querySelector('svg').insertAdjacentHTML('beforeend',
   '<g class="theory-tag" pointer-events="none"><rect x="'+(x-47)+'" y="'+(y-47)+'" width="94" height="94" rx="9" stroke="'+color+'" stroke-width="6" fill="none"/>'+
   '<rect x="'+(x-49)+'" y="'+(y-49)+'" width="42" height="30" rx="6" fill="'+color+'"/><text x="'+(x-28)+'" y="'+(y-26)+'" text-anchor="middle" fill="white" font-size="24" font-weight="800">'+s+'</text></g>');
 }
 function highlight(board,el,colors={},reset=true){
  if(reset)board.host.querySelectorAll('.theory-tag').forEach(t=>t.remove());
  const text=el.textContent;
  el.replaceChildren();
  const used=new Set();
  for(const word of text.split(/([a-h][1-8])/g)){
   if(!/^[a-h][1-8]$/.test(word)){el.append(word);continue}
   const color=colors[word]||blue;
   const tag=document.createElement('span');
   tag.className='square-name';tag.style.background=color;tag.textContent=word;el.append(tag);
   if(!used.has(word))label(board,word,color);
   used.add(word);
  }
 }
 function arrow(board,from,to,color,knight=false){
  const points=ChessBoard.movePath(from,to,knight?'knight':'');
  const g=board.host.querySelector('.board-arrow');
  const id=board.id+'-guide-'+g.childElementCount;
  const end=points.at(-1),prev=points.at(-2);
  const dx=end[0]-prev[0],dy=end[1]-prev[1],d=Math.hypot(dx,dy);
  end[0]-=dx*32/d;end[1]-=dy*32/d;
  const path=points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
  if(knight)g.insertAdjacentHTML('beforeend','<path d="'+path+'" stroke="#281e36" stroke-width="21" stroke-linecap="round" stroke-linejoin="round" fill="none"/>');
  g.insertAdjacentHTML('beforeend','<marker id="'+id+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path fill="'+color+'" stroke="#281e36" stroke-width=".7" d="M1 1L9 5L1 9Z"/></marker><path d="'+path+'" stroke="'+color+'" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none" '+(knight?'stroke-dasharray="16 23"':'')+' marker-end="url(#'+id+')"/>');
 }
 function diagram(board,el,move,{danger=[],safe=[],line=[],count=[]}={}){
  const colors={};
  for(const s of line)board.mark(s,blue,.23);
  for(const [list,color] of [[danger,red],[safe,green],[count,ochre]]){
   for(const s of list){board.mark(s,color,.35);colors[s]=color}
  }
  if(count.length)arrow(board,count[0],count.at(-1),gold,true);
  if(move){
   board.mark(move.from,blue,.34);board.mark(move.to,green,.48);
   colors[move.from]=blue;colors[move.to]=green;
   arrow(board,move.from,move.to,green);
  }
  highlight(board,el,colors);
 }
 const row=n=>Array.from('abcdefgh',f=>f+n);
 const file=f=>Array.from('12345678',r=>f+r);
 const queen=[
  'От e5 отсчитай две клетки вниз через e4 до e3 и одну влево до d3. Ферзь идёт с d1 на d3. Шаха нет.',
  'Между e5 и d3 расстояние хода коня. Ферзь перекрыл третью горизонталь. Чёрный король уходит с e5 на f6.',
  'Повтори шаг короля. Ферзь идёт с d3 на e4. Проверь букву Г от f6 через f5 и f4 до e4.',
  'Ферзь на e4 перекрыл четвёртую горизонталь. Король отступает с f6 на g7.',
  'Ферзь идёт с e4 на f5. От g7 до f5 снова две клетки вниз через g6 до g5 и одна влево.',
  'С f5 ферзь отрезает пятую горизонталь. Король уходит с g7 в угол h8.',
  'Стоп! На g6 ферзь устроил бы пат. Переведи его с f5 на g5. Тогда у короля на h8 останется выход на h7.',
  'Ферзь на g5 держит вертикаль g. Чёрный король может пойти только с h8 на h7.',
  'Оставь ферзя на g5. Белый король начинает путь с e3 на d4.',
  'Король с h7 возвращается на h8. Ферзь на g5 всё ещё держит границу.',
  'Белый король идёт с d4 на e5. Его цель — защитить поле g7.',
  'Чёрному королю снова открыт только путь с h8 на h7.',
  'Переведи короля с e5 на f6. Теперь он будет защищать g7.',
  'Король с h7 снова идёт на h8. Белый король на f6 уже защищает g7.',
  'Ферзь с g5 идёт на g7 под защитой короля с f6. Шах королю на h8!',
  'Король на h8 под шахом. Поля g8 и h7 закрыты. На g7 ферзя защищает король с f6. Это мат!'
 ];
 function queenFrame(board,el,i,moves,lower=false){
  const flip=s=>lower?s[0]+(9-Number(s[1])):s;
  el.textContent=lower?queen[i].replace(/[a-h][1-8]/g,flip).replace('вниз','вверх')
   .replace('третью','шестую').replace('четвёртую','пятую').replace('отрезает пятую','отрезает четвёртую'):queen[i];
  const count=[['e5','e4','e3','d3'],['e5','e4','e3','d3'],['f6','f5','f4','e4'],['f6','f5','f4','e4'],['g7','g6','g5','f5'],['g7','g6','g5','f5']][i];
  diagram(board,el,moves[i],{count:count?.map(flip),line:i>=6&&i<15?file('g'):i%2&&i<6?row((i+5)/2).map(flip):[],
   danger:(i===6?['g6']:i===15?['g8','h7','h8']:[]).map(flip),safe:(i===6?['h7']:i>=12?['g7']:[]).map(flip)});
 }
 function ladderFrame(board,el,i){
  const g=new WarmupChess.Chess('8/4k3/R7/1R6/8/8/8/4K3 w - - 0 1');
  const moves=['b5b7','e7d8','a6a8'];
  for(const m of moves.slice(0,i))g.move(m);
  board.render(WarmupLessonRules.positionMap(g));
  el.textContent=[
   'Ладья на a6 держит шестую горизонталь. Король на e7 не может вернуться назад. Вторая ладья идёт с b5 на b7 и даёт шах.',
   'Ладья на b7 даёт шах. Ладья на a6 закрывает путь вниз. Чёрный король отходит с e7 на d8.',
   'Теперь ладья на b7 держит седьмую горизонталь. Другая ладья поднимается с a6 на a8 и даёт шах.',
   'Король на d8 под шахом ладьи с a8. Она закрывает c8 и e8. Ладья с b7 закрывает c7, d7 и e7. Это мат!'
  ][i];
  diagram(board,el,moves[i]?WarmupLessonRules.uci(moves[i]):null,{line:row(i<2?6:7),danger:i===3?['c8','d8','e8','c7','d7','e7']:[]});
 }
 root.Teaching={highlight,queenFrame,ladderFrame};
})(globalThis);


