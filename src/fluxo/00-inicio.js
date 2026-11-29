/*
    Dealer/Fluxo
    Copyright (C) 2026 Igor Lima

    Este programa é software livre: você pode redistribuí-lo e/ou modificá-lo sob os termos da GNU General
    Public License versão 3, publicada pela Free Software Foundation.

    Este programa é distribuído na esperança de que seja útil, mas SEM NENHUMA GARANTIA, nem mesmo a garantia
    implícita de COMERCIALIZAÇÃO ou de ADEQUAÇÃO A UM PROPÓSITO ESPECÍFICO. Veja a GNU General Public License
    para mais detalhes. Você deve ter recebido uma cópia dela junto com este programa (arquivo LICENSE); se não,
    veja <https://www.gnu.org/licenses/>.

    Inclui o SortableJS (licença MIT, em vendor/Sortable.LICENSE) e o Dealer/Tema (do mesmo autor).
*/

/*
    Código da página da extensão Dealer/Fluxo (Chrome e Firefox): extensao/build.py gera dealerfluxo.js juntando
    os fragmentos de src/fluxo/ (este é o primeiro), em ordem de nome. O tema de cores (Dealer/Tema) é outro
    content script, gerado de src/tema/, que roda antes deste em document_start e expõe window.DealerTema.
*/

/*
    Este código foi gerado por um modelo de IA. Embora tenha sido projetado para ser funcional,
    pode ser necessário realizar uma revisão, testes ou modificações para atender às suas necessidades específicas.
    Verifique o código quanto à correção e adequação antes de utilizá-lo em ambientes de produção.
*/

/*
    Dealer/Fluxo (antigos DealerBarraDeTarefas + DealerNotificaFluxo)

    Como funciona:
    O portal do DealerNet (W5Portal.js, ExtJS 3.4) já guarda tudo o que a barra precisa:
      - oW5Portal.windows         -> lista das janelas (Ext.Window) abertas
      - Ext.WindowMgr             -> controla qual janela fica na frente (z-index) e qual está ativa
      - oW5Portal.minimizeWindow  -> minimiza e cria o item no menu "Minimizadas (x)"
      - oW5Portal.createWindow    -> abre uma janela nova (usado para duplicar e reabrir)
    Em vez de mexer em z-index, posição ou clonar o HTML das janelas, o script só chama essas funções
    do próprio portal. Assim as janelas duplicadas são janelas de verdade.

    Cada tela fica num iframe do mesmo domínio do portal. O script "instrumenta" esses iframes
    (e os iframes dentro deles) para:
      - ouvir os atalhos de teclado mesmo quando o foco está dentro da tela;
      - contar as requisições (XMLHttpRequest/fetch) e navegações em andamento, para mostrar
        o indicador de carregamento no botão da janela;
      - fechar os menus abertos quando o usuário clica dentro de uma tela.

    Notificação de fluxos: a tela inicial (WP_Fluxo.aspx, no fundo do portal) lista os fluxos com a
    quantidade pendente, ex.: "Agendamento da Oficina (85)". O script lê só essas linhas (não as
    tarefas dentro delas, como "Confirmar (76)"), identifica cada fluxo pelo código do processo
    (ex.: FLX_AGENDAMENTO), atualiza a tela de tempos em tempos e avisa quando a quantidade aumenta.
*/

/* global Ext, oW5Portal, Sortable */
/* eslint-disable no-multi-spaces */

(function() {
    'use strict';

    // A tela de login só recebe o tema (trecho acima); o Dealer/Fluxo é só do portal
    if (!/\/Portal\/default\.html/i.test(location.pathname)) return;

    // Evita rodar duas vezes (ex.: userscript e extensão instalados ao mesmo tempo)
    if (window.__dealerFluxoCarregado) {
        console.warn('[Dealer/Fluxo] Já está carregado nesta página (duas cópias instaladas?). Desative uma delas.');
        return;
    }
    window.__dealerFluxoCarregado = true;

    const NOME_EXIBICAO = 'Dealer/Fluxo';
    const VERSAO_FLUXO = '2.0.0';                // versão da extensão (e do tema); a tag v<versão> precisa ser igual
    const CONTATO = 'igor.lima@grupogr7.com.br';
    const ENDERECO_CODIGO = 'https://github.com/tchofy/dealer-fluxo';
    const NOME_SCRIPT = 'Dealer/Fluxo';
    const CHAVE_CONFIG = 'DealerBarraDeTarefas.config';
    const CHAVE_FLUXOS_VISTOS = 'DealerBarraDeTarefas.fluxosVistos';
    const ID_JANELA = /^W5Window_\d+$/;       // Janelas criadas pelo portal
    const MAX_FECHADAS = 10;                  // Quantas janelas fechadas lembrar para reabrir
    const ATRASO_INDICADOR = 400;             // ms até mostrar o indicador (evita piscar em requisições rápidas)
    const SAIDA_MAXIMA = 30000;               // ms: navegação que não trocou a página (virou download) deixa de contar
    const INTERVALO_LEITURA_FLUXOS = 5000;    // ms entre leituras da tela inicial

