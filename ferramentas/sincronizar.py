"""Junta WAVs por fala e sincroniza o texto do roteiro com a narração."""
import argparse
import difflib
import json
import math
import os
from pathlib import Path
import re
import struct
import subprocess
import unicodedata
import wave


def ler(arquivo):
    return arquivo.read_text(encoding='utf-8-sig')


def palavras(dados):
    """Normaliza listas planas, segmentos Whisper e os próprios tempos do kit."""
    if isinstance(dados, list):
        for item in dados:
            yield from palavras(item)
        return
    if not isinstance(dados, dict):
        raise ValueError('Esperava um objeto ou uma lista de palavras.')
    for chave in ('segments', 'words', 'falas', 'palavras'):
        if chave in dados:
            yield from palavras(dados[chave])
            return
    p = dados.get('word', dados.get('p', dados.get('text')))
    ini = dados.get('start', dados.get('ini'))
    fim = dados.get('end', dados.get('fim'))
    if not isinstance(p, str) or not p.strip() or ini is None or fim is None:
        raise ValueError('Cada palavra precisa de word/start/end ou p/ini/fim em segundos.')
    ini, fim = float(ini), float(fim)
    if not 0 <= ini <= fim < math.inf:
        raise ValueError(f'Tempo inválido para {p}.')
    yield p.strip(), ini, fim


def transcrever(voz):
    # A seleção por nome também só pode consultar o cache local.
    os.environ['HF_HUB_OFFLINE'] = '1'
    try:
        from faster_whisper import WhisperModel
        modelo = WhisperModel(os.getenv('WHISPER_MODEL', 'small'),
                              device=os.getenv('WHISPER_DEVICE', 'cpu'),
                              compute_type=os.getenv('WHISPER_COMPUTE_TYPE', 'default'),
                              local_files_only=True)
    except (ImportError, OSError, RuntimeError, ValueError) as erro:
        raise ValueError('Whisper local indisponível. Configure WHISPER_MODEL com um modelo '
                         'já instalado ou use --palavras arquivo.json ou --estimar. '
                         f'Nenhum download solicitado. Detalhe: {erro}') from erro
    segmentos, _ = modelo.transcribe(str(voz), language=os.getenv('WHISPER_LANGUAGE', 'pt'),
                                    word_timestamps=True)
    return [(w.word.strip(), w.start, w.end) for s in segmentos for w in s.words or []]


def ff(*args):
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *map(str, args)], check=True)


def dur(p):
    with wave.open(str(p), 'rb') as wav:
        return wav.getnframes() / wav.getframerate()


# o Whisper escreve número em algarismo; o roteiro, por extenso
NUMEROS = {'cem': '100', 'dezoito': '18', 'dezesseis': '16', 'duas': '2', 'dois': '2', 'uma': '1', 'um': '1', 'tres': '3', 'quatro': '4',
           'cinco': '5', 'seis': '6', 'sete': '7', 'doutor': 'dr', 'pra': 'para'}


def norma(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))
    return NUMEROS.get(s, s)


def sobra(p):
    """O chatterbox às vezes deixa respiro/ruído depois da última palavra. Devolve onde cortar, ou None.
    Regra: depois de um silêncio, se o resto é bem mais baixo que a fala, é sobra."""
    b = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(p), '-ar', '8000', '-ac', '1', '-f', 's16le', '-'])
    x = struct.unpack(f'<{len(b) // 2}h', b)
    v = [20 * math.log10(max(1, math.sqrt(sum(k * k for k in x[i:i + 400]) / 400)) / 32768) for i in range(0, len(x) - 400, 400)]
    pico = max(v, default=0)
    for i in range(len(v) // 3, len(v) - 6):
        if v[i] < pico - 30 and max(v[i:]) < pico - 6.5:
            return round(i * 0.05 + 0.06, 2)
    return None


def juntar(falas, pasta, ritmo):
    tmp = pasta / 'juntos'
    tmp.mkdir(exist_ok=True)
    tira = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03'
    bruto = tmp / '_normalizado.wav'
    t, lista = 0.0, []
    for f in falas:
        nome = f['id'] + '.wav'
        pausa = float(f.get('pausa', 0.13))
        velocidade = float(f.get('ritmo', ritmo))
        if not 0 <= pausa < math.inf or not 0.5 <= velocidade <= 100:
            raise ValueError(f'Pausa ou ritmo inválido em {nome}.')
        ff('-i', pasta / nome, '-af',
           f'{tira},areverse,{tira},areverse,atempo={velocidade},loudnorm=I=-16:TP=-2:LRA=7',
           '-ar', '44100', '-ac', '1', bruto)
        d = dur(bruto)
        if d <= 0:
            raise ValueError(f'{nome} ficou sem áudio após remover o silêncio.')
        corte = float(f['corte']) if 'corte' in f else sobra(bruto)
        if corte is not None and not 0 < corte <= d + 0.001:
            raise ValueError(f'Corte fora do áudio em {nome} ({d:.3f} s).')
        fim = corte or d
        ff('-i', bruto, '-af', f'atrim=0:{fim},afade=t=out:st={max(0, fim - 0.05)}:d=0.05,apad=pad_dur={pausa}', tmp / nome)
        d = dur(tmp / nome)
        f['ini'], f['fim'] = t, t + d - pausa
        t += d
        lista.append(f"file '{nome}'")
    (tmp / 'lista.txt').write_text('\n'.join(lista), encoding='utf-8')
    voz = pasta / 'narracao.wav'
    ff('-f', 'concat', '-i', tmp / 'lista.txt', '-c', 'copy', voz)
    return voz, t


def alinhar(f, ouvidas):
    alvo = f['legenda'].split()
    inicio, fim = f['ini'], f['fim']
    if fim - inicio < len(alvo) * .002:
        raise ValueError('Áudio curto demais em ' + f['id'])
    ouv = [w for w in ouvidas if inicio - .15 <= (w[1] + w[2]) / 2 <= fim + .15]
    marcas = {}
    m = difflib.SequenceMatcher(None, [norma(x) for x in alvo],
                               [norma(w[0]) for w in ouv], autojunk=False)
    for b in m.get_matching_blocks():
        for k in range(b.size):
            marcas[b.a + k] = ouv[b.b + k][1:]
    # Interpolar somente os espaços sem marcação, proporcionalmente às letras.
    tempos = [None] * len(alvo) + [fim]
    tempos[0] = inicio
    for i, (a, _) in marcas.items():
        tempos[i] = max(inicio, a)
    passo = .002  # apenas para desempatar marcas iguais no JSON em milissegundos
    anterior = 0
    for i, ponto in enumerate(tempos):
        if ponto is None:
            continue
        limite = fim - passo * (len(alvo) - i)
        tempos[i] = min(limite, max(ponto, tempos[anterior] + passo * (i - anterior)))
        if i > anterior + 1:
            pesos = list(map(len, alvo[anterior:i]))
            unidade = (tempos[i] - tempos[anterior]) / sum(pesos)
            for j in range(anterior + 1, i):
                tempos[j] = tempos[j-1] + unidade * pesos[j-anterior-1]
        anterior = i
    ps = []
    for i, p in enumerate(alvo):
        a, b = tempos[i:i+2]
        if i in marcas and (i + 1 in marcas or i == len(alvo)-1) and a + .001 <= marcas[i][1] <= b:
            b = marcas[i][1]
        ps.append({'p': p, 'ini': round(a, 3), 'fim': round(b, 3)})
    return ps, len(marcas) / len(alvo)


def executar(o):
    falas = json.loads(ler(o.falas))
    if not falas or not isinstance(falas, list) or not 0 <= o.fim < math.inf:
        raise ValueError('Confira a lista de falas e --fim.')
    ids = set()
    for f in falas:
        nome = f['id']
        if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_-]*', nome) or nome in ids or nome == 'narracao':
            raise ValueError(f'ID inválido, repetido ou reservado: {nome}')
        ids.add(nome)
        if not f['legenda'].strip() or not (o.wavs / (nome + '.wav')).is_file():
            raise ValueError(f'Falta legenda ou arquivo {nome}.wav em {o.wavs}.')
    ouvidas, antes = [], {}
    if o.palavras:
        ouvidas = list(palavras(json.loads(ler(o.palavras))))
        if not ouvidas or any(a[1] > b[1] for a, b in zip(ouvidas, ouvidas[1:])):
            raise ValueError('Forneça palavras em ordem cronológica na narração inteira.')
    elif o.sem_ouvir:
        antes = {f['id']: f for f in json.loads(ler(o.saida))['falas']}

    voz, t = juntar(falas, o.wavs, o.ritmo)
    if not (o.palavras or o.estimar or o.sem_ouvir):
        ouvidas = transcrever(voz)
        if not ouvidas:
            raise ValueError('Whisper não encontrou palavras. Confira o áudio ou use --estimar.')
    novas, fracas = [], []
    for f in falas:
        if o.sem_ouvir:
            v = antes[f['id']]
            if [w['p'] for w in v['palavras']] != f['legenda'].split():
                raise ValueError('O texto mudou em ' + f['id'])
            dt = f['ini'] - v['ini']
            ps = [{'p': w['p'], 'ini': round(w['ini'] + dt, 3),
                   'fim': round(min(w['fim'] + dt, f['fim']), 3)} for w in v['palavras']]
            ps[-1]['fim'] = round(f['fim'], 3)
        else:
            ps, taxa = alinhar(f, ouvidas)
            if ouvidas and taxa < .8:
                fracas.append(f['id'])
        if any(w['fim'] <= w['ini'] for w in ps):
            raise ValueError('Corte ou marcação inválida em ' + f['id'])
        novas.append({'id': f['id'], 'ini': round(f['ini'], 3), 'fim': round(f['fim'], 3), 'palavras': ps})
    total = round(t + o.fim, 3)
    o.saida.parent.mkdir(exist_ok=True, parents=True)
    o.saida.write_text(json.dumps({'duracao': total, 'falas': novas}, ensure_ascii=False, indent=1) + '\n',
                       encoding='utf-8')
    print(f'{len(novas)} falas, {total:.3f} s. Narração em {voz}')
    if fracas:
        print('Confira o alinhamento (menos de 80% das palavras reconhecidas):', ', '.join(fracas))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('falas', type=Path)
    cli.add_argument('wavs', type=Path)
    cli.add_argument('saida', type=Path)
    cli.add_argument('--ritmo', type=float, default=1.08)
    cli.add_argument('--fim', type=float, default=0.5, help='respiro final em segundos')
    modo = cli.add_mutually_exclusive_group()
    modo.add_argument('--palavras', type=Path, help='JSON com palavras e tempos da narração completa')
    modo.add_argument('--estimar', action='store_true', help='distribui pelo tamanho das palavras, sem IA')
    modo.add_argument('--sem-ouvir', action='store_true', help='reutiliza os tempos anteriores após mudar cortes ou pausas')
    cli.epilog = 'Sem opção de modo, usa faster-whisper local, sem baixar modelos.'
    try:
        executar(cli.parse_args())
    except (ValueError, KeyError, OSError, wave.Error, subprocess.CalledProcessError) as erro:
        cli.error(str(erro))
