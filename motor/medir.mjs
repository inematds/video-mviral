// Verificação independente do player. Lê os PNGs anteriores à compressão H.264.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const dir=resolve(process.argv[2]||'saida/movimento')
const w=270,h=480,fps=4
const ff=(...args)=>execFileSync('ffmpeg',['-v','error','-y','-framerate','4','-i','quadros/%06d.png',...args],{cwd:dir,maxBuffer:256*1024*1024})
const imagens=ff('-pix_fmt','rgb24','-f','rawvideo','-')
const tamanho=w*h*3,n=imagens.length/tamanho
const medida=JSON.parse(readFileSync(resolve(dir,'medida.json')))
const H=JSON.parse(readFileSync(new URL(process.argv[3]||'historia.json',import.meta.url)))
const T=JSON.parse(readFileSync(new URL(H.tempos||'tempos.json',import.meta.url)))
if(medida.resolucao!=='270x480'||medida.fps!==fps||medida.quadros!==n||n!==Math.round(T.duracao*fps))
  throw Error('Esperava a prévia inteira em 270 × 480 a 4 fps.')
const estilo={y:1460,...H.legenda}
const y0=Math.floor((estilo.y-108)/4),y1=Math.ceil((estilo.y+108)/4)
const rgb=[],luma=[]
for(let i=1;i<n;i++){
  let a=0,b=0
  for(let y=0;y<h;y++){
    if(y>=y0&&y<y1)continue
    for(let j=(i*h+y)*w*3,fim=j+w*3;j<fim;j+=3){
      const r=imagens[j]-imagens[j-tamanho],g=imagens[j+1]-imagens[j+1-tamanho],b1=imagens[j+2]-imagens[j+2-tamanho]
      a+=Math.abs(r)+Math.abs(g)+Math.abs(b1)
      b+=Math.abs(.299*r+.587*g+.114*b1)
    }
  }
  rgb.push(a/(w*(h-y1+y0)*3));luma.push(b/(w*(h-y1+y0)))
}
function analisar(d){
  let menor=256,inicio=0,maior=0,seguidas=0
  for(let j=0;j<d.length;j++){
    seguidas=d[j]<4?seguidas+1:0;maior=Math.max(maior,seguidas)
    let soma=0
    for(let k=j;k<d.length;k++){
      soma+=d[k]
      const qtd=k-j+1
      if(qtd>fps&&soma/qtd<menor){menor=soma/qtd;inicio=j/fps}
    }
  }
  return {minimo:Math.min(...d),paresAbaixo:d.filter(x=>x<4).length,segundosSeguidos:maior/fps,menorMediaAcimaDeUmSegundo:menor,inicio}
}
const resumo={quadros:n,pares:n-1,excluirY:[y0,y1-1],rgb:analisar(rgb),luma:analisar(luma)}
console.log(resumo)
writeFileSync(resolve(dir,'movimento.json'),JSON.stringify({...resumo,paresRGB:rgb},null,2))
ff('-vf',"scale=144:256,drawtext=text='%{n}':fontcolor=yellow:fontsize=12:box=1:boxcolor=black@0.7:x=1:y=1,tile=10x4",'-q:v','2','folha-%02d.jpg')
if(!Number.isInteger(n)||n<6||resumo.rgb.menorMediaAcimaDeUmSegundo<4)process.exitCode=1
