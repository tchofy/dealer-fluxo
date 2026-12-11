        // Cyberpunk 2077 (id 'cyberpunk'): a interface do jogo é vermelho-salmão neon sobre quase preto, com ciano só no que
        // está sob o mouse ou em foco e amarelo em etiquetas pequenas. O `extra` dá as formas: contorno fino com um canto
        // cortado, cantoneiras nas janelas, títulos em caixa alta numa fonte condensada (embutida), régua de marcas nas bordas.
        'cyberpunk': { nome: 'Cyberpunk 2077', escuro: true, especial: true,
            fundo: '#0b0d10', superficie: '#11141a', elevado: '#171b22', borda: '#4d2426', apagado: '#b46c66', texto: '#f3dcd8',
            vermelho: '#ff5f56', laranja: '#ff8f4a', amarelo: '#f3e600', verde: '#3fe08a', ciano: '#5ef6ff', azul: '#ff5f56', magenta: '#ff3b8d',
            extra: (P, c, x) => {
                const R = '#ff5f56', RD = '#7a2f2d', RT = '#ff8a82', CY = '#5ef6ff', BG = '#0b0d10', ESC = '#0b0d10';
                const F = "'DT Rajdhani','Bahnschrift SemiCondensed','Roboto Condensed','Arial Narrow',sans-serif";
                const corte = n => `polygon(0 0,calc(100% + 1px) 0,calc(100% + 1px) calc(100% - ${n + 1}px),calc(100% - ${n + 1}px) calc(100% + 1px),0 calc(100% + 1px))`;   // +1px: com largura fracionária a borda direita não some
                // o clip-path corta a borda junto com o canto: esta camada redesenha a borda na diagonal do corte
                const corteTopo = n => `polygon(0 0,calc(100% - ${n}px) 0,calc(100% + 1px) ${n + 1}px,calc(100% + 1px) calc(100% + 1px),0 calc(100% + 1px))`;
                const quinaTopo = (cor, n) => `linear-gradient(to bottom left,transparent 50%,${cor} 50% calc(50% + 1.3px),transparent calc(50% + 1.3px)) right top/${n}px ${n}px no-repeat border-box`;
                const quina = (cor, n) => `linear-gradient(to top left,transparent 50%,${cor} 50% calc(50% + 1.3px),transparent calc(50% + 1.3px)) right bottom/${n}px ${n}px no-repeat border-box`;
                const cantoneiras = (cor, t) => [['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']]
                    .map(([v, h]) => `linear-gradient(${cor},${cor}) ${v} ${h}/${t}px 2px no-repeat,linear-gradient(${cor},${cor}) ${v} ${h}/2px ${t}px no-repeat`).join(',');
                const botoes = '.dt-texto,.dt-icone.dt-caixa,span.BaseRBtn input.BtnText,.btn.btn-default>a';
                const botoesH = '.dt-texto:hover,.dt-icone.dt-caixa:hover,span.BaseRBtn input.BtnText:hover:not(:disabled),.btn.btn-default>a:hover';
                const th = 'html :is(table.WorkWith,table.Grid)>*>tr>:is(th,.WorkWithTitle,.GridTitle)';
                const campos = 'input:is([type=text],[type=password],:not([type])),select,textarea';
                // caixas de marcar e de opção desenhadas em SVG de fundo (um desenho só; o ::before do visual comum é desligado): caixa com o
                // canto de baixo cortado; marcada, vermelho cheio com o visto escuro (forma, não só cor). A opção continua redonda:
                // vazia é um anel em segmentos, como a mira do jogo; marcada, disco vermelho cheio com o centro escuro
                const svg = s => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'>${s}</svg>`)}")`;
                const caixa = (borda, fundo, marca = '') => svg(`<path d='M.5.5h13v8.8l-4.2 4.2H.5z' fill='${fundo}' stroke='${borda}'/>${marca}`);
                const visto = `<path d='M3.4 7.1l2.4 2.4 4.8-5.1' fill='none' stroke='${BG}' stroke-width='2.2' stroke-linecap='square'/>`;
                const traco = `<path d='M3.5 7h6.5' stroke='${R}' stroke-width='2.2'/>`;
                const anel = borda => svg(`<circle cx='7' cy='7' r='6' fill='#07080b' stroke='${borda}' stroke-width='1.3' stroke-dasharray='7.4 2' transform='rotate(-58 7 7)'/>`);
                const disco = borda => svg(`<circle cx='7' cy='7' r='6.2' fill='${R}' stroke='${borda}' stroke-width='1.2'/><circle cx='7' cy='7' r='2.4' fill='${BG}'/>`);
                // as caixas das janelas do Fluxo que viram chave ou ficam escondidas (opções em segmentos, cartões) têm estilo próprio
                const marcar = 'input[type=checkbox]:where(:not(.dbtChave,.dbtSeg input,.dbtEstiloBarra input,.dbtModerno td:last-child>input))';
                const opcao = 'input[type=radio]:where(:not(.dbtSeg input,.dbtEstiloBarra input))';
                return `
${FONTE_CYBERPUNK}
html{background-color:${BG}!important;background-image:
  radial-gradient(120% 80% at 50% 50%,transparent 55%,rgba(150,24,20,.22) 100%),radial-gradient(60% 40% at 80% 0%,rgba(94,246,255,.05),transparent 70%)!important;
  background-size:100% 100%!important;background-repeat:no-repeat!important;background-attachment:fixed!important}
/* colunas de códigos só nas bordas da página do portal (html.x-viewport), não dentro de cada tela */
html.x-viewport{background-image:${codigosSvg(7)},${codigosSvg(23)},
  radial-gradient(120% 80% at 50% 50%,transparent 55%,rgba(150,24,20,.22) 100%),radial-gradient(60% 40% at 80% 0%,rgba(94,246,255,.05),transparent 70%)!important;
  background-size:14px 704px,14px 704px,100% 100%,100% 100%!important;background-position:4px 0,calc(100% - 4px) 0,0 0,0 0!important;
  background-repeat:repeat-y,repeat-y,no-repeat,no-repeat!important}
body{background-color:transparent!important}
html:has(#barraDeTarefas) body::after{content:'';position:fixed;inset:0;pointer-events:none;z-index:2147483600;background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 1px,transparent 1px 3px)}
::-webkit-scrollbar-thumb{background:${RD}!important;border:3px solid ${BG}!important;border-radius:0!important}
::-webkit-scrollbar-thumb:hover{background:${R}!important}
/* janelas: barra escura com linha vermelha, título em caixa alta, cantoneiras nos quatro cantos */
.x-window{border-radius:0!important;box-shadow:0 0 0 1px ${RD},0 0 40px -14px rgba(255,95,86,.55)!important}
.x-window::after{content:'';position:absolute;inset:-3px;pointer-events:none;z-index:30;background:${cantoneiras(R, 12)}}
.x-window-maximized::after{inset:0}
.x-window-tl{border-radius:0!important;background:#0e1014!important;border-bottom:1px solid ${R}!important;box-shadow:none!important}
.x-window-header-text{font:700 13.5px ${F}!important;letter-spacing:.1em;text-transform:uppercase;color:${R}!important;text-shadow:0 0 10px rgba(255,95,86,.45)}
.x-window-header-text::before{content:'';width:3px;height:12px;background:${R};margin-right:8px;box-shadow:0 0 6px ${R}}
.x-window-dlg{border-radius:0!important}.x-window-dlg .x-window-bl{border-radius:0!important}
.x-toolbar{border-bottom:1px solid ${RD}!important}
/* botões: contorno vermelho com canto cortado; sob o mouse, ciano; principal vermelho cheio */
${botoes}{border:1px solid ${R}!important;border-radius:0!important;background:${quina(R, 8)},rgba(255,95,86,.08)!important;color:${RT}!important;box-shadow:none!important;
  clip-path:${corte(8)};text-transform:uppercase;letter-spacing:.07em;font-family:${F}!important;font-weight:700!important}
${botoesH}{border-color:${CY}!important;color:${CY}!important;background:${quina(CY, 8)},rgba(94,246,255,.10)!important;text-decoration:none}
.btn.btn-primary>a{border:0!important;border-radius:0!important;background:${R}!important;color:${ESC}!important;clip-path:${corte(10)};box-shadow:none!important;
  text-transform:uppercase;letter-spacing:.07em;font-family:${F}!important;font-weight:700!important;text-shadow:none}
.btn.btn-primary>a :is(i,span){color:${ESC}!important}
.btn.btn-primary>a:hover{background:${CY}!important;text-decoration:none}
.x-panel-btns table.x-btn{border:1px solid ${R}!important;border-radius:0!important;background:${quina(R, 7)},rgba(255,95,86,.08)!important;box-shadow:none!important;clip-path:${corte(7)}}
.x-panel-btns .x-btn button{color:${RT}!important;text-transform:uppercase;letter-spacing:.07em;font:700 12.5px ${F}!important}
.x-panel-btns table.x-btn-over{border-color:${CY}!important;background:${quina(CY, 7)},rgba(94,246,255,.1)!important}
.x-panel-btns .x-btn-over button{color:${CY}!important}
/* grades: cabeçalho vermelho-escuro com texto vermelho; linha sob o mouse em ciano */
${th}{background-color:#2a1012!important;background-image:none!important;color:${R}!important;text-transform:uppercase;letter-spacing:.07em;
  font-family:${F}!important;font-weight:700!important;font-size:12.5px!important;border-color:${RD}!important;box-shadow:inset 0 -1px 0 ${R}}
${th} *{color:${R}!important}
:is(table.WorkWith,table.Grid)>*>tr>td{border-color:rgba(255,95,86,.13)!important}
tr:is(.WorkWithOdd,.GridOdd)>td{background-color:#0e1014!important}tr:is(.WorkWithEven,.GridEven)>td{background-color:#13161c!important}
:is(table.WorkWith,table.Grid)>*>tr:hover>td{background-color:rgba(94,246,255,.07)!important;color:#dffcff!important;box-shadow:inset 0 1px 0 rgba(94,246,255,.4),inset 0 -1px 0 rgba(94,246,255,.4)}
:is(table.WorkWith,table.Grid)>*>tr:hover>td:first-child{box-shadow:inset 3px 0 0 ${CY},inset 0 1px 0 rgba(94,246,255,.4),inset 0 -1px 0 rgba(94,246,255,.4)}
table.WorkWith,table.Grid,table.WorkWithFunil{border:1px solid ${RD}!important;border-radius:0!important;clip-path:none!important}
td:is(.WorkWithFooter,.GridFooter){border-radius:0!important}
tr:is(.FreeStyleGridOdd,.FreeStyleGridEven){background-color:transparent!important}
/* grades do Ext (ex.: Tarefas, na tela inicial) e o painel em volta */
.x-panel-header{background:#0e1014!important;background-image:none!important;border-color:${RD}!important;border-bottom:1px solid ${R}!important}
.x-panel-header-text{color:${R}!important;font:700 13.5px ${F}!important;text-transform:uppercase;letter-spacing:.1em}
.x-panel-body,.x-panel-bwrap,.x-grid-panel .x-panel-body{border-color:${RD}!important;border-radius:0!important}
.x-grid3-header,.x-grid3-hd-row td{background:#2a1012!important;background-image:none!important;border-color:${RD}!important}
.x-grid3-header{box-shadow:inset 0 -1px 0 ${R}}
.x-grid3-hd-inner{color:${R}!important;font:700 12.5px ${F}!important;text-transform:uppercase;letter-spacing:.07em;background-image:none!important}
.x-grid3-hd-row td.x-grid3-hd-over .x-grid3-hd-inner,.x-grid3-hd-row td.sort-asc .x-grid3-hd-inner,.x-grid3-hd-row td.sort-desc .x-grid3-hd-inner{color:${CY}!important;background:rgba(94,246,255,.08)!important}
.x-grid3-row{background:#0e1014!important;background-image:none!important;border-color:rgba(255,95,86,.13)!important}
.x-grid3-row-alt{background:#13161c!important}
.x-grid3-row td,.x-grid3-summary-row td{border-color:rgba(255,95,86,.1)!important}
.x-grid3-row-over{background:rgba(94,246,255,.07)!important;box-shadow:inset 3px 0 0 ${CY},inset 0 1px 0 rgba(94,246,255,.4),inset 0 -1px 0 rgba(94,246,255,.4)}
.x-grid3-row-over .x-grid3-cell-inner{color:#dffcff!important}
.x-grid3-row-selected{background:rgba(255,95,86,.2)!important;box-shadow:inset 3px 0 0 ${R},inset 0 1px 0 rgba(255,95,86,.55),inset 0 -1px 0 rgba(255,95,86,.55)}
.x-grid3-row-selected .x-grid3-cell-inner{color:#ffe1de!important}
/* barra de cima do portal e barras de ferramentas: sob o mouse, contorno ciano; menu aberto, vermelho; sem arredondar */
html .x-toolbar table.x-btn{border-radius:0!important}
html .x-toolbar table.x-btn-over{background-color:rgba(94,246,255,.08)!important;box-shadow:inset 0 0 0 1px ${CY},0 0 12px -4px rgba(94,246,255,.7)!important}
html .x-toolbar table.x-btn-over button.x-btn-text{color:${CY}!important}
html .x-toolbar table:is(.x-btn-menu-active,.x-btn-pressed){background-color:rgba(255,95,86,.18)!important;box-shadow:inset 0 0 0 1px ${R},inset 0 -2px 0 ${R}!important}
html .x-toolbar table:is(.x-btn-menu-active,.x-btn-pressed) button.x-btn-text{color:#ffe1de!important}
html .x-toolbar table.x-btn-click{background-color:rgba(94,246,255,.16)!important}
/* botões do título das janelas e painéis (minimizar, maximizar, fechar...): vermelho; ciano com moldura sob o mouse */
html .x-tool{color:${RT}!important;border-radius:0!important}
html .x-tool:hover,html .x-tool[class*="-over"]{color:${CY}!important;background-color:rgba(94,246,255,.1)!important;box-shadow:inset 0 0 0 1px ${CY},0 0 8px -2px rgba(94,246,255,.7)}
html .x-tool.x-tool-close:hover,html .x-tool.x-tool-close-over{color:${BG}!important;background-color:${R}!important;box-shadow:0 0 8px -2px rgba(255,95,86,.9)}
/* abas (as do Ext, ex. telas de visualizar, e as do WorkWithPlus): canto de cima cortado, ciano sob o mouse, a ativa vermelha */
html ul.x-tab-strip-top{border-bottom:1px solid ${R}!important}
html .x-tab-strip-top a.x-tab-right{border-radius:0!important;border:1px solid ${RD}!important;border-bottom:0!important;background:${quinaTopo(RD, 7)},#0e1014!important;clip-path:${corteTopo(7)}}
html .x-tab-strip-top .x-tab-strip-text{color:${RT}!important;font:700 12.5px ${F}!important;text-transform:uppercase;letter-spacing:.07em}
html .x-tab-strip-top li:is(.x-tab-strip-over,:hover):not(.x-tab-strip-active) a.x-tab-right{border-color:${CY}!important;background:${quinaTopo(CY, 7)},rgba(94,246,255,.08)!important}
html .x-tab-strip-top li:is(.x-tab-strip-over,:hover):not(.x-tab-strip-active) .x-tab-strip-text{color:${CY}!important}
html .x-tab-strip-top li.x-tab-strip-active a.x-tab-right{background:${R}!important;border-color:${R}!important;box-shadow:none!important}
html .x-tab-strip-top li.x-tab-strip-active .x-tab-strip-text{color:${BG}!important}
html span:is(.SelectedTab,.UnSelectedTab){border-radius:0!important;clip-path:${corteTopo(7)};font:700 12.5px ${F}!important;text-transform:uppercase;letter-spacing:.07em}
html span.UnSelectedTab{background:${quinaTopo(RD, 7)},#0e1014!important;border-color:${RD}!important;color:${RT}!important}
html span.UnSelectedTab:hover{background:${quinaTopo(CY, 7)},rgba(94,246,255,.08)!important;border-color:${CY}!important;color:${CY}!important}
html span.SelectedTab{background:${R}!important;border-color:${R}!important;color:${BG}!important;box-shadow:none!important}
/* caixas de marcar e de opção: contorno vermelho com canto cortado (opção redonda, anel em segmentos); sob o mouse, ciano; marcada, cheia */
:is(${marcar},${opcao}){-webkit-appearance:none!important;appearance:none!important;width:14px!important;height:14px!important;box-sizing:border-box!important;
  padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;vertical-align:-2px;cursor:pointer;flex:none}
${marcar}{background:${caixa(RT, '#07080b')} center/14px 14px no-repeat!important}
${marcar}:hover:not(:disabled){background-image:${caixa(CY, '#0f2125')}!important;filter:drop-shadow(0 0 3px rgba(94,246,255,.6))}
${marcar}:checked{background-image:${caixa(R, R, visto)}!important;filter:drop-shadow(0 0 3px rgba(255,95,86,.6))}
${marcar}:checked:hover:not(:disabled){background-image:${caixa(CY, R, visto)}!important}
${marcar}:indeterminate{background-image:${caixa(R, '#07080b', traco)}!important}
${opcao}{border-radius:50%!important;background:${anel('#a8504a')} center/14px 14px no-repeat!important}
${opcao}:hover:not(:disabled){background-image:${anel(CY)}!important;filter:drop-shadow(0 0 3px rgba(94,246,255,.6))}
${opcao}:checked{background-image:${disco(R)}!important;filter:drop-shadow(0 0 4px rgba(255,95,86,.75))}
${opcao}:checked:hover:not(:disabled){background-image:${disco(CY)}!important}
/* caixinhas que o tema desenha no lugar das imagens IcoMarcado/IcoMarcadoD: o mesmo desenho das caixas de marcar */
html .dt-check{width:14px!important;height:14px!important;border:0!important;border-radius:0!important;background:${caixa(RT, '#07080b')} center/14px 14px no-repeat!important}
html .dt-check .dt-svg{display:none!important}
html .dt-check:hover{background-image:${caixa(CY, '#0f2125')}!important;filter:drop-shadow(0 0 3px rgba(94,246,255,.6))}
html .dt-check.dt-marcado{background-image:${caixa(R, R, visto)}!important;filter:drop-shadow(0 0 3px rgba(255,95,86,.6))}
html .dt-check.dt-marcado:hover{background-image:${caixa(CY, R, visto)}!important}
:is(${marcar},${opcao}):disabled{opacity:.4;cursor:default}
/* a bolinha que o visual comum desenha no ::before (7px num quadrado de 14, fora do centro) ficava por cima do desenho */
${opcao}::before{content:none!important;display:none!important}
:is(${marcar},${opcao}):focus-visible{outline:1px solid ${CY}!important;outline-offset:2px}
/* campos */
${campos}{border-radius:0!important}
:is(${campos}):focus{outline:none!important;border-color:${CY}!important;box-shadow:0 0 0 1px ${CY},0 0 12px -2px rgba(94,246,255,.6)!important}
legend.ContornoTitle,.Title,.TextBlockHeader,#span_vGRUPOEMPRESA_NOME{font-family:${F}!important;font-weight:700!important;letter-spacing:.1em;text-transform:uppercase;color:${R}!important;text-shadow:0 0 8px rgba(255,95,86,.4)}
fieldset.Contorno{border:1px solid ${RD}!important;border-radius:0!important}
td.FormLabel,span.FormLabel{color:${RT}!important}
a:hover{color:${CY}!important}
/* menus e dicas */
.x-menu{background:#0d0f13!important;border:1px solid ${R}!important;border-radius:0!important;box-shadow:0 0 28px -8px rgba(255,95,86,.6)!important}
.x-menu-item-text{color:${RT}!important;font:600 14px ${F}!important;letter-spacing:.03em}
.x-menu a.x-menu-item{border-radius:0!important}
.x-menu-item-active{background:rgba(255,95,86,.2)!important;border:1px solid ${R}!important;border-radius:0!important}
.x-menu-item-active .x-menu-item-text{color:#ffe1de!important}
div.x-tip{border-radius:0!important;border-color:${R}!important;background:#0d0f13!important}
/* calendário e janelas de diálogo do GeneXus */
div.calendar,div.calendarcombo,div.PopupBorder,div.DVelop-Dialog>.DVelop-Panel{border-radius:0!important;border-color:${R}!important}
div.calendar tbody td.day{border-radius:0!important}
/* Consulta Agendamento Diário: blocos quadrados, os ocupados com o canto cortado, ciano sob o mouse, hora atual em etiqueta amarela */
html table[id^="TABLEBLOCOHORA_"][data-dt-agenda],html form .dt-amostra[data-dt-legenda]{border-radius:0!important}
html table[id^="TABLEBLOCOHORA_"]:is([data-dt-agenda="agendado"],[data-dt-agenda="os"],[data-dt-agenda="atrasado"]),
html form .dt-amostra:is([data-dt-legenda="img_legendaazul"],[data-dt-legenda="img_legendaverde"],[data-dt-legenda="img_legendavermelho"]){clip-path:${corte(5)}}
html table[id^="TABLEBLOCOHORA_"][data-dt-agenda="agendado"],html form .dt-amostra[data-dt-legenda="img_legendaazul"]{background:${R}!important;box-shadow:0 0 6px rgba(255,95,86,.55)!important}
html table[id^="TABLEBLOCOHORA_"][data-dt-agenda="disponivel"],html form .dt-amostra[data-dt-legenda="img_legendacinzaclaro"]{background:#13161c!important;box-shadow:inset 0 0 0 1px ${RD}!important}
html table[id^="TABLEBLOCOHORA_"][data-dt-agenda="atrasado"],html form .dt-amostra[data-dt-legenda="img_legendavermelho"]{background:repeating-linear-gradient(135deg,#ff3b8d 0 3px,${BG} 3px 5px)!important}
html table.TblPreta[id^="TABLEBLOCOHORA_"],html form .dt-amostra[data-dt-legenda="img_legendapreta"]{box-shadow:0 0 0 2px #f3e600,0 0 8px rgba(243,230,0,.55)!important;clip-path:none!important}
html table[id^="TABLEBLOCOHORA_"][data-dt-agenda]:hover{outline:1px solid ${CY}!important;outline-offset:1px;filter:drop-shadow(0 0 4px rgba(94,246,255,.7));clip-path:none!important}
html table[id^="TABLEHORAFIXA_"][data-dt-agenda]{border-radius:0!important;background:#11141a!important;box-shadow:inset 0 -2px 0 ${R}!important}
html #GridhoraContainerTbl>tbody>tr>td:last-child table[id^="TABLEHORAFIXA_"][data-dt-agenda]{clip-path:${corteTopo(6)}}
html table[id^="TABLEHORAFIXA_"][data-dt-agenda] span{font-family:${F}!important;font-weight:700!important;font-size:12.5px!important;letter-spacing:.08em;color:${RT}!important}
html table[id^="TABLEHORAFIXA_"][data-dt-agenda="agora"]{background:#f3e600!important;box-shadow:none!important}
html table[id^="TABLEHORAFIXA_"][data-dt-agenda="agora"] span{color:${ESC}!important}
html table[id^="TABLECONSUTORPRODUTIVO_"]{border-radius:0!important;background:#11141a!important;box-shadow:inset 3px 0 0 ${R},inset 0 0 0 1px ${RD}!important;clip-path:${corte(6)}}
html table[id^="TABLECONSUTORPRODUTIVO_"] span{font-family:${F}!important;font-weight:600!important;font-size:11.5px!important;letter-spacing:.05em;color:${RT}!important}
`; } },
