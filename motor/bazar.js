import {pincel,ouro,papel,tinta} from './desenho.js'
import {boneco} from './elenco.js'
import {malha,palha,equino} from './feira.js'

const madeira='#833829',bronze='#b66c2c',verde='#0b6751'
export function bazar(c,a,t,u,H,projetar){
  const {oval,ret,forma,linha,local,texto,faixa,luz}=pincel(c)
  const metal=faixa(-45,0,80,0,'#904720','#ffc852','#fff5ab','#da8021','#ffd253')
  const cor=H.cores.pista
  function nota(){
    ret(-82,-38,164,76,'#91dc8f',5,tinta,6)
    ret(-75,-31,150,62,null,3,verde,4)
    oval(0,0,30,27,verde);texto('$',0,2,48,papel,37)
    for(let s of [-1,1])for(let j of [-1,1])oval(s*61,j*17,8,7,verde)
  }
  function monte(){
    oval(0,43,131,21,'#1e092979')
    for(let i=0;i<7;i++)local(-12+Math.sin(i*15)*7,26-i*9,1.12,Math.sin(i*6)*.13,nota,.55)
    ret(-66,-48,29,97,ouro,3,tinta,2)
    for(let k=0;k<3;k++)for(let i=0;i<[6,3,2][k];i++){
      const x=94-k*43,y=36+k*8-i*9
      oval(x,y,24,10,bronze,3);oval(x,y-5,24,10,ouro,2)
      oval(x,y-5,16,6,null,2,bronze)
    }
  }
  function estrela(k){
    if(!k)return
    c.save();c.globalAlpha*=k
    luz(0,0,191,cor);luz(0,0,97,'#ffea58')
    local(0,0,.58+.42*k,t*3,()=>{
      for(let i=0;i<8;i++)local(0,0,1,i*.7854,()=>{
        forma('M-12 0 L0 -103 L12 0Z',i%2?ouro:'#ffffcd')
        oval(0,-130,6,10,'#fff4ad')
      })
    })
    oval(0,0,27,27,'white')
    c.restore()
  }
  function telegrafo(k){
    const lat=faixa(0,-110,0,40,'#fff3ac','#f6a43b','#884621','#ffc554')
    ret(-169,19,338,43,madeira,6,tinta,10);ret(-164,26,328,8,ouro)
    for(let x of [-126,-73]){
      ret(x-21,-44,42,67,metal,4,tinta,5)
      for(let i=0;i<9;i++)linha(x-21,-35+6*i,x+21,-35+6*i,3,'#a9371f')
      ret(x-23,-56,46,13,lat,4)
    }
    ret(-26,-74,51,96,lat,5,tinta,8)
    local(0,-60,1,k*.16-.1,()=>{
      ret(-120,-8,252,16,metal,5,tinta,3)
      ret(101,-36,21,28,lat,4)
      oval(112,-39,38,13,tinta)
      oval(113,-43,27,6,'#90614a')
      ret(83,7,12,19,ouro,3)
    })
    ret(76,-12,24,31,lat,4)
    oval(0,-60,11,11,ouro,4)
    for(let x of [-149,144])oval(x,48,6,6,ouro,2)
    local(89,-14,.75,0,()=>estrela(k))
  }
  function quadro(w,h){
    ret(-w/2,-h/2+9,w,h,'#45232b',6,tinta,12)
    ret(-w/2,-h/2,w,h,faixa(0,-h/2,0,h/2,'#ffcb66','#994223','#cf7f31'),5,tinta,12)
    ret(-w/2+14,-h/2+14,w-28,h-28,faixa(-w/2,-h/2,w/2,h/2,'#124943','#0f2834','#12433f'),3,tinta,6)
    for(let i of [-1,1])for(let j of [-1,1])oval(i*(w/2-9),j*(h/2-9),3,3,papel)
    ret(w*.24,h/2-21,29,6,papel,1)
  }
  const tipos={
    figura(){boneco(c,{...H.personagens[a.ator],...a},t,H.cores)},
    corrida(){
      for(const [i,ator] of a.participantes.entries()){
        const v=a.fase-i
        if(v<0||v>=1)continue
        local((v-.5)*1840,0,1.39,0,()=>equino(c,{...H.personagens[ator],corre:1,poeira:.9},t))
      }
    },
    pontos(){
      for(let j=0;j<a.total;j++){
        const x=(j-(a.total-1)*.5)*54
        oval(x,0,21,21,'#062d46',3,'#f8b957')
        if(j<a.numero){
          luz(x,0,32,cor)
          oval(x,0,13,13,'#fff4a3')
        }
      }
    },
    chapeu(){palha(c,a)},
    tecido(){
      if(!a.extremos)return malha(c,a.caminho,a.largura)
      const [[x,y,s],[b,d,k]]=a.extremos.map(projetar)
      if(s>0&&k>0)malha(c,'M'+x+' '+y+' Q'+((x+b)/2)+' '+(Math.max(y,d)+a.folga)+' '+b+' '+d,a.largura)
    },
    novelo(){
      oval(0,0,62,62,'#ed3577',6)
      for(let i=-2;i<=2;i++)local(0,0,1,.53,()=>forma('M'+i*16+' -49 q-45 44 0 98',null,6,'#ffaea8'))
      for(let i=0;i<4;i++)forma('M-55 '+(-19+i*10)+' q51 34 104 0',null,5,'#af124c')
    },
    luz(){estrela(a.brilho)},
    reflexo(){
      c.globalAlpha*=a.brilho
      luz(0,0,126,cor,.76)
      local(0,0,1,-.32,()=>ret(-81,-18,160,32,faixa(-80,0,80,0,'#ffdf2900','#fff69dad','#ffdf2900')))
      for(let x of [-21,21])local(x,14,.18,0,()=>estrela(1))
    },
    lousa(){
      const {w=420,h=170,linhas=[]}=a
      c.scale(1,a.abertura??1)
      quadro(w,h)
      for(const [str,x,y,tam,largura,cor] of linhas)texto(str,x,y,tam,cor||papel,largura)
      if(a.numero!=null){
        const k=a.impacto||0
        texto(a.numero,0,6,(h-42)*(1+.19*k),ouro,w-50,5)
      }
    },
    dinheiro(){
      if(a.casa){
        oval(0,67,158,55,'#163e3f',6)
        oval(0,67,147,47,null,3,ouro)
        texto(a.casa,0,79,65,papel,100)
      }
      const h=a.altura||0,k=a.impacto||0
      local(0,-h,1+k*.12,0,monte,1-k*.22)
      if(a.mao){
        local(-31,-43-h,1,-.21,()=>{
          linha(-93,-42,-26,-14,19)
          oval(0,-6,51,23,papel,5)
          for(let i=0;i<3;i++)linha(i*16,2,i*16,13,3)
        })
      }
      if(k)for(let i=0;i<7;i++)local(0,0,1,i*.49-1.49,()=>{
        if(i>1&&i<5)return
        linha(0,-135,0,-135-k*66,11,ouro)
        linha(13,-132,13,-132-k*45,5,papel)
      })
    },
    chuvaPapel(){
      for(let i=0;i<36;i++){
        const v=(a.queda*(1+i%5*.19)-i*.024)
        if(v<0||v>1)continue
        const x=(i*337)%1240-620+79*Math.sin(v*6+i)
        const y=v*2250-170
        if(Math.abs(x)<303&&y>395&&y<1165)continue
        local(x,y,.72+.14*(i%5),v*6+i,nota,.14+.92*Math.abs(Math.sin(i+v*11)))
      }
    },
    telegrafo(){telegrafo(a.batida||0)},
    relogio(){
      oval(0,0,144,144,madeira,8);oval(0,0,133,133,metal,4);oval(0,0,114,114,papel,5)
      for(let j=0;j<12;j++)local(0,0,1,j*Math.PI/6,()=>linha(0,-90,0,-102,6))
      for(let j=0;j<2;j++)local(0,0,1,j?a.tempo:a.tempo/12+2,()=>linha(0,13,0,j?-81:-54,j?7:11))
      oval(0,0,12,12,ouro,4)
    },
    sol(){luz(0,0,156,'#ffb923');oval(0,0,60,60,'#fffbc3',6,ouro)},
    capim(){
      for(let i=-5;i<=5;i++)forma('M0 0 Q'+i*11+' -24 '+i*9+' '+(-55+18*Math.sin(i*7))+' L'+i*6+' 0Z',i%2?'#8ccb23':verde,2)
    },
    nuvem(){
      for(let i=0;i<10;i++){
        const v=(i*.39+t*.91)%1
        oval((v-.5)*184,Math.sin(i*7)*38,38+v*22,44,'#ffdfa8',3,'#cd7a35')
      }
      for(let i=0;i<5;i++)local(131*Math.sin(i*4+t*5),74*Math.cos(t*5+i*4),.3,0,()=>estrela(.79))
    },
    lembranca(){
      for(let i=0;i<3;i++)oval(-100+i*45,345+i*38,30-i*8,25-i*6,papel,6)
      oval(0,0,439,346,papel,11)
      c.save();c.clip()
      ret(-440,-350,880,700,faixa(0,-344,0,320,'#4acbff','#fff6c5','#f6b961'))
      for(let i=-4;i<4;i++)oval(i*142,60,147,119,i%2?'#42ad61':'#96c53c')
      ret(-444,26,888,320,'#f8bc68')
      for(let i=-5;i<=5;i++)linha(i*100,22,i*100,-35,11,madeira)
      linha(-460,-26,460,-26,15,papel)
      local(a.xCavalo,26,1.37,0,()=>{
        oval(0,-6,137,13,'#71392777')
        equino(c,H.personagens[a.animal],t)
      })
      local(a.xCarro,245,1,0,()=>{
        oval(0,0,242,17,'#71392765')
        linha(-90,-76,83,-76,12,madeira)
        for(let i=0;i<3;i++)for(let j=0;j<4-i;j++)local(-195+46*j+23*i,-122-i*36,1,0,()=>{
          oval(0,0,28,24,'#92cf31',5)
          for(let k=-1;k<=1;k++)forma('M'+k*13+' -19 q-12 15 0 38',null,5,verde)
        })
        forma('M-245 -121 H-9 L-34 -51 H-219Z','#e0522e',7)
        for(let i=0;i<2;i++)linha(-226,-101+26*i,-34,-101+26*i,6,ouro)
        for(const x of [-189,-68])local(x,-41,1,a.voltas,()=>{
          oval(0,0,42,42,madeira,7)
          for(let i=0;i<8;i++)local(0,0,1,i*.785,()=>linha(0,-33,0,0,6,ouro))
          oval(0,0,9,9,ouro,2)
        })
        local(117,-6,1.16,0,()=>equino(c,{cor:'#9b90a2',crina:tinta,sono:true},t))
        for(let i=0;i<3;i++)texto('Z',220+20*i,-212-28*i+6*Math.sin(t*6),37+i*7,papel,52,5)
      })
      c.restore()
    },
    fio(){
      const pontos=a.postes.map(projetar)
      for(const [x,y,s] of pontos)if(s>0){
        local(x,y,s,0,()=>{
          ret(-9,0,18,655,madeira,3)
          ret(-49,2,98,12,bronze,3)
          for(const j of [-1,0,1])ret(j*36-6,-12,12,16,'#b3ebff',3,tinta,4)
        })
      }
      for(let i=1;i<pontos.length;i++){
        const [x,y,s]=pontos[i-1],[b,d,k]=pontos[i]
        if(s<=0||k<=0)continue
        for(const j of [-1,0,1]){
          const l=x+j*36*s,r=b+j*36*k,h=(s+k)*19
          forma('M'+l+' '+y+' Q'+(l+r)/2+' '+((y+d)/2+h)+' '+r+' '+d,null,Math.max(3,(k+s)*2))
          if(j===0&&a.avanco>=i-1&&a.avanco<i){
            const q=a.avanco-i+1
            local(l+(r-l)*q,y+(d-y)*q+2*q*(1-q)*h,.82,0,()=>estrela(.96))
          }
        }
      }
    }
  }
  if(!tipos[a.tipo])throw Error('Adereço desconhecido '+a.tipo)
  tipos[a.tipo]()
}
