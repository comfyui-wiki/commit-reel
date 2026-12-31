export const valid=(s:string)=>/^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/i.test(s)
export const yearMax=()=>new Date().getUTCFullYear()
export const months=(y:number)=>Array.from({length:13},(_,m)=>(Date.UTC(y,m,1)-Date.UTC(y,0,1))/86400000)
export type Data={user:string,year:number,counts:number[],repos:string[],mix:Record<string,number>,demo?:boolean,projects?:import("./projects").Projects,projectError?:string,localSummary?:{at:number,code:import("./code-stats").CodeStats,projects:import("./projects").Projects}}
export function parse(html:string,user:string,year:number):Data{
 const counts=Array(months(year)[12]).fill(0),map=new Map<string,number>()
 for(const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/gi)){
  const date=tag.match(/data-date="([\d-]+)"/)?.[1],id=tag.match(/\bid="([^"]+)"/)?.[1]
  if(date&&id&&date.startsWith(year+'-'))map.set(id,(Date.parse(date)-Date.UTC(year,0,1))/86400000)
 }
 let found=0
 for(const [,id,n] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?\b/gi)){
  const i=map.get(id)
  if(i!==undefined&&i>=0&&i<counts.length){counts[i]=Number(n.replaceAll(',',''))||0;found++}
 }
 if(!found||found!==map.size)throw Error('calendar')
 const summary=html.split(/Contributed to\s*/i)[1]?.split('</div>')[0]||''
 const repos=Array.from(new Set(Array.from(summary.matchAll(/href="\/?([a-z0-9-]+\/[a-z0-9_.-]+)"/gi),m=>m[1]))).slice(0,3)
 const mix:Record<string,number>={}
 const attr=html.match(/data-percentages="([^"]+)"/)?.[1]
 if(attr)try{const obj=JSON.parse(attr.replaceAll('&quot;','"'));for(const key of ['Commits','Pull requests','Code review','Issues'])if(Number.isFinite(obj[key]))mix[key]=obj[key]}catch{}
 return {user,year,counts,repos,mix}
}
export function example(year=yearMax()):Data{
 let seed=2468
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const counts=Array.from({length:months(year)[12]},(_,i)=>Math.round(rand()**2.5*(12+11*(1+Math.cos(i*.098))))+(i>=91&&i<131?3:0))
 counts[163]=52
 return {year,user:"pixel-dev",counts,demo:true,projects:{newRepos:[{name:"studio",stars:236},{name:"docs",stars:110}],total:12,created:6,ranking:[{name:"workflow-templates",stars:1328},{name:"studio",stars:236},{name:"docs",stars:110}],langRank:[{name:"TypeScript",count:4},{name:"Python",count:3},{name:"Go",count:1}],top:{name:'workflow-templates',stars:1328,forks:86,language:'Python'},debut:{name:'studio',stars:236,forks:18,language:'TypeScript'},stars:1740,forks:128,languages:3,monthly:[1,0,2,0,0,0,1,1,0,0,0,1],milestones:[{level:1,count:8},{level:10,count:5},{level:50,count:3},{level:100,count:2},{level:500,count:1},{level:1000,count:1}]},repos:["pixel-dev/workflow-templates","pixel-dev/docs","pixel-dev/studio"],mix:{"Commits":63,"Pull requests":27,"Code review":8,"Issues":2}}
}
export function stats(d:Data){
 const {counts,year,mix,repos}=d,m=months(year)
 const monthly=m.slice(0,12).map((s,i)=>counts.slice(s,m[i+1]).reduce((a,b)=>a+b,0))
 const total=monthly.reduce((a,b)=>a+b,0),active=counts.filter(Boolean).length,max=Math.max(...counts),peak=counts.indexOf(max)
 let streak=0,start=0,n=0,weekend=0
 const sunday=new Date(Date.UTC(year,0,1)).getUTCDay()
 counts.forEach((x,i)=>{n=x?n+1:0;if(n>streak){start=i-n+1;streak=n}if([0,6].includes((i+sunday)%7))weekend+=x})
 const weeks=Array(Math.ceil((counts.length+sunday)/7)).fill(0) as number[]
 counts.forEach((v,i)=>weeks[Math.floor((i+sunday)/7)]+=v)
 return {...d,weeks,m,monthly,total,active,max,peak,streak,start,sunday,weekend,run:counts.slice(start,start+streak).reduce((a,b)=>a+b,0)}
}
export type Report=ReturnType<typeof stats>

// The Pages calendar feed can arrive out of order and omit future dates.
export function fromCalendarFeed(feed:unknown,user:string,year:number):Data{
 const days=(feed as {contributions?:unknown})?.contributions
 if(!Array.isArray(days)||!days.length)throw Error('calendar')
 const counts=Array<number>(months(year)[12]).fill(0),seen=new Set<number>()
 const start=Date.UTC(year,0,1)
 for(const day of days){
  if(typeof day?.date!=='string'||!Number.isSafeInteger(day.count)||day.count<0)throw Error('calendar')
  const time=Date.parse(day.date),i=(time-start)/86400000
  if(!Number.isInteger(i)||i<0||i>=counts.length||seen.has(i)||new Date(time).toISOString().slice(0,10)!==day.date)throw Error('calendar')
  seen.add(i)
  counts[i]=day.count
 }
 return {user,year,counts,repos:[],mix:{}}
}
