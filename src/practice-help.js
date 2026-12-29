// The practice month has fixed stock. Calculate the minimum opening balance
// at build time, then let players choose any route that still reaches the trip.
// Two carts with identical stock can have different qualifying categories.
const trioKey=u=>u.diverse?'paid':Object.keys(u.marks).join('')||'-';
function practiceKey(s,week=s.week){
 const stamp=name=>{
  const l=loyalty(s,name);
  if(l.spent)return 'x';
  return l.count;
 };
 const ready=name=>Number(stamp(name)===loyaltyRule(name,s).goal);
 const wallet=has(s,'Trio')?'E':'S';
 if(week===1)return '1';
 if(week===2)return '2'+wallet+stamp('Orchard');
 const food=stamp('Noodle')+':'+ready('Orchard')+':'+trioKey(s.u)+':';
 if(week===3)return '3'+wallet+Number(s.raise>0)+food;
 return '4'+wallet+(s.bonus.Signature?'S':s.bonus.Trio?'E':'-')+food+ready('Evergreen')+ready('Cloudline');
}
function practiceMinimum(s){
 const limits=practiceLimits[practiceKey(s)];
 return limits[Math.min(limits.length-1,s.credits/500)]??Infinity;
}
// A choice is allowed if some legal continuation can still pay for the trip.
// Always consider the cost of an upgrade, its effects, and skipping it.
function practiceChoices(paid){
 if(paid.week>=4)return [];
 const offers=practiceOffers(paid);
 return [null,...offers].map(o=>{
  const pick=o?(o.target||o.t):'save';
  const affordable=!o||paid.points>=o.fee;
  if(!affordable)return {pick,affordable,safe:false};
  const next=practiceAdvance({...copy(paid),phase:'upgrade'},pick);
  const safe=next.points>=practiceMinimum(next);
  return {pick,affordable,safe};
 });
}
function practiceFits(s,lines){
 const x=preview(s,lines);
 return s.week===4||practiceChoices(x.next).some(c=>c.safe);
}
function practiceFix(s){
 // Try reversible edits before suggesting a different basket. Never submit
 // checkout or choose an upgrade on behalf of the player.
 const lines=s.cart,all=s.deals.flatMap(d=>s.wallet.map(c=>practiceLine(d.id,c)));
 const name=l=>findDeal(s,l.id).title;
 const withLine=(i,l)=>lines.map((old,j)=>i===j?l:old);
 const fits=cart=>{
  if(!cart.length)return false;
  let budget=s.credits;
  const count={};
  for(const l of cart){
   const d=findDeal(s,l.id);
   if((count[l.id]=(count[l.id]||0)+1)>d.stock||(budget-=d.price)<0)return false;
  }
  return practiceFits(s,cart);
 };
 for(const [i,l] of lines.entries()){
  for(const c of s.wallet)if(c!==l.card){
   const cart=withLine(i,practiceLine(l.id,c));
   if(fits(cart))return {cart,tip:'Pay for '+name(l)+' with '+c+'.'};
  }
 }
 for(const l of all){
  const cart=[...lines,l];
  if(fits(cart))return {cart,tip:'Add '+name(l)+' on '+l.card+'.'};
 }
 // Players can remove any line. For hints, try the last line first.
 const last=lines.at(-1),prefix=lines.slice(0,-1);
 if(fits(prefix))return {cart:prefix,tip:'Remove the last '+name(last)+' to carry more credits into next week.'};
 for(const l of all){
  const cart=[...prefix,l];
  if(last&&l.id!==last.id&&fits(cart))return {manual:true,tip:'Remove the last item, then add '+name(l)+' on '+l.card+'.'};
 }
 // If one change cannot do it, prefer an example with the fewest purchases.
 let level=[[]];
 while(level.length){
  const next=[];
  for(const prefix of level)for(const item of all){
   const cart=[...prefix,item],d=findDeal(s,item.id);
   if(cart.filter(l=>l.id===item.id).length>d.stock||cart.reduce((sum,l)=>sum+findDeal(s,l.id).price,0)>s.credits)continue;
   if(practiceFits(s,cart))return {manual:true,tip:'Remove the items, then build this cart in order. '+cart.map(l=>name(l)+' on '+l.card).join(', then ')+'.'};
   next.push(cart);
  }
  level=next;
 }
 return null;
}
// A 0.4 save might already have passed a point of no return. Offer to
// revisit the most recent recoverable decision without touching the full game.
function practiceRecovery(t,model){
 if(t.stage==='done'||t.past.length===3&&t.stage==='receipt')return null;
 const m=model||practiceModel(t);
 if(m.paid&&!practiceChoices(m.balance).some(c=>c.safe)){
  if(m.s.points>=practiceMinimum(m.s))return {...t,stage:'cart'};
 }
 if(m.s.points>=practiceMinimum(m.s))return null;
 for(let i=t.past.length-1;i>=0;i--){
  const before={past:t.past.slice(0,i),cart:copy(t.past[i].cart),stage:'upgrade'};
  const x=practiceModel(before);
  if(x.s.points>=practiceMinimum(x.s)){
   if(!practiceChoices(x.balance).some(c=>c.safe))before.stage='cart';
   return before;
  }
 }
 return null;
}
