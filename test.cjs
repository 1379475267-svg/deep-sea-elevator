// 独立 HTML 离线验收。node test.cjs [文件路径] [验收目录]
'use strict';
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||path.join(__dirname,'深海电梯.html')),url=pathToFileURL(file).href;
const out=process.argv[3]?path.resolve(process.argv[3]):fs.mkdtempSync(path.join(os.tmpdir(),'deep-route-'));
fs.mkdirSync(out,{recursive:true});
const result={project:'深海电梯',network:'offline',browser:null,tests:[],errors:[]};
const ok=s=>{result.tests.push(s);console.log('✓',s)};
const number=x=>Number(x.replaceAll(',',''));
const meters=[410.8,582.6,733,830.7,1004.7,1480,1868.7,2429.6,3000,3083,3700,4290,5100,6000,6979,8143,8336,9450,10897];
const targets=[[.42,.20],[.51,.46],[.81,.46],[.48,.47]];
async function test(b,w,h,full=false){
 const c=await b.newContext({viewport:{width:w,height:h},offline:true,hasTouch:w<800,acceptDownloads:true,deviceScaleFactor:1});
 const p=await c.newPage();p.setDefaultTimeout(5500);
 p.on('pageerror',e=>result.errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push('unexpected network '+r.url())});
 p.on('console',m=>{if(m.type()==='error')result.errors.push(m.text().slice(0,130))});
 const one=s=>p.locator(s).first(),click=s=>one(s).click(),read=s=>one(s).innerText(),close=()=>click('[data-close]');
 const meter=async()=>number(await read('#m'));
 const shot=async n=>{if(full||w===390){await p.evaluate(()=>document.fonts.ready);await p.locator('#notice.show').waitFor({state:'detached'});await p.screenshot({path:path.join(out,n+(full?'':'-窄屏')+'.png'),animations:'disabled'})}};
 const noOverflow=async label=>{
   const over=await p.evaluate(()=>{
     const root=document.documentElement,m=document.querySelector('dialog[open]');
     return Math.max(root.scrollWidth-root.clientWidth,m?m.scrollWidth-m.clientWidth:0)
   });
   assert.ok(over<=2,w+'px '+label+' overflows by '+over)
 };
 const checkSpace=async()=>{
   const gap=await p.evaluate(()=>{
    const rect=sel=>document.querySelector(sel).getBoundingClientRect();
    return [rect('.drive').top-rect('#readout').bottom,rect('#readout').top-rect('.depthInfo').bottom,rect('nav').left-rect('.brand').right,rect('.settings').left-rect('nav').right]
   });
   if(w<=760){
     const room=await p.evaluate(()=>{
       const r=s=>document.querySelector(s).getBoundingClientRect();
       const a=r('.drive'),scale=r('#rail'),mark=r('#visualCaption'),panel=r('#readout');
       return [innerHeight-a.bottom,panel.top-mark.bottom,scale.height,r('#scale [data-goto="0"]').width,r('#scale [data-goto="10897"]').width]
     });
     assert.ok(room.every(x=>x>0),'readout '+w+'×'+h+' '+room.join(','))
   }
   assert.ok(gap[0]>-1&&gap[1]>-1&&(w<=760||(gap[2]>-1&&gap[3]>-1)),'layout '+w+'px '+gap.join(','))
 };
 const download=async(btn,name)=>{const event=p.waitForEvent('download');await click(btn);const d=await event;const target=path.join(out,name);await d.saveAs(target);return fs.readFileSync(target)};
 const picture=async selector=>{
   const size=await one(selector).evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]});assert.ok(size[0]>680&&size[1]>380)
 };
 await p.goto(url);await p.waitForFunction(()=>document.querySelector('#name').textContent==='冠水母');
 assert.equal(await meter(),410.8);await checkSpace();await noOverflow('home');
 await shot('01-冠水母');await click('#motion');
 if(full){
   await p.mouse.move(755,511);await p.mouse.wheel(0,122);await p.waitForFunction(()=>document.querySelector('#name').textContent==='管眼鱼');
   assert.equal(await meter(),582.6);await p.keyboard.press('ArrowUp');assert.equal(await meter(),410.8);
   await p.keyboard.press('Home');assert.equal(await meter(),0);await click('#auto');
   await p.waitForFunction(()=>document.querySelector('#name').textContent==='冠水母',null,{timeout:8500});
   assert.equal(await one('#auto').getAttribute('aria-pressed'),'true');await click('#auto');
   assert.equal(await one('#auto').getAttribute('aria-pressed'),'false');
   ok('实际滚轮、方向键、回到海面、自动下潜一站后手动暂停')
 }
 if(w===390){
   const s=await c.newCDPSession(p);await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:161,y:424}]});
   await s.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:161,y:270}]});
   await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await p.waitForFunction(()=>document.querySelector('#name').textContent==='管眼鱼');
   await click('#up');assert.equal(await meter(),410.8);ok('模拟单指上滑切换站点')
 }
 await click('#collect');assert.equal(await read('#total'),'1');
 await click('#down');await p.reload();assert.equal(await meter(),582.6);assert.equal(await read('#total'),'1');
 await click('#facts');assert.match(await read('#dialog'),/UNVERIFIED/);await noOverflow('record');
 await click('#similar');assert.match(await read('#frameCount'),/121 张 · 5 个日期.*5 组/);
 await click('[data-group]');assert.equal(await one('#fold').getAttribute('aria-pressed'),'false');await click('#clear');
 assert.match(await read('#frameCount'),/2,155/);await noOverflow('database');
 await p.selectOption('#fr','1');assert.match(await read('#frameCount'),/132 张/);
 await p.selectOption('#fc','barrel');assert.match(await read('#frameCount'),/^0 张/);assert.ok(await one('#exportFrames').isDisabled());
 await click('#clear');await click('#fold');await p.selectOption('#fo','1');assert.match(await read('#results .obsRow b'),/287.4/);
 await click('#pNext');assert.equal(await one('#pNum').inputValue(),'2');
 await p.fill('#fq','不存在的记录');assert.match(await read('#results'),/没有符合/);await click('#clear');
 await p.selectOption('#fc','barrel');await shot('02-管眼鱼影像库');
 if(full){
   const frameCsv=await download('#exportFrames','管眼鱼影像筛选.csv');
   assert.equal(frameCsv.toString('utf8').trim().split(/\r?\n/).length,122);
   ok('2,155 条影像元数据、132 张已审核目标、按日期折叠、联动筛选与 121 行 CSV 下载')
 }
 await close();
 await click('#quick');await noOverflow('directory');assert.equal(await p.locator('.stationRow').count(),19);
 await click('#dialog [data-goto="0"]');assert.equal(await meter(),0);
 await one('#depth').press('End');assert.equal(await meter(),10897);
 await one('#depth').press('ArrowUp');assert.equal(await meter(),10896.9);
 await one('#depth').press('Home');assert.equal(await meter(),0);
 await click('#facts');assert.equal(await meter(),410.8);
 await click('#stations');await click('.stationRow[data-goto="1868.7"]');assert.equal(await meter(),1868.7);await shot('03-小飞象章鱼');
 await click('#home');assert.equal(await meter(),0);
 for(const [index,m] of meters.entries()){
   await click('#down');assert.equal(await meter(),m);await noOverflow('stop'+index);await checkSpace();
   if(full||w===320||index===11){
    await click('#facts');await noOverflow('detail '+index);
    if([8,10,11,12].includes(index))await picture('dialog img');
    if(index===11)await shot('04-无鳍章鱼实拍');
    await close()
   }
 }
 assert.ok(await one('#down').isDisabled());await shot('05-万米海沟');
 await click('#up');assert.equal(await meter(),9450);
 await click('#gallery');await noOverflow('gallery');assert.equal(await p.locator('.tile').count(),19);
 await click('[data-filter="review"]');assert.equal(await p.locator('.tile').count(),5);
 await click('[data-filter="photo"]');assert.equal(await p.locator('.tile').count(),4);
 await click('[data-filter="saved"]');assert.equal(await p.locator('.tile').count(),1);
 await close();await click('#hunt');
 for(const [i,[x,y]]of targets.entries()){
   await picture('#challenge img');await noOverflow('mission'+i);
   const box=await one('#challenge').boundingBox();
   const point=async(u,v)=>{let coords=[box.x+box.width*u,box.y+box.height*v];if(w<800)await p.touchscreen.tap(...coords);else await p.mouse.click(...coords)};
   if(!i){await point(.04,.91);assert.match(await read('#missionStatus'),/还差/);await click('#tip');await click('#fullLight');await click('#fullLight')}
   await point(x,y);assert.match(await read('#missionStatus'),/找到了/);
   if(i===1)await shot('06-寻踪挑战');
   await click('#continue')
 }
 assert.match(await read('#dialog'),/4 \/ 4/);await click('#missionGallery');await noOverflow('gallery after mission');
 await shot('07-观测图鉴');
 assert.equal(await read('#total'),'5');if(full){
   const list=await download('#exportLog','我的航程.csv');assert.equal(list.toString('utf8').trim().split(/\r?\n/).length,6)
 }
 await click('#posterButton');await noOverflow('poster');await shot('08-图鉴海报');
 if(full){
   const raw=await download('#downloadPoster','深海图鉴.png');
   assert.equal(raw.readUInt32BE(16),1400);assert.equal(raw.readUInt32BE(20),1088);assert.ok(raw.length>70000);
   const valid=await p.evaluate(async uri=>{const i=new Image();i.src=uri;await i.decode();return i.width===1400},'data:image/png;base64,'+raw.toString('base64'));assert.ok(valid);
   ok('收藏清单 5 行、PNG 1400×1088 下载与解码')
 }
 await close();await click('#hunt');await click('summary');await click('[data-answer="1"]');assert.match(await read('#missionStatus'),/找到了/);
 await close();await click('#about');await noOverflow('about');await p.keyboard.press('Escape');
 await p.reload();assert.equal(await read('#total'),'5');await click('#gallery');assert.match(await read('#collectedCount'),/寻踪 4 \/ 4/);
 ok(w+'×'+h+'px 19 站、4 张实拍、坐标及文字寻踪、筛选与重载检查');
 await c.close()
}
async function checkPosterGrid(b){
 const c=await b.newContext({offline:true,reducedMotion:'reduce'}),p=await c.newPage();
 p.setDefaultTimeout(7500);
 p.on('pageerror',e=>result.errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push(r.url())});
 await p.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype,orig=proto.drawImage;
   const stamps=new WeakMap();
   proto.drawImage=function(...a){
     if(this.canvas.id==='poster'&&a.length===5){
       if(!stamps.has(this.canvas))stamps.set(this.canvas,[]);
       stamps.get(this.canvas).push(a.slice(1))
     }
     return orig.apply(this,a)
   };
   window.readStamps=()=>stamps.get(document.querySelector('#poster'))||[];
 });
 await p.goto(url);
 for(let n=0;n<=19;n++){
   if(n>0){if(n>1)await p.click('#down');await p.click('#collect')}
   await p.click('#gallery');await p.click('#posterButton');
   const count=n||19;
   const {marks,w,h}=await p.locator('#poster').evaluate(el=>({marks:window.readStamps(),w:el.width,h:el.height}));
   assert.equal(marks.length,count);
   const lines=new Map();
   for(const [x,y,sw,sh] of marks){
     assert.ok(x>=0&&y>190&&x+sw<w&&y+sh<h-70,'poster bound '+count);
     const row=lines.get(y)||[];row.push([x,sw]);lines.set(y,row)
   }
   const sizes=[...lines.values()].map(row=>row.length);
   assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1);
   for(const row of lines.values()){
     assert.ok(Math.abs(row[0][0]+row.at(-1)[0]+row.at(-1)[1]-w)<.1);
     row.slice(1).forEach(([x],idx)=>assert.ok(x>row[idx][0]+row[idx][1]))
   }
   await p.click('[data-close]')
 }
 await c.close();ok('全航程与 1 至 19 站收藏海报，插画数量、边界、行间均衡与水平居中')
}

async function checkBackup(b){
 const atlas=result.project==='川海往事';
 const [add,step,panel,count,first,last]=atlas?
  ['#mark','#next','[data-tab="saved"]','#favCount','likes','done']:
  ['#collect','#down','#gallery','#total','collected','found'];
 const run=async second=>{
   const c=await b.newContext({offline:true,acceptDownloads:true,viewport:{width:320,height:720}});
   const p=await c.newPage();p.setDefaultTimeout(6000);
   p.on('pageerror',e=>result.errors.push(e.message));
   p.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push(r.url())});
   await p.goto(url);if(second)await p.click(step);
   await p.click(add);await p.click(panel);await p.click('.backup summary');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   return {c,p}
 };
 const a=await run(false);
 const down=a.p.waitForEvent('download');await a.p.click('[data-pack]');
 const f=await down;const data=fs.readFileSync(await f.path()),backup=JSON.parse(data);
 assert.equal(backup.app,result.project);assert.equal(backup.progress[first].length,1);
 await a.c.close();
 const {c,p}=await run(true);
 const send=async(buf,pattern)=>{
  const fc=p.waitForEvent('filechooser');await p.click('[data-merge]');
  await (await fc).setFiles({name:'progress.json',mimeType:'application/json',buffer:buf});
  await p.locator('[data-message]').filter({hasText:pattern}).waitFor();
 };
 const invalid=s=>send(Buffer.from(JSON.stringify(s)),/无法导入/);
 await invalid({...backup,app:'其他应用'});
 await invalid({...backup,progress:{...backup.progress,[last]:['bad-id']}});
 await send(Buffer.alloc(131073,32),/无法导入/);await send(Buffer.from('{'),/无法导入/);
 assert.equal(await p.locator(count).textContent(),'1');
 await send(data,/新增 1 项/);await send(data,/新增 0 项/);
 await p.reload();assert.equal(await p.locator(count).textContent(),'2');
 await c.close();ok('两次独立离线会话迁移进度、合并去重、拒绝错误项目、未知编号、超大或损坏文件')
}

(async()=>{
 const b=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true});result.browser=b.version();
 try{
   for(const [w,h]of [[1440,900],[390,844],[320,720],[320,568],[768,950]])await test(b,w,h,w===1440);
   const c=await b.newContext({offline:true,reducedMotion:'reduce'});await c.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Denied')}}));
   const p=await c.newPage();await p.goto(url);await p.click('#collect');assert.equal(await p.locator('#total').innerText(),'1');assert.match(await p.locator('#notice').innerText(),/只在本页/);
   assert.equal(await p.locator('#motion').getAttribute('aria-label'),'开启环境动效');ok('存储禁用时降级、本机减少动画偏好');
   await checkBackup(b);await checkPosterGrid(b);
   assert.deepEqual(result.errors,[]);ok('无页面报错、无外部 HTTP 请求')
 }catch(e){result.errors.push(e.stack);console.error(e);process.exitCode=1}
 finally{fs.writeFileSync(path.join(out,'浏览器验收.json'),JSON.stringify(result,null,2));await b.close()}
})()
