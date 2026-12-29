// Verify recorded actions against the game without invoking the planner.
// Optional seed, trip and strategy arguments print a readable route.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [root,seed,trip,policy]=process.argv.slice(2);
const game=fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8');
const {classicPool,cats,starterOffers,newRun,navigatorChoose,checkout,convertPoints,end,revealCard,upgrades,buyUpgrade,advance,trips}=new Function(game+'\nreturn {classicPool,cats,starterOffers,newRun,navigatorChoose,checkout,convertPoints,end,revealCard,upgrades,buyUpgrade,advance,trips}')();
let count=0;
function verify(r){
 let s=newRun(r.seed,[r.starter],r.destination,'draft',classicPool);
 if(r.signaturePartners)assert.deepEqual(s.signaturePartners,r.signaturePartners);
 else delete s.signaturePartners; // Routes captured before seeded partners.
 assert.deepEqual(starterOffers(r.seed,classicPool),r.draft);
 if(seed)console.log(r.destination,r.seed,r.policy,'Start with',r.starter);
 for(const w of r.weeks){
  if(seed)console.log('Week',s.week,s.credits,'CR');
  for(const action of w.actions){
   if(action==='Exchange points'){convertPoints(s);if(seed)console.log(action);continue}
   if(action.startsWith('Set W'))continue;
   s.cart=action.split(' ').map(item=>{
    const [id,card]=item.replace('*','').split('/');
    return {id:+id,card,v:item.endsWith('*')};
   });
   const paid=checkout(s);
   if(seed)for(const [i,a] of paid.rows.entries())console.log(a.kind,a.card,s.cart[i].v?'with voucher':'',a.pts,'PT');
   s=paid.next;
  }
  end(s);
  for(const action of w.actions)if(action.startsWith('Set W')){
   navigatorChoose(s,+action[5]-1,2);if(seed)console.log(action);
  }
  assert.equal(s.points,w.pre);assert.equal(s.credits,w.cash);
  if(w.revealed??(r.reveal===s.week)){revealCard(s);if(seed)console.log('Reveal')}
  for(const [name,target,i,fee,unit] of w.bought){
   const u=upgrades(s)[i];assert.equal(u.c||u.t,name);assert.equal(u.fee,fee);assert.equal(u.unit,unit);
   // Older routes discarded the outgoing card without receiving credits.
   if(!r.tradeIns&&u.c&&s.wallet.length===5){
    assert(s.wallet.includes(target));
    s.upgradeShop??={opening:[...s.wallet],bought:[]};
    s.wallet.splice(s.wallet.indexOf(target),1);
   }
   buyUpgrade(s,i,target??undefined);
   if(seed)console.log('Buy',u.title,target||'',fee,unit);
  }
  if(w.promo!==undefined){
   navigatorChoose(s,s.week,w.promo);
   if(seed)console.log('Set W'+(s.week+1),cats[w.promo]);
  }
  assert.deepEqual(s.wallet,w.wallet);assert.equal(s.points,w.net);
  if(s.week<4)advance(s);
 }
 assert.equal(s.phase,'done');assert.deepEqual(s.wallet,r.wallet);
 assert.equal(s.points,r.score);assert.equal(+(s.points>=trips[s.trip].goal),r.win);
 if(seed)console.log(r.score,'PT');
 count++;
}
for(const file of fs.readdirSync(root,{recursive:true})){
 if(!file.endsWith('.jsonl'))continue;

 for(const line of fs.readFileSync(path.join(root,file),'utf8').trim().split('\n')){
  const r=JSON.parse(line);
  if((!policy||policy===r.policy)&&(!seed||seed===r.seed)&&(!trip||trip===r.destination))verify(r);
 }
}
assert(count);console.log('Verified',count,'runs');
