import {vila} from './vila.js'
import {equino} from './feira.js'
import {percurso} from './percurso.js'
import * as T from '../vendor/three/three.module.js'
import {pincel,tinta,ouro,papel,vela,bacia,impressao} from './desenho.js'
import {boneco} from './elenco.js'

const cubo=new T.BoxGeometry(), plano=new T.PlaneGeometry()
const torno=new T.CylinderGeometry(1,1,1,20), esfera=new T.SphereGeometry(1,16,12)
const arco=new T.TorusGeometry(1,.069,8,36,Math.PI)
const roda=new T.TorusGeometry(1,.082,8,32)
const lados=[-1,1], marfim='#ffe1b0', bronze='#c88336', vinho='#722338', madeira='#793723', azul='#194d68'
const mapas=new Map()
function textura(w,h,pintar){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const c=cv.getContext('2d',{willReadFrequently:true});pintar?.(pincel(c),c)
  const mapa=new T.CanvasTexture(cv);mapa.colorSpace=T.SRGBColorSpace
  return mapa
}
function padrao(id,fn,w=512,h=512){
  if(!mapas.has(id))mapas.set(id,textura(w,h,fn))
  return mapas.get(id)
}
function piso(rua){
  return padrao(rua?'pedra':'ladrilho',({ret,oval,local,faixa})=>{
    const r=Filme.sorteio(23),n=rua?16:6,L=768/n
    ret(0,0,768,768,'#564050')
    for(let j=0;j<n;j++)for(let i=-1;i<n;i++){
      const x=L*i+(rua?j%2*L/2:0),y=L*j
      let cor=rua?Filme.hex('#5d627e','#dcaba1',r()):((i+j)%2?'#f7c79a':'#67405a')
      ret(x+1,y+1,L-2,L-2,faixa(x,y,x+L,y+L,Filme.hex(cor,papel,.2),cor,Filme.hex(cor,tinta,.22)),2,'#351f34',rua?8:2)
      if(!rua){
        ret(x+7,y+7,L-14,L-14,null,2,'#ffc68288')
        local(x,y,1,Math.PI/4,()=>{ret(-18,-18,36,36,'#492d37',3,'#dea354');ret(-8,-8,16,16,'#dda452')})
      }
    }
    for(let i=0;i<3200;i++)oval(r()*768,r()*768,r()*4,r()*2,r()<.5?'#ffd5a116':'#220a2b11')
  },768,768)
}
function vidros(noite){
  return padrao('vidro'+noite,({ret,linha,oval,faixa,luz})=>{
    ret(0,0,256,512,faixa(0,0,0,512,...(noite?['#071531','#2e5893','#82bad7']:['#2f9ae1','#fffad2','#ffb363'])))
    if(!noite)luz(156,240,202,'#fffff0')
    for(let i=0;i<10;i++)ret(i*28,350+36*Math.sin(i*7),27,212,'#29528355')
    for(let i=0;i<6;i++)linha(0,i*95,256,i*95,7,'#542f37')
    for(let i=1;i<4;i++)linha(i*64,0,i*64,512,i===2?9:4,'#49334a')
    for(let i=0;i<4;i++)oval(32+i*64,46,22,39,null,4,'#c37b44')
    ret(2,2,252,508,null,12,'#482036')
  },256,512)
}
export function construir(P,H,avaliar){
  const C=H.cores, cena=new T.Scene(), atualiza=[], lotes=new Map()
  const noite=P.noite, rua=['rua','fachada'].includes(P.cenario)
  const cam=new T.PerspectiveCamera(48,9/16,.045,155)
  cena.fog=new T.FogExp2(noite?'#172345':rua?'#ffd6bb':C.nevoa,rua?.009:noite?.061:.036)
  cena.background=padrao('ceu'+noite,({ret,faixa,oval})=>{
    ret(0,0,512,512,faixa(0,0,0,350,...(noite?['#09112d','#2f5080','#cf7394']:['#076bc7','#69dafa','#ffe2c0'])))
    for(let i=0;i<150;i++) oval((437*i)%512,130+Math.sin(i*19)*63,18+12*Math.sin(i),6,'#fff8df15')
  })
  const sol=new T.DirectionalLight(noite?'#8ac6ff':'#ffe0ab',noite?1.6:2.45)
  sol.position.set(-6,8,5)
  cena.add(sol,new T.HemisphereLight(noite?'#9bb5ff':'#fffbfc','#deb1d3',noite?1.35:1.83))
  const luz=new T.PointLight('#ff9544',noite?9:13,9,1.75)
  luz.position.set(2,3,-1.5);cena.add(luz)
  function por(pai,m,x,y,z,w=1,h=1,d=1){
    pai.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
  }
  const grupo=(pai,...p)=>por(pai,new T.Group(),...p)
  function solido(pai,g,x,y,z,w,h,d,cor){
    const m=por(pai,new T.Mesh(g),x,y,z,w,h,d)
    m.userData.cor=cor
    if(!lotes.has(pai))lotes.set(pai,new Map())
    const lote=lotes.get(pai)
    if(!lote.has(g))lote.set(g,[])
    lote.get(g).push(m)
    return m
  }
  const caixa=(pai,...args)=>solido(pai,cubo,...args)
  const cilindro=(pai,x,y,z,r,h,cor)=>solido(pai,torno,x,y,z,r,h,r,cor)
  const bola=(pai,x,y,z,r,cor)=>solido(pai,esfera,x,y,z,r,r,r,cor)
  function folha(pai,x,y,z,w,h,map,op={}){
    const mat=new T.MeshBasicMaterial({map,...op})
    return por(pai,new T.Mesh(plano,mat),x,y,z,w,h)
  }
  function halo(pai,x,y,z,w,h,cor,op,rot=0){
    const map=padrao('halo',({luz})=>luz(128,128,128,'#ffffff'),256,256)
    const m=folha(pai,x,y,z,w,h,map,{color:cor,transparent:true,opacity:op,depthWrite:false})
    m.rotation.x=rot;return m
  }
  function sombra(pai,x,z,w,d,y=.012){return halo(pai,x,y,z,w,d,'#170b28',.91,-Math.PI/2)}
  function placa(pai,x,y,z,w,h,s,cor=azul){
    caixa(pai,x,y,z,w+.13,h+.13,.12,bronze)
    const map=padrao(s+cor,({ret,texto,oval})=>{
      ret(0,0,768,160,cor);ret(7,7,754,146,null,5,ouro,6)
      for(let i of [26,742])oval(i,80,7,7,ouro)
      texto(s,384,84,100,papel,664,2,'DejaVu Serif')
    },768,160)
    return folha(pai,x,y,z+.07,w,h,map)
  }
  const chao=piso(rua).clone()
  chao.wrapS=chao.wrapT=T.RepeatWrapping;chao.repeat.set(rua?22:15,rua?22:15);chao.needsUpdate=true
  const piso3D=por(cena,new T.Mesh(plano,new T.MeshLambertMaterial({map:chao})),0,0,0,90,90)
  piso3D.rotation.x=-Math.PI/2
  if(P.exterior){
    const pedra=piso(true).clone()
    pedra.wrapS=pedra.wrapT=T.RepeatWrapping;pedra.repeat.set(22,10);pedra.needsUpdate=true
    const patio=por(cena,new T.Mesh(plano,new T.MeshLambertMaterial({map:pedra})),0,.02,P.exterior.z+21.5,90,41)
    patio.rotation.x=-Math.PI/2
  }
  function pilar(pai,x,z,h){
    cilindro(pai,x,h/2,z,.19,h,marfim)
    for(const y of [.18,h-.15])caixa(pai,x,y,z,.6,.3,.6,'#e09257')
    for(const y of [.38,.54,h-.44,h-.32])cilindro(pai,x,y,z,.244,.08,bronze)
  }
  function portal(pai,x,z,r,h){
    for(const s of lados)pilar(pai,x+s*r,z,h)
    solido(pai,arco,x,h,z,r,r,r,marfim)
    solido(pai,arco,x,h,z,r*1.09,r*1.09,r*.85,bronze)
    caixa(pai,x,h+r,z,.37,.49,.56,marfim)
  }
  function lampiao(pai,x,y,z){
    cilindro(pai,x,y,z,.102,.46,'#ffb558')
    const m=folha(pai,x,y,z+.113,.15,.4,padrao('lamp',({ret})=>ret(0,0,512,512,'#fff7b9')))
    for(const s of lados)cilindro(pai,x,y+.25*s,z,.16,.07,tinta)
    halo(pai,x,y,z+.18,2.1,2.1,'#ffac37',.65);return m
  }
  function porta(pai,x,z,r=1.3,h=3.1,rotulo,cor,abre=0,passagem){
    const g=grupo(pai,x,0,z)
    if(P.cenario==='fachada'){
      // O avanço final pela entrada ainda mostra o corredor antes do batente.
      const fundo=padrao('entrada',({ret,oval,linha,faixa})=>{
        ret(0,0,512,512,faixa(0,80,0,500,'#184459','#326878','#b36a46'))
        for(const largura of [172,108,65,36]){
          oval(256,273,largura,largura,'#173952',5,'#c88336')
          ret(256-largura,273,2*largura,239,'#173952')
          for(const lado of lados)linha(256+lado*largura,273,256+lado*largura,512,5,'#c88336')
        }
        ret(234,252,44,96,vinho,3,bronze)
        linha(256,252,256,348,2,bronze)
      })
      folha(g,0,h/2,-.1,2*r,h,fundo)
    }else if(!passagem&&!P.dupla)caixa(g,0,h/2,-.2,r*2,h,.15,'#141228')
    if(P.dupla){
      // O vão tem profundidade. A figura cruza o batente e entra na sombra.
      const interior=padrao('interior',({ret,faixa,oval,linha})=>{
        ret(0,0,512,512,faixa(0,0,0,512,'#132448','#301b36','#ad5650'))
        for(let i=0;i<4;i++){
          const x=44+53*i
          oval(256,268,256-x,268-x,null,7,'#6f3a31')
          for(let j of [x,512-x])linha(j,268,j,512-x,14,'#743a39')
        }
      })
      folha(g,0,h/2,-2.56,3.5,h,interior)
      caixa(g,0,h,-1.35,r*2,.08,2.68,azul)
      for(let j of lados)caixa(g,j*r,h/2,-1.35,.12,h,2.68,cor)
      const reflexo=halo(g,0,.046,.44,3,3.86,'#ffcc50',0,-Math.PI/2)
      atualiza.push(u=>reflexo.material.opacity=Math.abs(avaliar(abre,u))*.55)
    }
    portal(g,0,.13,r,h)
    // Bandeira em leque, nervuras de latão entre vidros coloridos.
    const leque=padrao('leque'+noite,({oval,local,linha,ret,faixa},c)=>{
      oval(256,256,253,253,faixa(0,0,0,256,...(noite?['#073469','#6998cd']:['#1a5174','#37c9d1','#fff4a9'])),9,'#713827')
      for(let j=0;j<13;j++)local(256,256,1,Math.PI*j/12,()=>{
        linha(-244,0,0,0,9,'#522437')
        linha(-244,2,0,2,3,ouro)
        if(j<12)local(0,0,1,Math.PI/24,()=>oval(-187,0,34,17,j%2?'#fd8b39':'#fff495',6,'#94402c'))
      })
      for(const d of [91,150,226])oval(256,256,d,d,null,7,'#ad6633')
      ret(0,244,512,12,'#d68c42')
    },512,256)
    folha(g,0,h+r/2,.1,2*r,r,leque,{alphaTest:.4})
    
    for(const s of lados){
      const f=grupo(g,s*r,0,0),xx=-s*r/2
      caixa(f,xx,h/2,0,r,h,.17,cor||madeira)
      for(let j=0;j<3;j++){
        caixa(f,xx,(j+.5)*h/3,.1,r*.79,h*.263,.1,bronze)
        caixa(f,xx,(j+.5)*h/3,.16,r*.72,h*.234,.08,cor||vinho)
      }
      for(const y of [.21,h-.21]){
        caixa(f,-s*r*.18,y,.22,.31,.072,.052,bronze)
        bola(f,-s*r*.29,y,.25,.047,ouro)
      }
      caixa(f,-s*r*.8,1.35,.213,.17,.42,.055,bronze)
      bola(f,-s*r*.8,1.35,.29,.108,ouro)
      if(s===1&&passagem?.mancha){
        const marca=halo(f,-r*.8,1.35,.4,.58,.58,C.pista,0)
        const mapa=padrao('marca'+C.pista,({local},c)=>{
          local(256,319,3.1,-.13,()=>impressao(c,C.pista))
        })
        const mao=folha(f,-r*.8,1.39,.415,.37,.37,mapa,{transparent:true,depthWrite:false})
        atualiza.push(u=>marca.material.opacity=mao.material.opacity=avaliar(passagem.mancha,u))
      }
      atualiza.push(u=>f.rotation.y=s*avaliar(abre,u)*(passagem?-1.51:1))
      lampiao(g,s*(r+.44),2.4,.5)
    }
    if(rotulo)placa(g,0,h+.16,.41,r*1.86,.48,rotulo,cor)
  }
  function corredor(){
    const fundo=P.fundo??-11
    for(let i=0;i<8;i++){
      const z=7-i*3.65
      if(z<fundo-1)break
      portal(cena,0,z,3.54,3.58)
      for(const s of lados){
        const g=grupo(cena,s*3.98,0,z-1.82);g.rotation.y=-s*Math.PI/2
        caixa(g,0,3.75,-.22,3.66,7.5,.36,noite?'#2c416a':P.parede||C.parede)
        caixa(g,0,.56,0,3.65,1.12,.14,azul)
        for(let j=0;j<5;j++)caixa(g,-1.45+j*.72,.54,.08,.62,.83,.09,'#216582')
        for(const y of [.11,1.1,5,5.3])caixa(g,0,y,.13,3.66,.08,.25,bronze)
        caixa(g,0,3,.06,2.32,3.66,.16,marfim)
        folha(g,0,3,.16,2.12,3.45,vidros(noite))
        caixa(g,0,1.21,.16,2.57,.14,.52,marfim)
        if(s===-1){
          const feixe=padrao('feixe',({ret,faixa})=>{
            for(let j=0;j<4;j++)ret(128*j,0,119,512,faixa(0,0,0,512,'#fff9cf88','#fff8b912','#ffeec600'))
          })
          const m=folha(g,0,2.28,2.6,2.3,6.5,feixe,{transparent:true,depthWrite:false,side:T.DoubleSide,opacity:noite?.18:.54,blending:T.AdditiveBlending})
          m.rotation.x=-.9
          for(let j=0;j<4;j++){
            const sol=folha(cena,-.65,.017,z-.7-j*.57,5.9,.49,padrao('reflexo',({ret,faixa})=>ret(0,0,512,512,faixa(0,0,512,0,'#fff3c482','#ffc34000'))),{transparent:true,depthWrite:false,opacity:noite?.16:.65})
            sol.rotation.order='YXZ';sol.rotation.set(-Math.PI/2,.22,0)
          }
        }
        if(i%2===0)lampiao(cena,s*3.3,2.75,z+.25)
      }
    }
    caixa(cena,0,7.46,-4,8,.2,24,'#3f3853')
    const parede=noite?'#1b1a35':P.parede||C.parede
    if(P.dupla){
      caixa(cena,0,5.22,fundo-.45,8,4.56,.5,parede)
      for(const x of [-3.5,0,3.5])caixa(cena,x,1.47,fundo-.45,1.03,2.94,.5,parede)
    }else caixa(cena,0,3.75,fundo-.45,8,7.5,.5,parede)
    if(P.dupla){
      for(const s of lados)porta(cena,s*1.72,fundo,1.24,2.94,...P.dupla[+(s>0)])
    }else porta(cena,0,fundo,1.56,3.46,P.placa,P.porta,P.abre)
    if(P.tapete){
      caixa(cena,0,.013,fundo+5,2.95,.021,10,vinho)
      for(let s of lados)for(let i=0;i<30;i++){
        caixa(cena,s*1.18,.026,fundo+.16+i*.33,.128,.008,.128,'#c46e43').rotation.y=.785
      }
      for(const s of lados)for(const a of [1.32,1.41])caixa(cena,s*a,.026,fundo+5,.029,.009,10,ouro)
    }
  }
  function predio(x,z,n,h,cor,principal=false){
    const g=grupo(cena,x,0,z),w=n*2.76
    if(principal&&P.exterior){
      for(const s of lados)caixa(g,s*(w/4+1),h/2,-.3,w/2-2,h,.4,cor)
      caixa(g,0,(h+3.64)/2,-.3,4,h-3.64,.4,cor)
    }else caixa(g,0,h/2,-3.3,w,h,6.4,cor)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*2.76
      for(let y=1.9;y<h-.6;y+=3.25){
        if(principal&&Math.abs(x)<2&&y<7)continue
        caixa(g,x,y,0,1.63,2.42,.38,marfim)
        const m=folha(g,x,y,.2,1.34,2.19,vidros(noite))
        caixa(g,x,y-1.24,.2,1.93,.18,.58,bronze)
        if(principal){
          const brilho=halo(g,x,y,.31,3.2,4.6,'#ffb517',0)
          atualiza.push(u=>{
            const k=Filme.suave(Filme.trecho(u,...(P.acende?.[+(x>0)]||[.2,.7])))
            m.material.color.set('#365081').lerp(new T.Color('#fff39b'),k)
            brilho.material.opacity=.7*k
          })
        }
      }
      if(!principal||Math.abs(x+1.36)>2)caixa(g,x+1.36,h/2,.04,.23,h,.39,marfim)
      if(i%2)caixa(g,x,h+1,-1,.66,2,.74,madeira)
    }
    for(let y=.23;y<h;y+=3.25)if(!principal||y>3.64)caixa(g,0,y,.18,w+.3,.22,.6,marfim)
    caixa(g,0,h+.4,-2.83,w+.39,1.4,6.8,'#233754')
    caixa(g,0,h,.16,w+.62,.32,.77,marfim)
    if(principal){
      const fachada=P.exterior||P
      for(const s of lados)caixa(g,s*2.69,h*.5,.5,1.42,h,1.12,vinho)
      caixa(g,0,(h+3.64)/2,.5,4,h-3.64,1.12,vinho)
      for(const s of lados)pilar(g,s*3.2,1.31,h)
      porta(g,0,1.35,1.98,3.64,null,vinho,fachada.abre,P.exterior)
      placa(g,0,7.25,1.83,8.12,1.44,fachada.placa)
      placa(g,0,5.64,2.21,5.1,.87,fachada.subtitulo,vinho)
      solido(g,esfera,0,h+1,-1.6,3,3.2,3,'#228c8e')
      for(let i=0;i<8;i++){
        const ang=i*Math.PI/8
        const meridiano=solido(g,arco,0,h+1,-1.6,3.02,3.2,.86,bronze)
        meridiano.rotation.y=ang
      }
      cilindro(g,0,h+1,-1.6,3.14,.38,marfim)
      cilindro(g,0,h+4.62,-1.6,.09,1.5,ouro)
      bola(g,0,h+5.38,-1.6,.29,ouro)
      for(let i=0;i<4;i++)caixa(g,0,i*.11,2,7.6-.32*i,.16,4-.7*i,'#cf9676')
    }
    sombra(g,0,0,w*1.6,4)
    return g
  }
  function cidade(){
    const grande=P.cenario==='fachada'
    if(grande)predio(0,-2,11,10.1,'#ffae58',true)
    else for(let i=-2;i<=2;i++)predio(i*8.28,-6,3,10+i, ['#5997ad','#bf5844','#fbb25d','#e26d45','#f1c0ab'][i+2])
    for(let s of lados){
      if(grande)predio(s*20,2,6,10,'#db6552').rotation.y=-s*.92
      for(let i=0;i<5;i++){
        const x=s*(grande?7.9:3.4),z=P.via?-4.1:i*4.8-2
        if(P.via&&i)continue
        cilindro(cena,x,1.58,z,.085,3.2,tinta)
        cilindro(cena,x,.4,z,.2,.8,azul)
        lampiao(cena,x,3.28,z)
        halo(cena,x+.64,.027,z+.41,2.12,.37,'#150e30',.6,-Math.PI/2).rotation.z=.55
        sombra(cena,x,z,1,1)
      }
    }
  }
  function cama(g,a){
    sombra(g,0,0,2.8,4.4)
    for(const s of lados){
      for(const j of lados){
        cilindro(g,s*.73,.59,j*1.23,.049,1.16,bronze)
        bola(g,s*.73,1.2,j*1.23,.08,ouro)
      }
      for(let i=-3;i<=3;i++)cilindro(g,i*.19,.73,s*1.23,.023,.63,bronze)
      barra(s)
    }
    function barra(s){caixa(g,0,1.06,s*1.23,1.46,.06,.07,ouro)}
    caixa(g,0,.43,0,1.56,.16,2.48,madeira)
    caixa(g,0,.62,0,1.46,.28,2.43,papel)
    caixa(g,0,.756,.35,1.51,.21,1.65,a.cor||'#45aab8')
    caixa(g,0,.84,-.46,1.52,.12,.32,'#ffeae1')
    solido(g,esfera,0,.85,-.88,.58,.16,.32,'#fff9fc')
  }
  function mesa(g,a){
    sombra(g,0,0,5,2.34)
    for(let s of lados)for(let j of lados){
      cilindro(g,s*1.32,.46,j*.49,.11,.92,madeira)
      cilindro(g,s*1.32,.18,j*.49,.14,.12,bronze)
    }
    caixa(g,0,.94,0,3.24,.22,1.33,a.cor||madeira)
    caixa(g,0,.87,0,3.28,.06,1.36,ouro)
    if(a.coberta){
      caixa(g,0,1.07,0,3.12,.14,1.21,'#d3ebff')
      solido(g,esfera,.23,1.11,0,1.21,.34,.52,'#e9f4ff')
      solido(g,esfera,-1.05,1.1,0,.37,.31,.43,'#e9f4ff')
      for(let j=0;j<15;j++)caixa(g,-1.38+j*.196,.94,.6,.22,.51+Math.cos(j)*.1,.06+Math.sin(j)*.024,'#c8d6ee')
    }
  }
  function carro(g,a){
    sombra(g,0,0,7,3.2)
    caixa(g,0,.72,0,4.65,.25,1.7,madeira)
    if(a.fechada){
      caixa(g,0,1.95,0,4.18,2.32,1.54,vinho)
      caixa(g,0,3.18,0,4.6,.22,1.94,tinta)
      caixa(g,0,3.07,.94,4.56,.07,.08,ouro)
      caixa(g,0,1.24,1.04,4.1,.09,.08,bronze)
      for(let j=0;j<6;j++)caixa(g,0,3.36,-.78+j*.3,4.25,.07,.06,bronze)
      for(let j of lados)caixa(g,j*1.95,1.95,.98,.056,2.12,.08,ouro)
      for(let s of lados){
        caixa(g,s*.98,2.13,.81,1.77,1.69,.12,bronze)
        caixa(g,s*.98,2.13,.9,1.63,1.55,.1,'#122034')
        for(let j of lados)caixa(g,s*.98+j*.65,2.13,.98,.32,1.56,.1,'#be3541')
        lampiao(g,s*2,2.52,.92)
      }
    }else for(let i=0;i<4;i++)caixa(g,0,.85+.18*i,0,4.13,.16,1.55,'#b95f34')
    for(const s of lados)for(const j of lados){
      const r=grupo(g,s*1.52,.68,j*.95)
      solido(r,roda,0,0,0,.64,.64,.64,tinta)
      for(let i=0;i<8;i++)caixa(r,0,0,0,.045,1.23,.08,bronze).rotation.z=Math.PI*i/8
      bola(r,0,0,.04,.158,ouro)
      caixa(r,0,.32,.05,.071,.56,.035,ouro)
      bola(r,0,.61,.09,.068,ouro)
      atualiza.push(u=>r.rotation.z=-avaliar(a.voltas||0,u))
    }
  }
  const bairro=()=>vila({P,C,cena,piso3D,grupo,caixa,bola,cilindro,solido,esfera,folha,padrao,sombra,halo,atualiza,avaliar})
  const ambientes={
    varanda:bairro, vila:bairro, hipodromo:bairro,
    corredor,fachada:cidade,rua:cidade,
    enfermaria(){
      corredor()
      for(let s of lados)for(let i=0;i<4;i++){
        if(P.desvio&&s>0&&i<2)continue
        const g=grupo(cena,s*2.35,0,-2.6-i*2.16);g.rotation.y=-s*Math.PI/2
        cama(g,{cor:s<0?'#c04c4a':'#219c9f'})
        if(P.velas!==false)recorte(g,{tipo:'vela',pos:[.35*s,.88,P.recuoVela??.15],escala:P.tamanhoVela??.57,apaga:P.apaga?.[+(s>0)]?.[i]})
      }
    },
    gabinete(){
      corredor()
      const relogio=padrao('relogio',({oval,local,linha})=>{
        oval(256,256,240,240,madeira,25,ouro);oval(256,256,212,212,papel,8,bronze)
        for(let i=0;i<12;i++)local(256,256,1,i*Math.PI/6,()=>linha(0,-153,0,-187,12))
        linha(256,256,164,189,23);linha(256,256,341,110,14);oval(256,256,17,17,ouro,4)
      })
      folha(cena,0,3.84,-3.65,1.52,1.52,relogio,{alphaTest:.35})
      caixa(cena,0,4.94,-3.72,.09,1.18,.09,bronze)
      for(const s of lados){
        const g=grupo(cena,s*2.8,0,-2.2);g.rotation.y=-s*.4
        caixa(g,0,2.5,0,2.26,5,.5,madeira)
        for(let j=0;j<6;j++){
          caixa(g,0,j*.78+.14,.32,2.31,.12,.58,bronze)
          for(let k=0;k<12;k++){
            const h=.54+.08*Math.cos(k*j)
            caixa(g,-.98+.178*k,.2+j*.78+h/2,.39,.16,h,.32,[azul,vinho,'#c18546','#127470'][(k+j)%4])
          }
        }
      }
    },
    sala(){
      corredor()
      for(const s of lados)for(let i=0;i<2;i++){
        const g=grupo(cena,s*2.7,0,-2.6-i*3)
        mesa(g,{coberta:true,cor:azul});g.rotation.y=Math.PI/2
      }
    }
  }
  const objetos={cama,mesa,carro,
    balcao(g){
      caixa(g,0,.47,0,5,.94,1.12,madeira)
      for(let j=-3;j<=3;j++){
        caixa(g,j*.69,.47,.56,.65,.8,.09,bronze)
        caixa(g,j*.69,.47,.62,.55,.7,.06,azul)
        caixa(g,j*.69,.47,.66,.25,.25,.03,ouro).rotation.z=.785
      }
      caixa(g,0,.98,0,5.3,.16,1.48,'#a64722')
      caixa(g,0,.92,0,5.34,.07,1.52,ouro)
      for(let j=0;j<6;j++)caixa(g,0,1.061,-.62+j*.24,5.26,.009,.224,j%2?'#ce7833':'#da843c')
    },
    poste(g){
      cilindro(g,0,1.56,0,.086,3.12,tinta)
      cilindro(g,0,.36,0,.19,.72,azul)
      for(const y of [.71,.83,2.74,2.91])cilindro(g,0,y,0,.135,.068,bronze)
      lampiao(g,0,3.18,0)
    },
    poca(g){
      halo(g,0,.027,0,4.3,1.33,'#98caff',.56,-Math.PI/2)
      for(let i=0;i<8;i++)halo(g,.45*Math.sin(i*4),.038,Math.cos(i*5)*.33,1.4,.052,'#ffcf73',.87,-Math.PI/2)
    },
    mala(g,a){
      sombra(g,0,0,2,.99)
      caixa(g,0,.31,0,1.15,.58,.49,a.cor||madeira)
      for(const s of lados)caixa(g,.41*s,.31,0,.07,.61,.51,bronze)
      caixa(g,0,.46,0,1.17,.036,.51,tinta)
      caixa(g,0,.45,.26,.13,.15,.028,ouro)
      solido(g,arco,0,.6,0,.18,.118,.23,tinta)
    },
    grade(g){
      for(const s of lados){
        cilindro(g,.86*s,.45,0,.049,.9,bronze)
        bola(g,.86*s,.96,0,.089,ouro)
      }
      for(let j=-4;j<=4;j++)cilindro(g,j*.17,.39,0,.025,.78,bronze)
      caixa(g,0,.79,0,1.74,.067,.072,ouro)
    },
    pedestal(g){
      sombra(g,0,0,2,1.6);cilindro(g,0,.55,0,.18,1,marfim)
      for(let y of [.12,.91]){cilindro(g,0,y,0,.47,.16,bronze);cilindro(g,0,y+.1,0,.36,.07,marfim)}
    },
    degrau(g,a){
      const n=a.degraus||1
      for(let j=0;j<n;j++){
        const h=a.h*(1-j/n),l=(a.l||5)+j*.13,z=j*.32
        caixa(g,0,h/2-a.h,z,l,h,1.8,marfim)
        caixa(g,0,h-a.h-.058,z+.91,l,.086,.065,bronze)
        if(n>1){
          caixa(g,0,h-a.h+.012,z,1.91,.02,1.8,vinho)
          caixa(g,0,h-a.h-a.h/n/2,z+.95,1.91,a.h/n,.03,vinho)
          for(const s of lados)caixa(g,s*.886,h-a.h+.026,z,.038,.01,1.8,ouro)
        }
      }
    },
    passagem(g,a){
      if(!a.folhas)return portal(g,0,0,a.r||2.1,3.2)
      porta(g,0,0,a.r,3.2,a.rotulo,a.cor,a.folhas,a)
      for(const s of lados)caixa(g,s*(a.r+1.41),3.6,-.19,2.8,7.2,.26,P.parede||C.parede)
      caixa(g,0,5.4,-.19,2*a.r,4.4,.26,azul)
    }
  }
  function recorte(pai,a){
    const pessoa=!!a.ator
    const fig=pessoa?{...H.personagens[a.ator],...a}:a
    const fator=fig.definicao||1
    const mapa=textura(pessoa?672*fator:512,pessoa?768*fator:512)
    mapa.generateMipmaps=false;mapa.minFilter=T.LinearFilter
    const suporte=grupo(pai,0,0,0)
    const m=folha(suporte,0,0,0,pessoa?3.5:2.56,pessoa?4:2.56,mapa,{transparent:true,depthWrite:false,fog:false})
    m.renderOrder=2
    const sombraPe=pessoa&&!a.semSombra?sombra(pai,0,0,1,1):null
    const projecao=sombraPe?halo(pai,0,0,0,1,1,'#1c102a',.5,-Math.PI/2):null
    atualiza.push((u,t)=>{
      const p=avaliar(fig.pos,u),s=avaliar(fig.escala??1,u)
      m.material.opacity=avaliar(fig.op??1,u)
      suporte.position.set(...p)
      suporte.scale.setScalar(s)
      // O recorte gira só em azimute, para não atravessar portas ao olhar de cima.
      suporte.quaternion.copy(pai.getWorldQuaternion(new T.Quaternion()).invert())
        .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(cam.matrixWorld.elements[8],cam.matrixWorld.elements[10])))
      m.position.y=pessoa?1.45:a.tipo==='vela'?.94:.26
      if(sombraPe){
        projecao.position.set(p[0]+.44*s,p[1]+.036,p[2]+.44*s)
        projecao.rotation.z=-.79;projecao.scale.set(2.12*s,.66*s,1)
        projecao.material.opacity=.52*m.material.opacity
        sombraPe.material.opacity=.92*m.material.opacity
        sombraPe.position.set(p[0],p[1]+.039,p[2]);sombraPe.scale.set(1.48*s,.72*s,1)
      }
      const c=mapa.image.getContext('2d');c.reset()
      c.translate(mapa.image.width/2,mapa.image.height/2)
      const esc=pessoa?1.92*fator:2;c.scale(esc,esc);c.translate(0,m.position.y*100)
      if(pessoa){
        const estado={...fig}
        for(const k of Object.keys(fig))estado[k]=avaliar(fig[k],u)
        if(fig.modelo==='equino')equino(c,estado,t)
        else boneco(c,estado,t,C)
      }else if(a.tipo==='vela')vela(c,t,u>=a.apaga,p[0])
      else if(a.tipo==='bacia')bacia(c,t,a.agua,avaliar(a.onda||0,u))
      else throw Error('Recorte desconhecido '+a.tipo)
      mapa.needsUpdate=true
    })
  }
  if(!ambientes[P.cenario])throw Error('Cenário desconhecido '+P.cenario)
  ambientes[P.cenario]()
  if(P.exterior)predio(0,P.exterior.z,11,10.1,'#ffae58',true)
  for(const a of P.acoes||[]){
    if(a.ator||!objetos[a.tipo]){recorte(cena,a);continue}
    const g=grupo(cena,0,0,0);objetos[a.tipo](g,a)
    atualiza.push(u=>{
      g.position.set(...avaliar(a.pos,u));g.rotation.y=avaliar(a.giro||0,u);g.scale.setScalar(avaliar(a.escala??1,u))
    })
  }
  // Peça próxima da lente. No centro da passagem o diâmetro projetado
  // excede a largura do campo de visão e esconde a mudança de ambiente.
  cena.add(cam)
  const batente=grupo(cam,0,0,0)
  const coluna=grupo(batente,0,0,0),madeiraPorta=grupo(batente,0,0,0)
  cilindro(coluna,0,0,0,.225,1.2,marfim)
  for(const y of [-.16,-.13,.155])cilindro(coluna,0,y,0,.24,.014,bronze)
  caixa(madeiraPorta,0,0,0,.421,1,.12,'#48182c')
  for(const s of lados)caixa(madeiraPorta,.159*s,0,.065,.015,1,.01,bronze)
  // Cada grupo rígido compartilha matrizes e cores por geometria.
  const fosco=new T.MeshLambertMaterial()
  for(const [pai,lote] of lotes)for(const [geo,lista] of lote){
    const m=new T.InstancedMesh(geo,fosco,lista.length)
    lista.forEach((obj,i)=>{
      obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(obj.userData.cor));pai.remove(obj)
    })
    pai.add(m)
  }
  return (render,u,t,v,passagem)=>{
    const tempo=P.camera.locucao?u:v
    const [x,y,z,a,b,d,fov=48]=P.camera.chaves?percurso(P.camera.chaves,tempo):P.camera
    if(P.exterior){
      const fora=Filme.suave(Filme.trecho(z,P.exterior.z+1,P.exterior.z+7))
      cena.fog.density=Filme.mistura(.036,.009,fora)
      cena.fog.color.set(C.nevoa).lerp(new T.Color('#ffd6bb'),fora)
    }
    cam.fov=fov;cam.updateProjectionMatrix()
    batente.visible=!!passagem
    if(passagem){
      batente.position.set((passagem.sentido||1)*passagem.fase*.51,0,-.65)
      coluna.visible=passagem.tipo==='coluna'
      madeiraPorta.visible=!coluna.visible
    }
    cam.position.set(x,y,z);cam.lookAt(a,b,d);cam.updateMatrixWorld()
    for(const fn of atualiza)fn(u,t)
    render.render(cena,cam)
    return pos=>{
      const ponto=new T.Vector3(...pos).applyMatrix4(cam.matrixWorldInverse)
      const escala=-9.6*cam.projectionMatrix.elements[5]/ponto.z
      ponto.applyMatrix4(cam.projectionMatrix)
      return [540*(1+ponto.x),960*(1-ponto.y),escala]
    }
  }
}
