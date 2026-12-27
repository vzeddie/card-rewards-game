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
  return {before,total,rate,factor:factor||1,
   label:i===0?label.split(' · ')[0]+' · '+rate+' pts/cr':factor?label:
   (k.includes('three categories')?'3 categories':k.includes('week ·')?'Weekly promo':label.split(' · ')[0])+' +'+pts(value)};
 });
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
 const rows=cart.rows;
 const play=checkoutPlaying={finish,rows,index:0,credit:0,frame:0,speed:Math.max(.53,Math.min(1,5/rows.length))};
 settlement.innerHTML='<div class="till">'+
  '<div class="checkout-head spread"><div class="grow"><small id="paying"></small><strong id="inFlight"></strong></div>'+btn('skip-show','Skip','skip-show')+'</div>'+
  '<div class="ribbon-stack" aria-hidden="true">'+rows.map((r,i)=>'<div class="paystrip row">'+thumb(r.id)+'<div class="grow">'+small(merchName(r.shop))+'<b>'+dealName(r)+'</b></div><strong class="unit credits">'+cr(-r.cr)+'</strong></div>').join('')+'</div>'+
  '<div class="paystage" aria-hidden="true"><div class="rays"></div><div id="bursts" aria-hidden="true"></div><div id="swipeCard"></div>'+
   '<div id="hitBadge"></div><div class="hitNumber"><b id="hitValue"></b><span>pts</span></div><div id="hitReason"></div></div>'+
  '<div class="checkout-foot spread"><b>Cart reward</b><b id="tally" class="unit points"></b></div></div>';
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
function runSwipe(play){
 if(checkoutPlaying!==play)return;
 const r=play.rows[play.index],steps=checkoutSteps(r),speed=play.speed;
 const strip=settlement.querySelector('.paystrip'),deck=$('swipeCard'),badge=$('hitBadge'),number=$('hitValue'),total=$('tally'),reason=$('hitReason');
 $('paying').innerHTML='Paying '+(play.index+1)+' of '+play.rows.length+' · '+paidCard(r.card);
 $('inFlight').textContent=r.kind;
 $('bursts').replaceChildren();settlement.style.setProperty('--pace',speed);
 deck.innerHTML=plastic(r.card);
 deck.classList.remove('surge');number.classList.remove('glitch','surge');badge.classList.remove('glitch','surge');
 number.textContent='0';number.dataset.echo='0';
 total.textContent=pts(play.credit);reason.textContent=merchName(r.shop);badge.textContent='';
 strip.classList.add('cut');burst('cash',10,speed);
 const timeline=[];let duration=325,last=-1,count=3;
 for(const step of steps){
  timeline.push(duration);
  duration+=step.factor>1?505:370;
 }
 let start=null;
 function frame(now){
  if(checkoutPlaying!==play)return;
  start??=now;
  const t=(now-start)/speed;
  while(last+1<steps.length&&t>=timeline[last+1]){
   const hit=steps[++last],multi=hit.factor>1;
   reason.textContent=hit.label;badge.textContent=multi?'×'+hit.factor:hit.rate?hit.rate+' pts/cr':'+';
   badge.classList.toggle('baserate',!!hit.rate);
   badge.dataset.echo=badge.textContent;
   count=Math.min(52,multi?Math.round(count*hit.factor):count+2);
   burst('sparks',count,speed);
   for(const el of [deck,number,badge])el.classList.remove('surge','glitch');
   void deck.offsetWidth;
   deck.classList.add('surge');
   number.classList.add(multi?'glitch':'surge');badge.classList.add(multi?'glitch':'surge');
   blip(Math.min(10,2+last*2+play.index%3+(multi?1:0)),.105);
  }
  if(last>=0){
   const hit=steps[last],k=Math.min(1,(t-timeline[last])/235);
   const value=Math.round(hit.before+(hit.total-hit.before)*(1-(1-k)**3));
   number.textContent='+'+money(value);number.dataset.echo=number.textContent;
   total.textContent=pts(play.credit+value);
  }
  if(t>=duration+330){
   play.credit+=r.pts;strip.remove();
   if(++play.index>=play.rows.length){endCheckout();return}
   runSwipe(play);return;
  }
  play.frame=requestAnimationFrame(frame);
 }
 play.frame=requestAnimationFrame(frame);
}
