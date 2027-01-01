// Discrete, deterministic game model. No DOM, storage or clock dependencies.
const TARGET=140000, PAY=5000, WEEKS=4, PROMO_CAP=2000;
const cats=['Groceries','Dining','Hotels','Airfare','Electronics'];
const money=x=>x.toLocaleString('en-US'), copy=x=>JSON.parse(JSON.stringify(x));
const def=(family,tag,rate,...effects)=>({family,tag,rate,effects});
// Destinations set targets and market seeds. Purchases score the same everywhere.
const trips={
 cruise:{name:'5-day cruise',goal:TARGET},
 resort:{name:'Resort week',goal:245000},
 tour:{name:'World tour',goal:295000},
 rail:{name:'Luxury Rail Expedition',goal:345000},
 island:{name:'Private Island Retreat',goal:430000}
};
const itinerary=Object.keys(trips);
// Keep the original stream for standalone months and the first passport stop.
const monthSeed=s=>s.vacation?s.seed+'/island/vac'+(s.vacation-5):
 s.campaign&&s.trip!=='cruise'?s.seed+'/'+s.trip:s.seed;
const walletCapacity=s=>s.expanded?6:5;
const walletFull=s=>s.wallet.length>=walletCapacity(s);
function vacationTrip(vacation){
 const n=vacation-5;
 // The first jump is 30k. Each subsequent jump grows by another 20k.
 const goal=trips.island.goal+10000*n*(n+2);
 return {name:'Vacation '+vacation,goal,vacation};
}
function tripOf(x){
 const trip=x.vacation?vacationTrip(x.vacation):trips[x.trip]||trips.cruise;
 // Completed months and history keep the target they were played against.
 return Number.isSafeInteger(x.finishedGoal)?{...trip,goal:x.finishedGoal}:trip;
}
const SEASON_CAP=2000;
const trioPromo='+6,000 PT once per month for using Trio in 3 categories.';
const cards={
 Reserve:def('Foundation','+1,000 cr / week','2 PT/CR',
  '+1,000 CR each payday.'),
 Trio:def('Foundation','3 pts/cr on food','3 PT/CR on groceries & dining',
  '2 PT/CR otherwise.',
  trioPromo),
 Exchange:def('Cycle','2,500 cr for 10k pts','2 PT/CR',
  'Once a week, trade 10,000 PT for 2,500 CR.'),
 Dividend:def('Cycle','+40% exchange value','2 PT/CR',
  '+40% CR on point exchanges.'),
 Signature:def('Affinity','4 pts/cr at partners','4 PT/CR at two partners',
  '2 PT/CR otherwise.',
  '+1 stamp on your first eligible partner purchase each week.'),
 Companion:def('Affinity','×2.5 loyalty','2 PT/CR',
  'First loyalty payout on this card each week · ×2 → ×2.5 or ×3 → ×3.5.'),
 Seasonal:def('Solstice','5 pts/cr on the weekly promotion','5 PT/CR on the first '+money(SEASON_CAP)+' CR in each week’s promoted category',
  '2 PT/CR otherwise.'),
 Navigator:def('Solstice','Choose a future promo','2 PT/CR',
  'Unlock week 3 free. Reserve one future promotion free, with a category change at the same rate.'),
 Summit:def('Pinnacle','6 pts/cr on a big buy','6 PT/CR on this card’s first 2,500+ CR purchase each week',
  'First 4,000 CR only. 2 PT/CR otherwise.'),
 Crown:def('Pinnacle','×1.5 after two cards','2 PT/CR',
  'Spend 500+ CR in one purchase on each of 2 cards this week. Crown counts.',
  'Next 3,000+ CR Crown purchase earns ×1.5. Once per week.')
};
const classicNames=Object.keys(cards),families=[...new Set(classicNames.map(c=>cards[c].family))];
const merchants={
 Orchard:{cat:0,goal:3},Noodle:{cat:1,goal:3},Evergreen:{cat:2,goal:2},Mirage:{cat:2,goal:2500,spend:true},Cloudline:{cat:3,goal:3000,spend:true},Byte:{cat:4,goal:2}
};
// Image index, title, merchant, base price, stock
const catalog=[
 [0,'Market haul','Orchard',600,4],[1,'Fruit basket','Orchard',350,4],
 [2,'Burger combo','Noodle',500,3],[3,'Omakase','Noodle',1100,2],[12,'Café brunch','Noodle',300,4],[13,'Ramen night','Noodle',700,3],
 [4,'Alpine cabin','Evergreen',1150,2],[5,'Lagoon villa','Evergreen',3200,1],[6,'Palace suite','Mirage',2700,2],
 [7,'Island flight','Cloudline',3300,1],[14,'Weekend fare','Cloudline',1350,2],
 [8,'Arcade pad','Byte',700,2],[9,'Headphones','Byte',1100,2],[10,'Film camera','Byte',2100,1],[11,'Pro laptop','Byte',3700,1]
];
function rng(seed,...tags){
 let n=2166136261;
 for(const ch of [seed,...tags].join('/'))n=Math.imul(n^ch.charCodeAt(0),16777619);
 return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function shuffle(r,a){let out=[...a];for(let i=out.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const has=(s,c)=>s.wallet.includes(c);
// Unlocks are snapshotted when a run begins.
// Budget stalls have stock and normal card earnings but no loyalty account.
const bargains=[[30,'Banana bunch','Corner',250,6],[31,'Bagel','Deli',200,6]];
Object.assign(merchants,{Corner:{cat:0,plain:true},Deli:{cat:1,plain:true}});
const baseShops=Object.keys(merchants);
const compact={5:['Villa day pass',1800],6:['Palace day spa',1550],7:['Island shuttle',2000],11:['Laptop rental',1650]};
const branches={
 Harvest:{from:'Orchard',cat:0,goal:3},Kiln:{from:'Noodle',cat:1,goal:2},
 Harbor:{from:'Evergreen',cat:2,goal:2},Jetstream:{from:'Cloudline',cat:3,goal:2000,spend:true},
 Pixel:{from:'Byte',cat:4,goal:1500,spend:true}
};
const additions=[
 [16,'Garden box','Harvest',450,4],[17,'Honey jar','Harvest',250,4],
 [18,'Brick oven pizza','Kiln',850,3],[19,'Bakery basket','Kiln',400,3],
 [20,'Marina inn','Harbor',900,3],[21,'Lighthouse stay','Harbor',1900,2],
 [22,'Red-eye ticket','Jetstream',1050,3],[23,'Seaplane ride','Jetstream',1650,2],
 [24,'Pocket console','Pixel',1400,2],[25,'Smartwatch','Pixel',800,3]
];
Object.assign(branches,{
 Warehouse:{from:'Harvest',cat:0,goal:3,bulk:true},
 Royale:{from:'Mirage',cat:2,goal:5000,spend:true,multiplier:3},
 Skyway:{from:'Jetstream',cat:3,goal:3,flyer:true,multiplier:3},
 Circuit:{from:'Pixel',cat:4,goal:3000,spend:true,cashback:500},
 Regent:{from:'Harbor',cat:2,goal:5000,spend:true,vipRate:2}
});
Object.assign(merchants,branches);
additions.push([26,'Pantry pack','Warehouse',550,4],[27,'Coffee case','Warehouse',800,4],
 [28,'Royal penthouse','Royale',2900,2],[29,'Regency suite','Royale',2100,3]);
additions.push([32,'City hopper','Skyway',850,2],[33,'Coastal flight','Skyway',1650,2],
 [34,'Studio mic','Circuit',1200,3],[35,'Mini PC','Circuit',1700,3],
 [36,'Garden suite','Regent',1900,3],[37,'Sky loft','Regent',2400,3]);
const allItems=[...catalog,...bargains,...additions];
const heldFamily=(s,f)=>s.wallet.filter(c=>cards[c].family===f);
const familyComplete=(s,f)=>heldFamily(s,f).length>=2;
const familyCount=s=>new Set(s.wallet.map(c=>cards[c].family)).size;
const win=trip=>({hint:'Win '+(trip==='cruise'?'the ':'')+trips[trip].name+'.',trip,earned:(s,best)=>best[trip]>=trips[trip].goal||
 (s.phase==='done'&&(s.trip||'cruise')===trip&&s.points>=trips[trip].goal)});
const milestones={
 Pivot:win('cruise'),Patron:win('resort'),Relay:win('tour'),
 Reserve:{earned:s=>s.wallet.length>=5},
 Dividend:{earned:s=>heldFamily(s,'Cycle').length>=2},
 Mosaic:{hint:'Hold one card from each family at once.',earned:s=>familyCount(s)===families.length}
};
const specialRates={};
function unlockCard(name,family,count,tag,rate,condition,active){
 if(count)milestones[name]={hint:'Hold '+count+' '+family+' cards at once.',earned:s=>heldFamily(s,family).length>=count};
 cards[name]=def(family,tag,rate+' PT/CR '+condition,'2 PT/CR otherwise.');
 specialRates[name]=(s,d,l,featured)=>active(s,d,l,featured)?rate:2;
}
unlockCard('Pocket','Foundation',0,'4× small buys',4,'on purchases up to 500 CR',(_,d)=>d.price<=500);
unlockCard('Daybreak','Foundation',3,'4× opening buy',4,'on the week’s first purchase',s=>!s.u.previous);
unlockCard('Mosaic','Foundation',0,'4× mixed wallet',4,'with 4+ card families',s=>familyCount(s)>=4);
unlockCard('Keystone','Foundation',5,'5× three allies',5,'with 3+ Foundation cards',s=>heldFamily(s,'Foundation').length>=3);
unlockCard('Echo','Cycle',0,'4× repeat item',4,'when repeating the previous item this week',(s,d)=>s.u.previous?.id===d.id);
unlockCard('Flux','Cycle',3,'4× after exchange',4,'after exchanging points this week',s=>s.u.converted);
unlockCard('Relay','Cycle',0,'4× switch cards',4,'right after another card in the same category this week',(s,d)=>s.u.previous?.cat===d.cat&&s.u.previous.card!=='Relay');
unlockCard('Orbit','Cycle',5,'6× return trip',6,'on a category’s return after one purchase elsewhere this week',(s,d)=>s.u.penultimate===d.cat&&s.u.previous?.cat!==d.cat);
unlockCard('Scout','Affinity',0,'4× first visit',4,'at loyalty vendors with no progress this month',(_,d,l)=>!merchants[d.shop].plain&&!l.count&&!l.spent);
unlockCard('Regular','Affinity',3,'4× repeat visits',4,'at vendors with partial loyalty progress',(s,d,l)=>l.count>0&&l.count<loyaltyRule(d.shop,s).goal);
unlockCard('Patron','Affinity',0,'5× after loyalty',5,'at vendors whose loyalty reward you used this month',(_,d,l)=>l.spent);
unlockCard('Jubilee','Affinity',5,'6× loyalty payout',6,'on the purchase that earns a loyalty reward',earnsLoyalty);
unlockCard('Eclipse','Solstice',0,'3× off promo',3,'outside this week’s promoted category',(_s,_d,_l,featured)=>!featured);
unlockCard('Afterglow','Solstice',3,'5× after cap',5,'in the promoted category after its weekly cap runs out',(s,d,l,featured)=>featured&&s.u.cap>=PROMO_CAP);
cards.Pivot=def('Solstice','Redirect this week','2 PT/CR','Change the weekly category once for free before shopping. Empty cart required. Keep the rate and reservation.');
unlockCard('Equinox','Solstice',5,'6× promo switch',6,'in the promoted category right after another category this week',(s,d,l,featured)=>featured&&!!s.u.previous&&s.u.previous.cat!==d.cat);
unlockCard('Crest','Pinnacle',0,'4× last in stock',4,'on the last unit of an item',(_,d)=>d.stock===1);
unlockCard('Vista','Pinnacle',0,'4× midrange',4,'on purchases of 1,500–2,499 CR',(_,d)=>d.price>=1500&&d.price<2500);
unlockCard('Vault','Pinnacle',0,'4× full wallet',4,'on purchases of 1,000+ CR with a full wallet',(s,d)=>walletFull(s)&&d.price>=1000);
unlockCard('Zenith','Pinnacle',0,'7× big finale',7,'on 2,500+ CR purchases leaving under 500 CR',(s,d)=>d.price>=2500&&s.credits-(d.charge??d.price)<500);
Object.assign(cards,{
 Overdraft:def('Cycle','2,000 CR credit line','2 PT/CR','Shop down to −2,000 CR. Debt carries over to payday.'),
 Concierge:def('Solstice','Hold an item','2 PT/CR','Between weeks, hold 1 unsold item at its current price.'),
 Ambassador:def('Affinity','Shared stamps','2 PT/CR','Buying at a stamp vendor adds 1 stamp at all other stamp vendors in its category.'),
 Compound:def('Foundation','10% interest','2 PT/CR','Each payday, earn 10% on unspent CR, rounded down (max 500 CR).')
});
Object.assign(milestones,{
 Overdraft:{hint:'Exchange points twice in one destination.',earned:s=>s.log.filter(r=>r.kind==='Points exchange').length>=2},
 Concierge:win('rail'),Compound:win('island'),
 Ambassador:{hint:'Redeem loyalty at three vendors in one destination.',earned:s=>Object.values(s.loyal).filter(l=>l.spent).length>=3}
});
// Weekly offers belong to specific unlocks. Keep the original amount for each.
cards.Crown.weeklyPT=3000;
for(const c of ['Keystone','Orbit','Jubilee','Equinox'])cards[c].weeklyPT=1250;
function weeklyOffer(s,c){
 return cards[c]?.weeklyPT?s.exclusive?.[c]:undefined;
}
// One booked destination opens the entire Pinnacle family on the next run.
const pinnacle=Object.keys(cards).filter(c=>cards[c].family==='Pinnacle');
const firstBooking={trip:'any',earned:(s,best)=>itinerary.some(k=>best[k]>=trips[k].goal)||booked(s)};
for(const name of pinnacle)milestones[name]=firstBooking;
for(const [name,{from}] of Object.entries(branches)){
 milestones[name]={hint:'Redeem the loyalty bonus at '+({Noodle:'Noodle Club',Byte:'Byte Shop'}[from]||from)+'.',earned:s=>!!s.loyal[from]?.spent};
}
const rewardIds=Object.keys(milestones);
const allNames=Object.keys(cards);
const names=allNames.filter(c=>!milestones[c]);
const familyMembers=Object.fromEntries(families.map(f=>[f,names.filter(c=>cards[c].family===f)]));
// Old runs and the fixed tutorial keep the old ordered pool, even on replay.
const classicPool=['@classic'];
function runCards(ids=[]){
 if(!Array.isArray(ids)||!ids.length)return names;
 const base=ids.includes(classicPool[0])?classicNames:names;
 return allNames.filter(c=>base.includes(c)||ids.includes(c));
}
const runShops=s=>baseShops.filter(m=>!merchants[m].plain||(s.poolVersion??currentPoolVersion)>=4)
 .concat(Object.keys(branches).filter(m=>s.unlocks?.includes(m)));
const loyaltyShops=s=>runShops(s).filter(m=>!merchants[m].plain);
const earnedRewards=(s,best={})=>rewardIds.filter(id=>milestones[id].earned(s,best));
// A held item takes one of the twelve slots. Preserve the old variable
// shelf and its ten-item cap for existing campaigns and replays.
const coreVendors=4;
function shelfSize(s,week,held){
 const reserved=held?1:0;
 if(s.poolVersion>=11)return 12-reserved;
 return Math.min(pick(rng(monthSeed(s),'shelf-size',week),[8,9,10]),10-reserved);
}
function guestRoute(s,route,fixed){
 // Guests return two weeks later. Allow a Concierge hold on either visit.
 const capacity=w=>Math.min(shelfSize(s,w,true),shelfSize(s,w+2,true))-bargains.length-coreVendors-fixed;
 const start=s.week%2?0:capacity(1);
 return route.slice(start,start+capacity(s.week%2?1:2));
}
function visitingDeals(s){
 // A flyer needs three different shopping weeks. Give it a dedicated
 // stall. Rotate the others at least twice, preserving the old seed order.
 const open=Object.keys(branches).filter(m=>s.unlocks?.includes(m));
 const fixed=open.filter(m=>merchants[m].flyer);
 const route=shuffle(rng(monthSeed(s),'stalls'),open.filter(m=>!merchants[m].flyer));
 const n=Math.min(Math.max(3,Math.ceil(route.length/2)),route.length);
 const stalls=s.poolVersion>=7?guestRoute(s,route,fixed.length):Array.from({length:n},(_,i)=>route[((s.week-1)*n+i)%route.length]);
 return stalls.concat(fixed).map(shop=>{
  const r=rng(monthSeed(s),'guest',shop,s.week);
  const [id,title,,base,max]=pick(r,additions.filter(item=>item[2]===shop));
  return {id,img:id,title,shop,price:base+pick(r,[-100,0,0,100]),stock:max,cat:merchants[shop].cat};
 });
}
// Choose the assortment before display sorting. Neither the promotion nor
// wallet bonuses change the draw. Alternate the two pairs of core vendors
// so every regular loyalty program has at least two visits per month.
function weeklyShelf(s,deals,guests,held){
 const seed=monthSeed(s),r=rng(seed,'shelf',s.week);
 const alternate=(tag,a,b)=>shuffle(rng(seed,tag),[a,b])[s.week%2];
 const required=['Byte','Cloudline',alternate('hotel','Evergreen','Mirage'),alternate('food','Orchard','Noodle')];
 const pool=shuffle(r,deals);
 const chosen=required.map(m=>pool.find(d=>d.shop===m));
 const spare=pool.filter(d=>!chosen.includes(d));
 const slots=shelfSize(s,s.week,held)-bargains.length-guests.length;
 return chosen.concat(spare.slice(0,slots-chosen.length));
}
function canPivot(s){
 return !s.practice&&s.phase==='shop'&&has(s,'Pivot')&&!s.u.pivot&&!s.cart.length&&!s.u.previous&&!s.log.some(r=>r.week===s.week&&r.card);
}
function redirectPromo(s,cat){
 const p=s.cal[s.week-1];
 if(!canPivot(s)||!Number.isInteger(cat)||!cats[cat]||cat===p.cat)throw Error('Cannot redirect promotion');
 s.log.push({week:s.week,kind:'Pivot redirect',calendar:'pivot',fromCat:p.cat,toCat:cat,rate:p.rate,cr:0,pts:0});
 p.cat=cat;s.u.pivot=true;
}

// Consumables are pocketed until use. Week perks go straight to the next payday.
const perkDefs={
 bogo:{title:'BOGO',fee:1200,short:'Buy one, get one · 0 CR',desc:'Buy two identical items. Choose a card for the free copy. It can add stamps but earns no points or spend.'},
 scale:{title:'Economies of Scale',fee:1500,short:'Buy all stock · 10% off',desc:'Buy every remaining copy (2+) as one purchase for 90% of the total. One charge, one stamp. Warehouse counts each unit.'},
 another:{title:'Another',fee:1800,short:'Reset a used vendor reward',desc:'Restart one redeemed loyalty program from zero. Any active VIP benefit there ends.'},
 fake:{title:'Counterfeit',fee:4000,weight:2,short:'Pay half · Earn in full',desc:'Pay 50% for one item. Score and build vendor spending at full price.'},
 capitalism:{title:'Capitalism',fee:2500,week:true,short:'Finish under 100 CR · 20% back',desc:'End next week with 0–99 CR. Get 20% of credits spent on items back. Debt does not qualify.'},
 opportunity:{title:'Opportunity',fee:3500,week:true,short:'Promo category only · ×1.5',desc:'Next week, buy only from the promoted category across all checkouts. Collect 50% extra purchase points at week end.'},
 restock:{title:'Restock',fee:1500,short:'Refill one item',desc:'Restore one item to its opening stock this week, even if sold out.'},
 dip:{title:'Double Dip',fee:5000,weight:2,short:'Two cards · One charge',desc:'Earn both cards’ rates and effects on one item. Promotions and vendor rewards apply once.'},
 spree:{title:'Shopping Spree',fee:3000,week:true,short:'+0.25× per new category',desc:'Next week, chain distinct categories across checkouts. ×1 → ×1.25 → ×1.5 → ×1.75 → ×2. A repeat restarts the chain.'}
};
// Run upgrades stack in the wallet. None of them uses a consumable slot.
const loyaltyPlusOffer=amount=>({title:'Loyalty Plus',amount,short:'+'+money(amount)+' PT per reward',
 desc:'Earn '+money(amount)+' PT per vendor reward before multipliers. Includes cashback and VIP activation.'});
const scalingPerks={
 loyaltyPlus:loyaltyPlusOffer(1000),
 minimalist:{title:'Minimalist',amount:1,short:'+1 PT/CR with 1–3 cards',desc:'Earn 1 extra PT/CR per purchase with up to three cards. Sell down to three to resume.'},
 coupon:{title:'Coupon Club',amount:4000,short:'+4,000 PT per saved perk used',desc:'Earn 4,000 flat PT per single-use perk used, including Gold vouchers. Discards and weekly perks do not count.'}
};
// Preserve the original draw order, category picker and scoring on v8 saves and replays.
const scalingPerksV8={
 loyaltyPlus:loyaltyPlusOffer(2000),
 specialist:{title:'Specialist',amount:3,short:'+3 PT/CR in one category',desc:'Choose a category. Earn 3 extra PT/CR on each purchase there.'},
 minimalist:scalingPerks.minimalist,coupon:scalingPerks.coupon
};
const scalingPerksFor=s=>s.poolVersion===8?scalingPerksV8:scalingPerks;
const scalingValue=(s,t,cat)=>(scalingPerksFor(s)[t]?.amount||0)*(t==='specialist'?s.scaling?.specialist?.[cat]||0:s.scaling?.[t]||0);
const pocketCount=s=>(s.voucher||0)+(s.pocket?.length||0);
const pocketFull=(s,t)=>s.poolVersion>=5&&(t==='voucher'||(perkDefs[t]&&!perkDefs[t].week))&&pocketCount(s)>=2;
function spendPerk(s,t){
 if(t==='voucher'&&s.voucher){s.voucher--;return}
 const i=s.pocket?.indexOf(t)??-1;
 if(i<0)throw Error('Missing perk');
 s.pocket.splice(i,1);
}
function usePerk(s,t,target){
 if(s.practice||s.cart.length||!['shop','upgrade'].includes(s.phase))throw Error('Empty your cart first');
 if(target===undefined){spendPerk(s,t);return}
 if(s.phase!=='shop')throw Error('Not shopping');
 const d=findDeal(s,target);
 if(t==='restock'&&d&&d.stock<d.initial){
  spendPerk(s,t);d.stock=d.initial;
 }else if(t==='another'&&s.loyal[target]?.spent){
  spendPerk(s,t);delete s.loyal[target];
 }else throw Error('Unavailable target');
 const pts=scalingValue(s,'coupon');
 s.points+=pts;
 s.log.push({week:s.week,kind:perkDefs[t].title+' · '+(d?.title||target)+(pts?' · Coupon Club':''),cr:0,pts});
}
function perkPool(s,choices){
 const pool=choices.concat(Object.entries(perkDefs).map(([t,o])=>({t,...o,unit:'points'})));
 if(s.poolVersion>=8)for(const [t,o] of Object.entries(scalingPerksFor(s)))pool.push({t,...o,unit:'credits',fee:650});
 if(s.poolVersion>=10){
  const own={minimalist:!!s.scaling?.minimalist,rank:Object.values(s.rank).some(n=>n>0)};
  for(const o of pool)if(pairMate[o.t]&&!own[o.t]){
   o.rarity=own[pairMate[o.t]]?'legendary':'common';
  }
 }
 return pool;
}
// Both upgrades can appear on the same shelf. Drawing the first changes
// the odds of the second, even before either one has been purchased.
const pairMate={rank:'minimalist',minimalist:'rank'};
// Regular weight 6, rare weight 2, Legendary weight 1/4.
// Once the pair is complete, further levels use their regular weights.
function perkWeight(o){return o.rarity==='legendary'?1/4:o.weight||6}
function perkDraw(r,pool,count){
 const draw=[];
 while(draw.length<count){
  let ticket=r()*pool.reduce((sum,o)=>sum+perkWeight(o),0);
  const i=pool.findIndex(o=>(ticket-=perkWeight(o))<0);
  const u=pool.splice(i,1)[0];draw.push(u);
  if(u.rarity==='common'&&pairMate[u.t]){
   const mate=pool.find(o=>o.t===pairMate[u.t]);
   if(mate)mate.rarity='legendary';
  }
 }
 return draw;
}
// Freeze the odds shown on the shelf as well as the offers themselves.
function rememberPerks(shop,list){
 shop.perks=list.map(o=>o.t);
 const tiers=list.filter(o=>o.rarity);
 if(tiers.length)shop.tiers=Object.fromEntries(tiers.map(o=>[o.t,o.rarity]));
 else delete shop.tiers;
}
const perkRerollFee=s=>250*(1+(s.upgradeShop?.rerolls||0));
const canRerollPerks=s=>s.poolVersion>=8&&!s.practice&&s.phase==='upgrade'&&s.week<WEEKS&&
 !s.cart.length&&s.credits>=perkRerollFee(s)&&shopPerks(s).some(o=>!s.upgradeShop?.bought.includes(o.t));
function rerollPerks(s){
 if(!canRerollPerks(s))throw Error('Cannot reroll perks');
 const current=shopPerks(s),shop=openUpgradeShop(s);
 const kept=t=>shop.bought.includes(t);
 const options=allPerks(s).filter(o=>!current.some(u=>u.t===o.t));
 const roll=(shop.rerolls||0)+1;
 const drawn=perkDraw(rng(monthSeed(s),'perk-reroll',s.week,roll),options,current.filter(o=>!kept(o.t)).length);
 pay(s,perkRerollFee(s),'credits','Reroll perks');
 shop.rerolls=roll;
 rememberPerks(shop,current.map(o=>kept(o.t)?o:drawn.shift()));
}
const activePerk=(s,t)=>!!s.u.active?.includes(t);
function weekReward(s){
 const pts=activePerk(s,'opportunity')&&!s.u.missed?Math.round((s.u.earned||0)*.5):0;
 const cr=activePerk(s,'capitalism')&&s.credits>=0&&s.credits<100?Math.floor((s.u.spent||0)/5):0;
 return {pts,cr};
}
// A quote separates the real charge from spend used for card and vendor effects.
function chargeFor(d,line){
 const qty=line.scale?d.stock:1;
 const price=line.free?0:line.scale?Math.round(d.price*qty*.9):d.price;
 return {qty,price,charge:line.fake?Math.ceil(price/2):price};
}

function upgradeTargets(s,t){
 if(t==='specialist'&&s.poolVersion===8)return cats;
 if(t==='mod')return s.wallet.filter(c=>!s.bonus[c]);
 if(t==='rank')return s.wallet.filter(c=>familyComplete(s,cards[c].family));
 if(t==='card'&&walletFull(s))return s.wallet;
 return null;
}
const interest=s=>has(s,'Compound')?Math.min(500,Math.floor(Math.max(0,s.credits)/10)):0;
const income=s=>PAY+s.raise+(has(s,'Reserve')?1000:0)+interest(s);
const spendingPower=s=>s.credits+(has(s,'Overdraft')?2000:0);
// Version 2 runs store stamp counts at these shops. Finish and replay them
// under their original rules, including partner draws and shared stamps.
const currentPoolVersion=11;
const oldPasses=Object.fromEntries(['Cloudline','Jetstream','Pixel'].map(m=>[m,{cat:merchants[m].cat,goal:2}]));
const loyaltyRule=(m,x)=>(x?.poolVersion<3&&oldPasses[m])||merchants[m];
function stampVendor(m,x){
 const a=loyaltyRule(m,x);
 return !a.plain&&!a.spend&&!a.bulk&&!a.flyer;
}
const loyaltyFactor=m=>merchants[m].multiplier||2;
// Decide before any counters change. Rates, checkout and the payment picker
// must agree even when the qualifying item itself earns the reward.
function earnsLoyalty(s,d,l){
 const a=loyaltyRule(d.shop,s);
 if(l.spent||a.plain)return false;
 if(a.bulk)return (l.units?.[d.img]||0)+(d.qty||1)>=a.goal;
 if(a.flyer)return !l.weeks?.includes(s.week)&&l.count+1>=a.goal;
 if(a.cashback||a.vipRate)return l.count+d.price>=a.goal;
 return l.count>=a.goal;
}
function holdDeal(s,id){
 checkUpgradePhase(s);
 const d=s.deals.find(d=>d.id===id&&d.stock>0);
 if(!has(s,'Concierge')||(id!==null&&!d))throw Error('Cannot hold deal');
 // Only an ID is held. Rechecking the wallet at payday prevents a sale exploit.
 s.heldDeal=id;
}
const value=s=>(has(s,'Exchange')?2500:1500)*(has(s,'Dividend')?1.4:1);
// Only week 3 needs an early reveal.
const visible=(s,i)=>i<2||i===WEEKS-1||i<s.week||(i===2&&(!!s.cal[i]?.locked||!!s.revealedPromos?.includes(i)));
// Filter after shuffling so unaffected seeds retain both partners.
// Keep practice and pre-partner saves on the original pair.
const classicPartners=['Evergreen','Orchard'];
const partnerPool=baseShops.filter(m=>stampVendor(m,{poolVersion:2}));
const drawPartners=(seed,poolVersion=currentPoolVersion)=>shuffle(rng(seed,'signature'),partnerPool)
 .filter(m=>stampVendor(m,{poolVersion})).slice(0,2);
const partnersFor=s=>s.signaturePartners||classicPartners;
const partner=(s,m)=>partnersFor(s).includes(m);
// The picker and its preview share the same ratio. One base share per
// category, plus three per purchase. No growing ticket array in Endless.
function promotionOdds(s,boost=-1){
 const shares=cats.map((_,i)=>1+3*(s.weights[i]+Number(i===boost)));
 return {shares,total:shares.reduce((sum,n)=>sum+n,0)};
}
function forecast(s,i){
 const r=rng(monthSeed(s),'calendar',i,s.roll);
 const {shares,total}=promotionOdds(s);
 let ticket=Math.floor(r()*total);
 const cat=shares.findIndex(n=>(ticket-=n)<0);
 return {cat,rate:pick(r,[2,3,3,4]),locked:false};
}
// A separate shuffle keeps the market identical for a given seed in both modes.
function starterOffers(seed,unlocks=[]){
 return shuffle(rng(seed,'draft'),runCards(unlocks)).slice(0,3);
}
function validStarters(seed,wallet,mode,unlocks=[]){
 if(mode==='draft')return wallet.length===1&&starterOffers(seed,unlocks).includes(wallet[0]);
 return mode==='custom'&&wallet.length===3&&new Set(wallet).size===3&&wallet.every(c=>runCards(unlocks).includes(c));
}
function newRun(seed,wallet=['Trio','Signature','Exchange'],trip='cruise',mode='custom',unlocks=[],campaign=false,poolVersion=unlocks.includes('@classic')?2:currentPoolVersion){
 if(wallet.some(c=>!runCards(unlocks).includes(c)))throw Error('Locked card');
 if(mode==='draft'&&!validStarters(seed,wallet,mode,unlocks))throw Error('Invalid draft');
 if(campaign&&trip!=='cruise')throw Error('Start the passport at the cruise');
 let s={v:1,poolVersion,unlocks:[...unlocks],seed,trip,mode,signaturePartners:drawPartners(seed,poolVersion),revealWeek:0,week:1,credits:0,points:0,starters:[...wallet],wallet:[...wallet],raise:0,roll:0,weights:cats.map(()=>0),bonus:{},rank:{},loyal:{},voucher:0,cart:[],log:[],phase:'shop',navigatorUsed:false};
 if(campaign){s.campaign=true;s.completed=[]}
 s.cal=cats.slice(0,4).map((_,i)=>forecast(s,i));
 return startWeek(s);
}
const booked=s=>s.phase==='done'&&s.points>=tripOf(s).goal;
// Passport completion is final. Endless play is a separate opt-in from the recap.
const nextStop=s=>s.campaign&&!s.vacation&&booked(s)?itinerary[itinerary.indexOf(s.trip)+1]:undefined;
const canExtend=s=>s.campaign&&!s.retired&&booked(s)&&(s.trip==='island'||s.vacation>=6);
function continueVacation(s){
 if(!canExtend(s))throw Error('Finish the Passport or book this vacation first');
 return travel(s,'vacation',(s.vacation||5)+1);
}
function continuePassport(s){
 const trip=nextStop(s);
 if(!trip)throw Error('No next destination');
 return travel(s,trip);
}
function travel(s,trip,vacation){
 const {seed,mode,starters,signaturePartners,unlocks,wallet,credits,bonus,rank,voucher}=s;
 const next={v:1,poolVersion:s.poolVersion,campaign:true,trip,seed,mode,starters:[...starters],signaturePartners:[...signaturePartners],
  unlocks:[...unlocks],wallet:[...wallet],credits,bonus:{...bonus},rank:{...rank},voucher,...(s.pocket?{pocket:[...s.pocket]}:{}),
  ...(s.scaling?{scaling:copy(s.scaling)}:{}),...(s.expanded?{expanded:true}:{}),...(vacation?{vacation}:{}),
  completed:[...s.completed,{trip:s.trip,...(s.vacation?{vacation:s.vacation}:{}),points:s.points,credits,log:s.log}],
  week:1,points:0,raise:0,roll:0,weights:[...s.weights],influenceCarried:true,loyal:{},cart:[],log:[],
  revealWeek:0,navigatorUsed:false};
 next.cal=Array.from({length:WEEKS},(_,i)=>forecast(next,i));
 next.log.push({kind:'Carried balance',week:1,cr:credits,pts:0});
 return startWeek(next);
}
function startWeek(s){
 const held=has(s,'Concierge')?s.deals?.find(d=>d.id===s.heldDeal&&d.stock):null;
 delete s.heldDeal;
 if(s.loyal.Warehouse&&!s.loyal.Warehouse.spent)delete s.loyal.Warehouse;
 const r=rng(monthSeed(s),'inventory',s.week),featured=s.cal[s.week-1].cat;
 const ids=[0,1,...shuffle(r,[2,3,12,13]).slice(0,2),4,5,6,7,14,...shuffle(r,[8,9,10,11]).slice(0,2)];
 let deals=ids.map(id=>{
  const [img,title,shop,base,max]=catalog.find(a=>a[0]===id);
  const price=base+pick(r,[-100,0,0,100]),stock=max===1?1:max-Math.floor(r()*2);
  return {id,img,title,shop,price,stock,cat:merchants[shop].cat};
 });
 // Some weeks have only short stays and local fares. Premium inventory is
 // independent of calendar rerolls so a promotion can't guarantee a jackpot.
 const fares=rng(monthSeed(s),'fares',s.week),supply=fares();
 const luxury=shuffle(fares,deals.filter(d=>d.price>=2500));
 for(const d of luxury.slice(supply<.30?0:supply<.75?1:luxury.length)){
  const [title,cost]=compact[d.id];d.title=title;d.price=cost+pick(fares,[-100,0,100]);
 }
 const guests=visitingDeals(s);
 const shelf=s.poolVersion>=7?weeklyShelf(s,deals,guests,held):deals;
 // Keep the two off-category display candidates and the old seed sequence.
 // Skip the retired price draws so saved seeds retain card offers and deal order.
 const alternatives=shuffle(r,deals.filter(d=>d.cat!==featured)).filter(d=>shelf.includes(d)).slice(0,2);
 r();r();
 const pool=shuffle(r,deals).filter(d=>shelf.includes(d));
 let main=pool.find(d=>d.cat===featured&&d.price>=500)||pool.find(d=>d.cat===featured);
 let second=pool.find(d=>alternatives.includes(d)),third=pool.find(d=>d.cat!==featured&&d.cat!==second.cat&&d.price<2000);
 s.deals=[...new Set([main,second,third,...pool].filter(Boolean)),...guests];
 if(s.poolVersion>=4)for(const [id,title,shop,base,supply] of bargains){
  // Preserve single-unit stalls for earlier saves and replays.
  const stock=s.poolVersion>=6?supply:1;
  const price=base+pick(rng(monthSeed(s),'budget',shop,s.week),[-100,0,0,100]);
  s.deals.push({id,img:id,title,shop,price,stock,cat:merchants[shop].cat});
 }
 if(held)s.deals.unshift({...held,id:100+held.img,stock:1,carried:true});
 // Trio is a monthly offer. Keep its stamps when weekly promotions reset.
 s.u={cap:0,season:0,used:[],marks:s.u?.marks||{},offers:[],summit:false,crown:false,partner:false,companion:false,converted:false,diverse:s.u?.diverse||false,rerolls:0,influenced:false};
 // Shuffle the same pool so eligible cards keep their original seeded categories.
 if(s.poolVersion>=5){
  for(const d of s.deals)d.initial=d.stock;
  if(s.nextPerks?.length)s.u.active=s.nextPerks;
  delete s.nextPerks;
 }
 s.exclusive={};
 shuffle(r,runCards(s.unlocks)).forEach((c,k)=>{
  const pts=cards[c].weeklyPT;
  if(pts)s.exclusive[c]={cat:(k+featured+1)%5,pts};
 });
 const bonusInterest=interest(s),payday=income(s);
 s.credits+=payday;s.phase='shop';s.cart=[];s.log.push({week:s.week,kind:'Payday',cr:payday,pts:0,...(bonusInterest?{interest:bonusInterest}:{})});
 return s;
}
const findDeal=(s,id)=>s.deals.find(d=>d.id===id);
function loyalty(s,m){return s.loyal[m]||{count:0,spent:false}}
function transact(s,line){
 const item=findDeal(s,line.id),c=line.card,u=s.u,cal=s.cal[s.week-1];
 if(!item||!has(s,c)||item.stock<1||s.phase!=='shop'||(line.v&&s.voucher<1))throw Error('Unavailable purchase');
 const {qty,price:p,charge}=chargeFor(item,line);
 const applied=['scale','fake','dip'].filter(t=>line[t]);
 if(line.free)applied.push('bogo');
 if(charge>spendingPower(s))throw Error('Unavailable purchase');
 if(applied.some(t=>!s.pocket?.includes(t))||
    (line.free&&(u.bogoReady!==item.id||line.pair||line.v||applied.length>1))||
    (line.pair&&(line.scale||line.fake||item.stock<2||!s.pocket?.includes('bogo')))||
    (line.scale&&(qty<2||qty!==line.scale||line.fake))||
    (line.dip&&(!has(s,line.dip)||line.dip===c)))throw Error('Invalid perk combination');
 for(const t of applied)spendPerk(s,t);
 delete u.bogoReady;
 if(line.pair)u.bogoReady=item.id;
 const d=applied.length?{...item,price:p,charge,qty,stock:qty>1?1:item.stock}:item;
 const {cat,shop}=d,m=loyaltyRule(shop,s),l=loyalty(s,shop),featured=cat===cal.cat;
 const paying=line.dip?[c,line.dip]:[c];
 let details=[],sum=0;
 const add=(text,n)=>{sum+=n;details.push([text,n])},mult=(text,k)=>{sum=Math.round(sum*k);details.push([text,'×'+k])};
 if(line.free)add('BOGO · Free item',0);
 else for(const c of paying){
  const f=cards[c].family;
  let rate=specialRates[c]?.(s,d,l,featured)??2,part=p;
  if(c==='Trio'&&cat<=1)rate=3;
  if(c==='Signature'&&partner(s,shop))rate=4;
  if(c==='Seasonal'&&featured&&u.season<SEASON_CAP){rate=5;part=Math.min(SEASON_CAP-u.season,p);u.season+=part}
  if(c==='Summit'&&p>=2500&&!u.summit){rate=6;part=Math.min(4000,p);u.summit=true}
  add(c+' · '+rate+'× on '+money(part),rate*part);
  if(part<p)add('Remaining credits · 2×',2*(p-part));
  if(s.rank[f]&&familyComplete(s,f))add(f+' status · +'+s.rank[f]+'/cr',s.rank[f]*p);
  if(s.bonus[c])add(c+' mod · +'+s.bonus[c]+'/cr',s.bonus[c]*p);
  if(c===line.card&&m.vipRate&&l.spent)add(shop+' VIP · +'+m.vipRate+'/cr',m.vipRate*p);
  if(c===line.card&&featured&&u.cap<PROMO_CAP){let amt=Math.min(p,PROMO_CAP-u.cap);add(cats[cat]+' week · +'+cal.rate+' on '+money(amt),cal.rate*amt);u.cap+=amt}
  const offer=weeklyOffer(s,c);
  if(offer?.cat===cat&&!u.offers.includes(c)){u.offers.push(c);add(c+' exclusive',offer.pts)}
  if(c==='Trio'&&!u.diverse){
   u.marks[cat]=true;
   if(Object.keys(u.marks).length>=3){u.diverse=true;add('Trio · three categories',6000)}
  }
 }
 // Purchase bonuses apply once, including on Double Dip. BOGO's free line stays at zero.
 if(p&&s.scaling){
  const spec=scalingValue(s,'specialist',cats[cat]),mini=scalingValue(s,'minimalist');
  if(spec)add(cats[cat]+' specialist · +'+spec+'/cr',spec*p);
  if(mini&&s.wallet.length<=3)add('Minimalist · +'+mini+'/cr',mini*p);
 }
 u.penultimate=u.previous?.cat??null;u.previous={card:c,cat,id:d.id};
 let note='',usedExtra=false,cashback=0,vip=false;
 // A zero-credit copy can fill a punch card without wasting a ready multiplier.
 if(!m.plain&&!l.spent&&!(line.free&&(m.spend||earnsLoyalty(s,d,l)))){
  const earned=earnsLoyalty(s,d,l);
  if(m.bulk){
   l.units??={};
   l.units[d.img]=(l.units[d.img]||0)+qty;
   l.count=Math.max(l.count,l.units[d.img]);
   note=shop+' · '+l.units[d.img]+' / 3 identical this week';
  }else if(m.flyer){
   const repeat=l.weeks?.includes(s.week);
   if(!repeat)l.weeks=[...(l.weeks||[]),s.week];
   l.count=l.weeks.length;
   note=shop+' · '+l.count+' / '+m.goal+' weeks'+(repeat?' · Already visited':'');
  }else if(!earned||m.cashback||m.vipRate){
   const extra=paying.includes('Signature')&&partner(s,shop)&&!u.partner;
   l.count=Math.min(m.goal,l.count+(m.spend?p:extra?2:1));if(extra){u.partner=true;usedExtra=true}
   note=l.count>=m.goal?shop+' · next purchase earns '+loyaltyFactor(shop)+'×':shop+' · '+money(l.count)+' / '+money(m.goal)+(m.spend?' cr':' stamps');
  }
  if(earned){
   l.spent=true;
   const boost=scalingValue(s,'loyaltyPlus');
   if(boost)add('Loyalty Plus',boost);
   if(m.cashback){
    cashback=m.cashback;note=shop+' cashback · +'+money(cashback)+' CR';
   }else if(m.vipRate){
    vip=true;note='VIP active · +'+m.vipRate+' PT/CR on future '+shop+' stays this month';
   }else{
    const plus=paying.includes('Companion')&&!u.companion;
    mult(shop+' loyalty'+(plus?' + Companion':''),loyaltyFactor(shop)+(plus ? 0.5 : 0));if(plus)u.companion=true;
    note=shop+' bonus redeemed';
   }
  }
  s.loyal[shop]=l;
 }
 const shared=[];
 if(has(s,'Ambassador')&&stampVendor(shop,s)){
  for(const other of runShops(s)){
   if(other===shop||!stampVendor(other,s)||merchants[other].cat!==cat)continue;
   const pass=loyalty(s,other);
   if(pass.spent||pass.count>=loyaltyRule(other,s).goal)continue;
   s.loyal[other]={count:pass.count+1,spent:false};shared.push(other);
  }
 }
 if(paying.includes('Crown')&&p>=3000&&u.used.length>=2&&!u.crown){mult('Crown sequence',1.5);u.crown=true}
 if(line.v){mult('Gold voucher',1.5);s.voucher--}
 if(p>=500)for(const card of paying)if(!u.used.includes(card))u.used.push(card);
 if(activePerk(s,'spree')){
  if(!u.chain||u.chain.includes(cat))u.chain=[];
  u.chain.push(cat);
  if(u.chain.length>1&&p)mult('Shopping Spree',1+(u.chain.length-1)*.25);
 }
 if(activePerk(s,'opportunity')){
  if(!featured)u.missed=true;
  u.earned=(u.earned||0)+sum;
 }
 if(activePerk(s,'capitalism'))u.spent=(u.spent||0)+charge;
 // Post-multiplier, including a BOGO use on the original paid line.
 const uses=applied.length+Number(!!line.v)+Number(!!line.pair);
 if(p&&uses&&s.scaling?.coupon)add('Coupon Club',uses*scalingValue(s,'coupon'));
 item.stock-=qty;s.points+=sum;s.credits+=cashback-charge;
 return {week:s.week,kind:d.title,shop,card:c,id:d.id,cr:charge?-charge:0,pts:sum,details,note,...(shared.length?{shared}:{}),
  ...(applied.length?{applied}:{}),...(line.dip?{second:line.dip}:{}),...(line.fake?{face:p}:{}),...(qty>1?{qty}:{}),
  ...(cashback?{cashback}:{}),...(vip?{vip}:{}),
  stamps:{count:l.count,spent:l.spent,extra:usedExtra,...(l.weeks?{weeks:l.weeks}:{})}};
}
function preview(s,lines=s.cart){
 // Paid histories are immutable. Avoid serializing four old ledgers on every hover.
 const next=s.campaign?{...copy({...s,completed:undefined}),completed:s.completed}:copy(s);next.cart=[];
 const rows=lines.map(line=>transact(next,line));
 return {rows,next,total:next.points-s.points,cost:s.credits-next.credits,cashback:rows.reduce((n,r)=>n+(r.cashback||0),0)};
}
function pay(s,amount,unit,kind){
 if(s[unit]<amount||amount<0)throw Error('Insufficient funds');
 s[unit]-=amount;s.log.push({kind,week:s.week,pts:unit==='points'?-amount:0,cr:unit==='credits'?-amount:0});
}
function checkout(s){
 if(!s.cart.length)throw Error('Empty cart');
 if(s.cart.some((a,i)=>a.pair&&!s.cart[i+1]?.free))throw Error('Missing BOGO copy');
 const x=preview(s);
 for(const row of x.rows){
  x.next.log.push(row);
  if(row.cashback)x.next.log.push({week:s.week,kind:row.shop+' cashback',cr:row.cashback,pts:0});
 }
 return x;
}
const canExchange=s=>s.phase==='shop'&&!s.u.converted&&s.points>=10000;
function convertPoints(s){
 if(!canExchange(s))throw Error('Exchange unavailable');
 let amt=Math.round(value(s));s.points-=10000;s.credits+=amt;s.u.converted=true;
 s.log.push({kind:'Points exchange',cr:amt,pts:-10000,week:s.week});
}
const calendarBase={lock:1000,bias:1500,roll:2000};
const calendarUnit=type=>type==='reveal'?'credits':'points';
function calendarFee(s,type){
 if(type==='reveal')return has(s,'Navigator')?0:500*(s.vacation?itinerary.length:itinerary.indexOf(s.trip)+1);
 if(type==='lock'&&has(s,'Navigator')&&!s.navigatorUsed)return 0;
 return calendarBase[type];
}
// A reservation stays on the calendar after its week closes.
const reservedWeek=s=>s.cal.findIndex(p=>p.locked);
// A paid reveal must leave every unpaid line playable in checkout order.
function revealFitsCart(s){
 const fee=calendarFee(s,'reveal');
 if(!fee||!s.cart.length)return true;
 try{preview({...s,credits:s.credits-fee});return true}
 catch(e){if(e.message==='Unavailable purchase')return false;throw e}
}
function calendarAllowed(s,type,i){
 if(s.practice||s.week>=WEEKS)return false;
 const future=Number.isInteger(i)&&i>=s.week&&i<WEEKS;
 if(s.phase!=='shop'&&s.phase!=='upgrade')return false;
 if(type==='reveal')return i===2&&future&&!visible(s,i)&&revealFitsCart(s);
 if(type==='lock')return future&&visible(s,i)&&reservedWeek(s)<0;
 if(s.phase!=='upgrade')return false;
 const canRedraw=s.cal.slice(s.week).some(p=>!p.locked);
 if(type==='roll')return canRedraw&&s.u.rerolls<2;
 return type==='bias'&&(canRedraw||!!s.campaign)&&Number.isInteger(i)&&!!cats[i]&&!s.u.influenced;
}
function navigatorEligible(s,i){
 return has(s,'Navigator')&&!s.navigatorUsed&&calendarAllowed(s,'lock',i);
}
function navigatorChoose(s,i,cat){
 if(!navigatorEligible(s,i)||!Number.isInteger(cat)||cat<0||cat>=cats.length||s.cal[i].cat===cat)
  throw Error('Unavailable promotion');
 const target=s.cal[i],fromCat=target.cat;
 target.cat=cat;target.locked=true;s.navigatorUsed=true;
 s.log.push({week:s.week,kind:'Navigator · Set week '+(i+1)+' promotion',calendar:'navigator',
  targetWeek:i+1,fromCat,toCat:cat,rate:target.rate,pts:0,cr:0});
}
function calendarBuy(s,type,i){
 if(!calendarAllowed(s,type,i))throw Error('Calendar action unavailable');
 const fee=calendarFee(s,type);
 const label=type==='reveal'?'Revealed week '+(i+1)+' promotion':type==='lock'?'Reserved week '+(i+1):
  type==='roll'?'Rescheduled promotions':cats[i]+' influence';
 if(fee)pay(s,fee,calendarUnit(type),label);
 else s.log.push({week:s.week,kind:label,pts:0,cr:0});
 const entry=s.log.at(-1);
 entry.calendar=type;
 if(type==='reveal')(s.revealedPromos??=[]).push(i);
 if(type==='lock'){
  s.cal[i].locked=true;
  if(!fee)s.navigatorUsed=true;
 }
 if(type==='bias'){s.weights[i]++;s.u.influenced=true}
 if(type==='roll'||type==='bias'){
  if(type==='roll')s.u.rerolls++;
  s.roll++;
  for(let k=s.week;k<4;k++)if(!s.cal[k].locked&&(type==='roll'||!visible(s,k)))s.cal[k]=forecast(s,k);
 }
}
function canReveal(s){
 return !s.practice&&s.phase==='upgrade'&&s.week<WEEKS&&s.revealWeek!==s.week;
}
function revealCard(s){
 if(!canReveal(s))throw Error('Reveal unavailable');
 s.revealWeek=s.week;
}
// A sale pays one quarter of the cash offer, regardless of how the card was acquired.
const CARD_PRICE=600,POINT_CARD_PRICE=4000,SALE_PRICE=CARD_PRICE/4;
function canSellCard(s,c){
 return !s.practice&&s.phase==='upgrade'&&s.week<WEEKS&&!s.cart.length&&s.wallet.length>1&&has(s,c);
}
function openUpgradeShop(s){
 // Freeze the pool before the first change to the wallet, even when it's a sale.
 return s.upgradeShop??={opening:[...s.wallet],bought:[]};
}
function sellCard(s,c){
 if(!canSellCard(s,c))throw Error('Cannot sell this card');
 openUpgradeShop(s);
 s.wallet.splice(s.wallet.indexOf(c),1);
 if(c==='Concierge')delete s.heldDeal;
 s.credits+=SALE_PRICE;
 s.log.push({week:s.week,kind:'Sold '+c,cr:SALE_PRICE,pts:0});
}
function canAffordUpgrade(s,u){
 const trade=u.c&&walletFull(s)&&u.unit==='credits'?SALE_PRICE:0;
 return !pocketFull(s,u.t)&&s[u.unit]+trade>=u.fee;
}
function expansionOffer(s){
 // Use an independent draw. Revealing a card, selling, or reopening cannot reroll it.
 return !s.expanded&&s.campaign&&s.completed.some(d=>d.trip==='tour')&&
  rng(monthSeed(s),'wallet-expansion',s.week)()<.10;
}
function allPerks(s){
 const choices=[
  {t:'raise',title:'Higher payday',desc:'+1,500 CR × '+(WEEKS-s.week)+' payday'+(s.week===WEEKS-1?'':'s')+' left this trip.',fee:6500,unit:'points'},
  {t:'rank',title:'Family status',desc:'+1 PT/CR on each card in a family of 2+.',fee:650,unit:'credits'},
  {t:'mod',title:'Card boost',desc:'+1 PT/CR this run · Once per card.',fee:3000,unit:'points'}];
 const voucher={t:'voucher',title:'Gold voucher',desc:'×1.5 on one purchase · Apply in cart.',fee:5500,unit:'points'};
 return perkPool(s,[...choices,voucher]);
}
function shopPerks(s,cardRng){
 const pool=allPerks(s);
 // Pre-perk shops continue the card draw's random stream.
 if(s.poolVersion<5)return [...shuffle(cardRng,pool.slice(0,3)).slice(0,2),pool[3]];
 if(s.upgradeShop?.perks)return s.upgradeShop.perks.map(t=>{
  const o=pool.find(u=>u.t===t);
  if(s.upgradeShop.tiers?.[t])o.rarity=s.upgradeShop.tiers[t];
  return o;
 });
 return perkDraw(rng(monthSeed(s),'perks',s.week),pool,3);
}
function upgrades(s){
 // Keep the original pool even after purchases and replacements. A late reveal
 // inserts a card before the perks, so record purchases by identity, never index.
 const r=rng(monthSeed(s),'shop',s.week),opening=s.upgradeShop?.opening||s.wallet;
 let pool=shuffle(r,runCards(s.unlocks).filter(c=>!opening.includes(c))).slice(0,s.revealWeek===s.week?3:2).map((c,i)=>({t:'card',c,title:c,desc:!walletFull(s)?'':'Sell a card for '+SALE_PRICE+' CR.',fee:i?POINT_CARD_PRICE:CARD_PRICE,unit:i?'points':'credits'}));
 const offers=pool.concat(shopPerks(s,r));
 if(expansionOffer(s))offers.push({t:'expand',title:'Wallet Expansion',fee:20000,unit:'points',
  desc:'5 → 6 slots this run, including Endless Vacation.'});
 return offers.map(u=>({...u,sold:s.upgradeShop?.bought.includes(u.c||u.t)??false}));
}
function checkUpgradePhase(s){
 if(s.phase!=='upgrade'||s.week>=WEEKS||s.cart.length)throw Error('Cannot upgrade');
}
function buyUpgrade(s,index,target){
 checkUpgradePhase(s);
 const u=upgrades(s)[index];
 if(!u||u.sold)throw Error('Offer unavailable');
 const {t,c,title,fee,unit}=u;
 const targets=upgradeTargets(s,t);
 if(targets&&!targets.includes(target))throw Error(t==='mod'?'Choose an unboosted card':t==='rank'?'Choose a complete family':t==='specialist'?'Choose a category':'Replace a card');
 const replacement=t==='card'&&walletFull(s);
 // Validate both sides before committing a trade. Log the sale and full price separately.
 if(!canAffordUpgrade(s,u))throw Error('Insufficient funds');
 if(replacement)sellCard(s,target);
 pay(s,fee,unit,title+(target&&t!=='card'?' · '+target:''));
 const shop=openUpgradeShop(s);
 if(s.poolVersion>=10&&pairMate[t]&&!shop.perks)rememberPerks(shop,shopPerks(s));
 shop.bought.push(c||t);
 if(scalingPerksFor(s)[t]){
  const levels=s.scaling??={};
  if(t==='specialist'){
   const byCategory=levels.specialist??={};
   byCategory[target]=(byCategory[target]||0)+1;
  }else levels[t]=(levels[t]||0)+1;
 }
 if(t==='expand')s.expanded=true;
 if(t==='raise')s.raise+=1500;
 if(t==='rank'){let f=cards[target].family;s.rank[f]=(s.rank[f]||0)+1}
 if(t==='mod')s.bonus[target]=1;
 if(t==='voucher')s.voucher++;
 if(perkDefs[t]){
  if(perkDefs[t].week)(s.nextPerks??=[]).push(t);
  else (s.pocket??=[]).push(t);
 }
 if(t==='card')s.wallet.push(c);
}
// Practice and single-purchase callers may still pass an offer on the way out.
function advance(s,index=-1,target){
 checkUpgradePhase(s);
 if(index>=0)buyUpgrade(s,index,target);
 delete s.upgradeShop;
 s.week++;startWeek(s);
}
function end(s){
 if(s.phase!=='shop'||s.cart.length)throw Error('Finish cart first');
 const {pts,cr}=weekReward(s);
 if(pts){s.points+=pts;s.log.push({week:s.week,kind:'Opportunity',pts,cr:0})}
 if(cr){s.credits+=cr;s.log.push({week:s.week,kind:'Capitalism',pts:0,cr})}
 s.phase=s.week===4?'done':'upgrade';
}
