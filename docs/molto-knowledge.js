'use strict';

/* What Molto knows about teeth. General information only, in the studio's words.
   Checked on 1 January 2027 against the NHS and Oral Health Foundation pages
   (nhs.uk, dentalhealth.org) and the sources named beside the facts below.

   ask   the question, as shown on a suggestion button
   when  every pattern must be found in the question (lower case, no accents)
   say   the answer
   sure  true for a distinctive subject, which wins over a more general one
   care  true when it touches on symptoms: Molto then also offers the phone
   next  related questions to suggest
   guide number of a patient guide, as in content.js */
const moltoTopics = {
 // Daily cleaning
 healthy:{ask:'How do I keep my teeth healthy?',when:[/\b(healthy|look after|take care|care for|good oral (hygiene|health)|tips|advice)\b/,/\b(teeth|tooth|mouth|oral)\b/],
  say:'Four habits do most of the work. Brush twice a day with fluoride toothpaste, clean between your teeth daily, keep sugary food and drinks to mealtimes, and see a dentist as often as they suggest.',next:['brushHow','floss','snacks'],guide:4},
 brushTime:{ask:'How long should I brush?',when:[/\b(brush\w*|clean my teeth)\b/,/\b(how long|minutes?|how often|how many times|times a day|twice|once a day|when|what time|night|bed|morning)\b/],
  say:'Brush for about two minutes, twice a day. Make one of those last thing at night, then pick another time that suits you. Use a fluoride toothpaste, and spit without rinsing afterwards.',next:['rinse','brushHow','brushMeal'],guide:4},
 brushHow:{ask:'How do I brush properly?',when:[/\b(brush\w*|clean my teeth)\b/,/\b(how (do|should|to|can)|proper\w*|correct\w*|right way|best way|technique|hard|harder|gently|too much|circular)\b/],
  say:'Use a soft or medium brush and small, gentle circles. Cover the outside, inside and chewing surfaces, and go along the gumline. Pressing hard doesn’t clean better, and it can wear teeth and irritate gums.',next:['brushTime','electric','floss'],guide:4},
 brushMeal:{ask:'Should I brush before or after breakfast?',when:[/\b(brush\w*|clean my teeth)\b/,/\b(breakfast|before|after|eat\w*|meals?|food|orange juice|juice|coffee)\b/],
  say:'If you’ve just had something acidic, such as orange juice or fizzy drinks, wait at least an hour. Acid softens enamel for a while, and brushing too soon can wear it away. Brushing before breakfast avoids the wait.',next:['acid','rinse','brushTime'],guide:4},
 rinse:{sure:true,ask:'Should I rinse after brushing?',when:[/\b(rins\w*|spit\w*|wash(ing)? (it )?out|swill\w*)\b/,/\b(brush\w*|toothpaste|water|teeth|after\w*|should|mouth)\b/],
  say:'Spit, but don’t rinse. Water washes away the fluoride that is still protecting your teeth. The same goes for using mouthwash straight after brushing.',next:['mouthwash','fluoride','pasteAmount'],guide:4},
 newBrush:{ask:'When should I change my toothbrush?',when:[/\b(toothbrush\w*|brush(es)?|brush heads?|heads?)\b/,/\b(chang\w*|replac\w*|new|last|old|throw|switch)\b/],
  say:'Change your toothbrush or brush head about every three months, or sooner if the bristles start to splay.',next:['electric','whichBrush','brushHow'],guide:4},
 electric:{ask:'Is an electric toothbrush better?',when:[/\b(electric|sonic|manual|oral b|battery)\b/,/\b(tooth\w*|brush\w*|better|worth|best|good|or|vs)\b/],
  say:'Both can clean your teeth well. Studies show a slight advantage for electric brushes, and some people find them easier. Brushing every surface for two minutes matters more than the type of brush.',next:['newBrush','brushHow','whichBrush'],guide:4},
 whichBrush:{ask:'Which toothbrush should I use?',when:[/\b(toothbrush\w*|bristles?|brush)\b/,/\b(which|what (kind|type|sort|toothbrush)|best|soft|medium|hard|recommend\w*|choose|buy|good)\b/],
  say:'A small head with soft or medium, round-ended bristles suits most people. Ask your dentist if your teeth are sensitive or your gums have pulled back.',next:['newBrush','electric','brushHow'],guide:4},
 whichPaste:{ask:'Which toothpaste is best?',when:[/\b(toothpastes?|tooth paste)\b/,/\b(which|what|best|recommend\w*|choose|buy|good|brand|ppm|fluoride|strength)\b/],
  say:'Look for fluoride first. For adults and children over three, choose a toothpaste with 1,350 to 1,500 ppm of fluoride. The number is on the packet. The brand matters much less.',next:['pasteAmount','fluoride','charcoal'],guide:4},
 pasteAmount:{ask:'How much toothpaste should I use?',when:[/\b(toothpaste|tooth paste)\b/,/\b(how much|amount|pea|smear|too much|quantity)\b/],
  say:'A pea-sized amount is enough for adults and children over three. For children under three, use just a smear.',next:['rinse','whichPaste','kidsBrush'],guide:4},
 swallowPaste:{sure:true,ask:'What if I swallow toothpaste?',when:[/\b(swallow\w*|ate|eat|eaten|eating)\b/,/\btooth ?pastes?\b/],
  say:'Try to spit it out, as toothpaste isn’t meant to be swallowed. A trace left after brushing is nothing to worry about. Keep the tube out of children’s reach. If a child has eaten a lot of it or feels unwell, ask a doctor or pharmacist straight away.',next:['pasteAmount','fluoride'],care:true},
 charcoal:{sure:true,ask:'Does charcoal toothpaste work?',when:[/\b(charcoal|baking soda|lemon juice|oil pulling|coconut oil|natural toothpaste|home remed\w*)\b/],
  say:'I’d stick with a fluoride toothpaste. A review in the British Dental Journal found little to support charcoal toothpaste’s whitening claims. Few of those products contained fluoride, and heavy brushing with them can wear teeth. Acidic mixtures such as lemon juice can soften enamel too.',next:['whitening','whichPaste','stains']},
 mouthwash:{ask:'Do I need mouthwash?',when:[/\b(mouth ?wash\w*|mouth rinse|listerine)\b/],
  say:'Mouthwash is an extra, not a replacement for brushing. If you use one with fluoride, choose a different time from brushing, such as after lunch. Then don’t eat or drink for 30 minutes.',next:['rinse','badBreath','floss']},
 floss:{ask:'Do I really need to floss?',when:[/\b(floss\w*|interdental\w*|between (my |your |the )?teeth|tepe|toothpicks?)\b/,/\b(need|really|how|should|before|after|often|every|daily|better|best|or|why|important|when|hurt\w*|use)\b/],
  say:'Yes, it’s worth cleaning between your teeth once a day, because a toothbrush can’t reach those surfaces. Floss suits tight spaces and small interdental brushes suit wider gaps. Doing it before you brush works well.',next:['waterFloss','bleedingGums','plaque'],guide:0},
 waterFloss:{sure:true,ask:'Can a water flosser replace floss?',when:[/\b(water ?floss\w*|water ?pi[ck]k?s?|oral irrigator|air ?floss\w*)\b/],
  say:'A water flosser is a useful extra, but it doesn’t replace floss or interdental brushes. Those scrape plaque off the tooth, which water alone can’t always do.',next:['floss','plaque'],guide:0},
 tongue:{ask:'Should I clean my tongue?',when:[/\btongues?\b/,/\b(clean\w*|scrap\w*|brush\w*|white|coat\w*|smell\w*|furry)\b/],
  say:'Yes, gently, once a day. Use a tongue scraper or your toothbrush, and work from the back towards the tip. It can help with bad breath. If a patch won’t rub off or your tongue stays sore, please have it checked.',next:['badBreath','mouthwash','cancer']},
 badBreath:{sure:true,ask:'What causes bad breath?',when:[/\b(bad breath|halitosis|breath (is )?(smell\w*|stink\w*|bad)|smelly breath|(smell\w*|stink\w*|fresh\w*|morning|my) breath|mouth (smells?|odou?r))\b/],
  say:'Common causes are strong foods, smoking, a dry mouth and plaque left on the teeth, gums or tongue. Brushing twice a day, cleaning between your teeth and cleaning your tongue usually help. If it lasts more than a few weeks, see a dentist, as gum disease or decay may be behind it.',next:['tongue','dryMouth','gumDisease'],care:true},
 dryMouth:{sure:true,ask:'What helps a dry mouth?',when:[/\b(dry mouth|mouth (is |feels |gets )?(so |very |always )?dry|no saliva|xerostomia)\b/],
  say:'Sip water often and try sugar-free gum, which gets saliva flowing. It can help to cut down on alcohol and caffeine. Some medicines cause a dry mouth, so ask your doctor or pharmacist if you think yours might. Tell your dentist too, because saliva protects your teeth.',next:['gum','badBreath'],care:true},
 gum:{ask:'Is chewing gum good for my teeth?',when:[/\b(chew\w*|sugar ?free|xylitol)\b/,/\b(gum|gums|xylitol)\b/],
  say:'Sugar-free gum can help. Chewing it for about 20 minutes after eating gets more saliva flowing, which washes away food and neutralises acid. It doesn’t replace brushing. Give it a miss if your jaw is sore.',next:['sugar','snacks','dryMouth']},
 // What teeth are and what harms them
 howMany:{ask:'How many teeth do we have?',when:[/\b(how many|number of)\b/,/\bteeth\b/],
  say:'Adults usually have 32 teeth, including four wisdom teeth. Children have 20 milk teeth. Plenty of people have fewer, as some never grow all their wisdom teeth.',next:['wisdom','eruption','madeOf']},
 madeOf:{ask:'What are teeth made of?',when:[/\b(teeth|tooth|enamel|dentine?|pulp)\b/,/\b(made (of|from)|layers?|inside|structure|parts?|bones?|what (is|s)|types?|kinds?|names?)\b/],
  say:'Each tooth has three main layers. Enamel is the hard white outside. Dentine lies beneath it, harder than bone but sensitive. In the middle is the pulp, with the nerves and blood vessels. Teeth look like bones, but they aren’t: a broken tooth can’t heal itself the way a bone can.',next:['enamel','howMany','fact']},
 enamel:{ask:'Can enamel grow back?',when:[/\benamel\b/,/\b(grow\w*|back|repair\w*|restor\w*|regenerat\w*|strengthen\w*|stronger|rebuild\w*|protect\w*|wear\w*|worn|lost|loss|heal\w*|remineral\w*)\b/],
  say:'Enamel can’t grow back once it’s lost. Saliva and fluoride can harden enamel that has only started to weaken, though. That is why fluoride toothpaste and fewer sugary or acidic snacks make a real difference.',next:['acid','fluoride','decay']},
 decay:{ask:'How do cavities happen?',when:[/\b(cavit\w*|decay\w*|caries|holes?( in)?|rotten|rotting)\b/,/\b(how|why|what|cause\w*|happen\w*|get|form\w*|start\w*|mean|happens)\b/],
  say:'Bacteria in plaque turn sugar into acid. The acid softens enamel and, over time, can dissolve a hole in it. Early decay often has no symptoms, so regular check-ups help to catch it while the repair is still small.',next:['healDecay','sugar','plaque'],guide:6},
 healDecay:{ask:'Can a cavity heal by itself?',when:[/\b(cavit\w*|decay\w*|caries|holes?)\b/,/\b(heal\w*|revers\w*|go away|cure\w*|itself|on its own|naturally|fix|without (a )?(filling|dentist))\b/],
  say:'Not once there is a hole. In the very early stage, fluoride and saliva can help weakened enamel to harden again. After a hole forms, it needs a dentist, and leaving it usually means a bigger repair.',next:['decay','whiteFilling','enamel'],care:true,guide:6},
 plaque:{sure:true,ask:'What is plaque?',when:[/\b(plaque|plack|plaq)\b/],
  say:'Plaque is a sticky film of bacteria. It starts rebuilding within hours of brushing, which is why it comes back every day. It feeds on sugar and makes acid, which leads to decay, and it irritates the gums. Brushing and cleaning between your teeth keeps it under control.',next:['tartar','decay','gumDisease'],guide:4},
 tartar:{sure:true,ask:'What is tartar?',when:[/\b(tartar|calculus)\b/],
  say:'Tartar is plaque that has hardened on the teeth, and it can start forming within a couple of days. Some people get it much faster than others. You can’t brush it off at home, and scraping at it yourself can hurt your teeth and gums. A dentist or hygienist removes it with a professional clean.',next:['plaque','gumDisease','stains']},
 sugar:{ask:'Is sugar really that bad for teeth?',when:[/\b(sugar\w*|sweets?|candy|chocolate|honey|dried fruit|biscuits?|cakes?)\b/,/\b(teeth|tooth|bad|why|how|worse|worst|ok|okay|eat\w*|safe|decay|much|give)\b/],
  say:'It’s how often you have it that matters most. Every sugary snack or drink starts a new acid attack, so keep sweet things to mealtimes. Honey and other “natural” sugars count too.',next:['snacks','fizzy','decay']},
 snacks:{ask:'Which snacks are kind to teeth?',when:[/\b(snacks?|foods?|diet|eat|drinks?|vitamins?|calcium|cheese|milk|fruits?|apples?)\b/,/\b(good|best|healthy|kind|safe|better|strong\w*|friendly|help)\b/],
  say:'Cheese, nuts, plain yoghurt, breadsticks and raw vegetables are good choices. Water and milk are the best drinks. Keep fruit juice and sweet things for mealtimes.',next:['sugar','fizzy','gum']},
 fizzy:{ask:'Are fizzy drinks bad for teeth?',when:[/\b(fizzy|soda|coke|cola|soft drinks?|energy drinks?|sparkling|juices?|smoothies?|squash|kinnie)\b/],
  say:'Many are, even the sugar-free ones, because they are acidic and acid softens enamel. Keep them to mealtimes, use a straw and don’t sip them over a long time. Plain water is the kindest choice.',next:['acid','snacks','sugar']},
 acid:{ask:'What is acid erosion?',when:[/\b(acid\w*|erosion|erod\w*|reflux|lemons?|vinegar|citrus)\b/],
  say:'Acidic food and drink softens enamel for a while. If it happens often, the enamel slowly wears away. Have acidic things with meals, finish with milk or cheese, and wait an hour before you brush. If you often have acid reflux, mention it to your dentist.',next:['enamel','sensitive','fizzy'],guide:5},
 fluoride:{ask:'Is fluoride safe?',when:[/\bfluorid\w*|flouride\b/],
  say:'Yes, when it’s used in the right amount. Fluoride strengthens enamel and helps to prevent decay. Too much while teeth are still forming can leave faint white marks, so young children only need a smear or a pea-sized amount of toothpaste.',next:['pasteAmount','whichPaste','enamel']},
 sensitive:{ask:'Why are my teeth sensitive?',when:[/\b(sensitiv\w*|cold|hot|ice cream|sweet)\b/,/\b(teeth|tooth|toothpaste|why|hurt\w*|pain\w*|help\w*|stop|sensitiv\w*|drinks?)\b/],
  say:'It usually happens when enamel has worn or the gums have pulled back, so heat and cold reach the layer underneath. A sensitive toothpaste and gentle brushing often help. See a dentist if it’s severe, affects one tooth, came on suddenly or lasts more than a few weeks.',next:['brushHow','acid','grinding'],care:true,guide:5},
 stains:{ask:'Why do teeth turn yellow?',when:[/\b(yellow\w*|stain\w*|discolou?r\w*|brown|coffee|tea|red wine|turmeric)\b/,/\b(teeth|tooth|stain\w*|remove|why|get rid|enamel)\b/],
  say:'Tea, coffee, red wine and smoking leave stains on the surface. Teeth also darken naturally with age, as enamel thins and the yellower layer beneath shows through. A professional clean can lift surface stains. A new dark spot on one tooth is worth having checked.',next:['whitening','charcoal','smoking']},
 whitening:{ask:'Is teeth whitening safe?',when:[/\b(whiten\w*|whiter|bleach\w*|white teeth|teeth white)\b/],
  say:'It’s best done through a dentist, who first checks that it suits you. In Europe, only dentists may legally provide it. Teeth can be sensitive for a few days, and the effect may last up to three years. It doesn’t change the colour of crowns, veneers or fillings. Please ask reception what the studio offers.',next:['stains','charcoal','veneers']},
 grinding:{sure:true,ask:'Why do people grind their teeth?',when:[/\b(grind\w*|clench\w*|bruxism|night ?guard|jaw (ache\w*|hurt\w*|pain|click\w*|sore)|tmj|tmd)\b/],
  say:'Stress and anxiety are the most common links. Poor sleep, smoking, alcohol and caffeine can play a part too. Grinding can wear teeth down and make your jaw ache. A dentist can check for wear and may suggest a guard to wear at night.',next:['cracked','sensitive','mouthguard'],care:true},
 // Gums and mouth
 bleedingGums:{sure:true,ask:'Why do my gums bleed?',when:[/\b(bleed\w*|blood|bled)\b/,/\b(gums?|brush\w*|floss\w*|teeth|spit\w*|clean\w*)\b/],
  say:'Bleeding gums are often an early sign of gum disease, caused by plaque along the gumline. Keep brushing gently and cleaning between your teeth, and arrange a check-up so a dentist can find the cause. See someone urgently if your gums are very sore or a tooth feels loose.',next:['gumDisease','floss','pregnancy'],care:true,guide:3},
 gumDisease:{ask:'What is gum disease?',when:[/\b(gum (disease|infection|problems?)|gingivitis|periodont\w*|(receding|red|swollen|puffy|sore|inflamed) gums?|gums? (are |is |look |feel )?(receding|recede|red|swollen|puffy|sore|inflamed|shrinking))\b/],
  say:'Gum disease starts when plaque irritates the gums. They may look red or swollen and bleed when you brush. Early on, good cleaning and a professional clean usually settle it. Left alone, it can loosen teeth, so it’s worth having sore or bleeding gums checked.',next:['bleedingGums','floss','smoking'],care:true,guide:3},
 ulcer:{ask:'How long do mouth ulcers last?',when:[/\b(ulcers?|canker|mouth sores?|sore in my mouth)\b/],
  say:'Most mouth ulcers heal within one to two weeks. They often come from biting your cheek, a sharp tooth or brushing too hard. Have it checked if it lasts longer than three weeks, keeps coming back or gets worse.',next:['cancer','brushHow'],care:true},
 cancer:{ask:'What are the signs of mouth cancer?',when:[/\b(mouth|oral|tongue|throat) cancer\b|\bcancer\b|\b(lumps?|white patch\w*|red patch\w*)\b/],
  say:'See a dentist or doctor about any ulcer, lump, or red or white patch in your mouth that lasts three weeks or more. These often turn out to be something minor, but it’s important to check. Dentists usually look for early signs at a routine check-up.',next:['ulcer','smoking'],care:true},
 smoking:{ask:'How does smoking affect teeth?',when:[/\b(smok\w*|cigarettes?|tobacco|vap\w*|e cig\w*|nicotine|shisha)\b/],
  say:'Smoking stains teeth, raises the risk of gum disease and tooth loss, and is a major cause of mouth cancer. Vaping is likely to be less harmful, but it can dry your mouth and may hide early signs of gum disease. Your dentist can check for changes and support you if you want to stop.',next:['gumDisease','cancer','stains']},
 diabetes:{ask:'How does diabetes affect my gums?',when:[/\b(diabet\w*|blood sugar)\b/],
  say:'People with diabetes are more likely to get gum disease, and it can develop faster. It works both ways, as gum disease can make blood sugar harder to control. Tell your dentist about your diabetes and keep up with your check-ups.',next:['gumDisease','dryMouth','floss'],care:true},
 pregnancy:{ask:'Is dental care safe in pregnancy?',when:[/\b(pregnan\w*|expecting a baby|morning sickness)\b/],
  say:'Yes. Check-ups, cleaning and routine treatment are safe in pregnancy, and your gums may need extra care because hormones can make them bleed more easily. Tell the dental team that you’re pregnant and how far along you are. After morning sickness, rinse with water and wait at least 30 minutes before you brush.',next:['bleedingGums','xray','firstTooth'],care:true},
 // Children
 firstTooth:{ask:'When should a baby first see a dentist?',when:[/\b(bab(y|ies)( s)?|toddlers?|infants?|child( s)?|children( s)?|kids?( s)?|son|daughter|year old)\b/,/\b(first|dentist|visit|check ?ups?|when|age|old|see)\b/],
  say:'When the first tooth comes through, or by the first birthday at the latest. An early, easy visit helps a child get used to the dentist. Please ask reception about visits for children.',next:['kidsBrush','eruption','teething'],guide:1},
 kidsBrush:{sure:true,ask:'How should I brush my child’s teeth?',when:[/\b(bab(y|ies)( s)?|toddlers?|child( s)?|children( s)?|kids?( s)?|son( s)?|daughter( s)?|year old)\b/,/\b(brush\w*|toothpaste|clean\w*|toothbrush)\b/],
  say:'Start as soon as the first milk tooth appears. Brush last thing at night and at one other time. Use a smear of toothpaste under the age of three and a pea-sized amount after that. Help your child to brush until they’re at least seven.',next:['firstTooth','eruption','sugar'],guide:1},
 eruption:{ask:'When do baby teeth come and go?',when:[/\b(bab(y|ies)|milk|first|adult|permanent|children s|kids|child s)\b.*\b(teeth|tooth)\b|\b(teeth|tooth)\b.*\b(come (in|through)|fall(ing)? out|erupt\w*|grow)\b|\bmilk teeth\b/,/\b(when|what age|come|fall\w*|lose|losing|grow\w*|appear\w*|start|order|old|important|matter)\b/],
  say:'Milk teeth usually start to appear at around six months, and most children have all 20 by two and a half. Adult teeth begin to replace them at around six years old. Every child has their own timetable, so a few months either way is common.',next:['teething','kidsBrush','wisdom'],guide:1},
 teething:{ask:'How can I soothe a teething baby?',when:[/\bteeth(ing|er)\b/],
  say:'A clean, chilled teething ring or a gentle rub with a clean finger can help. Put the ring in the fridge, not the freezer. Teething doesn’t usually cause a high fever or make a baby very unwell, so see a doctor if that happens.',next:['eruption','kidsBrush','firstTooth'],care:true,guide:1},
 // Treatment questions
 wisdom:{sure:true,ask:'Do wisdom teeth have to come out?',when:[/\bwisdom\b( (tooth|teeth))?( (come )?(out|removed))?/],
  say:'Not always. Healthy wisdom teeth that are fully through and easy to clean can usually stay. A dentist may suggest removing one if it’s stuck, decayed or causes repeated pain or infection. They tend to appear between 17 and 25, and some people never get them.',next:['extraction','howMany'],care:true},
 extraction:{sure:true,ask:'How do I care for my mouth after an extraction?',when:[/\b(extract\w*|tooth (out|removed|pulled)|teeth (out|removed|pulled)|pull(ed|ing)? (a |my )?tooth|dry socket|remov\w* (a |my )?(tooth|teeth))\b/],
  say:'Take it easy, leave the blood clot alone, and avoid smoking, alcohol and hot drinks at first. If it bleeds, bite firmly on clean gauze for 20 minutes. Follow what your dentist told you first. Call them if bleeding won’t stop, or if pain gets worse after a few days.',next:['wisdom','numb','implant'],care:true},
 selfPull:{sure:true,ask:'Can I pull out my own tooth?',when:[/\b(pull\w*|yank|take|remove|extract)\b.*\b(my own|own|myself|at home)\b/,/\b(tooth|teeth)\b/],
  say:'Please don’t pull an adult tooth yourself. It can break, bleed heavily or become infected, and a dentist may be able to save it. Call to have it seen. A child’s wobbly milk tooth is different, and it’s best left to come out in its own time.',next:['toothache','extraction'],care:true},
 rootPain:{ask:'Does a root canal hurt?',when:[/\b(root ?canal\w*|endodont\w*)\b/,/\b(hurt\w*|pain\w*|scar\w*|sore|long|visits?|afterwards?|recover\w*|last\w*|bad|like|what)\b/],
  say:'It shouldn’t. The tooth is numbed first, so it should feel much like having a filling. It removes infection from inside the tooth, often over two visits, so that you can keep it. The tooth may be tender for a few days.',next:['numb','crown','anxious'],care:true},
 numb:{ask:'How long does the numbness last?',when:[/\b(numb\w*|an(a)?esthetic\w*|injections?|needles?|freez\w*)\b/],
  say:'Your mouth may stay numb for a few hours. Until the feeling comes back, don’t chew, and avoid hot drinks, so that you don’t bite or burn yourself. If needles worry you, say so. A numbing gel can be used on the gum first. Call your dentist if the numbness doesn’t wear off.',next:['anxious','eatFilling'],care:true},
 anxious:{ask:'How can I feel calmer at the dentist?',when:[/\b(anxi\w*|nervous|scared|afraid|fear\w*|phobia|panic\w*|worried|terrified|calm\w*)\b/],
  say:'You’re not alone, and it helps to tell us. Mention it when you book, bring someone with you if you like, and agree on a hand signal for a pause. You can ask Dr Zerafa to explain each step before it happens.',next:['numb','rootPain'],guide:2},
 eatFilling:{ask:'When can I eat after a filling?',when:[/\b(eat\w*|drink\w*|chew\w*|food)\b/,/\b(filling\w*|dentist|treatment|crowns?|appointment)\b/],
  say:'Wait until the numbness has gone, so that you don’t bite your cheek or tongue. Start gently. A tooth can be a little sensitive at first, and that normally settles within a few weeks.',next:['fillingSore','fillingLast'],guide:6},
 fillingPain:{ask:'Does having a filling hurt?',when:[/\b(do|does|will|is|are|having|getting)\b.*\bfillings?\b/,/\b(hurt|hurts|pain|painful)\b/],
  say:'The tooth can be numbed first, so you should feel pressure rather than pain. Tell the dentist if you feel anything sharp, and they can pause. Your tooth may be a little sensitive afterwards, which normally settles within a few weeks.',next:['numb','eatFilling','anxious']},
 fillingSore:{sure:true,ask:'Is it normal to feel sensitive after a filling?',when:[/\b(after|since|my|had|new)\b.*\bfillings?\b/,/\b(hurt\w*|pain\w*|sensitiv\w*|sore|ache\w*|high|normal)\b/],
  say:'Some sensitivity is normal and usually settles within a few weeks. Call your dentist if it lasts beyond four weeks, gets worse, or if your bite feels too high. A small adjustment is sometimes all it needs.',next:['fillingLast','eatFilling'],care:true,guide:6},
 fillingLast:{ask:'How long do fillings and crowns last?',when:[/\b(filling\w*|crowns?|veneers?|bridges?|dentures?)\b/,/\b(last\w*|how long|lifespan|replac\w*|permanent|forever|years?)\b/],
  say:'They can last for many years, but most need repair or replacement at some point. Good cleaning, fewer sugary snacks and regular check-ups all help. Dentures often need replacing after five to eight years, because your mouth changes shape.',next:['lostFilling','crown','whiteFilling'],guide:6},
 lostFilling:{sure:true,ask:'What if a filling or crown falls out?',when:[/\b(filling\w*|crowns?|veneers?|caps?)\b/,/\b(fell|fall\w*|lost|lose|losing|loose|came (out|off)|come (out|off)|broke\w*|missing|dropped)\b/],
  say:'Call a dentist to have it seen soon. If you have the crown, keep it safe and bring it with you. Until then, don’t chew hard food on that side, avoid very hot or cold things, and keep the tooth clean. Please don’t glue it back yourself.',next:['fillingLast','crown'],care:true,guide:6},
 whiteFilling:{ask:'What is a white filling?',when:[/\bfillings?\b/,/\b(white|silver|amalgam|composite|mercury|types?|materials?|what|colou?r)\b/],
  say:'A filling repairs the hole that is left once decay has been removed. White fillings are matched to the colour of your tooth. Silver ones are made of amalgam. Your dentist will suggest what suits the tooth and the size of the hole.',next:['fillingLast','eatFilling','crown'],guide:6},
 crown:{ask:'What is a crown?',when:[/\bcrowns?\b/,/\b(what|why|need|how|explain|vs|or|difference|mean\w*)\b/],
  say:'A crown is a cap that covers a whole tooth. It can protect a tooth that is badly weakened, cracked or has had root canal treatment. The tooth is shaped first, and you’ll usually wear a temporary crown while the final one is made.',next:['fillingLast','lostFilling','veneers'],guide:6},
 veneers:{ask:'What are veneers?',when:[/\bveneers?\b/,/\b(what|how|why|safe|ruin\w*|damage\w*|worth|explain|vs|or|difference|hurt\w*)\b/],
  say:'Veneers are thin coverings fixed to the front of teeth to improve their colour or shape. A small amount of enamel is usually removed to make room, and that can’t be undone. They can last many years, but they can also chip or come loose.',next:['whitening','fillingLast'],guide:7},
 implant:{ask:'What is a dental implant?',when:[/\bimplants?\b/,/\b(what|how|explain|hurt\w*|pain\w*|clean\w*|work\w*|safe|care)\b/],
  say:'An implant is a small titanium screw placed in the jawbone to replace the root of a missing tooth. It can hold a crown, a bridge or a denture. Clean it like a natural tooth, with brushing and interdental brushes, because plaque can harm the gum and bone around it.',next:['bridge','dentureCare','floss']},
 bridge:{ask:'Implant, bridge or denture?',when:[/\b(bridges?|dentures?|false teeth|missing (tooth|teeth)|gaps?)\b/,/\b(what|which|how|better|best|options?|vs|or|difference|explain|replace\w*|fill|fix)\b/],
  say:'A bridge is fixed and uses the teeth or implants beside the gap for support. A denture comes out for cleaning and can replace one tooth or many. An implant stands in for the root. The best choice depends on your other teeth, gums and jawbone, so it’s one to talk through with a dentist.',next:['implant','dentureCare','fillingLast']},
 dentureCare:{ask:'How do I look after dentures?',when:[/\b(dentures?|false teeth|plate)\b/,/\b(clean\w*|care|look after|night|sleep\w*|soak\w*|brush\w*|store|overnight)\b/],
  say:'Take them out at night to rest your gums. Clean them well before bed, leave them in a little water so they don’t dry out, and brush them again before you put them back in. Keep up your check-ups too, so that the fit stays right.',next:['bridge','fillingLast']},
 braces:{sure:true,ask:'How do I clean my teeth with braces?',when:[/\b(braces?|aligners?|invisalign|retainers?|orthodont\w*|crooked|straighten\w*)\b/],
  say:'Braces give plaque more places to hide, so brush slowly around every bracket and use small interdental brushes under the wire. Keep sugary and fizzy drinks to a minimum. For straightening, the studio can talk to you about clear aligners and retainers, and check whether they suit your teeth.',next:['floss','plaque','fizzy'],guide:7},
 xray:{ask:'Are dental X-rays safe?',when:[/\b(x ?rays?|radiation|scans?)\b/],
  say:'Yes. Dental X-rays use a very small amount of radiation, and a dentist only takes them when they’re needed. They can show decay and bone changes that can’t be seen by eye. Tell the dentist if you are or might be pregnant.',next:['pregnancy','interval'],guide:2},
 interval:{ask:'How often should I see a dentist?',when:[/\b(how often|how regularly|every (six|6) months|(six|6) months|once a year|twice a year)\b/,/\b(dentist|check ?ups?|visit\w*|see|go|come|appointment|hygienist|clean\w*|scale|x ?rays?)\b/],
  say:'The studio recommends a visit every six months, even if nothing hurts. Some people need to come more often, depending on their teeth, gums and risk of decay. Come sooner if something changes.',next:['xray','brushTime','decay'],guide:2},
 mouthguard:{ask:'Do I need a mouthguard for sport?',when:[/\b(mouth ?guards?|gum ?shields?)\b|\b(boxing|rugby|football|hockey|martial arts|water ?polo|sports?)\b/],
  say:'It’s a good idea for any sport where you might take a knock to the mouth, such as rugby, hockey, boxing, football or martial arts. A custom-made guard cushions your teeth and jaw.',next:['knocked','grinding']},
 // First aid. Always shown with the phone number.
 knocked:{ask:'What if a tooth is knocked out?',when:[/\b(knock\w*|avuls\w*|hit|punch\w*|accident|fell|came out|fight)\b/,/\b(teeth|tooth)\b/],
  say:'Act fast and call a dentist now. For an adult tooth, hold it by the white part and don’t touch the root. If it’s dirty, rinse it briefly in milk or water. Push it gently back into the gap, bite on a clean cloth and get to a dentist, ideally within 30 minutes. If it won’t go back, keep it in milk. Don’t put a baby tooth back.',next:['mouthguard'],care:true,urgent:true},
 cracked:{ask:'What should I do about a cracked tooth?',when:[/\b(crack\w*|chip\w*|broke\w*|fractur\w*|split|snapped)\b/,/\b(teeth|tooth|molar|front)\b/],
  say:'Have it seen as soon as you can, even if it doesn’t hurt, because a crack can spread. Until then, chew on the other side and avoid hard, very hot or very cold food. Small chips can often be smoothed or repaired with a tooth-coloured filling.',next:['lostFilling','crown','grinding'],care:true},
 toothache:{ask:'What should I do about toothache?',when:[/\b(tooth ?aches?|teeth ache|tooth ache\w*|(tooth|teeth|molar)\b.*\b(hurt\w*|ach\w*|throb\w*|pain\w*|sore|kill\w*)|(hurt\w*|ach\w*|throb\w*|pain\w*|sore)\b.*\b(tooth|teeth|molar|bit(e|ing)|chew\w*))\b/],
  say:'I can’t tell what’s causing it, so please arrange to see a dentist, even if it comes and goes. Painkillers can ease toothache, but they don’t treat the cause. A pharmacist can tell you which ones are safe for you. If the pain keeps you awake, or you notice swelling, call a dentist today.',next:['sensitive','cracked'],care:true},
 medicine:{ask:'Which medicine should I take?',when:[/\b(painkillers?|ibuprofen|paracetamol|aspirin|antibiotic\w*|amoxicillin|medicines?|medication\w*|tablets?|pills?|dose|dosage|prescri\w*|clove oil)\b/],
  say:'I can’t advise on medicines, because the right choice depends on your health and anything else you take. A pharmacist can help you straight away. Antibiotics need to be prescribed by a dentist or doctor.',next:['toothache'],care:true}
};

/* Fun facts. Where each one was checked is noted beside it. */
const moltoFacts = [
 'Tooth enamel is the hardest substance in your body. It’s even harder than bone.', // MSD Manual
 'Your teeth are as individual as your fingerprints. Even identical twins don’t have identical teeth.', // Healthline
 'Your mouth makes about a litre of saliva a day. It washes away food and helps to protect your teeth from acid.', // Healthline
 'About a third of every tooth is hidden under the gum. A bit like an iceberg, but warmer.', // Healthline
 'Teeth look like bones, but they aren’t. They belong to the same family as your hair and skin.', // Cleveland Clinic
 'A limpet, the little shellfish you find on rocks by the sea, has teeth made of the strongest biological material ever tested.', // BBC Countryfile
 'The narwhal’s long “horn” is really a tooth. It’s usually the left canine, and it grows in a spiral.', // Scientific American
 'Some snails have thousands of tiny teeth. One was counted at about 2,640.', // NPR
 'An elephant’s tusks are overgrown front teeth. Its back teeth can be replaced up to six times in a lifetime.', // University College Cork
 'Beavers have iron in the enamel of their front teeth.', // Scientific American
 'A parrotfish’s beak is made of up to 1,000 tiny teeth packed tightly together.', // Scientific American
 'George Washington’s false teeth weren’t wooden. They were made from human and animal teeth, ivory and metal.', // Mount Vernon
 'The first bristle toothbrushes came from China in 1498. The bristles were stiff hairs from a hog’s neck. Nylon ones only arrived in 1938.', // Library of Congress
 'A cracked tooth about 6,500 years old was found filled with beeswax. It may be one of the oldest fillings ever discovered.', // Live Science
 'In Spain, a mouse called Ratoncito Pérez collects children’s milk teeth instead of a tooth fairy. In France it’s a little mouse too.', // Wikipedia
 'Dentists have their own patron saint. She’s Saint Apollonia, and her feast day is 9 February.', // Wikipedia
 'People once blamed toothache on a “tooth worm” living in the tooth. It’s really bacteria and sugar.' // Healthline
];
