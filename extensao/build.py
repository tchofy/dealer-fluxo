#!/usr/bin/env python3
"""
Gera a extensão Dealer/Fluxo para Chrome e Firefox a partir do código-fonte em ../src/.

    python3 build.py

Resultado:
    build/chrome/   e build/firefox/   -> pastas para carregar sem empacotar (para testar)
    build/chrome-teste/, build/firefox-teste/ -> só para os testes automáticos (ver abaixo); nunca publique
    dist/dealer-fluxo-chrome-<versão>.zip   -> enviar para a Chrome Web Store
    dist/dealer-fluxo-firefox-<versão>.zip  -> enviar para addons.mozilla.org

Dois scripts vão para a página (mundo MAIN):
    ../src/tema/*.js      -> dealer-tema.js  (tema de cores, document_start: o portal já abre com as cores do tema)
    ../src/fluxo/*.js     -> dealerfluxo.js  (barra, atalhos, avisos..., document_idle)
Os dois estão divididos em fragmentos (NN-nome.js), juntados em ordem de nome, sem nada entre eles: não são
módulos, só pedaços do mesmo IIFE (o 00 abre, o último fecha). Sozinho, um fragmento não é JavaScript válido.
A versão é a VERSAO_FLUXO de src/fluxo/00-inicio.js. O Sortable vai junto em vendor/ (as lojas não aceitam código
carregado de CDN). src/ desta pasta tem a parte própria da extensão: background.js (registra o script nos portais
que o usuário ativou), popup.html (botão da extensão) e opcoes.html (configurações), que usam sites.js e sites.css.

A versão de teste já vem com permissão para todos os sites: os testes automáticos não conseguem clicar
no pedido de permissão do navegador. O resto é igual.
"""
import json
import os
import re
import shutil
import zipfile

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, "..")
PASTA_FLUXO = os.path.join(RAIZ, "src", "fluxo")
PASTA_TEMA = os.path.join(RAIZ, "src", "tema")

# ID da extensão no Firefox. Depois de publicado, NÃO pode mudar (é o que liga as atualizações).
ID_FIREFOX = "dealerfluxo@igorslime"

ARQUIVOS_SRC = ["background.js", "popup.html", "opcoes.html", "sites.js", "sites.css", "telemetria-ponte.js", "managed_schema.json"]

# Telemetria: endereço do servidor. A build de teste usa um servidor local (os testes nunca enviam para o real).
ENDERECO_TELEMETRIA = "https://dealer-fluxo-ping.igorslime.workers.dev"
ENDERECO_TELEMETRIA_TESTE = "http://127.0.0.1:8766"

PAGINAS = [
    "https://*.dealernetworkflow.com.br/Portal/default.html*",
    "http://*.dealernetworkflow.com.br/Portal/default.html*",
]
# O tema vale também na tela de login (página própria, fora do portal); o Dealer/Fluxo não roda lá
PAGINAS_TEMA = PAGINAS + [
    "https://*.dealernetworkflow.com.br/LoginAux.aspx*",
    "http://*.dealernetworkflow.com.br/LoginAux.aspx*",
]


def fragmentos(pasta):
    """Caminhos dos fragmentos NN-nome.js de uma pasta, na ordem em que são juntados."""
    nomes = sorted(n for n in os.listdir(pasta) if n.endswith(".js"))
    ruins = [n for n in nomes if not re.fullmatch(r"\d\d-[a-z0-9-]+\.js", n)]
    if ruins or not nomes:
        raise SystemExit(f"{os.path.relpath(pasta, RAIZ)}: fragmentos fora do padrão NN-nome.js: {ruins or 'nenhum'}")
    numeros = [n[:2] for n in nomes]
    if len(set(numeros)) != len(numeros):
        raise SystemExit(f"{os.path.relpath(pasta, RAIZ)}: dois fragmentos com o mesmo número")
    return [os.path.join(pasta, n) for n in nomes]


def juntar(pasta):
    partes = []
    for caminho in fragmentos(pasta):
        with open(caminho, encoding="utf-8") as f:
            texto = f.read()
        if not texto.endswith("\n"):
            raise SystemExit(f"{os.path.relpath(caminho, RAIZ)}: precisa terminar com uma quebra de linha")
        partes.append(texto)
    return "".join(partes)


def ler_tema(caminho=None):
    """Código do Dealer/Tema como vai para a extensão. caminho: uma pasta de fragmentos (padrão: src/tema/) ou um
    arquivo já juntado (ex. o dealer-tema.js de outra versão, para as ferramentas de testes/tema/ compararem)."""
    caminho = caminho or PASTA_TEMA
    if not os.path.isdir(caminho):
        with open(caminho, encoding="utf-8") as f:
            return f.read()
    # Uma versão só para os dois scripts: a do tema (DealerTema.versao, que a telemetria das imagens sem ícone
    # manda como versaoTema) é a da extensão
    codigo = juntar(caminho)
    if codigo.count("'@VERSAO@'") != 1:
        raise SystemExit("src/tema/: o marcador '@VERSAO@' da versão precisa aparecer uma vez (em 00-inicio.js)")
    return codigo.replace("'@VERSAO@'", f"'{versao_fluxo(juntar(PASTA_FLUXO))}'")


def versao_fluxo(codigo):
    versao = re.search(r"const VERSAO_FLUXO = '([^']+)'", codigo)
    if not versao:
        raise SystemExit("VERSAO_FLUXO não encontrada em src/fluxo/00-inicio.js")
    return versao.group(1)


def ler_codigo():
    """(versão, código do Dealer/Fluxo, código do tema), como vão para a extensão. Usada também pelos testes."""
    codigo_tema = ler_tema()
    codigo = juntar(PASTA_FLUXO)
    return versao_fluxo(codigo), codigo, codigo_tema


def manifesto(navegador, versao, teste=False):
    m = {
        "manifest_version": 3,
        "name": "Dealer/Fluxo",
        "short_name": "Dealer/Fluxo",
        "version": versao,
        # A Chrome Web Store aceita no máximo 132 caracteres aqui (conferido abaixo, em gerar())
        "description": "Barra de tarefas, atalhos, aviso de novos fluxos e temas de cores para o DealerNet Workflow. Extensão não oficial.",
        "icons": {str(t): f"icones/icone{t}.png" for t in (16, 32, 48, 128)},
        "content_scripts": [{
            # Tema de cores: antes de tudo, para o portal já abrir com as cores (desligado por padrão).
            # Também na tela de login.
            "matches": PAGINAS_TEMA,
            "js": ["dealer-tema.js"],
            "run_at": "document_start",
            "world": "MAIN",
        }, {
            # Ponte da telemetria entre a página e o fundo da extensão (mundo isolado, só repassa mensagens)
            "matches": PAGINAS,
            "js": ["telemetria-ponte.js"],
            "run_at": "document_start",
        }, {
            "matches": PAGINAS,
            "js": ["vendor/Sortable.min.js", "dealerfluxo.js"],
            "run_at": "document_idle",
            # Roda no contexto da página, para acessar o ExtJS e o oW5Portal do portal
            "world": "MAIN",
        }],
        # Portais em outros endereços: o usuário ativa pelo botão da extensão. "scripting" registra o
        # script para o site, "activeTab" deixa o popup ver se a aba atual é o portal (só quando o
        # usuário clica no botão), e a permissão de cada site é pedida na hora (optional_host_permissions).
        # "alarms": conferir de hora em hora se há estatísticas de uso de dias anteriores para enviar
        "permissions": ["scripting", "storage", "activeTab", "alarms"],
        "optional_host_permissions": ["http://*/*", "https://*/*"],
        "action": {
            "default_title": "Dealer/Fluxo",
            "default_popup": "popup.html",
            "default_icon": {str(t): f"icones/icone{t}.png" for t in (16, 32)},
        },
        "options_ui": {"page": "opcoes.html", "open_in_tab": True},
    }
    if navegador != "firefox":
        # Empresas podem desligar a telemetria por política do navegador (Chrome/Edge: storage gerenciado)
        m["storage"] = {"managed_schema": "managed_schema.json"}
    if teste:
        m["host_permissions"] = ["http://*/*", "https://*/*"]
    if navegador == "firefox":
        m["background"] = {"scripts": ["background.js"]}
        m["browser_specific_settings"] = {
            # Android: as permissões de dados (data_collection_permissions) só existem a partir do 142
            "gecko_android": {"strict_min_version": "142.0"},
            "gecko": {
                "id": ID_FIREFOX,
                # 140: primeira com o consentimento de dados embutido (antes dela a extensão teria de ter o próprio)
                "strict_min_version": "140.0",
                # Estatísticas de uso (opcional, marcado por padrão na instalação) e, só se o usuário ativar,
                # as imagens sem ícone do tema (nome do arquivo, dica e página: conteúdo do site)
                "data_collection_permissions": {"required": ["none"], "optional": ["technicalAndInteraction", "websiteContent"]},
            }
        }
    else:
        m["background"] = {"service_worker": "background.js"}
        m["minimum_chrome_version"] = "111"      # primeira versão com content_scripts "world": "MAIN"
    return m


def gerar(navegador, versao, codigo, codigo_tema, teste=False):
    destino = os.path.join(AQUI, "build", navegador + ("-teste" if teste else ""))
    shutil.rmtree(destino, ignore_errors=True)
    os.makedirs(os.path.join(destino, "vendor"))
    os.makedirs(os.path.join(destino, "icones"))

    if len(manifesto(navegador, versao, teste)["description"]) > 132:
        raise SystemExit("A descrição do manifesto passou de 132 caracteres (limite da Chrome Web Store)")
    with open(os.path.join(destino, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifesto(navegador, versao, teste), f, ensure_ascii=False, indent=2)
    with open(os.path.join(destino, "dealerfluxo.js"), "w", encoding="utf-8") as f:
        f.write(f"// Dealer/Fluxo {versao} - gerado a partir de src/fluxo/ por build.py\n")
        f.write(codigo)
    with open(os.path.join(destino, "dealer-tema.js"), "w", encoding="utf-8") as f:
        f.write(codigo_tema)
    shutil.copy(os.path.join(AQUI, "vendor", "Sortable.min.js"), os.path.join(destino, "vendor"))
    # Licenças: a do Dealer/Fluxo (GPL-3.0) e a do SortableJS (MIT, exige manter o aviso junto)
    shutil.copy(os.path.join(AQUI, "vendor", "Sortable.LICENSE"), os.path.join(destino, "vendor"))
    shutil.copy(os.path.join(AQUI, "..", "LICENSE"), destino)
    for t in (16, 32, 48, 128):
        shutil.copy(os.path.join(AQUI, "icones", f"icone{t}.png"), os.path.join(destino, "icones"))
    for nome in ARQUIVOS_SRC:
        shutil.copy(os.path.join(AQUI, "src", nome), destino)
    fundo = os.path.join(destino, "background.js")
    with open(fundo, encoding="utf-8") as f:
        texto = f.read()
    if f"'{ENDERECO_TELEMETRIA}'" not in texto:
        raise SystemExit("background.js: endereço da telemetria diferente do build.py")
    if teste:
        with open(fundo, "w", encoding="utf-8") as f:
            f.write(texto.replace(f"'{ENDERECO_TELEMETRIA}'", f"'{ENDERECO_TELEMETRIA_TESTE}'"))

    if teste:
        print(f"{navegador} (teste): {os.path.relpath(destino, AQUI)}/")
        return

    os.makedirs(os.path.join(AQUI, "dist"), exist_ok=True)
    pacote = os.path.join(AQUI, "dist", f"dealer-fluxo-{navegador}-{versao}.zip")
    with zipfile.ZipFile(pacote, "w", zipfile.ZIP_DEFLATED) as z:
        for raiz, _, arquivos in os.walk(destino):
            for nome in sorted(arquivos):
                caminho = os.path.join(raiz, nome)
                z.write(caminho, os.path.relpath(caminho, destino))
    print(f"{navegador}: {os.path.relpath(destino, AQUI)}/  e  {os.path.relpath(pacote, AQUI)}")


if __name__ == "__main__":
    versao, codigo, codigo_tema = ler_codigo()
    print(f"Dealer/Fluxo {versao}")
    for navegador in ("chrome", "firefox"):
        gerar(navegador, versao, codigo, codigo_tema)
    gerar("chrome", versao, codigo, codigo_tema, teste=True)
    gerar("firefox", versao, codigo, codigo_tema, teste=True)
