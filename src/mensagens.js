let mailFilter='Todas'
function sendMail(type,title,body,extra={}){
 s.inbox??=[]
 s.inbox.unshift({id:s.mailId=(s.mailId||0)+1,type,title,body,year:s.year,date:dateLabel(),read:false,...extra})
 s.inbox.length=Math.min(60,s.inbox.length)
}
function offerStatus(m){
 if(m.status)return m.status
 if(m.year!==s.year||!windowOpen()||s.games.length>m.until)return 'Expirada'
 const b=m.offer
 return evalTrade(s.id,b.opp,b.outP,b.inP,b.outPicks,b.inPicks)?'Indisponível':'Aberta'
}
function roundMail(){
 const r=s.games.length,team=s.rosters[s.id]
 if(s.mailRound===s.year+'-'+r)return false
 developRound();boardRound()
 s.mailRound=s.year+'-'+r
 if(r===1){
  const w=standings().find(t=>t.i===s.id).w
  sendMail('Diretoria',r===1?'Início da temporada':w/r<.5?'Precisamos reagir':'Balanço da campanha',
   'Campanha de '+w+' vitórias e '+(r-w)+' derrotas. '+(w/r<.5?'Revise a rotação e a cobertura defensiva.':'Mantenha o ritmo e monitore o desgaste.'),{page:1})
 }
 if(r%5===0){
  const p=team.filter(p=>!p.out&&p.morale<60).sort((a,b)=>a.morale-b.morale)[0]
  if(p){
   const k=team.indexOf(p),mins=k>=10?0:k<5?minutes(s.id,k):48-minutes(s.id,k-5)
   sendMail('Elenco',p.name,mins<15?'Quero mais espaço. Minha previsão é de '+mins+' minutos por jogo.':'Estou preocupado com a fase da equipe. Moral em '+Math.round(p.morale)+' de 100.',{page:k>=10?9:1})
  }
 }
 if(!windowOpen())return false
 if(r===deadline())sendMail('Mercado','Última oportunidade','A janela fecha ao avançar a próxima rodada.',{page:7})
 if(r%7===2){
  const i=ids.filter(i=>i!==s.id)[(r+s.year)%29]
  const p=s.rosters[i].filter(x=>!x.out&&['Disponível','Estrela negociável','Pediu troca'].includes(state(i,x))).sort((a,b)=>b.rating-a.rating)[0]
  if(p)sendMail('Rumores',nameOf(i)+' · '+strategy(i),p.name+' pode entrar em negociações. A prioridade é '+planGoals[strategy(i)].toLowerCase()+'.',{page:7,club:i,uid:p.uid})
 }
 if(r%9!==3||r>=deadline())return false
 const eligible=team.filter(p=>!p.out&&p.lock!==s.year&&(!star(s.id,p)||s.requests[p.uid])).sort((a,b)=>b.rating-a.rating)
 if(!eligible.length)return false
 const p=eligible[Math.floor(r/9)%Math.min(4,eligible.length)]
 const offers=findTrades(p.uid)
 if(!offers.length)return false
 const {opp,q,pick}=offers[(s.year+r)%Math.min(3,offers.length)]
 sendMail('Propostas',nameOf(opp), 'Receba '+q.name+(pick?' e uma escolha de '+(pick.rd+1)+'ª rodada de '+(2026+pick.y)+' ('+abbr(pick.orig)+')':'')+' por '+p.name+'.',
 {until:Math.min(deadline(),r+4),offer:{opp,outP:[p.uid],inP:[q.uid],outPicks:[],inPicks:pick?[pick.id]:[]}})
 return true
}
function mailAction(id,action){
 const m=s.inbox.find(x=>x.id===id)
 if(!m)return
 m.read=true
 if(m.offer&&offerStatus(m)==='Aberta'){
  if(action==='reject')m.status='Recusada'
  if(action==='review'){
   tradeBox={...JSON.parse(JSON.stringify(m.offer)),mailId:id}
   target=null;tab=0;club=m.offer.opp;position=-1;marketFilters={};message='';page=7
  }
 }else if(action==='go'&&m.page!=null){
  page=m.page;viewTeam=-1;rookiesOnly=false;rosterPos=-1
  if(page===7){
   target=tradeBox=null;message='';club=m.club??-1;position=-1;marketFilters={};tab=0
   const p=s.rosters[club]?.find(x=>x.uid===m.uid)
   if(p)tab=({'Pediu troca':2,'Estrela negociável':1,'Protegido':3,'Recém-contratado':3})[state(club,p)]??0
  }
 }
 persist();render()
}
function inboxView(){
 const list=(s.inbox||[]).filter(m=>mailFilter==='Todas'||(mailFilter==='Não lidas'?!m.read:m.type===mailFilter))
 return `<section><div class="row"><h2>Central de mensagens</h2><button onclick="(s.inbox||[]).forEach(m=>m.read=true);persist();render()">Marcar todas como lidas</button></div>
 <nav>${['Todas','Não lidas','Propostas','Rumores','Diretoria','Elenco','Mercado'].map(v=>`<button class="${mailFilter===v?'active':''}" onclick="mailFilter='${v}';render()">${v}</button>`).join('')}</nav>
 ${list.map(m=>{
 const status=m.offer?offerStatus(m):''
 const button=(a,label)=>`<button onclick="mailAction(${m.id},'${a}')">${label}</button>`
 return `<article class="mailItem ${m.read?'':'unread'}"><small>${m.type} · ${m.date} ${m.read?'':'· Nova'}</small><h3>${m.title}</h3><p>${m.body}</p><div class="row">${status==='Aberta'?'Válida até a rodada '+m.until+button('review','Revisar proposta')+button('reject','Recusar'):status||button('go',m.page===12?'Abrir diretoria':m.page===7?'Ver mercado':m.page===9?'Ver elenco':'Ajustar rotação')}${m.read?'':button('read','Marcar como lida')}</div></article>`
 }).join('')||'<p>Nenhuma mensagem neste filtro.</p>'}</section>`
}
