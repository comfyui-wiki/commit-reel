import {valid} from '../../../lib/recap'
export async function GET(request:Request){
 const user=new URL(request.url).searchParams.get('u')||''
 if(!valid(user))return new Response(null,{status:400})
 try{
  const r=await fetch('https://github.com/'+user+'.png?size=256',{headers:{'User-Agent':'Commit-Reel/1.0'},signal:AbortSignal.timeout(7000)})
  const type=r.headers.get('content-type')||''
  if(r.ok&&/^image\/(png|jpeg|webp|gif)\b/.test(type))return new Response(r.body,{headers:{'Content-Type':type,'Cache-Control':'public,max-age=86400'}})
 }catch{}
 return new Response(null,{status:404})
}
