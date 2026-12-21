import {readFileSync,writeFileSync} from 'node:fs'
const html=readFileSync(process.argv[2]||'../Forma/index.html','utf8')
writeFileSync('src/forma.js','export const formaHTML='+JSON.stringify(html).replaceAll('<','\\u003c')+'\n')
