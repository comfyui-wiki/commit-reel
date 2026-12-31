import {test} from 'node:test'
import assert from 'node:assert/strict'
import {months,stats,example,parse,fromCalendarFeed} from '../lib/recap.ts'
import {projects} from '../lib/projects.ts'
import {readCode} from '../lib/code-stats.ts'
import {matches,titles} from '../lib/titles.ts'
import {fr,ru,es} from '../lib/europe.ts'
import {ja,tw} from '../lib/translations.ts'

test('demo years use their full leap-aware UTC calendar',()=>{
 for(const year of [2008,2026,2027,2028,2100,2400,9999]){
  const r=stats(example(year))
  assert.equal(r.year,year)
  assert.equal(r.counts.length,months(year)[12])
  assert.equal(r.weeks.reduce((a,b)=>a+b),r.total)
  assert.equal(r.demo,true)
 }
 assert.equal(example(2028).counts.length,366)
 assert.equal(example(2100).counts.length,365)
})
test('one contribution every day offers several possible titles',()=>{
 const r=stats({...example(2027),counts:Array(365).fill(1)})
 assert.equal(r.streak,365)
 assert.ok(matches(r).length>=4)
 assert.ok(matches(r).some(t=>t.id===24))
 for(const [name,,joke] of titles)for(const table of [ja,tw,fr,es,ru]){
  assert.ok(table[name]);assert.ok(table[joke])
 }
})
test('calendar parser reads counts, fails closed on missing tooltips',()=>{
 const tag='<td id="a" data-date="2028-02-29"></td>'
 const r=parse(tag+'<tool-tip for="a">1,002 contributions on Feb 29</tool-tip>','demo',2028)
 assert.equal(r.counts[59],1002)
 assert.throws(()=>parse(tag,'demo',2028))
})
test('separate the most starred new repo from the all-time leader',()=>{
 const row=(name,y,stars,extra={})=>({name,owner:{login:'demo'},created_at:y+'-01-02',pushed_at:y+'-01-02',language:'Go',stargazers_count:stars,forks_count:1,...extra})
 const r=projects([row('old',2025,500),row('new',2027,21),row('second',2027,5),row('private',2027,600,{private:true}),row('fork',2027,700,{fork:true}),row('other',2027,800,{owner:{login:'other'}})],'Demo',2027)
 assert.equal(r.created,2)
 assert.equal(r.top.name,'old')
 assert.equal(r.debut.name,'new')
 assert.deepEqual(r.newRepos.map(x=>x.name),['new','second'])
 assert.equal(r.monthly[0],2)
 assert.equal(r.stars,526)
 assert.deepEqual(r.langRank,[{name:'Go',count:2}])
})
test('public commit sample is never extrapolated and incomplete search is unavailable',async t=>{
 const signal=new AbortController().signal
 const mock=t.mock.method(globalThis,'fetch',async url=>{
  if(url.includes('/search/'))return Response.json({total_count:504,items:[{sha:'a'.repeat(40),repository:{full_name:'demo/reel'}}]})
  return Response.json({stats:{additions:32,deletions:12}})
 })
 assert.deepEqual(await readCode('demo',2026,signal),{commits:504,sampled:1,added:32,deleted:12})
 mock.mock.mockImplementation(async()=>Response.json({incomplete_results:true,total_count:0}))
 assert.equal(await readCode('demo',2027,signal),null)
})
test('all five additional dictionaries cover the same labels and captions',()=>{
 for(const table of [tw,fr,ru,es]){
  assert.deepEqual(Object.keys(table).sort(),Object.keys(ja).sort())
  assert.ok(Object.values(table).every(s=>s.trim().length>0))
 }
})
test('all four calendar sculptures retain one distinct location per date',async()=>{
 const {shape}=await import('../lib/shapes.ts')
 for(const n of [365,366])for(const style of [5,6,7,8]){
  const cells=shape(style,n)
  assert.equal(cells.length,n)
  assert.equal(new Set(cells.map(({x,y})=>x+','+y)).size,n)
  assert.ok(cells.every(({x,y})=>Number.isFinite(x+y)))
 }
})
test('Pages maps public daily counts to UTC dates and rejects invalid calendars',()=>{
 const parseDays=(...contributions)=>fromCalendarFeed({contributions},'example',2028)
 const leapDay={date:'2028-02-29',count:7}
 const report=stats(parseDays({date:'2028-12-31',count:2},leapDay))
 assert.equal(report.counts.length,366)
 assert.equal(report.peak,59)
 assert.equal(report.counts[365],2)
 assert.equal(report.total,9)
 assert.deepEqual(report.mix,{})
 assert.throws(()=>parseDays())
 assert.throws(()=>parseDays(leapDay,leapDay))
 assert.throws(()=>parseDays({date:'2028-02-30',count:3}))
 assert.throws(()=>parseDays({date:'2027-01-01',count:3}))
 assert.throws(()=>parseDays({...leapDay,count:-1}))
})
