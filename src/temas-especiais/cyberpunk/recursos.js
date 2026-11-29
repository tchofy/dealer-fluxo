    // Fonte do esquema 'cyberpunk': Rajdhani 600/700 (só latim), embutida para não buscar nada fora do portal.
    // Rajdhani: Copyright (c) 2014, Indian Type Foundry. Licença SIL Open Font License 1.1 (permite embutir e redistribuir).
    // Colunas de códigos nas bordas do esquema 'cyberpunk' (como os mostradores do jogo): dois caracteres por linha, com
    // opacidades diferentes e algumas linhas vazias. Sorteio fixo, desenhado aqui.
    function codigosSvg(semente) {
      let s = semente;
      const sorte = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      const C = '0123456789ABCDEF', OP = [.14, .24, .36, .52, .78];
      let t = '';
      for (let i = 0; i < 64; i++) {
        if (sorte() < .2) continue;
        const txt = C[Math.floor(sorte() * 16)] + C[Math.floor(sorte() * 16)];
        t += `<text x="0" y="${i * 11 + 9}" fill-opacity="${OP[Math.floor(sorte() * OP.length)]}">${txt}</text>`;
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="704"><g fill="#ff5f56" font-family="Consolas,'DejaVu Sans Mono',monospace" font-size="8.5" font-weight="700">${t}</g></svg>`;
      return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }
    const FONTE_CYBERPUNK = `@font-face{font-family:'DT Rajdhani';font-style:normal;font-weight:600;font-display:swap;src:url(@fonte:rajdhani-600.woff2@) format('woff2')}@font-face{font-family:'DT Rajdhani';font-style:normal;font-weight:700;font-display:swap;src:url(@fonte:rajdhani-700.woff2@) format('woff2')}`;

