const skillsList=['Três pontos','Passe','Defesa','Rebote','Finalização']
function academy(){
 if(s.academy?.year!==s.year)s.academy={year:s.year,reports:[],focus:{},gleague:{},summer:[]}
 return s.academy
}
function talent(p){
 const roll=Math.imul(p.uid,2654435761)>>>0
 return Math.min(99,p.rating+3+roll%14+(roll%11===0?11:0))
}
function scout(uid){
 const a=academy(),p=(s.draft?.prospects||draftPool(2026+s.year)).find(x=>x.uid===uid)
 if(!p||a.reports.includes(uid)||a.reports.length>=8+(s.gm?.staff==='scout'?4:0))return
 a.reports.push(uid);persist();render()
}
function scoutCell(p){
 if(!academy().reports.includes(p.uid))return '<button onclick="scout('+p.uid+')" '+(academy().reports.length>=8+(s.gm?.staff==='scout'?4:0)?'disabled':'')+'>Observar</button>'
 const vals=attrs(p,p.position),spread=s.gm?.staff==='scout'?2:4
 const estimate=talent(p)+p.uid%(spread*2+1)-spread
 return `<b>${Math.max(p.rating,estimate-spread)}–${Math.min(99,estimate+spread)} GER</b><br>Forte em ${skillsList[vals.indexOf(Math.max(...vals))]} · Melhorar ${skillsList[vals.indexOf(Math.min(...vals))]}`
}
function scoutHeader(){
 return `<p>Olheiros · ${academy().reports.length}/${s.gm?.staff==='scout'?12:8} avaliações nesta classe. O teto estimado não garante evolução.</p>`
}
function focusTraining(uid,v){
 const a=academy()
 if(!s.rosters[s.id].some(p=>p.uid===uid)||!Number.isInteger(v)||v< -1||v>4)return
 if(v<0)delete a.focus[uid]
 else if(uid in a.focus||Object.keys(a.focus).length<3)a.focus[uid]=v
 persist();render()
}
function gleague(uid){
 const a=academy(),k=s.rosters[s.id].findIndex(p=>p.uid===uid)
 if(a.gleague[uid]?.active)a.gleague[uid].active=false
 else if(k>=10&&s.rosters[s.id][k].age<=25&&!s.rosters[s.id][k].out&&Object.values(a.gleague).filter(x=>x.active).length<2){
  a.gleague[uid]??={games:0};a.gleague[uid].active=true
 }
 persist();render()
}
function developRound(){
 const a=academy(),team=s.rosters[s.id]
 for(const uid of Object.keys(a.focus))if(!team.some(p=>p.uid===+uid))delete a.focus[uid]
 for(const [uid,g] of Object.entries(a.gleague)){
  if(!g.active)continue
  const k=team.findIndex(p=>p.uid===+uid)
  if(k<10){g.active=false;continue}
  if(team[k].out)continue
  if(++g.games%20===0&&g.games<=60){
   const p=team[k]
   p.rating=Math.min(p.ceiling??99,p.rating+1)
   sendMail('Elenco',p.name+' · G League',g.games+' jogos de desenvolvimento. GER atual '+p.rating+'.',{page:9})
  }
 }
}
function developPlayer(p,i){
 const focus=s.academy?.focus?.[p.uid]
 if(i===s.id&&focus!=null){
  p.drills??=[0,0,0,0,0]
  const gain=s.gm?.staff==='trainer'?4:2
  p.drills[focus]=Math.min(12,p.drills[focus]+gain)
  s.moves.unshift(p.name+' · treino de '+skillsList[focus]+' concluído.')
 }
 if(p.ceiling!=null){
  if(p.age<=25)p.rating+=Math.floor(Math.random()*6)-3
  p.rating=Math.max(60,Math.min(p.ceiling,p.rating))
 }
}
function playSummer(){
 const a=academy()
 if(s.games.length||s.post||a.summerDone)return
 a.summerDone=true
 for(const p of s.rosters[s.id].filter(p=>p.age<=23&&!p.out)){
  const pts=Array.from({length:5},()=>Math.max(0,Math.round((p.rating-60)*.8+Math.random()*20-10)))
  const avg=pts.reduce((x,y)=>x+y,0)/5,bonus=avg>=15?1:0
  const before=p.rating
  p.rating=Math.min(p.ceiling??99,p.rating+bonus)
  a.summer.push([p.name,avg,p.rating-before])
 }
 persist();render()
}
function academyView(){
 const a=academy(),full=Object.keys(a.focus).length>=3
 return `<section><div class="row"><h2>Desenvolvimento · ${Object.keys(a.focus).length}/3 treinos</h2>${!s.games.length&&!s.post&&!a.summerDone?'<button class="cta" onclick="playSummer()">Simular Summer League · 5 jogos</button>':''}</div>
 <p>Treino individual na virada da temporada. Até dois reservas de 25 anos ou menos podem treinar na G League. Cada 20 jogos fora da rotação rendem até +1 GER, no máximo três vezes. Ao voltar à rotação, o ciclo fica em pausa.</p>
 ${a.summer.length?'<details><summary>Summer League · até 23 anos</summary>'+table(['Atleta','PTS por jogo','GER'],a.summer.map(([name,avg,g])=>'<tr><td>'+name+'</td><td>'+avg.toFixed(1)+'</td><td>+'+g+'</td></tr>'))+'</details>':''}
 ${table(['Atleta','Idade','GER','Foco individual','G League'],s.rosters[s.id].map((p,k)=>{
 const g=a.gleague[p.uid]
 return `<tr><td>${p.name}</td><td>${p.age}</td><td>${p.rating}</td><td><select aria-label="Treino de ${p.name}" onchange="focusTraining(${p.uid},+this.value)" ${full&&a.focus[p.uid]==null?'disabled':''}><option value="-1">Sem foco</option>${skillsList.map((v,j)=>`<option value="${j}" ${a.focus[p.uid]===j?'selected':''}>${v}</option>`).join('')}</select></td><td>${g?.active||k>=10&&p.age<=25?`<button onclick="gleague(${p.uid})" ${!g?.active&&(p.out||Object.values(a.gleague).filter(x=>x.active).length>=2)?'disabled':''}>${g?.active?'Retirar':'Enviar'} · ${g?.games||0} J</button>`:'—'}</td></tr>`
 }))}</section>`
}
