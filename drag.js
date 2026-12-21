// Keep the piece in the SVG. Only its temporary translation follows the pointer.
function bindChessDrag(grid,board,owns,drop){
 let active=null,suppress=false;
 function reset(){
  if(!active)return;
  const {image,id,target}=active;
  active=null;
  image.removeAttribute('transform');
  target?.classList.remove('drop-target');
  grid.classList.remove('holding');
  if(grid.hasPointerCapture(id))grid.releasePointerCapture(id);
 }
 function cell(e){
  const hit=document.elementFromPoint(e.clientX,e.clientY);
  return hit&&grid.contains(hit)&&hit.dataset.square?hit:null;
 }
 grid.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||active)return;
  suppress=false;
  const from=e.target.dataset.square;
  if(!from||!owns(from))return;
  const image=board.host.querySelector('image[data-square="'+from+'"]');
  if(!image)return;
  active={image,from,id:e.pointerId,x:e.clientX,y:e.clientY};
  grid.setPointerCapture(e.pointerId);
  grid.classList.add('holding');
 });
 grid.addEventListener('pointermove',e=>{
  const a=active;
  if(!a||e.pointerId!==a.id)return;
  const dx=e.clientX-a.x,dy=e.clientY-a.y;
  if(!a.moving&&Math.hypot(dx,dy)<6)return;
  a.moving=true;
  suppress=true;
  const scale=800/grid.getBoundingClientRect().width;
  a.image.parentNode.append(a.image);
  a.image.setAttribute('transform','translate('+dx*scale+' '+dy*scale+')');
  a.target?.classList.remove('drop-target');
  a.target=cell(e);
  a.target?.classList.add('drop-target');
 });
 grid.addEventListener('pointerup',e=>{
  if(!active||active.id!==e.pointerId)return;
  const {from,moving,image}=active,to=cell(e)?.dataset.square;
  suppress=true;
  reset();
  if(!image.isConnected||!owns(from)||!to)return;
  if(moving){if(to!==from&&!owns(to))drop(from,to)}
  else if(to===from)drop(from,null);
 });
 grid.addEventListener('click',e=>{
  if(suppress&&e.detail!==0){e.stopImmediatePropagation();e.preventDefault()}
 },true);
 for(const type of ['pointercancel','lostpointercapture'])grid.addEventListener(type,e=>{
  if(active?.id===e.pointerId)reset();
 });
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',reset);
 return reset;
}
