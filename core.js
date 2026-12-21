/* Local chess teaching rules. No castling or en passant in this lesson. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChessCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const ORDER=Object.freeze(['pawn','rook','bishop','knight','queen','king']);
  const TYPES=Object.freeze({pawn:'p',rook:'r',bishop:'b',knight:'n',queen:'q',king:'k'});
  const NAMES=Object.freeze({pawn:'Пешка',rook:'Ладья',bishop:'Слон',knight:'Конь',queen:'Ферзь',king:'Король'});
  function coords(s){return typeof s==='string'&&/^[a-h][1-8]$/.test(s)?[s.charCodeAt(0)-97,Number(s[1])-1]:null;}
  function square(x,y){return String.fromCharCode(97+x)+(y+1);}
  function createCycle(){let i=0;return ()=>ORDER[i++%ORDER.length];}
  function blocked(p,a,b){
    const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);
    let x=a[0]+dx,y=a[1]+dy;
    while(x!==b[0]||y!==b[1]){const s=square(x,y);if(p[s])return s;x+=dx;y+=dy;}
    return null;
  }
  function attackers(p,target,color){
    const b=coords(target);if(!b)return [];
    return Object.entries(p).filter(([from,piece])=>{
      if(piece[0]!==color)return false;const a=coords(from);if(!a)return false;
      const dx=b[0]-a[0],dy=b[1]-a[1],ax=Math.abs(dx),ay=Math.abs(dy);
      switch(piece[1]){
        case 'p':return ax===1&&dy===(color==='w'?1:-1);
        case 'n':return ax*ay===2;
        case 'k':return Math.max(ax,ay)===1;
        case 'r':return (dx===0||dy===0)&&!!(ax+ay)&&!blocked(p,a,b);
        case 'b':return ax===ay&&ax>0&&!blocked(p,a,b);
        case 'q':return (dx===0||dy===0||ax===ay)&&!!(ax+ay)&&!blocked(p,a,b);
        default:return false;
      }
    }).map(([s])=>s);
  }
  function applyMove(p,from,to){
    const next={...p},piece=next[from];delete next[from];
    next[to]=piece&&piece[1]==='p'&&((piece[0]==='w'&&to[1]==='8')||(piece[0]==='b'&&to[1]==='1'))?piece[0]+'q':piece;
    return next;
  }
  function evaluateMove(p,from,to){
    const no=(code,message,focus=to)=>({legal:false,code,message,focus});
    const a=coords(from),b=coords(to),piece=p[from],dest=p[to];
    if(!a||!b||!piece||from===to)return no('invalid','Выбери другую клетку на доске.',from);
    const dx=b[0]-a[0],dy=b[1]-a[1],ax=Math.abs(dx),ay=Math.abs(dy),type=piece[1];
    if(dest&&dest[0]===piece[0])return no('own_piece','На этой клетке стоит своя фигура. На неё вставать нельзя.');
    if(dest&&dest[1]==='k')return no('king_capture','Короля не берут: ему ставят шах и мат.');
    let obstruction=null;
    if(type==='p'){
      const dir=piece[0]==='w'?1:-1,start=piece[0]==='w'?'2':'7';
      if(dy*dir<=0)return no('pawn_direction','Пешка не ходит назад или вбок. Она ходит вперёд.');
      if(dx===0){
        if(dy!==dir&&!(dy===2*dir&&from[1]===start))return no('pawn_distance','На две клетки пешка может пойти только с начального поля.');
        obstruction=blocked(p,a,b);
        if(obstruction)return no('blocked','Дорогу закрывает фигура. Пешка не перепрыгивает.',obstruction);
        if(dest)return no('pawn_forward_capture','Прямо перед пешкой фигура. Пешка не бьёт вперёд.');
      }else if(ax===1&&dy===dir){
        if(!dest)return no('pawn_empty','По диагонали пешка ходит только при взятии фигуры соперника.');
      }else return no('pawn_direction','Пешка ходит вперёд, а бьёт на одну клетку по диагонали.');
    }else{
      const shapes={r:(dx===0||dy===0),b:ax===ay,q:(dx===0||dy===0||ax===ay),n:ax*ay===2,k:Math.max(ax,ay)===1};
      if(!shapes[type])return no('shape',({r:'Ладья ходит по горизонтали или вертикали.',b:'Слон ходит только по диагонали.',q:'Ферзь ходит по прямой или по диагонали.',n:'Конь прыгает: две клетки прямо и одна в сторону.',k:'Король ходит на одну клетку в любую сторону.'})[type]||'Так эта фигура не ходит.');
      if(type!=='n'&&type!=='k')obstruction=blocked(p,a,b);
      if(obstruction)return no('blocked','На пути стоит фигура. Перепрыгивать умеет только конь.',obstruction);
    }
    const after=applyMove(p,from,to),king=Object.keys(after).find(s=>after[s]===piece[0]+'k');
    if(king&&attackers(after,king,piece[0]==='w'?'b':'w').length)return no('king_danger','После такого хода свой король окажется под ударом.',king);
    const promotion=piece[1]==='p'&&after[to][1]!=='p';
    return {legal:true,code:promotion?'promotion':dest?'capture':'move',focus:to,message:promotion?'Пешка дошла до последней горизонтали и превратилась в ферзя.':dest?'Можно! Фигура соперника снимается только с поля приземления.':'Можно! Путь и конечная клетка свободны.'};
  }
  return {ORDER,TYPES,NAMES,coords,square,createCycle,attackers,applyMove,evaluateMove};
});
