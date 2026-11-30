    // ---------------------------------------------------------------------------------------------
    // Janela de configurações
    // ---------------------------------------------------------------------------------------------

    // Aba Barra: aparência dos botões, com uma barra de exemplo que muda na hora (a barra de verdade também)
    function htmlAparenciaBotoes() {
        const opcoes = (mapa, atual) => Object.entries(mapa).map(([valor, nome]) =>
            `<option value="${valor}" ${valor === atual ? 'selected' : ''}>${nome}</option>`).join('');
        const linha = (titulo, nome, mapa) => `<tr><td>${titulo}</td>
            <td><select name="${nome}" class="dbtSelectAparencia">${opcoes(mapa, config[nome])}</select></td></tr>`;
        const prontos = Object.fromEntries(Object.entries(PREDEFINICOES_BOTAO).map(([k, v]) => [k, v[0]]));
        const exemplo = [['Cadastro de Pessoas', 'ativo'], ['Pesquisas', ''], ['Títulos Emitidos a Receber', 'carregando'],
                         ['Empresa', 'concluido'], ['Ordem de Serviço', 'botaoMinimizado']];
        return `
                <fieldset>
                    <legend>Aparência dos botões</legend>
                    <table>
                        <tr><td>Estilo pronto</td>
                            <td><select name="botaoPronto" class="dbtSelectAparencia">
                                <option value="">Personalizado</option>${opcoes(prontos, predefinicaoAtual(config))}</select></td></tr>
                        ${linha('Formato', 'botaoFormato', FORMATOS_BOTAO)}
                        ${linha('Preenchimento', 'botaoEstilo', ESTILOS_BOTAO)}
                        ${linha('Janela ativa', 'botaoAtivo', ATIVOS_BOTAO)}
                        ${linha('Ao passar o mouse', 'botaoPassarMouse', PASSAR_MOUSE_BOTAO)}
                        ${linha('Ao abrir uma janela', 'botaoAbertura', ABERTURAS_BOTAO)}
                    </table>
                    <div class="dbtPreviaFundo"><div class="dbtPreviaBarra"><button type="button" class="dbtIniciar" title="Buscar no menu"><i class="fa fa-search"></i></button>${exemplo.map(([titulo, classe]) =>
                        `<button type="button" class="${classe}" data-iniciais="${iniciaisTitulo(titulo)}" title="${titulo}">${titulo}</button>`).join('')}</div></div>
                    <div class="dbtDica">Exemplo: clique num botão para ele virar o ativo. As mudanças aparecem na hora também na barra;
                        Cancelar volta ao que estava antes.</div>
                </fieldset>`;
    }

    // Chave de PREDEFINICOES_BOTAO que bate com a escolha atual, ou '' (personalizado)
    function predefinicaoAtual(escolha) {
        const campos = CAMPOS_APARENCIA.map(([nome]) => nome);
        const achada = Object.entries(PREDEFINICOES_BOTAO).find(([, v]) => campos.every((nome, i) => escolha[nome] === v[i + 1]));
        return achada ? achada[0] : '';
    }

    function configurarAparenciaBotoes(raiz) {
        const previa = raiz.querySelector('.dbtPreviaBarra');
        if (!previa) return;
        const campo = (nome) => raiz.querySelector(`select[name="${nome}"]`);
        const ler = () => Object.fromEntries(CAMPOS_APARENCIA.map(([nome]) => [nome, campo(nome).value]));
        // O fundo da prévia imita a barra de status do portal
        try {
            const estilo = getComputedStyle(oW5Portal.statusbar.getEl().dom);
            // Já é a cor final (com o Dealer/Tema, a cor do tema): marcado para o tema não traduzi-la de novo
            previa.parentNode.setAttribute('data-dealer-tema', '');
            previa.parentNode.style.backgroundColor = estilo.backgroundColor;
            previa.parentNode.style.backgroundImage = estilo.backgroundImage;
        } catch (e) { /* sem barra de status: fica o fundo branco */ }
        const aplicar = (animar) => {
            const escolha = ler();
            aplicarAparenciaBotoes(previa, escolha);
            aplicarAparenciaBotoes(containerBotoes, escolha);
            campo('botaoPronto').value = predefinicaoAtual(escolha);
            if (animar) previa.querySelectorAll('button:not(.dbtIniciar)').forEach((b, i) => setTimeout(() => marcarBotaoNovo(b), i * 70));
        };
        CAMPOS_APARENCIA.forEach(([nome]) => campo(nome).addEventListener('change', () => aplicar(nome === 'botaoAbertura')));
        campo('botaoPronto').addEventListener('change', () => {
            const pronto = PREDEFINICOES_BOTAO[campo('botaoPronto').value];
            if (!pronto) return;
            CAMPOS_APARENCIA.forEach(([nome], i) => { campo(nome).value = pronto[i + 1]; });
            aplicar(true);
        });
        // O botão Iniciar (busca no menu) aparece na prévia quando a posição escolhida é a barra de tarefas
        const posicao = raiz.querySelector('select[name="buscaMenuPosicao"]');
        const mostrarIniciar = () => {
            const comIniciar = !posicao || posicao.value === 'barra';
            previa.classList.toggle('dbtComIniciar', comIniciar);
            previa.querySelector('.dbtIniciar').hidden = !comIniciar;
        };
        if (posicao) posicao.addEventListener('change', mostrarIniciar);
        mostrarIniciar();
        previa.querySelectorAll('button:not(.dbtIniciar)').forEach(b => b.addEventListener('click', () => {
            previa.querySelectorAll('button:not(.dbtIniciar)').forEach(x => x.classList.toggle('ativo', x === b));
            b.classList.remove('botaoMinimizado', 'concluido');
        }));
        aplicarAparenciaBotoes(previa, config);
    }

    function htmlConfiguracoes() {
        const linhasAtalhos = Object.keys(DESCRICAO_ATALHOS).map(nome => `
            <tr>
                <td>${DESCRICAO_ATALHOS[nome]}</td>
                <td>
                    <input type="text" readonly class="dbtAtalho" data-acao="${nome}"
                           data-valor="${config.atalhos[nome] || ''}"
                           value="${nomeAtalho(config.atalhos[nome], nome === 'numero')}"
                           placeholder="(nenhum)">
                    <span class="dbtLimpar" data-limpar="${nome}" title="Remover atalho">&#10006;</span>
                </td>
            </tr>`).join('');

        const aba = (id, titulo, icone) =>
            `<button type="button" class="dbtAba" role="tab" data-aba="${id}"><span class="dbtAbaIco dbt-ico-${icone}"></span>${titulo}</button>`;
        return `
            <div class="barraTarefasConfig dbtModerno">
                <div class="dbtBuscaConfig">
                    <input type="search" class="dbtCampoBuscaConfig" placeholder="Buscar nas configurações..." aria-label="Buscar nas configurações" autocomplete="off" spellcheck="false">
                </div>
                <div class="dbtAbas" role="tablist">
                    ${aba('barra', 'Barra', 'barra')}${aba('telas', 'Janelas e telas', 'janelas')}${aba('fluxos', 'Notificação de fluxos', 'sino')}${aba('atalhos', 'Atalhos', 'teclado')}${apiTema() ? aba('tema', 'Tema', 'tema') : ''}${aba('privacidade', 'Privacidade', 'cadeado')}${aba('sobre', 'Sobre', 'sobre')}
                </div>
                <div class="dbtPaineis">
                <div class="dbtSemResultado">Nenhuma configuração encontrada.</div>
                <div class="dbtAbaPainel" data-painel="barra">
                <fieldset>
                    <legend>Barra</legend>
                    <table>
                        <tr><td>Altura da barra (px)</td>
                            <td><input type="number" name="alturaBarra" min="22" max="60" value="${config.alturaBarra}"></td></tr>
                        <tr><td>Largura máxima dos botões (px)</td>
                            <td><input type="number" name="larguraMaxBotao" min="80" max="600" value="${config.larguraMaxBotao}"></td></tr>
                        <tr><td>Clicar no botão da janela ativa minimiza ela</td>
                            <td><input type="checkbox" name="cliqueAtivaMinimiza" ${config.cliqueAtivaMinimiza ? 'checked' : ''}></td></tr>
                        <tr><td>Botão do meio do mouse fecha a janela${htmlAjuda('barra')}</td>
                            <td><input type="checkbox" name="botaoMeioFecha" ${config.botaoMeioFecha ? 'checked' : ''}></td></tr>
                        <tr><td>Texto adicionado ao título das janelas duplicadas</td>
                            <td><input type="text" name="sufixoCopia" value="${Ext.util.Format.htmlEncode(config.sufixoCopia)}"></td></tr>
                    </table>
                </fieldset>
                ${htmlAparenciaBotoes()}
                <fieldset>
                    <legend>Carregamento</legend>
                    <table>
                        <tr><td>Mostrar indicador enquanto a tela está carregando${htmlAjuda('indicador')}</td>
                            <td><input type="checkbox" name="indicadorCarregamento" ${config.indicadorCarregamento ? 'checked' : ''}></td></tr>
                        <tr><td>Destacar o botão quando uma janela em segundo plano terminar de carregar</td>
                            <td><input type="checkbox" name="avisarConclusao" ${config.avisarConclusao ? 'checked' : ''}></td></tr>
                        <tr><td>... só se demorou pelo menos (segundos)</td>
                            <td><input type="number" name="avisarAposSegundos" min="0" max="120" step="0.5" value="${config.avisarAposSegundos}"></td></tr>
                    </table>
                </fieldset>
                </div>
                <div class="dbtAbaPainel" data-painel="telas">
                <fieldset>
                    <legend>Janelas</legend>
                    <table>
                        <tr><td>Mostrar o botão <i class="fa fa-home"></i> "Voltar para o início" no título das janelas</td>
                            <td><input type="checkbox" name="botaoInicio" ${config.botaoInicio ? 'checked' : ''}></td></tr>
                    </table>
                </fieldset>
                <fieldset>
                    <legend>Avisos das telas</legend>
                    <table>
                        <tr><td>Destacar os avisos das telas (mensagens em vermelho no topo) no meio da tela${htmlAjuda('avisos-tela')}</td>
                            <td><input type="checkbox" name="avisosTela" ${config.avisosTela ? 'checked' : ''}></td></tr>
                        <tr><td>... tempo no meio da tela antes de ir para o botão "Aviso" (segundos)</td>
                            <td><input type="number" name="avisosTelaSegundos" min="1" max="60" step="0.5" value="${config.avisosTelaSegundos}"></td></tr>
                    </table>
                </fieldset>
                <fieldset>
                    <legend>Busca no menu</legend>
                    <table>
                        <tr><td>Botão da busca (lupa), para achar uma tela do menu pelo nome sem passar pelos submenus. O atalho (Alt+M por padrão) funciona em qualquer opção${htmlAjuda('busca-menu')}</td>
                            <td><select name="buscaMenuPosicao" class="dbtSelectAparencia">${Object.entries(POSICOES_BUSCA_MENU).map(([v, t]) =>
                                `<option value="${v}" ${config.buscaMenuPosicao === v ? 'selected' : ''}>${t}</option>`).join('')}</select></td></tr>
                    </table>
                </fieldset>
                <fieldset>
                    <legend>Listas de opções</legend>
                    <table>
                        <tr><td>Busca nas listas de opções das telas: lista com "Buscar na lista", botão &#128269; e atalho (Alt+F por padrão). Desmarcado: a lista normal do navegador${htmlAjuda('busca-listas')}</td>
                            <td><input type="checkbox" name="buscaListas" ${config.buscaListas ? 'checked' : ''}></td></tr>
                        <tr><td>... só nas listas com mais de (opções)</td>
                            <td><input type="number" name="buscaListasMinimo" min="0" max="1000" value="${config.buscaListasMinimo}"></td></tr>
                    </table>
                </fieldset>
                <fieldset>
                    <legend>Impressão da OS</legend>
                    <table>
                        <tr><td>Abrir os documentos marcados (termos, comprovantes) cada um numa janela, pronto para imprimir, em vez de baixar um ZIP</td>
                            <td><input type="checkbox" name="documentosOSJanelas" ${config.documentosOSJanelas ? 'checked' : ''}></td></tr>
                    </table>
                    <div class="dbtDica">Oficina &gt; Ordem de Serviço &gt; Imprimir: ao marcar documentos e imprimir, eles abrem sozinhos quando
                        aparece "Download Documento(s)". Também dá para ligar e desligar pela caixa embaixo da lista de documentos.</div>
                </fieldset>
                </div>
                ${htmlConfigFluxos()}
                <div class="dbtAbaPainel" data-painel="atalhos">
                <fieldset>
                    <legend>Atalhos de teclado</legend>
                    <table>${linhasAtalhos}</table>
                    <div class="dbtDica">Clique no campo e pressione a combinação desejada (precisa usar Ctrl, Alt ou uma tecla F1-F12).
                        Esc cancela, Backspace remove. Os atalhos funcionam mesmo com o cursor dentro das telas.</div>
                </fieldset>
                </div>
                ${htmlConfigTema()}
                ${htmlConfigPrivacidade()}
                ${htmlConfigSobre()}
                </div>
            </div>`;
    }

    function configurarCamposAtalho(raiz) {
        raiz.querySelectorAll('input.dbtAtalho').forEach(campo => {
            const ehNumero = campo.dataset.acao === 'numero';
            const mostrar = () => { campo.value = nomeAtalho(campo.dataset.valor, ehNumero); };

            campo.addEventListener('focus', () => {
                campo.classList.add('gravando');
                campo.value = '';
                campo.placeholder = ehNumero ? 'Pressione modificadores + um número' : 'Pressione as teclas...';
            });
            campo.addEventListener('blur', () => {
                campo.classList.remove('gravando');
                campo.placeholder = '(nenhum)';
                mostrar();
            });
            campo.addEventListener('keydown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (e.key === 'Escape') { campo.blur(); return; }
                if ((e.key === 'Backspace' || e.key === 'Delete') && !modificadoresDoEvento(e)) {
                    campo.dataset.valor = '';
                    campo.blur();
                    return;
                }
                const mods = modificadoresDoEvento(e);
                if (TECLAS_MODIFICADORAS.includes(e.key)) {
                    campo.value = mods ? `${nomeAtalho(mods)}+...` : '';
                    return;
                }
                const ehTeclaF = /^F([1-9]|1[0-2])$/.test(e.code);
                const temModificadorForte = e.ctrlKey || e.altKey || e.metaKey;
                if (!temModificadorForte && !ehTeclaF) {
                    campo.value = 'Use Ctrl ou Alt...';
                    return;
                }
                if (ehNumero) {
                    if (!digitoDoEvento(e)) {
                        campo.value = 'Termine com um número...';
                        return;
                    }
                    campo.dataset.valor = mods;
                } else {
                    campo.dataset.valor = comboDoEvento(e);
                }
                campo.blur();
            });
        });

        raiz.querySelectorAll('[data-limpar]').forEach(x => {
            x.addEventListener('click', () => {
                const campo = raiz.querySelector(`input.dbtAtalho[data-acao="${x.dataset.limpar}"]`);
                campo.dataset.valor = '';
                campo.value = '';
            });
        });
    }

    function lerFormulario(raiz) {
        const valor = (nome) => raiz.querySelector(`[name="${nome}"]`);
        const numero = (nome, min, max) => {
            const n = parseFloat(valor(nome).value);
            return isNaN(n) ? PADRAO[nome] : Math.min(max, Math.max(min, n));
        };
        const atalhos = {};
        raiz.querySelectorAll('input.dbtAtalho').forEach(c => { atalhos[c.dataset.acao] = c.dataset.valor || ''; });

        // Parte do formulário; o restante (fluxos, tutoriais) é mantido como está
        return {
            ...copiar(config),
            alturaBarra: Math.round(numero('alturaBarra', 22, 60)),
            larguraMaxBotao: Math.round(numero('larguraMaxBotao', 80, 600)),
            ...Object.fromEntries(CAMPOS_APARENCIA.map(([nome, , opcoes]) =>
                [nome, opcoes[valor(nome).value] ? valor(nome).value : PADRAO[nome]])),
            cliqueAtivaMinimiza: valor('cliqueAtivaMinimiza').checked,
            botaoMeioFecha: valor('botaoMeioFecha').checked,
            sufixoCopia: valor('sufixoCopia').value,
            indicadorCarregamento: valor('indicadorCarregamento').checked,
            avisarConclusao: valor('avisarConclusao').checked,
            avisarAposSegundos: numero('avisarAposSegundos', 0, 120),
            botaoInicio: valor('botaoInicio').checked,
            avisosTela: valor('avisosTela').checked,
            avisosTelaSegundos: numero('avisosTelaSegundos', 1, 60),
            buscaListas: valor('buscaListas').checked,
            telemetria: valor('telemetria') ? valor('telemetria').checked : config.telemetria,
            telemetriaSemIcone: valor('telemetriaSemIcone') ? valor('telemetriaSemIcone').checked : config.telemetriaSemIcone,
            buscaListasMinimo: Math.round(numero('buscaListasMinimo', 0, 1000)),
            buscaMenuPosicao: POSICOES_BUSCA_MENU[valor('buscaMenuPosicao').value] ? valor('buscaMenuPosicao').value : config.buscaMenuPosicao,
            documentosOSJanelas: valor('documentosOSJanelas').checked,
            fluxos: copiar(config.fluxos),     // substituído pelo que está nas abas de fluxos, em abrirConfiguracoes
            atalhos
        };
    }

    // Retorna a descrição do primeiro conflito entre atalhos, ou null
    function conflitoAtalhos(atalhos) {
        const usados = {};
        for (const nome of Object.keys(atalhos)) {
            const combo = atalhos[nome];
            if (!combo) continue;
            if (nome === 'numero') {
                for (let d = 1; d <= 9; d++) usados[`${combo}+Digit${d}`] = nome;
                continue;
            }
            if (usados[combo]) {
                return `"${DESCRICAO_ATALHOS[nome]}" e "${DESCRICAO_ATALHOS[usados[combo]]}" usam o mesmo atalho (${nomeAtalho(combo)}).`;
            }
            usados[combo] = nome;
        }
        return null;
    }

    // Botão "?" no título das janelas de configuração
    function ferramentaAjuda(acao) {
        return [{ id: 'help', qtip: 'Como usar', handler: acao }];
    }

    let abaConfig = 'barra';            // última aba aberta (nesta página)

    function abrirConfiguracoes(aba) {
        if (typeof aba !== 'string') aba = null;
        if (janelaConfig) {
            if (aba) janelaConfig.mostrarAba(aba);
            janelaConfig.toFront();
            return;
        }
        let lerFluxos = null, formTema = null, salvou = false;
        const area = Ext.getBody().getViewSize();
        janelaConfig = new Ext.Window({
            title: `Configurações do ${NOME_EXIBICAO}`,
            width: Math.max(560, Math.min(LARGURA_MAX_CONFIG, area.width - 40)),
            autoHeight: true,
            modal: true,
            resizable: false,
            cls: 'barraTarefasJanela',
            bodyStyle: 'padding: 10px; background: #fff;',
            html: htmlConfiguracoes(),
            tools: ferramentaAjuda(() => {
                if (abaConfig === 'fluxos') mostrarTutorialFluxos(true);
                else mostrarBoasVindas(true);
            }),
            buttonAlign: 'right',
            buttons: [
                {
                    text: 'Tutoriais',
                    tooltip: 'Ver de novo as explicações que aparecem na primeira vez',
                    menu: {
                        items: [
                            { text: 'Configuração inicial', handler: () => { janelaConfig.close(); abrirConfigInicial(); } },
                            { text: 'Boas-vindas e aviso', handler: () => mostrarBoasVindas(true) },
                            { text: 'Notificação de fluxos', handler: () => mostrarTutorialFluxos(true) },
                            { text: 'Estatísticas de uso (privacidade)', handler: () => mostrarAvisoTelemetria(true) }
                        ]
                    }
                },
                {
                    text: 'Restaurar padrões',
                    handler: () => {
                        confirmar('Restaurar padrões', `Voltar as configurações da barra, das telas e dos atalhos para o padrão, e o tema para "Original"?<br>(A notificação e a escolha de fluxos não são alteradas.)`, (resposta) => {
                            if (resposta === 'yes') {
                                const T = apiTema();
                                if (T) {
                                    const c = T.config();
                                    aplicarEscolhaTema({ tema: 'off', imagens: true, debug: false, ...('ocultos' in c ? { ocultos: false } : {}),
                                                         ...('fonte' in c ? { fonte: 'original', tamanho: 100 } : {}) });
                                }
                                salvou = true;
                                const padrao = copiar(PADRAO);
                                // Privacidade não volta ao padrão: restaurar nunca religa o envio de estatísticas
                                salvarConfig({ ...padrao, fluxos: copiar(config.fluxos), tutoriaisOcultos: copiar(config.tutoriaisOcultos),
                                               telemetria: config.telemetria, telemetriaSemIcone: config.telemetriaSemIcone });
                                janelaConfig.close();
                            }
                        });
                    }
                },
                {
                    text: 'Salvar',
                    cls: 'dbtPrimario',
                    handler: () => {
                        const novo = lerFormulario(janelaConfig.body.dom);
                        novo.fluxos = lerFluxos();
                        if (formTema) Object.assign(novo, formTema.aceites());
                        const conflito = conflitoAtalhos(novo.atalhos);
                        if (conflito) {
                            janelaConfig.mostrarAba('atalhos');
                            Ext.Msg.alert('Atalho repetido', conflito);
                            return;
                        }
                        // Mudanças na escolha de fluxos não devem gerar um aviso de "novos fluxos"
                        estadoFluxos.silenciarProxima = true;
                        salvarConfig(novo);
                        if (formTema) {
                            const mudou = formTema.mudancas();
                            if (mudou.tema) contarTelemetria('temaConfig');
                            if (mudou.fonte) contarTelemetria('fonteConfig');
                            aplicarEscolhaTema(formTema.ler());
                        }
                        salvou = true;
                        verificarFluxos();
                        janelaConfig.close();
                    }
                },
                { text: 'Cancelar', handler: () => janelaConfig.close() }
            ],
            listeners: {
                afterrender: (w) => {
                    const raiz = w.body.dom;
                    configurarCamposAtalho(raiz);
                    configurarPrivacidade(raiz);
                    configurarSobre(raiz);
                    configurarAparenciaBotoes(raiz);
                    // Altura da barra: prévia na hora (a barra fica à vista enquanto as configurações estão abertas)
                    const altura = raiz.querySelector('[name="alturaBarra"]');
                    altura.addEventListener('input', () => { if (Number(altura.value) >= 22) previaAlturaBarra(Number(altura.value)); });
                    lerFluxos = configurarFormFluxos(raiz);
                    formTema = configurarFormTema(raiz);
                    const busca = configurarBuscaConfig(raiz);
                    w.mostrarAba = (nome) => {
                        busca.limpar();
                        if (!raiz.querySelector(`[data-painel="${nome}"]`)) nome = 'barra';
                        abaConfig = nome;
                        raiz.querySelectorAll('.dbtAba').forEach(b => b.classList.toggle('ativa', b.dataset.aba === nome));
                        raiz.querySelectorAll('.dbtAbaPainel').forEach(p => p.classList.toggle('ativa', p.dataset.painel === nome));
                        if (nome === 'fluxos') mostrarTutorialFluxos();
                    };
                    raiz.querySelectorAll('.dbtAba').forEach(b => b.addEventListener('click', () => w.mostrarAba(b.dataset.aba)));
                },
                show: (w) => w.mostrarAba(aba || abaConfig),
                close: () => {
                    janelaConfig = null;
                    previaAlturaBarra(null);                                        // a altura também (prévia)
                    if (!salvou) aplicarAparenciaBotoes(containerBotoes, config);   // a aparência muda na hora; sem salvar, volta
                    if (!salvou && formTema) formTema.reverter();   // o tema muda na hora; sem salvar, volta
                }
            }
        });
        botaoJanelaFluxo('configuracoes', 'D/F Configurações', janelaConfig);
        janelaConfig.show();
        dimensionarConfig(janelaConfig);
        encaixarNaTela(janelaConfig, true);
    }

    // Busca nas configurações: com algo digitado, todas as abas aparecem uma embaixo da outra (com o nome da aba
    // em cima) e só ficam as linhas que têm todas as palavras (sem diferenciar maiúsculas e acentos), contando
    // também o nome da aba e do grupo da linha ("volume som" acha o Volume do grupo Som). Os campos
    // são os de verdade: dá para mudar ali mesmo, e o Salvar/Cancelar de sempre vale para eles.
    function configurarBuscaConfig(raiz) {
        const raizConfig = raiz.querySelector('.barraTarefasConfig');
        const campo = raiz.querySelector('.dbtCampoBuscaConfig');
        const paineis = [...raiz.querySelectorAll('.dbtAbaPainel')];
        paineis.forEach(p => {
            const aba = raiz.querySelector(`.dbtAba[data-aba="${p.dataset.painel}"]`);
            p.dataset.titulo = aba ? aba.textContent.trim() : '';
        });
        const texto = (el) => {
            if (!el) return '';
            const copia = el.cloneNode(true);
            copia.querySelectorAll('.dbtListaFluxos, .dbtPersonalizados, .dbtPreviaFundo, select, script, style').forEach(x => x.remove());
            return normalizarBusca(copia.textContent.replace(/\s+/g, ' '));
        };
        const realce = typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function';
        const realcar = (termos) => {
            if (!realce) return;
            CSS.highlights.delete('dbt-busca-config');
            if (!termos.length) return;
            const destaque = new Highlight();
            paineis.forEach(p => {
                const andar = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
                    acceptNode: (n) => n.parentElement && !n.parentElement.closest('.dbtFora, .dbtListaFluxos, option, script, style') ?
                        NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
                });
                let n;
                while ((n = andar.nextNode())) {
                    const normal = normalizarBusca(n.nodeValue);
                    termos.forEach(t => {
                        let i = normal.indexOf(t);
                        while (i >= 0) {
                            const faixa = new Range();
                            faixa.setStart(n, i);
                            faixa.setEnd(n, i + t.length);
                            destaque.add(faixa);
                            i = normal.indexOf(t, i + t.length);
                        }
                    });
                }
            });
            CSS.highlights.set('dbt-busca-config', destaque);
        };
        const filtrar = () => {
            const termos = normalizarBusca(campo.value).split(/\s+/).filter(Boolean);
            raiz.querySelectorAll('.dbtFora').forEach(el => el.classList.remove('dbtFora'));
            raizConfig.classList.toggle('dbtBuscando', termos.length > 0);
            if (!termos.length) { realcar([]); raizConfig.classList.remove('dbtNada'); return; }
            const bate = (t) => termos.every(x => t.includes(x));
            let algum = false;
            paineis.forEach(p => {
                // O nome da aba bate: a aba inteira
                const titulo = normalizarBusca(p.dataset.titulo);
                if (bate(titulo)) { algum = true; return; }
                let noPainel = false;
                [...p.children].forEach(bloco => {
                    if (bloco.tagName !== 'FIELDSET') {
                        const ok = bate(`${titulo} ${texto(bloco)}`);
                        if (!ok) bloco.classList.add('dbtFora');
                        noPainel = noPainel || ok;
                        return;
                    }
                    const legenda = bloco.querySelector(':scope > legend');
                    const contexto = `${titulo} ${texto(legenda)}`;
                    if (bate(contexto)) { noPainel = true; return; }                     // o grupo inteiro
                    const linhas = [...bloco.querySelectorAll('tr')];
                    let noGrupo = false;
                    if (linhas.length) {
                        linhas.forEach(tr => {
                            const ok = bate(`${contexto} ${texto(tr)}`);
                            if (!ok) tr.classList.add('dbtFora');
                            noGrupo = noGrupo || ok;
                        });
                        // Sem nenhuma linha: o grupo some; com alguma, o resto do grupo (dicas, prévia) fica
                    } else {
                        noGrupo = bate(`${titulo} ${texto(bloco)}`);
                    }
                    if (!noGrupo) bloco.classList.add('dbtFora');
                    noPainel = noPainel || noGrupo;
                });
                if (!noPainel) p.classList.add('dbtFora');
                algum = algum || noPainel;
            });
            raizConfig.classList.toggle('dbtNada', !algum);
            raiz.querySelector('.dbtPaineis').scrollTop = 0;
            realcar(termos);
        };
        campo.addEventListener('input', filtrar);
        campo.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && campo.value) { e.preventDefault(); e.stopPropagation(); campo.value = ''; filtrar(); }
        });
        return {
            limpar: () => { if (campo.value) { campo.value = ''; filtrar(); } }
        };
    }

    // A janela de configurações ocupa a tela: as abas ficam com a altura que sobra depois do título, das abas e
    // dos botões (até ALTURA_MAX_PAINEL), e a lista de fluxos cresce junto. Mede o que não é aba depois de abrir.
    const LARGURA_MAX_CONFIG = 860;
    const ALTURA_MAX_PAINEL = 640;
    function dimensionarConfig(janela) {
        const raiz = janela.body.dom;
        const painel = raiz.querySelector('.dbtAbaPainel.ativa');
        if (!painel) return;
        const resto = janela.getHeight() - painel.offsetHeight;
        const altura = Math.max(260, Math.min(ALTURA_MAX_PAINEL, alturaAcimaDaBarra() - 16 - resto));
        raiz.querySelectorAll('.dbtAbaPainel').forEach(p => { p.style.height = `${altura}px`; });
        raiz.querySelector('.dbtPaineis').style.height = `${altura}px`;      // na busca, todas as abas rolam juntas aqui
        const lista = raiz.querySelector('.dbtListaFluxos');
        if (lista) lista.style.height = `${Math.max(200, Math.min(420, altura - 150))}px`;
        janela.doLayout();
        if (janela.syncShadow) janela.syncShadow();
        janela.center();
    }

    // Aplica as configurações sem precisar recarregar a página
    function aplicarConfig() {
        aplicarEstilos();
        aplicarAparenciaBotoes(containerBotoes, config);
        if (barraVisivel) atualizarVisibilidadeBarra(true);
        registro.forEach(({ janela, botao }) => {
            const ferramenta = janela.tools && janela.tools['dbt-inicio'];
            if (ferramenta) ferramenta.setDisplayed(config.botaoInicio);
            if (!config.indicadorCarregamento) botao.classList.remove('carregando');
            if (!config.avisarConclusao) botao.classList.remove('concluido');
        });
        if (botaoFluxos) botaoFluxos.setVisible(config.fluxos.ativo);
        reiniciarMonitorFluxos();
        atualizarAvisosTela();
        if (buscaAberta && !config.buscaListas) buscaAberta.fechar(false);
        posicionarBotaoBuscaMenu();
        enviarEstadoTelemetria();
    }

