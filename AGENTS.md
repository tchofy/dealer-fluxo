# Guia do código (para pessoas e assistentes de IA)

Dealer/Fluxo é uma extensão de navegador (Chrome e Firefox, Manifest V3) para o portal do DealerNet Workflow:
barra de tarefas, atalhos, avisos de fluxos, busca no menu e nas listas, e os temas de cores do Dealer/Tema.
Não é um produto oficial da DealerNet. Código, comentários e textos em **português do Brasil**.

## Onde fica cada coisa

| Caminho | O que é |
|---|---|
| `src/fluxo/NN-nome.js` | Dealer/Fluxo na página: um IIFE grande, em fragmentos (um por seção) que o build junta em ordem de nome. |
| `src/tema/NN-nome.js` | Dealer/Tema, também em fragmentos: motor de cores, esquemas (`ESQUEMAS`), ícones (`ICONES`, `IMG_ICONES`, `BOTOES`), fontes e a API `window.DealerTema`. |
| `src/tema/README.md` | O que o tema cobre, como funciona e as ferramentas dele. |
| `src/temas-especiais/` | Um esquema especial por pasta (paleta, CSS do portal, visual do Fluxo, fontes) e o `_modelo/`. |
| `extensao/build.py` | Gera a extensão a partir de `src/` (`build/chrome`, `build/firefox`, versões `-teste` e zips em `dist/`). |
| `extensao/src/` | Parte própria da extensão: `background.js` (sites extras, telemetria), `telemetria-ponte.js`, popup e opções. |
| `servidor/` | Servidor das estatísticas de uso (Cloudflare Worker + D1) e `relatorio.py`. |
| `testes/testar.py` | Testes com Playwright num portal DealerNet de verdade (ver `testes/README.md`): `testar.py` roda, `nucleo.py` tem o login e a classe `Portal`, os testes ficam em `testes/casos/` por assunto. |
| `testes/gifs_ajuda.py` | Grava as animações dos [?] (`extensao/ajuda/*.gif`) no portal, anonimizadas e recortadas; o `background.js` as entrega à página quando pedidas. |
| `testes/tema/` | Ferramentas do tema: folha de conferência dos ícones, imagens relatadas sem ícone, simular temas de conta. |

## Gerar e testar

```bash
python3 extensao/build.py                                   # gera tudo; não altera nada em src/
DN_URL=https://<empresa>.dealernetworkflow.com.br/ DN_USUARIO=... DN_SENHA=... python3 testes/testar.py --so nome1,nome2
python3 testes/testar.py --extensao --navegador firefox      # testa a extensão gerada (rode o build antes)
```

- Sem `--extensao`, o teste lê o código de `src/` (com `build.ler_codigo()`) e injeta na página: não precisa de build.
- Os testes precisam de uma conta real no portal. O portal só aceita **uma sessão por usuário**: rodar os testes
  derruba outra sessão aberta com o mesmo usuário.
- A CI (`.github/workflows/testes.yml`) roda build, `web-ext lint`, `node --check` e os testes do servidor a cada push;
  os testes no portal rodam com os segredos do repositório, no Chromium e no Firefox, nas telas 1280x620 e 1920x960.
  Com o CI verde, não precisa rodar a bateria completa localmente: rode só os testes do que mudou (`--so`).
- **O portal é tratado como somente leitura**: os testes e as ferramentas só abrem telas, filtram e geram relatórios.
  Nunca clicar em Salvar/Confirmar/Ok de ação nem alterar campos. **Única exceção** (autorizada): o teste
  `documentos_os`, quando o DealerNet pede para conferir o cadastro do cliente da OS (a cada 30 dias), clica Ok,
  Confirmar sem mudar nenhum campo e Fechar, para voltar à OS.

## Como a extensão roda

- Dois content scripts no **mundo da página** (`world: MAIN`, para acessar `Ext` e `oW5Portal` do portal):
  `dealer-tema.js` (de `src/tema/*.js`, em `document_start`, também na tela de login `LoginAux.aspx`) e
  `dealerfluxo.js` (de `src/fluxo/*.js`, em `document_idle`, só no `Portal/default.html`).
- O código da página não acessa as APIs da extensão: a telemetria passa por `telemetria-ponte.js` (mundo isolado,
  eventos `dealerfluxo:telemetria`) até o `background.js`, que filtra tudo por listas fixas de campos.
- Cada tela do portal é um **iframe da mesma origem**. Os scripts rodam só na janela principal e se instalam nos
  iframes sozinhos (o tema chama `dealerTema(w, d)` para cada documento; o Fluxo usa `instrumentarIframe`).
  A janela `about:blank` de um iframe é reaproveitada quando ele navega: as marcas ficam no `document`, não no `window`.
- O Fluxo chama as funções do próprio portal (`oW5Portal.createWindow`, `minimizeWindow`, `Ext.WindowMgr`) em vez de
  mexer no HTML das janelas.

### Motor de cores (Dealer/Tema)

- O DealerNet não usa variáveis CSS. O tema **traduz** as cores do site: cada folha de estilo ganha uma cópia só com as
  propriedades de cor remapeadas (neutros pela luminância OKLab para a rampa `fundo → superficie → elevado → borda →
  apagado → texto`; cores saturadas para o matiz mais próximo do esquema). Estilos inline, `bgcolor` e `<font color>`
  também são traduzidos, e um MutationObserver acompanha o que o site muda depois.
- **`azul` é o papel de "cor de destaque"** (foco, seleção, botão primário), não necessariamente azul.
- **Variáveis CSS não são traduzidas**: no CSS do Fluxo use cores literais.
- O motor também traduz o CSS do Fluxo. Para usar cores exatas, marque o `<style>`/elemento com `data-dealer-tema`
  (o motor pula esses). Elementos cujas cores são copiadas de estilos já traduzidos também precisam da marca.
- O esquema ativo fica em `html[data-dealer-tema-esquema="<id>"]` de cada documento: CSS por esquema usa esse seletor.
- Imagens do GeneXus viram HTML (`trocarImagem`): a regra vem de `regraDe(src)`, primeiro `IMG_ICONES`
  (`[icone, cor, {caixa, titulo, max, variantes}]`), depois `BOTOES` (`[rótulo, icone, cor]`). Variantes `…D`/`…Disabled`
  herdam a regra base. `variantes: [[seletor, mudanças]]` muda a regra conforme o lugar (`regraNoLugar`).
  Os desenhos (`ICONES`) são SVG de traço `currentColor`, viewBox 24.
- Funções de CSS: `cssBase`, `cssAjustes` (chama `cssComponentes`, `cssImagens` e o `extra` do esquema). Em
  `cssImagens`, o que vem depois de `if (!ext) return s;` só vale em documentos com ExtJS.

### API `window.DealerTema` (só na janela principal)

```js
DealerTema.versao              // versão da extensão (o build põe a VERSAO_FLUXO no lugar de '@VERSAO@')
DealerTema.esquemas()          // [{ id, nome, escuro, especial }]
DealerTema.paleta(id)          // { fundo, superficie, elevado, borda, apagado, texto, vermelho, ..., azul, magenta } ou null
DealerTema.config()            // { tema: 'off'|'auto'|id, claro, escuro, imagens, debug, ocultos, fonte: 'original'|id, tamanho: 80..150 }
DealerTema.definir(parcial)    // grava, aplica em tudo (todas as janelas e abas) e devolve a config completa
DealerTema.aoMudar(fn)         // fn(config) a cada mudança (inclusive de outra aba); devolve a função de cancelar
DealerTema.esquemaAtivo()      // id em uso ('auto' já resolvido) ou null
DealerTema.fontes()            // [{ id, nome, tipo: 'original'|'sistema'|'web' }]  (as do sistema só se instaladas)
DealerTema.tamanhos()          // { min, max, sugeridos }
DealerTema.limparFontes()      // apaga as fontes da internet guardadas no Cache Storage
DealerTema.semIcone()          // [{ arquivo, dica, tela, situacao }] imagens que ESTA versão ainda não cobre
DealerTema.semIconeTexto()     // a mesma lista como texto
DealerTema.aindaSemIcone(nome) // true se a imagem ainda não tem ícone próprio
DealerTema.limparSemIcone()
```

A configuração fica no `localStorage` do portal (`DealerTema.config`; a do Fluxo em `DealerBarraDeTarefas.config`).
A lista "sem ícone" (`DealerTema.semIcone`) se limpa sozinha quando uma versão nova passa a cobrir a imagem.

## Esquemas especiais

Esquemas com `especial: true` (hoje GTA VI `vice` e Cyberpunk 2077 `cyberpunk`) são temas inspirados em algo (jogos etc.),
com **estilização completa**, não só uma paleta. Cada um fica numa pasta de `src/temas-especiais/<id>/`
(`especial.json`, `recursos.js`, `esquema.js`, `fluxo.js` e as fontes `.woff2`), que o build encaixa nos dois scripts.
O que um especial precisa, o que o build confere e como criar um (a partir de `_modelo/`): `src/temas-especiais/README.md`.
Em resumo:

1. Paleta completa, com `escuro` e `especial: true`.
2. `extra(P, c, x)`: o CSS do portal e das telas (só entra com o esquema ligado), cobrindo fundo, janelas, diálogos,
   botões, ícones, campos, grades do GeneXus **e** do Ext, os dois tipos de abas, barra do topo, menus, dicas,
   calendários, legendas e avisos.
3. Fonte própria, se o visual pedir (licença livre, `.woff2` na pasta, embutida pelo build).
4. No Fluxo: `css<Nome>()` preso a `html[data-dealer-tema-esquema="<id>"]` (barra de tarefas em todos os formatos,
   menus, janela de configurações, avisos, busca no menu, botão da busca nas listas, aviso "Aguarde" dos relatórios,
   tela de boas-vindas). O registro `ESTILOS_ESPECIAIS` é gerado pelo build.
5. Testes de aparência passando e cada parte conferida no portal, em mais de um tamanho de tela.

## Fragmentos

`src/fluxo/` e `src/tema/` não têm módulos: são pedaços de um só arquivo cada, juntados por `build.juntar()` sem
nada entre eles, em ordem de nome (`00-inicio.js` abre o IIFE e define as constantes; o último fecha). Tudo continua
no mesmo escopo, então uma função de um fragmento enxerga as dos outros. Os testes e as ferramentas leem o código com
`build.ler_codigo()` / `build.ler_tema()`, como a extensão.

- Um fragmento sozinho não é JavaScript válido: o `node --check` da CI roda nos arquivos gerados.
- Cada fragmento começa com o comentário de seção e termina com quebra de linha; o build recusa nomes fora do padrão
  `NN-nome.js` e números repetidos. Para criar uma seção, crie um fragmento com o número na posição certa
  (renumerar os outros é só renomear arquivos).
- Linhas `// @especiais <parte>` marcam onde entram as partes dos esquemas especiais (`src/temas-especiais/`).

## Regras do código

- **Sem `innerHTML` com valor variável** (o lint da addons.mozilla.org avisa): crie elementos, ou use DOMParser +
  `importNode` como `svgIconeEl`.
- **Nenhum código de fora**: nada de CDN; o único código de terceiros é o SortableJS em `extensao/vendor/`, sem alterações.
  O código não é minificado.
- Nunca use ids `ext-gen*` como seletor (mudam a cada carga).
- `fieldset.Contorno` e outras classes do GeneXus são compartilhadas por muitas telas: ajustes de tamanho só com escopo
  por página (`form[action^="wp_…" i]`).
- Diferencie estados também por forma ou espessura, não só pela cor (acessibilidade para daltonismo).
- **Versão:** `VERSAO_FLUXO` em `src/fluxo/00-inicio.js` é a versão da extensão e também a do tema (a tag `v<versão>`
  precisa ser igual).
  Uma versão por publicação: não suba o número a cada mudança. Como publicar: `extensao/README.md`.
- Textos com acento quebrado vindos do site ("AtenÃ§Ã£o") são bug de codificação do próprio site: deixe como estão.
