// Local passport. Scores belong to a destination and never buy power.
const tripKey=storage+'-passport',routes=Object.keys(trips);
let records={};
try{
 const past=JSON.parse(localStorage.getItem(tripKey));
 for(const k of routes)if(Number.isSafeInteger(past?.[k])&&past[k]>=0)records[k]=past[k];
}catch{}
function recordTrip(){
 const id=s.trip||'cruise';
 records[id]=Math.max(records[id]||0,s.points);
 try{localStorage.setItem(tripKey,JSON.stringify(records))}catch{stored=false}
}
function routeLine(k){
 const trip=trips[k],booked=records[k]>=trip.goal;
 return '<div class="grow"><b>'+trip.name+'</b>'+small(pts(trip.goal)+(booked?' · Booked':''))+'</div>';
}
function passport(){
 dialog('Trip passport',passportStrip(s)+'<p>Book each trip to collect its stamp. Your best score stays on this device.</p>'+
 routes.map(k=>'<div class="pass-entry col">'+row(routeLine(k),records[k]>=trips[k].goal?tag(ic('check')+' Booked','minty'):ic('gem'))+
 '<p>'+trips[k].rule+'</p>'+row('Personal best',records[k]!=null?pts(records[k]):'No runs yet')+
 btn('destination:'+k,'Plan this trip','fit')+'</div>').join(''),btn('close','Done','big yellow fit'))
}
function passportStrip(x){
 if(!x.campaign)return '';
 return '<div class="passport-strip" aria-label="Passport progress">'+itinerary.map((k,i)=>{
  const complete=x.completed.some(d=>d.trip===k)||x.trip===k&&booked(x);
  return '<div class="'+(complete?'stamped':k===x.trip?'enroute':'')+'">'+
   '<b>'+(complete?ic('check'):i+1)+'</b><span>'+['Cruise','Resort','World','Rail','Island'][i]+
   small(money(trips[k].goal/1000)+'k PT')+'</span></div>';
 }).join('')+'</div>';
}
function draftRoutes(){
 const full=draft.campaign;
 return '<div class="trip-select">'+btn('route:passport',ic('gem')+' Passport · 5 trips',full?'mint':'',full)+
  btn('route:'+(full?'cruise':draft.trip),'Single trip',full?'':'mint',!full)+'</div>'+
 (full?passportStrip({campaign:true,trip:'cruise',completed:[]})+
  small('Four weeks per stop. Keep your wallet, boosts, family status, vouchers and credits. Points and payday raises reset. Miss a goal and the run ends.'):
  '<div class="col itineraries">'+routes.map(k=>btn('route:'+k,routeLine(k)+(k===draft.trip?ic('check'):ic('plus')),'triprow '+(k===draft.trip?'chosen':''))).join('')+
  small(trips[draft.trip].rule)+'</div>');
}
function tripHint(x){
 const last=x.u.last,rail=x.u.rail||[];
 const credit=has(x,'Overdraft')?small('Overdraft · '+cr(spendingPower(x))+' available including credit. Negative balances reduce your next payday.'):'';
 if(!x.trip||x.trip==='cruise')return credit;
 const detail=x.trip==='tour'?(last?'Last in order · '+last.card+' on '+cats[last.cat]:'The first purchase starts the sequence.'):
  x.trip==='rail'?(rail.length===5?'All five stops reached':pts(railRewards[rail.length])+' next · '+cats.filter((_,i)=>!rail.includes(i)).join(' / ')):
  x.trip==='island'?(x.u.vip?'VIP '+(s.u.vip?'used':'in cart'):'VIP available · Select when choosing a card'):'';
 return '<div class="tripnote">'+ic('gem')+'<div>'+tripOf(x).rule+(detail?small(detail):'')+'</div></div>'+credit;
}
function connection(){
 const next=nextStop(s);
 if(!s.campaign)return '';
 if(!next)return '<div class="ticket"><b>'+(booked(s)?'Passport complete · 5 of 5':s.completed.length+' of 5 trips booked')+'</b></div>';
 const pay=income({...s,raise:0});
 return '<div class="connection col"><h3>Next stop · '+trips[next].name+'</h3><p>'+trips[next].rule+'</p>'+
  row('New goal',pts(trips[next].goal))+row('Credits carried',cr(s.credits))+row('Week 1 with payday',cr(s.credits+pay))+
  small('Your cards, boosts, family status and vouchers travel with you. Points, loyalty, raises and the calendar reset.')+
  btn('continue','Continue to '+trips[next].name,'mint big fit')+'</div>';
}
function conciergeButton(){
 if(!has(s,'Concierge'))return '';
 const held=findDeal(s,s.heldDeal);
 return btn('concierge',ic('tag')+(held?'Holding '+held.title+' · '+cr(held.price):'Concierge · Hold one item for next week'),'mint fit');
}
function conciergePicker(){
 if(s.phase!=='upgrade'||!has(s,'Concierge'))return;
 const choices=s.deals.filter(d=>d.stock>0);
 dialog('Concierge',small('Keep one unsold unit at this price for next week. Selling Concierge releases it.')+
  (choices.length?choices.map(d=>btn('hold:'+d.id,thumb(d.img)+'<span class="grow">'+dealName(d)+'</span>'+cr(d.price),'pass-item '+(d.id===s.heldDeal?'mint':''))).join(''):small('Sold out this week.')),
  btn('close','Cancel')+(s.heldDeal!=null?btn('hold:none','Release item'):''));
}
function historyTrip(r){return (r.campaign?'Passport · stop '+(itinerary.indexOf(r.trip)+1)+' · ':'')+tripOf(r).name+' · '+pts(tripOf(r).goal)}
function currentSeed(){return $('seed').value.toUpperCase().replace(/[^A-Z0-9-]/g,'')}
function receiptStory(x){
 // Describe the actual chain after payment. Include any flat bonus in the multiplier gain.
 const combos=x.rows.map((r,j)=>{
  const bonus=r.details.filter(([k,v])=>typeof v==='number').reduce((a,[,v])=>a+v,0);
  return {r,j,gain:r.pts-bonus}
 }).sort((a,b)=>b.gain-a.gain);
 const hit=combos.find(i=>i.gain>0);
 if(!hit)return '';
 const {r,j,gain}=hit,source=x.rows.slice(0,j).findLast(a=>a.shop===r.shop&&a.note.includes('next purchase'));
 const who=r.details.filter(([,v])=>typeof v==='string').map(([k,v])=>k.includes(' loyalty')?v+' '+merchName(r.shop)+' loyalty':k.includes('Crown')?'Crown':k==='VIP purchase'?'VIP ×2':'your voucher');
 const prep=source?'<b>'+source.kind+'</b> filled the '+merchName(r.shop)+(merchants[r.shop].spend?' spending goal. ':' stamp card. '):'';
 return '<div class="combo"><b>'+ic('gem')+' '+r.kind+'</b><p>'+prep+who.join(' and ').replace(/^your/,'Your')+' added '+pts(gain)+' to this purchase.</p></div>';
}
