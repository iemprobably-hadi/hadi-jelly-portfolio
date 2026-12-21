export function soundscape(){
 let ctx,bus,playing=false,origin=0,pausedAt=0
 const tracks={}
 const fade=(node,v,time=.11)=>{
   if(!node)return
   const p=node.gain,t=ctx.currentTime
   p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+time)
 }
 function start(name,buffer){
   const t=tracks[name]||={gain:ctx.createGain(),source:null}
   if(t.source)t.source.stop()
   const s=t.source=ctx.createBufferSource()
   s.buffer=buffer;s.loop=true;s.loopEnd=name==='beat'?15:buffer.duration
   t.gain.gain.value=name==='beat'?(playing?.20:0):(playing?0:.105)
   s.connect(t.gain);t.gain.connect(bus)
   s.start(0,name==='beat'?(playing?ctx.currentTime-origin:pausedAt)%15:0)
 }
 function activate(){
   if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
   if(!window.AudioContext)return
   ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)
   bus.gain.value=0;fade(bus,1,.4);origin=ctx.currentTime
   for(const name of ['pad','beat']){
     fetch('/'+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buf=>start(name,buf)).catch(()=>console.warn('Music unavailable',name))
   }
 }
 function effect(which){
   if(!ctx||document.hidden)return
   const t=ctx.currentTime,noise=which==='death'||which==='air'
   const [duration,level,lo,hi]=({click:[.02,.035,1200,1200],jump:[.095,.026,350,970],boing:[.15,.081,220,440],air:[.3,.045,240,1640],death:[.22,.14,2400,75]})[which]||[.15,.08,220,440]
   const gain=ctx.createGain();gain.connect(bus)
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+(which==='air'?.1:.003))
   gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
   let source,pitch
   if(noise){
     source=ctx.createBufferSource();source.buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate)
     const a=source.buffer.getChannelData(0)
     for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
     const filter=ctx.createBiquadFilter();filter.type='bandpass';pitch=filter.frequency
     source.connect(filter);filter.connect(gain)
   }else{
     source=ctx.createOscillator();source.type=which==='jump'?'square':'sine'
     pitch=source.frequency;source.connect(gain)
   }
   pitch.setValueAtTime(lo,t)
   pitch.exponentialRampToValueAtTime(hi,t+duration*(which==='boing'?.42:1))
   if(which==='boing')pitch.exponentialRampToValueAtTime(lo,t+duration)
   source.start();source.stop(t+duration)
 }
 function game(on,reset=false){
   if(!ctx)return
   if(playing&&!on)pausedAt=ctx.currentTime-origin
   if(reset)pausedAt=0
   if(on&&(!playing||reset)){
     origin=ctx.currentTime-pausedAt
     playing=true
     if(tracks.beat)start('beat',tracks.beat.source.buffer)
   }
   playing=on
   fade(tracks.beat?.gain,on?.2:0,.055)
   fade(tracks.pad?.gain,on?0:.105,.22)
 }
 for(const ev of ['pointerdown','touchend','keydown','click'])window.addEventListener(ev,activate,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{if(ctx)fade(bus,document.hidden?0:1,.24)})
 document.addEventListener('click',e=>{if(e.target.closest('a,button:not(.stage)'))effect('click')})
 return {game,effect,clock:()=>ctx&&playing?ctx.currentTime-origin:null}
}