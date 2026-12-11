    // ---- fonte escolhida (independe do tema de cores) ----
    let escala = 1;                    // tamanho das fontes: 1 = original
    function motorAtivo() { return !!trad || escala !== 1; }
    const fontesRegistradas = new Set();
    function cssFonte(id) {
        const pilha = pilhaFonte(id);
        let css = '';
        if (escala !== 1) css += `html{font-size:${arred(16 * escala)}px}\n`;   // base do rem e de quem não define tamanho
        if (pilha) {
            // tudo, menos fontes de ícone (Font Awesome etc.) e texto monoespaçado
            const fora = ':not(.fa):not([class^="fa-"]):not([class*=" fa-"]):not([class^="icon-"]):not([class*=" icon-"]):not([class*="glyphicon"])'
                + ':not(code):not(pre):not(kbd):not(samp):not(tt):not(.cke_editable):not(.cke_editable *)';
            css += `html,body,html *${fora}{font-family:${pilha}!important}\n`;
        }
        return css;
    }
    function aplicarFonte(c, esc) {
        const antes = escala; escala = esc;
        const css = cssFonte(c.fonte);
        escala = antes;
        const el = doc.getElementById(PREFIXO + '-fonte');
        if (!css) { if (el) el.remove(); return; }
        garantirEstilo(PREFIXO + '-fonte', css, false);
        const f = FONTES[c.fonte];
        if (f && f.tipo === 'web' && !fontesRegistradas.has(c.fonte)) {
            fontesRegistradas.add(c.fonte);
            let carregador = null;
            try { carregador = window.top.__dealerTemaFontes; } catch (e) { /* outra origem */ }
            if (!carregador) carregador = criarCarregadorFontes();
            carregador.obter(c.fonte).then(arquivos => {
                const FF = doc.defaultView && doc.defaultView.FontFace;
                if (!FF || !doc.fonts) return;
                for (const a of arquivos) {
                    try {
                        const face = new FF(familiaWeb(c.fonte), a.dados, { style: a.estilo, weight: a.peso, unicodeRange: a.faixa || 'U+0-10FFFF', display: 'swap' });
                        doc.fonts.add(face);
                        face.load().catch(() => {});
                    } catch (e) { /* arquivo ruim: fica a próxima fonte da pilha */ }
                }
            }).catch(e => { fontesRegistradas.delete(c.fonte); console.warn('[Dealer/Tema] fonte', c.fonte, e); });
        }
    }

    function aplicar() {
        if (!doc.documentElement) {                    // document-start muito cedo: espera o <html>
            new MutationObserver((m, o) => { if (doc.documentElement) { o.disconnect(); aplicar(); } }).observe(doc, { childList: true });
            return;
        }
        const c = lerConfig();
        const id = esquemaAtivo(c);
        const novo = id ? criarTradutor(ESQUEMAS[id]) : null;
        const novasImagens = c.imagens !== false;
        depurar = !!c.debug;
        if (!depurar) esconderOriginal();
        const novosOcultos = DEALER_TEMA_MOSTRAR_BOTOES_OCULTOS || !!c.ocultos;
        if (novosOcultos !== mostrarOcultos) {          // só ressincroniza os botões já trocados
            mostrarOcultos = novosOcultos;
            doc.querySelectorAll('[data-dt-oculto]').forEach(el => { const px = proxyDe.get(el); if (px) sincronizarProxy(el, px); });
        }
        const novaEscala = (c.tamanho || 100) / 100;
        aplicarFonte(c, novaEscala);
        const mesmasCores = trad ? !!novo && trad.esquema === novo.esquema : !novo;
        if (mesmasCores && trocarImagens === novasImagens && escala === novaEscala) return;
        // desfaz o anterior
        if (motorAtivo()) {
            if (observador) observador.disconnect();
            copias.forEach(cp => cp.remove());
            copias.clear();
            const emMassa = doc.getElementById(PREFIXO + '-inline');      // regras de inlineEmMassa
            if (emMassa) emMassa.remove();
            doc.querySelectorAll('[style],[bgcolor],font[color],font[size]').forEach(restaurarInline);
            removerProxies();
        }
        trad = novo;
        trocarImagens = novasImagens;
        escala = novaEscala;
        if (!trad) {
            ['-base', '-ajustes'].forEach(s => { const el = doc.getElementById(PREFIXO + s); if (el) el.remove(); });
            doc.documentElement.removeAttribute('data-dealer-tema-esquema');
        } else {
            doc.documentElement.setAttribute('data-dealer-tema-esquema', id);
            garantirEstilo(PREFIXO + '-base', cssBase(trad.esquema, trad.P), true);
        }
        aplicarFonte(c, escala);
        if (motorAtivo() && doc.readyState !== 'loading') ligar();
        else if (motorAtivo()) quandoCorpo(adiantarEstilos);
    }

    // As cópias traduzidas das folhas e os ajustes entram assim que o <body> começa, não só no DOMContentLoaded: cada
    // linha já chega com eles, em vez de o documento inteiro ser recalculado no fim (num relatório de 900 mil
    // elementos, 6 a 14 s com a aba travada para cada folha nova). cssAjustes só olha o <head> (ExtJS, dhtmlx,
    // relatório), então no fim o texto costuma ser o mesmo e garantirEstilo não mexe; a agenda (que olha o corpo)
    // é pequena.
    function quandoCorpo(fn) {
        if (doc.body) { fn(); return; }
        new MutationObserver((m, o) => { if (doc.body) { o.disconnect(); fn(); } }).observe(doc.documentElement, { childList: true });
    }
    function adiantarEstilos() {
        if (!motorAtivo() || !trad || doc.readyState !== 'loading') return;
        processarTodasFolhas();             // as folhas do <head> (no relatório, o <style> de 61 KB dele) já estão lá
        garantirEstilo(PREFIXO + '-ajustes', escalarCss(cssAjustes(trad.esquema, trad.P)), false, PREFIXO + '-fonte');
        if (ehRelatorioRs()) adiantarInlineRelatorio();
    }

    function ligar() {
        if (!motorAtivo()) return;
        processandoInline = true;
        const t0 = performance.now();
        try {
            processarTodasFolhas();
            varrerInline(doc.documentElement);
            varrerImagens(doc.documentElement);
        } finally { processandoInline = false; }
        tempoLigar = performance.now() - t0;
        if (trad) {
            garantirEstilo(PREFIXO + '-base', cssBase(trad.esquema, trad.P), true);
            garantirEstilo(PREFIXO + '-ajustes', escalarCss(cssAjustes(trad.esquema, trad.P)), false, PREFIXO + '-fonte');
        }
        aplicarFonte(lerConfig(), escala);
        if (!observador) observador = new MutationObserver(aoMudarDom);
        observador.observe(doc.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'bgcolor', 'color', 'src', 'disabled', 'title', 'class', 'hidden'] });
    }

    // <link> carregou: traduz a folha
    doc.addEventListener('load', ev => {
        const t = ev.target;
        if (motorAtivo() && t && t.tagName === 'LINK') processarFolha(t);
    }, true);
    doc.addEventListener('DOMContentLoaded', ligar);
    window.addEventListener('load', () => {
        if (!motorAtivo()) return;
        processarTodasFolhas();
        if (trad) garantirEstilo(PREFIXO + '-ajustes', escalarCss(cssAjustes(trad.esquema, trad.P)), false, PREFIXO + '-fonte');
    });
    window.addEventListener('storage', ev => { if (ev.key === CHAVE) aplicar(); });
    if (midiaEscura) {
        const f = () => { if (lerConfig().tema === 'auto') aplicar(); };
        midiaEscura.addEventListener ? midiaEscura.addEventListener('change', f) : midiaEscura.addListener(f);
    }

    aplicar();

