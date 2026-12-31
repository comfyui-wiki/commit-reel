import {readEdit,type Edit} from './stage'
import {titles,type Title} from './titles'
export function restore(q:URLSearchParams,available:number[],eligible:Title[]){
 const ratio=q.get('ratio')
 const ink=q.get('ink')||'',mark=q.get('mark')
 const shape:import('./frames').Ratio|undefined=ratio==='story'||ratio==='post'||ratio==='wide'?ratio:undefined
 return {...(shape?{ratio:shape}:{}),...readEdit(q.get('parts'),q.get('style'),available),
  title:eligible.find(t=>String(t.id)===q.get('title'))||eligible[0],
  ink:/^[a-f0-9]{6}$/i.test(ink)?'#'+ink:undefined,
  mark:mark!==null&&/^\d+$/.test(mark)&&titles[Number(mark)]?Number(mark):undefined}
}
export function settings(edit:Edit){
 const q=new URLSearchParams({style:String(edit.theme),parts:edit.parts.map(v=>v.toString(16)).join('')})
 if(edit.ratio&&edit.ratio!=='square')q.set('ratio',edit.ratio)
 if(edit.title)q.set('title',String(edit.title.id))
 if(edit.ink)q.set('ink',edit.ink.slice(1))
 if(edit.mark!==undefined)q.set('mark',String(edit.mark))
 return q.toString()
}
export function shuffled<T>(list:T[]){
 const items=list.slice()
 for(let i=items.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[items[i],items[j]]=[items[j],items[i]]
 }
 return items
}
export function deal(all:Title[],previous:Title[]){
 const fresh=shuffled(all.filter(t=>!previous.includes(t)))
 const batch=[...fresh,...shuffled(previous)].slice(0,4)
 if(!fresh.length&&batch.every((item,i)=>item===previous[i]))batch.push(batch.shift()!)
 return batch
}
export function randomInk(){
 const angle=Math.random()*Math.PI*2
 return '#'+[0,2,4].map(i=>Math.round(148+103*Math.cos(angle+i*Math.PI/3)).toString(16).padStart(2,'0')).join('')
}
export const symbols=[
 ['书本','Book'],['幼苗','Sprout'],['跑者','Runner'],['日出','Sunrise'],['闪电','Bolt'],['星球','Planet'],['分支','Branch'],
 ['嫩芽','Seedling'],['松树','Pine'],['旗帜','Flag'],['火箭','Rocket'],['电池','Battery'],['咖啡','Coffee'],['插头','Plug'],
 ['月历','Calendar'],['章鱼','Octopus'],['皇冠','Crown'],['彩蛋','Egg'],['飞鸟','Bird'],['奖杯','Trophy'],['沙漏','Hourglass'],
 ['朝阳','Dawn'],['工厂','Factory'],['骰子','Dice'],['时钟','Clock'],['打印机','Printer'],['全勤','Checkmark'],['扭蛋','Capsule'],['星星','Star'],['文件夹','Folder'],['分叉','Fork']
]
