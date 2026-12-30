// node test/passport.cjs fresh adaptive 910000 500 5 [trace]
// One JSON line per run. The driver owns the seed. Decisions see only public
// data, current offers and carts scored by the same deterministic game model.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const [profile='fresh',policy='adaptive',first='910000',count='1',width='5',...options]=process.argv.slice(2);
const trace=options.includes('trace');
const source=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
const {cards,merchants,trips,itinerary,rewardIds,earnedRewards,starterOffers,newRun,visible,has,spendingPower,value,
 transact,checkout,convertPoints,end,revealCard,upgrades,buyUpgrade,canAffordUpgrade,upgradeTargets,
 calendarBuy,navigatorChoose,redirectPromo,holdDeal,advance,continuePassport,nextStop,booked}=new Function(source+
 '\nreturn {cards,merchants,trips,itinerary,rewardIds,earnedRewards,starterOffers,newRun,visible,has,spendingPower,value,transact,checkout,convertPoints,end,revealCard,upgrades,buyUpgrade,canAffordUpgrade,upgradeTargets,calendarBuy,navigatorChoose,redirectPromo,holdDeal,advance,continuePassport,nextStop,booked}')();
assert(['fresh','full','booked','returning'].includes(profile));
assert(['adaptive','earlyVoucher','learn','greedy','solo','family','wide','economy','noRank','noBank','noTrade','randomStart','second','third','noRaise','noVoucher','noBoost','noPivot','noHold'].includes(policy));
assert(+width>=1&&+count>=1);
// Override only this simulator's private in-memory game model. Goals affect
// banking decisions, qualification and unlocks, so replay each entire campaign.
const curve=options.find(x=>x.startsWith('--targets='));
if(curve){
 const goals=curve.slice('--targets='.length).split(',').map(Number);
 assert(goals.length===itinerary.length&&goals.every(g=>Number.isSafeInteger(g)&&g>0));
 itinerary.forEach((stop,i)=>trips[stop].goal=goals[i]);
}
const initialPool=profile==='full'?rewardIds:profile==='booked'?rewardIds.filter(id=>cards[id]?.family==='Pinnacle'||id==='Pivot'):[];
const priority=['Exchange','Reserve','Keystone','Jubilee','Summit','Signature','Mosaic','Orbit','Seasonal','Crest','Equinox','Vault','Trio','Daybreak','Crown','Echo','Patron','Flux','Ambassador','Companion','Zenith','Dividend','Pivot','Scout','Afterglow','Vista','Relay','Overdraft','Pocket','Regular','Eclipse','Compound','Navigator','Concierge'];
assert.deepEqual(new Set(Object.keys(cards)),new Set(priority));
const family=c=>cards[c].family;
const choose=offers=>policy==='randomStart'?offers[0]:policy==='second'?offers[1]:policy==='third'?offers[2]:priority.find(c=>offers.includes(c));
function view(s){
 const {trip,week,phase,credits,points,raise,rank,bonus,loyal,signaturePartners,unlocks,u,voucher,wallet,navigatorUsed}=s;
 return {poolVersion:s.poolVersion,pocket:s.pocket,expanded:s.expanded,trip,week,phase,credits,points,raise,rank,bonus,loyal,signaturePartners,unlocks,u,voucher,wallet,navigatorUsed,
  deals:s.deals,cal:s.cal.map((p,i)=>visible(s,i)?p:null),exclusive:Object.fromEntries(wallet.map(c=>[c,s.exclusive[c]]))};
}
function step(z,i,c){
 const deals=z.deals.slice(),d=deals[i]={...deals[i]},l=z.loyal[d.shop],loyal={...z.loyal};
 if(l)loyal[d.shop]=l.units?{...l,units:{...l.units}}:{...l};
 const u={...z.u,used:z.u.used.slice(),offers:z.u.offers.slice(),marks:{...z.u.marks}};
 const x={...z,deals,loyal,u},line={id:d.id,card:c};
 return {x,line,r:transact(x,line)};
}
// Estimate stamp opportunities using merchant rules and live inventory only.
const potential={Orchard:1250,Noodle:2400,Evergreen:4900,Mirage:4800,Cloudline:4900,Byte:4200,Harvest:750,Kiln:1500,Harbor:3300,Jetstream:3000,Pixel:2600,Warehouse:0,Royale:9800,Skyway:3200,Circuit:2200,Regent:3600};
function potentialAt(m,l){
 if(!l||l.spent)return 0;
 return potential[m]*(.27+.73*l.count/merchants[m].goal);
}
function itemValue(s,d){
 const l=s.loyal[d.shop];
 return d.price*(1+(l&&!l.spent&&l.count>=merchants[d.shop].goal?1:0)+(has(s,'Summit')&&d.price>=2500 ? .6 : 0));
}
function redirect(s){
 if(!has(s,'Pivot')||policy==='noPivot')return;
 const score=[0,0,0,0,0];
 for(const d of s.deals)score[d.cat]=Math.max(score[d.cat],itemValue(s,d));
 const pick=score.indexOf(Math.max(...score));
 if(pick!==s.cal[s.week-1].cat)return pick;
}
function reserve(s){
 if(!has(s,'Navigator')||s.navigatorUsed||s.week===4)return;
 const p=s.cal[s.week],cat=[2,3,4].find(k=>s.deals.some(d=>d.cat===k&&s.loyal[d.shop]&&!s.loyal[d.shop].spent));
 if(p&&!p.locked&&p.cat!==(cat??2)&&(p.rate>=3||s.week===3))return cat??2;
}
function held(s){
 if(!has(s,'Concierge')||policy==='noHold')return;
 const p=s.cal[s.week];
 const score=d=>itemValue(s,d)+(d.cat===p?.cat?Math.min(2000,d.price):0);
 return s.deals.filter(d=>d.stock).sort((a,b)=>score(b)-score(a))[0]?.id;
}
// A beam of sequences, unrestricted in length. Compare whole baskets including
// the best single voucher target. The voucher does not alter triggers.
// Cross 10k before a midweek exchange, then replay that exact paid prefix.
// No advance calls, seeds or shop reads inside the planner.
function basket(s,depth=+width){
 const greedy=policy==='greedy',goal=trips[s.trip].goal,final=s.week===4,bank=policy!=='noBank'&&!greedy&&s.trip!=='island';
 const trade=Math.round(value(s)),exchange=policy!=='noTrade'&&(trade>=2100||s.trip==='rail'||s.trip==='island'||final);
 const reserveRate=greedy||final?0:4.35;
 const budget=spendingPower(s);
 const base={x:s,lines:[],trade:-1,hi:0,at:-1,stamps:0,stock:0,score:0,net:s.points};
 let beam=[base],best=base;
 // Allow six-unit staples without merging five copies with one of the next item.
 let radix=1;
 const powers=s.deals.map(d=>{const p=radix;radix*=d.stock+1;return p});
 assert(Number.isSafeInteger(radix));
 function merit(n){
  const x=n.x,cr=x.credits;
  if(final&&!greedy&&bank&&n.net>=goal){
   // Finish with as much money as possible. Exchange surplus at end of stop.
   const cash=policy!=='noTrade'&&n.trade===-1&&n.net>=goal+10000?trade:0;
   return 1e7+cr+cash+n.net/1e6;
  }
  return n.net+reserveRate*cr+(final?0:n.stamps)+(cr>=650&&!final&&!greedy?1300:0);
 }
 base.score=merit(base);
 for(let t=0;beam.length;t++){
  const candidates=new Map();
  for(const a of beam){
   const z=a.x;
   if(final&&bank&&a.net>=goal+10000)continue;
   const funds=spendingPower(z);
   const richer=exchange&&a.trade<0&&z.points>=10000?{...z,credits:z.credits+trade,points:z.points-10000,u:{...z.u,converted:true}}:null;
   for(let i=0;i<z.deals.length;i++){
    const d=z.deals[i];if(!d.stock)continue;
    const src=d.price<=funds?z:richer;
    if(!src||d.price>spendingPower(src))continue;
    for(const c of s.wallet){
     const {x,line,r}=step(src,i,c);
     const hi=Math.max(a.hi,r.pts),vi=hi>a.hi?t:a.at;
     const bonus=s.voucher?Math.round(hi*1.5)-hi:0;
     const net=x.points+bonus;
     let stamps=a.stamps;
     if(!greedy){
      const delta=m=>potentialAt(m,x.loyal[m])-potentialAt(m,z.loyal[m]);
      stamps+=delta(d.shop);
      if(r.shared)for(const m of r.shared)stamps+=delta(m);
     }
     const stock=a.stock+powers[i],swap=src===z?a.trade:t;
     const n={x,net,hi,at:vi,stock,trade:swap,stamps};
     n.score=merit(n);
     const path=greedy?r.pts/d.price:net+(final?3.9:reserveRate)*x.credits+stamps*(final ? .6 : 1)+(x.credits>=650&&!final?1300:0);
     // Keep distinct stock patterns and alternative last cards for sequencing.
     const key=greedy?0:stock+'|'+(has(s,'Orbit')||has(s,'Relay')?c+d.cat:'')+'|'+x.u.offers.length+'|'+Number(x.u.summit);
     if((candidates.get(key)?.path??-Infinity)<path||(!greedy&&n.score>best.score)){
      n.path=path;n.lines=a.lines.concat(line);
      if((candidates.get(key)?.path??-Infinity)<path)candidates.set(key,n);
      if(!greedy&&n.score>best.score)best=n;
     }
    }
   }
  }
  beam=Array.from(candidates.values()).sort((a,b)=>b.path-a.path).slice(0,greedy?1:depth);
  if(greedy&&beam.length)best=beam[0];
 }
 if(s.voucher&&best.at>=0)best.lines[best.at].v=true;
 assert(best.x.credits>=-2000&&budget>=0);
 return best;
}
function decision(s,offers,early=policy==='earlyVoucher'){
 const w=s.wallet,holding=c=>w.includes(c),f=family(w[0]);
 const peers=c=>w.filter(a=>family(a)===family(c)).length;
 const rank=c=>s.rank[family(c)]||0;
 const utility=c=>34-priority.indexOf(c)+(s.bonus[c]?4:0)+rank(c)*5+
  (c==='Dividend'&&holding('Exchange')?19:0)+(c==='Keystone'&&peers(c)<2?-15:0)+
  (c==='Companion'&&holding('Signature')?6:0)+(c==='Crown'&&holding('Summit')?9:0);
 const top=a=>a.slice().sort((c,d)=>utility(d)-utility(c))[0];
 const options=[];
 for(const [i,o] of offers.entries()){
  if(o.sold||!canAffordUpgrade(s,o))continue;
  let target,score=0;
  if(o.c){
   if(policy==='solo')continue;
   const c=o.c;
   if(policy==='family'&&(family(c)!==f||w.length>=3))continue;
   if(policy==='economy'&&!['Exchange','Reserve','Dividend','Compound','Overdraft'].includes(c))continue;
   const pair=peers(c)>0;
   score=utility(c)+(pair?13:0)+(o.unit==='credits'?4:0);
   if(policy==='wide')score+=30;
   else if(policy==='family'||policy==='economy')score+=20;
   else if(score<(w.length<2?10:w.length===2?19:28))continue;
   if(w.length===(s.expanded?6:5)){
    target=w.slice().sort((c,d)=>utility(c)-utility(d))[0];
    if(utility(c)<=utility(target)+3)continue;
   }
  }else if(o.t==='expand'){
   // Preserve the original five-slot benchmarks. Only the wide policy opts in.
   if(policy!=='wide'||w.length<5)continue;
   score=34;
  }else if(o.t==='rank'){
   if(policy==='noRank')continue;
   target=top(upgradeTargets(s,'rank'));if(!target)continue;score=58;
  }else if(o.t==='mod'){
   if(policy==='noBoost')continue;
   target=top(upgradeTargets(s,'mod'));if(!target)continue;score=31;
  }else if(o.t==='raise'){
   if(policy==='noRaise')continue;score=policy==='economy'?60:28;
  }else if(o.t==='voucher'){
   if(policy==='noVoucher'||s.voucher||(s.week<3&&(!early||s.trip==='cruise')))continue;score=16;
  }
  if(!o.c&&!['expand','rank','mod','raise','voucher'].includes(o.t))continue;
  options.push({i,target,score});
 }
 return options.sort((a,b)=>b.score-a.score)[0];
}
function drive(seed,pool=initialPool,earned=null,habits){
 function collect(){
  if(earned)for(const id of earnedRewards(s))earned.add(id);
 }
 const draft=starterOffers(seed,pool),starter=habits?.firstCard?draft[0]:choose(draft);
 let s=newRun(seed,[starter],'cruise','draft',pool,true);
 const runs=[],weeks=[];
 for(const stop of itinerary){
  assert.equal(s.trip,stop);
  const entry=s.log[0].kind==='Carried balance'?s.log[0].cr:0;
  const picks=[],seen=[],sold=[],sizes=[],balances=[],ability={},netByWeek=[];
  const add=k=>ability[k]=(ability[k]||0)+1;
  for(let week=1;week<=4;week++){
   const habit=habits?.weeks[stop+week];
   if(s.wallet.some(c=>cards[c].weeklyPT))add('offerWeek');
   const actions=[],pivot=redirect(view(s));
   if(pivot!=null){redirectPromo(s,pivot);actions.push(['pivot',pivot]);add('pivot')}
   const plan=basket(view(s),habit?.depth);
   function pay(lines){
    if(!lines.length)return;
    s.cart=lines;
    const x=checkout(s);
    s=x.next;collect();actions.push(['pay',lines]);
    for(const r of x.rows){
     if(r.details.some(([k])=>k.endsWith(' exclusive')))add('claimedOffer');
     if(r.id>=100)add('heldUsed');if(r.shared)add('shared');
    }
    if(s.credits<0)add('debt');
   }
   function exchange(){convertPoints(s);collect();actions.push(['exchange'])}
   if(plan.trade>=0){pay(plan.lines.slice(0,plan.trade));exchange();pay(plan.lines.slice(plan.trade))}
   else pay(plan.lines);
   assert.equal(s.points,plan.net);assert.equal(s.credits,plan.x.credits);
   if(week===4&&stop!=='island'&&!s.u.converted&&policy!=='noTrade'&&policy!=='noBank'&&policy!=='greedy'&&s.points>=trips[stop].goal+10000)exchange();
   end(s);collect();
   if(week<4){
    function unlockWeeks(){
     if(has(s,'Navigator')&&!visible(s,2)){
      calendarBuy(s,'reveal',2);actions.push(['unlock',2]);
     }
    }
    unlockWeeks();
    const cat=reserve(view(s));
    if(cat!=null){navigatorChoose(s,week,cat);actions.push(['reserve',cat]);add('reserve')}
    revealCard(s);actions.push(['reveal']);
    seen.push(...upgrades(s).filter(o=>o.c).map(o=>o.c));
    for(;;){
     const offers=upgrades(s),pick=decision(view(s),offers,habit?.early);
     if(!pick)break;
     const {i,target}=pick,o=offers[i];
     if(o.c&&target)sold.push(target);
     picks.push(o.c||o.t);buyUpgrade(s,i,target);collect();actions.push(['buy',i,target||null,o.c||o.t]);
     if(o.c==='Navigator')unlockWeeks();
     if(habit?.oneBuy)break;
    }
    const id=held(view(s));if(id!=null){holdDeal(s,id);actions.push(['hold',id]);add('held')}
   }
   sizes.push(s.wallet.length);balances.push(s.credits);netByWeek.push(s.points);
   if(trace)weeks.push({stop,week,actions,points:s.points,credits:s.credits,wallet:[...s.wallet]});
   if(week<4)advance(s);
  }
  const tx=s.log.filter(r=>r.card);
  assert.equal(s.points,s.log.reduce((a,r)=>a+r.pts,0));assert.equal(s.credits,s.log.reduce((a,r)=>a+r.cr,0));
  runs.push({stop,entry,win:booked(s),points:s.points,credits:s.credits,seen,picks,sold,sizes,balances,ability,netByWeek,
   wallet:s.wallet,raises:s.raise/1500,ranks:s.rank,boosts:s.bonus,claims:Object.values(s.loyal).filter(l=>l.spent).length,
   exchanges:s.log.filter(r=>r.kind==='Points exchange').length,peak:Math.max(0,...tx.map(r=>r.pts)),
   interest:s.log.reduce((n,r)=>n+(r.interest||0),0),paid:Object.fromEntries([...new Set(tx.map(r=>r.card))].map(c=>[c,tx.filter(r=>r.card===c).length]))});
  if(!nextStop(s))break;
  s=continuePassport(s);
 }
 return {seed,profile,policy,width:+width,...(curve?{targets:itinerary.map(stop=>trips[stop].goal)}:{}),draft,starter,runs,cleared:runs.filter(d=>d.win).length,...(trace?{weeks}:{})};
}
// Hypothetical learning model from the earlier progression study. Draw habits
// independently of the game so every curve faces the same sequence of players.
function learningHabits(player,attempt){
 let index=0;
 function draw(){
  let h=Math.imul(player+171611,0x9e3779b1)^Math.imul(attempt+101,0xc2b2ae35)^Math.imul(++index,0x85ebca6b);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
 }
 const k=attempt-1,firstCard=draw()<.85*Math.exp(-k/2),weeks={};
 for(const stop of itinerary)for(let week=1;week<=4;week++){
  weeks[stop+week]={
   depth:draw()<Math.exp(-k/4)?1:draw()<Math.exp(-k/9)?Math.min(2,+width):+width,
   oneBuy:draw()<.62*Math.exp(-k/2.5),
   early:draw()<1-Math.exp(-k/10)
  };
 }
 return {firstCard,weeks};
}
const attempts=Number(options.find(x=>x.startsWith('--attempts='))?.split('=')[1]??1);
assert(Number.isInteger(attempts)&&attempts>0&&attempts<100);
assert(attempts===1||policy==='learn');
for(let i=0;i<+count;i++){
 if(policy==='learn'){
  assert(profile==='fresh'||profile==='full');
  const player=+first+i,earned=new Set(initialPool);
  for(let attempt=1;attempt<=attempts;attempt++){
   const pool=rewardIds.filter(id=>earned.has(id));
   const result=drive(String(7000000+player*100+attempt),pool,earned,learningHabits(player,attempt));
   console.log(JSON.stringify({player,attempt,pool,...result}));
   if(result.cleared===itinerary.length)break;
  }
  continue;
 }
 const seed=String(+first+i);
 if(profile!=='returning'){console.log(JSON.stringify(drive(seed)));continue}
 // Rotate the second run so both samples use the same set of seeds.
 const earned=new Set(),opening=drive(seed,[],earned);
 const pool=rewardIds.filter(id=>earned.has(id));
 const next=String(+first+(i+197)%+count);
 console.log(JSON.stringify({...drive(next,pool),previousSeed:seed,previousCleared:opening.cleared,pool}));
}
