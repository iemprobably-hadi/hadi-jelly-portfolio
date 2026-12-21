import {test,expect} from '@playwright/test'
for(const width of [390,768,1366])test('portfolio '+width,async({page})=>{
 await page.setViewportSize({width,height:844})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/')
 await expect(page.locator('#links a[rel*=noopener]')).toHaveCount(5)
 await expect(page.locator('.projectCard')).toHaveCount(5)
 for(const [n,id] of [['home',0],['work',8],['day',11],['about',9],['skills',10],['contact',5]]){
  await page.evaluate(n=>document.getElementById(n).scrollIntoView({behavior:'instant'}),n)
  await page.waitForFunction(id=>document.querySelector('link[rel=icon]').dataset.role===String(id),id)
  if(n==='about')await page.waitForFunction(()=>document.querySelector('#portrait img').naturalWidth>0)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
 }
 await page.click('#show0')
 await page.click('#formaOpen')
 await expect(page.locator('#formaDialog')).toBeVisible()
 await page.keyboard.press('Escape')
 await page.click('#show1')
 await page.click('#game')
 await page.keyboard.press('Escape')
 await expect(page.locator('#game')).toHaveAttribute('data-status','Tap to resume')
})
