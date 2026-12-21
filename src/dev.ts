import {controls} from './projects.js'
export function panel(actor:{refresh:()=>void}){
 const d=document.createElement('details')
 d.className='debug glass'
 d.innerHTML='<summary>Studio controls</summary><div></div>'
 document.body.append(d)
 controls(d.querySelector('div'),actor,true)
 for(const key of ['bg','ink']){
   const label=document.createElement('label')
   const input=document.createElement('input')
   input.type='color'
   input.value=getComputedStyle(document.documentElement).getPropertyValue('--'+key).trim()
   input.oninput=()=>document.documentElement.style.setProperty('--'+key,input.value)
   label.append(key,input);d.append(label)
 }
}
