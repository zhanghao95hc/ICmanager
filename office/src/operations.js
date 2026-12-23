import {seedLayout,desks,items,kinds,occupancy,rooms,seatOwner,suggest,validate} from './layout.js'

export const candidates=[
 ['孟夏','应用工程师','#f3c475',6,3,'客户适配','客户的旧板在我手上。给我两周跟林岚熟悉接口，我来接后面的适配单。',0,'call','去回访客户'],
 ['罗峻','数字设计师','#e99b81',4,2,'控制核复用','同一块控制核，换接口就要重写一遍？我想先把复用流程跑通。',1,'board','到白板画架构'],
 ['沈青','验证工程师','#81c6b6',5,3,'回归测试','我习惯先跑掉电重启，再看边界波形。测试数据得在实验室里拿。',3,'observe','去核对波形'],
 ['方朔','后端工程师','#90adc7',6,3,'时序收敛','给我一份布线报告。长连线、坏时序，往往是同一处问题。',3,'check','去复查样片'],
 ['唐梨','产品运营','#efacaf',3,2,'交付支持','我来整理客户的反馈。让研发同事少回几封邮件，多留一点安静时间。',0,'window','给客户回电'],
 ['顾川','模拟设计师','#cab2dd',8,4,'模拟前端','电路不能只在室温下跑通。把最冷和最热的两组数据也留给我。',1,'observe','去检查仪器']
].map(([name,role,color,fee,pay,task,hobby,mentor,spot,order],k)=>({name,role,color,fee,pay,task,hobby,mentor,spot,order,tag:task,look:k+4}))
export const newOffice=()=>({room:'small',furniture:seedLayout(),owned:{desk:6,plant:2,lamp:1},hires:[],crowdLoss:0,moving:false})
export const migrate=s=>({...newOffice(),...s})
export const present=s=>occupancy(s)-Number(s.week===12)
export function crowd(s){
 const n=present(s),limit=rooms[s.room].comfort,extra=Math.max(0,n-limit)
 const change=extra?Math.max(-s.morale,-extra*3)||0:Math.max(0,Math.min(3,s.crowdLoss||0,75-s.morale))
 return {n,limit,extra,change}
}
export const wages=s=>s.hires.reduce((cost,h)=>cost+candidates[h.k].pay,0)
export const weekly=s=>16+rooms[s.room].rent+wages(s)
// Reserve committed costs before the first acceptance payment and the next payroll.
// The week 10 decision can still commit the optional screen and handoff.
export function reserve(s){
 let cash=weekly(s)
 if(s.week===10)cash+=80+weekly(s)+Number(s.moving===true)+(s.noise?0:3)
 if(s.week<=11&&(s.plan==='mentor'||!s.plan))cash+=8
 if(s.week===12)cash+=Number(s.plan==='external')*24+Number(s.gift!=='rest')*2+Number(!s.board)
 if(s.week>=12){
   // Cover payroll during training even if all nonessential furniture is purchased.
   const nextRent=s.moving?1:0
   const stable=s.hires.reduce((n,h)=>n+(s.week-h.joined>=(h.k===0?11:2)?candidates[h.k].pay+1:0),0)
   cash+=Math.max(0,weekly(s)+nextRent-22-stable)*2
   if(s.week===12)cash+=weekly(s)+nextRent
 }
 return cash
}
export const remaining=(s,list,kind)=>(s.owned[kind]||0)-list.filter(f=>f.kind===kind).length
export function quoteLayout(s,list){
 const owned={...s.owned}
 let cost=0
 for(const kind of kinds){
   const qty=-remaining(s,list,kind)
   if(qty>0){cost+=qty*items[kind][3];owned[kind]=(owned[kind]||0)+qty}
 }
 return {cost,owned}
}
export function checkLayout(s,list){
 if(new Set(list.map(o=>o.id)).size!==list.length||list.filter(o=>o.kind==='meeting').length!==1)return '请保留一个完整的会议区'
 if(list.some(o=>o.kind==='desk'&&!/^desk[0-9]+$/.test(o.id)))return '工位编号无效'
 for(let i=0;i<occupancy(s);i++)if(!list.some(o=>o.id==='desk'+i&&o.kind==='desk'))return '在职员工需要保留工位'
 const error=validate(s.room,list)
 if(error)return error
 const {cost}=quoteLayout(s,list)
 if(cost&&s.cash-cost<reserve(s))return '余额不足，需预留 '+reserve(s)+' 万支付工资和订单'
 return ''
}
function record(s,changes,title,money=0){
 return {...s,...changes,cash:s.cash+money,log:[...s.log,{week:s.week,title,money,mood:0}]}
}
export function furnish(s,list){
 if(checkLayout(s,list)||JSON.stringify(list)===JSON.stringify(s.furniture))return s
 const {cost,owned}=quoteLayout(s,list)
 return record(s,{furniture:list,owned},cost?'添置家具与工位':'调整办公室布局',cost?-cost:0)
}
export function offer(s,k){
 const p=candidates[k],id=occupancy(s),room=rooms[s.room]
 if(!p||s.hires.some(h=>h.k===k))return {error:'已入职'}
 if(s.closed)return {error:'请继续到第 14 周再办理入职'}
 if(id>=room.max)return {error:s.moving?'套间启用后即可继续入职':'创业间最多 6 人，请先搬迁'}
 const empty=desks(s.furniture).filter(o=>seatOwner(o)>=id).sort((a,b)=>seatOwner(a)-seatOwner(b))[0]
 const desk=empty||suggest(s.room,s.furniture,'desk')
 if(!desk)return {error:'放不下新工位，请先调整布局'}
 const furniture=empty?s.furniture.map(o=>o===empty?{...o,id:'desk'+id}:o):[...s.furniture,desk]
 const {cost,owned}=quoteLayout(s,furniture)
 const total=cost+p.fee
 const hires=[...s.hires,{k,joined:s.week}]
 const preview={...s,furniture,owned,hires,cash:s.cash-total}
 const min=reserve(preview)
 return {desk,empty:!!empty,cost,total,preview,min,
   error:preview.cash<min?'需预留 '+min+' 万，等回款后再签约':''}
}
export function hire(s,k){
 const {error,preview,total}=offer(s,k)
 if(error)return s
 return record(s,{furniture:preview.furniture,owned:preview.owned,hires:preview.hires},candidates[k].name+' 入职'+(total>candidates[k].fee?'及添置工位':''),-total)
}
export const deposit=18
export const deferred=s=>s.moving==='reserved'||(!s.moving&&s.week<=11&&s.cash-deposit<reserve({...s,moving:true}))
export const moveWeek=s=>deferred(s)?12:s.week+1
export const movingNow=s=>s.moving&&moveWeek(s)===s.week+1
export function moveError(s){
 if(s.room==='suite')return '已在隔壁套间'
 if(s.moving)return '已安排，第 '+moveWeek(s)+' 周搬入'
 if(s.closed)return '继续经营后可以签约'
 if(!deferred(s)&&s.cash-deposit<reserve({...s,moving:true}))return '余额不足，先留出工资和订单资金'
 return ''
}
export function lease(s){
 if(moveError(s))return s
 if(deferred(s))return record(s,{moving:'reserved'},'预约搬迁 · 第 11 周尾款到账后付租')
 return record(s,{moving:true},'签约隔壁套间 · 下周启用',-deposit)
}
export function personnelBill(s,line){
 if(s.hires.length)line('新增 '+s.hires.length+' 人工资',-wages(s))
 if(rooms[s.room].rent)line('隔壁套间周租增量',-rooms[s.room].rent)
 const {extra,change}=crowd(s)
 if(extra)line('办公拥挤 · 超出舒适容量 '+extra+' 人',0,change)
 else if(change)line('空间宽松 · 士气恢复',0,change)
 if(movingNow(s))line('周末搬迁 · 新租金下周起计')
 // Simple recurring engineering work keeps the studio playable after the first order.
 if(s.week>13)line('芯片维护与客户支持',22)
 for(const {k,joined} of s.hires){
   const p=candidates[k],age=s.week-joined
   if(k===0&&age===3)line('孟夏 · 客户适配交付',48)
   if((k===0?age>=11:age>=2))line(p.name+' · '+p.task,p.pay+1)
 }
}
export function weekOffice(s){
 const {extra,change}=crowd(s)
 return {room:movingNow(s)?'suite':s.room,moving:movingNow(s)?false:s.moving,crowdLoss:extra||change?Math.max(0,s.crowdLoss-change):0}
}
export function continueGame(s){
 if(!s.closed||s.week!==13)return s
 return {...s,week:14,t:0,closed:false}
}
export function newJob(s,i){
 const {k,joined}=s.hires[i-4],p=candidates[k],age=s.week-joined
 if(age<2)return '熟悉'+p.task
 return k===0&&age>=4&&age<11?'客户适配质保':p.task
}
