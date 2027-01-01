'use strict';
/* Our Philosophy, Gentle Dentistry and Your first visit: the letters of the
   heading hop softly into place and the text follows, each time the visitor
   scrolls down to it. Without this file the text is simply there. */
(()=>{
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 if(still.matches||!('IntersectionObserver' in window))return;

 /* Letters move one by one, but keep the exact places the font gives them. */
 function splitHeading(heading) {
  const text=heading.textContent, node=heading.firstChild, size=parseFloat(getComputedStyle(heading).fontSize);
  const range=document.createRange(), at=[...text].map((_,i)=>{range.setStart(node,i);range.setEnd(node,i+1);return range.getBoundingClientRect()});
  const plain=document.createElement('span'), shown=document.createElement('span');
  plain.className='word-sr';plain.textContent=text;
  shown.setAttribute('aria-hidden','true');
  let n=0;
  text.split(' ').forEach((word,w,all)=>{
   const box=document.createElement('span');box.className='word-box';
   [...word].forEach(letter=>{
    const el=document.createElement('span');
    el.className='word-letter';el.textContent=letter;
    el.style.setProperty('--n',n);el.style.setProperty('--side',n%2?1:-1);
    box.append(el);n++;
   });
   shown.append(box);if(w<all.length-1)shown.append(' ');
  });
  heading.replaceChildren(plain,shown);
  let i=0;
  shown.querySelectorAll('.word-box').forEach(box=>{
   const first=i, letters=[...box.children];
   let moved=0;
   const now=letters.map(el=>el.getBoundingClientRect().left), start=now[0];
   letters.forEach((el,k)=>{
    const want=at[first+k].left-at[first].left, gap=want-(now[k]-start)-moved;
    if(k&&Math.abs(gap)>.05&&Math.abs(gap)<size*.2){el.style.marginLeft=(gap/size).toFixed(4)+'em';moved+=gap}
   });
   i+=letters.length+1;
  });
  return n;
 }
 function splitText(p,n) {
  const words=p.textContent.trim().split(/\s+/);
  p.replaceChildren(...words.flatMap((word,i)=>{
   const el=document.createElement('span');
   el.className='word-soft';el.textContent=word;el.style.setProperty('--n',n++);
   return i?[' ',el]:[el];
  }));
  return n;
 }
 function prepare(block) {
  const heading=block.querySelector('h2,h3'), letters=splitHeading(heading);
  block.style.setProperty('--letters',letters);
  let n=0;
  block.querySelectorAll('p:not(.eyebrow)').forEach(p=>{n=splitText(p,n)});
  block.querySelectorAll('.studio-address,.visit-actions').forEach(el=>{el.classList.add('word-last');el.style.setProperty('--n',n)});
  block.classList.add('word-play','is-waiting');
  heading.addEventListener('pointerover',e=>{
   const el=e.target.closest('.word-letter');
   if(!el||el.hopping||block.classList.contains('is-waiting'))return;
   el.hopping=true;
   const side=getComputedStyle(el).getPropertyValue('--side');
   el.animate([{transform:'none'},{transform:`translateY(-.11em) rotate(${side*4}deg)`,offset:.32},{transform:`translateY(.025em) rotate(${side*-1.5}deg)`,offset:.66},{transform:'none'}],{duration:720,easing:'ease-in-out'}).finished.catch(()=>{}).then(()=>{el.hopping=false});
  });
 }
 const play=block=>{block.classList.remove('is-waiting');block.classList.add('is-playing')};
 const wait=block=>{block.classList.remove('is-playing','is-set');block.classList.add('is-waiting')};
 const enter=new IntersectionObserver(list=>list.forEach(({isIntersecting,boundingClientRect:r,target})=>{
  if(!target.classList.contains('is-waiting'))return;
  if(r.bottom<0){target.classList.remove('is-waiting');target.classList.add('is-set')} // already scrolled past
  else if(isIntersecting)play(target);
 }),{rootMargin:'0px 0px -16% 0px',threshold:[0,.12]});
 const leave=new IntersectionObserver(list=>list.forEach(({isIntersecting,boundingClientRect:r,target})=>{
  if(!isIntersecting&&r.top>0&&r.width)wait(target); // back below the screen, ready for the next scroll down
 }));
 function setup(root) {
  const blocks=[...root.querySelectorAll('.about-story :is(.philosophy .story-width,.gentle-text,.visit-band .story-width)')].filter(el=>!el.dataset.words);
  const begin=()=>blocks.forEach(block=>{if(block.isConnected){prepare(block);enter.observe(block);leave.observe(block)}});
  blocks.forEach(b=>{b.dataset.words='1'});
  if(document.fonts&&document.fonts.status!=='loaded'){blocks.forEach(b=>b.classList.add('is-waiting'));document.fonts.ready.then(begin)}
  else begin();
 }
 const page=()=>{const main=document.querySelector('main');if(main)setup(main)};
 page();
 window.addEventListener('page:show',page);
 window.addEventListener('about:panel',()=>setup(document.querySelector('#drawer-content')));
})();
