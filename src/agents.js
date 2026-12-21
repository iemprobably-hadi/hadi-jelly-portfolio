import {roles} from './data/portfolio.js'
import {$,all} from './ui.js'

const icons=new Map()
function applyIcon(url,index){
 const favicon=$('link[rel="icon"]')
 favicon.type=url.startsWith('data:image/png')?'image/png':'image/svg+xml'
 favicon.href=url
 favicon.dataset.role=String(index)
 for(const image of all('.agentMark'))image.src=url
}
// Use a distinct vector at startup. Once rendered, replace it with a
// high-resolution snapshot from the same material as the physical agent.
export function flatIcon(index,tint){
 const stroke=['M50 13V87M18 31L82 69M18 69L82 31','M22 34L9 50L22 66M78 34L91 50L78 66M42 80L58 20','M23 36Q50 33 77 36L88 74L64 56H36L12 74Z','M50 14L86 50L50 86L14 50Z M34 50H66','M50 50C0 -8 0 108 50 50S100 108 50 50','M15 27H85V73H15Z M15 27L50 56L85 27','M18 26H40L50 36L60 26H82V78H18Z','M50 18A32 32 0 1 1 49 18Z','M16 36H84V76H16Z M37 30V21H63V30','M21 65 Q16 15 50 19 Q86 16 80 69 Q76 84 50 77 Q14 85 21 65Z','M12 50H88M27 17L73 83M27 83L73 17','M15 62L37 40L52 56L82 24']
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="shine" x2=".4" y2="1"><stop stop-color="white"/><stop offset=".29" stop-color="'+tint+'"/><stop offset="1" stop-color="'+tint+'"/></linearGradient></defs><path d="'+stroke[index]+'" stroke="url(#shine)" opacity=".92" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(index===1?15:23)+'" fill="'+([0,1,4,10].includes(index)?'none':tint)+'"/><ellipse cx="46" cy="10" rx="6" ry="2.4" fill="white" opacity=".8"/><g fill="#1c1141"><ellipse cx="44" cy="49" rx="3.3" ry="5"/><ellipse cx="56" cy="49" rx="3.3" ry="5"/></g><g fill="white"><circle cx="43" cy="47" r="1.3"/><circle cx="55" cy="47" r="1.3"/></g></svg>'
}
export function brand(index,tint=roles[index]?.[5]){
 applyIcon(icons.get(index)||'data:image/svg+xml,'+encodeURIComponent(flatIcon(index,tint)),index)
}
export function captureIcon(canvas,index){
 if(icons.has(index))return
 const stamp=document.createElement('canvas')
 stamp.width=stamp.height=96
 const side=canvas.width*.735
 stamp.getContext('2d').drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,side,side,0,0,96,96)
 const url=stamp.toDataURL()
 icons.set(index,url)
 applyIcon(url,index)
}
export function teamUI(state,sculpture,manual,pop,openProject){
 const panel=$('#agents'),stage=$('.stage')
 function team(next,focus=false){
   if(next===state.team)return
   manual()
   state.team=next;state.spotlight=3
   $('#home').classList.toggle('teamMode',next)
   panel.hidden=!next
   if(next&&document.activeElement===stage&&!stage.classList.contains('held'))stage.blur()
   stage.tabIndex=next?-1:0
   stage.classList.toggle('separated',next)
   $('.big').textContent=next?'My team':roles[state.role][1]
   $('#intro').textContent=next?'Ada designs · Bit codes · Pip tests':roles[state.role][2]
   $('#status').textContent=next?'Design, development and testing.':'Agents merged.'
   sculpture.refresh()
 }
 state.split=()=>team(true)
 state.merge=()=>team(false)

}
const looks={workSlot:[8,'#b7ddff','#112857','#176ae6'],daySlot:[11,'#ffe1ad','#50210d','#e95c0a'],aboutSlot:[9,'#ffcce7','#511638','#c72178'],skillsSlot:[10,'#a9eedc','#063c38','#008071'],mailSlot:[5,'#cfc7ff','#2e1b59','#6336ef']}
export function palette(dock,i){return looks[dock]||[i,...roles[i].slice(3)]}