'use strict';
// Relative to this script so nested GitHub Pages project URLs work as well.
const studioBase=new URL('.',document.currentScript.src).pathname;
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const between = (v, min, max) => Math.min(max, Math.max(min, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 760px)');
const drawer = one('#drawer');
const smooth = () => reduced.matches ? 'instant' : 'smooth';
const refreshMotion = el => {
 if (!reduced.matches) el.animate([{opacity:.18,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.22,.74,.15,1)'});
};

one('#year').textContent = new Date().getFullYear();

// Track the pointer against the stationary link. Only the glass can stretch.
const footerHome=one('.footer-home');
const homeGlass=one('.home-glass',footerHome);
function lightHome(event) {
 if(event.pointerType==='touch')return;
 footerHome.classList.add('lit');
 if(reduced.matches)return;
 const bounds=footerHome.getBoundingClientRect();
 const x=between((event.clientX-bounds.left)/bounds.width,0,1);
 const y=between((event.clientY-bounds.top)/bounds.height,0,1);
 const style=footerHome.style;
 style.setProperty('--light-x',(100*x).toFixed(1)+'%');
 style.setProperty('--light-y',(100*y).toFixed(1)+'%');
 style.setProperty('--pull-x',((x-.5)*8).toFixed(1)+'px');
 style.setProperty('--pull-y',((y-.5)*8).toFixed(1)+'px');
}
function clearHomeLight(){
 footerHome.classList.remove('lit');
 for(const name of ['--light-x','--light-y','--pull-x','--pull-y'])footerHome.style.removeProperty(name);
}
footerHome.addEventListener('pointerenter',lightHome);
footerHome.addEventListener('pointermove',lightHome);
footerHome.addEventListener('pointerdown',event=>{
 if(event.pointerType!=='touch'||!event.isPrimary)return;
 clearHomeLight();
 // One short pulse, even for a long press. Let the native home link navigate immediately.
 const pulse={opacity:[0,1,0],offset:[0,.3,1]};
 if(!reduced.matches)pulse.transform=['scale(.99)','scale(1.11)','scale(1)'];
 homeGlass.animate(pulse,{duration:160,easing:'ease-out'});
});
footerHome.addEventListener('pointerleave',clearHomeLight);
footerHome.addEventListener('pointercancel',clearHomeLight);
reduced.addEventListener('change',clearHomeLight);

// Shared detail drawer. The native dialog contains focus and makes the page inert.
const category=one('#drawer-category'), sheet=one('#drawer-content'), scrollbox=one('.drawer-scroll');
const closeButton=one('.drawer-close'), meter=one('.read-progress');
let returnTo=null, closing=null, formState={};
function updateMeter(){
 if(meter.hidden) return;
 const remaining=scrollbox.scrollHeight-scrollbox.clientHeight;
 meter.value=remaining>0?between(100*scrollbox.scrollTop/remaining,0,100):100;
}
scrollbox.addEventListener('scroll',updateMeter,{passive:true});
new ResizeObserver(updateMeter).observe(sheet);
function panel(name, html, reading=false, fullPage=''){
 const newSheet=!drawer.open;
 if(closing) {clearTimeout(closing);closing=null}
 drawer.classList.remove('exiting');
 drawer.classList.toggle('treatment-info',name==='Treatments');
 drawer.classList.toggle('about-mode',name==='About Dr Analise');
 const link=one('.full-story',drawer);
 link.hidden=!fullPage||pageKey(fullPage)===currentKey;
 if(fullPage)link.href=fullPage;
 category.textContent=name;
 sheet.innerHTML=html;
 placeMolto(Boolean(one(".ask-panel",sheet)));
 meter.hidden=!reading;
 if(newSheet) {
  returnTo=document.activeElement;
  drawer.showModal();
 }
 scrollbox.scrollTop=0;
 const title=one('#drawer-heading');
 title.tabIndex=-1;
 if(!newSheet) {refreshMotion(sheet);title.focus({preventScroll:true})}
 else closeButton.focus({preventScroll:true});
 updateMeter();
}
function dismiss(destination) {
 if(closing||!drawer.open)return;
 drawer.classList.add('exiting');
 function finish(){
  placeMolto(false);
  drawer.close();
  drawer.classList.remove('exiting');
  closing=null;
  sheet.replaceChildren();formState={};
  if(location.hash==='#ask')history.replaceState(null,'',location.pathname+location.search);
  if(destination) {
   const anchor=one(destination);
   if(!anchor) {goTo(one('.brand').href.split('#')[0]+destination);return}
   if(typeof manualSelection!=='undefined')manualSelection=false;
   anchor.tabIndex=-1;anchor.focus({preventScroll:true});glideTo(anchor,destination)
  } else if(returnTo?.isConnected) returnTo.focus({preventScroll:true});
  returnTo=null;
 }
 if(reduced.matches)finish();else closing=setTimeout(finish,290);
}
// A quick glide to a section. The first frame moves at once, and the visitor's
// own scrolling always wins.
function glideTo(anchor,hash) {
 const root=document.documentElement;
 const from=scrollY, start=performance.now(), time=reduced.matches?0:420;
 const events=['wheel','touchstart','keydown','pointerdown'];
 // Added before moving, so Back returns to where the visitor was.
 if(location.hash!==hash)history.pushState(null,'',hash);
 let stopped=false;
 const stop=()=>{stopped=true};
 for(const name of events)addEventListener(name,stop,{passive:true});
 function finish() {
  for(const name of events)removeEventListener(name,stop);
  if(stopped)return;
  // The browser sets the exact final position and focus point.
  root.style.scrollBehavior='auto';
  location.replace(hash);
  root.style.scrollBehavior='';
 }
 function step() {
  const part=time?Math.min(1,(performance.now()-start)/time):1;
  if(stopped||part===1){finish();return}
  // Measured on every frame, as sections can still change height.
  const goal=scrollY+anchor.getBoundingClientRect().top-(parseFloat(getComputedStyle(root).scrollPaddingTop)||0);
  const end=between(goal,0,root.scrollHeight-innerHeight);
  window.scrollTo({top:from+(end-from)*(1-Math.pow(1-part,3)),behavior:'instant'});
  requestAnimationFrame(step);
 }
 step();
}
/* The four main pages change inside the open page. The menu stays in place, so
   the glass keeps moving and no click falls into a gap between two pages.
   Addresses, Back, new tabs and direct visits work as usual, and anything
   unexpected falls back to an ordinary page load. */
const pageKey=url=>{
 const u=new URL(url,location.href);
 return u.origin+u.pathname.replace(/index\.html$/,'');
};
const mainPages=['','treatments/','about-us/','patient-guides/'].map(path=>pageKey(studioBase+path));
const pages=new Map();
const siteLinks=root=>[...all('.navlinks a,.brand',root),one('.footer-home',root)];
let currentKey=pageKey(location.href), turn=0, saving=0, settling=null;
function describePage(doc,url,live=false) {
 return {
  url,live,main:one('main',doc),title:doc.title,name:doc.body.dataset.page,
  about:one('meta[name=description]',doc)?.content||'',
  links:siteLinks(doc).map(a=>{
   const href=a.getAttribute('href');
   return [href.startsWith('#')?href:new URL(href,url).href,a.getAttribute('aria-current')];
  }),
  scripts:all('script[src]',doc).map(s=>new URL(s.getAttribute('src'),url).href),
  styles:all('link[rel=stylesheet]',doc).map(l=>new URL(l.getAttribute('href'),url).href),
  extras:all('body > #t-focus',doc)
 };
}
const loadedScripts=new Set(all('script[src]').map(s=>s.src));
if(mainPages.includes(currentKey)) {
 pages.set(currentKey,describePage(document,location.href,true));
 // Shared parts stay when the address changes, so their links must be complete.
 for(const link of all('head > link[href]'))link.href=link.href;
 const shared=all('body > :not(main)').flatMap(el=>[el,...all('template',el)]).map(el=>el.content||el);
 for(const part of shared)for(const el of all('[src],a[href]',part)) {
  const name=el.hasAttribute('src')?'src':'href', value=el.getAttribute(name);
  if(!value.startsWith('#'))el.setAttribute(name,new URL(value,location.href).href);
 }
}
function fetchPage(url) {
 const key=pageKey(url);
 if(!pages.has(key)) {
  const address=url.split('#')[0];
  const request=fetch(address,{cache:'no-cache'}).then(async response=>{
   if(!response.ok)throw Error('Page unavailable');
   const page=describePage(new DOMParser().parseFromString(await response.text(),'text/html'),address);
   if(!page.main||!page.name)throw Error('Unexpected page');
   // Styles, scripts and the first pictures are ready before anyone clicks.
   const have=new Set(all('link[rel=stylesheet]').map(l=>l.href));
   await Promise.all(page.styles.filter(href=>!have.has(href)).map(href=>new Promise(done=>{
    const link=document.createElement('link');
    link.rel='stylesheet';link.href=href;link.onload=link.onerror=done;
    one('link[rel=stylesheet]').before(link);
   })));
   for(const src of page.scripts)if(!loadedScripts.has(src)) {
    const link=document.createElement('link');
    link.rel='preload';link.as='script';link.href=src;
    document.head.append(link);
   }
   if(!navigator.connection?.saveData)for(const image of all('img[fetchpriority=high]',page.main)) {
    new Image().src=new URL(image.getAttribute('src'),address).href;
   }
   pages.set(key,page);
   return page;
  });
  pages.set(key,request);
  request.catch(()=>pages.delete(key));
 }
 return pages.get(key);
}
const runScript=src=>new Promise((done,fail)=>{
 const script=document.createElement('script');
 script.src=src;script.async=false;script.onload=done;script.onerror=fail;
 loadedScripts.add(src);
 document.head.append(script);
});
const jumpTo=top=>window.scrollTo({top,behavior:'instant'});
async function goTo(url,{push=true,top=0,focus=false}={}) {
 const key=pageKey(url), hash=new URL(url,location.href).hash, mine=++turn;
 if(key===currentKey) {
  const anchor=hash&&one(hash);
  if(push)glideTo(anchor||document.body,anchor?hash:'#top');
  return;
 }
 let page;
 try {
  page=pages.get(key);
  if(!page?.main)page=await fetchPage(url);
  // A page being set up for the first time finishes before it is replaced.
  if(settling)await settling;
  if(mine!==turn)return;
 } catch {
  if(push)location.assign(url);else location.reload();
  return;
 }
 clearTimeout(saving);
 if(push) {
  try {
   history.replaceState({...history.state,y:scrollY},'');
   history.pushState({y:0},'',page.url.split('#')[0]+hash);
  } catch {location.assign(url);return}
 }
 const old=one('main'), next=page.main;
 currentKey=key;
 if(drawer.open)dismiss();
 one('#t-focus[open]')?.close();
 const fresh=!page.live;
 if(fresh)next.style.opacity='0';
 old.replaceWith(next);
 document.title=page.title;
 document.body.dataset.page=page.name;
 const about=one('meta[name=description]');
 if(about)about.content=page.about;
 siteLinks(document).forEach((a,i)=>{
  const [href,current]=page.links[i];
  a.setAttribute('href',href);
  if(current)a.setAttribute('aria-current',current);else a.removeAttribute('aria-current');
 });
 const place=()=>{
  const anchor=hash&&!top&&one(hash);
  if(anchor)anchor.scrollIntoView({behavior:'instant'});else jumpTo(top);
 };
 place();
 if(fresh) {
  page.live=true;
  for(const extra of page.extras)if(!document.getElementById(extra.id))document.body.append(extra);
  settling=Promise.all(page.scripts.filter(src=>!loadedScripts.has(src)).map(runScript));
  try{await settling}catch{location.reload();return}
  settling=null;
  next.style.opacity='';
 }
 if(mine!==turn)return;
 window.dispatchEvent(new Event('page:show'));
 place();
 requestAnimationFrame(()=>{if(mine===turn)place()});
 if(!reduced.matches)next.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'});
 if(focus){next.tabIndex=-1;next.focus({preventScroll:true})}
}
document.addEventListener('click',e=>{
 const link=e.target.closest?.('a[href]');
 if(!link||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.target||link.hasAttribute('download'))return;
 if(!/^https?:$/.test(link.protocol)||!mainPages.includes(currentKey)||!mainPages.includes(pageKey(link.href)))return;
 const same=pageKey(link.href)===currentKey;
 // Other links within a page keep the browser's own behaviour.
 if(same&&!link.closest('.navlinks,.brand,.footer-home'))return;
 if(same&&link.hash&&!one(link.hash))return;
 e.preventDefault();
 goTo(link.href,{focus:!e.detail&&e.isTrusted});
});
window.addEventListener('popstate',e=>{
 if(mainPages.includes(currentKey)&&pageKey(location.href)!==currentKey)goTo(location.href,{push:false,top:e.state?.y||0});
});
// Remember the place on each page for Back and Forward.
window.addEventListener('scroll',()=>{
 clearTimeout(saving);
 saving=setTimeout(()=>history.replaceState({...history.state,y:scrollY},''),300);
},{passive:true});
function readyPages() {
 for(const key of mainPages) {
  const link=siteLinks(document).find(a=>pageKey(a.href)===key);
  if(link&&key!==currentKey)fetchPage(link.href).catch(()=>{ /* A click then loads the page normally. */ });
 }
}
if(mainPages.includes(currentKey)) {
 if(document.readyState==='complete')setTimeout(readyPages,100);
 else window.addEventListener('load',()=>setTimeout(readyPages,100));
}
closeButton.addEventListener('click',()=>dismiss());
drawer.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
drawer.addEventListener('click',e=>{if(e.target===drawer)dismiss()});
function storySections(sections){
 return sections.map(([title,text,photo,alt])=>'<section><h3>'+title+'</h3><p>'+text+'</p>'+(photo?'<img class="section-photo" src="'+studioBase+'images/'+photo+'.webp" width="1024" height="1024" loading="lazy" decoding="async" alt="'+alt+'">':'')+'</section>').join('');
}
function readGuide(i){
 const g=guides[i];
 const visible=all('.guide-list .library-entry:not([hidden])').map(entry=>Number(entry.dataset.guide));
 const order=visible.length>1&&visible.includes(i)?visible:guideOrder;
 const next=order[(order.indexOf(i)+1)%order.length];
 panel('Patient Guides','<div class="meta">'+g.topic+'<i></i>'+readTime(g)+'</div><h2 id="drawer-heading">'+g.title+'</h2><p class="intro">'+g.intro+'</p><img class="feature" src="'+studioBase+'images/'+g.photo+'.webp" width="600" height="360" alt="">'+storySections(g.sections)+
 '<section class="sources"><h3>Further reading</h3>'+g.sources.map(([label,link])=>'<a class="ref-link" href="'+link+'" rel="noopener noreferrer" target="_blank">'+label+'</a>').join('')+
 '<p class="minor">This guide offers general information. Ask your dentist about your own symptoms and treatment options.</p></section><button class="next-story" data-guide="'+next+'"><span><span class="eyebrow">Next guide</span>'+guides[next].title+'</span>'+icon('book')+'</button>',true);
}
function profile(){
 panel('About Dr Analise',one('#about-panel').innerHTML,true,studioBase+'about-us/');
 window.dispatchEvent(new Event('about:panel'));
}
function menu() {
 panel('Zerafa Dental Studio','<div class="drawer-menu"><h2 id="drawer-heading" class="visually-hidden">Navigation</h2><nav aria-label="Mobile" class="mobile-links">'+all('.navlinks a').map(a=>a.outerHTML).join('')+'</nav><button class="underlink ask-mobile" data-open="ask">'+icon('chat')+'Ask Molto</button><button data-open="booking" class="pill primary">'+icon('calendar')+'Book an appointment</button></div>');
 liquidGlass(one('.mobile-links',sheet),'y');
}

// Appointment details stay in the open form until the visitor sends them.
// A request is only called sent once the form service has accepted it, and never called booked.
const sendsOnline=()=>/^[\w-]+$/.test(practice.formId);
// Only a studio-configured destination and an administrative greeting go into the URL.
function directWhatsApp(topic='question') {
 const n=practice.whatsapp;
 if(!/^[1-9][0-9]{6,14}$/.test(n)) return '';
 const greeting=topic==='appointment' ? 'Hello Zerafa Dental Studio, could you help me arrange an appointment?' : 'Hello Zerafa Dental Studio, I have a question for the team following my visit to your website.';
 return 'https://wa.me/'+n+'?text='+encodeURIComponent(greeting);
}
function isPhone(value) {
 const digits=value.replace(/\D/g,'');
 return /^[+]?[0-9 ()-]+$/.test(value.trim())&&digits.length>=7&&digits.length<=15;
}
function rememberForm(){
 const form=one('#request-form');
 if(form) formState={...formState,...Object.fromEntries(new FormData(form))};
}
// Hands a message to the form service, which emails it to the studio.
async function deliver(text,email='') {
 const blocks=text.filter(([,value])=>value?.trim()).map(([name,value])=>({type:'text',name,value:value.trim()}));
 if(email.trim())blocks.unshift({type:'sender',properties:{email:email.trim()}});
 const response=await fetch('https://forminit.com/f/'+practice.formId,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({blocks}),signal:AbortSignal.timeout(15000)});
 const answer=await response.json();
 if(!response.ok||answer.success!==true)throw new Error(answer.error||'Not accepted');
}
function sendRequest(f) {
 return deliver([['Name',f.name],['Phone',f.phone],['Reply-by',f.reply?'WhatsApp':'Email or phone'],['Reason-for-visit',f.treatment||'I’d like advice'],['Preferred-date',f.date||'Flexible'],['Time-of-day',f.time],['Message',f.message]],f.email);
}
function requestSent() {
 const f=formState;
 panel('Appointments','<h2 id="drawer-heading">Thank you. Your request has been sent.</h2><p class="sent-note"></p><p>Your appointment is confirmed once we agree a date and time with you. If it’s urgent, please call us.</p>'+
 '<div class="action-row"><a class="pill light" href="tel:'+practice.tel+'">'+icon('phone')+'Call the studio</a><button class="pill primary" type="button" data-open="done">Done</button></div>');
 one('.sent-note').textContent=f.reply?'The studio will reply on WhatsApp to '+f.phone.trim()+'.':'The studio will reply to '+f.email.trim()+(f.phone.trim()?' or call '+f.phone.trim():'')+'.';
}
function booking(visit, reply=false) {
 rememberForm();
 const online=sendsOnline();
 if(visit!==undefined) formState.treatment=treatments[visit]?.title||'';
 formState.reply=reply;
 const hasWA=Boolean(directWhatsApp());
 const choices='<div class="contact-choices"><a href="tel:'+practice.tel+'">'+icon('phone')+'<span>Call the studio<small>+356 2778 2835</small></span></a>'+
 (hasWA?'<a href="'+directWhatsApp('appointment')+'" rel="noopener noreferrer" target="_blank">'+icon('whatsapp')+'<span>WhatsApp<small>Open chat</small></span></a>':
 '<button type="button" class="wa-choice" data-open="'+(reply?'booking':'callback')+'">'+icon(reply?'email':'whatsapp')+'<span>'+(reply?'Email reply<small>Switch to email</small>':'WhatsApp<small>Request a reply</small>')+'</span></button>')+'</div>';
 const h=reply?'Ask for a WhatsApp reply':'Request an appointment';
 const intro=reply?'Ask the studio to reply on WhatsApp. Include your mobile number with its country code.':'Tell us when you’d like to come in. We’ll confirm your visit with you.';
 panel('Appointments','<h2 id="drawer-heading">'+h+'</h2><p>'+intro+'</p>'+choices+
 '<form id="request-form">'+
 '<label class="field">Full name<input name="name" type="text" required autocomplete="name" maxlength="95" pattern=".*\\S.*" placeholder="Your full name"></label>'+
 '<label class="field">'+(reply?'<span>Email address <small>(optional)</small></span>':'Email address')+'<input name="email" type="email" autocomplete="email" maxlength="120" pattern="[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}" title="name@example.com" placeholder="name@example.com" '+(reply?'':'required')+'></label>'+
 '<label class="field">'+(reply?'WhatsApp number':'<span>Phone number <small>(optional)</small></span>')+'<input type="tel" autocomplete="tel" name="phone" maxlength="26" placeholder="+356" '+(reply?'required':'')+'></label>'+
 '<label class="field">Reason for visit<span class="select-wrap"><select name="treatment"><option value="">I’d like advice</option>'+treatments.map(t=>'<option>'+t.title+'</option>').join('')+'</select>'+icon('down')+'</span></label>'+
 '<div class="form-pair"><label class="field"><span>Preferred date <small>(optional)</small></span><input type="date" name="date"></label>'+
 '<label class="field">Time of day<span class="select-wrap"><select name="time"><option>Flexible</option><option>Morning</option><option>Afternoon</option></select>'+icon('down')+'</span></label></div>'+
 '<label class="field"><span>Message <small>(optional)</small></span><textarea name="message" rows="3" maxlength="1000" placeholder="Anything we should know before we reply"></textarea></label>'+
 '<label class="form-trap" aria-hidden="true">Leave this empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label>'+
 '<p class="request-note">'+(online?'We use these details to answer your request. They reach our inbox through Forminit, our form service.':'You’ll review the message before sending it in your email app.')+' Please leave out medical details.</p>'+
 '<button class="pill primary" type="submit">'+(online?'Send request':'Review request')+'</button><div class="send-problem" role="alert"></div></form><div class="form-links"><button type="button" class="underlink" data-open="ask">Ask Molto '+icon("chat")+'</button></div>');
 const form=one('#request-form');
 const now=new Date();
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Malta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 form.elements.date.min=[parts.year,parts.month,parts.day].join('-');
 for(const key of ['name','email','phone','treatment','date','time','message']){
  if(formState[key]!==undefined)form.elements[key].value=formState[key];
 }
 const tel=form.elements.phone;
 function checkPhone(){
  const valid=!tel.value&&!reply||isPhone(tel.value);
  tel.setCustomValidity(valid?'':'Please enter a valid phone number, including the country code.');
 }
 tel.addEventListener('input',checkPhone);
 let sending=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();checkPhone();
  if(sending||!form.reportValidity())return;
  rememberForm();
  if(!online){reviewRequest();return}
  const button=one('[type=submit]',form), problem=one('.send-problem',form);
  sending=true;button.textContent='Sending…';button.setAttribute('aria-disabled','true');problem.replaceChildren();
  try{
   // People never see the trap field, so only automatic spam fills it in.
   if(formState.website)throw new Error('Trap field filled');
   await sendRequest(formState);
   if(form.isConnected&&!closing)requestSent();
  }catch{
   if(!form.isConnected)return;
   sending=false;button.textContent='Try again';button.removeAttribute('aria-disabled');
   problem.innerHTML='<p>Sorry, we couldn’t confirm that your request was sent. Your details are still here. Please try again, call us or email it instead.</p><div class="action-row"><a class="pill light" href="tel:'+practice.tel+'">'+icon('phone')+'Call the studio</a><button class="pill light" type="button" data-open="email-request">'+icon('email')+'Email it instead</button></div>';
   problem.scrollIntoView({block:'nearest',behavior:reduced.matches?'auto':'smooth'});
  }
 });
}
function reviewRequest() {
 const f=formState;
 const date=f.date ? new Date(f.date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : 'Flexible';
 const body=['Hello Zerafa Dental Studio,','',
  'I would like to request an appointment'+(f.treatment?' for '+f.treatment.toLowerCase():' and discuss my options')+'.',
  'Preferred date: '+date,'Time of day: '+f.time,
  ...(f.email.trim()?['Email: '+f.email.trim()]:[]),
  ...(f.phone.trim()?[ (f.reply?'WhatsApp number: ':'Phone number: ')+f.phone.trim() ]:[]),
  ...(f.message.trim()?['',f.message.trim()]:[]),
  '',(f.reply?'Could you please reply on WhatsApp to discuss availability?':'Please let me know which appointments are available.'),
  '','Kind regards,',f.name.trim()
 ].join('\n');
 panel('Appointments','<h2 id="drawer-heading">Review your request</h2><p>To <strong>'+practice.email+'</strong></p><div class="preview-text"></div><p class="request-note">Open your email app and press Send there. The studio will contact you to confirm a date and time.</p>'+
 '<div class="action-row"><button class="pill light" data-open="edit">Edit details</button><a class="pill primary" id="open-email">'+icon('email')+'Open email app</a></div>'+
 '<div class="form-links"><button class="underlink copy-request" type="button">'+icon('copy')+'Copy request</button></div><p class="feedback minor" role="status"></p>');
 one('.preview-text').textContent=body;
 one('#open-email').href='mailto:'+practice.email+'?subject='+encodeURIComponent('Appointment request'+(f.reply?' – WhatsApp reply requested':''))+'&body='+encodeURIComponent(body);
 one('.copy-request').addEventListener('click',async()=>{
  try{
   await navigator.clipboard.writeText(body);
   one('.feedback').textContent='Request copied. Paste it into an email to the studio.';
  }catch{
   const range=document.createRange();range.selectNodeContents(one('.preview-text'));getSelection().removeAllRanges();getSelection().addRange(range);
   one('.feedback').textContent='Select Copy to copy the highlighted request.';
  }
 });
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-open],[data-guide],.mobile-links a,#drawer .studio-address');
 if(!action) return;
 if(action.matches('a')){
  if(action.hash && pageKey(action.href)===currentKey && !e.metaKey && !e.ctrlKey && !e.shiftKey){
   e.preventDefault();dismiss(action.hash);
  }
  return;
 }
 if(action.dataset.guide!==undefined) {readGuide(Number(action.dataset.guide));return}
 switch(action.dataset.open){
  case 'menu':menu();break;
  case 'ask':rememberForm();openAssistant();break;
  case 'profile':profile();break;
  case 'treatment':treatmentDetail();break;
  case 'booking':booking(action.dataset.visit);break;
  case 'callback':booking(undefined,true);break;
  case 'edit':booking(undefined,formState.reply);break;
  case 'email-request':rememberForm();reviewRequest();break;
  case 'done':dismiss();break;
 }
});

// Do not restore an open menu when returning via the browser’s Back button.
window.addEventListener('pageshow',e=>{
 if(e.persisted && drawer.open && one('.drawer-menu',sheet)) dismiss();
});

// Liquid glass for the main menu. One capsule glides between the options on a
// spring and stretches with its speed. It stays behind the words, so the
// lettering is always whole and sharp.
// axis is 'x' for the header row and 'y' for the list in the mobile menu.
function liquidGlass(list,axis) {
 const links=all('a',list);
 const across=axis==='x';
 const glass=document.createElement('span');
 glass.className='nav-glass';
 glass.setAttribute('aria-hidden','true');
 list.append(glass);
 list.classList.add('has-glass');
 const now={x:0,y:0,w:0,h:0}, speed={x:0,y:0,w:0,h:0};
 // Sizes are read once, not on every movement of the pointer.
 let sizes=[];
 const measure=()=>{sizes=links.map(a=>({x:a.offsetLeft,y:a.offsetTop,w:a.offsetWidth,h:a.offsetHeight}))};
 let goal=null, chosen=-1, frame=0, last=0, leaving=0;
 function paint() {
  const stretch=reduced.matches?0:Math.min(.09,Math.abs(speed[axis])*.00009);
  const long=1+stretch, thin=1-stretch*.6;
  glass.style.width=now.w+'px';
  glass.style.height=now.h+'px';
  glass.style.transform='translate3d('+now.x+'px,'+now.y+'px,0) scale('+(across?long:thin)+','+(across?thin:long)+')';
 }
 function settle(){for(const k in now){now[k]=goal[k];speed[k]=0}}
 function tick(time) {
  frame=0;
  if(!goal||!glass.isConnected)return;
  let left=between((time-last)/1000,.001,.034);
  last=time;
  while(left>0) {
   const dt=Math.min(.006,left);
   for(const k in now) {
    speed[k]+=(300*(goal[k]-now[k])-33*speed[k])*dt;
    now[k]+=speed[k]*dt;
   }
   left-=dt;
  }
  const restless=Object.keys(now).some(k=>Math.abs(goal[k]-now[k])>.08||Math.abs(speed[k])>2);
  if(!restless)settle();
  paint();
  if(restless)frame=requestAnimationFrame(tick);
 }
 function moveTo(i) {
  clearTimeout(leaving);
  if(!sizes[i]?.w)measure();
  const a=links[i], box=sizes[i], fresh=!goal;
  if(!box?.w)return;
  if(chosen!==i||fresh) {
   const gap=across&&sizes[1]?sizes[1].x-sizes[0].x-sizes[0].w:0;
   const pad=across?between(gap*.42,8,26):16;
   const h=across?box.h-2:box.h-12;
   goal={x:box.x-pad,y:box.y+(box.h-h)/2,w:box.w+2*pad,h};
   chosen=i;
   links.forEach(link=>link.classList.toggle('in-glass',link===a));
   if(fresh||reduced.matches){settle();paint()}
   else if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  list.classList.add('glass-on');
 }
 function clear() {
  clearTimeout(leaving);
  list.classList.remove('glass-on','glass-press');
  for(const link of links)link.classList.remove('in-glass');
  chosen=-1;
  leaving=setTimeout(()=>{goal=null;cancelAnimationFrame(frame);frame=0},260);
 }
 // The closest option wins, so the glass never blinks out in the gaps.
 function follow(e) {
  if(!sizes.length)measure();
  const box=list.getBoundingClientRect();
  const at=across?e.clientX-box.left:e.clientY-box.top;
  let best=0,near=Infinity;
  sizes.forEach((s,i)=>{
   const size=across?s.w:s.h;
   const away=Math.max(0,Math.abs(at-(across?s.x:s.y)-size/2)-size/2);
   if(away<near){near=away;best=i}
  });
  moveTo(best);
 }
 let touch=null, ignoreUntil=0, pressedAt=0, releasing=0;
 // Even the quickest click sinks the option fully before it springs back.
 const sink=110;
 function press() {
  clearTimeout(releasing);
  pressedAt=performance.now();
  list.classList.add('glass-press');
 }
 function release() {
  const wait=Math.max(0,sink-(performance.now()-pressedAt));
  clearTimeout(releasing);
  releasing=setTimeout(()=>list.classList.remove('glass-press'),wait);
 }
 list.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button)return;
  if(e.pointerType!=='mouse')touch={x:e.clientX,y:e.clientY,slid:false};
  follow(e);
  press();
 });
 list.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return;
  if(e.pointerType==='mouse'){follow(e);return}
  if(!touch)return;
  if(Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>12&&!touch.slid){touch.slid=true;release()}
  follow(e);
 });
 // Slide a finger along the menu and let go to open that option.
 list.addEventListener('pointerup',e=>{
  if(!touch){release();return}
  const {slid}=touch;
  touch=null;
  const box=list.getBoundingClientRect();
  const inside=e.clientX>box.left-30&&e.clientX<box.right+30&&e.clientY>box.top-16&&e.clientY<box.bottom+16;
  if(slid&&!inside){clear();return}
  if(slid)press();
  release();
  if(slid&&chosen>=0) {
   const link=links[chosen];
   ignoreUntil=performance.now()+80;
   link.click();
  }
  leaving=setTimeout(clear,560);
 });
 // A browser may still send the tap for the option where the slide began.
 list.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  if(performance.now()<ignoreUntil){e.preventDefault();e.stopPropagation();return}
  const link=e.target.closest('a');
  if(!link||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  // The click is never held back. The animation runs alongside it.
  if(!e.detail){moveTo(links.indexOf(link));press();release()}
 },true);
 list.addEventListener('pointercancel',()=>{touch=null;clear()});
 // Slipping off the edge for a moment doesn't make the glass blink.
 list.addEventListener('pointerleave',e=>{
  if(e.pointerType!=='mouse')return;
  release();
  clearTimeout(leaving);
  leaving=setTimeout(clear,130);
 });
 list.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});
 list.addEventListener('focusin',e=>{if(e.target.matches('a:focus-visible'))moveTo(links.indexOf(e.target))});
 list.addEventListener('focusout',e=>{if(!list.contains(e.relatedTarget)&&!list.matches(':hover'))clear()});
 for(const a of links)a.draggable=false;
 if(across) {
  window.addEventListener('resize',()=>{measure();clear()});
  document.fonts.ready.then(measure);
 }
 // Leave ordinary scrolling alone when a short screen can't show the full menu.
 if(!across)list.classList.toggle('glass-slide',scrollbox.scrollHeight<=scrollbox.clientHeight+1);
}
liquidGlass(one('.navlinks'),'x');

// The page fades in softly after the check-up film has lifted away.
function afterFilm() {
 let left=0;
 try{left=+sessionStorage.getItem('film-left');sessionStorage.removeItem('film-left')}catch{}
 if(!left||Date.now()-left>4000||reduced.matches)return;
 one('main').animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});
}
afterFilm();
window.addEventListener('pageshow',e=>{if(e.persisted)afterFilm()});
