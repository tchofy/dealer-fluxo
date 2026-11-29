    // ---------------------------------------------------------------------------------------------
    // Notificação de fluxos
    // ---------------------------------------------------------------------------------------------

    // Fluxos conhecidos: lista da tela "Definições" + os que já apareceram na Caixa de Entrada
    function carregarFluxosVistos() {
        try {
            return JSON.parse(localStorage.getItem(CHAVE_FLUXOS_VISTOS)) || {};
        } catch (e) {
            return {};
        }
    }

    let fluxosVistos = carregarFluxosVistos();   // codigo (minúsculo) -> { codigo, nome }
    const fluxosConhecidos = new Map();          // codigo (minúsculo) -> { codigo, nome }
    listaFluxosPadrao().forEach(([nome, codigo]) => fluxosConhecidos.set(codigo.toLowerCase(), { codigo, nome }));

    function todosOsFluxos() {
        const todos = new Map(fluxosConhecidos);
        Object.entries(fluxosVistos).forEach(([chave, dados]) => {
            if (!todos.has(chave)) todos.set(chave, dados);
        });
        return todos;
    }

    const estadoFluxos = {
        contagens: null,         // Map codigo -> quantidade da última leitura (null = ainda não leu)
        atuais: [],              // fluxos habilitados com itens, da última leitura
        novidade: false,         // chegou algo novo que o usuário ainda não viu
        silenciarProxima: false, // próxima leitura só registra (ex.: depois de mudar as configurações)
        vazioPendente: false,    // última leitura veio vazia; aguardando confirmação
        filtro: null,            // filtros da Caixa de Entrada na última leitura (período, assunto, "Visualizar Todos")
        assinatura: null,        // lista da última leitura, para saber se mudou
        absorverAte: 0,          // até quando a próxima mudança da lista é atribuída a uma troca de filtro
        timerLeitura: null,
        timerAtualizacao: null,
        timerEmBreve: null
    };

    function iframeTelaInicial() {
        return [...document.querySelectorAll('iframe.W5Portal_Window_Frame')].find(f => !f.closest('.x-window'));
    }

    // Lê a lista de fluxos da Caixa de Entrada. Retorna null se ela não está visível (outra aba, carregando...)
    function lerFluxosDaTela() {
        const iframe = iframeTelaInicial();
        let doc;
        try {
            doc = iframe && iframe.contentDocument;
        } catch (e) {
            return null;
        }
        if (!doc || doc.readyState !== 'complete') return null;
        if (iframe.contentWindow.__barraTarefasPendentes > 0 || iframe.contentWindow.__barraTarefasSaindo) return null;

        const spans = [...doc.querySelectorAll('span[id*="vTMPFLUXOPROCESSO_DESCRICAO_"]')];
        if (!spans.length) {
            // Grade de fluxos existe mas está vazia: nenhum fluxo pendente
            return doc.querySelector('[id$="GridfluxoContainerTbl"]') ?
                { prefixo: null, fluxos: [], filtro: filtroDaTela(doc), win: iframe.contentWindow } : null;
        }

        let prefixo = null;
        const fluxos = [];
        for (const span of spans) {
            const m = span.id.match(/^span_(\w*?)vTMPFLUXOPROCESSO_DESCRICAO_(\d{4})$/);
            if (!m) continue;   // tarefas dentro do fluxo (ex.: "Confirmar (76)") têm outros ids
            prefixo = m[1];
            const campoCodigo = doc.getElementById(`${m[1]}vTMPFLUXOPROCESSO_ID_${m[2]}`);
            const texto = span.textContent.trim();
            const partes = texto.match(/^(.*?)\s*\((\d+)\)\s*$/);
            const nome = partes ? partes[1] : texto;
            const codigo = (campoCodigo && campoCodigo.value.trim()) || nome;
            fluxos.push({ codigo, chave: codigo.toLowerCase(), nome, quantidade: partes ? Number(partes[2]) : 1, linha: m[2] });
        }
        return { prefixo, fluxos, filtro: filtroDaTela(doc), win: iframe.contentWindow };
    }

    // Estado dos filtros da Caixa de Entrada. Quando o usuário muda um deles (ex.: marca "Visualizar Todos os
    // Fluxos", que esvazia a lista, ou muda o período), a lista muda sem que tenha chegado fluxo novo.
    function filtroDaTela(doc) {
        const valor = (seletor, atributo) => {
            const el = doc.querySelector(seletor);
            if (!el) return '';
            return atributo ? (el.getAttribute(atributo) || '').split('/').pop() : el.value;
        };
        return [
            valor('[id$="IMGMOSTRAFLUXO"]', 'src'),
            valor('[id$="vDATA_INICIAL"]'),
            valor('[id$="vDATA_FINAL"]'),
            valor('[id$="vWORKFLOWSUBJECTF"]')
        ].join('|');
    }

    function fluxoHabilitado(fluxo) {
        const f = config.fluxos;
        const personalizado = f.personalizados.some(p => {
            const alvo = p.trim().toLowerCase();
            return alvo && (alvo === fluxo.chave || alvo === fluxo.nome.toLowerCase());
        });
        if (personalizado) return true;
        if (fluxosConhecidos.has(fluxo.chave) || fluxosVistos[fluxo.chave]) {
            return !f.desativados.includes(fluxo.chave);
        }
        return f.notificarDesconhecidos;
    }

    function registrarFluxosVistos(fluxos) {
        let mudou = false;
        fluxos.forEach(f => {
            if (!fluxosConhecidos.has(f.chave) && !fluxosVistos[f.chave]) {
                // Novo fluxo: entra na lista; se "avisar desconhecidos" está desligado, já vem desmarcado
                fluxosVistos[f.chave] = { codigo: f.codigo, nome: f.nome };
                if (!config.fluxos.notificarDesconhecidos && !config.fluxos.desativados.includes(f.chave)) {
                    const novo = copiar(config);
                    novo.fluxos.desativados.push(f.chave);
                    config = novo;
                    try {
                        localStorage.setItem(CHAVE_CONFIG, JSON.stringify(novo));
                    } catch (e) { /* ignora */ }
                }
                mudou = true;
            }
        });
        if (mudou) {
            try {
                localStorage.setItem(CHAVE_FLUXOS_VISTOS, JSON.stringify(fluxosVistos));
            } catch (e) { /* ignora */ }
        }
    }

    function verificarFluxos() {
        if (!config.fluxos.ativo) return;
        const lido = lerFluxosDaTela();
        if (!lido) return;

        // Mudou um filtro: a próxima mudança da lista (que pode vir na hora ou só na próxima atualização)
        // é consequência do filtro, não de fluxos novos. Se a lista não mudar em 2 minutos, volta ao normal.
        if (estadoFluxos.filtro !== null && lido.filtro !== estadoFluxos.filtro) {
            estadoFluxos.absorverAte = Date.now() + 120000;
        }
        estadoFluxos.filtro = lido.filtro;

        // A grade aparece vazia por um instante enquanto o GeneXus a redesenha. Uma lista vazia só vale
        // se duas leituras seguidas concordarem; senão a próxima leitura acharia que tudo é novo.
        const tinhaFluxos = estadoFluxos.contagens === null || estadoFluxos.contagens.size > 0;
        if (!lido.fluxos.length && tinhaFluxos && !estadoFluxos.vazioPendente) {
            estadoFluxos.vazioPendente = true;
            return;
        }
        estadoFluxos.vazioPendente = false;

        registrarFluxosVistos(lido.fluxos);

        const assinatura = lido.fluxos.map(f => `${f.chave}:${f.quantidade}`).join('|');
        const listaMudou = assinatura !== estadoFluxos.assinatura;
        estadoFluxos.assinatura = assinatura;
        let silencioso = estadoFluxos.silenciarProxima;
        if (estadoFluxos.absorverAte) {
            if (listaMudou) {
                silencioso = true;
                estadoFluxos.absorverAte = 0;
            } else if (Date.now() > estadoFluxos.absorverAte) {
                estadoFluxos.absorverAte = 0;
            }
        }

        const habilitados = lido.fluxos.filter(fluxoHabilitado);
        const atuais = new Map(habilitados.map(f => [f.chave, f.quantidade]));

        if (estadoFluxos.contagens === null) {
            if (config.fluxos.notificarAoAbrir && habilitados.length && !silencioso) {
                notificar('Fluxos pendentes', habilitados.map(f => ({ texto: `${f.nome} (${f.quantidade})`, chave: f.chave })));
            }
        } else if (!silencioso) {
            const novos = habilitados.filter(f => f.quantidade > (estadoFluxos.contagens.get(f.chave) || 0));
            if (novos.length) {
                estadoFluxos.novidade = true;
                notificar('Novos fluxos', novos.map(f => {
                    const anterior = estadoFluxos.contagens.get(f.chave) || 0;
                    return { texto: `${f.nome} (${f.quantidade})  +${f.quantidade - anterior}`, chave: f.chave };
                }));
                if (config.fluxos.som) tocarSom();
            }
        }
        estadoFluxos.silenciarProxima = false;
        estadoFluxos.contagens = atuais;
        estadoFluxos.atuais = habilitados;
        atualizarBotaoFluxos();
    }

    // Lê a tela inicial logo depois que ela recarrega
    function verificarFluxosEmBreve() {
        clearTimeout(estadoFluxos.timerEmBreve);
        estadoFluxos.timerEmBreve = setTimeout(verificarFluxos, 800);
    }

    // Pede para a Caixa de Entrada atualizar a lista (mesmo evento do botão de atualizar dela)
    function atualizarTelaInicial() {
        if (!config.fluxos.ativo) return;
        const lido = lerFluxosDaTela();
        if (!lido || !lido.win || !lido.win.gx) return;
        try {
            // Não atualiza enquanto o usuário está digitando num campo da Caixa de Entrada
            const ativo = lido.win.document.activeElement;
            if (ativo && /^(INPUT|SELECT|TEXTAREA)$/.test(ativo.tagName) && ativo.type !== 'image') return;
            const grade = lido.win.document.querySelector('[id$="GridfluxoContainerTbl"]');
            const prefixo = lido.prefixo !== null ? lido.prefixo : (grade ? grade.id.replace(/GridfluxoContainerTbl$/, '') : '');
            lido.win.gx.evt.execEvt(`${prefixo}E'DOATUALIZAR'.`, null);
            setTimeout(verificarFluxos, 2500);
        } catch (e) {
            console.warn(`[${NOME_SCRIPT}] Não foi possível atualizar a Caixa de Entrada`, e);
        }
    }

    function reiniciarMonitorFluxos() {
        clearInterval(estadoFluxos.timerLeitura);
        clearInterval(estadoFluxos.timerAtualizacao);
        if (!config.fluxos.ativo) {
            estadoFluxos.contagens = null;
            estadoFluxos.atuais = [];
            atualizarBotaoFluxos();
            return;
        }
        estadoFluxos.timerLeitura = setInterval(verificarFluxos, INTERVALO_LEITURA_FLUXOS);
        const intervalo = Math.max(15, Number(config.fluxos.intervaloAtualizacao) || 60) * 1000;
        estadoFluxos.timerAtualizacao = setInterval(atualizarTelaInicial, intervalo);
    }

    // Mostra a Caixa de Entrada com o fluxo marcado (as tarefas dele aparecem logo abaixo)
    function abrirFluxo(chave, tentativas = 0) {
        if (tentativas === 0) mostrarCaixaDeEntrada();
        const iframe = iframeTelaInicial();
        let doc;
        try {
            doc = iframe && iframe.contentDocument;
        } catch (e) {
            return;
        }
        if (!doc) return;

        const lido = lerFluxosDaTela();
        const fluxo = lido && lido.fluxos.find(f => f.chave === chave);
        const linha = fluxo && doc.getElementById(`span_${lido.prefixo}vTMPFLUXOPROCESSO_DESCRICAO_${fluxo.linha}`);
        if (linha) linha.scrollIntoView({ block: 'center' });

        // Outras abas (Definições, Tarefas...) são desenhadas por cima da lista de fluxos, que continua na
        // página. Por isso confere o que está de fato visível na posição do fluxo.
        if (linha && !estaCoberto(doc, linha)) {
            const marcar = doc.getElementById(`${lido.prefixo}IMGFLUXO_${fluxo.linha}`);
            if (marcar && !/IcoMarcado\.gif$/i.test(marcar.getAttribute('src') || '')) marcar.click();
            return;
        }
        if (tentativas >= 30) return;   // desiste depois de ~15 s (servidor lento)
        // Volta para a aba Caixa de Entrada (tenta de novo a cada 2 s, caso o primeiro clique não pegue)
        if (tentativas % 4 === 0) {
            const aba = doc.querySelector('a[href*="DOINBOX"]');
            if (aba) aba.click();
        }
        setTimeout(() => abrirFluxo(chave, tentativas + 1), 500);
    }

    // true se outro elemento está desenhado por cima de "el" (ex.: a tela de Definições sobre a lista de fluxos)
    function estaCoberto(doc, el) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return true;
        const topo = doc.elementFromPoint(r.left + Math.min(5, r.width / 2), r.top + r.height / 2);
        return !topo || !(topo === el || el.contains(topo) || topo.contains(el));
    }

    function atualizarBotaoFluxos() {
        if (!botaoFluxos) return;
        const quantidade = estadoFluxos.atuais.length;
        botaoFluxos.setText(`<i class="fa fa-bell"></i>${quantidade ? `<span class="dbtNumero">${quantidade}</span>` : ''}`);
        botaoFluxos.setTooltip(quantidade ?
            estadoFluxos.atuais.map(f => Ext.util.Format.htmlEncode(`${f.nome} (${f.quantidade})`)).join('<br>') :
            'Nenhum fluxo pendente');
        const el = botaoFluxos.getEl();
        // (o toggleClass do ExtJS 3 não aceita o segundo parâmetro, então adiciona/remove explicitamente)
        if (el) {
            if (estadoFluxos.novidade) el.addClass('dbt-novidade');
            else el.removeClass('dbt-novidade');
        }
    }

    function preencherMenuFluxos(menu) {
        estadoFluxos.novidade = false;
        atualizarBotaoFluxos();
        menu.removeAll();
        const itens = estadoFluxos.atuais.length ?
            estadoFluxos.atuais.map(f => ({
                text: Ext.util.Format.htmlEncode(`${f.nome} (${f.quantidade})`),
                handler: () => abrirFluxo(f.chave)
            })) :
            [{ text: 'Nenhum fluxo pendente', disabled: true }];
        menu.add(
            ...itens,
            '-',
            item('Mostrar a Caixa de Entrada', 'caixa', mostrarCaixaDeEntrada),
            item('Atualizar agora', 'reabrir', atualizarTelaInicial),
            item('Configurar notificação de fluxos...', 'sino', abrirConfigFluxos)
        );
    }

    // Aviso no canto da tela (e notificação do sistema, se o navegador estiver em segundo plano)
    function containerNotificacoes() {
        let container = document.getElementById('barraTarefasNotificacoes');
        if (!container) {
            container = document.createElement('div');
            container.id = 'barraTarefasNotificacoes';
            document.body.appendChild(container);
        }
        // Abaixo da barra do alto e também do título de uma janela maximizada, para não cobrir os botões
        // minimizar/maximizar/fechar dela (com o mouse em cima o aviso pausa e não sairia da frente)
        const barraDoAlto = oW5Portal.toolbar && oW5Portal.toolbar.getEl();
        const titulo = document.querySelector('.x-window .x-window-header');
        const alturaTitulo = titulo && titulo.offsetHeight ? titulo.offsetHeight : (temaEhVolks() ? 40 : 26);
        // + 40: deixa livre a faixa onde fica o botão "Aviso" das telas (8 px abaixo do título, ~24 px de altura)
        container.style.top = `${(barraDoAlto ? barraDoAlto.getBottom() : 0) + alturaTitulo + 40}px`;
        return container;
    }

    // Som de aviso de fluxos novos, gerado pelo navegador (sem arquivo de áudio). Cada som é uma lista de
    // notas: [frequência (Hz), início (s), duração (s), forma da onda, volume no pico (em 100%), frequência final].
    // Tudo passa por um limitador (compressor rápido), para os sons altos e o volume acima de 100% não distorcerem.
    // O navegador só deixa tocar som depois que o usuário clicou ou digitou alguma coisa na página
    // (vale também dentro das telas); no uso normal isso sempre já aconteceu quando chega um fluxo.
    const SONS_FLUXO = {
        duplo:     { nome: 'Dois toques (padrão)', notas: [[880, 0, 0.35, 'sine', 0.75], [1318.5, 0.16, 0.35, 'sine', 0.75]] },
        tres:      { nome: 'Três notas subindo', notas: [[1046.5, 0, 0.3, 'sine', 0.6], [1318.5, 0.12, 0.3, 'sine', 0.6], [1568, 0.24, 0.45, 'sine', 0.6]] },
        campainha: { nome: 'Campainha (ding-dong)', notas: [[784, 0, 0.7, 'triangle', 0.75], [622.3, 0.38, 0.9, 'triangle', 0.75]] },
        sino:      { nome: 'Sino', notas: [[660, 0, 1.5, 'sine', 0.66], [1320, 0, 1.0, 'sine', 0.3], [1993, 0, 0.6, 'sine', 0.18]] },
        suave:     { nome: 'Suave', notas: [[523.3, 0, 0.6, 'sine', 0.54], [659.3, 0.2, 0.8, 'sine', 0.45]] },
        gota:      { nome: 'Gota', notas: [[1400, 0, 0.22, 'sine', 0.84, 500]] },
        moeda:     { nome: 'Moeda', notas: [[987.8, 0, 0.09, 'square', 0.21], [1318.5, 0.08, 0.45, 'square', 0.21]] },
        alerta:    { nome: 'Alerta (três bipes)', notas: [[988, 0, 0.12, 'square', 0.21], [988, 0.18, 0.12, 'square', 0.21], [988, 0.36, 0.12, 'square', 0.21]] }
    };

    let contextoSom = null, saidaSom = null;
    function tocarSom(tipo = config.fluxos.somTipo, volumePorcento = config.fluxos.volume) {
        try {
            const Contexto = window.AudioContext || window.webkitAudioContext;
            if (!Contexto) return;
            const som = SONS_FLUXO[tipo] || SONS_FLUXO[PADRAO.fluxos.somTipo];
            const volume = Math.min(200, Math.max(0, Number(volumePorcento) || 0)) / 100;
            if (!volume) return;
            if (!contextoSom) {
                contextoSom = new Contexto();
                saidaSom = contextoSom.createDynamicsCompressor();
                saidaSom.threshold.value = -6;
                saidaSom.knee.value = 6;
                saidaSom.ratio.value = 20;
                saidaSom.attack.value = 0.002;
                saidaSom.release.value = 0.15;
                saidaSom.connect(contextoSom.destination);
            }
            const tocar = () => {
                const agora = contextoSom.currentTime;
                som.notas.forEach(([frequencia, atraso, duracao, onda, pico, frequenciaFinal]) => {
                    const t = agora + atraso;
                    const osc = contextoSom.createOscillator();
                    const ganho = contextoSom.createGain();
                    osc.type = onda;
                    osc.frequency.setValueAtTime(frequencia, t);
                    if (frequenciaFinal) osc.frequency.exponentialRampToValueAtTime(frequenciaFinal, t + duracao);
                    ganho.gain.setValueAtTime(0.0001, t);
                    ganho.gain.exponentialRampToValueAtTime(pico * volume, t + 0.015);
                    ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
                    osc.connect(ganho).connect(saidaSom);
                    osc.start(t);
                    osc.stop(t + duracao + 0.05);
                });
            };
            if (contextoSom.state === 'suspended') contextoSom.resume().then(tocar, () => {});
            else tocar();
        } catch (e) {
            console.warn(`[${NOME_SCRIPT}] Não foi possível tocar o som`, e);
        }
    }

    // itens: [{ texto, chave }]; clicar numa linha abre o fluxo na Caixa de Entrada
    function notificar(titulo, itens) {
        const opcoes = config.fluxos;
        const linhas = itens.map(i => i.texto);

        if (opcoes.notificacaoSistema && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
            try {
                const n = new Notification(`${NOME_EXIBICAO}: ${titulo}`, { body: linhas.join('\n'), tag: 'dealer-fluxo' });
                n.onclick = () => { window.focus(); n.close(); };
            } catch (e) { /* ignora */ }
        }

        const aviso = document.createElement('div');
        aviso.className = 'barraTarefasNotificacao';
        aviso.title = 'Clique para fechar';
        const tempo = elemento(document, 'span', { className: 'dbtTempo', title: 'Fecha sozinho em' });
        const corpo = elemento(document, 'div', { className: 'dbtLinhas' });
        aviso.append(
            elemento(document, 'div', { className: 'dbtCabecalho' },
                elemento(document, 'strong', {}, elemento(document, 'i', { className: 'fa fa-bell' }), ` ${titulo}`),
                tempo,
                elemento(document, 'span', { className: 'dbtFechar', title: 'Fechar' }, '\u2715')),
            corpo,
            opcoes.linksAviso === false ? null : elemento(document, 'div', { className: 'dbtAcoes' },
                elemento(document, 'a', { dataset: { acao: 'caixa' } }, 'Mostrar a Caixa de Entrada')));
        const MAX_LINHAS = 10;
        const visiveis = itens.length > MAX_LINHAS ?
            [...itens.slice(0, MAX_LINHAS - 1), { texto: `... e mais ${itens.length - MAX_LINHAS + 1} (veja no sino, no alto da tela)` }] : itens;
        visiveis.forEach(i => {
            const linha = document.createElement('div');
            const texto = document.createElement('span');
            texto.textContent = i.texto;
            if (i.chave && opcoes.linksAviso !== false) {
                texto.className = 'dbtLinhaFluxo';
                texto.dataset.chave = i.chave;
                texto.title = 'Abrir este fluxo na Caixa de Entrada';
            }
            linha.appendChild(texto);
            corpo.appendChild(linha);
        });
        containerNotificacoes().appendChild(aviso);

        // Contagem regressiva ao lado do X (parada enquanto o mouse está em cima, se configurado)
        let restante = Math.max(2, Number(opcoes.tempoNotificacao) || 8) * 1000;
        let inicio = 0;
        let pausado = false;
        const mostrarTempo = () => {
            const ms = pausado ? restante : restante - (Date.now() - inicio);
            const segundos = Math.max(0, Math.ceil(ms / 1000));
            tempo.replaceChildren(...(pausado ? [elemento(document, 'i', { className: 'fa fa-pause' }), ` ${segundos}s`] : [`${segundos}s`]));
            tempo.title = pausado ? 'Pausado com o mouse em cima' : 'Fecha sozinho em';
            if (!pausado && ms <= 0) fechar();
        };
        let relogio = null;
        const fechar = () => {
            clearInterval(relogio);
            aviso.classList.remove('visivel');
            setTimeout(() => aviso.remove(), 450);
        };
        const iniciar = () => {
            pausado = false;
            inicio = Date.now();
            mostrarTempo();
        };

        // Clique do meio em qualquer lugar (até em cima de um fluxo) só fecha
        aviso.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });  // sem a rolagem automática
        aviso.addEventListener('auxclick', (e) => {
            if (e.button !== 1) return;
            e.preventDefault();
            fechar();
        });
        // Clicar num fluxo abre o fluxo; clicar em qualquer outro lugar (ou no X) só fecha
        aviso.addEventListener('click', (e) => {
            const fluxo = e.target.closest('[data-chave]');
            if (e.target.dataset.acao === 'caixa') mostrarCaixaDeEntrada();
            else if (fluxo) abrirFluxo(fluxo.dataset.chave);
            fechar();
        });
        if (opcoes.pausarAoPassarMouse) {
            aviso.addEventListener('mouseenter', () => {
                if (pausado) return;
                restante -= Date.now() - inicio;
                pausado = true;
                mostrarTempo();
            });
            aviso.addEventListener('mouseleave', () => {
                if (restante > 0) iniciar(); else fechar();
            });
        }

        requestAnimationFrame(() => requestAnimationFrame(() => aviso.classList.add('visivel')));
        iniciar();
        relogio = setInterval(mostrarTempo, 250);
    }

