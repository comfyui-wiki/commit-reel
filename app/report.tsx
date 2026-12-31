"use client"
import {useEffect,useState} from 'react'
import {ArrowUpRight,Copy,Video,RefreshCw} from 'lucide-react'
import type {Data} from '../lib/recap'
import {readCode,type CodeStats} from '../lib/code-stats'
import {translator,type Locale} from '../lib/i18n'

export function DeveloperReport({data:d,locale,full,open,retry,busy}:{data:Data,locale:Locale,full:boolean,open:()=>void,retry:()=>void,busy:boolean}){
 const L=translator(locale),p=d.projects
 const [code,setCode]=useState<CodeStats|null>()
 const [share,setShare]=useState('')
 useEffect(()=>{
  if(d.localSummary){setCode(d.localSummary.code);return}
  if(d.demo){setCode({commits:824,added:157,deleted:28,sampled:3});return}
  const ac=new AbortController()
  setCode(undefined)
  readCode(d.user,d.year,ac.signal).then(v=>{if(!ac.signal.aborted)setCode(v)})
  return()=>ac.abort()
 },[d])
 const missing=L('暂时不可用','Unavailable')
 const href=(name:string)=>'https://github.com/'+d.user+'/'+encodeURIComponent(name)
 const languages=p?.langRank||[],max=languages.reduce((a,l)=>a+l.count,0)
 const ranks=p?.newRepos||[]
 const fmt=(v?:number)=>v==null?'—':v.toLocaleString('en-US')
 async function copy(){
  const url=new URL(location.href)
  url.searchParams.set('view','report')
  try{await navigator.clipboard.writeText(url.href);setShare(L('分享链接已复制','Link copied'))}catch{setShare(url.href)}
 }
 return <section className={'developer '+(full?'standalone':'')} id="developer">
 <div className="reporthead"><div><div className="eyebrow"><span/>{d.demo?d.year+' / '+L('示例影片 · 模拟数据','DEMO · SAMPLE DATA'):d.year+' / @'+d.user}</div>
 <h2>{L('开发者年报','Developer report')}</h2></div>
 <div className="reportbuttons"><button onClick={open}>{full?<Video size={17}/>:<ArrowUpRight size={17}/>}{full?L('返回影片','Back to film'):L('打开年报','Open report')}</button>
 {!d.demo&&<button onClick={copy}><Copy size={16}/>{L('分享年报','Share report')}</button>}</div></div>
 {d.localSummary&&<p className="tip">{({zh:'本机公开数据快照','zh-TW':'本機公開資料快照',ja:'公開データのローカル記録',en:'Local public data snapshot',es:'Copia local de datos públicos',fr:'Données publiques en cache local',ru:'Локальный снимок открытых данных'})[locale]} · {new Date(d.localSummary.at).toLocaleString(locale)}</p>}
 {share&&<p role="status">{share}</p>}
 <div className="metrics">
 {[[L('公开提交','Public commits'),code===undefined?'…':fmt(code?.commits)],[L('新增仓库','New repos'),fmt(p?.created)],[L('累计星标','Total stars'),fmt(p?.stars)],['Forks',fmt(p?.forks)]].map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}
 </div>
 <div className="reportgrid">
 <article><h3>{L('代码变化','Code changes')}</h3>
 {code?.sampled?<><strong className="diff">+{fmt(code.added)} <em>−{fmt(code.deleted)}</em></strong><p>{L('仅统计该年最近可读取的提交，样本数','Recent readable commits in this year only, sample size')} {code.sampled}</p></>:<p>{code===undefined?L('正在读取贡献记录…','Reading contributions…'):code?.commits===0?L('没有匹配的提交','No matching commits'):missing}</p>}
 <p>{L('公开提交按默认分支搜索，排除合并提交。增删行数仅为样本，未推算全年。','Public commits use default branch search and exclude merges. Changed lines cover the sample only.')}</p>
 {d.repos.length>0&&<><h3>{L('参与的公开仓库','Featured public repositories')}</h3>{d.repos.map(repo=><a key={repo} href={d.demo?undefined:'https://github.com/'+repo} target="_blank" rel="noreferrer">{repo}<ArrowUpRight size={16}/></a>)}</>}
 </article>
 <article><h3>{L('新仓库人气榜','New repos by stars')}</h3>
 {p?.debut?<><a className="winner" href={d.demo?undefined:href(p.debut.name)} target="_blank" rel="noreferrer">{p.debut.name}<b>★ {fmt(p.debut.stars)}</b></a>
 {ranks.slice(1,5).map(repo=><a key={repo.name} href={d.demo?undefined:href(repo.name)} target="_blank" rel="noreferrer">{repo.name}<b>★ {fmt(repo.stars)}</b></a>)}
 </>:<p>{p?L('该年没有新建公开仓库','No new public repos this year'):missing}</p>}
 <h3>{L('当前获星最多的公开项目','Most starred public repo today')}</h3>
 {p?.top?<a href={d.demo?undefined:href(p.top.name)} target="_blank" rel="noreferrer">{p.top.name}<b>★ {fmt(p.top.stars)}</b></a>:<p>—</p>}
 <p>{L('新项目按创建年份统计，星标为当前累计值。排除 Fork 仓库。','New repos use creation year. Stars are current totals. Forked repos excluded.')}</p></article>
 <article><h3>{L('项目主要语言','Primary languages')}</h3>
 {languages.length?languages.slice(0,6).map((l,i)=><div className="language" key={l.name}><div>{l.name}<b>{l.count} · {Math.round(l.count/max*1000)/10}%</b></div><div style={{width:(l.count/max*100)+'%',background:['#69ffc2','#8adfff','#ffbe8b','#ccafff'][i%4]}}/></div>):<p>{p?L('没有匹配的语言数据','No matching language data'):missing}</p>}
 <p>{L('按最近一次推送在所选年份且标明主要语言的非 Fork 仓库数统计。百分比为仓库占比。','Share of non-fork repos with a known primary language and a latest push in this year.')}</p></article>
 </div>
 {(!p||code===null||code&&code.commits&&!code.sampled?true:false)&&<div className="retry"><span>{L('部分数据暂不可用，可能受到 GitHub 限流影响。','Some data is unavailable. GitHub may be rate limiting requests.')}</span><button disabled={busy} onClick={retry}><RefreshCw size={16}/>{L('重试','Retry')}</button></div>}
 </section>
}
