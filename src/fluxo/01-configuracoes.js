    // ---------------------------------------------------------------------------------------------
    // Configurações (salvas no localStorage do navegador)
    // ---------------------------------------------------------------------------------------------

    const PADRAO = {
        alturaBarra: 32,
        larguraMaxBotao: 200,
        botaoFormato: 'reto',                  // aparência dos botões da barra (chaves de FORMATOS_BOTAO etc.)
        botaoEstilo: 'solido',
        botaoAtivo: 'cor',
        botaoPassarMouse: 'nenhum',
        botaoAbertura: 'nenhum',
        cliqueAtivaMinimiza: false,
        botaoMeioFecha: true,
        indicadorCarregamento: true,
        avisarConclusao: true,
        avisarAposSegundos: 2,
        botaoInicio: true,
        avisosTela: true,                      // destaca as mensagens em vermelho do GeneXus no topo das telas
        avisosTelaSegundos: 3,                 // ... por quanto tempo no meio da tela antes de virar o botão "Aviso"
        buscaListas: true,                     // nossa lista com busca (barra, botão e Alt+F); false = a do navegador
        buscaListasMinimo: 5,                  // ... só nas listas com mais opções que isso
        buscaMenuPosicao: 'barra',             // onde fica o botão da busca no menu (chaves de POSICOES_BUSCA_MENU); o atalho sempre funciona
        documentosOSJanelas: true,             // impressão da OS: documentos marcados em janelas em vez de baixar
        sufixoCopia: ' (Cópia)',
        tutoriaisOcultos: {},
        configuracaoInicial: 0,                // última versão da configuração inicial que o usuário viu (VERSAO_CONFIG_INICIAL)
        temaAlfaAceito: false,                 // aceitou o aviso de versão alfa do tema (libera o menu Tema da engrenagem)
        temaDepuracaoAceita: false,            // aceitou o aviso das opções de depuração do tema
        temaFonteAceita: false,                // aceitou o aviso de fonte/tamanho (libera o menu Fonte da engrenagem)
        telemetria: true,                      // estatísticas de uso anônimas (uma vez por dia; aba Privacidade)
        telemetriaSemIcone: false,             // opt-in: enviar as imagens sem ícone do tema (aba Tema)
        atalhos: {
            proxima: 'Alt+KeyE',
            anterior: 'Alt+KeyQ',
            numero: 'Alt+Shift',              // + 1..9
            minimizar: 'Alt+KeyS',
            inicio: 'Alt+KeyH',
            reabrir: 'Alt+Shift+KeyT',
            duplicar: 'Alt+Shift+KeyD',
            fechar: 'Alt+Shift+KeyW',
            configuracoes: 'Alt+Shift+KeyC',
            buscaLista: 'Alt+KeyF',           // só com uma lista de opções selecionada
            buscaMenu: 'Alt+KeyM'
        },
        fluxos: {
            ativo: false,                      // desligado nas instalações novas (as antigas ficam como estavam: carregarConfig)
            intervaloAtualizacao: 60,          // segundos entre atualizações da tela inicial
            tempoNotificacao: 8,               // segundos que o aviso fica na tela
            pausarAoPassarMouse: true,
            linksAviso: true,                  // clicar num fluxo do aviso abre o fluxo (desligado: clicar em qualquer lugar só fecha)
            notificarAoAbrir: true,            // avisa os fluxos pendentes ao abrir o portal
            notificacaoSistema: false,         // notificação do Windows/sistema com o navegador em segundo plano
            som: false,                        // toca um som quando chegam fluxos novos
            somTipo: 'duplo',                  // chave de SONS_FLUXO
            volume: 100,                       // % (0 a 200)
            notificarDesconhecidos: true,      // fluxos que não estão na lista (ex.: novos no DealerNet)
            desativados: [],                   // códigos (em minúsculas) dos fluxos desmarcados
            personalizados: []                 // códigos ou nomes adicionados pelo usuário
        }
    };

    // Onde fica o botão (lupa) da busca no menu. O atalho (Alt+M) funciona em todas, inclusive "escondido".
    const POSICOES_BUSCA_MENU = {
        barra: 'Na barra de status; com janelas abertas, no começo da barra de tarefas (botão Iniciar)',
        status: 'Sempre na barra de status',
        alto: 'No alto, à esquerda (no lugar do logotipo)',
        oculto: 'Escondido (só o atalho)'
    };

    const DESCRICAO_ATALHOS = {
        proxima: 'Ir para a janela da direita',
        anterior: 'Ir para a janela da esquerda',
        numero: 'Ir para a janela 1 a 9 (+ número)',
        minimizar: 'Minimizar a janela ativa',
        inicio: 'Voltar a janela ativa para a página inicial',
        reabrir: 'Reabrir a última janela fechada',
        duplicar: 'Duplicar a janela ativa',
        fechar: 'Fechar a janela ativa',
        configuracoes: 'Abrir as configurações',
        buscaLista: 'Buscar na lista de opções selecionada',
        buscaMenu: 'Buscar uma tela no menu'
    };

    // Já havia configuração salva quando a página abriu: quem já usava o Dealer/Fluxo (a configuração inicial avisa
    // das novidades e mostra o que a pessoa já tinha escolhido)
    let tinhaConfigSalva = false;

    let config = carregarConfig();

    // Cria um elemento sem innerHTML (o texto entra sempre como texto, nunca como HTML):
    // elemento(document, 'span', { className: 'x', title: '...', dataset: { chave: 'y' } }, 'texto', outroElemento)
    function elemento(doc, tag, props = {}, ...filhos) {
        const el = doc.createElement(tag);
        for (const [chave, valor] of Object.entries(props)) {
            if (chave === 'dataset') Object.assign(el.dataset, valor);
            else if (chave in el) el[chave] = valor;
            else el.setAttribute(chave, valor);
        }
        filhos.flat().forEach(f => { if (f !== null && f !== undefined && f !== false) el.append(f); });
        return el;
    }

    function copiar(objeto) {
        return JSON.parse(JSON.stringify(objeto));
    }

    function carregarConfig() {
        let salvo = {};
        try {
            salvo = JSON.parse(localStorage.getItem(CHAVE_CONFIG)) || {};
        } catch (e) {
            salvo = {};
        }
        if (Object.keys(salvo).length) tinhaConfigSalva = true;
        const padrao = copiar(PADRAO);
        // Até a 1.1.0 a notificação de fluxos vinha ligada. Quem já usava (tem configuração salva) e nunca mexeu
        // nela continua com ela ligada; só as instalações novas começam com ela desligada.
        if (Object.keys(salvo).length && !(salvo.fluxos && 'ativo' in salvo.fluxos)) {
            salvo.fluxos = { ...(salvo.fluxos || {}), ativo: true };
        }
        return {
            ...padrao,
            ...salvo,
            atalhos: { ...padrao.atalhos, ...(salvo.atalhos || {}) },
            fluxos: { ...padrao.fluxos, ...(salvo.fluxos || {}) },
            tutoriaisOcultos: { ...(salvo.tutoriaisOcultos || {}) }
        };
    }

    function salvarConfig(novo) {
        config = novo;
        try {
            localStorage.setItem(CHAVE_CONFIG, JSON.stringify(novo));
        } catch (e) {
            console.error(`[${NOME_SCRIPT}] Não foi possível salvar as configurações`, e);
        }
        aplicarConfig();
    }

