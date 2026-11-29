    // ---------------------------------------------------------------------------------------------
    // Busca nas listas: muitas telas têm listas (<select>) com dezenas ou centenas de opções. Nas listas com mais
    // de config.buscaListasMinimo opções, abrir a lista (clique, F4, Alt+Seta, Espaço) mostra a nossa no lugar da do
    // navegador, com o mesmo teclado (digitar o começo da opção, "AA" para a segunda com A, setas, Enter/Tab
    // escolhem, Esc fecha). Ela existe porque, com a lista do navegador aberta, nenhuma tecla chega à página: na
    // nossa, a barra "Buscar na lista" do alto ou o atalho config.atalhos.buscaLista (Alt+F) passam para a busca,
    // com a lista aberta ou fechada. Com a lista em foco ou o mouse em cima, um botão de lupa colado à seta abre a
    // busca direto. Na busca, cada palavra digitada precisa aparecer na opção, ignorando maiúsculas e acentos e
    // tolerando erros de digitação (1 erro a partir de 4 letras, 2 a partir de 8). Escolher uma opção muda o
    // <select> e dispara o "change", como na lista normal. Desligado (config.buscaListas), é a lista do navegador.
    // As cores ficam direto nas propriedades (sem variáveis CSS), como no aviso flutuante, por causa do Dealer/Tema.
    // ---------------------------------------------------------------------------------------------

    const CSS_BUSCA_LISTA = `
#dnf-busca{position:fixed;z-index:2147483001;display:flex;flex-direction:column;box-sizing:border-box;
  width:max-content;background-color:#ffffff;border:1px solid #8a9bb0;border-radius:4px;
  box-shadow:0 8px 24px rgba(0,0,0,.25);color:#1f2328;font:12px/1.35 Tahoma,"Segoe UI",Arial,sans-serif;overflow:hidden}
#dnf-busca input{flex:none;margin:6px;padding:4px 6px;border:1px solid #8a9bb0;border-radius:3px;
  background-color:#ffffff;color:#1f2328;font:inherit;outline:none}
#dnf-busca input:focus{border-color:#3b73b9;box-shadow:0 0 0 2px rgba(59,115,185,.25)}
#dnf-busca ul{position:relative;flex:1 1 auto;min-height:0;margin:0;padding:0 0 4px;list-style:none;overflow-y:auto}
#dnf-busca li{padding:3px 8px;cursor:default;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dnf-busca li.dnf-atual{font-weight:bold}
#dnf-busca li.dnf-desativada{color:#8c959f}
#dnf-busca li.dnf-marcada{background-color:#3b73b9;color:#ffffff}
#dnf-busca li.dnf-vazio{color:#57606a;font-style:italic}
#dnf-busca mark{padding:0;border-radius:2px;background-color:#ffe58a;color:inherit}
#dnf-busca li.dnf-marcada mark{background-color:#6e98cf}
#dnf-lupa{position:absolute;z-index:2147483000;box-sizing:border-box;width:24px;height:18px;margin:0;padding:0;
  border:0;border-left:1px solid #2c5d99;border-radius:0;background-color:#3b73b9;color:#ffffff;cursor:pointer;
  display:flex;align-items:center;justify-content:center;animation:dnfLupaEntra .15s ease-out}
#dnf-lupa:hover{background-color:#2c5d99}
#dnf-lupa svg{width:11px;height:11px;display:block}
@keyframes dnfLupaEntra{from{opacity:0;transform:scaleX(.4)}}
#dnf-busca .dnf-barra-busca{flex:none;display:flex;align-items:center;gap:6px;padding:4px 8px;cursor:pointer;
  background-color:#eef3fa;color:#3b73b9;border-bottom:1px solid #d0d7de}
#dnf-busca .dnf-barra-busca:hover{background-color:#dde8f6}
#dnf-busca .dnf-barra-busca svg{width:12px;height:12px;flex:none}
#dnf-busca .dnf-barra-busca b{flex:1;font-weight:bold}
#dnf-busca .dnf-barra-busca kbd{font:10px Tahoma,Arial,sans-serif;color:#57606a;border:1px solid #c5ccd6;border-radius:3px;
  padding:0 4px;background-color:#ffffff}
#dnf-busca.dnf-modo-lista input,#dnf-busca.dnf-modo-lista .dnf-rodape{display:none}
#dnf-busca.dnf-modo-busca .dnf-barra-busca{display:none}
#dnf-busca.dnf-modo-lista ul{padding:0}
#dnf-busca.dnf-modo-lista li{padding:2px 8px}
#dnf-busca .dnf-rodape{flex:none;padding:3px 8px;border-top:1px solid #d0d7de;background-color:#f6f8fa;color:#57606a;font-size:11px}
`;
    const LARGURA_SETA_LISTA = 18;     // px da seta da lista do navegador (o botão de busca fica colado nela)
    const MAX_ITENS_BUSCA = 500;       // itens desenhados de uma vez (a contagem no rodapé mostra o total)
    let buscaAberta = null;            // painel aberto (um só, em qualquer tela): { select, fechar(devolverFoco) }

    // Minúsculas e sem acentos, um caractere para cada caractere do original (para o realce bater)
    function normalizarBusca(texto) {
        let r = '';
        for (let i = 0; i < texto.length; i++) {
            const n = texto[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
            r += n.length === 1 ? n : texto[i];
        }
        return r;
    }

    function toleranciaBusca(tamanho) {
        return tamanho >= 8 ? 2 : tamanho >= 4 ? 1 : 0;
    }

    // Menor número de erros (letra trocada, a mais, a menos ou duas invertidas) para o termo aparecer em
    // algum lugar do texto. Retorna { erros, inicio, fim } ou null se precisar de mais que maxErros.
    function buscarAproximado(termo, texto, maxErros) {
        const m = termo.length, n = texto.length;
        let ant2 = null, ini2 = null;
        let ant = new Array(n + 1).fill(0);                   // linha 0: o termo pode começar em qualquer posição
        let ini = Array.from({ length: n + 1 }, (_, j) => j);
        for (let i = 1; i <= m; i++) {
            const lin = new Array(n + 1), linIni = new Array(n + 1);
            lin[0] = i;
            linIni[0] = 0;
            let menor = i;
            for (let j = 1; j <= n; j++) {
                let v = ant[j - 1] + (termo[i - 1] === texto[j - 1] ? 0 : 1), s = ini[j - 1];
                if (ant[j] + 1 < v) { v = ant[j] + 1; s = ini[j]; }
                if (lin[j - 1] + 1 < v) { v = lin[j - 1] + 1; s = linIni[j - 1]; }
                if (i > 1 && j > 1 && termo[i - 1] === texto[j - 2] && termo[i - 2] === texto[j - 1] && ant2[j - 2] + 1 < v) {
                    v = ant2[j - 2] + 1;
                    s = ini2[j - 2];
                }
                lin[j] = v;
                linIni[j] = s;
                if (v < menor) menor = v;
            }
            if (menor > maxErros) return null;
            ant2 = ant; ini2 = ini; ant = lin; ini = linIni;
        }
        let melhor = null;
        for (let j = 1; j <= n; j++) {
            if (ant[j] <= maxErros && (!melhor || ant[j] < melhor.erros)) melhor = { erros: ant[j], inicio: ini[j], fim: j };
        }
        return melhor;
    }

    // Todos os termos precisam aparecer. Pontos menores = melhor: termo exato no começo de uma palavra vale 0,
    // no meio de uma palavra 1, com erros de digitação 10 por erro.
    function compararOpcaoBusca(termos, texto) {
        let pontos = 0;
        const trechos = [];
        for (const termo of termos) {
            const i = texto.indexOf(termo);
            if (i >= 0) {
                if (i > 0 && /[a-z0-9]/.test(texto[i - 1])) pontos += 1;
                trechos.push([i, i + termo.length]);
                continue;
            }
            const tolerancia = toleranciaBusca(termo.length);
            const aproximado = tolerancia ? buscarAproximado(termo, texto, tolerancia) : null;
            if (!aproximado) return null;
            pontos += 10 * aproximado.erros;
            trechos.push([aproximado.inicio, aproximado.fim]);
        }
        return { pontos, trechos };
    }

    function preencherComRealce(el, texto, trechos) {
        const doc = el.ownerDocument;
        if (!texto) { el.textContent = ' '; return; }
        const ordenados = trechos.filter(t => t[1] > t[0]).sort((a, b) => a[0] - b[0]);
        let pos = 0;
        for (const [inicio, fim] of ordenados) {
            const de = Math.max(inicio, pos);
            if (fim <= de) continue;
            if (de > pos) el.appendChild(doc.createTextNode(texto.slice(pos, de)));
            const marca = doc.createElement('mark');
            marca.textContent = texto.slice(de, fim);
            el.appendChild(marca);
            pos = fim;
        }
        if (pos < texto.length) el.appendChild(doc.createTextNode(texto.slice(pos)));
    }

    function listaComBusca(el) {
        return !!(config.buscaListas && el && el.tagName === 'SELECT' && !el.multiple && !(el.size > 1) && !el.disabled &&
                  el.options.length > config.buscaListasMinimo);
    }

    function cssBuscaLista(doc) {
        if (doc.getElementById('dnf-busca-css')) return;
        const estilo = doc.createElement('style');
        estilo.id = 'dnf-busca-css';
        estilo.textContent = CSS_BUSCA_LISTA;
        (doc.head || doc.documentElement).appendChild(estilo);
    }

    function instalarBuscaListas(doc) {
        if (!doc || doc.__buscaListas) return;
        doc.__buscaListas = true;
        const win = doc.defaultView;
        let botao = null, alvo = null, sobre = false, esconder = null, seguir = null;

        const criarBotao = () => {
            cssBuscaLista(doc);
            botao = doc.createElement('button');
            botao.type = 'button';
            botao.id = 'dnf-lupa';
            botao.tabIndex = -1;
            botao.appendChild(svgLupa(doc));
            // mousedown sem padrão: a lista não perde o foco antes da hora (o GeneXus valida o campo no blur)
            botao.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
            botao.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const lista = alvo;
                ocultar();
                if (listaComBusca(lista)) abrirBuscaLista(lista, 'busca');
            });
            botao.addEventListener('mouseenter', () => { sobre = true; clearTimeout(esconder); });
            botao.addEventListener('mouseleave', () => { sobre = false; agendarOcultar(); });
        };

        const mostrar = (lista) => {
            clearTimeout(esconder);
            if (buscaAberta && buscaAberta.select === lista) return;
            if (!botao) criarBotao();
            alvo = lista;
            botao.title = config.atalhos.buscaLista ? `Buscar na lista (${nomeAtalho(config.atalhos.buscaLista)})` : 'Buscar na lista';
            if (!botao.isConnected) doc.body.appendChild(botao);
            // A tela pode mudar de lugar com o botão na tela (tema, GeneXus redesenhando): acompanha a lista
            if (!seguir) seguir = setInterval(() => { if (alvo && alvo.isConnected && alvo.offsetParent) posicionar(alvo); else ocultar(); }, 250);
            posicionar(lista);
        };
        const posicionar = (lista) => {
            // Segmento dentro da própria lista, colado à esquerda da seta, da altura dela (fora da lista, nas grades
            // do GeneXus, cobriria outro campo; maior que ela, cobriria as linhas de cima e de baixo)
            const caixa = lista.getBoundingClientRect();
            const alto = Math.max(12, Math.round(caixa.height) - 2);
            const largo = Math.min(24, Math.max(16, Math.round(caixa.width) - 60));
            const icone = Math.max(9, Math.min(13, Math.round(alto * 0.62)));
            botao.style.width = `${largo}px`;
            botao.style.height = `${alto}px`;
            botao.firstChild.style.width = botao.firstChild.style.height = `${icone}px`;
            botao.style.left = `${Math.max(caixa.left + 1, caixa.right - 1 - LARGURA_SETA_LISTA - largo) + win.scrollX}px`;
            botao.style.top = `${caixa.top + 1 + win.scrollY}px`;
        };
        const ocultar = () => {
            clearTimeout(esconder);
            clearInterval(seguir);
            seguir = null;
            if (botao) botao.remove();
            alvo = null;
            sobre = false;
        };
        const agendarOcultar = () => {
            clearTimeout(esconder);
            esconder = setTimeout(() => {
                if (!alvo || sobre) return;
                if (doc.activeElement === alvo || alvo.matches(':hover')) return;
                ocultar();
            }, 350);
        };
        doc.__dnfLupa = { mostrar, ocultar, alvo: () => alvo };

        // Clique numa lista longa: a nossa lista no lugar da do navegador (mesmo teclado; ver abrirBuscaLista).
        // O mousedown é quando o navegador abre a dele; cancelando, só a nossa aparece. O foco vai para a lista,
        // como no clique normal.
        doc.addEventListener('mousedown', (e) => {
            if (e.button !== 0 || !e.target || !e.target.closest) return;
            const lista = e.target.closest('select');
            if (!listaComBusca(lista)) return;
            e.preventDefault();
            if (buscaAberta && buscaAberta.select === lista) {       // segundo clique fecha, como na lista normal
                buscaAberta.fechar(true);
                return;
            }
            lista.focus();
            abrirBuscaLista(lista, 'lista');
        }, true);
        // Teclas que abrem a lista do navegador (F4, Alt+Seta, Espaço) abrem a nossa. Digitar e as setas com a
        // lista fechada continuam como no navegador (mudam a opção direto).
        doc.addEventListener('keydown', (e) => {
            const lista = e.target;
            if (!listaComBusca(lista) || (buscaAberta && buscaAberta.select === lista)) return;
            const abre = e.key === 'F4' || (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) ||
                         (e.key === ' ' && !e.ctrlKey && !e.altKey && !e.metaKey);
            if (!abre) return;
            e.preventDefault();
            e.stopPropagation();
            abrirBuscaLista(lista, 'lista');
        }, true);

        doc.addEventListener('focusin', (e) => { if (listaComBusca(e.target)) mostrar(e.target); }, true);
        doc.addEventListener('focusout', (e) => { if (e.target === alvo) agendarOcultar(); }, true);
        doc.addEventListener('mouseover', (e) => {
            const lista = e.target && e.target.closest ? e.target.closest('select') : null;
            if (listaComBusca(lista)) mostrar(lista);
        }, true);
        doc.addEventListener('mouseout', (e) => {
            if (alvo && e.target && e.target.closest && e.target.closest('select') === alvo) agendarOcultar();
        }, true);
        win.addEventListener('scroll', () => { if (alvo) mostrar(alvo); }, true);
        win.addEventListener('resize', () => { if (alvo) mostrar(alvo); });
    }

    // Lupa em SVG (botão das listas e barra "Buscar na lista")
    function svgLupa(doc) {
        const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 16 16');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        const c = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', '6.5'); c.setAttribute('cy', '6.5'); c.setAttribute('r', '4.5');
        const l = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
        l.setAttribute('d', 'M10 10l4.5 4.5');
        svg.append(c, l);
        return svg;
    }

    // Abre o painel de uma lista longa. modo 'lista': no lugar da lista do navegador, com o mesmo teclado dela
    // (digitar o começo, a mesma letra de novo passa para a próxima, setas, Enter/Tab escolhem, Esc fecha) e o
    // foco continua na própria lista; a barra "Buscar na lista" no alto (ou o atalho) passa para o modo 'busca'.
    // modo 'busca': campo de busca no alto (o foco vai para ele), filtrando por palavras com erros tolerados.
    function abrirBuscaLista(lista, modo = 'busca') {
        if (buscaAberta && buscaAberta.select === lista) {      // já aberta nesta lista: só troca para a busca
            if (modo === 'busca') buscaAberta.buscar();
            return;
        }
        if (buscaAberta) buscaAberta.fechar(false);
        const doc = lista.ownerDocument, win = doc.defaultView;
        if (!doc.body) return;
        cssBuscaLista(doc);
        if (doc.__dnfLupa) doc.__dnfLupa.ocultar();

        const itens = [];
        [...lista.options].forEach((opcao, indice) => {
            if (opcao.hidden) return;
            const texto = (opcao.label || opcao.text || '').replace(/\s+/g, ' ').trim();
            itens.push({ opcao, indice, texto, normal: normalizarBusca(texto) });
        });

        const painel = doc.createElement('div');
        painel.id = 'dnf-busca';
        const barra = doc.createElement('div');
        barra.className = 'dnf-barra-busca';
        barra.title = 'Buscar por parte do nome, em qualquer ordem, sem acentos';
        const tituloBarra = doc.createElement('b');
        tituloBarra.textContent = 'Buscar na lista';
        barra.append(svgLupa(doc), tituloBarra);
        if (config.atalhos.buscaLista) {
            const kbd = doc.createElement('kbd');
            kbd.textContent = nomeAtalho(config.atalhos.buscaLista);
            barra.appendChild(kbd);
        }
        const campo = doc.createElement('input');
        campo.type = 'text';
        campo.autocomplete = 'off';
        campo.spellcheck = false;
        campo.placeholder = 'Digite para buscar...';
        campo.setAttribute('aria-label', 'Buscar na lista');
        const ul = doc.createElement('ul');
        ul.setAttribute('role', 'listbox');
        const rodape = doc.createElement('div');
        rodape.className = 'dnf-rodape';
        painel.append(barra, campo, ul, rodape);
        let visiveis = [], marcada = -1, modoAtual = modo;
        let digitado = '', ultimaTecla = 0;
        painel.className = `dnf-modo-${modo}`;

        function marcar(n, rolar) {
            const anterior = ul.querySelector('li.dnf-marcada');
            if (anterior) anterior.classList.remove('dnf-marcada');
            marcada = n;
            const li = n >= 0 ? ul.children[n] : null;
            if (!li || li.classList.contains('dnf-vazio')) { marcada = -1; return; }
            li.classList.add('dnf-marcada');
            if (rolar) {
                if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
                else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
            }
        }

        function desenhar() {
            const termos = modoAtual === 'busca' ? normalizarBusca(campo.value).split(/\s+/).filter(Boolean) : [];
            if (!termos.length) {
                visiveis = itens.map(item => ({ item, trechos: [] }));
            } else {
                visiveis = [];
                itens.forEach(item => {
                    const r = compararOpcaoBusca(termos, item.normal);
                    if (r) visiveis.push({ item, trechos: r.trechos, pontos: r.pontos });
                });
                visiveis.sort((a, b) => a.pontos - b.pontos || a.item.indice - b.item.indice);
            }
            // No modo lista vão todas (como a lista do navegador); na busca, até MAX_ITENS_BUSCA
            const limite = modoAtual === 'lista' ? 5000 : MAX_ITENS_BUSCA;
            const desenhados = visiveis.slice(0, limite);
            const fragmento = doc.createDocumentFragment();
            desenhados.forEach(({ item, trechos }) => {
                const li = doc.createElement('li');
                li.setAttribute('role', 'option');
                li.title = item.texto;
                preencherComRealce(li, item.texto || ' ', trechos);
                if (item.indice === lista.selectedIndex) li.classList.add('dnf-atual');
                if (item.opcao.disabled) li.classList.add('dnf-desativada');
                fragmento.appendChild(li);
            });
            if (!desenhados.length) {
                const li = doc.createElement('li');
                li.className = 'dnf-vazio';
                li.textContent = 'Nenhuma opção encontrada';
                fragmento.appendChild(li);
            }
            ul.textContent = '';
            ul.appendChild(fragmento);
            ul.scrollTop = 0;
            rodape.textContent = (termos.length ? `${visiveis.length} de ${itens.length} opções` : `${itens.length} opções`) +
                                 (visiveis.length > limite ? ` (mostrando ${limite}; digite mais para filtrar)` : '');
            // Sem busca, começa na opção atual; com busca, na melhor
            const atual = termos.length ? -1 : desenhados.findIndex(v => v.item.indice === lista.selectedIndex);
            marcar(atual >= 0 ? atual : (desenhados.length ? 0 : -1), true);
        }

        // devolverFoco: false quando o foco segue sozinho (Tab)
        function escolher(n, devolverFoco = true) {
            const v = visiveis[n];
            if (!v || v.item.opcao.disabled) { fechar(devolverFoco); return; }
            const mudou = lista.selectedIndex !== v.item.indice;
            fechar(devolverFoco);
            if (mudou) {
                lista.selectedIndex = v.item.indice;
                lista.dispatchEvent(new win.Event('input', { bubbles: true }));
                lista.dispatchEvent(new win.Event('change', { bubbles: true }));
            }
        }

        function fechar(devolverFoco) {
            if (buscaAberta !== controle) return;
            buscaAberta = null;
            painel.remove();
            lista.removeEventListener('keydown', teclaLista, true);
            lista.removeEventListener('blur', saiuDaLista);
            doc.removeEventListener('mousedown', cliqueFora, true);
            doc.removeEventListener('scroll', rolagemFora, true);
            win.removeEventListener('resize', fecharSemFoco);
            win.removeEventListener('blur', fecharSemFoco);
            if (devolverFoco && lista.isConnected) {
                if (doc.activeElement !== lista) lista.focus();
                if (doc.__dnfLupa) doc.__dnfLupa.mostrar(lista);
            }
        }
        const fecharSemFoco = () => fechar(false);
        const cliqueFora = (e) => {
            if (!painel.contains(e.target) && e.target !== lista) fechar(false);
        };
        const rolagemFora = (e) => { if (e.target !== ul) fechar(false); };
        const saiuDaLista = () => { if (modoAtual === 'lista') fechar(false); };

        // Passa do modo lista para a busca (barra do alto ou atalho)
        function buscar() {
            if (modoAtual === 'busca') { campo.focus(); return; }
            modoAtual = 'busca';
            painel.className = 'dnf-modo-busca';
            campo.focus();
            desenhar();
        }

        const totalDesenhado = () => Math.min(visiveis.length, modoAtual === 'lista' ? 5000 : MAX_ITENS_BUSCA);
        const mover = (n) => { const total = totalDesenhado(); if (total) marcar(Math.max(0, Math.min(total - 1, n)), true); };
        const passo = () => Math.max(1, Math.floor(ul.clientHeight / 20) - 1);

        // Digitar com a lista aberta, como no navegador: o começo da opção; a mesma letra repetida vai para a
        // próxima opção com ela ("AA" = a segunda com A); depois de 1 s sem digitar, recomeça
        function digitar(letra) {
            const agora = Date.now();
            if (agora - ultimaTecla > 1000) digitado = '';
            ultimaTecla = agora;
            digitado += normalizarBusca(letra);
            const total = totalDesenhado();
            if (!total) return;
            const repetida = [...digitado].every(c => c === digitado[0]);
            const procura = repetida ? digitado[0] : digitado;
            const inicio = repetida ? marcada + 1 : Math.max(0, marcada);
            for (let k = 0; k < total; k++) {
                const n = (inicio + k + total) % total;
                const v = visiveis[n].item;
                if (!v.opcao.disabled && v.normal.startsWith(procura)) { marcar(n, true); return; }
            }
        }

        // Teclado do modo lista (o foco está na própria lista; o atalho da busca é tratado em tratarTecla)
        function teclaLista(e) {
            if (modoAtual !== 'lista') return;
            switch (e.key) {
                case 'ArrowDown': if (e.altKey) escolher(marcada); else mover(marcada + 1); break;
                case 'ArrowUp': if (e.altKey) escolher(marcada); else mover(marcada - 1); break;
                case 'PageDown': mover(marcada + passo()); break;
                case 'PageUp': mover(marcada - passo()); break;
                case 'Home': mover(0); break;
                case 'End': mover(totalDesenhado() - 1); break;
                case 'Enter': case 'F4': escolher(marcada); break;
                case 'Escape': fechar(true); break;
                case 'Tab': escolher(marcada, false); return;     // escolhe e deixa o Tab seguir para o próximo campo
                default:
                    if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
                    if (e.key === ' ' && !digitado) { escolher(marcada); break; }
                    digitar(e.key);
            }
            e.preventDefault();
            e.stopPropagation();
        }

        campo.addEventListener('input', desenhar);
        campo.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowDown': mover(marcada + 1); break;
                case 'ArrowUp': mover(marcada - 1); break;
                case 'PageDown': mover(marcada + passo()); break;
                case 'PageUp': mover(marcada - passo()); break;
                case 'Enter': escolher(marcada); break;
                case 'Escape': case 'Tab': case 'F4': fechar(true); break;
                default: return;
            }
            e.preventDefault();
            e.stopPropagation();
        });
        barra.addEventListener('mousedown', (e) => e.preventDefault());
        barra.addEventListener('click', buscar);
        ul.addEventListener('mousedown', (e) => e.preventDefault());   // o foco fica onde está (lista ou campo)
        ul.addEventListener('mousemove', (e) => {
            const li = e.target.closest('li');
            const n = li ? [...ul.children].indexOf(li) : -1;
            if (n >= 0 && n !== marcada) marcar(n, false);
        });
        ul.addEventListener('click', (e) => {
            const li = e.target.closest('li');
            if (li) escolher([...ul.children].indexOf(li));
        });

        const controle = { select: lista, fechar, buscar, modo: () => modoAtual };
        buscaAberta = controle;

        // Posição: logo abaixo da lista (ou acima, se embaixo não couber), sem sair da tela
        doc.body.appendChild(painel);
        const caixa = lista.getBoundingClientRect();
        const larguraTela = doc.documentElement.clientWidth || win.innerWidth;
        const alturaTela = doc.documentElement.clientHeight || win.innerHeight;
        const abaixo = alturaTela - caixa.bottom - 6, acima = caixa.top - 6;
        const paraCima = abaixo < 220 && acima > abaixo;
        painel.style.minWidth = `${Math.min(Math.max(caixa.width, 240), larguraTela - 8)}px`;
        painel.style.maxWidth = `${Math.max(160, Math.min(620, larguraTela - 8))}px`;
        painel.style.maxHeight = `${Math.max(140, Math.min(380, paraCima ? acima : abaixo))}px`;
        desenhar();
        painel.style.width = `${painel.offsetWidth}px`;           // não muda de largura enquanto filtra
        painel.style.left = `${Math.max(4, Math.min(caixa.left, larguraTela - painel.offsetWidth - 4))}px`;
        if (paraCima) painel.style.bottom = `${alturaTela - caixa.top + 2}px`;
        else painel.style.top = `${caixa.bottom + 1}px`;
        marcar(marcada, true);
        if (modo === 'busca') campo.focus();
        else if (doc.activeElement !== lista) lista.focus();

        lista.addEventListener('keydown', teclaLista, true);
        lista.addEventListener('blur', saiuDaLista);
        doc.addEventListener('mousedown', cliqueFora, true);
        doc.addEventListener('scroll', rolagemFora, true);
        win.addEventListener('resize', fecharSemFoco);
        win.addEventListener('blur', fecharSemFoco);
    }

