import {preparar,legendar} from './legenda.js'
import {oclusao} from './percurso.js'
import {sincronizar} from './tempo.js'
import * as T from '../vendor/three/three.module.js'
import {construir} from './mundo.js'
import {pincel} from './desenho.js'
import {bazar} from './bazar.js'
import {frente} from './frente.js'
import {trilha} from './trilha.js'

const {mistura,trecho,suave,sorteio}=Filme
// Trilhas de valores escalares, vetores ou estados discretos. Os pontos são
// frações do plano. A tangente é nula no encontro das curvas.
function valor(v,u){
  if(!v?.chaves)return v
  const k=v.chaves
  const j=k.findIndex(([q])=>q>u)
  if(j<1)return k[j===0?0:k.length-1][1]
  const [a,x]=k[j-1],[b,y]=k[j]
  if(typeof x!=='number'&&(!Array.isArray(x)||typeof x[0]!=='number'))return x
  const r=trecho(u,a,b),f=v.linear?r:suave(r)
  return Array.isArray(x)?x.map((z,i)=>mistura(z,y[i],f)):mistura(x,y,f)
}
Filme.criar({largura:1080,altura:1920,fps:30,async montar({historia:H,tela,largura,altura}){
  const dados=await (await fetch(H.tempos||'tempos.json',{cache:'no-store'})).json()
  const {falas,duracao}=dados
  window.FILME.duracao=duracao
  const c=tela.getContext('2d',{alpha:false,willReadFrequently:true})
  const render=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
  render.setSize(largura,altura,false)
  const r=sorteio(H.semente)
  const graos=Array.from({length:135},()=>[r(),r(),r(),r()])
  const planos=sincronizar(H,dados)
  const palavras=preparar(H,falas)
  function pintar(i,t,op){
    const pl=planos[i]
    const {p}=pl,u=pl.fracao(t)
    pl.mundo??=construir(p,H,valor)
    const fim=planos[i+1]?.inicio??duracao-1/30
    const v=trecho(t,pl.inicio,fim)
    const passagem=oclusao(planos,i,t)
    const projetar=pl.mundo(render,u,t,v,passagem)
    const ctx=op===1?c:camada
    ctx.reset();ctx.scale(largura/1080,altura/1920)
    ctx.drawImage(render.domElement,0,0,1080,1920)
    const {linha,oval,ret,faixa}=pincel(ctx)
    for(const [a,b,j,v] of graos){
      if(p.chuva){
        const y=(b+t*(.76+j))%1*2040
        const x=a*1380-y*.12
        linha(x,y,x-11,y+60*v,(1.8+j)*Number(p.chuva),'#c8eaffb3')
      }else{
        oval((a+t*.016*j)%1*1080,1920*(1-(b+t*.023*v)%1),.7+2*j,.7+2*j,'#ffefc780')
      }
    }
    ret(0,0,1080,1920,faixa(0,0,0,1920,'#0e0c3259','#07032a00','#07032a00','#0803238a'))
    ctx.save()
    if(passagem){
      // Também esconde os adereços bidimensionais atrás do primeiro plano.
      const x=passagem.fase*passagem.sentido*.51
      const borda=.65,raio=passagem.tipo==='coluna'?.225:.211
      const lado=Math.sign(x)||1
      const a=Math.atan2(x,borda)-lado*Math.asin(raio/Math.hypot(x,borda))
      const corte=540+2156*Math.tan(a)
      ctx.beginPath();ctx.rect(lado>0?0:1080,0,lado>0?corte:corte-1080,1920);ctx.clip()
    }
    const {numero,pulso}=pl.estado(t)
    for(const a of p.frente||[]){
      const obj=Object.fromEntries(Object.entries(a).map(([k,v])=>[k,valor(v,u)]))
      if(obj.sinal)obj[obj.sinal]=pulso
      if(obj.contador)obj.numero=numero
      if(obj.reacao&&obj.reacao<=numero){
        Object.assign(obj,{expressao:'chocado',firme:1,atento:true,cabeca:0})
        if(obj.reacao===numero){obj.y-=pulso*24;obj.s*=1+.13*pulso}
      }
      if(obj.ancora){
        const [x,y]=projetar(obj.ancora)
        obj.x+=x-obj.origem[0];obj.y+=y-obj.origem[1]
      }
      if(obj.anexo){
        const [x,y,s]=projetar(obj.anexo)
        if(s<=0)continue
        obj.x=x;obj.y=y;obj.s=(obj.s??1)*s
      }
      ctx.save();ctx.globalAlpha=obj.op??1
      ctx.translate(obj.x??510,obj.y??800);ctx.rotate(obj.rot||0);ctx.scale(obj.s??1,obj.s??1)
      if(obj.bazar)bazar(ctx,obj,t,u,H,projetar)
      else frente(ctx,obj,t,u,H.cores)
      ctx.restore()
    }
    ctx.restore()
    if(op<1){c.save();c.globalAlpha=op;c.drawImage(ctx.canvas,0,0,1080,1920);c.restore()}
  }
  const cv=document.createElement('canvas');cv.width=largura;cv.height=altura
  const camada=cv.getContext('2d',{alpha:false,willReadFrequently:true})
  function desenhar(t){
    const i=Math.max(0,planos.findLastIndex(q=>q.inicio<=t))
    const prox=planos[i+1],p=planos[i]
    pintar(i,t,1)
    if(prox&&p.fusao&&t>prox.inicio-p.fusao){
      pintar(i+1,t,suave(trecho(t,prox.inicio-p.fusao,prox.inicio)))
    }
    const {texto,ret}=pincel(c)
    const vinheta=c.createRadialGradient(518,827,348,526,860,1180)
    vinheta.addColorStop(0,'#140d3200');vinheta.addColorStop(1,'#0f042558')
    ret(0,0,1080,1920,vinheta)
    c.save();c.globalAlpha=.55;texto(H.marca||'',530,94,31,'white',400,4);c.restore()
    if(p.fracao(t)<=(p.p.legendaAte??1))legendar(c,palavras,t,H.legenda)
  }
  return {desenhar,som:()=>trilha(H,dados,planos)}
}})
