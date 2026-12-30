// The same category mark follows the player from calendar to shelf to payment.
Object.assign(paths,{
 stock:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
 produce:'M3 10h18l-2 11H5ZM7 10Q7 2 3 3q-2 6 4 7ZM12 10Q10 5 17 2Q18 9 12 10M9 14v3m6-3v3',
 dining:'M3 3v5q0 3 4 3t4-3V3M7 3v18M20 21V3q-5 3-5 12h5',
 stay:'M2 5v15m20 0v-8q0-4-4-4h-7v7m-9 0h20M8 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 flight:'M2 14v-3l8-4V4q2-5 4 0v3l8 4v3l-8-2v5l3 2v2l-5-1-5 1v-2l3-2v-5z',
 tech:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 sort:'M3 6h11M3 12h8M3 18h5m10-14v16l-4-4m4 4 4-4',
 ticket:'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6zM15 5v3m0 3v2m0 3v3',
 eye:'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
});
const departments=['produce','dining','stay','flight','tech'];
const categoryMark=i=>'<span class="department tone-'+i+'" title="'+cats[i]+'" role="img" aria-label="'+cats[i]+'">'+ic(departments[i])+'</span>';
let priceOrder=0;
function shelfProducts(deals){
 const result=deals.filter(d=>filter==='All'||cats[d.cat]===filter);
 if(priceOrder)result.sort((a,b)=>priceOrder*(a.price-b.price));
 return result;
}
function shelfTabs(){
 const short=['All','Grocery','Dining','Hotels','Flights','Tech'];
 return '<div class="aisles" role="group" aria-label="Filter deals">'+['All',...cats].map((t,i)=>
  '<button class="plain" data-do="filter:'+t+'" aria-pressed="'+(filter===t)+'" aria-label="'+t+'">'+
  (i?categoryMark(i-1):'<span class="department">'+ic('shop')+'</span>')+
  '<span class="wide-name">'+t+'</span><span class="short-name">'+short[i]+'</span></button>').join('')+'</div>';
}
function shelfPass(d,cart){
 const m=d.shop,a=loyaltyRule(m,cart.next);
 if(a.plain)return '<div class="shelf-pass budget-shop">'+merchantSign(m)+'<span>No perks</span></div>';
 const status=merchantStatus(cart,m),l=loyalty(cart.next,m);
 const count=a.bulk?(l.units?.[d.img]||0):status.count;
 const ready=earnsLoyalty(cart.next,d,l);
 const payoff=a.cashback?'+'+cr(a.cashback):a.vipRate?'VIP':'×'+loyaltyFactor(m);
 const caption=ready?'Next earns '+payoff:a.bulk&&!status.spent?count+' of 3 identical':status.caption;
 const unit=a.cashback?ic('repeat'):a.vipRate?ic('crown'):a.spend?'<span class="spend-unit">CR</span>':'';
 const cue=ready?payoff:status.spent&&a.vipRate?'VIP +'+a.vipRate+' PT/CR':
  status.state==='attached'?ic('cart')+'#'+(status.line+1):
  status.spent?ic('check')+'Used':unit+punches(m,count,false,cart.next);
 return btn('loyal:'+m,'<span class="seller">'+merchantSign(m)+(isSig(d)?sigLabel():'')+'</span>'+
  '<span class="pass-cue">'+cue+'</span>','plain shelf-pass '+(ready||a.vipRate&&status.spent?'ready':status.state),false,
  merchName(m)+' loyalty · '+caption+(isSig(d)?' · Signature partner':''));
}
function product(d,x){
 const stock=findDeal(x.next,d.id).stock,afford=d.price<=spendingPower(x.next);
 const promo=s.cal[s.week-1],featured=stock&&promo.cat===d.cat&&x.next.u.cap<PROMO_CAP;
 const bonus=featured?'+'+promo.rate+' PT/CR':'';
 const state=stock?stock+' left':d.stock?'In cart':'Sold out';
 const label=[d.title,cr(d.price),cats[d.cat],state,bonus,d.carried?'Held':'',stock&&!afford?'Over budget':''].filter(Boolean).join(', ');
 const artPanel='<span class="photo '+([4,5,6,7].includes(d.img)?'scenic':'')+'" style="background-color:'+(art[d.img]||'var(--wash)')+'">'+spr(d.img)+'</span>';
 const badges='<span class="shelf-badges">'+(stock?stockLabel(stock):'<b class="sold">'+state+'</b>')+
  '<span class="shelf-category">'+(bonus?'<b>'+bonus+'</b>':'')+categoryMark(d.cat)+'</span></span>';
 const shortcut=quickAdd.enabled&&stock&&afford?' data-quick-id="'+d.id+'"':'';
 const price='<span class="shelf-price"'+shortcut+'><span class="price row">'+coin+money(d.price)+'</span>'+
  (stock?ic(afford?'plus':'eye'):ic(d.stock?'cart':'lock'))+'</span>';
 const name='<span class="shelf-name">'+(d.carried?'<em>Held</em> ':'')+dealName(d)+'</span>';
 return '<article class="shelf-item box tone-'+d.cat+(featured?' featured':'')+(!stock?' unavailable':!afford?' costly':'')+'" data-deal="'+d.id+'">'+
  btn('item:'+d.id,artPanel+badges+name+price,'plain shelf-pick',false,label)+
  dealOffers(d,x.next)+shelfPass(d,x)+'</article>';
}
function market(x){
 const cal=s.cal[s.week-1],show=shelfProducts(s.deals),left=PROMO_CAP-x.next.u.cap;
 const promo='<div class="weekly-banner">'+btn('filter:'+cats[cal.cat],categoryMark(cal.cat)+
  '<span>'+cats[cal.cat]+' week <b>+'+cal.rate+' PT/CR</b></span>','plain feature-link',false,'Filter '+cats[cal.cat]+' · +'+cal.rate+' PT/CR')+
  '<div class="promo-meter" title="Weekly bonus on up to '+cr(PROMO_CAP)+' across all cards"><b>'+cr(left)+' left</b><span><i style="width:'+100*left/PROMO_CAP+'%"></i></span></div>'+
  pivotAction()+btn('tab:cal',ic('cal'),'plain',false,'Promotion calendar')+'</div>';
 const sort=btn('sort',ic('sort')+(priceOrder===0?'Price':priceOrder===1?'Low first':'High first'),'plain price-sort',false,
  priceOrder===0?'Sort by lowest price':priceOrder===1?'Lowest first. Sort by highest price':'Highest first. Restore original order');
 const tools='<div class="shelf-tools">'+btn('offers',ic('index')+'Week guide','plain')+
  (has(s,'Signature')?btn('card:Signature',heart+'<span>Partners</span>','plain partner-key',false,'Signature partners earn 4 PT/CR'):'')+
  sort+viewControl()+btn('end','End week '+s.week,'mobileonly mint')+'</div>';
 return '<div class="layout marketplace"><div class="grow">'+promo+perkStrip(x.next)+tools+shelfTabs()+firstRunTip('market')+
  (show.length?'<div class="shelves '+layout+'" role="region" aria-label="Weekly deals">'+show.map(d=>product(d,x)).join('')+'</div>':
   '<div class="box empty"><h3>No deals in this category</h3></div>')+'</div>'+side(x)+'</div>';
}
function browseShelf(control){
 render();
 app.querySelector(control)?.focus?.({preventScroll:true});
 if(!canAnimate())return;
 app.querySelectorAll?.('.shelf-item')?.forEach((item,i)=>{
  item.animate?.([{transform:'translateY(8px) scale(.97)',opacity:.55},{transform:'none',opacity:1}],
   {duration:185,delay:Math.min(i,6)*18,fill:'backwards',easing:'ease-out'});
 });
}

// Keep full conditions in the purchase confirmation.
function perkTile(u,i){
 const benefit=u.short||{
  raise:'+1,500 CR/payday',rank:'+1 PT/CR · Hold 2+ in family',
  mod:'+1 PT/CR · One card',voucher:'×1.5 · One purchase',expand:'+1 wallet slot'
 }[u.t];
 const tier=u.rarity==='legendary'?'Legendary':u.weight===2||u.t==='expand'?'Rare':'';
 const duration=u.week?'Next week':u.t==='raise'?'This trip':scalingPerksFor(s)[u.t]||['expand','mod','rank'].includes(u.t)?'This run':'Single use';
 return '<article data-upgrade="'+i+'" class="shopcard box col perk-'+u.t+(tier?' '+tier.toLowerCase()+'-perk':'')+(u.t==='expand'?' expansion-deal':'')+'">'+
  '<h3 class="row">'+perkArt(u.t)+'<span>'+small((tier?tier+' · ':'')+duration)+u.title+'</span></h3>'+
  '<p class="grow">'+benefit+'</p>'+upgradeButton(u,i)+'</article>';
}

// Accent only the action that happened. No animation controls the game state,
// queues an input or needs a timeout to restore the UI after a quick re-render.
const canAnimate=()=>!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function pressMark(node,delay=0){
 if(!node?.animate||!canAnimate())return;
 node.animate([
  {scale:'0.88',rotate:'-2deg'},{scale:'1.06',rotate:'1deg',offset:.38},
  {scale:'1.06',rotate:'1deg',offset:.48},{scale:'0.985',rotate:'0deg',offset:.78},{scale:'1',rotate:'0deg'}
 ],{duration:290,delay,easing:'ease-out'});
}
function inkStamp(node,delay=0){
 if(!node?.animate||!canAnimate())return;
 node.animate([
  {opacity:.2,scale:'1.65',rotate:'-14deg'},
  {opacity:1,scale:'.86',rotate:'-4deg',offset:.26,boxShadow:'0 0 0 0 #38d596'},
  {scale:'.86',rotate:'-4deg',offset:.37},{scale:'1.08',rotate:'2deg',offset:.6},
  {scale:'1',rotate:'0deg',boxShadow:'0 0 0 9px #38d59600'}
 ],{duration:380,delay,fill:'backwards',easing:'ease-out'});
}
function stockFeedback(cart){
 if(!canAnimate())return;
 const r=cart.rows.at(-1);
 pressMark(app.querySelector('[data-deal="'+r.id+'"] .shelf-badges > :first-child'));
 pressMark(app.querySelector('.bank .metric'),165);
 const before=preview(s,s.cart.slice(0,-1)).next;
 if(before.u.cap!==cart.next.u.cap){
  app.querySelector('.promo-meter i')?.animate?.([
   {width:100*(1-before.u.cap/PROMO_CAP)+'%'},{width:100*(1-cart.next.u.cap/PROMO_CAP)+'%'}
  ],{duration:385,easing:'ease-out'});
 }
 for(const m of [r.shop,...(r.shared||[])]){
  const old=loyalty(before,m),now=loyalty(cart.next,m);
  if(old.spent)continue;
  app.querySelectorAll?.('.shelf-pass[data-do="loyal:'+m+'"]')?.forEach(pass=>{
   const cue=pass.querySelector('.pass-cue'),a=loyaltyRule(m,cart.next);
   if(a.bulk&&!now.spent&&Number(pass.closest('[data-deal]').dataset.deal)%100!==r.id%100)return;
   if(now.spent||cue.closest('.ready')){
    inkStamp(cue,90);
   }else if(a.spend){
    cue.querySelector('.spend-track i')?.animate([{width:100*old.count/a.goal+'%'},{width:100*now.count/a.goal+'%'}],{duration:350});
   }else{
    const start=a.bulk?old.units?.[r.id%100]||0:old.count;
    cue.querySelectorAll('.filled').forEach((stamp,i)=>{if(i>=start)inkStamp(stamp,80+(i-start)*100)});
   }
  });
 }
}
function turnOffer(card){
 blip(0,.075);
 blip(6,.13,canAnimate() ? .21 : .06);
 if(!card?.animate||!canAnimate())return;
 card.animate([
  {transform:'perspective(800px) rotateY(-89deg) scale(.91)',filter:'brightness(.5)'},
  {transform:'perspective(800px) rotateY(-78deg) scale(.92)',offset:.2},
  {transform:'perspective(800px) rotateY(8deg) scale(1.03)',filter:'brightness(1.16)',offset:.63},
  {transform:'perspective(800px) rotateY(0) scale(1)',filter:'brightness(1)'}
 ],{duration:470,easing:'ease-out'});
 inkStamp(app.querySelector('.shop-carousel .tag'),190);
}
function dealWeek(){
 if(!canAnimate())return;
 pressMark(app.querySelector('.bank .metric'));
 const selector=s.phase==='upgrade'?'.shop-carousel, .perk-set > *':'.shelf-item';
 app.querySelectorAll?.(selector)?.forEach((card,i)=>{
  if(i<8)card.animate?.([
   {transform:'translateY(15px) rotate(-2deg)',opacity:.3},
   {transform:'translateY(-2px) rotate(.4deg)',opacity:1,offset:.72},
   {transform:'none',opacity:1}
  ],{duration:275,delay:i*33,fill:'backwards',easing:'ease-out'});
 });
}
function purchaseFeedback(action,key,arg){
 // The calendar can shrink after a reservation or grow after a reveal.
 const unlock=action==='buycal'&&key==='reveal';
 const slot=action==='setpromo'?key:unlock||action==='commitcal'&&['lock','reveal'].includes(key)?arg:null;
 const band=slot===null?null:app.querySelector('.planner-week[data-week="'+slot+'"] .planner-band');
 const bounds=band?.getBoundingClientRect?.();
 if(bounds&&(bounds.top<90||bounds.bottom>window.innerHeight-100))band.scrollIntoView({block:'center',behavior:'instant'});
 if(!canAnimate())return;
 if(unlock){
  band?.animate?.([
   {transform:'perspective(480px) rotateX(-75deg)',filter:'brightness(1.6)'},
   {transform:'perspective(480px) rotateX(9deg)',offset:.65},
   {transform:'perspective(480px) rotateX(0deg)',filter:'brightness(1)'}
  ],{duration:390,easing:'ease-out'});
 }else if(action==='confirm-roll'){
  pressMark(app.querySelector('.bank .metric'));
  app.querySelectorAll('.perk-set .shopcard:not(.expansion-deal)').forEach((el,i)=>{
   if(!el.querySelector('.purchased'))el.animate([
    {transform:'perspective(500px) rotateX(-70deg)',opacity:0},
    {transform:'perspective(500px) rotateX(6deg)',opacity:1,offset:.7},
    {transform:'none',opacity:1}
   ],{duration:310,delay:55*i,fill:'backwards',easing:'ease-out'});
  });
 }else if(action==='buy'){
  const offer=upgrades(s)[Number(key)];
  inkStamp(app.querySelector('[data-upgrade="'+key+'"] .purchased'));
  pressMark(app.querySelector('.bank .metric:'+(offer.unit==='credits'?'first':'last')+'-child'));
  if(offer.t==='raise')pressMark(app.querySelector('.shop-summary h3'),150);
 }else if(action==='confirm-sale'||action==='convert'){
  pressMark(app.querySelector('.bank .metric'));
  if(action==='convert')pressMark(app.querySelector('.bank .metric:last-child'),65);
 }else if(action==='commitcal'||action==='setpromo'){
  if(action==='setpromo'||key==='lock'){
   if(band?.append){
    const seal=document.createElement('span');
    seal.className='reserve-seal';seal.setAttribute('aria-hidden','true');
    seal.innerHTML='<i></i>';
    seal.addEventListener('animationend',e=>{if(e.target===seal)seal.remove()});
    band.append(seal);
   }
  }else if(key==='reveal'){
   pressMark(band);
   pressMark(app.querySelector('.bank .metric:first-child'));
  }else if(key==='roll'){
   app.querySelectorAll?.('.planner-week')?.forEach(week=>{
    const i=Number(week.dataset.week);
    if(i>=s.week&&!s.cal[i].locked)pressMark(week.querySelector('.planner-band'),i*45);
   });
  }
  if(key==='bias')pressMark(app.querySelector('[data-do="buycal:bias:'+arg+'"]'));
 }else if(action==='redirect')pressMark(app.querySelector('.weekly-banner'));
}
