export type Repo={name:string,pushed_at?:string,created_at:string,fork:boolean,private:boolean,stargazers_count:number,forks_count:number,language:string|null,owner:{login:string}}
export function projects(input:Repo[],user:string,year:number){
 const all=[...new Map(input.filter(x=>!x.private&&!x.fork&&x.owner.login.toLowerCase()===user.toLowerCase()).map(x=>[x.name,x])).values()]
 all.sort((a,b)=>b.stargazers_count-a.stargazers_count||a.name.localeCompare(b.name))
 const recent=all.filter(r=>r.created_at.slice(0,4)===String(year))
 const item=(r?:Repo)=>r?{name:r.name,stars:r.stargazers_count,forks:r.forks_count,language:r.language}:null
 const levels=[1,10,50,100,500,1000,5000,10000,50000,100000,500000,1000000]
 const milestones=levels.map(level=>({level,count:all.filter(r=>r.stargazers_count>=level).length})).filter(m=>m.count)
 const byLanguage=new Map<string,number>()
 for(const repo of all)if(repo.language&&repo.pushed_at?.slice(0,4)===String(year)){
  byLanguage.set(repo.language,1+(byLanguage.get(repo.language)||0))
 }
 const langRank=[...byLanguage].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name))
 const ranking=all.slice(0,3).map(repo=>({name:repo.name,stars:repo.stargazers_count}))
 const newRepos=recent.slice(0,5).map(repo=>({name:repo.name,stars:repo.stargazers_count}))
 return {newRepos,ranking,langRank,total:all.length,created:recent.length,top:item(all[0]),debut:item(recent[0]),
  languages:new Set(recent.map(r=>r.language).filter(Boolean)).size,
  stars:all.reduce((a,b)=>a+b.stargazers_count,0),forks:all.reduce((a,b)=>a+b.forks_count,0),
  milestones,monthly:Array.from({length:12},(_,i)=>recent.filter(r=>Number(r.created_at.slice(5,7))===i+1).length)}
}
export type Projects=ReturnType<typeof projects>
