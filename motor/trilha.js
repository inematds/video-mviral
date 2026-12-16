// Partitura e ruídos de cena. O ganho é reservado para a voz da montagem.
export function trilha(H,{duracao:d},planos){
  const s=Som.criar(d,H.semente),r=Filme.sorteio(H.semente)
  const base=H.musica||[]
  if(H.maxixe)maxixe(s,H.maxixe,planos)
  const dinamica=(H.dinamica||[]).map(([id,u,nivel,grave])=>{
    const partes=planos.filter(x=>x.p.fala===id)
    const inicio=partes[0].inicio
    return [Filme.mistura(inicio,partes.at(-1).fim,u),nivel,grave]
  })
  function pauta(t){
    const i=dinamica.findLastIndex(v=>v[0]<=t)
    if(i<0)return [1,false]
    const [a,x,grave]=dinamica[i],[b,y]=dinamica[i+1]||[d,x]
    return [Filme.mistura(x,y,Filme.suave(Filme.trecho(t,a,b))),grave]
  }
  for(let t=0,i=0;t<d&&base.length;i++){
    const f=Som.freq(base[i%base.length]),k=t/d,p=.81-.27*k
    const [nivel,grave]=pauta(t)
    s.nota(f,t,3.65*p,{forma:'tri',ataque:.34,solta:.8,vol:.112*nivel})
    s.nota(f*1.502,t,3.82*p,{ataque:.76,solta:1.1,vibrato:.003,vol:.047*nivel})
    for(let j=0;j<4;j++){
      const b=t+j*p
      s.batida(b,{freq:96,vol:(grave?.18:.119)*pauta(b)[0],dur:.31})
      if(!grave&&(j%2===0||k>.6))s.corda(f*[4,3,6,4.5][j],b,p*1.42,{vol:.099*nivel,maciez:.92,pan:j%2?.35:-.35})
    }
    t+=4*p
  }
  for(const [inicio,nivel,grave] of dinamica)if(grave){
    s.nota(48,inicio,2.96,{vol:.12*nivel,ataque:.18,solta:.9,forma:'tri'})
    for(let t=inicio;t<Math.min(inicio+2.96,d);t+=.81)s.batida(t,{freq:123,dur:.38,vol:.165*nivel})
  }
  for(const {p,tempo,batidas} of planos){
    for(const [i,b] of batidas.entries()){
      if(p.sinais.som==='telegrafo'){
        s.toque(b,{corte:5600,dur:.046,vol:.27})
        s.batida(b,{freq:522,vol:.34,dur:.097})
        s.sino(1460+i*39,b,.114,{brilho:3.2,vol:.072})
      }else if(p.sinais.som==='cintila')s.sino(937+i*83,b,.139,{vol:.075})
    }
    for(const [u,n,ate] of p.sons||[]){
      const b=tempo(u),dur=ate?tempo(ate)-b:0
      switch(n){
        case 'galope':for(let j=b;j<b+dur;j+=.304)for(const k of [0,.072,.163]){
          s.batida(j+k,{freq:224+k*404,dur:.127,vol:.16})
          s.toque(j+k,{vol:.095,corte:1182})
        }break
        case 'mastiga':for(let j=b;j<b+dur;j+=.33)s.toque(j,{corte:4100,dur:.11,vol:.095});break
        case 'pulso':s.batida(b,{freq:137,dur:.67,vol:.24});s.batida(b+.164,{freq:103,vol:.12});break
        case 'luz':s.sino(849,b,.52,{vol:.069});s.sino(1273,b+.063,.42,{vol:.046});break
        case 'vapor':s.vento(b,dur,{vol:.08,corte:5500,entra:.035,sai:dur*.68});break
        case 'voo':s.vento(b,dur,{vol:.124,corte:730,entra:dur*.63,sai:dur*.36});break
        case 'tecido':s.vento(b,.28,{vol:.07,corte:1200,entra:.04,sai:.215});break
        case 'gesto':s.toque(b,{corte:1850,dur:.105,vol:.11});s.corda(325,b,.14,{vol:.106});break
        case 'folha':s.toque(b,{dur:.14,corte:5800,vol:.105});s.toque(b+.084,{corte:2000,vol:.13});break
        case 'bengala':s.batida(b,{freq:328,vol:.266,dur:.17});s.toque(b,{vol:.244,corte:2610});break
        case 'queda':s.batida(b,{freq:137,vol:.28});s.toque(b+.045,{vol:.157,corte:720});break
        case 'metal':s.sino(1580,b,.33,{vol:.093,brilho:5});s.toque(b,{vol:.144});break
        case 'chave':for(let i=0;i<3;i++)s.sino(1760+i*313,b+i*.046,.19,{vol:.069});break
        case 'dobradica':s.nota(214,b,.16,{forma:'serra',vol:.045,vibrato:.055,vibratoHz:24});s.toque(b,{vol:.118});break
        case 'riso':for(let i=0;i<3;i++)s.corda(252-i*41,b+i*.126,.121,{vol:.154,maciez:.6});break
        case 'rodas':for(let a=b;a<b+dur;a+=.19){
          s.batida(a,{freq:115+35*r(),dur:.22,vol:.134})
          s.toque(a+.04,{vol:.14,corte:971})
          s.toque(a+.11,{vol:.092,corte:2145})
        }break
        case 'passos':for(let a=b;a<tempo(ate);a+=Math.PI/12){
          s.batida(a,{freq:162,vol:.15,dur:.15});s.toque(a,{vol:.08,corte:1100,dur:.14})
        }break
        case 'agua':
          s.vento(b,dur,{vol:.066,corte:3400,entra:.04,sai:.39})
          for(let j=0;j<30;j++)s.pio(b+r()*dur,{freq:350+r()*1140,sobe:.36,dur:.06,repete:1,vol:.025,pan:r()-.5})
          break
        case 'vela':s.vento(b,.31,{vol:.087,corte:2100,entra:.026,sai:.27});break
        case 'sino':s.sino('B5',b,1.5,{vol:.084});break
        case 'bacia':s.batida(b,{freq:230,vol:.28});s.sino(451,b,.74,{vol:.13,brilho:4});break
        case 'porta':case 'carimbo':{
          const porta=n==='porta'
          s.batida(b,{freq:porta?105:194,vol:.43,dur:porta?.64:.18})
          s.toque(b,{corte:porta?850:1900,dur:porta?.35:.17,vol:.28})
          s.toque(b+.067,{corte:2400,vol:.12});break
        }
        case 'chuva':s.vento(b,dur,{vol:.043,corte:5200,entra:.3,sai:.32});break
        default:throw Error('Som desconhecido '+n)
      }
    }
  }
  s.sala(H.maxixe?.reverb??.23)
  return s.fim({pico:.185,entra:H.maxixe?.ataque??.065,sai:.07})
}

// Dois tempos, baixaria alternando tônica e quinta, contraponto de cavaquinho.
// A duração de cada nota termina antes do corte, incluindo a soltura.
function maxixe(s,m,planos){
  const passo=15/m.bpm
  for(const [de,ate] of m.trechos){
    const inicio=planos.find(q=>q.p.fala===de).inicio
    const fim=planos.find(q=>q.p.fala===ate).inicio
    for(let i=0;inicio+i*8*passo<fim;i++){
      const [baixo,quinta,acorde,melodia]=m.compassos[i%m.compassos.length]
      for(let j=0;j<8;j++){
        const t=inicio+(i*8+j)*passo,sobra=fim-t
        if(sobra<.05)continue
        if(j===0||j===4){
          s.corda(j?quinta:baixo,t,Math.min(.38,sobra),{vol:.174,maciez:.86})
          s.batida(t,{freq:161,dur:Math.min(.144,sobra),vol:.094})
        }
        if([1,3,6].includes(j))acorde.forEach((n,k)=>s.corda(n,t+k*.008,Math.min(sobra-.02,.19),{pan:-.48,vol:.069,maciez:.69}))
        if(melodia[j]){
          const dur=Math.min(sobra-.041,passo*(melodia[j+1]?.75:1.63))
          s.nota(melodia[j],t,dur,{forma:'tri',vol:.042,ataque:.013,solta:.038,pan:.24,vibrato:.003})
          s.nota(Som.freq(melodia[j])*2,t,dur,{vol:.009,ataque:.021,solta:.031,pan:.3})
        }
        s.toque(t,{vol:j%2?.025:.044,dur:.046,corte:j%2?7400:2600,pan:.45})
      }
    }
  }
}
