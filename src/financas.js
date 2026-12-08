// Modelo econômico do jogo. Valores em milhões de dólares, sem frações nos contratos.
const TAX_LINE=200, APRON=215, HARD_LIMIT=230
function luxuryTax(bill){
 const extra=Math.max(0,bill-TAX_LINE)
 return Math.min(5,extra)*1.5+Math.min(5,Math.max(0,extra-5))*1.75+
  Math.min(10,Math.max(0,extra-10))*2.5+Math.max(0,extra-20)*3.25
}
function capTier(bill){
 return bill<=CAP?0:bill<=TAX_LINE?1:bill<=APRON?2:3
}
function effectiveHardLimit(i){
 return HARD_LIMIT-(s.penalties?.[i]?.capPenalty||0)
}
function buildPenalty(i,bill){
 const tier=capTier(bill)
 if(!tier)return null
 const streak=s.taxStreak?.[i]||0
 const mult=streak>=2?1.5:1
 const tax=Math.round(luxuryTax(bill)*mult*100)/100
 if(tier===1)return {tier,tax:0,tradeLimit:null,noSalaryAdd:false,pickDrop:false,capPenalty:0,
  reasons:['Acima do Teto (US$ 165 mi): folha pressionada para a próxima temporada']}
 if(tier===2)return {tier,tax,tradeLimit:2,noSalaryAdd:false,pickDrop:false,capPenalty:Math.min(10,Math.round(tax*.2)),
  reasons:[`Luxury Tax ${money(tax)}${streak>=2?' (Reincidente ×1.5)':''}`,'Limite de 2 trocas na próxima temporada',`Teto máximo reduzido em ${money(Math.min(10,Math.round(tax*.2)))}`]}
 return {tier,tax,tradeLimit:1,noSalaryAdd:true,pickDrop:true,capPenalty:Math.min(20,10+Math.round(tax*.15)),
  reasons:[`Acima do Apron · Tax ${money(tax)}${streak>=2?' (×1.5)':''}`,'Máximo de 1 troca e proibido elevar a folha em trocas','1ª rodada do Draft rebaixada para #30',`Teto máximo reduzido em ${money(Math.min(20,10+Math.round(tax*.15)))}`]}
}
function capMeter(bill,i=s.id){
 const maxCap=effectiveHardLimit(i),tier=capTier(bill)
 const pct=Math.min(100,Math.round(bill/HARD_LIMIT*100))
 const labels=['Dentro do Teto','Acima do Teto','Zona de Luxury Tax','Acima do Apron']
 const hints=['Sem punições na próxima temporada.','Pode operar acima do teto; sem multa direta.',
  'Próxima temporada: Luxury Tax + limite de 2 trocas + redução do limite máximo.',
  'Próxima temporada: Tax pesada + máx. 1 troca + sem elevar folha + pick de 1ª Rd cai para #30!']
 const mark=v=>`<i style="left:${(v/HARD_LIMIT*100).toFixed(1)}%" title="${money(v)}"><span>${v}</span></i>`
 return `<div class="cap-box">
  <div class="row"><span class="cap-badge tier-${tier}">${labels[tier]}</span><small>Limite efetivo: <b>${money(maxCap)}</b></small></div>
  <div class="cap-track"><div class="cap-fill tier-${tier}" style="width:${pct}%"></div>${mark(CAP)}${mark(TAX_LINE)}${mark(APRON)}</div>
  <small class="cap-hint">${hints[tier]}</small>
 </div>`
}
function penaltyBanner(i=s.id){
 const pen=s.penalties?.[i]
 if(!pen||!pen.reasons?.length)return ''
 const used=s.tradesUsed?.[i]||0
 const lim=pen.tradeLimit!=null?` (${used}/${pen.tradeLimit} trocas usadas)`:''
 return `<div class="penalty-box"><b>⚠ Punições ativas nesta temporada${lim}</b><ul>${pen.reasons.map(r=>`<li>${r}</li>`).join('')}</ul></div>`
}
function salaryRange(p){
 const seasons=p.experience??Math.max(0,p.age-20)
 return [seasons>=3?2:1,Math.round(CAP*(seasons>=10?.35:seasons>=7?.30:.25))]
}
function strategy(i,table=standings()){
 const roster=s.rosters[i], n=s.games.length
 const strength=roster.map(p=>p.rating).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0)/5
 const rate=n>=10?table.find(t=>t.i===i).w/n:(strength-74)/22
 const youth=roster.filter(p=>p.age<=24).length/roster.length
 if(rate>=.57)return 'Título'
 if(payroll(i)>APRON&&rate<.52)return 'Financeira'
 if(rate<.43)return 'Reconstrução'
 return youth>=.35?'Desenvolvimento':'Competitiva'
}
function fitValue(p,plan){
 const youth=Math.max(-7,Math.min(8,26-p.age))
 const bonus=plan==='Reconstrução'?youth:plan==='Desenvolvimento'?youth*.8+Math.max(0,p.years-1):
  plan==='Título'?(p.rating-80)*.55:plan==='Financeira'?-.4*p.salary-p.years:0
 return Math.max(1,value(p)-65+bonus)+Math.max(0,p.rating-85)**2*.18
}
function rivalOffers(p){return s.games.length||s.post?[]:rivalOffersAtOpening(p,standings())}
function rivalOffersAtOpening(p,table){
 if(p.rating<82)return []
 const [min,max]=salaryRange(p)
 return ids.filter(i=>i!==s.id&&s.rosters[i].length<18).map(i=>{
  const plan=strategy(i,table)
  const interest=plan==='Título'?p.rating>=86:['Reconstrução','Desenvolvimento'].includes(plan)?p.age<=25:plan==='Financeira'?p.salary<=6:p.age<31
  const boost=(interest?3:0)+(s.rosters[i][p.position].rating<p.rating?2:0)
  const bid=Math.min(max,CAP-payroll(i),Math.max(p.salary,min)+boost)
  return {i,bid,plan}
 }).filter(x=>x.bid>=Math.max(min,p.salary)).sort((a,b)=>b.bid-a.bid||a.i-b.i)
}
function settleMarket(){
 if(s.games.length!==1)return
 const table=standings()
 for(const p of [...s.free].sort((a,b)=>b.rating-a.rating)){
  if(p.rating<82)break
  const winner=rivalOffersAtOpening(p,table)[0]
  if(!winner)continue
  const {i,bid}=winner
  s.free.splice(s.free.indexOf(p),1)
  Object.assign(p,{salary:bid,years:Math.max(1,Math.min(4,p.years)),tenure:0,lock:s.year,out:0})
  delete p.option
  s.rosters[i].push(p)
  sortDepth(i)
  addNews('FREE AGENCY',nameOf(i)+' fechou com '+p.name+' por '+money(bid)+'/ano.',i)
 }
}
function optionDecision(p,i){
 if(!p.option||p.years!==2)return
 const keep=p.option==='player'?p.salary>=ask(p):i===s.id?p.keepOption!==false:p.salary<=ask(p)+1
 if(!keep)p.years=1
 if(i===s.id)s.moves.unshift(p.name+' · opção '+(keep?'exercida':'recusada'))
 delete p.option
 delete p.keepOption
}
function toggleOption(uid){
 const p=s.rosters[s.id].find(x=>x.uid===uid)
 if(p?.option!=='team'||p.years!==2)return
 p.keepOption=p.keepOption===false
 persist();render()
}
function optionLabel(p){
 return p.option==='team'?'Opção da franquia':p.option==='player'?'Opção do atleta':'Garantido'
}
function financeView(){
 const bill=payroll(s.id),tax=luxuryTax(bill),maxCap=effectiveHardLimit(s.id)
 return `<section class="ledger"><h3>Orçamento · ${strategy(s.id)}</h3>
 <div class="metrics">${[['Folha',bill],['Espaço no teto',Math.max(0,CAP-bill)],['Luxury Tax est.',tax],['Custo total',bill+tax]].map(([label,v])=>`<div><small>${label}</small><strong>${money(v)}</strong></div>`).join('')}</div>
 ${capMeter(bill)}${penaltyBanner(s.id)}
 <p>Teto ${CAP} · Luxury Tax acima de ${TAX_LINE} · Apron acima de ${APRON} · Limite máximo efetivo ${maxCap}. Você pode ultrapassar o teto, mas fechar o ano acima das faixas gera punições na temporada seguinte.</p>
 <small>Contratos de 1 a 4 anos. O máximo depende da experiência estimada. A opção vale no último ano. Decida antes de virar a temporada.</small>
 ${s.rosters[s.id].filter(p=>p.option).map(p=>`<p>${p.name} · ${optionLabel(p)} · ${p.years} ano(s) ${p.option==='team'&&p.years===2?`<button onclick="toggleOption(${p.uid})">${p.keepOption===false?'Recusada · exercer':'Exercida · recusar'}</button>`:''}</p>`).join('')}</section>`
}
function frontOffice(){
 const bill=payroll(s.id),plan=strategy(s.id), leads=s.free.filter(p=>p.rating>=82).sort((a,b)=>b.rating-a.rating).slice(0,3)
 return `<section class="ledger"><div class="row"><strong>${abbr(s.id)} · ${plan}</strong><button onclick="page=6;render()">Gestão financeira →</button></div>
 <div class="metrics"><div><small>Química</small><strong>${chemistry(s.id)}%</strong></div><div><small>Folha / Teto</small><strong>${money(bill)} / ${money(CAP)}</strong></div><div><small>Escolhas · 3 anos</small><strong>${teamPicks(s.id).length}</strong></div><div><small>Último ano</small><strong>${s.rosters[s.id].filter(p=>p.years===1).length}</strong></div></div>
 ${capMeter(bill)}${penaltyBanner(s.id)}
 ${!s.games.length&&leads.length?'<p>Mercado aberto · Propostas rivais fecham após a primeira rodada.</p>'+leads.map(p=>`<button onclick="page=7;tab=4;position=-1;choose(-1,${s.free.indexOf(p)})">${p.name} · ${rivalOffers(p).length} propostas</button>`).join(' '):''}
 </section>`
}
