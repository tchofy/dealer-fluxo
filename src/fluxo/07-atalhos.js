    // ---------------------------------------------------------------------------------------------
    // Atalhos de teclado
    // ---------------------------------------------------------------------------------------------

    const TECLAS_MODIFICADORAS = ['Control', 'Alt', 'Shift', 'Meta', 'AltGraph', 'OS'];

    function modificadoresDoEvento(e) {
        const partes = [];
        if (e.ctrlKey) partes.push('Ctrl');
        if (e.altKey) partes.push('Alt');
        if (e.shiftKey) partes.push('Shift');
        if (e.metaKey) partes.push('Meta');
        return partes.join('+');
    }

    function comboDoEvento(e) {
        if (TECLAS_MODIFICADORAS.includes(e.key) || !e.code) return null;
        const mods = modificadoresDoEvento(e);
        return mods ? `${mods}+${e.code}` : e.code;
    }

    function digitoDoEvento(e) {
        const m = e.code && e.code.match(/^(?:Digit|Numpad)([1-9])$/);
        return m ? Number(m[1]) : null;
    }

    const NOMES_TECLAS = {
        ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
        PageUp: 'PgUp', PageDown: 'PgDn', Escape: 'Esc', Space: 'Espaço',
        Backquote: '`', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/',
        Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', IntlRo: '/'
    };

    function nomeAtalho(combo, ehNumero) {
        if (!combo) return '';
        const partes = combo.split('+').map(p => NOMES_TECLAS[p] || p.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num '));
        return ehNumero ? `${partes.join('+')}+[1-9]` : partes.join('+');
    }

    const ACOES_ATALHO = {
        proxima: () => irParaVizinha(1),
        anterior: () => irParaVizinha(-1),
        minimizar: () => { const j = janelaAtiva(); if (j) minimizarJanela(j); },
        inicio: () => { const j = janelaAtiva(); if (j) irParaInicio(j); },
        reabrir: () => reabrirFechada(0),
        duplicar: () => { const j = janelaAtiva(); if (j) duplicarJanela(j); },
        fechar: () => { const j = janelaAtiva(); if (j) fecharJanela(j); },
        configuracoes: () => abrirConfiguracoes(),
        buscaMenu: () => abrirBuscaMenu()
    };

    // Recebe o keydown do portal e de todos os iframes (fase de captura, antes da própria tela)
    function tratarTecla(e) {
        if (e.target && e.target.classList && e.target.classList.contains('dbtAtalho')) return;  // gravando atalho

        const combo = comboDoEvento(e);
        if (!combo) return;

        let acao = null;
        const digito = digitoDoEvento(e);
        if (digito && config.atalhos.numero && modificadoresDoEvento(e) === config.atalhos.numero) {
            acao = () => irParaNumero(digito);
        } else {
            const nome = Object.keys(ACOES_ATALHO).find(n => config.atalhos[n] && config.atalhos[n] === combo);
            if (nome) acao = ACOES_ATALHO[nome];
            // Busca na lista: só com uma lista de opções em foco; fora dela a tecla segue para o navegador/tela
            if (config.atalhos.buscaLista === combo && listaComBusca(e.target)) {
                const lista = e.target;
                acao = () => abrirBuscaLista(lista);
            }
        }
        if (!acao) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        acao();
    }

