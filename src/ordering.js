// Payments resolve in the order deals are added. Changes to a payment can
// affect later rows, so derive every subtotal from one complete preview.
function cartSequence(rows){
 let running=0;
 return rows.map(r=>{running+=r.pts;return {r,running}});
}
function cartClues(r,rows,prior,after){
 const terms=effectTerms(r).filter(t=>!t.includes(' loyalty'));
 const notes=progressClues(r,prior,after);
 const why=[rewardLabel(r,...r.details[0])];
 if(merchants[r.shop].plain)why.push('No vendor perks.');
 else if(!r.stamps.spent||r.cashback||r.vip)why.push(stampRule(r.shop,prior));
 else if(loyaltyMultiplier(r))why.push('Uses this month’s '+merchName(r.shop)+' reward after additive bonuses.');
 else{
  const j=loyaltyUse(rows,r.shop);
  why.push(j<0?'Loyalty already used this month.':'Purchase #'+(j+1)+' uses this merchant’s reward first.');
 }
 if(offerLine(r))why.push('First matching purchase on '+r.card+' this week.');
 if(r.stamps.extra)why.push('This uses Signature’s extra stamp this week.');
 if(r.details.some(([k])=>k==='Crown sequence'))why.push('Two cards already paid at least 500 CR each this week.');
 return tokens(terms)+notes.map(t=>small(t)).join('')+
  '<details class="chain"><summary>Why these effects?</summary>'+why.map(t=>'<p>'+t+'</p>').join('')+'</details>';
}
function cartList(rows){
 const state=inGuide?practiceModel(guide).s:s;
 let prior=state;
 const prefix=inGuide?'learn:':'';
 return '<div class="sequence-help">Pay in the order you add items. Edit payment or remove any item.</div>'+
 '<div class="sortlist">'+rows.map((r,i)=>{
  const after=copy(prior);transact(after,state.cart[i]);
  const clues=cartClues(r,rows,prior,after);prior=after;
  return '<div class="sortrow"><div class="grow col orderline">'+
   '<div class="row">'+thumb(r.id)+'<div class="grow">'+merchantSign(r.shop)+'<b class="line-name">'+(i+1)+'. '+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+'</div></div>'+
   perkReceipt(r)+stampOnLine(r,rows,i)+clues+
   '<div class="row lineactions">'+
   btn(prefix+'remove:'+i,'Remove','link danger',false,'Remove #'+(i+1)+' '+r.kind)+
   (inGuide&&!guide.past.length?'':btn(prefix+'edit:'+i,'Edit payment','link',false,'Edit payment for #'+(i+1)+' '+r.kind))+
   '</div></div></div>';
 }).join('')+'</div>';
}
function cartTotals(cart){
 return '<div class="ticket col cart-totals">'+row('Spend',cr(cart.cost+(cart.cashback||0)))+
  (cart.cashback?row('Cashback','+'+cr(cart.cashback)):'')+row('Credits left',cr(cart.next.credits))+'</div>';
}
function miniCart(cart){
 return '<div class="gutter basketlist sortlist mini">'+cart.rows.map((r,i)=>{
  const terms=effectTerms(r),setup=r.note.includes('next purchase');
  const focus=terms.filter(t=>t.startsWith('×')||t.includes('offer')||t.includes('Trio bonus'));
  if(r.cashback||r.vip)focus.unshift(r.cashback?'+'+cr(r.cashback)+' back':'VIP active');
  if(setup)focus.unshift(merchName(r.shop)+' ready');
  return '<div class="sortrow">'+btn('edit:'+i,'<div class="grow"><b>'+(i+1)+'. '+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+
   perkReceipt(r)+tokens((focus.length?focus:terms).slice(0,2))+'<span class="sr-edit">Edit payment</span></div>','plain grow')+
   btn('sidebar-remove:'+i,ic('trash'),'sidebar-remove',false,'Remove #'+(i+1)+' '+r.kind)+'</div>';
 }).join('')+'</div>';
}

// Commands carry an occurrence index. Reject missing, fractional and stale positions.
function withoutLine(state,arg){
 const i=Number(arg);
 if(state.phase!=='shop'||!Number.isInteger(i)||String(i)!==arg||!state.cart[i])return null;
 const cart=state.cart.slice();
 if(cart[i].free&&cart[i-1]?.pair){
  cart[i-1]={...cart[i-1]};delete cart[i-1].pair;
 }
 cart.splice(i,cart[i].pair?2:1);
 try{preview(state,cart)}catch{return null}
 return cart;
}
function focusAfterRemoval(root,arg,length){
 const selector=length?'[data-do="'+(inGuide?'learn:':'')+'remove:'+Math.min(Number(arg),length-1)+'"]':
  inGuide?'.sampledeal':'[data-do="tab:shop"]';
 root.querySelector(selector)?.focus();
}

// Compare the same occurrences after replay, never their earnings.
function changedAssignments(state,edit){
 const lines=state.cart.slice();
 lines[edit.i]=edit;
 const old=preview(state).rows,next=preview(state,lines).rows;
 const changes=[];
 for(let j=edit.i+1;j<next.length;j++){
  const a=old[j],b=next[j],label='#'+(j+1)+' '+b.kind;
  const claim=r=>[
   loyaltyMultiplier(r)&&loyaltyMultiplier(r)+' '+merchName(r.shop)+' loyalty',
   offerLine(r)&&r.card+' weekly offer',
   r.details.some(([k])=>k.includes('three categories'))&&'Trio monthly bonus',
   r.details.some(([k])=>k==='Crown sequence')&&'Crown sequence'
  ].filter(Boolean);
  const before=claim(a),after=claim(b);
  for(const name of before)if(!after.includes(name))changes.push(label+' no longer has '+name+'.');
  for(const name of after)if(!before.includes(name))changes.push(label+' now claims '+name+'.');
 }
 return changes.length?'<div class="subtle" role="status"><b>Changes to your sequence</b>'+changes.map(t=>'<p>'+t+'</p>').join('')+'</div>':'';
}

// Read the button before the payment dialog closes. The cart is rebuilt
// synchronously, so resolve the landing spot only after the new count exists.
function addOrigin(){
 return panel.querySelector('[data-do="add"]')?.getBoundingClientRect();
}
function cartAdded(cart,origin){
 const r=cart.rows.at(-1),n=cart.rows.length;
 const loyalty=loyaltyMultiplier(r),ready=r.note.includes('next purchase');
 const combo=r.cashback?'+'+cr(r.cashback)+' back':r.vip?'VIP active':loyalty?'Loyalty '+loyalty:ready?merchName(r.shop)+' reward ready':
  r.details.some(([k])=>k.includes('three categories'))?'Trio bonus':offerLine(r)?'Weekly offer':'';
 say('✓ Added '+r.kind+' · '+r.card+' · '+n+(n===1?' item':' items')+(combo?' · '+combo:''));
 const list=app.querySelector('.basketlist');
 if(list)list.scrollTop=list.scrollHeight;
 blip(1,.07);
 const motion=origin&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 blip(combo?8:5,.13,motion ? .30 : .06);
 if(!motion)return;
 const targets=inGuide?['.weekbar b']:['.carthead .count','.floatnav .cartgo .count'];
 const target=targets.map(sel=>app.querySelector(sel)).find(el=>{
  const rect=el?.getBoundingClientRect();
  return rect?.width&&rect.top>=0&&rect.bottom<=window.innerHeight;
 })||$('notice');
 if(!target.animate)return;
 const to=target.getBoundingClientRect();
 const x=origin.left+origin.width/2,y=origin.top+origin.height/2;
 const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y;
 const parcel=document.createElement('div');
 parcel.className='cart-parcel';
 parcel.setAttribute('aria-hidden','true');
 parcel.innerHTML=thumb(r.id);
 parcel.style.left=x+'px';parcel.style.top=y+'px';
 parcel.style.backgroundColor=art[r.id%100];
 document.body.append(parcel);
 const flight=parcel.animate([
  {transform:'scale(.6) rotate(-10deg)',opacity:0},
  {transform:'translate(0,-24px) scale(1.1) rotate(5deg)',opacity:1,offset:.20},
  {transform:'translate('+dx*.48+'px,'+(dy*.48-54)+'px) scale(.93) rotate(12deg)',offset:.57},
  {transform:'translate('+dx+'px,'+dy+'px) scale(.23)',opacity:1}
 ],{duration:345,easing:'ease-in'});
 flight.onfinish=flight.oncancel=()=>parcel.remove();
 target.animate([
  {scale:'1',boxShadow:'0 0 0 0 #ffdc59'},
  {scale:'1.32',boxShadow:'0 0 0 6px #ffdc59',offset:.32},
  {scale:'.94',boxShadow:'0 0 0 12px #ffdc5900',offset:.69},
  {scale:'1',boxShadow:'0 0 0 12px #ffdc5900'}
 ],{delay:315,duration:330});
 list?.lastElementChild?.animate([{backgroundColor:combo?'#ffdc59':'#88eccb'},{backgroundColor:'transparent'}],
  {delay:315,duration:780});
}
