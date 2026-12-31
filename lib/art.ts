export type Ctx=CanvasRenderingContext2D
export const clamp=(x:number)=>Math.min(1,Math.max(0,x))
export const smooth=(v:number)=>clamp(v)**2*(3-2*clamp(v))
export const ease=(v:number)=>1-(1-clamp(v))**3
const noise=(x:number)=>{const n=Math.sin(x*838.121+37)*42361;return n-Math.floor(n)}
export function sky(c:Ctx,w:number,h:number,film=false){
 const b=c.createLinearGradient(0,0,0,h)
 for(const [s,col] of [[0,'#06091b'],[.41,'#101433'],[.67,'#2e265e'],[.82,'#7351a3'],[1,'#161332']] as const)b.addColorStop(s,col)
 c.fillStyle=b;c.fillRect(0,0,w,h)
 const halo=c.createRadialGradient(w*.73,h*.71,0,w*.73,h*.71,w*.56)
 halo.addColorStop(0,'#9269eb6b');halo.addColorStop(.48,'#6547c344');halo.addColorStop(1,'#443eaa00')
 c.fillStyle=halo;c.fillRect(0,0,w,h)
 const s=Math.max(1,Math.round(w/600))
 for(let i=0;i<Math.min(680,w*h/900);i++){
  const x=Math.round(noise(5*i)*w),y=Math.round(noise(5*i+1)*h*.86),n=noise(i*5+2),a=n>.964?1:.24+n*.53
  c.globalAlpha=a;c.fillStyle=['#b1a2ff','#eeeaff','#9dceff','#65ffc4'][i%4]
  c.fillRect(x,y,s,s)
  if(n>.964){c.fillRect(x-2*s,y,s*5,s);c.fillRect(x,y-2*s,s,s*5);c.globalAlpha=.18;c.fillRect(x-s,y-s,3*s,3*s)}
 }
 c.globalAlpha=1
 for(const [u,v,k] of [[.53,.2,.05],[.92,.29,.072],[.39,.7,.029],[.19,.14,.034]]){
  for(let i=0;i<26;i++){c.globalAlpha=(1-i/26)**2*.68;c.fillStyle='#acb6ff';c.fillRect(u*w+i*k*w/26,v*h-Math.round(i*k*w/26*.53/s)*s,k*w/26+1,s)}
 }c.globalAlpha=1
 if(film)return
 const p=Math.max(2,Math.round(w/470))
 for(let j=0;j<5;j++){
  const base=[.75,.79,.835,.893,.965][j]
  const col=['#534389','#39306e','#231e51','#141536','#090d23'][j]
  for(let x=0;x<w+p;x+=p){
   const u=x/w,t=u*12+j*2.77,edge=Math.abs(u-.5)*2
   const elev=(Math.sin(t*1.55)+.6*Math.cos(t*3.4)+.32*Math.sin(t*7.3)+.1*Math.sin(t*19.3))*.026
   const y=Math.round((base+elev-.135*edge**3+noise(x*.21+j)*.012)*h/p)*p
   c.fillStyle=col;c.fillRect(x,y,p,h-y)
   if(j<3&&noise(x+j)>.55){c.fillStyle='#dad6ff16';c.fillRect(x,y,p,p*2)}
   if(j>1&&noise(x+j*10)>.52){
    const size=Math.floor((3+noise(x+j*31)**2*(j*3+edge**3*14))*Math.min(1,h/720))
    c.fillStyle=col
    for(let b=0;b<size;b++){
     const r=Math.floor((b+1)*(.13+(b%4)*.038))
     c.fillRect(x-r*p,y-(size-b)*p,p*(r*2+1),p)
    }
   }
  }
 }
}
export function poly(c:Ctx,points:number[][],color:string|CanvasGradient){
 c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
}
const colors=[
 ['#263358','#1d254b','#121b37'],['#096c61','#0c554e','#073038'],['#0eaa74','#087758','#044748'],['#25da85','#0aa86f','#056252'],['#46f899','#15cb7a','#068663'],['#7dffab','#22e785','#06a877'],['#bbff8a','#60ee7a','#19ad68'],['#f2ffa1','#c6f979','#5ac875'],['#ffe497','#ffa844','#e06c47'],['#b9acff','#8873eb','#5741b3']]
export function block(c:Ctx,x:number,y:number,w:number,h:number,index:number,tilt=.5){
 const a=colors[index],k=w*tilt,Y=y-h
 poly(c,[[x-w,Y],[x,Y+k],[x,y+k],[x-w,y]],a[1])
 poly(c,[[x,Y+k],[x+w,Y],[x+w,y],[x,y+k]],a[2])
 if(h>5&&index!==0){
  const g=c.createLinearGradient(x,Y,x,y+k);g.addColorStop(0,'#082e3e00');g.addColorStop(1,'#040b27a6')
  poly(c,[[x-w,Y],[x,Y+k],[x+w,Y],[x+w,y],[x,y+k],[x-w,y]],g)
  c.fillStyle='#afffe43d';c.fillRect(x-.5,Y+k,1,h*.67)
 }
 poly(c,[[x-w,Y],[x,Y-k],[x+w,Y],[x,Y+k]],a[0])
 if(w>4){c.strokeStyle='#dcffff44';c.lineWidth=.75;c.beginPath();c.moveTo(x-w,Y);c.lineTo(x,Y+k);c.lineTo(x+w,Y);c.stroke()}
}
export function island(c:Ctx,t:number,data?:number[],progress=1,peak=-1,tilt=.46){
 const m=data?Math.ceil(Math.sqrt(data.length)):17, size=456/m
 const max=data?Math.max(...data):1
 const shift=Math.sin(t*.8)*7
 c.save();c.translate(500,585+shift)
 const glow=c.createRadialGradient(0,-60,0,0,-60,490)
 glow.addColorStop(0,'#34ffa756');glow.addColorStop(1,'#32ffd500')
 c.fillStyle=glow;c.fillRect(-500,-580,1000,1000)
 for(let d=0;d<m*2-1;d++){
  for(let i=Math.max(0,d-m+1);i<=Math.min(d,m-1);i++){
   const j=d-i,idx=i*m+j,x=(i-j)*size,y=(d-m+1)*size*tilt
   const q=noise(idx+42),b=noise(14+idx*1.53)
   if(i===m-1||j===m-1){
    const depth=44+b*45+17*q
    block(c,x,y+depth,size*1.005,depth,0,tilt)
    if(b>.52){c.fillStyle=q>.28?'#4adea1':'#9086ff';c.fillRect(x+(i===m-1?.3:-.5)*size,y+depth*.69,4+b*4,5)}
   }
   const hill=Math.exp(-((i-6)**2+(j-7)**2)/40)
   const v=data?((data[idx]||0)/max)**.61:(q<.115?0:(.09+.91*q**2.65)*(.24+.8*hill))
   const a=ease((progress*(m*m+30)-idx)/30)
   const pulse=(.5+.5*Math.cos(t*1.9-.63*d))*.1
   const h=6+(data?180:279)*v*a*(.935+pulse)
   const col=idx===peak?8:v*a<=0?0:Math.min(7,1+Math.floor((v*a)**.61*6.2+pulse*2))
   block(c,x,y,size*.935,h,col,tilt)
   if(v>.42&&noise(idx*9)>.43){
    c.fillStyle='#9bffcd';c.globalAlpha=.35+Math.abs(Math.sin(t*1.3+idx))*.6
    c.fillRect(x-2,y-h-25-(t*18+idx*81)%64,5,5);c.globalAlpha=1
   }
  }
 }
 if(!data){
  for(const [x,y,w,k] of [[-370,-220,16,4],[-266,-329,9,6],[309,-280,16,3],[411,-158,10,5],[340,160,9,5],[-375,141,12,3]]){
   block(c,x,y+Math.sin(t*1.34+x)*13,w,w*1.17,k)
  }
 }
 c.restore()
}
