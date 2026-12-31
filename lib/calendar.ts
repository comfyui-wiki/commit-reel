import {fromCalendarFeed,type Data} from './recap'

export const staticSite=process.env.NEXT_PUBLIC_STATIC_SITE==='true'
export async function readCalendar(user:string,year:number,signal:AbortSignal):Promise<Data|{error:string}>{
 const name=encodeURIComponent(user)
 if(!staticSite){
  const res=await fetch('/api/year?u='+name+'&y='+year,{signal,cache:process.env.NODE_ENV==='development'?'no-store':'default'})
  const json=await res.json()
  return res.ok&&json.counts?json:{error:json.error||'unavailable'}
 }
 const res=await fetch('https://github-contributions-api.jogruber.de/v4/'+name+'?y='+year,{
  signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),credentials:'omit',referrerPolicy:'no-referrer'
 })
 if(!res.ok)return {error:res.status===404?'missing':[403,429].includes(res.status)?'limit':'unavailable'}
 const feed=await res.json()
 try{
  const data=fromCalendarFeed(feed,user,year)
  return data.counts.some(Boolean)?data:{error:'empty'}
 }catch{return {error:'hidden'}}
}
