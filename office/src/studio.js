import * as T from "three";
import {meetCenter,points} from "./routes.js";
import {rect,seatOwner,rooms} from "./layout.js";
import {finishMaterials} from "./daylight.js";
import {PI,sin,cos,group,box,ball,cyl,ring,link,tube,batch,art,roundArt,leaf,collectLeaves,upholstered,ao,canvasMap,rulerTexture,panel,flat,noise,ink,shell,metal,maple,gold,turquoise} from "./art.js";

const chalk=0xfff8e4, pine=0x614632, rust=0xc35626, teal=0x205755;
const binders=[0xee862b,0xf0bd45,0x328884,0xd45d43,0x4e7490,0xf4e4bb];
function plant(parent,x,y,z,s,type=0) {
  const g=group(parent,x,y,z);g.scale.setScalar(s);
  ao(g,0,.005,0,.96,.82,.45);
  const color=[0xffefda,0xbe6d46,0x91b6a7,0x426c6e][type%4];
  const terracotta=type===1;
  cyl(g,0,.232,0,.278,.414,color,.211,32);
  cyl(g,0,.048,0,.22,.054,color,.219,32);
  cyl(g,0,.463,0,.267,.014,0x4e3524,.26,26);
  ring(g,0,.453,0,.268,.023,color).rotation.x=PI/2;
  ring(g,0,.075,0,.216,.009,terracotta?0xe99764:0xc0a575).rotation.x=PI/2;
  for(let k=0;k<12;k++){
    const a=k*2.4,r=.075+.114*Math.abs(sin(k*4));
    ball(g,r*cos(a),.475,r*sin(a),.026,.017,.03,k%3?0x795539:0xb98252,8)
  }
  const rng=noise(25+type);
  const kind=type===3?0:[0,3,1,2][type];
  const count=kind===0?9:kind===3?11:14;
  for(let j=0;j<count;j++){
    const a=j*2.4+type,scale=.48+rng()*.178;
    const band=j/count,h=.643+.443*band+.104*rng(),r=.214*(1-band)+.05;
    const m=group(g,0,0,0,a);
    tube(m,[[0,.458,0],[0,(h+.42)*.5,r*.26],[0,h+.025,r+.024]],.012,0x528237,5);
    const t=kind===0?1.81-band*1.01:1.86-1.64*band;
    leaf(m,0,h,r,0,t,scale,scale*(kind===0?1.09:kind===3?.68:.73),kind,(rng()-.5)*.58,1.08+rng()*.31)
  }
}
function trail(parent,x,y,z,size=1){
  const g=group(parent,x,y,z);g.scale.setScalar(size)
  for(let k=0;k<3;k++){
    let pos=[]
    for(let i=0;i<7-2*k;i++)pos.push([.16*k-.19+sin(i*1.51+k)*.054,-i*.181+.02*k,.052*cos(i*.886+k)])
    tube(g,pos,.014,0x64803b,13);
    for(const [i,[x,y,z]] of pos.entries()){
      let a=i%2?-1:1,d=.345-i*.009;
      leaf(g,x,y,z,.92*a,2.31,d,d*.98,1,-.226*a,1.1+.33*cos(i*k))
    }
  }
  return g
}
function shelfPlant(g,x,y,z){
  plant(g,x,y,z,.62,2);trail(g,x,y+.153,z+.329,.828)
}
function bind(g,x,y,z,n,s=1) {
  for(let i=0;i<n;i++){
    let h=(.42+.05*cos(i*71))*s,X=x+i*.137*s;
    box(g,X,y+h/2,z,.128*s,h,.29*s,binders[i%6],.01);
    box(g,X,y+h*.68,z+.147*s,.068*s,h*.41,.009,chalk);
    cyl(g,X,y+.07*s,z+.15*s,.023*s,.011,metal).rotation.x=PI/2;
  }
}
export function carton(g,x,y,z,s=1) {
  let b=group(g,x,y,z);b.scale.setScalar(s);
  box(b,0,.34,0,.85,.67,.73,0xce8c52,.019);
  box(b,0,.67,0,.16,.018,.74,0xf0bf85);
  box(b,0,.55,.368,.16,.24,.008,0xefbe84);
  box(b,-.22,.25,.37,.26,.145,.01,shell);
  for(let i=0;i<6;i++)box(b,-.30+.03*i,.25,.376,.009+.006*(i%2),.083,.008,pine);
  art(b,-.427,.327,0,.662,.595,7,0,-PI/2);
  ao(b,0,.006,0,1.42,1.38,.47)
}
function cup(g,x,y,z,s=1,c=chalk){
  const p=group(g,x,y,z);p.scale.setScalar(s);
  ao(p,0,.004,0,.35,.33);
  cyl(p,0,.103,0,.1,.2,c,.09);cyl(p,0,.205,0,.079,.005,pine);
  ring(p,.105,.111,0,.057,.016,c);
  art(p,0,.113,.101,.11,.11,15);
  ring(p,0,.201,0,.093,.009,c).rotation.x=PI/2;ring(p,0,.016,0,.083,.009,0xc9ad89).rotation.x=PI/2;
}
function paper(g,x,y,z,a=0) {
  const p=group(g,x,y,z,a);
  box(p,0,.012,0,.367,.024,.469,chalk,.008);
  art(p,0,.026,0,.352,.458,6,-PI/2);
}
function floor(g,wing=false) {
  const width=wing?8.01:13.24;
  box(g,0,-.189,0,width,.367,8.58,0xb87749,.078);
  box(g,0,-.32,0,width-.18,.19,8.43,0x673d2e,.072)
  const shadow=flat(canvasMap(512,384,(c,w,h)=>{
    c.shadowColor='#00151a';c.shadowBlur=31;c.fillStyle='#00171a';c.fillRect(44,48,w-88,h-96)
  }),true)
  shadow.opacity=.76;panel(g,.074,-.448,.049,width+1.84,10.57,shadow,-PI/2)
  art(g,0,.001,0,wing?7.99:13.15,8.475,10,-PI/2,0,0xfff9f0);
  box(g,0,-.111,4.289,width-.139,.043,.018,0xf1bd73,.007);
  box(g,-width*.5,-.111,0,.019,.043,8.422,0xf1bd73,.007);
  // The back and side walls use local X for width and +Z towards the room.
  for(let i=0;i<(wing?1:2);i++){
    const wall=i?group(g,6.53,0,0,-PI/2):group(g,0,0,-4.23);
    const w=i?8.65:width-.06;
    box(wall,0,1.83,0,w,3.67,.153,0xffe3c3,.02);
    box(wall,0,.52,.07,w,1.05,.102,0x386361);
    for(let x=.02-w/2;x<w/2;x+=.53)box(wall,x,.51,.124,.017,.95,.014,0x244e4b);
    box(wall,0,1.054,.123,w,.089,.11,teal,.014);
    box(wall,0,.074,.144,w,.145,.12,0x213f42,.012);
    box(wall,0,3.66,0,w+.04,.143,.235,0x234751,.022)
    box(wall,0,3.563,.093,w,.041,.085,0xd7a360,.012)
    box(wall,0,1.08,.18,w,.025,.024,0xeeb865,.006)
    box(wall,(i?1:-1)*w/2,1.83,0,.08,3.67,.206,0x294f54,.013)
  }
}
function windows(g) {
  const wall=group(g,0,0,-4.09);
  for(let x of [.12,3.94]){
    const p=group(wall,x,2.25,0),w=2.94;
    box(p,0,0,0,w+.14,2.35,.089,0x855331,.028);
    art(p,0,0,.057,w,2.256,x>1?13:0,0,0,0xfffaff);
    for(let z of [-1,1])box(p,z*w/2,0,.12,.083,2.3,.12,0xf7debb,.015);
    box(p,0,0,.094,.059,2.27,.077,metal);
    box(p,0,.034,.094,w,.061,.077,metal);
    box(p,0,-1.16,.117,w+.24,.117,.44,shell,.018);
    for(let n=0;n<5;n++)box(p,0,1.088-n*.09,.149,w+.024,.056,.124,0xd9af84,.01).rotation.x=.19;
    for(let z of [-1,1])box(p,z*1.1,.9,.205,.012,.45,.011,0xf8e2bf);
    box(p,0,1.173,.16,w+.15,.107,.202,0xc69362,.012)
  }
  plant(wall,-.94,1.16,.24,.66,2);trail(wall,-.95,1.26,.453,.78)
  const ledge=group(g,-6.065,3.358,-3.887)
  box(ledge,0,-.09,0,.899,.127,.476,maple,.024)
  plant(ledge,0,-.028,0,.587,2)
  trail(ledge,-.18,.105,.191,1.07)
  trail(ledge,.15,.095,.193,.71)
  plant(wall,4.99,1.16,.24,.49,1);
  bind(wall,2.73,1.16,.24,5,1.07);
}
function officeBoards(g) {
  const b=group(g,-2.98,2.056,-4.067);
  ao(b,0,-.05,.03,4.5,3.1,.35,0);
  box(b,0,0,.032,2.755,1.9,.088,metal,.043);
  const plan=rulerTexture((c,w,h)=>{
    c.fillStyle='#fff8e9';c.fillRect(0,0,w,h)
    const text=(s,x,y,size,col='#1b343d')=>{
      c.font='bold '+size+'px "KaiTi","Microsoft YaHei UI",sans-serif';c.fillStyle=col;c.fillText(s,x,y)
    }
    function line(x1,y1,x2,y2,col,t=4){
      c.strokeStyle=col;c.lineWidth=t;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
    }
    const pen='#183543',red='#c8532b',blue='#236da3',green='#148271'
    c.lineCap='round';c.lineJoin='round'
    c.translate(13,13);c.rotate(-.013)
    text('霜线  S1    /    SoC',22,90,61)
    line(18,110,520,103,pen,5)
    const module=(name,x,y,d,h)=>{
      c.strokeStyle=pen;c.lineWidth=5;c.strokeRect(x,y,d,h)
      c.textAlign='center';text(name,x+d/2,y+h*.5+16,name==='CPU'?52:39)
      c.textAlign='left'
    }
    module('CPU',233,167,233,232);module('ADC',24,180,135,80);module('PLL',26,318,135,72)
    module('SRAM',524,182,150,81);module('I/O',524,309,147,76)
    for(let i=0;i<3;i++)for(let y of [204,338]){
      line(159,y+i*16,232,y+i*16,pen);line(466,y+i*16,524,y+i*16,pen)
    }
    for(let k=0;k<6;k++){
      line(282+k*24,164,282+k*24,140,pen)
      line(282+k*24,400,282+k*24,427,pen)
    }
    for(const [i,s] of ['RTL  冻结','接口验证','时序检查','版图签核'].entries()){
      const y=53+i*96;c.lineWidth=4;c.strokeRect(748,y,38,38)
      text(s,816,y+34,45)
      if(i<3){line(748,y+17,764,y+36,green,8);line(764,y+36,802,y-15,green,8)}
    }
    for(let i=0;i<3;i++){
      const y=537+i*85,ink=[blue,green,red][i]
      text(['clk','valid','data'][i],36,y+6,47,ink)
      c.beginPath();c.strokeStyle=ink;c.lineWidth=6
      let prev=y;c.moveTo(198,y)
      for(let j=0;j<16;j++){
        const a=198+j*56
        prev=y-44*(['0101010101010101','0001111000111100','0001011000101000'][i][j]==='1'?1:0)
        c.lineTo(a,prev);c.lineTo(a+56,prev)
      }
      c.stroke()
    }
  },1176,780)
  panel(b,0,0,.082,2.67,1.8,plan);
  box(b,0,-.947,.103,2.77,.076,.189,metal,.018);
  for(let i=0;i<3;i++)box(b,-.83+i*.37,-.875,.17,.286,.062,.058,binders[i+2],.012);
  const a=group(g,-5.435,2.02,-4.058);
  box(a,0,0,0,1.89,1.88,.073,0x955532,.032);box(a,0,0,.037,1.77,1.76,.072,0xca8b56);art(a,0,0,.075,1.763,1.746,9,0,0,0xe9c6a7);
  for(let [x,y,k] of [[-.413,.436,4],[.389,-.405,1]]){
    const f=group(a,x,y,.104);f.rotation.z=.114;
    box(f,0,0,0,.725,.725,.035,shell);art(f,0,0,.02,.65,.65,k);
    ball(f,0,.32,.049,.036,.036,.028,0xff4a24)
  }
  for(let i=0;i<6;i++){
    const p=group(a,((i<3)?1:-1)*(.23+(i%2)*.356),((i<3)?1:-1)*(.15+(i%3)*.218),.1+.01*i);
    p.rotation.z=.114*cos(i*3.6);
    box(p,0,0,0,.32,.31,.015,[0xffce46,0xfff2cf,0xf5a689,0xffe68c][i%4]);
    for(let k=0;k<3;k++)box(p,0,.05-.055*k,.009,.215,.012,.008,0xac7857);
    ball(p,0,.131,.024,.026,.026,.023,0xc64d2f)
  }
  const t=group(g,2.05,2.636,-4.007);
  ring(t,0,0,.018,.413,.031,0xe79040)
  const dial=rulerTexture((c,w,h)=>{
    c.fillStyle='#fff4dd';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#1e2d39';c.font='bold 76px "Trebuchet MS",sans-serif'
    c.translate(w/2,h/2)
    for(let i=1;i<=12;i++)c.fillText(String(i),sin(i*PI/6)*181,-cos(i*PI/6)*181+4)
    c.fillStyle='#bd6333';c.font='bold 27px "Trebuchet MS",sans-serif';c.fillText('S 1',0,-85)
  },520,520)
  const clockFace=new T.Mesh(new T.CircleGeometry(.362,60),dial);clockFace.position.set(0,0,.105);t.add(clockFace)
  cyl(t,0,0,.024,.425,.118,rust,.425,48).rotation.x=PI/2;
  cyl(t,0,0,.09,.366,.026,chalk,.366,48).rotation.x=PI/2;
  for(let i=0;i<12;i++){let a=i*PI/6;box(t,.334*sin(a),.334*cos(a),.112,.009,.027,.007,ink).rotation.z=-a}
  return t
}
function kitchen(g) {
  const k=group(g,6.34,0,-2.93,-PI/2);
  ao(k,0,.01,.53,3.11,1.44);
  box(k,-.567,.995,.466,.89,1.99,.878,0xe5d8c3,.07);
  for(let i=0;i<2;i++){
    box(k,-.567,.67+i*.987,.937,.873,i?.655:1.29,.151,chalk,.038);
    box(k,-.29,1.126+.385*i,1.028,.045,.169,.044,metal,.009)
  }
  box(k,.577,.489,.49,1.35,.97,.867,0xc4864f,.032);
  for(let i=0;i<2;i++){
    box(k,.246+.665*i,.49,.95,.636,.834,.066,maple,.01);
    box(k,.246+.665*i,.812,1.003,.206,.04,.055,pine)
  }
  box(k,.58,1,.48,1.414,.115,1.076,shell,.026);
  box(k,.262,1.367,.564,.46,.62,.438,metal,.036);
  box(k,.262,1.572,.805,.443,.198,.214,0x9aadaf,.021)
  box(k,.262,1.543,.918,.317,.114,.02,metal,.017)
  for(let i=0;i<3;i++)ball(k,.172+.09*i,1.542,.935,.026,.026,.014,[0xd76b2b,0xf6ca6a,0x70ddba][i])
  cyl(k,.26,1.397,.85,.052,.12,shell)
  box(k,.258,1.083,.805,.459,.042,.34,metal,.012)
  box(k,.97,1.064,.429,.413,.02,.564,0x45666c,.01)
  tube(k,[[1.114,1.052,.19],[1.114,1.419,.19],[1.08,1.413,.414],[1.08,1.32,.414]],.027,metal)
  box(k,-.645,1.555,1.024,.274,.328,.016,0xffcf53,.009).rotation.z=-.149
  art(k,-.632,1.564,1.036,.23,.26,6,0,.01).rotation.z=-.149
  ball(k,-.635,1.71,1.055,.038,.038,.02,0x188184)
  art(k,-.393,1.893,1.027,.152,.152,15)
  tube(k,[[.776,.849,1.02],[.781,.847,1.137],[1.142,.847,1.137],[1.144,.849,1.02]],.021,metal)
  box(k,.96,.626,1.152,.255,.451,.025,0xf7edde,.01)
  for(let a of [-1,1])box(k,.96+a*.081,.626,1.168,.018,.451,.006,0x58858c)
  cup(k,.23,1.112,.835,.96);cup(k,.75,1.062,.884,.875,0xe88c26);
  box(k,-.55,2.279,.45,.799,.557,.635,shell,.027);
  box(k,-.62,2.278,.773,.566,.389,.046,metal,.025);
  for(let i=0;i<3;i++)box(k,0,2.14+i*.44,.29,2.4,.078,.58,maple,.01)
  for(let i=0;i<5;i++)box(k,-.191,2.408-i*.058,.745,.081,.026,.017,metal,.009)
  box(k,.494,2.098,.548,1.27,.046,.064,new T.MeshBasicMaterial({color:0xffdf98}),.016)
  for(let i=0;i<3;i++)cyl(k,.24+i*.25,2.498,.293,.123,.051,pine)
  for(let i=0;i<4;i++)cyl(k,.144+.266*i,2.36,.308,.1,.31,binders[i],.1,10);
  shelfPlant(k,-.78,3.07,.35);
  plant(k,.58,3.07,.3,.42);
}


// Each pane has its own visual language. Logic shows clock and handshake
// signals, while the bench instrument sweeps two analogue traces.
function screens(){
 const bench=canvasMap(420,210),logic=canvasMap(504,288)
 const scope=bench.image.getContext('2d'),waves=logic.image.getContext('2d')
 const channels=['#ffd248','#44f4cd','#f488f5','#8bd5ff','#a6ed6b']
 function channel(c,name,x,y,tone){
   c.fillStyle=tone;c.font='bold 13px Consolas, monospace';c.fillText(name,x,y)
 }
 function draw(tick){
    let c=scope
    c.fillStyle='#071822';c.fillRect(0,0,420,210)
    c.beginPath();c.strokeStyle='#244458';c.lineWidth=1
    for(let x=0;x<420;x+=30){c.moveTo(x,0);c.lineTo(x,210)}
    for(let y=0;y<210;y+=30){c.moveTo(0,y);c.lineTo(420,y)}
    c.stroke()
    channel(c,'CH1     200mV',13,17,channels[0]);channel(c,'CH2     500mV',161,17,channels[1]);channel(c,'Trig',365,17,'#fffbe3')
    for(let a=0;a<2;a++){
      c.beginPath();c.strokeStyle=c.shadowColor=channels[a];c.shadowBlur=5;c.lineWidth=3.3
      for(let j=0;j<420;j++){
         const x=j+tick*29.32
         c.lineTo(j,62+a*88+34*(a?Math.sign(sin(x/32))*.91:sin(x/32)+.045*sin(x/1.41)))
      }
      c.stroke();c.shadowBlur=0
    }
    c=waves
    c.fillStyle='#0a1522';c.fillRect(0,0,504,288)
    c.fillStyle='#163750';c.fillRect(0,0,504,30);c.fillRect(0,270,504,18)
    channel(c,'S1   /   WAKE-UP    #013',14,20,'#c9f6ff');channel(c,'SIM',450,20,channels[4])
    for(let i=0;i<5;i++){
       const y=68+45*i
       c.fillStyle='#1c3541';c.fillRect(0,y+14,504,1)
       const color=channels[i]
       c.lineWidth=3;c.strokeStyle=color;c.beginPath()
       for(let k=0;k<=16;k++){
         let x=89+25*k,pos=(k+Math.floor(tick*1.6))%16
         const word=['0101010101010101','0000111111111111','0000000110000111','0000110010110010','0000011110000111'][i]
         const py=y-Number(word[pos])*26
         c.lineTo(x,py);c.lineTo(x+25,py)
       }
       c.stroke();channel(c,['clk','rst_n','ready','data','valid'][i],14,y-4,color)
    }
    c.fillStyle='#fff8dc';c.fillRect(89+Math.floor(tick*104)%400,32,2,234)
    bench.needsUpdate=logic.needsUpdate=true
 }
 draw(0)
 return {scope:flat(bench),logic:flat(logic),update:draw}
}
function layoutPanel(g){
  const diag=rulerTexture((c,w,h)=>{
    c.fillStyle='#121827';c.fillRect(0,0,w,h)
    c.fillStyle='#284057';c.fillRect(0,0,w,27)
    c.font='bold 15px monospace';c.fillStyle='#deedff';c.fillText('S1 TOP   /   ROUTE',13,19)
    const r=noise(13)
    for(let i=0;i<15;i++){
      const x=342+r()*38
      c.fillStyle=['#8ffdc8','#e89e84','#97adf4'][i%3]
      c.fillRect(x,39+i*16,26+r()*75,4)
      c.fillStyle='#39767f';c.fillRect(16,40+i*16,12+r()*41,4)
    }
  },512,280)
  panel(g,0,.566,.054,1.296,.687,diag)
  const die=art(g,-.107,.537,.057,.641,.59,5)
  die.material=new T.MeshBasicMaterial({map:die.material.map,color:0xeeeaff})
}
function lab(g,display){
  const f=group(g,6.29,0,.61,-PI/2);
  ao(f,0,.013,.5,5.7,2.43,.42);
  box(f,0,.937,.517,4.38,.133,1.15,0xe9ba7e,.027);
  art(f,0,1.005,.517,4.324,1.092,3,-PI/2)
  art(f,.842,1.012,.651,1.385,.846,14,-PI/2)
  const badge=group(g,6.288,2.291,3.532,-PI/2)
  box(badge,0,0,0,1.061,1.614,.061,0xae7547,.027)
  box(badge,0,0,.038,.997,1.547,.029,0x103e42,.013)
  art(badge,0,.297,.064,.818,.818,15)
  const sign=rulerTexture((c,w,h)=>{
    c.fillStyle='#fff3ca';c.textAlign='center'
    c.font='bold 66px "Microsoft YaHei UI",sans-serif';c.fillText('澜 州',w/2,97)
    c.fillStyle='#ffc667';c.font='bold 31px sans-serif';c.fillText('S T U D I O',w/2,150)
  },310,196)
  sign.transparent=true;sign.depthWrite=false
  panel(badge,0,-.374,.063,.9,.571,sign)
  for(let i of [-1,1])for(let j of [-1,1])ball(badge,.438*i,.703*j,.055,.021,.021,.016,gold)
  for(let i=0;i<2;i++){
    const vent=group(f,.771,1.297+i*.547,.485)
    for(let j=0;j<5;j++)box(vent,-.021,-.159+j*.055,0,.012,.023,.433,0x937f66,.004)
  }
  for(let s of [-1,1]){
    for(let z of [.132,.96]) box(f,2.065*s,.46,z,.087,.883,.11,metal);
    box(f,2.109*s,1.525,.05,.108,3.05,.123,metal);
    box(f,1.623*s,.46,.567,.764,.9,.938,0xc3bbb1,.029);
    for(let i=0;i<3;i++){
      box(f,1.62*s,.192+i*.278,1.028,.744,.262,.081,shell,.014);
      box(f,1.62*s,.24+i*.278,1.075,.261,.037,.052,pine,.01)
    }
  }
  for(let j=0;j<2;j++){
    const p=group(f,0,1.045+j*.539,.492);
    box(p,0,.252,0,1.49,.53,.59,0xf6ebcf,.046);
    box(p,-.23,.257,.298,.918,.45,.043,metal,.012);
    panel(p,-.23,.26,.322,.852,.393,display);
    for(let i=0;i<6;i++)cyl(p,.329+(i%3)*.145,.16+.193*Math.floor(i/3),.33,.047,.074,i===0?rust:i===4?gold:metal).rotation.x=PI/2;
    tube(p,[[.53,.138,.34],[.64,-.05,.57],[.14,-.082,.62],[-.19,-.09,.52]],.014,j?metal:0xb94433);
  }
  box(f,0,2.22,.31,4.35,.102,.65,metal,.01);
  box(f,0,2.856,.31,4.35,.107,.65,maple,.015);
  for(let j=0;j<6;j++){
    for(let k=0;k<2;k++){
      box(f,-1.73+j*.69,2.405+.242*k,.349,.662,.218,.533,0x626e71,.021);
      box(f,-1.73+j*.69,2.405+.242*k,.62,.549,.139,.02,0x33424b,.009)
      for(let l=0;l<5;l++)box(f,-1.925+j*.69+.1*l,2.407+.242*k,.636,.061,.06,.01,binders[(l*j+k)%6],.004)
      box(f,-1.73+j*.69,2.399+.242*k,.645,.254,.09,.028,shell,.008)
      box(f,-1.73+j*.69,2.399+.242*k,.665,.152,.021,.009,metal)
    }
  }
  bind(f,.615,2.911,.385,6,1.24);carton(f,-.348,2.914,.285,.7);shelfPlant(f,-1.634,2.91,.325);
  shelfPlant(f,1.93,2.91,.35);
  box(f,-1.55,1.229,.475,.631,.45,.39,teal,.03);plant(f,-1.472,1.459,.45,.49);
  const solder=group(f,1.625,1.018,.549,-.123)
  box(solder,0,.174,0,.435,.334,.446,0xe2982e,.048)
  box(solder,0,.176,.221,.38,.266,.031,metal,.012)
  box(solder,-.059,.217,.24,.171,.08,.022,0x052226,.007)
  for(let i=0;i<3;i++)box(solder,-.115+i*.047,.222,.254,.023,.043,.004,0x97dd7e)
  cyl(solder,.095,.157,.261,.067,.063,0xffc03b,.064,22).rotation.x=PI/2
  ball(solder,-.081,.109,.251,.023,.023,.014,0xe74a2f)
  box(solder,.058,.365,0,.316,.062,.2,0x24363e,.018)
  link(solder,[-.023,.391,-.105],[.101,.519,.094],.064,metal)
  link(solder,[.072,.488,.094],[.181,.722,.195],.046,0x2365a2)
  tube(solder,[[.182,.721,.194],[.25,.84,.152],[.323,.661,-.034],[.277,.163,-.28],[0,.15,-.285]],.017,0x212f36,19)
  for(let i=0;i<2;i++){
    const lead=group(f,1.169+i*.127,1.772,.246)
    cyl(lead,0,.321,0,.015,.153,metal)
    ring(lead,0,.121,0,.156,.024,i?0xba3b1e:ink)
  }
  const peg=group(f,-1.3,1.576,.133)
  box(peg,0,0,0,1.051,.962,.072,0x8d6240,.021)
  for(let i=0;i<8;i++)for(let j=0;j<7;j++)box(peg,-.407+.116*i,-.356+.117*j,.038,.026,.026,.006,0x47362a)
  for(let i=0;i<3;i++){
    const tool=group(peg,-.316+i*.225,.21,.075);tool.rotation.z=-.12+i*.09
    cyl(tool,0,.038,0,.041,.266,[gold,0x4276a7,0xc34922][i]);cyl(tool,0,-.166,0,.013,.131,metal)
  }
  box(f,0,2.143,.569,3.86,.035,.059,new T.MeshBasicMaterial({color:0xffe7b6}),.012)
  const pcbTray=group(f,.927,1.026,.707,-.19)
  box(pcbTray,0,.016,0,.584,.04,.476,0x11443a,.009)
  art(pcbTray,0,.041,0,.569,.455,2,-PI/2)
  box(pcbTray,0,.059,.011,.195,.034,.166,0x232936,.006)
  for(let i of [-1,1])for(let k=-3;k<4;k++)box(pcbTray,.102*i,.056,.023*k,.031,.019,.011,0xe3bf68)
  art(f,.522,1.024,.861,.271,.276,5,-PI/2,.085);
  cup(f,1.923,1.011,.908);
  box(f,-.074,1.018,.912,.668,.029,.254,teal);
}
function officeChair(g,x,z,a,wheel=true){
  const p=group(g,x,0,z,a);
  ao(p,0,.015,0,1.522,1.22,.384);
  if(wheel) {
    for(let i=0;i<5;i++){
      const r=group(p,0,0,0,i*PI*2/5);
      link(r,[0,.164,0],[0,.119,.32],.043,metal);ball(r,0,.074,.323,.059,.074,.059,0x293135,10)
    }
    cyl(p,0,.32,0,.062,.35,metal)
  }else{
    for(let i of [-1,1])for(let j of [-1,1])link(p,[i*.255,.025,j*.255],[i*.195,.508,j*.166],.043,0xaf7041)
  }
  upholstered(p,0,.493,0,.714,.17,.669,.079,wheel?1.52:1.76);
  upholstered(p,0,.816,-.31,.735,.694,.168,.082,wheel?1.45:1.72).rotation.x=-.113;
  if(wheel){
    box(p,0,.536,-.363,.122,.392,.067,metal,.028).rotation.x=-.109;
    box(p,0,.691,-.391,.29,.146,.059,0x344951,.027);
    for(let s of [-1,1])ball(p,s*.098,.694,-.421,.013,.013,.009,gold)
   }
  const key=Object.keys(points).find(k=>Math.abs(points[k][0]-x)+Math.abs(points[k][1]-z)<.02);
  p.userData.seat={key,yaw:a};batch(p);return p
}
function meeting(g,everyday){
  const [x,z]=meetCenter;
  cyl(g,x,.015,z,1.57,.021,0xa46d45,1.57,72);
  roundArt(g,x,.028,z,1.557,12);
  ring(g,x,.027,z,1.514,.018,0xc0926b).rotation.x=PI/2;
  ao(g,x,.035,z,2.85,2.72,.36);
  for(let s of [-1,1])for(let k of [-1,1])link(g,[x+s*.522,.027,z+k*.522],[x+s*.36,.818,z+k*.36],.057,pine,.041);
  cyl(g,x,.858,z,1.012,.103,maple,1.012,64);
  addRoundTable(g,x,z);
  for(let a=0;a<4;a++){
    const [cx,cz,yaw]=points['meet'+a];
    officeChair(g,cx,cz,yaw,false)
  }
  cup(everyday,x-.714,.924,z-.1);cup(everyday,x+.66,.924,z-.14,1.12);
  paper(everyday,x+.15,.928,z+.54,.44);paper(everyday,x-.31,.928,z-.27,-.12);
  const sample=group(everyday,x+.148,.922,z-.228,-.33)
  box(sample,0,.044,0,.524,.078,.526,0x2b4247,.024)
  art(sample,0,.085,0,.504,.502,2,-PI/2)
  box(sample,0,.108,0,.213,.05,.212,0x1b1d27,.014)
  for(let i of [-1,1])for(let k=-3;k<4;k++){
    box(sample,.122*i,.094,.021*k,.04,.021,.009,0xf0c461)
    box(sample,.021*k,.094,.122*i,.009,.021,.04,0xf0c461)
  }
  const phone=group(everyday,x+.523,.937,z+.238,.414)
  box(phone,0,.016,0,.177,.033,.302,0x483d38,.015)
  box(phone,0,.034,0,.152,.01,.272,0x172834,.005)
  link(everyday,[x-.521,.968,z-.258],[x-.216,.968,z-.38],.015,0xb6543c)
  ring(g,x,.846,z,1.009,.009,0xeda963).rotation.x=PI/2
  plant(everyday,x-.438,.923,z+.328,.394,2);
}
function addRoundTable(g,x,z){
  return roundArt(g,x,.9145,z,1.005,3,0xfff8ed)
}
function workstation(g,display,i){
    ao(g,0,.009,.14,3.05,2.12,.41)
    box(g,0,.862,.5,2.244,.11,1,maple,.033)
    art(g,0,.919,.5,2.213,.966,3,-PI/2)
    box(g,0,1.172,.961,2.21,.485,.065,0x568481,.018)
    box(g,0,1.413,.961,2.218,.043,.074,shell,.012)
    for(const s of [-1,1])for(const d of [.081,.902])box(g,s*1.039,.43,d,.074,.842,.08,metal,.012)
    const dx=i%2===0?-.773:.773
    box(g,dx,.442,.51,.523,.75,.727,0xd1bda3,.028)
    for(let k=0;k<3;k++){
      box(g,dx,.213+k*.235,.141,.518,.226,.055,shell,.017)
      box(g,dx,.256+k*.235,.112,.196,.023,.031,metal)
    }
    const p=group(g,0,.924,.981,PI)
    const a=i===3?-.194:i===1?-.202:.087;
    const m=group(p,0,0,.317,a);
    box(m,0,.022,0,.389,.04,.246,metal,.013);box(m,0,.22,0,.073,.351,.076,metal);
    box(m,0,.55,0,1.382,.799,.09,0x20282e,.036)
    if(i===1||i===0)layoutPanel(m)
    else panel(m,0,.565,.053,1.287,.68,display)
    box(m,0,.175,.052,.32,.008,.006,0x97acb4)
    ball(m,.618,.182,.056,.012,.011,.007,0x76de9d,9)
    for(let k=0;k<5;k++)box(m,-.42+k*.021,.509,-.049,.008,.097,.009,0x141d25)
    tube(m,[[.23,.201,-.037],[.232,.078,-.102],[.168,.041,-.115],[.016,.035,-.124]],.012,0x141923)
    if(i===1||i===3){
       const note=group(m,-.578,.181,.07)
       note.rotation.z=.12
       box(note,0,0,0,.166,.151,.008,i===3?0xfbab69:0xffdc62,.004)
       for(let k=0;k<3;k++)box(note,-.015,.024-.024*k,.005,.095-k*.017,.006,.003,0xbb6328)
    }
    box(m,0,.513,-.047,.146,.12,.035,0x48535a,.012);
    box(p,0,.013,.731,1.429,.016,.492,i%2?0x295354:0x3b4753,.007);
    box(p,-.028,.041,.762,.941,.056,.327,0x27343c,.017);
    for(let k=0;k<4;k++)for(let j=0;j<13;j++){
      if(k===3&&j>3&&j<9&&j!==6)continue
      const color=(j===0&&k===0)?gold:j===12||j===0||!k?0x628c98:k===3&&j===6?0xe2b380:0xb7cbc8
      box(p,-.437+.069*j,.08,.65+.072*k,k===3&&j===6?.322:.058,.023,.056,color,.006)
    }
    ball(p,.555,.059,.755,.08,.061,.124,0x253337,20);box(p,.555,.116,.714,.017,.014,.049,0xbccac7,.006);
    if(i%2===0)plant(p,.817,0,.304,.422);
    else bind(p,-.909,0,.244,2,.927);
    if(i===3){
      cyl(p,-.739,.044,.518,.155,.078,gold);
      tube(p,[[-.74,.058,.518],[-.79,.46,.449],[-.69,.792,.406],[-.491,.835,.478]],.026,0xe9951a);
      cyl(p,-.478,.793,.478,.083,.19,gold,.179,20).rotation.z=.38;
      ball(p,-.45,.723,.478,.095,.052,.095,new T.MeshBasicMaterial({color:0xffedaa}));
    }else cup(p,.79,0,.705,1,i===0?0xffa539:shell);
    const pen=group(p,-.753,0,.29);
    cyl(pen,0,.111,0,.09,.22,teal);
    for(let j=0;j<4;j++)cyl(pen,(j-1.5)*.035,.268,0,.016,.302,binders[j]).rotation.z=(1.5-j)*.194;
    if(i===3)trail(p,-1.055,.088,.285,.64).rotation.y=-PI/2
    officeChair(g,0,-.5,0).name='chair'
}
export function createStudio(scene) {
  const g=group(scene), display=screens();
  floor(g);windows(g);
  officeChair(g,4.81,.62,PI/2);officeBoards(g);const hands=group(scene,2.05,2.636,-3.877);
  let hour=group(hands),minute=group(hands);
  box(hour,0,.096,0,.033,.197,.025,ink,.012);box(minute,0,.145,.011,.027,.295,.019,metal,.009);
  ball(hands,0,0,.025,.042,.042,.03,rust);
  // Swap the everyday table setting for the gift boxes during Mid-Autumn.
  const everyday=group(scene);
  kitchen(g);lab(g,display.scope)
  const table=group(scene),round=group(table)
  meeting(round,everyday);collectLeaves(round);batch(round);table.add(everyday)
  const suite=group(scene,-10.61,0,0)
  createWing(suite);collectLeaves(suite);batch(suite);suite.visible=false
  collectLeaves(everyday);batch(everyday);
  plant(g,-6.063,.006,-3.524,1.39);plant(g,-1.151,.005,-3.562,.871,1);

  carton(g,5.779,.01,3.467,1.18);carton(g,4.868,.01,3.639,.863);
  carton(g,5.752,.822,3.474,.737);
  box(g,2.41,.405,-3.716,2.296,.799,.745,0xb37c52,.023);
  for(let j=0;j<3;j++){
    box(g,1.66+j*.756,.424,-3.345,.733,.684,.042,maple,.016);
    box(g,1.66+j*.756,.589,-3.32,.149,.059,.032,pine)
  }
  bind(g,1.56,.813,-3.623,6);
  plant(g,3.193,.818,-3.704,.469);
  const moss=group(g,-4.78,0,-3.839);
  for(let i=0;i<3;i++)box(moss,0,.135+.26*i,0,1.65,.252,.417,0x945b38,.018);
  shelfPlant(moss,-.473,.796,.068);bind(moss,-.02,.8,.041,5);
  const taskLight=new T.PointLight(0xffd087,1.94,2.26);taskLight.position.set(5.143,2.055,1.057);scene.add(taskLight)
  const kitchenLight=new T.PointLight(0xffbe67,1.16,1.85);kitchenLight.position.set(5.35,1.961,-2.31);scene.add(kitchenLight)
  const glow=new T.PointLight(0xffbb56,1.2,1.86);glow.position.set(-1.15,1.63,1.57);scene.add(glow);
  collectLeaves(g);batch(g);
  const chairs={};
  for(const part of [g,round])part.traverse(o=>{if(o.userData.seat)chairs[o.userData.seat.key]=o})
  const shade=group(scene,0,0,0);
  box(shade,0,1.57,0,2.15,.518,.078,0x255e62,.037);
  box(shade,0,1.827,0,2.18,.055,.088,shell);
  const celebration=group(scene,meetCenter[0],.916,meetCenter[1]);
  for(let i=0;i<4;i++){
    const x=cos(i*PI*.5+.58)*.647,z=sin(i*PI*.5+.58)*.647;
    box(celebration,x,.094,z,.337,.174,.289,0xbd4823,.029);
    box(celebration,x,.194,z,.359,.047,.296,0xe67832,.019);
    art(celebration,x,.219,z,.344,.29,8,-PI/2);
  }
  batch(celebration);
  const festival=group(scene);
  // A week-long change in the room. Decorations leave with the gathering.
  for(const x of [-.97,1.23,2.83,5.04]){
    const p=group(festival,x,2.68,-3.664);
    cyl(p,0,.472,0,.011,.55,0x754318);
    ball(p,0,0,0,.215,.262,.215,0xe74720,20);
    for(let k=0;k<6;k++){
      const rib=group(p,0,0,0,k*PI/3);
      tube(rib,[[0,-.217,.122],[0,0,.216],[0,.217,.122]],.009,0xffb742);
    }
    for(const y of [-.238,.238])cyl(p,0,y,0,.117,.068,0xffbf4a);
    cyl(p,0,-.395,0,.021,.24,0xffb127,.047);
    ball(p,0,-.31,0,.04,.043,.04,0xbd3520);
  }
  batch(festival);
  const sweets=group(scene,meetCenter[0],.916,meetCenter[1]);
  cyl(sweets,0,.018,0,.328,.033,shell);
  ring(sweets,0,.033,0,.311,.011,0xca8e36).rotation.x=PI/2;
  for(const [x,z] of [[-.13,.08],[.112,.088],[.024,-.105]]){
    cyl(sweets,x,.087,z,.104,.116,0xdc8b29,.108,12);
    ring(sweets,x,.146,z,.068,.01,0xffbc50).rotation.x=PI/2;
    for(let j=0;j<8;j++)cyl(sweets,x+.09*sin(j*PI/4),.087,z+.09*cos(j*PI/4),.022,.108,0xf1a438,.022,7)
  }
  batch(sweets);
  const away=group(scene,0,1.982,0,-.195);
  box(away,0,0,0,1.31,.389,.044,0xffdeb4,.021);
  const leaveNote=rulerTexture((c,w,h)=>{
    c.fillStyle='#fff0cd';c.fillRect(0,0,w,h);
    c.textAlign='center';c.font='bold 56px "Microsoft YaHei", sans-serif';c.fillStyle='#8b412a';
    c.fillText('许宁 · 休假中',w*.5,70);
    c.font='bold 42px "Microsoft YaHei", sans-serif';c.fillText('第 13 周返岗',w*.5,129)
  },540,152);
  panel(away,0,0,.024,1.274,.355,leaveNote);
  for(let x of [-.468,.468])cyl(away,x,-.319,0,.019,.369,pine);
  const plaque=group(scene,2.26,1.174,-3.296);
  box(plaque,0,0,0,.877,.549,.069,pine,.019);
  art(plaque,0,0,.046,.753,.453,2);
  const tutorial=group(scene,-2.35,1.62,-3.79);box(tutorial,0,0,0,.604,.455,.033,pine);art(tutorial,0,0,.022,.571,.432,2);const box2=group(scene,4.088,0,3.48);carton(box2,0,.006,0,.886);
  table.add(celebration,sweets)
  const planner=furnishings(scene,table,suite,chairs,display,shade,away,glow)
  let last=-1;
  return {
    pick:planner.pick,
    swivel(key,dy){
      const chair=chairs[key];
      if(chair)chair.rotation.y=chair.userData.seat.yaw+dy
    },
    update(t,state){
    planner.sync(state)
    for(const p of Object.values(chairs))p.rotation.y=p.userData.seat.yaw;
    if(Math.floor(t*7)!==last){last=Math.floor(t*7);display.update(t)}
    hour.rotation.z=-state.hour*PI/6;minute.rotation.z=-state.hour*2*PI;
    shade.visible=state.noise==='screen';celebration.visible=state.week===12&&state.gift!=='rest';
    everyday.visible=!celebration.visible;
    festival.visible=sweets.visible=state.week===12&&state.gift==='party';
    away.visible=state.week===12;
    plaque.visible=state.board==='display';tutorial.visible=state.board==='train';
    box2.visible=state.week===11;
  }}
}


function createWing(g){
  floor(g,true)
  // The annex opens onto the original floor, all former stations stay in place.
  for(const x of [-2.15,2.15]){
    const w=group(g,x,0,-4.053)
    box(w,0,2.28,0,3.05,2.34,.128,pine,.042)
    art(w,0,2.28,.071,2.92,2.219,x<0?0:13)
    box(w,0,2.28,.116,.069,2.25,.06,metal)
    box(w,0,2.28,.122,2.94,.051,.07,metal)
    box(w,0,1.124,.217,3.13,.105,.451,shell,.009)
    for(let k=0;k<4;k++)box(w,0,3.289-k*.088,.173,2.96,.047,.177,0xd6a484,.012).rotation.x=.19
    plant(w,-.93,1.185,.26,.488,0);trail(w,-.93,1.37,.47,.78)
    bind(w,.612,1.187,.231,4,.92)
    const cabinet=group(g,x,0,-3.69)
    box(cabinet,0,.475,0,2.86,.93,.673,maple,.051)
    for(let i=-1;i<=1;i++){
      box(cabinet,i*.931,.47,.34,.9,.839,.045,0x2d615f,.027)
      box(cabinet,i*.931,.75,.365,.24,.04,.036,gold,.01)
    }
  }
  const logo=group(g,0,2,-3.98)
  box(logo,0,0,0,1.024,2.296,.105,teal,.042)
  art(logo,0,.556,.059,.763,.763,15)
  panel(logo,0,-.423,.062,.715,1.012,rulerTexture((ctx,w,h)=>{
    ctx.fillStyle='#225955';ctx.fillRect(0,0,w,h)
    ctx.textAlign='center';ctx.fillStyle='#ffe4aa';ctx.font='bold 65px Microsoft YaHei'
    ctx.fillText('研发',w/2,108);ctx.fillText('二室',w/2,211)
  },205,290))
  plant(g,-.04,0,-3.66,.934,0)
  box(g,3.977,.008,0,.054,.012,8.44,gold,.006)
}
function decoration(g,kind,display){
  const wood=0xb77342
  ao(g,0,.018,0,kind==='sofa'?2.76:1.8,1.42,.42)
  if(kind==='plant')plant(g,0,0,0,.796,0)
  if(kind==='orange'){
    plant(g,0,0,0,.922,1)
    for(let i=0;i<14;i++){
      const a=i*2.4
      ball(g,.399*sin(a),.806+.195*sin(5*a),.399*cos(a),.088,.097,.089,i%2?0xffb02b:0xf17813)
    }
  }
  if(kind==='shelf'||kind==='case'){
    const tall=kind==='shelf',h=tall?1.64:.889
    for(const x of [-.565,.565])for(const z of [-.236,.236])cyl(g,x,.074,z,.066,.148,pine,.056)
    box(g,0,h/2+.069,-.286,1.44,h,.088,wood,.02)
    for(const x of [-.69,.69])box(g,x,h/2+.069,0,.082,h,.629,maple,.026)
    for(const y of [.168,h+.076])box(g,0,y,0,1.47,.095,.68,maple,.027)
    if(tall){
      for(let k=0;k<3;k++){
        if(k)box(g,0,k*.496+.17,.03,1.359,.056,.619,maple,.014)
        bind(g,-.563,.215+k*.495,.017,4+k,.88)
        if(k<2){
          box(g,.393,.393+k*.495,.044,.429,.345,.471,k?shell:teal,.021)
          box(g,.396,.404+k*.495,.286,.218,.123,.025,0xe6e0c2,.006)
        }
      }
      plant(g,.408,h+.125,.023,.445,2)
      trail(g,.501,h+.284,.381,.615)
    }else{
      for(const x of [-.33,.33]){
        box(g,x,.534,.29,.635,.673,.075,shell,.024)
        box(g,x*.355,.57,.348,.048,.178,.059,gold,.017)
      }
      box(g,-.138,1.312,.01,.781,.555,.132,pine,.023);art(g,-.138,1.312,.084,.686,.443,2)
      plant(g,.43,1.016,0,.432,2)
    }
  }
  if(kind==='sofa'){
    for(const x of [-.746,.746])for(const z of [-.327,.327])cyl(g,x,.127,z,.087,.251,pine,.058)
    upholstered(g,0,.319,0,1.887,.286,.825,.092,2)
    upholstered(g,0,.793,-.329,1.839,.986,.261,.128,2).rotation.x=-.122
    for(const s of [-1,1]){
      upholstered(g,s*.396,.508,.036,.782,.207,.719,.093,2.34)
      upholstered(g,s*.864,.556,.018,.212,.637,.874,.091,1.96)
      const cushion=box(g,s*.582,.798,-.033,.348,.433,.187,0xefaa43,.084)
      cushion.rotation.z=-.237*s;cushion.rotation.x=-.241
    }
  }
  if(kind==='coffee'){
    cyl(g,0,.548,0,.492,.096,maple,.481,40)
    roundArt(g,0,.598,0,.473,3)
    for(let k=0;k<3;k++)link(g,[.233*cos(k*2.094),.519,.233*sin(k*2.094)],[.377*cos(k*2.094),.028,.377*sin(k*2.094)],.053,pine)
    cup(g,.22,.601,-.069);paper(g,-.124,.607,.029,-.343)
  }
  if(kind==='lamp'){
    cyl(g,0,.063,0,.264,.107,0xc58133,.297,28)
    cyl(g,0,.962,0,.034,1.825,gold)
    tube(g,[[0,1.77,0],[0,1.958,.09],[0,1.94,.291],[0,1.8,.321]],.038,gold)
    const l=group(g,0,1.683,.323);l.rotation.x=-.25
    cyl(l,0,0,0,.148,.252,gold,.27,28);cyl(l,0,-.13,0,.254,.019,new T.MeshBasicMaterial({color:0xffebb2}))
    ring(l,0,-.13,0,.273,.018,pine).rotation.x=PI/2
  }
  if(kind==='scope'){
    for(const x of [-.397,.397])for(const z of [-.325,.325])cyl(g,x,.818,z,.043,1.62,teal)
    for(const y of [.219,.915,1.632])box(g,0,y,0,.96,.092,.85,maple,.023)
    for(const y of [.56,1.249]){
      box(g,0,y,0,.837,.524,.682,shell,.045)
      panel(g,-.088,y,.345,.555,.39,display.scope)
      for(let j=-1;j<=1;j++)ball(g,.296,y+.134*j,.37,.052,.052,.059,j?ink:gold)
    }
    tube(g,[[.27,.452,.401],[.276,.157,.49],[-.236,.128,.467],[-.274,.33,.399]],.019,0xdc5539)
  }
}
function plannerGrid(host,room){
  const grid=group(host),v=[],left=rooms[room].left
  for(let i=left;i<=6.5;i+=.5)v.push(i,.037,-4,i,.037,4)
  for(let j=-4;j<=4;j+=.5)v.push(left,.037,j,6.5,.037,j)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
  grid.add(new T.LineSegments(geom,new T.LineBasicMaterial({color:0xfffbdf,transparent:true,opacity:.57,depthWrite:false})))
  const sign=rulerTexture((c,w,h)=>{
    c.fillStyle='#125e5b';c.fillRect(0,0,w,h)
    c.fillStyle='#ffedba';c.textAlign='center';c.font='bold 45px Microsoft YaHei';c.fillText('↑ 入口',w/2,60)
  },159,82)
  panel(grid,-2.35,.051,3.84,1,.535,sign,-PI/2)
  return grid
}
function furnishings(scene,table,suite,chairs,display,shade,away,glow){
  const templates=new Map(),groups=new Map()
  const grids={small:plannerGrid(scene,'small'),suite:plannerGrid(scene,'suite')}
  const target=group(scene),paint=new T.MeshBasicMaterial({color:0x14e8ac,transparent:true,opacity:.39,depthWrite:false})
  const stroke=new T.MeshBasicMaterial({color:0x10ad93})
  box(target,0,.052,0,1,.01,1,paint)
  for(const s of [-1,1]){
    box(target,.49*s,.065,0,.023,.017,1,stroke)
    box(target,0,.065,.49*s,1,.017,.023,stroke)
  }
  const arc=ring(target,0,.068,0,.447,.012,stroke);arc.rotation.x=PI/2
  let last=null
  function model(o){
    const n=seatOwner(o),key=n<0?o.kind:'desk'+(n<4?[0,3,2,1][n]:n%2)
    if(!templates.has(key)){
      const a=new T.Group()
      if(n>=0)workstation(a,display.logic,Number(key.slice(4)))
      else decoration(a,o.kind,display)
      collectLeaves(a);batch(a);finishMaterials(a)
      templates.set(key,a)
    }
    const obj=templates.get(key).clone()
    scene.add(obj);groups.set(o.id,obj)
    if(n>=0)chairs[o.id]=obj.getObjectByName('chair')
    return obj
  }
  function sync(state){
    const {room,furniture:list,planner}=state
    suite.visible=room==='suite'
    grids.small.visible=!!planner?.editing&&!suite.visible
    grids.suite.visible=!!planner?.editing&&suite.visible
    if(last!==list){
      last=list
      for(const [id,node] of groups)if(!list.some(o=>o.id===id)){
        node.removeFromParent();groups.delete(id);delete chairs[id]
      }
      for(const item of list){
        const {id,kind,x,z,r}=item
        if(kind==='meeting'){
          table.position.set(x-meetCenter[0],0,z-meetCenter[1]);continue
        }
        const obj=groups.get(id)||model(item)
        obj.position.set(x,0,z);obj.rotation.y=r*PI/2
        if(id==='desk2'){
          shade.position.copy(obj.localToWorld(new T.Vector3(0,0,.954)))
          shade.rotation.y=obj.rotation.y;away.position.copy(shade.position);away.position.y=1.982
          away.rotation.y=obj.rotation.y-.195
        }
        if(id==='desk1')glow.position.copy(obj.localToWorld(new T.Vector3(.715,1.63,.534)))
      }
    }
    const selected=planner?.selected
    target.visible=!!selected
    if(selected){
      const [x,z,w,d]=rect(selected)
      target.position.set(x,0,z);target.scale.set(w,1,d)
      stroke.color.set(planner.error?0xe33828:0x078e73);paint.color.set(planner.error?0xff422e:0x12ffbc)
    }
  }
  function pick(ray){
    let closest=Infinity,id=null
    for(const [key,obj] of [...groups,['meeting',table]]){
      const hit=ray.intersectObject(obj,true).find(h=>!h.object.material.transparent)
      if(hit&&hit.distance<closest){id=key;closest=hit.distance}
    }
    return id
  }
  return {sync,pick}
}

