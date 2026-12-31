/* ==========================================================================
   LEARN OS — UI rendering: topbar, sidebar, timer, countdown, charts & weekly ledger table
   ========================================================================== */
'use strict';
function smooth(pts){if(pts.length<2)return '';var r=function(v){return Math.round(v*10)/10;};
var d='M'+r(pts[0].x)+','+r(pts[0].y);
for(var i=0;i<pts.length-1;i++){var a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];
d+='C'+r(b.x+(c.x-a.x)/6)+','+r(b.y+(c.y-a.y)/6)+' '+r(c.x-(e.x-b.x)/6)+','+r(c.y-(e.y-b.y)/6)+' '+r(c.x)+','+r(c.y);}return d;}
function barPath(x,y,w,h,rad){var r=Math.min(rad,w/2,h),R=function(v){return Math.round(v*10)/10;};
return 'M'+R(x)+','+R(y+h)+'L'+R(x)+','+R(y+r)+'Q'+R(x)+','+R(y)+' '+R(x+r)+','+R(y)+'L'+R(x+w-r)+','+R(y)+'Q'+R(x+w)+','+R(y)+' '+R(x+w)+','+R(y+r)+'L'+R(x+w)+','+R(y+h)+'Z';}
function arcPath(cx,cy,r,a0,a1){var R=function(v){return Math.round(v*100)/100;};
return 'M'+R(cx+r*Math.cos(a0))+','+R(cy+r*Math.sin(a0))+'A'+R(r)+','+R(r)+' 0 '+((a1-a0)>Math.PI?1:0)+' 1 '+R(cx+r*Math.cos(a1))+','+R(cy+r*Math.sin(a1));}
function flameSVG(c,s){var core=tint(c,.6);
return '<svg viewBox="0 0 24 22" style="width:'+s+'px;height:'+(s*22/24)+'px;overflow:visible"><path class="fo" fill="'+c+'" d="M12 .8C12.9 4.2 15.8 6.4 17.2 9.6 18.8 13.4 17.6 18.2 12 20.6 6.4 18.2 5.2 13.4 6.8 9.6 7.6 7.7 9 6.2 9.9 4.4 10.5 5.9 11.3 6.9 12.3 7.5 12.8 5.3 12.6 3 12 .8Z"/><path class="fi" fill="'+core+'" d="M12 9C13.4 10.8 14.6 12 14.6 14.2 14.6 16.6 13.4 18.2 12 18.9 10.6 18.2 9.4 16.6 9.4 14.2 9.4 12.4 10.8 11 12 9Z"/></svg>';}
var _g=0;
function shieldSVG(i,s,lock,cur){var t=SHIELDS[clamp(i,0,SHIELDS.length-1)],id='sg'+(++_g),au=t.ultra;
return '<svg viewBox="0 0 64 70" style="width:'+s+'px;height:'+(s*70/64)+'px;'+(lock?'filter:grayscale(1) brightness(.55);opacity:.6':'')+(cur?';filter:drop-shadow(0 0 10px '+t.c+')':'')+'"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+tint(t.c,.35)+'"/><stop offset=".5" stop-color="'+t.c+'"/><stop offset="1" stop-color="'+t.d+'"/></linearGradient></defs><path d="M32 3 58 15v25L32 66 6 40V15Z" fill="url(#'+id+')" stroke="'+t.d+'" stroke-width="4.5" stroke-linejoin="round"/><g><ellipse cx="32" cy="42" rx="13" ry="11" fill="#E9E8F1"/><circle cx="32" cy="28" r="10.5" fill="'+(au?'#FF5FA2':tint(t.c,.5))+'"/><circle cx="28" cy="27" r="3" fill="#fff"/><circle cx="36" cy="27" r="3" fill="#fff"/><circle cx="28.6" cy="27.6" r="1.5" fill="#0C1B3A"/><circle cx="35.4" cy="27.6" r="1.5" fill="#0C1B3A"/><path d="M30.6 32l1.4 1.8 1.4-1.8-1.4-1.2Z" fill="#4CC9FF"/><path d="M21 20l11-5.5 11 5.5-11 4.5Z" fill="#0C1B3A"/></g></svg>';}
function medalSVG(c,icon,s,tier,ultra){var col=tier>0?c:'#5B6488',inner=tier>0?tint(c,.5):'#7488AE';
var glow=(ultra&&tier>=8)?';filter:drop-shadow(0 0 8px '+c+')':'';
return '<svg viewBox="0 0 64 64" style="width:'+s+'px;height:'+s+'px'+glow+'"><g transform="rotate(45 32 32)"><rect x="12" y="12" width="40" height="40" rx="10" fill="rgba(4,9,24,.65)" stroke="'+col+'" stroke-width="3.4" stroke-dasharray="14 3 8 3 18 4" stroke-linecap="round"/><rect x="17" y="17" width="30" height="30" rx="7" fill="none" stroke="'+inner+'" stroke-width="1.5" stroke-dasharray="9 3 12 3" opacity=".8"/></g><g transform="translate(20 20)" fill="none" stroke="'+col+'" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round">'+(I[icon]||I.star)+'</g></svg>';}
function gemSVG(c,s){var l=tint(c,.55),d=shade(c,.32),id='gg'+(++_g);
return '<svg viewBox="0 0 64 64" style="width:'+s+'px;height:'+s+'px"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+l+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs><path d="M32 5 52 21 44 57 20 57 12 21Z" fill="url(#'+id+')"/><path d="M32 5 42 21 32 57 22 21Z" fill="'+l+'" opacity=".75"/><path d="M32 5 22 21h20Z" fill="'+tint(c,.78)+'"/></svg>';}
function chestSVG(c,s){var d=shade(c,.4),l=tint(c,.4);
return '<svg viewBox="0 0 64 60" style="width:'+s+'px;height:'+(s*60/64)+'px"><path d="M8 22 32 10l24 12v22L32 56 8 44Z" fill="'+c+'"/><path d="M8 22l24 12 24-12" fill="none" stroke="'+d+'" stroke-width="2.5"/><path d="M32 34v22" stroke="'+d+'" stroke-width="2.5"/><path d="M8 22 32 10l24 12-24 12Z" fill="'+l+'"/><circle cx="32" cy="34" r="4" fill="#4CC9FF"/></svg>';}
function avatarHTML(size,opts){opts=opts||{};
var fr=opts.frame!==undefined?opts.frame:eqItem('frame');
var au=opts.aura!==undefined?opts.aura:eqItem('aura');
var nm=S.profile.name||'متعلّم';
var inner=S.profile.avatar?'<img src="'+S.profile.avatar+'" alt="">':esc(nm.trim().charAt(0)||'؟');
return '<span class="av" style="--s:'+size+'px;--fc:'+(fr?fr.color:'transparent')+';--ac:'+(au?au.color:'transparent')+'" data-f="'+(fr?(fr.tier||1):0)+'"><span class="au"></span><span class="im">'+inner+'</span><span class="fr"></span></span>';}
function renderTop(){var r=computeR(),li=r.li;
$('#tTitle').textContent=S.profile.title||r.title;$('#tLvl').textContent='م'+li.level;
$('#tXp').textContent=num(r.xp)+' XP';
$('#tNext').textContent=li.level>=MAXLV?'أقصى مستوى':num(li.left)+' للتالي';
$('#tBar').style.width=li.pct+'%';
$('#wallet').innerHTML=CUR.map(function(c){return '<button class="cur" data-cur="'+c.id+'" style="color:'+c.c+'" title="'+c.n+'">'+ic('gem',13)+'<span>'+num(S.rewards.cur[c.id]||0)+'</span></button>';}).join('');
var nm=S.profile.name||'متعلّم';$('#meName').textContent=nm;$('#meTitle').textContent=(S.profile.title||r.title)+' · م'+li.level;
$('#meAv').innerHTML=avatarHTML(28);
var np=eqItem('nameplate'),bn=eqItem('banner');
$('#meBn').style.background=bn?'linear-gradient(90deg,'+bn.color+',transparent)':(np?'linear-gradient(90deg,'+np.color+'55,transparent)':'none');
$('#meBtn').style.borderColor=np?np.color+'66':'';
$('#soundBtn').innerHTML=ic(S.settings.sound?'sound':'mute',15);$('#soundBtn').classList.toggle('on',!!S.settings.sound);updateNavBadges();}
function spaceProg(sp){var t=dk(new Date()),f=0,n=0;sp.items.forEach(function(b){f+=filled(t,b);n+=target(b);});return n?Math.min(1,f/n):0;}
function spaceMin(id){var sp=null;S.spaces.forEach(function(s){if(s.id===id)sp=s;});if(!sp)return 0;var m=0;
Object.keys(S.days).forEach(function(k){sp.items.forEach(function(b){m+=filled(k,b)*15;});});return m;}
function visSpaces(){var l=S.spaces.slice();
if(ui.type!=='all')l=l.filter(function(s){return s.type===ui.type;});
if(ui.status!=='all')l=l.filter(function(s){return s.status===ui.status;});
if(ui.sort==='name')l.sort(function(a,b){return a.name.localeCompare(b.name,'ar');});
else if(ui.sort==='progress')l.sort(function(a,b){return spaceProg(b)-spaceProg(a);});
else if(ui.sort==='hours')l.sort(function(a,b){return spaceMin(b.id)-spaceMin(a.id);});
return l;}
function hl(s){var q=ui.q;if(!q)return esc(s);var i=s.toLowerCase().indexOf(q.toLowerCase());if(i<0)return esc(s);
return esc(s.slice(0,i))+'<mark style="background:rgba(255,95,162,.32);color:#fff;border-radius:4px;padding:0 2px">'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length));}
function renderSide(){var list=$('#spaceList');var keep=list.scrollTop||0;
$('#spCount').textContent=S.spaces.length+' مساحة';
$('#typeF').innerHTML='<button class="fc'+(ui.type==='all'?' on':'')+'" data-type="all">الكل</button>'+TYPES.map(function(t){return '<button class="fc'+(ui.type===t.id?' on':'')+'" data-type="'+t.id+'">'+t.n+'</button>';}).join('');
var q=ui.q.toLowerCase(),today=dk(new Date()),html='';
visSpaces().forEach(function(sp){
var nameHit=!q||sp.name.toLowerCase().indexOf(q)>=0;
var subs=sp.items.filter(function(b){if(!q||nameHit)return true;return !!subMatchInfo(b,q);});
if(q&&!nameHit&&!subs.length)return;
var open=ui.q?true:!!ui.openS[sp.id],p=Math.round(spaceProg(sp)*100),st=typeOf(sp.type),v=vocabOf(sp);
var inner='<div class="tools"><button class="btn gh xs" data-a="add-sub" data-sp="'+sp.id+'">'+ic('plus',11)+' '+v.item+'</button><button class="btn cy xs" data-a="modes" data-sp="'+sp.id+'">'+ic('layers',11)+' الأنماط</button><button class="btn gh xs i" data-a="edit-space" data-sp="'+sp.id+'" title="إعدادات">'+ic('gear',11)+'</button><button class="btn gh xs i" data-a="status" data-sp="'+sp.id+'" title="تبديل الحالة">'+ic(sp.status==='active'?'clock':'check',11)+'</button><button class="btn dg xs i" data-a="del-space" data-sp="'+sp.id+'" title="حذف">'+ic('trash',11)+'</button></div><div class="modes">'+sp.modes.map(function(m){return '<span class="mc" style="--sqc:'+m.color+';--m:'+m.color+'"><span class="d"></span>'+esc(m.name)+'</span>';}).join('')+'</div>';
inner+=spaceGoalsHTML(sp);
subs.forEach(function(b){var so=ui.q?true:!!ui.openU[b.id],f=filled(today,b),n=target(b),sm=subModes(sp,b),mi=(q&&!nameHit)?subMatchInfo(b,q,v):null;
inner+='<div class="sub'+(so?' open':'')+'" data-u="'+b.id+'" style="--c:'+b.color+'"'+(mi&&mi.snip?' title="'+esc(mi.snip)+'"':'')+'><div class="uh" data-a="toggle-sub" data-sp="'+sp.id+'" data-u="'+b.id+'"><span class="cv">'+ic('chev',11)+'</span><span class="mic">'+ic(b.icon,11)+'</span><b>'+hl(b.name)+'</b><span class="cnt">'+f+'/'+n+'</span>'+(mi&&mi.where!=='اسم'?'<span class="mtag">'+mi.where+'</span>':'')+'<span class="aa"><button data-a="edit-sub" data-sp="'+sp.id+'" data-u="'+b.id+'">'+ic('gear',11)+'</button><button class="d" data-a="del-sub" data-sp="'+sp.id+'" data-u="'+b.id+'">'+ic('trash',11)+'</button></span></div><div class="acc'+(so?' open':'')+'"><div><div class="modes" style="padding:0 8px 6px">'+sm.map(function(m){return '<span class="mc" style="--m:'+m.color+'"><span class="d"></span>'+esc(m.name)+'</span>';}).join('')+'</div>';
b.chapters.forEach(function(c){var co=ui.q?true:!!ui.openC[c.id];
inner+='<div class="ch'+(co?' open':'')+'" data-c="'+c.id+'"><div class="chh" data-a="toggle-ch" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'"><span class="cv">'+ic('chev',10)+'</span>'+(c.mastery!=null?'<span class="dot" style="color:'+MAST[c.mastery].c+'"></span>':'')+'<b>'+hl(c.name)+'</b><span class="n">'+c.lessons.length+'</span><span class="aa"><button data-a="detail" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'">'+ic('book',11)+'</button><button data-a="ren-ch" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'">'+ic('edit',11)+'</button><button class="d" data-a="del-ch" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'">'+ic('trash',11)+'</button></span></div><div class="acc'+(co?' open':'')+'"><div>';
c.lessons.forEach(function(l){inner+='<div class="le" data-a="detail" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'" data-l="'+l.id+'">'+(l.mastery!=null?'<span class="dot" style="color:'+MAST[l.mastery].c+'"></span>':'<span class="dot off"></span>')+'<b>'+hl(l.name)+'</b>'+(l.notes?'<span style="color:var(--amber);display:grid;place-items:center">'+ic('edit',9)+'</span>':'')+'<span class="aa"><button data-a="ren-le" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'" data-l="'+l.id+'">'+ic('edit',11)+'</button><button class="d" data-a="del-le" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'" data-l="'+l.id+'">'+ic('trash',11)+'</button></span></div>';});
inner+='<div class="add"><button class="btn gh xs w" data-a="add-le" data-sp="'+sp.id+'" data-u="'+b.id+'" data-c="'+c.id+'">'+ic('plus',10)+' '+v.le+'</button></div></div></div></div>';});
inner+='<div class="add"><button class="btn gh xs w" data-a="add-ch" data-sp="'+sp.id+'" data-u="'+b.id+'">'+ic('plus',10)+' '+v.ch+' جديد</button></div></div></div></div>';});
if(!sp.items.length)inner+='<div class="empty">لا '+v.items+' بعد — أضف أول '+v.item+' ✨</div>';
html+='<div class="sp'+(open?' open':'')+(sp.status==='active'?' act':'')+'" data-sp="'+sp.id+'" style="--c:'+sp.color+'"><div class="sh" data-a="toggle-space" data-sp="'+sp.id+'"><span class="grip" draggable="'+(ui.q?'false':'true')+'" data-grip="'+sp.id+'">'+ic('grip',13)+'</span><span class="sic">'+ic(sp.icon,15)+'</span><span class="stx"><b>'+hl(sp.name)+'</b><i>'+st.n+' · '+sp.items.length+' '+v.item+' · '+sp.modes.length+' نمط · '+p+'%</i><span class="prog"><span style="width:'+p+'%"></span></span></span><span class="cv">'+ic('chev',12)+'</span></div><div class="acc'+(open?' open':'')+'"><div><div class="sb">'+inner+'</div></div></div></div>';});
list.innerHTML=html||'<div class="empty">لا نتائج مطابقة 🔍</div>';list.scrollTop=keep;}
function renderRings(){var t=dk(new Date());
$('#rings').innerHTML=allSubs().map(function(x){var b=x.sub,f=filled(t,b),n=target(b),p=n?Math.min(1,f/n):0,C=2*Math.PI*8.5;
return '<button class="rr'+(f>=n?' done':'')+'" data-ring="'+b.id+'" style="--c:'+b.color+'" title="'+esc(b.name)+' — '+f+'/'+n+'"><span class="r"><svg class="ring" width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5" fill="none" stroke="rgba(4,12,34,.6)" stroke-width="2.6"/><circle cx="10" cy="10" r="8.5" fill="none" stroke="'+b.color+'" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="'+(p*C).toFixed(1)+' '+C.toFixed(1)+'"/></svg><span class="i">'+ic(b.icon,10)+'</span></span><span class="n">'+esc(b.name)+'</span><span class="v">'+f+'/'+n+' · '+dur(f*15)+'</span></button>';}).join('')||'<span class="empty">أضف مساحة لتبدأ التتبّع</span>';}
function renderTimerOpts(){var sb=$('#tSub'),sm=$('#tMode'),subs=allSubs();
sb.innerHTML=S.spaces.map(function(sp){return sp.items.length?'<optgroup label="'+esc(sp.name)+'">'+sp.items.map(function(b){return '<option value="'+b.id+'">'+esc(b.name)+'</option>';}).join('')+'</optgroup>':'';}).join('');
if(!findSub(ui.timer.sub))ui.timer.sub=subs.length?subs[0].sub.id:null;
if(ui.timer.sub)sb.value=ui.timer.sub;sb.disabled=!subs.length;
var f=findSub(ui.timer.sub),list=f?subModes(f.sp,f.sub):[];
sm.innerHTML=list.map(function(m){return '<option value="'+m.id+'">'+esc(m.name)+' · '+m.xp+'XP</option>';}).join('');
if(!list.some(function(m){return m.id===ui.timer.mode;}))ui.timer.mode=list.length?list[0].id:null;
if(ui.timer.mode)sm.value=ui.timer.mode;sm.disabled=!list.length;
var sc=$('#tCh'),sl=$('#tLs');
var tv=f?vocabOf(f.sp):VOCAB.academic;
if(sc){var chs=f?f.sub.chapters:[];
sc.title=tv.chDef;
sc.innerHTML='<option value="">— بدون '+tv.ch+' —</option>'+chs.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join('');
if(!chs.some(function(c){return c.id===ui.timer.ch;}))ui.timer.ch=null;
sc.value=ui.timer.ch||'';sc.disabled=!chs.length;}
if(sl){var c0=(f&&ui.timer.ch)?findCh(f.sub,ui.timer.ch):null,les=c0?c0.lessons:[];
sl.title=tv.leDef;
sl.innerHTML='<option value="">— كل '+tv.chDef+' —</option>'+les.map(function(l){return '<option value="'+l.id+'">'+esc(l.name)+'</option>';}).join('');
if(!les.some(function(l){return l.id===ui.timer.ls;}))ui.timer.ls=null;
sl.value=ui.timer.ls||'';sl.disabled=!les.length;}}
function renderTimer(){var t=ui.timer,f=findSub(t.sub);
var shown=t.kind==='stop'?t.elapsed:t.rem;
$('#tTime').textContent=p2(Math.floor(shown/60))+':'+p2(shown%60);
$('#tTime').classList.toggle('run',t.run);
$('#tProg').style.width=(t.kind==='stop'?clamp((t.elapsed%900)/900*100,0,100):(t.total?clamp((1-t.rem/t.total)*100,0,100):0))+'%';
$('#tStart').disabled=t.run||!f;
$('#tStart').textContent=(t.kind==='stop'?(t.elapsed>0&&!t.run?'متابعة':'ابدأ'):(t.rem<t.total&&!t.run?'متابعة':'ابدأ'));
$('#tPause').disabled=!t.run;$('#tReset').disabled=!t.run&&(t.kind==='stop'?t.elapsed===0:t.rem===t.total);
var mi=$('#tMin');if(document.activeElement!==mi)mi.value=t.mins;mi.disabled=t.run||t.kind==='stop';
$$('.step button').forEach(function(b){b.disabled=t.run||t.kind==='stop';});
var n=f?Math.max(1,Math.round(t.mins/15)):0,list=f?subModes(f.sp,f.sub):[],m=null;
list.forEach(function(x){if(x.id===t.mode)m=x;});if(!m)m=list[0];
var hint=(f&&m)?(t.kind==='stop'?(t.run?'ساعة إيقاف جارية — عند الإنهاء <b>'+sw(Math.floor(t.elapsed/900))+'</b>.':'أنهِ الجلسة لتحويل كل 15 دقيقة إلى مربع بنمط <b>'+esc(m.name)+'</b>.'):(t.run?'جلسة <b>'+esc(m.name)+'</b> جارية — عند الإكمال <b>'+sw(n)+'</b>.':'<b>'+sw(n)+'</b> · '+dur(n*15)+' بنمط <b>'+esc(m.name)+'</b>.')):'أضف مادة لتفعيل المؤقّت.';
if(t.kind==='pomo')hint='<span class="tph">'+(t.phase==='focus'?'🎯 تركيز':'☕ استراحة')+' · '+t.cycle+'/'+t.cycles+'</span> '+hint;
$('#tHint').innerHTML=hint;
$$('#tKind button').forEach(function(b){b.classList.toggle('on',b.dataset.tk===t.kind);});
var end=$('#tEnd');if(end)end.hidden=t.kind!=='stop';
var cy=$('#tCyc');if(cy){cy.parentNode.hidden=t.kind!=='pomo';if(document.activeElement!==cy)cy.value=t.cycles;}
var bell=$('#tBell');if(bell)bell.classList.toggle('on',!!S.meta.notif);}
function renderMissions(){var ms=misState();
$$('#mTabs .mt').forEach(function(b){b.classList.toggle('on',b.dataset.mt===ui.mt);});
$('#mGrid').innerHTML=ms[ui.mt].map(function(m){
return '<div class="mi'+(m.done?' done':'')+(m.claimed?' claimed':'')+'" style="--m:'+m.c+'" title="'+esc(m.d)+' — '+rwText(m.rw)+'"><span class="ic">'+ic(m.i,9)+'</span><span><b>'+m.n+'</b><span class="mb2"><span style="width:'+Math.round(m.prog*100)+'%"></span></span></span>'+(m.claimed?'<span style="color:var(--emerald);display:grid;place-items:center">'+ic('check',12)+'</span>':m.done?'<button class="btn cy xs" data-claim="'+m.key+'">استلم</button>':'<span style="font-size:7.5px;color:#C6DCF0;font-weight:700">'+Math.min(m.value,m.t)+'/'+m.t+'</span>')+'</div>';}).join('');}
function renderGam(){var r=computeR(),pct=Math.min(100,Math.round(dayMin(dk(new Date()))/120*100));
$('#gam').innerHTML='<button class="gf lvl" data-goto="level" title="'+num(r.li.left)+' XP للمستوى التالي"><b>'+r.level+'</b><i>'+r.title+'</i></button>'+
'<span class="gf st" title="سلسلة الالتزام">'+flameSVG('#FFFFFF',12)+'<b>'+curStreak()+'</b><i>يوم</i></span>'+
'<span class="gf fz" title="شعلات التجميد">'+ic('snow',11)+'<b>'+(S.meta.freezes||0)+'</b></span>'+
'<button class="gf gm" data-goto="currency">'+ic('gem',11)+'<b>'+num(S.rewards.cur.gem||0)+'</b></button>'+
'<button class="gf sh" data-goto="shields" title="'+SHIELDS[r.shield].name+'">'+shieldSVG(r.shield,16,false,false)+'</button>'+
'<span class="rw">'+ic('clock',10)+' '+dur(dayMin(dk(new Date())))+'/2س · '+pct+'%</span>'+
'<button class="btn gd xs" data-goto="overview">'+ic('crown',10)+' المكافآت</button>';}
function renderCountdown(){var now=Date.now();
var evs=S.events.map(function(e){return{e:e,t:new Date(e.date).getTime()};}).filter(function(x){return !isNaN(x.t);});
var up=evs.filter(function(x){return x.t>now;}).sort(function(a,b){return a.t-b.t;});
var tgt=up[0]||evs.sort(function(a,b){return b.t-a.t;})[0];
if(tgt){ui.cdId=tgt.e.id;$('#cdName').textContent=tgt.e.name;$('#cdBoxes').hidden=false;$('#cdFoot').hidden=false;$('#cdEmpty').hidden=true;
$('#cdDate').textContent=NF.dt.format(new Date(tgt.t));ui.cdStart=tgt.e.at||(tgt.t-7*86400000);
var lk=$('#cdLink'),fs=tgt.e.subId?findSub(tgt.e.subId):null;
if(lk){if(fs){var mi=masteryInfo(fs.sub);lk.hidden=false;lk.innerHTML='<span style="width:6px;height:6px;border-radius:3px;background:'+fs.sub.color+';display:inline-block"></span> '+esc(cut(fs.sub.name,12))+' · إتقان '+mi.pct+'% · '+mi.mastered+'/'+mi.total;lk.title='المادة المرتبطة بالموعد';}
else if(tgt.e.spId){var spn=null;S.spaces.forEach(function(x){if(x.id===tgt.e.spId)spn=x;});lk.hidden=!spn;if(spn)lk.textContent='🔗 '+cut(spn.name,16);}
else lk.hidden=true;}}
else{ui.cdId=null;$('#cdName').textContent='لا مواعيد';$('#cdBoxes').hidden=true;$('#cdFoot').hidden=true;$('#cdEmpty').hidden=false;$('#cdCard').classList.remove('urgent');var lk0=$('#cdLink');if(lk0)lk0.hidden=true;}}
function tickCountdown(now){if(!ui.cdId)return;var e=null;S.events.forEach(function(x){if(x.id===ui.cdId)e=x;});if(!e)return;
var t=new Date(e.date).getTime();if(isNaN(t))return;var d=Math.max(0,Math.floor((t-now)/1000));
function set(id,v){var el=$(id);if(el&&el.textContent!==v)el.textContent=v;}
set('#cdD',String(Math.floor(d/86400)));set('#cdH',p2(Math.floor(d%86400/3600)));set('#cdM',p2(Math.floor(d%3600/60)));set('#cdS',p2(d%60));
$('#cdCard').classList.toggle('urgent',d>0&&d<7*86400);
var span=Math.max(1,t-ui.cdStart);$('#cdProg').style.width=clamp((now-ui.cdStart)/span*100,0,100).toFixed(1)+'%';}
var csz={b:'',l:'',d:''};
function renderCharts(force){var t=chartLabel();$('#wk1').textContent=t;$('#wk2').textContent=t;$('#wk3').textContent=t;
var rl=$('#rangeLbl');if(rl)rl.textContent=t;
$$('#rangeSeg button').forEach(function(b){b.classList.toggle('on',b.dataset.rg===ui.range);});
var b=$('#barChart'),l=$('#lineChart'),d=$('#donut');
var sb=b.clientWidth+'x'+b.clientHeight,sl=l.clientWidth+'x'+l.clientHeight,sd=d.clientWidth+'x'+d.clientHeight;
if(force||sb!==csz.b){csz.b=sb;drawTrack();}
if(force||sl!==csz.l){csz.l=sl;drawLine();}
if(force||sd!==csz.d){csz.d=sd;drawDonut();}}
function niceMax(m){return Math.max(60,Math.ceil(m/30)*30);}
function subDay(subId,k){var f=findSub(subId);if(!f)return null;var n=target(f.sub),a=slots(k,subId),counts={},tot=0,xp=0;
for(var i=0;i<a.length;i++){var v=a[i];if(!v)continue;tot++;counts[v.t]=(counts[v.t]||0)+1;xp+=modeOf(f.sp,v.t).xp;}
return{f:f,n:n,counts:counts,total:tot,xp:xp};}
function drawTrack(){var box=$('#barChart'),ins=$('#trIns'),leg=$('#trLegend'),w=box.clientWidth,h=box.clientHeight;
var days=chartDays(),keys=days.map(dk),DN=days.length;
if(ui.track&&!findSub(ui.track.id))ui.track=null;
$('#trBack').hidden=!ui.track;$('#trDim').textContent=ui.track?'أنماط العنصر × اليوم':(ui.range==='week'?'العناصر × الأيام':'العناصر × '+(ui.range==='month'?'30 يوم':'90 يوم'));
if(w<90||h<70){var o=box.querySelector('svg');if(o)o.remove();$('#barVoid').hidden=false;ins.innerHTML='';leg.innerHTML='';return;}
var axis=34,pr=w-axis,base=h-20,top=14,ph=base-top;
var svg='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><defs>';
if(ui.track){var f=findSub(ui.track.id),k=keys[ui.track.i],d=days[ui.track.i],info=subDay(ui.track.id,k);
var sel=subModes(f.sp,f.sub),ids={};sel.forEach(function(m){ids[m.id]=1;});
var extra=Object.keys(info.counts).filter(function(id){return !ids[id];}).map(function(id){return modeOf(f.sp,id);});
var bars=sel.map(function(m){return{m:m,c:info.counts[m.id]||0};}).concat(extra.map(function(m){return{m:m,c:info.counts[m.id]||0};}));
var mins=info.total*15,pct=info.n?Math.round(info.total/info.n*100):0;
var used=bars.filter(function(b){return b.c>0;}).slice().sort(function(a,b){return b.c-a.c;});
ins.innerHTML='<span class="ic2 hi">'+ic('clock',11)+'<b>'+dur(mins)+'</b> في '+NF.wd.format(d)+'</span><span class="ic2 '+(pct>=100?'up':'')+'">'+ic('target',11)+'الهدف '+dur(f.sub.minutes)+' · <b>'+pct+'%</b></span><span class="ic2">'+ic('grid',11)+'<b>'+info.total+'</b>/'+info.n+' مربع</span>'+(used[0]?'<span class="ic2"><span class="d" style="background:'+used[0].m.color+'"></span>الأكثر <b>'+esc(used[0].m.name)+'</b></span>':'')+'<span class="ic2">'+ic('bolt',11)+'<b>'+info.xp+'</b> XP</span>';
leg.innerHTML=bars.map(function(b,i){return '<button class="lg" data-mchip="'+i+'" style="--l:'+b.m.color+'"><span class="d"></span><span>'+esc(cut(b.m.name,11))+'</span><b>'+b.c+'</b></button>';}).join('');
var max=niceMax(Math.max(mins,f.sub.minutes,bars.reduce(function(a,b){return Math.max(a,b.c*15);},0)));
var steps=Math.round(max/15),every=steps>12?3:steps>8?2:1;
svg+=bars.map(function(b,i){return '<linearGradient id="mb'+i+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+tint(b.m.color,.45)+'"/><stop offset="1" stop-color="'+b.m.color+'"/></linearGradient>';}).join('')+'</defs>';
for(var i2=0;i2<=steps;i2++){var v=i2*15,y=base-(v/max)*ph,hr=v%60===0;
if(i2>0)svg+='<line x1="6" y1="'+y+'" x2="'+pr+'" y2="'+y+'" stroke="rgba(180,240,255,'+(hr?'.14':'.055')+'"'+(hr?'':' stroke-dasharray="2 5"')+'/>';
if(i2%every===0)svg+='<text x="'+(pr+6)+'" y="'+(y+2.4)+'" font-size="'+(hr?7:6.2)+'" fill="'+(hr?'#DFF7FE':'#9FD8E8')+'">'+(v===0?'0':dur(v))+'</text>';}
if(f.sub.minutes<=max){var ty=base-(f.sub.minutes/max)*ph;
svg+='<line x1="6" y1="'+ty+'" x2="'+pr+'" y2="'+ty+'" stroke="#FFB347" stroke-width="1.2" stroke-dasharray="7 4" opacity=".9"/>';}
var nb=bars.length,slot=(pr-10)/Math.max(1,nb),bw=clamp(slot-10,9,34);
bars.forEach(function(b,i){var cx=pr-5-(i+.5)*slot,x=cx-bw/2,bh=b.c>0?Math.max(3,(b.c*15/max)*ph):3,y=base-bh;
svg+='<path class="mbar" d="'+barPath(x,y,bw,bh,Math.min(5,bw/2))+'" fill="'+(b.c>0?'url(#mb'+i+')':'rgba(180,240,255,.14)')+'" data-mbar="'+i+'"/>';
svg+='<text x="'+cx+'" y="'+Math.max(top-3,y-4)+'" text-anchor="middle" font-size="7" font-weight="800" fill="'+(b.c>0?b.m.color:'#7FB6C6')+'">'+(b.c>0?dur(b.c*15):'0')+'</text>';
svg+='<text x="'+cx+'" y="'+(h-8)+'" text-anchor="middle" font-size="7" font-weight="700" fill="#EAFBFF">'+esc(cut(b.m.name,9))+'</text>';});
svg+='</svg>';
var old=box.querySelector('svg');if(old)old.remove();box.insertAdjacentHTML('afterbegin',svg);
$('#barVoid').hidden=mins>0;box._m='drill';box._bars=bars;box._day=d;return;}
var rows=allSubs().filter(function(x){return !ui.hidden[x.sub.id];}).map(function(x){
var vals=keys.map(function(k){return filled(k,x.sub)*15;});return{sp:x.sp,sub:x.sub,vals:vals,tot:vals.reduce(function(a,b){return a+b;},0)};});
var total=rows.reduce(function(a,r){return a+r.tot;},0);
var dayTot=keys.map(function(k,i){return rows.reduce(function(a,r){return a+r.vals[i];},0);});
var best=Math.max.apply(null,[0].concat(dayTot)),bi=dayTot.indexOf(best),active=dayTot.filter(function(v){return v>0;}).length;
var topSub=rows.slice().sort(function(a,b){return b.tot-a.tot;})[0];
ins.innerHTML='<span class="ic2 hi">'+ic('clock',11)+'<b>'+hrs(total)+'</b> '+(ui.range==='week'?'هذا الأسبوع':chartLabel())+'</span><span class="ic2">'+ic('cal',11)+'<b>'+active+'</b>/'+DN+' أيام نشطة</span><span class="ic2">'+ic('flame',11)+'أفضل يوم <b>'+(best?NF.wd.format(days[bi]):'—')+'</b></span>'+(topSub&&topSub.tot?'<span class="ic2"><span class="d" style="background:'+topSub.sub.color+'"></span>الأعلى <b>'+esc(cut(topSub.sub.name,11))+'</b></span>':'')+'<span class="ic2">'+ic('layers',11)+'<b>'+rows.length+'</b> مادة</span>';
leg.innerHTML=allSubs().map(function(x){var off=!!ui.hidden[x.sub.id],m=0;keys.forEach(function(k){m+=filled(k,x.sub)*15;});
return '<span class="lg'+(off?' off':'')+'" style="--l:'+x.sub.color+'"><button class="eye" data-hide="'+x.sub.id+'">'+ic(off?'eyeoff':'eye',10)+'</button><button data-lsub="'+x.sub.id+'" style="display:inline-flex;align-items:center;gap:5px"><span class="d"></span><span>'+esc(cut(x.sub.name,11))+'</span><b>'+hrs(m)+'</b></button></span>';}).join('')||'<span class="ic2">لا مواد</span>';
var mx=0;rows.forEach(function(r){r.vals.forEach(function(v){mx=Math.max(mx,v);});});
var max2=niceMax(mx),steps2=Math.round(max2/15),every2=steps2>12?3:steps2>8?2:1;
svg+=rows.map(function(r,i){return '<linearGradient id="tl'+i+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+tint(r.sub.color,.62)+'"/><stop offset="1" stop-color="'+r.sub.color+'"/></linearGradient>';}).join('')+'</defs>';
for(var j=0;j<=steps2;j++){var v2=j*15,y2=base-(v2/max2)*ph,hr2=v2%60===0;
if(j>0)svg+='<line x1="6" y1="'+y2+'" x2="'+pr+'" y2="'+y2+'" stroke="rgba(180,240,255,'+(hr2?'.13':'.05')+'"'+(hr2?'':' stroke-dasharray="2 5"')+'/>';
if(j%every2===0)svg+='<text x="'+(pr+6)+'" y="'+(y2+2.4)+'" font-size="'+(hr2?7:6.2)+'" fill="'+(hr2?'#DFF7FE':'#9FD8E8')+'">'+(v2===0?'0':dur(v2))+'</text>';}
var gw=(pr-8)/DN,n=rows.length,gap=n>18?.5:.9,lw=(gw-6-(n-1)*gap)/Math.max(1,n);
if(lw<.7){lw=.7;gap=Math.max(.25,(gw-6-n*lw)/Math.max(1,n-1));}
lw=clamp(lw,.7,3.2);var groupW=n*lw+(n-1)*gap,hitW=Math.max(lw+gap,4);
days.forEach(function(d,di){var td=(ui.range==='week'?ui.week===0:true)&&di===DN-1,cx=pr-di*gw-gw/2;
if(td)svg+='<rect x="'+(cx-gw/2+2)+'" y="'+(top-8)+'" width="'+(gw-4)+'" height="'+(base-top+10)+'" rx="7" fill="rgba(0,184,230,.1)"/>';
rows.forEach(function(r,j2){var v=r.vals[di],x=cx+groupW/2-(j2+1)*lw-j2*gap,bh=v>0?Math.max(2.5,(v/max2)*ph):2.5,y=base-bh;
svg+='<rect class="hit" x="'+(x+lw/2-hitW/2)+'" y="'+(top-8)+'" width="'+hitW+'" height="'+(base-top+8)+'" data-trk="'+r.sub.id+'|'+di+'"/>';
svg+='<path class="trk" d="'+barPath(x,y,lw,bh,lw/2)+'" fill="'+(v>0?'url(#tl'+j2+')':'rgba(180,240,255,.14)')+'"/>';});
if(DN<=7&&dayTot[di]>0)svg+='<text x="'+cx+'" y="'+(top-3)+'" text-anchor="middle" font-size="6.4" font-weight="700" fill="#9FD8E8">'+dur(dayTot[di])+'</text>';
if(DN<=7)svg+='<text x="'+cx+'" y="'+(h-8)+'" text-anchor="middle" font-size="8" font-weight="700" fill="'+(td?'#FFB347':'#EAFBFF')+'">'+NF.wd.format(d)+'</text>';
if(DN<=7||di%Math.ceil(DN/10)===0||di===DN-1)svg+='<text x="'+cx+'" y="'+(h-1)+'" text-anchor="middle" font-size="6.4" fill="#8FC9DA">'+NF.dm.format(d)+'</text>';});
svg+='</svg>';
var old2=box.querySelector('svg');if(old2)old2.remove();box.insertAdjacentHTML('afterbegin',svg);
$('#barVoid').hidden=total>0;box._m='over';box._keys=keys;box._days=days;}
function series(){var keys=chartKeys(),prev=chartPrevKeys();
function trend(v,pv){var tot=v.reduce(function(a,b){return a+b;},0),pt=pv.reduce(function(a,b){return a+b;},0);
var d=pt?Math.round((tot-pt)/pt*100):(tot?100:0);
var st=tot===0&&pt===0?'idle':tot===0?'stop':pt===0?'new':d>=12?'up':d<=-12?'down':'flat';
var lbl={idle:'بلا نشاط',stop:'متوقفة',new:'انطلاقة',up:'تقدّم',down:'تراجع',flat:'مستقر'}[st];
var col={idle:'#64748B',stop:'#DC2626',new:'#2563EB',up:'#059669',down:'#DC2626',flat:'#475569'}[st];
return{tot:tot,prev:pt,delta:d,state:st,label:lbl,color:col};}
if(ui.pathMode==='spaces')return S.spaces.map(function(sp){
var v=keys.map(function(k){var f=0;sp.items.forEach(function(b){f+=filled(k,b);});return f;});
var pv=prev.map(function(k){var f=0;sp.items.forEach(function(b){f+=filled(k,b);});return f;});
return{id:sp.id,name:sp.name,color:sp.color,v:v,t:trend(v,pv)};});
return allSubs().map(function(x){var v=keys.map(function(k){return filled(k,x.sub);});
var pv=prev.map(function(k){return filled(k,x.sub);});
return{id:x.sub.id,name:x.sub.name,color:x.sub.color,v:v,t:trend(v,pv)};});}
function drawLine(){var box=$('#lineChart'),leg=$('#lnLegend'),w=box.clientWidth,h=box.clientHeight;
var days=chartDays(),se=series(),DN=days.length;
$$('#pathSeg button').forEach(function(b){b.classList.toggle('on',b.dataset.pm===ui.pathMode);});
var cnt={up:0,down:0,flat:0,new:0,stop:0,idle:0};se.forEach(function(s){cnt[s.t.state]++;});
var allTot=se.reduce(function(a,s){return a+s.t.tot;},0);
var summary='<span class="ic2 up">'+ic('trend',11)+'<b>'+cnt.up+'</b> تقدّم</span><span class="ic2 dn">'+ic('trenddown',11)+'<b>'+cnt.down+'</b> تراجع</span><span class="ic2 hi">'+ic('pulse',11)+'<b>'+cnt.flat+'</b> مستقر</span>';
var chips=se.slice().sort(function(a,b){return b.t.delta-a.t.delta;}).map(function(s){
var ar=s.t.state==='up'?'▲':s.t.state==='down'?'▼':s.t.state==='new'?'✦':'•';
return '<button class="lg'+(ui.hoverLine===s.id?' on':'')+'" data-lsp="'+s.id+'" style="--l:'+s.color+'"><span class="d"></span><span>'+esc(cut(s.name,12))+'</span><span class="tr" style="color:'+s.t.color+'">'+ar+Math.abs(s.t.delta)+'%</span></button>';}).join('');
leg.innerHTML=summary+chips;
if(w<90||h<50){var o=box.querySelector('svg');if(o)o.remove();$('#lineVoid').hidden=false;return;}
var mx=0;se.forEach(function(s){s.v.forEach(function(v){mx=Math.max(mx,v);});});
var max=Math.max(4,mx),top=13,base=h-11,ph=base-top;
function X(i){return w-10-i*(w-20)/Math.max(1,DN-1);}function Y(v){return top+(1-clamp(v,0,max)/max)*ph;}
var s='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><defs>';
se.forEach(function(x,i){s+='<linearGradient id="la'+i+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+x.color+'" stop-opacity=".38"/><stop offset="1" stop-color="'+x.color+'" stop-opacity="0"/></linearGradient>';});
s+='</defs>';
days.forEach(function(d,i){if(DN>14&&i%Math.ceil(DN/7)!==0&&i!==DN-1)return;s+='<line x1="'+X(i)+'" y1="'+(top-4)+'" x2="'+X(i)+'" y2="'+base+'" stroke="rgba(214,170,255,.13)"/>';});
se.forEach(function(x,i){var pts=x.v.map(function(v,j){return{x:X(j),y:Y(v)};}),p=smooth(pts);if(!p)return;
var dim=ui.hoverLine&&ui.hoverLine!==x.id;
s+='<path class="ar'+(dim?' dim':'')+'" d="'+p+'L'+X(DN-1)+','+base+'L'+X(0)+','+base+'Z" fill="url(#la'+i+')"/>';
s+='<path class="ln'+(dim?' dim':'')+'" d="'+p+'" fill="none" stroke="'+x.color+'" stroke-width="'+(ui.hoverLine===x.id?2.4:1.4)+'" stroke-linecap="round"'+(x.t.state==='down'?' stroke-dasharray="6 3"':'')+'/>';});
se.forEach(function(x){if(ui.hoverLine&&ui.hoverLine!==x.id)return;if(x.t.tot>0){var py=Y(x.v[DN-1]);
s+='<circle cx="'+X(DN-1)+'" cy="'+py+'" r="3" fill="'+x.t.color+'" stroke="#180529" stroke-width="1.2"/>';}});
se.forEach(function(x){x.v.forEach(function(v,i){s+='<circle data-lp="'+x.id+'|'+i+'" cx="'+X(i)+'" cy="'+Y(v)+'" r="7" fill="transparent" style="cursor:pointer"/>';});});
days.forEach(function(d,i){var td=(ui.range==='week'?ui.week===0:true)&&i===DN-1;
if(DN>7&&i%Math.ceil(DN/10)!==0&&i!==DN-1)return;
s+='<text x="'+X(i)+'" y="'+(h-2)+'" text-anchor="middle" font-size="6.2" font-weight="'+(td?700:400)+'" fill="'+(td?'#FFB347':'#B79BE0')+'">'+(DN<=7?WDL[d.getDay()]:NF.dm.format(d))+'</text>';});
s+='</svg>';
var old=box.querySelector('svg');if(old)old.remove();box.insertAdjacentHTML('afterbegin',s);
$('#lineVoid').hidden=allTot>0;box._se=se;}
function drawDonut(){var box=$('#donut'),size=Math.min(box.clientWidth,box.clientHeight);
var keys=chartKeys();
var all=allSubs().map(function(x){var m=0;keys.forEach(function(k){m+=filled(k,x.sub)*15;});return{id:x.sub.id,name:x.sub.name,color:x.sub.color,m:m};});
var raw=all.filter(function(x){return x.m>0;}).sort(function(a,b){return b.m-a.m;});
var data=raw.slice(0,7),rest=raw.slice(7);
if(rest.length)data.push({id:'__o',name:'أخرى ('+rest.length+')',color:'#E9E8F1',m:rest.reduce(function(a,x){return a+x.m;},0)});
var total=data.reduce(function(a,x){return a+x.m;},0);
var bal=0;if(total&&raw.length>1){var hhi=raw.reduce(function(a,x){return a+Math.pow(x.m/total,2);},0);bal=clamp(Math.round((1-hhi)/(1-1/raw.length)*100),0,100);}else if(raw.length===1)bal=0;else bal=100;
var bl=bal>=75?'متوازن':bal>=50?'مقبول':'مركّز',bc=bal>=75?'#3CE8A0':bal>=50?'#FFB347':'#FF5F7A';
var topShare=total&&raw.length?Math.round(raw[0].m/total*100):0,idle=all.length-raw.length;
var insH='<div class="dins"><span class="ic2" style="border-color:'+bc+'66;background:'+bc+'1F;color:'+bc+'">'+ic('scale',11)+'توازن <b style="color:'+bc+'">'+bal+'%</b> · '+bl+'</span>'+(raw.length?'<span class="ic2 hi">'+ic('crown',11)+'الأعلى <b>'+esc(cut(raw[0].name,11))+'</b> '+topShare+'%</span>':'')+'<span class="ic2">'+ic('book',11)+'<b>'+raw.length+'</b>/'+all.length+' نشطة</span>'+(idle?'<span class="ic2 dn">'+ic('eye',11)+'<b>'+idle+'</b> بلا وقت</span>':'')+'</div>';
if(size<28){box.innerHTML='';$('#dLeg').innerHTML=insH+'<div class="empty">لوحة صغيرة جداً</div>';return;}
var cx=size/2,cy=size/2,R=size/2-7;
var s='<svg viewBox="0 0 '+size+' '+size+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="rgba(255,190,220,.18)" stroke-width="10"/>';
if(total>0){var gap=data.length>1?.07:0,span=Math.PI*2-gap*data.length,a=-Math.PI/2;
data.forEach(function(x){var ang=Math.max(.02,x.m/total*span);
s+='<path class="arc" data-arc="'+x.id+'" d="'+arcPath(cx,cy,R,a,a+ang)+'" fill="none" stroke="'+x.color+'" stroke-width="10"/>';a+=ang+gap;});}
var big=size>=80;
s+='<text x="'+cx+'" y="'+cy+'" text-anchor="middle" font-size="'+(big?12:9.5)+'" font-weight="800" fill="#FFE6F1">'+hrs(total)+'</text><text x="'+cx+'" y="'+(cy+(big?11:9))+'" text-anchor="middle" font-size="'+(big?6.2:5.2)+'" fill="#D79FBB">'+(total?(ui.range==='week'?'هذا الأسبوع':chartLabel()):'لا وقت')+'</text></svg>';
box.innerHTML=s;box._data=data;
$('#dLeg').innerHTML=insH+(data.map(function(x){var p=total?Math.round(x.m/total*100):0;
return '<div class="dl" data-dl="'+x.id+'"><span style="width:8px;height:8px;border-radius:3px;background:'+x.color+';flex:none"></span><b>'+esc(x.name)+'</b><s>'+hrs(x.m)+'</s><u>'+p+'%</u></div>';}).join('')||'<div class="empty">لا قراءات في هذا الأسبوع</div>');}
function sqCols(n){return n<=4?n:n<=8?4:n<=12?6:8;}
function renderTable(){var g=$('#grid'),days=weekDays(),subs=allSubs(),off=ui.week;
g.style.gridTemplateColumns='132px 88px repeat(7,minmax(80px,1fr))';
g.style.gridTemplateRows='auto repeat('+subs.length+',minmax(42px,auto))';
var h='<div class="gh corner">المواد ↓ · الأيام ←</div><div class="gh stk"><b>السلسلة</b><i>أفضل · حالي</i></div>';
days.forEach(function(d,i){var k=dk(d),td=off===0&&i===6,m=dayMin(k),fz=S.meta.frozenDays.indexOf(k)>=0;
h+='<div class="gh day'+(td?' today':'')+(fz?' frozen':'')+'" data-day="'+k+'"'+(fz?' title="يوم محمي بشعلة تجميد ❄"':'')+'><b>'+NF.wd.format(d)+'</b><i>'+NF.dm.format(d)+(td?' · اليوم':'')+(fz?' · ❄':'')+'</i><u>'+(m?dur(m):'—')+'</u></div>';});
subs.forEach(function(x){var b=x.sub,n=target(b),f=filled(dk(new Date()),b),sk=subStreak(b.id);
h+='<div class="gname" data-jump="'+b.id+'" style="--c:'+b.color+'"><span class="mic">'+ic(b.icon,11)+'</span><b>'+esc(b.name)+'</b><i>'+f+'/'+n+'</i></div>';
h+='<div class="stkcell'+(sk.cur>0?'':' cold')+'" style="--c:'+b.color+'"><span class="flame">'+flameSVG(b.color,19)+'</span><span class="s"><b>'+sk.best+'</b><i>حالياً '+sk.cur+'</i></span></div>';
days.forEach(function(d,i){var k=dk(d),td=off===0&&i===6,a=slots(k,b.id),sq='',nn=Math.max(n,a.length);
for(var j=0;j<nn;j++){var v=a[j]||null,cls='sq',style='',ti=j>=n?'مربع إضافي فوق الهدف · انقر لاختيار نمط':'فارغ · انقر لاختيار نمط';
if(v){var m=modeOf(x.sp,v.t);cls+=' f';if(j>=n)cls+=' x';style=' style="--sqc:'+m.color+';--m:'+m.color+'"';
var c=findCh(b,v.ch),l=findLe(b,c,v.ls);ti=m.name+' · '+(l?l.name:c?c.name:'بلا إسناد')+' · 15د'+(j>=n?' · إضافي فوق الهدف':'');}
sq+='<button class="'+cls+'"'+style+' data-sq="'+k+'|'+b.id+'|'+j+'" title="'+esc(ti)+'"></button>';}
h+='<div class="gcell'+(td?' today':'')+'" data-cell="'+k+'|'+b.id+'"><div class="sqs" data-n="'+nn+'" style="--cols:'+sqCols(nn)+'">'+sq+'</div></div>';});});
g.innerHTML=h;sizeSquares();
var st=streakScan(),bs=st.cur,chip=$('#stkChip');chip.hidden=bs===0&&!(S.meta.freezes>0);chip.innerHTML=ic('flame',12)+' سلسلة '+dw(bs)+((S.meta.freezes||0)>0?' · '+ic('snow',11)+' '+S.meta.freezes:'');chip.title='شعلات التجميد المتبقية: '+(S.meta.freezes||0);chip.style.color='var(--amber)';
$('#wkNav').innerHTML='<button class="prev" data-wk="-1"'+(ui.week<=-52?' disabled':'')+'>'+ic('chev',13)+'</button><span class="lb"><b>'+NF.dm.format(days[0])+' – '+NF.dm.format(days[6])+'</b><i>'+(off===0?'الأسبوع الحالي':'قبل '+(-off)+' أسبوع')+'</i></span><button class="next" data-wk="1"'+(off>=0?' disabled':'')+'>'+ic('chev',13)+'</button>'+(off!==0?'<button class="btn gh xs" data-wk="0">الحالي</button>':'');}
function sizeSquares(){var g=$('#grid');if(!g)return;
$$('.gcell',g).forEach(function(cell){var box=cell.querySelector('.sqs');if(!box)return;
var n=+box.dataset.n||4,c=sqCols(n),avail=cell.clientWidth-10;
var s=clamp((avail-(c-1)*3)/c,9,18);
box.style.setProperty('--sq',s.toFixed(1)+'px');});}
function render(){[renderTop,renderSide,renderRings,renderTimerOpts,renderTimer,renderMissions,renderGam,function(){renderCharts(true);},renderTable,renderCountdown,function(){tickCountdown(Date.now());},renderMedia].forEach(function(fn){try{fn();}catch(e){console.error('render',e);}});}
function renderLight(){[renderTop,renderRings,renderMissions,renderGam,renderTimer].forEach(function(fn){try{fn();}catch(e){}});}
