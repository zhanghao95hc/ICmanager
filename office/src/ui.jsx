import React from 'react'
import {Cpu,CalendarDays, ArrowRight, ChevronRight, Play, Pause, Settings, FlaskConical, Coins, Users, X, ClipboardList, Coffee, MessageCircle, Flag, RotateCcw, LocateFixed, CalendarCheck, Check, Volume2, VolumeX, Minus, Plus, Camera, Menu, MapPin, Lightbulb, CornerDownRight, BriefcaseBusiness, Clock3, Hand, Wind, FileCheck2, Move, ZoomIn, Smartphone, Bell} from 'lucide-react'
import {ManagementBar,ExpansionStart} from './management.jsx'
import {crowd,present} from './operations.js'
import {roster,tasks,schedule,storyTitle,speech,plans,gifts,noises,resultFor,weekBill,dayNames} from './story'
import {activityText} from './routes'
function Icon({id}){return <span aria-hidden="true" className={'enamel glyph'+id}/>}


const signed=n=>n>0?'+'+n:n<0?'−'+(-n):'0';
export function Face({id,member:p}){
  if(p.look>=4){
    const k=p.look-4
    return <span className="face" style={{backgroundColor:p.color}}><span className="recruitFace" style={{backgroundPosition:(k%3*50)+'% '+Math.floor(k/3)*50+'%'}}/></span>
  }
  return <span className="face" style={{backgroundColor:p.color}}>
    <span style={{backgroundPosition:(id%2?'100%':'0%')+' '+(id>1?'100%':'0%')}}/>
  </span>
}
export function clock(t){
 if(t>=89.999)return {day:'周五',time:'18:00'};
 const min=Math.floor(Math.min(t,89.99)%18*30);
 return {day:dayNames[Math.min(Math.floor(t/18),4)],time:String(9+Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0')}
}
export function HUD({s,people,app,display,open,person,next,speed,toggle,center,pause}){
 const q=tasks(s),timer=clock(display),n=present(s);
 return <>
  <header className="top">
   <button className="plate brand" onClick={()=>open('guide')} title="玩法说明"><Icon id={0}/><strong>流片前夜</strong><i/><span>澜州工作室</span></button>
   <ManagementBar s={s} open={open}/>
   <div className="topActions">
    <div className="plate resources">
     <button onClick={()=>open('ledger')} title="现金与明细"><Icon id={1}/>{s.cash}<small>万</small></button><i/>
     <button onClick={()=>open('team')} title="团队士气"><Icon id={2}/>{s.morale}</button><i/>
     <button onClick={()=>open('team')} title="本周在岗"><Icon id={3}/>{n}<small>人</small></button>
    </div>
    <button className="plate square" onClick={()=>open('settings')} title="设置" aria-label="设置"><Icon id={4}/></button>
   </div>
  </header>
  <div className="toolbar" id="recenter" hidden><button className="plate" title="恢复全景" onClick={center}><LocateFixed/><span>看全层</span></button></div>
  <footer className="bottom">
   <div className="plate timebar">
   <button className="date" onClick={()=>open('ledger')}><Icon id={6}/><b>第 {s.week} 周</b></button>
   <i/><time>{timer.day} {timer.time}</time>
   <div className="seg"><button aria-label="暂停" aria-pressed={pause} onClick={()=>toggle(true)}><Pause/></button><button aria-label="播放" aria-pressed={!pause} onClick={()=>toggle(false)}><Play/></button></div>
   <div className="seg rate">{[1,2,4].map(r=><button key={r} aria-label={r+" 倍速"} aria-pressed={app.rate===r} onClick={()=>speed(r)}>{r}x</button>)}</div>
   </div>
   <div className={"teamDock"+(people.length>4?" plus":"")} style={{"--staff":people.length}}>
    {people.map(({name,role},i)=><button title={name+' · '+role} key={i} onClick={()=>person(i)} aria-label={"与"+name+"交谈"} className={'portrait '+(s.week===12&&i===2?'away':'')}>
     <Face id={i} member={people[i]}/><b>{name}</b>{q.some(a=>a.id===i)&&<em/>}
    </button>)}
   </div>
   <div className="actions">
    <button className="plate todo" onClick={()=>open('tasks')}><Icon id={5}/>待办{q.length>0&&<b>{q.length}</b>}</button>
    <button className="plate go" onClick={next}>{s.closed?'回顾结局':s.week===13?'本局结算':'推进一周'}<ArrowRight/></button>
   </div>
  </footer>
 </>
}
export function Heads({s,person,visible}) {
 const people=roster(s)
 const q=tasks(s);
 return <div className={'heads '+(visible?'namesOn':'namesOff')}>
   {people.map(({name},id)=>{
     const reminder=q.find(k=>k.id===id)||(id===4&&s.morale<60&&crowd(s).extra&&!s.closed?{title:'办公室有点挤',icon:'?'}:null);
     return <button className={'actor '+(reminder?'important':'')} key={id} id={'a'+id}
      onPointerDown={e=>{if(e.button===0){e.stopPropagation();person(id)}}}
      onClick={e=>{if(e.detail===0)person(id)}}
      aria-label={name+(reminder?'，待决定，'+reminder.title:'，查看近况')}>
      <span className="nametag">{name}</span>
      {reminder&&<span className={'headnote '+(reminder.icon==='!'?'urgent':'')} aria-hidden="true"><Icon id={reminder.icon==='!'?7:8}/></span>}
     </button>
   })}
 </div>
}
export function talkFor(s,id,explicit){
 const q=tasks(s);
 return q.find(c=>c.id===id&&(!explicit||explicit===c.key))||q.find(c=>c.id===id)
}
export function Conversation({panel,people,s,open,act,person,command,answer,close,view}){
 const i=panel.id,p=people[i],item=talkFor(s,i,panel.topic),absent=i===2&&s.week===12,role=activityText(act)||p.tag;
 const chat=item&&speech(s,item.key),topics=tasks(s).filter(q=>q.id===i&&q.key!==item?.key);
 const review=tasks(s).find(q=>q.key==='review');
 const illustration=({review:0,gift:1,noise:2,board:3,correct:3,credit:3})[item?.key]??(absent?1:([0,0,2,3][i]??(i%2?3:2)));
 return <>
  <div className="speaker">
    <Face id={i} member={people[i]}/>
    <div><h2>{p.name}</h2><span>{p.role}　{absent?'休假留言':role}</span></div>
    <div aria-hidden="true" className={'vignette vignette'+illustration}/>
  </div>
  <div className="say">
   <h3>{item?<><MessageCircle/>{item.title}</>:<><BriefcaseBusiness/>{schedule(s,i)}</>}</h3>
   <p>{chat?.text||resultFor(s,i)}</p>
   {chat&&<small>{chat.aside}</small>}
  </div>
  {chat&&<div className="choices">
    {chat.choices.map(([code,name,hint],index)=><button key={code} className={'choice '+(!index?'preferred':'')} onClick={()=>answer(item.key,code)}>
      <span><strong>{name}</strong><small>{hint}</small></span><ChevronRight/>
    </button>)}
  </div>}
  {i>=4&&crowd(s).extra>0&&<button className="textLink" onClick={()=>open('lease')}>商量搬迁 · 本周拥挤扣 {Math.abs(crowd(s).change)} 点士气<ChevronRight/></button>}
  {!chat&&!absent&&<div className="choices">
    {review&&[0,2,3].includes(i)&&<button className="choice preferred" onClick={()=>person(review.id,'review')}><span><strong>继续商量中秋评审</strong><small>去找{people[review.id].name}</small></span><ChevronRight/></button>}
    <button className="choice" onClick={()=>command('order',i)}><span><strong>{p.order}</strong><small>立即行动 · 不改变项目排程</small></span><CornerDownRight/></button>
    <button className="choice" onClick={()=>command('meet',i)}><span><strong>召集圆桌碰头会</strong><small>让所有在岗同事到讨论桌集合</small></span><Users/></button>
  </div>}
  {topics.map(t=><button className="textLink" key={t.key} onClick={()=>person(i,t.key)}><MessageCircle/>{t.title}<ChevronRight/></button>)}
  {chat&&!topics.length&&<button className="textLink" onClick={()=>command('meet',i)}><Users/>召集圆桌碰头会</button>}
  <button className="later" onClick={close}>{chat?'稍后再谈':'回到办公室'}</button>
 </>
}
export function ListTasks({s,person,open,next}){
 const todo=tasks(s);
 return <>
 <h2><Icon id={5}/>本周待办</h2>
 <p className="sub">第 {s.week} 周　{storyTitle[s.week-10]||'工作室经营'}</p>
 {todo.length?<>
   <div className="rows">{todo.map(q=><button className="row" key={q.key} onClick={()=>person(q.id,q.key)}>
    <Face id={q.id} member={roster(s)[q.id]}/><span><strong>{q.title}</strong><small>{q.desc}</small></span><ChevronRight/>
   </button>)}</div>
   <p className="sub hint">处理完这些决定，就可以推进到周末。</p>
 </>:<div className="notice"><CalendarCheck/><div><b>这周的安排已确定</b><p>可以继续观察大家工作，或查看周末结算。</p></div></div>}
 <h3 className="sectionTitle">团队排程</h3>
 <MiniTeam s={s} person={person}/>
 {!todo.length&&<button className="solid" onClick={next}>{s.closed?'查看结局':'查看周末结算'}<ArrowRight/></button>}
 </>
}
function MiniTeam({s,person}){
 const people=roster(s)
 return <div className="rows">{people.map((p,i)=><button className="row simple" key={i} onClick={()=>person(i)}>
  <Face id={i} member={people[i]}/><strong>{p.name}</strong><span>{schedule(s,i)}</span><ChevronRight/></button>)}</div>
}
export function Team({s,person,command}){
 return <><h2><Icon id={3}/>工作室成员</h2>
 <p className="sub">士气 {s.morale}　{present(s)} 人在岗　{s.week===12?'许宁休假中':'全员在岗'}</p>
 <MiniTeam s={s} person={person}/>
 <h3 className="sectionTitle">工作约定</h3>
 <div className="entries"><p><b>工位安排</b>{noises[s.noise]||'待讨论'}</p><p><b>评审安排</b>{plans[s.plan]||'尚未确定'}</p><p><b>中秋安排</b>{gifts[s.gift]||'暂未选择'}</p><p><b>接口评审资格</b>{s.plan==='mentor'&&s.week>=12?'许宁、陈澈':'许宁'}</p></div>
 <button className="solid" onClick={()=>command('meet')}><Users/>召集在岗同事开会</button>
 </>
}
function Transactions({entries}){
 return <div className="entries">{entries.map(({title,money,mood,week},i)=><p key={i}><span>{title}</span>
 <b className={money<0||mood<0?'cost':''}>{[money?signed(money)+' 万':'',mood?'士气 '+signed(mood):''].filter(Boolean).join('　')||('第 '+week+' 周')}</b></p>)}</div>
}
export function Ledger({s,advance,confirm,next}){
 const bill=s.closed?[]:weekBill(s),sum=bill.reduce((n,r)=>n+r.money,0);
 return <>
  <h2><Icon id={1}/>{advance?'确认周末结算':'工作室账本'}</h2>
  <p className="sub">第 {s.week} 周　{storyTitle[s.week-10]||'工作室经营'}</p>
  <div className="balance"><b>可用现金</b><strong>{s.cash} 万</strong></div>
  {bill.length>0&&<><h3 className="sectionTitle">{advance?'即将结算':'按当前安排预计'}</h3>
   <Transactions entries={bill}/>{crowd(s).change!==0&&<div className="balance"><b>预计士气</b><strong>{s.morale} → {Math.min(100,s.morale+bill.reduce((v,b)=>v+b.mood,0))}</strong></div>}<div className="balance"><b>周末余额</b><strong>{s.cash+sum} 万</strong></div></>}
  {advance?<><p className="sub hint">{['工厂接到订单，霜线 S1 开始量产。','首批 9 万颗交货验收，许宁下周休假。','中秋假期结束，下周全员返岗。','结算首单，之后可以继续经营。'][s.week-10]||(s.moving?'下周启用新套间。':'周末结算工资、项目收入和士气。')}</p>
   <button className="solid" onClick={confirm}>{s.week===13?'完成本局':'进入第 '+(s.week+1)+' 周'}<ArrowRight/></button>
  </>:<><h3 className="sectionTitle">收支与决策记录</h3>
   <Transactions entries={[...s.log].reverse().concat([{title:'第 10 周初始余额',money:146}])}/>
   {!s.closed&&<button className="solid" onClick={next}>{tasks(s).length?'查看待办':'周末结算'}<ArrowRight/></button>}</>}
 </>
}
export function Outro({s,people,open,close,apply}){
 return <><h2><Flag/>团圆之后</h2><p className="sub">澜州工作室　首单纪念册</p>
 <div className="together">{people.map((p,i)=><Face id={i} member={p} key={i}/>)}</div>
 <div className="say"><h3>首批 9 万颗芯片，验收通过</h3>
 <p>{s.plan==='mentor'?'许宁按时回家，陈澈第一次站上了评审台。下一次需要交接，团队已经有了两名合格人选。':s.plan==='external'?'许宁和家人吃上了团圆饭。外部专家救了这次急，团队还需要再培养一位替补。':'你推掉了临时评审，留下了完整的假期。团队准备把更多精力留给下一款芯片。'}</p></div>
 <div className="entries"><p>期末余额<b>{s.cash} 万</b></p><p>团队士气<b>{s.morale} / 100</b></p><p>工作室纪念物<b>{s.board==='display'?'窗边的旧板相框':'第一份教学样板'}</b></p><p>团队记录<b>{s.credit==='refuse'?'署名争议未解决':s.credit==='photo'?'创始合影':'贡献已归档'}</b></p></div>
 <ExpansionStart s={s} apply={apply}/><button className="later" onClick={close}>留在办公室</button>
 <button className="later" onClick={()=>open('restart')}>重新体验四周</button></>
}
export function Guide(){return <>
 <h2><Icon id={0}/>澜州工作室</h2>
 <p className="sub">流片前夜　初创篇与扩张经营</p>
 <div className="say"><h3>中秋前的一通电话</h3><p>四人团队刚接下 9 万颗冷链标签的首单。林岚又接到客户的评审邀请，唯一有资格的同事却要休假。先找林岚聊聊。</p></div>
 <div className="help">{[[BriefcaseBusiness,'招聘与扩租','点招聘预览候选人。超过 4 人，每周每人扣 3 点士气。租下套间，下一周可舒适容纳 8 人。'],[Hand,'布置办公室','选物品再点地面放置，也可以直接拖动。R 旋转，Ctrl + Z 撤销。点两个工位可互换，完成后自动存档。'],[MessageCircle,'点人物或头像交谈','问号和感叹号表示待决定。谈话时全局暂停，关掉面板继续。'],[Clock3,'观察一个工作周','常速每天 18 秒。空格暂停，数字 1、2、4 调速。周五下班后可以继续观察，结算才会进入下周。'],[Move,'观察办公室','拖动平移，滚轮或双指缩放。右键拖动调整视角，双击空地恢复全景。'],[CalendarCheck,'完成每周安排','空闲时可以召集同事开会。待办完成后，点右下角结算本周。']].map(([Icon,title,desc])=><div key={title}><Icon/><span><b>{title}</b><small>{desc}</small></span></div>)}</div>
 </>}
export function Options({app,config,open,center,saved}) {
 return <><h2><Icon id={4}/>设置</h2>
 <p className="sub">{saved?'进度自动保存在当前浏览器':'当前浏览器未启用存档，刷新后会重新开始'}</p>
 <div className="rows">{[['names','显示员工姓名',Users],['sound','交互音效',Volume2],['reduced','减弱镜头过渡',Wind]].map(([key,title,I])=>
   <button className="row switch" role="switch" aria-checked={app[key]} key={key} onClick={()=>config(key)}><I/><span>{title}</span><em/></button>)}</div>
 <div className="rows"><button className="row" onClick={()=>open('guide')}><Lightbulb/><span>玩法说明</span><ChevronRight/></button>
 <button className="row" onClick={center}><LocateFixed/><span>恢复办公室全景</span><ChevronRight/></button>
 <button className="row" onClick={()=>open('restart')}><RotateCcw/><span>重新开始</span><ChevronRight/></button></div></>
}
export function Restart({restart,close}){return <><h2><RotateCcw/>重新开始？</h2><p className="sub">将清除本次试玩进度，回到第 10 周周一早上。</p><button className="solid" onClick={restart}>确认重新开始</button><button className="later" onClick={close}>保留进度</button></>}

