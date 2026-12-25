# Motor Viral

[![Motor Viral: um tema seu vira short de 1 minuto](guia/assets/banner.jpg)](https://inematds.github.io/video-mviral/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

🛠️ **Construir do zero (playbook):** [PLAYBOOK.md](PLAYBOOK.md) (em português)

🎬 Um short feito com o kit: https://www.youtube.com/shorts/e_IlV-Tsaxo

## O que é

**Você dá um tema, grava a voz e recebe um short de história pronto para publicar.** O Motor Viral é um kit grátis para quem quer fazer vídeo curto sem mostrar o rosto. A IA pesquisa o caso, escreve as falas e monta as cenas. O programa desenha os bonecos num cenário com profundidade, acerta a legenda com a sua voz e gera o vídeo vertical no seu computador. Precisa do Codex ou do Claude Code (assinatura) e de uma gravação de voz para cada fala. Não precisa de câmera, de editor de vídeo nem de placa de vídeo.

**O kit não garante visualizações.** Ele ajuda a contar bem uma história; o resultado depende do tema, do público e do momento.

## 📖 Guia de uso

Guia completo, sem nada técnico: **https://inematds.github.io/video-mviral/guia/**

## Para começar sem programar

Abra o Codex ou o Claude Code numa pasta vazia, cole o pedido e troque o tema:

```text
Quero fazer um short vertical de história, de cerca de 1 minuto, com o kit Motor Viral: https://github.com/inematds/video-mviral

Meu tema: [escreva aqui o assunto, ou apague e me sugira três casos reais]

Leia o README, a receita da história e o pedido de história nova que vêm no kit. Me explique em linguagem simples o que vai acontecer. Veja o que falta no meu computador e não instale nada antes do meu sim.

Depois, siga nesta ordem e pare para eu aprovar em cada parte:
1. Pesquise o caso e me mostre os fatos com o link de cada fonte. Diga o que é encenação.
2. Escreva as falas pela receita: começo que parece erro, pista que se vê, fim que muda o começo.
3. Me diga como gravar a voz, uma gravação por fala, e espere os meus áudios.
4. Monte as cenas, me mostre quadros parados e corrija o que eu pedir.
5. Gere o vídeo, confira se a legenda acompanha a voz e me diga onde está o arquivo.

Use só a minha assinatura, sem serviço pago por fora. Não copie personagem, cena nem texto de vídeo dos outros. Não publique nada.
```

## O que ele não faz

- Não garante visualizações e não publica nada por você.
- Não entrega vídeo num clique: você aprova as falas, grava a voz e confere os quadros.
- Não traz todo cenário pronto. Lugar novo (um navio, por exemplo) a IA precisa desenhar em código.
- Ainda não foi testado em Windows nem em Mac.

## Quanto custa

O guia e o kit são grátis. Você precisa da assinatura do Codex ou do Claude Code, paga à parte; confira o preço no site oficial. Com a sua voz gravada, o kit não cobra por uso: o vídeo é gerado no seu computador, e o que se gasta é o limite do seu plano.

- **🧠 IA:** Pesquisa o caso, escreve as falas, monta as cenas e corrige o que você pedir. Cada pedido gasta o limite do seu plano.
- **⚙️ Programa, sem IA:** Desenha bonecos e cenários, cria música e ruídos, acerta a legenda com a voz e gera o vídeo. Roda no seu computador, sem gastar o plano.
- **🔌 Serviço externo:** Nenhuma é obrigatória. A voz sintética é opcional e só funciona com serviço compatível com o inemavox. Usou outro? Gere os áudios por fora; ele pode cobrar.

## O que vem no kit

Este kit serve para transformar um tema e a sua voz gravada num vídeo curto de história, com bonecos e legenda, sem mostrar o rosto e sem editor de vídeo. Para isso, você recebe:

**Para fazer o seu vídeo**

- **[Pedido de história nova](prompts/nova-historia.md)**: orienta a sua IA a pesquisar o caso, escrever as falas, montar as cenas e esperar o seu sim em cada etapa.
- **[Receita da história](ANALISE.md)**: mostra como começar, que pista deixar na tela e onde colocar a virada numa história de cerca de 1 minuto.
- **[Motor de desenho](motor/motor.js)**: desenha bonecos, cenários e legenda, move a câmera e cria a música e os ruídos de cada cena.
- **[Catálogo de cenas](motor/README.md)**: lista os cenários, personagens, gestos, câmeras e sons que a IA pode usar para montar a sua história.
- **[Sincronizador de voz e legenda](ferramentas/sincronizar.py)**: junta as suas gravações numa narração e marca o tempo de cada palavra, por transcrição ou por estimativa.
- **[Gerador de quadros e prévia](ferramentas/render.mjs)**: gera imagens paradas para você conferir as cenas, ou uma prévia em vídeo ainda sem a sua voz.
- **[Finalizador do vídeo](ferramentas/finalizar.sh)**: gera o vídeo vertical com a sua voz, abaixa a música durante a fala e cria uma folha de miniaturas.

**O que vem junto**

- **[Três histórias de exemplo](motor/)**: mostra as cenas, legendas e tempos de uma história de 10 segundos e de dois filmes de quase 1 minuto, sem a voz.
- **[Modelo de fatos com fonte](roteiro/FATOS.md)**: mostra, fala por fala, o fato e a fonte de um dos filmes, e avisa qual frase é encenação.
- **[Playbook passo a passo](PLAYBOOK.md)**: ensina o caminho da pasta vazia ao vídeo pronto, com comandos, conferências e correções de erros comuns.
- **[Testes do kit](tests/kit.py)**: confere, numa cópia temporária, se as histórias, a sincronia e o vídeo final funcionam no seu computador.
- **[Voz sintética opcional](voz/gerar.py)**: cria um áudio por fala, se você já tiver um serviço de voz compatível e uma gravação de referência autorizada.

---

## Instalação técnica

### Pré-requisitos

- Node 22 ou mais novo, Chrome ou Chromium e ffmpeg. Não há dependência de npm: o three.js vai junto, em `vendor/`.
- Codex ou Claude Code, pela assinatura, para pesquisar e montar histórias novas.
- Um arquivo WAV por fala, com a sua voz ou feito em qualquer programa.
- Testado em Linux, em dezembro de 2026.

### Baixar e ver funcionando

```bash
git clone https://github.com/inematds/video-mviral.git
cd video-mviral
node ferramentas/render.mjs motor --largura 270 --altura 480 --saida saida/exemplo
```

Sai um MP4 pequeno de 10 segundos, com a história de exemplo (3 falas, sem voz). Se o navegador não for achado, aponte o caminho dele em `CHROME_PATH`.

Quadros soltos de uma história, para conferir antes de gerar tudo:

```bash
node ferramentas/render.mjs motor --historia historia-medico.json --quadros 0,41 --saida saida/prova
```

A voz, a sincronia da legenda, a mixagem, as variáveis e os testes estão em [docs/TECNICO.md](docs/TECNICO.md).

### Tempo de geração

O filme de 59 segundos, em 1080 x 1920 e 30 quadros por segundo, levou de 2 a 3 minutos numa máquina de 20 núcleos, sem placa de vídeo (13/12/2026). Em computador comum demora mais.

### Arquivos

| Pasta ou arquivo | O que é |
|---|---|
| `motor/` | o programa: bonecos, cenários, câmera, legenda e música ([detalhes](motor/README.md)) |
| `motor/historia.json` | história de exemplo, curta |
| `motor/historia-medico.json`, `motor/historia-espelho.json` | as histórias dos dois filmes |
| `motor/tempos*.json` | o tempo de cada palavra de cada história |
| `roteiro/` | as falas e a lista de fatos com fonte ([exemplo](roteiro/FATOS.md)) |
| `ferramentas/` | gerar quadros e vídeo, sincronizar a voz e finalizar |
| `ANALISE.md` | os números medidos e a receita da história |
| `guia/` | a página do guia (PT, `en/`, `es/`) |

## O processo, do início ao fim

Quem faz: 🧠 você com a IA · ⚙️ script · 🤖 Codex ou Claude Code.

| # | Passo | Como | Quem |
|---|---|---|---|
| 1 | Escolher um caso real e conferir os fatos | lista com fonte, no modelo de `roteiro/FATOS.md` | 🧠 |
| 2 | Escrever as falas (cerca de 14, perto de 190 palavras) | `roteiro/falas-<nome>.json` | 🤖 🧠 |
| 3 | Gravar um WAV por fala | `f01.wav`, `f02.wav`… | 🧠 |
| 4 | Juntar a voz e marcar o tempo de cada palavra | `ferramentas/sincronizar.py` ([docs/TECNICO.md](docs/TECNICO.md)) | ⚙️ |
| 5 | Montar a história | `motor/historia-<nome>.json` | 🤖 |
| 6 | Conferir quadros soltos | `node ferramentas/render.mjs motor --historia historia-<nome>.json --quadros 0,5,10 --saida saida/prova` | ⚙️ 🧠 |
| 7 | Gerar o vídeo com voz e música | `ferramentas/finalizar.sh` ([docs/TECNICO.md](docs/TECNICO.md)) | ⚙️ |
| 8 | Assistir até o fim, com som, e publicar | na sua conta | 🧠 |

## Licença

MIT ([LICENSE](LICENSE)). O three.js mantém a licença dele.

**INEMA.CLUB** · https://inema.club
