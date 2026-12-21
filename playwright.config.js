import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'./tests',testMatch:'browser.spec.js',workers:1,timeout:95000,
 use:{actionTimeout:16000,baseURL:'http://127.0.0.1:5173'},
 webServer:{command:'npm run preview -- --port 5173 --host 127.0.0.1 --strictPort',url:'http://127.0.0.1:5173',reuseExistingServer:true}
})
