    // ---------------------------------------------------------------------------------------------
    // Avisos das telas: o GeneXus mostra mensagens (ex.: "Atenção!! ...") em vermelho no topo da tela, em
    // <span id="gxErrorViewer">, uma <div> por mensagem. Quem rolou a tela não vê. Aqui elas aparecem num
    // cartão no meio da tela por config.avisosTelaSegundos (o mouse em cima pausa); clicar nele ou o tempo
    // acabar faz o cartão "voar" para uma pílula "Aviso" no canto superior direito (o movimento já mostra onde
    // o aviso foi parar), que pisca; clicar nela mostra o aviso de novo. O cartão tem os botões "Copiar erro" e "Fechar".
    // Roda em cada tela (iframe), chamado por instrumentarIframe. As cores ficam direto nas propriedades
    // (sem variáveis CSS) para o Dealer/Tema conseguir traduzi-las para o tema dele.
    // ---------------------------------------------------------------------------------------------

    const CSS_AVISO_FLUTUANTE = `
/* a mensagem original, no topo da tela */
span.ErrorViewer>div{display:block!important;margin:4px 0!important;padding:6px 10px;border-radius:6px;
  background-color:#fbe9ea;border-left:3px solid #cf222e;color:#1f2328!important}
/* cartão no meio da tela: clicar fecha (vira a pílula) */
#dnf-aviso{position:fixed;left:50%;top:40%;z-index:2147483000;display:flex;gap:12px;align-items:flex-start;
  box-sizing:border-box;max-width:min(640px,90vw);padding:14px 14px 14px 18px;border-radius:10px;
  background-color:#ffffff;border:1px solid #e3b5b8;border-left:4px solid #cf222e;
  box-shadow:0 14px 40px rgba(0,0,0,.22);color:#1f2328;cursor:pointer;
  font:600 13px/1.45 "Segoe UI",system-ui,-apple-system,Roboto,sans-serif;
  pointer-events:none;opacity:0;transform:translate(-50%,-50%) translateY(10px);transition:opacity .35s,transform .35s}
#dnf-aviso.dnf-visivel{pointer-events:auto;opacity:.97;transform:translate(-50%,-50%)}
#dnf-aviso.dnf-voando{pointer-events:none;transition:opacity .45s ease-in,transform .45s cubic-bezier(.5,0,.75,0)}
#dnf-aviso svg{flex:none;width:22px;height:22px;margin-top:1px;color:#cf222e}
#dnf-aviso .dnf-msgs{flex:1 1 auto;min-width:0}
#dnf-aviso .dnf-msgs div+div{margin-top:6px}
#dnf-aviso .dnf-acoes{flex:none;display:flex;flex-direction:column;gap:6px;align-self:center;
  margin-left:6px;padding-left:12px;border-left:1px solid #eaeef2}
#dnf-aviso .dnf-acoes button{padding:3px 10px;border:1px solid #d0d7de;border-radius:4px;background-color:#f6f8fa;
  color:#1f2328;font:600 11px "Segoe UI",system-ui,-apple-system,Roboto,sans-serif;cursor:pointer;white-space:nowrap}
#dnf-aviso .dnf-acoes button:hover{background-color:#eaeef2}
/* pílula no canto (essa pega clique); right:22px para não cobrir a barra de rolagem */
#dnf-aviso-pilula{position:fixed;top:8px;right:22px;z-index:2147483000;display:flex;gap:6px;align-items:center;
  padding:4px 11px 4px 8px;border-radius:999px;background-color:#fbe9ea;
  border:1px solid #cf222e;color:#1f2328;cursor:pointer;white-space:nowrap;
  font:600 11px "Segoe UI",system-ui,-apple-system,Roboto,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.22);
  opacity:0;transform:translateY(-6px);transition:opacity .3s,transform .3s}
#dnf-aviso-pilula.dnf-visivel{opacity:1;transform:none}
#dnf-aviso-pilula.dnf-pulsar{animation:dnf-pulsar .9s ease-out 2}
#dnf-aviso-pilula:hover{filter:brightness(.97)}
#dnf-aviso-pilula svg{width:14px;height:14px;color:#cf222e}
@keyframes dnf-pulsar{0%{box-shadow:0 0 0 0 rgba(207,34,46,.55)}100%{box-shadow:0 0 0 12px rgba(207,34,46,0)}}
`;
    // Ícone de alerta (triângulo), criado direto no documento da tela
    function svgAviso(doc) {
        const NS = 'http://www.w3.org/2000/svg';
        const svg = doc.createElementNS(NS, 'svg');
        const atributos = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
                            'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
        for (const [k, v] of Object.entries(atributos)) svg.setAttribute(k, v);
        ['M12 3L2 20h20z', 'M12 10v4M12 17v.01'].forEach(d => {
            const caminho = doc.createElementNS(NS, 'path');
            caminho.setAttribute('d', d);
            svg.appendChild(caminho);
        });
        return svg;
    }
    const TEMPO_VOO_AVISO = 450;        // ms da animação do cartão indo para a pílula
    const telasComAviso = new Set();   // { doc, atualizar } de cada tela, para ligar/desligar pela configuração

    function atualizarAvisosTela() {
        telasComAviso.forEach(tela => {
            if (!tela.doc.defaultView) telasComAviso.delete(tela);   // tela fechada ou que navegou
            else tela.atualizar();
        });
    }

    // Copia texto a partir de uma tela (iframe); usa o jeito antigo se a API nova não estiver disponível
    function copiarTexto(doc, texto) {
        const win = doc.defaultView;
        const antigo = () => {
            const area = doc.createElement('textarea');
            area.value = texto;
            area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
            doc.body.appendChild(area);
            area.select();
            let ok = false;
            try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
            area.remove();
            return ok ? Promise.resolve() : Promise.reject(new Error('copy'));
        };
        try {
            if (win.navigator.clipboard && win.navigator.clipboard.writeText) {
                return win.navigator.clipboard.writeText(texto).catch(antigo);
            }
        } catch (e) { /* cai no jeito antigo */ }
        return antigo();
    }

    function instalarAvisoFlutuante(doc) {
        if (!doc || doc.__avisoFlutuante) return;   // marca o document: a window do iframe é reaproveitada
        doc.__avisoFlutuante = true;
        const win = doc.defaultView;
        let ultimo = '', msgsAtuais = [], timer = 0, timerVoo = 0, agenda = 0;
        let card = null, pilula = null, estilo = null;

        function mensagens() {
            const ev = doc.getElementById('gxErrorViewer');
            if (!ev) return [];
            let m = [...ev.children].map(d => d.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
            if (!m.length) {
                const texto = ev.textContent.replace(/\s+/g, ' ').trim();
                if (texto) m = [texto];
            }
            return m;
        }
        function tempoNoMeio() {
            const s = Number(config.avisosTelaSegundos);
            return (isFinite(s) && s > 0 ? s : PADRAO.avisosTelaSegundos) * 1000;
        }
        function limparTimers() {
            win.clearTimeout(timer);
            win.clearTimeout(timerVoo);
        }
        function remover() {
            limparTimers();
            if (card) card.remove();
            if (pilula) pilula.remove();
            ultimo = '';
        }
        function criarCard() {
            card = doc.createElement('div');
            card.id = 'dnf-aviso';
            card.setAttribute('role', 'alert');
            card.title = 'Clique para fechar';
            card.addEventListener('click', (e) => {
                if (e.target.closest('.dnf-acoes')) return;
                recolher(true);
            });
            card.addEventListener('mouseenter', () => win.clearTimeout(timer));     // lendo: não some
            card.addEventListener('mouseleave', () => {
                if (!card.classList.contains('dnf-visivel')) return;
                win.clearTimeout(timer);
                timer = win.setTimeout(() => recolher(true), tempoNoMeio());
            });
        }
        function mostrar(forcar) {
            if (!doc.body) return;
            if (!config.avisosTela) { remover(); return; }
            const msgs = mensagens(), chave = msgs.join('\n');
            if (!chave) { remover(); return; }
            if (chave === ultimo && !forcar) return;
            ultimo = chave;
            msgsAtuais = msgs;
            limparTimers();
            if (!card) criarCard();
            card.replaceChildren(svgAviso(doc));
            const lista = doc.createElement('div');
            lista.className = 'dnf-msgs';
            msgs.forEach(texto => {
                const d = doc.createElement('div');
                d.textContent = texto;
                lista.appendChild(d);
            });
            const acoes = doc.createElement('div');
            acoes.className = 'dnf-acoes';
            const copiar = doc.createElement('button');
            copiar.type = 'button';
            copiar.className = 'dnf-copiar';
            const rotuloCopiar = msgs.length > 1 ? 'Copiar erros' : 'Copiar erro';
            copiar.textContent = rotuloCopiar;
            copiar.title = 'Copiar o texto para colar num chamado, e-mail, etc.';
            copiar.addEventListener('click', (e) => {
                e.stopPropagation();
                copiarTexto(doc, msgsAtuais.join('\n')).then(
                    () => { copiar.textContent = 'Copiado!'; },
                    () => { copiar.textContent = 'Não consegui copiar'; });
                win.setTimeout(() => { copiar.textContent = rotuloCopiar; }, 1800);
            });
            const fechar = doc.createElement('button');
            fechar.type = 'button';
            fechar.className = 'dnf-fechar';
            fechar.textContent = 'Fechar';
            fechar.title = 'Fechar (o aviso continua no botão "Aviso", no canto da tela)';
            fechar.addEventListener('click', (e) => {
                e.stopPropagation();
                recolher(true);
            });
            acoes.append(copiar, fechar);
            card.append(lista, acoes);
            if (card.parentNode !== doc.body) doc.body.appendChild(card);
            if (pilula) pilula.classList.remove('dnf-visivel', 'dnf-pulsar');
            card.classList.remove('dnf-visivel', 'dnf-voando');
            card.style.transform = '';
            card.style.opacity = '';
            void card.offsetWidth;                 // reinicia a transição
            card.classList.add('dnf-visivel');
            timer = win.setTimeout(() => recolher(true), tempoNoMeio());
        }
        function prepararPilula(n) {
            if (!pilula) {
                pilula = doc.createElement('div');
                pilula.id = 'dnf-aviso-pilula';
                pilula.title = 'Mostrar o aviso de novo';
                pilula.addEventListener('click', () => {
                    const ev = doc.getElementById('gxErrorViewer');
                    if (ev) ev.scrollIntoView({ block: 'center' });
                    mostrar(true);
                });
            }
            pilula.replaceChildren(svgAviso(doc));
            const rotulo = doc.createElement('span');
            rotulo.textContent = n > 1 ? `${n} avisos` : 'Aviso';
            pilula.appendChild(rotulo);
            if (pilula.parentNode !== doc.body) doc.body.appendChild(pilula);
        }
        // O cartão encolhe indo até a pílula; depois a pílula aparece e pisca
        function recolher(animar) {
            if (!card || !card.classList.contains('dnf-visivel')) return;
            limparTimers();
            prepararPilula(msgsAtuais.length);
            const exibirPilula = () => {
                card.classList.remove('dnf-visivel', 'dnf-voando');
                card.style.transform = '';
                card.style.opacity = '';
                pilula.classList.remove('dnf-pulsar');
                void pilula.offsetWidth;
                pilula.classList.add('dnf-visivel', 'dnf-pulsar');
            };
            if (!animar) { exibirPilula(); return; }
            const de = card.getBoundingClientRect(), para = pilula.getBoundingClientRect();
            const dx = (para.left + para.width / 2) - (de.left + de.width / 2);
            const dy = (para.top + para.height / 2) - (de.top + de.height / 2);
            card.classList.add('dnf-voando');
            card.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.08)`;
            card.style.opacity = '0';
            timerVoo = win.setTimeout(exibirPilula, TEMPO_VOO_AVISO);
        }
        function agendar() {                       // várias mutações seguidas -> uma checagem só
            if (agenda) return;
            agenda = win.setTimeout(() => { agenda = 0; mostrar(false); }, 120);
        }

        const tela = {
            doc,
            atualizar() {
                if (estilo) estilo.disabled = !config.avisosTela;
                if (!config.avisosTela) remover();
                else mostrar(false);
            }
        };
        telasComAviso.add(tela);

        // Observa só mudanças dentro do #gxErrorViewer (ele pode ser recriado, então observa o body)
        const iniciar = () => {
            estilo = doc.createElement('style');
            estilo.id = 'dnf-aviso-css';
            estilo.textContent = CSS_AVISO_FLUTUANTE;
            (doc.head || doc.documentElement).appendChild(estilo);
            estilo.disabled = !config.avisosTela;
            new win.MutationObserver(registros => {
                for (const r of registros) {
                    const alvo = r.target.nodeType === 1 ? r.target : r.target.parentElement;
                    if (alvo && (alvo.id === 'gxErrorViewer' || alvo.closest('#gxErrorViewer'))) { agendar(); return; }
                    for (const n of r.addedNodes) {
                        if (n.nodeType === 1 && (n.id === 'gxErrorViewer' || (n.querySelector && n.querySelector('#gxErrorViewer')))) {
                            agendar();
                            return;
                        }
                    }
                }
            }).observe(doc.body, { childList: true, subtree: true, characterData: true });
            agendar();                             // mensagem que já veio no carregamento da tela
        };
        if (doc.body) iniciar();
        else doc.addEventListener('DOMContentLoaded', iniciar);
    }

