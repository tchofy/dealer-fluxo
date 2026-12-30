"""Testes do Dealer/Tema: esquemas especiais, aba e menu Tema, tela de login."""
import re
from nucleo import Falha, teste, verificar


@teste("Esquemas especiais: só o CSS do especial ativo entra (no portal e nas telas), troca junto com o esquema, sai com o tema desligado; fonte embutida carrega")
def especiais(p):
    p.preparar()
    j = p.abrir_pessoas()
    estado = lambda: p.js(f"""() => [document, document.querySelector('#{j} iframe').contentDocument].map(d => {{
        const el = d.getElementById('dbt-especiais-css');
        return el ? [el.dataset.especial, el.textContent.length,
                     el.textContent.includes('data-dealer-tema-esquema="vice"'),
                     el.textContent.includes('data-dealer-tema-esquema="cyberpunk"')] : null; }})""")
    verificar(estado() == [None, None], f"com o tema desligado já há CSS de especial: {estado()}")
    for id_, outro in (("vice", "cyberpunk"), ("cyberpunk", "vice")):
        p.js(f"() => DealerTema.definir({{ tema: '{id_}' }})")
        p.esperar_condicao(lambda: all(e and e[0] == id_ for e in estado()), 8000)
        e = estado()
        verificar(all(x and x[0] == id_ and x[1] > 1000 for x in e), f"{id_}: o CSS do especial não entrou no portal e na tela: {e}")
        verificar(all(x[2] == (id_ == "vice") and x[3] == (id_ == "cyberpunk") for x in e),
                  f"{id_}: entrou o CSS de outro especial ({outro}): {e}")
    fonte = p.js("""async () => { await document.fonts.load('16px "DT Rajdhani"'); return document.fonts.check('16px "DT Rajdhani"'); }""")
    verificar(fonte, "a fonte embutida do Cyberpunk (DT Rajdhani) não carregou")
    p.js("() => DealerTema.definir({ tema: 'dracula' })")
    p.esperar_condicao(lambda: estado() == [None, None], 8000)
    verificar(estado() == [None, None], f"com um esquema comum o CSS do especial ficou: {estado()}")
    p.js("() => DealerTema.definir({ tema: 'vice' })")
    p.esperar_condicao(lambda: all(e and e[0] == "vice" for e in estado()), 8000)
    p.js("() => DealerTema.definir({ tema: 'off' })")
    p.esperar_condicao(lambda: estado() == [None, None], 8000)
    verificar(estado() == [None, None], f"com o tema desligado o CSS do especial ficou: {estado()}")


@teste("Bolinhas de opção em imagem (IcoRadionButton, Pesquisas de Pós-Venda) viram radio de verdade: estado, clique, teclado, visual do especial; voltam com o tema desligado")
def radio_imagem(p):
    # As imagens são postas numa tela qualquer (só no navegador), com um clique local que troca as imagens como o site
    # faz: não depende de haver pesquisa no dia nem responde uma de verdade.
    p.preparar()
    j = p.abrir_pessoas()
    p.js("() => DealerTema.definir({ tema: 'dracula' })")
    doc = f"document.querySelector('#{j} iframe').contentDocument"
    p.js(f"""() => {{ const d = {doc}, cx = d.createElement('div'); cx.id = 'dtTesteRadio';
        cx.style.cssText = 'position:fixed;left:20px;top:20px;z-index:99999';
        const l = [0, 1, 2].map(i => {{ const e = d.createElement('input'); e.type = 'image'; e.src = '/Resources/IcoRadionButton' + (i ? 'D' : '') + '.jpg';
            e.onclick = () => {{ l.forEach(o => o.setAttribute('src', '/Resources/IcoRadionButton' + (o === e ? '' : 'D') + '.jpg')); return false; }}; return e; }});
        cx.append(...l); d.forms[0].appendChild(cx); }}""")
    estado = lambda: p.js(f"() => [...{doc}.querySelectorAll('#dtTesteRadio input[type=radio]')].map(r => r.checked)")
    def espera(certo, mensagem):
        p.esperar_condicao(lambda: estado() == certo, 5000)
        verificar(estado() == certo, f"{mensagem}: {estado()}")
    espera([True, False, False], "as imagens não viraram radios com o estado certo")
    verificar(p.js(f"() => [...{doc}.forms[0].elements].every(e => !e.classList.contains('dt-radio'))"),
              "o radio do tema entrou no form (desloca o Tab do GeneXus)")
    radios = p.tela(j).locator("#dtTesteRadio input[type=radio]")
    radios.nth(1).click()
    espera([False, True, False], "clicar não marcou a opção")
    radios.nth(1).click()
    p.esperar(300)
    espera([False, True, False], "clicar de novo desmarcou a opção")
    radios.nth(2).focus()
    p.page.keyboard.press("Enter")
    espera([False, False, True], "Enter não marcou a opção")
    verificar(p.js(f"() => {doc}.activeElement === {doc}.querySelectorAll('#dtTesteRadio input[type=radio]')[2]"), "a opção perdeu o foco ao ser marcada")
    radios.nth(0).focus()
    p.page.keyboard.press("Space")
    espera([True, False, False], "Espaço não marcou a opção")
    for id_ in ("vice", "cyberpunk"):
        p.js(f"() => DealerTema.definir({{ tema: '{id_}' }})")
        fundo = lambda: p.js(f"() => [...{doc}.querySelectorAll('#dtTesteRadio input[type=radio]')].map(r => getComputedStyle(r).backgroundImage)")
        p.esperar_condicao(lambda: len(fundo()) == 3 and all("svg" in f for f in fundo()), 8000)
        f = fundo()
        verificar(len(f) == 3 and all("svg" in x for x in f) and f[0] != f[1] and estado() == [True, False, False],
                  f"{id_}: a opção não tem o desenho do especial: {[x[:40] for x in f]} {estado()}")
    p.js("() => DealerTema.definir({ tema: 'off' })")
    p.esperar_condicao(lambda: estado() == [], 5000)
    verificar(estado() == [] and p.js(f"() => {doc}.querySelectorAll('#dtTesteRadio input[data-dt-oculto]').length") == 0,
              "com o tema desligado as imagens originais não voltaram")


@teste("Tema (alfa): desligado; caixa de aceite libera a aba e o menu Tema da engrenagem; muda na hora e Cancelar volta; aceite da depuração; aceite e menu da fonte; ícones e sino com tema; mantém ao recarregar")
def tema(p):
    p.preparar()
    verificar(p.js("() => !!window.DealerTema"), "o motor de temas (window.DealerTema) não carregou")
    verificar(p.js("() => DealerTema.config().tema") == "off", f"o tema não vem desligado: {p.js('() => DealerTema.config()')}")
    esquema = lambda: p.js("() => document.documentElement.getAttribute('data-dealer-tema-esquema')")
    verificar(esquema() is None, "a página abriu com tema")
    a = p.abrir_pessoas()
    esquema_tela = lambda j: p.js(f"() => document.querySelector('#{j} iframe').contentDocument.documentElement.getAttribute('data-dealer-tema-esquema')")
    def tem_no_menu(texto):
        p.esperar(300)
        p.page.locator("#barraTarefasBotaoStatus").click()
        p.esperar(400)
        tem = p.page.locator(".x-menu-item-text").filter(has_text=re.compile(f"^{texto}$")).locator("visible=true").count() > 0
        p.js("() => Ext.menu.MenuMgr.hideAll()")
        return tem
    tem_menu_tema = lambda: tem_no_menu("Tema")
    verificar(not tem_menu_tema(), "o menu Tema apareceu antes de aceitar o aviso de alfa")
    p.menu_engrenagem("Configurações...")
    p.aba_config("tema")
    cfg = p.page.locator(".barraTarefasConfig")
    modo_escuro = cfg.locator('.dbtModoTema[data-modo="escuro"]')
    aceite = cfg.locator('input[name="temaAlfaAceito"]')

    def escolher(id_):
        """Seletor com amostras: o modo Escuro mostra as amostras dos temas escuros; clicar numa aplica."""
        if not cfg.locator(f'.dbtChipTema[data-esquema="{id_}"]').is_visible():
            modo_escuro.click()
            p.esperar(300)
        cfg.locator(f'.dbtChipTema[data-esquema="{id_}"]').click()
    p.verificar_na_tela(".x-window.barraTarefasJanela", "janela de configurações (aba Tema)")
    aviso_alfa = cfg.locator('.dbtAvisoAlfa:has(input[name="temaAlfaAceito"])')
    verificar(aviso_alfa.is_visible() and "alfa" in aviso_alfa.inner_text(), "sem o aviso de versão alfa na aba")
    aviso_fonte = cfg.locator('.dbtAvisoAlfa:has(input[name="temaFonteAceita"])')
    verificar("cortar" in aviso_fonte.inner_text(), "sem o aviso de texto cortado na fonte")
    verificar(not aceite.is_checked() and modo_escuro.is_disabled() and cfg.locator('select[name="temaFonte"]').is_disabled(),
              "a aba não está bloqueada antes do aceite")
    verificar("outros usuários" in cfg.locator('[data-painel="tema"] .dbtNotaLocal').inner_text(),
              "a aba Tema não avisa que o tema vale só neste computador")
    # Aceite libera; o tema muda na hora (antes de salvar), no portal e na tela aberta
    aceite.check()
    verificar(modo_escuro.is_enabled(), "marcar o aceite não liberou o seletor de temas")
    verificar(cfg.locator('input[name="telemetriaSemIcone"]').is_checked(), "ao ligar o tema, o envio das imagens sem ícone deveria vir marcado")
    modo_escuro.click()
    p.esperar(900)
    verificar(esquema() == "dracula" and esquema_tela(a) == "dracula", "o modo Escuro não aplicou o tema escuro (Dracula) na hora")
    verificar(cfg.locator('.dbtChipTema.sel[data-esquema="dracula"]').is_visible(), "a amostra do Dracula não ficou marcada")
    escolher("nord")
    p.esperar(900)
    verificar(esquema() == "nord" and cfg.locator('.dbtChipTema.sel[data-esquema="nord"]').is_visible(), "clicar na amostra do Nord não aplicou na hora")
    # Cancelar volta ao que estava, e o aceite não fica gravado
    p.page.get_by_role("button", name="Cancelar").click()
    p.esperar(800)
    verificar(esquema() is None and p.js("() => DealerTema.config().tema") == "off", "Cancelar não voltou ao tema de antes")
    verificar(not p.config_salva().get("temaAlfaAceito") and not tem_menu_tema(), "o aceite ficou gravado mesmo cancelando")
    # Aceitar e salvar: aparece o menu Tema na engrenagem
    p.menu_engrenagem("Configurações...")
    p.aba_config("tema")
    aceite.check()
    escolher("dracula")
    p.page.get_by_role("button", name="Salvar").click()
    p.esperar(800)
    verificar(p.config_salva().get("temaAlfaAceito") is True, "o aceite do aviso de alfa não foi gravado")
    p.page.locator("#barraTarefasBotaoStatus").click()
    p.esperar(400)
    p.item_menu("Tema").hover()
    p.esperar(700)
    verificar(p.item_menu("Original (sem tema)").is_visible(), "o submenu Tema não abriu")
    p.item_menu("Nord").click()
    p.esperar(1000)
    verificar(esquema() == "nord" and esquema_tela(a) == "nord", "escolher Nord no menu da engrenagem não aplicou")
    # Com tema: o sino não ganha a seta do motor, e os ícones dos menus seguem as cores do tema
    seta = p.js("() => getComputedStyle(document.querySelector('#barraTarefasBotaoFluxos em'), '::after').content")
    verificar(seta in ("none", "normal"), f"o sino tem a seta do tema: {seta!r}")
    p.page.locator("#barraTarefasBotaoStatus").click()
    p.esperar(400)
    icone = p.js("""() => { const i = [...document.querySelectorAll('.x-menu-item-icon.dbt-ico')].find(e => e.offsetParent);
        const cs = getComputedStyle(i); return [cs.backgroundColor, cs.webkitMaskImage || cs.maskImage]; }""")
    fundo = p.js("() => getComputedStyle(document.querySelector('.x-menu')).backgroundColor")
    verificar("url(" in icone[1] and icone[0] != fundo, f"ícone do menu sem máscara ou da cor do fundo: {icone}, fundo {fundo}")
    p.js("() => Ext.menu.MenuMgr.hideAll()")
    # Depuração: bloqueada até marcar o aceite dela
    p.menu_engrenagem("Configurações...")
    p.aba_config("tema")
    ocultos = cfg.locator('input[name="temaOcultos"]')
    aceite_dep = cfg.locator('input[name="temaDepuracaoAceita"]')
    verificar(ocultos.is_disabled() and "desenvolvedores" in cfg.locator(".dbtAvisoDepuracao").inner_text(),
              "as opções de depuração não estão bloqueadas com o aviso")
    aceite_dep.check()
    verificar(ocultos.is_enabled(), "o aceite da depuração não liberou as opções")
    ocultos.check()
    p.esperar(500)
    verificar(p.js("() => DealerTema.config().ocultos") is True, "a opção de botões escondidos não valeu na hora")
    aceite_dep.uncheck()
    p.esperar(500)
    verificar(not ocultos.is_checked() and ocultos.is_disabled() and p.js("() => DealerTema.config().ocultos") is False,
              "desmarcar o aceite da depuração não desligou as opções")
    # Fonte e tamanho: outro aceite (fonte do sistema: sem download nos testes)
    fonte = cfg.locator('select[name="temaFonte"]')
    aceite_fonte = cfg.locator('input[name="temaFonteAceita"]')
    verificar(fonte.is_disabled() and not aceite_fonte.is_checked(), "fonte liberada sem o aceite dela")
    aceite_fonte.check()
    verificar(fonte.is_enabled(), "o aceite da fonte não liberou a lista")
    fonte.select_option("sistema")
    cfg.locator('select[name="temaTamanho"]').select_option("120")
    p.esperar(900)
    tamanho = lambda: p.js(f"() => getComputedStyle(document.querySelector('#{a} iframe').contentDocument.documentElement).fontSize")
    verificar(p.js("() => DealerTema.config().fonte") == "sistema" and tamanho() == "19.2px",
              f"fonte/tamanho não mudaram na hora (tamanho {tamanho()})")
    # Imagens sem ícone: abre e fecha
    cfg.locator("[data-tema-semicone]").click()
    p.esperar(500)
    verificar(p.page.locator("textarea.dbtSemIcone").is_visible(), "a lista de imagens sem ícone não abriu")
    p.page.locator(".x-window:has(textarea.dbtSemIcone)").get_by_role("button", name="Fechar").click()
    p.esperar(300)
    p.page.get_by_role("button", name="Salvar").click()
    p.esperar(800)
    verificar(p.config_salva().get("temaFonteAceita") is True, "o aceite da fonte não foi gravado")
    # Menu Fonte da engrenagem: tamanho na hora
    p.esperar(300)
    p.page.locator("#barraTarefasBotaoStatus").click()
    p.esperar(400)
    p.item_menu("Fonte").hover()
    p.esperar(700)
    p.item_menu("Tamanho do texto").hover()
    p.esperar(700)
    p.item_menu("110%").click()
    p.esperar(900)
    verificar(tamanho() == "17.6px", f"o tamanho escolhido no menu Fonte não valeu (tamanho {tamanho()})")
    # Recarregar mantém tema e tamanho
    p.page.reload(wait_until="domcontentloaded")
    if not p.args.extensao:
        p.instalar_script()
    p.esperar_js("() => window.__dealerFluxoCarregado && document.getElementById('barraTarefasBotaoStatus')", 20000, "o Dealer/Fluxo não carregou de novo")
    verificar(esquema() == "nord", "o tema não ficou depois de recarregar")
    b = p.abrir_pessoas()
    verificar(esquema_tela(b) == "nord", "tela aberta depois de recarregar veio sem o tema")
    verificar(p.js(f"() => getComputedStyle(document.querySelector('#{b} iframe').contentDocument.documentElement).fontSize") == "17.6px",
              "o tamanho do texto não ficou depois de recarregar")
    # Desmarcar os aceites volta ao original na hora (cada um o seu) e tira os menus
    p.menu_engrenagem("Configurações...")
    p.aba_config("tema")
    aceite.uncheck()
    p.esperar(900)
    c = p.js("() => DealerTema.config()")
    verificar(esquema() is None and modo_escuro.is_disabled() and c["tamanho"] == 110, f"desmarcar o aceite de alfa não voltou só o tema: {c}")
    aceite_fonte.uncheck()
    p.esperar(900)
    c = p.js("() => DealerTema.config()")
    verificar(c["fonte"] == "original" and c["tamanho"] == 100 and fonte.is_disabled(), f"desmarcar o aceite da fonte não voltou ao original: {c}")
    p.page.get_by_role("button", name="Salvar").click()
    p.esperar(800)
    verificar(not p.config_salva().get("temaAlfaAceito") and not p.config_salva().get("temaFonteAceita"), "os aceites continuaram gravados")
    verificar(not tem_menu_tema() and not tem_no_menu("Fonte"), "os menus Tema/Fonte continuaram depois de desmarcar os aceites")


@teste("Tela de login (LoginAux.aspx): abre já com o tema escolhido, sem o Dealer/Fluxo", so_extensao=True)
def tema_login(p):
    # Último teste de propósito: abrir a tela de login pode encerrar a sessão do portal
    p.preparar()
    p.js("() => DealerTema.definir({ tema: 'dracula' })")
    login = p.page.context.new_page()
    try:
        login.goto(p.args.url.rstrip("/") + "/LoginAux.aspx?Windows", wait_until="domcontentloaded")
        try:
            login.wait_for_function("() => document.documentElement.getAttribute('data-dealer-tema-esquema') === 'dracula'", timeout=10000)
        except Exception:
            raise Falha("a tela de login abriu sem o tema")
        login.wait_for_load_state("load")
        login.wait_for_timeout(1500)
        verificar(login.evaluate("() => !window.__dealerFluxoCarregado && !document.getElementById('barraTarefasBotaoStatus')"),
                  "o Dealer/Fluxo rodou na tela de login")
        # Com usuário lembrado, o login mostra o nome e esconde o campo de usuário: só a senha fica visível
        verificar(login.locator("#vUSUARIOSENHA_SENHA").is_visible(), "a tela de login não mostrou o campo de senha")
    finally:
        login.close()
        p.js("() => DealerTema.definir({ tema: 'off' })")


# Abre um item do menu do portal pelo caminho, comparando os textos sem os espaços das pontas (o DealerNet tem
# itens como "Estoque " com espaço no fim, que o seletor de texto exato não acha)
ABRIR_MENU_JS = """caminho => { const busca = (itens, resto) => { for (const it of (itens || [])) { if (!it || (it.text || '').trim() !== resto[0]) continue;
    if (resto.length === 1) return it; const sub = it.menu && (it.menu.items ? it.menu.items.items || it.menu.items : it.menu);
    const r = busca(sub, resto.slice(1)); if (r) return r; } };
  const it = busca(oW5Portal.menuItems, caminho); if (!it) return false; it.handler.call(it.scope || it, it); return true; }"""
ACHAR_MENU_JS = ABRIR_MENU_JS.replace("it.handler.call(it.scope || it, it); return true;", "return true;")

# Maior intervalo entre dois ticks de 50 ms na janela principal: as telas são iframes da mesma origem, no mesmo
# processo, então uma tela travada atrasa os ticks. Funciona no Chromium e no Firefox (que não tem "longtask").
MONITOR_JS = """() => { window.__dtMaiorTrava = 0; let ultimo = performance.now();
  clearInterval(window.__dtMonitor);
  window.__dtMonitor = setInterval(() => { const agora = performance.now();
    window.__dtMaiorTrava = Math.max(window.__dtMaiorTrava, agora - ultimo - 50); ultimo = agora; }, 50); }"""


@teste("Desempenho: grade grande (Veículo > Estoque > Estoque, Consultar com 100 registros por página) com o tema ligado não trava a tela muito mais que sem tema (na 1.3.1, 28 s contra 0,3 s)")
def desempenho_grade(p):
    p.preparar()
    if not p.js(ACHAR_MENU_JS, ["Veículo", "Estoque", "Estoque"]):
        print("         (pulado: a conta não tem Veículo > Estoque > Estoque no menu)")
        return

    def consultar(tema):
        p.js(f"() => DealerTema.definir({{ tema: '{tema}' }})")
        p.esperar(1000)
        antes = p.js("() => oW5Portal.windows.length")
        verificar(p.js(ABRIR_MENU_JS, ["Veículo", "Estoque", "Estoque"]), "item Veículo > Estoque > Estoque não achado no menu")
        p.esperar_js(f"() => oW5Portal.windows.length > {antes}", 15000, "a janela do Estoque não abriu")
        janela = p.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
        p.esperar_tela_carregada(janela)
        t = p.tela(janela)
        # só filtros (somente leitura): todos os tipos de estoque, para a grade ficar pesada
        for campo, valor in (("#vBUSCA_DESCRICAO", "%"), ("#vQUANTIDADEREGISTRO", "100")):
            t.locator(campo).fill(valor)
            t.locator(campo).press("Tab")
        p.esperar(2500)
        doc = f"document.querySelector('#{janela} iframe').contentDocument"
        linhas = lambda: p.js(f"() => {doc}.querySelectorAll('tr').length")
        antes_linhas = linhas()
        p.js(MONITOR_JS)
        t.locator("#IMAGE1").evaluate("e => e.click()")   # Consultar (uma célula da tela fica por cima do botão)
        p.esperar_condicao(lambda: linhas() != antes_linhas, 90000)
        verificar(linhas() != antes_linhas, "a consulta do estoque não trouxe a grade")
        p.esperar(4000)                                   # o tema termina de tratar a grade
        trava = round(p.js("() => { clearInterval(window.__dtMonitor); return window.__dtMaiorTrava; }"))
        icones = p.js(f"() => {doc}.querySelectorAll('.dt-img').length")
        n = linhas()
        p.js(f"() => Ext.getCmp('{janela}').close()")
        p.esperar(800)
        return trava, icones, n

    sem, _, n = consultar("off")
    com, icones, n2 = consultar("vice")
    print(f"         ({n} linhas na tela; maior trava: {sem} ms sem tema, {com} ms com o tema, {icones} ícones trocados)")
    verificar(icones > 0, "com o tema ligado nenhuma imagem da grade virou ícone")
    limite = max(3 * sem, sem + 2000)
    verificar(com <= limite, f"com o tema a tela travou {com} ms ao consultar (sem tema: {sem} ms; limite {limite} ms)")


@teste("Desempenho: relatório enorme do Reporting Services (Oficina > Relatórios > O.S. > O.S., tipo 6, 01/01/2025 a hoje: ~39 mil linhas) com o tema ligado não trava nem estoura a memória (antes das mudanças da 2.0.4 a aba travava ~50 s e passava de 7 GB)")
def relatorio_grande(p):
    p.preparar()
    caminho = ["Oficina", "Relatórios", "O.S.", "O.S."]
    if not p.js(ACHAR_MENU_JS, caminho):
        print("         (pulado: a conta não tem Oficina > Relatórios > O.S. > O.S. no menu)")
        return
    import time
    hoje = time.strftime("%d/%m/%Y")

    def gerar(tema):
        p.js(f"() => DealerTema.definir({{ tema: '{tema}' }})")
        p.esperar(1000)
        antes = p.js("() => oW5Portal.windows.length")
        verificar(p.js(ABRIR_MENU_JS, caminho), "item Oficina > Relatórios > O.S. > O.S. não achado no menu")
        p.esperar_js(f"() => oW5Portal.windows.length > {antes}", 15000, "a janela do relatório de O.S. não abriu")
        tela_j = p.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
        p.esperar_tela_carregada(tela_j)
        t = p.tela(tela_j)
        # só filtros (somente leitura): período longo e tipo 6, o relatório que travava
        for campo, valor in (("#vDATAINICIO", "01/01/2025"), ("#vDATAFIM", hoje)):
            t.locator(campo).fill(valor)
            t.locator(campo).press("Tab")
            p.esperar(600)
        t.locator('input[name="vTIPO"][value="6"]').evaluate("e => { e.checked = true; e.click(); }")
        p.esperar(1500)
        n_jan = p.js("() => oW5Portal.windows.length")
        inicio = time.time()
        t.locator("#BTNGERAR").evaluate("e => e.click()")
        p.esperar_js(f"() => oW5Portal.windows.length > {n_jan}", 30000, "a janela com o relatório não abriu")
        rel = p.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
        emb = f"document.querySelector('#{rel} iframe').contentDocument.querySelector('iframe[name=EMBPAGE]')"
        p.js(MONITOR_JS)
        # pronto: o relatório carregou inteiro e o "Aguarde" saiu (o servidor leva ~45 s para gerar)
        p.esperar_js(f"""() => {{ try {{ const d = {emb}.contentDocument, v = document.querySelector('#{rel} iframe').contentDocument;
            const ag = v.getElementById('dnf-aguarde');
            return d.readyState === 'complete' && d.getElementsByTagName('tr').length > 100 && (!ag || ag.classList.contains('dnf-saindo')); }}
            catch (e) {{ return false; }} }}""", 240000, f"com o tema '{tema}' o relatório não terminou em 4 min (ou o 'Aguarde' não saiu)")
        segundos = time.time() - inicio
        p.esperar(5000)                                   # tempo para qualquer coisa atrasada aparecer
        trava = round(p.js("() => { clearInterval(window.__dtMonitor); return window.__dtMaiorTrava; }"))
        linhas, folhas, esquema = p.js(f"""() => {{ const d = {emb}.contentDocument;
            return [d.getElementsByTagName('tr').length, [...d.querySelectorAll('style[id^="dealer-tema"]')].map(s => s.id),
                    d.documentElement.getAttribute('data-dealer-tema-esquema')]; }}""")
        p.js("() => oW5Portal.closeAllWindows()")
        p.esperar(1500)
        return segundos, trava, linhas, folhas, esquema

    s_sem, t_sem, linhas, _, _ = gerar("off")
    s_com, t_com, linhas2, folhas, esquema = gerar("dracula")
    print(f"         ({linhas} linhas; pronto em {s_sem:.0f} s sem tema e {s_com:.0f} s com o tema; maior trava: {t_sem} ms sem tema, {t_com} ms com o tema)")
    verificar(esquema == "dracula" and folhas, f"o tema não chegou ao relatório (esquema: {esquema}, folhas: {folhas})")
    limite_trava = max(3 * t_sem, t_sem + 3000)
    verificar(t_com <= limite_trava, f"com o tema a tela travou {t_com} ms (sem tema: {t_sem} ms; limite {limite_trava} ms)")
    verificar(s_com <= s_sem * 1.5 + 20, f"com o tema o relatório levou {s_com:.0f} s (sem tema: {s_sem:.0f} s)")


@teste("Janela maximizada aberta num esquema (cyberpunk: título mais alto) continua ocupando a área depois de voltar ao original e trocar de esquema (sem vão embaixo)")
def janela_troca_tema(p):
    p.preparar()
    p.js("() => DealerTema.definir({ tema: 'cyberpunk' })")
    p.esperar(1500)
    j = p.abrir_pessoas()
    vao = lambda: p.js(f"""() => {{ const w = Ext.getCmp('{j}'); if (!w.maximized) return null;
        return Math.round(oW5Portal.statusbar.getEl().dom.getBoundingClientRect().top - w.getEl().dom.getBoundingClientRect().bottom); }}""")
    antes = vao()
    if antes is None:
        print("         (pulado: a janela não abriu maximizada)")
        return
    for tema in ("off", "dracula", "off"):
        p.js(f"() => DealerTema.definir({{ tema: '{tema}' }})")
        p.esperar(1200)
        depois = vao()
        verificar(abs(depois - antes) <= 1, f"depois de trocar para '{tema}' a janela maximizada ficou com {depois} px até a barra de status (antes: {antes} px)")
    p.js("() => oW5Portal.closeAllWindows()")


@teste("Teclado com o tema (Cadastro > Produto > Produto): o Tab sai do código do produto e segue a mesma ordem de sem tema; Enter no botão Consultar do tema consulta")
def teclado_tema(p):
    p.preparar()
    caminho = ["Cadastro", "Produto", "Produto"]
    if not p.js(ACHAR_MENU_JS, caminho):
        print("         (pulado: a conta não tem Cadastro > Produto > Produto no menu)")
        return
    foco = """() => { const a = document.activeElement; if (!a) return null;
        const o = a.__orig; return o ? 'tema:' + (o.id || o.getAttribute('src')) : a.tagName + '#' + a.id; }"""

    def ordem(tema):
        p.js(f"() => DealerTema.definir({{ tema: '{tema}' }})")
        p.esperar(800)
        antes = p.js("() => oW5Portal.windows.length")
        verificar(p.js(ABRIR_MENU_JS, caminho), "item Cadastro > Produto > Produto não achado no menu")
        p.esperar_js(f"() => oW5Portal.windows.length > {antes}", 15000, "a tela de Produto não abriu")
        jan = p.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
        p.esperar_tela_carregada(jan)
        p.esperar(1500)
        t = p.tela(jan)
        campo = t.locator("#vPRODUTO_CODIGO")
        campo.click()
        campo.press("Control+a")
        campo.type("123", delay=50)
        seq = []
        for _ in range(6):
            p.page.keyboard.press("Tab")
            p.esperar(500)
            seq.append(t.locator('html').evaluate(foco))
        return jan, t, seq

    _, _, sem = ordem("off")
    p.js("() => oW5Portal.closeAllWindows()")
    p.esperar(800)
    jan, t, com = ordem("dracula")
    print(f"         (sem tema: {sem}; com o tema: {com})")
    verificar(com[0] != "INPUT#vPRODUTO_CODIGO", f"com o tema o Tab voltou para o código do produto: {com}")
    # o botão do tema conta como a original (mesma posição na ordem)
    normal = lambda s: [x.replace("tema:", "INPUT#") for x in s]
    verificar(normal(com) == sem, f"ordem do Tab diferente com o tema: {com} (sem tema: {sem})")
    # Enter no Consultar do tema: só consulta (somente leitura); o evento do GeneXus é anotado e segue
    t.locator('html').evaluate("() => { window.__evts = []; const ex = gx.evt.execEvt; gx.evt.execEvt = function (n) { __evts.push(n); return ex.apply(this, arguments); }; }")
    t.locator('html').evaluate("() => document.getElementById('BTNCONSULTAR').previousElementSibling.focus()")
    verificar(t.locator('html').evaluate(foco) == "tema:BTNCONSULTAR", f"o botão Consultar do tema não recebeu o foco ({t.locator('html').evaluate(foco)})")
    p.page.keyboard.press("Enter")
    p.esperar(1500)
    evts = t.locator('html').evaluate("() => window.__evts")
    verificar(any("DOBTNCONSULTAR" in e for e in evts), f"Enter no Consultar do tema não consultou (eventos: {evts})")
    p.js("() => oW5Portal.closeAllWindows()")
