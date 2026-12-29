// Replay only practice choices. The regular game owns its own state, seed and history.
// BAY supplies the actual Trio, payday and card boost offers in this order.
const weekendGoal=80000;
const lessons=['Signature partners','Choosing a card','Cart order','Weekly promotions'];
const practiceMarkets=[
 [[0,2000],[9,2000],[1,1000],[10,2500]],
 [[3,2000,2],[0,1500],[2,1000],[1,500]],
 [[4,1000],[5,3000],[14,2500],[7,4000]],
 [[3,2000],[5,3000],[13,1000,2],[0,1500],[7,3000],[2,500,2]]
];
const practiceLine=(id,card='Signature')=>({id,card,v:false});
const practiceMonth=()=>({past:[],cart:[],stage:'shop'});
function practiceStock(s){
 s.practice=true;s.signaturePartners=[...classicPartners];
 // No surprise bonuses. Stamps, balance, paid upgrades and the ledger carry over.
 s.cal=s.cal.map((_,i)=>({cat:i===3?1:-1,rate:i===3?2:0,locked:false}));
 for(const c of classicNames)s.exclusive[c].cat=-1;
 s.deals=practiceMarkets[s.week-1].map(([id,price,stock=1])=>{
  const [img,title,shop]=catalog.find(item=>item[0]===id);
  return {id,img,title,shop,price,stock,cat:merchants[shop].cat};
 });
 return s;
}
function practiceOffers(s){
 if(s.week===4)return [];
 const pool=upgrades(s);
 const offer=pool.find(o=>s.week===2?o.t==='raise':has(s,'Trio')?o.t==='mod':o.c==='Trio');
 const base={...offer,index:pool.indexOf(offer)};
 if(!offer)throw Error('Missing tutorial offer');
 return offer.t==='mod'?s.wallet.map(c=>({...base,target:c})):[base];
}
function practiceAdvance(s,pick){
 const offer=practiceOffers(s).find(o=>(o.target||o.t)===pick);
 if(!offer&&pick!=='save')throw Error('Unknown upgrade');
 advance(s,offer?.index??-1,offer?.target);
 return practiceStock(s);
}
function practiceCheckout(s,cart){
 if(!cart.length)throw Error('Add a deal first');
 const x=checkout({...s,cart});
 end(x.next);
 return x;
}
function practiceModel(t){
 let s=practiceStock(newRun('BAY',['Signature'],'cruise','custom',classicPool));
 const weeks=[];
 for(const prev of t.past){
  const x=practiceCheckout(s,prev.cart);
  const settled=copy(x.next);
  const prior=s;
  s=practiceAdvance(settled,prev.pick);
  weeks.push({week:prior.week,earned:x.total,fee:x.next.points-s.points,spent:prior.credits-s.credits+income(s),pick:prev.pick});
 }
 const paid=['receipt','upgrade','done'].includes(t.stage);
 s.cart=copy(t.cart);
 const cart=paid?practiceCheckout(s,s.cart):preview(s);
 const balance=paid?cart.next:s;
 const paycheck=s.log.find(r=>r.week===s.week&&r.kind==='Payday').cr;
 if(paid)weeks.push({week:s.week,earned:cart.total,fee:0,spent:cart.cost,pick:null});
 return {s,paid,cart,balance,weeks,paycheck,carry:s.credits-paycheck};
}
function validPractice(t){
 const lines=a=>Array.isArray(a)&&a.length<=8&&a.every(l=>l&&Number.isInteger(l.id)&&['Trio','Signature'].includes(l.card)&&l.v===false);
 if(!t||!['shop','cart','receipt','upgrade','done'].includes(t.stage)||!Array.isArray(t.past)||t.past.length>=4||
    !t.past.every(w=>w&&lines(w.cart)&&typeof w.pick==='string')||!lines(t.cart)||(!t.cart.length&&t.stage!=='shop')||
    (t.stage==='upgrade'&&t.past.length===3)||(t.stage==='done'&&t.past.length!==3))return false;
 try{practiceModel(t);return true}catch{return false}
}
function practiceNext(t,pick){
 if(t.stage!=='upgrade')throw Error('End the week first');
 const next={past:[...t.past,{cart:copy(t.cart),pick}],cart:[],stage:'shop'};
 practiceModel(next);return next;
}
function practiceJump(t,week){
 if(!Number.isInteger(week)||week<1||week>4)throw Error('Unknown week');
 // A replay keeps previous purchases. A forward jump uses the same preset
 // example month every time, so the selected week is independently testable.
 const presets=[
  {cart:[practiceLine(0),practiceLine(1),practiceLine(9)],pick:'card'},
  {cart:[practiceLine(3,'Trio'),practiceLine(0),practiceLine(2,'Trio'),practiceLine(1)],pick:'raise'},
  {cart:[practiceLine(4),practiceLine(5),practiceLine(14)],pick:'Trio'}
 ];
 return {...practiceMonth(),past:copy((week<=t.past.length+1?t.past:presets).slice(0,week-1))};
}
function practiceQuote(s,id,card){
 const d=findDeal(s,id),x=preview(s,[...s.cart,practiceLine(id,card)]),r=x.rows.at(-1);
 return {r,base:r.details[0][1]/d.price,boost:s.bonus[card]||0,bonus:r.details.find(([k])=>k.startsWith('Dining week'))?.[1]||0};
}
