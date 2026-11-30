    // ---------------------------------------------------------------------------------------------
    // Aviso "Aguarde" dos relatórios
    // ---------------------------------------------------------------------------------------------
    // O wp_reportingservices.aspx mostra um aviso do GeneXus (gxui.Message: #msg-div > div.msg) "Aguarde / Relatório
    // sendo gerado e será exibido em breve..." que entra pelo canto de cima, por cima dos botões de download, e fica
    // um tempo fixo (o tempo para de contar enquanto o mouse está em cima), mesmo com o relatório já na tela.
    // Aqui o aviso do site some e, no lugar, a área do relatório fica esmaecida com uma janela "Aguarde" no meio
    // (marcação de janela do Ext, para o Dealer/Tema vestir igual às outras janelas em cada esquema). A barra de ícones
    // fica de fora do véu: dá para ver e passar o mouse nos botões enquanto espera. Tudo sai assim que a tela termina
    // de carregar (mesmo critério do indicador da barra de tarefas). Cores literais: o Dealer/Tema traduz.
    const AGUARDE_MINIMO = 600;    // ms na tela, para não piscar quando o relatório chega na hora
    const CSS_AGUARDE = `
#msg-div .msg[data-dnf-aguarde] { display: none !important; }
#dnf-aguarde {
    position: absolute; z-index: 20000; display: flex; align-items: center; justify-content: center;
    background: rgba(255, 255, 255, .72); backdrop-filter: blur(1.5px) grayscale(.4);
    opacity: 0; transition: opacity .2s ease;
}
#dnf-aguarde.dnf-visivel { opacity: 1; }
#dnf-aguarde.dnf-saindo { opacity: 0; pointer-events: none; transition-duration: .25s; }
#dnf-aguarde .x-window {
    position: relative !important; width: 360px; max-width: calc(100% - 32px); visibility: visible !important;
    box-shadow: 0 12px 36px rgba(0, 0, 0, .22), 0 2px 8px rgba(0, 0, 0, .1);
    transform: translateY(6px) scale(.98); transition: transform .2s ease;
}
#dnf-aguarde.dnf-visivel .x-window { transform: none; }
#dnf-aguarde .x-window-header { cursor: default !important; }
#dnf-aguarde .x-window-body {
    display: flex; align-items: center; gap: 14px; padding: 16px 18px !important; height: auto !important;
    background: #ffffff; color: #444444; font: 12px/1.5 "Segoe UI", Arial, Helvetica, sans-serif;
}
#dnf-aguarde .dnf-giro {
    flex: none; width: 26px; height: 26px; border-radius: 50%; box-sizing: border-box;
    border: 3px solid #d5dde8; border-top-color: #3b73b9; animation: dnf-aguarde-giro .8s linear infinite;
}
/* sem Dealer/Tema: as imagens da moldura de janela do Ext não carregam nesta tela; moldura própria, no estilo do portal */
html:not([data-dealer-tema-esquema]) #dnf-aguarde .x-window {
    background: #ffffff; border: 1px solid #a9b8cc; border-radius: 6px; overflow: hidden; padding: 0;
}
html:not([data-dealer-tema-esquema]) #dnf-aguarde :is(.x-window-tl, .x-window-tr, .x-window-tc, .x-window-ml, .x-window-mr, .x-window-mc, .x-window-bl, .x-window-br, .x-window-bc) {
    background: none !important; padding: 0 !important; margin: 0 !important; border: 0 !important; height: auto !important;
}
html:not([data-dealer-tema-esquema]) #dnf-aguarde .x-window-header {
    padding: 7px 12px !important; background: linear-gradient(#f7f7f7, #e4e4e4); border-bottom: 1px solid #c9c9c9;
    font: bold 12px Arial, Helvetica, sans-serif; color: #333333;
}
html:not([data-dealer-tema-esquema]) #dnf-aguarde .x-window-body { border: 0 !important; }
@keyframes dnf-aguarde-giro { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
    #dnf-aguarde .dnf-giro { animation-duration: 2.4s; }
    #dnf-aguarde, #dnf-aguarde .x-window { transition: none; }
}
`;

    // Área que o véu cobre: o iframe do relatório (o maior da tela) ou, antes dele existir, tudo abaixo da barra de ícones
    function areaRelatorio(doc) {
        let melhor = null, maior = 0;
        doc.querySelectorAll('iframe').forEach(f => {
            const r = f.getBoundingClientRect();
            if (r.width * r.height > maior) { maior = r.width * r.height; melhor = r; }
        });
        const vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
        if (melhor && maior > vw * vh * 0.25) return { x: melhor.left, y: melhor.top, w: melhor.width, h: Math.min(melhor.height, vh - melhor.top) };
        let topo = 0;
        doc.querySelectorAll('input[type="image" i], img[onclick], .dt-img').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.height && r.top < 120) topo = Math.max(topo, r.bottom + 4);
        });
        return { x: 0, y: topo, w: vw, h: vh - topo };
    }

    function criarAguarde(doc, titulo, texto) {
        const el = (tag, cls, filhos) => {
            const e = doc.createElement(tag);
            if (cls) e.className = cls;
            (filhos || []).forEach(f => e.appendChild(typeof f === 'string' ? doc.createTextNode(f) : f));
            return e;
        };
        const corpo = el('div', 'x-window-body', [el('div', 'dnf-giro'), el('div', 'dnf-texto', [texto || titulo])]);
        const cabecalho = el('div', 'x-window-header x-unselectable', [el('span', 'x-window-header-text', [titulo])]);
        const janela = el('div', 'x-window dnf-aguarde-janela', [
            el('div', 'x-window-tl', [el('div', 'x-window-tr', [el('div', 'x-window-tc', [cabecalho])])]),
            el('div', 'x-window-bwrap', [
                el('div', 'x-window-ml', [el('div', 'x-window-mr', [el('div', 'x-window-mc', [corpo])])]),
                el('div', 'x-window-bl x-panel-nofooter', [el('div', 'x-window-br', [el('div', 'x-window-bc')])])
            ])
        ]);
        janela.setAttribute('role', 'alertdialog');
        janela.setAttribute('aria-busy', 'true');
        const veu = el('div', '', [janela]);
        veu.id = 'dnf-aguarde';
        return veu;
    }

    function instalarAguarde(doc) {
        if (!doc || doc.__dnfAguarde || !doc.documentElement) return;
        doc.__dnfAguarde = true;
        const win = doc.defaultView;
        const procurar = () => {
            const caixa = doc.getElementById('msg-div');
            if (!caixa) return;
            caixa.querySelectorAll('div.msg:not([data-dnf-aguarde])').forEach(m => {
                const h3 = m.querySelector('h3');
                if (!h3 || !/^\s*aguarde\b/i.test(h3.textContent)) return;
                if (!doc.getElementById('dnf-aguarde-css')) {
                    const estilo = doc.createElement('style');
                    estilo.id = 'dnf-aguarde-css';
                    estilo.textContent = CSS_AGUARDE;
                    (doc.head || doc.documentElement).appendChild(estilo);
                }
                m.setAttribute('data-dnf-aguarde', '');
                if (doc.getElementById('dnf-aguarde')) return;   // já há uma espera na tela
                const titulo = h3.textContent.trim();
                const texto = (m.querySelector('.x-box-mc') || m).textContent.replace(titulo, '').trim();
                const veu = criarAguarde(doc, titulo, texto);
                const posicionar = () => {
                    const a = areaRelatorio(doc);
                    const sx = win.scrollX || 0, sy = win.scrollY || 0;
                    Object.assign(veu.style, { left: (a.x + sx) + 'px', top: (a.y + sy) + 'px', width: a.w + 'px', height: Math.max(a.h, 120) + 'px' });
                };
                posicionar();
                doc.body.appendChild(veu);
                win.requestAnimationFrame(() => veu.classList.add('dnf-visivel'));
                const inicio = Date.now();
                const tela = win.frameElement;
                const timer = win.setInterval(() => {
                    if (!veu.isConnected) { win.clearInterval(timer); return; }
                    posicionar();
                    if (Date.now() - inicio < AGUARDE_MINIMO) return;
                    if (tela && iframeCarregando(tela)) return;
                    win.clearInterval(timer);
                    veu.classList.add('dnf-saindo');
                    win.setTimeout(() => veu.remove(), 300);
                }, 200);
            });
        };
        procurar();
        new win.MutationObserver(procurar).observe(doc.documentElement, { childList: true, subtree: true });
    }

