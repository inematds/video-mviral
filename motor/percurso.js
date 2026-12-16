// Interpolação cúbica monotônica por componente. A câmera conserva a velocidade
// ao passar por uma chave e freia nos extremos sem ultrapassar o destino.
export function percurso(chaves,u){
  const j=chaves.findIndex(([q])=>q>u)
  if(j<1)return chaves[j===0?0:chaves.length-1][1]
  const [a,x]=chaves[j-1],[b,y]=chaves[j],h=b-a,v=(u-a)/h
  return x.map((z,i)=>{
    function velocidade(k){
      const [t,p]=chaves[k],[s,q]=chaves[k+1]
      return (q[i]-p[i])/(s-t)
    }
    function tangente(k){
      if(k===0||k===chaves.length-1)return 0
      const e=velocidade(k-1),d=velocidade(k)
      return e*d<=0?0:2*e*d/(e+d)
    }
    return z+(y[i]-z)*v*v*(3-2*v)+h*v*(1-v)*((1-v)*tangente(j-1)-v*tangente(j))
  })
}

// Janela simétrica de oclusão. A troca de cenário ocorre atrás do objeto.
export function oclusao(planos,i,t){
  for(const j of [i-1,i]){
    const p=planos[j],q=planos[j+1],obj=p?.p.transicao
    if(!obj||!q)continue
    const fase=(t-q.inicio)/(Math.min(q.inicio-p.inicio,q.fim-q.inicio)*(obj.fracao||.06))
    if(Math.abs(fase)<1)return {sentido:1,...obj,fase}
  }
}
