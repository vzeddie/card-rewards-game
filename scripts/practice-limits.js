// Build-only. Find the least starting points required at every reachable shop.
// The scorer, stock, offer prices, and end-of-week transitions are the game's.
// All practice prices and paydays are multiples of 500.
function compilePracticeLimits(verify=false){
 const size=500,limit=4*(PAY+1500),cache={},samples={};
 function outcomes(open){
  const root=copy(open);
  root.points=0;root.credits=limit;root.cart=[];root.log=[];
  const final=root.week===4;
  let frontier=[root];
  const best=new Map();
  while(frontier.length){
   const next=new Map();
   for(const s of frontier)for(const deal of s.deals)if(deal.stock)for(const card of s.wallet){
    const x={...s,deals:s.deals.map(d=>({...d})),loyal:copy(s.loyal),u:copy(s.u)};
    const line=practiceLine(deal.id,card);
    transact(x,line);
    if(verify)x.cart=[...s.cart,line];
    const cost=limit-x.credits;
    if(cost%size)throw Error('Practice spend precision changed');
    const carry=final?'':practiceKey(x,s.week+1);
    const endKey=cost+':'+carry;
    if(!best.has(endKey)||best.get(endKey).points<x.points)best.set(endKey,x);
    // For identical remaining inventory, only these flags can change what
    // the next purchase earns. Week 4 has one unit per non-dining merchant,
    // so the only repeat stamps (Noodle) follow directly from remaining stock.
    const stock=x.deals.map(d=>d.stock).join('');
    const key=final?stock+':'+trioKey(x.u):stock+':'+carry+':'+x.u.partner;
    if(!next.has(key)||next.get(key).points<x.points)next.set(key,x);
   }
   frontier=[...next.values()];
  }
  return [...best.values()];
 }
 function solve(open){
  const key=practiceKey(open);
  if(cache[key])return cache[key];
  const last=open.week===4;
  const max=last?open.deals.reduce((sum,d)=>sum+d.price*d.stock,0):limit;
  const values=Array(max/size+1).fill(Infinity);
  const examples=[];
  if(verify)samples[key]={open,examples};
  for(const result of outcomes(open)){
   const spent=limit-result.credits;
   if(last){
    const needed=Math.max(0,weekendGoal-result.points);
    if(verify&&values[spent/size]>needed)examples[spent/size]={cart:result.cart};
    values[spent/size]=Math.min(values[spent/size],needed);
    continue;
   }
   const cart=result.cart;result.cart=[];end(result);
   const picks=['save',...practiceOffers(result).map(o=>o.target||o.t)];
   for(const pick of picks){
    const next=practiceAdvance({...copy(result),credits:0,points:weekendGoal},pick);
    const payday=next.credits,fee=weekendGoal-next.points;
    if(payday%size)throw Error('Practice payday precision changed');
    const future=solve(next);
    for(let budget=spent;budget<=max;budget+=size){
     const i=Math.min(future.length-1,(budget-spent+payday)/size);
     const needed=Math.max(0,fee+future[i]-result.points);
     if(verify&&values[budget/size]>needed)examples[budget/size]={cart,pick};
     values[budget/size]=Math.min(values[budget/size],needed);
    }
   }
  }
  if(last)for(let i=1;i<values.length;i++)if(values[i]>values[i-1]){
   values[i]=values[i-1];if(verify)examples[i]=examples[i-1];
  }
  cache[key]=values;
  return values;
 }
 solve(practiceStock(newRun('BAY',['Signature'],'cruise','custom',classicPool)));
 // Replay the least forgiving case for each opening via actual checkouts.
 // Only the numeric limits ship in the game.
 if(verify){
  let n=0;
  for(const [key,{open}] of Object.entries(samples)){
   const values=cache[key];
   for(let i=PAY/size;i<values.length;i++){
    let s={...copy(open),credits:i*size,points:values[i],cart:[]};
    for(;;){
     const {examples}=samples[practiceKey(s)];
     const route=examples[Math.min(examples.length-1,s.credits/size)];
     s=practiceCheckout(s,route.cart).next;
     if(s.phase==='done')break;
     s=practiceAdvance(s,route.pick);
    }
    if(s.points<weekendGoal)throw Error('No win from '+key+' at '+i*size);
    n++;
   }
  }
  console.log(n+' opening balance checks reached the island');
 }
 return cache;
}
