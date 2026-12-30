(() => {
 'use strict';
 const hero=document.getElementById('home'), header=document.querySelector('.flow-header'), motion=document.getElementById('motion');
 const about=document.getElementById('about'), philosophy=document.getElementById('philosophy');
 const scene=document.querySelector('.hero-scene'), switcher=document.getElementById('state-switch'), state=document.getElementById('inner-state'), next=document.querySelector('.state-next'), heroCopy=document.querySelector('.hero-content'), scrollLink=document.querySelector('.scroll-link');
 let manualLight=false;
 const smooth=(x)=>{x=clamp(x);return x*x*(3-2*x)};
 const trackLength=()=>Math.max(1,hero.offsetHeight-2*scene.offsetHeight);
 function jumpTo(p){const r=hero.getBoundingClientRect();const distance=trackLength();window.scrollTo({top:window.scrollY+r.top+distance*p,behavior:enabled()?'smooth':'auto'});}
 const lightSections=['about','philosophy','approach','trust','values'].map(id=>document.getElementById(id));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const enabled=()=>!reduce.matches&&motion.getAttribute('aria-pressed')==='true';
 const reveals=[...document.querySelectorAll('.approach .section-head,.flow-stage,.trust-intro,.trust-facts article,.values h2,.value,.personal-note,.session-card-copy,.session-booking,.exploration-head')];
 let observer;
 if('IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}
  }),{threshold:.12,rootMargin:'0px 0px -3% 0px'});
  reveals.forEach((e,i)=>{
   e.classList.add('flow-reveal');e.style.setProperty('--delay', ((e.matches('.flow-stage,.value,.trust-facts article')?Array.from(e.parentElement.children).indexOf(e):0)*100)+'ms');observer.observe(e);
  });
 }
 let queued=false;
 function render(){
  queued=false;
  const vh=scene.offsetHeight||innerHeight;const active=enabled();
  const r=hero.getBoundingClientRect();
  document.body.classList.toggle('no-flow-motion',!active);
  const p=active?clamp(-r.top/trackLength()):0;
  const ar=about.getBoundingClientRect();
  // Single stable scroll timeline: keep the light scene pinned and fade it as the next section covers it.
  const cover=active?smooth((vh-ar.top)/(vh*.93)):0;
  const entry=smooth((p-.13)/.24), bright=active?smooth((p-.55)/.18):Number(manualLight);
  const headline=1-smooth(p/.24), stateOpacity=active?entry*(1-cover):1;
  const beforeOpacity=1-smooth(bright/.28), afterOpacity=smooth((bright-.69)/.31);
  const switchTravel=smooth((bright-.28)/.41);
  const layoutH=state.offsetHeight||scene.offsetHeight;
  const center=layoutH*(matchMedia('(max-width:700px) and (max-height:620px)').matches?.52:.48);
  const beforeH=state.querySelector('.state-before').offsetHeight, afterH=state.querySelector('.state-after').offsetHeight, switchH=switcher.offsetHeight;
  const safeTop=Math.max(85,center-afterH/2-switchH/2-24);
  const safeBottom=Math.min(layoutH-32,center+beforeH/2+switchH/2+24);
  const switchY=safeBottom+(safeTop-safeBottom)*switchTravel;
  hero.style.setProperty('--hero-progress',p.toFixed(4));
  hero.style.setProperty('--hero-fade',smooth(p/.37).toFixed(4));
  hero.style.setProperty('--hero-copy-opacity',active?headline.toFixed(4):'1');
  hero.style.setProperty('--hero-rise',(p*vh*2.35).toFixed(1)+'px');
  hero.style.setProperty('--state-entry',stateOpacity.toFixed(4));
  hero.style.setProperty('--state-arrival',entry.toFixed(4));
  hero.style.setProperty('--state-light',bright.toFixed(4));
  hero.style.setProperty('--state-before-opacity',beforeOpacity.toFixed(4));
  hero.style.setProperty('--state-after-opacity',afterOpacity.toFixed(4));
  hero.style.setProperty('--state-cover',cover.toFixed(4));
  hero.style.setProperty('--switch-y',switchY.toFixed(1)+'px');
  hero.style.setProperty('--state-next-y',Math.min(layoutH-27,center+afterH/2+50).toFixed(1)+'px');
  hero.style.setProperty('--line-shift',(-smooth(p/.48)*vh*.48).toFixed(1)+'px');
  hero.style.setProperty('--line-trace',(.29*(1-smooth(p/.34))).toFixed(4));
  const on=active?p>=.64:manualLight;
  switcher.setAttribute('aria-checked',String(on));
  hero.classList.toggle('state-on',on);
  hero.classList.toggle('state-present',!active||p>.18);
  if(active){heroCopy.inert=p>.26;scrollLink.inert=p>.26;state.inert=p<.16||cover>.35;}
  else {heroCopy.inert=false;scrollLink.inert=false;state.inert=false;}
  next.inert=active?p<.72||cover>.35:!on;
  state.querySelector('.state-before').setAttribute('aria-hidden',String(on));
  state.querySelector('.state-after').setAttribute('aria-hidden',String(!on));

  const pr=philosophy.getBoundingClientRect();

  philosophy.style.setProperty('--philo-shift',active?clamp((pr.top+pr.height/2-vh/2)*.035,-22,22)+'px':'0px');
  const light=lightSections.some(s=>{const b=s.getBoundingClientRect();return b.top<70&&b.bottom>70});
  header.classList.toggle('light',light||(active&&p>.66&&r.bottom>70)||(!active&&manualLight&&state.getBoundingClientRect().top<70&&r.bottom>70));
  document.body.classList.toggle('no-flow-motion',!active);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render)}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduce.addEventListener('change',schedule);
 switcher.addEventListener('click',()=>{
  if(enabled())jumpTo(switcher.getAttribute('aria-checked')==='true'?.38:.77);
  else {manualLight=!manualLight;schedule();}
 });
 scrollLink.addEventListener('click',e=>{if(enabled()){e.preventDefault();jumpTo(.40)}});
 if(document.fonts)document.fonts.ready.then(schedule);
 addEventListener('pageshow',schedule);
 if('ResizeObserver' in window){const ro=new ResizeObserver(schedule);ro.observe(state.querySelector('.state-before'));ro.observe(state.querySelector('.state-after'));ro.observe(switcher);}
 new MutationObserver(schedule).observe(motion,{attributes:true,attributeFilter:['aria-pressed']});schedule();
})();
