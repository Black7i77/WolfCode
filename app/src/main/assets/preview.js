'use strict';
let frame=null,outputKey=null,live=true,requiresRun=false,pendingRun,logs=0;
function closeFrame(){
  finishEngine();
  clearTimeout(pendingRun);frame=null;outputKey=null;$('screen').replaceChildren();$('console').replaceChildren();logs=0;$('count').textContent='';
}
function outTab(preview){
  $('screen').hidden=!preview;$('console').hidden=preview;
  $('see').classList.toggle('active',preview);$('log').classList.toggle('active',!preview);
}
function flagLive(){
  $('auto').classList.toggle('on',live);$('auto').innerHTML='<span class="dot"></span>'+(live?'Live':'Manual');
}
function note(s){$('screen').innerHTML=`<div style="padding:20px;text-align:center" class="muted">${esc(s)}</div>`}
function waitForRun(){flagLive();outTab(true);note('Review this project before you run it. Choose Run to start the preview.')}
function logLine(text,error=false){
  if(logs>=200)return;
  const line=document.createElement('div');line.className=error?'err':'';line.textContent=text.slice(0,3500);
  if(!logs)$('console').replaceChildren();
  $('console').append(line);$('count').textContent=++logs;
  if(error)$('count').classList.add('err');
  $('console').scrollTop=$('console').scrollHeight;
}
window.addEventListener('message',e=>{
  if(frame&&e.source===frame.contentWindow&&e.data?.kind==='wc-log'&&typeof e.data.text==='string')logLine(e.data.text,!!e.data.error);
});
function installConsole(){
  const output=(error,args)=>{
    let text;
    try{text=args.map(v=>typeof v==='object'&&v!==null?JSON.stringify(v):String(v)).join(' ')}catch{text='[Object]'}
    parent.postMessage({kind:'wc-log',text:text.slice(0,3500),error},'*');
  };
  for(let method of ['log','info','warn','error','debug'])console[method]=(...a)=>output(method==='error',a);
  addEventListener('error',e=>output(true,[e.message||'Could not load a resource',e.lineno?'(line '+e.lineno+')':'']));
  addEventListener('unhandledrejection',e=>output(true,[e.reason]));
  document.addEventListener('click',e=>{let a=e.target.closest&&e.target.closest('a');if(a&&!a.getAttribute('href')?.startsWith('#'))e.preventDefault()},true);
}
function buildPage(html,path){
  // Resolve relative paths in a detached document, preserving head and body.
  // Only the opaque sandbox executes the assembled document.
  const root=document.implementation.createHTMLDocument('');
  root.documentElement.innerHTML=html;
  root.querySelectorAll('iframe,object,embed,base,meta[http-equiv],link:not([rel="stylesheet"])').forEach(el=>el.remove());
  for(let el of root.querySelectorAll('script[src],link[rel="stylesheet"]')){
    const script=el.localName==='script';
    const src=el.getAttribute(script?'src':'href')||'';
    let file;
    try{
      const url=new URL(src,'https://project.invalid/'+path);
      if(url.origin==='https://project.invalid')file=decodeURIComponent(url.pathname.slice(1));
    }catch{}
    if(!own(proj.files,file||'')){
      logLine('Missing or external resource skipped: '+src,true);el.remove();continue;
    }
    const replacement=root.createElement(script?'script':'style');
    if(script&&el.type==='module')replacement.type='module';
    replacement.textContent=proj.files[file].replace(script?/<\/script/gi:/<\/style/gi,s=>'<\\/'+s.slice(2));
    el.replaceWith(replacement);
  }
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'; frame-src 'none'; connect-src 'none'"><meta name="referrer" content="no-referrer"><script>(${installConsole.toString()})();</script>`+root.head.innerHTML+'</head>'+root.body.outerHTML+'</html>';
}
let runner=null,monitor;
function finishEngine(message='',error=false){
  if(!runner)return;
  clearTimeout(monitor);
  const rt=runner;
  runner=null;rt.box.remove();
  $('stop').hidden=true;
  if(message)outputLine(message,error?'err':'finished');
}
function outputLine(text,cls){
  const div=document.createElement('div');div.className=cls;
  div.textContent=text;$('console').append(div);return div;
}
function consoleStart(label){
  outTab(false);$('console').replaceChildren();
  outputLine(label+'   /   '+proj.current,'runTitle');
  note('Results appear in Console.');
}
function showTable(data){
  if(!Array.isArray(data.columns)||!Array.isArray(data.rows))return;
  const section=outputLine('','sqlResult'),table=document.createElement('table');
  const draw=(values,tag)=>{
    if(!Array.isArray(values))return;
    const tr=document.createElement('tr');table.append(tr);
    for(const v of values.slice(0,24)){
      let cell=document.createElement(tag);cell.textContent=String(v).slice(0,512);tr.append(cell);
    }
  };
  draw(data.columns,'th');for(let row of data.rows.slice(0,150))draw(row,'td');
  section.append(table);
  section.append(document.createTextNode(data.rows.length+' row'+(data.rows.length===1?'':'s')+(data.cut?' · Results truncated':'')));
}
window.addEventListener('message',e=>{
  if(!runner||e.source!==runner.box.contentWindow)return;
  if(e.data?.kind==='wolf-ready'&&!runner.sent){
    const {engine,box,code}=runner;
    runner.sent=true;
    box.contentWindow.postMessage({engine,source:engine==='py'?engineBytes.python:engineBytes.sql,
      code,wasm:engine==='sql'?engineBytes.wasm:''},'*');return
  }
  if(e.data?.kind!=='wolf-runner')return;
  const data=e.data.data;
  if(!data||typeof data!=='object')return;
  if(data.rows)showTable(data);
  if(typeof data.text==='string')outputLine(data.text.slice(0,60200),'programOutput');
  if(data.done)finishEngine(data.error?String(data.error).slice(0,2600):'Finished',!!data.error);
});
function beginEngine(engine){
  consoleStart(engine==='py'?'Python · Skulpt':'SQLite · In memory');
  const box=document.createElement('iframe');
  box.hidden=true;box.title='Temporary code runner';box.setAttribute('sandbox','allow-scripts');
  runner={box,engine,code:proj.files[proj.current],sent:false};
  if(location.protocol==='http:'&&!nativeHost)box.src='/compute.html';
  else box.srcdoc=`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:; child-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'"><script>(${isolatedRunner.toString()})();</script>`;
  monitor=setTimeout(()=>finishEngine('Runtime did not respond in time. Update your browser or WebView and try again.',true),9000);
  body.append(box);$('stop').hidden=false;
}
$('stop').onclick=()=>finishEngine('Stopped.');
function targetFor(m){
  return ['html','css','js'].includes(m.id)?'web':m.id+'/'+proj.current;
}
function syncOutput(){
  const m=language(proj.current);
  $('auto').hidden=!['html','css','js','svg'].includes(m.id);
  if(outputKey && outputKey!==targetFor(m)){
    closeFrame();outTab(true);
    note(runnable.has(m.id)?'Choose Run for '+proj.current+'.':m.name+' is available for editing. Export the ZIP to use your own tools.');
  }
}
function runPreview(){
  closeFrame();requiresRun=false;flagLive();syncOutput();
  $('console').innerHTML='<div class="muted">No messages for this run.</div>';$('count').className='';
  const path=proj.current,m=language(path),code=proj.files[path];
  outputKey=targetFor(m);
  if(m.id==='py'||m.id==='sql'){beginEngine(m.id);return}
  if(m.id==='json'){
    consoleStart('JSON validation');
    try{
      const data=JSON.parse(code);
      outputLine('Valid JSON','ok');
      const text=JSON.stringify(data,null,2);
      outputLine(text.slice(0,50000)+(text.length>50000?'\n… Preview truncated.':''),'programOutput')
    }catch(e){outputLine(e.message,'err')}
    return
  }
  outTab(true);
  if(m.id==='svg'){
    const img=new Image();img.alt='SVG preview';img.className='svgView';
    img.onerror=()=>{if(img.parentNode)note('Could not load this SVG. Check its XML and namespace.')};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(code);$('screen').append(img);return
  }
  if(!runnable.has(m.id)){
    note(m.name+' is available for editing and highlighting. Use Export ZIP to run it with your own tools.');
    return
  }
  let file=m.id==='html'?path:own(proj.files,'index.html')?'index.html':Object.keys(proj.files).find(k=>detect(k).id==='html');
  let html;
  if(file)html=proj.files[file];
  else if(m.id==='js'){html='<body><script src="/'+encodeURI(path).replace(/#/g,'%23')+'"></script></body>';file='index.html';outTab(false)}
  else{note('Link this stylesheet from an HTML file to preview it.');return}
  const page=buildPage(html,file);
  frame=document.createElement('iframe');frame.title='Project preview';
  frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('referrerpolicy','no-referrer');
  frame.srcdoc=page;$('screen').replaceChildren(frame);
}
function queuePreview(){
  clearTimeout(pendingRun);
  if(!live||requiresRun||!['html','css','js','svg'].includes(language(proj.current).id))return;
  const path=proj.current;
  pendingRun=setTimeout(()=>{if(path===proj.current)runPreview()},620);
}
function runNow(){
  body.classList.remove('noout');
  if(mobile()){requiresRun=true;tabTo('preview')}
  runPreview()
}

function toggleOutput(){
  if(mobile()&&body.dataset.page==='preview'){tabTo('code');return}
  body.classList.remove('full');body.classList.toggle('noout');
}
$('see').onclick=()=>outTab(true);$('log').onclick=()=>outTab(false);
$('refresh').onclick=runPreview;$('run').onclick=runNow;
$('auto').onclick=()=>{live=!live;flagLive();if(live)runPreview();else clearTimeout(pendingRun)};
$('toggleOutput').onclick=$('hideOut').onclick=toggleOutput;
$('expand').onclick=()=>{
  if(mobile()){tabTo('preview');return}
  body.classList.toggle('full');$('expand').innerHTML=icon(body.classList.contains('full')?'Minimize2':'Maximize2')
};
const split=$('split');
split.onpointerdown=e=>{split.setPointerCapture(e.pointerId);split.classList.add('drag');$('screen').style.pointerEvents='none'};
split.onpointermove=e=>{
  if(!split.hasPointerCapture(e.pointerId))return;
  const box=$('work').getBoundingClientRect();
  $('work').style.setProperty('--out',Math.max(18,Math.min(77,(box.bottom-e.clientY)*100/box.height))+'%');
};
split.onlostpointercapture=()=>{split.classList.remove('drag');$('screen').style.pointerEvents=''};
