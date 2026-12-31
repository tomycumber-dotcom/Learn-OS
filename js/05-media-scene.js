/* ==========================================================================
   LEARN OS — Optional video/audio background controls & lightweight paper backdrop
   ========================================================================== */
'use strict';
var media={vUrl:null,aUrl:null,hasV:false,hasA:false,playing:false,vMuted:false};
function renderMedia(){
  var hv=$('#hv');
  if(hv){
    hv.hidden=!media.hasV;
    hv.muted=media.vMuted;
  }
  var sep1=$('#sep1'),vidAud=$('#vidAud'),vidClr=$('#vidClr');
  if(sep1)sep1.hidden=!media.hasV;
  if(vidAud){vidAud.hidden=!media.hasV;vidAud.innerHTML=ic(media.vMuted?'volX':'vol');vidAud.classList.toggle('on',media.hasV&&!media.vMuted);}
  if(vidClr){vidClr.hidden=!media.hasV;vidClr.innerHTML=ic('trash');}
  var sep2=$('#sep2'),musPlay=$('#musPlay'),musClr=$('#musClr');
  if(sep2)sep2.hidden=!media.hasA;
  if(musPlay){musPlay.hidden=!media.hasA;musPlay.innerHTML=ic(media.playing?'pause':'play');musPlay.classList.toggle('on',media.playing);}
  if(musClr){musClr.hidden=!media.hasA;musClr.innerHTML=ic('trash');}
  var vb=$('#vidBtn'),ab=$('#audBtn');
  if(vb){vb.innerHTML=ic('video');vb.classList.toggle('on',media.hasV);}
  if(ab){ab.innerHTML=ic('music');ab.classList.toggle('on',media.hasA);}
}
function syncMedia(){renderMedia();}
function playVideo(){var hv=$('#hv');if(!hv||!media.hasV)return;var p=hv.play();if(p&&p.catch)p.catch(function(){});}
function playMusic(){var bgm=$('#bgm');if(!bgm||!media.hasA)return;var p=bgm.play();if(p&&p.catch)p.catch(function(){});media.playing=true;renderMedia();}
function handleMedia(file){
  if(!file)return;
  if(file.type&&file.type.indexOf('video/')===0){
    if(media.vUrl)URL.revokeObjectURL(media.vUrl);
    media.vUrl=URL.createObjectURL(file);media.hasV=true;
    var hv=$('#hv');if(hv){hv.src=media.vUrl;playVideo();}
    renderMedia();toast('تم تعيين فيديو الخلفية','ok',{ms:2200});
  }else if(file.type&&file.type.indexOf('audio/')===0){
    if(media.aUrl)URL.revokeObjectURL(media.aUrl);
    media.aUrl=URL.createObjectURL(file);media.hasA=true;
    var bgm=$('#bgm');if(bgm){bgm.src=media.aUrl;playMusic();}
    renderMedia();toast('تم تشغيل صوت الخلفية','ok',{ms:2200});
  }
}
function clearVideo(){
  var hv=$('#hv');if(hv){hv.pause();hv.removeAttribute('src');hv.load();}
  if(media.vUrl)URL.revokeObjectURL(media.vUrl);
  media.vUrl=null;media.hasV=false;renderMedia();
}
function clearMusic(){
  var bgm=$('#bgm');if(bgm){bgm.pause();bgm.removeAttribute('src');bgm.load();}
  if(media.aUrl)URL.revokeObjectURL(media.aUrl);
  media.aUrl=null;media.hasA=false;media.playing=false;renderMedia();
}
/* Clean white office paper mode: ambient & scene canvases stay idle for max speed & clarity */
function ambInit(){}
function ambResize(){}
function ambDraw(){}
function ambLoop(){}
function ambStart(){}
function ambStop(){}
function initScene(){}
function drawScene(){}
function sceneLoop(){}
function sceneStart(){}
function sceneStop(){}
function resizeScene(){}
function applyMotion(){
  var mode=(S&&S.settings&&S.settings.motion)||'reduced';
  document.body.setAttribute('data-motion',mode);
}
