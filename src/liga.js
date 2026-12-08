const CAP=165

function defaultRivalries(){
 const pairs=[[0,22,3],[0,2,2],[0,12,2],[1,2,2],[21,22,2],[20,24,2],[6,20,2],[5,7,2],[25,29,2],[0,3,2],[15,16,2]]
 let r={};for(let [a,b,lvl] of pairs)r[a+'-'+b]={lvl,games:0};return r
}
function ensurePicks(){
 s.picks??={}
 for(let y=s.year;y<=s.year+2;y++)s.picks[y]??=[ids.slice(),ids.slice()]
}
let spotlight=null
function addNews(tag,text,team=-1){
 if(['DRAFT','TROCA','PREMIAÇÃO','FINAIS'].includes(tag))spotlight={tag,text}
 s.news??=[]
 s.news.unshift({r:s.games?.length||0,date:dateLabel(),tag,text,team})
 if(s.news.length>80)s.news.length=80
}
function rivalryKey(a,b){return a<b?a+'-'+b:b+'-'+a}
function getRivalry(a,b){return s.rivalries?.[rivalryKey(a,b)]?.lvl||0}
function bumpRivalry(a,b,amt=1){
 if(a===b)return
 s.rivalries??=defaultRivalries()
 let k=rivalryKey(a,b),cur=s.rivalries[k]??={lvl:0,games:0}
 cur.games++
 if(amt>0&&cur.lvl<3){
  let prev=cur.lvl;cur.lvl=Math.min(3,cur.lvl+amt)
  if(cur.lvl>prev&&cur.lvl>=2)addNews('RIVALIDADE',`Clima esquentou entre ${abbr(a)} e ${abbr(b)}! Rivalidade subiu para nível ${cur.lvl}.`,a===s.id||b===s.id?s.id:a)
 }
}
function chemistry(i){
 let t=s.rosters[i],top=t.slice(0,10)
 let mor=top.reduce((a,p)=>a+(p.morale??80),0)/top.length
 let newcomers=top.filter(p=>p.lock===s.year).length
 let vets=top.filter(p=>(p.tenure??1)>=2).length
 let reqs=t.filter(p=>s.requests?.[p.uid]).length
 let str=Math.max(-8,Math.min(8,(s.streaks?.[i]||0)*1.5))
 return Math.max(25,Math.min(100,Math.round(mor-newcomers*3+Math.min(8,vets*1.2)-reqs*12+str)))
}
function chemLabel(c){return c>=85?'Excelente':c>=70?'Estável':c>=55?'Tensa':'Crise'}
function teamPicks(i){
 ensurePicks();let out=[]
 for(let y=s.year;y<=s.year+2;y++)for(let rd=0;rd<2;rd++)s.picks[y][rd].forEach((own,orig)=>{if(own===i)out.push({y,rd,orig,id:`${y}-${rd}-${orig}`})})
 return out
}
function pickValue(y,rd,orig,ranking=standings()){
 let st=ranking.find(t=>t.i===orig),g=s.games.length||1,wp=s.games.length&&st?st.w/g:.5
 let base=rd===0?17-wp*11:3.2-wp*1.5
 return Math.max(1,base-(y-s.year)*0.8)
}
function recordStat(uid,name,team,min,pts,reb,ast,stl,blk){
 s.pStats??={};let st=s.pStats[uid]??=[0,0,0,0,0,0,0]
 if(min>0)st[0]++
 st[1]+=min;st[2]+=pts;st[3]+=reb;st[4]+=ast;st[5]+=stl;st[6]+=blk
 s.records??={game:{pts:{v:0},reb:{v:0},ast:{v:0},teamPts:{v:0}},career:{},hall:[]}
 let c=s.records.career[uid]??={name,team,gp:0,pts:0,reb:0,ast:0,mvps:0,titles:0,allStars:0}
 c.name=name;c.team=team;if(min>0)c.gp++;c.pts+=pts;c.reb+=reb;c.ast+=ast
}
function checkGameRecords(team,box,teamPts){
 let g=s.records.game
 if(teamPts>g.teamPts.v){
  let prev=g.teamPts.v;g.teamPts={v:teamPts,name:nameOf(team),team,year:s.year}
  if(prev>0&&teamPts>=135)addNews('RECORDE',`${nameOf(team)} bate o recorde de pontuação em um jogo: ${teamPts} pontos!`,team)
 }
 box.forEach((row,k)=>{
  let p=player(team,k),[,pts,reb,ast]=row
  if(pts>g.pts.v){let prev=g.pts.v;g.pts={v:pts,name:p.name,team,year:s.year};if(prev>0)addNews('RECORDE',`Histórico! ${p.name} (${abbr(team)}) anota ${pts} pts e quebra o recorde da liga!`,team)}
  if(reb>g.reb.v){let prev=g.reb.v;g.reb={v:reb,name:p.name,team,year:s.year};if(prev>0)addNews('RECORDE',`${p.name} (${abbr(team)}) pega ${reb} rebotes e estabelece novo recorde!`,team)}
  if(ast>g.ast.v){let prev=g.ast.v;g.ast={v:ast,name:p.name,team,year:s.year};if(prev>0)addNews('RECORDE',`${p.name} (${abbr(team)}) distribui ${ast} assistências — novo recorde!`,team)}
 })
}
function applyRealRosters(){
 s.real=true;s.expanded=true;delete s.depthReady
 s.rosters=ids.map(i=>Array.from({length:10},(_,k)=>{
  let p=real(i,k)
  return {...p,position:k%5,uid:i*10+k,salary:Math.round(3+(p.rating-68)**2/23),years:1+(i+3*k)%4,prevRating:p.rating,tenure:1}
 }))
 addDepth()
 s.rosters.forEach(trimTeam)
 s.rosters.forEach(t=>t.forEach(p=>{p.prevRating??=p.rating;p.tenure??=1}))
 persist()
}
function setup(){
 prepareMarket();viewTeam=-1;rookiesOnly=false;previewYear=0;newsFilter='all'
 s.year??=1;schedule=s.calendar===2?seasonSchedule(s.year):legacySchedule;s.history??=[];s.moves??=[];s.news??=[];s.pStats??={};s.streaks??=ids.map(()=>0)
 s.rivalries??=defaultRivalries();s.records??={game:{pts:{v:0},reb:{v:0},ast:{v:0},teamPts:{v:0}},career:{},hall:[]}
 ensurePicks()
 if(!s.real||!s.rosters){
  applyRealRosters()
  if(s.live){s.live.box=s.live.pair.map(i=>s.rosters[i].map(p=>[0,0,0,0,p.uid,p.name]));s.live.energy=s.live.pair.map(i=>s.rosters[i].map(p=>Math.round(p.energy??100)))}
  return
 }
 addDepth()
 s.rosters.forEach(t=>t.forEach(p=>{p.prevRating??=p.rating;p.tenure??=1}))
}
