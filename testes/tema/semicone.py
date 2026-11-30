#!/usr/bin/env python3
"""
Etapa de teste: imagens sem ícone relatadas pelo Dealer/Fluxo (Cloudflare D1) que esta cópia da biblioteca
ainda não resolve.

    python3 testes/tema/semicone.py                  # todas as versões do tema relatadas
    python3 testes/tema/semicone.py --json saida.json

1. Baixa os relatos com o relatorio.py do dealer-fluxo-ping (`--semicone`, só leitura; usa o wrangler já logado).
   O relatório pode estar desatualizado: os relatos vêm de versões antigas do tema.
2. Carrega o Dealer/Tema atual (src/tema/) num Chromium sem rede (página falsa no domínio do portal) e pergunta a
   `DealerTema.aindaSemIcone(arquivo)` para cada imagem.
3. Lista o que ainda falta e o que já foi resolvido. Sai com 0 sempre; o que falta é para perguntar ao usuário
   se quer gerar os ícones (o script não gera nada sozinho).
"""
import argparse, collections, json, os, subprocess, sys, tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, '..', '..')
LIB = os.path.join(RAIZ, 'src', 'tema')   # pasta de fragmentos (ou um dealer-tema.js já juntado)
sys.path.insert(0, os.path.join(RAIZ, 'extensao'))
from build import ler_tema   # noqa: E402
RELATORIO = os.path.join(RAIZ, 'servidor', 'relatorio.py')
PAGINA = os.environ.get('DN_URL', 'https://portal.dealernetworkflow.com.br/').rstrip('/') + '/__dealer_tema_teste__.html'


def baixar(relatorio):
    with tempfile.TemporaryDirectory() as d:
        arq = os.path.join(d, 'semicone.json')
        r = subprocess.run([sys.executable, relatorio, '--semicone', '--sem-conferir', '--json', arq],
                           cwd=os.path.dirname(relatorio), capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(arq):
            sys.exit(f'relatorio.py falhou:\n{r.stderr or r.stdout}')
        return json.load(open(arq, encoding='utf-8'))['semicone']


def juntar(itens):
    """Junta os relatos da mesma imagem (várias versões do tema) numa linha só."""
    por = {}
    for i in itens:
        k = i['arquivo'].lower()
        a = por.setdefault(k, {'arquivo': i['arquivo'], 'relatos': 0, 'telas': set(), 'dicas': set(),
                               'situacoes': set(), 'versoes': set(), 'ultimo_dia': ''})
        a['relatos'] += i['relatos']
        a['telas'].add(i['tela']); a['situacoes'].add(i['situacao']); a['versoes'].add(i['versao_tema'])
        if i.get('dica'): a['dicas'].add(i['dica'])
        a['ultimo_dia'] = max(a['ultimo_dia'], i['ultimo_dia'] or '')
    return list(por.values())


def conferir(nomes, lib):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/sbin/chromium'))
        try:
            pg = b.new_page()
            pg.route('**/*', lambda r: r.fulfill(status=200, content_type='text/html',
                                                 body='<!doctype html><html><head></head><body></body></html>')
                     if r.request.url == PAGINA else r.abort())
            pg.add_init_script(script=ler_tema(lib))
            pg.goto(PAGINA)
            pg.wait_for_function('() => window.DealerTema && DealerTema.aindaSemIcone')
            versao = pg.evaluate('() => DealerTema.versao')
            falta = pg.evaluate('ns => ns.map(n => DealerTema.aindaSemIcone(n))', nomes)
        finally:
            b.close()
    return versao, dict(zip(nomes, falta))


def main():
    ap = argparse.ArgumentParser(description='Imagens sem ícone relatadas que a biblioteca atual ainda não resolve')
    ap.add_argument('--relatorio', default=RELATORIO, help='caminho do relatorio.py (dealer-fluxo-ping)')
    ap.add_argument('--lib', default=LIB, help='biblioteca a conferir (padrão: a desta pasta)')
    ap.add_argument('--json', metavar='ARQUIVO', help='grava o resultado em JSON')
    a = ap.parse_args()

    itens = juntar(baixar(a.relatorio))
    if not itens:
        print('Nenhum relato de imagem sem ícone.')
        return
    versao, falta = conferir([i['arquivo'] for i in itens], a.lib)
    pendentes = sorted((i for i in itens if falta[i['arquivo']]), key=lambda i: (-i['relatos'], i['arquivo'].lower()))
    resolvidas = sorted((i for i in itens if not falta[i['arquivo']]), key=lambda i: i['arquivo'].lower())

    print(f'Biblioteca {versao}: {len(itens)} imagens relatadas, {len(pendentes)} ainda sem ícone, '
          f'{len(resolvidas)} já resolvidas.')
    if pendentes:
        print(f"\n  {'relatos':>7}  {'arquivo':<30}{'tela(s)':<30}{'situação':<17}dica")
        for i in pendentes:
            print(f"  {i['relatos']:>7}  {i['arquivo'][:29]:<30}{', '.join(sorted(i['telas']))[:29]:<30}"
                  f"{', '.join(sorted(i['situacoes'])):<17}{' / '.join(sorted(i['dicas']))}")
    if resolvidas:
        print('\n  Já resolvidas nesta versão (relatos antigos): ' + ', '.join(i['arquivo'] for i in resolvidas))
    if a.json:
        conv = lambda l: [{k: sorted(v) if isinstance(v, set) else v for k, v in i.items()} for i in l]
        with open(a.json, 'w', encoding='utf-8') as f:
            json.dump({'versao': versao, 'pendentes': conv(pendentes), 'resolvidas': conv(resolvidas)}, f,
                      ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
