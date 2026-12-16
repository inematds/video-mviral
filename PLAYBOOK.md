# Playbook: do tema ao short pronto, passo a passo

Este manual leva você de uma pasta vazia a um **short vertical de história (1080 × 1920, cerca de 1 minuto) feito no seu computador**, com bonecos, voz sua e legenda. Cada comando abaixo foi rodado numa cópia limpa do kit em 16/12/2026. Resumo da operação: seção "O processo, do início ao fim" do [README](README.md). Para consultar opções e limites: [docs/TECNICO.md](docs/TECNICO.md) e [motor/README.md](motor/README.md).

Quem faz cada passo: 🧠 você · ⚙️ script · 🤖 Claude Code ou Codex (assinatura).

## 1. O que você vai construir

Você dá um tema, a IA pesquisa o caso e escreve as falas, você grava uma voz por fala, o programa desenha as cenas, acerta a legenda com a voz e entrega o MP4.

```mermaid
flowchart LR
  A[Tema] --> B[Fatos com fonte]
  B --> C[Falas em JSON]
  C --> D[Um WAV por fala]
  D --> E[sincronizar.py: narração e tempos]
  E --> F[História: cenas, câmera, som]
  F --> G[render.mjs: quadros de prova]
  G --> H[finalizar.sh: MP4 com voz]
```

Resultado: `saida/<nome>/<nome>.mp4`, H.264 e AAC, voz a −14 LUFS (volume padrão de plataformas). Roda uma vez por vídeo, sem servidor e sem agendamento.

## 2. Antes de começar

| Precisa de | Como conferir | Resultado esperado |
|---|---|---|
| Node 22 ou mais novo, com WebSocket | `node -p "process.version + ' WebSocket=' + typeof WebSocket"` | `v24.x WebSocket=function` |
| Python 3.9 ou mais novo | `python3 --version` | `Python 3.12.x` |
| FFmpeg e ffprobe (libx264, AAC) | `ffmpeg -version \| head -1` | `ffmpeg version 6.1...` |
| Chrome ou Chromium com WebGL 2 | `command -v chromium google-chrome` | um caminho (senão, `CHROME_PATH`) |
| Fontes DejaVu Sans e Serif | `fc-list \| grep -c DejaVu` | maior que 0 |
| Claude Code ou Codex, pela assinatura | abra o programa | só para os passos 🤖 |

- **Custo:** zero de API. Os passos 🤖 usam a sua assinatura. Não precisa de câmera, editor de vídeo nem placa de vídeo (o navegador desenha pela CPU).
- **Testado em:** Linux ARM64, Node 24, Chromium, Python 3.12 e FFmpeg 6.1, em 16/12/2026. Windows e Mac ainda não foram testados.
- **Tempo:** a prévia de 10 s leva cerca de 3 s. O filme de 59 s levou 164 s numa máquina de 20 núcleos (13/12/2026). Em computador comum demora mais.
- Em Debian ou Ubuntu: `sudo apt install bash python3 ffmpeg fonts-dejavu-core`, mais Node 22+ e Chromium.

## 3. A árvore de pastas

```text
video-mviral/
├── motor/                 o programa que desenha: bonecos, cenários, câmera, legenda, música
│   ├── historia.json      cenas de Lia e a chave (10 s, o exemplo)
│   ├── tempos.json        relógio de cada palavra de Lia
│   ├── historia-medico.json, tempos-medico.json
│   ├── historia-espelho.json, tempos-espelho.json
│   ├── medir.mjs, verificar.mjs, testar-sinais.mjs   conferências
│   └── README.md          biblioteca de cenários, gestos, câmeras e sons
├── roteiro/               falas e fatos
│   ├── falas-exemplo.json lista de falas de Lia
│   └── FATOS.md           modelo da tabela de fatos com fonte
├── ferramentas/
│   ├── render.mjs         desenha quadros e MP4 de prova
│   ├── sincronizar.py     junta os WAVs e marca o tempo de cada palavra
│   ├── finalizar.sh       render final em 1080 x 1920 com voz, música e −14 LUFS
│   └── folha.sh, cauda.py, confere_links.py
├── comum/                 reprodução e áudio compartilhados (filme.js, som.js)
├── vendor/three/          three.js (já vai junto; não há npm)
├── voz/gerar.py           adaptador opcional de voz sintética
├── prompts/nova-historia.md   o pedido para a IA fazer uma história nova
├── tests/                 rodar.sh e kit.py: suíte offline
├── ANALISE.md             a receita da história, com números medidos
└── docs/TECNICO.md        detalhes e variáveis
```

Você vai criar mais estes, com o nome que escolher no lugar de `minha`:
`roteiro/falas-minha.json`, `voz/minha/f01.wav…`, `motor/historia-minha.json`, `motor/tempos-minha.json` e `saida/minha/`.

## 4. Passos

### Passo 1. Pegar o kit e confirmar que desenha (⚙️)

```bash
git clone https://github.com/inematds/video-mviral.git
cd video-mviral
node ferramentas/render.mjs motor --largura 270 --altura 480 --fps 4 --trabalhadores 1 --saida saida/primeiro
```

Conferência: termina com `40 quadros · 270x480 · 4 fps` e cria `saida/primeiro/motor.mp4`. Se o navegador não for achado, defina `CHROME_PATH=/caminho/do/chromium`. O render usa um perfil descartável e só fala com `127.0.0.1`.

### Passo 2. Rodar os testes do kit (⚙️)

```bash
bash tests/rodar.sh
```

Conferência: as linhas começam com `OK` e a última é `Testes concluídos em ~17 s`. Se algo falhar aqui, pare: o ambiente não está pronto.

### Passo 3. Escolher o caso e as falas (🧠 + 🤖)

Abra o Claude Code ou o Codex na pasta do kit e cole o pedido pronto de [prompts/nova-historia.md](prompts/nova-historia.md), trocando o tema. Em resumo, ele pede:

```text
Meu tema é [escreva o tema]. Quero um vídeo vertical de cerca de um minuto, em português, feito neste kit.
Leia README.md, ANALISE.md, docs/TECNICO.md e motor/README.md. Pesquise o caso em fontes originais e
grave a tabela de fatos em roteiro/fatos-minha.md. Escreva cerca de 14 falas (170 a 195 palavras) em
roteiro/falas-minha.json. Não use API paga, não copie vídeo dos outros e não publique nada.
Pare para a minha aprovação ao fim de cada etapa.
```

Arquivo criado: `roteiro/falas-minha.json`, uma lista no formato do exemplo:

```json
[
  {"id":"f01","legenda":"Lia parou no corredor. Onde estava a chave?"},
  {"id":"f02","legenda":"Olhou para a esquerda, depois para a direita."},
  {"id":"f03","legenda":"A chave estava na mão dela o tempo todo!"}
]
```

Para praticar sem IA, copie o exemplo: `cp roteiro/falas-exemplo.json roteiro/falas-minha.json`.

Conferência: `python3 -c "import json;print(len(json.load(open('roteiro/falas-minha.json'))))"` mostra o número de falas. Leia as falas em voz alta e aprove os fatos antes de seguir.

### Passo 4. Gravar uma voz por fala (🧠)

```bash
mkdir -p voz/minha
```

Grave `voz/minha/f01.wav`, `f02.wav`… um arquivo por `id`, em WAV, sem música. Qualquer programa serve. A pasta `voz/` não vai para o Git (cada pessoa usa a sua voz).

Para testar o fluxo sem gravar, crie tons sintéticos (apenas um teste, sem fala):

```bash
for i in 1 2 3; do
  ffmpeg -v error -y -f lavfi -i "sine=frequency=$((200+i*60)):duration=2.4" -ac 1 -ar 44100 -c:a pcm_s16le voz/minha/f0$i.wav
done
```

Conferência: `ls voz/minha` lista um WAV para cada `id` da lista de falas.

### Passo 5. Sincronizar a voz com a legenda (⚙️)

Primeiro, a história precisa apontar para o relógio da voz. Para o exemplo de Lia, copie o JSON trocando só o campo `tempos`:

```bash
node -e "const h=require('./motor/historia.json'); h.tempos='tempos-minha.json'; console.log(JSON.stringify(h,null,2))" > motor/historia-minha.json
```

Depois sincronize. Escolha uma das três formas:

```bash
# C. Sem IA: a duração de cada palavra é proporcional às letras (a mais simples)
python3 ferramentas/sincronizar.py roteiro/falas-minha.json voz/minha motor/tempos-minha.json --ritmo 1 --estimar

# B. Com Whisper local (faster-whisper e um modelo já instalados; o kit não baixa nada)
WHISPER_MODEL=small python3 ferramentas/sincronizar.py roteiro/falas-minha.json voz/minha motor/tempos-minha.json --ritmo 1

# A. Com marcações de qualquer transcritor (JSON com palavra, início e fim em segundos)
python3 ferramentas/sincronizar.py roteiro/falas-minha.json voz/minha motor/tempos-minha.json --ritmo 1 --palavras voz/minha/palavras.json
```

Conferência: a saída é `3 falas, 8.090 s. Narração em voz/minha/narracao.wav` (com os tons do passo 4) e existem `voz/minha/narracao.wav` e `motor/tempos-minha.json`. Ouça a narração: o corte automático pode confundir uma sílaba baixa com ruído. Se sobrar respiro no fim de uma fala, ponha `"corte": <segundo>` nela e rode de novo.

### Passo 6. Montar a história: cenas, câmera, som (🤖 + 🧠)

O arquivo `motor/historia-minha.json` diz, plano a plano, quem aparece, onde, com que gesto, câmera, legenda e som. Para uma história nova, peça à IA (continuação do pedido do passo 3):

```text
Monte motor/historia-minha.json com "tempos":"tempos-minha.json", elenco, cores, planos, câmera, ações,
legendas e som, usando só o que está em motor/README.md. Confira cada id e cada índice de palavra
(conta a partir de 1). Agrupe a legenda com "|" em duas ou três palavras, sem mudar o texto. Faça a pista
mudar no instante da palavra certa. Se faltar um cenário, explique o que precisa ser criado e preserve
as outras histórias.
```

Dizer o que NÃO pode mudar (clima, cor, escala) evita que a IA enfraqueça o final (FALHAS de 13/12/2026).

Conferência: `node motor/verificar.mjs historia-minha.json` termina com `Hashes PNG idênticos em ordem inversa e em outro navegador.`

### Passo 7. Conferir quadros soltos antes do render grande (⚙️ + 🧠)

```bash
node ferramentas/render.mjs motor --historia historia-minha.json --quadros 0,2,4.2,7.9 --largura 270 --altura 480 --saida saida/minha-prova
```

Escolha segundos dentro da duração real (use os de `motor/tempos-minha.json`: a abertura, cada pista, a virada). Abra os PNGs de `saida/minha-prova/quadros/`. Confira se dá para entender sem áudio, se a legenda cabe e se rosto, gesto e objeto aparecem inteiros. Corrija e capture de novo, até aprovar.

Conferência: um PNG por instante pedido, mais `quadros.sha256`.

### Passo 8. Gerar o vídeo final com voz e música (⚙️)

```bash
bash ferramentas/finalizar.sh motor voz/minha/narracao.wav minha historia-minha.json
ffprobe -v error -show_entries stream=codec_name,width,height:format=duration saida/minha/minha.mp4
```

Conferência: o `ffprobe` mostra `h264`, `width=1080`, `height=1920`, uma faixa `aac` e `duration` perto da duração do passo 5 (8,2 s no teste). O script baixa a trilha durante a voz e mira −14 LUFS. Em `saida/minha/` ficam também `folha.png` (miniaturas de 1 s), `medida.json` e `som.wav`. Abra a `folha.png`. Se a voz terminar cedo ou for cortada, confira se história, tempos e narração são da mesma rodada.

Ajuste de memória: `TRABALHADORES=1 bash ferramentas/finalizar.sh ...` usa um navegador só.

### Passo 9. Assistir até o fim e publicar (🧠)

Veja o MP4 com som, do começo ao fim: início, pista, virada e final. O kit **não publica nada** e **não garante visualizações**. Publique na sua conta, quando e onde quiser.

## 5. Agendamento e monitoramento

Não há agendamento: cada vídeo é uma execução manual. O log de cada render sai no terminal e o resumo fica em `saida/<nome>/medida.json`. Para parar um render, use Ctrl+C. Os processos de navegador do render fecham junto.

## 6. Quando der errado

| Sintoma | Correção |
|---|---|
| O render trava antes do primeiro quadro, sem erro (Linux) | O chaveiro do sistema (gnome-keyring) não respondia. O kit já usa `--password-store=basic` em perfil descartável. Não use o seu perfil pessoal |
| A prévia a 4 fps perde o último quadro | Corrigido (sem `-shortest`). Se acontecer: `ffmpeg -framerate 4 -i quadros/%06d.png -i som.wav -pix_fmt yuv420p -c:v libx264 -crf 18 -c:a aac previa.mp4` |
| A legenda fica parada no fim de uma fala | Sobra de silêncio ou sílaba extra na voz. O `sincronizar.py` corta sozinho; o que ele não pegar leva `"corte": <segundo>` na fala |
| Palavras curtas deslocadas ao importar tempos | Corrigido no `sincronizar.py` (desempate a 2 ms) |
| `--quadros` com segundo maior que o filme | Use instantes dentro da duração de `motor/tempos-NOME.json` |
| Navegador não encontrado | `export CHROME_PATH=/caminho/do/executavel` |
| A IA enfraqueceu o final | No pedido, diga o que não pode mudar (clima, cor, escala) |

## 7. Próximos passos

- **Outro tema:** repita os passos 3 a 8 com outro nome. Os três filmes do kit (Lia, médico, espelho) ficam intactos.
- **Voz sintética própria:** `voz/gerar.py` é opcional e exige um serviço de voz compatível e um WAV de referência autorizado (seção 6 do TECNICO). Só use com a sua autorização.
- **Cenário novo:** peça à IA para estender `motor/` e depois rode `bash tests/rodar.sh` para garantir que os outros filmes não mudaram.
- **Receita da história:** [ANALISE.md](ANALISE.md) (gancho nos 3 primeiros segundos, pista visual que muda, virada nos últimos 6 s).
