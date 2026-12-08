function power(i,x){return pos.reduce((sum,_,k)=>{let m=x?minutes(i,k):32;return sum+(x?player:real)(i,k).rating*m+(x?player:real)(i,k+5).rating*(48-m)},0)/240}


function limit(){return s.lengthReg||58}

let liveTimer=null,liveSpeed=850
function matchup(){
 if(!s.post)return schedule[s.games.length]?.find(pair=>pair.includes(s.id))
 let m=s.post.rounds.at(-1).find(t=>t.win==null&&[t.a,t.b].includes(s.id))
 return m&&([0,1,4,6].includes(m.x+m.y)?[m.a,m.b]:[m.b,m.a])
}
function stopClock(){clearInterval(liveTimer);liveTimer=null}
function prepareRound(l){
 if(!s.post&&!l.parallel){
  l.parallel=schedule[s.games.length].filter(pair=>!pair.includes(s.id)).map(([a,b])=>simulate(a,b,true))
 }
}
function recordParallel(l,a,b){
 const game=l.parallel?.find(g=>g.a===a&&g.b===b)
 if(!game)return simulate(a,b)
 const {x,y,ot,boxes,rotation}=game
 postGame(a,b,x,y,ot,boxes,false)
 recover(a,x>y,rotation[a]);recover(b,y>x,rotation[b])
 return [x,y,ot]
}
function startLive(){
 liveBoxTab=-1;let pair=matchup()
 if(!pair||s.live)return
 stopClock()
 s.live={pair,scores:[[0,0]],q:0,remaining:720,ball:0,pace:s.style,...gamePlan(),timeouts:7,subSel:null,
 line:pair.map(i=>pos.map((_,k)=>minutes(i,k)>=24?k:k+5)),
 box:pair.map(i=>s.rosters[i].map(p=>[0,0,0,0,p.uid,p.name])),
 energy:pair.map(i=>s.rosters[i].map(p=>Math.round(p.energy??100))),
 fouls:pair.map(i=>s.rosters[i].map(()=>0)),teamFouls:[0,0],
 events:['Bola ao alto. Ajuste o quinteto e inicie a partida.'],pausedEnd:false}
 prepareRound(s.live)
 persist();render()
}
function liveTotal(l,n){return l.scores.reduce((a,r)=>a+r[n],0)}
function period(q){return q<4?(q+1)+'º quarto':'Prorrogação '+(q-3)}
function clock(l){return [Math.floor(l.remaining/60),l.remaining%60].map(n=>String(n).padStart(2,'0')).join(':')}
function logPlay(l,msg){l.events.unshift(period(l.q)+' · '+clock(l)+' · '+msg);l.events.length=Math.min(12,l.events.length)}
function liveTick(){
 let l=s.live
 if(!l||l.done||l.pausedEnd)return
 l.energy??=l.pair.map(i=>s.rosters[i].map(p=>Math.round(p.energy??100)))
 l.fouls??=l.pair.map(i=>s.rosters[i].map(()=>0));l.teamFouls??=[0,0]
 l.pair.forEach((id,t)=>{while(l.box[t].length<s.rosters[id].length){let p=s.rosters[id][l.box[t].length];l.box[t].push([0,0,0,0,p.uid,p.name]);l.fouls[t].push(0)}})
 autoBench(l)
 let n=l.ball,m=1-n,team=l.pair[n],own=team===s.id,att=l.line[n],opp=l.line[m]
 let dt=Math.min(l.remaining,Math.max(5,Math.round(13.5-l.pace*1.7+8*(Math.random()-.5))))
 l.remaining-=dt
 l.line.forEach((five,t)=>{
  five.forEach(k=>{l.box[t][k][0]+=dt;l.energy[t][k]=Math.max(35,l.energy[t][k]-dt/60*(.75+(l.pair[t]===s.id?(l.intensity||0)*.22:0)))})
  l.energy[t].forEach((e,k)=>{if(!five.includes(k))l.energy[t][k]=Math.min(100,e+dt/60*.45)})
 })
 let slotIdx=own?shotSlot(l):Math.floor(Math.random()*5),k=att[slotIdx],p=player(team,k),shot=attrs(p,k),curEn=l.energy[n][k]??100
 l.actor={t:n,j:slotIdx}
 let three=Math.random()<(own?perimeterRate(l):.39),def=player(l.pair[m],opp[slotIdx])
 let chance=(three?.36:.545)+(shot[three?0:4]-82)*.005-(attrs(def,k%5)[2]-82)*.004+(n===0?.012:0)+(curEn-95)*.0012+((p.morale??80)-80)*.0006-Math.max(0,l.box[n][k][0]/60-27)*.004
 chance+=tacticEffect(l,own,three,l.defense===3&&p.rating===Math.max(...att.map(i=>player(team,i).rating)))
 let foul=Math.random()<.105||(l.teamFouls[m]>=5&&Math.random()<.08),pts=foul?Number(Math.random()<.78)+Number(Math.random()<.78):Math.random()<chance?(three?3:2):0
 if(!foul)saveShot(l,n,three,pts,k)
 if(pts){
  l.run=l.run?.side===n?{side:n,points:l.run.points+pts}:{side:n,points:pts}
  l.lastScore={side:n,name:l.box[n][k][5],pts}
 }
 l.scores[l.q][n]+=pts;l.box[n][k][1]+=pts
 let sx=foul?(n===0?79:21):three?(n===0?66+Math.random()*16:18+Math.random()*16):(n===0?82+Math.random()*12:6+Math.random()*12)
 let sy=foul?50:three?(Math.random()<.5?12+Math.random()*18:70+Math.random()*18):25+Math.random()*50
 if(!foul){
  const [, , ,x,y]=l.shots.at(-1)
  sx=n===0?100-y/7.2:y/7.2
  sy=x/6
 }
 l.shot={x:sx,y:sy,made:pts>0,pts,txt:p.name+(pts?' +'+pts:' ×')}
 l.pass={x1:sx,y1:sy,x2:n===0?95:5,y2:50}
 let msg=abbr(team)+' · '+p.name+(foul?' nos lances livres ('+pts+'/2)':pts?' converte '+pts+' pontos':' erra de '+(three?3:2))
 if(foul){
  let defSlot=opp[slotIdx];l.teamFouls[m]++;l.fouls[m][defSlot]++
  if(l.fouls[m][defSlot]>=6){
   let fouledOut=player(l.pair[m],defSlot)
   let sub=s.rosters[l.pair[m]].findIndex((rp,idx)=>!rp.out&&!opp.includes(idx)&&(l.fouls[m][idx]||0)<6)
   if(sub>=0){opp[slotIdx]=sub;msg+=` · 🚨 ${fouledOut.name} (6 faltas) sai, entra ${player(l.pair[m],sub).name}`}
  }
 }
 if(!foul&&pts&&Math.random()<.6){
 let mates=att.filter(j=>j!==k).sort((a,b)=>attrs(player(team,b),b)[1]-attrs(player(team,a),a)[1])
 let j=mates[Math.floor(Math.random()**1.5*4)];l.box[n][j][3]++;msg+=' · Passe de '+player(team,j).name
 }
 l.ball=m
 if(!pts&&!foul){
 let t=Math.random()<.22?n:m,j=l.line[t][Math.floor(Math.sqrt(Math.random())*5)]
 l.box[t][j][2]++;l.ball=t;msg+=' · Rebote de '+player(l.pair[t],j).name
 }
 logPlay(l,msg)
 if(!l.remaining){
 stopClock()
 if(l.q>=3&&liveTotal(l,0)!==liveTotal(l,1)){
 l.done=true;logPlay(l,'Fim de jogo')
 }else{l.pausedEnd=true;logPlay(l,'Intervalo · ajuste a rotação')}
 }
}
function newPeriod(){
 let l=s.live
 if(!l?.pausedEnd)return
 l.q++;l.pausedEnd=false;l.scores.push([0,0]);l.teamFouls=[0,0];l.remaining=l.q<4?720:300;l.ball=[0,1,1,0][l.q]??l.q%2
}
function toggleLive(){
 let l=s.live
 if(!l||l.done)return
 if(liveTimer!=null)stopClock()
 else{
 newPeriod()
 liveTimer=setInterval(()=>{
 liveTick()
 if(!s.live){stopClock();return}
 persist();if(dragLive==null)render()
 },liveSpeed)
 }
 persist();render()
}
function skipLive(all){
 stopClock();let l=s.live
 if(!l||l.done)return
 do{newPeriod();while(!l.pausedEnd&&!l.done)liveTick()}while(all&&!l.done)
 persist();render()
}
let dragLive=null
function liveSwap(courtIdx,benchSlot){
 let l=s.live;if(!l||l.done)return
 let t=l.pair.indexOf(s.id),p=player(s.id,benchSlot)
 if(!p||p.out||l.fouls?.[t]?.[benchSlot]>=6||l.line[t].includes(benchSlot))return
 let outP=player(s.id,l.line[t][courtIdx])
 l.line[t][courtIdx]=benchSlot;l.subSel=null;dragLive=null
 logPlay(l,'🔄 Sai '+outP.name+' · Entra '+p.name)
 persist();render()
}
function livePreset(mode){
 let l=s.live;if(!l||l.done)return
 let t=l.pair.indexOf(s.id),en=l.energy?.[t]||[]
 if(mode==='tired'){
  let changed=0
  l.line[t].forEach((k,j)=>{
   if((en[k]??100)<70){
    let cand=s.rosters[s.id].map((p,idx)=>({p,idx,e:en[idx]??100})).filter(x=>!x.p.out&&l.fouls[t][x.idx]<6&&!l.line[t].includes(x.idx)).sort((a,b)=>(role(b.idx,b.p)===j?10:0)-(role(a.idx,a.p)===j?10:0)||b.e-a.e)[0]
    if(cand){l.line[t][j]=cand.idx;changed++}
   }
  })
  if(changed)logPlay(l,'🔄 '+changed+' substituição(ões) por energia')
 }else{
  pos.forEach((_,j)=>{
   let target=mode==='starters'?(minutes(s.id,j)>=24?j:j+5):(minutes(s.id,j)>=24?j+5:j)
   if(l.fouls[t][target]<6&&!player(s.id,target).out&&!l.line[t].includes(target))l.line[t][j]=target
  })
  logPlay(l,mode==='starters'?'🔄 Quinteto titular em quadra':'🔄 Reservas em quadra')
 }
 l.subSel=null;persist();render()
}
function liveChange(key,n){
 stopClock();let l=s.live
 if(!l||l.done)return
 if(key==='timeout'){
 if(l.timeouts<=0||l.pausedEnd)return
 l.timeouts--;logPlay(l,'Tempo solicitado por '+nameOf(s.id))
 }else if(key==='swap'){
 liveSwap(n,(l.line[l.pair.indexOf(s.id)][n]+5)%10)
 return
 }else if(key==='speed')liveSpeed=n
 else if(['pace','attack','defense'].includes(key))l[key]=n
 persist();render()
}
function postGame(a,b,x,y,ot,boxes,isPlayoff){
 let win=x>y?a:b,lose=x>y?b:a
 if(ot>0||Math.abs(x-y)<=3||isPlayoff)bumpRivalry(a,b,1)
 if(isPlayoff)return
 s.streaks??=ids.map(()=>0)
 s.streaks[win]=s.streaks[win]>0?s.streaks[win]+1:1
 s.streaks[lose]=s.streaks[lose]<0?s.streaks[lose]-1:-1
 if(s.streaks[win]===7||s.streaks[win]===12)addNews('SEQUÊNCIA',`${nameOf(win)} chega a ${s.streaks[win]} vitórias seguidas!`,win)
 if(boxes){
  [a,b].forEach((team,t)=>{
   checkGameRecords(team,boxes[t],t===0?x:y)
   boxes[t].forEach((row,k)=>{
    let p=player(team,k)
    recordStat(p.uid,p.name,team,row[0],row[1],row[2],row[3],row[4]||0,row[5]||0)
    if(row[1]>=45)addNews('DESTAQUE',`${p.name} (${abbr(team)}) brilhou com ${row[1]} pontos!`,team)
   })
  })
 }
}
function finishLive(){
 let l=s.live
 if(!l?.done)return
 stopClock()
 let [a,b]=l.pair,x=liveTotal(l,0),y=liveTotal(l,1),ot=l.q-3
 let own=l.box[l.pair.indexOf(s.id)]
 let result=[x,y,ot,own.filter(row=>row[0]>0||row[1]>0).map(row=>[Math.round(row[0]/60),...row.slice(1)]),l.scores]
 let boxes=l.box.map(bx=>bx.map(row=>[Math.round(row[0]/60),row[1],row[2],row[3],0,0]))
 postGame(a,b,x,y,ot,boxes,!!s.post)
 for(let t=0;t<2;t++){
 let mins=l.box[t].slice(0,5).map(row=>row[0]/60)
 recover(l.pair[t],t===0?x>y:y>x,mins,48+ot*5,l.box[t].map(row=>row[0]/60),l.intensity||0)
 }
 s.lastShots={pair:l.pair,shots:l.shots||[],names:l.box.map(team=>team.map(row=>row[5]))}
 delete s.live
 if(s.post){advance(result);return}
 s.games.push(schedule[s.games.length].map(([i,j])=>i===a&&j===b?result:recordParallel(l,i,j)))
 settleMarket();requests();aiTrades();roundMail()
 if(s.games.length===allStarRound()&&!s.allStar)initAllStar()
 if(s.games.length===limit()){computeAwards();initPost()}
 persist();page=0;render()
}
function leaveLive(){stopClock();persist();home()}
let liveBoxTab=-1
const speeds=[1700,1200,850,600,425,170]
function changeSpeed(n){
 const running=liveTimer!=null
 stopClock();liveSpeed=n;s.live.speed=n
 if(running)toggleLive()
 else{persist();render()}
}
function livePage(view){
 if(view==='bench')stopClock()
 s.live.view=view
 persist();render()
 const panel=document.querySelector?.('.live-wrap')
 if(panel)panel.scrollTop=0
}
function roundBoard(l){
 const elapsed=l.done?Infinity:l.q<4?(l.q+1)*720-l.remaining:2880+(l.q-3)*300-l.remaining
 const rows=[null,...(l.parallel||[])].map(g=>{
  const [a,b]=g?[g.a,g.b]:l.pair
  const play=g?.timeline.findLast(row=>row[0]<=elapsed)
  const x=g?play?.[1]||0:liveTotal(l,0),y=g?play?.[2]||0:liveTotal(l,1)
  const event=!g?l.events[0]:play?abbr(play[3])+' · '+player(play[3],play[4]).name+' +'+play[5]:'Aguardando cesta'
  return `<div class="scoreline ${g?'':'own-game'}"><span>${nameOf(a)} ${badge(a)}</span><b>${x} – ${y}</b><span>${badge(b)} ${nameOf(b)}</span><small>${event}</small></div>`
 }).join('')
 return `<section class="round-board"><h3>${s.post?'Pós-temporada':'Rodada '+(s.games.length+1)} · ${l.done?'Resultados':'Placar da liga'}</h3>${rows}</section>`
}
function selectLiveSlot(j){
 const l=s.live
 if(!l||l.done)return
 stopClock()
 l.subSel=l.subSel===j?null:j
 render()
}
function liveFive(l,t){
 const line=l.line[t],team=s.rosters[s.id],selected=l.subSel
 const tile=(k,j)=>{
  const p=team[k],en=Math.round(l.energy[t][k]??100),active=j!=null
  const attrs=active?`aria-pressed="${selected===j}" onclick="selectLiveSlot(${j})" ondragover="event.preventDefault()" ondrop="event.preventDefault();if(dragLive!=null){stopClock();liveSwap(${j},dragLive)}"`:
   `draggable="true" ondragstart="stopClock();dragLive=${k}" ondragend="dragLive=null" onclick="if(s.live.subSel!=null)liveSwap(s.live.subSel,${k});else selectLiveSlot(${role(k,p)})"`
  return `<button ${l.done?'disabled':attrs}><b>${pos[active?j:role(k,p)]} · ${p.rating}</b><span>${p.name}</span><small style="color:${en<65?'#ff9393':en<80?'#ffda79':'#83efb1'}">${en}% · ${l.box[t][k]?.[1]||0} pts</small></button>`
 }
 const bench=team.flatMap((p,k)=>line.includes(k)||p.out||l.fouls?.[t]?.[k]>=6?[]:[tile(k)])
 return `<section class="floor liveFive"><div class="row"><h2>Em quadra</h2><small>${l.done?'Fim de jogo':selected==null?'Selecione quem sai ou arraste um reserva':'Sai '+team[line[selected]].name+' · escolha quem entra'}</small></div>
 <div class="court" data-team="${abbr(s.id)}">${courtLines()}${line.map((k,j)=>tile(k,j)).join('')}</div>
 <h3>Banco · ${bench.length}</h3><div class="bench live-scroll">${bench.join('')||'Sem reservas disponíveis'}</div></section>`
}
function liveView(){
 let l=s.live,t=l.pair.indexOf(s.id),playing=liveTimer!=null
 l.energy??=l.pair.map(i=>s.rosters[i].map(p=>Math.round(p.energy??100)))
 prepareRound(l);liveSpeed=l.speed||liveSpeed
 if(liveBoxTab<0)liveBoxTab=t
 function select(key,label,options,v){
  return `<label>${label} <select onchange="liveChange('${key}',+this.value)">${options.map(([n,txt])=>`<option value="${n}" ${v===n?'selected':''}>${txt}</option>`).join('')}</select></label>`
 }
 let qStr=l.scores.map((r,i)=>`<span>${i<4?'Q'+(i+1):'P'+(i-3)}: ${r[0]}–${r[1]}</span>`).join('')
 let bar=`<div class="live-bar" style="--left:#${colors[l.pair[0]]};--right:#${colors[l.pair[1]]}">
  <div class="live-side">${badge(l.pair[0])}<div><strong>${nameOf(l.pair[0])}</strong><br><small>${l.ball===0&&!l.done?'🏀 POSSE':''}</small></div><span class="bigscore" style="margin-left:auto">${liveTotal(l,0)}</span></div>
  <div style="text-align:center"><small>${period(l.q)} · ${l.done?'FINAL':l.pausedEnd?'INTERVALO':playing?'AO VIVO':'PAUSADO'}</small><div style="font:800 20px system-ui">${clock(l)}</div><div class="live-q">${qStr}</div></div>
  <div class="live-side r"><span class="bigscore" style="margin-right:auto">${liveTotal(l,1)}</span><div><strong>${nameOf(l.pair[1])}</strong><br><small>${l.ball===1&&!l.done?'🏀 POSSE':''}</small></div>${badge(l.pair[1])}</div>
 </div>`
 const view=l.view==='bench'&&l.done?'central':l.view||'central'
 let ctrl=`<div class="live-ctrl"><div class="row">${l.done?'<button class="cta" onclick="finishLive()">Registrar resultado e continuar</button>':`<button class="cta" onclick="toggleLive()">${playing?'⏸ Pausar':l.pausedEnd?'▶ Próximo período':'▶ Jogar'}</button>
  <button onclick="liveChange('timeout')" ${l.timeouts===0||l.pausedEnd?'disabled':''}>Tempo (${l.timeouts})</button><button onclick="skipLive(false)">Intervalo</button><button onclick="skipLive(true)">Simular fim</button><button class="bench-link" onclick="livePage('bench')">Táticas e trocas</button>`}</div>
  ${!l.done?`<div class="row">${view==='bench'?'':'Velocidade '+speeds.map((n,i)=>`<button class="${liveSpeed===n?'chosen':''}" onclick="changeSpeed(${n})">${i+1}</button>`).join('')}${view==='bench'?`${select('pace','Ritmo',[[-1,'Lento'],[0,'Normal'],[1,'Rápido']],l.pace)}`:''}</div>`:''}</div>`
 // Distribuição por corredores, com espaço para o nome e o número.
 const sideOnAttack=l.actor?.t??l.ball
 const lanes=[[33,50],[46,14],[46,86],[64,32],[64,68]]
 const marking=[[56,50],[70,14],[70,86],[88,32],[88,68]]
 const phase=(l.q*720+720-l.remaining)
 const layout=[lanes,marking].map((spots,d)=>spots.map(([x,y],j)=>{
  const swing=phase?Math.sin(phase*.11+j)*2:0
  const cx=x+swing+(d?0:l.attack*(sideOnAttack===t?-2:0))
  return [sideOnAttack===0?cx:100-cx,y+Math.sin(phase*.07+j)*1.6]
 }))
 const shooter=l.actor?.j??0
 if(l.shot&&l.actor){
  const spot=l.shot.y<31?1:l.shot.y>69?2:l.shot.y<50?3:4
  for(const points of layout)[points[spot],points[shooter]]=[points[shooter],points[spot]]
 }
 const [srcX,srcY]=layout[0][shooter]
 let courtTokens=[0,1].flatMap(side=>{
  let coords=layout[side===sideOnAttack?0:1],isMine=side===t
  return l.line[side].map((k,j)=>{
   let p=player(l.pair[side],k),[cx,cy]=coords[j],hasBall=l.actor?l.actor.t===side&&l.actor.j===j:(l.ball===side&&j===0)
   let sel=isMine&&l.subSel===j,last=p.name.replace(/ (Jr\.?|II|III|IV)$/i,'').split(' ').at(-1),en=Math.round(l.energy[side][k]??100)
   let ev=isMine?`ondragover="event.preventDefault();this.classList.add('drop-over')" ondragleave="this.classList.remove('drop-over')" ondrop="event.preventDefault();this.classList.remove('drop-over');if(dragLive!=null)liveSwap(${j},dragLive)" onclick="stopClock();s.live.subSel=${sel?'null':j};render()"`:''
   return `<button type="button" data-slot="${side}-${j}" class="cp ${hasBall?'ball':''} ${sel?'sel':''}" style="left:${cx}%;top:${cy}%" ${ev} title="${p.name} (${pos[j]} · ${en}%)"><div class="cp-dot" style="background:#${colors[l.pair[side]]}">${p.num??pos[j]}</div><div class="cp-nm">${last}</div></button>`
  })
 }).join('')
 let courtHtml=`<div class="livecourt" style="--left:#${colors[l.pair[0]]};--right:#${colors[l.pair[1]]}"><svg viewBox="0 0 600 220" preserveAspectRatio="none"><g fill="none" stroke="#ffffff55" stroke-width="2"><rect x="4" y="4" width="592" height="212"/><line x1="300" y1="4" x2="300" y2="216"/><circle cx="300" cy="110" r="34"/><rect x="4" y="66" width="110" height="88"/><rect x="486" y="66" width="110" height="88"/><path d="M4 22H60A95 95 0 0 1 60 198H4"/><path d="M596 22H540A95 95 0 0 0 540 198H596"/><circle cx="28" cy="110" r="7"/><circle cx="572" cy="110" r="7"/></g></svg>${courtTokens}<i class="game-ball" style="--from-x:${srcX}%;--from-y:${srcY}%;--rim:${sideOnAttack===0?95:5}%"></i></div>`
 let subsHtml=!l.done?`<section class="subs-panel"><div class="row" style="margin-bottom:5px"><h3>Substituições</h3><button onclick="livePage('court')">Voltar ao jogo ↑</button><div class="row"><button onclick="livePreset('tired')">Energia &lt; 70%</button><button onclick="livePreset('starters')">Titulares</button><button onclick="livePreset('bench')">Reservas</button></div></div>
  <div class="sub-grid">
   <div class="sub-col"><small style="color:var(--amarelo);margin-bottom:3px">EM QUADRA (5)</small><div class="live-scroll">${l.line[t].map((k,j)=>{let p=player(s.id,k),en=Math.round(l.energy[t][k]??100),sel=l.subSel===j;return `<button class="sub-row ${sel?'sel':''}" ondragover="event.preventDefault();this.classList.add('drop-over')" ondragleave="this.classList.remove('drop-over')" ondrop="event.preventDefault();this.classList.remove('drop-over');if(dragLive!=null)liveSwap(${j},dragLive)" onclick="stopClock();s.live.subSel=${sel?'null':j};render()"><span><b>${pos[j]}</b> ${p.name}</span><span><span class="energia" style="width:34px"><i style="width:${en}%;background:${en<65?'var(--vermelho)':en<80?'var(--amarelo)':'var(--verde)'}"></i></span> <small>${en}%</small></span></button>`}).join('')}</div></div>
   <div class="sub-col"><small style="color:var(--verde);margin-bottom:3px">BANCO ${l.subSel!=null?'— entrar no lugar de '+player(s.id,l.line[t][l.subSel]).name.split(' ').slice(-1)[0]:'(arraste ou selecione 1 em quadra)'}</small><div class="live-scroll">${s.rosters[s.id].map((p,k)=>{if(l.line[t].includes(k)||p.out||l.fouls?.[t]?.[k]>=6)return '';let en=Math.round(l.energy[t][k]??100);return `<button class="sub-row" draggable="true" ondragstart="dragLive=${k};this.classList.add('dragging')" ondragend="dragLive=null;this.classList.remove('dragging')" onclick="if(s.live.subSel!=null)liveSwap(s.live.subSel,${k})"><span><b>${pos[role(k,p)]}</b> ${p.name} <small>(${p.rating})</small></span><span><span class="energia" style="width:34px"><i style="width:${en}%;background:${en<65?'var(--vermelho)':en<80?'var(--amarelo)':'var(--verde)'}"></i></span> <small>${en}%</small></span></button>`}).filter(Boolean).join('')||'<small>Sem reservas</small>'}</div></div>
  </div></section>`:''
 let curBox=l.box[liveBoxTab]||l.box[0],onCourt=l.line[liveBoxTab]||[]
 let pbpHtml=`<section class="plays-panel"><h3>Lance a lance</h3><div class="live-scroll">${l.events.map((e,idx)=>`<div style="padding:2px 0;border-bottom:1px solid #15284a;${idx===0?'color:var(--amarelo);font-weight:700':''}">${e}</div>`).join('')}</div></section>`
 let boxHtml=`<section class="box-panel"><div class="row" style="margin-bottom:4px"><h3>Estatísticas ao vivo</h3><nav style="margin:0">${l.pair.map((i,n)=>`<button class="${liveBoxTab===n?'active':''}" onclick="liveBoxTab=${n};render()">${abbr(i)}</button>`).join('')}</nav></div>
  <div class="live-scroll">${table(['Atleta','Min','PTS','REB','AST'],curBox.map((row,k)=>({row,k})).filter(({row,k})=>onCourt.includes(k)||row[0]>0||row[1]>0).map(({row,k})=>`<tr class="${onCourt.includes(k)?'mine':''}"><td>${onCourt.includes(k)?'● ':''}${row[5]}</td><td>${Math.round(row[0]/60)}</td><td><b>${row[1]}</b></td><td>${row[2]}</td><td>${row[3]}</td></tr>`))}</div></section>`
 const margin=liveTotal(l,0)-liveTotal(l,1)
 const feed=`<div class="broadcast"><strong>${margin?abbr(l.pair[margin>0?0:1])+' +'+Math.abs(margin):'EMPATE'}</strong>
 <span>${l.lastScore?l.lastScore.name+' · +'+l.lastScore.pts+' PTS':'Aguardando a primeira cesta'}</span>
 <b>${l.run?.points>=5?'Parcial '+abbr(l.pair[l.run.side])+' '+l.run.points+'–0':l.q>=3&&l.remaining<=120&&Math.abs(margin)<=5?'FINAL APERTADO':'Faltas · '+l.teamFouls.join(' × ')}</b></div>`
 const tabs=`<div class="match-tabs">${[['central','Central'],['round','Rodada'],['court','Quadra 2D'],['stats','Estatísticas'],['shots','Arremessos']].map(([v,title])=>`<button class="${view===v?'chosen':''}" onclick="livePage('${v}')">${title}</button>`).join('')}<progress aria-label="Tempo do período" max="${l.q<4?720:300}" value="${(l.q<4?720:300)-l.remaining}"></progress></div>`
 const content=view==='round'?roundBoard(l):view==='bench'?`<div class="coach-panel">${courtHtml}${subsHtml}</div>`:view==='stats'?`<div class="coach-panel">${boxHtml}${pbpHtml}</div>`:`<div class="live-grid"><div class="live-col">${courtHtml}</div><div class="live-col">${pbpHtml}${boxHtml}</div></div>`
 if(view==='shots')return bar+ctrl+tabs+shotReport(l)
 if(view==='bench')return bar+ctrl+tabs+tacticPanel(l)+content
 if(view==='central')return tabs+`<div class="matchCentral"><div class="matchDesk">${bar}${ctrl}${feed}${pbpHtml}</div>${liveFive(l,t)}</div>`
 return bar+ctrl+tabs+feed+content
}
