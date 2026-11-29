    // ------------------------------------------------------------------------------------------------
    // Tradutor de cores para um esquema
    // ------------------------------------------------------------------------------------------------
    const MATIZES = ['vermelho', 'laranja', 'amarelo', 'verde', 'ciano', 'azul', 'magenta'];
    // Matiz "de referência" de cada nome (no OKLab), para classificar as cores do site
    const MATIZ_REF = { vermelho: 25, laranja: 60, amarelo: 100, verde: 142, ciano: 200, azul: 262, magenta: 330 };

    function criarTradutor(e) {
        const P = {};
        for (const k of ['fundo', 'superficie', 'elevado', 'borda', 'apagado', 'texto', ...MATIZES]) P[k] = hexParaRgb(e[k]);
        P.sobreDestaque = P.fundo;                     // texto em cima de cor forte
        const rampa = [[0, P.fundo], [0.05, P.superficie], [0.11, P.elevado], [0.22, P.borda], [0.45, P.apagado], [0.78, P.texto]];
        const textoMin = misturar(P.apagado, P.texto, e.escuro ? 0.35 : 0.6);
        const tMinTexto = 0.5;
        function naRampa(t) {
            if (t <= 0) return P.fundo;
            for (let i = 1; i < rampa.length; i++) {
                if (t <= rampa[i][0]) {
                    const [t0, c0] = rampa[i - 1], [t1, c1] = rampa[i];
                    return misturar(c0, c1, (t - t0) / (t1 - t0));
                }
            }
            return P.texto;
        }
        function matizMaisProximo(h) {
            let melhor = 'azul', dist = 999;
            for (const k of MATIZES) {
                let d = Math.abs(h - MATIZ_REF[k]); d = Math.min(d, 360 - d);
                if (d < dist) { dist = d; melhor = k; }
            }
            return P[melhor];
        }
        const cache = new Map();
        // papel: 'fundo' | 'texto' | 'borda'
        function traduzir(rgba, papel) {
            const chave = papel + rgba.join(',');
            let r = cache.get(chave);
            if (r) return r;
            const { L, C, H } = oklab(rgba);
            let out;
            if (C < 0.045 || (C < 0.07 && L > 0.9)) {             // neutro (cinzas e quase-brancos)
                const t = Math.min(1, Math.max(0, (1 - L)));
                if (papel === 'texto') {
                    if (L > 0.85) out = P.sobreDestaque;          // texto branco: está sobre fundo escuro/colorido
                    else out = t < tMinTexto ? misturar(textoMin, P.texto, t / tMinTexto * 0.3) : naRampa(t);
                } else {
                    out = naRampa(t);
                }
            } else {                                              // cor saturada
                const base = matizMaisProximo(H);
                if (papel === 'fundo') {
                    if (L > 0.88) out = misturar(P.fundo, base, 0.14);        // fundo pastel (destaque leve)
                    else if (L > 0.72) out = misturar(P.fundo, base, 0.32);   // fundo médio
                    else out = base;                                          // fundo forte (texto branco em cima)
                } else if (papel === 'texto' && L > 0.85) {
                    out = misturar(base, P.texto, 0.3);
                } else {
                    out = base;
                }
            }
            r = corCss([out[0], out[1], out[2], rgba[3]]);
            cache.set(chave, r);
            return r;
        }
        // Troca todas as cores de um valor CSS ("1px solid #ccc", "linear-gradient(...)", ...)
        const RE_COR = /#[0-9a-f]{3,8}\b|(?:rgba?|hsla?)\([^)]*\)|\b[a-z]{3,20}\b/gi;
        function traduzirValor(valor, papel) {
            if (!valor) return valor;
            let mudou = false;
            const novo = valor.replace(RE_COR, (tok, pos) => {
                if (/^[a-z]/i.test(tok)) {
                    // palavras: só nomes de cor, e não dentro de url(...) nem nomes de função
                    if (valor[pos + tok.length] === '(' || /url\([^)]*$/i.test(valor.slice(0, pos))) return tok;
                } else if (tok[0] === '#' && /url\([^)]*$/i.test(valor.slice(0, pos))) return tok;
                const c = lerCor(tok);
                if (!c || c.some(v => isNaN(v))) return tok;
                if (c[3] === 0) return tok;
                mudou = true;
                return traduzir(c, papel);
            });
            return mudou ? novo : valor;
        }
        return { P, traduzir, traduzirValor, esquema: e };
    }

    // Propriedade CSS -> papel da cor
    // tamanhos de fonte: só unidades absolutas mudam (em/%/rem já acompanham o pai), keywords viram px
    const KEYWORDS_TAMANHO = { 'xx-small': 9, 'x-small': 10, 'small': 13, 'medium': 16, 'large': 18, 'x-large': 24, 'xx-large': 32, 'xxx-large': 48 };
    const TAMANHO_FONT_ATTR = [0, 10, 13, 16, 18, 24, 32, 48];   // <font size="1..7">
    function escalarTamanho(valor, comKeywords) {
        if (escala === 1 || !valor) return valor;
        const k = comKeywords && KEYWORDS_TAMANHO[valor.trim().toLowerCase()];
        if (k) return arred(k * escala) + 'px';
        return valor.replace(/(\d*\.?\d+)(px|pt|pc|in|cm|mm|q)\b/gi, (m, n, u) => arred(parseFloat(n) * escala) + u);
    }
    const arred = n => Math.round(n * 100) / 100;
    // lugares desenhados com altura fixa em px onde texto maior é cortado: ficam no tamanho original
    // (barras de agendamento do quadro dhtmlx)
    const SEM_ESCALA = /dhx_cal_event/;
    // o CSS do próprio tema (botões, títulos...) também acompanha o tamanho escolhido
    function escalarCss(css) {
        if (escala === 1) return css;
        return css.replace(/(font-size\s*:\s*)(\d*\.?\d+)px/gi, (m, a, n) => a + arred(parseFloat(n) * escala) + 'px')
            .replace(/(\bfont\s*:\s*(?:[a-z0-9-]+\s+)*?)(\d*\.?\d+)px/gi, (m, a, n) => a + arred(parseFloat(n) * escala) + 'px');
    }
    function papelDe(prop) {
        if (prop === 'font-size' || prop === 'line-height') return 'fonte';
        if (prop === 'color' || prop === 'caret-color' || prop === 'text-decoration-color' || prop === '-webkit-text-fill-color' || prop === 'fill' || prop === 'text-emphasis-color') return 'texto';
        if (prop === 'background-color' || prop === 'background-image') return 'fundo';
        if (/^border(-.*)?-color$|^outline-color$|^column-rule-color$|^stroke$|shadow$/.test(prop)) return 'borda';
        return null;
    }

    // Imagens de fundo que são só textura/degradê do tema cinza (ExtJS e WorkWithPlus). Removê-las
    // deixa aparecer a cor de fundo traduzida. Ícones e setas ficam.
    const RE_TEXTURA = /(top-bottom|left-right|white-top-bottom|left-corners|right-corners|\/corners(-blue|-sprite)?\.(gif|png)|\/[a-z0-9-]*bg[a-z0-9-]*\.(gif|png)|tab-strip|tabs-sprite|tab-btm-|light-hd|hd-sprite|grid3?-hrow|grid3-hd-btn|grid3-rowheader|row-over|item-over|\/btn\.gif|\/menu\.gif|text-bg|group-(tb|lr|cs)\.gif|\/tb\.gif|tb-blue|panel-title-light-bg|progress-bg|grid3-special-col|btn[LCR]\.gif|DataTitleCell|HeaderBackground|header_small|line_header|Tab(Un)?[Ss]elected|WorkWithPlusTheme\/Button\.gif|PrpTitulo|Data(Description|Title|Content)Cell)/i;

