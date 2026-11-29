    // ---- CSS base do esquema (vai antes das folhas do site: só preenche o que o site não define) ----
    function cssBase(e, P) {
        const c = corCss;
        const destaque = c(P.azul);
        return `
:root{color-scheme:${e.escuro ? 'dark' : 'light'};scrollbar-color:${c(P.borda)} ${c(P.fundo)}}
html{background-color:${c(P.fundo)};color:${c(P.texto)}}
:where(input:not([type="image" i]),textarea,select,button){background-color:${c(P.superficie)};color:${c(P.texto)};border-color:${c(P.borda)}}
::selection{background:${destaque};color:${c(P.sobreDestaque)}}
`;
    }
