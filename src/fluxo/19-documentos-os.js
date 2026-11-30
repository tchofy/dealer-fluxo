    // ---------------------------------------------------------------------------------------------
    // Documentos da OS em janelas. Na impressão da OS (wp_osimpressao.aspx: Oficina > Ordem de Serviço >
    // alterar > Imprimir), com documentos marcados (termos, comprovantes), o DealerNet abre a OS numa janela,
    // recarrega a tela e mostra "Download Documento(s)" (evento E'BAIXARDOC'.), que baixa um ZIP (2 ou mais
    // documentos; ZIP64, nomes em CP850) ou o PDF (1 documento). Aqui: quando o link aparece depois de Imprimir,
    // ele é disparado sozinho e, em vez de baixar, o arquivo é lido, o ZIP é aberto no navegador e cada PDF vai para
    // uma janela do portal, pronta para imprimir (clicar no link depois faz o mesmo). O servidor só entrega o
    // arquivo uma vez. Se algo falhar, cai no download normal. Ligar/desligar: config.documentosOSJanelas (aba
    // Janelas e telas, ou a caixa que aparece embaixo da lista de documentos da própria tela).
    // As chaves e o id da caixa são os mesmos do userscript avulso "termos-os.user.js": com os dois instalados,
    // só um age.
    // ---------------------------------------------------------------------------------------------
    const MARCA_DOCUMENTOS_OS = 'dnfDocumentosOS';     // sessionStorage: acabou de mandar imprimir com documentos
    const VALIDADE_MARCA_DOCUMENTOS = 2 * 60 * 1000;
    const EVENTO_BAIXAR_DOCUMENTOS = "E'BAIXARDOC'.";
    const CP850 = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´\u00ad±‗¾¶§÷¸°¨·¹³²■\u00a0';

    function textoCp850(bytes) {
        let s = '';
        for (const b of bytes) s += b < 128 ? String.fromCharCode(b) : CP850[b - 128];
        return s;
    }

    async function descomprimirDeflate(bytes) {
        const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Uint8Array(await new Response(fluxo).arrayBuffer());
    }

    // Leitor de ZIP simples (guardado ou deflate), com ZIP64 (campos 0xFFFFFFFF + campo extra 0x0001)
    async function lerZip(buffer) {
        const v = new DataView(buffer), u8 = new Uint8Array(buffer);
        let fim = -1;
        for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 22 - 65535); i--) {
            if (v.getUint32(i, true) === 0x06054b50) { fim = i; break; }
        }
        if (fim < 0) throw new Error('ZIP inválido (fim do diretório não encontrado)');
        const total = v.getUint16(fim + 10, true);
        let p = v.getUint32(fim + 16, true);
        const arquivos = [];
        for (let k = 0; k < total; k++) {
            if (v.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP inválido (diretório)');
            const flags = v.getUint16(p + 8, true), metodo = v.getUint16(p + 10, true);
            let tamanho = v.getUint32(p + 20, true), original = v.getUint32(p + 24, true);
            const tamNome = v.getUint16(p + 28, true), tamExtra = v.getUint16(p + 30, true), tamComentario = v.getUint16(p + 32, true);
            let local = v.getUint32(p + 42, true);
            if (tamanho === 0xFFFFFFFF || original === 0xFFFFFFFF || local === 0xFFFFFFFF) {
                for (let e = p + 46 + tamNome; e + 4 <= p + 46 + tamNome + tamExtra;) {
                    const id = v.getUint16(e, true), tam = v.getUint16(e + 2, true);
                    if (id === 0x0001) {
                        let q = e + 4;
                        const ler64 = () => { const n = Number(v.getBigUint64(q, true)); q += 8; return n; };
                        if (original === 0xFFFFFFFF) original = ler64();
                        if (tamanho === 0xFFFFFFFF) tamanho = ler64();
                        if (local === 0xFFFFFFFF) local = ler64();
                        break;
                    }
                    e += 4 + tam;
                }
            }
            const bytesNome = u8.subarray(p + 46, p + 46 + tamNome);
            const nome = (flags & 0x800) ? new TextDecoder('utf-8').decode(bytesNome) : textoCp850(bytesNome);
            p += 46 + tamNome + tamExtra + tamComentario;
            if (nome.endsWith('/')) continue;
            const inicio = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
            const dados = u8.subarray(inicio, inicio + tamanho);
            if (metodo === 0) arquivos.push({ nome, dados });
            else if (metodo === 8) arquivos.push({ nome, dados: await descomprimirDeflate(dados) });
            else throw new Error(`ZIP com compressão não suportada (${metodo}) em ${nome}`);
        }
        return arquivos;
    }

    // Janela do portal mostrando um PDF (blob desta página: vale enquanto o portal estiver aberto). O portal só
    // carrega endereços dele (tudo passa pelo redirect.asp), então a janela abre num endereço único qualquer e o
    // quadro dela passa a mostrar o blob. A janela guarda o documento para Duplicar e Reabrir.
    let contadorDocumentos = 0;
    function abrirJanelaDocumento(titulo, url, deslocamento = 0) {
        const antes = new Set(oW5Portal.windows.map(w => w.id));
        oW5Portal.createWindow({ windows: [{
            title: titulo,
            url: `about:blank#documento-os-${Date.now()}-${++contadorDocumentos}`,
            width: 800, height: 500, maximized: false
        }] });
        const janela = oW5Portal.windows.find(w => !antes.has(w.id));
        if (!janela) { window.open(url, '_blank'); return null; }
        janela.__dnfDocumento = { url, titulo };
        // O quadro só aparece depois que o portal busca o redirect.asp no servidor (autoLoad da janela), o que pode levar
        // vários segundos com o servidor lento; e a página de redirecionamento ainda pode trocar o endereço dele depois.
        // Então: espera o quadro por até um minuto e aponta de novo para o PDF até ele ficar 2 s sem ser trocado.
        const inicio = Date.now();
        let estavel = 0;
        const apontar = () => {
            if (janela.isDestroyed || !janela.el) return;
            const quadro = janela.el.dom.querySelector('iframe');
            if (quadro) {
                if (quadro.getAttribute('src') !== url) { quadro.src = url; estavel = 0; }
                else if (++estavel >= 10) return;
            }
            if (Date.now() - inicio < 60000) setTimeout(apontar, 200);
        };
        apontar();
        if (deslocamento) {
            try {                                  // em cascata, para não ficarem uma em cima da outra
                const [x, y] = janela.getPosition();
                janela.setPosition(x + 28 * deslocamento, y + 28 * deslocamento);
            } catch (e) { /* posição é só conforto */ }
        }
        return janela;
    }

    // "aprc_download.aspx?C:\...\ARQUIVO.ZIP,ARQUIVO.ZIP,zip" -> { nome, tipo }
    function infoDownloadOS(url) {
        const partes = (url.split('?')[1] || '').split(',');
        const decod = (s) => { try { return decodeURIComponent((s || '').replace(/\+/g, ' ')); } catch (e) { return s || ''; } };
        return { nome: decod(partes[partes.length - 2]), tipo: decod(partes[partes.length - 1]).toLowerCase() };
    }

    async function abrirDocumentosOS(win, doc, url) {
        const resposta = await fetch(new URL(url, win.location.href).href, { credentials: 'same-origin' });
        if (!resposta.ok) throw new Error(`download respondeu ${resposta.status}`);
        const buffer = await resposta.arrayBuffer();
        const inicio = new Uint8Array(buffer, 0, 4);
        let documentos;
        if (inicio[0] === 0x50 && inicio[1] === 0x4b) {
            documentos = (await lerZip(buffer)).filter(a => /\.pdf$/i.test(a.nome));
        } else if (String.fromCharCode(...inicio) === '%PDF') {
            documentos = [{ nome: infoDownloadOS(url).nome, dados: new Uint8Array(buffer) }];
        } else {
            throw new Error('o arquivo não é ZIP nem PDF');
        }
        if (!documentos.length) throw new Error('nenhum PDF no arquivo');
        // Na ordem da lista de documentos da tela; título "<documento> - OS <número>"
        const linhas = [...doc.querySelectorAll('input[type=checkbox][name^="vSEL_"]')]
            .map(c => (c.closest('tr') ? c.closest('tr').innerText : '').replace(/\s+/g, ' ').trim().toUpperCase());
        const posicao = (nome) => { const i = linhas.findIndex(l => l.includes(nome.toUpperCase())); return i < 0 ? 999 : i; };
        documentos.forEach(d => { d.titulo = d.nome.replace(/^.*[\\/]/, '').replace(/\.pdf$/i, '').trim(); });
        documentos.sort((a, b) => posicao(a.titulo) - posicao(b.titulo));
        const campoOS = doc.getElementById('vOS_NUMEROPRINT');
        const os = (campoOS && campoOS.value ? campoOS.value.trim() : '') ||
                   (((doc.title || '') + ' ' + doc.body.innerText).match(/Impress[aã]o da OS\s+(\d+)/i) || [])[1] || '';
        documentos.forEach((d, i) => {
            const blob = URL.createObjectURL(new Blob([d.dados], { type: 'application/pdf' }));
            abrirJanelaDocumento(os ? `${d.titulo} - OS ${os}` : d.titulo, blob, i);
        });
        return documentos.length;
    }

    function avisoDocumentosOS(doc, texto, duracao) {
        let caixa = doc.getElementById('dnfDocumentosOSAviso');
        if (!caixa) {
            caixa = elemento(doc, 'div', { id: 'dnfDocumentosOSAviso' });
            caixa.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:2147483000;padding:8px 12px;' +
                'background-color:#1f2328;color:#ffffff;border-radius:6px;font:12px Tahoma,Arial,sans-serif;' +
                'box-shadow:0 4px 14px rgba(0,0,0,.3)';
            doc.body.appendChild(caixa);
        }
        caixa.textContent = texto;
        caixa.style.display = '';
        clearTimeout(caixa.__timer);
        if (duracao) caixa.__timer = setTimeout(() => { caixa.style.display = 'none'; }, duracao);
    }

    // Corrida do portal: Imprimir faz a tela de impressão se recarregar e, ao mesmo tempo, abre a janela do PDF da
    // OS (aprc_oficinahtml.aspx). A recarga passa por notauthorizedscreen.aspx, que manda a tela para o último
    // endereço que o servidor registrou na sessão: se o pedido da janela do PDF chegar antes, a tela de impressão
    // vira o PDF e o link "Download Documento(s)" se perde. Sem a extensão a recarga costuma ganhar; com ela, nem
    // sempre. Então, logo depois de Imprimir, a janela do PDF espera a tela de impressão terminar de recarregar
    // (no máximo ESPERA_JANELA_IMPRESSAO).
    const ESPERA_JANELA_IMPRESSAO = 8000;
    let impressaoOS = null;                   // { fila: [abrir...] } enquanto a tela de impressão recarrega

    function envolverCreateWindowOS() {
        if (oW5Portal.createWindow.__documentosOS) return;
        const original = oW5Portal.createWindow;
        const novo = function (source) {
            const w = source && source.windows && source.windows[0];
            if (impressaoOS && w && /aprc_oficinahtml\.aspx/i.test(w.url || '')) {
                const self = this, args = arguments;
                impressaoOS.fila.push(() => original.apply(self, args));
                return undefined;
            }
            return original.apply(this, arguments);
        };
        novo.__documentosOS = true;
        oW5Portal.createWindow = novo;
    }

    function liberarJanelasImpressaoOS() {
        if (!impressaoOS) return;
        const { fila, timer } = impressaoOS;
        impressaoOS = null;
        clearTimeout(timer);
        fila.forEach(abrir => { try { abrir(); } catch (e) { console.warn(`[${NOME_SCRIPT}] Impressão da OS`, e); } });
    }

    // Chamado por instrumentarIframe em cada carga de wp_osimpressao.aspx
    function instalarDocumentosOS(win, doc) {
        if (!/wp_osimpressao\.aspx/i.test(win.location.pathname) || doc.__documentosOS) return;
        doc.__documentosOS = true;
        envolverCreateWindowOS();
        if (impressaoOS) setTimeout(liberarJanelasImpressaoOS, 300);     // recarregou depois de Imprimir
        let tentativas = 0;
        const preparar = () => {
            const gx = win.gx;
            if (!gx || !gx.http || typeof gx.http.redirect !== 'function' || !doc.body) {
                if (++tentativas < 40) setTimeout(preparar, 250);
                return;
            }
            // 1. O fim do link (gx.http.redirect para aprc_download.aspx): abre as janelas em vez de baixar
            if (!gx.http.redirect.__documentosOS) {
                const original = gx.http.redirect;
                const novo = function (url) {
                    const info = config.documentosOSJanelas && typeof url === 'string' && /aprc_download\.aspx\?/i.test(url) ? infoDownloadOS(url) : null;
                    if (!info || (info.tipo !== 'zip' && info.tipo !== 'pdf')) return original.apply(this, arguments);
                    const self = this, args = arguments;
                    const liberar = () => {
                        try { if (gx.evt && gx.evt.setProcessing) gx.evt.setProcessing(false); } catch (e) { /* nada */ }
                        try { if (gx.ajax && gx.ajax.enableForm) gx.ajax.enableForm(); } catch (e) { /* nada */ }
                    };
                    avisoDocumentosOS(doc, 'Abrindo os documentos...');
                    abrirDocumentosOS(win, doc, url).then((n) => {
                        liberar();
                        avisoDocumentosOS(doc, n === 1 ? 'Documento aberto numa janela.' : `${n} documentos abertos, um em cada janela.`, 3000);
                    }, (erro) => {
                        console.warn(`[${NOME_SCRIPT}] Documentos da OS: não consegui abrir; baixando como antes`, erro);
                        liberar();
                        avisoDocumentosOS(doc, 'Não consegui abrir os documentos; baixando o arquivo.', 4000);
                        original.apply(self, args);
                    });
                };
                novo.__documentosOS = true;
                gx.http.redirect = novo;
            }
            // 2. Caixa de ligar/desligar embaixo da lista de documentos (muda a mesma configuração da aba Janelas e telas)
            const marcador = doc.querySelector('input[type=checkbox][name^="vSEL_"]');
            const grade = doc.getElementById('GriddocContainerDiv') || (marcador && marcador.closest('table'));
            if (grade && grade.parentNode && !doc.getElementById('dnfDocumentosOSOpcao')) {
                const caixa = elemento(doc, 'input', { type: 'checkbox', checked: !!config.documentosOSJanelas });
                caixa.style.verticalAlign = '-2px';
                caixa.addEventListener('change', () => {
                    const novo = copiar(config);
                    novo.documentosOSJanelas = caixa.checked;
                    salvarConfig(novo);
                });
                const linha = elemento(doc, 'div', { id: 'dnfDocumentosOSOpcao' },
                    elemento(doc, 'label', { title: `${NOME_EXIBICAO}: ao imprimir com documentos marcados, abre cada documento numa ` +
                        'janela, pronto para imprimir, em vez de baixar um ZIP. Também em Configurações > Janelas e telas.' },
                        caixa, ' Abrir os documentos em janelas (em vez de baixar)'));
                linha.style.cssText = 'margin:6px 0;font:12px Tahoma,Arial,sans-serif;cursor:pointer';
                grade.parentNode.insertBefore(linha, grade.nextSibling);
            }
            // 3. Logo depois de Imprimir com documentos marcados: dispara o link quando ele aparecer
            let quando = 0;
            try { quando = Number(sessionStorage.getItem(MARCA_DOCUMENTOS_OS)) || 0; } catch (e) { /* sem sessionStorage */ }
            if (config.documentosOSJanelas && quando && Date.now() - quando < VALIDADE_MARCA_DOCUMENTOS) {
                let vezes = 0;
                const tentar = () => {
                    const link = [...doc.querySelectorAll('a[href*="BAIXARDOC"]')].find(a => a.offsetParent);
                    if (link && gx.evt) {
                        try { sessionStorage.removeItem(MARCA_DOCUMENTOS_OS); } catch (e) { /* nada */ }
                        gx.evt.execEvt(EVENTO_BAIXAR_DOCUMENTOS, link);
                        return;
                    }
                    if (++vezes < 40) setTimeout(tentar, 250);
                };
                setTimeout(tentar, 300);
            }
        };
        // Imprimir: segura a janela do PDF até a tela recarregar; com algum documento marcado, lembra de abrir os
        // documentos (a tela recarrega antes do link aparecer)
        doc.addEventListener('click', (e) => {
            if (!e.target.closest || !e.target.closest('#IMGCONFIRMA')) return;
            if (!impressaoOS) impressaoOS = { fila: [], timer: setTimeout(liberarJanelasImpressaoOS, ESPERA_JANELA_IMPRESSAO) };
            if (!config.documentosOSJanelas) return;
            const algum = [...doc.querySelectorAll('input[type=checkbox][name^="vSEL_"]')].some(c => c.checked);
            try {
                if (algum) sessionStorage.setItem(MARCA_DOCUMENTOS_OS, String(Date.now()));
                else sessionStorage.removeItem(MARCA_DOCUMENTOS_OS);
            } catch (err) { /* nada */ }
        }, true);
        preparar();
    }

