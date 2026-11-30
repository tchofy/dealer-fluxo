    // ---------------------------------------------------------------------------------------------
    // Esquema "GTA VI" do Dealer/Tema (id 'vice'; céu de pôr do sol + neon): a barra, os menus, as janelas de configurações e
    // os avisos ganham o mesmo visual que o tema dá aos botões do portal (vidro roxo com borda rosa -> laranja,
    // destaque cheio com o pôr do sol). Tudo fica preso a html[data-dealer-tema-esquema="vice"] (o tema põe esse
    // atributo em cada documento que ele pinta) e o <style> leva data-dealer-tema, para o tema não remapear as
    // cores. A mesma folha entra no portal e em cada tela (iframe): cada regra só acha os elementos do seu lugar.
    // ---------------------------------------------------------------------------------------------
    function cssVice() {
        const H = 'html[data-dealer-tema-esquema="vice"]';
        // Os :not(#...) só aumentam a especificidade, para ganhar de todas as combinações de aparência dos botões
        const V = `${H} :is(#barraDeTarefas, .dbtPreviaBarra):not(#dbtVice1):not(#dbtVice2)`;
        const borda = 'linear-gradient(100deg,#ff3ea5,#ff8c42) border-box';
        const vidro = `linear-gradient(180deg,#3b1d63,#26133f) padding-box, ${borda}`;
        const vidroAceso = 'linear-gradient(180deg,#5b2486,#3a1659) padding-box, linear-gradient(100deg,#ff6cbd,#ffad66) border-box';
        const porDoSol = 'linear-gradient(100deg,#ff3ea5 0%,#ff5f7e 50%,#ff8c42 100%)';
        const brilho = '0 0 10px -5px rgba(255,62,165,.7)';
        const brilhoAceso = '0 0 14px -3px rgba(255,62,165,.85), 0 0 22px -8px rgba(255,140,66,.7)';
        const brilhoDestaque = '0 4px 16px -4px rgba(255,62,165,.75)';
        const textoDestaque = '0 1px 2px rgba(80,0,40,.45)';
        const reflexo = 'linear-gradient(105deg, rgba(255,255,255,0) 40%, rgba(255,255,255,.35) 50%, rgba(255,255,255,0) 60%)';
        const foco = '0 0 0 2px rgba(255,62,165,.3), 0 0 12px -2px rgba(255,62,165,.6)';
        const campos = ':is(input[type=text], input[type=number], input:not([type]), select, textarea)';
        // GTA VI: letreiro pesado (Anton, embutida pelo Dealer/Tema no lugar da Pricedown) e seleção como nos menus do
        // jogo, branca com texto escuro (com o risco do pôr do sol embaixo)
        const A = "'DT Anton', 'Bebas Neue', Impact, 'Arial Narrow', sans-serif";
        const letreiro = `font-family: ${A}; font-weight: 400; letter-spacing: .04em;`;
        const selecao = 'linear-gradient(90deg, #ff3ea5, #ff8c42) left bottom / 100% 3px no-repeat, #ffffff';
        const ESC = '#1a0f2e';
        const cartao = 'rgba(45,26,79,.9)';   // cartões de mensagem do celular do jogo: vidro escuro bem arredondado
        return `
/* ---- Barra de tarefas (e a prévia da aba Barra) ---- */
${V} { color: #ff3ea5; }   /* contorno dos formatos recortados (currentColor) */
${V} button { border-color: transparent; background: ${vidro}; color: #fff0fa; text-shadow: none; box-shadow: ${brilho}; }
${V}.dbte-gradiente button { background: linear-gradient(rgba(255,255,255,.16), rgba(255,255,255,0) 55%) padding-box, ${vidro}; }
${V}.dbte-brilhante button { background: linear-gradient(rgba(255,255,255,.24), rgba(255,255,255,.08) 48%, rgba(255,255,255,0) 52%) padding-box, ${vidro}; }
${V}.dbte-relevo button { box-shadow: inset 0 1px 0 rgba(255,255,255,.2), inset 0 -2px 0 rgba(0,0,0,.4), ${brilho}; }
${V}.dbte-vidro button { background: linear-gradient(180deg,rgba(91,36,134,.55),rgba(38,19,63,.55)) padding-box,
    linear-gradient(100deg,rgba(255,62,165,.75),rgba(255,140,66,.75)) border-box; box-shadow: inset 0 1px 0 rgba(255,255,255,.15), ${brilho}; }
${V}.dbte-contorno button { background: transparent; border-color: #ff3ea5; }
${V}.dbte-contorno:is(.dbtf-chanfrado, .dbtf-seta, .dbtf-divisa, .dbtf-pontas, .dbtf-etiqueta, .dbtf-inclinado) button { background: #26133f; }
${V}.dbte-plano button { background: transparent; box-shadow: none; }
${V} button:not(.ativo):hover { background: ${vidroAceso}; color: #ffffff; box-shadow: ${brilhoAceso}; }
${V}.dbte-contorno button:not(.ativo):hover, ${V}.dbte-plano button:not(.ativo):hover { background: rgba(255,62,165,.16); }
${V}.dbth-sublinhar button:not(.ativo):hover { box-shadow: inset 0 -2px 0 #ff3ea5, ${brilhoAceso}; }
${V}.dbth-reflexo button:not(.ativo):hover { background: ${reflexo} padding-box, ${vidroAceso};
    background-size: 250% 100%, 100% 100%, 100% 100%; animation: barraTarefasReflexo .7s ease-out; }
/* janela ativa: como o item escolhido nos menus do jogo, branca com texto escuro e o risco do pôr do sol */
${V} button.ativo { background: ${selecao}; border-color: #ffffff; color: ${ESC}; text-shadow: none; box-shadow: ${brilhoDestaque}; }
${V} button.ativo:hover { box-shadow: 0 6px 22px -4px rgba(255,120,80,.9); }
${V}.dbth-reflexo button.ativo:hover { background: ${reflexo}, ${selecao}; background-size: 250% 100%, 100% 3px, 100% 100%; animation: barraTarefasReflexo .7s ease-out; }
${V}.dbte-relevo button.ativo { box-shadow: inset 0 2px 4px rgba(80,0,40,.55), ${brilhoDestaque}; }
${V}.dbta-linha button.ativo { box-shadow: inset 0 -3px 0 #2de2e6, ${brilhoDestaque}; }
${V}.dbta-sublinhado button.ativo { background: ${vidro}; color: #ffffff; text-shadow: none; font-weight: bold; box-shadow: inset 0 -3px 0 #ff3ea5, ${brilho}; }
${V}.dbta-sublinhado:is(.dbte-plano, .dbte-contorno) button.ativo { background: transparent; }
${V}.dbta-invertido button.ativo { background: ${porDoSol}; border-color: rgba(255,255,255,.14); color: #ffffff; text-shadow: ${textoDestaque}; }
${V}.dbta-aceso button.ativo { box-shadow: 0 0 0 1px #ff3ea5, 0 0 10px 2px #ff3ea5, 0 0 18px 2px rgba(255,140,66,.6); text-shadow: 0 0 4px rgba(255,255,255,.9); }
${V}.dbta-levantado button.ativo { box-shadow: 0 3px 0 #8a2470, 0 6px 14px -4px rgba(255,62,165,.7); }
/* terminou de carregar em segundo plano: verde-neon (o ✔ e o negrito continuam, não depende só da cor) */
${V} button.concluido { box-shadow: inset 0 -3px 0 #46f2a6, 0 0 10px -4px rgba(70,242,166,.8); }
${V} button.concluido::before { color: #46f2a6; }
${V}.dbtf-circulo button.concluido { box-shadow: inset 0 0 0 2px #46f2a6, 0 0 10px -4px rgba(70,242,166,.8); }
/* doca dos formatos encaixados (e o botão Iniciar, quando toma o lugar dela) */
${V}:is(.dbtf-divisa, .dbtf-inclinado, .dbtf-etiqueta, .dbtf-pontas) button.dbtIniciar { background: linear-gradient(90deg, #3a1760, #8a2470 70%, #ff3ea5);
    color: #ffffff; box-shadow: none; }
${V}::before { background-color: #3a1760; background-image: linear-gradient(90deg, #3a1760, #8a2470 70%, #ff3ea5); }
${H} .dbtPreviaFundo { border-color: #4b2d7a; border-radius: 6px; }

/* ---- Menus (engrenagem, clique direito, sino) ---- */
${H} .x-menu { border-color: #ff3ea5 !important; box-shadow: 0 0 0 1px rgba(255,62,165,.2), 0 12px 30px -8px rgba(255,62,165,.55); }
${H} .x-menu-item-active a.x-menu-item { background: #ffffff !important; border-color: #ffffff !important; border-radius: 3px !important; }
${H} .x-menu-item-active :is(a.x-menu-item, .x-menu-item-text) { color: ${ESC} !important; text-shadow: none; }
${H} .x-menu-item-icon.dbt-ico { background-color: #ff8fd0 !important; }
${H} .x-menu-item-active .x-menu-item-icon.dbt-ico { background-color: #ff3ea5 !important; }
${H} .barraTarefasMenuTitulo { color: #ffd1ec; border-bottom-color: #4b2d7a; text-shadow: 0 0 8px rgba(255,62,165,.7); ${letreiro} font-size: 14px; }
${H} .dbtMenuGrupo { color: #2de2e6; ${letreiro} }
${H} .x-tool.x-tool-dbt-inicio { color: #ffd1ec; }
${H} .x-tool.x-tool-dbt-inicio-over { color: #ffffff; text-shadow: 0 0 6px rgba(255,62,165,.9); }

/* ---- Janelas de configurações e tutoriais ---- */
${H} .barraTarefasConfig fieldset { border-color: #4b2d7a; border-radius: 8px; box-shadow: 0 6px 18px -12px rgba(255,62,165,.6); }
${H} .barraTarefasConfig legend, ${H} .barraTarefasTutorial h3 { color: #ffd1ec; text-shadow: 0 0 8px rgba(255,62,165,.7); ${letreiro} font-size: 14px; }
${H} .barraTarefasConfig .dbtAbas { border-bottom: 1px solid #ff3ea5; border-image: linear-gradient(90deg, #2de2e6, #ff3ea5, #ff8c42) 0 0 1 0; }
${H} .barraTarefasConfig .dbtAba { background: linear-gradient(180deg, #3b1d63, #26133f); border: 1px solid #4b2d7a; border-bottom: 0; border-radius: 5px 5px 0 0; margin-bottom: 0; padding: 5px 12px; color: #e9d8ff; ${letreiro} font-size: 13.5px; text-transform: uppercase; }
${H} .barraTarefasConfig .dbtAba:hover { background: linear-gradient(180deg, #5b2486, #3a1659); color: #ffffff; filter: none; box-shadow: 0 -2px 10px -4px rgba(255,62,165,.7); }
${H} .barraTarefasConfig .dbtAba.ativa { background: ${selecao}; border: 1px solid #ffffff; border-bottom: 0; color: ${ESC}; text-shadow: none;
    box-shadow: 0 -2px 14px -4px rgba(255,62,165,.85); }
${H} .barraTarefasConfig .dbtAbaIco { background-color: #ff8fd0; }
${H} .barraTarefasConfig .dbtAba.ativa .dbtAbaIco { background-color: #ff3ea5; }
${H} .barraTarefasConfig.dbtBuscando .dbtAbas .dbtAba.ativa { background: linear-gradient(180deg, #3b1d63, #26133f); border-color: #4b2d7a;
    color: #e9d8ff; text-shadow: none; box-shadow: none; }
${H} .barraTarefasConfig.dbtBuscando .dbtAbas .dbtAba.ativa .dbtAbaIco { background-color: #ff8fd0; }
/* chaves (liga/desliga): pílula de vidro roxo com contorno neon; ligada, cheia com o pôr do sol e a bolinha branca à direita.
   Tudo em camadas de fundo, com o ::before/::after do visual comum desligados (um desenho só, sem disputar com eles) */
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]) { width: 36px; height: 18px; box-sizing: border-box; border: 1px solid transparent; border-radius: 9px;
    background: radial-gradient(circle at 8px 50%, #c9b3f0 5px, transparent 5.6px) padding-box, linear-gradient(180deg, #2d1a4f, #1a0f2e) padding-box, ${borda};
    box-shadow: none; transition: none; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox])::before, ${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox])::after { content: none; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):hover { box-shadow: ${brilhoAceso}; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):checked {
    background: radial-gradient(circle at calc(100% - 8px) 50%, #ffffff 5px, transparent 5.6px) padding-box, ${porDoSol} padding-box, linear-gradient(100deg, #ff6cbd, #ffad66) border-box;
    box-shadow: ${brilho}; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):checked:hover { box-shadow: ${brilhoAceso}; }
${H} :is(input.dbtChave, .dbtModerno td:last-child > input[type=checkbox]):focus-visible { outline: 2px solid #2de2e6; outline-offset: 2px; }
/* opções em segmentos e cartões de estilo da configuração inicial: a escolhida como nos menus do jogo (branca, risco rosa) */
${H} .dbtSeg { border: 1px solid #4b2d7a; border-radius: 6px; box-shadow: ${brilho}; }
${H} .dbtSeg span { background: linear-gradient(180deg, #3b1d63, #26133f); border-right-color: #4b2d7a; color: #e9d8ff; ${letreiro} font-size: 12.5px; text-transform: uppercase; }
${H} .dbtSeg label:hover input:not(:checked) + span { background: linear-gradient(180deg, #5b2486, #3a1659); color: #ffffff; }
${H} .dbtSeg input:checked + span { background: ${selecao}; color: ${ESC}; text-shadow: none; }
${H} .dbtSeg input:focus-visible + span { outline: 2px solid #2de2e6; outline-offset: -3px; }
${H} .dbtEstiloBarra { border: 1px solid #4b2d7a; border-radius: 10px; background: ${cartao}; color: #e9d8ff; }
${H} .dbtEstiloBarra:hover { border-color: #ff3ea5; box-shadow: ${brilho}; }
${H} .dbtEstiloBarra:has(input:checked) { border-color: transparent; background: linear-gradient(180deg, #3b1d63, #26133f) padding-box, ${borda}; box-shadow: ${brilhoAceso}; color: #ffffff; }
${H} .dbtEstiloBarra:has(input:checked) .dbtNomeEstilo:after { color: #ff8fd0; }
${H} .dbtEstiloBarra:has(input:focus-visible) { outline: 2px solid #2de2e6; }
${H} .barraTarefasConfig.dbtBuscando .dbtAbaPainel::before { color: #ffd1ec; border-bottom-color: #ff3ea5; text-shadow: 0 0 8px rgba(255,62,165,.6); }
${H} ::highlight(dbt-busca-config) { background-color: #ffd23f; color: #1a0f2e; }
${H} .barraTarefasConfig .dbtBotao { border-color: transparent; border-radius: 6px; background: ${vidro}; color: #fff0fa; box-shadow: ${brilho}; }
${H} .barraTarefasConfig .dbtBotao:hover { background: ${vidroAceso}; color: #ffffff; box-shadow: ${brilhoAceso}; }
${H} .barraTarefasConfig ${campos}, ${H} .barraTarefasConfig input.dbtAtalho {
    background-color: #1a0f2e; border: 1px solid #4b2d7a; border-radius: 4px; color: #fff0fa; }
${H} .barraTarefasConfig ${campos}:focus { outline: none; border-color: #ff3ea5; box-shadow: ${foco}; }
${H} .barraTarefasConfig input.dbtCampoBuscaConfig { border-radius: 6px; }
${H} .barraTarefasConfig input.dbtAtalho.gravando { background-color: rgba(255,210,63,.14); border-color: #ffd23f; box-shadow: 0 0 10px -3px rgba(255,210,63,.8); }
${H} .barraTarefasConfig .dbtLimpar:hover { color: #ff4d6d; }
${H} :is(.barraTarefasConfig, .barraTarefasTutorial) { accent-color: #ff3ea5; }
${H} .barraTarefasConfig .dbtListaFluxos { background-color: #1a0f2e; border-color: #4b2d7a; border-radius: 6px; }
${H} .barraTarefasConfig .dbtListaFluxos label:hover { background: rgba(255,62,165,.16); }
${H} .barraTarefasConfig .dbtSobreNome { background: ${porDoSol}; -webkit-background-clip: text; background-clip: text; color: transparent;
    filter: drop-shadow(0 0 6px rgba(255,62,165,.55)); }
${H} .barraTarefasConfig .dbtAvisoAlfa { background: rgba(255,140,66,.12); border-left-color: #ff8c42; color: #ffd9bd; }
${H} .barraTarefasConfig :is(.dbtAvisoDepuracao, .dbtAvisoVolume) { background: rgba(255,77,109,.12); border-left-color: #ff4d6d; color: #ffc2cf; }
${H} .barraTarefasTutorial .dbtAviso { background: rgba(255,210,63,.1); border-color: #ffd23f; border-radius: 6px; color: #fff0fa; }
${H} .barraTarefasTutorial .dbtAviso.dbtAvisoLocal { background: rgba(45,226,230,.08); border-color: #2de2e6; }
${H} .barraTarefasTutorial kbd { background: #2d1a4f; border-color: #ff3ea5 #ff3ea5 #ff8c42; color: #fff0fa; box-shadow: 0 0 6px -2px rgba(255,62,165,.7); }
${H} .barraTarefasTutorial i.fa { color: #ff6cbd; }
/* botões do rodapé (Salvar, Cancelar...) e das caixas de mensagem; o principal (Salvar) cheio com o pôr do sol */
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn { border: 1px solid transparent !important; border-radius: 6px;
    background: ${vidro} !important; box-shadow: ${brilho}; }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn button { color: #fff0fa !important; }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn-over { background: ${vidroAceso} !important; box-shadow: ${brilhoAceso}; }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn-click { transform: translateY(1px); }
${H} :is(.barraTarefasJanela, .x-window-dlg) .x-panel-fbar .x-btn-focus { box-shadow: 0 0 0 2px rgba(45,226,230,.6), ${brilho}; }
${H} .barraTarefasJanela .x-panel-fbar .x-btn.dbtPrimario { background: ${porDoSol} !important; border-color: rgba(255,255,255,.14) !important; box-shadow: ${brilhoDestaque}; }
${H} .barraTarefasJanela .x-panel-fbar .x-btn.dbtPrimario button { color: #ffffff !important; font-weight: bold; text-shadow: ${textoDestaque}; }
${H} .barraTarefasJanela .x-panel-fbar .x-btn.dbtPrimario.x-btn-over { filter: brightness(1.1) saturate(1.1); box-shadow: 0 6px 22px -4px rgba(255,120,80,.9); }

/* ---- Aviso de novos fluxos ---- */
/* como as mensagens que chegam no celular do jogo: cartão de vidro escuro bem arredondado, ícone do app redondo */
${H} .barraTarefasNotificacao { border: 1px solid rgba(255,255,255,.1); border-right: none; border-radius: 18px 0 0 18px; color: #fff0fa;
    background: ${cartao}; -webkit-backdrop-filter: blur(10px) saturate(1.3); backdrop-filter: blur(10px) saturate(1.3);
    box-shadow: 0 0 0 1px rgba(255,62,165,.18), 0 14px 36px -8px rgba(255,62,165,.6); }
${H} .barraTarefasNotificacao strong { color: #ffffff; text-shadow: none; ${letreiro} font-size: 15px; font-weight: 400; }
${H} .barraTarefasNotificacao strong i.fa { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px;
    margin-right: 8px; border-radius: 50%; background: ${porDoSol}; color: #ffffff; font-size: 12px; vertical-align: -2px;
    box-shadow: 0 0 10px -2px rgba(255,62,165,.8); }
${H} .barraTarefasNotificacao .dbtTempo, ${H} .barraTarefasNotificacao .dbtFechar { color: #a48cce; }
${H} .barraTarefasNotificacao .dbtFechar:hover { color: #ffffff; background: #ff4d6d; }
${H} .barraTarefasNotificacao .dbtLinhaFluxo:hover { color: #2de2e6; text-shadow: 0 0 6px rgba(45,226,230,.7); }
${H} .barraTarefasNotificacao .dbtAcoes a { color: #2de2e6; }

/* ---- Busca no menu ---- */
${H} #dbtBuscaMenu { background-color: #22143d; border-color: #ff3ea5; border-radius: 8px; color: #fff0fa;
    box-shadow: 0 0 0 1px rgba(255,62,165,.25), 0 14px 36px -8px rgba(255,62,165,.6); }
${H} #dbtBuscaMenu input { background-color: #1a0f2e; border-color: #4b2d7a; border-radius: 6px; color: #fff0fa; }
${H} #dbtBuscaMenu input:focus { border-color: #ff3ea5; box-shadow: ${foco}; }
${H} #dbtBuscaMenu .dbtBuscaMenuNome { color: #fff0fa; }
${H} #dbtBuscaMenu .dbtBuscaMenuCaminho { color: #a48cce; }
${H} #dbtBuscaMenu .dbtBuscaMenuCaminho b { color: #2de2e6; }
${H} #dbtBuscaMenu li.dbtBuscaMenuItem.dbtMarcado { background: linear-gradient(100deg, rgba(255,62,165,.35), rgba(255,140,66,.22)); border-left-color: #ff3ea5; }
${H} #dbtBuscaMenu li.dbtBuscaMenuItem.dbtMarcado .dbtBuscaMenuCaminho { color: #ffd1ec; }
${H} #dbtBuscaMenu mark { background-color: #ffd23f; color: #1a0f2e; }
${H} #dbtBuscaMenu :is(li.dbtBuscaMenuTitulo, li.dbtBuscaMenuVazio) { color: #a48cce; }
${H} #dbtBuscaMenu .dbtBuscaMenuRodape { background-color: #1a0f2e; border-top-color: #4b2d7a; color: #a48cce; }

/* ---- Avisos das telas (dentro de cada tela) ---- */
${H} span.ErrorViewer>div { background-color: rgba(255,77,109,.14); border-left-color: #ff4d6d; color: #fff0fa !important; }
${H} #dnf-aviso { border: 1px solid rgba(255,77,109,.45); border-radius: 18px; color: #fff0fa;
    background: ${cartao}; -webkit-backdrop-filter: blur(10px) saturate(1.3); backdrop-filter: blur(10px) saturate(1.3);
    box-shadow: 0 0 0 1px rgba(255,77,109,.2), 0 16px 48px -10px rgba(255,62,165,.65); }
${H} #dnf-aviso svg, ${H} #dnf-aviso-pilula svg { color: #ff4d6d; filter: drop-shadow(0 0 4px rgba(255,77,109,.8)); }
${H} #dnf-aviso .dnf-acoes { border-left-color: #4b2d7a; }
${H} #dnf-aviso .dnf-acoes button { border-color: transparent; border-radius: 6px; background: ${vidro}; color: #fff0fa; box-shadow: ${brilho}; }
${H} #dnf-aviso .dnf-acoes button:hover { background: ${vidroAceso}; color: #ffffff; box-shadow: ${brilhoAceso}; }
${H} #dnf-aviso-pilula { border-color: transparent; color: #fff0fa;
    background: linear-gradient(180deg, #3a1760, #26133f) padding-box, linear-gradient(100deg, #ff4d6d, #ff8c42) border-box;
    box-shadow: 0 0 12px -3px rgba(255,77,109,.8); }

/* ---- Busca nas listas de opções (dentro de cada tela) ---- */
${H} #dnf-busca { background-color: #22143d; border-color: #ff3ea5; border-radius: 8px; color: #fff0fa;
    box-shadow: 0 0 0 1px rgba(255,62,165,.25), 0 12px 32px -8px rgba(255,62,165,.6); }
${H} #dnf-busca input { background-color: #1a0f2e; border-color: #4b2d7a; border-radius: 6px; color: #fff0fa; }
${H} #dnf-busca input:focus { border-color: #ff3ea5; box-shadow: ${foco}; }
${H} #dnf-busca li.dnf-desativada { color: #6e5a96; }
${H} #dnf-busca li.dnf-vazio { color: #a48cce; }
${H} #dnf-busca li.dnf-marcada { background: ${porDoSol}; color: #ffffff; text-shadow: ${textoDestaque}; }
${H} #dnf-busca mark { background-color: #ffd23f; color: #1a0f2e; }
${H} #dnf-busca li.dnf-marcada mark { background-color: rgba(255,255,255,.3); color: #ffffff; }
${H} #dnf-busca .dnf-barra-busca { background: linear-gradient(90deg, rgba(45,226,230,.12), rgba(255,62,165,.12)); color: #2de2e6; border-bottom-color: #4b2d7a; }
${H} #dnf-busca .dnf-barra-busca:hover { background: linear-gradient(90deg, rgba(45,226,230,.22), rgba(255,62,165,.22)); }
${H} #dnf-busca .dnf-barra-busca kbd { background-color: #1a0f2e; border-color: #4b2d7a; color: #a48cce; }
${H} #dnf-busca .dnf-rodape { background-color: #1a0f2e; border-top-color: #4b2d7a; color: #a48cce; }
${H} #dnf-lupa { background: ${porDoSol}; border-left-color: rgba(255,255,255,.2); color: #ffffff; box-shadow: 0 0 10px -2px rgba(255,62,165,.85); }
${H} #dnf-lupa:hover { background: ${porDoSol}; filter: brightness(1.12) saturate(1.1); }
`;
    }

