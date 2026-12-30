// The atlas is arranged by family, independent of collection / unlock order.
const emblemOrder=[
 'Reserve','Trio','Pocket','Daybreak','Mosaic','Keystone','Compound',
 'Exchange','Dividend','Echo','Flux','Relay','Orbit','Overdraft',
 'Signature','Companion','Scout','Regular','Patron','Jubilee','Ambassador',
 'Seasonal','Navigator','Eclipse','Afterglow','Pivot','Equinox','Concierge',
 'Summit','Crown','Crest','Vista','Vault','Zenith'
];
const perkOrder=['raise','rank','mod','voucher','bogo','scale','another','fake','capitalism','opportunity','restock','dip','spree','expand'];
function badgeArt(name,n,cols,rows){
 return '<i aria-hidden="true" class="'+name+'" style="background-position:'+(n%cols*100/(cols-1))+'% '+Math.floor(n/cols)*100/(rows-1)+'%"></i>';
}
const emblem=c=>badgeArt('emblem',emblemOrder.indexOf(c),7,5);
const perkArt=t=>badgeArt('perk-art',perkOrder.indexOf(t),4,4);
const perkName=t=>t==='voucher'?'Gold voucher':perkDefs[t].title;
const pocketList=x=>[...(x.pocket||[]),...Array(x.voucher||0).fill('voucher')];

// Full-size card faces share a family engraving. Shift its geometry for each
// design and print the card's existing symbol into the same ink.
function cardPrint(c){
 const family=cards[c].family,n=emblemOrder.indexOf(c)%7;
 const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
 const lines=d=>'<path d="'+d+'"/>';
 const band=(count,draw)=>lines(repeat(count,draw));
 let engraving='';
 switch(family){
 case 'Foundation': // Terraced hills
  engraving=band(31,i=>{
   const y=i*10-55;
   return 'M-5 '+y+'C'+(70+n*8)+' '+(y-98+i*3)+' '+(155+n*6)+' '+(y+100-i*2)+' 330 '+(y-46);
  });
  break;
 case 'Cycle': // Interwoven ribbons
  engraving=band(23,i=>'M-10 '+(i*9-3)+'C94 '+(235-n*12-i*3)+' 182 '+(-95+n*10+i*6)+' 330 '+(80+i*6))+
   band(13,i=>'M-10 '+(94+i*6)+'Q146 '+(180+n*9-i*9)+' 330 '+(-65+i*10));
  break;
 case 'Affinity': // Guilloché rosette
  engraving=repeat(20,i=>'<ellipse cx="0" cy="0" rx="'+(118+n*5)+'" ry="'+(47+n*3)+'" transform="translate(149 85) rotate('+(i*9+n)+')"/>');
  break;
 case 'Solstice': // Solar halo and fine rays
  engraving='<g transform="translate('+(198+n*6)+' '+(102-n*4)+')">'+
   repeat(4,i=>'<circle r="'+(51+i*17)+'"/>')+
   band(72,i=>{
    const rad=(i*5+n)*Math.PI/180,x=Math.round(300*Math.cos(rad)),y=Math.round(300*Math.sin(rad));
    const start=(i%3?68:51)/300;
    return 'M'+Math.round(x*start)+' '+Math.round(y*start)+'L'+x+' '+y;
   })+'</g>';
  break;
 case 'Pinnacle': // Stepped gold facets
  engraving=band(15,i=>{
   const x=58+n*12+i*16;
   return 'M'+(x-210)+' 210L'+x+' 0l210 210';
  })+band(7,i=>'M'+(159+n*12+i*18)+' -10l-112 112 112 112');
  break;
 }
 return '<span aria-hidden="true" class="card-print"><svg viewBox="0 0 320 200" preserveAspectRatio="none">'+engraving+'</svg>'+emblem(c)+'</span>';
}

function perkStrip(x){
 if(s.poolVersion<5)return '';
 const active=s.phase==='upgrade'?s.nextPerks:s.phase==='shop'?s.u.active:[];
 const items=pocketList(x),chips=items.map(t=>btn('perk:'+t,perkArt(t)+perkName(t),'pocket-use')).join('');
 const text={
  opportunity:s.u.missed?'Missed':x.u.missed?'At risk':pts(weekReward(s).pts)+' pending',
  capitalism:x.credits<0?'In debt':x.credits<100?'+'+cr(weekReward(x).cr):'Finish under 100 CR',
  spree:x.u.chain?'×'+(1+(x.u.chain.length-1)*.25)+' · '+x.u.chain.map(i=>categoryMark(i)).join(''):'Switch categories'
 };
 const effects=(active||[]).map(t=>btn('perk:'+t,perkArt(t)+'<span>'+perkName(t)+
  small(s.phase==='upgrade'?'Next week':text[t])+'</span>','pocket-use weekly')).join('');
 return !chips&&!effects&&s.phase!=='upgrade'?'':'<div class="perk-strip box">'+
  (chips||s.phase==='upgrade'?'<b>Saved · '+items.length+'/2</b>'+chips:'')+effects+'</div>';
}
function inspectPerk(t){
 const owned=pocketList(preview(s).next).includes(t);
 const weekly=perkDefs[t]?.week;
 if(!owned&&!(weekly&&(s.phase==='upgrade'?s.nextPerks:s.u.active)?.includes(t)))return;
 let options='';
 const direct=t==='another'||t==='restock';
 if(direct&&s.phase==='shop'&&!s.cart.length){
  options=t==='another'?Object.keys(s.loyal).filter(m=>s.loyal[m].spent).map(m=>
   btn('apply-perk:'+t+':'+m,merchName(m)+' · Reset','fit')).join(''):
   s.deals.filter(d=>d.stock<d.initial).map(d=>btn('apply-perk:'+t+':'+d.id,thumb(d.id)+dealName(d)+' · '+d.stock+' → '+d.initial,'fit')).join('');
  if(!options)options=small(t==='another'?'No redeemed rewards yet.':'All items are fully stocked.');
 }
 const hint=weekly?'':direct?(s.phase!=='shop'?'Use during shopping.':s.cart.length?'Finish your cart first.':''):'Choose an item in the market, then apply before adding it.';
 dialog(perkName(t),'<div class="perk-detail">'+perkArt(t)+'<b>'+(perkDefs[t]?.desc||'×1.5 on one purchase.')+'</b></div>'+
  small(hint)+'<div class="col">'+options+'</div>',
  (owned&&!s.cart.length?btn('discard:'+t,'Discard','link danger'):'')+btn('close','Back','yellow'));
}
function perkAction(k,t,b){
 if(inGuide||!['upgrade','shop'].includes(s.phase))return;
 if(k==='perk')return inspectPerk(t);
 if(!panel.open||s.cart.length||!pocketList(s).includes(t))return;
 if(k==='discard')return confirmAction('Discard '+perkName(t)+'?','Free a pocket slot. No refund.','drop-perk:'+t,'Discard');
 const target=t==='restock'?Number(b):b;
 if(k==='apply-perk'){
  const label=t==='restock'?findDeal(s,target)?.title:merchName(target);
  if(!label)return;
  return confirmAction(perkName(t)+' · '+label+'?',perkDefs[t].desc,'use-perk:'+t+':'+b,'Use perk');
 }
 if(k==='use-perk'&&b===undefined)return;
 try{usePerk(s,t,k==='drop-perk'?undefined:target)}catch{return}
 close();save();render();blip(4);say(perkName(t)+(k==='drop-perk'?' discarded':' used'));
}
function paymentPerks(state,d){
 if(inGuide||queued.free)return '';
 const available=(state.pocket||[]).slice();
 for(const [i,a] of state.cart.entries()){
  if(i===queued.i)continue;
  for(const t of ['scale','fake','dip','bogo'])if(t==='bogo'?a.free:a[t]){
   const j=available.indexOf(t);if(j>=0)available.splice(j,1);
  }
 }
 const choices=queued.i>=0?[]:[...new Set(available)].filter(t=>['scale','fake','dip','bogo'].includes(t));
 const buttons=choices.map(t=>{
  const on=t==='bogo'?queued.pair:queued[t];
  const reason=t==='bogo'?(d.stock<2?'Need 2':queued.fake||queued.scale?'Full price only':''):
   t==='scale'?(d.stock<2?'Need 2':queued.fake||queued.pair?'No other discount':''):
   t==='fake'&&(queued.scale||queued.pair)?'No other discount':
   t==='dip'&&state.wallet.length<2?'Need 2 cards':'';
  return btn('toggle-perk:'+t,perkArt(t)+(on?'✓ ':'')+perkName(t)+(reason?' · '+reason:''),'pocket-use'+(on?' mint':''),!!reason);
 }).join('');
 const pick=(t,label,selected,choices)=>'<b>'+label+'</b><div class="perk-pick">'+choices.map(c=>
  btn('perk-card:'+t+':'+c,emblem(c)+c,selected===c?'mint':'')).join('')+'</div>';
 return (buttons?'<div class="perk-pick">'+buttons+'</div>':'')+
  (queued.pair&&queued.i<0?pick('copy','Free copy · 0 CR',queued.copy,state.wallet):'')+
  (queued.dip?pick('dip','Second card',queued.dip,state.wallet.filter(c=>c!==queued.card)):'');
}
function perkPayment(k,t,card){
 if(!queued||!panel.open||inGuide||queued.free)return;
 const d=findDeal(preview(s,s.cart.slice(0,queued.i<0?s.cart.length:queued.i)).next,queued.id);
 if(k==='perk-card'){
  if(!has(s,card)||!['dip','copy'].includes(t)||t==='dip'&&card===queued.card)return;
  queued[t]=card;
 }else if(t==='bogo'){
  queued.pair=!queued.pair;queued.copy=queued.card||s.wallet[0];
 }else if(t==='scale')queued.scale=queued.scale?0:d.stock;
 else if(t==='fake')queued.fake=!queued.fake;
 else if(t==='dip')queued.dip=queued.dip?null:s.wallet.find(c=>c!==queued.card);
 dealModal(queued.id,queued.i,true);blip(2);
}
function perkReceipt(r){
 return (r.applied||[]).map(t=>'<span class="perk-note">'+perkArt(t)+perkName(t)+
  (t==='scale'?' · '+r.qty+' units':t==='dip'?' · '+r.second:t==='fake'?' · Earn on '+cr(r.face):' · 0 CR')+'</span>').join('');
}
