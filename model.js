// Demand model for the CDO taxi heatmap. The page and the daily alert both use this file, so they always agree.
// All demand numbers are estimates until drivers' "Was it busy?" answers correct them.
const LIFE=45*6e4;
// d: estimated demand 0-10 for each hour, midnight to 11 PM. Edit these as drivers learn the real pattern.
const Z=[
{id:'bulua',n:'Bulua terminal',q:'Westbound Bus Terminal Bulua Cagayan de Oro',p:[8.5045,124.6135],w:'Provincial buses and PUVs from the west unload here.',d:[3,2,2,4,6,7,8,7,6,5,5,5,5,5,5,6,7,8,9,9,8,7,6,4]},
{id:'agora',n:'Agora terminal',q:'Agora Bus Terminal Lapasan Cagayan de Oro',p:[8.4893,124.6605],w:'Provincial buses and PUVs from the east unload here.',d:[4,3,3,5,7,7,8,7,6,5,5,5,5,5,5,6,7,8,8,8,8,7,6,5]},
{id:'limket',n:'Limketkai',q:'Limketkai Center Cagayan de Oro',p:[8.4816,124.6539],w:'Mall shoppers, offices and airport van passengers.',d:[1,0,0,1,2,2,2,2,3,4,5,6,6,6,6,6,7,8,9,9,9,6,2,1],m:1},
{id:'centrio',n:'Centrio',q:'Centrio Ayala Mall Cagayan de Oro',p:[8.4838,124.6503],w:'Mall shoppers, hotel guests and airport van passengers.',d:[1,0,0,1,2,2,2,3,3,4,5,6,6,6,6,6,7,8,9,9,9,6,2,1],m:1},
{id:'divi',n:'Divisoria',q:'Divisoria Cagayan de Oro',p:[8.4772,124.6452],w:'Schools and offices by day, food and nightlife later.',d:[4,3,2,1,2,3,6,7,6,5,4,5,6,5,4,6,7,8,8,7,7,7,7,6]},
{id:'cogon',n:'Cogon market',q:'Cogon Market Cagayan de Oro',p:[8.4762,124.6512],w:'Market shoppers carrying goods. Slow traffic from 5 to 9 PM.',d:[2,2,3,5,6,7,7,7,7,7,7,6,5,5,5,6,7,8,8,7,5,3,2,2],m:1},
{id:'carmen',n:'Carmen',q:'Carmen Market Cagayan de Oro',p:[8.4795,124.6335],w:'Homes to town in the morning, market trips later.',d:[1,1,1,2,4,6,8,8,7,5,5,5,5,4,4,5,6,7,7,6,5,4,3,2]},
{id:'uptown',n:'Uptown',q:'SM City Cagayan de Oro Masterson Avenue',p:[8.4563,124.6243],w:'SM City, schools, offices and subdivisions.',d:[2,1,1,1,2,4,7,8,6,5,5,6,6,6,5,6,7,8,8,8,8,6,4,3],m:1},
{id:'port',n:'Macabalan port',q:'Port of Cagayan de Oro Macabalan passenger terminal',p:[8.5005,124.6630],w:'Good only when a ferry arrives. Check the day\u2019s schedule.',d:[2,2,2,4,6,7,7,6,5,4,3,3,3,3,3,4,5,6,6,6,5,4,3,2]},
{id:'nmmc',n:'NMMC hospital',q:'Northern Mindanao Medical Center Cagayan de Oro',p:[8.4868,124.6478],w:'Patients and visitors, steady through the day.',d:[2,1,1,1,2,3,5,6,7,7,8,8,7,7,7,7,7,6,5,4,3,3,2,2]},
{id:'air',n:'Laguindingan airport',q:'Laguindingan Airport',p:[8.6122,124.4565],w:'About 46 km out. Ask about pickup rules and arrange a return passenger.',d:[1,1,2,4,5,6,7,7,7,7,7,7,7,7,7,7,7,6,6,5,4,3,1,1]}];

// Listed arrivals, Manila time. on: weekdays (0 Sunday), omitted means every day. Flights: listing for 23 Dec 2026. Check and update these from time to time.
const ARR=[
...[['05:55','5J 383','mnl'],['06:40','5J 381','mnl'],['08:00','PR 2295','ceb'],['09:45','PR 2521','mnl'],['10:25','5J 3103','mnl'],['11:15','PR 2297','ceb'],['11:30','5J 397','mnl'],['13:00','5J 385','mnl'],['13:55','5J 4525','ceb'],['16:10','5J 6742','dvo'],['16:20','PR 2525','mnl'],['16:25','5J 207','ceb'],['17:40','Z2 697','mnl'],['18:35','5J 391','mnl'],['18:45','PR 2533','mnl'],['19:05','5J 3105','mnl'],['19:55','5J 205','ceb'],['19:55','PR 2315','ceb'],['20:10','5J 379','mnl'],['20:30','5J 389','mnl'],['21:25','PR 2527','mnl'],['23:40','PR 2529','mnl']].map(([h,n,o])=>({y:'flight',h,n,o})),
{y:'ferry',h:'18:00',n:'Trans-Asia',o:'ceb'},{y:'ferry',h:'19:00',n:'2GO',o:'mnl',on:[1,3]},{y:'ferry',h:'07:00',n:'2GO',o:'mnl',on:[4]}];
const O={ceb:'Cebu',mnl:'Manila',dvo:'Davao',boh:'Bohol',cam:'Camiguin',oth:'another place'};
// Road places: name and the areas each one slows down
const P={recto:['CM Recto Avenue',['limket','centrio','agora']],corrales:['Corrales Avenue',['centrio','divi','port']],velez:['Velez Street',['divi','nmmc']],osmena:['Osme\u00f1a Street',['cogon','limket']],borja:['J.R. Borja Street',['cogon']],villarin:['Villarin Street, Carmen',['carmen']],kagayan:['Kagay-an Bridge',['carmen']],camaman:['Camaman-an road',['cogon']],balulang:['Balulang road',['uptown']],master:['Masterson Avenue',['uptown']],ysalina:['Carmen (Ysalina) Bridge',['carmen']],marcos:['Marcos Bridge',['bulua']],kaus:['Kauswagan to Bulua highway',['bulua']],lapasan:['Lapasan highway',['agora']],airroad:['Road to the airport',['air']]};
for(const z of Z)P[z.id]=['Near '+z.n,[z.id]];
const W={flood:['Flood',180],crash:['Accident',90],closed:['Closed road',720]};
// Philippine holidays: Proclamation 1427 for 2027, plus Cagayan de Oro's own days. Eid dates are announced later.
const HOL={'12-25':'Christmas Day','12-30':'Rizal Day','12-31':'Last day of the year','01-01':'New Year\u2019s Day','04-09':'Araw ng Kagitingan','05-01':'Labor Day','06-12':'Independence Day','06-15':'CDO Charter Day','08-21':'Ninoy Aquino Day','08-28':'CDO fiesta','11-01':'All Saints\u2019 Day','11-02':'All Souls\u2019 Day','11-30':'Bonifacio Day','12-08':'Immaculate Conception','12-24':'Christmas Eve',
'2027-02-06':'Chinese New Year','2027-03-25':'Maundy Thursday','2027-03-26':'Good Friday','2027-03-27':'Black Saturday','2027-08-30':'National Heroes Day'};
const MALL=['limket','centrio','uptown'],TERM=['bulua','agora'],GATE=['bulua','agora','port','air'],WORK=['carmen','uptown','divi'],ALL=Z.map(z=>z.id);
// Day patterns. Each rule: [areas, first hour, last hour, change]. These are estimates too.
const R7={sun:[[WORK,6,8,-2],[['nmmc'],7,16,-2],[MALL,10,20,1],[['cogon'],5,10,1],[TERM,14,20,1]],sat:[[WORK,6,8,-1],[MALL,11,20,1]],fri:[[TERM,16,20,1],[['divi'],18,23,1]],
pay:[[[...MALL,'cogon'],15,20,1],[['divi'],18,22,1]],simbang:[[['divi'],3,5,3],[['carmen'],3,5,2],[['cogon'],3,5,1]],shop:[[[...MALL,'cogon'],10,20,1]],travel:[[GATE,5,20,1]],
eve:[[MALL,18,23,-5],[['cogon'],19,23,-3],[ALL,20,23,-2]],xmas:[[[...MALL,'cogon'],0,11,-2]],ny:[[['divi'],0,2,2],[ALL,3,9,-2]],holy:[[MALL,0,23,-6],[['cogon','divi','nmmc'],0,23,-2]],fiesta:[[['divi','cogon'],9,22,2]]};
const dayInfo=day=>{
 const d=new Date(day*864e5),iso=d.toISOString().slice(0,10),md=iso.slice(5),m=+md.slice(0,2),n=+md.slice(3),w=d.getUTCDay(),last=new Date(Date.UTC(d.getUTCFullYear(),m,0)).getUTCDate(),t=[],r=[],put=(k,x)=>{r.push(...R7[k]);if(x)t.push(x)};
 const hol=HOL[iso]||HOL[md],pd=x=>x===15||x===Math.min(30,last);
 if(hol)t.push(hol);
 if(w===0||hol&&md!=='12-24'&&md!=='12-31')put('sun',w===0?'Sunday':'');else if(w===6)put('sat','Saturday');else if(w===5)put('fri','Friday');
 // payday falls on the Friday before when the 15th or 30th is on a weekend
 if(w>0&&w<6&&(pd(n)||w===5&&[1,2].some(i=>pd(new Date((day+i)*864e5).getUTCDate()))))put('pay','Payday');
 if(m===12&&n>=16&&n<=24)put('simbang','Simbang Gabi');
 if(m===12&&n<25)put('shop','Christmas shopping');
 if(m===12&&n>=20&&n<=24||m===12&&n>=29&&n<=30||m===1&&n>=2&&n<=4||['2027-03-24','2027-03-28'].includes(iso))put('travel','Holiday travel');
 if(md==='12-24'||md==='12-31')put('eve');if(md==='12-25')put('xmas');if(md==='01-01')put('ny');
 if(['2027-03-25','2027-03-26'].includes(iso))put('holy');if(md==='08-28')put('fiesta');
 return{t,r,w,iso}};
const info=(c=>day=>c[day]||(c[day]=dayInfo(day)))({});
const K={many:['Passengers waiting',3],few:['Few passengers',-2],taxis:['Too many taxis',-3],jam:['Heavy traffic',-1]};

// Rain and events are estimates too
const RAIN=[[MALL,10,21,2],[TERM,5,22,1],[['nmmc','carmen'],6,20,1],[['divi'],18,23,-2]];
// Roads that news reports named as flooded, with the years. Not live.
const FLOOD=[['kaus','2017, 2020, 2021, September 2026'],['osmena','2017, 2021, January 2026'],['borja','2020, January 2026'],['camaman','2017, 2020, January 2026'],['balulang','2017, January 2026'],['recto','2017, 2020, 2021'],['villarin','2017, 2020, 2021'],['corrales','2021, Corrales Extension'],['kagayan','2021']];
// Events: d date, s start and e end hour (Manila, may pass 24), z nearest area. No e means the time is not confirmed, so it does not change demand.
const EV=[
...['26','27','28','29','30'].map(x=>({d:'2026-12-'+x,s:10,e:22,z:'uptown',n:'SM malls open late, until 10 PM'})),
{d:'2026-12-31',s:9,e:19,z:'uptown',n:'SM malls close early, at 7 PM'},
{d:'2026-12-31',s:22,e:24,z:'centrio',n:'Countdown to 2027, Recto corner Corrales'},
{d:'2027-01-01',s:12,e:22,z:'uptown',n:'SM malls open at 12 noon, close at 10 PM'},
{d:'2027-01-09',z:'divi',n:'Black Nazarene Traslacion',x:'Held on January 9 in 2026, with roads closed near the Cathedral, Velez, Recto and Osme\u00f1a. Check the 2027 route.'},
{d:'2027-02-11',z:'limket',n:'Boyce Avenue concert, The Atrium, Limketkai'},
{d:'2027-02-13',s:19,e:21,z:'',n:'Tiffany concert, Convention Center, Indahag'},
{d:'2027-10-10',z:'limket',n:'Limketkai 5150 Triathlon'}];
const man=()=>new Date(Date.now()+288e5); // Manila clock, read with getUTC*
// shared state
let hour=man().getUTCHours(),live=true,me=null,docs=[],day=0,rain=false,said=null;
const setDocs=d=>{docs=d;said=null};
const today=()=>Math.floor((Date.now()+288e5)/864e5);day=today();
const label=h=>(h%12||12)+(h<12?' AM':' PM');
const recent=z=>{const o=[];for(const r of docs){const x=r.z&&r.z[z];if(x&&K[x.k]&&typeof x.t==='number'&&Date.now()-x.t<LIFE&&x.t-Date.now()<3e5)o.push(x)}return o.sort((a,b)=>b.t-a.t)};
const at=(dy,h)=>dy*864e5-288e5+h*36e5; // real time of a Manila day and hour
const arrivals=dy=>{const o=[],i=info(dy);
 for(const x of ARR)if(!x.on||x.on.includes(i.w)){const [h,m]=x.h.split(':');o.push({...x,t:at(dy,+h+m/60)})}
 for(const d of docs)for(const [id,x] of Object.entries(d.a||{}))if(x&&(x.y==='ferry'||x.y==='flight')&&O[x.o]&&typeof x.t==='number'&&x.t>=at(dy,0)&&x.t<at(dy,24))o.push({y:x.y,o:x.o,t:x.t,n:'Added by you',id:d.id===me?id:''});
 return o.sort((a,b)=>a.t-b.t)};
// newest word on each road problem wins, so any driver can mark one clear
const roads=()=>{const best={};
 for(const d of docs)for(const [key,x] of Object.entries(d.w||{})){const [p,k]=key.split('_');if(Object.hasOwn(P,p)&&Object.hasOwn(W,k)&&x&&typeof x.t==='number'&&x.t-Date.now()<3e5&&(!best[key]||x.t>best[key].t))best[key]={key,p,k,t:x.t,ok:x.ok}}
 return Object.values(best).filter(x=>!x.ok&&Date.now()-x.t<W[x.k][1]*6e4).sort((a,b)=>b.t-a.t)};

const events=()=>{const o=EV.map(x=>{const dn=Date.parse(x.d)/864e5;return{...x,dn,t0:at(dn,x.s??0),t:x.e?at(dn,x.e):at(dn,24),tbc:!x.e}});
 for(const d of docs)for(const [id,x] of Object.entries(d.e||{}))if(x&&typeof x.n==='string'&&x.n.trim()&&typeof x.t==='number'&&Z.some(z=>z.id===x.z))o.push({n:x.n.slice(0,40),z:x.z,t:x.t,t0:x.t-72e5,dn:Math.floor((x.t-1+288e5)/864e5),by:1,id:d.id===me?id:''});
 return o.sort((a,b)=>a.t-b.t)};
const rainAdj=(z,h)=>RAIN.reduce((s,[a,b,c,n])=>s+(h>=b&&h<=c&&a.includes(z.id)?n:0),0);
// estimate from hour, day pattern, arrivals and events
const base=(z,dy,h)=>{let v=z.d[h];
 for(const [a,b,c,n] of info(dy).r)if(h>=b&&h<=c&&a.includes(z.id))v+=n;
 if(z.id==='port'||z.id==='air'){const y=z.id==='port'?'ferry':'flight',n=arrivals(dy).filter(x=>x.y===y&&x.t>=at(dy,h-.75)&&x.t<at(dy,h+.75)).length;v+=n?(y==='ferry'?3:n>1?1:0):-2}
 // people leave from 30 minutes before an event ends to an hour after
 if(events().some(e=>e.z===z.id&&!e.tbc&&e.t-18e5<at(dy,h+1)&&e.t+36e5>at(dy,h)))v+=2;
 return v};
// "Was it busy?" answers. Key: day number_hour_area. Value: b busy, o okay, e empty, plus r if rain mode was on.
const dtype=dy=>{const i=info(dy);return i.w===0||HOL[i.iso]||HOL[i.iso.slice(5)]?'s':i.w===6?'a':'w'};
const answers=()=>{if(said)return said;const o=[],now=today();
 for(const d of docs)for(const [key,v] of Object.entries(d.b||{})){const [n,h,a]=key.split('_'),z=Z.find(z=>z.id===a),dy=+n,hr=+h,k=String(v)[0];
  if(!z||!'boe'.includes(k)||!(dy>now-366&&dy<=now)||!(hr>=0&&hr<24&&hr%1===0))continue;
  const p=Math.max(0,Math.min(10,base(z,dy,hr)+(String(v)[1]==='r'?rainAdj(z,hr):0)));
  o.push({z:a,h:hr,c:dtype(dy),g:k==='b'?Math.max(0,8.5-p):k==='e'?Math.min(0,1.5-p):5-p})}
 return said=o};
// Answers for the same area, near the same hour and on the same kind of day count most. One answer moves the estimate a third of the way.
const learned=(z,dy,h)=>{let w=0,s=0,n=0;const c=dtype(dy);
 for(const x of answers()){const f=x.z===z.id?[1,.5][Math.abs(x.h-h)]||0:0;if(f){const q=f*(x.c===c?1:.4);w+=q;s+=q*x.g;n++}}
 return{n,v:n?Math.max(-5,Math.min(5,s/(w+2))):0}};
const raw=(z,dy=day,h=hour,now=live)=>{let v=base(z,dy,h)+learned(z,dy,h).v+(rain?rainAdj(z,h):0);
 if(now)for(const x of recent(z.id))v+=K[x.k][1]*(1-(Date.now()-x.t)/LIFE);return v};
const clamp=v=>Math.max(0,Math.min(10,v)),score=z=>clamp(raw(z));
const word=v=>v>=8?'Very busy':v>=6?'Busy':v>=4?'Moderate':'Quiet',col=v=>v>=8?'#d92e12':v>=6?'#f2811d':v>=4?'#f2c230':'#8fb8c2';

// Used by the daily alert: ranks the areas for hours h1 to h2 (h2 not included) of a Manila day
const forecast=(h1,h2,dy=today())=>{const nowH=man().getUTCHours(),hrs=[];for(let h=h1;h<h2;h++)hrs.push(h);
 const areas=Z.map(z=>{const v=hrs.map(h=>+clamp(raw(z,dy,h,dy===today()&&h===nowH)).toFixed(1)),avg=v.reduce((a,b)=>a+b,0)/v.length,top=Math.max(...v);
  return{area:z.n,why:z.w,average:+avg.toFixed(1),level:word(avg),best_hours:hrs.filter((h,i)=>v[i]>=top-.5).map(label),answers_used:Math.max(...hrs.map(h=>learned(z,dy,h).n))}}).sort((a,b)=>b.average-a.average);
 return{manila_now:man().toISOString().slice(0,16).replace('T',' '),date:info(dy).iso,day_patterns:info(dy).t,hours:label(h1)+' to '+label(h2%24),areas,
  recent_driver_reports:Z.flatMap(z=>recent(z.id).map(x=>z.n+': '+K[x.k][0]+', '+Math.round((Date.now()-x.t)/6e4)+' min ago')),
  road_warnings:roads().map(x=>W[x.k][0]+', '+P[x.p][0]+', '+Math.round((Date.now()-x.t)/6e4)+' min ago'),
  arrivals:arrivals(dy).filter(x=>x.t>=at(dy,h1)&&x.t<at(dy,h2)).map(x=>new Date(x.t+288e5).toISOString().slice(11,16)+' '+x.y+' from '+O[x.o]+', '+x.n),
  events_today:events().filter(e=>e.dn===dy).map(e=>({name:e.n,area:Z.find(z=>z.id===e.z)?.n||'',ends:e.tbc?'time not confirmed':new Date(e.t+288e5).toISOString().slice(11,16),added_by_driver:!!e.by})),
  rain_changes:'If rain is confirmed: malls +2 (10 AM to 9 PM), Bulua and Agora terminals +1, NMMC and Carmen +1, Divisoria nightlife -2',roads_that_flooded_before:FLOOD.map(([p,y])=>P[p][0]+' ('+y+')')}};
