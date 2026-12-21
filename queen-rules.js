(function(root){
  const distances=atob(root.QueenData.black);
  const index=s=>(Number(s[1])-1)*8+'abcdefgh'.indexOf(s[0]);
  function score(game){
    let k,q,b;
    for(const p of game.board().flat().filter(Boolean)){
      if(p.color==='b') b=index(p.square);
      else if(p.type==='q') q=index(p.square);
      else k=index(p.square);
    }
    return q===undefined?0:distances.charCodeAt(k*4096+q*64+b);
  }
  function options(game,left){
    return game.moves({verbose:true}).filter(m=>{
      game.move(m);
      const n=score(game);
      game.undo();
      return n>0&&n<=left;
    });
  }
  function defense(game,left){
    for(const move of game.moves({verbose:true})){
      game.move(move);
      const best=options(game,left);
      game.undo();
      if(best.length&&!optionsAfter(game,move,left-1))return move;
    }
    throw Error('Нет защиты для указанной глубины');
  }
  function optionsAfter(game,move,n){
    if(n<1)return false;
    game.move(move);
    const ok=options(game,n).length;
    game.undo();
    return ok;
  }
  const total=15;
  function levelFor(results){
    if(results.length>=total)return null;
    if(results.length<3)return 0;
    const one=results.filter(r=>r.level===1);
    if(!one.slice(3).some((_,i)=>one.slice(i,i+4).every(r=>r.clean)))return 1;
    const two=results.filter(r=>r.level===2);
    const accuracy=results.filter(r=>r.clean).length/results.length;
    return two.length>=5&&accuracy>=.8?3:2;
  }
  root.QueenRules={score,options,defense,levelFor,total};
})(globalThis);

