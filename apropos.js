(function(){
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$=s=>[...document.querySelectorAll(s)];
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  /* 1. Découpage du texte : data-split="words|chars", data-scrub (mots qui s'allument au scroll) */
  $$('[data-split]').forEach(el=>{
    const mode=el.dataset.split,txt=el.textContent.trim();let i=0;el.setAttribute('aria-label',txt.replace(/\|/g,' '));
    el.innerHTML=txt.split(/\s+/).map(w=>w==='|'?'<br>':mode==='chars'
      ?`<span class="w" aria-hidden="true">${[...w].map(ch=>`<span class="c" style="--i:${i++}">${ch}</span>`).join('')}</span>`
      :`<span class="w" aria-hidden="true"><span style="--i:${i++}">${w}</span></span>`).join(' ');
  });
  $$('[data-scrub]').forEach(el=>{
    el.setAttribute('aria-label',el.textContent.trim());
    el.innerHTML=el.textContent.trim().split(/\s+/).map(w=>`<span class="sw" aria-hidden="true">${w}</span>`).join(' ');
  });
  /* 2. Apparition à l'entrée dans l'écran + compteurs */
  const count=el=>{const to=+el.dataset.count,suf=el.dataset.suffix||'',t0=performance.now();
    const f=n=>{const p=clamp((n-t0)/1800,0,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f);};
  const reveal=el=>{if(el.classList.contains('in'))return;el.classList.add('in');if(el.dataset.count&&!rm)count(el);};
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
    reveal(e.target._rv||e.target);io.unobserve(e.target);}),{threshold:.15});
  const tb=document.querySelector('.topbar');
  if(tb){const t=()=>tb.classList.toggle('scrolled',scrollY>40);addEventListener('scroll',t,{passive:true});t();}
  let booted=false;
  const PEND='[data-split]:not(.in),[data-reveal]:not(.in),.clip:not(.in),[data-count]:not(.in),.tl-item:not(.in)';
  /* filet de sécurité : tout élément déjà visible à l'écran mais encore caché est révélé (au cas où l'observateur ne se déclenche pas) */
  const sweep=()=>{if(!booted)return;$$(PEND).forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0)reveal(el);});};
  const boot=()=>{if(booted)return;booted=true;
    $$('[data-split],[data-reveal],.clip,[data-count],.tl-item').forEach(el=>{
      if(rm){el.classList.add('in');if(el.dataset.count)el.textContent=el.dataset.count+(el.dataset.suffix||'');return;}
      const t=el.classList.contains('clip')&&el.parentElement?el.parentElement:el;   /* un élément rogné (clip-path) n'est pas toujours détecté : on observe son parent */
      if(t!==el)t._rv=el;io.observe(t);});
    [500,2500,6000,12000].forEach(ms=>setTimeout(sweep,ms));};
  /* si l'intro est en cours, on attend l'ouverture du « rideau » pour lancer les animations de la page */
  const ov=document.querySelector('.rgt-intro');
  if(ov&&!rm&&!ov.classList.contains('open')){
    new MutationObserver((m,o)=>{if(ov.classList.contains('open')){o.disconnect();setTimeout(boot,350)}}).observe(ov,{attributes:true,attributeFilter:['class']});
    new MutationObserver((m,o)=>{if(!ov.isConnected){o.disconnect();boot()}}).observe(document.documentElement,{childList:true});
    setTimeout(boot,9000);
  }else boot();
  if(rm)return;
  /* 3. Animations liées au scroll */
  const bar=document.querySelector('.ap-progress'),par=$$('[data-speed]'),scr=$$('[data-scrub]').map(el=>({el,w:[...el.querySelectorAll('.sw')]})),
        mq=$$('[data-marquee]'),rot=$$('[data-rot]'),draw=$$('[data-draw]');
  let tick=false;
  function frame(){tick=false;sweep();const y=scrollY,vh=innerHeight,h=document.documentElement.scrollHeight-vh;
    if(bar)bar.style.transform=`scaleX(${h>0?y/h:0})`;
    par.forEach(e=>{const r=e.parentElement.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;
      e.style.transform=`translate3d(0,${-(r.top+r.height/2-vh/2)*parseFloat(e.dataset.speed)}px,0)`;});
    scr.forEach(({el,w})=>{const r=el.getBoundingClientRect(),p=clamp((vh*.85-r.top)/(vh*.35+r.height),0,1),n=w.length;
      w.forEach((s,i)=>{s.style.opacity=.14+.86*clamp(p*n-i,0,1)});});
    mq.forEach(e=>{const s=parseFloat(e.dataset.marquee);e.style.transform=`translate3d(${-y*s-(s<0?2400:0)}px,0,0)`;});
    rot.forEach(e=>{const r=e.getBoundingClientRect(),t=clamp((vh-r.top)/(vh*.8),0,1),a=parseFloat(e.dataset.rot);
      e.style.transform=`translate3d(0,${(1-t)*80}px,0) rotate(${a*(1-t)}deg)`;e.style.opacity=.2+.8*t;});
    draw.forEach(e=>{const r=e.parentElement.getBoundingClientRect();e.style.transform=`scaleY(${clamp((vh*.6-r.top)/r.height,0,1)})`;});
  }
  const req=()=>{if(!tick){tick=true;requestAnimationFrame(frame)}};
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);frame();
})();
