function gamePlan(){
 return {attack:0,defense:0,intensity:0,auto:0,...s.plan}
}
function tacticPanel(l=null){
 const settings=l||gamePlan()
 const field=(key,label,values)=>`<label>${label}<select onchange="setPlan('${key}',+this.value)">${values.map(([v,text])=>`<option value="${v}" ${(settings[key]??0)===v?'selected':''}>${text}</option>`).join('')}</select></label>`
 return `<section><h3>Plano de jogo · ${l?'Nesta partida':'Padrão da equipe'}</h3><div class="planGrid">
 ${field('attack','Ataque',[[0,'Equilibrado'],[-1,'Garrafão'],[1,'Bolas de três'],[2,'Pick and roll']])}
 ${field('defense','Defesa',[[0,'Individual'],[-1,'Proteger aro'],[1,'Perímetro'],[2,'Zona 2–3'],[3,'Dobra na estrela']])}
 ${field('intensity','Intensidade',[[-1,'Conservar energia'],[0,'Normal'],[1,'Pressão alta']])}
 ${field('auto','Substituições ao vivo',[[0,'Manuais'],[70,'Abaixo de 70%'],[80,'Abaixo de 80%']])}</div>
 <p>Pressão alta aumenta o desgaste. A zona protege o garrafão e cede espaço de três. A dobra deixa outros jogadores livres. O pick and roll prioriza armadores e pivôs.</p></section>`
}
function setPlan(key,v){
 if(s.live){stopClock();s.live[key]=v;logPlay(s.live,'Ajuste tático de '+abbr(s.id))}
 else s.plan={...gamePlan(),[key]:v}
 persist();render()
}
function shotSlot(plan){
 if(plan.attack===2&&Math.random()<.62)return Math.random()<.5?0:4
 return Math.floor(Math.random()*5)
}
function perimeterRate(plan){return plan.attack===2?.26:.39+(plan.attack||0)*.22}
function tacticEffect(plan,own,three,featured){
 if(own)return plan.attack===2?(three?-.025:.012):0
 let d=plan.defense||0
 return (d===3?(featured?-.105:.022):d===2?(three?.048:-.043):d*(three?-.06:.04))-(plan.intensity||0)*.018
}
function autoBench(l){
 if(!l.auto||l.subSel!=null)return
 const t=l.pair.indexOf(s.id),line=l.line[t],en=l.energy[t]
 line.forEach((k,j)=>{
  if(en[k]>=l.auto)return
  const options=s.rosters[s.id].map((p,i)=>({p,i})).filter(({p,i})=>!p.out&&!line.includes(i)&&l.fouls[t][i]<6&&en[i]>en[k]+8)
  const score=({p,i})=>p.rating+en[i]*.4+(role(i,p)===j?15:0)
  const sub=options.sort((a,b)=>score(b)-score(a))[0]
  if(sub){line[j]=sub.i;logPlay(l,'Por desgaste · '+sub.p.name+' substitui '+player(s.id,k).name)}
 })
}
function shotReport(data){
 if(!data?.shots?.length)return '<section>O mapa aparecerá após o primeiro arremesso de quadra.</section>'
 return '<div class="shotGrid">'+data.pair.map((i,t)=>{
  const shots=data.shots.filter(r=>r[0]===t)
  const rate=(kind,rows=shots)=>{
   const tries=rows.filter(r=>r[1]===kind),hits=tries.filter(r=>r[2]).length
   return hits+'/'+tries.length+(tries.length?' · '+Math.round(100*hits/tries.length)+'%':'')
  }
  return `<section><h3>${nameOf(i)}</h3><p>2 pts · ${rate(2)} &nbsp; | &nbsp; 3 pts · ${rate(3)}</p>
  <svg class="shotMap" viewBox="0 0 600 360" role="img" aria-label="Mapa de arremessos de ${abbr(i)}">${courtLines().replace(/^<svg[^>]*>|<\/svg>$/g,'')}
  ${shots.map(([,kind,hit,x,y])=>hit?`<circle cx="${x}" cy="${y}" r="5" fill="#60f3af"/>`:`<path d="M${x-4} ${y-4}l8 8m0 -8l-8 8" stroke="#ff877e" stroke-width="3"/>`).join('')}</svg>
  <small>● Acerto · × Erro · posições simuladas, sem lances livres</small>${table(["Atleta","2 pts","3 pts"],[...new Set(shots.map(r=>r[5]))].map(k=>{const attempts=shots.filter(r=>r[5]===k);return `<tr><td>${data.names?.[t]?.[k]??data.box?.[t]?.[k]?.[5]??"-"}</td><td>${rate(2,attempts)}</td><td>${rate(3,attempts)}</td></tr>`}))}</section>`
 }).join('')+'</div>'
}
function saveShot(data,t,three,pts,k){
 const list=data.shots??=[]
 const angle=(list.length*137.508%160+10)*Math.PI/180
 const radius=three?273+(list.length*7%18):24+(list.length*31%193)
 list.push([t,three?3:2,pts>0,Math.round(300+radius*Math.cos(angle)),Math.round(41+radius*Math.sin(angle)),k])
}
