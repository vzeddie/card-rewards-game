// Display lettering only. A product's style never affects eligibility or scoring.
// Keep card perks, merchant labels and price comparisons in the UI typeface.
const shopStyles={Orchard:'Foundation',Noodle:'Foundation',Evergreen:'Affinity',Mirage:'Pinnacle',Cloudline:'Solstice',Byte:'Cycle'};
const lettering=(family,label)=>'<span class="lettering '+family+'">'+label+'</span>';
const cardName=(name,full=false)=>'<strong class="lettering card-word '+cards[name].family+'">'+(full?cards[name].family+' ':'')+name+'</strong>';
const dealStyle=d=>d.id===5?'Pinnacle':shopStyles[d.shop];
const dealName=d=>lettering(dealStyle(d),d.title??d.kind);

// Brand symbols are independent of the card a player uses. The heart always means partner.
const shops={
 Orchard:['#9c3747','M12 8C5 3 1 11 6 19Q9 23 12 20Q15 23 18 19C23 11 19 3 12 8ZM12 8Q11 3 17 2Q17 6 12 6'],
 Noodle:['#9e3d16','M3 12H21Q19 21 12 21Q5 21 3 12M7 9L20 3M10 10L21 7M8 21H16'],
 Evergreen:['#166044','M12 2L5 11H8L3 18H21L16 11H19ZM12 18V22'],
 Mirage:['#734891','M3 20H21M5 17V12Q5 8 12 5Q19 8 19 12V17ZM12 5V2M9 17V14A3 3 0 0 1 15 14V17'],
 Cloudline:['#1a589e','M2 13L10 10L10 3L13 2L15 10L22 13V15L14 14L14 19L17 21H7L10 19V14L2 15Z'],
 Byte:['#30469f','M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22']
};
function merchantSign(m){
 const [color,path]=shops[m];
 return '<span class="shop-sign" style="--shop:'+color+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>'+merchName(m)+'</span>';
}
