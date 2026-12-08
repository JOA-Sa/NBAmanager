const fs = require('node:fs')
const assert = require('node:assert/strict')
const html = fs.readFileSync(__dirname + '/NBAmanage.html', 'utf8')
assert(!html.includes('\uFFFD'))
const code = html.split('<script>')[1].split('</script>')[0]
const el = {removeAttribute(){},setAttribute(){},dataset:{},style:{setProperty(){}},value:0}
const document = {documentElement:el,body:el,getElementById:()=>el,querySelector:()=>el}
const app=el, window={}, confirm=()=>true
const storage = new Map()
const localStorage = {setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}
let seed=20261208
Math.random=()=> (seed=seed*16807%2147483647)/2147483647

function run(){
 start(0)
 const rival=s.rosters[1]
 const available=rival.filter(p=>!p.out&&state(1,p)==='Disponível').sort((a,b)=>a.rating-b.rating)[0]
 const before=JSON.stringify(s.rosters)
 tradeBox={opp:1,outP:[],inP:[available.uid],outPicks:[],inPicks:[]}
 suggestDeal()
 assert.equal(JSON.stringify(s.rosters),before)
 assert.equal(evalTrade(0,1,tradeBox.outP,tradeBox.inP,tradeBox.outPicks,[]),'')
 assert(!tradeBox.outP.some(uid=>star(0,s.rosters[0].find(p=>p.uid===uid))))
 assert(exchange().includes('Concluir troca'))
 const prior=s.penalties
 s.penalties={1:{tradeLimit:0}}
 assert.match(evalTrade(0,1,tradeBox.outP,tradeBox.inP,tradeBox.outPicks,[]),/limite de trocas/)
 s.penalties=prior
 tradeBox=null
 marketFilters={search:'xyzmissing'}
 assert(exchange().includes('Nenhum atleta'))
 marketFilters={}
 assert.equal(s.rosters.flat().length+s.free.length,552)
 assert.equal(luxuryTax(200),0)
 assert.equal(luxuryTax(210),16.25)
 assert.equal(luxuryTax(225),57.5)
 const option={years:2,option:'team',keepOption:false,name:'Teste'}
 optionDecision(option,s.id)
 assert.equal(option.years,1)
 const veteran={years:2,option:'player',salary:50,rating:75}
 optionDecision(veteran,1)
 assert.equal(veteran.years,2)
 const pickId=teamPicks(0)[0].id
 assert.match(evalTrade(0,1,[],[],[pickId],[pickId]),/inválidos/)
 const copy=JSON.stringify(s)
 s.rosters.forEach(t=>{t.length=10;t.forEach(p=>p.salary=2)})
 const starFA=s.free[0]
 Object.assign(starFA,{rating:94,salary:25,years:3})
 const offers=rivalOffers(starFA)
 assert.equal(offers.length,29)
 choose(-1,0)
 target.bid=25
 assert.match(evaluateDeal(-1,0,starFA.position),/rival/)
 target.bid=65
 assert.match(evaluateDeal(-1,0,starFA.position),/recusou/)
 play()
 assert(!s.free.includes(starFA))
 assert(s.rosters[offers[0].i].includes(starFA))
 saves[0]=JSON.parse(copy);openSave(0)
 for(page=0;page<=10;page++)render()
 page=0
 const current=s
 s=JSON.parse(JSON.stringify(s))
 delete s.calendar
 setup()
 assert.equal(schedule,legacySchedule)
 s=current
 setup()
 for(let year=1;year<=5;year++){
  assert.equal(schedule.length,82)
  for(const row of schedule)assert.deepEqual(row.flat().sort((a,b)=>a-b),ids)
  for(const i of ids){
   const games=schedule.flat().filter(m=>m.includes(i))
   assert.equal(games.filter(m=>m[0]===i).length,41)
   for(const j of ids)if(i!==j){
    const n=games.filter(m=>m.includes(j)).length
    if(conf(i)!==conf(j))assert.equal(n,2)
    else if(Math.floor(i/5)===Math.floor(j/5))assert.equal(n,4)
    else assert([3,4].includes(n))
   }
  }
  for(let step=0;step<15&&s.games.length<82;step++)play(82)
  assert.equal(standings().reduce((a,t)=>a+t.w,0),1230)
  for(let i=0;i<32&&s.post.champ==null;i++)advance()
  assert(s.post.champ!=null)
  const [a,b]=s.rosters[0]
  a.age=b.age=24
  a.years=b.years=1
  a.extended={salary:15,term:3}
  createDraft();cpuPick()
  for(let i=0;i<60&&s.draft.picks.length<60;i++)pick(s.draft.prospects[0].uid)
  assert.equal(s.draft.picks.length,60)
  nextSeason()
  assert(s.free.includes(b))
  assert(s.rosters[0].includes(a)&&a.years===3&&a.salary===15)
  assert(s.rosters.every(t=>t.length>=10&&t.length<=18))
  const all=s.rosters.flat().concat(s.free)
  assert.equal(new Set(all.map(p=>p.uid)).size,all.length)
  assert(all.every(p=>p.years>0&&Number.isFinite(p.salary)))
  const before=JSON.stringify(s.rosters)
  saves=JSON.parse(localStorage.getItem(key))
  openSave(0)
  assert.equal(JSON.stringify(s.rosters),before)
  assert.equal(s.year,year+1)
  console.log('OK',year,s.rosters.flat().length,s.free.length)
 }
 const team=s.rosters[0]
 team.length=10
 team.forEach(p=>p.salary=2)
 const n=s.free.length
 choose(-1,0)
 assert.equal(offer,2)
 deal()
 assert.equal(team.length,11)
 assert.equal(s.free.length,n-1)
 assert.equal(buildPenalty(0,170).tier,1)
 assert.equal(buildPenalty(0,210).tradeLimit,2)
 const p3=buildPenalty(0,225)
 assert.equal(p3.tier,3)
 assert.equal(p3.noSalaryAdd,true)
 assert.equal(p3.pickDrop,true)
 s.penalties={0:p3};s.tradesUsed={0:1}
 assert.match(evalTrade(0,1,[team[0].uid],[s.rosters[1][0].uid],[],[]),/Limite de trocas/)
 s.tradesUsed={0:0}
 team[0].salary=1;s.rosters[1][0].salary=20;team[0].lock=0;s.rosters[1][0].lock=0;team[0].out=0;s.rosters[1][0].out=0
 assert.match(evalTrade(0,1,[team[0].uid],[s.rosters[1][0].uid],[],[]),/Apron/)
 s.post={champ:0,rounds:[[],[],[{a:0,b:1},{a:2,b:3},{a:4,b:5},{a:6,b:7},{a:8,b:9},{a:10,b:11},{a:12,b:13},{a:14,b:15}]]}
 delete s.draft;createDraft()
 assert.equal(s.draft.order[29],0)
}
eval(code+';\n('+run.toString()+')()')

function testFinder(){
 start(20)
 const p=s.rosters[20][0],before=JSON.stringify(s.rosters)
 openFinder(0)
 const offers=findTrades(p.uid)
 assert(offers.length>0)
 assert.equal(new Set(offers.map(x=>x.opp)).size,offers.length)
 for(const {opp,q,pick} of offers){
  assert.notEqual(opp,20)
  assert(!q.out&&state(opp,q)!=='Protegido')
  assert.equal(evalTrade(20,opp,[p.uid],[q.uid],[],pick?[pick.id]:[]),'')
 }
 const {opp,q,pick}=offers[0]
 reviewFinder(opp,q.uid,pick?.id)
 assert.equal(JSON.stringify(s.rosters),before)
 q.out=1
 confirmTrade()
 assert(s.rosters[20].includes(p))
 q.out=0
 confirmTrade()
 assert(s.rosters[20].includes(q)&&s.rosters[opp].includes(p))
 if(pick)assert(teamPicks(20).some(pk=>pk.id===pick.id))
 assert.equal(findTrades(q.uid).length,0)
 s.post={}
 assert.equal(findTrades(s.rosters[20][1].uid).length,0)
 console.log('Trade Finder OK')
}
eval(code+';\n('+testFinder.toString()+')()')

function testInboxAndGame(){
 document.querySelector=()=>null
 start(20)
 setPlan('attack',2);setPlan('defense',3);setPlan('auto',80)
 play(7)
 assert.equal(s.games.length,3)
 saves=JSON.parse(localStorage.getItem(key));openSave(saves.length-1)
 const offer=s.inbox.find(m=>m.offer)
 assert.equal(offerStatus(offer),'Aberta')
 assert.equal(offerStatus({...offer,until:2}),'Expirada')
 page=11;render();assert(app.innerHTML.includes('Revisar proposta'))
 mailAction(offer.id,'review')
 assert(offer.read&&tradeBox)
 tradeBox.outP.length=0
 assert.equal(offer.offer.outP.length,1)
 tradeBox=null;mailAction(offer.id,'reject')
 assert.equal(offerStatus(offer),'Recusada')
 assert(shotReport(s.lastShots).includes('Atleta'))
 startLive()
 const l=s.live,t=l.pair.indexOf(s.id),k=l.line[t][0]
 assert.equal(l.attack,2)
 l.energy[t][k]=60
 autoBench(l);assert(!l.line[t].includes(k))
 livePage('bench');assert(liveView().includes('Plano de jogo'))
 skipLive(true)
 assert(l.done&&l.shots.length>0)
 livePage('shots');assert(liveView().includes('shotMap'))
 for(const [side,kind,hit,x,y,slot] of l.shots){
  assert([2,3].includes(kind)&&x>=0&&x<=600&&y>=0&&y<=360)
  assert(l.box[side][slot])
 }
 finishLive()
 assert.equal(s.games.length,4)
 assert.equal(s.lastShots.shots.length,l.shots.length)
 assert.equal(s.mailRound,s.year+'-4')
 console.log('Inbox + tactics OK')
}
eval(code+';\n('+testInboxAndGame.toString()+')()')


function testCareer(){
 start(20)
 page=12;render()
 assert(app.innerHTML.includes('Summer League'))
 const team=s.rosters[20],p=team[0]
 const pool=draftPool(2027)
 assert(pool.every(x=>x.ceiling>=x.rating&&x.ceiling<=99))
 for(const x of pool.slice(0,9))scout(x.uid)
 assert.equal(academy().reports.length,8)
 hireStaff('scout');scout(pool[8].uid)
 assert.equal(academy().reports.length,9)
 assert(scouting().includes('GER</b>'))
 playSummer()
 const ratings=team.map(x=>x.rating)
 playSummer();assert.deepEqual(team.map(x=>x.rating),ratings)
 for(const x of team.slice(0,4))focusTraining(x.uid,2)
 assert.equal(Object.keys(academy().focus).length,3)
 developPlayer(p,20);assert.equal(p.drills[2],2)
 const reserve=team[10];reserve.age=21
 gleague(reserve.uid)
 const old=reserve.rating
 for(let j=0;j<20;j++)developRound()
 assert.equal(reserve.rating,old+1)
 saves=JSON.parse(localStorage.getItem(key));openSave(saves.length-1)
 assert.equal(academy().reports.length,9)
 assert.equal(s.gm.staff,'scout')
 s.gm.trust=5;s.post={champ:0}
 evaluateGM();assert(s.gm.fired)
 delete s.post
 render();assert(app.innerHTML.includes('jobGate'))
 const dest=s.gm.offers[0],rosters=JSON.stringify(s.rosters)
 acceptJob(dest)
 assert.equal(s.id,dest);assert.equal(s.gm.history[0].team,20)
 assert.equal(JSON.stringify(s.rosters),rosters)
 assert(!s.gm.fired)
 console.log('Scouting + GM OK')
}
eval(code+';\n('+testCareer.toString()+')()')

function testOfficeNav(){
 start(20)
 sendMail('Diretoria','Teste','Aviso',{page:12})
 for(const k of [6,12,11,10]){
  page=k;render()
  const rail=app.innerHTML.split('</nav>')[0]
  assert.equal((rail.match(/<button /g)||[]).length,10)
  assert(rail.includes('>Gestão</span>'))
  const inner=app.innerHTML.split('class="officeNav"')[1].split('</nav>')[0]
  assert.equal((inner.match(/<button /g)||[]).length,4)
  assert(inner.includes('aria-current="page" onclick="page='+k+';render()'))
  assert(inner.includes('Mensagens<b>1</b>'))
 }
 mailAction(s.inbox[0].id,'go')
 assert.equal(page,12)
 assert(!app.innerHTML.includes('Mensagens<b>1</b>'))
}
eval(code+';\n('+testOfficeNav.toString()+')()')
