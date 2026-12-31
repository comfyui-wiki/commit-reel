"use client"
import {useState,useEffect,useRef,useMemo} from 'react'
import {Play,Pause,Volume2,VolumeX,Clapperboard,Globe2,ChevronDown,X,Link2,Download,Image as Photo,ShieldCheck,LoaderCircle,Check,Info,Share2,RotateCcw,CircleHelp} from 'lucide-react'
import {example,valid,yearMax,stats,Data} from '../lib/recap'
import {matches,titles} from "../lib/titles"
import {styleOrder,isJourney,defaultEdit,styles,scenes,palette,cuts,type Edit,recapScene,atmosphere} from '../lib/stage'
import {DeveloperReport} from './report'
import {translator,locales,language,type Locale} from '../lib/i18n'
import {readCalendar,staticSite} from '../lib/calendar'
import {readProjects} from '../lib/read-projects'
import {formats,dimensions,type Ratio} from '../lib/frames'
import {journey} from '../lib/journeys'
import {restore,settings,deal,randomInk,symbols} from '../lib/settings'
import {movie,format} from '../lib/movie'
import {sky,island} from '../lib/art'
import {encode,poster,save} from '../lib/encode'

function Git(){return <svg width="23" height="23" fill="currentColor" viewBox="0 0 16 16" aria-hidden><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.92-.89-1.16-.89-1.16-.72-.5.06-.49.06-.49.8.06 1.22.83 1.22.83.71 1.22 1.86.87 2.31.67.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82A7.6 7.6 0 0 1 8 3.87c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.87 3.75-3.66 3.95.29.25.54.74.54 1.5v2.17c0 .21.14.46.55.38A8 8 0 0 0 8 0Z"/></svg>}
function Landscape(){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{const el=ref.current!,c=el.getContext('2d')!
 const draw=()=>{const rect=el.getBoundingClientRect();el.width=Math.round(rect.width);el.height=Math.round(rect.height);sky(c,el.width,el.height)}
 const obs=new ResizeObserver(draw);obs.observe(el);draw();return()=>obs.disconnect()},[])
 return <canvas ref={ref} className="sky" aria-hidden/>
}
function Hero(){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{const c=ref.current!.getContext('2d')!,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let id=0,last=-100
 function tick(t:number){if(t-last>=48){c.clearRect(0,0,1200,1100);c.save();c.scale(1.2,1.2);island(c,t/1000);c.restore();last=t}if(!reduce)id=requestAnimationFrame(tick)}
 tick(0);return()=>cancelAnimationFrame(id)},[])
 return <canvas ref={ref} width={1200} height={1100} aria-hidden/>
}
const errors:Record<string,string[]>={badYear:['请输入 2008 到 9999 之间的年份','Enter a year from 2008 to 9999'],future:['该年份尚未开始，可以先预览模拟数据。','This year has not started. Preview a demo instead.'],invalid:['请输入有效的 GitHub 用户名。','Enter a valid GitHub username.'],empty:['这一年没有可见贡献，换个年份试试。','No visible contributions this year. Try a different year.'],missing:['找不到这个账号，请检查用户名。','Account not found. Check the username.'],limit:['GitHub 暂时限制了请求，请稍后重试。','GitHub is rate limiting requests. Try again later.'],hidden:['无法读取公开贡献日历，请检查个人资料的可见性。','No readable public calendar. Check profile visibility.'],unavailable:['暂时无法连接 GitHub，请稍后重试。','Could not reach GitHub. Please try again.']}
function address(u:string,y:number,locale:Locale){return '?'+new URLSearchParams({u,y:String(y),lang:locale}).toString()}
export default function Page(){
 const [locale,setLocale]=useState<Locale>('en'),[full,setFull]=useState(false),[input,setInput]=useState(''),[year,setYear]=useState(yearMax()),[data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),request=useRef<AbortController|null>(null),field=useRef<HTMLInputElement>(null)
 const L=translator(locale)
 async function create(user:string,y:number,lang:Locale,push=true){
  const u=user.trim().replace(/^https?:\/\/(www\.)?github\.com\//i,'').replace(/^@/,'').replace(/\/$/,'')
  if(!Number.isInteger(y)||y>9999||y<2008){setError('badYear');return}
  if(y>yearMax()){setError('future');return}
  if(!valid(u)){setError('invalid');return}
  const ac=new AbortController();request.current?.abort();request.current=ac
  setError('');setBusy(true)
  try{
   const extra=process.env.NODE_ENV==='development'?null:readProjects(u,y,ac.signal)
   const json=await readCalendar(u,y,ac.signal)
   if(ac.signal.aborted)return
   if('error' in json){setError(json.error);return}
   const projectData=json.localSummary?{projects:json.localSummary.projects}:await (extra??readProjects(u,y,ac.signal))
   if(ac.signal.aborted)return
   setData({...json,...projectData});setInput(u);if(push)setFull(false)
   if(push)history.pushState({},'',address(u,y,lang))
   window.scrollTo(0,0)
  }catch{if(!ac.signal.aborted)setError('unavailable')}finally{if(!ac.signal.aborted)setBusy(false)}
 }
 useEffect(()=>{
  function load(){
   request.current?.abort();setData(null);setBusy(false);setError('')
   const params=new URLSearchParams(location.search),u=params.get('u'),lang=language(params.get('lang')||navigator.language)
   setFull(params.get('view')==='report')
   setLocale(lang)
   if(u){const y=Number(params.get('y')||yearMax());setYear(y);setInput(u);create(u,y,lang,false)}
   else if(params.has('demo')){
    const y=Number(params.get('y')),target=Number.isInteger(y)&&y>=2008&&y<=9999?y:yearMax()
    setYear(target);setData(example(target))
   }
  }
  load();window.addEventListener('popstate',load);return()=>{request.current?.abort();window.removeEventListener('popstate',load)}
 },[])
 useEffect(()=>{document.documentElement.lang=locale==='zh'?'zh-CN':locale;document.title=(data?'@'+data.user+' · '+data.year+' | ':'')+'Commit Reel · '+L('GitHub 年度回顾','Your GitHub year in motion')},[locale,data])
 function reset(){request.current?.abort();setBusy(false);setInput('');setData(null);setFull(false);setError('');history.pushState({},'','?lang='+locale);setTimeout(()=>field.current?.focus(),30)}
 function report(){
  const url=new URL(location.href)
  if(full)url.searchParams.delete('view');else url.searchParams.set('view','report')
  history.pushState({},'',url);setFull(!full);window.scrollTo(0,0)
 }
 function demo(){
  if(!Number.isInteger(year)||year<2008||year>9999){setError('badYear');return}
  setData(example(year));setFull(false);history.pushState({},'','?demo=1&y='+year+'&lang='+locale);window.scrollTo(0,0)
 }
 return <main className={data?'result':''}>
 <Landscape/>
 <header><button className="brand" onClick={reset}><img src="./favicon.svg" width="36" height="36" alt=""/>Commit Reel</button>
 <nav><button onClick={()=>dialog.current?.showModal()}><CircleHelp size={18}/>{L('关于','About')}</button><i/><label className="locale"><Globe2 size={17}/><select aria-label={L('界面语言','Language')} value={locale} onChange={e=>{const value=language(e.target.value);setLocale(value);const url=new URL(location.href);url.searchParams.set('lang',value);history.replaceState({},'',url)}}>{Object.entries(locales).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></nav></header>
 {data?<>{!full&&<Player key={data.user+data.year} d={data} locale={locale} reset={reset} report={report}/>}
 <DeveloperReport data={data} locale={locale} full={full} open={report} busy={busy} retry={()=>create(data.user,data.year,locale,false)}/></>:<section className="home">
 <div className="copy">
 <div className="eyebrow"><span/> YEAR IN CODE <b>/</b> {year}</div>
 <h1>{L('你的 GitHub','Your GitHub')}<br/><em>{L('年度回顾','year in motion')}</em><strong>.</strong></h1>
 <p>{L('把一年的代码足迹，变成专属的 3D 短片。','Turn your contributions into a personal 3D film.')}</p>
 <form onSubmit={e=>{e.preventDefault();year>yearMax()?demo():create(input,year,locale)}}>
 <div className="inputrow"><Git/><input ref={field} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} value={input} onChange={e=>{setInput(e.target.value);setError('')}} aria-label={L('GitHub 用户名','GitHub username')} placeholder={L('输入 GitHub 用户名','Enter GitHub username')} disabled={busy}/>
 <div className="years"><input type="number" min="2008" max="9999" step="1" list="year-list" disabled={busy} aria-label={L('年份','Year')} value={year||''} onChange={e=>{setYear(+e.target.value);setError('')}}/><datalist id="year-list">{Array.from({length:yearMax()-2005},(_,i)=><option key={i} value={yearMax()+2-i}/>)}</datalist></div></div>
 {year>yearMax()&&<small>{L('未来年份只能预览模拟数据，正式数据将在该年开放。','Future years use demo data until that year begins.')}</small>}
 <button className="primary" disabled={busy}>{busy?<LoaderCircle className="spin"/>:<Clapperboard size={21}/>}{busy?L('正在读取贡献记录…','Reading contributions…'):year>yearMax()?L('预览模拟年报','Preview demo year'):L('生成我的年度短片','Create my reel')}</button>
 {error?<div role="alert">{L.pair(errors[error]||errors.unavailable)}</div>:<small><ShieldCheck size={16}/>{L('无需登录，仅读取 GitHub 公开数据','No login needed. Public GitHub data only.')}</small>}
 </form>
 </div>
 <div className="art"><Hero/><button className="sample" disabled={busy} onClick={demo}><Play size={15} fill="currentColor"/>{L('播放示例','Play demo')}<span>0:26</span></button></div>
 </section>}
 <footer><span>© {yearMax()} Commit Reel</span><button onClick={()=>dialog.current?.showModal()}><Info size={15}/>{L('数据说明','Data notes')}</button></footer>
 <dialog ref={dialog}><button className="close" aria-label={L('关闭','Close')} onClick={()=>dialog.current?.close()}><X/></button><h2>{L('关于 Commit Reel','About Commit Reel')}</h2>
 <p>{L('输入个人 GitHub 用户名和年份，生成 26 秒的动画、开发者人格和年度海报。示例采用模拟数据。','Enter a personal GitHub username and year for a 26-second film, developer persona and poster. The sample uses demo data.')}</p>
 <p>{L('数据来自 GitHub 公开贡献日历，包含符合条件的提交、PR、评审和 Issue，也可能包含公开显示的匿名贡献数。仓库仅展示公开资料列出的部分项目。31 种趣味称号由本站按公开仓库名、贡献类型和活跃规律匹配，并非 GitHub 官方评价。','Counts come from the public GitHub calendar, including eligible commits, pull requests, reviews, issues and any anonymous counts shown publicly. Featured repos are only a sample. Our 31 playful titles are based on repository names and activity, not official GitHub labels.')}</p>
 {staticSite&&<p>{L('公开用户名和年份将发送到以下服务以获取贡献日历。','Your public username and year are sent to this service to fetch the contribution calendar.')} <a href="https://github.com/grubersjoe/github-contributions-api" target="_blank" rel="noreferrer">GitHub Contributions API</a></p>}
 <p>{L('浏览器直接读取 GitHub 公开仓库。新项目按 UTC 创建年份和当前所有者计数，不含 Fork、已删除或私有仓库。星标与 Fork 数是查询时的累计值，可能有半小时缓存。接口受限或仓库超过 1,200 个时会跳过项目章节。','The browser reads GitHub directly. Projects use current public ownership and UTC creation year, excluding forks, private and deleted repos. Stars and forks are current lifetime counts cached up to 30 minutes. Project chapters are skipped if unavailable or over 1,200 repos.')}</p>
 <p>{L('视频在你的浏览器里生成。链接中包含账号、年份、语言、画幅、场景、配色、章节、图案和称号选择，打开时重新读取公开数据。请勿输入密码或令牌。','Video renders in your browser. Shared links contain a username, year, language, format, style, color, icon, selected chapters and title, and reload public data. Never enter a password or token.')}</p><a href="https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference" target="_blank" rel="noreferrer">{L('GitHub 贡献统计规则','GitHub contribution rules')}</a></dialog>
 </main>
}
function Thumb({style}:{style:number}){
 const cv=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const ctx=cv.current!.getContext('2d')!
  ctx.setTransform(.207,0,0,.207,-8,-49)
  const p=palette(style),r=stats(example())
  atmosphere(ctx,p,0)
  if(isJourney(style))journey(ctx,p,r,1.6,r.peak,.5,'thumb')
  else recapScene(ctx,p,2.2,r,true)
 },[style])
 return <canvas ref={cv} width={208} height={138} aria-hidden/>
}
function Player({d,locale,reset,report}:{d:Data,locale:Locale,reset:()=>void,report:()=>void}){
 const r=useMemo(()=>stats(d),[d]),L=translator(locale)
 const ref=useRef<HTMLCanvasElement>(null),sound=useRef<HTMLAudioElement>(null),abort=useRef<AbortController|null>(null)
 const [loadingPic,loading]=useState(!d.demo)
 const [img,setImg]=useState<HTMLImageElement|null>(null),[playing,play]=useState(false),[muted,mute]=useState(false),[time,set]=useState(0),[progress,update]=useState(-1),[feedback,message]=useState(''),[fallback,show]=useState('')
 const exporting=progress>=0
 const available=useMemo(()=>scenes.map((_,i)=>i).filter(i=>i===7?Object.values(r.mix).some(Boolean):i===8?false:i===9?!!r.projects:i===13?true:i===12?!!r.projects?.langRank?.length:i===14?(r.projects?.ranking?.length??0)>=3:i>=10?!!r.projects?.top:true),[r])
 const eligible=useMemo(()=>{
  const list=matches(r)
  if(r.active===r.counts.length){
   const seed=Array.from(r.user.toLowerCase()).reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,r.year)
   const [pick]=list.splice(seed%4,1);list.unshift(pick)
  }
  return list
 },[r])
 const [edit,change]=useState<Edit>(()=>restore(new URLSearchParams(location.search),available,eligible))
 const title=edit.title||eligible[0]
 const [panel,tab]=useState(0)
 const [hand,setHand]=useState(()=>[title,...eligible.filter(t=>t!==title)].slice(0,4))
 const storageKey='reel.v1.'+r.user.toLowerCase()+'.'+r.year
 const [saved,remember]=useState<string[]>(()=>{
  try{const list=JSON.parse(localStorage.getItem(storageKey)||'[]')
   if(Array.isArray(list))return list.filter(v=>typeof v==='string').slice(0,3)
  }catch{}
  return []
 })
 function keep(list:string[]){
  try{localStorage.setItem(storageKey,JSON.stringify(list));remember(list);message(L('已更新此浏览器的版本','Versions saved in this browser'))}
  catch{message(L('浏览器禁止保存，请复制分享链接。','Storage unavailable. Copy the link instead.'))}
 }
 function loadVersion(value:string){
  const next=restore(new URLSearchParams(value),available,eligible)
  setHand([next.title,...eligible.filter(t=>t!==next.title)].slice(0,4))
  apply(next,8)
 }
 function pickMark(mark?:number){
  apply({...edit,mark,parts:edit.parts.includes(4)?edit.parts:[...edit.parts,4]},4)
 }
 const sceneId=(v:Edit)=>v.parts.includes(0)?0:v.parts.includes(1)?1:8
 const link=(v:Edit)=> (d.demo?'?demo=1&y='+d.year+'&lang='+locale:address(d.user,d.year,locale))+'&'+settings(v)
 const sets=[
  {label:L('总结','Recap'),parts:[0,1,2,3,4]},
  {label:L('高光三连','Highlights'),parts:[1,2,4]},
  {label:L('码农作息','Rhythm'),parts:[5,2,1,4]},
  {label:L('数据派','Stats'),parts:[6,3,7,4].filter(i=>available.includes(i))},
  {label:L('年度故事','Story'),parts:[0,2,3,5,13,14,12,4].filter(i=>available.includes(i))},
  ...(r.projects?[{label:L('项目成就','Projects'),parts:[0,9,10,11,4].filter(i=>available.includes(i))}]:[])
 ]
 function selectTitle(id:number){
  const title=eligible.find(t=>t.id===id)
  if(!title)return
  if(!hand.includes(title))setHand([title,...hand.slice(0,3)])
  apply({...edit,title,parts:edit.parts.includes(4)?edit.parts:[...edit.parts,4]},4)
 }

 const timeline=useMemo(()=>cuts(edit),[edit])
 const chosen=timeline.find(k=>time<k.to)??timeline[timeline.length-1]
 function apply(next:Edit,go?:number){
  message('');show('')
  const updated={...next,title:next.title||eligible[0]}
  history.replaceState({},'',link(updated))
  change(updated)
  const a=sound.current!
  if(go!==undefined){
   const item=cuts(next).find(x=>x.id===go)
   if(item){a.pause();const target=item.from+(item.to-item.from)*.48;a.currentTime=target;set(target)}
  }
 }
 function choose(id:number){
  const has=edit.parts.includes(id)
  if(has&&edit.parts.length===1){message(L('至少选择一个内容章节','Keep at least one chapter'));return}
  const parts=has?edit.parts.filter(i=>i!==id):[...edit.parts,id]
  apply({...edit,parts},has?parts[parts.length-1]:id)
 }
 useEffect(()=>{
  const image=new Image();let disposed=false
  if(!d.demo){image.onload=()=>{if(!disposed){setImg(image);loading(false)}};image.onerror=()=>{if(!disposed)loading(false)};if(staticSite){
    image.crossOrigin='anonymous'
    image.referrerPolicy='no-referrer'
    image.src='https://avatars.githubusercontent.com/'+encodeURIComponent(d.user)+'?s=256'
   }else image.src='/api/avatar?u='+encodeURIComponent(d.user)}
  return()=>{disposed=true;abort.current?.abort()}
 },[d])
 useEffect(()=>{
  const c=ref.current!.getContext('2d')!,a=sound.current!;let id=0,last=-1
  function tick(){
   cancelAnimationFrame(id)
   if(Math.abs(a.currentTime-last)>.029){last=a.currentTime;set(last);movie(c,r,img,last>=25.95?25.2:last,locale,edit)}
   if(!a.paused)id=requestAnimationFrame(tick)
  }
  if(r.demo&&a.currentTime===0&&a.paused)a.play().catch(()=>{});tick();a.addEventListener('seeked',tick);a.addEventListener('play',tick)
  return()=>{cancelAnimationFrame(id);a.removeEventListener('play',tick);a.removeEventListener('seeked',tick)}
 },[r,img,locale,edit])
 function toggle(){
  const a=sound.current!;if(!a.paused){a.pause();return}
  if(a.ended)a.currentTime=0
  a.play().catch(()=>message(L('无法播放，请刷新后重试。','Playback failed. Please refresh.')))
 }
 async function download(){
  sound.current?.pause();message('');update(0);const ac=new AbortController();abort.current=ac
  try{
   const blob=await encode(r,img,locale,edit,update,ac.signal)
   if(!ac.signal.aborted){save(blob,r.user+'-'+r.year+(blob.type.includes('mp4')?'.mp4':'.webm'));message(L('视频已生成','Video ready'))}
  }catch{if(!ac.signal.aborted)message(L('视频导出失败，请用新版 Chrome 或 Edge 重试。','Export failed. Try a recent Chrome or Edge.'))}
  finally{update(-1)}
 }
 async function share(){
  const url=new URL(link(edit),location.href).href
  try{await navigator.clipboard.writeText(url);message(L('分享链接已复制','Link copied'));show('')}catch{show(url)}
 }
 const {width,height}=dimensions(edit)
 const stamp=(v:number)=>'0:'+String(Math.floor(v)).padStart(2,'0')
 return <section className="studio">
 <div className={"film "+(edit.ratio||"square")}>
 <button onClick={toggle} className="screen" aria-label={playing?L('暂停','Pause'):L('播放','Play')}><canvas ref={ref} width={width} height={height}/></button>
 <audio preload="auto" ref={sound} src="./reel.m4a" muted={muted} onPlaying={()=>play(true)} onPause={()=>play(false)} onEnded={()=>play(false)}/>
 <div className="controls"><button className="transport" onClick={toggle} aria-label={playing?L("暂停影片","Pause film"):L("播放影片","Play film")}>{playing?<Pause/>:<Play/>}</button><span>{stamp(time)}</span><input type="range" min={0} max={26} step=".05" aria-label={L('播放进度','Playback position')} value={time} onChange={e=>{set(+e.target.value);sound.current!.currentTime=+e.target.value}}/><span>0:26</span><button aria-label={L('切换声音','Toggle sound')} onClick={()=>mute(!muted)}>{muted?<VolumeX/>:<Volume2/>}</button></div>
 <div className="timeline">{timeline.map(({id,from,to})=>{
 const name=id===-1?L('开场','Intro'):id===8?L('总结','Summary'):L.pair(scenes[id])
 return <button key={id} style={{flex:to-from}} aria-pressed={chosen.id===id} aria-label={name} title={name} onClick={()=>{sound.current!.currentTime=from;if(sound.current!.paused)toggle()}}><span/></button>
 })}</div>
 <div className="now">{chosen.id===-1?L('开场','Intro'):chosen.id===8?L('总结','Summary'):L.pair(scenes[chosen.id])}</div>
 </div>
 <div className="details">
 <div className="eyebrow"><span/>{d.demo?d.year+' / '+L('示例影片 · 模拟数据','DEMO · SAMPLE DATA'):d.year+' / GITHUB'}</div>
 <h2>@{d.user}</h2>
 <p>{format(r.total)} {L('次贡献','contributions')}　·　{r.active} {L('个活跃日','active days')}</p>
 <button className="open-report" disabled={exporting} onClick={report}>{L('开发者年报','Developer report')} ↗ <span>{L('代码 · 新仓库 · 语言','Code · New repos · Languages')}</span></button>
 {r.projects?.debut&&<div className="debut">{L('新项目榜首','Top new repo')}　{r.projects.debut.name}　★ {r.projects.debut.stars}</div>}
 {r.projects&&<button className="project-strip" disabled={exporting} onClick={()=>{tab(1);apply({...edit,parts:sets.at(-1)!.parts},9)}}>
 {L('新建项目 ','New repos ')}{r.projects.created}　·　★ {format(r.projects.stars)} {L('累计','total')}　{L('看成就 →','Awards →')}</button>}
 {r.projectError&&<div className="tip project-error">{r.projectError==='large'?L('仓库超过 1,200 个，已跳过项目章节。','Over 1,200 repos. Project chapters skipped.'):L('暂时读不到项目数据，已跳过项目章节。稍后刷新可重试。','Project data unavailable. Project chapters skipped. Refresh to retry.')}</div>}
 <div className="ratios"><span>{L('画幅','Format')}</span>{(Object.keys(formats) as Ratio[]).map(id=>{
 const spec=formats[id]
 return <button key={id} disabled={exporting} aria-pressed={(edit.ratio||'square')===id} title={spec.width+' × '+spec.height} onClick={()=>apply({...edit,ratio:id})}><i style={{aspectRatio:spec.width+'/'+spec.height}}/>{spec.label}</button>
 })}</div>
 <div className="tabs">{[L('场景','Scenes'),L('章节','Chapters'),L('称号与图案','Persona & art')].map((label,i)=><button key={i} aria-pressed={panel===i} onClick={()=>tab(i)}>{label}</button>)}</div>
 {panel===0&&<>
 <div className="templates">{styleOrder.map(i=><button key={i} disabled={exporting} aria-pressed={edit.theme===i} onClick={()=>apply({...edit,theme:i},sceneId(edit))}><Thumb style={i}/><span>{L.pair(styles[i].names)}</span>{edit.theme===i&&<Check size={15}/>}</button>)}</div>
 <div className="tip">{edit.theme===3?L('从提交到骑行，每周一段街道，每天一栋楼。','One block per week. More contributions build taller towers.'):edit.theme===4?L('贡献日历就是海面，鲸鱼从高峰日的金色方块跃起。','The whale leaps from highlighted peak days on the calendar.'):L('每个方块代表一天，高度随贡献量变化。','Each block represents one day of contributions.')}</div>
 <div className="colorbar"><label>{L('主色','Color')}<input type="color" value={edit.ink||styles[edit.theme].accent} disabled={exporting} onChange={e=>apply({...edit,ink:e.target.value},chosen.id===-1?sceneId(edit):undefined)}/></label>
 <button disabled={exporting} onClick={()=>apply({...edit,ink:randomInk()},chosen.id===-1?sceneId(edit):undefined)}>{L('随机配色','Shuffle')}</button>
 <button disabled={exporting} onClick={()=>apply({...edit,ink:undefined})}>{L('原配色','Default')}</button></div>
 </>}
 {panel===1&&<>
 <div className="editor-label">{L('自选章节','Choose chapters')}<button disabled={exporting} onClick={()=>apply({...edit,parts:defaultEdit.parts},-1)}>{L('恢复默认','Reset')}</button></div>
 <div className="presets">{sets.map((s,i)=><button key={i} disabled={exporting} aria-pressed={s.parts.join(',')===edit.parts.join(',')} onClick={()=>apply({...edit,parts:s.parts},s.parts[0])}>{s.label}</button>)}</div>
 <div className="chapters">{available.map(i=>{
 const n=edit.parts.indexOf(i)
 return <button key={i} disabled={exporting} aria-pressed={n!==-1} onClick={()=>choose(i)}><span>{n!==-1?n+1:'+'}</span>{L.pair(scenes[i])}</button>
 })}</div>
 {r.projects&&<div className="tip">{L('项目按当年创建、当前持有的公开非 Fork 仓库统计。星标为当前累计值。','New repos use creation year and current ownership. Stars are current totals. Forked repos excluded.')}</div>}
 {available.includes(12)&&<div className="tip">{L('语言按仓库数排名，仅含最近一次推送在所选年份的项目。','Languages count repos last pushed in the selected year.')}</div>}
 <div className="tip">{L('按选择顺序播放，自动保留开场和总结。','Plays in selection order, with intro and summary.')}</div>
 </>}
 {panel===2&&<div className="chooser">
 <div className="editor-label">{L('年度称号','Year title')}<span>{L('匹配称号','Matched')+' '+eligible.length+' / '+titles.length}</span></div>
 <div className="cards">{hand.map((t,i)=><button key={t.id} disabled={exporting} aria-pressed={title===t&&edit.parts.includes(4)} onClick={()=>selectTitle(t.id)}><b>{'ABCD'[i]}</b>{L.pair(t.name)}</button>)}</div>
 <div className="choice">
 <div><select aria-label={L('选择称号','Choose title')} disabled={exporting} value={edit.parts.includes(4)?title.id:-1} onChange={e=>selectTitle(Number(e.target.value))}>
 {!edit.parts.includes(4)&&<option disabled value={-1}>{L('未加入影片','Not selected')}</option>}
 {eligible.map(t=><option key={t.id} value={t.id}>{L.pair(t.name)}</option>)}</select><ChevronDown size={15}/></div>
 <button disabled={exporting} onClick={()=>setHand(deal(eligible,hand))}><RotateCcw size={15}/>{L('换一批','Shuffle')}</button>
 </div>
 {edit.parts.includes(4)&&<div className="tip why">{L.pair(title.why)} · {L('趣味推断','Just for fun')}</div>}
 <div className="choice marks"><span>{L('3D 图案','3D art')}</span><div><select disabled={exporting} aria-label={L('选择图案','Choose art')} value={edit.mark??-1} onChange={e=>pickMark(+e.target.value===-1?undefined:+e.target.value)}>
 <option value={-1}>{L('跟随称号','Match title')}</option>
 {symbols.map((s,i)=><option key={i} value={i}>{L.pair(s)}</option>)}</select><ChevronDown size={15}/></div>
 <button disabled={exporting} onClick={()=>pickMark(((edit.mark??title.id)+1+Math.floor(Math.random()*(symbols.length-1)))%symbols.length)}>{L('随机图案','Random')}</button></div>
 </div>}
 <div className="versions"><span>{L('本机版本','Saved here')}</span>
 {saved.map((v,i)=><div key={v}><button aria-pressed={settings(edit)===v} disabled={exporting} onClick={()=>loadVersion(v)}>{'ABC'[i]}</button><button disabled={exporting} aria-label={L('移除版本 ','Remove version ')+'ABC'[i]} onClick={()=>keep(saved.filter(s=>s!==v))}><X size={12}/></button></div>)}
 {saved.length<3&&<button disabled={exporting||saved.includes(settings(edit))} onClick={()=>keep([...saved,settings(edit)])}>{L('＋ 保存此版','＋ Save')}</button>}</div>
 {exporting?<button className="primary" onClick={()=>abort.current?.abort()}><X size={18}/>{L('取消导出','Cancel export')} · {progress}%</button>:<button className="primary" disabled={loadingPic} onClick={download}><Download size={20}/>{L('下载视频','Download film')} · {width} × {height}</button>}
 <div className="row"><button className="secondary" disabled={loadingPic} onClick={()=>poster(r,img,locale,edit)}><Photo size={18}/>{L('保存海报','Save poster')}</button>
 {!d.demo&&<button className="secondary" onClick={share}><Link2 size={18}/>{L('复制链接','Copy link')}</button>}
 {!d.demo&&typeof navigator!=='undefined'&&!!navigator.share&&<button className="secondary" aria-label={L('系统分享','Share')} onClick={()=>navigator.share({title:d.user+' · Commit Reel',url:new URL(link(edit),location.href).href}).catch(e=>{if(e.name!=='AbortError')share()})}><Share2 size={18}/></button>}</div>
 {fallback&&<input value={fallback} readOnly onFocus={e=>e.target.select()}/>}
 {feedback&&<small role="status"><Check size={15}/>{feedback}</small>}
 <button className="another" disabled={exporting} onClick={reset}><RotateCcw size={16}/>{L('制作我的回顾','Make my own')}</button>
 </div>
 </section>
}
