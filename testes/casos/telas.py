"""Testes do que o Fluxo faz dentro das telas: avisos, busca no menu e nas listas, documentos da OS, relatórios."""
import os
import re
import time
from nucleo import Falha, teste, verificar


@teste("Avisos das telas: cartão no meio com 'Copiar erro' e 'Fechar' à direita, clicar fecha, vai para a pílula 'Aviso' depois de 3 s (configurável), opção para desligar")
def aviso_tela(p):
    p.preparar()
    a = p.abrir_pessoas()
    p.esperar(1500)
    frame = p.page.frame_locator(f"#{a} iframe")
    tela = lambda codigo, arg=None: p.page.evaluate(
        f"([id, arg]) => {{ const doc = document.querySelector('#' + id + ' iframe').contentDocument; return ({codigo})(doc, arg); }}", [a, arg])
    verificar(tela("(doc) => !!doc.getElementById('gxErrorViewer')"), "a tela não tem o #gxErrorViewer")
    # A área de transferência de verdade precisa de permissão; aqui guardamos o texto copiado
    tela("(doc) => { const w = doc.defaultView; w.__copiado = null; try { Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { w.__copiado = t; return Promise.resolve(); } } }); } catch (e) {} }")
    afastar = lambda: p.page.mouse.move(5, 300)   # mouse em cima do cartão pausa o tempo
    # Mensagem como o GeneXus escreve (só na cópia da página deste navegador)
    MSG = "Atenção!! Aviso de teste do Dealer/Fluxo."
    MSG2 = "Segunda mensagem de teste."
    escrever = "(doc, msgs) => { doc.getElementById('gxErrorViewer').innerHTML = (msgs || []).map(m => '<div>' + m + '</div>').join(''); }"
    afastar()
    tela(escrever, [MSG])
    p.esperar(700)
    cartao = frame.locator("#dnf-aviso.dnf-visivel")
    verificar(cartao.count() == 1 and MSG in cartao.inner_text(), "o cartão do aviso não apareceu no meio da tela")
    caixa = cartao.bounding_box()
    janela = p.caixa(f"#{a} iframe")
    meio = (janela["left"] + janela["right"]) / 2
    verificar(abs(caixa["x"] + caixa["width"] / 2 - meio) < 30, "o cartão não está centralizado na tela")
    verificar(tela("(doc) => getComputedStyle(doc.querySelector('#gxErrorViewer > div')).borderLeftWidth") == "3px",
              "a mensagem original não ganhou o visual de alerta")
    # Copiar erro: copia o texto e não fecha o cartão
    copiar = frame.locator("#dnf-aviso .dnf-copiar")
    verificar(copiar.inner_text() == "Copiar erro", f"botão de copiar com texto errado: {copiar.inner_text()!r}")
    copiar.click()
    p.esperar(300)
    copiado = p.page.evaluate(f"() => document.querySelector('#{a} iframe').contentWindow.__copiado")
    verificar(copiado == MSG, f"'Copiar erro' copiou {copiado!r}")
    verificar(copiar.inner_text() == "Copiado!", "o botão não mostrou 'Copiado!'")
    verificar(cartao.count() == 1, "clicar em 'Copiar erro' fechou o cartão")
    # Com o mouse em cima, não some; ao sair, vai para a pílula depois de 3 s (padrão)
    p.esperar(3500)
    verificar(cartao.count() == 1, "o cartão sumiu com o mouse em cima dele")
    afastar()
    p.esperar(2500)
    verificar(cartao.count() == 1, "o cartão sumiu antes dos 3 s")
    p.esperar(1300)
    verificar(frame.locator("#dnf-aviso.dnf-visivel").count() == 0, "o cartão não sumiu depois de 3 s")
    pilula = frame.locator("#dnf-aviso-pilula.dnf-visivel")
    verificar(pilula.count() == 1 and pilula.inner_text().strip() == "Aviso", f"a pílula 'Aviso' não apareceu: {pilula.all_inner_texts()}")
    pilula.click()
    p.esperar(600)
    verificar(frame.locator("#dnf-aviso.dnf-visivel").count() == 1, "clicar na pílula não mostrou o cartão de novo")
    caixa_msgs = frame.locator("#dnf-aviso .dnf-msgs").bounding_box()
    caixa_botoes = frame.locator("#dnf-aviso .dnf-acoes").bounding_box()
    verificar(caixa_botoes["x"] >= caixa_msgs["x"] + caixa_msgs["width"] - 1, "os botões não estão à direita do texto")
    # Botão Fechar: vai para a pílula
    frame.locator("#dnf-aviso .dnf-fechar").click()
    p.esperar(700)
    verificar(frame.locator("#dnf-aviso.dnf-visivel").count() == 0, "o botão Fechar não fechou")
    verificar(pilula.count() == 1, "depois de Fechar a pílula não apareceu")
    pilula.click()
    p.esperar(600)
    # Clicar no cartão também fecha na hora
    frame.locator("#dnf-aviso .dnf-msgs").click()
    p.esperar(700)
    verificar(frame.locator("#dnf-aviso.dnf-visivel").count() == 0, "clicar no cartão não fechou")
    verificar(pilula.count() == 1, "depois de clicar no cartão a pílula não apareceu")
    afastar()
    # Duas mensagens: "Copiar erros" copia as duas
    tela(escrever, [MSG, MSG2])
    p.esperar(700)
    verificar(cartao.count() == 1 and copiar.inner_text() == "Copiar erros", "com duas mensagens o botão deveria ser 'Copiar erros'")
    copiar.click()
    p.esperar(300)
    copiado = p.page.evaluate(f"() => document.querySelector('#{a} iframe').contentWindow.__copiado")
    verificar(copiado == MSG + "\n" + MSG2, f"'Copiar erros' copiou {copiado!r}")
    # Mensagem apagada: some tudo
    tela(escrever, [])
    p.esperar(700)
    verificar(frame.locator("#dnf-aviso, #dnf-aviso-pilula").count() == 0, "o aviso não sumiu quando a mensagem foi apagada")
    # Tempo configurável: 1 s
    p.menu_engrenagem("Configurações...")
    p.aba_config("telas")
    p.page.locator('.barraTarefasConfig input[name="avisosTelaSegundos"]').fill("1")
    p.page.get_by_role("button", name="Salvar").click()
    p.esperar(600)
    verificar(p.config_salva().get("avisosTelaSegundos") == 1, f"o tempo não foi salvo: {p.config_salva().get('avisosTelaSegundos')}")
    afastar()
    tela(escrever, [MSG])
    p.esperar(700)
    verificar(cartao.count() == 1, "o cartão não apareceu (tempo de 1 s)")
    p.esperar(1200)
    verificar(cartao.count() == 0 and pilula.count() == 1, "com 1 s o cartão não foi para a pílula")
    tela(escrever, [])
    p.esperar(500)
    # Desligado nas configurações: nada aparece e a mensagem fica com o visual original
    p.menu_engrenagem("Configurações...")
    p.aba_config("telas")
    p.page.locator('.barraTarefasConfig input[name="avisosTela"]').uncheck()
    p.page.get_by_role("button", name="Salvar").click()
    p.esperar(600)
    verificar(p.config_salva().get("avisosTela") is False, "a opção não foi salva")
    tela(escrever, [MSG])
    p.esperar(900)
    verificar(frame.locator("#dnf-aviso").count() == 0, "o cartão apareceu com a opção desligada")
    verificar(tela("(doc) => getComputedStyle(doc.querySelector('#gxErrorViewer > div')).borderLeftWidth") != "3px",
              "a mensagem original continuou destacada com a opção desligada")


@teste("Busca no menu: lupa na barra de status (sem janelas) que vira o botão Iniciar da barra de tarefas (com janelas); acha a tela pelo nome com erro de digitação, caminho com o módulo em negrito, Enter abre; Alt+M de dentro de uma tela, recentes, Esc e clique fora fecham; posições 'só barra de status', 'no alto' (no lugar do logotipo) e 'escondido' (só o atalho)")
def busca_menu(p):
    p.preparar()
    pg = p.page
    p.js("() => localStorage.removeItem('DealerBarraDeTarefas.menuRecentes')")
    status, iniciar, alto = pg.locator("#barraTarefasBuscaMenuStatus"), pg.locator("#barraDeTarefas .dbtIniciar"), pg.locator("#barraTarefasBuscaMenuAlto")
    painel, campo = pg.locator("#dbtBuscaMenu"), pg.locator("#dbtBuscaMenu input")
    caixa = lambda loc: loc.bounding_box()
    verificar(status.is_visible() and not iniciar.is_visible() and not alto.is_visible(),
              "sem janelas, a lupa deveria estar só na barra de status")
    status.click()
    p.esperar(300)
    verificar(painel.is_visible() and p.js("() => document.activeElement === document.querySelector('#dbtBuscaMenu input')"),
              "o painel não abriu com o foco no campo")
    verificar(caixa(painel)["y"] + caixa(painel)["height"] <= caixa(status)["y"] + 1, "o painel deveria abrir para cima da barra de status")
    campo.fill("pesoas")                                        # erro de digitação de propósito
    p.esperar(300)
    primeiro = painel.locator("li.dbtBuscaMenuItem").first
    verificar(primeiro.locator(".dbtBuscaMenuNome").inner_text().strip() == "Pessoas",
              f"o primeiro resultado de 'pesoas' deveria ser Pessoas, veio {primeiro.inner_text()!r}")
    caminho = primeiro.get_attribute("title").split(" > ")
    verificar(primeiro.locator(".dbtBuscaMenuCaminho b").inner_text().strip() == caminho[0],
              "o módulo (primeira parte do caminho) não está em negrito")
    antes = p.js("() => oW5Portal.windows.length")
    pg.keyboard.press("Enter")
    p.esperar_js(f"() => oW5Portal.windows.length > {antes}", 15000, "Enter não abriu a tela")
    janela = p.ativa()
    p.esperar_tela_carregada(janela)
    verificar(painel.count() == 0, "o painel não fechou ao abrir a tela")
    verificar("pessoa" in p.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].title").lower(), "abriu outra tela")
    verificar(iniciar.is_visible() and not status.is_visible(), "com janela aberta, a lupa deveria virar o botão Iniciar da barra de tarefas")
    verificar(caixa(iniciar)["x"] < caixa(p.botao(janela))["x"], "o botão Iniciar deveria ser o primeiro da barra")
    # Alt+M com o foco dentro da tela; com o campo vazio aparecem as recentes
    p.tela(janela).locator("input[type=text]").first.click()
    pg.keyboard.press("Alt+KeyM")
    p.esperar(400)
    verificar(painel.is_visible(), "Alt+M (com o foco na tela) não abriu a busca")
    verificar(painel.locator("li.dbtBuscaMenuItem").first.get_attribute("title") == " > ".join(caminho),
              "a tela aberta não aparece nas recentes")
    pg.keyboard.press("Escape")
    p.esperar(200)
    verificar(painel.count() == 0, "Esc não fechou a busca")
    iniciar.click()
    p.esperar(300)
    verificar(painel.is_visible() and caixa(painel)["y"] + caixa(painel)["height"] <= caixa(iniciar)["y"] + 1,
              "o botão Iniciar não abriu a busca para cima")
    campo.fill("zzqxw")
    p.esperar(200)
    verificar(painel.locator("li.dbtBuscaMenuVazio").count() == 1, "sem resultados deveria mostrar o aviso")
    pg.mouse.click(640, 300)
    p.esperar(300)
    verificar(painel.count() == 0, "clicar fora não fechou a busca")
    iniciar.click(button="right")
    p.esperar(300)
    verificar(p.js("() => !!Ext.menu.MenuMgr && document.querySelectorAll('.x-menu').length > 0 && [...document.querySelectorAll('.x-menu')].some(m => m.offsetParent)"),
              "clique direito no botão Iniciar deveria abrir o menu da barra")
    p.js("() => { Ext.menu.MenuMgr.hideAll(); oW5Portal.closeAllWindows(); localStorage.removeItem('DealerBarraDeTarefas.menuRecentes'); }")
    p.esperar(800)
    verificar(status.is_visible() and not iniciar.is_visible(), "ao fechar as janelas, a lupa deveria voltar para a barra de status")

    # Só na barra de status: continua lá com janelas abertas
    p.preparar({"buscaMenuPosicao": "status"})
    p.abrir_pessoas()
    verificar(status.is_visible() and not iniciar.is_visible(), "na posição 'barra de status', a lupa não deveria ir para a barra de tarefas")
    p.js("() => oW5Portal.closeAllWindows()")
    # No alto, no lugar do logotipo: abre para baixo
    p.preparar({"buscaMenuPosicao": "alto"})
    verificar(alto.is_visible() and not status.is_visible(), "na posição 'no alto', a lupa deveria estar só no alto")
    verificar(caixa(alto)["x"] < 60, "a lupa do alto deveria ficar à esquerda, no lugar do logotipo")
    alto.click()
    p.esperar(300)
    verificar(painel.is_visible() and caixa(painel)["y"] >= caixa(alto)["y"] + caixa(alto)["height"] - 1, "a lupa do alto não abriu a busca para baixo")
    pg.keyboard.press("Escape")
    # Escondido: nenhum botão, mas o atalho abre (no alto e no meio da tela)
    p.preparar({"buscaMenuPosicao": "oculto"})
    verificar(not status.is_visible() and not alto.is_visible() and not iniciar.is_visible(), "na posição 'escondido' apareceu uma lupa")
    pg.keyboard.press("Alt+KeyM")
    p.esperar(300)
    verificar(painel.is_visible(), "com a lupa escondida, Alt+M deveria abrir a busca")
    meio = caixa(painel)["x"] + caixa(painel)["width"] / 2
    verificar(abs(meio - pg.viewport_size["width"] / 2) < 20, "com a lupa escondida, a busca deveria abrir no meio da tela")
    pg.keyboard.press("Escape")


@teste("Busca nas listas: lista própria igual à do navegador (digitar o começo, letra repetida, Tab, setas, Esc); Alt+F e a barra do alto passam para a busca (com erros de digitação); botão colado à seta; listas curtas e opção desligada ficam com a do navegador")
def busca_listas(p):
    p.preparar()
    a = p.abrir_pessoas()
    p.esperar(1000)
    frame = p.page.frame_locator(f"#{a} iframe")
    # Duas listas como as do GeneXus (só na cópia da página deste navegador): uma longa e uma com 5 opções, e um
    # campo de texto
    opcoes = ["", "Aceita Venda Direta", "Bloqueia Faturamento", "Calcula ICMS ST", "Flag de Integração Stellantis",
              "Habilita Nota Fiscal Eletrônica"] + [f"Parâmetro {i}" for i in range(30)]
    p.page.evaluate("""([id, opcoes]) => { const doc = document.querySelector('#' + id + ' iframe').contentDocument;
        const criar = (idLista, textos) => { const s = doc.createElement('select'); s.id = idLista;
            s.setAttribute('onchange', 'window.__mudou = (window.__mudou || 0) + 1');
            textos.forEach((t, i) => s.add(new Option(t, String(i)))); return s; };
        const caixa = doc.createElement('div'); caixa.style.cssText = 'position:fixed;left:20px;top:60px;z-index:99999';
        const texto = doc.createElement('input'); texto.id = 'dnfTesteTexto';
        caixa.append(criar('dnfTesteLonga', opcoes), criar('dnfTesteCurta', ['a', 'b', 'c', 'd', 'e']), texto);
        doc.body.appendChild(caixa); }""", [a, opcoes])
    mudou = lambda: p.page.evaluate(f"() => document.querySelector('#{a} iframe').contentWindow.__mudou || 0")
    ativo = lambda: p.page.evaluate(f"() => document.querySelector('#{a} iframe').contentDocument.activeElement.id")
    longa, painel, lupa = frame.locator("#dnfTesteLonga"), frame.locator("#dnf-busca"), frame.locator("#dnf-lupa")
    marcada = lambda: painel.locator("li.dnf-marcada").inner_text().strip()
    campo = painel.locator("input")
    afastar = lambda: p.page.mouse.move(900, 600)
    janelas = p.js("() => oW5Portal.windows.length")

    # Clique: a nossa lista, como a do navegador (sem campo de busca, foco na própria lista)
    longa.click()
    p.esperar(300)
    verificar(painel.count() == 1 and "dnf-modo-lista" in painel.get_attribute("class"), "clicar na lista longa não abriu a lista própria")
    verificar(not campo.is_visible() and painel.locator(".dnf-barra-busca").is_visible(), "a lista própria deveria ter a barra 'Buscar na lista', sem campo")
    verificar(painel.locator("li").count() == 36 and ativo() == "dnfTesteLonga", "a lista própria não tem todas as opções ou tirou o foco da lista")
    # "pp" = a segunda opção que começa com P; Tab escolhe e vai para o próximo campo
    p.page.keyboard.type("pp", delay=80)
    verificar(marcada() == "Parâmetro 1", f"'pp' deveria marcar a segunda opção com P, marcou {marcada()!r}")
    p.page.keyboard.press("Tab")
    p.esperar(300)
    verificar(longa.input_value() == "7" and mudou() == 1, f"Tab não escolheu a opção marcada (valor {longa.input_value()}, change {mudou()})")
    verificar(painel.count() == 0 and ativo() == "dnfTesteCurta", f"Tab não fechou a lista e passou para o próximo campo (foco em {ativo()!r})")
    # Pelo teclado (Alt+Seta para baixo), digitar o começo ("Bl") e Enter
    longa.focus()
    p.esperar(1200)
    p.page.keyboard.press("Alt+ArrowDown")
    p.esperar(200)
    verificar(painel.count() == 1, "Alt+Seta para baixo não abriu a lista própria")
    p.page.keyboard.type("Bl", delay=80)
    verificar(marcada() == "Bloqueia Faturamento", f"digitar 'Bl' marcou {marcada()!r}")
    p.page.keyboard.press("Enter")
    p.esperar(200)
    verificar(longa.input_value() == "2" and painel.count() == 0 and ativo() == "dnfTesteLonga", "Enter não escolheu ou tirou o foco da lista")
    # Setas, Home/End e Esc (fecha sem mudar e sem fechar a janela do portal)
    p.page.keyboard.press("F4")
    p.esperar(200)
    p.page.keyboard.press("End")
    verificar(marcada() == "Parâmetro 29", "End não foi para a última opção")
    p.page.keyboard.press("ArrowUp")
    verificar(marcada() == "Parâmetro 28", "Seta para cima não subiu uma opção")
    p.page.keyboard.press("Escape")
    p.esperar(200)
    verificar(painel.count() == 0 and longa.input_value() == "2" and p.js("() => oW5Portal.windows.length") == janelas,
              "Esc não fechou só a lista, sem mudar a opção")
    # Com a lista própria aberta, Alt+F passa para a busca (com erros de digitação)
    longa.click()
    p.esperar(200)
    p.page.keyboard.press("Alt+KeyF")
    p.esperar(200)
    verificar("dnf-modo-busca" in painel.get_attribute("class") and campo.is_visible() and ativo() != "dnfTesteLonga",
              "Alt+F com a lista aberta não passou para a busca")
    verificar("36 opções" in painel.locator(".dnf-rodape").inner_text(), "o rodapé não mostra o total de opções")
    p.page.keyboard.type("flga stelantis")   # dois erros de digitação
    p.esperar(200)
    verificar(painel.locator("li").all_inner_texts() == ["Flag de Integração Stellantis"],
              f"a busca não filtrou com erros de digitação: {painel.locator('li').all_inner_texts()}")
    p.page.keyboard.press("Enter")
    p.esperar(300)
    verificar(longa.input_value() == "4" and painel.count() == 0, "Enter não escolheu a opção da busca")
    # A barra "Buscar na lista" também passa para a busca; clique numa opção filtrada
    longa.click()
    p.esperar(200)
    painel.locator(".dnf-barra-busca").click()
    p.esperar(200)
    verificar(campo.is_visible(), "clicar em 'Buscar na lista' não mostrou o campo de busca")
    p.page.keyboard.type("nota eletronica")
    p.esperar(200)
    painel.locator("li", has_text="Eletrônica").click()
    verificar(longa.input_value() == "5", "clicar na opção filtrada não a escolheu")
    # Segundo clique na lista fecha
    longa.click()
    p.esperar(200)
    longa.click()
    p.esperar(200)
    verificar(painel.count() == 0, "o segundo clique na lista não fechou a lista própria")
    # Botão colado à seta, com a altura da lista, e abre direto na busca
    verificar(lupa.count() == 1 and lupa.is_visible(), "o botão de busca não aparece com a lista em foco")
    cl, cb = longa.bounding_box(), lupa.bounding_box()
    verificar(abs((cb["x"] + cb["width"]) - (cl["x"] + cl["width"] - 1 - 18)) <= 2 and abs(cb["height"] - (cl["height"] - 2)) <= 1,
              f"o botão não está colado à seta com a altura da lista (lista {cl}, botão {cb})")
    lupa.click()
    p.esperar(300)
    verificar(painel.count() == 1 and campo.is_visible(), "o botão não abriu a busca")
    p.page.keyboard.press("Escape")
    p.esperar(200)
    verificar(painel.count() == 0 and lupa.count() == 1, "Esc na busca não fechou ou o botão não voltou")
    # Alt+F com a lista fechada e em foco
    p.page.keyboard.press("Alt+KeyF")
    p.esperar(200)
    verificar(campo.is_visible(), "Alt+F com a lista fechada não abriu a busca")
    p.page.keyboard.press("Escape")
    # Alt+F fora de uma lista não faz nada; o botão some ao sair e aparece com o mouse em cima
    frame.locator("#dnfTesteTexto").click()
    afastar()
    p.esperar(800)
    verificar(lupa.count() == 0, "o botão não sumiu ao sair da lista")
    p.page.keyboard.press("Alt+KeyF")
    p.esperar(200)
    verificar(painel.count() == 0, "Alt+F fora de uma lista abriu a busca")
    longa.hover()
    p.esperar(200)
    verificar(lupa.count() == 1, "o botão não apareceu com o mouse em cima da lista")
    afastar()
    p.esperar(600)
    # Lista com até 5 opções: a do navegador, sem botão
    frame.locator("#dnfTesteCurta").click()
    p.esperar(300)
    verificar(painel.count() == 0 and lupa.count() == 0, "lista com só 5 opções ganhou a lista própria ou o botão")
    p.page.keyboard.press("Escape")
    # Desligada nas configurações: tudo como no navegador
    p.menu_engrenagem("Configurações...")
    p.aba_config("telas")
    p.page.locator('.barraTarefasConfig input[name="buscaListas"]').uncheck()
    p.page.get_by_role("button", name="Salvar").click()
    p.esperar(600)
    verificar(p.config_salva().get("buscaListas") is False, "a opção não foi salva")
    longa.click()
    p.esperar(300)
    verificar(painel.count() == 0 and lupa.count() == 0, "com a opção desligada apareceu a lista própria ou o botão")
    p.page.keyboard.press("Escape")
    longa.focus()
    p.page.keyboard.press("Alt+KeyF")
    p.esperar(300)
    verificar(painel.count() == 0, "Alt+F abriu a busca com a opção desligada")


# so_avisa: depende do estado do portal (OS, cadastro do cliente, link de uso único, permissões e cache da conta);
# se falhar, só avisa, para não deixar a bateria vermelha
@teste("Impressão da OS: documentos marcados abrem em janelas (sem baixar); duplicar e reabrir; desligado, baixa como antes (só com DN_OS_TESTE=<número da OS>)",
       so_avisa=True)
def documentos_os(p):
    numero = os.environ.get("DN_OS_TESTE")
    if not numero:
        print("         (pulado: defina DN_OS_TESTE com uma OS que tenha 2 documentos na impressão; o teste manda imprimir)")
        return
    pg = p.page
    p.preparar()
    downloads = []
    pg.on("download", lambda d: downloads.append(d))
    def quadro(trecho, timeout=20):
        fim = time.time() + timeout
        while time.time() < fim:
            for f in pg.frames:
                if trecho in f.url.lower():
                    return f
            p.esperar(300)
        raise Falha(f"a tela {trecho} não abriu")
    def documentos():
        return p.js("""() => oW5Portal.windows.filter(w => w.__dnfDocumento).map(w => [w.id, w.title,
            ((w.el.dom.querySelector('iframe') || {}).src || '').slice(0, 5)])""")
    def atualizar_cliente(dados):
        """O DealerNet pede para conferir o cadastro do cliente a cada 30 dias ("É necessário completar ou atualizar os
        dados do Cliente"): Ok leva ao cadastro (wp_pessoa.aspx, na mesma janela), Confirmar sem mudar nenhum campo
        renova a data, e o sistema volta para a OS. ÚNICA exceção à regra de não gravar nada no portal (autorizada:
        sem isso o teste pararia de funcionar a cada 30 dias). Devolve o quadro da OS."""
        ok = dados.locator(".DVelop-Dialog button.default:visible", has_text=re.compile(r"^Ok$"))
        if not ok.count() or "completar ou atualizar" not in (dados.locator(".DVelop-Dialog:visible").first.inner_text() or "").lower():
            return dados
        print("         (cadastro do cliente vencido: Ok, Confirmar sem mudar nada e volta para a OS)")
        ok.first.click()
        pessoa = quadro("/wp_pessoa.aspx")
        p.esperar(3000)
        pessoa.locator("#CONFIRMAACAO").click()
        # Confirmar mostra "Dados do Cliente Atualizados com Sucesso" e fica no cadastro: Fechar volta para a OS.
        # (O endereço do cadastro termina em ",WP_OficinaDados", a tela de volta: compare pelo nome da página.)
        na_os = lambda: any("/wp_oficinadados.aspx" in fr.url.lower() for fr in pg.frames)
        fim = time.time() + 40
        fechou = False
        while time.time() < fim and not na_os():
            if not fechou and time.time() > fim - 35:
                for fr in pg.frames:
                    if "/wp_pessoa.aspx" in fr.url.lower():
                        aviso = fr.locator(".DVelop-Dialog:visible button:visible", has_text=re.compile(r"^(Fechar|Ok|OK)$"))
                        (aviso.first if aviso.count() else fr.locator("#FECHAR")).click()
                        fechou = not aviso.count()
                        break
            p.esperar(500)
        verificar(na_os(), "não voltou do cadastro do cliente para a OS")
        dados = quadro("/wp_oficinadados.aspx")
        p.esperar(5000)
        return dados
    def abrir_os():
        j = p.abrir_menu("Oficina", "Ordem de Serviço/Orçamento")
        f = quadro("wp_oficinaconsulta")
        f.locator("#vCODIGO").fill(numero)
        f.locator("#vCODIGO").press("Tab")
        f.locator("#IMAGE1").click()
        p.esperar(4000)
        f.locator("#vUPDATEOS_0001").click()
        dados = quadro("/wp_oficinadados.aspx")
        p.esperar(5000)
        return j, dados
    def imprimir(marcar):
        j, dados = abrir_os()
        dados = atualizar_cliente(dados)
        if "?upd," not in dados.url.lower():
            # Fechar do cadastro pode voltar para uma OS nova (wp_oficinadados.aspx?INS,...): fecha essa janela sem
            # gravar e abre a OS de novo pela consulta
            print("         (voltou do cadastro para uma OS nova: fechando e abrindo a OS de novo)")
            p.js(f"() => Ext.getCmp('{j}').close()")
            p.esperar(1500)
            j, dados = abrir_os()
        pg.mouse.move(5, 400)              # o aviso da tela (se houver) vai para o botão "Aviso" e não cobre nada
        p.esperar(4000)
        na_impressao = lambda: any("wp_osimpressao" in fr.url.lower() for fr in pg.frames)
        for _ in range(3):                 # o GeneXus às vezes ignora o clique enquanto termina de montar a tela
            try:
                dados.locator("#BTNIMPRIMEOS").click(timeout=5000)
            except Exception:
                pass                       # a tela já está indo para a impressão (o quadro da OS saiu)
            # Com o servidor lento a impressão demora: espera antes de clicar de novo num quadro que já pode ter saído
            fim = time.time() + 10
            while time.time() < fim and not na_impressao():
                p.esperar(300)
            if na_impressao():
                break
        f = quadro("wp_osimpressao")
        p.esperar(2500)
        opcao = f.locator("#dnfDocumentosOSOpcao input")
        verificar(opcao.count() == 1, "a caixa 'Abrir os documentos em janelas' não apareceu na impressão da OS")
        if opcao.is_checked() != marcar:
            opcao.click()
            p.esperar(300)
        f.locator("input[name=vSEL_0001]").check()
        f.locator("input[name=vSEL_0002]").check()
        f.locator("#IMGCONFIRMA").click()
        return j
    # Ligado: abre um documento por janela, com o PDF (blob), sem baixar nada
    imprimir(True)
    p.esperar_condicao(lambda: len(documentos()) >= 2 and all(d[2] == "blob:" for d in documentos()), 30000)
    docs = documentos()
    verificar(len(docs) == 2 and all(d[2] == "blob:" for d in docs) and all(f"OS {numero}" in d[1] for d in docs),
              f"os documentos não abriram em janelas: {docs}")
    p.esperar(2000)
    verificar(not downloads, f"baixou com a opção ligada: {[d.suggested_filename for d in downloads]}")
    verificar(any("wp_osimpressao" in fr.url.lower() for fr in pg.frames), "a tela de impressão se perdeu depois de Imprimir")
    verificar(p.js("() => oW5Portal.windows.some(w => /^Impressão da OS/.test(w.title))"), "a janela do PDF da OS não abriu")
    # Duplicar, fechar e reabrir uma janela de documento (menu do botão na barra: no Firefox o visualizador de PDF
    # fica com o teclado, e os atalhos não chegam nele)
    primeiro = docs[0][0]
    p.menu_contexto(primeiro)
    p.item_menu("Duplicar").click()
    p.esperar(1500)
    verificar(len(documentos()) == 3, f"duplicar a janela do documento não funcionou: {documentos()}")
    copia = [d[0] for d in documentos() if d[0] not in (docs[0][0], docs[1][0])][0]
    p.menu_contexto(copia)
    p.item_menu("Fechar").click()
    p.esperar(800)
    verificar(len(documentos()) == 2, "fechar a janela do documento não funcionou")
    p.menu_contexto(primeiro)
    p.item_menu("Reabrir janela fechada").hover()
    p.esperar(600)
    pg.locator(".x-menu-item-text").filter(has_text="(Cópia)").locator("visible=true").first.click()
    p.esperar_condicao(lambda: len(documentos()) == 3 and all(d[2] == "blob:" for d in documentos()), 30000)
    verificar(len(documentos()) == 3 and all(d[2] == "blob:" for d in documentos()), f"reabrir a janela do documento não trouxe o PDF: {documentos()}")
    p.js("() => oW5Portal.closeAllWindows()")
    p.esperar(1500)
    # Desligado pela caixa da própria tela: nada abre sozinho e o link baixa como antes
    imprimir(False)
    p.esperar(12000)
    verificar(p.config_salva().get("documentosOSJanelas") is False, "a caixa da tela não desligou a opção")
    verificar(not documentos(), "com a opção desligada os documentos abriram em janelas")
    f = quadro("wp_osimpressao")
    verificar(f.evaluate("() => !!document.querySelector('a[href*=BAIXARDOC]')"),
              f"o link 'Download Documento(s)' não está na tela de impressão (telas: {[fr.url[-40:] for fr in pg.frames if 'aspx' in fr.url]})")
    f.evaluate("() => gx.evt.execEvt(\"E'BAIXARDOC'.\", document.querySelector('a[href*=BAIXARDOC]'))")
    p.esperar_condicao(lambda: len(downloads) > 0, 40000)   # o servidor monta o ZIP na hora: pode demorar
    verificar(downloads and downloads[0].suggested_filename.lower().endswith(".zip"),
              f"com a opção desligada o link não baixou o ZIP em 40 s (baixou: {[d.suggested_filename for d in downloads]})")
    p.js("() => oW5Portal.closeAllWindows()")


@teste("Relatório (Títulos Emitidos a Receber): indicador enquanto o relatório é gerado e ✔ ao terminar em segundo plano")
def relatorio(p):
    p.preparar()
    # Financeiro > ... > Títulos Emitidos a Receber (a conta de testes também tem). Relatórios rápidos, como o Resumo
    # da Agenda do CRM, terminam antes dos 2 s do ✔ e não servem para medir o tempo de geração
    outra = p.abrir_pessoas()
    rel = p.abrir_relatorio_titulos()
    tela = p.tela(rel)
    # Período longo + "Não Recebidos": o servidor leva alguns segundos para gerar (só consulta, nada é gravado)
    campo = tela.locator("#vDATAINICIO")
    campo.click()
    campo.press("Control+a")
    campo.type("01012026", delay=50)
    campo.press("Tab")
    p.esperar(1500)
    radio = tela.locator('input[type=radio][name="vOPCAOTITULOPAGO"][value="2"]')
    for _ in range(3):  # a tela se redesenha depois da data; repete se o clique se perder
        radio.click()
        p.esperar(1200)
        if radio.is_checked():
            break
    verificar(radio.is_checked(), "não conseguiu marcar 'Não Recebidos'")
    p.latencia(1500)  # garante alguns segundos de geração mesmo se o servidor estiver rápido (só no Chromium)
    # O ✔ só aparece em cargas de 2 s ou mais: se o servidor responder rápido, o Firefox (sem latencia) esperaria
    # 90 s por um ✔ que, com razão, não vem. Segura o relatório 2,5 s nos dois navegadores
    soltar = p.atrasar(re.compile(r"/aprc_reportingservices\.aspx\?false"), 2.5)
    try:
        # O servidor às vezes demora mais de 90s (lento, não é defeito do Fluxo): fecha a janela do relatório e gera de
        # novo, até 3 vezes. As outras verificações (janela abriu, indicador apareceu) não são repetidas.
        for tentativa in range(1, 4):
            antes = p.js("() => oW5Portal.windows.length")
            tela.locator("#BTNGERAR").click()
            p.esperar_js(f"() => oW5Portal.windows.length > {antes}", 20000, "a janela com o relatório não abriu")
            janela = p.js("() => oW5Portal.windows[oW5Portal.windows.length - 1].id")
            p.esperar_js(f"() => document.querySelector('#barraDeTarefas button[data-window-id=\"{janela}\"]')?.classList.contains('carregando')",
                         4000, "o indicador não apareceu enquanto o relatório é gerado")
            p.botao(outra).click()
            p.esperar(300)
            verificar("carregando" in p.classes_botao(janela), "indicador sumiu antes do relatório chegar")
            try:
                p.esperar_js(f"() => document.querySelector('#barraDeTarefas button[data-window-id=\"{janela}\"]').classList.contains('concluido')",
                             90000, "o ✔ de concluído não apareceu quando o relatório terminou")
                break
            except Falha:
                if tentativa == 3:
                    raise
                print(f"         (o relatório passou de 90s; fechando a janela e gerando de novo: tentativa {tentativa + 1} de 3)", flush=True)
                p.js(f"() => Ext.getCmp('{janela}').close()")
                p.esperar_js(f"() => oW5Portal.windows.length === {antes}", 10000, "a janela do relatório não fechou")
                p.botao(rel).click()   # volta para a tela do relatório, para clicar em Gerar de novo
                p.esperar(800)
    finally:
        p.latencia(0)
        soltar()
    verificar(p.js(f"""() => !!document.querySelector('#{janela} iframe').contentDocument.querySelector('iframe')
        .contentWindow.location.href.includes('reportingservices')"""), "o relatório não carregou na janela")
    # O aviso "Aguarde" do site (quando aparece) sai assim que o relatório chega, sem esperar o tempo fixo dele
    p.esperar_js(f"""() => {{ const d = document.querySelector('#{janela} iframe').contentDocument;
        const v = d.getElementById('dnf-aguarde');
        return [...d.querySelectorAll('#msg-div .msg')].every(m => m.hasAttribute('data-dnf-aguarde')) && (!v || v.classList.contains('dnf-saindo')); }}""",
                 2000, "o aviso 'Aguarde' continuou na tela depois que o relatório carregou")
    p.botao(janela).click()
    p.esperar(300)
    verificar("concluido" not in p.classes_botao(janela), "o ✔ não sumiu ao voltar para a janela do relatório")


@teste("Download pela tela (botão Excel de Títulos Emitidos a Receber): o arquivo baixa e o indicador de carregamento para (não fica girando)")
def download_indicador(p):
    p.preparar()
    if p.page.get_by_role("button", name="Financeiro").count() == 0:
        print("         (pulado: a conta não tem o menu Financeiro)")
        return
    rel = p.abrir_relatorio_titulos()
    downloads = []
    p.page.on("download", lambda d: downloads.append(d))
    p.tela(rel).locator("#IMAGE3").click()     # Excel: o GeneXus gera e navega para aprc_reportingservices.aspx
    p.esperar_condicao(lambda: len(downloads) > 0, 60000)
    verificar(downloads and downloads[0].suggested_filename.lower().endswith((".xlsx", ".xls")),
              f"o Excel não baixou: {[d.suggested_filename for d in downloads]}")
    p.esperar_condicao(lambda: "carregando" not in p.classes_botao(rel), 5000)
    verificar("carregando" not in p.classes_botao(rel), "o indicador continuou girando depois do download")
    p.js("() => oW5Portal.closeAllWindows()")
