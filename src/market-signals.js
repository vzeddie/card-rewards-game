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
 const caption=used?factor+' on #'+(line+1)+' '+used.kind:spent?'Used this month':ready?(m==='Royale'?'Triple points ready':'Double points ready'):amount;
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
  status.ready&&m==='Royale'?stampRule(m):status.ready?'Your next purchase at '+name+' earns double points. You can use this reward once this month.':
  stampRule(m);
 if(state==='building'&&!a.spend&&has(cart.next,'Signature')&&partner(cart.next,m)&&!cart.next.u.partner)
  msg+=' Signature adds a free stamp on your first eligible partner purchase this week.';
 return '<div class="stamp-pass '+state+'">'+row(merchantSign(m),punches(m,count,spent))+
 '<b>'+caption+'</b><p>'+msg+'</p></div>';
}
function loyaltyBoard(cart,subset){
 const shopsShown=subset||runShops(s);
 const items=shopsShown.map(m=>{
  const {state,count,line,caption}=merchantStatus(cart,m);
  const show=state==='attached'?'#'+(line+1):state==='ready'?'×'+loyaltyFactor(m):state==='spent'?'Used':punches(m,count);
  return btn('loyal:'+m,merchantSign(m)+'<span class="stamp-brief">'+show+'</span>','stamp-key '+state,false,merchName(m)+' loyalty · '+caption);
 });
 const news=shopsShown.filter(m=>merchantStatus(cart,m).ready||loyaltyUse(cart.rows,m)>=0);
 return '<div class="loyalty-board" aria-label="Merchant loyalty"><div class="stamp-keys">'+items.join('')+'</div>'+
 news.map(m=>{
  const {state,caption}=merchantStatus(cart,m);
  return btn('loyal:'+m,merchantSign(m)+'<b>'+(state==='ready'?(m==='Royale'?'Triple your next purchase':'Double your next purchase'):caption)+'</b>'+ic('info'),'pass-alert '+state);
 }).join('')+'</div>';
}
function showLoyalty(m){
 const state=inGuide?practiceModel(guide).s:s,cart=preview(state);
 const eligible=cart.next.deals.filter(d=>d.shop===m&&d.stock>0);
 dialog(merchName(m)+' loyalty',merchantPass(cart,m)+
  (state.cart.length?small('Includes purchases in your current cart. Changes take effect when you pay.'):'')+
  small(merchants[m].bulk?'The count resets each week.':merchants[m].spend?'Spending carries over between weeks.':'Earn one stamp per item. Stamps carry over between weeks.')+
  (eligible.length?'<b>Available this week</b>'+eligible.map(d=>btn((inGuide?'learn:deal:':'item:')+d.id,
  thumb(d.id)+'<span class="grow">'+dealName(d)+'</span>'+cr(d.price),'pass-item')).join(''):small('No other deals here this week.')),
  btn('close','Back to deals','big')+(state.cart.length?btn(inGuide?'learn:review':'cart','Review cart','big yellow'):''));
}
function stampOnLine(r,rows,i,compact=false){
 const m=r.shop,a=merchants[m],mult=loyaltyMultiplier(r);
 if(mult){
  const j=rows.slice(0,i).findLastIndex(p=>p.shop===m||p.shared?.includes(m));
  const source=j<0?'Saved reward':'Set up by #'+(j+1);
  return '<div class="attached-pass" data-pass="'+m+'"><b>'+mult+' '+merchName(m)+' loyalty'+(mult==='×2.5'||mult==='×3.5'?' + Companion':'')+'</b>'+(compact?'':'<span>'+source+'</span>')+'</div>';
 }
 if(!r.stamps||r.stamps.spent||compact)return '';
 const {count,extra}=r.stamps,filled=count>=a.goal;
 const previous=extra?(rows.slice(0,i).findLast(p=>p.shop===m)?.stamps?.count??loyalty(inGuide?practiceModel(guide).s:s,m).count):0;
 const claim=filled?loyaltyUse(rows,m):-1;
 const label=claim>i?'Unlocks '+loyaltyMultiplier(rows[claim])+' for #'+(claim+1):
  filled?'Next '+merchName(m)+' purchase earns ×'+loyaltyFactor(m):money(count)+' / '+merchantGoal(m);
 return '<div class="line-progress">'+punches(m,count)+'<span>'+(filled?(a.spend?'Spend goal met':'Stamp card filled')+' · ':'')+label+'</span>'+
  (extra?'<span>'+(count-previous>1?'Signature adds 1 stamp':'Signature extra used · only one fits')+'</span>':'')+'</div>';
}

// Project the unpaid cart in its checkout order without revealing its payout.
function weeklyOffers(fromCart=false){
 const cart=preview(s),x=cart.next,u=x.u,promo=x.cal[x.week-1];
 const left=PROMO_CAP-u.cap;
 const meter=(value,max)=>'<meter min="0" max="'+max+'" value="'+value+'" aria-label="Bonus credits remaining"></meter>';
 const last=u.last;
 const trip=x.vacation?tripOf(x).rule+' '+vacationStatus(x):x.trip==='tour'&&last?'Switch from '+last.card+' AND '+cats[last.cat]+' on your next purchase for +2 PT/CR.':x.trip==='cruise'?'Reach '+pts(tripOf(x).goal)+' by the end of week 4.':tripOf(x).rule;
 const summary='<div class="week-summary">'+
  row('<b>'+cats[promo.cat]+' week · +'+promo.rate+' PT/CR</b>',btn('offer:'+promo.cat,'Show deals','link'))+
  meter(left,PROMO_CAP)+small(cr(left)+' of '+cr(PROMO_CAP)+' left across all cards')+
  '<p><b>'+tripOf(x).name+'</b> · '+trip+'</p>'+
  (x.voucher?small('Gold voucher ×1.5 · '+x.voucher+' available'):'')+'</div>';
 const held=x.wallet.map(c=>{
  const {cat,pts:amount}=x.exclusive[c],available=x.deals.some(d=>d.cat===cat&&d.stock);
  const taken=u.offers.includes(c);
  const status=s.u.offers.includes(c)?'Earned':taken?'On #'+(offerPosition(cart.rows,c)+1)+' in cart':available?'':'Sold out';
  const rule={
   Reserve:'+1,000 CR every payday',
   Trio:'3 PT/CR on groceries & dining · 6,000 PT for 3 categories',
   Signature:'4 PT/CR at '+partnerNames(x)+' · +1 stamp on the first eligible visit',
   Companion:'First loyalty reward on this card pays ×2.5'+(x.unlocks?.includes('Royale')?' or ×3.5 at Grand Royale':''),
   Seasonal:'5 PT/CR on '+cats[promo.cat]+' · Separate from the weekly bonus',
   Pivot:'Redirect this week’s category once before buying. Keep the rate and your reservation.',
   Navigator:'See all promotions and change one with your reservation',
   Summit:'6 PT/CR on the first 2,500+ CR purchase, up to 4,000 CR',
   Crown:'Spend 500+ CR on two cards, then 3,000+ CR on Crown for ×1.5',
   Exchange:'Trade 10,000 PT once a week',
   Dividend:'+40% CR on a points exchange'
  }[c]||(collectionMarks[c]&&!specialRates[c]?cards[c].effects[0]:cards[c].rate);
  const progress=c==='Crown'&&!u.crown&&u.used.length>=2?'×1.5 ready':cardProgress(c,x);
  const setup=c==='Trio'&&!u.diverse?Object.keys(u.marks).map(i=>cats[i]):c==='Crown'&&!u.crown?u.used:[];
  const key={Trio:'diverse',Signature:'partner',Companion:'companion',Summit:'summit',Crown:'crown'}[c];
  const state=key&&u[key]?(s.u[key]?'spent':'attached'):'';
  return '<div class="week-card" style="--accent:'+color(c)+'">'+
   row(paidCard(c),'<b class="week-state '+state+'">'+(state==='attached'?'In cart':progress)+'</b>')+
   (c==='Seasonal'?meter(SEASON_CAP-u.season,SEASON_CAP):'')+
   '<p>'+rule+'</p>'+(setup.length?small('Counted · '+setup.join(', ')):'')+
   boostLines(c,x).map(t=>small(t)).join('')+
   '<div class="week-offer">'+row('First '+cats[cat]+' purchase · <b>+'+pts(amount)+'</b>',status?'<b>'+status+'</b>':btn('offer:'+cat,'Show deals','link'))+'</div></div>';
 }).join('');
 const shops=runShops(s).map(m=>{
  const {caption,state,count,spent}=merchantStatus(cart,m);
  return row('<span class="row">'+merchantSign(m)+(spent?'':punches(m,count))+'</span>',caption,'week-loyal '+state);
 }).join('');
 dialog('Week '+x.week+' guide',
  (s.cart.length?'<b>Includes '+s.cart.length+' unpaid item'+(s.cart.length===1?'':'s')+' in checkout order.</b>':'')+
  summary+'<h3>My card offers & effects</h3>'+small('Each first-purchase offer requires its own card. Base rate is 2 PT/CR unless shown.')+
  held+'<h3>Merchant loyalty</h3>'+small('One payout per merchant each month. Check Wallet for each vendor’s rules.')+
  '<div>'+shops+'</div>',fromCart?btn('cart','Back to cart','big yellow fit'):btn('close','Back to market','big yellow fit'));
}

// Each new card has a distinct mark, even in the compact payment strip.
const collectionMarks={
 Overdraft:['#4156ab','M4 5h16v14H4zM4 9h16M9 14h6'],
 Concierge:['#95450d','M3 17a9 9 0 0 1 18 0H3ZM2 21h20M12 8V4M9 4h6'],
 Ambassador:['#783472','M3 22V4q4-3 9 0t9 0v11q-4 3-9 0t-9 0'],
 Compound:['#256344','M4 18 18 4m-9 2a3 3 0 1 0-6 0 3 3 0 1 0 6 0m12 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0'],
 Pocket:['#2c6955','M4 4h16v11l-8 6-8-6zM4 8h16M10 12h4'],
 Daybreak:['#94630e','M3 17h18M6 17a6 6 0 0 1 12 0M12 3v4M3 6l3 3m15-3-3 3M6 21h12'],
 Mosaic:['#006a82','M3 3h7v7H3zM14 14h7v7h-7zM14 3l7 7h-7zM3 21l7-7v7z'],
 Keystone:['#41542c','M3 21v-7a9 9 0 1 1 18 0v7M8 21v-7a4 4 0 1 1 8 0v7M9 5l2 5m4-5-2 5'],
 Echo:['#5145a3','M5 10a2 2 0 1 1 0 4 2 2 0 1 1 0-4M10 7q5 5 0 10M15 3q9 9 0 18'],
 Flux:['#15538e','M14 2 4 14h7l-1 8 10-12h-7z'],
 Relay:['#2b6381','M2 7h16l-4-4m4 4-4 4m8 6H6l4-4m-4 4 4 4'],
 Orbit:['#2041a4','M5 12a7 7 0 1 1 14 0 7 7 0 1 1-14 0M5 12C-9 29 33 4 19 8'],
 Scout:['#a33277','M12 21Q-2 9 12 2Q26 9 12 21M10 10a2 2 0 1 1 4 0 2 2 0 1 1-4 0'],
 Regular:['#795494','M4 6h13v8Q11 24 4 14zM17 8q9-1 1 6M3 21h17'],
 Patron:['#8f2d4d','M3 5q4-4 9 2 6-6 9-1 3 5-9 15Q0 11 3 5Z'],
 Jubilee:['#652da4','M4 20l3-12 9 9zM13 10l7-7m-3 9 5-1M11 6l1-4'],
 Eclipse:['#704493','M14 3a9 9 0 1 0 7 12A9 9 0 0 1 14 3Z'],
 Afterglow:['#a74421','M2 12h20M5 12a7 7 0 0 1 14 0M5 16h14M9 20h6'],
 Pivot:['#ad3d5f','M4 21V8l4 4m-4-4-3 4M4 19Q7 4 21 5L16 1m5 4-4 5'],
 Equinox:['#904c09','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18v18M16 8v8'],
 Crest:['#4a374d','M12 2l8 4v6q0 5-8 10-8-5-8-10V6zM8 12l3 3 5-6'],
 Vista:['#3f4266','M3 4h18v16H3zM3 16l6-6 5 5 4-4 3 3M15 8h1'],
 Vault:['#272654','M3 3h18v18H3zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 5v3m0 8v3'],
 Zenith:['#332344','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z']
};
for(const [c,[ink,path]] of Object.entries(collectionMarks)){
 inks[c]=ink;cardMarks[c]=c;paths[c]=path;
}
