import {valid,yearMax,parse} from '../../../lib/recap'
const err=(error:string,status:number)=>Response.json({error},{status})
export async function GET(request:Request){
 const q=new URL(request.url).searchParams,user=q.get('u')||'',year=Number(q.get('y'))
 if(!valid(user)||!Number.isInteger(year)||year<2008||year>yearMax())return err('invalid',400)
 try{
  const r=await fetch('https://github.com/users/'+user+'/contributions?from='+year+'-01-01&to='+year+'-12-31',{headers:{'User-Agent':'Commit-Reel/1.0','Accept-Language':'en-US',Accept:'text/html'},signal:AbortSignal.timeout(11000),redirect:'manual'})
  if(r.status===404)return err('missing',404)
  if([429,403].includes(r.status))return err('limit',429)
  if(!r.ok)return err('unavailable',502)
  const data=parse(await r.text(),user,year)
  if(!data.counts.some(Boolean))return err('empty',422)
  if(process.env.NODE_ENV==='development'){
   try{
    const fs=await import('node:fs/promises')
    const cached=JSON.parse(await fs.readFile(process.cwd()+'/.local/public-summary.json','utf8'))
    if(cached.account===user.toLowerCase()&&cached.year===year&&Date.now()-cached.at<1800000){
     return Response.json({...data,localSummary:cached},{headers:{'Cache-Control':'no-store'}})
    }
   }catch{/* No optional developer preview snapshot. */}
  }
  return Response.json(data,{headers:{'Cache-Control':'public,max-age=900,s-maxage=3600'}})
 }catch(e){return err(e instanceof Error&&e.message==='calendar'?'hidden':'unavailable',502)}
}
