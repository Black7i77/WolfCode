'use strict';
const $=id=>document.getElementById(id);
const all=s=>Array.from(document.querySelectorAll(s));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const esc=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const icon=n=>`<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[n]||glyphs.FileText}</svg>`;
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
all('button[title]').forEach(e=>e.setAttribute('aria-label',e.title));
const base=p=>p.split('/').pop(),ext=p=>base(p).split('.').pop().toLowerCase();
const modal=$('modal'),content=$('content');
function show(title,html,wide=false){
  modal.className=wide?'wide':'';
  modal.querySelector('b').textContent=title;content.innerHTML=html;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  let focus=content.querySelector('[autofocus]');
  if(focus)focus.focus();
}
function dismiss(){modal.close();content.replaceChildren()}
$('close').onclick=dismiss;
modal.oncancel=()=>content.replaceChildren();
function action(label,ico,fn,sub='',cls=''){return {label,ico,fn,sub,cls}}
function items(target,arr){
  target.replaceChildren();
  for(const a of arr){
    if(!a){target.append(document.createElement('hr'));continue}
    const b=document.createElement('button');
    b.className='item '+(a.cls||'');
    b.innerHTML=(a.file?badge(a.file):icon(a.ico))+`<span class="grow">${esc(a.label)}${a.sub?'<small>'+esc(a.sub)+'</small>':''}</span>`+(a.cls==='active'?icon('Check'):'');
    b.onclick=()=>{if(modal.open)dismiss();a.fn()};target.append(b);
  }
}
function menu(title,arr){show(title,'<div id="list" class="items"></div>');items($('list'),arr)}
function confirmBox(title,msg,label,fn,danger=false){
  show(title,`<p>${esc(msg)}</p><div class="actions"><button id="cancel">Cancel</button><button class="${danger?'secondary danger':'primary'}" id="yes">${esc(label)}</button></div>`);
  $('cancel').onclick=dismiss;$('yes').onclick=()=>{dismiss();fn()};
}
function askName(title,value,fn,placeholder=''){
  show(title,`<form id="nameForm"><input autofocus required id="newName" aria-label="Name" maxlength="150" value="${esc(value)}" placeholder="${esc(placeholder)}"><div id="warning" class="err"></div><div class="actions"><button class="primary">${esc(title)}</button></div></form>`);
  $('newName').select();
  $('nameForm').onsubmit=e=>{e.preventDefault();const s=$('newName').value.trim();if(!s)return;
    try{fn(s);dismiss()}catch(err){$('warning').textContent=err.message}
  }
}
let toastTimer;
function toast(s){
  clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,3400);
}
function safePath(s){
  if(typeof s!=='string'||!s||s.length>150||s.trim()!==s||/[\\:*?"<>|\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(s)||s.split('/').some(v=>!v||v.trim()!==v||v.endsWith('.')||['__proto__','prototype','constructor'].includes(v)||/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i.test(v)))throw Error('Use a relative path such as src/app.js.');
  return s;
}
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
function validate(files){
  const paths=Object.keys(files),names=new Set(paths.map(s=>s.toLowerCase()));
  if(!paths.length||paths.length>120)throw Error('Choose 1 to 120 text files.');
  if(names.size<paths.length)throw Error('Duplicate file names.');
  let n=0;
  for(let path of paths){
    safePath(path);
    let parts=path.toLowerCase().split('/');while(parts.length>1){parts.pop();if(names.has(parts.join('/')))throw Error('A folder and file have the same path.')}
    if(typeof files[path]!=='string'||files[path].includes('\0'))throw Error('Only UTF-8 text files are supported.');
    n+=encoder.encode(files[path]).length;
  }
  if(n>1500000)throw Error('The project size limit is 1.5 MB.');
}
// Small UTF-8 store-only ZIP writer. The reader also accepts deflated entries.
const crcTable=Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i});
function crc(bytes){let n=-1;for(let b of bytes)n=crcTable[(n^b)&255]^(n>>>8);return (n^-1)>>>0}
function makeZip(files){
  validate(files);
  let chunks=[],central=[],n=0,size=0;
  const u16=(v,k,x)=>v.setUint16(k,x,true),u32=(v,k,x)=>v.setUint32(k,x,true);
  for(let [path,text] of Object.entries(files)){
    let name=encoder.encode(path),data=encoder.encode(text),sum=crc(data);
    let a=new DataView(new ArrayBuffer(30)),b=new DataView(new ArrayBuffer(46));
    u32(a,0,0x04034b50);u32(b,0,0x02014b50);u16(b,4,20);u32(b,42,n);
    for(let [v,i] of [[a,4],[b,6]]){
      u16(v,i,20);u16(v,i+2,2048);u16(v,i+8,33);u32(v,i+10,sum);
      u32(v,i+14,data.length);u32(v,i+18,data.length);u16(v,i+22,name.length);
    }
    chunks.push(a,name,data);central.push(b,name);n+=30+name.length+data.length;size+=46+name.length;
  }
  let end=new DataView(new ArrayBuffer(22));
  u32(end,0,0x06054b50);u16(end,8,central.length/2);u16(end,10,central.length/2);u32(end,12,size);u32(end,16,n);
  return new Blob([...chunks,...central,end],{type:'application/zip'});
}
async function readZip(file){
  const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer);
  const at=i=>v.getUint32(i,true),short=i=>v.getUint16(i,true),files=Object.create(null);
  let end=bytes.length-22,total=0;
  while(end>=0&&at(end)!==0x06054b50)end--;
  if(end<0||short(end+10)>260)throw Error('Invalid ZIP or too many entries.');
  let offset=at(end+16);
  for(let i=0;i<short(end+10);i++){
    const o=offset;
    if(at(o)!==0x02014b50||short(o+8)&1)throw Error('Invalid or encrypted archive.');
    const len=short(o+28),path=decoder.decode(bytes.slice(o+46,o+46+len));
    offset+=46+len+short(o+30)+short(o+32);
    if(path.endsWith('/')||path.startsWith('__MACOSX/')||base(path)==='.DS_Store')continue;
    safePath(path);
    if(own(files,path))throw Error('Duplicate file in ZIP.');
    const local=at(o+42),start=local+30+short(local+26)+short(local+28),method=short(o+10),size=at(o+24);
    if((total+=size)>1500000)throw Error('The project size limit is 1.5 MB.');
    let data=bytes.slice(start,start+at(o+20));
    if(method===8){
      const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      data=new Uint8Array(size);let pos=0;
      while(true){let {done,value}=await reader.read();if(done)break;if(pos+value.length>size){reader.cancel();throw Error('Invalid ZIP size.')}data.set(value,pos);pos+=value.length}
      if(pos!==size)throw Error('Incomplete ZIP.');
    }else if(method)throw Error('Use a stored or deflated ZIP.');
    if(data.length!==size||crc(data)!==at(o+16))throw Error('Damaged ZIP entry.');
    files[path]=decoder.decode(data);
  }
  validate(files);
  return files;
}
const nativeHost=location.hostname==='wolfcode.invalid';
let port,seq=0;
const calls=new Map();
window.addEventListener('message',ev=>{
  if(nativeHost&&!port&&ev.data==='wolfcode.port'&&ev.ports.length&&(ev.source==null||ev.source===window)){
    port=ev.ports[0];
    port.onmessage=e=>{
      const {id,error,value}=JSON.parse(e.data);
      if(!calls.has(id))return;
      const {yes,no}=calls.get(id);calls.delete(id);error?no(Error(error)):yes(value);
    };
  }
});
function nativeCall(op,args){
  return new Promise((yes,no)=>{
    if(!port)return no(Error('Android connection is unavailable. Reopen WolfCode.'));
    let id=++seq;calls.set(id,{yes,no});port.postMessage(JSON.stringify({op,id,...args}));
    setTimeout(()=>{if(calls.delete(id))no(Error('Request timed out.'))},150000);
  })
}
async function exportZip(){
  try{
    const blob=makeZip(proj.files),filename=proj.name.replace(/[^a-z0-9_-]/ig,'_')+'.zip';
    if(nativeHost){
      const reader=new FileReader();
      reader.onload=()=>nativeCall('export',{filename,data:reader.result.split(',')[1]}).then(toast).catch(e=>toast(e.message));
      reader.readAsDataURL(blob);
    }else{
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }
  }catch(e){toast(e.message)}
}
