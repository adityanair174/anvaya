(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const app = $('#app'), dock = $('#dock'), sheetRoot = $('#sheetRoot'), toastEl = $('#toast'), confetti = $('#confetti');
  const cameraInput = $('#cameraInput');
  const KEY = 'anvaya-premium-v4';

  const icons = {
    home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M9.5 20v-6h5v6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    people:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    library:'<path d="M4 19.5V5a2 2 0 0 1 2-2h12v16.5H6a2 2 0 0 0-2 2Z"/><path d="M8 7h6M8 11h6"/>',
    bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    chevron:'<path d="m9 18 6-6-6-6"/>',
    back:'<path d="m15 18-6-6 6-6"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>',
    sparkle:'<path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14Z"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
    leaf:'<path d="M20 4S8 5 6 13c-1 4 2 7 6 6 8-2 8-15 8-15Z"/><path d="M6 19c3-5 7-8 12-11"/>',
    message:'<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/>',
    camera:'<path d="M14.5 4 16 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3l1.5-3Z"/><circle cx="12" cy="13" r="3.5"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    play:'<path d="m9 7 8 5-8 5Z"/>',
    pause:'<path d="M9 7v10M15 7v10"/>',
    stop:'<rect x="7" y="7" width="10" height="10" rx="2"/>',
    phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.7 19.7 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>',
    share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    branch:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v3c0 2 2 3 4 3h2M18 7v3c0 2-2 3-4 3h-2M12 13v4"/>',
    cart:'<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M3 4h2l2.4 10.5a2 2 0 0 0 2 1.5h7.8a2 2 0 0 0 2-1.5L21 8H7"/>',
    heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    download:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 10h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
    x:'<path d="M6 6l12 12M18 6 6 18"/>',
    arrow:'<path d="M5 12h14M14 7l5 5-5 5"/>',
    book:'<path d="M3 5a3 3 0 0 1 3-3h6v18H6a3 3 0 0 0-3 3Z"/><path d="M21 5a3 3 0 0 0-3-3h-6v18h6a3 3 0 0 1 3 3Z"/>',
    map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/>',
    archive:'<rect x="3" y="4" width="18" height="5" rx="2"/><path d="M5 9v11h14V9M9 13h6"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 15-5-5L5 20"/>',
    personPlus:'<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M19 8v6M16 11h6"/>',
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>'
  };
  const I = (name, cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.sparkle}</svg>`;

  const seed = {
    onboarded:false,
    household:'The Nair–Reddy Home',
    profile:{name:'Aditya',initials:'AN'},
    branches:[{id:'b1',name:'My family',enabled:true},{id:'b2',name:"Partner's family",enabled:true},{id:'b3',name:'Our home',enabled:true}],
    people:[
      {id:'p1',name:'Lakshmi Amma',initials:'LA',relation:'Mother',branch:'My family',role:'Ritual guide',city:'Kochi',languages:'Malayalam · English',contributions:12,tint:'#D8A49B',phone:'+919900000001',note:'Knows our Vishu, Onam and wedding-day traditions. Her voice is the source of several verified entries.'},
      {id:'p2',name:'Meera Aunty',initials:'MA',relation:"Mother's elder sister",branch:'My family',role:'Recipe keeper',city:'Palakkad',languages:'Malayalam · Tamil',contributions:8,tint:'#D7BD90',phone:'+919900000002',note:'The person everyone calls for festive food, pickles and recipes that were never written down.'},
      {id:'p3',name:'Sujatha Amma',initials:'SA',relation:"Partner's mother",branch:"Partner's family",role:'Festival planner',city:'Hyderabad',languages:'Telugu · Hindi',contributions:10,tint:'#AEBBA6',phone:'+919900000003',note:'Keeps the household calendar, knows preparation sequences and remembers who needs to be called before every occasion.'},
      {id:'p4',name:'Raghavan Appa',initials:'RA',relation:'Father',branch:'My family',role:'Family historian',city:'Kochi',languages:'Malayalam · English',contributions:5,tint:'#B9AAA1',phone:'+919900000004',note:'Remembers ancestral places, old family stories and extended-family relationships.'},
      {id:'p5',name:'Ammamma',initials:'AM',relation:"Partner's grandmother",branch:"Partner's family",role:'Story keeper',city:'Warangal',languages:'Telugu',contributions:7,tint:'#C8B19D',phone:'+919900000005',note:'Carries stories about festivals, family migrations and the way celebrations changed across three generations.'}
    ],
    trusted:[
      {id:'t1',name:'Pandit Srinivas',type:'Family priest',city:'Hyderabad',specialties:'Griha Pravesh · Satyanarayan Puja',recommendedBy:'Sujatha Amma',phone:'+919800000482'},
      {id:'t2',name:'Sree Dharma Temple',type:'Family temple',city:'Kochi',specialties:'Annual offering · Vishu visit',recommendedBy:'Raghavan Appa',phone:'+91480000310'}
    ],
    occasions:[
      {id:'o1',title:'Varalakshmi Vratam',date:'2026-08-15',dateLabel:'15 Aug',days:8,type:'Ritual',branch:'Our home',note:'This year you are combining Sujatha Amma’s preparation order with Lakshmi Amma’s flower arrangement.',progress:.36,tasks:[
        {id:'t1',text:'Confirm flowers with local vendor',when:'This week',done:true},{id:'t2',text:'Buy mango leaves and coconut',when:'2 days before',done:false},{id:'t3',text:'Soak chana overnight',when:'Day before',done:false},{id:'t4',text:'Prepare kalasam and threads',when:'Day before',done:false},{id:'t5',text:'Set up pooja space',when:'Morning',done:false}
      ],versions:{mine:['Use brass kalasam','White flowers are preferred','Prepare prasadam after setup'],partner:['Five mango leaves','Soak chana overnight','Tie the sacred thread after arati']},our:['Use brass kalasam','Five mango leaves','Soak chana overnight','White + local seasonal flowers']},
      {id:'o2',title:'Onam',date:'2026-08-26',dateLabel:'26 Aug',days:19,type:'Festival',branch:'Our home',note:'A relaxed first Onam in your new home, combining five dishes and a small pookalam.',progress:.12,tasks:[{id:'x1',text:'Choose five dishes',when:'This week',done:false},{id:'x2',text:'Ask Amma for payasam ratio',when:'This week',done:false},{id:'x3',text:'Order flowers',when:'Day before',done:false}],versions:{mine:['Pookalam before breakfast','Avial from Lakshmi Amma','Call family after lunch'],partner:['Lamp at entrance','Sweet first','Invite nearby cousins']},our:['Pookalam before breakfast','Avial from Lakshmi Amma','Lamp at entrance']},
      {id:'o3',title:"Ammamma's birthday",date:'2026-09-03',dateLabel:'03 Sep',days:27,type:'Family date',branch:"Partner's family",note:'A gentle reminder to call, listen and preserve a story while you are together.',progress:0,tasks:[{id:'b1',text:'Call Ammamma',when:'Morning',done:false},{id:'b2',text:'Ask about her first Deepavali',when:'During call',done:false}],versions:{mine:[],partner:[],our:[]}}
    ],
    entries:[
      {id:'e1',title:"Amma's Avial",type:'Recipe',branch:'My family',source:'Lakshmi Amma',verified:true,duration:'6 min listen',summary:'A family-style avial finished with roasted coconut, curry leaves and a last spoon of coconut oil.',glyph:'A',art:'#D8B48C',occasion:'Onam',language:'Malayalam'},
      {id:'e2',title:'Vishu Kani setup',type:'Ritual',branch:'My family',source:'Lakshmi Amma',verified:true,duration:'8 steps',summary:'What to arrange the night before, the order of objects and who sees the kani first.',glyph:'V',art:'#D8A49B',occasion:'Vishu',language:'Malayalam'},
      {id:'e3',title:'Our first Diwali',type:'Story',branch:'Our home',source:'Aditya & Ananya',verified:true,duration:'4 photos',summary:'How two family traditions came together in our first shared home—and what we decided to keep.',glyph:'D',art:'#B9C4B3',occasion:'Diwali',language:'English'},
      {id:'e4',title:'Griha Pravesh checklist',type:'Tradition',branch:"Partner's family",source:'Sujatha Amma',verified:false,duration:'Needs review',summary:'Preparation notes, required items and the family priest contact for a new-home ceremony.',glyph:'G',art:'#CDB7A7',occasion:'Griha Pravesh',language:'Telugu'}
    ],
    settings:{private:true,notifications:true,offline:true,originals:true},
    libraryFilter:'All', search:'', currentVersion:'Our home', legacyCustodian:null, ourHomeSelections:{}
  };

  let state; try{state=JSON.parse(localStorage.getItem(KEY))||structuredClone(seed)}catch{state=structuredClone(seed)}
  state={...structuredClone(seed),...state};
  const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
  const asset=(n)=>`https://raw.githubusercontent.com/adityanair174/xcard-website/anvaya-premium-v3/assets/${n}`;
  const routes=new Set(['home','calendar','add','family','library']);
  let route=state.onboarded?'home':'welcome', routeId=null, recorder=null, recordTimer=null, recordSeconds=0, recordedBlob=null, assistantMessages=[];

  const formatTime=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const pct=o=>o.tasks?.length ? o.tasks.filter(t=>t.done).length/o.tasks.length : o.progress||0;
  const initials=n=>n.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
  const personByName=n=>state.people.find(p=>n?.includes(p.name.split(' ')[0]));
  const imgTag=(name,cls='',alt='')=>`<img src="${asset(name)}" class="${cls}" alt="${alt}">`;
  const avatar=p=>`<div class="avatar" style="background:${p?.tint||'#D8B19C'}">${p?.initials||initials(p?.name||'Family')}</div>`;
  const topbar=(eyebrow,title,lede,right='')=>`<header class="topbar"><div class="copy"><div class="eyebrow">${eyebrow}</div><h1 class="display">${title}</h1>${lede?`<p class="lede">${lede}</p>`:''}</div>${right}</header>`;
  const backbar=title=>`<header class="backbar"><button class="round-btn" data-action="back">${I('back')}</button><strong>${title}</strong><button class="round-btn">${I('more')}</button></header>`;
  const section=(t,a='',action='')=>`<div class="section-head"><div><h2>${t}</h2></div>${a?`<button ${action}>${a}</button>`:''}</div>`;
  const showToast=(msg)=>{toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(showToast.t);showToast.t=setTimeout(()=>toastEl.classList.remove('show'),1800)};
  function petals(n=14){const colors=['#C96F52','#D8A49B','#C7A274','#7B8973','#E6B9A7'];for(let i=0;i<n;i++){const p=document.createElement('i');p.className='petal';p.style.left=(10+Math.random()*80)+'vw';p.style.top='-25px';p.style.background=colors[i%colors.length];p.style.setProperty('--x',`${(Math.random()-.5)*150}px`);p.style.animationDelay=(Math.random()*.35)+'s';confetti.appendChild(p);setTimeout(()=>p.remove(),2200)}}
  function haptic(){navigator.vibrate?.(12)}
  function go(r,id=null,replace=false){route=r;routeId=id;closeSheet();window.scrollTo(0,0);if(!replace){history.pushState({r,id},'',`#${r}${id?'/'+id:''}`)}render()}
  window.addEventListener('popstate',e=>{const p=location.hash.replace('#','').split('/');route=p[0]||'home';routeId=p[1]||null;render()});

  function renderDock(){ const show=routes.has(route);dock.classList.toggle('hidden',!show); if(!show)return; const nav=[['home','home','Home'],['calendar','calendar','Calendar'],['add','plus','Add'],['family','people','Family'],['library','library','Library']]; dock.innerHTML=nav.map(([r,ic,l])=>`<button class="${route===r?'active':''} ${r==='add'?'central':''}" data-nav="${r}"><span class="nav-icon">${I(ic)}</span><span>${l}</span></button>`).join(''); }

  const S={
    welcome:()=>`<section class="welcome">
      <div class="welcome-brand reveal"><img src="https://raw.githubusercontent.com/adityanair174/xcard-website/anvaya-premium-v3/assets/icon.jpg" alt="Anvaya"><span>ANVAYA</span></div>
      <div class="welcome-visual reveal d2">${imgTag('couple.webp','','Young Indian couple at home')}<span class="floating-label">A PRIVATE HOME FOR FAMILY KNOWLEDGE</span><blockquote>“Every home you come from should still feel within reach.”</blockquote></div>
      <h1 class="reveal d3">Carry your family<br>forward.</h1><p class="reveal d4">Anvaya keeps the people, recipes, rituals, stories and ways of doing things that only your family can explain.</p>
      <button class="primary reveal d4" data-action="start-setup">Create our family space ${I('arrow')}</button><button class="text-btn reveal d4" data-action="explore-demo">Explore the complete demo</button><div class="privacy-note reveal d4">${I('lock')} Private by default · Your family decides what is shared</div>
    </section>`,

    setup:()=>`<section class="screen no-dock">
      <div class="brand-mini"><img src="https://raw.githubusercontent.com/adityanair174/xcard-website/anvaya-premium-v3/assets/icon.jpg">ANVAYA</div>
      <div class="setup-art reveal">${imgTag('collage.webp','','Family memories')}</div>
      ${topbar('Create your home','Which homes are coming together?','Start with the family branches that matter today. You can keep growing this over generations.')}
      <div class="field-label">Household name</div><input id="householdName" class="field" value="${state.household}" autocomplete="off">
      <div class="field-label">Family branches</div>${state.branches.slice(0,2).map((b,i)=>`<button class="card branch-card" data-action="toggle-branch" data-id="${b.id}"><div class="orb">${I(i?'people':'leaf')}</div><div class="person-copy"><b>${b.name}</b><span>${i?'Your partner’s parents, grandparents and relatives.':'Parents, grandparents and relatives from your side.'}</span></div><div class="switch ${b.enabled?'on':''}"></div></button>`).join('')}
      <div class="our-home-card"><div class="eyebrow light">OUR HOME</div><strong>Your shared family layer</strong><p>Choose what both families keep, combine or adapt—and create traditions that become yours.</p></div>
      <button class="primary" data-action="finish-setup">Enter our home ${I('arrow')}</button>
    </section>`,

    home:()=>{
      const next=state.occasions[0], progress=pct(next);
      return `<section class="screen">
        <div class="home-head reveal"><div class="hello"><div class="avatar">${state.profile.initials}</div><div><small>Good evening</small><b>${state.household}</b></div></div><button class="round-btn" data-nav="settings">${I('settings')}</button></div>
        <button class="hero-occasion reveal d2 shimmer" data-action="open-occasion" data-id="${next.id}">${imgTag('elder.webp','','Family ritual preparation')}<div class="content"><div class="kicker-row"><span class="soft-tag">${I('sparkle')} ${next.days} DAYS AWAY</span><span style="font-size:10px">${next.dateLabel}</span></div><h2>${next.title}</h2><p>${next.note}</p><div class="progress"><i style="width:${progress*100}%"></i></div><div class="progress-meta"><span>${Math.round(progress*100)}% prepared</span><strong>Open family plan ${I('arrow')}</strong></div></div></button>
        ${section('Right now')}
        <div class="editorial-row reveal d3"><button class="editorial-story warm" data-nav="add"><div class="story-icon">${I('mic')}</div><strong>Record someone</strong><span>Capture a voice, story or family method naturally.</span></button><button class="editorial-story sage" data-action="memory-prompt"><div class="story-icon">${I('heart')}</div><strong>Ask one good question</strong><span>“What did your home always do differently?”</span></button></div>
        ${section('Waiting for family','Review','data-nav="library"')}<button class="pending-strip card" data-action="open-entry" data-id="e4"><div class="pending-marker">2</div><div class="person-copy"><div class="eyebrow">NEEDS VERIFICATION</div><b>Griha Pravesh checklist</b><span>Sujatha Amma can confirm two details.</span></div>${I('chevron')}</button>
        ${section('Recently carried forward','Open library','data-nav="library"')}${state.entries.slice(0,3).map(e=>entryList(e)).join('')}
        <button class="floating-ask" data-action="open-assistant">${I('sparkle')}</button>
      </section>`},

    calendar:()=>`<section class="screen">${topbar('Family calendar','Prepare before you have to ask.','Occasions, family dates and the moments worth showing up for.',`<button class="round-btn" data-action="add-event">${I('plus')}</button>`)}
      <div class="date-rail card reveal">${[['FRI','7'],['SAT','8'],['SUN','9'],['MON','10'],['TUE','11'],['WED','12'],['THU','13']].map((x,i)=>`<button class="date-day ${i===0?'active':''}"><span>${x[0]}</span><b>${x[1]}</b></button>`).join('')}</div>
      <div class="calendar-note reveal d2">${I('sparkle')}<div><b>August carries two family occasions.</b><span>Your first preparation reminder begins this weekend.</span></div></div>
      ${section('Coming up')}${state.occasions.map(o=>eventCard(o)).join('')}
      ${section('Gentle connections')}<div class="memory-strip card"><div class="portrait-stack">${avatar(state.people[4])}</div><div class="person-copy"><b>Ammamma’s birthday · 03 Sep</b><span>Ask for one childhood festival memory while you call.</span></div><button class="round-btn" data-action="ask-relative" data-id="p5">${I('message')}</button></div>
    </section>`,

    occasion:(id)=>{const o=state.occasions.find(x=>x.id===id)||state.occasions[0],progress=pct(o),v=state.currentVersion||'Our home',map={'My family':'mine',"Partner's family":'partner','Our home':'our'},list=o.versions[map[v]]||[];return `<section class="screen detail-page">${backbar('Occasion plan')}
      <div class="occasion-immersive reveal">${imgTag('elder.webp','','Festival preparation')}<div class="occasion-copy"><span class="soft-tag">${o.type} · ${o.dateLabel}</span><h1>${o.title}</h1><p>${o.note}</p><div class="occasion-meta"><span>${I('clock')} ${o.days} days away</span><span>${I('branch')} 2 family versions</span></div></div></div>
      <div class="chip-row" style="margin-top:14px">${['My family',"Partner's family",'Our home'].map(x=>`<button class="chip ${v===x?'active':''}" data-action="version" data-value="${x}">${x}</button>`).join('')}</div>
      <div class="version-panel ${v==='Our home'?'our':''}"><div class="orb">${I(v==='Our home'?'home':'branch')}</div><div><div class="eyebrow">${v.toUpperCase()} VERSION</div><h3>${v==='Our home'?'What your home is choosing':'What this family preserves'}</h3><p>${v==='Our home'?'The living version you and your partner are building together.':'Preserved family knowledge remains intact even when your home adapts it.'}</p></div></div>
      <div class="tradition-list">${list.length?list.map(x=>`<div class="tradition-line"><i></i><span>${x}</span></div>`).join(''):`<div class="empty-mini">Nothing preserved here yet.</div>`}</div>
      ${v==='Our home'?`<button class="compare-link" data-action="open-builder" data-id="${o.id}">${I('branch')} Compare both families & edit Our Home ${I('chevron')}</button>`:''}
      ${section(`Preparation · ${o.tasks.filter(t=>t.done).length}/${o.tasks.length}`)}<div class="card checklist">${o.tasks.map(t=>`<button class="check-row ${t.done?'done':''}" data-action="toggle-task" data-id="${o.id}" data-task="${t.id}"><span class="check-circle">${t.done?I('check'):''}</span><span class="check-copy">${t.text}</span><span class="check-when">${t.when}</span></button>`).join('')}</div>
      <button class="primary dark" style="margin-top:14px" data-action="start-guided" data-id="${o.id}">${I('sparkle')} Start guided occasion mode</button>
      ${section('From your family')}<button class="voice-source" data-action="play-source"><div class="avatar" style="background:#AEBBA6">SA</div><div><b>Listen to Sujatha Amma</b><span>“The first thing we prepare is…” · 3:12</span></div><span class="play-btn">${I('play')}</span></button>
    </section>`},

    builder:(id)=>{const o=state.occasions.find(x=>x.id===id)||state.occasions[0],all=[...new Set([...o.versions.mine,...o.versions.partner])],sel=state.ourHomeSelections[id]||[...o.versions.our];return `<section class="screen detail-page">${backbar('Our Home builder')}${topbar('Two families → one home','Choose what lives forward.','Keep each family’s original version intact. Your shared home can select, combine, simplify or add something new.')}
      <div class="compare-grid"><div class="family-column mine"><div class="eyebrow">MY FAMILY</div><h3>Lakshmi Amma’s side</h3>${o.versions.mine.map(x=>`<div class="compare-item">${x}</div>`).join('')}</div><div class="family-column partner"><div class="eyebrow">PARTNER’S FAMILY</div><h3>Sujatha Amma’s side</h3>${o.versions.partner.map(x=>`<div class="compare-item">${x}</div>`).join('')}</div></div>
      ${section('Build Our Home')}<p class="lede" style="margin-top:-4px;margin-bottom:12px">Tap anything you want your household to practise this year.</p><div class="choice-stack">${all.map(x=>`<button class="tradition-choice ${sel.includes(x)?'selected':''}" data-action="builder-toggle" data-id="${id}" data-value="${encodeURIComponent(x)}"><span>${x}</span><i>${sel.includes(x)?I('check'):''}</i></button>`).join('')}</div>
      <button class="primary" style="margin-top:18px" data-action="save-builder" data-id="${id}">${I('save')} Save Our Home version</button>
    </section>`},

    guided:(id)=>{const o=state.occasions.find(x=>x.id===id)||state.occasions[0],n=Number(sessionStorage.getItem('guidedStep')||0),t=o.tasks[Math.min(n,o.tasks.length-1)];return `<section class="guided-screen"><div class="guided-top"><button class="round-btn dark" data-action="exit-guided" data-id="${id}">${I('x')}</button><span>ANVAYA · GUIDED MODE</span><button class="round-btn dark">${I('more')}</button></div><div class="guided-progress">${o.tasks.map((_,i)=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div><div class="guided-body"><div class="eyebrow light">STEP ${n+1} OF ${o.tasks.length}</div><h1>${t.text}</h1><p>${guidedCopy(t.text)}</p><div class="guided-visual">${I(n%2?'leaf':'sparkle')}</div><div class="guided-source">According to your <b>Our Home</b> version · Original family sources remain available</div></div><div class="guided-nav"><button class="primary ghost" data-action="guided-prev" data-id="${id}" ${n===0?'disabled':''}>Previous</button><button class="primary" data-action="guided-next" data-id="${id}">${n===o.tasks.length-1?'Complete occasion':'Done · Next'} ${I('arrow')}</button></div></section>`},

    add:()=>`<section class="screen">${topbar('Add to Anvaya','Preserve it while it is still easy to ask.','You bring the memory. Anvaya handles the structure.')}
      <button class="capture-feature reveal" data-action="begin-record">${imgTag('elder.webp','','Elder sharing family knowledge')}<div class="capture-overlay"><span class="soft-tag">${I('mic')} BEST FOR ELDERS</span><h2>Record someone</h2><p>Let them explain it their way, in their own language and voice.</p></div></button>
      <div class="capture-grid reveal d2"><button class="capture-tile" data-action="ask-relative" data-id="p1"><div class="orb">${I('message')}</div><b>Ask family</b><span>Send a simple private request.</span></button><button class="capture-tile" data-action="open-camera"><div class="orb">${I('camera')}</div><b>Scan a page</b><span>Digitise a handwritten recipe.</span></button><button class="capture-tile" data-action="open-camera"><div class="orb">${I('image')}</div><b>Add photos</b><span>Preserve objects and moments.</span></button><button class="capture-tile" data-action="manual-add"><div class="orb">${I('edit')}</div><b>Add manually</b><span>Write a structured family entry.</span></button></div>
      ${section('One good question')}<button class="prompt-card" data-action="begin-record"><div class="eyebrow light">TRY THIS WITH AN ELDER</div><blockquote>“What is something our family does differently from everyone else?”</blockquote><span>Use this prompt ${I('arrow')}</span></button>
    </section>`,

    record:()=>`<section class="record-screen"><div class="record-head"><button class="round-btn" data-action="cancel-record">${I('x')}</button><b>Voice capture</b><span style="width:44px"></span></div><div class="record-center"><div class="eyebrow">${recorder&&recorder.state==='recording'?'LISTENING':'READY WHEN YOU ARE'}</div><h1>Speak naturally.<br>Anvaya will organise it.</h1><div class="wave ${recorder&&recorder.state==='recording'?'':'paused'}">${Array.from({length:19},(_,i)=>`<i style="height:${24+(i*17)%58}px;animation-delay:${(i%5)*.08}s"></i>`).join('')}</div><div class="record-time">${formatTime(recordSeconds)}</div><div class="language-pill">Malayalam · English translation later</div></div><div class="record-foot"><button class="record-button ${recorder&&recorder.state==='recording'?'stop':''}" data-action="toggle-record">${I(recorder&&recorder.state==='recording'?'stop':'mic')}</button><span>${recorder&&recorder.state==='recording'?'Tap to finish':'Tap to begin'}</span></div></section>`,

    'capture-review':()=>`<section class="screen detail-page">${backbar('Review capture')}${topbar('Anvaya organised your voice','Review what we heard.','The original recording stays untouched. Edit the structured version before asking your family to verify it.')}
      <div class="audio"><span class="play-btn">${I('play')}</span><div><b>Original recording</b><span>${formatTime(recordSeconds)} · Malayalam · Just now</span></div><div class="audio-wave">${[12,24,18,29,15,31,21,27,14,25,18,32,17].map(h=>`<i style="height:${h}px"></i>`).join('')}</div></div>
      <div class="field-label">Title</div><input id="captureTitle" class="field" value="Amma’s festival preparation"><div class="field-label">What is this?</div><select id="captureType" class="select"><option>Tradition</option><option>Ritual</option><option>Recipe</option><option>Story</option></select>
      ${section('What Anvaya heard')}<div class="card info-card"><div class="info-row">${I('calendar')}<div><b>Connected occasion</b><span>Varalakshmi Vratam</span></div></div><div class="info-row">${I('book')}<div><b>Structured details</b><span>6 preparation steps · 5 required items</span></div></div><div class="info-row">${I('people')}<div><b>Likely source</b><span>Lakshmi Amma · My family</span></div></div></div>
      <button class="primary" style="margin-top:18px" data-action="preserve-recording">${I('save')} Preserve in our family</button>
    </section>`,

    'capture-success':()=>`<section class="success-screen"><div class="success-ring"><img src="https://raw.githubusercontent.com/adityanair174/xcard-website/anvaya-premium-v3/assets/icon.jpg"></div><h1>A piece of home<br>is preserved.</h1><p>The original voice is safe. Anvaya will keep the structured version connected to its person, family branch and occasion.</p><button class="primary" data-nav="library">See it in the family library ${I('arrow')}</button><button class="text-btn" data-nav="add">Preserve something else</button></section>`,

    family:()=>`<section class="screen">${topbar('Your family network','Know the people behind the knowledge.','Relationships, specialities and trusted family infrastructure.',`<button class="round-btn" data-action="add-person">${I('personPlus')}</button>`)}
      <div class="family-art reveal">${imgTag('collage.webp','','Intergenerational family tree')}<div class="family-art-copy"><div class="eyebrow light">LIVING FAMILY NETWORK</div><h2>5 people · 42 contributions</h2></div></div>
      ${section('Closest circle','Full tree','data-action="noop"')}<div class="family-tree">${treeMarkup()}</div>
      ${section('People and what they carry','Add person','data-action="add-person"')}${state.people.map(p=>personCard(p)).join('')}
      ${section('Trusted circle','Add contact','data-action="add-trusted"')}${state.trusted.map(t=>trustedCard(t)).join('')}
      <button class="legacy-card" data-nav="legacy"><div>${I('archive')}<h3>Build the handover,<br>not only the archive.</h3><p>Choose future custodians and leave context for the generation that receives this family.</p><span>Open legacy planning ${I('arrow')}</span></div></button>
    </section>`,

    person:(id)=>{const p=state.people.find(x=>x.id===id)||state.people[0],related=state.entries.filter(e=>e.source.includes(p.name.split(' ')[0]));return `<section class="screen detail-page">${backbar('Family profile')}<div class="profile-hero card">${avatar(p)}<h1>${p.name}</h1><p>${p.relation} · ${p.branch}</p><span class="role">${I('sparkle')} ${p.role}</span></div><div class="profile-actions"><button class="card profile-action" data-action="call-person" data-id="${p.id}">${I('phone')}Call</button><button class="card profile-action" data-action="message-person" data-id="${p.id}">${I('message')}Message</button><button class="card profile-action" data-action="ask-relative" data-id="${p.id}">${I('mic')}Ask to record</button></div>
      ${section('What they carry')}<p class="body-copy">${p.note}</p><div class="facts"><div class="fact"><span>Based in</span><span>${p.city}</span></div><div class="fact"><span>Languages</span><span>${p.languages}</span></div><div class="fact"><span>Preserved contributions</span><span>${p.contributions}</span></div></div>
      ${section('Knowledge from this person')}${(related.length?related:state.entries.slice(0,2)).map(e=>entryList(e)).join('')}
      <button class="legacy-question" data-action="ask-relative" data-id="${p.id}">${I('heart')}<div><b>What should ${p.name.split(' ')[0]} pass forward?</b><span>Ask for a message, lesson or practice for future generations.</span></div>${I('chevron')}</button>
    </section>`,

    trusted:(id)=>{const t=state.trusted.find(x=>x.id===id)||state.trusted[0];return `<section class="screen detail-page">${backbar('Trusted circle')}<div class="trusted-profile"><div class="trusted-symbol">${I(t.type.includes('temple')?'home':'people')}</div><h1>${t.name}</h1><p>${t.type} · ${t.city}</p></div><div class="sheet-actions"><button class="primary" data-action="call-trusted" data-id="${t.id}">${I('phone')} Call</button><button class="primary ghost" data-action="share-trusted" data-id="${t.id}">${I('share')} Share</button></div>${section('Family context')}<div class="card info-card"><div class="info-row">${I('sparkle')}<div><b>Specialities</b><span>${t.specialties}</span></div></div><div class="info-row">${I('people')}<div><b>Recommended by</b><span>${t.recommendedBy}</span></div></div><div class="info-row">${I('phone')}<div><b>Contact</b><span>${t.phone}</span></div></div></div>${section('Connected occasion')}<button class="memory-strip card" data-action="open-occasion" data-id="o1"><div class="orb">${I('home')}</div><div class="person-copy"><b>Griha Pravesh</b><span>Contact about three weeks before the preferred date.</span></div>${I('chevron')}</button></section>`},

    library:()=>{let items=state.entries.filter(e=>(state.libraryFilter==='All'||e.type===state.libraryFilter)&&(!state.search||(`${e.title} ${e.summary} ${e.source}`).toLowerCase().includes(state.search.toLowerCase())));return `<section class="screen">${topbar('Family library','Everything your family knows.','Search by person, occasion, food, ritual or story.',`<button class="round-btn" data-nav="settings">${I('settings')}</button>`)}
      <div class="library-hero"><div class="eyebrow">LIVING ARCHIVE</div><h2 class="serif" style="font-size:24px;margin:6px 0 5px">Preserved with its source.</h2><p class="lede" style="margin:0">Anvaya keeps the original voice beside the version your family uses today.</p></div>
      <div class="search-box card">${I('search')}<input id="librarySearch" value="${state.search}" placeholder="Try ‘Amma’s payasam’"><button>${I('filter')}</button></div><div class="chip-row">${['All','Recipe','Ritual','Tradition','Story'].map(x=>`<button class="chip ${state.libraryFilter===x?'active':''}" data-action="library-filter" data-value="${x}">${x}</button>`).join('')}</div>
      <div class="library-stats"><div><b>${state.entries.length}</b><span>PRESERVED</span></div><div><b>${state.entries.filter(e=>e.verified).length}</b><span>VERIFIED</span></div><div><b>${state.people.length}</b><span>VOICES</span></div></div>
      <div class="library-grid">${items.length?items.map(e=>libraryCard(e)).join(''):`<div class="empty-state"><div class="orb">${I('search')}</div><h3>Nothing found</h3><p>Try another family member, occasion or type of knowledge.</p></div>`}</div>
      <button class="floating-ask" data-action="open-assistant">${I('sparkle')}</button>
    </section>`},

    entry:(id)=>{const e=state.entries.find(x=>x.id===id)||state.entries[0],p=personByName(e.source);return `<section class="screen detail-page">${backbar(e.type)}<div class="entry-art" style="background:linear-gradient(145deg,${e.art},#E7D4BD)"><div><div class="eyebrow">${e.type} · ${e.branch}</div><h1>${e.title}</h1></div></div><div class="source-strip card">${avatar(p||{initials:initials(e.source),tint:'#D8A49B'})}<div class="person-copy"><b>From ${e.source}</b><span>${e.duration} · Original source preserved</span></div>${e.verified?`<span class="verified">${I('check')} VERIFIED</span>`:`<span class="role">Needs review</span>`}</div>
      ${section('Family summary')}<p class="body-copy">${e.summary}</p><div class="card info-card"><div class="info-row">${I('calendar')}<div><b>Connected occasion</b><span>${e.occasion}</span></div></div><div class="info-row">${I('branch')}<div><b>Family branch</b><span>${e.branch}</span></div></div><div class="info-row">${I('message')}<div><b>Original language</b><span>${e.language} · Translation available</span></div></div></div>
      ${section('Original source')}<button class="audio" data-action="play-source"><span class="play-btn">${I('play')}</span><div class="audio-wave">${[12,25,17,31,20,27,14,29,18,24,12,30,16,22].map(h=>`<i style="height:${h}px"></i>`).join('')}</div><span>3:12</span></button>
      <div class="sheet-actions" style="margin-top:16px"><button class="primary ghost" data-action="edit-entry" data-id="${e.id}">${I('edit')} Edit</button>${e.verified?'':`<button class="primary" data-action="verify-entry" data-id="${e.id}">${I('check')} Verify</button>`}</div>
    </section>`,

    settings:()=>`<section class="screen detail-page">${backbar('Settings')}${topbar('Your Anvaya','A private family space.','Manage privacy, preservation and what your household carries forward.')}
      <div class="settings-profile card"><div class="avatar">AN</div><div><h3>${state.household}</h3><p>${state.people.length} people · ${state.entries.length} preserved entries</p></div></div>
      ${section('Privacy & preservation')}<div class="card settings-list">${settingRow('lock','Private family space','Only invited family can access the archive','private')}${settingRow('bell','Preparation reminders','Occasion and family-date reminders','notifications')}${settingRow('download','Keep useful things offline','Checklists and text stay available','offline')}${settingRow('archive','Keep original sources','Never replace elder audio with AI summaries','originals')}</div>
      ${section('Storage')}<div class="card storage-card"><div class="row-between"><b>Family archive</b><span>0.8 GB of 3 GB</span></div><div class="storage-bar"><i></i></div><p>Audio-first preservation keeps storage light. Original video can use extended storage later.</p></div>
      ${section('Your family data')}<button class="setting-link card" data-action="export-archive">${I('download')}<div><b>Export family archive</b><span>Download the structured prototype data</span></div>${I('chevron')}</button><button class="setting-link card" data-nav="legacy">${I('archive')}<div><b>Legacy & handover</b><span>Choose future custodians</span></div>${I('chevron')}</button><button class="setting-link danger" data-action="reset-demo">${I('trash')}<div><b>Reset prototype data</b><span>Restore the original demo family</span></div></button>
    </section>`,

    legacy:()=>`<section class="screen detail-page">${backbar('Legacy & handover')}<div class="legacy-hero">${imgTag('archive.webp','','Family archive and heirlooms')}<div><div class="eyebrow light">GENERATIONAL HANDOVER</div><h1>Who carries Anvaya after you?</h1><p>Preserving is only half the job. Continuity needs people who understand what they are receiving.</p></div></div>
      ${section('Choose a future custodian')}<p class="lede" style="margin-top:-4px">This does not transfer ownership today. It records your intention for the future.</p><div style="margin-top:12px">${state.people.slice(0,4).map(p=>`<button class="custodian ${state.legacyCustodian===p.id?'selected':''}" data-action="select-custodian" data-id="${p.id}">${avatar(p)}<div class="person-copy"><b>${p.name}</b><span>${p.relation} · ${p.role}</span></div><i>${state.legacyCustodian===p.id?I('check'):''}</i></button>`).join('')}</div>
      ${section('What I want to pass forward')}<div class="legacy-prompt"><div class="orb">${I('heart')}</div><div><b>Leave context, not just files.</b><span>A lesson, recipe, belief, family story, practice worth continuing—or permission for the next generation to change it.</span></div></div><button class="primary ghost" style="margin-top:12px" data-action="manual-add">${I('plus')} Add a legacy message</button>
    </section>`
  };

  function guidedCopy(x){if(/flowers/i.test(x))return 'Choose flowers that are fresh and locally available. Your family note prefers white, but your Our Home version allows seasonal flowers.';if(/mango|coconut/i.test(x))return 'Keep five good mango leaves and one coconut aside for the kalasam. Do not mix these into the cooking basket.';if(/chana/i.test(x))return 'Wash the chana once and soak it overnight. Sujatha Amma specifically mentioned this because it is easy to forget on the morning.';if(/kalasam/i.test(x))return 'Use the brass kalasam your family already keeps. Place turmeric and thread beside it before you begin.';return 'Clear a calm, clean space. Keep the required items together so the ritual can flow without searching for things midway.'}
  function entryList(e){return `<button class="recent-line" data-action="open-entry" data-id="${e.id}"><div class="entry-thumb" style="background:${e.art}">${e.glyph}</div><div class="person-copy"><div class="eyebrow">${e.type} · ${e.branch}</div><b>${e.title}</b><span>${e.source} · ${e.duration}</span></div>${e.verified?`<span class="verified">${I('check')}</span>`:''}${I('chevron')}</button>`}
  function eventCard(o){const done=o.tasks.filter(t=>t.done).length;return `<button class="event-card card" data-action="open-occasion" data-id="${o.id}"><div class="date-card"><b>${o.dateLabel.split(' ')[0]}</b><span>${o.dateLabel.split(' ')[1]}</span></div><div class="person-copy"><div class="eyebrow">${o.type} · ${o.days} days</div><h3>${o.title}</h3><p>${o.note}</p><div class="mini-progress"><i style="width:${pct(o)*100}%"></i></div><span>${done}/${o.tasks.length} preparations complete</span></div>${I('chevron')}</button>`}
  function personCard(p){return `<button class="person-card card" data-action="open-person" data-id="${p.id}">${avatar(p)}<div class="person-copy"><b>${p.name}</b><span>${p.relation} · ${p.branch}</span><em class="role">${p.role}</em></div><div class="count"><b>${p.contributions}</b><span>entries</span></div></button>`}
  function trustedCard(t){return `<button class="trusted-card card" data-action="open-trusted" data-id="${t.id}"><div class="orb">${I(t.type.includes('temple')?'home':'people')}</div><div class="person-copy"><b>${t.name}</b><span>${t.type} · ${t.city}</span><em>${t.specialties}</em></div>${I('chevron')}</button>`}
  function libraryCard(e){return `<button class="library-card" data-action="open-entry" data-id="${e.id}"><div class="lib-art" style="background:linear-gradient(145deg,${e.art},#E9D9C1)"><span class="type">${e.type}</span><span class="glyph">${e.glyph}</span></div><div class="lib-body"><small>${e.branch}</small><h3>${e.title}</h3><p>${e.summary}</p><div class="source">From ${e.source} · ${e.duration}</div></div></button>`}
  function treeMarkup(){const ps=state.people;return `<div class="tree-row">${[ps[4],ps[0]].filter(Boolean).map(p=>treeNode(p)).join('')}</div><div class="tree-line-v"></div><div class="tree-row">${[ps[3],ps[2],ps[1]].filter(Boolean).map(p=>treeNode(p)).join('')}</div>`}
  function treeNode(p){return `<button class="tree-node" data-action="open-person" data-id="${p.id}">${avatar(p)}<b>${p.name.split(' ')[0]}</b><span>${p.role}</span></button>`}
  function settingRow(ic,title,body,key){return `<button class="setting-row" data-action="toggle-setting" data-key="${key}"><div class="orb">${I(ic)}</div><div class="setting-copy"><b>${title}</b><span>${body}</span></div><div class="switch ${state.settings[key]?'on':''}"></div></button>`}

  function render(){renderDock();app.innerHTML=(S[route]||S.home)(routeId);document.title=`Anvaya · ${route[0].toUpperCase()+route.slice(1)}`;}

  function openSheet(inner,cls=''){sheetRoot.classList.add('show');sheetRoot.setAttribute('aria-hidden','false');sheetRoot.innerHTML=`<div class="sheet-backdrop" data-action="close-sheet"></div><section class="sheet ${cls}"><div class="grab"></div>${inner}</section>`}
  function closeSheet(){sheetRoot.classList.remove('show');sheetRoot.setAttribute('aria-hidden','true');sheetRoot.innerHTML=''}
  const topSheet=(title,p)=>`<div class="sheet-top"><div><h2>${title}</h2>${p?`<p>${p}</p>`:''}</div><button class="round-btn" data-action="close-sheet">${I('x')}</button></div>`;
  function manualSheet(){openSheet(`${topSheet('Preserve manually','Add the family context now. You can always attach an original voice or photo later.')}<div class="field-label">Title</div><input id="manualTitle" class="field" placeholder="e.g. Ammamma’s mango pickle"><div class="form-grid"><div><div class="field-label">Type</div><select id="manualType" class="select"><option>Recipe</option><option>Ritual</option><option>Tradition</option><option>Story</option></select></div><div><div class="field-label">Family branch</div><select id="manualBranch" class="select"><option>My family</option><option>Partner's family</option><option>Our home</option></select></div></div><div class="field-label">Source</div><input id="manualSource" class="field" placeholder="Who does this come from?"><div class="field-label">What should your family know?</div><textarea id="manualSummary" class="textarea" placeholder="Write naturally. Anvaya can structure this later."></textarea><button class="primary" style="margin-top:16px" data-action="save-manual">${I('save')} Preserve entry</button>`)}
  function addPersonSheet(){openSheet(`${topSheet('Add someone to the family','Start with the relationship and what they know. Anvaya can grow the profile over time.')}<div class="field-label">Name</div><input id="personName" class="field" placeholder="Full name"><div class="field-label">Relationship</div><input id="personRelation" class="field" placeholder="e.g. Mother’s elder brother"><div class="field-label">Family branch</div><select id="personBranch" class="select"><option>My family</option><option>Partner's family</option><option>Our home</option></select><div class="field-label">Family speciality</div><input id="personRole" class="field" placeholder="e.g. Wedding ritual guide"><div class="field-label">City</div><input id="personCity" class="field" placeholder="Where are they based?"><button class="primary" style="margin-top:16px" data-action="save-person">${I('personPlus')} Add to Family Circle</button>`)}
  function addTrustedSheet(){openSheet(`${topSheet('Add a trusted contact','Family infrastructure can include priests, temples, community elders or other people your household relies on.')}<div class="field-label">Name</div><input id="trustedName" class="field" placeholder="Name or place"><div class="field-label">Type</div><input id="trustedType" class="field" placeholder="e.g. Family priest"><div class="field-label">Specialities / notes</div><textarea id="trustedSpec" class="textarea" placeholder="What should future family members know about this contact?"></textarea><button class="primary" style="margin-top:16px" data-action="save-trusted">${I('save')} Save trusted contact</button>`)}
  function addEventSheet(){openSheet(`${topSheet('Add a family occasion','Create a date first. Family instructions, preparation and sources can be attached afterwards.')}<div class="field-label">Occasion</div><input id="eventTitle" class="field" placeholder="e.g. Vishu"><div class="form-grid"><div><div class="field-label">Date</div><input id="eventDate" class="field" type="date"></div><div><div class="field-label">Type</div><select id="eventType" class="select"><option>Festival</option><option>Ritual</option><option>Family date</option><option>Remembrance</option></select></div></div><div class="field-label">Family context</div><textarea id="eventNote" class="textarea" placeholder="Why does this date matter to your family?"></textarea><button class="primary" style="margin-top:16px" data-action="save-event">${I('calendar')} Add to family calendar</button>`)}
  function editEntrySheet(e){openSheet(`${topSheet('Edit family entry','You are editing the structured family version. Original sources remain untouched.')}<div class="field-label">Title</div><input id="editTitle" class="field" value="${e.title.replace(/"/g,'&quot;')}"><div class="field-label">Family summary</div><textarea id="editSummary" class="textarea">${e.summary}</textarea><button class="primary" style="margin-top:16px" data-action="save-entry-edit" data-id="${e.id}">${I('save')} Save changes</button>`)}
  function memoryPromptSheet(){openSheet(`${topSheet('A question worth asking','Send this to a relative or use it when you are together.')}<div class="prompt-card" style="margin-top:15px"><blockquote>“What is something our family does differently from everyone else?”</blockquote></div><div class="sheet-actions"><button class="primary ghost" data-action="ask-relative" data-id="p1">${I('share')} Ask family</button><button class="primary" data-action="begin-record">${I('mic')} Record now</button></div>`)}

  function assistantSheet(){openSheet(`<div class="assistant-sheet"><div class="assistant-head"><img src="https://raw.githubusercontent.com/adityanair174/xcard-website/anvaya-premium-v3/assets/icon.jpg"><div><b>Ask Anvaya</b><span>Grounded in your family sources</span></div><button class="round-btn" style="margin-left:auto" data-action="close-sheet">${I('x')}</button></div><div class="assistant-body">${assistantMessages.length?assistantMessages.map(m=>`<div class="bubble ${m.role}">${m.text}${m.role==='ai'?`<div class="answer-source"><div class="avatar" style="background:#AEBBA6">SA</div><div><b>Sujatha Amma</b><span>Verified family recording · original available</span></div><button data-action="play-source">${I('play')}</button></div>`:''}</div>`).join(''):`<div class="assistant-intro"><h3>Ask your family archive.</h3><p>Anvaya answers from verified family knowledge first and tells you where each answer came from.</p></div>${['What do we need for Varalakshmi Vratam?','How does Amma make avial?','Compare both families’ Onam traditions.'].map(q=>`<button class="suggestion card" data-action="assistant-suggestion" data-value="${encodeURIComponent(q)}">${I('sparkle')}<b>${q}</b>${I('chevron')}</button>`).join('')}`}</div><div class="compose"><textarea id="assistantInput" placeholder="Ask about your family…"></textarea><button class="send" data-action="assistant-send">${I('arrow')}</button></div></div>`,'assistant-shell')}
  function answerFor(q){q=q.toLowerCase();if(q.includes('varalakshmi'))return 'According to Sujatha Amma’s verified instructions, prepare flowers, five mango leaves, a coconut, turmeric, thread and soaked chana. She recommends soaking the chana the previous night. Your “Our Home” version keeps Lakshmi Amma’s white-flower preference but allows locally available seasonal flowers.';if(q.includes('avial'))return 'Lakshmi Amma’s preserved avial finishes with roasted coconut, curry leaves and a final spoon of coconut oil. Her recording is saved in Malayalam and marked family-verified.';if(q.includes('onam'))return 'Your family starts with a pookalam before breakfast and keeps Lakshmi Amma’s avial. Your partner’s family lights a lamp at the entrance and traditionally serves something sweet first. Your current Our Home version combines the pookalam, avial and entrance lamp.';return 'I found related family knowledge, but I would show the original family source before treating this as a final answer. In production, Anvaya would retrieve only from your household’s permitted archive.'}

  async function startRecording(){ try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});recorder=new MediaRecorder(stream);const chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);recorder.onstop=()=>{recordedBlob=new Blob(chunks,{type:recorder.mimeType});stream.getTracks().forEach(t=>t.stop());clearInterval(recordTimer);go('capture-review')};recorder.start();recordSeconds=0;recordTimer=setInterval(()=>{recordSeconds++;render()},1000);haptic();render();}catch(err){showToast('Microphone access was not available');} }
  function stopRecording(){if(recorder?.state==='recording'){recorder.stop();haptic()}}
  async function sharePrompt(p){const text=`I’m preserving our family in Anvaya. Could you answer one question for me? “What is something our family does differently from everyone else?” You can speak naturally in your own language.`; if(navigator.share){ try{await navigator.share({title:'A question from Anvaya',text});}catch(e){} } else { await navigator.clipboard?.writeText(text); showToast('Family prompt copied'); } }
  function exportArchive(){ const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='anvaya-family-archive.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); showToast('Family archive exported'); }

  document.addEventListener('click', async e=>{
    const nav=e.target.closest('[data-nav]'); if(nav){ go(nav.dataset.nav); return; }
    const el=e.target.closest('[data-action]'); if(!el)return; const a=el.dataset.action,id=el.dataset.id,val=el.dataset.value;
    if(a==='noop')return;
    if(a==='back'){history.length>1?history.back():go('home',null,true);return;}
    if(a==='start-setup'){go('setup');return;}
    if(a==='explore-demo'){state.onboarded=true;save();go('home');return;}
    if(a==='toggle-branch'){const b=state.branches.find(x=>x.id===id);b.enabled=!b.enabled;save();render();return;}
    if(a==='finish-setup'){state.household=$('#householdName')?.value.trim()||state.household;state.onboarded=true;save();petals(12);go('home');return;}
    if(a==='go-library'){go('library');return;}
    if(a==='open-occasion'){go('occasion',id);return;}
    if(a==='version'){state.currentVersion=val;render();return;}
    if(a==='toggle-task'){const o=state.occasions.find(x=>x.id===id),t=o?.tasks.find(x=>x.id===el.dataset.task);if(t){t.done=!t.done;save();render();if(t.done){showToast('Preparation step complete');petals(7)}}return;}
    if(a==='open-builder'){go('builder',id);return;}
    if(a==='builder-toggle'){const o=state.occasions.find(x=>x.id===id);let arr=state.ourHomeSelections[id]||[...o.versions.our];const item=decodeURIComponent(val);arr=arr.includes(item)?arr.filter(x=>x!==item):[...arr,item];state.ourHomeSelections[id]=arr;save();render();return;}
    if(a==='save-builder'){const o=state.occasions.find(x=>x.id===id),arr=state.ourHomeSelections[id];if(arr)o.versions.our=[...arr];save();petals(16);showToast('Our Home version updated');go('occasion',id);return;}
    if(a==='start-guided'){sessionStorage.setItem('guidedStep','0');go('guided',id);return;}
    if(a==='exit-guided'){go('occasion',id);return;}
    if(a==='guided-prev'){const n=Math.max(0,Number(sessionStorage.getItem('guidedStep')||0)-1);sessionStorage.setItem('guidedStep',String(n));render();return;}
    if(a==='guided-next'){const o=state.occasions.find(x=>x.id===id),n=Number(sessionStorage.getItem('guidedStep')||0);if(o.tasks[n])o.tasks[n].done=true;save();if(n>=o.tasks.length-1){petals(24);showToast('Occasion completed and remembered');go('occasion',id);}else{sessionStorage.setItem('guidedStep',String(n+1));render();}return;}
    if(a==='begin-record'){closeSheet();recordSeconds=0;recorder=null;go('record');return;}
    if(a==='toggle-record'){recorder&&recorder.state==='recording'?stopRecording():await startRecording();return;}
    if(a==='cancel-record'){if(recorder&&recorder.state==='recording'){recorder.stream?.getTracks?.().forEach(t=>t.stop());clearInterval(recordTimer)}go('add');return;}
    if(a==='preserve-recording'){const title=$('#captureTitle')?.value.trim()||'New family tradition',type=$('#captureType')?.value||'Tradition';state.entries.unshift({id:'e'+Date.now(),title,type,branch:'My family',source:'Lakshmi Amma',verified:false,duration:formatTime(recordSeconds)+' recording',summary:'Captured from a family voice recording and structured by Anvaya. Waiting for family verification.',glyph:title[0].toUpperCase(),art:'#E3B39F',occasion:'Varalakshmi Vratam',language:'Malayalam'});save();petals(20);go('capture-success');return;}
    if(a==='manual-add'){manualSheet();return;}
    if(a==='save-manual'){const title=$('#manualTitle')?.value.trim();if(!title){showToast('Add a title first');return;}state.entries.unshift({id:'e'+Date.now(),title,type:$('#manualType').value,branch:$('#manualBranch').value,source:$('#manualSource').value,verified:false,duration:'Added today',summary:$('#manualSummary').value.trim()||'A newly preserved family entry.',glyph:title[0].toUpperCase(),art:'#D9B59B',occasion:'Family knowledge',language:'English'});save();closeSheet();petals(14);showToast('Family knowledge preserved');render();return;}
    if(a==='ask-relative'){await sharePrompt(state.people.find(p=>p.id===id));return;}
    if(a==='memory-prompt'){memoryPromptSheet();return;}
    if(a==='open-camera'){cameraInput.click();return;}
    if(a==='add-person'){addPersonSheet();return;}
    if(a==='save-person'){const name=$('#personName').value.trim();if(!name){showToast('Add a name first');return;}state.people.push({id:'p'+Date.now(),name,initials:initials(name),relation:$('#personRelation').value.trim()||'Relative',branch:$('#personBranch').value,role:$('#personRole').value.trim()||'Family contributor',city:$('#personCity').value.trim()||'—',languages:'—',contributions:0,tint:'#CDB3A3',phone:'',note:'A newly connected family member. Capture what they know best over time.'});save();closeSheet();showToast('Added to your family circle');render();return;}
    if(a==='open-person'){go('person',id);return;}
    if(a==='call-person'){const p=state.people.find(x=>x.id===id);if(p?.phone)location.href='tel:'+p.phone;return;}
    if(a==='message-person'){const p=state.people.find(x=>x.id===id);if(p?.phone)location.href='sms:'+p.phone;return;}
    if(a==='add-trusted'){addTrustedSheet();return;}
    if(a==='save-trusted'){const name=$('#trustedName').value.trim();if(!name)return showToast('Add a name first');state.trusted.push({id:'t'+Date.now(),name,type:$('#trustedType').value.trim()||'Trusted contact',city:'',specialties:$('#trustedSpec').value.trim()||'Family support',recommendedBy:state.profile.name,phone:''});save();closeSheet();showToast('Trusted contact added');render();return;}
    if(a==='open-trusted'){go('trusted',id);return;}
    if(a==='call-trusted'){const t=state.trusted.find(x=>x.id===id);if(t?.phone)location.href='tel:'+t.phone;return;}
    if(a==='share-trusted'){const t=state.trusted.find(x=>x.id===id);if(navigator.share)navigator.share({title:t.name,text:`${t.name} — ${t.type}, ${t.city}. ${t.specialties}. ${t.phone}`}).catch(()=>{});return;}
    if(a==='add-event'){addEventSheet();return;}
    if(a==='save-event'){const title=$('#eventTitle').value.trim();if(!title)return showToast('Add an occasion name');const dt=$('#eventDate').value||'2026-09-15',d=new Date(dt+'T12:00:00');state.occasions.push({id:'o'+Date.now(),title,date:dt,dateLabel:d.toLocaleDateString('en-GB',{day:'2-digit',month:'short'}),days:30,type:$('#eventType').value,branch:'Our home',note:$('#eventNote').value.trim()||'A new family occasion.',progress:0,tasks:[{id:'t'+Date.now(),text:'Ask family what should be prepared',when:'Before the occasion',done:false}],versions:{mine:[],partner:[],our:[]}});save();closeSheet();showToast('Added to your family calendar');render();return;}
    if(a==='library-filter'){state.libraryFilter=val;save();render();return;}
    if(a==='open-entry'){go('entry',id);return;}
    if(a==='verify-entry'){const en=state.entries.find(x=>x.id===id);if(en){en.verified=true;en.duration='Verified today';save();petals(12);showToast('Family verification recorded');render()}return;}
    if(a==='edit-entry'){editEntrySheet(state.entries.find(x=>x.id===id));return;}
    if(a==='save-entry-edit'){const en=state.entries.find(x=>x.id===id);if(en){en.title=$('#editTitle').value.trim()||en.title;en.summary=$('#editSummary').value.trim()||en.summary;save();closeSheet();showToast('Family entry updated');render()}return;}
    if(a==='open-assistant'){assistantSheet();return;}
    if(a==='assistant-suggestion'){const q=decodeURIComponent(val);assistantMessages.push({role:'user',text:q},{role:'ai',text:answerFor(q)});assistantSheet();return;}
    if(a==='assistant-send'){const input=$('#assistantInput'),q=input?.value.trim();if(!q)return;assistantMessages.push({role:'user',text:q},{role:'ai',text:answerFor(q)});assistantSheet();return;}
    if(a==='play-source'){showToast('Playing original family recording');return;}
    if(a==='close-sheet'){closeSheet();return;}
    if(a==='toggle-setting'){state.settings[el.dataset.key]=!state.settings[el.dataset.key];save();render();return;}
    if(a==='export-archive'){exportArchive();return;}
    if(a==='reset-demo'){openSheet(`${topSheet('Reset the prototype?','This removes changes stored on this device and restores the original Anvaya demo family.')}<div class="sheet-actions"><button class="primary ghost" data-action="close-sheet">Keep my changes</button><button class="primary" data-action="confirm-reset">Reset demo</button></div>`);return;}
    if(a==='confirm-reset'){localStorage.removeItem(KEY);state=structuredClone(seed);closeSheet();go('welcome',null,true);return;}
    if(a==='select-custodian'){state.legacyCustodian=id;save();petals(8);showToast('Future custodian selected');render();return;}
  });

  document.addEventListener('input',e=>{ if(e.target.id==='librarySearch'){state.search=e.target.value;save();clearTimeout(window.__searchT);window.__searchT=setTimeout(()=>render(),180);} });
  cameraInput.addEventListener('change',e=>{ const file=e.target.files?.[0]; if(!file)return; const r=new FileReader(); r.onload=()=>openSheet(`${topSheet('Page captured','Anvaya would extract handwriting, preserve the original image and ask you to verify the structured result.')}<img src="${r.result}" style="width:100%;max-height:330px;object-fit:cover;border-radius:25px;margin:14px 0"><button class="primary" data-action="manual-add">${I('sparkle')} Structure this page</button>`); r.readAsDataURL(file); cameraInput.value=''; });

  if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(()=>{});
  render();
})();