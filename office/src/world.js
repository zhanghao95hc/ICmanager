import * as T from 'three';
import {createFinish,finishMaterials} from './daylight.js';
import {createStudio} from './studio.js';
import {employee} from './person.js';
import {destinations} from './routes.js'
import {navigation,entry,occupancy} from './layout.js'

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function createWorld(canvas, hooks) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-9,9,5,-5,.1,105);
  const hemi=new T.HemisphereLight(0xfff7ed,0xffd2b9,1.405);
  const key=new T.DirectionalLight(0xfff2d6,2.085);
  key.position.set(-5,9,3);key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-17,right:17,top:14,bottom:-14,near:.5,far:34});
  key.shadow.normalBias=.013;key.shadow.bias=-.00022;key.shadow.radius=2;
  const fill=new T.DirectionalLight(0xd8eeff,1.39);fill.position.set(3,5,-8);
  const front=new T.DirectionalLight(0xe1f0ff,.335);front.position.set(5,3,7);
  scene.add(hemi,key,fill,front);
  const studio=createStudio(scene);
  let time=0,w=0,h=0,z=1,px=0,py=0,az=-.472,el=.357,focusPan=0,focusY=0,focusZoom=1,scale=1;
  let command=null,week=0,nav=null,lastLayout=null,lastRoom='',large=false,planner=null
  const rigs=new Map()
  const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
  function floorAt(x,y,pick=false){
    ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),cam)
    const p=ray.ray.intersectPlane(floor,new T.Vector3())
    return {x:p?.x??0,z:p?.z??0,id:pick?studio.pick(ray):null}
  }
  const initial=['talk','desk1','lab','review'];
  function model(look){
    if(!rigs.has(look)){
      const rig=employee(scene,look)
      finishMaterials(rig.obj)
      rigs.set(look,rig)
    }
    return rigs.get(look)
  }
  const actors=[]
  function updateRoster(s){
    if(lastLayout===s.furniture&&lastRoom===s.room&&actors.length===occupancy(s))return
    const first=!lastLayout
    const old=nav
    lastLayout=s.furniture;lastRoom=s.room
    nav=navigation(s.room,s.furniture)
    if(nav.error)throw Error(nav.error)
    for(const rig of rigs.values())rig.obj.visible=false
    actors.length=Math.min(actors.length,occupancy(s))
    for(let i=0;i<occupancy(s);i++){
      const look=i<4?i:s.hires[i-4].k+4
      const seat='desk'+i
      const a=actors[i]
      if(!a||a.look!==look||first){
        const rig=model(look),newHire=!first&&i>=4
        const goal=initial[i]||seat,p=nav.points[goal]
        rig.obj.position.set(newHire?entry[0]:p[0],0,newHire?entry[1]:p[1])
        rig.obj.rotation.y=newHire?Math.PI:p[2]
        rig.update(1.5,0,newHire?'walk':p[3],newHire,0,false,0)
        actors[i]={rig,look,goal:'',path:[],idle:0}
      }else{
        const pos=a.rig.obj.position,point=nav.points[seat]
        const changed=old.points[seat].some((v,j)=>v!==point[j])
        if(changed||nav.blocked(pos.x,pos.z,a.goal)||!nav.route(pos.x,pos.z,seat).length){
          pos.set(point[0],0,point[1]);a.rig.obj.rotation.y=point[2]
          a.rig.update(1,0,'type',false,0,false,0)
        }
        a.path=[];a.goal='';a.idle=0
      }
    }
  }
  const proj=new T.Vector3(),finish=createFinish(renderer,scene,cam);
  function layout(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio||1,Math.max(1,Math.sqrt(3000000/w/h))));
    renderer.setSize(w,h,false);
    camera()
  }
  function camera(){
    let span=Math.max(large?23.55:15.91,(large?10.48:9.13)*w/h)
    if(w<810&&h>w)span=large?22.4:Math.max(12.7,Math.min(15.6,w/40))
    else if(w<900||h<575)span=Math.max(large?23.55:16.42,(large?11.8:9.97)*w/h)
    const plan=!!planner,compact=w<=650||(w<=690&&h>w)
    const editing=planner?.editing
    let panX=px+focusPan,panY=py+focusY
    const yaw=plan?-.172:az
    if(plan){
      const side=editing||compact?0:Math.min(w*.5,410)+w*.055
      const top=editing?(h<510?45:72):18
      const bottom=editing?(h<510?86:w<720?179:159):compact?h*.615:24
      const fw=Math.max(220,w-side),fh=Math.max(135,h-bottom-top)
      scale=Math.min(fw/(large?23.5:15.52),fh/(large?11.74:10.92))
      panX=-side/2;panY=(top-bottom)/2
    }else scale=z*focusZoom*w/span
    cam.left=-w/scale*.5;cam.right=-cam.left;cam.top=h/scale*.5;cam.bottom=-cam.top;
    const tilt=plan?(editing?.944:.536):el+(w<810&&h>w?.2:0);
    cam.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(35);
    cam.lookAt(0,0,0);
    const offset=new T.Vector3(-panX/scale,panY/scale,0).applyQuaternion(cam.quaternion);
    offset.y+=plan?1.6:1.698;if(large)offset.x-=4;
    cam.position.add(offset);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  function project(o,y) {
    proj.set(o.position.x,y,o.position.z).project(cam);
    return [(proj.x+1)*w*.5,(1-proj.y)*h*.5]
  }
  function resetCamera(){
    px=0;py=0;z=1;az=-.472;el=.357;camera()
  }
  function clip(){
    px=clamp(px,-w*.66*z,w*.66*z);py=clamp(py,-h*.58*z,h*.58*z);camera()
  }
  function zoom(k,x=w/2,y=h/2){
    const n=clamp(z*k,.65,2.25);
    px=(px-(x-w/2))*n/z+(x-w/2);py=(py-(y-h/2))*n/z+(y-h/2);z=n;clip()
  }
  const touches=new Map();
  function down(e){canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY,e.button])}
  function move(e) {
    if(!touches.has(e.pointerId))return;
    const [x,y,btn]=touches.get(e.pointerId);
    if(touches.size===2){
      const [a,b]=[...touches].find(([id])=>id!==e.pointerId)[1];
      zoom(Math.hypot(a-e.clientX,b-e.clientY)/Math.max(1,Math.hypot(a-x,b-y)),a,b)
    }else if(btn===2||e.shiftKey){
      az=clamp(az-(e.clientX-x)*.005,-1.17,-.16);
      el=clamp(el+(e.clientY-y)*.005,.3,.93)
    }else{
      px+=e.clientX-x;py+=e.clientY-y
    }
    clip();touches.set(e.pointerId,[e.clientX,e.clientY,btn]);
  }
  function release(e){touches.delete(e.pointerId)}
  const events={pointerdown:down,pointermove:move,pointerup:release,pointercancel:release,contextmenu:e=>e.preventDefault(),dblclick:resetCamera,
    wheel:e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0013),e.clientX,e.clientY)}};
  for(const [name,fn] of Object.entries(events))canvas.addEventListener(name,fn,{passive:false});
  window.addEventListener("resize",layout);layout();
  let motion=0,talkTime=0;
  function frame(dt,state){
    const {focus,paused,rate}=state;
    planner=state.planner
    const room=planner?.room||state.room
    large=room==='suite'
    updateRoster(state)
    const {points,route}=nav
    const step=paused?0:dt*rate;
    motion+=step;
    if(week!==state.week){
      week=state.week;command=null;time=state.t||0;
      actors.forEach((a,i)=>{a.goal='';a.path=[];a.idle=0})
    }
    time+=step;
    if(command && time>=command.ends)command=null;
    let offset=0,offsetY=0,closeup=1;
    const alpha=state.reduced?1:1-Math.exp(-dt*9);
    if(focus>=0 && actors[focus]?.rig.obj.visible){
      talkTime+=dt;
      const mobile=w<=650||(w<=690&&h>w);
      const [x,y]=project(actors[focus].rig.obj,1.25);
      const target=mobile?w*.5:(w-(w<=840?Math.min(w*.5,357):410)-w*.025)*.5;
      const ty=mobile?h*.17:h*.48;
      closeup=clamp((mobile?1.92:1.52)/z,.66,2.6);
      offset=target-w*.5-px-(x-px-focusPan-w*.5)*closeup/focusZoom;
      offsetY=ty-h*.5-py-(y-py-focusY-h*.5)*closeup/focusZoom
    }else talkTime=0;
    focusPan+=(offset-focusPan)*alpha;focusY+=(offsetY-focusY)*alpha;
    focusZoom+=(closeup-focusZoom)*alpha;camera();
    const sunset=clamp((state.hour-14.8)/3.2,0,1);
    key.color.setRGB(1,.887-.23*sunset,.676-.36*sunset);hemi.intensity=1.227-.328*sunset;
    fill.color.setRGB(.687-.38*sunset,.855-.34*sunset,1);
    studio.update(motion,planner?{...state,room,furniture:planner.list||state.furniture}:state)
    if(planner?.candidate!==undefined&&planner.selected){
      const rig=model(4+planner.candidate),desk=planner.selected
      const angle=desk.r*Math.PI/2
      rig.obj.visible=true;rig.obj.position.set(desk.x-Math.sin(angle)*.5,0,desk.z-Math.cos(angle)*.5)
      rig.obj.rotation.y=angle;rig.selected.visible=true
      rig.update(.36,motion,'type',false,0,false,0)
    }
    for(const [look,rig] of rigs)if(!actors.some(a=>a.look===look)&&look!==(planner?.candidate===undefined?-1:4+planner.candidate))rig.obj.visible=false
    const locs=[],goals=destinations(state,time,command?.seats);
    for(let i=0;i<actors.length;i++){
      let actor=actors[i],obj=actor.rig.obj,pos=obj.position;
      const target=goals[i];
      obj.visible=target!=='leave'&&!planner?.editing;
      if(!obj.visible){locs.push(null);continue}
      if(actor.goal!==target){
        let p=route(pos.x,pos.z,target)
        if(!p.length){
          const seat=points['desk'+i]
          pos.set(seat[0],0,seat[1]);p=route(pos.x,pos.z,target)
        }
        if(p.length){actor.goal=target;actor.path=Math.hypot(pos.x-p[0][0],pos.z-p[0][1])<.005?p.slice(1):p;actor.idle=target.startsWith('meet')?-([0,.35,.12,.74][i]??i*.113):0}
      }
      const destData=points[actor.goal]||points['desk'+i];
      let yaw=destData[2],dist=0;
      if(actor.path.length && step>0){
        const [x,y]=actor.path[0],dx=x-pos.x,dz=y-pos.z,d=Math.hypot(dx,dz);
        yaw=Math.atan2(dx,dz);
        dist=Math.min(d,step*1.62*clamp((actor.idle-.05)*6,0,1));
        if(d>.0001){pos.x+=dx/d*dist;pos.z+=dz/d*dist}
        if(d<dist+.035)actor.path.shift();
        actor.idle+=step;
      }
      const moving=actor.path.length>0;
      if(step>0)obj.rotation.y+=angle(yaw,obj.rotation.y)*(1-Math.exp(-step*11));
      const pose=destData[3]==='meet'&&i===3&&state.plan==='mentor'&&week<12?'teach':destData[3];
      const job=moving?(pose==='call'?'call':'walk'):pose;
      actor.rig.selected.visible=focus===i;
      actor.rig.update(step,focus===i?motion+talkTime:motion,job,moving,dist,focus===i,az,dt,!!state.board);
      if(!moving)studio.swivel(actor.goal,actor.rig.head.parent.rotation.y);
      const [x,y]=project(obj,actor.rig.head.parent.position.y+.925);
      const foot=project(obj,0);
      const activity=!moving&&i>=4&&actor.goal.startsWith('meet')?'listen':job
      locs.push({x,y,foot:foot[1],s:scale,job:activity,goal:actor.goal,walk:moving});
    }
    hooks(locs,{z,off:Math.abs(z-1)+Math.abs(px)+Math.abs(py)+Math.abs(az+.472)+Math.abs(el-.357)>.025,command:command?.label});
    finish.draw(sunset)
  }
  return {frame,resetCamera,zoom,floorAt,
    summon(seats,label,seconds=15){command={seats,label,ends:time+seconds+(large?8:0)}},
    restart(){
      lastLayout=null;actors.length=0;planner=null;large=false;
      week=0;motion=0;time=0;command=null;resetCamera()
    },
    
    destroy(){
      for(const [name,fn] of Object.entries(events))canvas.removeEventListener(name,fn);
      window.removeEventListener("resize",layout);
      scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
      finish.dispose();renderer.dispose()
    }}
}

