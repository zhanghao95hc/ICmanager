import React,{useState,useRef,useEffect,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {X,Check} from 'lucide-react'
import {activityText} from './routes'
import {HUD,Heads,Conversation,ListTasks,Team,Ledger,Outro,Options,Restart,Guide} from './ui'
import {createWorld} from './world'
import {migrate,movingNow} from './operations.js'
import {Designer,Recruiting,Leasing} from './management.jsx'
import {roster,initial,decide,tasks,settle} from './story'
import './style.css'
import './enamel.css'
import './management.css'

const SAVE='tapeout.lanzhou.v1';
const defaults={rate:1,names:true,sound:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
function read(){
 try{
  const o=JSON.parse(localStorage.getItem(SAVE));
  if(o?.v===1&&Number.isInteger(o.s?.week)&&o.s.week>=10&&Array.isArray(o.s.log))return {...o,s:migrate(o.s)}
 }catch{}
 return {s:initial(),settings:defaults}
}
let audio;
function playNote(enabled,tone=580){
 if(!enabled)return;
 try{
   audio??=new AudioContext();
   if(audio.state==='suspended')audio.resume();
   let g=audio.createGain(),o=audio.createOscillator(),t=audio.currentTime;
   o.frequency.value=tone;o.connect(g);g.connect(audio.destination);
   g.gain.setValueAtTime(.043,t);g.gain.exponentialRampToValueAtTime(.0001,t+.125);
   o.start(t);o.stop(t+.136)
 }catch{}
}
// Keep the interaction targets on the rig. Resolve badges first, then place
// name tags at the closest clear edge, including when the team sits together.
function place(heads,locs,meta,people){
 const space=innerWidth,labels=[],small=space<=650;
 const fs=small?11:Math.max(12,Math.min(18,space*.0104));
 const hw=fs*1.99,hh=fs*1.06,r=Math.max(16,Math.min(26.5,space*.0133));
 const positions=[];
 function pick(candidates,i,dx,dy){
   let win=Infinity,best;
   for(let j=0;j<candidates.length;j++){
     let [x,y]=candidates[j],cost=j;
     const cx=Math.max(dx+2,Math.min(space-dx-2,x));
     cost+=Math.abs(x-cx)*.31;x=cx;
     if(y<Math.min(72,innerHeight*.13)||y>innerHeight-(small?130:80))cost+=32;
     for(const [a,b,rx,ry] of labels)if(Math.abs(a-x)<dx+rx+3&&Math.abs(b-y)<dy+ry+3)cost+=340;
     for(let k=0;k<locs.length;k++){
       const v=locs[k];if(!v||i===k)continue;
       if(Math.abs(v.x-x)<dx+v.s*.53 && Math.abs(v.y-y)<dy+v.s*(k===2?.7:.55))cost+=105;
       else if(Math.abs(v.x-x)<dx+v.s*.33&&y>v.y&&y<v.foot)cost+=15;
     }
     if(cost<win){win=cost;best=[x,y,dx,dy]}
     if(cost===0)break;
   }
   labels.push(best);return best
 }
 for(let i=0;i<heads.length;i++){
   const elem=heads[i],p=locs[i];
   const hidden=!p||p.x+p.s*.51<0||p.x-p.s*.51>space||p.foot<0||p.y-p.s*.7>innerHeight;
   if(elem.hidden!==hidden)elem.hidden=hidden;
   if(hidden)continue;
   const status=people[i].name+' · '+activityText(p)+'　点击交谈';
   if(elem.title!==status)elem.title=status;
   const {x,y,s:scale}=p,w=Math.max(40,scale*.98),h=Math.max(53,p.foot-y+scale*.47);
   const shift=y-scale*(i===2?.66:.51),base=shift+h;
   elem.style.transform='translate3d('+(x-w/2).toFixed(1)+'px,'+shift.toFixed(1)+'px,0)';
   elem.style.width=w+'px';elem.style.height=h+'px';
   elem.style.zIndex=(elem.classList.contains('important')?64:0)+Math.round(Math.max(0,Math.min(55,base/innerHeight*52)));
   const mark=elem.querySelector('.headnote');
   if(mark){
     const side=(p.goal==='meet0'||x>space*.73)?-1:1,offset=w*.46*side,top=shift-Math.max(9, r*.64);
     const [mx,my]=pick([[x+offset,top],[x-offset,top],[x,top-r],[x+offset,top-r*1.3],[x-offset,top-r*1.3],[x+offset,y],[x-offset,y]],i,r,r+4);
     mark.style.left=(mx-x+w/2)+'px';mark.style.top=(my-shift)+'px';
   }
   positions.push({i,p,w,shift,tag:elem.querySelector('.nametag')})
 }
 for(const {i,p,w,shift,tag} of positions){
   const {x,y,s:scale,goal}=p;
   const a=w*.53+hw,dy=scale*.42;
   const below=[x,y+Math.max(.96*scale,hh+.65*scale)],above=[x,y-.86*scale-hh];
   const left=[x-a,y+dy],right=[x+a,y+dy],ul=[x-a,y-scale*.31],ur=[x+a,y-scale*.31];
   const order=i===0?[left,ul,below,right,ur,above]:
     i===1?[below,right,left,ur,ul,above]:
     i===2?(goal==='meet2'?[[x-a,y-.57*scale],[x-.45*a,y-scale*.87],ul,above,left,ur,right,below]:[left,below,ul,right,ur,above]):
     (goal==='meet3'?[right,ur,above,below,left,ul]:[below,right,left,ur,ul,above]);
   if(positions.length>4) {
     // A bigger group can spill into a second arc of tags around the table.
     for(const radius of [1.22,1.72,2.26,2.91])for(let j=0;j<12;j++){
       const angle=j*Math.PI/6
       order.push([x+Math.cos(angle)*(a*radius),y+Math.sin(angle)*(scale*.88+hh)*radius])
     }
   }
   const [tx,ty]=pick(order.concat([[x,p.foot+hh],[x+a,y+scale],[x-a,y+scale],[x,y-scale-3*hh]]),i,hw,hh);
   tag.style.left=(tx-x+w/2)+'px';tag.style.top=(ty-shift)+'px'
 }
 document.getElementById('recenter').hidden=!meta.off
}
const gatherings=people=>Object.fromEntries(people.map((_,i)=>[i,'meet'+i]));
function App(){
 const [base]=useState(read);
 const [s,setS]=useState(base.s),[settings,settingsSet]=useState({...defaults,...base.settings});
 const [pause,setPause]=useState(s.t>=89.999&&!s.closed),[panel,setPanel]=useState(null);
 const [display,setDisplay]=useState(s.t||0),[toast,setToast]=useState(''),[saved,setSaved]=useState(true);
 const [err,error]=useState('');
 const world=useRef(),canvas=useRef(),rt=useRef({t:s.t||0,over:s.t>=89.999&&!s.closed}),heads=useRef([]),timer=useRef(0),mounted=useRef(false);
 const people=roster(s)
 const building=panel?.type==='decorate',preview=['hire','lease'].includes(panel?.type)
 const focus=panel?.type==='person'?panel.id:-1;
 const close=()=>setPanel(null);
 function announce(message){
  clearTimeout(timer.current);setToast(message);timer.current=setTimeout(()=>setToast(''),3700)
 }
 function save(){
  const m=rt.current;
  try{localStorage.setItem(SAVE,JSON.stringify({v:1,s:{...m.s,t:m.t},settings:m.settings}))}
  catch{if(mounted.current)setSaved(false)}
 }
 function open(type){
  setToast('');playNote(settings.sound);setPanel({type});
 }
 function person(id,topic){
  setToast('');playNote(settings.sound);
  setPanel({type:'person',id,topic})
 }
 function next(){
  open(s.closed?'end':tasks(s).length?'tasks':'advance')
 }
 function apply(fresh,message,resume=false){
   if(fresh===s||rt.current.changing)return
   rt.current.changing=true
   if(fresh.week!==s.week){
     rt.current.t=0;rt.current.over=false;setDisplay(0)
   }
   if(resume&&!rt.current.over)setPause(false)
   setS(fresh);close();playNote(settings.sound,765);announce(message)
 }
 function confirm(){
   const fresh=settle(s);
   if(s===fresh||rt.current.changing)return;
   rt.current.changing=true;rt.current.t=0;rt.current.over=false;setDisplay(0);
   setS(fresh);playNote(settings.sound,820);setPause(false);
   if(movingNow(s))world.current.resetCamera()
   if(fresh.closed)open('end');else if(movingNow(s)||fresh.week>13){
    close();announce(movingNow(s)?'已搬入隔壁套间 · 现在有 10 个工位名额':'第 '+fresh.week+' 周 · '+people.length+' 名同事在团队中')
   }else{
    close();announce(['','第 11 周　'+(fresh.plan==='mentor'?'许宁与陈澈开始交接演练':'霜线 S1 即将交货'),'第 12 周　许宁已休假，团队按计划工作','第 13 周　许宁返岗，全员复盘'][fresh.week-10])
   }
 }
 function restart(){
   const fresh=initial();rt.current.t=0;rt.current.over=false;setS(fresh);setDisplay(0);setPause(false);
   world.current?.restart();setToast('');close()
 }
 function command(type,id){
   close();setPause(false);
   if(type==='meet'){
    world.current.summon(gatherings(people),'圆桌碰头会',20);
    announce('已通知在岗同事，大家正往讨论桌集合')
   }else{
    world.current.summon({[id]:people[id].spot},people[id].order,16);
    announce(people[id].name+' · '+people[id].order)
   }
 }
 function answer(key,choice){
   if(rt.current.changing)return;
   const fresh=decide(s,key,choice);if(fresh===s)return;
   rt.current.changing=true;setS(fresh);playNote(settings.sound,790);
   const row=fresh.log.at(-1);
   if(choice==='ask'){person(2,'review');return}
   if(choice==='invite'){
    world.current.summon({2:'meet2',3:'meet3'},'交接讨论',23);
    close();setPause(false);announce('许宁请陈澈一起聊聊 · 点陈澈听听他的想法');return
   }
   if(choice==='mentor')world.current.summon({2:'meet2',3:'meet3'},'交接讨论',18);
   if(choice==='pass'||choice==='external')world.current.summon({0:'window'},'回复客户',12);
   if(choice==='photo'||choice==='both')world.current.summon(gatherings(people),'团队合影',24);
   if(choice==='display')world.current.summon({3:'review'},'布置纪念物',12);
   if(choice==='train')world.current.summon({3:'board'},'保留教学样板',14);
   close();
   announce(row.title+(row.money?'　'+row.money+' 万':'')+(row.mood?'　士气 '+(row.mood>0?'+':'')+row.mood:''));
 }
 const speed=rate=>{settingsSet({...settings,rate});setPause(false)};
 const center=()=>{world.current.resetCamera();close()};
 const config=key=>{settingsSet({...settings,[key]:!settings[key]});if(key==='sound')playNote(!settings.sound)};
 const toggle=b=>{setPause(b);playNote(settings.sound,420)};
 useLayoutEffect(()=>{
   const r=rt.current;
   Object.assign(r,{s,people,settings,pause,panel,focus,next,close,center,person,toggle,speed,changing:false});
   heads.current=people.map((_,i)=>document.getElementById('a'+i))
 });
 useEffect(()=>{save()},[s,settings,pause,panel]);
 useEffect(()=>{
   const r=rt.current;let raf,ts=0,lastShown=-1,lastWrite=0;
   mounted.current=true;
   try{
     world.current=createWorld(canvas.current,(locs,meta)=>{
       r.locs=locs;place(heads.current,locs,meta,r.people)
     })
   }catch(e){console.error(e);error('此浏览器没有成功启动 3D 渲染。请使用支持 WebGL 2 的 Chrome 或 Edge，并启用图形加速。');return}
   function render(now){
     const dt=ts?Math.min(.2,(now-ts)/1000):0;ts=now;
     if(!r.panel&&!r.pause&&!document.hidden){
       const step=dt*r.settings.rate;
       if(!r.over||r.s.closed)r.t+=step;
       if(r.s.closed)r.t%=90;
       else if(r.t>=90){
         r.t=89.999;r.over=true;setPause(true);announce(tasks(r.s).length?'本周已暂停 · 点击有提醒的同事，完成本周决定':'已到周末 · 可以结算本周了')
       }
       if(now-lastWrite>5000){lastWrite=now;save()}
     }
     const tick=r.t>=89.999?270:Math.floor(r.t*3);
     if(tick!==lastShown){
       lastShown=tick;setDisplay(r.t)
     }
     world.current.frame(dt,{...r.s,...r.settings,planner:r.planner,paused:!!r.panel||r.pause||document.hidden,focus:r.focus,hour:9+(r.t%18)*.5});
     raf=requestAnimationFrame(render)
   }
   raf=requestAnimationFrame(render);
   function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    if(e.code==='Escape'){r.cancelPlacement?r.cancelPlacement():r.panel?r.close():r.center();return}
    if(r.panel)return;
    if(e.code==='Space'){e.preventDefault();r.toggle(!r.pause)}
    if(['1','2','4'].includes(e.key))r.speed(Number(e.key));
    if(e.code==='KeyF')r.center();
    if(e.code==='KeyT')r.next();
   }
   function visibility(){if(document.hidden)save();ts=0}
   window.addEventListener('keydown',key);window.addEventListener('pagehide',save);
   document.addEventListener('visibilitychange',visibility);
   return ()=>{
     mounted.current=false;clearTimeout(timer.current);
     window.removeEventListener('keydown',key);window.removeEventListener('pagehide',save);
     document.removeEventListener('visibilitychange',visibility);
     cancelAnimationFrame(raf);world.current.destroy()
   }
 },[]);
 const ui={s,people,apply,world,rt,setPanel,app:settings,display,open,person,next,speed,toggle,center,pause,panel,close,restart,confirm,command,answer,config,saved};
 return <div className={'game'+(panel?' modal':'')+(settings.reduced?' still':'')}>
   <canvas ref={canvas} aria-label="澜州工作室 3D 办公室"/>
   <Heads s={s} person={person} visible={settings.names}/>
   <HUD {...ui}/>
   {!!toast&&!panel&&<div className="toast" role="status"><Check/>{toast}</div>}
   {err&&<div role="alert" className="error">{err}</div>}
   {building&&<Designer {...ui}/>}
   {panel&&!building&&<>
    <div className={'curtain '+(preview?'preview':focus!==-1?'talking':'')} onClick={close}/>
    <aside className={'panel '+(preview?'manPanel':'')} key={panel.type+focus+(panel.topic||'')+(panel.candidate??'')} role="dialog" aria-modal="true" aria-label={focus>=0?people[focus].name+'的对话':'办公室面板'}>
      <button className="close" onClick={close} aria-label="关闭"><X/></button>
      {focus>=0&&<Conversation {...ui} act={rt.current.locs?.[focus]}/>}
      {panel.type==='hire'&&<Recruiting {...ui}/>}
      {panel.type==='lease'&&<Leasing {...ui}/>}
      {panel.type==='tasks'&&<ListTasks {...ui}/>}
      {panel.type==='ledger'&&<Ledger {...ui}/>}
      {panel.type==='advance'&&<Ledger {...ui} advance/>}
      {panel.type==='team'&&<Team {...ui}/>}
      {panel.type==='settings'&&<Options {...ui}/>}
      {panel.type==='guide'&&<Guide/>}
      {panel.type==='restart'&&<Restart {...ui}/>}
      {panel.type==='end'&&<Outro {...ui}/>}
    </aside>
   </>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)

