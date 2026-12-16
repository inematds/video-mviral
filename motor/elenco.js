import {traje,penteado,detalhes,trabalho,malha,espelho} from './feira.js'
import {pincel,mao,bacia,tinta,ouro,papel} from './desenho.js'

// Origem entre os pés. Uma unidade do cenário equivale a cem pontos de desenho.
export function boneco(c,a,t,C){
  const {linha,oval,ret,forma,local,faixa,texto}=pincel(c)
  const {cor,modelo:m,expressao:e,gesto:g,olhar:o=0,inclina=0,passo=0}=a
  const andar=passo*Math.sin(t*12),baixo=a.ajoelha||0, queda=a.desanimo||0
  const tranca=m==='tranca'
  const chapeu=m==='cartola', gravida=m==='gestante', mulher=gravida||m==='touca'||m==='mae'||tranca
  const novo=['coque','viseira','palha','bone'].includes(m)
  const fase=a.fase||0, ondas=Math.sin(5*t+fase)*(1-(a.firme||0))
  const cabelo=a.cabelo||'#693629'
  for(const s of [-1,1]){
    const dx=s*(16+andar*17)+(a.balanco||0)*26
    const dy=-6-Math.max(0,s*andar*11)-Math.abs(a.balanco||0)*(s>0?27:11)
    linha(s*13,-60+baixo*30,dx,dy,7)
    oval(dx+s*4,dy,11,5,tinta)
    if(baixo>.4)linha(dx,dy,dx-23*baixo,dy,8)
  }
  if(baixo>0){
    linha(-12,-10,-12-56*baixo,-7,10)
    oval(-12-61*baixo,-7,13,7,tinta)
  }
  c.translate(0,29*baixo+queda*8-4*Math.abs(andar))
  c.rotate(inclina+.015*ondas)
  const casaco=faixa(-38,0,40,0,Filme.hex(cor,tinta,.45),cor,cor,Filme.hex(cor,tinta,.34))
  if(tranca){
    forma('M-26 -125 Q-62 -121 -58 -79 L-38 -75 L-42 -23 Q0 -13 42 -23 L38 -75 L58 -79 Q62 -121 26 -125Z',faixa(-60,0,60,0,'#bddbe6',cor,cor,'#bddbe6'),5)
    forma('M-30 -120 Q0 -76 30 -120 M-56 -84 L-38 -82 M38 -82 L56 -84',null,4,'#66a5b6')
  }else{
    if(m==='padre'||mulher)forma('M-23 -122 L-54 -34 Q0 -18 54 -34 L24 -122Z',casaco,6)
    else forma('M-27 -122 Q-41 -86 -31 -43 Q-14 -39 0 -51 Q12 -39 32 -43 Q43 -90 26 -122Z',casaco,6)
    forma('M-22 -122 L0 -76 L22 -122',papel,3)
    forma('M-28 -112 L-17 -91 L-22 -87 L0 -67 L22 -87 L17 -91 L28 -112',null,3,Filme.hex(cor,papel,.66))
    for(let j=0;j<3;j++)oval(0,-74+j*10,3,3,ouro,1.4)
  }
  if(gravida)oval(17,-70,36,32,casaco,5)
  if(gravida&&baixo>.5){
    oval(22,-36,25,9,casaco,4)
    linha(-29,-48,11,-38,3,Filme.hex(cor,tinta,.45))
  }
  if(m==='padre'){linha(0,-91,0,-49,6,ouro);linha(-12,-76,12,-76,5,ouro)}
  if(m==='lenco'||m==='idoso'){
    forma('M-34 -125 L-9 -108 L-19 -82 L-5 -87 L6 -110 L37 -121 L32 -104 Q0 -94 -33 -106Z','#ffb224',3)
    oval(0,-107,8,8,ouro,3)
  }
  if(novo)traje(c,a)
  const sobe=queda*9+ondas*1.6
  local(0,-178+sobe,1,a.cabeca??(-inclina*.6+.036*ondas),()=>{
    const cara=a.rubor?Filme.hex('#fffdf5',a.tom||'#ff3421',a.rubor):'#fffdf5'
    if(tranca){
      oval(0,-1,73,74,cabelo,5)
      local(60,26,1,-.13,()=>{
        forma('M0 63 Q17 80 4 98 L-8 78Z',cabelo,4)
        for(let i=5;i>=0;i--)local(i%2?4:-4,12*i,1,i%2?.65:-.65,()=>{
          oval(0,0,12-i*.6,18-i*.9,cabelo,3)
          forma('M-6 -6 Q-9 1 -3 8',null,3,'#60607a')
        })
        ret(-10,66,20,8,'#48c0ca',3,tinta,4)
      })
    }else if(mulher)oval(0,-10,70,67,cabelo,6)
    oval(0,0,63,62,faixa(-10,-47,20,64,cara,cara,Filme.hex(cara,'#a478a1',.24)),6.5)
    if(novo)penteado(c,a)
    else if(m==='lenco'){
      forma('M-62 2 Q-80 -40 -48 -59 Q-42 -78 -17 -69 Q4 -90 29 -66 Q61 -71 58 -43 Q79 -24 61 11 L47 -12 Q44 -39 17 -38 Q-8 -23 -38 -38 Q-35 -16 -50 -10 L-52 5Z',cabelo,6)
      forma('M-46 -50 Q-35 -62 -17 -55 M-5 -61 Q7 -69 18 -56',null,4,'#c98753')
    }else if(m==='idoso'||m==='oculos'){
      for(const s of [-1,1])local(0,0,s,0,()=>{
        forma('M56 1 Q38 -43 54 -45 L65 -37 L76 -45 L71 -18 L62 4Z',cabelo,4)
        linha(10,-62,23,-68,3,cabelo)
      },1)
    }else if(tranca){
      forma('M-62 13 Q-87 -73 0 -73 Q82 -73 62 14 L51 -16 Q16 -22 0 -49 Q-21 -21 -52 -16Z',cabelo,5)
      forma('M-9 -58 Q-28 -34 -49 -33 M10 -58 Q24 -37 45 -34',null,4,'#454459')
    }else if(mulher){
      forma('M-62 2 Q-76 -61 -12 -70 Q60 -76 64 -3 Q48 -4 24 -39 Q-21 -13 -40 -28 L-58 4Z',cabelo,5)
      if(m==='touca')forma('M-68 -16 Q-96 -60 -61 -62 Q-50 -93 -13 -78 Q13 -96 38 -76 Q86 -77 69 -15 Q-3 -58 -68 -16Z',papel,5)
      else {oval(39,-58,30,27,cabelo,5);linha(14,-54,51,-38,9,cor)}
    }else{
      forma('M-63 2 L-66 -36 Q-34 -91 37 -57 Q72 -44 62 8 L45 -24 Q0 -55 -48 -24 L-57 2Z',cabelo,4)
    }
    if(chapeu||m==='quepe'||m==='padre'){
      const h=chapeu?59:26
      local(0,-43,1,a.aba||0,()=>{
        const pano=faixa(-50,0,50,0,'#110e21','#484466','#21192f','#141124')
        oval(0,2,74,12,tinta,4)
        forma('M-48 0 L-54 -'+h+' Q0 -'+(h+11)+' 54 -'+h+' L48 0Z',m==='quepe'?cor:pano,5)
        ret(-48,-15,96,12,cor,2)
        oval(0,-h,54,7,'#4c4861',4);oval(13,-9,5,5,ouro,1.8)
        forma('M-66 0 Q0 15 66 0',null,2,'#86758a')
      })
    }
    const furia=e==='furioso', choque=e==='chocado',ri=e==='rindo',triste=e==='triste'||e==='preocupado'
    const pisca=e==='piscando'||(!a.atento&&(t+fase+.35)%3.3<.115)
    c.translate(7*o,2)
    for(const s of [-1,1]){
      const x=21*s
      if(ri||pisca)forma('M'+(x-9)+' 6 q9 -'+(ri?14:3)+' 18 0',null,6)
      else if(e==='febre'||e==='cansada'){
        const k=e==='febre'?1:0
        oval(x+s*9,18,10,5,k?'#f0606c':'#ffcba6')
        oval(x+o*3,8,5,6-k*2,tinta)
        linha(x-9,4-s*k*4,x+9,4+s*k*4,4)
        if(k&&s===1)oval(43,-5,3,7,'#97d9ff',1)
      }else if(choque){
        oval(x,3,16,19,'white',4);oval(x+4*o,5,6,8,tinta)
      }else{
        oval(x+3*o,5+(a.vertical||0),furia?8:6,furia?8:10,tinta)
        oval(x+3*o-2,1+(a.vertical||0),2,2,'white')
      }
      const b=choque?-22:furia?-7:-12
      sobrancelha(x,b,s,furia?-12:triste?10:e==='orgulhoso'&&s>0?-8:-2)
      if(e==='triste')oval(x+s*4,19+ondas*2,4,8,'#50c5fc',1.5)
      if(m==='oculos'||m==='lenco'||m==='idoso')oval(x,5,19,18,null,3)
      if(a.bigode) local(0,0,s,0,()=>forma('M0 22 Q9 14 18 24 Q28 29 31 18 Q35 40 0 30Z',cabelo,2),1)
    }
    function sobrancelha(x,y,s,d){linha(x-s*11,y-d*.5,x+s*11,y+d*.5,furia?8:6)}
    if(['oculos','lenco','idoso'].includes(m))linha(-2,4,2,4,3)
    if(novo)detalhes(c,a)
    const y=a.bigode?40:32
    if(a.sorriso)forma('M-12 33 Q3 44 18 25',null,4.6)
    else if(ri||furia){
      local(0,y,1,0,()=>{
        forma(ri?'M-23 -6 Q0 -2 23 -6 Q0 29 -23 -6Z':'M-21 6 Q-19 -16 0 -11 Q21 -16 21 6Z',ri?tinta:'white',4)
        if(furia){linha(-18,-2,18,-2,2);for(let i=-1;i<=1;i++)linha(i*9,-9,i*9,4,2)}
        else linha(-10,-2,10,-2,4,papel)
      })
    }else if(choque||e==='falando') oval(0,y,choque?10:12,choque?12:7+4*Math.sin(22*t),tinta)
    else forma('M-12 '+y+' q12 '+(triste||e==='febre'?-13:e==='orgulhoso'||e==='feliz'?14:0)+' 24 '+(e==='orgulhoso'?-6:0),null,5)
    if(a.fumaca)for(let i=0;i<9;i++){
      const v=(i/9+t*1.7)%1,s=i%2?1:-1
      const k=Number(a.fumaca)
      oval(s*(64+29*v*k),-7-72*v*v*k,(6+v*12)*k,(6+v*11)*k,'rgba(255,247,230,'+Math.min(1,(1-v)*k)+')',1.5,'#53335177')
    }
  })
  const alvos={
    croche:[[-32,-71+4*Math.sin(t*16)],[32,-71-4*Math.sin(t*16)]],
    espelho:[[-81,-224],[58,-100]],
    bengala:[[-80,-92],[76,-139]],bacia:[[-69,-83],[69,-83]],bracos:[[-78,-136],[76,-139]],
    rezar:[[36,-93],[57,-97]],pegar:[[70,-107],[91,-122]],
    segurar:[[-32,-72],[32,-70]],embalar:[[-42,-70],[44,-70]],
    fichas:[[-65,-77],[65,-77]],luva:[[-35,-60],[80,-144]],
    sino:[[-75,-112],[42,-50]],chave:[[ -46,-64],[86,-104]],
    mostrar:[[-62,-115],[63,-114]],empurrar:[[38,-80],[84,-80]],
    apontar:[[-41,-62],[96,-109]],esquerda:[[-96,-109],[41,-62]]
  }
  if(a.enrola)alvos.cachecol=[[-51,-80-a.enrola*36],[45,-88+a.enrola*72]]
  const maos=(a.alvos||alvos[g]||[[-42,-50],[42,-50]]).map(([x,y],i)=>[x-andar*(i?1:-1)*20,y+(g==='bengala'&&i?0:a.baixar||0)+(g==='bracos'?9*Math.sin(10*t+fase+i):2*ondas)])
  maos.forEach(([x,y],i)=>{
    const s=i?1:-1
    forma('M'+s*29+' '+(-110+queda*11)+' Q'+(s*52+x*.36)+' '+(Math.max(-82,y)+17)+' '+x+' '+y,null,7)
  })
  local(0,ondas*2,1,0,()=>{
    if(g==='croche'&&!(a.larga>.51))trabalho(c,a,t)
    if(g==='espelho')local(108,-120,.97,0,()=>espelho(c,t,a.angulo||0))
    if(a.enrola){
      const k=a.enrola
      const altura=-80-k*36
      malha(c,'M-51 '+altura+' Q-21 '+(-31-k*77)+' 27 '+altura+' Q52 -112 45 '+(-88+k*72),20)
      if(k>.52){
        local(-26,-102,Filme.trecho(k,.52,1),0,()=>{
          malha(c,'M-17 -12 Q-24 12 8 1 Q35 -7 63 -16',19)
          malha(c,'M4 3 Q-1 16 -17 37',17)
          oval(1,0,13,11,'#ff6198',3)
        })
      }
    }
    if(g==='bacia')local(0,-89+(a.baixar||0),.93,0,()=>{
      bacia(c,t,true,a.onda??.22)
      if(a.placa){
        ret(-74,26,148,31,'#194d68',2.5,ouro,5)
        texto(a.placa,0,42,18,papel,138)
      }
    })
    if(g==='embalar'){
      local(0,-4,1,.27,()=>{
        ret(-58,-109,115,55,'#ffdc82',5,tinta,29)
        oval(-31,-85,23,23,papel,4)
        for(const x of [-40,-24])linha(x-3,-87,x+3,-86,3)
        forma('M-13 -106 L22 -58 M-2 -107 L35 -62',null,4,'#cc7b40')
      })
    }
    if(g==='segurar'){ret(-58,-99,116,56,'#cf8043',5);ret(-62,-107,124,14,'#fcc583',4);ret(-17,-82,34,10,tinta,2)}
    if(g==='fichas')for(const s of [-1,1])local(s*41,-77,1,.14*s,()=>{
      ret(-34,-48,68,96,papel,4)
      for(let j=-1;j<=1;j++)linha(-23,23*j,23,23*j,2,'#cca879')
      forma('M-28 7 L-17 5 L-9 -14 L1 21 L10 -9 L16 7 L26 7',null,5,'#bd3348')
    })
  })
  maos.forEach(([x,y],i)=>{
    const s=i?1:-1
    local(x,y,1,0,()=>{
      if(g==='sino'&&!i)local(0,4,1.39,ondas*.62,()=>{
        oval(0,35,6,6,tinta);forma('M0 0 Q-13 2 -14 22 L-23 32 H23 L14 22 Q13 2 0 0Z',ouro,4)
      })
      if(g==='chave'&&i&&!a.semObjeto){oval(10,0,12,12,null,6,ouro);linha(22,0,68,0,7,ouro);linha(64,0,64,12,7,ouro)}
      if(g==='bengala'&&!i){
        linha(0,-4,0,91,14);linha(0,-4,0,87,7,ouro)
        oval(0,-13,11,11,ouro,3)
        if(a.batida)for(let j of [-1,1]){
          linha(j*9,85,j*31,67,7,ouro)
          linha(j*12,92,j*35,91,6,papel)
        }
      }
      if((g==='apontar'&&i)||(g==='esquerda'&&!i)){const ponta=a.brilho?50:24
        linha(0,0,ponta*s,-6,15);linha(0,0,ponta*s,-6,8,a.brilho?C.pista:papel)
        oval(0,0,12,11,a.brilho?C.pista:papel,4)
        if(a.brilho)pincel(c).luz(18*s,0,49,C.pista,.72)
        return}
      if(a.brilho||g==='luva'&&i||g==='mostrar'){
        local(0,0,s*(g==='luva'?.48:.35),s*.26,()=>mao(c,t,a.brilho||0,C.pista),g==='luva'?.48:.35)
      }else oval(0,0,10,10,papel,4)
    })
  })
}
