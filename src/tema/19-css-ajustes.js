    // ---- ajustes finos (vão depois de tudo) ----
    function cssAjustes(e, P) {
        const c = corCss;
        const x = (a, b, t) => c(misturar(P[a], P[b], t));
        const ext = !!doc.querySelector('script[src*="W5Portal"], link[href*="ext-all"]');
        let s = `
input:focus,textarea:focus,select:focus{outline-color:${c(P.azul)}}
::-webkit-scrollbar{background-color:${c(P.fundo)}}
::-webkit-scrollbar-thumb{background-color:${c(P.borda)};border:2px solid ${c(P.fundo)};border-radius:6px}
::-webkit-scrollbar-corner{background-color:${c(P.fundo)}}
`;
        if (e.escuro) s += `
img{filter:brightness(.92)}
img[src$="logo.png" i],img[src*="logo_dealer" i]{filter:invert(.8) hue-rotate(180deg) brightness(1.1)}
/* botões do GeneXus são imagens com o texto desenhado (fundo branco): inverte mantendo o matiz */
input[type="image"][src*="/btn" i],img[src*="/btn" i],input[type="image"][src*="Resources/Portuguese/" i],img[src*="Resources/Portuguese/" i]{filter:invert(.88) hue-rotate(180deg) saturate(1.3)}
`;
        if (ext) s += `
.x-window-tl,.x-window-tr,.x-window-tc,.x-window-ml,.x-window-mr,.x-window-mc,.x-window-bl,.x-window-br,.x-window-bc{background-color:${c(P.elevado)}}
.x-window-mc{border-color:${c(P.borda)}}
.x-panel-tl,.x-panel-tr,.x-panel-tc,.x-panel-bl,.x-panel-br,.x-panel-bc,.x-panel-ml,.x-panel-mr{background-color:${c(P.elevado)}}
.x-panel-header,.x-panel-tc .x-panel-header{color:${c(P.texto)}}
.x-panel-header,.x-window-header{background-color:${c(P.elevado)}}
/* títulos das janelas */
.x-window-tl .x-window-header{color:${c(P.texto)}!important;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Tahoma,sans-serif!important;font-size:12.5px!important;font-weight:600!important;line-height:14px}
.x-window-header-text{display:inline-flex;align-items:center;letter-spacing:.2px;padding-left:6px}
.x-window{border-radius:7px 7px 0 0;box-shadow:0 0 0 1px ${c(P.borda)}}
.x-window-tl{border-radius:7px 7px 0 0;border-bottom:1px solid ${c(P.borda)};background-color:${c(P.elevado)}!important;
  background-image:linear-gradient(to bottom,${e.escuro ? x('elevado', 'texto', .07) : c(P.fundo)},${c(P.elevado)})!important;box-shadow:inset 0 1px 0 ${e.escuro ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.7)'}}
.x-window-tr,.x-window-tc,.x-window-maximized .x-window-tc,.x-window-tl .x-window-header{background:transparent!important}
/* maximizada ocupa a área toda: cantos retos */
.x-window-maximized,.x-window-maximized .x-window-tl{border-radius:0!important}
.x-toolbar{background-color:${c(P.superficie)};border-color:${c(P.borda)}}
.x-menu{background-color:${c(P.superficie)};border-color:${c(P.borda)}}
/* item de menu em foco: o ExtJS pinta o <li> (quadrado, com borda); o realce fica só no <a> arredondado */
.x-menu-list-item.x-menu-item-active{background:transparent!important;background-image:none!important;border-color:transparent!important}
.x-menu-item-active a.x-menu-item{background-color:${x('fundo', 'azul', .25)}!important;background-image:none!important;border-color:transparent!important;
  box-shadow:inset 0 0 0 1px ${x('fundo', 'azul', .5)}}
.x-menu-sep{background-color:${c(P.borda)};border-color:${c(P.borda)}}
.x-btn-over .x-btn-mc,.x-btn-over .x-btn-tl,.x-btn-over .x-btn-tr,.x-btn-over .x-btn-tc,.x-btn-over .x-btn-ml,.x-btn-over .x-btn-mr,.x-btn-over .x-btn-bl,.x-btn-over .x-btn-br,.x-btn-over .x-btn-bc,
.x-btn-menu-active .x-btn-mc,.x-btn-menu-active .x-btn-tl,.x-btn-menu-active .x-btn-tr,.x-btn-menu-active .x-btn-tc,.x-btn-menu-active .x-btn-ml,.x-btn-menu-active .x-btn-mr,.x-btn-menu-active .x-btn-bl,.x-btn-menu-active .x-btn-br,.x-btn-menu-active .x-btn-bc{background-color:${x('fundo', 'azul', .25)}}
.x-tab-strip-top,.x-tab-panel-header{background-color:${c(P.superficie)}}
.x-tab-strip li.x-tab-strip-active .x-tab-right,.x-tab-strip-active .x-tab-strip-inner{background-color:${c(P.elevado)}}
.x-grid3-header,.x-grid3-hd-row td{background-color:${c(P.superficie)}}
.x-grid3-row-over{background-color:${x('fundo', 'azul', .15)}}
.x-tip,.x-tip .x-tip-body{background-color:${c(P.elevado)};color:${c(P.texto)}}
.x-shadow *{opacity:.5}
/* caixas de mensagem do ExtJS (Ext.Msg: aviso de fim de sessão, confirmações): cartão inteiro arredondado, corpo sem
   faixa própria e botões do rodapé com cara de botão (no tema eles viravam só texto) */
.x-window-dlg{border-radius:8px;box-shadow:0 0 0 1px ${c(P.borda)},0 12px 32px rgba(0,0,0,${e.escuro ? .45 : .18})}
.x-window-dlg .x-window-bl{border-radius:0 0 8px 8px}
.x-window-dlg .x-window-mc{border:0!important;background:${c(P.elevado)}!important}
.x-window-dlg .x-window-body{background:transparent!important;padding:14px 16px 8px!important;box-sizing:border-box}
.x-window-dlg .ext-mb-text{color:${c(P.texto)}!important;font-size:13px;line-height:1.45}
.x-window-dlg .x-window-footer{padding:6px 0 10px}
.x-window-dlg~.x-shadow,.x-window-dlg+.x-shadow{display:none!important}
.x-panel-btns table.x-btn{border-collapse:separate;border-radius:5px;background-color:${c(P.superficie)};box-shadow:inset 0 0 0 1px ${c(P.borda)};transition:background-color .15s,box-shadow .15s}
.x-panel-btns table.x-btn td{background:transparent!important;background-image:none!important}
.x-panel-btns table.x-btn button.x-btn-text{color:${c(P.texto)}!important;font-weight:600;height:24px}
.x-panel-btns table.x-btn-over{background-color:${x('superficie', 'azul', e.escuro ? .18 : .1)};box-shadow:inset 0 0 0 1px ${x('borda', 'azul', .55)}}
.x-panel-btns table.x-btn-focus{box-shadow:inset 0 0 0 1px ${c(P.azul)},0 0 0 2px ${x('fundo', 'azul', .35)}}
.x-panel-btns table.x-btn-click{background-color:${x('superficie', 'azul', .3)}}
${e.escuro && !trocarImagens ? '.x-menu-item-checked .x-menu-item-icon,.x-menu-group-item .x-menu-item-icon,.x-tool,.x-tbar-loading,.x-tbar-page-first,.x-tbar-page-prev,.x-tbar-page-next,.x-tbar-page-last{filter:invert(.85) hue-rotate(180deg)}' : ''}
`;
        s += cssComponentes(e, P);
        if (trocarImagens) s += cssImagens(e, P, ext);
        if (typeof e.extra === 'function') s += e.extra(P, c, x);   // CSS próprio de um esquema (ex. 'vice')
        return s;
    }

