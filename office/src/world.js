import * as T from 'three';
import {createFinish} from './daylight.js';
import {createStudio} from './studio.js';
import {employee} from './person.js';
import {route,points,destinations} from './routes.js';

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
  Object.assign(key.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:34});
  key.shadow.normalBias=.013;key.shadow.bias=-.00022;key.shadow.radius=2;
  const fill=new T.DirectionalLight(0xd8eeff,1.39);fill.position.set(3,5,-8);
  const front=new T.DirectionalLight(0xe1f0ff,.335);front.position.set(5,3,7);
  scene.add(hemi,key,fill,front);
  const studio=createStudio(scene);
  let time=0,w=0,h=0,z=1,px=0,py=0,az=-.472,el=.357,focusPan=0,focusY=0,focusZoom=1,scale=1;
  let command=null,week=0;
  const initial=['talk','desk1','lab','review'];
  function stand(i) {
    const rig=employee(scene,i),p=points[initial[i]];
    rig.obj.position.set(p[0],0,p[1]);rig.obj.rotation.y=p[2];
    rig.update(1.5,0,p[3],false,0,false,0);
    return {rig,goal:initial[i],path:[],idle:1}
  }
  const actors=[0,1,2,3].map(stand);
  const proj=new T.Vector3(),finish=createFinish(renderer,scene,cam);
  function layout(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio||1,Math.max(1,Math.sqrt(3000000/w/h))));
    renderer.setSize(w,h,false);
    camera()
  }
  function camera(){
    let span=Math.max(15.91,9.13*w/h);
    if(w<810&&h>w)span=Math.max(12.7,Math.min(15.6,w/40));
    else if(w<900||h<575)span=Math.max(16.42,9.97*w/h);
    scale=z*focusZoom*w/span;
    cam.left=-w/scale*.5;cam.right=-cam.left;cam.top=h/scale*.5;cam.bottom=-cam.top;
    const tilt=el+(w<810&&h>w?.2:0);
    cam.position.set(Math.sin(az)*Math.cos(tilt),Math.sin(tilt),Math.cos(az)*Math.cos(tilt)).multiplyScalar(35);
    cam.lookAt(0,0,0);
    const offset=new T.Vector3((-px-focusPan)/scale,(py+focusY)/scale,0).applyQuaternion(cam.quaternion);
    offset.y+=1.698;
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
    if(focus>=0 && actors[focus].rig.obj.visible){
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
    studio.update(motion,state);
    const locs=[],goals=destinations(state,time,command?.seats);
    for(let i=0;i<4;i++){
      let actor=actors[i],obj=actor.rig.obj,pos=obj.position;
      const target=goals[i];
      obj.visible=target!=='leave';
      if(!obj.visible){locs.push(null);continue}
      if(actor.goal!==target){
        const p=route(pos.x,pos.z,target);
        if(p.length){actor.goal=target;actor.path=Math.hypot(pos.x-p[0][0],pos.z-p[0][1])<.005?p.slice(1):p;actor.idle=target.startsWith('meet')?-[0,.35,.12,.74][i]:0}
      }
      const destData=points[actor.goal]||points[initial[i]];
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
      locs.push({x,y,foot:foot[1],s:scale,job,goal:actor.goal,walk:moving});
    }
    hooks(locs,{z,off:Math.abs(z-1)+Math.abs(px)+Math.abs(py)+Math.abs(az+.472)+Math.abs(el-.357)>.025,command:command?.label});
    finish.draw(sunset)
  }
  return {frame,resetCamera,zoom,
    summon(seats,label,seconds=15){command={seats,label,ends:time+seconds}},
    restart(){
      actors.forEach(({rig},i)=>{const d=points[initial[i]];rig.obj.position.set(d[0],0,d[1]);rig.obj.rotation.y=d[2]});
      week=0;motion=0;time=0;command=null;resetCamera()
    },
    
    destroy(){
      for(const [name,fn] of Object.entries(events))canvas.removeEventListener(name,fn);
      window.removeEventListener("resize",layout);
      scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
      finish.dispose();renderer.dispose()
    }}
}

