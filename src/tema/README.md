# Dealer/Tema

Temas de cores claros e escuros para o DealerNet Workflow (portal ExtJS + telas GeneXus), com
esquemas populares:

- **Escuros:** Dracula, Nord, Gruvbox Dark, Solarized Dark, Catppuccin Mocha, Tokyo Night, One Dark,
  Monokai, GitHub Dark, Rosé Pine, Everforest Dark, Kanagawa
- **Claros:** GitHub Light, Solarized Light, Gruvbox Light, Catppuccin Latte, Nord Light, Rosé Pine Dawn,
  Tokyo Night Day, One Light, Everforest Light
- **Especial:** GTA VI (pôr do sol neon com palmeiras no fundo, títulos em letreiro pesado com as barras do HUD, seleção branca como nos menus do jogo, avisos como mensagens do celular; fonte Anton embutida)
- **Especial:** Cyberpunk 2077 (vermelho neon com canto cortado e cantoneiras, ciano no que está sob o mouse; fonte condensada embutida)
- **Automático:** segue o tema claro/escuro do sistema (usa o último claro e o último escuro escolhidos)

## Instalar / usar

O Dealer/Tema faz parte da extensão Dealer/Fluxo: `tema.js` vira o content script `dealer-tema.js` (roda antes do
Dealer/Fluxo, em `document_start`, também na tela de login), e as opções ficam na engrenagem do Dealer/Fluxo (tema,
claro/escuro do modo automático, trocar imagens por botões, imagens sem ícone, fonte, tamanho, depuração). A API
`window.DealerTema` que o Dealer/Fluxo usa está descrita no [`AGENTS.md`](../../AGENTS.md).

A troca de tema é imediata em todas as janelas abertas, sem recarregar. A escolha fica no `localStorage` do
site (chave `DealerTema.config`). A depuração mostra, sobre cada botão/ícone substituído, a imagem original,
o nome do arquivo e o rótulo usado.

## Fonte e tamanho do texto

Independentes do tema de cores (funcionam com o tema em "Original"):

- **Fonte:** fontes do sistema (só as instaladas aparecem) ou fontes abertas da internet: Atkinson
  Hyperlegible Next e Atkinson Hyperlegible (feitas para legibilidade), Lexend, Inter, Noto Sans, IBM Plex Sans,
  Source Sans 3. Vêm do Bunny Fonts (espelho do Google Fonts sem rastreamento; se falhar, do Google Fonts),
  só os subconjuntos latin/latin-ext, e ficam guardadas no Cache Storage do navegador (`dealer-tema-fontes`).
  A lista de arquivos é conferida de novo a cada 7 dias; arquivos novos do provedor substituem os velhos.
  Sem internet, usa os guardados. Fontes de ícone (Font Awesome) e texto monoespaçado não mudam.
- **Tamanho:** 80–150% do original. O site usa vários tamanhos, então cada `font-size`/`line-height` absoluto
  das folhas de estilo, dos `style=""` e dos `<font size>` é multiplicado pelo fator (em/%/rem acompanham
  sozinhos), inclusive o CSS do próprio tema. Os botões desenhados crescem em altura quando o rótulo quebra
  em duas linhas; as barras do quadro de agendamento (altura fixa) ficam no tamanho original.

## Como funciona

O site não usa variáveis CSS, então o script **traduz as cores do próprio site** para a paleta do esquema:

- Cada folha de estilo ganha, logo depois dela, uma cópia só com as propriedades de cor traduzidas (mesmos
  seletores, mesma ordem, então a cascata original é preservada). Leva ~10–20 ms por tela.
- Cores em `style=""`, `bgcolor` e `<font color>` (o GeneXus usa muito) são traduzidas no elemento, e um
  `MutationObserver` acompanha o que o site muda depois. Desligar o tema devolve os valores originais.
- **Cinzas** seguem a "rampa" do esquema (branco → fundo, cinza claro → superfície, … preto → texto).
  **Cores saturadas** viram a cor do esquema com o matiz mais próximo (vermelho, laranja, amarelo, verde,
  ciano, azul, magenta), então legendas e cores de status continuam distinguíveis.
- Imagens de fundo que são só textura/degradê do tema cinza (barras, cabeçalhos, botões do ExtJS e
  WorkWithPlus) são removidas para a cor aparecer. Os botões do GeneXus que são imagens com o texto
  desenhado (`Resources/Portuguese/btn*.png`) são invertidos nos temas escuros.
- Roda em todos os iframes (cada tela é um iframe da mesma origem). Como a janela de um iframe novo
  (about:blank) é reaproveitada quando ele navega, e nem todo ambiente roda o script de novo, cada
  documento também instala o motor nos iframes filhos que ficaram sem ele.
- **Desempenho: ler e escrever em lotes.** Ler medida ou estilo calculado (`getBoundingClientRect`,
  `getComputedStyle`) logo depois de mexer no DOM obriga o navegador a refazer o layout da tela. Num laço por
  elemento isso fica quadrático: na 1.3.1, uma grade de 100 linhas com ícones (Veículos > Estoque > Estoque,
  Consultar) travava a tela por 15–40 s. Por isso `trocarVarias` mede todas as imagens antes de trocar a
  primeira e lê o estilo das originais depois da última, e o `MutationObserver` junta as imagens do lote todo.
  Código novo que percorre muitos elementos deve seguir o mesmo padrão (todas as leituras, depois todas as escritas).
- **Desempenho: documentos enormes.** Num documento de 900 mil elementos (relatório O.S. do Reporting Services,
  tipo 6, quase 2 anos: 39 mil linhas) **qualquer** troca de folha de estilo recalcula o estilo de tudo (4 a 14 s,
  com layout quando a letra muda), e traduzir célula por célula levava ~24 s; a aba travava e estourava a memória.
  Por isso:
  - `garantirEstilo` e `processarFolha` só trocam o texto de uma folha quando ele muda (e não mudam a folha de lugar à
    toa: `antesDe` mantém a ordem `-inline`, `-ajustes`, `-fonte`);
  - as cópias traduzidas e os ajustes entram quando o `<body>` começa (`adiantarEstilos`), não no DOMContentLoaded:
    cada linha já chega com eles. `cssAjustes` só olha o `<head>` (a agenda é exceção, e pequena);
  - com mais de 20 mil elementos com estilo inline, `varrerInline` passa ao **modo em massa** (`inlineEmMassa`):
    cada declaração diferente (no relatório, só `background-color:white|silver`) vira uma regra `!important` que acha
    o texto exato no atributo (`[style*=";background-color:white;" i]`...), numa folha `-inline`. Atalhos
    (`background:`), `!important`, imagem de fundo, tamanho de letra, fundo translúcido, `bgcolor` e `<font>` seguem um
    a um; sem ajuste de contraste nem categorias. Em relatório do Reporting Services as regras já entram com 2000
    linhas carregadas (`adiantarInlineRelatorio`), junto com os poucos elementos de fora que seguem um a um.
  Resultado no relatório de O.S.: pronto em ~50 s (sem tema: ~45 s), maior trava ~3 s (sem tema: ~1,5 s) no Chromium.
  No Firefox, o próprio navegador já trava ~25 s nesse relatório sem tema. Teste: `relatorio_grande`.

### Imagens viram HTML

Com um tema ativo, as imagens do site que só existem por causa do visual antigo são trocadas por HTML:

- **Botões desenhados** (`btn*.png`, ex. "Atualizar", "Filtro Seleção", "Fechar") viram `<button>` com o texto
  e um ícone SVG. Os conhecidos estão na tabela `BOTOES` (texto como está desenhado na imagem + ícone + cor).
  Os desconhecidos são convertidos assim mesmo: o rótulo sai do nome do arquivo (`btnFiltroSelecao` →
  "Filtro Seleção") e o ícone de palavras-chave do rótulo; confira com o modo de depuração.
  **Teclado:** o GeneXus acha o próximo campo do Tab pela posição em `form.elements` guardada na carga (`gxIndex`),
  então o `<button>` do tema fica fora do form (`form="dt-sem-formulario"`), senão o Tab volta para o mesmo campo.
  A original escondida sai da ordem do Tab (`tabindex=-1`, devolvido ao desfazer). O GeneXus cancela o Enter no
  body: o `<button>` trata o Enter ele mesmo (vira clique). Teste: `teclado_tema` (Cadastro > Produto > Produto).
- **Ícones** (tabela `IMG_ICONES`: ações das grades, paginação, calendário, lupa, alertas, bandeiras, e-mail/SMS/
  WhatsApp etc.) viram botões ou ícones SVG do mesmo tamanho; **caixinhas** `IcoMarcado(D).gif` viram checkbox; **bolinhas de opção** `IcoRadionButton(D).jpg` (respostas das Pesquisas de Pós-Venda) viram um `<input type="radio">` de verdade, com o visual de radio do esquema; **quadrinhos de legenda** viram `<span>` com
  a cor traduzida (lida da própria imagem, então bate com a cor das linhas da grade).
- No portal (ExtJS), os sprites dos botões da barra, das ferramentas das janelas, das setas de menu, das
  marcas de menu e da paginação viram ícones SVG em máscara CSS, pintados com a cor do tema.
- **Degradês em imagem** (tiras de 1px repetidas, como o fundo das células de rótulo e dos cabeçalhos) são
  lidos pixel a pixel e refeitos como `linear-gradient` com as cores do esquema. No portal ExtJS eles ficam
  com cor chapada.
- **Abas** dos dois estilos do site (GXUI/ExtJS, ex. Empresa: Dados, ClassificaçãoABC, Moeda; e WorkWithPlus,
  ex. NFe: Visão Geral, XML Eventos) viram abas com cantos arredondados e destaque na aba ativa; os pedaços
  de imagem entre as abas WWP somem.
- O **calendário** (seletor de data) foi redesenhado com as cores do esquema.
- **Títulos das janelas** (portal e `Ext.Msg`) e as **janelas popup do GeneXus** (ex. OS → Informação) seguem o
  desenho original (cantos de cima arredondados, borda de 1px, leve degradê) nas cores do esquema; os popups
  ganharam sombra e botão fechar desenhado.
- **Botões de opção** (radio) redesenhados; caixas de seleção usam a cor de destaque do esquema.
- **Carregando:** o GIF do AJAX do GeneXus (e da máscara do ExtJS) virou um anel girando nas cores do esquema.
- **Grades** do GeneXus (classes `WorkWith`/`Grid`, ex. Tarefas da página inicial, Pessoas, NFe): cartão com
  borda arredondada, cabeçalho discreto, linhas com divisória, listras suaves e realce ao passar o mouse.
- **Dicas** (tooltips do ExtJS) sem a moldura branca, e realce dos botões da barra superior ao passar o mouse.
- **Filtro Seleção** (relatórios): menu lateral com item ativo destacado, listas Disponíveis/Selecionados
  arredondadas e botões de mover como botões pequenos. Fundos escuros translúcidos (o véu
  atrás dos popups, sombras) não são traduzidos, para continuarem escuros.
- **Grades do GXflow** na página inicial (Caixa Saída, Meus Processos): a moldura de sprites do ExtJS vira um
  cartão com cabeçalho, barra de pesquisa, colunas e paginação no mesmo estilo das grades do GeneXus.
- **Painéis recolhíveis** do GXUI (ex. "Filtro do Atendimento" em Veículo > Atendimento > Atendimento do
  Vendedor) viram um cartão com cabeçalho limpo e seta que gira ao abrir.
- **Botões escondidos pelo site:** muitas telas "desativam" botões só com `display:none`; o botão novo segue o
  original e fica escondido também. Para depurar, ligue a config `ocultos` (Dealer/Fluxo: Configurações > Tema > Depuração) ou a constante `DEALER_TEMA_MOSTRAR_BOTOES_OCULTOS` no começo do
  script (fixa em `false`) mostra esses botões tracejados e esmaecidos.
- **Diálogos do DVelop** (ex. "Dados do Cliente" ao abrir uma OS) viram cartão no estilo dos popups, com o
  botão principal em destaque e sem o desvio de 1px do rodapé original.
- **Quadro de agendamento** (Oficina > Agendamento > Quadro Agendamento Produtivo/Recepção, dhtmlxScheduler):
  cartões com cantos arredondados, fundo tingido e borda na cor da categoria; grade com linha forte nas horas;
  horário fechado hachurado; linha de "agora"; nomes e cabeçalho no estilo do tema; dica (tooltip) como popup.
  As cores são categorias (tipo de serviço e situação), então não são invertidas como o resto: cada cor original
  vira a cor de destaque equivalente do esquema, igual nos cartões e na legenda da tela (`QUADRO_CATEGORIAS`).
- **Grades do GeneXus:** recortadas no contorno arredondado (nada de fundo quadrado vazando nos cantos), e colunas
  totalmente vazias (cabeçalho em branco e nada visível em nenhuma linha) somem; voltam se algo aparecer nelas.
- **Rodapé de paginação feito à mão** (célula com `bgcolor` azul, botões `IMGPAGE*` e contador `vCTLPAGINACAO`, ex.
  Oficina > Garantia > Garantia): vira uma barra arredondada no estilo do rodapé das grades.
- **Tela de login** (`LoginAux.aspx`, caixa `#TABLELOGIN`): cartão como as grades, com o nome da empresa e o logo
  no cabeçalho (o nome maior, na fonte escolhida pelo usuário), campos alinhados no corpo e a versão do sistema no rodapé.
- **Esqueci minha Senha** (`wp_esqueciminhasenha.aspx`): o mesmo cartão, com título e explicação no cabeçalho, usuário e
  captcha no corpo e Confirmar/Fechar no rodapé.
- **Caixas de mensagem do ExtJS** (`.x-window-dlg`, ex. aviso de fim de sessão a 20% do tempo): cartão arredondado com
  sombra, corpo sem faixa própria e botões do rodapé (`.x-panel-btns`) com cara de botão. Para ver o aviso sem esperar:
  `oW5Portal.timeOutTime = oW5Portal.defaultTimeOutTime * 0.2 + 2000` no console do portal.
- **Árvores YUI TreeView** (Delegar, Grupo de Acesso > Menu): linhas e caixas +/- desenhadas na cor da borda, ícones dos
  nós (empresa, papel, usuário, pasta, página, marcado/desmarcado) em SVG e nó selecionado com realce arredondado.
- **Caixas com título** (`fieldset.Contorno`): borda arredondada na cor do tema. Em Grupo de Acesso > Menu os dois painéis
  viram cartões alinhados no topo, cada um da altura do conteúdo (antes a árvore vazava pela direita e por baixo).
- **Menus do portal:** o realce do item em foco fica só no link arredondado (o ExtJS pintava também o `<li>` quadrado).
- **Botões "redondos" do GeneXus** (`span.BaseRBtn` com `input.BtnText`, ex. Administração > DealerNet > Atualiza Status
  da NF e o Fechar das telas de associação do CRM): sem as bordas em imagem, no estilo dos botões de texto e da
  largura do rótulo, com o ícone que o rótulo sugere (`ICONE_POR_TEXTO`, pintado por máscara).
- **Tamanho dos ícones (1.17.0):** o desenho ocupa a caixa inteira da imagem original (antes era 4px menor e limitado a
  22px), e desenhos que usam pouco da grade 24×24 (setas, chevrons, pontos) são ampliados pelo `viewBox` (até 1,5×),
  com o traço afinado na mesma proporção. Ícones podem ter partes em outra cor do esquema (`class="dt-k-<cor>"`).
- **OS, "Serviços e Produtos"** (Oficina > Ordem de Serviço/Orçamento, ao abrir o tipo de OS): a tabela montada à mão
  (cabeçalho azul em `bgcolor`, linhas em tabelas aninhadas) vira um cartão como as grades: cabeçalho discreto,
  linha de resumo do serviço levemente destacada, divisórias e realce ao passar o mouse, sem mudar larguras.
- **Campos de texto do GeneXus** (`.Attribute` e companhia): a borda "afundada" (`inset`) vira borda lisa com
  cantos arredondados, contorno mais claro ao passar o mouse e anel de foco. Só onde o site usava `inset`
  (os campos sem borda continuam sem borda) e sem mudar tamanho nem posição. Campos do ExtJS e os destacados
  pelo site (aviso, alterado, erro) ficam como estão.
- A imagem original continua na página, só escondida: o botão novo repassa o clique para ela, então os
  eventos do GeneXus continuam os mesmos. Logos (qualquer src com "logo") não são tocados.

Imagens ainda sem ícone vistas ao navegar (com um tema ligado) ficam anotadas: engrenagem do Dealer/Fluxo →
*Imagens sem ícone…* (ou `DealerTema.semIconeTexto()` no console) mostra a lista (arquivo | dica | tela) para copiar e mandar de uma vez. A lista se limpa sozinha: o que uma
versão nova passa a cobrir sai dela ao carregar (`DealerTema.aindaSemIcone(nome)` diz se uma imagem ainda falta). Botões de texto desconhecidos já viram
botão com o rótulo deduzido do nome do arquivo e um ícone escolhido pelo rótulo ou pela dica.

Para converter uma imagem nova, acrescente o nome do arquivo (minúsculo, sem extensão) em `BOTOES` ou
`IMG_ICONES`, usando um ícone de `ICONES` ou desenhando um novo (SVG 24×24 de traço). Variantes desativadas
(`…D`, `…Disabled`, `…Disable`) de um nome já mapeado não precisam de entrada: usam a regra do botão base,
esmaecida. Ilustrações e fotos (leitor de código de barras, "sem foto", banner do Multichannel, seletor de cor)
ficam como estão; espaçadores transparentes viram só o espaço.

Os mapeamentos da v1.10.0 vieram de uma varredura de todas as ~1.140 telas do menu (abrindo cada uma, pesquisando
com `%`/período de um ano e abrindo a edição de um registro, sem salvar nada), que também conferiu contraste
de texto e erros de script nas telas.

Para adicionar um esquema, acrescente uma entrada em `ESQUEMAS` (fundo, superficie, elevado, borda,
apagado, texto + as 7 cores).

### Telas com desenho próprio

Algumas telas pintam o significado com cores inline ou têm HTML gerado, e a tradução cor a cor não basta:

- **Quadro de agendamento** (dhtmlxScheduler, `QuadroAgendamento.shtml`) e a legenda dele: a cor original de cada
  cartão vira uma categoria (`QUADRO_CATEGORIAS`, `data-dt-cat`).
- **Consulta Agendamento Diário** (`wp_agendamentodiario.aspx`): cada bloco de 10 min (`table[id^="TABLEBLOCOHORA_"]`)
  ganha `data-dt-agenda` pela cor original (`AGENDA_SITUACOES`: agendado, os, atrasado, indisponivel, disponivel,
  ausente; nas horas do topo, hora e agora). Cada situação tem cor e padrão (liso, listrado, pontilhado, contorno),
  e as amostras da legenda (`.dt-amostra[data-dt-legenda]`) usam o mesmo desenho. Bloco da hora atual: `TblPreta`.
- **Paginação feita à mão com o `bgcolor` na linha** (CRM > Pesquisas: "Marcar / Desmarcar Todos", setas, "1 /15"):
  a mesma barra dos rodapés das grades, desenhada nas células, com os cantos redondos nas pontas.
- **Veículo > Estoque** (`wp_veiculoestoque.aspx`): a coluna de filtros da esquerda (`#TABLEFILTROESQUERDA`) vira um
  cartão com títulos pequenos, itens em linhas e a quantidade num selo alinhado à direita; nomes longos quebram
  (largura 250 px) em vez de empurrar os botões da direita para fora da tela.
- **OS** (`wp_oficinadados.aspx`): os tipos da OS no alto (C1, R5, R6: `#GridtipoosContainerTbl`) viram um grupo de
  botões grudados, com cantos redondos só nas pontas.

Os especiais (`vice`, `cyberpunk`) têm a versão própria do agendamento e dos relatórios no `extra` de cada um; as
outras telas acima usam as cores do esquema (as variáveis da paleta), que os especiais também têm.

## Temas de conta (gray e volks)

O tema escolhido na conta do DealerNet também muda o site (folhas `xtheme-*` do portal e
`WorkWithPlusTheme[Volks].css` das telas). O Dealer/Tema é conferido no gray e no volks.
`testes/tema/temaconta.py` simula qualquer um dos dois no Playwright sem trocar o tema da conta (o comentário no
começo dele resume o que cada um muda).

## Ferramentas (`testes/tema/`)

Usam o endereço do portal da variável `DN_URL` (e o usuário de `DN_USUARIO`), como os testes do Dealer/Fluxo.


- `portal.py`: entra no portal (a senha vem de um arquivo passado na hora, nunca fica no projeto), injeta a
  biblioteca com um tema e abre telas pelo caminho do menu (`'>Oficina>Ordem de Serviço/Orçamento'`).
- `login.py`: entra uma vez pedindo a senha no terminal (sem eco, não grava) e guarda só a sessão em
  `testes/tema/.cache/state.json`, para os testes abrirem telas com `new_context(storage_state=...)`.
- `temaconta.py`: simula os temas de conta gray/volks (acima).
- `semicone.py`: baixa os relatos de "imagens sem ícone" do Dealer/Fluxo (Cloudflare D1, pelo `servidor/relatorio.py`) e confere cada uma com `DealerTema.aindaSemIcone()` na biblioteca atual, sem rede. Mostra o
  que ainda falta e o que já foi resolvido (os relatos podem ser de versões antigas). Não gera nada: o que falta
  é para decidir se vale criar ícone.
- `mockup_icones.py`: gera `privado/imagens/icones-mockup.png` (pasta fora do git), uma folha com cada imagem original do site ao lado
  do ícone que a biblioteca põe no lugar (GitHub Light), com nome do arquivo, tamanho original e nome do ícone
  embaixo; o tracejado é o tamanho da original, para conferir a escala. Lê `BOTOES` e `IMG_ICONES` do código, baixa
  as originais uma vez (GET público em `Resources/`, sem login) para `testes/tema/.cache/originais` e renderiza sem rede.
  Imagens maiores que 128px aparecem reduzidas (as duas iguais). As que não existem no portal ficam listadas no fim.
  `--baixar` tenta de novo as ausentes.
- **Tamanho:** a mesma rodada mede cada ícone (caixa visível da original contra o desenho do substituto) e lista
  os que ficaram com menos de 80% (`testes/tema/.cache/tamanhos.json`). Botões com caixa ficam de fora.
- **Novidades:** `--novos` gera um arquivo novo, `privado/imagens/icones-novos-<data-hora>.png`, só com as imagens
  cuja regra ou desenho mudou desde a folha de novidades anterior, e avança a base: cada folha é uma leva, para
  conferir e comentar. `--base outra-copia.js` define a base, `--marcar-visto` faz da versão atual a base sem gerar
  folha. `--so a,b,c` gera uma folha só com essas imagens.
- **Automático:** um hook do Claude Code (PostToolUse em Edit/Write/Bash, em `.claude/settings.local.json`) pode chamar
  `testes/tema/hook_mockup.sh`. Ele roda `mockup_icones.py --se-mudou` em segundo plano: só refaz a folha completa (não a de novidades) quando muda o
  hash de `ICONES`, `BOTOES`, `IMG_ICONES` ou do código de tamanho em `trocarImagem` (log em `testes/tema/.cache/mockup.log`).

## Limitações conhecidas

- Imagens ainda não mapeadas (e os logos) continuam como são, só um pouco escurecidas nos temas escuros.
- Fundos "fortes" (ex.: cabeçalho das grades) ficam na cor de destaque do esquema com texto escuro nos
  temas escuros: legível, mas mais vivo que o original.
- Testado em Pessoas, Pesquisas, Agendamento diário, Caixa de Entrada/Tarefas/Definições, relatório
  (Títulos Emitidos a Receber), calendário, `Ext.Msg` e login, no Chromium e no Firefox, nos temas de
  conta "gray" e "volks". Telas não visitadas podem ter algum detalhe a ajustar em `cssAjustes()`.
