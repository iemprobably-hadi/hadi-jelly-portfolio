import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shortest,Spring} from '../src/physics.js'
import {advance,chart,fresh,beat} from '../src/game.js'
import {layout} from '../src/ui.js'
const edges=[[0,1,4],[0,2,2],[1,2,1],[1,3,5],[2,4,7],[2,3,8],[3,4,2],[3,5,6],[4,5,2]]
test('Dijkstra, edited weights and identical endpoints',()=>{
 const a=shortest(edges,0,5)
 assert.equal(a.cost,11)
 assert.deepEqual(a.route,[0,2,4,5])
 assert.equal(shortest(edges,3,3).cost,0)
 const changed=edges.map(row=>row.slice());changed[4][2]=1
 assert.equal(shortest(changed,0,5).cost,5)
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)
  assert.equal(shortest(edges,i,j).cost,shortest(edges,j,i).cost)
})
test('Spring overshoots and settles at different refresh rates',()=>{
 for(const rate of [30,60,90,120,144]){
  const s=new Spring(1);s.target=0;let min=1
  for(let i=0;i<rate*2;i++)min=Math.min(min,s.tick(1/rate))
  assert.ok(min<0&&Math.abs(s.x)<.0001)
 }
})
test('No invented contact details or duplicate IDs',()=>{
 const html=layout()
 assert.ok(html.includes('mailto:')&&html.includes('https://wa.me/'))
 const ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
})

import {scheduleStudy,splitBill} from '../src/tools.js'
test('study blocks respect deadlines and daily capacity',()=>{
 const rows=[['Later',3,2],['First',1.5,1]]
 assert.deepEqual(scheduleStudy(rows,2),{days:[[['First',1.5],['Later',.5]],[['Later',2]]],missing:[['Later',.5]]})
 assert.deepEqual(scheduleStudy(rows,3).missing,[])
})
test('group balances conserve every rupee',()=>{
 assert.deepEqual(splitBill([['Hadi',2400],['Ali',600],['Sara',0]]).transfers,[['Ali','Hadi',400],['Sara','Hadi',1000]])
 assert.deepEqual(splitBill([['A',10],['B',0],['C',0]]),{total:10,base:3,extra:1,transfers:[['B','A',3],['C','A',3]]})
 assert.deepEqual(splitBill([['A',5],['B',5]]).transfers,[])
})

import {records,lookup} from '../src/workbench.js'
test('quoted, multiline CSV, TSV, duplicate names and uneven rows',()=>{
 assert.deepEqual(records('id,description\n001,"a, b\nc"',','),[{id:'001',description:'a, b\nc'}])
 assert.deepEqual(records('a\tb\nx\t"Hello ""there"""','\t'),[{a:'x',b:'Hello "there"'}])
 for(const text of ['a,a\n1,2','a,b\n1','a,b\n1,"unclosed'])assert.throws(()=>records(text,','))
})
test('JSON Pointer follows only owned values',()=>{
 assert.equal(lookup({'a/b':[{'a~':0}]},'/a~1b/0/a~0'),0)
 assert.throws(()=>lookup({},'/toString'))
 assert.throws(()=>lookup([1],'/length'))
})

test('128 BPM score, every pattern passable, misses restart',()=>{
 const g=fresh(),seen=new Set()
 let last=0
 for(const o of chart){assert.ok(o.speed>last&&o.speed<368);last=o.speed;assert.ok(Number.isInteger(o.at/beat))}
 for(let i=0;i<12000&&!g.dead&&!g.won;i++){
  for(const [j,o] of chart.entries())if(!seen.has(j)&&!['portal','pad','orb'].includes(o.kind)&&o.at-g.t<.34&&o.at>g.t){g.buffer=.11;seen.add(j)}
  advance(g,1/120)
 }
 assert.ok(g.won);assert.equal(g.score,40)
 const fail=fresh()
 for(let i=0;i<350;i++)advance(fail,1/120)
 assert.ok(fail.dead)
})