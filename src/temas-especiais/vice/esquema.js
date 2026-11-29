        // GTA VI (id 'vice'): pôr do sol neon da Flórida dos anos 80/2020 (inspirado no visual de GTA VI). Escuro, com o rosa-choque como
        // destaque (o papel "azul" é a cor de destaque do motor), laranja de pôr do sol e turquesa de Miami. O `extra`
        // acrescenta CSS que só um esquema assim usa: degradês de pôr do sol nos títulos e brilho neon.
        'vice': { nome: 'GTA VI', escuro: true, especial: true,
            fundo: '#1a0f2e', superficie: '#22143d', elevado: '#2d1a4f', borda: '#4b2d7a', apagado: '#a48cce', texto: '#fff0fa',
            vermelho: '#ff4d6d', laranja: '#ff8c42', amarelo: '#ffd23f', verde: '#46f2a6', ciano: '#2de2e6', azul: '#ff3ea5', magenta: '#b967ff',
            extra: (P, c, x) => { const A = "'DT Anton','Bebas Neue',Impact,'Arial Narrow',sans-serif";
                // as três barras do HUD do jogo (rosa, ciano, roxo), de tamanhos diferentes
                const HUD = 'linear-gradient(#ff3ea5,#ff3ea5) 0 0/100% 3px no-repeat,linear-gradient(#2de2e6,#2de2e6) 0 4px/72% 3px no-repeat,linear-gradient(#b967ff,#b967ff) 0 8px/48% 3px no-repeat';
                const BR = '#ffffff', ESC = '#1a0f2e';   // seleção como nos menus do jogo: branco com texto escuro
                return `
${FONTE_GTA}
html{background-image:${palmeirasSvg('#36195e', false)},${palmeirasSvg('#2c1550', true)},
  radial-gradient(120% 60% at 50% 115%,rgba(255,120,70,.2),transparent 60%),radial-gradient(80% 50% at 100% 0%,rgba(185,103,255,.10),transparent 60%)!important;
  background-repeat:no-repeat!important;background-position:left -40px bottom,right -40px bottom,0 0,0 0!important;
  background-size:auto min(80vh,640px),auto min(62vh,500px),100% 100%,100% 100%!important;background-attachment:fixed!important}
body{background-color:transparent!important}
::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#ff3ea5,#ff8c42)!important;border:2px solid ${c(P.fundo)}}
/* títulos de janela: faixa escura com linha de pôr do sol embaixo, as três barras do HUD (vida, fôlego, foco: rosa,
   ciano, roxo) e o título em letreiro pesado (Anton, no lugar da Pricedown) com o degradê do logo */
.x-window-tl{background-image:linear-gradient(180deg,#2d1a4f,#1d1036)!important;border-bottom:0!important;
  box-shadow:inset 0 -2px 0 0 transparent,0 2px 0 0 #ff3ea5,0 4px 14px -4px rgba(255,62,165,.55)}
.x-window-tl::after{content:'';position:absolute;left:0;right:0;bottom:-2px;height:2px;background:linear-gradient(90deg,#2de2e6,#ff3ea5 45%,#ff8c42);pointer-events:none}
.x-window-tl{position:relative}
.x-window-header-text{font:400 15px/1.15 ${A}!important;letter-spacing:.035em;background:linear-gradient(90deg,#ff9ad5,#ff3ea5 45%,#ff8c42);
  -webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none!important;filter:drop-shadow(0 0 5px rgba(255,62,165,.55))}
.x-window-header-text::before{content:'';display:inline-block;width:15px;height:11px;margin:0 8px 0 1px;vertical-align:-1px;
  background:${HUD}}
.x-window{box-shadow:0 0 0 1px #ff3ea566,0 10px 40px -8px rgba(255,62,165,.35)!important}
/* barra de cima do portal e barras de ferramentas: faixa neon embaixo */
.x-toolbar{box-shadow:inset 0 -2px 0 0 transparent;border-image:linear-gradient(90deg,#2de2e6,#ff3ea5,#ff8c42) 0 0 1 0!important;border-bottom-width:1px!important;border-bottom-style:solid!important}
/* grades: cabeçalho com sublinhado rosa -> laranja e linha em foco com brilho */
table.WorkWith>*>tr>th,table.Grid>*>tr>th,th.WorkWithTitle,th.GridTitle{box-shadow:inset 0 -2px 0 0 #ff3ea5}
table.WorkWith,table.Grid{box-shadow:0 0 0 1px rgba(255,62,165,.12),0 8px 24px -12px rgba(255,62,165,.35)}
table.WorkWith>*>tr:hover>td,table.Grid>*>tr:hover>td{text-shadow:0 0 8px rgba(255,62,165,.35)}
/* botões (texto do tema, ícone em caixa, redondos do GeneXus, rodapé das janelas Ext): vidro roxo com borda neon
   rosa -> laranja; no hover acende. Só o fundo/borda: os ícones ficam com as cores deles */
.dt-texto,.dt-icone.dt-caixa,span.BaseRBtn input.BtnText,.x-panel-btns table.x-btn{border:1px solid transparent!important;
  background:linear-gradient(180deg,#3b1d63,#26133f) padding-box,linear-gradient(100deg,#ff3ea5,#ff8c42) border-box!important;
  box-shadow:0 0 10px -5px rgba(255,62,165,.7)!important}
.dt-texto:hover,.dt-icone.dt-caixa:hover,span.BaseRBtn input.BtnText:hover:not(:disabled),.x-panel-btns table.x-btn-over{
  background:linear-gradient(180deg,#5b2486,#3a1659) padding-box,linear-gradient(100deg,#ff6cbd,#ffad66) border-box!important;
  box-shadow:0 0 14px -3px rgba(255,62,165,.85),0 0 22px -8px rgba(255,140,66,.7)!important}
.dt-texto:active,.dt-icone.dt-caixa:active{transform:translateY(1px)}
/* botões Bootstrap da tela inicial (WP_Fluxo): o <span class="btn"> é só um invólucro inline, o botão visível é o <a>.
   Abas (btn-default) no mesmo vidro neon; ações (btn-primary: Executar, Delegar, Atualizar) cheias com o pôr do sol */
.btn.btn-default>a{border:1px solid transparent!important;border-radius:6px;background:linear-gradient(180deg,#3b1d63,#26133f) padding-box,linear-gradient(100deg,#ff3ea5,#ff8c42) border-box!important;
  box-shadow:0 0 10px -5px rgba(255,62,165,.7)!important;color:#fff0fa!important}
.btn.btn-default>a:hover{background:linear-gradient(180deg,#5b2486,#3a1659) padding-box,linear-gradient(100deg,#ff6cbd,#ffad66) border-box!important;
  box-shadow:0 0 14px -3px rgba(255,62,165,.85)!important;text-decoration:none}
.btn.btn-primary>a{border:1px solid rgba(255,255,255,.14)!important;border-radius:6px;background:linear-gradient(100deg,#ff3ea5 0%,#ff5f7e 50%,#ff8c42 100%)!important;
  box-shadow:0 4px 16px -4px rgba(255,62,165,.75)!important;color:#fff!important;text-shadow:0 1px 2px rgba(80,0,40,.45)}
.btn.btn-primary>a :is(i,span){color:#fff!important}
.btn.btn-primary>a:hover{filter:brightness(1.1) saturate(1.1);box-shadow:0 6px 22px -4px rgba(255,120,80,.9)!important;text-decoration:none}
/* listas FreeStyle (ex. fluxos da tela inicial): linhas sem fundo próprio, para as palmeiras não virarem faixas */
tr:is(.FreeStyleGridOdd,.FreeStyleGridEven){background-color:transparent!important}
/* títulos e destaques em neon */
legend.ContornoTitle,.Title,.TextBlockHeader,#span_vGRUPOEMPRESA_NOME{color:#ffd1ec!important;text-shadow:0 0 8px rgba(255,62,165,.7)}
a:hover{text-shadow:0 0 6px rgba(45,226,230,.7)}
/* letreiros: legendas, títulos de painel e de seção */
legend.ContornoTitle,.x-fieldset legend,.x-panel-header-text,.x-window-dlg .x-window-header-text{font:400 14px ${A}!important;letter-spacing:.04em}
/* abas (Ext e WorkWithPlus): escuras; a selecionada como nos menus do jogo, branca com texto escuro e risco rosa */
html ul.x-tab-strip-top{border-bottom:2px solid #ff3ea5!important;border-image:linear-gradient(90deg,#2de2e6,#ff3ea5 45%,#ff8c42) 0 0 1 0!important}
html .x-tab-strip-top a.x-tab-right{border-radius:5px 5px 0 0!important;border:1px solid #4b2d7a!important;border-bottom:0!important;background:linear-gradient(180deg,#3b1d63,#26133f)!important}
html .x-tab-strip-top .x-tab-strip-text{color:#e9d8ff!important;font:400 14px ${A}!important;letter-spacing:.05em;text-transform:uppercase}
html .x-tab-strip-top li:is(.x-tab-strip-over,:hover):not(.x-tab-strip-active) a.x-tab-right{background:linear-gradient(180deg,#5b2486,#3a1659)!important;border-color:#ff3ea5!important}
html .x-tab-strip-top li:is(.x-tab-strip-over,:hover):not(.x-tab-strip-active) .x-tab-strip-text{color:#fff!important}
html .x-tab-strip-top li.x-tab-strip-active a.x-tab-right{background:${BR}!important;border-color:${BR}!important;box-shadow:inset 0 -3px 0 #ff3ea5,0 0 14px -4px rgba(255,62,165,.8)!important}
html .x-tab-strip-top li.x-tab-strip-active .x-tab-strip-text{color:${ESC}!important}
html span:is(.SelectedTab,.UnSelectedTab){border-radius:5px 5px 0 0!important;font:400 14px ${A}!important;letter-spacing:.05em;text-transform:uppercase}
html span.UnSelectedTab{background:linear-gradient(180deg,#3b1d63,#26133f)!important;border-color:#4b2d7a!important;color:#e9d8ff!important}
html span.UnSelectedTab:hover{background:linear-gradient(180deg,#5b2486,#3a1659)!important;border-color:#ff3ea5!important;color:#fff!important}
html span.SelectedTab{background:${BR}!important;border-color:${BR}!important;color:${ESC}!important;box-shadow:inset 0 -3px 0 #ff3ea5!important}
/* barra do topo: sob o mouse fica branca com texto escuro (seleção dos menus do jogo); menu aberto em pôr do sol */
html .x-toolbar table.x-btn{border-radius:4px!important}
html .x-toolbar table.x-btn-over{background:${BR}!important;box-shadow:0 0 12px -3px rgba(255,62,165,.8)!important}
html .x-toolbar table.x-btn-over button.x-btn-text{color:${ESC}!important;text-shadow:none!important}
html .x-toolbar table:is(.x-btn-menu-active,.x-btn-pressed){background:linear-gradient(100deg,#ff3ea5,#ff8c42)!important;box-shadow:0 4px 14px -4px rgba(255,62,165,.85)!important}
html .x-toolbar table:is(.x-btn-menu-active,.x-btn-pressed) button.x-btn-text{color:#fff!important;text-shadow:0 1px 2px rgba(80,0,40,.45)!important}
/* menus: item sob o mouse branco com texto escuro */
html .x-menu{border-color:#ff3ea5!important;border-radius:6px;box-shadow:0 0 0 1px rgba(255,62,165,.2),0 12px 30px -8px rgba(255,62,165,.55)!important}
html .x-menu-item-active a.x-menu-item{background:${BR}!important;border-color:${BR}!important;border-radius:3px!important}
html .x-menu-item-active :is(a.x-menu-item,.x-menu-item-text){color:${ESC}!important;text-shadow:none!important}
/* botões do título das janelas: rosa claro; sob o mouse brancos (fechar: vermelho) */
html .x-tool{color:#ffd1ec!important;border-radius:3px!important}
html .x-tool:hover,html .x-tool[class*="-over"]{color:${ESC}!important;background-color:${BR}!important;box-shadow:0 0 10px -2px rgba(255,62,165,.8)}
html .x-tool.x-tool-close:hover,html .x-tool.x-tool-close-over{color:#fff!important;background-color:#ff4d6d!important}
/* estrelas dos favoritos (barra de status) como as estrelas de procurado: brancas com contorno escuro */
.W5Portal_Icon_BookmarkStar{color:rgba(255,255,255,.55)!important;filter:drop-shadow(0 0 .6px #000) drop-shadow(0 0 .6px #000) drop-shadow(0 1px 1px rgba(0,0,0,.6))}
.W5Portal_Icon_BookmarkStar:hover{color:#fff!important;filter:drop-shadow(0 0 .6px #000) drop-shadow(0 0 .6px #000) drop-shadow(0 0 6px rgba(255,62,165,.9))}
/* grades do Ext (ex. Tarefas na tela inicial): cabeçalho com risco rosa, linha sob o mouse rosada, selecionada branca */
.x-grid3-header{background:#22143d!important;box-shadow:inset 0 -2px 0 #ff3ea5}
.x-grid3-hd-inner{color:#ffd1ec!important;font:400 13.5px ${A}!important;letter-spacing:.04em}
table.WorkWith>*>tr>th,table.Grid>*>tr>th,th.WorkWithTitle,th.GridTitle{font-family:${A}!important;font-weight:400!important;font-size:13.5px!important;letter-spacing:.04em;color:#ffd1ec!important}
.x-grid3-row-over{background:rgba(255,62,165,.14)!important}
.x-grid3-row-selected{background:${BR}!important}
.x-grid3-row-selected .x-grid3-cell-inner{color:${ESC}!important}
table.WorkWith>*>tr:hover>td,table.Grid>*>tr:hover>td{background-color:rgba(255,62,165,.12)!important}
/* campos: foco com brilho rosa (a rota do GPS) */
:is(input[type=text],input[type=password],input:not([type]),select,textarea):focus{border-color:#ff3ea5!important;box-shadow:0 0 0 2px rgba(255,62,165,.3),0 0 12px -2px rgba(255,62,165,.6)!important;outline:none}
/* dicas: cartão de mensagem do celular (canto bem arredondado, vidro escuro) */
.x-tip{border-radius:14px!important;background:rgba(34,20,61,.94)!important;border:1px solid #4b2d7a!important;box-shadow:0 10px 30px -8px rgba(255,62,165,.55)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.x-tip .x-tip-header-text{font:400 13px ${A}!important;letter-spacing:.04em;color:#ffd1ec!important}
` } },
