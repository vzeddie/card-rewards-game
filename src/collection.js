// Only settled state reaches the profile. No writes from the model, cart
// preview, practice, or the copy used by the upgrade confirmation screen.
const unlockKey=storage+'-index';
function savedRewards(){
 try{
  const ids=JSON.parse(localStorage.getItem(unlockKey));
  if(Array.isArray(ids)){
   // Prior pair awards moved into the starter set. Keep the player's old
   // economy cards in their collection when they had earned those pairs.
   if(ids.includes('Pocket'))ids.push('Reserve');
   if(ids.includes('Echo'))ids.push('Dividend');
   return rewardIds.filter(id=>ids.includes(id));
  }
 }catch{}
 return [];
}
let unlocked=savedRewards(),newRewards=[],showHidden=false,indexPage='Cards',indexOrigin=null;
function collectRewards(grants,announce=true){
 const saved=savedRewards();
 const fresh=grants.filter(id=>!unlocked.includes(id)&&!saved.includes(id));
 if(announce)newRewards.push(...fresh);
 unlocked=rewardIds.filter(id=>saved.includes(id)||unlocked.includes(id)||fresh.includes(id));
 if(saved.length!==unlocked.length)localStorage.setItem(unlockKey,JSON.stringify(unlocked));
}
function updateProfile(){
 if(inGuide||s.practice)return;
 if(s.needsWallet){
  collectRewards(rewardIds.filter(id=>milestones[id].trip&&milestones[id].earned(s,records)),false);
 }else collectRewards(earnedRewards(s,records));
}
function unlockNotice(){
 if(!newRewards.length)return '';
 const labels=newRewards.filter(id=>!pinnacle.includes(id)).map(id=>branches[id]?id+' + 2 items':id);
 const opened=newRewards.filter(id=>pinnacle.includes(id));
 if(opened.length)labels.unshift('Pinnacle · '+opened.length+' new card'+(opened.length===1?'':'s'));
 return '<aside class="unlock-note" role="status">'+ic('gem')+'<div class="grow"><b>Unlocked · '+
  labels.join(' · ')+'</b>'+small('Available next run')+'</div>'+
  btn('index','Index','mint')+btn('dismiss-unlocks',ic('cross'),'plain',false,'Dismiss unlocks')+'</aside>';
}
function openIndex(fromDraft=false){
 if(fromDraft)draft.seed=currentSeed();
 if(tab!=='index')indexOrigin={tab,fromDraft,scroll:window.scrollY||0};
 close();tab='index';newRewards=[];render(true);
}
function leaveIndex(){
 const origin=indexOrigin;
 tab=origin?.tab||'shop';indexOrigin=null;
 if(origin?.fromDraft){
  if(!draft.poolFromHistory)draft.pool=[...unlocked];
  if(draft.mode==='draft'&&!starterOffers(draft.seed,draft.pool).includes(draft.cards[0]))draft.cards=[];
  if(!s.needsWallet)render();
  else app.innerHTML=welcomePage();
  newDialog();
 }else render();
 window.scrollTo(0,origin?.scroll||0);
}
function indexEntry(id,category,contents){
 const award=milestones[id],owned=!award||unlocked.includes(id),visible=owned||(devBuild&&showHidden);
 const status=!award?'Starter':!owned?'Locked':s.needsWallet||indexOrigin?.fromDraft||s.unlocks?.includes(id)?'Unlocked':'Next run';
 return '<article class="index-entry box '+(owned?'':'sealed')+'">'+row('<b>'+category+'</b>','<span class="index-badge">'+status+'</span>')+
  (visible?contents():'<div class="index-mystery">'+ic('padlock')+'<b>Undiscovered</b></div>')+
  (award&&branches[id]?'<div class="index-goal">'+(owned?ic('check'):'')+(branches[branches[id].from]&&!unlocked.includes(branches[id].from)&&!showHidden?'Redeem loyalty at another '+cats[branches[id].cat]+' vendor.':award.hint)+'</div>':'')+'</article>';
}
function collectionIndex(){
 const counts={Cards:[runCards(unlocked).length,allNames.length],Vendors:[runShops({unlocks:unlocked}).length,Object.keys(merchants).length],
  Items:[allItems.filter(d=>!branches[d[2]]||unlocked.includes(d[2])).length,allItems.length]};
 const tabs=Object.keys(counts).map(k=>btn('index-page:'+k,k+' <span>'+counts[k].join('/')+'</span>',k===indexPage?'mint':'',k===indexPage)).join('');
 const dev=devBuild?'<div class="index-dev"><b>Dev · separate save</b>'+btn('index-show',showHidden?'Hide locked':'Show all')+
  btn('index-unlock','Unlock all','yellow',unlocked.length===rewardIds.length)+btn('ask-reset','Reset Everything','link')+'</div>':'';
 const group=(title,entries)=>'<section>'+section(title)+'<div class="index-grid">'+entries.join('')+'</div></section>';
 let body='';
 if(indexPage==='Cards'){
  body='<p>Shop price · '+cr(CARD_PRICE)+' or '+pts(POINT_CARD_PRICE)+' depending on slot. Sell for '+cr(SALE_PRICE)+'.</p>'+
   families.filter(f=>(devBuild&&showHidden)||runCards(unlocked).some(c=>cards[c].family===f)).map(f=>group(lettering(f,f),allNames.filter(c=>cards[c].family===f).map(c=>indexEntry(c,f,()=>
    '<div class="row">'+chipcard(c)+cardName(c)+'</div>'+cardTerms(c,undefined,null))))).join('');
 }else if(indexPage==='Vendors'){
  body='<p>1 stamp per item · Rewards reset each month</p>'+
   group('Market directory',Object.keys(merchants).map(m=>indexEntry(m,cats[merchants[m].cat],()=>merchantSign(m)+(programNames[m]?small(programNames[m]):'')+
    '<b>'+stampRule(m)+'</b>'+small(allItems.filter(d=>d[2]===m).map(d=>d[1]).join(' · ')))));
 }else{
  const price=(name,base)=>row('<b>'+name+'</b>',cr(base-100)+' – '+cr(base+100));
  body='<p>Each week an item costs its base price or 100 CR more or less. Some premium items have a lower-cost alternative.</p>'+
   cats.map((name,i)=>group(name,allItems.filter(d=>merchants[d[2]].cat===i).map(([id,title,m,base,max])=>
    indexEntry(m,'Item · '+name,()=>'<div class="row">'+thumb(id)+merchantSign(m)+'</div>'+price(title,base)+
     (compact[id]?price(...compact[id]):'')+small('Up to '+max+' in stock'))))).join('');
 }
 return '<main class="page collection">'+row('<h1>Index</h1>',btn('index-back',indexOrigin?.fromDraft?'Back to draft':'Back','yellow'))+
  '<p>Earn rewards in Draft or Custom Mode. New cards and vendors appear in future runs. Replays keep their original pool.</p>'+
  dev+'<div class="index-tabs">'+tabs+'</div>'+body+'<div class="section">'+btn('index-back','Back','big')+'</div></main>';
}
function pivotAction(){
 if(!has(s,'Pivot')||s.phase!=='shop')return '';
 if(canPivot(s))return btn('pivot','Pivot · Redirect','mint');
 return '<small class="pivot-state">Pivot · '+cardProgress('Pivot',s)+'</small>';
}
function pivotPicker(){
 const p=s.cal[s.week-1];
 dialog('Pivot · Week '+s.week,'<p>Replace '+cats[p.cat]+' this week. Keep +'+p.rate+' PT/CR, stock and reservation.</p>'+
  cats.map((cat,i)=>i===p.cat?'':btn('pivot:'+i,cat+' · '+s.deals.filter(d=>d.cat===i&&d.stock).length+' deals')).join(''),btn('close','Cancel'));
}
