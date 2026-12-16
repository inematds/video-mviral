"""Confere se os links publicados respondem. Uso: confere_links.py <url> [<url>...]"""
import sys
import urllib.request

for u in sys.argv[1:]:
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Range': 'bytes=0-99'}), timeout=30)
        print(r.status, r.headers.get('content-type'), r.headers.get('content-range'), u)
    except Exception as e:
        print('ERRO', e, u)
