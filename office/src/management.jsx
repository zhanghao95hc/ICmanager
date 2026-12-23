import React,{useLayoutEffect,useState,useMemo,useRef} from 'react'
import {ArrowRight,ChevronRight,Building2,Package,Undo2,RotateCw,Check,X,TriangleAlert} from 'lucide-react'
import {desks,occupancy,rooms,kinds,items,suggest,hit,snap,seatOwner,nextId} from './layout.js'
import {roster,people} from './story.js'
import {candidates,offer,hire,lease,moveError,moveWeek,deferred,deposit,weekly,crowd,checkLayout,quoteLayout,furnish,remaining,continueGame} from './operations.js'

function Tile({n,furniture=false}){
 return <span aria-hidden="true" className={'tileArt '+(furniture?'shopTile':'staffTile')} style={{backgroundPosition:(n%3*50)+'% '+Math.floor(n/3)*50+'%'}}/>
}
function usePreview(rt,plan){
 useLayoutEffect(()=>{
   rt.current.planner=plan
   return ()=>{rt.current.planner=null}
 },[rt,plan])
}
export function ManagementBar({s,open}){
 const {extra,change,n,limit}=crowd(s)
 return <div className="management">
  <div className="plate tools">
   {['布置','招聘','搬迁'].map((t,i)=><React.Fragment key={t}>
    {i>0&&<i/>}
    <button onClick={()=>open(['decorate','hire','lease'][i])} title={['布置办公室','招聘新员工','查看办公室与搬迁方案'][i]}><Tile n={i+6}/>{t}</button>
   </React.Fragment>)}
  </div>
  {(extra>0||s.moving||change>0)&&!s.closed&&<button className={'pressure '+(extra?'warm':'')} onClick={()=>open('lease')}>
   {extra?<TriangleAlert/>:<Building2/>}
   {extra?'拥挤 '+n+'/'+limit+' · 士气 '+change+'/周':change?'空间宽松 · 士气 +'+change+'/周':''}
   {s.moving?(extra?' · ':'')+'第 '+moveWeek(s)+' 周搬入':''}
  </button>}
 </div>
}
export function ExpansionStart({s,apply}){
 return <button className="solid" onClick={()=>apply(continueGame(s),'进入第 14 周 · 开始持续经营',true)}>继续经营 · 第 14 周<ArrowRight/></button>
}
function SpaceStat({s}){
 const r=rooms[s.room],{n,extra,change}=crowd(s)
 return <div className="spaceStat">
   <div><b>{r.name}</b><span>{desks(s.furniture).length} 个工位 · {occupancy(s)} 名员工</span></div>
   <div className="capacity">{Array.from({length:r.max},(_,i)=><i key={i} className={(i<n?'filled ':'')+(i>=r.comfort?'overflow':'')}/>)}</div>
   <div><small>舒适 {r.comfort} 人 · 上限 {r.max} 人</small><strong className={extra?'rust':''}>{extra?'士气 '+change+' / 周':change?'士气 +'+change+' / 周':'空间舒适'}</strong></div>
 </div>
}
export function Recruiting({s,open,panel,setPanel,rt,apply}){
 const k=panel.candidate,p=candidates[k]
 const plan=useMemo(()=>p?offer(s,k):null,[s,k,p])
 const preview=plan?.preview
 const limit=occupancy(s)>=rooms[s.room].max
 usePreview(rt,preview?{list:preview.furniture,candidate:k,selected:plan.desk}:{})
 if(s.closed)return <><h2>招聘</h2><p className="sub">首单已经结算。继续到第 14 周，保留当前团队与布局。</p><ExpansionStart s={s} apply={apply}/></>
 if(!p)return <>
   <h2><Tile n={7}/>招聘</h2>
   <SpaceStat s={s}/>
   {limit?<div className="msg">{s.room==='suite'?'套间已满员。':s.moving?'新套间启用后可以继续招聘。':'创业间最多容纳 6 人，搬到套间后可以再招 4 人。'}</div>:<p className="prompt">选择候选人，先看看入座效果和每周开支。</p>}
   <div className="rows applicants">{candidates.map((c,j)=>{
    const hired=s.hires.some(h=>h.k===j)
    return <button key={j} className="row" disabled={hired} onClick={()=>setPanel({type:'hire',candidate:j})}>
      <span className="appPortrait" style={{backgroundColor:c.color}}><Tile n={j}/></span>
      <span><strong>{c.name}</strong><small>{c.role}</small></span>
      {hired?<small>已入职</small>:<><small>{c.pay} 万 / 周</small><ChevronRight/></>}
    </button>})}</div>
   <button className="solid" onClick={()=>open(limit?'lease':'decorate')}>{limit?'查看办公空间':'先布置工位'}<ArrowRight/></button>
 </>
 const {error,empty,cost,total}=plan
 return <>
  <div className="speaker"><span className="appPortrait" style={{backgroundColor:p.color}}><Tile n={k}/></span><div><h2>{p.name}</h2><span>{p.role}</span></div></div>
  <div className="say"><p>{p.hobby}</p><small>{people[p.mentor].name}带教两周 · {p.task}{k===0?'，第 '+(s.week+3)+' 周回款 48 万':'，上手后每周回款 '+(p.pay+1)+' 万'}</small></div>
  {preview&&<>
    <SpaceStat s={preview}/>
    <div className="entries">
      <p>签约费 / 周薪<b>{p.fee} 万 / {p.pay} 万</b></p>
      <p>{empty?'使用现有空位':cost?'自动添置工位':'从仓库取用工位'}<b>{cost?cost+' 万':'免费'}</b></p>
      <p>签约后固定开支<b>{weekly(preview)} 万 / 周</b></p>
      <p>签约后余额<b>{preview.cash} 万</b></p>
    </div>
  </>}
  {error?<p className="msg">{error}</p>:<button className="solid" onClick={()=>apply(hire(s,k),p.name+' 已入职 · 已分配工位 '+(occupancy(s)+1),true)}>确认入职 · {total} 万<Check/></button>}
  <button className="textLink" onClick={()=>limit?open('lease'):setPanel({type:'decorate',candidate:k})}>{limit?'查看搬迁方案':'自己布置工位'}<ChevronRight/></button>
  <button className="later" onClick={()=>open('hire')}>返回候选人</button>
 </>
}
export function Leasing({s,rt,apply,close,open}){
 const later=deferred(s)
 const large=s.room==='suite'
 const [show,setShow]=useState(!large)
 usePreview(rt,{room:show?'suite':s.room})
 const error=moveError(s),{extra,change}=crowd(s)
 return <>
  <h2><Tile n={8}/>办公空间</h2>
  <SpaceStat s={s}/>
  {extra>0&&<p className="msg">本周有 {extra} 人超出舒适容量。每多一人，周末士气减少 3 点。</p>}
  {large?<><div className="say"><h3>研发二室已启用</h3><p>左侧是新租的套间。每周增租 1 万，原有工位和家具都保留了。</p></div><button className="solid" onClick={()=>open('decorate')}>调整布局<ArrowRight/></button></>:<>
    <div className="seg houseSwitch">
      <button aria-pressed={!show} onClick={()=>setShow(false)}>当前办公室</button>
      <button aria-pressed={show} onClick={()=>setShow(true)}>预览套间</button>
    </div>
    <h3>隔壁套间</h3>
    <div className="entries">
      <p>舒适人数 / 上限<b>8 人 / 10 人</b></p>
      <p>签约初付 / 每周增租<b>18 万 / 1 万</b></p>
      <p>{s.moving||later?'当前余额':'签约后余额'}<b>{s.cash-(s.moving||later?0:deposit)} 万</b></p>
      <p>搬入后固定支出<b>{weekly(s)+1} 万</b></p>
    </div>
    <small>{later?'先保留工资和量产资金，第 11 周验收尾款到账后付 18 万。':'本周仍在原址结算'+(change<0?'，士气 '+change:'')+'。'}第 {moveWeek(s)} 周打通左侧套间，家具原位保留。宽松后每周补回最多 3 点拥挤损失，恢复至 75 点为止。</small>
    {s.closed?<ExpansionStart s={s} apply={apply}/>:error?<p className="msg">{error}</p>:<button className="solid" onClick={()=>apply(lease(s),later?'已预约 · 验收后付租，第 12 周搬入':'已付 18 万 · 下周一搬入套间')}>{later?'预约搬迁 · 验收后付 18 万':'签约搬迁 · 18 万'}<ArrowRight/></button>}
  </>}
  <button className="later" onClick={close}>{large||s.moving?'回到办公室':'留在这里'}</button>
 </>
}

function replace(list,item){
 return list.some(o=>o.id===item.id)?list.map(o=>o.id===item.id?item:o):[...list,item]
}
export function Designer({s,rt,world,close,panel,setPanel,apply}){
 const [history,setHistory]=useState([s.furniture]),list=history.at(-1)
 const [selected,select]=useState(null),[info,setInfo]=useState('')
 const drag=useRef(null)
 const preview=useMemo(()=>selected?replace(list,selected):list,[list,selected])
 const error=useMemo(()=>checkLayout(s,preview),[s,preview])
 const {cost}=quoteLayout(s,preview)
 const person=selected&&roster(s)[seatOwner(selected)]
 const exists=selected&&list.some(f=>f.id===selected.id)
 const message=error||info||(!selected?'拖动房间里的物件，或从下方挑选家具':'点地面定位，方向键微调')
 usePreview(rt,{editing:true,list:preview,selected,error})
 function clear(msg=''){select(null);setInfo(msg);drag.current=null}
 function commit(placed){
   const why=checkLayout(s,placed)
   if(why){setInfo(why);return false}
   if(JSON.stringify(placed)!==JSON.stringify(list))setHistory(old=>[...old,placed])
   clear();return true
 }
 function undo(){
   if(selected)clear()
   else {setHistory(h=>h.length>1?h.slice(0,-1):h);setInfo('')}
 }
 function rotate(){
   if(selected&&selected.kind!=='meeting')select({...selected,r:(selected.r+1)%4})
 }
 function store(){
   if(!selected||person||selected.kind==='meeting')return
   if(!exists){clear();return}
   commit(list.filter(o=>o.id!==selected.id))
 }
 function pick(kind){
   if(kind==='desk'&&desks(list).length>=rooms[s.room].max){clear('工位已满，请先搬迁或收纳空工位');return}
   const o=suggest(s.room,list,kind)||{id:nextId(list,kind),kind,x:0,z:0,r:0}
   setInfo('');select(o);return o
 }
 function fromShelf(e,kind){
   if(e.button!==0||!e.isPrimary)return
   const item=pick(kind)
   if(!item)return
   drag.current={id:e.pointerId,item,anchor:true,already:false,moved:false,startX:e.clientX,startY:e.clientY}
   e.currentTarget.setPointerCapture(e.pointerId)
 }
 function cancel(){
   if(panel.candidate!==undefined)setPanel({type:'hire',candidate:panel.candidate})
   else close()
 }
 function finish(){
   if(error)return
   const fresh=furnish(s,preview)
   if(fresh!==s)apply(fresh,cost?'布置已完成 · 支出 '+cost+' 万':'办公室布置已保存')
   cancel()
 }
 useLayoutEffect(()=>{
   rt.current.cancelPlacement=()=>selected?clear():cancel()
   function key(e){
     if(e.ctrlKey&&e.code==='KeyZ'){e.preventDefault();undo()}
     if(e.code==='KeyR')rotate()
     const delta={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.code]
     if(delta&&selected){
       e.preventDefault()
       select({...selected,x:snap(selected.x+delta[0]),z:snap(selected.z+delta[1])})
     }
     if(e.code==='Delete')store()
     if(e.code==='Enter'&&selected&&e.target===document.body)commit(preview)
   }
   window.addEventListener('keydown',key)
   return ()=>{rt.current.cancelPlacement=null;window.removeEventListener('keydown',key)}
 })
 function down(e){
   if(e.button!==0||!e.isPrimary)return
   const at=world.current.floorAt(e.clientX,e.clientY,true)
   const object=list.find(o=>o.id===at.id)||hit(list,at.x,at.z)
   const item=selected||object
   if(!item){setInfo('请先点选可移动的家具或下方物件');return}
   const anchor=!!selected&&at.id!==selected.id
   drag.current={id:e.pointerId,at,item,anchor,object,already:!!selected,moved:false,startX:e.clientX,startY:e.clientY}
   e.currentTarget.setPointerCapture(e.pointerId)
   setInfo('');select(item)
 }
 function shift(e){
   const d=drag.current
   if(!d||e.pointerId!==d.id)return
   if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>4)d.moved=true
   const p=world.current.floorAt(e.clientX,e.clientY)
   const next={...d.item,x:snap(p.x+(d.anchor?0:d.item.x-d.at.x)),z:snap(p.z+(d.anchor?0:d.item.z-d.at.z))}
   if(d.moved&&(selected?.x!==next.x||selected?.z!==next.z))select(next)
   return next
 }
 function up(e){
   const d=drag.current,end=shift(e)
   if(!d||!end)return
   drag.current=null
   if(!d.moved&&!d.already)return
   if(!d.moved&&d.anchor&&d.object?.kind==='desk'&&d.item.kind==='desk'&&exists){
     const old=list.find(o=>o.id===d.item.id)
     const swap=list.map(o=>o.id===old.id?{...d.object,id:o.id}:o.id===d.object.id?{...old,id:o.id}:o)
     if(commit(swap))setInfo('已交换两个工位')
     return
   }
   const item=d.moved||d.anchor?end:d.item
   select(item);commit(replace(list,item))
 }
 return <div className="designer" role="dialog" aria-label="布置办公室">
   <div className="buildArea" aria-label="布置地面" onPointerDown={down} onPointerMove={shift} onPointerUp={up} onPointerCancel={()=>clear()} onContextMenu={e=>{e.preventDefault();rotate()}}/>
   <div className="buildHead">
    <div className="plate officeTitle"><Tile n={6}/><b>布置办公室</b><i/><span>{rooms[s.room].name} · 工位 {desks(preview).length}/{rooms[s.room].max}</span></div>
    <div className="buildActions">
     <button className="plate undo" disabled={!selected&&history.length===1} onClick={undo} title="撤销" aria-label="撤销"><Undo2/><span>撤销</span></button>
     <button className="plate done" disabled={!!error} onClick={finish}><Check/>完成布置{cost>0?' · '+cost+' 万':''}</button>
     <button className="plate cancel" onClick={cancel} aria-label="放弃布置" title="放弃布置"><X/></button>
    </div>
   </div>
   <div className="buildFoot">
    <div className={'placement '+(error?'blocked':'')}>
    {selected&&<b>{items[selected.kind][0]}{person?' · '+person.name:''}</b>}
    <span className="tip" role="status">{message}</span>
    {selected&&<>
     {selected.kind!=='meeting'&&<button onClick={rotate} title="R 键旋转"><RotateCw/>旋转</button>}
     {exists&&!person&&selected.kind!=='meeting'&&<button onClick={store}><Package/>收纳</button>}
     <button disabled={!!error} className="put" onClick={()=>commit(preview)}><Check/>放在这里</button>
     <button aria-label="取消选中" onClick={()=>clear()}><X/></button>
    </>}
    </div>
    <div className="plate catalog">
     {kinds.map(k=>{
       const [label,,,price,n]=items[k],qty=remaining(s,list,k)
       return <button key={k} aria-label={label} aria-pressed={selected?.kind===k} onPointerDown={e=>fromShelf(e,k)}
         onPointerMove={shift} onPointerUp={up} onPointerCancel={()=>clear()} onClick={e=>{if(!e.detail)pick(k)}}>
        <Tile furniture n={n}/><b>{label}</b><small>{qty>0?'库存 '+qty:price+' 万'}</small>
       </button>
     })}
    </div>
   </div>
 </div>
}
