/* 各深度的光线与悬浮颗粒是示意。插画随水体做小幅位移，原始实拍不参与动画。 */
function createOcean(el){
 const g=el.getContext('2d',{alpha:false}),{PI,sin,cos,min,max}=Math;
 let W=0,H=0,dpr=1,d=410.8,key='atolla',quiet=reduceMotion.matches;
 let t=0,last=0,stamp=0,dustOffset=0,paused=false,task=0;
 let moving=0,old=0,goal=d,started=0,objectAlpha=1;
 let pool=null,prevBand=null,px=.58,py=.5;
 let seed=2891001;
 const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
 const dust=Array.from({length:360},()=>[random(),random(),random(),random()]);
 const rays=Array.from({length:50},()=>[random(),random(),random(),random()]);
 const rocks=Array.from({length:82},()=>[random(),random(),random()]);
 const notWide=()=>W<=760;
 let artY=300,artHeight=260;
 // Read the actual text block after wrapping. The scale, illustration and
 // directory button can then share the space above the evidence panel.
 function measure(){
  if(!notWide())return;
  const top=el.getBoundingClientRect().top;
  const readTop=document.querySelector('#readout').getBoundingClientRect().top-top;
  const dialEnd=document.querySelector('.depthInfo').getBoundingClientRect().bottom-top;
  const start=dialEnd-14,end=readTop-28;
  artY=(start+end)/2;artHeight=max(85,end-start);
  el.parentNode.style.setProperty('--read-at',Math.round(H-readTop)+'px')
 }
 function resize(){
  const b=el.getBoundingClientRect();W=Math.max(1,Math.round(b.width));H=Math.max(1,Math.round(b.height));
  dpr=Math.min(devicePixelRatio||1,1.85,Math.max(1,2550/W));
  el.width=W*dpr;el.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
  prevBand=null;measure();draw()
 }
 function halo(c,x,y,r,cl){
    const gl=c.createRadialGradient(x,y,0,x,y,r);
    cl.forEach((v,i)=>gl.addColorStop(i/(cl.length-1),v));
    c.fillStyle=gl;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function surface(ctx,lum){
  const top=W*.57;
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(let [a,b,w,k]of rays){
    let x=(a*.87+.12)*W,dx=(x-top)*.69-H*.15,p=w*W*.124;
    let grad=ctx.createLinearGradient(0,0,0,H*(.51+k*.36));
    grad.addColorStop(0,'rgba(120,242,255,'+(.084*lum*b)+')');grad.addColorStop(1,'rgba(70,175,255,0)');
    ctx.fillStyle=grad;
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+p,0);ctx.lineTo(x+dx+p*2,H);ctx.lineTo(x+dx,H);ctx.closePath();ctx.fill()
  }
  ctx.restore()
 }
 function terrain(ctx,layer,color,offset){
   ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,H);
   for(let i=0;i<=162;i++){
     let x=i/162,h=.19+offset+.026*sin(x*28+layer)+.035*sin(x*24+layer*3)+.025*sin(x*72+layer*8)+rocks[i%82][layer%3]*.032;
     let dep=1-Math.pow(Math.max(0,1-Math.abs(x-.57)*1.7),1.21);
     ctx.lineTo(x*W,H*(1-h*dep-offset))
   }
   ctx.lineTo(W,H);ctx.closePath();ctx.fill()
 }
 function setting(){
  if(!pool)pool=art('',W,H);if(pool.width!==W||pool.height!==H){pool.width=W;pool.height=H}
  const c=pool.getContext('2d'),deep=Math.min(1,d/1050),lum=1-deep*.97,dawn=1-deep;
  let shade=c.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'rgb('+[4,Math.round(30+94*dawn),Math.round(56+104*dawn)]+')');
  shade.addColorStop(.46,'rgb('+[2,Math.round(16+37*dawn),Math.round(35+49*dawn)]+')');
  shade.addColorStop(1,'#010912');c.fillStyle=shade;c.fillRect(0,0,W,H);
  halo(c,.55*W,-.11*H,.74*H,['rgba(103,243,237,'+(.68*lum)+')','rgba(38,194,205,'+(.2*lum)+')','rgba(3,59,74,0)']);
  const small=notWide();
  halo(c,W*(small?.45:.62),small?.32*H:.467*H,min(W,H)*.66,['#18678455','#15437326','#18285600']);
  if(d<1100)surface(c,lum);
  if(d<200){
    for(let [a,b,u,v]of rays){
      c.strokeStyle='rgba(212,255,248,'+a*.16*(200-d)/200+')';c.lineWidth=2+v*2;
      c.beginPath();c.moveTo(b*W-200,120*u*u);c.bezierCurveTo(b*W-100,150*u*u,b*W-27,83*u*u,b*W+90,120*u*u);c.stroke()
    }
  }
  if(d>3250){
    c.save();c.globalAlpha=Math.min(1,(d-3250)/400);
    terrain(c,0,'#0a253ad6',.14);terrain(c,1,'#071e33de',.10);terrain(c,2,'#051423e0',.064);terrain(c,3,'#020e18',.018);
    c.restore()
  }
  let shadow=c.createLinearGradient(0,0,W,0);
  [[0,small?.12:.57],[.25,small?.04:.38],[.56,0],[.82,.02],[1,.45]].forEach(([p,a])=>shadow.addColorStop(p,'rgba(0,11,22,'+a+')'));
  c.fillStyle=shadow;c.fillRect(0,0,W,H);
  const edge=c.createLinearGradient(0,0,0,H);
  [[0,.28],[.15,.02],[.65,0],[.91,.33],[1,.8]].forEach(([p,a])=>edge.addColorStop(p,'rgba(0,8,19,'+a+')'));
  c.fillStyle=edge;c.fillRect(0,0,W,H)
 }
 function clouds(){
  const band=Math.round(min(d,1150)/22)+'-'+Math.round(cq(d-3200,0,520)/44);
  if(band!==prevBand){setting();prevBand=band}
  g.drawImage(pool,0,0,W,H);
  if(!quiet)halo(g,W*px,H*py,Math.min(W,H)*.33,['#429dcc10','#5cf2e600']);
 }
 function snow(front){
  for(let i=0;i<dust.length;i++){
   const [a,b,j,z]=dust[i];
   if(front!==(z>.9)||W<600&&i%2)continue;
   const u=sin(t*.29+j*40),v=sin(t*.42+j*66);
   let x=(a*(W+54)-25)+u*6*z;
   const y=((b+1+t*.012*(.05+z)+dustOffset*(.01+z))%1+1)%1*H;
   const b2=.18+.54*j+.14*v;
   g.globalAlpha=b2*.75;g.fillStyle=i%6?'#a2dbdf':'#6bffda';
   if(z>.9){
    const rr=(z-.88)*28;
    g.globalAlpha=b2*.23;g.beginPath();g.arc(x,y,rr,0,2*PI);g.fill()
   }else if(moving){
    g.fillRect(x,y,z*1.6+.3,z*(1+moving*13)+.6)
   }else{
    g.beginPath();g.arc(x,y,z*z*1.34+.36,0,2*PI);g.fill()
   }
  }
  g.globalAlpha=1
 }
 function creature(){
  if(!key||objectAlpha<=0)return;
  const small=notWide(),hi=small?H-392:H*.825;
  const horizontal=['barrel','eel','rattail','izu','snail'].includes(key);
  const S=small?min(W*(horizontal?.83:.98),artHeight*(horizontal?1.28:1.03)):min(W*(horizontal?.49:.554),hi*(key==='atolla'?.971:1.016),945);
  const x=W*(small?.433:.62),y=small?artY:H*.485;
  const bob=cos(t*.58)*.015;
  g.save();g.globalAlpha=objectAlpha;
  g.translate(x+(!quiet?sin(t*.51)*W*.004:0),y+(!quiet?S*bob:0));
  if(!quiet)g.rotate(sin(.4*t)*.023);
  if(key==='atolla'||key==='crossota'){
   // Detached sparks are environmental particles. Filaments trail from the bell.
   g.save();g.scale(S/640,S/640);if(key==='atolla'){g.translate(13,-33);g.rotate(-.2)}else{g.translate(0,-96);g.rotate(.11);g.scale(1.13,1.13)}
   for(let i=0;i<12;i++){
      const a=i*PI/11,q=key==='atolla',u=cos(a)*(q?150:82),v=q?-60:8;
      const s=40*sin(.61*t+i*12.3),l=105+67*cos(a*3+i)+i*2;
      g.beginPath();g.moveTo(u,v);
      g.bezierCurveTo(u+sin(t+i)*15,17,u*1.12+s*.7,l*.5,u*1.38+s,l);
      g.strokeStyle=q?'#fa926967':'#f0d4e999';g.lineWidth=.92;g.stroke()
   }
   g.restore()
  }
  g.drawImage(Life.sprite(key,1040),-S/2,-S/2,S,S);g.restore()
 }
 function draw(){
  if(!W||!H)return;
  clouds();snow(false);creature();snow(true)
 }
 function loop(now){
  task=0;if(document.hidden||paused)return;
  if(now-stamp>=32){
    const dt=cq((now-last)/1000,0,.06);last=stamp=now;
    if(!quiet)t+=dt;
    if(moving){
      const u=Math.min(1,(now-started)/725);
      const prev=d;d=old+(goal-old)*(1-Math.pow(1-u,3));
      dustOffset-=(d-prev)*.00065;
      moving=1-u;objectAlpha=Math.max(0,(u-.25)/.75);
      if(u===1){d=goal;moving=0;objectAlpha=1}
    }
    draw()
  }
  if(!quiet||moving)task=requestAnimationFrame(loop)
 }
 function launch(){
  if(task||document.hidden||paused)return;
  task=requestAnimationFrame(loop)
 }
 function look(next,actor,jump=false){
  goal=next;key=actor;measure();
  if(quiet||jump||Math.abs(d-next)<.5||paused){moving=0;objectAlpha=1;d=goal;draw()}
  else{old=d;started=performance.now();moving=1;objectAlpha=0}
  launch()
 }
 function stop(v){
   paused=v;
   if(paused){cancelAnimationFrame(task);task=0;moving=0;d=goal;objectAlpha=1}
   else{draw();launch()}
 }
 function motion(v){quiet=!v;if(quiet){moving=0;objectAlpha=1;d=goal;draw()}launch()}
 el.parentNode.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=el.getBoundingClientRect();px=(e.clientX-b.x)/W;py=(e.clientY-b.y)/H});
 new ResizeObserver(resize).observe(el.parentNode);
 const layout=new ResizeObserver(()=>{measure();if(quiet&&!paused)draw()});
 layout.observe(document.querySelector('#readout'));layout.observe(document.querySelector('.depthInfo'));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)launch()});
 resize();launch();
 return{look,stop,motion}
}
