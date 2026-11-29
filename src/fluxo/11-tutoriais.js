    // ---------------------------------------------------------------------------------------------
    // Tutoriais e aviso
    // ---------------------------------------------------------------------------------------------

    // Janelas do script (tutoriais e configurações) crescem com o conteúdo. Em telas pequenas (ex.: 720p)
    // ficariam maiores que a tela e os botões sumiriam: limita ao tamanho da área visível, com rolagem
    // no corpo, e reajusta quando o navegador muda de tamanho.
    function encaixarNaTela(janela) {
        const ajustar = () => {
            if (!janela.rendered || janela.isDestroyed) return;
            const area = Ext.getBody().getViewSize();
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
        };
        ajustar();
        Ext.EventManager.onWindowResize(ajustar);
        janela.on('destroy', () => Ext.EventManager.removeResizeListener(ajustar));
    }

    // Mostra uma janela de tutorial com "Não mostrar novamente". Retorna false se estava oculto.
    function mostrarTutorial(chave, titulo, html, forcar = false) {
        if (!forcar && config.tutoriaisOcultos[chave]) return false;

        const idCaixa = `dbtNaoMostrar_${chave}`;
        const janela = new Ext.Window({
            title: titulo,
            width: 520,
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
            <p style="margin-top:8px;color:#777">Este aviso pode ser aberto de novo pela engrenagem, em "Ajuda e aviso".</p>
        `, forcar);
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

