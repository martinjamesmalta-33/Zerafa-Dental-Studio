'use strict';
/* A gentle press for every button. The button sinks under the pointer and
   springs back on release. It only runs alongside a click and never delays it.
   The main menu options have their own glass press in studio.js. */
(()=>{
 const buttons='button,summary,[role="button"],.pill,.circle,.underlink,.person,.map-link,.brand,.full-story,.care-links a,#back,a.booking';
 const surfaces='.pill,.circle,.topic-filters button,.next-story,.map-link,[data-assist]';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const phone=matchMedia('(max-width: 760px)');
 let held=null;
 function find(target) {
  const button=target instanceof Element?target.closest(buttons):null;
  return button&&!button.disabled&&!reduced.matches?button:null;
 }
 function press(button) {
  // The treatment names sit above their own glass, so only the words sink there.
  const el=button.matches('.t-tab')&&!phone.matches?button.querySelector('.t-name'):button;
  // Large cards move by about as many pixels as small buttons.
  const depth=1-Math.min(.09,Math.max(.014,9/(el.offsetWidth||200)));
  const up={scale:'1'}, down={scale:String(depth)};
  if(button.matches(surfaces)) {
   up.boxShadow=getComputedStyle(el).boxShadow;
   down.boxShadow='inset 0 3px 7px -1px #2a18125c, inset 0 1px 2px #2a18123d';
  }
  const sinking=el.animate([up,down],{duration:90,easing:'ease-out',fill:'forwards'});
  const since=performance.now();
  return ()=>setTimeout(()=>{
   el.animate([down,up],{duration:420,easing:'cubic-bezier(.25,1.8,.45,1)'});
   sinking.cancel();
  },Math.max(0,110-(performance.now()-since)));
 }
 function letGo() {
  if(!held)return;
  clearTimeout(held.timer);
  held.release?.();
  held=null;
 }
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button)return;
  letGo();
  const button=find(e.target);
  if(!button)return;
  const now=held={button,x:e.clientX,y:e.clientY};
  // A finger may be starting to scroll. Wait a moment before sinking.
  if(e.pointerType==='mouse')now.release=press(button);
  else now.timer=setTimeout(()=>{now.release=press(button)},60);
 },{capture:true,passive:true});
 document.addEventListener('pointermove',e=>{
  if(held&&e.isPrimary&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>12)letGo();
 },{capture:true,passive:true});
 document.addEventListener('pointerup',()=>{
  if(held&&!held.release){clearTimeout(held.timer);held.release=press(held.button)}
  letGo();
 },{capture:true,passive:true});
 document.addEventListener('pointercancel',letGo,{capture:true,passive:true});
 window.addEventListener('blur',letGo);
 document.addEventListener('click',e=>{
  if(!e.isTrusted||e.detail)return;
  const button=find(e.target);
  if(button)press(button)();
 },true);
})();
