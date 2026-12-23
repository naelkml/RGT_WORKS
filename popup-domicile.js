/* Pop-up « service à domicile » – à charger sur reparations.html
   Réglages : ONCE=true pour ne l'afficher qu'une fois par visite, DELAY = délai avant apparition (ms) */
(function(){
  const MESSAGE="Pour vous, RGT-WORKS, selon la distance, vous propose de récupérer votre véhicule à votre domicile et de le ramener à ce même point une fois les réparations faites.";
  const TITLE="Service à domicile";
  const ONCE=false,KEY='rgtDomicile',DELAY=500;
  if(ONCE){try{if(sessionStorage.getItem(KEY))return;}catch(e){}}

  const st=document.createElement('style');
  st.textContent=`
  .rgt-pop{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;padding:1rem;background:rgba(2,5,13,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:rgtPopBg .35s ease both}
  .rgt-pop-card{position:relative;width:min(92vw,480px);text-align:center;color:#fff;background:rgba(8,14,24,.94);border:1px solid rgba(255,255,255,.16);border-radius:2rem;padding:2.2rem 1.6rem 1.8rem;box-shadow:0 2rem 5rem rgba(0,0,0,.6),0 0 0 1px rgba(40,120,255,.15);animation:rgtPopIn .6s cubic-bezier(.16,1.2,.3,1) both;overflow:hidden}
  .rgt-pop-card::before{content:"";position:absolute;inset:-40% -20% auto;height:70%;background:radial-gradient(closest-side,rgba(40,120,255,.35),transparent);pointer-events:none}
  .rgt-pop-ico{position:relative;width:68px;height:68px;margin:0 auto 1.1rem;border-radius:50%;display:grid;place-items:center;font-size:1.9rem;color:#fff;background:linear-gradient(135deg,#1e6eff,#0a2f8f);animation:rgtPopIco .8s .25s cubic-bezier(.34,1.56,.64,1) both,rgtPopPulse 2.4s 1.1s ease-in-out infinite}
  .rgt-pop-title{position:relative;font:800 1.5rem Syne,sans-serif;margin:0 0 .7rem;animation:rgtPopUp .6s .3s ease both}
  .rgt-pop-msg{position:relative;font:300 1.05rem/1.6 Manrope,sans-serif;margin:0 0 1.6rem;opacity:.92;animation:rgtPopUp .6s .4s ease both}
  .rgt-pop-btn{position:relative;border:0;cursor:pointer;background:#fff;color:#000;border-radius:999px;padding:.85rem 2.6rem;font:800 1.05rem Syne,sans-serif;transition:transform .2s,background .2s;animation:rgtPopUp .6s .5s ease both}
  .rgt-pop-btn:hover{background:#e6e6e6;transform:scale(1.05)}
  .rgt-pop-btn:focus-visible{outline:3px solid #8cc4ff;outline-offset:3px}
  .rgt-pop.is-closing{animation:rgtPopBgOut .3s ease forwards}
  .rgt-pop.is-closing .rgt-pop-card{animation:rgtPopOut .3s ease forwards}
  @media(max-width:480px){.rgt-pop-card{padding:2rem 1.2rem 1.5rem}.rgt-pop-btn{width:100%}}
  @keyframes rgtPopBg{from{opacity:0}to{opacity:1}}
  @keyframes rgtPopBgOut{to{opacity:0}}
  @keyframes rgtPopIn{from{opacity:0;transform:translateY(50px) scale(.9)}to{opacity:1;transform:none}}
  @keyframes rgtPopOut{to{opacity:0;transform:translateY(24px) scale(.94)}}
  @keyframes rgtPopIco{from{opacity:0;transform:scale(0) rotate(-25deg)}to{opacity:1;transform:none}}
  @keyframes rgtPopUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  @keyframes rgtPopPulse{0%,100%{box-shadow:0 0 0 0 rgba(60,140,255,.5)}50%{box-shadow:0 0 0 14px rgba(60,140,255,0)}}
  @media(prefers-reduced-motion:reduce){.rgt-pop,.rgt-pop *,.rgt-pop-card{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}`;
  document.head.appendChild(st);

  let el,prev;
  function close(){
    if(!el||el.classList.contains('is-closing'))return;
    el.classList.add('is-closing');
    document.removeEventListener('keydown',onKey);
    setTimeout(()=>{el&&el.remove();el=null;document.documentElement.style.overflow='';if(prev&&prev.focus)prev.focus();},320);
  }
  function onKey(e){
    if(e.key==='Escape')close();
    if(e.key==='Tab'){e.preventDefault();el&&el.querySelector('.rgt-pop-btn').focus();}   /* le bouton est le seul élément actif */
  }
  function open(){
    prev=document.activeElement;
    el=document.createElement('div');
    el.className='rgt-pop';
    el.innerHTML=`<div class="rgt-pop-card" role="dialog" aria-modal="true" aria-labelledby="rgtPopTitle" aria-describedby="rgtPopMsg">
      <div class="rgt-pop-ico" aria-hidden="true"><i class="bi bi-car-front-fill"></i></div>
      <h2 class="rgt-pop-title" id="rgtPopTitle">${TITLE}</h2>
      <p class="rgt-pop-msg" id="rgtPopMsg">${MESSAGE}</p>
      <button type="button" class="rgt-pop-btn">Fermer</button></div>`;
    document.body.appendChild(el);
    document.documentElement.style.overflow='hidden';
    el.querySelector('.rgt-pop-btn').addEventListener('click',close);
    el.addEventListener('click',e=>{if(e.target===el)close();});
    document.addEventListener('keydown',onKey);
    el.querySelector('.rgt-pop-btn').focus({preventScroll:true});
    if(ONCE){try{sessionStorage.setItem(KEY,'1');}catch(e){}}
  }
  const go=()=>setTimeout(open,DELAY);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
