'use strict';
function help(){
  show('WolfCode · Quick guide',`<p><b>Work locally</b></p>
  <p>Tap the project name to create a workspace, switch projects or export a ZIP. Keep backups. Clearing app or browser data erases local projects. Only open one copy at a time.</p>
  <p><b>WolfCode 0.2 · 50 languages and formats</b></p><p>Tap the language beside the file path to choose highlighting. Open the project menu and select New project to start a language example. Use Ctrl Shift L for the language picker and Ctrl / for comments in supported modes.</p>
  <p><b>Run locally</b></p><p>Run Python with Skulpt or SQL with SQLite. Each run starts fresh and has a six-second limit. Python supports a subset of Python 3 and its library. File access, pip and interactive input are outside this build. JSON validation and SVG image preview are also available.</p>
  <p><b>Run a preview</b></p><p>Use index.html with relative stylesheets and classic scripts. Network imports, npm, servers and compiling are outside this preview. Run only code you trust. Tap Live to pause automatic updates. Check Console for errors.</p>
  <p><b>Bring an agent</b></p><p>Open Agent. Select Clipboard to use a chat app or add an endpoint. Attach files with the paperclip. Direct connections send those files, your request and up to three earlier exchanges in this chat to the selected URL. Keys stay in memory until you remove them or close WolfCode. Refreshing clears chat and pending edits.</p>
  <p><b>Keyboard</b></p><p>Ctrl K for commands · Ctrl Enter to run · Ctrl F to find and replace · Ctrl S to save.</p>
  <div class="actions"><button id="licenses">Licences</button><button id="guide" class="secondary">Agent guide</button></div>`);
  $('guide').onclick=connectionHelp;$('licenses').onclick=async()=>{
    const notices=window.wolfNotices||await (await fetch('notices.txt')).text();
    show('Open source licences','<pre style="max-height:65vh">'+esc(notices)+'</pre>',true)
  }
}
function palette(){
  const commands=[
    action('New file','FilePlus2',newFile),action('New project','Plus',newProject),
    action('File language','Braces',()=>languagePicker()),action('Start from example','CodeXml',()=>languagePicker('project',languageProject)),
    action('Projects','Box',projects),action('Import files or ZIP','Upload',pick),action('Export ZIP','Download',exportZip),
    action('Agent connections','PlugZap',connections),action('Open agent','Sparkles',openAgent),
    action('Search project','Search',()=>{body.classList.remove('noside');tabTo('files');setSearch(true)}),
    action('Editor settings','Settings',settings),action('Find and replace','Replace',findPanel),
    action('Current file actions','FileCode',()=>fileMenu(proj.current)),action('Run preview','Play',runNow),action('Quick guide','CircleHelp',help)
  ];
  show('Workspace',`<input id="filter" autofocus placeholder="Find files or commands" aria-label="Find files or commands"><div class="items" id="matches"></div>`);
  const update=()=>{
    const q=$('filter').value.trim().toLowerCase();
    const files=Object.keys(proj.files).map(f=>({...action(f,'FileText',()=>viewFile(f)),file:f}));
    items($('matches'),[...commands,...files].filter(a=>a.label.toLowerCase().includes(q)));
    if(!$('matches').children.length)$('matches').textContent='No results'
  };
  $('filter').oninput=update;$('filter').onkeydown=e=>{if(e.key==='Enter')$('matches').firstElementChild?.click()};update();
}
$('right').onclick=()=>{$('right').classList.toggle('on',!body.classList.toggle('noagent'))};
$('right').classList.add('on');
$('settings').onclick=$('spaces').onclick=settings;
$('help').onclick=help;
$('download').onclick=exportZip;
$('project').onclick=$('more').onclick=projects;
$('newFile').onclick=()=>newFile();
$('lang').onclick=$('langPick').onclick=()=>languagePicker();$('upload').onclick=pick;
$('filesBtn').onclick=()=>side(false);$('searchBtn').onclick=()=>side(true);
$('mobileSearch').onclick=()=>side(!searching);
$('query').oninput=search;
$('undo').onclick=()=>cm.undo();$('redo').onclick=()=>cm.redo();
$('find').onclick=findPanel;
$('sourceMenu').onclick=()=>fileMenu(proj.current);
$('mobileMenu').onclick=$('cmd').onclick=palette;
all('#nav button').forEach(b=>b.onclick=()=>tabTo(b.dataset.page));
window.addEventListener('keydown',e=>{
  if(modal.open)return;
  if(e.key==='Escape'){body.classList.remove('full');if(mobile())tabTo('code');return}
  if(!e.ctrlKey&&!e.metaKey)return;
  const fn={l:e.shiftKey?()=>languagePicker():null,k:palette,enter:runNow,s:()=>{save();if(!failed)toast('Saved locally')}}[e.key.toLowerCase()];
  if(fn){e.preventDefault();e.stopPropagation();fn()}
},true);
window.wolfBack=()=>{
  if(modal.open){dismiss();return true}
  if(mobile()&&body.dataset.page!=='code'){tabTo('code');return true}
  save();return false
};
prefs();resetAgent();viewFile(proj.current,false);outTab(true);
if(proj.starter&&JSON.stringify(proj.files)===JSON.stringify(moonFiles))runPreview();
else{requiresRun=true;live=false;waitForRun()}
save();
