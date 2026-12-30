// One quote at a time. Always replay the purchases above the edited line first.
// Tutorial checkouts use the original stamp programs even during a new run.
const activePool=()=>inGuide?{poolVersion:2}:s;
function merchantGoal(m,x=activePool()){
 const a=loyaltyRule(m,x);
 return a.flyer?a.goal+' weeks':a.bulk?'3 identical this week':a.spend?cr(a.goal):a.goal+' stamps';
}
function loyaltyText(x,m){
 const {count,spent}=loyalty(x,m),a=loyaltyRule(m,x);
 if(a.plain)return 'No loyalty';
 if(spent)return a.vipRate?'VIP · +'+a.vipRate+' PT/CR':a.cashback?'Cashback claimed':'Loyalty used this month';
 if(a.flyer&&x.loyal[m]?.weeks?.includes(x.week))return count+' / '+a.goal+' weeks · Visited this week';
 if(count>=a.goal)return 'Next purchase ×'+loyaltyFactor(m);
 return money(count)+' / '+merchantGoal(m,x);
}
function rewardTarget(m,x){
 const a=loyaltyRule(m,x);
 if(a.cashback)return '+'+cr(a.cashback)+' back';
 if(a.vipRate)return 'VIP · +'+a.vipRate+' PT/CR on later stays this month';
 if(a.flyer)return '×'+a.multiplier+' on your first flight in a third distinct week';
 return 'next purchase ×'+loyaltyFactor(m);
}
function stampRule(m,x=activePool()){
 const a=loyaltyRule(m,x);
 if(a.plain)return 'Low prices · No loyalty';
 if(a.flyer)return 'Fly in 3 different weeks. First flight in your third week earns ×3.';
 if(a.bulk)return '×2 on the third identical item this week.';
 return (a.spend?'Spend ':'')+merchantGoal(m,x)+' → '+rewardTarget(m,x)+'.';
}
function stampTrack(x,m){
 const {count,spent}=loyalty(x,m);
 return punches(m,count,spent,x);
}
function trioTrack(x){
 const count=Object.keys(x.u.marks).length;
 return row('<b>Trio</b> · '+(x.u.diverse?'Monthly bonus':count+' / 3 categories'),
 '<span class="three-mark" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(count>i?'marked':'')+'"></i>').join('')+'</span>')+
 small(count?Object.keys(x.u.marks).map(i=>cats[i]).join(' · '):'Earn 6,000 points for 3 different categories this month.');
}
function partnerList(x){
 return '<div class="partners col"><h3>'+heart+' Partner stamps</h3>'+
 partnersFor(x).map(m=>{
  return '<div class="row">'+thumb(catalog.find(d=>d[2]===m)[0])+'<div class="grow">'+merchantSign(m)+' · '+cats[merchants[m].cat]+
   '<div class="stampstat">'+stampTrack(x,m)+loyaltyText(x,m)+'</div></div></div>';
 }).join('')+'<p>Fill a row for ×2 on your next purchase there. Once per partner each month.</p></div>';
}
function categoryProgress(x){
 const {marks,diverse}=x.u;
 const posted=(inGuide?practiceModel(guide).balance:s).u.diverse;
 const status=diverse?(posted?'Monthly bonus earned':'Bonus in this cart'):Object.keys(marks).length===3?'Pay with Trio to collect your bonus':cardProgress('Trio',x);
 return '<div class="targets"><b>'+status+'</b>'+
  cats.map((name,i)=>row(name,marks[i]?ic('check')+' Counted':diverse?'—':'Open',marks[i]?'good':'')).join('')+'</div>';
}
function cardRules(c,x,showFace=false){
 const a=weeklyOffer(x,c);
 const exchangeButtonShowsUse=showFace&&(c==='Exchange'||c==='Dividend')&&x.u.converted;
 const progress=c==='Trio'||exchangeButtonShowsUse?'':cardProgress(c,x,true);
 return (showFace?cardSheet(c,x):cardTerms(c,x))+
  (c==='Signature'?partnerList(x):c==='Trio'?categoryProgress(x):'')+
  (progress?'<b>'+progress+'</b>':'')+
  (!a?'':x.phase==='upgrade'?small(exclusive(c,x)):a.cat>=0?'<div class="subtle">'+offerSeal(c,'Weekly offer')+'<p>'+
   (!inGuide&&!s.u.offers.includes(c)&&x.u.offers.includes(c)?'In your cart':x.u.offers.includes(c)?'Used':exclusive(c,x))+'</p></div>':'');
}
function viewCard(c){
 const state=inGuide?practiceModel(guide).s:s;
 const x=preview(state).next;
 const selling=!inGuide&&state.phase==='upgrade'&&has(state,c);
 dialog(c,(state.cart.length?small('Progress includes your cart.'):'')+cardRules(c,x,true)+
 (selling&&state.wallet.length===1?small('Keep at least one card. Buy another before selling this one.'):''),
 (selling&&canSellCard(state,c)?btn('sell:'+c,'Sell · +'+cr(SALE_PRICE),'big'):'')+
 btn('close','Done','big fit')+(!inGuide&&['Exchange','Dividend'].includes(c)&&state.phase==='shop'?exchangeButton('Exchange','mint'):''));
}
// Read the same scoring lines used by the ledger, including older saved receipts.
function rewardLabel(r,k,n){
 const category=cats[merchants[r.shop]?.cat]||'';
 const base=k.match(/ · ([\d.]+)× on ([0-9,]+)$/);
 if(base){
  const owner=k.split(' · ')[0];
  const why=owner==='Signature'&&Number(base[1])===4?'Partner':owner==='Trio'&&+base[1]===3?category:owner;
  return why+' · '+base[1]+' pts/cr on '+base[2]+' cr';
 }
 if(k.startsWith('World tour'))return 'World tour · +2 pts/cr';
 if(k.startsWith('Resort week'))return 'Resort week · loyalty bonus';
 if(k.startsWith('Remaining credits'))return '2 pts/cr on the last '+cr(n/2);
 if(k.includes(' mod ·'))return (r.second?k.split(' mod')[0]+' boost':'Card boost')+' · +'+(n/(r.face||-r.cr))+' per credit';
 if(k.includes(' status ·'))return k.split(' status')[0]+' status · +'+(n/(r.face||-r.cr))+' per credit';
 const promo=k.match(/week · \+(\d+) on ([0-9,]+)/);
 if(promo)return category+' · +'+promo[1]+' per credit on '+promo[2]+' cr';
 if(k.includes('exclusive'))return k.split(' exclusive')[0]+' · First '+category.toLowerCase()+' purchase this week';
 if(k.includes('three categories'))return 'Trio · 3 categories this month';
 if(k.includes(' loyalty'))return merchName(r.shop)+' loyalty'+(k.includes('Companion')?' + Companion':'');
 if(k==='Crown sequence')return 'Crown · 2 cards used first';
 return k;
}
function rewardNote(r,previewing=false){
 if(!r.note)return '';
 const name=merchName(r.shop),a=loyaltyRule(r.shop,activePool()),unit=a.spend?'spending goal':'stamp card';
 if(r.note.includes('redeemed'))return previewing?'This uses your '+name+' reward for the month.':'You used this month’s '+name+' reward.';
 if(a.bulk||a.flyer||r.cashback||r.vip)return r.note;
 if(r.shop==='Royale'&&r.note.includes('next purchase'))return 'Next Grand Royale purchase earns ×3.';
 if(r.note.includes('next purchase')){
  if(previewing)return 'This fills your '+name+' '+unit+'. Your next '+name+' purchase earns double points with any card.';
  return 'You filled the '+name+' '+unit+' and unlocked double points for the next '+name+' purchase.';
 }
 if(!r.stamps)return r.note.replace('Noodle ·','Noodle Club ·');
 const missing=a.goal-r.stamps.count;
 if(!previewing)return name+' progress after this purchase · '+money(r.stamps.count)+' / '+merchantGoal(r.shop);
 return 'After this purchase, you’ll need '+(a.spend?cr(missing)+' more':missing+' more stamp'+(missing===1?'':'s'))+' to fill your '+name+' '+unit+'.';
}
function breakdown(r,showNote=true){
 let running=0;
 return perkReceipt(r)+'<div class="steps">'+r.details.map(([k,n])=>{
  const before=running,flat=typeof n==='number';
  running=flat?running+n:Math.round(running*Number(n.slice(1)));
  return row(rewardLabel(r,k,n)+(flat?'':' <b>'+n+'</b>'),ptChip('+'+pts(running-before)),flat?'':'mult-line')
 }).join('')+(r.shared?small('Ambassador · +1 at '+r.shared.map(merchName).join(', ')):'')+(showNote&&r.note?small(rewardNote(r)):'')+'</div>';
}
function paymentOffer(d,prior,receipt){
 const l=loyalty(prior,d.shop);
 const a=loyaltyRule(d.shop,prior),due=earnsLoyalty(prior,d,l);
 const promo=prior.cal[prior.week-1],remaining=PROMO_CAP-prior.u.cap;
 const factor=receipt?.details.find(([key])=>key.includes(' loyalty'))?.[1]||'×'+loyaltyFactor(d.shop);
 const bulk=a.bulk,count=bulk?(l.units?.[d.img]||0):l.count;
 const intro=receipt&&(a.cashback||a.vipRate)?(l.spent?programNames[d.shop]:loyaltyText(prior,d.shop)):due?(a.cashback?'Cashback · +'+cr(a.cashback):a.vipRate?'Unlock VIP':'Loyalty reward · '+factor):
  bulk&&!l.spent?count+' / 3 identical':loyaltyText(prior,d.shop);
 return '<div class="row buyhead">'+thumb(d.id)+'<div class="grow"><h3>'+dealName(d)+'</h3>'+small(merchantSign(d.shop)+' · '+categoryMark(d.cat)+cats[d.cat])+'</div><b>'+cr(d.charge??d.price)+'</b></div>'+
  (a.plain||inGuide&&prior.week===1?'':'<details class="details terms"><summary>'+punches(d.shop,count,l.spent,prior)+intro+'</summary><p>'+stampRule(d.shop,prior)+'</p>'+
  small((stampVendor(d.shop,prior)?'1 stamp per item · ':'')+'Once per month')+'</details>')+
  (!receipt&&promo.cat===d.cat?'<div class="salehint">'+(remaining?ic('tag')+cats[d.cat]+' week · +'+promo.rate+' PT/CR on '+cr(Math.min(remaining,d.price)):'Weekly bonus used up')+'</div>':'');
}
// Use the same row as checkout on a throwaway copy. Show the printed rate only,
// never the numeric reward, and keep split rates distinct. Practice teaches
// discovery by tapping, so it still waits for the player's selection.
function printedRate(prior,line){
 const row=transact(copy({...prior,completed:undefined}),line);
 const [base]=effectTerms(row);
 return base.includes(' on ')?base.split(' on ')[0]+' · split':base;
}
function tender(name,d,prior,can,current){
 const chosen=name===queued.card,offer=!queued.free&&offerMatches(prior,d,name);
 const rate=queued.free?'0 CR':can&&!inGuide?printedRate(prior,{...queued,card:name,dip:null}):'';
 const label=['Pay with '+name,rate,chosen?'selected':'',current?'current':'',offer?'weekly offer':''].filter(Boolean);
 return '<button type="button" data-do="choose:'+name+'" aria-pressed="'+chosen+'" aria-label="'+label.join(' · ')+
  '" style="--stripe:'+color(name)+'" class="tender '+(chosen?'selected':'')+'">'+
  '<span class="tender-head">'+chipcard(name)+(chosen?ic('check'):current?small('Current'):'')+'</span>'+
  cardName(name)+(rate?'<span class="printed-rate">'+rate+'</span>':'')+
  (name==='Seasonal'?'<span class="tender-rate">Featured · '+(d.cat===prior.cal[prior.week-1].cat&&rate?cats[d.cat]:cardTag(name,prior))+'</span>':'')+
  (offer?offerSeal(name,'Offer'):'')+'</button>';
}
function dealModal(id,i=-1,again=false){
 const state=inGuide?practiceModel(guide).s:s;
 if(!again)queued={...(i>=0?state.cart[i]:{}),id,i,card:null,v:i>=0&&state.cart[i].v};
 const list=state.cart.slice(),pos=i<0?list.length:i;
 const prior=preview(state,list.slice(0,pos)).next;
 if(i>=0)list.splice(i,1);
 // Editing changes the card, never the item or its price. A later row
 // may depend on this row's cashback, so check funds at this position.
 const available=prior,review=inGuide?'learn:review':'cart';
 if(!findDeal(available,id).stock){
  dialog(dealName(d),'<p>'+(d.stock?'All remaining copies are in your cart.':'Sold out for this week.')+'</p>',btn('close','Back')+(d.stock?btn(review,'Review cart','yellow big'):''));
  return;
 }
 const original=findDeal(available,id);
 const d={...original,...chargeFor(original,queued)};
 const can=d.charge<=spendingPower(available),c=queued.card;
 const balance=i>=0?preview(state).next.credits:prior.credits-d.charge+
  (earnsLoyalty(prior,d,loyalty(prior,d.shop))?(merchants[d.shop].cashback||0):0);
 const after=copy(prior);
 const r=c&&can?transact(after,queued):null;
 const picker='<div class="choose-label">'+(inGuide?'Choose a card to see its effects':'Pay with')+'</div><div class="tenders">'+
  state.wallet.map(name=>tender(name,d,prior,can,i>=0&&state.cart[i].card===name)).join('')+'</div>';
 const rules=c?'<details class="details terms"><summary>'+(c==='Signature'?'Signature partners & stamps':c==='Trio'?'How to earn the 6,000 pt bonus':c+(weeklyOffer(prior,c)?' rules & offers':' rules'))+'</summary><div class="col">'+small('Progress before this purchase')+cardRules(c,prior)+'</div></details>':'';
 let submit=btn('add',ic('cart')+(i<0?'Add to cart':'Update cart'),'yellow big',!can||!r);
 if(i<0&&can&&!inGuide&&quickAdd.enabled&&!queued.pair&&!queued.fake&&!queued.scale&&!queued.dip)submit='<span class="quick-submit" data-quick-id="'+id+'">'+submit+'</span>';
 dialog(i<0?'Choose payment':'Edit purchase',paymentOffer(d,prior,r)+
  (!can?'<div class="warn">Short by '+cr(d.charge-spendingPower(available))+'. Remove an item or choose a cheaper deal.</div>':'')+picker+
  (can&&balance<0?small('Overdraft · '+cr(-balance)+' owed at next payday'):'')+
  paymentPerks(state,original)+
  (queued.fake?small('Earn on '+cr(d.price)):queued.scale?small(d.qty+' units · One purchase'):queued.free?small('BOGO · Stamps only'):'' )+
  (!queued.free&&state.voucher>list.filter(a=>a.v).length?btn('voucher',perkArt('voucher')+(queued.v?'Voucher applied · Remove':'Apply 1.5× voucher'),queued.v?'mint':''):'')+
  (r?effectPreview(r,prior,after)+(i>=0?changedAssignments(state,queued):'')+rules:''),
  btn(i<0||inGuide?'close':review,i<0?'Cancel':'Back')+submit,again);
 if(again){
  panel.querySelector(queued.card?'.tender.selected':'[data-do="voucher"]')?.focus({preventScroll:true});
  const effects=panel.querySelector('.effects');
  if(effects){
   const overlap=effects.getBoundingClientRect().bottom-panel.querySelector('.dfoot').getBoundingClientRect().top;
   const room=panel.querySelector('.tenders').getBoundingClientRect().top-panel.querySelector('.dhead').getBoundingClientRect().bottom;
   if(overlap>0)panel.scrollTop+=Math.max(0,Math.min(room-7,overlap+8));
  }
 }
}
// Translate scorer terms only. Numeric contributions belong exclusively to receipts.
function effectTerms(r){
 const terms=[];
 if(r.applied?.includes('bogo'))return ['BOGO · 0 CR'];
 for(const [key,value] of r.details){
  const base=key.match(/ · ([\d.]+)× on ([\d,]+)$/);
  if(base){
   const split=r.details[1]?.[0].startsWith('Remaining credits');
   terms.push(base[1]+' PT/CR'+(split?' on '+base[2]+' CR · 2 PT/CR on the rest':''));
  }else if(typeof value==='string'){
   terms.push(value+' '+(key.includes(' loyalty')?merchName(r.shop)+' loyalty'+(key.includes('Companion')?' + Companion':''):key));
  }else if(key==='Coupon Club'||key==='Loyalty Plus')terms.push(key+' · +'+pts(value));
  else if(key.includes('exclusive'))terms.push(offerSeal(key.split(' exclusive')[0],'Weekly offer'));
  else if(key.includes('three categories'))terms.push('Trio bonus unlocked');
  else if(key.includes('week ·'))terms.push(key.replace(' on ',' PT/CR on ')+' CR');
  else if(key.endsWith('/cr'))terms.push(key.replace(' mod ·',' boost ·').replace('/cr',' PT/CR'));
 }
 return terms;
}
function effectMark(text){
 if(text.includes('offer-seal'))return '';
 const mark=text.includes('week ·')?'tag':text.includes('voucher')?'ticket':
  /loyalty|ready/.test(text)?'gift':text.includes('Crown')?'crown':
  text.includes('Trio')?'triple':text.includes('status')?'gem':text.includes('boost')?'growth':'wallet';
 return ic(mark);
}
function tokens(terms){
 return '<div class="cart-clues">'+terms.map(t=>'<span class="'+(t.startsWith('×')?'factor':'')+'">'+effectMark(t)+t+'</span>').join('')+'</div>';
}
function progressClues(r,prior,after){
 const c=r.card,a=prior.u,b=after.u,cat=merchants[r.shop].cat,notes=[];
 const used=(label,posted)=>notes.push(label+(posted?' already used':' reserved earlier in cart'));
 if(r.shared)notes.push('Ambassador · +1 stamp at '+r.shared.map(merchName).join(', '));
 const settled=inGuide?practiceModel(guide).s:s;
 if(weeklyOffer(prior,c)?.cat===cat&&a.offers.includes(c))used('Weekly offer',settled.u.offers.includes(c));
 if(c==='Trio'){
  const count=u=>Object.keys(u.marks).length;
  if(a.diverse)used('Trio bonus',settled.u.diverse);
  else notes.push('Trio · '+count(a)+'/3 → '+count(b)+'/3 categories'+(a.marks[cat]?' · already counted':''));
 }
 if(c==='Seasonal'&&a.season!==b.season)notes.push('Seasonal · '+cardProgress(c,after)+' after this purchase');
 if(cat===prior.cal[prior.week-1].cat&&a.cap===PROMO_CAP)used('Weekly promotion cap',settled.u.cap===PROMO_CAP);
 if(c==='Summit'&&!b.summit)notes.push('Big buy needs 2,500 CR');
 if(has(prior,'Crown')&&!b.crown&&(c==='Crown'||b.used.length!==a.used.length))
  notes.push('Crown · '+Math.min(2,b.used.length)+'/2 setup cards after this purchase. '+(b.used.length>=2?'Next Crown purchase of 3,000 CR or more qualifies.':'Use two different cards for at least 500 CR each.'));
 for(const [card,key,label] of [['Summit','summit','Big buy'],['Crown','crown','Crown sequence'],['Companion','companion','Companion ×2.5']]){
  if(c===card&&a[key])used(label,settled.u[key]);
 }
 if(c==='Signature'&&partner(prior,r.shop)&&a.partner&&!r.stamps.spent)used('Extra stamp',settled.u.partner);
 return notes;
}
function effectPreview(r,prior,after){
 const simple=inGuide&&prior.week===1;
 const notes=simple?[]:progressClues(r,prior,after);
 if(r.cashback||r.vip||merchants[r.shop].flyer&&!r.stamps.spent)notes.push(r.note);
 else if(merchants[r.shop].bulk&&!r.stamps.spent)notes.push(r.note);
 else if(!simple&&!r.stamps.spent&&!merchants[r.shop].plain){
  const a=loyaltyRule(r.shop,prior),delta=r.stamps.count-loyalty(prior,r.shop).count;
  notes.unshift('<span class="stampstat">'+punches(r.shop,r.stamps.count,false,prior)+' '+(a.spend?money(r.stamps.count)+' / '+merchantGoal(r.shop,prior):'+'+delta+' stamp'+(delta===1?'':'s'))+
   (r.stamps.extra?(delta===2?' · Signature extra':' · extra stamp used, only one fits'):'')+
   (r.stamps.count===a.goal?' · next '+merchName(r.shop)+' purchase earns ×'+loyaltyFactor(r.shop):'')+'</span>');
 }
 return '<div class="ticket effects col" role="status"><b class="effect-title">'+chipcard(r.card)+' '+r.card+(r.second?' + '+r.second:'')+' effects</b>'+tokens(effectTerms(r))+notes.map(t=>small(t)).join('')+'</div>';
}
