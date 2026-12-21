import {jump} from './game.js'
import {formaHTML} from './forma.js'
import {workbench} from './workbench.js'
import {tool} from './tools.js'
import {profile,experiments,featured} from './data/portfolio.js'
import {shortest,tuning,clamp} from './physics.js'
import {$,esc,link,jellyButton} from './ui.js'

function graph(host){
 const initial=[[0,1,4],[0,2,2],[1,2,1],[1,3,5],[2,4,7],[2,3,8],[3,4,2],[3,5,6],[4,5,2]]
 const points=[[38,136],[145,47],[145,225],[309,47],[309,225],[417,136]]
 const names='ABCDEF'
 const options=[...names].map(n=>'<option>'+n+'</option>').join('')
 host.innerHTML=`<div class="tools"><label>From <select id="from">${options}</select></label><label>To <select id="to">${options}</select></label><label>Edge <select id="edge">${initial.map(([a,b])=>'<option>'+names[a]+names[b]+'</option>').join('')}</select></label><label>Cost <input id="cost" type="number" min="1" max="99" step="1"></label></div>
 <svg id="network" viewBox="0 0 455 272" aria-label="Weighted graph with nodes A through F" role="img"></svg>
 <output id="route"></output><div class="actions">${jellyButton('run','Run','','dark')}${jellyButton('step','Step')}${jellyButton('reset','Reset')}</div>`
 let edges,at=0,timer=0
 const result=()=>shortest(edges,$('#from').selectedIndex,$('#to').selectedIndex)
 function paint(){
   const {steps,route,cost}=result()
   const done=at===steps.length,info=steps[at-1]
   const path=done?route:[]
   $('#network').innerHTML=`<defs>
     <radialGradient id="nodeShell" cx=".36" cy=".21" r=".86"><stop stop-color="white"/><stop offset=".55" stop-color="#f3ebff"/><stop offset=".87" stop-color="#cdbaff"/><stop offset="1" stop-color="#ebe9ff"/></radialGradient>
     <radialGradient id="nodeActive" cx=".3" cy=".12" r=".95"><stop stop-color="#b09aff"/><stop offset=".38" stop-color="#7141d6"/><stop offset=".88" stop-color="#471197"/><stop offset="1" stop-color="#8558fe"/></radialGradient>
   </defs>`+edges.map(([a,b,w],i)=>{
     const [x,y]=points[a],[X,Y]=points[b]
     const active=path.includes(a)&&path.includes(b)&&Math.abs(path.indexOf(a)-path.indexOf(b))===1
     return `<g data-edge="${i}" class="${active?'lit':''}"><line x1="${x}" y1="${y}" x2="${X}" y2="${Y}"/><circle cx="${(x+X)/2}" cy="${(y+Y)/2}" r="14"/><text x="${(x+X)/2}" y="${(y+Y)/2+6}">${w}</text></g>`
   }).join('')+points.map(([x,y],i)=>`<g class="node ${info?.seen.includes(i)?'lit':''}"><circle cx="${x}" cy="${y}" r="23"/><path d="M${x-16} ${y-10}q5-8 15-8" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="2.8" opacity=".8"/><text x="${x}" y="${y+6}">${names[i]}</text><text class="dist" x="${x}" y="${y+(y<100?-28:40)}">${isFinite(info?.costs[i])?info.costs[i]:''}</text></g>`).join('')
   $('#route').textContent=done?route.map(i=>names[i]).join(' → ')+' · Cost '+cost:at?'Settled '+names[info.seen[at-1]]+' · Step '+at:'Choose two nodes, then run or step.'
   $('#run').textContent=timer?'Pause':done?'Replay':'Run'
 }
 function stop(){clearInterval(timer);timer=0}
 function update(){stop();at=0;paint()}
 function selectEdge(){$('#cost').value=edges[$('#edge').selectedIndex][2]}
 function reset(){
   edges=initial.map(row=>row.slice());$('#from').selectedIndex=0;$('#to').selectedIndex=5;$('#edge').selectedIndex=0;selectEdge();update()
 }
 function step(){at=at%result().steps.length+1;if(at===result().steps.length)stop();paint()}
 $('#from').onchange=$('#to').onchange=update
 $('#edge').onchange=selectEdge
 $('#network').onclick=e=>{const g=e.target.closest('[data-edge]');if(g){$('#edge').selectedIndex=+g.dataset.edge;selectEdge();$('#cost').focus()}}
 $('#cost').onchange=e=>{edges[$('#edge').selectedIndex][2]=clamp(Math.round(+e.target.value)||1,1,99);selectEdge();update()}
 $('#reset').onclick=reset
 $('#step').onclick=()=>{stop();step()}
 $('#run').onclick=()=>{if(timer){stop();paint()}else{timer=setInterval(step,640);step()}}
 reset()
 return stop
}

export function controls(host,actor,dev=false){
 const opts=dev?[['roughness',.04,.32],['ior',1.15,1.65],['light',.4,1.6],['damping',6,30],['speed',.25,2]]:[]
 const settings=[['stiffness',60,290,'Firmness'],['elasticity',.4,1.4],['transmission',.1,1,'Transparency'],['gravity',0,2],['droplets',0,6],...opts]
 host.innerHTML='<div class="sliders">'+settings.map(([key,min,max,label])=>'<label>'+(label||key)+'<input data-key="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+(max>4?1:.01)+'" value="'+tuning[key]+'"></label>').join('')+'<label>Tint<input type="color" data-key="tint" value="'+(tuning.tint||'#7232ec')+'"></label></div>'
 host.oninput=e=>{const t=e.target;tuning[t.dataset.key]=t.type==='color'?t.value:+t.value;actor.refresh()}
}
export function projects(actor,state,sync){
 const extras=[]
 const forma={name:'Forma',kind:'forma',category:'File conversion',tech:['JavaScript','Python','FFmpeg'],description:'Merge scattered PDFs and convert files in your browser. Office, OCR and media tools use the local edition.',challenge:'I wanted to handle everyday files without sending them to a conversion website.',details:'Quick tools work in the browser. The separate Forma download adds a local service for Office files, media and OCR.'}
 const items=[...profile.projects,forma,experiments.find(x=>x.kind==='jump'),...extras],cache={}
 const indexBar=$('#workIndex')
 indexBar.innerHTML=items.map((item,i)=>jellyButton('show'+i,esc(item.name),'','tab')).join('')
 const tabs=Array.from(indexBar.children)
 tabs[items.indexOf(forma)].dataset.forma="true"
 tabs.forEach((b,i)=>b.onclick=()=>{if(index!==i)show(i-index)})
 let index=0,dispose=()=>{}
 function show(direction){
   dispose();index=(index+direction+items.length)%items.length
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
   const p=items[index],host=$('#demo')
   $('#work').dataset.kind=p.kind||'portfolio'
   $('#project').innerHTML=`<small>${String(index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')} · ${['graph','jump','lab'].includes(p.kind)?'Experiment · ':p.kind?'Tool · ':''}${esc(p.category)} ${esc(p.year||'')}</small>
   <h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
   <strong>${(p.tech||[]).map(label=>'<span>'+esc(label)+'</span>').join(' ')}</strong>
   ${p.kind==='jump'?'<a class="jelly dark" href="#jump">Jump on the track</a>':''}

   ${link('Source',p.repo)}${link('Live demo',p.demo)}`
   host.innerHTML=''
   dispose=()=>{}
   if(p===forma){
     host.innerHTML='<div class="stack" aria-hidden="true"><b>JPG</b><b>XLS</b><b>PDF</b></div>'+jellyButton('formaOpen','Launch Forma')+'<small>Browser edition</small>'
     const modal=document.createElement('dialog')
     modal.id='formaDialog'
     modal.setAttribute('aria-label','Forma')
     modal.innerHTML=jellyButton('closeForma','Back to portfolio')+'<iframe title="Forma file studio" sandbox="allow-scripts allow-downloads allow-forms"></iframe>'
     document.body.appendChild(modal)
     const frame=modal.querySelector('iframe')
     $('#formaOpen').onclick=()=>{if(!frame.srcdoc)frame.srcdoc=formaHTML;modal.showModal()}
     $('#closeForma').onclick=()=>modal.close()
     dispose=()=>modal.remove()
   }else if(featured.includes(p))dispose=workbench(host,p.kind,cache)
   else if(p.kind==='study'||p.kind==='bill')tool(host,p.kind,cache)
   else if(p.kind==='graph')dispose=graph(host)
   else if(p.kind==='jump')dispose=jump(host,state)
   else if(p.kind==='lab'){
     const old={...tuning}
     host.innerHTML='<div class="slot" id="labSlot"></div><div id="controls"></div>'+jellyButton('defaults','Reset')
     const reset=()=>{Object.assign(tuning,old);controls($('#controls'),actor);actor.refresh()}
     reset();$('#defaults').onclick=reset
     dispose=()=>{Object.assign(tuning,old);actor.refresh()}
   }else if(p.screenshot){host.innerHTML='<img alt="">';host.firstChild.src=p.screenshot;host.firstChild.alt=p.name}
   else {const monogram=document.createElement('span');monogram.className='monogram';monogram.textContent=p.name.slice(0,1);host.append(monogram)}
   sync()
   if(direction&&!state.paused){
     host.animate([{opacity:.46,transform:'translateX('+direction*16+'px) scale(.987)'},{opacity:1,transform:'none'}],{duration:405,easing:'cubic-bezier(.16,.72,.27,1)'})
     $('#project').animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:440})
   }
 }
 $('#back').onclick=()=>show(-1);$('#forward').onclick=()=>show(1);show(0)
 return kind=>{const target=items.findIndex(p=>p.kind===kind);if(target>=0&&target!==index)show(target-index);if(kind==='jump')$('#game')?.focus({preventScroll:true})}
}
