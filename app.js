const toggle=document.getElementById('motion'),label=document.getElementById('motion-label');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduced.matches;
function sync(){toggle.setAttribute('aria-pressed',String(playing));label.textContent='Анимация '+(playing?'вкл.':'выкл.')}
toggle.addEventListener('click',()=>{playing=!playing;sync()});reduced.addEventListener('change',e=>{playing=!e.matches;sync()});sync();
const dialog=document.getElementById('session');document.querySelectorAll('[data-session]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
