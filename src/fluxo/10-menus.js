    // ---------------------------------------------------------------------------------------------
    // Menus (menus do próprio ExtJS, com o visual do tema do portal)
    // ---------------------------------------------------------------------------------------------

    function item(texto, icone, handler, extra = {}) {
        return { text: texto, iconCls: `dbt-ico dbt-ico-${icone}`, handler, ...extra };
    }

    function itensReabrir() {
        if (!fechadas.length) {
            return [item('Reabrir janela fechada', 'reabrir', null, { disabled: true })];
        }
        return [item('Reabrir janela fechada', 'reabrir', null, {
            menu: {
                items: fechadas.map((dados, i) => ({
                    text: Ext.util.Format.htmlEncode(dados.title || dados.url) +
                          (i === 0 && config.atalhos.reabrir ? `&nbsp;&nbsp;<span style="color:#999">${nomeAtalho(config.atalhos.reabrir)}</span>` : ''),
                    handler: () => reabrirFechada(i)
                }))
            }
        })];
    }

    function itensGerais() {
        return [
            item('Configurações...', 'configuracoes', () => abrirConfiguracoes()),
            ...itemMenuTema(),
            ...itemMenuFonte(),
            item('Notificação de fluxos...', 'sino', abrirConfigFluxos),
            item('Configuração inicial...', 'assistente', abrirConfigInicial),
            item('Ajuda e aviso', 'ajuda', () => mostrarBoasVindas(true))
        ];
    }

    // Alinha o título do menu com o texto dos itens (o recuo muda de tema para tema)
    function alinharTituloMenu(menu) {
        const titulo = menu.getEl().dom.querySelector('.barraTarefasMenuTitulo');
        const texto = menu.getEl().dom.querySelector('.x-menu-item-text');
        if (!titulo || !texto) return;
        titulo.style.paddingLeft = '0px';
        const recuo = texto.getBoundingClientRect().left - titulo.getBoundingClientRect().left;
        titulo.style.paddingLeft = `${Math.max(0, Math.round(recuo))}px`;
    }

    function mostrarMenu(evento, itens) {
        if (menuContexto) menuContexto.destroy();
        menuContexto = new Ext.menu.Menu({ items: itens });

        // Mostra acima do cursor (a barra fica no rodapé); o ExtJS corrige se não couber na tela
        menuContexto.render(Ext.getBody());
        const altura = menuContexto.getEl().getHeight();
        menuContexto.showAt(menuContexto.getEl().adjustForConstraints([evento.clientX, evento.clientY - altura]));
        alinharTituloMenu(menuContexto);
    }

    function exibirMenuJanela(evento, janela) {
        const titulo = Ext.util.Format.htmlEncode(janela.title || 'Sem título');
        mostrarMenu(evento, [
            `<span class="barraTarefasMenuTitulo">${titulo}</span>`,
            estaMinimizada(janela) ?
                item('Restaurar', 'restaurar', () => focarJanela(janela)) :
                item('Minimizar', 'minimizar', () => minimizarJanela(janela)),
            item('Voltar para o início', 'inicio', () => irParaInicio(janela)),
            item('Duplicar', 'duplicar', () => duplicarJanela(janela)),
            '-',
            item('Fechar', 'fechar', () => fecharJanela(janela)),
            '-',
            ...itensReabrir(),
            item('Configurações...', 'configuracoes', () => abrirConfiguracoes())
        ]);
    }

    function exibirMenuBarra(evento) {
        mostrarMenu(evento, [...itensReabrir(), '-', ...itensGerais()]);
    }

    // Botões do Dealer/Fluxo (ficam visíveis mesmo sem janelas abertas): a engrenagem na barra de status e o
    // sino na barra do alto, logo à direita do botão "Minimiza todas janelas"
    let botaoFluxos = null;

    function posicaoDoSino() {
        const barra = oW5Portal.toolbar;
        if (!barra || !barra.items) return null;
        const indice = barra.items.findIndexBy(i => (i.initialConfig && i.initialConfig.cls === 'minimizeAll') ||
                                                    i.tooltip === 'Minimiza todas janelas');
        return indice >= 0 ? { barra, indice: indice + 1 } : null;
    }

    function adicionarBotoesStatusbar() {
        const barra = oW5Portal.statusbar;
        const indiceMinimizadas = barra.items.findIndex('id', 'W5-minimized-menu');
        const posicao = indiceMinimizadas >= 0 ? indiceMinimizadas + 1 : barra.items.length;

        const menuGeral = new Ext.menu.Menu({
            listeners: {
                beforeshow: (m) => {
                    m.removeAll();
                    m.add(...itensReabrir(), '-', ...itensGerais());
                }
            }
        });

        // A dica do sino (lista dos fluxos) abriria por cima do próprio menu, que desce logo abaixo dele:
        // fica desligada enquanto o menu está aberto
        const dicas = () => (Ext.QuickTips && Ext.QuickTips.getQuickTip && Ext.QuickTips.getQuickTip()) || null;
        const menuFluxos = new Ext.menu.Menu({
            listeners: {
                beforeshow: (m) => preencherMenuFluxos(m),
                show: () => { const q = dicas(); if (q) { q.hide(); q.disable(); } },
                hide: () => { const q = dicas(); if (q) q.enable(); }
            }
        });

        const sino = {
            id: 'barraTarefasBotaoFluxos',
            cls: 'barraTarefasBotaoStatus',
            text: '<i class="fa fa-bell"></i>',
            tooltip: 'Fluxos pendentes',
            hidden: !config.fluxos.ativo,
            menu: menuFluxos
        };
        const engrenagem = {
            id: 'barraTarefasBotaoStatus',
            cls: 'barraTarefasBotaoStatus',
            text: '<i class="fa fa-cog"></i>',
            tooltip: `${NOME_EXIBICAO}: reabrir janelas fechadas e configurações`,
            menu: menuGeral
        };
        const noAlto = posicaoDoSino();
        if (noAlto) {
            noAlto.barra.insertButton(noAlto.indice, sino);
            noAlto.barra.doLayout();
            barra.insertButton(posicao, engrenagem);
        } else {
            // Barra do alto diferente do esperado: os dois ficam juntos na barra de status
            barra.insertButton(posicao, [sino, engrenagem]);
        }
        barra.doLayout();
        botaoFluxos = Ext.getCmp('barraTarefasBotaoFluxos');
    }

