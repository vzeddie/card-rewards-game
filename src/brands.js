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

Object.assign(shopStyles,{Harvest:'Foundation',Kiln:'Foundation',Harbor:'Affinity',Jetstream:'Solstice',Pixel:'Cycle'});
Object.assign(shops,{
 Harvest:['#287242','M12 22V9M12 9Q5 3 12 1Q19 3 12 9ZM12 14Q3 14 3 6Q12 6 12 14ZM12 19Q21 19 21 11Q12 11 12 19Z'],
 Kiln:['#ae3822','M4 19Q0 10 10 4L9 10L16 2Q24 13 19 19ZM9 19Q7 15 13 12L15 19'],
 Harbor:['#006688','M12 9a3 3 0 1 0 0-6 3 3 0 1 0 0 6v12M7 11h10M2 14q10 14 20 0m-4 0h4v4M2 18v-4h4'],
 Jetstream:['#3855a5','M2 8h9Q17 8 15 3Q12 0 10 4M3 12h16Q24 11 21 7M6 16h9Q21 17 17 21Q14 23 12 20'],
 Pixel:['#803eb0','M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z']
});
Object.assign(shopStyles,{Warehouse:'Foundation',Royale:'Pinnacle'});
shops.Warehouse=['#8b4718','M3 21V9l9-6 9 6v12H3Zm5 0V11h8v10M8 15h8'];
shops.Royale=['#70349e','M3 6l5 4 4-7 4 7 5-4-2 11H5ZM6 21h12'];

Object.assign(shopStyles,{Corner:'Foundation',Deli:'Foundation',Skyway:'Solstice',Circuit:'Cycle',Regent:'Pinnacle'});
Object.assign(shops,{
 Corner:['#126744','M3 10l3-6h12l3 6M3 10q3 5 6 0 3 5 6 0 3 5 6 0M5 13v7h14v-7M9 20v-5h4v5'],
 Deli:['#994210','M2 10q10-14 20 0Zm0 4h20M4 17h16l-2 3H6Z'],
 Skyway:['#2156ae','M2 6l10 5 10-5-4 8-6 2-6-2zM9 20h6'],
 Circuit:['#614098','M6 3v6H3m15 12v-6h3M5 17a8 8 0 0 0 13 0M19 7A8 8 0 0 0 6 7M8 9h8v6H8Z'],
 Regent:['#86448b','M3 18h18M5 15a7 7 0 0 1 14 0ZM12 8V4M10 4h4M6 21h12']
});
