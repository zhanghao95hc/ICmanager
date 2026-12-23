import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,weekBill,settle,decide,roster} from '../src/story.js'
import {destinations} from '../src/routes.js'
import {navigation,validate,desks,suggest,kinds} from '../src/layout.js'
import {offer,lease,hire,quoteLayout,furnish,migrate,continueGame,crowd,weekly,checkLayout,moveError} from '../src/operations.js'

const later=()=>({...initial(),week:14,cash:372})
const revived=s=>migrate(JSON.parse(JSON.stringify(s)))

test('旧存档补上四张工位，保留金额、决定、周次及进度',()=>{
 const {week,cash,morale,log}=initial()
 const s=migrate({week,cash,morale,log,noise:'quiet',t:25})
 assert.equal(s.t,25);assert.equal(s.noise,'quiet')
 assert.equal(desks(s.furniture).length,4);assert.equal(s.hires.length,0)
 assert.equal(weekly(s),16)
})
test('预览不扣钱，仓库先用库存，旋转、移动、收纳、重新放置不重复付费',()=>{
 let s=initial(),list=s.furniture
 const before=JSON.stringify(s)
 for(const kind of ['plant','desk','sofa']){
   const placed=suggest(s.room,list,kind)
   assert(placed);list=[...list,placed]
 }
 assert.equal(JSON.stringify(s),before)
 assert.equal(quoteLayout(s,list).cost,3)
 s=furnish(s,list)
 assert.equal(s.cash,143)
 const sofa=list.at(-1)
 s=furnish(s,list.slice(0,-1))
 assert.equal(s.owned.sofa,1)
 s=furnish(s,s.furniture.concat({...sofa,r:2}))
 assert.equal(s.cash,143);assert.equal(s.furniture.at(-1).r,2)
 assert.deepEqual(revived(s),s)
 assert.equal(furnish(s,s.furniture.slice(1)),s)
})
test('拒绝重叠、越界、占用入口和让工位无路可走的布局',()=>{
 const s=hire(hire(initial(),0),1)
 for(const [x,z,pattern] of [[-.5,0,/重叠/],[15,0,/室内/],[-2.25,3.75,/入口/],[3.5,2.25,/无法到达/]]){
   const list=[...s.furniture,{id:'orange7',kind:'plant',x,z,r:0}]
   assert.match(checkLayout(s,list),pattern)
   assert.equal(s,furnish(s,list))
 }
})
test('小办公室最多 6 人，签约费与薪资记入账本，缺席不占舒适容量',()=>{
 const s=initial()
 const plan=offer(s,0)
 assert.equal(plan.total,6);assert.equal(plan.preview.cash,140);assert.equal(s.cash,146)
 const a=hire(s,0);assert.equal(hire(a,0),a)
 const b=hire(a,1)
 assert.equal(b.cash,136);assert.equal(weekly(b),21);assert.equal(crowd(b).change,-6)
 assert.equal(hire(b,2),b)
 assert.equal(crowd({...b,week:12}).change,-3)
 assert.equal(offer({...s,cash:90},0).preview.cash,84)
 assert.equal(hire({...s,cash:90},0).hires.length,0)
 assert.equal(weekBill(b).reduce((n,r)=>n+r.money,0),-101)
})
test('开局紧张时预约套间，先付工资，验收后扣 18 万，周租从搬入周开始',()=>{
 const s=hire(hire(initial(),0),1),booked=lease(s)
 assert.equal(booked.cash,s.cash);assert.equal(booked.moving,'reserved')
 assert.equal(lease(booked),booked)
 const w11=settle(decide(decide(revived(booked),'review','pass'),'noise','none'))
 assert.equal(w11.room,'small');assert.equal(w11.cash,35);assert.equal(w11.morale,66)
 const w12=settle(decide(w11,'gift','rest'))
 assert.equal(w12.cash,306);assert.equal(w12.morale,60)
 assert.equal(weekly(w12),22);assert.equal(w12.room,'suite');assert.deepEqual(w12.furniture,s.furniture)
 assert.deepEqual(w12.hires,s.hires);assert.equal(w12.moving,false)
 assert.equal(lease(w12),w12);assert(moveError(w12))
 assert.equal(weekBill(w12).filter(e=>e.title.includes('周租')).length,1)
 const w13=settle(decide(w12,'board','train')),end=settle(decide(w13,'credit','both'))
 assert.equal(w13.morale,65)
 assert(end.closed);assert.equal(continueGame(end).week,14)
 assert.equal(continueGame(end).morale,72)
 assert.equal(end.cash,146+end.log.reduce((a,r)=>a+r.money,0))
})
test('第 5 人连续全勤 11 周从 75 降至 42，搬家后只恢复拥挤损失，上限 75',()=>{
 let s=hire(later(),0),base=later()
 for(let n=0;n<11;n++){s=settle(s);base=settle(base)}
 assert.equal(s.morale,42);assert.equal(s.cash-base.cash,9)
 const l=lease(s);assert.equal(l.cash,s.cash-18)
 s=settle(l);assert.equal(s.room,'suite');assert.equal(s.morale,39)
 for(let n=0;n<14;n++)s=settle(s)
 assert.equal(s.morale,75);assert.equal(s.crowdLoss,0)
})
test('搬入后任意顺序招满十人，换一套家具后每个工位、会议点和实验台仍能到达',()=>{
 let s=settle(lease(later()))
 for(const i of [3,0,5,4,1,2]){
   s=hire(s,i)
   assert.equal(s.hires.at(-1).k,i)
 }
 assert.equal(roster(s)[4].name,'方朔')
 assert.equal(crowd(s).change,-6)
 for(const kind of kinds.slice(1)){
   const o=suggest(s.room,s.furniture,kind)
   assert(o,kind)
   s=furnish(s,[...s.furniture,o])
   assert.equal(s.furniture.at(-1).id,o.id)
 }
 assert.equal(validate(s.room,s.furniture),'')
 const nav=navigation(s.room,s.furniture)
 for(const [key,[x,z]] of Object.entries(nav.points)){
   for(const [name,[u,v]] of Object.entries(nav.points)){
     assert.deepEqual(nav.route(x,z,name).at(-1),[u,v],key+' → '+name)
   }
 }
 for(let t=0;t<100;t++)assert.equal(new Set(destinations(s,t)).size,10)
 assert.deepEqual(revived(s),s)
})


test('收起空位再取出，入职时不会分配重复的工位编号',()=>{
 let s=initial()
 for(let j=0;j<2;j++)s=furnish(s,s.furniture.concat(suggest(s.room,s.furniture,'desk')))
 const first=s.furniture.find(o=>o.id==='desk4')
 s=furnish(s,s.furniture.filter(o=>o.id!==first.id))
 s=furnish(s,s.furniture.concat(first))
 s=hire(s,0)
 assert.equal(checkLayout(s,s.furniture),'')
 assert.equal(s.furniture.filter(o=>o.id==='desk4').length,1)
 assert.equal(hire(s,1).hires.length,2)
})
test('现款签约只扣一次，下一周再启用套间和新租金',()=>{
 const s=later(),a=lease(s)
 assert.equal(lease(a),a)
 assert.equal(a.cash,s.cash-18);assert.equal(a.room,'small')
 const b=settle(a)
 assert.equal(b.room,'suite')
 assert.equal(b.cash,s.cash-18+22-16)
 assert.equal(settle(b).cash,b.cash+22-17)
})
