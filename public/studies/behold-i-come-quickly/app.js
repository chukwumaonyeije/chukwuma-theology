'use strict';
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const graphics={
  play:'<path fill="currentColor" stroke="none" d="M5.5 4a1.3 1.3 0 0 1 2-1.1L21 11a1.2 1.2 0 0 1 0 2L7.5 21.1a1.3 1.3 0 0 1-2-1.1Z"/>',
  pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
  sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
  mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>'
};
for(const name of ['back','next'])graphics[name]='<path transform="'+(name==='next'?'translate(24 0) scale(-1 1)':'')+'" d="M7 2 4 5l3 3M4 5a9 9 0 1 1-1.1 10"/><text x="12" y="16.3" text-anchor="middle" fill="currentColor" stroke="none" font-size="9.2" font-weight="600">15</text>';
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+graphics[name]+'</svg>'}
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const root=new URL('.',document.baseURI), local=['localhost','127.0.0.1',''].includes(location.hostname);
const publicRoot=sermon.url||root.href;
const linkTo=c=>c?'clips/'+c.slug+'/':'';
const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
const full=$('#sermonAudio'), video=$('#video'), excerpt=$('#excerpt'), seek=$('#seek'),canvas=$('canvas');
const modal=$('#clipDialog'),share=$('#shareDialog');
function draw(){
  const width=canvas.clientWidth,height=canvas.clientHeight,ratio=window.devicePixelRatio||1;
  const w=Math.round(width*ratio),h=Math.round(height*ratio);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
  const n=Math.max(1,Math.floor(width/4)),frac=seek.value/seek.max;
  for(let i=0;i<n;i++){
    const v=waveform[Math.floor(i*waveform.length/n)],bar=Math.max(3,Math.pow(v/100,1.65)*height);
    ctx.fillStyle=i/n<=frac?'#ffcf83':'#b5bfca';
    ctx.fillRect(i*width/n,(height-bar)/2,2.1,bar);
  }
}
new ResizeObserver(draw).observe(canvas);
// A static host can return 200 for byte-range requests. Blob URLs give the
// browser a seekable source in that case, including on a first chapter jump.
async function mediaSource(path){
  if(location.protocol==='file:')return path;
  // Use streaming only when the host advertises support for seeking.
  try {
    const info=await fetch(path,{method:'HEAD'});
    if(info.ok&&info.headers.get('accept-ranges')==='bytes')return path;
  } catch {}
  const response=await fetch(path);
  if(!response.ok)throw new Error('Could not load media');
  return URL.createObjectURL(await response.blob());
}
let loading=null,requested=0,wantsPlay=false,rate=1;
function position(){return !loading&&full.readyState?full.currentTime:requested}
function progress(){
  const t=position();
  seek.value=t;$('#time').textContent=clock(t);
  seek.setAttribute('aria-valuetext',clock(t)+' of '+$('#duration').textContent);draw();
}
full.onloadedmetadata=()=>{
  if(Number.isFinite(full.duration)){seek.max=full.duration;$('#duration').textContent=clock(Math.round(full.duration))}
  full.currentTime=requested;full.playbackRate=rate;loading=null;
  $('#playStatus').textContent='';progress();
  if(wantsPlay)startAudio();
};
full.ontimeupdate=progress;
function seekTo(t){
  requested=Math.max(0,Math.min(t,Number(seek.max)));
  if(!loading&&full.readyState)full.currentTime=requested;
  progress();
}
seek.oninput=()=>seekTo(Number(seek.value));
function playState(){
  const on=loading?wantsPlay:!full.paused;
  $('#play').innerHTML=icon(on?'pause':'play');
  $('#play').setAttribute('aria-label',(on?'Pause':'Play')+' full sermon');
}
full.onpause=full.onplay=playState;
function startAudio(){
  full.play().catch(e=>{
    if(e.name!=='AbortError')$('#playStatus').textContent='Tap play to resume or download the sermon MP3.';
    playState();
  });
}
function loadError(){
  loading=null;wantsPlay=false;playState();
  $('#playStatus').textContent='Could not load the sermon. Try again or download the MP3.';
}
full.onerror=loadError;
function playFull(){
  wantsPlay=true;
  if(!full.readyState&&!loading){
    $('#playStatus').textContent='Loading sermon audio…';
    loading=mediaSource('media/sermon.mp3?v=3').then(src=>{
      full.src=src;full.load();
    }).catch(loadError);
  }else if(!loading){$('#playStatus').textContent='';startAudio()}
  playState();
}
function pauseFull(){wantsPlay=false;full.pause();playState()}
$('#play').onclick=()=>loading?wantsPlay?pauseFull():playFull():full.paused?playFull():pauseFull();
$('#rewind').onclick=()=>seekTo(position()-15);
$('#forward').onclick=()=>seekTo(position()+15);
$('#speed').onclick=e=>{
  const rates=[1,1.25,1.5,1.75,2,.75];
  rate=rates[(rates.indexOf(rate)+1)%rates.length];full.playbackRate=rate;
  e.currentTarget.textContent=full.playbackRate+'×';
};
$('#volume').onclick=e=>{
  full.muted=!full.muted;
  e.currentTarget.innerHTML=icon(full.muted?'mute':'sound');
  e.currentTarget.setAttribute('aria-label',full.muted?'Unmute':'Mute');
};
function jump(t){
  if(modal.open)modal.close('sermon');
  seekTo(t);playFull();$('#sermon').scrollIntoView();$('#play').focus({preventScroll:true});
}
$$('[data-jump]').forEach(b=>{
  let t=Number(b.dataset.jump);
  b.querySelector('span').textContent=clock(t);b.onclick=()=>jump(t);
});
let current=null,formatRequest=0;
function mediaPath(c,ext){return 'media/'+(c?c.slug:'sermon')+'.'+ext+'?v=3'}
function fileName(c,ext){return (sermon.speaker+' - '+(c?c.title:sermon.title)).replace(/[^a-zA-Z0-9 ._-]+/gu,'').trim()+'.'+ext}
async function format(type,play){
  const request=++formatRequest;
  const isVideo=type==='video',next=isVideo?video:excerpt,old=isVideo?excerpt:video;
  const t=old.currentTime;
  old.pause();video.hidden=!isVideo;$('.audio-view').hidden=isVideo;
  $$('[data-format]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.format===type));
  const ext=isVideo?'mp4':'mp3';
  $('#saveClip').href=mediaPath(current,ext);$('#saveClip').download=fileName(current,ext);
  $('#saveClip span').textContent=ext.toUpperCase();
  const status=$('#clipStatus');status.textContent='Loading clip…';
  try{
    if(!next.getAttribute('src')){
      next.onerror=()=>{if(request===formatRequest)status.textContent='Clip unavailable. Try the download below.'};
      const url=await mediaSource(mediaPath(current,ext));
      if(request!==formatRequest){if(url.startsWith('blob:'))URL.revokeObjectURL(url);return}
      next.src=url;next.preload='auto';
    }
    next.currentTime=t;status.textContent='';
    if(play)next.play().catch(()=>{});
  }catch{
    if(request===formatRequest)status.textContent='Clip unavailable. Try the download below.';
  }
}
$$('[data-format]').forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')format(b.dataset.format,!video.paused||!excerpt.paused)});
function openClip(c,play){
  pauseFull(); current=c;
  $('#clipTitle').textContent=c.title;
  $('#verse').textContent=c.verse;
  $('#description').textContent=c.description;
  $('#cover').src=video.poster='art/'+c.id+'.jpg';
  $('#words').open=false;
  $('#words p').textContent=c.captions.map(v=>v[1]).join(' ');
  $('#inContext span').textContent=clock(c.offset);
  $('#inContext').onclick=()=>jump(c.offset);
  modal.returnValue='';modal.showModal();modal.scrollTop=0;
  format('video',play);
}
modal.addEventListener('close',()=>{
  formatRequest++;
  for(const m of [video,excerpt]){
    m.onerror=null;m.pause();if(m.src.startsWith('blob:'))URL.revokeObjectURL(m.src);
    m.removeAttribute('src');m.load();
  }
  if((location.pathname.includes('/clips/')||location.hash.startsWith('#clip='))&&location.protocol!=='file:'){
    const target=modal.returnValue==='sermon'?'#sermon':'#clips';
    history.replaceState(null,'',new URL(target,root));
    document.title=sermon.title+' | '+sermon.speaker;
    $(target).scrollIntoView();
  }
});
$$('dialog').forEach(d=>{d.querySelector('[data-close]').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}});
for(const c of clips){
  const item=document.createElement('article');
  item.className='card';item.dataset.category=c.category;
  item.innerHTML='<a class="poster"><img alt=""><i>'+icon('play')+'</i><span></span></a><div class="card-line"><div><h3><a></a></h3><p></p></div><button class="card-share">'+icon('share')+'</button></div>';
  item.querySelectorAll('a').forEach(a=>a.href=linkTo(c));
  item.querySelector('.poster').setAttribute('aria-label','Play '+c.title);
  item.querySelector('img').src='art/'+c.id+'.jpg';
  item.querySelector('span').textContent=clock(Math.round(c.duration));
  item.querySelector('h3 a').textContent=c.title;
  item.querySelector('p').textContent=c.verse;
  item.querySelector('button').setAttribute('aria-label','Share '+c.title);
  item.querySelectorAll('a').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();openClip(c,true)});
  item.querySelector('button').onclick=()=>openShare(c);
  $('#cards').append(item);
}
$$('[data-filter]').forEach(b=>b.onclick=()=>{
  $$('[data-filter]').forEach(a=>a.setAttribute('aria-pressed',a===b));
  $$('.card').forEach(a=>a.hidden=b.dataset.filter!=='all'&&a.dataset.category!==b.dataset.filter);
});
function openShare(c){
  const url=publicRoot+linkTo(c),title=(c?c.title:sermon.title)+' | '+sermon.speaker;
  $('#shareTitle').textContent=c?'Share clip':'Share sermon';
  $('#sharing').textContent=title;
  $('#link').value=url;$('#notice').textContent='';
  $('#social').replaceChildren();$('#files').replaceChildren();
  const publicLinks=sermon.shareLinks && (!local || !!sermon.url);
  $('#access').textContent=publicLinks?'':'Only visitors with site access can open this link. You can also save the file.';
  if(publicLinks)for(const [name,endpoint,params] of [
    ['WhatsApp','https://wa.me/',{text:title+' '+url}],
    ['Facebook','https://www.facebook.com/sharer/sharer.php',{u:url}],
    ['X','https://twitter.com/intent/tweet',{text:title,url}],
    ['LinkedIn','https://www.linkedin.com/sharing/share-offsite/',{url}]]){
    const a=document.createElement('a');a.href=endpoint+'?'+new URLSearchParams(params);a.target='_blank';a.rel='noopener noreferrer';a.textContent=name;$('#social').append(a)
  }
  for(const ext of c?['mp4','mp3']:['mp3']){
    const a=document.createElement('a');a.href=mediaPath(c,ext);a.download=fileName(c,ext);
    a.innerHTML=icon('download')+'Save '+ext.toUpperCase();$('#files').append(a);
    const mime=ext==='mp4'?'video/mp4':'audio/mpeg';
    if(sermon.shareLinks && navigator.canShare?.({files:[new File(['a'],a.download,{type:mime})]})){
      const b=document.createElement('button');b.textContent='Share '+ext.toUpperCase();
      b.onclick=async()=>{
        try{
          b.disabled=true;$('#notice').textContent='Preparing file…';
          const r=await fetch(a.href);if(!r.ok)throw Error();
          const file=new File([await r.blob()],a.download,{type:mime});
          if(!navigator.canShare({files:[file]}))throw Error();
          $('#notice').textContent='';
          const send=()=>navigator.share({files:[file],title});
          if(navigator.userActivation&&!navigator.userActivation.isActive){b.textContent='Send '+ext.toUpperCase();b.onclick=()=>send().catch(()=>{});$('#notice').textContent='File ready. Tap Send to select an app.'}
          else await send();
        }catch(e){$('#notice').textContent=e.name==='AbortError'?'':'Save the file and attach it in your social app.'}
        finally{b.disabled=false}
      };$('#files').append(b)
    }
  }
  share.showModal();
}
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#link').value);$('#notice').textContent='Link copied.'}
  catch{$('#link').select();$('#notice').textContent=document.execCommand('copy')?'Link copied.':'Select and copy the link above.'}
};
$('#shareSermon').onclick=()=>openShare(null);
$('#shareClip').onclick=()=>openShare(current);
const slug=location.pathname.match(/\/clips\/([^/]+)/)?.[1]||location.hash.slice(6);
const shared=clips.find(c=>c.slug===slug);
if(shared)openClip(shared,false);
progress();
