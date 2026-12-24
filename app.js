const $=id=>document.getElementById(id)
const presets=[$('jobs').value,'2,3,1\n9,4,2\n10,2,1','0,5,1\n0,4,1\n3,3,1','0,12,3\n5,2,1\n6,1,2']
const colors=['#687485','#2057ae','#087568','#a14521','#7843ab','#ab3459','#435c78']
const keys=Object.keys(policies)
$('policy').innerHTML=keys.map(k=>'<option value="'+k+'">'+policies[k][0]+'</option>').join('')
let runs,rows,trace,step
function run(){
  try{
    const data=parse($('jobs').value)
    runs=Object.fromEntries(keys.map(k=>[k,simulate(data,k,Number($('quantum').value))]))
    rows=data
    $('status').textContent=''
    draw()
  }catch(e){$('status').textContent=e.message+' Showing previous run.'}
}
function draw(){
  const k=$('policy').value
  trace=runs[k].trace
  $('explain').textContent=policies[k][1]
  $('means').innerHTML=keys.map(key=>{
    const cells=[1,2,3].map(i=>'<td>'+(runs[key].stats.reduce((s,r)=>s+r[i],0)/rows.length).toFixed(2)+'</td>').join('')
    return '<tr class="'+(key===k?'active':'')+'"><td>'+key.toUpperCase()+'</td>'+cells+'</tr>'
  }).join('')
  $('results').innerHTML=runs[k].stats.map((values,i)=>'<tr><td>P'+(i+1)+'</td>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')
  const track=$('track')
  track.replaceChildren()
  trace.forEach(([id,a,b],i)=>{
    const btn=document.createElement('button')
    btn.style.width='max(52px,'+100*(b-a)/trace.at(-1)[2]+'%)'
    btn.style.backgroundColor=colors[id?1+(id-1)%6:0]
    btn.innerHTML=(id?'P'+id:'Idle')+'<span>'+a+'</span>'+(i===trace.length-1?'<span style="left:auto;right:0">'+b+'</span>':'')
    btn.title='Time '+a+' to '+b
    btn.onclick=()=>inspect(i)
    track.append(btn)
  })
  step=0
  inspect(0)
}
function inspect(i){
  const track=$('track')
  track.children[step].setAttribute('aria-pressed','false')
  step=i
  const btn=track.children[i]
  btn.setAttribute('aria-pressed','true')
  track.scrollLeft+=btn.getBoundingClientRect().left-track.getBoundingClientRect().left-(track.clientWidth-btn.offsetWidth)/2
  $('position').textContent=(i+1)+' / '+trace.length
  $('prev').disabled=i===0
  $('next').disabled=i===trace.length-1
  const [id,a,b]=trace[i]
  const left=rows.map(r=>r[1])
  for(let j=0;j<=i;j++){
    const [p,start,end]=trace[j]
    if(p) left[p-1]-=end-start
  }
  const waiting=rows.flatMap(([at],j)=>at<=a && left[j] && id!==j+1?['P'+(j+1)]:[])
  $('focus').textContent='Time '+a+'–'+b+' · '+(id?'P'+id+' runs for '+(b-a)+'. '+(left[id-1]?left[id-1]+' remaining.':'Finished.')+' Waiting at time '+a+' (by ID): '+(waiting.join(', ')||'none')+'.':'CPU idle until the next arrival.')
}
$('save').onclick=()=>{
  const csv=['policy,process,finish,wait,response,turnaround',...keys.flatMap(k=>runs[k].stats.map((r,i)=>[k,'P'+(i+1),...r].join(',')))]
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([csv.join('\r\n')],{type:'text/csv'}))
  link.download='dispatch-results.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('policy').onchange=draw
$('run').onclick=run
$('prev').onclick=()=>inspect(step-1)
$('next').onclick=()=>inspect(step+1)
$('preset').onchange=()=>{$('jobs').value=presets[$('preset').selectedIndex];run()}
$('reset').onclick=()=>{
  $('preset').selectedIndex=0
  $('policy').value='rr'
  $('quantum').value=3
  $('preset').onchange()
}
$('jobs').oninput=$('quantum').oninput=()=>{$('status').textContent='Inputs changed. Run again to update results.'}
run()
