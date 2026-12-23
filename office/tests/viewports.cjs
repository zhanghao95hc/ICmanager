const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
require('node:fs').mkdirSync('qa',{recursive:true})
const entry=pathToFileURL(resolve(__dirname,'../../流片前夜_正式美术试玩.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1280,height:800}})
 p.on('pageerror',console.error);await p.goto(entry,{waitUntil:'networkidle'})
 await p.getByLabel('暂停').click()
 for(let [width,height] of [[2560,1600],[1440,900],[1280,720],[1024,768],[900,540],[841,558],[814,651],[691,560],[667,375],[390,844],[320,640]]){
 await p.setViewportSize({width,height}); await p.waitForTimeout(260);
 const result=await p.evaluate(()=>{
 const boxes=['.timebar','.teamDock','.actions','.brand','.topActions'].map(a=>document.querySelector(a).getBoundingClientRect()).map(({left:l,right:r,top:t,bottom:b})=>[l,r,t,b].map(Math.round));
 const [d,p,q,e,f]=boxes;
 const hit=(a,b)=>a[1]>b[0]&&b[3]>a[2]&&a[3]>b[2]
 return [hit(d,p)||hit(p,q)||hit(e,f)?'overlap':'ok',boxes]
 });assert.equal(result[0],'ok',width+'px '+JSON.stringify(result));console.log('PASS',width,height,result[0])
 if([1024,390,667,320].includes(width))await p.screenshot({path:'qa/l'+width+'.png'});
 if(width===390){await p.getByLabel('与许宁交谈').click();await p.waitForTimeout(460);await p.screenshot({path:'qa/mobiletalk.png'});await p.keyboard.press('Escape')}
 }
 }finally{await b.close()}
})()
