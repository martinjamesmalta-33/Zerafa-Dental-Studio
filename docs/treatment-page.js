'use strict';

// The page is ordinary document flow. The menu follows the visible section,
// without capturing swipes, moving focus or opening a dialog while reading.
const careNav=one('.care-nav');
const careLinks=all('.care-links a');
const careSections=careLinks.map(link=>one(link.hash));
let currentSection=-1, paintPending=false;
function followTreatment(){
 paintPending=false;
 if(!careNav.isConnected)return;
 const top=one('.site-header').getBoundingClientRect().bottom;
 const sticky=getComputedStyle(careNav).position==='sticky';
 const offset=top+(sticky?careNav.offsetHeight:0);
 const mark=offset+(innerHeight-offset)*.35;
 let active=0;
 for(let i=1;i<careSections.length;i++){
  if(careSections[i].getBoundingClientRect().top<=mark)active=i;
 }
 if(Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-2)active=careSections.length-1;
 if(currentSection!==active){
  currentSection=active;
  careLinks.forEach((a,i)=>{
   if(i===active)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
 }
 careNav.classList.toggle('is-pinned',sticky&&careNav.getBoundingClientRect().top<=top+1);
}
function scheduleTreatment(){
 if(paintPending)return;
 paintPending=true;
 requestAnimationFrame(followTreatment);
}
function measureCareNav(){
 if(!careNav.isConnected)return;
 const height=getComputedStyle(careNav).position==='sticky'?careNav.offsetHeight:0;
 document.documentElement.style.setProperty('--care-height',height+'px');
 scheduleTreatment();
}
new ResizeObserver(measureCareNav).observe(careNav);
window.addEventListener('resize',measureCareNav);
window.addEventListener('pageshow',measureCareNav);
window.addEventListener('page:show',measureCareNav);
window.addEventListener('scroll',scheduleTreatment,{passive:true});
measureCareNav();

careNav.addEventListener('pointermove',event=>{
 const link=event.target.closest('a');
 if(!link||event.pointerType==='touch'||reduced.matches)return;
 const box=link.getBoundingClientRect();
 link.style.setProperty('--shine',((event.clientX-box.left)/box.width*100)+'%');
});

// From the last scene, carry the reason for the visit into the existing form.
document.addEventListener('DOMContentLoaded',()=>{
 if(location.hash!=='#book-dental-checkup')return;
 history.replaceState(history.state,'','#check-ups');
 const section=one('#check-ups');
 section.scrollIntoView({block:'start',behavior:'instant'});
 one('[data-visit="0"]',section).focus({preventScroll:true});
 booking(0);
},{once:true});

// "More info" opens the full details of one treatment in the side panel.
const filmButton='<div class="action-row care-film"><a class="pill light" href="'+studioBase+'dental-checkup.html">Watch the check-up film</a></div>';
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-care]');
 if(!button)return;
 const i=+button.dataset.care, item=treatments[i];
 drawer.classList.remove('from-preview');
 panel('Treatments','<h2 id="drawer-heading">'+item.title+'</h2>'+(i===0?filmButton:'')+storySections(item.steps)+
  '<div class="action-row"><button data-open="booking" data-visit="'+i+'" class="pill primary">'+icon('calendar')+'Request a visit</button></div>'+
  (item.guide!==undefined?'<button class="next-story" data-guide="'+item.guide+'"><span><span class="eyebrow">Related guide</span>'+guides[item.guide].title+'</span>'+icon('book')+'</button>':''));
});
