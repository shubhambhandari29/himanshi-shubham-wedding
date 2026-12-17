const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const {createCanvas,Image}=require('@napi-rs/canvas');
const cssTree=require('css-tree');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');

function setup({url='http://localhost:5173/',reduced=false,canvas=true,music=false,clipboard=false,dpr=1,observeTimeline=false,weddingTime=undefined,autoplayAllowed=false,variant='groom'}={}) {
  const errors=[],downloads=[],opened=[],copied=[],animations=[],observers=[];
  const virtualConsole=new VirtualConsole();virtualConsole.on('jsdomError',error=>errors.push(error));
  const dom=new JSDOM(html.replace(/<noscript>[\s\S]*?<\/noscript>/g,''),{url,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole});
  const w=dom.window,d=w.document;
  Object.defineProperty(w,'devicePixelRatio',{value:dpr,configurable:true});
  w.matchMedia=()=>({matches:reduced,addEventListener(){}});
  w.Element.prototype.animate=function(frames,options){animations.push({element:this,frames,options});return{}};
  if(observeTimeline)w.IntersectionObserver=class{constructor(callback,options){this.callback=callback;this.options=options;this.elements=[];observers.push(this)}observe(element){this.elements.push(element)}unobserve(){}disconnect(){this.disconnected=true}};
  w.Element.prototype.scrollIntoView=function(){};
  w.Element.prototype.scrollBy=function(value){this.scrollLeft+=(value.left||0)};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
  w.HTMLAnchorElement.prototype.click=function(){this.downloadClicked=true};
  w.URL.createObjectURL=blob=>{downloads.push(blob);return'blob:test'};w.URL.revokeObjectURL=()=>{};
  w.open=(url,...args)=>{opened.push(url);return{}};
  if(clipboard)Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async message=>copied.push(message)},configurable:true});
  const backing=new WeakMap();
  function getBacking(element){if(!backing.has(element))backing.set(element,createCanvas(element.width||300,element.height||150));return backing.get(element)}
  for(const dimension of ['width','height']){
    const descriptor=Object.getOwnPropertyDescriptor(w.HTMLCanvasElement.prototype,dimension);
    Object.defineProperty(w.HTMLCanvasElement.prototype,dimension,{configurable:true,get:descriptor.get,set(value){descriptor.set.call(this,value);if(backing.has(this))backing.get(this)[dimension]=Number(value)}});
  }
  w.HTMLCanvasElement.prototype.getContext=function(){
    if(!canvas)return null;
    const native=getBacking(this).getContext('2d');
    return new Proxy(native,{get(target,key){if(key==='drawImage')return(image,...args)=>target.drawImage(backing.get(image)||image,...args);const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value},set(target,key,value){target[key]=value;return true}});
  };
  w.HTMLElement.prototype.getBoundingClientRect=function(){
    if(this.matches?.('.scratch-card, .scratch-card canvas'))return {x:0,y:0,left:0,top:0,right:150,bottom:158,width:150,height:158};
    if(this.matches?.('.water-opening'))return{left:0,top:0,width:390,height:844,right:390,bottom:844};
    if(this.matches?.('.photo-memory'))return{left:0,top:0,width:300,height:400,right:300,bottom:400};
    return{left:0,top:0,width:0,height:0,right:0,bottom:0};
  };
  w.Element.prototype.setPointerCapture=function(){};w.Element.prototype.releasePointerCapture=function(){};
  w.WEDDING_VARIANT=variant;
  w.eval(fs.readFileSync(path.join(root,'content.js'),'utf8'));
  if(weddingTime!==undefined)w.WEDDING.events.find(event=>event.id==='wedding').time=weddingTime;
  if(music===false)w.WEDDING.music={src:null,title:null,licence:null};
  if(music===true)w.WEDDING.music={src:'licensed-test-track.mp3',title:'Test track',licence:'Test fixture only'};
  let audioPaused=true,audioPlays=0;
  const audio=d.querySelector('audio');
  Object.defineProperty(audio,'paused',{get:()=>audioPaused});
  let playAttempts=0;
  audio.play=async()=>{if(playAttempts++===0&&!autoplayAllowed)throw new w.DOMException('Autoplay blocked','NotAllowedError');audioPaused=false;audioPlays++;audio.dispatchEvent(new w.Event('play'))};
  audio.pause=()=>{audioPaused=true;audio.dispatchEvent(new w.Event('pause'))};
  w.eval(fs.readFileSync(path.join(root,'script.js'),'utf8'));
  return{dom,w,d,errors,downloads,opened,copied,backing,getBacking,animations,observers,audioPlays:()=>audioPlays,close:()=>w.close()};
}
function pointer(env,element,type,x,y,id=1){const event=new env.w.Event(type,{bubbles:true,cancelable:true});Object.assign(event,{clientX:x,clientY:y,pointerId:id,pointerType:'touch',isPrimary:true,button:0});element.dispatchEvent(event)}
function submit(env,action){env.d.querySelector('#rsvp-form').dispatchEvent(new env.w.SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:env.d.querySelector(action)}))}
function selectEvent(env,id,count=1){const checkbox=env.d.getElementById('attend-'+id);checkbox.checked=true;checkbox.dispatchEvent(new env.w.Event('change',{bubbles:true}));const number=env.d.getElementById('count-'+id);number.value=String(count);number.dispatchEvent(new env.w.Event('input',{bubbles:true}))}
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));

 test('opening moves through idle, sailing, skip, and never replays on side changes',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  assert.equal(w.WeddingApp.getState().intro,'idle');
  d.querySelector('#water-tap').click();assert.equal(w.WeddingApp.getState().intro,'sailing');assert(d.querySelector('.water-ripple'));
  d.querySelector('#skip-intro').click();assert.equal(w.WeddingApp.getState().intro,'revealed');assert(d.querySelector('#water-tap').hidden);assert(d.querySelector('#skip-intro').hidden);assert.equal(d.querySelector('.intro-welcome').getAttribute('aria-hidden'),'false');
  w.WeddingApp.setSide('bride');assert.equal(w.WeddingApp.getState().intro,'revealed');
  w.WeddingApp.startIntro();assert.equal(w.WeddingApp.getState().intro,'revealed');assert.equal(env.opened.length,0);assert.equal(env.errors.length,0);
 });
 test('reduced motion immediately gives the complete usable invitation',t=>{const env=setup({reduced:true});t.after(env.close);assert.equal(env.w.WeddingApp.getState().intro,'revealed');assert(env.d.querySelector('.water-opening').classList.contains('instant'));assert(!env.d.querySelector('#rsvp'));assert.equal(env.errors.length,0)});
 test('scratch removes real cover pixels and completes at the configured threshold',t=>{
  const env=setup();t.after(env.close);const canvas=env.d.querySelector('.scratch-card canvas'),native=env.getBacking(canvas),ctx=native.getContext('2d');
  assert.equal(ctx.getImageData(75,79,1,1).data[3],255);
  pointer(env,canvas,'pointerdown',10,10);pointer(env,canvas,'pointermove',24,10);pointer(env,canvas,'pointerup',24,10);
  assert.equal(ctx.getImageData(15,10,1,1).data[3],0);assert.equal(env.w.WeddingApp.getState().scratched[0],false);
  pointer(env,canvas,'pointerdown',0,0);
  for(let y=0;y<=158;y+=14)for(let x=0;x<=150;x+=15)pointer(env,canvas,'pointermove',x,y);
  pointer(env,canvas,'pointerup',150,158);
  assert.equal(env.w.WeddingApp.getState().scratched[0],true);assert(env.d.querySelector('#date-details').hidden);
  env.d.querySelector('#reveal-date').click();assert.deepEqual([...env.w.WeddingApp.getState().scratched],[true,true,true]);assert(!env.d.querySelector('#date-details').hidden);assert.match(env.d.querySelector('#scratch-status').textContent,/3 में से 3/);
 });
 test('partial scratching and completed cards survive resize',async t=>{
  const env=setup();t.after(env.close);const canvas=env.d.querySelector('.scratch-card canvas');
  pointer(env,canvas,'pointerdown',30,30);pointer(env,canvas,'pointerup',30,30);
  assert.equal(env.getBacking(canvas).getContext('2d').getImageData(30,30,1,1).data[3],0);
  env.w.dispatchEvent(new env.w.Event('resize'));await new Promise(resolve=>setTimeout(resolve,180));
  assert.equal(env.getBacking(canvas).getContext('2d').getImageData(30,30,1,1).data[3],0);
  env.w.WeddingApp.revealAllDates();env.w.dispatchEvent(new env.w.Event('resize'));await new Promise(resolve=>setTimeout(resolve,180));
  assert.deepEqual([...env.w.WeddingApp.getState().scratched],[true,true,true]);assert(!env.d.querySelector('#date-details').hidden);
 });
 test('no canvas support uses the visible accessible date fallback',t=>{const env=setup({canvas:false});t.after(env.close);assert(!env.d.querySelector('#date-details').hidden);assert.deepEqual([...env.w.WeddingApp.getState().scratched],[true,true,true]);assert.equal(env.errors.length,0)});
 test('old family URLs and API requests cannot switch away from Shubham, while other URL state is preserved',t=>{
  for(const side of ['groom','bride','invalid']){
    const env=setup({url:'http://localhost:5173/?utm_source=family&side='+side+'#celebrations'});t.after(env.close);const{d,w}=env;
    assert.equal(w.WeddingApp.getState().side,'groom');assert.equal(d.querySelectorAll('.timeline-event').length,10);assert(!d.querySelector('[data-side],.side-selector'));
    assert.equal(new URL(w.location.href).searchParams.get('utm_source'),'family');assert(!new URL(w.location.href).searchParams.has('side'));assert.equal(w.location.hash,'#celebrations');
    w.WeddingApp.setSide('bride');assert.equal(w.WeddingApp.getState().side,'groom');assert.equal(d.querySelectorAll('#event-wedding').length,1);assert(!d.querySelector('[id^="event-bride-"]'));
    env.dom.reconfigure({url:'http://localhost:5173/?side=bride'});w.dispatchEvent(new w.PopStateEvent('popstate'));assert.equal(w.WeddingApp.getState().side,'groom');assert.equal(env.errors.length,0);
  }
 });
 test('all three variants retain Himanshi’s printed address and confirmed grandparents in the formal invitation',t=>{
  for(const variant of ['groom','common','bride']){
    const env=setup({variant});t.after(env.close);const{d,w}=env;
    assert.equal(d.querySelector('#formal-bride-residence').textContent,'मकान नंबर 23, लेन नंबर 11, इंद्रप्रस्थ कॉलोनी, अपर नत्थनपुर, जोगीवाला, देहरादून, उत्तराखंड');
    assert.equal(d.querySelector('#formal-bride-grandparents').textContent,'सुपौत्री — स्व. श्रीमती कादम्बरी देवी एवं स्व. श्री कुंवर सिंह राणा');
    assert(!d.querySelector('#formal-bride-roots'));assert(!d.querySelector('.family-signoff'));
    if(variant!=='groom'){
      assert.equal(w.WEDDING.homeVenue.address,'मकान नंबर 23, लेन नंबर 11, इंद्रप्रस्थ कॉलोनी');assert.match(w.WEDDING.homeVenue.city,/अपर नत्थनपुर/);assert.match(w.WEDDING.homeVenue.mapsQuery,/House No 23/);
    }
    assert.equal(env.errors.length,0);
  }
 });
 test('individual cards lock to their own family while the common card starts bride-first and supports both programmes',t=>{
  for(const variant of ['groom','bride','common']){
    const env=setup({variant,url:'http://localhost:5173/?utm_source=card'});t.after(env.close);const{d,w}=env;
    const first=variant==='groom'?'groom':'bride',label=variant==='groom'?'शुभम संग हिमांशी':'हिमांशी संग शुभम';
    assert.equal(d.querySelector('.formal-person').dataset.person,first);assert(d.title.startsWith(label));assert.equal(d.querySelector('#formal-heading').textContent,label);assert.equal(d.querySelector('.timeline-couple').textContent,label);assert.equal(w.WeddingApp.getState().side,first);
    assert.equal(d.querySelectorAll('.timeline-event').length,first==='groom'?10:11);
    if(variant==='common'){
      assert.equal(d.querySelectorAll('.side-selector button').length,2);d.querySelector('[data-side=groom]').click();assert.equal(d.querySelectorAll('.timeline-event').length,10);assert.equal(d.querySelectorAll('#event-wedding').length,1);d.querySelector('[data-side=bride]').click();assert.equal(d.querySelectorAll('.timeline-event').length,11);assert.equal(new URL(w.location.href).searchParams.get('utm_source'),'card');
      w.WeddingApp.finishIntro({instant:true});d.querySelector('[data-side=groom]').click();assert.equal(w.WeddingApp.getState().intro,'revealed');
    }else{
      assert(!d.querySelector('.side-selector,.family-badge'));w.WeddingApp.setSide(first==='groom'?'bride':'groom');assert.equal(w.WeddingApp.getState().side,first);assert(w.WEDDING.events.every(e=>e.side===first||e.side==='shared'));
    }
    assert.equal(env.errors.length,0);
  }
 });
 test('Himanshi’s printed programme has exact times, a shared wedding and morning Vidai from Himanshi’s home',t=>{
  const env=setup({variant:'bride'});t.after(env.close);const{d,w}=env;
  const expected=[['bride-satsang','2027-02-08','11:00','20270208T053000Z'],['bride-keertan','2027-02-08','14:00','20270208T083000Z'],['bride-guest-welcome','2027-02-09',null,null],['bride-mehendi','2027-02-09','19:00','20270209T133000Z'],['bride-feast','2027-02-09','20:00','20270209T143000Z'],['bride-haldi','2027-02-10','09:00','20270210T033000Z'],['bride-snan','2027-02-10','10:00','20270210T043000Z'],['bride-baraat-welcome','2027-02-10','19:00','20270210T133000Z'],['bride-wedding-feast','2027-02-10','20:00','20270210T143000Z'],['wedding','2027-02-10','20:00','20270210T143000Z'],['bride-vidaai','2027-02-11','07:00','20270211T013000Z']];
  assert.deepEqual([...w.WeddingApp.scheduleEvents('bride')].map(e=>e.id),expected.map(e=>e[0]));
  for(const[id,date,time,utc]of expected){const event=w.WEDDING.events.find(e=>e.id===id),row=d.querySelector('#event-'+id);assert.equal(event.date,date);assert.equal(event.time,time);assert(row.querySelector('img'));if(utc){assert(w.WeddingApp.calendarText(event).includes('DTSTART:'+utc),id);assert(row.querySelector('[data-calendar]'));}else assert(!row.querySelector('[data-calendar]'));}
  assert.equal(d.querySelector('#event-bride-keertan h3').textContent,'महिला संगीत (कीर्तन)');assert.equal(d.querySelector('#event-bride-vidaai h3').textContent,'डोली विदाई');assert.match(d.querySelector('#event-bride-vidaai .timeline-time').textContent,/प्रातः 7:00 बजे/);
  const vidai=w.WEDDING.events.find(e=>e.id==='bride-vidaai');assert.equal(vidai.venue,w.WEDDING.homeVenue);assert.match(w.WeddingApp.calendarText(vidai),/हिमांशी का निवास/);assert.equal(d.querySelector('#event-bride-vidaai a').href,w.WEDDING.homeVenue.mapsUrl);assert(!d.querySelector('#celebrations').textContent.includes('तारों की छाँव में'));assert.equal(env.errors.length,0);
 });
 test('printed bride venues are deduplicated and their map links and contact numbers stay family-specific',t=>{
  for(const variant of ['bride','common']){
    const env=setup({variant});t.after(env.close);const{d,w}=env;
    const sathi=[...d.querySelectorAll('.additional-venue')].filter(card=>card.querySelector('h4').textContent==='साथी वेडिंग पॉइंट');assert.equal(sathi.length,1);assert.match(sathi[0].textContent,/रिंग रोड, जोगीवाला/);assert.equal(sathi[0].querySelector('a').href,'https://share.google/F47hnI9tc7TaGotYH');
    assert.equal(d.querySelectorAll('.additional-venue').length,variant==='bride'?2:3);
    assert.deepEqual([...w.WEDDING.families.bride.contacts],['+917895663687','+919760786882']);
    for(const number of ['+917895663687','+919760786882']){assert.equal(d.querySelectorAll(`a[href="tel:${number}"]`).length,1);assert.equal(d.querySelectorAll(`a[href="https://wa.me/${number.slice(1)}"]`).length,1);}
    assert.equal(d.querySelectorAll('.contact-card').length,variant==='bride'?1:2);assert.equal(d.querySelector('.contact-card').dataset.family,'bride');assert.equal(d.querySelector('.additional-venue').dataset.owner,'bride');assert(!d.querySelector('a[href="tel:+917351415376"]'));
    if(variant==='bride'){assert(!d.querySelector('.additional-venue[data-owner=groom]'));assert(!d.querySelector('.contact-card[data-family=groom]'));}
    assert.equal(env.errors.length,0);
  }
 });
 test('production variant selection loads before content and static name order matches its deployed variant',t=>{
  const env=setup();t.after(env.close);env.w.eval(fs.readFileSync(path.join(root,'variant.js'),'utf8'));const variant=env.w.WEDDING_VARIANT;
  const doc=new JSDOM(html);t.after(()=>doc.window.close());const d=doc.window.document;
  assert.equal(d.querySelector('.formal-person').dataset.person,variant==='groom'?'groom':'bride');assert(d.title.startsWith(variant==='groom'?'शुभम संग हिमांशी':'हिमांशी संग शुभम'));
  const scripts=[...d.querySelectorAll('script[src]')].map(e=>e.getAttribute('src'));assert(scripts.findIndex(s=>s.startsWith('variant.js'))<scripts.findIndex(s=>s.startsWith('content.js')));
 });

 test('the invitation is hosted by Bhandari family without a family-choice prompt',t=>{
  const env=setup();t.after(env.close);const{d}=env;
  assert.match(d.querySelector('.closing-section').textContent,/भंडारी एवं बिष्ट परिवार की ओर से सप्रेम/);assert(!d.body.textContent.includes('परिवार चुनकर'));assert(!d.body.textContent.includes('शुभम के समारोह'));assert(!d.body.textContent.includes('हिमांशी के समारोह'));assert.equal(env.errors.length,0);
 });

 test('calendar is date-only when wedding time is unconfirmed and exports the actual venue',t=>{const env=setup({weddingTime:null});t.after(env.close);const event=env.w.WEDDING.events.find(e=>e.id==='wedding'),ics=env.w.WeddingApp.calendarText(event);assert.match(ics,/DTSTART;VALUE=DATE:20270210\r\nDTEND;VALUE=DATE:20270211/);assert.match(ics,/LOCATION:शिवप्रिया फार्म्स\\, गुलरघाटी रोड/);assert.match(ics,/आयोजन का सही समय अभी तय नहीं है/);env.d.querySelector('[data-calendar="wedding"]').click();assert.equal(env.downloads.length,1);assert.match(env.d.querySelector('[data-map="wedding"]').href,/Shivpriya%20Farms/)});
 test('countdown uses IST wedding date, has a date-only label and a post-date message',t=>{const env=setup({weddingTime:null});t.after(env.close);env.w.WeddingApp.updateCountdown(new Date('2027-02-09T18:29:00Z'));assert.equal(env.d.querySelector('#minutes').textContent,'01');assert.match(env.d.querySelector('#countdown-note').textContent,/विवाह तिथि के आरंभ तक/);env.w.WeddingApp.updateCountdown(new Date('2027-02-10T00:00:00Z'));assert.equal(env.d.querySelector('#days').textContent,'00');assert.match(env.d.querySelector('#countdown-note').textContent,/शुभारंभ हो चुका है/)});
 test('gallery touch-friendly scrolling, lightbox navigation, close and restored focus',t=>{const env=setup();t.after(env.close);const{d,w}=env;assert.equal(d.querySelectorAll('.photo-memory').length,w.WEDDING.photos.length);d.querySelector('#gallery-next').click();assert(d.querySelector('#photo-track').scrollLeft>0);const opener=d.querySelector('[data-photo="0"]');opener.focus();opener.click();assert(d.querySelector('#photo-dialog').open);const initial=d.querySelector('#lightbox-image').src;d.querySelector('#photo-next').click();assert.notEqual(d.querySelector('#lightbox-image').src,initial);d.querySelector('#photo-dialog').dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));assert.equal(d.querySelector('#lightbox-image').src,initial);d.querySelector('#photo-prev').click();assert.equal(d.querySelector('#photo-counter').textContent,`${w.WEDDING.photos.length} / ${w.WEDDING.photos.length}`);d.querySelector('#photo-close').click();assert(!d.querySelector('#photo-dialog').open);assert.equal(d.activeElement,opener);assert(!d.documentElement.classList.contains('album-open'))});
 test('music is hidden when unconfigured, handles blocked autoplay, and responds to explicit controls',async t=>{const silent=setup();t.after(silent.close);assert(silent.d.querySelector('#music-toggle').hidden);assert.equal(silent.audioPlays(),0);const env=setup({music:true});t.after(env.close);await tick();assert(!env.d.querySelector('#music-toggle').hidden);assert.equal(env.audioPlays(),0);env.d.querySelector('#music-toggle').click();await tick();assert.equal(env.audioPlays(),1);assert.equal(env.d.querySelector('#music-toggle').getAttribute('aria-pressed'),'true');env.d.querySelector('#music-toggle').click();await tick();assert.equal(env.d.querySelector('#music-toggle').getAttribute('aria-pressed'),'false')});
 test('mobile menu, assets, anchor targets, unique IDs, no network submissions and CSS syntax',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  d.querySelector('.menu-toggle').click();assert(!d.querySelector('#mobile-nav').hidden);d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert(d.querySelector('#mobile-nav').hidden);
  for(const image of d.querySelectorAll('img[src]'))assert(fs.existsSync(path.join(root,decodeURIComponent(image.getAttribute('src')))),image.src);
  for(const anchor of d.querySelectorAll('a[href^="#"]'))assert(d.querySelector(anchor.getAttribute('href')),anchor.href);
  const ids=[...d.querySelectorAll('[id]')].map(element=>element.id);assert.equal(new Set(ids).size,ids.length);
  assert(!d.querySelector('#rsvp-form'));assert(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage/.test(fs.readFileSync(path.join(root,'script.js'),'utf8')));
  const source=['style.css','celebrations.css','typography.css'].map(file=>fs.readFileSync(path.join(root,file),'utf8')).join('\n'),errors=[];cssTree.parse(source,{onParseError:error=>errors.push(error.message)});assert.deepEqual(errors,[]);assert.match(source,/\.scratch-card canvas\{[^}]*touch-action:none/);assert(!/body[^}]*touch-action:none/.test(source));assert.match(source,/@media\(prefers-reduced-motion:reduce\)/);assert.match(source,/@media\(max-width:360px\)/);assert.equal(env.errors.length,0);
 });

 test('high-density canvases keep pointer coordinates aligned with the CSS card',t=>{
  const env=setup({dpr:3});t.after(env.close);const canvas=env.d.querySelector('.scratch-card canvas');
  assert.equal(canvas.width,300);assert.equal(canvas.height,316);
  pointer(env,canvas,'pointerdown',40,50);pointer(env,canvas,'pointerup',40,50);
  assert.equal(env.getBacking(canvas).getContext('2d').getImageData(80,100,1,1).data[3],0);
  assert.equal(env.w.WeddingApp.getState().scratched[0],false);
 });
 test('lightbox horizontal swipe navigates while vertical movement does not',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;d.querySelector('[data-photo="0"]').click();const image=d.querySelector('#lightbox-image'),first=image.src;
  function touch(type,x,y){const event=new w.Event(type);event.changedTouches=[{clientX:x,clientY:y}];image.dispatchEvent(event)}
  touch('touchstart',200,100);touch('touchend',100,110);assert.notEqual(image.src,first);
  touch('touchstart',100,100);touch('touchend',200,110);assert.equal(image.src,first);
  touch('touchstart',200,100);touch('touchend',195,220);assert.equal(image.src,first);
 });
 test('a browser rejecting audio play leaves the control usable and explains the failure',async t=>{
  const env=setup({music:true});t.after(env.close);env.d.querySelector('audio').play=async()=>{throw new Error('Playback blocked')};env.d.querySelector('#music-toggle').click();await tick();assert.match(env.d.querySelector('#music-status').textContent,/संगीत नहीं चल सका/);assert.equal(env.d.querySelector('#music-toggle').getAttribute('aria-pressed'),'false');assert(!env.d.querySelector('#music-toggle').disabled);
 });

 test('day-grouped celebrations retain complete illustrated events and one shared wedding',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  for(const side of ['groom','bride']){
    w.WeddingApp.setSide(side);const rows=[...d.querySelectorAll('.timeline-event')];
    assert.equal(rows.length,10);assert(d.querySelectorAll('.celebration-day').length>=3);
    assert.equal(d.querySelectorAll('.timeline-track').length,0);assert.equal(d.querySelectorAll('.day-heading .day-ornament svg').length,d.querySelectorAll('.celebration-day').length);assert.equal(d.querySelectorAll('.timeline-scene img').length,rows.length);assert.equal(d.querySelectorAll('#event-wedding').length,1);
    assert(rows.every(row=>row.querySelector('.timeline-date')&&row.querySelector('.timeline-time')&&row.querySelector('.timeline-venue')));
    for(const row of rows){const event=w.WEDDING.events.find(e=>'event-'+e.id===row.id);assert.equal(Boolean(row.querySelector('[data-calendar]')),Boolean(event.date&&event.time));}
  }
 });
 test('confirmed dates and times determine timeline order, large clock text, and calendar eligibility',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  w.WEDDING.events=w.WEDDING.events.filter(e=>['groom-cocktail','groom-haldi','wedding'].includes(e.id));const events=w.WEDDING.events;Object.assign(events.find(e=>e.id==='groom-cocktail'),{date:'2027-02-10',time:'09:00'});Object.assign(events.find(e=>e.id==='groom-haldi'),{date:'2027-02-09',time:'10:00'});Object.assign(events.find(e=>e.id==='wedding'),{time:'20:30'});
  w.WeddingApp.setSide('groom');assert.deepEqual([...d.querySelectorAll('.timeline-event')].map(row=>row.id),['event-groom-haldi','event-groom-cocktail','event-wedding']);
  assert.match(d.querySelector('#event-groom-cocktail .timeline-time').textContent,/प्रातः 9:00 बजे/);assert(!d.querySelector('#event-groom-cocktail .timeline-time').classList.contains('is-pending'));assert.equal(d.querySelectorAll('#celebration-timeline [data-calendar]').length,3);
  // Same-date functions must also be in actual clock order, not source-array order.
  events.find(e=>e.id==='groom-haldi').date='2027-02-10';w.WeddingApp.setSide('groom');assert.deepEqual([...d.querySelectorAll('.timeline-event')].map(row=>row.id),['event-groom-cocktail','event-groom-haldi','event-wedding']);
 });
 test('day connectors follow reading position and reduced motion exposes all information without animation',t=>{
  const env=setup();t.after(env.close);const days=[...env.d.querySelectorAll('.day-events')];days[0].getBoundingClientRect=()=>({top:300,height:1000});env.w.WeddingApp.updateTimelineProgress();const p=Number(days[0].style.getPropertyValue('--day-progress'));assert(p>0&&p<1);days[0].getBoundingClientRect=()=>({top:1000,height:1000});env.w.WeddingApp.updateTimelineProgress();assert.equal(days[0].style.getPropertyValue('--day-progress'),'0');
  const reduced=setup({reduced:true,observeTimeline:true});t.after(reduced.close);assert([...reduced.d.querySelectorAll('.day-events')].every(day=>day.style.getPropertyValue('--day-progress')==='1'));assert([...reduced.d.querySelectorAll('.timeline-event')].every(row=>!row.hidden));assert(!reduced.observers.some(o=>o.elements.some(e=>e.classList.contains('timeline-event'))));
 });
 test('viewport entrances animate the scene first and details shortly afterwards',t=>{
  const env=setup({observeTimeline:true});t.after(env.close);const observer=env.observers.find(o=>o.elements.some(e=>e.classList.contains('timeline-event')));assert(observer);const row=observer.elements[0];observer.callback([{isIntersecting:true,target:row}]);const scene=env.animations.find(a=>a.element===row.querySelector('.timeline-scene')),details=env.animations.find(a=>a.element===row.querySelector('.timeline-details'));assert(scene);assert(details);assert.equal(scene.options.duration,950);assert.equal(details.options.delay,150);assert.equal(details.options.duration,850);
  env.w.WeddingApp.setSide('bride');assert(observer.disconnected);
 });
 test('missing artwork is explicitly labelled rather than substituted with a generic symbol',t=>{const env=setup();t.after(env.close);delete env.w.WEDDING.eventArtwork.mehendi;env.w.WeddingApp.setSide('groom');assert.match(env.d.querySelector('#event-groom-cocktail .timeline-scene').textContent,/चित्र शीघ्र जोड़ा जाएगा/);assert(!env.d.querySelector('#event-groom-cocktail .event-illustration'))});

 test('Hindi invitation text stays Hindi except for the requested English monograms',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  assert.equal(d.documentElement.lang,'hi');assert.match(d.title,/शुभम संग हिमांशी/);
  function checkCopy(){
    const walker=d.createTreeWalker(d.body,w.NodeFilter.SHOW_TEXT);let node;
    while((node=walker.nextNode())){
      if(node.parentElement?.closest('script,style,noscript'))continue;
      if(/[A-Za-z]/.test(node.textContent)){
        assert(node.parentElement.closest('.opening-mark,.brand,.crest,.lightbox-toolbar > span,footer > span'),`Untranslated visible text: ${node.textContent.trim()}`);
        assert(/^[HS&\s·0-9]*$/.test(node.textContent),`Unexpected English copy in monogram: ${node.textContent.trim()}`);
      }
    }
    for(const element of d.querySelectorAll('[aria-label],[alt],[placeholder]')){
      for(const attribute of ['aria-label','alt','placeholder'])if(element.hasAttribute(attribute))assert(!/[A-Za-z]/.test(element.getAttribute(attribute)),`Untranslated ${attribute}: ${element.getAttribute(attribute)}`);
    }
  }
  checkCopy();w.WeddingApp.setSide('bride');checkCopy();w.WeddingApp.finishIntro({instant:true});w.WeddingApp.revealAllDates();d.querySelector('[data-photo="0"]').click();checkCopy();d.querySelector('#photo-close').click();
  assert(d.querySelector('link[href*="typography.css"]'));
 });
 test('dates, countdown and photo counters use English numerals',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;assert.equal(d.querySelector('#date-day').textContent,'10');assert.equal(d.querySelector('#date-year').textContent,'2027');assert.match(d.querySelector('#date-month').textContent,/फ़रवरी/);
  for(const id of ['days','hours','minutes','seconds'])assert(/^[0-9]+$/.test(d.getElementById(id).textContent));

  d.querySelector('[data-photo="0"]').click();assert.equal(d.querySelector('#photo-counter').textContent,'01 / 12');
  assert(!/[०-९]/.test(d.querySelector('#event-wedding .timeline-date').textContent));assert.match(d.querySelector('#event-wedding .timeline-date').textContent,/10.*2027/);
 });
 test('Shubham-first shared wedding preserves arrival, venue and machine-readable calendar facts',t=>{
  const env=setup();t.after(env.close);const{w}=env,event=w.WEDDING.events.find(e=>e.id==='wedding');
  assert.equal(event.date,'2027-02-10');assert.equal(event.time,'20:00');assert.equal(event.title,'शुभम संग हिमांशी — शुभ विवाह');assert.equal(event.venue.name,'शिवप्रिया फार्म्स');
  assert.equal(w.WEDDING.invitationSide,'groom');assert.deepEqual([...w.WEDDING.nameOrder],['groom','bride']);
  const ics=w.WeddingApp.calendarText(event);assert.match(ics,/SUMMARY:शुभम संग हिमांशी — शुभ विवाह/);assert.match(ics,/DTSTART:20270210T143000Z/);assert.match(ics,/LOCATION:शिवप्रिया फार्म्स/);
 });

 test('individual data contains no bride-side events, home venue or contact numbers',t=>{
  const env=setup();t.after(env.close);const config=env.w.WEDDING;
  assert(config.events.every(e=>['groom','shared'].includes(e.side)));assert.equal(config.homeVenue,undefined);assert.equal(config.families.bride.contacts,undefined);
  assert.equal(config.families.bride.name,'हिमांशी');assert.equal(config.families.bride.members.length,2);assert.equal(env.errors.length,0);
 });

 test('all displayed fixed-time functions expose matching calendar downloads',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  for(const event of w.WEDDING.events){const row=d.querySelector('#event-'+event.id);assert(row);assert.equal(Boolean(row.querySelector('[data-calendar]')),Boolean(event.date&&event.time));}
  assert.equal(d.querySelectorAll('#celebration-timeline [data-calendar]').length,8);assert.equal(env.errors.length,0);
 });

 test('only Bhandari Niwas and the shared wedding venue are presented with correct maps',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  assert.equal(d.querySelectorAll('.additional-venue').length,1);assert.match(d.querySelector('#additional-venues').textContent,/भंडारी निवास/);assert.match(d.querySelector('#additional-venues').textContent,/सिद्धपुरम, गली नंबर 3, हर्रावाला/);
  assert.equal(d.querySelector('.additional-venue a').href,w.WEDDING.groomHomeVenue.mapsUrl);assert.equal(new URL(d.querySelector('#event-wedding a').href).searchParams.get('query'),w.WEDDING.events.find(e=>e.id==='wedding').venue.mapsQuery);
  assert(!/हिमांशी का निवास|साथी वेडिंग|इंद्रप्रस्थ|जोगीवाला/.test(d.querySelector('#additional-venues').textContent));assert.match(d.querySelector('#formal-bride-residence').textContent,/मकान नंबर 23/);assert.equal(env.errors.length,0);
 });

 test('the individual programme ends with the confirmed groom-home griha pravesh and no bride farewell',t=>{
  const env=setup();t.after(env.close);const{d,w}=env,events=w.WeddingApp.scheduleEvents('groom');
  assert.equal(events.at(-1).id,'groom-welcome');assert.equal(events.at(-1).date,'2027-02-11');assert.equal(events.at(-1).time,'08:00');assert.equal(events.at(-1).venue,w.WEDDING.groomHomeVenue);
  assert.equal(d.querySelectorAll('[id^="event-bride-"]').length,0);assert(!d.querySelector('#celebration-timeline').textContent.includes('तारों की छाँव में'));assert.equal(env.errors.length,0);
 });

 test('the supplied Sajna MP3 is connected, loops and retains manual controls',async t=>{
  const env=setup({music:'actual'});t.after(env.close);await tick();const{d,w}=env,config=w.WEDDING.music;
  assert.equal(config.title,'सजना');assert.equal(config.source,'user-provided');assert.equal(config.licence,null,'Do not invent a licence statement');
  assert(fs.existsSync(path.join(root,decodeURIComponent(config.src))));assert(fs.statSync(path.join(root,decodeURIComponent(config.src))).size>1000000);
  const audio=d.querySelector('audio');assert.equal(audio.volume,.4);assert.equal(audio.preload,'none');assert(audio.loop);assert(!d.querySelector('#music-toggle').hidden);assert.equal(env.audioPlays(),0);
  assert.equal(decodeURIComponent(new URL(audio.src).pathname),'/assets/Sajna -Darshan Raval (Audio Song) #DD.mp3');
  d.querySelector('#music-toggle').click();await tick();assert.equal(env.audioPlays(),1);assert.equal(d.querySelector('#music-toggle').getAttribute('aria-pressed'),'true');d.querySelector('#music-toggle').click();await tick();assert.equal(d.querySelector('#music-toggle').getAttribute('aria-pressed'),'false');
 });
 test('the countdown and scratch-date details use the confirmed 8 PM guest-arrival time',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  assert.equal(d.querySelector('.date-time').textContent,'आगमन: रात्रि 8:00 बजे · विवाह संस्कार: शुभलग्नानुसार');
  w.WeddingApp.updateCountdown(new Date('2027-02-10T00:00:00Z'));assert.equal(d.querySelector('#hours').textContent,'14');assert.equal(d.querySelector('#minutes').textContent,'30');
  w.WeddingApp.updateCountdown(new Date('2027-02-10T14:29:00Z'));assert.equal(d.querySelector('#minutes').textContent,'01');assert.match(d.querySelector('#countdown-note').textContent,/रात्रि 8:00 बजे/);
  w.WeddingApp.updateCountdown(new Date('2027-02-10T14:30:00Z'));assert.match(d.querySelector('#countdown-note').textContent,/शुभारंभ हो चुका है/);
 });

 test('opening and formal invitation use the exact requested copy and Sang',t=>{
  const env=setup();t.after(env.close);const{d}=env;
  assert.equal(d.querySelector('.intro-initial > p:first-child').textContent,'शुभ विवाह');assert.equal(d.querySelector('.intro-welcome > p:first-child').textContent,'शुभ विवाह');
  assert.equal(d.querySelector('.initial-names > span').textContent,'संग');assert.equal(d.querySelector('.intro-welcome h1 em').textContent,'संग');assert.equal(d.querySelector('.formal-join').textContent,'संग');
  assert(!d.querySelector('.scratch-instruction'));assert(!d.querySelector('#the-date').textContent.includes('एक प्यारा-सा राज़'));
  assert.equal(d.querySelector('.formal-blessing').textContent,'परमपिता परमात्मा, कुलदेवी एवं पितरों की असीम अनुकम्पा से');assert.equal(d.querySelector('.formal-message').textContent,'के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं');
  assert(!d.querySelector('.formal-invite').textContent.includes('दो दिल, दो परिवार'));
 });
 test('the supplied logo appears consistently without replacing the Hindi names',t=>{
  const env=setup();t.after(env.close);const{d}=env;
  for(const logo of d.querySelectorAll('.opening-mark,.brand,.crest'))assert.equal(logo.querySelector('img').getAttribute('src'),logo.matches('.crest')?'assets/logo-emblem.webp':'assets/logo-monogram.webp');
  assert.match(d.querySelector('.intro-welcome h1').textContent,/हिमांशी/);assert.match(d.querySelector('.intro-welcome h1').textContent,/शुभम/);
  assert.match(fs.readFileSync(path.join(root,'typography.css'),'utf8'),/Cormorant Garamond/);
 });
 test('verified parents remain directly below the correct bride and groom',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  const bride=d.querySelector('.formal-person[data-person=bride]'),groom=d.querySelector('.formal-person[data-person=groom]');assert.equal(d.querySelector('.formal-person'),groom);
  assert.equal(bride.querySelector('.formal-name').textContent,'हिमांशी');assert.equal(bride.querySelector('.formal-relation').textContent,'सुपुत्री');assert.match(bride.querySelector('.formal-parents').textContent,/श्रीमती वीना राणा/);assert.match(bride.querySelector('.formal-parents').textContent,/श्री राजेंद्र सिंह राणा/);
  assert.equal(groom.querySelector('.formal-name').textContent,'शुभम');assert.equal(groom.querySelector('.formal-relation').textContent,'सुपुत्र');assert.match(groom.querySelector('.formal-parents').textContent,/श्रीमती मंजुश्री भंडारी/);assert.match(groom.querySelector('.formal-parents').textContent,/श्री रविंद्र सिंह भंडारी/);
  for(const family of Object.values(w.WEDDING.families))for(const parent of family.members)assert(d.querySelector('.formal-invite').textContent.includes(parent.name));
 });
 test('Shubham is first in every invitation name heading, accessible welcome and calendar export',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  for(const selector of ['.initial-names','.intro-welcome h1','#formal-heading','#event-wedding .timeline-couple','.closing-section h2']){
    const text=d.querySelector(selector).textContent;assert(text.indexOf('शुभम')>=0);assert(text.indexOf('शुभम')<text.indexOf('हिमांशी'),selector);
  }
  assert(d.title.startsWith('शुभम संग हिमांशी'));assert(d.querySelector('meta[name=description]').content.startsWith('शुभम संग हिमांशी'));
  assert(d.querySelector('#water-tap').getAttribute('aria-label').startsWith('शुभम संग हिमांशी'));
  w.WeddingApp.finishIntro({instant:true});assert(d.querySelector('.intro-status').textContent.startsWith('शुभम संग हिमांशी'));
  assert.match(w.WeddingApp.calendarText(w.WEDDING.events.find(e=>e.id==='wedding')),/SUMMARY:शुभम संग हिमांशी — शुभ विवाह/);assert.equal(env.errors.length,0);
 });
 test('printed card blessing, grandparents and Chamoli roots are included without changing event locations',t=>{
  const env=setup();t.after(env.close);const{d,w}=env,groom=d.querySelector('[data-person=groom]');
  assert.equal(d.querySelector('.formal-blessing').textContent,w.WEDDING.invitationText.blessing);
  assert.equal(groom.querySelector('.formal-grandparents').textContent,'सुपौत्र — स्व. श्रीमती राधिका रानी एवं स्व. श्री बचन सिंह भंडारी');
  assert.equal(groom.querySelector('.formal-roots').textContent,'भंडारी निवास, बद्रीनाथ रोड, चमोली, उत्तराखंड');
  assert(!d.querySelector('[data-person=bride] .formal-roots'));assert(!groom.querySelector('.formal-roots a'));
  for(const event of w.WEDDING.events)assert(!JSON.stringify(event.venue).includes('चमोली'));
  assert.equal(d.querySelectorAll('[id="formal-groom-grandparents"]').length,1);assert.equal(env.errors.length,0);
 });
 test('closing keeps both host families without a Vinit block, native-address label or PDF download',t=>{
  const env=setup();t.after(env.close);const{d}=env;
  assert.equal(d.querySelector('.closing-host').textContent,'समस्त भंडारी एवं बिष्ट परिवार की ओर से सप्रेम');
  assert(!d.querySelector('.family-signoff,#family-signatories,#family-signoff-heading'));assert(!/विनीत|श्रीमती दीपाली|मूल निवास:/.test(d.body.textContent));
  assert(!d.querySelector('a[href*=".pdf"],a[download*="pdf"],a[download*="PDF"]'));assert(!d.body.textContent.includes('पत्र डाउनलोड'));assert.equal(env.errors.length,0);
 });

 test('card ornaments remain decorative and leave Sang available as real Hindi text',t=>{
  const env=setup();t.after(env.close);const{d}=env;
  const ornaments=d.querySelectorAll('.joined-hands,.invitation-lantern');assert.equal(ornaments.length,3);
  for(const image of ornaments){assert.equal(image.alt,'');assert.equal(image.getAttribute('aria-hidden'),'true');assert.equal(image.getAttribute('loading'),'lazy');assert(fs.existsSync(path.join(root,image.getAttribute('src'))));}
  assert.equal(d.querySelector('.formal-join').textContent,'संग');assert.equal(env.errors.length,0);
 });
 test('printed-card ornaments have true transparency and correct intrinsic image dimensions',async t=>{
  const {loadImage}=require('@napi-rs/canvas'),env=setup();t.after(env.close);
  for(const element of env.d.querySelectorAll('.joined-hands,.invitation-lantern-left')){
    const image=await loadImage(path.join(root,element.getAttribute('src')));assert.equal(image.width,Number(element.getAttribute('width')));assert.equal(image.height,Number(element.getAttribute('height')));
    const canvas=createCanvas(image.width,image.height),ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,image.width,image.height).data;let clear=0;
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]===0)clear++;assert(clear>image.width*image.height*.1);
  }
 });
 test('date and time copy uses 0–9 digits, omits timezone labels, and retains correct UTC calendar times',t=>{
  const env=setup({url:'http://localhost:5173/?side=bride'});t.after(env.close);const{d,w}=env;
  w.WeddingApp.revealAllDates();
  for(const element of d.querySelectorAll('.timeline-date,.timeline-time,.date-details,.formal-date,#date-day,#date-year,#countdown-note'))assert(!/[०-९]/.test(element.textContent),element.textContent);
  assert(!/भारतीय समय|\bIST\b/.test(d.body.textContent));assert.equal(d.querySelector('.date-time').textContent,'आगमन: रात्रि 8:00 बजे · विवाह संस्कार: शुभलग्नानुसार');
  const wedding=w.WEDDING.events.find(e=>e.id==='wedding');assert(w.WeddingApp.calendarText(wedding).includes('DTSTART:20270210T143000Z'));
 });
 test('all current groom function images resolve to the configured artwork',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  for(const event of w.WEDDING.events){const img=d.querySelector('#event-'+event.id+' img'),art=w.WEDDING.eventArtwork[event.type];assert.equal(img.getAttribute('src'),art.src);assert.equal(img.alt,art.alt);assert(fs.existsSync(path.join(root,art.src)));}
 });

 test('invitation omits RSVP and travel advice and uses concise family event names',t=>{
  const env=setup({url:'http://localhost:5173/?side=bride'});t.after(env.close);const{d}=env;
  assert(!d.querySelector('form,#rsvp,[href="#rsvp"],.travel-grid'));
  assert(!d.body.textContent.includes('कैसे पहुँचें'));
  assert.deepEqual([...d.querySelectorAll('.timeline-event:not(#event-wedding) h3')].map(e=>e.textContent),['अतिथि सत्कार','महिला संगीत','अतिथि स्वागत','मेहंदी','प्रीतिभोज','गणेश पूजन / हल्दी हाथ','मंगल स्नान','बारात प्रस्थान','वर-वधू गृह प्रवेश']);
  assert(!d.querySelector('#story-copy').textContent.includes('जीवन के नए अध्याय'));
  assert.equal(d.querySelector('#story-copy').textContent,'कुछ पुराने पल, कुछ नई यादें—और अब एक नया सफ़र।');
  assert.equal(env.errors.length,0);
 });

 test('music autoplays when permitted and first invitation tap retries blocked autoplay',async t=>{
  const allowed=setup({music:true,autoplayAllowed:true});t.after(allowed.close);await tick();assert.equal(allowed.audioPlays(),1);assert.equal(allowed.d.querySelector('#music-toggle').getAttribute('aria-pressed'),'true');
  const blocked=setup({music:true});t.after(blocked.close);await tick();assert.equal(blocked.audioPlays(),0);blocked.d.querySelector('#water-tap').click();await tick();assert.equal(blocked.audioPlays(),1);
  blocked.d.querySelector('#music-toggle').click();await tick();assert(blocked.d.querySelector('audio').paused);blocked.w.WeddingApp.setSide('bride');await tick();assert(blocked.d.querySelector('audio').paused);assert.equal(blocked.audioPlays(),1);
 });

 test('printed groom programme has ten entries, exact fixed times and flexible welcomes without fabricated clock times',t=>{
  const env=setup({url:'http://localhost:5173/?side=groom'});t.after(env.close);const{d,w}=env;
  const expected=[['groom-guest-welcome','2027-02-08',null,null],['groom-sangeet','2027-02-08','14:00','20270208T083000Z'],['groom-guest-arrival','2027-02-09',null,null],['groom-cocktail','2027-02-09','19:00','20270209T133000Z'],['groom-feast','2027-02-09','20:00','20270209T143000Z'],['groom-haldi','2027-02-10','09:00','20270210T033000Z'],['groom-snan','2027-02-10','10:00','20270210T043000Z'],['groom-baraat','2027-02-10','18:00','20270210T123000Z'],['wedding','2027-02-10','20:00','20270210T143000Z'],['groom-welcome','2027-02-11','08:00','20270211T023000Z']];
  assert.deepEqual([...w.WeddingApp.scheduleEvents('groom')].map(e=>e.id),expected.map(e=>e[0]));
  for(const[id,date,time,utc]of expected){
    const e=w.WEDDING.events.find(e=>e.id===id),row=d.querySelector('#event-'+id);
    assert.equal(e.date,date);assert.equal(e.time,time);assert(row.querySelector('img'));assert(!/[०-९]/.test(row.textContent));
    if(utc){assert(w.WeddingApp.calendarText(e).includes('DTSTART:'+utc));assert(row.querySelector('[data-calendar]'));}
    else{assert(!row.querySelector('[data-calendar]'));assert(e.flexibleTime);assert(!row.querySelector('.is-pending'));}
    if(id!=='wedding'){assert.equal(e.venue,w.WEDDING.groomHomeVenue);assert.equal(row.querySelector('.timeline-actions a').href,'https://maps.app.goo.gl/T5PzBUmyjkBatVS26');assert.match(row.textContent,/भंडारी निवास/);}
  }
  assert.match(d.querySelector('#event-groom-guest-welcome .timeline-time').textContent,/हर पल/);assert.match(d.querySelector('#event-groom-guest-arrival .timeline-time').textContent,/आपके आगमन पर/);
  assert.equal(d.querySelector('#event-groom-cocktail h3').textContent,'मेहंदी');assert.equal(d.querySelector('#event-groom-haldi h3').textContent,'गणेश पूजन / हल्दी हाथ');assert(!w.WEDDING.events.some(e=>e.id==='groom-keertan'));
  assert.match(d.querySelector('#event-groom-baraat .timeline-time').textContent,/सायं 6:00 बजे/);assert.match(d.querySelector('#event-groom-welcome .timeline-time').textContent,/प्रातः 8:00 बजे/);
  assert.equal(d.querySelectorAll('#event-wedding').length,1);assert.equal(d.querySelectorAll('.timeline-event').length,10);
  w.WeddingApp.setSide('bride');assert(d.querySelector('#event-groom-welcome'));assert.equal(d.querySelectorAll('#event-wedding').length,1);assert.equal(env.errors.length,0);
 });
 test('shared wedding separates the confirmed arrival from the auspicious ritual time and displays the printed address',t=>{
  const env=setup();t.after(env.close);const{d,w}=env,event=w.WEDDING.events.find(e=>e.id==='wedding');
  assert.equal(event.time,'20:00');assert.equal(event.ceremonyLabel,'विवाह संस्कार: शुभलग्नानुसार');
  for(const selector of ['#event-wedding','#date-details','#wedding-venue-schedule']){assert.match(d.querySelector(selector).textContent,/आगमन: रात्रि 8:00 बजे/);assert.match(d.querySelector(selector).textContent,/विवाह संस्कार: शुभलग्नानुसार/);}
  assert.match(d.querySelector('#wedding-venue-city').textContent,/गुलरघाटी रोड, मानव विहार, बालावाला/);
  const calendar=w.WeddingApp.calendarText(event);assert.match(calendar,/DTSTART:20270210T143000Z/);assert.match(calendar,/विवाह संस्कार शुभलग्नानुसार/);assert.match(calendar,/आगमन रात्रि 8:00 बजे/);
 });
 test('new groom artwork assets are distinct and present',t=>{
  const env=setup();t.after(env.close);const art=env.w.WEDDING.eventArtwork;
  for(const type of ['baraat','welcome','sangeet','feast','snan']){assert(fs.existsSync(path.join(root,art[type].src)));assert.notEqual(art[type].src,art.wedding.src);assert.notEqual(art[type].src,art.vidaai.src);}
  assert.notEqual(art.baraat.src,art.welcome.src);
 });
 test('new music, feast and bath illustrations preserve alpha and have accurate intrinsic dimensions',async t=>{
  const {loadImage}=require('@napi-rs/canvas'),env=setup();t.after(env.close);
  const sources=[];
  for(const type of ['sangeet','feast','snan']){
    const art=env.w.WEDDING.eventArtwork[type],image=await loadImage(path.join(root,art.src));sources.push(art.src);
    assert.equal(image.width,art.width);assert.equal(image.height,art.height);assert(image.width>image.height);
    const canvas=createCanvas(image.width,image.height),ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,image.width,image.height).data;
    let transparent=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]===0)transparent++;assert(transparent>image.width*image.height*.01);
  }
  assert.equal(new Set(sources).size,3);
 });

 test('venue card uses the supplied entrance illustration and confirmed wedding details without the removed heading or placeholder',t=>{
  const env=setup();t.after(env.close);const{d,w}=env,card=d.querySelector('.wedding-venue-card');
  assert(!d.querySelector('#location-heading'));assert(!d.querySelector('#location .small-note'));assert(!d.querySelector('#location').textContent.includes('मिलते हैं देहरादून में'));assert(!d.body.textContent.includes('विस्तृत पता और आगमन की जानकारी शीघ्र साझा की जाएगी'));
  assert.equal(card.querySelector('h3').textContent,w.WEDDING.events.find(e=>e.id==='wedding').venue.name);assert.match(card.querySelector('#wedding-venue-schedule').textContent,/10.*2027/);assert.match(card.querySelector('#wedding-venue-schedule').textContent,/रात्रि 8:00 बजे/);
  assert.equal(card.querySelector('img').getAttribute('src'),'assets/venues/shivpriya-watercolor.webp');assert(!card.querySelector('.venue-house'));assert.match(card.querySelector('[data-map]').href,/Shivpriya%20Farms/);assert.equal(env.errors.length,0);
 });

 test('logo assets contain real transparency and every visible logo uses the new files',async t=>{
  const {loadImage}=require('@napi-rs/canvas');const env=setup();t.after(env.close);
  for(const file of ['logo-emblem.webp','logo-monogram.webp']){
    const image=await loadImage(path.join(root,'assets',file));const canvas=createCanvas(image.width,image.height),ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,image.width,image.height).data;let transparent=0,visible=0;
    for(let i=3;i<pixels.length;i+=4){if(pixels[i]===0)transparent++;if(pixels[i]>200)visible++;}
    assert(transparent>image.width*image.height*.2,`${file} must have transparent blank space`);assert(visible>image.width*image.height*.03,`${file} must retain visible artwork`);
    for(const[x,y]of [[0,0],[image.width-1,0],[0,image.height-1],[image.width-1,image.height-1]])assert.equal(ctx.getImageData(x,y,1,1).data[3],0);
  }
  const logos=env.d.querySelectorAll('.couple-logo,.compact-logo');assert.equal(logos.length,6);
  assert([...logos].every(img=>/assets\/logo-(emblem|monogram)\.webp$/.test(img.getAttribute('src'))));
  assert(!env.d.querySelector('img[src="assets/logo.png"]'));
 });

 test('polished family timelines render each title and Vidaai timing once without redundant subtitles',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  for(const side of ['groom','bride']){
    w.WeddingApp.setSide(side);assert(!d.querySelector('.timeline-hindi,.timeline-family-note'));
    for(const row of d.querySelectorAll('.timeline-event')){
      assert.equal(row.querySelectorAll('h3').length,1);
      const event=w.WEDDING.events.find(e=>'event-'+e.id===row.id);
      if(['haldi','keertan','satsang','wedding'].includes(event.type))assert(!row.querySelector('.timeline-description'));
    }
  }
  const event=w.WEDDING.events.find(e=>e.id==='groom-cocktail');event.timelineDescription=event.title+'।';w.WeddingApp.setSide('groom');assert(!d.querySelector('#event-groom-cocktail .timeline-description'));
 });
 test('scratch completion updates instructions, hides redundant control and moves keyboard focus to calendar',t=>{
  const env=setup();t.after(env.close);const{d,w}=env,button=d.querySelector('#reveal-date');
  assert.equal(d.querySelector('#scratch-hint').textContent,'उँगली फेरकर विवाह तिथि देखें');assert.equal(button.textContent.trim(),'विवाह तिथि देखें');assert.equal(d.querySelector('#skip-intro').textContent.trim(),'सीधे निमंत्रण देखें');
  button.focus();button.click();assert(button.hidden);assert(button.disabled);assert(d.querySelector('#scratch-hint').hidden);assert(!d.querySelector('#date-details').hidden);assert.equal(d.querySelector('.date-remember').textContent,'तिथि याद रखिए');assert.equal(d.activeElement,d.querySelector('#date-details [data-calendar]'));
  assert.match(d.querySelector('#scratch-status').textContent,/3 में से 3/);assert(d.querySelector('#scratch-status').classList.contains('sr-only'));assert.equal(w.WeddingApp.getState().scratched.filter(Boolean).length,3);
 });
 test('groom home addresses and the shared wedding address survive calendar export',t=>{
  const env=setup();t.after(env.close);const{w}=env;
  for(const event of w.WEDDING.events.filter(e=>e.time)){const calendar=w.WeddingApp.calendarText(event);assert(calendar.includes(event.side==='shared'?'बालावाला':'हर्रावाला'));}
  assert(!JSON.stringify(w.WEDDING.events).includes('F47hnI9tc7TaGotYH'));assert.equal(env.errors.length,0);
 });

 test('main section order is practical and repeated family and crest sections are removed',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  assert.deepEqual([...d.querySelectorAll('main > section')].map(e=>e.id||e.classList[0]),['the-date','formal-section','celebrations','our-story','countdown-section','location','contacts','closing-section']);
  assert(!d.querySelector('.family-section'));assert.equal(d.querySelectorAll('img[src="assets/logo-emblem.webp"]').length,1);assert(d.querySelector('.closing-monogram img[src="assets/logo-monogram.webp"]'));
  for(const f of Object.values(w.WEDDING.families))for(const parent of f.members)assert.equal(d.querySelector('main').textContent.split(parent.name).length-1,1);
  assert.equal(d.querySelector('#story-copy').textContent,'कुछ पुराने पल, कुछ नई यादें—और अब एक नया सफ़र।');
 });
 test('functional controls use accessible currentColor SVGs across all family views and playback states',async t=>{
  const env=setup({music:true});t.after(env.close);await tick();const{d,w}=env;
  for(const side of ['groom','bride']){
    w.WeddingApp.setSide(side);
    for(const selector of ['#skip-intro','#reveal-date','#gallery-prev','#gallery-next','#photo-prev','#photo-next','#photo-close','#music-toggle','.closing-section a','#location [data-map]','.menu-toggle'])assert(d.querySelector(selector+' svg.ui-icon'),selector);
    for(const control of d.querySelectorAll('.timeline-actions>a,.timeline-actions>button,.photo-open'))assert(control.querySelector('svg.ui-icon'));
    for(const svg of d.querySelectorAll('svg.ui-icon')){assert.equal(svg.getAttribute('stroke'),'currentColor');assert.equal(svg.getAttribute('aria-hidden'),'true');assert.equal(svg.getAttribute('focusable'),'false');assert.equal(svg.namespaceURI,'http://www.w3.org/2000/svg');}
    for(const e of d.querySelectorAll('button,.timeline-actions a,.text-button,.scroll-cue'))assert(!/[↗↘↑←→♫Ⅱ☰×⌄]/.test(e.textContent),e.textContent);
  }
  d.querySelector('#music-toggle').click();await tick();assert(d.querySelector('#music-toggle svg[data-icon="pause"]'));d.querySelector('#music-toggle').click();await tick();assert(d.querySelector('#music-toggle svg[data-icon="play"]'));
  d.querySelector('.menu-toggle').click();assert(d.querySelector('.menu-toggle svg[data-icon="close"]'));d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert(d.querySelector('.menu-toggle svg[data-icon="menu"]'));assert.equal(env.errors.length,0);
 });
 test('confirmed family numbers have distinct accessible call and WhatsApp actions without individual identities or submissions',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  assert(!d.querySelector('#contacts').hidden);assert([...d.querySelectorAll('[data-contact-nav]')].every(e=>!e.hidden));assert.equal(d.querySelectorAll('.contact-card').length,1);
  const expected={groom:['+919634387491','+919760182277','+917055566754']};assert(!d.querySelector('.contact-card[data-family=bride]'));assert(!/7351415376|7895663687/.test(d.body.innerHTML));
  for(const[side,numbers]of Object.entries(expected)){
    const card=d.querySelector(`.contact-card[data-family="${side}"]`);assert.equal(card.querySelector('h3').textContent,w.WEDDING.families[side].name+' का परिवार');assert.equal(card.querySelectorAll('.contact-entry').length,numbers.length);assert.deepEqual([...w.WEDDING.families[side].contacts],numbers);
    for(const[number,index]of numbers.map((value,index)=>[value,index])){const entry=card.querySelectorAll('.contact-entry')[index],links=entry.querySelectorAll('a'),local=number.slice(3);assert.equal(links[0].href,'tel:'+number);assert.equal(links[1].href,'https://wa.me/'+number.slice(1));assert.equal(links[0].textContent.trim(),'कॉल करें');assert.equal(links[1].textContent.trim(),'व्हाट्सऐप');assert.equal(entry.querySelector('bdi').textContent,local.slice(0,5)+' '+local.slice(5));for(const link of links){assert(link.getAttribute('aria-label').includes(w.WEDDING.families[side].name));assert(link.querySelector('svg.ui-icon'));}assert(!new URL(links[1].href).searchParams.has('text'));}
  }
  assert.equal(env.opened.length,0);assert(!d.querySelector('form'));assert.equal(env.errors.length,0);
  w.WEDDING.families.groom.contacts=[];w.WEDDING.families.bride.contacts=['invalid',''];w.WeddingApp.renderContacts();assert(d.querySelector('#contacts').hidden);assert.equal(d.querySelectorAll('.contact-card').length,0);
 });

 test('Shubham programme is grouped into four real days with no bride-only devotional pair or farewell',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  assert.deepEqual([...d.querySelectorAll('.celebration-day')].map(day=>day.dataset.date),['2027-02-08','2027-02-09','2027-02-10','2027-02-11']);
  assert.deepEqual([...d.querySelectorAll('.timeline-event')].map(e=>e.id),[...w.WeddingApp.scheduleEvents('groom')].map(e=>'event-'+e.id));
  for(const day of d.querySelectorAll('.celebration-day')){assert.equal(day.querySelectorAll('.day-heading').length,1);assert(day.querySelector('.day-events[role=list]'));assert(day.querySelector('.day-heading h3').textContent.includes('फ़रवरी'));}
  assert(!d.querySelector('.devotional-pair,[data-date="after-wedding"]'));assert.equal(env.errors.length,0);
 });

 test('rituals use different composition families and both schedules share the same wedding centrepiece',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;
  const treatments={'groom-cocktail':'evening','groom-sangeet':'music','groom-feast':'evening','groom-snan':'dawn','groom-haldi':'sunny','groom-baraat':'procession',wedding:'wedding','groom-welcome':'dawn'};
  for(const[id,treatment]of Object.entries(treatments))assert.equal(d.querySelector('#event-'+id).dataset.treatment,treatment);
  const wedding=d.querySelector('#event-wedding').outerHTML;w.WeddingApp.setSide('bride');assert.equal(d.querySelector('#event-wedding').outerHTML,wedding);assert(!d.querySelector('#event-bride-vidaai'));assert.equal(d.querySelectorAll('#event-wedding').length,1);
  assert(d.querySelector('#event-wedding .timeline-date time[datetime="2027-02-10"]'));assert.match(d.querySelector('#event-wedding').textContent,/शुभम संग हिमांशी/);
 });
 test('baraat enters horizontally, wedding reveals gradually, and changing families does not replay opening',t=>{
  const env=setup({observeTimeline:true});t.after(env.close);const{d,w}=env;w.WeddingApp.finishIntro({instant:true});
  const observer=env.observers.find(o=>o.elements.some(e=>e.classList.contains('timeline-event')));const baraat=d.querySelector('#event-groom-baraat'),wedding=d.querySelector('#event-wedding');observer.callback([{isIntersecting:true,target:baraat},{isIntersecting:true,target:wedding}]);
  assert.equal(env.animations.find(a=>a.element===baraat.querySelector('.timeline-scene')).frames[0].transform,'translateX(-20px)');assert.equal(env.animations.find(a=>a.element===wedding.querySelector('.timeline-scene')).options.duration,1400);assert(wedding.classList.contains('scene-entered'));
  w.WeddingApp.setSide('bride');assert(observer.disconnected);assert.equal(w.WeddingApp.getState().intro,'revealed');assert.equal(env.errors.length,0);
 });

 test('chapter artwork preserves wide and portrait silhouettes with transparency and correct intrinsic sizes',async t=>{
  const {loadImage}=require('@napi-rs/canvas');const env=setup();t.after(env.close);const art=env.w.WEDDING.eventArtwork;
  const files=new Set();
  for(const type of ['cocktail','satsang','keertan','haldi','baraat','wedding','welcome','vidaai']){
    const asset=art[type];assert(asset.src.startsWith('assets/events/chapters/'));assert(!files.has(asset.src));files.add(asset.src);
    const image=await loadImage(path.join(root,asset.src));assert.equal(image.width,asset.width);assert.equal(image.height,asset.height);
    const canvas=createCanvas(image.width,image.height),ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const data=ctx.getImageData(0,0,image.width,image.height).data;let clear=0;for(let i=3;i<data.length;i+=4)if(data[i]===0)clear++;
    assert(clear>image.width*image.height*.03,`${type} has real transparent outer edges`);
    assert(['satsang','keertan'].includes(type)?image.height>image.width:image.width>image.height);
  }
  assert(art.wedding.width>art.satsang.width);assert.equal(files.size,8);
 });

 test('regular font roles are centralized and decorative headings use Amita while event names lead timings',t=>{
  const env=setup();t.after(env.close);const{d,w}=env;const css=fs.readFileSync(path.join(root,'typography.css'),'utf8');const style=d.createElement('style');style.textContent=['style.css','celebrations.css','typography.css'].map(file=>fs.readFileSync(path.join(root,file),'utf8')).join('\n');d.head.append(style);
  for(const selector of ['.initial-names','.intro-welcome h1','.formal-name','.formal-join','#celebrations-heading','#story-heading','.closing-section h2','#event-wedding .timeline-couple'])assert.equal(w.getComputedStyle(d.querySelector(selector)).fontFamily,'Amita, Tiro Devanagari Hindi, serif',selector);
  const name=d.querySelector('#event-groom-cocktail h3'),time=d.querySelector('#event-groom-cocktail .timeline-time');assert.equal(w.getComputedStyle(name).fontFamily,'Tiro Devanagari Hindi, Mangal, serif');assert.equal(w.getComputedStyle(time).fontFamily,'Noto Sans Devanagari, Mangal, sans-serif');assert(parseFloat(w.getComputedStyle(name).fontSize)>parseFloat(w.getComputedStyle(time).fontSize));
  for(const e of d.querySelectorAll('.timeline-venue,.timeline-actions a,.timeline-actions button,.day-heading h3'))assert.equal(w.getComputedStyle(e).fontFamily,'Noto Sans Devanagari, Mangal, sans-serif');
  assert.equal(w.getComputedStyle(name).fontWeight,'400');assert.equal(w.getComputedStyle(time).fontWeight,'400');assert.equal(w.getComputedStyle(d.querySelector('.formal-invite')).fontFamily,'Tiro Devanagari Hindi, Mangal, serif');
  for(const file of ['style.css','celebrations.css']){const source=fs.readFileSync(path.join(root,file),'utf8');assert(!/font-family\s*:|font-weight\s*:|font-style\s*:|letter-spacing\s*:/.test(source),file+' has no competing font role declarations');}
  assert(css.includes('font-synthesis:none'));assert(!d.querySelector('link[href*="fonts.googleapis.com"]'));assert(d.querySelector('link[rel="preload"][href="assets/fonts/amita-regular.ttf"]'));
  const faces=[];cssTree.walk(cssTree.parse(css),{visit:'Atrule',enter(node){if(node.name==='font-face')faces.push(cssTree.generate(node));}});assert.equal(faces.length,4);assert(faces.every(face=>face.includes('font-weight:400')&&face.includes('font-style:normal')));
 });
 test('self-hosted fonts have Hindi coverage and shaping tables; real font metrics leave room for marks at phone widths',t=>{
  const {GlobalFonts}=require('@napi-rs/canvas');
  function tables(buf){const result={};for(let i=0,n=buf.readUInt16BE(4);i<n;i++){const p=12+i*16;result[buf.toString('ascii',p,p+4)]={offset:buf.readUInt32BE(p+8),length:buf.readUInt32BE(p+12)};}return result;}
  function hasCodepoint(buf,t,cp){const base=t.cmap.offset,n=buf.readUInt16BE(base+2);for(let i=0;i<n;i++){const p=base+buf.readUInt32BE(base+4+i*8+4),format=buf.readUInt16BE(p);if(format===12){for(let g=0,count=buf.readUInt32BE(p+12);g<count;g++){const q=p+16+g*12;if(cp>=buf.readUInt32BE(q)&&cp<=buf.readUInt32BE(q+4))return true;}}if(format===4){const segs=buf.readUInt16BE(p+6)/2,ends=p+14,starts=ends+segs*2+2;for(let g=0;g<segs;g++)if(cp>=buf.readUInt16BE(starts+g*2)&&cp<=buf.readUInt16BE(ends+g*2))return true;}}return false;}
  const samples='हिमांशीसंगशुभमहमारेसमारोहहमारीकुछयादेंमेहंदीएवंकॉकटेलफ़रवरीश्रीकीर्तनप्रस्थानआशीर्वाद';
  for(const[file,family]of [['amita-regular.ttf','Amita'],['tiro-devanagari-hindi-regular.ttf','Tiro'],['noto-sans-devanagari-regular.ttf','Noto']]){
    const p=path.join(root,'assets/fonts',file),buf=fs.readFileSync(p);assert.equal(buf.readUInt32BE(0),0x00010000);const t=tables(buf);assert(t.GSUB);for(const ch of samples)assert(hasCodepoint(buf,t,ch.codePointAt(0)),family+' missing '+ch);assert(GlobalFonts.registerFromPath(p,'Check '+family));
  }
  const ctx=createCanvas(20,20).getContext('2d');for(const width of [360,390,430]){
    for(const[text,size,family]of [['हमारे समारोह',34,'Amita'],['हमारी कुछ यादें',34,'Amita'],['शुभम संग हिमांशी',30,'Amita'],['मेहंदी एवं कॉकटेल',28,'Tiro'],['प्रातः 11:00 बजे',21,'Noto']]){ctx.font=`${size}px "Check ${family}"`;const m=ctx.measureText(text);assert(m.width<width-68,text+' at '+width);assert(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<size*1.85,text+' mark clearance');}
  }
 });

 test('individual event cards contain no family badges or redundant side-status text',t=>{
  const env=setup();t.after(env.close);const{d}=env;
  assert.equal(d.querySelectorAll('.timeline-event').length,10);assert(!d.querySelector('.family-badge,.side-selector,[data-side],#side-status'));
  assert(!/शुभम के समारोह|हिमांशी के समारोह|दोनों परिवारों का साझा समारोह/.test(d.querySelector('#celebrations').textContent));assert.equal(env.errors.length,0);
 });

 test('gallery includes the three requested memories, removes the school photo and preserves viewer order',t=>{
  const env=setup();t.after(env.close);const{d,w}=env,photos=w.WEDDING.photos;
  assert.deepEqual([...photos].slice(0,3).map(p=>p.file),['WhatsApp Image 2026-11-05 at 20.40.14 (10).jpeg','WhatsApp Image 2026-11-05 at 20.40.13 (6).jpeg','WhatsApp Image 2026-11-05 at 20.40.13 (5).jpeg']);assert.equal(new Set([...photos].map(p=>p.file)).size,12);assert.equal(d.querySelectorAll('.photo-memory').length,12);assert(photos.some(p=>p.file==='photo_1_1777723778494.jpg'));assert(!photos.some(p=>p.file==='WhatsApp Image 2026-11-05 at 20.40.13 (1).jpeg'));assert(!d.querySelector('#our-story > .overline'));
  for(let index=0;index<photos.length;index++){const image=d.querySelectorAll('.photo-memory img')[index];assert.equal(image.alt,photos[index].alt);assert(decodeURIComponent(image.src).endsWith(photos[index].file));}
  d.querySelector('[data-photo="0"]').click();assert.equal(d.querySelector('#photo-caption').textContent,photos[0].caption);d.querySelector('#photo-next').click();assert.equal(d.querySelector('#photo-caption').textContent,photos[1].caption);assert.equal(d.querySelector('#lightbox-image').alt,photos[1].alt);d.querySelector('#photo-next').click();assert.equal(d.querySelector('#photo-caption').textContent,photos[2].caption);assert.equal(d.querySelector('#photo-counter').textContent,'03 / 12');assert.equal(env.errors.length,0);
 });
 test('directions have a primary fill while calendars stay secondary and compact spacing preserves type roles',t=>{
  const env=setup();t.after(env.close);const{d,w}=env,style=d.createElement('style');style.textContent=['style.css','celebrations.css','typography.css'].map(p=>fs.readFileSync(path.join(root,p),'utf8')).join('\n');d.head.append(style);
  for(const side of ['groom','bride']){w.WeddingApp.setSide(side);for(const row of d.querySelectorAll('.timeline-event')){const primary=row.querySelector('.timeline-actions>a'),secondary=row.querySelector('.timeline-actions>button');if(primary){assert.notEqual(w.getComputedStyle(primary).backgroundColor,'rgba(0, 0, 0, 0)');assert(parseFloat(w.getComputedStyle(primary).minHeight)>=44);}if(secondary){assert.equal(w.getComputedStyle(secondary).backgroundColor,'rgba(0, 0, 0, 0)');assert(parseFloat(w.getComputedStyle(secondary).minHeight)>=44);}}}
  const headingStyle=w.getComputedStyle(d.querySelector('#celebrations-heading'));assert(parseFloat(headingStyle.wordSpacing)>0&&parseFloat(headingStyle.wordSpacing)<parseFloat(headingStyle.fontSize)*.25);assert.equal(w.getComputedStyle(d.querySelector('#celebrations-heading')).letterSpacing,'normal');assert.equal(w.getComputedStyle(d.querySelector('#our-story')).paddingTop,'38px');assert.equal(w.getComputedStyle(d.querySelector('.formal-invite')).paddingTop,'46px');
 });

 test('the opening has no replay button and reduced motion still gives a complete usable invitation',t=>{
  for(const reduced of [false,true]){const env=setup({reduced});t.after(env.close);assert(!env.d.querySelector('#replay-intro'));assert(!env.d.querySelector('#intro-motion-hint'));if(reduced)assert.equal(env.w.WeddingApp.getState().intro,'revealed');else{env.d.querySelector('#water-tap').click();assert.equal(env.w.WeddingApp.getState().intro,'sailing');env.d.querySelector('#skip-intro').click();assert.equal(env.w.WeddingApp.getState().intro,'revealed');}assert.equal(env.errors.length,0);}
 });
 test('slow boat image decoding delays the animation instead of letting it finish before the picture arrives',async t=>{
  const env=setup();t.after(env.close);const{d,w}=env;let ready;
  d.querySelector('.boat-bob>img').decode=()=>new Promise(resolve=>{ready=resolve});
  d.querySelector('#water-tap').click();assert.equal(w.WeddingApp.getState().intro,'loading');assert.equal(d.querySelector('#water-tap').getAttribute('aria-busy'),'true');await tick();ready();await tick();
  assert.equal(w.WeddingApp.getState().intro,'sailing');assert(!d.querySelector('#water-tap').hasAttribute('aria-busy'));assert.equal(env.errors.length,0);
 });
 test('skip and failed decoding always leave a usable invitation; late image completion cannot restart the opening',async t=>{
  const env=setup();t.after(env.close);const{d,w}=env;let ready;
  d.querySelector('.boat-bob>img').decode=()=>new Promise(resolve=>{ready=resolve});d.querySelector('#water-tap').click();await tick();d.querySelector('#skip-intro').click();ready();await tick();assert.equal(w.WeddingApp.getState().intro,'revealed');assert(!d.querySelector('#replay-intro'));
  const failed=setup();t.after(failed.close);failed.d.querySelector('.boat-bob>img').decode=async()=>{throw new Error('Image unavailable')};failed.d.querySelector('#water-tap').click();await tick();assert.equal(failed.w.WeddingApp.getState().intro,'revealed');assert(!failed.d.querySelector('#water-tap').hasAttribute('aria-busy'));assert.equal(failed.errors.length,0);assert.equal(env.errors.length,0);
 });
