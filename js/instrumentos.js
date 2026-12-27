// Instrumentos da trilha tribal: cada som é calculado aqui mesmo (FM, tabela de onda e ruído) e guardado como amostra curta de
// 22 kHz, como as baterias digitais dos cartuchos de 16 bits. Nada é gravação. Funciona também no Node, para medir sem ouvir.
"use strict";
const fazInstr = () => { // numa função com nome para o mesmo código rodar também numa linha separada (Worker), sem travar o jogo
  const SR = 22050, W = Math.PI * 2, exp = Math.exp, sin = Math.sin;
  let sem = 4711; const rnd = () => { sem ^= sem << 13; sem ^= sem >>> 17; sem ^= sem << 5; return sem / 2147483648; }; // ruído sempre igual: o teste mede o mesmo som que toca
  const novo = dur => new Float32Array(Math.round(dur * SR));
  // tambor e madeira: soma de modos [frequência, volume, queda em s]; "q" = quanto a afinação cai na batida
  function modos(b, L, q, tq) { for (const [f, a, d] of L) { let p = 0, dp = 0, e = a; const k = exp(-1 / SR / d); for (let i = 0; i < b.length && e > .0006; i++) { if (!(i & 15)) dp = W * f * (1 + (q || 0) * exp(-i / SR / (tq || .03))) / SR; p += dp; e *= k; b[i] += sin(p) * e; } } return b; }
  // ruído com filtro: tipo "g" (só grave), "a" (só agudo) ou "m" (faixa do meio)
  function sopro(b, v, d, tipo, f, res, ini, env) { let lo = 0, ba = 0, y = 0; const k = 1 - exp(-W * f / SR), g = 2 * sin(Math.PI * Math.min(f, 3500) / SR), q = res || .8; for (let i = Math.round((ini || 0) * SR), n = 0; i < b.length; i++, n++) { const t = n / SR, x = rnd(); let s; if (tipo === "m") { lo += g * ba; ba += g * (x - lo - q * ba); s = ba; } else { y += k * (x - y); s = tipo === "g" ? y * 2 : x - y; } const e = env ? env(t) : exp(-t / d); if (!env && e < .001) break; b[i] += s * v * e; } return b; }
  const sat = (b, k) => { for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * k); return b; };
  // uma volta da onda com os harmônicos pesados pela boca (formantes [centro, volume, largura]) ou por uma curva
  function onda(f, peso) { const N = 1024, T = new Float32Array(N + 1), M = Math.min(40, Math.floor(9000 / f)); for (let h = 1; h <= M; h++) { const a = peso(h, h * f); if (a < .002) continue; const fa = h * h * .7; for (let i = 0; i < N; i++) T[i] += a * sin(W * h * i / N + fa); } let p = 1e-6; for (let i = 0; i < N; i++) p = Math.max(p, Math.abs(T[i])); for (let i = 0; i < N; i++) T[i] /= p; T[N] = T[0]; return T; }
  const boca = L => (h, f) => { let a = .02; for (const [c, v, w] of L) a += v * exp(-(((f - c) / w) ** 2)); return a / Math.pow(h, .35); }, OH = boca([[430, 1, 130], [820, .55, 150], [2700, .1, 300]]), AH = boca([[700, 1, 170], [1120, .6, 190], [2500, .16, 320]]), UH = boca([[320, 1, 120], [800, .28, 150]]), EH = boca([[520, 1, 140], [1780, .55, 240], [2500, .3, 300]]);
  const le = (T, p) => { const x = (p - Math.floor(p)) * 1024, i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); };
  function vozes(b, f, T, n, at, o) { o = o || {}; for (let v = 0; v < n; v++) { let p = Math.abs(rnd()); const de = 1 + rnd() * .006, vb = 4.6 + rnd() * .8, fv = rnd() * 3, atr = Math.abs(rnd()) * .02; let dp = 0, e = 0, e1 = 0; for (let i = Math.ceil(atr * SR), c = 0; i < b.length; i++, c++) { if (!(c & 31)) { const t = c / SR, vi = 1 + sin(W * vb * t + fv) * .007 * Math.min(1, t / .4) - (o.sobe || 0) * exp(-t / .05), t1 = t + 32 / SR; dp = f * de * vi * (o.glis ? o.glis(t) : 1) / SR; e1 = (Math.min(1, t1 / at) * (o.env ? o.env(t1) : 1) / n - e) / 32; } p += dp; if (p >= 1) p -= 1; e += e1; const x = p * 1024, j = x | 0; b[i] += (T[j] + (T[j + 1] - T[j]) * (x - j)) * e; } } return b; } // tom e volume só mudam a cada 32 amostras: cinco vezes mais rápido no celular
  const grito = (T, f0, f1, dur) => b => { vozes(b, 1, T, 5, .012, { glis: t => f0 + (f1 - f0) * Math.min(1, t / dur), env: t => t < dur * .5 ? 1 : exp(-(t - dur * .5) / .06) }); sopro(b, .35, .07, "m", 1500, 1); return sat(b, 1.6); };

  // ---------------------------------------------------------------- percussão: [duração, volume na mistura, como faz]
  const PERC = {
    taiko: [1.1, .62, b => sat(sopro(modos(b, [[62, 1, .36], [99, .7, .22], [142, .5, .14], [190, .3, .1], [251, .14, .06]], .9, .034), .8, .022, "g", 1200), 2.2)],
    aro: [.12, .5, b => sopro(modos(b, [[830, 1, .03], [1290, .7, .022], [2140, .4, .012]]), .5, .007, "a", 2000)],
    surdo: [.7, .62, b => sat(sopro(modos(b, [[56, 1, .3], [91, .22, .1]], .75, .03), .2, .012, "g", 700), 1.4)],
    djB: [.45, .75, b => sat(sopro(modos(b, [[80, 1, .18], [158, .3, .08]], .8, .03), .3, .014, "g", 800), 1.4)],
    djO: [.36, .6, b => sopro(modos(b, [[258, 1, .12], [398, .55, .085], [520, .35, .055], [688, .2, .035]], .12, .02), .3, .01, "m", 2200)],
    djS: [.2, .72, b => modos(sopro(b, 1.3, .036, "m", 2300, .7), [[620, .5, .05], [935, .5, .04], [1490, .35, .026]])],
    cgL: [.4, .6, b => sopro(modos(b, [[182, 1, .19], [287, .35, .1], [418, .16, .06]], .1, .02), .2, .01, "m", 1500)],
    cgH: [.34, .55, b => sopro(modos(b, [[246, 1, .15], [387, .4, .085], [560, .2, .05]], .1, .02), .22, .01, "m", 1900)],
    cgM: [.12, .5, b => sopro(modos(b, [[262, 1, .035], [408, .5, .025]]), .5, .012, "m", 1700)],
    log1: [.4, .6, b => sopro(modos(b, [[164, 1, .15], [452, .34, .045], [886, .13, .018]], .03), .22, .006, "m", 1400)],
    log2: [.34, .58, b => sopro(modos(b, [[219, 1, .13], [604, .34, .04], [1182, .13, .016]], .03), .22, .006, "m", 1700)],
    maraca: [.1, .36, b => sopro(b, 1, 0, "a", 4200, 1, 0, t => t < .008 ? t / .008 : exp(-(t - .008) / .024))],
    guizo: [.3, .4, b => { for (let k = 0; k < 16; k++) sopro(b, .4 + Math.abs(rnd()) * .6, .007, "a", 4600, 1, Math.abs(rnd()) * .15 * (k / 16 + .3)); return modos(b, [[5150, .16, .08], [6720, .12, .06]]); }],
    agA: [.4, .32, b => modos(b, [[1180, 1, .15], [1752, .6, .1], [3315, .3, .05]])],
    agB: [.45, .34, b => modos(b, [[786, 1, .17], [1172, .6, .11], [2230, .3, .05]])],
    clave: [.12, .4, b => modos(b, [[2350, 1, .026], [3090, .3, .014]])],
    reco: [.26, .32, b => { sopro(b, 1, 0, "m", 2700, .5, 0, t => t < .22 ? .25 + .75 * ((t * (64 + t * 190)) % 1) : 0); return b; }],
    palma: [.24, .64, b => { for (const [t0, v] of [[0, .7], [.011, .8], [.024, 1]]) sopro(b, v, t0 > .02 ? .055 : .007, "m", 1250, .9, t0); return b; }],
    pisao: [.36, .68, b => sat(sopro(modos(b, [[68, 1, .11], [112, .5, .06]], .5, .02), .8, .03, "g", 1300), 1.6)],
    tamb: [.14, .42, b => sopro(modos(b, [[590, 1, .045], [948, .5, .03], [1420, .25, .016]], .06, .01), .5, .009, "a", 2500)],
    cuiA: [.2, .34, b => vozes(b, 1, onda(500, (h) => h > 7 ? 0 : 1 / h), 1, .012, { glis: t => 380 + 330 * Math.min(1, t / .11), env: t => t < .13 ? 1 : exp(-(t - .13) / .02) })],
    cuiB: [.24, .34, b => vozes(b, 1, onda(400, (h) => h > 7 ? 0 : 1 / h), 1, .012, { glis: t => 520 - 210 * Math.min(1, t / .16), env: t => t < .16 ? 1 : exp(-(t - .16) / .02) })],
    apito: [.4, .22, b => { let p = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, tr = .55 + .45 * sin(W * 31 * t); p += (2280 + 190 * tr) / SR; b[i] = sin(W * p) * tr * Math.min(1, t / .015) * Math.min(1, (.4 - t) / .04); } return sopro(b, .12, 0, "a", 3000, 1, 0, () => 1); }],
    gongo: [3, .55, b => { modos(b, [[97, 1, 1.5], [146, .55, 1.2], [212, .6, 1], [297, .42, .8], [413, .36, .55], [586, .26, .4], [794, .2, .3]], .01, .2); for (let i = 0; i < b.length; i++) b[i] *= .55 + .45 * Math.min(1, i / SR / .05); return sopro(b, .3, .05, "g", 1200); }],
    chuva: [3, .3, b => { let y = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, d = Math.min(1, t / .7) * Math.min(1, (3 - t) / 1.4); if (Math.abs(rnd()) < .02 * d + .004) y = rnd(); y *= .86; b[i] = y * d + rnd() * .05 * d; } return b; }],
    mar: [3.4, .4, b => { let y = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, d = Math.min(1, t / 1.3) * Math.min(1, (3.4 - t) / 2); y += (.03 + .14 * d) * (rnd() - y); b[i] = y * d * d * 3; } return b; }],
    bolha: [.4, .3, b => { for (const [t0, f] of [[0, 330], [.09, 460], [.2, 390]]) { let p = 0; for (let i = Math.round(t0 * SR); i < b.length; i++) { const t = i / SR - t0; p += W * f * (1 + t * 9) / SR; b[i] += sin(p) * exp(-t / .035) * Math.min(1, t / .004); } } return b; }],
    peito: [.6, .8, b => { for (const [t0, v] of [[0, 1], [.2, .7]]) { let p = 0; for (let i = Math.round(t0 * SR); i < b.length; i++) { const t = i / SR - t0; p += W * 50 * (1 + .7 * exp(-t / .02)) / SR; b[i] += sin(p) * v * exp(-t / .07); } } return sat(b, 1.4); }],
    hu: [.36, .75, grito(onda(125, UH), 158, 98, .3)], he: [.34, .7, grito(onda(180, EH), 236, 178, .28)], ho: [.6, .72, grito(onda(140, OH), 150, 132, .5)]
  };

  // ---------------------------------------------------------------- melódicos: [duração, volume, segura a nota?, como faz (f = frequência)]
  const curva = k => h => h > 24 ? 0 : 1 / Math.pow(h, k);
  const MEL = {
    marimba: [.9, .74, 0, (b, f) => { const d = .3 * Math.sqrt(220 / f); for (let i = 0; i < b.length; i++) { const t = i / SR, w = W * f * t; b[i] = (sin(w) + .3 * sin(4 * w) * exp(-t / .05) + .13 * sin(9.2 * w) * exp(-t / .014)) * exp(-t / d) * Math.min(1, t / .002); } }],
    kalimba: [1.3, .58, 0, (b, f) => { for (let i = 0; i < b.length; i++) { const t = i / SR, w = W * f * t; b[i] = (sin(w) * exp(-t / .5) + .14 * sin(2 * w) * exp(-t / .2) + .3 * sin(5.9 * w) * exp(-t / .05)) * Math.min(1, t / .002); } sopro(b, .16, .006, "m", 2600); }],
    aco: [1.2, .6, 0, (b, f) => { for (let i = 0; i < b.length; i++) { const t = i / SR, w = W * f * t; b[i] = (sin(w + (1.7 * exp(-t / .1) + .3) * sin(2.004 * w)) * exp(-t / .36) + .32 * sin(2.006 * w) * exp(-t / .24) + .14 * sin(3.01 * w) * exp(-t / .13)) * Math.min(1, t / .005); } }], // tambor de aço
    sino: [2, .34, 0, (b, f) => { for (let i = 0; i < b.length; i++) { const t = i / SR, w = W * f * t; b[i] = sin(w + 1.3 * exp(-t / .35) * sin(3.53 * w)) * exp(-t / .7) * Math.min(1, t / .003); } }],
    corda: [1.3, .5, 0, (b, f) => { const N = Math.max(2, Math.round(SR / f)), r = new Float32Array(N); let y = 0; for (let i = 0; i < N; i++) { y += .55 * (rnd() - y); r[i] = y; } for (let i = 0, k = 0; i < b.length; i++) { const n = (k + 1) % N; b[i] = r[k]; r[k] = (r[k] * .52 + r[n] * .48) * .996; k = n; } }],
    berimbau: [1, .56, 0, (b, f) => { const A = onda(f, curva(.45)), B = onda(f, curva(1.5)); let p = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, m = exp(-t / .09), wah = .5 + .5 * sin(W * 3.2 * t); p += f * (1 + .012 * exp(-t / .02)) / SR; b[i] = (le(A, p) * (m + .22 * wah) + le(B, p) * (1 - m)) * exp(-t / .38) * Math.min(1, t / .002); } sopro(b, .35, .018, "a", 3800); }],
    baixo: [1, .5, 2, (b, f) => { const A = onda(f, curva(.9)), B = onda(f, curva(2.2)); let p = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, m = exp(-t / .08); p += f / SR; b[i] = (le(A, p) * m + le(B, p) * (1 - m * .6)) * (.55 + .45 * exp(-t / .25)) * Math.min(1, t / .004); } }],
    grave: [.7, .43, 1, (b, f) => { const A = onda(f, curva(.7)), B = onda(f, curva(1.4)); let p = 0, q = .3; for (let i = 0; i < b.length; i++) { const t = i / SR, m = exp(-t / .06); p += f / SR; q += f * 1.004 / SR; b[i] = ((le(A, p) + le(A, q)) * m + (le(B, p) + le(B, q)) * (1 - m)) * exp(-t / .24) * Math.min(1, t / .006); } sopro(b, .2, .01, "g", 1500); }], // cordas graves em golpe curto
    flauta: [1.25, .54, 2, (b, f) => { let p = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; p += f * (1 - .035 * exp(-t / .028) + .0065 * sin(W * 5.1 * t) * Math.min(1, Math.max(0, t - .22) / .3)) / SR; const w = W * p; b[i] = (sin(w) + .24 * sin(2 * w) + .1 * sin(3 * w)) * Math.min(1, t / .035) * (.86 + .14 * exp(-t / .2)); } sopro(b, 1, 0, "m", Math.min(3300, f * 2), .35, 0, t => .05 + .28 * exp(-t / .045)); }],
    coro: [1.5, .58, 3, (b, f) => { vozes(b, f, onda(f, OH), 5, .07, { sobe: .03 }); sopro(b, .05, 0, "m", 1400, 1, 0, () => 1); }],
    coroA: [1.5, .54, 3, (b, f) => { vozes(b, f, onda(f, AH), 5, .1, { sobe: .02 }); sopro(b, .05, 0, "m", 1900, 1, 0, () => 1); }],
    dij: [1.66, .37, 2, (b, f) => { const A = onda(f, boca([[230, 1, 130], [620, .2, 120]])), B = onda(f, boca([[480, 1, 190], [1350, .75, 260], [2300, .3, 260]])); let p = 0, m = 0, v = 0, dp = 0; for (let i = 0; i < b.length; i++) { if (!(i & 7)) { const t = i / SR, u = .5 + .5 * sin(W * 2.6 * t - 1.4); m = Math.min(1, .85 * exp(-t / .12) + .45 * u * u * u); v = (.86 + .14 * sin(W * 23.4 * t)) * Math.min(1, t / .03); dp = f * (1 + .02 * exp(-t / .05)) / SR; } p += dp; b[i] = (le(A, p) * (1 - m * .7) + le(B, p) * m) * v; } sopro(b, .05, 0, "m", 900, 1, 0, () => 1); }],
    concha: [1.62, .5, 2, (b, f) => { const A = onda(f, curva(2)), B = onda(f, curva(1.05)); let p = 0, m = 0, v = 0, dp = 0; for (let i = 0; i < b.length; i++) { if (!(i & 7)) { const t = i / SR; m = Math.min(.7, t / .5); v = Math.min(1, t / .1); dp = f * (1 - .09 * exp(-t / .06) + .004 * sin(W * 4.2 * t) * Math.min(1, t / .8)) / SR; } p += dp; b[i] = (le(A, p) * (1 - m) + le(B, p) * m) * v; } sopro(b, .1, 0, "m", 700, .8, 0, t => .4 + exp(-t / .1)); }],
    trompa: [1.1, .58, 2, (b, f) => { const A = onda(f, curva(.62)), B = onda(f, curva(1.35)); let p = 0, q = .4; for (let i = 0; i < b.length; i++) { const t = i / SR, m = Math.min(1, t / .05) * (.35 + .65 * exp(-t / .22)); p += f * (1 - .02 * exp(-t / .03)) / SR; q += f * 1.005 / SR; b[i] = ((le(A, p) + le(A, q)) * m + (le(B, p) + le(B, q)) * (1 - m)) * Math.min(1, t / .022); } }],
    pad: [1.7, .32, 3, (b, f) => vozes(b, f, onda(f, curva(1.7)), 3, .45)]
  };

  // nota longa: o fim da amostra emenda no meio dela, sem estalo, e dá voltas enquanto a nota durar (tamanho da volta em s: múltiplo do vibrato)
  const VOLTA = { flauta: 3 / 5.1, dij: 3 / 2.6, concha: 3 / 4.2, coro: .95, coroA: .95, pad: 1.05, trompa: .6, baixo: .5 };
  function emenda(b, n, f, solta) { const L = Math.round(Math.round(VOLTA[n] * f) * SR / f), fim = b.length, F = Math.min(Math.round(.12 * SR), fim - L); for (let k = 0; k < F; k++) { const w = k / F, i = fim - F + k; b[i] = solta ? b[i] * Math.cos(w * Math.PI / 2) + b[i - L] * sin(w * Math.PI / 2) : b[i] * (1 - w) + b[i - L] * w; } return [fim - L, fim]; }
  const cache = {}, lacos = {};
  function fecha(b, bits, volta) { let p = 1e-6; const n = b.length, fim = volta ? 0 : Math.min(n >> 1, 260), q = 2 ** (bits - 1); for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(b[i])); const k = .96 / p; for (let i = 0; i < n; i++) b[i] = Math.round(b[i] * k * (i > n - fim ? (n - i) / fim : 1) * q) / q; return b; }
  // devolve {b: amostra, vel: velocidade para chegar na nota, v: volume, segura}
  function pega(n, m) {
    if (PERC[n]) { const [d, v, f] = PERC[n]; return { b: cache[n] || (cache[n] = fecha(f(novo(d)), 8)), vel: 1, v, segura: 0, id: n }; }
    const [d, v, s, f] = MEL[n], base = Math.round(m / 3) * 3, id = n + base; let b = cache[id]; if (!b) { b = novo(d); const hz = 440 * 2 ** ((base - 69) / 12); f(b, hz); lacos[id] = s > 1 ? emenda(b, n, hz, s === 3) : null; b = cache[id] = fecha(b, 11, s > 1); } return { b, laco: lacos[id], vel: 2 ** ((m - base) / 12), v, segura: s, id };
  }
  const info = (n, m) => PERC[n] ? { vel: 1, v: PERC[n][1], segura: 0 } : { vel: 2 ** ((m - Math.round(m / 3) * 3) / 12), v: MEL[n][1], segura: MEL[n][2] };
  return { SR, pega, info, tem: n => !!(PERC[n] || MEL[n]), melodico: n => !!MEL[n], chave: (n, m) => PERC[n] ? n : n + Math.round(m / 3) * 3, larga: id => { delete cache[id]; }, lista: () => [Object.keys(PERC), Object.keys(MEL)] };
};
const Instr = fazInstr();
if (typeof module !== "undefined") module.exports = { Instr };
