export type CodeStats={commits:number,sampled:number,added:number,deleted:number}
type Hit={sha:string,repository:{full_name:string}}
// GitHub search only covers indexed commits on default branches. Never extrapolate line counts.
export async function readCode(user:string,year:number,signal:AbortSignal):Promise<CodeStats|null>{
 const key='reel.code.1.'+user.toLowerCase()+'.'+year
 try{
  const cached=JSON.parse(sessionStorage.getItem(key)||'null')
  if(cached?.expires>Date.now()&&Number.isInteger(cached.value?.commits))return cached.value
 }catch{}
 const get=async (path:string)=>{
  const res=await fetch('https://api.github.com/'+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.any([signal,AbortSignal.timeout(6500)])})
  if(!res.ok)throw Error('unavailable')
  return res.json()
 }
 try{
  const q=new URLSearchParams({q:'author:'+user+' author-date:'+year+'-01-01..'+year+'-12-31 merge:false',sort:'author-date',order:'desc',per_page:'3'})
  const json=await get('search/commits?'+q) as {total_count:number,incomplete_results:boolean,items:Hit[]}
  if(json.incomplete_results||!Number.isSafeInteger(json.total_count))return null
  const result={commits:json.total_count,sampled:0,added:0,deleted:0}
  for(const row of json.items.slice(0,3)){
   const repo=row.repository.full_name
   if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!/^[\da-f]{40}$/i.test(row.sha))continue
   try{
    const {stats}=await get('repos/'+repo+'/commits/'+row.sha+'?per_page=1') as {stats:{additions:number,deletions:number}}
    if(!Number.isInteger(stats?.additions)||!Number.isInteger(stats?.deletions))break
    result.sampled++;result.added+=stats.additions;result.deleted+=stats.deletions
   }catch{break}
  }
  try{sessionStorage.setItem(key,JSON.stringify({value:result,expires:Date.now()+1800000}))}catch{}
  return result
 }catch{return null}
}
