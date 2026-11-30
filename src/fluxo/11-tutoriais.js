    // ---------------------------------------------------------------------------------------------
    // Tutoriais e aviso
    // ---------------------------------------------------------------------------------------------

    // Janelas do script (tutoriais e configurações) crescem com o conteúdo. Em telas pequenas (ex.: 720p)
    // ficariam maiores que a tela e os botões sumiriam: limita ao tamanho da área visível, com rolagem
    // no corpo, e reajusta quando o navegador muda de tamanho.
    // acimaDaBarra: a janela fica na área acima da barra de status (configurações, com a barra à vista)
    function encaixarNaTela(janela, acimaDaBarra = false) {
        const ajustar = () => {
            if (!janela.rendered || janela.isDestroyed) return;
            const area = Ext.getBody().getViewSize();
            if (acimaDaBarra) area.height = alturaAcimaDaBarra();
            const margem = 8;
            if (!janela.__alturaNatural) janela.__alturaNatural = janela.getHeight();
            const altura = Math.min(janela.__alturaNatural, area.height - 2 * margem);
            if (altura !== janela.getHeight()) {
                janela.autoHeight = false;
                janela.body.setStyle('overflow-y', 'auto');
                janela.setHeight(altura);
            }
            if (janela.getWidth() > area.width - 2 * margem) janela.setWidth(area.width - 2 * margem);
            janela.center();
            if (acimaDaBarra) {
                const xy = janela.getPosition();
                janela.setPosition(xy[0], Math.max(margem, Math.round((area.height - janela.getHeight()) / 2)));
            }
        };
        ajustar();
        Ext.EventManager.onWindowResize(ajustar);
        janela.on('destroy', () => Ext.EventManager.removeResizeListener(ajustar));
    }

    // Mostra uma janela de tutorial com "Não mostrar novamente". Retorna false se estava oculto.
    function mostrarTutorial(chave, titulo, html, forcar = false, largura = 520) {
        if (!forcar && config.tutoriaisOcultos[chave]) return false;

        const idCaixa = `dbtNaoMostrar_${chave}`;
        const janela = new Ext.Window({
            title: titulo,
            width: Math.min(largura, Ext.getBody().getViewSize().width - 16),
            autoHeight: true,
            modal: true,
            resizable: false,
            cls: 'barraTarefasJanela',
            bodyStyle: 'padding: 12px 14px; background: #fff;',
            html: `<div class="barraTarefasTutorial">${html}</div>`,
            buttonAlign: 'left',
            fbar: [
                {
                    xtype: 'box',
                    autoEl: {
                        tag: 'label',
                        style: 'cursor:pointer; font: 12px arial;',
                        // Marcado por padrão; quem desmarcou (false gravado) continua vendo e a caixa vem desmarcada
                        html: `<input type="checkbox" id="${idCaixa}" style="vertical-align:-2px" ${config.tutoriaisOcultos[chave] !== false ? 'checked' : ''}> Não mostrar novamente`
                    }
                },
                '->',
                { text: 'Entendi', handler: () => janela.close() }
            ],
            listeners: {
                beforeclose: () => {
                    const caixa = document.getElementById(idCaixa);
                    const ocultar = !!(caixa && caixa.checked);
                    if (ocultar !== config.tutoriaisOcultos[chave]) {
                        const novo = copiar(config);
                        novo.tutoriaisOcultos[chave] = ocultar;   // false = quer continuar vendo
                        salvarConfig(novo);
                    }
                }
            }
        });
        janela.show();
        encaixarNaTela(janela);
        return true;
    }

    function mostrarBoasVindas(forcar = false) {
        const atalho = (nome) => config.atalhos[nome] ? `<kbd>${nomeAtalho(config.atalhos[nome], nome === 'numero')}</kbd>` : '(sem atalho)';
        mostrarTutorial('boasVindas', `Bem-vindo ao ${NOME_EXIBICAO}`, `
            <div class="dbtAviso">
                <b>Aviso:</b> o ${NOME_EXIBICAO} não é oficial e não tem relação com a DealerNet. Ele modifica o
                funcionamento do DealerNet e pode causar comportamentos estranhos.<br><br>
                <b>Antes de abrir um chamado com a DealerNet</b>, desative o ${NOME_EXIBICAO} (na página
                de extensões do navegador), recarregue a página e tente fazer a mesma coisa de novo. Se o problema sumir,
                ele é causado pelo ${NOME_EXIBICAO}, e não pelo DealerNet.
            </div>
            <div class="dbtAviso dbtAvisoLocal">
                <b>Só neste computador:</b> o ${NOME_EXIBICAO} não muda nada para a empresa e não altera nada no banco de dados
                do DealerNet. Tudo o que ele faz (barra de tarefas, temas, buscas, configurações) acontece só no navegador
                deste computador, onde a extensão está instalada. Os outros usuários e computadores continuam vendo o
                DealerNet como sempre.
            </div>
            <h3>O que ele faz</h3>
            <ul>
                <li>Barra de tarefas no rodapé com as janelas abertas: clique para alternar, arraste para reordenar,
                    botão do meio do mouse fecha.</li>
                <li>Clique direito num botão da barra: minimizar, <i class="fa fa-home"></i> voltar para o início da tela,
                    duplicar, fechar e reabrir janelas fechadas.</li>
                <li>Os avisos em vermelho que o DealerNet mostra no topo das telas aparecem também no meio da tela,
                    com botões para copiar o texto e fechar. Depois de alguns segundos (ou ao fechar) eles vão para
                    um botão "Aviso" no canto da tela; clique nele para ver o aviso de novo.</li>
                <li>Temas de cores (inclusive escuros), fonte e tamanho do texto em <b>Configurações &gt; Tema</b> (versão alfa,
                    desligada por padrão). Depois de aceitar os avisos, dá para trocar direto pela engrenagem, em <b>Tema</b> e <b>Fonte</b>.</li>
                <li>Para abrir uma tela sem passar pelos submenus, clique na lupa <i class="fa fa-search"></i> (na barra de status ou, com
                    janelas abertas, no começo da barra de tarefas) ou use ${atalho('buscaMenu')}, e digite parte do nome, ex.: <b>O.S.</b> ou <b>nota fiscal</b>. Cada resultado mostra
                    onde ele fica no menu, com o módulo em negrito; Enter ou clique abre a tela.</li>
                <li>Listas de opções com muitos itens ganham uma busca: clique em <b>Buscar na lista</b> no alto da lista aberta,
                    no botão &#128269; ao lado da seta ou use ${atalho('buscaLista')}, e digite parte do nome (pode ser mais de uma
                    palavra, e erros de digitação são tolerados). Digitar o começo da opção funciona como antes.</li>
                <li>Na impressão da OS, os documentos marcados (termos, comprovantes) abrem cada um numa janela, prontos para
                    imprimir, em vez de baixar um ZIP (dá para desligar em <b>Configurações &gt; Janelas e telas</b>).</li>
                <li>Indicador de carregamento no botão enquanto uma consulta roda, e um <span style="color:#3c9a46">&#10004;</span>
                    quando ela termina em segundo plano.</li>
                <li>Aviso de novos fluxos na Caixa de Entrada, pelo sino <i class="fa fa-bell"></i> no alto da tela, à direita dos botões
                    das janelas. Vem desligado: ligue pela engrenagem, em <b>Notificação de fluxos...</b></li>
            </ul>
            <h3>Como mudar as configurações</h3>
            <ul>
                <li>Clique na engrenagem <i class="fa fa-cog"></i> na barra de status (canto inferior direito, ao lado de
                    "Minimizadas") e escolha <b>Configurações...</b> ou <b>Notificação de fluxos...</b></li>
                <li>Ou clique com o botão direito numa parte vazia da barra de tarefas.</li>
                <li>Em <b>Configurações</b>, para trocar um atalho clique no campo dele e pressione as teclas desejadas.</li>
            </ul>
            <h3>Atalhos principais</h3>
            <ul>
                <li>Janela da esquerda / direita: ${atalho('anterior')} / ${atalho('proxima')}</li>
                <li>Ir direto para a janela 1 a 9: ${atalho('numero')}</li>
                <li>Minimizar: ${atalho('minimizar')} &nbsp; Voltar para o início: ${atalho('inicio')}</li>
                <li>Reabrir a última janela fechada: ${atalho('reabrir')}</li>
            </ul>
            <p style="margin-top:8px;color:#777">Este aviso pode ser aberto de novo pela engrenagem, em "Ajuda e aviso". Para escolher
                tema, estilo da barra e avisos passo a passo, use "Configuração inicial...".</p>
        `, forcar, 780);
    }

    function mostrarTutorialFluxos(forcar = false) {
        return mostrarTutorial('fluxos', 'Como funciona a notificação de fluxos', `
            <ul>
                <li>O ${NOME_EXIBICAO} lê a lista de fluxos da <b>Caixa de Entrada</b> (a tela que aparece logo depois do login, atrás das janelas) e
                    avisa no canto superior direito da tela quando a quantidade de um fluxo aumenta.</li>
                <li>Só os fluxos são considerados. As tarefas dentro deles (ex.: "Confirmar (76)") são ignoradas.</li>
                <li>A Caixa de Entrada é atualizada automaticamente no intervalo configurado. Se ela estiver mostrando outra
                    aba (Definições, Tarefas...), a leitura fica pausada até você voltar para ela.</li>
                <li>O sino <i class="fa fa-bell"></i> no alto da tela (à direita do botão de minimizar todas as janelas) mostra quantos fluxos têm itens pendentes e fica
                    vermelho quando chega algo novo. Clicar num fluxo (no sino ou no aviso) mostra a Caixa de Entrada com
                    esse fluxo marcado.</li>
                <li>Também dá para tocar um som quando chegam fluxos novos, escolhendo entre vários sons e o volume:
                    ative em <b>Configurar notificação de fluxos...</b> (no menu do sino).</li>
                <li>Para fechar o aviso antes do tempo, clique no X, no espaço em branco dele ou, em qualquer lugar,
                    com o botão do meio do mouse.</li>
                <li>Mudar os filtros da Caixa de Entrada (período, assunto, "Visualizar Todos os Fluxos") não gera aviso.</li>
            </ul>
            <h3>Escolhendo os fluxos</h3>
            <ul>
                <li>Na lista <b>Fluxos</b> (no fim da aba), todos vêm marcados. Use <b>Desmarcar todos</b> e marque só os que te interessam.</li>
                <li>Use o filtro para encontrar um fluxo pelo nome ou pelo código (ex.: FLX_Agendamento). Os botões
                    Marcar/Desmarcar todos agem só sobre os fluxos que aparecem no filtro.</li>
                <li>Fluxos que estão na sua Caixa de Entrada agora aparecem primeiro, com a quantidade.</li>
                <li><b>Fluxos personalizados</b>: se o DealerNet ganhar um fluxo novo que não está na lista, digite o
                    código do processo (como aparece em Definições, ex.: FLX_NovoFluxo) ou o nome exatamente como aparece
                    na Caixa de Entrada (sem a quantidade) e clique em Adicionar.</li>
            </ul>
        `, forcar);
    }


    // ---- Configuração inicial ----
    // Assistente em 5 passos (boas-vindas e avisos, aparência, barra de tarefas, avisos e buscas, pronto) que aparece uma
    // vez para todos, inclusive quem já usava: subir VERSAO_CONFIG_INICIAL faz aparecer de novo. Todos os campos começam
    // com a configuração atual (nas instalações novas, o padrão), então quem já tinha escolhido algo vê o que escolheu.
    // O tema e o estilo da barra mudam na hora; fechar sem concluir volta ao que estava.
    const VERSAO_CONFIG_INICIAL = 2;
    const ALTURAS_ASSISTENTE = [[26, 'Compacta'], [32, 'Normal'], [40, 'Alta']];
    const POSICOES_ASSISTENTE = [['barra', 'Barra de status e de tarefas'], ['status', 'Só na barra de status'], ['alto', 'No alto'], ['oculto', 'Escondido']];
    let janelaAssistente = null;

    function precisaConfigInicial() {
        return (Number(config.configuracaoInicial) || 0) < VERSAO_CONFIG_INICIAL;
    }

    function escolhaDoEstilo(chave) {
        const pronto = PREDEFINICOES_BOTAO[chave];
        return pronto ? Object.fromEntries(CAMPOS_APARENCIA.map(([nome], i) => [nome, pronto[i + 1]]))
                      : Object.fromEntries(CAMPOS_APARENCIA.map(([nome]) => [nome, config[nome]]));
    }

    function htmlAssistente() {
        const T = apiTema();
        const c = T ? T.config() : null;
        const html = Ext.util.Format.htmlEncode;
        const atalho = (nome) => config.atalhos[nome] ? `<kbd>${nomeAtalho(config.atalhos[nome], nome === 'numero')}</kbd>` : '(sem atalho)';
        const seg = (nome, opcoes, atual) => `<div class="dbtSeg" role="radiogroup">${opcoes.map(([valor, rotulo]) =>
            `<label><input type="radio" name="${nome}" value="${html(String(valor))}"${String(valor) === String(atual) ? ' checked' : ''}><span>${rotulo}</span></label>`).join('')}</div>`;
        // Só o título e a chave respondem ao clique (as caixas extras, como o som, ficam fora do <label>)
        const opcao = (nome, marcado, titulo, texto, extra = '') => `<div class="dbtOpcaoAssistente">
                <span class="dbtOpcaoTexto"><label for="dbtAs-${nome}"><b>${titulo}</b><span>${texto}</span></label>${extra}</span>
                <input type="checkbox" class="dbtChave" id="dbtAs-${nome}" name="${nome}"${marcado ? ' checked' : ''}></div>`;
        const caixa = (nome, marcado, titulo, texto) => `<label class="dbtCaixaAssistente"><input type="checkbox" name="${nome}"${marcado ? ' checked' : ''}>
                <span>${titulo}${texto ? `<small>${texto}</small>` : ''}</span></label>`;

        // 1. Boas-vindas
        // O aviso da 2.0 é só para quem já usava e ainda não viu esta configuração: fechar ou concluir marca como vista
        // (configuracaoInicial), e ao abrir de novo pelo menu ele não aparece mais
        const aviso20 = tinhaConfigSalva && precisaConfigInicial();
        const novidade = aviso20 ? `<div class="dbtNovidade20"><b>Novidade: versão ${VERSAO_FLUXO}.</b> Esta versão tem muitas opções novas,
                então vale passar por esta configuração. Ela já vem com as <b>suas configurações atuais</b>: é só conferir e mudar o que quiser.</div>` : '';
        const passo1 = `${novidade}
            <h2>Bem-vindo ao ${NOME_EXIBICAO}${aviso20 ? ' ' + VERSAO_FLUXO.replace(/\.0$/, '') : ''}</h2>
            <p class="dbtSub">Barra de tarefas, atalhos, buscas e temas para o DealerNet. Leva um minuto para configurar.</p>
            <div class="dbtAviso"><b>Não é oficial.</b> O ${NOME_EXIBICAO} não tem relação com a DealerNet. Se algo estranho acontecer,
                desative a extensão e tente de novo <b>antes de abrir um chamado</b>: se o problema sumir, ele é do ${NOME_EXIBICAO}.</div>
            <div class="dbtAviso dbtAvisoLocal"><b>Só neste computador.</b> O ${NOME_EXIBICAO} <b>não muda nada para os outros usuários</b> nem
                para a empresa, e não altera nada no banco de dados do DealerNet. Tudo o que ele faz acontece só neste navegador.</div>
            <p class="dbtCinza">Dá para abrir esta configuração de novo pela engrenagem, em <b>Configuração inicial...</b></p>`;

        // 2. Aparência
        let passo2 = '<h2>Como você quer ver o DealerNet?</h2><p class="dbtSub">O tema de cores não está disponível nesta página.</p>';
        if (T) {
            const temaLigado = c.tema !== 'off' && temaLiberado();
            const semIcone = temaLigado ? !!config.telemetriaSemIcone : true;   // ao ligar o tema agora, vem marcado
            let tamanho = '';
            if (fontesDisponiveis()) {
                const sugeridos = [...new Set([...T.tamanhos().sugeridos, c.tamanho])].sort((a, b) => a - b);
                tamanho = `<h3>Tamanho do texto</h3>${seg('temaTamanho', sugeridos.map(n => [n, nomeTamanho(n)]), c.tamanho)}
                    <p class="dbtCinza dbtPequeno">Texto maior pode cortar palavras em botões e colunas estreitas de algumas telas.</p>`;
            }
            passo2 = `<h2>Como você quer ver o DealerNet?</h2>
                <p class="dbtSub">O tema aparece na hora, atrás desta janela. Dá para trocar depois pela engrenagem, em <b>Tema</b>.</p>
                ${htmlSeletorTema(temaLigado ? c : { ...c, tema: 'off' })}
                <div class="dbtNotaLocal">${TEXTO_TEMA_LOCAL}</div>
                <div class="dbtSoComTema">
                    <div class="dbtAvisoAlfa">&#9888; <b>Versão alfa:</b> algumas telas podem ficar com cores estranhas ou ícones faltando.
                        Para voltar, escolha "Original".</div>
                    ${caixa('telemetriaSemIcone', semIcone, 'Ajudar a completar o tema: enviar as imagens que ainda não têm ícone',
                        `Só o nome do arquivo da imagem, a dica dela e o nome da tela; nada de clientes, valores ou usuário. Só vale com as
                         estatísticas de uso ligadas (no último passo).<span class="dbtSemIconeFirefox"></span>`)}
                </div>
                ${tamanho}`;
        }

        // 3. Barra de tarefas
        const atual = predefinicaoAtual(config);
        const estilos = Object.keys(PREDEFINICOES_BOTAO);          // todos os estilos prontos
        if (!atual) estilos.unshift('atual');                       // e o da pessoa, se for personalizado
        const exemplo = ['Pessoas', 'Títulos', 'OS'];
        const cartaoEstilo = (chave) => `<label class="dbtEstiloBarra"><input type="radio" name="estiloBarra" value="${chave}"${chave === (atual || 'atual') ? ' checked' : ''}>
                <span class="dbtPreviaFundo"><span class="dbtPreviaBarra" data-estilo="${chave}">${exemplo.map((t, i) =>
                    `<button type="button" tabindex="-1" class="${i === 0 ? 'ativo' : ''}" data-iniciais="${iniciaisTitulo(t)}">${t}</button>`).join('')}</span></span>
                <span class="dbtNomeEstilo">${chave === 'atual' ? 'O seu (personalizado)' : PREDEFINICOES_BOTAO[chave][0]}</span></label>`;
        const alturas = ALTURAS_ASSISTENTE.some(([n]) => n === config.alturaBarra) ? ALTURAS_ASSISTENTE
            : [...ALTURAS_ASSISTENTE, [config.alturaBarra, `${config.alturaBarra} px (a sua)`]];
        const passo3 = `<h2>Barra de tarefas</h2>
            <p class="dbtSub">As janelas abertas ficam numa barra no rodapé: clique para trocar de janela, arraste para reordenar.
                A barra de verdade muda junto.</p>
            <h3>Estilo dos botões</h3>
            <div class="dbtEstilosBarra">${estilos.map(cartaoEstilo).join('')}</div>
            <p class="dbtCinza dbtPequeno">Cada parte (formato, preenchimento, janela ativa, efeitos) também pode ser trocada
                separadamente em Configurações &gt; Barra.</p>
            <h3>Altura da barra</h3>${seg('alturaBarra', alturas, config.alturaBarra)}
            ${opcao('botaoMeioFecha', config.botaoMeioFecha, 'Botão do meio do mouse fecha a janela' + htmlAjuda('barra'), 'Como nas abas do navegador.')}
            ${opcao('indicadorCarregamento', config.indicadorCarregamento, 'Indicador de carregamento' + htmlAjuda('indicador'),
                'Mostra no botão quando uma consulta está rodando, e um &#10004; quando termina em segundo plano.')}`;

        // 4. Avisos e buscas
        const f = config.fluxos;
        const posicoes = POSICOES_ASSISTENTE.filter(([p]) => POSICOES_BUSCA_MENU[p]);
        const passo4 = `<h2>Avisos e buscas</h2>
            ${opcao('fluxosAtivo', f.ativo, '<i class="fa fa-bell"></i> Aviso de novos fluxos' + htmlAjuda('fluxos'), 'Um aviso no canto quando chega algo novo na Caixa de Entrada.',
                `<span class="dbtSubOpcoes">${caixa('som', f.som, 'Tocar um som <a href="#" data-ouvir-som>&#9654; ouvir</a>')}
                 ${caixa('notificacaoSistema', f.notificacaoSistema, 'Notificação do Windows quando o navegador estiver em segundo plano')}</span>`)}
            ${opcao('avisosTela', config.avisosTela, 'Avisos das telas em destaque' + htmlAjuda('avisos-tela'),
                'Os avisos em vermelho do DealerNet aparecem no meio da tela, com um botão para copiar o texto.')}
            ${opcao('buscaListas', config.buscaListas, 'Busca nas listas' + htmlAjuda('busca-listas'),
                `Listas com muitas opções ganham uma busca que tolera erros de digitação (${atalho('buscaLista')}).`)}
            ${opcao('documentosOSJanelas', config.documentosOSJanelas, 'Documentos da OS em janelas',
                'Na impressão da OS, cada documento abre numa janela em vez de baixar um ZIP.')}
            <h3>Botão "Buscar tela" ${htmlAjuda('busca-menu')} <span class="dbtCinza">(${atalho('buscaMenu')} funciona sempre)</span></h3>
            ${seg('buscaMenuPosicao', posicoes, config.buscaMenuPosicao)}`;

        // 5. Pronto
        const linhaAtalho = (nome) => `<div class="dbtAtalhoTecla">${config.atalhos[nome] ? nomeAtalho(config.atalhos[nome], nome === 'numero')
                .split('+').map(t => `<kbd>${html(t === '[1-9]' ? '1 a 9' : t)}</kbd>`).join('<span>+</span>') : '<span class="dbtCinza">(sem atalho)</span>'}</div>
            <div class="dbtAtalhoTexto">${html(DESCRICAO_ATALHOS[nome])}</div>`;
        const passo5 = `<h2>Pronto! Atalhos de teclado</h2>
            <p class="dbtSub">Funcionam também com o cursor dentro das telas. Para trocar um atalho: Configurações &gt; Atalhos.</p>
            <div class="dbtAtalhosAssistente">${Object.keys(DESCRICAO_ATALHOS).map(linhaAtalho).join('')}</div>
            <p class="dbtDicaEngrenagem"><i class="fa fa-cog"></i> A engrenagem no canto de baixo, à direita, tem as configurações,
                a ajuda e esta configuração inicial.</p>
            <h3>Privacidade</h3>
            ${caixa('telemetria', config.telemetria, 'Enviar estatísticas de uso anônimas (uma vez por dia)',
                `Quais opções são usadas, navegador e tamanho de tela. Nunca usuário, empresa ou dados das telas.
                 <a href="#" data-telemetria-previa>O que é enviado</a> · <a href="${ENDERECO_PRIVACIDADE}" target="_blank" rel="noopener">Política de privacidade</a>`)}
            <div class="dbtSituacaoTelemetria dbtCinza dbtPequeno"></div>`;

        const passos = [passo1, passo2, passo3, passo4, passo5];
        return `<div class="barraTarefasConfig barraTarefasTutorial dbtAssistente">${passos.map((p, i) =>
            `<div class="dbtPasso" data-passo="${i + 1}"${i ? ' hidden' : ''}>${p}</div>`).join('')}</div>`;
    }

    function abrirConfigInicial() {
        if (janelaAssistente) {
            janelaAssistente.toFront();
            return;
        }
        const T = apiTema();
        const temaOriginal = T ? T.config() : null;
        const TITULOS = ['Boas-vindas', 'Aparência', 'Barra de tarefas', 'Avisos e buscas', 'Pronto'];
        let passo = 1, concluido = false, raiz = null;
        const titulo = () => `Configurar o ${NOME_EXIBICAO} · ${TITULOS[passo - 1]}`;
        const progresso = new Ext.BoxComponent({ autoEl: { tag: 'div', cls: 'dbtPassosAssistente' } });
        const bDepois = new Ext.Button({ text: 'Configurar depois', handler: () => janela.close() });
        const bVoltar = new Ext.Button({ text: '&lsaquo; Voltar', handler: () => irPara(passo - 1) });
        const bProximo = new Ext.Button({ text: 'Começar &rsaquo;', cls: 'dbtPrimario', handler: () => (passo < TITULOS.length ? irPara(passo + 1) : concluir()) });
        const alturaJanela = () => Math.min(640, alturaAcimaDaBarra() - 24);
        const janela = janelaAssistente = new Ext.Window({
            title: titulo(),
            width: Math.min(640, Ext.getBody().getViewSize().width - 16),
            height: alturaJanela(),
            modal: true,
            resizable: false,
            cls: 'barraTarefasJanela dbtJanelaAssistente',
            bodyStyle: 'padding: 14px 18px; background: #fff; overflow-y: auto;',
            html: htmlAssistente(),
            buttonAlign: 'left',
            fbar: [progresso, '->', bDepois, bVoltar, bProximo],
            listeners: {
                afterrender: (w) => { raiz = w.body.dom; configurar(); },
                beforeclose: () => {
                    if (concluido) return;
                    // Fechou sem concluir: volta o que mudou na hora; as boas-vindas contam como vistas, e o aviso das
                    // estatísticas (que estava no último passo) aparece depois, uma vez, como antes
                    if (T) aplicarEscolhaTema(temaOriginal);
                    aplicarAparenciaBotoes(containerBotoes, config);
                    previaAlturaBarra(null);
                    const novo = copiar(config);
                    novo.configuracaoInicial = VERSAO_CONFIG_INICIAL;
                    novo.tutoriaisOcultos.boasVindas = true;
                    salvarConfig(novo);
                    setTimeout(() => quandoSemJanelas(mostrarAvisoTelemetria), 300);
                },
                destroy: () => { janelaAssistente = null; Ext.EventManager.removeResizeListener(ajustar); }
            }
        });
        const ajustar = () => {
            if (!janela.rendered || janela.isDestroyed) return;
            const area = Ext.getBody().getViewSize();
            janela.setSize(Math.min(640, area.width - 16), alturaJanela());
            janela.center();
            janela.setPosition(janela.getPosition()[0], Math.max(8, Math.round((alturaAcimaDaBarra() - janela.getHeight()) / 2)));
        };

        const campo = (nome) => raiz.querySelector(`[name="${nome}"]`);
        const marcado = (nome) => { const c = campo(nome); return c ? c.checked : undefined; };
        const radio = (nome) => { const r = raiz.querySelector(`[name="${nome}"]:checked`); return r ? r.value : null; };
        const lerTema = () => {
            const escolha = { tema: campo('temaEsquema').value, claro: campo('temaClaro').value, escuro: campo('temaEscuro').value };
            if (radio('temaTamanho')) escolha.tamanho = Number(radio('temaTamanho'));
            return escolha;
        };

        function irPara(n) {
            passo = Math.max(1, Math.min(TITULOS.length, n));
            raiz.querySelectorAll('.dbtPasso').forEach(p => { p.hidden = Number(p.dataset.passo) !== passo; });
            janela.setTitle(titulo());
            janela.body.dom.scrollTop = 0;
            bDepois.setVisible(passo === 1);
            bVoltar.setVisible(passo > 1);
            bProximo.setText(passo === 1 ? 'Começar &rsaquo;' : passo === TITULOS.length ? 'Concluir' : 'Próximo &rsaquo;');
            const pontos = progresso.el && progresso.el.dom;
            if (pontos) {
                pontos.replaceChildren(...TITULOS.map((t, i) => elemento(document, 'i', { className: i < passo ? 'feito' : '', title: t })),
                                       elemento(document, 'span', {}, `Passo ${passo} de ${TITULOS.length}`));
            }
        }

        function configurar() {
            // Aparência: o tema muda na hora; o aviso de alfa e o envio das imagens só aparecem com um tema escolhido
            if (T && campo('temaEsquema')) {
                configurarSeletorTema(raiz);
                const comTema = () => raiz.querySelector('.dbtSoComTema').hidden = campo('temaEsquema').value === 'off';
                const aplicar = () => { comTema(); aplicarEscolhaTema(lerTema()); };
                campo('temaEsquema').addEventListener('change', aplicar);
                ['temaClaro', 'temaEscuro'].forEach(n => campo(n).addEventListener('change', aplicar));
                raiz.querySelectorAll('[name="temaTamanho"]').forEach(r => r.addEventListener('change', aplicar));
                comTema();
            }
            // Barra: cada cartão mostra o estilo dele; escolher muda a barra de verdade na hora
            let fundo = null;
            try {
                const estilo = getComputedStyle(oW5Portal.statusbar.getEl().dom);
                fundo = [estilo.backgroundColor, estilo.backgroundImage];
            } catch (e) { /* sem barra de status: fundo branco */ }
            raiz.querySelectorAll('.dbtEstiloBarra .dbtPreviaBarra').forEach(p => {
                aplicarAparenciaBotoes(p, escolhaDoEstilo(p.dataset.estilo));
                if (fundo) {
                    p.parentNode.setAttribute('data-dealer-tema', '');   // já é a cor final: o tema não traduz de novo
                    p.parentNode.style.backgroundColor = fundo[0];
                    p.parentNode.style.backgroundImage = fundo[1];
                }
            });
            raiz.querySelectorAll('[name="estiloBarra"]').forEach(r => r.addEventListener('change', () => {
                aplicarAparenciaBotoes(containerBotoes, escolhaDoEstilo(radio('estiloBarra')));
            }));
            raiz.querySelectorAll('[name="alturaBarra"]').forEach(r => r.addEventListener('change', () => previaAlturaBarra(Number(radio('alturaBarra')))));
            // Avisos: som e notificação dependem do aviso ligado; a notificação pede a permissão do navegador
            const fluxos = campo('fluxosAtivo'), sub = raiz.querySelector('.dbtSubOpcoes');
            const apagar = () => sub.classList.toggle('dbtApagado', !fluxos.checked);
            fluxos.addEventListener('change', apagar);
            apagar();
            campo('notificacaoSistema').addEventListener('change', () => {
                if (campo('notificacaoSistema').checked && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
            });
            raiz.querySelector('[data-ouvir-som]').addEventListener('click', (e) => { e.preventDefault(); tocarSom(); });
            // Privacidade: situação vinda da extensão (empresa, Firefox), prévia do que é enviado
            configurarPrivacidade(raiz);
            irPara(1);
        }

        function concluir() {
            const novo = copiar(config);
            const estilo = radio('estiloBarra');
            if (estilo) Object.assign(novo, escolhaDoEstilo(estilo));
            const altura = Number(radio('alturaBarra'));
            if (altura) novo.alturaBarra = altura;
            ['botaoMeioFecha', 'indicadorCarregamento', 'avisosTela', 'buscaListas', 'documentosOSJanelas', 'telemetria']
                .forEach(nome => { if (campo(nome)) novo[nome] = marcado(nome); });
            novo.fluxos.ativo = marcado('fluxosAtivo');
            novo.fluxos.som = marcado('som');
            novo.fluxos.notificacaoSistema = marcado('notificacaoSistema');
            if (POSICOES_BUSCA_MENU[radio('buscaMenuPosicao')]) novo.buscaMenuPosicao = radio('buscaMenuPosicao');
            let escolhaTema = null;
            if (T && campo('temaEsquema')) {
                escolhaTema = lerTema();
                if (escolhaTema.tema !== 'off') {
                    novo.temaAlfaAceito = true;
                    novo.telemetriaSemIcone = marcado('telemetriaSemIcone');
                }
                if (escolhaTema.tamanho && escolhaTema.tamanho !== 100) novo.temaFonteAceita = true;
                if (escolhaTema.tema !== temaOriginal.tema) contarTelemetria('temaConfig');
            }
            novo.configuracaoInicial = VERSAO_CONFIG_INICIAL;
            novo.tutoriaisOcultos.boasVindas = true;
            novo.tutoriaisOcultos.privacidade = true;
            concluido = true;
            estadoFluxos.silenciarProxima = true;
            alturaBarraPrevia = null;
            salvarConfig(novo);
            if (escolhaTema) aplicarEscolhaTema(escolhaTema);
            verificarFluxos();
            janela.close();
        }

        botaoJanelaFluxo('assistente', 'D/F Configuração inicial', janela);
        janela.show();
        ajustar();
        Ext.EventManager.onWindowResize(ajustar);
    }

    // ---- Ajuda com animação: [?] ao lado de algumas opções (configurações e configuração inicial) ----
    // Passar o mouse (ou focar) mostra uma explicação curta e uma animação da função; clicar deixa aberto. As animações
    // (extensao/ajuda/<nome>.gif, gravadas por testes/gifs_ajuda.py) vêm do pacote da extensão pela ponte (o fundo lê o
    // arquivo e devolve um data: URL), uma vez por página. Sem a extensão, só o texto.
    // [título, explicação]: o que a função faz, como usar e onde mudar
    const AJUDAS = {
        'barra': ['Barra de tarefas', 'Cada janela aberta ganha um botão na barra, no rodapé. Clique num botão para trazer a janela para a frente '
            + 'e arraste para mudar a ordem. O botão do meio do mouse fecha a janela, e o clique direito tem minimizar, voltar ao início, '
            + 'duplicar e reabrir as fechadas. Atalhos: Alt+Q / Alt+E trocam de janela, Alt+Shift+D duplica.'],
        'indicador': ['Indicador de carregamento', 'Enquanto uma tela consulta ou carrega, o botão dela na barra mostra que está carregando. '
            + 'Assim dá para trocar de janela e continuar trabalhando: quando a tela termina com outra janela na frente, aparece um ✔ no botão.'],
        'busca-menu': ['Busca no menu', 'Abre qualquer tela sem passar pelos submenus. Use Alt+M (ou clique na lupa) e digite parte do nome, '
            + 'como "nota fiscal" ou "O.S.". Erros de digitação são tolerados, cada resultado mostra onde a tela fica no menu, e Enter abre.'],
        'busca-listas': ['Busca nas listas', 'Listas de opções com muitos itens ganham uma busca. Abra a lista e use Alt+F (ou "Buscar na lista"), '
            + 'e digite parte do nome, com mais de uma palavra se quiser; erros de digitação são tolerados. Digitar o começo da opção funciona como antes.'],
        'avisos-tela': ['Avisos das telas', 'Os avisos em vermelho que o DealerNet mostra no topo da tela aparecem também no meio dela, com um botão '
            + 'para copiar o texto. Depois de alguns segundos (ou ao fechar) eles vão para o botão "Aviso", no canto; clique nele para ver de novo.'],
        'fluxos': ['Aviso de novos fluxos', 'O Dealer/Fluxo confere a Caixa de Entrada de tempos em tempos e mostra um aviso no canto da tela quando '
            + 'chega algo novo, com os fluxos e as quantidades. Clicar num fluxo mostra a Caixa de Entrada com ele marcado; o sino, no alto, '
            + 'lista os pendentes. Dá para escolher os fluxos, o som e o tempo em "Notificação de fluxos".']
    };
    const animacoesAjuda = new Map();          // nome -> Promise do data: URL (ou null)
    let popAjuda = null, botaoAjuda = null, fixoAjuda = false, timerAjuda = null;

    function htmlAjuda(nome) {
        return AJUDAS[nome] ? `<button type="button" class="dbtAjuda" data-ajuda="${nome}" aria-label="Como funciona" aria-expanded="false">?</button>` : '';
    }

    function animacaoAjuda(nome) {
        if (!animacoesAjuda.has(nome)) animacoesAjuda.set(nome, pedirTelemetria('ajuda', { nome }, 6000).then(r =>
            typeof r === 'string' && r.startsWith('data:image/gif;base64,') ? r : null));
        return animacoesAjuda.get(nome);
    }

    function posicionarAjuda() {
        if (!popAjuda || !botaoAjuda || !botaoAjuda.isConnected) return;
        const b = botaoAjuda.getBoundingClientRect(), p = popAjuda.getBoundingClientRect();
        const abaixo = b.bottom + 6 + p.height <= window.innerHeight - 8;
        const top = abaixo ? b.bottom + 6 : Math.max(8, b.top - 6 - p.height);
        const left = Math.min(Math.max(8, b.left + b.width / 2 - p.width / 2), window.innerWidth - p.width - 8);
        popAjuda.style.top = `${Math.round(top)}px`;
        popAjuda.style.left = `${Math.round(left)}px`;
    }

    function mostrarAjuda(botao, fixo = false) {
        clearTimeout(timerAjuda);
        const nome = botao.dataset.ajuda;
        if (botaoAjuda === botao && popAjuda) { fixoAjuda = fixoAjuda || fixo; return; }
        esconderAjuda(true);
        botaoAjuda = botao;
        fixoAjuda = fixo;
        botao.classList.add('aberta');
        botao.setAttribute('aria-expanded', 'true');
        const espera = elemento(document, 'div', { className: 'dbtAjudaCarregando' }, 'Carregando a animação...');
        const [titulo, texto] = AJUDAS[nome];
        popAjuda = elemento(document, 'div', { id: 'dbtAjudaPop', role: 'tooltip' }, elemento(document, 'b', {}, titulo),
                            elemento(document, 'p', {}, texto), espera);
        popAjuda.addEventListener('mouseenter', () => clearTimeout(timerAjuda));
        popAjuda.addEventListener('mouseleave', () => { if (!fixoAjuda) agendarEsconderAjuda(); });
        document.body.appendChild(popAjuda);
        posicionarAjuda();
        const pop = popAjuda;
        animacaoAjuda(nome).then((url) => {
            if (pop !== popAjuda) return;
            if (!url) { espera.remove(); posicionarAjuda(); return; }
            const img = elemento(document, 'img', { alt: `Animação: ${titulo}` });
            img.addEventListener('load', posicionarAjuda);
            img.src = url;
            espera.replaceWith(img);
        });
    }

    function esconderAjuda(agora = false) {
        clearTimeout(timerAjuda);
        if (!agora) return agendarEsconderAjuda();
        if (popAjuda) popAjuda.remove();
        if (botaoAjuda) { botaoAjuda.classList.remove('aberta'); botaoAjuda.setAttribute('aria-expanded', 'false'); }
        popAjuda = botaoAjuda = null;
        fixoAjuda = false;
    }

    function agendarEsconderAjuda() {
        clearTimeout(timerAjuda);
        timerAjuda = setTimeout(() => esconderAjuda(true), 250);
    }

    // Uma vez por página: tudo por delegação, então vale para qualquer janela que tenha [?]
    let ajudasInstaladas = false;
    function instalarAjudas() {
        if (ajudasInstaladas) return;
        ajudasInstaladas = true;
        let timerEntrada = null;
        document.addEventListener('mouseover', (e) => {
            const b = e.target.closest && e.target.closest('.dbtAjuda');
            if (!b) return;
            clearTimeout(timerEntrada);
            timerEntrada = setTimeout(() => mostrarAjuda(b), 150);
        });
        document.addEventListener('mouseout', (e) => {
            const b = e.target.closest && e.target.closest('.dbtAjuda');
            if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
            clearTimeout(timerEntrada);
            if (botaoAjuda === b && !fixoAjuda) agendarEsconderAjuda();
        });
        document.addEventListener('click', (e) => {
            const b = e.target.closest && e.target.closest('.dbtAjuda');
            if (b) {
                e.preventDefault();
                e.stopPropagation();
                if (botaoAjuda === b && fixoAjuda) esconderAjuda(true);
                else mostrarAjuda(b, true);
                return;
            }
            if (popAjuda && !popAjuda.contains(e.target)) esconderAjuda(true);
        }, true);
        document.addEventListener('focusin', (e) => { if (e.target.classList && e.target.classList.contains('dbtAjuda')) mostrarAjuda(e.target); });
        document.addEventListener('focusout', (e) => { if (e.target === botaoAjuda && !fixoAjuda) agendarEsconderAjuda(); });
        // Esc com a ajuda aberta só fecha a ajuda (não chega à janela, que fecharia junto)
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape' || !popAjuda) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            esconderAjuda(true);
        }, true);
        window.addEventListener('resize', () => esconderAjuda(true));
    }
