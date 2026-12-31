import type {Locale} from './i18n'
import {dimensions} from './frames'
import type {Edit} from './stage'
import {movie} from './movie'
import type {Report} from './recap'
export function save(blob:Blob,name:string){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function canvas(edit:Edit){
 const c=document.createElement('canvas');c.width=dimensions(edit).width;c.height=dimensions(edit).height;return c
}
export function poster(d:Report,img:HTMLImageElement|null,locale:Locale,edit:Edit){
 const c=canvas(edit);movie(c.getContext('2d')!,d,img,25,locale,edit,true)
 c.toBlob(blob=>{if(blob)save(blob,d.user+'-'+d.year+'-'+c.width+'x'+c.height+'.png')})
}
const wait=(ms:number)=>new Promise(done=>setTimeout(done,ms))
type Update=(pct:number)=>void
export async function encode(d:Report,img:HTMLImageElement|null,locale:Locale,edit:Edit,update:Update,signal:AbortSignal){
 const c=canvas(edit),ctx=c.getContext('2d',{alpha:false})!
 const draw=(t:number)=>movie(ctx,d,img,t,locale,edit)
 const config:VideoEncoderConfig={codec:'avc1.420028',width:c.width,height:c.height,framerate:30,bitrate:6400000,avc:{format:'avc'}}
 const capable=typeof VideoEncoder!=='undefined'&&await VideoEncoder.isConfigSupported(config).then(x=>x.supported).catch(()=>false)
 if(!capable)return record(c,draw,update,signal)
 const {Muxer,ArrayBufferTarget}=await import('mp4-muxer')
 const target=new ArrayBufferTarget()
 const mux=new Muxer({target,video:{codec:'avc',width:c.width,height:c.height,frameRate:30},audio:{codec:'aac',numberOfChannels:2,sampleRate:48000},fastStart:'in-memory'})
 const audio=new Uint8Array(await (await fetch('./reel.aac',{signal})).arrayBuffer())
 let failure:Error|undefined
 const v=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta)}catch(e){failure=e as Error}},error:e=>{failure=e}})
 try{
  v.configure(config)
  let off=0,frame=0
  while(off+7<=audio.length&&frame<1219){
   if(audio[off]!==255||(audio[off+1]&240)!==240)throw Error('Invalid audio')
   const n=((audio[off+3]&3)<<11)|(audio[off+4]<<3)|(audio[off+5]>>5)
   const h=(audio[off+1]&1)?7:9
   if(n<=h||off+n>audio.length)throw Error('Invalid audio')
   const ts=Math.round(frame*1024000000/48000),end=Math.min(26e6,Math.round((frame+1)*1024000000/48000))
   mux.addAudioChunkRaw(audio.subarray(off+h,off+n),'key',ts,end-ts,frame===0?{decoderConfig:{codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,description:new Uint8Array([0x11,0x90])}}:undefined)
   off+=n;frame++
  }
  if(frame<1219)throw Error('Missing audio')
  for(let i=0;i<780;i++){
   signal.throwIfAborted();if(failure)throw failure
   if(v.encodeQueueSize>8)await v.flush()
   draw(i/30)
   const video=new VideoFrame(c,{timestamp:Math.round(i*1e6/30),duration:Math.round((i+1)*1e6/30)-Math.round(i*1e6/30)})
   try{v.encode(video,{keyFrame:i%60===0})}finally{video.close()}
   if(i%10===0){update(Math.round(i/7.8));await wait(0)}
  }
  await v.flush();if(failure)throw failure
  mux.finalize()
  return new Blob([target.buffer],{type:'video/mp4'})
 }finally{if(v.state!=='closed')v.close()}
}
async function record(c:HTMLCanvasElement,draw:(t:number)=>void,update:Update,signal:AbortSignal){
 const type=['video/mp4;codecs=avc1.42E028,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
 if(!type)throw Error('No recording support')
 const ac=new AudioContext(),node=ac.createBufferSource(),dest=ac.createMediaStreamDestination()
 const stream=c.captureStream(30);stream.addTrack(dest.stream.getAudioTracks()[0])
 const chunks:Blob[]=[]
 try{
  await ac.resume()
  node.buffer=await ac.decodeAudioData(await (await fetch('./reel.m4a',{signal})).arrayBuffer());node.connect(dest)
  const rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:6400000})
  rec.ondataavailable=e=>chunks.push(e.data)
  const done=new Promise<void>((resolve,reject)=>{rec.onstop=()=>resolve();rec.onerror=reject})
  draw(0);rec.start();node.start();const start=ac.currentTime
  try{while(ac.currentTime-start<26){signal.throwIfAborted();const t=ac.currentTime-start;draw(t);update(Math.floor(t/26*100));await wait(27)}}
  finally{if(rec.state==='recording')rec.stop()}
  await done;return new Blob(chunks,{type:type.split(';')[0]})
 }finally{stream.getTracks().forEach(x=>x.stop());await ac.close()}
}
