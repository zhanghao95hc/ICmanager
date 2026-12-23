import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,tasks,settle,decide,weekBill,speech,people,resultFor} from '../src/story.js'
import {route,points,destinations} from '../src/routes.js'

function planFor(which,noise='quiet'){
 let s=initial()
 if(which==='mentor') {
   s=decide(s,'review','ask')
   assert.equal(tasks(s)[0].id,2)
   s=decide(s,'review','invite')
   assert.equal(tasks(s)[0].id,3)
 }
 s=decide(s,'review',which)
 return decide(s,'noise',noise)
}

for(const [plan,goal,min] of [['mentor',372,26],['external',356,34],['pass',310,34]]){
 test('GDD §§03–04 · '+plan+' 期末 '+goal+' 万，尾款前最低 '+min+' 万',()=>{
   let s=settle(planFor(plan))
   assert.equal(s.week,11)
   assert.equal(s.cash,50)
   const rows=weekBill(s)
   assert.equal(s.cash+rows.slice(0,-1).reduce((a,b)=>a+b.money,0),min)
   s=settle(decide(s,'gift','party'))
   assert.equal(s.week,12)
   assert.equal(s.cash,plan==='mentor'?336:344)
   assert.equal(destinations(s,0,{2:'meet2'})[2],'leave')
   s=settle(decide(s,'board','train'))
   assert.equal(s.week,13)
   assert.notEqual(destinations(s,0)[2],'leave')
   const end=settle(decide(s,'credit','both'))
   assert.equal(end.cash,goal)
   assert.equal(end.morale,87)
   assert(end.closed)
   assert.equal(settle(end),end)
   assert.equal(end.log.filter(b=>b.title.includes('工资')).length,4)
 })
}
test('未完待办阻止跨周，重复决策不再扣款，保存重载能继续交接',()=>{
 const s=initial()
 assert.equal(settle(s),s)
 assert.equal(decide(s,'review','mentor'),s)
 const step1=decide(s,'review','ask')
 const step2=decide(JSON.parse(JSON.stringify(step1)),'review','invite')
 assert.deepEqual(destinations(step2,0).slice(2),['meet2','meet3'])
 const step3=decide(step2,'review','mentor')
 assert.equal(step3,decide(step3,'review','mentor'))
 assert.equal(settle(step3),step3)
 const paid=decide(step3,'noise','screen')
 assert.equal(paid.cash,143)
 assert.equal(paid.morale,80)
 assert.equal(decide(paid,'noise','screen'),paid)
 assert.equal(s.log.length,0)
})
test('漏署名引发陈澈回访，补正或保留原始记录均能收尾',()=>{
 let s=settle(planFor('mentor','screen'))
 s=settle(decide(s,'gift','party'))
 s=settle(decide(s,'board','display'))
 s=decide(s,'credit','single')
 assert.deepEqual(tasks(s).map(x=>x.id),[3])
 assert.equal(settle(s),s)
 const a=settle(decide(s,'correct','correct'))
 const b=settle(decide(s,'correct','refuse'))
 assert.equal(a.morale,87)
 assert.equal(b.morale,82)
 assert.equal(a.cash,368)
 assert.equal(b.credit,'refuse')
 assert.notEqual(resultFor(a,3),resultFor(b,3))
})
test('所有决策分支都有结局，账本、现金和士气一致',()=>{
 let count=0
 function run(s){
   if(s.closed){
     assert.equal(s.cash,146+s.log.reduce((n,r)=>n+r.money,0))
     assert.equal(s.morale,75+s.log.reduce((n,r)=>n+r.mood,0))
     count++;return
   }
   const todo=tasks(s)
   if(!todo.length){run(settle(s));return}
   const key=todo[0].key
   for(const [choice] of speech(s,key).choices){
     const next=decide(s,key,choice)
     assert.notEqual(s,next)
     run(next)
   }
 }
 run(initial());assert.equal(count,270)
})
test('走通全部地点对，终点落在指定的工位、椅子或活动点',()=>{
 for(const [from,[x,z]] of Object.entries(points))for(const [to,[u,v]] of Object.entries(points)){
   assert.deepEqual(route(x,z,to).at(-1),[u,v],from+' → '+to)
 }
})
test('四周中每个人都有独立目的地，指令不会让许宁在假期返岗',()=>{
 for(const plan of ['mentor','pass','external'])for(let week=10;week<=13;week++){
   const s={...planFor(plan),gift:'party',week}
   for(let t=0;t<96;t++){
     for(const order of [{},...people.map((p,id)=>({[id]:p.spot})),{0:'meet0',1:'meet1',2:'meet2',3:'meet3'}]){
       const targets=destinations(s,t,order)
       assert.equal(new Set(targets).size,4,JSON.stringify({s,t,order,targets}))
       assert.equal(targets[2]==='leave',week===12)
     }
   }
 }
})
