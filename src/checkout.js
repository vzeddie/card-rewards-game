// Playback consumes an already committed receipt. Skipping cannot pay twice.
const settlement=$('settlement');
let checkoutPlaying=null;
function checkoutSteps(r){
 let total=0;
 return r.details.map(([k,value],i)=>{
  const factor=typeof value==='string'?Number(value.slice(1)):0;
  const rate=!i?Number(k.match(/([\d.]+)×/)?.[1]):0;
  const before=total;
  total=factor?Math.round(total*factor):total+value;
  const label=rewardLabel(r,k,value);
  const kind=i===0?'base':k.includes(' loyalty')?'loyalty':k==='Gold voucher'?'voucher':
   k.includes('Crown sequence')?'crown':k.startsWith('Resort week')?'guest':k.includes('three categories')?'trio':k.includes('week ·')?'promo':k.includes('exclusive')?'offer':'bonus';
  return {before,total,rate,factor:factor||1,kind,
   label:i===0?(r.details[1]?.[0].startsWith('Remaining credits')?label:label.split(' · ')[0]+' · '+rate+' pts/cr'):factor?label:
   kind==='guest'?'Resort guest bonus +'+pts(value):
   (k.includes('three categories')?'Trio bonus':kind==='promo'?cats[merchants[r.shop].cat]+' week':kind==='offer'?r.card+' offer':label.split(' · ')[0])+' +'+pts(value)};
 });
}
// Each beat has its own reading time. Long carts may speed up ordinary
// purchases, but a multiplier always gets its own reveal and hold.
const fillHold=580,trioHold=620;
function paymentBeats(r,length){
 const steps=checkoutSteps(r),stack=steps.some(t=>t.factor>1),big=stack||r.pts>=10000;
 const pace=big?1:Math.max(.65,Math.min(1,4/length));
 let duration=(big?310:195)*pace;
 for(const step of steps){
  step.at=duration;
  step.ms=step.factor>1?875:step.kind==='trio'?trioHold:(big?510:steps.length===1?350:390)*pace;
  duration+=step.ms;
 }
 // A fill gets its own short pause. Ordinary progress shares the deposit.
 const progress=r.stamps&&!r.stamps.spent&&r.note?
  {at:duration,filled:r.note.includes('next purchase')}:null;
 if(progress?.filled)duration+=fillHold;
 return {steps,big,pace,progress,bankAt:duration,end:duration+(big?535:260*pace)};
}
function checkoutTrip(cart,practice){
 const dest=practice?{name:'Island weekend',goal:weekendGoal}:tripOf(cart.next);
 const start=cart.next.points-cart.total;
 let balance=start;
 const crossing=cart.rows.findIndex(r=>{
  const before=balance;balance+=r.pts;
  return before<dest.goal&&balance>=dest.goal;
 });
 return {...dest,start,crossing};
}
function ticketArt(dest,booked=false){
 return '<div class="travel-ticket"><div class="travel-window"></div><div class="ticket-print"><small>'+
 (booked?'Boarding pass':'Trip fund')+'</small><strong>'+dest.name+'</strong>'+
 '<span class="unit points">'+pts(dest.goal)+'</span></div><i class="ink-stamp">'+(booked?'Booked':'Funded')+'</i></div>';
}
function endCheckout(){
 const play=checkoutPlaying;if(!play)return;
 checkoutPlaying=null;
 cancelAnimationFrame(play.frame);
 settlement.close();settlement.innerHTML='';
 play.finish();
}
function playCheckout(cart,finish){
 close();
 if(!settlement?.showModal||matchMedia('(prefers-reduced-motion: reduce)').matches){
  blip(4,.13);finish();return;
 }
 const rows=cart.rows,trip=checkoutTrip(cart,inGuide);
 const play=checkoutPlaying={finish,rows,index:0,credit:0,frame:0,trip};
 settlement.classList.toggle('island',inGuide||cart.next.trip==='resort');
 settlement.innerHTML='<div class="till">'+
  '<div class="checkout-head spread"><div class="grow"><small id="paying"></small><strong id="inFlight"></strong></div>'+btn('skip-show','Skip','skip-show')+'</div>'+
  '<div class="ribbon-stack" aria-hidden="true"><div id="chainRoll"></div>'+rows.map(r=>'<div class="paystrip row">'+thumb(r.id)+'<div class="grow">'+small(merchName(r.shop))+'<b>'+dealName(r)+'</b></div><strong class="unit credits">'+cr(-r.cr)+'</strong></div>').join('')+'</div>'+
  '<div class="paystage" id="paystage" aria-hidden="true"><div class="rays"></div><div id="bursts"></div><div id="swipeCard"></div>'+
   '<div id="rewardArt"></div><div id="hitBadge"></div><div class="hitNumber"><b id="hitValue"></b><span>PT</span></div><div id="hitReason"></div><div id="trail"></div>'+
   '<div id="printPass" hidden>'+ticketArt(trip)+'</div></div>'+
  '<div class="checkout-foot">'+row('Cart reward','<b id="tally" class="unit points"></b>')+
  '<div class="trip-live"><b id="destination">'+trip.name+'</b><span class="unit points"><b id="tripNow">'+money(trip.start)+'</b> / '+pts(trip.goal)+'</span></div>'+
  '<div class="trip-track"><div id="tripFill"></div></div></div></div>';
 settlement.oncancel=e=>{e.preventDefault();endCheckout()};
 settlement.showModal();settlement.scrollTop=0;blip(1,.09);
 runSwipe(play);
}
function burst(type,count,speed){
 const host=$('bursts'),w=host.clientWidth,h=host.clientHeight;
 const coin=type==='cash',glyphs=coin?['$','¥','€','£','₩','₹']:['✦','✭','+','◆','✦','+pt'];
 const fragment=document.createDocumentFragment();
 for(let i=0;i<count;i++){
  const node=document.createElement('i'),side=i%2?1:-1;
  node.textContent=glyphs[i%glyphs.length];node.className=type+(node.textContent==='+pt'?' glyph-pt':'');
  const edge=w*(.24+Math.random()*.18)*side;
  const x=side*w*(.03+Math.random()*.22);
  node.style.cssText='--edge:'+edge+'px;--seed:'+x+'px;--rise:'+(h*(.38+Math.random()*.24))+'px;--spin:'+side*(12+Math.random()*42)+'deg;font-size:'+(14+Math.random()*16)+'px;animation-duration:'+speed*(coin?465:560+180*Math.random())+'ms;animation-delay:'+speed*Math.random()*120+'ms';
  fragment.append(node);
 }
 host.append(fragment);
}
function rewardArt(r,hit){
 if(hit.kind==='loyalty'){
  const pass=merchantSign(r.shop)+punches(r.shop,merchants[r.shop].goal);
  return [0,1].map(()=>'<div class="stamp-split">'+pass+'</div>').join('');
 }
 if(hit.kind==='trio')return offerSeal('Trio','3/3 categories');
 if(hit.kind==='voucher')return '<div class="gold-rip">'+ic('gift')+' Gold voucher</div>';
 if(hit.kind==='promo')return '<div class="promo-swipe">'+ic('tag')+cats[merchants[r.shop].cat]+' week</div>';
 if(hit.kind==='offer')return offerSeal(r.card,'Weekly offer');
 if(hit.kind==='crown')return '<div class="gold-rip">'+ic('crown')+' Crown</div>';
 return '';
}
function playBeat(r,hit,level,pace){
 const deck=$('swipeCard'),badge=$('hitBadge'),stage=$('paystage'),multi=hit.factor>1;
 const number=$('hitValue');
 $('hitReason').textContent=hit.label;
 $('rewardArt').innerHTML=rewardArt(r,hit);
 badge.textContent=multi?'×'+hit.factor:hit.rate?hit.rate+' PT/CR':'+';
 badge.classList.toggle('baserate',!!hit.rate);
 badge.dataset.echo=badge.textContent;
 stage.dataset.beat=hit.kind;
 stage.style.setProperty('--power',Math.min(1,level/5));
 for(const el of [deck,number,badge,stage])el.classList.remove('surge','glitch','impact');
 void deck.offsetWidth;
 if(hit.kind!=='base')deck.classList.add('surge');
 number.classList.add('surge');badge.classList.add(multi?'glitch':'surge');
 if(multi)stage.classList.add('impact');
 burst('sparks',Math.min(48,Math.ceil(level*(multi?6:2.5))),pace);
 blip(Math.min(10,Math.round(level*1.4)),multi?.19:.09);
}
function runSwipe(play){
 if(checkoutPlaying!==play)return;
 const {index,rows,trip}=play,r=rows[index],timing=paymentBeats(r,rows.length);
 const {steps,pace,bankAt,end,big}=timing;
 const strip=settlement.querySelector('.paystrip'),stage=$('paystage'),number=$('hitValue'),total=$('tally');
 const fill=$('tripFill'),balance=$('tripNow'),starts=trip.start+play.credit;
 const chain=$('chainRoll');
 chain.replaceChildren();
 const crossing=index===trip.crossing;
 $('paying').innerHTML='Paying '+(index+1)+' of '+rows.length+' · '+paidCard(r.card);
 $('inFlight').textContent=r.kind;
 $('bursts').replaceChildren();settlement.style.setProperty('--pace',pace);
 $('swipeCard').innerHTML=plastic(r.card);
 stage.className='paystage'+(big?' high':'');
 stage.dataset.beat='start';stage.style.setProperty('--power',0);
 $('hitBadge').textContent='';$('rewardArt').replaceChildren();
 number.textContent='0';total.textContent=pts(play.credit);
 $('hitReason').textContent=merchName(r.shop);
 $('printPass').hidden=true;
 strip.classList.add('cut');burst('cash',big?13:6,pace);
 const bank=value=>{
  const amount=starts+value;
  balance.textContent=money(amount);
  fill.style.transform='scaleX('+Math.min(1,amount/trip.goal)+')';
 };
 bank(0);
 let start=null,last=-1,power=1,banking=false,printed=false,punched=false;
 function frame(now){
  if(checkoutPlaying!==play)return;
  start??=now;
  const t=now-start;
  while(last+1<steps.length&&t>=steps[last+1].at){
   const hit=steps[++last];
   power=hit.factor>1?(power+1)*hit.factor:power+1;
   playBeat(r,hit,power,pace);
   if(index===rows.length-1){
    const token=document.createElement('b');
    token.textContent=hit.factor>1?'×'+hit.factor:(last?'+':'')+money(hit.total-hit.before);
    if(hit.factor>1)token.className='power-token';
    chain.append(token);
   }
  }
  if(last>=0){
   const hit=steps[last],k=Math.min(1,(t-hit.at)/(.54*hit.ms));
   const value=Math.round(hit.before+(hit.total-hit.before)*(1-(1-k)**3));
   number.textContent='+'+money(value);
   total.textContent=pts(play.credit+value);
  }
  if(!punched&&timing.progress&&t>=timing.progress.at){
   punched=true;
   const {filled}=timing.progress;
   $('hitBadge').textContent='';
   $('rewardArt').innerHTML='<div class="punch-beat">'+merchantSign(r.shop)+punches(r.shop,r.stamps.count)+'</div>';
   $('hitReason').textContent=filled?'Reward ready · next visit ×2':money(r.stamps.count)+' / '+merchantGoal(r.shop);
   if(filled)blip(6,.12);
  }
  if(t>=bankAt){
   if(!banking){
    banking=true;stage.classList.add('deposit');
    $('trail').innerHTML=Array.from({length:big?9:3},(_,j)=>'<i style="--dx:'+((j%3-1)*58)+'px;--j:'+j+'">✦</i>').join('');
   }
   bank(Math.round(r.pts*Math.min(1,(t-bankAt)/(end-bankAt)*1.16)));
  }
  if(t>=end){
   if(crossing&&!printed){
    printed=true;
    $('printPass').hidden=false;
    $('destination').textContent='Trip covered!';
    stage.classList.add('funded');
    blip(8,.24);
   }
   if(!crossing||t>=end+1540){
    play.credit+=r.pts;strip.remove();
    if(++play.index>=rows.length){endCheckout();return}
    runSwipe(play);return;
   }
  }
  play.frame=requestAnimationFrame(frame);
 }
 play.frame=requestAnimationFrame(frame);
}
