'use strict';
// This function is serialised into a disposable sandbox. It must not use editor globals.
function isolatedRunner(){
  function program(){
    self.onmessage=async ({data})=>{
      const {engine,code,wasm}=data;
      try{
        if(engine==='py'){
          let output='',clipped=false;
          Sk.configure({
            __future__:Sk.python3,
            execLimit:4500,
            read:file=>{
              if(Sk.builtinFiles?.files&&Object.prototype.hasOwnProperty.call(Sk.builtinFiles.files,file))return Sk.builtinFiles.files[file];
              throw Error('Module unavailable in this Python runtime: '+file);
            },
            inputfun:()=>{throw Error('Interactive input is unavailable. Use a value in your file.')},
            output:part=>{
              const n=60000-output.length;
              if(n>0)output+=part.slice(0,n);
              if(part.length>n)clipped=true;
            }
          });
          try{
            await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,code,true));
          }finally{
            if(output)postMessage({text:output.replace(/\n$/,'')+(clipped?'\n… Output truncated.':'')});
          }
        }else if(engine==='sql'){
          const bytes=Uint8Array.from(atob(wasm),v=>v.charCodeAt(0));
          const SQL=await initSqlJs({wasmBinary:bytes});
          let database=new SQL.Database(),count=0,left=150,queries=0;
          const format=v=>v===null?'NULL':v instanceof Uint8Array?'Binary data':String(v).slice(0,512);
          try{
            database.run('PRAGMA temp_store=MEMORY;');
            for(let statement of database.iterateStatements(code)){
              if(++count>64)throw Error('Run at most 64 statements at a time.');
              let rows=[],cut=false;
              const columns=statement.getColumnNames().slice(0,24).map(format);
              while(statement.step()){
                if(left<=0){cut=true;break}
                rows.push(statement.get().slice(0,24).map(format));left--;
              }
              if(columns.length){
                queries++;
                postMessage({columns,rows,cut:cut||statement.getColumnNames().length>24});
                if(cut)break;
              }
            }
            if(!queries)postMessage({text:count?count+' statement(s) executed. Add a SELECT to see rows.':'No SQL statements.'});
          }finally{database.close()}
        }
        postMessage({done:true});
      }catch(e){postMessage({error:String(e).slice(0,2500),done:true})}
    }
  }
  let used=false;
  addEventListener('message',e=>{
    if(e.source!==parent||used||!e.data?.source)return;
    used=true;
    let worker,timer,url,sent=0;
    const send=data=>{
      if(++sent>180)data={done:true,error:'Output limit reached.'};
      if(data.done){
        clearTimeout(timer);
        if(worker)worker.terminate();
        if(url)URL.revokeObjectURL(url);
      }
      parent.postMessage({kind:'wolf-runner',data},'*')
    };
    try{
      const source=Uint8Array.from(atob(e.data.source),v=>v.charCodeAt(0));
      url=URL.createObjectURL(new Blob([source,'\n;('+program.toString()+')();'],{type:'text/javascript'}));
      worker=new Worker(url);
      worker.onmessage=m=>{if(m.data&&typeof m.data==='object')send(m.data)};
      worker.onerror=error=>{error.preventDefault();send({error:error.message||'Runtime could not start in this browser.',done:true})};
      timer=setTimeout(()=>send({error:'Execution stopped after 6 seconds.',done:true}),6000);
      worker.postMessage({engine:e.data.engine,code:e.data.code,wasm:e.data.wasm});
    }catch(error){send({error:String(error),done:true})}
  });
  parent.postMessage({kind:'wolf-ready'},'*')
}
