    // ---------------------------------------------------------------------------------------------
    // Janela de configuração da notificação de fluxos
    // ---------------------------------------------------------------------------------------------

    function htmlConfigFluxos() {
        const f = config.fluxos;
        return `
                <div class="dbtAbaPainel" data-painel="fluxos">
                <fieldset>
                    <legend>Notificação</legend>
                    <table>
                        <tr><td>Avisar quando chegarem novos fluxos${htmlAjuda('fluxos')}</td>
                            <td><input type="checkbox" name="ativo" ${f.ativo ? 'checked' : ''}></td></tr>
                        <tr><td>Atualizar a Caixa de Entrada a cada (segundos, mínimo 15)</td>
                            <td><input type="number" name="intervaloAtualizacao" min="15" max="3600" value="${f.intervaloAtualizacao}"></td></tr>
                        <tr><td>Tempo que o aviso fica na tela (segundos)</td>
                            <td><input type="number" name="tempoNotificacao" min="2" max="120" value="${f.tempoNotificacao}"></td></tr>
                        <tr><td>Pausar o tempo do aviso com o mouse em cima</td>
                            <td><input type="checkbox" name="pausarAoPassarMouse" ${f.pausarAoPassarMouse ? 'checked' : ''}></td></tr>
                        <tr><td>Clicar num fluxo do aviso abre o fluxo (desmarcado: clicar em qualquer lugar do aviso só fecha)</td>
                            <td><input type="checkbox" name="linksAviso" ${f.linksAviso !== false ? 'checked' : ''}></td></tr>
                        <tr><td>Avisar os fluxos pendentes ao entrar no DealerNet</td>
                            <td><input type="checkbox" name="notificarAoAbrir" ${f.notificarAoAbrir ? 'checked' : ''}></td></tr>
                        <tr><td>Notificação do sistema quando o navegador estiver em segundo plano</td>
                            <td><input type="checkbox" name="notificacaoSistema" ${f.notificacaoSistema ? 'checked' : ''}></td></tr>
                        <tr><td>Avisar também fluxos novos que não estão na lista "Fluxos" abaixo</td>
                            <td><input type="checkbox" name="notificarDesconhecidos" ${f.notificarDesconhecidos ? 'checked' : ''}></td></tr>
                    </table>
                </fieldset>
                <fieldset class="dbtDependeFluxos">
                    <legend>Som</legend>
                    <table>
                        <tr><td>Tocar um som quando chegarem novos fluxos</td>
                            <td><input type="checkbox" name="som" ${f.som ? 'checked' : ''}></td></tr>
                        <tr><td>Som</td>
                            <td><select name="somTipo">${Object.keys(SONS_FLUXO).map(k => `<option value="${k}" ${f.somTipo === k ? 'selected' : ''}>${SONS_FLUXO[k].nome}</option>`).join('')}</select>
                                <button type="button" class="dbtBotao dbtTestarSom" title="Ouvir o som com este volume">&#9654; Testar</button></td></tr>
                        <tr><td>Volume</td>
                            <td><input type="range" name="volume" min="0" max="200" step="5" value="${f.volume}">
                                <span class="dbtVolumeValor"></span></td></tr>
                    </table>
                    <div class="dbtAvisoVolume">&#9888; Volume acima de 100% pode causar danos à audição e aos equipamentos
                        (fones de ouvido e caixas de som). Teste com cuidado.</div>
                </fieldset>
                <fieldset class="dbtDependeFluxos">
                    <legend>Fluxos</legend>
                    <div class="dbtDica" style="margin:0 0 6px">Marque os fluxos que devem gerar aviso.</div>
                    <input type="text" class="dbtFiltro dbtFiltroLista" placeholder="Filtrar por nome ou código...">
                    <button type="button" class="dbtBotao" data-marcar="1">Marcar todos</button>
                    <button type="button" class="dbtBotao" data-marcar="0">Desmarcar todos</button>
                    <div class="dbtListaFluxos"></div>
                    <div class="dbtDica"><span class="dbtContagem"></span></div>
                </fieldset>
                <fieldset class="dbtDependeFluxos">
                    <legend>Fluxos personalizados</legend>
                    <input type="text" class="dbtNovoPersonalizado dbtFiltro" placeholder="Código (FLX_...) ou nome do fluxo">
                    <button type="button" class="dbtBotao" data-adicionar="1">Adicionar</button>
                    <div class="dbtPersonalizados"></div>
                    <div class="dbtDica">Sempre avisados, mesmo que não estejam na lista acima.</div>
                </fieldset>
                </div>`;
    }

    function configurarFormFluxos(raiz) {
        const desativados = new Set(config.fluxos.desativados);
        const personalizados = [...config.fluxos.personalizados];
        const pendentes = new Map(estadoFluxos.atuais.map(f => [f.chave, f.quantidade]));
        const lidos = lerFluxosDaTela();
        if (lidos) lidos.fluxos.forEach(f => pendentes.set(f.chave, f.quantidade));

        // Na Caixa de Entrada agora primeiro, depois em ordem alfabética
        const lista = [...todosOsFluxos().entries()]
            .map(([chave, dados]) => ({ chave, ...dados }))
            .sort((a, b) => (pendentes.has(b.chave) - pendentes.has(a.chave)) || a.nome.localeCompare(b.nome, 'pt-BR'));

        const container = raiz.querySelector('.dbtListaFluxos');
        const filtro = raiz.querySelector('input.dbtFiltroLista');
        const contagem = raiz.querySelector('.dbtContagem');
        container.replaceChildren(...lista.map(f => elemento(document, 'label',
            { dataset: { chave: f.chave, busca: `${f.nome} ${f.codigo}`.toLowerCase() } },
            elemento(document, 'input', { type: 'checkbox', checked: !desativados.has(f.chave) }),
            ` ${f.nome} `,
            pendentes.has(f.chave) ? elemento(document, 'span', { className: 'dbtPendente' }, `(${pendentes.get(f.chave)} na Caixa de Entrada)`) : null,
            pendentes.has(f.chave) ? ' ' : null,
            elemento(document, 'span', { className: 'dbtCodigo' }, f.codigo))));

        const atualizarContagem = () => {
            const total = container.querySelectorAll('input').length;
            const marcados = container.querySelectorAll('input:checked').length;
            contagem.textContent = `${marcados} de ${total} fluxos marcados.`;
        };

        filtro.addEventListener('input', () => {
            const termo = filtro.value.trim().toLowerCase();
            container.querySelectorAll('label').forEach(l => {
                l.style.display = !termo || l.dataset.busca.includes(termo) ? '' : 'none';
            });
        });

        raiz.querySelectorAll('[data-marcar]').forEach(b => b.addEventListener('click', () => {
            const marcar = b.dataset.marcar === '1';
            container.querySelectorAll('label').forEach(l => {
                if (l.style.display !== 'none') l.querySelector('input').checked = marcar;
            });
            atualizarContagem();
        }));
        container.addEventListener('change', atualizarContagem);
        atualizarContagem();

        // Com a notificação desligada, o resto da aba fica apagado (dá para mexer do mesmo jeito)
        const caixaAtivo = raiz.querySelector('[data-painel="fluxos"] [name="ativo"]');
        const apagar = () => raiz.querySelectorAll('.dbtDependeFluxos').forEach(f => f.classList.toggle('dbtApagado', !caixaAtivo.checked));
        caixaAtivo.addEventListener('change', apagar);
        apagar();

        // Notificação do sistema precisa da permissão do navegador
        const caixaSistema = raiz.querySelector('[name="notificacaoSistema"]');
        caixaSistema.addEventListener('change', () => {
            if (caixaSistema.checked && 'Notification' in window && Notification.permission === 'default') {
                Notification.requestPermission();
            }
        });

        // Som: o teste usa o som e o volume escolhidos (ainda não salvos)
        const tipoSom = raiz.querySelector('[name="somTipo"]');
        const volume = raiz.querySelector('[name="volume"]');
        const valorVolume = raiz.querySelector('.dbtVolumeValor');
        const avisoVolume = raiz.querySelector('.dbtAvisoVolume');
        const testarSom = () => tocarSom(tipoSom.value, Number(volume.value));
        const mostrarVolume = () => {
            const alto = Number(volume.value) > 100;
            valorVolume.textContent = `${volume.value}%`;
            valorVolume.classList.toggle('dbtAlto', alto);
            avisoVolume.style.display = alto ? '' : 'none';
        };
        raiz.querySelector('.dbtTestarSom').addEventListener('click', testarSom);
        tipoSom.addEventListener('change', testarSom);
        volume.addEventListener('input', mostrarVolume);
        volume.addEventListener('change', testarSom);
        mostrarVolume();

        // Personalizados
        const listaPersonalizados = raiz.querySelector('.dbtPersonalizados');
        const campoNovo = raiz.querySelector('.dbtNovoPersonalizado');
        const desenharPersonalizados = () => {
            listaPersonalizados.replaceChildren(...(personalizados.length ?
                personalizados.map((p, i) => elemento(document, 'div', {}, `${p} `,
                    elemento(document, 'span', { className: 'dbtLimpar', title: 'Remover', dataset: { remover: String(i) } }, '\u2716'))) :
                [elemento(document, 'div', { className: 'dbtDica' }, 'Nenhum.')]));
        };
        const adicionar = () => {
            const texto = campoNovo.value.replace(/\(\d+\)\s*$/, '').trim();
            if (texto && !personalizados.some(p => p.toLowerCase() === texto.toLowerCase())) personalizados.push(texto);
            campoNovo.value = '';
            desenharPersonalizados();
        };
        raiz.querySelector('[data-adicionar]').addEventListener('click', adicionar);
        campoNovo.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); adicionar(); }
        });
        listaPersonalizados.addEventListener('click', (e) => {
            if (e.target.dataset.remover !== undefined) {
                personalizados.splice(Number(e.target.dataset.remover), 1);
                desenharPersonalizados();
            }
        });
        desenharPersonalizados();

        return () => {
            const valor = (nome) => raiz.querySelector(`[name="${nome}"]`);
            const numero = (nome, min, max) => {
                const n = parseFloat(valor(nome).value);
                return isNaN(n) ? PADRAO.fluxos[nome] : Math.min(max, Math.max(min, n));
            };
            return {
                ativo: valor('ativo').checked,
                intervaloAtualizacao: Math.round(numero('intervaloAtualizacao', 15, 3600)),
                tempoNotificacao: numero('tempoNotificacao', 2, 120),
                pausarAoPassarMouse: valor('pausarAoPassarMouse').checked,
                linksAviso: valor('linksAviso').checked,
                notificarAoAbrir: valor('notificarAoAbrir').checked,
                notificacaoSistema: valor('notificacaoSistema').checked,
                som: valor('som').checked,
                somTipo: SONS_FLUXO[tipoSom.value] ? tipoSom.value : PADRAO.fluxos.somTipo,
                volume: Math.round(numero('volume', 0, 200)),
                notificarDesconhecidos: valor('notificarDesconhecidos').checked,
                desativados: [...container.querySelectorAll('label')]
                    .filter(l => !l.querySelector('input').checked)
                    .map(l => l.dataset.chave),
                personalizados
            };
        };
    }

    // A notificação de fluxos é configurada nas abas da janela de configurações
    function abrirConfigFluxos() {
        abrirConfiguracoes('fluxos');
    }

