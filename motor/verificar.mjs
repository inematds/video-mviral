// Amostra pequena, fora de ordem, com captura real pelo mesmo Chromium do render.
import {acharNavegador,subirServidor,abrirPagina} from '../ferramentas/render.mjs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
const ler=async nome=>JSON.parse(await readFile(new URL(nome,import.meta.url),'utf8'))
const arquivo=process.argv[2]||'historia.json'
const H=await ler(arquivo),T=await ler(H.tempos||'tempos.json')
const instantes=T.falas.map((f,i)=>{
  const grupos=H.legendas?.[f.id]?.split('|')
  if(grupos?.length>1){
    assert.equal(grupos.join(' ').trim().split(/\s+/).length,f.palavras.length)
    assert(grupos.every(g=>[2,3].includes(g.trim().split(/\s+/).length)))
  }
  assert(H.planos.some(p=>p.fala===f.id))
  assert(f.palavras.length>0&&f.fim>f.ini)
  if(i)assert(f.ini>=T.falas[i-1].fim)
  return f.ini+.63*(f.fim-f.ini)
})
assert(H.planos.filter(p=>p.fusao>0).length<=3)
const {srv,porta}=await subirServidor()
async function abrir(){return abrirPagina(acharNavegador(),'http://127.0.0.1:'+porta+'/motor/?render=1&historia='+encodeURIComponent(arquivo),1080,1920)}
async function capturar(pg,t){
  const png=await pg.avalia('(()=>{FILME.desenhar('+t+');return FILME.tela.toDataURL()})()')
  return createHash('sha256').update(Buffer.from(png.split(',')[1],'base64')).digest('hex')
}
let pg
try{
  pg=await abrir()
  const info=await pg.avalia(`(()=>{
    const gl=document.createElement('canvas').getContext('webgl2')
    const nome=gl.getExtension('WEBGL_debug_renderer_info')
    const F=FILME
    return [F.tela.width,F.tela.height,F.fps,F.duracao,gl.getParameter(nome.UNMASKED_RENDERER_WEBGL)]
  })()`)
  assert.deepEqual(info.slice(0,4),[1080,1920,30,T.duracao])
  console.log(info)
  const detalhes=T.falas.flatMap(f=>[.2,.94].map(u=>f.ini+u*(f.fim-f.ini)))
  const todos=[0,...instantes,...detalhes,(Math.round(T.duracao*30)-1)/30]
  // Em máquinas com limite de tempo, distribua a amostra entre execuções.
  const [parte,total]=String(process.argv[3]||'1/1').split('/').map(Number)
  assert(Number.isInteger(parte)&&Number.isInteger(total)&&parte>=1&&parte<=total&&total<=todos.length)
  const lista=todos.filter((_,i)=>i%total===parte-1)
  const hashes=new Map()
  const inicio=performance.now()
  for(const t of lista)hashes.set(t,await capturar(pg,t))
  const ms=(performance.now()-inicio)/lista.length
  console.log(lista.length+' quadros com PNG em um navegador, média '+ms.toFixed(1)+' ms')
  for(const t of lista.slice().reverse())assert.equal(await capturar(pg,t),hashes.get(t),'Ordem alterou t='+t)
  const audio=await pg.avalia(`(async()=>{
    const {taxa,esq,dir}=FILME.som()
    let pico=0,soma=0
    for(let i=0;i<esq.length;i++){
      pico=Math.max(pico,Math.abs(esq[i]),Math.abs(dir[i]))
      soma+=esq[i]**2+dir[i]**2
    }
    const {sincronizar}=await import('./tempo.js')
    const {trilha}=await import('./trilha.js')
    const H=FILME.historia,T=await (await fetch(H.tempos||'tempos.json')).json()
    const outro=trilha(H,T,sincronizar(H,T))
    return {taxa,amostras:esq.length,pico,rms:Math.sqrt(soma/(esq.length*2)),
      repetivel:esq.every((x,i)=>x===outro.esq[i]&&dir[i]===outro.dir[i])}
  })()`)
  assert.equal(audio.amostras,Math.ceil(T.duracao*44100))
  assert(audio.repetivel)
  assert(audio.pico<.2&&audio.rms>0)
  console.log(audio)
  await pg.fecha();pg=await abrir()
  for(const t of lista.slice().reverse())assert.equal(await capturar(pg,t),hashes.get(t),'Outro navegador alterou t='+t)
  console.log('Hashes PNG idênticos em ordem inversa e em outro navegador.')
}finally{await pg?.fecha();srv.close()}
