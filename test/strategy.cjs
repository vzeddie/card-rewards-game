// Usage: node test/strategy.cjs tour pair 900000 200 16
// One JSON line per seed. All policies pick before any market is visible.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [destination='cruise',requested='pair',first='900000',n='200',width='16',prefix='']=process.argv.slice(2);
const study=requested==='navigator',policy=study?'flex':requested;
const game=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
const {classicPool,cards,cats,merchants,baseShops,upgradeTargets,canAffordUpgrade,newRun,end,advance,upgrades,checkout,convertPoints,navigatorChoose,visible,transact,value,trips,starterOffers,canReveal,revealCard,buyUpgrade}=new Function(game+'\nreturn {classicPool,cards,cats,merchants,baseShops,upgradeTargets,canAffordUpgrade,newRun,end,advance,upgrades,checkout,convertPoints,navigatorChoose,visible,transact,value,trips,starterOffers,canReveal,revealCard,buyUpgrade}')();
const TARGET=trips[destination].goal;
assert(['solo','pair','wide','economy','flex','greedy','single','common','first','plain','noReveal','soloFirst','soloOnce','soloBare','soloNoBoost','soloGreedy','duo','soloNoRank','soloNoRaise','soloNoVoucher'].includes(policy));
// Boundary: no seed, no RNG, no unseen calendar slots, no unheld card offers, no shop draw.
function view(s) {
 const {week,credits,points,trip,wallet,raise,rank,bonus,loyal,u,phase,voucher,navigatorUsed}=s;
 return {week,credits,points,trip,wallet,raise,rank,bonus,loyal,u,phase,voucher,navigatorUsed,
   signaturePartners:[...s.signaturePartners],
   cal:s.cal.map((p,i)=>visible(s,i)?{...p}:null),deals:s.deals.map(d=>({...d})),
   exclusive:Object.fromEntries(wallet.map(c=>[c,s.exclusive[c]]))};
}
const has=(s,c)=>s.wallet.includes(c);
const shops=baseShops;
// Only branch on this week's displayed deals. transact implements the visible arithmetic.
function step(s,i,c){
 const deals=s.deals.slice(),d=deals[i]={...deals[i]},l=s.loyal[d.shop];
 const u={...s.u,used:s.u.used.slice(),offers:s.u.offers.slice(),marks:{...s.u.marks}};
 const x={...s,deals,u,loyal:l?{...s.loyal,[d.shop]:{...l}}:{...s.loyal}};
 const line={id:d.id,card:c,v:false};
 const r=transact(x,line);
 return {x,line,pts:r.pts};
}
function greedy(s){
 let lines=[],best=-1,high=0;
 for(;;){
  let b;
  s.deals.forEach((d,i)=>{
   if(d.stock&&d.price<=s.credits)for(const c of s.wallet){
    const a=step(s,i,c),rate=a.pts/d.price;
    if(!b||rate>b.rate)b={...a,rate};
   }
  });
  if(!b){
   if(best>=0)lines[best].v=true;
   return {lines,points:s.points+Math.round(high/2),credits:s.credits,trade:-1};
  }
  if(s.voucher&&b.pts>high){best=lines.length;high=b.pts}
  lines.push(b.line);s=b.x;
 }
}
function shopping(s){
 if(['greedy','soloGreedy'].includes(policy))return greedy(s);
 const last=s.week===4,carry=!last;
 const exchange=has(s,'Exchange')&&!s.u.converted;
 const tradeValue=Math.round(value(s));
 const tourPlan=s.trip==='tour'&&policy!=='plain',reserveClaims=s.trip==='resort'&&policy!=='plain'&&carry;
 const unit=carry?(tourPlan?5.75:4.25):0;
 // Estimate remaining value of a stamp track, using merchant rules and visible promotions.
 const future=s.cal.slice(s.week).filter(Boolean);
 const values={Orchard:1500,Noodle:2450,Evergreen:5200,Mirage:3900,Cloudline:4900,Byte:3900};
 const potential={};
 for(const m of shops){
  const {cat,goal}=merchants[m];
  const promo=future.some(p=>p.cat===cat);
  const affinity=has(s,'Signature')&&s.signaturePartners.includes(m);
  const full=values[m]*(affinity?1.65:1)+(promo?2000:0)+(has(s,'Summit')&&cat>=2?2500:0);
  potential[m]=l=>l&&!l.spent?full*(.30+.70*l.count/goal):0;
 }
 const stampValue=x=>{let y=0;for(const m of shops)y+=potential[m](x.loyal[m]);return y};
 const base=stampValue(s);
 // The ordinary Resort guest bonus can often be collected later. Avoid overvaluing an immediate claim.
 const redeemed=x=>shops.reduce((n,m)=>n+Number(!!x.loyal[m]?.spent),0);
 const score=x=>x.points+unit*x.credits-(reserveClaims?8000*redeemed(x):0)+(carry?stampValue(x)-base:0)+(carry&&x.credits>=650?1150:0);
 const init={x:s,lines:[],trade:-1,score:score(s),stock:0,high:0,vi:-1};
 let best=init,beam=[init];
 const powers=s.deals.map((_,i)=>5**i),bits=Object.fromEntries(s.wallet.map((c,i)=>[c,1<<i]));
 const mask=(cs)=>cs.reduce((a,c)=>a|bits[c],0);
 for(let t=0;beam.length;t++){
  const pool=new Map();
  for(const a of beam){
   const z=a.x;
   const can=exchange&&a.trade<0&&z.points>=10000;
   // If a trade is needed, settle this prefix, then exchange once, then buy the suffix.
   const richer=can?{...z,credits:z.credits+tradeValue,points:z.points-10000}:null;
   for(let i=0;i<z.deals.length;i++){
    const d=z.deals[i];
    if(!d.stock)continue;
    const src=d.price<=z.credits?z:richer;
    if(!src||d.price>src.credits)continue;
    for(const c of s.wallet){
     const {x,line,pts}=step(src,i,c),u=x.u;
     const trade=src===z?a.trade:t,stock=a.stock+powers[i];
     const hi=s.voucher&&pts>a.high,high=hi?pts:a.high,vi=hi?t:a.vi;
     // Buy a voucher only if none held. Assign it before checkout.
     const v=Math.round(high*.5);
     const obj=score(x)+v;
     // Prioritize surplus while expanding, even in W4, but compare completed carts on actual net points there.
     const h=carry?obj:obj+x.credits*3.45+0.64*(stampValue(x)-base);
     const sig=stock*262144+mask(u.offers)*8192+(has(s,'Crown')?mask(u.used):0)*256+
      Object.keys(u.marks).reduce((a,k)=>a|(1<<k),0)*8+4*Number(u.partner)+2*Number(u.companion)+Number(u.summit);
     // Tour makes the previous category and payment card relevant to the next move.
     const key=tourPlan?sig*256+bits[c]*8+d.cat:sig;
     const prev=pool.get(key);
     if((!prev||h>prev.h)||obj>best.score){
      const item={x,line,trade,stock,vi,high,h,score:obj,lines:a.lines.concat(line)};
      if(!prev||h>prev.h)pool.set(key,item);
      if(obj>best.score)best=item;
     }
    }
   }
  }
  beam=[...pool.values()].sort((a,b)=>b.h-a.h).slice(0,+width);
 }
 if(best.vi>=0)best.lines[best.vi].v=true;
 return {lines:best.lines,points:best.x.points+Math.round(best.high*.5),credits:best.x.credits,trade:best.trade};
}
// The main policies use the same first pick priority to isolate shop decisions.
// Economy has a second variant with this same opener, "common".
const base=['Summit','Signature','Reserve','Seasonal','Exchange','Trio','Companion','Navigator','Dividend','Crown'];
const funds=['Exchange','Reserve','Dividend'];
function choose(offers){
 if(['first','soloFirst'].includes(policy))return offers[0];
 const order=policy==='economy'?[...funds,...base]:base;
 return order.find(c=>offers.includes(c));
}
const partner={Exchange:'Dividend',Dividend:'Exchange',Companion:'Signature',Signature:'Companion',Navigator:'Seasonal',Seasonal:'Navigator',Summit:'Crown',Crown:'Summit',Trio:'Reserve',Reserve:'Trio'};
function order(s){
 const w=s.wallet,held=c=>w.includes(c);
 const main=w[0],want=partner[main],byFamily=w.map(c=>partner[c]);
 const economy=policy==='economy'||policy==='common';
 const priority=[...new Set([...byFamily,'Exchange','Reserve',...base])];
 const next=s.cal[s.week];
 const boost=base.find(held);
 const target=s.week===3&&held('Seasonal')&&next?.rate>=3?'Seasonal':boost;
 const perks=['mod','rank','raise','voucher'];
 const candidates=priority.filter(c=>!held(c));
 let sequence;
 if(policy.startsWith('solo')){
  const skip={soloNoRank:'rank',soloNoRaise:'raise',soloNoVoucher:'voucher',soloNoBoost:'mod'}[policy];
  sequence=policy==='soloBare'?[]:perks.filter(k=>k!==skip);
 }
 else if(policy==='duo')sequence=[want,...perks];
 else if(policy==='pair')sequence=[want,...perks,...candidates.filter(c=>byFamily.includes(c)||['Signature','Summit','Exchange'].includes(c))];
 else if(policy==='wide')sequence=[...candidates,...perks];
 else if(economy)sequence=['raise',...funds,...perks];
 else {
  const best=candidates.filter(c=>['Summit','Signature','Exchange'].includes(c)||
   (c==='Reserve'&&s.week<3)||(c==='Dividend'&&held('Exchange'))||(c==='Companion'&&held('Signature')));
  sequence=['rank','mod',...best,'raise','voucher'];
  if(w.length===1&&s.trip==='tour')sequence=[...best,...candidates,...sequence];
 }
 return {target,sequence};
}
function shop(s,offers){
 const {target,sequence}=order(s);
 for(const key of sequence){
  const i=offers.findIndex(o=>!o.sold&&(o.c||o.t)===key&&canAffordUpgrade(s,o));
  if(i<0)continue;
  const u=offers[i],w=s.wallet;
  if(u.t==='voucher'&&(s.voucher||s.week!==3))continue;
  if(u.t==='card'){
   if(w.includes(key)||(policy==='pair'&&w.length>=3))continue;
   if(w.length===5){
    const worst=base.slice().reverse().find(c=>w.includes(c));
    if(policy!=='wide'||base.indexOf(key)>=base.indexOf(worst))continue;
    return [i,worst];
   }
  }
  if(u.t==='rank'||u.t==='mod'){
   const eligible=upgradeTargets(s,u.t);
   const pick=[target,...base].find(c=>eligible.includes(c));
   if(!pick)continue;
   return [i,pick];
  }
  return [i];
 }
 return [-1];
}
// Plan after the current cart settles. Compare the upcoming category against
// unclaimed loyalty, partner rates and typical basket sizes. No future stock.
function planPromo(x){
 const next=x.cal[x.week];
 if(!next||next.locked||!has(x,'Navigator')||x.navigatorUsed)return;
 const score=[.52,.72,1,.98,.85];
 for(const m of shops){
  const {cat,goal}=merchants[m],l=x.loyal[m];
  if(l&&!l.spent)score[cat]+=l.count>=goal?1.5:.25*l.count/goal;
  if(has(x,'Signature')&&x.signaturePartners.includes(m))score[cat]+=.7;
 }
 const best=score.indexOf(Math.max(...score));
 if(best===next.cat)return;
 const gain=(score[best]-score[next.cat])*next.rate;
 if(gain>=(x.week===3?0:2))return best;
}
function run(seed,forced,method='hotels'){
 const draft=starterOffers(seed,classicPool),starter=forced||choose(draft);
 let s=newRun(seed,[starter],destination,'draft',classicPool),weeks=[];
 for(let week=1;week<=4;week++){
  const actions=[];
  if(method==='hotels'&&has(s,'Navigator')&&!s.navigatorUsed&&week<4){
   const cal=view(s).cal,k=cal.findIndex((p,i)=>i>=week&&p&&!p.locked&&p.cat!==2);
   if(k>=0){navigatorChoose(s,k,2);actions.push('Set W'+(k+1)+' Hotels')}
  }
  if(['greedy','soloGreedy'].includes(policy)&&has(s,'Exchange')&&s.points>=10000){convertPoints(s);actions.push('Exchange points')}
  const plan=shopping(view(s));
  function pay(lines){
   if(!lines.length)return;
   s.cart=lines;const r=checkout(s);
   assert.equal(r.total,r.rows.reduce((a,b)=>a+b.pts,0));s=r.next;
   actions.push(lines.map(l=>l.id+'/'+l.card+(l.v?'*':'')).join(' '));
  }
  if(plan.trade>=0){pay(plan.lines.slice(0,plan.trade));convertPoints(s);actions.push('Exchange points');pay(plan.lines.slice(plan.trade))}
  else pay(plan.lines);
  assert.equal(s.points,plan.points);assert.equal(s.credits,plan.credits);
  end(s);
  const bought=[],cash=s.credits,pre=s.points;
  if(week<4){
   // Reveal before inspection of the third card. Keep the same timing across builds.
   if(!policy.startsWith('solo')&&policy!=='noReveal'&&canReveal(s)&&s.points>=4000)revealCard(s);
   for(;;){
    const offers=upgrades(s),[i,target]=shop(view(s),offers);
    if(i<0)break;
    const u=offers[i];buyUpgrade(s,i,target);
    bought.push([u.c||u.t,target,i,u.fee,u.unit]);
    if(policy==='single'||policy==='soloOnce')break;
   }
  }
  const promo=method==='plan'&&week<4?planPromo(view(s)):undefined;
  if(promo!==undefined)navigatorChoose(s,week,promo);
  weeks.push({actions,bought,promo,revealed:s.revealWeek===week,cash,pre,net:s.points,wallet:[...s.wallet]});
  if(week<4)advance(s);
 }
 assert.equal(s.points,s.log.reduce((a,b)=>a+b.pts,0));
 assert.equal(s.credits,s.log.reduce((a,b)=>a+b.cr,0));
 return {destination,seed,policy,signaturePartners:s.signaturePartners,tradeIns:true,width:+width,draft,starter,score:s.points,win:+(s.points>=TARGET),wallet:s.wallet,reveal:s.revealWeek,weeks};
}
// Same offers in each opening draft. The normal shop adapts to the wallet.
for(let i=0,played=0;played<+n;i++){
 const seed=prefix+(+first+i);
 if(!study)console.log(JSON.stringify(run(seed)));
 else{
  const draft=starterOffers(seed,classicPool);
  if(!draft.includes('Navigator'))continue;
  const other=choose(draft.filter(c=>c!=='Navigator'));
  const remaining=draft.find(c=>c!==other&&c!=='Navigator');
  for(const [starter,method] of [['Navigator','hold'],['Navigator','hotels'],['Navigator','plan'],[other,'plan'],[remaining,'plan']]){
   const r=run(seed,starter,method);
   console.log(JSON.stringify({...r,policy:starter===other?'alternative':starter===remaining?'remaining':method}));
  }
 }
 played++;
}
