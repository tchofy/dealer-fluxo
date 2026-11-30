#!/usr/bin/env python3
"""
Animações dos [?] das configurações e da configuração inicial: extensao/ajuda/<nome>.gif, gravadas no portal de
verdade com o Dealer/Fluxo, os dados pessoais trocados por dados de demonstração o tempo todo
(loja_comum.ANONIMIZAR_SEMPRE) e cada uma recortada só na parte que interessa (a barra, a busca, o aviso).

    DN_URL=https://<empresa>.dealernetworkflow.com.br/ DN_USUARIO=seu.usuario DN_SENHA='...' python3 testes/gifs_ajuda.py
    ... python3 testes/gifs_ajuda.py barra busca-menu      # só algumas

Como os testes, só abre telas e menus: os avisos e as listas grandes são criados só na cópia da página deste
navegador, e a lista de Pessoas não é consultada (o indicador de carregamento aparece recortado só na barra).
No fim confere o texto das páginas (loja_comum.CONFERIR) e, com o tesseract, um quadro de cada GIF por OCR.
A extensão lê os GIFs do pacote (background.js) quando alguém abre um [?]; o build copia extensao/ajuda/.
"""
import os, shutil, subprocess, sys, tempfile, types
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import testar
import video_loja as V
from loja_comum import ANONIMIZAR_SEMPRE, CAMADAS, CONFERIR, PROCURAR
from nucleo import Portal
from playwright.sync_api import sync_playwright

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DESTINO = os.path.join(RAIZ, "extensao", "ajuda")
ICONE = os.path.join(RAIZ, "extensao", "icones", "original.png")
ACHADOS = []


def montar_gif(g, nome, caixa, largura=None):
    """Junta os quadros gravados num GIF recortado em caixa = (x, y, w, h), em px da página."""
    q = g.quadros
    if not q:
        raise SystemExit(f"{nome}: nenhum quadro gravado")
    pasta = tempfile.mkdtemp(prefix="dealerfluxo-gif-")
    lista = os.path.join(pasta, "lista.txt")
    with open(lista, "w") as f:
        for i, (arq, t) in enumerate(q):
            prox = q[i + 1][1] if i + 1 < len(q) else g.fim
            f.write(f"file '{arq}'\nduration {max(0.001, prox - t):.4f}\n")
        f.write(f"file '{q[-1][0]}'\n")
    from PIL import Image
    with Image.open(q[0][0]) as im:
        lq, aq = im.size                       # tamanho real dos quadros (o screencast pode reduzir)
    k = lq / V.LARGURA
    x, y = int(round(caixa[0] * k)), int(round(caixa[1] * k))
    w, h = min(lq - x, int(round(caixa[2] * k))), min(aq - y, int(round(caixa[3] * k)))
    w, h = w - w % 2, h - h % 2
    largura = largura or int(caixa[2])
    os.makedirs(DESTINO, exist_ok=True)
    destino = os.path.join(DESTINO, f"{nome}.gif")
    filtro = (f"crop={w}:{h}:{x}:{y},fps=12,scale={largura}:-1:flags=lanczos,split[a][b];"
              "[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista,
                    "-filter_complex", filtro, "-loop", "0", destino], check=True)
    shutil.rmtree(pasta, ignore_errors=True)
    print(f"{os.path.relpath(destino, RAIZ)}: {os.path.getsize(destino) // 1024} KB, {g.fim - q[0][1]:.1f}s")
    return destino


def ocr(gif, nome):
    if not shutil.which("tesseract"):
        return
    pasta = tempfile.mkdtemp(prefix="dealerfluxo-ocr-")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", gif, "-vf", "fps=1,scale=iw*2:-1", os.path.join(pasta, "%03d.png")], check=True)
    for arq in sorted(os.listdir(pasta)):
        texto = subprocess.run(["tesseract", os.path.join(pasta, arq), "-", "-l", "por+eng"], capture_output=True, text=True,
                               env={**os.environ, "OMP_THREAD_LIMIT": "1"}).stdout.upper()
        achou = [x for x in PROCURAR if x in texto]
        if achou:
            ACHADOS.append((f"{nome} {arq} (OCR)", achou))
    shutil.rmtree(pasta, ignore_errors=True)


class Clipe:
    """Prepara o portal (anonimizado, com o cursor desenhado), grava e monta o GIF."""

    def __init__(self, p, config=None):
        self.p = p
        # Sem o aviso de fluxos (quem já usava fica com ele ligado), a não ser no clipe dele
        p.preparar({"fluxos": {"ativo": False}, **(config or {})})
        p.js("() => " + ANONIMIZAR_SEMPRE)
        with open(ICONE, "rb") as f:
            import base64
            p.js(CAMADAS, ["data:image/png;base64," + base64.b64encode(f.read()).decode()])
        self.g = V.Gravador(p.page)
        self.r = V.Roteiro(p, self.g)
        self.r.js("() => window.__camadas.cursorVisivel(true)")

    def gravar(self):
        self.r.mover(self.r.pos[0] + 1, self.r.pos[1], 0.05)
        self.g.comecar()

    def fim(self, nome, caixa, largura=None):
        self.r.esperar(900)
        self.g.parar()
        sobrou = self.p.js(CONFERIR)
        if sobrou:
            ACHADOS.append((nome, sobrou))
        gif = montar_gif(self.g, nome, caixa, largura)
        ocr(gif, nome)
        self.p.js("() => oW5Portal.closeAllWindows()")


def caixa_de(p, seletor, margem=12, frame=None):
    """Caixa (x, y, w, h) de um elemento na página (ou numa tela: frame = id da janela), com margem, dentro da tela."""
    b = p.js(f"""() => {{ const doc = {f"document.querySelector('#{frame} iframe').contentDocument" if frame else "document"};
        const el = doc.querySelector({seletor!r}); if (!el) return null;
        const r = el.getBoundingClientRect(); let x = r.left, y = r.top;
        {f"const f = document.querySelector('#{frame} iframe').getBoundingClientRect(); x += f.left; y += f.top;" if frame else ""}
        return [x, y, r.width, r.height]; }}""")
    if not b:
        raise SystemExit(f"{seletor} não está na tela")
    x, y = max(0, b[0] - margem), max(0, b[1] - margem)
    w, h = min(V.LARGURA - x, b[2] + 2 * margem), min(V.ALTURA - y, b[3] + 2 * margem)
    return x, y, w, h


def barra(p):
    c = Clipe(p)
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    c.gravar()
    r = c.r
    r.clicar(p.botao(a), depois=900)
    r.clicar(p.botao(b), depois=900)
    r.teclas("Alt+Shift+KeyD", ["Alt", "Shift", "D"], "duplicar", depois=1500)
    copia = p.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
    r.clicar(p.botao(copia), depois=900, botao="middle")
    r.teclas("Alt+KeyQ", ["Alt", "Q"], "janela da esquerda", depois=900)
    altura = p.js("() => oW5Portal.statusbar.getEl().getHeight()")
    c.fim("barra", (0, V.ALTURA - altura - 46, 600, altura + 46))


def indicador(p):
    c = Clipe(p, {"avisarAposSegundos": 1})
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    p.botao(a).click()
    p.esperar(500)
    c.gravar()
    p.latencia(2500)
    try:
        c.r.clicar(p.tela(a).locator("#IMGREFRESH"), depois=900)
        c.r.teclas("Alt+KeyE", ["Alt", "E"], "outra janela", depois=4500)
    finally:
        p.latencia(0)
    altura = p.js("() => oW5Portal.statusbar.getEl().getHeight()")
    c.fim("indicador", (0, V.ALTURA - altura - 4, 520, altura + 4))


def busca_menu(p):
    c = Clipe(p)
    c.gravar()
    c.r.teclas("Alt+KeyM", ["Alt", "M"], "buscar tela", depois=700)
    campo = p.page.locator("#dbtBuscaMenu input")
    for letra in "nota fisc":
        campo.press(letra)
        c.r.esperar(110)
    c.r.esperar(1400)
    caixa = caixa_de(p, "#dbtBuscaMenu", 16)
    c.r.teclas("ArrowDown", ["↓"], depois=500)
    c.r.teclas("Escape", ["Esc"], depois=400)
    c.fim("busca-menu", caixa)


def busca_listas(p):
    c = Clipe(p)
    a = p.abrir_pessoas()
    p.esperar(800)
    opcoes = ["", "Aceita Venda Direta", "Bloqueia Faturamento", "Calcula ICMS ST", "Emite Nota Fiscal Eletrônica",
              "Habilita Integração", "Nota Fiscal de Serviço", "Permite Desconto"] + [f"Parâmetro {i}" for i in range(30)]
    p.page.evaluate("""([id, opcoes]) => { const doc = document.querySelector('#' + id + ' iframe').contentDocument;
        const s = doc.createElement('select'); s.id = 'dnfDemoLista'; opcoes.forEach((t, i) => s.add(new Option(t, String(i))));
        const caixa = doc.createElement('div'); caixa.style.cssText = 'position:fixed;left:24px;top:40px;z-index:99999';
        caixa.appendChild(s); doc.body.appendChild(caixa); }""", [a, opcoes])
    frame = p.page.frame_locator(f"#{a} iframe")
    caixa = caixa_de(p, "#dnfDemoLista", 0, a)
    c.gravar()
    c.r.clicar(frame.locator("#dnfDemoLista"), depois=700)
    c.r.teclas("Alt+KeyF", ["Alt", "F"], "buscar na lista", depois=500)
    campo = frame.locator("#dnf-busca input")
    for letra in "nota fiscl":
        campo.press(letra)
        c.r.esperar(120)
    c.r.esperar(1300)
    painel = caixa_de(p, "#dnf-busca", 0, a)
    c.r.teclas("Enter", ["Enter"], depois=1200)
    x, y = min(caixa[0], painel[0]) - 12, min(caixa[1], painel[1]) - 12
    w = max(caixa[0] + caixa[2], painel[0] + painel[2]) - x + 12
    h = max(caixa[1] + caixa[3], painel[1] + painel[3]) - y + 12
    c.fim("busca-listas", (max(0, x), max(0, y), w, h))


def avisos_tela(p):
    c = Clipe(p, {"avisosTelaSegundos": 3})
    a = p.abrir_pessoas()
    p.esperar(1200)
    p.page.mouse.move(5, 300)
    caixa = p.js(f"""() => {{ const r = document.querySelector('#{a}').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }}""")
    c.gravar()
    p.page.evaluate("""(id) => { const doc = document.querySelector('#' + id + ' iframe').contentDocument;
        doc.getElementById('gxErrorViewer').innerHTML = '<div>Atenção!! Informe o CPF ou o CNPJ antes de continuar.</div>'; }""", a)
    c.r.esperar(5200)
    c.r.clicar(p.page.frame_locator(f"#{a} iframe").locator("#dnf-aviso-pilula"), depois=1500)
    c.fim("avisos-tela", (max(0, caixa[0]), max(0, caixa[1]), min(V.LARGURA - max(0, caixa[0]), caixa[2]), min(400, caixa[3])), 760)


def fluxos(p):
    p.preparar({"fluxos": {"ativo": True, "notificarAoAbrir": False}})
    c = Clipe(p, {"fluxos": {"ativo": True, "notificarAoAbrir": True, "tempoNotificacao": 6}})
    c.gravar()
    p.esperar_js("() => !!document.querySelector('.barraTarefasNotificacao.visivel')", 45000, "o aviso de fluxos não apareceu")
    c.r.esperar(2200)
    caixa = caixa_de(p, ".barraTarefasNotificacao", 10)
    alto = p.js("() => document.querySelector('#barraTarefasBotaoFluxos').getBoundingClientRect().top")
    c.r.esperar(4500)
    c.fim("fluxos", (caixa[0], max(0, alto - 6), caixa[2], caixa[1] + caixa[3] - alto + 6))


CLIPES = {"barra": barra, "indicador": indicador, "busca-menu": busca_menu, "busca-listas": busca_listas,
          "avisos-tela": avisos_tela, "fluxos": fluxos}


if __name__ == "__main__":
    nomes = sys.argv[1:] or list(CLIPES)
    args = types.SimpleNamespace(url=os.environ["DN_URL"], extensao=False, navegador="chromium", mostrar=False)
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=testar.executavel_chromium())
        pg = b.new_context(viewport={"width": V.LARGURA, "height": V.ALTURA}, device_scale_factor=V.ESCALA).new_page()
        p = Portal(pg, args)
        p.login(os.environ["DN_USUARIO"], os.environ["DN_SENHA"])
        for nome in nomes:
            CLIPES[nome](p)
        b.close()
    shutil.rmtree(V.QUADROS, ignore_errors=True)
    print("ACHADOS (dados que sobraram):", ACHADOS or "nenhum")
