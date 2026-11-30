    // ------------------------------------------------------------------------------------------------
    // Cores
    // ------------------------------------------------------------------------------------------------
    function hexParaRgb(h) {
        h = h.slice(1);
        if (h.length === 3 || h.length === 4) h = h.split('').map(x => x + x).join('');
        const n = parseInt(h.slice(0, 6), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255, h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1];
    }
    function hslParaRgb(h, s, l) {
        s /= 100; l /= 100;
        const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
        const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
        return [f(0) * 255, f(8) * 255, f(4) * 255];
    }
    let ctxCor = null;
    const cacheNomes = new Map();
    // Nome de cor CSS ("white", "gray"...) -> rgb, usando um canvas (evita embutir a lista de nomes)
    function corPorNome(nome) {
        nome = nome.toLowerCase();
        if (cacheNomes.has(nome)) return cacheNomes.get(nome);
        let r = null;
        if (!/^(transparent|currentcolor|inherit|initial|unset|revert|none)$/.test(nome)) {
            if (!ctxCor) ctxCor = document.createElement('canvas').getContext('2d');
            ctxCor.fillStyle = '#010203';
            ctxCor.fillStyle = nome;
            const v = ctxCor.fillStyle;
            if (v !== '#010203' || nome === '#010203') r = v.startsWith('#') ? hexParaRgb(v) : null;
        }
        cacheNomes.set(nome, r);
        return r;
    }
    function lerCor(s) {
        s = s.trim();
        if (s[0] === '#') return hexParaRgb(s);
        let m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
        if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4])];
        m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
        if (m) return [...hslParaRgb(+m[1], +m[2], +m[3]), m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4])];
        return corPorNome(s);
    }
    function corCss(c) {
        const r = Math.round(c[0]), g = Math.round(c[1]), b = Math.round(c[2]);
        if (c[3] >= 1) return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
        return `rgba(${r}, ${g}, ${b}, ${+c[3].toFixed(3)})`;
    }
    function misturar(a, b, t) {
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 1];
    }
    // OKLab: luminosidade (L 0..1), croma e matiz perceptuais
    function oklab(c) {
        const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        const r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
        const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
        const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
        const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
        const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
        const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
        const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
        return { L, C: Math.hypot(A, B), H: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
    }

