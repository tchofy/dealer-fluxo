    // ---------------------------------------------------------------------------------------------
    // Ações sobre as janelas (sempre usando as funções do próprio portal)
    // ---------------------------------------------------------------------------------------------

    function estaMinimizada(janela) {
        return !!janela.minimized || !janela.isVisible();
    }

    function obterIframe(janela) {
        return janela.el && janela.el.dom.querySelector('iframe');
    }

    // Coloca o foco dentro da tela, para poder digitar logo depois de trocar de janela
    function focarConteudo(janela) {
        setTimeout(() => {
            const iframe = obterIframe(janela);
            try {
                if (iframe && !estaMinimizada(janela)) iframe.contentWindow.focus();
            } catch (e) { /* iframe de outro domínio */ }
        }, 50);
    }

    // Restaura usando o mesmo item do menu "Minimizadas (x)", para o contador do portal continuar certo
    function restaurarJanela(janela) {
        const menu = oW5Portal.statusbar && oW5Portal.statusbar.minimizedWindows;
        const item = menu && menu.items && menu.items.find(i => i.referer === janela.id && !i.hidden);
        if (item && item.handler) {
            item.handler.call(item, item);
        } else {
            janela.minimized = false;
            janela.show();
        }
        janela.toFront();
    }

    function minimizarJanela(janela) {
        if (!estaMinimizada(janela)) oW5Portal.minimizeWindow(janela);
    }

    function focarJanela(janela) {
        if (estaMinimizada(janela)) {
            restaurarJanela(janela);
        } else {
            janela.toFront();
        }
        focarConteudo(janela);
    }

    function janelaAtiva() {
        const ativa = Ext.WindowMgr.getActive();
        return ativa && registro.has(ativa.id) && !estaMinimizada(ativa) ? ativa : null;
    }

    // Endereço da tela dentro do portal, ex.: "../wp_pessoaconsulta.aspx"
    function urlDaTela(janela) {
        const qs = (oW5Portal.config.common.urlQueryStringName || 'url') + '=';
        const pos = janela.url ? janela.url.indexOf(qs) : -1;
        return pos < 0 ? null : janela.url.substring(pos + qs.length);
    }

    function dadosDaJanela(janela) {
        const restaurado = janela.maximized && janela.restoreSize;
        return {
            url: urlDaTela(janela),
            title: janela.title,
            width: restaurado ? janela.restoreSize.width : janela.getWidth(),
            height: restaurado ? janela.restoreSize.height : janela.getHeight(),
            maximized: !!janela.maximized
        };
    }

    // Abre uma tela numa janela nova do portal.
    // O createWindow do portal se recusa a abrir uma tela que já está aberta (ele só traz a existente pra
    // frente). Por isso escondemos a lista de janelas dele durante a chamada e juntamos de volta depois.
    function abrirTela(dados) {
        if (!dados.url) {
            console.error(`[${NOME_SCRIPT}] Não foi possível descobrir a URL da janela`, dados);
            return;
        }
        const janelasExistentes = oW5Portal.windows;
        oW5Portal.windows = [];
        try {
            oW5Portal.createWindow({ windows: [dados] });
        } finally {
            oW5Portal.windows = janelasExistentes.concat(oW5Portal.windows);
        }
    }

    function duplicarJanela(janela) {
        if (janela.__dnfDocumento) {
            abrirJanelaDocumento(`${janela.title}${config.sufixoCopia || ''}`, janela.__dnfDocumento.url, 1);
            return;
        }
        const dados = dadosDaJanela(janela);
        dados.title = `${janela.title}${config.sufixoCopia || ''}`;
        abrirTela(dados);
    }

    function reabrirFechada(indice = 0) {
        const [dados] = fechadas.splice(indice, 1);
        if (dados && dados.documento) abrirJanelaDocumento(dados.title, dados.documento.url);
        else if (dados) abrirTela(dados);
    }

    function fecharJanela(janela) {
        janela.close();
    }

    // Volta o iframe da janela para a tela que foi aberta pelo menu. Ex.: em Cadastro > Pessoas, depois de
    // clicar em "Modifica" o iframe está em wp_pessoa.aspx; isto volta para wp_pessoaconsulta.aspx.
    function irParaInicio(janela) {
        const iframe = obterIframe(janela);
        if (!iframe) return;
        const inicio = iframe.src;  // atributo src resolvido; não muda quando a tela navega
        try {
            iframe.contentWindow.location.replace(inicio);
        } catch (e) {
            iframe.src = inicio;
        }
        focarConteudo(janela);
    }

    // Mostra a tela inicial (Caixa de Entrada), que fica atrás das janelas
    function mostrarCaixaDeEntrada() {
        oW5Portal.minimizeAllWindows();
    }

    // Janelas na ordem em que aparecem na barra (respeita a ordem arrastada pelo usuário)
    function janelasNaOrdemDaBarra() {
        return [...containerBotoes.children]
            .map(b => registro.get(b.dataset.windowId))
            .filter(Boolean)
            .map(info => info.janela);
    }

    function irParaVizinha(direcao) {
        const lista = janelasNaOrdemDaBarra();
        if (!lista.length) return;
        const atual = lista.indexOf(janelaAtiva());
        let indice;
        if (atual < 0) {
            indice = direcao > 0 ? 0 : lista.length - 1;
        } else {
            indice = (atual + direcao + lista.length) % lista.length;
        }
        focarJanela(lista[indice]);
    }

    function irParaNumero(numero) {
        const janela = janelasNaOrdemDaBarra()[numero - 1];
        if (janela) focarJanela(janela);
    }

