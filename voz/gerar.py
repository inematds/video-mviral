"""Opcional. Gera um WAV por fala via serviço TTS com pasta de jobs compartilhada."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import time


def gerar(fala, pasta, api, referencia, jobs):
    import requests

    nome = fala['id']
    if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_-]*', nome) or nome == 'narracao':
        raise ValueError('ID inválido ou reservado')
    alvo = pasta / f'{nome}.wav'
    if alvo.exists():
        return
    cfg = {'text': fala.get('tts', fala['legenda']), 'lang': 'pt',
           'voice': os.getenv('VOZ_NOME', 'rachel')}
    with referencia.open('rb') as ref:
        resposta = requests.post(api + '/api/jobs/tts/upload', files={'file': ref},
                                 data={'config_json': json.dumps(cfg)}, timeout=60)
    resposta.raise_for_status()
    job = resposta.json()
    jid = job.get('id') or job.get('job_id')
    if not jid or not re.fullmatch(r'[a-zA-Z0-9_-]+', str(jid)):
        raise ValueError('O serviço não retornou um ID de tarefa válido.')
    for _ in range(200):
        time.sleep(3)
        resposta = requests.get(f'{api}/api/jobs/{jid}', timeout=30)
        resposta.raise_for_status()
        estado = resposta.json().get('status')
        if estado in ('completed', 'concluido'):
            break
        if estado in ('failed', 'error', 'cancelled'):
            raise SystemExit(f'{nome}: geração interrompida ({estado})')
    else:
        raise SystemExit(f'{nome}: tempo de espera esgotado')
    bruto = jobs / str(jid) / 'audio_out' / 'generated.wav'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-n', '-i', bruto,
                    '-ar', '44100', '-ac', '1', alvo], check=True)
    print(alvo, flush=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__, epilog='Requer VOZ_API, VOZ_REF e VOZ_JOBS.')
    cli.add_argument('falas', type=Path)
    cli.add_argument('saida', type=Path)
    o = cli.parse_args()
    for chave in ('VOZ_API', 'VOZ_REF', 'VOZ_JOBS'):
        if not os.getenv(chave):
            cli.error(f'Defina {chave} ou grave um WAV por fala sem este script.')
    referencia = Path(os.environ['VOZ_REF']).expanduser()
    jobs = Path(os.environ['VOZ_JOBS']).expanduser()
    if not referencia.is_file() or not jobs.is_dir():
        cli.error('Confira o arquivo VOZ_REF e a pasta VOZ_JOBS.')
    o.saida.mkdir(parents=True, exist_ok=True)
    for fala in json.loads(o.falas.read_text(encoding='utf-8-sig')):
        gerar(fala, o.saida, os.environ['VOZ_API'].rstrip('/'), referencia, jobs)
