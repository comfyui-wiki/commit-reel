import type {Report} from './recap'
export const titles=[
 ['README 成精了','Living README','别人还在问怎么用，你已经写到常见问题了。','You answered the question before anyone asked.'],
 ['赛博质检员','Bug Inspector','你点开了评论区，代码开始紧张。','The code gets nervous when you open a review.'],
 ['绿格子钉子户','Streak Squatter','日历想放一天假，你没批。','Your calendar requested a day off. Denied.'],
 ['周末限定款','Weekend Special','别人解锁周末，你解锁隐藏关卡。','You unlocked the weekend bonus level.'],
 ['人形连点器','Human Autoclicker','这一天，键盘申请了工伤。','Your keyboard filed for overtime.'],
 ['像素收藏家','Pixel Collector','又捡到一颗绿格子，先放进口袋。','One more green square for the collection.'],
 ['PR 快递员','PR Courier','叮咚，你的改动已送达，请查收。','Special delivery! Your changes have arrived.'],
 ['GitHub 绿化队长','Chief Greenkeeper','给你一块空地，还我一片草原。','You turned a blank grid into a meadow.'],
 ['四季常青码农','All-Season Coder','春种秋收，冬天也没闲着。','Your commits are in season all year.'],
 ['年末冲分王','Final Boss','年终总结快来了，进度条突然有了求生欲。','That progress bar saw December coming.'],
 ['开局就放大招','Speedrunner','别人还在看教程，你已经打完第一关。','You cleared level one during the tutorial.'],
 ['周末省电模式','Weekend Offline','人已离线，键盘也要双休。','Even your keyboard gets weekends off.'],
 ['周五不收手','Friday Finisher','周五的最后一个改动，到底是第几个？','Just one last change. Again.'],
 ['周一自带电','Monday Power Bank','周一刚到，你已经充到百分之百。','Monday called. You were already at 100%.'],
 ['月月有戏','Calendar Completionist','十二个月的签到奖励，全领了。','All twelve monthly rewards claimed.'],
 ['千手键盘侠','Keyboard Octopus','这双手，建议单独发一份年终奖。','Those hands deserve their own bonus.'],
 ['全年无休体验官','Calendar Royalty','日历全亮了，下一关是好好休息。','Every square lit up. Next quest is a nap.'],
 ['节日彩蛋猎人','Holiday Egg Hunter','跨年烟花还没散，日历里已经有了第一颗星。','The year started with a green square.'],
 ['下半场选手','Second-Half Hero','中场休息之后，你偷偷换了个发动机。','What did you put in that halftime snack?'],
 ['单季 MVP','Season MVP','这一季，主角的戏份有点多。','You stole the show this season.'],
 ['月底极限操作','Deadline Acrobat','日历越薄，手速越快。','Fewer days left, faster fingers.'],
 ['月初抢跑王','Early Bird','新月份刚开门，你就坐在第一排。','First in line every month.'],
 ['Commit 流水线','Commit Factory','有节奏地敲，有节奏地交。','Your contribution graph has a production line.'],
 ['本命星期','Lucky Weekday','日历翻了又翻，还是这一天最对味。','Same weekday, same magic.'],
 ['人形定时任务','Cron in Sneakers','说吧，谁把你写进了 crontab？','Who put you in the crontab?'],
 ['绿格复印机','Copy Paste Pro','昨天的格子，今天再来一份。','I’ll have what I had yesterday.'],
 ['日历批发商','Day Dealer','这一年按天卖，你直接包圆了。','You bought every day in bulk.'],
 ['代码扭蛋机','Code Capsule','打开这一年，掉出一颗代码彩蛋。','A little surprise fell out of your calendar.'],
 ['星星收割机','Star Harvester','说好写代码，怎么顺便开了个天文台？','You shipped a repo and got an observatory.'],
 ['开坑专业户','Repo Rabbit','键盘上是不是有个新建仓库快捷键？','Is there a New Repo key on your keyboard?'],
 ['一键分身大师','Fork Wizard','你写了一份，大家端走了好多份。','You made one. Everyone took a copy.']
] as const
// Each rule has an explicit public-calendar signal. IDs remain stable for shared links.
export function matches(r:Report){
 const out:{id:number;name:string[];why:string[];joke:string[]}[]=[]
 const n=(v:number)=>v.toLocaleString('en-US'),pct=(v:number)=>Math.round(100*v/r.total)+'%'
 const add=(id:number,zh:string,en:string,ok=true,custom?:string[])=>{
  if(!ok)return
  const [cn,us,a,b]=titles[id]
  out.push({id,name:custom||[cn,us],why:[zh,en],joke:[a,b]})
 }
 const {active,mix,streak,total,max,counts,monthly}=r
 const days=Array(7).fill(0) as number[],qs=[0,0,0,0]
 let late=0,early=0
 monthly.forEach((v,i)=>qs[Math.floor(i/3)]+=v)
 counts.forEach((v,i)=>{
  days[(i+r.sunday)%7]+=v
  const d=new Date(Date.UTC(r.year,0,1+i)).getUTCDate()
  if(d>=26)late+=v
  if(d<=5)early+=v
 })
 const best=days.indexOf(Math.max(...days)),week=['日','一','二','三','四','五','六'][best],eng=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][best]
 const q=qs.indexOf(Math.max(...qs)),reviews=(mix['Code review']||0)+(mix.Issues||0)
 const doc=r.repos.filter(name=>/(^|[-_/\.])(docs?|wiki|templates?|tutorials?|books?|guides?|examples?)([-_\.]|$)/i.test(name.split('/')[1]||''))
 add(0,'参与了 '+doc.map(x=>x.split('/')[1].slice(0,22)).slice(0,2).join(' 和 '),'Featured · '+doc.slice(0,2).map(x=>x.split('/')[1].slice(0,22)).join(' & '),doc.length>0)
 const p=r.projects
 if(p?.top){
  const v=p.top
  add(28,v.name+' 现在有 '+n(v.stars)+' 颗星',v.name+' · '+n(v.stars)+' stars today',v.stars>=100)
  add(29,'当年新建 '+p.created+' 个公开非 Fork 仓库',p.created+' new public non-fork repos',p.created>=5)
  add(30,'公开项目当前共有 '+n(p.forks)+' 次 Fork',n(p.forks)+' forks across public projects today',p.forks>=10)
 }
 const steady=active===counts.length&&max*active===total
 add(24,'每天恰好 '+n(max)+' 次贡献','Exactly '+n(max)+' contributions every day',steady)
 add(25,'连续 '+active+' 天，贡献数完全一样','Same count for '+active+' days straight',steady)
 add(26,'全年 '+active+' 天都有贡献',active+' active days',active===counts.length)
 add(16,'全年 '+active+' 天都有贡献',active+' active days',active===counts.length)
 add(1,'评审和 Issue 占 '+reviews+'%','Reviews and issues · '+reviews+'%',reviews>=35)
 add(6,'合并请求占 '+mix['Pull requests']+'%','Pull requests · '+mix['Pull requests']+'%',mix['Pull requests']>=35)
 add(3,'周末贡献占 '+pct(r.weekend),'Weekend contributions · '+pct(r.weekend),active>=5&&r.weekend>total*.5)
 add(7,'一年点亮了 '+active+' 天',active+' active days',active>=240)
 add(2,'连续 '+streak+' 天有贡献',streak+' days in a row',streak>=14)
 add(4,'单日最高 '+n(max)+' 次贡献',n(max)+' contributions in one day',max>=10&&max>=total/active*3)
 add(15,'全年贡献 '+n(total)+' 次',n(total)+' contributions',total>=1000)
 add(14,'12 个月都有贡献','Active in all 12 months',monthly.every(Boolean))
 add(22,'提交占公开贡献的 '+mix.Commits+'%','Commits · '+mix.Commits+'%',mix.Commits>=70)
 add(9,'第四季度占 '+pct(qs[3]),'Q4 · '+pct(qs[3]),q===3&&qs[3]/total>=.34&&active>=8)
 add(10,'第一季度占 '+pct(qs[0]),'Q1 · '+pct(qs[0]),q===0&&qs[0]/total>=.34&&active>=8)
 add(11,'工作日贡献占 '+pct(total-r.weekend),'Weekdays · '+pct(total-r.weekend),active>=8&&r.weekend/total<=.1)
 add(12,'周五贡献最多，共 '+n(days[5])+' 次',n(days[5])+' contributions on Fridays',best===5)
 add(13,'周一贡献最多，共 '+n(days[1])+' 次',n(days[1])+' contributions on Mondays',best===1)
 add(20,'每月 26 日起的贡献占 '+pct(late),'From the 26th onward · '+pct(late),late/total>=.26&&active>=5)
 add(21,'每月前 5 天的贡献占 '+pct(early),'First five days · '+pct(early),early/total>=.25&&active>=5)
 add(17,'元旦有 '+n(counts[0])+' 次贡献',n(counts[0])+' contributions on January 1',counts[0]>0)
 add(18,'下半年贡献占 '+pct(qs[2]+qs[3]),'Second half · '+pct(qs[2]+qs[3]),qs[2]+qs[3]>=total*.60&&active>=5)
 add(8,'四个季度都有贡献','Active in all four quarters',qs.every(Boolean))
 add(19,'第 '+(q+1)+' 季度贡献 '+n(qs[q])+' 次','Q'+(q+1)+' · '+n(qs[q])+' contributions',qs[q]>0)
 add(23,'星期'+week+'共有 '+n(days[best])+' 次贡献',n(days[best])+' contributions on '+eng+'s',true,['本命星期'+week,eng+' Main'])
 add(5,'点亮 '+active+' 个贡献格子',active+' green squares')
 add(27,'全年贡献 '+n(total)+' 次',n(total)+' contributions this year')
 return out
}
export type Title=ReturnType<typeof matches>[number]
// Pixel silhouettes for the additional titles. Original seven are drawn in movie.ts.
export const badges=[
 ['00000100000','01100100110','01110101110','00111111100','00011111000','00000100000','00000100000','00111111100','01111111110'],
 ['00001110000','00011111000','00111111100','00011111000','00111111100','01111111110','11111111111','00001110000','00001110000'],
 ['01111111100','01110011110','01001100110','01110011110','01001100100','01000000000','01000000000','01000000000','11111000000'],
 ['00000100000','00001110000','00011111000','00011011000','00011111000','00111111100','01101110110','01000100010','00001010000'],
 ['00000000000','01111111100','01000000100','01011000111','01011000111','01011000111','01000000100','01111111100','00000000000'],
 ['00100100100','01001001000','00100100100','11111111110','11111111001','11111111001','01111111110','00111110000','11111111111'],
 ['00010001000','00010001000','00010001000','01111111110','00111111100','00011111000','00000100000','00000111100','00000000100'],
 ['00100000100','11111111111','10000000001','11111111111','10000000001','10101010101','10000000001','10101010101','11111111111'],
 ['00001110000','00111111100','01101110110','01111111110','00111111100','11111111111','10101010101','10101010101','01010101010'],
 ['00000100000','10001110001','11011111011','11111111111','11110101111','01111111110','01111111110','00000000000','01111111110'],
 ['00000100000','00001110000','00000100000','00111111100','01101110110','01111111110','01101010110','01111111110','11111111111'],
 ['00000010000','00000111000','00001111100','00101010110','01110000010','11111000111','11011101111','10001111111','11111111111'],
 ['11111111111','10111111101','10111111101','01111111110','00011111000','00001110000','00000100000','00001110000','00111111100'],
 ['01111111110','00100000100','00111111100','00001110000','00000100000','00001110000','00110101100','00111111100','01111111110'],
 ['00000100000','00100000100','00001110000','00011111000','01111111110','00000000000','11111111111','00000000000','00111111100'],
 ['00001110000','01001110010','00111111100','11110001111','11110001111','11110001111','00111111100','01001110010','00001110000'],
 ['01111111110','01000000010','01011000010','01000000010','01000100010','01000000010','01000011010','01000000010','01111111110'],
 ['00001110000','00111111100','01100100110','11000100011','11000111011','11000000011','01100000110','00111111100','00001110000'],
 ['00111111100','00100000100','11111111111','10000000001','10111111101','11111111111','00100000100','00101110100','00111111100'],
 ['00100000100','11111111111','10000000001','11111111111','10000000101','10010001101','10001011001','10000110001','11111111111'],
 ['00011111000','00110101100','01101110110','01011101110','00111111100','00110001100','00111111100','00100000100','01111111110'],
 ['00000100000','00001110000','00001110000','11111111111','01111111110','00111111100','00111011100','01110001110','01000000010'],
 ['00000000000','01111000000','01001111110','11111111111','10000000001','10000100001','10001110001','10000100001','11111111111'],
 ['01100000110','01100000110','00100000100','00110001100','00011111000','00000100000','00000100000','00001110000','00001110000']
]
