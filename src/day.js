import {esc,icon} from './ui.js'
const roadmap=[
 ['Agent Playground','Experiment with a team of agents through touch and conversation.','AI · Interaction'],
 ['Jelly UI Kit','Reusable React controls that respond to pressure and release.','React · Springs'],
 ['Roast My Portfolio','Get a second opinion on your site by sharing its URL.','AI · Web'],
 ['Grave Skies','Explore the design and early art behind a Roblox game concept.','Roblox Studio · Luau'],
 ['Resume to Portfolio Generator','Turn a résumé into a first draft of a personal site.','Documents · Web']
]
export function dayLayout(){
 return '<div class="upcoming"><h3>Coming soon</h3><div class="road">'+roadmap.map(([name,problem,tech],i)=>'<article class="projectCard" style="--n:'+i+'"><small>0'+(3+i)+' · Coming soon</small><h4>'+esc(name)+'</h4><p>'+esc(problem)+'</p><strong>'+esc(tech)+'</strong></article>').join('')+'</div></div>'+
 '<section id="day" aria-label="Now building"><div class="statusCard"><div id="daySlot" class="slot"></div><div><small><i></i> Now building</small><h2>Pulse Jump<span>.</span></h2><p id="milestone">Testing the course</p><progress max="4" value="3" aria-label="Release milestones"></progress><div class="statusLine"><span id="progressLabel">3 of 4 checks</span><time id="stamp">21 Dec 2026</time></div><a class="jelly dark" href="#jump">Try the game '+icon('up')+'</a></div></div></section>'
}
export function watchStatus(){
 const refresh=async()=>{
   try{
     const r=await fetch('/status.json',{cache:'no-store'})
     if(!r.ok)return
     const data=await r.json()
     const n=data.checks.filter(o=>o.done).length
     const bar=document.querySelector('#day progress')
     bar.max=data.checks.length;bar.value=n
     document.querySelector('#progressLabel').textContent=n+' of '+bar.max+' checks'
     document.querySelector('#milestone').textContent=data.checks.find(o=>!o.done)?.label||'All release checks passed.'
     document.querySelector('#stamp').textContent='Updated '+data.updated
   }catch{/* Static preview keeps the release snapshot. */}
 }
 refresh();setInterval(()=>{if(!document.hidden)refresh()},60000)
}