    // ------------------------------------------------------------------------------------------------
    // Motor por documento
    // ------------------------------------------------------------------------------------------------
    const doc = document;
    let trad = null;                  // tradutor do esquema ativo (null = tema desligado)
    const copias = new Map();          // nó <link>/<style> original -> <style> traduzido
    const inline = new WeakMap();      // elemento -> { prop: [original, traduzido, prioridade] }
    let observador = null;
    let processandoInline = false;
    let tempoLigar = 0;
    let trocarImagens = true;          // config "imagens": substituir imagens por HTML
    let depurar = false;               // config "debug": passar o mouse mostra a imagem original
    let mostrarOcultos = DEALER_TEMA_MOSTRAR_BOTOES_OCULTOS;   // config "ocultos": botões que o site esconde
    const proxyDe = new WeakMap();     // imagem original -> elemento HTML que a substitui
    const corAmostra = new Map();      // src -> [cor interna, cor da borda] | null (não é amostra)

