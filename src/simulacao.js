function simulate(a,b,preview=false){
 const timeline=[];let scorer
 const tracked=a===s.id||b===s.id
 const plan=tracked?gamePlan():null,report={pair:[a,b],shots:[]}
 const style=tracked?s.style:0
 let x=0,y=0,ot=0
 const rotation={[a]:pos.map((_,k)=>minutes(a,k)),[b]:pos.map((_,k)=>minutes(b,k))},mine=rotation[s.id]||s.minutes;const defense=i=>rotation[i].reduce((v,m,k)=>v+(attrs(player(i,k),k)[2]*m+attrs(player(i,k+5),k)[2]*(48-m))/240,0),def={[a]:defense(a),[b]:defense(b)}
 const chem={[a]:(chemistry(a)-75)*.0005,[b]:(chemistry(b)-75)*.0005}
 const boxes=[a,b].map(i=>Array.from({length:10},(_,k)=>[k<5?rotation[i][k]:48-rotation[i][k-5],0,0,0,0,0]))
 function possession(i){
  const t=i===a?0:1,opp=1-t,oppId=i===a?b:a
  let lineup=pos.map((_,k)=>(ot?(rotation[i][k])>=24:Math.random()<(rotation[i][k])/48)?k:k+5)
  let shooter=lineup[i===s.id?shotSlot(plan):Math.floor(Math.random()*5)]
  let three=Math.random()<(i===s.id?perimeterRate(plan):.39)
  let athlete=player(i,shooter),skill=attrs(athlete,shooter)[three?0:4];let chance=(three?.36:.545)+(skill-82)*.004-(def[oppId]-82)*.003+(i===a?.012:0)+((athlete.energy??100)-95)*.001+((athlete.morale??80)-80)*.0006+chem[i]
  if(tracked)chance+=tacticEffect(plan,i===s.id,three,plan.defense===3&&athlete.rating===Math.max(...lineup.map(k=>player(i,k).rating)))
  const foul=Math.random()<.105
  let points=foul?+(Math.random()<.78)+ +(Math.random()<.78):Math.random()<chance?three?3:2:0
  if(tracked&&!foul)saveShot(report,t,three,points,shooter)
  scorer=shooter;boxes[t][shooter][1]+=points
  if(!foul&&points>=2&&Math.random()<.59){
   let mates=lineup.filter(k=>k!==shooter)
   let passer=mates.sort((u,v)=>attrs(player(i,v),v)[1]-attrs(player(i,u),u)[1])[Math.floor(Math.random()**1.5*4)];boxes[t][passer][3]++
  }
  if(!points){
   let defIdx=Math.floor(Math.random()*5),defK=ot?(rotation[oppId][defIdx]>=24?defIdx:defIdx+5):(Math.random()<rotation[oppId][defIdx]/48?defIdx:defIdx+5)
   let defAttr=attrs(player(oppId,defK),defIdx)[2]
   if(Math.random()<.05+(defAttr-78)*.0015)boxes[opp][defK][Math.random()<.6?4:5]++
   let rebT=Math.random()<.23?t:opp,rebId=rebT===0?a:b,k=Math.floor(Math.sqrt(Math.random())*5),alt=Math.floor(Math.random()*5)
   let slot=m=>ot?(rotation[rebId][m]>=24?m:m+5):(Math.random()<rotation[rebId][m]/48?m:m+5)
   let s1=slot(k),s2=slot(alt);if(attrs(player(rebId,s2),alt)[3]>attrs(player(rebId,s1),k)[3])s1=s2
   boxes[rebT][s1][2]++
  }
  return points
 }
 do{
  let n=ot?11:103+style*7+Math.floor(Math.random()*9)
  if(ot)[a,b].forEach((id,t)=>{for(let k=0;k<5;k++)boxes[t][rotation[id][k]>=24?k:k+5][0]+=5})
  for(let j=0;j<n;j++){
   for(const id of [a,b]){
    const points=possession(id)
    if(id===a)x+=points;else y+=points
    if(preview&&points){
     const elapsed=(ot?2880+(ot-1)*300:0)+(ot?300:2880)*(2*j+(id===a?1:2))/(2*n)
     timeline.push([Math.ceil(elapsed),x,y,id,scorer,points])
    }
   }
  }
  if(x!==y)break
  ot++
 }while(true)
 if(preview)return {a,b,x,y,ot,boxes,rotation,timeline}
 if(tracked){report.names=[a,b].map(i=>s.rosters[i].map(p=>p.name));s.lastShots=report}
 postGame(a,b,x,y,ot,boxes,!!s.post)
 let box=tracked?boxes[a===s.id?0:1].map((row,k)=>[...row.slice(0,4),player(s.id,k).uid,player(s.id,k).name]):null
 recover(a,x>y,rotation[a]);recover(b,y>x,rotation[b])
 return tracked?[x,y,ot,box]:[x,y,ot]
}
function play(count=1){
 if(s.live)return
 let before=s.games.length;target=null;tradeBox=null;message="";for(let n=0;n<count&&s.games.length<limit();n++){
  s.games.push(schedule[s.games.length].map(([a,b])=>simulate(a,b)));settleMarket();requests();aiTrades();const incoming=roundMail()
  if(s.games.length===allStarRound()&&!s.allStar){initAllStar();break}
  if(incoming||(before<deadline()&&s.games.length===deadline()))break}
 if(s.games.length===limit()){computeAwards();if(!s.post)initPost()}
 persist();page=0;render()
}
function series(a,b){return {a,b,x:0,y:0,log:[]}}
function initPost(){
 let seeds=['Leste','Oeste'].map(c=>standings().filter(t=>conf(t.i)===c).map(t=>t.i))
 s.post={seeds,rounds:[seeds.flatMap(v=>[series(v[6],v[7]),series(v[8],v[9])])]}
}
const stages=['Play-In · 7º a 10º','Play-In · última vaga','Primeira rodada','Semifinais de conferência','Finais de conferência','Finais da liga']
function advance(liveResult){
 if(s.live)return
 let p=s.post
 if(!p){initPost();persist();page=5;render();return}
 if(p.champ!=null)return
 let d=p.rounds.length-1,list=p.rounds[d],target=d<2?1:4
 for(let m of list){
  if(m.win!=null)continue
  let home=[0,1,4,6].includes(m.x+m.y)
  let [a,b]=home?[m.a,m.b]:[m.b,m.a],g=liveResult&&[a,b].includes(s.id)?liveResult:simulate(a,b)
  m.log.push([a,b,...g])
  if((g[0]>g[1])===home)m.x++;else m.y++
  if(Math.max(m.x,m.y)===target){m.win=m.x>m.y?m.a:m.b;m.lose=m.win===m.a?m.b:m.a}
 }
 if(list.every(m=>m.win!=null)){
  let next=[]
  if(d===0)next=[0,2].map(k=>series(list[k].lose,list[k+1].win))
  else if(d===1)next=p.seeds.flatMap((v,k)=>[series(v[0],list[k].win),series(v[3],v[4]),series(v[1],p.rounds[0][2*k].win),series(v[2],v[5])])
  else if(d===5){p.champ=list[0].win;computeFinalsMVP()}
  else{
   let order=standings().map(t=>t.i)
   for(let k=0;k<list.length;k+=2){
    let pair=[list[k].win,list[k+1].win].sort((a,b)=>order.indexOf(a)-order.indexOf(b))
    next.push(series(...pair))
   }
  }
  if(next.length)p.rounds.push(next)
 }
 persist();page=5;render()
}
