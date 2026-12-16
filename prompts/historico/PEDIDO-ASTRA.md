# Pedido: motor "diorama-viral" (bonecos 2D num mundo 3D, short vertical em código)

Você escreve um MOTOR reutilizável e a primeira história dele. Trabalhe só dentro desta pasta. Tudo em português do Brasil. Sem rede, sem API, sem npm install; three.js já está em `vendor/three`.

## Leia antes
- `ANALISE.md` (o que segura a pessoa no vídeo de referência) e as folhas `analise/f1_1.png`, `analise/f1_2.png`, `analise/abertura.png`, `analise/final.png`. São referência de LINGUAGEM (câmera, escala, luz, legibilidade). NÃO copie personagem, roupa, cenário nem trama: desenho original.
- `comum/filme.js`, `comum/som.js`, `ferramentas/render.mjs` (contrato: `Filme.criar`, `desenhar(t)`, `som()`).
- `roteiro/falas.json`, `roteiro/FATOS.md`.
- `filme-em-codigo/LESSONS.md` (só leitura; armadilhas de three.js e vertical) e `filme-em-codigo/exemplos/cena-3d/motor.js`.

## Contrato
- `motor/index.html`, `motor/*.js` (motor, genérico) e `motor/historia.json` (a história: personagens, cenários, planos, ações, legendas, cores). Outra história = outro JSON; nada de Semmelweis dentro do código do motor. Cenários e adereços são uma biblioteca de construtores com nome, chamados pelo JSON.
- 1080x1920, 30 fps. `desenhar(t)` é conta pura: sem relógio, sem Math.random, sem estado entre quadros (quadros são pedidos fora de ordem por vários navegadores).
- Tempos das falas e palavras vêm de `motor/tempos.json`: `{"duracao": s, "falas":[{"id","ini","fim","palavras":[{"p","ini","fim"}]}]}`. Se ainda não existir, crie um provisório estimado (62 s); o definitivo será gravado por cima e tudo tem de se ajustar. Por isso todo plano e toda ação do JSON são ancorados em id de fala + fração, ou em palavra, nunca em segundo absoluto.
- `som()` devolve só música e efeitos, sem voz (a voz é misturada depois). Cama discreta de tensão que cresce, efeitos sincronizados às ações (passos, água, vela apagando, carimbo, porta batendo). Nada que cubra a fala.
- Render por CPU (SwiftShader): mire em no máximo ~1,2 s por quadro em 1080x1920. Use instâncias, poucas luzes com sombra, texturas geradas em canvas.

## Visual
- Bonecos 2D recortados (planos com textura de canvas em alta, contorno preto grosso, cabeça grande redonda branca, corpo pequeno, braços e pernas de linha) sempre virados para a câmera, com sombra no chão. Cada um se reconhece pela silhueta e por UMA cor. Expressões de verdade: neutro, preocupado, furioso, orgulhoso, chocado, triste, falando, piscando. Braços articulados que seguram objetos e apontam. Gesto citado na fala aparece na tela.
- Mundo 3D rico e iluminado: Viena de 1846, hospital com corredor de arcos altos, janelas com feixes de luz, duas portas/alas, enfermaria com camas em fila, sala de autópsia, rua com paralelepípedo e fachadas, escritório do chefe, carruagem, corredor escuro no fim. Paleta saturada com contraste de quente e frio, névoa de profundidade, poeira no ar. Nada chapado, vazio ou cinza.
- PISTA VISUAL CENTRAL: um brilho ROXO nas mãos dos médicos, que ninguém nota. Nasce na sala de autópsia, viaja no corredor, deixa marcas na maçaneta e no lençol; a água da bacia lava e o roxo some. Aparece já no quadro 0. No último plano reaparece na mão do próprio doutor. O público entende sem ninguém explicar.
- As mortes são mostradas com respeito: uma vela por cama que se apaga. Sem sangue, sem corpo exposto (na autópsia, só lençol coberto).
- Câmera contínua: voa de um lugar a outro, atravessa portas, gira, aproxima. No máximo 3 cortes secos. Algo muda no quadro a cada 1 a 2 s. Nunca parada por mais de 1 s, sem tremor.
- Legenda: 1 a 3 palavras por vez, fonte grossa branca com contorno preto (~74 px), centrada em y≈1270, sincronizada por palavra. Nunca sobre um rosto. Texto com acento correto.
- Marca discreta "INEMA.CLUB" pequena no topo, opacidade ~0,55. Sem cartão final, sem CTA.
- Área segura: nada essencial acima de y=200, abaixo de y=1560 nem à direita de x=950.

## História, plano a plano
- f01: quadro 0 já forte: o doutor barra uma porta com a bacia nas mãos; três médicos de cartola, vermelhos de raiva, com as mãos brilhando em roxo erguidas contra ele.
- f02: a câmera recua e sobe, revela o hospital enorme com fachada e data "VIENA 1846"; as duas alas acendem.
- f03: duas portas lado a lado: médicos numa, parteiras na outra; um calendário/placa de dia gira e uma grávida é mandada para uma, outra para outra.
- f04: as duas enfermarias em corte, com velas por cama; na dos médicos apagam-se quase 3 vezes mais (mostre 10 de 100 contra 4 de 100, conferível, com um número pequeno "9,8%" e "3,6%").
- f05: grávida de joelhos agarrada ao casaco do porteiro; depois a rua, outra com o bebê enrolado no colo, encostada na carroça, aliviada.
- f06: o doutor vira a cama de posição, desvia o padre com o sino para outro corredor; as velas continuam se apagando; ombros caem.
- f07: sala de autópsia: o bisturi escorrega, corte pequeno no dedo do amigo, o roxo sobe pela mão; a vela dele se apaga; o doutor compara duas fichas iguais.
- f08: close das mãos roxas; a câmera segue as mãos da mesa de autópsia, pelo corredor, até o lençol da mãe. É a descoberta: olhos do doutor arregalam.
- f09: bacia batida no pedestal diante da porta; mãos mergulham, o roxo se dissolve.
- f10: 100 velas em grade: ABRIL 18 apagadas, JUNHO 2, JULHO 1 (contagem exata; mês e número grandes, sem cobrir a legenda).
- f11: médicos ofendidos, um deles roxo de raiva com fumaça nas orelhas, ergue a mão enluvada com orgulho; riem do doutor.
- f12: escritório: o chefe carimba o contrato "ENCERRADO" e entrega a chave a outro; o doutor sai com a caixa, a bacia fica seca.
- f13: carruagem na chuva, o doutor mais velho, cabelo ralo, entra sorrindo com o colega; a porta do hospício bate; escurece; uma última vela se apaga.
- f14: close lento na mão dele, o ponto roxo acende e se espalha. Corta no pico, e o último quadro combina com o primeiro (mão roxa → mãos roxas) para o loop.

## Como trabalhar
1. Motor e história; 2. render de quadros soltos com `node ferramentas/render.mjs motor --quadros ...` (menos trabalhadores se pesar: `--trabalhadores 3`); 3. monte folhas com ffmpeg e OLHE cada plano (pelo menos um quadro por fala, mais o quadro 0 e o último), critique com rigor e corrija por até 4 rodadas: rosto cortado, boneco flutuando ou enterrado, cena vazia, texto cortado, legenda sobre rosto, ação que não se lê em tela de celular; 4. confira que o mesmo `t` dá o mesmo quadro.
Não renderize o filme inteiro: isso é feito por fora. Deixe `motor/README.md` curto: como criar outra história, o que cada ação, cenário e personagem aceita. No fim, diga o que ficou pronto, o que ficou fraco e o tempo medido por quadro.
