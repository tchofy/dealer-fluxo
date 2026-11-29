    // ------------------------------------------------------------------------------------------------
    // Configuração
    // ------------------------------------------------------------------------------------------------
    function lerConfig() {
        let c = {};
        try { c = JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; } catch (e) { /* sem storage */ }
        c = Object.assign({}, PADRAO, c);
        if (!ESQUEMAS[c.claro] || ESQUEMAS[c.claro].escuro) c.claro = PADRAO.claro;
        if (!ESQUEMAS[c.escuro] || !ESQUEMAS[c.escuro].escuro) c.escuro = PADRAO.escuro;
        if (c.tema !== 'off' && c.tema !== 'auto' && !ESQUEMAS[c.tema]) c.tema = 'off';
        if (c.fonte !== 'original' && !FONTES[c.fonte]) c.fonte = 'original';
        c.tamanho = Math.round(Math.min(TAMANHO_MAX, Math.max(TAMANHO_MIN, Number(c.tamanho) || 100)));
        return c;
    }
    function salvarConfig(c) {
        try { localStorage.setItem(CHAVE, JSON.stringify(c)); } catch (e) { /* sem storage */ }
    }
    const midiaEscura = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    function esquemaAtivo(c) {
        if (c.tema === 'off') return null;
        if (c.tema === 'auto') return (midiaEscura && midiaEscura.matches) ? c.escuro : c.claro;
        return c.tema;
    }

