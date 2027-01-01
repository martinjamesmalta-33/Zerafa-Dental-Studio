'use strict';
// The film: 328 pictures, closer together near a message. Every message rests on one of them,
// its picture number in `at`. `focus` is the middle of interest, for narrow screens.
const FRAME_COUNT = 328;
// Screens of scrolling between one message and the next, then at each message.
const MOVES = [1, .95, 1, .75, .7, .8, .95, .7];
const REST = .16;

const STAGES = [
  {
    at: 0, focus: 0.5,
    heading: 'Your smile deserves a closer look.',
    body: 'A routine dental check-up helps identify potential concerns before they become bigger problems.'
  },
  {
    at: 54, focus: 0.53,
    heading: 'Detect cavities early.',
    body: 'Even small areas of tooth decay can develop without obvious symptoms. Routine examinations help identify problems before they progress.'
  },
  {
    at: 102, focus: 0.545,
    heading: 'More than just a clean smile.',
    body: 'Professional examinations uncover plaque accumulation and food trapped between teeth—highlighting areas where daily brushing may not be enough.'
  },
  {
    at: 156, focus: 0.535,
    heading: 'Healthy gums matter.',
    body: 'Routine check-ups identify early signs of gum inflammation, localized infection, and periodontal disease, allowing timely assessment and care.'
  },
  {
    at: 187, focus: 0.5,
    heading: 'Subtle shifts can affect your bite.',
    body: 'Gradual tooth movement and minor bite misalignment often go unnoticed. Early evaluation helps prevent uneven wear and long-term jaw strain.'
  },
  {
    at: 215, focus: 0.49,
    heading: 'Your oral health goes beyond your teeth.',
    body: 'Your tongue, cheeks, and surrounding soft tissues are also examined for irritation, accidental biting, and unusual surface changes.'
  },
  {
    at: 250, focus: 0.53,
    heading: 'Early detection can make a difference.',
    body: 'A careful visual screening helps identify concerning polyps, persistent sores, or unusual tissue changes that may require further clinical assessment.'
  },
  {
    at: 298, focus: 0.5,
    heading: 'One appointment. A clearer picture of your oral health.',
    body: 'Regular dental examinations bring every detail together—monitoring your teeth, gums, and soft tissues to support preventive care.'
  },
  {
    at: 327, focus: 0.5,
    heading: 'Keep your smile healthy. Keep it confident.',
    body: 'Make routine dental check-ups part of your commitment to lifelong oral health.',
    cta: 'Book Your Dental Check-up'
  }
];

(() => {
  const view = document.querySelector('#view');
  const film = document.querySelector('#film');
  const ctx = film.getContext('2d');
  const track = document.querySelector('#journey');
  const loading = document.querySelector('#loading');
  const dots = document.querySelector('#dots');
  const captions = document.querySelector('#captions');
  const back = document.querySelector('#back');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!navigator.connection?.saveData;
  const compact = saveData || Math.min(innerWidth,innerHeight) <= 600;
  const last = STAGES.length - 1;
  const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
  const mix = (a,b,f) => a + (b-a)*f;
  const ease = x => { x = clamp(x); return x*x*(3-2*x); };
  const maxScroll = () => Math.max(1,track.offsetHeight - innerHeight);
  // Where each message starts and ends, in screens from the top.
  const rests=[];
  STAGES.forEach((_,i)=>{
    const from=i?rests[i-1].to+MOVES[i-1]:0;
    rests.push({from,to:from+(i&&i<last?REST:REST*.6)});
  });
  const LENGTH=rests[last].to;
  track.style.height=(LENGTH+1)*100+'vh';
  const centre=i=>i===0?0:i===last?LENGTH:(rests[i].from+rests[i].to)/2;
  const sceneAt=position=>{
    for(let i=0;i<last;i++)if(position<(rests[i].to+rests[i+1].from)/2)return i;
    return last;
  };
  // The film runs evenly from message to message and only slows a little there.
  const share=(position,i)=>clamp((position-rests[i-1].to)/MOVES[i-1]);
  const frameTime=position=>{
    for(let i=0;i<=last;i++){
      if(position<=rests[i].to){
        if(!i||position>=rests[i].from)return STAGES[i].at;
        const u=share(position,i);
        return mix(STAGES[i-1].at,STAGES[i].at,mix(u,ease(u),.35));
      }
    }
    return STAGES[last].at;
  };
  // The reverse: where to scroll to have this picture on screen.
  const placeOf=n=>{
    const i=STAGES.findIndex(s=>s.at>=n-.001);
    if(i<0)return LENGTH;
    if(Math.abs(STAGES[i].at-n)<.02)return centre(i);
    let low=rests[i-1].to,high=rests[i].from;
    for(let k=0;k<18;k++){const middle=(low+high)/2;if(frameTime(middle)<n)low=middle;else high=middle}
    return low;
  };

  // Back restores the exact card or open preview in the referring tab.
  // A direct visit has a normal link back to the treatment selector.
  if ('scrollRestoration' in history) history.scrollRestoration='manual';
  const landing = performance.getEntriesByType('navigation')[0];
  if (landing?.type !== 'back_forward') window.scrollTo(0,0);
  if (document.referrer) {
    const from = new URL(document.referrer);
    const root = new URL('./',location.href);
    const originPage = from.pathname.startsWith(root.pathname) ? from.pathname.slice(root.pathname.length) : null;
    if (from.origin === root.origin && originPage !== null &&
        /^(?:treatments\/?)?(?:index(?:\.html)?)?$/.test(originPage)) {
      back.href = originPage.startsWith('treatments') ? 'treatments/#check-ups' : './#treatments';
      back.addEventListener('click', e => {
        if (history.length<2 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        history.back();
      });
    }
  }

  const sections = STAGES.map((stage,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',stage.heading);
    button.setAttribute('aria-controls','captions');
    button.addEventListener('click',() => goToScene(i));
    dots.append(button);
    const section = document.createElement('section');
    section.setAttribute('aria-hidden','true');
    if (!i || i===last) section.className = 'portrait';
    const title = document.createElement('h2');
    title.textContent = stage.heading;
    const body = document.createElement('p');
    body.textContent = stage.body;
    section.append(title,body);
    if (stage.cta) {
      const book = document.createElement('a');
      book.href = 'treatments/#book-dental-checkup';
      book.textContent = stage.cta;
      book.className = 'booking';
      section.append(book);
    }
    captions.append(section);
    return section;
  });

  // The film never rests between two messages. When the scrolling fades, it
  // plays on by itself to the next message in that direction, with the speed it
  // already has, and the page follows unseen. Dots, arrows and Page keys use
  // the same movement. Any new scroll takes over from the picture on show.
  let bound=-1,asked=false,touching=false,way=1,lastTop=scrollY,lastMove=0,placed=-1;
  function place(p){
    placed=Math.round(maxScroll()*clamp(p/LENGTH)*2)/2;
    if(Math.abs(scrollY-placed)>.5)window.scrollTo({top:placed,behavior:'instant'});
    else placed=-1;
    lastTop=scrollY;
    position=p;
    showHint(p);keepStills();
  }
  function goToScene(i) {
    i=clamp(i,0,last);
    if(reduce.matches){window.scrollTo({top:maxScroll()*centre(i)/LENGTH,behavior:'instant'});return}
    playTo(i,true);
  }
  function playTo(i,byButton=false){
    bound=stop=i;asked=byButton;
    target=STAGES[i].at;
    if(!raf)lastTick=performance.now()-16;
    priorities();pump();schedulePaint();
  }
  // Hand the page back at the picture on show, keeping its speed.
  function release(){
    if(bound<0)return;
    const spot=ahead();
    bound=-1;asked=false;
    // Usually the page is there already, and moving it would cut the new scroll short.
    if(Math.abs(spot-scrollY/maxScroll()*LENGTH)>.06)place(spot);
    target=clamp(frameTime(position),low,high);
  }
  // A little ahead of the picture on show, as it is during any scroll.
  function ahead(){
    const stop=STAGES[bound].at,next=head+speed*2/PULL;
    return placeOf(clamp(speed>0?Math.min(next,Math.max(stop,head)):Math.max(next,Math.min(stop,head)),0,END));
  }
  // Which message to play on to, or -1 while the page is still being scrolled.
  function nextStop(now){
    if(touching||reduce.matches||document.hidden||restoring())return -1;
    const quiet=now-lastMove;
    if(quiet<90)return -1;
    const near=rests.findIndex((_,i)=>Math.abs(position-centre(i))<.055);
    if(near>=0)return near;
    if(way>0){const i=rests.findIndex((_,i)=>centre(i)>position);return i<0?last:i}
    for(let i=last;i>=0;i--)if(centre(i)<position)return i;
    return 0;
  }
  // One scroll, one message. The first turn of the wheel, swipe or arrow key
  // sends the film straight to the next text, where it stops. How far the page
  // itself glides on makes no difference. A finger holds the film until it lets go.
  let byTouch=false,lastTurn=0,lastAmount=0,landed=0,stop=0,from=0,fingerY=0,low=0,high=FRAME_COUNT-1;
  function step(dir){
    // On the way, the same direction is the same scroll and the other one returns.
    const moving=Math.abs(head-STAGES[stop].at)>.6;
    if(moving&&dir===way)playTo(stop);
    else {
      const upcoming=STAGES.findIndex(s=>s.at>head+.6);
      let next=dir>0?(upcoming<0?last:upcoming):last;
      if(dir<0)while(next>0&&STAGES[next].at>=head-.6)next--;
      way=dir;
      playTo(next);
    }
  }
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||reduce.matches||!e.deltaY)return;
    byTouch=false;
    const now=performance.now(),amount=Math.abs(e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?innerHeight:1)),dir=e.deltaY>0?1:-1;
    // A trackpad glides on after a swipe. Those fading steps are not a new scroll.
    const fading=now-lastTurn<120&&amount<=lastAmount+1&&dir===lastDir&&(amount<50||now-landed<500);
    lastTurn=now;lastAmount=amount;
    const fresh=dir!==lastDir||!fading&&now-landed>280;
    lastDir=dir;
    if(amount>=3&&fresh)step(dir);
    else playTo(stop);
  },{passive:true,capture:true});
  let lastDir=0;
  window.addEventListener('touchstart',e=>{
    if(reduce.matches||e.touches.length>1)return;
    fingerY=e.touches[0].clientY;
    from=stop;startHead=head;
    touching=byTouch=true;
    // While held, the film follows the finger, but never past the next message.
    low=STAGES.findLast(s=>s.at<head-.6)?.at??0;
    high=STAGES.find(s=>s.at>head+.6)?.at??END;
    release();
  },{passive:true,capture:true});
  for(const name of ['touchend','touchcancel'])window.addEventListener(name,e=>{
    if(e.touches.length||!touching)return;
    touching=false;low=0;high=END;
    lastMove=performance.now();
    const moved=fingerY-e.changedTouches[0].clientY;
    if(Math.abs(moved)<24)playTo(from);
    else {
      // Measured from where the finger started, not from where it pulled the film.
      const dir=moved>0?1:-1,rest=Math.abs(startHead-STAGES[from].at)<.6;
      let next=from;
      if(rest)next=clamp(from+dir,0,last);
      else if(dir>0){next=STAGES.findIndex(s=>s.at>startHead);if(next<0)next=last}
      else {next=last;while(next>0&&STAGES[next].at>=startHead)next--}
      way=dir;
      playTo(next);
    }
  },{passive:true,capture:true});
  let startHead=0;
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    const dir={PageDown:1,ArrowDown:1,' ':1,PageUp:-1,ArrowUp:-1}[e.key];
    if(!dir&&e.key!=='Home'&&e.key!=='End'||e.key===' '&&e.target.closest?.('button,a'))return;
    if(dots.contains(e.target)&&e.key.startsWith('Arrow'))return;
    e.preventDefault();
    if(e.repeat&&performance.now()-landed<280)return;
    if(!dir)goToScene(e.key==='Home'?0:last);
    else if(reduce.matches)goToScene(sceneAt(position)+dir);
    else if(!e.repeat&&bound>=0&&Math.abs(head-STAGES[bound].at)>.6&&dir===way)goToScene(bound+dir);
    else step(dir);
  });
  dots.addEventListener('keydown',e => {
    const step = ['ArrowUp','ArrowLeft'].includes(e.key) ? -1 : ['ArrowDown','ArrowRight'].includes(e.key) ? 1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = clamp([...dots.children].indexOf(e.target)+step,0,last);
    dots.children[next].focus({preventScroll:true});
    goToScene(next);
  });

  // Captions change over a fixed time in CSS, however fast the visitor scrolls,
  // so they never flicker or stop half faded.
  let active=-1,quiet=false;
  function showText(i,hush=false) {
    if (hush!==quiet) {
      quiet=hush;
      captions.classList.toggle('quiet',hush);
    }
    if (i===active) return;
    view.style.setProperty('--way',i>active?1:-1);
    if (active!==-1) {
      sections[active].setAttribute('aria-hidden','true');
      dots.children[active].removeAttribute('aria-current');
    }
    sections[i].setAttribute('aria-hidden','false');
    dots.children[i].setAttribute('aria-current','step');
    active=i;
  }

  // One camera for the entire film. Only source time, never the active
  // caption or the scroll direction, determines the crop.
  let layout,position=0;
  function measure(){
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt((compact?1550000:3600000)/(w*h)));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(film.width!==width)film.width=width;
    if(film.height!==height)film.height=height;
    ctx.setTransform(width/w,0,0,height/h,0,0);
    ctx.imageSmoothingQuality='medium';
    const css=getComputedStyle(view);
    const stack=css.getPropertyValue('--stack').trim()==='1';
    const shallow=css.getPropertyValue('--compact-landscape').trim()==='1';
    let line=h*.69;
    if(stack) {
      const room=Math.max(...sections.map(section=>section.offsetHeight));
      const safe=parseFloat(css.getPropertyValue('--safe-bottom'))||0;
      line=clamp(h-room-Math.max(safe+48,h*.068),h*.30,h*.63);
      view.style.setProperty('--copy-top',line+'px');
    } else if(!shallow) {
      line=h;
    }
    layout={w,h,stack,shallow,line};
    draw(true);
  }

  // Narrow screens follow the middle of interest from message to message.
  function focusX(n) {
    const i=clamp(STAGES.findIndex(s=>s.at>n)-1,0,last-1),a=STAGES[i],b=STAGES[i+1];
    return n>=STAGES[last].at?STAGES[last].focus:mix(a.focus,b.focus,ease((n-a.at)/(b.at-a.at)));
  }
  function feather(horizontal,solid,clear){
    const {w,h}=layout;
    const grad=horizontal?ctx.createLinearGradient(solid,0,clear,0):ctx.createLinearGradient(0,solid,0,clear);
    grad.addColorStop(0,'rgba(0,0,0,1)');
    grad.addColorStop(.24,'rgba(0,0,0,.98)');
    grad.addColorStop(.49,'rgba(0,0,0,.84)');
    grad.addColorStop(.77,'rgba(0,0,0,.26)');
    grad.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,w,h);
  }

  // Each layer is a picture with its opacity. Later layers cover earlier ones.
  function paint(sample,layers) {
    const {w,h,stack,shallow,line}=layout;
    const ratio=16/9;
    // Squarer windows move the picture a little further from the words.
    const tight=.045*clamp((1.68-w/h)/.2);
    let left=0,bottom=h,cutX=0,cutY=h,cx=w*.5,cy=h*.5;
    if(stack) {
      bottom=line+.038*h;
      cutY=line-.108*h;
      cy=bottom*.5;
    } else if(shallow) {
      left=.29*w;
      cutX=.545*w;
      cx=(.717+tight)*w;
    } else {
      // The words keep the left side and the picture the right, all the way.
      left=.2*w;
      cutX=.46*w;
      cx=(.71+tight)*w;
    }
    const dw=stack||shallow?Math.max(w-left,bottom*ratio):Math.max(w-left,h*ratio),dh=dw/ratio;
    const dx=clamp(cx-dw*focusX(sample),w-dw,left);
    const dy=clamp(cy-dh*.5,bottom-dh,0);
    ctx.clearRect(0,0,w,h);
    for(const {image,thumb,alpha} of layers){
      const iw=thumb<0?image.width:384,ih=thumb<0?image.height:216;
      const sx=thumb<0?0:thumb%8*iw,sy=thumb<0?0:Math.floor(thumb/8)*ih;
      ctx.globalAlpha=alpha;
      ctx.drawImage(image,sx,sy,iw,ih,dx,dy,dw,dh);
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='destination-out';
    if(cutX>left)feather(true,Math.max(dx,Math.min(left,cutX-w*.25)),cutX);
    if(bottom>cutY)feather(false,Math.min(dy+dh,Math.max(bottom,cutY+h*.15)),cutY);
    ctx.globalCompositeOperation='source-over';
  }

  // The compressed film arrives in twenty-frame groups. Decode only a
  // window around the playhead, not the entire film's worth of pixels.
  const GROUP=20, groups=Math.ceil(FRAME_COUNT/GROUP);
  const blobs=new Map(), ready=new Map(), fetching=new Set(), decoding=new Set(), failed=new Set();
  const loadingGroups=new Set(),badGroups=new Set(),loadedGroups=new Set();
  const END=FRAME_COUNT-1;
  const maxImages=compact ? 32 : 28;
  const decoders=clamp(Math.floor((navigator.hardwareConcurrency||4)*.75),3,6);
  const sparse=STAGES.map(s=>s.at);
  const VERSION='?v=23';
  const base='frames/'+(compact?'mobile/':'');
  // head is the playhead in pictures, speed is pictures a second.
  let head=0,target=0,speed=0,still=0;
  let near=[],network=[],groupOrder=[],firstPaint=true,raf=0,seek=null,lastKey='';
  const valid=k=>k>=0 && k<=END;
  function priorities(){
    if(reduce.matches){
      near=[still];network=[still,...sparse];groupOrder=[];
      return;
    }
    const way=speed<-.5||(Math.abs(speed)<=.5&&target<head-.5)?-1:1;
    // On a fast flick the screen can't show every picture, so skip evenly.
    const stride=Math.abs(speed)>130?3:Math.abs(speed)>65?2:1;
    const at=way>0?Math.floor(head):Math.ceil(head);
    const key=at+' '+way+' '+stride;
    if(key===lastKey)return;
    lastKey=key;
    const list=[at,at+way],grid=Math.round(at/stride)*stride;
    for(let j=1;j<maxImages;j++){
      list.push(grid+(stride>1?j:j+1)*way*stride);
      if(j<=4)list.push(at-j*way);
    }
    near=[...new Set(list)].filter(valid).slice(0,maxImages-3);
    network=at===0?[0]:[];
    const current=Math.floor(clamp(at,0,END)/GROUP);
    groupOrder=[];
    const add=i=>{if(i>=0 && i<groups)groupOrder.push(i)};
    add(current);
    if(saveData)return;
    for(let j=1;j<groups;j++){
      add(current+j*way);
      add(current-j*way);
    }
  }
  async function getGroup(i) {
    loadingGroups.add(i);
    try {
      const file=base+'sequence/'+String(i).padStart(2,'0')+'.bin'+VERSION;
      let response=await fetch(file,{priority:i===groupOrder[0]?'high':'low'}).catch(()=>null);
      if(!response?.ok)response=await fetch(file,{cache:'reload',priority:'high'});
      if(!response.ok)throw Error('Missing frame group');
      const buffer=await response.arrayBuffer();
      const view=new DataView(buffer);
      const items=[];
      let offset=0;
      for(let n=i*GROUP;n<Math.min((i+1)*GROUP,FRAME_COUNT);n++){
        const size=view.getUint32(offset,true);
        offset+=4;
        if(size>buffer.byteLength-offset || (!size && !items.length))throw Error('Incomplete frame group');
        const image=size?new Blob([new Uint8Array(buffer,offset,size)],{type:'image/webp'}):items[items.length-1];
        items.push(image);
        offset+=size;
      }
      if(offset!==buffer.byteLength)throw Error('Unexpected frame data');
      items.forEach((blob,j)=>{blobs.set(i*GROUP+j,blob);failed.delete(i*GROUP+j)});
      loadedGroups.add(i);
    } catch {
      badGroups.add(i);
      if(!seek && saveData)getSeekSheet();
    }
    finally {
      loadingGroups.delete(i);
      pump();
    }
  }
  // An inexpensive copy of the complete timeline covers fast seeks and
  // network delays. It shares the exact crop and position of the sharp film.
  async function getSeekSheet(){
    try {
      const r=await fetch('frames/seek.webp'+VERSION,{priority:'high'});
      if(!r.ok)return;
      seek=await pixels(await r.blob());
      pump();
      schedulePaint();
    } catch { /* Full-quality WebPs are available independently. */ }
  }
  function frameURL(n,small=compact && n===0){
    const stop=sparse.indexOf(n);
    if(reduce.matches&&stop>=0)return 'frames/stop_'+(stop+1)+'.webp'+VERSION;
    return 'frames/'+(small?'mobile/':'')+'frame_0001.webp'+VERSION;
  }
  async function getFrame(n) {
    fetching.add(n);
    try {
      let response=await fetch(frameURL(n),{priority:near.includes(n)?'high':'low'});
      if (!response.ok && compact) response=await fetch(frameURL(n,false));
      if (!response.ok) throw Error('Frame unavailable');
      blobs.set(n,await response.blob());
    } catch { failed.add(n); }
    finally {
      fetching.delete(n);
      pump();
    }
  }
  async function pixels(blob) {
    if (window.createImageBitmap) {
      try { return await createImageBitmap(blob); } catch { /* Older WebKit image decoder. */ }
    }
    const url=URL.createObjectURL(blob);
    try {
      const img=new Image();
      img.src=url;
      await img.decode();
      return img;
    } finally { URL.revokeObjectURL(url); }
  }
  async function decode(n) {
    decoding.add(n);
    try {
      const bitmap=await pixels(blobs.get(n));
      if (near.includes(n) || !ready.size) ready.set(n,bitmap);
      else bitmap.close?.();
      if(ready.size>maxImages){
        const outdated=[...ready.keys()].filter(k=>!shown.includes(k) && !near.includes(k));
        for(const k of outdated){
          ready.get(k).close?.();
          ready.delete(k);
          if(ready.size<=maxImages) break;
        }
      }
    } catch { failed.add(n); }
    finally {
      decoding.delete(n);
      schedulePaint();
      pump();
    }
  }

  // At a message the film settles on an extra sharp, full-size picture.
  const stills=new Map();let crisp=0;
  async function getStill(i){
    if(!STAGES[i]||stills.has(i)||reduce.matches||saveData)return;
    stills.set(i,null);
    try{
      const response=await fetch('frames/stop_'+(i+1)+'.webp'+VERSION,{priority:'low'});
      if(!response.ok)throw Error('Still unavailable');
      const image=await pixels(await response.blob());
      if(stills.has(i))stills.set(i,image);else image.close?.();
      schedulePaint();
    }catch{stills.delete(i)}
  }
  function keepStills(){
    const i=sceneAt(position);
    for(const [k,image] of stills)if(image&&Math.abs(k-i)>1){image.close?.();stills.delete(k)}
    for(const k of [i,i+1,i-1])getStill(k);
  }

  function pump(){
    if(document.hidden)return;
    for(const group of groupOrder){
      if(loadingGroups.size>=3)break;
      if(!loadedGroups.has(group)&&!loadingGroups.has(group)&&!badGroups.has(group))getGroup(group);
    }
    for(const n of network){
      if(fetching.size>=4)break;
      if(!blobs.has(n)&&!fetching.has(n)&&!failed.has(n))getFrame(n);
    }
    for(const n of near){
      if(decoding.size>=decoders)break;
      if(blobs.has(n)&&!ready.has(n)&&!decoding.has(n)&&!failed.has(n))decode(n);
    }
    if(firstPaint){
      const initial=near.slice(0,3);
      const count=initial.filter(n=>ready.has(n)||failed.has(n)).length;
      loading.firstElementChild.style.transform='scaleX('+(.06+.94*count/initial.length)+')';
      if(ready.has(near[0]) || (seek && (head>.5||failed.has(near[0]))) || count===initial.length){
        firstPaint=false;
        loading.classList.add('done');
        loading.setAttribute('aria-hidden','true');
        view.classList.add('ready');
        schedulePaint();
      }
    }
  }

  // Pictures on screen now, which must not be released.
  let shown=[],painted='',soft=0;
  function draw(force=false){
    if (!layout || firstPaint) return;
    const layers=[];
    let sample;
    if(reduce.matches){
      const image=ready.get(still);
      showText(sceneAt(position));
      if(!image)return;
      layers.push({image,thumb:-1,alpha:1});
      sample=still;shown=[still];
    } else {
      sample=head;
      const [scene,words]=sceneOf(head);
      showText(scene,!words);
      const [a,b,share]=around();
      // Slow movement blends neighbouring pictures. At film speed each one is
      // shown crisp, as a blend would look doubled.
      const part=mix(share,Math.round(share),ease((Math.abs(speed)-9)/11));
      const first=ready.get(a),second=ready.get(b);
      const sharp=first||second;
      if((!sharp||soft>0)&&seek)layers.push({image:seek,thumb:Math.round(sample*59/END),alpha:1});
      const over=layers.length?1-soft:1;
      if(sharp&&over>0){
        layers.push({image:sharp,thumb:-1,alpha:over});
        if(first&&second&&part>.004)layers.push({image:second,thumb:-1,alpha:part*over});
      }
      if(!layers.length){
        // Nothing for this moment yet. Leave the last picture in place.
        if(!force||!shown.length)return;
        const image=ready.get(shown[0]);
        if(!image)return;
        layers.push({image,thumb:-1,alpha:1});
      } else shown=[a,b];
      const i=sparse.indexOf(Math.round(head)),image=i<0?null:stills.get(i);
      const clear=crisp*(1-clamp(Math.abs(head-sparse[i])/.9));
      if(image&&clear>.003)layers.push({image,thumb:-1,alpha:ease(clear)});
    }
    const key=sample.toFixed(3)+layers.map(l=>l.thumb+':'+l.alpha.toFixed(3)).join();
    if(!force&&key===painted)return;
    painted=key;
    paint(sample,layers);
  }
  // The two pictures either side of the playhead and the share of the second.
  // A fast flick uses the nearest decoded picture, which the eye can't tell apart.
  function around(at=head){
    const k=clamp(Math.floor(at+.0001),0,END),part=clamp(at-k);
    const a=k,b=Math.min(k+1,END);
    if(ready.has(a)&&(ready.has(b)||part<.02))return [a,b,part];
    if(Math.abs(speed)>28){
      const reach=Math.abs(speed)>65?2:1;
      let best=-1,away=reach+.6;
      for(let j=k-reach;j<=k+1+reach;j++){
        if(valid(j)&&ready.has(j)&&Math.abs(j-at)<away){best=j;away=Math.abs(j-at)}
      }
      if(best>=0)return [best,best,0];
    }
    return [a,b,part];
  }
  const covered=at=>{
    const [a,b,part]=around(at);
    return ready.has(a)&&(a===b||part<.02||ready.has(b));
  };
  // The words come in just before their picture settles and leave soon after it
  // moves on, so the film is clear in between.
  function sceneOf(n){
    let i=STAGES.findIndex(s=>s.at>n)-1;
    if(i<0)return [last,true];
    const a=STAGES[i],b=STAGES[i+1],length=b.at-a.at;
    if(n>=b.at-clamp(length*.14,3,7))return [i+1,true];
    return [i,n<=a.at+clamp(length*.07,2,4)];
  }

  // The playhead follows the scroll position like a soft spring. It speeds up
  // and slows down gradually, so separate wheel steps join into one movement.
  const PULL=11, TOP_SPEED=150, CALM=66;
  let lastTick=0,lastScroll=0,waiting=0;
  function tick(now){
    raf=0;
    if(document.hidden)return;
    const dt=clamp((now-lastTick)/1000||.016,.001,.05);
    lastTick=now;
    let watch=false;
    if(!reduce.matches){
      if(bound<0){
        const i=nextStop(now);
        if(i<0)watch=now-lastMove<1500;
        else if(Math.abs(head-STAGES[i].at)>.01||Math.abs(target-STAGES[i].at)>.01)playTo(i);
      }
      // At rest, finish on a whole picture so that it is perfectly sharp.
      const goal=bound>=0?STAGES[bound].at:now-lastScroll>140?Math.round(target):target;
      const from=head;
      let at=head,v=speed;
      // By itself the film moves off softly and keeps a calm speed. A button may
      // ask for a longer way, which goes faster.
      const top=bound<0?TOP_SPEED:Math.max(CALM,Math.min(TOP_SPEED,Math.abs(goal-at)*.8)*(asked||Math.abs(goal-at)>160),Math.abs(speed));
      const push=bound<0?1e9:460;
      for(let left=dt;left>1e-6;){
        const h=Math.min(.004,left);
        let force=PULL*PULL*(goal-at)-2*PULL*v;
        if(force*(goal-at)>0)force=clamp(force,-push,push);
        v=clamp(v+force*h,-top,top);
        at+=v*h;
        left-=h;
      }
      if(Math.abs(goal-at)<.004&&Math.abs(v)<.05){at=goal;v=0}
      at=clamp(at,0,END);
      speed=v;
      // Hold for a moment rather than drop to a blurred picture. Only a slow
      // connection, or a leap across the film, uses the small copy.
      if(firstPaint||covered(at)){
        head=at;waiting=0;
        soft=Math.max(0,soft-dt/.22);
      } else {
        waiting+=dt;
        const [a]=around(at);
        const missing=!blobs.has(a);
        if(seek&&(waiting>.3||missing&&waiting>.08||soft>0)){head=at;soft=1}
        else {head=from;speed=v*.9}
      }
      // Sharpen once the picture rests at a message.
      const stop=sparse.indexOf(Math.round(head)),resting=stop>=0&&Math.abs(head-sparse[stop])<.4&&Math.abs(speed)<4;
      const before=crisp;
      crisp=clamp(crisp+(resting&&stills.get(stop)?dt/.22:-dt/.2));
      priorities();
      pump();
      if(bound>=0){
        const done=head===goal&&!speed,near=Math.abs(head-goal)<.6;
        if(!near)landed=now;
        position=near?centre(bound):placeOf(head);
        showHint(position);keepStills();
        // The page catches up once its own scrolling is over.
        if(now-lastMove>120||done&&now-lastMove>60){
          place(done?centre(bound):ahead());
          if(done){bound=-1;asked=false}
        } else if(done)watch=true;
      }
      if(watch||head!==goal||speed||soft>0||crisp!==before)schedulePaint();
    }
    draw();
    checkEnd();
  }
  function schedulePaint(){
    if(!raf)raf=requestAnimationFrame(tick);
  }
  function move(progress,jump=false){
    const p=clamp(progress)*LENGTH;
    position=p;
    if(reduce.matches)still=STAGES[sceneAt(position)].at;
    const next=bound>=0?target:clamp(frameTime(position),low,high);
    if(next!==target)lastScroll=performance.now();
    target=next;
    if(jump||reduce.matches){bound=-1;head=target=clamp(frameTime(position),0,END);speed=0;lastKey=''}
    priorities();
    pump();
    keepStills();
    showHint(p);
    if(!raf)lastTick=performance.now()-16;
    schedulePaint();
  }

  // A small arrow invites the first scroll. At the end it names the way on.
  const hint=document.querySelector('#hint');
  let hintState='';
  function showHint(p){
    const state=p<.12 ? 'start' : p>=rests[last].from-.02 ? 'end' : '';
    if(state===hintState)return;
    hintState=state;
    if(state)hint.dataset.state=state;
    hint.classList.toggle('shown',!!state);
    hint.tabIndex=state?0:-1;
    if(state)hint.setAttribute('aria-label',state==='end'?'Back to treatments':'Scroll down');
  }
  hint.addEventListener('click',()=>{
    if(hintState==='end')leave();
    else goToScene(1);
  });

  // At the last message the film hangs on an elastic. A swipe lifts it and it
  // springs back. The second swipe, or one strong swipe, pulls it free and
  // returns to the treatments. The swipe that brings the message never counts.
  // A phone's address bar changes the height of the page while it slides, so
  // this looks at the film on show and not at the exact end of the page.
  let leaving=false,arrived=0,fresh=false,swipes=0;
  const atEnd=()=>position>=rests[last].from-.02&&(reduce.matches||head>=STAGES[last-1].at);

  let lift=0,liftSpeed=0,springAt=0,spring=0;
  function setLift(value){
    lift=value;
    view.style.setProperty('--stretch',value.toFixed(4));
    view.style.setProperty('--lift',Math.abs(value).toFixed(4));
  }
  function holdSpring(){cancelAnimationFrame(spring);spring=0;liftSpeed=0}
  // Lets go of the film, with an extra push if given. It bounces to rest.
  function letGo(push=0){
    if(leaving||reduce.matches)return;
    liftSpeed+=push;
    if(spring)return;
    springAt=performance.now();
    const step=now=>{
      let left=Math.min(.05,(now-springAt)/1000);
      springAt=now;
      for(;left>0;left-=.004){
        const h=Math.min(left,.004);
        liftSpeed+=(-250*lift-8.5*liftSpeed)*h;
        lift+=liftSpeed*h;
      }
      if(Math.abs(lift)<.002&&Math.abs(liftSpeed)<.04){spring=0;liftSpeed=0;setLift(0);return}
      setLift(lift);
      spring=requestAnimationFrame(step);
    };
    spring=requestAnimationFrame(step);
  }
  // Two small hops, like two swipes, show the way when nobody moves.
  let inviting=0;
  function invite(wait,times=3){
    clearTimeout(inviting);
    if(reduce.matches||!times)return;
    inviting=setTimeout(()=>{
      if(!atEnd()||leaving||document.hidden)return;
      if(!view.querySelector('.booking:hover,#hint:hover')){letGo(7);setTimeout(()=>{if(touchY===null&&atEnd())letGo(8.5)},430)}
      invite(5200,times-1);
    },wait);
  }

  function leave(){
    if(leaving)return;
    leaving=true;
    touchY=null;
    clearTimeout(inviting);
    // The same route as the Back button, to the place the visitor came from.
    // The film flies up first, and the next page fades in (studio.js).
    if(reduce.matches){back.click();return}
    holdSpring();
    view.classList.add('leaving');
    try{sessionStorage.setItem('film-left',Date.now())}catch{}
    setTimeout(()=>back.click(),260);
  }
  function swiped(strong,push=0){
    if(leaving)return;
    if(strong||swipes){leave();return}
    swipes=1;
    letGo(push);
    invite(3200,2);
  }
  function checkEnd(){
    if(!atEnd()){
      if(arrived){clearTimeout(inviting);if(lift&&touchY===null)letGo()}
      arrived=0;fresh=false;swipes=0;
    } else if(!arrived){arrived=performance.now();invite(1500)}
  }

  let lastWheel=0,turned=0,counted=false;
  window.addEventListener('wheel',e=>{
    const now=performance.now(),gap=now-lastWheel;
    lastWheel=now;
    if(e.ctrlKey)return;
    checkEnd();
    if(!arrived||e.deltaY<=0){turned=0;return}
    const amount=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?innerHeight:1);
    // A trackpad keeps gliding after a swipe. Wait for a pause, or for a
    // wheel that is clearly still being turned.
    if(!fresh)fresh=now-arrived>350&&gap>280 || now-arrived>900&&amount>=50;
    if(!fresh)return;
    // A pause starts the next swipe. One turn of a mouse wheel is a swipe.
    if(gap>180){turned=0;counted=false}
    turned+=amount;
    if(!counted&&turned>=90){counted=true;swiped(false,11)}
    else if(counted&&turned>=700)swiped(true);
  },{passive:true});

  let touchY=null,touchAt=0,moved=0,pace=0;
  window.addEventListener('touchstart',e=>{
    checkEnd();
    moved=pace=0;
    touchY=null;
    if(leaving||e.touches.length!==1||!arrived||performance.now()-arrived<=200)return;
    touchY=e.touches[0].clientY;touchAt=performance.now();
    clearTimeout(inviting);
    holdSpring();
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(touchY===null||e.touches.length!==1)return;
    const now=performance.now(),distance=touchY-e.touches[0].clientY;
    pace=mix(pace,(distance-moved)/Math.max(1,now-touchAt),.5);
    moved=distance;touchAt=now;
    // The further it is pulled, the more it resists.
    const pull=Math.max(0,distance-6);
    if(!reduce.matches)setLift(1.5*pull/(pull+300));
  },{passive:true});
  for(const name of ['touchend','touchcancel'])window.addEventListener(name,()=>{
    if(touchY===null)return;
    touchY=null;
    const strong=moved>innerHeight*.4||moved>150&&pace>2;
    if(moved>28)swiped(strong);else {letGo();if(arrived)invite(3200,2)}
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('button'))return;
    checkEnd();
    if(['ArrowDown','PageDown',' '].includes(e.key)&&arrived&&performance.now()-arrived>350)swiped(reduce.matches,11);
  });
  window.addEventListener('pageshow',()=>{leaving=false;view.classList.remove('leaving');arrived=0;fresh=false;swipes=0;holdSpring();setLift(0);checkEnd()});

  // The page scrolls natively and the view is held by CSS sticky positioning,
  // so nothing here can delay or interrupt a gesture.
  const listen=()=>{
    const top=scrollY;
    // Not a scroll by the visitor: the page catching up with the film.
    if(placed>=0&&Math.abs(top-placed)<1.5){placed=-1;lastTop=top;checkEnd();return}
    placed=-1;
    const now=performance.now(),change=top-lastTop;
    if(change){
      if(bound<0)way=change>0?1:-1;
      lastMove=now;lastTop=top;
    }
    // On its way to a message, the film no longer follows the page.
    if(bound>=0){schedulePaint();return}
    move(top/maxScroll());checkEnd();
  };

  // Keep the same point in the examination when a device is rotated.
  let lastWidth=innerWidth,previousRange=maxScroll(),resizeTimer;
  let previousFraction=clamp(scrollY/previousRange),restoreFraction=null;
  // An intentional gesture or navigation during a rotation takes priority.
  const cancelRestore=()=>{restoreFraction=null};
  const restoring=()=>restoreFraction!==null;
  for(const event of ['pointerdown','wheel','keydown','touchstart']){
    window.addEventListener(event,cancelRestore,{passive:true,capture:true});
  }
  window.addEventListener('scroll',()=>{
    if(innerWidth===lastWidth && restoreFraction===null && previousRange===maxScroll()){
      previousFraction=clamp(scrollY/previousRange);
    }
  },{passive:true});
  const resize=()=>{
    if(innerWidth!==lastWidth){
      // The browser may already have clamped scrollY to the shorter page.
      // Use the last value measured before the width changed.
      restoreFraction??=previousFraction;
      lastWidth=innerWidth;
      window.scrollTo({top:Math.round(restoreFraction*maxScroll()),behavior:'instant'});
    }
    previousRange=maxScroll();
    measure();
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{
      if(restoreFraction!==null){
        window.scrollTo({top:Math.round(restoreFraction*maxScroll()),behavior:'instant'});
        previousFraction=restoreFraction;
        restoreFraction=null;
      }
      move(scrollY/maxScroll(),true);
      measure();
    },180);
  };
  window.addEventListener('resize',resize);
  new ResizeObserver(measure).observe(view);
  window.addEventListener('scroll',listen,{passive:true});
  window.addEventListener('pageshow',()=>{measure();listen()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastTick=performance.now();pump();measure();schedulePaint()}});
  reduce.addEventListener('change',()=>{near=[];move(scrollY/maxScroll(),true);measure()});
  document.fonts.ready.then(measure);
  window.addEventListener('online',()=>{
    badGroups.clear();failed.clear();pump();
  });
  measure();
  move(scrollY/maxScroll(),true);
  if(!reduce.matches&&!saveData)getSeekSheet();
})();
