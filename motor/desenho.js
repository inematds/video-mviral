// Pincéis compartilhados pelos recortes e pelas miniaturas no cenário.
export const tinta='#191427', ouro='#ffca54', papel='#fff8e8'
export function pincel(c){
  c.lineCap=c.lineJoin='round'
  const pintar=(cor,b=0,linha=tinta)=>{
    if(cor){c.fillStyle=cor;c.fill()}
    if(b){c.strokeStyle=linha;c.lineWidth=b;c.stroke()}
  }
  function oval(x,y,r,h,cor,b,l){
    c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);pintar(cor,b,l)
  }
  function ret(x,y,w,h,cor,b,l,r=0){
    c.beginPath();c.roundRect(x,y,w,h,r);pintar(cor,b,l)
  }
  function forma(d,cor,b=0,l=tinta){
    const p=new Path2D(d)
    if(cor){c.fillStyle=cor;c.fill(p)}
    if(b){c.lineWidth=b;c.strokeStyle=l;c.stroke(p)}
  }
  function linha(x,y,a,b,w=4,cor=tinta){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);pintar(null,w,cor)
  }
  function texto(s,x,y,h,cor,largura,b=0,f='DejaVu Sans',l=tinta){
    c.font='900 '+h+'px "'+f+'",sans-serif';c.textAlign='center';c.textBaseline='middle'
    if(b){c.lineWidth=b;c.strokeStyle=l;c.strokeText(s,x,y,largura)}
    c.fillStyle=cor;c.fillText(s,x,y,largura)
  }
  function luz(x,y,r,cor,op=1){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,cor);g.addColorStop(.4,cor+'80');g.addColorStop(1,cor+'00')
    c.save();c.globalAlpha*=op;ret(x-r,y-r,r*2,r*2,g);c.restore()
  }
  function faixa(x,y,a,b,...cores){
    const g=c.createLinearGradient(x,y,a,b);cores.forEach((v,i)=>g.addColorStop(i/(cores.length-1),v));return g
  }
  function local(x,y,s,r,fn,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()}
  return {oval,ret,forma,linha,texto,luz,faixa,local}
}

export const contornoMao='M-28 43 Q-34 27 -46 13 L-62 -9 C-71 -24 -55 -32 -45 -22 L-31 -9 L-39 -54 Q-39 -72 -22 -66 L-14 -34 L-15 -81 Q-10 -95 3 -85 L7 -36 L11 -75 Q20 -87 29 -74 L26 -29 L37 -57 Q51 -64 54 -50 L44 4 Q43 20 28 43 Z'

// A mão que toca as duas superfícies está espelhada.
export function impressao(c,cor){
  const {forma,faixa}=pincel(c)
  c.save()
  c.scale(-1,1)
  forma(contornoMao,faixa(0,-88,0,42,'#ec94ff',cor,'#7613bb'),3,'#600b99')
  forma('M-30 -9 Q-4 -1 -11 24 M-2 -18 Q17 -11 31 -23',null,3,'#f9baff')
  c.restore()
}

function infeccao(c,t,cor,{ponto,raios,brilho}){
  const {forma,luz,oval,linha}=pincel(c)
  c.save()
  c.globalAlpha*=1-brilho
  forma('M-13 7 L1 -5 L-2 3 L12 -3',null,4,'#541342')
  if(ponto){
    luz(0,0,34*ponto+20*raios,cor)
    if(raios){
      // A frente luminosa avança pelo traçado de cada ramificação.
      for(let i=0;i<11;i++){
        const ang=i*Math.PI*2/11
        const alcance=(34-10*Math.sin(ang))*(1+.1*Math.cos(i*4))
        const avanco=Math.min(1,raios*(1+(i%4)*.14))
        let x=0,y=0
        for(let j=1;j<=6;j++){
          const q=Math.min(j/6,avanco),r=q*alcance
          const anterior=j===1?0:Math.sin(i*7+(j-1)*5)
          const desvio=3*Filme.mistura(anterior,Math.sin(i*7+j*5),q*6-j+1)
          const X=r*Math.cos(ang)-desvio*Math.sin(ang),Y=r*Math.sin(ang)+desvio*Math.cos(ang)
          linha(x,y,X,Y,3.2,'#8a0ce1')
          linha(x,y,X,Y,1.2,'#ffd3ff')
          x=X;y=Y
          if(q===avanco)break
        }
        luz(x,y,6,'#fa9aff')
      }
    }
    const r=ponto*(6+.7*Math.sin(t*18))
    oval(0,0,r,r,cor,1,'#681192')
    luz(0,0,r*1.6,'#ff9aff')
    oval(0,0,r*.44,r*.44,'#fff1ff')
  }
  c.restore()
}

export function mao(c,t,k,cor,ferida=null){
  const {forma,luz,oval,linha,faixa}=pincel(c)
  const d=contornoMao
  if(k) luz(0,-9,135+7*Math.sin(t*10),cor,k)
  forma(d,faixa(-45,-60,36,28,'#ffffff','#fff9ef','#d0c3d9'),6)
  c.save();c.clip(new Path2D(d))
  if(ferida){
    forma(d,faixa(-40,-72,36,37,'#1b347358','#101741a8'))
    infeccao(c,t,cor,ferida)
  }
  if(k){
    const r=k*(117+4*Math.sin(t*12))
    luz(-3,0,r*1.8,cor)
    oval(-3,0,r,r,cor+'af')
    for(let i=0;i<18;i++){
      let a=i*2.4,x=Math.sin(a)*r*.36,y=Math.cos(a)*r*.41
      linha(0,0,x,y,2,'#7321be')
      linha(x,y,2*x+7*k,2*y,1.5,'#f9a9ff')
    }
    luz(-3,0,r*.5,'#ff9cff')
  }
  c.restore()
  forma('M-31 -9 Q-4 -1 -11 24 M-2 -18 Q17 -11 31 -23',null,3,'#573866')
  if(k>.22){
    c.save();c.globalAlpha*=k
    for(let i=0;i<13;i++){
      const v=(i*.618+t*.71)%1,x=Math.cos(i*3.5)*(48+27*v),y=30-131*v
      luz(x,y,16,cor);oval(x,y,3,3,'#fff4ff')
    }
    c.restore()
  }
}

export function bacia(c,t,agua,onda=0){
  const {oval,forma,faixa,linha}=pincel(c)
  forma('M-84 0 Q-75 57 -41 59 L41 59 Q75 57 84 0Z',faixa(-83,0,84,0,'#5f7a9c','#fff','#d9f2ff','#8db3d5','#4d618c'),6)
  forma('M-76 18 Q0 42 76 18',null,5,'#2866ac')
  oval(0,0,86,20,papel,5);oval(0,0,76,14,'#506786',3,'#264b7b')
  if(agua){
    oval(0,3,73,11,'#24d9ff')
    oval(0,3,52+9*Math.sin(t*12),6,null,2,'#edffff')
    if(onda>1)for(const s of [-1,1]){
      const h=onda-1
      for(let j=0;j<6;j++){
        const x=s*(56+j*8)
        linha(s*(40+j*6),-3,x,-h*(9+14*Math.sin(j*.5)),6,'#24d9ff')
        oval(x*1.23,-h*(14+16*Math.abs(Math.cos(j*2))),3,5,'#5beaff',1.4,'#efffff')
      }
    }
    for(let i=0;i<10;i++){
      const x=(i%2?1:-1)*(19+6*i),y=-(12+22*Math.abs(Math.sin(i*4)))*onda
      if(onda>0) oval(x,y,2*onda,4*onda,'#7bffff',1,'#e0ffff')
    }
  }
  for(let i=0;i<3;i++)linha(-45+i*6,31,-42+i*6,40,2,'#fff')
}

export function vela(c,t,apagada,fase=0){
  const {luz,oval,ret,linha,forma,faixa,local}=pincel(c)
  oval(0,0,25,6,'#d88c31',2)
  ret(-13,-54,26,53,apagada?'#665f81':faixa(-13,0,13,0,'#ffae46','#fffee7','#ffcb6d'),2,tinta,4)
  oval(0,-53,13,4,apagada?'#bcb3c4':'#fff2ba')
  linha(0,-54,2,-65,3)
  if(apagada){
    for(let i=0;i<6;i++){
      let v=(i/6+t*.74)%1
      oval(Math.sin(t*5+4*v+fase)*7*v,-65-v*52,3+5*v,6,'rgba(210,223,255,'+(.42*(1-v))+')')
    }
  }else{
    luz(0,-76,85,'#ff8820',.76);luz(0,-75,40,'#ffdf50')
    local(0,-62,1,.13*Math.sin(t*11+fase),()=>{
      forma('M0 1 C-25 -6 2 -28 1 -43 C8 -26 24 -4 0 1','#ffad1c')
      oval(0,-11,7,13,'#fffde0')
    },1+.11*Math.cos(t*13+fase))
  }
}
