import {spotlight} from './spotlight'
import {translator,type Locale} from './i18n'
import {dimensions,framing,heatmap} from './frames'
import {journey,launch} from './journeys'
import type {Report} from './recap'
import {badges,matches} from './titles'
import {isJourney,cuts,palette,atmosphere,Stage,glow,yearScene,peakScene,figure,recapScene,calendarScene,type Edit} from './stage'
import {type Ctx,ease,clamp,smooth} from './art'
const monthCache=new Map<Locale,string[]>()
function monthNames(locale:Locale){
 if(!monthCache.has(locale)){
  const fmt=new Intl.DateTimeFormat(locale,{month:'short',timeZone:'UTC'})
  monthCache.set(locale,Array.from({length:12},(_,i)=>fmt.format(new Date(Date.UTC(2020,i,1))).toLocaleUpperCase(locale)))
 }
 return monthCache.get(locale)!
}
const white='#f6f8ff',gray='#b6bad5',purple='#bfb1ff'
export const format=(n:number)=>n.toLocaleString('en-US')
export function date(y:number,i:number){return new Date(Date.UTC(y,0,i+1)).toISOString().slice(5,10).replace('-','.')}

export function movie(c:Ctx,r:Report,img:HTMLImageElement|null,clock:number,locale:Locale,edit:Edit,poster=false){
 const {width,height}=dimensions(edit)
 c.save()
 if(width!==1080||height!==1080){
  const offset=framing(c,r,clock,locale,edit,poster)
  c.translate(0,offset)
  c.beginPath();c.rect(0,0,1080,1080);c.clip()
 }
 const theme=palette(edit.theme,edit.ink),{accent:mint,hot:gold}=theme,trip=isJourney(theme.id)
 const cut=cuts(edit).find(k=>clock<k.to)||cuts(edit).at(-1)!
 const f=clamp((clock-cut.from)/(cut.to-cut.from))
 const t=[4,10,14,16.5,19.5,26,29,32,22.5][cut.id]??0
 const at=t+f*([6,4,2.5,3,3,3,3,3,3.5][cut.id]??4)

 const L=translator(locale),month=(i:number)=>monthNames(locale)[i]
 const text=(v:string,x:number,y:number,size:number,color=white,align:CanvasTextAlign='center',w=950,weight=700)=>{
  c.fillStyle=color;c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+size+'px Inter, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif'
  c.fillText(v,x,y,w)
 }
 atmosphere(c,theme,clock)
 function avatar(x:number,y:number,s:number){
  c.save();c.translate(x,y);c.lineWidth=4;c.strokeStyle=mint
  c.beginPath();c.arc(0,0,s+7,clock*.55,clock*.55+4.28);c.stroke();c.strokeStyle=gold
  c.beginPath();c.arc(0,0,s+7,clock*.55+4.45,clock*.55+6.12);c.stroke()
  c.beginPath();c.arc(0,0,s,0,Math.PI*2);c.clip()
  if(img)c.drawImage(img,-s,-s,s*2,s*2)
  else{c.fillStyle='#352f69';c.fillRect(-s,-s,s*2,s*2);text(r.user.charAt(0).toUpperCase(),0,3,s*1.15,mint)}
  c.restore()
 }
 const handle='@'+r.user,role=edit.title??matches(r)[0]
 const stat=(num:number)=>format(Math.round(num))
 const label=L('次贡献','contributions')
 if(cut.id===-1){
  const t=at
  if(trip){
   avatar(100,76,30);text(handle,155,78,32,white,'left',540)
   text(r.year+'   /   COMMIT REEL',1010,78,26,gray,'right')
   const target=journey(c,theme,r,t,r.peak,.5,'open',locale)
   launch(c,theme,r,t,locale,target)
  }else{
  avatar(540,172,95+8*ease(t));text(handle,540,337,48,white,'center',870)
  const glyph=[
   ['01110','11011','11011','11011','11011','11011','01110'],
   ['00100','01100','10100','00100','00100','00100','11111'],
   ['01110','11011','00011','00110','01100','11000','11111'],
   ['11110','00011','00011','01110','00011','00011','11110'],
   ['10010','10010','10010','11111','00010','00010','00010'],
   ['11111','11000','11000','11110','00011','00011','11110'],
   ['01111','11000','11000','11110','11011','11011','01110'],
   ['11111','00011','00011','00110','00110','01100','01100'],
   ['01110','11011','11011','01110','11011','11011','01110'],
   ['01110','11011','11011','01111','00011','00011','11110']
  ]
  yearScene(c,theme,t,glyph,r.year)
  text(L('我的 GitHub 年度回顾','My year on GitHub'),540,850,54)
  text('C O M M I T   R E E L',540,949,25,mint)
  }
 }else{
  if(cut.id===0){
   const t=at
   const u=(t-4)*2,k=Math.min(11,Math.floor(u)),p=clamp((u-k)*(k===11?1.35:1)),i=r.m[k]+p*(r.m[k+1]-r.m[k])
   const m=String(k+1).padStart(2,'0')
   if(trip)journey(c,theme,r,u*.5,i,f,'calendar',locale)
   else calendarScene(c,theme,u*.5,i,r)
   text(m+'   '+month(k),66,208,67,white,'left',340)
   text(format(r.monthly[k])+' '+label,1010,209,45,mint,'right',575)

   text(L('累计贡献','Contributions so far'),69,901,34,gray,'left',535)
   text(format(r.counts.slice(0,Math.round(i)).reduce((a,b)=>a+b,0)),1011,901,64,white,'right')
   for(let j=0;j<12;j++){c.fillStyle=j<=k?mint:'#363956';c.fillRect(70+j*79,976,67,6)}
  }else if(cut.id===1){
   const t=at
   const u=t-10,a=ease(u/.9)
   if(theme.id>=3){
    const {zoom,bright}=spotlight(c,theme,r,f)
    text(L('贡献最多的一天','Your busiest day'),65,187,50,white,'left',730)
    text(date(r.year,r.peak),65,266+103*zoom,54+29*zoom,bright,'left',290)
    if(zoom>.48){
     c.save();c.globalAlpha=smooth((zoom-.48)/.41)
     text(stat(r.max*a),57,524,152,white,'left',437)
     text(label,69,640,43,mint,'left',423)
     const weekday=new Intl.DateTimeFormat(locale,{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(r.year,0,1+r.peak)))
     text(weekday,69,728,34,gray,'left',415)
     c.restore()
    }
   }else{
   const [x,y]=peakScene(c,theme,u,r)
   if(u>.52)text(date(r.year,r.peak),x,Math.max(146,y),30,gold,'left')
   text(L('贡献最多的一天','Your busiest day'),65,199,55,white,'left',465)
   text(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((name,i)=>L(['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][i],name))[(r.peak+r.sunday)%7],65,294,42,gold,'left')
   text(stat(r.max*a),60,464,141,white,'left',400)
   text(label,68,576,37,gray,'left',415)
   }
   text(L('最活跃月份','Top month')+'    '+(r.monthly.indexOf(Math.max(...r.monthly))+1)+L(' 月',' / 12')+'    ·    '+format(Math.max(...r.monthly))+' '+label,540,969,35,mint)
  }else if(cut.id===2){
   const t=at
   const u=(t-14)/2.5,n=Math.min(54,r.streak),prog=ease(u*1.75)
   text(L('最长连续贡献纪录','Longest streak'),540,201,52)
   const stage=new Stage(c,theme,.22+u*.97,.85+.07*Math.cos(u*5),40,540,574)
   for(let j=0;j<n;j++){
    const v=j/n*Math.PI*2-Math.PI/2
    const size=Math.min(1.55,40/n)
    const val=r.counts[r.start+Math.floor(r.streak*j/n)]
    stage.add(9*Math.cos(v),9*Math.sin(v),.1+ease(prog*n-j)*(.74+Math.sqrt(val/r.max)*1.6),j<n*prog?j>n*.73?7:5:0,size)
   }
   stage.paint();glow(c)
   text(stat(prog*r.streak),540,509,145);text(L('天','days'),540,619,41,mint)
   text(date(r.year,r.start)+' — '+date(r.year,r.start+r.streak-1)+'    ·    '+format(r.run)+' '+label,540,931,40,gold)
  }else if(cut.id===3){
   const t=at
   const u=t-16.5,top=r.monthly.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v).slice(0,3)
   text(L('最活跃的月份','Most active months'),69,195,54,white,'left')
   top.forEach(({i,v},j)=>{
    const a=ease((u-.18*j)/.95)
    text(month(i),68,322+j*166,39,white,'left')
    text(stat(v*a),1010,322+j*166,52,[mint,gold,purple][j],'right')
    const bar=new Stage(c,theme,.085*Math.sin(u*1.25),.78,26,540,416+j*166)
    for(let x=0;x<36;x++){const h=clamp(36*a*v/top[0].v-x);bar.add(x-17.5,0,.11+1.45*h,h?[5,7,3][j]:0,.947)}
    bar.paint()
   })
   text(r.repos.length?L('参与的公开仓库','Featured public repositories'):L('活跃天数','Active days'),540,864,31,gray)
   text(r.repos.length?r.repos.join('    ·    '):String(r.active),540,937,33,mint)
  }else if(cut.id===4){
   const t=at
   const u=t-19.5
   text(L('年度开发者人格','Developer persona'),540,186,39,mint)
   text(L.pair(role.name),540,286,78,white,'center',905)
   const icons=[['0000000000000','1111110111111','1000011100001','1011011101101','1000011100001','1011011101101','1000011100001','1111111111111','0000011100000'],['01100000110','11110001111','01100000110','00111111100','00000100000','00000100000','00001110000','00011111000','00001110000'],['00000011000','00000011000','00111100000','01001111000','00011000100','00111100000','01000110000','10000010000','00000100000'],['00000100000','01000100010','00100000100','00001110000','00011111000','11111111111','00011111000','00001110000','11111111111'],['00000111000','00001110000','00011100000','00111111100','00001111000','00001110000','00011100000','00111000000','00110000000'],['00001110000','00110001100','01000000100','10000111001','10001110001','10011100001','01000000010','00110001100','00001110000'],['01110001110','01010001010','01110001110','00100000100','00100001000','00111110000','00100000000','01110000000','00100000000']]
   const mark=edit.mark??role.id
   figure(c,theme,u,icons[mark]||badges[mark-7],mark)
   text(L.pair(role.why),540,880,33,gold)
   text(L.pair(role.joke),540,950,36)
  }else if(cut.id<8){
   const id=cut.id
   const names=id===5?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((v,i)=>L(['周日','周一','周二','周三','周四','周五','周六'][i],v)):id===6?['Q1','Q2','Q3','Q4']:[L('提交','Commits'),L('合并请求','Pull requests'),L('评审','Reviews'),L('议题','Issues')]
   const values=id===7?['Commits','Pull requests','Code review','Issues'].map(k=>r.mix[k]||0):names.map((_,i)=>id===5?r.counts.reduce((a,n,j)=>a+((j+r.sunday)%7===i?n:0),0):r.monthly.slice(i*3,i*3+3).reduce((a,n)=>a+n,0))
   const best=Math.max(...values),top=values.indexOf(best)
   text([L('一周的贡献节奏','Weekly rhythm'),L('季度贡献','Quarter by quarter'),L('贡献类型','Activity mix')][id-5],540,202,54)
   const width=878/names.length
   values.forEach((v,j)=>{
    const x=101+width*(j+.5),h=ease((f-j*.031)*2.4)*v/best
    const s=new Stage(c,theme,.45+f*.69,.46,Math.min(101,width*.61),x,738)
    s.add(0,0,.18+362*h/s.unit,j===top?7:4,1)
    s.paint()
    text(format(v)+(id===7?'%':''),x,655-h*320,38,j===top?gold:white,'center',width-10)
    text(names[j],x,839,id===7?30:34,j===top?gold:gray,'center',width-5)
   })
   glow(c)
   text(names[top]+'   ·   '+format(best)+(id===7?'%':' '+label),540,963,42,mint)
  }else if(cut.id===13){
   const active=r.weeks.filter(Boolean).length,best=Math.max(...r.weeks),j=r.weeks.indexOf(best)
   const start=Math.max(0,j*7-r.sunday),end=Math.min(r.counts.length-1,j*7-r.sunday+6)
   text(L('有贡献的周数','Weeks with contributions'),540,187,48)
   text(stat(active*ease(f*2.5))+' / '+r.weeks.length,540,311,104,mint)
   heatmap(c,r,edit,73,428,934,ease(f*2))
   r.weeks.forEach((n,i)=>{
    const h=163*ease(f*2.4-i*.016)*n/best
    c.fillStyle=i===j?gold:theme.inks[3]
    c.fillRect(73+i*934/r.weeks.length,765-h,13,h+3)
   })
   text(L('最高贡献周','Peak week')+'   '+date(r.year,start)+' — '+date(r.year,end),540,864,36,gold)
   text(format(best)+' '+label,540,950,48)
  }else if((cut.id===12||cut.id===14)&&r.projects){
   const langs=cut.id===12
   const items=langs?r.projects.langRank.slice(0,3).map(k=>({name:k.name,v:k.count})):r.projects.ranking.map(k=>({name:k.name,v:k.stars}))
   text(langs?L('项目主要语言','Primary languages'):L('当前人气项目榜','Most starred today'),540,208,55)
   items.forEach(({name,v},i)=>{
    const y=349+i*175,col=[mint,gold,purple][i],prog=ease(f*2.6-i*.23)
    text('0'+(i+1),69,y,32,col,'left')
    text(name,152,y,43,white,'left',565)
    text(stat(v*prog)+(langs?L(' 个仓库',v===1?' repo':' repos'):' ★'),1004,y,42,col,'right',253)
    const bar=new Stage(c,theme,.06,.83,24,540,y+83)
    for(let j=0;j<38;j++)bar.add(j-18.5,0,.27+.68*prog,j<38*prog*v/Math.max(1,items[0].v)?[4,7,3][i]:0,.9)
    bar.paint()
   })
   text(langs?L('仅统计最近一次推送在所选年份的公开非 Fork 仓库','Non-fork public repos last pushed in '+r.year):L('按公开非 Fork 项目的累计星标排名','Ranked by lifetime stars · Public non-forks'),540,963,29,gray)
  }else if(cut.id>8&&r.projects){
   const p=r.projects,top=p.top,debut=p.debut,progress=ease(f*2.7)
   if(cut.id===9){
    text(r.year+L(' 年新建公开项目',' · New public repos'),540,194,52)
    text(stat(p.created*progress),540,338,138,mint)
    const scale=Math.max(...p.monthly,1)
    p.monthly.forEach((n,i)=>{
     const x=100+i*80,v=ease((f-i*.015)*2.45)
     const stage=new Stage(c,theme,.41+f*.48,.39,49,x,674)
     stage.add(0,0,.16+n/scale*v*3.3,n===scale?7:n?4:0,1)
     stage.paint()
     if(n)text(stat(n*v),x,604-164*n/scale*v,30,n===scale?gold:white,'center',70)
     text(String(i+1).padStart(2,'0'),x,749,25,gray)
    })
    glow(c)
    if(debut){
     text(L('新项目中当前获星最多','Most starred new repo today'),540,835,33,gray)
     text(debut.name+'   ·   ★ '+format(debut.stars),540,921,48,gold,'center',930)
    }else text(L('这一年没有新建的公开非 Fork 仓库','No new public non-fork repositories this year'),540,917,34,gray)
   }else if(cut.id===10&&top){
    text(L('当前获星最多的公开项目','Most starred public repo today'),540,184,42,mint)
    text(top.name,540,292,69,white,'center',940)
    const art=new Stage(c,theme,f*2.2-.5,.61+.12*Math.sin(6*f),36,540,664)
    for(let i=0;i<16;i++){
     const a=i*2*Math.PI/16
     art.add(5.3*Math.sin(a),5.3*Math.cos(a),.3+progress*(1.1+.72*Math.cos(4*a-f*9)),i%4===0?7:4,.89)
    }
    art.paint()
    c.save();c.translate(540,531);c.rotate(.12*Math.sin(f*9))
    c.scale((.85+.15*Math.cos(9*f))*progress,progress)
    const shine=c.createLinearGradient(0,-142,0,138)
    shine.addColorStop(0,'#fffde4');shine.addColorStop(.57,gold);shine.addColorStop(1,'#ff865a')
    c.beginPath()
    for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?72:151;c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}
    c.closePath();c.fillStyle=shine;c.shadowColor=gold;c.shadowBlur=35;c.fill();c.restore()
    glow(c)
    text(stat(top.stars*progress)+' Stars',540,855,77,gold)
    text([top.language,format(top.forks)+' Forks',L('全部公开非 Fork 仓库','All public non-forks')].filter(Boolean).join('  ·  '),540,957,30,gray)
   }else{
    const tiers=p.milestones.slice(-3).reverse()
    text(L('公开项目 · 当前星标成就','Public repos · Stars today'),540,189,49)
    text('★ '+stat(p.stars*progress),540,342,109,gold)
    text(format(p.total)+L(' 个项目',' repos')+'   ·   '+format(p.forks)+' Forks',540,456,38,gray)
    tiers.forEach(({level,count},j)=>{
     const y=575+j*143,a=ease((f-.10*j)*2.8)
     text(format(level)+'+ Stars',79,y,41,[gold,mint,purple][j],'left')
     text(format(count)+L(' 个项目',' repos'),1001,y,39,white,'right')
     const st=new Stage(c,theme,.05,.9,24,540,y+69)
     for(let i=0;i<38;i++)st.add(i-18.5,0,.22+.33*a,i<38*a*count/tiers.at(-1)!.count?[7,5,3][j]:0,.89)
     st.paint()
    })
    text(L('按当前累计星数统计 · 不含 Fork 仓库','Lifetime stars today · Forked repos excluded'),540,989,27,gray)
   }
  }else{
   const t=at
   const u=t-22.5,a=poster?1:ease(u/1.3)
   text(stat(r.total*a),65,207,105,white,'left',395);text(label,70,306,37,mint,'left',425)
   if(edit.parts.includes(4)){
    text(L('开发者人格','Developer persona'),1012,180,28,gray,'right')
    text(L.pair(role.name),1012,251,49,gold,'right',490)
   }else text(String(r.year),1010,219,69,gold,'right')
   if(trip)journey(c,theme,r,poster?1.6:u,r.peak,poster?1:f,'summary',locale)
   else recapScene(c,theme,u,r,poster)
   const pairs=[[r.active,L('活跃天数','Active days')],[r.streak,L('最长连续天数','Longest streak')],[r.max,L('单日最高贡献','Peak day')]] as const
   pairs.forEach(([value,k],j)=>{text(stat(value*a),210+j*330,909,65,j===1?gold:white);text(k,210+j*330,972,29,gray,'center',294)})
  }
  avatar(100,76,30);text(handle,155,78,32,white,'left',540)
  text(r.year+'   /   COMMIT REEL',1010,78,26,gray,'right')
 }
 if(r.demo){c.fillStyle=theme.base;c.fillRect(435,4,210,37);text(L('模拟数据','DEMO'),540,23,23,gold)}
 c.restore()
 if(!poster&&clock>25.55){c.fillStyle='rgba(5,7,21,'+smooth((clock-25.55)/.45)+')';c.fillRect(0,0,width,height)}
}
