    // ---- cores em style="" e atributos bgcolor/color ----
    function processarInline(el) {
        if (!el.style || el.hasAttribute && el.hasAttribute('data-dealer-tema')) return;
        let reg = inline.get(el);
        const st = el.style;
        // atributos antigos de HTML
        const attrFundo = el.getAttribute && el.getAttribute('bgcolor');
        const attrCor = el.tagName === 'FONT' ? el.getAttribute('color') : null;
        const attrTam = el.tagName === 'FONT' ? el.getAttribute('size') : null;
        if (!st.length && !attrFundo && !attrCor && !attrTam && !reg) return;
        if (!reg) { reg = {}; inline.set(el, reg); }
        const vistos = new Set();
        for (let i = 0; i < st.length; i++) {
            const prop = st[i];
            const papel = papelDe(prop);
            if (!papel) continue;
            if (papel === 'fonte' ? escala === 1 : !trad) continue;
            vistos.add(prop);
            const atual = st.getPropertyValue(prop);
            const r = reg[prop];
            if (r && r[1] === atual) continue;                 // já é o valor traduzido
            reg[prop] = [atual, null, st.getPropertyPriority(prop)];
        }
        for (const prop of Object.keys(reg)) {
            if (prop.startsWith('@')) continue;
            if (!vistos.has(prop)) { delete reg[prop]; continue; }
            const r = reg[prop];
            if (r[0] === '' && r[3]) continue;                     // valor posto pelo próprio tema (contraste, <font size>)
            let novo;
            if (papelDe(prop) === 'fonte') novo = escalarTamanho(r[0], prop === 'font-size');
            else if (prop === 'background-image') {
                novo = traduzirFundo(r[0], st.getPropertyValue('background-repeat'), st.getPropertyValue('background-position'), doc.baseURI);
                if (novo === null) novo = r[0];
            } else if (prop === 'background-color' && ehVeu(r[0], st.getPropertyValue('opacity'))) novo = r[0];
            else novo = trad.traduzirValor(r[0], papelDe(prop));
            if (novo !== st.getPropertyValue(prop)) st.setProperty(prop, novo, r[2]);
            r[1] = st.getPropertyValue(prop);
        }
        if (attrTam && escala !== 1 && !vistos.has('font-size')) {      // <font size="2">: vira px já escalado
            const m = /^([+-]?)(\d)$/.exec(attrTam.trim());
            if (m) {
                let n = +m[2]; if (m[1] === '+') n = 3 + n; else if (m[1] === '-') n = 3 - n;
                st.setProperty('font-size', arred(TAMANHO_FONT_ATTR[Math.min(7, Math.max(1, n))] * escala) + 'px');
                reg['font-size'] = ['', st.getPropertyValue('font-size'), '', true];
            }
        }
        if (!trad) return;
        if (attrFundo && !vistos.has('background-color')) {
            const c = lerCor(attrFundo);
            if (c) { st.setProperty('background-color', trad.traduzir(c, 'fundo')); reg['@bgcolor'] = true; reg['background-color'] = [attrFundo, st.getPropertyValue('background-color'), '', true]; }
        }
        garantirContraste(el, reg, vistos);
        corDeCategoria(el, reg);
        situacaoAgenda(el, reg);
        if (attrCor && !vistos.has('color')) {
            const c = lerCor(attrCor);
            if (c) { st.setProperty('color', trad.traduzir(c, 'texto')); reg['color'] = [attrCor, st.getPropertyValue('color'), '', true]; }
        }
    }

    // Fundo vindo do próprio elemento (style/bgcolor) + texto herdado ou de classe: a tradução de cada um é
    // feita sem saber do outro (ex. agenda: fundo "Orange" vira um tom escuro, mas o texto branco vira o
    // escuro "sobre destaque"). Se o texto resultante não dá para ler, troca pela cor de texto do esquema
    // que tiver mais contraste com o fundo novo. Separadores e ícones dentro herdam a correção.
    function luminancia(c) {
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    }
    function contraste(a, b) { const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    function garantirContraste(el, reg, vistos) {
        if (vistos.has('color') || reg.color) return;        // o site definiu a cor do texto ali mesmo, ou já corrigido
        if (!reg['background-color']) return;
        const fundo = lerCor(el.style.getPropertyValue('background-color'));
        if (!fundo || fundo[3] < 0.6 || !el.isConnected) return;
        const texto = lerCor(getComputedStyle(el).color);
        if (!texto || contraste(fundo, texto) >= 3) return;
        const opcoes = [trad.P.texto, trad.P.sobreDestaque, trad.P.fundo];
        let melhor = opcoes[0], cm = 0;
        for (const o of opcoes) { const k = contraste(fundo, o); if (k > cm) { cm = k; melhor = o; } }
        el.style.setProperty('color', corCss([melhor[0], melhor[1], melhor[2], 1]));
        reg.color = ['', el.style.getPropertyValue('color'), '', true];
        el.setAttribute('data-dt-contraste', '');           // ícones sem cor própria lá dentro seguem o texto corrigido
        el.style.setProperty('--dt-contraste', reg.color[1]);
    }

    // Quadro de agendamento (dhtmlxScheduler em QuadroAgendamento.shtml) e a legenda dele na tela que o contém:
    // as cores são categorias (tipo de serviço, situação). A tradução genérica inverte a luminosidade (amarelo
    // vira escuro, preto vira claro) e a legenda deixa de bater com os cartões. Aqui cada cor original vira a cor
    // de destaque equivalente do esquema, igual nos cartões, na faixa de situação e na legenda.
    const QUADRO_CATEGORIAS = {
        ffff00: 'amarelo',                    // Acessórios / cliente aguardando
        ff0000: 'vermelho', ee0000: 'vermelho', // Diagnóstico / confirmado
        '808080': 'apagado',                  // Revisão
        '008000': 'verde',                    // Rep. Geral
        ffa500: 'laranja', ff8000: 'laranja', // Alin/Balanc
        '000000': 'texto',                    // Retorno
        a52a2a: 'magenta', '800080': 'magenta', // Teste
        '0000ff': 'azul',                     // Quick Srv.
        add8e6: 'ciano',                      // Tempo Ad.
        d3d3d3: ['apagado', 'fundo', .4],     // Almoço
        c0c0ff: ['azul', 'apagado', .55],     // Ausência
    };
    const SEL_CATEGORIA = '.dhx_cal_event_line, .dhx_cal_event_line > .status, fieldset[id^="GROUPLEGENDA" i] td[bgcolor]';
    function corDeCategoria(el, reg) {
        const r = reg['background-color'];
        if (!r || !el.matches || !el.matches(SEL_CATEGORIA)) return;
        const o = lerCor(r[0]);
        const k = o && o[3] > 0 && QUADRO_CATEGORIAS[corCss([o[0], o[1], o[2], 1]).slice(1)];
        if (!k) { if (el.hasAttribute('data-dt-cat')) limparCategoria(el); return; }
        const P = trad.P, escuro = trad.esquema.escuro;
        const cor = Array.isArray(k) ? misturar(P[k[0]], P[k[1]], k[2]) : P[k];
        el.style.setProperty('--dt-cat', corCss(cor));
        el.style.setProperty('--dt-cat-fundo', corCss(misturar(P.fundo, cor, escuro ? .26 : .2)));
        el.style.setProperty('--dt-cat-sobre', corCss(misturar(P.fundo, cor, escuro ? .4 : .32)));
        el.style.setProperty('--dt-cat-borda', corCss(misturar(P.fundo, cor, escuro ? .55 : .5)));
        el.setAttribute('data-dt-cat', '');
    }
    // Consulta Agendamento Diário (wp_agendamentodiario.aspx): cada bloco de 10 minutos é uma tabelinha com a cor
    // da situação no style. Traduzidas uma a uma, Disponível e Almoço ficam quase iguais e a legenda deixa de bater.
    // A cor original vira data-dt-agenda e o CSS (cssImagens) desenha cada situação com cor E padrão próprios.
    const AGENDA_SITUACOES = { '0000ff': 'agendado', '009600': 'os', a0a0a0: 'indisponivel', dcdcdc: 'disponivel', c8bee6: 'ausente' };
    const SEL_AGENDA = 'table[id^="TABLEBLOCOHORA_"], table[id^="TABLEHORAFIXA_"]';
    function situacaoAgenda(el, reg) {
        const r = reg['background-color'];
        if (!r || !el.matches || !el.matches(SEL_AGENDA)) return;
        const o = lerCor(r[0]);
        let k = null;
        if (o && o[3] > 0) {
            const hex = corCss([o[0], o[1], o[2], 1]).slice(1);
            if (el.id.startsWith('TABLEHORAFIXA_')) k = hex === 'dcdcdc' ? 'agora' : 'hora';      // hora atual: cinza com borda preta
            else k = AGENDA_SITUACOES[hex] || (o[0] > 170 && o[1] < 110 && o[2] < 110 ? 'atrasado' : null);   // atraso: pelo tom vermelho
        }
        if (k) el.setAttribute('data-dt-agenda', k); else el.removeAttribute('data-dt-agenda');
    }

    // Relatórios do Reporting Services ("Microsoft Report", dentro de aprc_reportingservices.aspx): só as cores
    // traduzidas. Num relatório grande (Oficina > Relatórios > O.S. > O.S., tipo 6, quase 2 anos: 39 mil linhas, 900
    // mil elementos) qualquer mudança de estilo recalcula tudo (4 a 15 s): ver inlineEmMassa e adiantarInlineRelatorio.
    function ehRelatorioRs() {
        return !!doc.querySelector('meta[name="Generator" i][content^="Microsoft Report" i]');
    }

    function limparCategoria(el) {
        el.removeAttribute('data-dt-cat');
        for (const v of ['--dt-cat', '--dt-cat-fundo', '--dt-cat-sobre', '--dt-cat-borda']) el.style.removeProperty(v);
    }

    function restaurarInline(el) {
        const reg = inline.get(el);
        if (!reg) return;
        for (const prop of Object.keys(reg)) {
            if (prop.startsWith('@')) continue;
            const r = reg[prop];
            if (el.style.getPropertyValue(prop) !== r[1]) continue;   // o site mudou depois: deixa
            if (r[3]) el.style.removeProperty(prop);                  // veio de atributo bgcolor/color
            else el.style.setProperty(prop, r[0], r[2]);
        }
        if (el.hasAttribute('data-dt-contraste')) { el.removeAttribute('data-dt-contraste'); el.style.removeProperty('--dt-contraste'); }
        if (el.hasAttribute('data-dt-cat')) limparCategoria(el);
        el.removeAttribute && el.removeAttribute('data-dt-agenda');
        inline.delete(el);
    }

    function varrerInline(raiz) {
        if (raiz.nodeType !== 1) return;
        processarInline(raiz);
        const lista = raiz.querySelectorAll('[style],[bgcolor],font[color],font[size]');
        if (raiz === doc.documentElement && lista.length > LIMITE_INLINE_EM_MASSA && trad) {
            const resto = inlineEmMassa(lista);
            if (resto) { for (const el of resto) processarInline(el); return; }
        }
        for (let i = 0; i < lista.length; i++) processarInline(lista[i]);
    }

    // Documento enorme (ex. relatório O.S. tipo 6 do Reporting Services: 900 mil elementos, 540 mil células com
    // style="background-color:white|silver"): traduzir célula por célula levava ~24 s, mais ~19 s recalculando os
    // estilos, e a aba estourava a memória. Mas são poucas declarações diferentes (ali, 4): cada uma vira UMA regra
    // com !important que acha o texto exato no atributo style (o atributo não muda; com o tema desligado ou trocado,
    // a folha sai ou é refeita). O que uma regra não cobre bem segue elemento por elemento: atalhos (background:,
    // border:), !important, imagem de fundo, tamanho de letra, fundo translúcido, bgcolor e <font>, elementos do
    // próprio tema e os já traduzidos. Sem ajuste de contraste nem categorias (telas assim são relatórios).
    const LIMITE_INLINE_EM_MASSA = 20000;
    // Relatório ainda carregando (o servidor manda as linhas aos poucos, ~45 s no maior): com 2000 linhas já dá para
    // conhecer as declarações (no relatório de O.S., as 4 aparecem logo); as regras entram aí e as linhas seguintes já
    // chegam com a cor traduzida. No fim, varrerInline refaz a conta e, se nada mudou, a folha fica como está.
    // Os poucos que seguem um a um (as tabelas de fora, com border: etc.) já são traduzidos aqui: mexer no estilo de
    // um ancestral depois de tudo carregado refaz o layout do relatório inteiro (~6 s); no fim, já traduzidos, ficam.
    function adiantarInlineRelatorio() {
        if (doc.__dtAdiantarInline) return;
        doc.__dtAdiantarInline = true;
        const linhas = doc.getElementsByTagName('tr');
        const t = setInterval(() => {
            if (!trad || !motorAtivo() || doc.readyState !== 'loading') { clearInterval(t); return; }
            if (linhas.length < 2000) return;
            clearInterval(t);
            const resto = inlineEmMassa(doc.querySelectorAll('[style],[bgcolor],font[color],font[size]'));
            if (resto) for (const el of resto) processarInline(el);
        }, 300);
    }
    const RE_DECLARACAO = /(^|;)([^;:]*):([^;]*)/g;
    const RE_ATALHO_COR = /^\s*(background|border|border-(top|right|bottom|left|block|inline)(-(start|end))?|outline|text-decoration|column-rule|text-emphasis)\s*$/i;
    function inlineEmMassa(lista) {
        const regras = new Map();          // trecho exato do atributo -> [propriedade, valor]
        const resto = [];
        for (let i = 0; i < lista.length; i++) {
            const el = lista[i];
            const s = el.getAttribute('style');
            if (!s) { resto.push(el); continue; }                               // bgcolor, <font color/size>
            if (el.hasAttribute('bgcolor') || el.tagName === 'FONT' || el.hasAttribute('data-dealer-tema') || inline.has(el)) { resto.push(el); continue; }
            let sozinho = false;
            const achados = [];
            RE_DECLARACAO.lastIndex = 0;
            let m;
            while ((m = RE_DECLARACAO.exec(s))) {
                const prop = m[2].trim().toLowerCase(), papel = papelDe(prop);
                if (!papel) { if (RE_ATALHO_COR.test(prop)) { sozinho = true; break; } continue; }
                if (papel === 'fonte') { if (escala === 1) continue; sozinho = true; break; }
                if (prop === 'background-image' || /!\s*important/i.test(m[3]) || (prop === 'background-color' && /(^|;)\s*opacity\s*:/i.test(s))) { sozinho = true; break; }
                achados.push([(m[2] + ':' + m[3]).toLowerCase(), prop, m[3].trim()]);    // WHITE e white: a mesma regra
            }
            if (sozinho) { resto.push(el); continue; }
            for (const [trecho, prop, valor] of achados) if (!regras.has(trecho)) regras.set(trecho, [prop, valor]);
            if (regras.size > 200) return null;                                 // variado demais: elemento por elemento
        }
        const q = t => '"' + t.replace(/["\\]/g, '\\$&').replace(/\n/g, '\\a ') + '"';
        let css = '';
        for (const [trecho, [prop, valor]] of regras) {
            const novo = trad.traduzirValor(valor, papelDe(prop));
            if (!novo || novo === valor) continue;
            const sel = [`[style=${q(trecho)} i]`, `[style^=${q(trecho + ';')} i]`, `[style*=${q(';' + trecho + ';')} i]`, `[style$=${q(';' + trecho)} i]`].join(',');
            css += `:is(${sel}):not([data-dealer-tema]){${prop}:${novo}!important}\n`;
        }
        garantirEstilo(PREFIXO + '-inline', css, false, PREFIXO + '-ajustes');
        return resto;
    }

    function aoMudarDom(registros) {
        if (processandoInline || !motorAtivo()) return;
        processandoInline = true;
        const imagens = [];          // trocadas todas juntas no fim (trocarVarias: mede antes de mexer)
        try {
            for (const r of registros) {
                if (r.type === 'attributes') {
                    const t = r.target;
                    if (t.nodeType !== 1) continue;
                    const at = r.attributeName;
                    if (at === 'style' || at === 'bgcolor' || at === 'color') processarInline(t);
                    if ((at === 'style' || at === 'class' || at === 'hidden') && t.closest) { const g = t.closest(SEL_GRADES); if (g) agendarGrade(g); }
                    if (at === 'class' || at === 'hidden') { if (t.tagName === 'IMG' || t.tagName === 'INPUT') imagens.push(t); continue; }
                    if ((t.tagName === 'IMG' || t.tagName === 'INPUT') && r.attributeName !== 'bgcolor' && r.attributeName !== 'color') imagens.push(t);
                } else if (r.type === 'childList') {
                    // qualquer troca de conteúdo dentro de uma grade (inclusive só texto) reavalia as colunas vazias
                    if (r.target.nodeType === 1 && r.target.closest) { const g = r.target.closest(SEL_GRADES); if (g) agendarGrade(g); }
                    for (const n of r.addedNodes) {
                        if (n.nodeType !== 1) {
                            if (n.nodeType === 3 && n.parentNode && n.parentNode.tagName === 'STYLE') processarFolha(n.parentNode);
                            continue;
                        }
                        if (n.tagName === 'STYLE' && !n.hasAttribute('data-dealer-tema')) processarFolha(n);
                        else if (n.tagName === 'LINK') { if (n.sheet) processarFolha(n); }
                        else { varrerInline(n); varrerImagens(n, imagens); }
                    }
                    if (r.target.tagName === 'STYLE' && !r.target.hasAttribute('data-dealer-tema')) processarFolha(r.target);
                    for (const n of r.removedNodes) {
                        const c = copias.get(n);
                        if (c) { c.remove(); copias.delete(n); }
                        const px = n.nodeType === 1 && proxyDe.get(n);
                        if (px && !n.isConnected) { px.remove(); proxyDe.delete(n); }
                    }
                }
            }
            trocarVarias([...new Set(imagens)]);
        } finally {
            processandoInline = false;
        }
    }

