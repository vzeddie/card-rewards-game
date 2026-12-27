// Payments resolve in the order deals are added. Changes to a payment can
// affect later rows, so derive every subtotal from one complete preview.
function cartSequence(rows){
 let running=0;
 return rows.map(r=>{running+=r.pts;return {r,running}});
}
function cartClues(r,rows,i,prior,after){
 const terms=effectTerms(r).filter(t=>!t.includes(' loyalty'));
 const notes=progressClues(r,prior,after);
 const why=[rewardLabel(r,...r.details[0])];
 if(!r.stamps.spent)why.push(stampRule(r.shop));
 else if(loyaltyMultiplier(r))why.push('Uses this month’s '+merchName(r.shop)+' reward after additive bonuses.');
 else{
  const j=loyaltyUse(rows,r.shop);
  why.push(j<0?'Loyalty already used this month.':'Purchase #'+(j+1)+' uses this merchant’s reward first.');
 }
 if(offerLine(r))why.push('First matching purchase on '+r.card+' this week.');
 if(r.stamps.extra)why.push('This uses Signature’s extra stamp this week.');
 if(r.details.some(([k])=>k==='Crown sequence'))why.push('Two cards already paid at least 500 CR each this week.');
 if(r.details.some(([k])=>k.startsWith('World tour')))why.push('Both card and category changed.');
 if(r.details.some(([k])=>k.startsWith('Resort week')))why.push('The guest bonus applies before loyalty.');
 return tokens(terms)+notes.map(t=>small(t)).join('')+
  '<details class="chain"><summary>Why these effects?</summary>'+why.map(t=>'<p>'+t+'</p>').join('')+'</details>';
}
function cartList(rows){
 const state=inGuide?practiceModel(guide).s:s;
 let prior=state;
 const prefix=inGuide?'learn:':'';
 return '<div class="sequence-help">Pay in the order you add items. You can undo the last item.</div>'+
 '<div class="sortlist">'+rows.map((r,i)=>{
  const after=copy(prior);transact(after,state.cart[i]);
  const clues=cartClues(r,rows,i,prior,after);prior=after;
  const last=i===rows.length-1;
  return '<div class="sortrow"><div class="grow col orderline">'+
   '<div class="row">'+thumb(r.id)+'<div class="grow">'+merchantSign(r.shop)+'<b class="line-name">'+(i+1)+'. '+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+'</div></div>'+
   stampOnLine(r,rows,i)+clues+
   '<div class="row lineactions">'+
   (last?btn(prefix+'undo-last','Undo last item','link danger'):'')+
   (inGuide&&!guide.past.length?'':btn(prefix+'edit:'+i,'Edit payment','link',false,'Edit payment for '+r.kind))+
   '</div></div></div>';
 }).join('')+'</div>';
}
function cartTotals(cart){
 return '<div class="ticket col cart-totals">'+row('Spend',cr(cart.cost))+row('Credits left',cr(cart.next.credits))+'</div>';
}
function miniCart(cart){
 return '<div class="gutter basketlist sortlist mini">'+cart.rows.map((r,i)=>{
  const terms=effectTerms(r),setup=r.note.includes('next purchase');
  const focus=terms.filter(t=>t.startsWith('×')||t.includes('offer')||t.includes('Trio bonus'));
  if(setup)focus.unshift(merchName(r.shop)+' ready');
  return '<div class="sortrow">'+btn('edit:'+i,'<div class="grow"><b>'+(i+1)+'. '+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+
   tokens((focus.length?focus:terms).slice(0,2))+'</div>','plain grow')+'</div>';
 }).join('')+'</div>';
}
