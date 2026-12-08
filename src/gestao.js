function ask(p){return Math.round(3+Math.max(0,p.rating-68)**2/(s.real?23:17))}
function renew(k){
 let p=player(s.id,k)
 if(p.years!==1||p.extended||s.draft)return
 let term=Number(document.getElementById('years'+k).value),salary=Number(document.getElementById('salary'+k).value)
 if(![1,2,3,4].includes(term)||!Number.isInteger(salary)||salary>salaryRange(p)[1]||salary<Math.max(salaryRange(p)[0],Math.min(salaryRange(p)[1],ask(p)+2-term))){
 document.getElementById('reply'+k).textContent='Recusou. Mínimo para esse prazo: '+money(Math.max(1,ask(p)+2-term));return
 }
 const committed=s.rosters[s.id].reduce((n,x)=>n+(x.years>1?x.salary:x.extended?.salary||0),0),maxCap=effectiveHardLimit(s.id)
 if(committed+salary>maxCap){document.getElementById('reply'+k).textContent='Compromissos acima de '+money(maxCap);return}
 if(!confirm('Renovar com '+p.name+' por '+term+' ano(s) a partir da próxima temporada por '+money(salary)+'/ano?'))return
 p.extended={term,salary};s.moves.unshift(p.name+' renovou por '+term+' ano(s) a partir da próxima temporada.');persist();render()
}
function renewalView(){
 let rows=s.rosters[s.id].map((p,k)=>p.years!==1?'':`<tr><td>${p.name}</td><td>${p.extended?money(p.extended.salary)+' · '+p.extended.term+' ano(s)':s.draft?'Draft em andamento':`<input id="salary${k}" aria-label="Salário anual em milhões" type="number" min="1" max="${salaryRange(p)[1]}" value="${ask(p)}"> <select aria-label="Duração" id="years${k}"><option>1</option><option selected>2</option><option>3</option><option>4</option></select> <button onclick="renew(${k})">Renovar</button> <b id="reply${k}"></b>`}</td></tr>`).filter(Boolean)
 return '<section><h2>Renovações</h2><p>Ofertas em milhões de dólares por ano. A extensão começa na próxima temporada. Sem extensão, o atleta fica livre ao fim do contrato. Aposentadorias encerram o contrato.</p>'+ (rows.length?table(['Último ano','Salário anual e duração em anos'],rows):'Nenhum contrato no último ano.')+'</section>'
}

function market(){let bill=payroll(s.id),chem=chemistry(s.id)
 let vets=s.rosters[s.id].filter(p=>p.age>=28),kids=s.rosters[s.id].filter(p=>p.age<=23)
 s.mentor??={vet:vets[0]?.uid||0,kid:kids[0]?.uid||0}
 return `<section class="hero" style="--color:#${colors[s.id]}"><small>FOLHA ANUAL · TEMPORADA ${s.year}</small><h1>${money(bill)}</h1><div class="row"><span>Teto ${money(CAP)} · ${bill>CAP?'Excesso':'Espaço'} ${money(Math.abs(CAP-bill))}</span><span>Química: <b>${chem}% (${chemLabel(chem)})</b></span><span>${s.rosters[s.id].filter(p=>p.years===1).length} contratos terminam neste ano</span></div></section>
 <section><h3>Treino &amp; Mentoria (efeito na virada de temporada)</h3><div class="row">
  <label>Foco de treino <select onchange="s.training=+this.value;persist();render()">${['Equilibrado','Arremesso & Ataque','Defesa & Físico'].map((t,k)=>`<option value="${k}" ${(s.training||0)===k?'selected':''}>${t}</option>`).join('')}</select></label>
  ${vets.length&&kids.length?`<label>Mentor (28+) <select onchange="s.mentor.vet=+this.value;persist();render()">${vets.map(p=>`<option value="${p.uid}" ${s.mentor.vet===p.uid?'selected':''}>${p.name} (${p.rating})</option>`).join('')}</select></label>
  <label>Pupilo (≤23) <select onchange="s.mentor.kid=+this.value;persist();render()">${kids.map(p=>`<option value="${p.uid}" ${s.mentor.kid===p.uid?'selected':''}>${p.name} (${p.rating})</option>`).join('')}</select></label>`:'<small>Necessário 1 veterano (28+) e 1 jovem (≤23) para mentoria.</small>'}
 </div></section>
 <section><h2>Escolhas de Draft</h2><p>${teamPicks(s.id).map(pk=>`${2026+pk.y} · ${pk.rd+1}ª Rd (${abbr(pk.orig)})`).join(' &nbsp;·&nbsp; ')||'Nenhuma escolha disponível.'}</p></section>
 <section><h2>Contratos</h2>${table(['Pos.','Atleta','Idade','GER','Salário anual','Anos restantes'],s.rosters[s.id].map((p,j)=>'<tr><td>'+[pos[role(j,p)],p.name,p.age,p.rating,money(p.salary),p.years].join('</td><td>')+'</td></tr>'))}<p>Valores fictícios e regras salariais simplificadas. Renove antes da virada da temporada para manter o atleta.</p></section>
 <section><h2>Movimentações</h2>${s.moves.join('<br>')||'Nenhuma movimentação nesta temporada.'}</section>`
}
function nextSeason(){
 if(s.post?.champ==null)return;if(!s.draft||s.draft.picks.length!==s.draft.order.length){page=8;render();return} if(!confirm('Avançar um ano? O resumo ficará no histórico. Os placares e as estatísticas individuais serão reiniciados. Atletas sem extensão ao fim do contrato ficarão livres. Veteranos podem se aposentar.'))return
 evaluateGM()
 s.history.unshift('Temporada '+s.year+' · '+standings().find(t=>t.i===s.id).w+' vitórias · Campeão: '+nameOf(s.post.champ)+(s.awards?.mvp?' · MVP: '+s.awards.mvp.name:''))
 s.records??={game:{pts:{v:0},reb:{v:0},ast:{v:0},teamPts:{v:0}},career:{},hall:[]}
 s.records.hall.unshift({year:s.year,champ:s.post.champ,fmvp:s.awards?.fmvp?.name,mvp:s.awards?.mvp?.name,roy:s.awards?.roy?.name})
 const tax=luxuryTax(payroll(s.id))
 s.history[0]+=' · Luxury Tax '+money(tax)
 s.taxStreak??=ids.map(()=>0);const nextPen={}
 for(const i of ids){
  const bill=payroll(i)
  s.taxStreak[i]=bill>TAX_LINE?s.taxStreak[i]+1:0
  const pen=buildPenalty(i,bill)
  if(pen)nextPen[i]=pen
 }
 s.penalties=nextPen;s.tradesUsed={}
 s.year++;s.calendar=2;schedule=seasonSchedule(s.year);s.moves=[];s.requests={};s.pStats={};s.streaks=ids.map(()=>0);delete s.awards;delete s.allStar
 if(s.penalties[s.id]){
  s.moves.unshift('Punição salarial ativa: '+s.penalties[s.id].reasons.join(' · '))
  spotlight={tag:'PUNIÇÃO SALARIAL · TEMPORADA '+s.year,text:s.penalties[s.id].reasons.join(' · ')}
 }
 ensurePicks()
 s.free=s.free.filter(p=>{p.age++;return !retires(p)});prepareMarket()
 s.rosters=s.rosters.map((team,i)=>team.filter((p,k)=>{
 optionDecision(p,i)
 p.position=role(k,p)
 p.prevRating=p.rating;p.tenure=(p.tenure??1)+1;p.age++;p.years--;p.out=0
 let trBoost=i===s.id&&s.training&&p.age<=25&&Math.random()<.45?1:0
 let menBoost=i===s.id&&s.mentor?.kid===p.uid&&team.some(v=>v.uid===s.mentor.vet)?2:0
 p.rating=Math.max(60,Math.min(99,p.rating+(p.age<=24?2:p.age>=33?-2:p.age>=30?-1:0)+trBoost+menBoost))
 developPlayer(p,i)
 let event=menBoost?p.name+' evoluiu +'+menBoost+' GER com a mentoria.':''
 if(retires(p)){
  if(i===s.id)s.moves.push(p.name+' se aposentou aos '+p.age+' anos.')
  return false
 }
 if(p.years<=0){
  if(!p.extended){releasePlayer(p,i,'contrato encerrado');return false}
  p.salary=p.extended.salary;p.years=p.extended.term;delete p.extended
  event=p.name+' iniciou o novo contrato.'
 }
 if(i===s.id&&event)s.moves.push(event)
 return true
 }))
 onboard(); s.games=[];delete s.post;s.lengthReg=82;delete s.lastShots;previewYear=0;gmState();academy();page=12;persist();render()
}
