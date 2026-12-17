// Exercise the bundled web UI before/after an update at the same Android origin.
// Usage: node tests/upgrade.cjs /path/to/old.apk /path/to/new.apk
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const JSZip=require('jszip')
;(async()=>{
 const releases=await Promise.all(process.argv.slice(2,4).map(path=>JSZip.loadAsync(fs.readFileSync(path))))
 assert.equal(releases.length,2,'Pass the old and new APK paths.')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--no-proxy-server']})
 try{
  let version=0
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:812}})
  p.setDefaultTimeout(7500)
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  await p.route('https://wolfcode.invalid/**',async r=>{
   const name=new URL(r.request().url()).pathname
   const file=releases[version].file('assets'+name)
   if(!file)return r.abort()
   const type={js:'text/javascript',html:'text/html',css:'text/css',ttf:'font/ttf',svg:'image/svg+xml',txt:'text/plain'}[name.split('.').pop()]
   return r.fulfill({contentType:type,body:await file.async('nodebuffer')})
  })
  await p.goto('https://wolfcode.invalid/index.html')
  await p.waitForSelector('#editor .CodeMirror')
  await p.evaluate(()=>{
    addFile('scripts/keep.py','print("Still here", 6 * 7)')
    addFile('scripts/player.gd','extends Node2D\n')
    viewFile('scripts/keep.py')
    db.prefs.wrap=true
    save()
  })
  const old=await p.evaluate(()=>JSON.parse(localStorage.getItem('wolfcode.1')))
  version=1
  await p.reload()
  await p.waitForSelector('#langPick')
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('wolfcode.1'))),old)
  assert.equal(await p.textContent('#langPick'),'Python')
  await p.tap('#run')
  await p.waitForFunction(()=>$('console').textContent.includes('Still here 42'))
  await p.tap('#nav [data-page=files]')
  await p.tap('#tree button[title="scripts/player.gd"]')
  assert.equal(await p.textContent('#langPick'),'GDScript')
  assert.equal(await p.evaluate(()=>cm.getValue()),'extends Node2D\n')
  assert.deepEqual(issues,[])
  console.log('PASS persisted v0.1 workspace, preferences and files. Both versions loaded from APK assets in simulated WebView.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
