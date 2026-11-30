"""Extensão gerada nos testes (Chromium e Firefox) e o servidor local que recebe a telemetria da build de teste."""
import firefox_rdp
import http.server
import json
import os
import threading
from nucleo import EXTENSAO, PORTA_RDP, verificar


class ExtensaoChromium:
    """Usa a extensão como o usuário: popup e página de configurações (abertos em abas)."""
    def __init__(self, contexto):
        self.contexto = contexto
        self.sw = contexto.service_workers[0] if contexto.service_workers else contexto.wait_for_event("serviceworker", timeout=15000)
        self.id = self.sw.url.split("/")[2]
        self.paginas = []

    def _abrir(self, caminho):
        pg = self.contexto.new_page()
        self.paginas.append(pg)
        pg.goto(f"chrome-extension://{self.id}/{caminho}")
        return pg

    def aba(self, inicio_url):
        return self.sw.evaluate(f"async () => (await chrome.tabs.query({{}})).find(t => t.url.startsWith('{inicio_url}')).id")

    def ativar(self, aba):
        popup = self._abrir(f"popup.html?aba={aba}")
        popup.get_by_text("Esta é a página que abre depois do login").wait_for(timeout=10000)
        verificar(popup.locator("#sites li").count() == 1, "a lista deveria ter só o endereço padrão")
        popup.get_by_role("button", name="Ativar Dealer/Fluxo neste site").click()
        popup.get_by_text("está ativo neste site").wait_for(timeout=15000)
        verificar(popup.locator("#sites li").count() == 2, "o site ativado não apareceu na lista do popup")

    def registrados(self):
        return self.sw.evaluate("async () => (await chrome.scripting.getRegisteredContentScripts()).map(r => r.matches.find(m => m.includes('/Portal/')) || r.matches[0])")

    def remover(self, host):
        opcoes = self._abrir("opcoes.html")
        opcoes.locator("#sites li").nth(1).wait_for(timeout=5000)
        verificar(host in opcoes.locator("#sites li").nth(1).inner_text(), "o site não aparece nas configurações")
        opcoes.locator("button.remover").click()
        opcoes.get_by_text("Removido").wait_for(timeout=5000)
        verificar(opcoes.locator("#sites li").count() == 1, "o site continuou na lista depois de remover")

    def fundo(self, expressao):
        """Avalia uma expressão (pode usar await) no fundo da extensão."""
        return self.sw.evaluate(f"async () => {{ return ({expressao}); }}")

    def fechar(self):
        for pg in self.paginas:
            try:
                pg.close()
            except Exception:
                pass


class ExtensaoFirefox:
    """No Firefox o Playwright não abre as páginas moz-extension://: faz o que o popup e as configurações
    fazem chamando o fundo da extensão (as mesmas funções que eles chamam)."""
    def __init__(self, id_extensao):
        self.ext = firefox_rdp.Extensao(PORTA_RDP, id_extensao)

    def aba(self, inicio_url):
        return self.ext.avaliar(f"(await chrome.tabs.query({{}})).find(t => t.url.startsWith('{inicio_url}')).id")

    def ativar(self, aba):
        url = self.ext.avaliar(f"(await chrome.tabs.get({aba})).url")
        site = self.ext.avaliar(f"(u => ({{origem: `${{u.protocol}}//${{u.hostname}}/*`, padrao: `${{u.protocol}}//${{u.hostname}}${{u.pathname}}*`}}))(new URL({json.dumps(url)}))")
        self.ext.avaliar(f"chrome.storage.local.set({{pendente: {{...{json.dumps(site)}, aba: {aba}}}}})")
        verificar(self.ext.avaliar("concluirPendente()") is True, "o fundo da extensão não concluiu a ativação")

    def registrados(self):
        return self.ext.avaliar("(await chrome.scripting.getRegisteredContentScripts()).map(r => r.matches.find(m => m.includes('/Portal/')) || r.matches[0])")

    def remover(self, host):
        sites = self.ext.avaliar("(await chrome.storage.local.get('sites')).sites || []")
        verificar(len(sites) == 1 and host in sites[0]["padrao"], f"sites guardados: {sites}")
        self.ext.avaliar(f"removerSite({json.dumps(sites[0]['id'])})")
        verificar(self.ext.avaliar("(await chrome.storage.local.get('sites')).sites") == [], "o site continuou na lista depois de remover")

    def fundo(self, expressao):
        return self.ext.avaliar(expressao)

    def fechar(self):
        # Uma conexão de depuração aberta faz a próxima (outro teste) esperar para sempre pelo fundo da extensão
        try:
            self.ext.c.s.close()
        except Exception:
            pass


def extensao_do_teste(p):
    if p.args.navegador == "firefox":
        with open(os.path.join(EXTENSAO["firefox"], "manifest.json"), encoding="utf-8") as f:
            return ExtensaoFirefox(json.load(f)["browser_specific_settings"]["gecko"]["id"])
    return ExtensaoChromium(p.page.context)


class ServidorTelemetria:
    """Faz o papel do servidor da telemetria (a build de teste manda para cá) e guarda o que recebeu."""
    def __init__(self, porta):
        self.recebidos = []
        recebidos = self.recebidos

        class Tratador(http.server.BaseHTTPRequestHandler):
            def _cabecalhos(self, status):
                self.send_response(status)
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
                self.send_header("Access-Control-Allow-Headers", "Content-Type")
                self.end_headers()

            def do_OPTIONS(self):
                self._cabecalhos(204)

            def do_POST(self):
                corpo = self.rfile.read(int(self.headers.get("Content-Length") or 0))
                try:
                    recebidos.append((self.path, json.loads(corpo)))
                except ValueError:
                    recebidos.append((self.path, corpo.decode("utf-8", "replace")))
                self._cabecalhos(204)

            def log_message(self, *args):
                pass

        self.servidor = http.server.ThreadingHTTPServer(("127.0.0.1", porta), Tratador)
        threading.Thread(target=self.servidor.serve_forever, daemon=True).start()

    def de(self, caminho):
        return [corpo for c, corpo in self.recebidos if c == caminho]

    def fechar(self):
        self.servidor.shutdown()
        self.servidor.server_close()
