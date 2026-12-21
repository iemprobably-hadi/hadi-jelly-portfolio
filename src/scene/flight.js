import {clamp,Spring} from '../physics.js'
export function flightPath(stage,state){
 const sx=new Spring(),sy=new Spring(),sw=new Spring()
 let points=[],dirty=true,first=true,last=''
 const mark=()=>{dirty=true}
 const watch=new ResizeObserver(mark)
 for(const node of document.querySelectorAll('main,main>section,.slot'))watch.observe(node)
 window.addEventListener('resize',mark)
 function measure(){
   const vh=innerHeight,vw=innerWidth,top=scrollY
   const bottom=Math.max(1,document.documentElement.scrollHeight-vh)
   points=[]
   for(const [id,shape] of [['heroSlot',state.role],['workSlot',8],['labSlot',state.role],['daySlot',11],['aboutSlot',9],['skillsSlot',10],['mailSlot',5]]){
     const node=document.getElementById(id)
     if(!node||!node.offsetWidth||id==='workSlot'&&document.getElementById('labSlot'))continue
     const r=node.getBoundingClientRect()
     const y=r.top+top+r.height/2,x=r.left+r.width/2
     let at=node.closest('section').getBoundingClientRect().top+top
     if(id==='labSlot')at=Math.max(at,y-vh*.50-41)
     if(id==='heroSlot')at=0
     const prev=points.at(-1)
     at=clamp(at,prev?prev.at+1:0,bottom)
     points.push({id,shape,x,y,width:node.offsetWidth,at,bend:Math.min(vw*.31,335)*(points.length%2?-1:1)})
   }
   dirty=false
 }
 function tick(raw,holding){
   if(dirty)measure()
   const i=Math.max(0,points.findLastIndex(p=>scrollY>=p.at))
   const a=points[i],b=points[i+1]||a
   const u=a===b?0:clamp((scrollY-a.at)/Math.max(1,b.at-a.at),0,1)
   const s=u*u*u*(10+u*(6*u-15)),travel=Math.sin(u*Math.PI)**2
   const dock=s<.48?a:b
   const w0=a.id==='heroSlot'&&state.team&&innerWidth>=930&&innerHeight>=620?a.width*1.32:a.width
   const standard=w0+(b.width-w0)*s
   const opening=a.id==='heroSlot'&&b.id==='workSlot'
   const mobile=innerWidth<821
   const pass=1-Math.pow(1-travel,2)
   const w=standard+(Math.min(standard,opening?(mobile?116:210):mobile?65:125)-standard)*pass
   const start=a.y-a.at,end=b.y-b.at
   const y=a===b?a.y-scrollY:start+(end-start)*s+travel*(innerHeight*(opening?.65:.48)-(start+end)*.5)
   const path=a.x+(b.x-a.x)*s
   const lane=a.id==='workSlot'||a.id==='skillsSlot'?.955:.046
   const x=path+(innerWidth*lane-path)*pass*(opening?.78:.96)
   const edge=Math.min(innerWidth*.48,w*.32+4)
   sx.target=clamp(x,edge,innerWidth-edge)
   sy.target=clamp(y,Math.min(innerHeight*.4,w*.29+23),innerHeight-w*.30-10)
   sw.target=w
   for(const spring of [sx,sy,sw]){
     if(first||state.paused||Math.abs(spring.target-spring.x)<.12&&Math.abs(spring.v)<1){
       spring.x=spring.target;spring.v=0
     }else spring.tick(clamp(raw,0,.055),520,43)
   }
   first=false
   const tilt=clamp(-sx.v*.00014,-.28,.28)
   const tx='translate3d('+(sx.x-260).toFixed(2)+'px,'+(sy.x-260).toFixed(2)+'px,0) rotate('+tilt.toFixed(4)+'rad) scale('+(sw.x/520).toFixed(5)+')'
   const changed=tx!==last
   if(changed){stage.style.transform=tx;last=tx}
   stage.classList.toggle('flying',!holding&&(Math.abs(sx.v)>135||Math.abs(sy.v)>180))
   return {id:dock.id,shape:dock.shape,width:sw.x,tilt,travel,changed}
 }
 return {tick,measure:mark,dispose(){watch.disconnect();window.removeEventListener('resize',mark)}}
}