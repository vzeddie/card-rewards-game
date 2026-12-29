// Scripted diagnostics only. No search across seeds, hidden inventory or future weeks.
// node test/depth.cjs [sample size] [cruise|tour|resort|order|chains]
// node test/depth.cjs 200 starter 916530 compares immediate payout and efficiency.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const n=Number(process.argv[2]||200),mode=process.argv[3]||'cruise',replaySeed=process.argv[4];
const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
const cases=fs.readFileSync(path.join(__dirname,'route.js'),'utf8').split('function auto(')[0];
require('node:vm').runInNewContext(source+'\n'+cases+'\n('+diagnostic.toString()+')()',{assert,console,n,mode,replaySeed});
function diagnostic(){
 // Counterfactual simulation only. Players commit to order when adding items.
 // Moving one line preserves the relative order of all other purchases.
 function moveLine(lines,from,to){
  if(!Number.isInteger(from)||!Number.isInteger(to)||!lines[from]||!lines[to])throw Error('Invalid cart position');
  const result=lines.slice();
  result.splice(to,0,result.splice(from,1)[0]);
  return result;
 }

 function step(s,l){
  const x={...s,deals:s.deals.map(d=>({...d})),loyal:copy(s.loyal),u:copy(s.u)};
  transact(x,l);
  return x;
 }
 function picks(s,largest=false){
  const lines=[];
  for(;;){
   let best;
   for(const d of s.deals)if(d.stock&&d.price<=s.credits)for(const card of s.wallet){
    const line={id:d.id,card,v:false},x=step(s,line),rate=(x.points-s.points)/(largest?1:d.price);
    if(!best||rate>best.rate)best={line,rate,x};
   }
   if(!best)return lines;
   lines.push(best.line);s=best.x;
  }
 }
 function run(i,w,sort='none',schedule=[],seed='DEPTH'+i){
  let s=newRun(seed,w,['order','starter'].includes(mode)?'cruise':mode,'custom',classicPool);
  for(let week=1;week<=4;week++){
   if(mode!=='order'&&has(s,'Exchange')&&s.points>=10000)convertPoints(s);
   const lines=schedule[week-1]??picks(s,sort==='largest');
   schedule[week-1]=lines;
   let best=lines;
   if(sort==='cheap')best=lines.slice().sort((a,b)=>findDeal(s,a.id).price-findDeal(s,b.id).price);
   if(sort==='move'){
    let max=lines.reduce(step,s).points;
    for(let a=0;a<lines.length;a++)for(let b=0;b<lines.length;b++)if(a!==b){
     const alt=moveLine(lines,a,b),points=alt.reduce(step,s).points;
     if(points>max){max=points;best=alt}
    }
   }
   s.cart=best;const receipt=checkout(s);
   assert.equal(receipt.total,receipt.rows.reduce((sum,r)=>sum+r.pts,0));
   s=receipt.next;end(s);
   if(week<4){
    let k=-1;
    if(mode!=='order'){
     const list=upgrades(s);
     k=list.findIndex(u=>u.t==='mod'&&u.fee<=s.points&&upgradeTargets(s,'mod').length);
     if(k<0&&week===1)k=list.findIndex(u=>u.t==='raise'&&u.fee<=s.points);
    }
    advance(s,k,k>=0&&upgrades(s)[k].t==='mod'?upgradeTargets(s,'mod')[0]:undefined);
   }
  }
  return mode==='starter'?s.points:Number(s.points>=tripOf(s).goal);
 }
 if(mode==='chains'){
  // Same purchase and upgrade policies on both sides. Only the calendar differs.
  for(const trip of Object.keys(trips))for(const plan of ['exchange','hold','choose']){
   const wallet=plan==='exchange'?wallets[2]:wallets[3],scores=[];
   const counts={choices:0,raises:0,boosts:0,exchanges:0,extraStamps:0,companion:0};
   for(let i=0;i<n;i++){
    let s=newRun('DEPTH'+i,wallet,trip,'custom',classicPool);
    for(let week=1;week<=4;week++){
     if(has(s,'Exchange')&&s.points>=10000){convertPoints(s);counts.exchanges++}
     const lines=[];
     if(plan!=='exchange'&&week<=2){
      // Set up Evergreen now, then use the stay actually on sale next week.
      lines.push(week===1?{id:4,card:'Signature'}:{id:5,card:'Companion'});
     }
     const rest=preview(s,lines).next;
     if(week===1&&lines.length)rest.deals=rest.deals.filter(d=>d.shop!=='Evergreen');
     s.cart=lines.concat(picks(rest));
     s=checkout(s).next;end(s);
     if(week===1&&plan==='choose'&&s.cal[1].cat!==2){navigatorChoose(s,1,2);counts.choices++}
     if(week<4){
      const list=upgrades(s);
      let k=list.findIndex(u=>u.t==='mod'&&u.fee<=s.points&&upgradeTargets(s,'mod').length);
      if(k>=0)counts.boosts++;
      else if(week===1){
       k=list.findIndex(u=>u.t==='raise'&&u.fee<=s.points);
       if(k>=0)counts.raises++;
      }
      advance(s,k,k>=0&&list[k].t==='mod'?upgradeTargets(s,'mod')[0]:undefined);
     }
    }
    counts.extraStamps+=s.log.filter(r=>r.stamps?.extra).length;
    counts.companion+=s.log.filter(r=>r.details?.some(([k])=>k.includes('+ Companion'))).length;
    scores.push(s.points);
   }
   scores.sort((a,b)=>a-b);
   console.log(trip,plan,JSON.stringify({wins:scores.filter(x=>x>=trips[trip].goal).length,
    quartiles:[.25,.5,.75].map(q=>scores[Math.floor(q*n)]),...counts}));
  }
 }else if(mode==='starter'){
  for(const policy of ['largest','efficiency']){
   const scores=Array.from({length:n},(_,i)=>run(i,wallets[0],policy)).sort((a,b)=>a-b);
   const median=(scores[Math.floor((n-1)/2)]+scores[Math.floor(n/2)])/2;
   console.log(n,policy,{wins:scores.filter(p=>p>=trips.cruise.goal).length,median});
   if(replaySeed)console.log(replaySeed,policy,run(0,wallets[0],policy,[],replaySeed));
  }
 }else if(mode==='order'){
  const scores={none:0,cheap:0,move:0};
  for(let i=0;i<n;i++){
   const schedule=[];
   for(const key of Object.keys(scores))scores[key]+=run(i,wallets[1],key,schedule);
  }
  console.log(n,mode,wallets[1],scores);
 }else{
  assert(trips[mode]);
  for(const w of wallets){
   let wins=0;
   for(let i=0;i<n;i++)wins+=run(i,w);
   console.log(n,mode,w.join('/'),wins);
  }
 }
}
