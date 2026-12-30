// Run the packaged game against a disposable save. No browser profile is touched.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');
const code=readFileSync(join(__dirname,'../dist/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const other=[['another-game','keep'],['perk-mart-run-010','keep']];
const data=new Map(other);
const localStorage={
 getItem:key=>data.get(key)??null,
 setItem:(key,value)=>data.set(key,value),
 removeItem:key=>data.delete(key)
};
function boot(){
 let reloads=0;
 const element={querySelector:()=>({focus(){}}),showModal(){this.open=true},close(){this.open=false}};
 const elements={seed:{value:'RESET'},app:{...element},panel:{...element},notice:{}};
 const document={getElementById:id=>elements[id],addEventListener(){},createTreeWalker:()=>({nextNode:()=>false})};
 const window={location:{reload(){reloads++}},scrollTo(){},addEventListener(){}};
 const input=runInNewContext(code+'\ninput',{localStorage,document,window,NodeFilter:{},setTimeout(){},clearTimeout(){}});
 return {...elements,get reloads(){return reloads},input};
}
const fresh=boot().app.innerHTML;
for(const menu of ['menu','learn:options']){
 const game=boot(),act=game.input;
 act('learn:restart:3');
 act('learn:exit');act('mode:custom');act('start');
 act('layout:list');
 act('sound');
 assert.match(game.panel.innerHTML,/role="switch" aria-checked="false"/);
 act('quick-add');
 assert.equal(data.get('perk-mart-run-01-quick-add'),'1');
 const resumed=boot();resumed.input('menu');
 assert.match(resumed.panel.innerHTML,/role="switch" aria-checked="true"/);
 for(let i=1;i<=4;i++){act('finish');if(i<4)act('next')}
 assert.equal(JSON.parse(data.get('perk-mart-run-01-recent')).length,1);
 if(menu==='learn:options')act('learn:resume');
 data.set('perk-mart-run-01-tutorial-v1','{"active":false}');
 assert.equal(data.size,other.length+8);
 const before=new Map(data);
 act(menu);
 assert.match(game.panel.innerHTML,/Reset Everything/);
 act('ask-reset');
 assert.match(game.panel.innerHTML,/Erase & restart/);
 act('close');
 assert.deepEqual(data,before);
 assert.equal(game.reloads,0);
 act(menu);act('ask-reset');act('reset-all');
 assert.equal(game.reloads,1);
 assert.deepEqual(data,new Map(other));
 assert.equal(boot().app.innerHTML,fresh);
}
console.log('Both reset paths, cancellation, unrelated data and first launch passed');

// Simulate releases and the Pages developer link against the same browser.
function profile(search=''){
 const element={querySelector:()=>null,showModal(){this.open=true},close(){this.open=false}};
 const elements={seed:{value:'INDEX'},app:{...element},panel:{...element},notice:{},'build-version':{textContent:'v1'}};
 const document={getElementById:id=>elements[id],addEventListener(){},createTreeWalker:()=>({nextNode:()=>false})};
 const window={location:{search,reload(){}},scrollTo(){},addEventListener(){}};
 return runInNewContext(code+'\n(source)=>eval(source)',{localStorage,document,window,NodeFilter:{},setTimeout(){},clearTimeout(){},assert});
}
// Old runs must stay playable even if the card is no longer a starter.
profile()(`
 const old=newRun('DRAFT8',['Reserve'],'tour','draft',classicPool);
 old.exclusive.Reserve={cat:2,pts:1250};old.u.offers=['Trio'];
 old.cart=[{card:'Reserve',id:4}];delete old.poolVersion;old.unlocks=[];
 localStorage.setItem(storage,JSON.stringify(old));
 const restored=loadSave();
 assert.deepEqual(runCards(restored.unlocks),classicNames);
 assert(!restored.exclusive.Reserve);assert.deepEqual(restored.u.offers,[]);
 assert.deepEqual(preview(restored).rows,preview(old).rows);
 assert(validStarters(restored.seed,restored.wallet,'draft',restored.unlocks));
 localStorage.setItem(unlockKey,JSON.stringify(['Pocket','Echo','Crest']));
 assert.deepEqual(savedRewards().sort(),['Crest','Dividend','Reserve']);
 localStorage.removeItem(storage);localStorage.removeItem(unlockKey);
`);
const normal=profile();
normal(`
 input('learn:exit');input('index:draft');
 assert.match(app.innerHTML,/10\\/34/);assert.doesNotMatch(app.innerHTML,/Show all|Unlock all|Pivot/);
 assert.doesNotMatch(app.innerHTML,/Pinnacle|index-goal|Hold two|Fill all five|Win the/);
 input('index-show');input('index-unlock');input('index-grant');assert(!unlocked.length);
 input('index-page:Vendors');assert.match(app.innerHTML,/8\\/18/);assert(!app.innerHTML.includes('Harvest'));
 input('index-page:Items');assert.match(app.innerHTML,/17\\/37/);assert.match(app.innerHTML,/Villa day pass/);
 input('index-back');assert(panel.open);assert.equal(draft.seed,'INDEX');
 s=newRun('EARN',['Trio','Exchange','Echo']);goto('shop');
 assert.deepEqual(unlocked,['Dividend']);
 const count=findDeal(s,1).stock;
 for(const version of ['list','grid']){
  layout=version;
  const deal=()=>product(findDeal(s,1),preview(s));
  assert(deal().includes(count+' left'));
  s.cart=Array(count-1).fill({id:1,card:'Trio'});
  assert.match(deal(),/stock-count last-unit">.*<span>1 left/);
  s.cart.push({id:1,card:'Trio'});
  assert(!deal().includes('stock-count'));assert(deal().includes('In cart'));
  s.cart=[];
 }
 s.cart=Array(3).fill({id:1,card:'Trio'});s=checkout(s).next;save();
 s.cart=[{id:0,card:'Trio'}];save();assert(!unlocked.includes('Harvest'));
 assert(preview(s).next.loyal.Orchard.spent);assert(!unlocked.includes('Harvest'));
 s=checkout(s).next;save();assert(unlocked.includes('Harvest'));
 assert(!runShops(s).includes('Harvest'));assert(!s.exclusive.Dividend);
 input('new');assert.match(panel.innerHTML,/Abandon this run/);input('abandon:passport');assert(draft.pool.includes('Harvest'));input('close');
 input('replay');assert(!s.unlocks.length);
 s.week=4;s.points=TARGET;input('finish');assert(unlocked.includes('Pivot'));
 input('practice:0');assert.doesNotMatch(panel.innerHTML,/Abandon this run/);assert(!draft.pool.length);
`);
profile()(`
 assert(unlocked.includes('Dividend')&&unlocked.includes('Harvest')&&unlocked.includes('Pivot'));
 input('new');assert.doesNotMatch(panel.innerHTML,/Abandon this run/);assert(draft.pool.includes('Pivot'));input('index:draft');
 assert.match(app.innerHTML,/Pivot/);assert(!app.innerHTML.includes('Show all'));
 assert.doesNotMatch(app.innerHTML,/index-goal/);
 for(const c of pinnacle)assert(unlocked.includes(c)&&app.innerHTML.includes(c));
`);
const beforeDev=new Map(data);
profile('?dev=1')(`
 assert(devBuild);assert(!inGuide);assert.equal(unlocked.length,0);
 input('index:draft');input('index-show');assert.match(app.innerHTML,/Pivot/);
 assert.equal(unlocked.length,0);
 input('index-page:Vendors');assert.match(app.innerHTML,/Harvest/);
 input('index-page:Items');assert.match(app.innerHTML,/Smartwatch/);
 input('index-unlock');input('close');assert.equal(unlocked.length,0);
 input('index-unlock');input('index-grant');assert.deepEqual(unlocked,rewardIds);
 input('index-back');input('mode:custom');assert.equal(draft.pool.length,34);
 for(const c of [...draft.cards])input('select:'+c);
 for(const c of ['Pivot','Navigator','Seasonal'])input('select:'+c);
 input('start');assert(has(s,'Pivot'));assert.match(app.innerHTML,/Pivot · Redirect/);
 const from=s.cal[0].cat,to=(from+1)%5;
 input('pivot');input('pivot:'+to);input('close');assert.equal(s.cal[0].cat,from);
 input('pivot');input('pivot:'+to);input('redirect:'+to);assert.equal(s.cal[0].cat,to);
 assert(s.u.pivot);assert.equal(reservedWeek(s),-1);assert.match(ledger(),/Pivot redirect/);
 assert.equal(new Set(allNames.map(color)).size,34);
 assert.equal(new Set(allNames.map(c=>cardMarks[c])).size,34);
 for(const c of allNames){
  s=newRun('FULL',[c],'tour','custom',unlocked);
  const guest=s.deals.find(d=>branches[d.shop]);
  s.cart=[{id:guest.id,card:c}];
  const cart=preview(s);
  assert(![market(cart),showWallet(),cardRules(c,s),weeklyOffers(),panel.innerHTML].join('').includes('undefined'));
  input('close');s=checkout(s).next;end(s);revealCard(s);
  assert(!upgradeView().includes('undefined'));
 }
`);
profile('?dev=1')(`
 assert.equal(unlocked.length,34);assert(s.u.pivot);assert(has(s,'Pivot'));
 input('reset-all');
`);
assert.deepEqual(data,beforeDev);
profile()("input('reset-all')");
assert.deepEqual(data,new Map(other));
console.log('Index unlocks, previews, replay pools, developer isolation, Pivot and expanded UI passed');
profile('?dev=1')(`
 assert(draft.campaign);assert.doesNotMatch(panel.innerHTML,/Passport progress/);input('mode:custom');input('start');
 assert(s.campaign);assert.doesNotMatch(app.innerHTML,/Passport progress/);
 assert(hero().includes(tripOf(s).name));assert(!hero().includes(trips.resort.name));
 input('passport');assert.match(panel.innerHTML,/Passport progress/);input('close');
 for(let i=0;i<4;i++){
  s.points=tripOf(s).goal;s.week=4;input('finish');
  assert.doesNotMatch(app.innerHTML,/undefined|VIP|extra pts|Passport progress/);assert.match(app.innerHTML,/Continue to/);assert(nextStop(s));
  input('continue');assert.equal(s.trip,itinerary[i+1]);assert.equal(s.points,0);
  assert.deepEqual(s,loadSave());assert.equal(recent.length,0);
 }
 input('item:30');input('choose:Trio');assert.doesNotMatch(panel.innerHTML,/VIP/);input('add');
 assert(!s.cart[0].vip);input('remove:0');assert(!s.cart.length);
 s.points=tripOf(s).goal;s.week=4;input('finish');assert.match(app.innerHTML,/Passport complete/);
 assert.equal(recent.length,1);assert.match(ledger(),/Luxury Rail/);
 input('replay');assert.equal(s.trip,'cruise');assert(s.campaign);assert.equal(s.completed.length,0);
 input('new');input('abandon:passport');input('mode:custom');input('route:island');input('start');
 assert(!s.campaign);assert.equal(s.trip,'island');input('reset-all');
`);
assert.deepEqual(data,new Map(other));
console.log('Five-stop save, completion, standard scoring, replay and single-trip mode passed');

// The convenience playtest is isolated even from the regular developer profile.
const demo='?dev=1&preview=endless';
profile(demo)(`
 assert(vacationDemo);assert.equal(s.phase,'upgrade');assert.equal(s.trip,'island');
 assert.match(app.innerHTML,/Rare · This run.*Wallet Expansion/);
 const i=upgrades(s).findIndex(o=>o.t==='expand');
 input('upgrade:'+i);assert(!s.expanded);input('close');assert(!s.expanded);
 input('upgrade:'+i);input('buy:'+i);
 assert(s.expanded);assert.equal(s.points,590000);
 assert.match(panel.innerHTML,/Wallet expanded/);assert.match(panel.innerHTML,/SKY CLUB/);
 assert.match(panel.innerHTML,/Slot 6 · Open/);input('close');
 assert.equal(upgrades(s).some(o=>o.t==='expand'),false);
 const sixth=upgrades(s)[0].c;
 input('upgrade:0');input('buy:0');assert.equal(s.wallet[5],sixth);
 input('tab:wallet');assert.match(app.innerHTML,/6\\/6/);
 assert.equal((app.innerHTML.match(/class="wallet-slot"/g)||[]).length,6);
 input('card:'+sixth);assert(panel.open);input('close');
 input('wallet-all');assert.equal((app.innerHTML.match(/class="walletitem box"/g)||[]).length,6);
 input('tab:shop');input('next');input('finish');
 assert.match(app.innerHTML,/Continue to Vacation 6/);
 input('retire');input('close');assert(canExtend(s));
 input('vacation');assert.equal(s.points,0);assert.equal(s.vacation,6);
 assert.match(app.innerHTML,/Overwater bungalows/);assert.equal(records.furthest,6);
 assert(s.expanded);assert.equal(s.wallet[5],sixth);
 input('vacation');assert.equal(s.vacation,6);
`);
profile(demo)(`
 assert.equal(s.vacation,6);assert.equal(s.wallet.length,6);assert(s.expanded);
 assert.equal(records.island,590000);
 for(let v=6;v<=12;v++){
  assert.equal(s.vacation,v);assert.match(app.innerHTML,/vacation-art/);
  assert(!app.innerHTML.includes('undefined'));
  input('offers');assert.doesNotMatch(panel.innerHTML,/VIP|undefined|Rail stop|guest bonus|Switch from/);assert.match(panel.innerHTML,/by the end of week 4/);input('close');
  s.points=tripOf(s).goal;s.week=4;input('finish');
  assert.equal(records.cleared,v);assert.equal(recent.length,1);
  assert.equal(recent[0].vacation,v);assert.equal(records.island,590000);
  assert.match(app.innerHTML,/Retire with your win/);
  input('vacation');assert.equal(s.points,0);
 }
 assert.match(ledger(),/Vacation 12/);
 s.week=4;input('finish');
 assert(!canExtend(s));assert.match(app.innerHTML,/Passport win stands/);
 assert.equal(records.island,590000);assert.equal(records.furthest,13);
 input('passport');assert.match(panel.innerHTML,/Vacation 13/);assert.match(panel.innerHTML,/Vacation 12/);
 input('close');input('replay');assert(!s.expanded);assert(!s.vacation);assert.equal(s.trip,'cruise');
 input('reset-all');
`);
profile(demo)(`
 input('next');input('finish');input('retire');input('confirm-retire');assert(s.retired);
 assert(!canExtend(loadSave()));input('vacation');assert.equal(s.trip,'island');input('reset-all');
`);
assert.deepEqual(data,new Map(other));
console.log('Bifold purchase, sixth pocket, Endless Vacation, records, retirement and isolated playtest passed');
