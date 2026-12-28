// Tutorial prompts live in the practice save. Replaying a week reopens its lessons.
const spotlight=$('spotlight');
let tipState={off:false,seen:[]},tipTour=null;
function restoreTips(data){
 tipState={off:data?.off===true,seen:Array.isArray(data?.seen)?data.seen.filter(k=>typeof k==='string'):[]};
}
function rewindTips(w){tipState.seen=tipState.seen.filter(k=>Number(k[0])<w)}
const tipsLabel=()=>tipState.off?'Turn tips back on':'Turn tips off';
function toggleTips(){
 tipState.off=!tipState.off;
 if(!tipState.off)rewindTips(guide.past.length+1);
 storeGuide();close();
 if(!tipState.off)paintLesson();
}
function checkpoints(m){
 const {s}=m,w=s.week,duo=has(s,'Trio');
 if(guide.stage==='shop'&&!s.cart.length){
  if(w===1)return [
   ['.inspect-plastic','Can you spot a partner?','Signature earns 4 points per credit at stores with a heart and 2 elsewhere. Find the heart on one of the two 2,000 cr deals.']
  ];
  if(w===2)return duo?
   [['[data-do="learn:deal:3"]','One purchase, one card','Tap a card to see its effects on the meal. Each new category counts toward Trio’s bonus.']]:
   [['.purse','Stamps carry over','Tap Signature to see your Orchard stamps. A full row makes your next purchase there worth double, once this month.']];
  if(w===3)return [['#lesson-stamps','Collect two stamps','Fill both stamps to double your next Evergreen stay. The order you add items is the order you pay. Which stay would you add first?']];
  return [['#lesson-promo','Your last shopping week','Every card earns 2 extra points per credit on dining. Which meals get the first 2,000 cr of that bonus? Which one uses your stamps?']];
 }
 if(guide.stage==='cart'&&w===3&&s.cart.length>1)return [
  [loyaltyUse(m.cart.rows,'Evergreen')>=0?'[data-pass=Evergreen]':'.sortlist .line-progress, .sortlist .orderline','Follow the stamps','Which purchase fills the stamps? Which purchase spends the reward? Look for a link between two stays.']
 ];
 if(guide.stage==='upgrade'&&w===1)return [
  ['[data-do="learn:buy:0"]','Pay with trip points','Trio costs 4,000 points from your island fund. Buy it to unlock a second card next week, or keep your points.']
 ];
 if(guide.stage==='upgrade'&&w===3&&duo)return [
  ['[data-do="learn:buy:1"]','What does a boost buy?','Pay 3,000 points now to boost Trio. Next week Trio adds 1 PT per CR before multipliers.']
 ];
 return [];
}
function offerTips(m){
 if(tipState.off||tipTour||!spotlight?.showModal)return;
 const key=m.s.week+'-'+guide.stage;
 if(tipState.seen.includes(key))return;
 const steps=checkpoints(m);
 if(!steps.length)return;
 if(key==='1-shop'&&!tipState.seen.includes('0-welcome')){
  steps.unshift([null,'Welcome to Rewards Roguelike!',
   'Your <strong>credit cards</strong> are ready to earn you points! Pick what to buy and which card to use to get the most out of every credit.<br><br>Save up <b>'+money(weekendGoal)+' points</b> in four weeks to claim the grand prize — <b>an island weekend!</b>']);
 }
 tipTour={key,steps,step:0};
 drawTip();
}
function drawTip(){
 const {steps,step,key}=tipTour;
 const [selector,title,copy]=steps[step],last=step===steps.length-1;
 const welcome=selector===null;
 const target=welcome?null:app.querySelector(selector);
 if(!welcome&&!target){stepTip();return}
 tipTour.target=target;
 spotlight.innerHTML=(welcome?
 '<div class="tipcard col welcome"><div class="tripart" aria-hidden="true"></div>':
 '<div class="spot-ring" aria-hidden="true"></div><div class="tipcard col"><div class="guide-kicker">Week '+key[0]+' · Quick tip</div>')+
 '<h2 id="tipTitle">'+title+'</h2><p id="tipBody">'+copy+'</p><div class="row">'+
 btn('tip-skip','Skip tips','big')+btn('tip-next',welcome?'Let’s shop':last?'Got it':'Next','big yellow')+'</div>'+
 (key==='1-shop'?btn('learn:exit','Skip tutorial','link'):'')+'</div>';
 markCurrencies(spotlight);
 if(!spotlight.open)spotlight.showModal();
 spotlight.querySelector('[data-do="tip-next"]').focus({preventScroll:true});
 positionTip();
}
function positionTip(){
 if(!tipTour?.target||!spotlight.open)return;
 const {target}=tipTour,box=spotlight.querySelector('.tipcard'),ring=spotlight.querySelector('.spot-ring');
 const W=spotlight.clientWidth,H=spotlight.clientHeight;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let r=target.getBoundingClientRect();
 // Landscape phones may need a narrower tip beside the highlighted control.
 const space=Math.max(r.left,W-r.right)-30;
 const side=H<500&&space>=223;
 box.style.width=side?Math.min(356,space)+'px':'';
 const bw=box.offsetWidth,bh=box.offsetHeight;
 const padding=18,room=H-bh-padding*2;
 if(side){
  const center=Math.max(70,Math.min(H-r.height-83,(H-r.height)/2));
  window.scrollBy(0,r.top-center);r=target.getBoundingClientRect();
 }else if(r.top<72||r.bottom>H-26||Math.max(H-r.bottom,r.top)<bh+32){
  const y=room>r.height+68?Math.max(76,(room-r.height)*.5):bh+padding+12;
  window.scrollBy(0,r.top-y);
  r=target.getBoundingClientRect();
 }
 const right=r.left+r.width/2<W/2;
 const x=side?(right?W-bw-12:12):clamp(r.left+(r.width-bw)/2,10,W-bw-10);
 const below=H-r.bottom>=bh+30||r.top<H-r.bottom;
 const y=side?(H-bh)/2:clamp(below?r.bottom+padding:r.top-bh-padding,10,H-bh-10);
 Object.assign(box.style,{left:x+'px',top:y+'px'});
 Object.assign(ring.style,{top:r.top-5+'px',left:r.left-5+'px',height:r.height+10+'px',width:r.width+10+'px'});
}
function dismissTip(){
 if(!tipTour)return;
 const {target}=tipTour;tipTour=null;
 spotlight.close();spotlight.innerHTML='';
 if(target?.isConnected)target.focus({preventScroll:true});
}
function stepTip(skip=false){
 if(!tipTour)return;
 if(tipTour.steps[tipTour.step][0]===null){
  tipState.seen.push('0-welcome');
  storeGuide();
 }
 if(!skip&&++tipTour.step<tipTour.steps.length){drawTip();return}
 if(skip)tipState.off=true;
 tipState.seen.push(tipTour.key);storeGuide();dismissTip();
}
if(spotlight){
 spotlight.addEventListener('cancel',e=>{e.preventDefault();stepTip(true)});
 window.addEventListener('resize',positionTip);
 window.addEventListener('scroll',positionTip,{passive:true});
 if(document.fonts)document.fonts.ready.then(positionTip);
}

// Inline help in the first full month. It never opens a modal or selects a card.
// Remember dismissal with the tutorial settings, independent of a particular seed.
let tableTips={off:false,seen:[]};
function loadTableTips(saved){
 tableTips={off:saved?.off===true,seen:Array.isArray(saved?.seen)?saved.seen:[]};
}
function firstRunTip(place){
 if(tableTips.off||recent.length||tableTips.seen.includes(place))return '';
 let body='';
 if(place==='market'&&s.week===1&&!s.cart.length&&!s.log.some(r=>r.card)){
  const example=s.deals.find(d=>d.stock&&s.wallet.some(c=>offerMatches(s,d,c)));
  if(!example)return '';
  const c=s.wallet.find(c=>offerMatches(s,example,c));
  body=offerSeal(c)+' Pay with '+c+' on a marked deal for '+pts(s.exclusive[c].pts)+' extra, once this week.';
 }
 if(place==='receipt'&&s.week<4){
  body='You can shop again before ending the week. '+(s.points>=10000&&!s.u.converted?
   'Once a week you can trade 10,000 trip points for '+cr(Math.round(value(s)))+'.':'Keep any unused credits for next week.');
 }
 if(place==='upgrade'&&s.week<4){
  body='Check the calendar before you choose. A promotion boosts a category. The deals are a surprise.';
 }
 if(!body)return '';
 return '<div class="fieldtip" data-tip="'+place+'"><div>'+body+'</div>'+
 btn('dismiss:'+place,ic('cross'),'plain',false,'Dismiss tip')+'</div>';
}
function dismissFirstTip(key){
 if(!tableTips.seen.includes(key))tableTips.seen.push(key);
 storeGuide();
 document.querySelector('[data-tip="'+key+'"]')?.remove();
}
function feeReminder(cart){
 if(s.week>=4||s.phase!=='shop')return '';
 const x=cart.next,fees=upgrades(x).filter(u=>u.unit==='credits');
 if(!fees.length)return '';
 const what=fees.map(u=>(u.t==='card'?'New card':'Family status (pair required)')+' '+cr(u.fee)).join(' · ');
 return '<div class="fee-note">'+ic('gift')+'<div><b>Optional upgrades after shopping</b><br>'+what+'</div></div>';
}
