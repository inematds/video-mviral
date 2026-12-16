import {pincel,mao,vela,bacia,tinta,ouro,papel,impressao,contornoMao} from './desenho.js'

// Inserts desenhados na lente. (0,0) é o pivô do adereço.
export function frente(c,a,t,u,C){
  const {oval,linha,forma,local,luz,ret,faixa,texto}=pincel(c)
  const {tipo,cor=ouro,rotulo,brilho=0}=a
  function quadro(w,h){
    ret(-w/2+5,-h/2+12,w,h,'#1d102873',0,tinta,22)
    ret(-w/2,-h/2,w,h,faixa(0,-h/2,0,h/2,'#713a2c','#331c34'),7,tinta,22)
    ret(-w/2+10,-h/2+10,w-20,h-20,'#101737',4,'#f5aa52',16)
    for(let i of [-1,1])for(let j of [-1,1])oval(i*(w/2-23),j*(h/2-23),5,5,ouro)
  }
  function grade(){
    const dupla=a.dupla,esp=dupla?39:65,dy=dupla?57:69
    const valor=a.valores.findLast(([inicio])=>u>=inicio)||a.valores[0]
    const [,mes,n]=valor
    const w=dupla?438:774,h=dupla?950:912
    quadro(w,h)
    const y=-h/2
    if(dupla){
      texto(mes.toUpperCase(),0,y+69,66,papel,w-64)
      texto(String(n),0,y+196,174,cor,w-72)
      texto('de 100',0,y+311,96,papel,w-72)
    }else{
      texto(mes,0,y+72,68,cor,w-72)
      texto(n+(a.sufixo||' de 100'),0,y+157,83,papel,w-78)
    }
    for(let j=0;j<100;j++){
      const x=(j%10-4.5)*esp,b=Math.floor(j/10)*dy+y+(dupla?410:267),apagada=j<n && (a.apagar??1)*n>j
      if(apagada){
        oval(x,b-11,esp*.47,esp*.48,'#431e37')
        local(x,b,esp*.008,0,()=>vela(c,t,true,j))
        for(const i of [-1,1])linha(x-i*esp*.22,b-esp*.83,x+i*esp*.22,b-esp*.43,esp*.09,'#ff675b')
      }else local(x,b,esp*.0091,0,()=>vela(c,t,false,j))
    }
  }
  function lencol(){
    // Dobras e sombra de contato acompanham a mão durante a aproximação.
    ret(-620,-620,1240,1240,'#05071a')
    luz(-33,-45,186,'#365483')
    for(const lado of [-1,1])local(0,0,lado,lado*.09,()=>{
      forma('M63 70 Q93 47 130 -78 Q108 51 63 70 M82 63 Q135 21 260 34 Q150 35 82 63','#02052099')
      forma('M63 70 Q93 47 130 -78 Q84 50 63 70 M82 63 Q135 21 260 34 Q138 9 82 63','#5472ac55')
    },1)
    local(0,-125,1,-.41,()=>{
      ret(-610,-250,1220,250,faixa(0,-80,0,0,'#04051a','#101c40','#24365b'),2,'#060a23')
      linha(-610,-14,610,-14,2,'#080e2b')
      linha(-610,-10,610,-10,2,'#374e77')
    })
    local(9,9,1,0,()=>{
      c.globalAlpha*=.69
      forma('M-32 27 L-180 1600 H180 L32 27Z','#020319')
      forma(contornoMao,'#020319')
    })
  }
  function punho(){
    if(a.lencol)lencol()
    const manga=a.lencol?faixa(0,24,0,132,'#126071','#060a21'):a.manga||'#174168'
    forma('M-31 24 L-180 1600 L180 1600 L30 24Z',manga,6)
    forma('M-37 28 L34 28 L38 61 L-43 61Z',a.lencol?'#8294b7':papel,5)
    oval(23,49,5,5,ouro,2)
    mao(c,t,brilho,C.pista,a.ferida?a:null)
    if(a.corte)linha(31,-36,46,-41,4,'#592355')
  }
  const tipos={
    grade,
    titulo(){
      texto(rotulo,0,0,a.tam||77,cor,808,13,'DejaVu Serif')
    },
    calendario(){
      c.scale(1,Math.max(.03,Math.abs(Math.cos((a.virar||0)*Math.PI))))
      ret(-136,-97,272,194,papel,8,tinta,12)
      ret(-136,-97,272,62,'#ba2d41',6,tinta,10)
      for(const x of [-89,89])ret(x-8,-115,16,40,ouro,5,tinta,8)
      texto(rotulo,0,-62,36,'white',188)
      texto((a.virar||0)<.5?a.dias[0]:a.dias[1],0,36,88,tinta,233)
    },
    mao(){if(a.espelho)c.scale(-1,1);punho()},
    marca(){
      c.globalAlpha*=brilho
      luz(0,-6,95,C.pista,.46)
      impressao(c,C.pista)
    },
    bisturi(){
      forma('M-144 -9 L12 -9 L40 -3 L40 5 L-144 9 Q-156 0 -144 -9Z',faixa(0,-8,0,8,'white','#6e839d'),4)
      forma('M20 -6 L109 -6 Q97 14 76 16 L38 16Z','#f1fcff',3)
      for(let i=0;i<9;i++)linha(-89+9*i,-7,-93+9*i,7,2,'#414a65')
    },
    risco(){
      for(let i=0;i<7;i++)local(0,0,1,i*.9,()=>linha(24,0,46,0,7,ouro))
      linha(-11,-6,12,7,6,'#652259')
    },
    vela(){
      vela(c,t,u>=a.apaga)
      if(a.fumaca&&u>=a.apaga)for(let i=0;i<14;i++){
        const v=i/14
        oval(15*v*Math.sin(v*7+t*5),-66-94*v,3+v*8,7,'rgba(211,221,255,'+(.56*(1-v))+')')
      }
    },
    bacia(){bacia(c,t,a.agua,a.onda)},
    espuma(){
      const k=a.onda
      if(!k)return
      for(let i=0;i<45;i++){
        const v=(t*1.6+i*.618)%1
        const x=Math.sin(i*112)*(50+v*46),y=-Math.sin(v*3.14)*(20+35*(i%5)/5)
        oval(x,y,3*k,4*k,i%3?'#8fffff':'#eed4ff',.8,'#fff')
      }
      oval(0,3,70,10,'#16c6efaa',1,'#fff')
    },
    papel(){
      ret(-231,-132,462,264,'#55212080',0,tinta,6)
      ret(-240,-140,464,264,'#fff1ce',5,'#9d5631')
      ret(-225,-123,432,230,null,2,'#b5824e')
      texto(rotulo,0,-87,44,tinta,358,0,'DejaVu Serif')
      for(let j=0;j<4;j++)linha(-182,-37+j*29,168-j*19,-37+j*29,4,'#aa836d')
      forma('M45 84 q78 -71 45 -28 q-44 43 11 15 l11 5 l45 -7',null,4)
      if(a.selo)local(0,16,1,-.14,()=>{
        ret(-206,-47,412,94,'#fff1cecc',9,'#b2182a',6)
        texto(a.selo,0,4,53,'#b2182a',384)
      })
    },
    carimbo(){
      ret(-112,-43,224,43,'#742c23',7,tinta,7)
      ret(-118,-16,236,16,tinta)
      forma('M-38 -46 Q-12 -69 -41 -128 Q-68 -184 0 -189 Q68 -184 41 -128 Q12 -69 38 -46Z',faixa(-40,0,40,0,'#461928','#b25632','#421520'),7)
      ret(-43,-68,86,20,ouro,5,tinta,5)
    },
    chave(){
      oval(-41,0,25,25,null,19,tinta);oval(-41,0,25,25,null,10,ouro)
      for(let j of [20,11]){
        const cor=j===20?tinta:ouro
        linha(-16,0,73,0,j,cor)
        for(let x of [44,68])linha(x,0,x,22,j,cor)
      }
    },
    sombra(){ret(-1500,-2200,3000,4400,cor)}
  }
  if(!tipos[tipo])throw Error('Adereço desconhecido '+tipo)
  tipos[tipo]()
}
