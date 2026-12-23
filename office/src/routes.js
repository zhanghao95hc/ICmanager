// Coordinates are measured on the floor. Routes are independent of frame rate or zoom.
export const meetCenter=[-4.81,-.53];
function seat(index){
  const a=index*Math.PI/2-.183;
  return [meetCenter[0]+Math.sin(a)*1.349,meetCenter[1]+Math.cos(a)*1.349,a+Math.PI,'meet']
}
export const points={
  desk0:[-.46,-.41,0,'type'], desk1:[-.46,2.53,Math.PI,'type'],desk2:[1.91,-.41,0,'type'],desk3:[1.91,2.53,Math.PI,'type'],
  meet0:seat(3),meet1:seat(0),meet2:seat(2),meet3:seat(1),
  lab:[4.81,.62,1.39,'lab'],observe:[4.53,-.64,1.02,'note'],
  board:[-2.99,-3.24,-3.01,'note'],window:[.21,-2.95,-.9,'call'],call:[-2.864,1.89,-.078,'call'],
  talk:[-2.444,-.57,-.06,'call'],review:[2.42,-2.44,-.63,'note'],
  tea:[4.731,-2.425,.43,'coffee'],read:[-2.42,1.4,-1.4,'note'],break:[-3.98,2.32,-.33,'coffee'],check:[4.113,2.43,1.32,'note'],
  wave:[.42,-1.661,-.85,'note'],pause:[3.68,1.75,.272,'coffee']
};
const seats=Object.entries(points).filter(([,p])=>['type','meet','lab'].includes(p[3]));
function free(x,z,skip){
  if(x>5.03||x< -6.2 || z< -3.41 || z>3.75) return false;
  if(x> -1.932&&x<3.38&&z>-.252&&z<2.374) return false;
  if(z< -3.009 && x>1.05 && x<3.89)return false;
  if(z< -2.804 && (x< -3.53||Math.abs(x+1.106)<.645))return false;
  if(x>3.4&&z>2.765)return false;
  if(Math.hypot(x+5.9,z-1.514)<.742 ||Math.hypot(x+4.81,z+.53)<1.221)return false;
  for(const [name,[u,v]] of seats)if(!skip.has(name)&&Math.hypot(x-u,z-v)<.506)return false;
  return true
}
export function route(x,z,target){
  const [u,v]=points[target],skip=new Set([target]);
  for(const [name,[a,b]] of seats)if(Math.hypot(x-a,z-b)<.6)skip.add(name);
  const clear=(X,Z,U,V)=>{
    const n=Math.ceil(Math.hypot(X-U,Z-V)*11);
    for(let t=1;t<n;t++)if(!free(X+(U-X)*t/n,Z+(V-Z)*t/n,skip))return false;
    return true
  };
  if(clear(x,z,u,v))return [[u,v]];
  const open=[{x,z,d:0,f:0,c:0}],cache=new Map();
  const directions=[[-1,0],[0,1],[1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  while(open.length){
    let k=0;for(let j=1;j<open.length;j++)if(open[j].f<open[k].f)k=j;
    const p=open[k];open[k]=open.at(-1);open.pop();
    if(p.d>cache.get(p.c))continue;
    if(Math.hypot(p.x-u,p.z-v)<.27 && clear(p.x,p.z,u,v)){
      let pts=[[u,v]],node=p;
      while(node.prev){
        if(!clear(node.prev.x,node.prev.z,...pts[0]))pts.unshift([node.x,node.z]);
        node=node.prev
      }
      return pts
    }
    for(const [dx,dz] of directions) {
      const X=p.x+.14*dx,Z=p.z+.14*dz,c=p.c+dx*200+dz,d=p.d+(dx*dz?.198:.14);
      if(cache.get(c)<=d || !free(X,Z,skip)) continue;
      cache.set(c,d);open.push({x:X,z:Z,d,c,f:d+Math.hypot(u-X,v-Z),prev:p})
    }
  }
  return []
}
const programs=[
 ['call','window','desk0','meet0','talk','tea','desk0','board','talk','desk0'],
 ['desk1','desk1','board','meet1','desk1','break','desk1','check','desk1','meet1'],
 ['lab','desk2','lab','meet2','lab','desk2','tea','lab','desk2','meet2'],
 ['review','observe','desk3','meet3','desk3','check','review','desk3','observe','meet3']
];
export function dest(id,s,t){
  if(s.week===12&&id===2)return 'leave';
  // Offset departures so a phone call, test and check-in happen at different times.
  // Keep agreed quiet hours and the festival on the common calendar.
  const period=Math.floor(t/10)%10;
  const phase=Math.floor((t+[1.7,.7,0,3.75][id])/10)%10;
  if(s.week===11&&s.plan==='mentor'&&(id===2||id===3)&&phase%4<=1)return 'meet'+id;
  if(s.week===12&&s.plan!=='pass'&&(id===0||id===3&&s.plan==='mentor')&&phase%4<=1)return 'meet'+id;
  if(s.week===12&&s.gift==='party'&&[2,6,7].includes(period))return 'meet'+id;
  if(s.week===13&&phase<2)return 'meet'+id;
  if(s.noise==='quiet'&&period===4)return 'desk'+id;
  if(s.week===10&&s.reviewStep===2&&!s.plan&&(id===2||id===3))return 'meet'+id;
  return programs[id][phase]
}
// A personal instruction takes priority over the routine use of the same place.
export function destinations(s,t,seats={}){
  const assigned=new Set(Object.values(seats));
  return programs.map((_,id)=>{
    if(s.week===12&&id===2)return 'leave';
    if(seats[id])return seats[id];
    const planned=dest(id,s,t);
    const next=assigned.has(planned)?'desk'+id:planned;
    assigned.add(next);
    return next
  })
}
export const activity={type:"在工位办公",lab:"正在测样",meet:"圆桌讨论",teach:"交接演练",note:"核对记录",coffee:"短暂休息",call:"正在通话",walk:"走动中",leave:"中秋休假"};


export function activityText(loc){
  if(!loc)return '';
  if(!loc.walk||loc.job==='call')return activity[loc.job];
  if(loc.goal.startsWith('desk'))return '回工位';
  if(loc.goal.startsWith('meet'))return '去讨论桌';
  return {board:'去白板旁',tea:'去接咖啡',lab:'去实验台',observe:'去核对波形',break:'去休息',review:'去窗边核对资料',check:'去检查样片'}[loc.goal]||activity.walk
}
