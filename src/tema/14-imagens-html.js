    // ---- imagens -> HTML ----
    function lerAmostra(el) {
        const src = el.src;
        if (corAmostra.has(src)) return corAmostra.get(src);
        let r = null;
        try {
            const w = el.naturalWidth, h = el.naturalHeight;
            if (w && h && w <= 64 && h <= 48) {
                const cv = doc.createElement('canvas');
                cv.width = w; cv.height = h;
                const cx = cv.getContext('2d');
                cx.drawImage(el, 0, 0);
                const px = (x, y) => Array.from(cx.getImageData(x, y, 1, 1).data);
                const meio = px(w >> 1, h >> 1), borda = px(0, h >> 1);
                // só cor chapada: o interior inteiro igual ao centro
                const dados = cx.getImageData(2, 2, Math.max(1, w - 4), Math.max(1, h - 4)).data;
                let uniforme = meio[3] > 200;
                for (let i = 0; uniforme && i < dados.length; i += 4) {
                    if (Math.abs(dados[i] - meio[0]) + Math.abs(dados[i + 1] - meio[1]) + Math.abs(dados[i + 2] - meio[2]) > 24) uniforme = false;
                }
                if (uniforme) r = [[meio[0], meio[1], meio[2], 1], borda[3] > 200 ? [borda[0], borda[1], borda[2], 1] : null, w, h];
            }
        } catch (e) { r = null; }
        corAmostra.set(src, r);
        return r;
    }

    function criarProxy(el, regra) {
        const src = el.getAttribute('src') || '';
        const tipo = regra.tipo || 'icone';
        const clicavel = el.tagName === 'INPUT' || el.hasAttribute('onclick');
        let px;
        if (tipo === 'amostra') {
            if (el.tagName !== 'IMG') return null;
            if (!el.complete || !el.naturalWidth) { el.addEventListener('load', () => trocarImagem(el), { once: true }); return null; }
            const a = lerAmostra(el);
            if (!a) return null;
            px = doc.createElement('span');
            px.className = 'dt-img dt-amostra';
            px.setAttribute('data-dt-legenda', regra.arquivo || '');     // CSS de legendas próprias (ex. Agendamento Diário)
            px.style.width = (el.width || a[2]) + 'px';
            px.style.height = (el.height || a[3]) + 'px';
            px.style.backgroundColor = trad.traduzir(a[0], 'fundo');
            const difere = a[1] && (Math.abs(a[1][0] - a[0][0]) + Math.abs(a[1][1] - a[0][1]) + Math.abs(a[1][2] - a[0][2]) > 40);
            px.style.borderColor = difere ? trad.traduzir(a[1], 'texto') : corCss(trad.P.borda);
        } else {
            // tamanho original (antes de esconder); 0 quando a imagem está num trecho escondido
            // (guardado no elemento: depois de uma troca de tema ao vivo a medida pode voltar 0)
            const r0 = el.__dtMedida || el.getBoundingClientRect();     // medida tirada antes por trocarVarias
            let w0 = Math.round(r0.width) || parseInt(el.getAttribute('width'), 10) || (el.tagName === 'IMG' ? el.naturalWidth : 0) || 0;
            let h0 = Math.round(r0.height) || parseInt(el.getAttribute('height'), 10) || (el.tagName === 'IMG' ? el.naturalHeight : 0) || 0;
            if (w0 > 1 && h0 > 1) el.__dtTam = [w0, h0];
            else if (el.__dtTam) [w0, h0] = el.__dtTam;
            if (tipo === 'figura') {                   // desenho fixo em CSS (ex. bandeira do idioma)
                px = doc.createElement('span');
                px.className = 'dt-img dt-figura ' + regra.classe;
                px.setAttribute('data-dealer-tema', '');
                px.__regra = regra;
                px.__orig = el;
                return px;
            }
            if (tipo === 'vazio') {                    // pedaço decorativo (ex. cantos das abas WWP): só o espaço
                px = doc.createElement('span');
                px.className = 'dt-img dt-vazio';
                px.setAttribute('data-dealer-tema', '');
                px.__regra = regra;
                px.__orig = el;
                return px;
            }
            if (tipo === 'texto' && regra.generico) {
                // "btn" desconhecido pequeno é ícone, não botão de texto: deixa como está
                if (w0 && w0 < 60) return null;
                if (!w0) {
                    if (regra.largura === undefined) {
                        regra.largura = null;
                        const im = new Image();
                        im.onload = () => {
                            regra.largura = im.naturalWidth;
                            if (im.naturalWidth < 60) doc.querySelectorAll('[data-dt-oculto]').forEach(o => { if (regraDe(o.getAttribute('src')) === regra) desfazerProxy(o); });
                        };
                        im.src = el.src;
                    } else if (regra.largura && regra.largura < 60) return null;
                }
            }
            const noLink = el.tagName === 'IMG' && !el.hasAttribute('onclick') && el.closest('a[href], a[onclick]');
            const botao = !noLink && (clicavel || regra.clique || tipo === 'texto' || regra.caixa);
            // <img> dentro de <a>: um <span> dentro do link, o clique sobe sozinho
            // opção em imagem: vira um radio de verdade, com o visual de radio do esquema (inclusive o dos especiais)
            px = doc.createElement(tipo === 'radio' ? 'input' : botao ? 'button' : 'span');
            if (tipo === 'radio') {
                px.type = 'radio';                     // sem name: quem desmarca as outras é o site, trocando as imagens
                if (!botao) px.tabIndex = -1;
                if (noLink) px.style.pointerEvents = 'none';     // o clique é do link em volta
            }
            if (botao || tipo === 'radio') {
                if (botao && tipo !== 'radio') px.type = 'button';
                // fora de qualquer <form> (form apontando para um id que não existe): o GeneXus guarda a posição de cada
                // campo em form.elements na carga (gxIndex) e acha o próximo do Tab por ela; um <button> novo dentro do
                // form desloca tudo, e o Tab voltava para o mesmo campo (Cadastro > Produto > Produto, código do produto)
                px.setAttribute('form', 'dt-sem-formulario');
            }
            px.className = 'dt-img dt-' + tipo + (regra.caixa ? ' dt-caixa' : '') + (regra.desativado ? ' dt-desativado' : '');
            if (tipo === 'texto') {
                const texto = regra.texto || rotuloDoArquivo(src) || el.title || el.alt || '';
                const dica = el.getAttribute('title') || el.getAttribute('alt') || '';
                let ic = regra.icone ? [null, regra.icone, regra.cor] : (iconePorTexto(texto) || iconePorTexto(dica));
                if (ic) { px.replaceChildren(svgIconeEl(doc, ic[1])); if (ic[2]) px.classList.add('dt-c-' + ic[2]); }
                const sp = doc.createElement('span');
                sp.textContent = texto;
                px.appendChild(sp);
                if (texto.length > 17 || texto.split(/\s+/).some(p => p.length >= 12)) px.classList.add('dt-longo');
                // largura do original; escondido na carga (sem medida) usa o padrão dos botões do GeneXus
                px.style.width = (w0 >= 60 ? w0 : 118) + 'px';
                // com fonte maior, rótulo de duas linhas não cabe na altura da imagem: o botão cresce
                if (escala > 1) { px.style.minHeight = (h0 >= 18 ? h0 : 26) + 'px'; px.style.height = 'auto'; }
                else px.style.height = (h0 >= 18 ? h0 : 26) + 'px';
            } else if (tipo !== 'radio') {
                if (regra.cor) px.classList.add('dt-c-' + regra.cor);
                px.replaceChildren(svgIconeEl(doc, tipo === 'check' ? 'check' : regra.icone));
                if (tipo === 'icone') {
                    if (regra.caixa) {
                        if (w0) {
                            px.style.width = w0 + 'px'; px.style.height = h0 + 'px';
                            // botão-ícone grande (sem texto, ex. 42x42): o desenho cresce com ele (60% do lado menor)
                            const lado = Math.round(Math.min(w0, h0) * 0.6), sv = px.firstChild;
                            if (lado > 16 && sv) sv.style.width = sv.style.height = lado + 'px';
                        }
                    } else {
                        // o desenho ocupa a caixa inteira da imagem original (o traço já deixa uma margem de ~2px a
                        // cada 24): assim o ícone fica do tamanho visível da original, sem mudar o layout
                        const medir = (w, h) => {
                            const lado = Math.max(12, Math.min(regra.max || 64, Math.max(w, h)));
                            px.style.width = px.style.height = lado + 'px';
                            const sv = px.firstChild;
                            if (sv) {
                                sv.style.width = sv.style.height = lado + 'px';
                                const z = parseFloat(sv.getAttribute('data-dt-zoom')) || 1;
                                sv.setAttribute('stroke-width', String(Math.round((lado > 32 ? 1.6 : 2) / z * 100) / 100));
                            }
                        };
                        if (w0 && h0) medir(w0, h0);
                        // ícone grande (com `max`) trocado antes de a imagem carregar: a medida é a de "carregando"
                        // (0 ou a caixa vazia de 16px). Mede a imagem de verdade quando ela chegar.
                        if (regra.max && Math.max(w0, h0) < 24 && el.src && !el.getAttribute('width') && !(el.tagName === 'IMG' && el.complete && el.naturalWidth)) {
                            const im = new Image();
                            im.onload = () => { if (im.naturalWidth > Math.max(w0, h0)) { el.__dtTam = [im.naturalWidth, im.naturalHeight]; medir(im.naturalWidth, im.naturalHeight); } };
                            im.src = el.src;
                        }
                    }
                }
            }
            if (!noLink) {
                if (!botao) px.style.cursor = 'pointer';
                px.addEventListener('click', ev => {
                    ev.preventDefault();
                    ev.stopPropagation();          // o clique "de verdade" é o da imagem, que sobe pelo DOM
                    if (el.disabled) return;
                    try { if (typeof el.onfocus === 'function') el.onfocus(); } catch (e) { /* gx */ }
                    el.click();
                    // o preventDefault desfaz a marcação do navegador só depois do evento: aí o estado volta a ser o da imagem
                    if (tipo === 'radio') window.setTimeout(() => marcarRadio(el, px), 0);
                });
                if (!botao && !clicavel) px.style.cursor = '';
                // Enter no botão: o GeneXus trata o Enter no body (cancela o evento e roda a lógica dele, que só conhece os
                // controles do site), e o botão nunca recebia o clique (Espaço funcionava: o clique vem no keyup). Aqui o
                // Enter vira o clique e não sobe até o GeneXus (Cadastro > Produto > Produto, Consultar)
                if (botao) px.addEventListener('keydown', ev => {
                    if (ev.key !== 'Enter' || ev.repeat || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
                    ev.preventDefault();
                    ev.stopPropagation();
                    px.click();
                });
            }
            const hs = parseInt(el.getAttribute('hspace'), 10), vs = parseInt(el.getAttribute('vspace'), 10);
            if (hs || vs) px.style.margin = `${vs || 0}px ${hs || 0}px`;
        }
        px.__orig = el;
        px.setAttribute('data-dealer-tema', '');
        px.__regra = regra;
        return px;
    }

    function marcarRadio(el, px) { px.checked = !/ButtonD\./i.test(el.getAttribute('src') || ''); }

    function sincronizarProxy(el, px, cs) {
        // a original fica "escondida" sem display:none, então o estilo calculado ainda diz se o site a esconde
        // (com !important: o CSS dos botões novos usa display com !important e passaria por cima)
        cs = cs || el.ownerDocument.defaultView.getComputedStyle(el);
        const escondido = cs.display === 'none' || cs.visibility === 'hidden';
        if (mostrarOcultos) {
            px.style.removeProperty('display'); px.style.removeProperty('visibility');
            px.classList.toggle('dt-oculto-site', escondido);
        } else {
            px.classList.remove('dt-oculto-site');
            if (cs.display === 'none') px.style.setProperty('display', 'none', 'important'); else px.style.removeProperty('display');
            if (cs.visibility === 'hidden') px.style.setProperty('visibility', 'hidden', 'important'); else px.style.removeProperty('visibility');
        }
        let t = el.getAttribute('title') || el.getAttribute('alt') || '';
        if (!t || /^GXM_/.test(t)) t = px.__regra.titulo || (t === 'GXM_display' ? 'Exibe' : t);
        if (px.title !== t) px.title = t;
        if (px.tagName === 'BUTTON' || px.tagName === 'INPUT') px.disabled = !!el.disabled;
        if (px.__regra.tipo === 'radio') marcarRadio(el, px);
        if (px.__regra.tipo === 'check') px.classList.toggle('dt-marcado', !/MarcadoD\.|desmarcado|(^|\/)uncheck\./i.test(el.getAttribute('src') || ''));
    }

    function desfazerProxy(el) {
        const px = proxyDe.get(el);
        if (px) px.remove();
        proxyDe.delete(el);
        el.removeAttribute('data-dt-oculto');
        if ('__dtTabindex' in el) {
            if (el.__dtTabindex === null) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', el.__dtTabindex);
            delete el.__dtTabindex;
        }
    }

    // Imagens sem regra (ou com rótulo deduzido) vistas ao navegar: ficam guardadas para o usuário
    // copiar a lista pelo menu Tema e mandar de uma vez.
    // Critério único (anotar e podar usam o mesmo): a imagem (src ou só o nome do arquivo) ainda fica na lista?
    // Sai o que a versão atual já resolve (regra própria) e o que nunca é anotado (logos, espaçadores, ExtJS...).
    function aindaSemIcone(src) {
        src = String(src || '');
        if (!src || /^data:/i.test(src) || /indicator\.gif|logo|\/ext\/|s\.gif$|ActionDisabled|spinner|(^|\/)blob\d+\.jpe?g/i.test(src)) return false;   // fotos e o spinner do portal não são ícones
        const r = regraDe(src);
        return !r || !!r.generico;
    }
    // tira da lista guardada o que não está mais sem ícone; devolve a lista podada
    function podarSemIcone(lista) {
        let mudou = false;
        for (const k in lista) if (!Array.isArray(lista[k]) || !aindaSemIcone(lista[k][0])) { delete lista[k]; mudou = true; }
        return mudou;
    }
    let semIconeNovos = null, semIconeTimer = 0;
    function anotarSemIcone(el, regra) {
        const src = el.getAttribute('src') || '';
        if (!aindaSemIcone(src)) return;
        const clicavel = el.tagName === 'INPUT' || el.hasAttribute('onclick') || !!el.closest('a');
        const nome = (src.split(/[?#]/)[0].split('/').pop() || '');
        if (!regra && !clicavel && !/^(btn|ico)/i.test(nome)) return;
        if (!semIconeNovos) semIconeNovos = {};
        semIconeNovos[nome.toLowerCase()] = [nome, (el.getAttribute('title') || el.getAttribute('alt') || '').slice(0, 80), window.location.pathname.split('/').pop(), regra ? 'rótulo deduzido' : 'sem regra'];
        if (!semIconeTimer) semIconeTimer = window.setTimeout(() => {
            semIconeTimer = 0;
            let lista = {};
            try { lista = JSON.parse(localStorage.getItem(CHAVE_SEM_ICONE) || '{}') || {}; } catch (e) { lista = {}; }
            let mudou = podarSemIcone(lista);   // entradas velhas (ex. gravadas por uma cópia antiga em outra aba)
            for (const k in semIconeNovos) if (!lista[k]) { lista[k] = semIconeNovos[k]; mudou = true; }
            semIconeNovos = null;
            const ks = Object.keys(lista);
            if (ks.length > 500) ks.slice(0, ks.length - 500).forEach(k => delete lista[k]);
            if (mudou) try { localStorage.setItem(CHAVE_SEM_ICONE, JSON.stringify(lista)); } catch (e) { /* cheio */ }
        }, 1500);
    }

    // A mesma imagem com sentidos diferentes conforme o lugar: `variantes: [[seletor, mudanças], ...]`. Cada variante
    // vira um objeto fixo (guardado na regra) para continuar servindo de identidade em px.__regra.
    function regraNoLugar(el, regra) {
        if (!regra || !regra.variantes) return regra;
        for (let i = 0; i < regra.variantes.length; i++) {
            const v = regra.variantes[i];
            let ok = false;
            try { ok = el.matches(v[0]); } catch (e) { /* seletor inválido */ }
            if (ok) {
                const cache = regra.__variantes || (regra.__variantes = []);   // por regra: a variante "D" (desativada) tem a sua
                return cache[i] || (cache[i] = Object.assign({}, regra, v[1], { variantes: null, __variantes: null }));
            }
        }
        return regra;
    }

    // Várias de uma vez (grade nova, tela carregada): mede todas antes de trocar a primeira. Medir depois de cada
    // troca obriga o navegador a refazer o layout da tela inteira a cada imagem; numa grade de 100 linhas com
    // ícones isso levava de segundos a minutos. Do mesmo jeito, o estilo calculado das originais (que
    // sincronizarProxy lê) é lido todo de uma vez, depois de todas as trocas.
    function trocarVarias(lista) {
        if (!trad || !trocarImagens || !lista.length) return;
        const medir = [];
        for (const el of lista) if (!proxyDe.has(el) && el.isConnected) medir.push(el);
        for (const el of medir) el.__dtMedida = el.getBoundingClientRect();
        const sincronizar = [];
        try {
            for (const el of lista) trocarImagem(el, sincronizar);
        } finally {
            for (const el of medir) el.__dtMedida = null;
        }
        const estilos = sincronizar.map(([el]) => { const cs = el.ownerDocument.defaultView.getComputedStyle(el); return { display: cs.display, visibility: cs.visibility }; });
        for (let i = 0; i < sincronizar.length; i++) sincronizarProxy(sincronizar[i][0], sincronizar[i][1], estilos[i]);
    }

    // sincronizar: lista de [original, substituto] para trocarVarias sincronizar depois (sem ela, sincroniza já)
    function trocarImagem(el, sincronizar) {
        if (!trad || !trocarImagens || el.hasAttribute('data-dealer-tema')) return;
        if (el.tagName === 'INPUT' && el.type !== 'image') return;
        const regra = regraNoLugar(el, regraDe(el.getAttribute('src')));
        if (!regra || regra.generico) anotarSemIcone(el, regra);
        let px = proxyDe.get(el);
        if (px && (px.__regra !== regra || px.parentNode !== el.parentNode)) { desfazerProxy(el); px = null; }
        if (!regra || regra.tipo === 'manter') return;
        if (!px) {
            if (!el.parentNode) return;
            px = criarProxy(el, regra);
            if (!px) return;
            el.parentNode.insertBefore(px, el);
            el.setAttribute('data-dt-oculto', '');
            // o botão do tema recebe o foco no lugar da original escondida (senão o Tab para nela, invisível)
            if ((px.tagName === 'BUTTON' || px.tagName === 'INPUT') && !('__dtTabindex' in el)) { el.__dtTabindex = el.getAttribute('tabindex'); el.setAttribute('tabindex', '-1'); }
            proxyDe.set(el, px);
        }
        if (sincronizar) sincronizar.push([el, px]); else sincronizarProxy(el, px);
    }

    // fila: junta as imagens para quem chamou trocar todas de uma vez (trocarVarias); sem ela, troca já
    function varrerImagens(raiz, fila) {
        if (!trocarImagens || raiz.nodeType !== 1) return;
        const imagens = fila || [];
        if (raiz.tagName === 'IMG' || raiz.tagName === 'INPUT') {
            imagens.push(raiz);
            if (!fila) trocarVarias(imagens);
            if (raiz.classList.contains('BtnText')) marcarBotaoRedondo(raiz);
            return;
        }
        const lista = raiz.querySelectorAll('img[src], input[type="image" i]');
        for (let i = 0; i < lista.length; i++) imagens.push(lista[i]);
        if (!fila) trocarVarias(imagens);
        const rb = raiz.querySelectorAll('span.BaseRBtn input.BtnText');
        for (let i = 0; i < rb.length; i++) marcarBotaoRedondo(rb[i]);
        const dentro = raiz.closest(SEL_GRADES);
        if (dentro) agendarGrade(dentro);
        const gs = raiz.querySelectorAll(SEL_GRADES);
        for (let i = 0; i < gs.length; i++) agendarGrade(gs[i]);
    }
    // Colunas totalmente vazias nas grades do GeneXus (cabeçalho em branco e nada visível em nenhuma linha, ex. a
    // coluna do ícone de imprimir escondido em todas as linhas) viram uma faixa estreita com divisória no cartão:
    // somem (data-dt-vazia + CSS). Reavaliado quando a grade muda; se algo aparecer na coluna, ela volta.
    const SEL_GRADES = 'table.WorkWith, table.Grid';
    const gradesPendentes = new Set();
    let gradesTimer = 0;
    function agendarGrade(t) {
        gradesPendentes.add(t);
        if (!gradesTimer) gradesTimer = window.setTimeout(() => {
            gradesTimer = 0;
            const l = [...gradesPendentes]; gradesPendentes.clear();
            for (const g of l) if (g.isConnected) colunasVazias(g);
        }, 60);
    }
    const VISIVEL_NA_CELULA = 'input:not([type="hidden" i]),img,select,textarea,button,svg,a,.dt-img';
    function celulaVazia(td) {
        if (td.textContent.trim()) return false;
        const l = td.querySelectorAll(VISIVEL_NA_CELULA);
        for (let i = 0; i < l.length; i++) if (!l[i].hasAttribute('data-dt-oculto') && exibidoNaCelula(l[i], td)) return false;
        return true;
    }
    // pelo display do próprio elemento e dos pais até a célula (não pelo tamanho: com a coluna escondida tudo mede 0)
    function exibidoNaCelula(el, td) {
        for (let e = el; e && e !== td; e = e.parentElement) {
            const cs = getComputedStyle(e);
            if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        }
        return true;
    }
    function colunasVazias(t) {
        const cab = t.tHead && t.tHead.rows[0];
        const corpo = t.tBodies[0];
        if (!cab || !corpo || !corpo.rows.length) return;
        for (let i = 0; i < cab.cells.length; i++) {
            const th = cab.cells[i];
            // escondida pelo próprio site: não mexe (nem conta)
            if (th.style.display === 'none' && !th.hasAttribute('data-dt-vazia')) continue;
            let vazia = !th.textContent.trim() && !th.querySelector(VISIVEL_NA_CELULA);
            const celulas = [];
            for (const tr of corpo.rows) {
                const td = tr.cells[i];
                if (!td) continue;
                celulas.push(td);
                if (vazia && !celulaVazia(td)) vazia = false;
            }
            if (!celulas.length) vazia = false;
            for (const c of [th, ...celulas]) {
                if (vazia) c.setAttribute('data-dt-vazia', ''); else c.removeAttribute('data-dt-vazia');
            }
        }
    }
    // Botões "redondos" do GeneXus (span.BaseRBtn > ... > span.BtnBackground > input.BtnText): só texto, com as
    // bordas em imagem. O CSS (cssAjustes) os desenha como os botões de texto; aqui ganham o ícone que o rótulo
    // sugere (mesma tabela ICONE_POR_TEXTO), pintado por máscara no ::before do span em volta do input.
    const urlsMascara = new Map();
    function marcarBotaoRedondo(inp) {
        const fundo = inp.parentNode;
        if (!fundo || fundo.nodeType !== 1 || !fundo.closest('span.BaseRBtn')) return;
        const t = inp.value || inp.title || '';
        const ic = iconePorTexto(t);
        if (!ic) { desmarcarBotaoRedondo(fundo); return; }
        let u = urlsMascara.get(ic[1]);
        if (!u) { u = mascaraUrl(ic[1]); urlsMascara.set(ic[1], u); }
        fundo.setAttribute('data-dt-rbtn', ic[2] || '');
        fundo.style.setProperty('--dt-ic', u);
    }
    function desmarcarBotaoRedondo(fundo) {
        fundo.removeAttribute('data-dt-rbtn');
        fundo.style.removeProperty('--dt-ic');
    }

