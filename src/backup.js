/* JSON 仅交换公开条目的编号。先校验整份文件，再一次性合并，防止覆盖现有收藏。 */
function attachBackup(host,{name,fields,diary,refresh,style,include}){
 const wrap=document.createElement('details');
 wrap.className='backup';
 wrap.innerHTML='<summary>备份与迁移进度</summary><p>在原浏览器下载备份，换设备或移动网页后再导入。仅保存'+include+'的编号。导入会保留当前进度并自动去重。</p>'+
  '<div><button type="button" class="'+style+'" data-pack>'+ico('save',16)+'备份进度</button>'+
  '<button type="button" class="'+style+'" data-merge>'+ico('plus',16)+'导入备份</button>'+
  '<input type="file" hidden accept=".json,application/json" aria-label="选择进度备份"></div>'+
  '<p role="status" data-message></p>';
 host.replaceChildren(wrap);
 const file=wrap.querySelector('input'),msg=wrap.querySelector('[data-message]'),choose=wrap.querySelector('[data-merge]');
 const snapshot=()=>Object.fromEntries(Object.entries(fields).map(([k,[items]])=>[k,[...items]]));
 wrap.querySelector('[data-pack]').onclick=()=>{
  const json=JSON.stringify({app:name,version:1,progress:snapshot()},null,2);
  dl(new Blob([json],{type:'application/json'}),name+'-进度备份.json');
  msg.textContent='可在另一份《'+name+'》中导入这个 JSON 文件。'
 };
 choose.onclick=()=>file.click();
 file.onchange=async()=>{
  const source=file.files[0];if(!source)return;
  choose.disabled=true;msg.textContent='正在检查备份…';
  try{
    if(source.size>128*1024)throw Error();
    const doc=JSON.parse(await source.text()),data=doc.progress;
    if(doc.app!==name||doc.version!==1||!data||Array.isArray(data)||Object.keys(data).length!==Object.keys(fields).length)throw Error();
    for(const [k,[,known]] of Object.entries(fields)){
       const a=data[k];
       if(!Array.isArray(a)||a.length>2000||a.some(id=>typeof id!=='string'||!known.has(id)))throw Error();
    }
    if(!host.isConnected)return;
    let added=0;
    for(const [k,[set]] of Object.entries(fields)){
       for(const id of data[k])if(!set.has(id)){set.add(id);added++}
    }
    const persisted=diary.merge(snapshot());
    refresh();
    msg.textContent='已合并，新增 '+added+' 项。'+(persisted?'':readableError()+'，请另存备份。')
  }catch{
    msg.textContent='无法导入。请选择《'+name+'》导出的完整 JSON 备份，大小不超过 128 KB。'
  }finally{file.value='';choose.disabled=false}
 };
}
