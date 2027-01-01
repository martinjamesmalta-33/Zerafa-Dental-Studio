'use strict';
/* The About Us opening: scrolling moves the name into "At Zerafa, we believe
   in gentle care". The tooth is drawn live where the graphics card allows it,
   and is a still picture everywhere else. Nothing runs while it is off screen. */
(()=>{
 const ready=new WeakSet();
 // `pane` is the scrolling part of the side panel. Without it the page scrolls.
 function setup(intro,pane=null) {
 if(ready.has(intro))return;
 ready.add(intro);
 const life=new AbortController(), signal=life.signal, watchers=[];
 const get=s=>intro.querySelector(s), every=s=>[...intro.querySelectorAll(s)];
 const stage=get('.intro-stage'), name=get('.intro-name'), slot=get('.is-slot'), words=get('.intro-words');
 const photos=every('.intro-photo'), side=get('.intro-side'), foot=get('.intro-foot');
 const lines=every('.intro-part'), tooth=get('.intro-tooth'), turns=every('.intro-turns em'), dot=get('.intro-dot');
 const still=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
 const part=(p,a,b)=>clamp((p-a)/(b-a));
 const ease=t=>t*t*(3-2*t), out=t=>1-(1-t)**3;
 let box=null, shown=0, aim=0, raf=0, last=0, seen=false, painter=null, tried=false, turnAt=0, turn=0;
 const pointer={x:0,y:0,tx:0,ty:0,size:0,inside:false,over:false};

 function measure() {
  if(!intro.isConnected)return;
  const held=name.style.transform;
  name.style.transform='none';
  const s=stage.getBoundingClientRect(), n=name.getBoundingClientRect(), t=slot.getBoundingClientRect();
  name.style.transform=held;
  const size=parseFloat(getComputedStyle(slot).fontSize)/parseFloat(getComputedStyle(name).fontSize);
  const inner=parseFloat(getComputedStyle(slot).paddingTop);
  box={w:s.width,h:s.height,nx:n.left-s.left,ny:n.top-s.top,nw:n.width,nh:n.height,dx:t.left-n.left,dy:t.top+inner-n.top,size,
   travel:Math.max(1,intro.offsetHeight-stage.offsetHeight),start:intro.getBoundingClientRect().top-(pane?pane.getBoundingClientRect().top:0)+scrolled()-(parseFloat(getComputedStyle(stage).top)||0)};
  read();
 }
 const scrolled=()=>pane?pane.scrollTop:scrollY;
 const read=()=>{if(box)aim=clamp((scrolled()-box.start)/box.travel)};

 function paint(now) {
  const p=shown, go=ease(part(p,.06,.52)), leave=ease(part(p,0,.2));
  const dip=Math.sin(Math.PI*go)*box.h*.13;
  name.style.transform=`translate3d(${box.dx*go}px,${box.dy*go+dip}px,0) scale(${1+(box.size-1)*go})`;
  photos.forEach((el,i)=>{
   const dirX=i%2?1:-1, dirY=i<2?-1:1, near=.5+i*.17;
   const mx=pointer.x*-16*near, my=pointer.y*-12*near;
   el.style.opacity=1-leave;
   el.style.transform=`translate3d(${dirX*leave*box.w*.07+mx}px,${dirY*leave*box.h*.12+my}px,0) rotate(var(--turn)) scale(${1-.22*leave})`;
  });
  side.style.opacity=1-part(p,0,.08);side.style.transform=`translate3d(0,${leave*-30}px,0)`;
  foot.style.opacity=1-part(p,.01,.12);
  foot.style.visibility=p>.12?'hidden':'';
  lines.forEach((el,i)=>{
   const t=out(part(p,.44+i*.075,.6+i*.075));
   el.style.opacity=t;
   el.style.transform=`translate3d(${(1-t)*-.5}em,0,0)`;
  });
  const rise=out(part(p,.34,.74));
  tooth.style.opacity=part(p,.34,.46);
  tooth.style.transform=`translate3d(0,${(1-rise)*box.h*.62}px,0) scale(${.82+.18*rise})`;
  if(painter&&p>.33)painter(now/1000,pointer.x,pointer.y,p);
  if(p>.56&&now-turnAt>2600) {
   if(turnAt)nextWord();
   turnAt=now;
  } else if(p<.44&&turnAt) firstWord();
  if(dot) {
   const size=pointer.inside&&p<.3?(pointer.over&&p<.06?1:.3):0;
   pointer.size+=(size-pointer.size)*.16;
   dot.style.opacity=pointer.size>.02?1:0;
   dot.style.transform=`translate3d(${pointer.px}px,${pointer.py}px,0) scale(${pointer.size})`;
   dot.firstElementChild.style.opacity=part(pointer.size,.5,.95);
  }
 }
 /* Every scroll down starts with the first words again. */
 function firstWord() {
  turns.forEach((el,i)=>{el.style.transition='none';el.classList.remove('is-gone');el.classList.toggle('is-on',!i);void el.offsetWidth;el.style.transition=''});
  turn=0;turnAt=0;
 }
 function nextWord() {
  turns.forEach(el=>{if(el.classList.contains('is-gone')){el.style.transition='none';el.classList.remove('is-gone');void el.offsetWidth;el.style.transition=''}});
  turns[turn].classList.replace('is-on','is-gone');
  turn=(turn+1)%turns.length;
  turns[turn].classList.add('is-on');
 }
 function frame(now) {
  raf=0;
  if(!seen||!intro.isConnected)return;
  const dt=Math.min(64,now-last||16);last=now;
  shown+=(aim-shown)*(1-Math.exp(-dt/95));
  if(Math.abs(aim-shown)<.0004)shown=aim;
  const k=1-Math.exp(-dt/110);
  pointer.x+=(pointer.tx-pointer.x)*k;pointer.y+=(pointer.ty-pointer.y)*k;
  if(pointer.mx!==undefined){pointer.px+=(pointer.mx-pointer.px)*(1-Math.exp(-dt/70));pointer.py+=(pointer.my-pointer.py)*(1-Math.exp(-dt/70))}
  paint(now);
  raf=requestAnimationFrame(frame);
 }
 const run=()=>{if(seen&&!raf&&box&&!still.matches&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}};
 const rest=()=>{cancelAnimationFrame(raf);raf=0};

 stage.addEventListener('pointermove',e=>{
  if(!fine.matches||!box)return;
  const r=stage.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
  if(!pointer.inside&&pointer.size<.05){pointer.px=x;pointer.py=y}
  pointer.inside=true;pointer.mx=x;pointer.my=y;
  pointer.tx=x/r.width*2-1;pointer.ty=y/r.height*2-1;
  pointer.over=x>box.nx&&x<box.nx+box.nw&&y>box.ny&&y<box.ny+box.nh;
 },{passive:true});
 stage.addEventListener('pointerleave',()=>{pointer.inside=false;pointer.tx=pointer.ty=0});
 pointer.px=pointer.py=0;

 // The panel empties itself when it closes, so nothing may stay behind.
 const end=()=>{rest();life.abort();watchers.forEach(w=>w.disconnect());painter?.free();painter=null};
 watchers.push(new IntersectionObserver(list=>{
  if(pane&&!intro.isConnected){end();return}
  const e=list[list.length-1];
  seen=e.isIntersecting;
  if(seen){if(!tried&&!still.matches){tried=true;painter=drawTooth(get('canvas'),tooth)}run()}else rest();
 },{rootMargin:'80px'}));
 watchers[0].observe(intro);
 (pane||window).addEventListener('scroll',read,{passive:true,signal});
 get('.intro-down')?.addEventListener('click',()=>pane.scrollTo({top:intro.offsetHeight,behavior:still.matches?'instant':'smooth'}));
 watchers.push(new ResizeObserver(()=>{measure();run()}));
 watchers[1].observe(stage);
 document.fonts?.ready.then(measure);
 document.addEventListener('visibilitychange',()=>document.hidden?rest():run(),{signal});
 window.addEventListener('page:show',()=>{
  if(!intro.isConnected){rest();return}
  measure();shown=aim;run();
  // Coming back to the page plays the first entrance again.
  for(const a of name.getAnimations?.({subtree:true})||[])if(aim<.05){a.currentTime=0;a.play()}
 },{signal});
 still.addEventListener('change',()=>still.matches?location.reload():run(),{signal});
 measure();shown=aim;if(!still.matches)paint(0);

 /* A soft tooth made of blended spheres that slowly change shape. */
 function drawTooth(canvas,holder) {
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:!window.introSoftware});
  if(!gl)return null;
  const vertex='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fragment=`precision highp float;
uniform vec2 r;uniform float t;uniform vec3 v;
float k(float a,float b,float s){float h=max(s-abs(a-b),0.)/s;return min(a,b)-h*h*h*s*.1667;}
float e(vec3 p,vec3 c,float q){return length(p-c)-q;}
float c(vec3 p,vec3 a,vec3 b,float q,float w){vec3 d=p-a,g=b-a;float h=clamp(dot(d,g)/dot(g,g),0.,1.);return length(d-g*h)-mix(q,w,h);}
mat2 o(float a){float s=sin(a),q=cos(a);return mat2(q,-s,s,q);}
float m(vec3 p){
 float w=t*.85;
 float d=e(p,vec3(-.30+.03*sin(w),.38+.06*sin(w*1.1),.20),.34+.02*sin(w*1.3));
 d=k(d,e(p,vec3(.31,.40+.06*cos(w*.9),.18+.03*sin(w)),.35+.02*cos(w)),.34);
 d=k(d,e(p,vec3(-.27,.36+.05*sin(w*1.2+2.),-.24),.33),.34);
 d=k(d,e(p,vec3(.28+.03*cos(w*.8),.34+.05*sin(w+4.),-.24),.34),.34);
 d=k(d,e(p,vec3(0.,.02,0.),.50+.02*sin(w*.7)),.42);
 d=k(d,c(p,vec3(-.26,-.08,.04),vec3(-.35+.07*sin(w*.8),-.86+.05*sin(w*1.1),.06*cos(w)),.25,.115),.30);
 d=k(d,c(p,vec3(.26,-.08,.04),vec3(.35+.07*sin(w*.9+1.),-.84+.05*cos(w*1.2),.06*sin(w)),.25,.115),.30);
 float s=.5+.5*sin(w*.55);
 d=k(d,e(p,vec3(.62+.16*s,.78+.10*sin(w),.10),.13),.26);
 d=k(d,e(p,vec3(-.74-.10*s,-.10+.16*cos(w*.7),.14),.10),.24);
 return d;}
void main(){
 vec2 u=(gl_FragCoord.xy*2.-r)/r.y*1.16;
 vec3 q=vec3(u*.62,3.1),d=normalize(vec3(u*.19,-1.));
 mat2 A=o(v.x),B=o(v.y);
 float z=1.3,h=1.,n=9.;
 for(int i=0;i<44;i++){vec3 p=q+d*z;p.yz=B*p.yz;p.xz=A*p.xz;h=m(p);n=min(n,h);if(h<.003||z>5.)break;z+=h*.92;}
 float a=1.-smoothstep(.0,.014,n);
 if(a<.01){gl_FragColor=vec4(0.);return;}
 vec3 p=q+d*z;p.yz=B*p.yz;p.xz=A*p.xz;
 vec2 j=vec2(.006,0.);
 vec3 N=normalize(vec3(m(p+j.xyy)-m(p-j.xyy),m(p+j.yxy)-m(p-j.yxy),m(p+j.yyx)-m(p-j.yyx)));
 float ao=clamp(m(p+N*.16)/.16,0.,1.)*.6+clamp(m(p+N*.34)/.34,0.,1.)*.4;
 N.xz=N.xz*A;N.yz=N.yz*B;
 vec3 L=normalize(vec3(-.45,.75,.62));
 float l=.5+.5*dot(N,L),f=pow(1.-clamp(N.z,0.,1.),2.4);
 float g=pow(clamp(dot(N,normalize(L+vec3(0.,0.,1.))),0.,1.),46.);
 vec3 s=mix(vec3(.80,.685,.655),vec3(1.,.985,.97),smoothstep(.12,.92,l));
 s*=mix(vec3(.84,.74,.715),vec3(1.),ao);
 s=mix(s,vec3(.985,.90,.875),f*.55);
 s+=g*.26;
 gl_FragColor=vec4(min(s,1.)*a,a);
}`;
  const make=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);return s};
  const program=gl.createProgram();
  gl.attachShader(program,make(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,make(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const at=gl.getAttribLocation(program,'a');
  gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  const r=gl.getUniformLocation(program,'r'), t=gl.getUniformLocation(program,'t'), v=gl.getUniformLocation(program,'v');
  let scale=1, slow=0, before=0, lost=false;
  canvas.addEventListener('webglcontextlost',()=>{lost=true;holder.classList.remove('has-canvas')});
  const draw=(time,x,y,p)=>{
   if(lost)return;
   // A slower computer draws fewer points, so scrolling stays smooth.
   const gap=time-before;before=time;
   if(gap>.024&&gap<.2)slow++;else slow=Math.max(0,slow-.5);
   if(slow>24&&scale>.5){scale*=.75;slow=0}
   const size=Math.round(Math.min(640,holder.offsetWidth*Math.min(devicePixelRatio||1,1.5))*scale);
   if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
   gl.uniform2f(r,size,size);gl.uniform1f(t,time);
   gl.uniform3f(v,.5*Math.sin(time*.35)+x*.35+(p-.6)*1.5,.14+y*.18,0);
   gl.drawArrays(gl.TRIANGLES,0,3);
   holder.classList.add('has-canvas');
  };
  draw.free=()=>gl.getExtension('WEBGL_lose_context')?.loseContext();
  return draw;
 }
 }
 const open=()=>document.querySelectorAll('main .about-intro').forEach(el=>setup(el));
 open();
 window.addEventListener('page:show',open);
 window.addEventListener('about:panel',()=>{
  const intro=document.querySelector('#drawer-content .about-intro');
  if(intro)setup(intro,intro.closest('.drawer-scroll'));
 });
})();
