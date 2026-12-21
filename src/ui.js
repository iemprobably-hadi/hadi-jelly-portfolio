import {dayLayout} from './day.js'
import {profile as p} from './data/portfolio.js'
export const $=s=>document.querySelector(s)
export const all=s=>Array.from(document.querySelectorAll(s))
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
 star:'M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5',
 next:'M5 12H19M13 6L19 12L13 18',prev:'M19 12H5M11 6L5 12L11 18',swap:'M3 8H20L16 4M21 16H4L8 20',
 up:'M12 20V4M5 11L12 4L19 11',down:'M12 4V20M5 13L12 20L19 13',
 menu:'M4 8H20M4 16H20',close:'M6 6L18 18M18 6L6 18',
 pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 external:'M6 18L18 6M7 6H18V17',chev:'M6 9L12 15L18 9'
}
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='star'?5:name==='pause'?3.5:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
export const jellyButton=(id,content,label='',classes='')=>'<button type="button" class="jelly '+classes+'" id="'+id+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+content+'</button>'
export const link=(name,url)=>url&&/^(https?:\/\/|mailto:|\/|\.\/)/i.test(url)?'<a class="jelly" href="'+esc(url)+'">'+esc(name)+icon('external')+'</a>':''
export const contacts=()=>[['Email','mailto:'+(p.email||'')],['GitHub',p.github],['LinkedIn',p.linkedin],['Résumé',p.resume],...p.socials.map(s=>[s.name,s.url])].filter(([,url])=>url&&url!=='mailto:')
const symbols={
  GitHub:'M8 21v-3c-4 1-4-2-5-2m13 5v-3a4 4 0 0 0-1-3c6-1 7-8 4-10a5 5 0 0 0 0-3l-4 2a12 12 0 0 0-6 0L5 2a5 5 0 0 0 0 3c-3 2-2 9 4 10a4 4 0 0 0-1 3',
  LinkedIn:'M5 9v11M5 4v.2M10 20V9m0 5c0-7 9-7 9 0v6',
  Instagram:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M17.5 6.5v.1',
  Email:'M3 5H21V19H3ZM3 6L12 13L21 6',
  WhatsApp:'M4 16a9 9 0 1 1 4 4L3 21ZM8 8q1 7 8 8l1-2-3-1M8 8l2-1 1 3'
}
function social([name,url]){
 return '<a class="jelly" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(name)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(symbols[name]||paths.external)+'"/></svg>'+esc(name)+'</a>'
}
export function layout(){
 const name=esc(p.name),talk=contacts().length>0
 const nav=['Home','Work','About','Skills','Contact']
 const slots='<button class="stage" aria-label="Tap to swap or drag to split" type="button"><span class="grip"></span><span class="shadow"></span><span class="fallback" aria-hidden="true">✱</span><canvas aria-hidden="true"></canvas></button>'
 return `
 <a href="#work" class="skip">Skip to work</a>
 ${slots}
 <header class="glass">
  <a class="brand" href="#home"><img class="agentMark" aria-hidden="true" alt="">${name}</a>
  <nav id="nav" aria-label="Primary"><span class="slider"></span>${nav.map(n=>'<a href="#'+n.toLowerCase()+'">'+n+'</a>').join('')}</nav>
  ${talk?'<a class="jelly dark talk" href="#contact">Let’s talk '+icon('external')+'</a>':''}
  ${jellyButton('menu',icon('menu'),'Menu','round')}
 </header>
 <main>
  <section id="home" aria-label="Introduction">
   <div class="intro"><h1>Hey, I’m ${name}.</h1><p id="intro">${esc(p.intro)}</p></div>
   <div class="playfield">
    <div class="big" aria-hidden="true">Developer</div>
    <div id="heroSlot" class="slot">
     <div id="agents" hidden aria-hidden="true">${['Ada · Design','Bit · Code','Pip · QA'].map(n=>'<span class="splitName">'+n+'</span>').join('')}</div>
    </div>
    <div class="hint">Tap to swap · Drag to split
     <svg viewBox="0 0 96 43" fill="none" aria-hidden="true"><path d="M91 6C72 39 37 42 12 16M10 29L10 13L27 15" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>
    </div>
   </div>
   <div class="switcher"><strong class="rolebox dark" id="role">${esc(p.title)}</strong></div><span id="status" role="status" class="sr"></span>
   <div class="edge"><span>${icon('pin')}${esc(p.location)}</span><a href="#work">Scroll to explore ${icon('down')}</a></div>
  </section>
  <section id="work" class="content">
   <div class="heading"><div class="slot" id="workSlot"></div><h2>Selected work<span>.</span></h2><div class="actions">${jellyButton('back',icon('prev'),'Previous project','round')}${jellyButton('forward',icon('next'),'Next project','round')}</div></div>
   <div class="index" id="workIndex" role="group" aria-label="Choose a project"></div><div class="showcase"><article id="project"></article><div id="demo"></div></div>${dayLayout()}
  </section>
  <section class="content" id="about">
   <div id="portrait" class="glass">${p.portrait?'<img loading="lazy" alt="'+esc(p.name)+'" src="'+esc(p.portrait)+'">':'<div class="placeholder" role="img" aria-label="Hadi portrait placeholder"><span>H</span></div>'}
   <div id="aboutSlot" class="slot"></div></div>
   <article><h2>About me<span>.</span></h2><p>${esc(p.bio)}</p>
    <strong>${esc(p.fullName||p.name)}</strong><br>${esc(p.education)}
    ${p.availability?'<p>'+esc(p.availability)+'</p>':''}
    ${p.experience.map(job=>'<h3>'+esc(job.title)+'</h3><p>'+esc(job.description)+'</p>').join('')}
   </article>
  </section>
  <section class="content" id="skills">
   <div id="skillsSlot" class="slot"></div><h2>Skills & interests<span>.</span></h2>
   <div class="samples">${p.skills.map(([n])=>'<span class="sample jelly">'+esc(n)+'</span>').join('')}</div>
  </section>
  <section id="contact" class="content">
   <div id="mailSlot" class="slot"></div>
   <h2>${esc(talk?p.contact:p.signoff)}</h2>
   <div id="links">${contacts().map(social).join('')}</div>
  </section>
 </main>
 <footer><span>© ${new Date().getFullYear()} ${name}</span><a href="#day">Now building</a><a href="#home"><img class="agentMark" aria-hidden="true" alt=""> Back to top ${icon('up')}</a></footer>
`
}
