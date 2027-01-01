'use strict';

// Move one glass surface between the rows. The reflected light tracks the
// pointer independently, so a quick pass doesn't activate each treatment.
function treatmentGlass(list) {
 const glass=document.createElement('span');
 glass.className='t-glass';
 glass.setAttribute('aria-hidden','true');
 list.prepend(glass);
 const motion={x:0,y:0,w:0,h:0,dx:0,dy:0};
 let target=null, frame=0, last=0;
 function draw(now) {
  frame=0;
  if(!target) return;
  const dt=between((now-last)/1000,.003,.032);
  last=now;
  // A damped spring with short substeps keeps the edge stable at low frame rates.
  let t=dt;
  while(t>0) {
   const step=Math.min(.008,t);
   for(const axis of ['x','y']) {
    const speed='d'+axis;
    motion[speed]+=(530*(target[axis]-motion[axis])-37*motion[speed])*step;
    motion[axis]+=motion[speed]*step;
   }
   t-=step;
  }
  for(const s of ['w','h']) motion[s]+=(target[s]-motion[s])*(1-Math.exp(-22*dt));
  const moving=Math.abs(target.x-motion.x)+Math.abs(target.y-motion.y)+
      Math.abs(target.w-motion.w)+Math.abs(target.h-motion.h)+.035*(Math.abs(motion.dx)+Math.abs(motion.dy))>.12;
  if(!moving) Object.assign(motion,target,{dx:0,dy:0});
  const pull=Math.min(.155,Math.abs(mobile.matches?motion.dx:motion.dy)*.00014);
  const sx=mobile.matches?1+pull:1-pull*.26;
  const sy=mobile.matches?1-pull*.25:1+pull;
  glass.style.width=motion.w+'px';
  glass.style.height=motion.h+'px';
  glass.style.transform='translate3d('+motion.x+'px,'+motion.y+'px,0) scale('+sx+','+sy+')';
  if(moving) frame=requestAnimationFrame(draw);
 }
 function move(tab,e) {
  if(!tab || treatmentFocus.open || drawer.open)return;
  const rect=tab.getBoundingClientRect();
  const x=e?between((e.clientX-rect.left)/rect.width,0,1):.42;
  const y=e?between((e.clientY-rect.top)/rect.height,0,1):.5;
  const pad=mobile.matches?1:Math.min(rect.width*.05,21);
  const liquid=!mobile.matches&&!reduced.matches;
  const fromRest=!target;
  target={
   x:tab.offsetLeft-pad+(liquid?(x-.5)*7:0),
   y:tab.offsetTop+(liquid?(y-.5)*6:0),
   w:rect.width+2*pad,h:rect.height
  };
  if(fromRest||reduced.matches)Object.assign(motion,target,{dx:0,dy:0});
  glass.style.setProperty('--beam-x',(x*100).toFixed(1)+'%');
  glass.style.setProperty('--beam-y',(y*100).toFixed(1)+'%');
  if(!frame){last=performance.now();draw(last)}
  if(fromRest)list.classList.add('glass-on');
  for(const item of tabs)item.classList.toggle('under-glass',item===tab);
 }
 function clear(){
  target=null;
  list.classList.remove('glass-on');
  for(const item of tabs)item.classList.remove('under-glass');
  cancelAnimationFrame(frame);
  frame=0;
 }
 list.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const tab=e.target.closest('.t-tab');
  if(tab)move(tab,e);else clear();
 });
 list.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')clear();
  else move(e.target.closest('.t-tab'),e);
 });
 list.addEventListener('pointercancel',clear);
 list.addEventListener('pointerleave',clear);
 list.addEventListener('focusin',e=>{if(e.target.matches('.t-tab:focus-visible'))move(e.target)});
 list.addEventListener('focusout',e=>{if(!list.contains(e.relatedTarget))clear()});
 window.addEventListener('resize',clear);
 return clear;
}
const hideTreatmentGlass=treatmentGlass(tablist);

// Follow a deliberate selection into a modal. Arrow keys, hovering and page
// scrolling can still browse the list without opening or trapping the visitor.
const focusArt=one('.focus-art',treatmentFocus);
const focusTitle=one('#focus-title',treatmentFocus);
const focusScroll=one('.focus-scroll',treatmentFocus);
const focusMore=one('button.focus-more',treatmentFocus);
const checkupPreviewLink=one('.checkup-link',treatmentFocus);
const focusClose=one('.focus-close',treatmentFocus);
const focusGrid=one('.focus-grid',treatmentFocus);
const focusNext=one('.focus-next',treatmentFocus);
let focusOrigin=null, focusTimer=0, focusIndex=0;
// Used when a preview opens and again when a scroll moves on to the next one.
function fillTreatmentFocus(i){
 const item=treatments[i];
 focusIndex=i;
 focusOrigin=tabs[i];
 focusTitle.textContent=item.label;
 one('#focus-summary').textContent=item.preview;
 checkupPreviewLink.hidden=i!==0;
 focusMore.hidden=i===0;
 focusMore.setAttribute('aria-label','More info about '+item.title.toLowerCase());
 const visual=artwork[i].cloneNode();
 visual.removeAttribute('class');
 visual.loading='eager';
 visual.decoding='sync';
 focusArt.replaceChildren(visual);
 focusScroll.scrollTop=0;
 const last=i===treatments.length-1;
 focusNext.dataset.end=String(last);
 focusNext.setAttribute('aria-label',last?'Continue to Meet Dr Analise Zerafa':'Next treatment: '+treatments[i+1].label);
 // Have the neighbours ready before the next scroll asks for them.
 for(const near of [artwork[i+1],artwork[i-1]])if(near){near.loading='eager';near.decode?.().catch(()=>{})}
}
function enterFrom(el,rect,heading=false){
 const end=el.getBoundingClientRect();
 const inView=rect.top<innerHeight && rect.bottom>0 && rect.left<innerWidth && rect.right>0;
 const ratio=heading?rect.height/end.height:rect.width/end.width;
 const scale=inView?between(ratio,heading ? .34 : .67,.94):.92;
 const dx=inView?rect.left-end.left:0;
 const dy=inView?rect.top+rect.height/2-end.top-end.height/2:10;
 el.animate([
  {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:heading ? .34 : .55},
  {transform:'translate(0,0) scale(1.015)',opacity:1,offset:.71},
  {transform:'none',opacity:1}
 ],{duration:540,easing:'cubic-bezier(.2,.8,.25,1)'});
}
function openTreatmentFocus(i){
 if(treatmentFocus.open || drawer.open)return;
 hideTreatmentGlass();
 const labelBox=one('.t-name',tabs[i]).getBoundingClientRect();
 const artBox=one('#t-art').getBoundingClientRect();
 fillTreatmentFocus(i);
 treatmentFocus.showModal();
 focusScroll.scrollTop=0;
 focusClose.focus({preventScroll:true});
 if(!reduced.matches) {
  enterFrom(focusTitle,labelBox,true);
  enterFrom(focusArt,artBox);
 }
}
function closeTreatmentFocus(more=false){
 if(focusTimer||!treatmentFocus.open)return;
 function finish(){
  clearTimeout(focusTimer);
  focusTimer=0;
  treatmentFocus.close();
  treatmentFocus.classList.remove('exiting');
  focusArt.replaceChildren();
  focusOrigin?.focus({preventScroll:true});
  focusOrigin=null;
  if(more)treatmentDetail(true);
 }
 if(reduced.matches||more){finish();return}
 treatmentFocus.classList.add('exiting');
 focusTimer=setTimeout(finish,230);
}
focusClose.addEventListener('click',()=>closeTreatmentFocus());
focusMore.addEventListener('click',()=>closeTreatmentFocus(true));
treatmentFocus.addEventListener('cancel',e=>{e.preventDefault();closeTreatmentFocus()});
treatmentFocus.addEventListener('click',e=>{
 if(!e.target.closest('button,.focus-art,.focus-description,#focus-title'))closeTreatmentFocus();
});

// Scrolling inside a preview turns to the next treatment, in the order of the
// list. Past the last one it continues to the studio, and before the first one
// it returns to the film at the top. One swipe or wheel turn moves one place.
function turnTreatmentFocus(way){
 if(focusTimer||!treatmentFocus.open)return;
 const next=focusIndex+way;
 if(next<0||next>=treatments.length){leaveTreatmentFocus(way);return}
 if(reduced.matches){fillTreatmentFocus(next);chooseTreatment(next,false);return}
 all('.focus-ghost',treatmentFocus).forEach(old=>old.remove());
 const ghost=focusGrid.cloneNode(true);
 const box=focusGrid.getBoundingClientRect(), frame=treatmentFocus.getBoundingClientRect();
 ghost.classList.add('focus-ghost');
 ghost.inert=true;
 ghost.setAttribute('aria-hidden','true');
 ghost.removeAttribute('id');
 all('[id]',ghost).forEach(el=>{el.dataset.part=el.id;el.removeAttribute('id')});
 Object.assign(ghost.style,{top:box.top-frame.top+'px',left:box.left-frame.left+'px',width:box.width+'px',height:box.height+'px'});
 const from=pulled;
 follow(0);
 fillTreatmentFocus(next);
 treatmentFocus.append(ghost);
 const travel=Math.min(110,innerHeight*.12);
 ghost.animate([{transform:'none',opacity:1},{transform:'translateY('+(-way*travel)+'px)',opacity:0}],
  {duration:210,easing:'cubic-bezier(.4,0,.8,.6)',fill:'forwards'}).finished.catch(()=>{}).then(()=>ghost.remove());
 focusGrid.animate([{transform:'translateY('+(way*travel+from)+'px)',opacity:0},{transform:'none',opacity:1}],
  {duration:430,delay:60,easing:'cubic-bezier(.16,.84,.3,1)',fill:'backwards'});
 // The list behind the blur keeps the same place.
 chooseTreatment(next,false);
}
function leaveTreatmentFocus(way){
 if(focusTimer||!treatmentFocus.open)return;
 follow(0);
 holdScroll();
 treatmentFocus.classList.add('exiting');
 glideTo(way>0?one('#studio'):document.body,way>0?'#studio':'#top');
 focusTimer=setTimeout(()=>{
  focusTimer=0;
  treatmentFocus.close();
  treatmentFocus.classList.remove('exiting');
  focusArt.replaceChildren();
  focusOrigin?.blur();
  focusOrigin=null;
  hideTreatmentGlass();
  manualSelection=false;
 },reduced.matches?0:230);
}
// Tells a new swipe from the tail of the last one. After the fingers lift, a
// touchpad keeps sending smaller and smaller steps for a second or more. Speed
// is taken over a short window, as browsers often join two steps into one.
function wheelReader(){
 let steps=[], low=Infinity, notches=0, marked=0, last=0, way=0;
 return {
  size:0,
  // True after a pause, a change of direction, a faster push or, with a mouse
  // wheel, while the wheel is still being turned.
  read(e){
   const now=performance.now(), size=Math.abs(e.deltaY)*(e.deltaMode===1?33:e.deltaMode===2?innerHeight:1);
   const paused=now-last>220||Math.sign(e.deltaY)!==way;
   last=now;way=Math.sign(e.deltaY);this.size=size;
   if(paused){steps=[];low=Infinity;notches=0}
   notches=size>=60&&e.wheelDelta&&e.wheelDelta%120===0?notches+1:0;
   steps.push([now,size]);
   steps=steps.filter(step=>now-step[0]<130);
   if(paused)return true;
   const speed=steps.reduce((sum,step)=>sum+step[1],0), since=now-marked;
   const fresh=since>430&&(notches>2||speed>low*1.7+40);
   if(since>220)low=Math.min(low,speed);
   return fresh;
  },
  mark(){marked=performance.now();low=Infinity}
 };
}
const wheelPace=wheelReader();
// The rest of the swipe that closed the preview must not stop the glide or
// carry the page past the section it is heading for.
function holdScroll(){
 const began=performance.now();
 let quiet=0;
 function hold(e){
  if(e.ctrlKey)return;
  const fresh=wheelPace.read(e), held=performance.now()-began;
  if(held>2500||held>650&&fresh){release();return}
  e.preventDefault();e.stopImmediatePropagation();
  clearTimeout(quiet);
  quiet=setTimeout(release,220);
 }
 function release(){clearTimeout(quiet);removeEventListener('wheel',hold,true)}
 addEventListener('wheel',hold,{capture:true,passive:false});
 quiet=setTimeout(release,600);
}
// A tall preview on a small screen scrolls through its own text first.
function roomInside(way){
 // The layout height, so a preview in motion doesn't count as extra text.
 return way>0?focusScroll.scrollTop+focusScroll.clientHeight<focusGrid.offsetHeight-2:focusScroll.scrollTop>1;
}
const wheelTurn={sum:0,inside:false,done:false};
treatmentFocus.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
 const w=wheelTurn, way=Math.sign(e.deltaY);
 if(wheelPace.read(e)){w.sum=0;w.done=false;w.inside=false}
 // The glide that follows the last preview must not take this for a new scroll.
 e.stopPropagation();
 if(roomInside(way)){w.inside=true;return}
 e.preventDefault();
 if(w.inside||w.done)return;
 w.sum+=wheelPace.size;
 if(w.sum<28)return;
 w.done=true;wheelPace.mark();
 turnTreatmentFocus(way);
},{passive:false});
// On a touchscreen the preview follows the finger a little before it turns.
let pulled=0, swipe=null;
function follow(y){
 pulled=y;
 focusGrid.style.transform=y?'translateY('+y+'px)':'';
}
treatmentFocus.addEventListener('touchstart',e=>{
 if(e.touches.length>1){swipe=null;follow(0);return}
 const p=e.touches[0];
 swipe={x:p.clientX,y:p.clientY,t:performance.now(),way:0};
},{passive:true});
treatmentFocus.addEventListener('touchmove',e=>{
 if(!swipe)return;
 const p=e.touches[0], dy=p.clientY-swipe.y, dx=p.clientX-swipe.x;
 if(!swipe.way){
  if(Math.hypot(dx,dy)<6)return;
  const way=dy<0?1:-1;
  if(Math.abs(dx)>Math.abs(dy)||roomInside(way)){swipe=null;return}
  swipe.way=way;
 }
 if(e.cancelable)e.preventDefault();
 swipe.dy=dy;
 if(!reduced.matches)follow(-swipe.way*Math.min(70,Math.max(0,-dy*swipe.way)*.38));
},{passive:false});
function endSwipe(e){
 const s=swipe;
 swipe=null;
 if(!s?.way)return;
 const far=-(s.dy||0)*s.way, speed=far/Math.max(1,performance.now()-s.t);
 if(e.type==='touchend'&&(far>56||far>22&&speed>.35)){turnTreatmentFocus(s.way);return}
 if(!pulled)return;
 const from=pulled;
 follow(0);
 focusGrid.animate([{transform:'translateY('+from+'px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.25,1)'});
}
treatmentFocus.addEventListener('touchend',endSwipe);
treatmentFocus.addEventListener('touchcancel',endSwipe);
treatmentFocus.addEventListener('keydown',e=>{
 const way=['ArrowDown','PageDown'].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0;
 if(!way||e.altKey||e.ctrlKey||e.metaKey||roomInside(way))return;
 e.preventDefault();e.stopPropagation();
 if(!e.repeat)turnTreatmentFocus(way);
});
focusNext.addEventListener('click',()=>turnTreatmentFocus(1));
