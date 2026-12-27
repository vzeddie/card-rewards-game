// Scripted diagnostics only. No search across seeds, hidden inventory or future weeks.
// node test/depth.cjs [sample size] [cruise|tour|resort|order]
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
  let s=newRun(seed,w,['order','starter'].includes(mode)?'cruise':mode);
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
     k=list.findIndex(u=>u.t==='mod'&&u.fee<=s.points);
     if(k<0&&week===1)k=list.findIndex(u=>u.t==='raise'&&u.fee<=s.points);
    }
    advance(s,k,k>=0&&upgrades(s)[k].t==='mod'?w[0]:undefined);
   }
  }
  return mode==='starter'?s.points:Number(s.points>=tripOf(s).goal);
 }
 if(mode==='starter'){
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
