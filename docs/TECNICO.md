# Motor Viral na sua máquina

O primeiro teste gera uma animação de 10 segundos com três falas legendadas. A chave já aparece na mão de Lia enquanto ela a procura. O motor desenha o cenário e sintetiza o som da chave. A voz entra na finalização.

## 1. Instale e confira as ferramentas

Extraia o kit numa pasta com permissão de escrita e abra um terminal na raiz, onde ficam `motor/` e `ferramentas/`. Os comandos abaixo usam Bash. O ambiente testado foi Linux ARM64, Node 24, Chrome 158, Python 3.12 e FFmpeg 6.1. Outros sistemas ainda precisam de validação.

| Ferramenta | Uso |
|---|---|
| Node.js 22 ou posterior com WebSocket global | Controlar o navegador. O three.js já está em `vendor/three/`. Não há etapa de npm. |
| Chrome ou Chromium com WebGL 2 e SwiftShader | Desenhar pela CPU, inclusive sem monitor ou placa de vídeo dedicada |
| FFmpeg com libx264, AAC, loudnorm e sidechaincompress | Preparar a voz, codificar H.264 e misturar o áudio |
| Bash e Python 3.9 ou posterior | Executar os scripts. Python é necessário para sincronizar e testar. |
| ffprobe, distribuído com FFmpeg | Inspecionar o MP4 e rodar os testes |
| Fontes DejaVu Sans e Serif | Reproduzir a tipografia dos exemplos |

Em Debian ou Ubuntu, por exemplo, com permissão de administrador, instale os utilitários e fontes com `sudo apt install bash python3 ffmpeg fonts-dejavu-core`. Instale também Node 22+ e Chrome ou Chromium para a sua arquitetura. Se já estiverem instalados, confira as versões e rode uma prévia.

```bash
node -p "process.version + ' WebSocket=' + typeof WebSocket"
python3 --version
ffmpeg -version
ffprobe -version
node ferramentas/render.mjs motor --largura 270 --altura 480 --fps 4 \
  --trabalhadores 1 --saida saida/primeiro
```

Espere `WebSocket=function` e o arquivo `saida/primeiro/motor.mp4`. O comando usa HTTP apenas em `127.0.0.1`, em porta temporária. Se a detecção falhar, defina `CHROME_PATH` com o executável. O render usa um perfil descartável e `--password-store=basic` para evitar que o Chromium espere pelo chaveiro do sistema. No Linux, um chaveiro travado já impediu até o primeiro pedido HTTP. Mantenha a opção nesse perfil sem logins. Não use o perfil pessoal para renderizar.

## 2. Entenda o modelo de três falas

| História | Texto em `roteiro/` | Cenas em `motor/` | Relógio em `motor/` |
|---|---|---|---|
| Lia e a chave, 10 s | `falas-exemplo.json` | `historia.json` | `tempos.json` |
| Médico, 58,927 s | `falas.json` | `historia-medico.json` | `tempos-medico.json` |
| Espelho, 52,261 s | `falas-espelho.json` | `historia-espelho.json` | `tempos-espelho.json` |

O campo `tempos` de cada história é o nome do arquivo relativo à pasta do motor. As cópias de tempos em `roteiro/` servem de referência. O padrão sem `--historia` abre Lia. O médico usa `tempos-medico.json`. Para repetir as oito capturas de cada história, use estes comandos na raiz.

```bash
node ferramentas/render.mjs motor --historia historia-medico.json --trabalhadores 2 \
  --quadros 0,1.37,8,14.5,33.87,35.43,57.57,58.9 --saida saida/prova-medico
node ferramentas/render.mjs motor --historia historia-espelho.json --trabalhadores 2 \
  --quadros 0,5.2,12.7,19.6,27,36.2,43.7,52.2 --saida saida/prova-espelho
```

Cada pasta recebe um `quadros.sha256`. Para avaliar uma mudança, guarde a primeira captura e rode de novo com outro destino. Compare os dois arquivos da mesma história com `diff -s`.

1. Em [falas-exemplo.json](../roteiro/falas-exemplo.json), `id` liga a fala ao WAV, ao plano e à legenda. Grave o que está em `legenda`. O campo opcional `tts` serve para ajustar a pronúncia de uma voz sintética.
2. Em [historia.json](../motor/historia.json), `personagens.lia` define a atriz e o gesto de segurar a chave. Em `f01`, `pos` e `passo` mudam até a fração 0,55 do plano. Depois Lia para.
3. Em `f02`, `[0.32,4]` em `marcos` faz a fração 0,32 coincidir com a quarta palavra, “esquerda”. Os índices começam em 1. `olhar` e `cabeca` viram juntos. As barras em `legendas` separam grupos, sem mudar as palavras.
4. Em `f03`, Lia começa a levantar a chave no início da fala. A mão chega ao alto e o som toca na quinta palavra, “mão”, na fração 0,48. O valor negativo de `baixar` levanta as mãos. [tempos.json](../motor/tempos.json) guarda `ini` e `fim` em segundos absolutos e inclui o respiro final em `duracao`.

Para outro tema, use [o pedido para a IA](../prompts/nova-historia.md) e [a receita](../ANALISE.md). A [biblioteca do motor](../motor/README.md) lista cenários, gestos, câmeras e sons. O modelo `tranca` também aceita `gesto: "chave"`. O código comum de reprodução e áudio fica em `comum/`.

## 3. Grave uma fala por arquivo

Para experimentar com a sua voz sem substituir os exemplos, crie uma cópia de Lia chamada `minha`. Execute uma vez, antes de editar.

```bash
mkdir -p voz/minha
cp roteiro/falas-exemplo.json roteiro/falas-minha.json
node -e "const h=require('./motor/historia.json'); h.tempos='tempos-minha.json'; console.log(JSON.stringify(h,null,2))" > motor/historia-minha.json
```

Grave ou exporte `voz/minha/f01.wav`, `f02.wav` e `f03.wav` com qualquer programa. Use WAV PCM, sem música, um arquivo por ID, na ordem da lista. Os IDs começam por letra ou número e admitem hífen e sublinhado. Reserve `narracao` para a saída. Se mudar o texto, ajuste também legendas e índices de palavras.

## 4. Sincronize

As três alternativas geram `voz/minha/narracao.wav` em mono a 44,1 kHz, intermediários em `voz/minha/juntos/` e `motor/tempos-minha.json`. Use uma por vez. O script remove silêncio das pontas, ajusta o ritmo e normaliza a voz. Ouça a narração antes de finalizar. O corte automático pode confundir uma sílaba baixa com ruído.

### A. Com marcações de qualquer transcritor

Use segundos contados desde o começo da **narração montada**, incluindo as pausas. Para obter esse WAV primeiro, rode a alternativa C e transcreva o resultado com o programa de sua escolha. Mantenha os mesmos áudios, pausas, cortes e ritmo nas duas passagens.

```bash
python3 ferramentas/sincronizar.py roteiro/falas-minha.json voz/minha motor/tempos-minha.json \
  --ritmo 1 --palavras voz/minha/palavras.json
```

Exemplo de início do arquivo, em ordem cronológica

```json
[
  {"word":"Lia", "start":0.0, "end":0.26},
  {"word":"parou", "start":0.26, "end":0.7}
]
```

Também aceita `{"words":[...]}`, segmentos com `words` em uma lista ou em `{"segments":[...]}` e o formato do kit com `p/ini/fim`. Converta milissegundos para segundos. Uma legenda por frase sem marcas por palavra exige conversão ou estimativa. O alinhador mantém o texto do roteiro, interpola lacunas e avisa quando encontra menos de 80% das palavras de uma fala.

### B. Com Whisper já instalado

Use o Python que contém `faster-whisper`. Aponte `WHISPER_MODEL` para uma pasta de modelo CTranslate2 completa ou para um nome disponível no cache. Exemplo para quem já tem `small`

```bash
WHISPER_MODEL=small python3 ferramentas/sincronizar.py roteiro/falas-minha.json \
  voz/minha motor/tempos-minha.json --ritmo 1
```

Sem opção de modo, o script tenta apenas o Whisper local. Ele define `HF_HUB_OFFLINE=1` e `local_files_only=True`. Se faltar a biblioteca ou o modelo, a execução informa o problema. O kit não instala nem baixa modelos. Escolha A ou C para trabalhar sem Whisper.

### C. Sem IA

```bash
python3 ferramentas/sincronizar.py roteiro/falas-minha.json voz/minha motor/tempos-minha.json \
  --ritmo 1 --estimar
```

A duração de cada fala vem do WAV. A de cada palavra é proporcional ao número de caracteres. Hesitações, pausas internas e pronúncias irregulares podem deslocar a legenda. Confira principalmente as palavras usadas em `marcos`.

O ritmo padrão é 1,08 por compatibilidade. Use `--ritmo 1` para preservar a velocidade. A fala pode ter `ritmo`, `pausa` (0,13 s por padrão) e `corte` (segundo do fim da fala processada, antes da pausa). `--fim` acrescenta 0,5 s por padrão à duração do filme. Se só mudar pausas ou cortes, repita o comando com `--sem-ouvir` no lugar de `--estimar`. Ele lê o JSON de saída anterior. Mudou o WAV, o texto ou o ritmo, refaça a sincronia.

## 5. Veja os quadros e finalize

```bash
node ferramentas/render.mjs motor --historia historia-minha.json \
  --quadros 0,2,4.2,7.9 --largura 270 --altura 480 --saida saida/minha-prova
bash ferramentas/finalizar.sh motor voz/minha/narracao.wav minha historia-minha.json
ffprobe -v error -show_entries stream=codec_name,width,height:format=duration saida/minha/minha.mp4
```

Escolha instantes dentro da duração real. Cada render substitui a subpasta `quadros/` do destino. Confira os PNGs antes do render completo. O script final usa Node, Chrome ou Chromium e FFmpeg. Ele reduz a trilha durante a voz, mira −14 LUFS e grava **`saida/minha/minha.mp4`** em H.264/AAC. Na mesma pasta ficam a montagem sem voz, `som.wav`, `medida.json`, `quadros.sha256` e `folha.png`. A folha mostra até 66 amostras de um segundo. Os PNGs individuais da finalização são removidos após a codificação.

Ouça o início, a virada e o fim. Se a voz termina cedo ou é cortada, confira se história, tempos e narração pertencem à mesma execução. Só os JSONs acompanham o kit. Cada pessoa fornece seus próprios WAVs.

## 6. Variáveis e integrações opcionais

| Variável | Efeito e padrão |
|---|---|
| `CHROME_PATH` | Caminho do executável, com prioridade sobre a busca automática |
| `PLAYWRIGHT_BROWSERS_PATH` | Cache opcional de navegadores já instalados |
| `LARGURA`, `ALTURA`, `FPS`, `TRABALHADORES` | Finalização em 1080 × 1920, 30 fps, 2 navegadores por padrão. Use dimensões pares em 9:16. |
| `INEMA_FILA` | Só o valor `1` ativa as ferramentas de fila e limite disponíveis |
| `FILA_VAGA`, `INEMA_MEMORIA` | Executável da fila (padrão `fila-vaga` no PATH) e teto do `systemd-run --user --scope` (24G). Cada ferramenta só entra se existir. O systemd precisa de sessão de usuário ativa. |
| `WHISPER_MODEL`, `WHISPER_DEVICE`, `WHISPER_COMPUTE_TYPE`, `WHISPER_LANGUAGE` | Respectivamente `small`, `cpu`, `default`, `pt`. Para reproduzir a configuração de transcrição com GPU já instalada, use `large-v3`, `cuda`, `float16`, `pt`. |
| `VOZ_API`, `VOZ_REF`, `VOZ_JOBS` | Só para `voz/gerar.py`. URL base do serviço, WAV de referência autorizado e pasta de tarefas do serviço, visível na máquina local |
| `VOZ_NOME` | Nome da voz no serviço opcional, padrão `rachel` |

O adaptador opcional de TTS requer `requests` no Python e um serviço compatível com inemavox. Ao rodar o adaptador, você envia o texto e o WAV de referência ao serviço configurado. Ele cria a tarefa em `/api/jobs/tts/upload`, consulta `/api/jobs/<id>` e lê `<VOZ_JOBS>/<id>/audio_out/generated.wav`. A URL sozinha não basta. Ele preserva os WAVs já existentes. Exemplo de configuração para quem administra esse serviço, substituindo os caminhos relativos pelos seus

```bash
export VOZ_API=http://localhost:8010 VOZ_REF=./referencias/voz.wav VOZ_JOBS=./servico/jobs
python3 voz/gerar.py roteiro/falas-minha.json voz/minha
python3 ferramentas/sincronizar.py roteiro/falas-minha.json voz/minha motor/tempos-minha.json --ritmo 1 --estimar
export INEMA_FILA=1 FILA_VAGA=./scripts/fila-vaga TRABALHADORES=6
bash ferramentas/finalizar.sh motor voz/minha/narracao.wav minha historia-minha.json
```

A fila da finalização cobre o render. Se precisar reservar GPU para uma etapa opcional, coloque o comando Python depois de `"$FILA_VAGA" gpu minha --`. Deixe configurações pessoais fora do kit.

## 7. Testes e limites medidos

```bash
bash tests/rodar.sh
node motor/testar-sinais.mjs
```

A suíte offline usa uma cópia temporária. Ela inclui novas histórias em `motor/historia-NOME.json` e espera `roteiro/falas-NOME.json` e o arquivo indicado em `tempos`. Guarde rascunhos incompletos fora desse padrão. Valida os JSONs, as âncoras de fala e palavra, legendas e trilha. Compara três PNGs de cada história a 270 × 480 em duas ordens, sincroniza WAVs sintéticos e procura os três tons no MP4 final. O segundo comando confere os sinais do espelho com duas durações de pausa. Para testar uma história isolada em resolução completa, use `node motor/verificar.mjs historia-medico.json`. Versão do navegador, fontes e plataforma podem mudar os hashes entre computadores.

Na unificação, os hashes SHA-256 de oito PNGs de cada filme coincidiram antes e depois, a 1080 × 1920. A comparação cobre os instantes dos comandos da seção 2.

Em 13/12/2026, o render do médico levou **164,36 s** (cerca de 2 a 3 minutos) para 58,93 s de vídeo, 1.768 quadros a 1080 × 1920 e 30 fps. A máquina tinha 20 núcleos, usou seis navegadores, SwiftShader na CPU e pico de memória de 8.958 MB. A medição inclui a primeira codificação, sem a mixagem final nem a geração da voz.

Para dimensionar um computador comum, meça o mesmo intervalo com um e dois navegadores.

```bash
for n in 1 2; do
  time node ferramentas/render.mjs motor --historia historia-medico.json \
    --inicio 12 --fim 17 --trabalhadores "$n" --saida "saida/medida-$n"
  du -sh "saida/medida-$n/quadros"
done
```

Compare `tempo_render_s`, `ms_por_quadro`, tempo do FFmpeg e tamanho dos PNGs. Acompanhe a memória de todos os processos no monitor do sistema. Fora de um escopo systemd, `memoria_pico_mb` pode ser nulo. Meça também o tempo total de `finalizar.sh`. Um trecho curto paga o custo de abrir o navegador e cenas complexas podem levar mais tempo. Se faltar memória, use um trabalhador e reduza a prévia para 270 × 480 a 4 fps.
