    // ---- depuração: passar o mouse num elemento substituído mostra a imagem original ----
    let janelaDepuracao = null;
    function esconderOriginal() {
        if (janelaDepuracao) janelaDepuracao.style.display = 'none';
    }
    function mostrarOriginal(px) {
        const el = px.__orig;
        if (!el || !doc.body) return;
        if (!janelaDepuracao) {
            janelaDepuracao = doc.createElement('div');
            janelaDepuracao.id = PREFIXO + '-depuracao';
            janelaDepuracao.setAttribute('data-dealer-tema', '');
            janelaDepuracao.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;background:#fff;color:#222;' +
                'border:1px solid #888;border-radius:4px;padding:6px;box-shadow:0 4px 14px rgba(0,0,0,.35);font:11px/1.35 monospace;max-width:360px';
            doc.body.appendChild(janelaDepuracao);
        } else if (janelaDepuracao.parentNode !== doc.body) doc.body.appendChild(janelaDepuracao);
        janelaDepuracao.textContent = '';
        const im = doc.createElement('img');
        im.setAttribute('data-dealer-tema', '');      // não é para trocar esta
        im.src = el.src;
        im.style.cssText = 'display:block;max-width:340px;max-height:120px;filter:none!important;margin-bottom:4px';
        const r0 = el.getAttribute('src') || '';
        const r = px.__regra || {};
        const linha = doc.createElement('div');
        linha.textContent = r0.split('/').pop() + (r.tipo === 'texto' ? ' → "' + (px.textContent || '').trim() + '"' : r.icone ? ' → ícone ' + r.icone : ' → ' + (r.tipo || ''))
            + (r.generico ? ' (rótulo deduzido do nome)' : '') + (el.id ? '  #' + el.id : '');
        janelaDepuracao.append(im, linha);
        janelaDepuracao.style.display = 'block';
        const b = px.getBoundingClientRect(), vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
        const jw = janelaDepuracao.offsetWidth, jh = janelaDepuracao.offsetHeight;
        let x = Math.min(Math.max(4, b.left), vw - jw - 4), y = b.bottom + 6;
        if (y + jh > vh - 4) y = Math.max(4, b.top - jh - 6);
        janelaDepuracao.style.left = x + 'px';
        janelaDepuracao.style.top = y + 'px';
    }
    doc.addEventListener('mouseover', ev => {
        if (!depurar) return;
        const px = ev.target && ev.target.closest && ev.target.closest('.dt-img');
        if (px && px.__orig) mostrarOriginal(px); else esconderOriginal();
    }, true);

    function removerProxies() {
        doc.querySelectorAll('[data-dt-oculto]').forEach(desfazerProxy);
        doc.querySelectorAll('.dt-img[data-dealer-tema]').forEach(n => n.remove());
        doc.querySelectorAll('[data-dt-rbtn]').forEach(desmarcarBotaoRedondo);
        doc.querySelectorAll('[data-dt-vazia]').forEach(n => n.removeAttribute('data-dt-vazia'));
    }

    function absolutizarUrls(css, base) {
        if (!base) return css;
        return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => {
            if (/^(data:|https?:|\/\/|#)/i.test(u)) return m;
            try { return `url("${new URL(u, base).href}")`; } catch (e) { return m; }
        });
    }

