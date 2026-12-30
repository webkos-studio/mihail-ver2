(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panel = $('explore-content'), toggle = $('explore-toggle');
  let breathTimer = null, breathFrame = 0, breathActive = false;
  const setExpanded = (open) => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Свернуть исследование' : 'Исследовать своё состояние';
    if (!open) stopBreathing();
  };
  toggle.addEventListener('click', () => {
    const open = panel.hidden;
    setExpanded(open);
    if (open) requestAnimationFrame(() => panel.scrollIntoView({behavior:reduce()?'instant':'smooth', block:'start'}));
  });
  document.querySelector('.collapse-explore').addEventListener('click',()=>{
    setExpanded(false); toggle.focus({preventScroll:true}); $('exploration').scrollIntoView({behavior:reduce()?'instant':'smooth'});
  });
  $('moment-link').addEventListener('click', (event) => {
    event.preventDefault(); setExpanded(true); history.replaceState(null,'','#moment');
    requestAnimationFrame(()=>$('moment').scrollIntoView({behavior:reduce()?'instant':'smooth'}));
  });
  if (location.hash==='#moment') { setExpanded(true); requestAnimationFrame(()=>$('moment').scrollIntoView()); }
  const breathBtn=$('breath-btn'), breathVisual=$('breath-visual'), breathText=$('breath-text'), breathGlow=$('breath-glow');
  const breathProgress=$('breath-progress'), breathSeconds=$('breath-seconds');
  function resetBreathMeter(){
    cancelAnimationFrame(breathFrame);breathFrame=0;
    breathProgress.style.strokeDashoffset='100';
    breathSeconds.textContent='';breathSeconds.hidden=true;
    breathVisual.classList.remove('breath-running');
  }
  function stopBreathing(){
    clearTimeout(breathTimer); breathActive=false; breathTimer=null;resetBreathMeter();
    breathBtn.textContent='Начать практику дыхания'; breathText.textContent='Старт';
    breathVisual.style.transform='scale(1)';breathVisual.style.borderColor='#efd2a0';breathGlow.style.transform='scale(.75)';
  }
  function startBreathMeter(duration){
    cancelAnimationFrame(breathFrame);
    const started=performance.now();
    breathVisual.classList.add('breath-running');breathSeconds.hidden=false;
    breathProgress.style.strokeDashoffset='100';
    breathSeconds.textContent=Math.ceil(duration/1000)+' сек';
    let previous=-1;
    const update=(now)=>{
      if(!breathActive)return;
      const elapsed=Math.max(0,Math.min(duration,now-started));
      const seconds=Math.max(0,Math.ceil((duration-elapsed)/1000));
      if(!reduce()||seconds!==previous)breathProgress.style.strokeDashoffset=String(100*(1-elapsed/duration));
      if(seconds!==previous){breathSeconds.textContent=seconds+' сек';previous=seconds}
      if(elapsed<duration)breathFrame=requestAnimationFrame(update);
      else breathFrame=0;
    };
    breathFrame=requestAnimationFrame(update);
  }
  function breathStep(index=0){
    if (!breathActive) return;
    const steps=[
      {text:'Вдох',scale:1.35,glow:1.4,color:'#fff',duration:4000},
      {text:'Задержка',scale:1.2,glow:1.2,color:'#efd2a0',duration:7000},
      {text:'Выдох',scale:.85,glow:.6,color:'#8fb3a7',duration:8000}
    ];
    const step=steps[index];breathText.textContent=step.text;
    breathVisual.style.transform=reduce()?'scale(1)':`scale(${step.scale})`;
    breathVisual.style.borderColor=step.color;breathGlow.style.transform=reduce()?'scale(.75)':`scale(${step.glow})`;
    startBreathMeter(step.duration);
    breathTimer=setTimeout(()=>breathStep((index+1)%3),step.duration);
  }
  breathBtn.addEventListener('click',()=>{if(breathActive){stopBreathing();return}breathActive=true;breathBtn.textContent='Остановить';breathStep()});

  // Keep the original six-item selection and the 0 / 1–2 / 3–4 / 5–6 result logic.
  const selectedSymptoms=new Set(), inputs=[...document.querySelectorAll('.symptom-input')], summary=$('diagnostics-summary'), result=$('diagnostics-text');
  function updateDiagnostics(){
    const count=selectedSymptoms.size;
    summary.hidden=count===0;
    if(!count){result.textContent='';return}
    const word=count===1?'признак':count<=4?'признака':'признаков';
    const prefix=`Вы отметили ${count} ${word} из 6. `;
    const reflection=count<=2?'Возможно, вам хочется уделить больше внимания своему восстановлению и заметить, какие ситуации забирают энергию.':
      count<=4?'Несколько признаков могут быть поводом внимательнее прислушаться к себе. Попробуйте определить, что сейчас требует вашего внимания и какую поддержку вы хотели бы получить.':
      'Вы узнали себя во многих описаниях. Возможно, пришло время выделить пространство для себя, отдыха и разговора о том, что происходит. Если усталость или тревога сохраняются и мешают повседневной жизни, стоит обсудить их со специалистом.';
    result.textContent=prefix+reflection;
  }
  inputs.forEach(input=>input.addEventListener('change',()=>{
    if(input.checked) selectedSymptoms.add(input.value);else selectedSymptoms.delete(input.value);
    input.closest('.symptom-card').querySelector('.select-label').textContent=input.checked?'Выбрано':'Выбрать';
    updateDiagnostics();
  }));
  const messageDialog=$('message-dialog'), messageText=$('message-text'), messageWA=$('message-whatsapp'), messageStatus=$('message-status');
  const updateWhatsApp=()=>{messageWA.href='https://wa.me/79152920408?text='+encodeURIComponent(messageText.value)};
  function openMessage(text){messageText.value=text; messageStatus.textContent='';updateWhatsApp();messageDialog.showModal();}
  $('prepare-message').addEventListener('click',()=>openMessage('Михаил, здравствуйте! Хотел(а) бы записаться на стратегическую сессию.'));
  $('diagnostics-cta').addEventListener('click',()=>openMessage(`Михаил, здравствуйте! Прошёл(ла) исследование состояния на сайте. Выбрано признаков: ${selectedSymptoms.size}. Хотел(а) бы обсудить это на сессии.`));
  messageText.addEventListener('input',updateWhatsApp);messageDialog.querySelector('.close').addEventListener('click',()=>messageDialog.close());messageDialog.addEventListener('click',e=>{if(e.target===messageDialog)messageDialog.close()});
  async function copyText(text){
    try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true}}catch{}
    try{const item=document.createElement('textarea');item.value=text;item.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(item);item.select();const ok=document.execCommand('copy');item.remove();return ok}catch{return false}
  }
  $('copy-message').addEventListener('click',async()=>{const ok=await copyText(messageText.value);messageStatus.textContent=ok?'Сообщение скопировано.':'Не удалось скопировать. Выделите текст сообщения вручную.'});
  const copyStatus=$('copy-status');
  $('copy-number').addEventListener('click',async()=>{const ok=await copyText('+79152920408');copyStatus.textContent=ok?'Номер скопирован.':'Номер: +7 915 292-04-08'});
  $('max-link').addEventListener('click',async()=>{const ok=await copyText('+79152920408');copyStatus.textContent=ok?'Номер скопирован. Найдите Михаила по нему в MAX.':'Найдите Михаила в MAX по номеру +7 915 292-04-08.'});

  // SVG paths: the tangled threads open into separated, calm lines.
  const approach=document.querySelector('.approach-flow');
  const strands=[...approach.querySelectorAll('[data-release-strand]')];
  const tips=approach.querySelector('.release-tips');
  const motionButton=$('motion');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let inView=false, animationFrame=0, origin=0;
  const smooth=x=>x*x*(3-2*x);
  function paintRelease(progress){
    strands.forEach((path,j)=>{
      const v=(j-4)/4, points=[];
      for(let i=0;i<=80;i++){
        const t=i/80, env=Math.sin(Math.PI*t)**4, twist=(t-.5)*Math.PI*5.7+v*1.7;
        const x=34+t*292+(1-progress)*44*env*Math.sin(twist);
        const openY=115+v*48*Math.sin(Math.PI*t/2)+v*18*(1-t)+11*Math.sin(Math.PI*t+v*.55);
        const knotY=115+v*14+(33+Math.abs(v)*15)*env*Math.sin(twist+v*.9);
        const y=knotY*(1-progress)+openY*progress;
        points.push(x.toFixed(2)+' '+y.toFixed(2));
      }
      path.setAttribute('d','M'+points.join(' L'));
      const tip=tips.children[j];
      tip.setAttribute('cy',points[80].split(' ')[1]);
    });
    tips.style.opacity=String(.15+.65*progress);
  }
  function frame(now){
    if(!origin)origin=now;
    const phase=((now-origin)%11000)/11000;
    let progress=0;
    if(phase<.12)progress=0;
    else if(phase<.60)progress=smooth((phase-.12)/.48);
    else if(phase<.82)progress=1;
    else progress=1-smooth((phase-.82)/.18);
    paintRelease(progress);
    animationFrame=requestAnimationFrame(frame);
  }
  function syncMotion(){
    const active=inView&&!preference.matches&&motionButton.getAttribute('aria-pressed')==='true';
    approach.classList.toggle('motion-active',active);
    if(active&&!animationFrame){origin=0;animationFrame=requestAnimationFrame(frame)}
    if(!active){cancelAnimationFrame(animationFrame);animationFrame=0;origin=0;paintRelease(1)}
  }
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;syncMotion()},{threshold:.08}).observe(approach);
  new MutationObserver(syncMotion).observe(motionButton,{attributes:true,attributeFilter:['aria-pressed']});
  preference.addEventListener('change',syncMotion);
  syncMotion();
})();
