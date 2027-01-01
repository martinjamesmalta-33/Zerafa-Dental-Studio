'use strict';

// Keep the first frame in place until the browser has actually started the film.
const cover = one('.hero');
const film = one('video',cover);
const filmFrame = film.parentElement;
film.defaultMuted = film.muted = true;
function frameFilm() {
 // An already playing mobile source keeps its original frame on rotation.
 filmFrame.classList.toggle('standard-frame',film.videoWidth>0 && film.videoWidth/film.videoHeight<2);
}
film.addEventListener('loadedmetadata',frameFilm);
frameFilm();
function startFilm() {
 if(!film.isConnected)return;
 if(reduced.matches) {
  film.pause();
  filmFrame.classList.remove('playing');
  return;
 }
 if(document.hidden)return;
 if(!film.paused && film.readyState>=2) filmFrame.classList.add('playing');
 else film.play().catch(()=>{ /* The poster remains when autoplay is unavailable. */ });
}
film.addEventListener('playing',()=>{if(!reduced.matches)filmFrame.classList.add('playing')});
film.addEventListener('error',()=>filmFrame.classList.remove('playing'));
window.addEventListener('pageshow',startFilm);
// Sent by studio.js when a visitor returns from another page.
window.addEventListener('page:show',()=>{if(cover.isConnected){startFilm();manualSelection=false;measure()}});
document.addEventListener('visibilitychange',startFilm);
reduced.addEventListener('change',startFilm);
// A genuine interaction can enable inline playback in a restrictive browser.
for(const event of ['pointerup','keydown']) document.addEventListener(event,startFilm,{once:true,passive:true});
startFilm();

// A natural document scroll advances the sticky spread. No wheel events are intercepted.
const treatmentSection=one('#treatments');
const stage=one('.t-stage');
const tablist=one('.t-tabs');
const treatmentPanel=one('#treatment-panel');
const treatmentFocus=one('#t-focus');
let currentTreatment=-1, scrollInfo=null, manualSelection=false;
tablist.innerHTML = treatments.map((item,i)=>'<button role="tab" class="t-tab" id="t-tab-'+i+'" aria-controls="treatment-panel" aria-haspopup="dialog"><span class="t-name">'+item.label+'</span><span class="symbol" aria-hidden="true"></span></button>').join('');
const tabs=all('.t-tab');
// Each treatment has one picture, used in the list, the preview and the details.
function treatmentPicture(i){return 'images/'+(['check-up-mirror','dental-hygiene-jet','restorative-crown','cosmetic-before-after','missing-tooth-implant'][i]||'treatment-'+i)+'.webp'}
one('#t-art').innerHTML = treatments.map((item,i)=>'<img src="'+treatmentPicture(i)+'" width="512" height="512" loading="lazy" decoding="async" alt="">').join('');
const artwork=all('#t-art img');
// On phones these share one grid cell. Reserve the tallest description so
// a change of wording never shifts the card or the scroll positions.
const copy=one('.t-copy');
const descriptions=treatments.map(item=>{
 const description=document.createElement('div');
 description.innerHTML='<h3></h3><p></p>';
 one('h3',description).textContent=item.slug==='check-ups'?'Dental Check-up':item.title;
 one('p',description).textContent=item.summary;
 return description;
});
copy.replaceChildren(...descriptions);
function centrePill(i,animate=true) {
 if(!mobile.matches)return;
 const tab=tabs[i];
 const left=tab.offsetLeft+(tab.offsetWidth-tablist.clientWidth)/2;
 tablist.scrollTo({left,behavior:animate?smooth():'instant'});
}
function showTreatment(i, animate=true) {
 if(i===currentTreatment) return;
 currentTreatment=i;
 const treatment=treatments[i];
 tabs.forEach((tab,index)=>{
  tab.setAttribute('aria-selected',String(index===i));
  tab.tabIndex=index===i?0:-1;
  artwork[index].classList.toggle('chosen',index===i);
  descriptions[index].setAttribute('aria-hidden',String(index!==i));
 });
 treatmentPanel.setAttribute('aria-labelledby',tabs[i].id);
 one('.checkup-link',treatmentPanel).hidden=i!==0;
 const more=one('button.t-more',treatmentPanel);
 more.hidden=i===0;
 more.setAttribute('aria-label','More info about '+treatment.title.toLowerCase());
 centrePill(i,animate);
 if(animate)refreshMotion(descriptions[i]);
}
showTreatment(0,false);
function chooseTreatment(i,focus) {
 const changed=i!==currentTreatment;
 showTreatment(i);
 if(focus) tabs[i].focus({preventScroll:true});
 if(!changed)centrePill(i);
 if(scrollInfo && (!mobile.matches || changed)) {
  // Moving to a selected stop keeps subsequent manual scrolling continuous.
  manualSelection=true;
  window.scrollTo({top:scrollInfo.start+scrollInfo.step*i,behavior:'instant'});
 }
}
// A pan can begin over a button. Ignore a compatibility click after a drag,
// while leaving native keyboard and assistive activation available.
let pillPress=null;
tablist.addEventListener('pointerdown',e=>{
 pillPress={id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
});
tablist.addEventListener('pointermove',e=>{
 if(pillPress?.id===e.pointerId && Math.hypot(e.clientX-pillPress.x,e.clientY-pillPress.y)>9) pillPress.dragged=true;
});
tablist.addEventListener('pointercancel',()=>{if(pillPress)pillPress.dragged=true});
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',e=>{
  if(e.detail && pillPress?.dragged)return;
  chooseTreatment(i,true);
  openTreatmentFocus(i);
 });
 tab.addEventListener('keydown',e=>{
  const direction=mobile.matches ? ['ArrowLeft','ArrowRight'] : ['ArrowUp','ArrowDown'];
  let next=i;
  if(e.key===direction[0]) next=(i+tabs.length-1)%tabs.length;
  else if(e.key===direction[1]) next=(i+1)%tabs.length;
  else if(e.key==='Home') next=0;
  else if(e.key==='End') next=tabs.length-1;
  else return;
  e.preventDefault();chooseTreatment(next,true);
 });
});
let lastPillWidth=0;
function layoutTreatments() {
 tablist.setAttribute('aria-orientation',mobile.matches?'horizontal':'vertical');
 const header=one('.site-header').offsetHeight;
 const style=getComputedStyle(treatmentSection);
 // Use the small viewport on mobile so hiding the browser controls doesn't
 // change the length of the section halfway through a gesture.
 const viewport=mobile.matches ? parseFloat(style.minHeight)||innerHeight : innerHeight;
 if(mobile.matches) {
  const room=viewport-header-one('.t-left').offsetHeight-treatmentPanel.offsetHeight-28;
  treatmentSection.style.setProperty('--art-space',Math.max(132,room)+'px');
  if(tablist.clientWidth!==lastPillWidth)centrePill(currentTreatment,false);
 }
 lastPillWidth=mobile.matches?tablist.clientWidth:0;
 const height=stage.offsetHeight;
 const space=viewport-header-height;
 // On very short screens let the heading pass behind the sticky header.
 // The pill row, image and action then stay together in the space below it.
 const folded=mobile.matches && space<18 ? one('#t-title').offsetHeight : 0;
 const enable=mobile.matches ? space+folded>=4 : !reduced.matches&&space>=18;
 treatmentSection.classList.toggle('pinned',enable);
 if(enable) {
  const pad=parseFloat(style.paddingTop);
  const sticky=folded ? header-folded : header+Math.min(pad,Math.round(space/2));
  const step=Math.round(mobile.matches?between(viewport*.45,245,420):between(viewport*.245,164,285));
  const lead=mobile.matches?Math.round(step*.25):0;
  treatmentSection.style.setProperty('--stage',height+'px');
  treatmentSection.style.setProperty('--sticky',sticky+'px');
  treatmentSection.style.setProperty('--track',step*(tabs.length-1)+2*lead+'px');
  scrollInfo={start:treatmentSection.getBoundingClientRect().top+scrollY+pad-sticky+lead,step};
 } else {
  treatmentSection.style.removeProperty('--stage');
  treatmentSection.style.removeProperty('--track');
  scrollInfo=null;
 }
}
const navitems=all('.navlinks a[href^="#"]').map(a=>[a,one(a.hash)]);
let pending=false;
function onScroll(){
 if(pending||!cover.isConnected)return;
 pending=true;
 requestAnimationFrame(()=>{
  pending=false;
  if(!cover.isConnected)return;
  const position=scrollY;
  if(scrollInfo && !manualSelection && !drawer.open && !treatmentFocus.open) {
   const i=between(Math.round((position-scrollInfo.start)/scrollInfo.step),0,tabs.length-1);
   if(i!==currentTreatment){
    const keepFocus=tablist.contains(document.activeElement);
    showTreatment(i,position>=scrollInfo.start-100&&position<=scrollInfo.start+(tabs.length-1)*scrollInfo.step+100);
    if(keepFocus&&treatmentSection.getBoundingClientRect().bottom>innerHeight*.45) tabs[i].focus({preventScroll:true});
   }
  }
  let current=navitems.filter(([,section])=>section.getBoundingClientRect().top<=innerHeight*.36 && section.getBoundingClientRect().bottom>innerHeight*.36).pop();
  if(Math.ceil(position+innerHeight)>=document.documentElement.scrollHeight-4) current=navitems[navitems.length-1];
  navitems.forEach(([a])=>{
   if(current?.[0]===a) a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
 });
}
window.addEventListener('scroll',onScroll,{passive:true});
// Let a tab selection survive focus scrolling, viewport changes and modal transitions.
treatmentPanel.addEventListener('focusin',()=>{manualSelection=true});
for(const event of ['wheel','touchmove']) window.addEventListener(event,()=>{
 if (!drawer.open && !treatmentFocus.open) manualSelection=false;
},{passive:true});
window.addEventListener('keydown',e=>{
 if(!drawer.open && !treatmentFocus.open && ['PageDown','PageUp','Home','End',' ','ArrowDown','ArrowUp'].includes(e.key) && !e.defaultPrevented) manualSelection=false;
});
window.addEventListener('pointerdown',e=>{
 if(e.clientX>=document.documentElement.clientWidth)manualSelection=false;
});
window.addEventListener('hashchange',()=>{manualSelection=false;onScroll()});
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{manualSelection=false;}));

// Types the biography every time the visitor scrolls down to it. Scrolling back
// up from further down the page shows it complete.
function prepareBiography(bio) {
 if(!('IntersectionObserver' in window))return;
 const parts=all('p',bio).map(p=>({p,text:p.textContent,ink:null}));
 let frame=0, waiting=false, start, due, line, index;
 function show() {
  cancelAnimationFrame(frame);
  waiting=false;
  parts.forEach(part=>{if(part.ink){part.p.textContent=part.text;part.ink=null}});
 }
 // Keeps complete, static paragraphs available to screen readers while typing.
 function hide() {
  if(reduced.matches)return;
  show();
  waiting=true;start=undefined;due=line=index=0;
  parts.forEach(part=>{
   const readable=document.createElement('span');
   readable.className='visually-hidden';
   readable.textContent=part.text;
   const ink=part.ink=document.createElement('span');
   ink.className='bio-ink';
   ink.setAttribute('aria-hidden','true');
   ink.innerHTML='<span class="bio-caret"></span>';
   ink.dataset.written='';
   ink.dataset.remaining=part.text;
   part.p.replaceChildren(readable,ink);
  });
 }
 function type(now) {
  start??=now;
  // Follow elapsed time on every screen, with a short breath at punctuation.
  while(now-start>=due) {
   const {text,ink}=parts[line];
   if(index===text.length) {
    ink.classList.remove('writing');
    if(++line===parts.length){show();return}
    index=0;
    continue;
   }
   ink.classList.add('writing');
   do {
    const char=text[index++];
    due+=char==='.'?90:char===','?35:char===' '?9:4+Math.random()*4;
   } while(index<text.length && now-start>=due);
   ink.dataset.written=text.slice(0,index);
   ink.dataset.remaining=text.slice(index);
  }
  frame=requestAnimationFrame(type);
 }
 // The area reaches far above the screen, so these only change when the text
 // crosses the lower edge: never when it leaves or returns at the top.
 const watch=(edge,change)=>new IntersectionObserver(entries=>change(entries.at(-1)),{root:document,rootMargin:'1000000px 0px '+edge+' 0px'}).observe(bio);
 watch('0px',entry=>{if(!entry.isIntersecting)hide()});
 watch('-15%',entry=>{
  if(!entry.isIntersecting||!waiting)return;
  // Already further down the page, for example after a jump to the map.
  if(entry.boundingClientRect.bottom<=0){show();return}
  waiting=false;
  frame=requestAnimationFrame(type);
 });
 reduced.addEventListener('change',show);
 window.addEventListener('beforeprint',show);
}
prepareBiography(one('.studio-bio'));

// Guides retain their place in the row when a panel is closed.
const rail=one('#articles');
const railButtons=all('[data-rail]');
rail.innerHTML=guideOrder.map(i=>{
 const g=guides[i];
 return '<button class="guide" data-guide="'+i+'" aria-haspopup="dialog"><span class="guide-img"><img loading="lazy" decoding="async" src="images/'+g.photo+'.webp" width="650" height="520" alt=""><span class="circle">'+icon('plus')+'</span></span><span class="meta">'+g.topic+'<i></i>'+readTime(g)+'</span><span class="guide-title">'+g.title+'</span></button>';
}).join('');
function updateRail(){
 const max=Math.max(0,rail.scrollWidth-rail.clientWidth);
 railButtons[0].disabled=rail.scrollLeft<2;
 railButtons[1].disabled=rail.scrollLeft>=max-2;
 const progress=one('.rail-progress div');
 progress.style.width=(100*rail.clientWidth/rail.scrollWidth)+'%';
 progress.style.transform='translateX('+(100*rail.scrollLeft/rail.clientWidth)+'%)';
}
railButtons.forEach(b=>b.addEventListener('click',()=>{
 const cards=all('.guide');
 const step=cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left;
 const visible=between(Math.round(rail.clientWidth/step),1,3);
 rail.scrollBy({left:step*visible*Number(b.dataset.rail),behavior:smooth()});
}));
rail.addEventListener('scroll',updateRail,{passive:true});
one('.questions').innerHTML=questions.map(([q,a],i)=>'<div class="faq-item"><h3><button class="question" id="q-'+i+'" aria-expanded="false" aria-controls="a-'+i+'">'+q+icon('plus')+'</button></h3><div class="answer" role="region" id="a-'+i+'" aria-labelledby="q-'+i+'" inert><div><p>'+a+'</p></div></div></div>').join('');
all('.question').forEach(q => q.addEventListener('click',()=>{
 const open=q.getAttribute('aria-expanded')==='true';
 const answer=document.getElementById(q.getAttribute('aria-controls'));
 q.setAttribute('aria-expanded',String(!open));
 answer.inert=open;
 answer.classList.toggle('expanded',!open);
}));

// Local map centred on the studio. The lazy SVG includes streets and buildings,
// so no tile downloads or third-party requests are needed.
const map=one('.map-window'), world=one('.map-stage');
let zoom=1, mapX=0,mapY=0,pan=null;
function paintMap(){
 const w=map.clientWidth, h=map.clientHeight;
 const base=Math.max(1.45,w/535,h/385);
 const factor=base*Math.pow(1.33,zoom-1);
 const width=1440*factor,height=1240*factor;
 mapX=between(mapX,-(width-w)/2,(width-w)/2);
 mapY=between(mapY,-(height-h)/2,(height-h)/2);
 world.style.setProperty('--map-width',width+'px');
 world.style.transform='translate(calc(-50% + '+mapX+'px),calc(-50% + '+mapY+'px))';
 one('[data-zoom="-1"]').disabled=zoom===0;
 one('[data-zoom="1"]').disabled=zoom===3;
}
function adjustZoom(delta){
 const prev=zoom;
 zoom=delta===0?1:between(zoom+delta,0,3);
 const multiplier=delta===0?0:Math.pow(1.33,zoom-prev);
 mapX*=multiplier;mapY*=multiplier;paintMap();
}
all('[data-zoom]').forEach(btn=>btn.addEventListener('click',()=>adjustZoom(Number(btn.dataset.zoom))));
map.addEventListener('keydown',e=>{
 if(e.key==='+'||e.key==='=') adjustZoom(1);
 else if(e.key==='-') adjustZoom(-1);
 else if(e.key==='Home') adjustZoom(0);
 else if(e.key==='ArrowLeft')mapX+=55;
 else if(e.key==='ArrowRight')mapX-=55;
 else if(e.key==='ArrowUp')mapY+=55;
 else if(e.key==='ArrowDown')mapY-=55;
 else return;
 e.preventDefault();paintMap();
});
map.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0) return;
 pan={x:e.clientX-mapX,y:e.clientY-mapY,id:e.pointerId};
 map.setPointerCapture(e.pointerId);map.classList.add('dragging');
});
map.addEventListener('pointermove',e=>{
 if(pan&&e.pointerId===pan.id){mapX=e.clientX-pan.x;mapY=e.clientY-pan.y;paintMap()}
});
map.addEventListener('lostpointercapture',()=>{pan=null;map.classList.remove('dragging')});

function measure() { if(!cover.isConnected)return; layoutTreatments(); updateRail(); paintMap(); onScroll(); }
window.addEventListener('resize',measure);
reduced.addEventListener('change',measure);
document.fonts.ready.then(measure);
// The cover can change height when its headline or buttons wrap.
const treatmentLayout=new ResizeObserver(measure);
treatmentLayout.observe(stage);
treatmentLayout.observe(cover);
measure();

function treatmentDetail(fromPreview=false){
 drawer.classList.toggle('from-preview',fromPreview);
 const item=treatments[currentTreatment];
 const art='<img class="feature t-image" width="512" height="512" src="'+treatmentPicture(currentTreatment)+'" alt="">';
 panel('Treatments','<h2 id="drawer-heading">'+item.title+'</h2><p class="intro">'+item.intro+'</p><p>'+item.more+'</p>'+art+storySections(item.steps)+
 '<div class="action-row"><button data-open="booking" data-visit="'+currentTreatment+'" class="pill primary">'+icon('calendar')+'Request a visit</button></div>'+
 (item.guide!==undefined?'<button class="next-story" data-guide="'+item.guide+'"><span><span class="eyebrow">Related guide</span>'+guides[item.guide].title+'</span>'+icon('book')+'</button>':''),false,studioBase+'treatments/#'+item.slug);
}
