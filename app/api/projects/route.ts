import {valid,yearMax} from '../../../lib/recap'
import {projects,type Repo} from '../../../lib/projects'
const fail=(error:string,status=502)=>Response.json({error},{status})
export async function GET(request:Request){
 const q=new URL(request.url).searchParams,user=q.get('u')||'',year=Number(q.get('y'))
 if(!valid(user)||!Number.isInteger(year)||year<2008||year>yearMax())return fail('invalid',400)
 const list:Repo[]=[],signal=AbortSignal.timeout(10000)
 try{
  for(let page=1;page<=12;page++){
   const url='https://api.github.com/users/'+user.toLowerCase()+'/repos?type=owner&per_page=100&sort=created&direction=desc&page='+page
   const res=await fetch(url,{headers:{'User-Agent':'Commit-Reel/1.0',Accept:'application/vnd.github+json'},signal,redirect:'manual',cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':1800,'400-599':0}}} as RequestInit)
   if(res.status===403||res.status===429)return fail('limit',429)
   if(!res.ok)return fail('unavailable')
   const rows=await res.json() as Repo[]
   if(!Array.isArray(rows))return fail('unavailable')
   list.push(...rows)
   if(!res.headers.get('link')?.includes('rel="next"')){
    return Response.json(projects(list,user,year),{headers:{'Cache-Control':'public,max-age=900,s-maxage=1800'}})
   }
  }
  return fail('large',422)
 }catch{return fail('unavailable')}
}
