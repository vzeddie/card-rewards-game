// Exercise the packaged UI with an isolated practice month and an ordinary run.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const code=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const data=new Map();
const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const element={querySelector:()=>null,showModal(){this.open=true},close(){this.open=false}};
const elements={app:{...element,querySelector:()=>({focus(){}})},panel:{...element},notice:{}};
const document={getElementById:id=>elements[id],addEventListener(){},createTreeWalker:()=>({nextNode:()=>false})};
const window={location:{reload(){}},scrollTo(){},addEventListener(){}};
const context=vm.createContext({localStorage,document,window,NodeFilter:{},setTimeout(){},clearTimeout(){},assert});
new vm.Script(code).runInContext(context);
const samples=vm.runInContext(`(()=>{
 const popup=()=>panel.innerHTML;
 const noChoice=()=>{
  assert.doesNotMatch(popup(),/ticket quote|tender selected/);
  assert.match(popup(),/data-do="add" disabled/);
 };
 assert.equal(new Set(names.map(color)).size,10);
 assert(names.every(c=>labelParts('Use '+c+' now.').some(x=>x.cls==='card-mention')));
 // Check that the same rate and individual effect rows appear at each decision.
 for(const c of names){
  const html=cardTerms(c);
  assert(html.startsWith('<span class="card-terms"><span class="card-rate">'+cards[c].rate+'</span>'));
  assert.match(cards[c].rate,/^[2-6] PT per CR/);
  assert(cards[c].effects.length>0);
  for(const effect of cards[c].effects)assert(html.includes('<span class="card-perk">'+effect+'</span>'));
  assert(cardSheet(c).includes(html));
 }
 const boosted=newRun('STACK');
 boosted.rank.Foundation=1;boosted.bonus.Trio=2;
 assert.equal((cardTerms('Trio',boosted).match(/card-perk good/g)||[]).length,2);
 assert(offerEffect(practiceOffers(practiceModel(guide).s)[0])===cardTerms('Trio'));
 const prev=newRun('OLD',['Trio','Signature','Exchange']);
 prev.u.marks={};prev.bonus.Trio=1;
 prev.log.push({week:1,card:'Trio',shop:'Noodle'},{week:2,card:'Trio',shop:'Orchard'});
 const legacy=JSON.stringify(prev).replaceAll('Trio','Everyday');
 const migrated=readStored(legacy);
 assert.equal(migrated.bonus.Trio,1);
 assert.equal(migrated.wallet[0],'Trio');
 assert.equal(Object.keys(migrated.u.marks).length,2);
 assert(validPractice(readStored(JSON.stringify(practiceJump(practiceMonth(),4)).replaceAll('Trio','Everyday'))));
 input('card:Signature');assert(popup().includes(cardTerms('Signature')));
 for(const label of ['Orchard','Evergreen','0 / 3 stamps','0 / 2 stamps'])assert(popup().includes(label));
 input('learn:deal:0');noChoice();
 input('choose:Signature');assert.equal(popup().match(/8,000 pts/g).length,1);
 input('learn:restart:2');input('learn:deal:3');noChoice();
 input('choose:Trio');assert.match(popup(),/6,000 pts/);
 input('choose:Signature');assert.match(popup(),/4,000 pts/);assert.doesNotMatch(popup(),/6,000 pts/);
 input('add');input('learn:review');input('learn:edit:0');noChoice();
 input('choose:Trio');input('add');assert.equal(guide.cart[0].card,'Trio');
 input('learn:restart:3');
 for(const id of [4,5]){input('learn:deal:'+id);input('choose:Signature');input('add')}
 input('learn:review');
 assert.doesNotMatch(app.innerHTML,/Swap stays|from reordering|more than the reverse|learn:swap/);
 const receipt=practiceModel(guide).cart;
 assert.equal(receipt.total,28000);
 assert.doesNotMatch(app.innerHTML,/28,000|24,000|Projected reward|How it adds up/);
 assert.match(app.innerHTML,/×2 Evergreen/);assert.match(app.innerHTML,/paid-card/);
 assert.equal(checkoutSteps(receipt.rows[1]).at(-1).factor,2);
 input('learn:pay');assert.equal(guide.stage,'receipt');
 assert.equal(practiceModel(guide).balance.points,56500);
 assert.match(app.innerHTML,/28,000 pts/);
 input('learn:restart:4');
 input('learn:deal:3');input('choose:Trio');input('add');
 assert.doesNotMatch(app.innerHTML,/12,000|short|Pay for this cart/);
 input('learn:review');assert.doesNotMatch(app.innerHTML,/12,000|short|Pay for this cart/);
 input('learn:exit');
 input('catalog');for(const c of names)assert(popup().includes(cardTerms(c)));input('close');
 input('new');for(const c of names)assert(popup().includes(cardTerms(c)));input('close');
 for(const c of s.wallet)assert(showWallet().includes(cardSheet(c,s)));
 for(const offer of upgrades(s).filter(o=>o.c))assert(upgradeView().includes(cardSheet(offer.c,s)));
 input('item:4');noChoice();input('choose:Signature');input('add');
 input('item:5');noChoice();input('choose:Signature');input('add');
 assert.doesNotMatch($('notice').textContent,/pts|points/);
 assert.doesNotMatch(app.innerHTML,/Projected reward/);
 input('offers');assert.match(popup(),/My card offers/);input('close');
 input('edit:0');noChoice();input('cart');
 assert.doesNotMatch(popup(),/Reordered|from reordering/);
 const total=preview(s).total;assert(!popup().includes(pts(total)));input('pay');input('pay');
 assert.equal(s.points,total);assert.equal(s.log.filter(r=>r.card).length,2);
 assert(popup().includes(pts(total)));
 input('passport');assert.match(popup(),/Resort week/);
 for(const route of routes){
  s=newRun('FINISH',undefined,route);
  for(let w=1;w<=4;w++){input('finish');if(w<4)input('next:-1')}
  assert.equal(s.phase,'done');
  assert.equal(records[route],0);
  input('replay');assert.equal(s.trip,route);
 }
 // Cross-check playback stages against the scorer, including stacked multipliers.
 let samples=0;
 for(const card of names){
  const t=newRun('EXAMPLE',[card]);
  t.credits=100000;t.voucher=40;
  t.u.used=['Signature','Trio'];
  t.bonus[card]=1;t.rank[cards[card].family]=1;
  for(const d of t.deals){
   t.loyal[d.shop]={count:merchants[d.shop].goal,spent:false};
   const r=transact(t,{id:d.id,card,v:true}),stages=checkoutSteps(r);
   assert.equal(stages.at(-1).total,r.pts);
   assert.equal(stages.at(-1).factor,1.5);
   assert.doesNotMatch(breakdown(r),/NaN|undefined/);
   samples++;
  }
 }
 return samples;
})()`,context);
console.log('Single-card quotes, edits, receipt playback, repeated pay and '+samples+' stacked checkouts passed');
