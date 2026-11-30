    // ---------------------------------------------------------------------------------------------
    // Tema, ícones e estilos
    // ---------------------------------------------------------------------------------------------

    const TEMAS = {
        /*Variações de cores de acordo com o tema que a concessionária usa*/
        'blue':   { corPadrao: '#E1E9F2', corTexto: '#15428B', corAtivo: '#7DA2CE', corTextoAtivo: '#FFFFFF' },
        'gray':   { corPadrao: '#F0F0F0', corTexto: '#333333', corAtivo: '#707070', corTextoAtivo: '#FFFFFF' },
        'green':  { corPadrao: '#E4F3E1', corTexto: '#275C1E', corAtivo: '#7AB269', corTextoAtivo: '#FFFFFF' },
        'orange': { corPadrao: '#FFF1E8', corTexto: '#873202', corAtivo: '#F1A161', corTextoAtivo: '#FFFFFF' },
        'purple': { corPadrao: '#F0E8F4', corTexto: '#4A1B6B', corAtivo: '#9B6DB6', corTextoAtivo: '#FFFFFF' },
        'volks':  { corPadrao: '#E8EEF7', corTexto: '#00195C', corAtivo: '#001E85', corTextoAtivo: '#FFFFFF' }
    };

    // Aparência dos botões da barra: cada escolha vira uma classe no #barraDeTarefas (dbtf-<formato>,
    // dbte-<estilo>, dbta-<ativo>, dbth-<passar o mouse>, dbtn-<abertura>), e o CSS de todas as combinações fica
    // em estilosBotoesBarra(). A prévia da aba Barra usa as mesmas classes e regras.
    const FORMATOS_BOTAO = {
        reto: 'Reto', arredondado: 'Cantos arredondados', pilula: 'Pílula', folha: 'Folha', aba: 'Aba pendurada',
        chanfrado: 'Cantos chanfrados', seta: 'Seta', divisa: 'Setas encaixadas', pontas: 'Pontas dos dois lados',
        etiqueta: 'Etiqueta', inclinado: 'Inclinado', circulo: 'Círculo (só as iniciais)'
    };
    const ESTILOS_BOTAO = {
        solido: 'Sólido', gradiente: 'Gradiente', brilhante: 'Brilhante', relevo: 'Relevo (3D)', vidro: 'Vidro fosco',
        sombra: 'Com sombra', contorno: 'Só o contorno', plano: 'Plano (sem borda)'
    };
    const ATIVOS_BOTAO = {
        cor: 'Cor de destaque', linha: 'Cor e linha embaixo', sublinhado: 'Só uma linha embaixo', invertido: 'Cores invertidas',
        aceso: 'Aceso (neon)', pulsar: 'Pulsando', levantado: 'Levantado'
    };
    const PASSAR_MOUSE_BOTAO = {
        nenhum: 'Nenhum', clarear: 'Clarear', escurecer: 'Escurecer', levantar: 'Levantar', crescer: 'Crescer',
        reflexo: 'Reflexo passando', sublinhar: 'Sublinhar', balancar: 'Balançar'
    };
    const ABERTURAS_BOTAO = {
        nenhum: 'Nenhum', aparecer: 'Aparecer aos poucos', subir: 'Subir', saltar: 'Saltar', deslizar: 'Deslizar da esquerda'
    };
    // Combinações prontas: [nome, formato, estilo, ativo, passar o mouse, abertura]
    const PREDEFINICOES_BOTAO = {
        classico:    ['Clássico (o original)', 'reto', 'solido', 'cor', 'nenhum', 'nenhum'],
        moderno:     ['Moderno', 'arredondado', 'gradiente', 'cor', 'levantar', 'subir'],
        abas:        ['Abas', 'aba', 'relevo', 'linha', 'clarear', 'deslizar'],
        setas:       ['Setas', 'divisa', 'brilhante', 'cor', 'reflexo', 'deslizar'],
        neon:        ['Neon', 'pilula', 'contorno', 'aceso', 'crescer', 'aparecer'],
        vidro:       ['Vidro', 'arredondado', 'vidro', 'levantado', 'levantar', 'aparecer'],
        etiquetas:   ['Etiquetas', 'etiqueta', 'sombra', 'invertido', 'balancar', 'saltar'],
        minimalista: ['Minimalista', 'reto', 'plano', 'sublinhado', 'sublinhar', 'aparecer'],
        folhas:      ['Folhas', 'folha', 'gradiente', 'pulsar', 'reflexo', 'saltar'],
        bolinhas:    ['Bolinhas', 'circulo', 'brilhante', 'aceso', 'crescer', 'saltar'],
        retro:       ['Retrô', 'chanfrado', 'relevo', 'invertido', 'escurecer', 'nenhum']
    };
    const CAMPOS_APARENCIA = [
        ['botaoFormato', 'dbtf', FORMATOS_BOTAO], ['botaoEstilo', 'dbte', ESTILOS_BOTAO], ['botaoAtivo', 'dbta', ATIVOS_BOTAO],
        ['botaoPassarMouse', 'dbth', PASSAR_MOUSE_BOTAO], ['botaoAbertura', 'dbtn', ABERTURAS_BOTAO]
    ];

    // Troca as classes de aparência de um container (a barra ou a prévia) pelas da escolha (um config ou parecido)
    function aplicarAparenciaBotoes(container, escolha) {
        if (!container) return;
        CAMPOS_APARENCIA.forEach(([nome, prefixo, opcoes]) => {
            [...container.classList].filter(c => c.startsWith(prefixo + '-')).forEach(c => container.classList.remove(c));
            const valor = opcoes[escolha[nome]] ? escolha[nome] : PADRAO[nome];
            container.classList.add(`${prefixo}-${valor}`);
        });
    }

    // Iniciais do título da janela, para o formato "Círculo" ("Cadastro de Pessoas" -> "CP", "Pessoas" -> "PE")
    function iniciaisTitulo(titulo) {
        const palavras = String(titulo || '').replace(/\([^)]*\)/g, ' ').split(/[^0-9A-Za-zÀ-ÖØ-öø-ÿ]+/)
            .filter(p => p && !/^(de|da|do|das|dos|e|a|o|em|na|no|para|por|com)$/i.test(p));
        if (!palavras.length) return '?';
        return (palavras.length === 1 ? palavras[0].slice(0, 2) : palavras[0][0] + palavras[1][0]).toUpperCase();
    }

    // Detecta o tema pela configuração do portal ou, se não houver, pelo CSS carregado (xtheme-<nome>.css)
    function detectarTema() {
        const doConfig = oW5Portal.config && oW5Portal.config.layout && oW5Portal.config.layout.theme;
        if (doConfig && TEMAS[doConfig]) return { nome: doConfig, ...TEMAS[doConfig] };
        for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
            const m = link.href.match(/xtheme-(\w+)\.css/);
            if (m && TEMAS[m[1]]) return { nome: m[1], ...TEMAS[m[1]] };
        }
        return { nome: 'blue', ...TEMAS.blue };
    }

    // O tema "volks" muda bastante o portal (barras maiores, ícones do Font Awesome em vez de imagens)
    function temaEhVolks() {
        return temaAtual && temaAtual.nome === 'volks';
    }

    // Ícones dos menus (SVG desenhado na cor do tema)
    const ICONES = {
        minimizar: '<path d="M3.5 12.5h9" stroke-width="2"/>',
        restaurar: '<rect x="2.5" y="5.5" width="8" height="8" rx="1"/><path d="M5.5 5.5v-3h8v8h-3"/>',
        inicio: '<path d="M2 8.5 8 3l6 5.5"/><path d="M4 7.3v6.2h3v-3.5h2v3.5h3V7.3"/>',
        duplicar: '<rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M3.5 10.5h-1v-8h8v1"/>',
        fechar: '<path d="M4 4l8 8M12 4l-8 8" stroke-width="1.8"/>',
        reabrir: '<path d="M4 6.5h6a3.5 3.5 0 0 1 0 7H6"/><path d="M6.5 3.5 3.5 6.5l3 3"/>',
        assistente: '<path d="M2.5 13.5 9.5 6.5"/><path d="M8 5l3 3"/><path d="M12 1.5v3M10.5 3h3M13.5 7v2M12.5 8h2M5.5 1.5v2M4.5 2.5h2"/>',
        configuracoes: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2M3.4 3.4l1.6 1.6M11 11l1.6 1.6M3.4 12.6 5 11M11 5l1.6-1.6"/>',
        sino: '<path d="M4 11V7.5a4 4 0 0 1 8 0V11l1.5 1.5h-11z"/><path d="M6.5 14.5h3"/>',
        ajuda: '<circle cx="8" cy="8" r="6.3"/><path d="M6 6.2a2 2 0 1 1 2.7 1.9c-.5.2-.7.6-.7 1.2M8 11.4v.3"/>',
        caixa: '<path d="M2 9h3.5l1 2h3l1-2H14"/><path d="M2 9l2-5.5h8L14 9v4.5H2z"/>',
        fonte: '<path d="M2.5 13.5 6 3.5h1l3.5 10M3.8 10h5.4"/><path d="M11 9.5h3M12.5 8v5.5"/>',
        barra: '<rect x="1.5" y="3" width="13" height="10" rx="1.2"/><path d="M1.5 10h13M3.5 11.5h2.5M7.5 11.5h2.5"/>',
        janelas: '<rect x="1.5" y="2.5" width="13" height="11" rx="1.2"/><path d="M1.5 5.5h13"/>',
        teclado: '<rect x="1" y="4" width="14" height="8.5" rx="1.2"/><path d="M3.5 6.8h.01M6 6.8h.01M8.5 6.8h.01M11 6.8h.01M12.5 6.8h.01M4.5 10h7" stroke-width="1.6"/>',
        cadeado: '<rect x="3" y="7" width="10" height="7.5" rx="1.2"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/>',
        sobre: '<circle cx="8" cy="8" r="6.3"/><path d="M8 7.2v4M8 4.8v.2" stroke-width="1.7"/>',
        tema: '<path d="M8 1.8a6.2 6.2 0 1 0 0 12.4c1 0 1.4-.6 1.4-1.3 0-.9-.8-1.2-.8-2 0-.8.6-1.3 1.4-1.3h1.6a2.6 2.6 0 0 0 2.6-2.6C14.2 4.1 11.4 1.8 8 1.8z"/><circle cx="4.8" cy="7" r=".7"/><circle cx="7.2" cy="4.6" r=".7"/><circle cx="10.4" cy="5" r=".7"/>'
    };

    // O SVG entra como máscara (a forma) e a cor vem do background-color: assim o Dealer/Tema, que traduz as
    // cores das folhas de estilo, também recolore os ícones (uma cor dentro do SVG ele não alcança)
    function urlIcone(nome) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" ` +
                    `stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]}</svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }

    // CSS da barra e de todas as aparências dos botões (ver FORMATOS_BOTAO e companhia). Vale para a barra e para a
    // prévia da aba Barra das configurações. As cores entram direto nas propriedades (o Dealer/Tema traduz).
    // Espaço entre a linha de cima da barra de status do portal e a nossa barra (o padding dela, menos a linha)
    function folgaTopoBarra() {
        try {
            const pad = parseFloat(getComputedStyle(oW5Portal.statusbar.getEl().dom).paddingTop) || 0;
            return Math.max(0, Math.round(pad) - 1);
        } catch (e) {
            return 1;
        }
    }

    function estilosBotoesBarra(tema, altura) {
        const B = ':is(#barraDeTarefas, .dbtPreviaBarra)';
        const h = altura - 5;                                     // altura dos botões
        const t = Math.max(6, Math.round(h * 0.33));              // tamanho das pontas
        const recortes = {
            chanfrado: ['polygon(5px 0, calc(100% - 5px) 0, 100% 5px, 100% calc(100% - 5px), calc(100% - 5px) 100%, 5px 100%, 0 calc(100% - 5px), 0 5px)', '0 10px'],
            seta: [`polygon(0 0, calc(100% - ${t}px) 0, 100% 50%, calc(100% - ${t}px) 100%, 0 100%)`, `0 ${t + 6}px 0 9px`],
            divisa: [`polygon(0 0, calc(100% - ${t}px) 0, 100% 50%, calc(100% - ${t}px) 100%, 0 100%, ${t}px 50%)`, `0 ${t + 5}px 0 ${t + 7}px`],
            pontas: [`polygon(${t}px 0, calc(100% - ${t}px) 0, 100% 50%, calc(100% - ${t}px) 100%, ${t}px 100%, 0 50%)`, `0 ${t + 6}px`],
            etiqueta: [`polygon(${t}px 0, 100% 0, 100% 100%, ${t}px 100%, 0 50%)`, `0 10px 0 ${t + 6}px`],
            inclinado: [`polygon(${t}px 0, 100% 0, calc(100% - ${t}px) 100%, 0 100%)`, `0 ${t + 6}px`]
        };
        const folga = folgaTopoBarra();
        // Doca de cada formato que precisa dela: [largura, forma do lado direito = avesso do lado esquerdo do botão]
        const doca = {
            divisa: [t + 10, `polygon(0 0, calc(100% - ${t}px) 0, 100% 50%, calc(100% - ${t}px) 100%, 0 100%)`],
            inclinado: [t + 10, `polygon(0 0, 100% 0, calc(100% - ${t}px) 100%, 0 100%)`],
            etiqueta: [t + 10, `polygon(0 0, 100% 0, calc(100% - ${t}px) 50%, 100% 100%, 0 100%)`],
            pontas: [t + 10, `polygon(0 0, 100% 0, calc(100% - ${t}px) 50%, 100% 100%, 0 100%)`]
        };
        const emRecorte = (sufixo) => Object.keys(recortes).map(f => `${B}.dbtf-${f}${sufixo}`).join(', ');
        // Camadas de imagem de cada estilo (o "reflexo" ao passar o mouse entra por cima delas)
        const camadas = {
            gradiente: 'linear-gradient(to bottom, rgba(255,255,255,.6), rgba(255,255,255,0) 55%, rgba(0,0,0,.1))',
            brilhante: 'linear-gradient(to bottom, rgba(255,255,255,.8), rgba(255,255,255,.35) 48%, rgba(255,255,255,0) 52%, rgba(0,0,0,.08))'
        };
        const contorno = ['1px 0', '-1px 0', '0 1px', '0 -1px'].map(d => `drop-shadow(${d} 0 currentColor)`).join(' ');
        const reflexo = 'linear-gradient(105deg, rgba(255,255,255,0) 40%, rgba(255,255,255,.7) 50%, rgba(255,255,255,0) 60%)';
        return `
            ${B} {
                display: flex;
                flex-wrap: nowrap;
                gap: 5px;
                height: ${altura}px;
                box-sizing: border-box;
                overflow-x: auto;
                overflow-y: hidden;
                white-space: nowrap;
                padding: 3px 2px 0 2px;
                scrollbar-width: none;
                font: normal 11px arial,tahoma,verdana,helvetica;
            }
            ${B}::-webkit-scrollbar { display: none; }

            ${B} button {
                position: relative;
                height: ${h}px;
                flex-shrink: 0;
                padding: 0 8px;
                margin: 0;
                border: 1px solid ${tema.corAtivo};
                border-radius: 0;
                background: ${tema.corPadrao};
                background-repeat: no-repeat;
                color: ${tema.corTexto};
                cursor: pointer;
                font-size: 12px;
                white-space: nowrap;
                max-width: ${config.larguraMaxBotao}px;
                overflow: hidden;
                text-overflow: ellipsis;
                transition: background-color 0.2s, color 0.2s, opacity 0.2s, transform 0.15s, box-shadow 0.2s, filter 0.2s;
            }

            /* Formatos */
            ${B}.dbtf-arredondado button { border-radius: 6px; }
            ${B}.dbtf-pilula button { border-radius: ${h}px; padding: 0 12px; }
            ${B}.dbtf-folha button { border-radius: ${Math.round(h / 2)}px 0; padding: 0 11px; }
            ${B}.dbtf-aba button { border-radius: 0 0 8px 8px; border-top-width: 0; margin-top: -3px; height: ${h + 3}px; padding: 0 12px; }
            /* Na barra de verdade, a aba fica pendurada na linha de cima da barra de status (acima da nossa barra há o
               padding do portal): a barra sobe essa folga e as abas crescem o mesmo, sem sobrar espaço embaixo */
            #barraDeTarefas.dbtf-aba { margin-top: -${folga}px; height: ${altura + folga}px; }
            #barraDeTarefas.dbtf-aba button { height: ${h + 3 + folga}px; }
            ${Object.entries(recortes).map(([f, [forma, recuo]]) =>
                `${B}.dbtf-${f} button { clip-path: ${forma}; padding: ${recuo}; border-color: transparent; }`).join('\n            ')}
            /* Nos formatos recortados a borda some nas diagonais: o contorno vem de sombras de 1px na barra toda, que
               seguem o recorte. A cor vem do "color" da barra (currentColor), que o Dealer/Tema traduz (o filter não). */
            ${emRecorte('')} {
                color: ${tema.corAtivo};
                filter: ${contorno};
            }
            ${emRecorte('.dbte-sombra')} { filter: ${contorno} drop-shadow(0 1px 2px rgba(0,0,0,.35)); }
            ${emRecorte('.dbte-plano')} { filter: none; }
            ${emRecorte('.dbte-vidro button:not(.ativo)')} { background-color: rgba(255,255,255,.8); }
            ${B}.dbtf-divisa, ${B}.dbtf-inclinado { gap: 0; }
            ${B}.dbtf-divisa button { margin-left: -${t - 3}px; }
            ${B}.dbtf-inclinado button { margin-left: -${t - 4}px; }
            /* Doca: peça fixa (só enfeite) no começo da barra, com o lado direito no formato do lado esquerdo dos
               botões, para o primeiro encaixar nela. É um ::before (sempre o primeiro, não arrasta, sem lógica de
               "primeiro botão") e fica parada ao rolar a barra. */
            ${Object.keys(doca).map(f => `${B}.dbtf-${f}::before`).join(', ')} {
                content: ''; flex: none; position: sticky; left: 0; z-index: 2; align-self: flex-start;
                height: ${h}px; background-color: ${tema.corTexto};
                background-image: linear-gradient(90deg, ${tema.corTexto}, ${tema.corAtivo});   /* não parece um botão ativo */
            }
            ${Object.entries(doca).map(([f, [largura, forma]]) =>
                `${B}.dbtf-${f}::before { width: ${largura}px; clip-path: ${forma}; }`).join('\n            ')}
            ${B}.dbtf-circulo button {
                width: ${h}px; min-width: ${h}px; max-width: ${h}px; padding: 0; border-radius: 50%;
                font-size: 0; text-overflow: clip; text-align: center;
            }
            ${B}.dbtf-circulo button::after {
                content: attr(data-iniciais); font-size: ${Math.max(9, Math.round(h * 0.4))}px; font-weight: bold; letter-spacing: -0.3px;
            }

            /* Estilos */
            ${Object.entries(camadas).map(([e, img]) => `${B}.dbte-${e} button { background-image: ${img}; }`).join('\n            ')}
            ${B}.dbte-relevo button { box-shadow: inset 0 1px 0 rgba(255,255,255,.8), inset 0 -2px 0 rgba(0,0,0,.2); }
            ${B}.dbte-relevo button.ativo { box-shadow: inset 0 2px 4px rgba(0,0,0,.35); }
            ${B}.dbte-vidro button {
                background-color: rgba(255,255,255,.4); border-color: rgba(255,255,255,.75);
                -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
                box-shadow: inset 0 1px 0 rgba(255,255,255,.85), 0 1px 3px rgba(0,0,0,.15);
            }
            ${B}.dbte-sombra { filter: drop-shadow(0 1px 2px rgba(0,0,0,.35)); }
            ${B}.dbte-contorno button { background-color: transparent; }
            ${emRecorte('.dbte-contorno button:not(.ativo)')} { background-color: ${tema.corPadrao}; }
            ${B}.dbte-plano button { background-color: transparent; border-color: transparent; }
            ${B}.dbte-plano button:not(.ativo):hover { background-color: ${tema.corPadrao}; }

            /* Janela ativa (e minimizada) */
            ${B} button.ativo {
                background-color: ${tema.corAtivo};
                color: ${tema.corTextoAtivo};
            }
            ${B} button.botaoMinimizado { opacity: 0.5; }
            ${B}.dbta-linha button.ativo { box-shadow: inset 0 -3px 0 ${tema.corTexto}; }
            ${B}.dbta-sublinhado button.ativo {
                background-color: ${tema.corPadrao}; color: ${tema.corTexto}; font-weight: bold; box-shadow: inset 0 -3px 0 ${tema.corAtivo};
            }
            ${B}.dbta-sublinhado.dbte-plano button.ativo, ${B}.dbta-sublinhado.dbte-contorno button.ativo { background-color: transparent; }
            ${B}.dbta-sublinhado.dbte-vidro button.ativo { background-color: rgba(255,255,255,.4); }
            ${emRecorte('.dbta-sublinhado.dbte-contorno button.ativo')} { background-color: ${tema.corPadrao}; }
            ${emRecorte('.dbta-sublinhado.dbte-vidro button.ativo')} { background-color: rgba(255,255,255,.8); }
            ${B}.dbta-invertido button.ativo { background-color: ${tema.corTexto}; color: ${tema.corPadrao}; border-color: ${tema.corTexto}; }
            ${B}.dbta-aceso button.ativo {
                box-shadow: 0 0 0 1px ${tema.corAtivo}, 0 0 9px 2px ${tema.corAtivo}, inset 0 0 7px rgba(255,255,255,.6);
                text-shadow: 0 0 4px rgba(255,255,255,.9);
            }
            ${B}.dbta-pulsar button.ativo { animation: barraTarefasPulsar 1.8s ease-in-out infinite; }
            @keyframes barraTarefasPulsar { 50% { filter: brightness(1.22) saturate(1.25); } }
            ${B}.dbta-levantado button.ativo { transform: translateY(-2px); box-shadow: 0 2px 0 rgba(0,0,0,.3); }

            /* Ao passar o mouse */
            ${B}.dbth-clarear button:hover { filter: brightness(1.1); }
            ${B}.dbth-escurecer button:hover { filter: brightness(0.9); }
            ${B}.dbth-levantar button:hover { transform: translateY(-2px); box-shadow: 0 3px 5px rgba(0,0,0,.25); }
            ${B}.dbth-crescer button:hover { transform: scale(1.07); z-index: 1; }
            ${B}.dbth-sublinhar button:hover { box-shadow: inset 0 -2px 0 ${tema.corAtivo}; }
            ${B}.dbth-balancar button:hover { animation: barraTarefasBalancar 0.4s ease-in-out; }
            @keyframes barraTarefasBalancar { 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }
            ${B}.dbth-reflexo button:hover {
                background-image: ${reflexo}; background-size: 250% 100%; background-position: -30% 0;
                animation: barraTarefasReflexo 0.7s ease-out;
            }
            ${Object.entries(camadas).map(([e, img]) => `${B}.dbth-reflexo.dbte-${e} button:hover { background-image: ${reflexo}, ${img}; background-size: 250% 100%, 100% 100%; }`).join('\n            ')}
            @keyframes barraTarefasReflexo { from { background-position: 130% 0; } to { background-position: -30% 0; } }

            /* Ao abrir uma janela (o botão novo tem a classe dbtNovo por um instante) */
            ${B}.dbtn-aparecer button.dbtNovo { animation: barraTarefasAparecer 0.4s ease-out both; }
            ${B}.dbtn-subir button.dbtNovo { animation: barraTarefasSubir 0.35s ease-out both; }
            ${B}.dbtn-saltar button.dbtNovo { animation: barraTarefasSaltar 0.45s ease-out both; }
            ${B}.dbtn-deslizar button.dbtNovo { animation: barraTarefasDeslizar 0.35s ease-out both; }
            @keyframes barraTarefasAparecer { from { opacity: 0; } }
            @keyframes barraTarefasSubir { from { opacity: 0; transform: translateY(100%); } }
            @keyframes barraTarefasSaltar { 0% { opacity: 0; transform: scale(.3); } 60% { opacity: 1; transform: scale(1.12); } 100% { transform: scale(1); } }
            @keyframes barraTarefasDeslizar { from { opacity: 0; transform: translateX(-24px); } }

            /* Indicador de carregamento */
            ${B} button.carregando::before {
                content: '';
                display: inline-block;
                width: 8px;
                height: 8px;
                margin-right: 6px;
                vertical-align: -1px;
                border: 2px solid currentColor;
                border-right-color: transparent;
                border-radius: 50%;
                animation: barraTarefasGira 0.8s linear infinite;
            }
            @keyframes barraTarefasGira { to { transform: rotate(360deg); } }
            ${B}.dbtf-circulo button.carregando::before { position: absolute; inset: 1px; width: auto; height: auto; margin: 0; box-sizing: border-box; }

            /* Terminou de carregar enquanto estava em segundo plano */
            ${B} button.concluido {
                font-weight: bold;
                box-shadow: inset 0 -3px 0 #3c9a46;
            }
            ${B} button.concluido::before {
                content: '\\2714';
                margin-right: 5px;
                color: #3c9a46;
            }
            ${B}.dbtf-circulo button.concluido { box-shadow: inset 0 0 0 2px #3c9a46; }
            ${B}.dbtf-circulo button.concluido::before { content: none; }

            /* Botão "Iniciar" (busca no menu) no começo da barra: sempre o primeiro, parado ao rolar, só com a lupa.
               Nos formatos com doca ele toma o lugar dela, com a mesma forma, e o primeiro botão encaixa nele. */
            ${B} button.dbtIniciar {
                position: sticky; left: 0; z-index: 2; flex: none; padding: 0; margin-left: 0; text-overflow: clip;
                width: ${h + 6}px; min-width: ${h + 6}px; max-width: ${h + 6}px;
            }
            ${B} button.dbtIniciar i { font-size: ${Math.max(11, Math.round(h * 0.48))}px; }
            ${B} button.dbtIniciar:hover { filter: brightness(1.08); }
            ${B}.dbtf-circulo button.dbtIniciar::after { content: none; }
            ${Object.keys(doca).map(f => `${B}.dbtComIniciar.dbtf-${f}::before`).join(', ')} { display: none; }
            ${Object.entries(doca).map(([f, [largura, forma]]) => `${B}.dbtf-${f} button.dbtIniciar {
                width: ${largura + 18}px; min-width: ${largura + 18}px; max-width: ${largura + 18}px; margin-left: 0;
                padding: 0 ${t}px 0 0; clip-path: ${forma}; border-color: transparent; box-shadow: none;
                background-color: ${tema.corTexto}; background-image: linear-gradient(90deg, ${tema.corTexto}, ${tema.corAtivo});
                color: ${tema.corTextoAtivo};
            }`).join('\n            ')}

            /* Prévia (aba Barra das configurações) */
            .dbtPreviaFundo { padding: 6px 6px 4px; border: 1px solid #ccc; margin-top: 6px; }
            .dbtPreviaBarra button { font-family: arial, tahoma, verdana, helvetica; }`;
    }

    // Visual do Fluxo nos esquemas especiais: o build troca a linha abaixo pelo fluxo.js de cada pasta de
    // src/temas-especiais/ (uma função css<Nome>() cada).
    // @especiais fluxo
