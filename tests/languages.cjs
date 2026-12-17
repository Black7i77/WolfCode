// Run with the local launcher and again with URL=file:///.../WolfCode-v0.2.html.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.URL||'http://127.0.0.1:48741/'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--no-proxy-server']})
 try {
  for(const mobile of [false,true]){
   const p=await b.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:360,height:780}:{width:1280,height:800}})
   const errors=[],external=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
   p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url())})
   p.setDefaultTimeout(8900)
   await p.goto(url)
   const click=s=>mobile?p.tap(s):p.click(s)
   const menu=t=>p.locator('#list button').filter({hasText:t}).first().click()
   const text=t=>p.waitForFunction(t=>$('console').textContent.includes(t),t)
   const edit=s=>p.evaluate(s=>cm.setValue(s),s)
   const here=()=>p.evaluate(()=>[proj.current,language(proj.current).id,cm.getOption('mode'),cm.getValue()])
   const probe=await p.evaluate(()=>{
    const box=document.createElement('div')
    document.body.append(box)
    const editor=CodeMirror(box,{})
    const errors=[]
    for(const m of catalogue){
     try{
      editor.swapDoc(new CodeMirror.Doc(m.code,m.mime))
      const tokens=[]
      for(let i=0;i<editor.lineCount();i++)tokens.push(...editor.getLineTokens(i,true))
      if(editor.getMode().name==='null'||!tokens.some(t=>t.type)||tokens.map(t=>t.string).join('')!==m.code.replace(/\n/g,''))errors.push([m.id,editor.getMode().name,'tokens'])
      if(detect(m.path)!==m||detect('src/'+m.path.toUpperCase(),m.code)!==m)errors.push([m.id,'file'])
      for(const ext of m.aliases)if(detect('sample.'+ext)!==m)errors.push([m.id,ext])
      validate({[m.path]:m.code})
     }catch(e){errors.push([m.id,e.message])}
    }
    box.remove()
    return [catalogue.length,byId.size,errors]
   })
   assert.deepEqual(probe,[50,51,[]])
   console.log('PASS 50 starters, aliases, CodeMirror tokens and file detection')
   const original=await here()
   if(mobile)await click('#langPick')
   else {await p.evaluate(()=>cm.focus());await p.keyboard.press('Control+Shift+l')}
   await p.fill('#filterLang','Godot')
   await click('[data-lang=gd]')
   assert.deepEqual(await here(),[original[0],'gd','text/x-gdscript',original[3]])
   await p.reload();await p.waitForSelector('#langPick')
   assert.equal((await here())[1],'gd')
   await click('#langPick');await click('[data-lang=auto]')
   assert.deepEqual(await here(),original)
   if(mobile)await click('#nav [data-page=files]')
   await click('#newFile');await p.fill('#newName','src/test')
   await click('#allLang');await p.fill('#filterLang','rust')
   await click('[data-lang=rs]');assert(await p.isChecked('#useExample'))
   await click('#nameForm button')
   assert.deepEqual((await here()).slice(0,3),['src/main.rs','rs','text/x-rustsrc'])
   assert((await here())[3].includes('fn main()'))
   await click('#run');assert((await p.textContent('#screen')).includes('Rust is available for editing'))
   console.log('PASS manual selection, reload, reset, filtered nested starter, edit-only hint')
   const start=async(label,id)=>{
    await click('#project');await menu('New project');await menu(label)
    if(id){await p.fill('#filterLang',id);await click('[data-lang='+id+']')}
    await click('#nameForm button')
   }
   await start('Python playground')
   await text('Total: 885');await text('Finished')
   await edit('import math\nprint(math.sqrt(81) + 133)')
   await click('#run');await text('142')
   await edit('if :');await click('#run');await text('SyntaxError')
   await edit('while True:\n    pass');await click('#run');await click('#stop');await text('Stopped.')
   assert(await p.evaluate(()=>!runner && !document.querySelector('iframe')))
   await start('SQLite playground')
   await text('3 rows');await text('Finished')
   assert.equal(await p.textContent('#console tr:nth-child(2) td:first-child'),'Moonblade')
   await click('#run');await text('3 rows')
   await edit('SELECT count(*) FROM loot;');await click('#run');await text('no such table')
   await edit("WITH RECURSIVE c(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM c WHERE n<200) SELECT n FROM c;")
   await click('#run');await text('Results truncated')
   assert.equal(await p.locator('#console tr').count(),151)
   console.log('PASS Python output, standard library, syntax error, stop, SQLite results, isolation and limits')
   await start('Choose a language','json');await text('Valid JSON')
   await edit('{bad}');await click('#run');assert((await p.textContent('#console .err')).length>3)
   await start('Choose a language','svg')
   await p.waitForFunction(()=>document.querySelector('#screen img')?.naturalWidth>0)
   await start('Choose a language','js');await text('Moonblade')
   await p.evaluate(()=>{addFile('script','');cm.setValue('#!/usr/bin/env python3\nprint(11)')})
   assert.equal((await here())[1],'py')
   assert.equal(await p.textContent('#lang'),'Python')
   assert.deepEqual(external,[]);assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS JSON, SVG, JavaScript, shebang and offline check',mobile?'phone':'desktop')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
