function gmState(){
 const g=s.gm??={trust:65,fans:55,history:[],offers:[]}
 if(g.year!==s.year){
  g.year=s.year;g.staff='';g.press=0
  g.goal=Math.round(limit()*Math.min(.69,Math.max(.32,.48+(power(s.id,s)-80)*.025)))
 }
 return g
}
function boardRound(){
 const g=gmState(),r=s.games.length
 if(r===1)g.offers=[]
 const won=s.streaks[s.id]>0
 g.fans=Math.max(0,Math.min(100,g.fans+(won?1:-1)))
 if(r%10===0){
  const delta=standings().find(x=>x.i===s.id).w-r*g.goal/limit()
  g.trust=Math.max(0,Math.min(100,g.trust+(delta>=0?4:delta< -3?-6:-2)))
  sendMail('Diretoria','Avaliação do GM · '+g.trust+'%', 'Meta de '+g.goal+' vitórias. '+(g.trust<35?'Seu cargo está em risco.':'A torcida tem '+g.fans+'% de aprovação.'),{page:12})
 }
 if(r%15===0)sendMail('Diretoria','Coletiva disponível','Escolha uma resposta à imprensa antes da próxima rodada.',{page:12})
}
function pressAnswer(publicGoal){
 const g=gmState(),r=s.games.length
 if(!r||r%15||g.press===r||s.post)return
 g.press=r
 if(publicGoal){g.goal=Math.min(limit(),g.goal+2);g.fans=Math.min(100,g.fans+6)}
 else for(const p of s.rosters[s.id])p.morale=Math.min(100,(p.morale??80)+3)
 persist();render()
}
function evaluateGM(){
 const g=gmState(),w=standings().find(x=>x.i===s.id).w,champ=s.post.champ===s.id
 g.trust=Math.min(100,Math.max(0,g.trust+(champ?40:w>=g.goal?12:-15)))
 g.fired=!champ&&w<g.goal&&g.trust<25
 g.history.unshift({year:s.year,team:s.id,w,goal:g.goal,trust:g.trust,fired:g.fired,champ})
 const ranking=standings().reverse().filter(x=>x.i!==s.id)
 g.offers=ranking.slice(g.trust>=75?10:0,g.trust>=75?13:2).map(x=>x.i)
}
function acceptJob(i){
 const g=gmState()
 if(s.games.length||s.live||s.post||!g.offers.includes(i)||!confirm('Assumir '+nameOf(i)+' nesta carreira?'))return
 s.id=i;g.offers=[];g.trust=60;g.fans=50;g.fired=false;g.year=0
 s.minutes=Array(5).fill(32);s.style=0;s.plan={};s.inbox=[];s.moves=[];s.mentor=null;s.training=false
 delete s.academy;delete s.lastShots
 prepareMarket();viewTeam=-1;rookiesOnly=false;rosterPos=-1
 gmState();page=12;persist();render()
}
function hireStaff(job){
 const g=gmState()
 if(g.staff||!['scout','trainer','coach'].includes(job)||s.post)return
 g.staff=job;persist();render()
}
function jobPanel(){
 const g=gmState()
 return `<section class="hero"><h2>${g.fired?'Contrato encerrado · escolha outra franquia':'Propostas de trabalho'}</h2><p>Válidas até o primeiro jogo. Ao mudar, você assume o elenco, as escolhas e a folha da nova franquia.</p><div class="row">${g.offers.map(i=>`<button onclick="acceptJob(${i})">${badge(i)} ${nameOf(i)} · ${money(payroll(i))}</button>`).join('')}</div></section>`
}
function officeView(){
 const g=gmState(),w=standings().find(x=>x.i===s.id).w,r=s.games.length
 const roles={scout:'Olheiro · mais 4 avaliações e maior precisão',trainer:'Preparador · treino de +4 em vez de +2',coach:'Técnico · +2 de moral a cada vitória'}
 return `${g.offers.length?jobPanel():''}<section class="hero"><h2>Carreira de GM · ${nameOf(s.id)}</h2><div class="gmMetrics">${[['Vitórias',w,g.goal],['Confiança',g.trust,100],['Torcida',g.fans,100]].map(([l,v,max])=>`<div>${l} · <b>${v}/${max}</b><progress max="${max}" value="${v}"></progress></div>`).join('')}</div>
 <p>Se terminar abaixo da meta com menos de 25% de confiança e sem o título, a diretoria encerra seu contrato.</p></section>
 ${r&&r%15===0&&g.press!==r&&!s.post?'<section><h3>Coletiva · O que esperar da equipe?</h3><div class="row"><button onclick="pressAnswer(true)">Prometer mais vitórias · +2 na meta e +6 de torcida</button><button onclick="pressAnswer(false)">Defender o elenco · +3 de moral</button></div></section>':''}
 <section><h3>Comissão · uma contratação por temporada</h3><div class="row">${g.staff?roles[g.staff]:Object.entries(roles).map(([key,label])=>`<button ${s.post?'disabled':''} onclick="hireStaff('${key}')">${label}</button>`).join('')}</div></section>
 ${academyView()}
 <section><h3>Histórico profissional</h3>${g.history.length?table(['Ano','Time','Vitórias','Meta','Confiança','Resultado'],g.history.map(h=>`<tr><td>${2025+h.year}</td><td>${nameOf(h.team)}</td><td>${h.w}</td><td>${h.goal}</td><td>${h.trust}%</td><td>${h.champ?'Campeão':h.fired?'Dispensado':'Mantido'}</td></tr>`)):'Complete uma temporada para receber a avaliação.'}</section>`
}
