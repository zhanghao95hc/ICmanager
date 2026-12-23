import {navigation,originalTable,seedLayout,occupancy} from './layout.js'
import {candidates} from './operations.js'
export const meetCenter=originalTable
export const {points,route}=navigation('small',seedLayout())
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
  const phase=Math.floor((t+([1.7,.7,0,3.75][id]??(id*1.83)%8))/10)%10;
  if(s.week===11&&s.plan==='mentor'&&(id===2||id===3)&&phase%4<=1)return 'meet'+id;
  if(s.week===12&&s.plan!=='pass'&&(id===0||id===3&&s.plan==='mentor')&&phase%4<=1)return 'meet'+id;
  if(s.week===12&&s.gift==='party'&&[2,6,7].includes(period))return 'meet'+id;
  if(s.week===13&&phase<2)return 'meet'+id;
  if(s.noise==='quiet'&&period===4)return 'desk'+id;
  if(s.week===10&&s.reviewStep===2&&!s.plan&&(id===2||id===3))return 'meet'+id;
  if(id>=4){
    const {k}=s.hires[id-4],work='desk'+id
    return [work,work,candidates[k].spot,'meet'+id,work,'tea',work,'read',work,work][phase]
  }
  return programs[id][phase]
}
// A personal instruction takes priority over the routine use of the same place.
export function destinations(s,t,seats={}){
  const assigned=new Set(Object.values(seats));
  return Array.from({length:occupancy(s)},(_,id)=>{
    if(s.week===12&&id===2)return 'leave';
    if(seats[id])return seats[id];
    const planned=dest(id,s,t);
    const next=assigned.has(planned)?'desk'+id:planned;
    assigned.add(next);
    return next
  })
}
export const activity={listen:'参会记录',type:"在工位办公",lab:"正在测样",meet:"圆桌讨论",teach:"交接演练",note:"核对记录",coffee:"短暂休息",call:"正在通话",walk:"走动中",leave:"中秋休假"};


export function activityText(loc){
  if(!loc)return '';
  if(!loc.walk||loc.job==='call')return activity[loc.job];
  if(loc.goal.startsWith('desk'))return '回工位';
  if(loc.goal.startsWith('meet'))return '去讨论桌';
  return {board:'去白板旁',tea:'去接咖啡',lab:'去实验台',observe:'去核对波形',break:'去休息',review:'去窗边核对资料',check:'去检查样片'}[loc.goal]||activity.walk
}
