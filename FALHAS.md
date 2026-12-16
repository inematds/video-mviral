| data | o que quebrou | menor correção | tipo |
|---|---|---|---|
| 2026-12-14 | Prévia a 4 fps perdeu o 40º quadro quando o som acabou antes da imagem | Remover `-shortest` nas duas codificações finitas e contar os quadros com ffprobe | infra |
| 2026-12-14 | Ao importar tempos, o piso de 40 ms deslocava palavras curtas | Só desempatar marcas a 2 ms e testar a volta do JSON com WAV sintético | infra |
| 2026-12-14 | O chaveiro do sistema (gnome-keyring) parou de responder e todo Chromium do render.mjs do video-mviral travava antes do 1º pedido HTTP, sem erro (o do filme-em-codigo tem o mesmo risco) | `--password-store=basic` nas opções do navegador | infra |
| 2026-12-13 | O chatterbox deixou 0,7 a 2,2 s de respiro, ou uma sílaba extra, no fim de várias falas; a legenda ficava parada | `ferramentas/sincronizar.py` corta sozinho a sobra; o que ele não pega leva `"corte": s` na fala | infra |
| 2026-12-13 | A API do inemavox não tem rota de download do TTS (404) | ler `jobs/<id>/audio_out/generated.wav` | infra |
| 2026-12-13 | Download do YouTube em 1080p deu 403 | baixar em 720p | infra |
| 2026-12-13 | Pedido literal ("só a mão sobre o lençol") fez o Astra enfraquecer o final | dizer no pedido o que NÃO pode mudar (clima, cor, escala) | prompt |
