    // ------------------------------------------------------------------------------------------------
    // Iframes: cada tela do portal é um iframe da mesma origem. O gerenciador de userscripts (ou a
    // extensão) normalmente roda o script nelas também, mas nem sempre: a janela de um iframe novo
    // (about:blank) é reaproveitada quando ele navega e alguns ambientes não rodam o script de novo.
    // Por isso cada documento também instala o motor nos iframes filhos que ficaram sem ele, assim
    // que o documento novo aparece (antes do "load", para não piscar branco).
    // ------------------------------------------------------------------------------------------------
    function cuidarDosIframes() {
        const lista = doc.getElementsByTagName('iframe');
        for (let i = 0; i < lista.length; i++) {
            let w, d;
            try { w = lista[i].contentWindow; d = w && w.document; } catch (e) { continue; }   // outra origem
            if (!d || d.__dealerTema || !d.documentElement) continue;
            let proto;
            try { proto = w.location.protocol; } catch (e) { continue; }
            if (proto === 'about:') continue;
            try { dealerTema(w, d); } catch (e) { console.warn('[Dealer/Tema] iframe', e); }
        }
    }
    const vigia = window.setInterval(() => {
        if (!doc.defaultView || doc.defaultView.document !== doc) { window.clearInterval(vigia); return; }
        cuidarDosIframes();
    }, 100);
    doc.addEventListener('load', ev => { if (ev.target && ev.target.tagName === 'IFRAME') cuidarDosIframes(); }, true);
}
dealerTema(window, document);
})();
