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
Os esquemas especiais ficam cada um numa pasta de ../src/temas-especiais/ (ver o README de lá): as linhas
"// @especiais <parte>" dos fragmentos viram as partes de todos os especiais, em ordem, e as fontes (.woff2)
entram embutidas no lugar de @fonte:<arquivo>@. Cada especial é conferido aqui (conferir_especial).
A versão é a VERSAO_FLUXO de src/fluxo/00-inicio.js. O Sortable vai junto em vendor/ (as lojas não aceitam código
carregado de CDN). src/ desta pasta tem a parte própria da extensão: background.js (registra o script nos portais
que o usuário ativou), popup.html (botão da extensão) e opcoes.html (configurações), que usam sites.js e sites.css.

A versão de teste já vem com permissão para todos os sites: os testes automáticos não conseguem clicar
no pedido de permissão do navegador. O resto é igual.
"""
import base64
import json
import os
import re
import shutil
import zipfile

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, "..")
PASTA_FLUXO = os.path.join(RAIZ, "src", "fluxo")
PASTA_TEMA = os.path.join(RAIZ, "src", "tema")
PASTA_ESPECIAIS = os.path.join(RAIZ, "src", "temas-especiais")

# O mínimo que cada esquema especial precisa cobrir, conferido no build: seletores que têm de aparecer em cada
# parte. A lista completa (e o que não dá para conferir assim) está em src/temas-especiais/README.md.
COBERTURA_ESPECIAL = {
    # portal e telas (CSS `extra` do esquema): janelas, abas dos dois tipos, grades Ext e GeneXus, menus, dicas,
    # barras, campos
    "esquema.js": [".x-window", "x-tab", "Tab", ".x-grid", "WorkWith", ".x-menu", ".x-tip", "x-toolbar", "input"],
    # Dealer/Fluxo: barra de tarefas, menus, configurações e janelas, avisos, tutoriais/boas-vindas, busca no menu,
    # lupa da busca nas listas
    "fluxo.js": ["#barraDeTarefas", ".x-menu", ".barraTarefasConfig", "barraTarefasJanela", ".barraTarefasNotificacao",
                 "dnf-aviso", ".barraTarefasTutorial", "#dnf-busca", "#dnf-lupa"],
}
PARTES_ESPECIAL = ("recursos.js", "esquema.js", "fluxo.js")
RE_MARCA_ESPECIAIS = re.compile(r"^[ \t]*// @especiais (recursos|esquema|fluxo)\n", re.M)
MARCA_REGISTRO = "/* @especiais registro */"
RE_FONTE = re.compile(r"@fonte:([A-Za-z0-9._-]+)@")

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


def conferir_especial(pasta):
    """Lê e confere um esquema especial (uma pasta de src/temas-especiais/). Devolve o especial.json com "pasta"."""
    nome = os.path.basename(pasta)
    erro = lambda msg: SystemExit(f"src/temas-especiais/{nome}: {msg}")
    try:
        with open(os.path.join(pasta, "especial.json"), encoding="utf-8") as f:
            meta = json.load(f)
    except (OSError, ValueError) as e:
        raise erro(f"especial.json ausente ou inválido ({e})")
    faltam = {"id", "nome", "ordem", "funcaoFluxo", "fontes"} - set(meta)
    if faltam:
        raise erro(f"faltam campos no especial.json: {', '.join(sorted(faltam))}")
    id_ = meta["id"]
    if id_ != nome or not re.fullmatch(r"[a-z][a-z0-9-]*", id_):
        raise erro(f"o id ({id_!r}) precisa ser igual ao nome da pasta, em minúsculas")
    if not isinstance(meta["ordem"], int) or not re.fullmatch(r"css[A-Z]\w*", str(meta["funcaoFluxo"])):
        raise erro("ordem precisa ser um número e funcaoFluxo um nome como cssNome")
    textos = {}
    for parte in PARTES_ESPECIAL:
        try:
            with open(os.path.join(pasta, parte), encoding="utf-8") as f:
                textos[parte] = f.read()
        except OSError:
            raise erro(f"falta o arquivo {parte}")
        if not textos[parte].endswith("\n"):
            raise erro(f"{parte} precisa terminar com uma quebra de linha")
        if RE_MARCA_ESPECIAIS.search(textos[parte]) or MARCA_REGISTRO in textos[parte]:
            raise erro(f"{parte} não pode ter marcadores @especiais")
    esquema, fluxo = textos["esquema.js"], textos["fluxo.js"]
    if esquema.count(f"'{id_}': {{") != 1 or "especial: true" not in esquema or f"nome: '{meta['nome']}'" not in esquema:
        raise erro(f"esquema.js precisa ter uma entrada '{id_}': {{ nome: '{meta['nome']}', ..., especial: true, ... }}")
    if f"function {meta['funcaoFluxo']}(" not in fluxo:
        raise erro(f"fluxo.js precisa definir function {meta['funcaoFluxo']}()")
    if f'html[data-dealer-tema-esquema="{id_}"]' not in fluxo:
        raise erro(f'o CSS de fluxo.js precisa ficar preso a html[data-dealer-tema-esquema="{id_}"]')
    for parte, seletores in COBERTURA_ESPECIAL.items():
        sem = [s for s in seletores if s not in textos[parte]]
        if sem:
            raise erro(f"{parte} não cobre: {', '.join(sem)} (ver src/temas-especiais/README.md)")
    usadas = set(RE_FONTE.findall("".join(textos.values())))
    declaradas = set(meta["fontes"])
    if usadas != declaradas:
        raise erro(f"fontes usadas ({sorted(usadas)}) diferentes das declaradas no especial.json ({sorted(declaradas)})")
    for arquivo, licenca in meta["fontes"].items():
        if not str(licenca).strip():
            raise erro(f"a fonte {arquivo} precisa da licença no especial.json")
        try:
            with open(os.path.join(pasta, arquivo), "rb") as f:
                if f.read(4) != b"wOF2":
                    raise erro(f"{arquivo} não é uma fonte WOFF2")
        except OSError:
            raise erro(f"falta o arquivo da fonte {arquivo}")
    return {**meta, "pasta": pasta}


def especiais():
    """Os esquemas especiais, conferidos e na ordem do especial.json. Pastas que começam com _ (o modelo) ficam de fora."""
    lista = [conferir_especial(os.path.join(PASTA_ESPECIAIS, n)) for n in sorted(os.listdir(PASTA_ESPECIAIS))
             if not n.startswith("_") and os.path.isdir(os.path.join(PASTA_ESPECIAIS, n))]
    for campo in ("ordem", "funcaoFluxo"):
        valores = [e[campo] for e in lista]
        if len(set(valores)) != len(valores):
            raise SystemExit(f"src/temas-especiais/: dois especiais com {campo} igual")
    return sorted(lista, key=lambda e: e["ordem"])


def parte_especial(especial, parte):
    """Uma parte de um especial (recursos, esquema ou fluxo), com as fontes embutidas."""
    with open(os.path.join(especial["pasta"], parte + ".js"), encoding="utf-8") as f:
        texto = f.read()
    def embutir(m):
        with open(os.path.join(especial["pasta"], m.group(1)), "rb") as f:
            return "data:font/woff2;base64," + base64.b64encode(f.read()).decode("ascii")
    return RE_FONTE.sub(embutir, texto)


def com_especiais(codigo, onde, partes):
    """Troca as linhas "// @especiais <parte>" (e o marcador do registro do Fluxo) pelas partes dos especiais."""
    lista = especiais()
    achadas = [m.group(1) for m in RE_MARCA_ESPECIAIS.finditer(codigo)] + (["registro"] if MARCA_REGISTRO in codigo else [])
    if sorted(achadas) != sorted(partes):
        raise SystemExit(f"{onde}: marcadores @especiais encontrados {achadas}, esperados {list(partes)} (uma vez cada)")
    codigo = RE_MARCA_ESPECIAIS.sub(lambda m: "".join(parte_especial(e, m.group(1)) for e in lista), codigo)
    chave = lambda i: i if re.fullmatch(r"[a-z_][a-z0-9_]*", i) else f"'{i}'"
    return codigo.replace(MARCA_REGISTRO, ", ".join(f"{chave(e['id'])}: {e['funcaoFluxo']}" for e in lista))


def ler_tema(caminho=None):
    """Código do Dealer/Tema como vai para a extensão. caminho: uma pasta de fragmentos (padrão: src/tema/) ou um
    arquivo já juntado (ex. o dealer-tema.js de outra versão, para as ferramentas de testes/tema/ compararem)."""
    caminho = caminho or PASTA_TEMA
    if not os.path.isdir(caminho):
        with open(caminho, encoding="utf-8") as f:
            return f.read()
    # Uma versão só para os dois scripts: a do tema (DealerTema.versao, que a telemetria das imagens sem ícone
    # manda como versaoTema) é a da extensão
    codigo = com_especiais(juntar(caminho), "src/tema/", ("recursos", "esquema"))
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
    codigo = com_especiais(juntar(PASTA_FLUXO), "src/fluxo/", ("fluxo", "registro"))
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
    # Animações dos [?] das configurações (testes/gifs_ajuda.py), lidas pelo background.js quando pedidas
    pasta_ajuda = os.path.join(AQUI, "ajuda")
    if os.path.isdir(pasta_ajuda):
        os.makedirs(os.path.join(destino, "ajuda"))
        for nome in sorted(os.listdir(pasta_ajuda)):
            if re.fullmatch(r"[a-z0-9-]+\.gif", nome):
                shutil.copy(os.path.join(pasta_ajuda, nome), os.path.join(destino, "ajuda"))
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
