/* ==========================================================================
   LEARN OS — Timer engine, ZIP/JSON export-import, event wiring, boot & Service Worker
   ========================================================================== */
'use strict';
function setMinutes(v){var t=ui.timer;if(t.kind==='stop')return;
t.mins=clamp(Math.round(+v||1),1,480);t.total=t.mins*60;t.rem=t.total;t.run=false;t.endAt=0;document.title=ORIG_TITLE;
if(t.kind==='pomo'){t.phase='focus';t.cycle=1;t.focusLen=t.total;}
renderTimer();}
function timerComplete(){var t=ui.timer;var f=findSub(t.sub);
if(t.kind==='pomo'&&t.phase!=='focus'){pomoAdvance();return;}
t.run=false;document.title=ORIG_TITLE;
var mins=t.kind==='stop'?Math.floor(t.elapsed/60):t.mins;
if(f&&mins>0){var list=subModes(f.sp,f.sub),md=null;list.forEach(function(x){if(x.id===t.mode)md=x;});md=md||list[0];
var k=dk(new Date()),n=target(f.sub),want=t.kind==='stop'?Math.floor(mins/15):Math.max(1,Math.round(mins/15)),added=0,extra=0;
for(var i=0;i<n&&added<want;i++){if(!slotAt(k,f.sub.id,i)){setSlot(k,f.sub.id,i,{t:md.id,ch:t.ch||null,ls:t.ls||null,xa:md.xp});added++;}}
var j=n;while(added<want&&j<400){if(!slotAt(k,f.sub.id,j)){setSlot(k,f.sub.id,j,{t:md.id,ch:t.ch||null,ls:t.ls||null,xa:md.xp});added++;extra++;}j++;}
S.settings.lastPick[f.sub.id]={t:md.id,ch:t.ch||null,ls:t.ls||null};
var mult=S.meta.boost>1?S.meta.boost:1;if(mult>1)S.meta.boost=0;
var now=new Date(),hr=now.getHours();
S.sessions.push({id:uid('se'),sub:f.sub.id,mode:md.id,ch:t.ch||null,ls:t.ls||null,kind:t.kind,minutes:mins,at:Date.now()});
if(S.sessions.length>2000)S.sessions=S.sessions.slice(-2000);
var c=S.meta.counters;c.focusMin+=mins;if(hr<9)c.early++;if(hr>=22||hr<4)c.night++;
addXP('session',f.sub.id,(added*md.xp+Math.round(mins/5))*mult,'جلسة '+md.name+' '+dur(mins)+' · '+f.sub.name);
if(added){confetti();chime('done');toast('⏱ اكتملت '+dur(mins)+' — '+sw(added)+' بنمط '+md.name+(extra?' (+'+extra+' فوق الهدف)':''),'ok');}
else{chime('tap');toast(mins<15?'سُجّلت الجلسة — أقل من 15د، لا مربعات':'هدف '+f.sub.name+' مكتمل اليوم — سُجّلت الجلسة','warn');}
notifyDone('انتهت الجلسة ⏱',dur(mins)+' · '+f.sub.name);}
else if(!f)toast('اختر مادة لتسجيل الجلسة','warn');
if(t.kind==='pomo'){pomoAdvance();}
else if(t.kind==='stop'){t.elapsed=0;t.startedAt=0;}
else t.rem=t.total;
saveTimerState();save();render();checkUnlocks();}
function timerTick(){var t=ui.timer;if(!t.run)return;
if(t.kind==='stop'){t.elapsed=Math.max(0,Math.floor((Date.now()-t.startedAt)/1000));}
else{t.rem=Math.max(0,Math.ceil((t.endAt-Date.now())/1000));
if(t.rem<=0){renderTimer();timerComplete();return;}}
renderTimer();
var shown=t.kind==='stop'?t.elapsed:t.rem;
document.title=p2(Math.floor(shown/60))+':'+p2(shown%60)+' · LEARN OS';}
var CRCT=(function(){var t=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function crc32(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CRCT[(c^b[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zipStore(files){var enc=new TextEncoder(),chunks=[],central=[],offset=0;
function u16(v){return [v&255,(v>>8)&255];}function u32(v){return [v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];}
files.forEach(function(f){var name=enc.encode(f.name),data=enc.encode(f.data),c=crc32(data);
var head=new Uint8Array([].concat(u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0x21),u32(c),u32(data.length),u32(data.length),u16(name.length),u16(0)));
chunks.push(head,name,data);central.push({name:name,c:c,size:data.length,offset:offset});offset+=head.length+name.length+data.length;});
var cd=[],cdSize=0;
central.forEach(function(e){var h=new Uint8Array([].concat(u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0x21),u32(e.c),u32(e.size),u32(e.size),u16(e.name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(e.offset)));
cd.push(h,e.name);cdSize+=h.length+e.name.length;});
var eo=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(central.length),u16(central.length),u32(cdSize),u32(offset),u16(0)));
return new Blob(chunks.concat(cd,[eo]),{type:'application/zip'});}
function unzipJSON(buf){var b=new Uint8Array(buf),dv=new DataView(buf),dec=new TextDecoder(),i=0;
while(i+4<=b.length&&dv.getUint32(i,true)===0x04034b50){
var method=dv.getUint16(i+8,true),csize=dv.getUint32(i+18,true),nlen=dv.getUint16(i+26,true),elen=dv.getUint16(i+28,true);
var ns=i+30,name=dec.decode(b.slice(ns,ns+nlen)),ds=ns+nlen+elen;
if(/\.json$/i.test(name)){if(method!==0)throw new Error('ضغط غير مدعوم');return JSON.parse(dec.decode(b.slice(ds,ds+csize)));}
i=ds+csize;}
throw new Error('لا ملف JSON داخل الأرشيف');}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);}
function doExport(kind){flushSave();var stamp=dk(new Date());
S.meta.lastBackupAt=Date.now();S.meta.backupNudgeAt=Date.now();
if(kind==='csv-days')dl(csvBlob(daysCSV()),'learn-os-days-'+stamp+'.csv');
else if(kind==='csv-sessions')dl(csvBlob(sessionsCSV()),'learn-os-sessions-'+stamp+'.csv');
else if(kind==='zip'){var blob=zipStore([{name:'learn-os-backup.json',data:JSON.stringify(S,null,2)},{name:'days.csv',data:'\uFEFF'+daysCSV()},{name:'sessions.csv',data:'\uFEFF'+sessionsCSV()},{name:'README.txt',data:'LEARN OS backup\nspaces: '+S.spaces.length+'\nxp: '+xpTotal()}]);
dl(blob,'learn-os-'+stamp+'.zip');}
else dl(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),'learn-os-'+stamp+'.json');
save();toast('نُزّلت نسخة احتياطية','ok');}
function importFile(file){var rd=new FileReader();
rd.onload=function(){var data=null;
try{data=/\.zip$/i.test(file.name)?unzipJSON(rd.result):JSON.parse(String(rd.result));}
catch(e){toast('الملف غير صالح — لم يتغيّر شيء','err');return;}
var norm=normalize(data);if(!norm){toast('الملف لا يحتوي بيانات صالحة','err');return;}
confirmBox({title:'استيراد نسخة؟',ok:'استيراد',body:'سيُستبدل سجلّك الحالي بمحتوى الملف (<b>'+norm.spaces.length+'</b> مساحة). يمكنك التراجع.',
onOk:function(){undoable('تم الاستيراد',function(){S=norm;ui.openS={};ui.openU={};ui.openC={};ui.track=null;ui.q='';$('#q').value='';});}});};
if(/\.zip$/i.test(file.name))rd.readAsArrayBuffer(file);else rd.readAsText(file);}
function tickClock(){var n=new Date(),s=p2(n.getHours())+p2(n.getMinutes())+p2(n.getSeconds());
if(ui.lastSec!==n.getSeconds()){ui.lastSec=n.getSeconds();
$('#clock').innerHTML='<span>'+s[0]+'</span><span>'+s[1]+'</span><span class="c">:</span><span>'+s[2]+'</span><span>'+s[3]+'</span><span class="c">:</span><span>'+s[4]+'</span><span>'+s[5]+'</span>';
tickCountdown(n.getTime());}
var k=dk(n);if(ui.today!==k){ui.today=k;ensureFreezesApplied();$('#date').textContent=NF.full.format(n);render();}}
function setupViews(){
var shell=$('.shell'),main=$('.main'),side=$('#side'),hero=$('#hero'),week=$('#weekCard'),range=$('.rangebar'),charts=$('.row2');
if(!shell||!main||!side||!hero||!week||!range||!charts)return;
var homeSide=document.createElement('div');homeSide.className='home-side';homeSide.id='homeSide';
var dayCard=document.createElement('section');dayCard.className='card day-card';dayCard.id='dayCard';dayCard.setAttribute('aria-label','لوحة اليوم');
var day=hero.querySelector('.hin > .col.ts');if(day)dayCard.appendChild(day);
homeSide.appendChild(dayCard);homeSide.appendChild(side);shell.insertBefore(homeSide,main);
var home=document.createElement('section');home.className='view home-view';home.id='homeView';home.appendChild(week);
var analytics=document.createElement('section');analytics.className='view analytics-view';analytics.id='analyticsView';analytics.hidden=true;
analytics.appendChild(hero);analytics.appendChild(range);analytics.appendChild(charts);main.appendChild(home);main.appendChild(analytics);
var saved='table';try{saved=localStorage.getItem('learn-os-view')||'table';}catch(err){}
ui.view=saved==='analytics'?'analytics':'table';switchView(ui.view,false);
}
function switchView(view,persist){
ui.view=view==='analytics'?'analytics':'table';var analytics=ui.view==='analytics';
$('#homeView').hidden=analytics;$('#analyticsView').hidden=!analytics;$('#homeSide').hidden=analytics;
$('#tableViewBtn').classList.toggle('on',!analytics);$('#analyticsViewBtn').classList.toggle('on',analytics);
$('#tableViewBtn').setAttribute('aria-current',analytics?'false':'page');$('#analyticsViewBtn').setAttribute('aria-current',analytics?'page':'false');
if(persist){try{localStorage.setItem('learn-os-view',ui.view);}catch(err){}}
requestAnimationFrame(function(){if(analytics)renderCharts(true);else sizeSquares();});
}
function wire(){if(ui.wired)return;ui.wired=true;setupViews();
$('#brandMark').innerHTML=ic('space',18);$('#menuBtn').innerHTML=ic('menu',15);
$('#vaultBtn').innerHTML=ic('crown',15);$('#setBtn').innerHTML=ic('gear',15);
$('#sideIco').innerHTML=ic('space',13);$('#addSpace').innerHTML=ic('plus',12)+' مساحة';
$('#expBtn').innerHTML=ic('down',12)+' تصدير';$('#impBtn').innerHTML=ic('up',12)+' استيراد';
$('#trIco').innerHTML=ic('chart',13);$('#lnIco').innerHTML=ic('trend',13);$('#dnIco').innerHTML=ic('pie',13);$('#tbIco').innerHTML=ic('cal',13);
$('#cdIco').innerHTML=ic('hour',12);$('#cdEdit').innerHTML=ic('edit',11);
$('#tLbl').innerHTML=ic('timer',12)+' مؤقّت';$('#tPause').innerHTML=ic('pause',12);$('#tReset').innerHTML=ic('reset',12);
$('#tableViewBtn').addEventListener('click',function(){switchView('table',true);});$('#analyticsViewBtn').addEventListener('click',function(){switchView('analytics',true);});
$('#menuBtn').addEventListener('click',function(){$('#side').classList.toggle('open');$('#sscrim').classList.toggle('on',$('#side').classList.contains('open'));});
$('#sscrim').addEventListener('click',function(){$('#side').classList.remove('open');$('#sscrim').classList.remove('on');});
$('#soundBtn').addEventListener('click',function(){S.settings.sound=!S.settings.sound;save();renderTop();syncMedia();
if(S.settings.sound){chime('tap');if(media.hasA)playMusic();if(media.hasV)playVideo();}
toast(S.settings.sound?'الصوت مفعّل':'كُتم الصوت','info',{ms:2400});});
$('#vaultBtn').addEventListener('click',function(){openVault('overview');});
$('#setBtn').addEventListener('click',settingsModal);
$('#meBtn').addEventListener('click',profileModal);
$('#addSpace').addEventListener('click',function(){spaceForm(null);});
$('#wallet').addEventListener('click',function(e){if(e.target.closest('[data-cur]'))openVault('currency');});
$('#gam').addEventListener('click',function(e){var g=e.target.closest('[data-goto]');if(g)openVault(g.dataset.goto);});
$('#vidBtn').addEventListener('click',function(){$('#vidIn').click();});
$('#audBtn').addEventListener('click',function(){$('#audIn').click();});
$('#vidIn').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];e.target.value='';handleMedia(f);});
$('#audIn').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];e.target.value='';handleMedia(f);});
$('#avIn').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];e.target.value='';handleAvatar(f);});
$('#vidClr').addEventListener('click',clearVideo);$('#musClr').addEventListener('click',clearMusic);
$('#vidAud').addEventListener('click',function(){media.vMuted=!media.vMuted;
if(!media.vMuted&&!S.settings.sound){S.settings.sound=true;renderTop();}
syncMedia();playVideo();chime('tap');});
$('#musPlay').addEventListener('click',function(){var a=$('#bgm');
if(media.playing){a.pause();media.playing=false;renderMedia();}else playMusic();chime('tap');});
$('#bgm').addEventListener('play',function(){media.playing=true;renderMedia();});
$('#bgm').addEventListener('pause',function(){media.playing=false;renderMedia();});
$('#q').addEventListener('input',function(e){ui.q=e.target.value.trim();renderSide();});
$('#typeF').addEventListener('click',function(e){var c=e.target.closest('[data-type]');if(c){ui.type=c.dataset.type;renderSide();}});
$('#sortS').addEventListener('change',function(e){ui.sort=e.target.value;renderSide();});
$('#statusS').addEventListener('change',function(e){ui.status=e.target.value;renderSide();});
$('#expBtn').addEventListener('click',function(){doExport('json');});
$('#impBtn').addEventListener('click',function(){$('#fileIn').click();});
$('#fileIn').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];e.target.value='';if(f)importFile(f);});
$('#cdEdit').addEventListener('click',eventsModal);$('#cdAdd').addEventListener('click',eventsModal);
var list=$('#spaceList');
list.addEventListener('click',function(e){
var el=e.target.closest('[data-a]');if(!el)return;
var a=el.dataset.a,spId=el.dataset.sp,uId=el.dataset.u,cId=el.dataset.c,lId=el.dataset.l;
var sp=null;S.spaces.forEach(function(x){if(x.id===spId)sp=x;});
var b=null;if(sp)sp.items.forEach(function(x){if(x.id===uId)b=x;});
var ch=b?findCh(b,cId):null,le=(ch&&lId)?findLe(b,ch,lId):null;
var rect=el.getBoundingClientRect();
switch(a){
case 'toggle-space':ui.openS[spId]=!ui.openS[spId];renderSide();break;
case 'toggle-sub':ui.openU[uId]=!ui.openU[uId];renderSide();break;
case 'toggle-ch':ui.openC[cId]=!ui.openC[cId];renderSide();break;
case 'modes':modesModal(spId);break;
case 'add-sub':subForm(spId,null);break;
case 'edit-sub':subForm(spId,uId);break;
case 'edit-space':spaceForm(spId);break;
case 'status':if(sp){sp.status=sp.status==='active'?'paused':'active';save();render();toast(sp.status==='active'?'نُشّطت المساحة':'أُوقفت المساحة','info');}break;
case 'add-ch':addNode(spId,uId,null,false);break;
case 'add-le':addNode(spId,uId,cId,true);break;
case 'ren-ch':renameNode(spId,uId,cId,null);break;
case 'ren-le':renameNode(spId,uId,cId,lId);break;
case 'detail':openDetail(uId,cId,lId||null,rect);break;
case 'del-space':if(sp)confirmBox({title:'حذف المساحة؟',danger:true,ok:'حذف',body:'ستُحذف «<b>'+esc(sp.name)+'</b>» بكل '+vocabOf(sp).items+'ها وسجلّها.',onOk:function(){undoable('حُذفت المساحة',function(){var rmIds={};sp.items.forEach(function(b2){rmIds[b2.id]=1;Object.keys(S.days).forEach(function(k){delete S.days[k][b2.id];});});S.spaces=S.spaces.filter(function(x){return x.id!==spId;});cleanupRefs(spId,rmIds,null);});}});break;
case 'del-sub':if(b)confirmBox({title:'حذف '+vocabOf(sp).itemDef+'؟',danger:true,ok:'حذف',body:'ستُحذف «<b>'+esc(b.name)+'</b>» وسجلّها.',onOk:function(){var lb='حُذف '+vocabOf(sp).itemDef;undoable(lb,function(){sp.items=sp.items.filter(function(x){return x.id!==uId;});Object.keys(S.days).forEach(function(k){delete S.days[k][uId];});if(ui.track&&ui.track.id===uId)ui.track=null;var rm={};rm[uId]=1;cleanupRefs(null,rm,null);});}});break;
case 'del-ch':if(ch)confirmBox({title:'حذف '+vocabOf(sp).chDef+'؟',danger:true,ok:'حذف',body:'سيُحذف «<b>'+esc(ch.name)+'</b>» و'+ch.lessons.length+' '+vocabOf(sp).le+'.',onOk:function(){var lb='حُذف '+vocabOf(sp).chDef;undoable(lb,function(){b.chapters=b.chapters.filter(function(x){return x.id!==cId;});Object.keys(S.days).forEach(function(k){(S.days[k][b.id]||[]).forEach(function(v){if(v&&v.ch===cId){v.ch=null;v.ls=null;}});});cleanupRefs(null,null,cId);});}});break;
case 'del-le':if(le)confirmBox({title:'حذف '+vocabOf(sp).leDef+'؟',danger:true,ok:'حذف',body:'سيُحذف «<b>'+esc(le.name)+'</b>».',onOk:function(){undoable('حُذف الدرس',function(){ch.lessons=ch.lessons.filter(function(x){return x.id!==lId;});Object.keys(S.days).forEach(function(k){(S.days[k][b.id]||[]).forEach(function(v){if(v&&v.ls===lId)v.ls=null;});});});}});break;}});
var dragId=null;
list.addEventListener('dragstart',function(e){var g=e.target.closest('[data-grip]');
if(!g||ui.q){e.preventDefault();return;}dragId=g.dataset.grip;
e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',dragId);}catch(err){}});
list.addEventListener('dragover',function(e){if(!dragId)return;e.preventDefault();
var c=e.target.closest('.sp');$$('.sp',list).forEach(function(x){x.classList.remove('over');});
if(c&&c.dataset.sp!==dragId)c.classList.add('over');});
list.addEventListener('drop',function(e){if(!dragId)return;e.preventDefault();
var c=e.target.closest('.sp');
if(c&&c.dataset.sp!==dragId){var from=-1,to=-1;
S.spaces.forEach(function(s,i){if(s.id===dragId)from=i;if(s.id===c.dataset.sp)to=i;});
if(from>=0&&to>=0){var mv=S.spaces.splice(from,1)[0];S.spaces.splice(to,0,mv);save();render();}}
dragId=null;$$('.sp',list).forEach(function(x){x.classList.remove('over');});});
list.addEventListener('dragend',function(){dragId=null;$$('.sp',list).forEach(function(x){x.classList.remove('over');});});
$('#rings').addEventListener('click',function(e){var r=e.target.closest('[data-ring]');if(!r)return;
var f=findSub(r.dataset.ring);if(!f)return;
ui.openS[f.sp.id]=true;ui.openU[f.sub.id]=true;ui.timer.sub=f.sub.id;ui.timer.mode=subModes(f.sp,f.sub)[0].id;
renderSide();renderTimerOpts();renderTimer();
if(innerWidth<=900){$('#side').classList.add('open');$('#sscrim').classList.add('on');}});
$('#tSub').addEventListener('change',function(e){ui.timer.sub=e.target.value;ui.timer.mode=null;ui.timer.ch=null;ui.timer.ls=null;renderTimerOpts();renderTimer();});
$('#tMode').addEventListener('change',function(e){ui.timer.mode=e.target.value;renderTimer();});
$('#tMin').addEventListener('change',function(e){setMinutes(e.target.value);});
$('#tMin').addEventListener('blur',function(e){setMinutes(e.target.value);});
$$('.step button').forEach(function(b){b.addEventListener('click',function(){setMinutes(ui.timer.mins+ +b.dataset.step);});});
$('#tStart').addEventListener('click',function(){if(!findSub(ui.timer.sub)){toast('اختر مادة أولاً','warn');return;}tStartRun();chime('tap');});
$('#tPause').addEventListener('click',function(){tPauseRun();});
$('#tReset').addEventListener('click',function(){tResetRun();});
setInterval(timerTick,1000);
$('#mTabs').addEventListener('click',function(e){var t=e.target.closest('[data-mt]');if(t){ui.mt=t.dataset.mt;renderMissions();}});
$('#mGrid').addEventListener('click',function(e){var c=e.target.closest('[data-claim]');if(c)claimMission(c.dataset.claim);});
var bc=$('#barChart');
$('#trBack').addEventListener('click',function(){ui.track=null;drawTrack();untip();chime('tap');});
$('#trLegend').addEventListener('click',function(e){
var hide=e.target.closest('[data-hide]');
if(hide){var id=hide.dataset.hide;
if(ui.hidden[id])delete ui.hidden[id];
else{if(Object.keys(ui.hidden).length>=allSubs().length-1){toast('يجب إبقاء مادة واحدة على الأقل','warn');return;}ui.hidden[id]=1;}
drawTrack();chime('tap');return;}
var ls=e.target.closest('[data-lsub]');
if(ls){var id2=ls.dataset.lsub,keys=chartKeys(),bi=keys.length-1,bv=-1;
keys.forEach(function(k,i){var f=findSub(id2);if(!f)return;var v=filled(k,f.sub);if(v>bv){bv=v;bi=i;}});
ui.track={id:id2,i:bi};drawTrack();untip();chime('tap');return;}
var mc=e.target.closest('[data-mchip]');
if(mc&&ui.track){var b=(bc._bars||[])[+mc.dataset.mchip];if(b)toast(b.m.name+' · '+sw(b.c)+' · '+dur(b.c*15),'info',{ms:3000});}});
bc.addEventListener('pointermove',function(e){var hit=e.target.closest('[data-trk],[data-mbar]');
if(!hit){untip();return;}
if(bc._m==='drill'){var b=(bc._bars||[])[+hit.dataset.mbar];if(!b)return;
tip('<b>'+esc(b.m.name)+'</b><br>'+NF.wd.format(bc._day)+'<br>'+b.c+' مربع · '+dur(b.c*15)+'<br>'+b.m.xp+' XP للمربع',e.clientX,e.clientY);return;}
var p=hit.dataset.trk.split('|'),f=findSub(p[0]);if(!f)return;
var k=(bc._keys||[])[+p[1]],d=(bc._days||[])[+p[1]];if(!k)return;
var c=filled(k,f.sub);
tip('<b>'+esc(f.sub.name)+'</b><br>'+NF.wd.format(d)+' '+NF.md.format(d)+'<br>'+c+'/'+target(f.sub)+' مربع · '+dur(c*15)+'<br><span style="color:#7FE9FF">انقر لعرض الأنماط</span>',e.clientX,e.clientY);});
bc.addEventListener('pointerleave',untip);
bc.addEventListener('click',function(e){var hit=e.target.closest('[data-trk]');if(!hit)return;
var p=hit.dataset.trk.split('|');ui.track={id:p[0],i:+p[1]};drawTrack();untip();chime('tap');});
$('#pathSeg').addEventListener('click',function(e){var b=e.target.closest('[data-pm]');if(!b)return;
ui.pathMode=b.dataset.pm;ui.hoverLine=null;drawLine();untip();chime('tap');});
var lc=$('#lineChart');
lc.addEventListener('pointermove',function(e){var p=e.target.closest('[data-lp]');
if(!p){if(ui.hoverLine){ui.hoverLine=null;drawLine();}untip();return;}
var a=p.dataset.lp.split('|'),se=(lc._se||[]),s=null;
se.forEach(function(x){if(x.id===a[0])s=x;});if(!s)return;
if(ui.hoverLine!==s.id){ui.hoverLine=s.id;drawLine();}
var d=chartDays()[+a[1]];
tip('<b>'+esc(s.name)+'</b> · <span style="color:'+s.t.color+'">'+s.t.label+'</span><br>'+NF.wd.format(d)+' · '+s.v[+a[1]]+' مربع · '+dur(s.v[+a[1]]*15)+'<br>الأسبوع '+dur(s.t.tot*15)+' · السابق '+dur(s.t.prev*15),e.clientX,e.clientY);});
lc.addEventListener('pointerleave',function(){ui.hoverLine=null;drawLine();untip();});
$('#lnLegend').addEventListener('click',function(e){var b=e.target.closest('[data-lsp]');if(!b)return;
ui.hoverLine=(ui.hoverLine===b.dataset.lsp)?null:b.dataset.lsp;drawLine();});
var dz=$('#donut');
function dhl(id){$$('.arc',dz).forEach(function(a){a.classList.toggle('hot',a.dataset.arc===id);a.classList.toggle('dim',!!id&&a.dataset.arc!==id);});}
dz.addEventListener('pointermove',function(e){var a=e.target.closest('[data-arc]');
if(!a){dhl(null);untip();return;}
var data=dz._data||[],x=null;data.forEach(function(v){if(v.id===a.dataset.arc)x=v;});if(!x)return;
dhl(x.id);var tot=data.reduce(function(s,v){return s+v.m;},0);
tip('<b>'+esc(x.name)+'</b><br>'+dur(x.m)+(tot?' · '+Math.round(x.m/tot*100)+'% من الأسبوع':''),e.clientX,e.clientY);});
dz.addEventListener('pointerleave',function(){dhl(null);untip();});
dz.addEventListener('click',function(e){var a=e.target.closest('[data-arc]');if(!a||a.dataset.arc==='__o')return;
var keys=chartKeys(),bi=keys.length-1,bv=-1,f=findSub(a.dataset.arc);if(!f)return;
keys.forEach(function(k,i){var v=filled(k,f.sub);if(v>bv){bv=v;bi=i;}});
ui.track={id:f.sub.id,i:bi};drawTrack();$('#trackCard').scrollIntoView({block:'center',behavior:'smooth'});chime('tap');});
$('#wkNav').addEventListener('click',function(e){var b=e.target.closest('[data-wk]');if(!b)return;
var v=+b.dataset.wk;ui.week=(v===0)?0:clamp(ui.week+v,-52,0);ui.hoverLine=null;renderTable();renderCharts(true);untip();});
var g=$('#grid');
g.addEventListener('click',function(e){if(ui.suppress)return;
var sq=e.target.closest('[data-sq]');if(sq){openPicker(sq);return;}
var j=e.target.closest('[data-jump]');
if(j){var f=findSub(j.dataset.jump);if(f){ui.openS[f.sp.id]=true;ui.openU[f.sub.id]=true;renderSide();}return;}
var d=e.target.closest('[data-day]');
if(d){var k=d.dataset.day;toast(NF.full.format(pd(k))+' · '+dur(dayMin(k)),'info',{ms:3000});}});
g.addEventListener('contextmenu',function(e){var sq=e.target.closest('[data-sq]');if(!sq)return;e.preventDefault();
var p=sq.dataset.sq.split('|');
if(slotAt(p[0],p[1],+p[2])){clearSq(p[0],p[1],+p[2]);sq.classList.remove('f');save();renderLight();}});
var drag=null,hudT=0;
function brushMode(id){var f=findSub(id);if(!f)return null;var list=subModes(f.sp,f.sub),lp=S.settings.lastPick[id],m=null;
if(lp)list.forEach(function(x){if(x.id===lp.t)m=x;});return m||list[0];}
function paintSq(el){var p=el.dataset.sq.split('|'),k=p[0],id=p[1],idx=+p[2];
if(slotAt(k,id,idx))return false;var md=brushMode(id);if(!md)return false;
var lp=S.settings.lastPick[id]||{};
setSlot(k,id,idx,{t:md.id,ch:lp.ch||null,ls:lp.ls||null});stampSq(k,id,idx,md.xp);
S.settings.lastPick[id]={t:md.id,ch:lp.ch||null,ls:lp.ls||null};
addXP('square',id,md.xp,'مربع '+md.name+' (سريع)');
el.style.setProperty('--sqc',md.color);el.style.setProperty('--m',md.color);el.classList.add('f');
el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
el.title=md.name+' · 15د';
if(!hudT)hudT=requestAnimationFrame(function(){hudT=0;renderLight();});
return true;}
g.addEventListener('pointerdown',function(e){var sq=e.target.closest('[data-sq]');if(!sq||e.button!==0)return;
var touch=e.pointerType&&e.pointerType!=='mouse';
if(touch&&!ui.brushOn)return;
var p=sq.dataset.sq.split('|');drag={last:sq,moved:false,k:p[0],id:p[1],touch:touch};
if(touch){e.preventDefault();drag.moved=true;paintSq(sq);}});
g.addEventListener('pointermove',function(e){if(!drag||!drag.touch)return;e.preventDefault();
var el=document.elementFromPoint(e.clientX,e.clientY);var sq=el&&el.closest?el.closest('[data-sq]'):null;
if(sq&&sq!==drag.last){var p=sq.dataset.sq.split('|');if(p[0]===drag.k&&p[1]===drag.id){paintSq(sq);drag.last=sq;}}});
g.addEventListener('pointerover',function(e){if(!drag||drag.touch)return;var sq=e.target.closest('[data-sq]');
if(!sq||sq===drag.last)return;var p=sq.dataset.sq.split('|');
if(p[0]!==drag.k||p[1]!==drag.id)return;
if(!drag.moved){drag.moved=true;paintSq(drag.last);}
paintSq(sq);drag.last=sq;
var md=brushMode(drag.id),br=$('#brush');
if(md){br.classList.add('on');br.innerHTML='<span style="width:7px;height:7px;border-radius:3px;background:'+md.color+';display:inline-block"></span>تلوين: '+esc(md.name);}
br.style.left=(e.clientX+14)+'px';br.style.top=(e.clientY+18)+'px';});
g.addEventListener('pointermove',function(e){if(drag&&drag.moved){var br=$('#brush');
br.style.left=(e.clientX+14)+'px';br.style.top=(e.clientY+18)+'px';}});
window.addEventListener('pointerup',function(){if(!drag)return;
if(drag.moved){ui.suppress=true;setTimeout(function(){ui.suppress=false;},60);save();render();checkUnlocks();chime('log');}
drag=null;$('#brush').classList.remove('on');});
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&(e.key==='z'||e.key==='Z')&&!e.shiftKey&&_lastUndo&&!/^(INPUT|TEXTAREA|SELECT)$/i.test((document.activeElement&&document.activeElement.tagName)||'')){e.preventDefault();_lastUndo();return;}
if(e.key==='Tab'&&ui.modal){var fcs=$$('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])',ui.modal).filter(function(el){return !el.disabled&&el.offsetParent!==null;});if(fcs.length){var fi=fcs.indexOf(document.activeElement);if(e.shiftKey&&(fi<=0)){e.preventDefault();fcs[fcs.length-1].focus();}else if(!e.shiftKey&&(fi===fcs.length-1)){e.preventDefault();fcs[0].focus();}}}
if(e.key==='Escape'&&ui.cmdOpen){closeCmd();return;}if((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();if(ui.cmdOpen)closeCmd();else openCmd();return;}if(e.key==='Escape'){
if(ui.modal)closeModal();else if(ui.pop)closePop();else if(ui.track){ui.track=null;drawTrack();}untip();}});
document.addEventListener('visibilitychange',function(){if(document.hidden){ambStop();sceneStop();}
else{ambStart();sceneStart();if(media.hasV)playVideo();if(media.hasA&&media.playing)playMusic();if(ui.timer.run)timerTick();}});
var rt=null;
window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){
closePop();ambResize();scene.plate=null;resizeScene();renderCharts(false);sizeSquares();
var cv=$('#cf');cv.width=innerWidth;cv.height=innerHeight;},140);});
window.addEventListener('beforeunload',function(){flushSave();});
window.addEventListener('pagehide',function(){flushSave();});
document.addEventListener('visibilitychange',function(){if(document.hidden)flushSave();});
if(typeof ResizeObserver!=='undefined'){
var roT=null;var ro=new ResizeObserver(function(){clearTimeout(roT);roT=setTimeout(function(){renderCharts(false);},60);});
ro.observe(bc);ro.observe(lc);ro.observe(dz);
var gT=null;var gro=new ResizeObserver(function(){clearTimeout(gT);gT=setTimeout(sizeSquares,50);});
gro.observe($('.tscroll'));}
var hero=$('#hero');
function hasFiles(e){return !!(e.dataTransfer&&Array.prototype.indexOf.call(e.dataTransfer.types||[],'Files')>=0);}
hero.addEventListener('dragenter',function(e){if(hasFiles(e))e.preventDefault();});
hero.addEventListener('dragover',function(e){if(hasFiles(e))e.preventDefault();});
hero.addEventListener('drop',function(e){if(!hasFiles(e))return;e.preventDefault();
var fs=e.dataTransfer.files;if(!fs)return;for(var i=0;i<fs.length;i++)handleMedia(fs[i]);});}
(async function boot(){
S=blank();
var saved=null;
try{saved=await loadSaved();}catch(e){console.warn('storage read unavailable',e);}
S=saved||blank();
ui.today=dk(new Date());
$('#date').textContent=NF.full.format(new Date());
try{applyMotion();}catch(e){}
try{wire();bindExtra();}catch(e){console.error(e);}
try{ambInit();}catch(e){}
try{initScene();}catch(e){}
render();
try{tickClock();}catch(e){}
setInterval(tickClock,1000);
try{syncMedia();}catch(e){}
try{ensureFreezesApplied();}catch(e){}
try{restoreTimerState();}catch(e){}
try{checkUnlocks();}catch(e){}
appReady=true;
requestPersistentStorage();
try{maybeBackupNudge();}catch(e){}
if(saved){toast('تم استرجاع بياناتك المحفوظة','info',{ms:3000});}
else{save();welcomeModal();}
})();

if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('./sw.js').catch(function(e){console.warn('SW register skipped',e);});
  });
}

