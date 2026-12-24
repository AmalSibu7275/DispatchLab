// Minimal DOM double for exercising controls without browser dependencies.
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
test('step, change policy, validate, reset and export',()=>{
 const nodes={}
 let downloaded
 function element(){
  return {style:{},children:[],setAttribute(){},replaceChildren(){this.children=[]},
   append(b){this.children.push(b)},getBoundingClientRect(){return {left:0}},
   click(){downloaded=this.download}}
 }
 for(const [,id] of fs.readFileSync('index.html','utf8').matchAll(/id="(\w+)"/g)) nodes[id]=element()
 const document={getElementById:id=>nodes[id],createElement:element}
 nodes.jobs.value=fs.readFileSync('examples/jobs.csv','utf8')
 nodes.quantum.value='3'
 nodes.policy.value='rr'
 const context=vm.createContext({document,Blob,URL,setTimeout:fn=>fn()})
 for(const f of ['engine.js','app.js']) vm.runInContext(fs.readFileSync(f,'utf8'),context)
 assert.equal(nodes.track.children.length,9)
 nodes.next.onclick()
 assert.match(nodes.focus.textContent,/P2 runs/)
 nodes.prev.onclick()
 assert.match(nodes.focus.textContent,/P1 runs/)
 nodes.policy.value='srtf'
 nodes.policy.onchange()
 assert.match(nodes.explain.textContent,/remaining/)
 nodes.jobs.value='bad'
 nodes.run.onclick()
 assert.match(nodes.status.textContent,/Check/)
 nodes.reset.onclick()
 assert.equal(nodes.status.textContent,'')
 nodes.save.onclick()
 assert.equal(downloaded,'dispatch-results.csv')
})
