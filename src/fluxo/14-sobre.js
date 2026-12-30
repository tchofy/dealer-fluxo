    // ---------------------------------------------------------------------------------------------
    // Aba "Sobre": versões, autor, contato e doação opcional por Pix (QR code e "copia e cola"). Só aparece nessa aba:
    // nada é cobrado, nada depende disso e nenhum aviso pede doação.
    // ---------------------------------------------------------------------------------------------
    // ==== Pix (gerado por extensao/gerar_pix.py, não editar aqui) ====
    const PIX_COPIA_E_COLA = '00020126580014BR.GOV.BCB.PIX01367cd8e5d6-030c-487a-b111-ea27ee04777e5204000053039865802BR5918Igor Lima Sant Ana6009SAO PAULO621405104XrDyyVUOS6304A637';
    const PIX_QR = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOQAAADkAQAAAACgLLUgAAACX0lEQVR42u2ZS24DMQxDeQPd/5a6gSqSns6ki+4YoEWCAjPx80LRl3Yxv3waH/r3KYBCo7uAruG3KS6Gae1fVc/u4Ap3o7iYpvteejZfl62BfHsDXWesPUW81qyJb6K7ON3rDhCdxTQdrdAFxdXdVvMSowxVsH9+XnIyQ1VPGwcGYbTYNOpRgxla7ex2xoGRn7ZbolSF7RBUqb6ZDcCEqbzA377ZZnvADV1pSgPAXKN9LLPiA2kK9ZTmEuSK0mPydF2w/YQvG3ztpGUTpqXFZpJrYLDE0ZdVQTpqYfwuy5x5XWkqa5jn7TxQkWtLlmLUSPitWNuaHNyfpjhCoLmT6ce0R5wy7vrxtklIjTVM1TsZeXYVQN1l8N29Y1TxL8BZBzmi7i4ao1Rd9rqGBtrWXd0sRllPFEGn4Ni4p+5pFaPQeGxVNceUsv2ushiV6GnZ4hc1uDrRz1ErHkZDBvbR149sD1FNjaNIlOZVD62So64pPyiwR9O50pRx0NnpjEfgtNYwbU8mtxEpIKmCW/WF6Ck1677LSFwgR+Fji2e0hqSa6nfPSVGtc1UqxCeLUTcPU0kCT0eJH57RmQ5hqtjLBVbadENZDEYprD3avQw61UiahKkdQEWiWwEJQKddljoAOApM3lFCVJpCPVRDi/FXyk/FKXvIfdHjMwUep6cUnTk3XCccSgM6I0x9qybp4wPbSGK/3LklqFsI00xRV3Er8dPUB1NcKW/Z+x4KX1zyYg1OwX4LbZ3/eWqDDud9d+8c1QWab0Cqj8yshwoKUd2qSeSqwpR8uuwK089/Af4x/QIu/YZ7lsr5mQAAAABJRU5ErkJggg==';   // versão 8, correção M
    const PIX_QR_TAMANHO = 228;   // px, mostrado sem redimensionar
    // ==== fim do Pix ====

    // Novidades de cada versão (a mais nova primeiro), mostradas na aba Sobre. Uma entrada por versão publicada,
    // em linguagem de usuário; o mesmo texto serve para a mensagem da tag v<versão> (notas da versão no GitHub).
    const NOVIDADES = [
        ['2.0.6', [
            'Tema: ícones para mais 12 botões e imagens relatados na 2.0.5 (Pagamento Dia, Locação, Pedido FEI, Produto Balcão, faturamento de peças Fiat)',
            'Tema: as bolinhas de resposta das Pesquisas de Pós-Venda, que eram imagens, agora são botões de opção com o visual de cada tema (inclusive GTA VI e Cyberpunk 2077)',
        ]],
        ['2.0.5', [
            'Tema: ícones para mais 19 botões e imagens relatados na 2.0.4 (atendimento do veículo, lote contábil, filtro de seleção, estoque, avaliação de usados)',
            'Tema: situações que só mudavam de cor agora também mudam de forma (sinais, bandeiras, marcado e desmarcado, requisição de produtos, serviços da OS, entregar e receber)',
            'Tema: desenhos revisados e mais fiéis aos originais (transferência, PDF, Word, carrinho, perguntas, horário, feriado, etiqueta, regime especial)',
            'Tema: botões com o texto certo: "Comprar" aparecia como "Proposta", um "Confirmar" aparecia só como disquete e "Consultar Agendamento Ford" saía cortado',
            'Tema: botões sem ícone próprio ganham um ícone que combina com a ação ("Excluir Cliente" aparecia com o de adicionar)',
        ]],
        ['2.0.4', [
            'Tema: o Tab não volta mais para o mesmo campo (ex.: código em Cadastro > Produto > Produto), e Enter nos botões do tema funciona (antes só o Espaço)',
            'Tema: relatórios muito grandes (ex.: O.S. de quase 2 anos) não travam mais a aba nem esgotam a memória',
            'Tema: Consulta Agendamento Diário com cor e desenho por situação (agendado, em OS, atrasado, indisponível...), também na legenda',
            'Tema: filtros da esquerda em Veículo > Estoque, paginação de CRM > Pesquisa e botões dos tipos da OS (C1, R5, R6) com visual novo',
            'Janelas maximizadas voltam a ocupar a tela toda depois de trocar o tema (antes sobrava um vão embaixo)',
            'Tema: ícones para mais 26 botões e imagens relatados na 2.0.3',
        ]],
        ['2.0.3', [
            'Tema: ícones para mais 15 botões e imagens relatados na 2.0.2 (Filtro Seleção, tesouraria, conciliação, OS, comercialização de veículos, markup)',
        ]],
        ['2.0.2', [
            'Tema: ícones para mais de 60 botões e imagens (cadastro do veículo, pessoa e análise de crédito, tesouraria, notas e OS, balcão), relatados por quem usa',
            'Tema: na tesouraria, o saldo do documento controlado também aparece pela forma do saco de dinheiro (cheio, pela metade, vazio), não só pela cor',
        ]],
        ['2.0.1', [
            'Tema de cores: telas com grades grandes (ex. Estoque de veículos com 100 registros) não travam mais ao consultar; antes o navegador podia ficar parado por dezenas de segundos',
        ]],
        ['2.0.0', [
            'Configuração inicial em 5 passos (aparência, barra de tarefas, avisos e buscas), para todos: quem já usava vê as próprias configurações e pode revisar o que é novo',
            'Escolha do tema de cores com amostras e prévia na hora, na configuração inicial e na aba Tema',
            'Configurações com visual novo, igual ao da configuração inicial, e botões [?] com explicação e animação de cada função',
            'Com as configurações abertas, a barra fica à vista (com um botão "D/F Configurações"): o estilo e a altura dos botões mudam na hora',
            'O indicador de carregamento não fica mais girando depois de um download (ex.: botão Excel de Títulos Emitidos a Receber)',
            'Documentos da OS em janelas: com o servidor lento, a janela não fica mais vazia (espera o portal e mostra o PDF)',
            'Tema: ícones para os botões da tela de Títulos (Imprimir Boleto, Recorrência, Cartão, Fatura, Instrução e Ocorrência Bancária, Rastreabilidade, Rateio, Validar e outros)',
            'Os temas especiais (GTA VI, Cyberpunk 2077) só carregam quando estão em uso',
            'GTA VI e Cyberpunk 2077: caixas de marcar, opções e chaves no estilo de cada jogo (também nas telas do DealerNet)',
            'Uma versão só para a extensão e o tema; aba Sobre com estas novidades e o link do código no GitHub'
        ]],
        ['1.3.1', [
            'Relatórios: o aviso "Aguarde" virou uma janela no meio da área do relatório, que some assim que o relatório carrega',
            'Temas especiais (GTA VI e Cyberpunk 2077) num grupo próprio, "Especiais", com visual completo',
            'Tela de boas-vindas avisa que tudo é feito só neste computador: nada muda para a empresa nem no banco de dados',
            'Tema: lixeira no lugar do "Limpar Filtro" nas grades, ícone para o botão TXT dos relatórios'
        ]],
        ['1.3.0', [
            'Busca no menu (Alt+M): ache qualquer tela pelo nome, com o caminho no menu; tolera erros de digitação e lista as recentes',
            'Botão de busca na barra de status e, com janelas abertas, no começo da barra de tarefas (como um botão Iniciar)',
            'Novos temas especiais: GTA VI e Cyberpunk 2077',
            'Janela maximizada fica com os cantos retos'
        ]]
    ];

    function htmlNovidades() {
        const html = Ext.util.Format.htmlEncode;
        return NOVIDADES.map(([versao, itens], i) => `
                    <details class="dbtNovidade"${i === 0 ? ' open' : ''}>
                        <summary>Versão ${versao}${versao === VERSAO_FLUXO ? ' (esta)' : ''}</summary>
                        <ul>${itens.map(t => `<li>${html(t)}</li>`).join('')}</ul>
                    </details>`).join('') + `
                    <p class="dbtDica">Versões anteriores e o histórico completo: <a href="${ENDERECO_CODIGO}/releases" target="_blank" rel="noopener">notas das versões no GitHub</a>.</p>`;
    }

    function htmlConfigSobre() {
        return `
                <div class="dbtAbaPainel" data-painel="sobre">
                <div class="dbtSobre">
                    <div class="dbtSobreNome">${NOME_EXIBICAO}</div>
                    <div class="dbtSobreVersoes">Versão ${VERSAO_FLUXO}</div>
                    <p>Esta janela é do <b>${NOME_EXIBICAO}</b>, uma extensão gratuita e não oficial para o DealerNet Workflow,
                        desenvolvida por <b>Igor Lima</b>. Ela não tem relação com a DealerNet.</p>
                    <p>Dúvidas, sugestões ou problemas: <a href="mailto:${CONTATO}">${CONTATO}</a></p>
                    <p><b>Código aberto:</b> o código está no <a href="${ENDERECO_CODIGO}" target="_blank" rel="noopener">GitHub</a>.
                        Quem quiser contribuir (correções, ícones, temas, ideias) pode abrir uma issue ou um pull request por lá.</p>
                    <p class="dbtDica">Código sob a licença GPL-3.0. <a href="${ENDERECO_PRIVACIDADE}" target="_blank" rel="noopener">Política de privacidade</a>.</p>
                </div>
                <fieldset class="dbtNovidades">
                    <legend>Novidades</legend>${htmlNovidades()}
                </fieldset>
                <fieldset class="dbtDoacoes">
                    <legend>Doações</legend>
                    <p>Se o ${NOME_EXIBICAO} facilita o seu dia, considere fazer uma doação. É totalmente opcional e pode ser de
                        qualquer valor. <b>Nenhum recurso vai ficar bloqueado por doação:</b> tudo o que existe hoje, e o que vier
                        depois, continua gratuito para todos.</p>
                    <img class="dbtPixQr" alt="QR code do Pix" width="${PIX_QR_TAMANHO}" height="${PIX_QR_TAMANHO}">
                    <p class="dbtCentro">Aponte a câmera do celular (ou o app do banco) para o QR code, ou use o Pix copia e cola:</p>
                    <div class="dbtPixCopia">
                        <input type="text" readonly class="dbtPixCodigo" aria-label="Pix copia e cola">
                        <button type="button" class="dbtBotao" data-copiar-pix>Copiar</button>
                    </div>
                    <p class="dbtDica dbtCentro">Obrigado! &#128578;</p>
                </fieldset>
                </div>`;
    }

    function configurarSobre(raiz) {
        const qr = raiz.querySelector('.dbtPixQr');
        const codigo = raiz.querySelector('.dbtPixCodigo');
        const botao = raiz.querySelector('[data-copiar-pix]');
        if (!qr || !codigo || !botao) return;
        qr.src = PIX_QR;
        codigo.value = PIX_COPIA_E_COLA;
        codigo.addEventListener('focus', () => codigo.select());
        botao.addEventListener('click', () => {
            copiarTexto(document, PIX_COPIA_E_COLA).then(() => { botao.textContent = 'Copiado!'; },
                                                          () => { botao.textContent = 'Não consegui copiar'; });
            setTimeout(() => { botao.textContent = 'Copiar'; }, 1800);
        });
    }

    function mensagemTelemetria(dados) {
        try {
            document.dispatchEvent(new CustomEvent('dealerfluxo:telemetria', { detail: JSON.stringify(dados) }));
        } catch (e) { /* sem a ponte: nada a fazer */ }
    }

    // Pergunta ao fundo da extensão; responde null se ele não responder (sem a extensão, por exemplo)
    function pedirTelemetria(tipo, extra = {}, limite = 2500) {
        return new Promise((resolver) => {
            const id = `t${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
            const ouvir = (evento) => {
                let r;
                try { r = JSON.parse(evento.detail); } catch (e) { return; }
                if (!r || r.id !== id) return;
                document.removeEventListener('dealerfluxo:telemetria-resposta', ouvir);
                clearTimeout(timer);
                resolver(r.resposta);
            };
            const timer = setTimeout(() => {
                document.removeEventListener('dealerfluxo:telemetria-resposta', ouvir);
                resolver(null);
            }, limite);
            document.addEventListener('dealerfluxo:telemetria-resposta', ouvir);
            mensagemTelemetria({ tipo, id, ...extra });
        });
    }

    function faixaTela() {
        const largura = (window.screen && window.screen.width) || window.innerWidth;
        return largura <= 1366 ? '1366' : largura <= 1680 ? '1600' : largura <= 1920 ? '1920' : 'maior';
    }

    function estadoTelemetria() {
        const T = apiTema();
        const dados = {
            tela: faixaTela(),
            dominio: /(^|\.)dealernetworkflow\.com\.br$/i.test(location.hostname) ? 'padrao' : 'outro',
            alturaBarra: config.alturaBarra
        };
        let versaoTema, semIconeItens;
        if (T) {
            const c = T.config();
            Object.assign(dados, { tema: c.tema, imagens: c.imagens !== false });
            if ('fonte' in c) Object.assign(dados, { fonte: c.fonte, tamanho: c.tamanho });
            versaoTema = T.versao;
            if (config.telemetria && config.telemetriaSemIcone && typeof T.semIcone === 'function') {
                semIconeItens = T.semIcone().map(e => [e.arquivo, e.dica, e.tela, e.situacao]);
            }
        }
        return { tipo: 'estado', ativo: !!config.telemetria, semIcone: !!(config.telemetria && config.telemetriaSemIcone),
                 dados, versaoTema, semIconeItens };
    }

    let timerEstadoTelemetria = 0;
    function enviarEstadoTelemetria() {
        clearTimeout(timerEstadoTelemetria);
        timerEstadoTelemetria = setTimeout(() => mensagemTelemetria(estadoTelemetria()), 1000);
    }

    function contarTelemetria(nome) {
        if (config.telemetria) mensagemTelemetria({ tipo: 'contar', nome });
    }

    function iniciarTelemetria() {
        enviarEstadoTelemetria();
        setInterval(enviarEstadoTelemetria, 10 * 60 * 1000);   // a lista de imagens sem ícone cresce enquanto navega
        const T = apiTema();
        if (T && typeof T.aoMudar === 'function') T.aoMudar(enviarEstadoTelemetria);
    }

    // Texto curto do que vai e do que não vai (aviso, aba Privacidade)
    const TEXTO_TELEMETRIA = `
        <p>Uma vez por dia, o ${NOME_EXIBICAO} envia estatísticas de uso <b>anônimas</b>: versão, navegador, sistema,
            faixa da largura da tela, se o DealerNet está no endereço padrão, altura da barra e as escolhas de tema e fonte.
            Servem para saber quantas pessoas usam e como melhorar a extensão.</p>
        <p><b>Nunca</b> são enviados: usuário, empresa, endereço do DealerNet, conteúdo das telas, mensagens, buscas,
            nenhum identificador nem o IP.</p>`;

    // Aviso de uma vez só (novos usuários e quem atualizou), com a opção ali mesmo
    // forcar (menu Tutoriais das configurações): só o texto; a opção fica na aba Privacidade da própria janela
    function mostrarAvisoTelemetria(forcar = false) {
        if (forcar === true) {
            const janela = new Ext.Window({
                title: 'Estatísticas de uso anônimas', width: 520, autoHeight: true, modal: true, resizable: false,
                cls: 'barraTarefasJanela', bodyStyle: 'padding: 12px 14px; background: #fff;',
                html: `<div class="barraTarefasTutorial">${TEXTO_TELEMETRIA}
                           <p style="color:#777">Para ligar ou desligar, use a aba Privacidade das configurações.
                               <a href="${ENDERECO_PRIVACIDADE}" target="_blank" rel="noopener">Política de privacidade</a></p></div>`,
                buttonAlign: 'right',
                buttons: [{ text: 'OK', handler: () => janela.close() }]
            });
            janela.show();
            encaixarNaTela(janela);
            return;
        }
        if (config.tutoriaisOcultos.privacidade) return;
        const janela = new Ext.Window({
            title: 'Estatísticas de uso anônimas',
            width: 520,
            autoHeight: true,
            modal: true,
            resizable: false,
            cls: 'barraTarefasJanela',
            bodyStyle: 'padding: 12px 14px; background: #fff;',
            html: `<div class="barraTarefasTutorial">${TEXTO_TELEMETRIA}
                       <label class="dbtAceiteTelemetria"><input type="checkbox" id="dbtAvisoTelemetria" ${config.telemetria ? 'checked' : ''}>
                           Enviar estatísticas de uso anônimas</label>
                       <p style="color:#777">Dá para mudar depois em ⚙ &gt; Configurações &gt; Privacidade.
                           <a href="${ENDERECO_PRIVACIDADE}" target="_blank" rel="noopener">Política de privacidade</a></p></div>`,
            buttonAlign: 'right',
            buttons: [{ text: 'OK', handler: () => janela.close() }],
            listeners: {
                beforeclose: () => {
                    const caixa = document.getElementById('dbtAvisoTelemetria');
                    const novo = copiar(config);
                    novo.telemetria = !!(caixa && caixa.checked);
                    novo.tutoriaisOcultos.privacidade = true;
                    salvarConfig(novo);
                }
            }
        });
        janela.show();
        encaixarNaTela(janela);
    }

    // Mostra quando nenhuma outra janela do Dealer/Fluxo (boas-vindas, configurações) estiver aberta
    function quandoSemJanelas(fn) {
        const timer = setInterval(() => {
            if (document.querySelector('.x-window.barraTarefasJanela')) return;
            clearInterval(timer);
            fn();
        }, 1000);
    }

    function htmlConfigPrivacidade() {
        return `
                <div class="dbtAbaPainel" data-painel="privacidade">
                <fieldset>
                    <legend>Estatísticas de uso anônimas</legend>
                    <div class="dbtTextoPrivacidade">${TEXTO_TELEMETRIA}</div>
                    <table>
                        <tr><td>Enviar estatísticas de uso anônimas (uma vez por dia)</td>
                            <td><input type="checkbox" name="telemetria" ${config.telemetria ? 'checked' : ''}></td></tr>
                    </table>
                    <div class="dbtSituacaoTelemetria dbtDica"></div>
                    <button type="button" class="dbtBotao" data-telemetria-previa>Ver o que será enviado</button>
                    <a href="${ENDERECO_PRIVACIDADE}" target="_blank" rel="noopener">Política de privacidade</a>
                    <div class="dbtDica">O que é de hoje só é enviado a partir de amanhã. Desligar apaga o que ainda não foi enviado.
                        A opção de enviar as imagens sem ícone do tema fica na aba Tema.</div>
                </fieldset>
                </div>`;
    }

    // Situação vinda do fundo da extensão: empresa desligou, Firefox não permite, sem a extensão
    function configurarPrivacidade(raiz) {
        const situacao = raiz.querySelector('.dbtSituacaoTelemetria');
        const caixa = raiz.querySelector('[name="telemetria"]');
        const semIconeNota = raiz.querySelector('.dbtSemIconeFirefox');
        pedirTelemetria('situacao').then((c) => {
            if (!situacao || !raiz.isConnected) return;
            if (!c) {
                situacao.textContent = 'Sem a extensão do navegador, nada é enviado.';
                return;
            }
            if (c.bloqueadoEmpresa) {
                situacao.textContent = 'Desligado pela empresa (política do navegador).';
                if (caixa) caixa.disabled = true;
            } else if (c.firefox && !c.uso) {
                situacao.textContent = 'O Firefox não está permitindo o envio (about:addons > Dealer/Fluxo > Permissões).';
            }
            if (semIconeNota && c.firefox && !c.semIcone && !c.bloqueadoEmpresa) {
                semIconeNota.innerHTML = ' No Firefox, também é preciso permitir: <a href="#" data-abrir-opcoes>abrir as opções da extensão</a>.';
            }
        });
        raiz.addEventListener('click', (e) => {
            if (e.target.closest('[data-abrir-opcoes]')) {
                e.preventDefault();
                mensagemTelemetria({ tipo: 'abrirOpcoes' });
            }
        });
        const previa = raiz.querySelector('[data-telemetria-previa]');
        if (previa) previa.addEventListener('click', mostrarPreviaTelemetria);
    }

    async function mostrarPreviaTelemetria() {
        mensagemTelemetria(estadoTelemetria());                    // o fundo guarda o estado de agora antes
        await new Promise(r => setTimeout(r, 300));
        const previa = await pedirTelemetria('previa');
        const html = Ext.util.Format.htmlEncode;
        let corpo;
        if (!previa) {
            corpo = '<p>Sem a extensão do navegador, nada é enviado.</p>';
        } else if (!previa.ativo) {
            corpo = '<p>As estatísticas de uso estão desligadas: nada será enviado.</p>';
        } else {
            const partes = { estatisticas: previa.ping, imagensSemIcone: previa.semIcone || undefined };
            corpo = `<p class="dbtDica" style="margin:0 0 6px">Para <b>${html(previa.endereco)}</b>, um envio por dia
                         (os dados de hoje vão a partir de amanhã). Exatamente isto:</p>
                     <textarea class="dbtSemIcone" readonly wrap="off">${html(JSON.stringify(partes, null, 2))}</textarea>`;
        }
        const janela = new Ext.Window({
            title: 'O que será enviado',
            width: 640,
            autoHeight: true,
            modal: true,
            resizable: false,
            cls: 'barraTarefasJanela',
            bodyStyle: 'padding: 10px; background: #fff;',
            html: `<div class="barraTarefasConfig dbtModerno">${corpo}</div>`,
            buttonAlign: 'right',
            buttons: [{ text: 'Fechar', handler: () => janela.close() }]
        });
        janela.show();
        encaixarNaTela(janela);
    }

