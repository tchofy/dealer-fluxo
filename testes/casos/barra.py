"""Testes da barra de tarefas, das janelas, dos atalhos e do indicador de carregamento."""
import re
from nucleo import teste, verificar


@teste("Script carrega: barra, engrenagem e sino criados, barra de status do tamanho original")
def carregamento(p):
    p.preparar()
    verificar(p.js("() => !!document.getElementById('barraDeTarefas')"), "barra de tarefas não foi criada")
    verificar(p.js("() => document.getElementById('barraDeTarefas').style.display === 'none'"), "barra visível sem janelas abertas")
    verificar(p.js("() => !!document.getElementById('barraTarefasBotaoFluxos')"), "botão do sino não foi criado")
    verificar(p.js("() => typeof Sortable === 'function'"), "Sortable não carregou")
    p.verificar_na_tela("#W5-minimized-menu", "botão Minimizadas do portal")
    p.verificar_na_tela("#barraTarefasBotaoStatus", "botão da engrenagem")
    # Sino na barra do alto, logo à direita do "Minimiza todas janelas"; engrenagem compacta na barra de status
    p.verificar_na_tela("#barraTarefasBotaoFluxos", "botão do sino")
    sino = p.caixa("#barraTarefasBotaoFluxos")
    minimizar_todas = p.caixa("table.minimizeAll")
    verificar(abs(sino["top"] - minimizar_todas["top"]) <= 6, "o sino não está na mesma barra do 'Minimiza todas janelas'")
    verificar(0 <= sino["left"] - minimizar_todas["right"] <= 6,
              f"o sino deveria ficar logo à direita do 'Minimiza todas janelas' (distância {sino['left'] - minimizar_todas['right']:.0f}px)")
    engrenagem = p.caixa("#barraTarefasBotaoStatus")
    verificar(engrenagem["right"] - engrenagem["left"] <= 36, f"engrenagem ocupa {engrenagem['right'] - engrenagem['left']:.0f}px")
    verificar(p.js("() => document.querySelector('.x-toolbar:has(#W5-minimized-menu) #barraTarefasBotaoStatus') !== null"),
              "a engrenagem saiu da barra de status")


@teste("Aviso de boas-vindas aparece na 1a vez, cabe na tela e respeita 'Não mostrar novamente'")
def boas_vindas(p):
    p.preparar(config={"configuracaoInicial": 99}, mostrar_tutoriais=True)   # quem já fez a configuração inicial
    p.esperar_js("() => !!document.querySelector('.barraTarefasTutorial')", 6000, "o aviso de boas-vindas não apareceu")
    p.esperar(500)
    verificar("chamado" in p.js("() => document.querySelector('.barraTarefasTutorial').textContent"), "texto do aviso sobre chamados não encontrado")
    p.verificar_na_tela(".x-window.barraTarefasJanela", "janela de boas-vindas")
    entendi = p.page.get_by_role("button", name="Entendi")
    verificar(entendi.is_visible(), "botão Entendi não está visível")
    verificar(p.page.locator("#dbtNaoMostrar_boasVindas").is_checked(), "'Não mostrar novamente' deveria vir marcado")
    entendi.click()
    p.esperar(400)
    verificar(p.config_salva().get("tutoriaisOcultos", {}).get("boasVindas") is True, "'Não mostrar novamente' não foi salvo")
    # Depois das boas-vindas, uma vez só: o aviso das estatísticas de uso, com a opção ali mesmo
    p.esperar_js("() => !!document.getElementById('dbtAvisoTelemetria')", 6000, "o aviso das estatísticas de uso não apareceu")
    p.verificar_na_tela(".x-window.barraTarefasJanela", "aviso das estatísticas de uso")
    verificar(p.page.locator("#dbtAvisoTelemetria").is_checked(), "as estatísticas de uso deveriam vir ligadas")
    p.page.get_by_role("button", name="OK").click()
    p.esperar(400)
    salvo = p.config_salva()
    verificar(salvo.get("tutoriaisOcultos", {}).get("privacidade") is True and salvo.get("telemetria") is True,
              "o aviso das estatísticas não ficou marcado como visto")
    # Recarrega mantendo a configuração salva: não pode aparecer de novo
    p.page.reload(wait_until="domcontentloaded")
    if not p.args.extensao:
        p.instalar_script()
    p.esperar_js("() => window.__dealerFluxoCarregado", 20000)
    p.esperar(3000)
    verificar(not p.js("() => !!document.querySelector('.barraTarefasTutorial')"), "o aviso apareceu de novo")


@teste("Configuração inicial: aparece na 1ª vez (instalação nova e quem já usava), avisos, tema na hora com amostras, estilo da barra, salva tudo; quem já usava vê as próprias configurações; fechar volta o tema")
def configuracao_inicial(p):
    pg = p.page
    janela = ".x-window.dbtJanelaAssistente"
    passo = lambda: p.js("() => +document.querySelector('.dbtPasso:not([hidden])').dataset.passo")
    proximo = lambda: pg.locator(f"{janela} .x-window-footer button").filter(has_text=re.compile("Começar|Próximo|Concluir")).click()
    esquema = lambda: p.js("() => document.documentElement.getAttribute('data-dealer-tema-esquema')")
    # Instalação nova (nada salvo)
    p.preparar(config={}, mostrar_tutoriais=True)
    p.esperar_js("() => !!document.querySelector('.dbtAssistente')", 8000, "a configuração inicial não apareceu na primeira vez")
    p.esperar(500)
    p.verificar_na_tela(janela, "configuração inicial (passo 1)")
    texto = p.js("() => document.querySelector('.dbtPasso[data-passo=\"1\"]').textContent")
    verificar("chamado" in texto and "outros usuários" in texto, "o passo 1 não tem os avisos (chamado, outros usuários)")
    verificar(not pg.locator(".dbtNovidade20").is_visible(), "instalação nova não deveria ver o aviso da versão nova")
    proximo()
    p.esperar(300)
    verificar(passo() == 2, "Começar não foi para o passo 2")
    verificar(pg.locator('.dbtModoTema.sel[data-modo="off"]').is_visible(), "o tema deveria começar em Original")
    verificar(not pg.locator(".dbtSoComTema").is_visible(), "o aviso de alfa aparece sem tema escolhido")
    pg.locator('.dbtModoTema[data-modo="escuro"]').click()
    p.esperar(900)
    verificar(esquema() == "dracula", f"o modo Escuro não aplicou o Dracula na hora (está {esquema()})")
    pg.locator('.dbtChipTema[data-esquema="nord"]').click()
    p.esperar(900)
    verificar(esquema() == "nord", "clicar na amostra do Nord não aplicou na hora")
    verificar(pg.locator(".dbtSoComTema").is_visible() and pg.locator('[name="telemetriaSemIcone"]').is_checked(),
              "com tema: o aviso de alfa e o envio das imagens sem ícone (marcado) deveriam aparecer")
    p.verificar_na_tela(janela, "configuração inicial (passo 2, com as amostras)")
    proximo()
    p.esperar(300)
    pg.locator('.dbtEstiloBarra:has(input[value="moderno"])').click()
    p.esperar(300)
    verificar("dbtf-arredondado" in p.js("() => document.getElementById('barraDeTarefas').className"), "escolher o estilo Moderno não mudou a barra na hora")
    proximo()
    p.esperar(300)
    pg.locator('label[for="dbtAs-fluxosAtivo"]').click()
    proximo()
    p.esperar(300)
    verificar(passo() == 5, "não chegou ao último passo")
    proximo()   # Concluir
    p.esperar(800)
    salvo = p.config_salva()
    verificar(salvo.get("configuracaoInicial", 0) >= 2 and salvo.get("temaAlfaAceito") is True and salvo.get("telemetriaSemIcone") is True
              and salvo.get("botaoFormato") == "arredondado" and salvo.get("fluxos", {}).get("ativo") is True
              and salvo.get("tutoriaisOcultos", {}).get("boasVindas") is True and salvo.get("tutoriaisOcultos", {}).get("privacidade") is True,
              f"Concluir não salvou o que foi escolhido: { {k: salvo.get(k) for k in ('configuracaoInicial', 'temaAlfaAceito', 'telemetriaSemIcone', 'botaoFormato')} }")
    verificar(esquema() == "nord" and p.js("() => DealerTema.config().tema") == "nord", "o tema escolhido não ficou")
    # Recarregar: não aparece de novo, nem as boas-vindas antigas
    pg.reload(wait_until="domcontentloaded")
    if not p.args.extensao:
        p.instalar_script()
    p.esperar_js("() => window.__dealerFluxoCarregado", 20000)
    p.esperar(3000)
    verificar(not p.js("() => !!document.querySelector('.dbtAssistente, .barraTarefasTutorial')"), "a configuração inicial (ou as boas-vindas) apareceu de novo")
    # Quem já usava (configuração salva de antes da 2.0): aviso da versão nova e as próprias configurações nos campos
    p.preparar(config={"alturaBarra": 40, "botaoMeioFecha": False, "buscaMenuPosicao": "alto", "configuracaoInicial": 0,
                       "tutoriaisOcultos": {"boasVindas": True, "privacidade": True}}, mostrar_tutoriais=True)
    p.esperar_js("() => !!document.querySelector('.dbtAssistente')", 8000, "a configuração inicial não apareceu para quem já usava")
    p.esperar(500)
    verificar(pg.locator(".dbtNovidade20").is_visible() and "2.0" in pg.locator(".dbtNovidade20").inner_text(),
              "quem já usava deveria ver o aviso da versão 2.0")
    verificar(p.js("""() => [document.querySelector('[name="alturaBarra"][value="40"]').checked,
                             document.querySelector('[name="botaoMeioFecha"]').checked,
                             document.querySelector('[name="buscaMenuPosicao"][value="alto"]').checked]""") == [True, False, True],
              "os campos não mostram as configurações que a pessoa já tinha")
    # Fechar sem concluir: volta o tema e marca como vista, sem mudar o resto
    proximo()
    pg.locator('.dbtModoTema[data-modo="claro"]').click()
    p.esperar(900)
    verificar(esquema() == "github-light", "o modo Claro não aplicou o GitHub Light")
    pg.locator(f"{janela} .x-tool-close").click()
    p.esperar(900)
    salvo = p.config_salva()
    verificar(esquema() is None and salvo.get("configuracaoInicial", 0) >= 2 and salvo.get("alturaBarra") == 40,
              f"fechar não voltou o tema ou não marcou como vista (tema {esquema()}, {salvo.get('configuracaoInicial')})")
    # Vista uma vez, abrir de novo pelo menu não mostra mais o aviso da 2.0
    p.menu_engrenagem("Configuração inicial...")
    p.esperar_js("() => !!document.querySelector('.dbtAssistente')", 8000, "a configuração inicial não abriu pelo menu")
    verificar(not pg.locator(".dbtNovidade20").is_visible(), "o aviso da 2.0 apareceu de novo depois de visto")
    pg.locator(f"{janela} .x-tool-close").click()
    p.esperar(600)


@teste("Barra aparece com janelas, não esconde os itens da barra de status e some quando todas fecham")
def layout_barra(p):
    p.preparar()
    altura_original = p.js("() => oW5Portal.statusbar.getHeight()")
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    p.esperar(500)
    verificar(p.js("() => document.getElementById('barraDeTarefas').style.display !== 'none'"), "barra não apareceu")
    verificar(p.js("() => document.querySelectorAll('#barraDeTarefas button[data-window-id]').length") == 2, "deveria ter 2 botões")
    p.verificar_na_tela("#barraDeTarefas", "barra de tarefas")
    p.verificar_na_tela("#W5-minimized-menu", "botão Minimizadas do portal (barra de status)")
    p.verificar_na_tela("#barraTarefasBotaoStatus", "botão da engrenagem")
    sb = p.caixa(".x-toolbar:has(#W5-minimized-menu)")
    verificar(abs(sb["bottom"] - sb["h"]) <= 1, f"barra de status não está colada no rodapé (base {sb['bottom']:.0f}, tela {sb['h']})")
    jan = p.caixa(f"#{b}")
    verificar(jan["bottom"] <= sb["top"] + 1, "janela maximizada passa por cima da barra de status")
    p.js("() => oW5Portal.closeAllWindows()")
    p.esperar(600)
    verificar(p.js("() => oW5Portal.statusbar.getHeight()") == altura_original, "barra de status não voltou ao tamanho original")
    verificar(p.js("() => document.getElementById('barraDeTarefas').style.display === 'none'"), "barra continuou visível sem janelas")


@teste("Clicar nos botões alterna a janela da frente (z-index e janela ativa do ExtJS)")
def alternar_janelas(p):
    p.preparar()
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    p.restaurar_tamanho(a, 300, 220)   # janelas sobrepostas, mas com os dois títulos visíveis
    p.restaurar_tamanho(b, 20, 60)
    for janela, outra in ((a, b), (b, a), (a, b)):
        p.botao(janela).click()
        p.esperar(300)
        verificar(p.ativa() == janela, f"{janela} deveria estar ativa")
        verificar(p.zindex(janela) > p.zindex(outra), f"{janela} deveria estar na frente de {outra}")
        verificar("ativo" in p.classes_botao(janela) and "ativo" not in p.classes_botao(outra), "destaque do botão errado")
    # Clique no título da outra janela (pelo portal): o botão acompanha
    p.page.locator(f"#{b} .x-window-header-text").click()
    p.esperar(300)
    verificar("ativo" in p.classes_botao(b), "botão não acompanhou o clique no título da janela")


@teste("Minimizar pelo portal e restaurar pela barra mantém o contador 'Minimizadas' certo")
def minimizar_restaurar(p):
    p.preparar()
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    # Mesmo com o aviso de fluxos na tela (canto superior direito), os botões da janela ficam livres
    p.page.locator(f"#{b} .x-tool-minimize").click(timeout=5000)
    p.esperar(800)
    verificar("botaoMinimizado" in p.classes_botao(b), "botão não ficou como minimizado")
    verificar(p.minimizadas() == "Minimizadas (1)", f"contador errado: {p.minimizadas()}")
    p.botao(b).click()
    p.esperar(800)
    verificar(p.ativa() == b and p.minimizadas() == "Minimizadas (0)", f"não restaurou direito ({p.minimizadas()})")
    p.page.locator(".minimizeAll").first.click()
    p.esperar(900)
    verificar(p.minimizadas() == "Minimizadas (2)", f"Minimizar todas: contador {p.minimizadas()}")
    p.botao(a).click()
    p.esperar(800)
    p.botao(b).click()
    p.esperar(800)
    verificar(p.minimizadas() == "Minimizadas (0)", f"depois de restaurar as duas: {p.minimizadas()}")
    itens = p.js("() => oW5Portal.statusbar.minimizedWindows.items.items.filter(i => !i.hidden).length")
    verificar(itens == 0, f"sobraram {itens} itens no menu Minimizadas")


@teste("Atalhos de teclado (padrão) funcionam com o cursor dentro da tela: Alt+Q/E, Alt+Shift+número, Alt+S, Alt+Shift+D/W/C")
def atalhos(p):
    p.preparar()
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    p.botao(a).click()
    p.esperar(300)
    p.tela(a).locator("#vPESSOA_NOME").click()  # cursor dentro da tela
    teclado = p.page.keyboard
    teclado.press("Alt+KeyE"); p.esperar(500)
    verificar(p.ativa() == b, "Alt+E não foi para a janela da direita")
    teclado.press("Alt+KeyE"); p.esperar(500)
    verificar(p.ativa() == a, "Alt+E não deu a volta para a primeira")
    teclado.press("Alt+KeyQ"); p.esperar(500)
    verificar(p.ativa() == b, "Alt+Q não funcionou")
    teclado.press("Alt+Shift+Digit1"); p.esperar(500)
    verificar(p.ativa() == a, "Alt+Shift+1 não funcionou")
    teclado.press("Alt+KeyS"); p.esperar(800)
    verificar("botaoMinimizado" in p.classes_botao(a), "Alt+S não minimizou")
    teclado.press("Alt+Shift+Digit1"); p.esperar(800)
    verificar(p.ativa() == a and "botaoMinimizado" not in p.classes_botao(a), "Alt+Shift+1 não restaurou a janela minimizada")
    p.tela(a).locator("#vPESSOA_NOME").click()
    teclado.press("Alt+Shift+KeyD")
    p.esperar_js("() => oW5Portal.windows.length === 3", 10000, "Alt+Shift+D não duplicou a janela")
    p.esperar_tela_carregada(p.ativa())
    teclado.press("Alt+Shift+KeyW")
    p.esperar_js("() => oW5Portal.windows.length === 2", 10000, "Alt+Shift+W não fechou a janela ativa")
    p.tela(a).locator("#vPESSOA_NOME").click()
    teclado.press("Alt+Shift+KeyC")
    p.esperar_js("() => !!document.querySelector('.x-window.barraTarefasJanela .barraTarefasConfig')", 5000, "Alt+Shift+C não abriu as configurações")
    p.page.get_by_role("button", name="Cancelar").click()


@teste("Duplicar cria uma janela de verdade; botão do meio fecha; Alt+Shift+T e o menu reabrem")
def duplicar_reabrir(p):
    p.preparar()
    a = p.abrir_pesquisas()
    p.menu_contexto(a)
    p.item_menu("Duplicar").click()
    p.esperar_js(f"() => oW5Portal.windows.length === 2", 10000, "a cópia não abriu")
    copia = p.js("() => oW5Portal.windows[1].id")
    verificar(p.js(f"() => Ext.getCmp('{copia}') instanceof Ext.Window"), "a cópia não é uma Ext.Window")
    verificar("(Cópia)" in p.js(f"() => Ext.getCmp('{copia}').title"), "título da cópia sem '(Cópia)'")
    p.esperar_tela_carregada(copia)
    verificar(p.url_tela(copia) == p.url_tela(a), "a cópia não abriu a mesma tela")
    p.botao(copia).click(button="middle")
    p.esperar(700)
    verificar(p.js("() => oW5Portal.windows.length") == 1 and p.botao(copia).count() == 0, "botão do meio não fechou a janela")
    p.botao(a).click()
    p.page.keyboard.press("Alt+Shift+KeyT")
    p.esperar_js("() => oW5Portal.windows.length === 2", 10000, "Alt+Shift+T não reabriu")
    nova = p.js("() => oW5Portal.windows[1].id")
    p.esperar_tela_carregada(nova)
    p.botao(nova).click(button="middle")
    p.esperar(700)
    p.page.locator("#barraTarefasBotaoStatus").click()
    p.esperar(300)
    p.item_menu("Reabrir janela fechada").hover()
    p.esperar(500)
    p.item_menu("(Cópia)", exato=False).click()
    p.esperar_js("() => oW5Portal.windows.length === 2", 10000, "o menu da engrenagem não reabriu")


@teste("Menu de contexto: ícones, título alinhado e fecha ao clicar dentro de uma tela")
def menu_contexto(p):
    p.preparar()
    a = p.abrir_pessoas()
    p.menu_contexto(a)
    medidas = p.js("""() => { const m = [...document.querySelectorAll('.x-menu')].find(x => x.offsetWidth && x.querySelector('.barraTarefasMenuTitulo'));
        if (!m) return null;
        const t = m.querySelector('.barraTarefasMenuTitulo'), txt = m.querySelector('.x-menu-item-text');
        const icones = [...m.querySelectorAll('img.dbt-ico')];
        const r = e => e.getBoundingClientRect();
        return {
            recuoTitulo: r(t).left + parseFloat(getComputedStyle(t).paddingLeft), textoItem: r(txt).left,
            icones: icones.length, semImagem: icones.filter(i => { const cs = getComputedStyle(i); return !/url[(]/.test(cs.webkitMaskImage || cs.maskImage || ''); }).length,
            desalinhados: icones.filter(i => { const a = i.closest('a').querySelector('.x-menu-item-text');
                return Math.abs((r(i).top + r(i).height / 2) - (r(a).top + r(a).height / 2)) > 3; }).length,
            menu: [r(m).top, r(m).bottom, r(m).left, r(m).right, innerWidth, innerHeight]
        } }""")
    verificar(medidas is not None, "menu de contexto não abriu")
    verificar(abs(medidas["recuoTitulo"] - medidas["textoItem"]) <= 2, f"título desalinhado: {medidas['recuoTitulo']:.0f} vs {medidas['textoItem']:.0f}")
    verificar(medidas["icones"] >= 5 and medidas["semImagem"] == 0, f"ícones faltando ({medidas})")
    verificar(medidas["desalinhados"] == 0, f"{medidas['desalinhados']} ícones desalinhados com o texto")
    t, b, l, r, w, h = medidas["menu"]
    verificar(t >= 0 and b <= h and l >= 0 and r <= w, "menu de contexto sai da tela")
    p.tela(a).locator("body").click(position={"x": 600, "y": 300})
    p.esperar(400)
    verificar(not p.js("() => [...document.querySelectorAll('.x-menu')].some(m => m.offsetWidth && m.querySelector('.barraTarefasMenuTitulo') && getComputedStyle(m).visibility !== 'hidden')"),
              "o menu continuou aberto depois do clique dentro da tela")


@teste("Arrastar e redimensionar rápido, soltando o mouse sobre outra janela, funciona")
def arrastar_redimensionar(p):
    p.preparar()
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    w, h = p.page.viewport_size["width"], p.page.viewport_size["height"]
    p.restaurar_tamanho(a, int(w * 0.45), int(h * 0.45))
    p.restaurar_tamanho(b, 20, 80)
    p.botao(b).click()
    p.esperar(300)
    # Redimensionar rápido pelo canto inferior direito, soltando sobre a outra janela
    inicial = p.posicao(b)
    caixa = p.page.locator(f"#{b}").bounding_box()
    cx, cy = caixa["x"] + caixa["width"] - 2, caixa["y"] + caixa["height"] - 2
    p.page.mouse.move(cx, cy)
    p.page.mouse.down()
    p.mover_mouse_humano(cx, cy, cx - 150, cy - 80)
    p.page.mouse.up()
    p.esperar(600)
    menor = p.posicao(b)
    verificar(menor[2] <= inicial[2] - 120 and menor[3] <= inicial[3] - 60, f"redimensionar rápido não funcionou: {inicial[2:]} -> {menor[2:]}")
    # Arrastar rápido pelo título, soltando sobre a outra janela
    antes = p.posicao(b)
    cab = p.page.locator(f"#{b} .x-window-header").bounding_box()
    x, y = cab["x"] + 120, cab["y"] + 8
    p.page.mouse.move(x, y)
    p.page.mouse.down()
    p.mover_mouse_humano(x, y, x + 200, y + 120)
    p.page.mouse.up()
    p.esperar(600)
    depois = p.posicao(b)
    verificar(depois[0] > -1000, f"a janela sumiu depois do arrasto rápido (posição {depois[:2]})")
    verificar(abs((depois[0] - antes[0]) - 200) <= 25 and abs((depois[1] - antes[1]) - 120) <= 25, f"não moveu certo: {antes[:2]} -> {depois[:2]}")
    verificar(p.js("() => !document.body.classList.contains('barraTarefasArrastando')"), "iframes continuaram sem receber o mouse")


@teste("Botão 'Início' tem a aparência dos botões do portal e volta a tela para a página inicial")
def voltar_inicio(p):
    p.preparar()
    a = p.abrir_pessoas()
    tela = p.tela(a)
    tela.locator("#vPESSOA_CODIGO").fill("1")
    tela.locator("#IMGREFRESH").click()
    tela.locator("#vUPDATE_0001").wait_for(timeout=15000)
    tela.locator("#vUPDATE_0001").click()  # abre o cadastro (não salva nada)
    p.esperar_js(f"() => document.querySelector('#{a} iframe').contentWindow.location.href.includes('wp_pessoa.aspx')", 15000, "Modifica não abriu o cadastro")
    p.esperar_tela_carregada(a)
    ferramenta = p.js(f"""() => {{ const t = document.querySelector('#{a} .x-tool-dbt-inicio'), imp = document.querySelector('#{a} .x-tool-W5Portal_Icon_Print');
        const ct = getComputedStyle(t), ci = getComputedStyle(imp);
        return {{ visivel: t.offsetWidth > 0, fundo: ct.backgroundImage, fundoImprimir: ci.backgroundImage,
                  icone: getComputedStyle(t, '::before').content, alturaIgual: Math.abs(t.offsetHeight - imp.offsetHeight) <= 2 }} }}""")
    verificar(ferramenta["visivel"], "botão Início não está visível")
    verificar(ferramenta["icone"] not in ("none", "normal", '""'), "botão Início sem ícone")
    if ferramenta["fundoImprimir"] != "none":
        verificar(ferramenta["fundo"] == ferramenta["fundoImprimir"], "botão Início sem o mesmo fundo do botão Imprimir")
    verificar(ferramenta["alturaIgual"], "botão Início com tamanho diferente do botão Imprimir")
    p.page.locator(f"#{a} .x-tool-dbt-inicio").click()
    p.esperar_js(f"() => document.querySelector('#{a} iframe').contentWindow.location.href.includes('wp_pessoaconsulta.aspx')", 15000, "não voltou para wp_pessoaconsulta.aspx")


@teste("Indicador de carregamento aparece durante a consulta e o ✔ quando termina em segundo plano", so_chromium=True)
def indicador_carregamento(p):
    p.preparar()
    a = p.abrir_pessoas()
    b = p.abrir_pesquisas()
    p.botao(a).click()
    p.esperar(300)
    p.latencia(2500)
    try:
        p.tela(a).locator("#IMGREFRESH").click(no_wait_after=True)
        p.esperar(700)
        verificar("carregando" in p.classes_botao(a), "indicador de carregamento não apareceu")
        p.page.keyboard.press("Alt+KeyE")
        p.esperar(300)
        verificar(p.ativa() == b, "não trocou de janela durante a consulta")
        p.esperar_js(f"() => document.querySelector('#barraDeTarefas button[data-window-id=\"{a}\"]').classList.contains('concluido')",
                     10000, "o ✔ de concluído não apareceu")
        verificar("carregando" not in p.classes_botao(a), "indicador continuou depois de terminar")
    finally:
        p.latencia(0)
    p.botao(a).click()
    p.esperar(300)
    verificar("concluido" not in p.classes_botao(a), "o ✔ não sumiu ao voltar para a janela")
