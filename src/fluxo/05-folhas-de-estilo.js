
    // Esquemas ESPECIAIS do Dealer/Tema (`especial: true` no ESQUEMAS da lib; grupo "Especiais" nos menus): não são só
    // paleta. Cada um tem aqui a sua função com o visual das partes do Fluxo (barra de tarefas em todos os
    // preenchimentos/formatos, menus, Configurações, avisos, busca no menu, lupa das listas, "Aguarde"), e o CSS `extra`
    // dele na lib cobre o portal (janelas, botões, grades GeneXus e Ext, abas dos dois tipos, barra do topo...).
    // A lista completa do que um especial precisa está em src/temas-especiais/README.md. O build preenche o registro
    // abaixo com { <id>: <funcaoFluxo> } de cada especial.json.
    const ESTILOS_ESPECIAIS = { /* @especiais registro */ };

    // Põe a folha do esquema especial ativo num documento (o portal ou uma tela) e a troca quando o esquema muda.
    // Só o especial em uso entra (com o tema desligado, nenhum): o CSS de cada um é gerado uma vez e reaproveitado.
    // O tema marca cada documento com html[data-dealer-tema-esquema=<id>]; um observador nesse atributo cobre a troca
    // pelo menu, por outra aba e o "automático" (claro/escuro do sistema), em cada tela, sem precisar procurá-las.
    let especiaisConferidos = false;
    const cssEspeciais = {};
    function cssDoEspecial(id) {
        if (!Object.prototype.hasOwnProperty.call(ESTILOS_ESPECIAIS, id)) return '';
        if (!(id in cssEspeciais)) cssEspeciais[id] = ESTILOS_ESPECIAIS[id]();
        return cssEspeciais[id];
    }
    function estiloEspeciais(doc) {
        if (!doc || !doc.documentElement || doc.__dbtEspeciais) return;
        doc.__dbtEspeciais = true;
        const T = !especiaisConferidos && apiTema();
        if (T) {
            especiaisConferidos = true;
            const faltando = T.esquemas().filter(e => e.especial && !ESTILOS_ESPECIAIS[e.id]).map(e => e.id);
            if (faltando.length) console.warn(`[${NOME_EXIBICAO}] esquema especial sem visual do Fluxo em ESTILOS_ESPECIAIS:`, faltando.join(', '));
        }
        const raiz = doc.documentElement;
        const atualizar = () => {
            const id = raiz.getAttribute('data-dealer-tema-esquema') || '';
            let el = doc.getElementById('dbt-especiais-css');
            if (el && el.dataset.especial === id) return;
            const css = cssDoEspecial(id);
            if (!css) { if (el) el.remove(); return; }
            if (!el) {
                el = doc.createElement('style');
                el.id = 'dbt-especiais-css';
                el.setAttribute('data-dealer-tema', '');   // marcado antes de entrar: o tema não traduz estas cores
            }
            el.dataset.especial = id;
            el.textContent = css;
            if (!el.isConnected) (doc.head || raiz).appendChild(el);
        };
        atualizar();
        new (doc.defaultView || window).MutationObserver(atualizar)
            .observe(raiz, { attributes: true, attributeFilter: ['data-dealer-tema-esquema'] });
    }

    function gerarEstilos(tema) {
        const altura = alturaBarraAtual();
        const icones = Object.keys(ICONES).map(nome =>
            `.dbt-ico-${nome} { -webkit-mask-image: ${urlIcone(nome)}; mask-image: ${urlIcone(nome)}; }`).join('\n');
        return `
            ${estilosBotoesBarra(tema, altura)}

            /* Estilos do SortableJS */
            #barraDeTarefas .sortable-ghost,
            #barraDeTarefas .sortable-chosen { opacity: 0.5; }

            /* Durante arrastar/redimensionar, os iframes não podem "engolir" o mouse */
            body.barraTarefasArrastando iframe { pointer-events: none !important; }

            /* Botão "Início" no título das janelas.
               Temas comuns: mesma moldura dos botões de imprimir/atualizar (célula vazia do sprite do portal)
               com o ícone de casa do Font Awesome por cima. Tema volks: só o ícone, como os botões do tema. */
            .x-tool.x-tool-dbt-inicio {
                width: 15px !important;
                height: 15px !important;
                margin: 0 1px;
                font-size: 0;
                text-align: center;
                cursor: pointer;
                background-repeat: no-repeat !important;
                background-position: 0 -60px !important;
                color: #808080;
            }
            .x-tool.x-tool-dbt-inicio-over {
                background-position: -15px -60px !important;
                color: #444;
            }
            html[data-dealer-tema-esquema] .x-tool.x-tool-dbt-inicio { background-image: none !important; color: #555555; }
            /* Botões das janelas do Dealer/Fluxo e das caixas de mensagem: o portal os desenha com imagens, que o
               tema tira; aqui viram botões de verdade (cores claras que o tema traduz para a paleta dele) */
            html[data-dealer-tema-esquema] .barraTarefasJanela .x-panel-fbar .x-btn,
            html[data-dealer-tema-esquema] .x-window-dlg .x-panel-fbar .x-btn {
                border: 1px solid #a8a8a8 !important;
                border-radius: 4px;
                background-color: #eeeeee !important;
                border-collapse: separate;
            }
            html[data-dealer-tema-esquema] .barraTarefasJanela .x-panel-fbar .x-btn td,
            html[data-dealer-tema-esquema] .x-window-dlg .x-panel-fbar .x-btn td { background-image: none !important; }
            html[data-dealer-tema-esquema] .barraTarefasJanela .x-panel-fbar .x-btn button,
            html[data-dealer-tema-esquema] .x-window-dlg .x-panel-fbar .x-btn button { padding: 0 10px !important; color: #222222 !important; }
            html[data-dealer-tema-esquema] .barraTarefasJanela .x-panel-fbar .x-btn-over,
            html[data-dealer-tema-esquema] .x-window-dlg .x-panel-fbar .x-btn-over { background-color: #d9d9d9 !important; border-color: #888888 !important; }
            html[data-dealer-tema-esquema] .barraTarefasJanela .x-panel-fbar .x-btn-click,
            html[data-dealer-tema-esquema] .x-window-dlg .x-panel-fbar .x-btn-click { background-color: #c8c8c8 !important; }
            html[data-dealer-tema-esquema] .barraTarefasJanela .x-panel-fbar .x-btn-focus,
            html[data-dealer-tema-esquema] .x-window-dlg .x-panel-fbar .x-btn-focus { border-color: #2f6fd0 !important; }
            html[data-dealer-tema-esquema] .barraTarefasJanela .x-panel-fbar .x-item-disabled,
            html[data-dealer-tema-esquema] .x-window-dlg .x-panel-fbar .x-item-disabled { opacity: .5; }
            html[data-dealer-tema-esquema] .x-tool.x-tool-dbt-inicio-over { color: #222222; }
            .x-tool.x-tool-dbt-inicio::before {
                content: '\\f015';
                font: normal normal normal 10px/15px FontAwesome;
            }
            body.dbt-tema-volks .x-tool.x-tool-dbt-inicio {
                background: none !important;
                width: auto !important;
                height: auto !important;
                color: inherit;
            }
            body.dbt-tema-volks .x-tool.x-tool-dbt-inicio::before {
                font: normal normal normal 14px/1 FontAwesome;
            }

            /* Ícones dos menus */
            .x-menu-item-icon.dbt-ico {
                top: 50% !important;
                margin-top: -8px;
                background-image: none !important;
                background-color: ${tema.corTexto} !important;
                -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
                -webkit-mask-position: center; mask-position: center;
                -webkit-mask-size: 14px 14px; mask-size: 14px 14px;
            }
            ${icones}

            /* Título do menu de contexto (o recuo é calculado para alinhar com o texto dos itens) */
            .barraTarefasMenuTitulo {
                display: block;
                padding: 4px 8px 4px 0;
                font-size: 10px;
                font-weight: bold;
                color: ${tema.corTexto};
                border-bottom: 1px solid ${tema.corPadrao};
                max-width: 260px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            /* Botões do Dealer/Fluxo: engrenagem (barra de status) e sino (barra do alto, ao lado de "Minimiza todas") */
            /* Compactos: sem a setinha de menu e sem margens, um colado no outro */
            .barraTarefasBotaoStatus { margin: 0; }
            #barraTarefasBotaoFluxos { margin-left: 2px; }
            .barraTarefasBotaoStatus .x-btn-text { padding: 0 3px !important; }
            .barraTarefasBotaoStatus em.x-btn-arrow { background: none !important; padding-right: 0 !important; }
            .barraTarefasBotaoStatus em.x-btn-arrow::after, .barraTarefasBotaoStatus em.x-btn-arrow::before { content: none !important; display: none !important; }
            .barraTarefasBotaoStatus .x-btn-ml, .barraTarefasBotaoStatus .x-btn-mr { width: 1px !important; }
            .barraTarefasBotaoStatus .dbtNumero { margin-left: 2px; }
            .barraTarefasBotaoStatus.dbt-novidade .x-btn-text,
            .barraTarefasBotaoStatus.dbt-novidade button { color: #c0392b !important; font-weight: bold; }

            /* Janelas de configurações e tutoriais */
            body.dbt-tema-volks .barraTarefasJanela .x-panel-fbar button,
            body.dbt-tema-volks .barraTarefasJanela .x-panel-fbar label { color: #000 !important; }
            body.dbt-tema-volks .barraTarefasJanela .x-panel-fbar button { font-weight: bold; }
            .barraTarefasConfig { font: normal 12px arial,tahoma,verdana,helvetica; color: #333; }
            .barraTarefasConfig fieldset { border: 1px solid #ccc; margin: 0 0 10px 0; padding: 6px 10px 8px; }
            .barraTarefasConfig legend { font-weight: bold; color: ${tema.corTexto}; padding: 0 4px; }
            .barraTarefasConfig table { border-collapse: collapse; width: 100%; }
            .barraTarefasConfig td { padding: 3px 4px; vertical-align: middle; }
            .barraTarefasConfig td:first-child { width: 60%; }
            .barraTarefasConfig input[type=number] { width: 60px; }
            .barraTarefasConfig input[type=text] { width: 150px; }
            .barraTarefasConfig input.dbtAtalho { cursor: pointer; background: #fafafa; }
            .barraTarefasConfig input.dbtAtalho.gravando { background: #fff7d6; border-color: #e0b400; }
            .barraTarefasConfig .dbtLimpar { cursor: pointer; color: #999; margin-left: 4px; }
            .barraTarefasConfig .dbtLimpar:hover { color: #c00; }
            .barraTarefasConfig .dbtDica { color: #777; font-size: 11px; margin-top: 4px; }
            .barraTarefasConfig .dbtBotao {
                font: inherit; padding: 3px 10px; cursor: pointer; margin: 2px 4px 2px 0;
                border: 1px solid ${tema.corAtivo}; background: ${tema.corPadrao}; color: ${tema.corTexto};
            }
            .barraTarefasConfig .dbtTestarSom { padding: 0 6px; margin: 0 0 0 6px; font-size: 11px; }
            .barraTarefasConfig .dbtAbas { display: flex; flex-wrap: wrap; gap: 2px; border-bottom: 1px solid ${tema.corAtivo}; margin-bottom: 10px; }
            .barraTarefasConfig .dbtAba {
                font: inherit; padding: 5px 11px; margin-bottom: -1px; cursor: pointer; border: 1px solid #ccc;
                border-bottom-color: ${tema.corAtivo}; border-radius: 3px 3px 0 0; background: ${tema.corPadrao}; color: ${tema.corTexto};
            }
            .barraTarefasConfig .dbtAba:hover { filter: brightness(.96); }
            .barraTarefasConfig .dbtAba.ativa { background: #fff; font-weight: bold; border-color: ${tema.corAtivo}; border-bottom-color: #fff; }
            .barraTarefasConfig .dbtAbaPainel { display: none; height: 390px; overflow-y: auto; }
            .barraTarefasConfig .dbtAbaPainel.ativa { display: block; }
            .barraTarefasConfig .dbtBuscaConfig { margin: 0 0 8px; }
            .barraTarefasConfig input.dbtCampoBuscaConfig { width: 100%; box-sizing: border-box; padding: 5px 8px; font: inherit;
                border: 1px solid #b5b8c8; border-radius: 4px; }
            .barraTarefasConfig .dbtPaineis { overflow-y: auto; }
            .barraTarefasConfig .dbtSemResultado { display: none; padding: 30px 0; text-align: center; color: #777; }
            .barraTarefasConfig.dbtBuscando .dbtAbas .dbtAba.ativa { background: ${tema.corPadrao}; font-weight: normal; border-color: #ccc; border-bottom-color: ${tema.corAtivo}; }
            .barraTarefasConfig.dbtBuscando .dbtAbaPainel { display: block; height: auto !important; overflow: visible; }
            .barraTarefasConfig.dbtBuscando .dbtAbaPainel::before {
                content: attr(data-titulo); display: block; margin: 4px 0 6px; padding-bottom: 3px; font-weight: bold;
                color: ${tema.corTexto}; border-bottom: 1px solid ${tema.corAtivo};
            }
            .barraTarefasConfig.dbtBuscando .dbtFora { display: none !important; }
            .barraTarefasConfig.dbtBuscando.dbtNada .dbtSemResultado { display: block; }
            ::highlight(dbt-busca-config) { background-color: #ffe58a; color: #000000; }
            .barraTarefasConfig select { font: inherit; max-width: 150px; }
            .barraTarefasConfig input[type=range] { width: 130px; vertical-align: middle; }
            .barraTarefasConfig .dbtVolumeValor { display: inline-block; min-width: 36px; }
            .barraTarefasConfig .dbtVolumeValor.dbtAlto { color: #c0392b; font-weight: bold; }
            .barraTarefasConfig .dbtAvisoAlfa {
                margin: 0 0 10px; padding: 6px 8px; border-left: 3px solid #d4880f; background: #fff4e0; color: #6b4100;
            }
            .barraTarefasConfig select.dbtSelectTema { max-width: 230px; }
            .barraTarefasConfig select.dbtSelectAparencia { max-width: 230px; }
            .barraTarefasConfig .dbtAceite { display: block; margin-top: 6px; font-weight: bold; cursor: pointer; }
            .barraTarefasTutorial .dbtAceiteTelemetria { display: block; margin: 10px 0 4px; font-weight: bold; cursor: pointer; }
            .barraTarefasTutorial .dbtAceiteTelemetria input { vertical-align: -2px; margin: 0 5px 0 0; }
            .barraTarefasConfig .dbtSituacaoTelemetria:empty { display: none; }
            .barraTarefasConfig .dbtTextoPrivacidade p { margin: 0 0 8px; line-height: 1.45; }
            .barraTarefasConfig .dbtSobre { padding: 4px 2px 6px; }
            .barraTarefasConfig .dbtSobre p, .barraTarefasConfig .dbtDoacoes p { margin: 0 0 8px; line-height: 1.45; }
            .barraTarefasConfig .dbtSobreNome { font-size: 18px; font-weight: bold; color: ${tema.corTexto}; }
            .barraTarefasConfig .dbtSobreVersoes { color: #777; margin: 2px 0 10px; }
            .barraTarefasConfig .dbtNovidades { margin: 0 0 10px; }
            .barraTarefasConfig .dbtNovidade { margin: 0 0 6px; }
            .barraTarefasConfig .dbtNovidade summary { cursor: pointer; font-weight: bold; color: ${tema.corTexto}; padding: 2px 0; }
            .barraTarefasConfig .dbtNovidade ul { margin: 4px 0 6px 18px; padding: 0; }
            .barraTarefasConfig .dbtNovidade li { margin: 0 0 3px; line-height: 1.4; }
            .barraTarefasConfig .dbtCentro { text-align: center; }
            .barraTarefasConfig .dbtAbaIco {
                display: inline-block; width: 14px; height: 14px; margin: 0 5px 0 0; vertical-align: -3px;
                background-color: ${tema.corTexto};
                -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
                -webkit-mask-position: center; mask-position: center;
                -webkit-mask-size: 14px 14px; mask-size: 14px 14px;
            }
            .barraTarefasConfig fieldset.dbtApagado > :not(legend) { opacity: .5; }
            .barraTarefasConfig .dbtPixQr { display: block; margin: 0 auto 12px; image-rendering: pixelated;
                border: 1px solid #dddddd; border-radius: 6px; background: #ffffff; }
            .barraTarefasConfig .dbtPixCopia { display: flex; gap: 6px; justify-content: center; margin: 0 auto 10px; max-width: 560px; }
            .barraTarefasConfig .dbtPixCopia input.dbtPixCodigo { flex: 1; width: auto; font: 11px monospace; }
            .barraTarefasConfig .dbtSituacaoTelemetria { color: #a35a00; font-weight: bold; margin: 2px 0 6px; }
            .barraTarefasConfig .dbtAceite input { vertical-align: -2px; margin: 0 5px 0 0; }
            .barraTarefasConfig fieldset[disabled] table, .barraTarefasConfig fieldset[disabled] .dbtDica,
            .barraTarefasConfig fieldset[disabled] .dbtBotao, .barraTarefasConfig fieldset[disabled] legend { opacity: .45; }
            .barraTarefasConfig fieldset[disabled] .dbtAvisoDepuracao { opacity: .45; }
            .barraTarefasConfig tr:has(input:disabled) { opacity: .45; }
            .barraTarefasConfig .dbtAvisoDepuracao {
                margin: 0 0 6px; padding: 6px 8px; border-left: 3px solid #c0392b; background: #fbe9ea; color: #8a1f17; font-size: 11px;
            }
            .dbtMenuGrupo { font-weight: bold; font-size: 11px; color: #777777; padding: 3px 4px 1px 27px !important; }
            .barraTarefasConfig .dbtSemIcone { width: 100%; height: 260px; box-sizing: border-box; font: 11px/1.4 monospace; }
            .barraTarefasConfig .dbtAvisoVolume {
                margin-top: 6px; padding: 5px 8px; border-left: 3px solid #c0392b; background: #fbe9ea; color: #8a1f17; font-size: 11px;
            }
            .barraTarefasConfig .dbtBotao:hover { background: ${tema.corAtivo}; color: ${tema.corTextoAtivo}; }
            .barraTarefasConfig .dbtListaFluxos {
                height: 220px; overflow: auto; border: 1px solid #ccc; padding: 2px 4px; margin-top: 6px; background: #fff;
            }
            .barraTarefasConfig .dbtListaFluxos label { display: block; padding: 2px 0; white-space: nowrap; cursor: pointer; }
            .barraTarefasConfig .dbtListaFluxos label:hover { background: ${tema.corPadrao}; }
            .barraTarefasConfig .dbtCodigo { color: #999; font-size: 11px; }
            .barraTarefasConfig .dbtPendente { color: ${tema.corTexto}; font-weight: bold; }
            .barraTarefasConfig .dbtFiltro { width: 260px !important; }
            .barraTarefasConfig .dbtPersonalizados div { padding: 2px 0; }
            .barraTarefasTutorial { font: normal 12px/1.5 arial,tahoma,verdana,helvetica; color: #333; }
            .barraTarefasTutorial h3 { font-size: 13px; color: ${tema.corTexto}; margin: 10px 0 4px; }
            .barraTarefasTutorial h3:first-child { margin-top: 0; }
            .barraTarefasTutorial ul { margin: 0 0 0 18px; padding: 0; list-style: disc; }
            .barraTarefasTutorial li { margin: 2px 0; }
            .barraTarefasTutorial .dbtAviso {
                background: #fff7d6; border: 1px solid #e0b400; padding: 8px 10px; margin-bottom: 10px;
            }
            .barraTarefasTutorial .dbtAviso.dbtAvisoLocal { background: #e8f4ec; border-color: #5aa66a; }

            /* Configurações abertas: a barra de status fica acima do escurecido da janela modal (para ver o estilo e a altura
               na hora), mas só os botões das janelas do Fluxo respondem ao mouse */
            .dbtBarraSobreMascara { z-index: 30000 !important; pointer-events: none; }
            .dbtBarraSobreMascara .dbtBotaoJanelaFluxo { pointer-events: auto; }
            .dbtBotaoJanelaFluxo i.fa { margin-right: 2px; }

            /* Seletor de tema com amostras (aba Tema e configuração inicial); as cores das amostras ficam em #dbt-paletas-css */
            .dbtSeletorTema { margin: 2px 0 6px; }
            .dbtModosTema { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; max-width: 480px; }
            .dbtModoTema, .dbtChipTema { font: 11px arial, tahoma, verdana, sans-serif; color: #333; background: #fff;
                border: 2px solid #d0d0d0; border-radius: 6px; padding: 4px; cursor: pointer; text-align: center; min-width: 0; }
            .dbtModoTema:hover:not(:disabled), .dbtChipTema:hover:not(:disabled) { border-color: #8aa9d6; }
            .dbtModoTema.sel, .dbtChipTema.sel { border-color: #2f6fd0; box-shadow: 0 0 0 2px rgba(47,111,208,.25); font-weight: bold; }
            .dbtModoTema.sel .dbtNomeTema:after, .dbtChipTema.sel .dbtNomeTema:after { content: " \\2713"; color: #2f6fd0; }
            .dbtModoTema:disabled, .dbtChipTema:disabled { cursor: default; opacity: .55; }
            .dbtNomeTema { display: block; line-height: 1.25; overflow: hidden; text-overflow: ellipsis; }
            .dbtTituloLista { font-weight: bold; margin: 10px 0 5px; }
            .dbtTituloLista span { font-weight: normal; color: #777; }
            .dbtChipsTema { display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 6px; }
            .dbtChipTema .dbtMiniTema { margin-bottom: 3px; }
            .dbtChipsTema.dbtChipsEspeciais { display: flex; flex-wrap: wrap; align-items: center; margin-top: 8px; }
            .dbtChipsEspeciais .dbtChipTema { width: 124px; }
            .dbtRotuloEspeciais { font-weight: bold; margin-right: 4px; }
            .barraTarefasConfig table.dbtTemaAutoListas { width: auto; }
            .dbtTemaAutoListas td { padding: 3px 8px 3px 0; vertical-align: middle; }
            .dbtTemaAutoListas td:first-child { font-weight: bold; white-space: nowrap; }
            .dbtTemaAutoListas .dbtMiniTema { display: inline-block; width: 44px; height: 24px; vertical-align: middle; margin-right: 6px; }
            .dbtNotaLocal { margin: 10px 0 8px; padding: 7px 10px; background: #e8f4ec; border: 1px solid #b9dcc2; border-left-width: 4px;
                border-radius: 3px; color: #2c5e33; line-height: 1.4; }

            /* Configuração inicial */
            .dbtAssistente h2 { font-size: 16px; margin: 0 0 6px; color: ${tema.corTexto}; }
            .dbtAssistente h3 { font-size: 12.5px; margin: 14px 0 5px; }
            .dbtAssistente p { margin: 0 0 8px; }
            .dbtAssistente .dbtSub { color: #666; margin: 0 0 12px; }
            .dbtAssistente .dbtCinza { color: #777; }
            .dbtAssistente .dbtPequeno { font-size: 11px; }
            .dbtNovidade20 { margin: 0 0 12px; padding: 8px 10px; border: 1px solid #9cc0ee; border-left: 4px solid #2f6fd0;
                background: #eef4fc; border-radius: 3px; line-height: 1.4; }
            .dbtSeg { display: inline-flex; flex-wrap: wrap; border: 1px solid #9d9d9d; border-radius: 4px; overflow: hidden; }
            .dbtSeg label { margin: 0; cursor: pointer; position: relative; }
            .dbtSeg input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
            .dbtSeg span { display: block; padding: 4px 12px; border-right: 1px solid #c4c4c4; background: #f4f4f4; font-size: 11px; }
            .dbtSeg label:last-child span { border-right: 0; }
            .dbtSeg input:checked + span { background: #2f6fd0; color: #fff; font-weight: bold; }
            .dbtSeg input:checked + span:before { content: "\\2713  "; }
            .dbtSeg input:focus-visible + span { outline: 2px solid #2f6fd0; outline-offset: -3px; }
            .dbtOpcaoAssistente { display: flex; align-items: flex-start; gap: 12px; padding: 9px 0; border-bottom: 1px solid #eee; }
            .dbtOpcaoTexto { flex: 1; min-width: 0; }
            .dbtOpcaoTexto > label { display: block; cursor: pointer; }
            .dbtOpcaoTexto > label > b { display: block; color: ${tema.corTexto}; }
            .dbtOpcaoTexto > label > span { color: #666; }
            input.dbtChave, .dbtModerno td:last-child > input[type=checkbox] { -webkit-appearance: none; appearance: none; flex: none; width: 34px; height: 18px; margin: 2px 0 0;
                border-radius: 9px; background: #bdbdbd; position: relative; cursor: pointer; transition: background .15s; }
            input.dbtChave:before, .dbtModerno td:last-child > input[type=checkbox]:before { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%;
                background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.35); transition: left .15s; }
            input.dbtChave:checked, .dbtModerno td:last-child > input[type=checkbox]:checked { background: #2f6fd0; }
            input.dbtChave:checked:before, .dbtModerno td:last-child > input[type=checkbox]:checked:before { left: 18px; }
            input.dbtChave:checked:after, .dbtModerno td:last-child > input[type=checkbox]:checked:after { content: "\\2713"; position: absolute; left: 5px; top: 0; color: #fff; font: bold 11px/18px arial; }
            input.dbtChave:focus-visible, .dbtModerno td:last-child > input[type=checkbox]:focus-visible { outline: 2px solid #2f6fd0; outline-offset: 2px; }
            .dbtCaixaAssistente { display: flex; gap: 7px; align-items: flex-start; margin: 6px 0; cursor: pointer; }
            .dbtCaixaAssistente input { margin: 2px 0 0; flex: none; }
            .dbtCaixaAssistente small { display: block; color: #666; font-size: 11px; margin-top: 1px; }
            .dbtSubOpcoes { display: block; margin-top: 4px; }
            .dbtSubOpcoes.dbtApagado { opacity: .45; }
            .dbtSoComTema { margin: 0 0 6px; padding: 8px 10px; background: #f4f7fb; border: 1px solid #d6e2f1; border-radius: 4px; }
            .barraTarefasConfig .dbtSoComTema .dbtAvisoAlfa { border: 0; background: none; padding: 0; margin: 0 0 4px; }
            .dbtEstilosBarra { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 8px; }
            .dbtEstiloBarra { display: block; cursor: pointer; border: 2px solid #d4d4d4; border-radius: 6px; padding: 5px; text-align: center; position: relative; }
            .dbtEstiloBarra input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
            .dbtEstiloBarra:has(input:checked) { border-color: #2f6fd0; box-shadow: 0 0 0 2px rgba(47,111,208,.25); font-weight: bold; }
            .dbtEstiloBarra:has(input:checked) .dbtNomeEstilo:after { content: " \\2713"; color: #2f6fd0; }
            .dbtEstiloBarra:has(input:focus-visible) { outline: 2px solid #2f6fd0; outline-offset: 1px; }
            /* A prévia usa o CSS de verdade da barra (formas, alturas, recortes) e é só reduzida por inteiro */
            .dbtEstiloBarra .dbtPreviaFundo { display: block; margin: 0 0 5px; padding: 5px 4px 3px; overflow: hidden; zoom: .8; border-radius: 3px; }
            .dbtEstiloBarra .dbtPreviaBarra { pointer-events: none; overflow: hidden; }
            .dbtAtalhosAssistente { display: grid; grid-template-columns: max-content 1fr; gap: 5px 14px; align-items: center;
                margin: 0 0 10px; }
            .dbtAtalhoTecla { display: flex; align-items: center; gap: 3px; white-space: nowrap; }
            .dbtAtalhoTecla span { color: #777; }
            .dbtAtalhoTecla kbd, .dbtAssistente kbd { display: inline-block; min-width: 16px; padding: 1px 6px; text-align: center;
                font: 11px/16px arial, tahoma, sans-serif; color: #333; background: #f7f7f7; border: 1px solid #aaa;
                border-bottom-width: 2px; border-radius: 3px; }
            .dbtAtalhoTexto { line-height: 1.35; }
            .dbtDicaEngrenagem { padding: 7px 10px; background: #f4f4f4; border-radius: 4px; }
            .dbtPassosAssistente { display: flex; align-items: center; gap: 5px; font: 11px arial, tahoma, sans-serif; color: #777; }
            .dbtPassosAssistente i { display: inline-block; width: 20px; height: 4px; border-radius: 2px; background: #d0d0d0; }
            .dbtPassosAssistente i.feito { background: #2f6fd0; height: 6px; }
            .dbtPassosAssistente span { margin-left: 6px; }

            /* [?] com animação ao lado de algumas opções */
            .dbtAjuda { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; margin: 0 0 0 6px;
                padding: 0; border: 1px solid #8aa9d6; border-radius: 50%; background: #eef4fc; color: #2f6fd0;
                font: bold 11px/1 arial, sans-serif; cursor: help; vertical-align: 1px; }
            .dbtAjuda:hover, .dbtAjuda:focus-visible, .dbtAjuda.aberta { background: #2f6fd0; border-color: #2f6fd0; color: #ffffff; outline: none; }
            #dbtAjudaPop { position: fixed; z-index: 40000; max-width: min(460px, calc(100vw - 16px)); box-sizing: border-box; padding: 8px;
                background: #ffffff; color: #333333; border: 1px solid #9aa4b2; border-radius: 6px; box-shadow: 0 8px 24px rgba(0,0,0,.25);
                font: 12px/1.4 arial, tahoma, sans-serif; }
            #dbtAjudaPop > b { display: block; font-size: 13px; margin: 0 0 3px; }
            #dbtAjudaPop p { margin: 0 0 8px; line-height: 1.45; }
            #dbtAjudaPop img { display: block; max-width: 100%; max-height: 50vh; width: auto; height: auto; border: 1px solid #e0e3e7; border-radius: 4px; }
            #dbtAjudaPop .dbtAjudaCarregando { padding: 18px 0; text-align: center; color: #777777; font-size: 11px; }

            /* Configurações com o visual da configuração inicial: cartões, linhas separadas, campos arredondados, chaves no
               lugar das caixas de liga/desliga e abas sublinhadas (forma, não só cor, marca a aba ativa) */
            .barraTarefasConfig.dbtModerno fieldset { border: 1px solid #e0e3e7; border-radius: 6px; padding: 6px 14px 8px; margin: 0 0 12px; }
            .barraTarefasConfig.dbtModerno legend { font-size: 13px; padding: 0 6px; margin-left: -6px; }
            .barraTarefasConfig.dbtModerno td { padding: 6px 4px; border-bottom: 1px solid #f0f1f3; }
            .barraTarefasConfig.dbtModerno tr:last-child > td { border-bottom: 0; }
            .barraTarefasConfig.dbtModerno td:first-child { width: auto; line-height: 1.35; }
            .barraTarefasConfig.dbtModerno td:last-child:not(:first-child) { text-align: right; white-space: nowrap; }
            .barraTarefasConfig.dbtModerno table.dbtTemaAutoListas td { border-bottom: 0; text-align: left; }
            .barraTarefasConfig.dbtModerno input[type=number], .barraTarefasConfig.dbtModerno input[type=text],
            .barraTarefasConfig.dbtModerno select { font: inherit; height: 26px; box-sizing: border-box; padding: 2px 6px;
                border: 1px solid #c4c8cf; border-radius: 4px; background-color: #fff; color: #333; vertical-align: middle; }
            .barraTarefasConfig.dbtModerno input[type=number] { width: 70px; }
            .barraTarefasConfig.dbtModerno input:focus-visible, .barraTarefasConfig.dbtModerno select:focus-visible {
                outline: 2px solid #2f6fd0; outline-offset: 0; border-color: #2f6fd0; }
            .barraTarefasConfig.dbtModerno input.dbtCampoBuscaConfig { border-radius: 16px; padding: 6px 12px; border-color: #c4c8cf; }
            .barraTarefasConfig.dbtModerno .dbtAbas { gap: 2px; border-bottom: 1px solid #e0e3e7; margin-bottom: 12px; }
            .barraTarefasConfig.dbtModerno .dbtAba { border: 0; border-bottom: 3px solid transparent; border-radius: 4px 4px 0 0;
                background: none; padding: 6px 10px 5px; margin-bottom: -1px; }
            .barraTarefasConfig.dbtModerno .dbtAba:hover { background: #f1f3f6; filter: none; }
            .barraTarefasConfig.dbtModerno .dbtAba.ativa { background: none; border-bottom: 3px solid #2f6fd0; font-weight: bold; }
            .barraTarefasConfig.dbtModerno.dbtBuscando .dbtAbas .dbtAba.ativa { border-bottom-color: transparent; font-weight: normal; }
            .barraTarefasConfig.dbtModerno .dbtBotao { border: 1px solid #b9bec6; border-radius: 4px; padding: 4px 12px; background: #f6f7f9; color: #333; }
            .barraTarefasConfig.dbtModerno .dbtBotao:hover { background: #e8ebef; color: #222; }
            .barraTarefasConfig.dbtModerno .dbtAvisoAlfa, .barraTarefasConfig.dbtModerno .dbtAvisoDepuracao,
            .barraTarefasConfig.dbtModerno .dbtAvisoVolume { border-left-width: 4px; border-radius: 0 4px 4px 0; padding: 8px 10px; }
            .barraTarefasConfig.dbtModerno .dbtListaFluxos { border-color: #e0e3e7; border-radius: 4px; }
            .barraTarefasConfig.dbtModerno .dbtPreviaFundo { border-color: #e0e3e7; border-radius: 4px; }
            .barraTarefasConfig.dbtModerno .dbtDica { margin-top: 6px; line-height: 1.4; }
            .barraTarefasTutorial kbd {
                border: 1px solid #bbb; border-bottom-width: 2px; border-radius: 3px; padding: 0 4px;
                background: #f7f7f7; font: 11px arial;
            }
            .barraTarefasTutorial i.fa { color: ${tema.corTexto}; }

            /* Busca no menu: lupa na barra de status / no alto (compactas, como a engrenagem) e o painel de resultados */
            .dbtBuscaMenuStatus { margin-right: 4px; }
            .dbtBuscaMenuAlto { margin: 0 4px 0 6px; }
            .dbtBuscaMenuAlto .x-btn-text { font-size: 14px !important; padding: 0 6px !important; }
            #dbtBuscaMenu {
                position: fixed; z-index: 14500;          /* acima das janelas, abaixo dos menus do ExtJS (15000) */
                display: flex; flex-direction: column; max-height: min(70vh, 560px); box-sizing: border-box;
                background-color: #ffffff; color: #1f2328; border: 1px solid #8a9bb0; border-radius: 6px;
                box-shadow: 0 10px 30px rgba(0,0,0,.25); font: 12px/1.35 Tahoma, "Segoe UI", Arial, sans-serif; overflow: hidden;
            }
            #dbtBuscaMenu input {
                flex: none; margin: 8px; padding: 6px 9px; border: 1px solid #8a9bb0; border-radius: 4px;
                background-color: #ffffff; color: #1f2328; font: 13px Tahoma, "Segoe UI", Arial, sans-serif; outline: none;
            }
            #dbtBuscaMenu input:focus { border-color: #3b73b9; box-shadow: 0 0 0 2px rgba(59,115,185,.25); }
            #dbtBuscaMenu ul { flex: 1 1 auto; min-height: 0; margin: 0; padding: 0 0 4px; list-style: none; overflow-y: auto; }
            #dbtBuscaMenu li.dbtBuscaMenuItem { padding: 5px 12px; cursor: pointer; border-left: 3px solid transparent; }
            #dbtBuscaMenu li.dbtBuscaMenuItem.dbtMarcado { background-color: #e5eef9; border-left-color: #3b73b9; }
            #dbtBuscaMenu .dbtBuscaMenuNome { font-size: 13px; color: #1f2328; }
            #dbtBuscaMenu .dbtBuscaMenuCaminho { margin-top: 1px; font-size: 11px; color: #57606a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            #dbtBuscaMenu .dbtBuscaMenuCaminho b { color: #1f2328; }
            #dbtBuscaMenu mark { padding: 0; border-radius: 2px; background-color: #ffe58a; color: inherit; }
            #dbtBuscaMenu li.dbtBuscaMenuTitulo { padding: 4px 12px 2px; font-size: 11px; font-weight: bold; color: #57606a; }
            #dbtBuscaMenu li.dbtBuscaMenuVazio { padding: 10px 12px; color: #57606a; font-style: italic; }
            #dbtBuscaMenu .dbtBuscaMenuRodape { flex: none; padding: 4px 12px; border-top: 1px solid #d0d7de; background-color: #f6f8fa; color: #57606a; font-size: 11px; }

            /* Avisos de novos fluxos */
            /* No canto superior direito, abaixo da barra do alto e do título das janelas (perto do sino) */
            #barraTarefasNotificacoes {
                position: fixed; right: 0; z-index: 14000;  /* acima das janelas, abaixo dos menus do ExtJS (15000) */
                display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
                pointer-events: none;
            }
            .barraTarefasNotificacao {
                pointer-events: auto;
                width: 340px; box-sizing: border-box;
                background: #fff; color: #333;
                border: 1px solid #aaa; border-right: none; border-left: 5px solid ${tema.corAtivo};
                box-shadow: 0 6px 16px rgba(0,0,0,0.2);
                padding: 10px 14px 12px; cursor: pointer;
                font: normal 12px/1.45 arial,tahoma,verdana,helvetica;
                transform: translateX(105%); opacity: 0;
                transition: transform 0.4s ease, opacity 0.3s ease;
            }
            .barraTarefasNotificacao.visivel { transform: translateX(0); opacity: 1; }
            .barraTarefasNotificacao .dbtCabecalho { display: flex; align-items: center; margin-bottom: 4px; }
            .barraTarefasNotificacao strong { flex: 1; font-size: 14px; color: ${tema.corTexto}; }
            .barraTarefasNotificacao .dbtTempo { color: #999; font-size: 11px; margin-left: 8px; white-space: nowrap; }
            .barraTarefasNotificacao .dbtTempo .fa { font-size: 9px; }
            .barraTarefasNotificacao .dbtFechar {
                margin: -4px -8px -4px 2px; padding: 2px 6px; font-size: 14px; line-height: 1;
                color: #888; border-radius: 3px;
            }
            .barraTarefasNotificacao .dbtFechar:hover { color: #fff; background: #c0392b; }
            .barraTarefasNotificacao .dbtLinhas { max-height: 220px; overflow: hidden; }
            /* Só o texto é clicável: clicar no espaço em branco ao lado fecha o aviso */
            .barraTarefasNotificacao .dbtLinhaFluxo:hover { text-decoration: underline; color: ${tema.corTexto}; }
            .barraTarefasNotificacao .dbtAcoes { margin-top: 6px; font-size: 11px; }
            .barraTarefasNotificacao .dbtAcoes a { color: ${tema.corTexto}; text-decoration: underline; cursor: pointer; }
        `;
    }

    function aplicarEstilos() {
        temaAtual = detectarTema();
        document.body.classList.toggle('dbt-tema-volks', temaEhVolks());
        if (!elementoEstilo) {
            elementoEstilo = document.createElement('style');
            elementoEstilo.id = 'barraDeTarefasEstilos';
            document.head.appendChild(elementoEstilo);
        }
        elementoEstilo.textContent = gerarEstilos(temaAtual);
        estiloEspeciais(document);
    }

