/* ==========================================================================
   LEARN OS — Markdown, resources, goals, freezes, timer modes, SM-2, tasks, Ctrl+K & persistence
   ========================================================================== */
'use strict';
/* ================= إضافات v24.1 ================= */
var ORIG_TITLE=document.title,BREAK_SHORT=300,BREAK_LONG=900;
function fixResources(a){return (Array.isArray(a)?a:[]).filter(function(r){return r&&typeof r==='object'&&(r.title||r.url);}).map(function(r){return{title:String(r.title||'رابط'),url:String(r.url||'')};});}
function safeUrl(u){var s=String(u||'').trim();if(/^https?:\/\//i.test(s))return s;return '';}
function mdSafe(src){
  var raw=esc(String(src||''));
  var lines=raw.split(/\r?\n/),out=[],inUl=false;
  function closeUl(){if(inUl){out.push('</ul>');inUl=false;}}
  function inline(t){
    t=t.replace(/`([^`]+)`/g,'<code>$1</code>');
    t=t.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
    t=t.replace(/\*([^*]+)\*/g,'<em>$1</em>');
    t=t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return t;
  }
  lines.forEach(function(line){
    var hm=line.match(/^(#{1,3})\s+(.*)$/);
    if(hm){closeUl();var lv=hm[1].length;out.push('<h'+lv+'>'+inline(hm[2])+'</h'+lv+'>');return;}
    var cm=line.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
    if(cm){closeUl();var ck=cm[1]!==' ';out.push('<div class="chk"><input type="checkbox" disabled'+(ck?' checked':'')+'><span>'+inline(cm[2])+'</span></div>');return;}
    var lm=line.match(/^[-*]\s+(.*)$/);
    if(lm){if(!inUl){out.push('<ul>');inUl=true;}out.push('<li>'+inline(lm[1])+'</li>');return;}
    closeUl();
    if(!line.trim()){out.push('<div style="height:6px"></div>');return;}
    out.push('<p>'+inline(line)+'</p>');
  });
  closeUl();
  return out.join('');
}
function resBoxHTML(obj){
  var list=fixResources(obj.resources);
  var rows=list.map(function(r,i){var u=safeUrl(r.url);return '<div class="resrow">'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer" title="'+esc(u)+'">'+esc(r.title)+'</a>':'<span style="flex:1">'+esc(r.title)+'</span>')+'<button class="ib" data-rdel="'+i+'" style="width:19px;height:19px;color:var(--danger)" title="حذف">'+ic('trash',10)+'</button></div>';}).join('');
  return '<div class="resbox"><div class="rh">'+ic('globe',11)+' المصادر والروابط ('+list.length+')</div>'+(rows?'<div class="reslist">'+rows+'</div>':'')+'<div class="resadd"><input class="inp" id="rsT" placeholder="عنوان" maxlength="40"><input class="inp" id="rsU" placeholder="https://…" maxlength="220"><button class="btn cy xs" data-radd>'+ic('plus',11)+'</button></div></div>';
}
function subMatchInfo(b,q,vb){
  vb=vb||VOCAB.academic;
  if(!q)return null;
  if(b.name.toLowerCase().indexOf(q)>=0)return{where:'اسم',snip:''};
  for(var i=0;i<b.chapters.length;i++){
    var c=b.chapters[i];
    if(c.name.toLowerCase().indexOf(q)>=0)return{where:vb.ch,snip:c.name};
    if(c.notes&&c.notes.toLowerCase().indexOf(q)>=0)return{where:'ملاحظة',snip:c.notes.slice(0,90)};
    var cr=fixResources(c.resources);
    for(var r1=0;r1<cr.length;r1++){if((cr[r1].title+' '+cr[r1].url).toLowerCase().indexOf(q)>=0)return{where:'مصدر',snip:cr[r1].title};}
    for(var j=0;j<c.lessons.length;j++){
      var l=c.lessons[j];
      if(l.name.toLowerCase().indexOf(q)>=0)return{where:vb.le,snip:l.name};
      if(l.notes&&l.notes.toLowerCase().indexOf(q)>=0)return{where:'ملاحظة',snip:l.notes.slice(0,90)};
      var lr=fixResources(l.resources);
      for(var r2=0;r2<lr.length;r2++){if((lr[r2].title+' '+lr[r2].url).toLowerCase().indexOf(q)>=0)return{where:'مصدر',snip:lr[r2].title};}
    }
  }
  return null;
}
function spaceGoalsHTML(sp){
  var g=sp.goals||{daily:60,weekly:360};
  var t=dk(new Date()),dMin=0,wMin=0,wk=weekKeys();
  sp.items.forEach(function(b){dMin+=filled(t,b)*15;wk.forEach(function(k){wMin+=filled(k,b)*15;});});
  var dp=g.daily?Math.min(100,Math.round(dMin/g.daily*100)):0;
  var wp=g.weekly?Math.min(100,Math.round(wMin/g.weekly*100)):0;
  return '<div class="spgoals" style="--c:'+sp.color+'"><div class="spg">هدف اليوم: <b>'+dur(dMin)+' / '+dur(g.daily)+'</b> ('+dp+'%)<div class="spgb"><span style="width:'+dp+'%"></span></div></div><div class="spg">هدف الأسبوع: <b>'+hrs(wMin)+' / '+hrs(g.weekly)+'</b> ('+wp+'%)<div class="spgb"><span style="width:'+wp+'%"></span></div></div></div>';
}
/* ---- Streak freezes ---- */
function frozenSet(){var o={};(S.meta.frozenDays||[]).forEach(function(k){o[k]=1;});return o;}
function ensureFreezesApplied(){
  if(!S||!S.meta)return;
  if(!Array.isArray(S.meta.frozenDays))S.meta.frozenDays=[];
  var avail=Math.max(0,Math.floor(+S.meta.freezes||0));
  if(avail<=0)return;
  var committed=Object.keys(S.days).filter(commitDay).sort();
  if(!committed.length)return;
  var earliest=committed[0],fset=frozenSet(),d=addD(new Date(),-1),changed=false;
  for(var i=0;i<60&&avail>0;i++){
    var k=dk(d);
    if(k<earliest)break;
    if(commitDay(k)||fset[k]){d=addD(d,-1);continue;}
    S.meta.frozenDays.push(k);fset[k]=1;avail--;changed=true;
    d=addD(d,-1);
  }
  if(changed){S.meta.freezes=avail;if(S.meta.frozenDays.length>365)S.meta.frozenDays=S.meta.frozenDays.slice(-365);save();}
}
function streakScan(){
  var fset=frozenSet();
  function ok(k){return commitDay(k)||!!fset[k];}
  var allKeys={};
  Object.keys(S.days).forEach(function(k){if(commitDay(k))allKeys[k]=1;});
  (S.meta.frozenDays||[]).forEach(function(k){allKeys[k]=1;});
  var sorted=Object.keys(allKeys).sort();
  var best=0,c=0,prev=null,hasReal=false;
  sorted.forEach(function(k){
    if(prev&&dk(addD(pd(prev),1))===k){c++;}else{c=1;hasReal=false;}
    if(commitDay(k))hasReal=true;
    if(hasReal&&c>best)best=c;
    prev=k;
  });
  var cur=0,d=new Date();
  if(!commitDay(dk(d)))d=addD(d,-1);
  while(ok(dk(d))){cur++;d=addD(d,-1);if(cur>3650)break;}
  return{cur:cur,best:best};
}
/* ---- XP stamp & anti-inflation clear ---- */
function stampSq(k,id,idx,xp){var v=slotAt(k,id,idx);if(v)v.xa=Math.max(0,+xp||0);}
function clearSq(k,id,idx){
  var v=slotAt(k,id,idx);if(!v)return;
  if(v.xa>0){
    var tot=xpTotal(),ded=Math.min(v.xa,tot);
    if(ded>0)S.xp.push({id:uid('xp'),type:'adjust',src:id,amount:-ded,reason:'تسوية: مسح مربع',at:Date.now()});
  }
  setSlot(k,id,idx,null);
}
/* ---- Timer helpers ---- */
function tStartRun(){
  var t=ui.timer;if(!findSub(t.sub)){toast('اختر عنصراً أولاً','warn');return;}
  t.run=true;
  if(t.kind==='stop'){t.startedAt=Date.now()-(t.elapsed||0)*1000;}
  else{t.endAt=Date.now()+t.rem*1000;}
  saveTimerState();renderTimer();timerTick();
}
function tPauseRun(){
  var t=ui.timer;if(!t.run)return;
  if(t.kind==='stop')t.elapsed=Math.max(0,Math.floor((Date.now()-t.startedAt)/1000));
  else t.rem=Math.max(0,Math.ceil((t.endAt-Date.now())/1000));
  t.run=false;t.endAt=0;document.title=ORIG_TITLE;saveTimerState();renderTimer();
}
function tResetRun(){
  var t=ui.timer;t.run=false;t.endAt=0;document.title=ORIG_TITLE;
  if(t.kind==='stop'){t.elapsed=0;t.startedAt=0;}
  else{t.rem=t.total;if(t.kind==='pomo'){t.phase='focus';t.cycle=1;}}
  saveTimerState();renderTimer();
}
function pomoAdvance(){
  var t=ui.timer;t.run=false;document.title=ORIG_TITLE;
  if(t.phase==='focus'){
    var isLong=t.cycle>=t.cycles;
    t.phase='break';t.total=isLong?BREAK_LONG:BREAK_SHORT;t.rem=t.total;
    toast(isLong?'🎉 انتهت جميع الدورات — استراحة طويلة 15د':'☕ وقت الاستراحة القصيرة 5د','ok',{ms:4500});
  }else{
    t.phase='focus';t.cycle=t.cycle>=t.cycles?1:t.cycle+1;
    t.total=t.focusLen||t.mins*60;t.rem=t.total;
    toast('🎯 عودة للتركيز · دورة '+t.cycle+'/'+t.cycles,'info',{ms:3500});
  }
  renderTimer();
}
function notifyDone(title,body){
  if(!S.meta.notif||!('Notification' in window)||Notification.permission!=='granted')return;
  try{new Notification(title,{body:body});}catch(e){}
}
function toggleNotif(){
  if(!('Notification' in window)){toast('الإشعارات غير مدعومة في هذا المتصفح','warn');return;}
  if(S.meta.notif&&Notification.permission==='granted'){S.meta.notif=false;save();renderTimer();toast('أُوقفت الإشعارات','info');return;}
  if(Notification.permission==='granted'){S.meta.notif=true;save();renderTimer();toast('فُعّلت إشعارات المؤقّت','ok');return;}
  Notification.requestPermission().then(function(p){
    S.meta.notif=(p==='granted');save();renderTimer();
    toast(p==='granted'?'فُعّلت الإشعارات':'رُفض إذن الإشعارات',p==='granted'?'ok':'warn');
  }).catch(function(){});
}
/* ---- Chart range helpers ---- */
function rangeCount(){return ui.range==='quarter'?90:ui.range==='month'?30:7;}
function chartDays(){
  if(ui.range==='week')return weekDays();
  var n=rangeCount(),o=[],now=new Date();
  for(var i=n-1;i>=0;i--)o.push(addD(now,-i));
  return o;
}
function chartKeys(){return chartDays().map(dk);}
function chartPrevKeys(){
  if(ui.range==='week')return prevKeys();
  var n=rangeCount(),o=[],now=new Date();
  for(var i=n*2-1;i>=n;i--)o.push(dk(addD(now,-i)));
  return o;
}
function chartLabel(){
  if(ui.range==='week')return weekLabel();
  var ds=chartDays();
  return NF.dm.format(ds[0])+' – '+NF.dm.format(ds[ds.length-1]);
}
function masteryInfo(sub){
  var total=sub.chapters.length,mastered=0,sum=0;
  sub.chapters.forEach(function(c){if(c.mastery!=null){sum+=c.mastery;if(c.mastery>=4)mastered++;}});
  return{total:total,mastered:mastered,pct:total?Math.round(sum/(total*4)*100):0};
}
/* ---- CSV & Backup reminder ---- */
function csvEsc(v){var s=String(v==null?'':v).replace(/"/g,'""');return /[",\n\r]/.test(s)?'"'+s+'"':s;}
function csvBlob(text){return new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8;'});}
function daysCSV(){
  var lines=['date,space,subject,mode,minutes,chapter,lesson'];
  Object.keys(S.days).sort().forEach(function(k){
    allSubs().forEach(function(x){
      var a=slots(k,x.sub.id);
      a.forEach(function(v){
        if(!v)return;
        var m=modeOf(x.sp,v.t),c=findCh(x.sub,v.ch),l=findLe(x.sub,c,v.ls);
        lines.push([k,x.sp.name,x.sub.name,m.name,15,c?c.name:'',l?l.name:''].map(csvEsc).join(','));
      });
    });
  });
  return lines.join('\r\n');
}
function sessionsCSV(){
  var lines=['date,space,subject,mode,kind,minutes,chapter,lesson'];
  S.sessions.forEach(function(se){
    var f=findSub(se.sub);
    var spN=f?f.sp.name:'',subN=f?f.sub.name:'',mN=f?modeOf(f.sp,se.mode).name:'';
    var c=f?findCh(f.sub,se.ch):null,l=f?findLe(f.sub,c,se.ls):null;
    lines.push([dk(new Date(se.at)),spN,subN,mN,se.kind||'down',se.minutes||0,c?c.name:'',l?l.name:''].map(csvEsc).join(','));
  });
  return lines.join('\r\n');
}
function maybeBackupNudge(){
  if(!S.spaces.length)return;
  var now=Date.now(),WEEK=7*86400000;
  var ref=Math.max(S.meta.lastBackupAt||0,S.meta.backupNudgeAt||0);
  if(!ref){S.meta.backupNudgeAt=now;save();return;}
  if(now-ref>=WEEK){
    S.meta.backupNudgeAt=now;save();
    toast('مرّ أكثر من 7 أيام على آخر نسخة احتياطية — احفظ نسخة من بياناتك','info',{ms:8000,action:{label:'تصدير JSON',fn:function(){doExport('json');}}});
  }
}
/* ---- SM-2 Spaced Repetition / Flashcards ---- */
function dueCards(){var t=dk(new Date());return (S.flashcards||[]).filter(function(c){return !c.due||c.due<=t;});}
function openTasksCount(){return (S.tasks||[]).filter(function(t){return !t.done;}).length;}
function updateNavBadges(){
  var rb=$('#revBtn'),tb=$('#taskBtn');
  if(rb){var dc=dueCards().length;var r1=rb.querySelector('.bdg');if(r1)r1.textContent=dc?String(dc):'';}
  if(tb){var tc=openTasksCount();var t1=tb.querySelector('.bdg');if(t1)t1.textContent=tc?String(tc):'';}
}
function sm2Grade(card,q){
  // q: 0=again, 3=hard, 4=good, 5=easy
  if(q<3){card.reps=0;card.interval=1;}
  else{
    if(card.reps===0)card.interval=1;
    else if(card.reps===1)card.interval=6;
    else card.interval=Math.max(1,Math.round(card.interval*card.ease));
    if(q===3)card.interval=Math.max(1,Math.round(card.interval*0.8));
    if(q===5)card.interval=Math.max(2,Math.round(card.interval*1.3));
    card.reps++;
  }
  card.ease=Math.max(1.3,Math.round((card.ease+(0.1-(5-q)*(0.08+(5-q)*0.02)))*100)/100);
  card.last=Date.now();
  card.due=dk(addD(new Date(),card.interval));
}
function weakNodes(){
  var out=[];
  allSubs().forEach(function(x){
    x.sub.chapters.forEach(function(c){
      if(c.mastery===0||c.mastery===1){
        var st=studyStats(x.sub,c,null);
        out.push({sp:x.sp,sub:x.sub,ch:c,le:null,mastery:c.mastery,last:st.last||''});
      }
      c.lessons.forEach(function(l){
        if(l.mastery===0||l.mastery===1){
          var st2=studyStats(x.sub,c,l);
          out.push({sp:x.sp,sub:x.sub,ch:c,le:l,mastery:l.mastery,last:st2.last||''});
        }
      });
    });
  });
  return out.sort(function(a,b){if(a.mastery!==b.mastery)return a.mastery-b.mastery;return a.last.localeCompare(b.last);});
}
function reviewModal(tab){
  ui.revTab=tab||ui.revTab||'due';ui.revFlip=false;
  var m=modal('<div class="mh"><span class="chip" style="color:var(--violet)">'+ic('brain',14)+'</span><h3>المراجعة المتباعدة (SM-2)</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="tabs"><button class="tab" data-rt="due">المستحقة اليوم</button><button class="tab" data-rt="weak">فصول/دروس للمراجعة</button><button class="tab" data-rt="all">كل البطاقات</button><button class="tab" data-rt="add">إضافة بطاقة</button></div><div class="mbody" id="rvB"></div>',true);
  function paint(){
    $$('.tab',m).forEach(function(t){t.classList.toggle('on',t.dataset.rt===ui.revTab);});
    var b=m.querySelector('#rvB');
    if(ui.revTab==='due'){
      var dues=dueCards();
      if(!dues.length){b.innerHTML='<div class="empty">🎉 لا بطاقات مستحقة الآن — أضف بطاقات جديدة أو راجع الفصول الضعيفة!</div>';return;}
      var c=dues[0];var fs=c.subId?findSub(c.subId):null;
      b.innerHTML='<div style="display:flex;justify-content:space-between;font-size:10px;color:var(--ink3)"><span>متبقي: <b style="color:var(--amber)">'+dues.length+'</b></span><span>'+(fs?esc(fs.sub.name):'عام')+' · معامل '+c.ease+'</span></div>'+
        '<div class="fccard" data-flip><div class="fq">'+esc(c.front)+'</div>'+(ui.revFlip?'<div class="fa">'+esc(c.back)+'</div>':'<div style="font-size:9.5px;color:var(--ink3)">انقر لإظهار الإجابة</div>')+'</div>'+
        (ui.revFlip?'<div class="fcgrades"><button class="btn dg sm" data-g="0">مجدداً</button><button class="btn gh sm" data-g="3">صعب</button><button class="btn cy sm" data-g="4">جيد</button><button class="btn gd sm" data-g="5">سهل</button></div>':'<button class="btn cy sm w" data-flip>إظهار الإجابة</button>');
      return;
    }
    if(ui.revTab==='weak'){
      var wk=weakNodes();
      b.innerHTML=wk.length?wk.map(function(w){var obj=w.le||w.ch;return '<div class="kv"><span class="dot" style="color:'+MAST[w.mastery].c+'"></span><span class="k"><b>'+esc(obj.name)+'</b><i>'+esc(w.sub.name)+(w.le?' · '+esc(w.ch.name):'')+' · '+MAST[w.mastery].l+(w.last?' · آخر دراسة '+NF.md.format(pd(w.last)):' · لم تُدرس بعد')+'</i></span><button class="btn cy xs" data-jmp="'+w.sp.id+'|'+w.sub.id+'|'+w.ch.id+'">فتح</button></div>';}).join(''):'<div class="empty">لا فصول أو دروس حرجة أو ضعيفة حالياً ✨</div>';
      return;
    }
    if(ui.revTab==='all'){
      var all=S.flashcards||[];
      b.innerHTML=all.length?'<div class="ledger">'+all.map(function(c){var fs=c.subId?findSub(c.subId):null;return '<div class="lrow"><span class="rs"><b>'+esc(cut(c.front,52))+'</b><i>'+(fs?esc(fs.sub.name)+' · ':'')+'استحقاق '+c.due+' · تكرار '+c.reps+' · فاصل '+c.interval+' يوم</i></span><button class="ib" data-fcdel="'+c.id+'" style="width:24px;height:24px;color:var(--danger)">'+ic('trash',11)+'</button></div>';}).join('')+'</div>':'<div class="empty">لا بطاقات بعد — أضف أول بطاقة من تبويب «إضافة بطاقة».</div>';
      return;
    }
    var subOpts='<option value="">— عام —</option>'+allSubs().map(function(x){return '<option value="'+x.sub.id+'">'+esc(x.sp.name+' / '+x.sub.name)+'</option>';}).join('');
    b.innerHTML='<div class="fld"><label>المادة (اختياري)</label><select class="sel" id="fcSub">'+subOpts+'</select></div><div class="fld"><label>السؤال / الوجه الأمامي</label><textarea class="ta" id="fcF" style="min-height:70px" placeholder="اكتب السؤال أو المفهوم…"></textarea></div><div class="fld"><label>الإجابة / الوجه الخلفي</label><textarea class="ta" id="fcB" style="min-height:70px" placeholder="اكتب الإجابة باختصار…"></textarea></div><button class="btn cy sm" data-fcadd>'+ic('plus',12)+' إضافة البطاقة</button>';
  }
  paint();
  m.addEventListener('click',function(e){
    if(e.target.closest('[data-x]')){closeModal();return;}
    var rt=e.target.closest('[data-rt]');if(rt){ui.revTab=rt.dataset.rt;ui.revFlip=false;paint();return;}
    if(e.target.closest('[data-flip]')){ui.revFlip=!ui.revFlip;paint();return;}
    var g=e.target.closest('[data-g]');
    if(g){var dues=dueCards();if(!dues.length)return;var c=dues[0];sm2Grade(c,+g.dataset.g);if(+g.dataset.g>=3)addXP('review',c.id,4,'مراجعة بطاقة SM-2');ui.revFlip=false;save();renderTop();paint();chime('log');return;}
    var dl=e.target.closest('[data-fcdel]');
    if(dl){S.flashcards=S.flashcards.filter(function(x){return x.id!==dl.dataset.fcdel;});save();renderTop();paint();return;}
    if(e.target.closest('[data-fcadd]')){
      var fr=m.querySelector('#fcF').value.trim(),bk=m.querySelector('#fcB').value.trim(),sid=m.querySelector('#fcSub').value||null;
      if(!fr||!bk){toast('اكتب السؤال والإجابة','warn');return;}
      S.flashcards.push({id:uid('fc'),subId:sid,chId:null,front:fr,back:bk,ease:2.5,interval:0,reps:0,due:dk(new Date()),last:0});
      m.querySelector('#fcF').value='';m.querySelector('#fcB').value='';save();renderTop();toast('أُضيفت البطاقة للمراجعة اليوم','ok');return;
    }
    var jm=e.target.closest('[data-jmp]');
    if(jm){var a=jm.dataset.jmp.split('|');ui.openS[a[0]]=true;ui.openU[a[1]]=true;ui.openC[a[2]]=true;closeModal();renderSide();toast('فُتح العنصر في الشريط الجانبي','info',{ms:2200});}
  });
}
/* ---- Lightweight Daily Tasks ---- */
function tasksModal(){
  var spOpts='<option value="">عام</option>'+S.spaces.map(function(s){return '<option value="'+s.id+'">'+esc(s.name)+'</option>';}).join('');
  var m=modal('<div class="mh"><span class="chip" style="color:var(--emerald)">'+ic('check',14)+'</span><h3>المهام اليومية</h3><button class="ib" data-x>'+ic('x',14)+'</button></div><div class="mbody"><div class="g2"><div class="fld"><label>المهمة</label><input class="inp" id="tkN" maxlength="90" placeholder="مثال: حل 5 تمارين تكامل"></div><div class="fld"><label>الاستحقاق (اختياري)</label><input class="inp" id="tkD" type="date"></div></div><div class="g2"><div class="fld"><label>المساحة (اختياري)</label><select class="sel" id="tkSp">'+spOpts+'</select></div><div class="fld"><label>العنصر الفرعي (اختياري)</label><select class="sel" id="tkSub"><option value="">عام</option></select></div></div><button class="btn cy sm w" id="tkAdd">'+ic('plus',12)+' إضافة مهمة</button><div class="seg" id="tkF"><button data-tf="all">الكل</button><button data-tf="open">نشطة</button><button data-tf="done">مكتملة</button></div><div id="tkL" style="display:flex;flex-direction:column;gap:6px;max-height:44vh;overflow:auto"></div></div>',false);
  function fillTkSub(spId){
    var list=[];
    if(spId){S.spaces.forEach(function(s){if(s.id===spId)list=s.items;});}else list=allSubs().map(function(x){return x.sub;});
    m.querySelector('#tkSub').innerHTML='<option value="">عام</option>'+list.map(function(b){return '<option value="'+b.id+'">'+esc(b.name)+'</option>';}).join('');
  }
  fillTkSub('');
  m.querySelector('#tkSp').addEventListener('change',function(e){fillTkSub(e.target.value);});
  function paint(){
    $$('#tkF button',m).forEach(function(b){b.classList.toggle('on',b.dataset.tf===ui.taskFilter);});
    var list=(S.tasks||[]).filter(function(t){if(ui.taskFilter==='open')return !t.done;if(ui.taskFilter==='done')return t.done;return true;});
    m.querySelector('#tkL').innerHTML=list.length?list.map(function(t){
      var sp=null,sb=null;
      if(t.spId)S.spaces.forEach(function(s){if(s.id===t.spId)sp=s;});
      if(t.subId){var f=findSub(t.subId);if(f)sb=f.sub;}
      var tag=sb?(sp?sp.name+' / '+sb.name:sb.name):(sp?sp.name:'');
      return '<div class="tkrow'+(t.done?' done':'')+'" data-tk="'+t.id+'"><button class="tkchk" data-tktog>'+(t.done?ic('check',12):'')+'</button><span class="tkt"><b>'+esc(t.title)+'</b><i>'+(tag?esc(tag)+' · ':'')+(t.due?'استحقاق '+t.due:'بلا موعد')+'</i></span><button class="ib" data-tkdel style="width:24px;height:24px;color:var(--danger)">'+ic('trash',11)+'</button></div>';
    }).join(''):'<div class="empty">لا مهام في هذه القائمة</div>';
  }
  paint();
  function add(){
    var v=m.querySelector('#tkN').value.trim();if(!v){toast('اكتب نص المهمة','warn');return;}
    S.tasks.unshift({id:uid('tk'),title:v,spId:m.querySelector('#tkSp').value||null,subId:m.querySelector('#tkSub').value||null,due:m.querySelector('#tkD').value||'',done:false,createdAt:Date.now()});
    m.querySelector('#tkN').value='';m.querySelector('#tkD').value='';save();renderTop();paint();chime('tap');
  }
  m.addEventListener('click',function(e){
    if(e.target.closest('[data-x]')){closeModal();return;}
    if(e.target.closest('#tkAdd')){add();return;}
    var tf=e.target.closest('[data-tf]');if(tf){ui.taskFilter=tf.dataset.tf;paint();return;}
    var row=e.target.closest('[data-tk]');if(!row)return;
    var id=row.dataset.tk;
    if(e.target.closest('[data-tktog]')){S.tasks.forEach(function(t){if(t.id===id){t.done=!t.done;if(t.done)addXP('task',id,5,'إنجاز مهمة: '+t.title);}});save();renderTop();paint();chime('log');return;}
    if(e.target.closest('[data-tkdel]')){S.tasks=S.tasks.filter(function(t){return t.id!==id;});save();renderTop();paint();}
  });
  m.querySelector('#tkN').addEventListener('keydown',function(e){if(e.key==='Enter')add();});
}
/* ---- New User Welcome Modal ---- */
function welcomeModal(){
  var m=modal('<div class="mh"><span class="chip" style="color:var(--amber)">'+ic('space',15)+'</span><h3>مرحباً بك في LEARN OS</h3></div><div class="mbody"><p style="line-height:1.8">بدأ سجلّك فارغاً وجاهزاً لك. اختر كيف تفضّل الانطلاق:</p></div><div class="mfoot"><button class="btn cy" data-new>'+ic('plus',13)+' ابدأ مساحة جديدة</button><button class="btn vi" data-seed>'+ic('sparkle',13)+' تحميل بيانات تجريبية</button></div>');
  m.addEventListener('click',function(e){
    if(e.target.closest('[data-new]')){closeModal();spaceForm(null);return;}
    if(e.target.closest('[data-seed]')){S=seed();save();closeModal();render();toast('تم تحميل البيانات التجريبية','ok');}
  });
}
/* ---- Command Palette (Ctrl+K) ---- */
function cmdCatalog(){
  var items=[
    {i:'plus',n:'مساحة تعلّم جديدة',d:'إجراء',fn:function(){spaceForm(null);}},
    {i:'brain',n:'المراجعة المتباعدة (SM-2)',d:'نافذة',fn:function(){reviewModal('due');}},
    {i:'check',n:'المهام اليومية',d:'نافذة',fn:function(){tasksModal();}},
    {i:'timer',n:'بدء / متابعة المؤقّت',d:'إجراء',fn:function(){tStartRun();}},
    {i:'hour',n:'إدارة المواعيد والعدّ التنازلي',d:'نافذة',fn:eventsModal},
    {i:'crown',n:'خزينة المكافآت والمتجر',d:'نافذة',fn:function(){openVault('overview');}},
    {i:'user',n:'الملف الشخصي',d:'نافذة',fn:profileModal},
    {i:'gear',n:'الإعدادات',d:'نافذة',fn:settingsModal},
    {i:'down',n:'تصدير نسخة احتياطية JSON',d:'نسخ',fn:function(){doExport('json');}},
    {i:'down',n:'تصدير أرشيف ZIP (JSON + CSV)',d:'نسخ',fn:function(){doExport('zip');}}
  ];
  S.spaces.forEach(function(sp){
    items.push({i:sp.icon||'space',n:sp.name,d:'مساحة',fn:function(){ui.openS[sp.id]=true;renderSide();$('#side').scrollIntoView({block:'nearest'});}});
    sp.items.forEach(function(b){
      items.push({i:b.icon||'book',n:b.name,d:sp.name,fn:function(){ui.openS[sp.id]=true;ui.openU[b.id]=true;ui.timer.sub=b.id;renderSide();renderTimerOpts();renderTimer();}});
      b.chapters.forEach(function(c){
        items.push({i:'layers',n:c.name,d:b.name,fn:function(){ui.openS[sp.id]=true;ui.openU[b.id]=true;ui.openC[c.id]=true;renderSide();}});
      });
    });
  });
  return items;
}
function renderCmd(){
  var q=($('#cmdQ').value||'').trim().toLowerCase();
  var list=cmdCatalog().filter(function(it){return !q||(it.n+' '+it.d).toLowerCase().indexOf(q)>=0;}).slice(0,24);
  ui.cmdItems=list;if(ui.cmdIdx>=list.length)ui.cmdIdx=0;
  $('#cmdList').innerHTML=list.length?list.map(function(it,idx){return '<button class="cmditem'+(idx===ui.cmdIdx?' on':'')+'" data-ci="'+idx+'"><span class="ci">'+ic(it.i,14)+'</span><b>'+esc(it.n)+'</b><i>'+esc(it.d)+'</i></button>';}).join(''):'<div class="empty">لا نتائج مطابقة</div>';
}
function openCmd(){closePop();ui.cmdOpen=true;ui.cmdIdx=0;$('#cmdLayer').hidden=false;$('#cmdQ').value='';renderCmd();setTimeout(function(){$('#cmdQ').focus();},10);}
function closeCmd(){ui.cmdOpen=false;$('#cmdLayer').hidden=true;}
/* ---- Extra event bindings ---- */
function bindExtra(){
  $('#revBtn').innerHTML=ic('brain',15)+'<span class="bdg"></span>';
  $('#taskBtn').innerHTML=ic('check',15)+'<span class="bdg"></span>';
  $('#cmdBtn').innerHTML=ic('compass',15);
  $('#tBell').innerHTML=ic('sparkle',11);
  $('#brushBtn').innerHTML=ic('brush',11)+' فرشاة';
  $('#revBtn').addEventListener('click',function(){reviewModal('due');});
  $('#taskBtn').addEventListener('click',tasksModal);
  $('#cmdBtn').addEventListener('click',openCmd);
  $('#tBell').addEventListener('click',toggleNotif);
  $('#tKind').addEventListener('click',function(e){
    var b=e.target.closest('[data-tk]');if(!b)return;
    var k=b.dataset.tk,t=ui.timer;if(t.kind===k)return;
    t.run=false;t.endAt=0;document.title=ORIG_TITLE;t.kind=k;
    if(k==='pomo'){t.phase='focus';t.cycle=1;t.focusLen=t.mins*60;t.total=t.focusLen;t.rem=t.total;}
    else if(k==='stop'){t.elapsed=0;t.startedAt=0;}
    else{t.total=t.mins*60;t.rem=t.total;}
    renderTimer();chime('tap');
  });
  $('#tCh').addEventListener('change',function(e){ui.timer.ch=e.target.value||null;ui.timer.ls=null;renderTimerOpts();renderTimer();});
  $('#tLs').addEventListener('change',function(e){ui.timer.ls=e.target.value||null;renderTimer();});
  $('#tCyc').addEventListener('change',function(e){ui.timer.cycles=clamp(Math.round(+e.target.value||4),2,8);renderTimer();});
  $('#tEnd').addEventListener('click',function(){if(ui.timer.kind==='stop')timerComplete();});
  $('#rangeSeg').addEventListener('click',function(e){
    var b=e.target.closest('[data-rg]');if(!b)return;
    ui.range=b.dataset.rg;ui.hoverLine=null;ui.track=null;renderCharts(true);chime('tap');
  });
  $('#brushBtn').addEventListener('click',function(){
    ui.brushOn=!ui.brushOn;
    $('#brushBtn').classList.toggle('on',ui.brushOn);
    toast(ui.brushOn?'وضع الفرشاة مفعّل — اسحب فوق المربعات باللمس':'تم إيقاف وضع الفرشاة','info',{ms:2200});
  });
  $('#cmdLayer .cmdscrim').addEventListener('click',closeCmd);
  $('#cmdQ').addEventListener('input',function(){ui.cmdIdx=0;renderCmd();});
  $('#cmdQ').addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){e.preventDefault();ui.cmdIdx=Math.min(ui.cmdItems.length-1,ui.cmdIdx+1);renderCmd();}
    else if(e.key==='ArrowUp'){e.preventDefault();ui.cmdIdx=Math.max(0,ui.cmdIdx-1);renderCmd();}
    else if(e.key==='Enter'){e.preventDefault();var it=ui.cmdItems[ui.cmdIdx];if(it){closeCmd();it.fn();}}
  });
  $('#cmdList').addEventListener('click',function(e){
    var b=e.target.closest('[data-ci]');if(!b)return;
    var it=ui.cmdItems[+b.dataset.ci];if(it){closeCmd();it.fn();}
  });
  updateNavBadges();
}
var TIMER_KEY='learn-os-timer-v24';
function cleanupRefs(spId,subMap,chId){
  subMap=subMap||{};
  if(Array.isArray(S.tasks)){
    S.tasks.forEach(function(t){
      if(spId&&t.spId===spId)t.spId=null;
      if(t.subId&&subMap[t.subId])t.subId=null;
    });
  }
  if(Array.isArray(S.events)){
    S.events.forEach(function(ev){
      if(spId&&ev.spId===spId)ev.spId=null;
      if(ev.subId&&subMap[ev.subId])ev.subId=null;
    });
  }
  if(Array.isArray(S.flashcards)){
    S.flashcards.forEach(function(c){
      if(c.subId&&subMap[c.subId]){c.subId=null;c.chId=null;}
      if(chId&&c.chId===chId)c.chId=null;
    });
  }
}
function saveTimerState(){
  try{
    var t=ui.timer;
    if(!t.run&&t.kind!=='stop'&&t.rem===t.total){localStorage.removeItem(TIMER_KEY);return;}
    localStorage.setItem(TIMER_KEY,JSON.stringify({sub:t.sub,mode:t.mode,ch:t.ch,ls:t.ls,mins:t.mins,total:t.total,rem:t.rem,run:t.run,kind:t.kind,endAt:t.endAt,elapsed:t.elapsed,startedAt:t.startedAt,phase:t.phase,cycle:t.cycle,cycles:t.cycles,focusLen:t.focusLen}));
  }catch(e){}
}
function restoreTimerState(){
  try{
    var raw=localStorage.getItem(TIMER_KEY);if(!raw)return;
    var d=JSON.parse(raw);if(!d||typeof d!=='object')return;
    Object.assign(ui.timer,d);
    if(ui.timer.run){
      if(ui.timer.kind==='stop'){ui.timer.elapsed=Math.max(0,Math.floor((Date.now()-ui.timer.startedAt)/1000));}
      else{
        ui.timer.rem=Math.max(0,Math.ceil((ui.timer.endAt-Date.now())/1000));
        if(ui.timer.rem<=0){renderTimerOpts();renderTimer();timerComplete();return;}
      }
      renderTimerOpts();renderTimer();timerTick();
    }else{renderTimerOpts();renderTimer();}
  }catch(e){}
}
