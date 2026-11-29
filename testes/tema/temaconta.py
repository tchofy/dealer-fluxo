# Simula o tema de conta do DealerNet (gray/volks/...) sem mudar a conta: reescreve as respostas no navegador.
#   portal : aprc_wsconfig.aspx -> layout.theme (o W5Portal.js carrega xtheme-<tema>.css e muda a barra)
#   GeneXus: Resources/Portuguese/WorkWithPlusTheme[Volks].css e a pasta Resources/WorkWithPlusTheme[Volks]/
# Uso (Playwright, antes de abrir o portal):  simular(page.context, 'volks')  ou  simular(page.context, 'gray')
# Resumo em src/tema/README.md ("Temas de conta").
import re
def simular(ctx, tema):
    volks = tema == 'volks'
    def cfg(route):
        r = route.fetch(); t = r.text()
        t = re.sub(r'"theme"\s*:\s*"[^"]*"', '"theme":"%s"' % tema, t)
        route.fulfill(response=r, body=t)
    ctx.route(re.compile(r'.*/aprc_wsconfig\.aspx.*'), cfg)
    de, para = ('WorkWithPlusTheme', 'WorkWithPlusThemeVolks') if volks else ('WorkWithPlusThemeVolks', 'WorkWithPlusTheme')
    def wwp(route):
        u = route.request.url.replace('/' + de + '.css', '/' + para + '.css').replace('/' + de + '/', '/' + para + '/')
        route.fulfill(response=route.fetch(url=u))
    ctx.route(re.compile(r'.*/Resources/(Portuguese/%s\.css|%s/).*' % (de, de)), wwp)
