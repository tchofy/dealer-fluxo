#!/usr/bin/env python3
"""
Testes automáticos do Dealer/Fluxo, no portal DealerNet de verdade, navegando como um usuário
(cliques, teclado e arrastos com o mouse).

Uso:
    DN_URL=https://<empresa>.dealernetworkflow.com.br/ DN_USUARIO=seu.usuario DN_SENHA='sua senha' python3 testes/testar.py
    (sem as variáveis, a senha é pedida no terminal)

Opções:
    --tela 1280x620        tamanho da área da página (pode repetir; padrão: 1280x620 e 1920x960)
    --extensao             testa a extensão gerada (extensao/build/chrome-teste) em vez de injetar o código na página;
                           inclui o teste "outro_dominio" (portal em outro endereço, via um proxy local)
    --navegador firefox    roda no Firefox do Playwright (padrão: chromium). No Firefox a extensão é instalada
                           como temporária, e o teste que precisa de rede lenta simulada é pulado
    --mostrar              abre o navegador na tela (padrão: invisível)
    --so nome1,nome2       roda só esses testes
    --lista                lista os testes e sai
    --url URL              endereço do portal (ou a variável DN_URL), ex.: https://<empresa>.dealernetworkflow.com.br/

Segurança: os testes só abrem telas de consulta (Cadastro > Pessoas, CRM > Pesquisas) e geram um relatório
(Títulos Emitidos a Receber, só leitura), nunca salvam nada (exceção: documentos_os confirma, sem mudar nada, o
cadastro do cliente da OS quando o DealerNet pede a conferência de 30 dias), e desmarcam os fluxos que marcarem na Caixa de Entrada. As configurações do
Dealer/Fluxo usadas nos testes ficam num perfil temporário do navegador, separado do seu.

Saída: resumo no terminal; capturas de tela das falhas em testes/resultados/<data-hora>/.
"""
import argparse
import datetime
import getpass
import os
import re
import shutil
import sys
import tempfile
import time
import traceback
from playwright.sync_api import sync_playwright

import firefox_rdp
import proxy_portal
from nucleo import AQUI, EXTENSAO, Falha, PORTA_PROXY, PORTA_RDP, PORTA_TELEMETRIA, PREFS_FIREFOX, Portal, RAIZ, RUIDO_DO_PORTAL, SCRIPT_INICIAL, TESTES, verificar
from extensoes import ServidorTelemetria

import casos  # noqa: F401  (registra os testes)


# No GitHub Actions (CI=true) o que é impresso é editado antes: o registro dos testes fica guardado no GitHub
# (e é público se o repositório for público), e as mensagens de falha podem trazer dados do portal (endereço,
# usuário, textos e números das telas). Localmente sai tudo; DN_LOG_COMPLETO=1 desliga a edição no CI.
EDITAR_REGISTRO = os.environ.get("CI") == "true" and os.environ.get("DN_LOG_COMPLETO") != "1"


def editar_registro(texto):
    if not EDITAR_REGISTRO:
        return texto
    texto = str(texto)
    texto = re.split(r"\n\s*Call log:", texto)[0]                      # registro do Playwright (traz HTML da tela)
    url = os.environ.get("DN_URL", "")
    host = re.sub(r"^https?://([^/]+).*$", r"\1", url) if url else ""
    if host:
        texto = re.sub(re.escape(host), "[portal]", texto, flags=re.I)
        texto = re.sub(r"\b" + re.escape(host.split(".")[0]) + r"\b", "[empresa]", texto, flags=re.I)
    usuario = os.environ.get("DN_USUARIO", "")
    if usuario:
        texto = re.sub(re.escape(usuario), "[usuario]", texto, flags=re.I)
    texto = re.sub(r">[^<>]{2,}<", ">…<", texto)                         # textos dentro de HTML
    texto = re.sub(r"\d{5,}(?!\d)(?!\s*ms)", "#####", texto)                            # documentos, números de OS, telefones
    return texto


def executavel_chromium():
    # O Google Chrome de marca não aceita mais --load-extension; só o Chromium do sistema ou o do Playwright
    for caminho in ("/usr/sbin/chromium", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if os.path.exists(caminho):
            return caminho
    return None  # usa o Chromium do Playwright


def rodar_em_tela(pw, args, tela, usuario, senha, selecionados, pasta):
    largura, altura = (int(x) for x in tela.lower().split("x"))
    perfil = tempfile.mkdtemp(prefix="dealerfluxo-teste-")
    extensao = EXTENSAO[args.navegador]
    if args.extensao and not os.path.exists(os.path.join(extensao, "manifest.json")):
        raise SystemExit("Rode python3 extensao/build.py antes de usar --extensao")
    opcoes = dict(headless=not args.mostrar, viewport={"width": largura, "height": altura})
    if args.navegador == "firefox":
        opcoes["firefox_user_prefs"] = PREFS_FIREFOX
        if args.extensao:
            opcoes["args"] = ["-start-debugger-server", str(PORTA_RDP)]
        contexto = pw.firefox.launch_persistent_context(perfil, **opcoes)
        if args.extensao:
            r = firefox_rdp.instalar_temporario(PORTA_RDP, extensao)
            verificar("addon" in r, f"o Firefox não instalou a extensão: {r}")
    else:
        opcoes["executable_path"] = executavel_chromium()
        if args.extensao:
            opcoes["args"] = [f"--disable-extensions-except={extensao}", f"--load-extension={extensao}"]
            if opcoes["headless"]:
                opcoes["args"].append("--headless=new")
                opcoes["headless"] = False
        contexto = pw.chromium.launch_persistent_context(perfil, **opcoes)
    proxy = proxy_portal.iniciar_em_segundo_plano(PORTA_PROXY, args.url) if args.extensao else None
    args.telemetria = ServidorTelemetria(PORTA_TELEMETRIA) if args.extensao else None
    resultados = []
    try:
        contexto.add_init_script(SCRIPT_INICIAL)
        page = contexto.pages[0] if contexto.pages else contexto.new_page()
        portal = Portal(page, args)
        args.usuario, args.senha = usuario, senha
        portal.login(usuario, senha)
        for nome, descricao, funcao in selecionados:
            inicio = time.time()
            try:
                funcao(portal)
                erros = [e for e in portal.erros if not any(r in e for r in RUIDO_DO_PORTAL)]
                verificar(not erros, f"erros de JavaScript na página: {erros}")
                resultados.append((nome, True, "", time.time() - inicio))
                print(f"  OK     {nome:24} {time.time() - inicio:5.1f}s")
            except Exception as e:
                arquivo = os.path.join(pasta, f"{tela}-{nome}.png")
                try:
                    page.screenshot(path=arquivo)
                except Exception:
                    arquivo = "(sem captura)"
                motivo = editar_registro(str(e) if isinstance(e, Falha) else f"{type(e).__name__}: {e}")
                if not isinstance(e, Falha):
                    print(editar_registro(traceback.format_exc()), file=sys.stderr)
                aviso = getattr(funcao, "so_avisa", False)
                resultados.append((nome, "aviso" if aviso else False, motivo, time.time() - inicio))
                print(f"  {'AVISO ' if aviso else 'FALHOU'} {nome:24} {time.time() - inicio:5.1f}s  {motivo}\n         captura: {os.path.relpath(arquivo, RAIZ)}")
                if aviso and os.environ.get("GITHUB_ACTIONS"):
                    print(f"::warning title={nome} ({tela}, {args.navegador})::{motivo}".replace("\n", " "))
            finally:
                try:
                    portal.latencia(0)
                except Exception:
                    pass
    finally:
        contexto.close()
        if proxy:
            proxy.shutdown()
            proxy.server_close()
        if args.telemetria:
            args.telemetria.fechar()
        shutil.rmtree(perfil, ignore_errors=True)
    return resultados


def main():
    analisador = argparse.ArgumentParser(description="Testes do Dealer/Fluxo no portal DealerNet")
    analisador.add_argument("--tela", action="append", help="LARGURAxALTURA da área da página")
    analisador.add_argument("--extensao", action="store_true")
    analisador.add_argument("--mostrar", action="store_true")
    analisador.add_argument("--navegador", choices=["chromium", "firefox"], default="chromium")
    analisador.add_argument("--so", default="")
    analisador.add_argument("--lista", action="store_true")
    analisador.add_argument("--url", default=os.environ.get("DN_URL"))
    args = analisador.parse_args()
    if not args.url:
        raise SystemExit("Informe o endereço do portal: --url https://<empresa>.dealernetworkflow.com.br/ (ou a variável DN_URL)")

    if args.lista:
        for nome, descricao, funcao in TESTES:
            notas = (["só com --extensao"] if funcao.so_extensao else []) + (["só no Chromium"] if funcao.so_chromium else []) + (["só avisa"] if funcao.so_avisa else [])
            print(f"{nome:24} {descricao}{'  [' + ', '.join(notas) + ']' if notas else ''}")
        return 0

    selecionados = [t for t in TESTES if (args.extensao or not t[2].so_extensao) and
                    (args.navegador == "chromium" or not t[2].so_chromium)]
    if args.so:
        nomes = [n.strip() for n in args.so.split(",") if n.strip()]
        desconhecidos = set(nomes) - {t[0] for t in TESTES}
        if desconhecidos:
            raise SystemExit(f"Testes desconhecidos: {', '.join(sorted(desconhecidos))} (use --lista)")
        selecionados = [t for t in selecionados if t[0] in nomes]

    # O CI roda Chromium e Firefox ao mesmo tempo, com a mesma conta e a mesma OS. A impressão da OS (documentos_os)
    # não pode rodar nos dois juntos: o link "Download Documento(s)" vale uma vez só, e um teste gasta o do outro.
    # Então ela fica em pontos diferentes da bateria: primeiro no Chromium (0 a ~1 min de cada tela) e a 60% da lista
    # no Firefox (~5 a ~6,5 min; cada tela leva ~10,5 min): ~4 min de folga dos dois lados, pelos tempos do CI.
    for i, t in enumerate(selecionados):
        if t[0] == "documentos_os":
            selecionados.insert(0 if args.navegador == "chromium" else int(len(selecionados) * 0.6), selecionados.pop(i))
            break

    usuario = os.environ.get("DN_USUARIO") or input("Usuário DealerNet: ")
    senha = os.environ.get("DN_SENHA") or getpass.getpass("Senha: ")
    telas = args.tela or ["1280x620", "1920x960"]
    pasta = os.path.join(AQUI, "resultados", datetime.datetime.now().strftime("%Y-%m-%d_%H-%M-%S"))
    os.makedirs(pasta, exist_ok=True)

    todos = {}
    with sync_playwright() as pw:
        for tela in telas:
            print(f"\nTela {tela} ({'extensão' if args.extensao else 'injetado'}, {args.navegador}):")
            todos[tela] = rodar_em_tela(pw, args, tela, usuario, senha, selecionados, pasta)

    falhas = [(tela, r) for tela, rs in todos.items() for r in rs if r[1] is False]
    avisos = [(tela, r) for tela, rs in todos.items() for r in rs if r[1] == "aviso"]
    total = sum(len(rs) for rs in todos.values())
    print(f"\n{total - len(falhas) - len(avisos)} de {total} testes passaram"
          + (f" ({len(avisos)} com aviso, sem contar como falha)." if avisos else "."))
    for tela, (nome, _, motivo, _) in falhas:
        print(f"  {tela} {nome}: {motivo}")
    for tela, (nome, _, motivo, _) in avisos:
        print(f"  AVISO {tela} {nome}: {motivo}")
    if not falhas and not avisos:
        shutil.rmtree(pasta, ignore_errors=True)
    return 1 if falhas else 0


if __name__ == "__main__":
    sys.exit(main())   # código 1 com alguma falha: é o que faz o job do CI ficar vermelho
