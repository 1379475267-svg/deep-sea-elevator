'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 arrow:'M4 12h16m-6-6 6 6-6 6',left:'M19 12H5m6-6-6 6 6 6',down:'M12 3v18m-6-6 6 6 6-6',
 up:'M12 21V3m-6 6 6-6 6 6',chev:'m8 5 7 7-7 7',v:'m5 9 7 7 7-7',
 close:'M6 6l12 12M18 6 6 18',pin:'M12 22C7 16 4 12 4 9a8 8 0 0 1 16 0c0 3-3 7-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 book:'M3 5c3-1.5 6-1.5 9 .6 3-2.1 6-2.1 9-.6v15c-3-1.5-6-1.4-9 .5C9 18.6 6 18.5 3 20V5Zm9 .6v14.5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5.5 5.5',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',out:'M6 18 18 6M6 6h12v12',
 heart:'M12 21C5 16 2 12 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 4-3 8-10 13Z',
 mark:'M6 3h12v18l-6-4-6 4Z',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 check:'m4 12 5 5L20 6',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7h.01',
 aperture:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM1 12h5m12 0h5M12 1v5m0 12v5M12 11v2',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',layers:'m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 play:'M6 3v18l14-9Z',pause:'M8 4v16M16 4v16',plus:'M12 4v16M4 12h16',
 waves:'M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 lamp:'M9 21h6M9 17h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9z',
 swap:'M3 8h18l-5-5m5 13H3l5 5',image:'M3 4h18v16H3ZM4 17l6-6 4 4 3-3 4 5M16 8h.3',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.5 7.5l-3 6-6 3 3-6Z',
 star:'m12 2 3 7 7 .5-5.4 4.9 1.6 7L12 17.5l-6.2 3.9 1.6-7L2 9.5 9 9Z'};
function ico(k,s=18,active=false){
 return '<svg class="i" aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="'+(active?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
}
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const ext=(href,label)=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' '+ico('out',14)+'</a>';
const pad=n=>('0'+n).slice(-2);
function dl(blob,name){let a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function dlCanvas(c,name){c.toBlob(blob=>blob?dl(blob,name):toast('此浏览器无法导出，请试用新版桌面浏览器'))}
function csv(rows,name){
 const cell=s=>{let t=String(s??'');return '"'+(/^\s*[=@+\-]/.test(t)?"'":'')+t.replace(/"/g,'""')+'"'};
 dl(new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'}),name)
}
function toast(txt){let t=$('#notice');t.textContent=txt;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2800)}
function journal(key){
 let obj={},writable=true;
 try{obj=JSON.parse(localStorage.getItem(key))||{};if(typeof obj!=='object'||Array.isArray(obj))obj={};localStorage.setItem(key,JSON.stringify(obj))}catch{writable=false}
 function merge(next){
  Object.assign(obj,next);
  try{localStorage.setItem(key,JSON.stringify(obj));writable=true}catch{writable=false}
  return writable
 }
 return {get:(k,d)=>Object.hasOwn(obj,k)?obj[k]:d,store:(k,v)=>merge({[k]:v}),merge,ok:()=>writable}
}
function readableError(){return '浏览器限制了本地存储，进度只在本页有效'}
const cq=(v,a,b)=>Math.max(a,Math.min(b,v));
function fitText(g,text,x,y,max,size,font,min=12){
 const set=()=>g.font=font.replace('$',size);set();
 while(g.measureText(text).width>max&&size>min){size--;set()}
 g.fillText(text,x,y,max);
}
function art(n,w,h){let e=document.createElement('canvas');e.width=w;e.height=h;if(n)e.setAttribute('aria-label',n);return e}
function fxIcons(scope=document){scope.querySelectorAll('[data-icon]').forEach(e=>{e.innerHTML=ico(e.dataset.icon,+(e.dataset.size||18))})}
function initDialog(modal){
 modal.addEventListener('click',e=>{
   if(e.target!==modal)return;const b=modal.getBoundingClientRect();
   if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)modal.close()
 });
 modal.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('locked')});
}
function show(modal,html){
 modal.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0;document.body.classList.add('locked');
 const x=modal.querySelector('button[data-close]');if(x){x.onclick=()=>modal.close();x.focus({preventScroll:true})}
}
function modTop(label,extra=''){
 return '<header class="modtop"><h2>'+esc(label)+'</h2><div class="modactions">'+extra+'<button class="round" type="button" data-close aria-label="关闭">'+ico('close',22)+'</button></div></header>'
}
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
