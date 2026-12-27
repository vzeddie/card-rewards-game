// Present the scorer's row order. A merchant owns one reward, even if several
// products are eligible. Card offers belong to the paying card for this week.
const cardMarks={
 Reserve:'wallet',Trio:'triple',Exchange:'repeat',Dividend:'growth',Signature:'pen',
 Companion:'pair',Seasonal:'sun',Navigator:'compass',Summit:'peak',Crown:'crown'
};
Object.assign(paths,{
 pen:'M4 16 16 4a3 3 0 0 1 4 4L8 20l-6 2zM13 7l4 4M12 21h10',
 triple:'M9 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 growth:'M3 17l6-6 4 4 8-10m-7 0h7v7M3 21h18',
 pair:'M13 8a6 6 0 1 0 0 8M11 8a6 6 0 1 1 0 8M7 12h10',
 compass:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M8 16l2-6 6-2-2 6z',
 peak:'M2 19 12 4l10 15H2M7 12l3 1 2-3 3 3 2-1',
 crown:'M3 6l5 5 4-7 4 7 5-5-2 11H5zM6 21h12'
});
const offerMatches=(state,d,c)=>state.exclusive[c]?.cat===d.cat&&!state.u.offers.includes(c);
const offerLine=r=>r.details.some(([key])=>key.includes('exclusive'));
const offerPosition=(rows,c)=>rows.findIndex(r=>r.card===c&&offerLine(r));
function offerSeal(c,label=c){
 return '<span class="offer-seal" style="--brand:'+color(c)+'">'+ic(cardMarks[c])+'<span>'+label+'</span></span>';
}
function dealOffers(d,state){
 if(!findDeal(state,d.id).stock)return '';
 const matches=state.wallet.filter(c=>offerMatches(state,d,c));
 return matches.length?'<div class="match-tags">'+matches.map(c=>btn('card:'+c,offerSeal(c),'plain offer-tap',false,c+' weekly offer on '+d.title)).join('')+'</div>':'';
}
const loyaltyMultiplier=r=>r.details.find(([k])=>k.includes(' loyalty'))?.[1];
const loyaltyUse=(rows,m)=>rows.findIndex(r=>r.shop===m&&loyaltyMultiplier(r));
function merchantStatus(cart,m){
 const a=merchants[m],{count,spent}=loyalty(cart.next,m);
 const line=loyaltyUse(cart.rows,m),used=cart.rows[line],factor=used&&loyaltyMultiplier(used);
 const ready=!spent&&count>=a.goal;
 const state=used?'attached':spent?'spent':ready?'ready':'building';
 const amount=money(count)+' / '+merchantGoal(m);
 const caption=used?factor+' on #'+(line+1)+' '+used.kind:spent?'Used this month':ready?'Double points ready':amount;
 return {line,state,caption,count,ready,spent,factor};
}
function punches(m,count,spent=false){
 const {spend,goal}=merchants[m];
 if(spend)return '<span class="spend-track" aria-hidden="true"><i style="width:'+Math.min(count/goal*100,100)+'%"></i></span>';
 return '<span class="punches" aria-hidden="true">'+Array.from({length:goal},(_,i)=>'<i class="'+(spent?'spent':i<count?'filled':'')+'">'+(i<count?ic('check'):'')+'</i>').join('')+'</span>';
}
function merchantPass(cart,m){
 const status=merchantStatus(cart,m),{state,count,line,spent,caption}=status;
 const name=merchName(m),a=merchants[m];
 let msg=state==='attached'?'Purchase #'+(line+1)+' uses your one '+name+' reward this month.':
  state==='spent'?'You’ve used your '+name+' reward for this month.':
  status.ready?'Your next purchase at '+name+' earns double points. You can use this reward once this month.':
  stampRule(m);
 if(state==='building'&&!a.spend&&has(cart.next,'Signature')&&partner(m)&&!cart.next.u.partner)
  msg+=' Signature adds a free stamp on your first eligible partner purchase this week.';
 return '<div class="stamp-pass '+state+'">'+row(merchantSign(m),punches(m,count,spent))+
 '<b>'+caption+'</b><p>'+msg+'</p></div>';
}
function loyaltyBoard(cart,subset){
 const shopsShown=subset||Object.keys(merchants);
 const items=shopsShown.map(m=>{
  const {state,count,line,caption}=merchantStatus(cart,m);
  const show=state==='attached'?'#'+(line+1):state==='ready'?'×2':state==='spent'?'Used':punches(m,count);
  return btn('loyal:'+m,merchantSign(m)+'<span class="stamp-brief">'+show+'</span>','stamp-key '+state,false,merchName(m)+' loyalty · '+caption);
 });
 const news=shopsShown.filter(m=>merchantStatus(cart,m).ready||loyaltyUse(cart.rows,m)>=0);
 return '<div class="loyalty-board" aria-label="Merchant loyalty"><div class="stamp-keys">'+items.join('')+'</div>'+
 news.map(m=>{
  const {state,caption}=merchantStatus(cart,m);
  return btn('loyal:'+m,merchantSign(m)+'<b>'+(state==='ready'?'Double your next purchase':caption)+'</b>'+ic('info'),'pass-alert '+state);
 }).join('')+'</div>';
}
function showLoyalty(m){
 const state=inGuide?practiceModel(guide).s:s,cart=preview(state);
 const eligible=cart.next.deals.filter(d=>d.shop===m&&d.stock>0);
 dialog(merchName(m)+' loyalty',merchantPass(cart,m)+
  (state.cart.length?small('Includes purchases in your current cart. Changes take effect when you pay.'):'')+
  small(merchants[m].spend?'Spending carries over between weeks.':'Earn one stamp per item. Stamps carry over between weeks.')+
  (eligible.length?'<b>Available this week</b>'+eligible.map(d=>btn((inGuide?'learn:deal:':'item:')+d.id,
  thumb(d.id)+'<span class="grow">'+dealName(d)+'</span>'+cr(d.price),'pass-item')).join(''):small('No other deals here this week.')),
  btn('close','Back to deals','big')+(state.cart.length?btn(inGuide?'learn:review':'cart','Review cart','big yellow'):''));
}
function stampOnLine(r,rows,i,compact=false){
 const m=r.shop,a=merchants[m],mult=loyaltyMultiplier(r);
 if(mult){
  const j=rows.slice(0,i).findLastIndex(p=>p.shop===m);
  const source=j<0?'Saved reward':'Set up by #'+(j+1);
  return '<div class="attached-pass" data-pass="'+m+'"><b>'+mult+' '+merchName(m)+' loyalty'+(mult==='×2.5'?' + Companion':'')+'</b>'+(compact?'':'<span>'+source+'</span>')+'</div>';
 }
 if(!r.stamps||r.stamps.spent||compact)return '';
 const {count,extra}=r.stamps,filled=count>=a.goal;
 const previous=extra?(rows.slice(0,i).findLast(p=>p.shop===m)?.stamps?.count??loyalty(inGuide?practiceModel(guide).s:s,m).count):0;
 const claim=filled?loyaltyUse(rows,m):-1;
 const label=claim>i?'Unlocks '+loyaltyMultiplier(rows[claim])+' for #'+(claim+1):
  filled?'Next '+merchName(m)+' purchase earns ×2':money(count)+' / '+merchantGoal(m);
 return '<div class="line-progress">'+punches(m,count)+'<span>'+(filled?(a.spend?'Spend goal met':'Stamp card filled')+' · ':'')+label+'</span>'+
  (extra?'<span>'+(count-previous>1?'Signature adds 1 stamp':'Signature extra used · only one fits')+'</span>':'')+'</div>';
}
