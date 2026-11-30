    // ---------------------------------------------------------------------------------------------
    // Correção do arrastar/redimensionar do portal
    // ---------------------------------------------------------------------------------------------

    // Cada janela tem um iframe com a tela. Se, ao arrastar ou redimensionar rápido, o mouse sai do
    // contorno fantasma e é solto em cima do iframe de outra janela, o iframe "engole" o mouseup e o
    // ExtJS nunca fica sabendo que o arrasto terminou: a janela some (fica em -10000px) ou o
    // redimensionamento é cancelado. Isso acontece no DealerNet mesmo sem o script.
    // Solução: enquanto o botão estiver pressionado num título/alça de janela, os iframes ignoram o mouse.
    const SELETOR_ARRASTO = '.x-window-header, .x-resizable-handle, .x-layout-split, .x-splitbar-h, .x-splitbar-v';

    function protegerArrastoSobreIframes() {
        const soltar = () => document.body.classList.remove('barraTarefasArrastando');

        document.addEventListener('mousedown', (e) => {
            if (e.button !== 0 || !e.target.closest) return;
            if (e.target.closest('.x-tool')) return;  // botões do título (fechar, maximizar...)
            if (e.target.closest(SELETOR_ARRASTO)) {
                document.body.classList.add('barraTarefasArrastando');
            }
        }, true);

        document.addEventListener('mouseup', soltar, true);
        window.addEventListener('blur', soltar);
    }

