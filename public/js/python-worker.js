// A fresh, disposable interpreter for each execution. No server-side code execution.
import {loadMicroPython} from '../vendor/micropython.mjs';
self.onmessage=async({data:job})=>{
  let pending=false, count=0, size=0, text='',lastUpdate=0;
  const decoder=new TextDecoder();
  const send=self.postMessage.bind(self);
  const limit=65536;
  const write=bytes=>{
    if((size+=bytes.length)>limit)throw Error('Output exceeds 64 KB. Check print statements and loops.');
    text+=decoder.decode(bytes,{stream:true});
    if(bytes[0]===10 && performance.now()-lastUpdate>120){
      lastUpdate=performance.now();
      send({text,stream:true});
    }
  };
  const wasmUrl=URL.createObjectURL(new Blob([job.wasm],{type:'application/wasm'}));
  try{
    const mp=await loadMicroPython({heapsize:4*1024*1024,pystack:8192,url:wasmUrl,stdout:write,stderr:write,linebuffer:false});
    const signals=job.shared?new Int32Array(job.shared,0,2):null;
    self.ndRead=prompt=>{
      let result;
      if(signals){
        Atomics.store(signals,0,0);
        send({text,prompt:String(prompt)||'Input',kind:'Type a value'});
        Atomics.wait(signals,0,0);
        result=decoder.decode(new Uint8Array(job.shared,8,Atomics.load(signals,1)).slice());
      }else if(count<job.inputs.length){
        result=job.inputs[count++];
      }else{
        pending=true;
        send({text,prompt:String(prompt)||'Input',kind:'Type a value'});
        return null;
      }
      write(new TextEncoder().encode(prompt+result+'\n'));
      return result;
    };
    self.ndSource=job.code;
    mp.runPython(`import js, builtins, random
random.seed(${job.seed})
def _nd_input(prompt=''):
    data=js.ndRead(str(prompt))
    if data is None:
        raise SystemExit
    return data
builtins.input=_nd_input
_nd_code = compile(js.ndSource, 'main.py', 'exec')
${job.checkOnly?'':"exec(_nd_code, {'__name__':'__main__'})"}`);
    if(!pending)send({text,checked:job.checkOnly});
  }catch(error){
    if(pending)return;
    const msg=String(error.message||error);
    const line=Array.from(msg.matchAll(/File "main\.py", line (\d+)/g)).pop()?.[1];
    const reason=msg.trim().split('\n').pop();
    if(/^SystemExit\b/.test(reason))send({text});
    else send({text,error:size>limit?'Output exceeds 64 KB. Check print statements and loops.':reason||'Python runtime error',line:Number(line)||0});
  }finally{URL.revokeObjectURL(wasmUrl)}
};
