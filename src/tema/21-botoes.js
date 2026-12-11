    // ---- botões HTML no lugar das imagens + ícones SVG no lugar dos sprites do ExtJS ----
    function cssImagens(e, P, ext) {
        const c = corCss;
        const x = (a, b, t) => c(misturar(P[a], P[b], t));
        const suave = c(misturar(P.apagado, P.texto, e.escuro ? 0.45 : 0.55));
        let s = `
img[src*="ActionDisabled" i],input[src*="ActionDisabled" i]{visibility:hidden!important}
[data-dt-oculto]{position:absolute!important;width:1px!important;height:1px!important;margin:0!important;padding:0!important;border:0!important;opacity:0!important;pointer-events:none!important;clip-path:inset(50%)!important}
.dt-img{box-sizing:border-box;vertical-align:middle;font-family:inherit;-webkit-appearance:none;appearance:none}
button.dt-img{cursor:pointer;margin:0}
button.dt-img:focus-visible{outline:2px solid ${c(P.azul)};outline-offset:1px}
button.dt-img:disabled{opacity:.45;cursor:default}
.dt-svg{display:block;flex:none;width:16px;height:16px;pointer-events:none}
.dt-texto{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:96px;height:24px;margin:2px;padding:0 8px;
  border:1px solid ${c(P.borda)};border-radius:5px;background:linear-gradient(${x('elevado', 'texto', e.escuro ? .06 : .02)}, ${c(P.elevado)});
  color:${c(P.texto)};font-size:11px;font-weight:bold;line-height:1.05;text-align:center;white-space:normal;overflow:hidden}
.dt-texto[style*="min-height"]{padding-top:2px;padding-bottom:2px}
.dt-texto{display:inline-grid!important;grid-template-columns:16px minmax(0,1fr);column-gap:5px;align-items:center;justify-items:center}
.dt-texto>.dt-svg{grid-column:1}
.dt-texto>span{grid-column:2;min-width:0;text-align:center;text-wrap:balance}
/* botões "redondos" do GeneXus (BaseRBtn): sem as bordas em imagem, no estilo dos botões de texto, largura do rótulo */
span.BaseRBtn,span.BaseRBtn .BtnLeft,span.BaseRBtn .BtnRight,span.BaseRBtn .BtnBackground{display:inline-block;background:none!important;background-image:none!important;
  padding:0!important;margin:0!important;border:0!important;height:auto!important;width:auto!important;vertical-align:middle}
span.BaseRBtn .BtnBackground{position:relative}
span.BaseRBtn input.BtnText{-webkit-appearance:none;appearance:none;box-sizing:border-box;height:24px!important;min-width:64px;margin:2px!important;padding:0 10px!important;
  border:1px solid ${c(P.borda)}!important;border-radius:5px!important;background:linear-gradient(${x('elevado', 'texto', e.escuro ? .06 : .02)}, ${c(P.elevado)})!important;
  color:${c(P.texto)}!important;font:bold 11px/1 inherit!important;font-family:inherit!important;cursor:pointer;text-shadow:none!important;box-shadow:none!important}
span.BaseRBtn input.BtnText:hover:not(:disabled){background:${x('elevado', 'azul', .18)}!important;border-color:${x('borda', 'azul', .6)}!important}
span.BaseRBtn input.BtnText:active:not(:disabled){transform:translateY(1px)}
span.BaseRBtn input.BtnText:focus-visible{outline:2px solid ${c(P.azul)};outline-offset:1px}
span.BaseRBtn input.BtnText:disabled{opacity:.45;cursor:default}
span.BaseRBtn [data-dt-rbtn]>input.BtnText{padding-left:27px!important}
span.BaseRBtn [data-dt-rbtn]::before{content:'';position:absolute;left:10px;top:50%;width:14px;height:14px;margin-top:-7px;pointer-events:none;z-index:1;
  background-color:${c(P.texto)};-webkit-mask:var(--dt-ic) center/14px no-repeat;mask:var(--dt-ic) center/14px no-repeat}
${MATIZES.map(m => `span.BaseRBtn [data-dt-rbtn="${m}"]::before{background-color:${c(P[m])}}`).join('\n')}
.dt-texto.dt-longo{font-size:10px;letter-spacing:-.2px;column-gap:4px;padding:0 5px}
.dt-desativado{opacity:.55}
.dt-icone.dt-caixa{display:inline-flex;align-items:center;justify-content:center;min-width:26px;min-height:22px;padding:0;margin:1px;
  border:1px solid ${c(P.borda)};border-radius:5px;background:${c(P.elevado)};color:${c(P.texto)}}
.dt-icone.dt-caixa:hover:not(:disabled){background:${x('elevado', 'azul', .18)};border-color:${x('borda', 'azul', .6)}}
.dt-texto:hover:not(:disabled){background:${x('elevado', 'azul', .18)};border-color:${x('borda', 'azul', .6)}}
.dt-texto:active:not(:disabled){transform:translateY(1px)}
.dt-icone{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;
  border:1px solid transparent;border-radius:4px;background:transparent;color:${suave}}
[data-dt-contraste] .dt-icone:not([class*="dt-c-"]){color:var(--dt-contraste)}
.dt-icone.dt-grande{width:28px;height:28px}
.dt-icone.dt-grande .dt-svg{width:20px;height:20px}
button.dt-icone:hover{background:${c(P.elevado)};border-color:${c(P.borda)};color:${c(P.texto)}}
a .dt-icone{cursor:pointer}
a:hover .dt-icone{background:${c(P.elevado)};border-color:${c(P.borda)}}
.dt-check{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;margin:0 2px;padding:0;
  border:1.5px solid ${c(P.apagado)};border-radius:3px;background:${c(P.fundo)};color:${c(P.sobreDestaque)}}
.dt-check .dt-svg{width:11px;height:11px;stroke-width:3.2;visibility:hidden}
.dt-check.dt-marcado{background:${c(P.azul)};border-color:${c(P.azul)}}
.dt-check.dt-marcado .dt-svg{visibility:visible}
.dt-check:hover{border-color:${c(P.azul)}}
.dt-amostra{display:inline-block;border:1px solid;border-radius:3px}
${MATIZES.map(m => `.dt-c-${m} .dt-svg{color:${c(P[m])}}`).join('\n')}
.dt-c-texto .dt-svg{color:${c(P.texto)}}
/* partes de um ícone com cor própria (ex. "+" vermelho do fs+, seta verde junto do carro) */
${MATIZES.map(m => `.dt-svg .dt-k-${m}{color:${c(P[m])}}`).join('\n')}
.dt-svg .dt-k-texto{color:${c(P.texto)}}
`;
        // paginação das grades GeneXus (spans com imagem de fundo)
        const pag = { First: 'primeira', Previous: 'anterior', Next: 'proxima', Last: 'ultima' };
        for (const k in pag) s += `.PagingButtons${k}::before{${mascara(pag[k], '16px')}}\n`;
        s += `
.PagingButtonsFirst,.PagingButtonsPrevious,.PagingButtonsNext,.PagingButtonsLast{background-image:none!important;position:relative;border-radius:4px;opacity:.85}
.PagingButtonsFirst::before,.PagingButtonsPrevious::before,.PagingButtonsNext::before,.PagingButtonsLast::before{content:'';position:absolute;inset:0;background-color:currentColor}
.PagingButtonsFirst:hover,.PagingButtonsPrevious:hover,.PagingButtonsNext:hover,.PagingButtonsLast:hover{opacity:1;box-shadow:inset 0 0 0 1px currentColor}
`;
        // Quadro de agendamento (dhtmlxScheduler timeline, QuadroAgendamento.shtml). Posição e tamanho dos
        // cartões e células vêm do próprio scheduler (inline): aqui só cor, borda, cantos e tipografia.
        if (doc.querySelector('script[src*="dhtmlxscheduler" i], link[href*="dhtmlxscheduler" i]')) s += `
.dhx_cal_container{background:${c(P.fundo)}!important;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif}
.dhx_cal_navline .dhx_cal_date{color:${c(P.texto)}!important;font:600 17px/30px "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important;letter-spacing:.2px}
.dhx_cal_navline .dhx_cal_today_button,.dhx_cal_navline .dhx_cal_prev_button,.dhx_cal_navline .dhx_cal_next_button{
  background-color:${c(P.superficie)}!important;border:1px solid ${c(P.borda)}!important;color:${c(P.texto)}!important;box-shadow:0 1px 2px rgba(0,0,0,${e.escuro ? .3 : .08});cursor:pointer}
.dhx_cal_navline .dhx_cal_today_button{border-radius:6px!important;font:600 12px/30px "Segoe UI",system-ui,sans-serif!important}
.dhx_cal_navline .dhx_cal_prev_button{border-radius:6px 0 0 6px!important}
.dhx_cal_navline .dhx_cal_next_button{border-radius:0 6px 6px 0!important}
.dhx_cal_navline :is(.dhx_cal_today_button,.dhx_cal_prev_button,.dhx_cal_next_button):hover{background-color:${x('superficie', 'azul', e.escuro ? .16 : .1)}!important;border-color:${x('borda', 'azul', .45)}!important}
.dhx_cal_header{border-color:${c(P.borda)}!important;background:${c(P.superficie)}!important}
.dhx_cal_header .dhx_scale_bar{background:${c(P.superficie)}!important;color:${c(P.apagado)}!important;border-left-color:${x('superficie', 'borda', .55)}!important;border-bottom-color:${c(P.borda)}!important;font-size:9.5px!important}
.dhx_cal_header .dhx_second_scale_bar{color:${c(P.texto)}!important;font:600 12px/16px "Segoe UI",system-ui,sans-serif!important;border-left-color:${c(P.borda)}!important}
.dhx_cal_data{border-top-color:${c(P.borda)}!important}
/* nomes: sem padding (a tabela é table-layout:fixed e qualquer padding alarga a coluna e desalinha do cabeçalho) */
.dhx_matrix_scell{background:${c(P.superficie)}!important;color:${c(P.texto)}!important;border-right:1px solid ${c(P.borda)}!important;border-bottom:1px solid ${c(P.borda)}!important;
  font:600 10.5px/1.3 "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important;letter-spacing:.2px}
.dhx_matrix_cell{background:${c(P.fundo)}!important;border-right:1px solid ${x('fundo', 'borda', .4)}!important;border-bottom:1px solid ${c(P.borda)}!important}
.dhx_matrix_cell:nth-child(6n){border-right-color:${c(P.borda)}!important}
.dhx_cal_data tr:hover>.dhx_matrix_scell{background:${x('superficie', 'azul', e.escuro ? .14 : .08)}!important;box-shadow:inset 3px 0 0 ${c(P.azul)}}
.dhx_cal_data tr:hover>td>.dhx_matrix_line .dhx_matrix_cell{background:${x('fundo', 'azul', e.escuro ? .06 : .04)}!important}
.dhx_marked_timespan.gray_section{opacity:1!important;background:repeating-linear-gradient(135deg,${x('fundo', 'borda', e.escuro ? .32 : .28)} 0 1px,${x('fundo', 'superficie', .7)} 1px 7px)!important}
.dhx_marked_timespan.red_section{opacity:1!important;background:${x('fundo', 'vermelho', .18)}!important}
.dhx_marked_timespan.purple_section{opacity:1!important;background-color:${x('fundo', 'azul', .22)}!important}
.dhx_marked_timespan.yellowgreen_section{opacity:1!important;background-color:${x('fundo', 'verde', .22)}!important}
.dhx_matrix_now_time{opacity:1!important;border-left:2px solid ${c(P.vermelho)}!important;box-shadow:0 0 6px ${x('fundo', 'vermelho', .6)};z-index:1}
.dhx_cal_event_line[data-dt-cat]{background:var(--dt-cat-fundo)!important;border:1px solid var(--dt-cat-borda)!important;border-radius:5px!important;
  box-shadow:inset 3px 0 0 var(--dt-cat),0 1px 3px rgba(0,0,0,${e.escuro ? .35 : .12})!important;color:${c(P.texto)}!important;overflow:hidden;
  font:500 11px/17px "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important;transition:background-color .12s,box-shadow .12s}
.dhx_cal_event_line[data-dt-cat]::first-line{font-weight:700;letter-spacing:.3px}
.dhx_cal_event_line[data-dt-cat]:hover{background:var(--dt-cat-sobre)!important;box-shadow:inset 3px 0 0 var(--dt-cat),0 2px 8px rgba(0,0,0,${e.escuro ? .5 : .2})!important;z-index:5}
.dhx_cal_event_line>.status{border-right:0!important;width:4px!important}
.dhx_cal_event_line>.status[data-dt-cat]{background-color:var(--dt-cat)!important}
.dhx_cal_event_line>.status:not([data-dt-cat]){display:none}
.dhtmlXTooltip.tooltip{background:${c(P.elevado)}!important;color:${c(P.texto)}!important;border:1px solid ${c(P.borda)}!important;border-radius:8px!important;
  box-shadow:0 8px 24px rgba(0,0,0,${e.escuro ? .45 : .18})!important;padding:8px 10px!important;font:12px/1.45 "Segoe UI",system-ui,sans-serif!important}
`;
        // legenda do quadro (wp_agendamentoquadro.aspx): mesma cor de categoria dos cartões
        s += `
fieldset[id^="GROUPLEGENDA" i] td[data-dt-cat]{background:var(--dt-cat)!important;border-radius:5px;box-shadow:0 1px 2px rgba(0,0,0,${e.escuro ? .35 : .12})}
`;
        // Consulta Agendamento Diário: blocos de 10 min (data-dt-agenda, ver situacaoAgenda) e a legenda com o mesmo
        // desenho. Cada situação tem cor E padrão (liso, listrado, pontilhado, contorno), não só a cor.
        if (doc.querySelector('table[id^="TABLEBLOCOHORA_"], form[action^="wp_agendamentodiario" i]')) {
            const leg = n => `form[action^="wp_agendamentodiario" i] .dt-amostra[data-dt-legenda="${n}"]`;
            const sit = (k, n, css) => `table[id^="TABLEBLOCOHORA_"][data-dt-agenda="${k}"],${leg(n)}{${css}}`;
            s += `
table[id^="TABLEBLOCOHORA_"][data-dt-agenda],form[action^="wp_agendamentodiario" i] .dt-amostra[data-dt-legenda]{border:0!important;border-radius:3px!important;background-clip:padding-box}
form[action^="wp_agendamentodiario" i] .dt-amostra[data-dt-legenda]{width:22px!important;height:16px!important}
${sit('disponivel', 'img_legendacinzaclaro', `background:${x('fundo', 'borda', e.escuro ? .3 : .22)}!important;box-shadow:inset 0 0 0 1px ${x('fundo', 'borda', e.escuro ? .9 : 1)}`)}
${sit('indisponivel', 'img_legendacinza', `background:repeating-linear-gradient(135deg,${x('fundo', 'apagado', e.escuro ? .4 : .45)} 0 1.5px,${x('fundo', 'borda', e.escuro ? .18 : .25)} 1.5px 5px)!important`)}
${sit('ausente', 'imglegendalilas', `background:radial-gradient(circle,${x('fundo', 'magenta', .6)} 1.1px,transparent 1.6px) 0 0/5px 5px,${x('fundo', 'magenta', e.escuro ? .14 : .1)}!important`)}
${sit('agendado', 'img_legendaazul', `background:${c(P.azul)}!important;box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)`)}
${sit('os', 'img_legendaverde', `background:${c(P.verde)}!important;box-shadow:inset 0 0 0 3px ${x('verde', 'fundo', .35)}`)}
${sit('atrasado', 'img_legendavermelho', `background:repeating-linear-gradient(135deg,${c(P.vermelho)} 0 3px,${x('vermelho', 'fundo', .45)} 3px 6px)!important`)}
table.TblPreta[id^="TABLEBLOCOHORA_"],${leg('img_legendapreta')}{box-shadow:0 0 0 2px ${c(P.texto)},0 0 8px ${x('fundo', 'texto', .5)}!important;position:relative;z-index:1}
${leg('img_legendapreta')}{background:${x('fundo', 'borda', e.escuro ? .3 : .22)}!important}
table[id^="TABLEBLOCOHORA_"][data-dt-agenda]:hover{outline:2px solid ${c(P.azul)};outline-offset:1px;position:relative;z-index:2}
table[id^="TABLEBLOCOHORA_"][title*="/"]{cursor:pointer}
table[id^="TABLEHORAFIXA_"][data-dt-agenda],table[id^="TABLEHORAFIXA_"][data-dt-agenda] td{border:0!important}
table[id^="TABLEHORAFIXA_"][data-dt-agenda]{border-radius:0!important;background:${c(P.superficie)}!important;box-shadow:inset 0 -2px 0 ${x('superficie', 'azul', .55)}}
/* a barra das horas é uma faixa só (a hora atual "desliza" por ela): cantos redondos só nas pontas */
#GridhoraContainerTbl>tbody>tr>td:first-child table[id^="TABLEHORAFIXA_"][data-dt-agenda]{border-radius:5px 0 0 5px!important}
#GridhoraContainerTbl>tbody>tr>td:last-child table[id^="TABLEHORAFIXA_"][data-dt-agenda]{border-radius:0 5px 5px 0!important}
table[id^="TABLEHORAFIXA_"][data-dt-agenda="agora"]{background:${c(P.azul)}!important;box-shadow:0 0 10px ${x('fundo', 'azul', .5)}}
table[id^="TABLEHORAFIXA_"][data-dt-agenda] span{color:${c(P.texto)}!important;letter-spacing:.3px}
table[id^="TABLEHORAFIXA_"][data-dt-agenda="agora"] span{color:${c(P.fundo)}!important}
table[id^="TABLECONSUTORPRODUTIVO_"],table[id^="TABLECONSUTORPRODUTIVO_"] td{border:0!important}
table[id^="TABLECONSUTORPRODUTIVO_"]{background:${c(P.superficie)}!important;border-radius:4px!important;box-shadow:inset 3px 0 0 ${c(P.azul)}}
table[id^="TABLECONSUTORPRODUTIVO_"] td{padding-left:7px!important}
table[id^="TABLECONSUTORPRODUTIVO_"] span{color:${c(P.texto)}!important}
table.QuadroTDBTable02HorarioH{border-color:${x('fundo', 'borda', .8)}!important}
`;
        }
        // árvore YUI (Delegar, Grupo de Acesso > Menu): o ícone do nó é fundo inline do <a> (padding-left 20px)
        const noArvore = (arq, nome, cor) => `a.BasicNodeTextDecoration[style*="${arq}" i]{background-image:none!important;position:relative}
a.BasicNodeTextDecoration[style*="${arq}" i]::before{content:'';position:absolute;left:0;top:50%;width:16px;height:16px;margin-top:-6px;background-color:${c(P[cor])};${mascara(nome, '16px')}}
`;
        s += noArvore('customIcons/folder', 'pasta', 'amarelo') + noArvore('customIcons/folderopen', 'pastaAberta', 'amarelo')
            + noArvore('customIcons/page', 'documento', 'azul')
            + noArvore('selectRow', 'checkGrosso', 'verde') + noArvore('unselectRow', 'checkGrosso', 'vermelho')
            + noArvore('WorkflowOrganizationalModel', 'predio', 'azul') + noArvore('WorkflowRole', 'usuarios', 'magenta')
            + noArvore('WorkflowUser', 'usuario', 'ciano');
        if (!ext) return s;
        // ExtJS: o ícone vira máscara pintada com a cor do texto
        const ico = (sels, nome, tam) => {
            const lista = sels.split(',').map(t => t.trim());
            return `${lista.join(',')}{background-image:none!important;position:relative}
${lista.map(t => t + '::before').join(',')}{content:'';position:absolute;inset:0;background-color:currentColor;${mascara(nome, tam || '15px')}}\n`;
        };
        const btn = cls => `table.${cls} button.x-btn-text,button.x-btn-text.${cls}`;
        s += ico(btn('extNewWindow'), 'janelaNova') + ico(btn('cascade'), 'cascata') + ico(btn('closeAll'), 'fecharTodas')
            + ico(btn('minimizeAll'), 'minimizarTodas') + ico(btn('save'), 'salvar') + ico(btn('delete'), 'lixeira') + ico(btn('new'), 'workspace')
            + ico('button.x-btn-text[style*="SAC.png"]', 'ajuda')
            + ico(btn('x-tbar-page-first'), 'primeira') + ico(btn('x-tbar-page-prev'), 'anterior') + ico(btn('x-tbar-page-next'), 'proxima')
            + ico(btn('x-tbar-page-last'), 'ultima') + ico(btn('x-tbar-loading'), 'atualizar');
        const ferramentas = { 'close': 'fechar', 'minimize': 'minimizar', 'maximize': 'maximizar', 'restore': 'restaurar',
            'W5Portal_SetAsBookmark': 'estrela', 'W5Portal_Icon_AutoAdjust': 'ajustar', 'W5Portal_Icon_Forward': 'proxima',
            'W5Portal_Icon_Back': 'anterior', 'W5Portal_Icon_RefreshWindow': 'atualizar', 'W5Portal_Icon_Print': 'imprimir',
            'toggle': 'baixo', 'refresh': 'atualizar', 'print': 'imprimir', 'search': 'busca', 'help': 'ajuda', 'plus': 'mais', 'minus': 'menos' };
        for (const k in ferramentas) s += ico(`.x-tool.x-tool-${k}`, ferramentas[k], '13px');
        s += ico('.W5Portal_Icon_BookmarkStar', 'estrela', '13px');
        s += `
.x-tool{background-color:transparent!important;color:${suave};border-radius:3px}
.x-tool:hover{color:${c(P.texto)};background-color:${c(P.borda)}!important}
.x-tool.x-tool-close:hover{color:${c(P.sobreDestaque)};background-color:${c(P.vermelho)}!important}
.W5Portal_Icon_BookmarkStar{color:${suave};cursor:pointer}
.W5Portal_Icon_BookmarkStar:hover{color:${c(P.amarelo)}}
.x-btn-arrow{background-image:none!important;position:relative}
.x-btn-arrow::after{content:'';position:absolute;right:0;top:50%;width:9px;height:9px;margin-top:-4px;background-color:currentColor;opacity:.7;${mascara('baixo', '9px')}}
a.x-menu-item-arrow{background-image:none!important;position:relative}
a.x-menu-item-arrow::after{content:'';position:absolute;right:4px;top:50%;width:11px;height:11px;margin-top:-5px;background-color:currentColor;opacity:.75;${mascara('proxima', '11px')}}
.xtb-sep{background-image:none!important;width:0!important;height:16px;margin:0 4px;border-left:1px solid ${c(P.borda)}}
/* tema de conta "volks": texto branco sobre a barra cinza-esverdeada (o branco vira a cor de fundo) e botões
   de ícone sem ícone (x-btn-noicon, só um glifo FontAwesome em ::before), que encolhem para 3px */
.x-toolbar .x-btn button.x-btn-text{color:${c(P.texto)}!important}
.x-toolbar div.xtb-text{color:${suave}!important}
table.x-btn-noicon:is(.extNewWindow,.cascade,.closeAll,.minimizeAll,.save,.delete,.new) button.x-btn-text{width:22px!important;height:20px!important;color:${suave}!important}
table.x-btn-noicon:is(.extNewWindow,.cascade,.closeAll,.minimizeAll,.save,.delete,.new).x-btn-over button.x-btn-text{color:${c(P.texto)}!important}
table.x-btn-noicon.x-item-disabled button.x-btn-text{opacity:.45}
.x-menu-check-item img.x-menu-item-icon{background-image:none!important;background-color:${c(P.apagado)};${mascara('caixa', '13px')}}
.x-menu-group-item img.x-menu-item-icon{background-color:transparent}
.x-menu-item-checked .x-menu-check-item img.x-menu-item-icon{background-color:${c(P.azul)};${mascara('caixaCheck', '13px')}}
.x-menu-item-checked .x-menu-group-item img.x-menu-item-icon{background-color:${c(P.azul)};${mascara('ponto', '14px')}}
/* grades ExtJS do GXflow (página inicial: Caixa Saída, Meus Processos): moldura de sprites vira cartão */
.x-grid-panel{border:1px solid ${c(P.borda)};border-radius:10px;overflow:hidden;background:${c(P.superficie)}}
.x-grid-panel .x-panel-tl,.x-grid-panel .x-panel-tr,.x-grid-panel .x-panel-tc,.x-grid-panel .x-panel-ml,.x-grid-panel .x-panel-mr,.x-grid-panel .x-panel-mc,
.x-grid-panel .x-panel-bl,.x-grid-panel .x-panel-br,.x-grid-panel .x-panel-bc{background:transparent!important;background-image:none!important;padding-left:0!important;padding-right:0!important;border:0!important}
.x-grid-panel .x-panel-bl,.x-grid-panel .x-panel-bc{height:0!important;padding:0!important}
.x-grid-panel .x-panel-mc{padding-top:0!important}
.x-grid-panel .x-panel-header{background:${c(P.superficie)}!important;background-image:none!important;border:0!important;border-bottom:1px solid ${c(P.borda)}!important;padding:9px 14px!important}
.x-grid-panel .x-panel-header-text{font:600 13px "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important;color:${c(P.texto)}!important;letter-spacing:.2px}
.x-grid-panel .x-toolbar{background:${c(P.superficie)}!important;background-image:none!important;border:0!important;padding:5px 8px!important}
.x-grid-panel .x-panel-tbar .x-toolbar{border-bottom:1px solid ${c(P.borda)}!important}
.x-grid-panel .x-panel-bbar .x-toolbar{border-top:1px solid ${c(P.borda)}!important}
.x-grid-panel .x-form-text{background:${c(P.fundo)}!important;background-image:none!important;border:1px solid ${c(P.borda)}!important;border-radius:5px;color:${c(P.texto)}!important;padding:2px 6px!important;height:22px!important;box-sizing:border-box}
.x-grid-panel .x-form-field-wrap{overflow:visible!important;height:22px!important}
.x-grid-panel .x-form-twin-triggers img,.x-grid-panel .x-form-field-wrap>img{height:22px!important;top:0!important}
img.x-form-trigger{background-image:none!important;background-color:${suave}!important;border:0!important;cursor:pointer}
img.x-form-search-trigger{${mascara('busca', '14px')}}
img.x-form-clear-trigger{${mascara('fechar', '12px')}}
img.x-form-trigger:hover{background-color:${c(P.texto)}!important}
.x-grid3-header{background:${c(P.elevado)}!important;background-image:none!important;border-bottom:1px solid ${c(P.borda)}}
.x-grid3-hd-row td,.x-grid3-hd-row td.x-grid3-hd{background:transparent!important;background-image:none!important;border-left-color:transparent!important;border-right-color:${c(P.borda)}!important}
.x-grid3-hd-inner:has(.dt-img){padding-left:0!important;padding-right:0!important;text-align:center}
.x-grid3-hd-inner{background:transparent!important;background-image:none!important;padding:7px 10px!important;color:${suave}!important;font:600 11.5px "Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important}
.x-grid3-hd-over .x-grid3-hd-inner{background:${x('elevado', 'azul', .15)}!important;color:${c(P.texto)}!important}
.sort-asc .x-grid3-hd-inner,.sort-desc .x-grid3-hd-inner{color:${c(P.texto)}!important}
.sort-asc img.x-grid3-sort-icon,.sort-desc img.x-grid3-sort-icon{background-image:none!important;background-color:${c(P.azul)}!important;width:10px;height:10px;margin-left:4px;vertical-align:middle;${mascara('baixo', '10px')}}
.sort-asc img.x-grid3-sort-icon{transform:rotate(180deg)}
.x-grid3-hd-btn{background-color:${c(P.borda)}!important;background-image:none!important}
.x-grid3-scroller,.x-grid3-body{background:${c(P.fundo)}}
.x-grid3-row{background:${c(P.fundo)}!important;border:0!important;border-bottom:1px solid ${x('borda', 'fundo', .45)}!important}
.x-grid3-row-alt{background:${x('fundo', 'superficie', .55)}!important}
.x-grid3-row-over{background:${c(P.elevado)}!important;background-image:none!important}
.x-grid3-row-selected{background:${x('fundo', 'azul', .22)}!important;background-image:none!important}
.x-grid3-row td.x-grid3-cell:not(:last-child){box-shadow:inset -1px 0 0 ${x('borda', 'fundo', .45)}}
.x-grid3-cell-inner{padding:6px 10px!important;color:${c(P.texto)};font-size:12px!important}
.x-grid-empty{color:${suave}!important;padding:14px!important}
.ytb-sep{background-image:none!important;width:1px!important;height:16px;background:${c(P.borda)}!important;margin:0 5px!important}
.ytb-text,.x-paging-info{color:${suave}!important}
.x-tbar-page-number{background:${c(P.fundo)}!important;background-image:none!important;border:1px solid ${c(P.borda)}!important;border-radius:4px;color:${c(P.texto)}!important;text-align:center}
.x-grid-panel .x-item-disabled{opacity:.35}
/* menu do usuário (topo direito): Logout e Altera Senha usam a mesma classe no site */
img.x-menu-item-icon.W5Portal_Icon_Logout{background-image:none!important;background-color:${suave}!important;${mascara('sair', '14px')}}
li:has(.W5Portal_Icon_Logout) + li img.x-menu-item-icon.W5Portal_Icon_Logout{${mascara('chaveAcesso', '14px')}}
.x-menu-item-active img.x-menu-item-icon.W5Portal_Icon_Logout{background-color:${c(P.texto)}!important}
.x-grid3-check-col,.x-grid3-check-col-on{background-image:none!important;background-color:${c(P.apagado)};${mascara('caixa', '13px')}}
.x-grid3-check-col-on{background-color:${c(P.azul)};${mascara('caixaCheck', '13px')}}
`;
        return s;
    }

    // Trocar o texto de uma folha ou mudá-la de lugar recalcula o estilo do documento inteiro (num relatório de
    // 900 mil elementos, 4 a 14 s cada vez): só mexe quando muda. antesDe: id da folha que tem de vir depois desta.
    function garantirEstilo(id, css, inicio, antesDe) {
        let el = doc.getElementById(id);
        if (!el) {
            el = doc.createElement('style');
            el.id = id;
            el.setAttribute('data-dealer-tema', '');
        }
        if (el.textContent !== css) el.textContent = css;
        const pai = doc.head || doc.documentElement;
        const depois = antesDe && doc.getElementById(antesDe);
        if (inicio) { if (pai.firstChild !== el) pai.insertBefore(el, pai.firstChild); }
        else if (depois && depois.parentNode === pai) { if (el.nextElementSibling !== depois) pai.insertBefore(el, depois); }
        else if (el.parentNode !== pai || el !== pai.lastElementChild) pai.appendChild(el);
    }

