// A handle owns the gesture. Everywhere else still scrolls on a touch screen.
const gripIcon=symbol([0,1,2].map(y=>[12,20].map(x=>'<circle cx="'+x+'" cy="'+(7+9*y)+'" r="1.4" fill="currentColor"/>').join('')).join(''),'gripicon');
function handle(i,r,n){
 return n<2?'':'<button type="button" class="grip" aria-label="Move '+r.kind+', position '+(i+1)+' of '+n+'" aria-keyshortcuts="ArrowUp ArrowDown" title="Drag to move or tap to choose a position">'+gripIcon+'</button>';
}
// Show what the order activates. Exact payouts stay in the single-card quote
// and the settled receipt so dragging a line never previews a new score.
function cartClues(r,rows,i){
 const clues=[],why=[],name=merchName(r.shop),a=merchants[r.shop];
 const previous=rows.slice(0,i);
 const setup=previous.findLast(p=>p.shop===r.shop&&p.note.includes('next purchase'));
 const used=previous.find(p=>p.shop===r.shop&&p.note.includes('redeemed'));
 if(r.note.includes('next purchase')){
  clues.push(a.spend?'Goal filled':'Stamps full');
  why.push('The next '+name+' purchase earns double points with any card.');
 }else if(r.stamps&&!r.stamps.spent){
  clues.push(money(r.stamps.count)+' / '+merchantGoal(r.shop));
  why.push(stampRule(r.shop));
 }else if(used)why.push(used.kind+' uses this month’s '+name+' reward first.');
 if(r.stamps?.extra)why.push('This uses Signature’s extra stamp for the week.');
 for(const [k,n] of r.details){
  if(typeof n==='string'){
   const loyalty=k.includes(' loyalty');
   clues.push(n+' '+(loyalty?name:k.includes('Crown')?'Crown':'voucher'));
   if(loyalty)why.push((setup?setup.kind+' filled your '+name+(a.spend?' spending goal.':' stamp card.'):'Your '+name+' reward was ready.')+' This purchase uses it.'+(k.includes('Companion')?' Companion raises the multiplier to ×2.5.':''));
   else why.push(k.includes('Crown')?'You’ve already used two cards for at least 500 cr each this week.':'This uses one gold voucher.');
  }else if(k.includes('three categories')){
   clues.push('Trio bonus');why.push(cats[a.cat]+' completes your three Trio categories for the month.');
  }else if(k.includes('week ·')){
   clues.push(cats[a.cat]+' promo');why.push('The weekly offer covers '+k.split(' on ')[1]+' cr of this purchase.');
  }else if(k.includes('exclusive')){clues.push('Card offer');why.push('Your first '+cats[a.cat].toLowerCase()+' purchase on '+r.card+' this week earns its card offer.')}
  else if(k.startsWith('World tour')){clues.push('World tour');why.push('Both the card and category changed.')}
  else if(k.startsWith('Resort week')){clues.push('Guest bonus');why.push('Resort week adds its bonus before loyalty multiplies the purchase.')}
  else if(k.includes('mod ·'))clues.push('Card boost');
  else if(k.includes('status ·'))clues.push('Family boost');
  else if(k.includes('× on ')){
   const rate=k.match(/([\d.]+)×/)[1];
   if(rate!=='2')why.push(r.card+' earns '+rate+' points per credit on '+k.split(' on ')[1]+' cr.');
  }
 }
 if(!clues.length&&!why.length)return '';
 return '<details class="chain"><summary><span class="cart-clues">'+clues.map(t=>'<span class="'+(t.startsWith('×')?'factor':'')+'">'+t+'</span>').join('')+'</span> Why?</summary>'+
 (why.length?why.map(s=>'<p>'+s+'</p>').join(''):'<p>This purchase earns your upgraded rate.</p>')+'</details>';
}
function cartList(rows){
 return '<div class="draghelp">'+(rows.length>1?'Paid top to bottom. Drag or tap the dots to reorder. ':'')+'Pay to reveal your total points.</div>'+
 '<div class="sortlist">'+rows.map((r,i)=>{
  const prefix=inGuide?'learn:':'';
  return '<div class="sortrow" data-index="'+i+'">'+handle(i,r,rows.length)+
   '<div class="grow col orderline"><div class="row">'+thumb(r.id)+'<div class="grow">'+merchantSign(r.shop)+'<b class="line-name">'+(i+1)+'. '+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+'</div></div>'+
   cartClues(r,rows,i)+'<div class="row lineactions">'+
   btn(prefix+'edit:'+i,'Edit','link',false,'Edit '+r.kind)+btn(prefix+'remove:'+i,'Remove','link danger',false,'Remove '+r.kind)+'</div></div></div>';
 }).join('')+'</div>';
}
function commitMove(from,to,mini,keyboard=false){
 const lines=inGuide?guide.cart:s.cart;
 if(from===to||!lines[from]||!lines[to])return;
 const updated=moveLine(lines,from,to);
 if(inGuide){
  priorPracticeCart=null;enterGuide({...guide,cart:updated},false);
 }else{
  s.cart=updated;save();render();
  if(!mini)cartDialog(true);
 }
 const list=(inGuide||mini?app:panel).querySelector('.sortlist');
 const next=list.querySelector('[data-index="'+to+'"] .grip');
 if(keyboard)next.focus();else next.focus({preventScroll:true});
 blip(1);
}
function positionPicker(grip){
 const line=grip.closest('.sortrow'),list=line.parentElement,from=+line.dataset.index;
 const old=list.querySelector('.positions');
 if(old){const hide=old.parentElement===line;old.remove();if(hide)return}
 const buttons=document.createElement('div');buttons.className='positions';
 buttons.innerHTML='<b>Move to</b>';
 for(let to=0;to<list.children.length;to++){
  const b=document.createElement('button');b.textContent=to+1;b.disabled=to===from;
  b.onclick=()=>commitMove(from,to,list.classList.contains('mini'),true);buttons.append(b);
 }
 line.append(buttons);
}
let drag=null,skipGrip=null;
document.addEventListener('keydown',e=>{
 if(drag&&e.key==='Escape'){e.preventDefault();drag.finish(false);return}
 const grip=e.target.closest('.grip');
 if(!grip||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 e.preventDefault();
 const line=grip.closest('.sortrow'),from=+line.dataset.index,list=line.parentElement;
 commitMove(from,({ArrowUp:from-1,ArrowDown:from+1,Home:0,End:list.children.length-1})[e.key],list.classList.contains('mini'),true);
});
document.addEventListener('click',e=>{
 const grip=e.target.closest('.grip');
 if(!grip)return;
 if(grip!==skipGrip||e.detail===0)positionPicker(grip);
 skipGrip=null;
});
document.addEventListener('pointerdown',e=>{
 const grip=e.target.closest('.grip');
 if(!grip||drag||e.button!==0||!e.isPrimary)return;
 skipGrip=null;
 const line=grip.closest('.sortrow'),list=line.parentElement,from=+line.dataset.index;
 const mini=list.classList.contains('mini'),scroller=mini?list:list.closest('dialog')||document.scrollingElement;
 const id=e.pointerId,origin=e.clientY;
 let y=origin,to=from,moving=false,frame=0,boxes,scroll;
 grip.setPointerCapture(id);
 function update(){
  const area=scroller===document.scrollingElement?{top:0,bottom:innerHeight}:scroller.getBoundingClientRect();
  const top=area.top+(mini?0:65),bottom=area.bottom-(mini?0:76);
  const speed=y<top+44?Math.max(-16,(y-top-44)*.32):y>bottom-44?Math.min(16,(y-bottom+44)*.32):0;
  if(speed)scroller.scrollTop+=speed;
  const distance=y-origin+scroller.scrollTop-scroll;
  const lift=Math.max(boxes[0].top-boxes[from].top,Math.min(distance,boxes.at(-1).bottom-boxes[from].bottom));
  const center=boxes[from].top+boxes[from].height/2+lift;
  to=boxes.reduce((index,b,j)=>j!==from&&center>b.top+b.height/2?index+1:index,0);
  Array.from(list.children).forEach((el,j)=>{
   const shifted=j>from&&j<=to?-1:j<from&&j>=to?1:0;
   el.style.transform='translateY('+(j===from?lift:shifted*boxes[from].height)+'px)';
  });
  frame=requestAnimationFrame(update);
 }
 function move(evt){
  if(evt.pointerId!==id)return;
  y=evt.clientY;
  if(moving||Math.abs(y-origin)<5)return;
  list.querySelector('.positions')?.remove();
  moving=true;scroll=scroller.scrollTop;boxes=Array.from(list.children,b=>b.getBoundingClientRect());
  list.classList.add('sorting');line.classList.add('lifted');update();
 }
 const drop=evt=>{
  if(evt.pointerId!==id)return;
  if(evt.type==='pointerup'&&moving){y=evt.clientY;cancelAnimationFrame(frame);update()}
  finish(evt.type==='pointerup');
 };
 function finish(commit){
  cancelAnimationFrame(frame);
  grip.removeEventListener('pointermove',move);
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])grip.removeEventListener(evt,drop);
  if(grip.hasPointerCapture(id))grip.releasePointerCapture(id);
  drag=null;
  if(!moving)return;
  skipGrip=grip;
  list.classList.remove('sorting');line.classList.remove('lifted');
  for(const el of list.children)el.style.transform='';
  if(commit)commitMove(from,to,mini);
 }
 drag={finish};
 grip.addEventListener('pointermove',move);
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(evt,drop);
});
window.addEventListener('blur',()=>drag?.finish(false));
