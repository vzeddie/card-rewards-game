// Opening hand and weekly shop share a three-position turntable. Keep the
// rotation off the run object. A spin is never a purchase or a reveal.
const wrapCard=n=>((n%3)+3)%3;
const cardOffset=(i,front)=>wrapCard(i-front+1)-1;
let shopFront=1;
Object.assign(paths,{
 left:'M15 4l-8 8 8 8',right:'M9 4l8 8-8 8',
 waves:'M5 10q2 2 0 4M9 7q4 5 0 10M13 4q6 8 0 16M17 2q7 10 0 20'
});

function requestRun(path='passport',prior){
 const active=!s.needsWallet&&(s.phase!=='done'||nextStop(s)||canExtend(s));
 if(!active)return setupWallet(path,prior);
 // Keep the requested route on the button so a cancelled prompt can't leak
 // a previous seed or selection into a later draft.
 const target=prior?'history:'+recent.indexOf(prior):path;
 dialog('Abandon this run?',
  '<div class="ticket col">'+row('<b>'+tripOf(s).name+'</b>','Week '+s.week+' / 4')+
  row(pts(s.points),cr(s.credits))+'</div>'+
  '<p>Starting a new game replaces this run. Your unlocks and records stay.</p>',
  btn('close','Keep playing','big')+btn('abandon:'+target,'Abandon run','pink big'));
 panel.querySelector('.dfoot button')?.focus?.({preventScroll:true});
}

function carouselFace(c){
 if(!c)return '<div class="plastic mystery-face"><b>?</b></div>';
 const family=cards[c].family;
 return '<div class="plastic face-'+family+'" style="--color:'+color(c)+'">'+
  row('<span class="sticker">'+lettering(family,family)+'</span>',c==='Signature'?heart:ic(cardMarks[c]))+
  '<div class="row chip-row"><div class="token"></div>'+ic('waves')+'</div>'+
  '<b>'+cardName(c)+'</b></div>';
}

// Signed, unbounded angles keep the back card travelling behind the other
// two even when crossing from the last card to the first or reversing fast.
function carousel(kind,entries,front){
 const shop=kind==='shop';
 const move=(step,icon,label)=>btn('spin:'+step,ic(icon),'turn-arrow turn-'+icon,false,label+' card');
 const faces=entries.map(({c,sold},i)=>{
  const offset=cardOffset(i,front);
  return '<button type="button" class="orbit-card plain" data-seat="'+i+'" style="--turn:'+offset+';--side:'+offset+
   '" data-do="'+(shop?'focus-card:'+i:'select:'+c)+'" aria-pressed="'+(offset===0)+'" aria-label="'+
   (c?c+(sold?' · Purchased':''):'Mystery card')+'">'+
   '<div class="floating-card" aria-hidden="true">'+carouselFace(c)+(sold?'<span class="owned-mark">Purchased</span>':'')+'</div></button>';
 }).join('');
 const tabs=entries.map(({c,price,sold},i)=>
  '<button type="button" class="plain orbit-tab" data-do="seat:'+i+'" aria-pressed="'+(i===front)+'">'+
   (c?cardName(c):'<b>?</b>')+(shop?small(sold?'Purchased':price||'Free reveal'):'')+'</button>').join('');
 const panels=entries.map((entry,i)=>'<div class="orbit-info"'+(shop&&entry.c?' data-upgrade="'+i+'"':'')+
  (i===front?'':' hidden')+'>'+entry.info+'</div>').join('');
 return '<section class="carousel '+kind+'-carousel" data-front="'+front+'" aria-roledescription="carousel" aria-label="'+
  (shop?'Card offers':'Starting cards')+'"><div class="orbit-window"><div class="orbit-track">'+faces+'</div>'+
  move(-1,'left','Previous')+move(1,'right','Next')+'</div>'+
  '<div class="orbit-tabs">'+tabs+'</div><div class="orbit-details" aria-live="polite" aria-atomic="true">'+panels+'</div></section>';
}

function openingCarousel(opening){
 const choices=starterOffers(draft.seed,draft.pool);
 const front=choices.includes(draft.cards[0])?choices.indexOf(draft.cards[0]):1;
 draft.cards=[choices[front]];
 return carousel('draft',choices.map(c=>({c,info:cardTerms(c,undefined,opening)})),front);
}

function shopCarousel(offers){
 const entries=offers.map((u,i)=>{
  const trade=walletFull(s)&&!u.sold;
  const price=u.unit==='credits'?cr(u.fee-(trade?SALE_PRICE:0)):pts(u.fee);
  const info='<div class="grow">'+(i===2?tag('Revealed this week','minty'):'')+cardTerms(u.c,s)+'</div>'+
   '<div class="orbit-action">'+upgradeButton(u,i)+(trade?small('Includes '+cr(SALE_PRICE)+' trade-in'):'')+'</div>';
  return {c:u.c,sold:u.sold,price,info};
 });
 if(entries.length===2)entries.push({info:'<div class="grow"><b>One free reveal each week</b>'+
  small(pts(POINT_CARD_PRICE)+' to buy')+'</div>'+btn('reveal',ic('eye')+'Reveal card','mint big',!canReveal(s))});
 return carousel('shop',entries,shopFront);
}

function activeCarousel(){
 return panel.open?panel.querySelector('.draft-carousel'):tab==='gift'&&s.phase==='upgrade'?app.querySelector('.shop-carousel'):null;
}
function turnCarousel(idx){
 const deck=activeCarousel();
 if(!Number.isInteger(idx))return;
 const next=wrapCard(idx);
 if(panel.open&&draft?.mode==='draft'&&draft.seed){
  draft.cards=[starterOffers(draft.seed,draft.pool)[next]];
  setStartButton();
 }else if(!panel.open&&s.phase==='upgrade'&&tab==='gift')shopFront=next;
 else return;
 if(!deck?.dataset)return;
 const step=cardOffset(next,Number(deck.dataset.front));
 if(!step)return;
 deck.dataset.front=next;
 deck.querySelectorAll('.orbit-card').forEach((node,i)=>{
  node.style.setProperty('--turn',Number(node.style.getPropertyValue('--turn'))-step);
  node.style.setProperty('--side',cardOffset(i,next));
  node.setAttribute('aria-pressed',i===next);
 });
 deck.querySelectorAll('.orbit-tab').forEach((node,i)=>node.setAttribute('aria-pressed',i===next));
 deck.querySelectorAll('.orbit-info').forEach((node,i)=>{node.hidden=i!==next});
 blip(1,.055);
}
function spinCarousel(delta){
 const deck=activeCarousel();
 if(deck?.dataset)turnCarousel(Number(deck.dataset.front)+delta);
}
function setStartButton(){
 const start=panel.querySelector('[data-do="start"]');
 if(!start)return;
 const custom=draft.mode==='custom';
 start.disabled=!draft.seed||draft.cards.length!==(custom?3:1);
 start.textContent=custom||!draft.cards.length?(draft.campaign?'Start passport':'Start month'):'Start with '+draft.cards[0];
}

document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 if(e.target.closest('input,textarea,select,[contenteditable]')||!activeCarousel())return;
 e.preventDefault();
 spinCarousel(e.key==='ArrowLeft'?-1:1);
});

// Only capture horizontal gestures. Vertical panning stays native. A swipe
// ending on a card must never activate that card (especially a free reveal).
let swipe=null,ignoreOrbitClick=false;
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 ignoreOrbitClick=false;
 const stage=e.target.closest('.orbit-window');
 swipe=stage&&!e.target.closest('.turn-arrow')?{stage,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
});
document.addEventListener('pointercancel',()=>{swipe=null});
document.addEventListener('pointerup',e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 const {stage,x,y}=swipe;swipe=null;
 const dx=e.clientX-x;
 if(!stage.isConnected||Math.abs(dx)<32||Math.abs(dx)<Math.abs(e.clientY-y)*1.3)return;
 ignoreOrbitClick=true;
 spinCarousel(dx<0?1:-1);
});
document.addEventListener('click',e=>{
 if(ignoreOrbitClick&&e.detail&&e.target.closest('.orbit-window')){
  ignoreOrbitClick=false;e.preventDefault();e.stopImmediatePropagation();
 }
},true);

// Capture the chosen face before the dialog closes or the shop is rebuilt.
// Only committed acquisitions call this. A spin or a reveal never moves a card.
function cardOrigin(root,c){
 if(!canAnimate())return;
 const face=root.querySelector('.orbit-card[aria-pressed="true"][aria-label="'+c+'"] .plastic');
 const rect=face?.getBoundingClientRect?.();
 if(rect?.width)return rect;
}

let finishFlight=null;
function pocketCard(c,origin){
 if(!origin)return;
 const selector='.wallet-slot[data-do="card:'+c+'"]';
 let slot=app.querySelector(selector);
 if(!slot?.animate)return;
 finishFlight?.();
 const w=window.innerWidth,h=window.innerHeight;
 const route=document.createElement('div');
 route.className='card-route';
 route.setAttribute('aria-hidden','true');
 route.inert=true;
 document.body.append(route);
 let dest=slot.getBoundingClientRect(),tray;
 // When the sidebar is hidden or below the fold, briefly bring the same
 // wallet into view. Measure the matching sleeve, including the sixth slot.
 if(!dest.width||dest.top<85||dest.bottom>h-24){
  tray=slot.closest('.wallet-display').cloneNode(true);
  tray.classList.add('travel-wallet');
  tray.querySelector('.wallet-notes').remove();
  tray.querySelector('.wallet-actions').remove();
  route.append(tray);
  slot=tray.querySelector(selector);
  dest=slot.getBoundingClientRect();
  tray.style.top=Math.min(h-dest.bottom-28,Math.max(0,h*.63-dest.top))+'px';
  dest=slot.getBoundingClientRect();
 }
 const face=slot.querySelector('.pocket-face');
 const flyer=document.createElement('div');
 flyer.className='orbit-card flying-plastic';
 flyer.innerHTML=carouselFace(c);
 route.append(flyer);
 // Fly in viewport coordinates, then hand the final slide to the real card
 // so the leather lip masks it at precisely the same height as its neighbors.
 const width=dest.width,height=width/1.6;
 const sx=Math.max(6,Math.min(w-origin.width-6,origin.left));
 const sy=Math.max(8,Math.min(h-origin.height-8,origin.top));
 const lift=Math.min(height-dest.height,Math.max(10,dest.top-8));
 const aim=dest.top-lift,sign=dest.left+width/2>=sx+origin.width/2?1:-1;
 const scale=origin.width/width;
 const pose=(x,y,z,angle)=>'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+z+')';
 flyer.style.width=width+'px';
 flyer.style.setProperty('--side',0);
 const effects=[];
 const move=(el,frames,duration,delay=0)=>{
  const motion=el.animate(frames,{duration,delay,fill:'both'});
  effects.push(motion);
  return motion;
 };
 const retreat=tray&&move(tray,[
  {transform:'translateY(65%)',opacity:0,easing:'ease-out'},
  {transform:'none',opacity:1,offset:.34},{transform:'none',opacity:1,offset:.83,easing:'ease-in'},
  {transform:'translateY(45%)',opacity:0}
 ],1350);
 const source=app.querySelector('.shop-carousel .orbit-card[aria-pressed="true"] .floating-card');
 if(source)move(source,[{opacity:0},{opacity:0,offset:.63},{opacity:1}],920);
 move(flyer,[
  {transform:pose(sx,sy,scale,0),easing:'ease-out'},
  {transform:pose(sx-.03*origin.width,Math.max(4,sy-32),scale*1.06,-6*sign),offset:.2,easing:'cubic-bezier(.38,0,.16,1)'},
  {transform:pose(dest.left,aim,1,0),offset:.77,opacity:1,easing:'ease-in'},
  {transform:pose(dest.left,aim+lift*.22,1,0),opacity:0}
 ],780);
 const faceHeight=face.offsetHeight;
 move(face,[
  {opacity:0,height:faceHeight+lift+'px',transform:'translateY(-'+lift+'px)',easing:'ease-in'},
  {opacity:1,height:faceHeight+lift*.78+'px',transform:'translateY(-'+lift*.78+'px)',offset:.37,easing:'cubic-bezier(.5,.05,.28,1)'},
  {opacity:1,height:faceHeight+'px',transform:'translateY(2px)',offset:.85},{opacity:1,transform:'none'}
 ],400,600);
 const landing=move(slot,[{boxShadow:'0 0 0 0 #ffe781'},{boxShadow:'0 0 0 7px #ffe78100'}],280,935);
 const scrollY=window.scrollY;
 const scrolled=()=>{if(window.scrollY!==scrollY)clear()};
 const clear=()=>{
  if(finishFlight!==clear)return;
  finishFlight=null;
  for(const motion of effects)motion.cancel();
  route.remove();
  window.removeEventListener('resize',clear);
  window.removeEventListener('scroll',scrolled);
 };
 finishFlight=clear;
 window.addEventListener('resize',clear);
 window.addEventListener('scroll',scrolled);
 const last=retreat||landing;
 last.onfinish=last.oncancel=clear;
}
