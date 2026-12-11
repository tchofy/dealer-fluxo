    // ---- abas (GXUI/ExtJS e WorkWithPlus) e calendário ----
    function cssComponentes(e, P) {
        const c = corCss;
        const x = (a, b, t) => c(misturar(P[a], P[b], t));
        const linhaArv = x('borda', 'texto', .25);
        const suave = c(misturar(P.apagado, P.texto, e.escuro ? 0.45 : 0.55));
        const sombra = e.escuro ? 'rgba(0,0,0,.45)' : 'rgba(0,0,0,.18)';
        return `
/* abas GXUI / ExtJS: o sprite some, cada aba vira uma caixa com cantos arredondados */
ul.x-tab-strip,.x-tab-panel-header,.x-tab-strip-spacer{background-image:none!important}
ul.x-tab-strip{background-color:transparent!important}
ul.x-tab-strip-top{border-bottom:1px solid ${c(P.borda)}!important}
.x-tab-strip-top em.x-tab-left,.x-tab-strip-top span.x-tab-strip-inner{background-image:none!important;background-color:transparent!important}
.x-tab-strip-top a.x-tab-right{background-image:none!important;background-color:${c(P.superficie)}!important;border:1px solid ${c(P.borda)};border-bottom:0;border-radius:6px 6px 0 0}
.x-tab-strip-top li{margin-right:2px!important}
.x-tab-strip-top .x-tab-strip-text{color:${suave}!important}
.x-tab-strip-top li.x-tab-strip-over a.x-tab-right,.x-tab-strip-top li:hover a.x-tab-right{background-color:${c(P.elevado)}!important}
.x-tab-strip-top li.x-tab-strip-over .x-tab-strip-text{color:${c(P.texto)}!important}
.x-tab-strip-top li.x-tab-strip-active a.x-tab-right{background-color:${c(P.fundo)}!important;box-shadow:inset 0 2px 0 ${c(P.azul)}}
.x-tab-strip-top li.x-tab-strip-active .x-tab-strip-text{color:${c(P.texto)}!important;font-weight:bold}
/* painel recolhível do GXUI (ex. "Filtro do Atendimento"): cartão com cabeçalho limpo */
div.GXUI-DVelop-Panel{border:1px solid ${c(P.borda)}!important;border-radius:8px;overflow:hidden;background:${c(P.superficie)}!important;margin:2px 0 6px}
div.GXUI-DVelop-Panel>.x-panel-header{background:${c(P.superficie)}!important;background-image:none!important;border:0!important;
  padding:8px 12px!important;cursor:pointer;color:${c(P.texto)}!important;transition:background-color .15s}
div.GXUI-DVelop-Panel>.x-panel-header:hover{background:${x('superficie', 'azul', .12)}!important}
div.GXUI-DVelop-Panel:not(.x-panel-collapsed)>.x-panel-header{border-bottom:1px solid ${c(P.borda)}!important}
div.GXUI-DVelop-Panel>.x-panel-header .x-panel-header-text{font:600 12.5px "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important;letter-spacing:.2px;color:${c(P.texto)}!important}
div.GXUI-DVelop-Panel>.x-panel-header img.x-panel-inline-icon{display:none}
div.GXUI-DVelop-Panel>.x-panel-header .x-tool{margin-top:0;color:${suave}}
div.GXUI-DVelop-Panel>.x-panel-header .x-tool::before{transition:transform .15s}
div.GXUI-DVelop-Panel.x-panel-collapsed>.x-panel-header .x-tool-toggle::before{transform:rotate(-90deg)}
div.GXUI-DVelop-Panel .x-panel-bwrap,div.GXUI-DVelop-Panel .x-panel-body{background:${c(P.fundo)}!important;border:0!important}
div.GXUI-DVelop-Panel .x-panel-body{padding:6px 8px}
/* abas WorkWithPlus (spans SelectedTab/UnSelectedTab entre imagens de canto) */
span.SelectedTab,span.UnSelectedTab{background-image:none!important;display:inline-block;box-sizing:border-box;min-height:21px;padding:3px 14px;
  border:1px solid ${c(P.borda)};border-bottom:0;border-radius:6px 6px 0 0;vertical-align:bottom;cursor:pointer;white-space:nowrap}
span.UnSelectedTab{background-color:${c(P.superficie)}!important;color:${suave}!important}
span.UnSelectedTab:hover{background-color:${c(P.elevado)}!important;color:${c(P.texto)}!important}
span.SelectedTab{background-color:${c(P.fundo)}!important;color:${c(P.texto)}!important;font-weight:bold;box-shadow:inset 0 2px 0 ${c(P.azul)}}
span.SelectedTab a,span.UnSelectedTab a{color:inherit!important;text-decoration:none!important}
.dt-vazio{display:inline-block;width:3px;height:1px}
/* bandeira do Brasil (idioma): desenho fixo, nas cores da bandeira em qualquer tema */
.dt-bandeira-br,button.x-btn-text[style*="Portuguese.gif"]::before{background:url("${BANDEIRA_BR}") center/contain no-repeat}
.dt-bandeira-br{display:inline-block;width:20px;height:14px;vertical-align:middle}
/* no menu, o ícone trocado ocupa o lugar do original (absoluto na margem esquerda do item), sem empurrar o texto */
.x-menu-item{position:relative}
.x-menu-item>.dt-img{position:absolute!important;left:3px;top:50%;transform:translateY(-50%);margin:0!important}
button.x-btn-text[style*="Portuguese.gif"]{background-image:none!important;position:relative}
button.x-btn-text[style*="Portuguese.gif"]::before{content:'';position:absolute;left:50%;top:50%;width:18px;height:13px;margin:-6.5px 0 0 -9px}
.dt-oculto-site{outline:1px dashed ${c(P.vermelho)};outline-offset:1px;opacity:.5}
/* janela popup do GeneXus (gxp*): cartão com sombra, cabeçalho no tom da janela, botão fechar desenhado */
div.PopupBorder{background:${c(P.superficie)}!important;border:1px solid ${c(P.borda)}!important;border-radius:7px 7px 4px 4px;overflow:hidden;box-shadow:0 18px 50px ${e.escuro ? 'rgba(0,0,0,.6)' : 'rgba(0,0,0,.28)'}}
div.PopupShadow{background:transparent!important;box-shadow:none!important}
div.PopupHeader{left:0!important;top:0!important;width:100%!important;height:24px!important;box-sizing:border-box;background:${c(P.elevado)}!important;
  background-image:linear-gradient(to bottom,${e.escuro ? x('elevado', 'texto', .07) : c(P.fundo)},${c(P.elevado)})!important;border:0!important;border-bottom:1px solid ${c(P.borda)}!important;color:${c(P.texto)}!important}
span.PopupTitle{display:flex;align-items:center;height:24px;padding:0 12px!important;color:${c(P.texto)}!important;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif;font-size:12.5px;font-weight:600;letter-spacing:.2px}
span.PopupHeaderButton{background-image:none!important;position:relative;width:32px!important;height:23px!important;margin:0!important;color:${suave};cursor:pointer;border-radius:0 6px 0 0}
span.PopupHeaderButton::before{content:'';position:absolute;inset:0;background-color:currentColor;${mascara('fechar', '12px')}}
span.PopupHeaderButton:hover{background-color:${c(P.vermelho)};color:${c(P.sobreDestaque)}}
div.PopupContent{background:${c(P.fundo)}}
div[id^="gxp"][id$="_rs"] img{visibility:hidden}
div[id^="gxp"][id$="_rs"]{background:linear-gradient(135deg,transparent 55%,${c(P.apagado)} 55%,${c(P.apagado)} 65%,transparent 65%,transparent 75%,${c(P.apagado)} 75%,${c(P.apagado)} 85%,transparent 85%)}
/* diálogo do DVelop (ConfirmPanel, ex. "Dados do Cliente" ao abrir a OS): cartão igual ao popup do GeneXus.
   O site põe margin-right:-1px no rodapé (fica 1px para fora embaixo); aqui rodapé e corpo não têm borda própria. */
div.DVelop-Dialog>.DVelop-Panel{border:1px solid ${c(P.borda)}!important;border-radius:8px;overflow:hidden;background:${c(P.superficie)}!important;box-sizing:border-box;
  box-shadow:0 18px 50px ${e.escuro ? 'rgba(0,0,0,.6)' : 'rgba(0,0,0,.28)'}}
div.DVelop-Dialog.shadow>.underlay,div.DVelop-Container.shadow>.underlay{display:none!important}
div.DVelop-Dialog>.DVelop-Panel>.Header{height:auto!important;margin:0!important;padding:7px 14px!important;border:0!important;border-bottom:1px solid ${c(P.borda)}!important;
  background:${c(P.elevado)}!important;background-image:linear-gradient(to bottom,${e.escuro ? x('elevado', 'texto', .07) : c(P.fundo)},${c(P.elevado)})!important;
  color:${c(P.texto)}!important;font:600 12.5px "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important;letter-spacing:.2px}
div.DVelop-Dialog>.DVelop-Panel>.Header .TL,div.DVelop-Dialog>.DVelop-Panel>.Header .TR{display:none}
div.DVelop-Dialog>.DVelop-Panel>.Body{display:flex;align-items:flex-start;gap:12px;margin:0!important;border:0!important;background:${c(P.fundo)}!important;background-image:none!important;
  padding:20px 18px 6px!important;color:${c(P.texto)}!important;font-size:12.5px;line-height:1.45;height:auto!important}
div.DVelop-Dialog .Body .DVelop-Icon{flex:none;float:none;width:20px!important;height:20px!important;margin:0!important;background-image:none!important;background-color:${c(P.azul)};${mascara('info', '20px')}}
div.DVelop-Dialog .Body .DVelop-Icon.warnicon{background-color:${c(P.amarelo)};${mascara('aviso', '20px')}}
div.DVelop-Dialog .Body .DVelop-Icon.alrticon,div.DVelop-Dialog .Body .DVelop-Icon.blckicon{background-color:${c(P.vermelho)};${mascara('alerta', '20px')}}
div.DVelop-Dialog .Body .DVelop-Icon.hlpicon{${mascara('ajuda', '20px')}}
div.DVelop-Dialog .Body .DVelop-Icon.tipicon{background-color:${c(P.verde)}}
div.DVelop-Dialog>.DVelop-Panel>.Footer{margin:0!important;border:0!important;background:${c(P.fundo)}!important;padding:10px 14px 14px!important;font-size:100%}
div.DVelop-Dialog .Footer .button-group{display:flex!important;justify-content:flex-end;gap:8px}
div.DVelop-Dialog .Footer button{min-width:84px;width:auto!important;height:28px;margin:0!important;padding:0 16px;border:1px solid ${c(P.borda)};border-radius:6px;cursor:pointer;
  background:linear-gradient(${x('elevado', 'texto', e.escuro ? .06 : .02)}, ${c(P.elevado)});color:${c(P.texto)};font:600 12px "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif}
div.DVelop-Dialog .Footer button:hover{background:${x('elevado', 'azul', .18)};border-color:${x('borda', 'azul', .6)}}
div.DVelop-Dialog .Footer button.default{background:${c(P.azul)};border-color:${c(P.azul)};color:${c(P.sobreDestaque)}}
div.DVelop-Dialog .Footer button.default:hover{background:${x('azul', 'texto', e.escuro ? .15 : .12)}}
div.DVelop-Dialog .Footer button:focus-visible{outline:2px solid ${c(P.azul)};outline-offset:2px}
/* dicas (Ext QuickTip): sem a moldura de imagem, cartão com cantos arredondados */
.x-tip .x-tip-tl,.x-tip .x-tip-tr,.x-tip .x-tip-tc,.x-tip .x-tip-ml,.x-tip .x-tip-mr,.x-tip .x-tip-mc,.x-tip .x-tip-bl,.x-tip .x-tip-br,.x-tip .x-tip-bc{background:transparent!important;background-image:none!important;padding:0!important;border:0!important}
.x-tip .x-tip-bwrap,.x-tip .x-tip-body{background:transparent!important}
div.x-tip{background:${c(P.elevado)}!important;border:1px solid ${c(P.borda)}!important;border-radius:6px;box-shadow:0 6px 18px ${sombra};padding:4px 8px!important}
div.x-tip .x-tip-body{color:${c(P.texto)}!important;font-size:11.5px!important;line-height:1.35}
div.x-tip .x-tip-header-text{color:${c(P.texto)}!important;font-weight:600}
div.x-tip + .x-shadow,div.x-tip ~ .x-shadow{display:none!important}
/* barra de ferramentas: realce ao passar o mouse e botão de menu aberto */
.x-toolbar table.x-btn{border-collapse:separate;border-radius:5px;transition:background-color .15s,box-shadow .15s}
.x-toolbar table.x-btn td{background-color:transparent!important;background-image:none!important}
.x-toolbar table.x-btn-over{background-color:${x('superficie', 'azul', e.escuro ? .16 : .1)}!important;box-shadow:inset 0 0 0 1px ${x('borda', 'azul', .45)}}
.x-toolbar table.x-btn-over button{color:${c(P.texto)}!important}
.x-toolbar table.x-btn-menu-active,.x-toolbar table.x-btn-pressed{background-color:${x('superficie', 'azul', e.escuro ? .26 : .16)}!important;box-shadow:inset 0 -2px 0 ${c(P.azul)},inset 0 0 0 1px ${x('borda', 'azul', .55)}}
.x-toolbar table.x-btn-click{background-color:${x('superficie', 'azul', .3)}!important}
.x-menu a.x-menu-item{border-radius:5px}
/* grades do GeneXus (WorkWith/Grid): cartão com borda, cabeçalho discreto, linhas com divisória e realce */
/* fundos de linha/célula não seguem o border-radius da tabela (e a última célula visível nem sempre é :last-child, quando
   há colunas escondidas depois): recorta a tabela inteira no contorno arredondado */
table.WorkWith,table.Grid,table.WorkWithFunil{border-collapse:separate!important;border-spacing:0!important;border:1px solid ${c(P.borda)}!important;border-radius:8px;clip-path:inset(0 round 8px);padding:0!important;background:${c(P.fundo)}}
table.WorkWith>*>tr:first-child>th:first-child,table.Grid>*>tr:first-child>th:first-child,table.WorkWithFunil>*>tr:first-child>th:first-child{border-top-left-radius:7px}
table.WorkWith>*>tr:first-child>th:last-child,table.Grid>*>tr:first-child>th:last-child,table.WorkWithFunil>*>tr:first-child>th:last-child{border-top-right-radius:7px}
td.WorkWithFooter,td.GridFooter{background:${c(P.elevado)}!important;background-image:none!important;border-top:1px solid ${c(P.borda)}!important;padding:5px!important;border-radius:0 0 7px 7px;color:${c(P.texto)}}
table.WorkWith>*>tr>th,table.Grid>*>tr>th,table.WorkWithFunil>*>tr>th,
table.WorkWith>*>tr>.WorkWithTitle,table.Grid>*>tr>.GridTitle,th.WorkWithTitle,th.GridTitle{background:${c(P.elevado)}!important;background-image:none!important;color:${c(P.texto)}!important;
  font-weight:600;padding:7px 8px!important;border:0!important;border-bottom:1px solid ${c(P.borda)}!important}
th.WorkWithTitle span,th.GridTitle span{cursor:pointer}
th.WorkWithTitle span:hover,th.GridTitle span:hover{color:${c(P.azul)}}
table.WorkWith>*>tr>td,table.Grid>*>tr>td,table.WorkWithFunil>*>tr>td{padding:5px 6px!important;word-break:normal!important;border:0!important;border-bottom:1px solid ${x('borda', 'fundo', .45)}!important}
table.WorkWith>*>tr:last-child>td,table.Grid>*>tr:last-child>td{border-bottom:0!important}
table.WorkWith>*>tr>td:not(:last-child),table.Grid>*>tr>td:not(:last-child),table.WorkWithFunil>*>tr>td:not(:last-child){border-right:1px solid ${x('borda', 'fundo', .45)}!important}
table.WorkWith>*>tr>th:not(:last-child),table.Grid>*>tr>th:not(:last-child),table.WorkWithFunil>*>tr>th:not(:last-child){border-right:1px solid ${c(P.borda)}!important}
table.WorkWith>*>tr.WorkWithOdd,table.Grid>*>tr.GridOdd{background-color:${c(P.fundo)}}
table.WorkWith>*>tr.WorkWithEven,table.Grid>*>tr.GridEven{background-color:${x('superficie', 'elevado', e.escuro ? .4 : .5)}}
table.WorkWith>*>tr.WorkWithOdd:hover,table.WorkWith>*>tr.WorkWithEven:hover,table.Grid>*>tr.GridOdd:hover,table.Grid>*>tr.GridEven:hover{background-color:${x('fundo', 'azul', e.escuro ? .14 : .08)}!important;color:${c(P.texto)}!important}
/* volks: .WorkWith tbody tr:hover{#000/white} e .gx-row-selected{black}, ambos !important */
table.WorkWith tbody tr:hover{background-color:${x('fundo', 'azul', e.escuro ? .14 : .08)}!important;color:${c(P.texto)}!important}
.gx-row-selected{background-color:${x('fundo', 'azul', e.escuro ? .28 : .18)}!important;color:${c(P.texto)}!important}
table.WorkWith [data-dt-vazia],table.Grid [data-dt-vazia]{display:none!important}
/* rodapé de paginação feito à mão (célula com bgcolor azul, botões IMGPAGE* e contador vCTLPAGINACAO "1 / 16"):
   vira uma barra no estilo do rodapé das grades */
td[bgcolor]:has(span[id*="CTLPAGINACAO" i], input[id^="IMGPAGE" i]){background:${c(P.elevado)}!important;background-image:none!important;
  border:1px solid ${c(P.borda)};border-radius:8px;color:${c(P.texto)}!important}
td[bgcolor]:has(span[id*="CTLPAGINACAO" i], input[id^="IMGPAGE" i]) :is(span,font){color:${c(P.texto)}!important}
td[bgcolor]:has(span[id*="CTLPAGINACAO" i], input[id^="IMGPAGE" i]) span[id*="CTLPAGINACAO" i]{font-weight:600}
td[bgcolor]:has(span[id*="CTLPAGINACAO" i], input[id^="IMGPAGE" i]) .dt-icone{color:${c(P.texto)}}
/* o mesmo rodapé com o bgcolor na linha inteira (CRM > Pesquisas: "Marcar / Desmarcar Todos", setas e "1 /15"):
   a barra é desenhada nas células, com os cantos redondos nas pontas */
tr[bgcolor]:has(input[id^="IMGPAGE" i]){background:transparent!important;background-image:none!important}
tr[bgcolor]:has(input[id^="IMGPAGE" i])>td{background:${c(P.elevado)}!important;background-image:none!important;color:${c(P.texto)}!important;
  border-top:1px solid ${c(P.borda)}!important;border-bottom:1px solid ${c(P.borda)}!important;padding:3px 8px!important}
tr[bgcolor]:has(input[id^="IMGPAGE" i])>td:first-child{border-left:1px solid ${c(P.borda)}!important;border-radius:8px 0 0 8px}
tr[bgcolor]:has(input[id^="IMGPAGE" i])>td:last-child{border-right:1px solid ${c(P.borda)}!important;border-radius:0 8px 8px 0;font-weight:600}
tr[bgcolor]:has(input[id^="IMGPAGE" i]) :is(span,font,td){color:${c(P.texto)}!important}
tr[bgcolor]:has(input[id^="IMGPAGE" i]) .dt-icone{color:${c(P.texto)}}
tr[bgcolor]:has(input[id^="IMGPAGE" i]) span.AttSemBorda{font-weight:600!important;display:inline-flex;align-items:center;gap:6px}
/* Veículo > Estoque (wp_veiculoestoque.aspx): a coluna de filtros da esquerda (Tipo Venda, Estoque, Marca, Família,
   Modelo, Tipo Faturamento...) vira um cartão: títulos pequenos com divisória, itens como linhas (sem sublinhado,
   destaque ao passar o mouse) e a quantidade num selo; nomes longos quebram em vez de alargar a tela */
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA{background:${c(P.superficie)}!important;border:1px solid ${c(P.borda)}!important;
  border-radius:8px;border-collapse:separate!important;border-spacing:0!important;padding:4px 6px 8px;width:250px}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA table{width:100%;border-spacing:0!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA td{padding:0!important;background:transparent!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA .TextVecComFiltro{display:block;margin:10px 0 3px;padding:0 2px 3px;
  border-bottom:1px solid ${c(P.borda)};color:${c(P.apagado)}!important;font-family:inherit!important;font-style:normal!important;
  font-weight:700!important;font-size:10.5px!important;letter-spacing:.06em;text-transform:uppercase}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA tr[class^="FreeStyleGrid"]>td{border-radius:5px}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA tr[class^="FreeStyleGrid"]:hover>td{background:${x('superficie', 'azul', e.escuro ? .16 : .1)}!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA tr[class^="FreeStyleGrid"] table td{vertical-align:middle!important;padding:2px 3px!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA .ReadonlyAttVecComFiltro{font-style:normal!important;white-space:normal}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA .ReadonlyAttVecComFiltro a{color:${c(P.texto)}!important;text-decoration:none!important;
  font-style:normal!important;font-size:12px!important;overflow-wrap:anywhere}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA .ReadonlyAttVecComFiltro a:hover{color:${c(P.azul)}!important;text-decoration:underline!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA tr[class^="FreeStyleGrid"] table td{text-align:left!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA tr[class^="FreeStyleGrid"] table td.TextVecComSeparator{width:1%;padding:0!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA tr[class^="FreeStyleGrid"] table td:last-child:not(:first-child){text-align:right!important;white-space:nowrap;width:1%}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA tr[class^="FreeStyleGrid"] table td:last-child:not(:first-child) font{font-size:0!important}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA .ReadonlyAttVecComFiltroNum{display:inline-block;min-width:16px;padding:0 6px;
  border-radius:9px;background:${c(P.fundo)};border:1px solid ${c(P.borda)};color:${c(P.apagado)}!important;font-size:10.5px!important;
  font-style:normal!important;font-weight:600;line-height:16px;text-align:center}
form[action^="wp_veiculoestoque" i] #TABLEFILTROESQUERDA .AttVecComFiltroNum a{color:${c(P.azul)}!important;text-decoration:none!important;
  font-style:normal!important;font-weight:600;font-size:11px!important}
/* OS (wp_oficinadados.aspx): os tipos da OS no alto (C1, R5, R6...) viram um grupo de botões grudados: cantos
   redondos só nas pontas (o do meio fica quadrado); um tipo sozinho é redondo dos dois lados */
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl{border-collapse:separate!important;border-spacing:0!important}
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl td{padding:0!important;background:transparent!important}
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl .ReadonlyAttVecComSubTitle a{display:inline-block;min-width:30px;padding:6px 14px;
  background:${c(P.elevado)};border:1px solid ${c(P.borda)};color:${c(P.texto)}!important;text-align:center;text-decoration:none!important;
  font-family:inherit!important;font-style:normal!important;font-weight:700!important;font-size:13px!important;line-height:16px}
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl .ReadonlyAttVecComSubTitle a:hover{background:${x('elevado', 'azul', e.escuro ? .22 : .14)};
  border-color:${c(P.azul)};color:${c(P.texto)}!important;position:relative;z-index:1}
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl td[id^="GridtipoosContainerRow_"]:not(:first-child) a{margin-left:-1px}
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl td[id^="GridtipoosContainerRow_"]:first-child a{border-radius:8px 0 0 8px}
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl td[id^="GridtipoosContainerRow_"]:last-child a{border-radius:0 8px 8px 0}
form[action^="wp_oficinadados" i] #GridtipoosContainerTbl td[id^="GridtipoosContainerRow_"]:first-child:last-child a{border-radius:8px}
table.WorkWith>*>tr[class$="Selection"],table.Grid>*>tr[class$="Selection"]{background-color:${x('fundo', 'azul', e.escuro ? .24 : .14)}}
/* tela de login (LoginAux.aspx): a caixa #TABLELOGIN (border=1, fundo cinza inline) vira um cartão como as grades:
   cabeçalho com o nome da empresa e o logo, corpo com os campos e rodapé com a versão */
#TABLELOGIN{border-collapse:separate!important;border-spacing:0!important;border:1px solid ${c(P.borda)}!important;border-radius:8px;
  clip-path:inset(0 round 8px);background:${c(P.fundo)}!important;min-width:420px}
#TABLELOGIN>*>tr>td{border:0!important;padding:0!important}
#TABLELOGIN>*>tr:first-child>td{background:${c(P.elevado)}!important;border-bottom:1px solid ${c(P.borda)}!important}
#TABLELOGIN>*>tr:last-child>td{background:${c(P.elevado)}!important;border-top:1px solid ${c(P.borda)}!important}
#TABLEEMPRESA2 td{vertical-align:middle!important;padding:2px 6px!important}
/* nome da empresa: maior e na fonte escolhida (herda do td, que recebe a fonte do usuário; o id vence a fonte fixa do site) */
#span_vGRUPOEMPRESA_NOME{color:${c(P.texto)}!important;font-family:inherit!important;font-style:normal!important;font-weight:700!important;font-size:22px!important;line-height:1.2;letter-spacing:.01em}
#TABLEUSUARIO{background:transparent!important;padding:8px 6px 4px}
#TABLEUSUARIO td.DataDescriptionCell,#TABLEUSUARIO td.DataContentCell{vertical-align:middle!important}
#TABLEUSUARIO td.DataDescriptionCell{background:transparent!important;text-align:right;padding:4px 8px 4px 12px!important}
#TABLEUSUARIO td.DataDescriptionCell span{color:${c(P.apagado)}!important;font-family:inherit!important;font-size:12px!important;font-weight:600!important}
#TABLEUSUARIO td.DataContentCell{background:transparent!important;padding:4px 6px!important}
#TABLEUSUARIO input.Attribute{height:26px;box-sizing:border-box;border-radius:5px;padding:0 8px}
#TABLE2{margin-top:6px}
#TBLVERSAO td{padding:3px 4px!important}
#TBLVERSAO span{color:${c(P.apagado)}!important}
/* "Esqueci minha Senha" (wp_esqueciminhasenha.aspx, aberta pelo link da tela de login): #TABLEMAIN vira um cartão como o
   do login, com título/explicação no cabeçalho, usuário e captcha no corpo e Confirmar/Fechar no rodapé */
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN{border-collapse:separate!important;border-spacing:0!important;border:1px solid ${c(P.borda)}!important;
  border-radius:8px;clip-path:inset(0 round 8px);background:${c(P.fundo)}!important;min-width:460px}
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr>td{padding:0 14px!important;height:auto!important}
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr:has(#gxErrorViewer:empty),
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr:has(>td:empty){display:none}
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr:has(#TEXTBLOCK2,#TEXTBLOCK1,#TEXTBLOCK3)>td{background:${c(P.elevado)}!important}
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr:has(#TEXTBLOCK2)>td{padding-top:12px!important}
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr:has(#TEXTBLOCK3)>td{padding-bottom:12px!important;border-bottom:1px solid ${c(P.borda)}!important;text-align:center}
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr:has(#TABLE2)>td{padding:14px!important}
form[action^="wp_esqueciminhasenha" i] #TABLEMAIN>*>tr:has(#TABLEACTIONS)>td{background:${c(P.elevado)}!important;border-top:1px solid ${c(P.borda)}!important;padding:6px 10px!important}
form[action^="wp_esqueciminhasenha" i] #TEXTBLOCK2{color:${c(P.texto)}!important;font-family:inherit!important;font-style:normal!important;font-weight:700!important;font-size:20px!important}
form[action^="wp_esqueciminhasenha" i] #TEXTBLOCK1{color:${c(P.azul)}!important;font-family:inherit!important;font-size:13px!important;font-weight:600!important}
form[action^="wp_esqueciminhasenha" i] #TEXTBLOCK3{color:${c(P.apagado)}!important;font-family:inherit!important}
form[action^="wp_esqueciminhasenha" i] #TABLE2{background:transparent!important;width:100%;border-collapse:separate!important;border:1px solid ${c(P.borda)}!important;border-radius:6px;clip-path:inset(0 round 6px);padding:4px}
form[action^="wp_esqueciminhasenha" i] #TABLE2 td.DataDescriptionCell:has(+td #captchaImage){vertical-align:bottom!important;padding-bottom:10px!important}
form[action^="wp_esqueciminhasenha" i] #TABLE2 td{background:transparent!important;vertical-align:middle!important;padding:4px 6px!important}
form[action^="wp_esqueciminhasenha" i] #TABLE2 td.DataDescriptionCell{text-align:right;width:1%;white-space:nowrap;padding-right:10px!important}
form[action^="wp_esqueciminhasenha" i] #TABLE2 td.DataDescriptionCell span{color:${c(P.apagado)}!important;font-family:inherit!important;font-size:12px!important;font-weight:600!important}
form[action^="wp_esqueciminhasenha" i] #span_vUSUARIO_IDENTIFICADOR{color:${c(P.texto)}!important;font-family:inherit!important;font-weight:600!important}
form[action^="wp_esqueciminhasenha" i] #captchaImage{display:grid;grid-template-columns:auto auto;justify-content:start;align-items:end;gap:6px 10px}
form[action^="wp_esqueciminhasenha" i] #captchaImage br{display:none}
form[action^="wp_esqueciminhasenha" i] #captchaImage img{border-radius:5px;border:1px solid ${c(P.borda)}}
form[action^="wp_esqueciminhasenha" i] #captchaImage input{grid-column:1;width:140px;height:26px;box-sizing:border-box;border-radius:5px;padding:0 8px}
form[action^="wp_esqueciminhasenha" i] #TABLEACTIONS{float:none!important;margin-left:auto}
/* árvore YUI TreeView (Delegar, Grupo de Acesso > Menu): linhas e caixas +/- eram GIFs pretos; viram traços na cor da
   borda desenhados com degradês, e a caixa +/- fica no div.ygtvspacer da célula */
td:is(.ygtvdepthcell,.ygtvtn,.ygtvln,.ygtvtm,.ygtvtmh,.ygtvtp,.ygtvtph,.ygtvlm,.ygtvlmh,.ygtvlp,.ygtvlph){background:none!important}
td.ygtvdepthcell{background:linear-gradient(${linhaArv},${linhaArv}) 7px 0/1px 100% no-repeat!important}
td:is(.ygtvtn,.ygtvtm,.ygtvtmh,.ygtvtp,.ygtvtph){background:linear-gradient(${linhaArv},${linhaArv}) 7px 0/1px 100% no-repeat,linear-gradient(${linhaArv},${linhaArv}) 8px 50%/8px 1px no-repeat!important}
td:is(.ygtvln,.ygtvlm,.ygtvlmh,.ygtvlp,.ygtvlph){background:linear-gradient(${linhaArv},${linhaArv}) 7px 0/1px 50% no-repeat,linear-gradient(${linhaArv},${linhaArv}) 8px 50%/8px 1px no-repeat!important}
td:is(.ygtvtm,.ygtvtmh,.ygtvtp,.ygtvtph,.ygtvlm,.ygtvlmh,.ygtvlp,.ygtvlph)>.ygtvspacer{box-sizing:border-box;width:11px;height:11px;margin:0 0 0 2px;border:1px solid ${x('borda', 'texto', .3)};border-radius:3px;position:relative;z-index:1}
td:is(.ygtvtm,.ygtvtmh,.ygtvlm,.ygtvlmh)>.ygtvspacer{background:linear-gradient(${c(P.texto)},${c(P.texto)}) center/5px 1px no-repeat,${c(P.superficie)}}
td:is(.ygtvtp,.ygtvtph,.ygtvlp,.ygtvlph)>.ygtvspacer{background:linear-gradient(${c(P.texto)},${c(P.texto)}) center/5px 1px no-repeat,linear-gradient(${c(P.texto)},${c(P.texto)}) center/1px 5px no-repeat,${c(P.superficie)}}
td:is(.ygtvtmh,.ygtvtph,.ygtvlmh,.ygtvlph)>.ygtvspacer{border-color:${c(P.azul)}}
a.BasicNodeTextDecoration{color:${c(P.texto)}!important;text-decoration:none!important}
a.BasicNodeTextDecoration:hover span{color:${c(P.azul)}}
.NodeTextDecorationSelected{background-color:${x('fundo', 'azul', e.escuro ? .28 : .16)}!important;color:${c(P.texto)}!important;border-radius:4px;padding:1px 4px;margin-left:-4px}
/* caixas com título (fieldset.Contorno, usadas em várias telas): borda arredondada na cor do tema e título em destaque */
fieldset.Contorno{border:1px solid ${c(P.borda)}!important;border-radius:8px}
legend.ContornoTitle{color:${c(P.texto)}!important;padding:0 6px!important}
/* Grupo de Acesso > Menu (wp_grupoacessomenu): os dois fieldsets têm width/height 100% + margem e padding, então a árvore
   vazava pela direita e por baixo; aqui viram dois cartões alinhados no topo, cada um com a altura do conteúdo */
form[action^="wp_grupoacessomenu" i] #TABLE>tbody>tr>td{vertical-align:top!important}
form[action^="wp_grupoacessomenu" i] :is(#GROUP,#GROUPSEL){box-sizing:border-box;height:auto!important;margin:0 4px!important;padding:6px 10px 10px!important;background:${c(P.fundo)}}
form[action^="wp_grupoacessomenu" i] #Grid1ContainerTbl td{vertical-align:middle!important}
/* OS (wp_oficinaitem), "Serviços e Produtos": tabela montada à mão (cabeçalho com bgcolor azul, linhas em tabelas
   aninhadas). Vira um cartão como as grades acima: cabeçalho discreto e corpo com divisórias e realce. Larguras não mudam:
   a borda é contorno (outline) e o cabeçalho encosta no corpo com margem negativa (cellspacing/cellpadding de 2px),
   alinhado embaixo porque o botão Adicionar ao lado deixa a linha mais alta. */
#TABLEHEADERGRID{background:${c(P.elevado)};border-radius:8px 8px 0 0;outline:1px solid ${c(P.borda)};outline-offset:-1px;margin-bottom:-6px}
#TABLEGRIDSRV td:has(>#TABLEHEADERGRID){vertical-align:bottom!important}
#TABLEHEADERGRID>tbody>tr,#TABLEGRIDSRV table[id^="TABLECABECALHOGRID" i]>tbody>tr{background:transparent!important}
#TABLEGRIDSRV table[id^="TABLECABECALHOGRID" i]{background:${c(P.elevado)}}
#TABLEHEADERGRID .TextBlock,#TABLEGRIDSRV table[id^="TABLECABECALHOGRID" i] .TextBlock{color:${c(P.texto)}!important;font-weight:600!important}
#GridprincipalContainerTbl{background:${c(P.fundo)};border-radius:0 0 8px 8px;clip-path:inset(0 round 0 0 8px 8px);outline:1px solid ${c(P.borda)};outline-offset:-1px}
#GridprincipalContainerTbl table[id^="TABLESRV" i]>tbody>tr[style*="background" i],#GridprincipalContainerTbl table[id^="TABLEPRD" i]>tbody>tr[style*="background" i]{box-shadow:inset 0 -1px 0 ${x('borda', 'fundo', .45)};transition:background-color .12s}
#GridprincipalContainerTbl table[id^="TABLESRVU_" i]>tbody>tr[style*="background" i]{background-color:${x('superficie', 'elevado', e.escuro ? .4 : .5)}!important}
#GridprincipalContainerTbl table[id^="TABLESRV_" i]>tbody>tr[style*="background" i]{background-color:${c(P.fundo)}!important}
#GridprincipalContainerTbl table[id^="TABLESRV" i]>tbody>tr[style*="background" i]:hover,#GridprincipalContainerTbl table[id^="TABLEPRD" i]>tbody>tr[style*="background" i]:hover{background-color:${x('fundo', 'azul', e.escuro ? .14 : .08)}!important}
/* carregando (AJAX do GeneXus e máscara do ExtJS): o GIF some, fica um anel girando nas cores do esquema */
@keyframes dt-girar{to{transform:rotate(360deg)}}
img#gx_ajax_indicator,img[src$="/indicator.gif" i]{visibility:hidden!important}
#gx_ajax_notification::after{content:'';position:fixed;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;box-sizing:border-box;border-radius:50%;
  border:3px solid ${e.escuro ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.35)'};border-top-color:${c(P.azul)};animation:dt-girar .8s linear infinite;z-index:1000}
.x-mask-loading div{background-image:none!important;position:relative}
.x-mask-loading div::before{content:'';position:absolute;left:6px;top:50%;width:14px;height:14px;margin-top:-7px;box-sizing:border-box;border-radius:50%;
  border:2px solid ${c(P.borda)};border-top-color:${c(P.azul)};animation:dt-girar .8s linear infinite}
/* botões de opção (radio) e caixas de seleção */
input[type="radio" i]{-webkit-appearance:none;appearance:none;box-sizing:border-box;display:inline-grid;place-content:center;width:15px;height:15px;margin:0 4px 0 3px;padding:0;
  vertical-align:0;border:1.5px solid ${c(P.apagado)};border-radius:50%;background:${c(P.fundo)};cursor:pointer;transition:border-color .12s,background-color .12s}
input[type="radio" i]::before{content:'';width:7px;height:7px;border-radius:50%;background:${c(P.sobreDestaque)};transform:scale(0);transition:transform .12s}
input[type="radio" i]:hover{border-color:${c(P.azul)}}
input[type="radio" i]:checked{border-color:${c(P.azul)};background:${c(P.azul)}}
input[type="radio" i]:checked::before{transform:scale(1)}
input[type="radio" i]:focus-visible{outline:2px solid ${x('azul', 'fundo', .4)};outline-offset:1px}
input[type="radio" i]:disabled{opacity:.45;cursor:default}
input[type="checkbox" i]{accent-color:${c(P.azul)}}
/* campos de texto do GeneXus (a borda inset já virou solid na cópia traduzida). Sem mexer em largura, altura,
   espessura nem padding: o layout fica igual. Os campos do ExtJS (.x-form-field) e os destacados pelo site
   (aviso, alterado, erro) ficam de fora */
${camposTexto('')}{border-color:${x('borda', 'texto', e.escuro ? .22 : .16)};border-radius:3px}
${camposTexto(':hover')}{border-color:${x('borda', 'texto', e.escuro ? .4 : .32)}}
${camposTexto(':focus')}{border-color:${c(P.azul)};outline:0;box-shadow:0 0 0 2px ${x('azul', 'fundo', .55)}}
/* Filtro Seleção: menu lateral, listas Disponíveis/Selecionados */
table.tbfiltroselecaonormal,table.tbfiltroselecaosel{border-radius:6px;clip-path:inset(0 round 6px);margin:1px 0;cursor:pointer;background:transparent!important;border-collapse:separate}
table.tbfiltroselecaonormal td,table.tbfiltroselecaosel td{background:transparent!important;padding:3px 4px!important}
table.tbfiltroselecaonormal:hover{background:${c(P.elevado)}!important}
table.tbfiltroselecaosel{background:${x('fundo', 'azul', e.escuro ? .22 : .12)}!important;box-shadow:inset 3px 0 0 ${c(P.azul)}}
table.tbfiltroselecaonormal a,table.tbfiltroselecaosel a{color:${c(P.texto)}!important;text-decoration:none!important}
table.tbfiltroselecaosel a{font-weight:bold}
select.AttListBoxScroll{border:1px solid ${c(P.borda)}!important;border-radius:6px;background:${c(P.fundo)}!important;color:${c(P.texto)}!important;padding:3px;outline:none}
select.AttListBoxScroll:focus{border-color:${c(P.azul)}!important}
select.AttListBoxScroll option{padding:3px 6px;border-radius:4px}
select.AttListBoxScroll option:checked{background:${c(P.azul)} linear-gradient(${c(P.azul)},${c(P.azul)});color:${c(P.sobreDestaque)}}
#TABLEFILTROS>tbody>tr:first-child>td[bgcolor]{background:transparent!important;text-align:left;padding:6px 4px 3px!important}
#TABLEFILTROS>tbody>tr:first-child .TextVecComModelo{font-size:10px;font-weight:bold;text-transform:uppercase;letter-spacing:.5px;color:${c(P.apagado)}}
/* calendário (dynarch) */
div.calendar{border:1px solid ${c(P.borda)}!important;border-radius:8px;background:${c(P.superficie)}!important;padding:6px;box-shadow:0 8px 24px ${sombra};font-size:12px!important}
div.calendar table{border:0!important;background:transparent!important;color:${c(P.texto)}!important;border-collapse:separate!important;border-spacing:2px!important;font-size:12px!important}
div.calendar .calendarbutton{border:0!important;background:transparent!important;background-image:none!important;color:${suave}!important;border-radius:5px;padding:4px 5px!important;cursor:pointer}
div.calendar thead .calendartitle{background:transparent!important;border:0!important;color:${c(P.texto)}!important;font-size:13px;padding:4px!important}
div.calendar thead .hilite,div.calendar thead .active{border:0!important;padding:4px 5px!important;background:${c(P.elevado)}!important;color:${c(P.texto)}!important}
div.calendar thead .calendarbutton:last-child.hilite{background:${c(P.vermelho)}!important;color:${c(P.sobreDestaque)}!important}
div.calendar thead .name{background:transparent!important;border:0!important;border-bottom:1px solid ${c(P.borda)}!important;color:${c(P.apagado)}!important;font-size:10px;font-weight:bold;text-transform:uppercase;padding:5px 2px!important;text-align:center}
div.calendar thead .name.weekend,div.calendar tbody td.weekend{color:${c(P.vermelho)}!important}
div.calendar tbody td.day{text-align:center!important;min-width:2.2em;padding:5px 0!important;border:0!important;border-radius:6px;cursor:pointer}
div.calendar tbody .rowhilite td{background:${x('superficie', 'azul', .06)}!important;color:inherit}
div.calendar tbody td.hilite,div.calendar tbody .rowhilite td.hilite{background:${c(P.elevado)}!important;color:${c(P.texto)}!important;padding:5px 0!important;border:0!important}
div.calendar tbody td.today{color:${c(P.azul)}!important;box-shadow:inset 0 0 0 1px ${c(P.azul)};font-weight:bold}
div.calendar tbody td.selected{background:${c(P.azul)}!important;color:${c(P.sobreDestaque)}!important;font-weight:bold;padding:5px 0!important;border:0!important}
div.calendar tbody td.active{background:${x('azul', 'fundo', .3)}!important;padding:5px 0!important;border:0!important}
div.calendar tbody td.disabled{color:${c(P.borda)}!important}
div.calendar tfoot .ttip{background:transparent!important;border:0!important;border-top:1px solid ${c(P.borda)}!important;color:${c(P.apagado)}!important;padding:5px!important;font-size:10px}
div.calendar tfoot .hilite,div.calendar tfoot .active{background:${c(P.elevado)}!important;border:0!important;padding:5px!important}
div.calendar td.time{background:transparent!important;border-top:1px solid ${c(P.borda)}!important}
div.calendar td.time .hour,div.calendar td.time .minute,div.calendar td.time .ampm{background:${c(P.elevado)}!important;border:1px solid ${c(P.borda)}!important;border-radius:4px;color:${c(P.texto)}!important}
div.calendarcombo{background:${c(P.superficie)}!important;border:1px solid ${c(P.borda)}!important;border-radius:6px;padding:3px;box-shadow:0 6px 16px ${sombra}}
div.calendarcombo .label{padding:3px!important;border-radius:4px;color:${c(P.texto)}!important}
div.calendarcombo .hilite{background:${c(P.azul)}!important;color:${c(P.sobreDestaque)}!important}
div.calendarcombo .active{border:0!important;background:${c(P.elevado)}!important;font-weight:bold}
`;
    }

