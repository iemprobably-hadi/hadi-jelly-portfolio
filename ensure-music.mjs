import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'

const dest = new URL('./public/pad.mp3',import.meta.url)
if (!existsSync(dest)) {
  console.log('Retrieving the CC0 ambient track from the live portfolio…')
  const res = await fetch('https://hadi-jelly-portfolio.vercel.app/pad.mp3')
  if (!res.ok || !res.headers.get('content-type')?.includes('audio/')) throw Error('Place pad.mp3 in public/ before building.')
  const audio = new Uint8Array(await res.arrayBuffer())
  if (audio.length !== 652364) throw Error('The music file has changed. Use the offline copy of pad.mp3.')
  await writeFile(dest,audio,{flag:'wx'})
}
