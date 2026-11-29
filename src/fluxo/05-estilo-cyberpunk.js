    // ---------------------------------------------------------------------------------------------
    // Esquema "Cyberpunk 2077" do Dealer/Tema (id 'cyberpunk'): contorno vermelho-salmão com canto cortado, ciano no que
    // está sob o mouse, vermelho cheio no que está ativo, amarelo só em etiquetas. Como no GTA VI, a barra segue o estilo
    // de botões escolhido (formato, preenchimento, destaque) e só troca as cores. Tudo preso a
    // html[data-dealer-tema-esquema="cyberpunk"]; a fonte condensada vem embutida no tema.
    // ---------------------------------------------------------------------------------------------
    function cssCyberpunk() {
        const H = 'html[data-dealer-tema-esquema="cyberpunk"]';
        const V = `${H} :is(#barraDeTarefas, .dbtPreviaBarra):not(#dbtCp1):not(#dbtCp2)`;
        const R = '#ff5f56', RT = '#ff8a82', RD = '#7a2f2d', CY = '#5ef6ff', YE = '#f3e600', VE = '#3fe08a', BG = '#0b0d10';
        const F = "'DT Rajdhani','Bahnschrift SemiCondensed','Roboto Condensed','Arial Narrow',sans-serif";
        const placa = '#1a1012', placaAcesa = '#0f2125';   // opacas: nos formatos recortados o contorno fica por trás do botão
        const brilho = '0 0 12px -6px rgba(255,95,86,.8)';
        const brilhoCiano = '0 0 12px -4px rgba(94,246,255,.8)';
        const reflexo = 'linear-gradient(105deg, rgba(94,246,255,0) 40%, rgba(94,246,255,.35) 50%, rgba(94,246,255,0) 60%)';
        const foco = `0 0 0 1px ${CY}, 0 0 12px -2px rgba(94,246,255,.6)`;
        const corte = n => `polygon(0 0,calc(100% + 1px) 0,calc(100% + 1px) calc(100% - ${n + 1}px),calc(100% - ${n + 1}px) calc(100% + 1px),0 calc(100% + 1px))`;   // +1px: com largura fracionária a borda direita não some
        // o clip-path corta a borda junto com o canto: esta camada redesenha a borda na diagonal do corte
        const quina = (cor, n) => `linear-gradient(to top left, transparent 50%, ${cor} 50% calc(50% + 1.3px), transparent calc(50% + 1.3px)) right bottom / ${n}px ${n}px no-repeat border-box`;
        // canto de cima à direita (abas, como no site; botões da barra de tarefas)
        const corteTopo = n => `polygon(0 0, calc(100% - ${n}px) 0, calc(100% + 1px) ${n + 1}px, calc(100% + 1px) calc(100% + 1px), 0 calc(100% + 1px))`;
        const quinaTopo = (cor, n) => `linear-gradient(to bottom left, transparent 50%, ${cor} 50% calc(50% + 1.3px), transparent calc(50% + 1.3px)) right top / ${n}px ${n}px no-repeat border-box`;
        // corte em cima à direita que deixa passar o brilho em volta (o clip-path normal apagaria o box-shadow de fora)
        const corteTopoComBrilho = (n, m = 12) => `polygon(-${m}px -${m}px, calc(100% - ${n + m}px) -${m}px, calc(100% + ${m}px) ${n + m}px, calc(100% + ${m}px) calc(100% + ${m}px), -${m}px calc(100% + ${m}px))`;
        // formatos sem recorte próprio (reto, arredondado, pílula, folha, aba): ganham o corte em cima à direita
        const semForma = ':not(.dbtf-chanfrado):not(.dbtf-seta):not(.dbtf-divisa):not(.dbtf-pontas):not(.dbtf-etiqueta):not(.dbtf-inclinado):not(.dbtf-circulo)';
        const campos = ':is(input[type=text], input[type=number], input:not([type]), select, textarea)';
        const letreiro = `font-family: ${F}; font-weight: 700; text-transform: uppercase; letter-spacing: .07em;`;
        return `
/* ---- Barra de tarefas (e a prévia da aba Barra) ---- */
${V} { color: ${R}; }   /* contorno dos formatos recortados (currentColor) */
${V} button { border-color: ${RD}; background: ${placa}; color: ${RT}; text-shadow: none; box-shadow: none; ${letreiro} }
${V}.dbte-gradiente button { background: linear-gradient(#2a1416, #150d0f); }
${V}.dbte-brilhante button { background: linear-gradient(#2e1517, #211012 48%, #150d0f 52%); }
${V}.dbte-relevo button { box-shadow: inset 0 1px 0 rgba(255,138,130,.25), inset 0 -2px 0 rgba(0,0,0,.5); }
${V}.dbte-vidro button { background: #160d0f; border-color: rgba(255,95,86,.45); }
${V}.dbte-contorno button { background: transparent; border-color: ${R}; }
${V}.dbte-contorno:is(.dbtf-chanfrado, .dbtf-seta, .dbtf-divisa, .dbtf-pontas, .dbtf-etiqueta, .dbtf-inclinado) button { background: #160c0e; }
${V}.dbte-plano button { background: transparent; border-color: transparent; }
${V} button:not(.ativo):hover { background: ${placaAcesa}; border-color: ${CY}; color: ${CY}; box-shadow: ${brilhoCiano}; }
${V}.dbth-sublinhar button:not(.ativo):hover { box-shadow: inset 0 -2px 0 ${CY}; }
${V}.dbth-reflexo button:not(.ativo):hover { background: ${reflexo}, ${placaAcesa};
    background-size: 250% 100%, 100% 100%; animation: barraTarefasReflexo .7s ease-out; }
/* janela ativa: vermelho cheio, texto escuro */
${V} button.ativo { background: ${R}; border-color: ${R}; color: ${BG}; box-shadow: ${brilho}; }
${V} button.ativo:hover { box-shadow: 0 0 16px -4px rgba(255,95,86,.95); }
${V}.dbth-reflexo button.ativo:hover { background: ${reflexo}, ${R}; background-size: 250% 100%, 100% 100%; animation: barraTarefasReflexo .7s ease-out; }
${V}.dbte-relevo button.ativo { box-shadow: inset 0 2px 4px rgba(60,0,0,.55), ${brilho}; }
${V}.dbta-linha button.ativo { box-shadow: inset 0 -3px 0 ${CY}, ${brilho}; }
${V}.dbta-sublinhado button.ativo { background: ${placa}; border-color: ${RD}; color: #ffe1de; box-shadow: inset 0 -3px 0 ${R}; }
${V}.dbta-sublinhado:is(.dbte-plano, .dbte-contorno) button.ativo { background: transparent; }
${V}.dbta-invertido button.ativo { background: #ffd8d4; border-color: #ffd8d4; color: ${BG}; }
${V}.dbta-aceso button.ativo { box-shadow: 0 0 0 1px ${R}, 0 0 10px 2px ${R}, 0 0 20px 2px rgba(255,95,86,.5); }
${V}.dbta-levantado button.ativo { box-shadow: 0 3px 0 #7a1f1c, 0 6px 14px -4px rgba(255,95,86,.7); }
/* terminou de carregar em segundo plano: verde (o ✔ e o negrito continuam, não depende só da cor) */
${V} button.concluido { box-shadow: inset 0 -3px 0 ${VE}, 0 0 10px -4px rgba(63,224,138,.8); }
${V} button.concluido::before { color: ${VE}; }
${V}.dbtf-circulo button.concluido { box-shadow: inset 0 0 0 2px ${VE}, 0 0 10px -4px rgba(63,224,138,.8); }
/* botão Iniciar: vermelho cheio; nos formatos sem doca, com o canto cortado */
${V} button.dbtIniciar { background: ${R}; border-color: ${R}; color: ${BG}; }
${V} button.dbtIniciar:hover { background: ${CY}; border-color: ${CY}; color: ${BG}; }
/* canto cortado em cima à direita (o ::after redesenha a borda na diagonal, na cor de --dbt-cp-quina) */
${V}${semForma} button { border-radius: 0; clip-path: ${corteTopoComBrilho(8)}; --dbt-cp-quina: ${RD}; }
${V}${semForma} button::after { content: ''; position: absolute; top: -1px; right: -1px; width: 8px; height: 8px; pointer-events: none;
    background: linear-gradient(to bottom left, transparent 50%, var(--dbt-cp-quina) 50% calc(50% + 1.3px), transparent calc(50% + 1.3px)); }
${V}${semForma}.dbte-contorno button { --dbt-cp-quina: ${R}; }
${V}${semForma}.dbte-vidro button { --dbt-cp-quina: rgba(255,95,86,.45); }
${V}${semForma}.dbte-plano button { --dbt-cp-quina: transparent; }
${V}${semForma} button:not(.ativo):hover { --dbt-cp-quina: ${CY}; }
${V}${semForma} :is(button.ativo, button.dbtIniciar) { --dbt-cp-quina: ${R}; }
${V}${semForma} button.dbtIniciar:hover { --dbt-cp-quina: ${CY}; }
${V}${semForma}.dbta-sublinhado button.ativo { --dbt-cp-quina: ${RD}; }
${V}${semForma}.dbta-invertido button.ativo { --dbt-cp-quina: #ffd8d4; }
${V}.dbtf-aba button::after { top: 0; }
${V}:is(.dbtf-divisa, .dbtf-inclinado, .dbtf-etiqueta, .dbtf-pontas) button.dbtIniciar { background: linear-gradient(90deg, #2a0f11, #7a1f1c 60%, ${R}); color: #ffffff; box-shadow: none; }
${V}::before { background-color: #2a0f11; background-image: linear-gradient(90deg, #2a0f11, #7a1f1c 60%, ${R}); }
${H} .dbtPreviaFundo { border-color: ${RD}; border-radius: 0; }

/* ---- Menus (engrenagem, clique direito, sino) ---- */
${H} .x-menu-item-icon.dbt-ico { background-color: ${RT} !important; }
${H} .x-menu-item-active .x-menu-item-icon.dbt-ico { background-color: #ffe1de !important; }
${H} .barraTarefasMenuTitulo { color: ${R}; border-bottom-color: ${RD}; ${letreiro} }
${H} .dbtMenuGrupo { color: ${YE}; }
${H} .x-tool.x-tool-dbt-inicio { color: ${RT}; }
${H} .x-tool.x-tool-dbt-inicio-over { color: ${CY}; }

/* ---- Janelas de configurações e tutoriais ---- */
${H} .barraTarefasConfig fieldset { border-color: ${RD}; border-radius: 0; }
${H} .barraTarefasConfig legend, ${H} .barraTarefasTutorial h3 { color: ${R}; ${letreiro} letter-spacing: .1em; }
/* abas como as do site (Ext e WWP no esquema): canto de cima à direita cortado, sem borda embaixo, apoiadas na linha */
${H} .barraTarefasConfig .dbtAbas { border-bottom: 1px solid ${R}; }
${H} .barraTarefasConfig .dbtAba { background: ${quinaTopo(RD, 7)}, #0e1014; border-color: ${RD}; border-bottom-width: 0; margin-bottom: 0; border-radius: 0; color: ${RT}; clip-path: ${corteTopo(7)}; ${letreiro} }
${H} .barraTarefasConfig .dbtAba:hover { background: ${quinaTopo(CY, 7)}, rgba(94,246,255,.08); border-color: ${CY}; color: ${CY}; filter: none; box-shadow: none; }
${H} .barraTarefasConfig .dbtAba:hover .dbtAbaIco { background-color: ${CY}; }
${H} .barraTarefasConfig .dbtAba.ativa { background: ${R}; border-color: ${R}; color: ${BG}; box-shadow: none; }
${H} .barraTarefasConfig .dbtAbaIco { background-color: ${RT}; }
${H} .barraTarefasConfig .dbtAba.ativa .dbtAbaIco { background-color: ${BG}; }
${H} .barraTarefasConfig.dbtBuscando .dbtAbas .dbtAba.ativa { background: ${quinaTopo(RD, 7)}, #0e1014; border-color: ${RD}; color: ${RT}; }
${H} .barraTarefasConfig.dbtBuscando .dbtAbas .dbtAba.ativa .dbtAbaIco { background-color: ${RT}; }
${H} .barraTarefasConfig.dbtBuscando .dbtAbaPainel::before { color: ${R}; border-bottom-color: ${R}; ${letreiro} }
${H} ::highlight(dbt-busca-config) { background-color: ${YE}; color: ${BG}; }
${H} .barraTarefasConfig .dbtBotao { border-color: ${R}; border-radius: 0; background: ${quina(R, 6)}, ${placa}; color: ${RT}; box-shadow: none; clip-path: ${corte(6)}; ${letreiro} }
${H} .barraTarefasConfig .dbtBotao:hover { background: ${quina(CY, 6)}, ${placaAcesa}; border-color: ${CY}; color: ${CY}; }
${H} .barraTarefasConfig ${campos}, ${H} .barraTarefasConfig input.dbtAtalho {
    background-color: #07080b; border: 1px solid ${RD}; border-radius: 0; color: #f3dcd8; }
${H} .barraTarefasConfig ${campos}:focus { outline: none; border-color: ${CY}; box-shadow: ${foco}; }
${H} .barraTarefasConfig input.dbtAtalho.gravando { background-color: rgba(243,230,0,.1); border-color: ${YE}; box-shadow: 0 0 10px -3px rgba(243,230,0,.8); }
${H} .barraTarefasConfig .dbtLimpar:hover { color: ${R}; }
${H} :is(.barraTarefasConfig, .barraTarefasTutorial) { accent-color: ${R}; }
${H} .barraTarefasConfig .dbtListaFluxos { background-color: #07080b; border-color: ${RD}; border-radius: 0; }
${H} .barraTarefasConfig .dbtListaFluxos label:hover { background: ${placaAcesa}; }
${H} .barraTarefasConfig .dbtSobreNome { color: ${R}; ${letreiro} text-shadow: 0 0 10px rgba(255,95,86,.6); }
${H} .barraTarefasConfig .dbtAvisoAlfa { background: rgba(243,230,0,.08); border-left-color: ${YE}; color: #fff7a8; }
${H} .barraTarefasConfig :is(.dbtAvisoDepuracao, .dbtAvisoVolume) { background: rgba(255,95,86,.12); border-left-color: ${R}; color: #ffc9c4; }
${H} .barraTarefasTutorial .dbtAviso { background: rgba(243,230,0,.08); border-color: ${YE}; border-radius: 0; color: #f3dcd8; }
${H} .barraTarefasTutorial .dbtAviso.dbtAvisoLocal { background: rgba(94,246,255,.06); border-color: ${CY}; }
${H} .barraTarefasTutorial kbd { background: #171b22; border-color: ${R}; border-radius: 0; color: #ffe1de; box-shadow: none; }
${H} .barraTarefasTutorial i.fa { color: ${R}; }
/* botões do rodapé (Salvar, Cancelar...) e das caixas de mensagem; o principal (Salvar) vermelho cheio */
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn { border: 1px solid ${R} !important; border-radius: 0;
    background: ${quina(R, 7)}, ${placa} !important; box-shadow: none; clip-path: ${corte(7)}; }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn button { color: ${RT} !important; ${letreiro} font-size: 12.5px; }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn-over { border-color: ${CY} !important; background: ${quina(CY, 7)}, ${placaAcesa} !important; }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn-over button { color: ${CY} !important; }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn-click { transform: translateY(1px); }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn-focus { box-shadow: inset 0 0 0 1px ${CY}; }
${H} .barraTarefasJanela .x-panel-fbar .x-btn.dbtPrimario { background: ${R} !important; border-color: ${R} !important; }
${H} .barraTarefasJanela .x-panel-fbar .x-btn.dbtPrimario button { color: ${BG} !important; }
${H} .barraTarefasJanela .x-panel-fbar .x-btn.dbtPrimario.x-btn-over { background: ${CY} !important; border-color: ${CY} !important; }

/* ---- Aviso de novos fluxos ---- */
${H} .barraTarefasNotificacao { border: 1px solid ${R}; border-left-width: 4px; border-right: none; border-radius: 0; color: #f3dcd8;
    background: #0e1014; box-shadow: 0 0 28px -8px rgba(255,95,86,.6); }
${H} .barraTarefasNotificacao strong { color: ${R}; ${letreiro} }
${H} .barraTarefasNotificacao .dbtTempo, ${H} .barraTarefasNotificacao .dbtFechar { color: #b46c66; }
${H} .barraTarefasNotificacao .dbtFechar:hover { color: ${BG}; background: ${R}; }
${H} .barraTarefasNotificacao .dbtLinhaFluxo:hover { color: ${CY}; }
${H} .barraTarefasNotificacao .dbtAcoes a { color: ${CY}; }

/* ---- Busca no menu ---- */
${H} #dbtBuscaMenu { background-color: #0d0f13; border-color: ${R}; border-radius: 0; color: #f3dcd8; box-shadow: 0 0 34px -8px rgba(255,95,86,.6); }
${H} #dbtBuscaMenu input { background-color: #07080b; border: 0; border-bottom: 1px solid ${R}; border-radius: 0; color: #ffe1de;
    font-family: ${F}; font-weight: 600; font-size: 16px; letter-spacing: .04em; }
${H} #dbtBuscaMenu input:focus { border-bottom-color: ${CY}; box-shadow: 0 2px 10px -4px ${CY}; }
${H} #dbtBuscaMenu .dbtBuscaMenuNome { color: #ffe1de; font-family: ${F}; font-weight: 600; font-size: 14.5px; }
${H} #dbtBuscaMenu .dbtBuscaMenuCaminho { color: #b46c66; }
${H} #dbtBuscaMenu .dbtBuscaMenuCaminho b { color: ${YE}; text-transform: uppercase; letter-spacing: .05em; }
${H} #dbtBuscaMenu li.dbtBuscaMenuItem.dbtMarcado { background: rgba(255,95,86,.18); border-left-color: ${R}; box-shadow: inset 0 0 0 1px rgba(255,95,86,.55); }
${H} #dbtBuscaMenu li.dbtBuscaMenuItem.dbtMarcado .dbtBuscaMenuCaminho { color: #e8aaa4; }
${H} #dbtBuscaMenu mark { background: transparent; color: ${CY}; box-shadow: inset 0 -1px 0 ${CY}; }
${H} #dbtBuscaMenu :is(li.dbtBuscaMenuTitulo, li.dbtBuscaMenuVazio) { color: #b46c66; ${letreiro} }
${H} #dbtBuscaMenu .dbtBuscaMenuRodape { background-color: ${BG}; border-top-color: ${RD}; color: #b46c66; text-transform: uppercase; letter-spacing: .06em; font-family: ${F}; }

/* ---- Avisos das telas (dentro de cada tela) ---- */
${H} span.ErrorViewer>div { background-color: rgba(255,95,86,.12); border-left-color: ${R}; color: #f3dcd8 !important; }
${H} #dnf-aviso { border: 1px solid ${R}; border-left-width: 4px; border-radius: 0; color: #f3dcd8; background: #120d0f;
    box-shadow: 0 0 28px -8px rgba(255,95,86,.65); }
${H} #dnf-aviso svg, ${H} #dnf-aviso-pilula svg { color: ${R}; filter: drop-shadow(0 0 4px rgba(255,95,86,.8)); }
${H} #dnf-aviso .dnf-acoes { border-left-color: ${RD}; }
${H} #dnf-aviso .dnf-acoes button { border: 1px solid ${R}; border-radius: 0; background: ${quina(R, 6)}, ${placa}; color: ${RT}; box-shadow: none; clip-path: ${corte(6)}; ${letreiro} }
${H} #dnf-aviso .dnf-acoes button:hover { background: ${quina(CY, 6)}, ${placaAcesa}; border-color: ${CY}; color: ${CY}; }
${H} #dnf-aviso-pilula { border: 1px solid ${R}; border-radius: 0; color: #f3dcd8; background: #120d0f; box-shadow: 0 0 12px -3px rgba(255,95,86,.8); }

/* ---- Busca nas listas de opções (dentro de cada tela) ---- */
${H} #dnf-busca { background-color: #0d0f13; border-color: ${R}; border-radius: 0; color: #f3dcd8; box-shadow: 0 0 28px -8px rgba(255,95,86,.6); }
${H} #dnf-busca input { background-color: #07080b; border-color: ${RD}; border-radius: 0; color: #f3dcd8; }
${H} #dnf-busca input:focus { border-color: ${CY}; box-shadow: ${foco}; }
${H} #dnf-busca li.dnf-desativada { color: #6b4a47; }
${H} #dnf-busca li.dnf-vazio { color: #b46c66; }
${H} #dnf-busca li.dnf-marcada { background: rgba(255,95,86,.22); color: #ffe1de; box-shadow: inset 3px 0 0 ${R}; }
${H} #dnf-busca mark { background: transparent; color: ${CY}; box-shadow: inset 0 -1px 0 ${CY}; }
${H} #dnf-busca li.dnf-marcada mark { color: ${CY}; }
${H} #dnf-busca .dnf-barra-busca { background: rgba(94,246,255,.07); color: ${CY}; border-bottom-color: ${RD}; }
${H} #dnf-busca .dnf-barra-busca:hover { background: rgba(94,246,255,.14); }
${H} #dnf-busca .dnf-barra-busca kbd { background-color: #07080b; border-color: ${RD}; color: #b46c66; }
${H} #dnf-busca .dnf-rodape { background-color: ${BG}; border-top-color: ${RD}; color: #b46c66; }
${H} #dnf-lupa { background: ${R}; border-left-color: rgba(0,0,0,.3); color: ${BG}; box-shadow: 0 0 10px -2px rgba(255,95,86,.85); }
${H} #dnf-lupa:hover { background: ${CY}; }
`;
    }

    // Esquemas ESPECIAIS do Dealer/Tema (`especial: true` no ESQUEMAS da lib; grupo "Especiais" nos menus): não são só
    // paleta. Cada um tem aqui a sua função com o visual das partes do Fluxo (barra de tarefas em todos os
    // preenchimentos/formatos, menus, Configurações, avisos, busca no menu, lupa das listas, "Aguarde"), e o CSS `extra`
    // dele na lib cobre o portal (janelas, botões, grades GeneXus e Ext, abas dos dois tipos, barra do topo...).
    // A lista completa do que um especial precisa está no comentário "---- especiais ----" de src/tema/03-esquemas.js.
    const ESTILOS_ESPECIAIS = { vice: cssVice, cyberpunk: cssCyberpunk };

    // Põe a folha dos esquemas especiais num documento (o portal ou uma tela), uma vez só.
    // Cada regra fica presa ao seu html[data-dealer-tema-esquema=...], então todas podem estar sempre presentes.
    let especiaisConferidos = false;
    function estiloEspeciais(doc) {
        if (!doc || doc.getElementById('dbt-especiais-css')) return;
        const T = !especiaisConferidos && apiTema();
        if (T) {
            especiaisConferidos = true;
            const faltando = T.esquemas().filter(e => e.especial && !ESTILOS_ESPECIAIS[e.id]).map(e => e.id);
            if (faltando.length) console.warn(`[${NOME_EXIBICAO}] esquema especial sem visual do Fluxo em ESTILOS_ESPECIAIS:`, faltando.join(', '));
        }
        const el = doc.createElement('style');
        el.id = 'dbt-especiais-css';
        el.setAttribute('data-dealer-tema', '');   // marcado antes de entrar: o tema não traduz estas cores
        el.textContent = Object.keys(ESTILOS_ESPECIAIS).map(id => ESTILOS_ESPECIAIS[id]()).join('');
        (doc.head || doc.documentElement).appendChild(el);
    }

    function gerarEstilos(tema) {
        const altura = config.alturaBarra;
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

