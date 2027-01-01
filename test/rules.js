// Usage from project root: node test/run.cjs
const assert=require('node:assert/strict');
let checked=0;
function check(label,fn){try{fn();checked++}catch(e){console.error('FAIL',label);throw e}}
const eq=assert.deepStrictEqual;
const line=(id,card='Trio',v=false)=>({id,card,v});
// Reproduce pre-rotation saves whose cart tests require specific items together.
const fullShelf=(seed,wallet,trip,mode,ids,campaign)=>newRun(seed,wallet,trip,mode,ids,campaign,6);
const classicRun=(seed,wallet,trip,mode)=>newRun(seed,wallet,trip,mode,classicPool);
function fixture(wallet,cat=4){
 const s=classicRun('LAB',wallet);s.signaturePartners=[...classicPartners];
 s.credits=100000;s.cal[0]={cat,rate:3,locked:false};
 s.deals=catalog.map(([id,title,shop,price])=>({id,title,shop,price,cat:merchants[shop].cat,stock:10,initial:10}));
 for(const x of Object.values(s.exclusive))x.cat=-1;
 return s;
}
function play(s,id,c,v=false){return transact(s,line(id,c,v)).pts}
check('ten opening cards in four families',()=>{eq(families.map(f=>names.filter(c=>cards[c].family===f).length),[2,2,3,3,0])});
check('Reserve',()=>{eq(classicRun('A',['Reserve','Trio','Dividend']).credits,6000);eq(newRun('A').credits,5000)});
check('Trio',()=>{
 let s=fixture(['Trio','Reserve']);eq(play(s,0),1800);eq(play(s,2),1500);eq(play(s,14,'Reserve'),2700);eq(play(s,4),8300);eq(play(s,14),2700);
});
check('Exchange and Dividend',()=>{
 for(const [wallet,amount] of [[[],1500],[['Exchange'],2500],[['Dividend'],2100],[['Dividend','Exchange'],3500]]){
  let s=fixture(wallet);s.points=20000;convertPoints(s);eq(s.points,10000);eq(s.credits,100000+amount);assert.throws(()=>convertPoints(s));
 }
});
check('Signature and Companion',()=>{
 const s=fixture(['Signature','Companion']);eq(play(s,4,'Signature'),4600);eq(s.loyal.Evergreen.count,2);
 eq(play(s,5,'Companion'),16000);eq(play(s,5,'Companion'),6400);eq(play(s,0,'Signature'),2400);eq(s.loyal.Orchard.count,1);
 s.loyal.Byte={count:2,spent:false};eq(play(s,8,'Companion'),7000);
});
check('Seasonal and two independent caps',()=>{
 let s=fixture(['Seasonal','Trio'],2);eq(play(s,6,'Seasonal'),2000*5+700*2+2000*3);
 eq(play(s,4,'Seasonal'),1150*2);eq(s.u.cap,2000);eq(s.u.season,2000);
 let x=fixture(['Seasonal','Signature'],2);
 play(x,4,'Signature');eq(play(x,5,'Seasonal'),(2000*5+1200*2+850*3)*2);
});
check('Navigator, visible and hidden calendar, price and locks',()=>{
 let s=fixture(['Navigator']);s.points=50000;eq(calendarFee(s,'roll'),2000);
 eq(visible(s,2),false);eq(visible(s,3),true);
 calendarBuy(s,'reveal',2);eq(visible(s,2),true);eq(visible(s,3),true);
 assert.throws(()=>calendarBuy(s,'reveal',2));assert(calendarAllowed(s,'lock',2));
 end(s);calendarBuy(s,'lock',1);assert.throws(()=>calendarBuy(s,'reveal',3));
 eq(visible(s,3),true);eq(s.credits,100000);eq(reservedWeek(s),1);
 let original=copy(s.cal);calendarBuy(s,'bias',1);eq(s.cal.slice(0,3),original.slice(0,3));eq(s.weights,[0,1,0,0,0]);assert.throws(()=>calendarBuy(s,'bias',4));
 calendarBuy(s,'roll');calendarBuy(s,'roll');eq(s.cal[1],original[1]);eq(s.cal[0],original[0]);eq(s.points,50000-1500-4000);assert.throws(()=>calendarBuy(s,'roll'));
 s=newRun('ROAM');eq(visible(s,2),false);assert.throws(()=>calendarBuy(s,'lock',2));assert.throws(()=>calendarBuy(s,'roll'));end(s);advance(s);eq(visible(s,2),false);
});
check('Summit first big transaction and cap',()=>{
 let s=fixture(['Summit'],0);eq(play(s,14,'Summit'),2700);findDeal(s,11).price=4400;eq(play(s,11,'Summit'),24800);eq(play(s,7,'Summit'),6600);
});
check('Crown sequence and voucher',()=>{
 let s=fixture(['Trio','Crown','Exchange']);s.voucher=1;
 play(s,0);play(s,2);play(s,1,'Exchange');eq(s.u.used.length,1);eq(play(s,5,'Crown'),6400);
 eq(play(s,7,'Crown',true),14850);eq(s.voucher,0);eq(play(s,11,'Crown'),13400);assert.throws(()=>play(s,11,'Crown',true));
});
check('atomic order, stock and non-mutating preview',()=>{
 let s=classicRun('ROAM');delete s.signaturePartners;let a=line(4,'Signature'),b=line(5,'Signature');s.cart=[a,b];
 const first=copy(s),x=preview(s);eq(x.total,31000);eq(preview(s,[b,a]).total,22400);eq(s,first);
 assert.throws(()=>preview(s,[b,b]));assert.throws(()=>preview(s,[line(4,'Crown')]));assert.throws(()=>end(s));
 let y=checkout(s);eq(y.next.points,31000);eq(y.next.credits,550);eq(y.rows,x.rows);eq(findDeal(y.next,5).stock,0);eq(y.next.cart,[]);
 assert.throws(()=>preview(y.next,[a]));eq(s,first);
});
check('No starter can earn a weekly card offer, even from an old save',()=>{
 eq(names.length,10);
 for(const c of names){
  const x=newRun('START',[c]);
  eq(x.exclusive,{});assert(!cards[c].weeklyPT);
  x.exclusive[c]={cat:0,pts:3000};
  play(x,30,c);eq(x.u.offers,[]);
 }
});
check('The five weekly offers require payment on the right card and refresh at payday',()=>{
 const eligible=['Crown','Equinox','Jubilee','Keystone','Orbit'];
 const s=newRun('OFFERS',['Trio','Crown'],'cruise','custom',rewardIds);
 eq(Object.keys(s.exclusive).sort(),eligible);
 for(const c of eligible){
  const x=copy(s);x.wallet=['Trio',c];x.credits=50000;
  const pts=c==='Crown'?3000:1250;
  eq(x.exclusive[c].pts,pts);
  x.exclusive[c].cat=0;
  play(x,30);eq(x.u.offers,[]);
  const r=transact(x,line(30,c));eq(x.u.offers,[c]);
  assert(r.details.some(([key,n])=>key===c+' exclusive'&&n===pts));
  assert(!transact(x,line(30,c)).details.some(([key])=>key.includes('exclusive')));
  end(x);advance(x);eq(x.u.offers,[]);eq(x.exclusive[c].pts,pts);
 }
});
check('spend loyalty across weeks, one use',()=>{
 let s=fixture(['Trio']);play(s,6);eq(s.loyal.Mirage.count,2500);end(s);advance(s);
 let a=findDeal(s,6);eq(preview(s,[line(6)]).rows[0].details.at(-1)[1],'×2');eq(a.stock>0,true);
});
check('credit lines, wallet cap and replacements',()=>{
 let s=newRun('A');
 for(let w=1;w<=3;w++){end(s);const next=upgrades(s)[0].c;advance(s,0,w===3?s.wallet[0]:undefined);eq(s.wallet.length,Math.min(w+3,5));eq(income(s),5000+1000*Number(has(s,'Reserve')));eq(has(s,next),true)}
});
check('upgrade costs, targets, vouchers',()=>{
 for(const type of ['rank','mod','raise','voucher','card']){
  let s,i;for(let n=0;n<30;n++){s=newRun('T'+n,['Signature','Companion','Trio']);end(s);i=upgrades(s).findIndex(u=>u.t===type);if(i>=0)break}
  const u=upgrades(s)[i];s.points=10000;let balance=s[u.unit];advance(s,i,['rank','mod'].includes(type)?'Signature':undefined);
  eq(s[u.unit],balance-u.fee+(u.unit==='credits'?income(s):0));eq(s.week,2);
  if(type==='rank')eq(s.rank.Affinity,1);if(type==='mod')eq(s.bonus.Signature,1);if(type==='raise')eq(income(s),6500);if(type==='voucher')eq(s.voucher,1);
 }
});
check('skip saving and loss',()=>{
 let s=newRun('A');for(let w=1;w<=4;w++){end(s);if(w!==4)advance(s)}
 eq(s.credits,20000);eq(s.points,0);eq(s.phase,'done');assert.throws(()=>advance(s));assert.throws(()=>calendarBuy(s,'roll'));assert.throws(()=>end(s));
});
check('Only week 3 can be revealed early, costs credits and resets at the next stop',()=>{
 for(const [index,trip] of [...itinerary,'vacation'].entries()){
  const s=newRun('COST',['Trio'],trip==='vacation'?'island':trip);
  if(trip==='vacation'){s.trip='vacation';s.vacation=12}
  const fee=500*Math.min(index+1,5);
  const reject=(type,i)=>{const old=copy(s);assert.throws(()=>calendarBuy(s,type,i));eq(s,old)};
  eq(s.cal.map((p,i)=>visible(s,i)),[true,true,false,true]);
  assert(calendarAllowed(s,'reveal',2));reject('lock',1);end(s);
  eq(calendarFee(s,'reveal'),fee);
  for(const i of [-1,0,1,2.5,'2',4,NaN])reject('reveal',i);
  reject('lock',3);s.credits=fee-1;reject('reveal',2);
  s.credits=2*fee;s.points=10000;
  reject('reveal',3);calendarBuy(s,'reveal',2);
  eq(s.credits,fee);eq(s.points,10000);eq(s.log.at(-1).cr,-fee);
  eq(visible(s,3),true);eq(visible(s,2),true);reject('reveal',3);
  calendarBuy(s,'roll');eq(visible(s,3),true);eq(visible(s,2),true);
  reject('reveal',2);reject('reveal',3);
  eq(canReveal(s),true); // The weekly card reveal is separate.
 }
 const s=newRun('RESET',['Trio'],'cruise','custom',[],true);
 end(s);calendarBuy(s,'reveal',2);
 s.phase='done';s.points=TARGET;
 eq(visible(continuePassport(s),2),false);
});
check('Paid reveals while shopping preserve the cart and charge only once',()=>{
 for(const week of [1,2]){
  const s=fixture(['Trio']);s.week=week;s.cart=[line(0)];
  const fee=calendarFee(s,'reveal'),cost=s.deals.find(d=>d.id===0).price;
  s.credits=cost+fee-1;
  const before=copy(s);
  assert(!calendarAllowed(s,'reveal',2));assert.throws(()=>calendarBuy(s,'reveal',2));eq(s,before);
  s.credits++;calendarBuy(s,'reveal',2);
  eq(s.credits,cost);eq(s.log.at(-1).cr,-fee);eq(s.cart,before.cart);
  eq(s.phase,'shop');assert(visible(s,2));assert(calendarAllowed(s,'lock',2));
  assert.throws(()=>calendarBuy(s,'reveal',2));eq(checkout(s).next.credits,0);
 }
});
check('Week 4 is public from the start and shares the monthly reservation',()=>{
 for(const card of ['Trio','Navigator']){
  const x=newRun('FINAL',[card]);x.points=50000;
  const final=copy(x.cal[3]);
  assert(visible(x,3));assert(!visible(x,2));
  assert(calendarAllowed(x,'lock',3));
  end(x);calendarBuy(x,'bias',1);eq(x.cal[3],final);
  if(card==='Navigator')navigatorChoose(x,3,(final.cat+1)%5);
  else calendarBuy(x,'lock',3);
  eq(x.points,card==='Navigator'?48500:47500);
  eq(x.cal[3].rate,final.rate);eq(reservedWeek(x),3);
  assert.throws(()=>calendarBuy(x,'lock',1));
  const locked=copy(x.cal[3]);
  calendarBuy(x,'roll');eq(x.cal[3],locked);
  while(x.week<4){advance(x);assert(visible(x,3));eq(x.cal[3],locked);if(x.week<4)end(x)}
 }
});
check('weeks open on arrival without payment',()=>{
 const s=newRun('WAIT');
 for(let week=1;week<=4;week++){
  for(const i of [2,3])eq(visible(s,i),i===3||i<week);
  end(s);
  for(const i of [2,3])eq(visible(s,i),i===3||i<week);
  if(week<4)advance(s);
 }
});
check('Shopping reservations use settled points and preserve unpaid items',()=>{
 for(const mode of ['paid','free','change']){
  const s=fixture(mode==='paid'?['Trio']:['Trio','Navigator']);
  s.cart=[line(0)];s.points=mode==='paid'?999:0;
  calendarBuy(s,'reveal',2);
  if(mode==='paid'){
   const before=copy(s);assert.throws(()=>calendarBuy(s,'lock',2));eq(s,before);
   s.points++;
  }
  const cart=copy(s.cart),credits=s.credits,rate=s.cal[2].rate,cat=(s.cal[2].cat+1)%5;
  if(mode==='change'){navigatorChoose(s,2,cat);eq(s.cal[2].cat,cat)}
  else calendarBuy(s,'lock',2);
  eq(s.points,0);eq(s.credits,credits);eq(s.cart,cart);eq(s.phase,'shop');
  eq(s.cal[2].rate,rate);eq(reservedWeek(s),2);
  assert.throws(()=>calendarBuy(s,'lock',3));
  const next=checkout(s).next;end(next);
  assert.throws(()=>calendarBuy(next,'lock',3));eq(reservedWeek(next),2);
 }
});
check('one reservation per month across shopping and upgrades',()=>{
 for(const mode of ['paid','free','change']){
  const s=newRun('CAL',mode==='paid'?['Trio']:['Navigator']);s.points=30000;
  const reject=fn=>{const before=copy(s);assert.throws(fn);eq(s,before)};
  const reserve=()=>navigatorChoose(s,3,(s.cal[3].cat+1)%5);
  reject(()=>calendarBuy(s,'lock',0));reject(()=>calendarBuy(s,'lock',2));
  for(let i=1;i<=3;i++){
   reject(()=>calendarBuy(s,'roll'));reject(()=>calendarBuy(s,'bias',2));
   end(s);
   if(i===1){
    if(mode==='change')navigatorChoose(s,1,(s.cal[1].cat+1)%5);
    else calendarBuy(s,'lock',1);
    eq(s.points,mode==='paid'?29000:30000);
   }
   const protectedWeek=copy(s.cal[1]);
   reject(()=>calendarBuy(s,'other',2));reject(()=>calendarBuy(s,'bias',1.5));
   reject(reserve);reject(()=>calendarBuy(s,'lock',3));
   calendarBuy(s,'bias',0);calendarBuy(s,'roll');
   eq(s.cal[1],protectedWeek);advance(s);
  }
 }
 const last=newRun('ONLY');last.points=20000;
 for(let i=1;i<3;i++){end(last);advance(last)}
 end(last);assert.throws(()=>calendarBuy(last,'reveal',3));assert(calendarAllowed(last,'lock',3));
 calendarBuy(last,'roll');calendarBuy(last,'bias',1);
 eq(last.points,16500);calendarBuy(last,'lock',3);eq(reservedWeek(last),3);eq(visible(last,3),true);
});
check('calendar ledger records ordinary fees without changing credits',()=>{
 for(const own of [true,false]){
  let s=newRun('ROAM',own?['Navigator','Signature','Trio']:['Exchange','Signature','Trio']);
  s.points=5000;end(s);
  for(const [kind,index,regular] of [['roll',0,2000],['lock',1,own?0:1000],['bias',0,1500]]){
   const before=s.points;
   calendarBuy(s,kind,index);
   const last=s.log.at(-1);
   eq([last.fullFee,last.saved,last.pts,last.cr],[undefined,undefined,regular?-regular:0,0]);
   eq(s.points,before+last.pts);eq(s.credits,5000);
  }
 }
});
check('first and repeat purchases earn the same base rate, even on an old market',()=>{
 const s=fixture(['Trio','Signature']);
 findDeal(s,0).flash=1250; // An old save can still have an unclaimed first-copy flag.
 const a=line(0,'Trio'),b=line(0,'Signature');
 for(const lines of [[a,b],[b,a]]){
  const {rows,next}=preview(s,lines);
  for(const row of rows)eq(row.pts,row.card==='Trio'?1800:2400);
  eq(next.points,4200);
 }
 eq(preview(s,[a,a]).rows.map(r=>r.pts),[1800,1800]);
 const paid=checkout({...s,cart:[a]}).next;
 eq(checkout({...paid,cart:[a]}).total,1800);
 const run=newRun('ROAM');
 for(let i=0;i<4;i++){
  assert(run.deals.every(d=>!('flash' in d)));
  if(i<3){end(run);advance(run)}
 }
});
check('Signature labels match payment rates at every merchant',()=>{
 for(const [id,,shop,base] of catalog){
  const s=fixture(['Signature','Trio']);
  const r=transact(s,line(id,'Signature'));
  eq(partner(s,shop),['Evergreen','Orchard'].includes(shop));eq(r.details[0][1],base*(partner(s,shop)?4:2));
 }
});
check('Signature draws two distinct stamp merchants for the full seed',()=>{
 const pairs=new Set();
 for(let i=0;i<100;i++){
  const seed='SIG'+i,s=fullShelf(seed,['Signature','Trio']),pair=partnersFor(s);
  eq(new Set(pair).size,2);eq(pair.includes('Mirage'),false);
  eq(pair,drawPartners(seed));eq(pair,partnersFor(newRun(seed,['Trio'],'tour')));
  assert(pair.every(m=>stampVendor(m,s)));
  eq(drawPartners(seed,2),partnersFor(classicRun(seed,['Reserve'],'tour')));
  pairs.add(pair.slice().sort().join('/'));
  for(const d of s.deals){
   const r=preview(s,[line(d.id,'Signature')]).rows[0];
   eq(r.details[0][1],d.price*(pair.includes(d.shop)?4:2));
   eq(r.stamps.extra,pair.includes(d.shop));
  }
  const [a,b]=pair.map(m=>s.deals.filter(d=>d.shop===m).sort((x,y)=>x.price-y.price)[0]);
  const {rows}=preview(s,[line(a.id,'Signature'),line(b.id,'Signature')]);
  eq(rows.map(r=>r.stamps.extra),[true,false]);
  end(s);sellCard(s,'Signature');advance(s);eq(partnersFor(s),pair);
  eq(partnersFor(copy(s)),pair);
 }
 eq(pairs.size,6);
});
const practiceAt=(w=1)=>practiceJump(practiceMonth(),w);
const offerAt=(t,cart)=>({...t,stage:'upgrade',cart});
check('four practice markets, starting on Signature with a clean payday',()=>{
 const {s}=practiceModel(practiceMonth());
 eq(lessons.length,4);eq(practiceMarkets.length,4);eq(s.wallet,['Signature']);
 eq(s.credits,5000);eq(s.points,0);eq(s.cart,[]);
 eq(practiceQuote(s,0,'Signature').r.pts,8000);
 eq(practiceQuote(s,9,'Signature').r.pts,4000);
 eq(s,practiceModel(practiceMonth()).s);
});
check('first purchase, paid card, and unspent budget carry over',()=>{
 const t=offerAt(practiceMonth(),[practiceLine(0)]),paid=practiceModel(t);
 eq(paid.balance.credits,3000);eq(paid.balance.points,8000);eq(paid.balance.phase,'upgrade');
 const {s,carry}=practiceModel(practiceNext(t,'card'));
 eq(s.credits,8000);eq(carry,3000);eq(s.wallet,['Signature','Trio']);eq(s.points,4000);
 eq(s.loyal.Orchard.count,2);eq(s.week,2);eq(s.cart,[]);
 eq(practiceQuote(s,3,'Trio').r.pts,6000);
 eq(practiceQuote(s,3,'Signature').r.pts,4000);
 eq(practiceModel(practiceNext(t,'save')).s.wallet,['Signature']);
 assert.throws(()=>practiceNext(t,'raise'));
});
check('higher payday changes both later paychecks, and upgrades never overdraft',()=>{
 const cheap=offerAt(practiceNext(offerAt(practiceMonth(),[practiceLine(1)]),'card'),[practiceLine(1)]);
 assert.throws(()=>practiceNext(cheap,'raise'));
 const t=offerAt(practiceAt(2),[practiceLine(3,'Trio')]);
 const raised=practiceNext(t,'raise'),saved=practiceNext(t,'save');
 const x=practiceModel(raised),y=practiceModel(saved);
 eq(y.s.points-x.s.points,6500);eq(x.s.credits-y.s.credits,1500);eq(x.paycheck,6500);
 eq(practiceModel(practiceNext(offerAt(raised,[practiceLine(4)]),'save')).paycheck,6500);
});
check('both hotel orders work, only Signature sets up both stamps in one purchase',()=>{
 const t={...practiceAt(3),stage:'cart',cart:[practiceLine(5),practiceLine(4)]};
 const m=practiceModel(t),z=[practiceLine(4),practiceLine(5)];
 eq(m.cart.total,20000);eq(m.cart.cost,4000);
 const rev=practiceModel({...t,cart:z});
 eq(rev.cart.total,28000);eq(rev.cart.next.loyal.Evergreen.spent,true);
 eq(practiceModel({...t,cart:[practiceLine(4,'Trio'),practiceLine(5)]}).cart.total,14000);
});
check('final checkout uses actual promotion caps, loyalty, and card boost',()=>{
 const t=practiceAt(4),m=practiceModel(t);
 eq(m.paycheck,6500);eq(m.s.points,58500);eq(m.s.bonus.Trio,1);
 const q=practiceQuote(m.s,3,'Trio');eq(q.base,3);eq(q.boost,1);eq(q.bonus,4000);eq(q.r.pts,12000);
 const cart=[practiceLine(3,'Trio'),practiceLine(5),practiceLine(0)];
 const done=practiceModel({...t,stage:'done',cart});eq(done.balance.phase,'done');
 eq(done.weeks.length,4);eq(done.balance.points,88500);eq(done.balance.credits,0);
 eq(done.weeks.reduce((sum,w)=>sum+w.earned-w.fee,0),done.balance.points);
 eq(done.balance.log.filter(r=>r.kind==='Payday').length,4);
 const split=practiceModel({...t,cart:[practiceLine(13,'Trio'),practiceLine(3,'Trio')]});
 eq(split.cart.next.u.cap,2000);
 eq(practiceQuote(split.s,2,'Trio').bonus,0);
 eq(practiceModel({...t,stage:'done',cart:[practiceLine(2)]}).balance.points<weekendGoal,true);
});
check('every upgrade or save branch can finish the four sessions',()=>{
 function visit(t){
  const {s}=practiceModel(t);
  if(s.week===4){const last={...t,cart:[practiceLine(3)],stage:'done'};assert(validPractice(last));return 1}
  const now=offerAt(t,[practiceLine([0,0,5][s.week-1])]);
  return ['save',...practiceOffers(s).map(o=>o.target||o.t)].reduce((count,pick)=>count+visit(practiceNext(now,pick)),0);
 }
 assert(visit(practiceMonth())>=8);
});
check('month resume and replay honor custom decisions and reject malformed history',()=>{
 const t=practiceNext(offerAt(practiceMonth(),[practiceLine(1)]),'save');
 const v=practiceNext(offerAt(t,[practiceLine(0)]),'raise');
 const before=copy(v);
 for(const stage of ['shop','cart','receipt','upgrade']){
  const saved={...v,cart:[practiceLine(5)],stage};assert(validPractice(copy(saved)));
  eq(practiceModel(saved),practiceModel(copy(saved)));
 }
 eq(practiceJump(v,2),t);eq(v,before);
 for(const bad of [{stage:'done'},{stage:'cart'},{cart:[practiceLine(4)]},{cart:[practiceLine(0,'Crown')]},{cart:[practiceLine(0),practiceLine(0)]},{past:[{}]},{stage:'receipt'}])assert(!validPractice({...practiceMonth(),...bad}));
 assert(!validPractice({...practiceAt(4),cart:[practiceLine(3)],stage:'upgrade'}));
});
check('display styles cover all families and the entire shop without changing partner rules',()=>{
 for(const name of names)assert(cardName(name,true).includes(cards[name].family+' '+name));
 const styles=new Set();
 for(const [id,title,shop] of catalog){
  const d={id,title,shop};
  styles.add(dealStyle(d));assert(dealName(d).includes(title));
  eq(dealName(d),dealName({id,kind:title,shop}));
 }
 eq(styles,new Set(families));
 for(const id of [5,6])eq(dealStyle({id,shop:catalog.find(d=>d[0]===id)[2]}),cards.Crown.family);
 const {s}=practiceModel(practiceAt(3));eq(practiceQuote(s,5,'Signature').base,4);
 eq(dealStyle(findDeal(practiceModel(practiceAt(2)).s,3)),cards.Trio.family);
});
// A deliberately inefficient start. Keeps only a narrow path to the island.
function roughStart(){
 const first=practiceNext(offerAt(practiceMonth(),[9,10].map(id=>practiceLine(id))),'card');
 return practiceNext(offerAt(first,[3,3,2,1].map(id=>practiceLine(id))),'raise');
}
check('a trapped third-week basket gets a reversible, feasible suggestion',()=>{
 const t={...roughStart(),stage:'cart',cart:[practiceLine(7)]};
 const m=practiceModel(t),before=copy(m.s);
 eq(m.s.points,10500);eq(m.s.credits,6500);
 assert(!practiceFits(m.s,t.cart));eq(practiceRecovery(t),null);
 const fix=practiceFix(m.s);
 assert(practiceFits(m.s,fix.cart));eq(m.s,before);
 eq(fix.cart,[practiceLine(7),practiceLine(4)]);
 assert(practiceChoices(practiceModel({...t,cart:fix.cart}).cart.next).some(c=>c.safe));
});
check('the same cart can be safe or unsafe depending on the last upgrade',()=>{
 const t=offerAt(roughStart(),[practiceLine(7),practiceLine(14)]);
 const {balance}=practiceModel(t);
 const picks=practiceChoices(balance);eq(picks.map(c=>[c.pick,c.safe]),[['save',false],['Signature',false],['Trio',true]]);
 const good=practiceNext(t,'Trio'),s=practiceModel(good).s;
 eq(practiceRecovery(good),null);
 const winning=[3,0,7].map(id=>practiceLine(id,'Trio'));
 const last=practiceModel({...good,cart:winning,stage:'done'});
 eq(last.balance.points,80500);eq(last.balance.credits,0);
 eq(s.points-practiceMinimum(s),500);
 const loss={...good,cart:[practiceLine(2)],stage:'done'};
 assert(practiceFits(s,loss.cart));eq(practiceRecovery(loss),null);
 assert(practiceModel(loss).balance.points<weekendGoal);
 eq(practiceChoices(last.balance),[]);
});
check('legacy practice saves recover the closest safe decision, without changing a completed result',()=>{
 const old=offerAt(roughStart(),[practiceLine(7)]);
 eq(practiceRecovery(old),{...old,stage:'cart'});
 eq(practiceRecovery(practiceNext(old,'save')),{...old,stage:'cart'});
 const redoOffer=offerAt(roughStart(),[practiceLine(7),practiceLine(14)]);
 const t=practiceNext(redoOffer,'Signature');
 eq(practiceRecovery(t),redoOffer);
 eq(practiceRecovery({...t,stage:'done',cart:[practiceLine(7)]}),null);
});
check('saved credits and stamps matter more than a fixed weekly point target',()=>{
 let a=practiceNext(offerAt(practiceMonth(),[practiceLine(1)]),'card');
 eq(practiceModel(a).s.points,0);eq(practiceRecovery(a),null);
 a=practiceNext(offerAt(a,[practiceLine(1)]),'save');
 eq(practiceRecovery(a),null);
 const s=practiceModel(practiceAt(4)).s;
 const base=practiceMinimum(s);
 const more={...s,credits:s.credits+1000};
 assert(practiceMinimum(more)<base);
 const loyal=copy(s);loyal.loyal.Evergreen={count:2,spent:false};
 assert(practiceMinimum(loyal)<base);
});
check('all opening tiers allow more credits without raising required points',()=>{
 for(const [k,values] of Object.entries(practiceLimits)){
  for(let i=10;i<values.length;i++){
   assert(Number.isFinite(values[i])&&values[i]>=0,k);
   assert(values[i]<=values[i-1],k);
  }
 }
});
check('Trio counts small purchases across weeks, only once per month',()=>{
 let s=fixture(['Trio','Signature']);
 const post=id=>transact(s,line(id));
 post(1);post(1);eq(Object.keys(s.u.marks),['0']);
 post(12);eq(Object.keys(s.u.marks),['0','1']);
 end(s);advance(s);play(s,14,'Signature');assert(!s.u.diverse);
 const qualifies=r=>r.details.some(([k,p])=>k.includes('three categories')&&p===6000);
 assert(qualifies(post(4)));end(s);advance(s);
 for(const d of s.deals)assert(!qualifies(post(d.id)));
 assert(s.u.diverse);
});
check('Changing trips leaves payment sequences and ordinary loyalty intact',()=>{
 for(const trip of itinerary){
  let s=fixture(['Signature','Trio','Companion']);s.trip=trip;
  const first=line(4,'Signature'),next=line(3);
  eq(preview(s,[first,next]).total,4600+3300);
  s.cart=[first];s=checkout(s).next;
  eq(play(s,3),3300);eq(play(s,2,'Signature'),1000);
  eq(play(s,5,'Companion'),6400*2.5);
  eq(play(s,4,'Signature'),4600);
 }
 eq(tripOf({}).goal,TARGET);
});
check('a tie on the villa leaves two distinct flights',()=>{
 const a=practiceLine;
 const t=practiceNext(offerAt(practiceAt(2),[a(3,'Trio'),a(0,'Trio'),a(2,'Trio'),a(1)]),'raise');
 for(const [card,flight] of [['Signature',12000],['Trio',6000]]){
  const u=offerAt(t,[a(4),a(5,card)]);
  const m=practiceModel(u);eq(m.cart.rows[1].pts,24000);eq(m.balance.points,53500);
  assert(practiceChoices(m.balance).find(c=>c.pick==='save').safe);
  eq(practiceQuote(practiceModel(practiceNext(u,'save')).s,7,'Trio').r.pts,flight);
 }
});
check('Navigator unlocks only the tapped week and keeps it after sale',()=>{
 const s=newRun('FREE',['Trio','Navigator'],'tour');s.credits=0;
 s.peek=true; // Legacy auto-preview flag cannot expose a hidden week.
 eq(visible(s,3),true);eq(calendarFee(s,'reveal'),0);
 end(s);assert(!navigatorEligible(s,2));assert.throws(()=>calendarBuy(s,'lock',2));
 assert.throws(()=>calendarBuy(s,'reveal',3));calendarBuy(s,'reveal',2);
 eq([s.credits,s.points,s.navigatorUsed,reservedWeek(s)],[0,0,false,-1]);
 assert(navigatorEligible(s,2));sellCard(s,'Navigator');
 eq(calendarFee(s,'reveal'),1500);assert(visible(s,2));assert(visible(s,3));
});
check('Navigator changes only one future category, reservation and usage',()=>{
 const s=newRun('PLAN',['Navigator','Signature','Seasonal']);
 s.points=30000;end(s);
 calendarBuy(s,'reveal',2);
 const old=copy(s),cat=(s.cal[2].cat+1)%cats.length;
 navigatorChoose(s,2,cat);
 const expected=copy(old);
 expected.cal[2].cat=cat;expected.cal[2].locked=true;expected.navigatorUsed=true;
 const entry=s.log.at(-1);
 eq(entry,{week:1,kind:'Navigator · Set week 3 promotion',calendar:'navigator',targetWeek:3,
  fromCat:old.cal[2].cat,toCat:cat,rate:old.cal[2].rate,cr:0,pts:0});
 expected.log.push(entry);eq(s,expected);
 eq(preview(s).rows,preview(old).rows);
 calendarBuy(s,'bias',2);calendarBuy(s,'roll');
 eq(s.cal[2],expected.cal[2]);eq(s.cal[1],forecast(s,1));
 eq(s.u.rerolls,1);eq(s.u.influenced,true);
});
check('Navigator rejects invalid commands atomically',()=>{
 const s=newRun('PLAN',['Navigator']);
 const fail=(i,cat)=>{
  const before=copy(s);assert.throws(()=>navigatorChoose(s,i,cat));eq(s,before);
 };
 fail(2,(s.cal[2].cat+1)%5);end(s);
 for(const i of [-1,0,1.5,'1',4,NaN])fail(i,1);
 for(const c of [-1,5,'2',1.5,NaN,s.cal[1].cat])fail(1,c);
 const other=(s.cal[3].cat+1)%5;
 s.week=2;fail(0,other);fail(1,other);
 s.week=4;fail(3,other);
 s.week=2;s.phase='done';fail(3,other);
 s.phase='upgrade';s.cal[3].locked=true;fail(3,other);
 s.cal[3].locked=false;s.wallet=[];fail(3,other);
 s.wallet=['Navigator'];s.practice=true;fail(3,other);
 s.practice=false;assert(navigatorEligible(s,3));assert.throws(()=>calendarBuy(s,'reveal',3));
 calendarBuy(s,'reveal',2);navigatorChoose(s,2,(s.cal[2].cat+1)%5);fail(3,other);
});
check('Navigator acquired late, exercised during upgrade, persists after replacement',()=>{
 const s=newRun('PLAN');
 end(s);advance(s);s.wallet.push('Navigator');startWeek(s);end(s);
 assert(!visible(s,2));calendarBuy(s,'reveal',2);
 const control=copy(s);
 navigatorChoose(s,2,(s.cal[2].cat+1)%5);
 advance(s);advance(control);
 const stock=x=>x.deals.map(({id,title,price,stock})=>[id,title,price,stock]).sort((a,b)=>a[0]-b[0]);
 eq(stock(s),stock(control));eq(s.navigatorUsed,true);
 s.wallet.pop();eq(visible(s,3),true);eq(visible(s,2),true);
 s.wallet.push('Navigator');eq(navigatorEligible(s,3),false);
 eq(newRun('PLAN',s.wallet).navigatorUsed,false);
});
check('one of three, stable draft, unchanged markets and no extra slot income',()=>{
 const seen=new Set();
 for(let i=0;i<200;i++){
  const seed='DRAFT'+i,offers=starterOffers(seed);
  eq(offers,starterOffers(seed));eq(offers.length,3);eq(new Set(offers).size,3);
  for(const first of offers){
   seen.add(first);
   const w=[first],run=newRun(seed,w,'tour','draft');
   eq({...run,mode:'custom'},newRun(seed,w,'tour'));
   eq(run.deals,newRun(seed).deals);
   eq(run.wallet,w);eq(income(run),first==='Reserve'?6000:5000);
  }
  assert.throws(()=>newRun(seed,offers,'cruise','draft'));
  assert.throws(()=>newRun(seed,[names.find(c=>!offers.includes(c))],'tour','draft'));
 }
 eq(seen.size,names.length);
 for(let size=1;size<=5;size++)eq(income(newRun('PAY',names.filter(c=>c!=='Reserve').slice(0,size))),5000);
});
check('buy once per offer, stable after late reveal, replace at five, reset on payday',()=>{
 for(let i=0;i<40;i++){
  const s=newRun('CART'+i,['Signature','Companion','Trio']);s.points=40000;assert.throws(()=>buyUpgrade(s,0));
  end(s);
  const original=upgrades(s),expected=copy(s);
  revealCard(expected);
  const take=j=>{
   const u=upgrades(s)[j],balance=s[u.unit],target=upgradeTargets(s,u.t)?.[0];
   if(pocketFull(s,u.t))usePerk(s,s.voucher?'voucher':s.pocket[0]);
   buyUpgrade(s,j,target);
   eq(s[u.unit],balance-u.fee);eq(s.phase,'upgrade');eq(s.week,1);
   assert.throws(()=>buyUpgrade(s,j,target));
   eq(upgrades(copy(s))[j].sold,true);
  };
  take(0);take(2);
  eq(upgrades(s).map(u=>u.title),original.map(u=>u.title));
  revealCard(s);eq(upgrades(s).map(u=>u.title),upgrades(expected).map(u=>u.title));
  eq(upgrades(s)[3].sold,true);assert.throws(()=>buyUpgrade(s,3,s.wallet[0]));
  take(1);take(4);take(5);eq(s.wallet.length,5);
  const before=copy(s);assert.throws(()=>buyUpgrade(s,2));eq(s,before);
  const old=s.wallet[0];buyUpgrade(s,2,old);eq(s.wallet.length,5);eq(has(s,old),false);
  eq(upgrades(s).every(u=>u.sold),true);eq(s.revealWeek,1);
  const carried=s.credits;advance(s);eq(s.credits,carried+income(s));
  eq(s.week,2);eq(upgrades(s).some(u=>u.sold),false);
 }
});
check('boost once per card, even after replacement, reload and reacquisition',()=>{
 const s=classicRun('FAMILY13',['Signature','Trio','Reserve','Dividend','Summit']);
 s.points=20000;end(s);
 buyUpgrade(s,2,'Reserve');buyUpgrade(s,3,'Trio');
 eq(s.bonus.Reserve,1);eq(s.rank.Foundation,1);
 buyUpgrade(s,0,'Reserve');eq(familyComplete(s,'Foundation'),false);
 advance(s);
 const status=x=>preview(x,[line(1)]).rows[0].details.some(([k])=>k.startsWith('Foundation status'));
 eq(status(s),false);
 end(s);buyUpgrade(s,0,'Crown');
 const loaded=copy(s);eq(familyComplete(loaded,'Foundation'),true);
 eq(loaded.bonus.Reserve,1);eq(upgradeTargets(loaded,'mod').includes('Reserve'),false);
 assert.throws(()=>buyUpgrade(loaded,2,'Reserve'),/unboosted/);eq(loaded,s);
 buyUpgrade(loaded,2,'Trio');eq(loaded.bonus.Trio,1);
 const restored=copy(loaded);advance(restored);eq(status(restored),true);
 buyUpgrade(loaded,3,'Reserve');eq(loaded.rank.Foundation,2);
});
check('status unlocks after completing a pair in the same shop and only applies to that family',()=>{
 const s=classicRun('PAIR13',['Signature','Trio']);end(s);
 eq(upgradeTargets(s,'rank'),[]);
 const before=copy(s);
 assert.throws(()=>buyUpgrade(s,2,'Trio'),/complete family/);eq(s,before);
 buyUpgrade(s,0);eq(upgradeTargets(s,'rank'),['Trio','Reserve']);
 assert.throws(()=>buyUpgrade(s,2,'Signature'),/complete family/);
 buyUpgrade(s,2,'Reserve');advance(s);
 for(const card of s.wallet){
  const r=preview(s,[line(1,card)]).rows[0];
  eq(r.details.find(([k])=>k.startsWith('Foundation status'))?.[1],card==='Signature'?undefined:-r.cr);
 }
});
check('selling is limited to held cards between weeks and leaves a playable wallet',()=>{
 const s=classicRun('SELL',['Reserve','Trio','Signature']);
 const reject=(x,c)=>{const before=copy(x);assert.throws(()=>sellCard(x,c));eq(x,before)};
 reject(s,'Reserve');end(s);
 reject({...s,week:4},'Reserve');reject({...s,practice:true},'Trio');
 reject({...s,cart:[line(1)]},'Trio');reject(s,'Dividend');
 s.bonus.Reserve=1;s.rank.Foundation=1;
 const before=copy(s);
 sellCard(s,'Reserve');
 eq(s.credits,before.credits+150);eq(s.points,before.points);
 eq(s.log.at(-1),{kind:'Sold Reserve',week:1,pts:0,cr:150});
 eq(s.bonus.Reserve,1);eq(familyComplete(s,'Foundation'),false);
 eq(income(s),5000);eq(s.starters,before.starters);
 reject(s,'Reserve');sellCard(s,'Signature');reject(s,'Trio');
 advance(s);eq(s.credits,before.credits+300+5000);eq(s.wallet,['Trio']);
 eq(s.credits,s.log.reduce((n,r)=>n+r.cr,0));
});
check('selling before a reveal freezes the inventory and never restocks a bought offer',()=>{
 for(let n=0;n<30;n++){
  const s=classicRun('SELL'+n,['Signature','Trio','Dividend']);
  end(s);s.credits=450;
  const original=copy(s);revealCard(original);
  const offer=upgrades(s)[0];
  assert.throws(()=>buyUpgrade(s,0));
  sellCard(s,'Signature');eq(s.credits,600);
  buyUpgrade(s,0);eq(s.credits,0);sellCard(s,offer.c);eq(s.credits,150);
  const loaded=copy(s);revealCard(loaded);
  eq(upgrades(loaded).map(u=>u.title),upgrades(original).map(u=>u.title));
  eq(upgrades(loaded)[0].sold,true);assert.throws(()=>buyUpgrade(loaded,0));
  advance(loaded);eq(loaded.upgradeShop,undefined);
 }
});
check('a full-wallet trade matches selling first and cannot debit a failed purchase',()=>{
 for(const i of [0,1]){
  const s=classicRun('CREDIT',['Signature','Trio','Reserve','Exchange','Dividend']);end(s);
  s.credits=449;s.points=3999;
  const before=copy(s);assert.throws(()=>buyUpgrade(s,i,'Reserve'));eq(s,before);
  s.credits=450;s.points=4000;
  assert.throws(()=>buyUpgrade(s,i,'SignatureX'));
  const separate=copy(s);
  sellCard(separate,'Reserve');buyUpgrade(separate,i);
  buyUpgrade(s,i,'Reserve');eq(s,separate);
  eq(s.credits,i?600:0);eq(s.points,i?0:4000);eq(s.wallet.length,5);
 }
});
check('an unaffordable purchase leaves the shop intact',()=>{
 const s=newRun('NOFUNDS');end(s);s.credits=599;s.points=3999;
 const start=copy(s);for(const i of [0,1,99])assert.throws(()=>buyUpgrade(s,i));
 eq(s,start);
});
check('reveal once per shop, free to see, costs points to take, expires on advance',()=>{
 for(let w=1;w<=3;w++)for(let i=0;i<25;i++){
  const s=newRun('MORE'+i);s.points=20000;
  assert.throws(()=>revealCard(s));
  while(s.week<w){end(s);advance(s,0)}
  end(s);const before=upgrades(s),balance=[s.credits,s.points];
  revealCard(s);assert.throws(()=>revealCard(s));
  eq([s.credits,s.points],balance);
  const list=upgrades(s),third=list[2];
  eq(list.slice(0,2).concat(list.slice(3)),before);
  eq(new Set([...s.wallet,...list.slice(0,3).map(o=>o.c)]).size,s.wallet.length+3);
  eq(upgrades(copy(s)),list);eq(third.fee,4000);eq(third.unit,'points');
  const broke={...copy(s),points:3999};
  assert.throws(()=>advance(broke,2,s.wallet[0]));
  const pass=copy(s);advance(pass);end(pass);
  eq(canReveal(pass),w<3);eq(upgrades(pass).filter(o=>o.c).length,2);
  const old=s.wallet[0];
  if(w===3)assert.throws(()=>advance(s,2));
  advance(s,2,w===3?old:undefined);
  eq(s.points,balance[1]-4000);assert(has(s,third.c));eq(has(s,old),w!==3);
  eq(s.wallet.length,Math.min(5,3+w));
  end(s);
  if(w<3){revealCard(s);eq(s.revealWeek,w+1);assert.throws(()=>revealCard(s))}
  else assert.throws(()=>revealCard(s));
 }
 const practice=practiceStock(classicRun('BAY',['Signature']));end(practice);assert.throws(()=>revealCard(practice));
});
check('Collection gates, independent family ladders and starter fixtures',()=>{
 const seed='COLLECT',starter=newRun(seed);
 eq(runCards(),names);eq(runShops(starter),baseShops);
 eq(allNames.length,34);eq(allItems.length,37);eq(rewardIds.length,34);
 assert.throws(()=>newRun(seed,['Pivot']));
 assert(!validStarters(seed,['Pivot','Trio','Summit'],'custom'));
 const wins={cruise:'Pivot',resort:'Patron',tour:'Relay',rail:'Concierge',island:'Compound'};
 eq(pinnacle.length,6);
 for(const c of [...pinnacle,'Reserve','Dividend'])assert.throws(()=>newRun(seed,[c]),/Locked card/);
 for(const [trip,reward] of Object.entries(wins)){
  const s=newRun(seed,['Trio'],trip);s.points=trips[trip].goal;
  const expected=[reward,...pinnacle].sort();
  eq(earnedRewards(s),[]);s.phase='done';eq(earnedRewards(s).sort(),expected);
  eq(earnedRewards(starter,{[trip]:s.points}).sort(),expected);s.points--;eq(earnedRewards(s),[]);
  eq(runCards(s.unlocks),names);
 }
 const mixed=newRun(seed,['Trio','Exchange','Signature','Seasonal','Summit'],'cruise','custom',pinnacle);
 eq(earnedRewards(mixed).sort(),['Mosaic','Reserve']);
 const full=newRun(seed,['Trio','Signature','Companion','Navigator','Seasonal']);
 eq(earnedRewards(full),['Reserve']);
 // Check reachability from actual milestones, including the new starters.
 let pool=[];
 for(const wallet of [['Exchange','Echo'],full.wallet,['Trio','Pocket','Reserve'],['Exchange','Echo','Dividend'],
  ['Signature','Scout','Companion'],['Seasonal','Eclipse','Navigator']]){
  const run=newRun(seed,wallet,'cruise','custom',pool);
  const awards=earnedRewards(run).filter(c=>!pool.includes(c));
  eq(awards.length,1);assert(!runCards(run.unlocks).includes(awards[0]));pool.push(...awards);
 }
 pool.push(...Object.values(wins),...earnedRewards(mixed),...pinnacle);
 for(const f of families.filter(f=>f!=='Pinnacle')){
  const held=runCards(pool).filter(c=>cards[c].family===f).slice(0,5);eq(held.length,5);
  const run=newRun(seed,held,'cruise','custom',pool);
  eq(earnedRewards(run).filter(id=>cards[id]?.family===f&&!pool.includes(id)).length,1);
  run.wallet=held.slice(0,2);assert(familyComplete(run,f));
  run.wallet.pop();assert(!familyComplete(run,f));
 }
});
check('Echo works before any unlock',()=>{
 const run=newRun('ECHO',['Echo']);
 const r=preview(run,[line(30,'Echo'),line(30,'Echo')]);
 eq(r.rows.map(x=>x.details[0][1]),[2,4].map(rate=>rate*findDeal(run,30).price));
});
check('Pivot respects paid and pending purchases, keeps rates, offers and reservation',()=>{
 const s=newRun('SWITCH',['Pivot','Seasonal','Navigator'],'tour','custom',['Pivot']);
 const promo=s.cal[0],rate=promo.rate,next=(promo.cat+1)%5,stock=copy(s.deals),offers=copy(s.exclusive);
 assert(!canPivot(newRun('SWITCH',['Navigator'])));
 assert.throws(()=>redirectPromo(s,promo.cat));assert.throws(()=>redirectPromo(s,10));
 s.cart=[line(30,'Pivot')];assert.throws(()=>redirectPromo(s,next));assert(!canPivot(checkout(s).next));s.cart=[];
 redirectPromo(s,next);eq(promo.cat,next);eq(promo.rate,rate);eq(s.exclusive,offers);eq(s.deals,stock);
 assert.throws(()=>redirectPromo(s,(next+1)%5));
 end(s);navigatorChoose(s,1,(s.cal[1].cat+1)%5);eq(reservedWeek(s),1);
 assert(!canPivot(s));advance(s);assert(canPivot(s));
 redirectPromo(s,(s.cal[1].cat+1)%5);eq(reservedWeek(s),1);assert(s.navigatorUsed);
});
check('Twelve listings cover every category, preserve loyalty visits and fit a held item',()=>{
 const profiles=[[],['Harvest'],['Skyway','Jetstream'],rewardIds];
 for(const version of [10,currentPoolVersion])for(const ids of profiles){
  const sizes=new Set();
  for(let i=0;i<100;i++){
   const seed='SHELF'+i,x=newRun(seed,['Trio'],'cruise','custom',ids,true,version);
   const old=fullShelf(seed,['Trio'],'cruise','custom',ids,true);
   eq(old.deals.length,13+visitingDeals(old).length);
   eq(x.exclusive,old.exclusive);eq(x.cal,old.cal);
   const visits={};
   for(let w=1;w<=4;w++){
    const deals=x.deals;
    sizes.add(deals.length);eq(new Set(deals.map(d=>d.id)).size,deals.length);
    eq(new Set(deals.map(d=>d.cat)).size,cats.length);
    for(const id of [30,31])eq(findDeal(x,id).initial,6);
    for(const m of new Set(deals.map(d=>d.shop)))visits[m]=(visits[m]||0)+1;
    const redraw=copy(x);redraw.cal[w-1].cat=(x.cal[w-1].cat+1)%5;startWeek(redraw);
    const sorted=d=>d.slice().sort((a,b)=>a.id-b.id);
    eq(sorted(redraw.deals),sorted(deals));
    if(w===4)break;
    end(x);const held=copy(x);
    held.wallet.push('Concierge');holdDeal(held,30);advance(held);
    eq(findDeal(held,130).price,findDeal(x,30).price);
    eq(new Set(held.deals.map(d=>d.cat)).size,cats.length);
    advance(x);eq(held.deals.length,version===10?Math.min(10,x.deals.length+1):12);
   }
   for(const m of baseShops)assert(visits[m]>=2);
   for(const m in visits)assert(visits[m]>=2&&runShops(x).includes(m));
   if(ids.includes('Skyway'))eq(visits.Skyway,4);
  }
  eq([...sizes].sort((a,b)=>a-b),version===10?[8,9,10]:[12]);
 }
 eq(fullShelf('LEGACY',['Trio'],'cruise','custom',rewardIds).deals.length,19);
});
check('Loyalty redemption, guest stock, and repeatable expanded runs',()=>{
 const s=fullShelf('GUEST',['Trio']);s.cart=Array(3).fill(line(1));
 const stamped=checkout(s).next;eq(earnedRewards(stamped),[]);
 stamped.cart=[line(0)];const paid=checkout(stamped).next;
 eq(earnedRewards(paid),['Harvest']);eq(earnedRewards(stamped),[]);eq(runShops(paid),baseShops);
 const seen=new Set(),drawn=new Set();
 for(let i=0;i<120;i++){
  const seed='INDEX'+i,offers=starterOffers(seed,rewardIds);
  assert(starterOffers(seed).every(c=>names.includes(c)));
  const x=newRun(seed,[offers[0]],'cruise','draft',rewardIds);
  const visits={};
  for(let w=1;w<=4;w++){
   const guests=x.deals.filter(d=>branches[d.shop]);
   eq(new Set(guests.map(d=>d.shop)).size,guests.length);
   x.credits+=10000;for(const d of guests){
    visits[d.shop]=(visits[d.shop]||0)+1;seen.add(d.id);
    assert(Math.abs(d.price-additions.find(a=>a[0]===d.id)[3])<=100);
    assert(transact(x,line(d.id,offers[0])).pts>0);
   }
   end(x);
   if(w<4){revealCard(x);for(const u of upgrades(x))if(u.c)drawn.add(u.c);advance(x)}
  }
  eq(visits.Skyway,4);for(const m in visits)assert(visits[m]>=2);
 }
 eq(seen.size,additions.length);eq(drawn.size,allNames.length);
});
check('Every unlocked points card has both a qualifying and a base purchase',()=>{
 const cases={
  Pocket:[500],Daybreak:[600],Mosaic:[700,{},['Seasonal','Signature','Dividend']],Keystone:[800,{},['Reserve','Trio']],
  Echo:[600,{previous:{cat:0,id:0}}],Flux:[400,{converted:true}],Relay:[600,{previous:{cat:0,card:'Trio'}}],
  Orbit:[600,{penultimate:0,previous:{cat:1}}],Scout:[600],Regular:[600,{},[],1],Patron:[600,{},[],3,true],
  Jubilee:[600,{},[],3],Eclipse:[600],Afterglow:[600,{cap:2000}],Equinox:[600,{previous:{cat:2}}],
  Crest:[600],Vista:[1500],Vault:[1200,{},['Trio','Crown','Summit','Signature']],Zenith:[2800]
 };
 eq(Object.keys(cases).sort(),Object.keys(specialRates).sort());
 for(const [c,[price,u={},others=[],count=0,spent=false]] of Object.entries(cases)){
  const s=newRun('RATES',[c,...others],'cruise','custom',rewardIds);
  s.cal[0].cat=c==='Eclipse'?1:0;
  s.deals[0]={id:0,shop:'Orchard',price,stock:c==='Crest'?1:3,cat:0,title:'Test'};
  s.credits=price+450;Object.assign(s.u,u);s.loyal.Orchard={count,spent};
  const bonus=preview(s,[line(0,c)]).rows[0];
  eq(bonus.details[0][1],parseInt(cards[c].rate)*price);
  const base=newRun('BASE',[c],'cruise','custom',rewardIds);base.cal[0].cat=0;
  base.u.previous={cat:0,id:1,card:c};base.loyal.Orchard={count:c==='Scout'?1:0,spent:false};
  base.deals[0]={...s.deals[0],price:700,stock:3};
  eq(transact(base,line(0,c)).details[0][1],1400);
 }
});
check('Each month requires its exact target in both modes',()=>{
 eq(itinerary.map(k=>trips[k].goal),[140000,245000,295000,345000,430000]);
 for(const trip of itinerary)for(const campaign of [true,false]){
  const x={trip,campaign,phase:'done',points:trips[trip].goal-1};
  assert(!booked(x));assert(!nextStop(x));
  x.points++;assert(booked(x));
  eq(!!nextStop(x),campaign&&trip!=='island');
 }
});
check('Only a booked intermediate destination can continue. Passport history reconciles.',()=>{
 let x=newRun('CHAIN',['Reserve','Trio','Signature'],'cruise','custom',rewardIds,true);
 const partners=x.signaturePartners,markets=new Set();
 assert.throws(()=>continuePassport(x));
 for(const [i,trip] of itinerary.entries()){
  eq(x.trip,trip);eq(x.points,0);eq(x.week,1);eq(x.completed.length,i);
  eq(x.log.reduce((a,r)=>a+r.cr,0),x.credits);eq(x.signaturePartners,partners);
  markets.add(JSON.stringify(x.deals));
  x.cart=[line(30)];x=checkout(x).next;
  for(let j=0;j<4;j++){end(x);if(j<3)advance(x)}
  assert.throws(()=>continuePassport(x));
  x.points=trips[trip].goal-1;
  assert(!booked(x));assert(!nextStop(x));assert(!canExtend(x));
  x.points++;assert(booked(x));
  if(i<4)x=continuePassport(copy(x));
  else{assert(booked(x));assert(!nextStop(x));assert.throws(()=>continuePassport(x))}
 }
 eq(markets.size,5);
 const solo=newRun('ONE');solo.phase='done';solo.points=TARGET;assert.throws(()=>continuePassport(solo));
});
check('Market Influence persists through the Passport and Endless with the same draw ratios',()=>{
 const fresh=()=>newRun('WEIGHTS',['Trio'],'cruise','custom',[],true);
 let x=fresh();
 const expected=[0,0,0,0,0];
 for(let stop=1;stop<=12;stop++){
  eq(x.weights,expected);assert(!x.u.influenced);
  const shares=expected.map(n=>1+3*n);
  const pool=shares.flatMap((n,i)=>Array(n).fill(i));
  eq(promotionOdds(x),{shares,total:pool.length});
  // Compare against the original seeded ticket pool, including the next rate draw.
  for(let i=0;i<4;i++){
   const r=rng(monthSeed(x),'calendar',i,0);
   eq(x.cal[i],{cat:pick(r,pool),rate:pick(r,[2,3,3,4]),locked:false});
  }
  end(x);x.points=5000;
  const choice=stop%3,shown=promotionOdds(x,choice);
  calendarBuy(x,'bias',choice);expected[choice]++;
  eq(promotionOdds(x),shown);eq(x.points,3500);
  assert.throws(()=>calendarBuy(x,'bias',choice));
  x.week=4;x.phase='done';x.points=tripOf(x).goal;
  x=nextStop(x)?continuePassport(x):continueVacation(x);
 }
 eq(fresh().weights,[0,0,0,0,0]);
 const y=fresh();y.week=2;end(y);y.points=5000;calendarBuy(y,'reveal',2);calendarBuy(y,'lock',2);
 const locked=copy(y.cal);
 calendarBuy(y,'roll');calendarBuy(y,'bias',0);
 eq(y.cal[2],locked[2]);eq(visible(y,3),true);eq(y.weights,[1,0,0,0,0]);
});
check('Checkpoint carries upgrades, vouchers and signed balance. Calendar, loyalty, raises and effects restart.',()=>{
 const x=newRun('TRANSFER',['Trio','Navigator','Reserve'],'cruise','custom',rewardIds,true);
 Object.assign(x,{credits:930,points:TARGET+1000,raise:1500,bonus:{Trio:1},rank:{Foundation:2},week:4,
  navigatorUsed:true,revealWeek:3,voucher:2,loyal:{Orchard:{count:3,spent:true}},phase:'done'});
 x.weights[2]=3;x.cal[3].locked=true;x.u.diverse=true;x.u.converted=true;
 const y=continuePassport(x);
 eq(y.credits,6930);eq(y.raise,0);eq(y.bonus,x.bonus);eq(y.rank,x.rank);eq(y.voucher,2);
 eq(y.wallet,x.wallet);eq(y.starters,x.starters);eq(y.loyal,{});eq(y.weights,[0,0,3,0,0]);assert.notEqual(x.weights,y.weights);
 eq(y.revealWeek,0);eq(reservedWeek(y),-1);assert(!y.u.converted&&!y.u.diverse&&!y.navigatorUsed);
 assert(!visible(y,2)&&visible(y,3));eq(calendarFee(y,'reveal'),0);
 x.credits=-1750;eq(continuePassport(x).credits,4250);
});
check('Legacy pending VIP flags cannot double a voucher or loyalty reward',()=>{
 const x=fixture(['Trio']);x.trip='island';x.voucher=1;x.loyal.Orchard={count:3,spent:false};
 x.cart=[{...line(0,'Trio',true),vip:true}];
 eq(preview(x).total,600*3*2*1.5);
 const paid=checkout(x).next;
 eq(paid.points,5400);eq(paid.voucher,0);assert(paid.loyal.Orchard.spent);
});
check('Overdraft, Compound and Concierge settle on actual paydays',()=>{
 const s=fullShelf('BANK',['Overdraft','Compound','Concierge'],'cruise','custom',rewardIds);
 s.credits=findDeal(s,0).price-2000;play(s,0,'Compound');eq(s.credits,-2000);
 assert.throws(()=>play(s,1,'Compound'));eq(interest(s),0);end(s);
 assert.throws(()=>holdDeal(s,99));holdDeal(s,1);const price=findDeal(s,1).price;
 advance(s);eq(s.credits,3000);eq(findDeal(s,101).price,price);eq(findDeal(s,101).stock,1);
 eq(interest(s),300);s.credits=6980;eq(interest(s),500);
 end(s);holdDeal(s,101);sellCard(s,'Concierge');advance(s);
 eq(s.credits,12630);assert(!findDeal(s,101));eq(s.log.at(-1).interest,500);
});
check('Loyalty uses one rule per vendor and pays on the next purchase',()=>{
 const x=newRun('MIX',['Regular','Jubilee','Ambassador','Trio'],'cruise','custom',rewardIds,true);
 x.credits=50000;
 for(const m of ['Noodle','Kiln','Orchard','Harvest','Byte','Evergreen','Harbor'])assert(stampVendor(m,x));
 for(const [shop,goal] of Object.entries({Cloudline:3000,Jetstream:2000,Pixel:1500,Mirage:2500})){
  const id=99,d={id,shop,cat:merchants[shop].cat,stock:4,price:goal-100};
  x.deals=[d];
  play(x,id);eq(x.loyal[shop].count,goal-100);
  d.price=200;
  const hit=transact(x,line(id,'Regular'));
  eq(hit.details[0][1],800);eq(hit.stamps,{count:goal,spent:false,extra:false});
  const claim=transact(x,line(id,'Jubilee'));
  eq(claim.details[0][1],1200);eq(claim.details.at(-1)[1],'×2');
  assert(!transact(x,line(id)).details.some(([k])=>k.includes(' loyalty')));
 }
 assert(!x.loyal.Byte&&!x.loyal.Harbor);
 const old=newRun('SIG3',['Signature','Ambassador'],'cruise','custom',rewardIds,true,2);
 eq(partnersFor(old),['Byte','Cloudline']);
 play(old,14,'Signature');eq(old.loyal.Cloudline.count,2);eq(old.loyal.Jetstream.count,1);
 old.week=4;old.points=trips.cruise.goal;end(old);
 const next=continuePassport(old);assert(stampVendor('Cloudline',next));eq(next.loyal,{});
});
check('Shared stamps, bulk reset and triple loyalty follow stock and spending rules',()=>{
 const x=fullShelf('CLUB',['Companion','Ambassador','Trio'],'resort','custom',rewardIds);x.credits=50000;
 play(x,0,'Trio');eq(x.loyal.Harvest.count,1);assert(!x.loyal.Warehouse);
 play(x,4,'Trio');eq(x.loyal.Harbor.count,1);assert(!x.loyal.Mirage&&!x.loyal.Royale);
 const add=(id,shop,cat,price)=>{x.deals=x.deals.filter(d=>d.id!==id);x.deals.push({id,img:id,stock:6,shop,cat,price})};
 add(28,'Royale',2,2500);play(x,28,'Trio');play(x,28,'Trio');
 eq(transact(x,line(28,'Companion')).details.at(-1)[1],'×3.5');
 add(26,'Warehouse',0,500);play(x,26);play(x,26);end(x);advance(x);
 assert(!x.loyal.Warehouse);add(26,'Warehouse',0,500);add(27,'Warehouse',0,500);
 play(x,26);play(x,27);play(x,26);assert(!x.loyal.Warehouse.spent);
 eq(transact(x,line(26)).details.at(-1)[1],'×2');assert(x.loyal.Warehouse.spent);
 assert(!transact(x,line(26)).details.some(([k])=>k.includes(' loyalty')));
});
check('Endless play is opt-in after Island, with fresh deterministic markets, increasing goals and no cap',()=>{
 let x=newRun('TRAVEL',['Trio','Signature','Exchange'],'cruise','custom',[],true);
 for(const stop of itinerary){
  eq(x.trip,stop);assert.throws(()=>continueVacation(x));
  x.week=4;x.points=tripOf(x).goal;end(x);
  if(stop!=='island'){assert(!canExtend(x));x=continuePassport(x)}
 }
 for(const invalid of [{retired:true},{campaign:false},{points:0},{phase:'shop'}])
  assert.throws(()=>continueVacation({...x,...invalid}));
 Object.assign(x,{credits:2300,voucher:2,rank:{Affinity:2},bonus:{Trio:1},expanded:true,raise:3000,loyal:{Byte:{spent:true}}});
 const seeds=new Set();
 for(let i=6;i<=35;i++){
  const y=continueVacation(x);
  eq(y,continueVacation(copy(x)));assert(!nextStop(y));eq(y.vacation,i);
  eq(y.completed.length,i-1);eq(y.week,1);eq(y.points,0);eq(y.raise,0);eq(y.loyal,{});
  eq(y.wallet,x.wallet);eq(y.credits,x.credits+5000);eq(y.voucher,2);eq(y.rank,x.rank);eq(y.bonus,x.bonus);
  eq(walletCapacity(y),6);eq(tripOf(y).name,'Vacation '+i);
  if(i<=11)eq(tripOf(y).goal,[460000,510000,580000,670000,780000,910000][i-6]);
  seeds.add(JSON.stringify([y.deals,y.cal]));
  y.week=4;end(y);y.points=tripOf(y).goal-1;assert(!canExtend(y));y.points++;assert(canExtend(y));
  x=y;
 }
 eq(seeds.size,30);
});
check('The same five-category cart gives identical receipts at every stop and in Endless',()=>{
 const x=fixture(['Trio','Signature']);
 x.loyal.Evergreen={count:2,spent:false};x.voucher=1;
 x.cart=[line(0),line(4,'Signature',true),line(2),line(7),line(8)];
 const expected=checkout(x).rows;
 for(const trip of itinerary)eq(checkout({...x,trip}).rows,expected);
 for(const vacation of [6,7,8,14]){
  const y={...x,trip:'vacation',vacation};
  eq(preview(y).rows,expected);eq(checkout(y).rows,expected);
 }
});
check('Rare sixth pocket is gated, purchaseable once, survives travel and preserves five-card milestones',()=>{
 let x=newRun('HOLIDAY6',['Trio','Signature','Exchange'],'cruise','custom',rewardIds,true);
 for(const trip of ['cruise','resort','tour','rail']){
  if(trip!=='rail')assert(!expansionOffer(x));
  x.week=4;x.points=tripOf(x).goal;end(x);x=continuePassport(x);
 }
 x.wallet.push('Vault','Companion');x.week=3;end(x);
 const pick=t=>upgrades(x).findIndex(o=>o.t===t);
 assert(pick('expand')>=0);assert(!expansionOffer({...x,campaign:false}));
 assert(!expansionOffer({...x,completed:[]}));
 x.points=19999;assert.throws(()=>buyUpgrade(x,pick('expand')));eq(x.points,19999);
 x.points=24000;revealCard(x);assert(pick('expand')>=0);
 const old=pick('expand');buyUpgrade(x,old);eq(x.points,4000);eq(walletCapacity(x),6);
 eq(x.log.at(-1).pts,-20000);eq(pick('expand'),-1);assert.throws(()=>buyUpgrade(x,old));
 assert(earnedRewards(x).includes('Reserve'));eq(upgradeTargets(x,'card'),null);
 eq(specialRates.Vault(x,{price:1000}),2);
 x.credits=CARD_PRICE-SALE_PRICE;
 assert(!canAffordUpgrade(x,upgrades(x)[0]));assert.throws(()=>buyUpgrade(x,0));
 buyUpgrade(x,1);eq(x.wallet.length,6);eq(x.points,0);eq(specialRates.Vault(x,{price:1000}),4);
 eq(upgradeTargets(x,'card'),x.wallet);assert(canAffordUpgrade(x,upgrades(x)[0]));
 assert.throws(()=>buyUpgrade(x,0));buyUpgrade(x,0,x.wallet[5]);eq(x.credits,0);eq(x.wallet.length,6);
 sellCard(x,x.wallet[0]);eq(x.wallet.length,5);assert(!walletFull(x));eq(walletCapacity(x),6);
 advance(x);x.points=trips.island.goal;end(x);x=continueVacation(x);eq(walletCapacity(x),6);
 assert(!expansionOffer(x));eq(walletCapacity(newRun('HOLIDAY6')),5);
});
const perkRun=()=>fullShelf('PERKS30',['Trio','Companion','Jubilee'],'cruise','custom',rewardIds,true);
check('Starter budget stalls earn normal card points without creating loyalty or sharing stamps',()=>{
 eq(new Set(allItems.map(([id])=>id)).size,allItems.length);
 const x=newRun('BUDGET',['Scout','Ambassador','Trio'],'cruise','custom',['Ambassador']);
 for(const id of [30,31]){
  const d=findDeal(x,id);eq(d.stock,6);assert(!loyaltyShops(x).includes(d.shop));
  eq(transact(x,line(id,'Scout')).details[0][1],2*d.price);
 }
 eq(x.loyal,{});
 const old=newRun('BUDGET',['Trio'],'cruise','custom',[],true,3);
 assert(!old.deals.some(d=>merchants[d.shop].plain));
 assert(!runShops(old).includes('Deli'));
});
check('Budget staples sell out at six, refill each week and keep legacy stock on replay',()=>{
 const x=newRun('STAPLES'),prior=newRun('STAPLES',x.wallet,'cruise','custom',[],false,5);
 for(const id of [30,31]){
  const d=findDeal(x,id),old=findDeal(prior,id);
  eq(old.stock,1);eq(d.price,old.price);
  for(let i=0;i<6;i++)play(x,id);
  eq(d.stock,0);assert.throws(()=>play(x,id),/Unavailable purchase/);
 }
 x.pocket=['restock'];usePerk(x,'restock',30);
 eq(findDeal(x,30).stock,6);eq(findDeal(x,31).stock,0);
 end(x);advance(x);
 for(const id of [30,31])eq(findDeal(x,id).stock,6);
});
check('Redeeming a prerequisite opens each specialist in future runs only',()=>{
 const x=fullShelf('UNLOCK',['Trio'],'cruise','custom',['Jetstream','Pixel','Harbor']);x.credits=30000;
 for(const shop of ['Skyway','Circuit','Regent']){
  const from=branches[shop].from,d=x.deals.find(d=>d.shop===from);
  d.stock=4;d.price=2000;
  while(!loyalty(x,from).spent){
   assert(!earnedRewards(x).includes(shop));play(x,d.id);
  }
  assert(earnedRewards(x).includes(shop));assert(!runShops(x).includes(shop));
  assert(runShops(newRun('NEXT',['Trio'],'cruise','custom',earnedRewards(x))).includes(shop));
 }
});
check('Skyway counts distinct weeks, allows a gap and pays only on the qualifying flight',()=>{
 const x=perkRun();
 for(let week=1;week<=4;week++){
  eq(new Set(x.deals.map(d=>d.id)).size,x.deals.length);
  const d=x.deals.find(d=>d.shop==='Skyway');assert(d);
  if(week===1){play(x,d.id);play(x,d.id);eq(x.loyal.Skyway.weeks,[1])}
  if(week===3){play(x,d.id);eq(x.loyal.Skyway.weeks,[1,3])}
  if(week===4){
   const j=preview(x,[line(d.id,'Jubilee')]).rows[0];
   eq(j.details[0][1],6*d.price);eq(j.details.at(-1)[1],'×3');
   eq(transact(x,line(d.id,'Companion')).details.at(-1)[1],'×3.5');
   eq(x.loyal.Skyway.weeks,[1,3,4]);eq(transact(x,line(d.id,'Jubilee')).details[0][1],2*d.price);
  }else{end(x);advance(x)}
 }
});
check('Circuit requires the full price first, then credits exactly one refund before the next item',()=>{
 const x=perkRun();x.cart=[line(35),line(35,'Jubilee'),line(35)];
 x.credits=3300;assert.throws(()=>preview(x,x.cart.slice(0,2)),/Unavailable/);
 x.credits=4900;
 const p=preview(x);eq(p.cashback,500);eq(p.cost,4900);eq(p.next.credits,0);eq(x.loyal,{});
 eq(p.rows.map(r=>r.cashback||0),[0,500,0]);eq(p.rows[1].details[0][1],10800);
 const {next,rows}=checkout(x);eq(rows,p.rows);eq(next.credits,0);
 eq(next.log.filter(r=>r.kind==='Circuit cashback').map(r=>r.cr),[500]);
 eq(rows.map(r=>r.cr),[-1800,-1800,-1800]);assert.throws(()=>checkout(next),/Empty cart/);
});
check('Regent VIP applies after the qualifying stay, including across weeks, and expires on travel',()=>{
 const x=perkRun();x.credits=20000;
 play(x,36);play(x,36);
 const hit=transact(x,line(36,'Jubilee'));
 assert(hit.vip);eq(hit.details[0][1],11400);assert(!hit.details.some(([k])=>k.includes(' VIP')));
 end(x);advance(x);x.voucher=1;
 const stay=transact(x,line(37,'Jubilee',true));
 eq(stay.details[0][1],5000);eq(stay.details[1],['Regent VIP · +2/cr',5000]);eq(stay.details.at(-1)[1],'×1.5');
 assert(!stay.vip);x.week=4;x.points=trips.cruise.goal;end(x);eq(continuePassport(x).loyal,{});
});
check('Jubilee counts the third matching Warehouse unit across carts, even with a different item mixed in',()=>{
 const x=perkRun();x.deals.push({...findDeal(x,26),id:27,img:27,title:'Coffee case'});
 x.cart=[line(26),line(27),line(26)];
 const {next}=checkout(x);
 eq(preview(next,[line(27,'Jubilee')]).rows[0].details[0][1],1100);
 next.cart=[line(26,'Jubilee'),line(26,'Jubilee')];
 const [third,fourth]=checkout(next).rows;
 eq(third.details[0][1],3300);eq(third.details.at(-1)[1],'×2');
 eq(fourth.details[0][1],1100);assert(!fourth.details.some(([k])=>k.includes(' loyalty')));
});
check('Seeded shop offers all 16 perks without duplicates, with two carry slots',()=>{
 const seen=new Set();
 for(let i=0;i<160;i++){
  const s=newRun('RANDOM'+i,['Trio','Pocket'],'cruise','custom',[],true);
  s.points=60000;end(s);
  const list=upgrades(s).slice(2);
  eq(new Set(list.map(a=>a.t)).size,3);
  revealCard(s);eq(upgrades(copy(s)).slice(3),list);
  for(const [j,o] of list.entries()){
   seen.add(o.t);
   if(pocketFull(s,o.t)){
    const prior=copy(s);
    assert.throws(()=>buyUpgrade(s,j+3));eq(s,prior);
    usePerk(s,s.voucher?'voucher':s.pocket[0]);
   }
   buyUpgrade(s,j+3,upgradeTargets(s,o.t)?.[0]);
   assert(pocketCount(s)<=2);
  }
  const effects=list.filter(o=>o.week).map(o=>o.t);
  advance(s);eq(s.u.active||[],effects);
  end(s);advance(s);assert(!s.u.active);
  s.points=TARGET;s.phase='done';
  const next=continuePassport(s);eq(next.pocket,s.pocket);eq(next.voucher,s.voucher);
 }
 eq(seen.size,16);assert(!seen.has('specialist'));
 const old=newRun('OLD',['Trio'],'cruise','custom',[],false,4);end(old);
 eq(upgrades(old).at(-1).t,'voucher');
});
check('BOGO is a separate zero-spend swipe and never burns a ready stamp reward',()=>{
 const x=fullShelf('JOY61',['Trio','Signature']);x.pocket=['bogo'];x.signaturePartners=['Orchard'];
 const d=findDeal(x,0),qty=d.stock;x.credits=d.price;
 x.cart=[{...line(0),pair:true},{...line(0,'Signature'),free:true}];
 const before=copy(x),q=preview(x);eq(x,before);
 const {rows,next}=checkout(x);eq(q.rows,rows);
 eq([rows[1].pts,rows[1].cr,next.credits,next.loyal.Orchard.count],[0,0,0,3]);
 eq(next.pocket,[]);eq(findDeal(next,0).stock,qty-2);
 assert.throws(()=>preview(x,[x.cart[1]]));assert.throws(()=>preview(x,[x.cart[0],{...x.cart[1],id:1}]));
 x.loyal.Orchard={count:2,spent:false};assert(!checkout(x).next.loyal.Orchard.spent);
 x.credits=5000;findDeal(x,6).stock=2;
 x.cart=x.cart.map(a=>({...a,id:6}));eq(checkout(x).next.loyal.Mirage.count,Math.min(2500,findDeal(x,6).price));
});
check('Scale combines stock into one discounted charge and one stamp. Restock recovers opening quantity',()=>{
 const x=fullShelf('SCALE',['Trio']);x.pocket=['scale','restock'];
 const d=findDeal(x,0),n=d.stock;
 assert.throws(()=>usePerk(x,'restock',0));
 const r=transact(x,{...line(0),scale:n});
 eq(r.cr,-Math.round(.9*n*d.price));eq(d.stock,0);eq(x.loyal.Orchard.count,1);
 usePerk(x,'restock',0);eq(d.stock,n);eq(x.pocket,[]);
 assert.throws(()=>usePerk(x,'restock',0));
 const w=fixture(['Trio']);w.pocket=['scale'];w.deals.push({id:26,img:26,shop:'Warehouse',price:500,stock:4,cat:0,title:'Pantry'});
 const bulk=transact(w,{...line(26),scale:4});eq(bulk.pts,10800);assert(w.loyal.Warehouse.spent);
});
check('Counterfeit + Double Dip rewards both cards on face value with one vendor and promotion',()=>{
 const x=fixture(['Summit','Crown'],2);x.pocket=['fake','dip'];
 x.u.used=['Summit','Crown'];x.credits=1600;findDeal(x,5).price=3200;
 x.loyal.Evergreen={count:2,spent:false};
 const bad={...line(5,'Summit'),dip:'Summit',fake:true},before=copy(x);
 assert.throws(()=>transact(x,bad));eq(x,before);
 const r=transact(x,{...bad,dip:'Crown'});
 eq(r.pts,(3200*8+2000*3)*2*1.5);eq(r.cr,-1600);eq(x.credits,0);
 eq(x.u.cap,2000);assert(x.u.summit&&x.u.crown);eq(x.pocket,[]);
 const vip=fixture(['Trio','Signature']);vip.pocket=['dip'];
 vip.loyal.Regent={count:5000,spent:true};
 vip.deals.push({id:36,img:36,title:'Garden suite',price:1900,shop:'Regent',stock:2,cat:2});
 eq(transact(vip,{...line(36),dip:'Signature'}).pts,1900*(2+2+2));
 const y=fixture(['Trio']);y.pocket=['fake'];findDeal(y,6).price=2600;
 eq(transact(y,{...line(6),fake:true}).cr,-1300);eq(y.loyal.Mirage.count,2500);
});
check('Another resets redeemed programs only and cannot refresh a second vendor',()=>{
 const x=fixture(['Trio']);x.pocket=['another'];x.loyal.Mirage={count:1200,spent:false};
 assert.throws(()=>usePerk(x,'another','Mirage'));eq(x.pocket,['another']);
 x.loyal.Orchard={count:3,spent:true};usePerk(x,'another','Orchard');
 play(x,0);eq(x.loyal.Orchard.count,1);eq(x.loyal.Mirage.count,1200);
 assert.throws(()=>usePerk(x,'another','Orchard'));
});
check('Weekly conditions settle once after all checkouts, before booking, excluding debt and exchanges',()=>{
 const x=fixture(['Trio'],0);x.u.active=['opportunity','capitalism'];x.credits=1049;
 function paid(s,id){s.cart=[line(id)];return checkout(s).next}
 const y=paid(paid(x,0),1);eq(y.credits,99);
 const bonus=Math.round(y.points/2);eq(weekReward(y),{pts:bonus,cr:190});
 const miss=paid({...copy(y),credits:5000},2);eq(weekReward(miss).pts,0);
 for(const credits of [-1,100])eq(weekReward({...y,credits}).cr,0);
 y.week=4;y.points=TARGET-bonus;end(y);eq(y.credits,289);assert(booked(y));assert.throws(()=>end(y));
});
check('Shopping Spree builds to ×2 across payments and resets on any repeated category',()=>{
 let x=fixture(['Trio']);x.u.active=['spree'];
 for(const [i,id] of [0,2,4,7,8,2].entries()){
  x.cart=[line(id)];const {rows,next}=checkout(x);
  eq(rows[0].details.find(([k])=>k==='Shopping Spree')?.[1],[undefined,'×1.25','×1.5','×1.75','×2',undefined][i]);x=next;
 }
});
check('Rerolls preserve sales, card reveals and prices, persist on reload and reset next week',()=>{
 const s=newRun('GROW210',['Trio','Seasonal','Navigator'],'cruise','custom',[],true,8);
 assert.throws(()=>rerollPerks(s));s.points=20000;end(s);
 const old=upgrades(s);
 eq(old.slice(2).map(o=>o.t),['loyaltyPlus','minimalist','specialist']);
 assert.throws(()=>buyUpgrade(s,4,'Trio'),/category/);
 buyUpgrade(s,4,'Hotels');eq(s.credits,4350);
 const saved=copy(s);rerollPerks(s);rerollPerks(saved);eq(saved,s);
 eq([s.credits,perkRerollFee(s),s.points],[4100,500,20000]);
 const list=upgrades(s);eq(list.slice(0,2),old.slice(0,2));assert(list[4].sold);
 assert(list.slice(2,4).every(o=>!old.some(z=>z.t===o.t)));
 revealCard(s);eq(upgrades(copy(s)).slice(3),list.slice(2));
 rerollPerks(s);eq(s.credits,3600);eq(perkRerollFee(s),750);
 const broke=copy(s);broke.credits=749;assert.throws(()=>rerollPerks(broke));eq(broke.credits,749);
 advance(s);end(s);eq(perkRerollFee(s),250);
 s.upgradeShop=openUpgradeShop(s);s.upgradeShop.perks=['specialist','minimalist','coupon'];
 buyUpgrade(s,2,'Hotels');buyUpgrade(s,3);buyUpgrade(s,4);assert(!canRerollPerks(s));
 eq(scalingValue(s,'specialist','Hotels'),6);
 advance(s);end(s);advance(s);s.points=trips.cruise.goal;end(s);
 const next=continuePassport(copy(s));eq(next.scaling,s.scaling);eq(next.points,0);
 const oldRun=newRun('GROW210',['Trio'],'cruise','custom',[],true,7);end(oldRun);
 assert.throws(()=>rerollPerks(oldRun));assert(!upgrades(oldRun).some(o=>scalingPerks[o.t]));
});
check('Current shops and rerolls exclude Specialist and carry the revised Loyalty Plus through travel',()=>{
 const x=newRun('GROW616',['Trio','Seasonal','Navigator'],'cruise','custom',[],true);
 eq(x.poolVersion,11);end(x);
 eq(upgrades(x).slice(2).map(o=>o.t),['coupon','loyaltyPlus','minimalist']);
 const list=allPerks(x);eq(list.length,16);assert(!list.some(o=>o.t==='specialist'));
 eq(list.find(o=>o.t==='loyaltyPlus').amount,1000);
 buyUpgrade(x,3);eq(x.credits,4350);
 for(let i=0;i<5;i++){
  rerollPerks(x);eq(upgrades(copy(x)),upgrades(x));
  assert(!upgrades(x).some(o=>o.t==='specialist'));assert(upgrades(x)[3].sold);
 }
 x.week=4;x.phase='done';x.points=trips.cruise.goal;
 const y=continuePassport(x);eq(scalingValue(y,'loyaltyPlus'),1000);
 eq(scalingValue(y,'specialist','Hotels'),0);
});
check('Only the missing half of the pair becomes Legendary, including on rerolls',()=>{
 const wallet=['Signature','Companion','Trio'];
 const weight=(x,t)=>perkWeight(allPerks(x).find(o=>o.t===t));
 const s=newRun('LUCK238',wallet,'cruise','custom',[],true);end(s);
 eq(weight(s,'minimalist'),6);eq(weight(s,'rank'),6);eq(weight(s,'dip'),2);
 buyUpgrade(s,2);eq(weight(s,'minimalist'),6);eq(weight(s,'rank'),.25);
 rerollPerks(s);eq(s.credits,4100);
 const offers=upgrades(s).slice(2);eq(offers.map(o=>o.t),['minimalist','rank','voucher']);
 eq(offers[1].rarity,'legendary');assert(offers[0].sold);
 revealCard(s);eq(upgrades(copy(s)).slice(3),offers);
 buyUpgrade(s,4,'Signature');eq(s.credits,3450);eq(weight(s,'rank'),6);eq(weight(s,'minimalist'),6);
 rerollPerks(s);eq(upgrades(copy(s))[4].rarity,'legendary');assert(upgrades(s)[4].sold);
 const old=newRun('LUCK238',wallet,'cruise','custom',[],true,9);end(old);buyUpgrade(old,2);
 eq(weight(old,'rank'),6);rerollPerks(old);assert(upgrades(old).every(o=>!o.rarity));
});
check('A double offer is stable in both purchase orders and further levels can stack',()=>{
 for(const first of [3,4]){
  const s=newRun('LUCK533',['Signature','Companion','Trio'],'cruise','custom',[],true);end(s);
  const tiles=x=>upgrades(x).slice(2).map(o=>[o.t,o.rarity]);
  const before=tiles(s);eq(before,[['raise',undefined],['rank','common'],['minimalist','legendary']]);
  buyUpgrade(s,first,first===3?'Signature':undefined);eq(tiles(copy(s)),before);
  const next=allPerks(s).find(o=>o.t===(first===3?'minimalist':'rank'));
  eq(next.rarity,'legendary');
  const paused=copy(s);sellCard(paused,'Companion');eq(tiles(paused),before);
  paused.week=4;paused.phase='done';paused.points=trips.cruise.goal;
  eq(allPerks(continuePassport(paused)).find(o=>o.t===next.t).rarity,'legendary');
  buyUpgrade(s,7-first,first===4?'Signature':undefined);eq(s.credits,3700);
  advance(s);end(s);
  const pair=perkDraw(()=>0,allPerks(s).filter(o=>pairMate[o.t]),2);
  eq(pair.map(perkWeight),[6,6]);rememberPerks(openUpgradeShop(s),pair);
  buyUpgrade(s,2,'Signature');buyUpgrade(s,3);eq(s.rank.Affinity,2);eq(s.scaling.minimalist,2);
 }
});
check('Loyalty Plus stacks before multipliers and pays once per vendor reward',()=>{
 const x=fixture(['Trio']);x.poolVersion=currentPoolVersion;
 x.scaling={loyaltyPlus:1};x.loyal.Orchard={count:3,spent:false};
 eq(play(copy(x),0),(600*3+1000)*2);
 x.scaling.loyaltyPlus=2;eq(play(x,0),(600*3+2000)*2);eq(play(x,0),600*3);
 for(const shop of ['Circuit','Regent']){
  const {cat,goal}=merchants[shop];
  x.deals.push({id:500+cat,shop,cat,price:goal,stock:2,initial:2});
  const bonus=()=>transact(x,line(500+cat)).details.find(([k])=>k==='Loyalty Plus')?.[1];
  eq(bonus(),2000);eq(bonus(),undefined);
 }
});
check('Version 8 saves retain Specialist and their original Loyalty Plus',()=>{
 const x=fixture(['Trio']);x.poolVersion=8;x.scaling={loyaltyPlus:1,specialist:{Groceries:1}};
 x.loyal.Orchard={count:3,spent:false};eq(play(copy(x),0),(600*6+2000)*2);
});
check('Stacking bonuses apply once before multipliers and Coupon Club applies afterwards',()=>{
 const x=fixture(['Trio','Navigator']);
 x.poolVersion=currentPoolVersion;x.scaling={loyaltyPlus:1,minimalist:1,coupon:1};
 x.loyal.Orchard={count:3,spent:false};x.pocket=['dip'];x.voucher=1;
 x.cart=[{...line(0,'Trio',true),dip:'Navigator'}];
 eq(checkout(x).rows[0].pts,(600*(3+2+1)+1000)*2*1.5+8000);
 x.wallet.push('Signature','Seasonal');eq(checkout(x).rows[0].pts,(600*5+1000)*2*1.5+8000);
 x.wallet.pop();x.loyal={};x.pocket=['bogo'];x.cart=[{...line(0),pair:true},{...line(0),free:true}];
 eq(checkout(x).rows.map(r=>r.pts),[600*4+4000,0]);
 x.cart=[];x.pocket=['another'];x.loyal.Orchard={count:3,spent:true};
 usePerk(x,'another','Orchard');usePerk(x,'voucher');eq(x.points,4000);
});
console.log(checked+' rule groups passed');
