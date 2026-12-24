const test=require('node:test')
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const {simulate,policies,parse}=require('../engine')
const cli=(input,k,q)=>spawnSync('./dispatch',[k,String(q)],{input,encoding:'utf8'})
test('a boundary arrival gets the CPU before a requeued job',()=>{
 const {trace,stats}=simulate([[0,5,2],[3,1,1]],'rr',3)
 assert.deepEqual(trace,[[1,0,3],[2,3,4],[1,4,6]])
 assert.deepEqual(stats,[[6,1,0,6],[4,0,0,1]])
})
test('priority RR rotates among equals, then resumes low priority',()=>{
 const r=simulate([[0,4,3],[1,3,1],[2,2,1]],'prr',2)
 assert.deepEqual(r.trace.map(t=>t[0]),[1,2,3,2,1])
})
test('preemption, idle time and ties',()=>{
 const rows=[[2,5,1],[3,1,1],[4,4,1]]
 assert.deepEqual(simulate(rows,'srtf',2).trace,[[0,0,2],[1,2,3],[2,3,4],[1,4,8],[3,8,12]])
 assert.deepEqual(simulate(rows,'sjf',2).trace,[[0,0,2],[1,2,7],[2,7,8],[3,8,12]])
})
test('malformed input rejected in both implementations',()=>{
 for(const input of ['','1,0,1','-1,2,3','1,2,3,4','0,2,10','0,2,1\n'.repeat(17),'0,2,','0.1,1,1']){
  assert.throws(()=>parse(input))
  assert.equal(cli(input,'rr',2).status,1)
 }
 assert.equal(cli('0,1,2','rr',0).status,1)
})
let seed=2026
function roll(n){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return Math.floor(seed/4294967296*n)
}
for(const policy of Object.keys(policies)) test(policy+' — 51 C/JS comparisons',()=>{
 for(let t=0;t<=50;t++){
  const rows=t===0?Array.from({length:16},()=>[100,100,1]):
    Array.from({length:1+roll(16)},()=>[roll(25),1+roll(20),1+roll(4)])
  const q=t===0?1:1+roll(10)
  const out=cli(rows.join('\n'),policy,q)
  assert.equal(out.status,0,out.stderr)
  const result=simulate(rows,policy,q)
  assert.deepEqual(JSON.parse(out.stdout),result)
  const used=rows.map(()=>0)
  let clock=0
  for(const [id,a,b] of result.trace){
   assert.equal(a,clock)
   assert.ok(b>a)
   clock=b
   if(id){
    assert.ok(rows[id-1][0]<=a)
    used[id-1]+=b-a
   }
  }
  assert.deepEqual(used,rows.map(r=>r[1]))
  for(const [,wait,response] of result.stats) assert.ok(wait>=response && response>=0)
 }
})
