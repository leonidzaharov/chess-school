(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./core.js'):root.ChessCore);if(typeof module==='object'&&module.exports)module.exports=api;else root.ChessBoard=api;})(typeof globalThis!=='undefined'?globalThis:this,function(C){
 'use strict';
 const TYPE_BY_CODE=Object.fromEntries(Object.entries(C.TYPES).map(([a,b])=>[b,a]));
 function center(square){const [x,y]=C.coords(square);return [100+x*100,800-y*100];}
 function movePath(from,to,type){const a=center(from),b=center(to);if(type==='knight'){
  const dx=Math.abs(b[0]-a[0]),dy=Math.abs(b[1]-a[1]);
  if(dx*dy===20000)return [a,dy>dx?[a[0],b[1]]:[b[0],a[1]],b];
 }return [a,b];}
 function pieceAsset(code){return 'assets/cburnett/'+code[0]+'-'+TYPE_BY_CODE[code[1]]+'.svg';}
 let uid=0;
 class Board{
  constructor(host){this.host=host;this.id='board'+(++uid);this.frame=null;this.finish=null;}
  cancel(){if(this.frame!==null)cancelAnimationFrame(this.frame);this.frame=null;if(this.finish){const finish=this.finish;this.finish=null;finish(false);}}
  render(position,selected={}){
   this.cancel();this.position={...position};this.selected=selected;
   let cells='',labels='',pieces='';
   for(let r=0;r<8;r++)for(let f=0;f<8;f++)cells+='<rect x="'+(50+f*100)+'" y="'+(50+r*100)+'" width="100" height="100" fill="'+((r+f)%2?'#aa8bc9':'#fbf6ff')+'"/>';
   for(let i=0;i<8;i++){
    labels+='<text x="'+(100+i*100)+'" y="31">'+String.fromCharCode(97+i)+'</text><text x="'+(100+i*100)+'" y="884">'+String.fromCharCode(97+i)+'</text>';
    labels+='<text x="24" y="'+(112+i*100)+'">'+(8-i)+'</text><text x="876" y="'+(112+i*100)+'">'+(8-i)+'</text>';
   }
   const description=[];
   for(const [s,code] of Object.entries(position)){
    const [x,y]=center(s),type=TYPE_BY_CODE[code[1]],name=C.NAMES[type];description.push((code[0]==='w'?'Белая фигура: ':'Чёрная фигура: ')+name+' '+s);
    pieces+='<image data-square="'+s+'" x="'+(x-48)+'" y="'+(y-48)+'" width="96" height="96" href="'+pieceAsset(code)+'"><title>'+name+' '+s+'</title></image>';
   }
   this.host.innerHTML='<svg class="chessboard" viewBox="0 0 900 900" role="img" aria-label="'+description.join('. ')+'"><defs><marker id="'+this.id+'-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path class="arrow-tip" stroke="#281e36" stroke-width=".65" d="M0 0L10 5L0 10Z" fill="#ffea00"/></marker></defs><rect x="46" y="46" width="808" height="808" rx="6" fill="#342344"/>'+cells+'<g class="board-coordinates" text-anchor="middle">'+labels+'</g><g class="board-marks"></g><g class="board-arrow"></g><g class="board-pieces">'+pieces+'</g></svg>';
   this.mark(selected.from,'#ffd54a',.55);if(selected.to&&selected.reveal)this.mark(selected.to,'#43c899',.38);
  }
  mark(s,color,opacity=.4){if(!s)return;const [x,y]=center(s);this.host.querySelector('.board-marks').insertAdjacentHTML('beforeend','<rect x="'+(x-48)+'" y="'+(y-48)+'" width="96" height="96" rx="10" fill="'+color+'" fill-opacity="'+opacity+'"/>');}
  arrow(example,color='#ffea00',guide=false){
   this.host.querySelector('.arrow-tip').setAttribute('fill',color);
   const points=movePath(example.from,example.to,example.type),path=points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
   let labels='';
   if(guide&&points.length===3){for(let i=0;i<2;i++){const x=(points[i][0]+points[i+1][0])/2+25,y=(points[i][1]+points[i+1][1])/2-12;labels+='<text x="'+x+'" y="'+y+'" class="arrow-count">'+(i===0?'2':'1')+'</text>';}}
   this.host.querySelector('.board-arrow').innerHTML='<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity=".82" marker-end="url(#'+this.id+'-arrow)"/>'+labels;
   if(color==='#ffea00'){
    const line=this.host.querySelector('.board-arrow path');
    const outline=line.cloneNode(false);
    outline.setAttribute('stroke','#281e36');
    outline.setAttribute('stroke-width','23');
    outline.removeAttribute('marker-end');
    line.setAttribute('opacity','1');
    line.before(outline);
   }
   this.mark(example.to,color,.22);
  }
  explain(example,legal,focus){this.arrow(example,legal?'#137c52':'#c53263',example.type==='knight');if(!legal)this.mark(focus,'#ed6487',.65);}
  animate(example,duration=850){
   this.cancel();const el=this.host.querySelector('[data-square="'+example.from+'"]');
   if(!el)return Promise.resolve(false);
   const a=center(example.from),b=center(example.to),reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const after=example.afterPosition||C.applyMove(example.position,example.from,example.to);
   if(reduce){this.render(after,{to:example.to,reveal:true});this.arrow(example,'#137c52',example.type==='knight');return Promise.resolve(true);}
   return new Promise(resolve=>{
    this.finish=resolve;let start=null;
    const step=now=>{if(start===null)start=now;const t=Math.min(1,(now-start)/duration),ease=t*t*(3-2*t),jump=example.type==='knight'?-65*Math.sin(Math.PI*t):0;
     el.setAttribute('x',String(a[0]+(b[0]-a[0])*ease-48));el.setAttribute('y',String(a[1]+(b[1]-a[1])*ease+jump-48));
     if(t<1)this.frame=requestAnimationFrame(step);else{this.frame=null;this.finish=null;this.render(after,{to:example.to,reveal:true});this.arrow(example,'#137c52',example.type==='knight');resolve(true);}
    };this.frame=requestAnimationFrame(step);
   });
  }
 }
 return {Board,center,movePath,pieceAsset};
});




