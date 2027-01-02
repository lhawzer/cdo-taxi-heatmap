// Map screen. Loaded only after the account check, together with the demand model.
{
const $=i=>document.getElementById(i);
// where each label sits around its dot
const T={air:'10px,-50%',bulua:'-35%,-36px',agora:'10px,-60%',limket:'10px,-50%',centrio:'-10%,-35px',nmmc:'calc(-100% + 14px),-36px',divi:'calc(-100% - 10px),-30%',cogon:'-62%,12px',port:'-50%,-36px',carmen:'-50%,-36px',kauswagan:'-50%,-36px',patag:'calc(-100% - 8px),0',buluah:'-58%,9px',iponan:'-32%,10px',balul:'-50%,-36px',macas:'-50%,10px',camam:'10px,-35%',gusa:'-60%,-36px'};
// rough drive: straight line x 1.4 at about 20 km/h in the city, slower downtown from 5 to 8 PM. The airport is 46 km by road.
const drive=(a,b)=>{if(a===b)return{km:0,min:0};if(a.id==='air'||b.id==='air')return{km:46,min:75};
 const dy=(a.p[0]-b.p[0])*110.6,dx=(a.p[1]-b.p[1])*110,km=Math.hypot(dx,dy)*1.4,slow=hour>=17&&hour<=20&&b.id!=='bulua'&&b.id!=='port'?1.4:1;return{km,min:Math.max(3,km*3*slow)}};
const plan=()=>{const a=Z.find(z=>z.id===from),bad=live?roads():[];
 return Z.map(z=>{const g=a?drive(a,z):{km:0,min:0},ab=hour+Math.floor(((live?man().getUTCMinutes():0)+g.min)/60),v=raw(z,day+Math.floor(ab/24),ab%24),b=bad.filter(x=>P[x.p][1].includes(z.id));
  // each 8 minutes of driving costs one point of demand
  return{z,g,b,v:clamp(v),s:v-g.min/8-(b.length?2:0)-(!a&&z.id==='air'?6:0)}}).sort((x,y)=>y.s-x.s)};
let sel=null,db=null,mine={z:{},w:{},a:{},b:{},e:{}},busy=false,from='',view='map';
let map,heat,pins={},shapes=[];
if(self.L){
 map=L.map('map',{zoomControl:false,minZoom:10,maxZoom:16,zoomSnap:.25,maxBounds:[[8.1,124.2],[8.8,125]]});
 L.control.zoom({position:'topright'}).addTo(map);
 map.attributionControl.setPrefix(false).addAttribution('Boundaries: NAMRIA, PSA via OCHA');
 const paint=()=>{const c=getComputedStyle(document.documentElement),g=n=>{const e=document.createElement('i');e.style.color=`var(${n})`;document.body.append(e);const v=getComputedStyle(e).color;e.remove();return v};
  shapes[0].setStyle({fillColor:g('--town'),color:g('--line')});shapes[1].setStyle({fillColor:g('--land'),color:g('--line')})};
 map.createPane('land').style.zIndex=250;
 shapes=[TOWNS,BGY].map((g,i)=>L.geoJSON(g,{pane:'land',interactive:false,style:{weight:i?1:1.5,fillOpacity:1}}).addTo(map));paint();
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paint);
 const fit=()=>map.fitBounds([[8.441,124.602],[8.506,124.687]],{animate:false});fit();
 if(L.HeatLayer){const go=L.HeatLayer.prototype._redraw;L.HeatLayer.prototype._redraw=function(){if(!this._canvas.width||!this._canvas.height||!this._heat._width||!this._heat._height||!$('map').clientWidth){this._frame=null;return}go.call(this)}}
 if(L.heatLayer)heat=L.heatLayer([],{radius:innerWidth<600?40:55,blur:innerWidth<600?28:38,max:1,maxZoom:10,minOpacity:.12,gradient:{.25:'#ffe98a',.5:'#fbbf3a',.72:'#f2701d',1:'#cf1f10'}}).addTo(map);
 for(const z of Z){pins[z.id]=L.marker(z.p,{icon:L.divIcon({className:'pin',iconSize:[0,0],html:`<b></b><span style="transform:translate(${T[z.id]||'-50%,-32px'})">${z.n}</span>`}),alt:z.n,title:z.n}).addTo(map).on('click',()=>pick(z.id))}
 let fitted=$('map').clientWidth>0;new ResizeObserver(()=>{if(!$('map').clientWidth)return;map.invalidateSize();if(!fitted){fitted=true;fit()}draw()}).observe($('map'));
}else $('map').textContent='The map could not load. The ranked list below still works.';
function pick(id,move){sel=id;$('wmsg').textContent='';if(move&&view!=='map')show('map');$('msg').textContent='';draw();if(move&&map){map.setView(Z.find(z=>z.id===id).p,Math.max(map.getZoom(),13));if(innerWidth<860)scrollTo({top:0})}}
function draw(){
 drawRain();
 if(live){hour=man().getUTCHours();day=today()}
 const R=Z.map(z=>({z,v:score(z),r:raw(z)})).sort((a,b)=>b.r-a.r),bad=live?roads():[],inf=info(day);
 if(!sel)sel=R[0].z.id;
 $('hour').value=hour;$('hour').setAttribute('aria-valuetext',label(hour));$('when').textContent=live?'Now, '+label(hour)+' hour':(day===today()?'Today':new Date(day*864e5).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'}))+' at '+label(hour);if(document.activeElement!==$('date'))$('date').value=inf.iso;$('day').textContent=inf.t.length?'Counted for this day: '+inf.t.join(', ')+'.':'Usual weekday pattern.';if(rain)$('day').textContent+=' Rain mode is on.';$('now').hidden=live;
 if(heat&&$('map').clientWidth)heat.setLatLngs(Z.map(z=>[...z.p,(score(z)/10)**1.6]));
 for(const k in pins){const e=pins[k].getElement();if(e){e.classList.toggle('on',k===sel);e.classList.toggle('bad',bad.some(x=>P[x.p][1].includes(k)))}pins[k].setZIndexOffset(k===sel?1e3:0)}
 const z=Z.find(z=>z.id===sel),v=score(z),r=recent(sel);
 $('zn').textContent=z.n+': '+word(v).toLowerCase();$('zw').textContent=z.w;
 $('zr').textContent=!live?'Live reports show only at the current hour.':r.length?r.slice(0,3).map(x=>K[x.k][0]+', '+Math.max(0,Math.round((Date.now()-x.t)/6e4))+' min ago').join('. ')+'.':'No driver reports in the last 45 minutes.';
 $('post').hidden=!live;
 $('go').href=dirs(z);
 const cur=mine.z[sel]&&Date.now()-mine.z[sel].t<LIFE?mine.z[sel].k:'';
 for(const b of [...$('rep').children,...$('rk').children,...$('wb').children,$('add'),$('eadd')]){if(b.dataset.k&&K[b.dataset.k])b.setAttribute('aria-pressed',b.dataset.k===cur);b.disabled=!db||busy;b.style.opacity=db?1:.5}
 drawNext();drawRoads();drawArr();drawWas();drawEv();drawHelp();
 R.forEach(({z,v},i)=>{const li=rows[z.id],b=li.firstChild;b.children[0].textContent=z.n;b.children[1].textContent=word(v);b.children[2].firstChild.style.cssText=`width:${v*10}%;background:${col(v)}`;if($('list').children[i]!==li)$('list').insertBefore(li,$('list').children[i]||null)});
 if(db){const n=Z.reduce((s,z)=>s+recent(z.id).length,0);$('live').textContent=n?n+(n>1?' live reports':' live report')+' in 45 min':'Live, no reports yet'}
}
const dirs=z=>'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+encodeURIComponent(z.q);
const clock=t=>{const d=new Date(t+288e5),h=d.getUTCHours();return (h%12||12)+':'+String(d.getUTCMinutes()).padStart(2,'0')+(h<12?' AM':' PM')};
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<60?m+' min ago':Math.floor(m/60)+' hr ago'};
const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
function drawNext(){
 const L=plan(),a=L[0],stay=a.z.id===from,far=x=>x.g.min?'about '+Math.round(x.g.min/5||1)*5+' min away':from?'where you are':'';
 $('nk').textContent=stay?'Best choice: stay at':live?'Go next to':'At that hour, go to';$('nn').textContent=a.z.n;
 $('nw').textContent=[word(a.v),from&&!stay?far(a):'',a.b.length?'watch for '+a.b.map(x=>W[x.k][0].toLowerCase()+' at '+P[x.p][0]).join(', '):''].filter(Boolean).join(', ')+'.'+(from?'':' Choose where you are to count the driving time.');
 {const f=rain?FLOOD.filter(([p])=>P[p][1].includes(a.z.id)).map(([p])=>P[p][0]):[];if(f.length)$('nw').textContent+=' In rain, be careful at '+f.join(', ')+'.'}
 $('ngo').href=dirs(a.z);$('ngo').hidden=stay;
 [1,2].forEach(i=>{const x=L[i],b=$('nalt').children[i-1];b.children[0].textContent=x.z.n;b.children[1].textContent=[word(x.v),from?far(x):''].filter(Boolean).join(', ');b.onclick=()=>pick(x.z.id,1)});
}
// lists are rebuilt only when their text changes, so a button never moves under a finger
const fill=(u,items,none)=>{const key=JSON.stringify([items.map(i=>[i.b,i.x,i.btn]),!!db]);if(u.dataset.key===key)return;u.dataset.key=key;
 u.replaceChildren(...(items.length?items.map(i=>{const li=el('li'),s=el('span');s.append(el('b',i.b),' '+i.x);li.append(s);if(i.btn&&db){const b=el('button',i.btn);b.onclick=i.go;li.append(b)}return li}):[el('li',none,'s')]))};
function drawRoads(){
 const L=roads();
 $('warn').hidden=!L.length;if(L.length)$('warn').textContent='Road warning: '+L.slice(0,3).map(x=>W[x.k][0]+', '+P[x.p][0]).join('. ')+(L.length>3?'. And '+(L.length-3)+' more below':'')+'.';
 fill($('rl'),L.map(x=>({b:W[x.k][0]+':',x:P[x.p][0]+', '+ago(x.t),btn:'Clear now',go:()=>save(m=>{m.w[x.key]={t:Date.now(),ok:true}},$('rmsg'),'Marked clear for everyone.')})),db?'No road warnings from drivers.':'Live warnings unavailable.');
}
function drawArr(){
 const cut=live?Date.now()-18e5:at(day,hour),L=arrivals(day).concat(live?arrivals(day+1):[]).filter(x=>x.t>=cut);
 const on=x=>new Date(x+'T00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'}),i=info(day),f=LIST.flights[i.w];
 $('asrc').textContent=(f===i.iso?'Flights are from the list for this day.':'Flights are from the list for '+on(f)+', so some may be different.')+' Ferry times were last checked '+on(LIST.ferries)+'.';$('esrc').textContent=on(LIST.events);
 $('ah').textContent=live?'Next arrivals':'Arrivals from '+label(hour);
 for(const [u,y,n] of [['af','ferry',3],['ap','flight',5]])fill($(u),L.filter(x=>x.y===y).slice(0,n).map(x=>({b:(live&&x.t>=at(day+1,0)?'Tomorrow ':'')+clock(x.t),x:'from '+O[x.o]+', '+x.n,btn:x.id?'Remove':'',go:()=>save(m=>{delete m.a[x.id]},$('amsg'),'Arrival removed.')})),'None listed for the rest of this day.');
}
const wkey=()=>day+'_'+hour+'_'+sel;
function drawWas(){
 const ago=(Date.now()-at(day,hour))/36e5,z=Z.find(z=>z.id===sel),v=mine.b[wkey()],n=learned(z,day,hour).n;
 $('was').hidden=!(ago>=0&&ago<168);
 $('wq').textContent=live?'After waiting here: was it busy?':'Were you here at '+label(hour)+'? Was it busy?';
 for(const b of $('wb').children)b.setAttribute('aria-pressed',!!v&&v[0]===b.dataset.b);
 if(n)$('zr').textContent+=' '+n+(n>1?' driver answers have':' driver answer has')+' adjusted this estimate.';
}
function drawEv(){
 const seen={},L=events().filter(e=>e.t>Date.now()&&(e.id||!seen[e.n])&&(seen[e.n]=1)).slice(0,8);
 fill($('el'),L.map(e=>{const d=new Date(e.dn*864e5).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'}),z=Z.find(z=>z.id===e.z);
  return{b:d+':',x:e.n+(z?', near '+z.n:'')+'. '+(e.tbc?'Time not confirmed.':'Ends about '+clock(e.t)+'.')+(e.x?' '+e.x:'')+(e.by?' Added by a driver.':''),btn:e.id?'Remove':'',go:()=>save(m=>{delete m.e[e.id]},$('emsg'),'Event removed.')}}),'No events listed.');
}
const FIND=[['Gas station','gas station'],['Food open now','restaurant open now'],['Toilet','public toilet'],['24-hour store','24 hour convenience store'],['Tire repair','vulcanizing tire repair'],['Hospital','hospital']];
let near='';
function drawHelp(){const z=Z.find(z=>z.id===(near||from||sel));if($('hz').value!==z.id)$('hz').value=z.id;
 [...$('hf').children].forEach((a,i)=>a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(FIND[i][1]+' near '+z.q));
}
function show(v){view=v;$('app').dataset.view=v;for(const e of document.querySelectorAll('[data-in]'))e.hidden=e.dataset.in!==v;for(const b of $('nav').children)b.setAttribute('aria-pressed',b.dataset.v===v)}
const VIEWS=['map','arrivals','events','roads','help'];
const rows={};
for(const z of Z){const li=document.createElement('li');li.innerHTML='<button><span></span><span></span><i><b></b></i></button>';li.firstChild.onclick=()=>pick(z.id,1);rows[z.id]=li}
for(const k in K){const b=document.createElement('button');b.dataset.k=k;b.textContent=K[k][0];b.onclick=()=>send(k);$('rep').append(b)}
for(const k in W){const b=el('button',W[k][0]);b.dataset.k=k;b.onclick=()=>{const p=$('rp').value;if(!p){$('rmsg').textContent='Choose where the problem is first.';$('rp').focus();return}save(m=>{m.w[p+'_'+k]={t:Date.now()}},$('rmsg'),'Warning shared: '+W[k][0].toLowerCase()+', '+P[p][0]+'.')};$('rk').append(b)}
for(const [k,n] of [['b','Busy'],['o','Okay'],['e','Empty']]){const b=el('button',n);b.dataset.b=k;b.onclick=()=>{const key=wkey(),undo=mine.b[key]&&mine.b[key][0]===k;save(m=>{if(undo)delete m.b[key];else m.b[key]=k+(rain?'r':'')},$('wmsg'),undo?'Answer removed.':'Saved. Thank you, this will improve the estimate.')};$('wb').append(b)}
for(const [n] of FIND){const a=el('a',n,'b');a.target='_blank';a.rel='noopener';$('hf').append(a)}
for(const u of ['ez','hz'])$(u).append(...Z.map(z=>new Option(z.n,z.id)));
$('hz').onchange=e=>{near=e.target.value;drawHelp()};
const phone=(u,L)=>$(u).append(...L.map(([n,t])=>{const li=el('li'),a=el('a',t);a.href='tel:'+t.replace(/\D/g,'');li.append(el('span',n),a);return li}));
phone('hp',[['City police office','0917-771-3663'],['Station 1, Divisoria','0917-848-9327'],['Station 2, Cogon','0926-592-2662'],['Station 3, Agora','0905-214-9550'],['Station 4, Carmen','0997-380-7386'],['Station 5, Macabalan and Puntod','0917-129-0949'],['Station 6, Puerto','0998-598-6987'],['Station 7, Bulua','0905-482-2050'],['Station 8, Lumbia','0916-901-6552'],['Station 9, Nazareth and Macasandig','0977-012-8666'],['Station 10, Cugman','0917-118-3995']]);
phone('hb',[['Cogon','0926-752-0623'],['Lapasan','0997-182-1022'],['Carmen','0968-685-9369'],['Macabalan','0935-380-5117'],['Kauswagan','0927-840-9940'],['Bulua','0965-062-2007'],['Lumbia','0927-422-3410'],['Puerto','0905-700-8622']]);
phone('ht',[['Roads and Traffic Administration','0906-964-1092']]);
$('fl').append(...FLOOD.map(([p,y])=>{const li=el('li');li.append(el('b',P[p][0]),el('span',y,'s'));return li}));
for(const b of $('nav').children)b.onclick=()=>{show(b.dataset.v);history.replaceState(null,'','#'+b.dataset.v);scrollTo({top:0})};
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(VIEWS.includes(v))show(v)});
show(VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'map');
// rain mode is only on this phone and turns itself off after 3 hours
let rainAt=0;try{rainAt=+localStorage.getItem('cdo-rain')||0}catch(e){}
const drawRain=()=>{rain=Date.now()-rainAt<108e5;$('rain').setAttribute('aria-pressed',rain);$('rain').textContent='Rain mode: '+(rain?'on':'off');$('rn').hidden=!rain;
 if(rain)$('rn').textContent='Malls, terminals, home areas and the hospital are raised, as an estimate. Turns off by itself after 3 hours. See Roads for places that have flooded before.'};
$('rain').onclick=()=>{rainAt=rain?0:Date.now();try{localStorage.setItem('cdo-rain',rainAt)}catch(e){}draw()};
$('eadd').onclick=()=>{const n=$('en').value.trim(),d=Date.parse($('ed').value+'T00:00Z'),v=$('et').value,say=(x,i)=>{$('emsg').textContent=x;$(i).focus()};
 if(!n)return say('Enter the event name first.','en');if(isNaN(d))return say('Choose the day first.','ed');if(!v)return say('Enter the time it ends first.','et');
 const [h,m]=v.split(':'),t=at(d/864e5,+h+m/60);if(t<Date.now())return say('That time has already passed.','et');if(t>Date.now()+365*864e5)return say('Choose a day within one year.','ed');
 if(Object.keys(mine.e).length>=10){$('emsg').textContent='You already have 10 events shared. Remove one first.';return}
 save(o=>{o.e[Math.random().toString(36).slice(2,10)]={n:n.slice(0,40),z:$('ez').value,t}},$('emsg'),'Event shared.').then(ok=>{if(ok)$('en').value=$('et').value=''})};
for(const i of [1,2]){const b=el('button');b.append(el('span'),el('span','','s'));$('nalt').append(b)}
$('from').append(new Option('Choose your area',''),...Z.map(z=>new Option(z.n,z.id)));
$('rp').append(new Option('Choose a road or area',''),...Object.entries(P).map(([k,p])=>new Option(p[0],k)));
$('ao').append(...Object.entries(O).map(([k,n])=>new Option(n==='another place'?'Other':n,k)));
try{const f=localStorage.getItem('cdo-from');if(f&&Z.some(z=>z.id===f))from=$('from').value=f}catch(e){}
$('from').onchange=e=>{from=e.target.value;try{localStorage.setItem('cdo-from',from)}catch(x){}draw()};
$('date').onchange=e=>{const v=Date.parse(e.target.value+'T00:00Z');if(!isNaN(v)){day=Math.round(v/864e5);live=false;draw()}};
$('add').onclick=()=>{const v=$('at').value;if(!v){$('amsg').textContent='Enter the arrival time first.';$('at').focus();return}
 const [h,m]=v.split(':'),t=at(today()+ +$('ad').value,+h+m/60);if(t<Date.now()-18e5){$('amsg').textContent='That time has already passed. Choose Tomorrow or fix the time.';return}
 if(Object.keys(mine.a).length>=10){$('amsg').textContent='You already have 10 arrivals shared. Remove one first.';return}
 save(o=>{o.a[Math.random().toString(36).slice(2,10)]={y:$('ay').value,o:$('ao').value,t}},$('amsg'),'Arrival shared.').then(ok=>{if(ok)$('at').value=''})};
$('hour').oninput=e=>{hour=+e.target.value;live=false;draw()};$('now').onclick=()=>{live=true;draw()};
// one document per driver: z passenger reports, w road warnings, a arrivals, b was-it-busy answers, e events
async function save(change,msg,done){
 if(!db||busy)return false;busy=true;const n={z:{},w:{},a:{},b:{},e:{}},now=Date.now();let ok=false;
 for(const k in mine.z)if(now-mine.z[k].t<LIFE)n.z[k]=mine.z[k];
 for(const k in mine.w)if(now-mine.w[k].t<432e5)n.w[k]=mine.w[k];
 for(const k in mine.a)if(now-mine.a[k].t<72e5)n.a[k]=mine.a[k];
 for(const k in mine.e)if(now-mine.e[k].t<72e5)n.e[k]=mine.e[k];
 for(const k of Object.keys(mine.b).sort((a,b)=>parseInt(b)-parseInt(a)).slice(0,150))n.b[k]=mine.b[k];
 change(n);draw();
 try{await db.doc('reports/'+me).set(n);mine=n;setDocs(docs.filter(d=>d.id!==me).concat({id:me,...n}));msg.textContent=done;ok=true}
 catch(e){msg.textContent='Not sent. Check your signal and try again.'}
 busy=false;draw();return ok}
function send(k){const id=sel,undo=mine.z[id]&&Date.now()-mine.z[id].t<LIFE&&mine.z[id].k===k;
 save(n=>{if(undo)delete n.z[id];else n.z[id]={k,t:Date.now()}},$('msg'),undo?'Report removed.':'Shared. Tap it again to remove it.')}
// Shift alert: opens once per shift on each phone. Uses the scheduled alert in alerts/latest when it is for this shift, otherwise the map's own estimates.
let news=null,seen='';try{seen=localStorage.getItem('cdo-alert')||''}catch(e){}
const shift=()=>{const h=man().getUTCHours(),s=[[5,9,'Morning'],[15,19,'Afternoon'],[19,23,'Evening']].find(([a,b])=>h>=a&&h<b);return s?{a:h,b:s[1],n:s[2],key:info(today()).iso+'_'+s[0]}:{a:h,b:Math.min(h+4,24),n:'',key:''}};
function drawAlert(){
 const s=shift(),fresh=news&&typeof news.text==='string'&&s.key&&news.key===s.key;$('ah0').textContent=(s.n||'Next hours')+(s.n?' shift alert':'');
 if(fresh){$('at0').textContent=news.text.slice(0,2000);$('as0').textContent=typeof news.t==='number'?'Sent at '+clock(news.t)+'. The map may have changed since then.':'';return}
 const f=forecast(s.a,s.b),ferry=f.arrivals.some(x=>x.includes(' ferry ')),top=f.areas.filter(x=>x.area!=='Laguindingan airport'&&(x.area!=='Macabalan port'||ferry)).slice(0,3);
 $('at0').textContent=['Best area: '+top[0].area+', '+f.hours,'',...top.map((x,i)=>(i+1)+'. '+x.area+': '+x.level.toLowerCase()+', best at '+x.best_hours.join(', ')),'',f.recent_driver_reports.length?'Drivers: '+f.recent_driver_reports.slice(0,3).join('. '):'No recent driver reports.',...(f.road_warnings.length?['Road warnings: '+f.road_warnings.slice(0,3).join('. ')]:[]),'','Check your phone only while parked.'].join('\n');
 $('as0').textContent='This is an estimate from the map. News and weather are not checked here.'}
function openAlert(){drawAlert();if(!$('alert').open)$('alert').showModal()}
function tickAlert(){const k=shift().key;if($('alert').open)drawAlert();else if(k&&k!==seen&&!document.hidden&&!$('app').hidden)openAlert()}
$('aopen').onclick=openAlert;$('aok').onclick=()=>$('alert').close();
$('alert').addEventListener('close',()=>{const k=shift().key;if(!k)return;seen=k;try{localStorage.setItem('cdo-alert',k)}catch(e){}});
document.addEventListener('visibilitychange',tickAlert);
draw();setInterval(draw,3e4);tickAlert();setInterval(tickAlert,3e4);
(async()=>{
 const off=()=>{if(!db)$('live').textContent='Estimates only, live reports unavailable'};const t=setTimeout(off,1e4);
 try{const [d,u]=self.taxi?[taxi.db,taxi.user]:[];
  const id=u&&await u.id();if(!d||!id)return off();
  d.doc('alerts/latest').onSnapshot(s=>{news=s.exists?s.data():null;tickAlert()},()=>{});
  d.doc('alerts/listings').onSnapshot(s=>{if(s.exists&&!setListings(s.data()))draw()},()=>{});
  d.collection('reports').onSnapshot(s=>{clearTimeout(t);setDocs(s.docs.map(x=>({...x.data(),id:x.id})));const m=docs.find(x=>x.id===id);me=id;if(!busy)mine={z:{...m?.z},w:{...m?.w},a:{...m?.a},b:{...m?.b},e:{...m?.e}};if(!s.metadata?.fromCache)db=d;draw()},()=>{db=null;off();draw()});
 }catch(e){off()}
})();
}
