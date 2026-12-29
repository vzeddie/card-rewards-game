const wallets=[['Trio','Signature','Exchange'],['Summit','Crown','Seasonal'],['Reserve','Dividend','Exchange'],['Companion','Signature','Navigator'],['Reserve','Trio','Seasonal']];
function auto(seed,wallet,policy,show=false){
 let s=newRun(seed,wallet,'cruise','custom',classicPool);
 for(let w=1;w<=4;w++){
  let count=0;
  while(count++<55){
   if(policy&&s.points>=10000&&!s.u.converted&&has(s,'Exchange')&&s.credits<1000)convertPoints(s);
   let best=null;
   for(const d of s.deals)if(d.stock&&d.price<=s.credits)for(let card of s.wallet){
    let clone={...s,deals:s.deals.map(d=>({...d})),loyal:copy(s.loyal),u:copy(s.u)};
    let l={id:d.id,card,v:s.voucher>0&&d.price>=2500};
    let row=transact(clone,l);
    let score=policy===1?row.pts/d.price:policy===2?row.pts/Math.sqrt(d.price):row.pts;
    if(!best||best.score<score)best={l,score};
   }
   if(!best)break;
   s.cart=[best.l];s=checkout(s).next;
  }
  if(show)console.log(w,cats[s.cal[w-1].cat],s.credits,s.points);
  end(s);if(w<4){
    let k=policy===0?-1:upgrades(s).findIndex(a=>a.fee<=s[a.unit]&&(w===3?a.t==='voucher':a.t==='raise'||(a.t==='mod'&&upgradeTargets(s,'mod').length)));
    advance(s,k,k>=0&&upgrades(s)[k].t==='mod'?upgradeTargets(s,'mod')[0]:undefined);
  }
 }
 if(show)console.log(s.log.map(r=>[r.kind,r.card,r.pts]));
 return s.points;
}
for(let w of wallets)for(let p of [0,1,2]){
 let vals=Array.from({length:50},(_,i)=>auto('BAY'+i,w,p)).sort((a,b)=>a-b);
 console.log(w.join('/'),p,vals[0],vals[25],vals[49],vals.filter(x=>x>=TARGET).length*2+'%');
}
for(let seed of ['ROAM','BAY2','CORAL'])console.log(seed,wallets.map(w=>auto(seed,w,1)));
