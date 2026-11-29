    // ------------------------------------------------------------------------------------------------
    // Esquemas de cores. Rampa: fundo -> superficie -> elevado -> borda -> apagado -> texto.
    // ------------------------------------------------------------------------------------------------
    const ESQUEMAS = {
        // ---- escuros ----
        'dracula': { nome: 'Dracula', escuro: true,
            fundo: '#282a36', superficie: '#2f3141', elevado: '#3b3e51', borda: '#4f5370', apagado: '#7c86b4', texto: '#f8f8f2',
            vermelho: '#ff5555', laranja: '#ffb86c', amarelo: '#f1fa8c', verde: '#50fa7b', ciano: '#8be9fd', azul: '#bd93f9', magenta: '#ff79c6' },
        'nord': { nome: 'Nord', escuro: true,
            fundo: '#2e3440', superficie: '#3b4252', elevado: '#434c5e', borda: '#4c566a', apagado: '#8a96ad', texto: '#eceff4',
            vermelho: '#bf616a', laranja: '#d08770', amarelo: '#ebcb8b', verde: '#a3be8c', ciano: '#88c0d0', azul: '#81a1c1', magenta: '#b48ead' },
        'gruvbox-dark': { nome: 'Gruvbox Dark', escuro: true,
            fundo: '#282828', superficie: '#32302f', elevado: '#3c3836', borda: '#504945', apagado: '#928374', texto: '#ebdbb2',
            vermelho: '#fb4934', laranja: '#fe8019', amarelo: '#fabd2f', verde: '#b8bb26', ciano: '#8ec07c', azul: '#83a598', magenta: '#d3869b' },
        'solarized-dark': { nome: 'Solarized Dark', escuro: true,
            fundo: '#002b36', superficie: '#073642', elevado: '#0e4351', borda: '#24525e', apagado: '#657b83', texto: '#93a1a1',
            vermelho: '#dc322f', laranja: '#cb4b16', amarelo: '#b58900', verde: '#859900', ciano: '#2aa198', azul: '#268bd2', magenta: '#d33682' },
        'catppuccin-mocha': { nome: 'Catppuccin Mocha', escuro: true,
            fundo: '#1e1e2e', superficie: '#28283a', elevado: '#313244', borda: '#45475a', apagado: '#7f849c', texto: '#cdd6f4',
            vermelho: '#f38ba8', laranja: '#fab387', amarelo: '#f9e2af', verde: '#a6e3a1', ciano: '#94e2d5', azul: '#89b4fa', magenta: '#cba6f7' },
        'tokyo-night': { nome: 'Tokyo Night', escuro: true,
            fundo: '#1a1b26', superficie: '#1f2335', elevado: '#292e42', borda: '#3b4261', apagado: '#737aa2', texto: '#c0caf5',
            vermelho: '#f7768e', laranja: '#ff9e64', amarelo: '#e0af68', verde: '#9ece6a', ciano: '#7dcfff', azul: '#7aa2f7', magenta: '#bb9af7' },
        'one-dark': { nome: 'One Dark', escuro: true,
            fundo: '#282c34', superficie: '#2c313a', elevado: '#353b45', borda: '#3e4451', apagado: '#7f848e', texto: '#abb2bf',
            vermelho: '#e06c75', laranja: '#d19a66', amarelo: '#e5c07b', verde: '#98c379', ciano: '#56b6c2', azul: '#61afef', magenta: '#c678dd' },
        'monokai': { nome: 'Monokai', escuro: true,
            fundo: '#272822', superficie: '#2f302a', elevado: '#3e3d32', borda: '#49483e', apagado: '#8f8a72', texto: '#f8f8f2',
            vermelho: '#f92672', laranja: '#fd971f', amarelo: '#e6db74', verde: '#a6e22e', ciano: '#a1efe4', azul: '#66d9ef', magenta: '#ae81ff' },
        'github-dark': { nome: 'GitHub Dark', escuro: true,
            fundo: '#0d1117', superficie: '#161b22', elevado: '#21262d', borda: '#30363d', apagado: '#8b949e', texto: '#e6edf3',
            vermelho: '#ff7b72', laranja: '#ffa657', amarelo: '#d29922', verde: '#3fb950', ciano: '#39c5cf', azul: '#58a6ff', magenta: '#bc8cff' },
        'rose-pine': { nome: 'Rosé Pine', escuro: true,
            fundo: '#191724', superficie: '#1f1d2e', elevado: '#26233a', borda: '#403d52', apagado: '#908caa', texto: '#e0def4',
            vermelho: '#eb6f92', laranja: '#ebbcba', amarelo: '#f6c177', verde: '#3e8fb0', ciano: '#9ccfd8', azul: '#9ccfd8', magenta: '#c4a7e7' },
        'everforest-dark': { nome: 'Everforest Dark', escuro: true,
            fundo: '#2d353b', superficie: '#343f44', elevado: '#3d484d', borda: '#475258', apagado: '#859289', texto: '#d3c6aa',
            vermelho: '#e67e80', laranja: '#e69875', amarelo: '#dbbc7f', verde: '#a7c080', ciano: '#83c092', azul: '#7fbbb3', magenta: '#d699b6' },
        'kanagawa': { nome: 'Kanagawa', escuro: true,
            fundo: '#1f1f28', superficie: '#2a2a37', elevado: '#363646', borda: '#54546d', apagado: '#8a8980', texto: '#dcd7ba',
            vermelho: '#e46876', laranja: '#ffa066', amarelo: '#e6c384', verde: '#98bb6c', ciano: '#7aa89f', azul: '#7e9cd8', magenta: '#957fb8' },
        // ---- especiais ----
        // Esquemas ESPECIAIS (`especial: true`): temas inspirados em algo (jogos etc.) que vão além da troca de cores.
        // Aparecem num grupo próprio ("Especiais") nos menus do Fluxo. Um esquema especial novo precisa de TUDO isto,
        // não só de uma paleta (confira cada item no portal, com fotos, antes de dar por pronto):
        //   1. Paleta completa aqui (com `escuro`), como os outros.
        //   2. `extra(P, c, x)`: CSS próprio preso a html[data-dealer-tema-esquema="<id>"] (o motor põe esse atributo em
        //      cada documento), cobrindo: fundo do portal (efeitos, ornamentos desenhados em código, sem imagem externa);
        //      janelas (moldura, título, maximizada sem cantos), janelas de diálogo/popups do GeneXus; botões de texto
        //      (.dt-texto, span.BaseRBtn input.BtnText, .btn.btn-default, .x-panel-btns), inclusive hover/foco/primário;
        //      ícones (.dt-icone.dt-caixa); campos e foco; grades do GeneXus (table.WorkWith/Grid: cabeçalho, linhas,
        //      linha sob o mouse) E do Ext (.x-grid3-*, ex. Tarefas na tela inicial); abas dos dois tipos (Ext x-tab-strip e
        //      WWP span.SelectedTab/UnSelectedTab); barra do topo (.x-toolbar x-btn-over/pressed); menus, dicas (x-tip),
        //      calendários, legendas/títulos de seção, avisos.
        //   3. Fonte própria, se o visual pedir: embutida como data: URI (licença livre, aviso no comentário).
        //   4. No Dealer/Fluxo (src/fluxo/, num fragmento NN-estilo-<id>.js): uma função css<Nome>() com a barra de tarefas (todos os preenchimentos dbte-*,
        //      formatos dbtf-*, ativo, hover, Iniciar), menus do Fluxo, janela de Configurações (abas, rodapé), avisos,
        //      busca no menu (#dnf-busca), botão da busca nas listas (#dnf-lupa), aviso "Aguarde" dos relatórios; e
        //      registrar a função em ESTILOS_ESPECIAIS lá.
        //   5. Testes de aparência (aparencia_botoes, tema) passando e fotos conferidas em mais de uma tela.
