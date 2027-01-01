/* Original vector character. Parts share an animation clock so the props,
   face, bubbles, thread and contact shadow stay in sync. */
const toothFriend=(()=>{
 'use strict';
 const TAU=2*Math.PI;
 const f=v=>Math.round(v*100)/100;
 const step=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const ramp=(t,a,b)=>step((t-a)/(b-a));
 const windowed=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
 const move=(x,y)=>'translate('+f(x)+' '+f(y)+')';
 const scale=(x,y=x)=>'scale('+f(x)+' '+f(y)+')';
 const turn=(deg,x=0,y=0)=>'rotate('+f(deg)+' '+x+' '+y+')';
 const around=(x,y,sx,sy=sx)=>move(x,y)+scale(sx,sy)+move(-x,-y);
 const mix=(a,b,t)=>a+(b-a)*t;
 const period=16;
 // One clock runs through all three scenes, including when chat is open.
 // A hand belongs to its prop, so Molto's resting silhouette is always a tooth.
 function pose(time,mode='idle',age=10){
  const t=(time+period)%period;
  const listen=mode==='listen'?ramp(age,0,.26):0;
  const greet=mode==='hello'?windowed(age,0,.18,.94,1.34):0;
  const reply=mode==='reply'?windowed(age,0,.14,.53,.85):0;
  const calm=mode==='calm';
  const rig={};
  function part(id,transform,opacity=1){rig[id]={transform:transform||'translate(0 0)',opacity:f(opacity)}}
  const tick=Math.sin(TAU*t/2);
  const win=(a,b,c,d)=>windowed(t,a,b,c,d);
  const pulse=(at,width)=>win(at-width,at-.018,at+.018,at+width);
  // Two bites. The bite marks change only when the apple meets the mouth.
  const snack=win(.32,.68,3.98,4.36);
  const first=win(1.02,1.44,1.58,1.98);
  const second=win(2.46,2.88,3.01,3.4);
  const reach=first+second, bite= t>=2.19?2.96:1.52;
  const crunch=pulse(bite,.21);
  const chew=win(1.53,1.7,2.25,2.43)+win(2.99,3.16,4.05,4.26);
  const munch=chew*(.5+.5*Math.cos((t-bite)*TAU*3.1));
  const happyBite=win(1.19,1.32,1.87,2.05)+win(2.62,2.76,3.48,3.69);
  const snackLook=snack*(1-reach);
  // Small circles, a foamy moustache, then a bubble pops on Molto's nose.
  const brush=win(4.84,5.21,8.69,9.04);
  const scrub=win(5.43,5.98,8.08,8.63);
  const cleaning=win(5.87,6.18,7.99,8.32);
  const wash=Math.sin(TAU*(t-5.92)*2.65)*cleaning;
  const suds=win(5.97,6.81,8.31,8.7);
  const surprise=win(8.27,8.58,9.36,9.59);
  const squash=win(9.26,9.45,9.47,9.63);
  const pop=win(9.49,9.68,9.72,10.01);
  const settle=win(9.86,10.04,10.07,10.36);
  // The thread follows the hands while its middle slides into each gap.
  const kit=win(10.82,11.21,14.4,14.76);
  const stretch=win(11.02,11.59,14.02,14.51);
  const smile=win(10.7,11.07,15.18,15.49);
  const floss=win(11.45,11.62,13.89,14.13);
  const rhythm=(t-11.58)*TAU/.79;
  const sweep=Math.sin(rhythm)*floss;
  const lift=.5-.5*Math.cos(rhythm);
  const gap=ramp(t,12.12,12.42)+ramp(t,12.91,13.21)-1;
  const flossTilt=gap*floss;
  const wink=win(4.28,4.4,4.62,4.74)+win(10.08,10.2,10.43,10.58)+win(14.86,15.02,15.32,15.52);
  // Look, anticipate, compress and release. Breathing connects the scenes.
  const bob=tick*3.45;
  const lean=-2.3*Math.sin(t*TAU/4)-wash*2.15-surprise*3.3+wink*5+listen*2+reply*2+snackLook*5.2-reach*2.2+flossTilt*3.7+1.6*sweep;
  const high=-bob-pop*13+2*settle-3*greet+3.5*crunch-1.6*munch+2.6*sweep;
  const squashAmount=.015*tick+.12*squash-.052*pop+.061*settle+.065*crunch+.024*munch+.016*sweep;
  const sx=1+squashAmount,sy=1-squashAmount-.03*reply;
  part('shadow',move(10,0)+around(104,192,1+high*.009,.92+high*.015));
  part('hop',move(10,high)+around(102,181,sx,sy));
  part('lean',turn(lean,102,112));
  const faceX=3.8*snackLook+1.5*wash+2.8*flossTilt;
  const faceY=listen*(1-Math.max(scrub,kit,reach))*3-3*surprise+1.5*reply+2.5*reach-2*munch;
  part('face',move(faceX,faceY));
  part('brows',move(0,listen*2-4*surprise-2*wink-3*snackLook+1.4*sweep-3*smile));
  const blink=Math.max(...[.8,2.35,4.68,5.38,7.05,9.53,10.73,12.39,13.94,15.68].map(at=>pulse(at,.092)));
  const happy=Math.max(happyBite,win(5.63,5.79,8.34,8.53),win(9.32,9.43,9.76,9.94),win(12.54,12.72,12.97,13.16),reply);
  for(const [side,sign] of [['left',1],['right',-1]]){
   const closed=Math.max(happy,blink,side==='left'?wink:0);
   const shift=sign*(4.4*surprise+.9*listen+1.8*stretch)+3*snackLook+2.8*flossTilt;
   const eyeSize=1+.1*surprise-.06*listen+.04*greet-.045*smile;
   part(side+'Eye',move(shift,4*surprise+listen*2-4.1*smile-2.7*snack)+scale(eyeSize,eyeSize*(1-closed)),1-step((closed-.48)*2));
   part(side+'Lid',scale(1,.4+.6*Math.max(happy,wink)),step((closed-.42)*2));
  }
  const soft=Math.max(listen,calm?1:0)*(1-Math.max(reach,snack,smile,brush,surprise));
  const grin=Math.max(scrub*(1-surprise),soft);
  part('mouth',around(102,115,1+.32*reach+.055*greet,1+.5*reach+.065*greet),1-Math.max(grin,surprise,chew,smile));
  part('grin',null,grin);
  part('oh',around(102,116,.85+surprise*.25),surprise);
  part('chew',around(102,117,.75+.31*munch,.78+.49*munch),chew);
  part('smile',around(102,119,.75+.25*smile,smile),smile);

  const appleX=mix(150,114,reach)+1.4*munch;
  const appleY=mix(141,129,reach)+4*(1-snack)+2*tick-4*crunch;
  part('snack',move(appleX,appleY)+scale(snack)+turn(4*snackLook-24*reach+5*tick),snack);
  part('fruitRoll',scale(1-2*ramp(t,2.07,2.39),1));
  part('whole',null,t<1.52?1:0);
  part('bitten',null,t>=1.52&&t<2.96?1:0);
  part('core',null,t>=2.96?1:0);
  part('appleHand',move(17-6*ramp(t,2.9,3.05),17)+turn(22)+scale(-.95,.95));
  part('crunch',move(102,120)+scale(.76+.56*ramp(t,bite-.03,bite+.34)),win(bite-.045,bite+.042,bite+.17,bite+.35));

  const hx=mix(166,158,scrub)+11*wash;
  const hy=mix(130,146,scrub)+18*Math.sin(Math.PI*scrub)+1.2*wash+2.6*tick*(1-scrub)+2.4*surprise;
  const angle=mix(4.1+tick*3-8*surprise,-78,scrub)+wash*2;
  part('brush',move(hx,hy+14*(1-brush))+scale(brush),brush);
  const pivot=Math.sin(scrub*Math.PI);
  part('bristle',turn(angle)+scale(1-.15*pivot,1-.42*pivot));
  part('grip',turn(angle*.53));
  part('paste',null,1-ramp(t,5.85,6.08));
  part('froth',move(3*wash,1+wash)+around(102,116,suds*.84,.84*suds),suds);
  const foam=[
    [6,1.67,82,121,-46,-60,7],[6.3,1.64,117,131,64,-46,8.2],
    [6.76,1.9,84,121,-55,-87,9],[7.1,1.61,125,115,23,-97,5],
    [7.4,1.64,75,117,-59,-39,5.2],[7.68,1.62,125,123,72,-39,7.6]
  ];
  foam.forEach(([start,duration,x,y,dx,dy,size],i)=>{
    const a=(t-start)/duration,r=windowed(a,0,.16,.79,1);
    part('suds'+i,r>0?move(10+x+a*dx+5*Math.sin(8*a),y+a*dy)+scale(r*size/10):null,r);
  });
  const a=win(7.9,8.54,9.41,9.52);
  const bubbleSize=a*(1.17+.18*Math.sin(t*14.5)+.39*squash);
  part('suds6',move(112,120-9*ramp(t,8.25,8.65)+8*squash)+scale(bubbleSize),a);
  const burst=win(9.45,9.53,9.63,9.81);
  part('burst',move(112,112)+scale(.65+.78*ramp(t,9.47,9.76)),burst);

  const leftX=65-28*stretch+4*sweep, rightX=139+29*stretch+5*sweep;
  const leftY=142-21*stretch-5*sweep, rightY=142-23*stretch+6*sweep;
  const bend=102+faceX+12*gap;
  const middleY=154-18*stretch-17*lift*floss;
  const pull=stretch*(.45+.55*lift);
  const thread='M'+f(leftX+10)+' '+f(leftY)+'Q'+f((leftX+12+bend)/2)+' '+f((middleY+leftY)/2+7*(1-stretch))+' '+f(bend-5)+' '+f(middleY+4*pull)+'Q'+f(bend)+' '+f(middleY-9*pull)+' '+f(bend+5)+' '+f(middleY+4*pull)+'Q'+f((rightX+bend)/2)+' '+f((middleY+rightY)/2+7*(1-stretch))+' '+f(rightX)+' '+f(rightY);
  part('flossKit',around(102,146,.92+.08*kit,kit),kit);
  part('case',move(leftX,leftY)+turn(-10+5*sweep,10,0));
  part('flossHand',move(rightX,rightY)+turn(12-14*sweep));
  part('silk',null);part('silkRim',null);
  rig.silk.d=thread;rig.silkRim.d=thread;
  const spark=Math.max(pulse(12.18,.19),pulse(12.97,.19),pulse(13.76,.19));
  part('glint',move(bend,111+faceY)+turn(27*spark)+scale(.85*spark),spark);
  const shine=Math.max(win(9.64,10.07,10.45,10.73),win(14.56,14.94,15.34,15.8),greet,reply);
  [[20,53,0],[173,25,1.5],[201,95,2.5]].forEach(([x,y,d],i)=>{
   const flash=.5+.5*Math.cos(t*TAU/2+d);
   const r=(.49+.44*flash+.32*shine)*(i===2?.66:1);
   part('twinkle'+i,move(x,y)+turn(8*Math.sin(t*TAU/2+d))+scale(r),Math.min(1,.66+.34*flash+.3*shine));
  });
  return rig;
 }

 function controller(host) {
  const avatar=host.querySelector('.tooth-friend');
  const parts=[...avatar.querySelectorAll('[data-bit]')].map(el=>[el,el.dataset.bit]);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let mode='idle',elapsed=0,modeStart=0,raf,prev,visible=true;
  function paint(state){
   for(const [el,id] of parts){
    const attrs=state[id];
    for(const k in attrs)if(el.getAttribute(k)!==String(attrs[k]))el.setAttribute(k,attrs[k]);
   }
  }
  function frame(now){
   if(prev===undefined||now-prev>=31){
    if(prev!==undefined)elapsed+=Math.min(.075,(now-prev)/1000);
    prev=now;
    paint(pose(elapsed,mode,elapsed-modeStart));
   }
   raf=requestAnimationFrame(frame);
  }
  function run(){
   cancelAnimationFrame(raf);
   prev=undefined;
   if(reduce.matches){paint(pose(0,'rest'));return}
   if(!document.hidden&&visible)raf=requestAnimationFrame(frame);
  }
  function react(next,slot){
   if(slot&&avatar.parentElement!==slot){slot.append(avatar);visible=true;run()}
   if(mode!==next||next!=='listen'){mode=next;modeStart=elapsed;}
  }
  reduce.addEventListener('change',run);
  document.addEventListener('visibilitychange',run);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;run()
  }).observe(avatar);
  paint(pose(0));avatar.dataset.ready='';run();
  return {react,avatar};
 }
 return {pose,controller,period};
})();

