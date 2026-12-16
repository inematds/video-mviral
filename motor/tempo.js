// Mapeamento monotônico da fração de roteiro para o relógio da locução.
// Os marcos intermediários são inícios de palavras, numeradas a partir de 1.
const {mistura,trecho}=Filme
export function sincronizar(H,T){
  const falas=new Map(T.falas.map(f=>[f.id,f]))
  return H.planos.map((p,i)=>{
    const f=falas.get(p.fala)
    if(!f||!(f.fim>f.ini))throw Error('Fala ausente ou inválida: '+p.fala)
    const marcos=[[0,f.ini]]
    for(const [q,n] of H.marcos?.[f.id]||[]){
      const t=f.palavras[n-1]?.ini
      if(q>marcos.at(-1)[0]&&q<1&&t>marcos.at(-1)[1]&&t<f.fim)marcos.push([q,t])
    }
    marcos.push([1,f.fim])
    function converter(x,a,b){
      const j=Math.max(1,marcos.findIndex(m=>m[a]>=x))
      if(x>=marcos.at(-1)[a])return marcos.at(-1)[b]
      const m=marcos[j-1],n=marcos[j]
      return mistura(m[b],n[b],trecho(x,m[a],n[a]))
    }
    const de=p.de??0,ate=p.ate??1
    const tempo=u=>converter(mistura(de,ate,u),0,1)
    const inicio=tempo(0),fim=tempo(1)
    const fusao=p.transicao?0:(fim-inicio)*(p.fusao??0)
    function fracao(t){
      if(i===H.planos.length-1&&T.duracao>fim){
        // Usa o respiro da voz para terminar o movimento no último quadro.
        const q=p.cauda??.8
        if(t>tempo(q))return mistura(q,1,trecho(t,tempo(q),T.duracao-1/(H.fps||30)))
      }
      return trecho(converter(t,1,0),de,ate)
    }
    if(!(fim>inicio))throw Error('Plano sem duração: '+p.fala)
    // Uma única sequência alimenta imagem, som e reação dos figurantes.
    const sinais=p.sinais
    const batidas=!sinais?[]:sinais.palavras
      ? sinais.palavras.map(n=>f.palavras[n-1].ini)
      : sinais.fracoes.map(tempo)
    function estado(t){
      const numero=batidas.findLastIndex(b=>t>=b)+1
      const antes=batidas[numero-1],depois=batidas[numero]??fim
      const fase=numero?trecho(t,antes,Math.min(depois,antes+(sinais.duracao??.4))):1
      return {numero,pulso:fase<.48?1-Filme.suave(trecho(fase,.18,.48)):0}
    }
    return {p,inicio,fim,fusao,fracao,tempo,batidas,estado}
  })
}
