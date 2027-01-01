// Views and input. Only committed shopping actions change the run.
const $=id=>document.getElementById(id), app=$('app'),panel=$('panel');
const art=['#bafab6','#fff598','#f6c19e','#ffacd4','#d3f2b6','#a6fafd','#dbc9ff','#87c2ff','#a2aefb','#ffda77','#f9b1cf','#a7dbff','#ffcea8','#afdcff','#e5c2ff','#8ac4ff'];
const inks={
 Reserve:'#17523f',Trio:'#008071',Exchange:'#2355bc',Dividend:'#036e97',
 Signature:'#7344a5',Companion:'#b12668',Seasonal:'#a84b06',Navigator:'#bb303a',
 Summit:'#243763',Crown:'#422047'
};

const paths={
 index:'M3 3h14q3 0 3 3v15H6q-3 0-3-3zM3 18q0-3 3-3h14M8 7h8M8 11h5',
 padlock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 shop:'M3 10v11h18V10M2 9l2-6h16l2 6Q20 14 17 10Q14 14 12 10Q9 14 7 10Q4 14 2 9M9 21v-6h6v6',
 wallet:'M20 9V6H5Q2 6 3 3L17 2V6 M3 5v14q0 2 2 2h15v-6M21 10h-6a3 3 0 0 0 0 6h6zM16 13h.1',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18M8 14h1m4 0h2m-7 3h1',
 menu:'M3 6h18M3 12h18M3 18h18',cart:'M2 3h3l3 13h12l2-10H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
 cross:'M6 6l12 12M6 18L18 6',plus:'M12 4v16M4 12h16',
 tag:'M3 3h9l10 10-9 9L3 12z M8 8h.1',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
 receipt:'M4 2l4 2 4-2 4 2 4-2v20l-4-2-4 2-4-2-4 2zM8 9h8M8 13h8M8 17h3',
 check:'M4 12l5 5L20 6',repeat:'M3 11a9 9 0 0 1 16-5l2 2M21 3v5h-5M21 13a9 9 0 0 1-16 5l-2-2M3 21v-5h5',
 lock:'M5 11h14v10H5ZM8 11V7a4 4 0 1 1 8 0v4M12 15v2',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 heart:'M12 21C-9 8 8-2 12 7c4-9 21 1 0 14Z',gem:'M2 9l5-6h10l5 6-10 12zM2 9h20M12 3L8 9l4 12 4-12z',
 gift:'M3 11h18V7H3zM5 11v10h14V11M12 7v14M12 7C0 8 7-4 12 7c5-11 12 1 0 0',sound:'M3 9v6h4l5 4V5L7 9zM16 8q4 4 0 8M19 5q7 7 0 14',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.3'
};
const ic=k=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const symbol=(content,cls='glyph')=>'<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 32 32" stroke="#211d43" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>';
const coin=symbol('<circle cx="16" cy="16" r="14" fill="#f4a734"/><circle cx="15" cy="14.5" r="12.5" fill="#ffdb54"/><path d="M19 10a6 6 0 1 0 0 9" stroke-width="3" fill="none"/><path d="M6 12l3-5" stroke="#fffbc0"/>');
const star=symbol('<path fill="#a486fd" d="m16 2 4.8 8.8 10 2-7 7.5 1.2 10-9-4.6-9 4.6 1.3-10-7-7.5 10-2Z"/><path d="M16 7l-2.8 6-6.2 1" stroke="#fff" fill="none"/>');
// One vector mark for the wordmark, welcome screen and browser tab.
const logo='<svg class="logo" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="-5 0 118 90" stroke="#211d43" stroke-width="4" stroke-linejoin="round">'+
 [-39,0,39].map((angle,i)=>'<g transform="rotate('+angle+' 54 71)">'+
  '<rect x="33" y="6" width="42" height="66" rx="7" fill="'+['#60e7c1','#ac93ff','#ffd259'][i]+'"/>'+
  '<path d="M39 13h20" stroke="#fff" stroke-opacity=".75" stroke-linecap="round"/>'+
  '<rect x="40" y="19" width="16" height="12" rx="3" fill="#fff2ae" stroke-width="2.7"/>'+
  '<path d="M45 19v12m6-12v12M40 25h5m6 0h5" stroke-width="1.7"/>'+
  '<path d="M42 38v21m7-21v10" stroke-linecap="round"/>'+
  '<circle cx="62" cy="55" r="6" fill="#f06b8b" stroke-width="2"/><circle cx="62" cy="62" r="6" fill="#fff9ee" stroke-width="2"/></g>').join('')+'</svg>';
const wordmark=logo+'<span class="display">Swipe &amp; <span>Scheme</span></span>';
const favicon=$('game-icon');
if(favicon)favicon.href='data:image/svg+xml,'+encodeURIComponent(logo);
const basket=symbol('<path d="M2 12h28l-4 16H6Z" fill="#b3a3fa"/><path d="M6 20h21l-1 8H6Z" fill="#8672cf" stroke="none"/><path d="M2 12h28v4H2z" fill="#efeaff"/><path d="M9 13l5-9m9 9-5-9M10 20l1 4m5-4v4m6-4-1 4" fill="none"/>','bigicon');
const btn=(a,t,cl='',disabled=false,label='')=>'<button type="button" class="'+cl+'" data-do="'+a+'" '+(disabled?'disabled ':'')+(label?'aria-label="'+label+'"':'')+'>'+t+'</button>';
const row=(a,b,cl='')=>'<div class="spread '+cl+'"><div>'+a+'</div><div>'+b+'</div></div>';
const small=t=>'<small>'+t+'</small>',tag=(t,cl='')=>'<span class="tag '+cl+'">'+t+'</span>';
const pts=n=>money(n)+' pts',cr=n=>money(n||0)+' cr',color=c=>inks[c];
const paidCard=c=>'<span class="paid-card">'+chipcard(c)+cardName(c)+'</span>';
art.push('#cef8a0','#ffdf91','#ffa99a','#ffdda7','#9deaf4','#bde5ff','#c6baff','#7eeaf7','#afa8ee','#afffea');
// Catalog IDs 16–37 use four columns and six rows, in order.
art.push('#f8e6ac','#ffaab5','#e7d8ff','#b4e8ff');
art.push('#b5ead3','#ffcf9a','#a6dcff','#87e0ea','#c9bcff','#ffaf97','#b4ebcb','#e5cbff');
const spr=id=>id>=16?
 '<i class="guest-art" aria-hidden="true" style="--x:'+(id%4*100/3)+'%;--y:'+Math.floor((id-16)/4)*20+'%"></i>':
 '<i class="sprite" style="--x:'+(.44+(id%4)*33.04)+'%;--y:'+(.44+Math.floor(id/4)*33.04)+'%"></i>';
const thumb=id=>'<span class="thumb">'+spr(id%100)+'</span>';
function boostLines(c,x){
 if(!x)return [];
 const f=cards[c].family,lines=[];
 if(x.bonus[c])lines.push('+'+x.bonus[c]+' PT/CR · Card boost');
 if(x.rank[f]&&familyComplete(x,f))lines.push('+'+x.rank[f]+' PT/CR · '+f+' status');
 return lines;
}
// Between weeks the upcoming promotion is the one a new card can earn.
function seasonalWeek(x){
 const week=x.week+(x.phase==='upgrade'?1:0),promo=x.cal[week-1];
 return {week,category:visible(x,week-1)?cats[promo.cat]:null,left:SEASON_CAP-(x.phase==='upgrade'?0:x.u.season)};
}
const partnerNames=x=>partnersFor(x).map(merchName).join(' & ');
function cardTag(c,x=s){
 if(c==='Signature')return '4× '+partnerNames(x);
 if(c!=='Seasonal')return cards[c].tag;
 const {category,left}=seasonalWeek(x);
 if(!category)return cards.Seasonal.tag;
 return category+(left?' · 5 PT/CR':' · 2 PT/CR');
}
function seasonalTerms(x){
 const {week,category}=seasonalWeek(x);
 if(!category)return cards.Seasonal;
 return {rate:'Week '+week+' · 5 PT/CR on the first '+cr(SEASON_CAP)+' in '+category,
  effects:cards.Seasonal.effects};
}
// One block per rule lets long effects wrap independently on a phone.
function cardTerms(c,x,context=x||s){
 const {rate:base,effects}=c==='Seasonal'&&context?seasonalTerms(context):cards[c];
 const rate=c==='Vault'&&context?.expanded?base.replace('a full wallet','all six slots filled'):
  c==='Signature'&&context?'4 PT/CR at '+partnerNames(context):base;
 return '<span class="card-terms"><span class="card-rate">'+rate+'</span>'+
  effects.map(t=>'<span class="card-perk">'+t+'</span>').join('')+
  boostLines(c,x).map(t=>'<span class="card-perk good">'+t+'</span>').join('')+'</span>';
}
function cardSheet(c,x){
 return '<div class="card-sheet">'+plastic(c,false)+cardTerms(c,x)+'</div>';
}
const merchName=m=>m==='Royale'?'Grand Royale':m==='Noodle'?'Noodle Club':m==='Byte'?'Byte Shop':m;
const devBuild=$('build-version')?.textContent==='dev'||/[?&]dev=1(?:&|$)/.test(window.location?.search||'');
const vacationDemo=devBuild&&/[?&]preview=endless(?:&|$)/.test(window.location?.search||'');
const storage='perk-mart-run-01'+(vacationDemo?'-demo-endless':devBuild?'-dev':'');
const guideKey=storage+'-tutorial-month-v1',legacyGuideKey=storage+'-tutorial-v1';
const resetButton=btn('ask-reset',ic('trash')+'Reset Everything','reset-button danger');
function askReset(){
 dialog('Reset everything?',
  '<p>You’ll start at week 1 of the tutorial with just Signature.</p>'+
  '<p>This erases your tutorial progress, current run, unlocks, passport and run history in this browser. Settings return to their defaults.</p>'+
  '<strong class="danger">This can’t be undone.</strong>',
  btn('close','Cancel')+btn('reset-all','Erase & restart','pink big'));
 panel.querySelector('.dfoot button').focus({preventScroll:true});
}
function restartFromScratch(){
 // Use the real first launch, including all default settings and a fresh market.
 window.scrollTo(0,0);
 window.location.reload();
}
function resetEverything(){
 // Only remove this game's saves. Remove the practice month last to signal other tabs.
 try{
  for(const key of [storage,storage+'-recent',storage+'-mute',storage+'-layout',storage+'-quick-add',tripKey,unlockKey,legacyGuideKey,guideKey]){
   localStorage.removeItem(key);
  }
 }catch(error){
  // A tab that never had storage can still restart its in-memory game.
  if(error.name!=='SecurityError'||(inGuide?guideStored:stored)){
   dialog('Reset incomplete','<p>This browser blocked access to saved data. Some progress may remain. Allow site storage and try again.</p>',btn('close','Back','big'));
   return;
  }
 }
 restartFromScratch();
}
window.addEventListener('storage',e=>{
 if(e.key===guideKey&&e.newValue===null)restartFromScratch();
});
// Older saves use the old card name as both a field and a value. Seeds are uppercase.
// Preserve all posted amounts. Rebuild monthly progress from settled purchases only.
function readStored(raw){
 if(!raw||!raw.includes('Everyday'))return JSON.parse(raw);
 const d=JSON.parse(raw.replace(/\bEveryday\b/g,'Trio'));
 if(d?.u&&Array.isArray(d.log)){
  const u=d.u;
  u.marks={};
  for(const r of d.log)if(r.card==='Trio'&&merchants[r.shop]){
   if(Object.keys(u.marks).length<3)u.marks[merchants[r.shop].cat]=true;
   if(r.details?.some(([label])=>label.includes('three categories')))u.diverse=true;
  }
 }
 return d;
}
function upgradePool(run){
 // Old receipts keep their settled values. Pending items use current scoring.
 if(run?.u){
  // Earlier Passports only counted influence bought at the current stop.
  // Recover past purchases once without changing any already drawn weeks.
  if(run.campaign&&run.completed?.length&&!run.influenceCarried){
   for(const trip of run.completed)for(const row of trip.log||[]){
    const i=cats.findIndex(name=>row.kind===name+' influence');
    if(i>=0)run.weights[i]++;
   }
   run.influenceCarried=true;
  }
  // Active saves can still contain offers from before the starter change.
  for(const c of Object.keys(run.exclusive||{}))if(!cards[c]?.weeklyPT)delete run.exclusive[c];
  run.u.offers=(run.u.offers||[]).filter(c=>weeklyOffer(run,c));
  delete run.u.vip;
  delete run.u.rail;
  delete run.u.last;
  for(const line of run.cart||[])delete line.vip;
 }
 // Saves predating the new targets had no goal field, including runs
 // waiting at a booked stop for the player to press Continue.
 if(run?.phase==='done'||Array.isArray(run?.totals)){
  run.finishedGoal??=({resort:185000,tour:195000,rail:225000,island:250000})[run.trip]??150000;
 }
 if(run&&typeof run==='object'&&!run.poolVersion){
  run.unlocks=classicPool.concat(Array.isArray(run.unlocks)?run.unlocks:[]);
  run.poolVersion=2;
 }
 return run;
}
let recent=[];
try{
 const data=readStored(localStorage.getItem(storage+'-recent'));
 if(Array.isArray(data))recent=data.map(upgradePool).filter(r=>r&&/^[A-Z0-9-]{1,18}$/.test(r.seed)&&
  Array.isArray(r.starters)&&[1,3].includes(r.starters.length)&&r.starters.every(c=>runCards(r.unlocks).includes(c))&&
  Array.isArray(r.totals)&&r.totals.length===4&&r.totals.every(Number.isFinite)&&Number.isFinite(r.points)&&Number.isFinite(r.exchanges)).slice(0,3);
}catch{}
function recordRun(){
 s.finishedGoal=tripOf(s).goal;
 recordTrip();
 const totals=s.cal.map((_,i)=>s.log.filter(r=>r.week===i+1).reduce((n,r)=>n+r.pts,0));
 if(nextStop(s))return;
 // Keep a single recent result for a Passport and its entire extension.
 if(s.vacation&&recent[0]?.campaign&&recent[0].seed===s.seed)recent.shift();
 recent.unshift({...(s.vacation?{vacation:s.vacation}:{}),finishedGoal:s.finishedGoal,poolVersion:s.poolVersion,campaign:!!s.campaign,unlocks:s.unlocks||[],mode:s.mode,seed:s.seed,seededPartners:!!s.signaturePartners,trip:s.trip,starters:[...s.starters],totals,points:s.points,exchanges:s.log.filter(r=>r.kind==='Points exchange').length});
 recent=recent.slice(0,3);
 try{localStorage.setItem(storage+'-recent',JSON.stringify(recent))}catch{}
}
function pastRuns(){
 dialog('Last three runs',small('Finished runs on this device, newest first.')+
 (recent.length?recent.map((r,i)=>'<div class="ticket col">'+row('<b>'+r.seed+'</b>'+small((r.starters.length===1?'Draft':'Custom')+' · '+historyTrip(r)),'<b class="'+(r.points>=tripOf(r).goal?'good':'danger')+'">'+pts(r.points)+'</b>')+
 '<div>'+r.starters.join(' · ')+small('Final stop by week · '+r.totals.map(v=>ptChip(money(v))).join(' / '))+small('Point exchanges · '+r.exchanges)+'</div>'+
 btn('practice:'+i,'Try this setup')+'</div>').join(''):'<p>Finish your first month to record the score and starting cards.</p>'),btn('close','Done','big'));
}

const freshSeed=()=>Math.floor(100000+Math.random()*900000).toString();
// Optional, isolated playtest. Simulated balances never enter either player profile.
function islandDemo(){
 let x=newRun('HOLIDAY6',['Trio','Signature','Exchange'],'cruise','custom',rewardIds,true);
 x.wallet.push('Summit','Companion');
 x.rank.Affinity=3;x.bonus.Summit=1;
 for(const trip of itinerary){
  const island=trip==='island';
  x.week=island?3:4;x.points=island?610000:trips[trip].goal;
  x.log.push({week:x.week,kind:'Playtest balance',pts:x.points,cr:-x.credits+5000});
  x.credits=5000;end(x);
  if(island)return x;
  x=continuePassport(x);
 }
}
function loadSave(){try{let d=upgradePool(readStored(localStorage.getItem(storage)));if(d?.v===1&&/^[A-Z0-9-]{1,18}$/.test(d.seed)&&d.wallet.every(c=>runCards(d.unlocks).includes(c))){delete d.pins;if(d.signaturePartners)d.signaturePartners=drawPartners(d.seed,d.poolVersion);d.navigatorUsed??=false;d.mode=d.mode==='draft'&&d.starters?.length===1?'draft':'custom';d.revealWeek??=0;preview(d);return d}}catch{}return vacationDemo?islandDemo():{...newRun(freshSeed()),needsWallet:true}}
let s=loadSave(),tab='shop',filter='All',draft,queued,muted=false,stored=true,audioCtx,toastTimer;
try{muted=localStorage.getItem(storage+'-mute')==='1'}catch{}
function save(){try{updateProfile();localStorage.setItem(storage,JSON.stringify(s));stored=true}catch{stored=false}}
function blip(i=0,d=.07,delay=0){
 if(muted||!window.AudioContext)return;
 try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume();
 const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;
 o.type='sine';o.frequency.setValueAtTime(365+i*76,t);o.frequency.exponentialRampToValueAtTime((365+i*76)*1.22,t+d);
 g.gain.setValueAtTime(.038,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+d)}catch{}
}
// Keep each mixed label in one wrapper so that flex buttons don't split apart.
// Skip brand lettering. Reserve and Exchange are also verbs in action labels.
const cardWords=new RegExp('\\b('+allNames.join('|')+')\\b','g');
function labelParts(text){
 const amounts=/([+−-]?\d[\d,]*(?:\.\d+)?k?\+?\s+)?\b(cr|credits?(?!\s+cards?\b)|pts?|points?)\b/gi;
 const parts=[];
 for(const a of text.matchAll(amounts)){
  parts.push({at:a.index,text:a[0],cls:'unit '+(a[2].toLowerCase().startsWith('c')?'credits':'points')});
 }
 for(const a of text.matchAll(cardWords)){
  if(/^(?:Regular fee|Pocket console|Reserve (?:·|week|an )|Exchange (?:points|\d))/.test(text.slice(a.index)))continue;
  parts.push({at:a.index,text:a[0],cls:'card-mention'});
 }
 return parts.sort((a,b)=>a.at-b.at);
}
function markCurrencies(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode()){
  const n=walker.currentNode;
  if(n.parentElement.closest('.card-mention,.lettering,.unit,.metric,.price,.total,.tracklabel,.score,.plots,svg,option'))continue;
  const parts=labelParts(n.data);
  if(parts.length)nodes.push([n,parts]);
 }
 for(const [n,parts] of nodes){
  const wrap=document.createElement('span');
  let from=0;
  for(const {at,text,cls} of parts){
   const chip=document.createElement(cls==='card-mention'?'strong':'span');
   chip.className=cls;chip.textContent=text;
   wrap.append(n.data.slice(from,at),chip);from=at+text.length;
  }
  wrap.append(n.data.slice(from));n.replaceWith(wrap);
 }
}
function say(text){let n=$('notice');n.textContent=text;markCurrencies(n);clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.textContent='',2100)}
function close(){quickAdd.dismiss();pendingSale=null;if(panel.open)panel.close();panel.innerHTML=''}
function dialog(title,body,footer='',keep=false){
 let scroll=keep?panel.scrollTop:0;
 panel.innerHTML='<div class="dhead spread"><h2 id="dialogtitle">'+title+'</h2>'+btn('close',ic('cross'),'ghost',false,'Close')+'</div><div class="gutter col">'+body+'</div>'+(footer?'<div class="dfoot row">'+footer+'</div>':'');
 markCurrencies(panel);if(!panel.open)panel.showModal();panel.scrollTop=scroll;
}
function confirmAction(title,body,action,label){dialog(title,body,btn('close','Cancel')+btn(action,label,'yellow big'))}
function nav(mobile=false){
 let links=[['shop','Market'],['wallet','Wallet'],['cal','Calendar'],['receipt','Ledger']];
 if(!mobile)links.push(['index','Index']);
 if(s.phase==='done')links[0]=['shop','Results'];
 if(mobile&&s.phase!=='done')links.push(s.phase==='upgrade'?['gift','Upgrades']:['cart','Cart']);
 return '<nav class="'+(mobile?'floatnav':'nav')+'">'+links.map(([k,t])=>btn(k==='cart'?'cart':'tab:'+k,ic(k)+t+(k==='cart'&&s.cart.length?'<span class="count">'+s.cart.length+'</span>':''),'navbtn '+(tab===k||k==='shop'&&tab==='done'?'active ':'')+(['cart','gift'].includes(k)?'cartgo':''))).join('')+'</nav>';
}
const progress=(val,max)=>'<div class="progress" role="progressbar" aria-label="Trip points" aria-valuenow="'+Math.min(max,val)+'" aria-valuemin="0" aria-valuemax="'+max+'"><div style="width:'+Math.min(100,val/max*100)+'%"></div></div>';
function hero(){
 const dest=tripOf(s);
 return '<div class="hero '+(s.trip==='resort'?'escape':'')+'">'+scenery.panel(s,'vista')+'<div class="objective"><div class="row"><span class="week">Week '+s.week+' / 4</span><span class="display">Monthly goal</span></div><h1>'+dest.name+'</h1><div class="tracklabel"><b>'+money(s.points)+'</b> / '+pts(dest.goal)+'</div>'+progress(s.points,dest.goal)+'</div></div>'+overdraftHint(s)
}
const section=(text,other='')=>'<div class="section spread"><h2>'+text+'</h2>'+other+'</div>';
// Use the same cart-aware status for a peek, a single card and the full grid.
function walletStatus(c,cart,compact=false){
 const x=cart.next;
 const held=!s.u.offers.includes(c)&&x.u.offers.includes(c);
 const offer=held?'Offer on #'+(offerPosition(cart.rows,c)+1)+' in cart':exclusive(c,x);
 const progress=cardProgress(c,x,!compact);
 return progress||offer?'<div class="card-status">'+progress+(offer?small(offer):'')+'</div>':'';
}
function walletItem(c,cart){
 return btn('card:'+c,cardSheet(c,s)+walletStatus(c,cart),'walletitem box');
}
// A fictional club pass behind the vinyl ID window.
function idPocket(){
 return '<div class="id-pocket" aria-hidden="true"><div class="id-window">'+
  '<div class="club-pass"><b>✈ &nbsp; SKY CLUB</b>'+
  '<svg viewBox="0 0 56 66"><rect width="56" height="66" fill="#b8d6d9"/>'+
  '<path fill="#4e6377" d="M0 66q1-17 18-20l3-7h14l3 7q17 3 18 20"/>'+
  '<path fill="#d9a67c" d="M20 35h16v12l-8 7-8-7z"/>'+
  '<path fill="#f0bd8f" d="M11 23q1-19 17-19t17 19l-3 11q-8 15-14 14T14 34z"/>'+
  '<path fill="#37495c" d="M12 29Q3 8 20 5q22-11 26 11l-2 13-4-11q-13 5-21-3z"/>'+
  '<path fill="#fffbea" d="m18 45 10 8 10-8-2 12-8-4-8 4z"/></svg>'+
  '<div><strong>A. Traveler</strong><i></i><i></i><em>MEMBER</em></div></div></div></div>';
}
function walletPocket(cart,mini=false){
 const x=cart.next;
 const selling=!inGuide&&canSellCard(s,s.wallet[0]);
 function sleeve(i){
  const c=s.wallet[i];
  if(!c)return '<div class="wallet-sleeve" aria-hidden="true"></div>';
  return '<div class="wallet-sleeve">'+
  '<button type="button" class="wallet-slot" data-do="card:'+c+'" aria-label="Inspect '+c+' bonuses">'+
   '<span class="pocket-face plastic face-'+cards[c].family+'" style="--color:'+color(c)+'">'+
    cardPrint(c)+'<span class="pocket-title"><i class="token"></i>'+cardName(c)+'</span>'+
    '<span class="pocket-rate">'+cardTag(c,x)+'</span></span></button></div>';
 }
 const slots=Array.from({length:5},(_,i)=>sleeve(i)).join('');
 const extra=s.expanded?'<div class="wallet-panel right-fold">'+
  (s.wallet[5]?sleeve(5):'<div class="wallet-sleeve"><span class="vacant-six">Slot 6 · Open</span></div>')+
  idPocket()+'</div>':'';
 const notes=s.wallet.map((c,i)=>
  '<div class="wallet-note'+(i===0?' current':'')+'">'+(mini?
   '<b>'+cardName(c)+'</b> · '+cardTag(c,x)+boostLines(c,x).map(small).join('')+walletStatus(c,cart,true):
   walletItem(c,cart))+'</div>').join('');
 return '<div class="wallet-display'+(mini?' compact-wallet':'')+(s.expanded?' bifold':'')+'">'+
  '<div class="wallet-case" role="group" aria-label="Cards in your wallet"'+(selling?' data-selling':'')+'>'+
   '<div class="wallet-panel">'+slots+'<div class="wallet-front"><span aria-hidden="true">Swipe &amp; Scheme</span>'+
   (selling?sellButton('leather-tag'):'')+'</div></div>'+extra+'</div>'+
  '<div class="wallet-notes">'+notes+'</div><div class="wallet-actions">'+
  (selling?small('Drag a card out to sell or tap it for details.'):'')+allBonuses()+'</div></div>';
}
// Keep the preview in place as the card lifts. Touch opens the same details directly.
function peekWallet(e){
 const slot=e.target.closest?.('.wallet-slot');
 if(!slot)return;
 const display=slot.closest('.wallet-display');
 const index=Array.from(display.querySelectorAll('.wallet-slot')).indexOf(slot);
 display.querySelectorAll('.wallet-note').forEach((note,i)=>note.classList.toggle('current',index===i));
}
document.addEventListener('pointerover',peekWallet);
document.addEventListener('focusin',peekWallet);
const allBonuses=()=>btn('wallet-all','Show all cards and bonuses','wallet-all fit');
function sellButton(style=''){
 const label=style==='leather-tag'?'Sell':ic('tag')+'Sell a card';
 return btn('sell-picker',label+' · +'+cr(SALE_PRICE),'sell-button '+style);
}
function sellPicker(){
 if(inGuide||!canSellCard(s,s.wallet[0]))return;
 dialog('Sell a card',small('Choose a card to review the sale. Keep at least one card.')+
  s.wallet.map(c=>btn('sell:'+c,chipcard(c)+'<span class="grow">'+cardName(c)+small(cardTag(c))+'</span>+'+cr(SALE_PRICE),'upgrade-choice')).join(''),
  btn('close','Cancel','big'));
}
function saleEffects(c,next){
 const effects=[];
 if(s.scaling?.minimalist&&(next.wallet.length<=3)!==(s.wallet.length<=3))
  effects.push(next.wallet.length<=3?'Minimalist resumes.':'Minimalist pauses above three cards.');
 if(income(next)<income(s))effects.push('Your payday drops by '+cr(income(s)-income(next))+' each remaining week.');
 if(value(next)<value(s))effects.push('Exchanging 10,000 PT will give you '+cr(Math.round(value(next)))+' instead of '+cr(Math.round(value(s)))+'.');
 if(c&&s.bonus[c])effects.push('Your card boost returns if you find '+c+' again.');
 for(const f of Object.keys(s.rank)){
  if(familyComplete(s,f)!==familyComplete(next,f)){
   effects.push(f+' status will '+(familyComplete(next,f)?'resume.':'pause until you hold two family cards again.'));
  }
 }
 return effects.map(small).join('');
}
let pendingSale=null;
function saleDialog(c){
 if(inGuide||!canSellCard(s,c))return;
 const next=copy(s);
 sellCard(next,c);
 pendingSale=c;
 confirmAction('Sell '+c+'?',cardSheet(c,s)+
  '<div class="ticket col">'+row('Sale price','<b class="good">+'+cr(SALE_PRICE)+'</b>')+
  row('Credits after sale',cr(next.credits))+row('Next payday',cr(income(next)))+
  row('<b>Week '+(s.week+1)+' budget</b>','<b>'+cr(next.credits+income(next))+'</b>')+'</div>'+
  saleEffects(c,next)+small('This frees a slot immediately. You can’t undo the sale.'),
  'confirm-sale:'+c,'Sell · +'+cr(SALE_PRICE));
}
// Capture on the original button so a short press still opens its details.
// On touch, a vertical swipe scrolls the page and cancels the drag.
let cardDrag=null,ignoreDragClick=false;
function cancelCardDrag(){
 const d=cardDrag;
 if(!d)return;
 cardDrag=null;
 d.ghost?.remove();
 d.slot.classList.remove('pulling');
 if(d.slot.hasPointerCapture(d.id))d.slot.releasePointerCapture(d.id);
}
function saleDropTarget(d,e){
 const r=d.pocket.getBoundingClientRect();
 const tag=d.pocket.querySelector('.leather-tag')?.getBoundingClientRect();
 if(tag&&e.clientX>=tag.left&&e.clientX<=tag.right&&e.clientY>=tag.top&&e.clientY<=tag.bottom)return true;
 return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
}
function startCardDrag(e){
 ignoreDragClick=false;
 if(inGuide||cardDrag||e.button!==0||!e.isPrimary||s.phase!=='upgrade')return;
 const slot=e.target.closest?.('.wallet-slot');
 if(!slot)return;
 const c=slot.dataset.do.split(':')[1];
 if(!canSellCard(s,c))return;
 slot.setPointerCapture(e.pointerId);
 cardDrag={slot,c,pocket:slot.closest('.wallet-case'),id:e.pointerId,x:e.clientX,y:e.clientY};
}
function moveCardDrag(e){
 const d=cardDrag;
 if(!d||e.pointerId!==d.id)return;
 if(!d.ghost){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<9)return;
  d.slot.classList.add('pulling');
  d.ghost=document.createElement('div');
  d.ghost.className='sale-ghost';
  d.ghost.setAttribute('aria-hidden','true');
  d.ghost.innerHTML=plastic(d.c,false)+'<span>Drag outside wallet</span><span>Release to sell · +'+cr(SALE_PRICE)+'</span>';
  document.body.append(d.ghost);
 }
 d.ghost.classList.toggle('outside',saleDropTarget(d,e));
 d.ghost.style.left=Math.max(98,Math.min(window.innerWidth-98,e.clientX))+'px';
 d.ghost.style.top=Math.max(82,Math.min(window.innerHeight-88,e.clientY))+'px';
}
function dropCard(e){
 const d=cardDrag;
 if(!d||e.pointerId!==d.id)return;
 const sell=d.ghost&&saleDropTarget(d,e);
 ignoreDragClick=!!d.ghost;
 cancelCardDrag();
 if(sell)saleDialog(d.c);
}
document.addEventListener('pointerdown',startCardDrag,true);
document.addEventListener('pointermove',moveCardDrag);
document.addEventListener('pointerup',dropCard);
for(const type of ['pointercancel','lostpointercapture']){
 document.addEventListener(type,e=>{if(cardDrag?.id===e.pointerId)cancelCardDrag()});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cardDrag){ignoreDragClick=true;cancelCardDrag()}});
window.addEventListener('blur',cancelCardDrag);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCardDrag()});
function walletMini(cart=preview(s)){
 return '<div class="walletmini"><b>My wallet · '+s.wallet.length+'/'+walletCapacity(s)+'</b>'+walletPocket(cart,true)+'</div>';
}
const locked=()=>s.phase!=='shop';
function exchangeButton(label,style){
 return btn('exchange',s.u.converted?'Exchange used':label,style,locked()||s.u.converted,
  s.u.converted?'Exchange used this week':label+' · Once per week');
}
function side(x){
 let n=s.cart.length;
 if(s.phase==='upgrade')return '<aside class="box right">'+walletMini()+'<div class="gutter">'+btn('tab:gift','View upgrades','yellow big fit')+'</div></aside>';
 return '<aside class="box right"><div class="carthead spread"><h2 class="row">'+ic('cart')+'Your cart <span class="count">'+n+'</span></h2>'+exchangeButton('Exchange','link')+'</div>'+
 (n?miniCart(x):'<div class="empty">'+basket+'<h3>Pick a deal to get started</h3></div>')+
 '<div class="gutter col divider">'+(n?row('Credits left',cr(x.next.credits))+btn('cart','Review cart','yellow big fit'):'')+btn('end','End week '+s.week,'fit '+(n?'':'mint'),!!n)+'</div><div class="stripe"></div>'+walletMini(x)+'</aside>';
}
let layout='grid';
try{const last=localStorage.getItem(storage+'-layout');if(['grid','list'].includes(last))layout=last}catch{}
const heart='<svg class="sigheart" viewBox="0 0 28 26" aria-hidden="true"><path fill="#7542ae" stroke="#321956" stroke-width="1.5" d="M14 24C-11 8 6-5 14 6C22-5 39 8 14 24Z"/><path fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" d="M16 9q-5-1.7-4.6 1.4c.3 2 5.5 1.1 5.1 3.7q-.4 2.8-5 1.1"/></svg>';
const isSig=(d,x=s)=>has(x,'Signature')&&partner(x,d.shop);
const sigLabel=(long=false)=>'<span class="siglabel" title="Signature partner" aria-label="Signature partner">'+heart+(long?'Signature partner':'')+'</span>';
const ptChip=n=>'<span class="unit points">'+n+'</span>';
function viewControl(){
 return '<div class="mode" role="group" aria-label="Weekly deals layout">'+['grid','list'].map(k=>'<button class="plain" aria-label="'+(k==='grid'?'Grid':'List')+' view" aria-pressed="'+(layout===k)+'" data-do="layout:'+k+'">'+ic(k)+'</button>').join('')+'</div>';
}
function stockLabel(n){
 return n?'<span class="stock-count'+(n===1?' last-unit':'')+'">'+ic('stock')+'<span>'+n+' left</span></span>':'';
}
function plastic(c,teaser=true,x=s){
 let f=cards[c].family;
 return '<div class="plastic face-'+f+'" style="--color:'+color(c)+'">'+row('<span class="sticker">'+lettering(f,f)+'</span>','')+cardPrint(c)+'<div class="token"></div><b>'+cardName(c)+'</b>'+(teaser?small(cardTag(c,x)):'')+'</div>'
}
function exclusive(c,x=s){
 const a=weeklyOffer(x,c);
 if(!a)return '';
 if(x.phase==='upgrade')return 'Weekly offer · Week '+(x.week+1)+' · +'+money(a.pts)+' PT';
 return x.u.offers.includes(c)?'Offer used this week':'+'+money(a.pts)+' PT · First '+cats[a.cat]+' purchase with this card this week';
}
// The rule already appears on the card. Only report changing information.
function cardProgress(c,x=s,withTerms=false){
 if(c==='Seasonal'){
  const {left}=seasonalWeek(x);
  if(withTerms&&left===SEASON_CAP)return '';
  return left?cr(left)+' left':'Weekly limit reached';
 }
 const u=x.u;
 if(c==='Compound')return cr(interest(x))+' projected interest';
 if(c==='Overdraft')return cr(spendingPower(x))+' available incl. credit';
 if(c==='Concierge'){
  const held=findDeal(x,x.heldDeal);
  return held?'Held · '+held.title:'';
 }
 if(c==='Ambassador')return '';
 if(c==='Pivot'){
  if(x.phase==='upgrade')return 'Ready next week';
  if(u.pivot)return 'Used this week';
  if(x.phase==='done'||x.log.some(r=>r.week===x.week&&r.card))return 'First purchase paid';
  return canPivot(x)?'Ready':'Empty cart first';
 }
 if(c==='Reserve')return 'Payday · '+cr(income(x));
 if(c==='Navigator')return navigatorStatus(x);
 if(c==='Trio')return u.diverse?'Monthly bonus used':Object.keys(u.marks).length+' / 3 categories this month';
 // Weekly counters still belong to the previous week in the upgrade shop.
 if(x.phase!=='shop')return '';
 if(specialRates[c]){
  const available=x.deals.filter(d=>d.stock&&d.price<=spendingPower(x)&&specialRates[c](x,d,loyalty(x,d.shop),d.cat===x.cal[x.week-1].cat)>2);
  return available.length+' eligible deal'+(available.length===1?'':'s');
 }
 if(c==='Crown'){
  if(u.crown)return 'Sequence used';
  if(u.used.length>=2)return 'Ready';
  return u.used.length+' / 2 setup cards'+(u.used.length?' · '+u.used[0]:'');
 }
 if(c==='Exchange'||c==='Dividend'){
  if(u.converted)return 'Exchanged this week';
  if(c==='Dividend')return cr(Math.round(value(x)))+' per exchange';
  return has(x,'Dividend')?cr(Math.round(value(x)))+' with Dividend':'';
 }
 return ({Signature:u.partner?'Extra stamp used':'Extra stamp ready',Companion:u.companion?'Multiplier used':'Ready',Summit:u.summit?'Big purchase used':'Ready'})[c]||'';
}
function missingFamily(f){
 const available=runCards(s.unlocks).filter(c=>cards[c].family===f);
 return available.length===2?available.filter(c=>!has(s,c)).join(' and '):'two '+f+' cards';
}
function showWallet(){
 const cart=preview(s),after=cart.next;
 return section('My wallet · '+s.wallet.length+'/'+walletCapacity(s),exchangeButton('Exchange points','yellow'))+
 (s.cart.length?small('Includes unpaid items.'):'')+
 (walletExpanded?
  '<div class="wallet-tools">'+btn('tab:wallet',ic('wallet')+'Back to wallet','link')+'</div>'+
  '<div class="walletgrid">'+s.wallet.map(c=>walletItem(c,cart)).join('')+'</div>':
  '<div class="wallet-stage box">'+walletPocket(cart)+'</div>')+
 section('Merchant loyalty',tag('Once per vendor each month'))+
 '<p class="loyal-intro">1 stamp per purchase · Tap a vendor in the market for details.</p>'+
 '<div class="support">'+loyaltyShops(s).map(m=>merchantPass(cart,m)).join('')+'</div>'+
 section('Perks & terms')+perkStrip(after)+scalingSummary(after)+'<div class="box gutter col">'+row('Weekly payday',cr(income(s)))+(s.poolVersion<5?row('Gold vouchers',after.voucher+' available'+(s.voucher>after.voucher?' · '+(s.voucher-after.voucher)+' in cart':'')):'')+Object.entries(s.rank).map(([k,n])=>row(lettering(k,k)+' status',familyComplete(s,k)?'+'+n+' pt/cr':'Paused · need '+missingFamily(k))).join('')+Object.entries(s.bonus).map(([k,n])=>row(cardName(k)+' boost',has(s,k)?'+'+n+' pt/cr':'Paused')).join('')+btn('index','Index · Cards, vendors & items')+'</div>'
}
function navigatorStatus(x){
 if(x.navigatorUsed)return 'Free reservation used';
 if(reservedWeek(x)>=0)return 'Reservation used';
 if(!has(x,'Navigator'))return 'Requires Navigator in your wallet';
 return x.week===WEEKS?'Final week':x.phase==='upgrade'?'1 free reservation':'Reserve free between weeks';
}
function navigatorPicker(i){
 const p=s.cal[i];
 dialog('Week '+(i+1)+' promotion',
  '<b>'+cats[p.cat]+' · +'+p.rate+' PT/CR</b><p>Navigator · Change category and reserve free. Same rate.</p>'+
  cats.map((name,j)=>j===p.cat?'':btn('plan:'+i+':'+j,categoryMark(j)+name,'fit big')).join(''),
  btn('close','Cancel'));
}
function calendar(){
 const buying=s.phase==='upgrade',reserved=reservedWeek(s),cost=calendarFee(s,'lock');
 const heading=buying?'Plan week '+(s.week+1):s.phase==='done'?'Month complete':'Week '+s.week+' of '+WEEKS;
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 const page='<div class="planner box"><div class="planner-head"><b>'+tripOf(s).name+'</b>'+heading+'</div>'+
  '<div class="day-grid day-labels">'+days.map(day=>'<b>'+day+'</b>').join('')+'</div>'+
  s.cal.map((p,i)=>{
   const known=visible(s,i),price=calendarFee(s,'reveal');
   const week=i+1,closed=week<s.week||week===s.week&&s.phase!=='shop',current=week===s.week&&!closed;
   const status=closed?'Closed':current?'This week':week===s.week+1?'Up next':'';
   const action=!known?btn('buycal:reveal:'+i,price?ic('eye')+'Reveal · '+cr(price):ic('compass')+'Unlock · FREE',
    'yellow reveal-promo',!calendarAllowed(s,'reveal',i)||s.credits<price,
    price?'Reveal week '+week+' · '+cr(price):'Unlock week '+week+' for free with Navigator'):
    calendarAllowed(s,'lock',i)?btn('buycal:lock:'+i,ic('lock')+'Reserve · '+(cost?pts(cost):'Free'),'link',s.points<cost,
    'Reserve week '+week+(cost?' for '+pts(cost):' for free'))+
    (navigatorEligible(s,i)?btn('plan:'+i,'Change & reserve · Free','mint',false,'Choose promotion for week '+week):''):'';
   return '<div class="planner-week '+(closed?'closed':current?'current':'')+'" data-week="'+i+'">'+
    '<div class="day-grid" aria-hidden="true">'+days.map((_,j)=>'<span>'+(7*i+j+1)+'</span>').join('')+'</div>'+
    '<div class="planner-band tone-'+(known?p.cat:'hidden')+'"><div class="grow">'+
    '<div class="week-label">Week '+week+(status?' · '+status:'')+'</div>'+
    (known?'<b>'+categoryMark(p.cat)+cats[p.cat]+' · +'+p.rate+' PT/CR</b>':'<b class="promo-secret"><span aria-hidden="true">?</span>Hidden</b>')+'</div>'+
    (known&&p.locked?'<b class="reserved-mark">'+ic('lock')+'Reserved</b>':'')+
    (action?'<div class="plan-actions">'+action+'</div>':'')+'</div></div>';
  }).join('')+'</div>';
 const note=reserved>=0?'Week '+(reserved+1)+' reserved':s.week===WEEKS?'Final week':'One reservation per month';
 const info='<div class="box gutter col"><h3>'+note+'</h3>'+
  '<p>Weekly cap · '+cr(PROMO_CAP)+' across all cards</p>'+
  (reserved<0&&s.week<WEEKS?small('Reserve to keep a promotion through rerolls.'):'')+
  (!visible(s,2)&&s.credits>=calendarFee(s,'reveal')&&!revealFitsCart(s)?small('Adjust your cart to leave enough credits for the reveal.'):'')+
  pivotAction()+(has(s,'Navigator')||s.navigatorUsed?'<b class="row">'+ic('compass')+' Navigator · '+navigatorStatus(s)+'</b>':'')+
  (!buying&&s.week<WEEKS&&reserved<0&&!has(s,'Navigator')?small('Reserve between weeks.'):'')+'</div>';
 return section('Promotion calendar',s.phase==='shop'?btn('tab:shop','Back to market','link'):'')+
  '<div class="plan-layout">'+page+'<div class="col">'+info+(buying?calendarControls():'')+'</div></div>';
}
function influenceTiming(){
 if(!s.cal.slice(s.week).some(p=>!p.locked))return 'Starts next trip.';
 const hidden=s.cal.some((p,i)=>i>=s.week&&!p.locked&&!visible(s,i));
 return hidden?'Hidden weeks redraw now. Visible weeks need a reroll.':'Takes effect on reroll.';
}
function chance(odds,i){
 const pct=Math.round(1000*odds.shares[i]/odds.total)/10;
 return pct===0?'&lt;0.1%':pct===100?'&gt;99.9%':pct+'%';
}
function calendarControls(){
 const canRedraw=s.cal.slice(s.week).some(p=>!p.locked);
 if(!canRedraw&&!s.campaign)return small('No weeks left to reroll.');
 const odds=promotionOdds(s);
 const disabled=(type,i)=>!calendarAllowed(s,type,i)||s.points<calendarFee(s,type);
 const reroll=canRedraw?'<div class="box gutter col"><h3>Reroll promotions</h3>'+
  '<p>All unreserved future weeks · Repeats possible</p>'+
  btn('buycal:roll:0',ic('repeat')+'Reroll · '+pts(calendarFee(s,'roll'))+' ('+(2-s.u.rerolls)+' left)','yellow',disabled('roll'))+'</div>':'';
 return reroll+'<div class="box gutter col"><h3>Market Influence</h3>'+
  small(s.u.influenced?'Used · Current odds':pts(calendarFee(s,'bias'))+' · Now → if chosen')+
  (s.campaign?small('Lasts all trips, including Endless.'):'')+
  cats.map((name,i)=>btn('buycal:bias:'+i,name+'<span>'+chance(odds,i)+(s.u.influenced?'':' → '+chance(promotionOdds(s,i),i))+'</span>','odds',disabled('bias',i))).join('')+
  (s.u.influenced?'':small(influenceTiming()))+'</div>';
}
function calendarDetail(r){
 if(r.calendar==='reveal')return r.cr?'':small('Navigator · Unlocked for free');
 if(r.calendar==='lock'&&r.pts===0)return small('Navigator · Reserved for free');
 if(r.calendar==='pivot')return small(cats[r.fromCat]+' → '+cats[r.toCat]+' · +'+r.rate+' PT/CR · Free');
 if(r.calendar==='navigator')return small(cats[r.fromCat]+' → '+cats[r.toCat]+' · +'+r.rate+' PT/CR · Reserved for free');
 // First-release runs logged the amount and action, without separate fee fields.
 const type=r.calendar||(/^Reserved week /.test(r.kind)?'lock':r.kind==='Rescheduled promotions'?'roll':r.kind.endsWith(' influence')?'bias':null);
 if(!type)return '';
 const base=r.fullFee??calendarBase[type],saved=r.saved??(base+r.pts);
 return saved===base/4?small('Navigator · 25% off · saved '+pts(saved))+small('Regular fee '+pts(base)):'';
}
function ledger(){
 return section('Run ledger',btn('new','New Game (5 Trips)'))+(s.completed||[]).map(d=>
  '<details class="box gutter"><summary>'+tripOf(d).name+' · '+pts(d.points)+'</summary>'+monthLedger(d.log,4)+'</details>').join('')+
  (s.campaign?section(tripOf(s).name):'')+monthLedger(s.log,s.week);
}
function monthLedger(log,weekCount){
 return '<div class="box gutter col">'+
 Array.from({length:weekCount},(_,i)=>weekCount-i).map(week=>{
 let history=log.filter(r=>r.week===week),net=history.reduce((sum,r)=>sum+r.pts,0);
 return '<div class="col">'+row('<h3>Week '+week+'</h3>','<b>'+pts(net)+'</b>','subtle')+history.slice().reverse().map(r=>{
  let title=r.card?dealName(r)+small(paidCard(r.card)):r.kind+(r.interest?small('Includes '+cr(r.interest)+' interest'):'')+calendarDetail(r),delta=(r.cr?'<span class="sub">'+(r.cr>0?'+':'')+cr(r.cr)+'</span>':'')+(r.pts?'<b class="'+(r.pts<0?'danger':'good')+'">'+(r.pts>0?'+':'')+pts(r.pts)+'</b>':'');
  return r.card?'<details class="details"><summary>'+row(title,delta)+'</summary>'+breakdown(r)+'</details>':row(title,delta,'stub');
 }).join('')+'</div>'}).join('')+'</div>'
}
function cartDialog(keep=false){
 const x=preview(s);
 dialog('Your cart · '+s.cart.length,
 row('<b>'+cr(s.credits)+'</b>',exchangeButton('Exchange points','link'))+
 btn('offers:cart',ic('index')+'Week guide','plain offer-link')+
 (s.cart.length?cartList(x.rows)+
 cartTotals(x):'<div class="empty">'+basket+'<h3>Cart is empty</h3>'+small('Choose a deal from the market.')+'</div>'),
 s.cart.length?btn('close','Keep shopping')+btn('pay','Pay '+cr(x.cost),'big yellow'):btn('tab:shop','Shop deals','yellow big')+btn('end','End week '+s.week),keep);
}
function receipt(x){
 const trip=checkoutTrip(x,false),left=trip.goal-s.points;
 const crossed=trip.crossing>=0;
 dialog(crossed?'Trip covered!':'Purchase complete','<div class="receipt col">'+
 (crossed?'<div class="'+(s.trip==='resort'?'island':'')+'">'+ticketArt(trip)+'</div>':'')+
 '<div class="receipt-bank">'+row('Total earned','<b class="total" id="added">+'+pts(x.total)+'</b>')+
 (x.cashback?row('Cashback','<b>+'+cr(x.cashback)+'</b>'):'')+
 row('Credits left','<b>'+cr(s.credits)+'</b>')+row('Points balance','<b>'+pts(s.points)+'</b>')+progress(s.points,trip.goal)+
 small(left<=0?'Keep at least '+pts(trip.goal)+' through week 4 to book '+trip.name+'.':pts(left)+' to the trip.')+'</div>'+
 receiptStory(x)+firstRunTip('receipt')+
 (canExchange(s)?btn('exchange','Exchange 10k pts for '+cr(Math.round(value(s))),'link'):'')+
 '<div class="ticket col">'+x.rows.map((r,i)=>'<details class="details" style="--i:'+Math.min(i,5)+'" '+(x.rows.length<4?'open':'')+'><summary>'+row(dealName(r)+small(paidCard(r.card)),ptChip('+'+pts(r.pts)))+'</summary>'+breakdown(r)+'</details>').join('')+'</div></div>',
 btn('close','Shop more','big')+btn('end','End week '+s.week,'big mint'));
}
function settleWeek(){
 shopFront=1;end(s);
 if(s.phase==='done')recordRun();
}
function endModal(){
 if(s.cart.length){cartDialog();return}
 if(s.week===WEEKS)return redemption.open();
 const history=s.log.filter(r=>r.week===s.week),items=history.filter(r=>r.card);
 const bonus=weekReward(s);
 confirmAction('End week '+s.week+'?',row('Purchases',items.length)+row('Net points this week',pts(history.reduce((a,b)=>a+b.pts,0)))+row('Credits remaining',cr(s.credits))+
 (bonus.pts?row('Opportunity','+'+pts(bonus.pts)):'')+(bonus.cr?row('Capitalism','+'+cr(bonus.cr)):'')+
 '<p class="subtle">Credits carry over. Stock expires.</p>','finish','See upgrades')
}
function upgradeButton(u,i){
 if(u.sold)return '<div class="purchased">'+ic('check')+'Purchased</div>';
 if(pocketFull(s,u.t))return btn('pocket-help','Full · 2/2');
 const locked=upgradeTargets(s,u.t)?.length===0;
 const trade=u.c&&walletFull(s),affordable=canAffordUpgrade(s,u);
 const label=locked?(u.t==='rank'?'Need a pair':'All boosted'):!affordable?'Need':trade?'Trade':'Buy';
 const cost=u.unit==='credits'?cr(u.fee-(trade?SALE_PRICE:0)):pts(u.fee);
 return btn('upgrade:'+i,label+' · '+cost,'yellow big',locked||!affordable);
}
function upgradeView(){
 const week=s.week+1,next=s.cal[week-1],offers=upgrades(s);
 // The reveal inserts a card before the perks. Keep the original offer indices.
 const count=offers.filter(u=>u.c).length;
 const cardsRow=shopCarousel(offers.slice(0,count));
 const perks=offers.slice(count).map((u,i)=>perkTile(u,count+i)).join('');
 return '<section class="upgrade-intro"><h2>Week '+s.week+' Complete!</h2>'+
  '<p>Choose your upgrades for the next week</p>'+
  '<div class="promo">'+(visible(s,week-1)?
   categoryMark(next.cat)+'<b class="grow">Week '+week+' · '+cats[next.cat]+' +'+next.rate+' PT/CR · First '+cr(PROMO_CAP)+'</b>':
   '<b class="grow">Promotion hidden</b>')+
  btn('tab:cal',ic('cal')+'Plan promotions','link')+'</div></section>'+
  conciergeButton()+(canSellCard(s,s.wallet[0])?sellButton('shop-sell'):'')+
  firstRunTip('upgrade')+
  '<div class="layout upgrade-layout"><div class="upgrade-offers">'+
  cardsRow+perkStrip(s)+
  '<div class="cardset perk-set" role="group" aria-label="Other upgrades">'+perks+'</div></div>'+
  '<aside class="right box">'+walletMini()+'</aside></div>'+
  '<div class="shop-summary box gutter"><div aria-live="polite">'+
  '<h3>Week '+week+' budget · '+cr(s.credits+income(s))+'</h3>'+
  small(cr(s.credits)+' carried over + '+cr(income(s))+' payday')+'</div>'+
  btn('skip','Start Week '+week,'mint big')+'</div>';
}
// A selection previews the purchase. Only the confirmation commits it.
function upgradePicker(i,u,choices,target){
 if(u.t==='specialist')return '<div class="upgrade-picker" role="group" aria-label="Choose a category">'+
  choices.map((cat,j)=>{
   const picked=cat===target,rate=scalingValue(s,'specialist',cat);
   return '<button type="button" data-do="pick-upgrade:'+i+':'+cat+'" aria-pressed="'+picked+'" class="upgrade-choice">'+
    categoryMark(j)+'<span class="grow">'+cat+small('+'+rate+' → +'+(rate+u.amount)+' PT/CR')+'</span><span class="pick-mark">'+(picked?ic('check'):'')+'</span></button>';
  }).join('')+'</div>';
 const family=u.t==='rank';
 const label=family?'Choose a family':u.c?'Replace a card':'Choose a card to boost';
 return '<div class="upgrade-picker" role="group" aria-label="'+label+'"><b>'+label+'</b>'+
  choices.map(c=>{
   const f=cards[c].family,picked=c===target;
   const title=family?lettering(f,f):cardName(c);
   const detail=family?heldFamily(s,f).join(' + '):cardTag(c);
   return '<button type="button" data-do="pick-upgrade:'+i+':'+c+'" aria-pressed="'+picked+'" class="upgrade-choice">'+
    chipcard(c)+'<span class="grow">'+title+small(detail)+'</span><span class="pick-mark">'+(picked?ic('check'):'')+'</span></button>';
  }).join('')+'</div>';
}
function upgradeDialog(i,target){
 if(s.phase!=='upgrade')return;
 const u=upgrades(s)[i];
 if(!u||u.sold||!canAffordUpgrade(s,u))return;
 const targets=upgradeTargets(s,u.t);
 const choices=targets?.filter((c,j)=>u.t!=='rank'||targets.findIndex(k=>cards[k].family===cards[c].family)===j);
 const picking=target!==undefined;
 if(choices){
  if(!choices.length||picking&&!choices.includes(target))return;
  if(choices.length===1)target=choices[0];
 }
 const ready=!choices||!!target,cost=(u.unit==='credits'?cr:pts)(u.fee);
 const next=copy(s);
 if(ready)buyUpgrade(next,i,target);
 const trade=u.c&&target;
 const note=trade?'Sell '+target+' for +'+cr(SALE_PRICE)+' · Buy '+u.c+' for '+cost:
  u.t==='expand'&&has(s,'Vault')?'Vault needs all 6 slots filled.':'';
 const changedBudget=next.credits+income(next)!==s.credits+income(s);
 const summary=ready?'<div class="ticket col" role="status">'+(note?'<b>'+note+'</b>':'')+
  (u.c?saleEffects(target,next):'')+
  (scalingPerksFor(s)[u.t]?row('Run total','+'+money(scalingValue(next,u.t,target))+(['minimalist','specialist'].includes(u.t)?' PT/CR':' PT')):'')+
  (u.t==='minimalist'&&s.wallet.length>3?small('Paused until you hold three cards or fewer.'):'')+
  (next.points!==s.points?row('Trip balance after',pts(next.points)):'')+
  (next.credits!==s.credits?row('Credits left',cr(next.credits)):'')+
  (changedBudget?row('Week '+(s.week+1)+' budget',cr(next.credits+income(next))):'')+'</div>':'';
 const mate=pairMate[u.t];
 const pairing=u.rarity&&mate?(
  upgrades(s).some(o=>o.t===mate&&!o.sold)?'Legendary pair! Both are in this shop.':
  u.rarity==='legendary'||s.scaling?.minimalist||Object.values(s.rank).some(Boolean)?
   'Completes the pair! Future levels have normal odds.':
   (mate==='rank'?'Family Status':'Minimalist')+' becomes Legendary after this purchase.'
 ):'';
 dialog(u.title,(u.c?cardSheet(u.c,s):perkArt(u.t))+(u.desc&&!trade?'<p>'+u.desc+'</p>':'')+
  (pairing?'<p class="perk-note">'+pairing+'</p>':'')+
  (choices?upgradePicker(i,u,choices,target):'')+summary,
  btn('close','Cancel')+btn('buy:'+i+(target?':'+target:''),u.c&&choices?'Confirm trade':'Buy · '+cost,'yellow big upgrade-confirm',!ready),picking);
 if(picking){
  const choice=panel.querySelector('.upgrade-choice[aria-pressed="true"]');
  choice?.focus({preventScroll:true});pressMark(choice);
 }
}
function recap(){
 const won=s.points>=tripOf(s).goal,tx=s.log.filter(r=>r.card),best=tx.slice().sort((a,b)=>b.pts-a.pts)[0],nets=s.cal.map((_,i)=>s.log.filter(r=>r.week===i+1).reduce((n,r)=>n+r.pts,0));
 return '<div class="endcard box '+(s.trip==='resort'?'island':'')+'">'+scenery.panel(s,'scene')+'<div class="gutter col">'+
 (won?ticketArt(tripOf(s),true):'')+
 '<div class="sticker">Week 4 · '+s.seed+'</div><h1>'+(won?tripOf(s).name+' booked!':s.vacation?'Vacation '+s.vacation+' ended':s.campaign?'Passport run ended':'The ship has sailed')+'</h1><div class="score">'+money(s.points)+' <span>/ '+pts(tripOf(s).goal)+'</span></div>'+
 '<p>'+(won?pts(s.points-tripOf(s).goal)+' above goal.'+(nextStop(s)?' All points reset at the next stop.':''):pts(tripOf(s).goal-s.points)+' short of the trip.')+'</p>'+connection()+'<h3>Net points per week</h3><div class="plots">'+nets.map((n,i)=>'<div class="plot">Week '+(i+1)+'<div><div style="width:'+Math.max(0,n)/Math.max(1,...nets)*100+'%"></div></div><b>'+money(n)+'</b></div>').join('')+'</div>'+
 (best?'<details class="details ticket"><summary>Best purchase · '+best.kind+' · +'+pts(best.pts)+'</summary>'+breakdown(best)+'</details>':'')+
 btn('passport',ic('gem')+'Trip passport','mint fit')+row(btn('tab:receipt','View ledger','link'),btn('recent','Last three runs','link'))+'<div class="row">'+btn('retry',s.campaign?'Restart passport':'Replay seed','grow big')+btn('new','New Game (5 Trips)',nextStop(s)?'grow big':'grow big yellow')+'</div></div></div>'
}
function welcomePage(){
 return '<main class="page"><div class="hero"><div class="objective"><h1 class="brand">'+wordmark+'</h1><p>Pick a trip and build your wallet.</p></div></div>'+
   '<div class="row gutter">'+btn('new','New Game (5 Trips)','yellow big')+btn('learn:options','Tutorial','big')+btn('index','Index','big')+'</div></main>';
}
function render(top=false){
 quickAdd.dismiss();
 scenery.update(s);
 finishFlight?.();
 cancelCardDrag();
 if(tab==='index'){
  app.innerHTML=collectionIndex();markCurrencies(app);if(top)window.scrollTo(0,0);return;
 }
 if(s.needsWallet){
  app.innerHTML=welcomePage();newDialog(true);return;
 }
 if(tab==='gift'&&s.phase!=='upgrade')tab='shop';
 if(s.phase==='upgrade'&&tab==='shop')tab='gift';
 if(s.phase==='done'&&tab==='shop')tab='done';
 const projecting=s.cart.length>0&&tab==='shop';
 let header='<header class="header"><div class="bar page row">'+btn('tab:shop',wordmark,'brand plain')+nav()+
 '<div class="bank"><div class="metric">'+coin+'<div><b>'+money(projecting?preview(s).next.credits:s.credits)+'</b>'+small(projecting?'After cart':'Credits')+'</div></div><div class="metric">'+star+'<div><b>'+money(s.points)+'</b>'+small(s.phase==='done'?'Final pts':'Points')+'</div></div></div>'+btn('menu',ic('menu'),'ghost',false,'Game menu')+'</div></header>';
 let page=tab==='shop'?market(preview(s)):tab==='cal'?calendar():tab==='wallet'?showWallet():tab==='receipt'?ledger():tab==='gift'?upgradeView():recap();
 app.innerHTML=header+'<main class="page">'+(vacationDemo?'<div class="vacation-strip">Playtest · Separate save · Simulated start</div>':'')+unlockNotice()+(tab==='shop'?hero():'')+
 (s.phase!=='shop'&&tab!=='done'&&tab!=='gift'?'<div style="margin-bottom:18px">'+btn('tab:shop',s.phase==='done'?'Run results':'Return to upgrades','yellow')+'</div>':'')+page+
 '<div class="foot"><span>Swipe &amp; Scheme · '+(s.mode==='draft'?'Draft':'Custom')+' · Seed '+s.seed+'</span>'+btn('learn:options','Tutorial','link')+btn('help','How to play','link')+btn('new','New Game (5 Trips)','link')+'</div>'+(!stored?'<div class="warn">Browser storage unavailable. Keep this tab open to keep your run.</div>':'')+'</main>'+nav(true);
 markCurrencies(app);if(top)window.scrollTo(0,0)
}
function help(){
 dialog('How to play','<div class="help col"><h3>Book your trip</h3><p>Finish week 4 with '+pts(tripOf(s).goal)+' for '+tripOf(s).name+'. You get 5,000 credits each week plus perks. Unspent credits carry over.</p>'+
 '<h3>Build your wallet</h3><p>Start with 1 of 3 cards, or pick 3 in Custom Mode. Between weeks, reveal one card free and buy it for 4,000 PT. Tap or drag to sell for '+cr(SALE_PRICE)+'. Trades give the same credit. Keep at least one card. After World Tour, Wallet Expansion can add a sixth slot for 20,000 PT.</p>'+
 '<h3>Travel the Passport</h3><p>Win all five stops in order. Finish week 4 above or at the goal. Your credits, wallet, boosts, family status and saved perks carry over. New stops reset points, loyalty, payday raises and monthly effects. Unlocks join your next run.</p><h3>Endless Vacation</h3><p>After booking all five trips, retire or keep going for a personal best. Vacation 6 starts at '+pts(vacationTrip(6).goal)+'. Each new goal increases by 20,000 PT more than the last increase.</p>'+
 '<h3>Upgrade your cards</h3><p>Card boost · +1 PT/CR once per card per run.<br>Family status · +1 PT/CR on every card in a family while you hold 2+.</p>'+
 '<h3>Perks</h3><p>Three random offers between weeks. Hold two single-use perks across trips. Tap one to inspect or discard. Week perks activate automatically next week.</p>'+
 '<h3>Choose a card</h3><p>Tap a deal, then a card. Double Dip lets two cards earn on one purchase. A rate of 4 pts/cr means 4 points per credit. Signature draws two stamp merchants for the month. Look for hearts on their deals.</p>'+
 '<h3>Weekly promotion</h3><p>Add the promo rate to your card rate. All cards share the first '+cr(PROMO_CAP)+' spent in the featured category each week.</p>'+
 (hasWeeklyOffer(s)?'<p>A ticket marks a <b>weekly card offer</b>. Pay with that card on a matching deal to claim it once.</p>':'')+
 '<h3>Loyalty · Once per vendor each month</h3><p>Most vendors double the next purchase after you fill their stamps or CR goal. Check Wallet for special rewards.</p>'+
 '<h3>Plan as you shop</h3><p>Items pay in the order you add them. Check each row’s effects, then pay to discover the points. Open a receipt or ledger entry for the math. Edit a payment in place or remove any unpaid item. Loyalty and gold vouchers multiply your points after bonuses.</p>'+
 '<h3>Between weeks</h3><p>Run upgrades stack across trips. Reroll unpurchased perks for 250 CR more each time. The price resets next shop.</p><p>You can reveal week 3 while shopping or between weeks. Reserve one visible future promotion per month to protect it from rerolls. Navigator unlocks week 3 free and gives one free reservation. Week 4 is visible from the start.</p></div>',btn('close','Got it','big yellow'))
}
function setupWallet(trip='passport',prior){
 const campaign=prior?!!prior.campaign:trip==='passport';
 if(campaign)trip='cruise';
 const mode=prior&&prior.starters.length===3?'custom':'draft';
 draft={campaign,poolVersion:prior?.poolVersion??currentPoolVersion,pool:prior?prior.unlocks||[]:[...unlocked],poolFromHistory:!!prior,seed:prior?.seed||freshSeed(),classicSeed:prior&&!prior.seededPartners?prior.seed:null,trip,mode,cards:prior?[...prior.starters]:[]};
 newDialog();
}
function starterButtons(){
 const custom=draft.mode==='custom';
 if(!custom&&!draft.seed)return small('Enter a seed or tap Randomize to deal three cards.');
 const opening=draft.seed?{week:1,signaturePartners:draft.seed===draft.classicSeed?classicPartners:drawPartners(draft.seed,draft.poolVersion),cal:[forecast({seed:draft.seed,weights:cats.map(()=>0),roll:0},0)],u:{season:0}}:null;
 if(!custom)return openingCarousel(opening);
 return runCards(draft.pool).map(c=>{
  const picked=draft.cards.includes(c);
  return btn('select:'+c,chipcard(c)+'<div class="grow">'+cardName(c,true)+cardTerms(c,undefined,opening)+'</div>'+
   ic(picked?'check':'plus'),'payopt '+(picked?'active':''),!picked&&draft.cards.length===3);
 }).join('');
}
function refreshDraft(){
 draft.seed=currentSeed();
 const custom=draft.mode==='custom';
 if(!custom)draft.cards=[];
 const choices=$('starter-options');
 choices.innerHTML=starterButtons();markCurrencies(choices);
 const summary=panel.querySelector('.run-settings summary');
 if(summary)summary.textContent=(draft.campaign?'Passport · 5 trips':trips[draft.trip].name)+' · Seed '+(draft.seed||'—');
 setStartButton();
}
document.addEventListener('input',e=>{if(e.target.id==='seed')refreshDraft()});
function newDialog(reset=false,keep=false){
 if(reset)return setupWallet(s.startRoute);
 const {mode,seed,cards:chosen}=draft,custom=mode==='custom';
 const modeSwitch='<div class="draft-modes">'+btn('mode:draft','Wallet draft',custom?'':'mint',!custom)+btn('mode:custom','Custom Mode',custom?'mint':'',custom)+'</div>';
 const settings='<details class="run-settings"'+(custom||!draft.campaign?' open':'')+'><summary>'+
  (draft.campaign?'Passport · 5 trips':trips[draft.trip].name)+' · Seed '+(seed||'—')+'</summary><div class="col">'+
  draftRoutes()+row('<b>Run seed</b>',btn('random',ic('repeat')+'Randomize','link'))+
  '<input aria-label="Run seed" id="seed" autocomplete="off" maxlength="18" value="'+seed+'"></div></details>';
 const title=custom?'Choose any three · '+chosen.length+'/3':'Pick one of three';
 const choices=starterButtons();
 dialog('<span class="brand draft-brand">'+wordmark+'</span>',
  '<div class="draft-screen col">'+row('<h3>'+title+'</h3>',btn('index:draft',ic('index')+'Index','link'))+
  (custom?modeSwitch+settings+row(small('Tap a selected card to free a slot.'),btn('shuffle','Deal three','link')):'')+
  '<div id="starter-options" class="col">'+choices+'</div>'+
  (custom?'':settings+modeSwitch)+(devBuild?small('Developer save'):'')+'</div>',
  btn('close','Cancel')+btn('start',custom?(draft.campaign?'Start passport':'Start month'):'Start with '+(draft.cards[0]||'a card'),'yellow big',!seed||draft.cards.length!==(custom?3:1)),keep);
}
let walletExpanded=false;
function goto(t,expanded=false){close();walletExpanded=expanded;tab=t;filter='All';save();render(true)}
function showMenu(keep=false){
 dialog('Game menu','<div class="row">'+logo+'<div><h3>Swipe &amp; Scheme</h3>'+small('Week '+s.week+' · Seed '+s.seed)+'</div></div>'+btn('learn:options',ic('list')+'Play tutorial','yellow big')+btn('help',ic('info')+'How to play')+btn('passport',ic('gem')+'Trip passport')+(recent.length?'':btn('tabletips',tableTips.off?'Turn on first-run tips':'Turn off first-run tips'))+btn('index',ic('index')+'Index · Cards, vendors & items')+btn('recent','Last three runs')+btn('sound',ic('sound')+'Sound '+(muted?'off':'on'))+quickAdd.setting()+btn('retry','Restart this seed')+btn('new','New Game (5 Trips)')+small(stored?'Progress saves on this device.':'Browser saving is unavailable.')+btn('about','About')+resetButton,'',keep)
}
// Full payment and Quick Add reserve the same stock and play the same feedback.
function commitPayment(payment,pos,origin){
  let lines=s.cart.slice();
  if(pos===-1){
   lines.push(payment);
   if(payment.pair)lines.push({id:payment.id,free:true,card:queued.copy,v:false});
  }
  else if(lines[pos]?.id===payment.id)lines[pos]=payment;
  else return;
  let cart;
  try{cart=preview(s,lines)}catch{say('Check your stock, perks and credits.');return}
  s.cart=lines;close();render();save();
  if(pos===-1){cartAdded(cart,origin);stockFeedback(cart)}
  else{blip(2);cartDialog();pressMark(panel.querySelector('[data-do="edit:'+pos+'"]'))}
}
function input(action){
 quickAdd.dismiss();
 if(checkoutPlaying){if(action==='skip-show')endCheckout();return}
 if(redemption.active()){redemption.handle(action);return}
 if(action==='tip-next'||action==='tip-skip'){stepTip(action==='tip-skip');return}
 if(action==='tips'){toggleTips();return}
 let [k,a,b]=action.split(':'),i=Number(a),acquired;
 if(['add','choose','voucher','toggle-perk','perk-card'].includes(k)){
  if(!queued||!panel.open)return;
  const state=inGuide?practiceModel(guide).s:s;
  if(inGuide?!['shop','cart'].includes(guide.stage):locked())return;
  if(k==='choose'&&!has(state,a))return;
  if(k==='voucher'&&!queued.v&&state.voucher<=state.cart.filter((l,j)=>l.v&&j!==queued.i).length)return;
 }else queued=null;
 switch(k){
 case 'learn':learn(a,b);return;
 case 'close':close();return;
 case 'menu':showMenu();return;
 case 'about':$('build-about').showModal();return;
 case 'ask-reset':askReset();return;
 case 'reset-all':resetEverything();return;
 case 'help':help();return;
 case 'quick-add':quickAdd.toggle();showMenu(true);panel.querySelector('[data-do="quick-add"]')?.focus?.({preventScroll:true});return;
 case 'sound':muted=!muted;try{localStorage.setItem(storage+'-mute',muted?'1':'0')}catch{}blip();showMenu();return;
 case 'recent':pastRuns();return;
 case 'passport':passport();return;
 case 'destination':requestRun(a);return;
 case 'route':draft.seed=currentSeed();draft.campaign=a==='passport';draft.trip=draft.campaign?'cruise':a;newDialog(false,true);return;
 case 'practice':requestRun(recent[i].trip||'cruise',recent[i]);return;
 case 'random':$('seed').value=freshSeed();refreshDraft();return;
 case 'new':requestRun();return;
 case 'abandon':
  if(!panel.open)return;
  if(a==='history')setupWallet(recent[b].trip||'cruise',recent[b]);
  else setupWallet(a);
  return;
 case 'spin':spinCarousel(i);return;
 case 'seat':turnCarousel(i);return;
 case 'focus-card':{
  const deck=activeCarousel();
  if(deck?.dataset&&Number(deck.dataset.front)===i&&deck.classList.contains('shop-carousel')){
   if(i===2&&canReveal(s))input('reveal');
   else input('inspect-upgrade:'+i);
  }else turnCarousel(i);
  return;
 }
 case 'mode':
  draft.seed=currentSeed();draft.mode=a;draft.cards=a==='custom'?s.starters.filter(c=>runCards(draft.pool).includes(c)):[];newDialog();return;
 case 'shuffle':draft.seed=currentSeed();draft.cards=shuffle(Math.random,runCards(draft.pool)).slice(0,3);newDialog(false,true);return;
 case 'select':{
  draft.seed=currentSeed();
  if(draft.mode==='draft'){
   if(!draft.seed||!starterOffers(draft.seed,draft.pool).includes(a))return;
   turnCarousel(starterOffers(draft.seed,draft.pool).indexOf(a));
   return;
  }else if(draft.cards.includes(a))draft.cards=draft.cards.filter(c=>c!==a);
  else if(draft.cards.length<3&&runCards(draft.pool).includes(a))draft.cards.push(a);
  newDialog(false,true);
  const choice=panel.querySelector('[data-do="select:'+a+'"]');
  choice?.focus?.({preventScroll:true});pressMark(choice);return;
 }
 case 'retry':confirmAction('Replay '+s.seed+'?','<p>Start week 1 with the same cards and seed. Your current run will be replaced.</p>','replay','Replay');return;
 case 'replay':{
  newRewards=[];const next=newRun(s.seed,s.starters,s.campaign?'cruise':s.trip,s.mode,s.unlocks,!!s.campaign,s.poolVersion);
  if(!s.signaturePartners)delete next.signaturePartners;
  s=next;goto('shop');return;
 }
 case 'start':{
  const seed=currentSeed()||freshSeed();
  if(validStarters(seed,draft.cards,draft.mode,draft.pool)){
   const c=draft.cards[0],origin=draft.mode==='draft'&&cardOrigin(panel,c);
   newRewards=[];
   s=newRun(seed,draft.cards,draft.trip,draft.mode,draft.pool,draft.campaign,draft.poolVersion);
   if(seed===draft.classicSeed)delete s.signaturePartners;
   goto('shop');dealWeek();pocketCard(c,origin);
  }
  return;
 }
 case 'tab':if(a==='index')openIndex();else goto(a);return;
 case 'index':if(!inGuide)openIndex(a==='draft');return;
 case 'index-page':if(tab==='index'&&['Cards','Vendors','Items'].includes(a)){indexPage=a;render(true)}return;
 case 'index-back':if(tab==='index')leaveIndex();return;
 case 'dismiss-unlocks':newRewards=[];render();return;
 case 'index-show':if(devBuild&&tab==='index'){showHidden=!showHidden;render()}return;
 case 'index-unlock':
  if(devBuild&&tab==='index')confirmAction('Unlock all?', '<p>Unlock every card and vendor for future runs in this developer save.</p>','index-grant','Unlock all');
  return;
 case 'index-grant':
  if(devBuild&&tab==='index'&&panel.open){
   close();try{collectRewards(rewardIds,false)}catch{stored=false;say('Unlocks available for this tab only')}
   render();
  }
  return;
 case 'pivot':
 case 'redirect':{
  if(inGuide||!canPivot(s))return;
  if(k==='pivot'&&a===undefined){pivotPicker();return}
  if(String(i)!==a||!cats[i]||i===s.cal[s.week-1].cat||!panel.open)return;
  if(k==='pivot'){confirmAction('Change to '+cats[i]+' week?','<p>This uses Pivot for the week. Your bonus stays at +'+s.cal[s.week-1].rate+' PT/CR.</p>','redirect:'+i,'Redirect');return}
  redirectPromo(s,i);filter='All';close();say(cats[i]+' week · Pivot used');break;
 }
 case 'wallet-all':goto('wallet',true);return;
 case 'offers':if(!inGuide&&s.phase==='shop')weeklyOffers(a==='cart');return;
 case 'loyal':showLoyalty(a);return;
 case 'dismiss':dismissFirstTip(a);return;
 case 'tabletips':tableTips.off=!tableTips.off;tableTips.seen=[];storeGuide();render();showMenu();return;
 case 'offer':close();filter=cats[i];render();app.querySelector('.aisles')?.scrollIntoView({block:'center'});return;
 case 'layout':layout=a;try{localStorage.setItem(storage+'-layout',layout)}catch{}browseShelf('.mode [aria-pressed=true]');return;
 case 'filter':filter=a;browseShelf('.aisles [aria-pressed=true]');return;
 case 'sort':priceOrder=priceOrder===0?1:priceOrder===1?-1:0;browseShelf('.price-sort');return;
 case 'card':viewCard(a);return;
 case 'sell-picker':sellPicker();return;
 case 'sell':saleDialog(a);return;
 case 'confirm-sale':
  if(inGuide||!panel.open||pendingSale!==a||!canSellCard(s,a))return;
  sellCard(s,a);close();blip(3,.14);say('Sold '+a+' · +'+cr(SALE_PRICE));break;
 case 'item':dealModal(i);return;
 case 'edit':if(!inGuide&&!locked()&&s.cart[i]&&String(i)===a)dealModal(s.cart[i].id,i);return;
 case 'perk':case 'discard':case 'apply-perk':case 'drop-perk':case 'use-perk':perkAction(k,a,b);return;
 case 'pocket-help':say('Tap a saved perk to discard it.');return;
 case 'toggle-perk':case 'perk-card':perkPayment(k,a,b);return;
 case 'choose':
  if(queued.dip===a)queued.dip=queued.card||s.wallet.find(c=>c!==a);
  queued.card=a;dealModal(queued.id,queued.i,true);blip(1,.045);return;
 case 'voucher':queued.v=!queued.v;dealModal(queued.id,queued.i,true);pressMark(panel.querySelector('[data-do="voucher"]'));return;
 case 'add':{
  let {id,card,v,i:pos}=queued;
  const payment={id,card,v};
  for(const t of ['free','fake','pair','scale','dip'])if(queued[t])payment[t]=queued[t];
  if(!card)return;
  if(inGuide){learn('add',id+'.'+pos+'.'+card);return}
  commitPayment(payment,pos,pos===-1?addOrigin():null);
  return;
 }
 case 'cart':cartDialog();return;
 case 'sidebar-remove':{
  if(inGuide||tab!=='shop'||locked()||panel.open||b!==undefined||!s.cart[i]||String(i)!==a)return;
  const cart=withoutLine(s,a);
  if(!cart){say('Remove the dependent purchase first.');return}
  const list=app.querySelector('.basketlist'),top=list?.scrollTop||0;
  const keyboard=document.activeElement?.matches('.sidebar-remove:focus-visible');
  const name=findDeal(s,s.cart[i].id).title;
  s.cart=cart;save();render();
  const next=app.querySelector('.basketlist');
  if(next)next.scrollTop=top;
  if(keyboard){
   const button=next?.querySelector('[data-do="sidebar-remove:'+Math.min(i,cart.length-1)+'"]')||app.querySelector('.carthead .link');
   button?.focus({preventScroll:true});
  }
  say('Removed '+name);return;
 }
 case 'undo-last':
 case 'remove':{
  if(inGuide||b!==undefined)return;
  const arg=k==='undo-last'?String(s.cart.length-1):a;
  const cart=withoutLine(s,arg);
  if(!cart){say('Remove the dependent purchase first.');return}
  s.cart=cart;save();render();cartDialog(true);
  focusAfterRemoval(panel,arg,cart.length);return;
 }
 case 'pay':
 case 'pay-anyway':{
  if(!s.cart.length||locked()||k==='pay-anyway'&&!panel.open)return;
  if(k==='pay'&&activePerk(s,'opportunity')&&!s.u.missed&&preview(s).next.u.missed){
   dialog('Give up Opportunity?',perkArt('opportunity')+'<p>Paying for items outside '+cats[s.cal[s.week-1].cat]+' cancels this week’s ×1.5 bonus.</p>',
    btn('cart','Review cart')+btn('pay-anyway','Pay anyway','yellow big'));return;
  }
  const x=checkout(s);s=x.next;save();render();playCheckout(x,()=>receipt(x));return
 }
 case 'exchange':{
  if(inGuide||locked()||s.u.converted)return;
  let v=Math.round(value(s));
  dialog('Points exchange',row('Available',pts(s.points))+'<div class="ticket"><h2>10,000 pts for '+cr(v)+'</h2>'+small('Instant spending credits · Once a week')+'</div>'+
  small('Base 1,500 credits'+(has(s,'Exchange')?' · Exchange +1,000':'')+(has(s,'Dividend')?' · Dividend +40%':''))+
  (s.points<10000?small('Earn another '+pts(10000-s.points)+' to exchange.'):'<p>This takes 10,000 points out of your trip balance.</p>'),btn('close','Cancel')+btn('convert','Exchange','yellow big',!canExchange(s)));return
 }
 case 'convert':
  if(inGuide||!panel.open||!canExchange(s))return;
  convertPoints(s);close();say('Received '+cr(Math.round(value(s)))+' · Exchange used this week');blip(3);break;
 case 'plan':
 case 'setpromo':{
  if(inGuide||String(i)!==a||!navigatorEligible(s,i))return;
  if(k==='plan'&&b===undefined){navigatorPicker(i);return}
  const cat=Number(b),p=s.cal[i];
  if(String(cat)!==b||!Number.isInteger(cat)||!cats[cat]||cat===p.cat)return;
  if(k==='plan'){
   confirmAction('Reserve week '+(i+1)+' with Navigator?',
    '<p>'+cats[p.cat]+' → '+cats[cat]+' · +'+p.rate+' PT/CR</p><b>Free · Uses your monthly reservation</b>',
    'setpromo:'+i+':'+cat,'Set promotion');return;
  }
  navigatorChoose(s,i,cat);close();say('Week '+(i+1)+' reserved · '+cats[cat]);break;
 }
 case 'buycal':
 case 'commitcal':{
  const j=Number(b),fee=calendarFee(s,a);
  if(inGuide||String(j)!==b||!calendarAllowed(s,a,j)||s[calendarUnit(a)]<fee)return;
  if(k==='buycal'&&a==='reveal'&&!fee){
   if(tab!=='cal'||panel.open)return;
   calendarBuy(s,a,j);blip(3);blip(6,.12,.1);say('Week '+(j+1)+' unlocked');break;
  }
  if(k==='commitcal'){
   if(!panel.open)return;
   calendarBuy(s,a,j);close();blip(3);
   say(a==='lock'?'Week '+(j+1)+' reserved':a==='reveal'?'Week '+(j+1)+' revealed':'Calendar updated');break;
  }
  if(a==='bias'){
   const odds=promotionOdds(s,j);
   const ratios=cats.map((name,i)=>row(name,odds.shares[i]+' / '+odds.total+' · '+chance(odds,i),i===j?'subtle':'')).join('');
   confirmAction('Favor '+cats[j]+'?', '<b>New odds per draw</b>'+ratios+
    small(influenceTiming()+(s.campaign?' Carries through Endless Vacation.':'')),'commitcal:bias:'+j,'Pay '+pts(fee));return;
  }
  const title=a==='reveal'?'Reveal week '+(j+1)+'?':a==='lock'?'Reserve week '+(j+1)+'?':'Reschedule promotions?';
  const description=a==='reveal'?'See this promotion early, even after rerolls.':a==='lock'?
   cats[s.cal[j].cat]+' +'+s.cal[j].rate+' PT/CR · Protected from rerolls. Uses your monthly reservation.':
   'Redraw all unreserved future weeks. Repeats possible.';
  confirmAction(title,'<p>'+description+'</p>','commitcal:'+a+':'+j,fee?'Pay '+(a==='reveal'?cr(fee):pts(fee)):'Reserve free');return;
 }
 case 'end':endModal();return;
 case 'vacation':
  if(inGuide||!canExtend(s))return;
  s=continueVacation(s);recordVacation();goto('shop');return;
 case 'retire':
  if(inGuide||!canExtend(s))return;
  confirmAction('Retire with your win?','<p>This closes Endless Vacation for this run. Your Passport, records and unlocks are safe.</p>','confirm-retire','Retire');return;
 case 'confirm-retire':
  if(inGuide||!panel.open||!canExtend(s))return;
  s.retired=true;goto('done');return;
 case 'continue':if(inGuide||!nextStop(s))return;s=continuePassport(s);goto('shop');return;
 case 'concierge':if(!inGuide)conciergePicker();return;
 case 'hold':
  if(inGuide||!panel.open||s.phase!=='upgrade'||!has(s,'Concierge'))return;
  holdDeal(s,a==='none'?null:i);close();break;
 case 'finish':{
  if(s.phase!=='shop'||s.cart.length)return;
  const bonus=weekReward(s);
  settleWeek();
  blip(4,.14);goto('shop');dealWeek();
  if(bonus.pts||bonus.cr)say([bonus.pts?'Opportunity +'+pts(bonus.pts):'',bonus.cr?'Capitalism +'+cr(bonus.cr):''].filter(Boolean).join(' · '));
  return;
 }
 case 'reveal':{
  if(inGuide||!canReveal(s))return;
  revealCard(s);shopFront=2;save();render();
  const revealed=app.querySelector('.shop-carousel [data-seat="2"]');
  revealed?.focus?.({preventScroll:true});
  turnOffer(revealed?.querySelector?.('.floating-card'));
  say('Revealed '+upgrades(s)[2].c);return;
 }
 case 'inspect-upgrade':{
  if(inGuide||s.phase!=='upgrade')return;
  const u=upgrades(s)[i];
  if(!u?.c)return;
  if(!u.sold&&canAffordUpgrade(s,u)){upgradeDialog(i);return}
  dialog(u.title,cardSheet(u.c,s)+(u.sold?small('Purchased this week.'):u.desc?small(u.desc):''),btn('close','Back to upgrades','big'));
  return;
 }
 case 'roll-perks':
  if(inGuide||tab!=='gift'||panel.open||!canRerollPerks(s))return;
  confirmAction('Reroll perks?', '<p>Replace unpurchased perks. Keep cards, purchases and Wallet Expansion.</p>'+
   row('Credits left',cr(s.credits-perkRerollFee(s)))+small('Each reroll costs 250 CR more. Resets next shop.'),
   'confirm-roll:'+perkRerollFee(s),'Reroll · '+cr(perkRerollFee(s)));return;
 case 'confirm-roll':
  if(inGuide||tab!=='gift'||!panel.open||i!==perkRerollFee(s)||!canRerollPerks(s))return;
  rerollPerks(s);close();blip(3,.14);say('Perks refreshed');break;
 case 'upgrade':upgradeDialog(i);return;
 case 'pick-upgrade':if(panel.open)upgradeDialog(i,b);return;
 case 'buy':{
  if(s.phase!=='upgrade'||!panel.open)return;
  const u=upgrades(s)[i];
  if(!u||u.sold||!canAffordUpgrade(s,u))return;
  const targets=upgradeTargets(s,u.t),target=targets?b:undefined;
  if(targets&&!targets.includes(target))return;
  if(u.c)acquired={card:u.c,origin:cardOrigin(app,u.c)};
  buyUpgrade(s,i,target);blip(3,.14);close();
  if(u.t==='expand'){
   save();render();blip(6,.20,.23);
   dialog('Wallet expanded','<div class="unfold" inert aria-hidden="true">'+walletPocket(preview(s),true)+'</div>'+
    '<b>Slot 6 is open</b><p>Your next card can go above the ID window. This pocket stays open for the rest of the run.</p>',
    btn('close','Back to upgrades','yellow big fit'));
   return;
  }
  say(u.title+' purchased');break;
 }
 case 'skip':confirmAction('Start week '+(s.week+1)+'?',row('Credits saved',cr(s.credits))+row('Payday',cr(income(s)))+row('Starting budget',cr(s.credits+income(s)))+'<p>Remaining offers expire when you leave.</p>','next','Start week '+(s.week+1));return;
 case 'next':advance(s);blip(3,.14);goto('shop');dealWeek();say('Week '+s.week+' · Payday +'+cr(income(s)));return;
 }
 save();render();
 purchaseFeedback(k,a,b);
 if(acquired)pocketCard(acquired.card,acquired.origin);
}
document.addEventListener('click',e=>{
 if(ignoreDragClick&&e.detail){ignoreDragClick=false;return}
 let button=e.target.closest('[data-do]');
 if(button&&!button.disabled){input(button.dataset.do);return}
 if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
});
