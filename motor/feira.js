import {pincel,ouro,papel,tinta} from './desenho.js'
const rosa='#ef2678',verde='#13936b',lados=[-1,1]
export function palha(c,a){
  const {oval,ret,forma,local,linha,faixa}=pincel(c)
  const aba=a.aba||0
  local(0,0,1,aba+(a.voa||0)*.52,()=>{
    oval(0,0,83,15,'#e29037',5)
    forma('M-49 0 L-42 -31 Q-39 -46 0 -38 Q42 -46 45 -28 L50 0 Z',faixa(-50,0,46,0,'#db8927','#ffec95','#edac42'),5)
    for(let i=-5;i<=5;i++)linha(i*7,-32,i*7+4,-20,1.6,'#bd712a')
    ret(-48,-17,96,13,a.cor,3,tinta,4)
    forma('M-76 -4 Q-4 14 76 -4',null,5,'#ffdf71')
  })
}
export function traje(c,a){
  const {forma,linha,oval,faixa}=pincel(c)
  if(a.modelo==='coque'){
    forma('M-32 -122 L-55 -38 Q0 -23 55 -38 L31 -122Z','#183e68',5)
    for(let j=0;j<2;j++)forma('M-39 -124 Q-56 -92 -54 -74 L0 -46 L54 -74 Q55 -106 37 -122Z',faixa(-44,0,46,0,'#bf1256','#ff67ae',rosa),5)
    for(let i=-5;i<=5;i++)oval(i*9.4,-48-4.8*Math.abs(i),5,6,'#ffc1cf',1.6,'#742246')
    oval(0,-94,9,10,ouro,3)
  }else{
    for(const s of lados){
      linha(s*24,-112,s*16,-49,9,a.modelo==='viseira'?'#62332c':papel)
      oval(s*16,-52,3.4,3.4,ouro,1)
    }
    if(a.modelo==='viseira')forma('M-14 -109 L0 -103 L14 -109 V-92 L0 -99 L-14 -92 Z',rosa,2)
  }
}
export function penteado(c,a){
  const {oval,forma,linha,local,ret,faixa}=pincel(c)
  const m=a.modelo
  if(m==='coque'){
    oval(-17,-76,34,29,faixa(-35,-92,0,-55,'#f9f9ff','#b0b9d1','#66627e'),5)
    forma('M-39 -75 Q-37 -95 -14 -96 M-30 -69 Q-29 -89 -10 -89',null,3,papel)
    linha(-38,-60,20,-92,3,'#ac6b29');oval(20,-92,6,6,rosa,2)
    for(const s of lados)local(0,0,s,0,()=>{
      forma('M0 -48 Q-13 -22 -50 -22 Q-45 -9 -61 0 C-83 -36 -52 -81 0 -66',faixa(0,-64,0,-5,'#f1f6ff','#aab3c9','#707890'),5)
      forma('M-8 -59 Q-25 -38 -54 -34',null,3,'white')
      oval(59,21,5,7,ouro,2)
      oval(42,19,10,6,'#ffb4ae')
    },1)
    return
  }
  forma('M-61 3 Q-79 -67 0 -66 Q76 -66 61 6 L46 -21 Q19 -12 1 -30 Q-15 -13 -43 -20Z',a.cabelo||'#49262a',5)
  if(m==='palha'&&!a.semChapeu)local(0,-39-(a.voa||0)*56,1,0,()=>palha(c,a))
  if(m==='bone'){
    forma('M-65 -29 Q-55 -99 15 -76 Q54 -70 59 -34Z',a.cor,5)
    forma('M-7 -77 Q-37 -70 -33 -32 M-7 -77 Q22 -64 19 -33',null,3,'#8ed1ff')
    oval(-5,-78,9,5,ouro,3)
    forma('M-49 -32 Q19 -44 83 -33 Q101 -11 29 -21Z','#3b9aff',5)
  }
  if(m==='viseira'){
    ret(-63,-46,126,21,verde,5,tinta,7)
    forma('M-55 -30 Q-4 -38 57 -31 Q96 -8 20 -14 Q-21 -14 -55 -30Z','#43cf8d',4)
    linha(-56,-39,40,-39,3,'#b4ffbe')
  }
}
export function detalhes(c,a){
  const {oval,linha,forma}=pincel(c)
  if(a.modelo==='coque'){
    for(const s of lados){
      linha(s*39,15,s*59,4,2.8)
      oval(s*21,14,18,13,'#98ecff30',3.5)
      linha(s*25-7,17,s*25-2,12,2.8,'#fff')
    }
    linha(-3,13,3,13,3)
  }
  if(a.modelo==='viseira')forma('M-28 18 Q-18 27 0 18 Q18 27 28 18 M-28 19 L-29 16 M28 19 L29 16',null,3.8)
  if(a.sardas)for(const s of lados)for(let j=0;j<3;j++)oval(s*(34+j*5),15+j%2*4,1.7,1.7,'#ba4c25')
  if(a.barba)forma('M-59 6 Q-36 52 0 47 Q38 49 59 6 Q53 59 0 74 Q-50 61 -59 6',a.cabelo,4)
}
// Fita com pontos em V. Também acompanha curvas desenhadas na sala.
export function malha(c,pontos,largura=28){
  const path=new Path2D(pontos)
  for(const [cor,w] of [[tinta,largura+6],[rosa,largura],['#ffacbd',largura*.54]]){
    c.lineWidth=w;c.strokeStyle=cor;c.stroke(path)
  }
  c.setLineDash([largura*.125,largura*.33]);c.lineWidth=largura*.81
  c.lineCap='butt';c.strokeStyle='#aa144899';c.stroke(path);c.setLineDash([]);c.lineCap='round'
}
export function trabalho(c,a,t){
  const {oval,linha,local,forma,faixa}=pincel(c)
  const z=Math.sin(t*16),k=a.larga||0
  local(0,-72+106*k,1,k*.57,()=>{
    const h=(a.comprimento||50)*(1-.52*k)
    malha(c,'M-29 1 Q-42 '+h+' 9 '+(h-8)+' Q68 '+(h-22)+' 28 10',24)
    for(const s of lados){
      linha(s*29,0,s*(-7+5*z),-22,5)
      linha(s*29,0,s*(-7+5*z),-22,2.6,ouro)
    }
    for(let i=-3;i<=3;i++)oval(i*7,z*(i%2),6,8,i%2?rosa:'#ffadb7',2)
  })
}
export function espelho(c,t,angulo){
  const {oval,forma,local,ret,linha,faixa}=pincel(c)
  local(0,0,1,angulo,()=>{
    ret(-51,-102,102,204,'#75312b',6,tinta,22)
    ret(-44,-95,88,190,faixa(-44,-78,41,77,'#91e7fc','#efffff','#329cd3','#96ebff'),4,'#351d33',19)
    const d=Math.sin(t*4)*14
    for(const y of [-27,-9,40])linha(-37,y+29+d,37,y-23+d,y===-27?12:4,'#fffefab3')
    for(const s of lados)for(const j of lados)oval(s*43,j*92,3,3,papel)
  })
}
// Quadrúpede de perfil. Os cascos têm fase independente, o pescoço gira pelo ombro.
export function equino(c,a,t){
  const {oval,ret,forma,linha,local,faixa,texto}=pincel(c)
  const {cor,crina='#562523',corre=0,abaixa=0,come=0,numero,sono=false}=a
  const lento=a.lento||sono,f=t*16+(a.fase||0),passo=Math.sin(f),sobe=Math.abs(passo)*12*corre
  const pelo=faixa(-35,-165,16,-29,Filme.hex(cor,papel,.5),cor,Filme.hex(cor,tinta,.38))
  const h=lento?48:39
  c.rotate(a.inclina||0)
  if(a.poeira)for(let i=0;i<10;i++){
    const q=(i*.37+t*2)%1
    oval(-56-q*89,-14-q*(18+i*4),14+23*q,8+14*q,'rgba(255,219,137,'+a.poeira*(1-q)+')')
  }
  for(const s of lados)for(const j of lados){
    const v=corre*Math.sin(f+j*1.74+s*.67)
    const x=s*39+j*8,y=-62-sobe,dy=-10-28*Math.max(0,-j*v)
    const d='M'+x+' '+y+' l'+(v*22)+' 30 L'+(x+v*45)+' '+dy
    forma(d,null,16);forma(d,null,9,j>0?cor:crina)
    oval(x+v*45,dy+3,11,7,tinta)
  }
  c.translate(0,-sobe)
  local(-57,-94,1,.21*Math.sin(f*.6)+corre*.5,()=>{
    forma('M0 0 C-46 -25 -33 51 -74 34 Q-34 82 -13 26 L-2 33Z',crina,5)
    forma('M-8 4 Q-26 5 -33 37',null,3,'#ffce8b')
  })
  oval(-7,-87,72,h,pelo,6)
  forma('M-59 -109 Q-37 -128 4 -117',null,5,'#fff9ce99')
  local(37,-94,1,abaixa*1.15+.08*Math.sin(f)*corre,()=>{
    forma('M-19 1 Q1 -49 40 -77 L69 -59 Q33 -21 26 17',pelo,6)
    forma('M-16 -8 Q-28 -50 28 -81 L52 -70 Q15 -55 0 -16 L-5 -32Z',crina,4)
    local(50,-61,1,lento?.21:-.29,()=>{
      for(const s of lados)oval(-12+s*10,-28,8,sono?32:17,cor,4)
      forma('M-32 -4 C-39 -41 17 -48 28 -21 L58 7 Q61 44 26 37 L-14 23 Q-30 18 -32 -4Z',cor,5)
      forma('M-33 -4 Q-43 -47 15 -35 L31 -25 Q-11 -33 -25 -1Z',crina,4)
      if(!sono){
        oval(6,-5,13,14,papel,3)
        oval(10,-2,6,8,tinta);oval(12,-5,2,2,'white')
        if(lento)forma('M-9 -5 Q-5 -30 21 -13 L20 0Z',cor,3)
        else linha(-8,-22,19,-13,5)
      }else forma('M-6 -3 Q6 6 18 -5',null,5)
      local(38,20,1,.06*Math.sin(t*20),()=>{
        const mastiga=come*(1+Math.sin(t*19))
        oval(4,7+mastiga*4,21,13,'#e08a6c',4)
        oval(5,-2,23,16,'#ffbf91',4)
        oval(14,-6,5,4,tinta)
        if(come)for(let i=-1;i<3;i++)
          forma('M9 13 q23 '+(i*8+mastiga*4)+' 41 '+(13+i*11),null,5,i%2?'#185f2b':'#96d732')
      })
    })
  })
  if(numero!=null){
    ret(-52,-124,71,73,a.manta||'#c82840',5,tinta,17)
    ret(-47,-119,61,63,null,2,ouro,13)
    texto(numero,-16,-84,63,'white',54,3)
  }
}
