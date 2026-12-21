import {flightPath} from './flight.js'
import {captureIcon,flatIcon,brand,palette} from '../agents.js'
import {Spring,clamp,tuning} from '../physics.js'
import {roles} from '../data/portfolio.js'
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function actor(makeRenderer,state,onManual,pop){
  const stage=document.querySelector('.stage'),canvas=stage.querySelector('canvas'),alt=stage.querySelector('.fallback')
  let opening=!state.paused&&!location.hash?0:3
  const stopIntro=()=>{if(opening<2.55){opening=3;dirty=true}}
  const lite=new URL(location.href).searchParams.has('lite')
  let renderer,last=0,time=0,quality=1.35,slow=0,frame=0,dirty=true
  let form=0,wanted=0,phase=1,down=null,moveTime=0,split=2,detached=[0,0],rest=2
  let tint=rgb(roles[0][5]),sky=rgb(roles[0][3])
  const springs=Array.from({length:10},()=>new Spring())
  const [x,y,press,leanX,leanY,wave,flap,scroll,lagX,lagY]=springs
  const grab=[0,0],pixel=new Uint8Array(4)
  let size=480,values,pullStrength=0,teamPhase=0,partial=0,side=1,reach=0,ox=0,oy=0,angle=0,key='',colors=palette('heroSlot',0)
  const flight=flightPath(stage,state)
  let dock='heroSlot'
  const inHero=()=>dock==='heroSlot'&&window.scrollY<Math.max(52,innerHeight*.11)
  const stamped=new Set()
  // Cache a mask of the heading for refraction through the sculpture.
  const plate=document.createElement('canvas'),painter=plate.getContext('2d')
  const heading=document.querySelector('.big')
  let redraw=true
  function invalidate(){redraw=dirty=true}
  function paintBackdrop(){
    const hero=inHero()
    const res=hero?clamp(Math.ceil(width*1.25),256,1200):2
    plate.width=plate.height=res
    if(hero){
      const box=document.querySelector('#heroSlot').getBoundingClientRect()
      const style=getComputedStyle(heading)
      const plane=heading.parentElement.getBoundingClientRect()
      const px=parseFloat(style.fontSize)
      const cx=plane.left+plane.width/2-box.left
      const cy=plane.top+parseFloat(style.top)-box.top
      painter.scale(res/box.width,res/box.height)
      painter.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
      painter.letterSpacing=style.letterSpacing
      painter.textAlign='center'
      painter.fillStyle='#fff'
      const metrics=painter.measureText(heading.textContent)
      const ascent=metrics.fontBoundingBoxAscent??px*.8
      const descent=metrics.fontBoundingBoxDescent??px*.2
      painter.fillText(heading.textContent,cx-parseFloat(style.paddingRight)/2,cy+(ascent-descent)/2)
    }
    renderer.backdrop(plate)
    redraw=false
  }
  document.fonts.ready.then(invalidate)
  window.addEventListener('resize',invalidate,{passive:true})
  function draw(){
    try{if(redraw)paintBackdrop();renderer.draw(values,size)}catch(error){console.warn('Rendering fallback',error);renderer.dispose();renderer=null;fallback()}
  }
  const fallback=()=>{
    if(!renderer)alt.innerHTML=flatIcon(form,colors[3])
    alt.hidden=!!renderer;canvas.hidden=!renderer
  }
  function init(){
    try{renderer=lite?null:makeRenderer(canvas)}catch(e){console.warn('Using illustration fallback',e);renderer=null}
    fallback();invalidate()
  }
  init()
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer?.dispose();renderer=null;fallback()})
  canvas.addEventListener('webglcontextrestored',init)
  let width=520
  stage.dataset.dock='heroSlot';stage.setAttribute('aria-label','Tap to swap or drag to split')
  function point(e){
    const r=stage.getBoundingClientRect()
    return [(e.clientX-r.left-r.width/2)*3.04/r.width,(r.top+r.height/2-e.clientY)*3.04/r.height]
  }
  function hit(p){
    if(!renderer||!values||Math.hypot(...p)<.44)return Math.hypot(...p)<.95
    // Recast the visible surface and sample the precise ray under the pointer.
    draw()
    if(!renderer)return false
    const gl=canvas.getContext('webgl2')
    gl.readPixels(clamp(Math.floor((p[0]/3.04+.5)*size),0,size-1),clamp(Math.floor((p[1]/3.04+.5)*size),0,size-1),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    return pixel[3]>0
  }
  window.addEventListener('pointermove',e=>{
    if(!inHero()||down!==null||state.paused||e.pointerType==='touch')return
    const p=point(e)
    leanX.target=clamp(p[0]*.67,-1,1);leanY.target=clamp(p[1]*.67,-1,1)
  },{passive:true})
  document.addEventListener('pointerdown',stopIntro,true)
  document.addEventListener('keydown',stopIntro,true)
  stage.onpointerdown=e=>{
    if(e.button!==0||down!==null||state.team)return
    const p=point(e)
    if(!hit(p))return
    onManual();ox=e.clientX;oy=e.clientY;reach=0;down=e.pointerId;stage.setPointerCapture(down)
    grab.splice(0,2,...p);pullStrength=partial=0;press.target=1;moveTime=performance.now();stage.classList.add('held');pop(235)
  }
  stage.onpointermove=e=>{
    const p=point(e)
    leanX.target=clamp(p[0],-1,1);leanY.target=clamp(p[1],-1,1)
    if(e.pointerId!==down)return
    const now=performance.now(),factor=tuning.elasticity
    const dx=(p[0]-grab[0])*factor,dy=(p[1]-grab[1])*factor
    const room=Math.min(1.44,1.46*window.innerWidth/width)
    const mx=Math.max(.23,room-.34-Math.max(0,Math.sign(dx)*grab[0]))
    const my=Math.max(.23,1.12-Math.max(0,Math.sign(dy)*grab[1]))
    pullStrength=Math.hypot(dx,dy)
    if(inHero()&&!state.team){
      const radius=Math.hypot(e.clientX-ox,e.clientY-oy)
      reach=Math.max(reach,radius)
      side=dx<0?-1:1
      angle=Math.atan2(dy*side,dx*side)
      const ratio=radius/clamp(width*.17,48,112)
      partial=.17*clamp((ratio-.48)/.52,0,1)
      if(ratio>=1){
        state.split();partial=1
        x.target=y.target=press.target=0
        wave.v=1.6;return
      }
    }
    if(state.team)return
    const scale=Math.max(1,pullStrength/.68,Math.abs(dx)/mx,Math.abs(dy)/my)
    wave.v+=clamp((dx/scale-x.target)*90/Math.max(7,now-moveTime),-.7,.7)
    moveTime=now;x.target=dx/scale;y.target=dy/scale
  }
  stage.onpointerleave=()=>{leanX.target=leanY.target=0}
  function release(e){
    if(down===null||e&&e.pointerId!==down)return
    partial=0
    const splitNow=state.team
    if(state.team)state.merge()
    if(!splitNow&&e?.type==='pointerup'&&inHero()&&Math.max(reach,Math.hypot(e.clientX-ox,e.clientY-oy))<9)state.nextRole()
    if(dock==='aboutSlot'&&e?.type==='pointerup'&&pullStrength<.16&&!state.paused){
      state.buddy=({9:0,0:2,2:3,3:9})[form]??9
      pop()
    }
    onManual()
    down=null;rest=state.paused?1:0;dirty=true;press.target=x.target=y.target=0;wave.v=state.team?1.15:4.7;stage.classList.remove('held')
  }
  stage.onpointercancel=stage.onpointerup=stage.onlostpointercapture=release
  window.addEventListener('blur',()=>release())
  stage.onclick=e=>{if(e.detail===0&&inHero()){state.nextRole();pop(390)}}
  let prevY=window.scrollY
  window.addEventListener('scroll',()=>{scroll.target=clamp((window.scrollY-prevY)*.002,-.13,.13);prevY=window.scrollY},{passive:true})
  let lastInput=performance.now(),nextBlink=lastInput+2600,scrollLook=0,excited=false
  const portrait=document.querySelector('#portrait')
  function gaze(e){
    lastInput=performance.now()
    if(dock!=='aboutSlot'||state.paused||down!==null)return
    const r=stage.getBoundingClientRect()
    leanX.target=clamp((e.clientX-r.left-r.width/2)/140,-1,1)
    leanY.target=clamp((r.top+r.height/2-e.clientY)/130,-1,1)
  }
  window.addEventListener('pointermove',gaze,{passive:true})
  window.addEventListener('pointerdown',gaze,{passive:true})
  window.addEventListener('keydown',()=>{lastInput=performance.now()})
  let old=scrollY
  window.addEventListener('scroll',()=>{
    lastInput=performance.now()
    if(!state.paused&&dock==='aboutSlot'){leanY.target=scrollY>old?-1:1;scrollLook=lastInput+390}
    old=scrollY
  },{passive:true})
  portrait.onpointerenter=()=>{if(!state.paused){excited=true;wave.v=3}}
  portrait.onpointerleave=()=>{excited=false}
  function render(now){
    frame=requestAnimationFrame(render)
    const raw=(now-last)/1000;last=now
    if(document.hidden)return
    const pos=flight.tick(raw,down!==null)
    width=pos.width
    if(dock!==pos.id){
      dock=pos.id;invalidate();stage.dataset.dock=dock;stage.tabIndex=dock==='heroSlot'?0:-1
      stage.setAttribute('aria-label',dock==='mailSlot'?'Squish the envelope':dock==='heroSlot'?'Tap to swap or drag to split':'Press to squish the jelly')
    }
    if(key!==dock+state.role){
      key=dock+state.role
      colors=palette(dock,state.role)
      const [id,bg,ink,tint]=colors
      const root=document.documentElement
      for(const [k,v] of Object.entries({bg,ink,tint}))root.style.setProperty('--'+k,v)
      document.querySelector('meta[name=theme-color]').content=bg
      stage.dataset.form=String(id)
      brand(id,tint);invalidate()
    }
    if(pos.changed)dirty=true
    if(state.playing&&!dirty&&down===null&&phase>=1&&!pos.changed)return
        if(dock==='aboutSlot'&&state.buddy!==undefined)pos.shape=state.buddy
    else if(dock!=='aboutSlot')state.buddy=undefined
    if(pos.shape!==wanted){
      phase=pos.shape===form?Math.max(phase,1-phase):Math.min(phase,1-phase)
      wanted=pos.shape
      invalidate()
    }
    if(state.paused||state.team||window.scrollY>3||down!==null||!renderer)opening=3
    const boot=opening<.8
    if(boot){
      opening+=Math.min(raw||.016,.18)
      const t=clamp(opening/.62,0,1)
      canvas.style.scale=String(Math.max(.04,1-Math.pow(1-t,3)*Math.cos(t*5.8)))
      dirty=true
    }else if(canvas.style.scale)canvas.style.removeProperty('scale')
    if(dock==='aboutSlot'&&!state.paused)canvas.style.scale=String(1+.009*Math.sin(time*2))
    const target=state.team?1:partial
    if(dock==='aboutSlot'&&state.paused){leanX.target=leanY.target=0}
    if(state.paused&&!dirty&&down===null&&rest>.88&&teamPhase===target)return
    const step=state.paused?1:Math.min(.12,raw)*tuning.speed*(down!==null?4.7:2.05)
    teamPhase+=clamp(target-teamPhase,-step,step)
    const orbit=-angle*(1-clamp((teamPhase-.22)/.55,0,1))**2
    const dt=clamp(raw,0,.045)*tuning.speed
    if(!state.paused)time+=dt
    if(state.paused&&dirty&&down===null&&rest>.88){for(const s of springs){s.x=s.target;s.v=0}split=1}
    if(down!==null)rest=0
    else rest+=dt
    if(!state.paused&&raw>.026&&raw<1)slow+=raw>.1?4:1;else slow=Math.max(0,slow-1)
    if(slow>7){quality=Math.max(.25,quality*(raw>.075?.55:.85));slow=0}
    else if(raw<.020&&slow===0)quality=Math.min(1.35,quality+.004)
    const desired=clamp(Math.round(width*Math.min(quality,window.devicePixelRatio||1)/32)*32,96,768)
    if(Math.abs(desired-size)>=Math.max(48,size*.24)||(!pos.changed&&Math.abs(desired-size)>=32))size=desired
    phase=state.paused?1:Math.min(1,phase+Math.min(.12,raw)*tuning.speed/.88)
    if(phase>=.5&&form!==wanted){form=wanted;wave.v=state.paused?0:1.65;fallback()}
    const melt=Math.sin(phase*Math.PI)**2
    const k=state.paused?1:1-Math.exp(-dt*5.6)
    tint=mix(tint,rgb(tuning.tint||colors[3]),k);sky=mix(sky,rgb(colors[1]),k)
    x.tick(dt);y.tick(dt);lagX.target=x.x;lagY.target=y.x;lagX.tick(dt,82,10);lagY.tick(dt,82,10);press.tick(dt,210,18)
    leanX.tick(dt,72,14);leanY.tick(dt,72,14)
    wave.tick(dt,175,11);scroll.tick(dt,84,13);scroll.target*=Math.exp(-dt*9)
    flap.target=state.open?1:0;if(state.paused)flap.x=flap.target;else flap.tick(dt,115,16)
    split=Math.min(1,split+dt*.88)
    const bead=[detached[0]*(1-split),detached[1]*(1-split)+.43*Math.abs(Math.sin(6.28*split))*(1-split),.091*(1-split*split)]
    const buddy=dock==='aboutSlot'
    const sleeping=buddy&&!state.paused&&now-lastInput>20000
    if(scrollLook&&now>scrollLook){scrollLook=0;leanY.target=0}
    if(now>nextBlink+100)nextBlink=now+2000+Math.random()*3000
    const buddyBlink=state.paused?1:sleeping?.045:Math.min(1,Math.abs(now-nextBlink)/85)
    const lift=buddy?(state.paused?0:(sleeping?.018*Math.sin(time*1.9):excited?.093*Math.abs(Math.sin(time*8)):.026*Math.sin(time*2))):.038*Math.sin(time*1.39)-.11*(tuning.gravity-1)-scroll.x
    const beat=(time+.67*Math.sin(time*.43))%5.1
    values={orbit,awakening:clamp((opening-.21)*4,0,1),teamPhase,side,spotlight:state.spotlight,ink:tint,sky,cursor:[leanX.x,leanY.x],grab,pull:[x.x,y.x],follow:[lagX.x,lagY.x],clockTime:time,squeeze:press.x,wave:wave.x,melt,
      sway:pos.tilt*.43+scroll.x+x.x*.11,lift,blink:buddy?buddyBlink:Math.min(1,Math.abs(beat-2)*12),flap:flap.x,form,bead,
      gloss:tuning.roughness,transmission:tuning.transmission,ior:tuning.ior,lightPower:tuning.light,dropCount:Math.round(tuning.droplets*(1-pos.travel*.85))}
    stage.style.setProperty('--shadowScale',String(1-lift-melt*.5))
    if(renderer&&form===colors[0]&&teamPhase===0&&phase>=1&&!stamped.has(form)){
      const live=values
      values={...live,clockTime:0,awakening:1,blink:1,cursor:[0,0],pull:[0,0],sway:0,lift:0,wave:0,squeeze:0,dropCount:0,bead:[0,0,0],ink:rgb(colors[3]),sky:rgb(colors[1])}
      draw()
      if(renderer){captureIcon(canvas,form);stamped.add(form)}
      values=live
    }
    if(renderer)draw()
    else alt.style.transform='translate('+x.x*55+'px,'+(-y.x-lift)*55+'px) scale('+(1-melt*.55)+','+(1-press.x*.14-melt*.55)+')'
    dirty=false
  }
  frame=requestAnimationFrame(render)
  return {
    replay(){if(!state.paused)opening=0;invalidate()},
    route(){flight.measure();dirty=true},
    refresh(){invalidate()},
    dispose(){window.removeEventListener('resize',invalidate);cancelAnimationFrame(frame);flight.dispose();renderer?.dispose()}
  }
}
