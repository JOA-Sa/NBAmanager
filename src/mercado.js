function player(i,k){return s?.rosters?.[i][k]??real(i,k)}
function payroll(i){return s.rosters[i].reduce((n,p)=>n+p.salary,0)}
function money(n){return 'US$ '+String(n).replace('.',',')+' mi'}
function value(p){return p.rating-.42*Math.max(0,p.age-25)-.12*p.salary+.4*p.years}

let tab=0,club=-1,position=-1,target=null,offer=0,message=''
function prepareMarket(){
 mailFilter="Todas"
 finderUid=null
 tradeBox=null;marketFilters={}
 tab=0;club=position=-1;target=null;message=''
 s.requests??={}
 s.free??=Array.from({length:25},(_,n)=>({
 uid:-1-n,name:first[(n+300)%21]+' '+last[(n+300)%23],age:22+n%12,
 rating:73+(n*7)%15,salary:3+(n*7)%15,years:1+n%3,position:n%5
 }))
}
function deadline(){return Math.round(limit()*54/82)}
function windowOpen(){return !s.post&&s.games.length<=deadline()}
function dateLabel(){
 let r=s.games.length,y=2025+s.year
 let start=Date.UTC(y,9,20),end=Date.UTC(y+1,3,12),cut=Date.UTC(y+1,1,11)
 return new Date(r<=deadline()?start+(cut-start)*r/deadline():cut+(end-cut)*(r-deadline())/(limit()-deadline())).toLocaleDateString('pt-BR',{timeZone:'UTC'})
}
function star(i,p){return p.rating>=90||p.rating===Math.max(...s.rosters[i].map(a=>a.rating))}
function state(i,p){
 if(p.lock===s.year)return 'Recém-contratado'
 if(s.requests[p.uid])return 'Pediu troca'
 if(!star(i,p))return 'Disponível'
 return p.years===1&&p.age>=28?'Estrela negociável':'Protegido'
}
function requests(){
 let n=s.games.length
 if(!windowOpen()||![.35,.65,.9].map(v=>Math.round(deadline()*v)).includes(n))return
 for(let {i,w} of standings()){
 if(w/n>=.46&& !s.rosters[i].some(p=>p.morale<45))continue
 let p=s.rosters[i].filter(a=>state(i,a)==='Protegido'&&((a.morale??80)<55||w/n<.38)).sort((a,b)=>b.rating-a.rating)[0]
 if(!p||s.rosters[i].some(a=>s.requests[a.uid]))continue
 s.requests[p.uid]=abbr(i)+' · '+w+' vitórias em '+n+' jogos'
 let msg=p.name+' pediu troca após avaliar sua situação em '+nameOf(i)+' ('+w+'–'+(n-w)+').'
 s.moves.unshift(msg);addNews('MERCADO',msg,i)
 }
}
function normalizeRoster(i){
 let t=s.rosters[i]
 while(t.length<10&&s.free.length)t.push(s.free.shift())
 for(let k=0;k<10;k++){
  if(!t[k])continue
  let q=k%5
  if(t[k].position==null)t[k].position=q
 }
 sortDepth(i)
}
let tradeBox=null
let marketFilters={}
function filterMarket(form){
 marketFilters=Object.fromEntries(new FormData(form))
 render()
}
function redrawDeal(){
 const panel=document.getElementById('negotiation')
 if(!panel?.querySelectorAll){render();return}
 const offsets=Array.from(panel.querySelectorAll('.pick-list'),el=>el.scrollTop)
 panel.outerHTML=negotiation()
 document.querySelectorAll('#negotiation .pick-list').forEach((el,k)=>el.scrollTop=offsets[k]||0)
}
function suggestDeal(){
 const box=tradeBox
 if(!box)return
 const {opp,outP,inP,outPicks,inPicks}=box
 const players=s.rosters[s.id].filter(p=>!p.out&&p.lock!==s.year&&!outP.includes(p.uid)&&!star(s.id,p))
 const picks=teamPicks(s.id).filter(pk=>!outPicks.includes(pk.id))
 let best=null
 function tryOffer(p,pk){
  const send=p?[...outP,p.uid]:outP
  const draft=pk?[...outPicks,pk.id]:outPicks
  if(evalTrade(s.id,opp,send,inP,draft,inPicks))return
  const cost=(p?value(p):0)+(pk?pickValue(pk.y,pk.rd,pk.orig):0)
  if(!best||cost<best.cost)best={send,draft,cost}
 }
 for(const p of [null,...(outP.length<3?players:[])]){
  tryOffer(p,null)
  if(outPicks.length<2)for(const pk of picks)tryOffer(p,pk)
 }
 if(best){
  box.outP=best.send;box.outPicks=best.draft
  box.note='Sugestão aplicada. Confira os dois pacotes antes de confirmar.'
 }else box.note='Nenhuma combinação com até mais um atleta sem status de estrela e uma escolha resolve esta oferta. Ajuste o pacote.'
 redrawDeal()
}
function toggleTradeItem(listKey,val){
 if(!tradeBox)return
 tradeBox.note=''
 let arr=tradeBox[listKey],idx=arr.indexOf(val)
 if(idx>=0)arr.splice(idx,1)
 else if(arr.length<(listKey.includes('Picks')?2:3))arr.push(val)
 else tradeBox.note='Limite de 3 atletas e 2 escolhas por franquia.'
 redrawDeal()
}
function evalTrade(a,b,outUids,inUids,outPickIds,inPickIds,ranking){
 if(!windowOpen())return 'Mercado de trocas encerrado.'
 const lim=s.penalties?.[a]?.tradeLimit
 const otherLimit=s.penalties?.[b]?.tradeLimit
 if(otherLimit!=null&&(s.tradesUsed?.[b]||0)>=otherLimit)return nameOf(b)+' atingiu o limite de trocas da temporada.'
 if(lim!=null&&(s.tradesUsed?.[a]||0)>=lim)return 'Limite de trocas atingido por punição salarial ('+lim+' na temporada).'
 if(!outUids.length&&!outPickIds.length)return 'Selecione ao menos um ativo para enviar.'
 if(!inUids.length&&!inPickIds.length)return 'Selecione ao menos um ativo para receber.'
 let outP=outUids.map(u=>s.rosters[a].find(p=>p.uid===u)).filter(Boolean)
 let inP=inUids.map(u=>s.rosters[b].find(p=>p.uid===u)).filter(Boolean)
 if(outP.some(p=>p.out||p.lock===s.year))return 'Atleta seu lesionado ou recém-contratado está bloqueado.'
 if(inP.some(p=>p.out||['Protegido','Recém-contratado'].includes(state(b,p))))return 'A franquia não aceita incluir atleta protegido ou lesionado.'
 const valid=(i,u,players,picks)=>u.length===players.length&&new Set(u).size===u.length&&u.length<=3&&picks.length<=2&&new Set(picks).size===picks.length&&picks.every(id=>teamPicks(i).some(pk=>pk.id===id))
 if(a===b||!valid(a,outUids,outP,outPickIds)||!valid(b,inUids,inP,inPickIds))return 'Ativos inválidos, repetidos ou de outra franquia.'
 let lenA=s.rosters[a].length-outP.length+inP.length,lenB=s.rosters[b].length-inP.length+outP.length
 if(lenA<10||lenA>18)return 'Seu elenco ficaria com '+lenA+' atletas (limite 10–18).'
 if(lenB<10||lenB>18)return nameOf(b)+' ficaria com '+lenB+' atletas (limite 10–18).'
 let salOut=outP.reduce((n,p)=>n+p.salary,0),salIn=inP.reduce((n,p)=>n+p.salary,0),d=salIn-salOut
 if(s.penalties?.[a]?.noSalaryAdd&&d>0)return 'Punição acima do Apron: proibido elevar a folha em trocas nesta temporada.'
 if(s.penalties?.[b]?.noSalaryAdd&&d<0)return nameOf(b)+' não pode aumentar a folha por punição do Apron.'
 let match=Math.abs(d)<=5+Math.min(salOut,salIn)*.25
 if(d>0&&payroll(a)+d>effectiveHardLimit(a))return 'Sua folha ultrapassaria o limite máximo ('+money(effectiveHardLimit(a))+').'
 if(d<0&&payroll(b)-d>effectiveHardLimit(b))return nameOf(b)+' ultrapassaria o limite máximo ('+money(effectiveHardLimit(b))+').'
 if(!match&&d>0&&payroll(a)+d>APRON)return 'Acima de '+money(APRON)+' a troca exige compensação salarial (125% + US$ 5 mi).'
 if(!match&&d<0&&payroll(b)-d>APRON)return nameOf(b)+' ultrapassaria '+money(APRON)+' sem compensação salarial.'
 const plan=strategy(b,ranking),weight=plan==='Reconstrução'?1.4:plan==='Título'?.75:plan==='Desenvolvimento'?1.2:1
 let parsePk=id=>{let [y,rd,orig]=id.split('-').map(Number);return weight*pickValue(y,rd,orig,ranking)}
 const need=p=>Math.min(4,Math.max(0,p.rating-(s.rosters[b][p.position]?.rating??p.rating))*.35)
 let vOut=outP.reduce((n,p)=>n+fitValue(p,plan)+need(p),0)+outPickIds.reduce((n,id)=>n+parsePk(id),0)
 let vIn=inP.reduce((n,p)=>n+fitValue(p,plan)-(s.requests[p.uid]?5:0),0)+inPickIds.reduce((n,id)=>n+parsePk(id),0)
 if(vOut+.5<vIn)return 'A franquia exige mais valor (falta ~'+(vIn-vOut).toFixed(1)+').'
 return ''
}
function executeTrade(a,b,outUids,inUids,outPickIds,inPickIds,isAI=false){
 let outP=outUids.map(u=>{let idx=s.rosters[a].findIndex(p=>p.uid===u);if(idx<0)return null;let p=s.rosters[a][idx];p.position??=idx%5;return s.rosters[a].splice(idx,1)[0]}).filter(Boolean)
 let inP=inUids.map(u=>{let idx=s.rosters[b].findIndex(p=>p.uid===u);if(idx<0)return null;let p=s.rosters[b][idx];p.position??=idx%5;return s.rosters[b].splice(idx,1)[0]}).filter(Boolean)
 outP.forEach(p=>{p.lock=s.year;p.tenure=0;delete s.requests[p.uid];s.rosters[b].push(p)})
 inP.forEach(p=>{p.lock=s.year;p.tenure=0;delete s.requests[p.uid];s.rosters[a].push(p)})
 outPickIds.forEach(id=>{let [y,rd,orig]=id.split('-').map(Number);if(s.picks[y]?.[rd])s.picks[y][rd][orig]=b})
 inPickIds.forEach(id=>{let [y,rd,orig]=id.split('-').map(Number);if(s.picks[y]?.[rd])s.picks[y][rd][orig]=a})
 s.tradesUsed??={};s.tradesUsed[a]=(s.tradesUsed[a]||0)+1;s.tradesUsed[b]=(s.tradesUsed[b]||0)+1
 normalizeRoster(a);normalizeRoster(b)
 let fmtPk=id=>{let [y,rd,orig]=id.split('-').map(Number);return `Esc.${rd+1}R ${2026+y}(${abbr(orig)})`}
 let left=[...outP.map(p=>p.name),...outPickIds.map(fmtPk)].join(' + ')||'—'
 let right=[...inP.map(p=>p.name),...inPickIds.map(fmtPk)].join(' + ')||'—'
 let msg=`Troca ${abbr(a)} ↔ ${abbr(b)}: ${abbr(a)} envia [${left}] por [${right}].`
 if(!isAI||a===s.id||b===s.id){message=dateLabel()+' · '+msg;s.moves.unshift(message)}
 addNews(isAI?'TROCA IA':'TROCA',msg,a===s.id||b===s.id?s.id:b)
 if(outP.some(p=>p.rating>=86)||inP.some(p=>p.rating>=86))bumpRivalry(a,b,1)
}
function aiTrades(){
 let n=s.games.length
 if(!windowOpen()||![.38,.68,.95].map(v=>Math.round(deadline()*v)).includes(n))return
 let st=standings(),sellers=st.filter(t=>t.i!==s.id&&(['Reconstrução','Financeira','Desenvolvimento'].includes(strategy(t.i,st))||s.rosters[t.i].some(p=>s.requests[p.uid]))).map(t=>t.i)
 let buyers=st.filter(t=>t.i!==s.id&&strategy(t.i,st)==='Título').map(t=>t.i)
 let done=0
 for(let sel of sellers){
  if(done>=2||!buyers.length)break
  let buy=buyers[done%buyers.length]
  let sp=s.rosters[sel].filter(p=>!p.out&&p.lock!==s.year&&(s.requests[p.uid]||(p.age>=25&&p.rating>=78&&state(sel,p)!=='Protegido'))).sort((a,b)=>b.rating-a.rating)[0]
  let bp=s.rosters[buy].filter(p=>!p.out&&p.lock!==s.year&&state(buy,p)==='Disponível'&&p.age<=27).sort((a,b)=>a.rating-b.rating)[0]
  if(!sp||!bp)continue
  const gain=fitValue(sp,'Título')-fitValue(bp,'Título')
  if(gain<=0)continue
  const picks=teamPicks(buy).map(pk=>({id:pk.id,cost:pickValue(pk.y,pk.rd,pk.orig,st)*.75}))
   .filter(pk=>pk.cost<=gain).sort((a,b)=>a.cost-b.cost)
  for(const draft of [[],...picks.map(pk=>[pk.id])]){
   if(evalTrade(buy,sel,[bp.uid],[sp.uid],draft,[],st))continue
   executeTrade(buy,sel,[bp.uid],[sp.uid],draft,[],true)
   done++;break
  }
 }
}
function evaluateDeal(i,k,j){
 let free=i===-1,a=player(s.id,j),b=free?s.free[k]:player(i,k)
 if(!b||i===s.id||j%5!==(free?b.position:role(k,b)))return 'Seleção inválida.'
 if(free?s.post||s.games.length>=limit():!windowOpen())return 'Mercado encerrado.'
 if(offer===2&&s.rosters[s.id].length>=18)return 'Elenco completo.'
 if((offer!==2&&a.out)||b.out)return 'Aguarde a recuperação do jogador lesionado.'
 if(offer!==2&&a.lock===s.year)return 'O atleta contratado nesta temporada está bloqueado.'
 let bid=free?(target?.bid??b.salary):b.salary,term=target?.term??b.years; if(free&&(!Number.isInteger(bid)||bid<salaryRange(b)[0]||bid>salaryRange(b)[1]||![1,2,3,4].includes(term)||bid<b.salary+Math.max(-2,b.years-term)))return 'O agente recusou. Ajuste o salário ou ofereça mais anos.';let d=bid-(offer===2?0:a.salary)
 if(target?.option&&term<2)return 'Opções exigem ao menos dois anos.'
 if(bid<(rivalOffers(b)[0]?.bid??0))return 'Cubra a melhor oferta rival.'
 const nextBill=payroll(s.id)+d,maxCap=effectiveHardLimit(s.id)
 if(nextBill>maxCap)return 'Sua folha ultrapassaria o limite rígido ('+money(maxCap)+').'
 if(s.penalties?.[s.id]?.noSalaryAdd&&nextBill>Math.max(CAP,payroll(s.id))&&bid>salaryRange(b)[0])return 'Punição acima do Apron: acima do teto só é permitido contrato mínimo ('+money(salaryRange(b)[0])+').'
 return ''
}
function deal(){
 if(!target)return
 let {i,k,uid}=target,j=s.free[k]?.position+5*(offer===2?0:offer),b=s.free[k],a=player(s.id,j)
 if(!b||b.uid!==uid||evaluateDeal(i,k,j))return
 const vacant=offer===2
 if(!confirm((vacant?'Contratar ':'Dispensar '+a.name+' e contratar ')+b.name+' por '+money(target.bid)+' por '+target.term+' ano(s)?'))return
 if(vacant){
  s.free.splice(k,1)
  s.rosters[s.id].push(b)
 }else{
  s.free[k]={...a,position:j%5,salary:ask(a),years:2,lastTeam:s.id};delete s.free[k].extended;delete s.free[k].option;delete s.free[k].keepOption
  s.rosters[s.id][j]=b;delete s.requests[a.uid]
 }
 b.option=target.option||null;delete b.keepOption;delete b.extended; b.lock=s.year;b.tenure=0;b.salary=target.bid;b.years=target.term
 delete s.requests[b.uid]
 message=dateLabel()+' · Contratação de '+b.name+(vacant?'.':' e dispensa de '+a.name+'.')
 s.moves.unshift(message);addNews('FREE AGENCY',`${nameOf(s.id)} contratou ${b.name} (${b.rating} GER).`,s.id);target=null;persist();render()
}
function choose(i,k){
 let p=i===-1?s.free[k]:player(i,k)
 if(i!==-1){
 if(!windowOpen()||p.out||['Protegido','Recém-contratado'].includes(state(i,p)))return
  target=null;tradeBox={opp:i,outP:[],inP:[p.uid],outPicks:[],inPicks:[]};message='';render()
  document.getElementById('negotiation')?.scrollIntoView?.({block:'start'});return
 }
 target={i,k,uid:p.uid,bid:Math.max(salaryRange(p)[0],p.salary,rivalOffers(p)[0]?.bid??0),term:p.years,option:""};tradeBox=null;offer=s.rosters[s.id].length<18?2:0;message='';render()
 document.getElementById('negotiation')?.scrollIntoView?.({block:'center'})
}
function confirmTrade(){
 if(!tradeBox)return
 let {opp,outP,inP,outPicks,inPicks}=tradeBox
 let err=evalTrade(s.id,opp,outP,inP,outPicks,inPicks)
 if(err){message=err;render();return}
 if(!confirm('Confirmar troca múltipla com '+nameOf(opp)+'?'))return
 executeTrade(s.id,opp,outP,inP,outPicks,inPicks,false)
 const origin=s.inbox?.find(m=>m.id===tradeBox.mailId)
 if(origin)origin.status=JSON.stringify(origin.offer)===JSON.stringify({opp,outP,inP,outPicks,inPicks})?'Aceita':'Renegociada'
 tradeBox=null;finderUid=null;persist();render()
}
function negotiation(){
 if(tradeBox){
  let {opp,outP,inP,outPicks,inPicks}=tradeBox
  let err=evalTrade(s.id,opp,outP,inP,outPicks,inPicks)
  let mySal=outP.reduce((n,u)=>n+(s.rosters[s.id].find(p=>p.uid===u)?.salary||0),0)
  let oppSal=inP.reduce((n,u)=>n+(s.rosters[opp].find(p=>p.uid===u)?.salary||0),0)
  let fmtPk=pk=>`${2026+pk.y} · ${pk.rd+1}ª Rd (${abbr(pk.orig)})`
  let chip=(label,key,val)=>`<span class="chip">${label}<button onclick="toggleTradeItem('${key}',${typeof val==='number'?val:`'${val}'`})">×</button></span>`
  let outChips=[...outP.map(u=>chip(s.rosters[s.id].find(p=>p.uid===u)?.name,'outP',u)),...outPicks.map(id=>{let [y,rd,orig]=id.split('-').map(Number);return chip(`Esc.${rd+1}R ${2026+y}(${abbr(orig)})`,'outPicks',id)})].join('')||'<small>Nada selecionado</small>'
  let inChips=[...inP.map(u=>chip(s.rosters[opp].find(p=>p.uid===u)?.name,'inP',u)),...inPicks.map(id=>{let [y,rd,orig]=id.split('-').map(Number);return chip(`Esc.${rd+1}R ${2026+y}(${abbr(orig)})`,'inPicks',id)})].join('')||'<small>Nada selecionado</small>'
  return `<section id="negotiation" style="border-color:var(--ink)"><div class="row"><h2>Negociador de Trocas · ${nameOf(opp)} · ${strategy(opp)}</h2><button onclick="tradeBox=null;render()">Fechar</button></div>
  <p>Até 3 atletas e 2 escolhas por lado. A sugestão preserva sua seleção e não inclui suas estrelas automaticamente.</p>
  <div class="trade-box projections">${[[s.id,oppSal-mySal,inP.length-outP.length],[opp,mySal-oppSal,outP.length-inP.length]].map(([i,d,n])=>`<div>${badge(i)} <span><b>${abbr(i)} · ${s.rosters[i].length+n} atletas</b><br>Folha ${money(payroll(i))} → ${money(+(payroll(i)+d).toFixed(2))}</span></div>`).join('')}</div>
  <div class="trade-box"><div><small>PACOTE ENVIADO</small><div>${outChips}</div></div><div><small>PACOTE RECEBIDO</small><div>${inChips}</div></div></div>
  <div class="trade-box">
   <div><strong>Você envia (${abbr(s.id)}) · ${money(mySal)}</strong><div class="pick-list">
    ${s.rosters[s.id].map((p,k)=>`<div><label><input type="checkbox" ${outP.includes(p.uid)?'checked':''} ${p.out||p.lock===s.year?'disabled':''} onchange="toggleTradeItem('outP',${p.uid})"> ${p.name} (${pos[role(k,p)]} · ${p.rating} · ${money(p.salary)})</label></div>`).join('')}
    <hr style="border-color:#293341">${teamPicks(s.id).map(pk=>`<div><label><input type="checkbox" ${outPicks.includes(pk.id)?'checked':''} onchange="toggleTradeItem('outPicks','${pk.id}')"> ${fmtPk(pk)}</label></div>`).join('')}
   </div></div>
   <div><strong>Você recebe (${abbr(opp)}) · ${money(oppSal)}</strong><div class="pick-list">
    ${s.rosters[opp].map((p,k)=>{let st=state(opp,p),blk=p.out||['Protegido','Recém-contratado'].includes(st);return `<div><label><input type="checkbox" ${inP.includes(p.uid)?'checked':''} ${blk?'disabled':''} onchange="toggleTradeItem('inP',${p.uid})"> ${p.name} (${pos[role(k,p)]} · ${p.rating} · ${money(p.salary)}) ${blk?'<small>['+(p.out?'Lesionado':st)+']</small>':''}</label></div>`}).join('')}
    <hr style="border-color:#293341">${teamPicks(opp).map(pk=>`<div><label><input type="checkbox" ${inPicks.includes(pk.id)?'checked':''} onchange="toggleTradeItem('inPicks','${pk.id}')"> ${fmtPk(pk)}</label></div>`).join('')}
   </div></div>
  </div>
  <p>Folha pós-troca: ${abbr(s.id)} ${money(payroll(s.id)+oppSal-mySal)} · ${abbr(opp)} ${money(payroll(opp)+mySal-oppSal)}</p>
  <div class="trade-status ${err?'err':'ok'}" aria-live="polite"><b>${err||'A diretoria aceita a proposta.'}</b> ${err?'<button onclick="suggestDeal()">Sugerir pacote</button>':`<button class="cta" onclick="confirmTrade()">Concluir troca</button>`}</div>
  ${tradeBox.note?`<p role="status">${tradeBox.note}</p>`:''}</section>`
 }
 if(!target)return ''
 let {i,k}=target,free=i===-1,b=s.free[k],q=b.position,j=q+5*(offer===2?0:offer),a=player(s.id,j)
 let reason=evaluateDeal(i,k,j),d=target.bid-(offer===2?0:a.salary)
 return `<section id="negotiation" style="border-color:var(--ink)"><div class="row"><h2>${b.name} · ${b.rating} GER</h2><button onclick="target=null;render()">Cancelar</button></div>
 <p>Agente livre · ${money(b.salary)}/ano · ${b.years} ano(s) · ${b.age} anos</p>${contractControls()}
 <p>Faixa anual · ${salaryRange(b).map(money).join(" a ")} · Propostas rivais: ${rivalOffers(b).slice(0,3).map(o=>abbr(o.i)+" "+money(o.bid)).join(" · ")||"nenhuma"}</p>Vaga no elenco <select aria-label="Atleta de saída" onchange="offer=+this.value;render()">${s.rosters[s.id].length<18?`<option value="2" ${offer===2?"selected":""}>Sem dispensa</option>`:""}${[0,1].map(n=>{let p=player(s.id,q+5*n);return `<option value="${n}" ${offer===n?'selected':''}>${p.name} · ${p.rating} GER · ${money(p.salary)}</option>`}).join('')}</select>
 <p>Sua folha após a operação · ${money(payroll(s.id)+d)}</p>
 <b>${reason||'Condições aceitas'}</b> ${reason?'':`<button class="cta" onclick="deal()">Confirmar contratação</button>`}</section>`
}
function deadlineText(){
 return windowOpen()?(deadline()===s.games.length?'Último dia de trocas':'Trocas abertas · restam '+(deadline()-s.games.length)+' rodadas até o prazo'):'Trocas encerradas'
}
function exchange(){
 let free=tab===4,items=[]
 if(free)s.free.forEach((p,k)=>items.push({p,k,i:-1,status:!s.games.length&&p.rating>=82?rivalOffers(p).length+' propostas':'Livre',q:p.position}))
 else for(let i of ids)if(i!==s.id&&(club<0||i===club))s.rosters[i].forEach((p,k)=>{
 let status=state(i,p)
 if([status==='Disponível',star(i,p)&&['Estrela negociável','Pediu troca'].includes(status),status==='Pediu troca',['Protegido','Recém-contratado'].includes(status)][tab])items.push({p,k,i,status,q:role(k,p)})
 })
 const f=marketFilters
 const clean=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 items=items.filter(({p,q})=>(position<0||q===position)&&clean(p.name).includes(clean(f.search||''))&&(!f.age||p.age<=+f.age)&&(!f.rating||p.rating>=+f.rating)&&(!f.salary||p.salary<=+f.salary)).sort((a,b)=>b.p.rating-a.p.rating)
 let options=(list,v)=>list.map(([id,label])=>`<option value="${id}" ${v===id?'selected':''}>${label}</option>`).join('')
 return `<section class="hero" style="--color:#${colors[s.id]}"><small>${dateLabel()} · PRAZO 11/02/${2026+s.year}</small><h2>${deadlineText()}</h2><p>Folha ${money(payroll(s.id))} · Teto ${money(CAP)} · Trocas múltiplas com escolhas de Draft e contratações livres acima do teto sujeitas a punição na próxima temporada.</p>${capMeter(payroll(s.id))}${penaltyBanner(s.id)}</section>
 <nav>${['Disponíveis','Estrelas abertas','Pedidos de troca','Bloqueados','Free Agency','Trade Finder'].map((v,n)=>`<button class="${tab===n?'active':''}" onclick="tab=${n};target=null;tradeBox=null;message='';render()">${v}</button>`).join('')}</nav>
 ${message?'<p>'+message+'</p>':''}
 ${tradeBox?negotiation():tab===5?finderView():`${negotiation()}
 ${tradeBox?'':`<form class="marketSearch" onsubmit="event.preventDefault();filterMarket(this)">
 <label>Jogador<input name="search" type="search" placeholder="Buscar por nome" value="${(f.search||'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')}"></label>
 <label>GER mínimo<input name="rating" type="number" min="0" max="100" value="${f.rating||''}"></label>
 <label>Idade máxima<input name="age" type="number" min="1" value="${f.age||''}"></label>
 <label>Salário máximo (US$ mi)<input name="salary" type="number" min="0" step="any" value="${f.salary||''}"></label>
 <button class="cta">Buscar</button><button type="button" onclick="marketFilters={};club=position=-1;render()">Limpar filtros</button></form>`}
 <section><div class="row"><strong>${items.length} atletas</strong>${free?'':`<select aria-label="Equipe" onchange="club=+this.value;target=null;render()">${options([[-1,'Todas as equipes'],...ids.filter(i=>i!==s.id).map(i=>[i,nameOf(i)])],club)}</select>`}
 <select aria-label="Posição" onchange="position=+this.value;target=null;render()">${options([[-1,'Todas as posições'],...pos.map((p,k)=>[k,p])],position)}</select></div>
 <p>${['Monte pacotes com até 3 atletas e 2 escolhas de Draft de cada franquia.','Estrelas disponíveis em fim de contrato ou por solicitação própria.','Campanhas ruins podem levar estrelas protegidas a pedir saída.','Atletas protegidos ou recém-contratados não podem ser trocados.','Para entrar na rotação de dez atletas, a contratação exige dispensar um atleta da mesma posição.'][tab]}</p>
 ${items.length?table(['Time','Atleta','Pos.','GER','Idade','Salário','Anos','Situação',''],items.map(({p,k,i,status,q})=>`<tr><td>${free?'FA':abbr(i)}</td><td>${p.name}</td><td><span class="pos-tag pos-${q}">${pos[q]}</span></td><td><b>${p.rating}</b></td><td>${p.age}</td><td>${money(p.salary)}</td><td>${p.years}</td><td>${status}${s.requests[p.uid]?'<br><small>'+s.requests[p.uid]+'</small>':''}</td><td>${!free&&p.out?'Lesionado':tab===3?'Sem propostas':(free?!s.post&&s.games.length<limit():windowOpen())?`<button onclick="choose(${i},${k})">${free?'Contratar':'Negociar'}</button>`:'Encerrado'}</td></tr>`)):'Nenhum atleta nesta seleção.'}</section>`}`
}

let finderUid=null
const planGoals={'Título':'Reforço imediato','Reconstrução':'Jovens e escolhas','Desenvolvimento':'Jovens com contrato longo','Financeira':'Redução da folha','Competitiva':'Melhorar a rotação'}
function openFinder(k){
 const p=s.rosters[s.id][k]
 if(!windowOpen()||!p||p.out||p.lock===s.year)return
 page=7;tab=5;target=tradeBox=null;message='';finderUid=p.uid;render()
}
function findTrades(uid){
 const me=s.id,p=s.rosters[me].find(x=>x.uid===uid)
 if(!windowOpen()||!p||p.out||p.lock===s.year)return []
 const ranking=standings(),myPlan=strategy(me,ranking),offers=[]
 for(const opp of ids){
  if(opp===me)continue
  const plan=strategy(opp,ranking)
  const picks=teamPicks(opp).map(pk=>({...pk,worth:pickValue(pk.y,pk.rd,pk.orig,ranking)})).sort((a,b)=>b.worth-a.worth)
  let best
  for(const q of s.rosters[opp]){
   if(q.out||['Protegido','Recém-contratado'].includes(state(opp,q)))continue
   if(evalTrade(me,opp,[uid],[q.uid],[],[],ranking))continue
   const pick=picks.find(pk=>!evalTrade(me,opp,[uid],[q.uid],[],[pk.id],ranking))
   const score=fitValue(q,myPlan)+(pick?.worth||0)
   if(!best||score>best.score)best={opp,plan,q,pick,score,delta:q.salary-p.salary}
  }
  if(best)offers.push(best)
 }
 return offers.sort((a,b)=>b.score-a.score||a.delta-b.delta)
}
function reviewFinder(opp,uid,pick){
 const box={opp,outP:[finderUid],inP:[uid],outPicks:[],inPicks:pick?[pick]:[]}
 const err=evalTrade(s.id,opp,box.outP,box.inP,[],box.inPicks)
 if(err){message=err;render();return}
 tradeBox=box;message='';render()
}
function finderView(){
 if(!windowOpen())return '<section>Janela encerrada. A busca volta na próxima temporada.</section>'
 const roster=s.rosters[s.id],p=roster.find(x=>x.uid===finderUid)
 const offers=p?findTrades(p.uid):[]
 return `<section class="finder"><div class="row"><h2>Trade Finder</h2><span>Seu plano · ${strategy(s.id)}</span></div>
 <p>Escolha um atleta para consultar as outras 29 franquias. A busca mostra a melhor opção de cada equipe para seu plano, com até uma escolha de Draft. Você pode ajustar a proposta antes de confirmar.</p>
 <select aria-label="Atleta oferecido" onchange="if(this.value===''){finderUid=null;render()}else openFinder(+this.value)"><option value="">Escolher atleta</option>${roster.map((x,k)=>`<option value="${k}" ${x.uid===finderUid?'selected':''} ${x.out||x.lock===s.year?'disabled':''}>${x.name} · ${x.rating} GER · ${money(x.salary)}${x.out?' · Lesionado':x.lock===s.year?' · Bloqueado':''}</option>`).join('')}</select>
 ${p?`<h3>${offers.length} opções por ${p.name}</h3>${offers.length?'':'Nenhum pacote compatível com os limites atuais.'}`:''}
 <div class="finderGrid">${offers.map(({opp,q,plan,pick,delta})=>`<article style="--team:#${colors[opp]}"><div class="row">${badge(opp)}<strong>${nameOf(opp)}</strong></div><small>${plan} · ${planGoals[plan]}</small>
 <h3>${q.name} · ${q.rating} GER</h3>
 <div>${pos[role(s.rosters[opp].indexOf(q),q)]} · ${q.age} anos · ${money(q.salary)} / ano</div>
 <div>${pick?' + '+(pick.rd+1)+'ª rodada de '+(2026+pick.y)+' · '+abbr(pick.orig):'Sem escolha de Draft'}</div>
 <div>Sua folha ${delta>0?'+':''}${+delta.toFixed(2)} mi → ${money(+(payroll(s.id)+delta).toFixed(2))}</div>
 <button onclick="reviewFinder(${opp},${q.uid},'${pick?.id||''}')">Revisar proposta →</button></article>`).join('')}</div></section>`
}
