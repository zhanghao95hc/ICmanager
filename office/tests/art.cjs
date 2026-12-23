// Ensure the offline build embeds the current edition and Chrome decodes it.
const {readFileSync} = require('node:fs')
const {resolve} = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const entry = resolve(__dirname,'../../流片前夜_正式美术试玩.html')
const doc = readFileSync(entry, 'utf8')
const png = name=>readFileSync(resolve(__dirname,'../assets',name+'.png')).toString('base64')
for (const file of ['catalog','hires','instruments','leaves','panorama','staff','stories','surfaces','workshop']){
  assert(doc.includes(png('edition/'+file)),file+' missing from standalone HTML')
}
for (const old of ['team','materials']) assert(!doc.includes(png(old)),old+' still included')
console.log('PASS nine art atlases, both previous PNGs excluded')
;(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true})
  try{
    const p=await b.newPage({viewport:{width:1366,height:768}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(pathToFileURL(entry).href,{waitUntil:'networkidle'})
    await p.getByLabel('与林岚交谈').click()
    const checks = await p.evaluate(async ()=>{
      const result=[]
      for(const [selector,pseudo] of [['.portrait .face>span'],['.speaker .face>span'],['.vignette'],['.brand .enamel','::after']]){
        const el=document.querySelector(selector)
        const bg=getComputedStyle(el,pseudo).backgroundImage
        if(!bg.startsWith('url("data:image/png')) throw Error('No embedded PNG for '+selector)
        const img=new Image()
        img.src=bg.slice(5,-2)
        await img.decode()
        result.push([selector,img.naturalWidth,img.naturalHeight])
      }
      return result
    })
    for (const [sel,w,h] of checks) assert(w>=900 && h>=900,sel+' invalid atlas dimensions')
    const offsets=await p.locator('.portrait .face>span').evaluateAll(els=>els.map(e=>getComputedStyle(e).backgroundPosition))
    assert.equal(new Set(offsets).size,4)
    assert.deepEqual(errors,[])
    console.log('PASS portrait, dialogue, event and HUD artwork decoded', checks)
  }finally{await b.close()}
})().catch(error=>{console.error(error);process.exitCode=1})

