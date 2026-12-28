'use strict';
if(top!==self){document.documentElement.textContent='';throw new Error('framed')}
const SALT='5d05c52cbc411066028bf299564eca17',ITER=1000000,VER='e9644df917';
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- storage ---------- */
let S={};try{S=JSON.parse(localStorage.getItem('ldn')||'{}')||{}}catch(e){S={}}
const save=()=>{try{localStorage.setItem('ldn',JSON.stringify(S))}catch(e){}};
function idb(store,mode,fn){return new Promise((ok,no)=>{let r;try{r=indexedDB.open('ldn',1)}catch(e){return no(e)}
 r.onupgradeneeded=()=>{r.result.createObjectStore('k');r.result.createObjectStore('f')};
 r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction(store,mode),q=fn(t.objectStore(store));t.oncomplete=()=>{ok(q&&q.result);r.result.close()};t.onerror=()=>no(t.error)}})}

/* ---------- crypto ---------- */
const norm=s=>s.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآا]/g,'ا').replace(/ة/g,'ه').replace(/[ىئي]/g,'ي').replace(/ؤ/g,'و')
 .replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).toLowerCase().replace(/[^\u0621-\u064Aa-z0-9]/g,'');
const hex=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
async function derive(code){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(norm(code)),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:hex(SALT),iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
let KEY;
async function seal(f){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv,t:f.type,c:await crypto.subtle.encrypt({name:'AES-GCM',iv},KEY,await f.arrayBuffer())}}
const unseal=async o=>new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:o.iv},KEY,o.c)],{type:o.t});
let D,URLS=[];
async function openData(key){
 const res=await fetch('data.bin?'+VER);if(!res.ok)throw new Error('net');
 const buf=new Uint8Array(await res.arrayBuffer());
 const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.subarray(0,12)},key,buf.subarray(12)));
 const n=new DataView(plain.buffer).getUint32(0);
 D=JSON.parse(new TextDecoder().decode(plain.subarray(4,4+n)));
 HOTEL=D.hotel.name+', '+D.hotel.addr;goHotel='https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(HOTEL);
 let off=4+n;URLS=D.media.map(([m,len])=>{const u=URL.createObjectURL(new Blob([plain.subarray(off,off+len)],{type:m}));off+=len;return u});
}
async function unlock(key){await openData(key);KEY=key;$('#lock').hidden=true;$('#app').hidden=false;start()}

/* ---------- icons ---------- */
const P={walk:'<circle cx="13" cy="4" r="2"/><path d="M12 8l-3 3-1 4M12 8l3 4 3 1M12 8v6l3 3 1 5M11 14l-3 8"/>',
tube:'<circle cx="12" cy="12" r="8"/><path d="M2 12h20" stroke-width="4"/>',
home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',cal:'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',
pin:'<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
sos:'<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>',ticket:'<path d="M3 7h18v3.500a1.8 1.8 0 000 3.600V18H3v-3.900a1.8 1.8 0 000-3.600zM14 7v11" />',
back:'<path d="M9 5l7 7-7 7"/>',check:'<path d="M5 13l4 4L19 7"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
food:'<path d="M7 3v8M4 3v4a3 3 0 006 0V3M7 11v10M17 3c-2 1-3 4-3 8h3v10"/>',
more:'<circle cx="5" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="19" cy="12" r="1.500"/>'};
const ic=(n,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const gmap=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
let HOTEL='',goHotel='';
const ext=(href,label,cls='')=>`<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

/* ---------- time (London) ---------- */
function now(){if(S.preview){const [d,m]=S.preview;return{year:D.start[0],month:D.start[1],day:d,min:m}}
 const p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).forEach(x=>p[x.type]=+x.value);
 return{year:p.year,month:p.month,day:p.day,min:p.hour*60+p.minute}}
const inTrip=t=>t.year===D.start[0]&&t.month===D.start[1]&&t.day>=D.start[2]&&t.day<=D.days[D.days.length-1].n;
const day=n=>D.days.find(d=>d.n===+n);
const dur=m=>m<60?m+' دقيقة':(Math.floor(m/60)===1?'ساعة':Math.floor(m/60)===2?'ساعتين':Math.floor(m/60)+' ساعات')+(m%60?' و'+(m%60)+' دقيقة':'');
const mins12=s=>{const [a,b]=s.split(':').map(Number);return a*60+b};
/* prayer strings are 12h without am/pm */
const pmins=(s,i)=>{let [a,b]=s.split(':').map(Number);if(i>=2){a=a%12+12}return a*60+b};

/* ---------- content helpers ---------- */
function hydrate(root){$$('img[data-i]',root).forEach(im=>{im.src=URLS[+im.dataset.i];im.loading='lazy'});
 $$('a[href^="http"]',root).forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
 $$('a[href^="#p"]',root).forEach(a=>a.onclick=e=>{e.preventDefault();location.hash='#/place/'+a.getAttribute('href').slice(1)});
 $$('label.ck input',root).forEach(x=>{const k='c:'+(x.dataset.k||x.parentNode.textContent.trim());x.checked=!!S[k];x.onchange=()=>{S[k]=x.checked;save();if(x.checked)buzz()}});
 $$('textarea',root).forEach(t=>{const k='n:'+(t.dataset.note||'');t.value=S[k]||'';t.oninput=()=>{S[k]=t.value;save()};t.setAttribute('aria-label','ملاحظاتكم')});
 $$('.say[data-say]',root).forEach(b=>b.onclick=()=>speak(b));
 $$('button.copy',root).forEach(b=>b.onclick=()=>copy(b.dataset.c));
 $$('ul.opts',root).forEach(u=>{const k='r:'+(u.closest('[data-stop]')||{dataset:{}}).dataset.stop;
  $$(':scope>li',u).forEach(li=>{const name=li.querySelector('bdi')?.textContent||li.textContent.trim().slice(0,30);
   const b=h('button','pick');b.type='button';const paint=()=>{const on=S[k]===name;li.classList.toggle('sel',on);b.textContent=on?'اخترناه':'نختار هذا';b.setAttribute('aria-pressed',on)};
   b.onclick=()=>{S[k]=S[k]===name?'':name;save();$$(':scope>li',u).forEach(x=>x._p&&x._p());buzz()};li._p=paint;li.appendChild(b);paint()})});
 return root}
function toast(t){const d=h('div','toast');d.textContent=t;d.setAttribute('role','status');document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}
function buzz(){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}
function copy(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('انتسخ'),()=>toast(t))}
function speak(b){const SS=window.speechSynthesis,sp=b.querySelector('span')||b;if(!SS)return toast('الصوت ما يشتغل هنا');
 if(SS.speaking){SS.cancel();sp.textContent='اسمعوها';return}const u=new SpeechSynthesisUtterance(b.dataset.say);u.lang='ar-SA';u.rate=.95;const v=SS.getVoices().find(v=>v.lang.startsWith('ar'));if(v)u.voice=v;u.onend=u.onerror=()=>sp.textContent='اسمعوها';sp.textContent='وقفوا الصوت';SS.speak(u)}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const box=h('div','confetti');for(let i=0;i<70;i++){const p=h('i');p.style.cssText=`left:${Math.random()*100}%;background:${['#ffc93c','#1d5bff','#d7262e','#0E8C72','#fff'][i%5]};animation-delay:${Math.random()*.5}s;animation-duration:${1.6+Math.random()}s;transform:rotate(${Math.random()*360}deg)`;box.appendChild(p)}document.body.appendChild(box);setTimeout(()=>box.remove(),3200)}

/* ---------- full screen layer ---------- */
let lockScr=null;
async function awake(){try{lockScr=await navigator.wakeLock.request('screen')}catch(e){}}
function layer(el){const L=$('#layer');L.innerHTML='';L.appendChild(el);L.className='on';document.body.classList.add('noscroll');history.pushState({layer:1},'')}
function closeLayer(pop){const L=$('#layer');if(!L.classList.contains('on'))return false;L.className='';L.innerHTML='';document.body.classList.remove('noscroll');lockScr&&lockScr.release().catch(()=>{});lockScr=null;if(!pop)history.back();return true}
addEventListener('popstate',()=>closeLayer(true));
function big(title,text,sub){const d=h('div','bigcard');d.innerHTML=`<button class="x" type="button">إغلاق</button><small>${esc(title)}</small><p dir="auto">${esc(text)}</p>${sub?`<em>${esc(sub)}</em>`:''}`;$('.x',d).onclick=()=>closeLayer();layer(d);awake()}

/* ---------- tickets ---------- */
function viewer(slides,start=0){
 const v=h('div','viewer');v.innerHTML=`<header><b></b><button class="x" type="button">إغلاق</button></header><div class="rail" dir="ltr"></div><footer dir="ltr"><button class="pv" type="button">السابقة</button><span class="cnt"></span><button class="nx" type="button">التالية</button></footer><p class="hint">ارفعوا سطوع الجوال قبل البوابة</p>`;
 const rail=$('.rail',v);slides.forEach(s=>{const f=h('figure');f.innerHTML=`<img alt="${esc(s.cap)}" src="${s.src}">`;f.onclick=()=>f.classList.toggle('zoom');rail.appendChild(f)});
 const paint=()=>{const i=Math.min(slides.length-1,Math.max(0,Math.round(rail.scrollLeft/rail.clientWidth)));$('header b',v).textContent=slides[i].cap;$('.cnt',v).textContent=(i+1)+' / '+slides.length};
 rail.onscroll=()=>requestAnimationFrame(paint);
 $('.pv',v).onclick=()=>rail.scrollBy({left:-rail.clientWidth,behavior:'smooth'});$('.nx',v).onclick=()=>rail.scrollBy({left:rail.clientWidth,behavior:'smooth'});
 if(slides.length<2)$('footer',v).hidden=true;
 $('.x',v).onclick=()=>closeLayer();layer(v);rail.scrollLeft=start*rail.clientWidth;paint();awake()}
const tname=t=>t.name+(t.time?' '+t.time:'');
function openTicket(k,person){const t=D.tickets.find(t=>t.k===k);if(!t)return;
 viewer(t.pages.map((p,i)=>({src:URLS[p],cap:t.per?D.people[i]+' · '+t.name+(t.info[i]?' · '+t.info[i]:''):t.name+' '+(i+1)})),person||0)}
function openPerson(i,n){const list=D.tickets.filter(t=>t.per&&(!n||t.day===n));viewer(list.map(t=>({src:URLS[t.pages[i]],cap:D.people[i]+' · '+tname(t)+' · يوم '+t.day})))}
function todayTicketButtons(d){return D.tickets.filter(t=>t.day===d.n).map(t=>`<button type="button" class="tbtn" data-t="${t.k}">${ic('ticket',18)} ${esc(t.name)}</button>`).join('')}
const wireT=root=>$$('[data-t]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();openTicket(b.dataset.t)});

/* ---------- views ---------- */
const V=()=>$('#view');
function heroBox(img,small,title,cls='',back){return `<header class="hero ${cls}">${img!=null?`<img alt="" src="${URLS[img]}">`:''}${back?`<a class="back" href="${back}" aria-label="رجوع">${ic('back')}</a>`:''}<div><small>${esc(small)}</small><h1>${esc(title)}</h1></div></header>`}
function nextStop(d,t){const today=inTrip(t)&&t.day===d.n;return d.stops.find(s=>!S['done:'+s.id]&&(!today||s.m==null||s.m>t.min-25))}
function thumb(d,s){const p=d.places.find(p=>s.places.includes(p.id)&&p.img!=null);return p?`<img alt="" loading="lazy" src="${URLS[p.img]}">`:`<span class="ph0 k-${s.kind}">${ic(s.kind==='food'?'food':s.kind==='book'?'ticket':'pin',24)}</span>`}
function prayerStrip(d){const t=now(),today=inTrip(t)&&t.day===d.n;let nxt=-1;if(today)nxt=d.prayer.findIndex((p,i)=>i!==1&&pmins(p,i)>t.min);
 const names=['الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];
 return `<section class="pray" aria-label="أوقات الصلاة">${d.prayer.map((p,i)=>`<div class="${i===nxt?'nx':''}${i===1?' sun':''}"><small>${names[i]}</small><b>${p}</b></div>`).join('')}</section>
 <p class="praynote">${today&&nxt>=0?`باقي على ${names[nxt]} ${dur(pmins(d.prayer[nxt],nxt)-t.min)} · `:''}${ext(gmap('mosque near me'),'أقرب مسجد')} · القبلة جنوب شرق · من التقويم الموحد لمساجد لندن</p>`}
function nextCard(d){const t=now(),today=inTrip(t)&&t.day===d.n,s=nextStop(d,t);
 if(!s){return `<section class="next done-all"><h2>خلصتوا يومكم</h2><p>يعطيكم العافية. ارتاحوا وجهزوا لبكرة.</p>${ext(goHotel,'ودونا للفندق','btn')}</section>`}
 const sel=S['r:'+s.id],left=today&&s.m!=null?s.m-t.min:null;
 const tr=s.trips.length?d.trips[s.trips[0]]:null;
 return `<section class="next"><small>${left==null?'أول محطة':left>0?'الخطوة الجاية، بعد '+dur(left):'الحين'} · ${esc(s.time)}</small><h2>${esc(sel||s.title)}</h2>${tr&&tr.sub?`<p>${ic(tr.sub.includes('مشي')?'walk':'tube',18)} ${esc(tr.sub)}</p>`:''}
 <div class="row">${s.trips.length?`<a class="btn" href="#/stop/${s.id}/go">كيف نروح؟</a>`:`<a class="btn" href="#/stop/${s.id}">التفاصيل</a>`}${s.tix?`<button type="button" class="btn alt" data-t="${s.tix}">التذاكر</button>`:''}</div></section>`}
function progress(d){const n=d.stops.filter(s=>S['done:'+s.id]).length;return `<div class="prog" role="progressbar" aria-label="التقدم" aria-valuemin="0" aria-valuemax="${d.stops.length}" aria-valuenow="${n}"><span style="width:${100*n/d.stops.length}%"></span><em class="bus" style="right:calc(${100*n/d.stops.length}% - 14px)"></em></div><p class="progt">خلصتوا ${n} من ${d.stops.length}</p>`}
function timeline(d){const t=now(),today=inTrip(t)&&t.day===d.n,nx=nextStop(d,t);
 return `<ol class="tl">${d.stops.map(s=>`<li class="${S['done:'+s.id]?'fin':''} ${today&&nx&&nx.id===s.id?'now':''}"><time>${esc(s.time.replace(/ (ص|م)$/,''))}<i>${/(ص|م)$/.test(s.time)?s.time.slice(-1):''}</i></time>
 <button type="button" class="dot" data-done="${s.id}" aria-label="علّموها خلصت: ${esc(s.title)}" aria-pressed="${!!S['done:'+s.id]}">${ic('check',16)}</button>
 <a class="card" href="#/stop/${s.id}">${thumb(d,s)}<span><b>${esc(S['r:'+s.id]||s.title)}</b><small>${s.kind==='book'?'محجوز':s.kind==='food'?'أكل':'محطة'}${s.trips.length?' · فيها طريقة الوصول':''}</small></span></a></li>`).join('')}</ol>`}
function wireDone(root,d){$$('[data-done]',root).forEach(b=>b.onclick=()=>{const k='done:'+b.dataset.done;S[k]=!S[k];save();buzz();const all=d.stops.every(s=>S['done:'+s.id]);const y=scrollY;route(true);scrollTo(0,y);if(S[k]&&all)confetti()})}
const trip=tr=>`<details class="trip"><summary><span class="tt"><b>${esc(tr.title)}</b><small>${esc(tr.sub)}</small></span><time>${esc(tr.time)}</time></summary><div class="in">${tr.body}</div></details>`;

function vDay(n,tab,home){const d=day(n),t=now();tab=tab||'plan';
 const idx=D.days.indexOf(d)+1;
 let greet='';if(home){if(inTrip(t)){greet=t.min<240?'ليلة سعيدة':t.min<720?'صباح الخير':t.min<1320?'مساء الخير':'ليلة سعيدة'}else if(Date.UTC(t.year,t.month-1,t.day)<Date.UTC(D.start[0],D.start[1]-1,D.start[2])){const left=Math.ceil((Date.UTC(D.start[0],D.start[1]-1,D.start[2],1)-Date.now())/864e5);greet=left>2?`باقي ${left} ${left<11?'أيام':'يوم'} على الإقلاع`:left===2?'باقي يومين على الإقلاع':'الرحلة بكرة'}else greet='الحمدلله على السلامة'}
 let html=heroBox(d.hero,(home?greet+' · ':'')+d.date+'، اليوم '+idx+' من '+D.days.length,d.title,'',home?null:'#/days');
 html+=`<div class="daynav">${D.days.map(x=>`<a href="#/day/${x.n}" class="${x.n===d.n?'on':''}" aria-label="${esc(x.date)}"><b>${x.n}</b><small>${x.date.split(' ')[0]}</small></a>`).join('')}</div><div class="body">`;
 html+=`<div class="tabs" role="tablist">${[['plan','خطتنا'],['go','كيف نروح'],['guide','المرشد']].map(([k,l])=>`<a role="tab" aria-selected="${tab===k}" class="${tab===k?'on':''}" href="#/day/${d.n}/${k}">${l}</a>`).join('')}</div>`;
 if(tab==='plan'){const tb=todayTicketButtons(d);
  html+=nextCard(d)+prayerStrip(d)+(d.weather?`<p class="wx">${esc(d.weather)}</p>`:'')+(tb?`<div class="tix-row">${tb}</div>`:'')+d.kind+progress(d)+timeline(d)+d.check+d.near+d.extra+`<button type="button" class="ghost" id="share">انسخوا برنامج اليوم</button>`}
 else if(tab==='go'){html+=d.watch+`<p class="hint2">${d.trips.length} مشاوير بالترتيب. اضغطوا على أي مشوار.</p>`+d.trips.map(trip).join('')+`<a class="ghost" href="#/howto">أول مرة؟ كيف المترو والباص والدفع</a>`}
 else{html+=(d.theme?`<p class="wx">${esc(d.theme)}</p>`:'')+`<div class="plist">${d.places.map(p=>`<a href="#/place/${p.id}">${p.img!=null?`<img alt="" loading="lazy" src="${URLS[p.img]}">`:'<span class="ph0"></span>'}<div><small>${esc(p.time)}</small><b>${esc(p.title)}</b><i dir="ltr">${esc(p.en)}</i></div></a>`).join('')}</div>`+d.wear+d.events}
 html+='</div>';V().innerHTML=html;hydrate(V());wireT(V());wireDone(V(),d);
 const on=$('.daynav .on');if(on){const s=on.parentNode;s.scrollLeft+=on.getBoundingClientRect().left-s.getBoundingClientRect().left-s.clientWidth/2+24}
 const sh=$('#share');if(sh)sh.onclick=()=>{const txt=d.date+' - '+d.title+'\n'+d.stops.map(s=>s.time+' '+(S['r:'+s.id]||s.title)).join('\n');navigator.share?navigator.share({text:txt}).catch(()=>{}):copy(txt)}}

function findStop(id){const d=day(id.split('-')[0]);return[d,d&&d.stops.find(s=>s.id===id)]}
function placeBlock(p){return `${p.art?`<div class="art">${p.art}</div>`:''}<div class="bd">${p.body}</div>`}
function vStop(id,tab){const[d,s]=findStop(id);if(!s)return go('#/');
 const places=s.places.map(i=>d.places.find(p=>p.id===i)),p=places.find(p=>p.img!=null);
 tab=tab||(places.length?'place':'plan');if(tab==='place'&&!places.length)tab='plan';
 let html=heroBox(p?p.img:d.hero,s.time+(s.kind==='book'?'، محجوز':'')+' · '+d.date,s.title,'sm','#/day/'+d.n);
 const tabs=[['place','المكان',places.length],['go','كيف نروح',true],['plan','خطتنا',true]].filter(x=>x[2]);
 html+=`<div class="body"><div class="tabs">${tabs.map(([k,l])=>`<a class="${tab===k?'on':''}" href="#/stop/${id}/${k}" data-r>${l}</a>`).join('')}</div>`;
 if(tab==='place')html+=places.map(p=>(places.length>1?`<h3 class="sec">${esc(p.title)}</h3>`:'')+placeBlock(p)).join('');
 else if(tab==='go'){html+=s.trips.length?s.trips.map(i=>trip(d.trips[i]).replace('<details class="trip">','<details class="trip" open>')).join(''):`<p class="empty">ما يحتاج مشوار جديد هنا.</p>`;
  html+=`<div class="row">${s.map?ext(s.map,'الموقع على الخريطة','btn blue'):''}${ext(goHotel,'رجعونا للفندق','btn')}</div><a class="ghost" href="#/howto">أول مرة؟ كيف المترو والباص والدفع</a>`}
 else html+=(s.tix?`<div class="tix-row"><button type="button" class="tbtn" data-t="${s.tix}">${ic('ticket',18)} افتحوا التذاكر</button></div>`:'')+`<div class="plan" data-stop="${s.id}">${s.body}</div><button type="button" class="btn blue wide" id="fin">${S['done:'+s.id]?'رجّعوها ما خلصت':'خلصنا من هنا'}</button>`;
 html+='</div>';V().innerHTML=html;hydrate(V());wireT(V());
 $$('[data-r]').forEach(a=>a.onclick=e=>{e.preventDefault();history.replaceState(null,'',a.getAttribute('href'));route()});
 const f=$('#fin');if(f)f.onclick=()=>{const k='done:'+s.id;S[k]=!S[k];save();buzz();if(S[k]){toast('تمت');if(d.stops.every(x=>S['done:'+x.id]))confetti();go('#/day/'+d.n)}else route()}}
function vPlace(id){const d=D.days.find(d=>d.places.some(p=>p.id===id));if(!d)return go('#/');const s=d.stops.find(s=>s.places.includes(id)),p=d.places.find(p=>p.id===id);
 V().innerHTML=heroBox(p.img!=null?p.img:d.hero,p.time+' · '+d.date,p.title,'sm','#/day/'+d.n+'/guide')+`<div class="body">${placeBlock(p)}<a class="btn blue wide" href="#/stop/${s.id}/go">كيف نروح؟</a></div>`;hydrate(V())}

function vDays(){const t=now();V().innerHTML=`<header class="top"><h1>الرحلة كلها</h1><p>${D.range}</p></header><div class="body"><a class="searchbar" href="#/search">${ic('search',20)} ابحثوا عن مكان أو مطعم</a><div class="days">${D.days.map(d=>{const n=d.stops.filter(s=>S['done:'+s.id]).length;return `<a href="#/day/${d.n}" class="${inTrip(t)&&t.day===d.n?'today':''}"><img alt="" loading="lazy" src="${URLS[d.hero]}"><div><small>${esc(d.date)}</small><b>${esc(d.title)}</b><span class="mini"><i style="width:${100*n/d.stops.length}%"></i></span></div></a>`}).join('')}</div></div>`}

function vSearch(){V().innerHTML=`<header class="top"><a class="back" href="#/days" aria-label="رجوع">${ic('back')}</a><h1>البحث</h1></header><div class="body"><input class="field" id="q" type="search" placeholder="مثال: قهوة، هارودز، Padella" aria-label="بحث"><div id="res" class="res"></div></div>`;
 const strip=s=>{const e=h('div',null,s);$$('svg',e).forEach(x=>x.remove());return e.textContent};
 const idx=[];D.days.forEach(d=>{d.stops.forEach(s=>idx.push([s.title,d.date+' · '+s.time,'#/stop/'+s.id+'/plan',s.title+' '+strip(s.body)]));d.places.forEach(p=>idx.push([p.title,'المرشد · '+d.date,'#/place/'+p.id,p.title+' '+p.en+' '+strip(p.body)]));d.trips.forEach(tr=>idx.push([tr.title,'الطريق · '+d.date,'#/day/'+d.n+'/go',tr.title+' '+strip(tr.body)]))});
 const q=$('#q');q.oninput=()=>{const v=norm(q.value);S.q=q.value;const r=$('#res');if(v.length<2){r.innerHTML='';return}
  const hit=idx.filter(x=>norm(x[3]).includes(v)).sort((a,b)=>norm(b[0]).includes(v)-norm(a[0]).includes(v)).slice(0,25);
  r.innerHTML=hit.map(x=>`<a href="${x[2]}"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></a>`).join('')||'<p class="empty">ما لقينا شي، جربوا كلمة ثانية.</p>'};
 if(S.q){q.value=S.q;q.oninput()}}

function vTickets(){const mode=S.tmode||'person';
 let html=`<header class="top"><h1>التذاكر</h1><p>كلها محفوظة وتفتح بدون نت</p></header><div class="body"><div class="tabs"><button type="button" class="${mode==='person'?'on':''}" data-m="person">بالأسماء</button><button type="button" class="${mode==='event'?'on':''}" data-m="event">بالأماكن</button></div>`;
 if(mode==='person'){html+=`<div class="people">${D.people.map((n,i)=>`<section class="person"><button type="button" class="ph1" data-p="${i}"><em>${n[0]}</em><span><b>${n}</b><small>${i===D.child?'تذاكرها على جوالكم':'كل تذاكر الرحلة'}</small></span></button><div>${D.tickets.filter(t=>t.per).map(t=>`<button type="button" data-one="${t.k}:${i}"><small>${t.day}</small>${esc(t.name)}</button>`).join('')}</div></section>`).join('')}</div><h3 class="sec">حجوزات مشتركة</h3>`}
 const list=D.tickets.filter(t=>mode==='event'||!t.per).sort((a,b)=>a.day-b.day);
 html+=list.map(t=>`<article class="stub ${S['used:'+t.k]?'used':''}"><button type="button" class="open" data-t="${t.k}"><time><b>${t.day}</b><small>${D.month}</small></time><span><b>${esc(t.name)}</b><small>${t.time?esc(t.time)+' · ':''}${t.per?'5 تذاكر':'مستند'}${t.note?' · '+esc(t.note):''}</small></span></button><div class="stubf">${t.order?`<button type="button" class="copy" data-c="${esc(t.order)}">رقم الطلب <bdi dir="ltr">${esc(t.order)}</bdi></button>`:'<span></span>'}<button type="button" data-used="${t.k}">${S['used:'+t.k]?'رجعوها':'استخدمناها'}</button></div></article>`).join('');
 html+=`<h3 class="sec">أضيفوا ملفاتكم</h3><p class="hint2">تأشيرة ETA، الجوازات، تذاكر طيران الباقين. تنحفظ في هذا الجوال فقط.</p><div id="mine" class="mine"></div><label class="ghost">أضيفوا صورة<input id="addf" type="file" accept="image/*" multiple hidden></label></div>`;
 V().innerHTML=html;hydrate(V());wireT(V());
 $$('[data-m]').forEach(b=>b.onclick=()=>{S.tmode=b.dataset.m;save();route()});
 $$('[data-p]').forEach(b=>b.onclick=()=>openPerson(+b.dataset.p));
 $$('[data-one]').forEach(b=>b.onclick=()=>{const[k,i]=b.dataset.one.split(':');openTicket(k,+i)});
 $$('[data-used]').forEach(b=>b.onclick=()=>{const k='used:'+b.dataset.used;S[k]=!S[k];save();const y=scrollY;route(true);scrollTo(0,y)});
 mine();$('#addf').onchange=async e=>{try{for(const f of e.target.files){const x=await seal(f);await idb('f','readwrite',o=>o.put(x,Date.now()+'-'+Math.random()))};toast('انحفظت');mine()}catch(x){toast('ما قدرنا نحفظها، خلوها في صور الجوال')}}}
async function mine(){const box=$('#mine');if(!box)return;try{const keys=await idb('f','readonly',o=>o.getAllKeys()),vals=(await Promise.all((await idb('f','readonly',o=>o.getAll())).map(x=>unseal(x).catch(()=>null)))).filter(Boolean);
 box.innerHTML='';vals.forEach((f,i)=>{const u=URL.createObjectURL(f),d=h('div');d.innerHTML=`<button type="button" class="see"><img alt="ملف ${i+1}" src="${u}"></button><button type="button" class="del">حذف</button>`;
 $('.see',d).onclick=()=>viewer(vals.map((v,j)=>({src:URL.createObjectURL(v),cap:'ملف '+(j+1)})),i);const del=$('.del',d);del.onclick=async()=>{if(!del.dataset.s){del.dataset.s=1;del.textContent='متأكدين؟';return}await idb('f','readwrite',o=>o.delete(keys[i]));mine()};box.appendChild(d)})}catch(e){}}

function vNear(){const t=now(),d=day(inTrip(t)?t.day:8),s=nextStop(d,t);
 const items=[['حمامات','public toilets'],['مسجد','mosque'],['قهوة','coffee'],['أكل حلال','halal food'],['سوبرماركت','supermarket'],['صيدلية','pharmacy'],['صراف','ATM'],['محطة مترو','underground station'],['مستشفى','hospital A&E']];
 V().innerHTML=`<header class="top"><h1>قريب مني</h1><p>تفتح في خرائط قوقل وتحتاج نت</p></header><div class="body"><a class="hotelgo" href="${esc(goHotel)}" target="_blank" rel="noopener noreferrer">${ic('home',30)}<span><b>رجعونا للفندق</b><small>بالمواصلات من مكانكم الحين</small></span></a><div class="tiles">${items.map(([a,q])=>ext(gmap(q+' near me'),`<span>${ic('pin',26)}</span>${a}`)).join('')}</div>
 <h3 class="sec">مباشر من المصدر</h3><div class="row">${ext('https://www.bbc.com/weather/2643743','الطقس الحين','btn alt')}${ext('https://tfl.gov.uk/tube-dlr-overground/status/','أعطال المترو','btn alt')}${ext('https://tfl.gov.uk/plan-a-journey/','مخطط الرحلة','btn alt')}</div>
 <h3 class="sec">فندقنا</h3><div class="box"><p dir="ltr">${esc(HOTEL)}</p><p class="hint2">${D.hotel.note}</p><div class="row">${ext(gmap(HOTEL),'على الخريطة','btn alt')}<a class="btn" href="tel:${D.hotel.tel}">اتصلوا</a></div></div>
 ${s?`<h3 class="sec">جنب محطتكم الجاية: ${esc(s.title)}</h3><div class="row">${ext(gmap('toilets near '+s.title+' London'),'حمام','btn alt')}${ext(gmap('coffee near '+s.title+' London'),'قهوة','btn alt')}${ext(gmap('mosque near '+s.title+' London'),'مسجد','btn alt')}</div>`:''}</div>`}

const PHRASES=[['وين دورات المياه؟','Where are the toilets, please?'],['حجزنا أونلاين، هذي تذاكرنا','We booked online. Here are our tickets.'],['هل الأكل حلال؟','Is the food halal?'],['بدون لحم خنزير ولا كحول','No pork and no alcohol, please.'],['الحساب لو سمحت','Could we have the bill, please?'],['ممكن تصورنا؟','Could you take a photo of us, please?'],['ضيعنا الطريق','We are lost. Can you help us?'],['كم سعرها؟','How much is this?'],['فيه مقاس أصغر؟','Do you have this in a smaller size?'],['أبغى خصم الشباب','Young Visitor discount, please.'],['بنتي ضايعة','I have lost my daughter. Please help me.'],['نحتاج إسعاف','We need an ambulance.']];
function vSos(){V().innerHTML=`<header class="top red"><h1>طوارئ ومساعدة</h1><p>اضغطوا على الرقم ويتصل</p></header><div class="body">
 <div class="calls"><a class="c999" href="tel:999"><b>999</b><span>شرطة، إسعاف، حريق</span></a><a href="tel:111"><b>111</b><span>استشارة طبية غير طارئة</span></a><a href="tel:+447799519495"><b>السفارة</b><span>طوارئ السعوديين <bdi dir="ltr">+44 7799 519495</bdi></span></a><a href="tel:+442079173000"><b>السفارة</b><span>الرقم العام <bdi dir="ltr">+44 20 7917 3000</bdi></span></a><a href="tel:${D.hotel.tel}"><b>الفندق</b><span><bdi dir="ltr">${D.hotel.telText}</bdi></span></a></div>
 <h3 class="sec">للسواق أو لو تاه أحد</h3><button type="button" class="btn wide" id="taxi">اعرضوا عنوان الفندق بخط كبير</button>
 <h3 class="sec">بطاقة البنت لو ضاعت</h3><p class="hint2">أضيفوا رقم جوال، وخذوا صورة للبطاقة وحطوها في جيبها.</p><div id="fam"></div><div class="row"><input class="field" id="fn" placeholder="الاسم" aria-label="الاسم"><input class="field" id="fp" type="tel" dir="ltr" placeholder="+966..." aria-label="رقم الجوال"></div><button type="button" class="ghost" id="fadd">أضيفوا الرقم</button><button type="button" class="btn wide" id="kid">اعرضوا البطاقة</button>
 <h3 class="sec">جمل إنجليزية جاهزة</h3><div class="phr">${PHRASES.map((p,i)=>`<button type="button" data-ph="${i}"><b>${p[0]}</b><small dir="ltr">${p[1]}</small></button>`).join('')}</div>
 <h3 class="sec">ضاع الجواز؟</h3><p class="note">بلغوا الشرطة على 101، ثم تواصلوا مع السفارة: <bdi dir="ltr">30 Charles Street, London W1J 5DZ</bdi></p></div>`;
 $('#taxi').onclick=()=>big('Please take us to',D.hotel.card,'اعرضوها للسواق');
 const fam=()=>{const L=S.fam||[],b=$('#fam');b.innerHTML='';L.forEach((f,i)=>{const r=h('div','famr');r.innerHTML=`<a href="tel:${esc(f.p.replace(/[^+\d]/g,''))}"><b>${esc(f.n)}</b> <bdi dir="ltr">${esc(f.p)}</bdi></a><button type="button" aria-label="حذف">حذف</button>`;$('button',r).onclick=()=>{L.splice(i,1);save();fam()};b.appendChild(r)})};
 $('#fadd').onclick=()=>{const n=$('#fn').value.trim(),p=$('#fp').value.trim();if(!/\d{6}/.test(p.replace(/\D/g,'')))return toast('اكتبوا الرقم كامل');(S.fam=S.fam||[]).push({n:n||'العائلة',p});save();$('#fn').value=$('#fp').value='';fam()};fam();
 $('#kid').onclick=()=>{const L=S.fam||[];big('I AM LOST. PLEASE CALL MY FAMILY',(L.length?L.map(f=>f.p).join('\n'):D.hotel.telText),'Hotel: '+HOTEL+(L.length?'':' (أضيفوا رقم جوال أحدكم)'))};
 $$('[data-ph]').forEach(b=>b.onclick=()=>{const p=PHRASES[+b.dataset.ph];big(p[0],p[1],'')})}

function vMore(){const item=(h_,t,s)=>`<a href="${h_}"><b>${t}</b><small>${s}</small></a>`;
 V().innerHTML=`<header class="top"><h1>المزيد</h1></header><div class="body"><div class="menu">${item('#/sos','طوارئ ومساعدة','أرقام، جمل إنجليزية، بطاقة البنت')}${item('#/stamps','جواز الرحلة','ختم لكل يوم تخلصونه')}${item('#/howto','أساسيات المواصلات','المترو، الباص، الدفع، عبور الشارع')}${item('#/todo','لا تنسون','حجوزات وأشياء قبل السفر')}${item('#/book','تفاصيل الحجوزات','أرقام ومواعيد وعناوين')}${item('#/money','المصاريف','كم صرفتوا وكم بالريال')}${item('#/useful','نصايح مهمة','مطر، نصب، أشياء تفرق')}${item('#/family','وصل جوال ثاني','شاركوا الرابط مع العائلة')}${item('#/settings','الإعدادات','حجم الخط، الوضع الليلي، القفل')}</div><p class="ver">يشتغل بدون نت · نسخة ${VER.slice(0,5)}</p></div>`}
const page=(title,body,back='#/more')=>{V().innerHTML=`<header class="top"><a class="back" href="${back}" aria-label="رجوع">${ic('back')}</a><h1>${title}</h1></header><div class="body">${body}</div>`;hydrate(V())};
function vTodo(){page('لا تنسون',[...D.before,...D.rem].map(([t,l])=>`<section class="box"><h4>${esc(t)}</h4>${l.map(x=>`<label class="ck"><input type="checkbox" data-k="rem:${esc(x)}"><span>${esc(x)}</span></label>`).join('')}</section>`).join('')+`<h3 class="sec">قائمتكم الخاصة</h3><p class="hint2">أغراض، هدايا، طلبات.</p><div id="wl"></div><div class="row"><input class="field" id="wi" placeholder="مثال: هدية لجدتي" aria-label="غرض جديد"></div><button type="button" class="ghost" id="wa">أضيفوا للقائمة</button>`);wish()}
function wish(){const L=S.wl||[],b=$('#wl');if(!b)return;b.innerHTML='';L.forEach((x,i)=>{const r=h('div','famr');r.innerHTML=`<label class="ck"><input type="checkbox" ${x.d?'checked':''}><span>${esc(x.t)}</span></label><button type="button">حذف</button>`;$('input',r).onchange=e=>{x.d=e.target.checked;save();buzz()};$('button',r).onclick=()=>{L.splice(i,1);save();wish()};b.appendChild(r)});$('#wa').onclick=()=>{const v=$('#wi').value.trim();if(!v)return;(S.wl=S.wl||[]).push({t:v});save();$('#wi').value='';wish()}}
function vMoney(){const rate=+S.rate||5,L=S.ex||[],sum=L.reduce((a,x)=>a+x.a,0),cats=['أكل','مواصلات','تسوق','فعاليات','غيره'];
 page('المصاريف',`<div class="total"><b dir="ltr">£${sum.toFixed(2)}</b><small>تقريباً ${Math.round(sum*rate)} ريال${S.budget?` · ${sum>S.budget?'زدتوا عن الميزانية بـ':'باقي من الميزانية'} £${Math.abs(S.budget-sum).toFixed(0)}`:''}</small></div><div class="bars">${cats.map(c=>{const v=L.filter(x=>x.c===c).reduce((a,x)=>a+x.a,0);return v?`<div><span>${c}</span><i><u style="width:${100*v/sum}%"></u></i><b dir="ltr">£${v.toFixed(0)}</b></div>`:''}).join('')}</div>
 <div class="row"><input class="field" id="amt" inputmode="decimal" placeholder="المبلغ بالباوند" aria-label="المبلغ"><select class="field" id="cat" aria-label="النوع">${cats.map(c=>`<option>${c}</option>`).join('')}</select></div><button type="button" class="btn blue wide" id="add">أضيفوا</button>
 <div id="exl">${L.map((x,i)=>`<div class="famr"><span>${esc(x.c)} · يوم ${x.d} · <bdi dir="ltr">£${x.a.toFixed(2)}</bdi></span><button type="button" data-x="${i}">حذف</button></div>`).reverse().join('')}</div>
 <label class="hint2">ميزانيتكم بالباوند (اختياري) <input class="field" id="budget" inputmode="decimal" value="${S.budget||''}"></label>
 <h3 class="sec">محول سريع</h3><div class="row"><input class="field" id="gbp" inputmode="decimal" placeholder="كم باوند؟" aria-label="باوند"><output class="field" id="sar">ريال</output></div><label class="hint2">سعر الباوند بالريال (عدلوه) <input class="field" id="rate" inputmode="decimal" value="${rate}"></label>`);
 const num=v=>parseFloat(String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/,'.'));
 $('#add').onclick=()=>{const a=num($('#amt').value);if(!(a>0&&a<1e5))return toast('اكتبوا مبلغ صحيح');(S.ex=S.ex||[]).push({a,c:$('#cat').value,d:now().day});save();buzz();route()};
 $$('[data-x]').forEach(b=>b.onclick=()=>{S.ex.splice(+b.dataset.x,1);save();route()});
 $('#budget').onchange=e=>{const v=num(e.target.value);S.budget=v>0?v:0;save();route()};
 $('#gbp').oninput=e=>{const v=num(e.target.value);$('#sar').textContent=v>0?Math.round(v*(+S.rate||5))+' ريال':'ريال'};$('#rate').onchange=e=>{const v=num(e.target.value);if(v>0){S.rate=v;save();route()}}}
function vStamps(){const got=d=>d.stops.filter(s=>S['done:'+s.id]).length>=Math.ceil(d.stops.length*.7),n=D.days.filter(got).length;
 page('جواز الرحلة',`<p class="hint2">كل يوم تخلصون أغلب محطاته ينختم هنا. جمعتوا ${n} من ${D.days.length}.</p><div class="stamps">${D.days.map(d=>`<a href="#/day/${d.n}" class="${got(d)?'on':''}" style="--r:${(d.n*37)%17-8}deg"><b>${d.n}</b><small>${esc(d.title)}</small></a>`).join('')}</div>`);if(n===D.days.length)confetti()}
function calendar(){const z=(d,m)=>`${D.start[0]}0${D.start[1]}${String(d).padStart(2,'0')}T${String(m/60|0).padStart(2,'0')}${String(m%60).padStart(2,'0')}00Z`;
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//family//trip//AR'];D.alarms.forEach(([d,m,t],i)=>L.push('BEGIN:VEVENT',`UID:trip-${d}-${m}-${i}`,`DTSTAMP:${z(d,m)}`,`DTSTART:${z(d,m)}`,`DTEND:${z(d,m+60)}`,`SUMMARY:${t}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${t}`,'TRIGGER:-PT60M','END:VALARM','END:VEVENT'));L.push('END:VCALENDAR');
 const f=new File([L.join('\r\n')],'trip.ics',{type:'text/calendar'});
 const dl=()=>{const a=h('a');a.href=URL.createObjectURL(f);a.download='trip.ics';document.body.appendChild(a);a.click();a.remove()};
 if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')dl()});else dl()}
function vFamily(){const url=location.href.split('#')[0];page('وصلوا جوال ثاني',`<ol class="steps"><li>أرسلوا الرابط للجوال الثاني</li><li>يفتحه في سفاري</li><li>زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»</li><li>يفتحه من الأيقونة ويكتب رمز العائلة</li></ol><button type="button" class="btn blue wide" id="sl">أرسلوا الرابط</button><p class="hint2">الرمز أرسلوه برسالة لحاله، ولا تنشرونه.</p>`);
 $('#sl').onclick=()=>navigator.share?navigator.share({title:'رحلة لندن',url}).catch(()=>{}):copy(url)}
function vSettings(){const t=S.preview;page('الإعدادات',`<div class="box"><h4>العرض</h4><div class="row"><button type="button" class="btn alt" id="bigb">${S.big?'خط عادي':'كبروا الخط'}</button><button type="button" class="btn alt" id="night">${S.night?'الوضع النهاري':'الوضع الليلي'}</button></div></div>
 <div class="box"><h4>جربوا التطبيق كأنكم في لندن</h4><p class="hint2">يعرض شكل «اليوم» في أي يوم من الرحلة.</p><div class="row"><select class="field" id="pv" aria-label="يوم التجربة"><option value="">الوقت الحقيقي</option>${D.days.map(d=>`<option value="${d.n}" ${t&&t[0]===d.n?'selected':''}>${d.date} الساعة 10 الصبح</option>`).join('')}</select></div></div>
 <div class="box"><h4>الحفظ بدون نت</h4><p id="off" class="hint2">نفحص...</p></div>
 <div class="box"><h4>القفل</h4><p class="hint2">يطلب الرمز من جديد. استخدموه لو بتعطون الجوال لأحد.</p><button type="button" class="btn wide" id="lockb">اقفلوا التطبيق</button></div>`);
 $('#bigb').onclick=()=>{S.big=!S.big;save();theme();route()};$('#night').onclick=()=>{S.night=!S.night;save();theme();route()};
 $('#pv').onchange=e=>{S.preview=e.target.value?[+e.target.value,600]:null;save();go('#/')};
 $('#lockb').onclick=async()=>{try{await idb('k','readwrite',o=>o.delete('key'))}catch(e){}location.hash='';location.reload()};
 offlineState().then(x=>{const o=$('#off');if(o)o.textContent=x?'جاهز: كل شي محفوظ في الجوال ويفتح بدون نت.':'لسه ما انحفظ. خلوا التطبيق مفتوح والنت شغال دقيقة.'})}
async function offlineState(){try{for(const k of await caches.keys()){if(k==='london-'+VER)return !!(await (await caches.open(k)).match('data.bin',{ignoreSearch:true}))}}catch(e){}return false}

/* ---------- router ---------- */
const NAV=[['#/','home','اليوم'],['#/days','cal','الأيام'],['#/near','pin','قريب مني'],['#/tickets','ticket','التذاكر'],['#/more','more','المزيد']];
const go=x=>{location.hash===x?route():location.hash=x};
function route(keep){const p=(location.hash.slice(2)||'').split('/');const[a,b,c]=p;const t=now();
 switch(a){case'':vDay(inTrip(t)?t.day:8,b,true);break;case'day':vDay(+b||8,c);break;case'days':vDays();break;case'stop':vStop(b,c);break;case'place':vPlace(b);break;case'search':vSearch();break;
 case'tickets':vTickets();break;case'near':vNear();break;case'sos':vSos();break;case'more':vMore();break;case'todo':vTodo();break;case'money':vMoney();break;case'stamps':vStamps();break;case'family':vFamily();break;case'settings':vSettings();break;
 case'howto':page('أساسيات المواصلات',D.howto);break;case'book':page('تفاصيل الحجوزات',`<button type="button" class="btn blue wide" id="ics">أضيفوا المواعيد المحجوزة لتقويم الجوال</button><p class="hint2">ينبهكم قبل كل موعد بساعة. التوقيت يتحول تلقائي.</p>`+D.book);$('#ics').onclick=calendar;break;case'useful':page('نصايح مهمة',D.useful);break;default:vDay(8,null,true)}
 const sec={'':'#/',day:'#/days',days:'#/days',stop:'#/days',place:'#/days',search:'#/days',near:'#/near',tickets:'#/tickets'}[a]||'#/more';
 $$('#nav a').forEach(x=>{const on=x.getAttribute('href')===sec;x.classList.toggle('on',on);on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});
 if(!keep)scrollTo(0,0)}
function theme(){document.documentElement.classList.toggle('big',!!S.big);document.documentElement.classList.toggle('night',!!S.night)}
let started=false;
function start(){theme();$('#nav').innerHTML=NAV.map(([u,i,l])=>`<a href="${u}">${ic(i,24)}<span>${l}</span></a>`).join('');route();
 if(started)return;started=true;
 addEventListener('hashchange',()=>{closeLayer(true);route()});
 setInterval(()=>{const a=location.hash.slice(2);if((!a||a.startsWith('day/'))&&!$('#layer').className&&!document.activeElement.matches('input,textarea,select')&&!$('details[open]')){const y=scrollY;route(true);scrollTo(0,y)}},60000);
 navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
 setTimeout(async()=>{if(!S.ready&&await offlineState()){S.ready=1;save();toast('جاهز للاستخدام بدون نت')}},3500)}

/* ---------- boot ---------- */
theme();
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){const b=h('button','update','فيه تحديث جديد، اضغطوا هنا');b.onclick=()=>location.reload();document.body.appendChild(b)}})}
if(!(navigator.standalone||matchMedia('(display-mode: standalone)').matches)&&/iPhone|iPad/.test(navigator.userAgent))$('#install').hidden=false;
let tries=0;
$('#unlock').onsubmit=async e=>{e.preventDefault();const m=$('#msg'),btn=$('#unlock button'),code=$('#code').value;if(!norm(code))return;
 if(!window.crypto||!crypto.subtle){m.textContent='افتحوا الرابط الآمن (https) في سفاري';return}
 btn.disabled=true;m.textContent='نفتح...';
 try{const key=await derive(code);await unlock(key);$('#code').value='';try{await idb('k','readwrite',o=>o.put(key,'key'))}catch(x){}confetti()}
 catch(err){tries++;m.textContent=err.name==='OperationError'?'الرمز غلط، تأكدوا من الكلمات والرقم':'تعذر التحميل. تأكدوا من النت وجربوا مرة ثانية';if(err.name!=='OperationError')console.error(err);await new Promise(r=>setTimeout(r,Math.min(tries,8)*600))}
 btn.disabled=false};
(async()=>{try{const key=await idb('k','readonly',o=>o.get('key'));if(key)await unlock(key)}catch(e){if(e&&e.name==='OperationError')try{await idb('k','readwrite',o=>o.delete('key'))}catch(x){}}})();
