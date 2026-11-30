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
${H} .barraTarefasConfig .dbtAba { background: ${quinaTopo(RD, 7)}, #0e1014; border: 1px solid ${RD}; border-bottom: 0; padding: 5px 12px; margin-bottom: 0; border-radius: 0; color: ${RT}; clip-path: ${corteTopo(7)}; ${letreiro} }
${H} .barraTarefasConfig .dbtAba:hover { background: ${quinaTopo(CY, 7)}, rgba(94,246,255,.08); border-color: ${CY}; color: ${CY}; filter: none; box-shadow: none; }
${H} .barraTarefasConfig .dbtAba:hover .dbtAbaIco { background-color: ${CY}; }
${H} .barraTarefasConfig .dbtAba.ativa { background: ${R}; border: 1px solid ${R}; border-bottom: 0; color: ${BG}; box-shadow: none; }
${H} .barraTarefasConfig .dbtAbaIco { background-color: ${RT}; }
${H} .barraTarefasConfig .dbtAba.ativa .dbtAbaIco { background-color: ${BG}; }
${H} .barraTarefasConfig.dbtBuscando .dbtAbas .dbtAba.ativa { background: ${quinaTopo(RD, 7)}, #0e1014; border-color: ${RD}; color: ${RT}; }
/* chaves (liga/desliga): trilho com o canto cortado e um bloco que corre; ligada, vermelho cheio com o bloco à direita.
   Tudo em camadas de fundo, com o ::before/::after do visual comum desligados (um desenho só, sem disputar com eles) */
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]) { width: 36px; height: 18px; box-sizing: border-box; border: 1px solid ${RD}; border-radius: 0;
    background: linear-gradient(${RT}, ${RT}) 3px 50% / 12px 10px no-repeat, ${quina(RD, 6)}, #07080b; clip-path: ${corte(6)}; box-shadow: none; transition: none; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox])::before, ${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox])::after { content: none; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):hover { border-color: ${CY};
    background: linear-gradient(${CY}, ${CY}) 3px 50% / 12px 10px no-repeat, ${quina(CY, 6)}, ${placaAcesa}; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):checked { border-color: ${R};
    background: linear-gradient(${BG}, ${BG}) calc(100% - 3px) 50% / 12px 10px no-repeat, repeating-linear-gradient(90deg, rgba(11,13,16,.35) 0 2px, transparent 2px 4px) 3px 50% / 14px 6px no-repeat, ${R}; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):checked:hover { border-color: ${CY}; filter: drop-shadow(0 0 4px rgba(94,246,255,.7)); }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):focus-visible { outline: 1px solid ${CY}; outline-offset: 2px; }
/* opções em segmentos e cartões de estilo da configuração inicial */
${H} .dbtSeg { border: 1px solid ${RD}; border-radius: 0; clip-path: ${corte(7)}; background: ${quina(RD, 7)}; }
${H} .dbtSeg span { background: #0e1014; border-right-color: ${RD}; color: ${RT}; ${letreiro} font-size: 11.5px; }
${H} .dbtSeg label:hover input:not(:checked) + span { background: ${placaAcesa}; color: ${CY}; }
${H} .dbtSeg input:checked + span { background: ${R}; color: ${BG}; }
${H} .dbtSeg input:focus-visible + span { outline: 1px solid ${CY}; outline-offset: -3px; }
${H} .dbtEstiloBarra { border: 1px solid ${RD}; border-radius: 0; background: ${quina(RD, 9)}, #0e1014; clip-path: ${corte(9)}; color: ${RT}; }
${H} .dbtEstiloBarra:hover { border-color: ${CY}; background: ${quina(CY, 9)}, ${placaAcesa}; color: ${CY}; }
${H} .dbtEstiloBarra:has(input:checked) { border-color: ${R}; background: ${quina(R, 9)}, rgba(255,95,86,.14); box-shadow: inset 0 0 0 1px ${R}; color: #ffe1de; }
${H} .dbtEstiloBarra:has(input:checked) .dbtNomeEstilo:after { color: ${R}; }
${H} .dbtEstiloBarra:has(input:focus-visible) { outline: 1px solid ${CY}; }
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
