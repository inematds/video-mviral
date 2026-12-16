# Transformar o projeto em kit público que qualquer pessoa roda

Contexto: `README.md`, `motor/README.md`, `ANALISE.md`. Dois filmes prontos: médico (versão final em `motor-medico/`) e espelho (em `motor/historia-espelho.json`).

1. **Um motor só.** Leve para `motor/` os ajustes finais que hoje só existem em `motor-medico/`. Depois: `motor/historia-medico.json` + `motor/tempos-medico.json` e `motor/historia-espelho.json` + `motor/tempos-espelho.json`. Prova: 8 quadros do médico iguais (hash) aos de `motor-medico/` e 8 do espelho iguais aos de antes da mudança. Só com a prova passando, mova `motor-medico/` para `saida/arquivo/` (não apague nada). Atualize `historia.json`/`tempos.json` para uma história de exemplo mínima (3 falas, ~10 s, original, neutra), que sirva de modelo comentado no README.
2. **Roda fora da nossa máquina.** Nada de caminho fixo em pastas pessoais ou de projetos, `fila-vaga`, `inemavox` como obrigatório:
   - `voz/`: a pessoa grava ou gera um WAV por fala (`f01.wav`…), com a própria voz ou qualquer programa. `voz/gerar.py` continua, marcado como opcional, com API e referência por variável de ambiente.
   - `ferramentas/sincronizar.py`: três caminhos, nesta ordem: `--palavras arquivo.json` (tempos de qualquer transcritor), Whisper local se `faster-whisper` estiver instalado, e `--estimar` (sem IA: divide pelo tamanho das palavras). Nunca baixe modelo sem a pessoa pedir.
   - `ferramentas/finalizar.sh`: só Node, Chrome/Chromium e ffmpeg; usa `fila-vaga`/`systemd-run` apenas se existirem e se `INEMA_FILA=1`.
   Os scripts atuais da nossa máquina têm de continuar funcionando com variáveis de ambiente; documente quais.
3. **Pedido pronto para a IA**: `prompts/nova-historia.md`, para colar no Codex ou Claude Code: a pessoa dá o tema, a IA pesquisa fatos com fonte, escreve as falas pela receita da análise, monta o JSON, mostra quadros e corrige. Tire dele tudo que é da nossa máquina. Mova `PEDIDO-ASTRA*.md` e este arquivo para `prompts/historico/`.
4. **Testes** `bash tests/rodar.sh`, offline, < 2 min: JSONs válidos, toda âncora existe nos tempos, render de 3 quadros por história em 270x480, determinismo, sincronizar com `--estimar` e com `--palavras`, e filme curto de ponta a ponta com WAV sintético e ffmpeg.
5. `LICENSE` MIT (INEMA.CLUB), mantendo a licença do three.js. `docs/TECNICO.md`: pré-requisitos, instalação, passos com comando, arquivos, variáveis, testes, limites medidos (render de 59 s levou cerca de 2 a 3 min em 20 núcleos, sem placa de vídeo; diga o que medir em máquina comum).
6. Confira `.gitignore`: `ref/`, `ref2/`, `analise/`, `analise2/`, `saida/`, WAV, MP4 e `dub_work/` ficam de fora. Nenhum segredo, e-mail ou caminho pessoal em arquivo versionável  (busque diretórios pessoais com grep).

NÃO toque em `README.md`, `README.en.md`, `README.es.md`, `PLAYBOOK.md` nem `guia/` (outra pessoa está neles). Não faça git, não publique. No fim, cole a saída dos testes e o que ficou fraco.
