'use strict';

/* Molto answers on the visitor's own device, from molto-knowledge.js and the
   studio topics below. Questions stay in this open panel. One is only passed on
   when the visitor asks for that, checks the wording and presses Send. */
const studioIntents = [
 ['urgency', /\b(emergenc\w*|urgen\w*|swollen|swelling|bleed\w*|injur\w*|trauma|abscess\w*)\b/],
 ['clinical', /\b(symptom\w*|diagnos\w*|prescri\w*|medic\w*|antibiotic\w*|pain\w*|toothache|tooth ache|hurt\w*|ache\w*|infection|infected|sore|crack\w*|chipp\w*|broken|pregnan\w*|my x ray|loose tooth|wobbly|hole in|send a photo|advice on my|numb|numbness|my tooth is|my teeth are|my gums are|sore gums|discomfort|fell out|fever|pus|fractur\w*|throbb\w*)\b/],
 ['whatsapp', /\b(whats ?app|what s app|watsapp|whatsapp business)\b/],
 ['human', /\b(human|(real|a|another|to) person|reception\w*|speak (to|with)|talk (to|with)|team|staff|someone (from|to help|real|at)|(real|to) people|agent|handover|helpdesk|live chat|live support)\b/],
 ['fees', /\b(cost\w*|charges?|how much (is|are|does|do|for|would|will|to)|price\w*|pricing|for free|free (consultation|visit|check\w*|appointment)|fees?|quote\w*|estimate\w*|insurance|pay\w*|card|euro\w*)\b/],
 ['change', /\b(cancel\w*|reschedul\w*|change (my|an|the) (appointment|booking|visit|time|date)|postpone|move my|confirm my|check my appointment|am i booked|already booked|running late|rearrange)\b/],
 ['hours', /\b(hours?|closed?|closing|opening|open|weekend\w*|monday|tuesday|wednesday|thursday|friday|saturday|sunday|what time|late night)\b/],
 ['access', /\b(parking|park|bus|wheelchair|lift|accessible|accessibility|pram|stairs|disab\w*)\b/],
 ['specific', /\b(do you offer|do you do|can (i (get|have)|you)|do you have|can i get|what about|i want|do you provide|do you treat|do you take)\b.*\b(whitening|braces|aligners|children|child|kids|sedation|extractions?|wisdom teeth|orthodontics|invisalign)\b/],
 ['book', /\b(where|how|can i)\b.*\b(book|request a visit|make an appointment)\b/],
 ['location', /\b(where|address|direction\w*|location|located|map|find you|find the|street|val+et+a|malta|how (can|do) i get (there|to))\b/],
 ['anxiety', /\b(anx\w*|nervous|scared|worr\w*|afraid|fear\w*|phobia|panic|stressed|stressful)\b/],
 ['interval', /\b(how often|frequency|frequent\w*|monthly|regularly|how many times|six months|6 months|how long between|next check up)\b.*\b(visit\w*|see|check ?ups?|appoint\w*|exam\w*|dentist|dental checks?|come in)\b|\b(check ?ups?|visit\w*|dentist)\b.*\b(how often|frequency|regularly)\b/],
 ['decay', /\b(prevent\w*|avoid|stop)\b.*\b(cavit\w*|decay|caries)\b|\b(decay|caries|cavit\w*)\b.*\b(prevent\w*|avoid)\b/],
 ['duration', /\b(how long|duration)\b.*\b(implant\w*)\b.*\b(last\w*|lifespan)\b|\b(implant\w*)\b.*\b(last\w*|permanent)\b/],
 ['dentistTitle', /\b(dental surgeon|oral surgeon|dentist vs|dentist and a surgeon)\b/],
 ['call', /\b(call\w*|telephone|phone|mobile|number|ring|landline)\b/],
 ['email', /\b(e ?mail\w*|write to you)\b/],
 ['first', /\b(first time|first visit|new patient\w*|first check|first appointment|what (happens|to expect) (at|during|on) (the|a|an|my) (check up|visit|appointment)|bring|during a visit|before my visit)\b/],
 ['book', /\b(book\w*|appoint\w*|apoint\w*|availab\w*|schedul\w*|visit request|reserve|reservations?|slots?|enquir\w*|consultation)\b/],
 ['mascot', /\b(who are you|your name|what are you|what s your name|what is your name|who is molto|are you a bot|are you real)\b/],
 ['profile', /\b(who|analise|dr zerafa|background|qualification\w*|training|experience|meet the dentist|your dentist|about us|about the studio)\b/],
 ['fact', /\b(facts?|trivia|joke\w*|did you know|something (fun|funny|interesting|cool)|surprise me|bored|make me (laugh|smile)|another one)\b/],
 ['contact', /\b(contact\w*|reach you|get in touch|can i message|chat)\b/],
 ['floss', /\b(interdental|floss\w*|between (your |my |the )?teeth)\b/],
 ['hygiene', /\b(hygiene|hygienist|scal\w*|polish\w*|cleaning|dental clean|cleaned|teeth clean|tartar)\b/],
 ['checkup', /\b(check ?ups?|exam\w*)\b/],
 ['restoration', /\b(filling\w*|restora\w*|repair\w*|crowns?)\b/],
 ['aesthetics', /\b(cosmetic\w*|aesthetic\w*|veneers?|composite|bonding)\b/],
 ['replacement', /\b(replac\w*|missing teeth|missing tooth|implants?|dentures?|bridge\w*)\b/],
 ['endo', /\b(root canal\w*|endodont\w*)\b/],
 ['brush', /\b(toothbrush\w*|toothpaste|brush\w*)\b/],
 ['gums', /\b(gum care|gum health|healthy gums|periodontal)\b/],
 ['sensitive', /\b(sensitivity|sensitive teeth)\b/],
 ['treatments', /\b(services?|treatments?|offer|what do you do|dental care|dentistry)\b/],
 ['greeting', /^(hi|hello|hey|good (morning|evening|afternoon)|help|start|what can you do|how can you help)\b/],
 ['thanks', /\b(thanks?|thank you|thx|cheers|grazzi|great answer|very helpful|bye|goodbye)\b/]
];
// Anything that may need help today comes before every other answer.
const danger=/\b(breathing|(can ?t|cannot|can not|hard to|difficult\w*( to)?|trouble|struggl\w*( to)?) (breathe?|swallow\w*|open my mouth)|chok\w*|(swollen|swelling|puffed up)\b.*\b(face|cheek|jaw|neck|eye|throat|tongue)|(face|cheek|jaw|neck|eye|throat|tongue)\b.*\b(swollen|swelling|swelled|puffed up)|(won ?t|wont|not|doesn ?t|doesnt|can ?t|cannot) stop(ping|ped)? (the )?bleed\w*|bleed\w* (a lot|heavily|badly|won ?t stop|wont stop|doesn ?t stop|doesnt stop|for hours|is not stopping|isn ?t stopping)|bleeding (that )?(won ?t|wont|will not) stop|heavy bleeding|(severe|unbearable|extreme|excruciating|terrible) (tooth |dental |jaw )?(pain|ache|toothache)|abscess\w*|(pain|ache) (is |s )?(severe|unbearable|extreme|excruciating)|(barely|hardly|can ?t|cannot) open (my|his|her|the) (mouth|jaw)|swallowed (my|a|the|his|her) (crown|filling|tooth|veneer|brace|denture)|throat\b.*\b(clos\w*|tight\w*)|broken jaw|fever\w*|(have|has|got|had|running|high) (a )?(high )?temperature)\b/;
const personal=/\b(my|i|i m|me|mine|i ve|his|her|our)\b/;
const clean=query=>query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
// The topic with the most matching patterns wins, then the longest wording.
function findTopic(text) {
 let best=null;
 for(const [id,{when,sure,care}] of Object.entries(moltoTopics)) {
  const hits=when.map(pattern=>text.match(pattern)?.[0]);
  if(hits.some(hit=>!hit))continue;
  const score=(sure?300:when.length*100)+hits.join('').length;
  if(!best||score>best.score)best={id,score,strong:sure||when.length>1,care};
 }
 return best;
}
const intent=text=>studioIntents.find(([,pattern])=>pattern.test(text))?.[0];
function match(text) {
 const topic=findTopic(text);
 if(topic?.id==='knocked')return 't:knocked';
 if(danger.test(text))return 'urgency';
 const studio=intent(text);
 // Prices, and help for a visitor's own symptoms, are never answered as general knowledge.
 if(['fees','duration'].includes(studio))return studio;
 if(['clinical','urgency'].includes(studio))return topic&&(topic.care||!personal.test(text))?'t:'+topic.id:studio;
 if(topic&&(topic.strong||!studio))return 't:'+topic.id;
 return studio;
}
// Words Molto knows, used to understand a spelling mistake.
const knownWords='appointment dentist dentists dental denture dentures enamel plaque tartar fluoride toothpaste toothbrush toothache mouthwash flossing floss brush brushing cavity cavities decay filling fillings crown crowns veneer veneers implant implants bridge braces whitening whiten whiter sensitive sensitivity bleeding gums wisdom extraction grinding clenching ulcer ulcers hygiene hygienist breath pregnant pregnancy diabetes smoking vaping children teething charcoal anaesthetic injection nervous treatment treatments opening parking address whatsapp cancel reschedule electric tongue chewing sugar swollen swelling broken cracked painful hurts change often white while clean tooth teeth where there these those great water front crowd plate'.split(' ');
function apart(a,b) {
 // Counts the letters to change, add, drop or swap.
 const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);
 for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++) {
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
 }
 return d[a.length][b.length];
}
function spell(text) {
 return text.split(' ').map(word=>{
  if(word.length<5||knownWords.includes(word))return word;
  const limit=word.length>7?2:1;
  const near=knownWords.filter(w=>w[0]===word[0]&&Math.abs(w.length-word.length)<=limit).map(w=>[apart(word,w),w]).sort((a,b)=>a[0]-b[0])[0];
  return near&&near[0]<=limit?near[1]:word;
 }).join(' ');
}
function findReply(query) {
 const text=clean(query);
 return match(text)||match(spell(text))||'unknown';
}
// Two topics that share a word with a question Molto could not answer.
function nearTopics(query) {
 const words=spell(clean(query)).split(' ');
 return Object.entries(moltoTopics).map(([id,{when}])=>[id,Math.max(...when.map(pattern=>Math.max(0,...words.filter(w=>w.length>3&&pattern.test(w)).map(w=>w.length))))])
  .filter(([,size])=>size>4).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([id])=>id);
}
// Goes through every fact once before any of them comes back.
let factsLeft=[];
function nextFact() {
 if(!factsLeft.length)factsLeft=moltoFacts.map((fact,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(([,i])=>i);
 return moltoFacts[factsLeft.pop()];
}
const handover = () => directWhatsApp()
 ? '<a href="'+directWhatsApp()+'" target="_blank" rel="noopener noreferrer">'+icon('whatsapp')+'Continue on WhatsApp</a>'
 : '<button type="button" data-assist="whatsapp">'+icon('whatsapp')+'Request WhatsApp reply</button>';
function answerFor(key,question='') {
 const call='<a href="tel:'+practice.tel+'">'+icon('phone')+'+356 2778 2835</a>';
 const email='<a href="mailto:'+practice.email+'">'+icon('email')+'Email the studio</a>';
 const schedule='<button type="button" data-open="booking">'+icon('calendar')+'Request a visit</button>';
 const directions='<button type="button" data-jump="#contact">'+icon('pin')+'See the map</button>';
 const staff=call+email;
 const topicBook='<button type="button" data-assist="book">Appointments</button>';
 const topics=topicBook+'<button type="button" data-assist="location">Find the studio</button>';
 const reading=(i,label)=>'<button type="button" data-guide="'+i+'">'+icon('book')+label+'</button>';
 const suggest=ids=>ids.map(id=>'<button type="button" data-assist="'+(id==='fact'?'fact':'t:'+id)+'">'+(id==='fact'?'Tell me a fun fact':moltoTopics[id].ask)+'</button>').join('');
 const passOn='<button type="button" data-pass="call">'+icon('phone')+'Ask for a call back</button><button type="button" data-pass="text">'+icon('chat')+'Ask for a text back</button>';
 if(key.startsWith('t:')) {
  const topic=moltoTopics[key.slice(2)];
  return [topic.say,(topic.care?call:'')+(topic.guide!==undefined?reading(topic.guide,'Read the guide'):'')+suggest(topic.next.slice(0,topic.urgent?1:2)),topic.care?'care':''];
 }
 const serviceKeys=['checkup','hygiene','restoration','aesthetics','replacement','endo'];
 const index=serviceKeys.indexOf(key);
 if(index>=0) {
  const item=treatments[index];
  return [item.title+'. '+item.intro,'<button type="button" data-open="booking" data-visit="'+index+'">Request a visit</button>'+(item.guide!==undefined?reading(item.guide,'Related guide'):'')];
 }
 const generalFaq={interval:1,anxiety:2,decay:3,duration:4,dentistTitle:5};
 if(key in generalFaq) return [questions[generalFaq[key]][1],key==='anxiety'||key==='interval'?reading(2,'Your first visit')+schedule:staff];
 switch(key) {
  case 'specific':return ['Please check with reception whether the studio can offer that service. They can explain the next steps before you request a visit.',staff];
  case 'book': return ['Choose a preferred date and time of day, then send your request. You can also call reception. The studio will confirm the appointment with you.',schedule+call];
  case 'change': return ['Reception can check, move or cancel a visit. Please call them directly, especially if your appointment is today. I can’t view or change bookings.',staff];
  case 'location':return ['You’ll find Zerafa Dental Studio at 24 South Street, Valletta VLT 1102, Malta.',directions+'<a href="'+practice.directions+'" target="_blank" rel="noopener noreferrer">Get directions</a>'];
  case 'first':return ['We’ll start by discussing your concerns and any changes in your health. Bring a list of medicines you take and any questions for Dr Zerafa. We’ll explain the examination and what comes next.',reading(2,'What to expect')+schedule];
  case 'hours':return ['Please call or email reception to check opening times before travelling. I don’t have access to the studio diary.',staff];
  case 'access':return ['Reception can confirm access arrangements and help you plan your journey to 24 South Street, Valletta.',directions+call];
  case 'treatments':return ['The studio offers six areas of dental care. Choose one to find out more.',treatments.map((t,i)=>'<button type="button" data-assist="'+serviceKeys[i]+'">'+t.label+'</button>').join('')];
  case 'fees':return ['The studio can explain fees and payment options for your visit. I don’t have a confirmed price list or access to insurance records.',staff];
  case 'profile':return ['Dr Analise Zerafa founded the studio in 2025. She trained at the University of Malta and King’s College London and has over 15 years of experience in private practice.','<button type="button" data-open="profile">Meet Dr Zerafa</button>'+schedule];
  case 'call':return ['You can call reception on +356 2778 2835. The team can help with appointments and general enquiries.',call];
  case 'email':return ['You can email info@zerafadental.com for general enquiries. Please keep medical information out of your message.',email];
  case 'floss':return ['Floss can help with tight spaces. Interdental brushes may suit wider gaps. Ask your dentist which size is right for you.',reading(0,'Cleaning between teeth')];
  case 'brush':return ['Brush twice a day with fluoride toothpaste for about two minutes, including last thing at night. Our guide explains how to reach each surface.',reading(4,'Brushing routine')];
  case 'gums':return ['Our guide covers daily care and signs that it’s time to arrange a gum assessment.',reading(3,'Gum care')+call];
  case 'sensitive':return ['Sensitivity can have different causes. You can read our general guide or contact a dentist to discuss a specific tooth.',reading(5,'Sensitive teeth')+call];
  case 'urgency':case 'clinical':return ['I can’t assess dental symptoms. Please contact a dentist directly. Don’t wait for a chat reply. For a medical emergency in Malta, including difficulty breathing or swallowing, call 112 immediately.',call+(key==='clinical'?passOn:'')];
  case 'contact':case 'human':return ['You can call or email reception. '+(directWhatsApp()?'Choose “Continue on WhatsApp” to message the team directly.':'You can also request a WhatsApp reply by email below.')+' If you have a question for the team, I can pass it on. Otherwise, what you type here stays on this device.',passOn+staff];
  case 'whatsapp':
   if(directWhatsApp())return ['Use “Continue on WhatsApp” below to open a new chat. You can edit the greeting before sending. This conversation won’t be transferred.',call];
   return ['You can ask the studio for a WhatsApp reply by email. Add your mobile number and country code in the email app before sending. Your questions here won’t be included.',
    '<a href="mailto:'+practice.email+'?subject=WhatsApp%20reply%20request&amp;body='+encodeURIComponent('Hello Zerafa Dental Studio, could the team please reply to my general enquiry on WhatsApp? My mobile number including the country code is ')+'">'+icon('email')+'Prepare email</a>'+call];
  case 'mascot':return ['I’m Molto, the automated assistant at Zerafa Dental Studio. I can answer common questions about teeth, share a fun fact or pass your question on to the team. For personal dental advice, please speak to a dentist.',suggest(['brushTime','fact'])+topics];
  case 'fact':return [nextFact(),'<button type="button" data-assist="fact">Another fun fact</button>'+suggest([['howMany','enamel','wisdom','eruption','madeOf'][Math.floor(Math.random()*5)]])];
  case 'thanks':return ['You’re welcome! Keep smiling. I’m here if you think of anything else.',suggest(['fact'])+topicBook];
  case 'greeting':return ['Hello! Ask me about teeth, brushing, gums or treatments, or about visiting the studio. I also know a few fun facts.',suggest(['brushTime','fact'])+topics+'<button type="button" data-assist="treatments">Treatments</button>'];
  default:return ['I don’t have a reliable answer to that, and I’d rather not guess. Shall I pass your question on to the studio’s team? They can call you or send you a text.',passOn+call+suggest(nearTopics(question))];
 }
}
// The same SVG moves from the launcher to the open conversation.
const toothDock=one('.tooth-dock'), toothTrigger=one('.tooth-open');
const molto=toothFriend.controller(toothDock);
const headerLayout=matchMedia('(max-width:999px)');
function layoutMolto(){
 if(headerLayout.matches)one('.head-actions').prepend(toothDock);
 else one('.site-header').after(toothDock);
}
layoutMolto();
headerLayout.addEventListener('change',layoutMolto);
function placeMolto(inChat){
 one('.tooth-byline').hidden=!inChat;
 category.hidden=inChat;
 toothTrigger.setAttribute('aria-expanded',String(inChat));
 molto.react(inChat?'hello':'idle',one(inChat?'.tooth-portrait':'.mascot-slot'));
}
function tuckMolto(){
 toothDock.classList.toggle('is-scrolled',window.scrollY>100);
}
window.addEventListener('scroll',tuckMolto,{passive:true});
tuckMolto();


function openAssistant() {
 const chips=['Booking a visit','Where are you?','Treatments','My first visit','I feel nervous','Fees','How long should I brush?','Tell me a fun fact'];
 const initial=['book','location','treatments','first','anxiety','fees','t:brushTime','fact'];
 const options=chips.map((label,i)=>'<button type="button" data-assist="'+initial[i]+'">'+label+'</button>').join('');
 panel('Ask Molto',
  '<div class="ask-panel"><div class="ask-history" tabindex="0" aria-label="Conversation" role="region">'+
   '<h2 id="drawer-heading">How can I help?</h2>'+
   '<p class="ask-intro">I’m Molto, the studio’s little tooth. Ask me about teeth, brushing or your visit.</p>'+
   '<div class="ask-options">'+options+'</div>'+
   '<div class="messages" role="log" aria-label="Questions and answers" aria-live="polite" aria-relevant="additions"></div>'+
  '</div><div class="ask-tools">'+
   '<form id="ask-form" autocomplete="off"><label class="visually-hidden" for="ask-input">Ask a question</label>'+
   '<input id="ask-input" maxlength="240" required placeholder="Type a question…" aria-describedby="ask-note" spellcheck="false" autocorrect="off" autocomplete="off">'+
   '<button type="submit" class="pill primary">Ask</button></form>'+
   '<p id="ask-note">Leave out personal and medical details. Nothing is sent unless you ask me to pass it on.</p>'+
   '<div class="ask-team"><a href="tel:'+practice.tel+'">'+icon('phone')+'Call the studio</a>'+handover()+'</div>'+
  '</div></div>');
 const historyArea=one('.ask-history'), messages=one('.messages'), input=one('#ask-input');
 let counter=0, asked='';
 input.addEventListener('input',()=>molto.react(input.value?'listen':'rest'));
 function respond(key,text,typed) {
  const [answer,actions,tone]=answerFor(key,text);
  molto.react(tone==='care'||['clinical','urgency','anxiety'].includes(key)?'calm':'reply');
  say(text,answer,actions,typed);
 }
 function say(text,answer,actions,typed) {
  const pair=document.createElement('div');
  pair.className='exchange';
  pair.innerHTML='<div class="user-note"></div><div class="assistant-note"><p></p><div class="ask-options">'+actions+'</div></div>';
  one('.user-note',pair).textContent=text;
  one('.assistant-note p',pair).textContent=answer;
  messages.appendChild(pair);
  if(++counter>20) messages.firstElementChild.remove();
  input.value='';
  if(typed) input.focus({preventScroll:true});
  else {
   const note=one('.assistant-note',pair);
   note.tabIndex=-1;
   note.focus({preventScroll:true});
  }
  refreshMotion(pair);
  requestAnimationFrame(()=>{
    const delta=pair.getBoundingClientRect().top-historyArea.getBoundingClientRect().top-18;
    historyArea.scrollBy({top:delta,behavior:smooth()});
  });
  return pair;
 }
 // The visitor checks the question and adds a number before anything leaves the device.
 function passQuestion(by,label) {
  const text=by==='text', online=sendsOnline();
  const note=one('.assistant-note',say(label,'Happy to. Check your question and leave your number, so the team can '+(text?'text':'call')+' you.','',false));
  one('.ask-options',note).remove();
  note.insertAdjacentHTML('beforeend','<form class="pass-form" autocomplete="on">'+
   '<label class="field">Your question<textarea name="question" rows="3" required maxlength="500"></textarea></label>'+
   '<label class="field">Name<input name="name" type="text" required autocomplete="name" maxlength="95" pattern=".*\\S.*"></label>'+
   '<label class="field">'+(text?'Mobile number':'Phone number')+'<input name="phone" type="tel" required autocomplete="tel" maxlength="26" placeholder="+356"></label>'+
   '<label class="form-trap" aria-hidden="true">Leave this empty<input name="website" type="text" tabindex="-1" autocomplete="off"></label>'+
   '<p class="request-note">'+(online?'This goes to the studio’s inbox through Forminit, our form service.':'This prepares an email for you to send to the studio.')+' Please leave out medical details.</p>'+
   '<button class="pill primary" type="submit">'+(online?'Send my question':'Prepare email')+'</button><div class="send-problem" role="alert"></div></form>');
  const form=one('form',note), {question,name,phone,website}=form.elements;
  question.value=asked;
  (asked?name:question).focus({preventScroll:true});
  phone.addEventListener('input',()=>phone.setCustomValidity(''));
  const mail=()=>'mailto:'+practice.email+'?subject='+encodeURIComponent('Question from the website')+'&body='+encodeURIComponent(['Hello Zerafa Dental Studio,','','I have a question:',question.value.trim(),'','Please '+(text?'text':'call')+' me on '+phone.value.trim()+'.','','Kind regards,',name.value.trim()].join('\n'));
  const mailButton=()=>'<a class="pill light" href="'+mail().replace(/&/g,'&amp;').replace(/'/g,'%27')+'">'+icon('email')+'Open email app</a>';
  function done(message,actions) {
   note.innerHTML='<p role="status">'+message+'</p><div class="ask-options">'+actions+'</div>';
   note.tabIndex=-1;note.focus({preventScroll:true});
   note.scrollIntoView({block:'nearest',behavior:smooth()});
   molto.react('reply');
  }
  let sending=false;
  form.addEventListener('submit',async e=>{
   e.preventDefault();
   phone.setCustomValidity(isPhone(phone.value)?'':'Please enter a valid phone number, including the country code.');
   if(sending||!form.reportValidity())return;
   if(!online){done('Your question is ready. Open your email app and press Send there. The team will reply by '+(text?'text':'phone')+'.',mailButton());return}
   const button=one('[type=submit]',form), problem=one('.send-problem',form);
   sending=true;button.textContent='Sending…';button.setAttribute('aria-disabled','true');problem.replaceChildren();
   try{
    if(website.value)throw new Error('Trap field filled');
    await deliver([['Name',name.value],['Phone',phone.value],['Reply-by',text?'Text message':'Phone call'],['Question-for-the-team',question.value]]);
    if(form.isConnected)done('Your question has been sent. The team will '+(text?'text':'call')+' you as soon as they can. If it’s urgent, please call us.','<button type="button" data-assist="fact">Tell me a fun fact</button>');
   }catch{
    if(!form.isConnected)return;
    sending=false;button.textContent='Try again';button.removeAttribute('aria-disabled');
    problem.innerHTML='<p>Sorry, I couldn’t confirm that your question was sent. Please try again, call us or email it instead.</p><div class="action-row"><a class="pill light" href="tel:'+practice.tel+'">'+icon('phone')+'Call the studio</a>'+mailButton()+'</div>';
    problem.scrollIntoView({block:'nearest',behavior:smooth()});
   }
  });
 }
 one('#ask-form').addEventListener('submit',e=>{
  e.preventDefault();
  const question=input.value.trim();
  if(question){
   const key=findReply(question);
   if(!['fact','thanks','greeting','mascot','contact','human','whatsapp'].includes(key))asked=question;
   respond(key,question,true);
  }
  else {input.value='';input.focus()}
 });
 one('.ask-panel').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.dataset.assist)respond(button.dataset.assist,button.textContent.trim(),false);
  if(button.dataset.pass)passQuestion(button.dataset.pass,button.textContent.trim());
  if(button.dataset.jump)dismiss(button.dataset.jump);
 });
}
function openFromLink() {
 if(location.hash==='#ask'&&!drawer.open)openAssistant();
}
window.addEventListener('hashchange',openFromLink);
openFromLink();
