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
const pts=n=>money(n)+' pts',cr=n=>money(n)+' cr',color=c=>inks[c];
const chipcard=c=>'<i aria-hidden="true" class="cardicon" style="--color:'+color(c)+'">'+ic(cardMarks[c])+'</i>';
const paidCard=c=>'<span class="paid-card">'+chipcard(c)+cardName(c)+'</span>';
art.push('#cef8a0','#ffdf91','#ffa99a','#ffdda7','#9deaf4','#bde5ff','#c6baff','#7eeaf7','#afa8ee','#afffea');
const guestArt=[
 '<path fill="#5fcf70" d="M12 16Q0 16 4 5Q12 3 12 16M16 14Q10 1 20 3L22 14M19 17Q20 5 29 7Q30 19 19 17"/><circle cx="12" cy="14" r="5" fill="#ff7352"/><path fill="#e89849" d="M2 15H30L27 27H5Z"/><path stroke="#ffd877" d="M7 20H25M10 24H22"/>',
 '<rect x="6" y="8" width="20" height="21" rx="6" fill="#fa9c20"/><path fill="#ff7652" d="M6 4H26V10H6Z"/><path fill="#fffcd3" d="M6 14H26V24H6Z"/><path fill="#ffe166" d="M11 19L14 15H18L21 19L18 23H14Z"/>',
 '<path fill="#ffe064" d="M3 9Q15 0 29 9L16 29Z"/><path fill="#e48245" d="M2 8Q14-2 30 8L28 12Q15 5 4 12Z"/><g fill="#f55943" stroke-width="1.2"><circle cx="14" cy="14" r="3"/><circle cx="21" cy="13" r="2"/><circle cx="16" cy="21" r="2"/></g>',
 '<path fill="#e49537" d="M4 20Q0 4 10 6L16 14Q24-2 29 7L23 22Z"/><path fill="#ffbf54" d="M6 22Q6 6 17 8Q26 9 25 22Z"/><path fill="#db6e46" d="M2 17H30L26 28H6Z"/><path stroke="#fff3ad" d="M11 12L13 15M17 12L19 15M8 22H24"/>',
 '<path fill="#fff5c9" d="M6 12H26V26H6Z"/><path fill="#ed6465" d="M2 13L16 3L30 13Z"/><path fill="#82dbef" d="M10 17H14V21H10ZM19 17H23V26H19Z"/><path stroke="#2181bf" d="M2 28L10 26L18 29L30 26"/>',
 '<path fill="#fff" d="M9 28L13 12H19L24 28Z"/><path fill="#ff6856" d="M11 18H21L22 22H10ZM8 8L16 2L24 8Z"/><path fill="#ffe966" d="M11 8H21V13H11Z"/><path stroke="#1179aa" d="M4 28H28"/>',
 '<path fill="#443982" d="M2 11L26 5L30 21L6 27Z"/><path fill="#ffe084" d="M14 12A5 5 0 1 0 18 18Q11 18 14 12Z"/><path stroke="#fff" d="M21 10L22 13M23 17L24 20"/>',
 '<path fill="#fff" d="M3 14H11L19 5H23L19 14L29 15L26 20H7L3 10Z"/><path fill="#ff654f" d="M11 17L17 25H22L19 17Z"/><path stroke="#1374a7" d="M2 27H12M21 27H29"/>',
 '<rect x="2" y="7" width="28" height="18" rx="5" fill="#fe6a85"/><path fill="#7eecea" d="M10 9H22V23H10Z"/><path d="M4 16H8M6 14V18M26 14V15M26 18V19"/>',
 '<path fill="#7263d6" d="M11 2H21L24 30H8Z"/><rect x="6" y="7" width="20" height="18" rx="5" fill="#273359"/><path stroke="#a0f7bd" fill="none" d="M10 17H13L15 12L18 20L20 16H22"/>'
];
art.push('#f8e6ac','#ffaab5','#e7d8ff','#b4e8ff');
guestArt.push(
 '<path fill="#ffc055" d="M4 9 16 3 28 9V24L16 30 4 24Z"/><path fill="none" d="M4 9l12 6 12-6M16 15v15M10 6l12 6v6"/><path stroke="#a34f39" d="M8 16l4 2"/>',
 '<path fill="#ec9862" d="M8 4h16l3 24H5z"/><path fill="#fff4c4" d="M7 10h18v13H7z"/><ellipse cx="16" cy="16" rx="5" ry="4" fill="#906045"/><path d="M14 20l4-8"/>',
 '<path fill="#9b84ef" d="M4 28V12h6V7h6V3h6v9h6v16Z"/><path stroke="#fff4a3" d="M10 16v2m6-7v2m6 3v2M10 22v2m6-7v2m6 3v2"/>',
 '<path fill="#fff4de" d="M3 6h26v21H3z"/><path fill="#7790fc" d="M7 9h18v11H7z"/><path fill="none" d="M16 9v11"/><path fill="#ff9b52" d="M2 18h28v8H2z"/>'
);
const spr=id=>id>=16?symbol(guestArt[id-16],'guest-art'):'<i class="sprite" style="--x:'+(.44+(id%4)*33.04)+'%;--y:'+(.44+Math.floor(id/4)*33.04)+'%"></i>';
const thumb=id=>'<span class="thumb">'+spr(id%100)+'</span>';
function boostLines(c,x){
 if(!x)return [];
 const f=cards[c].family,lines=[];
 if(x.bonus[c])lines.push('+'+x.bonus[c]+' PT per CR from your card boost');
 if(x.rank[f]&&familyComplete(x,f))lines.push('+'+x.rank[f]+' PT per CR from '+f+' status');
 return lines;
}
// Between weeks the upcoming promotion is the one a new card can earn.
function seasonalWeek(x){
 const week=x.week+(x.phase==='upgrade'?1:0),promo=x.cal[week-1];
 return {week,category:cats[promo.cat],rate:promo.rate,left:SEASON_CAP-(x.phase==='upgrade'?0:x.u.season)};
}
const partnerNames=x=>partnersFor(x).map(merchName).join(' & ');
function cardTag(c,x=s){
 if(c==='Signature')return '4× '+partnerNames(x);
 if(c!=='Seasonal')return cards[c].tag;
 const {category,left}=seasonalWeek(x);
 return category+(left?' · 5 PT/CR':' · 5 PT/CR used');
}
function seasonalTerms(x){
 const {week,category,rate}=seasonalWeek(x);
 return {rate:'Week '+week+' · 5 PT per CR on '+category,effects:[
  'Applies to the first '+cr(SEASON_CAP)+' on Seasonal in the weekly promotion category. Other spending earns 2 PT per CR.',
  category+' week adds +'+rate+' PT/CR separately on the first '+cr(PROMO_CAP)+' across all cards.'
 ]};
}
// One block per rule lets long effects wrap independently on a phone.
function cardTerms(c,x,context=x||s){
 const {rate:base,effects}=c==='Seasonal'&&context?seasonalTerms(context):cards[c];
 const rate=c==='Vault'&&context?.expanded?base.replace('a full wallet','all six slots filled'):
  c==='Signature'&&context?'4 PT per CR at '+partnerNames(context):base;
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
  '<p>This erases your tutorial progress, current run, unlocks, passport and run history in this browser. Sound and layout return to their defaults.</p>'+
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
  for(const key of [storage,storage+'-recent',storage+'-mute',storage+'-layout',tripKey,unlockKey,legacyGuideKey,guideKey]){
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
 recent.unshift({...(s.vacation?{vacation:s.vacation}:{}),finishedGoal:s.finishedGoal,poolVersion:2,campaign:!!s.campaign,unlocks:s.unlocks||[],mode:s.mode,seed:s.seed,seededPartners:!!s.signaturePartners,trip:s.trip,starters:[...s.starters],totals,points:s.points,exchanges:s.log.filter(r=>r.kind==='Points exchange').length});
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
function loadSave(){try{let d=upgradePool(readStored(localStorage.getItem(storage)));if(d?.v===1&&/^[A-Z0-9-]{1,18}$/.test(d.seed)&&d.wallet.every(c=>runCards(d.unlocks).includes(c))){delete d.pins;if(d.signaturePartners)d.signaturePartners=drawPartners(d.seed);d.navigatorUsed??=false;d.mode=d.mode==='draft'&&d.starters?.length===1?'draft':'custom';d.revealWeek??=0;preview(d);return d}}catch{}return vacationDemo?islandDemo():{...newRun(freshSeed()),needsWallet:true}}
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
 const amounts=/([+−-]?\d[\d,]*(?:\.\d+)?k?\s+)?\b(cr|credits?(?!\s+cards?\b)|pts?|points?)\b/gi;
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
function close(){pendingSale=null;if(panel.open)panel.close();panel.innerHTML=''}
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
 return passportStrip(s)+'<div class="hero '+(s.trip==='resort'?'escape':'')+'">'+(s.vacation?vacationArt(s.vacation,'vista'):'')+'<div class="objective"><div class="row"><span class="week">Week '+s.week+' / 4</span><span class="display">Monthly goal</span></div><h1>'+dest.name+'</h1><div class="tracklabel"><b>'+money(s.points)+'</b> / '+pts(dest.goal)+'</div>'+progress(s.points,dest.goal)+'</div></div>'+overdraftHint(s)
}
const section=(text,other='')=>'<div class="section spread"><h2>'+text+'</h2>'+other+'</div>';
// Use the same cart-aware status for a peek, a single card and the full grid.
function walletStatus(c,cart){
 const x=cart.next;
 const held=!s.u.offers.includes(c)&&x.u.offers.includes(c);
 const offer=held?'Offer on #'+(offerPosition(cart.rows,c)+1)+' in cart':exclusive(c,x);
 const showProgress=x.phase!=='upgrade'||['Seasonal','Navigator','Trio','Reserve'].includes(c);
 return '<div class="card-status">'+(showProgress?cardProgress(c,x):'')+(offer?small(offer):'')+'</div>';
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
    '<span class="pocket-title"><i class="token"></i>'+cardName(c)+ic(cardMarks[c])+'</span>'+
    '<span class="pocket-rate">'+cardTag(c,x)+'</span></span></button></div>';
 }
 const slots=Array.from({length:5},(_,i)=>sleeve(i)).join('');
 const extra=s.expanded?'<div class="wallet-panel right-fold">'+
  (s.wallet[5]?sleeve(5):'<div class="wallet-sleeve"><span class="vacant-six">Slot 6 · Open</span></div>')+
  idPocket()+'</div>':'';
 const notes=s.wallet.map((c,i)=>
  '<div class="wallet-note'+(i===0?' current':'')+'">'+(mini?
   '<b>'+cardName(c)+'</b> · '+cardTag(c,x)+boostLines(c,x).map(small).join('')+walletStatus(c,cart):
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
 (n?miniCart(x):'<div class="empty">'+basket+'<h3>Your cart is empty</h3><p class="sub">Add a deal and choose a card to start earning points.</p></div>')+
 '<div class="gutter col divider">'+(n?row('Credits left',cr(x.next.credits))+feeReminder(x)+btn('cart','Review cart','yellow big fit'):'')+btn('end','End week '+s.week,'fit '+(n?'':'mint'),!!n)+'</div><div class="stripe"></div>'+walletMini(x)+'</aside>';
}
let layout=window.matchMedia?.('(max-width: 740px)').matches?'list':'grid';
try{const last=localStorage.getItem(storage+'-layout');if(['grid','list'].includes(last))layout=last}catch{}
const heart='<svg class="sigheart" viewBox="0 0 28 26" aria-hidden="true"><path fill="#7542ae" stroke="#321956" stroke-width="1.5" d="M14 24C-11 8 6-5 14 6C22-5 39 8 14 24Z"/><path fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" d="M16 9q-5-1.7-4.6 1.4c.3 2 5.5 1.1 5.1 3.7q-.4 2.8-5 1.1"/></svg>';
const isSig=(d,x=s)=>has(x,'Signature')&&partner(x,d.shop);
const sigLabel=(long=false)=>'<span class="siglabel" title="Signature partner" aria-label="Signature partner">'+heart+(long?'Signature partner':'')+'</span>';
const ptChip=n=>'<span class="unit points">'+n+'</span>';
function viewControl(){
 return '<div class="mode" role="group" aria-label="Weekly deals layout">'+['grid','list'].map(k=>'<button class="plain" aria-label="'+(k==='grid'?'Grid':'List')+' view" aria-pressed="'+(layout===k)+'" data-do="layout:'+k+'">'+ic(k)+'</button>').join('')+'</div>';
}
function stockLabel(n){
 return n?'<span class="stock-count'+(n===1?' last-unit':'')+'">'+n+' left</span>':'';
}
function product(d,x){
 const stock=findDeal(x.next,d.id).stock,afford=d.price<=spendingPower(x.next),feat=s.cal[s.week-1].cat===d.cat&&x.next.u.cap<PROMO_CAP;
 const matches=dealOffers(d,x.next);
 let t=!stock?(d.stock?'In cart':'Sold out'):feat?'+'+s.cal[s.week-1].rate+' pts/cr':'';
 const ribbon=t?'<span class="photoTag '+(!stock?'gone':'event')+'">'+t+'</span>':'';
 const buy=btn('item:'+d.id,stock&&afford?ic('plus')+'Add':stock?'View':d.stock?'In cart':'Sold',stock&&!afford?'view-only':'',!stock,'Choose '+d.title+', '+stock+' left');
 const tagPrice='<div class="row price">'+coin+money(d.price)+'</div>';
 const title=btn('item:'+d.id,'<h3>'+dealName(d)+'</h3>','plain itemtitle');
 const merchant='<div class="dealtext">'+merchantSign(d.shop)+(isSig(d)?sigLabel():'')+small((d.carried?'Held · ':'')+cats[d.cat])+'</div>';
 if(layout==='list')return '<article class="listing '+(!stock?'disabled':'')+'">'+
 btn('item:'+d.id,thumb(d.id),'plain listthumb',false,'Inspect '+d.title+', '+stock+' left')+
 '<div class="grow">'+title+'<div class="byline">'+merchant+stockLabel(stock)+'</div>'+(t?'<div class="listtag">'+ribbon+'</div>':'')+matches+'</div>'+
 '<div class="action">'+tagPrice+buy+'</div>'+'</article>';
 return '<article class="product '+(!stock?'disabled':'')+'">'+
 '<button data-do="item:'+d.id+'" aria-label="Inspect '+d.title+', '+stock+' left" class="plain photo '+([4,5,6,7].includes(d.img)?'scenic':'')+'" style="background-color:'+art[d.img]+'">'+spr(d.img)+ribbon+stockLabel(stock)+'</button>'+
 '<div class="body"><div class="byline">'+merchant+'</div>'+title+matches+
 '<div class="spread action">'+tagPrice+buy+'</div></div></article>';
}
function market(x){
 const filters=['All',...cats];
 let cal=s.cal[s.week-1],show=s.deals.filter(d=>filter==='All'||cats[d.cat]===filter);
 return '<div class="layout"><div class="grow"><div class="promo">'+ic('tag')+'<div class="grow"><b>'+cats[cal.cat]+' week · +'+cal.rate+' pts per credit</b>'+small(cr(PROMO_CAP-x.next.u.cap)+' of bonus spend left'+(s.cart.length?' after cart':''))+'</div>'+pivotAction()+btn('tab:cal','Calendar','link')+'</div>'+
 section('Weekly deals','<div class="row dealtools">'+viewControl()+btn('end','End week '+s.week,'mobileonly mint')+'</div>')+
 '<div class="filters">'+filters.map(t=>btn('filter:'+t,t,'chip '+(filter===t?'active':''))).join('')+'</div>'+
 '<div class="legend"><select class="mobile-filter" id="dealFilter" aria-label="Filter deals">'+
 filters.map(t=>'<option '+(t===filter?'selected ':'')+'value="'+t+'">'+(t==='All'?'All deals':t)+'</option>').join('')+
 '</select>'+btn('offers',ic('tag')+'Week guide','plain offer-link')+(has(s,'Signature')?btn('card:Signature',heart+'<span class="sig-long">Signature partners earn 4 pts/cr</span><span class="sig-short">Partners</span>','plain siglegend'):'')+'</div>'+
 loyaltyBoard(x)+firstRunTip('market')+
 (show.length?'<div class="'+(layout==='list'?'listgoods box':'goods')+'">'+show.map(d=>product(d,x)).join('')+'</div>':'<div class="box empty"><h3>No deals in this category</h3></div>')+'</div>'+side(x)+'</div>';
}
function plastic(c,teaser=true,x=s){
 let f=cards[c].family;
 return '<div class="plastic face-'+f+'" style="--color:'+color(c)+'">'+row('<span class="sticker">'+lettering(f,f)+'</span>',(c==='Signature'?'<span class="sigseal">'+heart+'</span>':ic(cardMarks[c])))+'<div class="token"></div><b>'+cardName(c)+'</b>'+(teaser?small(cardTag(c,x)):'')+'</div>'
}
function exclusive(c,x=s){
 const a=weeklyOffer(x,c);
 if(!a)return '';
 if(x.phase==='upgrade')return 'Weekly offer · +'+money(a.pts)+' PT available in week '+(x.week+1);
 return x.u.offers.includes(c)?'Offer used this week':'+'+money(a.pts)+' PT on your first purchase in '+cats[a.cat]+' this week'
}
function cardProgress(c,x=s){
 if(c==='Seasonal'){
  const {category,left}=seasonalWeek(x);
  return category+' · '+(left?cr(left)+' left at 5 PT/CR':'5 PT/CR used up');
 }
 const u=x.u;
 if(c==='Compound')return cr(interest(x))+' projected interest';
 if(c==='Overdraft')return cr(spendingPower(x))+' available incl. credit';
 if(c==='Concierge')return x.heldDeal!=null?'Item held':'Choose between weeks';
 if(c==='Ambassador')return 'Shared stamps active';
 if(c==='Pivot'){
  if(x.phase==='upgrade')return 'Ready next week';
  if(u.pivot)return 'Used this week';
  if(x.phase==='done'||x.log.some(r=>r.week===x.week&&r.card))return 'First purchase paid';
  return canPivot(x)?'Ready':'Empty cart first';
 }
 if(specialRates[c]){
  const available=x.deals.filter(d=>d.stock&&d.price<=spendingPower(x)&&specialRates[c](x,d,loyalty(x,d.shop),d.cat===x.cal[x.week-1].cat)>2);
  return x.phase==='shop'?available.length+' eligible deal'+(available.length===1?'':'s'):cards[c].tag;
 }
 return ({Reserve:cr(income(x))+' per week',Trio:u.diverse?'Monthly bonus used':Object.keys(u.marks).length+' / 3 categories this month',Signature:u.partner?'Extra stamp used':'Extra stamp ready',Companion:u.companion?'Multiplier used':'Multiplier ready',Navigator:navigatorStatus(x),Summit:u.summit?'Big purchase used':'6 pts/cr ready',Crown:u.crown?'Sequence used':Math.min(2,u.used.length)+' / 2 setup cards used'})[c]||(u.converted?'Exchanged this week':cr(Math.round(value(x)))+' per exchange');
}
function missingFamily(f){
 const available=runCards(s.unlocks).filter(c=>cards[c].family===f);
 return available.length===2?available.filter(c=>!has(s,c)).join(' and '):'two '+f+' cards';
}
function showWallet(){
 const cart=preview(s),after=cart.next;
 return section('My wallet · '+s.wallet.length+'/'+walletCapacity(s),exchangeButton('Exchange points','yellow'))+
 (s.cart.length?small('Progress includes reservations in your unpaid cart.'):'')+
 (walletExpanded?
  '<div class="wallet-tools">'+btn('tab:wallet',ic('wallet')+'Back to wallet','link')+'</div>'+
  '<div class="walletgrid">'+s.wallet.map(c=>walletItem(c,cart)).join('')+'</div>':
  '<div class="wallet-stage box">'+walletPocket(cart)+'</div>')+
 section('Merchant loyalty',tag('Once per month'))+
 '<p class="loyal-intro">Fill a stamp or spending target for a multiplier on the <b>next</b> purchase. Check each vendor for exceptions. Each merchant pays out once, even across different weeks.</p>'+
 '<div class="support">'+runShops(s).map(m=>merchantPass(cart,m)).join('')+'</div>'+
 section('Perks & terms')+'<div class="box gutter col">'+row('Weekly payday',cr(income(s)))+row('Gold vouchers',after.voucher+' available'+(s.voucher>after.voucher?' · '+(s.voucher-after.voucher)+' in cart':''))+Object.entries(s.rank).map(([k,n])=>row(lettering(k,k)+' status',familyComplete(s,k)?'+'+n+' pt/cr':'Paused · need '+missingFamily(k))).join('')+Object.entries(s.bonus).map(([k,n])=>row(cardName(k)+' boost',has(s,k)?'+'+n+' pt/cr':'Paused')).join('')+btn('index','Index · Cards, vendors & items')+'</div>'
}
function navigatorStatus(x){
 if(x.navigatorUsed)return 'Used this month';
 if(reservedWeek(x)>=0)return 'Reservation used on week '+(reservedWeek(x)+1);
 if(!has(x,'Navigator'))return 'Requires Navigator in your wallet';
 return x.cal.some((_,i)=>navigatorEligible(x,i))?'Choose a future promotion · 1 use left':'No future unreserved weeks';
}
function navigatorPicker(i){
 const p=s.cal[i];
 dialog('Week '+(i+1)+' promotion',
  '<b>Currently '+cats[p.cat]+' · +'+p.rate+' PT/CR</b><p>Choose a different category. Navigator keeps the rate and reserves the week for free.</p>'+
  cats.map((name,j)=>j===p.cat?'':btn('plan:'+i+':'+j,name,'fit big')).join(''),
  btn('close','Cancel'));
}
function calendar(){
 const buying=s.phase==='upgrade',reserved=reservedWeek(s),fee=t=>pts(calendarFee(s,t));
 const heading=buying?'Plan week '+(s.week+1):s.phase==='done'?'Month complete':'Week '+s.week+' of '+WEEKS;
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 const page='<div class="planner box"><div class="planner-head"><b>'+tripOf(s).name+'</b>'+heading+'</div>'+
  '<div class="day-grid day-labels">'+days.map(day=>'<b>'+day+'</b>').join('')+'</div>'+
  s.cal.map((p,i)=>{
   const week=i+1,closed=week<s.week||week===s.week&&s.phase!=='shop',current=week===s.week&&!closed;
   const visibleWeek=visible(s,i),reserve=calendarAllowed(s,'lock',i);
   const status=closed?'Closed':current?'This week':week===s.week+1?'Up next':'';
   const action=reserve?btn('buycal:lock:'+i,'Reserve · '+fee('lock'),'link',s.points<calendarFee(s,'lock'),'Reserve week '+week+' for '+fee('lock'))+
    (navigatorEligible(s,i)?btn('plan:'+i,'Choose promotion · Free','mint',false,'Choose promotion for week '+week):''):'';
   return '<div class="planner-week '+(closed?'closed':current?'current':'')+'">'+
    '<div class="day-grid" aria-hidden="true">'+days.map((_,j)=>'<span>'+(7*i+j+1)+'</span>').join('')+'</div>'+
    '<div class="planner-band tone-'+(visibleWeek?p.cat:'hidden')+'"><div class="grow">'+
    '<div class="week-label">Week '+week+(status?' · '+status:'')+(p.locked?' · Reserved':'')+'</div>'+
    '<b>'+(visibleWeek?cats[p.cat]+' · +'+p.rate+' PT/CR':'Reveals in week 2')+'</b></div>'+
    (action?'<div class="plan-actions">'+action+'</div>':'')+'</div></div>';
  }).join('')+'</div>';
 const note=reserved>=0?'Week '+(reserved+1)+' reserved · No reservations left':s.week===WEEKS?'Final week':'One reservation per month';
 const info='<div class="box gutter col"><h3>'+note+'</h3>'+
  '<p>All cards share the weekly bonus on the first '+cr(PROMO_CAP)+' spent in that category.'+
  (s.week<WEEKS?' Reserve a week to protect its category and rate from rerolls.':'')+'</p>'+
  pivotAction()+(has(s,'Navigator')||s.navigatorUsed?'<b class="row">'+ic('compass')+' Navigator · '+navigatorStatus(s)+'</b>':'')+
  (!buying&&s.week<WEEKS?small('Reroll and Market Influence open after you end week '+s.week+'.'):'')+'</div>';
 return section('Promotion calendar',s.phase==='shop'?btn('tab:shop','Back to market','link'):'')+
  '<div class="plan-layout">'+page+'<div class="col">'+info+(buying?calendarControls():'')+'</div></div>';
}
function calendarControls(){
 if(!s.cal.slice(s.week).some(p=>!p.locked))return small('All remaining promotions are reserved.');
 const bag=cats.length+3*s.weights.reduce((a,b)=>a+b,0);
 const disabled=(type,i)=>!calendarAllowed(s,type,i)||s.points<calendarFee(s,type);
 return '<div class="box gutter col"><h3>Reroll promotions</h3>'+
  '<p>Redraw every unreserved future week. Results can repeat.</p>'+
  btn('buycal:roll:0',ic('repeat')+'Reroll · '+pts(calendarFee(s,'roll'))+' ('+(2-s.u.rerolls)+' left)','yellow',disabled('roll'))+'</div>'+
  '<div class="box gutter col"><h3>Market Influence</h3>'+
  small(s.u.influenced?'Used this break · Current odds':'Spend '+pts(calendarFee(s,'bias'))+' to raise one category’s odds for future draws. Hidden weeks redraw now. Visible weeks change only on a reroll.')+
  cats.map((name,i)=>btn('buycal:bias:'+i,name+'<span>'+Math.round(100*(1+3*s.weights[i])/bag)+'%'+(s.u.influenced?'':' → '+Math.round(100*(4+3*s.weights[i])/(bag+3))+'%')+'</span>','odds',disabled('bias',i))).join('')+'</div>';
}
function calendarDetail(r){
 if(r.calendar==='pivot')return small(cats[r.fromCat]+' → '+cats[r.toCat]+' · +'+r.rate+' PT/CR · Free');
 if(r.calendar==='navigator')return small(cats[r.fromCat]+' → '+cats[r.toCat]+' · +'+r.rate+' PT/CR · Reserved for free');
 // First-release runs logged the amount and action, without separate fee fields.
 const type=r.calendar||(/^Reserved week /.test(r.kind)?'lock':r.kind==='Rescheduled promotions'?'roll':r.kind.endsWith(' influence')?'bias':null);
 if(!type)return '';
 const base=r.fullFee??calendarBase[type],saved=r.saved??(base+r.pts);
 return saved===base/4?small('Navigator · 25% off · saved '+pts(saved))+small('Regular fee '+pts(base)):'';
}
function ledger(){
 return section('Run ledger',btn('new','New run'))+(s.completed||[]).map(d=>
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
 btn('offers:cart',ic('tag')+'Week guide','plain offer-link')+
 (s.cart.length?feeReminder(x)+cartList(x.rows)+
 cartTotals(x):'<div class="empty">'+basket+'<h3>Cart is empty</h3>'+small('Choose a deal from the market.')+'</div>'),
 s.cart.length?btn('close','Keep shopping')+btn('pay','Pay '+cr(x.cost),'big yellow'):btn('tab:shop','Shop deals','yellow big')+btn('end','End week '+s.week),keep);
}
function receipt(x){
 const trip=checkoutTrip(x,false),left=trip.goal-s.points;
 const crossed=trip.crossing>=0;
 dialog(crossed?'Trip covered!':'Purchase complete','<div class="receipt col">'+
 (crossed?'<div class="'+(s.trip==='resort'?'island':'')+'">'+ticketArt(trip)+'</div>':'')+
 '<div class="receipt-bank">'+row('Total earned','<b class="total" id="added">+'+pts(x.total)+'</b>')+
 row('Credits left','<b>'+cr(s.credits)+'</b>')+row('Points balance','<b>'+pts(s.points)+'</b>')+progress(s.points,trip.goal)+
 small(left<=0?'Keep at least '+pts(trip.goal)+' through week 4 to book '+trip.name+'.':pts(left)+' to the trip.')+'</div>'+
 receiptStory(x)+firstRunTip('receipt')+
 (canExchange(s)?btn('exchange','Exchange 10k pts for '+cr(Math.round(value(s))),'link'):'')+
 '<div class="ticket col">'+x.rows.map((r,i)=>'<details class="details" style="--i:'+Math.min(i,5)+'" '+(x.rows.length<4?'open':'')+'><summary>'+row(dealName(r)+small(paidCard(r.card)),ptChip('+'+pts(r.pts)))+'</summary>'+breakdown(r)+'</details>').join('')+'</div></div>',
 btn('close','Shop more','big')+btn('end','End week '+s.week,'big mint'));
}
function endModal(){
 if(s.cart.length){cartDialog();return}
 const history=s.log.filter(r=>r.week===s.week),items=history.filter(r=>r.card);
 const last=s.week===4;
 confirmAction('End week '+s.week+'?',row('Purchases',items.length)+row('Net points this week',pts(history.reduce((a,b)=>a+b.pts,0)))+row('Credits remaining',cr(s.credits))+
 '<p class="subtle">'+(last?(s.points>=tripOf(s).goal?'Book '+tripOf(s).name+' for '+pts(tripOf(s).goal)+'.':pts(tripOf(s).goal-s.points)+' short. Ending this week will close the run.'):'Unspent credits roll over. This week’s stock and deals expire. Buy any upgrades you can afford or save for next week.')+'</p>','finish',last?(s.points>=tripOf(s).goal?'Book trip':'Finish run'):'See upgrades')
}
function revealSlot(){
 return btn('reveal','<span class="mystery-mark" aria-hidden="true">?</span><b>Reveal card</b>'+
  small('One free reveal each week')+small('4,000 PT to buy'),'mystery-slot',!canReveal(s));
}
function upgradeButton(u,i){
 if(u.sold)return '<div class="purchased">'+ic('check')+'Purchased</div>';
 const locked=upgradeTargets(s,u.t)?.length===0;
 const trade=u.c&&walletFull(s),affordable=canAffordUpgrade(s,u);
 const label=locked?(u.t==='rank'?'Need a pair':'All boosted'):!affordable?'Need':trade?'Trade':'Buy';
 const cost=u.unit==='credits'?cr(u.fee-(trade?SALE_PRICE:0)):pts(u.fee);
 return btn('upgrade:'+i,label+' · '+cost,'yellow big',locked||!affordable);
}
function cardOffer(u,i){
 const compact=btn('inspect-upgrade:'+i,chipcard(u.c)+'<b>'+u.c+'</b>'+small(cardTag(u.c))+
  '<span>Details</span>','plain compact-offer',false,'View '+u.c+' details');
 return '<article class="shopcard box col">'+(i===2?tag('Revealed this week','minty'):'')+
  cardSheet(u.c,s)+compact+'<p class="grow">'+(u.sold?'Purchased this week.':u.desc)+'</p>'+
  upgradeButton(u,i)+'</article>';
}
function upgradeView(){
 const week=s.week+1,next=s.cal[week-1],offers=upgrades(s);
 // The reveal inserts a card before the perks. Keep the original offer indices.
 const count=offers.filter(u=>u.c).length;
 const cardsRow=offers.slice(0,count).map(cardOffer).join('')+(count===2?revealSlot():'');
 const perks=offers.slice(count).map((u,i)=>
  '<article class="shopcard box col'+(u.t==='expand'?' expansion-deal':'')+'"><h3 class="row">'+ic(({mod:'plus',raise:'wallet',voucher:'gift',rank:'gem',expand:'wallet'})[u.t])+(u.t==='expand'?'Rare · ':'')+u.title+'</h3>'+
  '<p class="grow">'+(u.sold?'Purchased this week.':u.desc)+'</p>'+upgradeButton(u,count+i)+'</article>').join('');
 return '<section class="upgrade-intro"><h2>Week '+s.week+' Complete!</h2>'+
  '<p>Choose your upgrades for the next week</p>'+
  '<div class="promo">'+ic('tag')+'<b class="grow">Week '+week+' · '+cats[next.cat]+' +'+next.rate+' PT/CR on the first '+cr(PROMO_CAP)+'</b>'+
  btn('tab:cal',ic('cal')+'Plan promotions','link')+'</div></section>'+
  conciergeButton()+(canSellCard(s,s.wallet[0])?sellButton('shop-sell'):'')+
  firstRunTip('upgrade')+
  '<div class="layout upgrade-layout"><div class="upgrade-offers">'+
  '<div class="cardset" role="group" aria-label="Card offers">'+cardsRow+'</div>'+
  '<div class="cardset perk-set" role="group" aria-label="Other upgrades">'+perks+'</div></div>'+
  '<aside class="right box">'+walletMini()+'</aside></div>'+
  '<div class="shop-summary box gutter"><div aria-live="polite">'+
  '<h3>Week '+week+' budget · '+cr(s.credits+income(s))+'</h3>'+
  small(cr(s.credits)+' carried over + '+cr(income(s))+' payday')+'</div>'+
  btn('skip','Start Week '+week,'mint big')+'</div>';
}
// A selection previews the purchase. Only the confirmation commits it.
function upgradePicker(i,u,choices,target){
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
 let effect=u.t==='expand'?'Capacity changes from five to six cards.'+(has(s,'Vault')?' Vault needs all six slots filled for its bonus.':''):'';
 if(target){
  if(u.t==='rank')effect=heldFamily(s,cards[target].family).join(' and ')+' each earn +1 PT per CR.';
  else if(u.t==='mod')effect=target+' earns +1 PT per CR for the rest of this run.';
  else effect='Sell '+target+' for +'+cr(SALE_PRICE)+' and buy '+u.c+' for '+cost+'.';
 }
 const changes=u.c&&ready?saleEffects(target,next):'';
 const balance=row('Trip balance after',pts(next.points))+row('Credits left',cr(next.credits));
 const summary=ready?'<div class="ticket col" role="status">'+(effect?'<b>'+effect+'</b>':'')+changes+balance+
  row('Next payday',cr(income(next)))+row('Week '+(s.week+1)+' budget',cr(next.credits+income(next)))+'</div>':'';
 dialog(u.title,(u.c?cardSheet(u.c,s):'')+'<p>'+u.desc+'</p>'+
  (choices?upgradePicker(i,u,choices,target):'')+summary,
  btn('close','Cancel')+btn('buy:'+i+(target?':'+target:''),u.c&&choices?'Confirm trade':'Buy · '+cost,'yellow big upgrade-confirm',!ready),picking);
 if(picking)panel.querySelector('.upgrade-choice[aria-pressed="true"]')?.focus({preventScroll:true});
}
document.addEventListener('change',e=>{
 if(e.target.id==='dealFilter'){
  input('filter:'+e.target.value);
  $('dealFilter')?.focus({preventScroll:true});
 }
});
function recap(){
 const won=s.points>=tripOf(s).goal,tx=s.log.filter(r=>r.card),best=tx.slice().sort((a,b)=>b.pts-a.pts)[0],nets=s.cal.map((_,i)=>s.log.filter(r=>r.week===i+1).reduce((n,r)=>n+r.pts,0));
 return passportStrip(s)+'<div class="endcard box '+(s.trip==='resort'?'island':'')+'">'+(s.vacation?vacationArt(s.vacation,'scene'):'<div class="scene"></div>')+'<div class="gutter col">'+
 (won?ticketArt(tripOf(s),true):'')+
 '<div class="sticker">Week 4 · '+s.seed+'</div><h1>'+(won?tripOf(s).name+' booked!':s.vacation?'Vacation '+s.vacation+' ended':s.campaign?'Passport run ended':'The ship has sailed')+'</h1><div class="score">'+money(s.points)+' <span>/ '+pts(tripOf(s).goal)+'</span></div>'+
 '<p>'+(won?pts(s.points-tripOf(s).goal)+' above goal.'+(nextStop(s)?' All points reset at the next stop.':''):pts(tripOf(s).goal-s.points)+' short of the trip.')+'</p>'+connection()+'<h3>Net points per week</h3><div class="plots">'+nets.map((n,i)=>'<div class="plot">Week '+(i+1)+'<div><div style="width:'+Math.max(0,n)/Math.max(1,...nets)*100+'%"></div></div><b>'+money(n)+'</b></div>').join('')+'</div>'+
 (best?'<details class="details ticket"><summary>Best purchase · '+best.kind+' · +'+pts(best.pts)+'</summary>'+breakdown(best)+'</details>':'')+
 btn('passport',ic('gem')+'Trip passport','mint fit')+row(btn('tab:receipt','View ledger','link'),btn('recent','Last three runs','link'))+'<div class="row">'+btn('retry',s.campaign?'Restart passport':'Replay seed','grow big')+btn('new','New run',nextStop(s)?'grow big':'grow big yellow')+'</div></div></div>'
}
function welcomePage(){
 return '<main class="page"><div class="hero"><div class="objective"><h1 class="brand">'+wordmark+'</h1><p>Pick a trip and build your wallet.</p></div></div>'+
   '<div class="row gutter">'+btn('new','New run','yellow big')+btn('learn:options','Tutorial','big')+btn('index','Index','big')+'</div></main>';
}
function render(top=false){
 cancelCardDrag();
 if(tab==='index'){
  app.innerHTML=collectionIndex();markCurrencies(app);if(top)window.scrollTo(0,0);return;
 }
 if(s.needsWallet){
  app.innerHTML=welcomePage();newDialog(true);return;
 }
 if(s.phase==='upgrade'&&tab==='shop')tab='gift';
 if(s.phase==='done'&&tab==='shop')tab='done';
 const projecting=s.cart.length>0&&tab==='shop';
 let header='<header class="header"><div class="bar page row">'+btn('tab:shop',wordmark,'brand plain')+nav()+
 '<div class="bank"><div class="metric">'+coin+'<div><b>'+money(projecting?preview(s).next.credits:s.credits)+'</b>'+small(projecting?'After cart':'Credits')+'</div></div><div class="metric">'+star+'<div><b>'+money(s.points)+'</b>'+small(s.phase==='done'?'Final pts':'Points')+'</div></div></div>'+btn('menu',ic('menu'),'ghost',false,'Game menu')+'</div></header>';
 let page=tab==='shop'?market(preview(s)):tab==='cal'?calendar():tab==='wallet'?showWallet():tab==='receipt'?ledger():tab==='gift'?upgradeView():recap();
 app.innerHTML=header+'<main class="page">'+(vacationDemo?'<div class="vacation-strip">Playtest · Separate save · Simulated start</div>':'')+unlockNotice()+(tab==='shop'?hero():'')+
 (s.phase!=='shop'&&tab!=='done'&&tab!=='gift'?'<div style="margin-bottom:18px">'+btn('tab:shop',s.phase==='done'?'Run results':'Return to upgrades','yellow')+'</div>':'')+page+
 '<div class="foot"><span>Swipe &amp; Scheme · '+(s.mode==='draft'?'Draft':'Custom')+' · Seed '+s.seed+'</span>'+btn('learn:options','Tutorial','link')+btn('help','How to play','link')+btn('new','New run','link')+'</div>'+(!stored?'<div class="warn">Browser storage unavailable. Keep this tab open to keep your run.</div>':'')+'</main>'+nav(true);
 markCurrencies(app);if(top)window.scrollTo(0,0)
}
function help(){
 dialog('How to play','<div class="help col"><h3>Book your trip</h3><p>Finish week 4 with '+pts(tripOf(s).goal)+' for '+tripOf(s).name+'. You get 5,000 credits each week plus perks. Unspent credits carry over.</p>'+
 '<h3>Build your wallet</h3><p>Pick one of three cards to start. Build your wallet between weeks or invest in your starter. Drag a card out of your wallet between weeks or tap it to sell for '+cr(SALE_PRICE)+'. Keep at least one card. At capacity, a replacement includes the same sale credit. After World Tour, a rare Wallet Expansion can open a sixth slot for 20,000 PT until the run ends. Custom Mode lets you pick any three. After each of weeks 1–3, reveal one extra card for free. It costs 4,000 PT to buy.</p>'+
 '<h3>Travel the Passport</h3><p>Win all five stops in order. Finish week 4 above or at the goal. Your credits, wallet, boosts, family status and vouchers carry over. New stops reset points, loyalty, payday raises and monthly effects. Unlocks join your next run.</p><h3>Endless Vacation</h3><p>After booking all five trips, retire or keep going for a personal best. Vacation 6 starts at '+pts(vacationTrip(6).goal)+'. Each new goal increases by 20,000 PT more than the last increase.</p>'+
 '<h3>Upgrade your cards</h3><p>Each card can get Card boost once per run. Family status applies to every card in the family while you hold at least two.</p>'+
 '<h3>Choose a card</h3><p>Tap a deal, then a card. Only the selected card earns points. A rate of 4 pts/cr means 4 points per credit. Signature draws two stamp merchants for the month. Look for hearts on their deals.</p>'+
 '<h3>Earn bonus points</h3><p>A +2 promo adds 2 points per credit to the card rate. A card that earns 3 pts per credit earns 5 points per credit during that promo. Only the first 2,000 credits in the weekly promotion category qualify each week, across all cards.</p>'+
 (hasWeeklyOffer(s)?'<p>A colored ticket marks a <b>weekly card offer</b>. Pay with the named card for its first purchase in that category this week to earn the bonus.</p>':'')+
 '<h3>Use loyalty once per merchant</h3><p>Each purchase earns a stamp. Some vendors use spending or matching items instead. Standard rewards double your next purchase there, bonuses included. Check progress in Wallet.</p>'+
 '<h3>Plan as you shop</h3><p>Items pay in the order you add them. Check each row’s effects, then pay to discover the points. Open a receipt or ledger entry for the math. Edit a payment in place or remove any unpaid item. Loyalty and gold vouchers multiply your points after bonuses.</p>'+
 '<h3>Plan ahead</h3><p>Pay as many carts as you can afford. Between weeks you can buy each offer once or keep your balance. Stock expires each week. Navigator reveals all four promotions. Reserve one week per month. Navigator can use that reservation to change a future category for free. Reroll and Market Influence open between weeks. Rates stay fixed and deals remain a surprise.</p></div>',btn('close','Got it','big yellow'))
}
function setupWallet(trip='passport',prior){
 const campaign=prior?!!prior.campaign:trip==='passport';
 if(campaign)trip='cruise';
 const mode=prior&&prior.starters.length===3?'custom':'draft';
 draft={campaign,pool:prior?prior.unlocks||[]:[...unlocked],poolFromHistory:!!prior,seed:prior?.seed||freshSeed(),classicSeed:prior&&!prior.seededPartners?prior.seed:null,trip,mode,cards:prior?[...prior.starters]:[]};
 newDialog();
}
function starterButtons(){
 const custom=draft.mode==='custom';
 if(!custom&&!draft.seed)return small('Enter a seed or tap Randomize to deal three cards.');
 const opening=draft.seed?{week:1,signaturePartners:draft.seed===draft.classicSeed?classicPartners:drawPartners(draft.seed),cal:[forecast({seed:draft.seed,weights:cats.map(()=>0),roll:0},0)],u:{season:0}}:null;
 return (custom?runCards(draft.pool):starterOffers(draft.seed,draft.pool)).map(c=>{
  const picked=draft.cards.includes(c);
  return btn('select:'+c,chipcard(c)+'<div class="grow">'+cardName(c,true)+cardTerms(c,undefined,opening)+'</div>'+
   ic(picked?'check':'plus'),'payopt '+(picked?'active':''),custom&&!picked&&draft.cards.length===3);
 }).join('');
}
function refreshDraft(){
 draft.seed=currentSeed();
 const custom=draft.mode==='custom';
 if(!custom)draft.cards=[];
 const choices=$('starter-options');
 choices.innerHTML=starterButtons();markCurrencies(choices);
 panel.querySelector('[data-do="start"]').disabled=!draft.seed||!custom||draft.cards.length!==3;
}
document.addEventListener('input',e=>{if(e.target.id==='seed')refreshDraft()});
function newDialog(reset=false,keep=false){
 if(reset)return setupWallet();
 const {mode,seed,cards:chosen}=draft,custom=mode==='custom';
 const config='<div class="draft-modes">'+btn('mode:draft','Wallet draft',custom?'':'mint',!custom)+btn('mode:custom','Custom Mode',custom?'mint':'',custom)+'</div>'+
  draftRoutes()+row('<b>Run seed</b>',btn('random',ic('repeat')+'Randomize','link'))+
  '<input aria-label="Run seed" id="seed" autocomplete="off" maxlength="18" value="'+seed+'">';
 const title=custom?'Choose any three · '+chosen.length+'/3':'Pick one of three';
 const hint=custom?'Tap a selected card to free a slot.':'Start with one card. Buy more cards or upgrades between weeks.';
 const replace=s.needsWallet?'':'<small>Starting a run replaces your current run.</small>';
 dialog('<span class="brand draft-brand">'+wordmark+'</span>',row(small(devBuild?'New run · Developer save':'New run'),btn('index:draft',ic('index')+'Index','link'))+config+row('<h3>'+title+'</h3>',custom?btn('shuffle','Deal three','link'):'')+
  small(hint)+'<div id="starter-options" class="col">'+starterButtons()+'</div>'+replace,
  btn('close','Cancel')+btn('start',draft.campaign?'Start passport':'Start month','yellow big',chosen.length!==(custom?3:1)),keep);
}
let walletExpanded=false;
function goto(t,expanded=false){close();walletExpanded=expanded;tab=t;filter='All';save();render(true)}
function showMenu(){
 dialog('Game menu','<div class="row">'+logo+'<div><h3>Swipe &amp; Scheme</h3>'+small('Week '+s.week+' · Seed '+s.seed)+'</div></div>'+btn('learn:options',ic('list')+'Play tutorial','yellow big')+btn('help',ic('info')+'How to play')+btn('passport',ic('gem')+'Trip passport')+(recent.length?'':btn('tabletips',tableTips.off?'Turn on first-run tips':'Turn off first-run tips'))+btn('index',ic('index')+'Index · Cards, vendors & items')+btn('recent','Last three runs')+btn('sound',ic('sound')+'Sound '+(muted?'off':'on'))+btn('retry','Restart this seed')+btn('new','New run & starter cards')+small(stored?'Progress saves on this device.':'Browser saving is unavailable.')+btn('about','About')+resetButton)
}
function input(action){
 if(checkoutPlaying){if(action==='skip-show')endCheckout();return}
 if(action==='tip-next'||action==='tip-skip'){stepTip(action==='tip-skip');return}
 if(action==='tips'){toggleTips();return}
 let [k,a,b]=action.split(':'),i=Number(a);
 if(['add','choose','voucher'].includes(k)){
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
 case 'sound':muted=!muted;try{localStorage.setItem(storage+'-mute',muted?'1':'0')}catch{}blip();showMenu();return;
 case 'recent':pastRuns();return;
 case 'passport':passport();return;
 case 'destination':setupWallet(a);return;
 case 'route':draft.seed=currentSeed();draft.campaign=a==='passport';draft.trip=draft.campaign?'cruise':a;newDialog(false,true);return;
 case 'practice':setupWallet(recent[i].trip||'cruise',recent[i]);return;
 case 'random':$('seed').value=freshSeed();refreshDraft();return;
 case 'new':setupWallet();return;
 case 'mode':
  draft.seed=currentSeed();draft.mode=a;draft.cards=a==='custom'?s.starters.filter(c=>runCards(draft.pool).includes(c)):[];newDialog();return;
 case 'shuffle':draft.seed=currentSeed();draft.cards=shuffle(Math.random,runCards(draft.pool)).slice(0,3);newDialog(false,true);return;
 case 'select':{
  draft.seed=currentSeed();
  if(draft.mode==='draft'){
   if(!draft.seed||!starterOffers(draft.seed,draft.pool).includes(a))return;
   draft.cards=[a];
  }else if(draft.cards.includes(a))draft.cards=draft.cards.filter(c=>c!==a);
  else if(draft.cards.length<3&&runCards(draft.pool).includes(a))draft.cards.push(a);
  newDialog(false,true);return;
 }
 case 'retry':confirmAction('Replay '+s.seed+'?','<p>Start week 1 with the same cards and seed. Your current run will be replaced.</p>','replay','Replay');return;
 case 'replay':{
  newRewards=[];const next=newRun(s.seed,s.starters,s.campaign?'cruise':s.trip,s.mode,s.unlocks,!!s.campaign);
  if(!s.signaturePartners)delete next.signaturePartners;
  s=next;goto('shop');return;
 }
 case 'start':{
  const seed=currentSeed()||freshSeed();
  if(validStarters(seed,draft.cards,draft.mode,draft.pool)){newRewards=[];s=newRun(seed,draft.cards,draft.trip,draft.mode,draft.pool,draft.campaign);if(seed===draft.classicSeed)delete s.signaturePartners;goto('shop')}return;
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
 case 'offer':close();filter=cats[i];render();app.querySelector('.legend')?.scrollIntoView({block:'center'});return;
 case 'layout':layout=a;try{localStorage.setItem(storage+'-layout',layout)}catch{}render();return;
 case 'filter':filter=a;render();return;
 case 'card':viewCard(a);return;
 case 'sell-picker':sellPicker();return;
 case 'sell':saleDialog(a);return;
 case 'confirm-sale':
  if(inGuide||!panel.open||pendingSale!==a||!canSellCard(s,a))return;
  sellCard(s,a);close();blip(3,.14);say('Sold '+a+' · +'+cr(SALE_PRICE));break;
 case 'item':dealModal(i);return;
 case 'edit':if(!inGuide&&!locked()&&s.cart[i]&&String(i)===a)dealModal(s.cart[i].id,i);return;
 case 'choose':queued.card=a;dealModal(queued.id,queued.i,true);return;
 case 'voucher':queued.v=!queued.v;dealModal(queued.id,queued.i,true);return;
 case 'add':{
  let {id,card,v,i:pos}=queued;
  const payment={id,card,v};
  if(!card)return;
  if(inGuide){learn('add',id+'.'+pos+'.'+card);return}
  let lines=s.cart.slice();
  if(pos===-1)lines.push(payment);
  else if(lines[pos]?.id===id)lines[pos]=payment;
  else return;
  const cart=preview(s,lines),origin=pos===-1?addOrigin():null;
  s.cart=lines;close();render();save();
  if(pos===-1)cartAdded(cart,origin);
  else{blip(2);cartDialog()}
  return;
 }
 case 'cart':cartDialog();return;
 case 'undo-last':
 case 'remove':{
  if(inGuide||b!==undefined)return;
  const arg=k==='undo-last'?String(s.cart.length-1):a;
  const cart=withoutLine(s,arg);
  if(!cart)return;
  s.cart=cart;save();render();cartDialog(true);
  focusAfterRemoval(panel,arg,cart.length);return;
 }
 case 'pay':{
  if(!s.cart.length||locked())return;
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
   confirmAction('Set week '+(i+1)+' to '+cats[cat]+'?',
    '<p>Replace '+cats[p.cat]+'. Keep +'+p.rate+' PT/CR and reserve this week. Deals are still a surprise.</p><b>Navigator · Free · Uses your one reservation this month</b>',
    'setpromo:'+i+':'+cat,'Set promotion');return;
  }
  navigatorChoose(s,i,cat);close();say('Week '+(i+1)+' reserved · '+cats[cat]);break;
 }
 case 'buycal':{
  const j=Number(b),fee=calendarFee(s,a);
  if(inGuide||b===undefined||!calendarAllowed(s,a,j)||s.points<fee)return;
  let den=5+3*s.weights.reduce((a,b)=>a+b,0);
  confirmAction(a==='lock'?'Reserve week '+(j+1)+'?':a==='bias'?'Favor '+cats[j]+'?':'Reschedule promotions?',
  '<p>'+(a==='lock'?'Keep this promotion through all rerolls. This uses your only reservation this month.':a==='bias'?'Odds rise to '+Math.round(100*(4+3*s.weights[j])/(den+3))+'% per draw. Hidden offers redraw now. Visible offers stay until rerolled.':'Replace all unlocked future offers. A new draw may repeat a category.')+'</p>','commitcal:'+a+':'+j,'Pay '+pts(fee));return
 }
 case 'commitcal':
  if(inGuide||b===undefined||!calendarAllowed(s,a,Number(b))||s.points<calendarFee(s,a))return;
  calendarBuy(s,a,Number(b));close();say('Calendar updated');blip(3);break;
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
 case 'finish':end(s);if(s.phase==='done')recordRun();blip(4,.14);goto('shop');return;
 case 'reveal':
  if(inGuide||!canReveal(s))return;
  revealCard(s);save();render();
  app.querySelector('[data-do="upgrade:2"]')?.closest?.('.shopcard')?.scrollIntoView({block:'center'});
  say('Revealed '+upgrades(s)[2].c);return;
 case 'inspect-upgrade':{
  if(inGuide||s.phase!=='upgrade')return;
  const u=upgrades(s)[i];
  if(!u?.c)return;
  if(!u.sold&&canAffordUpgrade(s,u)){upgradeDialog(i);return}
  dialog(u.title,cardSheet(u.c,s)+small(u.sold?'Purchased this week.':u.desc),btn('close','Back to upgrades','big'));
  return;
 }
 case 'upgrade':upgradeDialog(i);return;
 case 'pick-upgrade':if(panel.open)upgradeDialog(i,b);return;
 case 'buy':{
  if(s.phase!=='upgrade'||!panel.open)return;
  const u=upgrades(s)[i];
  if(!u||u.sold||!canAffordUpgrade(s,u))return;
  const targets=upgradeTargets(s,u.t),target=targets?b:undefined;
  if(targets&&!targets.includes(target))return;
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
 case 'next':advance(s);blip(3,.14);goto('shop');say('Week '+s.week+' · Payday +'+cr(income(s)));return;
 }
 save();render();
}
document.addEventListener('click',e=>{
 if(ignoreDragClick&&e.detail){ignoreDragClick=false;return}
 let button=e.target.closest('[data-do]');
 if(button&&!button.disabled){input(button.dataset.do);return}
 if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
});
