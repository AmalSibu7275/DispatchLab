const policies = {
  rr: ['Round Robin','Rotate after each quantum. Arrivals at the boundary enter before the returning process.'],
  fcfs: ['First come, first served','Run the earliest arrival to completion.'],
  sjf: ['Shortest job first','Run the shortest available burst to completion.'],
  priority: ['Priority','Run the highest priority available job to completion. A smaller number wins.'],
  prr: ['Priority Round Robin','Choose the smallest priority number at each slice boundary. Rotate among equals.'],
  srtf: ['Shortest remaining time','Reconsider the least remaining work at every arrival, even if the same job continues.']
}
function parse(text) {
  const lines=text.split(/\n/).filter(s=>s.trim())
  if (!lines.length || lines.length>16) throw Error('Enter 1–16 processes.')
  return lines.map((s,i)=>{
    const row=s.split(',').map(x=>/^\d+$/.test(x.trim()) ? Number(x) : -1)
    const [a,b,p]=row
    if(row.length!==3 || a<0 || a>100 || b<1 || b>100 || p<1 || p>9)
      throw Error('Check P'+(i+1)+'. Enter arrival (0–100), burst (1–100), priority (1–9) as whole numbers.')
    return row
  })
}
function simulate(rows,policy,q) {
  if(!Object.hasOwn(policies,policy) || !Number.isInteger(q)||q<1||q>100)
    throw Error('Choose a policy and a whole quantum from 1 to 100.')
  const future=rows.map(([at,left,rank],id)=>({at,left,rank,id})).sort((a,b)=>a.at-b.at)
  const ready=[], trace=[], stats=[], first=[]
  let clock=0
  function admit(){
    while(future.length && future[0].at<=clock) ready.push(future.shift())
  }
  while(future.length || ready.length){
    if(!ready.length && future[0].at>clock){
      trace.push([0,clock,future[0].at])
      clock=future[0].at
    }
    admit()
    if(policy==='priority'||policy==='prr') ready.sort((a,b)=>a.rank-b.rank)
    if(policy==='sjf'||policy==='srtf') ready.sort((a,b)=>a.left-b.left||a.at-b.at||a.id-b.id)
    const job=ready.shift()
    const i=job.id
    first[i] ??= clock
    let size=job.left
    if(policy==='rr'||policy==='prr') size=Math.min(q,size)
    if(policy==='srtf'&&future.length) size=Math.min(size,future[0].at-clock)
    trace.push([i+1,clock,clock+size])
    clock+=size
    job.left-=size
    admit()
    if(job.left) ready.push(job)
    else {
      const turn=clock-job.at
      stats[i]=[clock,turn-rows[i][1],first[i]-job.at,turn]
    }
  }
  return {trace,stats}
}
if(typeof module!=='undefined') module.exports={simulate,parse,policies}
