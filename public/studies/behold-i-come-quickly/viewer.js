(() => {
  const viewer=document.getElementById('slideViewer');
  const picture=document.getElementById('slideImage');
  const previous=document.getElementById('previousSlide');
  const next=document.getElementById('nextSlide');
  const expand=document.getElementById('expandSlides');
  const picker=document.getElementById('slidePicker');
  const related=document.getElementById('slideClip');
  const slideText=document.querySelector('#slideText div');
  const last=sermonSlides.length-1;
  let index=0, touch=null;

  sermonSlides.forEach((slide,i)=>picker.add(new Option((i+1)+'. '+slide.title,i)));

  function show(n) {
    index=Math.min(last,Math.max(0,n));
    const slide=sermonSlides[index];
    const count=(index+1)+' of '+sermonSlides.length;
    picture.alt=[slide.title,...slide.copy].join(' ');
    picture.src='presentation/'+(index+1)+'.webp?v=3';
    picker.value=String(index);
    document.getElementById('slideCount').textContent=count;
    document.getElementById('slideUpdate').textContent='Slide '+count+'. '+slide.title;
    if((index===last&&document.activeElement===next)||(index===0&&document.activeElement===previous)){
      viewer.focus({preventScroll:true});
    }
    previous.disabled=index===0;
    next.disabled=index===last;
    slideText.replaceChildren(...[slide.title,...slide.copy].map((line,i)=>{
      const el=document.createElement(i?'p':'h3');
      el.textContent=line;
      return el;
    }));
    const clip=clips.find(c=>c.slug===slide.clip);
    related.hidden=!clip;
    related.onclick=clip?()=>openClip(clip,true):null;
    related.title=clip?.title||'';
  }

  previous.onclick=()=>show(index-1);
  next.onclick=()=>show(index+1);
  picker.onchange=()=>show(Number(picker.value));
  viewer.addEventListener('keydown',e=>{
    if(e.target===picker||e.ctrlKey||e.metaKey||e.altKey)return;
    const keys={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();show(keys[e.key])}
  });
  picture.addEventListener('touchstart',e=>{
    touch=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  picture.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4)show(index+(dx<0?1:-1));
  },{passive:true});

  // Keep the same slide and focus when switching between reading and presenting.
  const overlay=document.createElement('dialog');
  overlay.id='deckOverlay';
  overlay.setAttribute('aria-label','Full screen presentation');
  document.body.append(overlay);
  const home=viewer.parentElement;
  const openIcon=expand.innerHTML;
  function syncSize(){
    const enlarged=overlay.open||document.fullscreenElement===viewer;
    expand.title=enlarged?'Exit full screen':'Full screen';
    expand.setAttribute('aria-label',expand.title);
    expand.innerHTML=enlarged?icon('close'):openIcon;
    if(enlarged)viewer.focus({preventScroll:true});
    else expand.focus({preventScroll:true});
  }
  document.addEventListener('fullscreenchange',syncSize);
  overlay.addEventListener('close',()=>{
    home.insertBefore(viewer,document.querySelector('.deck-extras'));
    syncSize();
  });
  expand.onclick=async()=>{
    if(overlay.open){overlay.close();return}
    if(document.fullscreenElement===viewer){await document.exitFullscreen();return}
    if(document.fullscreenEnabled&&viewer.requestFullscreen){
      try{await viewer.requestFullscreen();return}catch{/* Use the in-page viewer if fullscreen is restricted. */}
    }
    overlay.append(viewer);
    overlay.showModal();
    syncSize();
  };
  const nav=document.querySelectorAll('nav a');
  function activeSection(){
    const selected=location.hash||'#sermon';
    nav.forEach(a=>{
      if(a.getAttribute('href')===selected)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange',activeSection);
  activeSection();
  show(0);
})();
