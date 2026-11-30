    // ---------------------------------------------------------------------------------------------
    // Instrumentação dos iframes (atalhos, fechar menus e indicador de carregamento)
    // ---------------------------------------------------------------------------------------------

    function idJanelaDoElemento(elemento) {
        const el = elemento.closest && elemento.closest('.x-window');
        return el && ID_JANELA.test(el.id) ? el.id : null;
    }

    // Fecha os menus do ExtJS (da barra e do próprio portal). Cliques dentro de um iframe não chegam
    // ao documento do portal, então o ExtJS não fecha os menus sozinho nesse caso.
    function fecharMenus() {
        if (Ext.menu && Ext.menu.MenuMgr) Ext.menu.MenuMgr.hideAll();
        fecharBuscaMenu();
    }

    // Chamado quando qualquer iframe termina de carregar (e para os que já existiam ao iniciar)
    function instrumentarIframe(iframe, idJanela) {
        let win, doc;
        try {
            win = iframe.contentWindow;
            doc = win.document;
        } catch (e) {
            return;  // outro domínio: não dá para instrumentar
        }
        if (!doc || doc.__barraTarefas || navegacaoPendente(iframe, win)) return;
        doc.__barraTarefas = true;
        win.__barraTarefasJanela = idJanela;
        win.__barraTarefasPendentes = 0;

        // Visual dos esquemas especiais do Dealer/Tema (GTA VI, Cyberpunk 2077) para os avisos e a busca nas listas desta tela
        estiloEspeciais(doc);

        // Avisos do GeneXus (mensagens em vermelho no topo da tela) em destaque
        instalarAvisoFlutuante(doc);

        // Busca nas listas de opções (<select>) com muitas opções
        instalarBuscaListas(doc);

        // "Aguarde / Relatório sendo gerado..." dos relatórios: visual novo e sai quando o relatório chega
        instalarAguarde(doc);

        // Impressão da OS: documentos marcados abrem em janelas em vez de baixar
        instalarDocumentosOS(win, doc);

        // Atalhos mesmo com o foco dentro da tela
        win.addEventListener('keydown', tratarTecla, true);

        // Clique dentro da tela fecha os menus abertos (sem "engolir" o clique)
        doc.addEventListener('mousedown', fecharMenus, true);

        // Iframes dentro desta tela (popups do GeneXus, etc.)
        doc.addEventListener('load', (e) => {
            if (e.target && e.target.tagName === 'IFRAME') instrumentarIframe(e.target, idJanela);
        }, true);
        doc.querySelectorAll('iframe').forEach(f => instrumentarIframe(f, idJanela));

        // Arrastar/redimensionar começa no portal, mas o mouse pode ser solto aqui dentro
        doc.addEventListener('mouseup', () => document.body.classList.remove('barraTarefasArrastando'), true);

        // Tela inicial (fundo do portal): ao recarregar, relê os fluxos
        if (!idJanela) verificarFluxosEmBreve();

        // Navegação saindo desta página (ex.: clicar em "Modifica" numa grade). Uma navegação que vira download
        // (botão Excel dos relatórios, ZIP dos documentos da OS) dispara o beforeunload, mas a página fica e nenhum
        // evento avisa que o arquivo chegou. Então: navegações para arquivos não contam como saída (o trabalho do
        // servidor antes delas já foi uma requisição AJAX, contada abaixo); clicar ou digitar na página prova que
        // ela continua aqui; e, de garantia, a saída vence em SAIDA_MAXIMA se a mesma página continuar carregada.
        if (win.navigation && typeof win.navigation.addEventListener === 'function') {
            win.navigation.addEventListener('navigate', (e) => {
                if (e.destination && !e.destination.sameDocument && enderecoDeArquivo(e.destination.url)) {
                    win.__dnfNavegacaoArquivo = Date.now();
                }
            });
        }
        win.addEventListener('beforeunload', () => {
            if (win.__dnfNavegacaoArquivo && Date.now() - win.__dnfNavegacaoArquivo < 2000) return;
            win.__barraTarefasSaindo = Date.now();
            if (idJanela) atualizarCarregamento(idJanela);
        });
        const continuaAqui = () => {
            if (!win.__barraTarefasSaindo) return;
            win.__barraTarefasSaindo = 0;
            if (idJanela) atualizarCarregamento(idJanela);
        };
        doc.addEventListener('mousedown', continuaAqui, true);
        doc.addEventListener('keydown', continuaAqui, true);

        // Requisições AJAX do GeneXus (consultas, botões "Atualizar", etc.).
        // Na tela inicial também contamos, para não ler a lista de fluxos no meio de uma atualização.
        const contar = (delta) => {
            win.__barraTarefasPendentes = Math.max(0, win.__barraTarefasPendentes + delta);
            if (idJanela) atualizarCarregamento(idJanela);
            else if (delta < 0 && win.__barraTarefasPendentes === 0) verificarFluxosEmBreve();
        };

        const proto = win.XMLHttpRequest && win.XMLHttpRequest.prototype;
        if (proto && !proto.__barraTarefas) {
            proto.__barraTarefas = true;
            const enviarOriginal = proto.send;
            proto.send = function() {
                let terminou = false;
                const fim = () => {
                    if (!terminou) {
                        terminou = true;
                        contar(-1);
                    }
                };
                this.addEventListener('loadend', fim);
                contar(1);
                try {
                    return enviarOriginal.apply(this, arguments);
                } catch (erro) {
                    fim();
                    throw erro;
                }
            };
        }

        if (typeof win.fetch === 'function' && !win.fetch.__barraTarefas) {
            const fetchOriginal = win.fetch;
            const novoFetch = function() {
                contar(1);
                const promessa = fetchOriginal.apply(this, arguments);
                promessa.then(() => contar(-1), () => contar(-1));
                return promessa;
            };
            novoFetch.__barraTarefas = true;
            win.fetch = novoFetch;
        }

        if (idJanela) atualizarCarregamento(idJanela);
    }

    // Iframe que já tem endereço mas ainda mostra o about:blank inicial: a página dele ainda não chegou.
    // Ex.: relatórios (wp_reportingservices.aspx) carregam o relatório num iframe interno que fica
    // vários segundos assim enquanto o servidor gera o relatório.
    function navegacaoPendente(iframe, win) {
        const src = (iframe.getAttribute('src') || '').trim();
        return !!src && !/^(about:|javascript:)/i.test(src) && iframe.getAttribute('loading') !== 'lazy' &&
            win.location.href === 'about:blank';
    }

    // Endereço que o servidor responde com um arquivo para baixar: procedimentos do GeneXus (aprc_*.aspx) e
    // extensões de arquivo. Ex.: o botão Excel de Títulos Emitidos a Receber navega para aprc_reportingservices.aspx.
    function enderecoDeArquivo(url) {
        try {
            const caminho = new URL(url, location.href).pathname;
            return /\/aprc_[^/]*\.aspx$/i.test(caminho) ||
                /\.(xlsx?|csv|pdf|zip|rar|7z|txt|xml|json|docx?|odt|ods|rtf|ofx|rem|ret)$/i.test(caminho);
        } catch (e) {
            return false;
        }
    }

    // Verifica (recursivamente) se a tela ou algum iframe dela está carregando
    function iframeCarregando(iframe) {
        let win, doc;
        try {
            win = iframe.contentWindow;
            doc = win.document;
        } catch (e) {
            return false;
        }
        if (!doc) return false;
        if (navegacaoPendente(iframe, win)) return true;
        if (win.__barraTarefasSaindo) {
            // Garantia para downloads que não deu para reconhecer: a mesma página, carregada e sem requisições
            if (Date.now() - win.__barraTarefasSaindo > SAIDA_MAXIMA && doc.readyState === 'complete' &&
                !(win.__barraTarefasPendentes > 0)) win.__barraTarefasSaindo = 0;
            else return true;
        }
        if (doc.readyState !== 'complete') return true;
        if (win.__barraTarefasPendentes > 0) return true;
        for (const filho of doc.querySelectorAll('iframe')) {
            if (iframeCarregando(filho)) return true;
        }
        return false;
    }

    function atualizarCarregamento(idJanela) {
        const info = registro.get(idJanela);
        if (!info) return;

        const iframe = obterIframe(info.janela);
        // A tela ainda não terminou de carregar, mas já dá para contar as consultas dela
        if (iframe) {
            try {
                if (iframe.contentDocument.readyState !== 'loading') instrumentarIframe(iframe, idJanela);
            } catch (e) { /* outro domínio */ }
        }
        const carregando = !!iframe && iframeCarregando(iframe);

        if (carregando && !info.inicioCarga) {
            info.inicioCarga = Date.now();
            info.timerIndicador = setTimeout(() => {
                if (config.indicadorCarregamento) info.botao.classList.add('carregando');
            }, ATRASO_INDICADOR);
            // Garantia: confere de tempos em tempos, caso algum evento não chegue
            info.timerVerificacao = setInterval(() => atualizarCarregamento(idJanela), 500);
            info.botao.classList.remove('concluido');
        } else if (!carregando && info.inicioCarga) {
            const duracao = Date.now() - info.inicioCarga;
            info.inicioCarga = null;
            clearTimeout(info.timerIndicador);
            clearInterval(info.timerVerificacao);
            info.botao.classList.remove('carregando');

            const emSegundoPlano = janelaAtiva() !== info.janela;
            if (config.avisarConclusao && emSegundoPlano && duracao >= config.avisarAposSegundos * 1000) {
                info.botao.classList.add('concluido');
            }
        }
        atualizarBotao(idJanela);
    }

    function configurarInstrumentacao() {
        // "load" não sobe na árvore, mas passa pela fase de captura do documento
        document.addEventListener('load', (e) => {
            if (e.target && e.target.tagName === 'IFRAME') {
                instrumentarIframe(e.target, idJanelaDoElemento(e.target));
            }
        }, true);
        document.querySelectorAll('iframe').forEach(f => instrumentarIframe(f, idJanelaDoElemento(f)));
        window.addEventListener('keydown', tratarTecla, true);
        // Clique num iframe de outro domínio (que não dá para instrumentar) tira o foco do portal
        window.addEventListener('blur', fecharMenus);
    }

