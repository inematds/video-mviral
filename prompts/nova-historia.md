# Minha história no Motor Viral

Meu tema é **[escreva o tema aqui]**. Quero um vídeo vertical de cerca de um minuto, em português, feito neste kit. Se eu deixar o tema em branco, sugira três casos reais com uma pista que dê para mostrar na tela e espere minha escolha.

Leia `README.md`, `ANALISE.md`, `docs/TECNICO.md` e a biblioteca de cenas em `motor/README.md`. Para os nomes de arquivo e a conferência do médico, siga a seção 2 de `docs/TECNICO.md`. Abra `roteiro/falas-exemplo.json`, `motor/historia.json` e `motor/tempos.json` para entender como uma fala controla imagem, som e legenda. Explique o processo em poucas linhas. Verifique as ferramentas instaladas. Peça autorização antes de instalar programas, baixar modelos ou usar serviços externos de geração. Não publique nada.

Escolha um nome curto sem espaços para o projeto. Substitua NOME nos caminhos abaixo. Preserve os exemplos e os outros trabalhos. Pare para minha aprovação ao fim de cada etapa.

## 1. Apure o caso

Pesquise na web. Prefira documentos originais, instituições e estudos. Abra as fontes, confirme datas, unidades e condições da época. Compare relatos independentes quando houver controvérsia. Se não conseguir pesquisar, peça as fontes e aguarde.

Grave em `roteiro/fatos-NOME.md` uma tabela com a fala prevista, o fato, o link direto, o trecho ou página que o sustenta e as incertezas. Separe fatos de encenações. Não invente falas atribuídas a pessoas, intenções, números ou relações de causa e efeito. Mostre a tabela e a pergunta que o primeiro quadro vai abrir.

## 2. Escreva para a voz e para a imagem

Siga a receita de `ANALISE.md`. Abra com uma ação que parece um erro nos primeiros 3 s. Mostre até os 11 s o que se pode perder. Construa um conflito, uma vitória aparente, uma pista visual que muda três vezes e uma falsa derrota. Guarde a virada para os últimos 6 s. Corte no pico. Se o caso não tiver rival, compare duas tentativas ou uma previsão com o que ocorreu.

Use uma ideia, cerca de 14 falas, de 170 a 195 palavras no total, em frases curtas. Leia em voz alta se puder. Corte o que não couber na gravação. Crie uma encenação original. Não copie texto, personagem ou cena de outro vídeo.

Salve em `roteiro/falas-NOME.json` uma lista de objetos como `{"id":"f01","legenda":"Texto que será falado."}`. Numere em ordem. Use `tts` só para pronúncia. Mostre cada fala ao lado da ação visível e da fonte. Marque dramatizações.

## 3. Acerte a legenda com a minha voz

Liste o que devo gravar, um WAV por fala em `voz/NOME/`, com nomes iguais aos IDs, como `f01.wav`. Espere os áudios. Se eu pedir uma prévia antes de gravar, estime tempos provisórios em segundos por comprimento das palavras, identifique a prévia como sem voz e refaça a sincronia depois.

Com as gravações, gere `voz/NOME/narracao.wav` e `motor/tempos-NOME.json`. Se eu fornecer tempos da narração completa, use `--palavras arquivo.json`. Se eu escolher Whisper e já houver um modelo local, use o modo local. Para uma estimativa offline, rode na raiz

```bash
python3 ferramentas/sincronizar.py roteiro/falas-NOME.json voz/NOME motor/tempos-NOME.json --ritmo 1 --estimar
```

Mostre a duração real, os cortes e as palavras que ainda precisam de conferência. Não altere uma gravação original.

## 4. Dirija, mostre e corrija

Monte `motor/historia-NOME.json` com `"tempos":"tempos-NOME.json"`, elenco, cores, planos, câmera, ações, legendas e som. Use o motor existente. Confira cada ID e cada índice de palavra, contado a partir de 1. Agrupe a legenda com `|` em duas ou três palavras, preservando o texto. Faça a pista mudar no instante da palavra certa. Mostre gesto, objeto e reação no quadro correspondente. Se faltar um cenário, explique a extensão necessária e preserve as outras histórias.

Escolha segundos reais dos tempos, incluindo a abertura, cada pista, a falsa derrota e a virada. Adapte a lista deste comando à duração do filme.

```bash
node ferramentas/render.mjs motor --historia historia-NOME.json --largura 270 --altura 480 --quadros 0,2,5,10,20,30,40,50 --saida saida/NOME-prova
```

Abra os PNGs e mostre uma seleção com os instantes. Confira se dá para entender sem áudio, se a legenda cabe e se rostos, gestos e objetos aparecem inteiros. Corrija os defeitos, capture os mesmos instantes e mostre a diferença. Espere minha aprovação.

## 5. Finalize e confira

```bash
bash tests/rodar.sh
bash ferramentas/finalizar.sh motor voz/NOME/narracao.wav NOME historia-NOME.json
```

Abra `saida/NOME/folha.png`. Confira a duração e as faixas do MP4 com ffprobe. Compare a voz e as legendas no início, na pista e na virada. Se não puder ouvir, explique o que devo verificar e em quais segundos. Entregue o caminho de `saida/NOME/NOME.mp4`, as fontes, o roteiro e os limites da verificação.
