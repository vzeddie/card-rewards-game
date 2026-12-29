// The tutorial has its own save slot and never posts a finish to the full game.
let guide=practiceMonth(),inGuide=!devBuild,guideStored=true,priorPracticeCart=null;
try{
 const state=readStored(localStorage.getItem(guideKey));
 loadTableTips(state?.fieldTips);
 if(validPractice(state?.month)){restoreTips(state.tips);guide=state.month;inGuide=state.active===true}
 else if(JSON.parse(localStorage.getItem(legacyGuideKey))?.active===false)inGuide=false;
}catch{}
const fullInProgress=()=>s.phase!=='done'&&(s.cart.length||s.log.length>1||s.week>1);
const fullLabel=()=>s.phase==='done'?'Return to results':fullInProgress()?'Resume full game':'Play full game';
function storeGuide(){
 try{localStorage.setItem(guideKey,JSON.stringify({active:inGuide,month:guide,tips:tipState,fieldTips:tableTips}));guideStored=true}catch{guideStored=false}
}
function leaveGuide(){
 dismissTip();
 close();inGuide=false;priorPracticeCart=null;storeGuide();
 try{if(localStorage.getItem(storage)===null)save()}catch{stored=false}
 tab='shop';filter='All';render(true)
}
function enterGuide(t=practiceMonth(),top=true){
 if(t.stage!=='cart')priorPracticeCart=null;
 close();inGuide=true;guide=t;storeGuide();paintLesson(top)
}
function guideOptions(){
 const active=guide.past.length+1,started=guide.cart.length||guide.past.length;
 dialog('Practice month','<p>Weeks 1–3 keep the trip within reach. Week 4 is yours to win or lose. Your regular game stays separate.</p>'+
 lessons.map((title,i)=>btn('learn:jump:'+(i+1),'<span class="ordinal">'+(i+1)+'</span><span class="grow">'+title+'</span>'+(active===i+1&&guide.stage!=='done'?tag('Current'):i+1<active||guide.stage==='done'?ic('check'):''),'lessonpick')).join('')+
 small('Jump ahead to try a sample week or replay a week with your own starting balance.')+
 (inGuide?btn('tips',tipsLabel())+btn('learn:sound',ic('sound')+'Sound '+(muted?'off':'on'),'fit')+btn('about','About')+resetButton:''),
 btn('close','Back')+(inGuide?btn('learn:exit',fullLabel(),'big yellow'):started&&guide.stage!=='done'?btn('learn:resume','Resume tutorial','big yellow'):btn('learn:reset',started?'Replay tutorial':'Start tutorial','big yellow')));
}
function askWeek(n){
 const here=guide.past.length+1;
 if(n===here&&!guide.cart.length){enterGuide(guide);return}
 const text=n>here?'Start week '+n+' with example purchases and upgrades from the earlier weeks? This replaces your practice progress.':'Reset week '+n+' and any later weeks? You’ll keep everything from before that week.';
 confirmAction('Week '+n+' · '+lessons[n-1],'<p>'+text+'</p>'+small('Your full game stays saved.'),'learn:restart:'+n,n>here?'Try week '+n:'Replay week '+n);
}
function travelGoal(m){
 const n=m.balance.points,w=m.s.week;
 return '<div class="hero escape"><div class="objective">'+
 '<div class="row"><span class="week">Week '+w+' / 4</span><span class="display">Practice trip</span></div>'+
 '<h1>Island weekend</h1><div class="tracklabel">'+money(n)+' / '+pts(weekendGoal)+'</div>'+
 progress(n,weekendGoal).replace('Cruise points','Island weekend points')+'</div></div>'+
 '<div class="segments" aria-hidden="true">'+lessons.map((_,j)=>'<i class="'+(w>j+1?'done':w===j+1?'active':'')+'"></i>').join('')+'</div>';
}
function coach(w,phase,title,body){
 return '<div class="coach"><div class="guide-kicker">Week '+w+' · '+phase+'</div><h2>'+title+'</h2><p>'+body+'</p></div>';
}
function shopCoach(m){
 const {s}=m,duo=has(s,'Trio');
 const tip=(title,text)=>coach(s.week,s.week===4?'Your turn':'Shop',title,text);
 if(s.week===1)return tip('Find a Signature partner',s.cart.length?
  'Add another deal or review your cart. Unspent credits carry over.':
  'Look for the heart. Signature earns 4 PT per CR there and 2 elsewhere. Pay to reveal the points.');
 if(s.week===2)return duo?tip('Pick a card for each deal','Check each card’s effects. A new category on Trio fills a mark. Merchant stamps carry over between weeks.'):
  tip('Track your stamps','Tap Signature to check your Orchard stamps. You can buy Trio after week 3.');
 if(s.week===3)return tip('Two stays, one stamp card', 'Your first stay can set up the second. Add the stays in the order you want to pay for them.');
 return tip('Make the most of dining week','Which meal gets the remaining promo? Watch your stamps as you fill the cart.');
}
function practiceWallet(m){
 const {s,cart}=m;
 if(s.week===1)return btn('card:Signature','<div class="starterplastic">'+plastic('Signature',true,s)+'</div>','plain fit inspect-plastic',false,'Signature partners and rules');
 const purse='<div class="purse">'+s.wallet.map(c=>btn('card:'+c,chipcard(c)+cardName(c)+ic('info'),'plain row',false,c+' rules')).join('')+'</div>';
 if(s.week===3)return '<div id="lesson-stamps">'+merchantPass(cart,'Evergreen')+'</div>'+purse;
 if(s.week===4){
  const remaining=PROMO_CAP-cart.next.u.cap;
  return '<div class="stampbox" id="lesson-promo"><b>'+categoryMark(1)+' Dining week</b>'+
   small(remaining?'Earn 2 extra points per credit on the next '+cr(remaining)+' of dining. The limit is shared across cards.':'Dining bonus used up. The rest of your meals earn the usual card rate.')+'</div>'+purse;
 }
 return purse+(has(s,'Trio')?'<div class="stampbox trio-track">'+trioTrack(cart.next)+'</div>':'');
}
function shopLesson(m){
 const {s,cart,paycheck,carry}=m;
 return '<div class="lessonlayout"><div class="guidance">'+shopCoach(m)+practiceWallet(m)+
 '<div class="paystub">'+row('Weekly payday','+'+cr(paycheck))+(carry?row('Saved credits',cr(carry)):'')+'</div></div>'+
 '<section class="practiceoffers">'+row('<h3>Weekly deals</h3>','<b>'+cr(cart.next.credits)+' left</b>')+
 (s.week===2||s.week===4?loyaltyBoard(cart,[...new Set(s.deals.map(d=>d.shop))]):'')+
 '<div class="guidegoods">'+s.deals.map(d=>{
  const stock=findDeal(cart.next,d.id).stock,added=d.stock-stock,match=isSig(d,s),enabled=stock&&d.price<=cart.next.credits;
  const label=!stock?'In cart':s.week===4&&d.cat===1&&cart.next.u.cap<PROMO_CAP?'+2 pts/cr':'';
  return '<button class="sampledeal '+(!stock?'reserved':'')+'" data-do="learn:deal:'+d.id+'" aria-label="Choose '+d.title+', '+stock+' left'+(match?' · Signature partner':'')+'">'+
   '<div class="photo '+([4,5,6,7].includes(d.id)?'scenic':'')+'" style="background-color:'+art[d.id]+'">'+spr(d.id)+stockLabel(stock)+
   (label?tag(label,!stock?'minty':''):'')+'</div>'+
   '<div class="sampletext">'+row(merchantSign(d.shop),match?sigLabel():'','samplestore')+
   '<b>'+categoryMark(d.cat)+dealName(d)+'</b>'+row('<strong>'+cr(d.price)+'</strong>',enabled?ic('plus'):added&&!stock?ic('check'):'View','sampleprice')+'</div></button>';
 }).join('')+'</div></section></div>'+
 '<div class="weekbar"><div class="row"><div class="grow"><b>'+ic('cart')+' Cart · '+s.cart.length+'</b>'+small(s.cart.length?cr(cart.cost):'Pick a deal to start')+'</div>'+
 btn('learn:review','Review cart','big yellow',!s.cart.length)+'</div></div>';
}
const weekTags={card:'Trio',raise:'Higher payday',save:'Saved',Signature:'Signature boost',Trio:'Trio boost'};
function cartCoach(m){
 const {s}=m;
 let note='Pay once each week in practice. Leftover credits carry over.';
 if(s.week===2)note=has(s,'Trio')?'Use Edit payment to change the card. Check how it affects the purchases below it.':'Stamps stay with the merchant between weeks.';
 if(s.week===3)note='Follow the stamps from one stay to the next. Which stay fills the stamps? Which one spends the reward?';
 if(s.week===4)note='Last checkout. Finish with at least '+pts(weekendGoal)+' to book your island weekend.';
 return coach(s.week,'Checkout','Review your cart',note);
}
function receiptLine(r){
 return '<details class="details"><summary><div class="row">'+thumb(r.id)+'<div class="grow"><b>'+dealName(r)+'</b>'+small(paidCard(r.card)+' · '+cr(-r.cr))+'</div>'+ptChip('+'+pts(r.pts))+'</div></summary>'+breakdown(r)+'</details>';
}
function cartLesson(m){
 const {s,cart}=m;
 const guarded=s.week<4&&!practiceChoices(cart.next).some(c=>c.safe);
 const fix=guarded?practiceFix(s):null;
 let action=btn('learn:pay','Pay '+cr(cart.cost),'big yellow fit');
 if(guarded){
  action='<div class="practice-tip col" role="status"><strong>Keep the trip within reach</strong><p>This cart leaves too few points to book the trip. Edit the cart or go back to deals.</p>'+
   (fix?'<details class="details"><summary>Show a hint</summary><p>'+fix.tip+'</p>'+
    (fix.manual?'':btn('learn:try','Try this change','big yellow fit'))+'</details>':'')+'</div>';
 }else if(priorPracticeCart){
  action='<div class="practice-tip clear" role="status"><b>You’re back on track.</b> '+btn('learn:undo','Undo change','link')+'</div>'+action;
 }
 return '<div class="lessonlayout compact"><div class="guidance">'+cartCoach(m)+'</div>'+
 '<section class="box col gutter practicecart">'+cartList(cart.rows)+
 cartTotals(cart)+
 action+btn('learn:shop','Back to deals','fit')+'</section></div>';
}
function receiptLesson(m){
 const {s,cart,balance}=m;
 const title=s.week===4?'Last checkout':'Week '+s.week+' paid';
 const message=['Tap a purchase to see how price and rate became points. Next, decide whether to spend some on a second card.',
 'Credits carry over, and your stamps stay with each merchant. A new set of deals arrives next week.',
 'Next week is dining week. You’ll get 2 extra points per credit on your first 2,000 cr of meals.',
 balance.points>=weekendGoal?'You’ve reached the booking price. Your weekend is ready!':'You finished '+pts(weekendGoal-balance.points)+' short. You can retry this week or look back at the month.'][s.week-1];
 return '<div class="lessonlayout compact"><div class="guidance">'+coach(s.week,'Receipt',title,message)+
 '<div class="stampbox">'+row('Points this week',ptChip('+'+pts(cart.total)))+row('Trip balance',pts(balance.points))+row(s.week===4?'Unused credits':'Carrying forward',cr(balance.credits))+'</div>'+
 (s.week===1&&loyalty(balance,'Orchard').count?merchantPass(cart,'Orchard'):'')+'</div>'+
 '<section class="gutter box col weekreceipt">'+row('<h3>Purchases</h3>',cr(cart.cost))+receiptStory(cart)+cart.rows.map(receiptLine).join('')+
 btn(s.week<4?'learn:offers':'learn:results',s.week<4?'See upgrades':balance.points>=weekendGoal?'Book island weekend':'See month results','yellow big fit')+
 btn('learn:retry','Retry week '+s.week,'link')+'</section></div>';
}
function offerLabel(o){return o.target?o.target+' boost':o.title}
function offerEffect(o){
 if(o.t==='card')return cardTerms(o.c);
 if(o.t==='raise')return 'Get 1,500 more credits each payday for the last two weeks.';
 return 'Boost '+o.target+' for '+pts(o.fee)+'. Next week, add 1 PT per CR before multipliers.';
}
function upgradeLesson(m){
 const s=m.balance,offers=practiceOffers(s),w=s.week;
 const [save,...options]=practiceChoices(s);
 const tips=['Get Trio to compare cards next week, or save the points for your trip.',
 'Keep your points or trade some for two larger paydays. The hotel deals arrive next week.',
 'Dining week is next. Save your points or improve your wallet for the final shop.'];
 const safePicks=options.filter(c=>c.safe).map(c=>weekTags[c.pick]);
 let hint='';
 if(!save.safe)hint='Saving alone won’t cover the trip. Choose '+safePicks.join(' or ')+' to keep it within reach, or edit your cart.';
 else if(options.some(c=>c.affordable&&!c.safe))hint=safePicks.length?'The dimmed upgrade would put the trip out of reach. You can save or choose '+safePicks.join(' or ')+'.':'Keep your points this time. Buying an upgrade would leave the trip out of reach.';
 return '<div class="lessonlayout compact"><div class="guidance">'+coach(w,'Upgrades','Plan for week '+(w+1),hint||tips[w-1])+
 '<div class="stampbox">'+row('Available',pts(s.points))+row('Saved credits',cr(s.credits))+row('Current payday',cr(income(s)))+'</div></div>'+
 '<section class="col">'+offers.map((o,i)=>'<div class="box gutter col">'+
 (o.t==='card'?cardSheet(o.c):row('<h3>'+(o.target?cardName(o.target)+' boost':o.title)+'</h3>',ic(o.t==='raise'?'wallet':'plus')))+
 (o.t==='card'?'':'<p>'+offerEffect(o)+'</p>')+btn('learn:buy:'+i,(options[i].safe?'Buy for ':options[i].affordable?'Would miss trip · ':'Need ')+pts(o.fee),'fit yellow big',!options[i].safe)+'</div>').join('')+
 btn('learn:save','Save points & start week '+(w+1),'fit big',!save.safe)+(hint?btn('learn:revise','Edit this week’s cart','fit'):'')+btn('learn:receipt','Back to receipt','link')+'</section></div>';
}
function confirmOffer(i){
 const s=practiceModel(guide).balance,o=practiceOffers(s)[i];
 if(!o||!practiceChoices(s).find(c=>c.pick===(o.target||o.t))?.safe)return;
 const next=practiceAdvance(copy(s),o.target||o.t);
 dialog(offerLabel(o),(o.t==='card'?offerEffect(o):'<p>'+offerEffect(o)+'</p>')+'<div class="ticket col">'+
 row('Upgrade cost',pts(o.fee))+row('Trip balance after',pts(next.points))+row('Week '+next.week+' budget',cr(next.credits))+'</div>',
 btn('close','Back')+btn('learn:next:'+i,'Buy & start week '+next.week,'big yellow'));
}
function lessonDone(m){
 const {balance:b,weeks}=m,won=b.points>=weekendGoal;
 const replay=m.s.points>=practiceMinimum(m.s)?'You can still win from week 4. Retry with '+cr(m.s.credits)+' and '+pts(m.s.points)+'.':'Open Weeks to revisit your last upgrade or cart.';
 const clue=has(m.s,'Trio')&&!m.s.u.diverse?trioPromo+' Time the third category to land on a loyalty reward for double points.':'A full stamp card doubles the next purchase at that merchant. Try saving the more expensive deal for that spot.';
 return '<div class="guidefinish box"><div class="tripart"></div><div class="gutter col">'+row('<b class="guide-kicker">Four weeks complete</b>',tag(won?'Booked':'Trip missed',won?'minty':''))+
 (won?'<div class="island">'+ticketArt({name:'Island weekend',goal:weekendGoal},true)+'</div>':'')+
 '<h1>'+(won?'Island weekend booked!':pts(weekendGoal-b.points)+' short of the trip')+'</h1>'+
 '<div class="ticket col">'+weeks.map(w=>row('<b>Week '+w.week+'</b>'+small(cr(w.spent)),ptChip('+'+pts(w.earned))+(w.fee?small(weekTags[w.pick]+' · −'+pts(w.fee)):''))
 ).join('')+row('<b>Trip total</b>',ptChip(money(b.points)+' / '+pts(weekendGoal)),'ticketfoot')+'</div>'+
 '<p>'+(won?'You’re ready for the cruise. Aim for '+pts(trips.cruise.goal)+' in four weeks. Pick one of three cards and build your wallet between weeks.':replay)+(fullInProgress()?' Your full game is saved.':'')+'</p>'+
 (won?'':'<details class="details"><summary>One hint for the retry</summary><p>'+clue+'</p></details>'+btn('learn:retry','Retry week 4','fit big mint'))+btn('learn:exit',fullLabel(),'big fit yellow')+btn('learn:reset','Replay month','link fit')+'</div></div>';
}
function repairLesson(m,back){
 const w=back.past.length+1;
 return '<div class="box gutter col">'+coach(m.s.week,'Practice month','Pick up at week '+w,'This practice save predates the new tutorial. The trip is out of reach from here. Revisit your last open choice in week '+w+' with your earlier purchases intact.')+
 btn('learn:recover','Review week '+w+(back.stage==='cart'?' cart':' upgrades'),'big fit yellow')+btn('learn:exit',fullLabel(),'fit')+'</div>';
}
function paintLesson(top=false){
 const m=practiceModel(guide),stage=guide.stage,done=stage==='done';
 const header='<header class="header"><div class="bar page row"><div class="brand learnbrand">'+wordmark+'</div>'+
 btn('learn:options',ic('list')+'Weeks','lessonbutton')+btn('learn:exit',done?fullLabel():'Skip tutorial','leavebutton')+'</div></header>';
 const recovery=practiceRecovery(guide,m);
 const body=recovery?repairLesson(m,recovery):({shop:shopLesson,cart:cartLesson,receipt:receiptLesson,upgrade:upgradeLesson,done:lessonDone})[stage](m);
 app.innerHTML=header+'<main class="page course stage-'+stage+'">'+(done?'':travelGoal(m))+body+
 (done?'':'<div class="coursefoot">'+btn('learn:options','Practice month','link')+'<span>'+(guideStored?'Full game saved separately':'Progress lasts for this tab')+'</span></div>')+'</main>';
 markCurrencies(app);
 if(top){window.scrollTo(0,0);const el=app.querySelector('.coach h2,.guidefinish h1');el.tabIndex=-1;el.focus({preventScroll:true})}
 if(!recovery)offerTips(m);
}
function learn(action,arg){
 const [a,b,c]=(arg||'').split('.'),id=Number(a),edit=Number(b);
 const t=guide,w=t.past.length+1,stage=t.stage;
 const go=(stage,top=true)=>enterGuide({...t,stage},top);
 const step=pick=>{
  if(!practiceChoices(practiceModel(t).balance).find(c=>c.pick===pick)?.safe)return;
  const next=practiceNext(t,pick);blip(4);enterGuide(next)
 };
 switch(action){
  case 'recover':{const back=practiceRecovery(t);if(back)enterGuide(back);return}
  case 'options':guideOptions();return;
  case 'sound':muted=!muted;try{localStorage.setItem(storage+'-mute',muted?'1':'0')}catch{}guideOptions();return;
  case 'exit':leaveGuide();return;
  case 'resume':enterGuide(guide);return;
  case 'reset':restoreTips();enterGuide();return;
  case 'jump':askWeek(id);return;
  case 'restart':rewindTips(id);enterGuide(practiceJump(t,id));return;
  case 'retry':enterGuide(practiceJump(t,w));return;
 }
 if(stage==='shop'||stage==='cart'){
  if(action==='deal'){dealModal(id);return}
  if(action==='edit'&&t.cart[id]&&String(id)===arg){dealModal(t.cart[id].id,id);return}
  if(action==='add'){
   const cart=copy(t.cart);
   if(edit<0)cart.push(practiceLine(id,c));
   else if(cart[edit]?.id===id)cart[edit]=practiceLine(id,c);
   else return;
   const next={...t,cart};if(!validPractice(next))return;
   const origin=edit<0?addOrigin():null;
   priorPracticeCart=null;enterGuide(next,false);
   if(edit<0){
    cartAdded(practiceModel(next).cart,origin);
    pressMark(app.querySelector('[data-do="learn:deal:'+id+'"] .stock-count'));
   }
   else blip(2);
   return
  }
  if(action==='review'&&t.cart.length){go('cart');return}
  if(stage!=='cart')return;
  if(action==='shop'){go('shop');return}
  if(action==='try'&&w<4){
   const {s}=practiceModel(t);if(practiceFits(s,s.cart))return;
   const fix=practiceFix(s);
   if(fix?.cart){priorPracticeCart=copy(t.cart);blip(3);enterGuide({...t,cart:fix.cart},false)}
   return;
  }
  if(action==='undo'&&priorPracticeCart){
   const cart=priorPracticeCart;priorPracticeCart=null;enterGuide({...t,cart},false);return
  }
  if(action==='undo-last'||action==='remove'){
   if(!inGuide)return;
   const index=action==='undo-last'?String(t.cart.length-1):arg;
   const cart=withoutLine(practiceModel(t).s,index);
   if(!cart)return;
   priorPracticeCart=null;
   enterGuide({...t,cart,stage:cart.length?'cart':'shop'},!cart.length);
   focusAfterRemoval(app,index,cart.length);return;
  }
  priorPracticeCart=null;
  if(action==='pay'&&t.cart.length){
   if(w<4&&!practiceFits(practiceModel(t).s,t.cart))return;
   guide={...t,stage:'receipt'};storeGuide();
   playCheckout(practiceModel(guide).cart,()=>paintLesson(true));return
  }
 }
 if(stage==='receipt'){
  if(action==='offers'&&w<4)go('upgrade');
  if(action==='results'&&w===4){blip(6,.2);go('done')}
 }else if(stage==='upgrade'){
  if(action==='receipt')go('receipt');
  if(action==='revise')go('cart');
  if(action==='save')step('save');
  if(action==='buy')confirmOffer(id);
  if(action==='next'){const o=practiceOffers(practiceModel(t).balance)[id];if(o)step(o.target||o.t)}
 }
}
if(inGuide){storeGuide();paintLesson()}else{save();render()}
