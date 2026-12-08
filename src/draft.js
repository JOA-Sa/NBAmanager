function draftPool(y){
 const list=classes[y]||[]
 return Array.from({length:Math.max(70,list.length)},(_,n)=>{
 let info=list[n],q=info?info[1]:n%5
 const prospect={name:info?info[0]:first[(n+y)%21]+' '+last[(n+5*y)%23]+' '+y,age:19+n%4,uid:2000000+y*1000+n,rating:Math.max(63,85-Math.floor(n*.32)-((n*13+y)%5)),position:q,years:3,salary:4,projected:!!info,rookieYear:y-2025}
 prospect.ceiling=talent(prospect);return prospect
 })
}
let previewYear=0
function scouting(){
 let y=previewYear||2026+s.year
 return `<section><div class="row"><h2>Scouting · ${y}</h2><select aria-label="Classe de Draft" onchange="previewYear=+this.value;render()">${[...new Set([2026+s.year,...Object.keys(classes).map(Number)])].map(n=>`<option ${n===y?'selected':''}>${n}</option>`).join('')}</select></div><p>${classes[y]?.length||0} prospectos de listas públicas. Participação e ano são projeções. Idades e notas são simuladas. Vagas restantes recebem atletas gerados.</p>`+(y===2026+s.year?scoutHeader():'')+table(['Prospecto','Pos.','GER','Origem','Relatório'],draftPool(y).map(p=>`<tr><td>${p.name}</td><td>${pos[p.position]}</td><td>${p.rating}</td><td>${p.projected?'Projeção':'Gerado'}</td><td>${y===2026+s.year?scoutCell(p):"Prévia"}</td></tr>`))+'</section>'
}
function revealLottery(all){
 let d=s.draft;if(!d)return
 d.revealed=all?4:Math.min(4,(d.revealed??0)+1)
 if(d.revealed>=4)cpuPick()
 persist();render()
}
function draftScreen(){
 let d=s.draft
 if(!d)return '<section><h2>Loteria e Draft</h2><p>Após as finais, os 14 times fora dos playoffs disputam as quatro primeiras escolhas. A segunda rodada segue a ordem inversa da campanha.</p></section>'+scouting()
 if((d.revealed??4)<4){
  let rev=d.revealed??0
  return `<section class="hero"><h2>Loteria do Draft ${2026+s.year} · Sorteio ao vivo</h2><p>As 4 primeiras escolhas estão sendo sorteadas entre os times fora dos playoffs.</p>
  <div class="row" style="margin:8px 0"><button class="cta" onclick="revealLottery(false)">Sortear ${4-rev}ª escolha</button><button onclick="revealLottery(true)">Revelar tudo</button></div>
  ${table(['Escolha','Franquia'],[3,2,1,0].map(idx=>`<tr><td><b>${idx+1}ª Escolha</b></td><td>${idx>=4-rev?`${badge(d.order[idx])} ${nameOf(d.order[idx])}`:'<i>Aguardando sorteio...</i>'}</td></tr>`))}</section>`
 }
 let done=d.picks.length===d.order.length
 return `<section><h2>Draft ${2026+s.year} · ${done?'Encerrado':'Escolha nº '+(d.picks.length+1)}</h2><p>Loteria · ${d.order.slice(0,4).map(abbr).join(' / ')} · Suas escolhas: ${d.order.flatMap((i,j)=>i===s.id?[j+1]:[]).join(' e ')}</p>`+(done?'<button class="cta" onclick="nextSeason()">Começar próxima temporada</button>':'<p>Cada novato assina por três anos a US$ 4 mi anuais. No limite de 19 atletas, sai o reserva de menor nota.</p>'+scoutHeader()+table(['Nome','Pos.','GER','Origem','Relatório',''],d.prospects.map(p=>`<tr><td>${p.name}</td><td>${pos[p.position]}</td><td>${p.rating}</td><td>${p.projected?'Projeção':'Gerado'}</td><td>${scoutCell(p)}</td><td><button onclick="pick(${p.uid})">Selecionar</button></td></tr>`)))+'</section><section>'+table(['Escolha','Equipe','Atleta'],d.order.map((i,j)=>`<tr class="${i===s.id?'mine':''}"><td>${j+1}</td><td>${nameOf(i)}</td><td>${d.picks[j]?.name||'Aguardando'}</td></tr>`))+'</section>'
}
function signPick(team,p){
 let t=s.rosters[team]
 p.rookieYear=s.year
 t.push(p)
 if(team===s.id)s.moves.unshift('Draft · '+p.name+' chegou ao elenco.')
 else sortDepth(team)
}
function sortDepth(i){
 let team=s.rosters[i]
 for(let k=10;k<team.length;k++){
 let p=team[k],j=(p.position??k%5)%5+5
 if(team[j]&&!p.out&&!team[j].out&&p.rating>team[j].rating){
 team[j].position=j%5;team[k]=team[j];team[j]=p
 }
 }
}
