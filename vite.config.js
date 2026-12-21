import {defineConfig} from 'vite'
import {profile} from './src/data/portfolio.js'
import {esc} from './src/ui.js'
export default defineConfig({
 build:{rollupOptions:{output:{manualChunks:{three:['three']}}}},
 plugins:[{
  name:'portfolio-metadata',
  transformIndexHtml(html){
    const {title,description,image,url}=profile.seo
    return html.replace(/<title>.*?<\/title>/,'<title>'+esc(title)+'</title>')
     .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+esc(description)+'">')
     .replace('<!--social-->',Object.entries({title,description,type:'website',image:url&&image?new URL(image,url).href:image,url})
       .filter(([,v])=>v).map(([key,v])=>'<meta property="og:'+key+'" content="'+esc(v)+'">').join('\n'))
  }
 }]
})
