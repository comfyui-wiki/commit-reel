type Cell={x:number,y:number,distance:number,order:number}
const cache=new Map<string,Cell[]>()
const tau=Math.PI*2
// Rank lattice points by distance to each silhouette. Retain exactly one cell per date.
export function shape(id:number,days:number){
 const key=id+'/'+days
 const cached=cache.get(key)
 if(cached)return cached
 const cells:Cell[]=[]
 const curve=Array.from({length:360},(_,i)=>{
  const a=tau*i/360
  return [17*Math.cos(a),8*Math.sin(2*a)]
 })
 for(let y=-21;y<=21;y++)for(let x=-21;x<=21;x++){
  const r=Math.hypot(x,y),theta=(Math.atan2(y,x)+tau+Math.PI/2)%tau
  let distance=r,order=theta
  if(id===5){
   const a=x/11,b=-y/10
   distance=a*a+(b-.84*Math.sqrt(Math.abs(a)))**2
   order=y+.025*x
  }else if(id===6){
   const angle=Math.abs((theta+tau/10)%(tau/5)-tau/10)
   const edge=.46*Math.sin(tau/10)/(.46*Math.sin(tau/10-angle)+Math.sin(angle))
   distance=r/edge
   order=r
  }else if(id===7){
   distance=Infinity
   for(let i=0;i<curve.length;i++){
    const d=(x-curve[i][0])**2+(y-curve[i][1])**2
    if(d<distance){distance=d;order=i+.0001*r}
   }
  }else{
   const turn=tau/3,a=theta+r*.235
   distance=Math.min(r*.48,Math.abs(Math.sin(1.5*a))*r*.58+Math.max(0,r-15)**2)
   order=((Math.floor((a+turn/2)/turn)%3)*20+r)
  }
  cells.push({x,y,distance,order})
 }
 const chosen=cells.sort((a,b)=>a.distance-b.distance||a.order-b.order).slice(0,days).sort((a,b)=>a.order-b.order)
 const X=chosen.map(v=>v.x),Y=chosen.map(v=>v.y)
 const dx=(Math.min(...X)+Math.max(...X))/2,dy=(Math.min(...Y)+Math.max(...Y))/2
 for(const cell of chosen){cell.x-=dx;cell.y-=dy}
 cache.set(key,chosen)
 return chosen
}
