/* Fonds dynamiques RGT Works – usage : <script src="fond-dynamique.js" data-style="route"></script>
   Styles : route · etincelles · reseau · vagues · tunnel · vitesse
   Styles sobres : brume · reflet · points · courbes · showroom
   Interactif : aurore (nappes bleues qui réagissent au curseur, au clic et au toucher) */
(function(){
const rnd=(a,b)=>a+Math.random()*(b-a);
const base=(c,top,bot)=>{const g=c.ctx.createLinearGradient(0,0,0,c.H);g.addColorStop(0,top);g.addColorStop(1,bot);c.ctx.fillStyle=g;c.ctx.fillRect(0,0,c.W,c.H)};
const S={};

/* 1. Route de nuit : lampadaires bleus et lignes qui défilent */
S.route=c=>{let off=0;const N=16,M=7;return{draw(t,dt){
  const {ctx,W,H,dpr}=c,hY=H*.42,cx=W*(.5+(c.mouse.x-.5)*.08);off+=dt*.45;
  let g=ctx.createLinearGradient(0,0,0,hY);g.addColorStop(0,'#01030a');g.addColorStop(1,'#0b2a7a');ctx.fillStyle=g;ctx.fillRect(0,0,W,hY);
  g=ctx.createLinearGradient(0,hY,0,H);g.addColorStop(0,'#0a1330');g.addColorStop(1,'#020409');ctx.fillStyle=g;ctx.fillRect(0,hY,W,H-hY);
  g=ctx.createRadialGradient(cx,hY,0,cx,hY,W*.55);g.addColorStop(0,'rgba(80,150,255,.75)');g.addColorStop(1,'rgba(80,150,255,0)');ctx.fillStyle=g;ctx.fillRect(0,hY-W*.3,W,W*.6);
  ctx.strokeStyle='rgba(120,180,255,.7)';ctx.lineWidth=2*dpr;ctx.beginPath();
  ctx.moveTo(cx,hY);ctx.lineTo(cx-W*.6,H);ctx.moveTo(cx,hY);ctx.lineTo(cx+W*.6,H);ctx.stroke();
  for(let j=0;j<M;j++){const p=((j+off*M/N)%M)/M,s=p*p;if(s<.002)continue;
    for(const d of[-1,1]){const x=cx+d*W*.78*s,yb=hY+(H-hY)*s,yt=yb-H*.5*s;
      ctx.strokeStyle=`rgba(120,160,255,${.5*s+.1})`;ctx.lineWidth=Math.max(1,3*s*dpr);ctx.beginPath();ctx.moveTo(x,yb);ctx.lineTo(x,yt);ctx.stroke();
      const r=(3+26*s)*dpr,gg=ctx.createRadialGradient(x,yt,0,x,yt,r*3);gg.addColorStop(0,'rgba(220,235,255,1)');gg.addColorStop(.25,'rgba(90,160,255,.7)');gg.addColorStop(1,'rgba(40,100,255,0)');
      ctx.fillStyle=gg;ctx.fillRect(x-r*3,yt-r*3,r*6,r*6);}}
  for(let i=0;i<N;i++){const z0=(i+off)%N,p0=z0/N,p1=(z0+.45)/N,s0=p0*p0,s1=p1*p1;
    const y0=hY+(H-hY)*s0,y1=hY+(H-hY)*s1,w0=W*.025*s0,w1=W*.025*s1;
    ctx.fillStyle=`rgba(255,255,255,${Math.min(1,.15+s0*1.2)})`;ctx.beginPath();
    ctx.moveTo(cx-w0,y0);ctx.lineTo(cx+w0,y0);ctx.lineTo(cx+w1,y1);ctx.lineTo(cx-w1,y1);ctx.closePath();ctx.fill();}
}}};

/* 2. Étincelles d'atelier */
S.etincelles=c=>{const P=[];let acc=0;
  const emit=(x,y,n,sp)=>{for(let i=0;i<n&&P.length<800;i++){const a=-Math.PI/2+rnd(-sp,sp),v=rnd(250,900)*c.dpr;
    P.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0,max:rnd(.8,2),w:rnd(.6,2)*c.dpr,hot:Math.random()<.3});}};
  return{draw(t,dt){const {ctx,W,H,dpr}=c;base(c,'#02050d','#06143a');
    const g=ctx.createRadialGradient(W/2,H,0,W/2,H,H*.9);g.addColorStop(0,'rgba(40,110,255,.5)');g.addColorStop(1,'rgba(40,110,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    acc+=dt*(c.mobile?60:110);const n=acc|0;acc-=n;emit(W*(.5+Math.sin(t*.6)*.25),H*1.02,n,.9);
    if(c.mouse.on)emit(c.mouse.x*W,c.mouse.y*H,3,Math.PI);
    ctx.globalCompositeOperation='lighter';
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.life+=dt;if(p.life>p.max||p.y>H*1.2){P.splice(i,1);continue}
      p.px=p.x;p.py=p.y;p.vy+=900*dpr*dt;p.vx*=.995;p.x+=p.vx*dt;p.y+=p.vy*dt;
      const a=1-p.life/p.max;ctx.strokeStyle=p.hot?`rgba(255,255,255,${a})`:`rgba(70,150,255,${a})`;ctx.lineWidth=p.w;
      ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();}
    ctx.globalCompositeOperation='source-over';}};};

/* 3. Réseau de particules (réagit au curseur / au doigt) */
S.reseau=c=>{const n=c.mobile?38:80,L=140*c.dpr;
  const N=Array.from({length:n},()=>({x:rnd(0,c.W),y:rnd(0,c.H),vx:rnd(-1,1)*20*c.dpr,vy:rnd(-1,1)*20*c.dpr,r:rnd(1,2.4)*c.dpr}));
  return{draw(t,dt){const {ctx,W,H,dpr}=c;base(c,'#02050d','#071a4d');
    const mx=c.mouse.x*W,my=c.mouse.y*H;
    for(const p of N){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      if(c.mouse.on){const dx=mx-p.x,dy=my-p.y,d=Math.hypot(dx,dy);if(d<L*2&&d>1){p.x+=dx/d*30*dpr*dt;p.y+=dy/d*30*dpr*dt;}}}
    ctx.lineWidth=dpr;
    for(let i=0;i<n;i++){const a=N[i];
      for(let j=i+1;j<n;j++){const b=N[j],d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<L){ctx.strokeStyle=`rgba(80,150,255,${(1-d/L)*.6})`;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
      if(c.mouse.on){const d=Math.hypot(a.x-mx,a.y-my);if(d<L*1.6){ctx.strokeStyle=`rgba(200,225,255,${(1-d/(L*1.6))*.8})`;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mx,my);ctx.stroke();}}}
    ctx.fillStyle='rgba(190,220,255,.95)';
    for(const p of N){ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();}}};};

/* 4. Vagues néon */
S.vagues=c=>({draw(t){const {ctx,W,H,dpr}=c;base(c,'#02050d','#071a4d');const my=c.mouse.y-.5;
  for(let k=0;k<7;k++){const yb=H*(.3+k*.07),amp=H*(.06+.02*k)*(1+my*.6),f=(.002+k*.0004)/dpr;
    for(let pass=0;pass<2;pass++){ctx.beginPath();
      for(let x=0;x<=W;x+=10*dpr){const y=yb+Math.sin(x*f+t*(.6+k*.12)+k)*amp+Math.sin(x*f*2.3-t*.8)*amp*.35;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}
      ctx.strokeStyle=pass?'rgba(180,215,255,.55)':'rgba(40,110,255,.16)';ctx.lineWidth=(pass?1.5:7)*dpr;ctx.stroke();}}}});

/* 5. Tunnel (entrée de garage) */
S.tunnel=c=>{let off=0;return{draw(t,dt){const {ctx,W,H,dpr}=c;off+=dt*.5;
  const cx=W*(.5+(c.mouse.x-.5)*.1),cy=H*(.5+(c.mouse.y-.5)*.1);
  ctx.fillStyle='#01030a';ctx.fillRect(0,0,W,H);
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.6);g.addColorStop(0,'rgba(60,130,255,.55)');g.addColorStop(.35,'rgba(15,50,160,.25)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(80,140,255,.15)';ctx.lineWidth=dpr;ctx.beginPath();
  for(const [x,y] of[[0,0],[W,0],[0,H],[W,H]]){ctx.moveTo(cx,cy);ctx.lineTo(x,y);}ctx.stroke();
  const N=14;
  for(let i=0;i<N;i++){const z=((i+off)%N)/N,s=Math.pow(z,2.4)*1.7+.02,w=W*s,h=H*s*.9;
    ctx.strokeStyle=`rgba(110,170,255,${Math.min(1,z*3)*(1-z*.6)})`;ctx.lineWidth=(1+z*5)*dpr;ctx.strokeRect(cx-w/2,cy-h/2,w,h);}
}}};

/* 6. Vitesse : maintiens le clic ou le doigt pour accélérer */
S.vitesse=c=>{const mk=()=>({x:rnd(0,c.W),y:rnd(0,c.H),len:rnd(60,300)*c.dpr,v:rnd(.6,2),w:rnd(.6,2)*c.dpr,col:Math.random()<.25?'255,255,255':Math.random()<.5?'30,110,255':'90,170,255'});
  const L=Array.from({length:c.mobile?70:130},mk);let boost=0;
  return{draw(t,dt){const {ctx,W,H}=c;base(c,'#02050d','#071a4d');
    const g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*.6);g.addColorStop(0,'rgba(30,90,255,.35)');g.addColorStop(1,'rgba(30,90,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    boost+=((c.mouse.down?1:0)-boost)*Math.min(1,dt*3);const speed=(600+boost*3600)*c.dpr;
    for(const l of L){const len=l.len*(.4+boost*1.4);l.x+=l.v*speed*dt;
      if(l.x-len>W){Object.assign(l,mk());l.x=-Math.random()*W*.2;}
      const gr=ctx.createLinearGradient(l.x-len,0,l.x,0);gr.addColorStop(0,`rgba(${l.col},0)`);gr.addColorStop(1,`rgba(${l.col},.9)`);
      ctx.strokeStyle=gr;ctx.lineWidth=l.w;ctx.beginPath();ctx.moveTo(l.x-len,l.y);ctx.lineTo(l.x,l.y);ctx.stroke();}}};};

/* ===== Fonds sobres (grain + vignettage) ===== */
let _tile;
const grainTile=()=>{if(_tile)return _tile;const t=document.createElement('canvas');t.width=t.height=160;
  const x=t.getContext('2d'),d=x.createImageData(160,160);
  for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=Math.random()*255;}
  x.putImageData(d,0,0);return _tile=t;};
const finish=(c,vig,grain)=>{const {ctx,W,H}=c;
  const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${vig})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  try{if(!c._pat)c._pat=ctx.createPattern(grainTile(),'repeat');ctx.globalAlpha=grain;ctx.fillStyle=c._pat;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}catch(e){}};

/* 7. Brume bleue : nappes de couleur très lentes */
S.brume=c=>{const B=[
  {fx:.11,fy:.09,px:0,py:1,ax:.32,ay:.25,r:.55,col:'20,70,190',a:.5},
  {fx:.07,fy:.13,px:2,py:0,ax:.35,ay:.30,r:.50,col:'10,40,130',a:.6},
  {fx:.09,fy:.06,px:4,py:3,ax:.30,ay:.22,r:.45,col:'40,110,230',a:.25},
  {fx:.05,fy:.10,px:1,py:5,ax:.38,ay:.28,r:.60,col:'8,25,90',a:.7}];
  return{draw(t){const {ctx,W,H}=c;ctx.fillStyle='#02050c';ctx.fillRect(0,0,W,H);
    const R=Math.max(W,H),mx=(c.mouse.x-.5)*.04*W,my=(c.mouse.y-.5)*.04*H;
    for(const b of B){const x=W*(.5+b.ax*Math.sin(t*b.fx*2+b.px))+mx,y=H*(.5+b.ay*Math.sin(t*b.fy*2+b.py))+my,r=R*b.r;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${b.col},${b.a})`);g.addColorStop(1,`rgba(${b.col},0)`);
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
    finish(c,.6,.045);}};};

/* 8. Reflet de carrosserie : une bande de lumière qui glisse lentement */
S.reflet=c=>({draw(t){const {ctx,W,H}=c;
  let g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#030711');g.addColorStop(1,'#0a1530');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const ang=-.35,dx=Math.cos(ang),dy=Math.sin(ang),L=Math.abs(W*dx)+Math.abs(H*dy),cx=W/2,cy=H/2;
  const x0=cx-dx*L,y0=cy-dy*L,x1=cx+dx*L,y1=cy+dy*L;
  const u=(t/18)%1,p=.15+u*.7+(c.mouse.x-.5)*.06,env=Math.sin(Math.PI*u);
  const k=v=>Math.min(1,Math.max(0,v));
  const band=(pp,w,a)=>{const gg=ctx.createLinearGradient(x0,y0,x1,y1);
    gg.addColorStop(k(pp-w),'rgba(140,185,255,0)');gg.addColorStop(k(pp),`rgba(150,195,255,${a*env})`);gg.addColorStop(k(pp+w),'rgba(140,185,255,0)');
    ctx.fillStyle=gg;ctx.fillRect(0,0,W,H);};
  band(p,.12,.15);band(p-.1,.025,.09);
  const gl=ctx.createRadialGradient(0,0,0,0,0,W*.7);gl.addColorStop(0,'rgba(40,100,230,.16)');gl.addColorStop(1,'rgba(40,100,230,0)');ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);
  finish(c,.5,.05);}});

/* 9. Grille de points : un halo suit le curseur (ou se promène seul) */
S.points=c=>{const sp=(c.mobile?30:36)*c.dpr;let sx=c.W/2,sy=c.H/2;
  return{draw(t,dt){const {ctx,W,H,dpr}=c;
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#03070f');g.addColorStop(1,'#071126');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const tx=c.mouse.on?c.mouse.x*W:W*(.5+.3*Math.sin(t*.25)),ty=c.mouse.on?c.mouse.y*H:H*(.5+.25*Math.sin(t*.19+1));
    const k=Math.min(1,dt*3);sx+=(tx-sx)*k;sy+=(ty-sy)*k;const R=Math.min(W,H)*.45;
    const gl=ctx.createRadialGradient(sx,sy,0,sx,sy,R);gl.addColorStop(0,'rgba(40,100,230,.22)');gl.addColorStop(1,'rgba(40,100,230,0)');ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);
    for(let y=sp/2;y<H;y+=sp)for(let x=sp/2;x<W;x+=sp){const d=Math.hypot(x-sx,y-sy),f=Math.max(0,1-d/R),a=.1+f*f*.8,r=(1+f*1.8)*dpr*.7;
      ctx.fillStyle=`rgba(150,190,255,${a})`;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();}
    finish(c,.5,.04);}};};

/* 10. Courbes de carrosserie : rubans de fines lignes qui ondulent */
S.courbes=c=>{const K=16;return{draw(t){const {ctx,W,H,dpr}=c;
  let g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#02050c');g.addColorStop(1,'#08142e');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const lg=ctx.createLinearGradient(0,0,W,0);lg.addColorStop(0,'rgba(150,195,255,0)');lg.addColorStop(.25,'rgba(150,195,255,.55)');lg.addColorStop(.75,'rgba(120,170,255,.55)');lg.addColorStop(1,'rgba(120,170,255,0)');
  ctx.strokeStyle=lg;ctx.lineWidth=dpr;const cy=H*(.5+(c.mouse.y-.5)*.1),gap=H*.016;
  for(let k=0;k<K;k++){const o=k-(K-1)/2;ctx.globalAlpha=.25+.55*(1-Math.abs(o)/(K/2));ctx.beginPath();
    for(let x=0;x<=W+8*dpr;x+=8*dpr){const u=x/W;
      const y=cy+H*.14*Math.sin(u*5.5+t*.18)+H*.05*Math.sin(u*11-t*.12)+o*gap*(1+.9*Math.sin(u*6.5-t*.15+1.2));
      x?ctx.lineTo(x,y):ctx.moveTo(x,y);}
    ctx.stroke();}
  ctx.globalAlpha=1;finish(c,.55,.045);}};};

/* 11. Showroom : faisceau de projecteur, sol réfléchissant, poussières en suspension */
S.showroom=c=>{const M=Array.from({length:c.mobile?18:36},()=>({u:rnd(-1,1),y:rnd(0,1),s:rnd(.01,.03),r:rnd(.6,1.6),a:rnd(.15,.45),ph:rnd(0,6)}));
  return{draw(t,dt){const {ctx,W,H,dpr}=c;
    let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#02040a');g.addColorStop(.62,'#050b1a');g.addColorStop(.62,'#07122a');g.addColorStop(1,'#030612');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const cx=W*(.5+.035*Math.sin(t*.22)+(c.mouse.x-.5)*.05),fy=H*.62;
    for(let i=0;i<3;i++){const w0=W*(.05+i*.03),w1=W*(.28+i*.12);
      const bg=ctx.createLinearGradient(0,0,0,fy);bg.addColorStop(0,`rgba(150,195,255,${.13-i*.03})`);bg.addColorStop(1,'rgba(150,195,255,0)');
      ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(cx-w0,0);ctx.lineTo(cx+w0,0);ctx.lineTo(cx+w1,fy);ctx.lineTo(cx-w1,fy);ctx.closePath();ctx.fill();}
    ctx.save();ctx.translate(cx,fy+H*.07);ctx.scale(1,.28);const R=W*.38;
    const fg=ctx.createRadialGradient(0,0,0,0,0,R);fg.addColorStop(0,'rgba(120,170,255,.38)');fg.addColorStop(.5,'rgba(50,100,220,.16)');fg.addColorStop(1,'rgba(50,100,220,0)');
    ctx.fillStyle=fg;ctx.beginPath();ctx.arc(0,0,R,0,6.283);ctx.fill();ctx.restore();
    const hl=ctx.createLinearGradient(0,0,W,0);hl.addColorStop(0,'rgba(120,170,255,0)');hl.addColorStop(.5,'rgba(120,170,255,.25)');hl.addColorStop(1,'rgba(120,170,255,0)');
    ctx.fillStyle=hl;ctx.fillRect(0,fy,W,Math.max(1,dpr));
    for(const m of M){m.y-=m.s*dt;if(m.y<0)m.y=1;const w=W*(.05+.23*m.y),x=cx+m.u*w+Math.sin(t*.4+m.ph)*6*dpr,y=m.y*fy;
      ctx.fillStyle=`rgba(190,215,255,${m.a*Math.sin(Math.PI*m.y)})`;ctx.beginPath();ctx.arc(x,y,m.r*dpr,0,6.283);ctx.fill();}
    finish(c,.55,.045);}};};

/* 12. Aurore interactive : mêmes nappes bleues que le fond CSS, mais elles réagissent au curseur / au doigt.
   - bouger : les nappes se laissent attirer et une lueur suit le pointeur
   - clic / toucher : onde de lumière qui repousse les nappes (elles reviennent en rebondissant)
   - maintenir : les nappes se rassemblent autour du pointeur */
S.aurore=c=>{
  const B=[{x:.2,y:.3,r:.6,col:'20,90,255',a:.55,fx:.07,fy:.09,ph:0,k:.30},
           {x:.8,y:.7,r:.5,col:'0,160,255',a:.35,fx:.09,fy:.06,ph:2,k:.22},
           {x:.5,y:1.0,r:.7,col:'10,40,140',a:.6,fx:.05,fy:.08,ph:4,k:.12}];
  B.forEach(b=>{b.px=0;b.py=0;b.vx=0;b.vy=0;});
  const Rp=[];let gx=c.W/2,gy=c.H/2,gi=0,gd=0;
  return{draw(t,dt){const {ctx,W,H,dpr}=c,S0=Math.max(W,H);
    ctx.fillStyle='#02050d';ctx.fillRect(0,0,W,H);
    const mx=c.mouse.x*W,my=c.mouse.y*H,on=c.mouse.on,down=c.mouse.down;
    for(const k of c.clicks.splice(0)){Rp.push({x:k.x*W,y:k.y*H,t:0});
      for(const b of B){const dx=W*b.x+b.px-k.x*W,dy=H*b.y+b.py-k.y*H,d=Math.hypot(dx,dy)||1,imp=1100*dpr/(1+d/(S0*.4));
        b.vx+=dx/d*imp;b.vy+=dy/d*imp;}}
    ctx.globalCompositeOperation='lighter';
    for(const b of B){const bx=W*b.x,by=H*b.y;
      const ix=Math.sin(t*b.fx*2+b.ph)*W*.08,iy=Math.cos(t*b.fy*2+b.ph)*H*.08,pull=on?b.k*(down?2.4:1):0;
      const tx=ix+(mx-bx)*pull,ty=iy+(my-by)*pull;
      b.vx+=((tx-b.px)*14-b.vx*4.2)*dt;b.vy+=((ty-b.py)*14-b.vy*4.2)*dt;b.px+=b.vx*dt;b.py+=b.vy*dt;
      const x=bx+b.px,y=by+b.py,r=S0*b.r*.9,g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,`rgba(${b.col},${b.a})`);g.addColorStop(1,`rgba(${b.col},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
    gx+=(mx-gx)*Math.min(1,dt*6);gy+=(my-gy)*Math.min(1,dt*6);
    gi+=((on?1:0)-gi)*Math.min(1,dt*4);gd+=((down?1:0)-gd)*Math.min(1,dt*5);
    if(gi>.01){const r=S0*(.2+gd*.1),g=ctx.createRadialGradient(gx,gy,0,gx,gy,r);
      g.addColorStop(0,`rgba(90,180,255,${.45*gi*(1+gd*.5)})`);g.addColorStop(1,'rgba(90,180,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      const r2=S0*.05,g2=ctx.createRadialGradient(gx,gy,0,gx,gy,r2);g2.addColorStop(0,`rgba(200,230,255,${.4*gi})`);g2.addColorStop(1,'rgba(200,230,255,0)');ctx.fillStyle=g2;ctx.fillRect(0,0,W,H);}
    for(let i=Rp.length-1;i>=0;i--){const p=Rp[i];p.t+=dt;const q=p.t/1.6;if(q>=1){Rp.splice(i,1);continue}
      const r=Math.pow(q,.6)*S0*.55,a=Math.pow(1-q,2),g=ctx.createRadialGradient(p.x,p.y,r*.8,p.x,p.y,r*1.04);
      g.addColorStop(0,'rgba(120,190,255,0)');g.addColorStop(.85,`rgba(130,195,255,${.3*a})`);g.addColorStop(1,'rgba(120,190,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      const f=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*.7);f.addColorStop(0,`rgba(80,160,255,${.28*a})`);f.addColorStop(1,'rgba(80,160,255,0)');ctx.fillStyle=f;ctx.fillRect(0,0,W,H);}
    ctx.globalCompositeOperation='source-over';
    finish(c,.45,.035);}};};

function mount(cv,name,opts){
  opts=opts||{};if(!S[name])name='route';
  const ctx=cv.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,2);
  const c={ctx,dpr,W:1,H:1,mouse:{x:.5,y:.5,on:false,down:false},clicks:[],mobile:innerWidth<700};
  let inst,raf=0,last=0,t=0,vis=true,alive=true;
  const size=()=>{const r=cv.getBoundingClientRect();c.W=cv.width=Math.max(1,Math.round(r.width*dpr));c.H=cv.height=Math.max(1,Math.round(r.height*dpr));inst=S[name](c);};
  size();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){inst.draw(2,.016);return{stop(){}}}
  const loop=now=>{if(!alive)return;raf=requestAnimationFrame(loop);
    if(!vis||document.hidden){last=0;return}
    const dt=last?Math.min((now-last)/1000,.05):.016;last=now;t+=dt;inst.draw(t,dt);};
  const pm=e=>{const r=cv.getBoundingClientRect();
    c.mouse.x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));c.mouse.y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
    c.mouse.on=opts.fixed||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);};
  const pd=e=>{pm(e);c.mouse.down=c.mouse.on;if(c.mouse.on){c.clicks.push({x:c.mouse.x,y:c.mouse.y});if(c.clicks.length>20)c.clicks.shift();}},
    pu=e=>{c.mouse.down=false;if(e&&e.pointerType==='touch')c.mouse.on=false;};
  addEventListener('pointermove',pm,{passive:true});addEventListener('pointerdown',pd,{passive:true});
  addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
  if(window.ResizeObserver)new ResizeObserver(size).observe(cv);else addEventListener('resize',size);
  if(window.IntersectionObserver)new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(cv);
  raf=requestAnimationFrame(loop);
  return{stop(){alive=false;cancelAnimationFrame(raf);}};
}
window.RGTBg={styles:Object.keys(S),mount};

const me=document.currentScript;
if(me&&me.dataset.style&&me.dataset.style!=='none'){
  const go=()=>{const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
    cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
    document.body.appendChild(cv);mount(cv,me.dataset.style,{fixed:true});};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
}
})();
