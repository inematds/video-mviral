// Cenários solares. A rua continua atrás da janela, inclusive durante o voo.
import * as T from '../vendor/three/three.module.js'
import {ouro,tinta,papel} from './desenho.js'
const telha='#c04326',azul='#17488f',madeira='#7d3522',mel='#dd8637',mata='#137459'
const lados=[-1,1],cores=['#f35368','#1595b1','#ffbd35','#4ba972','#ff8042']
const cone=new T.ConeGeometry(1,1,8)
export function vila({P,C,cena,piso3D,grupo,caixa,bola,cilindro,solido,esfera,folha,padrao,sombra,halo,atualiza,avaliar}){
  const r=Filme.sorteio(351), pista=P.cenario==='hipodromo'
  cena.fog=new T.FogExp2('#ffebb9',P.neblina??.013)
  cena.background=padrao('dia',({ret,faixa,oval,luz})=>{
    ret(0,0,512,512,faixa(0,0,0,330,'#1170dc','#33c7ff','#ffeec4'))
    for(let i=0;i<8;i++)for(let j=-3;j<=3;j++)
      oval((i*197)%525+16*j,85+(i*81)%137+j*j*1.2,23,16-j*j,'#ffffff6a')
    luz(55,143,154,'#fffaab',.6)
  })
  function tapete(g,x,y,z,w,h,id,cor){
    const m=padrao(id,({oval,ret,linha})=>{
      const rand=Filme.sorteio(13)
      ret(0,0,512,512,cor)
      for(let i=0;i<950;i++)oval(rand()*512,rand()*512,rand()*9,rand()*3,i%2?'#fff8ce39':'#5d1e2525')
      if(id==='tabua')for(let i=0;i<8;i++){
        linha(0,i*64,512,i*64,5,'#653533')
        linha(0,i*64+3,512,i*64+3,3,mel)
        const a=rand()*512
        linha(a,i*64,a,i*64+64,3,madeira)
        for(let j=0;j<12;j++)linha(rand()*390,i*64+6+j*4,rand()*185+310,i*64+5+j*4,1,'#58222240')
      }
    }).clone()
    m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(w/5,h/5);m.needsUpdate=true
    folha(g,x,y,z,w,h,m).rotation.x=-Math.PI/2
  }
  piso3D.visible=false
  tapete(cena,0,-.05,-12,155,155,'grama','#8cbc39')
  function morro(x,y,z,w,h,d,cor){solido(cena,esfera,x,y,z,w,h,d,cor)}
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12
    morro(53*Math.cos(a),-1,55*Math.sin(a)-15,17,5+r()*14,16,i%2?'#209577':'#338eb2')
  }
  function arvore(x,y,z,s){
    cilindro(cena,x,y+s,z,.115*s,2*s,madeira)
    for(let j=-1;j<2;j++){
      const h=y+(2.4-Math.abs(j)*.55)*s
      solido(cena,esfera,x+j*.47*s,h,z,.68*s,s,.81*s,j?mata:'#279542')
      bola(cena,x+j*.47*s-.17*s,h+.39*s,z+.12*s,.52*s,j?'#50b63c':'#93cb32')
    }
    sombra(cena,x,z,3*s,2*s,y+.015)
  }
  function casas(){
    tapete(cena,0,.002,-13,17,22,'estrada','#f6b95f')
    for(const k of lados)for(let j=0;j<5;j++){
      const x=k*((j===0?5.55:4.22)+r()),z=-5-j*3.57,h=2.8+r()*1.9
      caixa(cena,x,h/2,z,4,h,3.55,cores[(j+(k+1))%5])
      for(const b of lados){
        const telhado=caixa(cena,x+b*1.06,h+.4,z,2.46,.21,3.85,telha)
        telhado.rotation.z=-b*.39
        for(let i=-7;i<=7;i++)caixa(cena,x+b*1.06,h+.51,z+.25*i,2.45,.09,.095,'#ed6b37').rotation.z=-b*.39
        const y=h-1.34,a=x-k*2
        caixa(cena,a,y,z+b*.83,.26,1.85,1.34,papel)
        caixa(cena,a-k*.14,y,z+b*.83,.08,1.52,1.08,azul)
        for(const s of lados)caixa(cena,a-k*.2,y,z+b*.83+.38*s,.1,1.58,.26,'#2087ae')
        caixa(cena,a-k*.18,y-.87,z+b*.83,.5,.2,1.55,papel)
        caixaFlor(a-k*.37,y-.63,z+b*.83)
      }
      for(const y of [.24,h-.15])caixa(cena,x-k*2,y,z,.38,.27,3.6,papel)
      if(j%2===0)arvore(x-2.91*k,0,z+.75,.75)
    }
    for(let i=0;i<54;i++)arvore((i%2?1:-1)*(9+r()*22),0,3-42*r(),.45+r()*1.2)
    morro(0,-.8,-25,10.3,6.1,7.8,'#58ac32')
    for(let j=0;j<26;j++){
      const x=(j%2?1:-1)*(2.1+6.5*r()),z=-25+r()*4
      arvore(x,5.1-3*(x/9)**2,z,.44+r()*.72)
    }
    // Subida em curva no morro, canteiros de quaresmeiras e ipês.
    for(let j=0;j<59;j++){
      const a=j/59*1.37,x=Math.sin(a*4)*1.23,z=-25+7.8*Math.cos(a)
      const y=6.1*Math.sqrt(Math.max(0,1-(x/10.3)**2-Math.cos(a)**2))-.82
      if(y>0)caixa(cena,x,y,z,1.22,.14,.52,'#daa56a').rotation.x=a-1.57
      for(const lado of lados){
        const b=1.12+r()*3.2
        const x1=x+lado*b
        const h=6.1*Math.sqrt(Math.max(0,1-(x1/10.3)**2-Math.cos(a)**2))-.88
        if(h>0){
          bola(cena,x1,h,z,.21,mata)
          bola(cena,x1,h+.12,z+.13,.108,j%3?'#ffba22':'#ff5081')
        }
      }
    }
    igreja(0,5,-24)
  }
  function caixaFlor(x,y,z){
    for(let i=-2;i<=2;i++){
      bola(cena,x,y,z+i*.21,.17,mata)
      bola(cena,x-.02,y+.1,z+i*.21,.1,i%2?'#ff3179':ouro)
    }
  }
  function igreja(x,y,z){
    const g=grupo(cena,x,y,z)
    caixa(g,0,1.38,-1.46,4.1,2.76,3.2,papel)
    for(const s of lados){
      caixa(g,s*1.1,3.05,-1.6,2.36,.24,3.71,telha).rotation.z=-s*.31
      caixa(g,s*.86,2.82,.57,.26,5.64,.26,azul)
      caixa(g,s*.86,4.52,-.77,.26,2.22,.26,papel)
      caixa(g,s*.86,4.52,.73,.15,2.22,.15,papel)
    }
    caixa(g,0,1.73,0,1.77,3.46,1.6,'#fffef2')
    for(const h of [3.42,5.57]){
      caixaFriso(h)
      for(let s of lados)bola(g,s*.95,h+.2,.79,.13,ouro)
    }
    function caixaFriso(h){
      caixa(g,0,h,0,2.24,.17,2.02,papel)
      caixa(g,0,h-.13,0,2.1,.09,1.89,azul)
    }
    caixa(g,0,.94,.82,1.1,1.88,.19,azul)
    for(let s of lados)bola(g,s*.12,.96,.95,.07,ouro)
    solido(g,cone,0,6.4,0,1.46,1.74,1.32,azul)
    cilindro(g,0,7.53,0,.05,.98,madeira)
    caixa(g,0,7.7,0,.6,.09,.09,madeira)
    if(P.corda){
      cilindro(g,.87,4.43,1.32,.028,2.13,madeira)
      caixa(g,.87,5.52,.84,.08,.09,1,madeira)
      bola(g,.87,3.39,1.32,.076,ouro)
    }
    cilindro(g,0,5.29,0,.04,.64,madeira)
    bola(g,0,4.84,0,.41,'#bc6026')
    solido(g,cone,0,4.77,0,.61,.86,.61,mel)
    cilindro(g,0,4.34,0,.56,.12,ouro);bola(g,0,4.19,0,.16,madeira)
  }
  function sala(){
    tapete(cena,0,.01,3,14,12,'tabua','#b25c34')
    for(const s of lados){
      caixa(cena,4.88*s,3,-3.35,4.2,6,.4,C.parede)
      caixa(cena,6.82*s,3,3,.35,6,13,C.parede)
      for(let j=0;j<6;j++)caixa(cena,(2.99+j*.72)*s,.64,-3.05,.66,1.28,.22,mata)
      for(const x of [2.78,3.09,6])caixa(cena,s*x,3,-3,.19,6,.36,azul)
      for(let j=0;j<9;j++)caixa(cena,s*2.62,1.35+.39*j,-3.07,.35,.066,1.11,mata)
      solido(cena,esfera,s*2.52,4.65,-2.82,.42,1.94,.24,'#c82552').rotation.z=-s*.26
      cilindro(cena,s*2.68,3.43,-2.82,.26,.15,ouro)
      for(let j=0;j<3;j++)caixaFlor(s*(2.42-j*.24),1.19,-3)
    }
    caixa(cena,0,.49,-3.32,6,.98,.45,mata)
    caixa(cena,0,5.65,-3.32,6,.86,.45,C.parede)
    for(const y of [1,5.21]){
      caixa(cena,0,y,-3,5.93,.17,.7,azul)
      caixa(cena,0,y+.11,-3,6.16,.07,.83,mel)
    }
    for(let j=-8;j<=8;j++){
      caixa(cena,j*.31,4.93,-3,.29,.46,.16,j%2?papel:ouro)
      bola(cena,j*.31,4.72,-3,.15,j%2?papel:ouro)
    }
    for(let j=-6;j<=6;j++)caixa(cena,j,6,2,.19,.29,11,madeira)
    caixa(cena,0,6.17,2,14,.24,11,'#ffc372')
    const vent=grupo(cena,0,4.03,-1.06)
    cilindro(vent,0,1,0,.052,2,tinta);cilindro(vent,0,0,0,.31,.32,madeira);bola(vent,0,-.17,0,.195,ouro)
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3
      caixa(vent,Math.cos(a),0,Math.sin(a),1.82,.07,.35,'#824121').rotation.y=-a
    }
    atualiza.push((u,t)=>vent.rotation.y=t*6)
    for(let j=0;j<4;j++)halo(cena,-2+j*1.19,.028,-.45,1.96,6,'#ffda63',.86,-Math.PI/2).rotation.z=.43
  }
  function arquibancada(x,y,z,escala){
    const g=grupo(cena,x,y,z,escala,escala,escala)
    for(let i=-5;i<=5;i++){
      const a=i*3.8
      for(let j=0;j<5;j++){
        caixa(g,a,.31+j*.51,-j*.72,3.81,.62,.78,j%2?madeira:mel)
        for(let k=0;k<7;k++){
          const b=a+k*.53-1.56
          cilindro(g,b,.8+j*.51,-j*.72,.18,.57,cores[Math.floor(r()*5)])
          const y=1.19+j*.51+r()*.08
          bola(g,b,y,-j*.72,.189,papel)
          for(const s of lados)bola(g,b+s*.07,y,-j*.72+.17,.025,tinta)
          cilindro(g,b,y-.065,-j*.72+.18,.043,.035,tinta)
          cilindro(g,b,y+.125,-j*.72,.23,.072,j%2?telha:azul)
        }
      }
      caixa(g,a,2.13,.6,.19,4.26,.19,madeira)
      caixa(g,a,4.54,-1.55,3.81,.23,5.1,telha).rotation.x=.21
      caixa(g,a,4.03,.97,3.81,.26,.25,mel)
      cilindro(g,a,5.21,.9,.035,2.5,madeira)
      for(let j=0;j<6;j++){
        let h=5.84-.063*j*(6-j)
        caixa(g,a+j*.633,h,.9,.67,.038,.05,tinta).rotation.z=(j-3)*.16
        solido(g,cone,a+j*.633,h-.34,.9,.31,.68,.09,cores[(j+i+5)%5]).rotation.z=Math.PI
      }
    }
  }
  function corrida(){
    tapete(cena,0,.005,-.4,52,6.6,'areia','#db8644')
    arquibancada(0,0,-6,1)
    for(let i=-20;i<=20;i++)for(const z of [-3.3,4.86]){
      if(P.chegada!=null&&i<0&&z<0)continue
      caixa(cena,i,.37,z,.095,.76,.095,madeira)
      for(const y of [.32,.68])caixa(cena,i,y,z,1.01,.098,.09,papel)
      if(z>0)for(let k=0;k<3;k++)bola(cena,i+r(),r()*.24,z+r(),.21,'#74ae28')
    }
    for(let i=0;i<45;i++)arvore(i-22,0,-12-r()*3,1.55+r()*2.16)
    for(let i=0;i<170;i++)caixa(cena,r()*36-18,.018,r()*5.6-3,.05+r()*.12,.019,.033,'#ffcc67')
    if(P.chegada!=null){
      for(let j=0;j<15;j++){
        const a=j*.105,x=-5*Math.sin(a),z=1.65-5*Math.cos(a)
        caixa(cena,x,.38,z,.084,.75,.084,madeira)
        for(const h of [.32,.68])caixa(cena,x,h,z,.57,.09,.09,papel).rotation.y=a
        for(let k=0;k<7;k++)bola(cena,x-.63-k*.55,.018,z-.66,.51,'#629a29')
      }
      const x=P.chegada
      for(let k=0;k<28;k++)for(let j=0;j<3;j++)
        caixa(cena,x+.18*j,.028,-3+k*.205,.19,.012,.21,(k+j)%2?papel:tinta)
      cilindro(cena,x,1.92,-3,.077,3.82,azul);bola(cena,x,3.84,-3,.17,ouro)
      for(let j=0;j<4;j++)for(let k=0;k<3;k++)
        caixa(cena,x+.17+j*.24,3.46-k*.24,-3,.25,.25,.08,(k+j)%2?papel:tinta)
    }
  }
  if(pista)corrida()
  else{
    casas()
    if(P.cenario==='varanda')sala()
    else{
      tapete(cena,9,.01,-37,33,12,'areia','#db8644')
      for(let i=0;i<36;i++){
        caixa(cena,i-7,.44,-32,1.01,.13,.09,papel)
        caixa(cena,i-7,.27,-32,.095,.56,.095,madeira)
        for(let j=0;j<2;j++)caixa(cena,8+j*.33,.025,-32-i*.2,.34,.02,.21,(i+j)%2?tinta:papel)
      }
      arquibancada(8,0,-41,.79)
    }
  }
}
