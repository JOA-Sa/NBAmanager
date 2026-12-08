const paths=[
'M3 10L12 3L21 10V21H15V14H9V21H3Z',
'M3 4H21V20H3Z M12 4V20 M3 10H21 M8 4V10 M16 4V10',
'M4 5H20V21H4Z M8 3V7 M16 3V7 M4 10H20 M8 14H10 M14 14H16',
'M4 5H20V19H4Z M4 10H20 M4 15H20 M9 5V19',
'M4 20V13H7V20Z M11 20V4H14V20Z M18 20V9H21V20Z',
'M7 3H17V9A5 5 0 0 1 7 9Z M7 5H3Q3 12 8 12 M17 5H21Q21 12 16 12 M12 14V20 M7 21H17',
'M3 6H21V20H3Z M8 6V3H16V6 M3 11H21 M10 11V14H14V11',
'M3 7H21L17 3 M21 17H3L7 21',
'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
'M4 21V18Q4 14 10 14T16 18V21 M10 4A4 4 0 1 0 10.01 4 M17 5Q22 8 17 11 M18 14Q22 15 21 20',
'M3 4H17V20H5Q3 20 3 18Z M17 8H21V18Q21 20 19 20H16 M7 8H13 M7 12H13 M7 16H11',
'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12 M3 12H21 M12 3V21 M5 6Q12 12 5 18 M19 6Q12 12 19 18']
paths[11]='M3 5H21V19H3Z M3 5L12 13L21 5'
paths[12]='M3 21H21 M5 21V10H19V21 M3 10L12 3L21 10 M9 13V18 M15 13V18'
const icon=k=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
let pickNew=false
function chooseClub(i){
 document.querySelectorAll('.franchise').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.team)===i))
 const roster=league[i]
 document.getElementById('clubInfo').innerHTML=badge(i)+'<h2>'+nameOf(i)+'</h2><p>'+conf(i)+' &middot; '+roster.length+' atletas</p><div class="clubRoster">'+roster.map(([name,p,age])=>'<div><strong>'+pos[p]+'</strong>'+name+'<small>'+age+' anos</small></div>').join('')+'</div>'
 const btn=document.getElementById('beginClub')
 btn.disabled=false
 btn.onclick=()=>{pickNew=false;start(i,document.getElementById('careerName').value.trim())}
}
function randomClub(){
 const options=document.querySelectorAll('.franchise:not([hidden])')
 if(options.length)options[Math.floor(Math.random()*options.length)].click()
}
function filterTeams(){
 const query=(document.getElementById('teamQuery')?.value||'').trim().toLowerCase()
 const side=document.querySelector('.filters .active')?.dataset.side||''
 let count=0
 document.querySelectorAll('.franchise').forEach(el=>{
  const i=Number(el.dataset.team)
  el.hidden=!!((side&&conf(i)!==side)||!teams[i].toLowerCase().includes(query))
  if(!el.hidden)count++
 })
 const c=document.getElementById('teamCount')
 if(c)c.textContent=count?count+(count===1?' franquia':' franquias'):'Nenhuma franquia encontrada'
}
function home(){
 s=null;app.removeAttribute('style')
 const savesList=saves.length
  ?saves.map((x,k)=>`<button class="save" style="--club:#${colors[x.id]};--stripe:#${accents[x.id]}" onclick="openSave(${k})">${badge(x.id)}<span><b>${String(x.careerName||nameOf(x.id)).replaceAll("&","&amp;").replaceAll("<","&lt;")}</b><small>${abbr(x.id)} &middot; Temporada ${x.year||1} · ${x.games.length}/${x.lengthReg||82} jogos</small><progress aria-label="Temporada" max="${x.lengthReg||82}" value="${x.games.length}"></progress></span><span class="save-go">Abrir ▶</span></button>`).join('')
  :`<p class="empty-saves">Nenhum jogo salvo ainda. Clique em <b>★ Novo jogo</b> para começar.</p>`
 if(pickNew){app.innerHTML=`<section class="clubScreen"><div class="clubList"><div class="clubTools"><div><h2>Escolha sua franquia</h2><small id="teamCount" aria-live="polite">30 franquias</small></div>
  <div class="filters">${['','Leste','Oeste'].map(v=>`<button data-side="${v}" class="${v?'':'active'}" onclick="this.parentNode.querySelector('.active').classList.remove('active');this.classList.add('active');filterTeams()">${v||'Todas'}</button>`).join('')}</div>
  <input type="search" id="teamQuery" aria-label="Buscar franquia" placeholder="Buscar franquia ou sigla" oninput="filterTeams()">
  <button onclick="randomClub()">Aleat&oacute;rio</button><button onclick="pickNew=false;home()">← Voltar</button></div>
  <div class="franchises">${ids.map(i=>`<button class="franchise" data-team="${i}" style="--club:#${colors[i]}" aria-pressed="false" onclick="chooseClub(${i})">${badge(i)}<span><b>${nameOf(i)}</b></span></button>`).join('')}</div></div><div class="clubPanel"><div id="clubInfo" aria-live="polite"><h2>Selecione um escudo</h2><p>Confira o elenco antes de iniciar.</p></div><label>Nome da carreira<input id="careerName" maxlength="30" placeholder="Nome da franquia"></label><button class="cta" id="beginClub" disabled>Come&ccedil;ar &#9654;</button></div></section>`;return}
 app.innerHTML=`<section class="tela-ini">${arenaBackdrop()}
  <div class="ini-esq">
   <div class="ini-logo">${icon(11)}</div>
   <h1>NBA<i>manage</i></h1>
   <small class="ini-ver">Modo Franquia · Temporada 2026–27</small>
   <div class="ini-botoes">
    <button class="cta" onclick="pickNew=true;home()">★ Novo jogo</button>
    <button onclick="document.getElementById('loadFile').click()">📂 Importar carreira</button>
    <button onclick="exportSaves()" ${saves.length?'':'disabled'}>💾 Exportar</button>
    <input id="loadFile" type="file" accept=".json" hidden onchange="importSaves(this)">
   </div>
   ${warning?`<p class="ini-warn" role="alert">${warning}</p>`:''}
   <small class="ini-foot">Monte o elenco, negocie trocas e dispute o título.</small>
  </div>
  <div class="ini-dir">
   <h2>Jogos salvos · ${saves.length}</h2><div class="careers">${savesList}</div>${careerTools()}
  </div>
 </section>`
}
function arenaBackdrop(){
 const lights=Array.from({length:26},(_,i)=>{
  const x=20+i*56,y=22+105*Math.sin(i*Math.PI/25)
  return `<g transform="translate(${x} ${y})"><circle r="70" fill="url(#halo)"/><rect x="-16" width="32" height="5" rx="2" fill="#e5f6ff"/></g>`
 }).join('')
 return `<svg class="arenaBackdrop" aria-hidden="true" viewBox="0 0 1440 810" preserveAspectRatio="xMidYMid slice">
 <defs>
 <radialGradient id="halo"><stop stop-color="#8ed6ff" stop-opacity=".8"/><stop offset="1" stop-color="#247bff" stop-opacity="0"/></radialGradient>
 <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#c59058"/><stop offset="1" stop-color="#50372c"/></linearGradient>
 <pattern id="crowd" width="53" height="17" patternUnits="userSpaceOnUse"><path stroke="#5678ac" stroke-width="3" stroke-dasharray="3 6 5 8 4 7" d="M0 5h53M5 13h48"/><circle cx="19" cy="11" r="1.6" fill="#e5ebff"/></pattern>
 </defs>
 <path fill="#071328" d="M0 0h1440v810H0z"/>
 <path fill="url(#crowd)" opacity=".6" d="M0 140Q720 535 1440 140V605H0Z"/>
 <g fill="none" stroke="#3c83db" stroke-width="7"><path d="M0 235Q720 585 1440 235M0 390Q720 620 1440 390M0 540Q720 640 1440 540"/></g>
 ${lights}
 <path fill="url(#wood)" d="M0 595H1440V810H0Z"/>
 <g stroke="#efd7af" stroke-width="4" fill="none"><path d="M720 595V810M0 625H1440M0 787H1440"/><ellipse cx="720" cy="696" rx="178" ry="47"/><ellipse cx="720" cy="696" rx="165" ry="43"/></g>
 <g id="basket"><path stroke="#7891b4" stroke-width="12" fill="none" d="M55 604L92 450H173"/><path stroke="#dfecff" stroke-width="5" fill="#91caff33" d="M171 402l36 6v68l-36 -8z"/><path stroke="#edf3ff" stroke-width="2" fill="none" d="M193 465l7 27h24l7-27m-31 0 12 27 13-27"/><ellipse cx="212" cy="464" rx="21" ry="4" stroke="#ff6927" stroke-width="5" fill="none"/></g>
 <use href="#basket" transform="translate(1440 0) scale(-1 1)"/></svg>`
}
