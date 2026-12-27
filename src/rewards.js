// One quote at a time. Always replay the purchases above the edited line first.
const merchantGoal=m=>money(merchants[m].goal)+(merchants[m].spend?' cr':' stamps');
function loyaltyText(x,m){
 const {count,spent}=loyalty(x,m),a=merchants[m];
 if(spent)return 'Loyalty used this month';
 if(count>=a.goal)return 'Your next '+merchName(m)+' purchase earns double points.';
 return money(count)+' / '+merchantGoal(m);
}
function stampRule(m){
 return (merchants[m].spend?'Spend '+merchantGoal(m):'Collect '+merchantGoal(m))+' at '+merchName(m)+'. The next purchase there earns double points, once per month.';
}
function stampTrack(x,m){
 const {count,spent}=loyalty(x,m),a=merchants[m];
 if(a.spend)return '';
 return '<span class="punches" aria-hidden="true">'+Array.from({length:a.goal},(_,i)=>'<i class="'+(spent?'spent':i<count?'filled':'')+'">'+(i<count?ic('check'):'')+'</i>').join('')+'</span>';
}
function stampForecast(cart,m){
 const x=cart.next,{count,spent}=loyalty(x,m);
 const use=cart.rows.find(r=>r.shop===m&&r.note.includes('redeemed'));
 if(use)return 'In this order, <b>'+use.kind+'</b> earns double points. That uses your one '+merchName(m)+' reward for the month.';
 if(spent)return 'You’ve used this month’s '+merchName(m)+' reward.';
 if(count>=merchants[m].goal)return 'Your next '+merchName(m)+' purchase earns <b>double points</b> with any card.';
 if(count)return 'One more stay fills your stamp card. The stay after that earns double points.';
 return 'Earn one stamp per stay. Signature adds a second stamp on your first partner stay this week.';
}
function trioTrack(x){
 const count=Object.keys(x.u.marks).length;
 return row('<b>Trio</b> · '+(x.u.diverse?'Monthly bonus':count+' / 3 categories'),
 '<span class="three-mark" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(count>i?'marked':'')+'"></i>').join('')+'</span>')+
 small(count?Object.keys(x.u.marks).map(i=>cats[i]).join(' · '):'Earn 6,000 points for 3 different categories this month.');
}
function partnerList(x){
 return '<div class="partners col"><h3>'+heart+' Signature partners</h3>'+
 partners.map(m=>{
  const examples=catalog.filter(d=>d[2]===m);
  return '<div class="row">'+thumb(examples[0][0])+'<div class="grow">'+merchantSign(m)+' · '+cats[merchants[m].cat]+
   small(examples.map(d=>findDeal(x,d[0])?.title||d[1]).join(' · '))+
   '<div class="stampstat">'+stampTrack(x,m)+loyaltyText(x,m)+'</div></div></div>';
 }).join('')+'<p>Each purchase earns a stamp. Fill a row, then your <b>next</b> purchase at that merchant earns double points. Once per merchant this month.</p></div>';
}
function categoryProgress(x){
 const {marks,diverse}=x.u;
 const posted=(inGuide?practiceModel(guide).balance:s).u.diverse;
 const status=diverse?(posted?'Monthly bonus earned':'Bonus in this cart'):Object.keys(marks).length===3?'Pay with Trio to collect your bonus':cardProgress('Trio',x);
 return '<div class="targets"><b>'+status+'</b>'+
  cats.map((name,i)=>row(name,marks[i]?ic('check')+' Counted':diverse?'—':'Open',marks[i]?'good':'')).join('')+'</div>';
}
function cardRules(c,x,showFace=false){
 const a=x.exclusive[c];
 return (showFace?cardSheet(c,x):cardTerms(c,x))+
  (c==='Signature'?partnerList(x):c==='Trio'?categoryProgress(x):'')+
  (c==='Crown'?small('Setup cards this week · '+(x.u.used.join(', ')||'None')):'')+
  (c!=='Trio'?'<b>'+cardProgress(c,x)+'</b>':'')+
  (a.cat>=0?'<div class="subtle"><b>Weekly card offer</b><p>'+exclusive(c,x)+(x.u.offers.includes(c)?'.':' on '+c+'.')+'</p></div>':'');
}
function viewCard(c){
 const state=inGuide?practiceModel(guide).s:s;
 const x=preview(state).next;
 dialog(c,(state.cart.length?small('Progress includes your cart.'):'')+cardRules(c,x,true),
 btn('close','Done','big fit')+(!inGuide&&['Exchange','Dividend'].includes(c)&&state.phase==='shop'?btn('exchange','Exchange','mint'):''));
}
// Read the same scoring lines used by the ledger, including older saved receipts.
function rewardLabel(r,k,n){
 const category=cats[merchants[r.shop]?.cat]||'';
 const base=k.match(/ · ([\d.]+)× on ([0-9,]+)$/);
 if(base){
  const why=r.card==='Signature'&&partner(r.shop)?'Partner':r.card==='Trio'&&+base[1]===3?category:r.card;
  return why+' · '+base[1]+' pts/cr on '+base[2]+' cr';
 }
 if(k.startsWith('World tour'))return 'World tour · +2 pts/cr';
 if(k.startsWith('Resort week'))return 'Resort week · loyalty bonus';
 if(k.startsWith('Remaining credits'))return '2 pts/cr on the last '+cr(n/2);
 if(k.includes(' mod ·'))return 'Card boost · +'+(n/-r.cr)+' per credit';
 if(k.includes(' status ·'))return cards[r.card].family+' status · +'+(n/-r.cr)+' per credit';
 const promo=k.match(/week · \+(\d+) on ([0-9,]+)/);
 if(promo)return category+' · +'+promo[1]+' per credit on '+promo[2]+' cr';
 if(k.includes('exclusive'))return r.card+' · First '+category.toLowerCase()+' purchase this week';
 if(k.includes('three categories'))return 'Trio · 3 categories this month';
 if(k.includes(' loyalty'))return merchName(r.shop)+' loyalty'+(k.includes('Companion')?' + Companion':'');
 if(k==='Crown sequence')return 'Crown · 2 cards used first';
 return k;
}
function rewardNote(r,previewing=false){
 if(!r.note)return '';
 const name=merchName(r.shop),a=merchants[r.shop],unit=a.spend?'spending goal':'stamp card';
 if(r.note.includes('redeemed'))return previewing?'This uses your '+name+' reward for the month.':'You used this month’s '+name+' reward.';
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
 return '<div class="steps">'+r.details.map(([k,n])=>{
  const before=running,flat=typeof n==='number';
  running=flat?running+n:Math.round(running*Number(n.slice(1)));
  return row(rewardLabel(r,k,n)+(flat?'':' <b>'+n+'</b>'),ptChip('+'+pts(running-before)),flat?'':'mult-line')
 }).join('')+(showNote&&r.note?small(rewardNote(r)):'')+'</div>';
}
function paymentOffer(d,prior,receipt){
 const l=loyalty(prior,d.shop);
 const due=!l.spent&&l.count>=merchants[d.shop].goal;
 const promo=prior.cal[prior.week-1],remaining=PROMO_CAP-prior.u.cap;
 const factor=receipt?.details.find(([key])=>key.includes(' loyalty'))?.[1]||'×2';
 const intro=due?'Loyalty reward':l.spent?'Loyalty used this month':loyaltyText(prior,d.shop);
 return '<div class="row buyhead">'+thumb(d.id)+'<div class="grow"><h3>'+dealName(d)+'</h3>'+small(merchantSign(d.shop)+' · '+cats[d.cat])+'</div><b>'+cr(d.price)+'</b></div>'+
  (inGuide&&prior.week===1?'':'<details class="details terms"><summary>'+intro+(due?' · '+factor:'')+'</summary><p>'+stampRule(d.shop)+'</p>'+
  (merchants[d.shop].spend?'':'<p>Earn 1 stamp per item. Stamps carry over between weeks.</p>')+'</details>')+
  (promo.cat===d.cat?'<div class="salehint">'+(remaining?cats[d.cat]+' week · +'+promo.rate+' pts per credit on '+cr(Math.min(remaining,d.price))+' of this purchase.':'You’ve used the full '+cr(PROMO_CAP)+' promotion this week.')+'</div>':'');
}
function dealModal(id,i=-1,again=false){
 const state=inGuide?practiceModel(guide).s:s;
 if(!again)queued={id,i,card:null,v:i>=0&&state.cart[i].v};
 const d=findDeal(state,id),list=state.cart.slice(),pos=i<0?list.length:i;
 const prior=preview(state,list.slice(0,pos)).next;
 if(i>=0)list.splice(i,1);
 const available=preview(state,list).next,review=inGuide?'learn:review':'cart';
 if(!findDeal(available,id).stock){
  dialog(dealName(d),'<p>'+(d.stock?'All remaining copies are in your cart.':'Sold out for this week.')+'</p>',btn('close','Back')+(d.stock?btn(review,'Review cart','yellow big'):''));
  return;
 }
 const can=d.price<=available.credits,c=queued.card;
 const after=copy(prior);
 if(!can)after.credits+=d.price;
 const r=c?transact(after,queued):null;
 const picker='<div class="choose-label">'+(c?'Pay with':'Tap a card to see its reward')+'</div><div class="tenders">'+state.wallet.map(name=>
  btn('choose:'+name,chipcard(name)+cardName(name)+(name===c?ic('check'):i>=0&&state.cart[i].card===name?small('Current'):''),
   'tender '+(name===c?'selected':''),false,'Pay with '+name)).join('')+'</div>';
 const rules=c?'<details class="details terms"><summary>'+(c==='Signature'?'Signature partners & stamps':c==='Trio'?'How to earn the 6,000 pt bonus':c+' rules & offers')+'</summary><div class="col">'+small('Progress before this purchase')+cardRules(c,prior)+'</div></details>':'';
 let clue='';
 if(c==='Trio'&&!prior.u.diverse){
  const count=Object.keys(after.u.marks).length;
  clue=after.u.diverse?'This purchase earns the monthly Trio bonus.':
   'Trio · '+count+' / 3 categories this month. '+(prior.u.marks[d.cat]?cats[d.cat]+' already counts. ':'')+
   (3-count===1?'One more category':'Two more categories')+' to earn 6,000 bonus points.';
 }
 if(c==='Signature'&&partner(d.shop)&&!prior.u.partner&&after.u.partner)clue=loyalty(prior,d.shop).count+1<merchants[d.shop].goal?'Signature adds a free stamp to your first eligible partner purchase this week.':'Only one stamp fits. The extra Signature stamp won’t carry over.';
 if(c==='Trio'&&prior.u.diverse)clue='Your Trio bonus is already used for this month.';
 if(c==='Crown'&&!prior.u.crown&&!after.u.crown)clue=prior.u.used.length<2?'Pay at least 500 cr each with two different cards first. '+prior.u.used.length+' of 2 ready.':'Spend at least 3,000 cr on Crown to trigger ×1.5.';
 if(c&&prior.trip==='tour'&&prior.u.last&&!qualifiesTour(prior,c,d.cat))clue+=(clue?' ':'')+'For the tour bonus, change both card and category from '+prior.u.last.card+' on '+cats[prior.u.last.cat]+'.';
 if(c&&r.note&&!merchants[r.shop].spend&&!r.stamps.spent)clue='<div class="stampstat">'+merchantSign(d.shop)+stampTrack(after,d.shop)+'</div>'+clue;
 const simple=inGuide&&prior.week===1;
 let outcome=r&&r.note?rewardNote(r,true):'';
 if(simple){clue='';outcome=''}
 if(c==='Signature'&&d.shop==='Evergreen'&&r.stamps.extra&&loyalty(prior,d.shop).count===0){
  clue='<div class="stampstat">'+merchantSign(d.shop)+stampTrack(after,d.shop)+'</div>';
  outcome='Book with Signature to fill both stamps. Your next Evergreen stay earns double points with any card.';
 }
 dialog(i<0?'Choose payment':'Edit purchase',paymentOffer(d,prior,r)+
  (!can?'<div class="warn">Short by '+cr(d.price-available.credits)+'. Remove an item or choose a cheaper deal.</div>':'')+picker+
  (state.voucher>list.filter(a=>a.v).length?btn('voucher',ic('gift')+(queued.v?'Voucher applied · Remove':'Apply 1.5× voucher'),queued.v?'mint':''):'')+
  (r?'<div class="ticket quote col" role="status">'+(r.details.length===1?
    row('<b>'+rewardLabel(r,...r.details[0])+'</b>',ptChip(pts(r.pts))):
    breakdown(r,false)+row('<b>Total reward</b>',ptChip(pts(r.pts)),'ticketfoot'))+
   (clue?'<div class="quoteclue">'+clue+'</div>':'')+(outcome?small(outcome):'')+'</div>'+rules:''),
  btn(i<0||inGuide?'close':review,i<0?'Cancel':'Back')+btn('add',i<0?'Add to cart':'Update cart','yellow big',!can||!r),again);
 if(again){
  panel.querySelector(queued.card?'.tender.selected':'[data-do="voucher"]')?.focus({preventScroll:true});
  const quote=panel.querySelector('.quote');
  if(quote){
   const overlap=quote.getBoundingClientRect().bottom-panel.querySelector('.dfoot').getBoundingClientRect().top;
   const room=panel.querySelector('.tenders').getBoundingClientRect().top-panel.querySelector('.dhead').getBoundingClientRect().bottom;
   if(overlap>0)panel.scrollTop+=Math.max(0,Math.min(room-7,overlap+8));
  }
 }
}
