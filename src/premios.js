function allStarRound(){return Math.round(limit()*44/82)}
function mvpCandidates(){
 let st=standings(),wins=Object.fromEntries(st.map(t=>[t.i,t.w])),list=[],minG=Math.max(1,Math.floor((s.games.length||1)*.5))
 ids.forEach(i=>s.rosters[i].slice(0,10).forEach((p,k)=>{
  let d=s.pStats?.[p.uid]
  if(!d||d[0]<minG)return
  let gp=d[0],ppg=d[2]/gp,rpg=d[3]/gp,apg=d[4]/gp,spg=d[5]/gp,bpg=d[6]/gp
  let score=ppg*1.1+rpg*.5+apg*.8+(spg+bpg)*.7+wins[i]*.32+(p.rating-75)*.35
  list.push({p,i,k,gp,ppg,rpg,apg,spg,bpg,score,mpg:d[1]/gp})
 }))
 return list.sort((a,b)=>b.score-a.score)
}
function computeAwards(){
 if(s.awards)return
 let cand=mvpCandidates()
 if(!cand.length)return
 let mvp=cand[0]
 let dpoy=[...cand].sort((a,b)=>((b.spg+b.bpg)*3.5+b.rpg*.4+attrs(b.p,role(b.k,b.p))[2]*.35)-((a.spg+a.bpg)*3.5+a.rpg*.4+attrs(a.p,role(a.k,a.p))[2]*.35))[0]
 let roy=cand.filter(c=>c.p.rookieYear===s.year).sort((a,b)=>b.score-a.score)[0]
 let sixth=cand.filter(c=>c.k>=5||c.mpg<25).sort((a,b)=>b.score-a.score)[0]
 let mip=[...cand].sort((a,b)=>((b.p.rating-(b.p.prevRating??b.p.rating))*4+b.ppg*.3)-((a.p.rating-(a.p.prevRating??a.p.rating))*4+a.ppg*.3))[0]
 let pickFive=(pool,used)=>pos.map((_,q)=>{let c=pool.find(x=>role(x.k,x.p)===q&&!used.has(x.p.uid))||pool.find(x=>!used.has(x.p.uid));if(c)used.add(c.p.uid);return c}).filter(Boolean)
 let used=new Set(),firstTeam=pickFive(cand,used),secondTeam=pickFive(cand,used)
 let pack=c=>c?{uid:c.p.uid,name:c.p.name,team:c.i,rating:c.p.rating,line:`${c.ppg.toFixed(1)} PTS · ${c.rpg.toFixed(1)} REB · ${c.apg.toFixed(1)} AST`}:null
 s.awards={mvp:pack(mvp),dpoy:pack(dpoy),roy:pack(roy),sixth:pack(sixth),mip:pack(mip),allNba:[firstTeam.map(pack),secondTeam.map(pack)]}
 if(s.records?.career?.[mvp.p.uid])s.records.career[mvp.p.uid].mvps++
 addNews('PREMIAÇÃO',`MVP da Temporada ${s.year}: ${mvp.p.name} (${abbr(mvp.i)}) — ${s.awards.mvp.line}!`,mvp.i)
}
function computeFinalsMVP(){
 if(!s.awards||s.awards.fmvp||s.post?.champ==null)return
 let c=s.post.champ,best=s.rosters[c].slice(0,10).sort((a,b)=>{
  let sa=s.pStats?.[a.uid],sb=s.pStats?.[b.uid]
  let va=a.rating+(sa?.[0]?sa[2]/sa[0]:0),vb=b.rating+(sb?.[0]?sb[2]/sb[0]:0)
  return vb-va
 })[0]
 if(best){
  s.awards.fmvp={uid:best.uid,name:best.name,team:c,rating:best.rating}
  if(s.records?.career?.[best.uid])s.records.career[best.uid].titles++
  s.rosters[c].forEach(p=>{if(s.records?.career?.[p.uid]&&p.uid!==best.uid)s.records.career[p.uid].titles++})
  addNews('FINAIS',`${nameOf(c)} é campeão! Finals MVP: ${best.name}.`,c)
 }
}
function initAllStar(){
 if(s.allStar)return
 let cand=mvpCandidates()
 let pickConf=isEast=>{
  let pool=cand.filter(c=>(c.i<15)===isEast),used=new Set(),starters=[]
  pos.forEach((_,q)=>{let c=pool.find(x=>role(x.k,x.p)===q&&!used.has(x.p.uid));if(c){used.add(c.p.uid);starters.push(c)}})
  let res=pool.filter(x=>!used.has(x.p.uid)).slice(0,10-starters.length)
  return [...starters,...res].map(c=>({uid:c.p.uid,name:c.p.name,team:c.i,pos:role(c.k,c.p),rating:c.p.rating,ppg:c.ppg.toFixed(1)}))
 }
 let east=pickConf(true),west=pickConf(false)
 let threes=[...cand].sort((a,b)=>attrs(b.p,role(b.k,b.p))[0]-attrs(a.p,role(a.k,a.p))[0]).slice(0,6).map(c=>({name:c.p.name,team:c.i,skill:attrs(c.p,role(c.k,c.p))[0]}))
 let dunks=[...cand].filter(c=>c.p.age<=28).sort((a,b)=>attrs(b.p,role(b.k,b.p))[4]-attrs(a.p,role(a.k,a.p))[4]).slice(0,4).map(c=>({name:c.p.name,team:c.i,skill:attrs(c.p,role(c.k,c.p))[4]}))
 s.allStar={east,west,threes,dunks,done:false}
 addNews('ALL-STAR',`All-Star Weekend ${2026+s.year}: Leste e Oeste definidos!`,s.id)
}
function runAllStar(part){
 let a=s.allStar
 if(!a)return
 if(part==='3pt'&&!a.threeWin){
  let res=a.threes.map(x=>({...x,pts:Math.round(14+x.skill*.14+Math.random()*9)})).sort((u,v)=>v.pts-u.pts)
  a.threeWin=res[0];a.threeBoard=res
  addNews('ALL-STAR',`${res[0].name} (${abbr(res[0].team)}) venceu o Torneio de 3 Pontos com ${res[0].pts} pts!`,res[0].team)
 }else if(part==='dunk'&&!a.dunkWin){
  let res=a.dunks.map(x=>({...x,pts:(43+x.skill*.05+Math.random()*4).toFixed(1)})).sort((u,v)=>v.pts-u.pts)
  a.dunkWin=res[0];a.dunkBoard=res
  addNews('ALL-STAR',`${res[0].name} (${abbr(res[0].team)}) venceu o Torneio de Enterradas (${res[0].pts})!`,res[0].team)
 }else if(part==='game'&&!a.done){
  let eScore=128+Math.floor(Math.random()*28),wScore=128+Math.floor(Math.random()*28)
  if(eScore===wScore)eScore+=3
  let winTeam=eScore>wScore?a.east:a.west,mvp=winTeam[Math.floor(Math.random()*3)]
  let mvpPts=28+Math.floor(Math.random()*16)
  a.game={eScore,wScore,mvp:{...mvp,pts:mvpPts}};a.done=true
  ;[...a.east,...a.west].forEach(x=>{
   let p=s.rosters[x.team]?.find(pl=>pl.uid===x.uid)
   if(p)p.morale=Math.min(100,(p.morale??80)+5)
   if(s.records?.career?.[x.uid])s.records.career[x.uid].allStars++
  })
  addNews('ALL-STAR',`Jogo das Estrelas: Leste ${eScore} × ${wScore} Oeste · MVP: ${mvp.name} (${mvpPts} pts)!`,mvp.team)
 }
 persist();render()
}
let newsFilter='all',ligaTab=0
function ligaView(){
 let tabs=['Notícias','All-Star','Premiações','Recordes','Rivalidades']
 let nav=`<nav>${tabs.map((t,n)=>`<button class="${ligaTab===n?'active':''}" onclick="ligaTab=${n};render()">${t}</button>`).join('')}</nav>`
 if(ligaTab===0){
  let list=(s.news||[]).filter(n=>newsFilter==='all'||(newsFilter==='mine'&&n.team===s.id)||n.tag===newsFilter)
  return nav+`<div class="jornal"><div class="jornal-cab"><span>THE LEAGUE GAZETTE</span><small>TEMPORADA ${s.year} · ${dateLabel()}</small></div><div class="row" style="margin-bottom:8px"><small style="color:#58503f">FILTRO DE NOTÍCIAS</small><select style="background:#e3dac4;color:#26221e;border-color:#b5aa91" onchange="newsFilter=this.value;render()"><option value="all" ${newsFilter==='all'?'selected':''}>Todas</option><option value="mine" ${newsFilter==='mine'?'selected':''}>Minha franquia</option><option value="TROCA" ${newsFilter==='TROCA'?'selected':''}>Trocas</option><option value="TROCA IA" ${newsFilter==='TROCA IA'?'selected':''}>Trocas da IA</option><option value="PREMIAÇÃO" ${newsFilter==='PREMIAÇÃO'?'selected':''}>Premiações</option><option value="RECORDE" ${newsFilter==='RECORDE'?'selected':''}>Recordes</option></select></div>`+
  (list.length?list.map(n=>`<div class="news-item"><span class="pill">${n.tag}</span> <small style="color:#58503f">${n.date}</small><p>${n.text}</p></div>`).join(''):'<p>Nenhuma notícia registrada ainda nesta temporada.</p>')+'</div>'
 }
 if(ligaTab===1){
  let a=s.allStar
  if(!a)return nav+`<section><h2>All-Star Weekend</h2><p>O evento acontece na rodada ${allStarRound()} (faltam ${Math.max(0,allStarRound()-s.games.length)} rodadas).</p></section>`
  return nav+`<section class="hero" style="--color:#${colors[s.id]}"><small>ALL-STAR WEEKEND · ${2026+s.year}</small><h2>${a.done?`Leste ${a.game.eScore} × ${a.game.wScore} Oeste`:'Fim de semana das estrelas'}</h2>${a.done?`<p>MVP do Jogo das Estrelas: <b>${a.game.mvp.name}</b> (${abbr(a.game.mvp.team)}) · ${a.game.mvp.pts} pontos</p>`:`<div class="row"><button class="cta" onclick="runAllStar('game')">Simular Jogo das Estrelas</button><button onclick="runAllStar('3pt')" ${a.threeWin?'disabled':''}>Torneio de 3 Pontos</button><button onclick="runAllStar('dunk')" ${a.dunkWin?'disabled':''}>Torneio de Enterradas</button></div>`}</section>`+
  (a.threeWin||a.dunkWin?`<div class="grid2">${a.threeWin?`<section><h3>Torneio de 3 Pontos</h3><p>Campeão: <b>${a.threeWin.name}</b> (${abbr(a.threeWin.team)}) · ${a.threeWin.pts} pts</p></section>`:''}${a.dunkWin?`<section><h3>Torneio de Enterradas</h3><p>Campeão: <b>${a.dunkWin.name}</b> (${abbr(a.dunkWin.team)}) · ${a.dunkWin.pts}</p></section>`:''}</div>`:'')+
  `<div class="grid2"><section><h3>Conferência Leste</h3>${table(['Atleta','Time','Pos','GER','PPG'],a.east.map(x=>`<tr class="${x.team===s.id?'mine':''}"><td>${x.name}</td><td>${abbr(x.team)}</td><td>${pos[x.pos]}</td><td>${x.rating}</td><td>${x.ppg}</td></tr>`))}</section>
  <section><h3>Conferência Oeste</h3>${table(['Atleta','Time','Pos','GER','PPG'],a.west.map(x=>`<tr class="${x.team===s.id?'mine':''}"><td>${x.name}</td><td>${abbr(x.team)}</td><td>${pos[x.pos]}</td><td>${x.rating}</td><td>${x.ppg}</td></tr>`))}</section></div>`
 }
 if(ligaTab===2){
  let aw=s.awards,race=mvpCandidates().slice(0,5)
  let cardAw=(title,obj)=>obj?`<section><small>${title}</small><h3>${obj.name} (${abbr(obj.team)})</h3><p>${obj.line||'GER '+obj.rating}</p></section>`:''
  return nav+(aw?`<div class="grid2">${cardAw('MVP DA TEMPORADA',aw.mvp)}${cardAw('MVP DAS FINAIS',aw.fmvp)}${cardAw('DEFENSOR DO ANO (DPOY)',aw.dpoy)}${cardAw('NOVATO DO ANO (ROY)',aw.roy)}${cardAw('SEXTO HOMEM (6MOTY)',aw.sixth)}${cardAw('MAIS EVOLUÍDO (MIP)',aw.mip)}</div>
  <section><h2>Seleção da Liga (All-NBA)</h2><div class="grid2"><div><h3>1º Time</h3>${aw.allNba[0].map(x=>`<p>${x.name} (${abbr(x.team)}) · ${x.line}</p>`).join('')}</div><div><h3>2º Time</h3>${aw.allNba[1].map(x=>`<p>${x.name} (${abbr(x.team)}) · ${x.line}</p>`).join('')}</div></div></section>`:
  `<section><h2>Corrida pelo MVP</h2><p>Premiações oficiais serão entregues ao fim da fase regular.</p>${race.length?table(['#','Atleta','Time','PTS','REB','AST'],race.map((c,k)=>`<tr class="${c.i===s.id?'mine':''}"><td>${k+1}</td><td>${c.p.name}</td><td>${abbr(c.i)}</td><td>${c.ppg.toFixed(1)}</td><td>${c.rpg.toFixed(1)}</td><td>${c.apg.toFixed(1)}</td></tr>`)):'Simule algumas rodadas para acompanhar os favoritos.'}</section>`)
 }
 if(ligaTab===3){
  let g=s.records.game,car=Object.values(s.records.career).sort((a,b)=>b.pts-a.pts).slice(0,10)
  return nav+`<section><h2>Recordes em uma partida (Carreira)</h2><div class="grid2">
  <div><small>PONTOS</small><h3>${g.pts.v?`${g.pts.v} · ${g.pts.name} (${abbr(g.pts.team)})`:'—'}</h3></div>
  <div><small>REBOTES</small><h3>${g.reb.v?`${g.reb.v} · ${g.reb.name} (${abbr(g.reb.team)})`:'—'}</h3></div>
  <div><small>ASSISTÊNCIAS</small><h3>${g.ast.v?`${g.ast.v} · ${g.ast.name} (${abbr(g.ast.team)})`:'—'}</h3></div>
  <div><small>PONTUAÇÃO DE EQUIPE</small><h3>${g.teamPts.v?`${g.teamPts.v} · ${g.teamPts.name}`:'—'}</h3></div></div></section>
  <section><h2>Líderes históricos da carreira</h2>${car.length?table(['Atleta','Time','Jogos','Pontos','Rebotes','Assist.','MVPs','Títulos'],car.map(c=>`<tr><td>${c.name}</td><td>${abbr(c.team)}</td><td>${c.gp}</td><td>${c.pts}</td><td>${c.reb}</td><td>${c.ast}</td><td>${c.mvps}</td><td>${c.titles}</td></tr>`)):'Nenhum dado acumulado.'}</section>
  <section><h2>Galeria de Campeões</h2>${s.records.hall.length?table(['Ano','Campeão','Finals MVP','MVP','ROY'],s.records.hall.map(h=>`<tr><td>${h.year}</td><td>${nameOf(h.champ)}</td><td>${h.fmvp||'—'}</td><td>${h.mvp||'—'}</td><td>${h.roy||'—'}</td></tr>`)):'Nenhum campeão coroado ainda.'}</section>`
 }
 let rvs=Object.entries(s.rivalries||{}).filter(([k,v])=>v.lvl>0&&k.split('-').map(Number).includes(s.id)).map(([k,v])=>{let other=k.split('-').map(Number).find(x=>x!==s.id);return {other,...v}}).sort((a,b)=>b.lvl-a.lvl)
 return nav+`<section><h2>Rivalidades de ${nameOf(s.id)}</h2><p>Jogos equilibrados, prorrogações, playoffs e grandes trocas aumentam a intensidade das rivalidades.</p>${rvs.length?table(['Adversário','Nível','Confrontos'],rvs.map(r=>`<tr><td>${nameOf(r.other)}</td><td>${'🔥'.repeat(r.lvl)} (Nível ${r.lvl})</td><td>${r.games}</td></tr>`)):'Nenhuma rivalidade ativa ainda.'}</section>`
}
