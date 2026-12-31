import {translator,type Locale} from './i18n'
import {poly,type Ctx,clamp,smooth} from './art'
import {Stage,mixColor as mix,type Palette} from './stage'
import type {Report} from './recap'
const {sin,cos,PI,floor,sqrt}=Math
function oval(c:Ctx,x:number,y:number,rx:number,ry:number,col:string|CanvasGradient,rot=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,PI*2);c.fill()
}
function line(c:Ctx,pts:number[][],w:number,col:string){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath()
 pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
}
function flare(c:Ctx,x:number,y:number,s:number,col:string){
 const h=c.createRadialGradient(x,y,0,x,y,s);h.addColorStop(0,col+'aa');h.addColorStop(1,col+'00')
 oval(c,x,y,s,s,h)
}
// A swept, turning body with tapered cross sections and articulated tail.
export function whale(c:Ctx,p:Palette,u:number,t:number){
 const phase=(u-.5)*2,tilt=phase*1.12,yaw=.28*sin(phase*3+.4)
 const cx=533+phase*322,cy=500+490*phase**2
 function point(x:number,y:number,z:number){
  const tail=clamp((-x-75)/145)
  y+=tail*tail*(66*sin(7*t)-23)
  const a=x*cos(yaw)-z*sin(yaw),b=z*cos(yaw)+x*sin(yaw),s=1000/(1000-b)
  return [cx+s*(a*cos(tilt)-y*sin(tilt)),cy+s*(a*sin(tilt)+y*cos(tilt)),b]
 }
 const faces:{q:number[][],col:string,z:number}[]=[]
 function face(q:number[][],col:string){
  faces.push({q,col,z:q.reduce((v,a)=>v+a[2],0)/q.length})
 }
 const hull=[[-218,0,13],[-168,4,22],[-102,-12,42],[-45,-15,71],[26,-10,96],[97,-4,101],[155,-4,88],[194,-6,70],[213,-6,44],[220,-4,1]]
 const rings=hull.map(([x,y,r])=>Array.from({length:17},(_,i)=>point(x,y-r*cos(i*PI/8),r*sin(i*PI/8))))
 for(let j=1;j<rings.length;j++)for(let i=0;i<16;i++){
  const a=rings[j-1],b=rings[j],k=i<8?i:15-i
  const col=k>=5?mix('#92cfdf','#ffffff',.66-(k-5)*.19):mix(p.inks[1],p.inks[4],(.9-k*.22))
  face([a[i],b[i],a[i+1]],col)
  face([a[i+1],b[i],b[i+1]],mix(col,k>=5?'#ffffff':p.accent,.11))
 }
 for(const d of [-1,1]){
  const tail=point(-194,0,0),mid=point(-249,-6,d*49),tip=point(-294,-24+d*59,d*98)
  face([tail,mid,tip,point(-231,-17+d*34,d*78)],p.inks[3])
  face([tail,point(-246,0,0),mid],p.inks[2])
  const fin=point(23,12,d*74),end=point(-119,98+sin(t*5)*20,d*144)
  face([fin,point(-45,32,d*120),end],p.inks[3])
  face([fin,end,point(9,72,d*111)],p.inks[1])
 }
 face([point(-105,-47,0),point(-110,-103,0),point(-25,-76,0)],p.inks[2])
 for(const {q,col} of faces.sort((a,b)=>a.z-b.z)){
  poly(c,q,col);c.strokeStyle=col;c.lineWidth=1.2;c.stroke()
 }
 const [x,y]=point(121,3,95)
 oval(c,x,y,12,12,'#071434');oval(c,x+3,y-4,4,4,'#fff')
 line(c,[point(144,25,82),point(169,27,61),point(207,19,27)],4,p.base)
 for(let i=0;i<5;i++)oval(c,...(point(65+i*19,-62-(i%2)*9,65).slice(0,2) as [number,number]),4,3,p.inks[5])
}

function label(c:Ctx,s:string,x:number,y:number,size:number,color:string,w=950){
 c.fillStyle=color;c.textBaseline='middle';c.textAlign='center'
 c.font='700 '+size+'px Inter, Arial, "PingFang SC", sans-serif'
 c.fillText(s,x,y,w)
}
export function rider(c:Ctx,p:Palette,x:number,y:number,scale:number,t:number,angle:number){
 const navy='#0a112d',cream='#fffae3'
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);c.lineCap='round';c.lineJoin='round'
 oval(c,0,1,87,11,'#020518ad')
 for(const d of [-1,1]){
  const x=d*55
  oval(c,x,-21,23,23,navy);oval(c,x,-21,15,15,'#6b799a');oval(c,x,-21,10,10,p.base)
  const spin=t*21
  line(c,[[x-9*cos(spin),-21-9*sin(spin)],[x+9*cos(spin),-21+9*sin(spin)]],4,cream)
 }
 c.translate(0,sin(t*19)*1.6)
 line(c,[[-65,-40],[-25,-41],[-13,-27],[30,-27],[46,-61]],17,p.hot)
 line(c,[[55,-24],[41,-75],[26,-76]],7,cream)
 line(c,[[-46,-58],[-9,-58]],12,navy)
 oval(c,-45,-44,35,11,p.hot)
 oval(c,48,-69,10,8,cream);flare(c,59,-70,28,p.hot)
 line(c,[[-22,-64],[9,-58],[1,-34]],15,navy)
 line(c,[[0,-33],[14,-33]],9,cream)
 line(c,[[-23,-76],[-12,-103]],35,p.inks[3])
 line(c,[[-13,-99],[5,-76],[29,-77]],12,p.inks[6])
 oval(c,-39,-88,15,22,navy,.28)
 line(c,[[-46,-87],[-37,-87]],5,p.accent)
 const scarf=Array.from({length:16},(_,i)=>[-17-i*6,-114+sin(t*10-i*.54)*i*.43])
 line(c,scarf,10,'#ff586c')
 oval(c,-8,-138,30,30,p.hot)
 oval(c,1,-137,26,21,navy)
 oval(c,11,-132,17,15,'#fed8b5')
 oval(c,17,-134,3,4,navy)
 line(c,[[-30,-145],[-16,-158],[6,-158],[21,-145]],11,cream)
 oval(c,-10,-136,9,9,p.inks[2]);oval(c,-10,-136,5,5,cream)
 c.restore()
}

type View='open'|'calendar'|'peak'|'summary'|'thumb'
export function journey(c:Ctx,p:Palette,r:Report,t:number,day:number,f:number,mode:View='calendar',locale:Locale='zh'){
 const ride=p.id===3,overview=mode==='open',monthly=mode==='calendar',peak=mode==='peak',thumb=mode==='thumb'
 const L=translator(locale)
 const n=r.counts.length,last=r.weeks.length-1
 const week=(i:number)=>floor((i+r.sunday)/7)
 const row=(i:number)=>(i+r.sunday)%7-3
 const date=(i:number)=>new Date(Date.UTC(r.year,0,i+1)).toISOString().slice(5,10).replace('-','.')
 // The same day index drives the calendar, camera, vehicle and focus rings.
 const mid=last/2,now=clamp(day/n)
 const cursor=monthly?(day+r.sunday-3)/7:week(r.peak)-(peak?5*(1-smooth(f*1.65)):0)
 const q=monthly?smooth(now*6)*smooth((1-now)*6):peak?smooth(f*2):overview?0:thumb?1:1-smooth((f-.36)*1.8)
 const zoom=overview?17.2:17.6+(ride?48:39)*q
 const angle=overview?.21:ride?.24+.14*sin(3*f):.2+.07*cos(t)
 const center=mid+(cursor-mid)*q
 const base=overview?691:monthly?607:641
 const stage=new Stage(c,p,angle,ride?.83:.8,zoom,540,base)
 const project=(w:number,z:number,h=0)=>stage.point(w-center,z,h)
 const loc=(i:number)=>ride?row(i)+(row(i)<0?-1.52:1.52):row(i)
 const region=Math.min(2,floor(now*3))
 const start=floor(n*region/3),end=floor(n*(region+1)/3)
 const high=monthly&&!ride?start+r.counts.slice(start,end).indexOf(Math.max(...r.counts.slice(start,end))):r.peak
 const jump=monthly?.5+(day-high)/95:peak?.08+.84*f:thumb?.5:overview?.52:.26+f*.4
 const ripple=clamp(jump)
 const h=(i:number)=>{
  const v=sqrt(r.counts[i]/r.max)
  const reveal=monthly?smooth((day-i+4)/7):overview?.14+.86*smooth((t-1.82-.02*Math.abs(week(i)-week(r.peak)))/.61):1
  const distance=Math.hypot(week(i)-week(high),row(i)-row(high))
  const crest=ride?0:Math.exp(-((distance-ripple*8)**2)*1.4)*.52*(1-ripple)
  return .1+(ride?3.95:2.1)*v*reveal+crest
 }
 c.save()
 const y0=overview?476:monthly?255:thumb?255:335,y1=overview?865:monthly?841:865
 const focus=project(week(high),loc(high),h(high))
 const margin=ride?80:overview?152:Math.min(285,176+109*q)
 const adjustment=Math.max(0,y0+margin-focus[1])
 if(!monthly)stage.Y+=adjustment
 else if(!ride&&jump>0&&jump<1)stage.Y+=adjustment*smooth(jump*5)*smooth((1-jump)*5)
 c.beginPath();c.rect(0,y0,1080,y1-y0);c.clip()
 // Sky and distant ground are a continuous extension of the graph.
 const to=project(cursor,0)
 flare(c,to[0],base,420,p.inks[2])
 if(ride){
  const road=(lo:number,hi:number,a:number,b:number,col:string)=>poly(c,[project(lo,a),project(hi,a),project(hi,b),project(lo,b)],col)
  road(-1,last+1,-2.01,1.01,p.inks[0])
  road(-1,cursor,-2,1,p.inks[1]+'78')
  for(const z of [-1.98,.94])road(-1,last+1,z,z+.055,p.accent)
  for(let i=0;i<=last;i++)road(i-.33,i+.33,-.56,-.47,i<=cursor?p.hot:'#ffffff89')
 }
 for(let i=0;i<n;i++){
  const x=week(i)-center,y=loc(i),a=stage.point(x,y)
  if(a[0]<-zoom||a[0]>1080+zoom)continue
  const lit=!monthly||i<=day,hot=i===high&&lit,flash=monthly?Math.exp(-(((day-i)/4)**2)):hot?.32+.24*sin(7*t):0
  const value=r.counts[i]/r.max
  const idx=hot?7:lit&&value>0?Math.min(6,1+Math.ceil(5*sqrt(value))):0
  // Lower foreground roofs along the sightline, like a cutaway model.
  const cover=ride&&row(i)>=0?clamp(1-Math.max(0,Math.abs(a[0]-to[0])-94)/85):0
  const height=h(i)*(1-cover*.78)
  stage.add(x,y,height,idx,.895,0,flash)
 }
 stage.paint(ride)
 const roof=(i:number)=>{
  const x=project(week(i),loc(i))[0]
  const cutaway=ride&&row(i)>=0?clamp(1-Math.max(0,Math.abs(x-to[0])-94)/85):0
  return project(week(i),loc(i),h(i)*(1-cutaway*.78))
 }
 const target=roof(high)
 if(overview&&t<2.15){
  c.restore();return target
 }
 if(ride){
  const [x,y]=project(cursor,-.55)
  const s=.49+.42*q
  const i=monthly?Math.min(n-1,Math.max(0,Math.floor(day))):r.peak
  const box=roof(i)
  const a=[x,y-88*s],b=[x,y-150*s]
  line(c,[a,b,box],2,p.hot+'af')
  oval(c,box[0],box[1],6,6,p.hot);flare(c,box[0],box[1],36,p.hot)
  rider(c,p,x,y,s,t,-angle*.57)
  if(monthly){
   const begin=r.m.filter(k=>k<=i).length-1,lo=r.m[Math.min(11,begin)],hi=r.m[Math.min(11,begin)+1]
   const k=lo+r.counts.slice(lo,hi).indexOf(Math.max(...r.counts.slice(lo,hi)))
   if(r.counts[k]){
    c.fillStyle=p.base+'ed';c.fillRect(357,273,366,51)
    label(c,L('月峰值 ','Peak  ')+date(k)+'  ·  '+r.counts[k]+L(' 次',' contrib.'),540,299,26,p.hot,341)
   }
  }
 }else if(jump>0&&jump<1&&r.counts[high]){
  const [x,y]=target
  const scale=.4+.3*q,up=sin(PI*jump),height=(overview?68:94+65*q)*up
  const dx=(jump-.5)*198*scale
  for(let i=0;i<3;i++){
   const rad=(t*1.6+i/3)%1
   c.strokeStyle=p.hot;c.lineWidth=3;c.globalAlpha=1-rad
   c.beginPath();c.ellipse(x,y,zoom*.54+rad*99,zoom*.35+rad*46,-angle,0,PI*2);c.stroke()
  }
  c.globalAlpha=1
  line(c,[[x,y],[x+dx,y-height]],2,p.hot+'cc')
  flare(c,x,y,60,p.hot);oval(c,x,y,7,7,'#fff')
  c.save();c.beginPath();c.rect(0,0,1080,y+8);c.clip()
  c.translate(x+dx,y-height+64*(1-up));c.scale(scale,scale)
  c.translate(-533-(jump-.5)*644,-500-490*((jump-.5)*2)**2)
  whale(c,p,jump,t)
  c.restore()
  for(let i=1;i<=40;i++){
   const a=(jump*2+i*.014)%1
   oval(c,x+sin(i*17)*a*110,y-4*a*(1-a)*(29+sin(i*3)**2*58),2+i%3,3+i%5,i%2?p.accent:'#fff')
  }
  if(monthly&&Math.abs(day-high)<35&&x>124&&x<956){
   const Y=Math.max(302,Math.min(y1-44,y+66))
   c.fillStyle=p.base+'ed';c.fillRect(x-118,Y-24,236,48)
   label(c,date(high)+'  ·  '+r.counts[high]+L(' 次',' contrib.'),x,Y,25,p.hot,218)
  }
 }
 for(const [a,b] of [[y0,y0+53],[y1,y1-56]]){
  const g=c.createLinearGradient(0,a,0,b)
  g.addColorStop(0,p.base);g.addColorStop(1,p.base+'00');c.fillStyle=g;c.fillRect(0,a,1080,b-a)
 }
 c.restore()
 return target
}

// The developer presses Enter. A pulse travels from the terminal to a calendar square.
export function launch(c:Ctx,p:Palette,r:Report,t:number,locale:Locale,end:number[]){
 const u=clamp((t-1.12)/.83),tap=sin(PI*u),v=smooth((t-1.93)/1.2)
 const origin=[647,426]
 c.save()
 c.lineJoin='round';c.lineCap='round'
 // Monitor, desk, terminal and character
 c.fillStyle=p.inks[1];c.fillRect(251,459,574,13)
 c.fillStyle=p.inks[0];c.fillRect(548,393,30,66);c.fillRect(478,444,167,15)
 c.fillStyle=p.inks[2];c.beginPath();c.roundRect(349,166,460,251,25);c.fill()
 c.fillStyle='#071725';c.beginPath();c.roundRect(359,175,440,230,18);c.fill()
 for(let i=0;i<3;i++)oval(c,387+i*21,198,6,6,[p.hot,'#ffeab1',p.accent][i])
 label(c,'$ git commit'.slice(0,Math.min(12,2+floor(t*11)))+(u<.2?'▌':''),593,263,42,p.accent)
 if(u>.2)label(c,'✓  HEAD → main',603,333,30,'#ffffff')
 c.fillStyle=p.inks[4];c.fillRect(434,427,205,22)
 oval(c,332,424,87,87,p.inks[2])
 line(c,[[353,402],[418,446],[477,404+tap*24]],30,p.inks[4])
 oval(c,479,405+tap*24,23,14,'#ffd6a0',.3)
 oval(c,329,304,73,75,'#f7b582');oval(c,336,295,62,56,'#ffdbac')
 oval(c,300,280,75,72,'#20254c');oval(c,340,248,57,30,'#292d59')
 oval(c,381,299,6,8,p.base)
 line(c,[[249,307],[241,253],[267,217],[315,205],[353,221]],13,p.accent)
 oval(c,271,302,33,37,p.inks[2]);oval(c,271,302,20,22,p.accent)
 if(u>0){
  c.globalAlpha=1-smooth((t-2.3)/.8)
  const P=(a:number)=>[origin[0]+(end[0]-origin[0])*a,origin[1]+(end[1]-origin[1])*a-77*sin(PI*a)]
  const path=Array.from({length:28},(_,i)=>P(i*u/27))
  line(c,path,4,p.hot+'99')
  const [x,y]=P(u)
  flare(c,x,y,57,p.hot);oval(c,x,y,10+5*v,10+5*v,p.hot)
 }
 c.restore()
 const L=translator(locale)
 label(c,String(r.year)+'   /   '+(p.id===3?L('提交之城','Commit City'):L('贡献之海','Git Tide')),540,931,66,'#f7faff')
 label(c,L('一格一天 · 高度代表贡献量','One square per day · Height shows contributions'),540,1010,30,p.accent)
}
