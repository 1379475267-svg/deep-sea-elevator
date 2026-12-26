/* 深海电梯 · 原创观察插画。每张图由曲线、纹路、透明组织和柔光构成。 */
const Life=(()=>{
 const PI=Math.PI, TAU=2*PI,{sin,cos,pow}=Math;
 const rgba=(r,g,b,a)=>'rgba('+[r,g,b,a].join(',')+')';
 const ice='#c2f9ff',dim='#153652';
 const mem=new Map();
 function sprite(k,size=840){
  const tag=k+'@'+size;if(mem.has(tag))return mem.get(tag);
  const el=art('',size,size),c=el.getContext('2d');
  c.translate(size/2,size/2);c.scale(size/640,size/640);c.lineJoin=c.lineCap='round';
  let n=16823+k.length*555;
  const rnd=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,rand=(a,b)=>a+rnd()*(b-a);
  const sea='#5ce6eb',light='#f3ffff',cool='#5a91b7',gold='#f9c56b',warm='#ff8159',ruby='#a12d4f',soft='#f5c48c';
  function stops(g,cs){cs.forEach((e,i)=>g.addColorStop(i/(cs.length-1),e));return g}
  function lin(x,y,a,b,...cs){return stops(c.createLinearGradient(x,y,a,b),cs)}
  function rad(x,y,r,...cs){return stops(c.createRadialGradient(x,y,0,x,y,r),cs)}
  function finish(col,l,w){if(col){c.fillStyle=col;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=w||1;c.stroke()}}
  function ell(x,y,rx,ry,col,l,w,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);finish(col,l,w)}
  function stroke(s,col,width=1){c.beginPath();s();finish(null,col,width)}
  function P(path,col,l,w=1){const p=new Path2D(path);if(col){c.fillStyle=col;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}}
  function L(x,y,u,v,col,w){stroke(()=>{c.moveTo(x,y);c.lineTo(u,v)},col,w)}
  function Q(x,y,a,b,u,v,col,w){stroke(()=>{c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v)},col,w)}
  function B(x,y,a,b,d,e,u,v,col,w){stroke(()=>{c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v)},col,w)}
  function at(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
  function clip(path,f){c.save();c.clip(new Path2D(path));f();c.restore()}
  function gl(x,y,r,col){c.save();c.globalCompositeOperation='lighter';ell(x,y,r,r,rad(x,y,r,col,col.slice(0,7)+'00'));c.restore()}
  function glint(x,y,s,col=ice){gl(x,y,s*4,col+'45');ell(x,y,s,s,col)}
  function dots(x,y,u,v,num,col,r=1.7){for(let j=0;j<num;j++){const s=rand(.22,r);ell(rand(x,u),rand(y,v),s,s,col)}}
  function eye(x,y,s,color='#eae6c6'){
   ell(x,y,s*1.15,s*1.18,rad(x-s*.5,y-s*.8,s*2,color,'#4b7587','#050914'),color,.9);
   ell(x,y,s*.87,s*.88,rad(x+s*.4,y+s*.83,s*1.2,'#187398','#061629','#020712'),'#052738',1.45);
   ell(x-s*.15,y,s*.6,s*.63,'#01030c');
   ell(x-s*.22,y-s*.44,s*.34,s*.15,'#e9fdffce',null,1,-.5);
   glint(x+s*.43,y-s*.26,s*.105);Q(x-s*.4,y+s*.76,x+s*.01,y+s*.87,x+s*.37,y+s*.71,color,s*.049)
  }
  function crown(){
   at(13,-33,-.2,1,()=>{
    gl(-12,-67,210,'#ff645022');gl(12,-96,170,'#ffbb772a');
    // A long trailing tentacle, followed by the shorter marginal ones.
    const long='M-88 -71C-195 -44 -79 80 -189 93S-193 229 -146 260Q-131 285 -199 290';
    P(long,null,'#ff9b624d',5);P(long,null,'#ffd592',1.2);
    for(let i=0;i<28;i++){
      const a=i*TAU/28,x=149*cos(a),y=-68+50*sin(a),u=x*rand(.99,1.65),v=rand(50,222)-Math.abs(x)*.31;
      const p=[x,y,x+rand(-45,45),y+130,u+rand(-62,62),v-46,u,v];
      B(...p,lin(x,y,u,v,'#ff683c9f','#f994645e','#dc658009'),rand(2,6));
      B(...p,lin(x,y,u,v,'#ffd68d','#ff9669a6','#fb98a959'),rand(.55,1.65));
      if(i%2)glint(u,v,1.2,'#ffcc92');
    }
    for(let j=0;j<22;j++){
      const x=rand(-90,110),t=rand(.68,1.32);
      B(x,-50,x*.3,15,x*2,61*t,x*.94,116*t,lin(0,-50,0,140,'#ff704088','#fd4d4320'),rand(.5,3));
    }
    ell(0,-72,161,56,rad(-14,-88,176,'#ffae6338','#ce24335c','#5414376f'),'#ff7d6a87',2);
    for(let i=0;i<32;i++){
      const a=TAU*i/32,x=155*cos(a),y=-68+50*sin(a);
      if(sin(a)<0)ell(x,y,18,14,'#b9293d9c','#ffbb7b96',1.4,a)
    }
    const bell='M-148 -89C-136 -145 -80 -187 -4 -184C68 -188 124 -147 148 -89C116 -49 -83 -49 -148 -89Z';
    P(bell,lin(0,-193,8,-62,'#fff2afef','#fa955eeb','#ec433cde','#a0153ee9','#530f3596'),'#ffc584',2);
    clip(bell,()=>{
      gl(-34,-165,120,'#ffbe735e');dots(-150,-181,150,-74,2000,'#ffedaa35',1.45);
      for(let j=0;j<42;j++){
        const a=TAU*j/42,x=153*cos(a),y=-91+20*sin(a);
        B(x,y,x*.78,-110,x*.88,-178,10*cos(a),-173, j%3?'#ffd39761':'#9e0f2c66',rand(.72,3))
      }
      for(let i=-6;i<=6;i++){
        const x=i*20;
        ell(x,-122+Math.abs(i)*4,9,24,lin(x,-147,x,-94,'#ffd58f77','#fe582cb6','#ffd08800'),null,0,i*.115)
      }
    });
    Q(-127,-132,-86,-186,-10,-182,'#fff7c8d0',3);
    // Umbrella groove
    c.beginPath();c.ellipse(0,-91,146,32,0,0,PI);finish(null,'#700f2dd0',10);
    c.beginPath();c.ellipse(0,-94,146,32,0,0,PI);finish(null,'#ffd793da',2);
    gl(-84,-141,50,'#ffc05a44');
    for(let i=0;i<=22;i++){
      const a=i*PI/22,x=157*cos(a),y=-80+55*sin(a),dx=16*cos(a),dy=25+sin(a)*9;
      const col=lin(x,y-28,x,y+25,'#ffbf75a1','#f8432cde','#a32136ea','#ff8b3bbe');
      c.beginPath();c.moveTo(x*.86-12,y-dy+2);
      c.quadraticCurveTo(x-26,y+22,x+dx*.55,y+16);
      c.quadraticCurveTo(x+22,y+7,x*.86+12,y-dy+2);c.closePath();finish(col,'#ff9751b5',1.6);
      Q(x*.86-4,y-dy+7,x-9,y+7,x+3,y+9,'#ffd2949f',2.1);
      if(i%2===0)glint(x,y+15,1.8,'#ffd989')
    }
    for(let j=0;j<140;j++){const t=rand(0,PI),x=133*cos(t),y=-93+34*sin(t);ell(x,y+rand(-1,4),rnd()*1.7,1.1,'#ffdf9bc0')}
    for(let i=0;i<7;i++){
      const x=(i-3)*33;
      B(x,-27,x+45,90,x-54,112,x+42,220-i*6,lin(0,-27,0,214,'#ffbc7b9a','#e7643733','#ffad6844'),.81)
    }
   })
  }
  function medusa(long){
   at(0,long?-96:10,long?.11:-.1,long?1.13:1,()=>{
    const radius=long?83:110;
    gl(0,-32,195,long?'#ffaa4237':'#7fdaff1b');
    for(let i=0;i<(long?28:76);i++){
     const t=TAU*i/(long?28:76),x=cos(t)*radius,y=sin(t)*radius*.31;
     const dir=Math.sign(x),u=long?x*rand(1,2.61):x*rand(1.94,2.44);
     const v=long?rand(122,291)-Math.abs(x)*.51:y*3.2+rand(-23,25);
     let args=long?[x,y,x+dir*rand(-25,40),y+110,u+rand(-22,22),v-75,u,v]:[x,y,x*1.7,y*1.1-sin(t)*21,u+dir*34,v-70*Math.sign(y),u,v];
     B(...args,lin(x,y,u,v,long?'#ffbcd494':'#88caff88',long?'#e4e6feee':'#fffdebcc','#fff8d54a'),long?rand(1,2.7):rand(.55,1.9));
     if(i%2===0)glint(u,v,long?1.21:.84,long?'#ffc7ed':'#d5f6ff')
    }
    const x=radius;
    let p='M-'+x+' 0C-'+x+' -126 '+x+' -128 '+x+' 0Q0 56 -'+x+' 0Z';
    P(p,lin(0,-105,0,32,'#f3e5c9ac','#dffbfd25','#f1ad6b29','#fbe4975e'),long?'#ffb589':'#ccdfe1',2);
    clip(p,()=>{dots(-x,-87,x,35,1200,'#ffd8894a',1.44);
     for(let j=-3;j<=3;j++){let xx=j*radius*.26;
       Q(xx,8,xx*1.3,-53,xx*.55,-93,long?'#9f182aac':'#ffe88683',long?6:2);
       if(j%2){gl(xx,-40,32,'#ffbb3195');ell(xx,-33,9,26,rad(xx,-52,49,'#ffefab','#f4b443','#dd3c2340'),gold,1,j*.13)}
     }
    });
    ell(0,0,radius,24,'#c47e5624','#ffe6aa87',1.5);
    for(let j=0;j<42;j++){let t=TAU*j/42;L(cos(t)*radius*.61,14*sin(t)-10,cos(t)*radius,24*sin(t),'#ffeab997',.96)}
    gl(-33,-82,19,'#fff9ce89')
   })
  }
  function barrel(){
   at(-4,2,.01,1,()=>{
    const fin=lin(-289,0,-145,0,'#c7f7ff3c','#396d8caf','#163945');
    P('M-149 -27Q-229 -57 -269 -91Q-255 10 -292 81L-154 39M-119 -42Q-160 -103 -190 -72L-165 -22M-89 56L-195 106L-156 30Z',fin,'#a2e7f89d',1.2);
    for(let i=-10;i<=10;i++)Q(-153,i*2,-231,i*6,-276-i*1.2,i*7.8,'#d5fcff89',.8);
    const p='M-209 -5Q-133 -38 -95 -51Q67 -102 166 -50L247 9Q254 57 171 74C39 112 -104 55 -203 24Z';
    P(p,lin(0,-81,0,100,'#67bbd6','#173f5d','#193449','#0f222f','#183d58','#6bc0c8'),'#9fd5e4ae',2);
    clip(p,()=>{for(let i=0;i<19;i++){let y=-71+i*8;Q(-203,8,y-25,y,89,y,'#6991b14d',1.4)}
     dots(-198,-61,385,94,1900,'#b7f4fa4e');gl(-40,-49,46,'#34689f55')});
    const cap='M62 18C59 -15 57 -98 136 -112C211 -122 263 -66 252 11C200 -29 124 3 62 18Z';
    P(cap,lin(66,-60,240,7,'#bfeaf678','#78d6e04a','#519f7799','#3c855785'),'#b9f5ffff',2.5);
    clip(cap,()=>{
     for(let i=0;i<2;i++){
       const x=115+i*51;
       at(x,-52,-.15,.86,()=>{
       P('M-24 -17L-22 37Q-5 69 24 39L24 -18Z',lin(-25,1,25,1,'#1b4e3a','#84c847','#6a9e20','#214e2a'),'#c4ff8496',1.6);
       ell(0,-18,24,16,rad(-4,-28,31,'#eaf5b3','#85ca2d','#234f2d'),'#c4ff85',2);
       gl(-6,-30,42,'#a5fe4066');ell(-9,-23,7,4,'#efffd2')
       })
     }
     dots(48,-127,263,-20,240,'#edf8ee70');
     Q(62,-62,119,-153,211,-97,'#dcfbffcd',4)
    });
    ell(221,-12,10,7,'#142b33','#9be6bc',1.4);Q(244,24,226,27,217,21,'#0a1621',5);
    Q(111,29,130,60,174,67,'#86cac4',2);
    P('M75 15Q-32 -6 -119 89Q28 103 75 15Z',lin(66,24,-108,82,'#366980','#a3cfe94d'),'#9acbd4af',1.2);
    for(let i=0;i<13;i++)Q(68,21,6,22+i*6,-100+i*7,82,'#b2eeff87',.92);
   })
  }
  function octo(kind){
   const dumb=kind==='dumbo',cas=kind==='casper',vamp=kind==='vampire';
   const high=cas?'#fbffff':dumb?'#fff0c8':'#ffb278',low=cas?'#5d82b4':dumb?'#c65352':'#500f29',mid=cas?'#c5dafa':dumb?'#f89a72':'#a3333c',deep=cas?'#294568':dumb?'#884050':'#2a1029';
   at(0,cas?8:0,vamp?-.44:dumb?-.12:.08,1,()=>{
    gl(13,-50,232,cas?'#bbcdff29':dumb?'#ffc68822':'#ff472726');
    if(!cas){
     for(let i of [-1,1]){
      c.save();c.scale(i,1);
      const wing=dumb?'M52 -105C111 -179 210 -228 212 -157C205 -89 146 -66 77 -54Z':'M21 -174C89 -223 145 -179 107 -131Q83 -86 64 -89Z';
      P(wing,lin(90,-158,142,-62,high,mid,low),high,1.4);
      clip(wing,()=>{for(let j=0;j<12;j++)Q(81,-96,148,-74-j*7,211,-94-j*8,'#ffedd883',1.45);dots(56,-200,212,-60,340,mid+'8b')});
      c.restore()
     }
    }
    if(vamp){
      B(34,34,291,10,35,267,184,222,'#ff968ca1',1.7);B(-32,-11,-306,-160,-250,133,-293,164,'#ffc28d',1.24)
    }
    for(let j=-4;j<4;j++){
      const x=j*24+12,u=j*55+28,v=145+36*cos(j*2.82)-Math.abs(j)*9;
      const p=[x,24,x*1.5,114,u*.9,v+86,u,v];
      B(...p,deep,36);B(...p,lin(x,20,u,v,high,low,mid),28);
      Q(u,v,u+7*sin(j*3),v-12,u+12,v-14,mid,9); Q(u+12,v-14,u+17,v-18,u+20,v-21,high,3)
    }
    const p=cas?'M-101 -34C-136 -190 34 -238 114 -155C174 -61 119 30 77 65Q-25 95 -97 35Z':'M-113 -33C-129 -223 116 -265 119 -32Q106 75 -3 51Q-93 77 -113 -33Z';
    if(!cas){
      let web='M-111 -21Q-136 98 -226 143Q-165 186 -135 146Q-98 240 -63 168Q8 261 58 172Q119 244 155 145Q204 192 238 139Q134 96 109 -33Z';
      P(web,lin(0,-33,0,212,mid,low,deep,mid),mid,2);
      clip(web,()=>{for(let j=-19;j<=19;j++){
       const x=j*12;Q(x*.36,2,x*.56,101,x,200-x*x*.0014,j%7?high+'50':mid,j%7?1.2:6);
      }dots(-210,32,204,241,1380,high+'4d')})
    }
    P(p,rad(-12,-129,212,high,mid,low,deep),high+'bd',2);
    clip(p,()=>{dots(-130,-189,155,70,4250,'#ffe1cc36');dots(-150,-176,143,43,970,deep+'33',2.4);gl(4,-129,77,high+'8a')});
    for(let j=-2;j<=2;j++){
      let x=30*j,u=50*j+5,v=cas?48-6*j*j:121-8*j*j;
      if(!cas)B(x,7,x*1.35,53,u*.72,v-24,u,v,lin(0,0,0,137,low,mid,low),13);
      B(x,4,x*1.35,53,u*.72,v-24,u,v,high+'77',2);
      for(let b=0;b<10;b++){let t=b/10;ell(x*(1-t)+u*t+7,33+(v-28)*t,2.8,3.9,high+'cf',mid,.6,-j*.22)}
    }
    if(cas){
      eye(-78,-34,15);Q(-110,12,-90,20,-81,3,high,2)
    }else{
      eye(-89,-24,vamp?29:20,vamp?'#ff9181':high);
      eye(94,-25,vamp?25:19,vamp?'#ff9181':high)
    }
   })
  }
  function fish(kind){
    const eel=kind==='eel',rat=kind==='rattail';
    const tint=eel?'#6e9cbe':rat?'#8ab7cb':kind==='izu'?'#edbebb':'#efa6ab';
    const pale=eel?'#b3d5ff':rat?'#e4e6d0':'#fff3e7';
    function one(){
     const s=eel?'M-276 14Q-248 -22 -177 -22C-53 -16 36 79 151 22Q215 -13 272 -94Q252 -20 172 33C62 112 -63 56 -151 32Q-197 22 -244 26Z':
     rat?'M-275 -8Q-188 -88 -64 -66C45 -47 119 -3 242 29L278 53L237 48Q60 46 -52 61C-146 92 -239 55 -275 -8Z':
     'M-258 7C-261 -72 -169 -110 -68 -83C34 -53 169 7 247 -30Q290 -22 251 7C159 67 33 21 -63 76C-136 116 -250 88 -258 7Z';
     if(!eel){
        const fin=rat?'M-112 -61L-106 -139L-56 -65Q40 -69 262 32L247 42L132 40L-62 68Q-5 123 256 53L226 45Z':
         'M-122 -76C-22 -138 141 -9 230 -48Q280 -67 267 -12C272 42 176 87 -30 82Q-52 84 -87 57Z';
        P(fin,lin(98,-91,39,116,tint+'97',pale+'4d',tint+'77'),pale+'a6',1.4);
        clip(fin,()=>{for(let i=-160;i<283;i+=6)L(i,0,i+46,i%12?-151:119,pale+'99',1.15)})
     }
     P(s,lin(-10,-87,-8,104,pale,tint,rat?'#2c485a':eel?'#142843':'#c27e90',tint,pale),pale+'d1',1.5);
     clip(s,()=>{
       dots(-270,-99,257,104,2800,'#fffbec5d',2.16);
       for(let i=0;i<69;i++){
        const x=-32+i*4.3;Q(x,-70,x-27,5,x+27,91,pale+'43',rand(.55,1.61))
       }
       gl(-191,-56,93,pale+'84')
     });
     let x=eel?-224:rat?-203:-189,y=eel?-2:rat?-20:-38;
     eye(x,y,eel?9:rat?24:12,pale);
     Q(-253,15,-222,34,-184,15,'#172032cc',3);
     Q(-155,-21,-97,8,-146,eel?29:63,'#2535499c',3);
     if(!eel){
       let flap=rat?'M-98 0Q-7 3 85 104Q-36 98 -98 0Z':'M-123 -2C-19 -77 81 50 15 114Q-73 142 -123 -2Z';
       P(flap,lin(-113,-33,17,114,tint+'d6','#e6ddcd77',tint+'69'),pale+'c7',1.6);
       clip(flap,()=>{for(let a=0;a<23;a++)Q(-125,0,-17,20-30*sin(a/3),96,12*a-86,pale+'b4',1.6)});
       if(rat)Q(-216,38,-205,75,-235,89,tint,2.4)
     }
    }
    if(eel){at(10,-100,-.29,.82,one);at(-3,14,.09,1.03,one);at(20,121,-.29,.6,one)}
    else at(0,0,kind==='snail'?-.16:.07,1,one)
  }
  function cucumber(){
    at(10,39,-.08,1,()=>{
     gl(17,0,214,'#fdb52314');
     const s='M-174 -15C-132 -56 18 15 195 -62Q263 -59 235 -9Q177 75 -112 104C-202 121 -210 25 -174 -15Z';
     for(let a=-6;a<8;a++){
       const x=a*20;
       Q(x,57,x-6,70-a*6,x+14,125-6*a-38*(a/7)**2,'#c3923c',11)
     }
     P(s,lin(0,-46,8,121,'#c47a17','#efc11c','#ffd64d','#a1641a','#4a362a'),'#fdf5b981',1.8);
     clip(s,()=>{
       for(let i=0;i<34;i++){let x=i*13-152;Q(x,-35,x+42,8,x+10,92,'#fceea442',1.1)}
       Q(-168,57,39,54,228,-27,'#fff8b6bd',4);
       dots(-184,-66,224,105,3900,'#ad601445',1.51);
     });
     P('M-157 20Q-115 -139 -276 -191Q-279 -202 -248 -201C-82 -188 -53 -113 -74 11Q-100 47 -157 20',lin(-242,-200,-79,9,'#a75b1b','#ffe63c','#dfa91b','#ffcb1e'),'#fff0a791',1.6);
     Q(-266,-197,-99,-166,-125,10,'#ffeb9d8c',2.2);
     for(let j=0;j<14;j++){const t=j*.2-.75;ell(225+23*cos(t),-28+48*sin(t),18,8,j%2?'#aa4632':'#7e391d','#efa955',.9,t)}
    })
  }
  function amphipod(big){
   at(0,-24,big?.16:-.26,.89,()=>{
     const coral=big?'#ef956e':'#9ea7b8',hi=big?'#ffedd8':'#dcfdff';
     gl(26,-42,224,coral+'27');
     for(let j=0;j<2;j++){
       B(-134,-22,-214,-119,-255,-56,-295,-218+j*159,hi,1.95);
       B(-121,-7,-182,42,-212,9,-269,112-j*92,coral,1.8)
     }
     // Segmented arched carapace with overlapping tergites
     function pos(a){return [153*sin(a),159-259*cos(a)]}
     for(let i=0;i<11;i++){
       const a=-1.01+i*.24,[x,y]=pos(a);
       const dir=i<5?-1:1;
       for(let j=0;j<2;j++){
         const hx=x+dir*(65-i*3)+j*5,hy=y+rand(57,135),ex=x+dir*rand(52,119),ey=y+rand(125,185)-Math.max(0,i-7)*30;
         L(x,y,hx,hy,coral,10-i*.47);L(x+1,y,hx+1,hy,hi,1.7);
         L(hx,hy,ex,ey,coral,5-i*.23);L(hx-1,hy,ex-1,ey,hi,1.5);
         Q(ex,ey,ex-dir*48,ey+23,ex-dir*64,ey+29,hi,1.4);
         for(let k=0;k<10;k++)L(hx+(ex-hx)*k/10,hy+(ey-hy)*k/10,hx+(ex-hx)*k/10+dir*19,hy+(ey-hy)*k/10-4,hi+'9c',.8)
       }
     }
     for(let i=12;i>=0;i--){
       const a=-1.02+i*.21,[x,y]=pos(a);
       at(x,y,a*1.14,1.31-i*.061,()=>{
        const s='M-21 -52Q58 -54 49 -9Q39 33 -4 62Q-22 67 -30 47Q-43 -37 -21 -52Z';
        P(s,lin(-32,-54,35,28,'#f4fdff',coral,hi+'a1',coral+'d3','#384668db'),hi+'b6',1.5);
        clip(s,()=>{dots(-32,-56,49,68,348,hi+'8f',1.1);for(let k=0;k<6;k++)Q(-29,-49+k*5,21,-49+k*5,44,-19+k*6,'#fff8de87',1)});
        Q(-13,-44,34,-44,39,-14,hi,1.9)
       })
     }
     ell(-143,-5,49,57,rad(-148,-53,89,hi,coral,'#27364a'),hi,1.8,.17);
     Q(-168,9,-173,49,-147,61,hi,3);
     for(let j=0;j<7;j++)Q(162,175,rand(100,200),221,79+16*j,217+9*j,hi+'ad',2);
   })
  }
  if(k==='atolla')crown();
  if(k==='cosmic'||k==='crossota')medusa(k==='crossota');
  if(k==='barrel')barrel();
  if(['dumbo','casper','vampire'].includes(k))octo(k);
  if(['snail','izu','eel','rattail'].includes(k))fish(k);
  if(k==='gummy')cucumber();
  if(k==='amph'||k==='giant')amphipod(k==='giant');
  if(mem.size>36)mem.delete(mem.keys().next().value);
  mem.set(tag,el);return el
 }
 function draw(el,k,size=260){
   el.width=el.height=size;el.getContext('2d').drawImage(sprite(k,size),0,0)
 }
 return {sprite,draw}
})();
