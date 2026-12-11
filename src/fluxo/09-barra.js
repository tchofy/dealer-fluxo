    // ---------------------------------------------------------------------------------------------
    // Barra de tarefas
    // ---------------------------------------------------------------------------------------------

    function atualizarBotao(id) {
        const info = registro.get(id);
        if (!info) return;
        const { janela, botao } = info;
        const minimizada = estaMinimizada(janela);
        const ativa = Ext.WindowMgr.getActive() === janela && !minimizada;
        const titulo = janela.title || 'Sem título';

        if (botao.textContent !== titulo) botao.textContent = titulo;
        const iniciais = iniciaisTitulo(titulo);
        if (botao.dataset.iniciais !== iniciais) botao.dataset.iniciais = iniciais;
        botao.title = info.inicioCarga ? `${titulo} (carregando...)` : titulo;
        botao.classList.toggle('botaoMinimizado', minimizada);
        botao.classList.toggle('ativo', ativa);
        if (ativa) botao.classList.remove('concluido');
    }

    function atualizarTodosBotoes() {
        registro.forEach((_, id) => atualizarBotao(id));
    }

    // Mostra/esconde a barra aumentando a altura da região "south" do layout do portal e pedindo
    // para o ExtJS refazer o layout. Assim janelas maximizadas e o redimensionamento do navegador
    // continuam funcionando sem ajustes manuais de altura.
    function atualizarVisibilidadeBarra(forcar = false) {
        const deveMostrar = registro.size > 0 || botoesJanelasFluxo.size > 0;
        if (deveMostrar === barraVisivel && !forcar) return;
        barraVisivel = deveMostrar;

        containerBotoes.style.display = deveMostrar ? '' : 'none';
        posicionarBotaoBuscaMenu();
        oW5Portal.statusbar.setHeight(alturaOriginalStatusbar + (deveMostrar ? alturaBarraAtual() : 0));
        oW5Portal.viewport.doLayout();

        // Janelas maximizadas precisam se ajustar ao novo tamanho da área central.
        // (O evento resize do portal falha em janelas cujo iframe ainda não carregou; ignoramos.)
        oW5Portal.windows.forEach(j => {
            try {
                if (j.maximized && j.isVisible() && j.fitContainer) j.fitContainer();
            } catch (e) { /* iframe ainda não existe */ }
        });
    }

    // O tema muda a altura do título e das bordas das janelas só por CSS (ex. cyberpunk: título com 27 px, no original
    // 24): o ExtJS não refaz o layout, e a janela maximizada aberta num esquema fica com um vão embaixo no outro (ou passa
    // da barra de status). Depois de cada troca, as maximizadas visíveis voltam a ocupar a área; as minimizadas se
    // ajustam sozinhas ao reaparecer (o Ext.Window chama fitContainer no show). De novo quando as fontes do esquema
    // terminam de carregar, que também mudam a altura do título.
    function reajustarJanelasMaximizadas() {
        oW5Portal.windows.forEach(j => {
            try {
                if (!j.maximized || !j.isVisible() || !j.fitContainer) return;
                delete j.lastSize;           // o tamanho de fora é o mesmo: sem isso o setSize do Ext não refaz o corpo
                j.fitContainer();
            } catch (e) { /* janela fechando ou iframe ainda não existe */ }
        });
    }
    function acompanharTema() {
        const T = apiTema();
        if (!T || typeof T.aoMudar !== 'function') return;
        T.aoMudar(() => {
            requestAnimationFrame(reajustarJanelasMaximizadas);
            setTimeout(reajustarJanelasMaximizadas, 400);
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(reajustarJanelasMaximizadas, () => {});
        });
    }

    // Altura da barra em uso: a das configurações, ou a que está sendo escolhida agora (prévia nas configurações e na
    // configuração inicial, antes de salvar)
    let alturaBarraPrevia = null;
    function alturaBarraAtual() {
        return alturaBarraPrevia || config.alturaBarra;
    }
    function previaAlturaBarra(altura) {
        const nova = altura ? Math.min(60, Math.max(22, Math.round(altura))) : null;
        if (nova === alturaBarraPrevia) return;
        alturaBarraPrevia = nova;
        aplicarEstilos();
        atualizarVisibilidadeBarra(true);
    }

    // Botões da barra para as janelas do próprio Fluxo (configurações e configuração inicial): a barra aparece
    // enquanto elas estão abertas e fica por cima do escurecido da janela, então o estilo e a altura escolhidos ficam
    // à vista na hora. Só esses botões respondem ao mouse nesse tempo (a janela é modal).
    const botoesJanelasFluxo = new Map();
    function botaoJanelaFluxo(chave, titulo, janela) {
        if (botoesJanelasFluxo.has(chave)) return;
        const botao = elemento(document, 'button', { type: 'button', className: 'dbtBotaoJanelaFluxo ativo', title: titulo,
                                                     dataset: { janelaFluxo: chave, iniciais: 'DF' } },
                               elemento(document, 'i', { className: 'fa fa-cog' }), ' ' + titulo);
        botao.addEventListener('click', () => janela.toFront());
        botao.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
        containerBotoes.appendChild(botao);
        botoesJanelasFluxo.set(chave, botao);
        marcarBotaoNovo(botao);
        atualizarVisibilidadeBarra();
        oW5Portal.statusbar.getEl().addClass('dbtBarraSobreMascara');
        janela.on('destroy', () => {
            botao.remove();
            botoesJanelasFluxo.delete(chave);
            if (!botoesJanelasFluxo.size) oW5Portal.statusbar.getEl().removeClass('dbtBarraSobreMascara');
            atualizarVisibilidadeBarra();
        });
    }

    // Área livre para as janelas do Fluxo: a tela menos a barra de status (com a barra de tarefas)
    function alturaAcimaDaBarra() {
        let barra = 0;
        try { barra = oW5Portal.statusbar.getEl().getHeight(); } catch (e) { /* sem barra de status */ }
        return Ext.getBody().getViewSize().height - barra;
    }

    // Agenda a atualização da barra para depois que o portal terminar o que está fazendo
    // (ex.: o createWindow abrindo várias janelas de um workspace)
    let atualizacaoAgendada = false;
    function agendarAtualizacaoBarra() {
        if (atualizacaoAgendada) return;
        atualizacaoAgendada = true;
        setTimeout(() => {
            atualizacaoAgendada = false;
            atualizarVisibilidadeBarra();
            atualizarTodosBotoes();
        }, 0);
    }

    function adicionarBotaoInicio(janela) {
        if (!janela.header || (janela.tools && janela.tools['dbt-inicio'])) return;
        janela.addTool({
            id: 'dbt-inicio',
            qtip: 'Voltar para a página inicial desta tela',
            handler: () => irParaInicio(janela)
        });
        const ferramenta = janela.tools['dbt-inicio'];
        // Posiciona junto dos botões de imprimir/atualizar do portal e usa a mesma imagem de fundo deles
        const imprimir = janela.tools.W5Portal_Icon_Print;
        if (imprimir) {
            ferramenta.insertAfter(imprimir);
            const fundo = getComputedStyle(imprimir.dom).backgroundImage;
            if (fundo && fundo !== 'none') ferramenta.dom.style.backgroundImage = fundo;
        }
        ferramenta.setDisplayed(config.botaoInicio);
    }

    // Classe dbtNovo por um instante: é ela que dispara a animação de abertura escolhida (config.botaoAbertura)
    function marcarBotaoNovo(botao) {
        botao.classList.remove('dbtNovo');
        void botao.offsetWidth;                  // reinicia a animação se a classe já estava
        botao.classList.add('dbtNovo');
        const tirar = () => botao.classList.remove('dbtNovo');
        botao.addEventListener('animationend', tirar, { once: true });
        setTimeout(tirar, 800);
    }

    function registrarJanela(janela) {
        if (!janela || !ID_JANELA.test(janela.id) || registro.has(janela.id)) return;

        const botao = document.createElement('button');
        botao.type = 'button';
        botao.dataset.windowId = janela.id;
        marcarBotaoNovo(botao);
        containerBotoes.appendChild(botao);
        registro.set(janela.id, { janela, botao, inicioCarga: null });

        botao.addEventListener('click', () => {
            if (config.cliqueAtivaMinimiza && janelaAtiva() === janela) {
                minimizarJanela(janela);
            } else {
                focarJanela(janela);
            }
        });

        // Botão do meio fecha a janela
        botao.addEventListener('mouseup', (e) => {
            if (e.button === 1 && config.botaoMeioFecha) {
                e.preventDefault();
                fecharJanela(janela);
            }
        });

        botao.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            exibirMenuJanela(e, janela);
        });

        const atualizar = () => atualizarTodosBotoes();
        janela.on({
            activate: atualizar,
            deactivate: atualizar,
            show: atualizar,
            hide: atualizar,
            titlechange: atualizar,
            close: () => lembrarFechada(janela),
            destroy: () => removerJanela(janela.id)
        });

        // Janelas novas: indicador desde o começo. O "load" da tela só chega quando tudo terminou
        // (num relatório, só quando o relatório chega), e logo depois de criada a janela o iframe ainda
        // está vazio, sem endereço. Então vigia até a tela começar a carregar ou terminar.
        const acompanhar = () => {
            adicionarBotaoInicio(janela);
            const info = registro.get(janela.id);
            if (!info) return;
            const inicio = Date.now();
            info.timerVigia = setInterval(() => {
                if (!registro.has(janela.id)) return clearInterval(info.timerVigia);
                atualizarCarregamento(janela.id);
                // O iframe da tela pode nem existir ainda (o portal cria depois de consultar o servidor)
                const iframe = obterIframe(janela);
                let pronto = false;
                try {
                    const doc = iframe && iframe.contentDocument;
                    pronto = !!doc && doc.__barraTarefas && doc.readyState === 'complete';
                } catch (e) {
                    pronto = true;  // outro domínio: não dá para acompanhar
                }
                if (info.inicioCarga || pronto || Date.now() - inicio > 60000) clearInterval(info.timerVigia);
            }, 300);
        };
        if (janela.rendered) {
            acompanhar();
        } else {
            janela.on('render', acompanhar, null, { single: true });
        }

        agendarAtualizacaoBarra();
        botao.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    function lembrarFechada(janela) {
        if (janela.__dnfDocumento) {            // documento da OS (blob): reabre o mesmo documento
            fechadas.unshift({ title: janela.title, documento: janela.__dnfDocumento });
            if (fechadas.length > MAX_FECHADAS) fechadas.length = MAX_FECHADAS;
            return;
        }
        const dados = dadosDaJanela(janela);
        if (!dados.url) return;
        fechadas.unshift(dados);
        if (fechadas.length > MAX_FECHADAS) fechadas.length = MAX_FECHADAS;
    }

    function removerJanela(id) {
        const info = registro.get(id);
        if (!info) return;
        clearTimeout(info.timerIndicador);
        clearInterval(info.timerVerificacao);
        clearInterval(info.timerVigia);
        info.botao.remove();
        registro.delete(id);
        // O WindowMgr ativa outra janela depois do destroy; atualiza no próximo ciclo
        agendarAtualizacaoBarra();
    }

