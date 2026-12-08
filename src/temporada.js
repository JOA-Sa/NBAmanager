function createDraft(){
 if(s.draft||s.post?.champ==null)return
 let qualified=s.post.rounds[2].flatMap(m=>[m.a,m.b])
 let worst=standings().reverse().map(t=>t.i),pool=worst.filter(i=>!qualified.includes(i)),order=[]
 let weights=[140,140,140,125,105,90,75,60,45,30,20,15,10,5]
 for(let n=0;n<4;n++){
 let roll=Math.random()*weights.reduce((a,b)=>a+b,0),j=0
 while(j<weights.length-1&&roll>=weights[j])roll-=weights[j++]
 order.push(pool.splice(j,1)[0]);weights.splice(j,1)
 }
 order.push(...pool,...worst.filter(i=>qualified.includes(i)))
 order.push(...worst)
 let pk=s.picks?.[s.year]
 if(pk)order=order.map((orig,idx)=>pk[idx<30?0:1]?.[orig]??orig)
 let r1=order.slice(0,30)
 for(const i of ids){
  if(!s.penalties?.[i]?.pickDrop)continue
  const idx=r1.indexOf(i)
  if(idx>=0&&idx<29){r1.splice(idx,1);r1.push(i);addNews('DRAFT',nameOf(i)+' teve a escolha de 1ª rodada rebaixada para #30 por punição salarial.',i)}
 }
 order=[...r1,...order.slice(30)]
 let prospects=draftPool(2026+s.year)
 s.draft={order,prospects:prospects.sort((a,b)=>b.rating-a.rating),picks:[],revealed:0}
 persist()
}
function cpuPick(){
 let d=s.draft
 while(d.picks.length<d.order.length&&d.order[d.picks.length]!==s.id){
  const i=d.order[d.picks.length],plan=strategy(i)
  const score=p=>p.rating+(talent(p)-p.rating)*(['Reconstrução','Desenvolvimento'].includes(plan)?.48:.16)+(s.rosters[i][p.position].rating<78?2:0)
  const best=d.prospects.slice(0,14).sort((a,b)=>score(b)-score(a))[0]
  d.picks.push(d.prospects.splice(d.prospects.indexOf(best),1)[0])
 }
}
function pick(uid){
 let d=s.draft,j=d.prospects.findIndex(p=>p.uid===uid)
 if(j<0||d.order[d.picks.length]!==s.id)return
 let p=d.prospects[j],k=p.position+5
 if(!confirm('Selecionar '+p.name+' para o elenco da próxima temporada?'))return
 d.picks.push(d.prospects.splice(j,1)[0]);addNews('DRAFT',abbr(s.id)+' selecionou '+p.name+' na escolha '+d.picks.length+'.',s.id);cpuPick();persist();render()
}
function draftView(){return draftScreen()}




function releasePlayer(p,i,reason){
 delete p.option;delete p.keepOption;delete p.extended
 p.lastTeam=i;p.releasedYear=s.year
 p.years=2;p.salary=ask(p);p.out=0;p.tenure=0
 s.free.push(p)
 if(i===s.id)s.moves.unshift(p.name+' · '+reason)
}
function retires(p){
 if(p.age<35)return false
 return p.age>=44||Math.random()<Math.max(.02,(p.age-34)**2/100+(80-p.rating)*.008)
}
function trimTeam(t,i){
 while(t.length>18){
  const cut=t.map((p,k)=>({k,score:p.rating+(p.rookieYear===s.year?30:0)}))
   .filter(x=>x.k>=10).sort((a,b)=>a.score-b.score)[0]
  releasePlayer(t.splice(cut.k,1)[0],i,'dispensado por limite de elenco')
 }
}
function rebuildRotation(t,i){
 const pool=t.splice(0)
 for(let k=0;k<10;k++){
  const q=k%5
  let p=pool.filter(x=>x.position===q).sort((a,b)=>b.rating-a.rating)[0]
  if(p)pool.splice(pool.indexOf(p),1)
  else{
   // Reposição de emergência por um ano, sem recontratar quem acabou de sair.
   const j=s.free.findIndex(x=>x.position===q&&x.lastTeam!==i&&x.rating<=76&&x.releasedYear!==s.year)
   if(j>=0){p=s.free.splice(j,1)[0];p.years=1;p.salary=ask(p);p.tenure=0}
   else p={uid:4000000+s.year*1000+i*20+k,name:first[(i+k+s.year)%21]+' '+last[(i*7+k)%23]+' Jr. '+s.year,
    position:q,age:21+k%4,rating:68+k%4,years:1,salary:1,tenure:0}
  }
  t.push(p)
 }
 t.push(...pool)
 trimTeam(t,i)
}
function onboard(){
 let d=s.draft
 d.picks.forEach((p,j)=>signPick(d.order[j],p));s.free.push(...d.prospects.filter(p=>p.projected))
 s.free.sort((a,b)=>b.rating-a.rating)
 s.rosters.forEach(rebuildRotation)
 // Os clubes da CPU disputam os melhores livres para completar a rotação.
 for(let round=0;round<5;round++)for(const i of ids){
  const t=s.rosters[i]
  if(i===s.id||t.length>=15)continue
  const j=s.free.findIndex(p=>p.rating<82&&p.lastTeam!==i&&p.lastTeam!==s.id&&ask(p)+payroll(i)<=CAP)
  if(j<0)continue
  const p=s.free.splice(j,1)[0];p.tenure=0;p.years=2;p.salary=ask(p);t.push(p);sortDepth(i)
 }
 for(const p of s.rosters.flat()){p.prevRating??=p.rating;p.tenure??=0;p.energy=100;p.morale=80;p.out=0}
 s.free.sort((a,b)=>Number(b.lastTeam===s.id&&b.releasedYear===s.year)-Number(a.lastTeam===s.id&&a.releasedYear===s.year)||b.rating-a.rating);s.free.length=Math.min(350,s.free.length);delete s.draft
}
function contractControls(){
 const p=s.free[target.k]
 return `<p><label>Oferta anual (US$ mi) <input type="number" min="${salaryRange(p)[0]}" max="${salaryRange(p)[1]}" value="${target.bid}" onchange="target.bid=+this.value;render()"></label> <label>Anos <select onchange="target.term=+this.value;render()">${[1,2,3,4].map(n=>`<option ${target.term===n?'selected':''}>${n}</option>`).join('')}</select></label> <label>Último ano <select onchange="target.option=this.value;render()">${[["","Garantido"],["player","Opção do atleta"],["team","Opção da franquia"]].map(([v,l])=>`<option value="${v}" ${target.option===v?"selected":""}>${l}</option>`).join("")}</select></label></p>`
}
