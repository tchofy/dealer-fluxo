    // ---------------------------------------------------------------------------------------------
    // Tema de cores (Dealer/Tema): o motor é uma biblioteca separada (window.DealerTema, carregada antes deste
    // script); aqui fica só a aba "Tema" das configurações. Em alfa: desligado por padrão ("Original").
    // A escolha fica no localStorage do site (chave DealerTema.config), gravada pelo próprio motor.
    // ---------------------------------------------------------------------------------------------

    // Pergunta Sim/Não em português (o Ext.Msg.confirm do portal vem com Yes/No)
    function confirmar(titulo, texto, depois) {
        Ext.Msg.show({ title: titulo, msg: texto, buttons: { yes: 'Sim', no: 'Não' }, icon: Ext.MessageBox.QUESTION, fn: depois });
    }

    function apiTema() {
        const T = window.DealerTema;
        return T && typeof T.definir === 'function' && typeof T.esquemas === 'function' ? T : null;
    }

    // Quem já usava o Dealer/Tema separado (tema, fonte ou tamanho gravados) conta como quem aceitou o aviso
    function temaLiberado() {
        if (config.temaAlfaAceito) return true;
        const T = apiTema();
        return !!T && T.config().tema !== 'off';
    }

    function fontesDisponiveis() {
        const T = apiTema();
        return !!T && typeof T.fontes === 'function' && typeof T.tamanhos === 'function';
    }

    function fonteLiberada() {
        if (!fontesDisponiveis()) return false;
        if (config.temaFonteAceita) return true;
        const c = apiTema().config();
        return (c.fonte && c.fonte !== 'original') || (c.tamanho && c.tamanho !== 100);
    }

    // Tamanhos oferecidos: os sugeridos pela biblioteca, os limites e o atual
    function tamanhosFonte() {
        const T = apiTema(), t = T.tamanhos(), atual = T.config().tamanho;
        return [...new Set([...t.sugeridos, t.min, t.max, atual])].filter(n => n >= t.min && n <= t.max).sort((a, b) => a - b);
    }
    const nomeTamanho = (n) => n + '%' + (n === 100 ? ' (original)' : '');

    function htmlConfigTema() {
        const T = apiTema();
        if (!T) return '';
        const c = T.config(), esquemas = T.esquemas();
        const html = Ext.util.Format.htmlEncode;
        const op = (id, nome, sel) => `<option value="${html(id)}"${id === sel ? ' selected' : ''}>${html(nome)}</option>`;
        const comuns = esquemas.filter(e => !e.especial), especiais = esquemas.filter(e => e.especial);
        const escuros = comuns.filter(e => e.escuro), claros = comuns.filter(e => !e.escuro);
        const grupo = (titulo, lista, sel) => lista.length ? `<optgroup label="${titulo}">${lista.map(e => op(e.id, e.nome, sel)).join('')}</optgroup>` : '';
        const caixa = (nome, marcado) => `<input type="checkbox" name="${nome}" ${marcado ? 'checked' : ''}>`;
        const liberado = temaLiberado();
        const depuracao = !!config.temaDepuracaoAceita;
        let htmlFontes = '';
        if (fontesDisponiveis()) {
            const fontes = T.fontes();
            htmlFontes = `
                <fieldset>
                    <legend>Fonte</legend>
                    <div class="dbtAvisoAlfa">&#9888; <b>Pode desarrumar as telas.</b> O DealerNet foi feito para a fonte e o tamanho
                        originais. Outra fonte, ou um tamanho maior, pode cortar textos (em botões, títulos e colunas estreitas)
                        e desarrumar o layout de algumas telas. Se algo ficar ruim, volte para "Original do site" e 100%.
                        <label class="dbtAceite"><input type="checkbox" name="temaFonteAceita" ${fonteLiberada() ? 'checked' : ''}>
                            Entendi, liberar a troca de fonte e tamanho</label></div>
                    <table>
                        <tr><td>Fonte do texto</td>
                            <td><select name="temaFonte" class="dbtSelectTema">${op('original', 'Original do site', c.fonte)}
                                ${grupo('Do sistema', fontes.filter(f => f.tipo === 'sistema'), c.fonte)}${grupo('Da internet', fontes.filter(f => f.tipo === 'web'), c.fonte)}</select></td></tr>
                        <tr><td>Tamanho do texto</td>
                            <td><select name="temaTamanho">${tamanhosFonte().map(n => op(String(n), nomeTamanho(n), String(c.tamanho))).join('')}</select></td></tr>
                    </table>
                    <div class="dbtDica">Valem também com o tema de cores "Original". As fontes "da internet" são baixadas uma vez
                        (Bunny Fonts) e ficam guardadas no navegador.</div>
                </fieldset>`;
        }
        return `
                <div class="dbtAbaPainel" data-painel="tema">
                <div class="dbtAvisoAlfa">&#9888; <b>Versão alfa.</b> O tema ainda está em testes: alguns ícones podem faltar
                    ou estar errados, e algumas telas podem ficar com cores estranhas ou difíceis de ler. Pode demorar até
                    ficar estável. Se algo atrapalhar, volte para "Original (sem tema)".
                    <label class="dbtAceite"><input type="checkbox" name="temaAlfaAceito" ${liberado ? 'checked' : ''}>
                        Entendi, quero usar o tema mesmo assim</label></div>
                <fieldset class="dbtTemaBloqueavel">
                    <legend>Tema de cores</legend>
                    <table>
                        <tr><td>Tema</td>
                            <td><select name="temaEsquema" class="dbtSelectTema">${op('off', 'Original (sem tema)', c.tema)}${op('auto', 'Automático (segue o sistema)', c.tema)}
                                ${grupo('Escuros', escuros, c.tema)}${grupo('Claros', claros, c.tema)}${grupo('Especiais', especiais, c.tema)}</select></td></tr>
                        <tr class="dbtTemaAuto"><td>... tema claro no automático</td>
                            <td><select name="temaClaro" class="dbtSelectTema">${grupo('Claros', claros, c.claro)}${grupo('Especiais', especiais.filter(e => !e.escuro), c.claro)}</select></td></tr>
                        <tr class="dbtTemaAuto"><td>... tema escuro no automático</td>
                            <td><select name="temaEscuro" class="dbtSelectTema">${grupo('Escuros', escuros, c.escuro)}${grupo('Especiais', especiais.filter(e => e.escuro), c.escuro)}</select></td></tr>
                        <tr><td>Trocar as imagens do site por botões e ícones</td>
                            <td>${caixa('temaImagens', c.imagens)}</td></tr>
                        <tr><td>Enviar automaticamente as imagens sem ícone, para ajudar a completar o tema (opcional; só com as
                                estatísticas de uso ligadas, na aba Privacidade)<span class="dbtSemIconeFirefox"></span></td>
                            <td>${caixa('telemetriaSemIcone', config.telemetriaSemIcone)}</td></tr>
                    </table>
                    <button type="button" class="dbtBotao" data-tema-semicone>Imagens sem ícone...</button>
                    <div class="dbtDica">As mudanças valem na hora; Cancelar volta ao que estava antes. "Imagens sem ícone": imagens do site
                        que o tema ainda não sabe trocar, para copiar e enviar a quem mantém o tema.</div>
                </fieldset>
                ${htmlFontes}
                <fieldset class="dbtTemaBloqueavel">
                    <legend>Depuração</legend>
                    <div class="dbtAvisoDepuracao">&#9888; <b>Para desenvolvedores.</b> Estas opções servem para encontrar problemas no
                        tema, não para o uso do dia a dia. Só use se souber o que está fazendo: os botões que o site esconde
                        <b>funcionam</b> ao clicar e podem fazer ações que o sistema não permite naquela situação (por exemplo,
                        alterar ou excluir registros).
                        <label class="dbtAceite"><input type="checkbox" name="temaDepuracaoAceita" ${depuracao ? 'checked' : ''}>
                            Sei o que estou fazendo, liberar as opções de depuração</label></div>
                    <table>
                        <tr><td>Mostrar a imagem original ao passar o mouse num botão trocado</td>
                            <td>${caixa('temaDebug', c.debug)}</td></tr>
                        ${'ocultos' in c ? `<tr><td>Mostrar os botões que o site esconde (tracejados e esmaecidos)</td>
                            <td>${caixa('temaOcultos', c.ocultos)}</td></tr>` : ''}
                    </table>
                    <div class="dbtDica">Só valem com um tema de cores ligado. Dealer/Tema ${html(T.versao || '')}.</div>
                </fieldset>
                </div>`;
    }

    // Liga os campos da aba. Cada mudança vale na hora (o usuário vê o resultado enquanto escolhe); Cancelar ou
    // fechar a janela sem salvar volta ao que estava. As caixas de aceite liberam os campos; desmarcar volta ao
    // padrão. Devolve { ler, reverter, aceites } (ou null se o motor não carregou).
    function configurarFormTema(raiz) {
        const T = apiTema();
        if (!T || !raiz.querySelector('[data-painel="tema"]')) return null;
        const original = T.config();
        const campo = (nome) => raiz.querySelector(`[name="${nome}"]`);
        const aceiteAlfa = campo('temaAlfaAceito'), aceiteDepuracao = campo('temaDepuracaoAceita'), aceiteFonte = campo('temaFonteAceita');
        const depuracao = ['temaDebug', 'temaOcultos'].map(campo).filter(Boolean);
        const camposFonte = ['temaFonte', 'temaTamanho'].map(campo).filter(Boolean);

        const ler = () => {
            const escolha = {
                tema: campo('temaEsquema').value,
                claro: campo('temaClaro').value,
                escuro: campo('temaEscuro').value,
                imagens: campo('temaImagens').checked,
                debug: campo('temaDebug').checked
            };
            if (campo('temaOcultos')) escolha.ocultos = campo('temaOcultos').checked;
            if (campo('temaFonte')) {
                escolha.fonte = campo('temaFonte').value;
                escolha.tamanho = Number(campo('temaTamanho').value);
            }
            return escolha;
        };
        const aplicarAgora = () => aplicarEscolhaTema(ler());
        const mostrarAuto = () => raiz.querySelectorAll('.dbtTemaAuto').forEach(l => {
            l.style.display = campo('temaEsquema').value === 'auto' ? '' : 'none';
        });
        const bloquear = () => {
            raiz.querySelectorAll('[data-painel="tema"] fieldset.dbtTemaBloqueavel').forEach(f => { f.disabled = !aceiteAlfa.checked; });
            depuracao.forEach(c => { c.disabled = !aceiteAlfa.checked || !aceiteDepuracao.checked; });
            camposFonte.forEach(c => { c.disabled = !aceiteFonte.checked; });
        };

        aceiteAlfa.addEventListener('change', () => {
            if (!aceiteAlfa.checked) {                      // desistiu: volta tudo ao visual original do site
                campo('temaEsquema').value = 'off';
                aceiteDepuracao.checked = false;
                depuracao.forEach(c => { c.checked = false; });
                mostrarAuto();
                aplicarAgora();
            }
            bloquear();
        });
        if (aceiteFonte) {
            aceiteFonte.addEventListener('change', () => {
                if (!aceiteFonte.checked) {                 // desistiu: fonte e tamanho originais
                    campo('temaFonte').value = 'original';
                    campo('temaTamanho').value = '100';
                    aplicarAgora();
                }
                bloquear();
            });
        }
        aceiteDepuracao.addEventListener('change', () => {
            if (!aceiteDepuracao.checked && depuracao.some(c => c.checked)) {
                depuracao.forEach(c => { c.checked = false; });
                aplicarAgora();
            }
            bloquear();
        });
        campo('temaEsquema').addEventListener('change', () => { mostrarAuto(); aplicarAgora(); });
        ['temaClaro', 'temaEscuro', 'temaImagens', 'temaFonte', 'temaTamanho', 'temaDebug', 'temaOcultos']
            .map(campo).filter(Boolean).forEach(c => c.addEventListener('change', aplicarAgora));

        mostrarAuto();
        bloquear();
        raiz.querySelector('[data-tema-semicone]').addEventListener('click', abrirSemIcone);
        return {
            ler,
            mudancas: () => {
                const e = ler();
                return { tema: e.tema !== original.tema, fonte: 'fonte' in e && (e.fonte !== original.fonte || e.tamanho !== original.tamanho) };
            },
            reverter: () => aplicarEscolhaTema(original),
            aceites: () => ({ temaAlfaAceito: aceiteAlfa.checked, temaDepuracaoAceita: aceiteAlfa.checked && aceiteDepuracao.checked,
                              temaFonteAceita: !!(aceiteFonte && aceiteFonte.checked) })
        };
    }

    // Submenu "Tema" da engrenagem (só depois de aceitar o aviso de versão alfa): troca o tema na hora
    function itemMenuTema() {
        const T = apiTema();
        if (!T || !temaLiberado()) return [];
        const atual = T.config().tema, esquemas = T.esquemas();
        const opcao = (id, nome) => new Ext.menu.CheckItem({
            text: nome, checked: atual === id, group: 'dbtTema', itemId: `dbtTema-${id}`,
            handler: () => { if (id !== atual) contarTelemetria('temaMenu'); aplicarEscolhaTema({ tema: id }); }
        });
        const grupo = (titulo) => new Ext.menu.TextItem({ text: titulo, cls: 'dbtMenuGrupo' });
        return [{
            text: 'Tema',
            iconCls: 'dbt-ico dbt-ico-tema',
            hideOnClick: false,
            menu: {
                items: [
                    opcao('off', 'Original (sem tema)'),
                    opcao('auto', 'Automático (segue o sistema)'),
                    '-', grupo('Escuros'), ...esquemas.filter(e => e.escuro && !e.especial).map(e => opcao(e.id, e.nome)),
                    '-', grupo('Claros'), ...esquemas.filter(e => !e.escuro && !e.especial).map(e => opcao(e.id, e.nome)),
                    ...(esquemas.some(e => e.especial) ? ['-', grupo('Especiais'), ...esquemas.filter(e => e.especial).map(e => opcao(e.id, e.nome))] : []),
                    '-', item('Opções do tema...', 'configuracoes', () => abrirConfiguracoes('tema'))
                ]
            }
        }];
    }

    // Submenu "Fonte" da engrenagem (só depois de aceitar o aviso de fonte): fonte e tamanho na hora
    function itemMenuFonte() {
        if (!fonteLiberada()) return [];
        const T = apiTema(), c = T.config(), fontes = T.fontes();
        const opcao = (id, nome) => new Ext.menu.CheckItem({
            text: nome, checked: c.fonte === id, group: 'dbtFonte', handler: () => { if (id !== c.fonte) contarTelemetria('fonteMenu'); aplicarEscolhaTema({ fonte: id }); }
        });
        const grupo = (titulo, tipo) => {
            const lista = fontes.filter(f => f.tipo === tipo);
            return lista.length ? ['-', new Ext.menu.TextItem({ text: titulo, cls: 'dbtMenuGrupo' }), ...lista.map(f => opcao(f.id, f.nome))] : [];
        };
        const tamanhos = tamanhosFonte().map(n => new Ext.menu.CheckItem({
            text: nomeTamanho(n), checked: c.tamanho === n, group: 'dbtTamanho', handler: () => { if (n !== c.tamanho) contarTelemetria('fonteMenu'); aplicarEscolhaTema({ tamanho: n }); }
        }));
        return [{
            text: 'Fonte',
            iconCls: 'dbt-ico dbt-ico-fonte',
            hideOnClick: false,
            menu: {
                items: [
                    { text: 'Tamanho do texto', hideOnClick: false, menu: { items: tamanhos } },
                    '-',
                    opcao('original', 'Original do site'),
                    ...grupo('Do sistema', 'sistema'),
                    ...grupo('Da internet', 'web'),
                    '-', item('Opções de fonte...', 'configuracoes', () => abrirConfiguracoes('tema'))
                ]
            }
        }];
    }

    // Aplica na hora, em todas as janelas e telas (o motor cuida disso); só chama se algo mudou
    function aplicarEscolhaTema(escolha) {
        const T = apiTema();
        if (!T || !escolha) return;
        const atual = T.config();
        if (Object.keys(escolha).some(k => atual[k] !== escolha[k])) T.definir(escolha);
    }

    function abrirSemIcone() {
        const T = apiTema();
        if (!T) return;
        const texto = T.semIconeTexto() || '';
        const quantidade = texto ? texto.split('\n').length : 0;
        const html = Ext.util.Format.htmlEncode;
        const janela = new Ext.Window({
            title: 'Imagens sem ícone (Dealer/Tema)',
            width: 640,
            autoHeight: true,
            modal: true,
            resizable: false,
            cls: 'barraTarefasJanela',
            bodyStyle: 'padding: 10px; background: #fff;',
            html: `<div class="barraTarefasConfig">
                       <div class="dbtDica" style="margin: 0 0 6px">${quantidade ?
                           `${quantidade} ${quantidade === 1 ? 'imagem' : 'imagens'}, uma por linha: arquivo | dica | tela | situação. Copie e envie para quem mantém o tema.` :
                           'Nenhuma imagem anotada ainda. Navegue pelas telas com um tema ligado e volte aqui.'}</div>
                       <textarea class="dbtSemIcone" readonly wrap="off">${html(texto)}</textarea>
                   </div>`,
            buttonAlign: 'right',
            buttons: [
                {
                    text: 'Copiar',
                    disabled: !quantidade,
                    handler: (botao) => {
                        copiarTexto(document, texto).then(() => botao.setText('Copiado!'), () => botao.setText('Não consegui copiar'));
                        setTimeout(() => { if (!botao.isDestroyed) botao.setText('Copiar'); }, 1800);
                    }
                },
                {
                    text: 'Limpar lista',
                    disabled: !quantidade,
                    handler: () => confirmar('Limpar lista', 'Apagar a lista de imagens sem ícone?', (resposta) => {
                        if (resposta === 'yes') {
                            T.limparSemIcone();
                            janela.close();
                        }
                    })
                },
                { text: 'Fechar', handler: () => janela.close() }
            ]
        });
        janela.show();
        encaixarNaTela(janela);
    }

