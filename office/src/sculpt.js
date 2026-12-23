// Sculpted, articulated character parts. Measurements are in the same units
// as the chairs. Hair is swept along curves, skin colour follows the face.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {PI, V, sin, cos, ball, tube, group, box, ring, batch, cyl} from './art.js'
const ink=0x321f21,cream=0xfff7e3, peach=0xffb586, ear=0xe69068
const cocoa=[0x7e3922,0x292632,0x40272b,0x542e24,0x512716,0x25212a,0x201827,0x843b23,0x271f22,0xa99c95], highlights=[0xb45c32,0x514a53,0x724642,0x92553f,0x9b5030,0x554350,0x674140,0xc57643,0x78534d,0xffefda]
const TAU=PI*2, sq=x=>x*x, clamp=x=>Math.min(1,Math.max(0,x))
function patch(n,m,fn,flip=false){
  const pos=[],colors=[],idx=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const u=i/n,v=j/m, [x,y,z,c]=fn(u,v)
    pos.push(x,y,z);colors.push(c.r,c.g,c.b)
    if(i&&j){
      const e=i*(m+1)+j,p=e-m-2,a=e-1,b=e-m-1
      if(flip)idx.push(p,b,a,b,e,a);else idx.push(p,a,b,b,a,e)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  return geo
}
const velvet = new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide})
const porcelain = new T.MeshStandardMaterial({vertexColors:true,roughness:.67,side:T.DoubleSide})
function combine(g,parts,mat){
  const geo=mergeGeometries(parts),o=new T.Mesh(geo,mat)
  g.add(o);o.castShadow=o.receiveShadow=true
  for(const p of parts)p.dispose()
  return o
}
function hair(g,id) {
  const col=new T.Color(cocoa[id]),high=new T.Color(highlights[id]),pieces=[]
  // Broad cap, with individually cut fringe and ridges around the nape.
  pieces.push(patch(112,36,(u,v)=>{
    const a=TAU*u
    const front=sq(Math.max(0,cos(a)))
    const extent=2.28-1.068*front+.053*cos(a*5+.9)+.033*sin(11*a)
    const t=.0005+extent*v
    const strand=a*19+(id%2?1:-1)*(.8*sin(3*v)+.8*sin(a*2+.2))
    const w=sin(t)*(.495+.014*cos(strand)+.011*sin(7*a+1.2)+.003*cos(3*strand))
    const shade=(.132+.085*cos(strand)+.068*cos(strand*2)+.031*sin(6*strand))*v
    return [w*sin(a),.094+.475*cos(t),-.05+.966*w*cos(a),col.clone().lerp(high,shade).multiplyScalar(.82+.23*(1-v))]
  }))
  function curl(points,width,depth=1,shine=.28,axis=[0,0,1]){
    const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
    const dir=new V(...axis)
    let last,lat,no,o,f,cScale
    pieces.push(patch(22,20,(u,v)=>{
      if(last!==u){
        last=u
        const d=curve.getTangent(u)
        lat=dir.clone().cross(d)
        if(lat.lengthSq()<.005)lat=new V(0,1,0).cross(d)
        lat.normalize();no=d.clone().cross(lat).normalize()
        o=curve.getPoint(u)
        f=width*(.015+Math.pow(Math.max(0,sin(u*PI)),.62))*(1.38-u*.81)
        cScale=.87+.17*sin(PI*u)
      }
      const a=v*TAU,groove=cos(7*a+1.22*sin(u*PI)+.85)
      const r=f*(.996+.019*groove+.009*cos(13*a-u))
      const pt=o.clone().addScaledVector(lat,r*cos(a)).addScaledVector(no,r*depth*sin(a))
      const t=clamp(shine*(.65+.26*groove+.1*cos(13*a+u)+.31*sin(a*2-.6)+.31*sin(a)))
      return [pt.x,pt.y,pt.z,col.clone().lerp(high,t).multiplyScalar(cScale)]
    },true))
  }
  const fringe=(a,b,c,d,w,r=1,shine=.35)=>curl([a,b,c,d],w,r,shine)
  if([0,4,8].includes(id)){
    // Curled-under bob. The lobes wrap around the nape and end near the jaw.
    for(let j=0;j<13;j++){
      const a=1.094+j*(TAU-2.188)/12,dx=sin(a),dz=cos(a)
      curl([[dx*.152,.512,dz*.125],[dx*.405,.345,dz*.409-.036],
        [dx*.506,-.082,dz*.51-.042],[dx*.49,-.27,dz*.5-.046],
        [dx*.357,-.389,dz*.392+.027]],.124,.714,.34,[dx,0,dz])
    }
    fringe([.099,.527,.094],[.286,.426,.31],[.385,.204,.304],[.51,.095,.158],.115,.71,.39)
    fringe([.133,.508,.116],[-.095,.427,.343],[-.29,.152,.376],[-.55,.123,.19],.154,.73,.45)
    fringe([.102,.544,.175],[-.127,.483,.347],[-.359,.238,.354],[-.556,.219,.151],.125,.582,.49)
    fringe([.105,.51,.225],[.225,.441,.347],[.342,.249,.329],[.45,.18,.245],.071,.6,.52)
    if(id===4){
      ball(g,.346,-.294,-.275,.127,.092,.139,0xf1b02f)
      ball(g,.395,-.486,-.316,.169,.271,.195,cocoa[id],24).rotation.z=.31
    }
    if(id===8)for(let i=-3;i<=3;i++){
      const x=.064*i
      fringe([x,.483,.164],[x,.416,.348],[x,.24,.433],[x,.148,.453],.05,.76,.3)
    }
    for(let i=0;i<2;i++){
      const bar=group(g,.324+i*.034,.321-i*.062,.427-i*.013,.58)
      bar.rotation.z=.55
      box(bar,0,0,0,.159,.043,.033,id===8?0xff7e81:0xffb535,.014)
      box(bar,-.014,.011,.019,.1,.008,.004,0xffec8b)
    }
  }else if(id===2||id===6){
    for(let sign of [-1,1]){
      fringe([.044,.521,.163],[sign*.202,.431,.31],[sign*.33,.249,.324],[sign*.49,.157,.125],.116,.82,.28)
      curl([[.04,.436,.222],[.19*sign,.322,.395],[.358*sign,.163,.301],
        [.417*sign,-.101,.159],[.361*sign,-.261,.217]],.044,.71,.31)
      curl([[.077*sign,.541,.106],[.072*sign,.414,.322],[.095*sign,.251,.427],[.051*sign,.14,.447]],.027,.75,.42)
    }
    if(id===6){
      const tie=group(g,.031,.533,-.317)
      for(const sign of [-1,1])ball(tie,sign*.129,.035,0,.15,.084,.081,0x15b3a7).rotation.z=sign*.5
      ball(tie,.071,-.33,-.195,.227,.472,.203,cocoa[id],26).rotation.x=.23
      curl([[.012,.482,-.283],[.107,.487,-.558],[.124,.136,-.644],[.176,-.356,-.405]],.213,.858,.4)
    }else{
    const bun=group(g,0,.652,-.129);bun.rotation.z=-.226
    ball(bun,0,.021,0,.247,.214,.238,cocoa[2],30)
    for(let i=-2;i<3;i++)ball(bun,i*.07,.032,.001,.108,.213-.011*sq(i),.241-.022*sq(i),i%2?0x4b2c2d:cocoa[2],20).rotation.z=.107*i
    for(let j=0;j<13;j++)ball(bun,sin(j*TAU/13)*.199,-.107,cos(j*TAU/13)*.199,.076,.059,.068,j%2?0xbb89cd:0xd4a5ef).rotation.x=.4
    ball(bun,.186,-.092,.151,.041,.04,.036,0xffcc70)
    }
  }else{
    const f=id===1?1:-1
    // Short side parts shaped into a wavy quiff, with one flyaway.
    for(const s of [-1,1]){
      fringe([.12*s,.448,.15],[.34*s,.34,.243],[.457*s,.129,.116],[.469*s,.013,-.089],.109,.83,.23)
      fringe([.04,.44,.028],[s*.283,.521,.074],[s*.423,.378,.146],[s*(id===1?.589:.527),.401,.112],.101,.96,.29)
    }
    fringe([.17*f,.437,.163],[.019*f,.375,.38],[-.153*f,.264,.448],[-.311*f,.133,.305],.119,.661,.259)
    fringe([.125*f,.499,.16],[-.061*f,.493,.366],[-.334*f,.271,.341],[-.569*f,.245,.176],.144,.85,.42)
    fringe([.066*f,.481,.258],[.211*f,.394,.353],[.284*f,.249,.398],[.42*f,.176,.23],.102,.71,.218)
    fringe([.146*f,.469,.125],[.018*f,.592,.219],[-.272*f,.455,.29],[-.504*f,.493,.129],.122,.87,.299)
    if(id===1){
      fringe([-.25,.41,.21],[-.161,.386,.395],[-.035,.228,.445],[.132,.139,.421],.079,.79,.26)
      fringe([.13,.409,.125],[.29,.51,.211],[.365,.263,.26],[.567,.201,.174],.126,.8,.273)
      fringe([.22,.449,-.038],[.129,.583,.038],[.246,.673,.008],[.422,.537,-.035],.071,.8,.36)
      fringe([-.28,.317,.238],[-.414,.219,.214],[-.473,.158,.081],[-.57,.174,-.033],.079,.636,.306)
    }else{
      fringe([.269,.406,-.006],[.122,.527,.093],[.121,.663,.083],[.266,.708,.001],.045,.715,.431)
      fringe([-.193,.45,.175],[-.039,.507,.335],[.255,.389,.326],[.414,.346,.18],.084,.82,.31)
    }
  }
  combine(g,pieces,velvet)
}


export function makeHead(g,id){
  const girl=[0,2,4,6,8].includes(id),h=cocoa[id],happy=id===0||id===3
  const base=new T.Color(0xffc498),pink=new T.Color(0xf37855)
  const face=patch(88,60,(a,b)=>{
    const phi=TAU*a,lat=PI*.9998*b+.0001
    const y=-.006+.461*cos(lat)
    const bell=sin(lat)
    const x=.453*bell*sin(phi)*(1-.08*y)
    const z=.442*bell*cos(phi)+.039*(.5-y)
    const warmth=Math.exp(-sq((Math.abs(x)-.282)/.105)-sq((y+.149)/.075))
    return [x,y,z,base.clone().lerp(pink,.65*warmth).multiplyScalar(1.01+.128*y)]
  },true)
  combine(g,[face],porcelain)
  hair(g,id)
  const eyes=group(g),smile=group(g,0,-.216,.424)
  const surface=(x,y)=>.442*Math.sqrt(Math.max(.006,1-sq(x/(.453*(1-y*.08)))-sq((y+.006)/.461)))+.039*(.5-y)
  const glint=0xfff8e8
  for(const s of [-1,1]){
    ball(g,s*.435,-.059,.012,.084,.109,.078,peach,20)
    ball(g,s*.471,-.06,.061,.031,.057,.032,ear,20)
    if(girl){
      const jewel=ball(g,s*.454,-.152,.085,.038,.038,.041,id===0?0xe7992b:cream,18)
      ball(g,jewel.position.x-.009,-.141,.12,.012,.013,.011,glint,10)
    }
    const dx=id===1?.181:.176
    const eye=group(eyes,dx*s,-.057,surface(dx,-.057)+.002,s*.397)
    ball(eye,0,.001,0,.053,.085,.025,0x361924,22)
    ball(eye,0,-.029,.011,.043,.049,.017,0x57291d,20)
    ball(eye,-.014,.025,.023,.016,.019,.011,glint,12)
    ball(eye,.017,-.044,.026,.008,.009,.003,0xeea762,12)
    if(girl)tube(eye,[[-.04*s,.048,.006],[.008*s,.085,0],[.039*s,.074,-.001],[.071*s,.041,-.002]],.008,0x522c29)
    const brow=id===2?.11:.104
    const dots=[[s*.102,brow-.014],[.149*s,brow+.008],[.198*s,brow+.009],[.254*s,brow-.014]]
    tube(g,dots.map(([x,y])=>[x,y,surface(x,y)+.007]),girl?.013:.019,h,14)
    for(let k=0;k<4;k++){
      const x=s*(.224+.032*k),y=-.122-.021*(k%2)
      ball(g,x,y,surface(x,y),.006,.006,.005,0xd98961,9)
    }
    if([1,7,9].includes(id)) {
      const specs=group(g,.188*s,-.054,.466,.145*s)
      ring(specs,0,0,0,.149,.013,0x272127)
      tube(g,[[s*.338,-.031,.443],[s*.421,-.007,.354],[s*.487,.007,.033]],.012,ink)
      box(g,s*.349,-.031,.442,.042,.024,.025,0xeaa558,.007)
      tube(specs,[[.05,.133,.007],[.087,.113,.01],[.112,.088,.009]],.005,0x796359)
    }
  }
  if([1,7,9].includes(id))tube(g,[[-.057,-.024,.489],[0,-.009,.503],[.057,-.024,.489]],.014,0x211e23)
  ball(g,0,-.132,.445,.033,.026,.028,0xffb074,18)
  if(happy){
    const mouth=patch(26,6,(t,p)=>{
      const x=(t-.5)*.183,curve=sin(t*PI),y=.027-.012*curve-p*curve*.082
      return [x,y,surface(x,y-.216)-.418,new T.Color(p<.19?0xffefda:p>.62?0xe77661:0x702521)]
    },true)
    const lips=combine(smile,[mouth],porcelain);lips.castShadow=false
  }else tube(smile,[[-.065,.016,-.002],[-.012,-.006,0],[.036,.001,.001],[.062,.02,-.002]],.009,0x71362b)
  g.scale.setScalar(1.039);batch(g);batch(eyes)
  return {eyes,smile}
}
export function tailoredBody(parent,y0,profile,color){
  const shape=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32)
  const obj=new T.Mesh(shape,new T.MeshStandardMaterial({color}))
  obj.position.y=y0;obj.scale.z=.814;parent.add(obj)
  return obj
}
