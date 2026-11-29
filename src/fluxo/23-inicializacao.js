    // ---------------------------------------------------------------------------------------------
    // Inicialização
    // ---------------------------------------------------------------------------------------------

    function configurarContainer() {
        containerBotoes = document.createElement('div');
        containerBotoes.id = 'barraDeTarefas';
        containerBotoes.style.display = 'none';
        aplicarAparenciaBotoes(containerBotoes, config);

        // Coloca a barra dentro da barra de status do portal, acima dos itens dela
        const statusEl = oW5Portal.statusbar.getEl().dom;

        // Alguns temas (ex.: volks) fazem a tabela de itens da barra de status ocupar toda a altura dela.
        // Como a barra de status fica mais alta com a barra de tarefas, fixamos a altura original da tabela.
        const tabela = statusEl.querySelector('table.x-toolbar-ct');
        if (tabela) tabela.style.height = `${tabela.offsetHeight}px`;

        statusEl.insertBefore(containerBotoes, statusEl.firstChild);

        // Rolagem horizontal com a roda do mouse
        containerBotoes.addEventListener('wheel', (e) => {
            if (e.deltaY !== 0) {
                containerBotoes.scrollLeft += e.deltaY;
                e.preventDefault();
            }
        }, { passive: false });

        // Impede o autoscroll do botão do meio
        containerBotoes.addEventListener('mousedown', (e) => {
            if (e.button === 1) e.preventDefault();
        });

        // Clique direito na parte vazia da barra
        containerBotoes.addEventListener('contextmenu', (e) => {
            if (e.target !== containerBotoes) return;
            e.preventDefault();
            exibirMenuBarra(e);
        });

        new Sortable(containerBotoes, {
            animation: 150,
            direction: 'horizontal',
            ghostClass: 'sortable-ghost',
            chosenClass: 'sortable-chosen',
            filter: '.dbtIniciar',
            preventOnFilter: false,
            onMove: (ev) => !(ev.related && ev.related.classList.contains('dbtIniciar'))
        });
    }

