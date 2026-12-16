// Cada barra fixa uma quebra editorial, sem alterar o alinhamento da locução.
export function preparar(H,falas){
  return falas.flatMap(f=>{
    const lista=H.legendas?.[f.id]?.split('|').map(s=>s.trim().split(/\s+/))
    let blocos=[]
    if(lista?.flat().length===f.palavras.length&&lista.every(l=>l.length>=2&&l.length<4))blocos=lista
    else{
      const palavras=lista?.flat().length===f.palavras.length?lista.flat():f.palavras.map(w=>w.p)
      while(palavras.length)blocos.push(palavras.splice(0,palavras.length===3||palavras.length>4&&/[.!?,]$/.test(palavras[2])?3:2))
    }
    let i=0
    return blocos.flatMap(grupo=>grupo.map((p,indice)=>({...f.palavras[i++],grupo,indice})))
  })
}

export function legendar(c,palavras,t,estilo={}){
  const j=Math.max(0,palavras.findLastIndex(w=>w.ini<=t)),w=palavras[j]
  if(!w||t>w.fim+.17&&j<palavras.length-1)return
  c.save()
  c.translate(510,estilo.y??1460)
  c.font='900 '+(estilo.tamanho||84)+'px "DejaVu Sans",sans-serif'
  c.textAlign='left';c.textBaseline='middle'
  const longo=w.grupo.join('').replace(/[^\p{L}]/gu,'').length>(estilo.maxLetras||17)
  const linhas=longo&&w.grupo.length===3?[w.grupo.slice(0,2),w.grupo.slice(2)]:[w.grupo]
  const esp=c.measureText(' ').width
  c.lineWidth=17;c.strokeStyle='#08050d';c.lineJoin='round'
  let indice=0
  linhas.forEach((linha,j)=>{
    c.save()
    const larguras=linha.map(s=>c.measureText(s).width)
    const largura=larguras.reduce((a,b)=>a+b)+esp*(larguras.length-1)
    c.scale(Math.min(1,840/largura),1)
    const y=linhas.length===1?0:j?42:-46
    let x=-largura/2
    linha.forEach((s,i)=>{
      c.strokeText(s,x,y)
      c.fillStyle=indice++===w.indice?(estilo.destaque||'#FACC15'):'white'
      c.fillText(s,x,y);x+=larguras[i]+esp
    })
    c.restore()
  })
  c.restore()
}
