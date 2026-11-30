"""Testes da janela de configurações e da aparência dos botões."""
import json
import re
from nucleo import CHAVE_CONFIG, esperar_portal, teste, verificar


@teste("Configurações: cabem na tela, gravam atalho, avisam conflito, aplicam altura e persistem")
def configuracoes(p):
    p.preparar()
    p.abrir_pessoas()
    p.menu_engrenagem("Configurações...")
    p.verificar_na_tela(".x-window.barraTarefasJanela", "janela de configurações")
    salvar = p.page.get_by_role("button", name="Salvar")
    verificar(salvar.is_visible(), "botão Salvar não está visível")
    cfg = p.page.locator(".barraTarefasConfig")
    # Cada aba cabe na janela, e a janela na tela
    for aba in ("barra", "telas", "fluxos", "atalhos", "privacidade", "sobre"):
        p.aba_config(aba)
        p.verificar_na_tela(".x-window.barraTarefasJanela", f"janela de configurações (aba {aba})")
        verificar(salvar.is_visible(), f"botão Salvar não está visível na aba {aba}")
    # Aba Café: QR code do Pix carregado e o "copia e cola" com o código (CRC conferido pelo gerar_pix.py)
    p.aba_config("sobre")
    sobre = cfg.locator('[data-painel="sobre"]').inner_text()
    versao_tema = p.js("() => window.DealerTema ? DealerTema.versao : null")
    versao = re.search(r"Versão (\d+\.\d+\.\d+)", sobre)
    verificar(versao, f"a aba Sobre não mostra a versão: {sobre[:120]!r}")
    verificar(not versao_tema or versao_tema == versao.group(1), f"versão do tema ({versao_tema}) diferente da extensão ({versao.group(1)})")
    verificar("Igor Lima" in sobre and "igor.lima@grupogr7.com.br" in sobre and "Doações" in sobre and "bloqueado" in sobre,
              "a aba Sobre está sem autor, contato ou o texto das doações")
    verificar(p.js("() => { const i = document.querySelector('.dbtPixQr'); return i.complete && i.naturalWidth > 0; }"),
              "o QR code do Pix não carregou")
    pix = cfg.locator(".dbtPixCodigo").input_value()
    verificar(pix.startswith("000201") and "BR.GOV.BCB.PIX" in pix and pix[-8:-4] == "6304", f"código Pix estranho: {pix!r}")
    p.aba_config("atalhos")
    cfg.locator('input.dbtAtalho[data-acao="fechar"]').click()
    p.page.keyboard.press("KeyQ")
    verificar("Ctrl ou Alt" in cfg.locator('input.dbtAtalho[data-acao="fechar"]').input_value(), "aceitou atalho sem Ctrl/Alt")
    p.page.keyboard.press("Escape")
    cfg.locator('input.dbtAtalho[data-acao="duplicar"]').click()
    p.page.keyboard.press("Alt+KeyQ")          # o mesmo da janela da esquerda
    salvar.click()
    p.esperar(500)
    verificar(p.page.locator(".x-window-dlg").is_visible(), "não avisou o atalho repetido")
    p.page.locator(".x-window-dlg").get_by_role("button").first.click()
    cfg.locator('[data-limpar="duplicar"]').click()
    cfg.locator('input.dbtAtalho[data-acao="proxima"]').click()
    p.page.keyboard.press("Alt+Shift+KeyL")
    altura_antes = p.js("() => oW5Portal.statusbar.getHeight()")
    p.aba_config("barra")
    cfg.locator('input[name="alturaBarra"]').fill("40")
    salvar.click()
    p.esperar(600)
    verificar(p.js("() => oW5Portal.statusbar.getHeight()") == altura_antes + 8, "altura da barra não foi aplicada")
    salvo = p.config_salva()
    verificar(salvo.get("atalhos", {}).get("proxima") == "Alt+Shift+KeyL" and salvo.get("alturaBarra") == 40, "configuração não foi salva")
    p.verificar_na_tela("#W5-minimized-menu", "botão Minimizadas com a barra mais alta")
    # Persistência: recarrega sem mexer no localStorage
    p.page.reload(wait_until="domcontentloaded")
    if not p.args.extensao:
        p.instalar_script()
    p.esperar_js("() => window.__dealerFluxoCarregado", 20000)
    p.esperar(1500)
    b = p.abrir_pessoas()
    c = p.abrir_pesquisas()
    p.botao(b).click()
    p.page.keyboard.press("Alt+Shift+KeyL")
    p.esperar(500)
    verificar(p.ativa() == c, "atalho gravado não funciona depois de recarregar")
    p.menu_engrenagem("Configurações...")
    p.aba_config("barra")
    p.page.get_by_role("button", name="Restaurar padrões").click()
    p.esperar(400)
    p.page.locator(".x-window-dlg").get_by_role("button").first.click()  # Sim/Yes
    p.esperar(500)
    verificar(p.config_salva().get("atalhos", {}).get("proxima") == "Alt+KeyE", "Restaurar padrões não funcionou")


@teste("Aparência dos botões: estilos prontos, prévia e barra na hora, Cancelar volta, Salvar grava, círculo com iniciais")
def aparencia_botoes(p):
    p.preparar()
    a = p.abrir_pessoas()
    p.abrir_pesquisas()
    classes = lambda sel: p.js(f"() => [...document.querySelector('{sel}').classList].filter(c => /^dbt[featnh]-/.test(c)).sort()")
    padrao = ["dbta-cor", "dbte-solido", "dbtf-reto", "dbth-nenhum", "dbtn-nenhum"]
    verificar(classes("#barraDeTarefas") == padrao, f"classes iniciais da barra: {classes('#barraDeTarefas')}")
    p.menu_engrenagem("Configurações...")
    p.aba_config("barra")
    cfg = p.page.locator(".barraTarefasConfig")
    verificar(cfg.locator('select[name="botaoPronto"]').input_value() == "classico", "o padrão não aparece como Clássico")
    cfg.locator('select[name="botaoPronto"]').select_option("setas")
    p.esperar(300)
    setas = ["dbta-cor", "dbte-brilhante", "dbtf-divisa", "dbth-reflexo", "dbtn-deslizar"]
    verificar(classes("#barraDeTarefas") == setas, f"a barra não mudou na hora: {classes('#barraDeTarefas')}")
    verificar(classes(".dbtPreviaBarra") == setas, "a prévia não mudou")
    verificar(cfg.locator('select[name="botaoFormato"]').input_value() == "divisa", "o estilo pronto não preencheu o formato")
    cfg.locator('select[name="botaoAtivo"]').select_option("pulsar")
    p.esperar(200)
    verificar(cfg.locator('select[name="botaoPronto"]').input_value() == "", "mudar um campo não virou Personalizado")
    # Clicar num botão da prévia o torna o ativo
    cfg.locator(".dbtPreviaBarra button").nth(1).click()
    verificar(p.js("() => document.querySelectorAll('.dbtPreviaBarra button')[1].classList.contains('ativo')"), "a prévia não trocou o ativo")
    p.page.get_by_role("button", name="Cancelar").click()
    p.esperar(500)
    verificar(classes("#barraDeTarefas") == padrao, f"Cancelar não voltou a aparência: {classes('#barraDeTarefas')}")
    # Salvar: círculo com as iniciais
    p.menu_engrenagem("Configurações...")
    p.aba_config("barra")
    cfg.locator('select[name="botaoFormato"]').select_option("circulo")
    cfg.locator('select[name="botaoEstilo"]').select_option("vidro")
    p.page.get_by_role("button", name="Salvar").click()
    p.esperar(600)
    salvo = p.config_salva()
    verificar(salvo.get("botaoFormato") == "circulo" and salvo.get("botaoEstilo") == "vidro", f"não salvou: {salvo}")
    verificar("dbtf-circulo" in classes("#barraDeTarefas"), "a barra não ficou com o formato salvo")
    ini = p.js(f"() => document.querySelector('#barraDeTarefas button[data-window-id=\"{a}\"]').dataset.iniciais")
    verificar(ini == "PE", f"iniciais de Pessoas: {ini!r}")
    largura = p.js(f"() => document.querySelector('#barraDeTarefas button[data-window-id=\"{a}\"]').offsetWidth")
    verificar(largura < 40, f"o botão em círculo está largo demais: {largura}px")
    # Doca (enfeite) só nos formatos que encaixam nela; aba pendurada na linha de cima da barra de status
    def forma(f):
        p.js(f"""() => {{ const c = document.getElementById('barraDeTarefas');
            [...c.classList].filter(x => x.startsWith('dbtf-')).forEach(x => c.classList.remove(x)); c.classList.add('dbtf-{f}'); }}""")
        p.esperar(200)
    doca = lambda: p.js("() => { const d = getComputedStyle(document.getElementById('barraDeTarefas'), '::before'); return d.content !== 'none' && parseFloat(d.width) > 0; }")
    for f, tem in (("divisa", True), ("inclinado", True), ("etiqueta", True), ("pontas", True), ("reto", False), ("seta", False), ("aba", False)):
        forma(f)
        verificar(doca() == tem, f"formato {f}: doca {'faltando' if tem else 'sobrando'}")
    forma("aba")
    topos = p.js(f"""() => [oW5Portal.statusbar.getEl().dom.getBoundingClientRect().top,
        document.querySelector('#barraDeTarefas button[data-window-id="{a}"]').getBoundingClientRect().top]""")
    verificar(0 <= topos[1] - topos[0] <= 1.5, f"a aba não está pendurada na linha de cima da barra de status (barra {topos[0]}, aba {topos[1]})")
    forma("circulo")
    p.menu_engrenagem("Configurações...")
    p.aba_config("barra")
    p.page.get_by_role("button", name="Restaurar padrões").click()
    p.esperar(400)
    p.page.locator(".x-window-dlg").get_by_role("button").first.click()
    p.esperar(500)
    verificar(classes("#barraDeTarefas") == padrao, "Restaurar padrões não voltou a aparência")


@teste("Configurações: busca (edita direto no resultado), Tutoriais e ícones nas abas; fluxos desligados só em instalação nova; aviso sem links")
def config_busca(p):
    pg = p.page
    def recarregar(cfg):
        if cfg is None:
            p.js(f"() => localStorage.removeItem('{CHAVE_CONFIG}')")
        else:
            p.js("([c, v]) => localStorage.setItem(c, v)", [CHAVE_CONFIG, json.dumps(cfg)])
        pg.reload(wait_until="domcontentloaded")
        esperar_portal(pg)
        if not p.args.extensao:
            p.instalar_script()
        p.esperar_js("() => window.__dealerFluxoCarregado && document.getElementById('barraTarefasBotaoStatus')", 20000)
        p.esperar(1500)
        for _ in range(3):                   # boas-vindas e, um segundo depois de fechar, o aviso de estatísticas
            p.js("() => Ext.WindowMgr.each(w => { if (w.el && w.el.hasClass('barraTarefasJanela')) w.close(); })")
            p.esperar(1300)
    def fluxos_ligados():
        p.menu_engrenagem("Configurações...")
        p.aba_config("fluxos")
        p.esperar(400)
        if pg.get_by_role("button", name="Entendi").is_visible():     # tutorial dos fluxos (instalação nova)
            pg.get_by_role("button", name="Entendi").click()
            p.esperar(400)
        ligado = pg.locator('.barraTarefasConfig [data-painel="fluxos"] input[name="ativo"]').is_checked()
        pg.get_by_role("button", name="Cancelar").click()
        p.esperar(400)
        return ligado
    ocultos = {"boasVindas": True, "fluxos": True, "privacidade": True}
    # Instalação nova: notificação de fluxos desligada (a engrenagem continua com "Notificação de fluxos...")
    p.preparar()
    recarregar(None)
    verificar(not fluxos_ligados(), "a notificação de fluxos veio ligada numa instalação nova")
    pg.locator("#barraTarefasBotaoStatus").click()
    p.esperar(300)
    verificar(p.item_menu("Notificação de fluxos...").is_visible(), "a engrenagem não tem mais 'Notificação de fluxos...'")
    p.js("() => Ext.menu.MenuMgr.hideAll()")
    # Instalação antiga que nunca mexeu na notificação: continua ligada; quem desligou continua desligado
    recarregar({"tutoriaisOcultos": ocultos, "fluxos": {"som": False}})
    verificar(fluxos_ligados(), "a notificação foi desligada numa instalação que já existia")
    recarregar({"tutoriaisOcultos": ocultos, "fluxos": {"ativo": False}})
    verificar(not fluxos_ligados(), "a notificação desligada pelo usuário foi religada")

    # Busca nas configurações
    p.preparar()
    p.menu_engrenagem("Configurações...")
    cfg = pg.locator(".barraTarefasConfig")
    icones = p.js("""() => [...document.querySelectorAll('.barraTarefasConfig .dbtAba')].map(a => {
        const i = a.querySelector('.dbtAbaIco'); return !!i && getComputedStyle(i).webkitMaskImage !== 'none'; })""")
    verificar(icones and all(icones), f"abas sem ícone: {icones}")
    busca = cfg.locator(".dbtCampoBuscaConfig")
    busca.fill("volume")
    p.esperar(300)
    visiveis = p.js("""() => [...document.querySelectorAll('.barraTarefasConfig .dbtAbaPainel')]
        .filter(x => x.offsetParent).map(x => x.dataset.painel)""")
    verificar(visiveis == ["fluxos"], f"buscar 'volume' mostrou as abas {visiveis}")
    volume = cfg.locator('input[name="volume"]')
    verificar(volume.is_visible(), "o campo do volume não aparece no resultado")
    verificar(not cfg.locator('input[name="intervaloAtualizacao"]').is_visible(), "linhas que não batem continuam visíveis")
    volume.fill("40")
    busca.fill("xyzzy")
    p.esperar(200)
    verificar(cfg.locator(".dbtSemResultado").is_visible(), "busca sem resultado não avisou")
    busca.fill("atalhos")                    # o nome da aba: a aba inteira
    p.esperar(200)
    verificar(cfg.locator('[data-painel="atalhos"] input.dbtAtalho').count() >= 9 and
              cfg.locator('[data-painel="atalhos"] input.dbtAtalho[data-acao="fechar"]').is_visible(), "buscar o nome da aba não mostrou a aba")
    busca.fill("som volume")                 # o nome do grupo (Som) conta junto com o da linha
    p.esperar(200)
    verificar(volume.is_visible() and not cfg.locator('input[name="som"]').is_visible(),
              "'som volume' não achou só a linha do volume (no grupo Som)")
    busca.fill("BOTAO MEIO")                 # maiúsculas e sem acento
    p.esperar(200)
    verificar(cfg.locator('input[name="botaoMeioFecha"]').is_visible(), "a busca diferencia maiúsculas/acentos")
    busca.press("Escape")
    p.esperar(200)
    verificar(busca.input_value() == "" and "dbtBuscando" not in (cfg.get_attribute("class") or ""), "Esc não limpou a busca")
    verificar(cfg.locator(".x-window") .count() == 0 and pg.locator(".x-window.barraTarefasJanela").is_visible(), "Esc fechou a janela")
    busca.fill("som")
    cfg.locator('.dbtAba[data-aba="barra"]').click()  # clicar numa aba sai da busca
    p.esperar(200)
    verificar(busca.input_value() == "" and cfg.locator('[data-painel="barra"]').is_visible() and
              not cfg.locator('[data-painel="fluxos"]').is_visible(), "clicar numa aba não saiu da busca")
    pg.get_by_role("button", name="Salvar").click()
    p.esperar(600)
    verificar(p.config_salva()["fluxos"]["volume"] == 40, "o campo mudado no resultado da busca não foi salvo")

    # Tutoriais
    p.menu_engrenagem("Configurações...")
    pg.get_by_role("button", name="Tutoriais").click()
    p.esperar(400)
    for item, titulo in (("Boas-vindas e aviso", "Bem-vindo"), ("Notificação de fluxos", "notificação de fluxos"),
                         ("Estatísticas de uso (privacidade)", "Estatísticas")):
        if not p.item_menu(item).is_visible():
            pg.get_by_role("button", name="Tutoriais").click()
            p.esperar(400)
        p.item_menu(item).click()
        p.esperar(600)
        janela = pg.locator(".x-window.barraTarefasJanela", has=pg.locator(".barraTarefasTutorial")).last
        verificar(janela.is_visible() and titulo in janela.locator(".x-window-header-text").inner_text(), f"o tutorial '{item}' não abriu")
        janela.get_by_role("button").last.click()
        p.esperar(500)
    verificar(pg.locator(".x-window.barraTarefasJanela .barraTarefasConfig").is_visible(), "fechar o tutorial fechou as configurações")
    pg.get_by_role("button", name="Cancelar").click()
    p.esperar(400)

    # Aviso de fluxos sem links: clicar na linha do fluxo só fecha
    p.preparar(config={"fluxos": {"ativo": True, "notificarAoAbrir": True, "linksAviso": False}})
    # Na máquina do GitHub a Caixa de Entrada demora mais para carregar
    p.esperar_js("() => !!document.querySelector('.barraTarefasNotificacao.visivel')", 45000, "o aviso de fluxos não apareceu")
    p.esperar(600)
    aviso = pg.locator(".barraTarefasNotificacao.visivel")
    verificar(aviso.locator(".dbtLinhaFluxo, [data-chave], .dbtAcoes").count() == 0, "o aviso tem links com a opção desligada")
    aviso.locator(".dbtLinhas > div").first.click()
    p.esperar(700)
    verificar(pg.locator(".barraTarefasNotificacao.visivel").count() == 0, "clicar no aviso não fechou")
    verificar(not p.fluxos_marcados(), "clicar no aviso sem links abriu o fluxo")


@teste("Ajuda [?]: passar o mouse mostra a explicação (e, com a extensão, a animação); Esc fecha; clicar deixa aberta; todas as animações existem no pacote")
def ajuda_animacoes(p):
    pg = p.page
    p.preparar()
    p.menu_engrenagem("Configurações...")
    p.esperar(600)
    nomes = p.js("() => [...document.querySelectorAll('.barraTarefasConfig .dbtAjuda')].map(b => b.dataset.ajuda)")
    verificar({"barra", "indicador", "avisos-tela", "busca-menu", "busca-listas"} <= set(nomes), f"[?] nas configurações: {nomes}")
    pg.locator('.dbtAjuda[data-ajuda="barra"]').hover()
    p.esperar_js("() => !!document.getElementById('dbtAjudaPop')", 3000, "passar o mouse no [?] não mostrou a ajuda")
    verificar("Barra de tarefas" in pg.locator("#dbtAjudaPop > b").inner_text() and "botão do meio" in pg.locator("#dbtAjudaPop p").inner_text(),
              "a ajuda não tem o título e a explicação da barra")
    if p.args.extensao:
        p.esperar_js("() => { const i = document.querySelector('#dbtAjudaPop img'); return i && i.naturalWidth > 100; }", 8000,
                     "a animação não carregou do pacote da extensão")
        for nome in nomes:
            ok = p.js("""(nome) => new Promise(r => { const id = 't' + Math.random(); const ouvir = (e) => { const d = JSON.parse(e.detail);
                if (d.id !== id) return; document.removeEventListener('dealerfluxo:telemetria-resposta', ouvir); r(typeof d.resposta === 'string' && d.resposta.length > 1000); };
                document.addEventListener('dealerfluxo:telemetria-resposta', ouvir);
                document.dispatchEvent(new CustomEvent('dealerfluxo:telemetria', { detail: JSON.stringify({ tipo: 'ajuda', id, nome }) })); })""", nome)
            verificar(ok, f"a animação {nome} não veio do pacote")
    pg.keyboard.press("Escape")
    p.esperar(300)
    verificar(not p.js("() => !!document.getElementById('dbtAjudaPop')"), "Esc não fechou a ajuda")
    verificar(pg.locator(".x-window.barraTarefasJanela").is_visible(), "Esc da ajuda fechou as configurações")
    pg.locator('.dbtAjuda[data-ajuda="indicador"]').click()
    pg.mouse.move(5, 5)
    p.esperar(700)
    verificar(p.js("() => !!document.getElementById('dbtAjudaPop')"), "clicar no [?] não deixou a ajuda aberta")
    pg.get_by_role("button", name="Cancelar").click()

