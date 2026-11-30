"""Base dos testes do Dealer/Fluxo: constantes, login, a classe Portal (ações de usuário) e o registro dos testes."""
import json
import os
import re
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, os.path.join(RAIZ, "extensao"))
import build   # noqa: E402  (ler_codigo: o mesmo código que vai para a extensão)
SORTABLE = os.path.join(RAIZ, "extensao", "vendor", "Sortable.min.js")
# Versão de teste da extensão: igual à normal, mas já com permissão para todos os sites (os testes não
# conseguem clicar no pedido de permissão do navegador)
EXTENSAO = {"chromium": os.path.join(RAIZ, "extensao", "build", "chrome-teste"),
            "firefox": os.path.join(RAIZ, "extensao", "build", "firefox-teste")}
PORTA_RDP = 6111
PREFS_FIREFOX = {
    "devtools.debugger.remote-enabled": True,      # para instalar a extensão e falar com o fundo dela
    "devtools.debugger.prompt-connection": False,
    "devtools.chrome.enabled": True,
}
PORTA_PROXY = 8765
PORTA_TELEMETRIA = 8766          # a build de teste da extensão manda a telemetria para cá (nunca para o servidor real)
HOST_PROXY = "dealer-teste.localhost"
CHAVE_CONFIG = "DealerBarraDeTarefas.config"

# Erros do próprio portal que aparecem mesmo sem o Dealer/Fluxo (não contam como falha)
RUIDO_DO_PORTAL = ["reading 'clientHeight'", 'access property "clientHeight"', "Missing required parameters: sitekey"]  # (Chromium, Firefox, reCAPTCHA do login)

# Registra avisos de fluxo e erros desde o começo de cada carregamento da página
SCRIPT_INICIAL = """
if (window.top === window) {
    window.__avisos = [];
    new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => {
        if (n.classList && n.classList.contains('barraTarefasNotificacao')) {
            const t = n.querySelector('strong');
            window.__avisos.push(t ? t.textContent.trim() : '?');
        }
    }))).observe(document, { childList: true, subtree: true });
}
"""


class Falha(Exception):
    pass


# Captcha da tela de login. O DealerNet tem dois, os dois escondidos normalmente; depois de tentativas erradas (ou
# muitos logins seguidos) o servidor mostra um deles por um tempo:
# - imagem com texto (Captcha/jcap.js): tabela #TABLECAPTCHA (style display:none) com #captchaImage e o campo #_cfield;
# - Google reCAPTCHA (gpxReCAPTCHA): #GPXRECAPTCHAContainer > #GPXRECAPTCHAContainerUC, vazio até o servidor
#   ligar GPXRECAPTCHA_Visible e passar a chave do site; aí ganha o iframe do Google.
# Um robô não resolve nenhum dos dois: com captcha na tela o login não é enviado (cada envio errado piora).
CAPTCHA_JS = """() => { const visivel = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'
      && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0;
  const itens = [];
  if (visivel(document.getElementById('TABLECAPTCHA')) || visivel(document.getElementById('_cfield'))) itens.push('imagem (#TABLECAPTCHA)');
  const rc = document.querySelectorAll('#GPXRECAPTCHAContainer iframe, iframe[src*="recaptcha" i][title], .g-recaptcha');
  if ([...rc].some(visivel)) itens.push('reCAPTCHA do Google (#GPXRECAPTCHAContainer)');
  return itens.join(' e '); }"""


def captcha_na_tela(pg):
    """'' sem captcha; senão, qual (imagem e/ou reCAPTCHA)."""
    try:
        return pg.evaluate(CAPTCHA_JS)
    except Exception:
        return ""


def falhar_por_captcha(pg, quando):
    qual = captcha_na_tela(pg)
    if qual:
        raise SystemExit(f"O login pede captcha ({qual}) {quando}: o portal bloqueia esta conta por um tempo depois de "
                         "tentativas erradas ou muitos logins seguidos. Entre uma vez à mão no navegador (resolvendo o "
                         "captcha) ou espere e rode de novo. Nada foi enviado com o captcha na tela.")


def fazer_login(pg, base, usuario, senha):
    """Login preenchendo um campo de cada vez. Só envia se os dois campos estiverem certos: a página move o
    foco enquanto carrega (no Firefox a senha chegou a cair no campo do usuário) e cada envio errado conta
    como tentativa de senha errada na conta."""
    pg.goto(base.rstrip("/") + "/LoginAux.aspx?Windows")
    campo_usuario = pg.locator("#vUSUARIO_IDENTIFICADORALTERNATIVO")
    campo_senha = pg.locator("#vUSUARIOSENHA_SENHA")
    pg.wait_for_load_state("load")
    pg.wait_for_timeout(1000)
    for _ in range(3):
        campo_usuario.fill(usuario)
        campo_usuario.press("Tab")  # o portal passa o usuário para maiúsculas ao sair do campo
        pg.wait_for_timeout(500)
        campo_senha.fill(senha)
        pg.wait_for_timeout(300)
        if campo_usuario.input_value().lower() == usuario.lower() and campo_senha.input_value() == senha:
            break
    else:
        raise SystemExit("Não consegui preencher o login com segurança (nada foi enviado)")
    pg.wait_for_timeout(1000)                   # sair do campo do usuário consulta o servidor, que pode ligar o captcha
    falhar_por_captcha(pg, "antes de entrar")
    pg.get_by_role("button", name="Submit").click()
    try:
        pg.wait_for_url("**/Portal/default.html*", timeout=30000)
    except Exception:
        falhar_por_captcha(pg, "depois de enviar o login")
        raise SystemExit("Login falhou (usuário/senha?)")
    esperar_portal(pg)


PORTAL_PRONTO = "() => !!(window.oW5Portal && oW5Portal.statusbar && oW5Portal.statusbar.rendered)"


def esperar_portal(pg, timeout=30000):
    """Espera o portal terminar de abrir. Recarregar antes disso pode interromper o carregamento das
    configurações do portal, e aí ele mesmo vai para logout.aspx (encerra a sessão; visto no Firefox)."""
    try:
        pg.wait_for_function(PORTAL_PRONTO, timeout=timeout)
    except Exception:
        if "logout" in pg.url.lower() or "login" in pg.url.lower():
            raise SystemExit(f"O portal encerrou a sessão (está em {pg.url}). Rode os testes de novo.")
        raise Falha("o portal não terminou de abrir")
    try:
        pg.wait_for_load_state("networkidle", timeout=10000)
    except Exception:
        pass


def verificar(condicao, mensagem):
    if not condicao:
        raise Falha(mensagem)


TESTES = []


def teste(descricao, so_extensao=False, so_chromium=False, so_avisa=False):
    """so_avisa: teste sensível ao estado do portal (ex. documentos_os): se falhar, mostra AVISO com a captura,
    mas não conta como falha (não deixa o CI vermelho)."""
    def registrar(funcao):
        funcao.so_extensao = so_extensao
        funcao.so_chromium = so_chromium
        funcao.so_avisa = so_avisa
        TESTES.append((funcao.__name__, descricao, funcao))
        return funcao
    return registrar


# ---------------------------------------------------------------------------------------------------------
# Portal: login, instalação do script e ações de usuário
# ---------------------------------------------------------------------------------------------------------

class Portal:
    def __init__(self, page, args):
        self.page = page
        self.args = args
        self.erros = []
        page.on("pageerror", lambda e: self.erros.append(str(e)))

    # --- básico ---
    def esperar(self, ms):
        self.page.wait_for_timeout(ms)

    def js(self, codigo, arg=None):
        return self.page.evaluate(codigo, arg) if arg is not None else self.page.evaluate(codigo)

    def esperar_condicao(self, condicao, timeout=10000):
        """Espera uma condição verificada pelo Python (sem falhar; quem chama verifica depois)."""
        limite = time.time() + timeout / 1000
        while time.time() < limite:
            try:
                if condicao():
                    return True
            except Exception:
                pass
            self.esperar(300)
        return False

    def esperar_js(self, codigo, timeout=10000, mensagem="condição não aconteceu"):
        try:
            self.page.wait_for_function(codigo, timeout=timeout)
        except Exception:
            raise Falha(f"{mensagem} (esperou {timeout / 1000:.0f}s)")

    def login(self, usuario, senha, pagina=None, base=None):
        fazer_login(pagina or self.page, base or self.args.url, usuario, senha)

    def instalar_script(self):
        """Sem a extensão (modo rápido para desenvolver): injeta o tema, o Sortable e o Dealer/Fluxo direto na página,
        lidos do código-fonte como o build faz (não precisa rodar o build antes)."""
        _, codigo, codigo_tema = build.ler_codigo()
        self.page.add_script_tag(content=codigo_tema)
        self.page.add_script_tag(path=SORTABLE)
        self.page.add_script_tag(content=codigo)

    def preparar(self, config=None, mostrar_tutoriais=False):
        """Recarrega o portal com uma configuração conhecida e sem janelas abertas."""
        cfg = dict(config or {})
        if not mostrar_tutoriais:
            cfg.setdefault("tutoriaisOcultos", {"boasVindas": True, "fluxos": True, "privacidade": True})
            cfg.setdefault("configuracaoInicial", 99)    # a configuração inicial já vista (só o teste dela a mostra)
        esperar_portal(self.page)
        self.js("([chave, valor]) => localStorage.setItem(chave, valor)", [CHAVE_CONFIG, json.dumps(cfg)])
        self.js("() => localStorage.removeItem('DealerTema.config')")   # tema sempre desligado (padrão) no começo
        try:
            self.page.reload(wait_until="domcontentloaded")
        except Exception:
            # O Firefox às vezes interrompe o recarregamento (NS_BINDING_ABORTED); abre de novo o endereço
            self.esperar(1000)
            self.page.goto(self.args.url.rstrip("/") + "/Portal/default.html", wait_until="domcontentloaded")
        esperar_portal(self.page)
        if not self.args.extensao:
            self.instalar_script()
        self.esperar_js("() => window.__dealerFluxoCarregado && document.getElementById('barraTarefasBotaoStatus')",
                        20000, "o Dealer/Fluxo não carregou")
        try:
            self.page.wait_for_load_state("networkidle", timeout=15000)
        except Exception:
            pass
        self.js("() => { oW5Portal.closeAllWindows(); Ext.menu.MenuMgr.hideAll(); }")
        self.esperar(500)
        self.erros.clear()

    def config_salva(self):
        return json.loads(self.js(f"() => localStorage.getItem('{CHAVE_CONFIG}') || '{{}}'"))

    # --- menus e janelas ---
    def abrir_menu(self, topo, *caminho):
        pg = self.page
        antes = self.js("() => oW5Portal.windows.length")
        self.js("() => Ext.menu.MenuMgr.hideAll()")
        self.esperar(200)
        pg.get_by_role("button", name=topo).first.click()
        self.esperar(600)
        for i, texto in enumerate(caminho):
            item = self.item_menu(texto)
            if i < len(caminho) - 1:
                item.hover()
                self.esperar(600)
            else:
                item.click()
        self.esperar_js(f"() => oW5Portal.windows.length > {antes}", 15000, f"a janela de {caminho[-1]} não abriu")
        janela = self.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
        self.esperar_tela_carregada(janela)
        return janela

    def abrir_pessoas(self):
        return self.abrir_menu("Cadastro", "Pessoas")

    def abrir_pesquisas(self):
        return self.abrir_menu("CRM", "Pesquisas")

    def abrir_relatorio_titulos(self):
        """Financeiro > Relatórios > Contas a Receber > Títulos Emitidos a Receber (há outro 'Contas a Receber'
        direto em Financeiro, por isso o segundo item visível)."""
        pg = self.page
        antes = self.js("() => oW5Portal.windows.length")
        self.js("() => Ext.menu.MenuMgr.hideAll()")
        self.esperar(200)
        pg.get_by_role("button", name="Financeiro").first.click()
        self.esperar(600)
        self.item_menu("Relatórios").hover()
        self.esperar(700)
        pg.locator(".x-menu-item-text").filter(has_text=re.compile("^Contas a Receber$")).locator("visible=true").nth(1).hover()
        self.esperar(800)
        self.item_menu("Títulos Emitidos a Receber").click()
        self.esperar_js(f"() => oW5Portal.windows.length > {antes}", 15000, "a janela do relatório não abriu")
        janela = self.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
        self.esperar_tela_carregada(janela)
        return janela

    def item_menu(self, texto, exato=True):
        padrao = re.compile("^" + re.escape(texto) + "$") if exato else re.compile(re.escape(texto))
        return self.page.locator(".x-menu-item-text").filter(has_text=padrao).locator("visible=true").first

    def esperar_tela_carregada(self, janela, timeout=20000):
        self.esperar_js(f"""() => {{ const f = document.querySelector('#{janela} iframe');
            try {{ return f && f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.body.children.length > 0; }}
            catch (e) {{ return false; }} }}""", timeout, f"a tela da janela {janela} não carregou")
        self.esperar(500)

    def tela(self, janela):
        return self.page.frame_locator(f"#{janela} iframe")

    def url_tela(self, janela):
        return self.js(f"() => document.querySelector('#{janela} iframe').contentWindow.location.href.split('/').pop()")

    def botao(self, janela):
        return self.page.locator(f'#barraDeTarefas button[data-window-id="{janela}"]')

    def classes_botao(self, janela):
        return self.js(f"() => {{ const b = document.querySelector('#barraDeTarefas button[data-window-id=\"{janela}\"]'); return b ? [...b.classList] : null }}")

    def ativa(self):
        return self.js("() => { const a = Ext.WindowMgr.getActive(); return a && a.id }")

    def minimizadas(self):
        return self.js("() => document.querySelector('#W5-minimized-menu button').textContent.trim()")

    def zindex(self, janela):
        return self.js(f"() => +document.getElementById('{janela}').style.zIndex")

    def posicao(self, janela):
        return self.js(f"() => {{ const w = Ext.getCmp('{janela}'); return [...w.getPosition(), ...Object.values(w.getSize())] }}")

    def restaurar_tamanho(self, janela, x, y):
        self.js(f"() => {{ const w = Ext.getCmp('{janela}'); if (w.maximized) w.restore(); w.setPosition({x}, {y}); }}")
        self.esperar(300)

    def menu_contexto(self, janela):
        self.botao(janela).click(button="right")
        self.esperar(400)

    def menu_engrenagem(self, texto):
        self.esperar(300)   # o ExtJS ignora um clique no botão logo depois de fechar o menu dele
        self.page.locator("#barraTarefasBotaoStatus").click()
        self.esperar(300)
        self.item_menu(texto).click()
        self.esperar(800)

    def aba_config(self, aba):
        """Abre uma aba da janela de configurações (barra, telas, fluxos, escolha, atalhos)."""
        self.page.locator(f'.barraTarefasConfig .dbtAba[data-aba="{aba}"]').click()
        self.esperar(200)

    def mover_mouse_humano(self, x0, y0, x1, y1, passos=6):
        """Movimento rápido mas em velocidade humana (um passo a cada ~16 ms, como 60 fps)."""
        for i in range(1, passos + 1):
            self.page.mouse.move(x0 + (x1 - x0) * i / passos, y0 + (y1 - y0) * i / passos)
            self.esperar(16)

    def latencia(self, ms):
        if self.args.navegador != "chromium":
            return  # só o Chromium simula rede lenta (os testes que dependem disso são pulados no Firefox)
        if not hasattr(self, "_cdp"):
            self._cdp = self.page.context.new_cdp_session(self.page)
            self._cdp.send("Network.enable")
        self._cdp.send("Network.emulateNetworkConditions",
                       {"offline": False, "latency": ms, "downloadThroughput": -1, "uploadThroughput": -1})

    def atrasar(self, padrao, segundos):
        """Segura os pedidos que casam com `padrao` (regex) por alguns segundos antes de mandar ao servidor. Funciona
        nos dois navegadores (o latencia() é só do Chromium). Devolve a função que desfaz."""
        def segurar(route):
            time.sleep(segundos)
            route.continue_()
        self.page.route(padrao, segurar)
        return lambda: self.page.unroute(padrao, segurar)

    # --- geometria ---
    def caixa(self, seletor):
        return self.js(f"""() => {{ const e = [...document.querySelectorAll('{seletor}')].filter(x => x.offsetWidth).pop();
            if (!e) return null; const r = e.getBoundingClientRect();
            return {{ top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: innerWidth, h: innerHeight }} }}""")

    def verificar_na_tela(self, seletor, nome):
        c = self.caixa(seletor)
        verificar(c is not None, f"{nome} não está visível")
        verificar(c["top"] >= 0 and c["left"] >= 0 and c["bottom"] <= c["h"] + 0.5 and c["right"] <= c["w"] + 0.5,
                  f"{nome} não cabe na tela: topo={c['top']:.0f} base={c['bottom']:.0f} esq={c['left']:.0f} "
                  f"dir={c['right']:.0f} (tela {c['w']}x{c['h']})")

    # --- Caixa de Entrada (tela de fundo) ---
    def caixa_entrada(self):
        return self.page.frame_locator("iframe.W5Portal_Window_Frame").first

    def frame_caixa_entrada(self):
        for f in self.page.frames:
            if "WP_Fluxo" in f.url and f.parent_frame == self.page.main_frame:
                return f
        raise Falha("Caixa de Entrada (WP_Fluxo) não encontrada")

    def fluxos_marcados(self):
        return self.frame_caixa_entrada().evaluate("""() => [...document.querySelectorAll('[id*="IMGFLUXO_"]')]
            .filter(i => /IcoMarcado\\.gif$/.test(i.getAttribute('src') || '')).map(i => i.id)""")

    def fluxo_marcado_visivel(self):
        """O fluxo marcado está na tela, sem outra aba (Definições...) desenhada por cima."""
        return self.frame_caixa_entrada().evaluate("""() => {
            const img = [...document.querySelectorAll('[id*="IMGFLUXO_"]')].find(i => /IcoMarcado\\.gif$/.test(i.getAttribute('src') || ''));
            if (!img) return false;
            const r = img.getBoundingClientRect(); const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return !!topo && (topo === img || img.contains(topo)); }""")

    def desmarcar_fluxos(self):
        for img in self.fluxos_marcados():
            self.caixa_entrada().locator(f"#{img}").click()
            self.esperar(2000)

    def simular_aumento(self, inicio_nome, quanto):
        """Aumenta a quantidade de um fluxo só na cópia da página deste navegador (nada vai para o servidor)."""
        ok = self.frame_caixa_entrada().evaluate("""([inicio, quanto]) => {
            const s = [...document.querySelectorAll('span[id*="vTMPFLUXOPROCESSO_DESCRICAO_"]')].find(x => x.textContent.startsWith(inicio));
            if (!s) return false;
            s.textContent = s.textContent.replace(/\\((\\d+)\\)/, (m, n) => '(' + (Number(n) + quanto) + ')');
            return true; }""", [inicio_nome, quanto])
        verificar(ok, f"fluxo '{inicio_nome}' não está na Caixa de Entrada")

    def avisos(self):
        return self.js("() => window.__avisos || []")

    def primeiro_fluxo(self):
        nome = self.frame_caixa_entrada().evaluate("""() => { const s = document.querySelector('span[id*="vTMPFLUXOPROCESSO_DESCRICAO_"]');
            return s ? s.textContent.trim().replace(/\\s*\\(\\d+\\)$/, '') : null }""")
        verificar(nome, "a Caixa de Entrada não tem nenhum fluxo pendente (alguns testes precisam de pelo menos um)")
        return nome
