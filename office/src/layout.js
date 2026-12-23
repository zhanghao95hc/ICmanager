// World coordinates (metres). Desk centres include their chair and legroom.
export const rooms={
 small:{name:'创业间',comfort:4,max:6,left:-6.5,rent:0},
 suite:{name:'隔壁套间',comfort:8,max:10,left:-14.5,rent:1}
}
export const items={
 desk:['研发工位',2.25,2,2,0],shelf:['资料架',1.5,.75,2,1],sofa:['双人沙发',2,1,3,2],
 plant:['龟背竹',.75,.75,1,3],orange:['金桔树',1,1,2,4],coffee:['小茶几',1,1,1,5],
 lamp:['落地灯',.75,.75,1,6],case:['陈列柜',1.5,.75,2,7],scope:['示波器架',1,1,4,8],
 meeting:['会议区',3.25,3.25,0,-1]
}
export const kinds=Object.keys(items).slice(0,-1)
export const originalTable=[-4.81,-.53]
export const seedLayout=()=>[
 ...[[-.5,0,0],[-.5,2,2],[1.75,0,0],[1.75,2,2]].map(([x,z,r],i)=>({id:'desk'+i,kind:'desk',x,z,r})),
 {id:'meeting',kind:'meeting',x:originalTable[0],z:originalTable[1],r:0},
 {id:'plant0',kind:'plant',x:-6,z:1.5,r:0}
]
export const snap=x=>Math.round(x*4)/4
export const desks=list=>list.filter(f=>f.kind==='desk')
export const occupancy=s=>4+(s.hires?.length||0)
export const seatOwner=item=>item.kind==='desk'?Number(item.id.slice(4)):-1
export const entry=[-2.35,3.79]
export const axes=[ [0,1],[1,0],[0,-1],[-1,0] ]
export function local({x,z,r},u,v){
 const [s,c]=axes[r];return [x+u*c+v*s,z-u*s+v*c]
}
export function rect(item){
 const [,w,d]=items[item.kind]
 return [item.x,item.z,...(item.r%2?[d,w]:[w,d])]
}
export function hit(list,x,z){
 return list.find(o=>{const [a,b,w,h]=rect(o);return Math.abs(a-x)<=w/2&&Math.abs(b-z)<=h/2})
}
const locked=[
 [5.36,-.29,2.18,5.98,'实验台和茶水区'],[5.06,3.45,2.68,1.44,'样片收货区'],
 [-2.35,3.78,1,.82,'入口'],[-3,-3.11,1,.63,'白板区']
]
function overlaps([x,z,w,h],[a,b,u,v]){
 return Math.abs(x-a)<(w+u)/2-.0001&&Math.abs(z-b)<(h+v)/2-.0001
}
export function conflict(room,list,item){
 if(!item||!items[item.kind]||!Number.isFinite(item.x+item.z)||!axes[item.r])return '物件位置无效'
 const box=rect(item),[x,z,w,h]=box
 if(x-w/2<rooms[room].left||x+w/2>6.31||z+h/2>4.17||z-h/2< -3.25)return '请放在办公室内，避开靠墙的固定设施'
 const fixture=locked.find(f=>overlaps(box,f))
 if(fixture)return '这里是'+fixture[4]+'，请留出空间'
 const other=list.find(f=>f.id!==item.id&&overlaps(box,rect(f)))
 if(other)return '与'+items[other.kind][0]+'重叠了'
 return ''
}

// A single walkability graph drives both the planner and the moving people.
// Body clearance is offset around the solid desktop, leaving room for the chair.
const step=.2
export function navigation(room,list){
 const left=rooms[room].left+.28, right=5.07, top=-3.26, bottom=3.84
 const nx=Math.floor((right-left)/step)+1,nz=Math.floor((bottom-top)/step)+1,N=nx*nz
 const at=i=>[left+i%nx*step,top+Math.floor(i/nx)*step]
 const index=(x,z)=>Math.round((x-left)/step)+nx*Math.round((z-top)/step)
 const table=list.find(f=>f.kind==='meeting')
 if(!table)return {error:'请保留会议区'}
 const blocks=[[5.91,.62,1.29,4.15],[5,3.56,2.6,1.47],[5.6,-2.25,1.95,2.5],[-5,-3.9,3.3,1.1],[-1.14,-3.6,.45,.53],[2.54,-3.84,2.54,.82]]
 const chairs=[],targets={}
 for(const o of list) {
   if(o.kind==='desk'){
     const [u,v]=local(o,0,-.5)
     targets[o.id]=[u,v,o.r*Math.PI/2,'type']
     chairs.push([u,v,o.id])
     blocks.push([...local(o,0,.5),...(o.r%2?[1,2.22]:[2.22,1])])
   }else if(o.kind!=='meeting')blocks.push(rect(o))
 }
 for(const [i,n] of [3,0,2,1].entries()){
   const a=n*Math.PI/2-.183,u=table.x+Math.sin(a)*1.349,v=table.z+Math.cos(a)*1.349
   targets['meet'+i]=[u,v,a+Math.PI,'meet'];chairs.push([u,v,'meet'+i])
 }
 const blocked=(x,z,skip)=>{
   if(x<left-.001||x>right+.001||z<top-.001||z>bottom+.001)return true
   if((x-table.x)**2+(z-table.z)**2<1.237**2)return true
   for(const [a,b,w,h] of blocks)if(Math.abs(x-a)<w/2+.278&&Math.abs(z-b)<h/2+.278)return true
   for(const [a,b,key] of chairs)if(skip!==key&&(x-a)**2+(z-b)**2<.585**2)return true
   return false
 }
 const cells=new Uint8Array(N),q=new Int32Array(N)
 for(let i=0;i<N;i++)cells[i]=blocked(...at(i))?0:1
 const adjacent=[1,-1,nx,-nx],origin=index(...entry)
 if(!cells[origin])return {error:'入口被挡住了'}
 let size=1;cells[origin]=2;q[0]=origin
 for(let t=0;t<size;t++)for(const d of adjacent){
   const j=q[t]+d
   if(cells[j]!==1||Math.abs(j%nx-q[t]%nx)>1)continue
   cells[j]=2;q[size++]=j
 }
 function clear(x,z,u,v,skip){
   const n=Math.ceil(Math.hypot(u-x,v-z)*12)
   for(let k=1;k<n;k++)if(blocked(x+(u-x)*k/n,z+(v-z)*k/n,skip))return false
   return true
 }
 function nearest(x,z,range=100,skip,used){
   let best=-1,cost=range*range
   for(let t=0;t<size;t++){
     const j=q[t],u=left+j%nx*step,v=top+Math.floor(j/nx)*step
     const d=(u-x)**2+(v-z)**2
     if(d>=cost||used?.some(([a,b])=>(a-u)**2+(b-v)**2<1.076**2))continue
     if(skip&&(d>1.15**2||!clear(x,z,u,v,skip)))continue
     cost=d;best=j
   }
   return best
 }
 const goals={}
 for(const [x,z,key] of chairs){
   goals[key]=nearest(x,z,1.15,key)
   if(goals[key]<0||blocked(x,z,key))return {error:(key.startsWith('desk')?'工位 '+(Number(key.slice(4))+1):'会议区')+' 的座椅无法到达',bad:[x,z]}
 }
 const used=chairs.map(([x,z])=>[x,z])
 function goal(key,x,z,a,task,limit=100,unique=false){
   const j=nearest(x,z,limit,null,unique?used:null)
   if(j<0)return false
   const [u,v]=at(j)
   goals[key]=j;targets[key]=[u,v,a,task];used.push([u,v]);return true
 }
 for(const [key,name,x,z,a,action,r] of [
   ['lab','实验台',4.81,.62,1.39,'lab',.24],['board','白板',-2.99,-3.19,-3.01,'note',.61],
   ['tea','茶水台',4.62,-2.42,.43,'coffee',.68]
 ]){
   if(!goal(key,x,z,a,action,r))return {error:name+' 的通道被挡住了',bad:[x,z]}
 }
 targets.lab[0]=4.81;targets.lab[1]=.62
 for(const o of list)if(!['desk','meeting','plant','lamp','orange'].includes(o.kind)){
   const [a,b,w,h]=rect(o)
   let ok=false
   for(let t=0;t<size&&!ok;t++){
     const [x,z]=at(q[t]);ok=Math.abs(x-a)<w/2+.68 && Math.abs(z-b)<h/2+.68
   }
   if(!ok)return {error:'请给'+items[o.kind][0]+'留一条通道',bad:[a,b]}
 }
 // Reserve open standing places around the table for a bigger team.
 for(let n=0;n<rooms[room].max-4;n++){
   const a=n*Math.PI/3+.6
   if(!goal('meet'+(4+n),table.x+Math.sin(a)*2.34,table.z+Math.cos(a)*2.34,0,'note',100,true))return {error:'会议区周围没有足够的站立空间'}
   const p=targets['meet'+(4+n)]
   p[2]=Math.atan2(table.x-p[0],table.z-p[1])
 }
 const routines={talk:[-2.444,-.57,-.06,'call'],call:[-2.864,1.89,-.078,'call'],review:[2.42,-2.44,-.63,'note'],
   window:[.21,-2.95,-.9,'call'],observe:[4.13,-.64,1.02,'note'],read:[-2.42,1.4,-1.4,'note'],
   break:[-3.98,2.32,-.33,'coffee'],check:[3.95,2.43,1.32,'note'],wave:[.42,-1.66,-.85,'note'],pause:[3.68,1.75,.272,'coffee']}
 for(const [k,p] of Object.entries(routines))if(!goal(k,...p,100,true))return {error:'通道过窄，请多留一点活动空间'}
 const previous=new Int32Array(N)
 function route(x,z,key){
   const point=targets[key]
   if(!point||goals[key]===undefined)return []
   const [u,v]=point
   if(Math.hypot(x-u,z-v)<.01)return [[u,v]]
   const seat=chairs.find(([a,b])=>(a-x)**2+(b-z)**2<.601**2)?.[2]
   const start=nearest(x,z,1.15,seat||'-'),end=goals[key]
   if(start<0)return []
   previous.fill(-1);previous[start]=start;q[0]=start
   let length=1
   for(let i=0;i<length;i++){
     const j=q[i]
     for(const d of adjacent){
       const k=j+d
       if(previous[k]!==-1||cells[k]!==2||Math.abs(j%nx-k%nx)>1)continue
       q[length++]=k;previous[k]=j
     }
   }
   const path=[]
   for(let i=end;i!==start;i=previous[i])path.push(at(i))
   path.push(at(start));path.reverse()
   // Restore the complete component for lookups on subsequent routes.
   size=length
   const result=[]
   if(seat){result.push(path[0]);[x,z]=path[0]}
   for(let i=1;i<path.length;i++){
     if(!clear(x,z,...path[i])){result.push(path[i-1]);[x,z]=path[i-1]}
   }
   if(!clear(x,z,u,v,key)||chairs.some(c=>c[2]===key))result.push(path.at(-1))
   result.push([u,v])
   return result.filter((p,k)=>!k||Math.hypot(p[0]-result[k-1][0],p[1]-result[k-1][1])>.008)
 }
 return {points:targets,route,blocked}
}
export function validate(room,list){
 if(desks(list).length>rooms[room].max)return '工位已达上限，请先搬迁'
 if(list.length>55)return '布置已满，请先收纳部分家具'
 for(const f of list){
   const why=conflict(room,list,f);if(why)return why
 }
 return navigation(room,list).error||''
}
export function nextId(list,kind){
 if(kind==='meeting')return 'meeting'
 let i=0
 while(list.some(f=>f.id===kind+i))i++
 return kind+i
}
export function suggest(room,list,kind){
 const id=nextId(list,kind),make=(x,z,r=0)=>({id,kind,x,z,r})
 if(kind==='desk'&&desks(list).length>=rooms[room].max)return null
 const presets=kind==='desk'?[[-4.75,2.75,2],[-.5,-2,0],[1.75,-2,0]]:[[-3.5,3.5,0],[-1,3.65,0],[3.5,2.25,0]]
 if(room==='suite'){
   const wing=[]
   for(const z of [.5,2.5])for(const x of [-8.25,-10.5,-12.75])wing.push([x,z,z>.5?2:0])
   presets.unshift(...(kind==='desk'?wing:[[-12,-2,0],[-10,-2,0],[-8,-2,0]]))
 }
 function ok(o){return !conflict(room,list,o)&&!validate(room,[...list,o])}
 for(const pos of presets){const o=make(...pos);if(ok(o))return o}
 for(const r of kind==='desk'?[2,1,0,3]:[0,1]){
   for(let z=3.75;z>=-3;z-=.5)for(let x=rooms[room].left+.5;x<5;x+=.5){
     const o=make(x,z,r);if(ok(o))return o
   }
 }
 return null
}
