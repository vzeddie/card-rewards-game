// Playback consumes an already committed receipt. Skipping cannot pay twice.
const settlement=$('settlement');
let checkoutPlaying=null;
// A boosted rate is stored as one line plus any remaining spend at 2 PT/CR.
// Re-express that subtotal as base on all spend and only the earned uplift.
// Never re-run conditions against the already advanced wallet or cap counters.
function checkoutSteps(r){
 const spend=r.face||-r.cr,baseRate=2;
 const remainder=r.details[1]?.[0].startsWith('Remaining credits');
 const subtotal=r.details[0][1]+(remainder?r.details[1][1]:0);
 const base=spend*baseRate,extra=subtotal-base;
 const steps=[{kind:'base',before:0,total:base,factor:1,rate:spend?baseRate:0,label:spend?'Base · '+cr(spend):'BOGO · Free'}];
 if(extra>0){
  const eligible=spend-(remainder?r.details[1][1]/baseRate:0);
  const reason=r.card==='Signature'?'Partner':r.card;
  steps.push({kind:'card',before:base,total:subtotal,factor:1,rate:extra/eligible,label:reason+' · '+cr(eligible)});
 }
 let total=subtotal;
 for(const [k,value] of r.details.slice(remainder?2:1)){
  const factor=typeof value==='string'?Number(value.slice(1)):1;
  const before=total;
  total=factor>1?Math.round(total*factor):total+value;
  const kind=k.includes(' loyalty')?'loyalty':k==='Gold voucher'?'voucher':
   k.includes('Crown sequence')?'crown':k.includes('three categories')?'trio':k.includes('week ·')?'promo':k.includes('exclusive')?'offer':'bonus';
  const promo=k.match(/week · \+(\d+) on ([0-9,]+)/);
  const rate=promo?Number(promo[1]):k.includes('/cr')?value/spend:0;
  const label=rewardLabel(r,k,value);
  const reason=r.second&&k.startsWith(r.second+' · ')?'Double Dip · '+r.second:kind==='trio'?'Trio · 3 categories':kind==='offer'?k.split(' exclusive')[0]+' offer':
   promo?cats[merchants[r.shop].cat]+' week · '+promo[2]+' cr':factor>1?label:label.split(' · ')[0];
  steps.push({before,total,rate,factor,kind,label:reason});
 }
 return steps;
}
// Each beat has its own reading time. Long carts may speed up ordinary
// purchases, but a multiplier always gets its own reveal and hold.
const fillHold=580,rewardHold=620,ripDuration=520;
function paymentBeats(r,length,crossing=false,finalWeek=false,lastItem=false){
 const steps=checkoutSteps(r),stack=steps.some(t=>t.factor>1),big=stack||r.pts>=10000;
 const pace=(big?1:Math.max(.65,Math.min(1,4/length)))*(finalWeek?1.2:1);
 // The reader and score share a clock so long carts can speed up together.
 let duration=(big?680:560)*pace,combo=0;
 for(const step of steps){
  step.at=duration;
  step.strike=duration;
  if(step.factor>1){
   // Count actual multipliers, independent of the payout and flat bonuses.
   step.combo=++combo;
   step.ms=Math.max(410,Math.round(875*.69**(combo-1)));
   if(finalWeek)step.ms=Math.round(step.ms*1.2);
   step.strike+=Math.round(step.ms*.30);
   step.shake=Math.min(18,6+4*combo);
  }else{
   step.ms=steps.length===1?350*pace:Math.max(460,(big?690:rewardHold)*pace);
  }
  duration+=step.ms;
 }
 // Let the final amount settle after a rapid chain.
 if(combo>1)duration+=235;
 // Keep the completed score readable even when long carts speed up.
 duration+=finalWeek&&lastItem?2250:1200;
 // A fill gets its own short pause. Ordinary progress shares the deposit.
 const progress=r.stamps&&(!r.stamps.spent||r.cashback||r.vip)&&r.note?
  {at:duration,filled:!!(r.cashback||r.vip||r.note.includes('next purchase'))}:null;
 if(progress?.filled)duration+=fillHold;
 // Print the settled amount before tearing. A funded trip gets its stamp first.
 const bankAt=duration,bankEnd=bankAt+(big?535:260*pace);
 const ripAt=bankEnd+(crossing?1540:220)+(finalWeek&&lastItem?600:0);
 return {steps,big,pace,progress,bankAt,bankEnd,ripAt,end:ripAt+ripDuration};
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
 return '<div class="travel-ticket">'+scenery.panel(dest,'travel-window')+'<div class="ticket-print"><small>'+
 (booked?'Boarding pass':'Trip fund')+'</small><strong>'+dest.name+'</strong>'+
 '<span class="unit points">'+pts(dest.goal)+'</span></div><i class="ink-stamp">'+(booked?'Booked':'Funded')+'</i></div>';
}
// The score timeline and the browser's animations share the same hold speed.
// Changing the rate of a running animation preserves its current position.
const fastCheckout=3;
function syncCheckoutMotion(speed){
 for(const animation of settlement.getAnimations?.({subtree:true})||[]){
  if(animation.playbackRate!==speed)animation.playbackRate=speed;
 }
}
function holdCheckout(source){
 const play=checkoutPlaying;
 if(!play||play.hold!==null)return;
 play.hold=source;play.speed=fastCheckout;
 const hint=$('speedHint');
 hint.textContent=fastCheckout+'× speed';
 hint.setAttribute('aria-pressed','true');
 syncCheckoutMotion(play.speed);
}
function releaseCheckout(source){
 const play=checkoutPlaying;
 if(!play||play.hold===null||source!==play.hold)return;
 play.hold=null;play.speed=1;
 const hint=$('speedHint');
 hint.textContent='Hold for '+fastCheckout+'×';
 hint.setAttribute('aria-pressed','false');
 syncCheckoutMotion(play.speed);
}
if(settlement){
 settlement.onpointerdown=e=>{
  if(!checkoutPlaying||e.button!==0||!e.isPrimary||e.target.closest('.skip-show'))return;
  settlement.setPointerCapture(e.pointerId);
  holdCheckout(e.pointerId);
 };
 settlement.onpointerup=settlement.onpointercancel=settlement.onlostpointercapture=e=>releaseCheckout(e.pointerId);
 settlement.oncontextmenu=e=>{if(checkoutPlaying)e.preventDefault()};
 settlement.onkeydown=e=>{
  if(e.target.id!=='speedHint'||![' ','Enter'].includes(e.key))return;
  e.preventDefault();
  if(!e.repeat)holdCheckout('key');
 };
 settlement.onkeyup=e=>{if(e.key===' '||e.key==='Enter')releaseCheckout('key')};
 settlement.onfocusout=e=>{if(e.target.id==='speedHint')releaseCheckout('key')};
 const stop=()=>releaseCheckout(checkoutPlaying?.hold);
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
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
 const play=checkoutPlaying={finish,rows,index:0,credit:0,frame:0,trip,hold:null,speed:1,finalWeek:!inGuide&&cart.next.week===WEEKS};
 settlement.classList.toggle('island',inGuide||cart.next.trip==='resort');
 settlement.innerHTML='<div class="till">'+
  '<div class="checkout-head spread"><div class="grow" id="paying" role="status"></div>'+
  '<button type="button" id="speedHint" aria-pressed="false" title="Press and hold anywhere during checkout to speed up">Hold for '+fastCheckout+'×</button>'+
  btn('skip-show','Skip','skip-show')+'</div>'+
  '<div class="ribbon-stack" aria-hidden="true"><div id="chainRoll"></div>'+
  rows.map(r=>'<div class="paystrip row">'+thumb(r.id)+
   '<div class="grow">'+small(merchName(r.shop))+'<b>'+dealName(r)+'</b></div>'+
   '<div class="slip-amounts"><strong class="unit credits">'+cr(-r.cr)+'</strong><b class="slip-points"></b></div></div>').join('')+'</div>'+
  '<div class="paystage" id="paystage" aria-hidden="true"><div class="rays"></div><div id="bursts"></div><div id="swipeCard"></div>'+
   '<div id="rewardArt"></div><div id="hitBadge"></div><div class="hitNumber"><b id="hitValue"></b><span>PT</span></div><div id="hitReason"></div>'+
   '<div id="printPass" hidden>'+ticketArt(trip)+'</div></div>'+
  '<div id="trail" aria-hidden="true"></div><div class="checkout-foot">'+row('Cart reward','<b id="tally" class="unit points"></b>')+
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
 if(hit.kind==='base'&&r.applied?.includes('bogo'))return '<div class="gold-rip">'+perkArt('bogo')+' Free copy</div>';
 if(hit.kind==='loyalty'){
  const pass=merchantSign(r.shop)+(r.stamps?.weeks?flightWeeks(r.stamps.weeks):punches(r.shop,loyaltyRule(r.shop,activePool()).goal));
  return [0,1].map(()=>'<div class="stamp-split">'+pass+'</div>').join('');
 }
 if(hit.factor===1){
  const isBase=hit.kind==='base';
  const icon=hit.kind==='promo'?ic('tag'):hit.kind==='offer'||hit.kind==='card'||hit.kind==='trio'?ic(cardMarks[r.card]):star;
  return '<div class="payout-slip '+(isBase?'base-slip':'extra-slip')+'">'+icon+
   (isBase?'Base':'Bonus')+' <b>+'+money(hit.total-hit.before)+' PT</b></div>';
 }
 if(hit.kind==='voucher')return '<div class="gold-rip">'+perkArt('voucher')+' Gold voucher</div>';
 if(hit.label==='Shopping Spree')return '<div class="gold-rip">'+perkArt('spree')+' Shopping Spree</div>';
 if(hit.kind==='crown')return '<div class="gold-rip">'+ic('crown')+' Crown</div>';
 return '';
}
// Move the checkout surface inside the fixed dialog. The recoil dies out
// before the next beat, even when several multipliers land in succession.
function kick(strength,combo=0){
 const direction=combo%2?-1:1;
 const offsets=[[0,0],[-.45,1],[.65,-.62],[-.38,.28],[.16,-.12],[0,0]];
 settlement.querySelector('.till').animate(offsets.map(([x,y])=>({
  transform:'translate('+x*direction*strength+'px,'+y*strength+'px) rotate('+x*direction*combo*.7+'deg)'
 })),{duration:combo?Math.max(155,260-30*combo):135+strength*10,easing:'linear'});
}
function windUp(r,hit){
 const stage=$('paystage');
 stage.classList.remove('impact');
 stage.style.setProperty('--beat',hit.ms+'ms');
 stage.classList.add('charging');
 stage.dataset.beat=hit.kind;
 $('hitBadge').textContent='';
 $('rewardArt').innerHTML=rewardArt(r,hit);
 $('hitReason').textContent=hit.label;
}
// Send points to the actual end of the meter, including on short screens.
function sendPoints(fraction,big,ms){
 const trail=$('trail'),track=$('tripFill').parentElement.getBoundingClientRect();
 const origin=$('hitValue').getBoundingClientRect();
 const x=origin.left+origin.width/2,y=origin.top+origin.height/2;
 const dx=track.left+track.width*fraction-x,dy=track.top+track.height/2-y;
 const bounds=trail.parentElement.getBoundingClientRect();
 trail.style.left=x-bounds.left+'px';
 trail.style.top=y-bounds.top+'px';
 const count=big?9:4;
 trail.replaceChildren();
 for(let i=0;i<count;i++){
  const star=document.createElement('i');
  star.textContent='✦';
  trail.append(star);
  const spread=(i%2?1:-1)*(25+i*6);
  star.animate([
   {transform:'translate(0,0) scale(.4)',opacity:0},
   {transform:'translate('+spread+'px,-20px) scale(1.1)',opacity:1,offset:.32},
   {transform:'translate('+dx+'px,'+dy+'px) scale(.55)',opacity:1}
  ],{duration:ms*.64,delay:ms*.31*i/count,easing:'ease-in',fill:'backwards'});
 }
}
// The mechanical stop and the register bell share a single audio clock.
function paymentSound(combo=0){
 if(muted||!audioCtx)return;
 const now=audioCtx.currentTime;
 function strike(delay,from,to,volume,duration){
  const tone=audioCtx.createOscillator(),gain=audioCtx.createGain();
  const start=now+delay;
  tone.frequency.setValueAtTime(from,start);
  tone.frequency.exponentialRampToValueAtTime(to,start+duration);
  gain.gain.setValueAtTime(0,start);
  gain.gain.linearRampToValueAtTime(volume,start+.003);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  tone.connect(gain);gain.connect(audioCtx.destination);
  tone.start(start);tone.stop(start+duration);
 }
 if(combo){
  const pitch=730+combo*270;
  strike(0,220,50,.12+combo*.035,.16);
  strike(0,pitch,pitch*1.06,.07,.23);
  strike(.016,pitch*2.1,pitch*2,.032,.15);
  return;
 }
 strike(0,195,45,.17,.14);
 strike(0,2450,540,.06,.042);
 strike(.052,1370,1360,.065,.38);
 strike(.052,3450,3440,.026,.19);
 strike(.085,2030,2020,.034,.31);
}
function playBeat(r,hit,level,pace){
 const deck=$('swipeCard'),badge=$('hitBadge'),stage=$('paystage'),multi=hit.factor>1;
 const number=$('hitValue');
 $('hitReason').textContent=hit.label;
 if(!multi){
  stage.style.setProperty('--beat',Math.max(hit.ms,460)+'ms');
  $('rewardArt').innerHTML=rewardArt(r,hit);
 }
 stage.classList.remove('charging');
 badge.textContent=multi?'×'+hit.factor:hit.rate?(hit.kind==='base'?'':'+')+hit.rate+' PT/CR':'';
 badge.classList.toggle('baserate',!!hit.rate);
 badge.dataset.echo=badge.textContent;
 stage.dataset.beat=hit.kind;
 stage.style.setProperty('--power',Math.min(1,level/5));
 for(const el of [deck,number,badge,stage])el.classList.remove('surge','glitch','impact');
 void deck.offsetWidth;
 if(hit.kind!=='base')deck.classList.add('surge');
 number.classList.add('surge');badge.classList.add(multi?'glitch':'surge');
 if(hit.kind==='base'){
  kick((r.pts>=10000?8:6)*pace);
  paymentSound();
 }else if(multi){
  stage.classList.add('impact');
  kick(hit.shake,hit.combo);
  paymentSound(hit.combo);
 }else if(hit.kind==='trio'||hit.kind==='card'||hit.total-hit.before>=10000)kick(3);
 if(multi)burst('sparks',10+hit.combo*6,Math.max(.62,hit.ms/875));
 else burst('sparks',Math.min(24,Math.ceil(level*2.5)),pace);
 if(!multi&&hit.kind!=='base')blip(Math.min(10,Math.round(level*1.4)),.09);
}
// Short, uneven bursts of filtered noise follow the perforations.
function paperRip(){
 if(muted||!audioCtx)return;
 const ctx=audioCtx,rate=ctx.sampleRate;
 const buffer=ctx.createBuffer(1,Math.floor(rate*.21),rate),samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++){
  const t=i/samples.length,grain=(13*t+6*t*t)%1;
  samples[i]=(Math.random()*2-1)*Math.sin(Math.PI*t)**.6*(.2+.8*(1-grain)**3);
 }
 const paper=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 paper.buffer=buffer;filter.type='bandpass';filter.frequency.value=3200;filter.Q.value=.62;
 gain.gain.value=.16;
 paper.connect(filter);filter.connect(gain);gain.connect(ctx.destination);paper.start();
}
function runSwipe(play){
 if(checkoutPlaying!==play)return;
 const {index,rows,trip}=play,r=rows[index],crossing=index===trip.crossing;
 const timing=paymentBeats(r,rows.length,crossing,play.finalWeek,index===rows.length-1);
 const {steps,pace,bankAt,bankEnd,ripAt,end,big}=timing;
 const strip=settlement.querySelector('.paystrip'),stage=$('paystage'),number=$('hitValue'),total=$('tally');
 const fill=$('tripFill'),balance=$('tripNow'),starts=trip.start+play.credit;
 const chain=$('chainRoll');
 chain.replaceChildren();
 $('paying').innerHTML='Paying '+(index+1)+' of '+rows.length+' · '+paidCard(r.card)+(r.second?' + '+r.second:'')+'<span class="sr-edit"> · '+r.kind+'</span>';
 $('bursts').replaceChildren();settlement.querySelector('.till').style.setProperty('--pace',pace);
 $('trail').replaceChildren();
 const swipe=$('swipeCard');
 swipe.style.setProperty('--swipe-time',steps[0].at+'ms');
 swipe.classList.remove('paid');
 swipe.innerHTML=plastic(r.card)+'<div class="card-reader"><i></i><b>›››</b></div>';
 stage.className='paystage'+(big?' high':'');
 stage.dataset.beat='start';stage.style.setProperty('--power',0);
 $('hitBadge').textContent='';
 $('rewardArt').innerHTML='<div class="payout-slip spend-slip" style="--beat:'+steps[0].at+'ms">'+coin+(r.cr?'−'+money(-r.cr)+' CR':'BOGO · 0 CR')+'</div>';
 number.textContent='';total.textContent=pts(play.credit);
 $('hitReason').textContent=merchName(r.shop);
 $('printPass').hidden=true;
 strip.parentElement.style.setProperty('--rip-time',ripDuration+'ms');
 burst('cash',big?13:6,pace);
 const bank=value=>{
  const amount=starts+value;
  balance.textContent=money(amount);
  fill.style.transform='scaleX('+Math.min(1,amount/trip.goal)+')';
 };
 bank(0);
 if(play.speed!==1)syncCheckoutMotion(play.speed);
 let previous=null,t=0,ripStart=null,prepared=-1,last=-1,power=1,banking=false,printed=false,stamped=false,punched=false;
 function frame(now){
  if(checkoutPlaying!==play)return;
  // Integrate deltas so letting go never rewinds a swipe or replays a reward.
  t+=(now-(previous??now))*play.speed;
  previous=now;
  while(last+1<steps.length&&t>=steps[last+1].at){
   const next=steps[last+1];
   if(next.factor>1&&prepared!==last+1){
    prepared=last+1;
    windUp(r,next);
   }
   if(t<next.strike)break;
   const hit=steps[++last];
   power=hit.factor>1?(power+1)*hit.factor:power+1;
   if(last===0)swipe.classList.add('paid');
   playBeat(r,hit,power,pace);
   if(index===rows.length-1){
    const token=document.createElement('b');
    token.textContent=hit.factor>1?'×'+hit.factor:(last?'+':'')+money(hit.total-hit.before);
    if(hit.factor>1)token.className='power-token';
    else if(!last)token.className='base-token';
    chain.append(token);
   }
  }
  if(last>=0){
   const hit=steps[last],k=hit.factor>1||hit.kind==='base'?1:Math.min(1,(t-hit.at)/(.54*hit.ms));
   const value=Math.round(hit.before+(hit.total-hit.before)*(1-(1-k)**3));
   number.textContent='+'+money(value);
   total.textContent=pts(play.credit+value);
  }
  if(!punched&&timing.progress&&t>=timing.progress.at){
   punched=true;
   const {filled}=timing.progress;
   $('hitBadge').textContent='';
   const meter=r.stamps.weeks?flightWeeks(r.stamps.weeks):punches(r.shop,r.stamps.count);
   $('rewardArt').innerHTML=r.cashback?'<div class="payout-slip spend-slip">'+coin+'+'+money(r.cashback)+' CR</div>':
    '<div class="punch-beat">'+merchantSign(r.shop)+meter+'</div>';
   $('hitReason').textContent=r.cashback?r.shop+' cashback':r.vip?'VIP · +2 PT/CR on future stays':r.stamps.weeks?r.note:filled?'Next purchase ×'+loyaltyFactor(r.shop):money(r.stamps.count)+' / '+merchantGoal(r.shop);
   if(filled){kick(2);blip(6,.12)}
  }
  if(t>=bankAt){
   if(!banking){
    banking=true;
    strip.querySelector('.slip-points').textContent='+'+pts(r.pts);
    sendPoints(Math.min(1,(starts+r.pts)/trip.goal),big,bankEnd-bankAt);
    stage.classList.add('deposit');
    fill.parentElement.animate([
     {filter:'brightness(1)',scale:'1 1'},
     {filter:'brightness(1.65)',scale:'1 1.35'},
     {filter:'brightness(1)',scale:'1 1'}
    ],{delay:(bankEnd-bankAt)*.55,duration:(bankEnd-bankAt)*.45});
   }
   const progress=Math.min(1,(t-bankAt)/(bankEnd-bankAt)*1.16);
   bank(Math.round(r.pts*progress**2));
  }
  if(t>=bankEnd){
   if(crossing&&!printed){
    printed=true;
    $('printPass').hidden=false;
    $('destination').textContent='Trip covered!';
    stage.classList.add('funded');
   }
   if(crossing&&!stamped&&t>=bankEnd+545){
    stamped=true;
    kick(8);blip(8,.24);
   }
  }
  // Start the paper motion on an actual frame, even if a slow frame skipped a beat.
  if(t>=ripAt&&ripStart===null){
   ripStart=t;
   strip.classList.add('cut');
   paperRip();
  }
  if(ripStart!==null&&t-ripStart>=end-ripAt){
   play.credit+=r.pts;strip.remove();
   if(++play.index>=rows.length){endCheckout();return}
   runSwipe(play);return;
  }
  // Hits, the meter and the tear can start new animations while held.
  if(play.speed!==1)syncCheckoutMotion(play.speed);
  play.frame=requestAnimationFrame(frame);
 }
 play.frame=requestAnimationFrame(frame);
}
