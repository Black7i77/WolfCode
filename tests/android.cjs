const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--no-proxy-server']})
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:384,height:811}})
 p.setDefaultTimeout(3500)
 const errors=[];p.on('pageerror',e=>{console.log(e.stack);errors.push(e)})
 await p.route('https://wolfcode.invalid/**',r=>{
   const name=new URL(r.request().url()).pathname
   if(!/^\/[a-z]+\.(js|css|html|txt|ttf|svg)$/.test(name))return r.abort()
   return r.fulfill({path:require('node:path').join(__dirname,'../app/src/main/assets')+name})
 })
 await p.goto('https://wolfcode.invalid/index.html')
 await p.evaluate(()=>{
   let msg=new MessageChannel();window.reqs=[];
   msg.port1.onmessage=e=>{
     let j=JSON.parse(e.data);window.reqs.push(j);let value='OK'
     if(j.op==='pick')value=JSON.stringify([{name:'test.js',bytes:btoa('const file=1;')}])
     if(j.op==='agent')value=JSON.stringify({choices:[{message:{content:'{"message":"Works","files":[]}'}}]})
     msg.port1.postMessage(JSON.stringify({id:j.id,value}))
   }
   window.postMessage('wolfcode.port',location.origin,[msg.port2])
 })
 await p.waitForFunction(()=>!!port)
 await p.tap('#nav [data-page=files]');await p.tap('#upload');await p.waitForFunction(()=>proj.files['test.js'])
 await p.tap('#nav [data-page=agent]');await p.fill('#ask','ask');await p.tap('#send');await p.tap('#copyPrompt');await p.waitForFunction(()=>reqs.at(-1).op==='copy')
 await p.tap('#dropPaste');await p.tap('#connections');await p.locator('#list button').first().tap()
 await p.fill('#agentName','Mock');await p.fill('#model','demo');await p.fill('#url','https://agent.example/test');await p.tap('#profile button[type=submit]')
 await p.tap('#send');await p.waitForFunction(()=>$('conversation').textContent.includes('Works'))
 await p.evaluate(()=>exportZip());await p.waitForFunction(()=>reqs.at(-1).op==='export')
 assert(await p.evaluate(()=>reqs.at(-1).data.startsWith('UEs')))
 for (const [stem,expected] of [['py','Total: 885'],['sql','3 rows']]) {
   await p.tap('#nav [data-page=files]')
   await p.tap('#newFile')
   await p.tap('#sampleBtns button:nth-child('+(stem==='py'?1:2)+')')
   await p.tap('#nameForm button')
   assert.equal(await p.evaluate(()=>language(proj.current).id),stem)
   await p.tap('#run')
   await p.waitForFunction(expected=>$('console').textContent.includes(expected)&&!runner,expected)
   assert(await p.evaluate(()=>body.dataset.page==='preview'&&!$('console').hidden))
 }
 assert(await p.evaluate(()=>reqs.at(-1).op==='export'))
 console.log('Simulated WebView ran Python and SQLite offline')
 assert(!errors.length)
 console.log('Simulated Android port passed including pick, copy, agent, export')
 await b.close()
})().catch(err=>{console.error(err);process.exit(1)})
