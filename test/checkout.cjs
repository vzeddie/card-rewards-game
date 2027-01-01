// Exercise the packaged UI with an isolated practice month and an ordinary run.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const code=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const data=new Map();
const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const element={querySelector:()=>null,showModal(){this.open=true},close(){this.open=false}};
const elements={scenery:{dataset:{},style:{setProperty(){}}},'starter-options':{},seed:{value:'DRAFT8'},app:{...element,querySelectorAll:()=>[],querySelector:()=>({focus(){}})},panel:{...element,querySelector:sel=>sel==='[data-do="start"]'?{}:null},notice:{}};
const document={body:{style:{setProperty(){}}},getElementById:id=>elements[id],addEventListener(){},createTreeWalker:()=>({nextNode:()=>false})};
const window={location:{reload(){}},scrollTo(){},addEventListener(){}};
const context=vm.createContext({checkPaper,localStorage,document,window,NodeFilter:{},setTimeout(){},clearTimeout(){},assert});
new vm.Script(code).runInContext(context);
const samples=vm.runInContext(String.raw`(()=>{
 // Reproduce pre-rotation saves whose cart tests require specific items together.
 const fullShelf=(seed,wallet,trip,mode,ids,campaign)=>newRun(seed,wallet,trip,mode,ids,campaign,6);
 const classicRun=(seed,wallet,trip,mode)=>newRun(seed,wallet,trip,mode,classicPool);
 const popup=()=>panel.innerHTML;
 // Follow the Passport and the postcard rotation, including later cycles.
 const layer=$('scenery');
 for(const trip of itinerary){
  scenery.update({trip});
  assert.equal(layer.dataset.kind,trip);
  assert.match(layer.innerHTML,/id="trip-poster"/);
  if(['tour','rail','island'].includes(trip))assert.match(scenery.panel({trip},'vista'),/#trip-poster/);
 }
 const views=['lagoon','alpine','blossom','aurora','orbit','moon'];
 assert.equal(views.length,vacationViews.length);
 views.forEach((kind,i)=>{
  const trip={trip:'vacation',vacation:6+i};
  scenery.update(trip);
  assert.equal(layer.dataset.kind,kind);
  const first=layer.innerHTML;
  layer.innerHTML='untouched';
  scenery.update(trip);
  assert.equal(layer.innerHTML,'untouched');
  scenery.update({...trip,vacation:trip.vacation+views.length});
  assert.equal(layer.dataset.kind,kind);
  assert.notEqual(layer.innerHTML,first);
  scenery.update(trip);
  assert.equal(layer.innerHTML,first);
 });
 scenery.update(s);
 const noChoice=()=>{
  assert.doesNotMatch(popup(),/ticket effects|ticket quote|tender selected/);
  assert.match(popup(),/data-do="add" disabled/);
 };
 assert.equal(new Set(names.map(color)).size,10);
 assert.equal(new Set(names.map(c=>cardMarks[c])).size,10);
 assert(names.every(c=>paths[cardMarks[c]]&&offerSeal(c).includes(c)));
 assert(!checkpoints(practiceModel(guide)).flat().join(' ').includes('market haul'));
 assert(names.every(c=>labelParts('Use '+c+' now.').some(x=>x.cls==='card-mention')));
 // Check that the same rate and individual effect rows appear at each decision.
 for(const c of names){
  const html=cardTerms(c);
  if(c==='Signature'){
   assert(html.includes('4 PT/CR at '+partnerNames(s)));
   assert(!html.includes('at two partners'));continue;
  }
  if(c==='Seasonal'){
   assert(html.includes('5 PT/CR on the first 2,000 cr in '+cats[s.cal[0].cat]));
   assert(html.includes('2 PT/CR otherwise.'));
   assert.equal((html.match(/2,000 cr/g)||[]).length,1);
   assert(cardSheet(c).includes(html));
   continue;
  }
  assert(html.startsWith('<span class="card-terms"><span class="card-rate">'+cards[c].rate+'</span>'));
  assert.match(cards[c].rate,/^[2-6] PT\/CR/);
  assert(cards[c].effects.length>0);
  for(const effect of cards[c].effects)assert(html.includes('<span class="card-perk">'+effect+'</span>'));
  assert(cardSheet(c).includes(html));
 }
 // A progress line must add information rather than echoing a static rule.
 {
  const status=newRun('COPY',['Trio','Crown','Exchange','Ambassador','Summit'],'cruise','custom',rewardIds);
  const between={...status,phase:'upgrade'};
  for(const c of allNames){
   const detail=cardRules(c,between,true);
   assert(!/undefined|NaN/.test(detail),c);
   if(specialRates[c]){
    assert.equal(cardProgress(c,between),'',c);
    assert.match(cardProgress(c,status),/eligible deal/);
    assert(!detail.includes(cards[c].tag),c);
   }
  }
  assert.equal(cardProgress('Ambassador',status),'');
  assert.equal(cardProgress('Summit',status),'Ready');
  assert.equal(cardProgress('Exchange',status),'');
  status.wallet.push('Dividend');
  assert.equal(cardProgress('Exchange',status),'3,500 cr with Dividend');
  assert.equal(cardProgress('Dividend',status),'3,500 cr per exchange');
  status.u.used=['Trio'];
  const crown=cardRules('Crown',status,true);
  assert.match(crown,/1 \/ 2 setup cards · Trio/);
  assert.equal((crown.match(/Trio/g)||[]).length,1);
  assert.equal((crown.match(/Weekly offer/g)||[]).length,1);
  status.u.used.push('Crown');assert.equal(cardProgress('Crown',status),'Ready');
  status.u.crown=true;assert.equal(cardProgress('Crown',status),'Sequence used');
  assert.equal(cardProgress('Crown',between),'');
  assert.equal(labelParts('500+ CR')[0].text,'500+ CR');
 }
 const boosted=classicRun('STACK',['Reserve','Trio']);
 boosted.rank.Foundation=1;boosted.bonus.Trio=2;
 assert.equal((cardTerms('Trio',boosted).match(/card-perk good/g)||[]).length,2);
 assert(offerEffect(practiceOffers(practiceModel(guide).s)[0])===cardTerms('Trio'));
 const previousWin=upgradePool({trip:'resort',phase:'done',points:190000,campaign:true});
 assert.equal(nextStop(previousWin),'tour');
 assert.equal(tripOf(upgradePool({trip:'resort',phase:'shop'})).goal,245000);
 assert.equal(tripOf(upgradePool({trip:'cruise',phase:'done'})).goal,150000);
 assert.equal(tripOf(upgradePool({trip:'cruise',phase:'shop'})).goal,140000);
 assert.equal(tripOf(upgradePool({trip:'vacation',vacation:6,phase:'done',finishedGoal:600000})).goal,600000);
 assert.equal(tripOf(upgradePool({trip:'vacation',vacation:6,phase:'shop'})).goal,460000);
 assert.equal(tripOf(upgradePool({trip:'island',totals:[]})).goal,250000);
 assert(!booked(upgradePool({...previousWin,finishedGoal:300000})));
 const pending=fullShelf('OLDVIP',['Trio'],'island');
 pending.u.vip=true;pending.u.last={card:'Trio',cat:1};pending.u.rail=[1];
 pending.cart=[{id:0,card:'Trio',vip:true}];
 pending.points=8000;pending.log.push({pts:8000,details:[['VIP purchase','×2']]});
 const settled=copy(pending.log);
 upgradePool(pending);
 assert(!('vip' in pending.cart[0])&&!pending.u.vip&&!pending.u.rail&&!pending.u.last);
 assert.equal(pending.points,8000);assert.deepEqual(pending.log,settled);
 assert.equal(preview(pending).rows.length,1);
 const prev=newRun('OLD',['Trio','Signature','Exchange']);
 prev.u.marks={};prev.bonus.Trio=1;
 prev.log.push({week:1,card:'Trio',shop:'Noodle'},{week:2,card:'Trio',shop:'Orchard'});
 const legacy=JSON.stringify(prev).replaceAll('Trio','Everyday');
 const migrated=readStored(legacy);
 assert.equal(migrated.bonus.Trio,1);
 assert.equal(migrated.wallet[0],'Trio');
 assert.equal(Object.keys(migrated.u.marks).length,2);
 assert(validPractice(readStored(JSON.stringify(practiceJump(practiceMonth(),4)).replaceAll('Trio','Everyday'))));
 input('card:Signature');assert(popup().includes(cardTerms('Signature',practiceModel(guide).s)));
 for(const label of ['Orchard','Evergreen','0 / 3 stamps','0 / 2 stamps'])assert(popup().includes(label));
 input('learn:deal:0');noChoice();
 input('choose:Signature');assert.match(popup(),/4 PT\/CR/);assert.doesNotMatch(popup(),/8,000 pts/);
 input('learn:restart:2');input('learn:deal:3');noChoice();
 input('choose:Trio');assert.match(popup(),/3 PT\/CR/);assert.match(popup(),/0\/3 → 1\/3/);
 input('choose:Signature');assert.match(popup(),/2 PT\/CR/);assert.doesNotMatch(popup(),/4,000 pts|6,000 pts/);
 input('add');assert.match($('notice').textContent,/Added .*Signature · 1 item/);
 input('learn:review');input('learn:edit:0');noChoice();
 input('choose:Trio');input('add');assert.equal(guide.cart[0].card,'Trio');
 input('learn:restart:3');
 for(const id of [4,5]){input('learn:deal:'+id);input('choose:Signature');input('add')}
 input('learn:review');
 assert.doesNotMatch(app.innerHTML,/Swap stays|from reordering|more than the reverse|learn:swap/);
 const receipt=practiceModel(guide).cart;
 assert.equal(receipt.total,28000);
 assert.doesNotMatch(app.innerHTML,/28,000 pts|24,000 pts|Cart so far|Show math|56,500 pts/);
 assert.match(app.innerHTML,/Unlocks ×2 for #2/);assert.match(app.innerHTML,/Set up by #1/);
 assert.doesNotMatch(app.innerHTML,/grip|Drag |reorder|Swap |Move to/);
 assert.equal((app.innerHTML.match(/learn:remove:/g)||[]).length,2);
 input('learn:remove:0');assert.deepEqual(guide.cart.map(l=>l.id),[5]);
 assert.equal(merchantStatus(practiceModel(guide).cart,'Evergreen').line,-1);
 input('learn:remove:0');assert.equal(guide.stage,'shop');
 assert(validPractice(readStored(localStorage.getItem(guideKey)).month));
 for(const id of [4,5]){input('learn:deal:'+id);input('choose:Signature');input('add')}
 input('learn:review');
 input('learn:undo-last');assert.deepEqual(guide.cart.map(l=>l.id),[4]);
 input('learn:shop');input('learn:deal:5');input('choose:Signature');input('add');input('learn:review');
 assert.deepEqual(cartSequence(receipt.rows).map(a=>a.running),[4000,28000]);
 assert.equal(merchantStatus(receipt,'Evergreen').line,1);
 assert.equal(merchantStatus(receipt,'Evergreen').state,'attached');
 const view=checkoutTrip(receipt,true);assert.equal(view.goal,80000);assert.equal(view.crossing,-1);
 const threshold=checkoutTrip({...receipt,next:{...receipt.next,points:80500}},true);
 assert.equal(threshold.crossing,1);
 checkPaper({...receipt,next:{...receipt.next,points:80500}});
 assert.equal(checkoutTrip({...receipt,next:{...receipt.next,points:108000}},true).crossing,-1);
 assert.equal(checkoutTrip({...receipt,next:{...receipt.next,points:140000}},false).crossing,1);
 assert.match(app.innerHTML,/×2 Evergreen/);assert.match(app.innerHTML,/paid-card/);
 const fill=paymentBeats(receipt.rows[0],2);
 for(const row of receipt.rows)for(const size of [1,10]){
  const beats=paymentBeats(row,size),last=beats.steps.at(-1);
  assert((beats.progress?.at??beats.bankAt)>=last.at+last.ms+1200);
 }
 assert(fill.progress.filled&&fill.bankAt>fill.progress.at);
 assert.equal(paymentBeats(receipt.rows[1],2).progress,null);
 assert.equal(checkoutSteps(receipt.rows[1]).at(-1).factor,2);
 input('learn:pay');assert.equal(guide.stage,'receipt');
 assert.equal(practiceModel(guide).balance.points,56500);
 assert.match(app.innerHTML,/28,000 pts/);assert.match(app.innerHTML,/24,000 pts/);assert.match(app.innerHTML,/4,000 pts/);
 input('learn:restart:4');
 input('learn:deal:3');input('choose:Trio');input('add');
 assert.doesNotMatch(app.innerHTML,/12,000|short|Pay for this cart/);
 input('learn:review');assert.doesNotMatch(app.innerHTML,/12,000 pts/);assert.equal(practiceModel(guide).cart.total,12000);
 // A saved practice cart may need a reversible safety hint in week three.
 const trapped={stage:'cart',cart:[practiceLine(7)],past:[
  {cart:[9,10].map(id=>practiceLine(id)),pick:'card'},
  {cart:[3,3,2,1].map(id=>practiceLine(id)),pick:'raise'}
 ]};
 enterGuide(copy(trapped));assert.match(app.innerHTML,/Show a hint/);
 input('learn:try');assert.equal(guide.cart.length,2);
 input('learn:undo');assert.deepEqual(guide,trapped);
 input('learn:try');input('learn:remove:1');assert.equal(priorPracticeCart,null);
 input('learn:exit');
 assert.match(popup(),/Pick one of three/);assert.match(popup(),/Custom Mode/);
 input('route:tour');
 input('select:Trio');$('seed').value='new-seed';refreshDraft();
 assert.deepEqual(draft.cards,[starterOffers('NEW-SEED')[1]]);assert.equal(draft.seed,'NEW-SEED');
 for(const c of starterOffers('NEW-SEED'))assert($('starter-options').innerHTML.includes(cardTerms(c,undefined,newRun('NEW-SEED'))));
 $('seed').value='DRAFT8';refreshDraft();
 const picks=starterOffers('DRAFT8');
 assert.equal(popup().match(/data-do="select:/g).length,3);
 input('select:Summit');assert.deepEqual(draft.cards,[picks[1]]);assert(panel.open);
 assert.match(popup(),/draft-carousel/);
 assert.equal((popup().match(/class="orbit-card plain"/g)||[]).length,3);
 assert.match(popup(),/Previous card/);assert.match(popup(),/Next card/);
 // Rotate without rebuilding the card nodes. Check the unwrapped path through
 // 2 -> 0, and ensure a reversal reuses the same objects and seed.
 {
  const oldQuery=panel.querySelector;
  const seats=[0,1,2].map(i=>{
   const props={'--turn':i-1};
   return {style:{setProperty(k,v){props[k]=v},getPropertyValue(k){return props[k]}},
    setAttribute(k,v){this[k]=v}};
  });
  const labels=seats.map(()=>({setAttribute(k,v){this[k]=v}})),info=seats.map(()=>({}));
  const deck={dataset:{front:1},querySelectorAll(q){return q==='.orbit-card'?seats:q==='.orbit-tab'?labels:info}};
  const start={};
  panel.querySelector=q=>q==='.draft-carousel'?deck:q==='[data-do="start"]'?start:oldQuery(q);
  const first=copy(s);
  for(const [step,position] of [[1,2],[1,0],[1,1],[-1,0],[-1,2],[1,0]]){
   input('spin:'+step);
   assert.equal(Number(deck.dataset.front),position);
   assert.equal(start.textContent,'Start with '+picks[position]);
   assert.deepEqual(draft.cards,[picks[position]]);
   for(const [i,node] of seats.entries()){
    assert.equal(wrapCard(node.style.getPropertyValue('--turn')),wrapCard(i-position));
    assert.equal(node['aria-pressed'],i===position);
    assert.equal(labels[i]['aria-pressed'],i===position);
    assert.equal(info[i].hidden,i!==position);
   }
  }
  assert.deepEqual(s,first);
  panel.querySelector=oldQuery;
 }
 input('select:'+picks[1]);input('select:Trio');input('start');
 assert.deepEqual(s.wallet,['Trio']);assert.equal(s.credits,5000);
 assert.equal(s.mode,'draft');assert.equal(s.trip,'tour');assert.equal(s.seed,'DRAFT8');
 const firstMonth=copy(s);
 const savedBefore=localStorage.getItem(storage);
 input('new');assert.match(popup(),/Abandon this run/);assert.doesNotMatch(popup(),/starter-options/);
 input('close');assert.deepEqual(s,firstMonth);assert.equal(localStorage.getItem(storage),savedBefore);
 input('new');input('abandon:passport');assert.match(popup(),/draft-carousel/);
 input('select:Trio');input('close');assert.deepEqual(s,firstMonth);assert.equal(localStorage.getItem(storage),savedBefore);
 input('item:30');input('choose:Trio');input('add');input('cart');input('pay');
 input('finish');
 const shopHTML=app.innerHTML;
 for(const offer of upgrades(s).filter(o=>o.c))assert(shopHTML.includes(cardTerms(offer.c,s))&&shopHTML.includes(carouselFace(offer.c)));
 assert.match(shopHTML,/Week 1 Complete!.*Choose your upgrades for the next week/);
 assert(shopHTML.includes('Week 2 · '+cats[s.cal[1].cat]+' +'+s.cal[1].rate+' PT/CR'));
 assert.equal(shopHTML.match(/data-do="skip"/g).length,1);
 assert(shopHTML.includes('Week 2 budget · '+cr(s.credits+income(s))));
 assert(shopHTML.indexOf('data-do="upgrade:1"')<shopHTML.indexOf('data-do="reveal"'));
 assert(shopHTML.indexOf('data-do="reveal"')<shopHTML.indexOf('data-do="upgrade:2"'));
 assert(shopHTML.indexOf('data-do="upgrade:4"')<shopHTML.indexOf('Week 2 budget'));
 assert(shopHTML.indexOf('Week 2 budget')<shopHTML.indexOf('Start Week 2'));
 const beforeInspect=copy(s);
 input('new');assert.match(popup(),/Abandon this run/);input('close');assert.deepEqual(s,beforeInspect);
 input('destination:tour');assert.match(popup(),/abandon:tour/);input('close');assert.deepEqual(s,beforeInspect);
 input('inspect-upgrade:1');assert(popup().includes(cardSheet(upgrades(s)[1].c,s)));input('close');
 assert.deepEqual(s,beforeInspect);
 assert(canReveal(s));assert.match(shopHTML,/One free reveal each week/);
 assert.equal((shopHTML.match(/data-upgrade="2"/g)||[]).length,1);
 assert.match(shopHTML,/shop-carousel/);assert.match(shopHTML,/mystery-face/);
 const free=copy(s);input('focus-card:2');assert.deepEqual(s,free);
 assert.equal(shopFront,2);input('reveal');input('reveal');
 assert.doesNotMatch(app.innerHTML,/mystery-face/);
 assert(app.innerHTML.includes(carouselFace(upgrades(s)[2].c)));
 assert.deepEqual(s,{...free,revealWeek:1});assert.match(app.innerHTML,/Revealed this week/);
 assert(!app.innerHTML.includes('data-do="reveal"'));
 assert(app.innerHTML.indexOf('data-do="upgrade:2"')<app.innerHTML.indexOf('Other upgrades'));
 const offers=upgrades(s);s=loadSave();assert.deepEqual(upgrades(s),offers);
 input('tab:cal');input('tab:gift');assert(!canReveal(s));
 for(const w of [2,3]){
  input('skip');input('next');assert(!canReveal(s));input('finish');assert(canReveal(s));
  assert.match(app.innerHTML,/data-do="reveal" >/);input('reveal');s=loadSave();
  assert.equal(s.revealWeek,w);assert(!canReveal(s));assert.equal(upgrades(s).filter(u=>u.c).length,3);
 }
 input('replay');assert.deepEqual(s,firstMonth);
 for(const id of [5,1]){input('item:'+id);input('choose:Trio');input('add')}
 input('cart');input('pay');input('finish');input('reveal');
 const priceBefore=s.points,extra=upgrades(s)[2].c;
 assert(priceBefore>=4000);
 input('upgrade:2');assert.match(popup(),/data-do="buy:2"/);input('buy:2');
 assert.equal(s.week,1);assert.equal(s.points,priceBefore-4000);assert(s.wallet.includes(extra));
 assert.match(app.innerHTML,/Purchased/);assert.doesNotMatch(app.innerHTML,/data-do="upgrade:2"/);
 s=loadSave();assert(upgrades(s)[2].sold);
 input('upgrade:0');input('buy:0');assert.equal(s.wallet.length,3);
 assert(app.innerHTML.includes('Week 2 budget · '+cr(s.credits+income(s))));
 assert.equal(s.week,1);input('skip');input('next');assert.equal(s.week,2);
 assert.equal(s.phase,'shop');assert(!canReveal(s));
 input('new');input('abandon:passport');input('mode:custom');assert.match(popup(),/Choose any three/);
 for(const c of s.starters)input('select:'+c);
 for(const c of ['Trio','Signature','Exchange'])input('select:'+c);
 input('start');assert.equal(s.mode,'custom');assert.deepEqual(s.starters,['Trio','Signature','Exchange']);
 s.mode='draft';save();s=loadSave();assert.equal(s.mode,'custom');
 input('replay');assert.deepEqual(s.starters,['Trio','Signature','Exchange']);
 delete s.revealWeek;delete s.mode;save();s=loadSave();assert.equal(s.mode,'custom');assert.equal(s.revealWeek,0);
 // A seed preview, partner hearts, payment math and the Week guide must agree.
 input('new');input('abandon:passport');input('mode:custom');$('seed').value='SIG22';refreshDraft();
 assert($('starter-options').innerHTML.includes('4 PT/CR at Noodle Club & Byte Shop'));
 input('start');
 assert.deepEqual(s.signaturePartners,['Noodle','Byte']);
 for(const d of s.deals)assert.equal(isSig(d),['Noodle','Byte'].includes(d.shop));
 input('offers');assert(popup().includes('4 PT/CR at Noodle Club & Byte Shop'));input('close');
 input('card:Signature');assert(popup().includes('Noodle Club & Byte Shop'));input('close');
 const meal=s.deals.find(d=>isSig(d));
 const purchase=preview(s,[{id:meal.id,card:'Signature'}]).rows[0];
 assert.match(rewardLabel(purchase,...purchase.details[0]),/Partner/);
 input('replay');assert.deepEqual(s.signaturePartners,['Noodle','Byte']);
 // Partners are public on an unowned offer and stay the same after purchase.
 s=classicRun('SIG3',['Dividend'],'cruise','draft');input('finish');
 assert.match(app.innerHTML,/4 PT\/CR at Byte Shop & Cloudline/);
 input('upgrade:0');assert.match(popup(),/4 PT\/CR at Byte Shop & Cloudline/);
 input('buy:0');s=loadSave();assert.deepEqual(partnersFor(s),['Byte','Cloudline']);
 input('next');assert.deepEqual(partnersFor(s),['Byte','Cloudline']);
 // Save and replay use the same loyalty units, UI, and Signature pool.
 {
  const prior=s;
  for(const version of [2,3]){
   s=newRun('SIG3',['Trio','Signature','Exchange'],'cruise','custom',[],true,version);
   const legacy=version===2;
   s.cart=[{id:14,card:'Trio',v:false}];save();s=loadSave();
   const cart=preview(s),fare=findDeal(s,14);
   assert.equal(cart.next.loyal.Cloudline.count,legacy?1:fare.price);
   assert.equal(isSig(fare),legacy);
   assert.equal(shelfPass(fare,cart).includes('spend-track'),!legacy);
   assert.equal(stampRule('Pixel'),legacy?'2 stamps → next purchase ×2.':'Spend 1,500 cr → next purchase ×2.');
   assert.equal(stampRule('Byte'),'2 stamps → next purchase ×2.');
   input('loyal:Cloudline');
   const goal=legacy?'2 stamps':'3,000 cr';
   assert.equal(popup().split(goal).length,2);
   assert(popup().includes('next purchase ×2'));
   input('close');input('replay');assert.equal(s.poolVersion,version);
   assert.equal(merchantGoal('Cloudline'),goal);
  }
  s=prior;
 }
 // Shelf operations do not reorder the engine's stock, consume rewards or change the cart.
 {
  const prior=s;
  s=classicRun('SHELF',['Signature','Seasonal','Companion']);delete s.signaturePartners;
  s.cal[0]={cat:2,rate:3};s.credits=20000;
  s.cart=[{id:4,card:'Signature',v:false}];
  const original=copy(s),projected=preview(s);
  assert.equal(merchantStatus(projected,'Evergreen').state,'ready');
  assert.match(product(findDeal(s,5),projected),/pass-cue">×2/);
  for(const mode of ['list','grid']){
   input('layout:'+mode);input('filter:Hotels');
   assert(app.innerHTML.includes('shelves '+mode));
   assert.equal((app.innerHTML.match(/data-deal=/g)||[]).length,s.deals.filter(d=>d.cat===2).length);
   for(const order of [1,-1,0]){
    input('sort');
    const ids=[...app.innerHTML.matchAll(/data-deal="(\d+)"/g)].map(m=>Number(m[1]));
    assert.deepEqual(ids,s.deals.filter(d=>d.cat===2).sort((a,b)=>order*(a.price-b.price)).map(d=>d.id));
   }
   input('filter:All');
  }
  input('item:5');noChoice();
  assert.match(popup(),/Pay with Signature · 4 PT\/CR/);
  assert.match(popup(),/Pay with Seasonal · 5 PT\/CR/);
  assert.match(popup(),/Pay with Companion · 2 PT\/CR/);
  input('choose:Companion');assert.match(popup(),/×2.5 Evergreen loyalty/);input('close');
  assert.deepEqual(s,original);
  s.cart.push({id:5,card:'Companion'});
  assert.match(shelfPass(findDeal(s,4),preview(s)),/attached.*#2/);
  s=checkout(s).next;
  assert.match(shelfPass(findDeal(s,4),preview(s)),/spent.*Used/);
  // Two identical items reserve a bonus for that SKU only.
  s=classicRun('BULK',['Trio']);
  for(const id of [26,27])s.deals.push({id,img:id,cat:0,price:500,stock:4,shop:'Warehouse',title:'Bulk '+id});
  s.cart=[26,26].map(id=>({id,card:'Trio'}));
  assert.match(shelfPass(findDeal(s,26),preview(s)),/pass-cue">×2/);
  assert.match(shelfPass(findDeal(s,27),preview(s)),/0 of 3 identical/);
  input('item:27');assert.match(popup(),/0 \/ 3 identical/);input('close');
  s=prior;render();
 }
 // Preserve the original partners and unpaid purchases of a pre-update save.
 s=classicRun('ROAM');delete s.signaturePartners;s.cart=[{id:4,card:'Signature',v:false}];save();s=loadSave();
 assert(preview(s).rows[0].stamps.extra);
 assert.deepEqual(partnersFor(s),classicPartners);input('replay');
 assert.deepEqual(partnersFor(s),classicPartners);render();
 assert(!panel.open);
 const offerUI=/weekly (card )?offer|match-tags|week-offer|rules & offers|offer used|new card offer|colored ticket|first.purchase offer/i;
 assert.doesNotMatch(app.innerHTML+showWallet(),offerUI);
 const starterSave=s;
 for(const c of names){
  s=newRun('START',[c],'cruise','custom',rewardIds);
  input('tab:shop');assert.doesNotMatch(app.innerHTML+showWallet(),offerUI);
  for(const action of ['offers','help','card:'+c]){
   input(action);assert.doesNotMatch(popup(),offerUI);input('close');
  }
  input('item:30');input('choose:'+c);assert.doesNotMatch(popup(),offerUI);input('close');
 }
 for(const c of allNames.filter(name=>cards[name].weeklyPT)){
  s=newRun('OFFER',['Trio',c],'cruise','custom',rewardIds);
  input('tab:shop');assert.match(app.innerHTML,/weekly offer on/);
  const d=s.deals.find(d=>d.cat===s.exclusive[c].cat);
  const cart=preview(s,[{id:d.id,card:c,v:false}]);
  assert(offerMatches(s,d,c));assert(!offerMatches(cart.next,d,c));
  assert.equal(offerPosition(cart.rows,c),0);assert.equal(offerPosition([],c),-1);
  input('offers');assert.equal((popup().match(/class="week-offer"/g)||[]).length,1);input('close');
  input('help');assert.match(popup(),/weekly card offer/);input('close');
  input('card:Trio');assert.doesNotMatch(popup(),offerUI);input('close');
  input('card:'+c);assert.match(popup(),/Weekly offer/);input('close');
  input('finish');assert.match(app.innerHTML,/Weekly offer/);
  sellCard(s,c);assert.doesNotMatch(showWallet(),offerUI);
 }
 s=starterSave;input('tab:shop');
 input('tab:gift');assert.equal(tab,'shop');assert.doesNotMatch(app.innerHTML,/shop-carousel|data-upgrade=/);
 input('tab:index');for(const c of names)assert(app.innerHTML.includes(cardTerms(c,undefined,null)));input('index-back');
 input('new');input('abandon:passport');input('mode:custom');for(const c of names)assert(popup().includes(cardTerms(c,undefined,newRun(draft.seed))));input('close');
 for(const c of s.wallet)assert(showWallet().includes(cardSheet(c,s)));
 input('item:4');noChoice();input('choose:Signature');input('add');
 input('item:5');noChoice();input('choose:Signature');input('add');
 assert.match($('notice').textContent,/Added .*Signature · 2 items · Loyalty ×2/);
 assert.doesNotMatch($('notice').textContent,/pts|points/);
 assert.doesNotMatch(app.innerHTML,/Projected reward/);
 for(const action of ['help','card:Signature','loyal:Evergreen','offers']){
  input(action);assert.doesNotMatch(popup(),/31,000 pts|Trip balance after payment|Show math/);input('close');
 }
 input('offers');assert.match(popup(),/My cards/);assert.doesNotMatch(popup(),offerUI);input('close');
 input('edit:0');noChoice();input('cart');
 assert.match(app.innerHTML,/Credits left/);
 for(const html of [app.innerHTML,popup()]){
  assert.doesNotMatch(html,/fee-note|Between weeks|New card|Family status|data-upgrade=/);
 }
 assert.doesNotMatch(popup(),/Reordered|from reordering/);
 for(const html of [popup(),app.innerHTML,showWallet(),miniCart(preview(s)),calendar()]){
  assert.doesNotMatch(html,/31,000 pts|Cart so far|Show math|Cart reward|Trip balance after payment/);
 }
 assert.doesNotMatch(popup(),/grip|Drag |positionPicker|reorder/);
 assert.equal((popup().match(/data-do="remove:/g)||[]).length,2);
 assert.equal((app.innerHTML.match(/data-do="sidebar-remove:/g)||[]).length,2);
 input('sidebar-remove:0');assert.equal(s.cart.length,2); // Modal owns the cart.
 input('close');
 for(const invalid of ['-1','2','0:1','01',''])input('sidebar-remove:'+invalid);
 assert.equal(s.cart.length,2);
 input('sidebar-remove:0');assert.deepEqual(s.cart.map(l=>l.id),[5]);
 assert(!panel.open);assert.match(app.innerHTML,/data-do="edit:0"/);
 input('item:4');input('choose:Signature');input('add');
 assert.deepEqual(s.cart.map(l=>l.id),[5,4]);
 input('remove:0');input('item:5');input('choose:Signature');input('add');
 input('undo-last');assert.deepEqual(s.cart.map(l=>l.id),[4]);
 assert.equal(merchantStatus(preview(s),'Evergreen').state,'ready');
 input('item:5');input('choose:Signature');input('add');input('cart');
 assert.equal(merchantStatus(preview(s),'Evergreen').state,'attached');
 assert.match(miniCart(preview(s)),/×2 Evergreen/);
 const beforeEdit=copy(s);
 input('edit:0');input('choose:Trio');
 assert.match(popup(),/#2 Lagoon villa no longer has ×2 Evergreen loyalty/);
 assert.doesNotMatch(popup(),/31,000 pts|Show math/);
 input('close');assert.deepEqual(s,beforeEdit);
 input('edit:0');input('choose:Trio');input('add');
 assert.deepEqual({...s,cart:beforeEdit.cart},beforeEdit);
 assert.deepEqual(s.cart.map(l=>l.id),[4,5]);
 assert.equal(merchantStatus(preview(s),'Evergreen').line,-1);
 input('edit:0');input('choose:Signature');input('add');
 const total=preview(s).total;
 assert(!popup().includes(pts(total)));
 assert.equal(total,31000);input('pay');input('pay');
 assert.deepEqual(loadSave(),s);assert.equal(s.points,total);assert.equal(s.log.filter(r=>r.card).length,2);
 assert(popup().includes(pts(total)));
 assert.match(ledger(),/class="steps"/);
 // Remove occurrences, not products. Replaying changes reservations only.
 const planned=(id,card='Trio',v=false)=>({id,card,v});
 {
  const prior=s;
  assert(allItems.every(([id])=>art[id]&&!spr(id).includes('undefined')));
  s=fullShelf('PERKS30',['Trio','Companion','Jubilee'],'cruise','custom',rewardIds,true);
  const plain=shelfPass(findDeal(s,30),preview(s));
  assert.match(plain,/No perks/);assert.doesNotMatch(plain,/data-do/);
  input('loyal:Skyway');assert.match(popup(),/Frequent Flyer/);assert.match(popup(),/flight-weeks/);input('close');
  s.cart=[planned(26),planned(26)];
  input('item:26');input('choose:Jubilee');
  assert.match(popup(),/6 PT\/CR/);assert.match(popup(),/×2/);input('close');
  s.cart=[planned(35),planned(35,'Jubilee')];save();s=loadSave();
  assert.equal(s.credits,5000);assert.equal(preview(s).cashback,500);
  assert.equal(merchantStatus(preview(s),'Circuit').line,1);
  const originalCart=s.cart;
  input('sidebar-remove:0');
  assert.deepEqual(s.cart,[planned(35,'Jubilee')]);
  assert.equal(preview(s).cashback,0);
  assert.equal(findDeal(preview(s).next,35).stock,findDeal(s,35).stock-1);
  s.cart=originalCart;
  s.cart.push(planned(26),planned(26),planned(26));
  assert.equal(preview(s).next.credits,250);
  input('edit:1');input('choose:Companion');assert.doesNotMatch(popup(),/Short by/);input('add');
  assert.equal(s.cart[1].card,'Companion');assert.equal(preview(s).cashback,500);
  s.cart.length=2;
  input('cart');assert.match(popup(),/Cashback/);input('pay');input('pay');
  assert.equal(s.credits,1900);assert.match(ledger(),/Circuit cashback/);input('close');
  s=prior;save();
 }
 const unchanged=()=>JSON.stringify({...s,cart:[]});
 s=classicRun('ROAM',['Trio','Crown','Signature']);delete s.signaturePartners;s.credits=30000;s.voucher=1;
 s.exclusive.Crown.cat=2;s.cal[0].cat=2;
 findDeal(s,4).stock=3;findDeal(s,5).price=3100;
 s.cart=[planned(4,'Crown',true),planned(4,'Crown'),planned(0,'Signature'),planned(5,'Crown')];
 const original=copy(s),baseline=unchanged();
 input('cart');
 for(const bad of ['','-1','1.2','4','NaN','0:1'])input('remove:'+bad);
 assert.deepEqual(s,original);
 input('edit:0');input('choose:Signature');
 assert.match(popup(),/#2 Alpine cabin now claims Crown weekly offer/);
 input('close');assert.deepEqual(s,original);
 input('edit:0');input('choose:Crown');assert.doesNotMatch(popup(),/Changes to your sequence/);
 input('voucher');input('voucher');input('add');assert(s.cart[0].v);
 input('edit:1');input('choose:Crown');assert.doesNotMatch(popup(),/Apply 1.5× voucher/);
 input('voucher');input('add');assert(!s.cart[1].v);
 assert(preview(s).next.u.crown);
 checkoutPlaying={};input('remove:2');assert.deepEqual(s,original);checkoutPlaying=null;
 input('remove:2');assert(!preview(s).next.u.crown);
 assert.deepEqual(s.cart.map(l=>l.id),[4,4,5]);
 assert.equal(preview(s).next.voucher,0);
 const coverage=rows=>rows[0].details.find(([k])=>k.startsWith('Hotels week'))[0];
 const first=coverage(preview(s).rows);
 input('remove:0');assert.equal(preview(s).next.voucher,1);
 assert.equal(coverage(preview(s).rows),first);
 assert.equal(offerPosition(preview(s).rows,'Crown'),0);
 assert.equal(s.cart[0].v,false);assert.equal(unchanged(),baseline);
 input('remove:1');input('remove:0');input('remove:0');
 assert.match(popup(),/Cart is empty/);assert.equal(unchanged(),baseline);
 s.loyal.Evergreen={count:2,spent:false};s.cart=[planned(4),planned(5)];
 input('remove:0');assert.equal(loyaltyUse(preview(s).rows,'Evergreen'),0);
 assert.equal(s.loyal.Evergreen.spent,false);
 s.phase='upgrade';input('remove:0');assert.equal(s.cart.length,1);
 // A payment preview is derived from actual scorer labels, even at partial caps.
 const effects=(card,trip,setup)=>{
  s=classicRun('ROAM',[card],trip);delete s.signaturePartners;
  const d=findDeal(s,5);
  s.cal[0]={cat:d.cat,rate:3};if(s.exclusive[card])s.exclusive[card].cat=d.cat;
  s.voucher=1;s.credits=10000;
  setup(d);
  const after=copy(s),r=transact(after,{card,id:5,v:true});
  const html=effectPreview(r,s,after);
  assert(!html.includes(pts(r.pts)));
  assert.equal(html.includes('Weekly offer'),!!cards[card].weeklyPT);assert.match(html,/×1.5 Gold voucher/);
  return html;
 };
 const split=effects('Seasonal','tour',()=>{
  s.wallet.push('Navigator');s.u.season=1400;s.u.cap=1200;s.rank.Solstice=1;s.bonus.Seasonal=2;
 });
 for(const part of ['5 PT/CR on 600 CR','2 PT/CR on the rest','Hotels week · +3 PT/CR on 800 CR','Solstice status · +1','Seasonal boost · +2'])assert(split.includes(part),part);
 assert.doesNotMatch(split,/World tour|switch from/i);
 const loyalty=effects('Companion','resort',()=>{s.loyal.Evergreen={count:2,spent:false}});
 assert.match(loyalty,/×2.5 Evergreen loyalty . Companion/);
 assert.doesNotMatch(loyalty,/guest bonus/);
 assert.match(effects('Summit','cruise',d=>{d.price=4200}),/6 PT\/CR on 4,000 CR/);
 assert.match(effects('Crown','cruise',()=>{s.u.used=['Trio','Reserve']}),/×1.5 Crown sequence/);
 assert.match(effects('Trio','cruise',()=>{s.u.marks={0:true,1:true}}),/Trio bonus unlocked/);
 assert.match(effects('Signature','cruise',()=>{}),/Signature extra/);
 input('passport');assert.match(popup(),/Resort week/);assert.doesNotMatch(popup(),/undefined|VIP|extra pts/);
 for(const route of routes){
  s=newRun('FINISH',undefined,route);
  for(let w=1;w<=4;w++){input('finish');if(w<4)input('next')}
  assert.equal(s.phase,'done');
  assert.equal(records[route],0);
  input('replay');assert.equal(s.trip,route);
 }
 // Empty sleeves keep the bifold visible without adding phantom card controls.
 for(const count of [1,3,5]){
  s=classicRun('FOLD',['Seasonal','Trio','Reserve','Crown','Signature'].slice(0,count));
  for(const view of [walletMini(),showWallet()]){
   assert.equal((view.match(/class="wallet-sleeve"/g)||[]).length,5);
   assert.equal((view.match(/class="wallet-sleeve" aria-hidden="true"/g)||[]).length,5-count);
   assert.equal((view.match(/class="wallet-slot"/g)||[]).length,count);
   assert.equal((view.match(/Show all cards and bonuses/g)||[]).length,1);
  }
 }
 // The pocket and comparison both reflect unpaid reservations and current boosts.
 s=classicRun('STACKED',['Seasonal','Trio','Reserve','Crown','Signature']);
 s.rank.Foundation=1;s.bonus.Signature=1;
 s.exclusive.Crown.cat=2;s.cart=[planned(4,'Crown')];
 const beforeWallet=copy(s);
 input('tab:shop');assert.match(app.innerHTML,/Show all cards and bonuses/);
 input('tab:wallet');
 assert.equal((app.innerHTML.match(/class="wallet-slot"/g)||[]).length,5);
 for(const c of s.wallet)assert(app.innerHTML.includes('Inspect '+c+' bonuses'));
 assert.match(app.innerHTML,/Offer on #1 in cart/);
 input('card:Signature');assert.match(popup(),/Card boost/);input('close');
 input('wallet-all');assert.match(app.innerHTML,/Back to wallet/);
 assert.equal((app.innerHTML.match(/class="walletitem box"/g)||[]).length,5);
 for(const c of s.wallet)assert(app.innerHTML.includes(cardSheet(c,s)));
 assert.match(app.innerHTML,/Foundation status/);assert.match(app.innerHTML,/Offer on #1 in cart/);
 input('tab:wallet');assert.match(app.innerHTML,/wallet-case/);assert.deepEqual(s,beforeWallet);
 // A tap still inspects. A drag outside leads to a cancellable, card-specific quote.
 s=classicRun('SELL',['Reserve','Trio','Exchange']);
 s.rank.Foundation=1;s.bonus.Reserve=1;
 input('tab:wallet');assert.doesNotMatch(app.innerHTML,/sell-picker|data-selling/);
 input('card:Reserve');assert.doesNotMatch(popup(),/data-do="sell:/);input('close');
 input('finish');
 const beforeSale=copy(s);
 assert.match(app.innerHTML,/data-selling/);assert.match(app.innerHTML,/Sell a card · \+150 cr/);
 input('card:Reserve');assert.match(popup(),/data-do="sell:Reserve"/);
 input('sell:Reserve');assert.match(popup(),/Foundation status will pause/);
 assert.match(popup(),/payday drops by 1,000 cr/);assert.match(popup(),/11,150 cr/);
 input('close');input('confirm-sale:Reserve');assert.deepEqual(s,beforeSale);
 input('sell-picker');input('sell:Exchange');assert.match(popup(),/1,500 cr instead of 2,500 cr/);
 input('confirm-sale:Trio');input('close');assert.deepEqual(s,beforeSale);
 {
  const pocket={getBoundingClientRect:()=>({left:60,right:300,top:40,bottom:420}),querySelector:()=>null};
  const slot={dataset:{do:'card:Reserve'},setPointerCapture(){},hasPointerCapture:()=>false,
   classList:{add(){},remove(){}},closest:q=>q==='.wallet-slot'?slot:pocket};
  const e={pointerId:8,button:0,isPrimary:true,target:slot,clientX:180,clientY:80};
  const out={...e,clientX:33};
  const mock={style:{},setAttribute(){},classList:{toggle(){}},remove(){}};
  document.createElement=()=>mock;document.body.append=()=>{};
  startCardDrag(e);moveCardDrag({...e,clientX:182});dropCard(e);
  assert(!panel.open);assert(!ignoreDragClick);
  startCardDrag(e);moveCardDrag(out);cancelCardDrag();dropCard(out);assert(!panel.open);
  startCardDrag(e);moveCardDrag(out);dropCard(e);assert(!panel.open);
  startCardDrag(e);moveCardDrag(out);dropCard(out);
  assert.match(popup(),/Sell Reserve\?/);assert.deepEqual(s,beforeSale);
  assert(ignoreDragClick);assert(!cardDrag);ignoreDragClick=false;
  delete document.createElement;delete document.body.append;
 }
 input('confirm-sale:Reserve');input('confirm-sale:Reserve');
 assert.deepEqual(s.wallet,['Trio','Exchange']);assert.equal(s.credits,6150);
 assert.equal(s.points,beforeSale.points);assert.deepEqual(s,loadSave());
 assert.match(ledger(),/Sold Reserve.*\+150 cr/);assert.match(app.innerHTML,/Week 2 budget · 11,150 cr/);
 input('sell-picker');input('sell:Exchange');input('confirm-sale:Exchange');
 assert.equal(s.credits,6300);assert.doesNotMatch(app.innerHTML,/sell-picker|data-selling/);
 input('card:Trio');assert.match(popup(),/Keep at least one card/);input('close');
 input('sell:Trio');assert(!panel.open);input('next');assert.equal(s.credits,11300);
 // One shared exchange, including after a checkout and reloading the saved month.
 s=classicRun('ONCE',['Exchange','Dividend','Reserve']);s.points=30000;
 input('tab:wallet');input('exchange');assert.match(popup(),/10,000 pts for 3,500 cr/);
 input('convert');assert.equal(s.points,20000);assert.equal(s.credits,9500);
 const exchanged=copy(s);
 input('convert');input('exchange');assert(!panel.open);assert.deepEqual(s,exchanged);
 const spentExchange=/data-do="exchange" disabled [^>]*>Exchange used/;
 assert.match(app.innerHTML,spentExchange);
 for(const action of ['cart','card:Dividend','card:Exchange']){
  input(action);assert.match(popup(),spentExchange);input('convert');input('close');
 }
 assert.deepEqual(s,exchanged);
 s=loadSave();input('tab:shop');assert.match(app.innerHTML,spentExchange);
 input('item:4');input('choose:Exchange');input('add');input('cart');input('pay');
 assert(!popup().includes('data-do="exchange"'));assert(!canExchange(s));
 assert.equal(s.log.filter(r=>r.kind==='Points exchange').length,1);
 input('finish');assert(!canExchange(s));input('next');assert(canExchange(s));
 input('cart');input('exchange');input('convert');
 assert.equal(s.log.filter(r=>r.kind==='Points exchange').length,2);
 // Weekly promotion and Seasonal track separate allowances in the same unpaid cart.
 s=classicRun('PLANNER',['Seasonal','Signature','Crown'],'tour');s.points=15000;
 s.cal[0]={cat:2,rate:3,locked:false};s.cal[1]={cat:3,rate:2,locked:false};
 // The progress line reports only what changes. It never repeats the rule.
 const seasonalRule=cardRules('Seasonal',s,true);
 assert.equal((seasonalRule.match(/Hotels/g)||[]).length,1);
 assert.equal((seasonalRule.match(/2,000 cr/g)||[]).length,1);
 assert.doesNotMatch(seasonalRule,/\+3 PT|left|weekly promotion category/);
 s.cart=[planned(4,'Seasonal')];
 const projected=preview(s),left=cr(SEASON_CAP-findDeal(s,4).price)+' left';
 weeklyOffers();
 for(const view of [walletItem('Seasonal',projected),cardRules('Seasonal',projected.next),popup()]){
  assert.equal((view.match(/5 PT(?: per |\/)CR/g)||[]).length,1);
  assert(view.includes(left));
 }
 input('close');
 assert.equal(cardProgress('Seasonal',{...s,u:{...s.u,season:SEASON_CAP}}),'Weekly limit reached');
 s.cart=[planned(4,'Signature')];
 const unspent=cr(PROMO_CAP-findDeal(s,4).price);
 input('tab:shop');assert.match(app.innerHTML,/Week guide/);
 assert.doesNotMatch(app.innerHTML,/pin:|filter:Saved|Bookmark/);
 input('offers');
 for(const part of ['Week 1 guide',unspent+' of 2,000 cr left','5 PT/CR on Hotels','Double points ready','295,000 pts by the end of week 4','2,000 cr left','1 / 2 setup cards'])assert(popup().includes(part),part);
 assert.doesNotMatch(popup(),/undefined|NaN|Switch from/);
 input('close');input('cart');input('offers:cart');assert.match(popup(),/Back to cart/);
 input('cart');assert.match(popup(),/Your cart/);
 input('close');input('item:0');assert.match(popup(),/Hotels · 5 PT\/CR/);input('close');
 input('tab:cal');
 assert.equal((calendar().match(/class="planner-week/g)||[]).length,4);
 assert.match(calendar(),/Mon.*Sun/);assert.match(calendar(),/Week 3.*Hidden.*Week 4/);
 assert(calendar().includes(cats[s.cal[3].cat]+' · +'+s.cal[3].rate+' PT/CR'));
 assert.match(calendar(),/data-do="buycal:reveal:2" aria-label/);
 assert.match(calendar(),/data-do="buycal:lock:3" aria-label/);
 input('buycal:lock:3');assert.match(popup(),/Reserve week 4/);input('close');
 assert.doesNotMatch(calendar(),/buycal:roll|buycal:bias|buycal:lock:2/);
 const hidden=calendar();s.cal[2].cat=(s.cal[2].cat+1)%5;s.cal[2].rate=4;
 assert.equal(calendar(),hidden);
 const frozen=copy(s);input('commitcal:roll:0');input('commitcal:bias:1');assert.deepEqual(s,frozen);
 s.cart=[];input('finish');input('tab:cal');
 assert.match(calendar(),/buycal:roll/);assert.match(calendar(),/buycal:bias:1/);
 assert.match(calendar(),/Hidden weeks redraw now/);
 assert.equal((calendar().match(/class="promo-secret"/g)||[]).length,1);
 assert.doesNotMatch(calendar(),/data-do="buycal:reveal:[23]" disabled/);
 assert.match(calendar(),/20% → 50%/);
 input('buycal:bias:1');
 assert.match(popup(),/4 \/ 8 · 50%/);
 assert.equal((popup().match(/1 \/ 8 · 12.5%/g)||[]).length,4);input('close');
 assert.equal((calendar().match(/Weekly cap/g)||[]).length,1);
 assert.match(cardSheet('Seasonal',s),/Week 2 · 5 PT\/CR on the first 2,000 cr in Airfare/);
 input('buycal:lock:1');input('commitcal:lock:1');assert.doesNotMatch(calendar(),/buycal:lock/);
 input('buycal:bias:1');input('commitcal:bias:1');input('buycal:roll:0');input('commitcal:roll:0');
 assert.equal(s.points,10500);assert.equal(s.weights[1],1);
 input('tab:gift');input('next');assert.match(cardTag('Seasonal'),/Airfare/);
 assert.doesNotMatch(calendar(),/buycal:lock|buycal:bias|buycal:roll/);
 input('finish');
 assert.match(upgradeView(),/Promotion hidden/);
 const hiddenViews=()=>[calendar(),upgradeView(),cardTag('Seasonal'),cardSheet('Seasonal',s)];
 const beforeReveal=hiddenViews();
 s.cal[2].cat=(s.cal[2].cat+1)%5;s.cal[2].rate=2;
 assert.deepEqual(hiddenViews(),beforeReveal);
 input('tab:cal');assert.match(calendar(),/Reveal week 3 · 1,500 cr/);
 const funds=s.credits;
 input('buycal:reveal:2');assert.match(popup(),/Pay 1,500 cr/);input('close');
 assert.equal(s.credits,funds);
 input('buycal:reveal:2');input('commitcal:reveal:2');input('commitcal:reveal:2');
 assert.equal(s.credits,funds-1500);assert.deepEqual(loadSave(),s);
 assert(!calendar().includes('buycal:reveal:2'));assert(!calendar().includes('buycal:reveal:3'));
 assert(!upgradeView().includes('Promotion hidden'));assert(cardTag('Seasonal').includes(cats[s.cal[2].cat]));
 assert(!calendar().includes('promo-secret'));
 s.pins=[1,4];save();s=loadSave();assert(!('pins' in s));
 // Old saves have trip-local weights. Recover the previous ledger exactly once.
 s=newRun('CARRY',['Trio'],'cruise','custom',[],true);s.points=5000;end(s);
 calendarBuy(s,'bias',1);s.phase='done';s.points=TARGET;s=continuePassport(s);
 delete s.influenceCarried;s.weights=[0,0,0,0,0];s.points=5000;end(s);
 calendarBuy(s,'bias',3);
 const frozenWeeks=copy(s.cal);save();s=loadSave();
 assert.deepEqual(s.weights,[0,1,0,1,0]);assert.deepEqual(s.cal,frozenWeeks);
 save();assert.deepEqual(loadSave().weights,s.weights);
 s=newRun('PLAN',['Navigator','Signature','Trio']);
 delete s.navigatorUsed;s.points=20000;s.cart=[planned(30,'Signature')];
 s.log.push({kind:'Reserved week 2',week:1,pts:-750,cr:0,fullFee:1000,saved:250,calendar:'lock'},
  {kind:'Rescheduled promotions',week:1,pts:-1500,cr:0});
 save();s=loadSave();assert.equal(s.navigatorUsed,false);
 assert.match(ledger(),/saved 250 pts/);assert.match(ledger(),/saved 500 pts/);
 input('tab:cal');assert.match(app.innerHTML,/1 free reservation/);
 assert.match(calendar(),/buycal:lock:3/);assert.match(calendar(),/data-do="plan:3"/);
 assert.doesNotMatch(calendar(),/buycal:lock:2|data-do="plan:2"/);
 assert.equal((calendar().match(/Unlock · FREE/g)||[]).length,1);
 const beforeUnlock=copy(s);
 input('buycal:reveal:3');assert.deepEqual(s,beforeUnlock);
 assert.doesNotMatch(calendar(),/buycal:reveal:3/);
 input('buycal:reveal:2');input('buycal:reveal:2');
 assert(!panel.open&&visible(s,2)&&visible(s,3)&&!s.navigatorUsed);
 assert.equal(s.log.length,beforeUnlock.log.length+1);assert.deepEqual(s.cart,beforeUnlock.cart);
 assert.equal(s.credits,beforeUnlock.credits);assert.equal(s.points,beforeUnlock.points);
 s=loadSave();assert(visible(s,2)&&visible(s,3));
 input('buycal:reveal:2');assert(!panel.open&&visible(s,2));
 assert.equal((calendar().match(/class="planner-week/g)||[]).length,4);
 assert.match(influenceTiming(),/Takes effect on reroll/);assert.doesNotMatch(calendar(),/buycal:bias/);
 input('plan:2');assert(panel.open);input('close');assert.deepEqual(s.cart,beforeUnlock.cart);
 s.cart=[];input('finish');input('tab:cal');
 const untouched=copy(s);
 input('buycal:lock:2');assert.match(popup(),/Reserve free/);assert.doesNotMatch(popup(),/25%/);
 input('close');input('plan:2');
 const cat=(s.cal[2].cat+1)%5;
 assert(!popup().includes('data-do="plan:2:'+s.cal[2].cat+'"'));
 input('plan:2:'+cat);assert(popup().includes(cats[cat]));assert(popup().includes('+'+s.cal[2].rate+' PT/CR'));
 input('close');assert.deepEqual(s,untouched);
 input('plan:2');input('plan:2:'+cat);input('setpromo:2:'+cat);input('setpromo:2:'+cat);
 assert.match(app.innerHTML,/Free reservation used/);assert.match(ledger(),/Reserved for free/);
 assert(!app.innerHTML.includes('data-do="plan:'));
 assert.equal(s.log.length,untouched.log.length+1);assert.equal(s.log.filter(r=>r.card).length,0);
 assert.deepEqual(loadSave(),s);assert.equal(s.points,20000);
 assert.match(showWallet(),/Free reservation used/);
 // Week 4 remains visible and reservable through the final break.
 s=newRun('SEALED',['Navigator','Seasonal','Trio']);s.points=25000;
 for(let i=0;i<2;i++){end(s);advance(s)}
 end(s);goto('cal');
 assert(visible(s,3));assert.doesNotMatch(calendar(),/buycal:reveal:3|promo-secret/);
 assert.match(calendar(),/buycal:lock:3/);assert.match(calendar(),/data-do="plan:3"/);
 assert(cardTag('Seasonal').includes(cats[s.cal[3].cat]));
 const lastRate=s.cal[3].rate,otherCat=(s.cal[3].cat+1)%5;
 input('plan:3');input('plan:3:'+otherCat);input('setpromo:3:'+otherCat);
 assert.equal(reservedWeek(s),3);assert.equal(s.cal[3].cat,otherCat);assert.equal(s.cal[3].rate,lastRate);
 input('next');assert(visible(s,3));assert(!calendar().includes('promo-secret'));
 assert(cardTag('Seasonal').includes(cats[s.cal[3].cat]));
 // Locked offers re-evaluate after a same-shop purchase and on reload.
 s=classicRun('PAIR13',['Signature','Trio']);s.points=10000;
 s.bonus.Signature=1;s.bonus.Trio=1;input('finish');
 assert.match(app.innerHTML,/Need a pair/);assert.match(app.innerHTML,/All boosted/);
 input('upgrade:2');input('upgrade:3');assert(!panel.open);
 input('upgrade:0');input('buy:0');
 assert.doesNotMatch(app.innerHTML,/Need a pair|All boosted/);
 input('upgrade:2');assert.match(popup(),/Foundation/);assert.doesNotMatch(popup(),/<select/);
 assert.equal(popup().match(/data-do="pick-upgrade:/g).length,1);
 assert.match(popup(),/data-do="buy:2:Trio"/);
 input('close');input('upgrade:3');
 assert.match(popup(),/data-do="pick-upgrade:3:Reserve" aria-pressed="true"/);
 assert.doesNotMatch(popup(),/<select|pick-upgrade:3:(Signature|Trio)/);
 input('buy:3:Reserve');assert.equal(s.bonus.Reserve,1);assert.equal(s.points,7000);
 // Selecting a card is reversible. A separate purchase commits exactly one boost.
 s=classicRun('PAIR13',['Signature','Trio']);s.points=10000;input('finish');
 const originalShop=copy(s);input('upgrade:3');
 assert.doesNotMatch(popup(),/<select/);assert.match(popup(),/data-do="buy:3" disabled/);
 input('pick-upgrade:3:Trio');assert.match(popup(),/data-do="buy:3:Trio"/);
 input('pick-upgrade:3:Signature');assert.match(popup(),/data-do="buy:3:Signature"/);
 assert.equal((popup().match(/\+1 PT\/CR/g)||[]).length,1);
 assert.match(popup(),/Once per card/);assert.match(popup(),/Trip balance after/);
 assert.doesNotMatch(popup(),/Credits left|Next payday|Week 2 budget/);
 assert.doesNotMatch(popup(),/buy:3:Trio/);input('close');assert.deepEqual(s,originalShop);
 input('upgrade:3');input('pick-upgrade:3:Trio');input('buy:3:Trio');input('buy:3:Trio');
 assert.deepEqual(s.bonus,{Trio:1});assert.equal(s.points,7000);assert.deepEqual(loadSave(),s);
 s=classicRun('FAMILY13',['Signature','Trio','Reserve','Dividend','Summit']);
 s.rank.Foundation=1;s.credits=450;input('finish');
 assert.match(app.innerHTML,/Trade · 450 cr/);input('upgrade:0');
 assert.doesNotMatch(popup(),/<select/);assert.match(popup(),/data-do="buy:0" disabled/);
 input('pick-upgrade:0:Reserve');
 assert.match(popup(),/Foundation status will pause/);input('close');
 input('upgrade:0');input('pick-upgrade:0:Reserve');input('buy:0:Reserve');s=loadSave();
 assert.equal(s.credits,0);assert.match(showWallet(),/Paused · need Reserve/);
 assert(!cardTerms('Trio',s).includes('Foundation status'));
 advance(s);end(s);upgradeDialog(0,'Crown');
 assert.match(popup(),/Foundation status will resume/);input('close');
 // Replay the pre-seeded-partner four-week cruise. Lock in scoring and keep totals hidden until Pay.
 s=classicRun('916530');delete s.signaturePartners;tab='shop';filter='All';render();
 const basket=(lines,total)=>{
  for(const [id,c,v] of lines){
   input('item:'+id);input('choose:'+c);
   if(v)input('voucher');
   input('add');
  }
  input('cart');
  const q=preview(s);
  assert.deepEqual(s.cart.map(l=>l.id),lines.map(l=>l[0]));
  let sum=0;
  for(const r of q.rows){
   sum+=r.pts;
   assert(!popup().includes('+'+pts(r.pts)));
  }
  assert.equal(sum,total);
  assert(!popup().includes(pts(s.points+sum)));assert.doesNotMatch(popup(),/Funded|class="steps"/);
  const old=s.points;
  input('pay');
  assert.equal(s.points,old+sum);
  assert(popup().includes('+'+pts(sum)));
  return q;
 };
 const upgrade=(kind,card)=>{
  if(s.phase==='shop')input('finish');
  const pos=upgrades(s).findIndex(u=>u.t===kind&&u.c===card);
  assert(pos>=0);input('upgrade:'+pos);input('buy:'+pos);
  if(kind!=='raise'){input('skip');input('next')}
 };
 const T='Trio',S='Signature',P='Summit';
 basket([[8,T],[8,T],[9,T],[4,S],[12,S],[1,T]],24550);
 upgrade('card',P);
 input('exchange');input('convert');
 basket([[5,T],[14,T],[7,S],[1,P],[1,T],[0,S]],44250);
 upgrade('raise');upgrade('voucher');
 const jackpot=basket([[7,P,true]],83400);
 assert.deepEqual(checkoutSteps(jackpot.rows[0]).map(h=>h.total),[6600,19800,27800,55600,83400]);
 assert.equal(checkoutTrip(jackpot,false).crossing,-1);
 const covered=basket([[5,S],[2,T],[0,S]],16400);
 assert.equal(checkoutTrip(covered,false).crossing,2);
 assert(popup().includes('Funded'));
 upgrade('voucher');
 assert.equal(s.points,137100);
 const last=basket([[5,P,true],[13,T],[3,T],[1,T]],38850);
 assert.equal(checkoutTrip(last,false).crossing,0);
 assert(popup().includes("Funded"));
 assert.equal(s.points,175950);input('finish');
 assert(s.phase==='done'&&app.innerHTML.includes('Booked'));
 // Only 300 of 1,000 CR qualify for Seasonal here. The weekly promotion
 // has its own remaining cap of 200. Both boosts apply to the entire item.
 const capped=newRun('CARD-FLIGHT',['Seasonal','Navigator']);
 const deal=capped.deals[0];
 deal.price=1000;capped.cal[0]={cat:deal.cat,rate:4};
 capped.rank.Solstice=1;capped.bonus.Seasonal=1;
 capped.u.season=1700;capped.u.cap=1800;
 const partialRow=transact(capped,{id:deal.id,card:'Seasonal'});
 const steps=checkoutSteps(partialRow);
 assert.deepEqual(steps.map(h=>[h.kind,h.rate,h.total-h.before]),[
  ['base',2,2000],['card',3,900],['bonus',1,1000],['bonus',1,1000],['promo',4,800]
 ]);
 assert.equal(steps.at(-1).total,partialRow.pts);
 assert.match(steps[1].label,/300 cr/);assert.match(steps.at(-1).label,/200 cr/);
 assert.match(rewardArt(partialRow,steps[0]),/base-slip.*2,000 PT/);
 assert.match(rewardArt(partialRow,steps[1]),/extra-slip.*900 PT/);
 // Cross-check playback stages against the scorer, including stacked multipliers.
 let samples=0;
 for(const start of [fullShelf,newRun])for(const card of allNames){
  const t=start('EXAMPLE',[card,...familyMembers[cards[card].family].filter(c=>c!==card)].slice(0,5),'cruise','custom',rewardIds);
  t.credits=100000;t.voucher=40;
  t.u.used=['Signature','Trio'];
  t.bonus[card]=1;t.rank[cards[card].family]=1;
  for(const d of t.deals){
   t.loyal[d.shop]={count:merchants[d.shop].goal,spent:false};
   const r=transact(t,{id:d.id,card,v:true}),stages=checkoutSteps(r);
   assert.equal(stages.at(-1).total,r.pts);
   assert.equal(stages[0].total,-2*r.cr);
   stages.forEach((step,i)=>{
    assert.equal(step.before,i?stages[i-1].total:0);
    assert(Number.isFinite(step.rate)&&step.total>step.before);
   });
   assert.equal(stages.at(-1).factor,1.5);
   const beats=paymentBeats(r,10);
   assert.equal(beats.steps.at(-1).kind,'voucher');
   const combo=beats.steps.filter(step=>step.factor>1);
   assert(combo[0].ms>=800);
   combo.forEach((hit,i)=>{
    assert.equal(hit.combo,i+1);
    assert(hit.at<hit.strike&&hit.strike<hit.at+hit.ms);
    if(i){
     assert(hit.ms<combo[i-1].ms);
     assert(hit.shake>combo[i-1].shake);
    }
   });
   const last=beats.steps.at(-1);
   assert(beats.bankAt>=last.at+last.ms+1200);
   assert(beats.end>beats.bankAt);
   assert(beats.steps.every((step,i)=>i===0||step.at>beats.steps[i-1].at));
   assert.equal(beats.steps.at(-1).total,r.pts);
   assert.equal(checkoutTrip({next:t,total:r.pts,rows:[r]},false).start,t.points-r.pts);
   assert.doesNotMatch(breakdown(r),/NaN|undefined/);
   samples++;
  }
 }
 // Each face has one scene shared by the draft, checkout, wallet and thumbnail.
 assert.deepEqual([...cardArtOrder].sort(),[...allNames].sort());
 assert.equal(new Set(allNames.map(cardPrint)).size,34);
 assert.doesNotMatch(carouselFace(),/card-print|landscape/);
 for(const c of allNames){
  const print=cardPrint(c);
  assert(print.includes(chipcard(c).replace('cardicon','landscape')));
  assert.doesNotMatch(print,/NaN|undefined|emblem/);
  assert(carouselFace(c).includes(print)&&plastic(c,false).includes(print));
 }
 assert(s.wallet.every(c=>walletPocket(preview(s)).includes(cardPrint(c))));
 assert.equal(new Set(perkOrder.map(perkArt)).size,14);
 // The current shop, purchase confirmation and wallet agree on the revised value.
 close();s=newRun('GROW616',['Trio','Seasonal','Navigator'],'cruise','custom',[],true);goto('shop');
 input('finish');assert.doesNotMatch(app.innerHTML,/Specialist/);
 input('upgrade:3');assert.match(popup(),/1,000/);assert.doesNotMatch(popup(),/2,000/);
 input('buy:3');assert.equal(scalingValue(loadSave(),'loyaltyPlus'),1000);
 assert.match(scalingSummary(s),/1,000/);input('next');
 // Rarity follows the purchased perk into rerolls and survives reloads.
 close();s=newRun('LUCK238',['Signature','Companion','Trio'],'cruise','custom',[],true);goto('shop');
 input('finish');input('upgrade:2');assert.match(popup(),/Family Status becomes Legendary/);
 input('buy:2');input('roll-perks');input('confirm-roll:250');
 assert.match(app.innerHTML,/perk-rank legendary-perk/);assert.match(app.innerHTML,/Legendary · This run/);
 input('upgrade:3');assert.match(popup(),/Future levels have normal odds/);
 input('buy:3:Signature');assert.equal(s.rank.Affinity,1);assert.equal(s.scaling.minimalist,1);
 assert.deepEqual(upgrades(loadSave()),upgrades(s));input('next');
 // The old category picker, bought tile and reroll price survive reload.
 close();s=newRun('GROW210',['Trio','Seasonal','Navigator'],'cruise','custom',[],true,8);s.points=20000;goto('shop');
 input('finish');input('upgrade:4');input('pick-upgrade:4:Hotels');input('buy:4:Hotels');
 assert.equal(s.scaling.specialist.Hotels,1);input('roll-perks');assert.equal(s.credits,4350);
 input('confirm-roll:250');assert.equal(s.credits,4100);assert.deepEqual(s,loadSave());
 assert(upgrades(s)[4].sold);assert.equal(perkRerollFee(s),500);
 input('next');assert.equal(perkRerollFee(s),250);
 // A free copy keeps its own card through edits, reload and removal.
 s=newRun('JOY61',['Trio','Signature','Seasonal'],'cruise','custom',[],true,7);s.points=16000;goto('shop');input('finish');
 assert.deepEqual(upgrades(s).slice(2).map(u=>u.t),['fake','bogo','spree']);
 for(const i of [2,3,4]){input('upgrade:'+i);input('buy:'+i)}
 input('next');assert(activePerk(s,'spree'));assert.equal(pocketCount(s),2);
 input('item:30');input('choose:Trio');input('toggle-perk:bogo');input('perk-card:copy:Signature');input('add');
 assert.deepEqual(s,loadSave());input('cart');assert.doesNotMatch(popup(),/-0 cr/);
 assert.equal(s.cart[1].card,'Signature');assert.equal(preview(s).rows[1].pts,0);
 input('edit:1');input('choose:Seasonal');input('add');assert.equal(s.cart[1].card,'Seasonal');
 const pair=copy(s);input('remove:0');assert.equal(s.cart.length,0);assert.equal(pocketCount(s),2);
 s=pair;input('remove:1');assert.equal(s.cart.length,1);assert(!s.cart[0].pair);
 assert.equal(pocketCount(preview(s).next),2);input('close');
 // Two consumables can share one charge. The animation reconstructs both rates.
 s=fullShelf('DOUBLE',['Summit','Crown','Trio'],'cruise','custom',rewardIds);s.pocket=['fake','dip'];
 findDeal(s,5).price=3200;s.credits=1600;s.u.used=['Crown','Trio'];goto('shop');
 input('item:5');input('toggle-perk:fake');input('choose:Summit');input('toggle-perk:dip');
 input('perk-card:dip:Crown');input('add');
 const combined=preview(s).rows[0];assert.equal(combined.second,'Crown');assert.equal(combined.face,3200);
 assert.equal(checkoutSteps(combined).at(-1).total,combined.pts);assert.equal(combined.cr,-1600);
 input('cart');input('pay');assert.equal(pocketCount(s),0);assert.equal(s.credits,0);
 input('close');
 // Week-end reward requires confirmation before committing a non-promo item.
 s=newRun('WEEKLY',['Trio']);s.u.active=['opportunity'];s.cal[0].cat=0;goto('shop');
 input('item:30');input('choose:Trio');input('add');input('cart');input('pay');input('close');
 const firstPts=s.points;
 input('item:31');input('choose:Trio');input('add');input('cart');input('pay');
 assert.match(popup(),/Give up Opportunity/);assert.equal(s.points,firstPts);assert(!s.u.missed);
 input('cart');input('remove:0');input('close');input('finish');assert.equal(s.points,firstPts+Math.round(firstPts/2));
 s=fullShelf('SUPPLY',['Trio']);s.pocket=['scale','restock'];goto('shop');
 input('item:0');input('toggle-perk:scale');input('choose:Trio');input('add');input('cart');input('pay');input('close');
 assert.equal(findDeal(s,0).stock,0);input('perk:restock');input('apply-perk:restock:0');input('use-perk:restock:0');
 assert.equal(findDeal(s,0).stock,findDeal(s,0).initial);assert.equal(pocketCount(s),0);
 s.pocket=['another'];s.loyal.Orchard={count:3,spent:true};
 input('perk:another');input('apply-perk:another:Orchard');input('use-perk:another:Orchard');
 assert(!s.loyal.Orchard);assert.equal(pocketCount(s),0);
 return samples;
})()`,context);
console.log('Effect previews, edits, removals, Navigator, receipt playback, repeated pay and '+samples+' stacked checkouts passed');

// Step the actual playback loop through the handoff between two paper slips.
// Only the browser's drawing, sound and frame scheduling are substituted.
function checkPaper(cart){
 const stub=()=>({
  ...element,dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
  setAttribute(){},animate(){},replaceChildren(){},append(){},getBoundingClientRect:()=>({top:0,left:0,width:50,height:50})
 });
 const strips=[],till=stub(),printer=stub();
 const animation={playbackRate:1};
 const display={...stub(),getAnimations:()=>[animation],setPointerCapture(){},querySelector:q=>q==='.paystrip'?strips[0]:till};
 display.showModal=function(){
  strips.length=0;
  for(const match of this.innerHTML.matchAll(/class="paystrip row"/g)){
   const slip=stub(),points={textContent:''};
   slip.parentElement=printer;slip.querySelector=()=>points;slip.points=points;
   slip.classList.add=cls=>{if(cls==='cut')slip.cut=true};
   slip.remove=()=>assert.equal(strips.shift(),slip);
   strips.push(slip);
  }
 };
 const nodes={settlement:display,app:{...elements.app},panel:{...elements.panel}};
 const screen={...document,getElementById:k=>k==='spotlight'?null:(nodes[k]??=stub()),createElement:stub,createDocumentFragment:stub};
 let frame,finished=0,reduced=false;
 const player=vm.createContext({document:screen,window,NodeFilter:{},localStorage:{getItem:()=>null,setItem(){}},
  setTimeout(){},clearTimeout(){},requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){frame=null},
  matchMedia:()=>({matches:reduced}),cart,finish:()=>finished++});
 vm.runInContext(code,player);
 for(const id of ['tripFill','trail'])screen.getElementById(id).parentElement=stub();
 const run=expr=>vm.runInContext(expr,player);
 const start=()=>run('playCheckout(cart,finish)');
 start();
 assert.equal(strips.length,2);
 let clock=0;
 for(let i=0;i<cart.rows.length;i++){
  const slip=strips[0],row=cart.rows[i],crossing=i===1;
  const beat=run('paymentBeats(cart.rows['+i+'],2,'+crossing+')');
  const tick=ms=>frame(clock+ms);
  tick(0);assert(!slip.cut);assert(nodes.paying.innerHTML.includes(row.kind));
  assert.match(nodes.rewardArt.innerHTML,/spend-slip/);
  for(const hit of beat.steps){
   tick(hit.strike);
   if(hit.factor===1){
    assert(nodes.rewardArt.innerHTML.includes(hit.kind==='base'?'base-slip':'extra-slip'));
    assert(nodes.rewardArt.innerHTML.includes('+'+(hit.total-hit.before).toLocaleString('en-US')+' PT'));
   }
  }
  tick(beat.bankAt-1);assert.equal(nodes.hitValue.textContent,'+'+row.pts.toLocaleString('en-US'));
  assert(!slip.cut);assert(!slip.points.textContent);
  tick(beat.bankAt);assert.equal(slip.points.textContent,nodes.hitValue.textContent+' pts');
  tick(beat.bankEnd);assert.equal(nodes.printPass.hidden,!crossing);
  assert(beat.ripAt-beat.bankEnd>=(crossing?1540:200));
  tick(beat.ripAt-1);assert(!slip.cut);
  tick(beat.ripAt);assert(slip.cut);assert.equal(finished,0);
  assert(beat.end-beat.ripAt>=450);
  tick(beat.end-1);assert.equal(strips[0],slip);
  tick(beat.end);assert.equal(strips.length,1-i);
  clock+=beat.end+20;
 }
 assert.equal(finished,1);assert.equal(frame,null);
 start();frame(0);frame(10000);assert(strips[0].cut);
 const stale=frame;run('endCheckout()');stale(11000);assert.equal(finished,2);
 // Hold in the middle of a swipe, release at the start of the tear.
 const down={pointerId:12,isPrimary:true,button:0,target:{closest:()=>null}};
 const speed=()=>run('checkoutPlaying.speed');
 const before=JSON.stringify(cart);
 start();frame(0);
 display.onpointerdown({...down,target:{closest:()=>true}});assert.equal(speed(),1);
 display.onpointerdown({...down,button:2});assert.equal(speed(),1);
 frame(100);display.onpointerdown(down);
 assert.equal(speed(),3);assert.equal(animation.playbackRate,3);
 assert.equal(nodes.speedHint.textContent,'3× speed');
 display.onpointerup({pointerId:99});assert.equal(speed(),3);
 const beat=run('paymentBeats(cart.rows[0],2)');
 const fastRip=100+Math.ceil((beat.ripAt-100)/3);
 frame(fastRip-1);assert(!strips[0].cut);assert(strips[0].points.textContent);
 frame(fastRip);assert(strips[0].cut);
 display.onpointerup(down);assert.equal(speed(),1);assert.equal(animation.playbackRate,1);
 frame(fastRip+300);assert.equal(strips.length,2);
 display.onpointerdown(down);frame(fastRip+400);
 assert.equal(strips.length,1);assert.equal(speed(),3);
 display.onpointercancel(down);assert.equal(speed(),1);
 display.onpointerdown(down);display.onlostpointercapture(down);assert.equal(speed(),1);
 const key={key:' ',target:{id:'speedHint'},preventDefault(){}};
 display.onkeydown(key);assert.equal(speed(),3);
 display.onkeyup(key);assert.equal(speed(),1);
 display.onpointerdown(down);run('endCheckout()');
 assert.equal(finished,3);assert.equal(frame,null);
 start();assert.equal(speed(),1);run('endCheckout()');
 assert.equal(JSON.stringify(cart),before);
 reduced=true;start();assert.equal(finished,5);assert.equal(frame,null);
}


// Exercise flight endpoints, the reduced-motion path and cleanup on interruption.
{
 const flight={},landings=[],removed=[];
 const target=left=>({getBoundingClientRect:()=>({left,top:70,bottom:90,width:20,height:20}),
  animate(){landings.push(left)}});
 const nodes={...elements,app:{...element},notice:{}};
 const parcel=()=>({style:{},setAttribute(){},animate(frames){flight.frames=frames;return flight},
  remove(){removed.push(this)}});
 const screen={...document,getElementById:id=>nodes[id],createElement:parcel,body:{...document.body,append(){}}};
 let reduced=false;
 const page=vm.createContext({document:screen,window:{...window,innerHeight:800,matchMedia:()=>({matches:reduced})},
  localStorage:{getItem:()=>null,setItem(){}},NodeFilter:{},setTimeout(){},clearTimeout(){}});
 vm.runInContext(code,page);
 for(const [i,sel] of ['.carthead .count','.floatnav .cartgo .count','.weekbar b'].entries()){
  nodes.app.querySelector=q=>q===sel?target(200+i):null;
  vm.runInContext('inGuide='+(i===2)+';cartAdded({rows:[{id:104,kind:"Cabin",card:"Trio",note:"",details:[]}]},{left:0,top:0,width:20,height:20})',page);
  assert.equal(landings.at(-1),200+i);
  assert(flight.frames.at(-1).transform.includes('translate('+(200+i)+'px,70px)'));
  if(i===1)flight.oncancel();else flight.onfinish();
  assert.equal(removed.length,i+1);
 }
 reduced=true;
 vm.runInContext('cartAdded({rows:[{id:0,kind:"Fruit",card:"Trio",note:"",details:[]}]},{})',page);
 assert.match(nodes.notice.textContent,/Added Fruit/);
 assert.equal(landings.length,3);
}
{
 let calls=0;
 context.target={animate(){calls++}};
 elements.app.querySelector=selector=>selector==='.shop-carousel .tag'?context.target:null;
 context.window.matchMedia=()=>({matches:true});
 const accents='pressMark(target);inkStamp(target);turnOffer(target);';
 vm.runInContext(accents,context);
 assert.equal(calls,0);
 context.window.matchMedia=()=>({matches:false});
 vm.runInContext(accents,context);
 assert.equal(calls,4);
}
console.log('Cart feedback, flight cleanup and reduced motion passed');

// The sidebar and the temporary mobile wallet must both land at the selected
// card's actual sleeve. Simulate an offscreen slot and an expanded wallet.
{
 const motions=[],routes=[],listeners=new Map();
 const piece=kind=>({
  style:{setProperty(){}},classList:{add(){}},setAttribute(){},append(){},offsetHeight:60,
  animate(frames,options){
   const effect={kind,frames,options,cancel(){this.cancelled=true}};
   motions.push(effect);return effect;
  },
  remove(){this.removed=true}
 });
 let hidden=false,reduced=false;
 const tray=piece('tray'),pocket=piece('pocket'),mobile=piece('mobile');
 const slot=piece('slot');
 const key='.wallet-slot[data-do="card:Signature"]';
 const source={getBoundingClientRect:()=>({left:180,top:150,width:300,height:190})};
 const root={...element,querySelector:q=>q===key?slot:q.includes('aria-label="Signature"')?source:null};
 slot.closest=()=>({cloneNode:()=>tray});
 slot.getBoundingClientRect=()=>({width:hidden?0:160,height:37,top:450,bottom:487,left:750});
 slot.querySelector=mobile.querySelector=()=>pocket;
 mobile.getBoundingClientRect=()=>({width:125,height:37,top:50+parseFloat(tray.style.top||0),bottom:87,left:195});
 tray.querySelector=q=>q===key?mobile:piece('notes');
 const screen={...document,getElementById:id=>id==='app'?root:elements[id],
  createElement:()=>piece('flight'),body:{...document.body,append(el){routes.push(el)}}};
 const page=vm.createContext({document:screen,window:{...window,innerHeight:800,innerWidth:1000,
  addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k),matchMedia:()=>({matches:reduced})},
  localStorage:{getItem:()=>null,setItem(){}},NodeFilter:{},setTimeout(){},clearTimeout(){}});
 vm.runInContext(code,page);
 const launch=()=>vm.runInContext("pocketCard('Signature',cardOrigin(app,'Signature'))",page);
 launch();
 assert(motions[0].frames[0].transform.includes('translate(180px,150px)'));
 assert(motions[0].frames[2].transform.includes('translate(750px,387px)'));
 assert.equal(motions[1].kind,'pocket');
 assert.equal(motions[1].frames[0].opacity,0);
 assert.equal(motions[1].frames.at(-1).transform,'none');
 motions.at(-1).onfinish();
 assert(routes[0].removed&&motions.every(m=>m.cancelled));
 hidden=true;motions.length=0;launch();
 assert.equal(motions[0].kind,'tray');
 assert(motions[1].frames[2].transform.includes('translate(195px,'));
 listeners.get('resize')();
 assert(routes[1].removed&&motions.every(m=>m.cancelled));
 reduced=true;launch();assert.equal(routes.length,2);
}
console.log('Card flight, pocket masking, mobile fallback and cancellation passed');

// Drive the real end-of-month UI against a disposable save and clock.
{
 const elements={app:{...element},panel:{...element},notice:{},seed:{value:'NEXT'},
  redemption:{...element,dataset:{},style:{setProperty(){},removeProperty(){}},querySelector:()=>({})}};
 const screen={...document,getElementById:id=>elements[id]??(id.startsWith('redeem')||id.startsWith('points')?elements[id]={...element}:null)};
 const saved=new Map();
 let frame,reduced=false;
 const clock=vm.createContext({document:screen,window:{...window,matchMedia:()=>({matches:reduced})},NodeFilter:{},assert,
  localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
  requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){frame=null},setTimeout(){},clearTimeout(){}});
 const run=expr=>vm.runInContext(expr,clock);
 run(code);
 run(`
  const sample={details:[['Trio · 2× on 600',1200]],cr:-600,pts:1200,card:'Trio'};
  const ordinary=paymentBeats(sample,2),late=paymentBeats(sample,2,false,true),last=paymentBeats(sample,2,false,true,true);
  assert(late.steps[0].ms>ordinary.steps[0].ms);
  assert(last.bankAt-late.bankAt>=1000&&last.ripAt-last.bankEnd>late.ripAt-late.bankEnd);
  assert.deepEqual([0,.5,1].map(t=>redemptionAmount(8000,t)),[0,7000,8000]);
  close();inGuide=false;s=newRun('LAST',['Trio'],'cruise','custom',[],true);s.week=4;
  s.points=TARGET-750;s.u.active=['opportunity'];s.u.earned=1500;goto('shop');
  input('end');
  assert($('redemption').innerHTML.includes('140,000'));input('back-to-market');
  assert.equal(s.points,TARGET-750);assert.equal(s.phase,'shop');
  input('end');input('redeem');input('redeem');
  assert.equal(loadSave().points,TARGET);assert.equal(loadSave().phase,'done');
  assert.equal(s.log.filter(r=>r.kind==='Opportunity').length,1);
  input('continue');assert.equal(s.trip,'cruise');
 `);
 frame(0);frame(1870);
 assert.equal(elements.pointsLeft.textContent,'17,500');
 assert.equal(elements.pointsIn.textContent,'122,500');
 run("input('skip-count');assert.equal($('redemption').dataset.stage,'won')");
 assert.equal(frame,null);
 reduced=true;
 run(`
  input('celebrate');input('continue');assert.equal(s.trip,'resort');assert.equal(s.points,0);
  s.week=4;s.points=tripOf(s).goal-1;input('end');input('redeem');
  assert.equal($('redeemStatus').textContent,'1 point short.');
  assert.equal($('redemption').dataset.stage,'lost');
  input('next-month');assert(loadSave().needsWallet&&draft.campaign);
  assert.equal(records.cruise,TARGET);assert(unlocked.includes('Pivot'));
  assert.equal(recent[0].points,trips.resort.goal-1);
  s=newRun('ONE',['Trio'],'tour');s.week=4;goto('shop');input('end');input('redeem');
  input('next-month');assert(!draft.campaign&&draft.trip==='tour');
 `);
}
console.log('Final checkout pacing, month redemption, week perks and fresh drafts passed');
