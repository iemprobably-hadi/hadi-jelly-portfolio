import {$,esc,jellyButton} from './ui.js'

export function scheduleStudy(rows,daily){
  const days=[],missing=[]
  let cursor=0
  for(const [name,hours,deadline] of [...rows].sort((a,b)=>a[2]-b[2])){
    let left=hours
    while(left>0&&cursor<deadline*daily){
      const day=Math.floor(cursor/daily)
      const block=Math.min(left,daily-cursor%daily)
      days[day]??=[]
      days[day].push([name,block])
      cursor+=block;left-=block
    }
    if(left>0)missing.push([name,left])
  }
  return {days,missing}
}
export function splitBill(rows){
  const total=rows.reduce((sum,row)=>sum+row[1],0)
  const base=Math.floor(total/rows.length),extra=total%rows.length
  const balances=rows.map(([name,paid],i)=>({name,value:paid-base-Number(i<extra)}))
  const transfers=[]
  for(const from of balances.filter(x=>x.value<0)){
    for(const to of balances.filter(x=>x.value>0)){
      const amount=Math.min(-from.value,to.value)
      if(!amount)break
      transfers.push([from.name,to.name,amount])
      from.value+=amount;to.value-=amount
    }
  }
  return {total,base,extra,transfers}
}

export function tool(host,kind,cache){
  const study=kind==='study'
  const sample=()=>study?[['DSA',4,2],['Calculus',3,3],['Physics',2,5]]:[['Hadi',2400],['Ali',600],['Sara',0]]
  const money=n=>'Rs '+n.toLocaleString('en-US')
  let rows=cache[kind]?.rows||sample()
  let daily=cache[kind]?.daily||2
  const label=study?'subject':'person'
  function render(){
    host.innerHTML='<form class="utility" autocomplete="off">'+
      (study?'<label class="capacity">Hours available per day <input id="capacity" type="number" step=".5" min=".5" max="24" value="'+daily+'" required></label>':'<strong>Paid by each person · PKR</strong>')+
      '<div class="entries '+kind+'"><div class="fields">'+(study?'<span>Subject</span><span>Hours</span><span>Days left</span>':'<span>Name</span><span>Paid (Rs)</span>')+'<span></span></div>'+
      rows.map(([name,value,days],i)=>'<div class="fields">'+
        '<input maxlength="24" required aria-label="'+label+' '+(i+1)+'" value="'+esc(name)+'">'+
        '<input required type="number" aria-label="'+(study?'Hours':'Paid')+' '+(i+1)+'" min="'+(study?'.5':'0')+'" max="'+(study?'300':'99999999')+'" step="'+(study?'.5':'1')+'" value="'+esc(value)+'">'+
        (study?'<input type="number" required min="1" max="90" step="1" aria-label="Days left '+(i+1)+'" value="'+esc(days)+'">':'')+
        '<button type="button" class="delete" data-index="'+i+'" aria-label="Remove '+label+' '+(i+1)+'" '+(rows.length<=(study?1:2)?'disabled':'')+'>×</button></div>').join('')+
      '</div><div class="actions">'+jellyButton('addRow','+ Add '+label)+jellyButton('sample','Reset')+'</div><div class="result" aria-live="polite"></div></form>'
    const form=host.querySelector('form')
    function update(){
      rows=Array.from(form.querySelectorAll('.fields:not(:first-child)'),row=>Array.from(row.querySelectorAll('input'),(el,i)=>i===0?el.value.trim():el.value))
      daily=study?form.querySelector('#capacity').value:2
      cache[kind]={rows,daily}
      const result=form.querySelector('.result')
      const names=rows.map(row=>row[0].toLowerCase())
      if(!form.checkValidity()||names.some(n=>!n)||new Set(names).size!==names.length){
        result.textContent='Use a different name for each row and complete the highlighted fields.'
        return
      }
      const data=rows.map(([name,n,d])=>[esc(name),Number(n),Number(d)])
      if(study){
        const {days,missing}=scheduleStudy(data,+daily)
        result.innerHTML=(missing.length?'<strong>Time shortfall</strong><p>'+missing.map(([n,h])=>n+' · '+h+'h').join(', ')+'</p>':'<strong>Everything fits before the exams.</strong>')+
          '<ol>'+days.map((plan,i)=>'<li><b>'+(i?'Day '+(i+1):'Today')+'</b><span>'+plan.map(([n,h])=>n+' '+h+'h').join(' · ')+'</span></li>').join('')+'</ol>'
      }else{
        const {total,base,extra,transfers}=splitBill(data)
        result.innerHTML='<strong>'+money(total)+' total · '+money(base)+' each</strong>'+
          (extra?'<p>Add Rs 1 to the share of '+data.slice(0,extra).map(a=>a[0]).join(', ')+'.</p>':'')+
          (transfers.length?'<ol>'+transfers.map(([a,b,n])=>'<li><span>'+a+' → '+b+'</span><b>'+money(n)+'</b></li>').join('')+'</ol>':'<p>All settled.</p>')
      }
    }
    form.onsubmit=e=>e.preventDefault()
    form.oninput=update
    $('#addRow').disabled=rows.length>=8
    $('#addRow').onclick=()=>{rows.push(study?['',1,1]:['',0]);render();host.querySelector('.fields:last-child input').focus()}
    $('#sample').onclick=()=>{rows=sample();daily=2;render()}
    form.querySelectorAll('.delete').forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.index,1);render()})
    update()
  }
  render()
}
