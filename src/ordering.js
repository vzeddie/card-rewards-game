// Payments resolve in the order deals are added. Changes to a payment can
// affect later rows, so derive every subtotal from one complete preview.
function cartSequence(rows){
 let running=0;
 return rows.map(r=>{running+=r.pts;return {r,running}});
}
function cartClues(r,rows,i){
 const clues=[],why=[],name=merchName(r.shop),a=merchants[r.shop];
 const previous=rows.slice(0,i);
 const setup=previous.findLast(p=>p.shop===r.shop&&p.note.includes('next purchase'));
 const used=previous.find(p=>p.shop===r.shop&&p.note.includes('redeemed'));
 if(r.note.includes('next purchase')){
  why.push('The next '+name+' purchase earns double points with any card.');
 }else if(r.stamps&&!r.stamps.spent){
  why.push(stampRule(r.shop));
 }else if(used)why.push(used.kind+' uses this month’s '+name+' reward first.');
 if(r.stamps?.extra)why.push('This uses Signature’s extra stamp for the week.');
 for(const [k,n] of r.details){
  if(typeof n==='string'){
   const loyalty=k.includes(' loyalty');
   if(!loyalty)clues.push(n+' '+(k.includes('Crown')?'Crown':'voucher'));
   if(loyalty)why.push((setup?setup.kind+' filled your '+name+(a.spend?' spending goal.':' stamp card.'):'Your '+name+' reward was ready.')+' This purchase uses it.'+(k.includes('Companion')?' Companion raises the multiplier to ×2.5.':''));
   else why.push(k.includes('Crown')?'You’ve already used two cards for at least 500 cr each this week.':'This uses one gold voucher.');
  }else if(k.includes('three categories')){
   clues.push('Trio bonus');why.push(cats[a.cat]+' completes your three Trio categories for the month.');
  }else if(k.includes('week ·')){
   clues.push(cats[a.cat]+' promo');why.push('The weekly offer covers '+k.split(' on ')[1]+' cr of this purchase.');
  }else if(k.includes('exclusive')){clues.push(offerSeal(r.card,'Weekly offer'));why.push('Your first '+cats[a.cat].toLowerCase()+' purchase on '+r.card+' this week earns its card offer.')}
  else if(k.startsWith('World tour')){clues.push('World tour');why.push('Both the card and category changed.')}
  else if(k.startsWith('Resort week')){clues.push('Guest bonus');why.push('Resort week adds its bonus before loyalty multiplies the purchase.')}
  else if(k.includes('mod ·'))clues.push('Card boost');
  else if(k.includes('status ·'))clues.push('Family boost');
  else if(k.includes('× on ')){
   const rate=k.match(/([\d.]+)×/)[1];
   if(rate!=='2')why.push(r.card+' earns '+rate+' points per credit on '+k.split(' on ')[1]+' cr.');
  }
 }
 return '<details class="chain"><summary><span class="cart-clues">'+clues.map(t=>'<span class="'+(t.startsWith('×')?'factor':'')+'">'+t+'</span>').join('')+'</span> Show math</summary>'+
  (inGuide&&!guide.past.length?'':why.map(t=>'<p>'+t+'</p>').join(''))+breakdown(r,false)+'</details>';
}
function cartList(rows){
 const prefix=inGuide?'learn:':'';
 return '<div class="sequence-help">Pay in the order you add items. You can undo the last item.</div>'+
 '<div class="sortlist">'+cartSequence(rows).map(({r,running},i)=>{
  const last=i===rows.length-1;
  return '<div class="sortrow"><div class="grow col orderline">'+
   '<div class="row">'+thumb(r.id)+'<div class="grow">'+merchantSign(r.shop)+'<b class="line-name">'+(i+1)+'. '+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+'</div></div>'+
   row('<b>+'+pts(r.pts)+'</b>','Cart so far <b>'+pts(running)+'</b>','running-score')+
   (inGuide&&!guide.past.length?'':stampOnLine(r,rows,i))+cartClues(r,rows,i)+
   '<div class="row lineactions">'+
   (last?btn(prefix+'undo-last','Undo last item','link danger'):'')+
   (inGuide&&!guide.past.length?'':btn(prefix+'edit:'+i,'Edit payment','link',false,'Edit payment for '+r.kind))+
   '</div></div></div>';
 }).join('')+'</div>';
}
function cartTotals(cart){
 return '<div class="ticket col cart-totals">'+row('Spend',cr(cart.cost))+row('Credits left',cr(cart.next.credits))+
 row('<b>Cart reward</b>','<b>+'+pts(cart.total)+'</b>','ticketfoot')+
 row('Trip balance after payment',pts(cart.next.points))+'</div>';
}
function miniCart(cart){
 return '<div class="gutter basketlist sortlist mini">'+cartSequence(cart.rows).map(({r,running},i)=>
  '<div class="sortrow">'+btn('edit:'+i,'<div class="grow"><b>'+(i+1)+'. '+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+
   stampOnLine(r,cart.rows,i,true)+row('+'+pts(r.pts),'So far '+pts(running),'mini-earn')+'</div>','plain grow',false,'Edit payment for '+r.kind)+'</div>'
 ).join('')+'</div>';
}
