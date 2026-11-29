    // ------------------------------------------------------------------------------------------------
    // Fontes. "sistema": instaladas no computador (só aparecem na lista se existirem). "web": baixadas do
    // Bunny Fonts (espelho do Google Fonts sem rastreamento; se falhar, do Google Fonts) e guardadas no
    // Cache Storage do navegador, então só são baixadas de novo quando o provedor muda os arquivos.
    // ------------------------------------------------------------------------------------------------
    const FONTES = {
        'sistema': { nome: 'Padrão do sistema', tipo: 'sistema', pilha: 'system-ui,"Segoe UI",Roboto,"Noto Sans",Ubuntu,Cantarell,sans-serif' },
        'segoe-ui': { nome: 'Segoe UI', tipo: 'sistema', local: 'Segoe UI' },
        'calibri': { nome: 'Calibri', tipo: 'sistema', local: 'Calibri' },
        'arial': { nome: 'Arial', tipo: 'sistema', local: 'Arial' },
        'verdana': { nome: 'Verdana', tipo: 'sistema', local: 'Verdana' },
        'tahoma': { nome: 'Tahoma', tipo: 'sistema', local: 'Tahoma' },
        'trebuchet': { nome: 'Trebuchet MS', tipo: 'sistema', local: 'Trebuchet MS' },
        'roboto': { nome: 'Roboto', tipo: 'sistema', local: 'Roboto' },
        'ubuntu': { nome: 'Ubuntu', tipo: 'sistema', local: 'Ubuntu' },
        'dejavu-sans': { nome: 'DejaVu Sans', tipo: 'sistema', local: 'DejaVu Sans' },
        'atkinson-next': { nome: 'Atkinson Hyperlegible Next', tipo: 'web', bunny: 'atkinson-hyperlegible-next:400,700', google: 'Atkinson+Hyperlegible+Next:wght@400;700' },
        'atkinson': { nome: 'Atkinson Hyperlegible', tipo: 'web', bunny: 'atkinson-hyperlegible:400,400i,700,700i', google: 'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400;1,700' },
        'lexend': { nome: 'Lexend', tipo: 'web', bunny: 'lexend:400,700', google: 'Lexend:wght@400;700' },
        'inter': { nome: 'Inter', tipo: 'web', bunny: 'inter:400,700', google: 'Inter:wght@400;700' },
        'noto-sans': { nome: 'Noto Sans', tipo: 'web', bunny: 'noto-sans:400,400i,700,700i', google: 'Noto+Sans:ital,wght@0,400;0,700;1,400;1,700' },
        'ibm-plex-sans': { nome: 'IBM Plex Sans', tipo: 'web', bunny: 'ibm-plex-sans:400,400i,700,700i', google: 'IBM+Plex+Sans:ital,wght@0,400;0,700;1,400;1,700' },
        'source-sans-3': { nome: 'Source Sans 3', tipo: 'web', bunny: 'source-sans-3:400,400i,700,700i', google: 'Source+Sans+3:ital,wght@0,400;0,700;1,400;1,700' },
    };
    const TAMANHO_MIN = 80, TAMANHO_MAX = 150;
    // nome com que a fonte baixada é registrada (não colide com uma instalada de mesmo nome)
    const familiaWeb = id => 'DealerTema ' + FONTES[id].nome;
    function pilhaFonte(id) {
        const f = FONTES[id];
        if (!f) return null;
        if (f.pilha) return f.pilha;
        if (f.tipo === 'web') return `"${familiaWeb(id)}","${f.nome}",system-ui,"Segoe UI",Arial,sans-serif`;
        return `"${f.local}",system-ui,"Segoe UI",Arial,sans-serif`;
    }
    const CHAVE_SEM_ICONE = 'DealerTema.semIcone';

