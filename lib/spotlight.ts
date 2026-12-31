import {poly,smooth,type Ctx} from './art'
import {shape} from './shapes'
import {Stage,type Palette} from './stage'
import type {Report} from './recap'
import {rider,whale} from './journeys'

// Pan in world coordinates first. Using a projected screen-space crop would
// push early and late dates out of frame as the camera moves forward.
export function spotlight(c:Ctx,p:Palette,r:Report,f:number){
 const city=p.id===3,tide=p.id===4,trip=city||tide
 const zoom=smooth((f-.065)/.49),lift=smooth((f-.25)/.34)
 const t=f*4,lerp=(a:number,b:number)=>a+(b-a)*zoom
 const cells=trip?r.counts.map((_,i)=>{
  const row=(i+r.sunday)%7-3
  return {x:Math.floor((i+r.sunday)/7)-(r.weeks.length-1)/2,y:row+(city?(row<0?-1.52:1.52):0)}
 }):shape(p.id,r.counts.length)
 const {x:cx,y:cy}=cells[r.peak]
 const angle=lerp(trip?.23:.035,.48+.23*Math.sin(3.65*f-.75))
 const elev=lerp(trip?.8:1.12,.51+.06*Math.cos(5*f))
 const distance=Math.max(...cells.map(({x,y})=>Math.abs(x*Math.cos(angle)+y*Math.sin(angle))))
 const depth=Math.max(...cells.map(({x,y})=>Math.abs(y*Math.cos(angle)-x*Math.sin(angle))))
 const start=Math.min(470/(distance+.9),231/((depth+1)*Math.sin(elev)))
 const scale=lerp(start,96+6*Math.sin(f*4))
 // Keep the selected day's foot and roof inside the frame at every zoom.
 const baseX=540+start*(cx*Math.cos(angle)+cy*Math.sin(angle))
 const baseY=590+start*(cy*Math.cos(angle)-cx*Math.sin(angle))*Math.sin(elev)
 const anchorX=lerp(baseX,709),anchorY=lerp(baseY,787)
 const scene=new Stage(c,p,angle,elev,scale,anchorX,anchorY)
 const point=(x:number,y:number,h=0)=>scene.point(x-cx,y-cy,h)
 const height=lerp(3.75,1.68)+lift*3.36
 const [px,py]=point(cx,cy,height)
 const gold='#ffc956',bright='#ffdf8c'
 c.save()
 c.beginPath();c.rect(0,245,1080,659);c.clip()
 if(city){
  const strip=(l:number,h:number,color:string)=>poly(c,[point(-27,l),point(27,l),point(27,h),point(-27,h)],color)
  strip(-2,1,p.inks[0])
  for(const z of [-1.96,.92])strip(z,z+.05,p.accent)
  for(let x=-26;x<=26;x++)poly(c,[point(x-.26,-.52),point(x+.26,-.52),point(x+.26,-.45),point(x-.26,-.45)],p.hot)
 }
 for(let i=0;i<cells.length;i++){
  if(i===r.peak)continue
  const {x,y}=cells[i],v=Math.sqrt(r.counts[i]/r.max)
  const [sx,sy]=point(x,y)
  if(sx< -scale||sx>1080+scale||sy<210-scale||sy>970+scale*2)continue
  const wave=tide?.16*Math.sin(Math.hypot(x-cx,y-cy)*1.8-t*3):0
  scene.add(x-cx,y-cy,.12+v*lerp(3.47,1.46)+Math.max(0,wave),v?Math.ceil(v*5)+1:0,.9)
 }
 scene.paint(city)
 if(city&&zoom<.96){
  const [x,y]=point(cx-3+f*6,-.52)
  c.save();c.globalAlpha=1-smooth(zoom);rider(c,p,x,y,.5,t,-angle*.56);c.restore()
 }
 if(tide&&zoom<.96){
  const progress=smooth(f*2)
  c.save();c.globalAlpha=1-smooth(zoom)
  c.translate(px,py-65-40*Math.sin(progress*Math.PI));c.scale(.37,.37)
  c.translate(-533,-500-490*(progress-.5)**2)
  whale(c,p,.25+progress*.5,t);c.restore()
 }
 // Suppress the surrounding blocks without dimming the isolated peak.
 c.fillStyle=p.base+Math.round(zoom*122).toString(16).padStart(2,'0')
 c.fillRect(0,240,1080,690)
 const shade=c.createLinearGradient(0,0,619,0)
 shade.addColorStop(0,p.base);shade.addColorStop(.59,p.base+'e8');shade.addColorStop(1,p.base+'00')
 c.globalAlpha=zoom;c.fillStyle=shade;c.fillRect(0,240,620,690);c.globalAlpha=1
 const aura=c.createRadialGradient(px,py,0,px,py,scale*2.48)
 aura.addColorStop(0,'#ffef955e');aura.addColorStop(.43,'#ffb23a34');aura.addColorStop(1,'#ff912100')
 c.fillStyle=aura;c.fillRect(px-3*scale,py-3*scale,6*scale,6*scale)
 const tower=new Stage(c,{...p,hot:gold},angle,elev,scale,anchorX,anchorY)
 tower.add(0,0,height,7,.96,0,.22+.13*Math.cos(t*5))
 tower.paint(city)
 const roof=[[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]].map(([x,y])=>tower.point(x,y,height))
 c.strokeStyle='#fff4ca';c.lineWidth=1+1.6*zoom
 c.beginPath();roof.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke()
 const ring=(k:number,alpha:number,w:number)=>{
  c.globalAlpha=alpha;c.lineWidth=w;c.strokeStyle=bright
  c.beginPath();c.ellipse(px,py,scale*k,scale*k*Math.sin(elev),0,0,Math.PI*2);c.stroke()
 }
 ring(.89,.95,3)
 const wave=t*1.13%1
 ring(.9+.62*wave,.78*(1-wave),2.5)
 c.globalAlpha=1
 for(const [y0,y1] of [[245,335],[904,817]]){
  const g=c.createLinearGradient(0,y0,0,y1)
  g.addColorStop(0,p.base);g.addColorStop(1,p.base+'00');c.fillStyle=g;c.fillRect(0,y0,1080,y1-y0)
 }
 c.restore()
 const tag=smooth((zoom-.82)/.18)
 if(tag>0){
  c.save();c.globalAlpha=tag;c.lineWidth=3;c.strokeStyle=bright;c.fillStyle=bright
  c.beginPath();c.moveTo(px,py-12);c.lineTo(px,py-73);c.lineTo(px+54,py-126);c.lineTo(px+173,py-126);c.stroke()
  c.beginPath();c.arc(px,py-12,6,0,Math.PI*2);c.fill()
  c.textAlign='center';c.textBaseline='bottom';c.font='800 42px Inter, Arial, sans-serif'
  c.fillText('#1',px+113,py-135);c.restore()
 }
 return {zoom,px,py,scale,bright}
}
