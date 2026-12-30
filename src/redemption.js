// The ticket transfers the final score visually. Committed points remain the
// source of truth for the ledger, booking, records and the next destination.
function redemptionAmount(score,progress){
 const t=Math.max(0,Math.min(1,progress));
 return score-Math.ceil(score*(1-t)**3);
}
const redemption=(()=>{
 const screen=$('redemption');
 let phase='',frame=0,timer=0;
 const active=()=>!!phase;
 const controls=html=>{
  $('redeemActions').innerHTML=html;
  $('redeemActions').querySelector('button')?.focus({preventScroll:true});
 };
 function open(){
  if(inGuide||s.phase!=='shop'||s.week!==WEEKS||s.cart.length||active())return;
  close();
  const trip=tripOf(s),bonus=weekReward(s),score=s.points+bonus.pts;
  phase='ready';
  screen.className=s.trip==='resort'?'island':'';
  screen.dataset.stage=phase;
  screen.innerHTML='<div class="redeem-banner">'+scenery.panel(s,'scene')+
   '<div class="redeem-caption"><span>Week 4 · Final week</span><h2 id="redeemTrip">'+trip.name+'</h2></div>'+
   '<div class="redeem-stamp" aria-hidden="true">Booked</div></div>'+
   '<div class="redeem-sheet">'+
   '<div class="redeem-score"><div id="redeemLabel">Final score</div><strong>'+star+'<span id="pointsLeft">'+money(score)+'</span> PT</strong></div>'+
   '<div id="redeemExtras">'+[bonus.pts?'Opportunity +'+pts(bonus.pts):'',bonus.cr?'Capitalism +'+cr(bonus.cr):''].filter(Boolean).join(' · ')+'</div>'+
   '<div class="redeem-route"><span id="pointsRoute"></span><span id="routePlane" aria-hidden="true">'+
   '<svg viewBox="0 0 36 32"><path d="M2 5h4l6 7 5-1L11 1h5l11 10c10 0 10 9 0 9L16 31h-5l6-11-5-1-6 7H2l3-11Z" fill="#ffdf70" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></span></div>'+
   '<div class="redeem-totals"><span>Trip fund</span><span><b id="pointsIn">0</b> / '+pts(trip.goal)+'</span></div>'+
   '<div id="redeemStatus" role="status">Redeeming ends this month.</div>'+
   '<div id="redeemActions">'+btn('redeem','Redeem','yellow big fit')+btn('back-to-market','Keep shopping','link')+'</div></div>';
  screen.oncancel=e=>{e.preventDefault();handle('escape')};
  screen.showModal();screen.scrollTop=0;
 }
 function paint(amount){
  $('pointsLeft').textContent=money(s.points-amount);
  $('pointsIn').textContent=money(amount);
  screen.style.setProperty('--funded',Math.min(100,amount/tripOf(s).goal*100)+'%');
 }
 function finishCount(){
  cancelAnimationFrame(frame);
  paint(s.points);
  const won=booked(s),diff=Math.abs(s.points-tripOf(s).goal);
  phase=won?'won':'lost';screen.dataset.stage=phase;
  $('redeemLabel').textContent='Month complete';
  screen.querySelector('.redeem-score strong').textContent=won?'Trip funded!':'Goal missed';
  $('redeemStatus').textContent=diff?money(diff)+(diff===1?' point':' points')+(won?' over goal!':' short.'):'Right on the mark!';
  controls(won?btn('celebrate','Vacation Time!','yellow big fit'):
   btn('next-month','Try Again Next Month?','yellow big fit')+btn('results','View results','link'));
  blip(won?7:1,.21);
 }
 function redeem(){
  // Settle weekly perks and save exactly once, before the first animation frame.
  phase='counting';screen.dataset.stage=phase;
  settleWeek();save();
  $('redeemLabel').textContent='Points left';
  $('redeemStatus').textContent='Redeeming…';
  controls(btn('skip-count','Skip','link'));
  if(!s.points||!canAnimate()){finishCount();return}
  let start,lastTick=-1;
  function tick(now){
   if(phase!=='counting')return;
   start??=now;
   const progress=Math.min(1,Math.max(0,(now-start-420)/2900));
   const amount=redemptionAmount(s.points,progress);
   paint(amount);
   const step=Math.floor(16*amount/s.points);
   if(step!==lastTick){lastTick=step;blip(step/3,.075)}
   if(progress===1){
    timer=setTimeout(finishCount,420);
   }else frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 function leave(restart=false){
  cancelAnimationFrame(frame);clearTimeout(timer);
  phase='';screen.close();screen.innerHTML='';screen.style.removeProperty('--funded');
  if(s.phase!=='done')return;
  if(restart){
   // Replace the run, never the collection, records or previous result.
   const route=s.campaign?'passport':s.trip;
   newRewards=[];
   s={...newRun(freshSeed()),needsWallet:true,startRoute:route};
   goto('shop');
  }else goto('done');
 }
 function celebrate(){
  if(!canAnimate()){leave();return}
  phase='departing';screen.dataset.stage=phase;
  controls(btn('results','Skip','link'));
  $('redeemStatus').textContent='Bon voyage!';
  const confetti=document.createElement('div');
  confetti.className='confetti-clip';confetti.setAttribute('aria-hidden','true');
  screen.append(confetti);
  for(let i=0;i<24;i++){
   const piece=document.createElement('i');
   piece.className='travel-confetti';
   piece.style.cssText='left:'+(i*41%100)+'%;animation-delay:'+(i%6*46)+'ms;background:'+['#ffdb53','#fe8cac','#76efcf','#a88bff','#fff'][i%5];
   confetti.append(piece);
  }
  blip(4,.15);blip(8,.25,.18);
  timer=setTimeout(()=>leave(),1860);
 }
 function handle(action){
  if(phase==='ready'){
   if(action==='redeem')redeem();
   else if(action==='back-to-market'||action==='escape')leave();
  }else if(phase==='counting'){
   if(action==='skip-count'||action==='escape'){clearTimeout(timer);finishCount()}
  }else if(action==='escape'||action==='results')leave();
  else if(phase==='won'&&action==='celebrate')celebrate();
  else if(phase==='lost'&&action==='next-month')leave(true);
 }
 return {open,active,handle};
})();
