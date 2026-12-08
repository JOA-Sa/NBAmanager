let ring=ids.slice(),schedule=[]
for(let r=0;r<29;r++){
 schedule.push(ring.slice(0,15).map((a,j)=> (r+j)%2?[ring[29-j],a]:[a,ring[29-j]]))
 ring.splice(1,0,ring.pop())
}
schedule.push(...schedule.map(round=>round.map(([a,b])=>[b,a])))
schedule.push(...schedule.slice(0,12),...schedule.slice(29,41))
const legacySchedule=schedule

// Intercalar as três divisões mantém os rivais a distâncias múltiplas de três.
function seasonSchedule(year){
 const rounds=[], used=Array(15).fill(0), seen=new Map()
 const id=x=>5*(x%3)+(Math.floor(x/3)+(x%3)*(year-1))%5
 function game(a,b){
  const key=Math.min(a,b)*30+Math.max(a,b), n=seen.get(key)||0
  seen.set(key,n+1)
  // A ordem circular já equilibra os confrontos com três jogos.
  return n%2===0?[a,b]:[b,a]
 }
 // Cada turno interno deixa um time de folga por conferência.
 // Nos dois últimos, três times por lado disputam jogos interconferência.
 for(const [pass,shift] of [0,1,4,10].entries()){
  const skip=Math.max(0,pass-1)
  for(let r=0;r<15;r++){
   const row=[], east=x=>id((x+15)%15), west=x=>15+id((x+shift+15)%15)
   for(let d=1;d<=7;d++)if(d!==skip){
    row.push(game(east(r-d),east(r+d)),game(west(r-d),west(r+d)))
   }
   const cross=skip?[r-skip,r,r+skip]:[r]
   cross.forEach((x,k)=>{
    const y=cross[(k+1)%cross.length]
    row.push(game(east(x),west(y)))
    if(!r)used[(y-x+shift+15)%15]++
   })
   rounds.push(row)
  }
 }
 used.forEach((count,offset)=>{
  for(let n=count;n<2;n++)rounds.splice((offset*17+n*7)%rounds.length,0,
   Array.from({length:15},(_,x)=>game(id(x),15+id((x+offset)%15))))
 })
 return rounds
}
