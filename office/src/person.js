import * as T from "three";
import {PI,sin,cos,V,box,ball,group,cyl,ring,art,tube,link,batch,ao,metal,ink} from "./art.js";

const skin=0xffb27b,palm=0xffbe8b
const colors=[0xe36829,0x396fba,0xba85d8,0x6aab89,0xf2ac34,0xcf4326,0x17897f,0x344572,0xf48b77,0x855178],dark=[0xb34221,0x284983,0x8557a8,0x286459,0xce711b,0x80201a,0x205747,0x1e2344,0xcb525a,0x50265a],pants=[0xe7c395,0x374155,0x584562,0x424d53,0x4b5356,0x444e61,0x5e4e46,0x8c6441,0x424259,0x454455]
const white=0xfff7df,brass=0xffbc55
const Y=new V(0,1,0)
import {makeHead,tailoredBody} from './sculpt.js'
function torsoModel(b,id) {
  const c=colors[id],edge=dark[id];
  const hem=id===1?0x2859a1:id===2?0x9c71bb:c
  tailoredBody(b,0,[[.21,-.031],[.267,-.027],[.269,.017],[.264,.039],[.272,.075],[.247,.287],[.258,.4],[.238,.464],[.126,.523],[0,.535]],c)
  const seam=ring(b,0,.028,0,.254,.015,hem)
  seam.rotation.x=PI/2;seam.scale.y=.842
  cyl(b,0,.537,0,.113,.178,skin)
  if(id===1||id===7){
    ring(b,0,.464,-.001,.213,.071,edge).rotation.x=PI/2
    ball(b,0,.352,-.174,.25,.179,.13,c)
    tube(b,[[-.203,.409,-.208],[0,.482,-.283],[.203,.409,-.208]],.032,edge)
    for(let s of [-1,1]){
      ball(b,s*.096,.423,.219,.028,.028,.018,brass)
      tube(b,[[s*.096,.431,.219],[s*.085,.346,.242],[s*.093,.248,.244]],.011,white)
      cyl(b,s*.094,.253,.245,.014,.046,0xd19f61)
      tube(b,[[s*.071,.196,.213],[s*.097,.144,.229],[s*.144,.109,.193]],.009,0x74a3dc)
    }
    box(b,0,.135,.199,.253,.132,.043,0x3267b1,.019)
  }else{
    if(id===0||id===8){
      box(b,0,.258,.192,.206,.461,.053,white,.022)
      for(let s of [-1,1]){
        tube(b,[[s*.168,.467,.122],[s*.109,.342,.19],[s*.117,.069,.197],[s*.15,.015,.172]],.023,id===8?0xffaa8b:0xf88739)
        const pocket=group(b,s*.175,.213,.163,.65*s)
        box(pocket,0,0,0,.113,.107,.033,edge,.015)
        box(pocket,0,.048,.016,.128,.038,.029,0xfc833b,.01)
        ball(pocket,0,.039,.033,.012,.012,.007,brass)
        box(b,s*.131,.418,.173,.117,.155,.051,c,.019).rotation.z=-s*.62
      }
    }
    if([2,4,6].includes(id)){
      ring(b,0,.458,.008,.177,.06,id===2?0xd198df:c).rotation.x=PI/2
      for(let k=-5;k<=5;k++){
        const a=k*.242
        tube(b,[[sin(a)*.267,.053,cos(a)*.219],[sin(a)*.271,.085,cos(a)*.222]],.005,id===2?0xddade2:edge)
      }
    }
    if([3,5,9].includes(id)){
      for(let s of [-1,1]){
        const lapel=group(b,s*.112,.42,.177,s*.19)
        lapel.rotation.z=-s*.6
        box(lapel,0,0,0,.147,.157,.054,white,.018)
        box(lapel,0,.014,.007,.12,.149,.056,id===3?0x8bc9a7:c,.015)
      }
      for(let n=0;n<2;n++)ball(b,0,.32+n*.068,.212,.015,.015,.012,white)
    }
    for(let s of [-1,1])tube(b,[[s*.164,.495,.159],[s*.116,.342,.23],[0,.16,.255]],.016,id===2?0x76538c:ink)
    box(b,0,.1,.254,.137,.169,.026,0xececdc,.012)
    box(b,0,.157,.27,.13,.038,.01,edge)
    box(b,0,.187,.265,.036,.043,.011,metal)
    art(b,-.021,.093,.27,.073,.073,15)
    for(let k=0;k<3;k++)box(b,.036,.112-k*.021,.272,.032,.006,.004,edge)
  }
  batch(b)
}
function bone(parent,r,c,leg,end,id){
  const frame=group(parent)
  const o=cyl(frame,0,0,0,r*(leg?1.055:.94),1,c,r*(leg?1.043:1.025),20)
  if(end&&(leg||id!==3)){
    cyl(frame,0,.382,0,r*1.08,.166,leg?c:dark[id],r*1.096,22)
    cyl(frame,0,.266,0,r*1.092,.083,c,r*.99,22)
    cyl(frame,0,.292,0,r*1.106,.026,leg?0xcbb597:colors[id],r*1.106,22)
  }
  if(!leg&&id===3&&!end){
    cyl(frame,0,.387,0,r*1.06,.106,white,r*1.055,20)
    cyl(frame,0,.317,0,r*1.083,.052,c,r*1.083,20)
  }
  batch(frame)
  const dir=new V()
  return (a,b)=>{frame.position.lerpVectors(a,b,.5);dir.subVectors(b,a);frame.scale.y=dir.length();frame.quaternion.setFromUnitVectors(Y,dir.normalize())}
}
const fit=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
function makeLimb(g,id,s,leg=false){
  const c=leg?pants[id]:colors[id],c2=(!leg&&id===3)?palm:c;
  const r=leg?.112:.092,ab=bone(g,r,c,leg,false,id),bc=bone(g,r*(leg?.94:id===3?.81:.92),c2,leg,true,id);
  const joint=ball(g,0,0,0,r,r,r,c,12);ball(g,s*(leg?.122:.237),leg?0:.388,0,r,r,r,c,12);
  const tip=group(g);
  if(leg){
    box(tip,0,-.008,.042,.212,.162,.302,white,.078)
    box(tip,0,-.063,.049,.224,.077,.321,0xf3e9d8,.038)
    ball(tip,0,-.012,.131,.109,.061,.078,white)
    for(let k=0;k<3;k++)tube(tip,[[-.066,.058-k*.008,.064+k*.031],[0,.078-k*.012,.078+k*.031],[.066,.058-k*.008,.064+k*.04]],.01,k?0xf5e3cc:dark[id])
    box(tip,s*.098,.018,.066,.02,.034,.124,dark[id],.009).rotation.x=.39
    box(tip,0,.007,-.103,.093,.057,.016,colors[id],.007)
  }else {
    ball(tip,0,0,0,.084,.087,.086,palm);
    ball(tip,-s*.057,.016,.03,.037,.049,.038,skin)
  }
  batch(tip);
  const root=new V(s*(leg?.122:.237),leg?0:.388,0);
  const direction=new V(),m=new V(),normal=new V();
  return (target,sit=0)=>{
    direction.subVectors(target,root);
    const l=direction.length();direction.normalize();
    normal.set(s*(leg?.06:.575),leg?.68:-.29,leg?1:-1);
    normal.addScaledVector(direction,-normal.dot(direction)).normalize();
    const spread=Math.sqrt(Math.max(.00005,(leg?.343:.302)**2-l*l*.25));
    m.lerpVectors(root,target,leg?.49:.5).addScaledVector(normal,spread);
    if(leg){m.y=m.y*(1-sit)-.023*sit;m.z=m.z*(1-sit)+.39*sit}
    joint.position.copy(m);tip.position.copy(target);
    ab(root,m);bc(m,target);
  }
}
export function employee(scene,id) {
  const obj=group(scene),body=group(obj),torso=group(body);
  torsoModel(torso,id);
  const head=group(body,0,.904,0),{eyes,smile}=makeHead(head,id);
  const arms=[-1,1].map(s=>makeLimb(body,id,s));
  const legs=[-1,1].map(s=>makeLimb(body,id,s,true));
  const phone=group(body);
  box(phone,0,0,0,.058,.304,.171,0x1c3340,.024);box(phone,-.03,.092,0,.012,.071,.096,0x577a8f,.006);for(let sign of [-1,1])ball(phone,-.039,.092,.022*sign,.009,.016,.016,0x1e2b35)
  box(phone,.028,0,0,.015,.225,.128,0x59abbc);
  batch(phone);
  const board=group(body,0,.248,.46);
  box(board,0,0,0,.479,.395,.027,0x996534,.012);
  const pcb=art(board,0,0,.018,.426,.36,2);
  const notes=group(board,0,0,.018);
  box(notes,0,0,0,.411,.34,.006,0xffefd2);
  art(notes,0,0,.006,.396,.322,6);
  batch(notes);
  box(board,0,.174,.028,.158,.063,.029,metal,.01);
  board.rotation.x=-.43;
  const drink=group(body);cyl(drink,0,0,0,.083,.172,white,.07);
  ring(drink,.086,0,0,.044,.011,ink);cyl(drink,0,.089,0,.069,.008,0x482409);batch(drink);
  const ground=ao(obj,0,.041,0,1.27,1.07,.42);
  const selected=ring(obj,0,.057,0,.449,.023,new T.MeshBasicMaterial({color:0xffce33}));selected.rotation.x=PI/2;
  let sit=0,pace=0,walk=0,speak=0,turn=0;
  const ctrl={obj,head,ground,selected,
    update(dt,t,job,moving,distance,focus,camAngle,wallDt=dt,archived=false){
      const tt=t+id*2.42;
      const blend=1-Math.exp(-11*dt);
      const working=job==="type"||job==="lab",meeting=job==="meet"||job==="teach";
      sit+=((!moving&&(working||meeting)?1:0)-sit)*blend;
      walk+=((moving?1:0)-walk)*blend;
      turn+=(Number(focus)-turn)*(1-Math.exp(-10*wallDt));
      speak+=((focus||meeting||job==="call"?1:0)-speak)*Math.max(blend,focus?.2:0);
      pace+=distance*10.41;
      const stride=sin(pace),breathe=sin(tt*2.9);
      const hip=.787-.083*sit+.008*breathe+walk*(.042*Math.abs(stride)-.025);
      body.position.y=hip;
      body.rotation.z=walk*.036*stride+(1-walk)*.012*breathe;
      const typing=(working&&!moving)?1-turn:0;
      torso.rotation.x=.084*typing;
      head.position.set(.008*breathe,.924+.01*breathe,.055*typing);
      head.rotation.x=-.11+typing*.079+sin(tt*2)*.028+speak*.025*sin(tt*5)-turn*.205;
      const diff=camAngle-obj.rotation.y;
      const look=fit(Math.atan2(sin(diff),cos(diff)),-.87,.87);
      body.rotation.y=turn*Math.atan2(sin(diff),cos(diff))*.84;
      head.rotation.y=sin(tt*1.33)*.096+typing*(job==='lab'?-.48:.58)+turn*look*.34+(meeting?.28*sin(tt*.55):0);
      head.rotation.z=.03*sin(tt*1.88)-.029*turn;
      const blink=fit((sin(tt*1.97)-.985)*70);
      eyes.scale.y=1-.92*blink;eyes.position.y=-.051*blink;
      smile.scale.y=(id===0||id===3)?1+speak*.142*sin(tt*14):1+speak*(.34+.48*sin(tt*15));
      pcb.visible=id===3&&!archived;
      notes.visible=!pcb.visible;
      phone.visible=job==="call"&&turn<.35;board.visible=job==="note"||job==="teach";drink.visible=job==="coffee"&&!moving;
      for(let i=0;i<2;i++){
        const s=i?1:-1,phase=(i?0:PI)+pace;
        const lift=Math.max(0,cos(phase))*walk;
        legs[i](new V(s*.138,.104-hip+.132*lift+.011*sit,.269*stride*s*walk+.35*sit),sit);
        let v=new V(s*.341,-.158+.03*walk,.031-.278*walk*stride*s);
        if(typing>.45)v.set(s*.192,.358+.026*sin(tt*16+s),.571+.034*cos(tt*12+i));
        else if(phone.visible&&i===0) {
          v.set(-.516,.742,.167);phone.position.set(-.54,.881,.155);phone.rotation.z=.019
        } else if(board.visible){
          v.set(s*.234,.216,.45);board.position.y=.278+.016*breathe
        }else if(drink.visible&&i===1){
          const sip=fit((sin(tt*2)+.4)*1.2);v.set(.291-.125*sip,.261+.294*sip,.418);
          drink.position.copy(v);drink.position.x-=.095;drink.rotation.x=.341*sip
        }else if(meeting&&!moving){
          v.set(s*.237,.344+.141*(s===1?1:0)*fit(sin(tt*3)),.468)
        }else if(focus&&i===1&&!moving)v.set(.411,.298+.134*breathe,.29);
        arms[i](v)
      }
    }
  };
  return ctrl
}

