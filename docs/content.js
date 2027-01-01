'use strict';

// Public contact details from the studio. Set the verified international number
// (digits only) to enable direct WhatsApp conversations.
const practice = {
  email: 'info@zerafadental.com',
  tel: '+35627782835',
  whatsapp: '',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Zerafa+Dental+Studio%2C+24+South+Street%2C+Valletta%2C+Malta&destination_place_id=ChIJh8FMQTRFDhMRRdyPfKtAlSE',
  // The code of the studio's Forminit form (the last part of forminit.com/f/CODE).
  // With a code, the appointment form goes straight to the studio's inbox.
  // While it is empty, the form prepares an email for the visitor to send instead.
  formId: ''
};

const treatments = [
  {
    slug: 'check-ups', label: 'Check-ups', title: 'Dental check-ups',
    summary: 'A close look at your teeth and gums, with time to talk through any concerns.',
    preview: 'A check-up can reveal changes you’d never spot in the mirror at home, like the small cavity and slight redness you see here. Finding them early often means simpler treatment.',
    intro: 'When did you last have your teeth checked? They can feel perfectly fine while a small cavity or a gum problem is quietly starting. A check-up helps us find these changes early, when they’re often simpler to treat.',
    more: 'Feeling nervous, or haven’t been for years? You’re welcome here, and you won’t be judged. At Zerafa Dental Studio we take our time, explain what we see and pause whenever you need a break.',
    steps: [
      ['Why it’s worth coming', 'Tooth decay often causes no pain at first, and gum disease can begin with nothing more than a little bleeding when you brush. We look for both. We also check your existing fillings, your bite, your tongue and the inside of your cheeks for anything unusual.'],
      ['Gentle from the start', 'Before we begin, tell us how you feel about dental visits. Let us know about any discomfort, changes in your health or medicines you take. We’ll talk you through each step and agree on a signal, such as raising your hand, for whenever you’d like to stop.'],
      ['In the chair', 'We examine your teeth, gums and the soft tissues in your mouth. Where an X-ray could reveal something we can’t see directly, we explain why it would help before we take one.'],
      ['Before you go home', 'You’ll know what we found, what can wait and what shouldn’t. Then we agree on when to see you next. We recommend a visit every six months, or more often if you have a higher risk of decay.']
    ],
    guide: 2
  },
  {
    slug: 'dental-hygiene', label: 'Dental hygiene', title: 'Dental hygiene',
    summary: 'Professional cleaning and practical help with the spots your brush misses.',
    preview: 'You brush every morning and every night, yet plaque starts rebuilding within hours. We clear what your brush leaves behind and show you how to keep it under control at home.',
    intro: 'You brush every morning and every night, so why does plaque keep coming back? Because it’s a film of living bacteria that starts rebuilding within hours of cleaning, even when you brush well.',
    more: 'It settles where a brush struggles to reach: between your teeth and along your gumline. Each time you have something sugary or starchy, the bacteria feed on it and make acid that attacks your teeth.',
    steps: [
      ['How plaque becomes tartar', 'Plaque that isn’t cleared can start hardening into tartar within a couple of days. Once it’s hard, brushing won’t remove it, and its rough surface gives new plaque more to hold on to. Brushing twice a day slows this down, but it can’t prevent it completely.'],
      ['Why some people get more', 'If tartar comes back quickly, it doesn’t always mean you’re doing something wrong. The minerals in your saliva, your genes and the bacteria in your mouth all play a part, so some people build it up much faster than others.'],
      ['If it’s left alone', 'Plaque and tartar can lead to tooth decay (cavities), gum disease and bad breath that keeps returning. Over time, untreated decay or gum disease can lead to tooth loss. The good news is that much of this can be prevented.'],
      ['Your professional clean', 'First we check your gums. Tell us if they bleed when you brush, because it’s often an early sign that they need help. Then we use dental instruments to remove the build-up from your teeth and around your gums. Let us know about sensitive spots, and ask for a break at any point.'],
      ['Keeping it up at home', 'Brush twice a day with fluoride toothpaste, and clean between your teeth once a day. We’ll show you which size of interdental brush fits each gap and where floss might work better, so you’re not left guessing.'],
      ['How often to see us', 'We recommend seeing a dentist every six months, even when nothing hurts. If tartar builds up quickly or your gums need more attention, we may suggest coming more often.']
    ],
    guide: 0
  },
  {
    slug: 'restorative-care', label: 'Restorative care', title: 'Restorative dentistry',
    summary: 'Repairing damaged teeth while keeping as much healthy tooth as possible.',
    preview: 'Broken a tooth in an accident? Try not to worry. Chips, cracks and cavities can often be repaired, and we keep as much of your natural tooth as we can.',
    intro: 'Have you broken a tooth in an accident, or felt a piece come away while you were eating? Try not to worry. There is often a good way to repair it, and we’ll help you find the right one.',
    more: 'Call us as soon as you can, even if it doesn’t hurt. We keep as much of your healthy tooth as possible, so that you can bite comfortably and smile without thinking about it.',
    steps: [
      ['If it has just happened', 'Keep any broken piece in milk and bring it with you, as it can sometimes be put back. If a whole adult tooth comes out, hold it by the white part, not the root. If it’s dirty, rinse it gently in milk. Try to put it back in its place, or keep it in milk, and see a dentist straight away. Never put a baby tooth back in. If you also have a head injury or bleeding that won’t stop, get emergency medical help first.'],
      ['Looking at the damage', 'We check how much of the tooth is still sound and how the damage affects your bite. Sometimes an X-ray helps us see how far the problem goes. We’ll show you what we find.'],
      ['Choosing your repair', 'A tooth-coloured filling may be enough for a chip or a small cavity. If your tooth needs more support, we can talk about a crown. If the damage has reached the nerve, the tooth may need root canal treatment first.'],
      ['Making it feel like yours', 'We check the shape and colour of the repair and how your teeth meet. Tell us if anything feels too high when you bite. Before you leave, we explain how to look after it.']
    ],
    guide: 6
  },
  {
    slug: 'cosmetic-treatment', label: 'Cosmetic Treatment', title: 'Cosmetic Treatment',
    summary: 'Clear aligners, retainers, bonding and veneers, for a smile that still looks like you.',
    preview: 'Is there something about your smile you’d love to change? From clear aligners and retainers to bonding and veneers, we’ll help you find what suits you, so you still look like yourself.',
    intro: 'Do you hide your teeth in photos, or cover your mouth when you laugh? Tell us what bothers you. Tell us what you like about your smile too, because we want to keep that.',
    more: 'Cosmetic treatment can straighten teeth, close small gaps and improve their shape. We check your teeth, gums and bite first. Then we talk through what would suit you, including when it’s better to do less.',
    steps: [
      ['Clear aligners', 'A series of thin, clear trays moves your teeth little by little. They’re hard to notice, and you take them out to eat, brush and floss. Most people need to wear them for about 22 hours a day, so they work best if you can keep to the routine. They don’t suit every smile, so we check yours first.', 'clear-aligner', 'A clear plastic aligner shaped to fit a row of teeth.'],
      ['Retainers', 'Once your teeth are straight, they can slowly drift back. A retainer helps hold them in place. It may be a clear tray you take out, or a thin wire fixed behind your teeth. We’ll explain how often to wear it and how to keep it clean.'],
      ['Composite bonding', 'Have a small gap, a chip or an uneven edge? We can often add tooth-coloured composite to change the shape. An injection moulding technique can help transfer a planned shape onto your teeth.'],
      ['Porcelain veneers', 'Thin porcelain shells cover the front of your teeth. Fitting them can mean removing some enamel, which doesn’t grow back, so we’ll be open with you about how much preparation you would need.'],
      ['A choice that feels right', 'We compare how each option is likely to look, how much care it needs and what it means for your natural teeth. There’s no rush. Take your time and ask us anything before you decide.']
    ],
    guide: 7
  },
  {
    slug: 'missing-teeth', label: 'Missing teeth', title: 'Replacing missing teeth',
    summary: 'Fixed and removable options to help you eat, speak and smile comfortably.',
    preview: 'A missing tooth can change how you eat, speak and feel when you smile. Whether you’ve lost one tooth or several, we’ll help you find a replacement that fits your life.',
    intro: 'Do you chew on one side, or keep your lips closed when you smile? Losing a tooth can affect your day in small ways that other people don’t notice. Whether it happened last week or years ago, you can talk to us about it.',
    more: 'The teeth beside a gap can lean or move over time. We look at your other teeth, your gums and your jawbone, then explain which options suit you and what each one would be like to live with.',
    steps: [
      ['Options that stay in place', 'A bridge fills the gap using the teeth beside it for support. An implant is a small post placed in your jawbone that can hold a crown or a bridge. Implants don’t suit everyone, so we assess you carefully first.'],
      ['Options you can take out', 'Dentures can replace some or all of your teeth. We can discuss an acrylic base or a metal framework, how the denture will fit and how you’ll clean it.'],
      ['Getting used to it', 'New teeth can feel strange at first, especially when you eat or speak. That’s normal. Start with softer foods, give yourself time and come back to us if anything rubs or feels loose.'],
      ['Looking after your new teeth', 'We show you how to clean around and underneath them. Regular reviews let us check the fit and keep an eye on the health of your gums.']
    ],
    guide: 3
  },
  {
    slug: 'endodontics', label: 'Endodontics', title: 'Root canal treatment',
    summary: 'Treating infection inside a tooth to help relieve pain and preserve it.',
    preview: 'Does a tooth ache, throb or wake you at night? If there’s an infection inside it, root canal treatment can often relieve the pain and help you keep your tooth.',
    intro: 'If the words “root canal” make you nervous, you’re not alone. The treatment is there to relieve pain, not to cause it. We numb the area first, explain each step and go at a pace that feels right for you.',
    more: 'You may need it when the soft tissue inside a tooth becomes infected, often after deep decay or an injury. The infection won’t clear up by itself, but treating it may let you keep your own tooth.',
    steps: [
      ['Signs to look out for', 'You might notice pain when you bite, an ache that lingers after something hot or cold, a swollen gum or a tooth that has turned darker. Sometimes there’s no pain at all. If your face is swelling or you have a fever, call us straight away. If you find it hard to breathe or swallow, get emergency help.'],
      ['Finding the cause', 'We examine the tooth and may take an X-ray to look at the roots and the bone around them. We explain what we find, whether the tooth can be saved and what your options are.'],
      ['Cleaning and sealing', 'Once the area is numb, we remove the infected tissue, clean and shape the tiny canals inside the root, then fill and seal them. If you need a pause, just give us the signal.'],
      ['Protecting your tooth', 'Treatment often takes two visits, sometimes more. Your tooth may feel tender for a few days afterwards. A final filling or a crown then protects it, so you can bite with confidence again.']
    ],
    guide: 5
  }
];

const nhsClean = ['NHS guidance on keeping teeth clean', 'https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/'];
const nhsVisits = ['NHS guidance on dental check-ups', 'https://www.nhs.uk/live-well/healthy-teeth-and-gums/dental-check-ups/'];
const nhsGums = ['NHS guidance on gum disease', 'https://www.nhs.uk/conditions/gum-disease/'];
const guides = [
  {
    topic:'Daily care', title:'Cleaning between your teeth', photo:'guide-0',
    intro:'A brush reaches the front, back and chewing surfaces of your teeth. Where two teeth touch, the bristles have little room to move. A second tool can help.',
    sections:[
      ['Find a comfortable fit','Floss can slip into a tight contact. For a wider space, try an interdental brush that fits snugly and moves without force. You may need more than one size, even for neighbouring teeth.'],
      ['Follow the curve','Ease the floss through the gap. Curve it against the side of one tooth in a C shape and move it gently up and down along the surface. Then curve it around the other tooth in the same gap. Avoid snapping it down against the gum.'],
      ['Choose a daily cue','Keep floss or small brushes beside your toothbrush. Cleaning between your teeth once a day, around the same time as your evening brush, can make it easier to remember.'],
      ['When to ask for help','If you have a bridge or implant, ask us to demonstrate how to reach underneath or around it. Tell your dentist if your gums bleed or feel sore when you clean.']
    ],
    sources:[nhsClean,nhsGums]
  },
  {
    topic:'Prevention', title:'Preventive care at every age', photo:'guide-1',
    intro:'The teeth you care for change throughout life. Your brushing routine and the time between visits can change with them.',
    sections:[
      ['The first tooth','Start brushing as soon as the first milk tooth appears. An adult should brush for a small child and help or supervise until at least age seven. Ask a dentist about the amount and strength of fluoride toothpaste for your child.'],
      ['Through the school years','New adult teeth can appear behind the last baby teeth, making them easy to miss. When helping a child brush, check that the brush reaches right to the back on both sides.'],
      ['In adulthood','Keep up twice-daily brushing with fluoride toothpaste and daily cleaning between your teeth. If work or family commitments have interrupted your visits, start with a check-up. The dentist can help you decide what needs attention first.'],
      ['As your needs change','A new bridge, denture or implant can change where food catches. Bring the tools you use at home to your next appointment and ask for a demonstration.']
    ],
    sources:[['NHS advice on caring for children’s teeth','https://www.nhs.uk/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/'],nhsVisits]
  },
  {
    topic:'Studio visits', title:'What happens at a check-up?', photo:'guide-2',
    intro:'It helps to know what to expect, particularly if it has been a while. A routine visit starts with a conversation and ends with a plan you understand.',
    sections:[
      ['Before you sit down','Think about what has changed since your last visit. Has a filling felt rough? Do your gums bleed in one place? Bring an up-to-date list of medicines and mention any changes in your general health.'],
      ['During the examination','The dentist looks at your teeth, gums and the lining of your mouth. A small mirror helps with areas at the back. If X-rays would give a clearer picture, the dentist will explain what they can show.'],
      ['Talking through the findings','You can ask which areas look healthy, which need monitoring and whether anything needs treatment. Ask about alternatives, costs and timings before you make a decision.'],
      ['Before you leave','Agree when it makes sense to return. Your risk of dental problems and your current oral health both matter. If you notice a new problem in the meantime, contact the studio sooner.']
    ],
    sources:[nhsVisits]
  },
  {
    topic:'Gum health', title:'What your gums can tell you', photo:'story-1',
    intro:'A little blood on a toothbrush may be the first sign you notice. Gum problems can begin well before anything feels painful.',
    sections:[
      ['Look along the gumline','Plaque collects where teeth and gums meet. If it stays there, the gums can become red, swollen or tender. You might notice bleeding while eating or cleaning your teeth.'],
      ['Keep cleaning gently','Use fluoride toothpaste twice a day and take time around the gumline. Clean the gaps between teeth daily. If a tool feels uncomfortable or catches, ask your dentist about the size or technique.'],
      ['Discuss bleeding early','Arrange a dental assessment if you notice bleeding, soreness or persistent bad breath. A dentist can check your gums and explain whether a professional clean or further treatment would help.'],
      ['When to act promptly','Ask for an urgent dental appointment if your gums are very painful and swollen or an adult tooth feels loose.']
    ],
    sources:[nhsGums,nhsClean]
  },
  {
    topic:'Daily care', title:'A better brushing routine', photo:'story-0',
    intro:'It is easy to brush the same familiar spots twice and miss a few others. A simple route around your mouth can make two minutes count.',
    sections:[
      ['Pick a starting point','Try the outside of the upper back teeth, move around to the other side, then follow the inside surfaces back. Repeat on the lower teeth and finish by cleaning the chewing surfaces.'],
      ['Make room for the back teeth','Choose a brush head that fits comfortably at the back of your mouth. A manual or electric brush can work well. Use gentle pressure and include the edge where each tooth meets the gum.'],
      ['Keep fluoride on your teeth','Brush for about two minutes last thing at night and once more during the day. Spit out the excess toothpaste and leave the fluoride on your teeth by skipping the immediate water rinse.'],
      ['Check the places you miss','Clean between your teeth daily. At your next visit, ask whether there are places where plaque tends to collect so you can pay extra attention to them.']
    ],
    sources:[nhsClean]
  },
  {
    topic:'Dental health', title:'Why do my teeth feel sensitive?', photo:'guide-5',
    intro:'A sip of cold water or a breath of cool air can trigger a sudden twinge. The details of when it happens help a dentist work out why.',
    sections:[
      ['Notice the pattern','Does it happen in one tooth or several? Does the feeling stop when the cold drink is gone, or does it linger? Mention any discomfort when biting and any recent dental treatment.'],
      ['Different causes can feel alike','The layer beneath the enamel, called dentine, can become exposed as a gum recedes or enamel wears. Decay, a crack or a worn filling can produce similar symptoms. A dental examination helps tell them apart.'],
      ['Care between visits','Brush gently with fluoride toothpaste. A toothpaste for sensitive teeth may help in some cases. If symptoms return or worsen, arrange an assessment to find the cause.'],
      ['Pain and swelling','Seek prompt dental care for severe or lingering pain, pain on biting or swelling. If swelling affects your breathing, speech or swallowing, seek emergency medical help immediately.']
    ],
    sources:[['NHS guidance on toothache','https://www.nhs.uk/symptoms/toothache/'],['Studio guide to sensitive teeth','https://www.zerafadental.com/sensitive-teeth-common-triggers']]
  },
  {
    topic:'Dental health', title:'Repairing a tooth and keeping it healthy', photo:'guide-6',
    intro:'A filling or crown rebuilds a tooth that decay or damage has weakened. The aim is to keep as much of your own tooth as possible and help it work comfortably again.',
    sections:[
      ['Why a tooth may need repair','Enamel cannot grow back once decay has made a hole in it. Left alone, decay can spread towards the nerve and cause pain or infection. Teeth also need repair when they crack, wear down or have a large old filling that is starting to fail.'],
      ['Keeping your natural tooth','Dentists aim to remove what is damaged and keep the healthy tooth around it. For deeper decay, the dentist may leave a small, carefully chosen layer and seal it under the filling to protect the nerve. Treating a problem early usually means a smaller repair.'],
      ['Choosing between a filling and a crown','A filling suits a smaller hole with plenty of sound tooth left. A crown covers the whole tooth and can protect one that is badly weakened or has had root canal treatment. Fitting a crown means shaping the tooth first, so ask why it is the better choice for you and what the alternatives are.'],
      ['The first few days','If your mouth is numb, wait for the feeling to return before you eat or have a hot drink, so you don’t bite or burn yourself. A filled tooth can feel sensitive at first. This normally settles within a few weeks. If your bite feels too high or uneven, call the studio, as a small adjustment may be all it needs.'],
      ['Looking after your repair','Decay can still start where the repair meets your tooth. Brush twice a day with fluoride toothpaste, clean between your teeth daily and keep sugary food and drinks to mealtimes. Avoid biting ice and other hard objects. If you grind your teeth, tell your dentist.'],
      ['How long it can last','Fillings and crowns can last for years, but most need replacing at some point. Regular check-ups help your dentist spot wear or a loose edge early, while it is easier to put right.'],
      ['When to get in touch','Contact us if the tooth is still sensitive after four weeks, hurts when you bite or begins to ache. If a filling or crown comes out, arrange a visit soon and bring the crown with you if you have it. Seek prompt dental care for severe pain or swelling. If swelling affects your breathing, speech or swallowing, seek emergency medical help immediately.']
    ],
    sources:[['NHS guide to dental treatments','https://www.nhs.uk/live-well/healthy-teeth-and-gums/dental-treatments/'],['Oral Health Foundation guide to crowns','https://www.dentalhealth.org/crowns'],['Sussex Community NHS advice on fillings','https://www.sussexcommunity.nhs.uk/patients-and-visitors/resources/patient-resources/dental-fillings'],['NHS 111 Wales advice on a lost filling or crown','https://111.wales.nhs.uk/lostfillingorcrown/'],['American Dental Association on keeping more of the tooth','https://www.ada.org/en/about/press-releases/american-dental-association-releases-new-tooth-decay-treatment-guideline']]
  },
  {
    topic:'Dental health', title:'Choosing a cosmetic treatment', photo:'guide-7',
    intro:'Maybe there’s a chip you notice in every photo, or a gap you’ve always wanted to close. There’s often more than one way to change it. This guide explains what each option does, what it asks of you and how to look after it, so you can choose without feeling rushed.',
    sections:[
      ['Start with what bothers you','Look in the mirror and name the one thing you’d change first. Is it the colour, the shape, a gap or the way your teeth line up? Then think about what you’d like to keep. This helps your dentist suggest the smallest treatment that gets you there, so your smile still looks like yours.'],
      ['Healthy teeth and gums come first','Before any cosmetic treatment, your dentist checks for decay, gum disease and problems with your bite. Anything that needs care is treated first. It can feel like a delay, but a new smile needs a healthy base if it’s going to last.'],
      ['Clear aligners: moving your own teeth','Aligners suit teeth that are mildly or moderately crooked, or that have small gaps. Each clear tray moves your teeth a little, then you change to the next one. You wear them day and night and take them out to eat and clean your teeth. Simple straightening can take around six months, while correcting a bite often takes one to two years. More complex problems may need fixed braces.','clear-aligner','A clear plastic aligner shaped to fit a row of teeth.'],
      ['Retainers: keeping them straight','Teeth can drift back after straightening, especially in the first few months. That’s why a retainer is part of the treatment, not an extra. You’ll usually wear a removable one every night at first, then as often as your dentist advises. Clean it with a toothbrush and cold water, without toothpaste, and keep it in its box. If it breaks or goes missing, call us soon, because your teeth can move while you’re without it.'],
      ['Composite bonding: small repairs to shape','Bonding can cover a chip, close a narrow gap or even out an edge. Your dentist shapes tooth-coloured resin on your tooth, hardens it with a light and polishes it, often in one visit. Little or no enamel usually needs to come off. Bonding often lasts between three and ten years. It can chip and it stains more easily than porcelain, so expect some upkeep.'],
      ['Porcelain veneers: a new front surface','A veneer is a thin shell that covers the front of a tooth. It can change colour, shape and small gaps at the same time. A little enamel is usually removed to make room, and it doesn’t grow back, so this is a lasting decision. You’ll normally need at least two visits. Veneers can last for many years, but they can chip or come loose and may need repair or replacement.'],
      ['If you only want a brighter colour','Tell your dentist before you choose bonding or veneers. Whitening can lighten natural teeth, but it doesn’t change the colour of fillings, crowns or veneers, so the order of treatment matters. It doesn’t suit everyone, and your teeth and gums should be checked first.'],
      ['Looking after your new smile','Brush twice a day with fluoride toothpaste and clean between your teeth every day. Avoid biting your nails or pens and opening packets with your teeth. Coffee, tea, red wine and smoking can stain bonding. If you clench or grind your teeth, tell us, because this can damage bonding and veneers. Keep coming for a check-up every six months so we can spot small problems early.'],
      ['Questions worth asking','Is there a simpler option? What happens if I do nothing? Will you need to remove any healthy tooth? How long will it take, and how long might it last? What will it cost now, and what could repairs cost later? Ask for the plan and the cost in writing, then take it home and think about it. A good decision can wait.'],
      ['When to get in touch','Call us if bonding or a veneer chips or comes off, an edge feels sharp, your bite feels different or your aligner or retainer no longer fits. Keep any piece that has come away and bring it with you. Teeth can feel tender while they’re moving, but severe pain or swelling needs prompt dental care. If swelling affects your breathing, speech or swallowing, seek emergency medical help immediately.']
    ],
    sources:[['Oral Health Foundation guide to veneers','https://www.dentalhealth.org/veneers'],['Cleveland Clinic guide to dental bonding','https://my.clevelandclinic.org/health/treatments/10922-dental-bonding'],['British Orthodontic Society on clear aligners','https://bos.org.uk/clear-aligners/'],['British Orthodontic Society advice before straightening','https://bos.org.uk/patients/treatments/orthodontics-for-adults/everything-you-need-to-know-before-having-your-teeth-straightened/'],['British Orthodontic Society leaflet on retainers','https://bos.org.uk/wp-content/uploads/2022/03/British-Orthodontic-Society-RetainersFebruary2019.pdf'],['NHS guidance on teeth whitening','https://www.nhs.uk/tests-and-treatments/teeth-whitening/']]
  }
];

const questions = [
 ['How do I request an appointment?', 'Choose “Book an appointment” to send us a request, or call <a href="tel:+35627782835">+356 2778 2835</a>. Your appointment is confirmed when the studio agrees a date and time with you.'],
 ['How often should I have a check-up?', 'We recommend a visit every six months, even if nothing hurts. Your dentist may suggest coming more often, depending on your teeth, gums and risk of decay. If something changes, get in touch before your next review.'],
 ['What if I feel nervous about my visit?', 'Tell us when you arrange your visit or at the start of the appointment. You can ask Dr Zerafa to explain each step and agree on a signal, such as raising a hand, when you would like to pause.'],
 ['How can I help prevent tooth decay?', 'Brush twice daily with fluoride toothpaste, clean between your teeth every day and limit how often you have sugary foods or drinks. Ask your dentist which parts of your mouth need particular attention.'],
 ['How long do dental implants last?', 'Implants can last many years with good daily care and regular reviews. There is no lifetime guarantee. A crown, bridge or denture supported by an implant may also need repair or replacement over time.'],
 ['Is a dental surgeon the same as a dentist?', 'In Malta, “dental surgeon” is a title used for a dentist. A specialist in oral surgery has additional recognised training and specialist registration. Your dentist can explain when a referral would help.']
];

const guideOrder=[4,2,0,3,6,7,1,5];
const readTime=guide=>{
 const words=[guide.intro,...guide.sections.flat()].join(' ').split(/\s+/).length;
 return Math.max(1,Math.ceil(words/180))+' min read';
};
