# Diorama viral

Short vertical em Three.js local, 1080 × 1920 a 30 fps. `Filme.criar` expõe `desenhar(t)` e `som()`. O áudio é estéreo a 44,1 kHz. A voz entra na montagem externa.

## O processo, do início ao fim

Os comandos rodam na raiz do kit. Pré-requisitos, voz e sincronia estão em [docs/TECNICO.md](../docs/TECNICO.md).

1. 🧠 Duplique `motor/historia.json` em `motor/historia-NOME.json`. Troque elenco, cores, planos, notas de `musica`, legendas e o campo `tempos`, que é o nome de um arquivo na pasta `motor/` (por exemplo `tempos-NOME.json`). Sem `tempos` próprio, a história usa `tempos.json`, que é o relógio de Lia.
2. ⚙️ Gere o relógio da fala com `python3 ferramentas/sincronizar.py roteiro/falas-NOME.json voz/NOME motor/tempos-NOME.json --ritmo 1 --estimar` (seção 4 do TECNICO).
3. ⚙️ Faça uma prévia: `node ferramentas/render.mjs motor --historia historia-NOME.json --largura 270 --altura 480 --fps 4 --trabalhadores 3 --saida saida/NOME`. Para ver quadros soltos em alta resolução, troque as três opções de resolução e taxa por `--quadros 0,1,2` e use outra saída. O render substitui a pasta de quadros.
4. ⚙️ Rode `node motor/medir.mjs saida/NOME historia-NOME.json` sobre a prévia completa (não sobre uma pasta de quadros soltos). Rode também `node motor/verificar.mjs historia-NOME.json` para testar os hashes PNG fora de ordem em dois navegadores, o desempenho e a repetição do áudio.
5. 🧠 Veja todas as `folha-*.jpg`. A numeração começa em zero. Em `movimento.json`, confira a diferença absoluta média RGB entre vizinhos e o mínimo entre todos os intervalos maiores que 1 s. A régua vai de 0 a 255, exclui a faixa de legenda e reprova médias abaixo de 4.

### Os três filmes do kit

| História | Arquivo de cenas | Relógio (`tempos`) |
|---|---|---|
| Lia e a chave, 10 s (padrão sem `--historia`) | `historia.json` | `tempos.json` |
| Médico, 58,927 s | `historia-medico.json` | `tempos-medico.json` |
| O espelho da dona Cida, 52,261 s | `historia-espelho.json` | `tempos-espelho.json` |

Cada filme já traz o seu relógio em `motor/`. Não copie arquivos de `roteiro/` para cá. As cópias de tempos em `roteiro/` são só referência.

- Quadros de prova do médico: `node ferramentas/render.mjs motor --historia historia-medico.json --trabalhadores 2 --quadros 0,1.37,8,14.5,33.87,35.43,57.57,58.9 --saida saida/prova-medico`.
- Sinais do espelho (legendas, clarões, batidas, reações e cortes do maxixe com duas durações de pausa): `node motor/testar-sinais.mjs`.
- Prévia do espelho: `node ferramentas/render.mjs motor --historia historia-espelho.json --largura 270 --altura 480 --fps 4 --trabalhadores 3 --saida saida/espelho/teste` e depois `node motor/medir.mjs saida/espelho/teste historia-espelho.json`. A 4 fps alguns pulsos caem entre quadros. Para vê-los a 30 fps, use `--largura 360 --altura 640 --fps 30` em outra pasta.
- Para dividir a amostra do `verificar.mjs`, rode duas vezes acrescentando `1/2` e `2/2`.
- Para saber se uma mudança alterou o resultado, capture os mesmos instantes antes e depois em duas pastas e compare com `diff -s <antes>/quadros.sha256 <depois>/quadros.sha256`.

Em 4 fps o áudio pode terminar antes do último quadro. Se o MP4 perder esse quadro com `-shortest`, rode na pasta de saída `ffmpeg -framerate 4 -i quadros/%06d.png -i som.wav -pix_fmt yuv420p -c:v libx264 -crf 18 -c:a aac previa.mp4`.

## Direção pelo JSON

- **Tempos** · `{"duracao":2,"falas":[{"id":"a","ini":0,"fim":2,"palavras":[{"p":"Olá!","ini":0,"fim":2}]}]}`. Ordene os planos por `fala`. Use `de` e `ate` de 0 a 1 para dividir a fala. Em `marcos`, `{"a":[[0.4,3]]}` faz a fração 0,4 coincidir com o início da terceira palavra.
- **Curvas** · Em `acoes` e `frente`, use valores fixos ou `{"chaves":[[0,0],[0.6,1],[1,0]]}` com frações locais. Números e vetores interpolam suavemente ou com `"linear":true`. Texto e booleanos mudam na chave.
- **Câmera** · Cada valor de `camera` é `[x,y,z,alvoX,alvoY,alvoZ]`, com campo de visão vertical opcional em graus no fim de todos os vetores. O chão é y=0 e z cresce em direção à câmera. A trajetória cúbica inclui a pausa até o plano seguinte. Use `"locucao":true` junto de `chaves` para acompanhar os marcos da fala.
- **Passagens** · No plano que sai, use `"transicao":{"tipo":"coluna","sentido":-1,"fracao":0.06}`. Aceita também batente e sentido 1. A fração vale de cada lado da troca, relativa ao plano mais curto. Sem transição, combine os enquadramentos ou use `fusao` como fração final do plano. Padrão zero.
- **Legenda** · Em `legendas`, separe grupos de duas ou três palavras com `|`, preservando pontuação e ordem. Se a contagem divergir, vale o arquivo de tempos. `legenda` aceita y, tamanho, destaque e maxLetras para quebrar trios em duas linhas. `legendaAte` encerra a exibição numa fração do plano.
- **Som** · `dinamica` contém pontos [id da fala, fração, ganho, grave opcional]. Cada plano usa `sons` com [fração, nome, fim opcional]. Exigem fim passos, agua, chuva, rodas, vapor e voo. Eventos pontuais incluem pulso, luz, tecido, gesto, folha, bengala, queda, metal, chave, dobradica, riso, vela, sino, bacia, porta e carimbo.

## Biblioteca

- **Cenários** · `corredor` aceita fundo em z, parede, porta, placa, abre, tapete, dupla de [texto, cor, abertura] e exterior com z, placa, subtitulo e abre. `enfermaria` acrescenta velas, apaga [esquerda, direita] com frações por cama, recuoVela, tamanhoVela e desvio. `sala` acrescenta mesas cobertas. `gabinete` traz estantes e relógio. `fachada` recebe placa, subtitulo, abre e acende com dois intervalos. `rua` traz calçamento e casas, com via para liberar a pista. Qualquer plano aceita noite e intensidade de chuva.
- **Atores** · Em `acoes`, `{"ator":"nome","pos":[0,0,0]}` usa a entrada de `personagens`. Modelos lenco, idoso, cartola, oculos, quepe, padre, gestante, mae e touca aceitam cor, cabelo, bigode, aba, fase, escala, op, olhar (−1 a 1), inclina, cabeca, passo, ajoelha, desanimo, rubor, tom, fumaca e brilho com cores.pista. Angulações em radianos. Use atento para evitar piscadas, firme para amortecer o balanço e definicao para multiplicar a resolução do recorte.
- **Atuação** · `expressao` aceita neutro, preocupado, furioso, orgulhoso, chocado, triste, falando, piscando, feliz, rindo, cansada e febre. `gesto` aceita parado, bacia (onda), bengala (batida), bracos, rezar, pegar, segurar, embalar, fichas, luva, sino, chave, mostrar, empurrar, apontar e esquerda. `baixar` desloca as mãos. `alvos` fixa os dois pulsos em [[x,y],[x,y]] a partir dos pés, com y negativo para cima.
- **Objetos** · Em `acoes`, troque ator por tipo. Use cama (cor), mesa (cor, coberta), carro (fechada, voltas em radianos), poste, poca, mala, grade, pedestal, degrau (h, l, degraus) ou passagem (r, folhas, rotulo, mancha) com pos, giro e escala. Vela (apaga) e bacia (agua, onda) usam recortes.
- **Primeiro plano** · Em `frente`, use tipo, x e y em pixels, s, rot e op. `anexo` projeta [x,y,z] com escala. `ancora` e `origem` deslocam o desenho pelo ponto 3D em relação a [x,y] da tela. Tipos mao (brilho, manga, espelho, ferida, corte), marca (brilho), bisturi, risco, vela (apaga, fumaca), bacia (agua, onda), espuma (onda), calendario (dias, virar, rotulo), titulo (rotulo, tam), papel (rotulo, selo), carimbo, chave, sombra (cor) e grade (dupla, apagar, valores de [fração, nome, apagadas, percentual opcional]). Cada grade tem 100 posições.

### Cidade e pista

- **Cenários** · `varanda` inclui janela, ventilador e a rua de `vila`. A torre aceita `corda`. Em `hipodromo`, `chegada` posiciona em x a faixa quadriculada. O objeto `balcao` usa `pos`, `giro` e `escala`.
- **Elenco** · `coque` usa `vertical`, `sorriso` e gesto `croche` com `comprimento` e `larga`. `bone` usa `balanco` e gesto `espelho` com `angulo`. `viseira` traz suspensórios. `palha` aceita `semChapeu`, `barba`, `sardas` e gesto `cachecol` com `enrola`. `equino` aceita `numero`, `manta`, `crina`, `lento`, `corre`, `abaixa`, `come`, `poeira` e `sono`.
- **Adereços** · Em `frente`, use `"bazar":true` para figura (ator), tecido (caminho SVG ou extremos 3D e folga), novelo, chapeu, sol, relogio (tempo em radianos), lousa (linhas de texto, x, y, tamanho, largura e cor), dinheiro (casa, altura, impacto e mao), chuvaPapel (queda), lembranca (animal, xCavalo, xCarro e voltas), corrida (participantes e fase), capim, nuvem, fio (postes e avanco), pontos (total), luz, reflexo e telegrafo.
- **Sincronia** · Em cada plano, `sinais` recebe `palavras` numeradas a partir de 1 ou `fracoes` locais e um som, `cintila` ou `telegrafo`. Os adereços usam `sinal` com o nome do parâmetro a pulsar, `contador` para mostrar o número atual e `reacao` para parar de rir. No último plano, `cauda` indica a fração a partir da qual se usa o respiro final.
- **Música** · `maxixe` recebe bpm, trechos [fala de início, fala de corte] e compassos [baixo, quinta, acorde, melodia em oito semicolcheias]. Use null nas pausas e `reverb` zero para cortes secos. `galope` e `mastiga` recebem fração inicial e final.
