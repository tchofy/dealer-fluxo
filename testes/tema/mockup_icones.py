#!/usr/bin/env python3
"""
Folha de conferência dos ícones: cada imagem original do site ao lado do ícone que o Dealer/Tema põe no lugar
(tema GitHub Light), com o nome do arquivo e o tamanho embaixo. Serve para ver de relance se o ícone combina e
se a escala está certa (o quadro tracejado é o tamanho da imagem original).

    python3 testes/tema/mockup_icones.py            # gera privado/imagens/icones-mockup.png
    python3 testes/tema/mockup_icones.py --baixar   # baixa de novo as originais que faltavam no cache
    python3 testes/tema/mockup_icones.py --novos    # folha nova só com o que mudou desde a última folha de novidades

Roda sozinho (hook do Claude Code) sempre que src/tema/ muda nas tabelas de ícones; ver README.
- As regras vêm de BOTOES e IMG_ICONES da biblioteca (lidas do código-fonte).
- As originais são baixadas uma vez do portal (só GET de imagens públicas em Resources/, sem login) e ficam em
  testes/tema/.cache/originais. As que não existem em nenhuma pasta conhecida ficam listadas no fim da folha.
- O tema roda num Chromium sem rede (página falsa no domínio do portal), igual ao semicone.py.
"""
import argparse, urllib.error, base64, concurrent.futures as cf, hashlib, html, json, os, re, sys, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, '..', '..')
LIB = os.path.join(RAIZ, 'src', 'tema')   # pasta de fragmentos (ou um dealer-tema.js já juntado)
sys.path.insert(0, os.path.join(RAIZ, 'extensao'))
from build import ler_tema   # noqa: E402
SAIDA = os.path.join(RAIZ, 'privado', 'imagens', 'icones-mockup.png')
CACHE = os.path.join(AQUI, '.cache', 'originais')
INDICE = os.path.join(CACHE, 'indice.json')
# Endereço do portal: a variável DN_URL (ex. https://<empresa>.dealernetworkflow.com.br/), como em testes/testar.py.
# Sem ela, um endereço genérico (serve para as páginas falsas, sem rede; não para abrir o portal de verdade).
BASE = os.environ.get('DN_URL', 'https://portal.dealernetworkflow.com.br/').rstrip('/') + '/'
PAGINA = BASE + '__dealer_tema_mockup__.html'
PASTAS = ['Resources/Portuguese/', 'Resources/', 'Resources/WorkWithPlusTheme/', 'Resources/Volks/']
EXTS = ['.png', '.gif', '.jpg']
MAX_LADO = 128
LIMITE = 0.8      # substituto com menos de 80% do tamanho visível da original é "pequeno"
# Mede, para cada ícone (IMG_ICONES; botões de texto ficam de fora), o tamanho visível da original (caixa dos pixels
# não transparentes) e o do substituto (desenho do SVG + traço, na escala em que aparece). Em px de CSS.
MEDIR = """() => { const out = [];
  for (const c of document.querySelectorAll('.c[data-tabela="IMG_ICONES"]')) {
    const im = c.querySelector('.q img'), svg = c.querySelector('.q .dt-img svg');
    if (!im || !svg) continue;
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
    const d = cx.getImageData(0, 0, cv.width, cv.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 40) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) continue;
    const escalaOrig = im.width / im.naturalWidth;
    const orig = Math.max(x1 - x0 + 1, y1 - y0 + 1) * escalaOrig;
    const bb = svg.getBBox(), lado = svg.getBoundingClientRect().width;
    const vb = (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || 24;
    const traco = parseFloat(svg.getAttribute('stroke-width')) || 2;
    const novo = (Math.max(bb.width, bb.height) + traco) / vb * lado;
    out.push({ chave: c.dataset.chave, orig: Math.round(orig), novo: Math.round(novo), svg: Math.round(lado),
               natural: Math.max(im.naturalWidth, im.naturalHeight), pequeno: novo < orig * %s && orig - novo >= 3 });
  } return out; }""" % LIMITE
FONTE = "'Atkinson Hyperlegible', 'Atkinson Hyperlegible Next', sans-serif"


def tabelas(fonte):
    """{'BOTOES': [chave...], 'IMG_ICONES': [...]} lidas do código da biblioteca."""
    out = {}
    for nome in ('BOTOES', 'IMG_ICONES'):
        i = fonte.index(f'const {nome} = {{')
        j = fonte.index('\n    };', i)
        out[nome] = re.findall(r"^\s+'?([\w.-]+)'?: \[", fonte[i:j], re.M)
    return out


def assinatura(fonte):
    """Hash só das partes que mudam a folha (ICONES, BOTOES, IMG_ICONES e o código de tamanho)."""
    partes = []
    for nome in ('ICONES', 'BOTOES', 'IMG_ICONES'):
        i = fonte.index(f'const {nome} = {{')
        partes.append(fonte[i:fonte.index('\n    };', i)])
    i = fonte.find('function trocarImagem')
    partes.append(fonte[i:i + 12000] if i >= 0 else '')
    return hashlib.sha256('\n'.join(partes).encode()).hexdigest()


def baixar_um(chave):
    for _ in range(3):                       # o portal às vezes demora: tenta de novo antes de dar como ausente
        r = baixar_tentativa(chave)
        if r[1] is False:                    # 404 em todas as pastas: não existe
            return chave, None
        if r[1] is not None:
            return r
    return chave, None


def baixar_tentativa(chave):
    req = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'dealer-tema-testes'}), timeout=20)
    for pasta in PASTAS:
        for ext in EXTS:
            try:
                with req(BASE + pasta + chave + ext) as r:
                    if r.status == 200 and r.headers.get_content_type().startswith('image/'):
                        dados = r.read()
                        arq = chave + ext
                        open(os.path.join(CACHE, arq), 'wb').write(dados)
                        return chave, {'arquivo': arq, 'url': pasta + chave + ext}
            except urllib.error.HTTPError:
                pass                             # 404: não está nesta pasta
            except Exception:
                return chave, None               # rede: tenta de novo
    return chave, False                      # não achou em nenhuma pasta


def originais(chaves, rebaixar):
    os.makedirs(CACHE, exist_ok=True)
    idx = json.load(open(INDICE)) if os.path.exists(INDICE) else {}
    faltam = [k for k in chaves if k not in idx or (rebaixar and idx[k] is None)
              or (idx.get(k) and not os.path.exists(os.path.join(CACHE, idx[k]['arquivo'])))]
    if faltam:
        print(f'baixando {len(faltam)} originais...', file=sys.stderr)
        with cf.ThreadPoolExecutor(3) as ex:
            for k, v in ex.map(baixar_um, faltam):
                idx[k] = v
        json.dump(idx, open(INDICE, 'w'), indent=0, sort_keys=True)
    return idx


def tamanho(caminho):
    from PIL import Image
    with Image.open(caminho) as im:
        return im.size


def definicoes(fonte):
    """{chave: texto} com o que define o visual de cada imagem: a regra inteira e o desenho do ícone que ela usa."""
    i = fonte.index('const ICONES = {')
    ics = dict(re.findall(r"^        (\w+): '(.*)',$", fonte[i:fonte.index('\n    };', i)], re.M))
    out = {}
    for nome in ('BOTOES', 'IMG_ICONES'):
        a = fonte.index(f'const {nome} = {{')
        for k, v in re.findall(r"^\s+'?([\w.-]+)'?: \[(.*)\],?(?:\s*//.*)?$", fonte[a:fonte.index('\n    };', a)], re.M):
            q = re.findall(r"'([^']*)'", v)
            ic = q[1] if nome == 'BOTOES' and len(q) > 1 else (q[0] if q else '')
            out[k] = nome + '|' + v + '|' + ics.get(ic, '')
    return out


BASE_NOVOS = os.path.join(AQUI, '.cache', 'base-icones.json')
# Cada folha de novidades é um arquivo novo (icones-novos-<data-hora>.png), só com o que mudou desde a anterior
PASTA_NOVOS = os.path.join(RAIZ, 'privado', 'imagens')


def pagina(itens, faltando, titulo=None):
    css = f"""body{{margin:0;padding:24px;background:#fff;color:#1f2328;font-family:{FONTE}}}
h1{{font-size:26px;margin:0 0 4px}} h2{{font-size:20px;margin:28px 0 10px;border-bottom:2px solid #d0d7de;padding-bottom:4px}}
.leg{{font-size:14px;color:#57606a;margin-bottom:8px}}
.g{{display:flex;flex-wrap:wrap;gap:16px}}
.c{{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:12px 14px 8px;border:1px solid #d8dee4;border-radius:8px;min-width:120px}}
.par{{display:flex;align-items:center;gap:28px;padding:4px 6px}}
.q{{outline:1px dashed #9aa4ad;outline-offset:1px;display:flex;align-items:center;justify-content:center}}
.n{{font-size:13px;margin-top:6px;font-weight:700;max-width:280px;overflow-wrap:anywhere;text-align:center}}
.t{{font-size:12px;color:#57606a}}
.f{{font-size:14px;line-height:1.5;max-width:1700px}}"""
    h = [f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>',
         f'<h1>{html.escape(titulo or "Dealer/Tema: ícones originais e substitutos")}</h1>',
         '<div class="leg">Em cada par: à esquerda a imagem original do site, à direita o que o tema põe no lugar (GitHub Light). '
         'O tracejado é o tamanho da imagem original; quando o substituto é maior, o quadro dele cresce.</div>']
    for titulo, lista in itens:
        h.append(f'<h2>{html.escape(titulo)} ({len(lista)})</h2><div class="g">')
        for it in lista:
            w, hh = it['tam']
            nota = ''
            if max(w, hh) > MAX_LADO:                # o site reduz por CSS; aqui as duas no mesmo tamanho reduzido
                f = MAX_LADO / max(w, hh); nota = f' (mostrada a {round(w * f)}×{round(hh * f)})'
                w, hh = round(w * f), round(hh * f)
            h.append(f'<div class="c" data-chave="{it["chave"]}" data-tabela="{it["tabela"]}"><div class="par">'
                     f'<div class="q" style="width:{w}px;height:{hh}px"><img src="data:{it["mime"]};base64,{it["b64"]}" width="{w}" height="{hh}"></div>'
                     f'<div class="q" style="min-width:{w}px;min-height:{hh}px"><input type="image" src="{html.escape(it["url"])}" width="{w}" height="{hh}" onclick="return false"></div>'
                     f'</div><div class="n">{html.escape(it["nome"])}</div><div class="t">{it["tam"][0]}×{it["tam"][1]}{nota} · {html.escape(it["icone"])}</div></div>')
        h.append('</div>')
    if faltando:
        h.append(f'<h2>Sem original no portal ({len(faltando)})</h2><div class="f">{html.escape(", ".join(faltando))}</div>')
    h.append('</body></html>')
    return ''.join(h)


def main():
    ap = argparse.ArgumentParser(description='Folha com as imagens originais e os ícones do Dealer/Tema lado a lado')
    ap.add_argument('--baixar', action='store_true', help='tenta de novo baixar as originais que não foram achadas')
    ap.add_argument('--saida', default=SAIDA)
    ap.add_argument('--so', metavar='CHAVES', help='só estas imagens (nomes separados por vírgula, sem extensão); '
                    'não mexe no hash nem no relatório de tamanhos')
    ap.add_argument('--titulo', help=argparse.SUPPRESS)
    ap.add_argument('--base', metavar='LIB', help='define a base da folha de novidades a partir de outra cópia da biblioteca')
    ap.add_argument('--marcar-visto', action='store_true', help='a versão atual vira a base: a folha de novidades zera')
    ap.add_argument('--se-mudou', action='store_true', help='só gera se os ícones mudaram desde a última folha')
    ap.add_argument('--novos', action='store_true', help='só a folha de novidades: um arquivo novo com o que mudou desde '
                    'a anterior (a base avança, então a próxima folha não repete estes)')
    a = ap.parse_args()

    fonte = ler_tema(LIB)
    if a.base or a.marcar_visto:
        os.makedirs(os.path.dirname(BASE_NOVOS), exist_ok=True)
        orig = ler_tema(a.base) if a.base else fonte
        ver = (re.search(r"const VERSAO = '([^']+)'", orig) or [None, '?'])[1]
        json.dump({'versao': ver, 'definicoes': definicoes(orig)}, open(BASE_NOVOS, 'w'), ensure_ascii=False)
        print(f'base da folha de novidades: versão {ver}')
    if a.novos:
        novidades(fonte)
        return
    marca = os.path.join(AQUI, '.cache', 'mockup.hash')
    sig = assinatura(fonte)
    if a.se_mudou and os.path.exists(marca) and os.path.exists(a.saida) and open(marca).read() == sig:
        print('ícones sem mudança; folha já atualizada')
        return

    tab = tabelas(fonte)
    so = {x.strip().lower() for x in a.so.split(',')} if a.so else None
    if so:
        tab = {n: [k for k in l if k in so] for n, l in tab.items()}
    idx = originais(tab['BOTOES'] + tab['IMG_ICONES'], a.baixar)
    icone_de, caixa = {}, set()
    for k, v in re.findall(r"^\s+'?([\w.-]+)'?: \[([^\n]*)\],?(?:[ \t]*//[^\n]*)?$", fonte, re.M):
        m = re.findall(r"'([^']*)'", v)
        icone_de.setdefault(k, m)
        if 'caixa: true' in v: caixa.add(k)
    itens, faltando, arquivos = [], [], {}
    for titulo, nome in (('Botões de texto', 'BOTOES'), ('Ícones', 'IMG_ICONES')):
        lista = []
        for k in sorted(set(tab[nome])):
            if so and k not in so:
                continue
            o = idx.get(k)
            if not o:
                faltando.append(k)
                continue
            cam = os.path.join(CACHE, o['arquivo'])
            dados = open(cam, 'rb').read()
            mime = 'image/gif' if cam.endswith('.gif') else 'image/jpeg' if cam.endswith('.jpg') else 'image/png'
            arquivos[o['url'].lower()] = (dados, mime)
            q = icone_de.get(k, [])
            ic = (q[1] if nome == 'BOTOES' and len(q) > 1 else q[0] if q else '') or '—'
            lista.append({'nome': o['url'].split('/')[-1], 'url': o['url'], 'tam': tamanho(cam), 'b64': base64.b64encode(dados).decode(),
                          'mime': mime, 'icone': ic, 'chave': k, 'tabela': 'CAIXA' if k in caixa else nome})
        itens.append((titulo, lista))
    doc = pagina(itens, sorted(faltando), a.titulo)

    from playwright.sync_api import sync_playwright
    def rota(r):
        u = r.request.url
        if u == PAGINA:
            return r.fulfill(status=200, content_type='text/html; charset=utf-8', body=doc)
        x = arquivos.get(u[len(BASE):].split('?')[0].lower()) if u.startswith(BASE) else None
        return r.fulfill(status=200, content_type=x[1], body=x[0]) if x else r.abort()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/sbin/chromium'))
        try:
            pg = b.new_page(viewport={'width': 1800, 'height': 1000}, device_scale_factor=1.5)
            pg.route('**/*', rota)
            pg.add_init_script(script="try{localStorage.setItem('DealerTema.config',JSON.stringify({tema:'github-light',imagens:true}))}catch(e){}")
            pg.add_init_script(script=fonte)
            pg.goto(PAGINA)
            pg.wait_for_function('() => window.DealerTema')
            pg.wait_for_timeout(2500)
            pg.evaluate('document.fonts.ready')
            pg.screenshot(path=a.saida, full_page=True)
            # sobreposição: o substituto (proxy do tema) tem de caber no quadro dele, e os quadros do par não se cruzam
            sobre = pg.evaluate("""() => { const r = e => e.getBoundingClientRect(), out = [];
                const dentro = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
                for (const c of document.querySelectorAll('.c')) {
                    const [q1, q2] = c.querySelectorAll('.q'), px = q2 && q2.querySelector('.dt-img');
                    const a = r(q1), b = r(q2);
                    if ((px && !dentro(r(px), b)) || a.right > b.left) out.push(c.querySelector('.n').textContent);
                } return out; }""")
            tamanhos = pg.evaluate(MEDIR)
            sem = pg.evaluate("() => [...document.querySelectorAll('.q > input')].filter(e => !e.hasAttribute('data-dt-oculto')).length")
        finally:
            b.close()
    if so:
        print(f'{a.saida}: {sum(len(l) for _, l in itens)} pares (filtrado)')
        return
    open(marca, 'w').write(sig)
    json.dump(tamanhos, open(os.path.join(AQUI, '.cache', 'tamanhos.json'), 'w'), indent=0, ensure_ascii=False)
    pequenos = [t for t in tamanhos if t['pequeno']]
    print(f'tamanho: {len(pequenos)} ícones visivelmente menores que a original (< {LIMITE:.0%})'
          + (': ' + ', '.join(f"{t['chave']} {t['novo']}/{t['orig']}px" for t in pequenos) if pequenos else ''))
    total = sum(len(l) for _, l in itens)
    print(f'{a.saida}: {total} pares, {len(faltando)} sem original no portal' + (f', {sem} não trocados pelo tema' if sem else ''))
    if sobre:
        print(f'ATENÇÃO: {len(sobre)} pares se sobrepõem: ' + ', '.join(sobre))


def novidades(fonte):
    """Folha só com o que mudou desde a base (regra nova, regra alterada ou desenho do ícone alterado), num arquivo
    novo a cada vez. Depois a base avança para a versão atual: cada folha mostra uma leva só."""
    if not os.path.exists(BASE_NOVOS):
        print('sem base para a folha de novidades (use --base LIB ou --marcar-visto)')
        return
    base = json.load(open(BASE_NOVOS))
    atual = definicoes(fonte)
    novos = sorted(k for k, v in atual.items() if base['definicoes'].get(k) != v)
    if not novos:
        print(f'nada novo desde a última folha de novidades ({base["versao"]})')
        return
    import datetime, subprocess
    agora = datetime.datetime.now()
    saida = os.path.join(PASTA_NOVOS, f'icones-novos-{agora:%Y-%m-%d-%H%M%S}.png')
    subprocess.run([sys.executable, os.path.abspath(__file__), '--so', ','.join(novos), '--saida', saida,
                    '--titulo', f'Dealer/Tema: ícones novos ou alterados ({len(novos)}), {agora:%d/%m/%Y %H:%M}'], check=True)
    ver = (re.search(r"const VERSAO = '([^']+)'", fonte) or [None, '?'])[1]
    json.dump({'versao': f'{ver}, {agora:%d/%m/%Y %H:%M}', 'definicoes': atual}, open(BASE_NOVOS, 'w'), ensure_ascii=False)
    print(f'{os.path.relpath(saida, RAIZ)}: {len(novos)} novos ou alterados: {", ".join(novos)}')


if __name__ == '__main__':
    main()
