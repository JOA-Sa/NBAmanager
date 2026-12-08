const key='nbamanage-v1',app=document.getElementById('app')
const trashKey=key+'-removed'
function careerTools(){
 const clubs=[...new Set(saves.map(x=>x.id))]
 let count=0
 try{count=JSON.parse(localStorage.getItem(trashKey)||'[]').length}catch{}
 return `<div class="careerTools">${clubs.length>1?`<label>Manter somente <select id="keepClub"><option value="">Escolha a franquia</option>${clubs.map(i=>`<option value="${i}">${nameOf(i)}</option>`).join('')}</select></label><button onclick="keepClubSaves(document.getElementById('keepClub').value)">Excluir outras carreiras</button>`:''}${count?`<button onclick="restoreCareers()">Restaurar excluídas (${count})</button>`:''}</div>`
}
function keepClubSaves(value){
 if(value==='')return
 const id=Number(value),keep=saves.filter(x=>x.id===id),removed=saves.filter(x=>x.id!==id)
 if(!ids.includes(id)||!keep.length||!removed.length)return
 if(!confirm('Manter '+keep.length+' de '+nameOf(id)+' e mover '+removed.length+' para a lixeira?'))return
 try{
  const old=localStorage.getItem(trashKey)||'[]'
  const backup=JSON.stringify([...JSON.parse(old),...removed])
  localStorage.setItem(trashKey,backup)
  if(localStorage.getItem(trashKey)!==backup)throw Error()
  try{localStorage.setItem(key,JSON.stringify(keep))}catch(e){localStorage.setItem(trashKey,old);throw e}
  saves=keep;warning=''
 }catch{warning='Não foi possível guardar a cópia de recuperação. Carreiras mantidas.'}
 home()
}
function restoreCareers(){
 try{
  const restored=[...saves,...JSON.parse(localStorage.getItem(trashKey)||'[]')]
  localStorage.setItem(key,JSON.stringify(restored))
  saves=restored;localStorage.removeItem(trashKey);warning=''
 }catch{warning='Não foi possível restaurar. Confira o espaço disponível no navegador.'}
 home()
}
let saves=[],s,page=0,warning=''
try{saves=JSON.parse(localStorage.getItem(key)||'[]')}catch{warning='Armazenamento indisponível.'}
function persist(){try{localStorage.setItem(key,JSON.stringify(saves));warning=''}catch{warning='Não foi possível salvar. Mantenha esta aba aberta.'}}
function start(i,careerName=""){s={careerName,calendar:2,expanded:true,real:true,lengthReg:82,id:i,minutes:Array(5).fill(32),games:[],style:0};saves.push(s);persist();openSave(saves.length-1)}
function openSave(k){s=saves[k];setup();page=0;render()}
const badge=i=>`<span class="badge" style="--color:#${colors[i]}">${abbr(i)}<img loading="lazy" alt="" src="https://cdn.nba.com/logos/nba/${nbaIds[i]}/global/L/logo.svg" onerror="this.remove()"></span>`
function exportSaves(){
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(saves)],{type:'application/json'}))
 a.download='nbamanage-saves.json';a.click()
}
function importSaves(input){
 let f=input.files?.[0];if(!f)return
 let r=new FileReader()
 r.onload=()=>{
  try{
   let data=JSON.parse(r.result)
   if(!Array.isArray(data))throw 0
   saves=data;persist();home()
  }catch{alert('Arquivo de save inválido.')}
 }
 r.readAsText(f)
}
