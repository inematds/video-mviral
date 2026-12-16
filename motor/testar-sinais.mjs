// Teste de integração do relógio da história e do sintetizador, sem navegador.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
const ler=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)))
globalThis.window=globalThis
globalThis.location={search:'?render=1'}
await import('../comum/filme.js')
await import('../comum/som.js')
const {sincronizar}=await import('./tempo.js')
const {trilha}=await import('./trilha.js')
const H=ler('historia-espelho.json'),tempos=ler(H.tempos)
for(const f of ler('../roteiro/falas-espelho.json')){
  assert.equal(H.legendas[f.id].replaceAll('|',' '),f.legenda)
  assert.equal(tempos.falas.find(g=>g.id===f.id).palavras.map(w=>w.p).join(' '),f.legenda)
}
function testar(T){
  const planos=sincronizar(H,T)
  const [torre,primeira,contagem]=planos.filter(p=>p.batidas.length)
  assert.equal(torre.p.fala,'e08')
  assert.equal(primeira.p.fala,'e13')
  assert.equal(primeira.batidas.length,1)
  assert.equal(contagem.p.fala,'e14')
  const palavras=T.falas.at(-1).palavras.map(w=>w.ini)
  assert.equal(palavras.length,7)
  assert.deepEqual(contagem.batidas,palavras)
  assert.deepEqual(contagem.p.frente.filter(a=>a.reacao).map(a=>a.reacao),[1,2,3,4,5,6,7])
  for(const pl of [torre,primeira,contagem]){
    const acesos=[]
    let aceso=false
    for(let j=Math.ceil(pl.inicio*30);j<pl.fim*30;j++){
      const {numero,pulso}=pl.estado(j/30)
      if(!aceso&&pulso>.5)acesos.push(numero)
      aceso=pulso>.5
    }
    assert.deepEqual(acesos,pl===primeira?[1]:[1,2,3,4,5,6,7])
  }
  const {esq,dir,taxa}=trilha(H,T,planos)
  for(const inicio of [...primeira.batidas,...palavras]){
    const i=Math.floor(inicio*taxa)
    // Nenhum clique antecipado. Transiente audível nos primeiros 4 ms.
    assert(esq.subarray(i-350,i).every(x=>x===0))
    assert(dir.subarray(i,i+176).some(x=>Math.abs(x)>.025))
  }
  const soMusica=planos.map(q=>({...q,p:{...q.p,sons:[]},batidas:[]}))
  const musica=trilha(H,T,soMusica)
  for(const id of ['e08','e13']){
    const a=planos.find(p=>p.p.fala===id).inicio,b=planos.findLast(p=>p.p.fala===id).fim
    for(const lado of [musica.esq,musica.dir])assert(lado.subarray(Math.ceil(a*taxa),Math.floor(b*taxa)).every(x=>x===0))
  }
  console.log({duracao:T.duracao,clarões:torre.batidas,primeira:primeira.batidas,contagem:palavras})
}
testar(tempos)
const curto=structuredClone(tempos)
let fim=0
for(const f of curto.falas){
  const dt=f.ini-fim
  for(const x of [f,...f.palavras]){x.ini-=dt;x.fim-=dt}
  fim=f.fim+.04
}
curto.duracao=fim+.25
testar(curto)
