/* 记录的顺序只反映深度。平台审核状态仅对应图像中的目标标注。 */
const abyss=$('#dive'),dlg=$('#dialog'),screenArt=createOcean($('#water')),journalDB=journal('ocean-descent-v1');
const zones=[
 [0,200,'透光层','靠近海面，阳光相对充足。水的清澈程度会改变光线能够到达的深度。'],
 [200,1000,'微光层','太阳光随水深迅速衰减。在这里，许多动物依靠高度敏感的眼睛捕捉微光。'],
 [1000,4000,'午夜层','太阳光在这里已难以察觉。插画模拟的是观察灯下的颜色。'],
 [4000,6000,'深渊层','深海平原上也能发现活动的动物。不同区域的海底深度并不相同。'],
 [6000,10897,'超深渊层','六千米以下常见于深海沟。这里汇集不同海沟的研究，终点是挑战者深渊的一次采集深度。']
];
const organisms=PROFILE.organisms;
const database=COUNTS.rows, frames=new Map(database.map(r=>[r[0],r]));
const waypoints=PROFILE.stations.map((s,i)=>{
 const rec=s.m?null:database.find(r=>r[0].startsWith(s.id));
 const key=rec?rec[1]:s.key||s.id;
 const [name,latin,about,url]=organisms[key];
 return {index:i+1,key,name,latin,about,url,...s,...(rec?{rec,m:rec[2],org:'MBARI / FathomNet',kind:'ROV 图像',when:rec[3].slice(0,10),place:'遥控潜水器 '+rec[5]}:{})}
});
const byID=new Map(waypoints.map(s=>[s.id,s]));
const lastDepth=waypoints.at(-1).m;
const safe=(id,check)=>new Set([journalDB.get(id,[])].flat().filter(check));
const collection=safe('collected',id=>byID.has(id));
const challenges=safe('found',id=>PROFILE.missions.some(q=>q.id===id));
let current=null,depthValue=0,autoTimer=0,autoOn=false,actMotion=journalDB.get('motion',!reduceMotion.matches)===true;
const fmt=v=>v.toLocaleString('zh-CN',{maximumFractionDigits:1});
const stationDepth=o=>(o.approx?'约 ':'')+fmt(o.m)+' m';
const zoneAt=m=>zones.find(z=>m<z[1])||zones.at(-1);
const nowSaved=()=>waypoints.filter(w=>collection.has(w.id));
const nodeText=(sel,txt)=>$(sel).textContent=txt;
function openSheet(label,html,kind='',extra=''){
 stopAuto();screenArt.stop(true);dlg.className=kind;
 show(dlg,modTop(label,extra)+'<div class="body">'+html+'<div id="sheetStatus" role="status" class="label"></div></div>');
}
function announce(txt){if(dlg.open&&$('#sheetStatus'))nodeText('#sheetStatus',txt);else toast(txt)}
function setMotion(on){
 actMotion=on;screenArt.motion(on);journalDB.store('motion',on);
 const b=$('#motion');b.title=on?'暂停环境动效':'开启环境动效';
 b.setAttribute('aria-label',b.title);b.innerHTML=ico(on?'pause':'play',20);
}
function nearest(m){return waypoints.reduce((p,s)=>Math.abs(p.m-m)<Math.abs(s.m-m)?p:s)}
function syncButtons(){
 nodeText('#total',collection.size);
 const mark=$('#collect');
 if(current){
    const got=collection.has(current.id);
    mark.innerHTML=ico('mark',17,got)+(got?'已收录':'收进图鉴');mark.setAttribute('aria-pressed',String(got))
 }else{
    mark.innerHTML=ico('layers',17)+'全部站点';mark.removeAttribute('aria-pressed')
 }
 $$('[data-keep]').forEach(b=>{
    const active=collection.has(b.dataset.keep);
    b.innerHTML=ico('mark',16,active)+(active?'移出图鉴':'收进图鉴');
    b.setAttribute('aria-pressed',String(active))
 });
}
function saveStation(id,force=false){
 if(!byID.has(id))return;
 if(collection.has(id)&&!force)collection.delete(id);else collection.add(id);
 const stored=journalDB.store('collected',[...collection]);syncButtons();
 if(!force)announce(stored?(collection.has(id)?'已收录到图鉴':'已移出图鉴'):readableError())
}
function showDepth(value,jump=false,save=true){
 const m=Math.round(cq(value,0,lastDepth)*10)/10;
 depthValue=m;
 current=waypoints.find(w=>Math.abs(w.m-m)<.01)||null;
 const z=zoneAt(m);
 $('#depth').value=m;$('#depth').setAttribute('aria-valuetext',fmt(m)+' 米，'+z[2]);
 $('#rail').style.setProperty('--amount',m/lastDepth*100+'%');
 abyss.classList.toggle('compact',m>=10000);
 nodeText('#zone',z[2]);nodeText('#m',fmt(m));
 nodeText('#depthHint',current?.approx?'约 '+fmt(m)+' 米 · 近似记录':m===lastDepth?'本次路线终点':fmt(z[0])+' – '+(z===zones.at(-1)?'海沟深处':fmt(z[1])+' m'));
 $('#up').disabled=m===0;$('#down').disabled=m===lastDepth;
 $('#up').innerHTML=ico('up')+(m>0&&m<=waypoints[0].m?'到海面':'上一站');
 $('#down').innerHTML=(m===0?'开始下潜':'下一站')+ico('down');
 nodeText('#where',current?pad(current.index)+' / '+waypoints.length+' 站':m===0?'海面 · 站点':'站点目录');
 if(current){
   const w=current;
   nodeText('#context',w.rec?(w.rec[4]?'图像标注已审核':'图像标注待核验'):w.kind);
   nodeText('#name',w.name);nodeText('#species',w.latin);nodeText('#lead',w.intro);
   $('#facts').innerHTML=(w.photo?ico('image')+'看实拍':ico('book')+'观测档案');
   nodeText('#visualCaption','形态示意 · 非等比例');
   $('#water').setAttribute('aria-label',w.name+'形态示意，'+stationDepth(w));
 }else{
   const dest=nearest(m);
   nodeText('#context',m===0?'航程起点':'自由探索 · 本深度未设站');
   nodeText('#name',m===0?'从阳光出发':z[2]);
   nodeText('#species',m===0?'Surface':(['Sunlight','Twilight','Midnight','Abyssal','Hadal'][zones.indexOf(z)])+' zone');
   nodeText('#lead',m===0?'从海面一路下潜，沿途停靠 19 个来自不同海域的记录点。先去找一顶漂在微光里的红色冠冕。':z[3]);
   $('#facts').innerHTML=ico('aperture',16)+'到 '+fmt(dest.m)+' 米';
   nodeText('#visualCaption','光照与水层示意');
   $('#water').setAttribute('aria-label',z[2]+'水层光线示意')
 }
 screenArt.look(m,current?.key||null,jump);
 syncButtons();autoState();
 if(save)journalDB.store('depth',m)
}
function navigate(m){
 stopAuto();
 if(dlg.open)dlg.close();
 showDepth(m);
 if(scrollY>0)window.scrollTo({top:0,behavior:'instant'})
}
function step(dir,auto=false){
 if(!auto)stopAuto();
 let goal=dir>0?waypoints.find(s=>s.m>depthValue)?.m:[...waypoints].reverse().find(s=>s.m<depthValue)?.m;
 if(goal==null)goal=dir>0?lastDepth:0;
 if(goal!==depthValue)showDepth(goal);
 if(auto&&goal===lastDepth){stopAuto();toast('已到最深一站 · 10,897 米')}
}
function autoState(){
 $('#auto').setAttribute('aria-pressed',String(autoOn));
 $('#auto').innerHTML=ico(autoOn?'pause':'play',16)+(autoOn?'暂停下潜':depthValue>=lastDepth?'重新下潜':'自动下潜')
}
function stopAuto(){clearInterval(autoTimer);autoOn=false;autoState()}
function runAuto(){
 if(autoOn){stopAuto();return}
 if(depthValue>=lastDepth)showDepth(0,true);
 autoOn=true;autoState();
 autoTimer=setInterval(()=>step(1,true),6100)
}
function directory(){
 openSheet('选择水深与站点','<div class="zoneBtns">'+zones.map(([m,b,t])=>'<button class="soft" data-goto="'+m+'">'+t+' '+fmt(m)+' m</button>').join('')+'</div>'+
 '<p class="fine">按水深排列的独立记录，来自不同日期、地点和考察。点击任一行前往。水层按钮定位到各层的上界。</p>'+
 waypoints.map(w=>'<button class="stationRow" data-goto="'+w.m+'" aria-current="'+(current===w)+'"><span class="sm">'+pad(w.index)+'</span><b>'+stationDepth(w)+'</b><span>'+w.name+'<small>'+w.kind+'</small></span><span class="stationDate">'+w.when+'<small>'+w.org+'</small></span>'+ico('chev',16)+'</button>').join(''),'narrow');
}
function updateRail(){
 let buf='';
 for(let m=0;m<lastDepth;m+=200)buf+='<i style="top:'+m/lastDepth*100+'%"></i>';
 buf+=[0,2000,4000,6000,8000,10000,lastDepth].map(m=>'<button type="button" data-goto="'+m+'" style="top:'+m/lastDepth*100+'%" aria-label="前往水深 '+m+' 米">'+fmt(m)+'</button>').join('');
 $('#scale').innerHTML=buf
}
function infoRow(k,v){return '<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>'}
function details(w){
 const r=w.rec,photo=w.photo;
 const pic=photo?'<figure class="photo"><img alt="'+esc(w.name)+' 实拍" src="'+PHOTOS[photo]+'"><figcaption>'+esc(w.credit)+'　·　'+stationDepth(w)+'</figcaption></figure>':'';
 const link=photo?ext(w.photoPage||w.url,'照片来源'):'';
 let source=ext(w.url,r?'类群资料':'考察或论文原文');
 const status=r?(r[4]?'VERIFIED · 平台已审核':'UNVERIFIED · 平台待核验'):'';
 openSheet(w.name+'　'+stationDepth(w),pic+
  '<div class="summary">'+(!photo?'<div class="preview"><canvas id="lifeImg" role="img" aria-label="类群示意图"></canvas></div>':'')+
  '<div><div class="label">'+w.kind+'　/　'+zoneAt(w.m)[2]+'</div><div class="italic">'+w.latin+'</div><p>'+w.about+'</p></div></div>'+
  '<div class="group"><button class="outline" data-keep="'+w.id+'"></button>'+
  (current!==w?'<button class="mint" data-goto="'+w.m+'">到这一站 '+ico('arrow')+'</button>':'')+
  (photo?'<button class="mint" id="thisHunt">'+ico('aperture')+'试试真照寻踪</button>':'')+
  (r?'<button class="soft" id="similar">同类影像记录</button>':'')+'</div>'+
  '<dl>'+infoRow('出处',w.org)+infoRow(r?'拍摄时间':'日期说明',r?r[3].replace('T',' ').replace('Z',' UTC'):w.when)+
  infoRow(r?'图像来源':'水域',w.place)+infoRow('水深',stationDepth(w)+(w.approx?'（来源给出约数）':''))+
  (r?infoRow('标注审核',status)+infoRow('图像 UUID',r[0]):'')+'</dl>'+
  '<div class="group">'+(r?ext(r[6],'查看研究机构原图'):'')+link+(!photo||w.photoPage?source:'')+'</div>'+
  '<p class="fine">'+(r?'图像归 MBARI，原图通过外链查看。图像许可 CC BY-NC-ND 4.0，标注许可 CC BY-NC 4.0。平台审核针对目标标注，水深来自该图的元数据。':(photo?'实拍画面保留来源署名。':'本站的插画按类群特征绘制。')+'外部链接需联网。')+'</p>','narrow');
 if(!photo)Life.draw($('#lifeImg'),w.key,380);
 if(r)$('#similar').onclick=()=>archive(w.key);
 if(photo)$('#thisHunt').onclick=()=>challenge(PROFILE.missions.findIndex(m=>m.id===w.id));
 syncButtons()
}
function gallery(){
 openSheet('观测图鉴',
 '<div class="bar"><div class="sm" id="collectedCount"></div><div class="group"><button id="posterButton" class="mint">'+ico('image')+'做图鉴海报</button><button id="exportLog" class="outline">'+ico('save')+'导出记录</button></div></div>'+
 '<div id="migrate"></div><div id="filters" class="group"><button class="soft" data-filter="any">全航程</button><button class="soft" data-filter="saved">已收录</button><button class="soft" data-filter="photo">科考实拍</button><button class="soft" data-filter="review">已审核标注</button></div>'+
 '<div id="cards" class="tiles"></div><p class="fine">点击卡片展开出处、收录到图鉴或前往这一站。插画按类群绘制。不同深度的同类图像分别保留，不能据此计算动物数量。'+(journalDB.ok()?'移动网页或更换浏览器前请先备份进度。':readableError())+'</p>','wide');
 function drawCards(f){
  const entries=waypoints.filter(w=>f==='any'||(f==='saved'&&collection.has(w.id))||(f==='photo'&&w.photo)||(f==='review'&&w.rec?.[4]));
  $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===f)));
  nodeText('#collectedCount','已收录 '+collection.size+' / '+waypoints.length+' 站　·　寻踪 '+challenges.size+' / 4');
  $('#cards').innerHTML=entries.map(w=>'<button class="tile" data-facts="'+w.id+'" aria-pressed="'+collection.has(w.id)+'"><span class="badge">'+(collection.has(w.id)?ico('mark',17,true):'')+'</span><canvas aria-hidden="true"></canvas><strong>'+w.name+'</strong><span>'+stationDepth(w)+' · '+(w.photo?'实拍':w.rec?(w.rec[4]?'已审核':'待核验'):w.kind)+'</span></button>').join('')||'<div class="empty">还没收录，点击卡片试试。</div>';
  $$('#cards canvas').forEach((el,i)=>Life.draw(el,entries[i].key,290));
 }
 $$('[data-filter]').forEach(b=>b.onclick=()=>drawCards(b.dataset.filter));
 $('#posterButton').onclick=poster;
 $('#exportLog').onclick=()=>{
    const rows=collection.size?nowSaved():waypoints;
    csv([['站号','水深 m','原始深度约数','名称','分类或标签','出处','类型','站点信息','拍摄时间或日期说明','目标标注状态','UUID','来源链接','已收录'],...rows.map(w=>[w.index,w.m,w.approx?'是':'否',w.name,w.latin,w.org,w.kind,w.place,w.rec?.[3]||w.when,w.rec?(w.rec[4]?'VERIFIED':'UNVERIFIED'):'不适用',w.rec?.[0]||'',w.rec?.[6]||w.url,collection.has(w.id)?'是':'否'])],collection.size?'深海电梯-已收录.csv':'深海电梯-全航程.csv')
 };
 const refresh=()=>{
    $('#exportLog').lastChild.textContent=collection.size?'导出收藏':'导出全航程';
    syncButtons();drawCards('any')
 };
 attachBackup($('#migrate'),{name:'深海电梯',diary:journalDB,include:'已收录站点和已完成挑战',style:'outline',
   fields:{collected:[collection,byID],found:[challenges,new Set(PROFILE.missions.map(q=>q.id))]},refresh});
 refresh()
}


function archive(start=''){
 openSheet('ROV 影像库',
 '<div class="bar"><div id="frameCount" class="sm" role="status"></div><button id="exportFrames" class="soft">'+ico('save',15)+'导出筛选记录</button></div>'+
 '<p class="fine">FathomNet · MBARI　共 2,155 张有时间与深度的图像。按 UTC 日期折叠时，每类每天只展示一张，可展开当天。图像数不能等同于个体数或独立遭遇次数。</p>'+
 '<div class="filterbar"><input aria-label="日期、图像编号或潜水器" placeholder="日期、图像编号、潜水器" type="search" id="fq">'+
 '<select id="fc" aria-label="类群"><option value="">全部类群</option>'+Object.keys(COUNTS.meta).map(k=>'<option value="'+k+'">'+organisms[k][0]+'</option>').join('')+'</select>'+
 '<select id="fr" aria-label="标注审核"><option value="">全部标注</option><option value="1">已审核</option><option value="0">待核验</option></select>'+
 '<select id="fo" aria-label="排序方式"><option value="0">由新到旧</option><option value="1">由浅到深</option><option value="2">由深到浅</option></select></div>'+
 '<div class="bar" style="margin:14px 0"><button id="fold" class="soft" aria-pressed="true">按日期折叠</button><button class="soft" id="clear">清空筛选</button></div>'+
 '<div class="results" id="results"></div><div class="group pager" id="pages"></div>'+
 '<p class="fine">标注许可 CC BY-NC 4.0，图片许可 CC BY-NC-ND 4.0。研究机构的原图以外链提供，需联网。数据按拍摄日期汇总，遗漏日期和水深的图像未进入本索引。</p>','wide');
 $('#fc').value=start;let fold=true,all=[],page=1,grouped=[],per=10;
 const groupKey=r=>r[1]+'|'+r[3].slice(0,10);
 const update=()=>{
   const term=$('#fq').value.toLowerCase().trim(),kind=$('#fc').value,verified=$('#fr').value,order=+$('#fo').value;
   all=database.filter(r=>(!kind||r[1]===kind)&&(!verified||String(r[4])===verified)&&(!term||[r[0],r[3],r[5],organisms[r[1]][0],organisms[r[1]][1]].join(' ').toLowerCase().includes(term)));
   all.sort((a,b)=>order?(order===1?1:-1)*(a[2]-b[2]):b[3].localeCompare(a[3]));
   const map=new Map();
   for(const r of all){
     const key=fold?groupKey(r):r[0];
     if(!map.has(key))map.set(key,[]);map.get(key).push(r)
   }
   grouped=Array.from(map.values());page=1;
   const days=new Set(all.map(r=>r[3].slice(0,10))).size;
   nodeText('#frameCount',fmt(all.length)+' 张 · '+days+' 个日期'+(fold?' · '+grouped.length+' 组':''));
   $('#exportFrames').disabled=!all.length;
   $('#fold').setAttribute('aria-pressed',String(fold));$('#fold').textContent=fold?'✓ 按日期折叠':'按日期折叠';
   renderPage()
 };
 function renderPage(){
   const max=Math.max(1,Math.ceil(grouped.length/per));
   page=cq(page,1,max);
   $('#results').innerHTML=grouped.slice((page-1)*per,page*per).map(rows=>{
    const r=rows[0],day=r[3].slice(0,10);
    return '<div class="obsRow"><span>'+organisms[r[1]][0]+'<small>'+r[5]+'</small></span><b>'+fmt(r[2])+' m</b>'+
     '<span>'+day+'<small>'+r[3].slice(11,19)+'</small></span>'+
     '<span class="quality">'+(r[4]?'已审核':'待核验')+' <small>'+(rows.length>1?'<button class="label" data-group="'+groupKey(r)+'">展开 '+rows.length+' 张 '+ico('chev',12)+'</button>':r[0].slice(0,8))+'</small></span>'+
     '<span class="raw">'+ext(r[6],'原图')+'</span></div>'
   }).join('')||'<div class="empty">没有符合条件的记录。试试其他日期或清空筛选。</div>';
   $('#pages').innerHTML=max>1?'<button id="pPrev" aria-label="上一页" class="round" '+(page===1?'disabled':'')+'>'+ico('left')+'</button><label>第 <input min="1" max="'+max+'" value="'+page+'" id="pNum" type="number"> / '+max+' 页</label><button class="round" aria-label="下一页" id="pNext" '+(page===max?'disabled':'')+'>'+ico('arrow')+'</button>':'';
   const turn=n=>{page=n;renderPage();dlg.scrollTop=0};
   if(max>1){
    $('#pPrev').onclick=()=>turn(page-1);$('#pNext').onclick=()=>turn(page+1);
    $('#pNum').onchange=e=>turn(Math.round(e.target.valueAsNumber)||1)
   }
   $$('[data-group]').forEach(el=>el.onclick=()=>{
    const [key,day]=el.dataset.group.split('|');$('#fq').value=day;$('#fc').value=key;fold=false;update();dlg.scrollTop=0
   })
 }
 $('#clear').onclick=()=>{$('#fq').value='';$('#fc').value='';$('#fr').value='';$('#fo').value='0';fold=true;update()};
 $('#fold').onclick=()=>{fold=!fold;update()};
 $('#exportFrames').onclick=()=>csv([['图像UUID','中文名','目标标签','深度 m','拍摄时间 UTC','目标标注','潜水器线索','机构原图','标注来源','标注许可','图像许可'],...all.map(r=>[r[0],organisms[r[1]][0],organisms[r[1]][1],r[2],r[3],r[4]?'VERIFIED':'UNVERIFIED',r[5],r[6],'FathomNet / MBARI','CC BY-NC 4.0','CC BY-NC-ND 4.0'])],'深海电梯-影像筛选-'+all.length+'张.csv');
 $('#fq').oninput=update;for(const id of ['#fc','#fr','#fo'])$(id).onchange=update;update()
}
function poster(){
 const data=collection.size?nowSaved():waypoints;
 openSheet('我的深海图鉴','<canvas id="poster" role="img" aria-label="图鉴海报预览"></canvas>'+
 '<div class="bar"><div class="sm">'+(collection.size?'已收录的 '+data.length+' 站':'还没有收藏，预览完整航程')+'</div><div class="group"><button class="outline" id="backBook">返回图鉴</button><button class="mint" id="downloadPoster">'+ico('save')+'保存海报</button></div></div>','narrow');
 const can=$('#poster'),lines=Math.ceil(data.length/4),cols=Math.ceil(data.length/lines),cw=(1400-108)/cols;
 const base=Math.floor(data.length/lines),extra=data.length%lines,tileH=cols===1?750:cols===2?570:400;
 // Balance rows in depth order and center shorter rows. Each differs by at most one.
 const positions=Array.from({length:lines},(_,line)=>{
   const n=base+Number(line<extra);
   return Array.from({length:n},(_,slot)=>[700+(slot-(n-1)/2)*cw,193+line*tileH])
 }).flat();
 can.width=1400;can.height=288+lines*tileH;
 const g=can.getContext('2d');
 const bg=g.createLinearGradient(0,0,600,can.height);
 bg.addColorStop(0,'#104762');bg.addColorStop(.44,'#061a32');bg.addColorStop(1,'#020b17');
 g.fillStyle=bg;g.fillRect(0,0,1400,can.height);
 for(let i=0;i<900;i++){
   g.fillStyle=i%2?'#edfdff40':'#65cae22c';
   g.fillRect(Math.abs(Math.sin(i*113))*1400,((i*114.287)%can.height),i%3+1,i%3+1)
 }
 g.textBaseline='middle';
 const font='"Microsoft YaHei","PingFang SC",sans-serif';
 g.fillStyle='#8eeed8';g.font='22px Consolas, monospace';g.fillText('O C E A N   D E S C E N T    /    '+pad(data.length)+'   S T O P S',66,54);
 g.fillStyle='#faffff';g.font='bold 54px '+font;g.fillText('深海电梯　·　'+(collection.size?'我的收藏':'全航程图鉴'),62,121);
 g.textAlign='right';g.font='26px '+font;g.fillStyle='#9cdfda';g.fillText('最深 '+stationDepth(data.at(-1)),1334,119);
 g.fillStyle='#c3f0ff4f';g.fillRect(64,190,1272,1);
 for(let [i,w]of data.entries()){
   const [x,y]=positions[i],h=tileH-98;
   g.drawImage(Life.sprite(w.key,cols===1?930:600),x-h/2,y,h,h);
   g.textAlign='center';g.fillStyle='#f2ffff';fitText(g,w.name,x,y+h+6,cw-18,30,'bold $px '+font);
   g.fillStyle='#88e3d4';g.font='24px Consolas, monospace';g.fillText(stationDepth(w),x,y+h+47);
 }
 g.font='20px '+font;g.textAlign='left';g.fillStyle='#9abcc9';const pending=data.filter(w=>w.rec&&w.rec[4]===0).length;
 g.fillText('类群形态示意  ·  按各地记录的水深排列'+(pending?'  ·  '+pending+' 条目标标注待核验':''),65,can.height-46);
 g.textAlign='right';g.fillText('深海电梯  /  图鉴',1337,can.height-46);
 $('#backBook').onclick=gallery;
 $('#downloadPoster').onclick=()=>{dlCanvas(can,'深海电梯-'+(collection.size?'我的收藏':'深海图鉴')+'.png');announce('已请求浏览器保存 PNG')}
}
function challenge(index=0){
 const q=PROFILE.missions[index],w=byID.get(q.id),[u,v,rx,ry]=q.target;
 openSheet('真照寻踪　'+(index+1)+' / '+PROFILE.missions.length,
 '<div class="bar"><div class="label">'+w.name+' · '+stationDepth(w)+'</div><button id="tip" class="soft">给我提示</button></div><h2 id="question">'+q.clue+'</h2>'+
 '<div class="fine">移动光束或轻触照片定位。也可用下方的文字选项作答。</div>'+
 '<button id="challenge" aria-label="'+q.clue+'。键盘操作请展开下方文字选项。"><img alt="'+w.name+'科考原图" src="'+PHOTOS[w.photo]+'"><i id="beam"></i><i id="hit" hidden style="top:'+100*v+'%;left:'+100*u+'%;width:'+200*rx+'%;height:'+200*ry+'%"></i></button>'+
 '<div class="fine">'+esc(w.credit)+'</div><div id="missionStatus" role="status"></div>'+
 '<div class="bar"><button id="fullLight" class="outline">'+ico('lamp')+'开全灯</button><button id="continue" class="mint" disabled>'+(index===PROFILE.missions.length-1?'看结果':'下一张')+ico('arrow')+'</button></div>'+
 '<details class="keyAnswers"><summary>用文字选项作答</summary><div class="group">'+q.answers.map((txt,i)=>'<button class="soft" data-answer="'+i+'">'+txt+'</button>').join('')+'</div></details>',
 'narrow');
 let done=false,light=false;
 const pic=$('#challenge'),msg=$('#missionStatus'),beam=$('#beam');
 function coords(e){const b=pic.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]}
 function point(e){const [x,y]=coords(e);beam.style.setProperty('--x',100*x+'%');beam.style.setProperty('--y',100*y+'%')}
 function answer(ok){
  if(done)return;
  if(!ok){msg.textContent='还差一点。'+q.tip;return}
  done=true;pic.classList.add('revealed');
  $('#hit').hidden=false;$('#continue').disabled=false;$('#tip').disabled=true;$('#fullLight').disabled=true;$('#fullLight').textContent='已找到';
  challenges.add(w.id);journalDB.store('found',[...challenges]);saveStation(w.id,true);
  msg.textContent='找到了，已收录。'+q.why+(!journalDB.ok()?' '+readableError():'');
 }
 pic.onpointermove=point;
 pic.onclick=e=>{
   if(!e.detail){$('.keyAnswers').open=true;$('.keyAnswers button').focus();return}
   point(e);const [x,y]=coords(e);answer(((x-u)/rx)**2+((y-v)/ry)**2<=1)
 };
 $('#tip').onclick=()=>{msg.textContent=q.tip};
 $('#fullLight').onclick=()=>{light=!light;pic.classList.toggle('revealed',light);$('#fullLight').innerHTML=ico('lamp')+(light?'用光束':'开全灯')};
 $$('[data-answer]').forEach(b=>b.onclick=()=>answer(+b.dataset.answer===q.choice));
 $('#continue').onclick=()=>{
    if(index<PROFILE.missions.length-1){challenge(index+1);return}
    const next=PROFILE.missions.findIndex(it=>!challenges.has(it.id));
    openSheet('寻踪记录','<h2>找到了 '+challenges.size+' / '+PROFILE.missions.length+' 个观察细节</h2><p>答对的科考站已加入本机图鉴。'+(next<0?'四张实拍均已完成。':'还有其他画面可以探索。')+'</p><div class="group"><button id="missionsAgain" class="outline">'+(next<0?'再玩一次':'继续寻找')+'</button><button class="mint" id="missionGallery">查看图鉴</button></div>','narrow');
    $('#missionsAgain').onclick=()=>challenge(Math.max(0,next));$('#missionGallery').onclick=gallery
 }
}


function about(){
 openSheet('探索指南与资料',
 '<h3>从海面到挑战者深渊</h3><p>点击左上角标志回到海面。滚轮、上下方向键或在画面上向上滑动可以切换站点。空格切换自动下潜，每站停留约 6 秒。拖动右侧标尺可自由探索，点击水层名称查看全部站点。</p>'+
 '<p>首访从 410.8 米的冠水母开始。19 站按深度排列，来自不同海域、日期和来源。站间无记录不代表没有生物。海水、光线和生物为非等比例示意，水层按常见深度分区，实际透光深度随水域而变。</p>'+
 '<h3>四张科考实拍</h3><p>在图鉴选择“科考实拍”，或点“寻踪挑战”。点击位置按照片中的可见特征人工设定，只用于观察练习。照片由 NOAA Ocean Exploration 与 DeepCCZ expedition 提供，署名和原始页面随各站展示。</p>'+
 '<h3>影像库的范围</h3><p>2026-12-24 从 FathomNet 四个分类查询中取得 2,194 条图像元数据，图像 UUID 各不重复。筛去 31 条缺深度的记录及另外 8 条缺少时间的记录。保留 2,155 条遥控潜水器图像索引，其中 132 条的目标标注经过审核。路线选取其中 8 条，保留审核状态。图像与日期数不用于推断动物数量或分布范围。</p>'+
 '<p>归属 Monterey Bay Aquarium Research Institute（MBARI）/ FathomNet。原图使用 CC BY-NC-ND 4.0，通过外链查看。图像标注使用 CC BY-NC 4.0。本册选取分类、时间、深度、审核状态和原始链接，水深取到 0.1 米，潜水器名称按原始路径整理。</p>'+
 '<div class="group">'+ext(PROFILE.origin,'NOAA · 光照分区')+ext('https://doi.org/10.1038/s41598-022-19939-2','Katija 等，2022')+ext('https://github.com/fathomnet/fathomnet-open-data/blob/main/docs/licensing.md','授权说明')+ext('https://creativecommons.org/licenses/by-nc/4.0/','标注许可')+ext('https://github.com/fathomnet/fathomnet-py','参考项目')+'</div>'+
 '<p class="fine">外部链接需联网。网页不上传操作记录。图鉴和浏览位置仅存在当前浏览器，移动文件前可在“图鉴”备份收藏和寻踪进度，之后导入合并。'+(journalDB.ok()?'本机进度保存可用。':readableError())+'</p>','narrow')
}
function boot(){
 fxIcons();initDialog(dlg);updateRail();
 dlg.addEventListener('close',()=>{if(!dlg.open)screenArt.stop(false)});
 const previous=journalDB.get('depth',410.8);
 setMotion(actMotion);
 showDepth(typeof previous==='number'&&isFinite(previous)?previous:410.8,true);
 autoState();
 if(!journalDB.ok())toast(readableError());
 $('#deck').onclick=directory;$('#quick').onclick=directory;$('#stations').onclick=directory;
 $('#about').onclick=about;
 $('#home').onclick=()=>navigate(0);
 $('#gallery').onclick=gallery;$('#archive').onclick=()=>archive();
 $('#hunt').onclick=()=>challenge(0);
 $('#motion').onclick=()=>{setMotion(!actMotion);toast(actMotion?'环境动效已开启':'环境动效已暂停')};
 $('#auto').onclick=runAuto;
 $('#up').onclick=()=>step(-1);$('#down').onclick=()=>step(1);
 $('#facts').onclick=()=>current?details(current):navigate(nearest(depthValue).m);
 $('#collect').onclick=()=>current?saveStation(current.id):directory();
 $('#depth').oninput=e=>{stopAuto();showDepth(e.target.valueAsNumber,true,false)};
 $('#depth').onchange=()=>journalDB.store('depth',depthValue);
 document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const v=b.dataset;
    if(v.keep){saveStation(v.keep);return}
    if(v.facts){details(byID.get(v.facts));return}
    if(v.goto!=null)navigate(+v.goto)
 });
 document.addEventListener('keydown',e=>{
   if(dlg.open||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,textarea,select'))return;
   if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)){
    e.preventDefault();if(!e.repeat)step(e.key.includes('Down')?1:-1)
   }else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();runAuto()}
   else if(e.key==='Home'){e.preventDefault();navigate(0)}
   else if(e.key==='End'){e.preventDefault();navigate(lastDepth)}
 });
 let lastWheel=-700,travel=0,previousTime=0;
 abyss.addEventListener('wheel',e=>{
   if(dlg.open||e.ctrlKey||e.metaKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
   if(document.documentElement.scrollHeight>innerHeight+2&&((e.deltaY>0&&scrollY+innerHeight<document.documentElement.scrollHeight-1)||(e.deltaY<0&&scrollY>1)))return;
   e.preventDefault();const now=performance.now();
   if(now-lastWheel<560){travel=0;return}
   if(now-previousTime>210)travel=0;
   previousTime=now;travel+=e.deltaY*(e.deltaMode===1?22:e.deltaMode===2?400:1);
   if(Math.abs(travel)>=31){step(Math.sign(travel));lastWheel=now;travel=0}
 },{passive:false});
 let initial;
 const sea=$('#water');
 sea.addEventListener('touchstart',e=>{initial=e.touches.length===1?e.touches[0]:null},{passive:true});
 sea.addEventListener('touchend',e=>{if(!initial)return;const end=e.changedTouches[0],dy=initial.clientY-end.clientY,dx=initial.clientX-end.clientX;initial=null;if(Math.abs(dy)>44&&Math.abs(dy)>Math.abs(dx)*1.28)step(dy>0?1:-1)},{passive:true});
 sea.addEventListener('touchcancel',()=>initial=null);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto()})
}
boot();
