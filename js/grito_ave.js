// Araras e tucanos: gritos calculados aqui, sem gravação. Pulso rouco (a garganta "raspa" ~75 vezes por segundo) passando por três ressonâncias de bico
"use strict";
const GritoAve = {
  // cada sílaba: [começo, duração, tom inicial, tom do meio, tom final, força]
  JEITOS: {
    arara: [[[0, .52, 520, 760, 430, 1]], [[0, .3, 560, 800, 520, .85], [.36, .5, 540, 780, 400, 1]], [[0, .2, 600, 720, 560, .7], [.24, .2, 600, 740, 540, .8], [.5, .56, 560, 820, 390, 1]]],
    tucano: [[[0, .13, 330, 380, 300, .9], [.27, .13, 330, 385, 300, 1], [.54, .13, 325, 380, 295, 1], [.81, .14, 320, 370, 285, .9]], [[0, .13, 340, 395, 305, 1], [.3, .13, 335, 385, 300, 1], [.6, .15, 325, 375, 290, .9]]]
  },
  faz(ave, n, SR) {
    const S = this.JEITOS[ave][n], fim = Math.max(...S.map(s => s[0] + s[1])) + .05, N = Math.ceil(fim * SR), o = new Float32Array(N), ar = ave === "arara", F = ar ? [[1150, 5, 1], [2150, 6, 1.25], [3400, 7, .8]] : [[700, 4, 1], [1300, 5, .8], [2300, 5, .3]]; let sem = 7 + n * 131 + (ar ? 0 : 57); const al = () => (sem = (sem * 16807) % 2147483647) / 2147483647 * 2 - 1;
    for (const [t0, d, fa, fm, fb, v] of S) {
      const a = Math.floor(t0 * SR), q = Math.floor(d * SR); let fase = 0, raspa = 0, jit = 0, ar1 = 0; for (let i = 0; i < q && a + i < N; i++) {
        const u = i / q, m = ar ? .22 : .4, f0 = u < m ? fa + (fm - fa) * Math.sin(u / m * 1.5708) : fm + (fb - fm) * ((u - m) / (1 - m)) ** 1.6; jit += (al() * .05 - jit) * .02; fase += f0 * (1 + jit) / SR; raspa += (ar ? 74 + 22 * Math.sin(u * 9) : 46) / SR; ar1 += (al() - ar1) * .7;
        const p = fase % 1, dente = p < .18 ? 1 - p * 7 : -.26 + (p - .18) * .32, r = raspa % 1, rouco = ar ? .34 + .66 * Math.max(0, 1 - r * 1.5) : .25 + .75 * Math.max(0, 1 - r * 2), env = Math.min(1, i / (SR * (ar ? .022 : .008))) * Math.min(1, (q - i) / (SR * (ar ? .11 : .045))); o[a + i] += (dente + ar1 * (ar ? .42 : .12) + Math.sin(fase * 3.1416) * (ar ? .3 : 0)) * rouco * env * v;
      }
    }
    const s = new Float32Array(N); for (const [f, Q, g] of F) { const w = 6.2832 * f / SR, al2 = Math.sin(w) / (2 * Q), a0 = 1 + al2, b0 = al2 / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al2) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < N; i++) { const x = o[i], y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; s[i] += y * g * 2.6; } }
    let mx = 0; for (let i = 0; i < N; i++) { s[i] = Math.tanh((s[i] + o[i] * .16) * 1.7); mx = Math.max(mx, Math.abs(s[i])); } for (let i = 0; i < N; i++) s[i] *= .9 / mx; return s;
  }
};