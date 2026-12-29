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
