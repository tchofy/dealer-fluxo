# Ajudantes de teste (Playwright) para o portal do DealerNet com o Dealer/Tema injetado.
# A senha NUNCA fica aqui: vem de um arquivo passado em `senha_arq` (ex. no scratchpad, chmod 600, apagado depois).
#
#   from portal import navegador, entrar, abrir_portal, abrir_menu, quadro
#   with navegador() as b:
#       ctx = entrar(b, 'seu.usuario', '/caminho/.senha')            # só preenche e confere; não troca nada na conta
#       pg = abrir_portal(ctx, tema='dracula')                    # tema=None: sem Dealer/Tema
#       f = abrir_menu(pg, '>Oficina>Agendamento>Quadro Agendamento Produtivo')   # devolve o frame da tela
#
# O site é tratado como somente leitura: nada aqui clica em salvar/confirmar.
import os, sys, contextlib
from playwright.sync_api import sync_playwright

# Endereço do portal: a variável DN_URL (ex. https://<empresa>.dealernetworkflow.com.br/), como em testes/testar.py.
# Sem ela, um endereço genérico (serve para as páginas falsas, sem rede; não para abrir o portal de verdade).
BASE = os.environ.get('DN_URL', 'https://portal.dealernetworkflow.com.br/').rstrip('/') + '/'
AQUI = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(AQUI, '..', '..', 'src', 'tema')   # pasta de fragmentos (ou um dealer-tema.js já juntado)
sys.path.insert(0, AQUI)
sys.path.insert(0, os.path.join(AQUI, '..'))
sys.path.insert(0, os.path.join(AQUI, '..', '..', 'extensao'))
from build import ler_tema   # noqa: E402


@contextlib.contextmanager
def navegador(exe='/usr/sbin/chromium'):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe)
        try: yield b
        finally: b.close()


def entrar(b, usuario, senha_arq, tela=(1500, 950), conta=None):
    ctx = b.new_context(viewport={'width': tela[0], 'height': tela[1]})
    if conta:
        from temaconta import simular
        simular(ctx, conta)
    pg = ctx.new_page()
    pg.goto(BASE + 'LoginAux.aspx?Windows'); pg.wait_for_timeout(2000)
    if pg.locator('#TROCAUSUARIO').count() and pg.locator('#TROCAUSUARIO').is_visible():
        pg.click('#TROCAUSUARIO'); pg.wait_for_timeout(1500)
    pg.fill('#vUSUARIO_IDENTIFICADORALTERNATIVO', usuario)
    pg.fill('#vUSUARIOSENHA_SENHA', open(senha_arq).read())
    v = pg.input_value('#vUSUARIO_IDENTIFICADORALTERNATIVO')
    assert v.lower() == usuario.lower(), 'usuário errado no campo: %r' % v
    pg.press('#vUSUARIOSENHA_SENHA', 'Tab'); pg.wait_for_timeout(1000)
    from nucleo import falhar_por_captcha        # captcha na tela: não envia (ver testes/nucleo.py)
    falhar_por_captcha(pg, 'antes de entrar')
    pg.click('#IMAGE3'); pg.wait_for_timeout(7000)
    assert '/Portal/' in pg.url, 'login falhou: ' + pg.url
    pg.close()
    return ctx


def abrir_portal(ctx, tema='dracula', lib=LIB, espera=7000):
    pg = ctx.new_page()
    pg.erros = []
    pg.on('pageerror', lambda e: pg.erros.append(str(e)[:150]))
    if tema:
        pg.add_init_script(script="try{localStorage.setItem('DealerTema.config', JSON.stringify({tema:%r,imagens:true}))}catch(e){}" % tema)
        pg.add_init_script(script=ler_tema(lib))
    pg.goto(BASE + 'Portal/default.html'); pg.wait_for_timeout(espera)
    return pg


MENU_JS = """cam=>{const vis=(arr,c)=>{for(const it of (arr||[])){ if(!it) continue; const cc=c+'>'+it.text;
  const sub=it.menu&&(it.menu.items?it.menu.items.items||it.menu.items:it.menu);
  if(sub&&sub.length){const r=vis(sub,cc); if(r) return r;} else if(cc===cam) return it;} };
  const it=vis(oW5Portal.menuItems,''); if(!it) return false; it.handler.call(it.scope||it,it); return true}"""


def abrir_menu(pg, caminho, espera=7000):
    """Abre a tela pelo item de menu (caminho '>Menu>Sub>Item') e devolve o frame dela."""
    antes = set(pg.frames)
    assert pg.evaluate(MENU_JS, caminho), 'item de menu não achado: ' + caminho
    pg.wait_for_timeout(espera)
    novos = [f for f in pg.frames if f not in antes and f.url.startswith('http')]
    return novos[-1] if novos else None


def listar_menu(pg):
    return pg.evaluate("""()=>{const out=[]; const vis=(arr,c)=>{for(const it of (arr||[])){ if(!it) continue; const cc=c+'>'+it.text;
      const sub=it.menu&&(it.menu.items?it.menu.items.items||it.menu.items:it.menu); if(sub&&sub.length) vis(sub,cc); else out.push(cc);} };
      vis(oW5Portal.menuItems,''); return out}""")
