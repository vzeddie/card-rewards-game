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
 dialog('Trip passport','<p>Book each trip to collect its stamp. Your best score stays on this device.</p>'+
 routes.map(k=>'<div class="pass-entry col">'+row(routeLine(k),records[k]>=trips[k].goal?tag(ic('check')+' Booked','minty'):ic('gem'))+
 '<p>'+trips[k].rule+'</p>'+row('Personal best',records[k]!=null?pts(records[k]):'No runs yet')+
 btn('destination:'+k,'Plan this trip','fit')+'</div>').join(''),btn('close','Done','big yellow fit'))
}
function draftRoutes(){
 return '<div class="col itineraries">'+routes.map(k=>btn('route:'+k,routeLine(k)+(k===draft.trip?ic('check'):ic('plus')),'triprow '+(k===draft.trip?'chosen':''))).join('')+
 small(trips[draft.trip].rule)+'</div>';
}
function tripHint(x){
 if(!x.trip||x.trip==='cruise')return '';
 const prev=x.u.last;
 return '<div class="tripnote">'+ic('gem')+'<div>'+tripOf(x).rule+
 (x.trip==='tour'?small(prev?'Last in order · '+prev.card+' on '+cats[prev.cat]:'The first purchase starts the sequence.'):'')+'</div></div>';
}
function historyTrip(r){return tripOf(r).name+' · '+pts(tripOf(r).goal)}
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
 const who=r.details.filter(([,v])=>typeof v==='string').map(([k,v])=>k.includes(' loyalty')?v+' '+merchName(r.shop)+' loyalty':k.includes('Crown')?'Crown':'your voucher');
 const prep=source?'<b>'+source.kind+'</b> filled the '+merchName(r.shop)+(merchants[r.shop].spend?' spending goal. ':' stamp card. '):'';
 return '<div class="combo"><b>'+ic('gem')+' '+r.kind+'</b><p>'+prep+who.join(' and ').replace(/^your/,'Your')+' added '+pts(gain)+' to this purchase.</p></div>';
}
