function duel(r){
 let [a,b]=schedule[r].find(pair=>pair.includes(s.id)),rv=getRivalry(a,b)
 let pa=power(a,1),pb=power(b,1),ca=chemistry(a),cb=chemistry(b)
 let st=standings(),rec=i=>{let t=st.find(x=>x.i===i),w=t?.w||0,l=s.games.length-w,sk=s.streaks?.[i]||0;return `${w}–${l}`+(sk?` (${sk>0?sk+'V':Math.abs(sk)+'D'})`:'')}
 let bar=(va,vb,lbl)=>`<div class="tale-row"><b>${va}</b><div><small>${lbl}</small><div class="bar-wrap"><div class="bar-a" style="width:${va/(va+vb)*100}%"></div><div class="bar-b" style="width:${vb/(va+vb)*100}%"></div></div></div><b>${vb}</b></div>`
 return `<div class="duel" style="--left:#${colors[a]};--right:#${colors[b]}"><div>${badge(a)}<small>MANDANTE · ${rec(a)}</small><strong>${nameOf(a)}</strong></div><div>${rv>=2?`<span class="pill">🔥 RIVALIDADE</span><br>`:''}<b>VS</b></div><div>${badge(b)}<small>VISITANTE · ${rec(b)}</small><strong>${nameOf(b)}</strong></div></div>
 <div class="tale" style="--left:#${colors[a]};--right:#${colors[b]}">${bar(Math.round(pa),Math.round(pb),'FORÇA')}${bar(ca,cb,'QUÍMICA %')}</div>`
}


function real(i,k){
 const [name,age,height,num]=database[i][k]
 let rating=Number(grades[i].slice(k*2,k*2+2))
 return {name,age,height,num,rating}
}
function minutes(i,k){
 let a=player(i,k),b=player(i,k+5)
 return a.out?0:b.out?48:i===s.id?s.minutes[k]:32
}
function attrs(p,k){
 const q=k%5,n=Math.abs(p.uid),mod=[q<2?6:-5,q===0?9:-4,q>=3?6:0,q===4?10:-5,q>=3?6:0]
 return mod.map((v,j)=>Math.max(40,Math.min(99,p.rating+v+(p.drills?.[j]||0)+(n*(j+3))%9-4)))
}
function recover(i,won,mins,duration=48,actual=null,intensity=s.plan?.intensity||0){
 s.rosters[i].forEach((p,k)=>{
 if(!actual&&k>=10){p.energy=100;if(p.out)p.out--;return} let m=actual?actual[k]||0:k<5?mins[k]:duration-mins[k-5]
 p.energy=Math.max(40,Math.min(100,(p.energy??100)+14-m*(.46+(i===s.id?intensity*.1:0))))
 p.morale=Math.max(20,Math.min(100,(p.morale??80)+(won?(i===s.id&&s.gm?.staff==="coach"?4:2):-2)+(m<12&&!p.out?-2:0)))
 if(p.out)p.out--
 else if(m>0&&!player(i,(k+5)%10).out&&Math.random()<.003+m*.00008){
 p.out=1+Math.floor(Math.random()*6)
 if(i===s.id)s.moves.unshift(p.name+' sofreu uma lesão e ficará fora por '+p.out+' jogo(s).')
 }
 })
}
function card(k,i=s.id){
 let p=player(i,k),d=document.getElementById('profile'),st=s.pStats?.[p.uid],car=s.records?.career?.[p.uid]
 let badges=[p.rookieYear===s.year?'ROOKIE':'',car?.allStars?`ALL-STAR (${car.allStars})`:'',car?.mvps?`MVP (${car.mvps})`:'',p.out?`FORA · ${p.out}J`:''].filter(Boolean)
 d.style.cssText="--primary:#"+colors[i]+";--ink:#"+accents[i]
 d.innerHTML=`<div class="row"><small>${pos[role(k,p)]} · ${p.age} anos ${p.height?'· '+Math.round((+p.height.split('-')[0]*12 + +p.height.split('-')[1])*2.54)+' cm':''}</small><button onclick="this.closest('dialog').close()">Fechar</button></div>
 <div class="row playerBanner">${badge(i)}<span class="jersey" style="--primary:#${colors[i]};width:46px;height:42px;font-size:16px">${p.num??abbr(i)}</span><div><h2 style="margin:0">${p.name} · <b>${p.rating}</b></h2><small>${nameOf(i)} · ${money(p.salary)}/ano · ${p.years} ano(s)</small></div></div>
 <p>${optionLabel(p)} · ${state(i,p)} · ${strategy(i)} · Faixa ${salaryRange(p).map(money).join(" a ")}</p>
 ${badges.length?`<p>${badges.map(b=>`<span class="pill">${b}</span>`).join(' ')}</p>`:''}
 ${st&&st[0]?`<p><b>Temporada:</b> ${(st[2]/st[0]).toFixed(1)} PTS · ${(st[3]/st[0]).toFixed(1)} REB · ${(st[4]/st[0]).toFixed(1)} AST (${st[0]} J)</p>`:''}`+
 ['Três pontos','Passe','Defesa','Rebote','Finalização','Energia','Moral'].map((v,j)=>{let n=[...attrs(p,role(k,p)),Math.round(p.energy??100),p.morale??80][j],cls=n>=85?'bar-hi':n>=75?'bar-mid':'bar-lo';return `<div class="row">${v}<b>${n}</b></div><progress class="${cls}" max="100" value="${n}"></progress>`}).join('')+
 (i===s.id&&k<10?`<button class="cta" ${p.out?'disabled':''} onclick="s.minutes[${k%5}]=${k<5?34:14};persist();this.closest('dialog').close();render()">Definir como titular · 34 min</button>`:'')
 d.showModal()
}
let dragSlot=null
function dropCourt(target){
 if(dragSlot==null||dragSlot===target)return
 let t=s.rosters[s.id],a=t[dragSlot],b=t[target]
 if(!a||!b||a.out||b.out){dragSlot=null;return}
 a.position=target%5;b.position=dragSlot%5
 t[dragSlot]=b;t[target]=a;dragSlot=null;persist();render()
}
function court(){
 let starter=pos.map((_,j)=>minutes(s.id,j)>=24?j:j+5)
 let btn=k=>{let p=player(s.id,k),e=Math.round(p.energy??100);return `<button draggable="true" ondragstart="dragSlot=${k};this.classList.add('dragging')" ondragend="dragSlot=null;this.classList.remove('dragging')" ondragover="event.preventDefault();this.classList.add('drop-over')" ondragleave="this.classList.remove('drop-over')" ondrop="event.preventDefault();this.classList.remove('drop-over');dropCourt(${k})" onclick="card(${k})"><span class="jersey">${p.num??abbr(s.id)}</span><b>${pos[k%5]} · ${p.rating}</b><span class="courtName">${p.name}</span><small>${p.out?'Fora · '+p.out+' J':e+'% energia'}</small><span class="stamina"><i style="width:${p.out?0:e}%;background:${e<65?'var(--vermelho)':e<80?'var(--amarelo)':'var(--verde)'}"></i></span></button>`}
 return `<section class="floor"><div class="row"><h2>Quinteto inicial</h2><small>Arraste para substituir ou clique para abrir a ficha</small></div><div class="court">${courtLines()}${starter.map(btn).join('')}</div><h3>Banco</h3><div class="bench">${starter.map(k=>btn((k+5)%10)).join('')}</div></section>`
}

function courtLines(){return `<svg viewBox="0 0 600 360" preserveAspectRatio="none"><g fill="none" stroke="#ffffff55" stroke-width="2"><path d="M215 0V166H385V0M48 0V80A260 235 0 0 0 552 80V0M268 30H332"/><circle cx="300" cy="166" r="58"/><circle cx="300" cy="41" r="10"/></g></svg>`}
