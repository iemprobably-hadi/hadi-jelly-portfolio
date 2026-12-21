import {jellyButton} from './ui.js'
export function records(text,sep){
 let row=[],value='',quoted=false,closed=false
 const rows=[]
 function add(){row.push(value);value='';closed=false}
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n'
 for(let i=0;i<text.length;i++){
   const ch=text[i]
   if(quoted){
     if(ch!=='"')value+=ch
     else if(text[i+1]==='"'){value+='"';i++}
     else{quoted=false;closed=true}
   }else if(ch===sep)add()
   else if(ch==='\n'){
     if(value||row.length||closed){add();rows.push(row);row=[]}
   }else if(closed)throw Error('Unexpected text in row '+(rows.length+1))
   else if(ch==='"'){
     if(value)throw Error('Unexpected quote in row '+(rows.length+1))
     quoted=true
   }else value+=ch
 }
 if(quoted)throw Error('Close the final quoted field.')
 if(rows.length<2)throw Error('Include headings and at least one data row.')
 const keys=rows.shift().map(x=>x.trim())
 if(keys.includes('')||keys.length!==new Set(keys).size)throw Error('Give each column a unique heading.')
 return rows.map((r,i)=>{
   if(r.length!==keys.length)throw Error('Row '+(i+2)+' has '+r.length+' fields. Expected '+keys.length+'.')
   return Object.fromEntries(keys.map((k,j)=>[k,r[j]]))
 })
}
export function lookup(value,path){
 if(!path)return value
 if(!path.startsWith('/'))throw Error('Start with / or leave the pointer empty.')
 for(const token of path.slice(1).split('/')){
   if(/~(?![01])/.test(token))throw Error('Use ~0 for a tilde and ~1 for a slash.')
   const k=token.replace(/~1/g,'/').replace(/~0/g,'~')
   if(value===null||typeof value!=='object'||!Object.hasOwn(value,k)||Array.isArray(value)&&!/^([1-9]\d*|0)$/.test(k))throw Error('Path not found at “'+k+'”.')
   value=value[k]
 }
 return value
}
const sizeLabel=n=>n>1048576?(n/1048576).toFixed(2)+' MB':n>1024?(n/1024).toFixed(1)+' KB':n+' B'
export function workbench(host,kind,cache){
 const image=kind==='pixel',json=kind==='lens',saved=cache[kind]??={}
 const sample=json?'{"items":[{"name":"jelly","color":"violet","active":true},{"name":"orbit","color":"mint","active":false}]}':'id,city,timezone\n001,Lahore,Asia/Karachi\n002,Tokyo,Asia/Tokyo'
 const bench=document.createElement('div')
 bench.className='bench'
 const accept=image?'image/png,image/jpeg,image/webp':json?'.json,application/json':'.csv,.tsv,text/csv,text/tab-separated-values'
 bench.innerHTML='<div class="benchHead"><label class="jelly import">↑ Import '+(image?'image':json?'JSON':'CSV / TSV')+'<input id="upload" type="file" accept="'+accept+'"></label><span id="fileName"></span></div>'+
 (image?'<div class="art"><canvas id="preview" aria-label="Image preview"></canvas></div><div class="settings"><label>Width (px)<input type="number" id="width" min="1" max="4096"></label><label>Format<select id="format"><option>WebP</option><option>JPEG</option><option>PNG</option></select></label><label>Quality <output id="quality"></output><input type="range" min="10" max="100" id="amount"></label></div>':
 '<textarea aria-label="Input" id="raw" spellcheck="false"></textarea><div class="settings">'+
 (json?'<label>JSON Pointer<input id="pointer" placeholder="/items/0" autocomplete="off"></label>':'<label>Delimiter<select id="sep"><option>Comma</option><option>Tab</option><option>Semicolon</option></select></label>')+
 '<label>Output<select id="format">'+(json?'<option>Pretty JSON</option><option>Minified JSON</option>':'<option>JSON</option><option>NDJSON</option>')+'</select></label></div><textarea readonly id="out" spellcheck="false" aria-label="Output preview"></textarea>')+
 '<div class="readout"><span role="status" id="message"></span>'+jellyButton('exportFile','Export ↓','','dark')+'</div><div class="benchFoot"><small>Files stay in this tab</small><button type="button" id="example">Use sample</button></div>'
 host.append(bench)
 const get=id=>bench.querySelector('#'+id)
 let url='',file,ext='',ticket=0,read=0,timer=0
 function status(msg,invalid=false){
   get('message').textContent=msg
   get('message').classList.toggle('error',invalid)
   get('exportFile').disabled=invalid||!file
 }
 function finish(blob,suffix,msg){
   if(url)URL.revokeObjectURL(url)
   file=blob;ext=suffix;url=URL.createObjectURL(blob)
   get('exportFile').textContent='Export '+suffix.toUpperCase()+' ↓'
   status(msg)
 }
 function example(){
   read++;saved.name='Sample';saved.bytes=0
   if(image){
     saved.source?.close?.()
     const c=document.createElement('canvas');c.width=1200;c.height=550
     const ctx=c.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,620)
     sky.addColorStop(0,'#6140d7');sky.addColorStop(.58,'#ffa6b7');sky.addColorStop(1,'#ffb37d')
     ctx.fillStyle=sky;ctx.fillRect(0,0,1200,620)
     const glow=ctx.createRadialGradient(823,221,87,823,221,305)
     glow.addColorStop(0,'#ffedb9');glow.addColorStop(.015,'#ffa088');glow.addColorStop(1,'#ff786700')
     ctx.fillStyle=glow;ctx.fillRect(0,0,1200,620)
     for(const [j,color] of ['#aa60bb','#7940af','#412278','#21114b'].entries()){
       ctx.beginPath();ctx.moveTo(0,620)
       for(let x=0;x<=1200;x+=3)ctx.lineTo(x,266+68*j+Math.sin(x*.006+j*1.6)*73+Math.sin(x*.021+j*2)*16+Math.cos(x*.033+j*1.3)*8)
       ctx.lineTo(1200,620);ctx.fillStyle=color;ctx.fill()
     }
     saved.source=c;saved.width=960;saved.format=0;saved.amount=80
   }else{saved.text=sample;saved.pointer='';saved.format=0;saved.sep=0}
   restore()
 }
 function restore(){
   get('fileName').textContent=saved.name;get('format').selectedIndex=saved.format
   if(image){get('width').value=saved.width;get('amount').value=saved.amount}
   else{
     get('raw').value=saved.text
     if(json)get('pointer').value=saved.pointer
     else get('sep').selectedIndex=saved.sep
   }
   update()
 }
 function update(){
   const version=++ticket
   file=null;clearTimeout(timer);saved.format=get('format').selectedIndex
   if(image){
     const source=saved.source,w=Number(get('width').value),h=Math.max(1,Math.round(source.height*w/source.width))
     const format=get('format').value.toLowerCase()
     saved.amount=Number(get('amount').value)
     get('quality').textContent=format==='png'?'—':saved.amount+'%'
     get('amount').disabled=format==='png'
     if(!Number.isInteger(w)||w<1||w>4096||h>8192||w*h>16000000){status('Choose a valid size up to 4096 px wide.',true);return}
     saved.width=w;status('Encoding…')
     timer=setTimeout(()=>{
       const c=get('preview');c.width=w;c.height=h
       const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high'
       if(format==='jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
       ctx.drawImage(source,0,0,w,h)
       c.toBlob(blob=>{
         if(version!==ticket)return
         if(!blob||blob.type!=='image/'+format){status('Try a different output format.',true);return}
         finish(blob,format==='jpeg'?'jpg':format,w+' × '+h+' · '+(saved.bytes?sizeLabel(saved.bytes)+' → ':'')+sizeLabel(blob.size))
       },'image/'+format,saved.amount/100)
     },80)
   }else{
     saved.text=get('raw').value
     if(json)saved.pointer=get('pointer').value
     else saved.sep=get('sep').selectedIndex
     try{
       const obj=json?lookup(JSON.parse(saved.text),saved.pointer):records(saved.text,[',','\t',';'][saved.sep])
       const nd=!json&&saved.format
       const text=nd?obj.map(x=>JSON.stringify(x)).join('\n'):JSON.stringify(obj,null,saved.format?0:2)
       get('out').value=text.length>10000?text.slice(0,10000)+'\n… (preview truncated)':text
       const blob=new Blob([text],{type:nd?'application/x-ndjson':'application/json'})
       finish(blob,nd?'ndjson':'json',(json?'Valid JSON':obj.length+' rows')+' · '+sizeLabel(blob.size))
     }catch(e){get('out').value='';status(e.message,true)}
   }
 }
 async function loadFile(input){
   const version=++read
   ticket++;file=null;clearTimeout(timer);status('Reading…')
   try{
     if(input.size>(image?24:4)*1048576)throw Error(image?'Choose an image under 24 MB.':'Choose a text file under 4 MB.')
     if(image){
       if(!/^image\/(png|jpeg|webp)$/.test(input.type))throw Error('Choose a PNG, JPEG or WebP image.')
       const next=await createImageBitmap(input)
       if(version!==read){next.close();return}
       saved.source?.close?.()
       saved.source=next;saved.width=Math.min(4096,next.width);saved.bytes=input.size
     }else{
       const text=await input.text()
       if(version!==read)return
       saved.text=text;saved.pointer='';saved.sep=/\.tsv$/i.test(input.name)?1:0
     }
     saved.name=input.name;restore()
   }catch(e){if(version===read)status(e.message,true)}
 }
 get('upload').onchange=e=>{const f=e.target.files[0];if(f)loadFile(f);e.target.value=''}
 bench.oninput=e=>{if(e.target.id!=='upload')update()}
 bench.ondragover=e=>{e.preventDefault();bench.classList.add('over')}
 bench.ondragleave=()=>bench.classList.remove('over')
 bench.ondrop=e=>{e.preventDefault();bench.classList.remove('over');if(e.dataTransfer.files[0])loadFile(e.dataTransfer.files[0])}
 get('example').onclick=example
 get('exportFile').onclick=()=>{
   if(!file)return
   const a=document.createElement('a');a.href=url;a.download=saved.name.replace(/\.[^.]*$/,'')+'-output.'+ext
   bench.append(a);a.click();a.remove()
 }
 if(saved.name)restore();else example()
 return ()=>{ticket++;read++;clearTimeout(timer);if(url)URL.revokeObjectURL(url)}
}