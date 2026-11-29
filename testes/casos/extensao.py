"""Testes que só valem com a extensão: telemetria e portal em outro endereço."""
import datetime
import json
import os
import re
from nucleo import EXTENSAO, HOST_PROXY, PORTA_PROXY, esperar_portal, fazer_login, teste, verificar
from extensoes import ExtensaoChromium, ExtensaoFirefox, extensao_do_teste


@teste("Telemetria: conta trocas de tema, envia só os campos combinados (sem usuário, empresa, endereços), não repete, "
       "prévia, imagens sem ícone (opt-in) uma vez, desligar para tudo", so_extensao=True)
def telemetria(p):
    p.preparar({"temaAlfaAceito": True})
    ext = extensao_do_teste(p)
    # O armazenamento da extensão dura o perfil inteiro: os testes anteriores também trocaram o tema
    ext.fundo("await chrome.storage.local.remove('telemetria')")
    p.preparar({"temaAlfaAceito": True})
    recebido = p.args.telemetria
    recebido.recebidos.clear()
    hoje = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).strftime("%Y-%m-%d")
    estado = lambda: ext.fundo("await globalThis.__telemetria.ler()")
    enviar = lambda: (ext.fundo("await globalThis.__telemetria.enviar(true)"), p.esperar(500))
    try:
        consentimento = ext.fundo("await (async () => { const d = (await chrome.permissions.getAll()).data_collection; return Array.isArray(d) ? d : null; })()")
        if consentimento is not None and "technicalAndInteraction" not in consentimento:
            # Firefox sem a permissão de dados (extensão temporária não passa pela tela de instalação, onde ela
            # vem marcada; o pedido só pode vir de um clique numa página da extensão): nada é guardado nem enviado,
            # e a aba Privacidade avisa. O caminho completo do envio é testado no Chromium.
            p.esperar(3000)
            p.page.locator("#barraTarefasBotaoStatus").click()
            p.esperar(400)
            p.item_menu("Tema").hover()
            p.esperar(700)
            p.item_menu("Nord").click()
            p.esperar(2500)
            enviar()
            verificar(estado()["dias"] == {} and recebido.recebidos == [], f"guardou/enviou sem a permissão do Firefox: {estado()} {recebido.recebidos}")
            p.menu_engrenagem("Configurações...")
            p.aba_config("privacidade")
            p.esperar_js("() => /Firefox não está permitindo/.test(document.querySelector('.dbtSituacaoTelemetria').textContent)", 5000,
                         "a aba Privacidade não avisou que o Firefox não permite o envio")
            p.page.get_by_role("button", name="Cancelar").click()
            return
        p.esperar_condicao(lambda: hoje in estado()["dias"], 8000)
        verificar(hoje in estado()["dias"], f"o estado do dia não chegou ao fundo da extensão: {estado()}")
        # Troca de tema pelo menu da engrenagem: conta uma vez
        p.esperar(300)
        p.page.locator("#barraTarefasBotaoStatus").click()
        p.esperar(400)
        p.item_menu("Tema").hover()
        p.esperar(700)
        p.item_menu("Nord").click()
        p.esperar(2500)
        dia = estado()["dias"][hoje]
        verificar(dia["contadores"].get("temaMenu") == 1 and dia["dados"].get("tema") == "nord", f"contagem/estado: {dia}")
        # Envio (os testes incluem o dia de hoje; de verdade só dias que já terminaram)
        enviar()
        pings = recebido.de("/ping")
        verificar(len(pings) == 1, f"pings recebidos: {pings}")
        ping = pings[0]
        verificar(set(ping) == {"dia", "versao", "navegador", "dados"} and ping["dia"] == hoje, f"ping: {ping}")
        permitidos = {"sistema", "tela", "dominio", "alturaBarra", "tema", "fonte", "tamanho", "imagens", "versaoTema", "uso"}
        verificar(set(ping["dados"]) <= permitidos, f"campos fora da lista: {set(ping['dados']) - permitidos}")
        verificar(ping["dados"]["tema"] == "nord" and ping["dados"]["uso"] == {"temaMenu": 1} and ping["dados"]["dominio"] == "padrao",
                  f"dados do ping: {ping['dados']}")
        texto = json.dumps(ping, ensure_ascii=False).lower()
        empresa = re.sub(r"^https?://([^./]+).*$", r"\1", p.args.url).lower()   # o subdomínio do portal (nome da empresa)
        for proibido in (p.args.usuario.lower(), empresa, "dealernetworkflow", ".aspx", "http"):
            verificar(proibido not in texto, f"o ping contém {proibido!r}: {ping}")
        enviar()
        verificar(len(recebido.de("/ping")) == 1, "o mesmo dia foi enviado de novo")
        # Prévia na aba Privacidade
        p.menu_engrenagem("Configurações...")
        p.aba_config("privacidade")
        p.page.locator("[data-telemetria-previa]").click()
        p.esperar_js("() => !!document.querySelector('.x-window textarea.dbtSemIcone')", 6000, "a prévia não abriu")
        verificar('"navegador"' in p.page.locator(".x-window textarea.dbtSemIcone").input_value(), "a prévia não mostra o ping")
        p.page.locator(".x-window:has(textarea.dbtSemIcone)").get_by_role("button", name="Fechar").click()
        p.esperar(300)
        # Imagens sem ícone (opt-in, na aba Tema): uma imagem de teste que o tema não conhece
        p.js("""() => localStorage.setItem('DealerTema.semIcone', JSON.stringify({
            'btntestedealerfluxo.png': ['btnTesteDealerFluxo.png', 'Teste do Dealer/Fluxo', 'teste.aspx', 'rótulo deduzido'] }))""")
        p.aba_config("tema")
        p.page.locator('.barraTarefasConfig input[name="telemetriaSemIcone"]').check()
        firefox = ext.fundo("await (async () => { const d = (await chrome.permissions.getAll()).data_collection; return Array.isArray(d) && !d.includes('websiteContent'); })()")
        if firefox:
            verificar("Firefox" in p.page.locator(".dbtSemIconeFirefox").inner_text(), "sem o aviso de permissão do Firefox para as imagens")
        p.page.get_by_role("button", name="Salvar").click()
        p.esperar(2500)
        enviar()
        relatos = recebido.de("/semicone")
        if firefox:
            verificar(relatos == [], "enviou as imagens sem a permissão do Firefox")
        else:
            verificar(len(relatos) == 1 and relatos[0]["itens"] == [["btnTesteDealerFluxo.png", "Teste do Dealer/Fluxo", "teste.aspx", "rótulo deduzido"]],
                      f"imagens sem ícone enviadas: {relatos}")
            verificar(set(relatos[0]) == {"versao", "versaoTema", "itens"}, f"campos do relato: {relatos[0]}")
            p.js("() => DealerTema.definir({ tema: 'dracula' })")   # muda o estado: a lista vai de novo ao fundo
            p.esperar(2500)
            enviar()
            verificar(len(recebido.de("/semicone")) == 1, "a mesma imagem foi enviada de novo")
        # Desligar: apaga o que não foi enviado e não conta nem envia mais nada
        p.menu_engrenagem("Configurações...")
        p.aba_config("privacidade")
        p.page.locator('.barraTarefasConfig input[name="telemetria"]').uncheck()
        p.page.get_by_role("button", name="Salvar").click()
        p.esperar(2500)
        verificar(estado()["dias"] == {} and not estado()["ativo"], f"desligar não apagou os dados pendentes: {estado()}")
        antes = len(recebido.recebidos)
        p.js("() => DealerTema.definir({ tema: 'nord' })")
        p.esperar(2500)
        enviar()
        verificar(len(recebido.recebidos) == antes, f"enviou depois de desligar: {recebido.recebidos[antes:]}")
    finally:
        p.js("() => { localStorage.removeItem('DealerTema.semIcone'); DealerTema.definir({ tema: 'off' }); }")
        ext.fechar()


@teste("Extensão em portal de outro endereço: ativar pelo botão da extensão, usar a barra, remover nas configurações",
       so_extensao=True)
def outro_dominio(p):
    contexto = p.page.context
    if p.args.navegador == "firefox":
        with open(os.path.join(EXTENSAO["firefox"], "manifest.json"), encoding="utf-8") as f:
            ext = ExtensaoFirefox(json.load(f)["browser_specific_settings"]["gecko"]["id"])
    else:
        ext = ExtensaoChromium(contexto)
    base = f"http://{HOST_PROXY}:{PORTA_PROXY}"
    portal = contexto.new_page()
    try:
        # Login no "outro portal" (o mesmo servidor, visto por um proxy local em outro endereço)
        fazer_login(portal, base, p.args.usuario, p.args.senha)
        esperar_portal(portal)
        portal.wait_for_timeout(3000)
        verificar(not portal.evaluate("() => !!document.getElementById('barraTarefasBotaoStatus')"),
                  "o Dealer/Fluxo rodou num endereço que não foi ativado")

        ext.ativar(ext.aba(base + "/Portal/"))
        portal.wait_for_function("() => !!document.getElementById('barraTarefasBotaoStatus')", timeout=40000)
        registrados = ext.registrados()
        # dois por site: o tema (document_start) e o Dealer/Fluxo
        # três por site: o tema (document_start), a ponte da telemetria e o Dealer/Fluxo
        verificar(registrados == [f"http://{HOST_PROXY}/Portal/default.html*"] * 3, f"scripts registrados: {registrados}")

        # Endereço novo = configurações novas: a configuração inicial aparece; "Configurar depois" fecha
        portal.locator(".dbtAssistente").wait_for(timeout=10000)
        portal.get_by_role("button", name="Configurar depois").click()
        # ... e depois dela, uma vez, o aviso das estatísticas de uso
        portal.locator("#dbtAvisoTelemetria").wait_for(timeout=10000)
        portal.get_by_role("button", name="OK").click()
        portal.wait_for_timeout(800)

        # A barra funciona de verdade nesse endereço
        antes = portal.evaluate("() => oW5Portal.windows.length")
        portal.get_by_role("button", name="Cadastro").first.click()
        portal.wait_for_timeout(600)
        portal.locator(".x-menu-item-text").filter(has_text=re.compile("^Pessoas$")).locator("visible=true").first.click()
        portal.wait_for_function(f"() => oW5Portal.windows.length > {antes}", timeout=15000)
        portal.wait_for_timeout(1000)
        verificar(portal.locator("#barraDeTarefas button[data-window-id]").count() == 1, "a janela não apareceu na barra")

        ext.remover(HOST_PROXY)
        verificar(ext.registrados() == [], "o script continuou registrado depois de remover")
        portal.reload()
        esperar_portal(portal)
        portal.wait_for_timeout(3000)
        verificar(not portal.evaluate("() => !!document.getElementById('barraTarefasBotaoStatus')"),
                  "o Dealer/Fluxo continuou rodando depois de remover o site")
    finally:
        ext.fechar()
        try:
            portal.close()
        except Exception:
            pass
        p.page.bring_to_front()
