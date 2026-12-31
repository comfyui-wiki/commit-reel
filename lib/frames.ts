import {translator,type Locale} from './i18n'
import type {Ctx} from './art'
import {clamp,smooth} from './art'
import {palette,scenes,cuts,type Edit} from './stage'
import type {Report} from './recap'

export const formats={
 square:{label:'1:1',width:1080,height:1080},
 story:{label:'9:16',width:1080,height:1920},
 post:{label:'4:5',width:1080,height:1350},
 wide:{label:'16:9',width:1920,height:1080}
}
export type Ratio=keyof typeof formats
export const dimensions=(edit:Edit)=>formats[edit.ratio??'square']
export function heatmap(c:Ctx,r:Report,edit:Edit,x:number,y:number,width:number,progress:number){
 const p=palette(edit.theme,edit.ink)
 const dx=width/r.weeks.length,s=dx*.82
 r.counts.forEach((n,i)=>{
  const k=i+r.sunday,col=Math.floor(k/7)
  const v=clamp(progress*(r.weeks.length+1)-col)
  c.fillStyle=v&&n?i===r.peak?p.hot:p.inks[Math.min(6,1+Math.ceil(5*Math.sqrt(n/r.max)))]:p.inks[0]
  c.fillRect(x+col*dx,y+(k%7)*dx,s,s)
 })
}
export function framing(c:Ctx,r:Report,t:number,locale:Locale,edit:Edit,poster:boolean){
 const p=palette(edit.theme,edit.ink),{width,height}=dimensions(edit)
 const L=translator(locale)
 const current=cuts(edit).find(k=>t<k.to)?.id??8
 const chapter=current<0?L('年度序幕','Opening'):L.pair(scenes[current])
 const main='#f4f6ff',dim='#bfc8dc'
 function text(s:string,x:number,y:number,size:number,col:string=main,w=740,right=false){
  c.font='700 '+size+'px Inter, Arial, "PingFang SC", sans-serif'
  c.textAlign=right?'right':'left';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,w)
 }
 const wide=edit.ratio==='wide',story=edit.ratio==='story',post=edit.ratio==='post'
 const x=wide?1146:68,y=wide?164:story?1310:1126,w=wide?704:944
 const g=c.createRadialGradient(x+w/2,y+150,10,x+w/2,y+150,wide?630:520)
 g.addColorStop(0,p.haze);g.addColorStop(1,p.base);c.fillStyle=g;c.fillRect(0,0,width,height)
 const pos=poster?1:t/26,visible=poster?1:smooth(t/1.65)
 if(story||wide){
  text('G I T H U B   /   '+r.year,x,86,28,p.accent)
  text(chapter,x+w,86,31,main,410,true)
  c.fillStyle=p.inks[0];c.fillRect(x,140,w,5);c.fillStyle=p.accent;c.fillRect(x,140,w*pos,5)
 }
 if(wide){
  text(L('全年贡献','Contributions'),x,239,36,dim)
  text(r.total.toLocaleString('en-US'),x,353,118,main,w)
 }
 const yy=wide?480:y
 if(current===13){
  text(L('每月贡献','Monthly totals'),x,yy,32,main,w*.5)
  text(r.year+'   /   01 — 12',x+w,yy,27,p.accent,w*.45,true)
  const maxMonth=Math.max(...r.monthly)
  r.monthly.forEach((v,i)=>{
   const h=5+94*v/maxMonth
   c.fillStyle=v===maxMonth?p.hot:p.inks[3]
   c.fillRect(x+i*w/12,yy+153-h,w/12-8,h)
  })
 }else{
 text(L('贡献日历','Contribution calendar'),x,yy,post?28:34,main,w*.58)
 text(r.weeks.filter(Boolean).length+L(' 个活跃周',' active weeks'),x+w,yy,post?27:32,p.accent,w*.42,true)
 heatmap(c,r,edit,x,yy+55,w,visible)
 }
 if(!post){
  const base=wide?756:1694
  const max=Math.max(...r.weeks)
  if(current===13){
   text(L('日均贡献','Daily average'),x,base-38,34,dim,w*.55)
   text((r.total/r.counts.length).toFixed(1),x+w,base-38,47,p.accent,w*.4,true)
  }else for(let i=0;i<r.weeks.length;i++){
   const h=12+86*r.weeks[i]/max*(.85+.15*Math.cos(i*.49-t*3))*visible
   c.fillStyle=r.weeks[i]===max?p.hot:p.inks[3+Number(i%4===0)]
   c.fillRect(x+i*w/r.weeks.length,base-h,w/r.weeks.length*.65,h)
  }
  const stats=[[r.active,L('活跃天数','Active days')],[max,L('单周最高','Best week')],...(r.projects?[[r.projects.stars,L('累计星标','Total stars')]]:[[r.streak,L('最长连续','Streak')]])]
  stats.forEach(([value,label],i)=>{
   const X=x+w*i/3
   text(Number(value).toLocaleString('en-US'),X,base+77,54,i===1?p.hot:main,w/3-22)
   text(String(label),X,base+135,28,dim,w/3-18)
  })
  if(wide)text('@'+r.user,x,990,35,p.accent,w)
 }
 return story?160:0
}
