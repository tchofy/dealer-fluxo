    // ---- degradês em imagem (tira de 1px repetida) -> linear-gradient com as cores do esquema ----
    const gradientes = new Map();      // "url|repeat" -> {dir, stops} | null | 'pendente'
    let reprocessar = 0;
    function amostrarGradiente(im, rep) {
        const w = im.naturalWidth, h = im.naturalHeight;
        if (!w || !h) return null;
        let vertical;
        if (rep === 'repeat-x' || (w === 1 && h > 1)) vertical = true;
        else if (rep === 'repeat-y' || (h === 1 && w > 1)) vertical = false;
        else return null;
        const n = vertical ? h : w;
        if (n < 2 || n > 600) return null;
        const cv = doc.createElement('canvas');
        cv.width = w; cv.height = h;
        const cx = cv.getContext('2d');
        cx.drawImage(im, 0, 0);
        const linha = vertical ? cx.getImageData(Math.floor(w / 2), 0, 1, h).data : cx.getImageData(0, Math.floor(h / 2), w, 1).data;
        const cor = i => [linha[i * 4], linha[i * 4 + 1], linha[i * 4 + 2], linha[i * 4 + 3] / 255];
        const m = Math.min(n, 8), stops = [];
        for (let k = 0; k < m; k++) { const i = Math.round(k * (n - 1) / (m - 1)); stops.push([cor(i), i]); }
        return { vertical, n, stops };
    }
    function agendarReprocesso() {
        if (reprocessar) return;
        reprocessar = window.setTimeout(() => {
            reprocessar = 0;
            if (!motorAtivo()) return;
            processandoInline = true;
            try {
                processarTodasFolhas();
                doc.querySelectorAll('[style*="url(" i]').forEach(processarInline);
            } finally { processandoInline = false; }
        }, 60);
    }
    // url(...) de uma textura -> linear-gradient traduzido, ou null (some: fica a cor de fundo)
    function gradienteDe(valor, rep, pos, base) {
        const m = valor.match(/^\s*url\(\s*(['"]?)([^'")]+)\1\s*\)\s*$/i);
        if (!m) return null;
        let url;
        try { url = new URL(m[2], base || doc.baseURI).href; } catch (e) { return null; }
        const chave = url + '|' + (rep || '');
        let g = gradientes.get(chave);
        if (g === undefined) {
            gradientes.set(chave, 'pendente');
            const im = new Image();
            im.onload = () => {
                let r = null;
                try { r = amostrarGradiente(im, rep); } catch (e) { r = null; }
                gradientes.set(chave, r);
                if (r) agendarReprocesso();
            };
            im.onerror = () => gradientes.set(chave, null);
            im.src = url;
            return null;
        }
        if (!g || g === 'pendente') return null;
        // a tira começa no início ou no fim do elemento; outra posição = sprite, não dá para replicar
        const ts = (pos || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
        let tx = ts[0], ty = ts[1];
        if (ts.length === 1 && /^(top|bottom)$/.test(tx)) { ty = tx; tx = undefined; }
        const tok = g.vertical ? ty : tx;
        const ancora = !tok || /^(0(px|%)?|left|top)$/.test(tok) ? 'ini' : /^(100%|right|bottom)$/.test(tok) ? 'fim' : null;
        if (!ancora) return null;
        const fim = ancora === 'fim';
        const dir = g.vertical ? (fim ? 'to top' : 'to bottom') : (fim ? 'to left' : 'to right');
        const stops = fim ? g.stops.slice().reverse().map(([c, i]) => [c, g.n - 1 - i]) : g.stops;
        return `linear-gradient(${dir}, ${stops.map(([c, i]) => (c[3] < 0.05 ? 'transparent' : trad.traduzir(c, 'fundo')) + ' ' + i + 'px').join(', ')})`;
    }
    // imagens de fundo trocadas por CSS desenhado com as cores do esquema
    function fundoEspecial(valor) {
        if (/RequiredTriangle\./i.test(valor)) return `linear-gradient(135deg, ${corCss(trad.P.vermelho)} 0 5px, transparent 5px)`;
        return null;
    }
    function traduzirFundo(valor, rep, pos, base) {
        if (!/url\(/i.test(valor)) return /gradient\(/i.test(valor) ? trad.traduzirValor(valor, 'fundo') : null;
        const esp = fundoEspecial(valor);
        if (esp) return esp;
        if (RE_TEXTURA.test(valor) || /^repeat-[xy]$/.test(rep)) {
            // ExtJS: sprites e bordas em pedaços, melhor cor chapada (os ajustes cuidam do resto)
            if (/\/ext\/|resources\/images\//i.test(valor) || /\/ext\//i.test(base || '')) return 'none';
            return gradienteDe(valor, rep, pos, base) || 'none';
        }
        return null;
    }

    // Véu/sombra: fundo escuro e translúcido (pela cor ou pela opacidade do elemento). Fica como está:
    // traduzido, o preto viraria a cor do texto e o véu ficaria claro nos temas escuros.
    function ehVeu(valor, opacidade) {
        const c = lerCor(valor.trim());
        if (!c || c.some(v => isNaN(v))) return false;
        const translucido = c[3] < 0.8 || (opacidade !== '' && parseFloat(opacidade) < 0.95);
        if (!translucido) return false;
        const { L, C } = oklab(c);
        return L < 0.4 && C < 0.05;
    }

    function traduzirRegras(regras, base, saida) {
        for (const regra of regras) {
            if (regra.type === 1) {                               // CSSStyleRule
                const st = regra.style;
                let decl = '';
                for (let i = 0; i < st.length; i++) {
                    const prop = st[i];
                    const papel = papelDe(prop);
                    if (!papel) continue;
                    if (papel === 'fonte' ? escala === 1 || SEM_ESCALA.test(regra.selectorText) : !trad) continue;
                    const valor = st.getPropertyValue(prop);
                    if (!valor) continue;
                    const prio = st.getPropertyPriority(prop) ? ' !important' : '';
                    let novo;
                    if (papel === 'fonte') novo = escalarTamanho(valor, prop === 'font-size');
                    else if (prop === 'background-image') {
                        // textura: nome conhecido, ou imagem repetida só na horizontal/vertical (degradê de 1px)
                        const rep = st.getPropertyValue('background-repeat');
                        const pos = st.getPropertyValue('background-position');
                        novo = traduzirFundo(valor, rep, pos, base);
                        if (novo === null) continue;
                    } else if (prop === 'background-color' && ehVeu(valor, st.getPropertyValue('opacity'))) continue;
                    else novo = trad.traduzirValor(valor, papel);
                    if (novo !== valor) decl += `${prop}:${absolutizarUrls(novo, base)}${prio};`;
                }
                // borda "afundada" do Windows 98 (campos do GeneXus: .Attribute e companhia) vira borda lisa.
                // Só onde o site pôs inset. Os outros border-style também vão para a cópia, sem mudar, para manter
                // a ordem do site: ex. .ReadonlyAttribute{border-style:none} vem depois do grupo inset e tem de ganhar.
                if (trad) for (const lado of ['top', 'right', 'bottom', 'left']) {
                    const p = `border-${lado}-style`, v = st.getPropertyValue(p);
                    if (v) decl += `${p}:${v === 'inset' ? 'solid' : v}${st.getPropertyPriority(p) ? ' !important' : ''};`;
                }
                if (decl) saida.push(`${regra.selectorText}{${decl}}`);
            } else if (regra.type === 4 || regra.type === 12) {   // @media / @supports
                const dentro = [];
                traduzirRegras(regra.cssRules, base, dentro);
                if (dentro.length) saida.push(`${regra.type === 4 ? '@media ' + (regra.conditionText || regra.media.mediaText) : '@supports ' + regra.conditionText}{${dentro.join('')}}`);
            } else if (regra.type === 3 && regra.styleSheet) {    // @import
                let sub;
                try { sub = regra.styleSheet.cssRules; } catch (e) { continue; }
                traduzirRegras(sub, regra.styleSheet.href || base, saida);
            }
        }
    }

    function processarFolha(no) {
        if (!motorAtivo() || !no.sheet || no.id && no.id.startsWith(PREFIXO)) return;
        // marcada para não traduzir (ex. o CSS dos especiais do Fluxo). Conferir aqui cobre todos os caminhos, inclusive a
        // troca do texto de um <style> (chega como nó de texto novo, sem passar pelas conferências de quem chama)
        if (no.hasAttribute('data-dealer-tema')) return;
        if (no.tagName === 'LINK' && !/stylesheet/i.test(no.rel)) return;
        let regras;
        try { regras = no.sheet.cssRules; } catch (e) { return; }  // outra origem
        if (!regras) return;
        const saida = [];
        traduzirRegras(regras, no.sheet.href || doc.baseURI, saida);
        let copia = copias.get(no);
        if (!copia) {
            copia = doc.createElement('style');
            copia.id = PREFIXO + '-copia';
            copia.setAttribute('data-dealer-tema', '');
            copias.set(no, copia);
        }
        const texto = saida.join('\n');
        if (copia.textContent !== texto) copia.textContent = texto;     // mesmo texto: não recalcula o documento todo
        if (no.nextSibling !== copia) no.parentNode && no.parentNode.insertBefore(copia, no.nextSibling);
    }

    function processarTodasFolhas() {
        doc.querySelectorAll('link[rel~="stylesheet" i], style').forEach(no => {
            if (no.hasAttribute('data-dealer-tema')) return;
            if (no.tagName === 'LINK' && !no.sheet) return;     // ainda carregando: o evento load chama de novo
            processarFolha(no);
        });
    }

