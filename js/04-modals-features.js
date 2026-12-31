/* ==========================================================================
   LEARN OS — Modals, popovers, forms, modes, events, settings, profile, vault & shop
   ========================================================================== */
'use strict';
function closeModal(){var l=$('#modalLayer');l.classList.remove('on');l.innerHTML='';ui.modal=null;ui.preview=null;}
function modal(html,wide,cls){closePop();var l=$('#modalLayer');
l.innerHTML='<div class="scrim"></div><div class="modal'+(wide?' wide':'')+(cls?' '+cls:'')+'" role="dialog" aria-modal="true">'+html+'</div>';
l.classList.add('on');var m=l.querySelector('.modal');ui.modal=m;
l.querySelector('.scrim').addEventListener('click',closeModal);return m;}
function confirmBox(o){var m=modal('<div class="mh"><span class="chip" style="background:'+(o.danger?'rgba(255,95,122,.2)':'rgba(76,201,255,.2)')+';color:'+(o.danger?'var(--danger)':'var(--electric)')+'">'+ic(o.danger?'trash':'check',14)+'</span><h3>'+esc(o.title)+'</h3></div><div class="mbody">'+o.body+'</div><div class="mfoot"><button class="btn '+(o.danger?'dg':'cy')+'" data-ok>'+esc(o.ok||'تأكيد')+'</button><button class="btn gh" data-x>إلغاء</button></div>');
m.querySelector('[data-ok]').addEventListener('click',function(){closeModal();o.onOk();});
m.querySelector('[data-x]').addEventListener('click',closeModal);m.querySelector('[data-ok]').focus();}
function closePop(){if(ui.popClean){ui.popClean();ui.popClean=null;}$('#popLayer').innerHTML='';ui.pop=null;ui.pick=null;}
function popover(html,rect,w){closePop();var el=document.createElement('div');el.className='pop';el.style.width=(w||290)+'px';el.innerHTML=html;
$('#popLayer').appendChild(el);var r=el.getBoundingClientRect();
var x=clamp(rect.right-r.width,8,Math.max(8,innerWidth-r.width-8)),y=rect.bottom+8;
if(y+r.height>innerHeight-8)y=Math.max(8,rect.top-r.height-8);
el.style.left=x+'px';el.style.top=y+'px';requestAnimationFrame(function(){el.classList.add('in');});
function down(e){if(!el.contains(e.target))closePop();}
setTimeout(function(){document.addEventListener('mousedown',down);document.addEventListener('scroll',down,true);},0);
ui.popClean=function(){document.removeEventListener('mousedown',down);document.removeEventListener('scroll',down,true);};
ui.pop=el;return el;}
function pickerHTML(k,id,i){var f=findSub(id);if(!f)return '';var v=slotAt(k,id,i),d=pd(k),list=subModes(f.sp,f.sub);
var modes=list.map(function(m){return '<button class="pkt'+(v&&v.t===m.id?' on':'')+'" data-t="'+m.id+'" style="--m:'+m.color+'"><span style="width:7px;height:7px;border-radius:3px;background:'+m.color+';flex:none"></span><span>'+esc(m.name)+'</span></button>';}).join('');
var vb=vocabOf(f.sp);var chs='<option value="">— بدون إسناد —</option>'+f.sub.chapters.map(function(c){return '<option value="'+c.id+'"'+(v&&v.ch===c.id?' selected':'')+'>'+esc(c.name)+'</option>';}).join('');
var c=v?findCh(f.sub,v.ch):null;
var lss='<option value="">— كل '+vb.chDef+' —</option>'+(c?c.lessons.map(function(l){return '<option value="'+l.id+'"'+(v&&v.ls===l.id?' selected':'')+'>'+esc(l.name)+'</option>';}).join(''):'');
return '<div class="pkh"><span class="mic" style="--c:'+f.sub.color+'">'+ic(f.sub.icon,12)+'</span><span class="t"><b>'+esc(f.sub.name)+'</b><i>'+NF.dm.format(d)+' · '+list.length+' نمط</i></span><button class="ib" data-close style="width:20px;height:20px">'+ic('x',11)+'</button></div><div class="pkm">'+modes+'</div><div class="fld" style="margin-bottom:7px"><label>'+vb.chDef+'</label><select class="sel pk-sel" id="pkCh"'+(v?'':' disabled')+'>'+chs+'</select></div><div class="fld"><label>'+vb.leDef+'</label><select class="sel pk-sel" id="pkLs"'+(v&&v.ch?'':' disabled')+'>'+lss+'</select></div><div class="pkf"><button class="btn dg xs" data-clear'+(v?'':' disabled')+'>'+ic('trash',10)+' مسح</button><span class="h">'+(v?'مسجّل':'اختر نمطاً')+'</span></div>';}
function openPicker(el){var p=el.dataset.sq.split('|'),k=p[0],id=p[1],idx=+p[2];
if(ui.pick&&ui.pick.k===k&&ui.pick.id===id&&ui.pick.i===idx){closePop();return;}
var pop=popover(pickerHTML(k,id,idx),el.getBoundingClientRect(),290);if(!pop)return;
ui.pick={k:k,id:id,i:idx};
function refresh(){if(ui.pop)ui.pop.innerHTML=pickerHTML(k,id,idx);}
pop.addEventListener('click',function(e){
var tb=e.target.closest('[data-t]');
if(tb){var f=findSub(id),cur=slotAt(k,id,idx),was=!!cur;
var v={t:tb.dataset.t,ch:cur?cur.ch:null,ls:cur?cur.ls:null};
setSlot(k,id,idx,v);S.settings.lastPick[id]={t:v.t,ch:v.ch,ls:v.ls};
if(!was){var m=modeOf(f.sp,v.t);addXP('square',id,m.xp,'مربع '+m.name+' · '+f.sub.name);stampSq(k,id,idx,m.xp);}
save();render();checkUnlocks();refresh();chime('log');return;}
if(e.target.closest('[data-clear]')){clearSq(k,id,idx);save();render();refresh();return;}
if(e.target.closest('[data-close]'))closePop();});
pop.addEventListener('change',function(e){var cur=slotAt(k,id,idx);if(!cur)return;
if(e.target.id==='pkCh'){cur.ch=e.target.value||null;cur.ls=null;}
else if(e.target.id==='pkLs')cur.ls=e.target.value||null;
S.settings.lastPick[id]={t:cur.t,ch:cur.ch,ls:cur.ls};save();render();refresh();});}
function studyStats(sub,ch,le){var days=0,last=null,mins=0,byMode={};
Object.keys(S.days).sort().forEach(function(k){var a=S.days[k][sub.id]||[],hit=0;
a.forEach(function(v){if(!v)return;if(le?v.ls===le.id:v.ch===ch.id)hit++;});
if(hit){days++;last=k;mins+=hit*15;}});
var f=findSub(sub.id);
if(f)Object.keys(S.days).forEach(function(k){(S.days[k][sub.id]||[]).forEach(function(v){if(!v)return;
if(le?v.ls===le.id:v.ch===ch.id){var m=modeOf(f.sp,v.t);byMode[m.name]=(byMode[m.name]||0)+1;}});});
return{days:days,last:last,mins:mins,byMode:byMode};}
function detailHTML(){var d=ui.detail;if(!d)return '';var f=findSub(d.u);if(!f)return '';
var ch=findCh(f.sub,d.c),le=d.l?findLe(f.sub,ch,d.l):null,obj=le||ch;if(!obj)return '';
var st=studyStats(f.sub,ch,le);
var mrow=MAST.map(function(m,i){return '<button class="btn xs'+(obj.mastery===i?'':' gh')+'" data-m="'+i+'" style="'+(obj.mastery===i?'background:'+m.c+';color:#04091A;border-color:transparent':'')+'">'+m.l+'</button>';}).join('');
var chips=Object.keys(st.byMode).sort(function(a,b){return st.byMode[b]-st.byMode[a];}).map(function(n){var col='#7DD3FC';
f.sp.modes.forEach(function(x){if(x.name===n)col=x.color;});
return '<span class="mc" style="--m:'+col+'"><span class="d"></span>'+esc(n)+' '+st.byMode[n]+'</span>';}).join('')||'<span style="font-size:8.5px;color:var(--ink3)">لم يُسجَّل وقت بعد</span>';
return '<div class="pkh"><span class="mic" style="--c:'+f.sub.color+'">'+ic(f.sub.icon,12)+'</span><span class="t"><b>'+esc(obj.name)+'</b><i>'+(le?vocabOf(f.sp).le+' · '+esc(ch.name):vocabOf(f.sp).ch+' · '+esc(f.sub.name))+'</i></span><button class="ib" data-close style="width:20px;height:20px">'+ic('x',11)+'</button></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px"><div class="stat" style="padding:7px 4px"><b style="font-size:14px">'+st.days+'</b><i>يوم دراسة</i></div><div class="stat" style="padding:7px 4px"><b style="font-size:14px">'+hrs(st.mins)+'</b><i>مجموع الوقت</i></div><div class="stat" style="padding:7px 4px"><b style="font-size:10px;color:var(--amber)">'+(st.last?NF.md.format(pd(st.last)):'—')+'</b><i>آخر دراسة</i></div></div><div style="font-size:8.5px;font-weight:800;color:var(--ink3);margin-bottom:4px">توزيع الأنماط</div><div class="modes" style="padding-bottom:8px">'+chips+'</div><div style="font-size:9px;font-weight:800;color:var(--ink2);margin-bottom:5px">مستوى الإتقان</div><div style="display:flex;gap:3px;margin-bottom:9px;flex-wrap:wrap">'+mrow+'</div><button class="btn gh sm w" data-notes>'+ic('edit',11)+' ملاحظات'+(obj.notes?' ●':'')+'</button>'+resBoxHTML(obj);}
function bindDetail(p){p.addEventListener('click',function(e){
var mb=e.target.closest('[data-m]');
if(mb){var d=ui.detail,f=findSub(d.u),ch=findCh(f.sub,d.c),obj=d.l?findLe(f.sub,ch,d.l):ch;
var i=+mb.dataset.m,was=obj.mastery;obj.mastery=(was===i)?null:i;
if(obj.mastery===4&&was!==4){addXP(d.l?'lesson':'chapter',obj.id,d.l?15:50,'إتقان: '+obj.name);chime('claim');}
save();render();checkUnlocks();if(ui.pop)ui.pop.innerHTML=detailHTML();return;}
if(e.target.closest('[data-notes]')){var d2=ui.detail,f2=findSub(d2.u),ch2=findCh(f2.sub,d2.c),obj2=d2.l?findLe(f2.sub,ch2,d2.l):ch2;openNotes(f2.sub,obj2);return;}
if(e.target.closest('[data-radd]')){var d3=ui.detail,f3=findSub(d3.u),ch3=findCh(f3.sub,d3.c),obj3=d3.l?findLe(f3.sub,ch3,d3.l):ch3;
var tEl=p.querySelector('#rsT'),uEl=p.querySelector('#rsU'),tt=(tEl.value||'').trim(),uu=(uEl.value||'').trim();
if(!tt||!uu){toast('أدخل عنواناً ورابطاً','warn');return;}
if(!/^https?:\/\//i.test(uu)){if(/^[\w.-]+\.[a-z]{2,}/i.test(uu))uu='https://'+uu;else{toast('الرابط غير صالح — يبدأ بـ http(s)','warn');return;}}
obj3.resources=fixResources(obj3.resources);obj3.resources.push({title:tt,url:uu});
save();render();p.innerHTML=detailHTML();toast('أُضيف المصدر','ok');return;}
var rd=e.target.closest('[data-rdel]');
if(rd){var d4=ui.detail,f4=findSub(d4.u),ch4=findCh(f4.sub,d4.c),obj4=d4.l?findLe(f4.sub,ch4,d4.l):ch4;
obj4.resources.splice(+rd.dataset.rdel,1);save();render();p.innerHTML=detailHTML();return;}
if(e.target.closest('[data-close]'))closePop();});}
function openDetail(u,c,l,rect){ui.detail={u:u,c:c,l:l};var p=popover(detailHTML(),rect,292);if(p)bindDetail(p);}
function openNotes(sub,obj){var rect=ui.pop?ui.pop.getBoundingClientRect():{right:innerWidth/2,bottom:innerHeight/2,top:innerHeight/2};
var m=modal('<div class="mh"><span class="chip" style="color:'+sub.color+'">'+ic('edit',14)+'</span><h3>ملاحظات · '+esc(obj.name)+'</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><textarea class="ta" id="nt" placeholder="دوّن ملاحظاتك… يدعم Markdown: # عنوان، **عريض**، *مائل*، - قائمة، - [ ] مهمة، `كود`، [رابط](https://…)">'+esc(obj.notes||'')+'</textarea><div class="mdpv" id="ntPv" hidden></div></div><div class="mfoot"><button class="btn cy" data-save>حفظ</button><button class="btn gh" data-pv>'+ic('eye',11)+' معاينة Markdown</button><button class="btn gh" data-x>إلغاء</button></div>');
var ta=m.querySelector('#nt'),pv=m.querySelector('#ntPv'),pvBtn=m.querySelector('[data-pv]'),showing=false;ta.focus();
function back(){var p=popover(detailHTML(),rect,292);if(p)bindDetail(p);}
m.addEventListener('click',function(e){
if(e.target.closest('[data-pv]')){showing=!showing;
if(showing){pv.innerHTML=mdSafe(ta.value)||'<span style="color:var(--ink3)">لا محتوى للمعاينة</span>';pv.hidden=false;ta.hidden=true;pvBtn.innerHTML=ic('edit',11)+' تحرير';}
else{pv.hidden=true;ta.hidden=false;pvBtn.innerHTML=ic('eye',11)+' معاينة Markdown';ta.focus();}return;}
if(e.target.closest('[data-save]')){obj.notes=ta.value;save();closeModal();render();back();toast('حُفظت الملاحظات','ok');return;}
if(e.target.closest('[data-x]')){closeModal();back();}});}
function iconGrid(key,cur,color){return '<div class="icog" id="'+key+'" style="--c:'+color+'">'+IK.map(function(k){return '<button class="icot'+(k===cur?' on':'')+'" data-i="'+k+'">'+ic(k,15)+'</button>';}).join('')+'</div>';}
function swatches(key,cur){return '<div class="sw" id="'+key+'">'+PAL.map(function(p){return '<button data-p="'+p+'" class="'+(p.toUpperCase()===String(cur).toUpperCase()?'on':'')+'" style="background:'+p+'"></button>';}).join('')+'</div>';}
function remap(){S.spaces.forEach(function(sp){var ids={};sp.modes.forEach(function(m){ids[m.id]=1;});
sp.items.forEach(function(b){Object.keys(S.days).forEach(function(k){var a=S.days[k][b.id];if(!Array.isArray(a))return;
a.forEach(function(v){if(v&&!ids[v.t])v.t=sp.modes[0].id;});});});});}
function spaceForm(id){var sp=null;S.spaces.forEach(function(s){if(s.id===id)sp=s;});
var t={name:sp?sp.name:'',type:sp?sp.type:'academic',color:sp?sp.color:PAL[S.spaces.length%PAL.length],icon:sp?sp.icon:'space',status:sp?sp.status:'active',daily:sp?sp.goals.daily:60,weekly:sp?sp.goals.weekly:420};
var cat=sp?sp.modes.map(function(m){return Object.assign({},m);}):preset(t.type);
var sel={};cat.forEach(function(m){sel[m.id]=1;});
var m=modal('<div class="mh"><span class="chip" style="color:'+t.color+'">'+ic(sp?'gear':'plus',14)+'</span><h3>'+(sp?'إعدادات المساحة':'مساحة تعلّم جديدة')+'</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div class="fld"><label>اسم المساحة</label><input class="inp" id="fN" maxlength="48" value="'+esc(t.name)+'" placeholder="مثال: مشروع التخرّج"></div><div class="g2"><div class="fld"><label>النوع</label><select class="sel" id="fT">'+TYPES.map(function(x){return '<option value="'+x.id+'"'+(x.id===t.type?' selected':'')+'>'+x.n+'</option>';}).join('')+'</select></div><div class="fld"><label>الحالة</label><select class="sel" id="fS"><option value="active"'+(t.status==='active'?' selected':'')+'>نشطة</option><option value="paused"'+(t.status==='paused'?' selected':'')+'>متوقفة</option><option value="done"'+(t.status==='done'?' selected':'')+'>مكتملة</option></select></div></div><div class="g2"><div class="fld"><label>هدف يومي (دقيقة)</label><input class="inp" id="fD" type="number" min="15" max="960" step="15" value="'+t.daily+'"></div><div class="fld"><label>هدف أسبوعي (دقيقة)</label><input class="inp" id="fW" type="number" min="30" max="6720" step="30" value="'+t.weekly+'"></div></div><div class="fld"><label>الأيقونة</label>'+iconGrid('fI',t.icon,t.color)+'</div><div class="fld"><label>اللون</label>'+swatches('fC',t.color)+'<div class="cpack"><input type="color" id="fCP" value="'+t.color+'"><input class="inp" id="fCH" dir="ltr" value="'+t.color+'" maxlength="7"></div></div><div class="fld"><label>أنماط الدراسة</label><div class="mpg" id="fM"></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn gh xs" data-all>تحديد الكل</button><button class="btn gh xs" data-pre>أنماط النوع</button>'+(sp?'<button class="btn gh xs" data-man>'+ic('layers',10)+' إدارة متقدمة</button>':'')+'</div></div></div><div class="mfoot"><button class="btn cy" data-save>'+(sp?'حفظ التعديلات':'إنشاء المساحة')+'</button><button class="btn gh" data-x>إلغاء</button></div>');
function paintM(){m.querySelector('#fM').innerHTML=cat.map(function(md){return '<button class="mp'+(sel[md.id]?' on':'')+'" data-mid="'+md.id+'" style="--m:'+md.color+'"><span class="d"></span>'+esc(md.name)+'<span class="xp">'+md.xp+'XP</span></button>';}).join('');}
function paintI(){m.querySelector('#fI').outerHTML=iconGrid('fI',t.icon,t.color);}
paintM();
m.addEventListener('input',function(e){if(e.target.id==='fCP'){t.color=e.target.value.toUpperCase();m.querySelector('#fCH').value=t.color;paintI();m.querySelector('#fC').outerHTML=swatches('fC',t.color);}else if(e.target.id==='fCH'){var h=hexok(e.target.value);if(h){t.color=h;var cp=m.querySelector('#fCP');if(cp)cp.value=h;paintI();m.querySelector('#fC').outerHTML=swatches('fC',t.color);}}});
m.addEventListener('click',function(e){
var ib=e.target.closest('[data-i]');if(ib){t.icon=ib.dataset.i;paintI();return;}
var sb=e.target.closest('[data-p]');if(sb){t.color=sb.dataset.p;m.querySelector('#fCH').value=t.color;var cp2=m.querySelector('#fCP');if(cp2)cp2.value=t.color;paintI();m.querySelector('#fC').outerHTML=swatches('fC',t.color);return;}
var mb=e.target.closest('[data-mid]');if(mb){var mid=mb.dataset.mid;
if(sel[mid]){if(Object.keys(sel).filter(function(k){return sel[k];}).length<=1){toast('يجب اختيار نمط واحد على الأقل','warn');return;}delete sel[mid];}else sel[mid]=1;paintM();chime('tap');return;}
if(e.target.closest('[data-all]')){cat.forEach(function(x){sel[x.id]=1;});paintM();return;}
if(e.target.closest('[data-pre]')){cat=preset(m.querySelector('#fT').value);sel={};cat.forEach(function(x){sel[x.id]=1;});paintM();return;}
if(e.target.closest('[data-man]')){closeModal();modesModal(sp.id);return;}
if(e.target.closest('[data-x]')){closeModal();return;}
if(e.target.closest('[data-save]')){
var name=m.querySelector('#fN').value.trim();if(!name){toast('اكتب اسم المساحة','warn');return;}
var type=m.querySelector('#fT').value,status=m.querySelector('#fS').value;
var daily=clamp(Math.round(+m.querySelector('#fD').value||60),15,960),weekly=clamp(Math.round(+m.querySelector('#fW').value||420),30,6720);
var modes=cat.filter(function(x){return sel[x.id];});if(!modes.length){toast('اختر نمطاً واحداً على الأقل','warn');return;}
if(sp){sp.name=name;sp.type=type;sp.color=t.color;sp.icon=t.icon;sp.status=status;sp.goals={daily:daily,weekly:weekly};sp.modes=modes;
fixModes(sp);fixSubModes(sp);remap();toast('حُدّثت المساحة','ok');}
else{var ns={id:uid('sp'),name:name,type:type,color:t.color,icon:t.icon,status:status,goals:{daily:daily,weekly:weekly},modes:modes,items:[]};
S.spaces.push(ns);ui.openS[ns.id]=true;addXP('space',ns.id,20,'مساحة جديدة: '+name);toast('أُنشئت «'+name+'» — أضف '+vocabOf(type).items+'ها','ok');}
save();closeModal();render();checkUnlocks();}});
m.querySelector('#fN').focus();}
function subForm(spId,subId){var sp=null;S.spaces.forEach(function(s){if(s.id===spId)sp=s;});
if(!sp){toast('المساحة غير موجودة','warn');return;}
var b=null;sp.items.forEach(function(x){if(x.id===subId)b=x;});
var v=vocabOf(sp);var t={name:b?b.name:'',icon:b?b.icon:'book',color:b?b.color:sp.color,mins:b?b.minutes:60};
var sel={};(b?subModes(sp,b).map(function(m){return m.id;}):sp.modes.slice(0,3).map(function(m){return m.id;})).forEach(function(id){sel[id]=1;});
var m=modal('<div class="mh"><span class="chip" style="color:'+t.color+'">'+ic(b?'gear':'plus',14)+'</span><h3>'+(b?'إعدادات '+v.itemDef:v.newItem)+' · '+esc(sp.name)+'</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div class="fld"><label>اسم '+v.itemDef+'</label><input class="inp" id="sN" maxlength="48" value="'+esc(t.name)+'"></div><div class="fld"><label>الهدف اليومي (كل مربع = 15د)</label><div style="display:flex;gap:6px;align-items:center"><button class="btn gh sm" data-step="-15">−</button><span class="inp" id="sV" style="flex:1;text-align:center;font-weight:800">'+dur(t.mins)+' · '+(t.mins/15)+' مربع</span><button class="btn gh sm" data-step="15">+</button></div><div style="display:flex;gap:4px;margin-top:5px">'+[30,45,60,90,120,180].map(function(v){return '<button class="btn gh xs" data-v="'+v+'" style="flex:1">'+dur(v)+'</button>';}).join('')+'</div></div><div class="fld"><label>الأيقونة</label>'+iconGrid('sI',t.icon,t.color)+'</div><div class="fld"><label>اللون</label>'+swatches('sC',t.color)+'<div class="cpack"><input type="color" id="sCP" value="'+t.color+'"><input class="inp" id="sCH" dir="ltr" value="'+t.color+'" maxlength="7"></div></div><div class="fld"><label>أنماط '+v.itemDef+'</label><div class="mpg" id="sM"></div><div style="display:flex;gap:6px"><button class="btn gh xs" data-all>تحديد الكل</button><button class="btn gh xs" data-min>الثلاثة الأولى</button></div></div></div><div class="mfoot"><button class="btn cy" data-save>'+(b?'حفظ':'إضافة '+v.itemDef)+'</button><button class="btn gh" data-x>إلغاء</button></div>');
function paint(){m.querySelector('#sV').textContent=dur(t.mins)+' · '+(t.mins/15)+' مربع';
m.querySelector('#sI').outerHTML=iconGrid('sI',t.icon,t.color);
m.querySelector('#sM').innerHTML=sp.modes.map(function(md){return '<button class="mp'+(sel[md.id]?' on':'')+'" data-mid="'+md.id+'" style="--m:'+md.color+'"><span class="d"></span>'+esc(md.name)+'<span class="xp">'+md.xp+'XP</span></button>';}).join('');}
paint();
m.addEventListener('input',function(e){if(e.target.id==='sCP'){t.color=e.target.value.toUpperCase();var sh=m.querySelector('#sCH');if(sh)sh.value=t.color;m.querySelector('#sC').outerHTML=swatches('sC',t.color);paint();}else if(e.target.id==='sCH'){var h=hexok(e.target.value);if(h){t.color=h;var sp0=m.querySelector('#sCP');if(sp0)sp0.value=h;m.querySelector('#sC').outerHTML=swatches('sC',t.color);paint();}}});
m.addEventListener('click',function(e){
var st=e.target.closest('[data-step]');if(st){t.mins=clamp(t.mins+ +st.dataset.step,15,480);paint();return;}
var v=e.target.closest('[data-v]');if(v){t.mins=+v.dataset.v;paint();return;}
var ib=e.target.closest('[data-i]');if(ib){t.icon=ib.dataset.i;paint();return;}
var sb=e.target.closest('[data-p]');if(sb){t.color=sb.dataset.p;var sh2=m.querySelector('#sCH');if(sh2)sh2.value=t.color;var sp2=m.querySelector('#sCP');if(sp2)sp2.value=t.color;m.querySelector('#sC').outerHTML=swatches('sC',t.color);paint();return;}
var mb=e.target.closest('[data-mid]');if(mb){var id=mb.dataset.mid;
if(sel[id]){if(Object.keys(sel).filter(function(k){return sel[k];}).length<=1){toast('يجب اختيار نمط واحد على الأقل','warn');return;}delete sel[id];}else sel[id]=1;paint();chime('tap');return;}
if(e.target.closest('[data-all]')){sp.modes.forEach(function(x){sel[x.id]=1;});paint();return;}
if(e.target.closest('[data-min]')){sel={};sp.modes.slice(0,3).forEach(function(x){sel[x.id]=1;});paint();return;}
if(e.target.closest('[data-x]')){closeModal();return;}
if(e.target.closest('[data-save]')){var name=m.querySelector('#sN').value.trim();if(!name){toast('اكتب اسم '+v.itemDef,'warn');return;}
var modes=Object.keys(sel).filter(function(id){return sel[id]&&sp.modes.some(function(x){return x.id===id;});});
if(!modes.length){toast('اختر نمطاً واحداً على الأقل','warn');return;}
if(b){b.name=name;b.icon=t.icon;b.color=t.color;b.minutes=t.mins;b.modes=modes;}
else{var nb={id:uid('sub'),name:name,icon:t.icon,color:t.color,minutes:t.mins,modes:modes,chapters:[]};
sp.items.push(nb);ui.openS[sp.id]=true;ui.openU[nb.id]=true;addXP('subject',nb.id,10,v.newItem+': '+name);}
save();closeModal();render();checkUnlocks();toast('تم حفظ '+v.itemDef,'ok');}});
m.querySelector('#sN').focus();}
function modesModal(spId){var sp=null;S.spaces.forEach(function(s){if(s.id===spId)sp=s;});if(!sp)return;
var m=modal('<div class="mh"><span class="chip" style="color:'+sp.color+'">'+ic('layers',14)+'</span><h3>أنماط المساحة · '+esc(sp.name)+'</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div style="font-size:10px;color:var(--ink3)">مكتبة أنماط المساحة. كل '+vocabOf(sp).item+' تختار منها أنماطها.</div><div class="mdl" id="mdL"></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn cy sm" data-add>'+ic('plus',12)+' نمط جديد</button><button class="btn gh sm" data-pre>'+ic('pulse',12)+' أنماط النوع</button></div><div class="kv"><span class="k"><b>مربعات مسجّلة</b><i>تُحدَّث القراءات فوراً</i></span><span class="rw" id="mdT" style="color:var(--electric)"></span></div></div><div class="mfoot"><button class="btn cy" data-x>تم</button></div>');
function usage(id){var n=0;sp.items.forEach(function(b){Object.keys(S.days).forEach(function(k){(S.days[k][b.id]||[]).forEach(function(v){if(v&&v.t===id)n++;});});});return n;}
function paint(){var L=m.querySelector('#mdL');if(!L)return;var keep=L.scrollTop;
L.innerHTML=sp.modes.map(function(md){var use=usage(md.id),ins=sp.items.filter(function(b){return (b.modes||[]).indexOf(md.id)>=0;}).length;
return '<div class="mdr" data-mid="'+md.id+'" style="--m:'+md.color+'"><input type="color" class="mdcp" data-act="cpick" value="'+md.color+'" title="اختر لوناً"><input class="mdn" value="'+esc(md.name)+'" maxlength="18"><span class="mdx"><button data-act="xp-">−</button><b>'+md.xp+'</b><button data-act="xp+">+</button></span><span class="mdu"><b>'+use+'</b>مربع · '+ins+' '+vocabOf(sp).item+'</span><button class="mdb d" data-act="del"'+(sp.modes.length<=1?' disabled':'')+'>'+ic('trash',12)+'</button></div>';}).join('');
L.scrollTop=keep;var tot=sp.modes.reduce(function(a,x){return a+usage(x.id);},0);
m.querySelector('#mdT').innerHTML=ic('grid',11)+' '+tot;}
paint();
function live(){fixSubModes(sp);save();render();paint();}
m.addEventListener('input',function(e){if(!e.target.classList.contains('mdcp'))return;var row=e.target.closest('[data-mid]');if(!row)return;var md=null;sp.modes.forEach(function(x){if(x.id===row.dataset.mid)md=x;});if(!md)return;md.color=e.target.value.toUpperCase();row.style.setProperty('--m',md.color);save();render();});
m.addEventListener('change',function(e){var row=e.target.closest('[data-mid]');if(!row||!e.target.classList.contains('mdn'))return;
var md=null;sp.modes.forEach(function(x){if(x.id===row.dataset.mid)md=x;});if(!md)return;
var v=e.target.value.trim();if(!v){e.target.value=md.name;return;}md.name=v.slice(0,18);live();});
m.addEventListener('click',function(e){
if(e.target.closest('[data-x]')){closeModal();return;}
if(e.target.closest('[data-add]')){if(sp.modes.length>=12){toast('الحد الأقصى 12 نمطاً','warn');return;}
var used={};sp.modes.forEach(function(x){used[x.color]=1;});
var col=PAL.filter(function(c){return !used[c];})[0]||PAL[sp.modes.length%PAL.length];
sp.modes.push({id:uid('md'),name:'نمط '+(sp.modes.length+1),color:col,icon:MIK[sp.modes.length%MIK.length],xp:6});live();chime('tap');return;}
if(e.target.closest('[data-pre]')){confirmBox({title:'استعادة أنماط النوع؟',ok:'استعادة',body:'ستُستبدل المكتبة بأنماط النوع وتُعاد إسناد المربعات.',onOk:function(){undoable('استُعيدت الأنماط',function(){sp.modes=preset(sp.type);sp.items.forEach(function(b){b.modes=null;});fixSubModes(sp);remap();});modesModal(spId);}});return;}
var row=e.target.closest('[data-mid]');if(!row)return;var md=null;sp.modes.forEach(function(x){if(x.id===row.dataset.mid)md=x;});if(!md)return;
var act=e.target.closest('[data-act]');if(!act)return;var a=act.dataset.act;
if(a==='color'){var idx=PAL.indexOf(md.color);md.color=PAL[(idx+1)%PAL.length];live();chime('tap');return;}
if(a==='xp-'){md.xp=clamp(md.xp-1,1,20);live();return;}
if(a==='xp+'){md.xp=clamp(md.xp+1,1,20);live();return;}
if(a==='del'){if(sp.modes.length<=1)return;var use=usage(md.id),fb=null;
sp.modes.forEach(function(x){if(x.id!==md.id&&!fb)fb=x;});
function doIt(){undoable('حُذف النمط «'+md.name+'»',function(){sp.modes=sp.modes.filter(function(x){return x.id!==md.id;});
sp.items.forEach(function(b){b.modes=(b.modes||[]).filter(function(x){return x!==md.id;});
Object.keys(S.days).forEach(function(k){(S.days[k][b.id]||[]).forEach(function(v){if(v&&v.t===md.id)v.t=fb.id;});});});
Object.keys(S.settings.lastPick).forEach(function(k){var p=S.settings.lastPick[k];if(p&&p.t===md.id)p.t=fb.id;});
if(ui.timer.mode===md.id)ui.timer.mode=fb.id;fixSubModes(sp);});modesModal(spId);}
if(use>0)confirmBox({title:'حذف نمط مستخدم؟',danger:true,ok:'حذف وإعادة إسناد',body:'النمط مستخدم في <b>'+use+'</b> مربع. ستُعاد إسنادها إلى «<b>'+esc(fb.name)+'</b>».',onOk:doIt});
else doIt();}});}
function addNode(spId,subId,chId,isLe){var sp=null;S.spaces.forEach(function(s){if(s.id===spId)sp=s;});if(!sp)return;
var b=null;sp.items.forEach(function(x){if(x.id===subId)b=x;});if(!b)return;
var v=vocabOf(sp);var host=isLe?findCh(b,chId):null;if(isLe&&!host)return;
var m=modal('<div class="mh"><span class="chip">'+ic('plus',14)+'</span><h3>'+(isLe?v.le+' جديد':v.ch+' جديد')+' · '+esc(b.name)+'</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div class="fld"><label>الاسم</label><input class="inp" id="nN" maxlength="80"></div></div><div class="mfoot"><button class="btn cy" data-save>إضافة</button><button class="btn gh" data-x>إلغاء</button></div>');
var inp=m.querySelector('#nN');inp.focus();
function go(){var v=inp.value.trim();if(!v){toast('اكتب الاسم','warn');return;}
if(isLe){host.lessons.push({id:uid('le'),name:v,mastery:null,notes:''});ui.openC[chId]=true;}
else{var nc={id:uid('ch'),name:v,mastery:null,notes:'',lessons:[]};b.chapters.push(nc);ui.openU[b.id]=true;ui.openC[nc.id]=true;}
save();closeModal();render();toast('أُضيف بنجاح','ok');}
m.addEventListener('click',function(e){if(e.target.closest('[data-save]'))go();if(e.target.closest('[data-x]'))closeModal();});
inp.addEventListener('keydown',function(e){if(e.key==='Enter')go();});}
function renameNode(spId,subId,chId,leId){var sp=null;S.spaces.forEach(function(s){if(s.id===spId)sp=s;});if(!sp)return;
var b=null;sp.items.forEach(function(x){if(x.id===subId)b=x;});if(!b)return;
var c=findCh(b,chId),obj=leId?findLe(b,c,leId):c;if(!obj)return;
var m=modal('<div class="mh"><span class="chip">'+ic('edit',14)+'</span><h3>تعديل الاسم</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div class="fld"><label>الاسم</label><input class="inp" id="rN" maxlength="80" value="'+esc(obj.name)+'"></div></div><div class="mfoot"><button class="btn cy" data-save>حفظ</button><button class="btn gh" data-x>إلغاء</button></div>');
var inp=m.querySelector('#rN');inp.focus();inp.select();
function go(){var v=inp.value.trim();if(!v)return;obj.name=v;save();closeModal();render();toast('حُفظ','ok');}
m.addEventListener('click',function(e){if(e.target.closest('[data-save]'))go();if(e.target.closest('[data-x]'))closeModal();});
inp.addEventListener('keydown',function(e){if(e.key==='Enter')go();});}
function eventsModal(){var edit=null;
var spOpts='<option value="">عام / غير مرتبط</option>'+S.spaces.map(function(s){return '<option value="'+s.id+'">'+esc(s.name)+'</option>';}).join('');
var m=modal('<div class="mh"><span class="chip" style="color:var(--amber)">'+ic('hour',14)+'</span><h3>المواعيد والعدّ التنازلي</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div style="font-size:9.5px;color:var(--ink3)">يُعرض أقرب موعد قادم في بطاقة العدّ التنازلي، ويتحدّث كل ثانية. اربط الموعد بمساحة أو مادة لعرض تقدّمها بجانب العدّ.</div><div id="evL" style="display:flex;flex-direction:column;gap:6px"></div><div class="g2"><div class="fld"><label>اسم الموعد</label><input class="inp" id="evN" maxlength="50" placeholder="امتحان نهائي"></div><div class="fld"><label>التاريخ والوقت</label><input class="inp" id="evD" type="datetime-local"></div></div><div class="g2"><div class="fld"><label>المساحة (اختياري)</label><select class="sel" id="evSp">'+spOpts+'</select></div><div class="fld"><label>المادة (اختياري)</label><select class="sel" id="evSub"><option value="">عام / غير مرتبط</option></select></div></div></div><div class="mfoot"><button class="btn cy" id="evS">إضافة موعد</button><button class="btn gh" data-x>إغلاق</button></div>');
function subOpts(spId,sel){var list=[];
if(spId){S.spaces.forEach(function(s){if(s.id===spId)list=s.items;});}else list=allSubs().map(function(x){return x.sub;});
m.querySelector('#evSub').innerHTML='<option value="">عام / غير مرتبط</option>'+list.map(function(b){return '<option value="'+b.id+'"'+(b.id===sel?' selected':'')+'>'+esc(b.name)+'</option>';}).join('');}
subOpts('',null);
function linkName(e){if(e.subId){var f=findSub(e.subId);if(f)return f.sub.name;}
if(e.spId){var sp=null;S.spaces.forEach(function(x){if(x.id===e.spId)sp=x;});if(sp)return sp.name;}return '';}
function list(){var now=Date.now();
m.querySelector('#evL').innerHTML=S.events.length?S.events.map(function(e){var t=new Date(e.date).getTime(),past=isNaN(t)||t<=now,ln=linkName(e);
return '<div class="kv" data-ev="'+e.id+'" style="'+(past?'opacity:.55':'')+'"><span class="k"><b>'+esc(e.name)+'</b><i>'+(isNaN(t)?'تاريخ غير صالح':NF.dt.format(new Date(t))+(past?' · انقضى':''))+(ln?' · 🔗 '+esc(ln):'')+'</i></span><button class="ib" data-edit style="width:26px;height:26px">'+ic('edit',12)+'</button><button class="ib" data-del style="width:26px;height:26px;color:var(--danger)">'+ic('trash',12)+'</button></div>';}).join(''):'<div class="empty">لا مواعيد بعد</div>';}
list();
m.addEventListener('change',function(e){if(e.target.id==='evSp')subOpts(e.target.value,null);});
m.addEventListener('click',function(e){
if(e.target.closest('[data-x]')){closeModal();return;}
var row=e.target.closest('[data-ev]');
if(row&&e.target.closest('[data-edit]')){var ev=null;S.events.forEach(function(x){if(x.id===row.dataset.ev)ev=x;});
edit=ev.id;m.querySelector('#evN').value=ev.name;m.querySelector('#evD').value=ev.date.slice(0,16);
m.querySelector('#evSp').value=ev.spId||'';subOpts(ev.spId||'',ev.subId||null);
m.querySelector('#evS').textContent='حفظ التعديل';return;}
if(row&&e.target.closest('[data-del]')){var id=row.dataset.ev;undoable('حُذف الموعد',function(){S.events=S.events.filter(function(x){return x.id!==id;});});list();renderCountdown();return;}
if(e.target.closest('#evS')){var n=m.querySelector('#evN').value.trim(),d=m.querySelector('#evD').value;
if(!n||!d||isNaN(new Date(d).getTime())){toast('أدخل اسماً وتاريخاً صالحين','warn');return;}
var spId=m.querySelector('#evSp').value||null,suId=m.querySelector('#evSub').value||null;
if(edit){S.events.forEach(function(x){if(x.id===edit){x.name=n;x.date=d;x.spId=spId;x.subId=suId;}});}
else S.events.push({id:uid('ev'),name:n,date:d,at:Date.now(),spId:spId,subId:suId});
edit=null;m.querySelector('#evN').value='';m.querySelector('#evD').value='';m.querySelector('#evSp').value='';subOpts('',null);m.querySelector('#evS').textContent='إضافة موعد';
save();list();renderCountdown();tickCountdown(Date.now());toast('حُفظ الموعد','ok');}});}
function settingsModal(){var m=modal('<div class="mh"><span class="chip">'+ic('gear',14)+'</span><h3>الإعدادات</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div class="kv"><span class="k"><b>الحركة والمؤثرات</b><i>الخلفية المتحركة والانتقالات</i></span><div class="seg" id="moSeg"><button data-mo="full">كاملة</button><button data-mo="reduced">مخفّفة</button><button data-mo="off">إيقاف</button></div></div><div class="kv"><span class="k"><b>الصوت</b><i>نغمات التفاعل والوسائط</i></span><div class="seg" id="soSeg"><button data-so="1">مفعّل</button><button data-so="0">مكتوم</button></div></div><div class="kv"><span class="k"><b>وسائط لوحة اليوم</b><i>فيديو أو موسيقى خلفية</i></span><span style="display:flex;gap:5px"><button class="btn gh sm" data-vid>'+ic('film',11)+' فيديو</button><button class="btn gh sm" data-aud>'+ic('music',11)+' موسيقى</button></span></div><div class="kv"><span class="k"><b>منحنى المستويات</b><i>100 مستوى · '+num(CUM[MAXLV-1])+' XP للمستوى الأخير</i></span><button class="btn gh sm" data-curve>عرض</button></div><div class="kv"><span class="k"><b>النسخ الاحتياطي</b><i id="lbLine">JSON أو ZIP</i></span><span style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn gh sm" data-exp="json">JSON</button><button class="btn gh sm" data-exp="zip">ZIP</button><button class="btn gh sm" data-exp="csv-days">CSV أيام</button><button class="btn gh sm" data-exp="csv-sessions">CSV جلسات</button><button class="btn gh sm" data-imp>استيراد</button></span></div><div class="kv"><span class="k"><b>إشعارات نهاية الجلسة</b><i id="ntLine">تنبيه متصفح عند اكتمال المؤقّت</i></span><button class="btn gh sm" data-notif>تفعيل</button></div><div class="kv"><span class="k"><b>حجم البيانات المخزّنة</b><i id="stSize">—</i></span></div><div class="kv"><span class="k"><b>تصفير السجل</b><i>يمسح الجدول والجلسات مع إبقاء المساحات</i></span><button class="btn dg sm" data-reset>تصفير</button></div><div class="kv"><span class="k"><b>استعادة البيانات التجريبية</b><i>يعيد ملء البرنامج بالكامل</i></span><button class="btn gh sm" data-demo>استعادة</button></div></div><div class="mfoot"><button class="btn cy" data-x>تم</button></div>');
function paint(){$$('#moSeg button',m).forEach(function(b){b.classList.toggle('on',b.dataset.mo===S.settings.motion);});
$$('#soSeg button',m).forEach(function(b){b.classList.toggle('on',(b.dataset.so==='1')===!!S.settings.sound);});
var lb=m.querySelector('#lbLine');if(lb)lb.textContent=S.meta.lastBackupAt?('آخر نسخة: '+NF.dt.format(new Date(S.meta.lastBackupAt))):'لم تُصدَّر نسخة بعد — JSON / ZIP / CSV';
var nl=m.querySelector('#ntLine'),nb=m.querySelector('[data-notif]');
if(nl&&nb){var ok=S.meta.notif&&('Notification' in window)&&Notification.permission==='granted';nl.textContent=ok?'مفعّلة — يصلك تنبيه عند انتهاء كل جلسة':(('Notification' in window)?'غير مفعّلة':'غير مدعومة في هذا المتصفح');nb.textContent=ok?'إيقاف':'تفعيل';nb.disabled=!('Notification' in window);}
var ss=m.querySelector('#stSize');if(ss){var bytes=0;try{bytes=new Blob([JSON.stringify(S)]).size;}catch(e){}ss.textContent=(bytes>=1048576?(bytes/1048576).toFixed(2)+' MB':(bytes/1024).toFixed(1)+' KB')+' · '+Object.keys(S.days).length+' يوم · '+S.xp.length+' قيد نشط'+(S.meta.xpArchive?' (أرشيف '+num(S.meta.xpArchive)+' XP)':'');}}
paint();
m.addEventListener('click',function(e){
var mo=e.target.closest('[data-mo]');if(mo){S.settings.motion=mo.dataset.mo;applyMotion();save();paint();return;}
var so=e.target.closest('[data-so]');if(so){S.settings.sound=so.dataset.so==='1';save();paint();renderTop();syncMedia();if(S.settings.sound)chime('tap');return;}
if(e.target.closest('[data-vid]')){$('#vidIn').click();return;}
if(e.target.closest('[data-aud]')){$('#audIn').click();return;}
if(e.target.closest('[data-curve]')){closeModal();openVault('level');return;}
var ex=e.target.closest('[data-exp]');if(ex){doExport(ex.dataset.exp);return;}
if(e.target.closest('[data-imp]')){$('#fileIn').click();return;}
if(e.target.closest('[data-reset]')){confirmBox({title:'تصفير السجل؟',danger:true,ok:'تصفير',body:'سيُمسح الجدول والجلسات وXP والمكافآت، وتبقى المساحات والمواد.',onOk:function(){undoable('صُفّر السجل',function(){S.days={};S.sessions=[];S.xp=[];S.claimed=[];S.rewards=blank().rewards;S.meta.counters=blank().meta.counters;S.meta.seen={shield:-1,level:1,badges:{}};});}});return;}
if(e.target.closest('[data-demo]')){confirmBox({title:'استعادة البيانات التجريبية؟',ok:'استعادة',body:'سيُستبدل المحتوى الحالي ببيانات تجريبية كاملة.',onOk:function(){undoable('استُعيدت البيانات التجريبية',function(){S=seed();});}});return;}
if(e.target.closest('[data-notif]')){toggleNotif();paint();setTimeout(paint,400);return;}if(e.target.closest('[data-x]'))closeModal();});}
/* ============ PROFILE ============ */
var SLOTS=[['frame','إطار','frame'],['aura','هالة','sparkle'],['banner','راية','flag'],['nameplate','لوحة اسم','tag'],['trail','أثر','trail']];
function trailHTML(it){if(!it)return '';var s='';
for(var i=0;i<7;i++)s+='<i style="inset-inline-start:'+(8+i*13)+'%;inset-block-start:'+(20+(i%3)*24)+'%;animation-delay:'+(i*.42).toFixed(2)+'s"></i>';
return '<span class="tr" style="--tc:'+it.color+'">'+s+'</span>';}
function profHero(){var r=computeR(),li=r.li;
var bn=eqItem('banner'),np=eqItem('nameplate'),tr=eqItem('trail');
var b1=bn?bn.color:'#4CC9FF',b2=np?np.color:'#A06BFF';
var R=74,C=2*Math.PI*R,dash=(C*li.pct/100).toFixed(1);
var joined=S.profile.joined?Math.max(1,Math.round((Date.now()-S.profile.joined)/86400000)):1;
var ring='<svg class="lr" viewBox="0 0 160 160"><defs><linearGradient id="lrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4CC9FF"/><stop offset=".5" stop-color="#3CE8A0"/><stop offset="1" stop-color="#FFB347"/></linearGradient></defs><circle cx="80" cy="80" r="'+R+'" fill="none" stroke="rgba(4,9,24,.65)" stroke-width="5"/><circle cx="80" cy="80" r="'+R+'" fill="none" stroke="url(#lrg)" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+dash+' '+C.toFixed(1)+'"/></svg>';
return '<div class="phero"><div class="phero-bg" style="--b1:'+b1+';--b2:'+b2+'"></div><div class="phero-gr"></div><div class="phero-fade"></div>'+
'<div class="phero-in"><div class="pavw" id="pAv">'+ring+avatarHTML(132)+'<span class="lvb">المستوى '+li.level+'</span></div>'+
'<div class="pid"><div class="pnm" style="--np:'+(np?np.color:'transparent')+'">'+trailHTML(tr)+'<h4>'+esc(S.profile.name||'متعلّم')+'</h4></div>'+
'<div class="pchips"><span class="pchip" style="--q:#FFB347">'+ic('crown',11)+' '+esc(S.profile.title||r.title)+'</span>'+
'<span class="pchip" style="--q:#FF5FA2">'+ic('flame',11)+' '+dw(curStreak())+' متتالية</span>'+
'<span class="pchip" style="--q:'+SHIELDS[r.shield].c+'">'+ic('shield',11)+' '+SHIELDS[r.shield].name+'</span>'+
'<span class="pchip" style="--q:#7DD3FC">'+ic('cal',11)+' '+joined+' يوماً في الرحلة</span></div>'+
'<div class="pxp"><div class="t"><b>'+num(r.xp)+'</b> XP<span class="r">'+(li.level>=MAXLV?'أسطورة خالدة':num(li.left)+' XP للمستوى '+(li.level+1))+'</span></div><div class="pbar"><span style="width:'+li.pct+'%"></span></div></div>'+
'<div class="pquick"><span class="pq"><b>'+r.vals.hours+'</b><i>ساعة دراسة</i></span><span class="pq"><b>'+r.vals.sessions+'</b><i>جلسة تركيز</i></span><span class="pq"><b>'+num(r.vals.squares)+'</b><i>مربع مسجّل</i></span><span class="pq"><b>'+cardsOwned()+'</b><i>بطاقة</i></span><span class="pq"><b>'+collectedCount()+'</b><i>مقتنى</i></span><span class="pq"><b>'+r.bs+'</b><i>أطول سلسلة</i></span></div></div></div>'+
'<div class="pload">'+SLOTS.map(function(s){var it=eqItem(s[0]);
return '<div class="slot" style="--q:'+(it?it.color:'#7E8696')+'"><span class="si">'+(s[0]==='frame'&&it?avatarHTML(26,{frame:it,aura:null}):ic(it?it.icon:s[2],15))+'</span><span class="st"><b>'+(it?esc(it.n):'فارغ')+'</b><i>'+s[1]+'</i></span>'+(it?'<button class="sx" data-uneq="'+s[0]+'" title="إزالة">'+ic('x',11)+'</button>':'<button class="sx" data-goshop="1" title="من المتجر">'+ic('plus',11)+'</button>')+'</div>';}).join('')+'</div></div>';}
function profBody(){var r=computeR(),li=r.li;
if(ui.profTab==='look'){
var owned=S.rewards.inv.filter(function(x){return x.qty>0&&['frame','aura','banner','nameplate','trail'].indexOf(x.kind)>=0;});
var head='<div class="drop" id="drop"><span class="di">'+ic('image',22)+'</span><span class="dt"><b>صورة الملف الشخصي</b><i>اسحب صورة هنا أو اضغط للرفع · تُقصّ مربعاً وتُعرض داخل الإطار المُفعّل</i></span><span style="display:flex;gap:6px"><button class="btn cy sm" data-up>'+ic('up',11)+' '+(S.profile.avatar?'تغيير':'رفع صورة')+'</button>'+(S.profile.avatar?'<button class="btn dg sm" data-rmav>'+ic('trash',11)+' إزالة</button>':'')+'</span></div>'+
'<div class="g2"><div class="fld"><label>الاسم المعروض</label><input class="inp" id="pN" maxlength="32" value="'+esc(S.profile.name)+'"></div><div class="fld"><label>اللقب</label><select class="sel" id="pT">'+[r.title].concat(S.rewards.titles).filter(function(v,i,a){return a.indexOf(v)===i;}).map(function(t){return '<option value="'+esc(t)+'"'+((S.profile.title||r.title)===t?' selected':'')+'>'+esc(t)+'</option>';}).join('')+'</select></div></div>'+
'<div class="kv"><span class="k"><b>معاينة حيّة</b><i>مرّر المؤشر فوق أي مقتنى بالأسفل لمعاينته على صورتك فوراً — اضغط لتفعيله</i></span>'+ic('eye',16)+'</div>';
return head+SLOTS.map(function(s){var items=owned.filter(function(x){return x.kind===s[0];});
return '<div class="sect">'+ic(s[2],12)+' '+s[1]+'<span class="n">'+items.length+' مقتنى</span></div>'+
(items.length?'<div class="gal">'+items.map(function(x){var it=shopFind(x.id)||{color:x.color,icon:x.icon,tier:1};
var on=S.settings.eq[x.kind]===x.id;
return '<div class="gi'+(on?' on':'')+'" style="--q:'+x.color+'" data-eq="'+x.id+'" data-pv="'+x.id+'">'+(on?'<span class="ck">'+ic('check',10)+'</span>':'')+'<span class="gi-i">'+(x.kind==='frame'?avatarHTML(36,{frame:it,aura:null}):ic(x.icon,26))+'</span><b>'+esc(x.name)+'</b><i>'+RAR[x.rarity||'common'].n+'</i></div>';}).join('')+'</div>':'<div class="empty">لا مقتنيات — <button class="btn gh xs" data-goshop="1">افتح المتجر</button></div>');}).join('');}
if(ui.profTab==='col'){
var inv=S.rewards.inv.filter(function(x){return x.qty>0;});
var byR={};inv.forEach(function(x){var k=x.rarity||'common';(byR[k]=byR[k]||[]).push(x);});
var cards=CARDS.filter(function(c){return (S.rewards.cards[c.id]||0)>0;});
var cardsByR={};cards.forEach(function(c){(cardsByR[c.r]=cardsByR[c.r]||[]).push(c);});
var html='<div class="sect">'+ic('trophy',13)+' تشكيلة المقتنيات<span class="n">'+inv.length+' غرض · '+cards.length+' بطاقة · '+collectedCount()+' إجمالي</span></div>';
RK.slice().reverse().forEach(function(rk){var arr=byR[rk];if(!arr||!arr.length)return;
html+='<div class="rarhead" style="--q:'+RAR[rk].c+'">'+ic('sparkle',12)+' '+RAR[rk].n+' · '+arr.length+'<span class="ln"></span></div><div class="gal">'+arr.map(function(x){
return '<div class="gi" style="--q:'+x.color+'"><span class="qt">×'+x.qty+'</span><span class="gi-i">'+(x.kind==='frame'?avatarHTML(36,{frame:shopFind(x.id)||{color:x.color,tier:1},aura:null}):ic(x.icon||'gem',26))+'</span><b>'+esc(x.name)+'</b><i>'+KINDN[x.kind]+'</i></div>';}).join('')+'</div>';});
if(!inv.length)html+='<div class="empty">المخزون فارغ — افتح الصناديق أو اشترِ من المتجر</div>';
html+='<div class="sect">'+ic('book',13)+' البطاقات المقتناة<span class="n">'+cards.length+'/'+CARDS.length+'</span></div>';
RK.slice().reverse().forEach(function(rk){var arr=cardsByR[rk];if(!arr||!arr.length)return;
html+='<div class="rarhead" style="--q:'+RAR[rk].c+'">'+ic('book',12)+' '+RAR[rk].n+'<span class="ln"></span></div><div class="gal">'+arr.map(function(c){
return '<div class="gi" style="--q:'+RAR[c.r].c+'"><span class="qt">×'+S.rewards.cards[c.id]+'</span><span class="gi-i">'+ic(c.i,26)+'</span><b>'+esc(c.n)+'</b><i>'+esc(cut(c.d,22))+'</i></div>';}).join('')+'</div>';});
if(!cards.length)html+='<div class="empty">لا بطاقات بعد</div>';
return html;}
if(ui.profTab==='stats'){
var cells='',active=0,tot=0;
for(var i=83;i>=0;i--){var d=addD(new Date(),-i),k=dk(d),m=dayMin(k);tot+=m;if(m>0)active++;
var lvl=m===0?0:m<60?1:m<120?2:m<210?3:4;
var col=['#12203F','#123B52','#0E6E7E','#22B8A6','#3CE8A0'][lvl];
cells+='<i style="--h:'+col+'" title="'+NF.md.format(d)+' · '+dur(m)+'"></i>';}
var mt={};Object.keys(S.days).forEach(function(k){allSubs().forEach(function(x){(S.days[k][x.sub.id]||[]).forEach(function(v){if(v){var md=modeOf(x.sp,v.t);mt[md.name]=mt[md.name]||{n:0,c:md.color};mt[md.name].n++;}});});});
var arr=Object.keys(mt).sort(function(a,b){return mt[b].n-mt[a].n;}).slice(0,8);
var mx=arr.length?mt[arr[0]].n:1;
var curve='';for(var L=1;L<MAXLV;L++)curve+='<i class="'+(L<li.level?'done':L===li.level?'now':'')+'" style="height:'+Math.max(2,Math.round(lvNeed(L)/lvNeed(MAXLV-1)*100))+'%" title="م'+L+'→'+(L+1)+': '+num(lvNeed(L))+' XP"></i>';
return '<div class="sect">'+ic('cal',13)+' خريطة النشاط · 12 أسبوعاً<span class="n">'+active+'/84 يوم نشط · '+hrs(tot)+'</span></div><div class="heat">'+cells+'</div><div class="hleg">أقل<i style="background:#12203F"></i><i style="background:#123B52"></i><i style="background:#0E6E7E"></i><i style="background:#22B8A6"></i><i style="background:#3CE8A0"></i>أكثر</div>'+
'<div class="sect">'+ic('layers',13)+' توزيع أنماط الدراسة</div><div class="mbars">'+(arr.map(function(n){
return '<div class="mrow" style="--q:'+mt[n].c+'"><span class="mn">'+esc(n)+'</span><span class="mb"><span style="width:'+Math.round(mt[n].n/mx*100)+'%"></span></span><span class="mv">'+mt[n].n+'</span></div>';}).join('')||'<div class="empty">لا بيانات</div>')+'</div>'+
'<div class="sect">'+ic('trend',13)+' منحنى صعوبة المستويات<span class="n">'+num(CUM[MAXLV-1])+' XP للمستوى 100</span></div><div class="curve">'+curve+'</div>'+
'<div class="stats"><div class="stat"><b>'+num(r.xp)+'</b><i>مجموع XP</i></div><div class="stat"><b>'+li.level+'</b><i>المستوى</i></div><div class="stat"><b>'+r.vals.hours+'</b><i>ساعة دراسة</i></div><div class="stat"><b>'+r.vals.days+'</b><i>يوم نشط</i></div><div class="stat"><b>'+r.vals.perfect+'</b><i>يوم كامل</i></div><div class="stat"><b>'+r.vals.modes+'</b><i>نمط مستخدم</i></div><div class="stat"><b>'+r.vals.notes+'</b><i>ملاحظة</i></div><div class="stat"><b>'+num(r.vals.focusMin)+'</b><i>دقيقة تركيز</i></div><div class="stat"><b>'+r.vals.early+'</b><i>جلسة فجر</i></div><div class="stat"><b>'+r.vals.night+'</b><i>جلسة ليل</i></div><div class="stat"><b>'+r.vals.missions+'</b><i>مهمة منجزة</i></div><div class="stat"><b>'+r.vals.chests+'</b><i>صندوق مفتوح</i></div></div>'+
'<div class="sect">'+ic('pulse',13)+' آخر القيود</div><div class="ledger">'+(S.xp.slice(-12).reverse().map(function(e){return '<div class="lrow"><span class="am">+'+e.amount+'</span><span class="rs">'+esc(e.reason||e.type)+'<i>'+NF.dt.format(new Date(e.at))+'</i></span></div>';}).join('')||'<div class="empty">لا قيود</div>')+'</div>';}
var unlocked=r.badges.filter(function(b){return b.tier>0;}).length;
return '<div class="sect">'+ic('star',13)+' الأوسمة<span class="n">'+unlocked+'/'+BADGES.length+' مفتوح</span></div><div class="tiles">'+r.badges.map(function(b){
var next=b.tier<8?b.th[b.tier]:null,prev=b.tier>0?b.th[b.tier-1]:0,p=next?clamp((b.value-prev)/(next-prev),0,1):1;
return '<div class="tile'+(b.tier>0?'':' lock')+(b.u&&b.tier>=8?' ultra':'')+'"><span class="bn" style="color:'+b.c+'">'+(b.tier>0?'م'+b.tier:'—')+'</span>'+medalSVG(b.c,b.i,48,b.tier,b.u)+'<b>'+b.n+'</b><div style="display:flex;gap:2px;justify-content:center;margin:4px 0">'+b.th.map(function(t,i){return '<span style="width:5px;height:5px;border-radius:3px;background:'+(i<b.tier?b.c:'rgba(233,232,241,.16)')+'"></span>';}).join('')+'</div><div class="bar" style="height:4px"><span style="width:'+Math.round(p*100)+'%;background:'+b.c+'"></span></div><i>'+num(b.value)+' / '+num(next!=null?next:b.th[7])+'</i></div>';}).join('')+'</div>'+
'<div class="sect">'+ic('shield',13)+' قاعة الدروع<span class="n">'+(r.shield+1)+'/'+SHIELDS.length+'</span></div><div class="tiles">'+SHIELDS.map(function(s,i){
return '<div class="tile'+(i<=r.shield?'':' lock')+(i===r.shield?' cur':'')+(s.ultra&&i<=r.shield?' ultra':'')+'">'+shieldSVG(i,50,i>r.shield,i===r.shield)+'<b style="color:'+(i<=r.shield?s.c:'var(--ink3)')+'">'+s.name+'</b><i>'+s.th+' يوم</i></div>';}).join('')+'</div>'+
'<div class="sect">'+ic('crown',13)+' الألقاب</div><div class="tiles">'+TITLES.map(function(t,i){var un=Math.floor((li.level-1)/10)>=i,on=(S.profile.title||r.title)===t;
return '<div class="tile'+(un?'':' lock')+(on?' cur':'')+'"><span style="display:grid;place-items:center;height:30px;color:'+(un?'var(--amber)':'var(--ink3)')+'">'+ic('crown',22)+'</span><b>'+t+'</b><i>مستوى '+(i*10+1)+'+</i>'+(un?'<button class="btn '+(on?'cy':'gh')+' xs w" data-eqt="'+esc(t)+'" style="margin-top:5px">'+(on?'مُفعّل ✓':'تفعيل')+'</button>':'')+'</div>';}).join('')+
(S.rewards.titles||[]).filter(function(t){return TITLES.indexOf(t)<0;}).map(function(t){var on=S.profile.title===t;
return '<div class="tile'+(on?' cur':'')+'"><span style="display:grid;place-items:center;height:30px;color:var(--violet)">'+ic('sparkle',22)+'</span><b>'+esc(t)+'</b><i>لقب مُقتنى</i><button class="btn '+(on?'cy':'gh')+' xs w" data-eqt="'+esc(t)+'" style="margin-top:5px">'+(on?'مُفعّل ✓':'تفعيل')+'</button></div>';}).join('')+'</div>';}
function paintProfileHero(){var m=ui.modal;if(!m)return;var h=m.querySelector('#pHeroWrap');if(h)h.innerHTML=profHero();}
function paintProfileAvatar(){var m=ui.modal;if(!m)return;var w=m.querySelector('#pAv');if(!w)return;
var r=computeR(),li=r.li,R=74,C=2*Math.PI*R,dash=(C*li.pct/100).toFixed(1);
w.innerHTML='<svg class="lr" viewBox="0 0 160 160"><defs><linearGradient id="lrg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4CC9FF"/><stop offset=".5" stop-color="#3CE8A0"/><stop offset="1" stop-color="#FFB347"/></linearGradient></defs><circle cx="80" cy="80" r="'+R+'" fill="none" stroke="rgba(4,9,24,.65)" stroke-width="5"/><circle cx="80" cy="80" r="'+R+'" fill="none" stroke="url(#lrg2)" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+dash+' '+C.toFixed(1)+'"/></svg>'+avatarHTML(132)+'<span class="lvb">المستوى '+li.level+'</span>';}
function paintProfile(){var m=ui.modal;if(!m)return;var b=m.querySelector('#pB');if(b)b.innerHTML=profBody();
$$('.ptab',m).forEach(function(t){t.classList.toggle('on',t.dataset.pt===ui.profTab);});}
function profileModal(){ui.profTab='look';ui.preview=null;
var m=modal('<div id="pHeroWrap">'+profHero()+'</div><div class="ptabs"><button class="ptab" data-pt="look">'+ic('frame',13)+' المظهر</button><button class="ptab" data-pt="col">'+ic('trophy',13)+' المقتنيات</button><button class="ptab" data-pt="stats">'+ic('chart',13)+' الإحصاءات</button><button class="ptab" data-pt="ach">'+ic('star',13)+' الإنجازات</button></div><div class="pbody" id="pB"></div><div class="pfoot"><button class="btn cy" data-save>'+ic('check',12)+' حفظ الملف</button><button class="btn vi" data-govault>'+ic('bag',12)+' المتجر والمكافآت</button><button class="btn gh" data-x style="margin-inline-start:auto">إغلاق</button></div>',true,'prof');
paintProfile();
m.addEventListener('input',function(e){if(e.target.id==='pN'){S.profile.name=e.target.value;var h=m.querySelector('.pnm h4');if(h)h.textContent=e.target.value||'متعلّم';renderTop();}});
m.addEventListener('change',function(e){if(e.target.id==='pT'){S.profile.title=e.target.value;save();renderTop();paintProfileHero();bindHero();chime('tap');}});
m.addEventListener('pointerover',function(e){var g=e.target.closest('[data-pv]');if(!g)return;
var it=shopFind(g.dataset.pv);if(!it)return;
if(ui.preview&&ui.preview.item.id===it.id)return;
ui.preview={kind:it.kind,item:it};paintProfileAvatar();});
m.addEventListener('pointerout',function(e){var g=e.target.closest('[data-pv]');if(!g)return;
if(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('[data-pv]'))return;
ui.preview=null;paintProfileAvatar();});
m.addEventListener('click',function(e){
var t=e.target.closest('[data-pt]');if(t){if($('#pN'))S.profile.name=$('#pN').value;ui.profTab=t.dataset.pt;ui.preview=null;paintProfile();return;}
if(e.target.closest('[data-up]')){$('#avIn').click();return;}
if(e.target.closest('[data-rmav]')){S.profile.avatar=null;save();renderTop();paintProfileHero();bindHero();paintProfileAvatar();toast('أُزيلت الصورة','info');return;}
var un=e.target.closest('[data-uneq]');if(un){S.settings.eq[un.dataset.uneq]=null;ui.preview=null;save();renderTop();paintProfileHero();bindHero();paintProfile();chime('tap');return;}
if(e.target.closest('[data-goshop]')){closeModal();openVault('shop');return;}
var eq=e.target.closest('[data-eq]');
if(eq){var it=shopFind(eq.dataset.eq);if(it){S.settings.eq[it.kind]=(S.settings.eq[it.kind]===it.id)?null:it.id;ui.preview=null;save();renderTop();paintProfileHero();bindHero();paintProfile();chime('claim');toast(S.settings.eq[it.kind]?'فُعّل '+it.n:'أُلغي '+it.n,'ok',{ms:2200});}return;}
var et=e.target.closest('[data-eqt]');if(et){S.profile.title=et.dataset.eqt;save();renderTop();paintProfileHero();bindHero();paintProfile();chime('tap');return;}
if(e.target.closest('[data-govault]')){closeModal();openVault('shop');return;}
if(e.target.closest('[data-save]')){if($('#pN'))S.profile.name=$('#pN').value.trim()||'متعلّم';save();closeModal();renderTop();toast('حُفظ الملف الشخصي','ok');return;}
if(e.target.closest('[data-x]')){if($('#pN'))S.profile.name=$('#pN').value.trim()||'متعلّم';save();closeModal();renderTop();}});
bindHero();}
function bindHero(){var m=ui.modal;if(!m)return;var dz=m.querySelector('#drop');if(!dz)return;
dz.addEventListener('dragover',function(e){e.preventDefault();dz.classList.add('over');});
dz.addEventListener('dragleave',function(){dz.classList.remove('over');});
dz.addEventListener('drop',function(e){e.preventDefault();dz.classList.remove('over');
var f=e.dataTransfer.files&&e.dataTransfer.files[0];if(f)handleAvatar(f);});
dz.addEventListener('click',function(e){if(!e.target.closest('button'))$('#avIn').click();});}
function handleAvatar(file){if(!file)return;
if(!/^image\//.test(file.type)){toast('اختر ملف صورة صالحاً','warn');return;}
if(file.size>8*1024*1024){toast('حجم الصورة كبير (الحد 8MB)','warn');return;}
var rd=new FileReader();
rd.onload=function(){var img=new Image();
img.onload=function(){try{
var S2=256,cv=document.createElement('canvas');cv.width=S2;cv.height=S2;
var g=cv.getContext('2d');var mm=Math.min(img.width,img.height);
g.drawImage(img,(img.width-mm)/2,(img.height-mm)/2,mm,mm,0,0,S2,S2);
S.profile.avatar=cv.toDataURL('image/jpeg',.86);
save();renderTop();paintProfileHero();bindHero();paintProfileAvatar();chime('claim');
toast('تم تحديث الصورة — الإطار يظهر فوقها','ok');
}catch(e){toast('تعذّر معالجة الصورة','err');}};
img.onerror=function(){toast('تعذّر قراءة الصورة','err');};
img.src=String(rd.result);};
rd.readAsDataURL(file);}
/* ============ VAULT ============ */
var VT=[['overview','نظرة عامة','pie'],['level','المستوى','bolt'],['ledger','سجل XP','pulse'],['modes','الأنماط','layers'],['currency','العملات','gem'],['badges','الأوسمة','star'],['shields','الدروع','shield'],['cards','البطاقات','book'],['titles','الألقاب','crown'],['shop','المتجر','bag'],['chests','الصناديق','chest'],['inv','المخزون','grid']];
function vaultBody(tab){var r=computeR(),li=r.li;
if(tab==='level'){
var curve='';for(var L=1;L<MAXLV;L++)curve+='<i class="'+(L<li.level?'done':L===li.level?'now':'')+'" style="height:'+Math.max(2,Math.round(lvNeed(L)/lvNeed(MAXLV-1)*100))+'%" title="م'+L+'→'+(L+1)+': '+num(lvNeed(L))+' XP"></i>';
return '<div class="vhero"><span>'+shieldSVG(r.shield,78,false,true)+'</span><span style="flex:1;min-width:0"><span class="lg2">المستوى '+li.level+' · '+r.title+'</span><div class="sb">'+num(r.xp)+' XP مجموع · '+(li.level>=MAXLV?'أقصى مستوى':num(li.left)+' XP للمستوى التالي')+'</div><div class="bb"><span style="width:'+li.pct+'%"></span></div></span></div>'+
'<div class="sect">'+ic('trend',13)+' منحنى الصعوبة · 100 مستوى</div><div class="curve">'+curve+'</div>'+
'<div class="kv"><span class="k"><b>كل مستوى أصعب من سابقه</b><i>م2 يحتاج '+num(lvNeed(1))+' XP · م50 يحتاج '+num(lvNeed(49))+' XP · م100 يحتاج '+num(lvNeed(99))+' XP</i></span></div>'+
'<div class="stats"><div class="stat"><b>'+num(CUM[9])+'</b><i>XP للمستوى 10</i></div><div class="stat"><b>'+num(CUM[24])+'</b><i>XP للمستوى 25</i></div><div class="stat"><b>'+num(CUM[49])+'</b><i>XP للمستوى 50</i></div><div class="stat"><b>'+num(CUM[74])+'</b><i>XP للمستوى 75</i></div><div class="stat"><b>'+num(CUM[99])+'</b><i>XP للمستوى 100</i></div><div class="stat"><b>'+Math.round(CUM[99]/700)+'</b><i>يوم بمعدّل 700 XP</i></div></div>'+
'<div class="sect">'+ic('bolt',13)+' مصادر الخبرة</div><div class="stats">'+[['مربع في الجدول','حسب النمط'],['إتقان درس',15],['إتقان فصل',50],['مساحة جديدة',20],['مادة جديدة',10],['جلسة تركيز','حسب المدة']].map(function(x){return '<div class="stat"><b style="font-size:15px">'+(typeof x[1]==='number'?'+'+x[1]:x[1])+'</b><i>'+x[0]+'</i></div>';}).join('')+'</div>'+
'<div class="sect">'+ic('crown',13)+' ألقاب المستويات</div><div class="tiles">'+TITLES.map(function(t,i){var un=Math.floor((li.level-1)/10)>=i;return '<div class="tile'+(un?'':' lock')+'"><b style="color:'+(un?'var(--amber)':'var(--ink3)')+'">'+t+'</b><i>مستوى '+(i*10+1)+'+</i></div>';}).join('')+'</div>';}
if(tab==='ledger'){var rows=S.xp.slice(-140).reverse();
return '<div class="sect">'+ic('pulse',13)+' سجل الخبرة · '+S.xp.length+' قيد</div><div class="ledger">'+(rows.map(function(e){return '<div class="lrow"><span class="am">+'+e.amount+' XP</span><span class="rs">'+esc(e.reason||e.type)+'<i>'+NF.dt.format(new Date(e.at))+'</i></span></div>';}).join('')||'<div class="empty">لا قيود بعد</div>')+'</div>';}
if(tab==='modes'){var tot={};S.spaces.forEach(function(sp){sp.modes.forEach(function(m){tot[m.name]=(tot[m.name]||0);});});
Object.keys(S.days).forEach(function(k){allSubs().forEach(function(x){(S.days[k][x.sub.id]||[]).forEach(function(v){if(v){var n=modeOf(x.sp,v.t).name;tot[n]=(tot[n]||0)+1;}});});});
var arr=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a];});
return '<div class="sect">'+ic('layers',13)+' مكتبة الأنماط</div>'+S.spaces.map(function(sp){
return '<div class="kv" style="align-items:flex-start"><span class="k"><b style="color:'+sp.color+'">'+esc(sp.name)+'</b><i>'+typeOf(sp.type).n+' · '+sp.modes.length+' نمط</i><span class="modes" style="padding:6px 0 0">'+sp.modes.map(function(md){return '<span class="mc" style="--m:'+md.color+'"><span class="d"></span>'+esc(md.name)+' · '+md.xp+'XP</span>';}).join('')+'</span></span><button class="btn cy xs" data-modes="'+sp.id+'">'+ic('edit',11)+'</button></div>';}).join('')+
'<div class="sect">'+ic('chart',13)+' الأكثر استخداماً</div><div class="tiles">'+(arr.slice(0,12).map(function(n){var col='#4CC9FF';
S.spaces.forEach(function(sp){sp.modes.forEach(function(m){if(m.name===n)col=m.color;});});
return '<div class="tile"><span style="display:grid;place-items:center;height:32px;color:'+col+'">'+ic('layers',22)+'</span><b>'+esc(n)+'</b><i>'+tot[n]+' مربع · '+dur(tot[n]*15)+'</i></div>';}).join('')||'<div class="empty">لا مربعات بعد</div>')+'</div>';}
if(tab==='currency')return '<div class="curg">'+CUR.map(function(c){return '<div class="curc" style="background:linear-gradient(150deg,'+tint(c.c,.2)+','+shade(c.c,.35)+')">'+gemSVG('#04091A',38)+'<b>'+num(S.rewards.cur[c.id]||0)+'</b><i>'+c.n+'</i></div>';}).join('')+'</div><div class="sect">'+ic('bag',13)+' الإنفاق</div><div class="kv"><span class="k"><b>المتجر والصناديق</b><i>'+SHOP.length+' مقتنى عام — لا شيء مرتبط بمادة</i></span><button class="btn cy sm" data-goto="shop">افتح المتجر</button></div>';
if(tab==='badges')return '<div class="sect">'+ic('star',13)+' '+BADGES.length+' وساماً عاماً · 8 مستويات لكل وسام</div><div class="tiles">'+r.badges.map(function(b){
var next=b.tier<8?b.th[b.tier]:null,prev=b.tier>0?b.th[b.tier-1]:0,p=next?clamp((b.value-prev)/(next-prev),0,1):1;
return '<div class="tile'+(b.tier>0?'':' lock')+(b.u&&b.tier>=8?' ultra':'')+'"><span class="bn" style="color:'+b.c+'">'+(b.tier>0?'م'+b.tier:'—')+'</span>'+medalSVG(b.c,b.i,50,b.tier,b.u)+'<b>'+b.n+'</b><div style="display:flex;gap:2px;justify-content:center;margin:4px 0">'+b.th.map(function(t,i){return '<span style="width:6px;height:6px;border-radius:3px;background:'+(i<b.tier?b.c:'rgba(233,232,241,.16)')+'"></span>';}).join('')+'</div><div class="bar" style="height:5px"><span style="width:'+Math.round(p*100)+'%;background:'+b.c+'"></span></div><i>'+num(b.value)+' / '+num(next!=null?next:b.th[7])+'</i></div>';}).join('')+'</div>';
if(tab==='shields')return '<div class="sect">'+ic('shield',13)+' '+SHIELDS.length+' درعاً عاماً · أطول سلسلة '+r.bs+' يوم</div><div class="tiles">'+SHIELDS.map(function(s,i){
return '<div class="tile'+(i<=r.shield?'':' lock')+(i===r.shield?' cur':'')+(s.ultra&&i<=r.shield?' ultra':'')+'">'+shieldSVG(i,56,i>r.shield,i===r.shield)+'<b style="color:'+(i<=r.shield?s.c:'var(--ink3)')+'">'+s.name+'</b><i>'+s.th+' يوم</i></div>';}).join('')+'</div>';
if(tab==='cards'){var owned=cardsOwned();
return '<div class="sect">'+ic('book',13)+' بطاقات الإنجاز العامة · '+owned+'/'+CARDS.length+'</div><div class="cardg">'+CARDS.map(function(c){
var n=S.rewards.cards[c.id]||0,rc=RAR[c.r].c,cur=c.metric==='streak'?r.bs:(r.vals[c.metric]||0);
var pct=n>0?100:clamp(Math.round(cur/c.goal*100),0,100);
return '<div class="cc'+(n?'':' lock')+'" style="--r:'+rc+'">'+(n?'<span class="qty">×'+n+'</span>':'')+'<span class="art">'+ic(c.i,28)+'</span><b>'+c.n+'</b><span class="cd2">'+esc(c.d)+'</span><span class="cp"><span style="width:'+pct+'%;background:'+rc+'"></span></span><span class="cg">'+(n?'مُقتناة ✓':num(cur)+' / '+num(c.goal))+'</span><span class="r2">'+RAR[c.r].n+'</span></div>';}).join('')+'</div>';}
if(tab==='titles'){var own=S.rewards.titles||[],st=SHOP.filter(function(s){return s.kind==='title';});
return '<div class="sect">'+ic('crown',13)+' الألقاب العامة · '+own.length+' مُقتنى</div><div class="tiles">'+TITLES.map(function(t,i){
var un=Math.floor((li.level-1)/10)>=i,on=(S.profile.title||r.title)===t;
return '<div class="tile'+(un?'':' lock')+(on?' cur':'')+'"><span style="display:grid;place-items:center;height:32px;color:'+(un?'var(--amber)':'var(--ink3)')+'">'+ic('crown',22)+'</span><b>'+t+'</b><i>مستوى '+(i*10+1)+'+</i>'+(un?'<button class="btn '+(on?'cy':'gh')+' xs w" data-eqt="'+esc(t)+'" style="margin-top:5px">'+(on?'مُفعّل ✓':'تفعيل')+'</button>':'')+'</div>';}).join('')+
st.map(function(s){var un=own.indexOf(s.title)>=0,on=S.profile.title===s.title;
return '<div class="tile'+(un?'':' lock')+(on?' cur':'')+'" style="border-color:'+s.color+'55"><span style="display:grid;place-items:center;height:32px;color:'+s.color+'">'+ic(s.icon,22)+'</span><b style="color:'+s.color+'">'+s.title+'</b><i>'+(un?'مُقتنى':'من المتجر · '+s.cost+' '+CMAP[s.cur].n)+'</i>'+(un?'<button class="btn '+(on?'cy':'gh')+' xs w" data-eqt="'+esc(s.title)+'" style="margin-top:5px">'+(on?'مُفعّل ✓':'تفعيل')+'</button>':'<button class="btn gh xs w" data-goto="shop" style="margin-top:5px">من المتجر</button>')+'</div>';}).join('')+'</div>';}
if(tab==='chests'){var rev='';
if(ui.lastChest){var L=ui.lastChest;
rev='<div style="display:flex;align-items:center;gap:12px;padding:13px;border-radius:14px;background:linear-gradient(135deg,rgba(255,179,71,.18),rgba(255,95,162,.16));border:1px solid rgba(255,179,71,.4);margin-top:8px"><span style="flex:none">'+chestSVG(L.ch.c,44)+'</span><span><b style="display:block;font-size:13px;color:var(--amber)">'+L.ch.n+'</b><i style="font-style:normal;font-size:9.5px;color:var(--ink2)">'+L.got.map(function(g){return g.kind==='card'?g.card.n+' ('+RAR[g.card.r].n+')':'+'+g.n+' '+g.cur.n;}).join(' · ')+'</i></span></div>';}
return '<div class="sect">'+ic('chest',13)+' الصناديق · رصيدك '+num(S.rewards.cur.gem||0)+' جوهرة</div><div class="shopg">'+CHESTS.map(function(c){var rq=reqMet(c.req);
return '<div class="item'+(c.ultra?' celestial':'')+(rq.ok?'':' locked')+'" style="--bc:'+c.c+'"><span style="display:grid;place-items:center;height:50px">'+chestSVG(c.c,50)+'</span><b>'+c.n+'</b><div class="ds">'+c.rolls+' سحب</div>'+(rq.ok?'':'<div class="rq">'+ic('lock',10)+' '+rq.text+'</div>')+'<div class="price" style="color:var(--ok)">'+ic('gem',12)+' '+c.cost+'</div><button class="btn cy sm w" data-chest="'+c.id+'"'+((!rq.ok||(S.rewards.cur.gem||0)<c.cost)?' disabled':'')+'>افتح</button></div>';}).join('')+'</div>'+rev;}
if(tab==='shop'){var groups=[['frame','إطارات الصورة'],['aura','الهالات'],['banner','رايات الشريط'],['nameplate','لوحات الاسم'],['trail','الآثار'],['boost','المضاعفات'],['freeze','شعلات التجميد'],['title','الألقاب'],['pack','حزم البطاقات'],['relic','مقتنيات نادرة']];
return '<div class="sect">'+ic('bag',13)+' المتجر · '+SHOP.length+' مقتنى عام</div>'+groups.map(function(g){
var items=SHOP.filter(function(x){return x.kind===g[0];});if(!items.length)return '';
return '<div class="sect" style="margin-top:6px">'+ic(items[0].icon,12)+' '+g[1]+'<span class="n">'+items.length+'</span></div><div class="shopg">'+items.map(function(it){
var c=CMAP[it.cur],rq=reqMet(it.req),rc=RAR[it.rarity].c,ow=invFind(it.id);
return '<div class="item '+it.rarity+(rq.ok?'':' locked')+'" style="--bc:'+it.color+'"><span class="rar" style="background:'+rc+'22;color:'+rc+';border:1px solid '+rc+'55">'+RAR[it.rarity].n+'</span><span style="display:grid;place-items:center;height:44px;color:'+it.color+';margin-top:8px">'+(it.kind==='frame'?avatarHTML(38,{frame:it,aura:null}):ic(it.icon,28))+'</span><b>'+it.n+'</b><div class="ds">'+it.desc+'</div>'+(rq.ok?'':'<div class="rq">'+ic('lock',10)+' '+rq.text+'</div>')+'<div class="price" style="color:'+c.c+'">'+ic('gem',12)+' '+it.cost+' '+c.n+'</div><button class="btn cy sm w" data-buy="'+it.id+'"'+((!rq.ok||(S.rewards.cur[it.cur]||0)<it.cost)?' disabled':'')+'>'+(ow&&ow.qty>0?'اشترِ مجدداً ×'+ow.qty:'اشترِ')+'</button></div>';}).join('')+'</div>';}).join('');}
if(tab==='inv'){var inv=S.rewards.inv.filter(function(x){return x.qty>0;}),rare=inv.filter(function(x){return RO[x.rarity||'common']>=4;}),eq=S.settings.eq;
return '<div class="sect">'+ic('grid',13)+' المخزون · '+inv.length+' غرض</div><div class="tiles">'+(inv.map(function(x){
var it=shopFind(x.id)||{},rc=RAR[x.rarity||'common'].c;
var eqable=['frame','aura','banner','nameplate','trail','title'].indexOf(x.kind)>=0;
var on=eqable&&(x.kind==='title'?S.profile.title===it.title:eq[x.kind]===x.id);
return '<div class="tile'+(RO[x.rarity||'common']>=5?' ultra':'')+'" style="border-color:'+rc+'55"><span class="bn" style="color:'+rc+'">×'+x.qty+'</span><span style="display:grid;place-items:center;height:38px;color:'+x.color+'">'+(x.kind==='frame'?avatarHTML(34,{frame:it,aura:null}):ic(x.icon||'gem',26))+'</span><b>'+esc(x.name)+'</b><i style="color:'+rc+'">'+KINDN[x.kind]+' · '+RAR[x.rarity||'common'].n+'</i>'+(x.kind==='boost'?'<button class="btn cy xs w" data-use="'+x.id+'" style="margin-top:5px">فعّل ×'+(it.mult||2)+'</button>':'')+(eqable?'<button class="btn '+(on?'cy':'gh')+' xs w" data-equip="'+x.id+'" style="margin-top:5px">'+(on?'مُفعّل ✓':'تفعيل')+'</button>':'')+'</div>';}).join('')||'<div class="empty">المخزون فارغ</div>')+'</div><div class="kv" style="margin-top:9px"><span class="k"><b>شعلات التجميد</b><i>تحمي سلسلة الالتزام</i></span><span class="rw" style="color:var(--electric)">'+ic('snow',12)+' '+(S.meta.freezes||0)+'</span></div>'+(S.meta.boost>1?'<div class="kv" style="border-color:rgba(255,179,71,.45)"><span class="k"><b style="color:var(--amber)">مضاعف XP ×'+S.meta.boost+' جاهز</b></span>'+ic('bolt',16)+'</div>':'')+'<div class="sect">'+ic('crown',13)+' قاعة المقتنيات النادرة</div><div class="tiles">'+(rare.map(function(x){var rc=RAR[x.rarity].c;
return '<div class="tile ultra" style="border-color:'+rc+'66"><span style="display:grid;place-items:center;height:42px;color:'+x.color+'">'+ic(x.icon||'crown',28)+'</span><b style="color:'+rc+'">'+esc(x.name)+'</b><i>'+RAR[x.rarity].n+'</i></div>';}).join('')||'<div class="empty">لا مقتنيات نادرة بعد</div>')+'</div>';}
var cur=r.shield,last=SHIELDS.length-1,next=cur<last?SHIELDS[cur+1].th:SHIELDS[last].th,prev=SHIELDS[cur].th;
var p=cur>=last?1:clamp((r.bs-prev)/(next-prev),0,1);
var ms=misState(),ready=0;Object.keys(ms).forEach(function(k){ms[k].forEach(function(m){if(m.done&&!m.claimed)ready++;});});
var keys=weekKeys(),tot=keys.reduce(function(a,k){return a+dayMin(k);},0),act=keys.filter(activeDay).length;
var se=series(),up=se.filter(function(x){return x.t.state==='up';}).length,dn=se.filter(function(x){return x.t.state==='down';}).length;
var c=S.meta.counters;
return '<div class="vhero"><span>'+shieldSVG(cur,82,false,true)+'</span><span style="flex:1;min-width:0"><span class="lg2">'+SHIELDS[cur].name+'</span><div class="sb">'+num(r.xp)+' XP · المستوى '+li.level+' · '+(S.profile.title||r.title)+'</div><div class="bb"><span style="width:'+Math.round(p*100)+'%"></span></div><div class="sb" style="margin-top:4px">'+(cur>=last?'أعلى درع — خالد!':'بقي '+(next-r.bs)+' يوم للدرع '+SHIELDS[cur+1].name)+'</div></span></div><div class="curg">'+CUR.map(function(x){return '<div class="curc" style="background:linear-gradient(150deg,'+tint(x.c,.2)+','+shade(x.c,.35)+')">'+gemSVG('#04091A',32)+'<b>'+num(S.rewards.cur[x.id]||0)+'</b><i>'+x.n+'</i></div>';}).join('')+'</div><div class="sect">'+ic('pulse',13)+' الأسبوع المحدد ('+weekLabel()+')</div><div class="stats"><div class="stat"><b>'+hrs(tot)+'</b><i>زمن الأسبوع</i></div><div class="stat"><b>'+act+'/7</b><i>أيام نشطة</i></div><div class="stat"><b style="color:var(--ok)">'+up+'</b><i>في تقدّم</i></div><div class="stat"><b style="color:var(--danger)">'+dn+'</b><i>في تراجع</i></div><div class="stat"><b>'+num(r.vals.squares)+'</b><i>مربع مسجّل</i></div><div class="stat"><b>'+r.vals.sessions+'</b><i>جلسة تركيز</i></div></div><div class="sect">'+ic('trophy',13)+' إنجازات عامة</div><div class="stats"><div class="stat"><b>'+c.missions+'</b><i>مهام منجزة</i></div><div class="stat"><b>'+c.chests+'</b><i>صناديق مفتوحة</i></div><div class="stat"><b>'+c.bought+'</b><i>مشتريات</i></div><div class="stat"><b>'+num(c.gemsLife)+'</b><i>جواهر مجموعة</i></div><div class="stat"><b>'+cardsOwned()+'</b><i>بطاقات مقتناة</i></div><div class="stat"><b>'+collectedCount()+'</b><i>مقتنى مجموع</i></div></div>'+(ready?'<div class="kv" style="border-color:rgba(255,179,71,.45)"><span class="k"><b style="color:var(--amber)">'+ready+' مهمة جاهزة للاستلام</b></span><button class="btn gd sm" data-close-vault>اذهب</button></div>':'')+'<div class="sect">'+ic('shield',13)+' قاعة الدروع</div><div class="tiles">'+SHIELDS.map(function(s,i){return '<div class="tile'+(i<=r.shield?'':' lock')+(s.ultra&&i<=r.shield?' ultra':'')+'">'+shieldSVG(i,44,i>r.shield,false)+'<b>'+s.name+'</b><i>'+s.th+' يوم</i></div>';}).join('')+'</div>';}
function paintVault(){var m=ui.modal;if(!m)return;var b=m.querySelector('#vB');if(b)b.innerHTML=vaultBody(ui.vault);
$$('.tab',m).forEach(function(t){t.classList.toggle('on',t.dataset.vt===ui.vault);});}
function openVault(tab){ui.vault=tab||'overview';
var m=modal('<div class="mh"><span class="chip" style="color:var(--amber)">'+ic('crown',14)+'</span><h3>خزينة المكافآت</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="tabs">'+VT.map(function(t){return '<button class="tab" data-vt="'+t[0]+'">'+ic(t[2],12)+' '+t[1]+'</button>';}).join('')+'</div><div class="mbody" id="vB"></div>',true);
paintVault();
m.addEventListener('click',function(e){
if(e.target.closest('[data-x]')){closeModal();return;}
var t=e.target.closest('[data-vt]');if(t){ui.vault=t.dataset.vt;paintVault();return;}
var g=e.target.closest('[data-goto]');if(g){ui.vault=g.dataset.goto;paintVault();return;}
var md=e.target.closest('[data-modes]');if(md){var id=md.dataset.modes;closeModal();modesModal(id);return;}
var ch=e.target.closest('[data-chest]');if(ch){openChest(ch.dataset.chest);paintVault();return;}
var b=e.target.closest('[data-buy]');if(b){buyItem(b.dataset.buy);paintVault();return;}
var u=e.target.closest('[data-use]');if(u){var it=shopFind(u.dataset.use);
var f=invFind(u.dataset.use);if(f&&f.qty>0){f.qty--;S.meta.boost=(it&&it.mult)||2;save();render();paintVault();chime('claim');toast('⚡ مضاعف XP ×'+S.meta.boost+' جاهز','ok');}return;}
var eq=e.target.closest('[data-equip]');if(eq){var it2=shopFind(eq.dataset.equip);
if(it2){if(it2.kind==='title')S.profile.title=(S.profile.title===it2.title)?null:it2.title;
else if(['frame','aura','banner','nameplate','trail'].indexOf(it2.kind)>=0)S.settings.eq[it2.kind]=(S.settings.eq[it2.kind]===it2.id)?null:it2.id;
save();renderTop();paintVault();chime('tap');}return;}
var et=e.target.closest('[data-eqt]');if(et){S.profile.title=et.dataset.eqt;save();renderTop();paintVault();chime('tap');toast('فُعّل لقب '+et.dataset.eqt,'info');return;}
if(e.target.closest('[data-close-vault]')){closeModal();$('#hero').scrollIntoView({block:'center'});}});}
function rollRar(bias){var w=RK.map(function(k,i){return RAR[k].w*(1+bias*i*.55);}),tot=w.reduce(function(a,b){return a+b;},0),r=Math.random()*tot;
for(var i=0;i<RK.length;i++){r-=w[i];if(r<=0)return RK[i];}return RK[0];}
function grantCard(rar){var pool=CARDS.filter(function(c){return c.r===rar;});
var card=pool[Math.floor(Math.random()*pool.length)]||CARDS[0];
S.rewards.cards[card.id]=(S.rewards.cards[card.id]||0)+1;return card;}
function openChest(id){var ch=null;CHESTS.forEach(function(c){if(c.id===id)ch=c;});if(!ch)return;
var rq=reqMet(ch.req);if(!rq.ok){toast(rq.text,'warn');return;}
if((S.rewards.cur.gem||0)<ch.cost){toast('جواهر غير كافية','warn');return;}
S.rewards.cur.gem-=ch.cost;var got=[];
for(var i=0;i<ch.rolls;i++){if(Math.random()<.55){var card=grantCard(rollRar(ch.bias));got.push({kind:'card',card:card});}
else{var c=CUR[Math.min(3,Math.floor(Math.random()*(2+ch.bias)))],n=(1+Math.floor(Math.random()*(2+ch.bias)))*(1+Math.floor(ch.bias));grant(c.id,n);got.push({kind:'cur',cur:c,n:n});}}
addXP('chest',ch.id,10*ch.rolls,'فتح '+ch.n);S.meta.counters.chests++;ui.lastChest={ch:ch,got:got};
save();render();confetti();chime('chest');toast('📦 '+ch.n+' — '+got.length+' مكافآت','ok');}
function buyItem(id){var it=shopFind(id);if(!it)return;
var rq=reqMet(it.req);if(!rq.ok){toast(rq.text,'warn');return;}
if((S.rewards.cur[it.cur]||0)<it.cost){toast(CMAP[it.cur].n+' غير كافية','warn');return;}
S.rewards.cur[it.cur]-=it.cost;var msg='🛍 اشتريت '+it.n;
if(it.kind==='freeze')S.meta.freezes=(S.meta.freezes||0)+(it.qty||1);
else if(it.kind==='title'){if(S.rewards.titles.indexOf(it.title)<0)S.rewards.titles.push(it.title);invAdd(it);if(!S.profile.title)S.profile.title=it.title;msg='🏷 لقب جديد: '+it.title;}
else if(it.kind==='pack'){var card=grantCard(it.packRarity);msg='🎴 بطاقة جديدة: '+card.n+' ('+RAR[card.r].n+')';}
else{invAdd(it);if(['frame','aura','banner','nameplate','trail'].indexOf(it.kind)>=0&&!S.settings.eq[it.kind]){S.settings.eq[it.kind]=it.id;msg='✨ '+it.n+' — مُفعّل على ملفك';}}
S.meta.counters.bought++;addXP('shop',it.id,5,'شراء: '+it.n);save();render();chime(RO[it.rarity]>=4?'level':'buy');confetti();toast(msg,'ok');}
function claimMission(key){var ms=misState(),f=null;
Object.keys(ms).forEach(function(k){ms[k].forEach(function(m){if(m.key===key)f=m;});});
if(!f||!f.done||f.claimed)return;
S.claimed.push(key);if(S.claimed.length>800)S.claimed=S.claimed.slice(-800);
if(f.rw.xp)addXP('mission',f.id,f.rw.xp,'مهمة: '+f.n);
grantAll(f.rw);S.meta.counters.missions++;save();render();confetti();chime('claim');toast('🎁 '+f.n+' — '+rwText(f.rw),'ok');}
function checkUnlocks(){var r=computeR(),seen=S.meta.seen,msgs=[],ch=false;
if(r.shield>(seen.shield==null?-1:seen.shield)){msgs.push('درع '+SHIELDS[r.shield].name);seen.shield=r.shield;ch=true;
if(S.rewards.shields.indexOf(r.shield)<0)S.rewards.shields.push(r.shield);}
if(r.level>(seen.level||1)){msgs.push('المستوى '+r.level+' · '+r.title);seen.level=r.level;ch=true;
if(S.rewards.titles.indexOf(r.title)<0)S.rewards.titles.push(r.title);}
r.badges.forEach(function(b){var p=seen.badges[b.id]||0;
if(b.tier>p){msgs.push(b.n+' · م'+b.tier);seen.badges[b.id]=b.tier;ch=true;S.rewards.badges[b.id]=b.tier;}});
if(ch){save();confetti();chime('level');toast('🏅 '+msgs.slice(0,2).join(' · ')+(msgs.length>2?' +'+(msgs.length-2):''),'ok');}}
