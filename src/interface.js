function splits(pair,quarters){
 if(!quarters)return ''
 return table(['Equipe',...quarters.map((_,j)=>j<4?'Q'+(j+1):'PR'+(j-3)),'Total'],pair.map((i,n)=>'<tr><td>'+[abbr(i),...quarters.map(q=>q[n]),quarters.reduce((a,q)=>a+q[n],0)].join('</td><td>')+'</td></tr>'))
}
function statsView(){
 let logs=s.games.map((round,r)=>[fixture(r)[1]+' × '+fixture(r)[3],round.find(g=>g[3])?.[3],r]).filter(g=>g[1])
 let names=new Map(s.rosters[s.id].map(p=>[p.uid,p.name]))
 for(let [,box] of logs)box.forEach((v,k)=>names.set(v[4]??s.id*10+k,v[5]??base(s.id,k).name))
 let rows=Array.from(names,([uid,name])=>{
  let games=logs.map(g=>g[1].find((v,k)=>(v[4]??s.id*10+k)===uid)).filter(v=>v&&v[0]>0)
  return [name,games.length,...[0,1,2,3].map(j=>games.length?(games.reduce((v,g)=>v+g[j],0)/games.length).toFixed(1):'—')]
 })
 return '<section><h2>Médias da temporada regular</h2><p>Jogos registrados nesta versão · '+logs.length+'</p>'+table(['Atleta','Jogos','Min','Pontos','Rebotes','Assistências'],rows.sort((a,b)=>Number(b[3]||0)-Number(a[3]||0)).map(v=>'<tr><td>'+v.join('</td><td>')+'</td></tr>'))+'</section>'+logs.reverse().map(([title,box,r])=>'<section><details><summary>'+title+' · '+box.reduce((a,b)=>a+b[1],0)+' pontos da equipe</summary>'+splits(schedule[r].find(pair=>pair.includes(s.id)),s.games[r].find(g=>g[3])?.[4])+boxTable(box)+'</details></section>').join('')
}
function boxTable(box){return table(['Atleta','Min','PTS','REB','AST'],box.map((v,k)=>'<tr><td>'+(v[5]??base(s.id,k).name)+'</td><td>'+v.slice(0,4).join('</td><td>')+'</td></tr>'))}
function bracketView(p){
 if(p.rounds.length<3)return ''
 let mBox=m=>!m?`<div class="bk-match"><small>A definir</small></div>`:`<div class="bk-match ${[m.a,m.b].includes(s.id)?'mine':''}"><div class="bk-row ${m.win===m.a?'bk-win':''}"><span>${abbr(m.a)}</span><b>${m.x}</b></div><div class="bk-row ${m.win===m.b?'bk-win':''}"><span>${abbr(m.b)}</span><b>${m.y}</b></div></div>`
 let r2=p.rounds[2]||[],r3=p.rounds[3]||[],r4=p.rounds[4]||[],r5=p.rounds[5]||[]
 return `<section><h2>Chaveamento dos Playoffs</h2><div class="bracket">
  <div class="bk-col"><small>LESTE 1ª RD</small>${[0,1,2,3].map(k=>mBox(r2[k])).join('')}</div>
  <div class="bk-col"><small>SEMI LESTE</small>${[0,1].map(k=>mBox(r3[k])).join('')}</div>
  <div class="bk-col"><small>FINAL LESTE</small>${mBox(r4[0])}</div>
  <div class="bk-col"><small>FINAIS NBA</small>${mBox(r5[0])}</div>
  <div class="bk-col"><small>FINAL OESTE</small>${mBox(r4[1])}</div>
  <div class="bk-col"><small>SEMI OESTE</small>${[2,3].map(k=>mBox(r3[k])).join('')}</div>
  <div class="bk-col"><small>OESTE 1ª RD</small>${[4,5,6,7].map(k=>mBox(r2[k])).join('')}</div>
 </div></section>`
}
function postView(){
 let p=s.post
 if(!p)return s.games.length===limit()?'<button class="cta" onclick="advance()">Iniciar Play-In</button>':'<section><h2>Corrida pelos playoffs</h2><p>Os seis primeiros de cada conferência avançam. Do 7º ao 10º, as equipes disputam as duas últimas vagas no Play-In.</p>Faltam '+(limit()-s.games.length)+' rodadas.</section>'
 return '<section class="hero" style="--color:#'+colors[p.champ??s.id]+'">'+(p.champ!=null?'<small>CAMPEÃO DA LIGA</small><h1>'+nameOf(p.champ)+'</h1>':'<h2>'+stages[p.rounds.length-1]+'</h2><button class="cta" onclick="advance()">Simular próxima rodada ▶</button>')+'</section>'+bracketView(p)+p.rounds.map((list,d)=>'<section><h2>'+stages[d]+'</h2>'+list.map(m=>'<details class="'+([m.a,m.b].includes(s.id)?'mine':'')+'"><summary style="padding:14px;cursor:pointer">'+nameOf(m.a)+' <b>'+m.x+' × '+m.y+'</b> '+nameOf(m.b)+(m.win!=null?' · '+abbr(m.win)+' venceu':'')+'</summary>'+(m.log.map(([a,b,x,y,ot,box,quarters])=>'<p>'+abbr(a)+' '+x+' × '+y+' '+abbr(b)+(ot?' · PR':'')+'</p>'+(box?splits([a,b],quarters)+boxTable(box):'')).join('')||'Aguardando o primeiro jogo')+'</details>').join('')+'</section>').reverse().join('')
}

function standings(){
 let stats=ids.map(i=>({i,w:0,d:0}))
 s.games.forEach((round,r)=>round.forEach(([x,y],j)=>{let [a,b]=schedule[r][j];stats[x>y?a:b].w++;stats[a].d+=x-y;stats[b].d+=y-x}))
 return stats.sort((a,b)=>b.w-a.w||b.d-a.d||a.i-b.i)
}
const table=(cols,rows)=>'<table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>'
function fixture(r){
 let j=schedule[r].findIndex(pair=>pair.includes(s.id)),[a,b]=schedule[r][j],g=s.games[r]?.[j]
 return [r+1,nameOf(a),g?g[0]+' × '+g[1]+(g[2]?' (PR)':''):'×',nameOf(b),g?((g[0]>g[1])===(a===s.id)?'Vitória':'Derrota'):'—']
}
function render(){
 if(gmState().fired){
  app.innerHTML='<main class="jobGate">'+jobPanel()+'<button onclick="home()">Carreiras</button></main>';return
 }
 const menuX=document.querySelector?.(".trilho")?.scrollLeft||0
 if(s.live){
  const previous=document.querySelector?.('.live-wrap')
  const scrollTop=previous?.scrollTop||0
  const scrolls=Array.from(previous?.querySelectorAll('.live-scroll')||[],el=>el.scrollTop)
  const offsets=new Map(Array.from(previous?.querySelectorAll('.cp')||[],el=>[el.dataset.slot,[el.style.left,el.style.top]]))
  const stamp=s.live.q+'-'+s.live.remaining
  const changed=previous&&previous.dataset.tick!==stamp
  app.style.cssText="--primary:#"+colors[s.id]+";--ink:#"+accents[s.id]
  app.innerHTML=`<div class="tela-jogo"><div class="principal"><header class="topo">${badge(s.id)}<div class="nome"><strong>${nameOf(s.id)} · AO VIVO</strong><small>Temporada ${s.year} · ${s.post?'Pós-temporada':'Rodada '+(s.games.length+1)}</small></div><button onclick="leaveLive()">Salvar e sair</button></header><main class="conteudo live-wrap" data-tick="${stamp}">${liveView()}</main></div></div>`
  const main=document.querySelector?.('.live-wrap')
  if(main&&previous){
   main.scrollTop=scrollTop
   main.querySelectorAll('.live-scroll').forEach((el,i)=>{el.scrollTop=scrolls[i]||0})
   if(changed&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const duration=Math.min(680,liveSpeed*.86)
    main.querySelectorAll('.cp').forEach(el=>{
     const from=offsets.get(el.dataset.slot)
     if(from)el.animate([{left:from[0],top:from[1]},{left:el.style.left,top:el.style.top}],{duration:duration*.56,easing:'ease-in-out'})
    })
    const ball=main.querySelector('.game-ball')
    if(ball&&s.live.shot)ball.animate([{left:'var(--from-x)',top:'var(--from-y)'},{top:'12%',offset:.5},{left:'var(--rim)',top:'50%',transform:'translate(-50%,-50%)'}],{duration:duration*.44,delay:duration*.56,fill:'both'})
   }
  }
  return
 }
 let i=s.id,r=s.games.length,all=standings(),ranking=all.filter(t=>conf(t.i)===conf(i)),idx=ranking.findIndex(t=>t.i===i),w=ranking[idx].w
 app.style.cssText="--primary:#"+colors[i]+";--ink:#"+accents[i]
 const unread=(s.inbox||[]).filter(m=>!m.read).length
 let navBadges={12:s.gm.offers.length||'',11:unread||"",7:Object.keys(s.requests||{}).length||'',8:s.draft?'!':'',10:(s.allStar&&!s.allStar.done)?'★':''}
 let navItems=[['🏀','Central'],['📋','Rotação'],['📅','Jogos'],['🏆','Tabela'],['📊','Stats'],['🔥','Playoffs'],['💼','Gestão'],['🔄','Trocas'],['🎓','Draft'],['👥','Elencos'],['📰','Liga'],['mail','Mensagens'],['office','GM']]
 const sections=[6,12,11,10]
 const inOffice=sections.includes(page),activePage=inOffice?6:page
 const railBadges={...navBadges,6:unread+s.gm.offers.length||navBadges[10]}
 const officeNav=inOffice?'<nav class="officeNav" aria-label="Seções de gestão">'+sections.map(k=>
  `<button aria-current="${page===k?'page':'false'}" onclick="page=${k};render()">${icon(k)} ${k===6?'Finanças e contratos':navItems[k][1]}${navBadges[k]?'<b>'+navBadges[k]+'</b>':''}</button>`
 ).join('')+'</nav>':''
 let rail=`<nav class="trilho" aria-label="Menu da franquia">${navItems.slice(0,10).map(([ic,lb],k)=>`<button aria-current="${activePage===k?'page':'false'}" class="${activePage===k?'ativo':''}" onclick="target=null;tradeBox=null;viewTeam=-1;rookiesOnly=false;rosterPos=-1;rosterOrder='depth';page=${k};render()">${icon(k)}<span>${lb}</span>${railBadges[k]?`<span class="bolinha">${railBadges[k]}</span>`:''}</button>`).join('')}</nav>`
 let topCta=r<limit()?'<button class="cta" onclick="startLive()">Jogar ao vivo ▶</button>':(s.post&&matchup()?'<button class="cta" onclick="startLive()">Jogar ao vivo ▶</button>':'')
 let topbar=`<header class="topo">${badge(i)}<div class="nome"><strong>${nameOf(i)}</strong><small>Temporada ${s.year} · ${dateLabel()} · ${r}/${limit()} jogos</small></div><div class="info"><span><small>POSIÇÃO</small><b>${idx+1}º ${conf(i)}</b></span><span><small>FOLHA / TETO</small><b>${money(payroll(s.id))} / ${money(CAP)}</b></span><span><small>QUÍMICA</small><b>${chemistry(s.id)}%</b></span>${topCta}<button onclick="home()">Carreiras</button></div></header>`
 let body=''
 const highlight=spotlight
 spotlight=null
 if(page===0){
  let f=r<limit()?fixture(r):null
  let last5=s.games.slice(Math.max(0,r-5),r).map((_,idx)=>{let k=Math.max(0,r-5)+idx,res=fixture(k)[4];return `<span class="dot ${res==='Vitória'?'dot-w':'dot-l'}" title="Rodada ${k+1}: ${res}">${res==='Vitória'?'V':'D'}</span>`}).join('')
  body+=`<div class="lado centralGrid"><div class="cresce"><div class="hero"><small>${f?'RODADA '+(r+1)+' DE '+limit()+' · '+(f[1]===nameOf(i)?'EM CASA':'FORA'):'FIM DA FASE REGULAR'}</small>${f?duel(r):'<h1>'+w+' vitórias · '+(limit()-w)+' derrotas</h1>'}<div class="row"><span>${idx+1}º no ${conf(i)} · ${w} V ${r-w} D${last5?`<span class="form-dots">${last5}</span>`:''}</span><div class="row">${f?'<button class="cta" onclick="startLive()">▶ &nbsp; Jogar ao vivo</button><button onclick="play()">Simular rodada</button>':'<button onclick="page=5;render()">Ver pós-temporada</button>'}</div></div></div>`
  if(r<limit())body+=`<section class="row"><div class="row"><button onclick="play(7)">Simular 7 rodadas</button><button onclick="if(confirm(\'Avançar a simulação? Ela para em propostas, no prazo de trocas ou no All-Star.\'))play(82)">${r<deadline()?'Avançar até o prazo':'Concluir fase regular'}</button></div><small>${deadlineText()} · ${Object.keys(s.requests).length} pedidos</small></section>`
  if(s.allStar&&!s.allStar.done)body+=`<section class="row"><div><span class="pill">ALL-STAR WEEKEND</span> <small>Fim de Semana das Estrelas disponível!</small></div><button class="cta" onclick="page=10;ligaTab=1;render()">Abrir All-Star</button></section>`
  if(s.post?.champ!=null)body+=`<section class="row"><strong>Campeão · ${nameOf(s.post.champ)}${s.awards?.fmvp?' · Finals MVP: '+s.awards.fmvp.name:''}</strong><button class="cta" onclick="nextSeason()">Draft e próxima temporada →</button></section>`
  if(s.news?.length)body+=`<section><div class="row"><h3>Últimas da Liga</h3><button onclick="page=10;ligaTab=0;render()">Jornal completo</button></div>${s.news.slice(0,3).map(n=>`<div style="padding:4px 0;border-bottom:1px solid var(--linha)"><span class="pill">${n.tag}</span> <small>${n.date}</small> ${n.text}</div>`).join('')}</section>`
  body+=`</div><div class="cresce">${court()}</div></div>${frontOffice()}`
 }
 if(page===12)body+=officeView()
 if(page===11)body+=inboxView()
 if(page===0&&unread)body='<section class="row mailAlert"><strong>'+unread+' nova(s) · '+s.inbox.find(m=>!m.read).title+'</strong><button onclick="page=11;mailFilter=&quot;Todas&quot;;render()">Abrir mensagens</button></section>'+body
 if(page===7)body+=exchange()
 if(page===6)body+=financeView()+market()+renewalView()
 if(page===5&&s.post?.champ!=null)body+='<section class="row"><strong>Campeão · '+nameOf(s.post.champ)+(s.awards?.fmvp?' · Finals MVP: '+s.awards.fmvp.name:'')+'</strong><button class="cta" onclick="nextSeason()">Draft e próxima temporada →</button></section>'

 if(page===0&&s.history.length)body+='<section><h3>Histórico da carreira</h3>'+s.history.join('<br>')+'</section>'
 if(page===4)body+=(s.lastShots?shotReport(s.lastShots):"")+statsView()
 if(page===5)body+=(s.post&&matchup()?'<button class="cta" style="margin-bottom:8px" onclick="startLive()">Jogar ao vivo ▶</button>':'')+postView()
 if(page===0||page===2){
  let rows=schedule.slice(0,limit()).map((_,k)=>fixture(k))
  body+='<section><h3>'+(page?'Calendário':'Últimos resultados')+'</h3>'+(!page&&!r?'<p>Simule a primeira rodada para ver o placar.</p>':table(['Rodada','Mandante','Placar','Visitante','Resultado'],(page?rows:rows.slice(Math.max(0,r-5),r).reverse()).map(row=>'<tr><td>'+row.join('</td><td>')+'</td></tr>')))+'</section>'
 }
 if(page===8){createDraft();body+=draftView()}
 if(page===9)body+=rosterView()
 if(page===10)body+=ligaView()
 if(page===1){
  body+=tacticPanel()
  body+=`<div class="lado rotationLayout"><div class="cresce">${court()}</div><div class="cresce"><section><div class="row"><h3>Rotação · 240 min</h3><b>Força ${power(i,s).toFixed(1)}</b></div><p>Divida 48 min por posição. Quem jogar mais começa como titular. Lesões ajustam os minutos automaticamente.</p>`+table(['Pos.','Jogador A','GER','Min A','Jogador B','GER','Min B'],pos.map((p,k)=>{
  let a=player(i,k),b=player(i,k+5)
  return `<tr><td><span class="pos-tag pos-${k}">${p}</span></td><td>${a.name}</td><td><b>${a.rating}</b></td><td><select ${a.out||b.out?'disabled':''} aria-label="Minutos ${p}" onchange="s.minutes[${k}]=+this.value;persist();render()">${Array.from({length:49},(_,m)=>`<option ${minutes(i,k)===m?'selected':''}>${m}</option>`).join('')}</select></td><td>${b.name}</td><td><b>${b.rating}</b></td><td>${b.out?0:48-minutes(i,k)}</td></tr>`
  }))+`</section><section><div class="row"><span>Ritmo da equipe</span><select onchange="s.style=+this.value;persist();render()">${['Cadenciado','Equilibrado','Acelerado'].map((x,k)=>`<option value="${k-1}" ${s.style===k-1?'selected':''}>${x}</option>`).join('')}</select></div></section></div></div>`
 }
 if(page===3)body+=`<div class="grid2">${['Leste','Oeste'].map(c=>'<section><h3>Conferência '+c+'</h3>'+table(['#','Franquia','V','D','%','Saldo'],all.filter(t=>conf(t.i)===c).map((t,k)=>`<tr class="${t.i===i?'mine':''} ${k<6?'playoff':k<10?'playin':''}"><td>${k+1}</td><td>${badge(t.i)}${nameOf(t.i)}</td><td>${t.w}</td><td>${r-t.w}</td><td>${r?(t.w/r*100).toFixed(1)+'%':'—'}</td><td>${t.d>0?'+'+t.d:t.d}</td></tr>`))+'</section>').join('')}</div>`
 if(highlight)body=`<section class="spotlight" role="status"><small>${highlight.tag}</small><strong>${highlight.text}</strong></section>`+body
 body=body.replace('class="court"','class="court" data-team="'+abbr(i)+'"')
 app.innerHTML=`<div class="tela-jogo">${rail}<div class="principal" data-club="${abbr(i)}">${topbar}<main class="conteudo"><div class="sectionBar"><strong>${icon(activePage)} ${navItems[activePage][1]}</strong><span>${r<limit()?fixture(r).slice(1,4).join(" "):"Playoffs"}</span><button onclick="page=9;viewTeam=-1;rosterPos=-1;rookiesOnly=false;render()">Elenco</button><button onclick="page=1;render()">Rotação</button></div>${officeNav}${body}<footer>${warning||'Salvo localmente · Base NBA 2026–27'}</footer></main></div></div>`
 const menu=document.querySelector?.(".trilho");if(menu){menu.scrollLeft=menuX;menu.querySelector?.(".ativo")?.scrollIntoView?.({block:"nearest",inline:"nearest"})}
}


