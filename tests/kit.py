"""Teste offline em uma cópia temporária. Execute com bash tests/rodar.sh."""
import hashlib
import json
import math
import os
from pathlib import Path
import shutil
import struct
import subprocess
import tempfile
import time
import wave


def rodar(*cmd, sucesso=True):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=55)
    if (r.returncode == 0) != sucesso:
        raise RuntimeError(f'{cmd}: código {r.returncode}\n{r.stderr.decode(errors="replace")}')
    return r.stdout if sucesso else r.stderr


def ler(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))


def validar(h, t):
    falas = {f['id']: f for f in t['falas']}
    assert len(falas) == len(t['falas']) > 0
    fim = 0
    for f in falas.values():
        assert fim <= f['ini'] < f['fim'] <= t['duracao']
        assert f['palavras']
        anterior = f['ini']
        for w in f['palavras']:
            assert w['p'].strip() and anterior <= w['ini'] < w['fim'] <= f['fim'], w
            anterior = w['fim']
        fim = f['fim']
    assert list(dict.fromkeys(p['fala'] for p in h['planos'])) == list(falas)
    for p in h['planos']:
        f = falas[p['fala']]
        assert 0 <= p.get('de', 0) < p.get('ate', 1) <= 1
        sinais = p.get('sinais', {})
        for n in sinais.get('palavras', []):
            assert type(n) is int and 1 <= n <= len(f['palavras']), (f['id'], n)
        assert all(0 <= u <= 1 for u in sinais.get('fracoes', []))
    for nome, marcos in h.get('marcos', {}).items():
        f = falas[nome]
        anterior, instante = 0, f['ini']
        for q, n in marcos:
            assert type(n) is int and 1 <= n <= len(f['palavras']), (nome, n)
            assert anterior < q < 1 and instante < f['palavras'][n-1]['ini'], (nome, q, n)
            anterior, instante = q, f['palavras'][n-1]['ini']
    for nome, grupos in h.get('legendas', {}).items():
        assert grupos.replace('|', ' ').split() == [w['p'] for w in falas[nome]['palavras']], nome
    for nome, *_ in h.get('dinamica', []):
        assert nome in falas, nome
    for de, ate in h.get('maxixe', {}).get('trechos', []):
        assert falas[de]['ini'] < falas[ate]['ini']


def quadros(historia, instantes, pasta):
    rodar('node', 'ferramentas/render.mjs', 'motor', '--historia', historia.name,
          '--largura', '270', '--altura', '480', '--trabalhadores', '1',
          '--quadros', ','.join(map(str, instantes)), '--saida', pasta)
    hashes = {}
    for png in (Path(pasta) / 'quadros').glob('*.png'):
        dados = png.read_bytes()
        assert dados[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>II', dados[16:24]) == (270, 480)
        hashes[png.name] = hashlib.sha256(dados).digest()
    assert len(hashes) == len(set(hashes.values())) == 3
    return hashes


def historias():
    arquivos = [p for d in ('motor', 'roteiro') for p in Path(d).glob('*.json')]
    for p in arquivos:
        ler(p)
    filmes = sorted(Path('motor').glob('historia*.json'))
    assert {'historia.json', 'historia-medico.json', 'historia-espelho.json'} <= {p.name for p in filmes}
    for p in filmes:
        h = ler(p)
        t = ler(p.with_name(h['tempos']))
        validar(h, t)
        if p.name == 'historia.json':
            assert len(t['falas']) == 3 and 9 <= t['duracao'] <= 11
        roteiro = {'historia.json': 'falas-exemplo.json', 'historia-medico.json': 'falas.json'}.get(
            p.name, p.name.replace('historia-', 'falas-'))
        assert [(f['id'], f['legenda'].split()) for f in ler('roteiro/' + roteiro)] == [
            (f['id'], [w['p'] for w in f['palavras']]) for f in t['falas']]
    print(f'OK  {len(arquivos)} JSONs de motor e roteiro, falas, legendas e âncoras', flush=True)
    for p in filmes:
        d = ler(p.with_name(ler(p)['tempos']))['duracao']
        pontos = [0, round(d * .58, 2), round(d - .1, 2)]
        assert quadros(p, pontos, 'a') == quadros(p, reversed(pontos), 'b')
        print(f'OK  {p.name} — 3 PNGs 270x480 idênticos em ordem inversa', flush=True)


def sincronizar():
    for i in range(1, 4):
        rodar('ffmpeg', '-v', 'error', '-f', 'lavfi', '-i',
              f'sine=frequency={400*i}:duration=1', f'f0{i}.wav')
    cmd = ['python3', '-I', '-S', 'ferramentas/sincronizar.py', 'roteiro/falas-exemplo.json',
           '.', 'motor/tempos.json', '--ritmo', '1']
    rodar(*cmd, '--estimar')
    t = ler('motor/tempos.json')
    validar(ler('motor/historia.json'), t)
    with wave.open('narracao.wav') as wav:
        assert abs(wav.getnframes() / wav.getframerate() + .5 - t['duracao']) < .001
    assert 3.7 < t['duracao'] < 4
    f = t['falas'][0]
    ps = f['palavras']
    assert abs(ps[1]['ini'] - f['fim'] * len(ps[0]['p']) / sum(len(w['p']) for w in ps)) < .001
    print('OK  --estimar distribui por comprimento e junta 3 WAVs', flush=True)
    palavras = [w for f in t['falas'] for w in f['palavras']]
    ps[0]['fim'] = ps[1]['ini'] = .11
    assert ps[1]['ini'] < ps[1]['fim']
    dados = [{'word': w['p'].lower(), 'start': w['ini'], 'end': w['fim']} for w in palavras]
    arquivo = Path('palavras.json')
    for formato in (dados, {'segments': [{'words': dados}]}, t):
        arquivo.write_text(json.dumps(formato))
        rodar(*cmd, '--palavras', arquivo)
        assert ler('motor/tempos.json') == t
    arquivo.write_text('[{"word":"erro","start":2,"end":1}]')
    assert b'Tempo inv' in rodar(*cmd, '--palavras', arquivo, sucesso=False)
    rodar(*cmd, '--sem-ouvir')
    assert ler('motor/tempos.json') == t
    print('OK  --palavras aceita 3 formatos, rejeita intervalo invertido e --sem-ouvir reutiliza tempos', flush=True)
    return t


def filme(t):
    os.environ.update(LARGURA='270', ALTURA='480', FPS='4', TRABALHADORES='1')
    rodar('bash', 'ferramentas/finalizar.sh', 'motor', 'narracao.wav', 'teste')
    video = 'saida/teste/teste.mp4'
    info = json.loads(rodar('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', video))
    v, a = info['streams']
    assert (v['codec_name'], v['width'], v['height'], a['codec_name']) == ('h264', 270, 480, 'aac')
    assert int(v['nb_frames']) == round(t['duracao'] * 4)
    assert abs(float(a['duration']) - t['duracao']) < .2
    assert Path('saida/teste/folha.png').stat().st_size
    pcm = rodar('ffmpeg', '-v', 'error', '-i', video, '-vn', '-ar', '8000', '-ac', '1', '-f', 's16le', '-')
    # Identifique cada tom na fala certa. Uma trilha sem narração também teria volume.
    for i, f in enumerate(t['falas'], 1):
        pos = round((f['ini'] + .25) * 8000)
        trecho = struct.unpack_from('<3200h', pcm, pos * 2)
        pico = sum(x * math.sin(2 * math.pi * 400 * i * j / 8000) for j, x in enumerate(trecho))
        quad = sum(x * math.cos(2 * math.pi * 400 * i * j / 8000) for j, x in enumerate(trecho))
        assert math.hypot(pico, quad) / len(trecho) > 100, f['id']
    print(f"OK  MP4 H.264/AAC, {v['nb_frames']} quadros, 3 tons na ordem certa e folha de prova")


inicio = time.monotonic()
with tempfile.TemporaryDirectory(prefix='motor viral ') as tmp:
    for pasta in ('motor', 'comum', 'vendor', 'ferramentas', 'roteiro'):
        shutil.copytree(pasta, Path(tmp) / pasta)
    os.chdir(tmp)
    historias()
    filme(sincronizar())
print(f'Testes concluídos em {time.monotonic() - inicio:.1f} s')
