const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),{resolve}=require("node:path"),{pathToFileURL,fileURLToPath}=require("node:url")
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(resolve('design/edition/前后对比.html')).href)
  fs.mkdirSync('qa',{recursive:true})
  await p.screenshot({path:'qa/compare.png'})
  for(let i=0;i<4;i++){
   await p.locator('nav button').nth(i).click()
   const dims=await p.locator("img").evaluateAll(els=>Promise.all(els.map(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight]})))
   assert.deepEqual(dims,[[1672,941],[1672,941]])
  }
  for(const [id,n] of [['old',100],['both',50],['new',0]]){
   await p.locator('#'+id).click()
   assert.equal(await p.locator('#slider').inputValue(),String(n))
  }
  await p.locator('#slider').press('ArrowRight')
  assert.equal(await p.locator('#slider').inputValue(),'1')
  const rect=await p.locator('#slider').boundingBox()
  await p.mouse.move(rect.x+10,rect.y+75)
  await p.mouse.down()
  await p.mouse.move(rect.x+rect.width*.73,rect.y+75,{steps:4})
  await p.mouse.up()
  assert(Math.abs(Number(await p.locator('#slider').inputValue())-73)<2)
  assert(fs.existsSync(fileURLToPath(await p.locator("a").evaluate(el=>el.href))))
  await p.setViewportSize({width:390,height:844})
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log("PASS four comparisons, keyboard, drag, small viewport and local play link")
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
