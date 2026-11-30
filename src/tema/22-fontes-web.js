    // ---- carregador das fontes da web: um só, na janela principal, para todas as telas ----
    // Baixa o CSS do provedor (Bunny Fonts; se falhar, Google Fonts), pega só os arquivos dos subconjuntos
    // latin/latin-ext e guarda os .woff2 no Cache Storage. O CSS é conferido de novo a cada 7 dias: se o
    // provedor trocou os arquivos (URL nova), baixa os novos e apaga os velhos; senão usa o que está guardado.
    // Sem internet, usa o que estiver guardado mesmo que velho.
    function criarCarregadorFontes() {
        let w = window;
        try { if (window.top.document) w = window.top; } catch (e) { /* outra origem */ }
        if (w.__dealerTemaFontes) return w.__dealerTemaFontes;
        const NOME_CACHE = 'dealer-tema-fontes', CHAVE_META = 'DealerTema.fontes', REVALIDAR = 7 * 864e5;
        const emCurso = new Map();
        const lerMeta = () => { try { return JSON.parse(w.localStorage.getItem(CHAVE_META) || '{}') || {}; } catch (e) { return {}; } };
        const gravarMeta = m => { try { w.localStorage.setItem(CHAVE_META, JSON.stringify(m)); } catch (e) { /* cheio */ } };
        const abrirCache = async () => { try { return w.caches ? await w.caches.open(NOME_CACHE) : null; } catch (e) { return null; } };
        function lerCssFontes(css) {
            const arquivos = [];
            const re = /\/\*\s*([a-z0-9-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/gi;
            let m;
            while ((m = re.exec(css))) {
                if (m[1] !== 'latin' && m[1] !== 'latin-ext') continue;
                const b = m[2];
                const url = (/url\(\s*['"]?([^'")]+\.woff2)['"]?\s*\)/i.exec(b) || [])[1];
                if (!url) continue;
                arquivos.push({
                    url,
                    estilo: ((/font-style\s*:\s*([^;]+)/i.exec(b) || [])[1] || 'normal').trim(),
                    peso: ((/font-weight\s*:\s*([^;]+)/i.exec(b) || [])[1] || '400').trim(),
                    faixa: ((/unicode-range\s*:\s*([^;]+)/i.exec(b) || [])[1] || '').trim(),
                });
            }
            return arquivos;
        }
        async function listarArquivos(f) {
            const urls = [`https://fonts.bunny.net/css?family=${f.bunny}&display=swap`, `https://fonts.googleapis.com/css2?family=${f.google}&display=swap`];
            let ultimoErro = null;
            for (const u of urls) {
                try {
                    const r = await w.fetch(u, { cache: 'no-cache', credentials: 'omit' });
                    if (!r.ok) throw new Error(u + ' ' + r.status);
                    const lista = lerCssFontes(await r.text());
                    if (lista.length) return lista;
                    throw new Error(u + ': nenhum arquivo');
                } catch (e) { ultimoErro = e; }
            }
            throw ultimoErro;
        }
        async function doCache(cache, lista) {
            if (!cache || !lista) return null;
            const out = [];
            for (const a of lista) {
                const r = await cache.match(a.url);
                if (!r) return null;
                out.push(Object.assign({}, a, { dados: await r.arrayBuffer() }));
            }
            return out;
        }
        async function baixar(id) {
            const f = FONTES[id];
            const cache = await abrirCache();
            const meta = lerMeta();
            const m = meta[id];
            if (m && Date.now() - m.quando < REVALIDAR) {
                const r = await doCache(cache, m.arquivos);
                if (r) return r;
            }
            try {
                const lista = await listarArquivos(f);
                const out = [];
                for (const a of lista) {
                    let resp = cache ? await cache.match(a.url) : null;
                    if (!resp) {
                        const rede = await w.fetch(a.url, { mode: 'cors', credentials: 'omit' });
                        if (!rede.ok) throw new Error(a.url + ' ' + rede.status);
                        if (cache) { try { await cache.put(a.url, rede.clone()); } catch (e) { /* cota */ } }
                        resp = rede;
                    }
                    out.push(Object.assign({}, a, { dados: await resp.arrayBuffer() }));
                }
                const nova = lerMeta();
                nova[id] = { quando: Date.now(), arquivos: lista };
                gravarMeta(nova);
                if (cache) {                                       // apaga arquivos que nenhuma fonte usa mais
                    const usados = new Set();
                    Object.values(nova).forEach(x => (x.arquivos || []).forEach(a => usados.add(a.url)));
                    for (const req of await cache.keys()) if (!usados.has(req.url)) cache.delete(req);
                }
                return out;
            } catch (e) {
                const r = await doCache(cache, m && m.arquivos);      // sem rede: o que estiver guardado
                if (r) return r;
                throw e;
            }
        }
        const api = {
            obter(id) {
                if (!FONTES[id] || FONTES[id].tipo !== 'web') return Promise.reject(new Error('fonte desconhecida: ' + id));
                if (!emCurso.has(id)) emCurso.set(id, baixar(id).catch(e => { emCurso.delete(id); throw e; }));
                return emCurso.get(id);
            },
            // apaga os arquivos guardados (a próxima vez baixa de novo)
            async limpar() { try { if (w.caches) await w.caches.delete(NOME_CACHE); } catch (e) { /* nada */ } try { w.localStorage.removeItem(CHAVE_META); } catch (e) { /* nada */ } emCurso.clear(); },
        };
        w.__dealerTemaFontes = api;
        return api;
    }
    // fonte instalada no computador? compara a largura de um texto com a fonte e sem ela
    function fonteInstalada(nome) {
        try {
            const cx = doc.createElement('canvas').getContext('2d');
            const t = 'mmmmmmmmmmlli1WQ@#ãçÉ';
            return ['monospace', 'serif', 'sans-serif'].some(b => {
                cx.font = `72px ${b}`; const w0 = cx.measureText(t).width;
                cx.font = `72px "${nome}",${b}`; return cx.measureText(t).width !== w0;
            });
        } catch (e) { return true; }
    }

