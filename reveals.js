(() => {
  'use strict';
  const motionButton = document.getElementById('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [
    {el: document.getElementById('audience'), type:'audience'},
    {el: document.getElementById('philosophy'), type:'philosophy'}
  ];
  if (!motionButton || sections.some(x=>!x.el)) return;
  const motionEnabled=()=>!reduced.matches&&motionButton.getAttribute('aria-pressed')==='true';
  const finish=item=>{
    clearTimeout(item.timer);
    item.el.dataset.reveal='done';
    item.el.style.removeProperty('--reveal-x');
    item.el.style.removeProperty('--reveal-y');
  };
  sections.forEach(item=>{
    if(item.type==='audience') {
      item.el.querySelectorAll('.audience-list article').forEach((node,i)=>node.style.setProperty('--item-order',i));
    } else {
      item.el.querySelectorAll('.philosophy-inner>p:not(.eyebrow)').forEach((node,i)=>node.style.setProperty('--item-order',i));
    }
    item.el.dataset.reveal=motionEnabled()?'pending':'done';
    item.el.addEventListener('focusin',()=>finish(item)); // Never leave keyboard-focused controls invisible.
  });
  const start=(item, rect, height)=>{
    const el=item.el;
    const targetY=(Math.max(rect.top,0)+Math.min(rect.bottom,height))/2;
    if(item.type==='audience'){
      const intro=el.querySelector('.audience-intro'), box=intro.getBoundingClientRect();
      const layout=el.querySelector('.audience-layout').getBoundingClientRect();
      const shiftX=layout.left+layout.width/2-(box.left+box.width/2);
      const shiftY=targetY-box.top-box.height/2;
      el.style.setProperty('--reveal-x',Math.round(shiftX)+'px');
      el.style.setProperty('--reveal-y',Math.round(Math.max(0,shiftY))+'px');
    }else{
      const heading=el.querySelector('#philosophy-title').getBoundingClientRect();
      const label=el.querySelector('.philosophy-inner>.eyebrow').getBoundingClientRect();
      const shiftY=targetY-(label.top+heading.bottom)/2;
      el.style.setProperty('--reveal-y',Math.round(Math.max(0,shiftY))+'px');
    }
    el.dataset.reveal='playing';
    item.timer=setTimeout(()=>finish(item),3200);
  };
  let queued=false;
  function check(){
    queued=false;
    const height=window.innerHeight||document.documentElement.clientHeight;
    for(const item of sections){
      const state=item.el.dataset.reveal;
      if(state==='done')continue;
      if(!motionEnabled()){finish(item);continue;}
      const rect=item.el.getBoundingClientRect();
      if(state==='playing'){
        if(rect.bottom<=0||rect.top>=height)finish(item);
        continue;
      }
      if(rect.bottom<=0){finish(item);continue}
      // Wait until the section occupies the middle of the viewport, rather than animate below the fold.
      if(rect.top<=height*.33&&rect.bottom>=height*.32)start(item,rect,height);
      else if(rect.top<0&&rect.bottom<height*.32) finish(item);
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(check)}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  new MutationObserver(schedule).observe(motionButton,{attributes:true,attributeFilter:['aria-pressed']});
  reduced.addEventListener('change',schedule);
  if(document.fonts?.ready)document.fonts.ready.then(schedule);
  addEventListener('pageshow',schedule);
  schedule();
})();
