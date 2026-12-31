/* ==========================================================================
   LEARN OS — State schema, IndexedDB/localStorage, streaks, XP, undo & helpers
   ========================================================================== */
'use strict';
var KEY='learn-os-v24';
var S=null;
var ui={q:'',type:'all',status:'all',sort:'manual',openS:{},openU:{},openC:{},week:0,mt:'daily',vault:'overview',track:null,hidden:{},pathMode:'subjects',hoverLine:null,pop:null,popClean:null,modal:null,detail:null,pick:null,suppress:false,cdId:null,cdStart:0,lastSec:-1,today:null,lastChest:null,wired:false,profTab:'look',preview:null,range:'week',brushOn:false,cmdOpen:false,cmdIdx:0,cmdItems:[],revTab:'due',revIdx:0,revFlip:false,taskFilter:'all',
timer:{sub:null,mode:null,ch:null,ls:null,mins:25,total:1500,rem:1500,run:false,kind:'down',endAt:0,elapsed:0,startedAt:0,phase:'focus',cycle:1,cycles:4,focusLen:1500}};
function blank(){return{v:24,profile:{name:'متعلّم',title:null,avatar:null,joined:Date.now()},spaces:[],days:{},sessions:[],xp:[],claimed:[],events:[],tasks:[],flashcards:[],
rewards:{cur:{gem:0,sapphire:0,crystal:0,opal:0},inv:[],badges:{},shields:[],titles:[],cards:{}},
settings:{sound:true,motion:'reduced',eq:{frame:null,aura:null,banner:null,nameplate:null,trail:null},lastPick:{}},
meta:{freezes:0,frozenDays:[],xpArchive:0,lastBackupAt:0,backupNudgeAt:0,notif:false,boost:0,counters:{early:0,night:0,missions:0,chests:0,bought:0,gemsLife:0,xpLife:0,focusMin:0},seen:{shield:0,level:1,badges:{}}}};}
function mkSubject(t,color){return{id:uid('sub'),name:t.name,icon:I[t.icon]?t.icon:'book',color:hexok(t.color)||color,minutes:t.mins||60,modes:(t.modes||[]).slice(),chapters:(t.ch||[]).map(function(c){return{id:uid('ch'),name:c[0],mastery:null,notes:'',lessons:c[1].map(function(l){return{id:uid('le'),name:l,mastery:null,notes:''};})};})};}
function fixModes(sp){if(!Array.isArray(sp.modes)||!sp.modes.length){sp.modes=preset(sp.type);return;}
sp.modes=sp.modes.filter(function(m){return m&&m.id&&m.name;}).map(function(m){return{id:String(m.id),name:String(m.name).slice(0,18),color:hexok(m.color)||'#7DD3FC',icon:I[m.icon]?m.icon:'book',xp:clamp(Math.round(+m.xp||5),1,20)};});
if(!sp.modes.length)sp.modes=preset(sp.type);}
function fixSubModes(sp){sp.items.forEach(function(b){var ok=(b.modes||[]).filter(function(id){return sp.modes.some(function(m){return m.id===id;});});
b.modes=ok.length?ok.filter(function(v,i,a){return a.indexOf(v)===i;}):sp.modes.slice(0,3).map(function(m){return m.id;});});}
function mkSpace(t){var tot=(t.items||[]).reduce(function(a,x){return a+(x.mins||60);},0)||60;
var sp={id:uid('sp'),name:t.name,type:t.type,color:t.color,icon:t.icon,status:'active',goals:{daily:tot,weekly:tot*6},modes:preset(t.type),items:(t.items||[]).map(function(i){return mkSubject(i,t.color);})};
fixSubModes(sp);return sp;}
function allSubs(){var o=[];S.spaces.forEach(function(s){s.items.forEach(function(b){o.push({sp:s,sub:b});});});return o;}
function findSub(id){for(var i=0;i<S.spaces.length;i++){var s=S.spaces[i];for(var j=0;j<s.items.length;j++)if(s.items[j].id===id)return{sp:s,sub:s.items[j]};}return null;}
function findCh(sub,id){if(!sub)return null;for(var i=0;i<sub.chapters.length;i++)if(sub.chapters[i].id===id)return sub.chapters[i];return null;}
function findLe(sub,ch,id){if(!ch)return null;for(var i=0;i<ch.lessons.length;i++)if(ch.lessons[i].id===id)return ch.lessons[i];return null;}
function target(b){return Math.max(1,Math.round(b.minutes/15));}
function slots(k,id){return (S.days[k]&&S.days[k][id])||[];}
function slotAt(k,id,i){return slots(k,id)[i]||null;}
function filled(k,b){var a=slots(k,b.id),c=0;for(var i=0;i<a.length;i++)if(a[i])c++;return c;}
function setSlot(k,id,i,v){var f=findSub(id);if(!f)return;if(!S.days[k])S.days[k]={};if(!S.days[k][id])S.days[k][id]=[];var a=S.days[k][id],n=Math.max(target(f.sub),i+1);while(a.length<n)a.push(null);a[i]=v;}
function subModes(sp,sub){if(!sp||!sp.modes.length)return[{id:'x',name:'نشاط',color:'#7DD3FC',icon:'book',xp:5}];
var ids=(sub&&sub.modes)||[];var list=ids.map(function(id){for(var i=0;i<sp.modes.length;i++)if(sp.modes[i].id===id)return sp.modes[i];return null;}).filter(Boolean);
return list.length?list:sp.modes.slice(0,3);}
function modeOf(sp,id){if(!sp||!sp.modes.length)return{id:'x',name:'نشاط',color:'#7DD3FC',icon:'book',xp:5};for(var i=0;i<sp.modes.length;i++)if(sp.modes[i].id===id)return sp.modes[i];return sp.modes[0];}
function daySq(k){var f=0;allSubs().forEach(function(x){f+=filled(k,x.sub);});return f;}
function dayMin(k){return daySq(k)*15;}
function activeDay(k){return daySq(k)>0;}
function commitDay(k){return dayMin(k)>=120;}
function totalMin(){return Object.keys(S.days).reduce(function(a,k){return a+dayMin(k);},0);}
function weekDays(){var o=[],n=new Date();for(var i=6;i>=0;i--)o.push(addD(n,-i+ui.week*7));return o;}
function weekKeys(){return weekDays().map(dk);}
function prevKeys(){var o=[],n=new Date();for(var i=6;i>=0;i--)o.push(dk(addD(n,-i+(ui.week-1)*7)));return o;}
function weekLabel(){var d=weekDays();return NF.dm.format(d[0])+' – '+NF.dm.format(d[6]);}
function runs(keys){var out=[],c=0,p=null;keys.forEach(function(k){if(p){c=(dk(addD(pd(p),1))===k)?c+1:1;}else c=1;if(c===1)out.push(1);else out[out.length-1]=c;p=k;});return out;}
function bestStreak(){return streakScan().best;}
function curStreak(){return streakScan().cur;}
function subStreak(id){var keys=Object.keys(S.days).filter(function(k){var a=S.days[k][id];return a&&a.some(function(v){return v;});}).sort();
var best=0,c=0,p=null;keys.forEach(function(k){if(p){c=(dk(addD(pd(p),1))===k)?c+1:1;}else c=1;if(c>best)best=c;p=k;});
var cur=0,d=new Date();function has(k){var a=S.days[k]&&S.days[k][id];return !!(a&&a.some(function(v){return v;}));}
if(!has(dk(d)))d=addD(d,-1);while(has(dk(d))){cur++;d=addD(d,-1);if(cur>3650)break;}return{best:best,cur:cur};}
function notesCount(){var n=0;allSubs().forEach(function(x){x.sub.chapters.forEach(function(c){if(c.notes)n++;c.lessons.forEach(function(l){if(l.notes)n++;});});});return n;}
function perfectDays(){var n=0;Object.keys(S.days).forEach(function(k){var s=allSubs();if(!s.length)return;if(s.every(function(x){return filled(k,x.sub)>=target(x.sub);}))n++;});return n;}
function modesUsed(){var set={};allSubs().forEach(function(x){Object.keys(S.days).forEach(function(k){(S.days[k][x.sub.id]||[]).forEach(function(v){if(v)set[modeOf(x.sp,v.t).name]=1;});});});return Object.keys(set).length;}
function xpTotal(){var sum=(S.meta.xpArchive||0)+S.xp.reduce(function(a,e){return a+(e.amount||0);},0);return Math.max(0,sum);}
function cardsOwned(){return CARDS.filter(function(c){return (S.rewards.cards[c.id]||0)>0;}).length;}
function collectedCount(){return S.rewards.inv.reduce(function(a,x){return a+(x.qty>0?1:0);},0)+cardsOwned();}
function addXP(type,src,amount,reason){if(!amount)return;S.xp.push({id:uid('xp'),type:type,src:src||'',amount:amount,reason:reason||'',at:Date.now()});if(S.xp.length>4000){var cutLen=S.xp.length-4000,drop=S.xp.slice(0,cutLen);S.meta.xpArchive=(S.meta.xpArchive||0)+drop.reduce(function(a,e){return a+(e.amount||0);},0);S.xp=S.xp.slice(cutLen);}S.meta.counters.xpLife+=amount;}
function grant(c,n){if(!n)return;S.rewards.cur[c]=(S.rewards.cur[c]||0)+n;if(c==='gem')S.meta.counters.gemsLife+=n;}
function grantAll(rw){CUR.forEach(function(c){if(rw[c.id])grant(c.id,rw[c.id]);});}
function invAdd(it){var f=null;S.rewards.inv.forEach(function(x){if(x.id===it.id)f=x;});if(f)f.qty++;else S.rewards.inv.push({id:it.id,kind:it.kind,qty:1,color:it.color,name:it.n,icon:it.icon,rarity:it.rarity});}
function invFind(id){var f=null;S.rewards.inv.forEach(function(x){if(x.id===id)f=x;});return f;}
function shopFind(id){var f=null;SHOP.forEach(function(x){if(x.id===id)f=x;});return f;}
function eqItem(kind){if(ui.preview&&ui.preview.kind===kind)return ui.preview.item;var id=S.settings.eq[kind];return id?shopFind(id):null;}
function computeR(){var xp=xpTotal(),li=lvInfo(xp),bs=bestStreak(),shield=0;
SHIELDS.forEach(function(s,i){if(bs>=s.th)shield=i;});
var c=S.meta.counters;var focusMin=S.sessions.reduce(function(a,s){return a+(s.minutes||0);},0);
var weekend=Object.keys(S.days).filter(function(k){var d=pd(k).getDay();return (d===0||d===6)&&activeDay(k);}).length;
var vals={hours:Math.round(totalMin()/60),days:Object.keys(S.days).filter(activeDay).length,squares:Math.round(totalMin()/15),sessions:S.sessions.length,streak:bs,perfect:perfectDays(),xp:xp,level:li.level,notes:notesCount(),modes:modesUsed(),focusMin:focusMin,focusHours:Math.round(focusMin/60),early:c.early,night:c.night,missions:c.missions,chests:c.chests,bought:c.bought,gemsLife:c.gemsLife,xpLife:c.xpLife,cardsOwn:cardsOwned(),collected:collectedCount()};
var badges=BADGES.map(function(b){var th=b.th||BTH,v=vals[b.id]||0,t=0;th.forEach(function(x){if(v>=x)t++;});return{id:b.id,n:b.n,i:b.i,c:b.c,u:b.u,th:th,value:v,tier:t};});
return{xp:xp,level:li.level,li:li,title:titleOf(li.level),bs:bs,shield:shield,badges:badges,vals:vals};}
function reqMet(req){if(!req)return{ok:true,text:''};var r=computeR();
if(req.level&&r.level<req.level)return{ok:false,text:'يتطلب المستوى '+req.level};
if(req.streak&&r.bs<req.streak)return{ok:false,text:'يتطلب سلسلة '+req.streak+' يوم'};
if(req.badge){var b=null;r.badges.forEach(function(x){if(x.id===req.badge[0])b=x;});var t=b?b.tier:0;if(t<req.badge[1])return{ok:false,text:'يتطلب وسام «'+(b?b.n:req.badge[0])+'» م'+req.badge[1]};}
return{ok:true,text:''};}
function periodKey(k){var n=new Date();if(k==='daily')return dk(n);if(k==='weekly')return 'W'+dk(addD(n,-((n.getDay()+7)%7)));return 'M'+n.getFullYear()+'-'+p2(n.getMonth()+1);}
function periodDays(k){var n=new Date();if(k==='daily')return[dk(n)];
if(k==='weekly'){var s=addD(n,-((n.getDay()+7)%7)),o=[];for(var i=0;i<7;i++){var kk=dk(addD(s,i));if(kk<=dk(n))o.push(kk);}return o;}
var a=[];for(var j=1;j<=n.getDate();j++)a.push(dk(new Date(n.getFullYear(),n.getMonth(),j)));return a;}
function misValue(m,k){var ks=periodDays(k);
if(m.m==='minutes')return ks.reduce(function(a,x){return a+dayMin(x);},0);
if(m.m==='squares')return ks.reduce(function(a,x){return a+daySq(x);},0);
if(m.m==='days')return ks.filter(activeDay).length;
if(m.m==='sessions'){var set={};ks.forEach(function(x){set[x]=1;});return S.sessions.filter(function(s){return set[dk(new Date(s.at))];}).length;}
return 0;}
function misState(){var o={};['daily','weekly','monthly'].forEach(function(k){var pk=periodKey(k);
o[k]=MIS[k].map(function(m){var v=misValue(m,k),key=k+':'+pk+':'+m.id;
return{id:m.id,n:m.n,d:m.d,i:m.i,c:m.c,t:m.t,rw:m.rw,value:v,done:v>=m.t,claimed:S.claimed.indexOf(key)>=0,key:key,prog:clamp(v/m.t,0,1)};});});return o;}
function rwText(rw){var p=[];if(rw.xp)p.push('+'+rw.xp+' XP');CUR.forEach(function(c){if(rw[c.id])p.push('+'+rw[c.id]+' '+c.n);});return p.join(' · ');}
function seed(){var s=blank();var r=rng(20261211);
TPL.forEach(function(t){s.spaces.push(mkSpace(t));});
S=s;var subs=allSubs();
for(var di=83;di>=0;di--){var d=addD(new Date(),-di),k=dk(d);s.days[k]={};
subs.forEach(function(x,si){var list=subModes(x.sp,x.sub),n=target(x.sub);
var base=[.5,.75,.6,.85,.7,1,.45][d.getDay()];var drift=(si%3===0?1:si%3===1?-1:0)*Math.min(di,20)*0.006;
var cnt=Math.round(n*clamp((base+drift)*(.72+r()*.5),0,1));if(di>0&&r()<.12)cnt=0;
var arr=[];for(var i=0;i<n;i++){if(i>=cnt){arr.push(null);continue;}
var md=list[Math.floor(r()*list.length)],ch=null,le=null;
if(x.sub.chapters.length&&r()<.72){var c=x.sub.chapters[Math.floor(r()*x.sub.chapters.length)];ch=c.id;if(c.lessons.length&&r()<.8)le=c.lessons[Math.floor(r()*c.lessons.length)].id;}
arr.push({t:md.id,ch:ch,ls:le});
if(di<20)s.xp.push({id:uid('xp'),type:'square',src:x.sub.id,amount:md.xp,reason:'مربع '+md.name+' · '+x.sub.name,at:d.getTime()+i*900000});}
s.days[k][x.sub.id]=arr;});}
for(var q=0;q<26;q++){var x2=subs[Math.floor(r()*subs.length)];var mins=[25,45,50,30,60][Math.floor(r()*5)];
var day=addD(new Date(),-Math.floor(r()*20));var hr=[7,8,10,14,21,23][Math.floor(r()*6)];day.setHours(hr,15,0,0);
s.sessions.push({id:uid('se'),sub:x2.sub.id,mode:subModes(x2.sp,x2.sub)[0].id,minutes:mins,at:day.getTime()});
s.meta.counters.focusMin+=mins;if(hr<9)s.meta.counters.early++;if(hr>=22||hr<4)s.meta.counters.night++;}
subs.forEach(function(x){x.sub.chapters.forEach(function(c,ci){if(r()<.5)c.mastery=Math.floor(r()*5);
c.lessons.forEach(function(l){if(r()<.45)l.mastery=Math.floor(r()*5);});
if(ci===0&&r()<.6)c.notes='مراجعة مركّزة: أعد حل الأمثلة قبل الانتقال للفصل التالي.';});});
s.rewards.cur={gem:1240,sapphire:86,crystal:44,opal:18};
s.meta.counters.gemsLife=2100;s.meta.counters.missions=24;s.meta.counters.chests=11;s.meta.counters.bought=14;
s.meta.counters.xpLife=s.xp.reduce(function(a,e){return a+e.amount;},0);
s.rewards.cards={c_star:3,c_book:2,c_clock:2,c_leaf:1,c_moon:1,c_flask:2,c_quill:1,c_atom:1,c_globe:1,c_shield:1};
s.rewards.titles=['مبتدئ','مثابر','مجتهد','المتعلّم','المثابر','الباحث'];
s.rewards.inv=[{id:'f_gold',kind:'frame',qty:1,color:'#FFB347',name:'إطار ذهبي',icon:'frame',rarity:'rare'},{id:'f_opal',kind:'frame',qty:1,color:'#D99BCB',name:'إطار أوبالي',icon:'frame',rarity:'epic'},{id:'f_ice',kind:'frame',qty:1,color:'#7DD3FC',name:'إطار الجليد',icon:'frame',rarity:'common'},{id:'a_dawn',kind:'aura',qty:1,color:'#FFB347',name:'هالة الفجر',icon:'sun',rarity:'uncommon'},{id:'a_tide',kind:'aura',qty:1,color:'#4CC9FF',name:'هالة المدّ',icon:'pulse',rarity:'rare'},{id:'b_nebula',kind:'banner',qty:1,color:'#A06BFF',name:'راية السديم',icon:'space',rarity:'epic'},{id:'b_tide',kind:'banner',qty:1,color:'#4CC9FF',name:'راية المدّ',icon:'pulse',rarity:'uncommon'},{id:'n_violet',kind:'nameplate',qty:1,color:'#A06BFF',name:'لوحة بنفسجية',icon:'tag',rarity:'epic'},{id:'n_ice',kind:'nameplate',qty:1,color:'#7DD3FC',name:'لوحة جليدية',icon:'tag',rarity:'uncommon'},{id:'t_orbit',kind:'trail',qty:1,color:'#A06BFF',name:'أثر المدار',icon:'space',rarity:'epic'},{id:'t_spark',kind:'trail',qty:1,color:'#FFB347',name:'أثر الشرر',icon:'trail',rarity:'uncommon'},{id:'r_compass',kind:'relic',qty:1,color:'#3CE8A0',name:'بوصلة الرحلة',icon:'compass',rarity:'epic'},{id:'boost3',kind:'boost',qty:2,color:'#FFB347',name:'مضاعف XP ×3',icon:'bolt',rarity:'epic'}];
s.settings.eq={frame:'f_opal',aura:'a_dawn',banner:'b_nebula',nameplate:'n_violet',trail:'t_orbit'};
s.profile.title='مثابر';s.profile.joined=Date.now()-84*86400000;
var e1=addD(new Date(),9);e1.setHours(9,0,0,0);var e2=addD(new Date(),3);e2.setHours(18,30,0,0);
s.events=[{id:uid('ev'),name:'امتحان الرياضيات النهائي',date:dk(e1)+'T09:00',at:Date.now()},{id:uid('ev'),name:'تسليم مشروع التخرّج',date:dk(e2)+'T18:30',at:Date.now()}];
return s;}
var saveT=null;
var DB_NAME='learn-os-local-v24',DB_STORE='records',DB_KEY='main';
var saveQueue=Promise.resolve(),storageWarned=false,appReady=false,lsQuotaHit=false;
function openStorageDB(){return new Promise(function(resolve,reject){
try{
if(!window.indexedDB){reject(new Error('IndexedDB غير متاح'));return;}
var req=window.indexedDB.open(DB_NAME,1);
req.onupgradeneeded=function(){var db=req.result;if(!db.objectStoreNames.contains(DB_STORE))db.createObjectStore(DB_STORE);};
req.onsuccess=function(){resolve(req.result);};
req.onerror=function(){reject(req.error||new Error('تعذر فتح قاعدة البيانات'));};
req.onblocked=function(){reject(new Error('قاعدة البيانات مشغولة'));};
}catch(e){reject(e);}
});}
function readIndexedRecord(){return openStorageDB().then(function(db){return new Promise(function(resolve,reject){
var tx,req;
try{tx=db.transaction(DB_STORE,'readonly');req=tx.objectStore(DB_STORE).get(DB_KEY);}
catch(e){db.close();reject(e);return;}
req.onsuccess=function(){var v=req.result||null;db.close();resolve(v);};
req.onerror=function(){var e=req.error||new Error('تعذر قراءة قاعدة البيانات');db.close();reject(e);};
tx.onabort=function(){db.close();reject(tx.error||new Error('أُلغيت عملية القراءة'));};
});});}
function writeIndexedRecord(record){return openStorageDB().then(function(db){return new Promise(function(resolve,reject){
var tx;
try{tx=db.transaction(DB_STORE,'readwrite');tx.objectStore(DB_STORE).put(record,DB_KEY);}
catch(e){db.close();reject(e);return;}
tx.oncomplete=function(){db.close();resolve(true);};
tx.onerror=function(){var e=tx.error||new Error('تعذر حفظ قاعدة البيانات');db.close();reject(e);};
tx.onabort=function(){var e=tx.error||new Error('أُلغيت عملية الحفظ');db.close();reject(e);};
});});}
function storageFailure(){if(storageWarned)return;storageWarned=true;if(appReady)toast('تعذّر حفظ البيانات في هذا المتصفح. صدّر نسخة JSON احتياطية ولا تغلق الصفحة قبل حفظها.','err',{ms:9000});}
function persistNow(){if(!S)return Promise.resolve(false);
var payload;try{payload=JSON.stringify(S);}catch(e){storageFailure();return Promise.resolve(false);}
var stamp=Date.now(),localOK=false;
if(payload.length<=3.5*1024*1024&&!lsQuotaHit){
try{localStorage.setItem(KEY,payload);localOK=true;try{localStorage.setItem(KEY+'_savedAt',String(stamp));}catch(e){}}
catch(e){lsQuotaHit=true;}
}
saveQueue=saveQueue.catch(function(){}).then(function(){return writeIndexedRecord({savedAt:stamp,payload:payload});});
return saveQueue.then(function(){return true;},function(){if(!localOK)storageFailure();return localOK;});}
function save(){clearTimeout(saveT);saveT=setTimeout(function(){persistNow();},120);}
function flushSave(){clearTimeout(saveT);return persistNow();}
function localRecord(){try{var raw=localStorage.getItem(KEY);if(!raw)return null;var st=normalize(JSON.parse(raw));if(!st)return null;return{state:st,savedAt:+localStorage.getItem(KEY+'_savedAt')||0};}catch(e){return null;}}
function loadSaved(){var local=localRecord();
return readIndexedRecord().then(function(rec){var dbState=null;
if(rec&&typeof rec.payload==='string'){try{var parsed=normalize(JSON.parse(rec.payload));if(parsed)dbState={state:parsed,savedAt:+rec.savedAt||0};}catch(e){}}
if(dbState&&(!local||dbState.savedAt>=local.savedAt))return dbState.state;
return local?local.state:null;
}).catch(function(){return local?local.state:null;});}
function requestPersistentStorage(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});}catch(e){}}
function normalize(raw){var s=blank();if(!raw||typeof raw!=='object'||!Array.isArray(raw.spaces))return null;
try{
s.profile=Object.assign(s.profile,raw.profile||{});
if(s.profile.avatar&&(typeof s.profile.avatar!=='string'||!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s.profile.avatar)))s.profile.avatar=null;
s.settings=Object.assign(s.settings,raw.settings||{});
s.settings.eq=Object.assign({frame:null,aura:null,banner:null,nameplate:null,trail:null},(raw.settings&&raw.settings.eq)||{});
s.settings.lastPick=(raw.settings&&raw.settings.lastPick)||{};
s.meta=Object.assign(s.meta,raw.meta||{});
s.meta.counters=Object.assign({early:0,night:0,missions:0,chests:0,bought:0,gemsLife:0,xpLife:0,focusMin:0},(raw.meta&&raw.meta.counters)||{});
s.meta.seen=Object.assign({shield:0,level:1,badges:{}},(raw.meta&&raw.meta.seen)||{});
s.meta.frozenDays=(Array.isArray(s.meta.frozenDays)?s.meta.frozenDays:[]).filter(function(k){return typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k);});
s.meta.freezes=Math.max(0,Math.floor(+s.meta.freezes||0));
s.meta.xpArchive=Math.max(0,+s.meta.xpArchive||0);s.meta.lastBackupAt=+s.meta.lastBackupAt||0;s.meta.backupNudgeAt=+s.meta.backupNudgeAt||0;s.meta.notif=!!s.meta.notif;
s.rewards=Object.assign(s.rewards,raw.rewards||{});
s.rewards.cur=Object.assign({gem:0,sapphire:0,crystal:0,opal:0},(raw.rewards&&raw.rewards.cur)||{});
['inv','shields','titles'].forEach(function(k){if(!Array.isArray(s.rewards[k]))s.rewards[k]=[];});
if(!s.rewards.cards||typeof s.rewards.cards!=='object')s.rewards.cards={};
if(!s.rewards.badges||typeof s.rewards.badges!=='object')s.rewards.badges={};
s.spaces=Array.isArray(raw.spaces)?raw.spaces:[];
s.days=(raw.days&&typeof raw.days==='object')?raw.days:{};
s.sessions=Array.isArray(raw.sessions)?raw.sessions:[];
s.xp=Array.isArray(raw.xp)?raw.xp:[];
s.claimed=Array.isArray(raw.claimed)?raw.claimed:[];
s.events=Array.isArray(raw.events)?raw.events:[];
s.events.forEach(function(e){if(e&&typeof e==='object'){e.spId=e.spId||null;e.subId=e.subId||null;}});
s.tasks=(Array.isArray(raw.tasks)?raw.tasks:[]).filter(function(t){return t&&typeof t==='object'&&t.title;}).map(function(t){return{id:t.id||uid('tk'),title:String(t.title),spId:t.spId||null,subId:t.subId||null,due:t.due||'',done:!!t.done,createdAt:+t.createdAt||Date.now()};});
s.flashcards=(Array.isArray(raw.flashcards)?raw.flashcards:[]).filter(function(c){return c&&typeof c==='object'&&(c.front||c.back);}).map(function(c){return{id:c.id||uid('fc'),subId:c.subId||null,chId:c.chId||null,front:String(c.front||''),back:String(c.back||''),ease:Math.max(1.3,+c.ease||2.5),interval:Math.max(0,Math.round(+c.interval||0)),reps:Math.max(0,Math.round(+c.reps||0)),due:/^\d{4}-\d{2}-\d{2}$/.test(c.due||'')?c.due:dk(new Date()),last:+c.last||0};});
s.spaces.forEach(function(sp){sp.color=hexok(sp.color)||'#4CC9FF';sp.icon=I[sp.icon]?sp.icon:'space';
sp.goals=sp.goals||{daily:60,weekly:360};sp.items=Array.isArray(sp.items)?sp.items:[];
sp.items.forEach(function(b){b.color=hexok(b.color)||sp.color;b.icon=I[b.icon]?b.icon:'book';b.minutes=clamp(Math.round(+b.minutes||60),15,480);
b.chapters=Array.isArray(b.chapters)?b.chapters:[];b.chapters.forEach(function(c){c.lessons=Array.isArray(c.lessons)?c.lessons:[];c.resources=fixResources(c.resources);c.lessons.forEach(function(l){l.resources=fixResources(l.resources);});});});
fixModes(sp);fixSubModes(sp);});
s.v=24;
return s;}catch(e){return null;}}
function toast(msg,type,opts){var w=$('#toasts');type=type||'info';opts=opts||{};
while(w.children.length>=3)w.firstChild.remove();
var el=document.createElement('div');el.className='toast '+type;
var i=type==='ok'?'check':type==='err'?'x':type==='warn'?'flame':'pulse';
el.innerHTML='<span class="ti">'+ic(i,15)+'</span><span>'+esc(msg)+'</span>'+(opts.undo?'<button class="undo">تراجع</button>':'')+(opts.action?'<button class="undo tact">'+esc(opts.action.label)+'</button>':'')+'<span class="tb" style="animation-duration:'+(opts.ms||5000)+'ms"></span>';
w.appendChild(el);$('#live').textContent=msg;
function kill(){el.classList.add('out');setTimeout(function(){el.remove();},250);}
var t=setTimeout(kill,opts.ms||5000);
if(opts.undo)el.querySelector('.undo').addEventListener('click',function(){clearTimeout(t);opts.undo();kill();});
if(opts.action)el.querySelector('.tact').addEventListener('click',function(ev){ev.stopPropagation();clearTimeout(t);opts.action.fn();kill();});
el.addEventListener('click',function(e){if(!e.target.closest('.undo')&&!e.target.closest('.tact')){clearTimeout(t);kill();}});}
var _lastUndo=null;
function undoable(label,fn){var av=S.profile.avatar;S.profile.avatar=null;var snap=JSON.stringify(S);S.profile.avatar=av;fn();save();render();
function doUndo(){try{var next=JSON.parse(snap);next.profile.avatar=av;S=next;}catch(e){}S.spaces.forEach(function(sp){fixModes(sp);fixSubModes(sp);});save();render();toast('تم التراجع','ok');_lastUndo=null;}
_lastUndo=doUndo;
toast(label,'warn',{undo:doUndo});}
var AC=null;
function chime(kind){if(!S.settings.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
var map={tap:[660,.06],log:[880,.09],claim:[740,.14],chest:[520,.2],level:[980,.24],buy:[600,.1],done:[1040,.25]};
var m=map[kind]||map.tap,t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
o.type='sine';o.frequency.setValueAtTime(m[0],t);o.frequency.exponentialRampToValueAtTime(m[0]*1.5,t+m[1]);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+m[1]);
o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+m[1]+.02);}catch(e){}}
function tip(html,x,y){var t=$('#tip');t.innerHTML=html;t.classList.add('on');var r=t.getBoundingClientRect();
var px=x+14,py=y+16;if(px+r.width>innerWidth-8)px=x-r.width-12;if(py+r.height>innerHeight-8)py=y-r.height-12;
t.style.left=Math.max(6,px)+'px';t.style.top=Math.max(6,py)+'px';}
function untip(){$('#tip').classList.remove('on');}
var cfRaf=0,cfP=[];
function confetti(){if(S.settings.motion==='off')return;var cv=$('#cf');cv.width=innerWidth;cv.height=innerHeight;
var cols=['#4CC9FF','#A06BFF','#FF5FA2','#FFB347','#3CE8A0','#7DD3FC','#E9E8F1'];
for(var i=0;i<100;i++)cfP.push({x:innerWidth/2+(Math.random()-.5)*innerWidth*.6,y:-20-Math.random()*80,vx:(Math.random()-.5)*3.4,vy:2+Math.random()*3.6,r:3+Math.random()*4.5,c:cols[i%cols.length],a:Math.random()*6.28,va:(Math.random()-.5)*.28,l:1});
if(!cfRaf)cfRaf=requestAnimationFrame(cfLoop);}
function cfLoop(){cfRaf=0;var cv=$('#cf'),g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);
cfP=cfP.filter(function(p){return p.y<cv.height+30&&p.l>0;});
cfP.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.055;p.a+=p.va;p.l-=.0045;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=clamp(p.l,0,1);g.fillStyle=p.c;g.fillRect(-p.r/2,-p.r/2,p.r,p.r*.62);g.restore();});
if(cfP.length)cfRaf=requestAnimationFrame(cfLoop);else g.clearRect(0,0,cv.width,cv.height);}
