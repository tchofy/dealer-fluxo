    // ---------------------------------------------------------------------------------------------
    // Telemetria: estatísticas de uso anônimas, no máximo um envio por dia, feito pelo fundo da extensão
    // (extensao/src/background.js). Daqui só saem as configurações combinadas (tema, fonte, altura da barra,
    // faixa da largura da tela, domínio padrão ou não) e quantas vezes o tema/a fonte foram trocados; o fundo
    // filtra de novo por uma lista fixa de campos. A página fala com o fundo por eventos no document, que a
    // ponte (telemetria-ponte.js, mundo isolado) repassa. Sem a extensão (testes rápidos) nada é enviado.
    // ---------------------------------------------------------------------------------------------

    const ENDERECO_PRIVACIDADE = 'https://dealer-fluxo-ping.igorslime.workers.dev/privacidade';

