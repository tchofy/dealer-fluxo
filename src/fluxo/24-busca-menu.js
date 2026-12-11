    // ---------------------------------------------------------------------------------------------
    // Busca no menu: botão "Buscar" na barra do alto (logo depois dos módulos) e atalho (Alt+M). Lista as telas do
    // menu do portal pelo nome, com o caminho embaixo e o módulo em negrito; Enter ou clique abre a tela pelo próprio
    // item do menu (o mesmo que clicar nele). Ignora maiúsculas, acentos e pontos ("os" acha "O.S.", "OS" e as
    // iniciais de "Ordem de Serviço"), tolera erros de digitação e também acha pelas pastas do caminho ("O.S." lista
    // tudo o que está dentro de Relatórios > O.S.). Com o campo vazio, mostra as últimas telas abertas pela busca.
    // ---------------------------------------------------------------------------------------------
    const CHAVE_MENU_RECENTES = 'DealerBarraDeTarefas.menuRecentes';
    const MAX_RESULTADOS_MENU = 60;
    const PALAVRAS_VAZIAS_MENU = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'em', 'na', 'no', 'para', 'por', 'com']);
    let buscaMenu = null;          // painel aberto: { fechar() }

    // Palavras de um texto, com a posição no original (para o realce). "O.S." vira "o" e "s".
    function palavrasMenu(texto) {
        const norm = normalizarBusca(texto);
        const palavras = [];
        const re = /[a-z0-9]+/g;
        let m;
        while ((m = re.exec(norm))) palavras.push({ p: m[0], ini: m.index, fim: m.index + m[0].length });
        return palavras;
    }

    // Lê o menu do portal (os botões dos módulos na barra do alto) e devolve as folhas com o caminho
    function indiceMenu() {
        const itens = [];
        const barra = oW5Portal.toolbar;
        if (!barra || !barra.items) return itens;
        const andar = (menu, caminho, modulo) => {
            if (!menu || !menu.items) return;
            menu.items.each(it => {
                if (!it.text || it.hidden || it.disabled || typeof it.text !== 'string') return;
                const texto = it.text.replace(/<[^>]*>/g, '').trim();
                if (!texto) return;
                if (it.menu) andar(it.menu, caminho.concat(texto), modulo);
                else if (it.handler) {
                    const pastas = caminho.map(t => ({ texto: t, palavras: palavrasMenu(t) }));
                    itens.push({ item: it, texto, palavras: palavrasMenu(texto), pastas, modulo,
                                 chave: caminho.concat(texto).join(' > ') });
                }
            });
        };
        barra.items.each(b => {
            if (b.menu && typeof b.id === 'string' && b.id.startsWith('W5|') && typeof b.text === 'string') {
                const modulo = b.text.replace(/<[^>]*>/g, '').trim();
                andar(b.menu, [modulo], modulo);
            }
        });
        return itens;
    }

    // Termos da busca: sem acentos/maiúsculas, pontos tirados ("O.S." = "os"); "de", "da"... só contam sozinhos
    function termosBuscaMenu(texto) {
        const termos = normalizarBusca(texto).replace(/\./g, '').split(/[^a-z0-9]+/).filter(Boolean);
        const uteis = termos.filter(t => !PALAVRAS_VAZIAS_MENU.has(t));
        return uteis.length ? uteis : termos;
    }

    // Melhor jeito de um termo aparecer nas palavras de um texto. Pontos menores = melhor.
    // Retorna { pontos, trechos: [[ini, fim], ...] } ou null.
    function casarTermoMenu(termo, palavras, normTexto) {
        let melhor = null;
        const anotar = (pontos, trechos) => { if (!melhor || pontos < melhor.pontos) melhor = { pontos, trechos }; };
        for (let i = 0; i < palavras.length; i++) {
            const w = palavras[i];
            const posicao = Math.min(i, 5) * 0.1;                 // no começo do nome vale um pouco mais
            if (w.p === termo) anotar(0 + posicao, [[w.ini, w.fim]]);
            else if (w.p.startsWith(termo)) anotar(0.5 + posicao, [[w.ini, w.ini + termo.length]]);
            // abreviação com pontos: "o" "s" (de "O.S.") ou "t" "m" "o" (de "T.M.O.")
            if (termo.length >= 2 && w.p.length === 1 && w.p === termo[0]) {
                let k = i, resto = termo;
                const trechos = [];
                while (k < palavras.length && palavras[k].p.length === 1 && resto.startsWith(palavras[k].p)) {
                    trechos.push([palavras[k].ini, palavras[k].fim]);
                    resto = resto.slice(1);
                    k++;
                    if (!resto) break;
                }
                if (!resto) anotar(0 + posicao, trechos);
            }
            // iniciais de palavras seguidas ("os" = "Ordem de Serviço", "nf" = "Nota Fiscal")
            if (termo.length >= 2 && termo.length <= 5 && w.p[0] === termo[0] && w.p.length > 1) {
                let k = i, n = 0;
                const trechos = [];
                while (k < palavras.length && n < termo.length) {
                    const pk = palavras[k];
                    if (n > 0 && PALAVRAS_VAZIAS_MENU.has(pk.p)) { k++; continue; }
                    if (pk.p[0] !== termo[n]) break;
                    trechos.push([pk.ini, pk.ini + 1]);
                    n++;
                    k++;
                }
                if (n === termo.length) anotar(2 + posicao, trechos);
            }
        }
        if (melhor) return melhor;
        // no meio de uma palavra (só com 3 letras ou mais, senão "os" acharia "Postos")
        if (termo.length >= 3) {
            const i = normTexto.indexOf(termo);
            if (i >= 0) return { pontos: 3, trechos: [[i, i + termo.length]] };
        }
        // erros de digitação (1 erro a partir de 4 letras, 2 a partir de 8)
        const tolerancia = toleranciaBusca(termo.length);
        if (tolerancia) {
            const ap = buscarAproximado(termo, normTexto, tolerancia);
            if (ap) return { pontos: 4 + 3 * ap.erros, trechos: [[ap.inicio, ap.fim]] };
        }
        return null;
    }

    // Pontua uma tela do menu: cada termo precisa aparecer no nome (melhor) ou numa pasta do caminho
    function pontuarMenu(termos, entrada) {
        if (!entrada.norm) {
            entrada.norm = normalizarBusca(entrada.texto);
            entrada.pastas.forEach(p => { p.norm = normalizarBusca(p.texto); });
        }
        let pontos = 0;
        const realce = { nome: [], pastas: entrada.pastas.map(() => []) };
        for (const termo of termos) {
            const noNome = casarTermoMenu(termo, entrada.palavras, entrada.norm);
            let naPasta = null, qual = -1;
            entrada.pastas.forEach((p, i) => {
                const r = casarTermoMenu(termo, p.palavras, p.norm);
                if (r && (!naPasta || r.pontos < naPasta.pontos)) { naPasta = r; qual = i; }
            });
            if (noNome && (!naPasta || noNome.pontos <= naPasta.pontos + 4)) {
                pontos += noNome.pontos;
                realce.nome.push(...noNome.trechos);
            } else if (naPasta) {
                pontos += naPasta.pontos + 4;
                realce.pastas[qual].push(...naPasta.trechos);
            } else {
                return null;
            }
        }
        // o nome inteiro é exatamente o que foi digitado
        if (termos.join(' ') === entrada.palavras.map(w => w.p).join(' ') ||
            termos.join('') === entrada.palavras.map(w => w.p).join('')) pontos -= 2;
        return { pontos, realce };
    }

    function buscarNoMenu(texto, indice) {
        const termos = termosBuscaMenu(texto);
        if (!termos.length) return [];
        const achados = [];
        for (const entrada of indice) {
            const r = pontuarMenu(termos, entrada);
            if (r) achados.push({ entrada, ...r });
        }
        achados.sort((a, b) => a.pontos - b.pontos || a.entrada.pastas.length - b.entrada.pastas.length ||
                               a.entrada.texto.localeCompare(b.entrada.texto, 'pt-BR'));
        return achados;
    }

    function lerRecentesMenu() {
        try {
            const r = JSON.parse(localStorage.getItem(CHAVE_MENU_RECENTES) || '[]');
            return Array.isArray(r) ? r.filter(x => typeof x === 'string') : [];
        } catch (e) {
            return [];
        }
    }

    function guardarRecenteMenu(chave) {
        const lista = [chave, ...lerRecentesMenu().filter(c => c !== chave)].slice(0, 8);
        try { localStorage.setItem(CHAVE_MENU_RECENTES, JSON.stringify(lista)); } catch (e) { /* sem storage */ }
    }

    // Abre a tela como se o item do menu tivesse sido clicado
    function abrirItemMenu(entrada) {
        const it = entrada.item;
        guardarRecenteMenu(entrada.chave);
        try {
            if (it.fireEvent('click', it, Ext.EventObject) === false) return;
            it.handler.call(it.scope || it, it, Ext.EventObject);
        } catch (e) {
            console.error(`[${NOME_SCRIPT}] Não foi possível abrir "${entrada.chave}"`, e);
        }
    }

    function fecharBuscaMenu() {
        if (buscaMenu) buscaMenu.fechar();
    }

    function alternarBuscaMenu() {
        if (buscaMenu) fecharBuscaMenu();
        else abrirBuscaMenu();
    }

    function abrirBuscaMenu() {
        if (buscaMenu) { buscaMenu.focar(); return; }
        fecharMenus();
        const indice = indiceMenu();
        const painel = document.createElement('div');
        painel.id = 'dbtBuscaMenu';
        const campo = document.createElement('input');
        campo.type = 'text';
        campo.placeholder = 'Buscar tela no menu (ex.: O.S., nota fiscal, pessoas)';
        campo.setAttribute('autocomplete', 'off');
        campo.setAttribute('spellcheck', 'false');
        const lista = document.createElement('ul');
        const rodape = document.createElement('div');
        rodape.className = 'dbtBuscaMenuRodape';
        painel.append(campo, lista, rodape);
        document.body.appendChild(painel);

        // Junto do botão à vista: para cima se ele estiver embaixo (barra de status, barra de tarefas), para baixo se
        // estiver no alto. Sem botão (escondido), no alto e no meio da tela.
        const ancora = gatilhoBuscaMenuVisivel();
        const caixa = ancora ? ancora.getBoundingClientRect() : null;
        const largura = Math.min(520, window.innerWidth - 16);
        painel.style.width = largura + 'px';
        if (!caixa) {
            painel.style.left = Math.round((window.innerWidth - largura) / 2) + 'px';
            painel.style.top = Math.round(window.innerHeight * 0.12) + 'px';
        } else {
            painel.style.left = Math.max(8, Math.min(caixa.left, window.innerWidth - largura - 8)) + 'px';
            if (caixa.top > window.innerHeight / 2) {
                painel.style.bottom = Math.round(window.innerHeight - caixa.top + 6) + 'px';
                painel.style.maxHeight = Math.max(200, Math.min(560, caixa.top - 16)) + 'px';
            } else {
                painel.style.top = Math.round(caixa.bottom + 4) + 'px';
            }
        }

        let resultados = [], marcado = 0;
        const doc = document;
        const preencher = (el, texto, trechos) => preencherComRealce(el, texto, trechos || []);

        const desenhar = () => {
            lista.replaceChildren();
            const texto = campo.value.trim();
            let titulo = null;
            if (!texto) {
                const porChave = new Map(indice.map(e => [e.chave, e]));
                resultados = lerRecentesMenu().map(c => porChave.get(c)).filter(Boolean)
                    .map(entrada => ({ entrada, realce: { nome: [], pastas: entrada.pastas.map(() => []) } }));
                titulo = resultados.length ? 'Abertas recentemente pela busca' : null;
            } else {
                resultados = buscarNoMenu(texto, indice);
            }
            marcado = Math.min(marcado, Math.max(0, resultados.length - 1));
            if (titulo) {
                const li = doc.createElement('li');
                li.className = 'dbtBuscaMenuTitulo';
                li.textContent = titulo;
                lista.appendChild(li);
            }
            resultados.slice(0, MAX_RESULTADOS_MENU).forEach((r, i) => {
                const li = doc.createElement('li');
                li.className = 'dbtBuscaMenuItem' + (i === marcado ? ' dbtMarcado' : '');
                li.dataset.indice = i;
                const nome = doc.createElement('div');
                nome.className = 'dbtBuscaMenuNome';
                preencher(nome, r.entrada.texto, r.realce.nome);
                const caminho = doc.createElement('div');
                caminho.className = 'dbtBuscaMenuCaminho';
                r.entrada.pastas.forEach((p, k) => {
                    if (k) caminho.appendChild(doc.createTextNode(' › '));
                    const parte = doc.createElement(k === 0 ? 'b' : 'span');
                    preencher(parte, p.texto, r.realce.pastas[k]);
                    caminho.appendChild(parte);
                });
                li.append(nome, caminho);
                li.title = r.entrada.chave;
                lista.appendChild(li);
            });
            if (texto && !resultados.length) {
                const li = doc.createElement('li');
                li.className = 'dbtBuscaMenuVazio';
                li.textContent = 'Nenhuma tela do menu com esse nome.';
                lista.appendChild(li);
            } else if (!texto && !resultados.length) {
                const li = doc.createElement('li');
                li.className = 'dbtBuscaMenuVazio';
                li.textContent = `Digite parte do nome da tela. ${indice.length} telas no seu menu.`;
                lista.appendChild(li);
            }
            const mais = resultados.length > MAX_RESULTADOS_MENU ? ` (mostrando ${MAX_RESULTADOS_MENU})` : '';
            rodape.textContent = (texto ? `${resultados.length} ${resultados.length === 1 ? 'tela' : 'telas'}${mais} · ` : '') +
                                 '↑↓ escolher · Enter abrir · Esc fechar';
        };

        const marcar = (i) => {
            const total = Math.min(resultados.length, MAX_RESULTADOS_MENU);
            if (!total) return;
            marcado = (i + total) % total;
            lista.querySelectorAll('.dbtBuscaMenuItem').forEach(li => li.classList.toggle('dbtMarcado', Number(li.dataset.indice) === marcado));
            const atual = lista.querySelector('.dbtBuscaMenuItem.dbtMarcado');
            if (atual) atual.scrollIntoView({ block: 'nearest' });
        };

        const abrir = (i) => {
            const r = resultados[i];
            if (!r) return;
            fechar();
            abrirItemMenu(r.entrada);
        };

        const foraDoPainel = (e) => {
            if (!painel.contains(e.target) && !(e.target.closest && e.target.closest('.dbtGatilhoBuscaMenu'))) fechar();
        };

        function fechar() {
            if (!buscaMenu) return;
            buscaMenu = null;
            document.removeEventListener('mousedown', foraDoPainel, true);
            window.removeEventListener('resize', fechar);
            painel.remove();
        }

        campo.addEventListener('input', () => { marcado = 0; desenhar(); lista.scrollTop = 0; });
        campo.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); marcar(marcado + 1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(marcado - 1); }
            else if (e.key === 'PageDown') { e.preventDefault(); marcar(Math.min(marcado + 8, Math.min(resultados.length, MAX_RESULTADOS_MENU) - 1)); }
            else if (e.key === 'PageUp') { e.preventDefault(); marcar(Math.max(marcado - 8, 0)); }
            else if (e.key === 'Enter') { e.preventDefault(); abrir(marcado); }
            else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); }
        });
        lista.addEventListener('mousemove', (e) => {
            const li = e.target.closest && e.target.closest('.dbtBuscaMenuItem');
            if (li && Number(li.dataset.indice) !== marcado) marcar(Number(li.dataset.indice));
        });
        lista.addEventListener('mousedown', (e) => e.preventDefault());   // o foco fica no campo
        lista.addEventListener('click', (e) => {
            const li = e.target.closest && e.target.closest('.dbtBuscaMenuItem');
            if (li) abrir(Number(li.dataset.indice));
        });
        document.addEventListener('mousedown', foraDoPainel, true);
        window.addEventListener('resize', fechar);

        buscaMenu = { fechar, focar: () => { campo.focus(); campo.select(); } };
        desenhar();
        // o foco precisa sair da tela (iframe) para o campo
        setTimeout(() => campo.focus(), 0);
    }

    // Os três lugares do botão da busca: barra de status (antes de Workspaces), alto à esquerda (no lugar do
    // logotipo) e começo da barra de tarefas (botão "Iniciar", sempre o primeiro, não arrasta). Só um aparece por vez,
    // conforme config.buscaMenuPosicao e se a barra de tarefas está à vista (posicionarBotaoBuscaMenu).
    let botaoIniciar = null, logoPortal = null;

    function dicaBuscaMenu() {
        const atalho = config.atalhos.buscaMenu ? ` (${nomeAtalho(config.atalhos.buscaMenu)})` : '';
        return `Buscar uma tela no menu${atalho}`;
    }

    function adicionarBotoesBuscaMenu() {
        const status = oW5Portal.statusbar;
        status.insertButton(0, {
            id: 'barraTarefasBuscaMenuStatus',
            cls: 'barraTarefasBotaoStatus dbtBuscaMenuStatus dbtGatilhoBuscaMenu',
            text: '<i class="fa fa-search"></i>',
            tooltip: dicaBuscaMenu(),
            hidden: true,
            handler: () => alternarBuscaMenu()
        });
        status.doLayout();

        const alto = oW5Portal.toolbar;
        if (alto && alto.items && alto.items.getCount()) {
            const primeiro = alto.items.get(0);
            // o logotipo é o primeiro item (um componente sem texto, antes dos menus)
            if (primeiro && !primeiro.text && !primeiro.menu) logoPortal = primeiro;
            alto.insertButton(0, {
                id: 'barraTarefasBuscaMenuAlto',
                cls: 'barraTarefasBotaoStatus dbtBuscaMenuAlto dbtGatilhoBuscaMenu',
                text: '<i class="fa fa-search"></i>',
                tooltip: dicaBuscaMenu(),
                hidden: true,
                handler: () => alternarBuscaMenu()
            });
            alto.doLayout();
        }

        botaoIniciar = document.createElement('button');
        botaoIniciar.type = 'button';
        botaoIniciar.className = 'dbtIniciar dbtGatilhoBuscaMenu';
        botaoIniciar.hidden = true;
        const icone = document.createElement('i');
        icone.className = 'fa fa-search';
        botaoIniciar.appendChild(icone);
        botaoIniciar.addEventListener('click', () => alternarBuscaMenu());
        botaoIniciar.addEventListener('contextmenu', (e) => { e.preventDefault(); exibirMenuBarra(e); });
        containerBotoes.insertBefore(botaoIniciar, containerBotoes.firstChild);
        posicionarBotaoBuscaMenu();
    }

    function posicionarBotaoBuscaMenu() {
        if (!botaoIniciar) return;                    // ainda não criados
        const pos = POSICOES_BUSCA_MENU[config.buscaMenuPosicao] ? config.buscaMenuPosicao : 'barra';
        const naBarra = pos === 'barra' && barraVisivel;
        botaoIniciar.hidden = !naBarra;
        botaoIniciar.title = dicaBuscaMenu();
        containerBotoes.classList.toggle('dbtComIniciar', naBarra);
        const ajustar = (id, visivel, barra) => {
            const b = Ext.getCmp(id);
            if (!b) return;
            if (b.setTooltip) b.setTooltip(dicaBuscaMenu());
            if (b.isVisible() !== visivel) { b.setVisible(visivel); barra.doLayout(); }
        };
        ajustar('barraTarefasBuscaMenuStatus', pos === 'status' || (pos === 'barra' && !barraVisivel), oW5Portal.statusbar);
        if (logoPortal && logoPortal.isVisible() === (pos === 'alto')) logoPortal.setVisible(pos !== 'alto');
        ajustar('barraTarefasBuscaMenuAlto', pos === 'alto', oW5Portal.toolbar);
    }

    // O botão da busca que está à vista (para o painel abrir junto dele)
    function gatilhoBuscaMenuVisivel() {
        const candidatos = [botaoIniciar && !botaoIniciar.hidden ? botaoIniciar : null];
        ['barraTarefasBuscaMenuStatus', 'barraTarefasBuscaMenuAlto'].forEach(id => {
            const b = Ext.getCmp(id);
            if (b && b.isVisible() && b.getEl()) candidatos.push(b.getEl().dom);
        });
        return candidatos.find(el => el && el.getBoundingClientRect().width > 0) || null;
    }

    function inicializar() {
        aplicarEstilos();

        alturaOriginalStatusbar = oW5Portal.statusbar.getHeight();
        configurarContainer();
        adicionarBotoesStatusbar();
        adicionarBotoesBuscaMenu();
        protegerArrastoSobreIframes();
        configurarInstrumentacao();
        acompanharTema();

        // Toda Ext.Window se registra no WindowMgr quando é criada; interceptamos isso para
        // pegar janelas novas (menu, workspaces, duplicadas...) sem precisar de MutationObserver.
        const registrarOriginal = Ext.WindowMgr.register;
        Ext.WindowMgr.register = function(janela) {
            const resultado = registrarOriginal.apply(this, arguments);
            // Um erro aqui nunca pode chegar ao portal (interromperia a abertura das janelas)
            try {
                registrarJanela(janela);
            } catch (e) {
                console.error(`[${NOME_SCRIPT}] Erro ao registrar janela`, e);
            }
            return resultado;
        };

        // Janelas que já estavam abertas antes do script carregar
        Ext.WindowMgr.each((janela) => {
            try {
                registrarJanela(janela);
            } catch (e) {
                console.error(`[${NOME_SCRIPT}] Erro ao registrar janela`, e);
            }
        });

        reiniciarMonitorFluxos();
        verificarFluxosEmBreve();

        instalarAjudas();

        // Configuração inicial uma vez para todos (inclui o aviso e as estatísticas de uso); depois dela, o aviso e o
        // tutorial antigos continuam valendo para quem ainda não os marcou como vistos
        setTimeout(() => {
            if (precisaConfigInicial()) {
                abrirConfigInicial();
                return;
            }
            mostrarBoasVindas();
            quandoSemJanelas(mostrarAvisoTelemetria);   // uma vez só, depois das boas-vindas (se aparecerem)
        }, 1500);
        iniciarTelemetria();
    }

    // Espera o portal terminar de montar o layout (viewport e barra de status renderizados)
    function aguardarPortal(tentativas = 0) {
        const pronto = typeof Ext !== 'undefined' && Ext.WindowMgr &&
              typeof oW5Portal !== 'undefined' && oW5Portal.viewport &&
              oW5Portal.statusbar && oW5Portal.statusbar.rendered;
        if (pronto) {
            inicializar();
        } else if (tentativas < 120) {
            setTimeout(() => aguardarPortal(tentativas + 1), 250);
        } else {
            // Não é o portal DealerNet (ou ele não terminou de carregar): não faz nada nesta página
            console.info(`[${NOME_SCRIPT}] Portal DealerNet não encontrado nesta página; nada foi alterado.`);
        }
    }

