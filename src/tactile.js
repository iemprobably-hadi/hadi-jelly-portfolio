import {SpringValue} from '@react-spring/web'
import {clamp} from './physics.js'
export function tactile(state){
 const box=document.createElement('div')
 box.setAttribute('aria-hidden','true')
 box.innerHTML='<svg width="0" height="0" style="position:absolute;width:0;height:0"><defs>'+
 [1.25,3.8].map((r,i)=>'<filter id="gel'+i+'" x="-12%" y="-20%" width="124%" height="150%" color-interpolation-filters="sRGB">'+
 '<feGaussianBlur in="SourceAlpha" stdDeviation="'+r+'" result="skin"/>'+
 '<feSpecularLighting in="skin" surfaceScale="'+(r*2.7)+'" specularConstant=".92" specularExponent="24" lighting-color="#fff" result="shine"><feDistantLight azimuth="232" elevation="44"/></feSpecularLighting>'+
 '<feComposite in="shine" in2="SourceAlpha" operator="in" result="spec"/>'+
 '<feComposite in="SourceGraphic" in2="spec" operator="arithmetic" k1="0" k2="1" k3=".43" k4="0"/></filter>').join('')+'</defs></svg>'
 document.body.append(box)
 const select='header,nav a,.brand,button:not(.stage,#buddy),.edge a,.rolebox,#project,#demo,.heading h2,.intro,.big,#portrait,#about article,#skills h2,.sample,#contact h2,.statusCard,footer a,.projectCard,.person'
 const springs=new WeakMap()
 let held,prevent=null
 function body(el){
   if(springs.has(el))return springs.get(el)
   const point={x:0,y:0,p:0,speed:0}
   function paint(){
     const {x,y,p,speed}=point
     const k=el.matches('header,#demo,#project,#about article,.statusCard,.projectCard,#portrait,.intro,.big')?.28:1
     const ax=Math.abs(x),ay=Math.abs(y)
     el.style.scale=(1+k*(.046*p+.0036*ax-.0018*ay))+' '+(1+k*(-.126*p+.004*ay-.0018*ax))
     el.style.rotate=(x*.18*k+speed*.38)+'deg'
     el.style.translate=(x*.62)+'px '+(y*.65+p*k*2)+'px'
     el.style.setProperty('--bend',(x*.36)+'px')
   }
   const data={}
   for(const key of Object.keys(point))data[key]=new SpringValue(0)
   const to=(args,fast=false)=>{for(const [key,v] of Object.entries(args))data[key].start({to:v,onChange:value=>{point[key]=typeof value==='number'?value:data[key].get();paint()},config:{tension:fast?560:315,friction:fast?27:13}})}
   springs.set(el,to);return to
 }
 function light(el,e){
   const r=el.getBoundingClientRect(),rx=clamp((e.clientX-r.left)/r.width,0,1),ry=clamp((e.clientY-r.top)/r.height,0,1)
   el.style.setProperty('--x',rx*100+'%');el.style.setProperty('--y',ry*100+'%')
   el.style.transformOrigin=(70-40*rx)+'% '+(70-40*ry)+'%'
 }
 const target=e=>e.target.closest?.(select)
 document.addEventListener('pointerover',e=>{
   const el=target(e)
   if(state.paused||held||!el||el.contains(e.relatedTarget)||e.pointerType==='touch')return
   body(el)({p:-.28,y:-1})
   const bar=el.closest('header')
   if(bar&&bar!==el)body(bar)({p:.13})
 })
 document.addEventListener('pointerout',e=>{
   const el=target(e);if(state.paused||held||!el||el.contains(e.relatedTarget))return
   body(el)({p:0,y:0,x:0})
   const bar=el.closest('header');if(bar)body(bar)({p:0})
 })
 document.addEventListener('pointerdown',e=>{
   prevent=null
   if(state.paused||!e.isPrimary||e.button!==0||e.target.closest('.stage,#buddy,input,#game,iframe'))return
   const el=target(e);if(!el)return
   light(el,e)
   held={el,px:e.clientX,py:e.clientY,last:e.clientX,time:e.timeStamp,depth:el.parentElement.closest(select)}
   el.classList.add('pressing');body(el)({p:1},true)
   if(held.depth)body(held.depth)({p:.62})
 },true)
 document.addEventListener('dragstart',e=>{if(held)e.preventDefault()})
 document.addEventListener('pointermove',e=>{
   if(state.paused)return
   const el=held?.el||target(e)
   if(!el)return
   light(el,e)
   const parent=el.parentElement.closest('header,.rolebox,#project,#demo,.projectCard')
   if(parent)light(parent,e)
   if(!held)return
   const x=e.clientX-held.px,y=e.clientY-held.py,d=Math.hypot(x,y)
   const v=clamp((e.clientX-held.last)/Math.max(4,e.timeStamp-held.time),-4,4)
   held.time=e.timeStamp;held.last=e.clientX
   if(d>10)prevent=el
   const force=29*Math.tanh(d/36)/Math.max(1,d)
   body(el)({x:x*force,y:y*force,speed:v,p:1-Math.min(.68,d*.012)},true)
   if(held.depth)body(held.depth)({x:x*force*.27,y:y*force*.31})
 },{passive:true})
 function up(){
   if(!held)return
   for(const el of [held.el,held.depth])if(el){el.classList.remove('pressing');body(el)({x:0,y:0,p:0,speed:0})}
   held=null
   setTimeout(()=>prevent=null,300)
 }
 for(const k of ['blur','pointercancel','pointerup'])window.addEventListener(k,up)
 document.addEventListener('click',e=>{if(prevent&&e.detail&&(prevent.contains(e.target)||e.target.contains(prevent))){e.preventDefault();e.stopImmediatePropagation()}prevent=null},true)
 document.addEventListener('keydown',e=>{if(!state.paused&&!e.repeat&&target(e)&&['Enter',' '].includes(e.key)){const spring=body(target(e));spring({p:1});setTimeout(()=>spring({p:0}),80)}})
 const enter=new IntersectionObserver(entries=>{for(const item of entries)if(item.isIntersecting&&!state.paused){const to=body(item.target);to({p:.48,y:12},true);setTimeout(()=>to({p:0,y:0}),102)}},{threshold:.26})
 document.querySelectorAll('.content h2,#project,#demo,.statusCard,.projectCard').forEach(n=>enter.observe(n))
}