// Opt-in shortcut for the price on a shelf or Add to cart in a payment dialog.
const quickAdd=(()=>{
 let enabled=false,tray,anchor,anchorTop,hold,hoverTimer,leaveTimer,blockTap=false;
 try{enabled=localStorage.getItem(storage+'-quick-add')==='1'}catch{}
 function setting(){
  return '<button type="button" data-do="quick-add" role="switch" aria-checked="'+enabled+'" class="quick-setting">'+
   ic('cart')+'<span class="grow">Quick Add To Cart'+small('Hover over + or hold for 1 second, then pick a card.')+
   '</span><span class="quick-switch">'+(enabled?'On':'Off')+'</span></button>';
 }
 function toggle(){
  enabled=!enabled;
  try{localStorage.setItem(storage+'-quick-add',enabled?'1':'0')}catch{}
  render();
 }
 function cancelHold(){
  if(hold)clearTimeout(hold.timer);
  hold=null;
 }
 function dismiss(){
  clearTimeout(hoverTimer);hoverTimer=null;clearTimeout(leaveTimer);cancelHold();
  tray?.remove();tray=anchor=null;
 }
 function target(el){
  return enabled?el.closest?.('[data-quick-id]'):null;
 }
 function available(el){
  if(!enabled||!el.isConnected||inGuide||locked()||tab!=='shop'||checkoutPlaying)return;
  const id=Number(el.dataset.quickId);
  if(panel.open?(!panel.contains(el)||queued?.id!==id||queued.i!==-1):!app.contains(el))return;
  const prior=preview(s).next,d=findDeal(prior,id);
  if(!d?.stock||d.price>spendingPower(prior))return;
  return {prior,d,v:panel.open&&queued.v};
 }
 function position(){
  const r=anchor.getBoundingClientRect(),w=tray.offsetWidth,h=tray.offsetHeight;
  anchorTop=r.top;
  const above=r.top>=h+10||r.top>innerHeight-r.bottom;
  const x=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2));
  const y=Math.max(8,Math.min(innerHeight-h-8,above?r.top-h-4:r.bottom+4));
  tray.style.left=x+'px';tray.style.top=y+'px';
  tray.style.transformOrigin=(r.left+r.width/2-x)+'px '+(above?'bottom':'top');
 }
 function open(el,mode){
  dismiss();
  const state=available(el);
  if(!state)return;
  const {d,prior,v}=state;
  anchor=el;
  tray=document.createElement('div');
  tray.className='quick-picker';
  tray.dataset.mode=mode;
  tray.setAttribute('role','group');
  tray.setAttribute('aria-label','Add '+d.title+' to cart with');
  tray.setAttribute('popover','manual');
  const columns=Math.min(s.wallet.length,innerWidth<370?2:3);
  tray.style.setProperty('--cols',columns);
  tray.innerHTML='<div class="row">'+ic('cart')+'<b class="grow">'+dealName(d)+'</b>'+
   (v?ic('gift'):'')+'<span class="unit credits">'+cr(d.price)+'</span>'+
   '<button class="plain quick-close" aria-label="Close quick add">'+ic('cross')+'</button></div>'+
   '<div class="quick-cards">'+s.wallet.map(card=>{
    const rate=printedRate(prior,{id:d.id,card,v});
    return '<button class="quick-card" data-pay="'+card+'" style="--stripe:'+color(card)+'" aria-label="Add with '+card+' · '+rate+'">'+
     cardPrint(card)+'<span class="quick-chip"></span>'+cardName(card)+'<b>'+rate+'</b></button>';
   }).join('')+'</div>';
  tray.addEventListener('click',e=>{
   e.stopPropagation();
   const button=e.target.closest('[data-pay]');
   if(!button){if(e.target.closest('.quick-close'))dismiss();return}
   if(!tray?.contains(button)||!available(el))return;
   const card=button.dataset.pay;
   if(!has(s,card))return;
   const origin=button.getBoundingClientRect();
   dismiss();queued=null;
   commitPayment({id:d.id,card,v},-1,origin);
  });
  (panel.open?panel:app).append(tray);
  tray.showPopover?.();
  position();
  if(canAnimate())tray.animate?.([{opacity:0,scale:'.87'},{opacity:1,scale:'1'}],{duration:160,easing:'cubic-bezier(.2,.8,.3,1.25)'});
  if(mode==='keyboard')tray.querySelector('[data-pay]').focus({preventScroll:true});
 }
 // Leave a short bridge between the price and the floating cards.
 function hover(e){
  if(!enabled||e.pointerType!=='mouse'||e.buttons||tray&&tray.dataset.mode!=='mouse')return;
  const el=target(e.target);
  if(tray?.contains(e.target)||el&&anchor===el){clearTimeout(leaveTimer);return}
  if(!el||hoverTimer)return;
  dismiss();hoverTimer=setTimeout(()=>open(el,'mouse'),140);
 }
 document.addEventListener('pointerover',hover);
 document.addEventListener('pointerout',e=>{
  if(!enabled||e.pointerType!=='mouse')return;
  const el=target(e.target);
  if(el&&!el.contains(e.relatedTarget)){clearTimeout(hoverTimer);hoverTimer=null}
  if(tray?.dataset.mode==='mouse'&&!anchor.contains(e.relatedTarget)&&!tray.contains(e.relatedTarget)){
   clearTimeout(leaveTimer);leaveTimer=setTimeout(dismiss,220);
  }
 });
 document.addEventListener('pointerdown',e=>{
  blockTap=false;
  if(!enabled||tray?.contains(e.target))return;
  if(tray?.dataset.mode==='touch'){dismiss();blockTap=true;return}
  dismiss();
  const el=target(e.target);
  if(!el||e.pointerType==='mouse'||e.button!==0||!e.isPrimary)return;
  hold={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
   open(el,'touch');blockTap=!!tray;
  },1000)};
 },true);
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!tray&&!hoverTimer)hover(e);
  if(hold?.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)cancelHold();
 });
 for(const type of ['pointerup','pointercancel'])document.addEventListener(type,cancelHold,true);
 document.addEventListener('contextmenu',e=>{if(target(e.target))e.preventDefault()});
 // Releasing a long press can synthesize a click on the original item.
 document.addEventListener('click',e=>{
  if(blockTap&&e.detail){blockTap=false;e.preventDefault();e.stopImmediatePropagation()}
 },true);
 document.addEventListener('keydown',e=>{
  if(!enabled)return;
  if(e.key==='Escape'&&tray){
   e.preventDefault();const source=anchor.closest('button')||anchor.querySelector('button');
   dismiss();source?.focus({preventScroll:true});
  }else if(e.key==='ArrowDown'&&!tray){
   const el=target(e.target)||e.target.closest?.('.shelf-pick')?.querySelector('[data-quick-id]');
   if(el){e.preventDefault();open(el,'keyboard')}
  }
 });
 // A focus scroll may arrive after the picker is already positioned.
 document.addEventListener('scroll',e=>{
  if(e.target!==document&&e.target!==panel)return;
  cancelHold();
  if(tray&&Math.abs(anchor.getBoundingClientRect().top-anchorTop)>3)dismiss();
 },true);
 window.addEventListener('resize',dismiss);
 window.addEventListener('blur',dismiss);
 return {setting,toggle,dismiss,get enabled(){return enabled}};
})();
