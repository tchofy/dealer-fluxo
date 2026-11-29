
    // Palmeiras em silhueta (fundo do esquema 'vice'): duas palmeiras desenhadas aqui, sem imagem externa e sem contorno
    // (só preenchimento, pouco mais clara que o fundo). Cada folha é uma curva com folíolos dos dois lados, caindo com a gravidade.
    function palmeirasSvg(cor, espelhar) {
      const f1 = n => n.toFixed(1);
      const palmeira = (x, base, alt, incl, esc) => {
        const tx = x + incl, ty = base - alt, w0 = 7 * esc, w1 = 3.2 * esc;
        let d = `M${f1(x - w0)} ${base}C${f1(x - w0 + incl * .2)} ${f1(base - alt * .45)} ${f1(tx - w1 - incl * .15)} ${f1(ty + alt * .3)} ${f1(tx - w1)} ${f1(ty)}`
          + `L${f1(tx + w1)} ${f1(ty)}C${f1(tx + w1 - incl * .1)} ${f1(ty + alt * .3)} ${f1(x + w0 + incl * .25)} ${f1(base - alt * .45)} ${f1(x + w0)} ${base}Z`;
        let raque = '';
        // folhas: ângulo de saída, comprimento, caimento da ponta
        const folhas = [[-176, 175, 120], [-158, 165, 70], [-132, 135, 30], [-100, 95, 15], [-70, 115, 25], [-42, 150, 50], [-18, 170, 95], [-2, 160, 135],
          [165, 140, 150], [20, 135, 155], [125, 90, 120], [60, 95, 115]];
        for (const [ang, comp, cai] of folhas) {
          const a = ang * Math.PI / 180, L = comp * esc, C = cai * esc;
          const p0 = [tx, ty], p2 = [tx + Math.cos(a) * L, ty + Math.sin(a) * L + C];
          const p1 = [tx + Math.cos(a) * L * .55, ty + Math.sin(a) * L * .55 - 38 * esc];
          const B = t => [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
          raque += `M${f1(p0[0])} ${f1(p0[1])}Q${f1(p1[0])} ${f1(p1[1])} ${f1(p2[0])} ${f1(p2[1])}`;
          const n = 22;
          for (let i = 1; i <= n; i++) {
            const t = i / (n + 1), [px, py] = B(t), [qx, qy] = B(Math.min(1, t + .045));
            let dx = qx - px, dy = qy - py; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
            const len = (58 - 40 * t) * esc * (0.85 + 0.15 * Math.sin(i * 2.3));
            for (const lado of [1, -1]) {
              // folíolo: aponta para fora e para trás/baixo (gravidade)
              let ox = -dy * lado, oy = dx * lado;
              let vx = ox * .55 + dx * .5, vy = oy * .55 + dy * .5 + .75; const vm = Math.hypot(vx, vy); vx /= vm; vy /= vm;
              const ex = px + vx * len, ey = py + vy * len;
              d += `M${f1(px - dx * 3 * esc)} ${f1(py - dy * 3 * esc)}Q${f1((px + ex) / 2 + ox * 3 * esc)} ${f1((py + ey) / 2 + oy * 3 * esc)} ${f1(ex)} ${f1(ey)}L${f1(px + dx * 4.5 * esc)} ${f1(py + dy * 4.5 * esc)}Z`;
            }
          }
        }
        const cocos = `<circle cx="${f1(tx - 4 * esc)}" cy="${f1(ty + 6 * esc)}" r="${f1(4 * esc)}"/><circle cx="${f1(tx + 4 * esc)}" cy="${f1(ty + 7 * esc)}" r="${f1(4 * esc)}"/><circle cx="${f1(tx)}" cy="${f1(ty + 10 * esc)}" r="${f1(3.5 * esc)}"/>`;
        return `<path d="${d}"/><path d="${raque}" fill="none" stroke="${cor}" stroke-width="${f1(2.4 * esc)}" stroke-linecap="round"/>${cocos}`;
      };
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 560"><g fill="${cor}"` + (espelhar ? ' transform="translate(560 0) scale(-1 1)"' : '') + '>'
        + palmeira(120, 560, 440, 60, 1.15) + palmeira(330, 560, 300, -40, .85) + '</g></svg>';
      return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }

    // Fonte de letreiro do esquema 'vice' (GTA VI): Anton (só latim), pesada e condensada, no lugar da Pricedown dos jogos
    // (que não é livre). Embutida para não buscar nada fora do portal.
    // Anton: Copyright (c) 2020, The Anton Project Authors. Licença SIL Open Font License 1.1 (permite embutir e redistribuir).
    const FONTE_GTA = `@font-face{font-family:'DT Anton';font-style:normal;font-weight:400;font-display:swap;src:url(@fonte:anton.woff2@) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212}`;

