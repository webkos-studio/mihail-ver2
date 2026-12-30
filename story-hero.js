(() => {
'use strict';
const art=document.querySelector('.story-hero-art');
const hero=document.getElementById('home');
const canvas=document.getElementById('story-aura');
const reflection=document.getElementById('story-reflection');
const motionButton=document.getElementById('motion');
if(!art || !canvas || !reflection) return;
const ctx=canvas.getContext('2d'), lake=reflection.getContext('2d');
const layer=document.createElement('canvas'), pen=layer.getContext('2d');
if(!ctx || !lake || !pen) return;
const {sin,cos,PI}=Math, tau=PI*2;
const mix=(a,b,f)=>a+(b-a)*f;
const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const ring=0, release=0, reveal=0, unfolding=0, clarity=0, trust=0, invitation=0, personal=0;
const living={openness:0,alignment:0,lift:0};
let air=.61, time=0, lean=0, rise=0, pointerX=0,pointerY=0;
const motes=Array.from({length:1450},()=>({theta:Math.random()*tau,length:Math.random(),speed:.3+Math.random(),bright:Math.random()**3,gold:Math.random()>.57}));
function gradient(radius, stops) {
  const color = ctx.createRadialGradient(0,0,0,0,0,radius);
  stops.forEach(([at,value])=>color.addColorStop(at,value));
  ctx.fillStyle = color;
  ctx.fillRect(-radius,-radius,2*radius,2*radius);
}

function flare(x,y,size,color) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  gradient(1,[[0,'#fffde6'],[.07,color],[.25,color+'69'],[1,color+'00']]);
  ctx.scale(1.7,.06);
  gradient(1,[[0,'#fffae7'],[1,color+'00']]);
  ctx.restore();
}

// Each ribbon is a continuous sheet of fine threads folded around a sphere.
// Varying the phase across the sheet creates the bright caustics where threads meet.
const circle=Array.from({length:185},(_,i)=>{
  const angle=tau*i/184;
  return {x:cos(angle),y:sin(angle),c2:cos(2*angle),s2:sin(2*angle),
    c3:cos(3*angle),s3:sin(3*angle),c5:cos(5*angle),s5:sin(5*angle),
    c6:cos(6*angle),s6:sin(6*angle)};
});
function ribbon(t, offset, tilt, amplitude, span, color, density, bias) {
  pen.save();
  // Slow the oscillation around the dialogue without restarting its clock.
  // Time stays continuous at the entrance and exit of both new chapters.
  t -= trust*1.9*sin(t*.4);
  const samples = circle.length-1;
  // Rotate the planes towards a common current as the folds settle.
  const heading = mix(tilt,-.36+.19*(bias-.85)+.055*sin(t*.4+offset),clarity);
  pen.rotate(heading);

  const opening = sin(PI*release);
  const tiltX=cos(heading), tiltY=sin(heading);
  const phase = t*.24 + offset;
  const bend = .34*sin(t*.24+offset) + lean*.2;
  const cosPhase=cos(phase), sinPhase=sin(phase);
  for(let strand=0;strand<density;strand++){
    const u = strand/(density-1);
    const v = (u-.5)*span;
    const drift = phase + v*1.9;
    const f = cos(drift), g = sin(drift);
    const a = amplitude*(.48+.52*sin(u*PI));
    // Cache the phase terms per strand instead of evaluating 36k trig functions per sheet.
    const C=cos(v-phase), S=sin(v-phase);
    const B=cos(drift+bend), D=sin(drift+bend);
    const J=cos(drift+t*.32), K=sin(drift+t*.32);
    const L=cos(3*v-phase), M=sin(3*v-phase);
    const pullFactor=opening*(.14+.09*f);
    // Each strand keeps its identity. The inner folds spread into an open
    // volume, then shear into parallel flowing curves, with no second layer.
    const petalPhase=phase*.64+v*1.83;
    const P=cos(petalPhase), Q=sin(petalPhase);
    const breadth=.81+.12*f+.105*v;
    const streamPhase=t*.42+offset*.38+v*.49;
    const A=cos(streamPhase), E=sin(streamPhase);
    const lane=(offset-3.1)*.088+v*.255;
    const tide=t*.145+offset+v;
    const calmX=.89+.09*cos(tide)+v*.10, calmY=.76+.12*sin(tide)+v*.10;
    const spanX=.99+v*.195+.09*sin(drift);
    const wavePhase=t*.39+offset+v*1.2;
    const H=cos(wavePhase), N=sin(wavePhase);
    const letter=(offset-3.2)*.036;
    pen.beginPath();
    for(let i=0;i<=samples;i++){
      const {x,y,c2,s2,c3,s3,c5,s5,c6,s6}=circle[i];
      const wave=(s3*f+c3*g)*.38+(c2*C-s2*S)*.46+.16*(s5*cosPhase-c5*sinPhase);
      const r = bias + v*.135 + a*wave;
      const z = a*(y*f+x*g);
      const px = x*r + z*.32;
      const py = y*(r-.1) + a*.64*(s2*B+c2*D) + z*.45;
      // Fold the very same strand into a fine living rim. Reverse rotation
      // here only to anchor the peeling edge in the direction of travel.
      const contour = .966 + .062*(bias-.78) + v*.061
        + .024*(s3*J+c3*K) + .013*(c6*L-s6*M);
      const pull = pullFactor*(1-px*tiltX+py*tiltY);
      let X = mix(px,x*contour,ring) - pull*tiltX;
      let Y = mix(py,y*contour,ring) + pull*tiltY;
      if(unfolding){
        const edge=breadth+.154*(c3*P+s3*Q)+.085*(s2*f+c2*g);
        X = mix(X, x*edge+.095*(c2*g+s2*f), unfolding);
        Y = mix(Y, y*edge+.17*(s2*P+c2*Q)+.082*g, unfolding);
      }
      if(clarity){
        const flow=.24*(s2*A+c2*E)+.05*(s3*f+c3*g);
        X = mix(X, x*(1.015+.072*g+.047*v)+.072*y, clarity);
        Y = mix(Y, lane + y*(.32+.068*f+.11*v) + flow, clarity);
      }
      // Same paths and samples: slower interlocking curves, then widening folds.
      if(trust){
        X=mix(X, x*calmX+.104*(s2*H+c2*N),trust);
        Y=mix(Y, y*calmY+.11*(s2*f+c2*g)+.042*g,trust);
      }
      if(invitation){
        X=mix(X,x*spanX+.105*(c2*f-s2*g),invitation);
        Y=mix(Y,y*(.66+.18*f+.145*v)+.25*(s2*H+c2*N)+letter,invitation);
      }
      if(personal){
        const envelope=1+living.openness*v*.14;
        X=mix(X,(px*(1-living.alignment)+living.alignment*x)*envelope,personal);
        Y=mix(Y,mix(py,.46*y+.32*(s2*A+c2*E)+lane,living.alignment)+living.lift*x*.21,personal);
      }
      if(i===0) pen.moveTo(X,Y);
      else pen.lineTo(X,Y);
    }
    pen.globalAlpha = (.12+.34*Math.pow(sin(PI*u),2))*(1-.68*ring);
    pen.strokeStyle = color;
    pen.lineWidth = strand%12===0 ? .0034 : .00165;
    pen.stroke();
  }
  pen.restore();
}

function threads(t) {
  const s = layer.width/2.65;
  pen.setTransform(s,0,0,s,layer.width/2,layer.height/2);
  pen.clearRect(-1.4,-1.4,2.8,2.8);
  pen.globalCompositeOperation = 'lighter';
  pen.lineJoin = 'round';
  const sea = pen.createLinearGradient(-1,-.8,.85,.85);
  sea.addColorStop(0,'#ffe9b1');
  sea.addColorStop(.28,'#65ffe3');
  sea.addColorStop(.64,'#23b8ba');
  sea.addColorStop(1,'#ffdb81');
  const silk = pen.createLinearGradient(-.7,.7,.8,-.4);
  silk.addColorStop(0,'#ffb44c');
  silk.addColorStop(.25,'#ffe2a6');
  silk.addColorStop(.49,'#5ed9c1');
  silk.addColorStop(1,'#54f4e3');
  ribbon(t,1.3,-.48+lean*.14,.38,1.25,sea,56,.79);
  ribbon(t,4.4,.84+rise*.14,.42,1.45,silk,50,.76);
  ribbon(t,2.7,.3,.22,1.5,sea,48,.94);
  ribbon(t,5.6,-.65,.17,.96,silk,32,.98);
}

// Paint in a radius-one coordinate space, then sample the light in strips
// to let the water follow the same motion and intensity as the sphere.
function draw() {
  const t = time;
  const radius = canvas.width/4;
  const scale = mix(.74+air*.31,1,ring);
  ctx.setTransform(radius,0,0,radius,2*radius,2*radius);
  ctx.clearRect(-2,-2,4,4);
  ctx.globalCompositeOperation='lighter';
  ctx.save();
  ctx.translate(lean*.045*(1-ring),rise*.035*(1-ring));
  ctx.scale(scale,scale);
  ctx.globalAlpha=1-.96*ring;
  gradient(1.85,[[0,'#07505a44'],[.39,'#0ebfa744'],[.53,'#21978145'],[.68,'#32a89816'],[1,'#118c7300']]);
  gradient(1.1,[[0,'#022c3600'],[.56,'#03455138'],[.79,'#80ffe644'],[.87,'#79ffdc16'],[1,'#55ffe900']]);
  if(invitation){
    ctx.globalAlpha=invitation*.92;
    gradient(1.86,[[0,'#ffb44c76'],[.47,'#ffe2a654'],[.79,'#ffb44c26'],[1,'#ffb44c00']]);
  }
  threads(t);
  const extent = 2.65;
  ctx.save();
  ctx.rotate(.09*sin(t*.35));
  ctx.globalAlpha=.6*(1-ring);
  ctx.filter='blur('+Math.round(radius*.042)+'px)';
  ctx.drawImage(layer,-extent/2,-extent/2,extent,extent);
  ctx.filter='none';
  ctx.globalAlpha=.95-ring*.21;
  ctx.drawImage(layer,-extent/2,-extent/2,extent,extent);
  ctx.restore();
  // Light tracing the outer surface
  for(let i=0;i<5;i++){
    ctx.globalAlpha=1-ring;
    ctx.beginPath();
    const r = .97 + i*.027;
    ctx.ellipse(0,0,r,r-.04*sin(i+t*.4),t*.12+i,0,tau);
    ctx.strokeStyle=i===1?'#ffe6a581':'#a6f9d948';
    ctx.lineWidth=i===1?.003:.0018;
    ctx.stroke();
  }
  for(const m of motes){
    const a=m.theta+t*.068*m.speed;
    const r=m.length<.6 ? 1 + .091*sin(a*4+t*m.speed)*m.length : .22+(m.length-.6)*3.98;
    const size=.0012+.0042*m.bright;
    ctx.fillStyle=m.gold?'#ffcd79':'#9dffe7';
    ctx.globalAlpha=(1-.91*ring)*(.28+.7*m.bright)*(.65+.35*sin(t*m.speed*2+m.theta*7));
    ctx.beginPath();
    ctx.arc(cos(a)*r,sin(a)*r,size,0,tau);
    ctx.fill();
  }
  ctx.globalAlpha=(1-ring)**3;
  for(const [angle,color,size] of [[2.55,'#ffb44a',.23],[-.8,'#a1ffe7',.18],[.99,'#ffcc6d',.13]]){
    const a=angle+.22*sin(t*.28+angle);
    flare(.99*cos(a),.99*sin(a),size,color);
  }
  ctx.restore();
  // While the portrait is dissolving, leave the original photograph
  // free of additive light, including the highlights of the departing strands.
  if (reveal>0) {
    ctx.save();
    ctx.globalCompositeOperation='destination-out';
    ctx.globalAlpha=ramp(reveal,0,.42);
    ctx.beginPath();
    ctx.arc(0,0,.907,0,tau);
    ctx.fill();
    ctx.restore();
  }
  reflect(t,scale);
}

function reflect(t,scale) {
  const w = reflection.width, h = reflection.height;
  lake.clearRect(0,0,w,h);
  const middle = canvas.width/2;
  for(let y=0;y<h;y+=2){
    const depth=y/h;
    const wave=sin(y*4.17+t*1.4)+cos(y*.71-t);
    const sample=middle*(1.46-depth*.44+.034*wave);
    const jitter=wave*w*(.011+.032*depth);
    lake.globalAlpha=(.11+.095*wave+.038*sin(12*y+t))*(1-depth)**1.5*scale;
    lake.drawImage(canvas,0,sample,canvas.width,2,jitter-w*.09,y,w*1.18,2);
  }
}


const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-aspect-ratio:1/1)');
let raf=0,last=0,needsLayout=true,visible=true;
const enabled=()=>!reduced.matches&&motionButton.getAttribute('aria-pressed')==='true';
function measure(){
  const w=art.clientWidth,h=art.clientHeight;
  if(!w||!h)return;
  let diameter,x,y;
  if(mobile.matches){
    const space=hero.querySelector('.hero-art-space');
    const available=Math.max(40,space.offsetHeight);
    diameter=Math.min(w*.65,h*.35,available*.83,465);
    x=w*.5;
    // Use layout offsets, not the scroll-translated copy.
    y=hero.querySelector('.hero-content').offsetTop+space.offsetTop+available/2;
    y=Math.min(h*.68,Math.max(h*.31,y));
  } else {
    diameter=Math.min(w*.36,h*.56,610);
    x=w*.733;y=h*.49;
    const heading=hero.querySelector('.hero-copy h1');
    const range=document.createRange();range.selectNodeContents(heading);
    const rects=[...range.getClientRects()];
    const edge=Math.max(...rects.map(r=>r.right),w*.48)-art.getBoundingClientRect().left;
    x=Math.min(w*.755,Math.max(x,edge+diameter*.58));
    diameter=Math.max(100,Math.min(diameter,(x-edge-12)/.65));
  }
  art.style.setProperty('--aura-x',x+'px');art.style.setProperty('--aura-y',y+'px');
  art.style.setProperty('--aura-diameter',diameter+'px');
  const size=Math.max(160,Math.min(1400,Math.round(diameter*2*Math.min(devicePixelRatio,2))));
  if(canvas.width!==size){canvas.width=canvas.height=size;layer.width=layer.height=Math.round(size*.67);reflection.width=Math.round(size*.83);}
  reflection.height=Math.max(48,Math.min(380,Math.round(h*.26*1.5)));
  needsLayout=false;
}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function tick(now){
  raf=0;
  if(document.hidden)return;
  if(needsLayout)measure();
  const animated=enabled();
  const dt=last?Math.min(64,now-last):16;
  last=now;
  if(animated){time+=dt/1000;const response=1-Math.exp(-dt/530);lean+=(pointerX-lean)*response;rise+=(pointerY-rise)*response;air=.61+.052*sin(time*.77);}
  draw();
  if(animated&&visible&&parseFloat(hero.style.getPropertyValue('--hero-fade')||'0')<.999)schedule();
}
function invalidate(){needsLayout=true;last=0;schedule()}
addEventListener('resize',invalidate,{passive:true});
addEventListener('scroll',()=>{if(enabled()&&parseFloat(hero.style.getPropertyValue('--hero-fade')||'0')<.999)schedule()},{passive:true});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){pointerX=(e.clientX/innerWidth-.5)*.8;pointerY=(e.clientY/innerHeight-.5)*.8}},{passive:true});
new MutationObserver(()=>{last=0;schedule()}).observe(motionButton,{attributes:true,attributeFilter:['aria-pressed']});
reduced.addEventListener('change',()=>{last=0;schedule()});
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){last=0;schedule()}}).observe(hero);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)schedule()});
if(document.fonts)document.fonts.ready.then(invalidate);
invalidate();
})();
