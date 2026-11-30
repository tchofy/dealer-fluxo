// Dealer/Tema — biblioteca de temas de cores para o DealerNet Workflow.
// Parte da extensão Dealer/Fluxo: o build junta os fragmentos de src/tema/ (este é o primeiro), em ordem de nome, no content script dealer-tema.js.
// A API (window.DealerTema) está descrita no AGENTS.md da raiz do repositório. Precisa rodar em document-start no Portal/default.html, no LoginAux.aspx (tela de login) e no wp_esqueciminhasenha.aspx.

/*
 * Como funciona
 * -------------
 * O DealerNet (portal ExtJS + telas GeneXus em iframes) não usa variáveis CSS, então o tema é feito
 * "traduzindo" as cores do próprio site para a paleta do esquema escolhido:
 *   - cada folha de estilo do site ganha, logo depois dela, uma cópia só com as propriedades de cor
 *     traduzidas (mesmos seletores, mesma ordem: a cascata original é preservada);
 *   - cores em atributos style="" / bgcolor (o GeneXus pinta muita coisa assim) são traduzidas no
 *     próprio elemento, e um MutationObserver acompanha o que o site muda depois;
 *   - imagens de fundo que são só degradês/texturas do tema cinza (barras, botões, cabeçalhos) são
 *     removidas, para a cor de fundo traduzida aparecer.
 * Tradução: cinzas viram a "rampa" do esquema (branco -> fundo, cinza claro -> superfície, ...,
 * preto -> texto), e cores saturadas viram a cor do esquema de matiz mais próximo (vermelho, laranja,
 * amarelo, verde, ciano, azul, magenta), preservando o significado das cores do site (legendas etc.).
 *
 * O script roda em todas as janelas/iframes do site (cada tela é um iframe da mesma origem); a escolha
 * fica no localStorage do site e as outras janelas percebem a mudança pelo evento "storage".
 */
(function () {
// ---- opções fixas ------------------------------------------------------------------------------------
// O site "desativa" muitos botões só escondendo (display:none / visibility:hidden). O botão novo segue o
// original e também fica escondido. true = mostra assim mesmo (tracejado e esmaecido), para depuração:
// cuidado, o clique continua indo para o botão original, que o usuário não deveria usar.
// Também dá para ligar sem mexer aqui, pela config "ocultos" (DealerTema.definir({ ocultos: true })).
const DEALER_TEMA_MOSTRAR_BOTOES_OCULTOS = false;

'use strict';
function dealerTema(window, document) {
    const localStorage = window.localStorage;
    // Já rodando neste documento (userscript + extensão). A marca fica no document, não no window: a
    // janela de um iframe novo (about:blank) é reaproveitada quando ele navega para a tela.
    if (document.__dealerTema || window.location.protocol === 'about:') return;
    document.__dealerTema = true;

    const VERSAO = '@VERSAO@';                  // o build põe aqui a versão da extensão (VERSAO_FLUXO)
    const CHAVE = 'DealerTema.config';
    const PREFIXO = 'dealer-tema';
    // Recursos dos esquemas especiais (desenhos em SVG, fontes): o build troca a linha abaixo pelo recursos.js de
    // cada pasta de src/temas-especiais/.
    // @especiais recursos
