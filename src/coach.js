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
   ['.inspect-plastic','Meet Signature','Look for the heart. Signature earns 4 points per credit at partner stores and 2 elsewhere. Tap the card anytime to see its partners.'],
   ['[data-do="learn:deal:0"]','Try a deal','Tap the market haul, then tap Signature to see what you could earn. You only spend credits when you pay.']
  ];
  if(w===2)return duo?
   [['[data-do="learn:deal:3"]','One purchase, one card','Tap each card on this meal to compare its rate. Only the card you pick earns points. Each new category on Trio counts toward a monthly bonus.']]:
   [['.purse','Stamps carry over','Tap Signature to see your Orchard stamps. A full row makes your next purchase there worth double, once this month.']];
  if(w===3)return [['#lesson-stamps','Collect two stamps','Fill both spaces to double your next Evergreen stay, even in the same cart. Any card can use the reward once it’s ready.']];
  return [['#lesson-promo','Your last shopping week','Dining adds 2 points per credit to your card’s rate. A rate of 3 becomes 5. Only the first 2,000 cr of meals qualify.']];
 }
 if(guide.stage==='cart'&&w===3&&s.cart.length>1)return [
  ['.sortlist .grip','Choose the order','Drag the dots or tap to pick a position. Your card moves with the purchase. Watch what happens to the stamps.']
 ];
 if(guide.stage==='upgrade'&&w===1)return [
  ['[data-do="learn:buy:0"]','Pay with trip points','Trio costs 4,000 points from your island fund. Buy it to unlock a second card next week, or keep your points.']
 ];
 if(guide.stage==='upgrade'&&w===3&&duo)return [
  ['[data-do="learn:buy:1"]','What does a boost buy?','Pay 3,000 points now to boost Trio. Next week, 1,000 cr on Trio earns 1,000 extra points. Spend 3,000 cr and you earn back the fee before multipliers.']
 ];
 return [];
}
function offerTips(m){
 if(tipState.off||tipTour||!spotlight?.showModal)return;
 const key=m.s.week+'-'+guide.stage;
 if(tipState.seen.includes(key))return;
 const steps=checkpoints(m);
 if(!steps.length)return;
 tipTour={key,steps,step:0};
 drawTip();
}
function drawTip(){
 const {steps,step,key}=tipTour;
 const [selector,title,copy]=steps[step],last=step===steps.length-1;
 const target=app.querySelector(selector);
 if(!target){stepTip();return}
 tipTour.target=target;
 spotlight.innerHTML='<div class="spot-ring" aria-hidden="true"></div><div class="tipcard col">'+
 '<div class="guide-kicker">Week '+key[0]+' · '+(steps.length>1?'Tip '+(step+1)+' of '+steps.length:'Quick tip')+'</div>'+
 '<h2 id="tipTitle">'+title+'</h2><p id="tipBody">'+copy+'</p><div class="row">'+
 btn('tip-skip','Skip tips','big')+btn('tip-next',last?'Got it':'Next','big yellow')+'</div>'+
 (key==='1-shop'?btn('learn:exit','Skip tutorial','link'):'')+'</div>';
 markCurrencies(spotlight);
 if(!spotlight.open)spotlight.showModal();
 spotlight.querySelector('[data-do="tip-next"]').focus({preventScroll:true});
 positionTip();
}
function positionTip(){
 if(!tipTour||!spotlight.open)return;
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
