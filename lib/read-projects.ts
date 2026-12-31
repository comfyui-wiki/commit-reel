import {staticSite} from './calendar'
import {projects,type Projects,type Repo} from './projects'
type Result={projects:Projects}|{projectError:string}
export async function readProjects(user:string,year:number,signal:AbortSignal):Promise<Result>{
 const key='reel.projects.v3.'+user.toLowerCase()+'.'+year
 try{
  const cached=JSON.parse(sessionStorage.getItem(key)||'null')
  if(cached?.expires>Date.now()&&Array.isArray(cached.value?.ranking))return {projects:cached.value}
 }catch{}
 const save=(value:Projects)=>{
  try{sessionStorage.setItem(key,JSON.stringify({expires:Date.now()+1800000,value}))}catch{}
  return {projects:value}
 }
 const rows:Repo[]=[]
 try{
  const deadline=AbortSignal.any([signal,AbortSignal.timeout(8500)])
  for(let page=1;page<=12;page++){
   const url='https://api.github.com/users/'+encodeURIComponent(user)+'/repos?type=owner&per_page=100&sort=created&direction=desc&page='+page
   const res=await fetch(url,{signal:deadline,credentials:'omit',referrerPolicy:'no-referrer'})
   if(!res.ok)return {projectError:res.status===429||res.status===403?'limit':'unavailable'}
   rows.push(...await res.json() as Repo[])
   if(!res.headers.get('link')?.includes('rel="next"'))return save(projects(rows,user,year))
  }
  return {projectError:'large'}
 }catch{
  if(staticSite||signal.aborted)return {projectError:'unavailable'}
  try{
   const res=await fetch('/api/projects?u='+encodeURIComponent(user)+'&y='+year+'&v=3',{signal})
   if(res.ok)return save(await res.json() as Projects)
  }catch{}
  return {projectError:'unavailable'}
 }
}
