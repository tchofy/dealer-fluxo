    // ------------------------------------------------------------------------------------------------
    // Ícones (SVG de traço, cor = currentColor). Usados dentro dos botões HTML que substituem as
    // imagens do GeneXus e, como máscara CSS, no lugar dos sprites do ExtJS.
    // ------------------------------------------------------------------------------------------------
    const ICONES = {
        busca: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>',
        atualizar: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
        filtro: '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>',
        fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
        mais: '<path d="M12 5v14M5 12h14"/>',
        menos: '<path d="M5 12h14"/>',
        editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
        lixeira: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
        olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        primeira: '<path d="M6 5v14M18 6l-7 6 7 6"/>',
        anterior: '<path d="M15 6l-6 6 6 6"/>',
        proxima: '<path d="M9 6l6 6-6 6"/>',
        ultima: '<path d="M18 5v14M6 6l7 6-7 6"/>',
        baixo: '<path d="M6 9l6 6 6-6"/>',
        check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
        // marcado/desmarcado do Grupo de Acesso: traço grosso para o verde e o vermelho se distinguirem (daltonismo)
        checkGrosso: '<path d="M4.5 12.5l5 5L19.5 6.5" stroke-width="4.2"/>',
        caixa: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
        caixaCheck: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.5l3 3 5-6"/>',
        ponto: '<circle cx="12" cy="12" r="7.5" fill="currentColor"/>',
        calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        calendarioCheck: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8.5 15.5l2.5 2.5 4.5-4.5"/>',
        usuarioEditar: '<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20c0-4 3-6.5 7-6.5 1.4 0 2.6.3 3.6.8"/><path d="M19.5 12.5l2 2-6 6-2.6.6.6-2.6z"/>',
        carro: '<path d="M4.6 17H2.8a.8.8 0 0 1-.8-.8v-3.1c0-.6.4-1.1 1-1.3L8 10.5l3-3.6c.4-.5 1-.9 1.7-.9h3.6c.7 0 1.3.3 1.7.9l2.4 3.4 1 .4c.4.2.6.6.6 1v4.5a.8.8 0 0 1-.8.8h-1.8M9.4 17h5.2"/><circle cx="7" cy="17" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
        medidor: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-5"/>',
        telefone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
        prancheta: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
        chave: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
        usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2c2.4.6 4 2.6 4 5.8"/>',
        // pessoa com chave inglesa cheia (o mesmo desenho da 'chave', menor, no canto): Produtivo, Selecionar Produtivo
        usuarioFerramenta: '<circle cx="8.5" cy="7" r="3.5"/><path d="M2 20.5c0-4 2.9-6.5 6.5-6.5 1.2 0 2.3.25 3.2.7"/><path d="M18.42 13.38a2.4 2.4 0 0 0 -3.24 3.24L11.4 20.4l1.8 1.8 3.78 -3.78a2.4 2.4 0 0 0 3.24 -3.24l-1.56 1.56 -1.44 -0.36 -0.36 -1.44z" fill="currentColor" stroke-width="1"/>',
        usuarioMais: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>',
        carrinho: '<path d="M3 4h2l2.5 11h11L21 7H6.4"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
        janelaNova: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M12 12v5M9.5 14.5h5"/>',
        cascata: '<rect x="3" y="3" width="12" height="10" rx="1.5"/><rect x="9" y="11" width="12" height="10" rx="1.5"/>',
        fecharTodas: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>',
        minimizarTodas: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 16h9"/>',
        minimizar: '<path d="M6 17h12"/>',
        maximizar: '<rect x="5" y="5" width="14" height="14" rx="1.5"/>',
        restaurar: '<rect x="4" y="9" width="11" height="11" rx="1.5"/><path d="M9 9V5.5A1.5 1.5 0 0 1 10.5 4H18.5A1.5 1.5 0 0 1 20 5.5V13.5A1.5 1.5 0 0 1 18.5 15H15"/>',
        globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
        salvar: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
        workspace: '<rect x="3" y="3" width="7.5" height="7.5" rx="1"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1"/><path d="M17.25 13.5v7.5M13.5 17.25h7.5"/>',
        ajuda: '<path d="M3 12v-1a9 9 0 0 1 18 0v5q0 5-6 5h-3"/><rect x="3" y="11" width="4" height="7" rx="1.5"/><rect x="17" y="11" width="4" height="6" rx="1.5"/>',
        estrela: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
        estrelaCheia: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor"/>',
        ajustar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
        alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
        chaveAcesso: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2"/>',
        etiqueta: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
        escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
        documento: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
        documentoCheck: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 14l2 2 4-4"/>',
        certificado: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M7 8h10M7 11h6"/><circle cx="16" cy="15" r="2.5"/><path d="M14.5 17l-.5 4 2-1 2 1-.5-4"/>',
        relogio: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 3.5v5h5M12 7.5V12l3 2"/>',
        cronometro: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4M18.5 5.5l1.5-1.5"/>',
        segmento: '<path d="M11 4a8.5 8.5 0 1 0 9 9h-9z"/><path d="M14 2.5A8 8 0 0 1 21.5 10H14z"/>',
        cifrao: '<path d="M12 3v18M16.5 7.5c-.8-1.5-2.4-2.5-4.5-2.5-2.5 0-4.5 1.3-4.5 3.5s2 3 4.5 3.5 4.5 1.3 4.5 3.5-2 3.5-4.5 3.5c-2.2 0-3.9-1-4.7-2.7"/>',
        predio: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
        casa: '<path d="M3 11l9-8 9 8"/><path d="M5 9.5V21h14V9.5M10 21v-6h4v6"/>',
        dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
        camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.5"/>',
        info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
        ligacao: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
        alfinete: '<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>',
        bolsa: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>',
        mensagem: '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
        cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/>',
        cartao: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
        desfazer: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
        envelope: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
        raio: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
        pacote: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10M7.5 5l9 4"/>',
        aviso: '<path d="M12 3L2 20h20z"/><path d="M12 10v4M12 17v.01"/>',
        bandeira: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
        energia: '<path d="M12 3v9"/><path d="M6.3 7a8 8 0 1 0 11.4 0"/>',
        celular: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
        whatsapp: '<path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 8.5c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',
        bloqueado: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
        usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
        usuarioBusca: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6 1.3 0 2.4.2 3.4.6"/><circle cx="17" cy="16" r="3"/><path d="M19.2 18.2L22 21"/>',
        enquadrar: '<path d="M7 3H3v18h4M17 3h4v18h-4"/><circle cx="12" cy="8" r="2.5"/><path d="M8 18c0-2.5 1.8-4 4-4s4 1.5 4 4"/>',
        digitalizar: '<path d="M4 8V4h4M16 4h4v4M4 16v4h4M16 20h4v-4M4 12h16"/>',
        megafone: '<path d="M3 10v4h4l8 5V5L7 10z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
        limparFiltro: '<path d="M3 4h14l-5.5 7V17l-3 2v-8z"/><path d="M16 14l5 5M21 14l-5 5"/>',
        checklist: '<path d="M10 6h10M10 12h10M10 18h10M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
        ferramentas: '<g class="dt-k-texto" opacity=".6"><path d="M4.39 1.69L4.78 4.78L1.69 4.39A3.6 3.6 0 1 0 4.39 1.69zM19.61 22.31L19.22 19.22L22.31 19.61A3.6 3.6 0 1 0 19.61 22.31z"/><path d="M7.8 7.8L16.2 16.2" stroke-width="2.6"/></g><path d="M4.3 19.7L12.6 11.4" stroke-width="1.8"/><path d="M13.2 8.6l2.2 2.2-1.4 1.4-2.2-2.2z" fill="currentColor" stroke-width="1"/><path d="M14.3 7.5l3.7-3.7a1.6 1.6 0 0 1 2.2 0 1.6 1.6 0 0 1 0 2.2l-3.7 3.7z" fill="currentColor" stroke-width="1.6"/>',
        carroBusca: '<path d="M4 11l1.5-4h9l1.5 4"/><rect x="2.5" y="11" width="15" height="5" rx="1.5"/><circle cx="6" cy="16.5" r="1.5"/><circle cx="14" cy="16.5" r="1.5"/><circle cx="18" cy="6" r="3"/><path d="M20.2 8.2L22.5 10.5"/>',
        enviar: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
        trocar: '<path d="M3 7h17M16 3l4 4-4 4M21 17H4M8 13l-4 4 4 4"/>',
        repetir: '<path d="M17 2.5l3.5 3.5-3.5 3.5"/><path d="M3.5 11.5V10a4 4 0 0 1 4-4h13"/><path d="M7 21.5L3.5 18 7 14.5"/><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>',
        envelopeCheck: '<path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/><path d="M3 7l9 6 9-6M15 18l2 2 4-4"/>',
        envelopeX: '<path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/><path d="M3 7l9 6 9-6M16 16l4 4M20 16l-4 4"/>',
        codigoBarras: '<path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14"/>',
        engrenagem: '<path d="M10.58 4.84L10.82 2.07A10 10 0 0 1 13.18 2.07L13.42 4.84A7.3 7.3 0 0 1 16.06 5.93L18.19 4.15A10 10 0 0 1 19.85 5.81L18.07 7.94A7.3 7.3 0 0 1 19.16 10.58L21.93 10.82A10 10 0 0 1 21.93 13.18L19.16 13.42A7.3 7.3 0 0 1 18.07 16.06L19.85 18.19A10 10 0 0 1 18.19 19.85L16.06 18.07A7.3 7.3 0 0 1 13.42 19.16L13.18 21.93A10 10 0 0 1 10.82 21.93L10.58 19.16A7.3 7.3 0 0 1 7.94 18.07L5.81 19.85A10 10 0 0 1 4.15 18.19L5.93 16.06A7.3 7.3 0 0 1 4.84 13.42L2.07 13.18A10 10 0 0 1 2.07 10.82L4.84 10.58A7.3 7.3 0 0 1 5.93 7.94L4.15 5.81A10 10 0 0 1 5.81 4.15L7.94 5.93A7.3 7.3 0 0 1 10.58 4.84z"/><circle cx="12" cy="12" r="3"/>',
        calculadora: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 14.5h.01M12 14.5h.01M16 14.5h.01M8 18h.01M12 18h.01M16 18h.01"/>',
        caminhao: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
        planilha: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 11h6v7H9zM9 14.5h6M12 11v7"/>',
        pdf: '<path d="M5 3h10l4 4v14H5zM15 3v4h4M10 18v-8h2.5a2.5 2.5 0 0 1 0 5H10"/>',
        txt: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><text x="12" y="17.8" text-anchor="middle" textLength="8.8" lengthAdjust="spacingAndGlyphs" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="7.6" fill="currentColor" stroke="none">TXT</text>',
        word: '<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 10.5l1.7 7 2.3-5 2.3 5 1.7-7"/>',
        calendarioRelogio: '<path d="M11 21H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 10h16M8 3v4M14 3v4"/><circle cx="17" cy="17" r="4.5"/><path d="M17 15v2l1.3 1"/>',
        envelopes: '<rect x="2" y="7" width="16" height="12" rx="2"/><path d="M2 9l8 5 8-5M6 4h14a2 2 0 0 1 2 2v9"/>',
        sped: '<path d="M3 5.5h7M5 8.5h5" class="dt-k-texto" opacity=".5" stroke-width="1.6"/><circle cx="15" cy="7" r="4.2" class="dt-k-texto" opacity=".5" stroke-width="1.6"/><text x="12" y="22.5" text-anchor="middle" textLength="23" lengthAdjust="spacingAndGlyphs" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11.5" fill="currentColor" stroke="none">SPED</text>',
        malaDireta: '<path d="M3 2h5.5L11 4.5V12H3z"/><path d="M8.5 2v2.5H11"/><rect x="10" y="14" width="12" height="8" rx="1.5"/><path d="M10 15.5l6 3.5 6-3.5"/><path d="M13.5 5.5H15a3 3 0 0 1 3 3V11M16 9.3l2 2 2-2"/>',
        planilhaDetalhada: '<rect x="2.5" y="3.5" width="19" height="17" rx="1.5"/><path d="M2.5 8h19M2.5 14.5h19M9 8v12.5M15.5 8v12.5"/>',
        positivo: '<path d="M7 11v10H3V11zM7 11l4-8a2.5 2.5 0 0 1 2.5 2.5V9h5.2a2 2 0 0 1 2 2.3l-1.3 7.5a2.5 2.5 0 0 1-2.5 2.2H7"/>',
        cancelar: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
        exportar: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
        porcentagem: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
        cadeadoAberto: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.7-1.5M12 15v2"/>',
        play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/>',
        parar: '<circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/>',
        duplicar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
        usuarioX: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6 1.4 0 2.6.2 3.6.7M16 15l5 5M21 15l-5 5"/>',
        organograma: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
        gota: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
        volante: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3.5 11c3-1 5.5-1.5 8.5-1.5s5.5.5 8.5 1.5M10.5 13.5L8 20.5M13.5 13.5l2.5 7"/>',
        alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
        pasta: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
        pastaAberta: '<path d="M3 18V6a1 1 0 0 1 1-1h5l2 2h7a1 1 0 0 1 1 1v2"/><path d="M3 18l2.6-7.3a1 1 0 0 1 .9-.7H21a.8.8 0 0 1 .8 1L19.4 18.3a1 1 0 0 1-.9.7H4a1 1 0 0 1-1-1z"/>',
        aperto: '<path d="M2 12l3-6 3 1 3-2 3 1M22 12l-3-6-3.5 1.2"/><path d="M5 6l-3 6 2 2M19 6l3 6-3.5 3"/><path d="M11 5L7.5 9a1.3 1.3 0 0 0 1.8 1.9L12 8.5l5.5 5.5a1.3 1.3 0 0 1-1.8 1.9l-1.5-1.5 1 1a1.3 1.3 0 0 1-1.8 1.9l-1-1 .5.5a1.3 1.3 0 0 1-1.8 1.9L8 15.5 4 14"/>',
        monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
        setaCima: '<circle cx="12" cy="12" r="9"/><path d="M12 16.5v-9M8 11l4-4 4 4"/>',
        setaBaixo: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v9M8 13l4 4 4-4"/>',
        download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
        grafico: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
        balanca: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-2.5 6a2.5 2 0 0 0 5 0zM19 7l-2.5 6a2.5 2 0 0 0 5 0z"/>',
        sair: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5"/><path d="M15 8l4 4-4 4M19 12H9"/>',
        imprimir: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="1.5"/><path d="M6 14h12v7H6z"/>',
        // documento + impressora: impressão da OS (IcoPrintOS), diferente da impressora sozinha da NF (IcoPrint)
        imprimirDoc: '<path d="M9 20H3V2h8l4 4v4"/><path d="M11 2v4h4M6 8h3M6 12h2"/><path d="M14 13v-2h6v2"/><rect x="11" y="13" width="12" height="6" rx="1.2"/><path d="M14 17h6v5h-6z"/>',
        setaPerspectiva: '<path d="M10.5 2.5h3.5l.8 8.5h5.7L12 21.5 3.5 11h6.2z"/><path d="M14 2.5l.8 8.5"/><path d="M12.2 2.5L12 21.5" stroke-width="1" opacity=".5"/>',
        documentoBusca: '<path d="M13 3H5v17h6"/><path d="M13 3l4 4v3"/><circle cx="15.5" cy="15.5" r="3.5"/><path d="M18 18l3 3M8 8h3M8 11.5h2.5"/>',
        sacoDinheiro: '<path d="M9 6h6l-1.5-3h-3zM9 6c-4 3-5.5 6.5-5.5 9.5C3.5 19 6 21 12 21s8.5-2 8.5-5.5c0-3-1.5-6.5-5.5-9.5"/><path d="M14 11.5c-.4-.8-1.2-1.2-2-1.2-1.3 0-2.2.6-2.2 1.6s1 1.3 2.2 1.6 2.3.7 2.3 1.7-1 1.6-2.3 1.6c-1 0-1.9-.5-2.3-1.3M12 9v1.3M12 16.8v1.2"/><path d="M20 2.5v3M18.5 4h3M3.5 3v2.5M2.3 4.2h2.5" stroke-width="1.5"/>',
        // saldo do documento controlado: saco cheio (total) e pela metade (parcial); sem saldo, o saco vazio
        sacoDinheiroCheio: '<path d="M9 6c-4 3-5.5 6.5-5.5 9.5C3.5 19 6 21 12 21s8.5-2 8.5-5.5c0-3-1.5-6.5-5.5-9.5z" fill="currentColor" stroke="none" opacity=".55"/><path d="M9 6h6l-1.5-3h-3zM9 6c-4 3-5.5 6.5-5.5 9.5C3.5 19 6 21 12 21s8.5-2 8.5-5.5c0-3-1.5-6.5-5.5-9.5"/><path d="M14 11.5c-.4-.8-1.2-1.2-2-1.2-1.3 0-2.2.6-2.2 1.6s1 1.3 2.2 1.6 2.3.7 2.3 1.7-1 1.6-2.3 1.6c-1 0-1.9-.5-2.3-1.3M12 9v1.3M12 16.8v1.2"/><path d="M20 2.5v3M18.5 4h3M3.5 3v2.5M2.3 4.2h2.5" stroke-width="1.5"/>',
        sacoDinheiroMeio: '<path d="M4 13C3.7 13.9 3.5 14.7 3.5 15.5C3.5 19 6 21 12 21s8.5-2 8.5-5.5c0-.8-.2-1.6-.5-2.5z" fill="currentColor" stroke="none" opacity=".55"/><path d="M9 6h6l-1.5-3h-3zM9 6c-4 3-5.5 6.5-5.5 9.5C3.5 19 6 21 12 21s8.5-2 8.5-5.5c0-3-1.5-6.5-5.5-9.5"/><path d="M14 11.5c-.4-.8-1.2-1.2-2-1.2-1.3 0-2.2.6-2.2 1.6s1 1.3 2.2 1.6 2.3.7 2.3 1.7-1 1.6-2.3 1.6c-1 0-1.9-.5-2.3-1.3M12 9v1.3M12 16.8v1.2"/><path d="M20 2.5v3M18.5 4h3M3.5 3v2.5M2.3 4.2h2.5" stroke-width="1.5"/>',
        mapa: '<path d="M3 7l5-2 6 2 6-2v13l-6 2-6-2-5 2z"/><path d="M8 5v13M14 7v4"/><path d="M17 20.5s-3.5-3.2-3.5-5.8a3.5 3.5 0 0 1 7 0c0 2.6-3.5 5.8-3.5 5.8z" class="dt-k-vermelho"/><circle cx="17" cy="14.7" r=".9" class="dt-k-vermelho"/>',
        livro: '<path d="M7 3h12l-3 15H4z"/><path d="M4 18l-.3 1.5c-.2 1 .4 1.5 1.3 1.5h11l3-15"/><path d="M9 7.5h6"/>',
        carroEntrega: '<path d="M3 15l1.3-3.5h7.4L13 15" class="dt-k-azul"/><rect x="2" y="15" width="12" height="4" rx="1.2" class="dt-k-azul"/><path d="M4.5 19v1.5M11.5 19v1.5" class="dt-k-azul"/><path d="M10 8a6 6 0 0 1 10.5 1.5M21 5v4.5h-4.5"/>',
        quebraCabeca: '<path d="M4 8h4a2.5 2.5 0 1 1 5 0h4v4a2.5 2.5 0 1 1 0 5v4h-4.5a2.5 2.5 0 1 0-4.5 0H4v-4.5a2.5 2.5 0 1 0 0-4.5z"/>',
        reciclar: '<path d="M8.61 9.48L12 3.6L13.04 5.4M17.09 12.42L20.49 18.3L18.4 18.3M10.3 18.3L3.51 18.3L4.55 16.5"/><path d="M15.54 9.73L10.62 6.8L15.47 4zM13.4 18.3L18.4 15.5L18.4 21.1zM7.05 12.17L6.98 17.9L2.13 15.1z" fill="currentColor" stroke-width="1.2"/>',
        rodaCores: '<g stroke-width="4.5" stroke-linecap="butt"><path d="M12 4.5a7.5 7.5 0 0 1 6.5 3.75" class="dt-k-vermelho"/><path d="M18.5 8.25a7.5 7.5 0 0 1 0 7.5" class="dt-k-amarelo"/><path d="M18.5 15.75A7.5 7.5 0 0 1 12 19.5" class="dt-k-verde"/><path d="M12 19.5a7.5 7.5 0 0 1-6.5-3.75" class="dt-k-ciano"/><path d="M5.5 15.75a7.5 7.5 0 0 1 0-7.5" class="dt-k-azul"/><path d="M5.5 8.25A7.5 7.5 0 0 1 12 4.5" class="dt-k-magenta"/></g>',
        nuvemTroca: '<path d="M7 19a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.2A4 4 0 0 1 17.5 19z"/><path d="M8.5 12.5h7l-2-2M15.5 15.5h-7l2 2"/>',
        balde: '<path d="M4.5 8h15l-2 13h-11z"/><path d="M4.5 8a7.5 6 0 0 1 15 0" stroke-width="1.6"/><path d="M6 12.5c2 1 4 1 6 0s4-1 6 0" class="dt-k-ciano"/>',
        pix: '<path d="M12 2.8l3.3 3.3-2 2a1.9 1.9 0 0 1-2.6 0l-2-2zM12 21.2l-3.3-3.3 2-2a1.9 1.9 0 0 1 2.6 0l2 2zM2.8 12l3.3-3.3h1.3l2.6 2.6a1 1 0 0 1 0 1.4l-2.6 2.6H6.1zM21.2 12l-3.3 3.3h-1.3l-2.6-2.6a1 1 0 0 1 0-1.4l2.6-2.6h1.3z" fill="currentColor" stroke-width="1.4"/>',
        globoUpload: '<path d="M15.4 10A6.5 6.5 0 1 0 10 15.4" class="dt-k-azul" stroke-width="1.6"/><path d="M2.5 9h5M9 2.5C7.3 4.3 6.5 6.5 6.5 9" class="dt-k-azul" stroke-width="1.6"/><path d="M10 10h8.5l2.5 2.5V22H10z"/><path d="M15.5 20v-6M13 16.5l2.5-2.5 2.5 2.5"/>',
        documentosSeta: '<g class="dt-k-texto" opacity=".6"><path d="M7.5 16.5h-5v-14h7l3.5 3.5"/><path d="M10.5 9V7h7l4 4v10.5h-11V17"/></g><path d="M5.5 13h11M13 9.5l3.5 3.5-3.5 3.5" stroke-width="2.6"/>',
        binoculo: '<circle cx="6.5" cy="16" r="4"/><circle cx="17.5" cy="16" r="4"/><path d="M10.5 16h3M3 14.5l2-8h3l1.5 7M21 14.5l-2-8h-3l-1.5 7M10 9h4"/>',
        fsMais: '<text x="1" y="21" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="19" letter-spacing="-1" fill="currentColor" stroke="none" class="dt-k-azul">fs</text><path d="M20 2.5v7M16.5 6h7" class="dt-k-vermelho" stroke-width="2.6" stroke-linecap="butt"/>',
        pacoteEntrega: '<path d="M3 11l9 4 9-4v6.5l-9 4-9-4zM12 15v6.5M3 11l4-2M17 9l4 2M12 11V2.5M8.5 6L12 2.5 15.5 6"/>',
        usuarioSeta: '<circle cx="8" cy="7.5" r="3.5"/><path d="M1.5 20c0-4 3-6.5 6.5-6.5 1.6 0 3 .5 4 1.3"/><path d="M14 16h8M19 13l3 3-3 3"/>',
        movimento: '<rect x="3" y="4" width="13" height="16" rx="1.5"/><path d="M6.5 8.5h6M6.5 12h6M6.5 15.5h3"/><path d="M14 14h8M19 11l3 3-3 3"/>',
        chaveMartelo: '<g class="dt-k-texto" opacity=".6"><path d="M22.11 4.59L19.02 4.98L19.41 1.89A3.6 3.6 0 1 0 22.11 4.59z"/><path d="M16 8L5 19" stroke-width="2.6"/></g><path d="M19.6 19.6L10.4 10.4" stroke-width="2.6"/><path d="M4.2 8.4l4.2-4.2 1.4 1.4 1.8-.6 1.8 1.8-5.6 5.6-1.8-1.8.6-1.8z" class="dt-k-texto" opacity=".75" fill="currentColor" stroke-width="1.2"/>',
        chassi: '<path d="M9.5 2.5l-1 4v11l1 4M14.5 2.5l1 4v11l-1 4M8.5 9h7M8.5 14.5h7"/><rect x="3" y="4.5" width="3.5" height="5" rx="1" fill="currentColor"/><rect x="17.5" y="4.5" width="3.5" height="5" rx="1" fill="currentColor"/><rect x="3" y="14.5" width="3.5" height="5" rx="1" fill="currentColor"/><rect x="17.5" y="14.5" width="3.5" height="5" rx="1" fill="currentColor"/><path d="M6.5 7h2M15.5 7h2M6.5 17h2M15.5 17h2"/>',
        varinha: '<path d="M3.5 20.5l9.6-9.6"/><path d="M16.5 2.5L17.7 5.8L21.3 6.0L18.5 8.1L19.4 11.5L16.5 9.6L13.6 11.5L14.5 8.1L11.7 6.0L15.3 5.8z"/><path d="M6 5.5v2M5 6.5h2M20.5 15v2M19.5 16h2"/>',
        clipe: '<path d="M20.5 11.5l-8.4 8.4a5.2 5.2 0 0 1-7.4-7.4l8.6-8.6a3.5 3.5 0 0 1 4.9 4.9l-8.5 8.5a1.7 1.7 0 0 1-2.5-2.5l7.9-7.8"/>',
        cerquilha: '<path d="M10 3.5L8 20.5M16 3.5l-2 17M4.5 9h15.5M4 15h15.5"/>',
        // fita de filme atrás (cor do texto) e o play na frente
        filmePlay: '<g class="dt-k-texto" opacity=".6" stroke-width="1.5"><rect x="2.5" y="4" width="19" height="16" rx="1.5"/><path d="M6.5 4v16M17.5 4v16M2.5 8h4M2.5 12h4M2.5 16h4M17.5 8h4M17.5 12h4M17.5 16h4"/></g><path d="M10 8.5v7l5-3.5z" fill="currentColor" stroke-width="1.5"/>',
        // folha (cor do texto) com "CFOP" escrito na cor do ícone
        folhaCfop: '<path class="dt-k-texto" opacity=".6" stroke-width="1.5" d="M3.5 2.5h12l5 5v14h-17zM15.5 2.5v5h5"/><text x="12" y="16.6" text-anchor="middle" textLength="14" lengthAdjust="spacingAndGlyphs" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="7.4" fill="currentColor" stroke="none">CFOP</text>',
        // carrinho com check (Comprar Serviço Adicional), quadro com paisagem (imagem) e o texto ABC (Classificação ABC)
        carrinhoCheck: '<path d="M2.5 4H5l2.5 11h11l1-3.5M6 8h4.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/><path d="M13 6.5l3 3 5.5-6" stroke-width="2.2"/>',
        imagem: '<rect class="dt-k-texto" opacity=".6" x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M3.5 18.5l5.5-5.5 3.5 3.5 3-3 5 5"/>',
        textoAbc: '<text x="12" y="16.2" text-anchor="middle" textLength="21" lengthAdjust="spacingAndGlyphs" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11.5" fill="currentColor" stroke="none">ABC</text>',
        xGrosso: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13" stroke-width="4.2"/>',
        carrinhoX: '<path d="M2.5 4H5l2.5 11h11l1-3.5M6 8h5M15 3l6 6M21 3l-6 6"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
        telefoneX: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2zM15 3l6 6M21 3l-6 6"/>',
        pacoteReceber: '<path d="M3 11l9 4 9-4v6.5l-9 4-9-4zM12 15v6.5M3 11l4-2M17 9l4 2M12 2.5V11M8.5 7.5L12 11l3.5-3.5"/>',
        sinalLosango: '<path d="M12 2.5L21.5 12 12 21.5 2.5 12z"/>',
        sinalTriangulo: '<path d="M12 3L21.5 20H2.5z"/>',
        sinalQuadrado: '<rect x="4" y="4" width="16" height="16" rx="1"/>',
        sinalVazio: '<circle cx="12" cy="12" r="8.5"/>',
        sinalTraco: '<path d="M4 12h16"/>',
        bandeiraTriangular: '<path d="M5 21V3l15 6-15 6"/>',
        bandeiraDupla: '<path d="M5 21.5V3h14v6H5M5 13h14v6H5"/>',
        refazer: '<path d="M15 4l5 5-5 5M20 9H9a5 5 0 0 0 0 10h3"/>',
        pergunta: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12.4 12 14M12 17.3v.01"/>',
        desvincular: '<path d="M8 11l-4 4a3.5 3.5 0 0 0 5 5l4-4M11 8l4-4a3.5 3.5 0 0 1 5 5l-4 4M5 5l2 2M17 17l2 2"/>',
        etiquetaBarras: '<path d="M3 5h13l5 5v9H3zM7 9v6M10.5 9v6M14 9v6M17.5 12v3"/>',
        calendarioFeriado: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="2.5"/>',
        relogioSimples: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l4 2.5"/>',
        calendarioLapis: '<path d="M10 21H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.5M3 10h13M8 3v4M16 3v4"/><path d="M13 21.5l.8-3.3 6-6 2.5 2.5-6 6z" fill="currentColor" stroke-width="1.2"/>',
        predioCheck: '<path d="M3.5 21V3h10v18M1.5 21h14M7 21v-3.5h3V21M7 7h.01M10 7h.01M7 10.5h.01M10 10.5h.01M7 14h.01M10 14h.01"/><path d="M16 10.5l2.2 2.2 4-4.4" stroke-width="2.4"/>',
        carroAlerta: '<g class="dt-k-azul"><path d="M10 7H6.2L4 13.5"/><rect x="2" y="13.5" width="17" height="6" rx="1.5"/><path d="M5 19.5v2M16 19.5v2M5.8 16.5h.01M15.2 16.5h.01"/></g><path d="M17 1.8L22.6 11H11.4zM16.2 4.8v3.2h1.6V4.8zM16.2 9v1.5h1.6V9z" fill="currentColor" fill-rule="evenodd" stroke="none"/>',
        olhoRiscado: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
        despertador: '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 2M4 6l3-3M20 6l-3-3M7.5 19.5L6 21M16.5 19.5L18 21"/>',
        caixaEntrada: '<path d="M8 9H5l-2 5v6h18v-6l-2-5h-3"/><path d="M3 14h5l1.5 2.5h5L16 14h5"/><path d="M12 3v9M8.5 8.5l3.5 3.5 3.5-3.5"/>',
        lista: '<path d="M9.5 6H21M9.5 12H21M9.5 18H21"/><path d="M4.5 6v.01M4.5 12v.01M4.5 18v.01" stroke-width="4"/>',
    };
    const SVG_ATRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    // <svg> do ícone como elemento (sem innerHTML, que gera aviso na validação do AMO). Cada ícone é lido uma
    // vez pelo DOMParser e clonado com importNode, porque cada tela é um iframe com o próprio document.
    const svgModelos = new Map();
    function svgIconeEl(doc, nome) {
        let modelo = svgModelos.get(nome);
        if (!modelo) {
            const xml = `<svg xmlns="http://www.w3.org/2000/svg" class="dt-svg" ${SVG_ATRS} aria-hidden="true" focusable="false">${ICONES[nome] || ''}</svg>`;
            modelo = new DOMParser().parseFromString(xml, 'image/svg+xml').documentElement;
            if (modelo.namespaceURI !== 'http://www.w3.org/2000/svg' || modelo.localName !== 'svg') {
                console.warn('[Dealer/Tema] ícone com XML inválido:', nome);
                modelo = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" class="dt-svg" ${SVG_ATRS} aria-hidden="true" focusable="false"/>`, 'image/svg+xml').documentElement;
            }
            svgModelos.set(nome, modelo);
        }
        if (!svgEnquadrados.has(nome) && enquadrar(doc, modelo)) svgEnquadrados.add(nome);
        return doc.importNode(modelo, true);
    }
    // Desenho que usa pouco da grade 24x24 (setas, chevrons, pontos) fica pequeno perto da imagem original: mede o
    // desenho uma vez (precisa estar num documento renderizado) e, se ocupa menos de ~19 de 24, amplia pelo viewBox
    // (até 1,5x, centrado no desenho), afinando o traço na mesma proporção. Devolve false se não deu para medir
    // (documento sem layout ainda): tenta de novo na próxima vez.
    const svgEnquadrados = new Set();
    function enquadrar(doc, modelo) {
        let t = null;
        try {
            const raiz = doc.body || doc.documentElement;
            if (!raiz) return false;
            t = doc.importNode(modelo, true);
            t.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:24px;height:24px;visibility:hidden');
            raiz.appendChild(t);
            const b = t.getBBox();
            if (!b.width && !b.height) return !modelo.firstChild;   // vazio de verdade: nada a fazer
            const lado = Math.max(b.width, b.height) + 2;
            if (lado < 19) {
                const z = Math.min(1.5, 21 / lado), v = 24 / z, arred = n => Math.round(n * 100) / 100;
                modelo.setAttribute('viewBox', `${arred(b.x + b.width / 2 - v / 2)} ${arred(b.y + b.height / 2 - v / 2)} ${arred(v)} ${arred(v)}`);
                modelo.setAttribute('stroke-width', String(arred(2 / z)));
                modelo.setAttribute('data-dt-zoom', String(arred(z)));
            }
            return true;
        } catch (e) {
            return false;
        } finally {
            if (t && t.parentNode) t.parentNode.removeChild(t);
        }
    }
    // campos de texto (input de texto, textarea, select), menos os do ExtJS e os que o site destaca com cor própria
    const CAMPOS_TEXTO = ['input:not([type]),input:is([type="text" i],[type="password" i],[type="search" i],[type="email" i],[type="number" i],[type="tel" i],[type="url" i],[type="date" i],[type="time" i],[type="datetime-local" i])', 'textarea', 'select'];
    const CAMPOS_FORA = ':not(.x-form-field,.WarningAttribute,.ErrorAttribute,.AttAlterado,.BlobContentAttAlterado)';
    const camposTexto = estado => CAMPOS_TEXTO.map(t => `:is(${t})${CAMPOS_FORA}${estado}`).join(',');
    // máscara CSS: o elemento pinta background-color (currentColor) só onde o ícone tem traço
    const BANDEIRA_BR = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 14"><rect width="20" height="14" rx="1.6" fill="#009c3b"/><path d="M10 1.7 18 7l-8 5.3L2 7z" fill="#ffdf00"/><circle cx="10" cy="7" r="3.3" fill="#002776"/><path d="M6.85 6.2c2.3-.55 4.6-.15 6.35 1.05" fill="none" stroke="#fff" stroke-width=".75"/></svg>');
    function mascaraUrl(nome) {
        return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${SVG_ATRS.replace('stroke-width="2"', 'stroke-width="2.3"')}>${ICONES[nome]}</svg>`)}")`;
    }
    function mascara(nome, tam) {
        const u = mascaraUrl(nome);
        return `-webkit-mask:${u} center/${tam} no-repeat;mask:${u} center/${tam} no-repeat;`;
    }

