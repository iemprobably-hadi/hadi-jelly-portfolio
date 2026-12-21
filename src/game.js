export const beat=60/128
export const chart=[]
let mark=4,road=0
for(const [i,kind] of 'spike spike block spike spike gap step pad spike orb double gap portal spike step gap double portal pad double orb gap block step spike portal gap step double portal double pad gap double step orb double gap spike double'.split(' ').entries()){
  const speed=210+157*(1-Math.exp(-i/18))
  const space=i===0?4:i<6?5:i<13?4:i<27?3:kind==='portal'||chart[i-1].kind==='portal'||chart[i-1].kind==='pad'?3:2
  if(i)mark+=space
  road+=space*beat*speed
  const width=kind==='gap'?58+Math.min(92,i*2.45):kind==='step'?90:kind==='double'?60:kind==='block'?44:34
  chart.push({kind,at:mark*beat,road,speed,width})
}
export const end=chart.at(-1).at+beat*3
export const fresh=()=>({t:0,x:0,y:0,v:0,angle:0,flip:false,index:0,score:0,buffer:0,held:false,floor:true,used:new Set(),squish:0})
export function advance(g,dt,sfx=()=>{}){
  if(g.dead||g.won)return
  g.t+=dt
  while(g.index<chart.length&&g.t>=chart[g.index].at)g.index++
  const curr=chart[Math.min(g.index,chart.length-1)]
  g.x=curr.road+(g.t-curr.at)*curr.speed
  const prev=g.y
  function launch(speed){
    g.v=speed;g.floor=false;g.buffer=0;g.squish=-.15;sfx('jump')
  }
  if(g.floor&&(g.held||g.buffer>0))launch(495)
  g.buffer=Math.max(0,g.buffer-dt)
  g.v-=1330*dt;g.y+=g.v*dt
  g.squish*=Math.exp(-15*dt)
  let floor=0
  for(let j=Math.max(0,g.index-2);j<Math.min(g.index+2,chart.length);j++){
    const o=chart[j],x=o.road-g.x,d=Math.abs(x),half=o.width/2
    if(x< -half-12)g.score=Math.max(g.score,j+1)
    if(o.kind==='gap'&&d<half-7)floor=-90
    if(d<half+10){
      switch(o.kind){
        case 'portal':
          if(x<=0&&!g.used.has(j)){g.used.add(j);g.flip=!g.flip;g.y=182-Math.max(0,g.y);g.v=0;g.floor=false;sfx('air')}
          break
        case 'pad':if(!g.used.has(j)&&g.y<13){launch(598);g.used.add(j)}break
        case 'orb':if(!g.used.has(j)&&g.buffer>0&&Math.abs(g.y-52)<41){launch(448);g.used.add(j)}break
        case 'step':case 'block':{
          const h=o.kind==='step'?40:51
          if(prev>=h-3&&g.v<=0)floor=h
          else if(g.y<h-4)g.dead=true
          break
        }
        case 'spike':case 'double':{
          const center=o.kind==='double'?Math.abs(d-15):d
          const h=34*(1-Math.max(0,center-9)/(o.kind==='double'?15:17))
          if(g.y+3<h)g.dead=true
        }
      }
    }
  }
  if(g.y< -6)g.dead=true
  if(g.y<=floor&&g.v<=0){
    if(!g.floor)g.squish=.26
    g.y=floor;g.v=0;g.floor=true;g.angle=0
  }else{g.floor=false;g.angle+=dt*6.34}
  if(g.t>=end)g.won=true
}
export function jump(host,state){
 host.innerHTML='<canvas tabindex="0" id="game" width="1120" height="540" role="button" aria-label="Pulse Jump. Tap or hold to jump. Escape freezes."></canvas><output id="score"></output><small>Tap, Space or ↑ to jump · Hold to repeat · Esc to freeze</small>'
 const canvas=host.querySelector('canvas'),c=canvas.getContext('2d'),score=host.querySelector('output')
 const scale=innerWidth<600?1.25:2
 canvas.width=560*scale;canvas.height=Math.round(270*scale)
 c.scale(scale,scale)
 const audio=state.audio
 let g=fresh(),running=false,attempt=0,mode='Tap to start',frame=0,last=0,time=0,particles=[],shake=0,visible=false,record=0,best=0,accent
 try{record=+localStorage.pulseBest||0;best=+localStorage.pulsePercent||0}catch{}
 function save(){
   try{localStorage.pulseBest=record;localStorage.pulsePercent=best}catch{}
 }
 function reset(){
   const wasHeld=g.held;g=fresh();g.held=wasHeld;attempt++;time=0;last=0;audio.game(true,true)
 }
 function press(){
   if(!running){
     accent=getComputedStyle(document.documentElement).getPropertyValue('--tint').trim()
     if(!attempt||g.won)reset()
     else audio.game(true)
     state.playing=true;running=true;mode='';last=0
   }
   g.held=true;g.buffer=.1
 }
 function release(){g.held=false}
 function freeze(){
   if(!running)return
   release();save();state.playing=false;running=false;mode='Tap to resume';audio.game(false);draw()
 }
 function key(e){
   if(e.key==='Escape'){freeze();return}
   if(!visible||e.repeat||!['Space','ArrowUp'].includes(e.code)||e.target.closest('button,a,input,select,textarea,dialog')||document.querySelector('dialog[open]'))return
   e.preventDefault();press()
 }
 const up=e=>{if(['Space','ArrowUp'].includes(e.code))release()}
 const hide=()=>{if(document.hidden)freeze()}
 const watcher=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>.5;if(!visible)freeze();else draw()},{threshold:[0,.5,1]})
 watcher.observe(canvas)
 canvas.onpointerdown=e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);press()}}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 window.addEventListener('keydown',key);window.addEventListener('keyup',up)
 document.addEventListener('visibilitychange',hide)
 function rect(x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
 function tri(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x,y-h);c.lineTo(x+w/2,y);c.fill()}
 function grad(y,h,...colors){const a=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
 function draw(){
   const hue=244+Math.floor(g.score/8)*38,beatLight=state.paused?0:(1-(g.t/beat%1))**4
   c.save()
   if(shake>0&&!state.paused)c.translate(Math.sin(time*84)*shake,Math.cos(time*103)*shake*.65)
   c.fillStyle=grad(0,230,'hsl('+hue+' 57% 18%)','hsl('+(hue+43)+' 65% '+(49+beatLight*12)+'%)','#ffb390');c.fillRect(-8,-8,576,290)
   for(let i=0;i<46;i++){
     const x=((i*171.2-.041*g.x)%580+580)%580,y=(i*87)%155
     dot(x,y,.7+beatLight*.82,'#fff9')
     if(i%7===0)rect(x-.5,y-3,1,6,1,'#fff8')
   }
   c.shadowBlur=40;c.shadowColor='#ffca8b';dot(384,108,39+beatLight*3,grad(65,81,'#fffad2','#ffa98a'));c.shadowBlur=0
   for(let i=0;i<3;i++){
     const offset=g.x*[.067,.128,.255][i]
     c.beginPath();c.moveTo(-12,240)
     for(let x=-12;x<=576;x+=6){
       const u=x+offset
       c.lineTo(x,147+i*27+17*Math.sin(.021*u+2*i)+6*Math.cos(.085*u)+7*Math.sin(.037*u))
     }
     c.lineTo(576,240);c.fillStyle='hsl('+(hue+i*5)+' 50% '+(44-11*i)+'%)';c.fill()
   }
   c.save()
   if(g.flip){c.translate(0,267);c.scale(1,-1)}
   const terrain=grad(210,67,'#ffffff','#cdbefa','#603da1','#241740','#1e133b')
   const objects=chart.map((o,i)=>({...o,i,x:102+o.road-g.x})).filter(o=>o.x> -110&&o.x<664)
   let left=-12
   for(const o of objects.filter(o=>o.kind==='gap')){
     if(o.x-o.width/2>left)rect(left,210,o.x-o.width/2-left,72,3,terrain)
     left=o.x+o.width/2
   }
   if(left<575)rect(left,210,575-left,72,3,terrain)
   for(const {kind,x,width:w,i} of objects){
     if(kind==='gap')continue
     if(kind==='spike'||kind==='double'){
       for(const d of kind==='spike'?[0]:[-15,15]){
         tri(x+d,210,kind==='spike'?34:30,37,'#fff3d6')
         tri(x+d,210,25,31,grad(176,35,'#fff1c9','#ff386e','#551538'))
         tri(x+d-4,209,6,20,'#ffadc9')
       }
     }else if(kind==='block'||kind==='step'){
       const h=kind==='step'?40:51
       rect(x-w/2,210-h,w,h,6,grad(210-h,h,'#f2ffff','#48caf6','#372485'))
       rect(x-w/2+4,214-h,w-8,4,3,'#fff8')
     }else if(kind==='portal'){
       c.beginPath();c.ellipse(x,119,18+beatLight*4,91,0,0,7)
       c.fillStyle='#56ffff30';c.fill();c.lineWidth=4;c.strokeStyle='#81fff4';c.stroke()
       rect(x-3,105,6,32,3,'#fff');tri(x,113,22,16,'#fff')
     }else if(!g.used.has(i)){
       if(kind==='orb'){dot(x,145,17+beatLight*5,'#ffe86356');dot(x,145,12,'#ffeb68');dot(x-3,141,5,'#fff')}
       else{rect(x-18,200,36,10,5,'#ffee52');tri(x,194,22,10,'#fff')}
     }
   }
   c.translate(102,197-g.y);c.rotate(g.angle);c.scale(1+g.squish,1-g.squish)
   rect(-14,-14,28,28,7,'white');rect(-13,-13,26,26,6,grad(-13,26,'#c7faff',accent||'#176ae6','#191458'))
   rect(-9,-11,14,3,2,'white')
   for(const x of [-3,7]){dot(x,0,3,'#161034');dot(x-1,-1,1,'white')}
   c.restore()
   for(const p of particles)dot(p.x,p.y,p.life*8,'#fff5c6')
   c.restore()
   const percent=Math.min(100,Math.floor(100*g.t/end))
   rect(18,15,394,8,4,'#0e0b3288');if(percent)rect(18,15,3.94*percent,8,4,'#84fff0')
   c.fillStyle='white';c.font='600 14px system-ui';c.fillText(percent+'%',421,24);c.fillText('Try '+(attempt||1),485,24)
   if(mode){
     rect(174,96,212,56,28,'#1c1244e8');c.fillStyle='white';c.font='bold 21px system-ui';c.textAlign='center';c.fillText(mode,280,131);c.textAlign='start'
   }
   const line='Score '+g.score+' · Best '+record+' · '+best+'%'
   if(score.textContent!==line)score.textContent=line
   canvas.dataset.status=running?'running':mode
   canvas.dataset.attempt=String(attempt)
 }
 function loop(now){
   frame=requestAnimationFrame(loop)
   if(!running||document.hidden)return
   const dt=last?(now-last)/1000:0;last=now
   time=audio.clock()??(time+dt)
   shake=Math.max(0,shake-45*dt)
   for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
   particles=particles.filter(p=>p.life>0)
   while(g.t+1/120<=time&&!g.dead&&!g.won)advance(g,1/120,audio.effect)
   const percent=Math.min(100,Math.floor(100*g.t/end))
   if(g.score>record||percent>best){record=Math.max(record,g.score);best=Math.max(best,percent);save()}
   if(g.dead){
     audio.effect('death');shake=7
     if(!state.paused)particles=Array.from({length:24},()=>({x:102,y:g.flip?70+g.y:197-g.y,vx:Math.random()*450-225,vy:Math.random()*380-190,life:.35}))
     reset()
   }
   if(g.won){freeze();mode='Clear! Tap to retry'}
   draw()
 }
 accent=getComputedStyle(document.documentElement).getPropertyValue('--tint').trim()
 draw();frame=requestAnimationFrame(loop)
 return ()=>{state.playing=false;watcher.disconnect();cancelAnimationFrame(frame);audio.game(false);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);document.removeEventListener('visibilitychange',hide)}
}