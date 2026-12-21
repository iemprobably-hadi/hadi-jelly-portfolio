import {watchStatus} from './day.js'
import {soundscape} from './sound.js'
import {tactile} from './tactile.js'
import {teamUI} from './agents.js'
import {profile,roles} from './data/portfolio.js'
import {actor} from './scene/actor.js'
import {layout,icon,$,all} from './ui.js'
import {projects} from './projects.js'
export function start(renderer){
 document.title=profile.seo.title
 $('#app').innerHTML=layout()
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const state={team:false,spotlight:3,role:0,paused:motion.matches,open:false}
 let due=performance.now()+5000
 const manual=()=>{due=performance.now()+5000}
 state.audio=soundscape()
 const pop=()=>state.audio.effect('boing')
 let previous='home'
 const sculpture=actor(renderer,state,manual,pop)
 function adapt(){state.paused=motion.matches; document.body.classList.toggle('paused',state.paused);sculpture.refresh()}
 motion.addEventListener('change',adapt);adapt()
 const menu=$('#menu'),header=$('header')
 function menuOpen(open){
   header.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))
   menu.innerHTML=icon(open?'close':'menu')
 }
 menu.setAttribute('aria-controls','nav');menuOpen(false)
 menu.onclick=()=>menuOpen(!header.classList.contains('open'))
 document.addEventListener('click',e=>{if(!e.composedPath().includes(header)||e.target.closest('header a'))menuOpen(false)})
 window.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)})
 const sections=all('main>section'),links=all('nav a')
 function sync(){
   let active=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.38).at(-1)?.id||'home'
   if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)active='contact'
   if(active!==previous){state.audio.effect('air');previous=active}
   header.classList.toggle('small',active!=='home')
   for(const a of links){
     if(a.hash==='#'+active){
       a.setAttribute('aria-current','location')
       const css='width:'+a.offsetWidth+'px;left:'+a.offsetLeft+'px'
       if($('.slider').dataset.css!==css){$('.slider').style.cssText=css;$('.slider').dataset.css=css}
     }else a.removeAttribute('aria-current')
   }
   sculpture.route()
 }
 let pending=false
 function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;sync()})}}
 window.addEventListener('resize',schedule)
 window.addEventListener('scroll',schedule,{passive:true})
 new ResizeObserver(schedule).observe($('main'))
 document.fonts?.ready.then(schedule)
 function role(i){
   const idx=i%roles.length
   const [title,word,description]=roles[idx]
   state.role=idx
   manual()
   $('.big').textContent=word;$('#intro').textContent=description;$('#role').textContent=title
   sculpture.refresh();sync()
 }
 role(0)
 setInterval(()=>{
   if(document.hidden||state.paused||state.team||scrollY>5||header.classList.contains('open')||$('.stage').classList.contains('held')||document.querySelector('dialog[open]'))manual()
   else if(performance.now()>=due)role(state.role+1)
 },160)
 state.nextRole=()=>role(state.role+1)
 const openProject=projects(sculpture,state,sync)
 teamUI(state,sculpture,manual,pop,openProject)
 tactile(state)
 watchStatus()
 function demo(){
   const hash=location.hash.slice(1)
   if(hash==='jump'||hash==='forma'){openProject(hash);document.querySelector('#demo').scrollIntoView({block:'center'})}
 }
 window.addEventListener('hashchange',demo)
 document.addEventListener('click',e=>{
   if(location.hash==='#jump'&&e.target.closest('a[href="#jump"]')){e.preventDefault();demo()}
 })
 demo()
 if(location.hash!=='#jump'&&location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
 sync()
 window.addEventListener('pagehide',e=>{if(!e.persisted)sculpture.dispose()})
 return sculpture
}