import {shape} from './shapes'
import {type Ctx,ease,clamp,poly} from './art'
import type {Report} from './recap'

export const scenes=[['日历','Calendar'],['高峰日','Peak'],['连续纪录','Streak'],['活跃月份','Months'],['开发者人格','Persona'],['星期偏好','Weekdays'],['季度对比','Quarters'],['贡献类型','Activity mix'],['总结','Summary'],['新项目','New repos'],['人气项目','Top repo'],['星标成就','Star awards'],['常用语言','Languages'],['活跃周','Weekly pulse'],['人气前三','Top three']]
export const styles=[
 {names:['翡翠城','Emerald'],base:'#030b12',haze:'#0c3a41',accent:'#69ffc2',hot:'#ffcd72',inks:['#183543','#167080','#17b29e','#2bd89e','#55f4ad','#a4ffae','#e2ff94']},
 {names:['星环','Orbit'],base:'#09081e',haze:'#302265',accent:'#8adfff',hot:'#ffabea',inks:['#282550','#5344ab','#785cef','#997eff','#adbbff','#82daff','#c7fcff']},
 {names:['落日','Sunset'],base:'#160d1e',haze:'#692d46',accent:'#ffb078',hot:'#96fff1',inks:['#382337','#993760','#db4e63','#fc7054','#ff9b66','#ffca7e','#fff3ad']},
 {names:['提交之城','Commit City'],base:'#09091e',haze:'#412760',accent:'#68f7ff',hot:'#ff976b',inks:['#272552','#453289','#7050de','#8884ff','#4db5ff','#78ecff','#d3fcff']},
 {names:['贡献之海','Git Tide'],base:'#041126',haze:'#0b4054',accent:'#6ffce2',hot:'#ffda9c',inks:['#112b54','#134775','#106698','#1aa1c0','#4edce6','#89f9e1','#e4fffc']},
 {names:['心跳','Heartbeat'],base:'#160a20',haze:'#501c51',accent:'#ff9cbd',hot:'#fff0a8',inks:['#442440','#92285f','#dc387c','#ff5998','#ff86b2','#ffb8ca','#ffe1e8']},
 {names:['星芒','Starlight'],base:'#101026',haze:'#453064',accent:'#ffdd8a',hot:'#f7ffff',inks:['#363155','#ba5743','#ed793e','#ffa83f','#ffc65d','#ffe098','#fff5cd']},
 {names:['无限','Infinity'],base:'#050f21',haze:'#142f58',accent:'#72eeff',hot:'#fef995',inks:['#203556','#3647b5','#456ef1','#498ffd','#4bcaf4','#74f6fc','#c5fff9']},
 {names:['星旋','Galaxy'],base:'#100822',haze:'#392375',accent:'#dbabff',hot:'#8bfff0',inks:['#37285b','#5544a0','#8156df','#ab72f4','#d09dfd','#f2baff','#ffecfa']}
]
export const styleOrder=[0,1,2,5,6,7,8,3,4]
export const isJourney=(id:number)=>id===3||id===4
export type Edit={theme:number,ratio?:import('./frames').Ratio,parts:number[],ink?:string,mark?:number,title?:import('./titles').Title}
export const defaultEdit:Edit={theme:0,parts:[0,1,2,3,4]}
export function readEdit(key:string|null,t:string|null,available:number[]):Edit{
 const parts=[...new Set((key||'').split('').filter(x=>/^[0-79a-e]$/.test(x)).map(x=>parseInt(x,16)))].filter(p=>available.includes(p))
 return {theme:styles[Number(t)]?Number(t):0,parts:parts.length?parts:defaultEdit.parts}
}
export function cuts(edit:Edit){
 const {parts}=edit,n=parts.length
 const start=n<3?5:4,end=n<3?19:22.5
 const dur=parts.includes(0)?Math.min(6,(end-start)*1.7/n):0
 const other=(end-start-dur)/Math.max(1,n-Number(parts.includes(0)))
 let x=start
 const result=[{id:-1,from:0,to:start}]
 for(const id of parts){const from=x;x+=(id===0?dur:other);result.push({id,from,to:x})}
 result.push({id:8,from:x,to:26})
 return result
}
const tintCache=new Map<string,number[]>()
function rgb(col:string){
 if(!tintCache.has(col))tintCache.set(col,[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)))
 return tintCache.get(col)!
}
function light(col:string,k:number,flash=0){
 const v=rgb(col);return 'rgb('+v.map((a,i)=>Math.min(255,Math.round(a*k+(i*3)*(1-k)+flash*(255-a*k)))).join(',')+')'
}
let bloom:HTMLCanvasElement|undefined
export function mixColor(a:string,b:string,k:number){
 const to=rgb(b)
 return '#'+rgb(a).map((v,i)=>Math.round(v+(to[i]-v)*clamp(k)).toString(16).padStart(2,'0')).join('')
}
export function palette(id:number,ink?:string){
 const p=styles[id]
 if(!ink)return {...p,id}
 const accent=mixColor(ink,'#ffffff',.39)
 const inks=[.21,.39,.57,.75,.93].map(k=>mixColor(p.base,ink,k)).concat([accent,mixColor(accent,'#ffffff',.55)])
 return {...p,id,haze:mixColor(p.base,ink,.3),accent,inks}
}
export type Palette=ReturnType<typeof palette>
export function atmosphere(c:Ctx,theme:Palette,t:number){
 const p=theme
 c.fillStyle=p.base;c.fillRect(0,0,1080,1080)
 const g=c.createRadialGradient(584,552,10,540,565,634);g.addColorStop(0,p.haze);g.addColorStop(1,p.base);c.fillStyle=g;c.fillRect(0,0,1080,1080)
 for(let i=0;i<117;i++){
  c.fillStyle=i%4?p.accent:'#fff';c.globalAlpha=.24+.18*Math.cos(i*43+t*1.8)
  c.fillRect((i*837+Math.sin(i)*3000+3240)%1080,(i*173+1080-(t*(i%7+3)))%1080,i%4===0?3:2,2)
 }
 c.globalAlpha=1
}
export function glow(c:Ctx){
 if(!bloom){bloom=document.createElement('canvas');bloom.width=bloom.height=216}
 const b=bloom.getContext('2d')!;b.drawImage(c.canvas,0,c.canvas.height===1920?160:0,Math.min(1080,c.canvas.width),Math.min(1080,c.canvas.height),0,0,216,216)
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.19;c.filter='blur(11px)';c.drawImage(bloom,0,0,1080,1080);c.restore()
}
type Box={x:number,y:number,v:number,z:number,h:number,col:string,w:number,flash:number}
export class Stage{
 a:number;b:number;e:number;k:number;boxes:Box[]=[]
 constructor(public c:Ctx,public theme:Palette,angle:number,elev:number,public unit:number,public X:number,public Y:number){
  this.a=Math.cos(angle);this.b=Math.sin(angle);this.e=Math.sin(elev);this.k=Math.cos(elev)
 }
 point(x:number,y:number,z=0){
  return [this.X+this.unit*(this.a*x+this.b*y),this.Y+this.unit*((-this.b*x+this.a*y)*this.e-z*this.k)]
 }
 add(x:number,y:number,h:number,idx:number,w=.916,z=0,flash=0){
  const col=idx===7?this.theme.hot:this.theme.inks[Math.min(6,Math.max(0,idx))]
  this.boxes.push({x,y,v:-this.b*x+this.a*y,z,h,col,w,flash})
 }
 paint(windows=false){
  const {c}=this
  const order=this.boxes.sort((l,r)=>l.v-r.v||l.z-r.z)
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const normal=[-this.a,-this.b,this.a,this.b]
  for(const {x,y,z,h,col,w,flash} of order){
   const top=corners.map(([dx,dy])=>this.point(x+dx*w/2,y+dy*w/2,z+h))
   const H=h*this.k*this.unit
   for(let i=0;i<4;i++){
    if(normal[i]<.0001)continue
    const l=top[i],r=top[(i+1)%4]
    const g=c.createLinearGradient(0,Math.min(l[1],r[1]),0,Math.max(l[1],r[1])+H)
    const lum=(i%2?.49:.78)+normal[i]*.06
    g.addColorStop(0,light(col,lum+.09,flash*.27));g.addColorStop(.57,light(col,lum*.76));g.addColorStop(1,light(col,.22))
    poly(c,[l,r,[r[0],r[1]+H],[l[0],l[1]+H]],g)
    c.strokeStyle='#d4ffff25';c.lineWidth=.85;c.stroke()
    if(windows&&H>12&&Math.abs(r[0]-l[0])>5){
     c.fillStyle=this.theme.inks[6]
     const step=Math.max(5,this.unit*.28)
     for(let row=1;row*step<H-3;row++)for(let column=0;column<3;column++){
      if((Math.round(x*31+y*41)+row*7+column*3)%4===0)continue
      const t=(column+1)/4
      c.globalAlpha=.52
      c.fillRect(l[0]+t*(r[0]-l[0]),l[1]+t*(r[1]-l[1])+row*step,Math.max(1.6,this.unit*.092),Math.max(1.8,this.unit*.084))
     }
     c.globalAlpha=1
    }
   }
   const g=c.createLinearGradient(top[0][0],top[0][1],top[2][0],top[2][1])
   g.addColorStop(0,light(col,1.07,flash*.77));g.addColorStop(1,light(col,.9,flash*.44))
   poly(c,top,g);c.strokeStyle='#e6ffff55';c.lineWidth=.85;c.stroke()
  }
 }
}
export function yearScene(c:Ctx,theme:Palette,u:number,glyph:string[][],year:number){
 const open=ease(u/2.3),exit=ease((u-3.6)/.4)
 const s=new Stage(c,theme,.154-.129*open+.065*Math.sin(1.34*u),.88+.31*open-.18*exit,37+2*open,540,598)
 String(year).split('').forEach((d,i)=>glyph[+d].forEach((row,j)=>[...row].forEach((bit,k)=>{
  if(bit==='0')return
  const x=i*6+k-11,y=j-3,a=ease((u-.044*(x+11)-.035*(6-j)+.18)/.71)
  const flash=Math.exp(-(((x+y*.44)-13*(u-2.28))**2)/6)
  s.add(x,y,.24+a*(1.15+.18*Math.cos(u*3+x*.43+y*.23)+.63*flash),Math.min(6,Math.round(2+a*(2+i*.6-y*.32))),.925,exit*Math.sin(x*1.72+y)*1.1,flash)
 })))
 s.paint();glow(c)
}
export function peakScene(c:Ctx,theme:Palette,u:number,r:Report){
 const q=ease(u/1.1)
 const angle=[1.18-u*.31,.35+u*.43,-.86+u*.34][theme.id]
 const s=new Stage(c,theme,angle,.41+.18*q+.07*Math.sin(u*1.62),57+11*q+4*Math.sin(u*1.4),735+30*Math.sin(u*1.15),731)
 const h=2.4+5.1*q
 for(let i=0;i<r.counts.length;i++){
  const x=Math.floor((i+r.sunday)/7)-Math.floor((r.peak+r.sunday)/7),y=(i+r.sunday)%7-(r.peak+r.sunday)%7
  if(Math.abs(x)>9)continue
  const v=Math.sqrt(r.counts[i]/r.max),star=i===r.peak
  const a=theme.id===1?x*.18:0
  const X=theme.id===1?Math.sin(a)*(6+y*.64):x,Y=theme.id===1?(6+y*.64)*Math.cos(a)-6:y
  const pt=s.point(X,Y)
  if(pt[0]<-70||pt[0]>1150)continue
  s.add(X,Y,star?h:.11+v*(2.9-1.25*q),star?7:Math.round(v*3),theme.id===1?.64:.918,0,star?.29+.22*Math.sin(4*u):0)
 }
 s.paint();glow(c)
 const [x,y]=s.point(0,0,h)
 if(u>.6){
  c.save();c.globalAlpha=ease((u-.6)/.5);c.strokeStyle=theme.hot;c.fillStyle=theme.hot;c.lineWidth=2
  c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill()
  c.beginPath();c.moveTo(x,y);c.lineTo(x-68,y-68);c.lineTo(x-176,y-68);c.stroke();c.restore()
 }
 const g=c.createLinearGradient(0,770,0,919);g.addColorStop(0,theme.base+'00');g.addColorStop(1,theme.base)
 c.fillStyle=g;c.fillRect(0,770,1080,310)
 const side=c.createLinearGradient(0,0,500,0);side.addColorStop(0,theme.base);side.addColorStop(.66,theme.base+'cc');side.addColorStop(1,theme.base+'00')
 c.fillStyle=side;c.fillRect(0,0,505,910)
 return [x-174,y-93]
}
export function recapScene(c:Ctx,theme:Palette,u:number,r:Report,poster:boolean){
 if(theme.id>=5){sculpture(c,theme,r,u,'recap',poster);return}
 const q=poster?1:ease(u/2.7),a=poster?.68:.12+1.12*q+.11*(u-2)
 const s=new Stage(c,theme,a,.51+.085*Math.sin(u*1.63)+(theme.id===1?.09:0),theme.id===2?31:29,540,621)
 r.counts.forEach((n,i)=>{
  const v=(n/r.max)**.61,p=poster?1:ease((u-i/275+.1)/.88),flash=poster?0:Math.exp(-((i/19-11*(u-1.3))**2)/3)
  let x=Math.floor(i/19)-9.3,y=i%19-9
  if(theme.id===1){
   const theta=i%73/73*Math.PI*2,rad=6.6+Math.floor(i/73)*1.23
   x=rad*Math.cos(theta);y=rad*Math.sin(theta)
  }
  if(theme.id===2){x=(Math.floor(i/14)-12.5)*.98;y=i%14-6.5}
  const h=theme.id===2?5.9:5.55
  s.add(x,y,.14+v*h*p,i===r.peak?7:Math.round((1+4.9*v)*p)*(n?1:0),theme.id===1?.56:.895,-2.2*(1-p),n?flash*.76:0)
 })
 s.paint();glow(c)
}
export function calendarScene(c:Ctx,theme:Palette,u:number,count:number,r:Report){
 if(theme.id>=5){sculpture(c,theme,r,u,'calendar',false,count);return}
 const center=(count+r.sunday-3)/7
 const angle=.415+.19*Math.sin(u*.99)+theme.id*.036
 const s=new Stage(c,theme,angle,.55+.14*Math.cos(u*1.22),64+6*Math.sin(u*1.4),565,585)
 const sparks:number[][]=[]
 r.counts.forEach((n,j)=>{
  const x=Math.floor((j+r.sunday)/7)-center,y=(j+r.sunday)%7-3
  if(Math.abs(x)>15)return
  const v=(n/r.max)**.57,a=ease((count-j+.3)/6),light=Math.exp(-((count-j-3)**2)/14)
  const H=.1+v*4.85*a
  s.add(x,y,H,n&&a?Math.min(6,Math.round(1+v*4.75+light*3)):0,.9,0,n?light*.47:0)
  if(n&&count-j>0&&count-j<9)sparks.push([...s.point(x,y,H),(count-j)/9])
 })
 s.paint()
 for(const [x,y,v] of sparks){
  c.fillStyle=theme.accent
  for(let i=1;i<4;i++)c.fillRect(x+Math.sin(i*2+x)*v*22,y-v*(35+i*24),5-v*4,5-v*4)
 }
 glow(c)
 for(const [y0,y1] of [[350,246],[740,865]]){
  const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,theme.base+'00');g.addColorStop(1,theme.base)
  c.fillStyle=g;c.fillRect(0,y0,1080,y1<y0?-110:340)
 }
}
export function figure(c:Ctx,theme:Palette,u:number,icon:string[],role:number){
 const isBook=role===0,a=ease(u/.86)
 const s=new Stage(c,theme,.27*Math.sin(u*1.64-.4),isBook?.76+.1*Math.cos(u*2):1.10+.11*Math.sin(u*2),isBook?29:44,540,isBook?635:620)
 if(isBook){
  for(const side of [-1,1])for(let k=0;k<10;k++)for(let j=0;j<12;j++){
   const bending=(1-ease((u-j*.016+.08)/.96))*1.32+.064
   const x=side*(k+.5)*Math.cos(bending),y=j-5.5
   const z=(k+.5)*Math.sin(bending)+1.25*Math.sin(.255*(k+.4))+.32
   const mark=side===1&&(k===5||k===6)&&j>=8
   const line=[3,5,7,9].includes(j)&&k>1&&k<=(j===9?5:7)
   s.add(x,y,mark&&j===11?2.3:1.38,mark?7:k===0?3:line?2:5,.94,z-(mark&&j===11?.92:0),line?0:.25+.4*Math.exp(-((k+j*.36-11*(u-1))**2)/3))
  }
  for(const [dx,size] of [[0,.75],[-5,.38],[5,.38]])for(let i=-3;i<=3;i++){
   const rise=ease((u-.45)/.56),z=8.9+Math.sin(u*3+dx)*.38-3*(1-rise)
   if(!rise)continue
   s.add(dx+size*i,-1,z*.001+size*rise,7,size*.96*rise,z,.32)
   if(i)s.add(dx,-1,size*rise,7,size*.96*rise,z+size*i,.43)
  }
 }else icon.forEach((row,y)=>[...row].forEach((bit,x)=>{
  if(bit==='1')s.add((x-row.length/2+.5)*(.6+.4*a),y-icon.length/2+.5,.7+1.25*ease((u-x*.04-y*.056)/.65)+.32*Math.sin(x*.8+u*4),x%4===2?7:4+y%3)
 }))
 s.paint();glow(c)
}


export function sculpture(c:Ctx,p:Palette,r:Report,t:number,scene:'calendar'|'peak'|'recap',still=false,day=r.counts.length){
 const cells=shape(p.id,r.counts.length),peak=scene==='peak',calendar=scene==='calendar'
 const time=still?0:t,turn=[.15,.26,.13,1.65][p.id-5]
 const angle=p.id===8?time*.32:Math.sin(time*1.45-.3)*turn
 const stage=new Stage(c,p,angle,1.02+.095*Math.cos(time*1.7),1,540,peak?656:calendar?590:598)
 const positions=cells.map(({x,y})=>stage.point(x,y))
 const X=positions.map(v=>Math.abs(v[0]-540)),Y=positions.map(v=>Math.abs(v[1]-stage.Y))
 stage.unit=Math.min(475/(Math.max(...X)+.6),(peak?209:225)/(Math.max(...Y)+.6))
 const unit=stage.unit
 let focus:number[]=[]
 const selected=peak?r.peak:Math.min(cells.length-1,Math.max(0,Math.floor(day)-1))
 for(let i=0;i<cells.length;i++){
  const {x,y}=cells[i],v=Math.sqrt(r.counts[i]/r.max)
  const a=calendar?ease((day-i)/4):peak||still?1:ease((time-i/410+.3)/.73)
  const light=calendar?Math.exp(-(((i-day+3)/6)**2)):still?0:.36*Math.max(0,Math.cos(Math.hypot(x,y)*.63-time*4))**6
  const gold=i===r.peak&&a>0
  const height=.19+a*(v*(peak?2.7:3.7)+.18)+(gold&&peak?3*ease(t/.9):0)
  const z=p.id===7?.94*Math.sin(i/cells.length*4*Math.PI):0
  stage.add(x,y,height,gold?7:!v||!a?0:Math.min(6,1+Math.round(v*5)),.91,z,light)
  if(selected===i)focus=stage.point(x,y,z+height)
 }
 stage.paint()
 if(peak||calendar){
  const [x,y]=focus
  c.save();c.strokeStyle=peak?p.hot:'#fff';c.lineWidth=3
  c.beginPath();c.ellipse(x,y,unit*.87,unit*.74,0,0,2*Math.PI);c.stroke()
  c.globalAlpha=.6;c.beginPath();c.ellipse(x,y,unit*1.32,unit*1.12,0,0,2*Math.PI);c.stroke();c.restore()
 }
 glow(c)
}
