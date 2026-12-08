const fs=require('node:fs')
const path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'src',f),'utf8').replaceAll('\r\n','\n')
const parts=["dados","calendario","jogadores","base","diretoria","draft","quadra","temporada","liga","mercado","mensagens","tatica","premios","gestao","salvamento","inicio","transmissao","simulacao","interface","financas"]
const code=parts.map(name=>read(name+'.js')).join('\n')
new Function(code)
const html=read('modelo.html').replace('</style>',()=>read('visual.css')+'\n</style>').replace('<!-- GAME -->',()=>code)
const file=path.join(__dirname,'NBAmanage.html')
if(process.argv.includes('--check')){
 if(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')!==html)throw Error('Execute node build.cjs')
}else fs.writeFileSync(file,html)
