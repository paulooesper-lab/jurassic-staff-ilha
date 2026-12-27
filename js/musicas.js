// Trilha tribal: uma música para cada fase, no estilo dos cartuchos de 16 bits. Tudo escrito em texto, sem arquivo de áudio.
// Camada: "instrumento volume lado notas". Percussão: uma letra por passo (X forte, x médio, o fraco, . nada; kits têm letras próprias).
// Melodia: nota*duração (em passos), "-" é silêncio, + junta notas. O que é mais curto que a parte se repete; "=" toca uma vez só.
"use strict";
const Trilha = (() => {
  const KIT = {
    dj: { B: ["djB", 1], b: ["djB", .55], O: ["djO", 1], o: ["djO", .5], S: ["djS", 1], s: ["djS", .45] }, tk: { T: ["taiko", 1], t: ["taiko", .5], R: ["aro", 1], r: ["aro", .45] },
    cg: { L: ["cgL", 1], l: ["cgL", .5], H: ["cgH", 1], h: ["cgH", .5], M: ["cgM", 1], m: ["cgM", .5] }, lg: { A: ["log2", 1], a: ["log2", .5], B: ["log1", 1], b: ["log1", .5] },
    ag: { A: ["agA", 1], a: ["agA", .5], B: ["agB", 1], b: ["agB", .5] }, cu: { A: ["cuiA", 1], B: ["cuiB", 1] }
  }, UM = { X: 1, x: .7, o: .4 };
  const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, NOMES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
  const nota = s => { const m = /^([a-g])([#b]?)(-?\d)$/.exec(s); if (!m) throw new Error("nota ruim: " + s); return SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1); };
  const nome = m => NOMES[m % 12] + (Math.floor(m / 12) - 1);
  const acorde = s => { const m = /^([A-G])([#b]?)(m|dim|sus)?$/.exec(s); if (!m) throw new Error("acorde ruim: " + s); const r = SEMI[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0), t = m[3] === "m" || m[3] === "dim" ? 3 : m[3] === "sus" ? 5 : 4, c = m[3] === "dim" ? 6 : 7; return { r, t, c, g: { 1: 0, n: 1, 2: 2, 3: t, 4: 5, 5: c, 6: t === 3 ? 8 : 9, 7: 10, 8: 12, 9: 14, 0: 12 + t, v: -5, w: -2 } }; };
  // arpejo ou baixo: um acorde por compasso, dedilhado pelo desenho (número = grau, "." segura, "-" para)
  const ar = (ac, des, oit) => ac.split(" ").map((s, i) => { const A = acorde(s), D = des.split(" ")[i % des.split(" ").length], r = []; let raiz = 12 * (oit + 1) + A.r; if (A.r > 7) raiz -= 12; for (let k = 0; k < D.length;) { let d = 1; while (k + d < D.length && D[k + d] === ".") d++; r.push((D[k] === "-" || D[k] === "." ? "-" : nome(raiz + A.g[D[k]])) + "*" + d); k += d; } return r.join(" "); }).join(" ");
  const acd = (ac, oit, dur) => ac.split(" ").map(s => { const A = acorde(s); let r = 12 * (oit + 1) + A.r; if (A.r > 7) r -= 12; return [r, r + A.t, r + A.c].map(nome).join("+") + "*" + dur; }).join(" ");
  const x = (s, n) => Array(n).fill(s).join(" ");

  const M = {
    // ------------------------------------------------ abertura: tambores grandes e coro, 12/8
    titulo: { bpm: 88, div: 3, comp: 12, eco: [3, .32, .24], forma: "IABACA",
      I: [4, "gongo .8 0 =X", "tk 1 0 T.....T..t.t T.....T.tT.t", "guizo .6 .4 X..x..X..x..", "coro .8 0 d3+a3*24 c3+g3*12 d3+a3*12", "hu .9 0 ............ ......X..... ............ ......X..X..", "dij .5 -.2 d2*24"],
      A: [8, "tk 1 0 T..t.tT..t.. T..t.tT.tt.t", "dj .7 -.3 ..sO.s..sO.s", "guizo .5 .4 X.ox.oX.ox.o", "baixo .75 0 " + ar("Dm Dm C Dm Dm F C Dm", "1..1.51..5.1", 2), "marimba .5 -.4 " + ar("Dm Dm C Dm Dm F C Dm", "153585153585", 4),
        "coro 1 .1 d4*6 a4*6 a4*3 g4*3 f4*6 e4*3 g4*3 c4*6 d4*12 d4*6 a4*6 c5*3 a4*3 f4*6 g4*3 e4*3 c4*6 d4*12", "concha .5 -.1 d3*24 c3*12 d3*12 d3*12 f3*12 c3*12 d3*12"],
      B: [8, "dj .8 -.2 B..o.sB..O.s", "lg .6 .4 A.b.A..b.A.b", "maraca .6 .5 X.oX.oX.oX.o", "surdo .8 0 X.....X.....", "baixo .7 0 " + ar("Bb F C Dm Bb F C C", "1.....5...1.", 2), "kalimba .7 -.4 " + ar("Bb F C Dm Bb F C C", "1.5.8.3.5.8.", 4), "coroA .5 .2 " + acd("Bb F C Dm Bb F C C", 3, 12),
        "flauta 1 .1 d5*6 f5*3 d5*3 c5*6 a4*6 g4*3 c5*3 e5*6 d5*12 f5*6 d5*3 bb4*3 a4*6 c5*6 e5*6 g5*6 e5*9 c5*3"],
      C: [4, "tk 1 0 T.tT.tTtt.t. TttTttT.T.T.", "hu 1 0 X.....X..... X.....X..X..", "palma .7 .3 ...X.....X..", "dj .8 -.3 B.sO.sB.sOss", "guizo .6 .4 XooXooXooXoo", "dij .6 0 d2*48"] },

    // ------------------------------------------------ 1 selva: tropical, djembê, marimba e flauta de bambu
    selva: { bpm: 106, div: 4, comp: 16, eco: [3, .28, .2], forma: "IABACB",
      I: [4, "chuva .7 -.3 =X", "dj .85 0 B..sO.s.B.B.O.sO", "maraca .6 .4 X.oxX.oxX.oxX.ox", "lg .7 -.4 A..b..A...A.b...", "marimba .5 -.2 " + ar("Am G", "1..5..8...5.3...", 3)],
      A: [8, "dj .85 0 B..sO.s.B.B.O.sO B..sO.s.B.B.O.sO B..sO.s.B.B.O.sO B.OsO.s.BBO.OOSs", "maraca .55 .4 X.oxX.oxX.oxX.ox", "lg .55 -.5 A..b..A...A.b...", "baixo .85 0 " + ar("Am G F G Am C Dm Em", "1..1..5.1...5.7.", 2), "marimba .7 -.3 " + ar("Am G F G Am C Dm Em", "1.5.8.5.3.5.8.5.", 4),
        "flauta .95 .15 a4*3 c5*3 e5*2 e5*6 d5*2 d5*3 b4*3 g4*2 g4*8 a4*3 c5*3 f5*2 e5*4 c5*4 d5*12 -*4 e5*3 a5*3 g5*2 e5*8 g5*3 e5*3 c5*2 d5*4 e5*4 f5*3 d5*3 a4*2 d5*8 e5*4 d5*4 b4*8"],
      B: [8, "dj .85 0 B.sOs.O.B.sOs.OO", "surdo .7 0 X.......X.X.....", "palma .55 .3 ....X.......X.X.", "maraca .55 .4 XoxoXoxoXoxoXoxo", "ag .4 .5 A..A..B...A.B...", "baixo .8 0 " + ar("Am Am Dm Am F G Am Am", "1..1..1.5...7.8.", 2),
        "coro 1 -.1 a3*3 a3*3 c4*2 d4*4 c4*4 a3*8 -*8 d4*3 d4*3 f4*2 e4*4 d4*4 a3*8 -*8 c4*3 c4*3 a3*2 f3*4 a3*4 b3*3 b3*3 d4*2 g4*4 d4*4 e4*3 d4*3 c4*2 a3*8 -*16",
        "marimba .8 .3 -*16 -*6 e5*2 g5*2 a5*2 g5*2 e5*2 -*16 -*6 a4*2 c5*2 d5*2 e5*2 g5*2 -*16 -*16 -*8 e5 d5 c5 a4 g4 a4 c5 d5 e5*2 a5*2 g5*2 e5*2 d5*2 c5*2 a4*4"],
      C: [4, "dj 1 0 B.sOssO.BBsO.OsO BsOOsBsOB.OO.OSS", "tk .7 0 T.......T..t....", "hu .8 0 ................ ............X.X.", "lg .7 -.4 A.bA.bA.bA.bA.b.", "maraca .6 .4 XoxoXoxoXoxoXoxo", "berimbau .7 .2 a2*3 a2*3 b2*2 a2*3 a2*3 b2*2"] },

    // ------------------------------------------------ 2 usina: tribal industrial, ferro batido, tensa
    usina: { bpm: 118, div: 4, comp: 16, eco: [3, .3, .2], forma: "IABAC",
      I: [4, "gongo .7 0 =X", "tk .9 0 T...R...T.t.R...", "ag .4 .5 ..A...A...A..B..", "aro .5 -.5 x.xoxoxox.xoxoxo", "grave .8 0 " + ar("Em", "1.11.n.11.3.n.1.", 2), "dij .7 0 e2*32"],
      A: [8, "tk 1 0 T..tR.t.T.t.R..t", "dj .6 -.3 ..sO..sO..sO.sOO", "ag .4 .5 A.B.A..BA.B.AB.B", "aro .4 -.5 x.xoxoxox.xoxoxo", "grave .9 0 " + ar("Em Em F Em Em G F Em", "1.11.8.11.7.5.1.", 2), "sino .3 .4 " + ar("Em Em F Em Em G F Em", "8...5...3...5...", 4),
        "trompa .8 .1 e4*6 f4*2 e4*4 b3*4 e4*6 g4*2 e4*8 a4*6 g4*2 f4*4 c4*4 e4*16 e4*6 g4*2 b4*8 b4*4 a4*4 g4*4 d4*4 a4*6 f4*2 c4*8 b3*16"],
      B: [6, "dj .9 0 B.sOs.BO.sOsB.O.", "clave .5 .4 X..X..X...X.X...", "palma .5 -.3 ....X.......X...", "berimbau .95 -.1 e2*2 e2 f#2*3 e2*2 g2*2 f#2*2 e2*2 e2 f#2", "dij .8 0 e2*16", "gongo .5 0 X" + ".".repeat(47), "coro .7 .2 -*32 e3+b3*16 f3+c4*16 -*16 e3+b3*16"],
      C: [4, "tk 1 0 T.t.T.t.TTt.TtTt", "aro .6 .4 X.X.X.X.XXX.XXXX", "hu .9 0 X.......X....... X...X...X.X.X...", "grave 1 0 " + ar("Em F Em F", "1.1.1.1.1.1.n.1.", 2), "ag .5 .5 A.AB.AB.A.AB.ABB"] },

    // ------------------------------------------------ 3 vale dos braquiossauros: majestosa e tropical
    vale: { bpm: 90, div: 4, comp: 16, eco: [4, .34, .26], forma: "IABAB",
      I: [4, "mar .6 .2 =X", "surdo .9 0 X.....x.X..x....", "maraca .45 .4 x.oxx.oxx.oxx.ox", "coroA .8 0 " + acd("D A G A", 3, 16), "kalimba .7 -.3 " + ar("D A G A", "1.5.8.0.8.5.3.5.", 4)],
      A: [8, "surdo .9 0 X.....x.X..x....", "cg .75 -.3 l.hLh.l.l.hLh.HH", "maraca .5 .4 X.oxX.oxX.oxX.ox", "lg .5 .5 A..A..b...A.b...", "baixo .8 0 " + ar("D A Bm G D A G A", "1.....5.1...5...", 2), "kalimba .6 -.4 " + ar("D A Bm G D A G A", "1.5.8.0.8.5.3.5.", 4), "coroA .5 0 " + acd("D A Bm G D A G A", 3, 16),
        "flauta 1 .15 f#5*6 e5*2 d5*8 e5*6 c#5*2 a4*8 d5*6 c#5*2 b4*4 f#4*4 b4*4 d5*4 g5*8 a5*8 f#5*4 d5*4 e5*8 c#5*4 e5*4 d5*8 b4*4 g4*4 a4*16"],
      B: [8, "tk .8 0 T.......T..t....", "cg .8 -.3 L.hhL.H.L.hhL.HH", "maraca .55 .4 XoxoXoxoXoxoXoxo", "palma .4 .3 ....X.......X...", "baixo .85 0 " + ar("G D A Bm G D Em A", "1..1..5.1..1..5.", 2), "marimba .55 .35 " + ar("G D A Bm G D Em A", "1.358.531.358.53", 4),
        "coro 1 0 b3*4 d4*4 g4*6 f#4*2 f#4*8 d4*8 e4*4 c#4*4 a3*4 e4*4 d4*12 -*4 b3*4 d4*4 g4*4 a4*4 a4*8 f#4*4 d4*4 g4*6 f#4*2 e4*8 e4*16", "concha .5 .1 g2*16 d3*16 a2*16 b2*16 g2*16 d3*16 e3*16 a2*16"] },

    // ------------------------------------------------ 4 rio: batucada em disparada, com o Deinosuchus rondando
    rio: { bpm: 126, div: 4, comp: 16, eco: [3, .2, .13], forma: "IABACA",
      I: [4, "apito .7 .3 =X...X...X.X.X.X.", "surdo 1 0 x...X...x...X..x", "tamb .7 .4 x.x.x.xx.x.x.xx.", "maraca .5 -.4 XoxoXoxoXoxoXoxo", "ag .5 .5 A.AB.B.AA.B.B.A.", "cu .6 -.4 ................ ..A..B..A.AB.B.."],
      A: [8, "surdo 1 0 x...X...x...X..x", "tamb .65 .4 x.x.x.xx.x.x.xx.", "maraca .5 -.4 XoxoXoxoXoxoXoxo", "ag .4 .5 A.AB.B.AA.B.B.A.", "cg .6 -.3 L.hH.hL.L.hH.hHH", "baixo .85 0 " + ar("Am Am Dm Dm G C F E", "1..1..5.1..1..5.", 2), "marimba .5 -.35 " + ar("Am Am Dm Dm G C F E", "8.53.8.53.8.5.3.", 4),
        "aco 1 .15 a4*2 c5*2 e5*3 e5 d5*2 c5*2 a4*4 c5*2 e5*2 a5*4 g5*2 e5*2 d5*4 f5*3 f5 e5*2 d5*2 a4*4 d5*4 f5*2 a5*2 g5*4 f5*4 d5*4 g5*3 g5 f5*2 d5*2 b4*4 g4*4 e5*3 e5 d5*2 c5*2 g4*4 c5*4 a4*2 c5*2 f5*4 e5*2 d5*2 c5*4 b4*4 d5*4 e5*4 g#5*4"],
      B: [4, "surdo 1 0 X..xX.X.X..xX.Xx", "tamb .8 .4 XoxXoxXoxXoxXxXx", "ag .5 .5 A.A.B.BA.A.B.BB.", "cu .7 -.4 A..B..A.A..B.B.A", "hu .8 0 ............X... ........X...X...", "apito .5 .3 ................ ............X...", "maraca .5 -.4 XoxoXoxoXoxoXoxo", "berimbau .7 .1 a2*3 a2*3 b2*2 a2*3 b2*3 a2*2"],
      C: [8, "tk .9 0 T..t..T.T..t..T.", "surdo .7 0 ....X.......X...", "tamb .5 .4 x.x.x.xx.x.x.xx.", "grave 1 0 " + ar("Am Am F F Dm Dm E E", "1.1.1.811.1.1.8.", 2), "dij .55 -.2 a2*32 f2*32 d2*32 e2*32", "coro .8 .1 -*16 a3*4 c4*4 e4*8 -*16 a3*4 c4*4 f4*8 -*16 a3*4 d4*4 f4*8 e4*8 d4*8 e4*16"] },

    // ------------------------------------------------ 5 resort alagado: tambor de aço, sossego de praia... até os bichos virarem a esquina
    resort: { bpm: 108, div: 4, comp: 16, eco: [3, .28, .22], forma: "IABAC",
      I: [4, "mar .8 .2 =X", "cg .7 -.3 l.h.L.hhl.h.L.H.", "clave .5 .4 X..X..X...X.X...", "maraca .5 .5 x.x.X.x.x.x.X.x.", "marimba .7 -.3 " + ar("C F G C", "1.5.3.8.5.3.5.8.", 3)],
      A: [8, "surdo .7 0 X.....X.....X...", "cg .8 -.3 L.h.H.hhL.h.H.HH", "clave .5 .4 X..X..X...X.X...", "maraca .5 .5 XoxoXoxoXoxoXoxo", "baixo .85 0 " + ar("C F G C Am Dm G C", "1..5..8...5.3...", 2), "marimba .5 -.35 " + ar("C F G C Am Dm G C", "-.3.-.5.-.3.-.5.", 4), "kalimba .4 .5 " + ar("C F G C Am Dm G C", "8...5.3.8...5.3.", 5),
        "aco 1 .1 g4*3 c5*3 e5*4 d5*2 c5*4 a4*3 c5*3 f5*4 e5*2 c5*4 d5*3 b4*3 g5*4 f5*2 d5*4 e5*12 -*4 e5*3 e5*3 c5*4 b4*2 a4*4 f5*3 e5*3 d5*4 a4*6 b4*3 d5*3 g5*4 f5*2 b4*4 c5*12 -*4"],
      B: [8, "surdo .7 0 X.....X.....X...", "cg .7 -.3 l.h.L.hhl.h.L.HH", "guizo .4 .5 X...x...X...x...", "lg .5 .4 A..b..A..b..A.b.", "baixo .8 0 " + ar("F G Em Am F G C C", "1.....5.8...5...", 2), "kalimba .75 -.35 " + ar("F G Em Am F G C C", "1.3.5.8.0.8.5.3.", 4), "coroA .5 0 " + acd("F G Em Am F G C C", 3, 16),
        "flauta .95 .15 a5*6 g5*2 f5*4 c5*4 b4*6 d5*2 g5*8 g5*6 f#5*2 e5*4 b4*4 c5*12 -*4 f5*4 a5*4 c5*8 d5*4 b4*4 g5*8 e5*16 -*16"],
      C: [8, "tk 1 0 T..t..T.T..t..tt", "dj .8 -.2 ..sO..sO..sO.sOO", "maraca .5 .5 XoxoXoxoXoxoXoxo", "palma .5 .3 ....X.......X...", "grave .9 0 " + ar("Am Am F E Am Dm F E", "1..1..1.5..1..7.", 2), "hu .7 0 ................ ............X.X.", "marimba .7 -.3 " + ar("Am Am F E Am Dm F E", "1.8.5.8.3.8.5.8.", 3),
        "coro .9 .1 a3*6 b3*2 c4*8 e4*6 d4*2 c4*4 a3*4 a3*4 c4*4 f4*8 e4*8 g#3*8 a3*6 b3*2 c4*8 f4*6 e4*2 d4*8 c4*8 f4*8 e4*16"] },

    // ------------------------------------------------ 6 figueira gigante: subida misteriosa, desenhos de 10 e 12 passos rodando sobre 16
    figueira: { bpm: 92, div: 4, comp: 16, eco: [3, .42, .32], forma: "IABAC",
      I: [4, "lg .8 -.4 A..b.A..b.", "dij .6 0 d2*32", "kalimba .8 .3 d4*2 a4*2 f4*2 c5*2 e4*2", "chuva .6 .3 =................................X"],
      A: [8, "lg .7 -.4 A..b.A..b.", "dj .6 .2 b..o..s.b..o..ss", "maraca .4 .5 x..o..x..o..", "surdo .7 0 X.........x.....", "kalimba .7 .35 d4*2 a4*2 f4*2 c5*2 e4*2", "baixo .75 0 " + ar("Dm Dm C C Bb Bb Gm Am", "1.......5...1...", 2), "pad .55 0 " + acd("Dm Dm C C Bb Bb Gm Am", 3, 16),
        "flauta .95 -.1 d5*10 e5*2 f5*4 a5*8 -*8 g5*10 e5*2 c5*4 e5*12 -*4 f5*8 d5*4 bb4*4 d5*12 -*4 bb4*4 d5*4 g5*8 a5*6 g5*2 e5*4 c5*4"],
      B: [6, "tk .7 0 T.........t.....", "aro .5 .5 ..x...xx....x...", "lg .8 -.4 A.bA.bA.b.", "dj .7 .2 ..s..Os...s.O.sO", "grave .8 0 " + ar("Dm Dm Eb Dm Eb Dm", "1..1..n.1..1....", 2), "sino .5 .4 -*6 a5*2 -*8 -*10 ab5*2 -*4", "coro .7 0 -*16 d3+a3*16 eb3+bb3*16 d3+a3*16 eb3+bb3*16 d3+a3*16"],
      C: [8, "surdo .8 0 X.....X...x.....", "cg .7 -.3 L..hH.h.L..hH.hh", "maraca .5 .5 X.oxX.oxX.oxX.ox", "lg .6 .4 A..b.A..b.", "baixo .8 0 " + ar("Bb F C Dm Bb F Gm A", "1..1..5.1...5...", 2), "marimba .55 -.35 " + ar("Bb F C Dm Bb F Gm A", "1.5.8.5.3.5.8.5.", 4),
        "coroA 1 .1 d4*6 c4*2 bb3*4 d4*4 c4*8 a3*8 g3*4 c4*4 e4*8 d4*16 f4*6 d4*2 bb3*8 a3*4 c4*4 f4*8 g4*6 f4*2 d4*8 e4*8 c#4*8"] },

    // ------------------------------------------------ 7 caverna: escuro, didgeridoo, coração batendo; a luz dos parassaurolofos no meio
    caverna: { bpm: 74, div: 4, comp: 16, eco: [3, .5, .42], forma: "IABAC",
      I: [4, "gongo .7 0 =X", "dij 1 0 c2*6 c2*4 c2*6", "peito .8 0 X.......X.......", "sino .5 .4 -*12 g5*4 -*10 ab5*6 -*14 eb5*2 -*16"],
      A: [8, "peito .8 0 X.......X.......", "dij 1 0 c2*6 c2*4 c2*6 c2*8 db2*8", "lg .6 -.5 ..b.....A..b....", "aro .35 .5 ......x......x..", "coro .85 0 c3+g3*16 c3+g3*12 db3+ab3*4 db3+ab3*16 c3+g3*16 eb3+bb3*16 db3+ab3*16 c3+g3*16 -*16", "sino .5 .4 -*12 g5*4 -*10 ab5*6 -*14 eb5*2 -*8 c6*8", "berimbau .6 -.3 -*8 c3*2 c3*2 db3*4 -*32 c3*2 db3*2 c3*12"],
      B: [8, "surdo .6 0 X.......x.......", "maraca .35 .5 x...o...x...o...", "bolha .5 -.4 ............X... ................", "kalimba .95 -.3 " + ar("Ab Eb Bb Cm Ab Eb Bb Cm", "1.5.8.0.8.5.3.5.", 4), "baixo .6 0 " + ar("Ab Eb Bb Cm Ab Eb Bb Cm", "1...............", 2), "pad .7 0 " + acd("Ab Eb Bb Cm Ab Eb Bb Cm", 3, 16),
        "coroA .9 .1 c4*8 eb4*8 g4*12 f4*4 d4*8 f4*8 eb4*16 c5*8 ab4*8 bb4*12 g4*4 f4*8 d4*8 c4*16"],
      C: [6, "tk .9 0 T.....t.T.......", "peito .7 0 ....X.......X...", "aro .5 .5 x.x...x.x...x.xx", "dij 1 0 c2*4 c2*4 db2*8", "grave .8 0 c2*3 c2*3 c2*2 db2*4 c2*4", "hu .6 0 ................ ........X.......", "gongo .5 0 X" + ".".repeat(47), "coro .8 0 c3+gb3*16 db3+g3*16"] },

    // ------------------------------------------------ 8 girosfera: rolar ladeira abaixo, frenética
    girosfera: { bpm: 152, div: 4, comp: 16, eco: [3, .2, .14], forma: "IABACB",
      I: [4, "tk 1 0 T..tT..tT..tT.TT", "dj .8 -.3 BssOssBsOssOssOO", "maraca .5 .5 XoxoXoxoXoxoXoxo", "he .7 0 ................ ............X...", "grave .9 0 " + ar("Dm", "11.11.11.11.1.8.", 2)],
      A: [8, "tk .9 0 T...t...T..tt...", "dj .85 -.3 BssOssBsOssOssOO", "maraca .5 .5 XoxoXoxoXoxoXoxo", "ag .4 .5 A..A..A.B..B..B.", "baixo .85 0 " + ar("Dm Dm F C Bb Bb C A", "11.11.8.11.15.8.", 2), "marimba .6 -.4 " + ar("Dm Dm F C Bb Bb C A", "1585358515853585", 4),
        "aco .95 .15 d5*3 d5*3 f5*2 a5*4 g5*2 f5*2 e5*3 d5*3 a4*2 d5*8 c5*3 f5*3 a5*2 c6*4 a5*4 g5*3 e5*3 c5*2 g5*8 f5*3 d5*3 bb4*2 f5*4 g5*2 f5*2 d5*3 f5*3 bb5*2 a5*4 f5*4 g5*3 e5*3 c5*2 e5*4 g5*4 a5*6 g5*2 e5*4 c#5*4"],
      B: [8, "tk 1 0 T.t.T.t.T.t.TtTt", "dj .8 -.3 ..sO..sO..sO.sOO", "palma .5 .3 ....X.......X...", "maraca .5 .5 XoxoXoxoXoxoXoxo", "grave 1 0 " + ar("Gm Dm Gm Dm Bb C Dm A", "11.11.8.11.15.8.", 2), "trompa .9 .1 g4*6 a4*2 bb4*4 d5*4 a4*12 -*4 g4*6 a4*2 bb4*4 g4*4 a4*12 -*4 d5*6 c5*2 bb4*8 c5*6 bb4*2 g4*8 a4*4 d5*4 f5*8 e5*8 c#5*8", "coro .6 -.1 " + acd("Gm Dm Gm Dm Bb C Dm A", 3, 16)],
      C: [4, "dj 1 -.2 BsOsBsOsBBOOSsSs", "tk .9 0 T.......T.....T.", "cg .7 .4 L.hH.hL.hH.hL.HH", "he .9 0 ........X.......  ........X...X...", "ag .5 .5 A.AB.BA.AB.BA.BB", "berimbau .7 .1 d3*3 d3*3 e3*2 d3*3 e3*3 d3*2"] },

    // ------------------------------------------------ 9 cânion: 12/8 de vento, flauta e berimbau
    canion: { bpm: 96, div: 3, comp: 12, eco: [3, .4, .3], forma: "IABAC",
      I: [4, "tk .8 0 T.....t.....", "guizo .6 .4 X..x..X..x..", "berimbau .9 -.2 a2*2 a2 b2*2 a2 a2*2 b2 a2*3", "flauta .8 .2 -*12 e5*9 d5*3 -*12 a4*12"],
      A: [8, "tk .9 0 T..t..T.t...", "dj .7 -.3 b.sO.sb.sO.O", "guizo .5 .4 X.ox.oX.ox.o", "berimbau .7 -.2 a2*2 a2 b2*2 a2 a2*2 b2 a2*3", "baixo .75 0 " + ar("Am Am G G F G Am Am", "1.....5..1..", 2), "corda .6 .35 " + ar("Am Am G G F G Am Am", "1.5.8.3.5.8.", 3),
        "flauta 1 .1 e5*5 d5 e5*3 a5*3 g5*5 e5 d5*6 d5*5 c5 b4*3 d5*3 g4*12 a4*3 c5*3 f5*6 g5*5 f5 d5*6 e5*3 d5*2 c5 a4*6 -*12"],
      B: [8, "tk 1 0 T..t.tT..t.. T..T.tT.tTtt", "palma .5 .3 ...X.....X..", "ag .4 .5 A..B.AA..B.B", "baixo .85 0 " + ar("Dm Dm Am Am F G E E", "1..1.5..1.5.", 2), "marimba .55 -.35 " + ar("Dm Dm Am Am F G E E", "158358158358", 4),
        "coro 1 0 d4*6 f4*6 a4*9 g4*3 e4*6 c4*6 a3*12 c4*6 f4*6 g4*9 d4*3 e4*12 g#4*12", "concha .5 .2 d3*24 a2*24 f3*12 g3*12 e3*24"],
      C: [4, "tk 1 0 T.tT.tT.tTTT", "dj .9 -.3 BssOssBssOOO", "hu .9 0 ............ X.....X.....", "guizo .6 .4 XooXooXooXoo", "aro .5 .5 x.xx.xx.xx.x"] },

    // ------------------------------------------------ 10 lagoa do mosassauro: debaixo d'água, bonita e perigosa
    lagoa: { bpm: 78, div: 4, comp: 16, eco: [3, .48, .4], forma: "IABAC",
      I: [4, "mar .8 0 =X", "bolha .6 .4 ....X........... ..........X.....", "kalimba .8 -.3 " + ar("Dm Am", "1.5.8.9.8.5.3.5.", 4), "pad .7 0 " + acd("Dm Dm Am Am", 3, 16)],
      A: [8, "surdo .6 0 X.........x.....", "bolha .5 .4 ................ ..........X.....", "maraca .3 .5 x...o...x...o...", "kalimba .8 -.3 " + ar("Dm Am Bb F Gm Dm Eb A", "1.5.8.9.8.5.3.5.", 4), "pad .7 0 " + acd("Dm Am Bb F Gm Dm Eb A", 3, 16), "baixo .6 0 " + ar("Dm Am Bb F Gm Dm Eb A", "1.........5.....", 2),
        "concha .85 .1 a3*12 c4*4 e4*16 d4*8 f4*8 c4*16 bb3*12 d4*4 a3*16 g3*8 bb3*8 a3*16"],
      B: [6, "peito 1 0 X.......X.......", "tk .7 0 T...............", "grave .9 0 d2*4 eb2*4 -*8", "sino .5 .4 -*4 d6*4 -*8 -*8 eb6*4 -*4", "dij .7 0 d2*32", "coro .9 0 -*16 d3+a3*16 eb3+bb3*16 d3+ab3*16 eb3+bb3*16 d3+a3*16"],
      C: [8, "surdo .7 0 X.....x.X.......", "cg .5 -.4 l..h..l...h.l...", "guizo .35 .5 X.......x.......", "marimba .7 .3 " + ar("Bb C Dm Dm Gm Am Bb C", "1...5...8...5...", 3), "kalimba .6 -.35 " + ar("Bb C Dm Dm Gm Am Bb C", "8.5.0.8.9.8.5.3.", 4), "baixo .6 0 " + ar("Bb C Dm Dm Gm Am Bb C", "1.......1.....5.", 2), "coroA .9 0 d4*8 f4*8 e4*12 c4*4 a4*16 f4*16 g4*8 d4*8 e4*8 c4*8 d4*8 f4*8 e4*16"] },

    // ------------------------------------------------ 11 estrada: o T. rex vem atrás, galope de tambor em 12/8
    estrada: { bpm: 140, div: 3, comp: 12, eco: [3, .2, .14], forma: "IABACB",
      I: [4, "tk 1 0 T.....T..... T..T..T.tTtt", "grave 1 0 " + ar("Em", "1.11.11.1n.1", 2), "guizo .5 .4 X..X..X..X..", "hu .9 0 ............ ............ ............ ......X..X..", "gongo .6 0 =X"],
      A: [8, "tk 1 0 T.tT.tT.tT.t", "dj .8 -.3 ..O..s..O.Ss", "guizo .5 .4 X.oX.oX.oX.o", "grave 1 0 " + ar("Em Em F Em G Em F B", "1.11.11.18.7", 2), "baixo .7 0 " + ar("Em Em F Em G Em F B", "1.....1.....", 1),
        "trompa .95 .1 e4*3 e4*3 f4*3 e4*3 b4*9 a4*3 c5*6 a4*3 f4*3 g4*6 e4*6 b4*3 b4*3 d5*3 b4*3 g4*6 e4*6 f4*3 a4*3 c5*6 b4*6 d#4*6"],
      B: [8, "tk 1 0 T..T..T..T.t", "palma .6 .3 ...X.....X..", "dj .8 -.3 BssOssBssOss", "ag .4 .5 A.AB.BA.AB.B", "grave .9 0 " + ar("Am Am Em Em C D B B", "1.18.11.18.1", 2), "coro 1 0 a3*3 c4*3 e4*6 e4*9 d4*3 b3*3 e4*3 g4*6 g4*6 f#4*6 e4*6 c4*6 f#4*6 d4*6 f#4*12 b4*6 a4*6", "marimba .5 -.35 " + ar("Am Am Em Em C D B B", "158158158158", 4)],
      C: [4, "tk 1 0 TttTttTttTTT", "hu 1 0 X.....X.....", "he .8 .1 ...X.....X..", "aro .5 .5 x.xx.xx.xx.x", "dij .8 0 e2*12"] },

    // ------------------------------------------------ 12 avenida do parque: calipso de parque aberto, com um pé atrás
    avenida: { bpm: 116, div: 4, comp: 16, eco: [3, .24, .17], forma: "IABAC",
      I: [4, "cg 1.1 -.3 L.h.H.hhL.h.H.HH", "marimba .9 .2 " + ar("G C D G", "-.35-.35-.35-.35", 3), "baixo .8 0 " + ar("G C D G", "1..5..8.1..5..3.", 2), "clave .6 .4 X..X..X...X.X...", "ag .4 .5 A..A..B..A..B...", "palma .5 .2 ....X.......X..."],
      A: [8, "surdo .8 0 X..x..X.X..x..X.", "cg .8 -.3 L.h.H.hhL.h.H.HH", "clave .5 .4 X..X..X...X.X...", "maraca .5 .5 XoxoXoxoXoxoXoxo", "baixo .9 0 " + ar("G C D G Em Am D G", "1..5..8.1..5..3.", 2), "marimba .55 -.35 " + ar("G C D G Em Am D G", "-.35-.35-.35-.35", 4),
        "aco 1 .1 d5*2 d5 b4 -*2 g4*2 b4*2 d5*2 g5*4 e5*2 e5 c5 -*2 g4*2 c5*2 e5*2 g5*4 f#5*2 f#5 d5 -*2 a4*2 d5*2 f#5*2 a5*4 g5*6 d5*2 b4*8 g5*2 g5 e5 -*2 b4*2 e5*2 g5*2 b5*4 a5*2 g5 e5 -*2 c5*2 e5*4 a4*4 d5*2 e5 f#5 -*2 a5*2 f#5*4 d5*4 g5*8 -*8"],
      B: [8, "dj .8 0 B.sOs.O.B.sOs.OO", "maraca .5 .5 XoxoXoxoXoxoXoxo", "ag .4 .5 A..A..B..A..B...", "surdo .7 0 X.......X.......", "baixo .85 0 " + ar("Em Em C D Em G C B", "1..1..5.1...7.5.", 2), "kalimba .6 -.35 " + ar("Em Em C D Em G C B", "1.5.8.5.3.5.8.5.", 4), "flauta 1 .15 b4*3 e5*3 g5*2 f#5*4 e5*4 b4*12 -*4 c5*3 e5*3 g5*2 a5*4 g5*4 f#5*12 -*4 g5*3 f#5*3 e5*2 b4*8 d5*3 b4*3 g4*2 d5*8 e5*4 g5*4 c5*8 b4*8 d#5*8", "coro .4 0 " + acd("Em Em C D Em G C B", 3, 16)],
      C: [4, "cg 1 -.2 L.hH.hL.hH.hL.HH", "tamb .7 .4 x.x.x.xx.x.x.xx.", "surdo .9 0 x...X...x...X..x", "he .7 0 ............X... ........X...X...", "ag .5 .5 A.AB.B.AA.B.B.A.", "palma .5 .2 ....X.......X.X."] },

    // ------------------------------------------------ noite: andar na ponta do pé, alguém está olhando
    noite: { bpm: 98, div: 4, comp: 16, eco: [3, .4, .3], forma: "IABA",
      I: [4, "lg 1.3 -.3 A..b..A...b.A...", "guizo .5 .5 x...x...x...x...", "grave 1.3 0 " + ar("Dm", "1...-...n.1.-...", 2)],
      A: [8, "lg .9 -.3 A..b..A...b.A...", "dj .6 .2 b.....s.b..o..s.", "guizo .4 .5 x...x...x...x...", "surdo .7 0 X.........X.....", "grave .8 0 " + ar("Dm Dm Bb A Dm Gm Bb A", "1...-.1.5...1.-.", 2), "marimba .5 -.4 " + ar("Dm Dm Bb A Dm Gm Bb A", "--8-5---3-5-----", 4), "flauta .8 .2 d5*8 -*4 f5*4 e5*10 c#5*2 d5*4 bb4*8 -*4 d5*4 c#5*12 -*4 a5*8 -*4 f5*4 g5*8 d5*8 f5*6 d5*2 bb4*8 a4*16"],
      B: [6, "tk .8 0 T.....t.T.......", "aro .5 .5 ..x..x..x..x.x..", "dij .8 0 d2*16", "lg .8 -.3 A.bA.b..A.bA.bbb", "peito .6 0 X.......X.......", "sino .45 .4 -*10 a5*2 -*4 -*6 ab5*2 -*8", "coro .7 0 -*16 d3+a3*16 -*16 eb3+bb3*16 d3+ab3*16 d3+a3*16"] },

    // ------------------------------------------------ 13 centro de visitantes: cerimônia sombria, o Híbrido escondido
    centro: { bpm: 100, div: 4, comp: 16, eco: [4, .38, .3], forma: "IABAC",
      I: [4, "gongo .9 0 X" + ".".repeat(31), "tk .9 0 T.......t.......", "peito .7 0 ....X.......X...", "coro .8 0 c3+g3*32 db3+ab3*16 c3+g3*16", "aro .4 .5 ..............xx"],
      A: [8, "tk 1 0 T..t..T.....t.t.", "dj .6 -.3 ..s.O.s...s.O.so", "guizo .4 .5 X...x...X...x...", "grave .95 0 " + ar("Cm Cm Ab G Cm Fm Db G", "1..1..1.n..1..5.", 2), "dij .5 0 c2*32 ab2*16 g2*16 c2*16 f2*16 db2*16 g2*16", "sino .3 .4 " + ar("Cm Cm Ab G Cm Fm Db G", "8.......5...3...", 4),
        "coro 1 .1 c4*6 d4*2 eb4*8 g4*6 f4*2 eb4*4 d4*4 c4*8 eb4*4 ab4*4 g4*12 f4*4 eb4*6 f4*2 g4*8 ab4*6 g4*2 f4*8 f4*6 eb4*2 db4*8 d4*8 b3*8"],
      B: [8, "surdo .8 0 X.....X...x.....", "lg .7 -.4 A..b..A..b..A.b.", "aro .45 .5 ....x.......x..x", "baixo .75 0 " + ar("Fm Cm Ab Eb Fm Cm Db G", "1.......5...1...", 2), "marimba .6 -.35 " + ar("Fm Cm Ab Eb Fm Cm Db G", "1.5.8.5.3.5.8.5.", 3), "flauta .9 .2 c5*12 ab4*4 g4*16 c5*8 eb5*8 bb4*16 ab4*4 c5*4 f5*8 eb5*12 c5*4 db5*8 f5*8 d5*8 b4*8", "pad .6 0 " + acd("Fm Cm Ab Eb Fm Cm Db G", 3, 16)],
      C: [4, "tk 1 0 T..tT.t.T..tT.TT", "hu .9 0 X.......X....... X.......X...X...", "grave 1 0 " + ar("Cm Db Cm Db", "1.11.1.11.1.n.1.", 2), "coro .9 0 c3+gb3*16 db3+g3*16", "gongo .6 0 =X", "guizo .5 .5 XoxoXoxoXoxoXoxo"] },

    // ------------------------------------------------ caçada no campo: tambor de guerra a galope
    cacada: { bpm: 148, div: 4, comp: 16, eco: [3, .2, .13], forma: "IABAC",
      I: [4, "tk 1 0 T.tTt.T.T.tTt.TT", "he .9 0 ............X...", "maraca .5 .5 XoxoXoxoXoxoXoxo", "grave .9 0 " + ar("Am", "1.11.1.11.1.7.8.", 2)],
      A: [8, "tk 1 0 T.tTt.T.T.tTt.TT", "dj .8 -.3 ..O...O...O..OSs", "palma .5 .3 ....X.......X...", "guizo .5 .5 X.x.X.x.X.x.X.x.", "grave .95 0 " + ar("Am Am G G F G Am E", "1.11.8.11.11.7.8.".slice(0, 16), 2), "trompa .85 .1 a4*4 a4*2 g4*2 a4*4 c5*4 e5*12 -*4 d5*4 d5*2 c5*2 b4*4 g4*4 d5*12 -*4 c5*4 c5*2 a4*2 f4*4 a4*4 b4*4 b4*2 a4*2 g4*4 b4*4 a4*12 -*4 e4*8 g#4*8", "coro .5 -.1 " + acd("Am Am G G F G Am E", 3, 16)],
      B: [8, "dj .95 0 BsOsBsOOBsOsBOSs", "tk .8 0 T.......T..t....", "ag .4 .5 A.B.A.B.AAB.A.B.", "maraca .5 .5 XoxoXoxoXoxoXoxo", "baixo .85 0 " + ar("Dm Am Dm Am F C E E", "1.11.5.81.11.5.8", 2), "coro 1 0 d4*3 d4*3 f4*2 a4*8 e4*3 e4*3 c4*2 a3*8 d4*3 d4*3 f4*2 g4*4 f4*4 e4*16 f4*3 f4*3 a4*2 c5*8 g4*3 g4*3 e4*2 c4*8 b3*8 d4*8 e4*8 g#4*8", "marimba .55 .35 " + ar("Dm Am Dm Am F C E E", "1585358515853585", 4)],
      C: [4, "tk 1 0 TtTtTtTtTTT.TTT.", "hu 1 0 X...X...X...X...", "he .8 0 ..X...X...X...XX", "pisao .8 0 X...X...X...X...", "aro .5 .5 x.x.x.x.x.x.x.xx"] },

    // ------------------------------------------------ arena: desafio de guerreiros, pisão e palma
    arena: { bpm: 104, div: 4, comp: 16, eco: [3, .26, .2], forma: "IABAC",
      I: [4, "pisao 1 0 X...X...X.X.....", "palma .8 0 ............X...", "ho .9 0 ................ ........X.......", "gongo .7 0 =X"],
      A: [8, "pisao 1 0 X...X...X.X.....", "palma .8 0 ............X...", "tk .9 0 T..t..T...T.t...", "guizo .5 .5 X.x.X.x.X.x.X.x.", "grave .9 0 " + ar("Em Em D Em C D Em B", "1..1....1.1.7.8.", 2), "coro 1 0 e3*2 e3*2 g3*2 a3*2 b3*4 -*4 b3*2 b3*2 a3*2 g3*2 e3*4 -*4 d3*2 d3*2 f#3*2 a3*2 d4*4 -*4 b3*2 a3*2 g3*2 a3*2 e3*8 c4*2 c4*2 b3*2 a3*2 g3*4 -*4 a3*2 a3*2 b3*2 c4*2 d4*4 -*4 e4*6 d4*2 b3*8 a3*4 f#3*4 b3*8", "concha .5 .2 e3*32 d3*16 e3*16 c3*16 d3*16 e3*16 b2*16"],
      B: [6, "dj 1 0 B.sOs.BO.sOsB.O.", "tk .8 0 T.......T.......", "hu .9 0 ......X.......X.", "berimbau .9 -.2 e2*2 e2 f#2*3 e2*2 g2*2 f#2*2 e2*4", "marimba .6 .35 " + ar("Em Em Am Am C D", "1.8.7.5.4.5.3.1.", 3), "dij .6 0 e2*32"],
      C: [4, "pisao 1 0 X.X.X.X.X.X.XXX.", "palma .8 0 ..X...X...X.....", "he .9 0 ............X... X...X...X.X.....", "tk 1 0 T.t.T.t.T.t.TTT.", "ho .8 0 X............... X..............."] },

    // ------------------------------------------------ chefe: compasso de 7, nada fica parado
    chefe: { bpm: 142, div: 4, comp: 14, eco: [3, .2, .13], forma: "IABAC",
      I: [4, "tk 1 0 T..tT..tT.T.tt", "grave 1 0 " + ar("Em", "1.11.1.1n.1.8.", 2), "maraca .5 .5 XoxoXoxoXoXoXo", "gongo .7 0 =X", "hu .9 0 .............. .............. .............. ........X.X.X."],
      A: [8, "tk 1 0 T..tT..tT.T.tt", "dj .85 -.3 ..sO..sO.sO.sO", "guizo .5 .5 X.x.X.x.X.X.x.", "grave 1 0 " + ar("Em Em F F G F Em B", "1.11.1.18.7.5.", 2), "trompa .95 .1 e4*4 e4*4 f4*2 g4*4 b4*10 -*4 c5*4 c5*4 a4*2 f4*4 c4*10 -*4 d5*4 d5*4 b4*2 g4*4 a4*4 c5*4 f4*6 g4*4 e4*4 b3*6 b3*4 d#4*4 f#4*6", "coro .5 0 " + acd("Em Em F F G F Em B", 3, 14)],
      B: [8, "tk 1 0 T.T.T.T.T..T.t", "palma .6 .3 ....X.......X.", "dj .8 -.3 BssOssBsO.sO.O", "ag .45 .5 A..A..B.B.A.B.", "grave .9 0 " + ar("Am Am Em Em C F Em B", "1.8.1.8.1.1.8.", 2), "coro 1 0 a3*4 c4*4 e4*6 e4*8 f4*6 e4*4 b3*4 g3*6 b3*14 c4*4 e4*4 g4*6 a4*8 f4*6 g4*4 e4*4 b3*6 d#4*8 f#4*6", "marimba .5 -.35 " + ar("Am Am Em Em C F Em B", "15851585158585", 4)],
      C: [4, "tk 1 0 TtTtTtTtT.T.T.", "hu 1 0 X...X...X.X.X.", "he .8 .1 ..X...X......X", "dij .9 0 e2*14", "aro .6 .5 x.xx.xx.x.x.xx"] },

    // ------------------------------------------------ fase completa: roda de festa
    festa: { bpm: 120, div: 4, comp: 16, eco: [3, .24, .18], forma: "AB",
      A: [8, "surdo .8 0 X..x..X.X..x..X.", "cg .8 -.3 L.h.H.hhL.h.H.HH", "maraca .5 .5 XoxoXoxoXoxoXoxo", "palma .55 .2 ....X.......X.X.", "ag .4 .5 A..A..B..A..B...", "baixo .85 0 " + ar("C G Am F C G F C", "1..5..8.1..5..8.", 2), "marimba .55 -.35 " + ar("C G Am F C G F C", "1.5.8.5.3.5.8.5.", 4), "aco 1 .1 e5*3 e5*3 g5*2 e5*4 c5*4 d5*3 d5*3 b4*2 g4*8 c5*3 c5*3 e5*2 a5*4 g5*4 f5*8 a4*8 g5*3 g5*3 e5*2 c5*8 b4*3 d5*3 g5*2 f5*4 d5*4 a4*4 c5*4 f5*4 a5*4 g5*12 -*4"],
      B: [8, "dj .85 0 B.sOs.O.B.sOs.OO", "surdo .7 0 X.......X.X.....", "maraca .5 .5 XoxoXoxoXoxoXoxo", "palma .55 .2 ....X.......X.X.", "baixo .85 0 " + ar("F G Em Am F G C C", "1..1..5.1..1..5.", 2), "kalimba .6 -.35 " + ar("F G Em Am F G C C", "1.5.8.5.3.5.8.5.", 4), "coroA 1 0 a3*3 c4*3 f4*2 f4*8 g4*3 f4*3 d4*2 b3*8 e4*3 g4*3 b4*2 b4*4 g4*4 a4*12 -*4 a4*3 a4*3 g4*2 f4*4 c4*4 d4*3 d4*3 e4*2 f4*4 g4*4 e4*12 -*4 -*16", "he .7 0 " + x("................", 7) + " ........X...X..."] },

    // ------------------------------------------------ fim de jogo: fogueira apagando
    derrota: { bpm: 66, div: 4, comp: 16, eco: [3, .45, .35], forma: "A",
      A: [8, "tk .8 0 T.........t.....", "chuva .4 .3 X" + ".".repeat(63), "dij .6 0 a2*32 f2*32 d2*32 e2*32", "pad .6 0 " + acd("Am Am F F Dm Dm E E", 3, 16), "kalimba .6 -.3 " + ar("Am Am F F Dm Dm E E", "1...5...8...5...", 4), "flauta 1 .1 e5*8 d5*4 c5*4 a4*16 c5*8 a4*4 f4*4 a4*16 d5*8 f5*4 d5*4 a4*16 b4*8 g#4*4 b4*4 e4*16"] },

    // ------------------------------------------------ vinhetas: tocam uma vez
    v_vitoria: { bpm: 126, div: 3, comp: 12, uma: 1, eco: [3, .3, .22], forma: "A", A: [3, "tk 1 0 =T.tT.tT.tT.tT", "dj .9 -.2 =BssOssBOOSSSO", "he 1 0 =............X", "gongo .5 0 =............X", "guizo .6 .4 =XooXooXooXooX", "marimba .9 -.2 =c4 e4 g4 c5 e5 g5 c5 e5 g5 c6 g5 e5 c6*3", "coroA 1 0 =e4*6 g4*6 c4+e4+g4+c5*18", "baixo .8 0 =c2*6 g2*6 c2*12"] },
    v_derrota: { bpm: 84, div: 4, comp: 16, uma: 1, eco: [3, .4, .3], forma: "A", A: [2, "tk 1 0 =T.....t...t...T", "coro .9 0 =d4*4 c4*4 bb3*4 a3+d3*18", "flauta .8 .2 =a4*3 g4*3 f4*2 e4*4 d4*14", "gongo .6 0 =..............X", "dij .6 0 =d2*28"] },
    v_mapa: { bpm: 116, div: 4, comp: 16, uma: 1, eco: [3, .36, .3], forma: "A", A: [6, "mar .6 .2 =X", "lg .8 -.4 =A..b..A...A.b... A..b..A...A.b... A..b..A...A.b... A..b..A...A.b...", "cg .7 .3 =................ l.h.L.hhl.h.L.H. l.h.L.hhl.h.L.H. l.h.L.hhL.H.HHHH", "kalimba .8 -.2 =" + ar("Dm C Bb C", "1.5.8.5.3.5.8.5.", 4) + " d5*8", "flauta .9 .15 =-*16 -*8 a4*2 c5*2 d5*4 f5*6 e5*2 d5*4 c5*4 e5*8 g5*8 a5*20", "tk .9 0 =................ T......." + "........ T.....t.T....... T.....t.T.t.TtTt T", "baixo .7 0 =-*16 " + ar("C Bb C", "1.....5.1.......", 2) + " d2*14"] }
  };

  const GANHO = { titulo: 1.03, selva: 1.14, usina: 1.22, vale: 1.01, rio: 1.09, resort: 1.06, figueira: 1.03, caverna: 1.15, girosfera: 0.94, canion: 0.84, lagoa: 1.04, estrada: 1.04, avenida: 1, noite: 1.15, centro: 1.14, cacada: 0.87, arena: 1.16, chefe: 0.95, festa: 1.05, derrota: 0.79, v_vitoria: 1.08, v_derrota: 1.24, v_mapa: 0.89 }; // volume de cada música, medido por ferramentas/ouvir.js para todas soarem iguais
  // ---------------------------------------------------------------- monta: lista de batidas por passo
  const prontas = {};
  function linha(txt, tam, onde, aviso) {
    const m = /^(\S+) (\S+) (\S+) (=?)([\s\S]*)$/.exec(txt), [, ins, v, lado, uma, corpo] = m, vol = +v, pan = +lado, r = []; let n = 0; const põe = (p, e) => { (onde[p] = onde[p] || []).push(e); };
    if (KIT[ins] || !Instr.melodico(ins)) { if (!KIT[ins] && !Instr.tem(ins)) throw new Error("instrumento? " + ins); const L = corpo.replace(/\s+/g, ""); n = L.length; for (let i = 0; i < n; i++) { const c = L[i]; if (c === ".") continue; const k = KIT[ins] ? KIT[ins][c] : UM[c] && [ins, UM[c]]; if (!k) throw new Error("letra? " + ins + " " + c); r.push([i, k[0], null, 1, k[1] * vol, pan]); } }
    else for (const t of corpo.trim().split(/\s+/)) { const [a, d] = t.split("*"), D = +d || 1; if (a !== "-") for (const s of a.split("+")) r.push([n, ins, nota(s), D, vol / Math.sqrt(a.split("+").length), pan]); n += D; }
    if (aviso && !uma && tam % n && n > 16) aviso.push(`${ins}: ${n} passos numa parte de ${tam}`); if (aviso && n > tam && !uma) aviso.push(`${ins}: ${n} passa de ${tam}`);
    for (let b = 0; b < (uma ? 1 : tam); b += n) for (const [p, ...e] of r) if (b + p < tam) põe(b + p, e); return n;
  }
  function monta(n, aviso) {
    if (prontas[n]) return prontas[n]; const s = M[n]; if (!s) return null; const passos = [], ini = []; let p = 0;
    for (const q of s.forma) { const [comps, ...L] = s[q], tam = comps * s.comp, onde = []; for (const t of L) linha(t, tam, onde, aviso); ini.push([q, p]); for (let i = 0; i < tam; i++) passos[p + i] = onde[i] || null; p += tam; }
    const usa = new Map(); for (const l of passos) if (l) for (const [i, m] of l) usa.set(i + "|" + m, [i, m]); return prontas[n] = { nome: n, dt: 60 / s.bpm / s.div, tam: p, passos, uma: !!s.uma, eco: s.eco, volta: s.forma[0] === "I" ? ini[1][1] : 0, ganho: GANHO[n] || .5, ini, usa: [...usa.values()] };
  }
  return { monta, lista: Object.keys(M), dados: M };
})();
if (typeof module !== "undefined") module.exports = { Trilha };
