    // ------------------------------------------------------------------------------------------------
    // API para quem embute o motor (Dealer/Fluxo): window.DealerTema, só na janela principal.
    // O Dealer/Tema não desenha nenhuma interface própria; o Dealer/Fluxo mostra as opções na
    // engrenagem dele usando esta API. Detalhes no AGENTS.md (raiz do repositório).
    // ------------------------------------------------------------------------------------------------
    function avisarFrames(w) {
        for (let i = 0; i < w.frames.length; i++) {
            try { const f = w.frames[i]; if (f.__dealerTema) f.__dealerTema.aplicar(); avisarFrames(f); } catch (e) { /* outra origem */ }
        }
    }
    // cada documento (top e iframes) registra o seu "aplicar" para ser avisado na hora
    window.__dealerTema = { aplicar, versao: VERSAO, debug: () => ({ trad: !!trad, ms: Math.round(tempoLigar) }) };

    if (window.top === window) {
        const ouvintes = new Set();
        // a lista só tem imagens ainda sem ícone nesta versão: podada ao carregar e filtrada a cada leitura
        const lerSemIcone = () => {
            let l; try { l = JSON.parse(localStorage.getItem(CHAVE_SEM_ICONE) || '{}') || {}; } catch (e) { return {}; }
            if (podarSemIcone(l)) try { localStorage.setItem(CHAVE_SEM_ICONE, JSON.stringify(l)); } catch (e) { /* sem storage */ }
            return l;
        };
        lerSemIcone();
        const avisarOuvintes = () => { const c = lerConfig(); ouvintes.forEach(fn => { try { fn(c); } catch (e) { console.warn('[Dealer/Tema] ouvinte', e); } }); };
        window.addEventListener('storage', ev => { if (ev.key === CHAVE) avisarOuvintes(); });
        window.DealerTema = Object.freeze({
            versao: VERSAO,
            // [{ id, nome, escuro }] na ordem para mostrar (escuros, depois claros)
            esquemas: () => Object.keys(ESQUEMAS).map(id => ({ id, nome: ESQUEMAS[id].nome, escuro: !!ESQUEMAS[id].escuro, especial: !!ESQUEMAS[id].especial })),
            // { tema: 'off' | 'auto' | id, claro: id, escuro: id, imagens: bool, debug: bool, ocultos: bool,
            //   fonte: 'original' | id de fontes(), tamanho: % do original (80–150) }
            config: () => Object.assign({}, lerConfig()),
            // fontes para a lista: [{ id, nome, tipo: 'original'|'sistema'|'web' }]. As do sistema só aparecem
            // se estiverem instaladas; as da web são baixadas na primeira vez e ficam guardadas no navegador.
            fontes: () => [{ id: 'original', nome: 'Original do site', tipo: 'original' }].concat(
                Object.keys(FONTES).filter(id => FONTES[id].tipo !== 'sistema' || !FONTES[id].local || fonteInstalada(FONTES[id].local))
                    .map(id => ({ id, nome: FONTES[id].nome, tipo: FONTES[id].tipo }))),
            // tamanho das fontes em % do original (o site usa vários tamanhos; todos mudam na mesma proporção)
            tamanhos: () => ({ min: TAMANHO_MIN, max: TAMANHO_MAX, sugeridos: [90, 100, 110, 120, 130] }),
            // apaga as fontes baixadas guardadas no navegador
            limparFontes: () => criarCarregadorFontes().limpar(),
            // cores de um esquema, para desenhar amostras: { fundo, superficie, elevado, borda, apagado, texto,
            // vermelho, laranja, amarelo, verde, ciano, azul (destaque), magenta } (cópia), ou null se não existe
            paleta: (id) => {
                const e = ESQUEMAS[id];
                if (!e) return null;
                const p = {};
                for (const k of ['fundo', 'superficie', 'elevado', 'borda', 'apagado', 'texto', 'vermelho', 'laranja', 'amarelo', 'verde', 'ciano', 'azul', 'magenta']) p[k] = e[k];
                return p;
            },
            // id do esquema em uso agora (resolve 'auto'), ou null se o tema está desligado
            esquemaAtivo: () => esquemaAtivo(lerConfig()),
            // grava e aplica em todas as janelas/iframes. Escolher um esquema em `tema` também o guarda
            // como o claro/escuro preferido do modo automático.
            definir: (parcial) => {
                const c = Object.assign(lerConfig(), parcial || {});
                if (ESQUEMAS[c.tema]) { if (ESQUEMAS[c.tema].escuro) c.escuro = c.tema; else c.claro = c.tema; }
                if (!ESQUEMAS[c.claro] || ESQUEMAS[c.claro].escuro) c.claro = PADRAO.claro;
                if (!ESQUEMAS[c.escuro] || !ESQUEMAS[c.escuro].escuro) c.escuro = PADRAO.escuro;
                if (c.tema !== 'off' && c.tema !== 'auto' && !ESQUEMAS[c.tema]) c.tema = 'off';
                salvarConfig(c);
                const final = lerConfig();                      // fonte/tamanho já corrigidos
                salvarConfig(final);
                aplicar();
                avisarFrames(window);
                avisarOuvintes();
                return Object.assign({}, final);
            },
            // chamado com a config nova sempre que ela muda (aqui ou em outra aba); devolve "desinscrever"
            aoMudar: (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); },
            // imagens vistas sem ícone: [{ arquivo, dica, tela, situacao }] (para o usuário copiar e mandar)
            semIcone: () => { const l = lerSemIcone(); return Object.keys(l).sort().map(k => ({ arquivo: l[k][0], dica: l[k][1], tela: l[k][2], situacao: l[k][3] })); },
            semIconeTexto: () => { const l = lerSemIcone(); return Object.keys(l).sort().map(k => l[k].join(' | ')).join('\n'); },
            // true se a imagem (src ou nome do arquivo, ex. 'btnFoo.png') ainda não tem ícone próprio nesta versão
            aindaSemIcone: nome => aindaSemIcone(nome),
            limparSemIcone: () => { try { localStorage.removeItem(CHAVE_SEM_ICONE); } catch (e) { /* sem storage */ } },
        });
    }

