(function(){
  const LOGO='images/logo-detoure.png';  // logo détouré (PNG transparent)
  const DURATION=4200;                   // durée avant l'ouverture du "rideau" (ms)
  const force=/[?&]intro/.test(location.search);
  try{
    if(!force&&sessionStorage.getItem('rgtIntro'))return;     // une seule fois par visite
    sessionStorage.setItem('rgtIntro','1');
  }catch(e){}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;

  const el=document.createElement('div');
  el.className='rgt-intro';
  el.setAttribute('aria-hidden','true');
  el.innerHTML=`<canvas></canvas>
  <div class="rgt-stage">
    <div class="rgt-logo"><img class="rgt-glow" src="${LOGO}" alt=""><img class="rgt-main" src="${LOGO}" alt=""><div class="rgt-shine"></div></div>
    <p class="rgt-tag">Réparations · Import · Custom</p>
  </div>
  <div class="rgt-flash"></div>
  <button class="rgt-skip" type="button">Passer l'intro</button>`;
  document.documentElement.appendChild(el);
  document.documentElement.style.overflow='hidden';

  const cv=el.querySelector('canvas'),ctx=cv.getContext('2d');
  const dpr=Math.min(window.devicePixelRatio||1,2);
  let W,H;const size=()=>{W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr};
  size();addEventListener('resize',size);
  const mk=()=>({x:Math.random()*W,y:Math.random()*H,len:(70+Math.random()*260)*dpr,v:.6+Math.random()*1.4,w:(.6+Math.random()*1.8)*dpr,c:Math.random()<.25?'255,255,255':Math.random()<.5?'30,110,255':'90,170,255'});
  const lines=Array.from({length:90},mk);

  let started=false,closed=false,t0=0,last=0,raf;
  function frame(now){
    if(closed&&el.dataset.done)return;
    const t=(now-t0)/1000,dt=Math.min((now-last)/1000||.016,.05);last=now;
    const speed=t<1.3?3400:Math.max(180,3400*Math.exp(-(t-1.3)*2.4));   // frein progressif
    ctx.clearRect(0,0,W,H);
    for(const l of lines){
      const len=l.len*(.3+speed/3400);
      l.x+=l.v*speed*dpr*dt;
      if(l.x-len>W){Object.assign(l,mk());l.x=-Math.random()*W*.3}
      const g=ctx.createLinearGradient(l.x-len,0,l.x,0);
      g.addColorStop(0,`rgba(${l.c},0)`);g.addColorStop(1,`rgba(${l.c},.9)`);
      ctx.strokeStyle=g;ctx.lineWidth=l.w;ctx.beginPath();ctx.moveTo(l.x-len,l.y);ctx.lineTo(l.x,l.y);ctx.stroke();
    }
    raf=requestAnimationFrame(frame);
  }
  function open(){
    if(closed)return;closed=true;
    el.classList.add('open');
    document.documentElement.style.overflow='';
    setTimeout(()=>{el.dataset.done=1;cancelAnimationFrame(raf);el.remove()},1400);
  }
  function start(){
    if(started)return;started=true;
    const lg=el.querySelector('.rgt-logo'),sh=el.querySelector('.rgt-shine');
    if(main.naturalWidth)lg.style.aspectRatio=main.naturalWidth+'/'+main.naturalHeight;
    sh.style.webkitMaskImage=sh.style.maskImage='url("'+LOGO+'")';
    sh.style.webkitMaskSize=sh.style.maskSize='100% 100%';
    el.classList.add('go');t0=last=performance.now();
    raf=requestAnimationFrame(frame);
    setTimeout(open,DURATION);
  }
  const main=el.querySelector('.rgt-main');
  if(main.complete)start();else{main.onload=main.onerror=start;setTimeout(start,2000)}
  el.querySelector('.rgt-skip').addEventListener('click',open);
})();
