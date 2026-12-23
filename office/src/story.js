import {candidates,newOffice,personnelBill,weekOffice,newJob,crowd,deposit} from './operations.js'
export const people=[
  {name:'林岚',role:'架构与产品',color:'#fbb16b',hobby:'上午先把电话打完，下午才好安心看规格。',order:'去窗边回电',spot:'window',tag:'正和客户通话'},
  {name:'周遥',role:'数字设计',color:'#80b9df',hobby:'我把每版控制核的波形都留着，有些错误会隔几个月再冒出来。',order:'到白板讲方案',spot:'board',tag:'正在整理控制核'},
  {name:'许宁',role:'验证工程师',color:'#c5abd9',hobby:'每次回片，我第一件事就是查休眠唤醒后的第一笔数据。',order:'到实验台测样',spot:'lab',tag:'正在复核样片'},
  {name:'陈澈',role:'后端与测试',color:'#a6c68c',hobby:'这是第一版没能唤醒的板子。后来我们发现，延一个时钟再读就好了。',order:'带旧板去讨论区',spot:'meet3',tag:'正在检查接线'}
];
export const roster=s=>[...people,...s.hires.map(({k})=>candidates[k])]
export const storyTitle=['客户来电','交接与量产','中秋这一周','一起复盘'];
export const initial=()=>({...newOffice(),week:10,t:0,cash:146,morale:75,plan:null,noise:null,gift:null,credit:null,board:null,reviewStep:0,log:[],closed:false,free:false});
export const dayNames=['周一','周二','周三','周四','周五'];
export const plans={mentor:'陈澈接班',external:'外部专家',pass:'婉拒评审'};
export const gifts={party:'午间月饼桌',parcel:'节日礼盒',rest:'留白休息'};
export const noises={screen:'加装隔音板',quiet:'周三安静时段',none:'保持现状'};
export function schedule(s,i) {
 if(i>=4)return newJob(s,i)
 if(s.week>=14)return ['客户与交付','控制核维护','回归测试','样片分析'][i]
 const p=s.plan;
 const list=[
   ['接洽中秋评审','整理控制核','复核低温波形','确认量产资料'],
   ['跟进客户验收','准备接口资料',p==='mentor'?'带陈澈演练':'归档测试用例',p==='mentor'?'学习接口评审':'检查测试板'],
   [p==='pass'?'婉拒后回访':'主持接口评审','整理旧版芯片','中秋带薪休假',p==='mentor'?'独立技术演示':'核对试验记录'],
   ['发布项目纪要','整理研发档案','返岗核对记录','复盘第一张订单']
 ];
 return list[s.week-10][i]
}
export function tasks(s){
 const a=[];
 if(s.closed)return a;
 if(s.week===10&&!s.plan)a.push({key:'review',id:[0,2,3][s.reviewStep],title:['中秋那周的评审','谁能接替许宁？','陈澈的第一次演示'][s.reviewStep],icon:'!',desc:'第 12 周客户评审，收入 70 万。许宁已批假。'});
 if(s.week===10&&!s.noise)a.push({key:'noise',id:2,title:'窗边的讨论声',icon:'?',desc:'安排一段不被打断的复核时间。'});
 if(s.week===11&&!s.gift)a.push({key:'gift',id:1,title:'今年中秋怎么过？',icon:'?',desc:'给同事们挑个过节方式。'});
 if(s.week===12&&!s.board)a.push({key:'board',id:3,title:'这块坏板，留着吗？',icon:'?',desc:'第一块测试板该放在哪里？'});
 if(s.week===13&&!s.credit)a.push({key:'credit',id:0,title:'项目通告怎么写？',icon:'!',desc:'核对并发布这次项目的贡献记录。'});
 if(s.week===13&&s.credit==='single')a.push({key:'correct',id:3,title:'演示里怎么没我？',icon:'!',desc:'陈澈想和你核对评审纪要。'});
 return a
}
export function speech(s,key){
 switch(key){
 case 'review':
  if(s.reviewStep===0)return {text:'北岭刚来电话，愿意付 70 万请我们做接口评审。只约第 12 周，可那周许宁要回家过中秋。',aside:'我来主持，还差一位有资格的技术讲解人。',choices:[['ask','去问问许宁','先了解交接的可能'],['external','请客户认可的外援','第 12 周付 24 万'],['pass','婉拒这份评审','不占人手，放弃 70 万']]};
  if(s.reviewStep===1)return {text:'回家的票买好了，谢谢你帮我留着假期。陈澈跟过这块板子，给我一周，我可以把整套评审教给他。',aside:'下周我和陈澈都有空，旧板也还在。',choices:[['invite','请陈澈一起聊','到讨论桌碰头'],['external','请外部专家','第 12 周付 24 万'],['pass','不接这单了','保留假期和空档']]};
  return {text:'我愿意试试！那块板子是我接的线。下周我和许宁完整演练一遍，第 12 周我就能自己讲了。',aside:'能把我的名字也写进项目通告吗？',choices:[['mentor','安排两人带教','第 11 周付 8 万，陈澈取得资格'],['external','这次先请外援','第 12 周付 24 万，不占带教时间'],['pass','婉拒客户','保留假期和空档']]};
 case 'noise':return {text:'他们一开会，我就得把这段波形从头看一遍。我挺喜欢窗边的，能给我留段安静时间吗？',aside:'周三下午是我集中复核的时候。',choices:[['screen','加装青色隔音板','现在付 3 万，士气 +5'],['quiet','约定周三安静时段','免费，士气 +3'],['none','暂时维持原样','士气 −3']]};
 case 'gift':return {text:'中秋快到了。有同事想一起做月饼，也有人想早点回家。许宁那份我一定帮她留好。',aside:'聚会自愿参加，奖金和出勤都不受影响。',choices:[['party','午间月饼桌','第 12 周付 2 万，士气 +4'],['parcel','给每人寄一盒','第 12 周付 2 万，士气 +3'],['rest','留时间给大家休息','免费，士气 +1']]};
 case 'board':return {text:'第一块测试板差点被我当废品收了。它没能通过唤醒测试，却帮我们抓住了丢帧的原因。你觉得该怎么留？',aside:'板子只有一块，原始测试记录已经存档。',choices:[['display','装框放在窗下','现在付 1 万，士气 +3'],['train','留作教学样板','放到白板旁，士气 +1']]};
 case 'credit':return s.plan==='mentor'?{text:'上周我主持，陈澈做技术演示，许宁带教，周遥整理了资料。通告模板里只有我的名字，你来定稿吧。',aside:'记录会放进公司的首单纪念册。',choices:[['both','按实际分工署名','四人贡献入档，士气 +4'],['single','只列对外负责人','省下核对时间，士气 −5']]}:{text:'霜线 S1 顺利交货了。第一次拿到客户的验收单，我想让大家也有份纪念。',aside:'周遥收起了第一张电路草图。',choices:[['both','写下四个人的贡献','纪要归档，士气 +4'],['photo','相约一起合影','到讨论桌集合，士气 +2']]};
 case 'correct':return {text:'评审纪要我看过了。现场演示是我讲的，为什么通告里只有林岚？我想把这次经历写进成长记录。',aside:'你重新核对了演示记录，陈澈说得对。',choices:[['correct','道歉，并更新署名','补录全员贡献，士气 +5'],['refuse','保留原通告','署名争议保留在记录中']]};
 }
}
export function resultFor(s,id){
 if(id>=4){
   const h=s.hires[id-4],p=candidates[h.k],age=s.week-h.joined
   if(crowd(s).extra&&s.morale<60)return '每次起身都得让旁边的人挪椅子。再这样挤下去，我们能考虑搬到隔壁吗？'
   if(age===0)return p.hobby
   if(age===1)return people[p.mentor].name+'带我过了一遍流程。下周就可以独立做'+p.task+'了。'
   if(h.k===0&&age>=4)return '适配板送到客户手上了，他们保留了原来的接口，省了重新布线的时间。'
   return '这周我负责'+p.task+'。'+p.hobby
 }
 if(s.week>=14)return people[id].hobby
 if(id===3){
  if(s.credit==='correct')return '新纪要收到了，上面有我负责的那一段。谢谢你愿意把记录翻出来再看一遍。';
  if(s.credit==='refuse')return '那天我从第一张图讲到最后一张。通告上找不到我的名字，下次我会先问清楚再接。';
  if(s.credit==='both'&&s.plan==='mentor')return '刚才许宁把通告发给我了。我第一次独立做演示，她带教的那一周也写进去了！';
  if(s.board&&s.week===12)return s.board==='display'?'你看，窗下那块板子装好框了。靠近看还能看到我补焊的第一根线。':'我把板子放在白板旁边了。以后来了新人，就从这次故障讲起。';
  if(s.plan==='mentor')return s.week===10?'我先把旧板找出来，下周许宁陪我练一遍。':s.week===11?'我刚讲到唤醒后的第一帧，许宁提醒我，别忘了把低温那组波形也放上去。':s.week===12?'这次轮到我来讲了。许宁把容易问到的三个问题都写在了板子背面。':'许宁教的那一招真用上了。我也能独立做接口评审了！';
 }
 if(id===2){
  if(s.week===12)return '中秋回家了。评审资料放在共享目录，有事请找林岚。节后见！';
  if(s.week===13)return '今年终于赶上了家里的团圆饭，谢谢你。'+(s.gift!=='rest'?'月饼也收到了！':'');
  if(s.week===11&&s.plan==='mentor')return '陈澈已经能独立复现丢帧了。下午再交换角色，我扮客户提问，让他试着解释。';
  if(s.noise)return {none:'等周围安静一点，我再看看这段波形。',screen:'这块隔音板真管用。旁边聊客户的时候，我也能专心看波形了。',quiet:'周三下午大家都留给我了。那组最难对的波形，我留到那时候看。'}[s.noise];
 }
 if(id===1&&s.gift)return {party:'我给许宁也留了一份。她爱吃的那款，盒子上画了一个小月亮。',parcel:'礼盒都寄出去了。许宁那份直接寄到她家，正好能一起吃。',rest:'今年大家自己安排，我打算把电脑留在公司，好好歇一天。'}[s.gift];
 if(id===0){
  if(s.credit)return s.credit==='refuse'?'通告还是只有我一个人的名字。陈澈今天没再说话，我得找他谈谈。':s.credit==='photo'?'下次搬家，就把这张四个人的照片挂在进门的地方。':'第一份项目记录写完了。以后回头看，还能想起我们四个是怎么交出第一批货的。';
  if(s.plan)return s.plan==='pass'?'客户已经收到回信了。下次我们提前商量日期。':s.plan==='external'?'专家已经联系好了。许宁可以按原计划休假。':'我来对接客户，陈澈负责现场讲解。';
 }
 return people[id].hobby
}
const decisions={
 ask:['林岚请你和许宁商量替补'],invite:['许宁邀请陈澈讨论交接'],mentor:['预约第 11 周带教，保留许宁假期'],external:['预约外部专家，保留许宁假期'],pass:['林岚回电婉拒评审'],
 screen:['工位隔音板安装完成',-3,5],quiet:['全员约定周三安静时段',0,3],none:['噪声问题暂缓',0,-3],
 party:['已安排午间月饼桌'],parcel:['已为团队预订礼盒'],rest:['中秋自由安排'],
 display:['旧板装框留念',-1,3],train:['白板旁增加教学样板',0,1],
 both:['四位同事的贡献都已入档',0,4],single:['通告只列出林岚，陈澈有话要说',0,-5],
 correct:['陈澈确认更正，署名争议已解决',0,5],refuse:['署名争议尚未解决'],photo:['约好到圆桌合影',0,2]
};
export function decide(s,key,choice){
 if(!tasks(s).some(q=>q.key===key)||!speech(s,key).choices.some(c=>c[0]===choice))return s;
 const [title,money=0,mood=0]=decisions[choice];
 const next={...s,cash:s.cash+money,morale:Math.min(100,s.morale+mood),log:[...s.log,{week:s.week,title,money,mood}]};
 if(key==='review'){
   if(choice==='ask'||choice==='invite')next.reviewStep++;
   else next.plan=choice
 }else next[key==='correct'?'credit':key]=choice;
 return next
}
export function weekBill(s){
 const entries=[],line=(title,money=0,mood=0)=>entries.push({week:s.week,title,money,mood});
 if(s.week===10)line('霜线 S1 量产预付',-80);
 if(s.week===11&&s.plan==='mentor')line('交接演练与资格考核',-8);
 if(s.week===12){
   if(s.plan==='external')line('外部专家出席',-24);
   if(s.gift)line(gifts[s.gift],s.gift==='rest'?0:-2,{party:4,parcel:3,rest:1}[s.gift]);
 }
 line('创始团队工资和固定开支',-16);
 personnelBill(s,line);
 if(s.week===11)line('北岭冷链验收尾款',310);
 if(s.week===11&&s.moving==='reserved')line('回款后支付套间初款',-deposit)
 if(s.week===12&&s.plan&&s.plan!=='pass')line('接口评审回款',70);
 return entries
}
export function settle(s){
 if(s.closed||tasks(s).length)return s;
 const bills=weekBill(s),done=s.week===13;
 return {...s,...weekOffice(s),week:done?13:s.week+1,t:0,closed:done,log:[...s.log,...bills],
  cash:s.cash+bills.reduce((a,b)=>a+b.money,0),morale:Math.min(100,s.morale+bills.reduce((a,b)=>a+b.mood,0))}
}

