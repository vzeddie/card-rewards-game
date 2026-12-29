// One poster behind the game. Its SVG is shared by the banner and ticket
// where there isn't already a painted postcard. Drawing never consumes game RNG.
const scenery=(()=>{
 const circuits=['lagoon','alpine','blossom','aurora','orbit','moon'];
 const theme=x=>x.vacation?circuits[(x.vacation-6)%circuits.length]:x.trip??'cruise';
 const palettes={
  // Upper sky, lower sky, horizon, water, depths, light and dashboard.
  cruise: ['#151937','#413b8a','#ff9a79','#72559b','#1b2257','#ffcf82','#25224b'],
  resort: ['#201545','#65378b','#ff8e81','#236b89','#101942','#ffe79b','#371e52'],
  tour:   ['#101945','#3552a1','#f3849c','#453578','#101536','#ffd587','#20214e'],
  rail:   ['#132344','#46739b','#ffb477','#576499','#171b42','#ffe596','#182a42'],
  island: ['#061933','#173769','#815ba2','#146d89','#061b42','#affff1','#102540'],
  lagoon: ['#103866','#1685a4','#ffc495','#23caca','#085c77','#fff1ab','#073952'],
  alpine: ['#152145','#826cae','#ffbdab','#658bc3','#1c3067','#fff2c7','#24234e'],
  blossom:['#342451','#a54c88','#ffbab1','#c07397','#422157','#ffe9b4','#411f44'],
  aurora: ['#061433','#173758','#3fa6ac','#215477','#071430','#9affd4','#102d43'],
  orbit:  ['#0b0f32','#322766','#834faa','#2876c2','#071735','#9eeaff','#1a1b43'],
  moon:   ['#0d0c28','#282955','#685099','#9288bd','#302453','#ffeab0','#241b43']
 };
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const use=(id,x,y,scale=1)=>`<use href="#ss-${id}" transform="translate(${x} ${y}) scale(${scale})"/>`;
 const path=(d,fill)=>`<path fill="${fill}" d="${d}"/>`;
 const circle=(x,y,r,fill,opacity=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`;
 const gradient=(id,colors)=>`<linearGradient id="ss-${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const defs=`
 <pattern id="ss-printDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#fff"/></pattern>
 <g id="ss-spark" fill="currentColor"><path d="M0 -13Q1 -1 10 0 Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13Z"/></g>
 <g id="ss-jet"><path d="M-2 -6 -35 -29 -36 -35 -29 -35 11 -7 32 -6 Q51 0 32 6 L11 7 -29 35 -36 35 -35 29 -2 6 -26 4 -38 14 -44 14 -38 0 -44 -14 -38 -14 -26 -4Z" fill="currentColor" /></g>
 <path id="ss-frond" d="M0 0Q78 -77 196 -5Q138 -19 120 -12L135 -23 110 -10 92 -7 101 -16 78 -4 50 -5 64 -13Q20 -1 0 0Z"/>
 <g id="ss-palm"><path d="M-14 380Q-68 88 0 0 Q-46 120 18 378Z"/>
 <use href="#ss-frond" transform="rotate(-12)"/><use href="#ss-frond" transform="rotate(18) scale(.98)"/><use href="#ss-frond" transform="rotate(47) scale(.8 1.15)"/><use href="#ss-frond" transform="rotate(82) scale(.78)"/>
 <use href="#ss-frond" transform="rotate(-54) scale(.81 .89)"/><use href="#ss-frond" transform="scale(-1.1 1) rotate(-14)"/><use href="#ss-frond" transform="scale(-.85 .94) rotate(31)"/><use href="#ss-frond" transform="scale(-.82 1.1) rotate(65)"/></g>
 <g id="ss-cloud" fill="currentColor"><path d="M0 52Q20 42 36 42Q43 10 74 20C105 -20 155 6 152 31Q180 18 191 42L264 52Z"/><path d="M83 60H268L242 65H61Z"/></g>
 <path id="ss-fir" d="M0 0L-19 42H-10L-32 78H-19L-43 113H-6V129H6V113H43L19 78H32L10 42H19Z"/>
 <pattern id="ss-windows" width="18" height="23" patternUnits="userSpaceOnUse"><rect width="9" height="11" rx="1" fill="#ffe594"/></pattern>
 <pattern id="ss-rooms" width="42" height="37" patternUnits="userSpaceOnUse"><path d="M4 5h31v22H4Z" fill="#ffcf83"/><path d="M15 4v24M20 4v24M0 31h42" stroke="#9b4752" stroke-width="3"/></pattern>
 <pattern id="ss-bridge" width="180" height="300" patternUnits="userSpaceOnUse" y="587"><path d="M0 0H180V300H157V122A67 80 0 0 0 23 122V300H0Z" fill="#212343"/><path d="M18 122A72 87 0 0 1 162 122" fill="none" stroke="#c47c72" stroke-width="5"/></pattern>
 <g id="ss-cabin">
  <path d="M-51 -18H51V39H-51Z" fill="#53294e"/><path d="M-40 -13H40V27H-40Z" fill="#ffcb7b"/>
  <path d="M-29 -14V28M-11 -14V28M11 -14V28M30 -14V28M-46 33H46" stroke="#963e4f" stroke-width="5"/>
  <path d="M-70 -10L0 -61 70 -10Z" fill="#262141"/><path d="M-70 -10L0 -61 -18 -13Z" fill="#aa5551"/>
  <path d="M-62 31H62V41H-62ZM-52 38H-45V69H-52ZM45 38H52V69H45Z" fill="#201e42"/>
 </g>`;
 function coast(kind){
  const island=kind==='island',lagoon=kind==='lagoon';
  let scene='';
  if(kind==='resort'){
   scene=repeat(8,i=>{
    const x=[0,118,263,500,898,1240,1370,1510][i],y=[457,512,562,596,550,518,430,485][i];
    return `<g transform="translate(${x} ${y})"><path fill="#342351" d="M-10 8L75 -40 163 8V260H-10Z"/>
     <path fill="url(#ss-rooms)" d="M0 12H151V250H0Z"/><path fill="#69305b" d="M0 0H150V14H0ZM125 14H152V260H125Z"/></g>`;
   })+`<path fill="#27173b" d="M0 677Q435 609 840 674T1600 645V705H0Z"/>`;
  }
  if(lagoon||island){
   scene+=repeat(6,i=>use('cabin',[12,139,473,682,811,1539][i],[659,652,654,629,642,645][i],i%2?1.3:1));
  }
  return scene;
 }
 function skyline(){
  let s=repeat(40,i=>{
   const x=i*41,y=432+(i*321%188);
   return path(`M${x} ${y}h49V710h-49Z`,'#523d7c');
  });
  s+=repeat(21,i=>{
   const x=i*79,y=440+(i*67%182),h=707-y;
   return `<g transform="translate(${x} ${y})"><path fill="#191c44" d="M0 0H91V${h}H0ZM20 0V-15H71V0Z"/>
    <path d="M10 10H80V${h}H10Z" fill="url(#ss-windows)" opacity="${i%3?.78:.4}"/><path d="M66 0H91V${h}H66Z" fill="#302858"/></g>`;
  });
  // A lattice tower, an observation deck and a waterfront wheel.
  s+=`<g fill="#191735" stroke="#191735"><g transform="translate(880 667)">
    <path d="M-123 0Q-28 -88 -5 -358H5Q27 -88 123 0H67Q0 -96 -67 0ZM0 -233L-20 -110H20Z" fill-rule="evenodd"/>
    <path d="M-71 -101H71M-40 -190H40M-17 -317H17" stroke-width="17"/>
    <path d="M0 -357V-395" stroke-width="5"/><path d="M-66 -102H66M-35 -191H35M-16 -318H16M-86 -20L-33 -93 20 -147 -15 -182 11 -237 -7 -266" stroke="#ffd98c" fill="none" stroke-width="5" stroke-dasharray="5 4"/></g>
    ${[85,1490].map(x=>`<g transform="translate(${x} 682)"><path d="M-12 0L-5 -410H5L12 0Z"/><path d="M-36 -290h72l-15 46h-42Z"/><path d="M-36 -277H36" stroke="#ffae71" stroke-width="8"/>${circle(0,-409,5,'#ff8387')}</g>`).join('')}
    <g transform="translate(1120 563)" stroke-width="6"><circle r="119" fill="none"/>${repeat(18,i=>`<g transform="rotate(${20*i})"><path d="M0 0V119" stroke-width="2"/><circle cy="119" r="8" fill="#ffe990" stroke-width="3"/></g>`)}
    <path d="M-46 135L0 0 46 135" fill="none" stroke-width="14"/></g></g>`;
  return s;
 }
 function mountains(kind){
  const winter=kind==='alpine'||kind==='aurora';
  return repeat(8,i=>{
   const x=i*231,y=[387,486,385,444,322,493,368,475][i];
   return `<g transform="translate(${x} ${y})">
    <path d="M-348 410L0 0 364 410Z" fill="${winter?'#526692':'#655579'}"/>
    <path d="M-348 410L0 0 -61 148 1 111 -121 410Z" fill="${winter?'#c2d2ec':'#e59983'}"/>
    <path d="M-128 151L0 0 86 96 37 74 27 112 -18 63 -68 130 -58 95Z" fill="${winter?'#fff7ec':'#ffe2b7'}"/></g>`;
  });
 }
 function express(){
  return `<path d="M0 585H1600V900H0Z" fill="url(#ss-bridge)"/><path d="M0 590H1600" stroke="#191935" stroke-width="22"/>
   <path d="M0 591H1600" stroke="#ffcb7d" stroke-width="5"/>
   <g class="land-train">${repeat(4,i=>`<g transform="translate(${370+i*203} 521)">
    <path d="M0 14Q0 0 13 0H187Q200 0 200 14V54H0Z" fill="#9e344f" stroke="#211931" stroke-width="5"/>
    <path stroke="#ffbf63" stroke-width="5" d="M0 43H200"/>${repeat(7,w=>`<rect x="${8+w*27}" y="10" width="20" height="22" rx="5" fill="#fff4a9"/>`)}
    <path d="M14 56H186" stroke="#161730" stroke-width="10"/></g>`)}
    <g transform="translate(1182 520)"><path d="M0 57V-3H72V13H110V-14H136V15Q165 19 183 57Z" fill="#27223d"/><path d="M8 6H56V27H8Z" fill="#ffdf7d"/>
    <path d="M0 43H172" stroke="#e4514c" stroke-width="12"/>${circle(161,29,9,'#fff8ac')}</g>
   </g>`;
 }
 function sakura(){
  return repeat(2,i=>`<g transform="translate(${i*1600} 0) scale(${i?-1:1} 1)">
   <path d="M0 1000Q130 662 0 347L0 263Q126 379 116 584Q155 449 321 312L218 453Q284 401 458 464Q195 439 137 641L57 1000Z" fill="#341840"/>
   ${repeat(85,j=>circle((j*97)%462,260+(j*119)%192,19+(j%34),['#ea7392','#fe9cac','#ffc5c6','#ffe2cf'][j%4]))}
   <g class="land-petals">${repeat(52,j=>`<ellipse cx="${j*157%775}" cy="${433+j*163%570}" rx="9" ry="5" fill="#ffceca" transform="rotate(8)"/>`)}</g>
  </g>`);
 }
 function spaceport(lunar){
  const globe=`<g transform="translate(${lunar?1484:95} 386) rotate(-20)">
   ${circle(0,0,134,'#a3eaff',.14)}${circle(0,0,112,'#94e6ff')}
   ${circle(0,0,107,'url(#ss-world)')}
   <path d="M-100 -24Q-59 -60 -34 -30T88 -38M-81 23Q-43 0 -26 14T100 4" fill="none" stroke="#c7fff1" stroke-width="10" opacity=".63"/>
   ${lunar?'':'<ellipse rx="177" ry="29" fill="none" stroke="#efd0ff" stroke-width="9"/>'}</g>`;
  if(lunar)return '<g class="land-earth">'+globe+'</g>'+`<path fill="#595185" d="M0 646L81 519 231 656 323 585 652 722 1000 567 1344 663 1505 568 1600 681V1000H0Z"/>
   <path fill="url(#ss-water)" d="M0 700Q672 617 1600 730V1000H0Z"/>
   ${repeat(24,i=>`<ellipse cx="${i*123%1600}" cy="${i*95%267+733}" rx="${30+i*2}" ry="${8+i}" fill="#433966" stroke="#908abc" stroke-width="6"/>`)}
   ${repeat(5,i=>`<g transform="translate(${[40,200,880,1280,1520][i]} ${694+i*6})">
    <path d="M-95 0A95 95 0 0 1 95 0Z" fill="#7bd5f2" stroke="#e3dfff" stroke-width="6"/>
    <path d="M-70 0Q-65 -100 0 -96Q65 -100 70 0M0 -96V0M-88 -32H88M-74 -60H74" stroke="#536192" stroke-width="5" fill="none"/>
    <path d="M-110 0H110V25H-110Z" fill="#302146"/><path d="M-102 12H102" stroke="#ffe8b0" stroke-width="11" stroke-dasharray="14 8"/></g>`)}`;
  return globe+`<circle cx="890" cy="2120" r="1530" fill="#10163f" stroke="#2876fa" stroke-width="56"/>
   <circle cx="890" cy="2120" r="1545" fill="none" stroke="#a2fcff" stroke-width="9"/>
   ${repeat(60,i=>circle(i*211%1600,844+i*137%155,i%4+1,'#ffe09c'))}
   <g transform="translate(1491 530) rotate(20)"><g class="land-hover">
   <ellipse rx="173" ry="65" fill="none" stroke="#433982" stroke-width="30"/><ellipse rx="173" ry="65" fill="none" stroke="#ffdd98" stroke-width="12" stroke-dasharray="16 9"/>
   <path d="M0 -221V187M-165 0H165" stroke="#b4ade2" stroke-width="10"/>
   <rect x="-29" y="-148" width="58" height="252" rx="20" fill="#e0dbff"/>
   ${repeat(5,i=>`<rect x="-52" y="${i*40-124}" width="104" height="23" rx="8" fill="#6477c4" stroke="#312865" stroke-width="5"/>`)}</g></g>`;
 }
 function poster(kind,cycle){
  const [top,sky,horizon,water,deep,light]=palettes[kind];
  const snow=['alpine','aurora'].includes(kind),high=snow||kind==='rail';
  const space=kind==='moon'||kind==='orbit',isle=kind==='island';
  const warm=['island','resort','cruise','lagoon'].includes(kind);
  // Only the repeat number affects the sky. Replaying a vacation reproduces it.
  const star=i=>circle((i*387+cycle*137)%1600,(i*i*19+cycle*83+i*73)%641,1+i%3,light,.3+i%6/10);
  const sunX=isle?1020:kind==='tour'?1025:kind==='rail'?590:1494;
  const sunY=high?405:isle?471:kind==='tour'?487:526;
  const sun=`<g fill="${light}">${[126,102,81].map((r,i)=>circle(sunX,sunY,r,light,[.12,.19,1][i])).join('')}</g>`;
  const clouds=`<g class="land-clouds" color="${horizon}" opacity=".49">
   ${use('cloud',-186,360,1.6)}${use('cloud',465,342,1.15)}${use('cloud',1216,206,1.5)}${use('cloud',1341,479,1.3)}
   ${use('cloud',72,485,.83)}${use('cloud',904,407,.72)}</g>`;
  const aurora=`<g class="land-lights" fill="url(#ss-light)">
   <path d="M0 0H1600V180C1301 784 1089 3 614 391S247 352 0 442Z"/>
   <path d="M0 86H1600V449Q1394 611 1187 341C915 99 530 800 0 329Z"/></g>`;
  // One curve for both the printed route and the jet's position and heading.
  const route='M-64 188 C136 431 413 170 720 202 S1390 448 1664 166';
  const jet=`<g color="#ffe69d">
   <path d="${route}" stroke="currentColor" fill="none" stroke-width="3" stroke-dasharray="10 13" opacity=".62"/>
   <g class="land-flight" style="offset-path:path('${route}')">${use('jet',0,0,.84)}</g></g>`;
  const hills=`<path fill="#6b4980" d="M0 628L128 531 258 607 358 557 482 659 715 670 1231 618 1401 652 1525 537 1600 633V722H0Z"/>
   <path fill="${deep}" d="M0 625L105 595 230 639 486 689 804 663 1007 554 1135 613 1307 659 1497 611 1600 593V707H0Z"/>`;
  const waves=`<path fill="url(#ss-water)" d="M0 694H1600V1000H0Z"/>
   <path stroke="${light}" stroke-width="4" d="M0 695H1600" opacity=".65"/>
   <g class="land-waves" fill="${isle?'#54fff9':light}">
    ${repeat(125,i=>path(`M${i*259%1600} ${706+i*71%300}l${22+i*37%96} -1 -21 4h-15Z`,'inherit'))}
    ${isle?repeat(215,i=>circle(i*391%1600,716+i*i*17%284,i%4+1,'#9effff')):''}</g>`;
  const palms=`<g fill="#373277">${use('palm',103,705,.5)}${use('palm',1518,722,.61)}</g>
   <g fill="#141735"><path d="M0 843Q235 820 480 1000H0ZM1600 860Q1380 942 1151 1000H1600Z"/>
    ${use('palm',35,506,1.13)}<use href="#ss-palm" transform="translate(1566 581) scale(-1 1)"/>
    ${use('palm',258,776,.74)}${use('palm',1326,810,.6)}
    ${isle?use('palm',592,493,.55)+use('palm',1221,543,.4):''}</g>`;
  const pines=`<g fill="#101d39">${repeat(29,i=>{
   const n=i%2?i*41%375:1600-i*41%405;
   return use('fir',n,565+i*47%207,4.3-(i%4)*.6);
  })}</g>`;
  return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="none">
   <defs>${defs}${gradient('sky',[top,sky,horizon])}${gradient('water',[water,deep])}
    ${gradient('light',['#37e6fd00','#159bf424','#54ffbfa6'])}${gradient('world',['#c1faff','#2b88db','#132461'])}</defs>
   <g id="trip-poster">
   <rect width="1600" height="1000" fill="${deep}"/><rect width="1600" height="710" fill="url(#ss-sky)"/>
   ${space?'':sun}<g color="${light}">${repeat(space||isle?294:127,star)}${use('spark',95,235)}${use('spark',1541,312)}</g>
   ${space?spaceport(kind==='moon'):(kind==='aurora'?aurora:clouds)+jet+
    (high?mountains(kind):hills)+(warm?coast(kind):kind==='tour'?skyline():'')+waves+
    (high?(kind==='aurora'?'':express())+pines:warm?palms:kind==='blossom'?sakura():'')}
   <rect width="1600" height="1000" fill="url(#ss-printDots)" opacity=".078"/>
   </g></svg>`;
 }
 function update(x){
  const layer=$('scenery');
  if(!layer)return;
  const kind=theme(x),cycle=x.vacation?Math.floor((x.vacation-6)/circuits.length):0;
  const key=kind+'-'+cycle;
  if(layer.dataset.view===key)return;
  layer.dataset.view=key;
  layer.dataset.kind=kind;
  layer.style.setProperty('--sky-filter',cycle?'hue-rotate('+Math.round(24*Math.sin(cycle*1.9))+'deg)':'none');
  document.body.style.setProperty('--travel-ink',palettes[kind][6]);
  layer.innerHTML=poster(kind,cycle);
 }
 // Crop the same illustration for trips without a dedicated image.
 function panel(x,style){
  if(x.vacation)return vacationArt(x.vacation,style);
  const trip=['tour','rail','island'].find(t=>x.trip===t||x.name===trips[t].name);
  if(!trip)return style==='vista'?'':'<div class="'+style+'"></div>';
  return `<div class="land-panel ${style}" aria-hidden="true"><svg viewBox="0 310 1600 495" preserveAspectRatio="xMidYMid slice"><use href="#trip-poster"/></svg></div>`;
 }
 return {update,panel,theme};
})();
