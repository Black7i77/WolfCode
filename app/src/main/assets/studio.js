'use strict';
const body=document.body,mobile=()=>matchMedia('(max-width:900px)').matches;
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('');
function createProject(name,files,starter=false){
  validate(files);
  const current=starter?'src/main.js':(own(files,'index.html')?'index.html':Object.keys(files)[0]);
  return {id:uid(),name,files:{...files},current,tabs:starter?[current,'style.css','index.html']:[current],starter};
}
let db;
try{db=JSON.parse(localStorage.getItem('wolfcode.1'))}catch{}
if(!db?.projects?.length){
  db={projects:[createProject('Lunar Ridge',moonFiles,true)],prefs:{size:mobile()?13:14,indent:2,wrap:false},profiles:[]};
}
let proj=db.projects.find(p=>p.id===db.last)||db.projects[0];
let docs=new Map(),collapsed=new Set(),searching=false,saving,failed=false,markedLine=null;
function save(){
  clearTimeout(saving);db.last=proj.id;
  try{
    localStorage.setItem('wolfcode.1',JSON.stringify(db));
    $('saveState').innerHTML=icon('CheckCheck')+'Saved locally';failed=false;
  }catch{
    $('saveState').innerHTML='<b class="err">Unsaved changes</b>';
    if(!failed)toast('Local storage full or blocked. Export your project ZIP.');
    failed=true;
  }
}
function schedule(){
  $('saveState').textContent='Saving…';clearTimeout(saving);saving=setTimeout(save,280);
}
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const cm=CodeMirror($('editor'),{
  matchBrackets:true,autoCloseBrackets:!mobile(),lineNumbers:true,indentUnit:db.prefs.indent,tabSize:db.prefs.indent,
  lineWrapping:db.prefs.wrap,inputStyle:mobile()?'contenteditable':'textarea',
  extraKeys:{
    Tab:ed=>ed.somethingSelected()?ed.indentSelection('add'):ed.replaceSelection(' '.repeat(db.prefs.indent)),
    'Shift-Tab':ed=>ed.indentSelection('subtract'),
    'Ctrl-/':ed=>ed.toggleComment(),'Cmd-/':ed=>ed.toggleComment(),
    'Ctrl-F':()=>findPanel(),'Cmd-F':()=>findPanel(),
    'Ctrl-S':()=>save(),'Cmd-S':()=>save()
  }
});
function prefs(){
  document.documentElement.style.setProperty('--fs',db.prefs.size+'px');
  document.documentElement.style.setProperty('--mobile-size',db.prefs.size+'px');
  cm.setOption('lineWrapping',db.prefs.wrap);
  for(const k of ['tabSize','indentUnit'])cm.setOption(k,db.prefs.indent);
  $('spaces').textContent='Spaces: '+db.prefs.indent;
  cm.refresh();
}
function cursor(){
  const pos=cm.getCursor();
  $('pos').textContent='Ln '+(pos.line+1)+', Col '+(pos.ch+1);
  if(markedLine)cm.removeLineClass(markedLine,'background','current');
  markedLine=cm.addLineClass(pos.line,'background','current');
}
cm.on('cursorActivity',cursor);
cm.on('changes',()=>{
  if(cm.getDoc()!==docs.get(proj.current))return;
  const before=language(proj.current);
  proj.files[proj.current]=cm.getValue();
  if(before!==language(proj.current))viewFile(proj.current,false);
  schedule();if(searching)search();queuePreview();
});
new ResizeObserver(()=>{if($('editor').clientHeight)cm.refresh()}).observe($('editor'));
function tabTo(page){
  if(!mobile())return;
  body.dataset.page=page;body.classList.remove('full');
  all('#nav button').forEach(b=>b.classList.toggle('selected',b.dataset.page===page));
  if(page==='code')requestAnimationFrame(()=>cm.refresh());
  if(page==='preview'&&frame===null&&!requiresRun&&!runner&&['js','css','html'].includes(language(proj.current).id))runPreview();
}
function viewFile(path,focus=true){
  if(!own(proj.files,path))return;
  proj.current=path;if(!proj.tabs.includes(path))proj.tabs.push(path);
  if(!docs.has(path))docs.set(path,new CodeMirror.Doc(proj.files[path],language(path).mime));
  if(cm.getDoc()!==docs.get(path)){
    if(markedLine)cm.removeLineClass(markedLine,'background','current');
    markedLine=null;cm.swapDoc(docs.get(path));
  }
  if(focus)tabTo('code');
  $('name').textContent=proj.name;document.title=proj.name+' · WolfCode';
  const total=Object.keys(proj.files).length;
  $('fileCount').textContent=total+(total===1?' file':' files');
  refreshLanguage();syncOutput();
  $('path').innerHTML=path.split('/').slice(0,-1).map(s=>'<span class="lead">'+esc(s)+'</span>'+icon('ChevronRight')).join('')+badge(path)+'<span class="ellips">'+esc(base(path))+'</span>';
  $('tabs').replaceChildren();
  for(let title of proj.tabs){
    const el=document.createElement('div');el.className='tab'+(title===path?' active':'');el.title=title;
    el.innerHTML=badge(title)+'<span>'+esc(base(title))+'</span>';
    el.tabIndex=0;el.onclick=()=>viewFile(title);el.onkeydown=e=>{if(e.key==='Enter'&&e.target===el)viewFile(title)};
    if(proj.tabs.length>1){
      const x=document.createElement('button');x.className='icon';x.title='Close '+title;x.innerHTML=icon('X');
      x.onclick=e=>{e.stopPropagation();let i=proj.tabs.indexOf(title);proj.tabs.splice(i,1);viewFile(path===title?proj.tabs[Math.max(0,i-1)]:path)};el.append(x);
    }
    $('tabs').append(el)
  }
  const active=$('tabs').querySelector('.active');
  if(active)active.scrollIntoView({block:'nearest',inline:'nearest'});
  tree();cursor();renderContext();schedule();
}
function tree(){
  $('tree').replaceChildren();
  function line(path,label,depth,dir){
    const el=document.createElement('div'),b=document.createElement('button');
    el.className='line'+(!dir&&path===proj.current?' active':'')+(!path?' root':'');
    b.style.paddingLeft=(depth*13+5+(dir?0:14))+'px';
    b.title=path||proj.name;
    b.innerHTML=(dir?icon(collapsed.has(path)?'ChevronRight':'ChevronDown')+(path?icon(collapsed.has(path)?'Folder':'FolderOpen'):''):badge(path))+'<span>'+esc(label)+'</span>';
    b.onclick=()=>{if(dir){collapsed.has(path)?collapsed.delete(path):collapsed.add(path);tree()}else viewFile(path)};
    el.append(b);
    if(!dir){
      let m=document.createElement('button');m.className='icon dots';m.innerHTML=icon('MoreHorizontal');m.title='Actions for '+path;
      m.onclick=()=>fileMenu(path);el.append(m);
      el.oncontextmenu=e=>{e.preventDefault();fileMenu(path)};
    }
    $('tree').append(el);
  }
  function walk(prefix,depth){
    let dirs=new Set(),files=[];
    for(const p of Object.keys(proj.files)){
      if(!p.startsWith(prefix))continue;
      let rest=p.slice(prefix.length);
      if(rest.includes('/'))dirs.add(rest.split('/')[0]);else files.push(rest);
    }
    for(const d of [...dirs].sort()){
      const path=prefix+d+'/';line(path,d,depth,true);if(!collapsed.has(path))walk(path,depth+1);
    }
    for(const f of files.sort((a,b)=>a.localeCompare(b)))line(prefix+f,f,depth,false)
  }
  line('',proj.name,0,true);if(!collapsed.has(''))walk('',1);
}
function fileMenu(f){
  menu(base(f),[
    action('Open file','FileCode',()=>viewFile(f)),
    action('Attach to agent','Paperclip',()=>{include(f);openAgent()}),
    action('Rename or move','Pencil',()=>askName('Rename file',f,newName=>{
      if(f===newName)return;
      addFile(newName,proj.files[f],f);
    })),
    action('Duplicate','Copy',()=>askName('Duplicate file',f.replace(/(\.[^/.]+)?$/,'-copy$1'),n=>addFile(n,proj.files[f]))),
    ...(Object.keys(proj.files).length>1?[action('Delete file','Trash2',()=>confirmBox('Delete file?',f+' will be removed from this project.','Delete',()=>{
      delete proj.files[f];if(proj.overrides)delete proj.overrides[f];docs.delete(f);proj.tabs=proj.tabs.filter(x=>x!==f);
      removeInclude(f);viewFile(proj.current===f?proj.tabs[0]||Object.keys(proj.files)[0]:proj.current);queuePreview();
    },true),'','danger')]:[])
  ])
}
function addFile(name,text='',old=null){
  safePath(name);
  if(own(proj.files,name))throw Error('This file already exists.');
  const files={...proj.files,[name]:text};if(old)delete files[old];
  validate(files);proj.files=files;
  if(old){if(proj.overrides)delete proj.overrides[old];docs.delete(old);proj.tabs=proj.tabs.map(f=>f===old?name:f);removeInclude(old)}
  collapsed.clear();viewFile(name);queuePreview();
}

function switchProject(p,run=false){
  save();proj=p;docs.clear();collapsed.clear();resetAgent();closeFrame();
  $('query').value='';setSearch(false);body.classList.remove('full','noout');
  requiresRun=!run;live=run;viewFile(proj.current);save();
  if(run)runPreview();else waitForRun();
  if(failed)toast('Project is in memory only. Export a ZIP before closing.');
}
function newProject(){
  const create=(name,files,example)=>askName('Create project',name,title=>{
    let p=createProject(title,files,example);db.projects.push(p);switchProject(p,true);
  });
  menu('New project',[
    action('Python playground','Terminal',()=>languageProject(byId.get('py')),'Run a Python example offline'),
    action('SQLite playground','Layers',()=>languageProject(byId.get('sql')),'Query a temporary loot database'),
    action('Choose a language','Braces',()=>languagePicker('project',languageProject),'50 starter examples'),
    action('Web starter','CodeXml',()=>create('My site',emptyFiles,false),'HTML, CSS and JavaScript'),
    action('Blank file','FilePlus2',()=>create('Untitled',{'index.html':''},false)),
    action('Lunar Ridge','MoonStar',()=>create('Lunar Ridge',moonFiles,true),'Editable canvas landscape')
  ])
}
function projects(){
  menu('Projects',[...db.projects.map(p=>action(p.name,'Box',()=>{if(p!==proj)switchProject(p)},Object.keys(p.files).length===1?'1 file':Object.keys(p.files).length+' files',p===proj?'active':'')),null,
    action('New project','Plus',newProject),action('Import files or ZIP','Upload',pick),
    action('Export ZIP','Download',exportZip),
    action('Rename project','Pencil',()=>askName('Rename project',proj.name,s=>{proj.name=s;viewFile(proj.current)})),
    ...(db.projects.length>1?[action('Delete project','Trash2',()=>confirmBox('Delete this project?','All local files in '+proj.name+' will be deleted. Export a ZIP first if you need a copy.','Delete',()=>{
      db.projects=db.projects.filter(p=>p!==proj);switchProject(db.projects[0])
    },true),'','danger')]:[])
  ])
}
async function pick(){
  $('picker').value='';
  if(!nativeHost){$('picker').click();return}
  try{
    const list=JSON.parse(await nativeCall('pick',{}));
    await importFiles(list.map(f=>new File([Uint8Array.from(atob(f.bytes),c=>c.charCodeAt(0))],f.name)));
  }catch(e){toast(e.message)}
}
$('picker').onchange=()=>importFiles([...$('picker').files]);
async function importFiles(list){
  if(!list.length)return;
  try{
    if(list.reduce((n,f)=>n+f.size,0)>2400000)throw Error('Choose up to 1.5 MB of text files.');
    if(list.some(f=>ext(f.name)==='zip')){
      if(list.length!==1)throw Error('Choose one ZIP at a time.');
      let f=list[0],files=await readZip(f),p=createProject(f.name.slice(0,-4)||'Imported',files);
      db.projects.push(p);switchProject(p);toast('ZIP imported as a separate project.');
    }else{
      const pairs=await Promise.all(list.map(async f=>[safePath(f.name),decoder.decode(await f.arrayBuffer())]));
      if(pairs.some(([p])=>own(proj.files,p))||new Set(pairs.map(a=>a[0])).size<pairs.length)throw Error('File name already in use. Rename it first.');
      const combined={...proj.files,...Object.fromEntries(pairs)};validate(combined);
      proj.files=combined;live=false;requiresRun=true;closeFrame();waitForRun();viewFile(pairs[0][0]);
    }
  }catch(err){show('Could not import',`<p>${esc(err.message)}</p><p>Choose UTF-8 text files or one ZIP of text files up to 1.5 MB uncompressed. Images and binaries are unsupported.</p>`)}
};
function setSearch(v){
  searching=v;$('tree').hidden=v;$('searchbox').hidden=!v;$('sideTitle').textContent=v?'Search':'Explorer';
  $('searchBtn').classList.toggle('selected',v);$('filesBtn').classList.toggle('selected',!v);
  if(v){search();$('query').focus()}
}
function side(v){
  if(!mobile()&&v===searching&&!body.classList.contains('noside')){body.classList.add('noside');$('searchBtn').classList.remove('selected');$('filesBtn').classList.remove('selected');return}
  body.classList.remove('noside');tabTo('files');setSearch(v);
}
function search(){
  let word=$('query').value.toLowerCase(),a=[];
  if(word)for(let [path,code] of Object.entries(proj.files)){
    let i=0;
    for(const line of code.split('\n')){
      const n=i++,ch=line.toLowerCase().indexOf(word);if(ch<0)continue;
      a.push({...action(base(path)+' · '+(n+1),'Search',()=>{
        viewFile(path);cm.setSelection({line:n,ch},{line:n,ch:ch+word.length});cm.scrollIntoView(cm.getCursor(),60)
      },line.slice(Math.max(ch-15,0),ch+54).trim()),file:path});
      if(a.length>=150)break;
    }
    if(a.length>=150)break;
  }
  items($('results'),a);if(!a.length)$('results').textContent=word?'No matches':'Search by text in any file.';
}
function findPanel(){
  show('Find and replace',`<label>Find<input autofocus id="needle" value="${esc(cm.getSelection().slice(0,400))}"></label><label>Replace with<input id="subst"></label><span id="hits" class="muted"></span><div class="actions"><button id="replaceAll" class="secondary">Replace all</button><button id="nextHit" class="primary">Find next</button></div>`);
  const update=()=>{const s=$('needle').value;const count=s?cm.getValue().split(s).length-1:0;$('hits').textContent=count+' matches in '+base(proj.current);$('nextHit').disabled=$('replaceAll').disabled=!count};
  $('needle').oninput=update;update();
  $('nextHit').onclick=()=>{
    const s=$('needle').value,t=cm.getValue();let i=t.indexOf(s,cm.indexFromPos(cm.getCursor('to')));if(i<0)i=t.indexOf(s);
    dismiss();cm.setSelection(cm.posFromIndex(i),cm.posFromIndex(i+s.length));cm.scrollIntoView(cm.getCursor(),60);cm.focus()
  };
  $('replaceAll').onclick=()=>{
    let t=cm.getValue().split($('needle').value).join($('subst').value);dismiss();replaceText(proj.current,t)
  }
}
function replaceText(path,t){
  const doc=docs.get(path);
  if(doc)doc.replaceRange(t,{line:0,ch:0},doc.posFromIndex(doc.getValue().length),'wolfcode');
  proj.files[path]=t;
}
function settings(){
  show('Editor settings',`<label>Font size<select id="size">${[12,13,14,15,16,18,20].map(n=>'<option value="'+n+'">'+n+' px</option>').join('')}</select></label><label>Indentation<select id="indent"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="8">8 spaces</option></select></label><label class="row"><input type="checkbox" id="wrap"> Wrap long lines</label><div class="actions"><button class="primary" id="set">Save settings</button></div>`);
  for(let k of ['size','indent'])$(k).value=db.prefs[k];$('wrap').checked=db.prefs.wrap;
  $('set').onclick=()=>{db.prefs={size:+$('size').value,indent:+$('indent').value,wrap:$('wrap').checked};dismiss();prefs();save()}
}
