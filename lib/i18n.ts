import {es,fr,ru} from './europe'
import {ja,tc,tw} from './translations'
export const locales={en:'English',zh:'简体中文','zh-TW':'繁體中文',ja:'日本語',es:'Español',fr:'Français',ru:'Русский'}
export type Locale=keyof typeof locales
export function language(value:string):Locale{
 const prefix=value.split('-')[0].toLowerCase()
 if(prefix==='es'||prefix==='fr'||prefix==='ru')return prefix
 if(/^ja/i.test(value))return 'ja'
 if(/^zh/i.test(value))return /TW|HK|Hant|MO/i.test(value)?'zh-TW':'zh'
 return 'en'
}
function reason(value:string){
 return value.replace(/^参与了 /,'参加先 · ').replace(' 和 ',' ＆ ')
 .replace(/ 现在有 (.+) 颗星$/,' · 現在 $1 スター')
 .replace(/^当年新建 (\d+) 个公开非 Fork 仓库/,'新規公開リポジトリ $1 件')
 .replace(/^公开项目当前共有 (.+) 次 Fork/,'公開リポジトリのフォーク $1 件')
 .replace(/^每天恰好 (.+) 次贡献/,'毎日ちょうど $1 件の貢献')
 .replace(/^连续 (\d+) 天，贡献数完全一样/,'$1 日間連続で同じ件数')
 .replace(/^全年 (\d+) 天都有贡献/,'年間 $1 日すべてで活動')
 .replace('评审和 Issue 占','レビューと Issue の割合').replace('合并请求占','プルリクエストの割合')
 .replace('周末贡献占','週末の貢献').replace(/^一年点亮了 (\d+) 天/,'活動日数 $1 日')
 .replace(/^连续 (\d+) 天有贡献/,'$1 日連続で活動').replace(/^单日最高 (.+) 次贡献/,'1日最高 $1 件')
 .replace(/^全年贡献 (.+) 次/,'年間 $1 件の貢献').replace('12 个月都有贡献','全12か月で活動')
 .replace('提交占公开贡献的','コミットの割合').replace('第四季度占','第4四半期').replace('第一季度占','第1四半期')
 .replace('工作日贡献占','平日の貢献').replace(/^周五贡献最多，共 (.+) 次/,'金曜日に $1 件').replace(/^周一贡献最多，共 (.+) 次/,'月曜日に $1 件')
 .replace('每月 26 日起的贡献占','毎月26日以降の貢献').replace('每月前 5 天的贡献占','月初5日間の貢献')
 .replace(/^元旦有 (.+) 次贡献/,'元日に $1 件').replace('下半年贡献占','下半期の貢献')
 .replace('四个季度都有贡献','全四半期で活動').replace(/^第 (\d) 季度贡献 (.+) 次/,'第$1四半期に $2 件')
 .replace(/^点亮 (.+) 个贡献格子/,'緑色のマス $1 個')
 .replace(/^(本命星期|星期)([日一二三四五六])/,(_,prefix,d)=>(prefix==='本命星期'?'推しの':'')+'日月火水木金土'['日一二三四五六'.indexOf(d)]+'曜日')
 .replace(/共有 (.+) 次贡献/,'に $1 件の貢献')
}
export function translator(lang:Locale){
 const text=(zh:string,en:string)=>lang==='en'?en:lang==='es'||lang==='fr'||lang==='ru'?({es,fr,ru}[lang][zh]??dynamic(lang,zh,en)):lang==='ja'?(ja[zh]??reason(zh)):lang==='zh-TW'?(tw[zh]??Array.from(zh,k=>tc[k]??k).join('')):zh
 return Object.assign(text,{pair:(v:readonly string[])=>text(v[0],v[1])})
}
const phrases=[
 ['项目','Proyectos','Projets','Проекты'],
 ['评审和 Issue 占','Revisiones e incidencias','Revues et tickets','Проверки и задачи'],
 ['合并请求占','Pull requests','Pull requests','Запросы PR'],
 ['周末贡献占','Fines de semana','Week-ends','Выходные'],
 ['提交占公开贡献的','Commits','Commits','Коммиты'],
 ['第四季度占','T4','T4','IV квартал'],
 ['第一季度占','T1','T1','I квартал'],
 ['工作日贡献占','Días laborables','Jours ouvrés','Рабочие дни'],
 ['每月 26 日起的贡献占','Desde el día 26','À partir du 26','С 26-го числа'],
 ['每月前 5 天的贡献占','Primeros cinco días','Cinq premiers jours','Первые пять дней'],
 ['下半年贡献占','Segundo semestre','Second semestre','Второе полугодие'],
 ['四个季度都有贡献','Actividad en los cuatro trimestres','Activité sur les quatre trimestres','Активность во всех кварталах'],
 ['12 个月都有贡献','Actividad los 12 meses','Activité sur les 12 mois','Активность все 12 месяцев'],
 ['每天恰好','Cada día','Chaque jour','Ежедневно'],
 ['全年贡献','Contribuciones','Contributions','Вклад за год'],
 ['元旦有','1 de enero','1er janvier','1 января'],
 ['点亮','Cuadros verdes','Cases vertes','Зелёные клетки'],
 ['当年新建','Nuevos repositorios','Nouveaux dépôts','Новые репозитории'],
 ['公开项目当前共有','Forks','Forks','Форки'],
 ['周五贡献最多','Viernes','Vendredis','Пятницы'],
 ['周一贡献最多','Lunes','Lundis','Понедельники'],
 ['单日最高','Récord diario','Record du jour','Рекорд за день'],
 ['全年 ','Días activos','Jours actifs','Дней активности'],
 ['一年点亮了','Días activos','Jours actifs','Дней активности'],
 ['连续','Días seguidos','Jours de suite','Дней подряд']
]
function dynamic(locale:'es'|'fr'|'ru',zh:string,en:string){
 const i={es:1,fr:2,ru:3}[locale],table={es,fr,ru}[locale]
 const nums=zh.match(/[\d,]+%?/g)||[]
 if(zh.startsWith('参与了 '))return phrases[0][i]+' · '+zh.slice(4).replace(' 和 ',' & ')
 if(zh.includes(' 现在有 '))return zh.split(' 现在有 ')[0]+' · ★ '+nums.at(-1)
 if(zh.startsWith('第 '))return ['','Trimestre','Trimestre','Квартал'][i]+' '+nums[0]+' · '+nums[1]
 if(zh.startsWith('本命星期'))return table['本命星期']+' · '+table[zh.slice(2)]
 if(zh.startsWith('星期'))return table[zh.slice(0,3)]+' · '+nums[0]
 if(zh.includes('完全一样'))return ['','Días con idéntica actividad','Jours d’activité identique','Дней с одинаковой активностью'][i]+' · '+nums[0]
 const match=phrases.find(([prefix])=>zh.startsWith(prefix))
 return match?match[i]+(nums.length&&!zh.startsWith('12 ')?' · '+nums.at(-1):''):en
}
