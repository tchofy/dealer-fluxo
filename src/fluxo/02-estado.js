    // ---------------------------------------------------------------------------------------------
    // Estado
    // ---------------------------------------------------------------------------------------------

    // id da janela -> { janela, botao, inicioCarga, timerIndicador, timerVerificacao }
    const registro = new Map();
    const fechadas = [];                      // Pilha das últimas janelas fechadas (para reabrir)

    let containerBotoes = null;
    let alturaOriginalStatusbar = null;
    let barraVisivel = false;
    let menuContexto = null;
    let elementoEstilo = null;
    let janelaConfig = null;
    let temaAtual = null;

