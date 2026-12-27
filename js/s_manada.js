// Corrida com a manada de galimimos, vista de cima: o bando corre em volta do UTV pelo vale e oito líderes precisam levar o dardo com o localizador
"use strict";
const LIGA = { P: 528, S: 52, A: 32, B: 84 }; // o campo dá a volta: do bloco S + P o carro reaparece no S, e o trecho A..B é igual nas duas pontas (528 blocos casam com as texturas do chão)
class GaliCorre extends Bicho {
  constructor(i, x, y) { super("gali", x, y, { modo: "voa", sempre: 1, segue: 1, i, cria: i > 13, esc: i > 13 ? .62 : 1, sx: ((i * 5) % 11 - 5) * 32, sy: ((i * 7) % 9 - 4) * 24, muda: 60 + i * 17, pulo: 0, susto: 0, lider: 0, marca: 0, oy: 0, dir: 0 }); this.vx = 3; }
  assusta() {} acorda() {} acaoPara() { return null; }
  acerta(x, y, r) { return !this.marca && super.acerta(x, y, r + (this.lider ? 5 : 0)); } // dardo não gasta em quem já tem localizador
  levar(tipo) {
    if (this.marca) return false; this.piscaT = 6; if (!this.lider || tipo === "luz") { this.susto = 46; this.ladoS = this.y > J.utv.y ? 1 : -1; Som.fx("micro", .4); if (tipo !== "luz") J.dica("errado", P("ESSE NÃO É LÍDER. ELE SÓ SE ASSUSTA E ABRE CAMINHO. PROCURE A SETA AMARELA!", "THAT ONE IS NOT A LEADER. IT JUST GETS SPOOKED AND CLEARS THE WAY. LOOK FOR THE YELLOW ARROW!")); return true; }
    this.lider = 0; this.marca = 1; this.muda = 0; Som.fx("vida"); Som.fx("micro"); J.fx(5, this.x + 24, this.y - 40, { vida: 26, esc: .8, vx: this.vx }); J.rebanho.espera = [140, 170, 200][J.dif]; J.conta("lideres"); const n = J.missoes[0].n; if (n < 8) { J.bannerT = 0; J.aviso(P("LÍDER MARCADO! FALTAM " + (8 - n), "LEADER TAGGED! " + (8 - n) + " TO GO"), 80); } return true;
  }
  salta() { if (!this.pulo) this.pulo = 26; }
  passo() {
    this.t++; const B = J.rebanho, u = J.utv, e = Math.max(.92, V.W / 426), fim = J.fimT > 0; if (this.piscaT > 0) this.piscaT--; if (this.susto > 0) this.susto--; if (this.pulo > 0 && --this.pulo === 0) J.fx(14, this.x, this.y + 3, { vida: 14, esc: .35 });
    if (--this.muda <= 0) { this.muda = this.lider ? sorte(60, 115) : sorte(100, 260); this.sx = (this.lider ? sorte(20, 185) : sorte(-170, 175)) * e; this.sy = sorte(-98, 98); }
    this.oy += (B.lado * 48 - this.oy) * (.012 + lim((this.x - B.x) / 170, -1, 1) * .006); // quem vai na frente vira primeiro e o resto do bando vem atrás
    const meio = J.rua(this.x / T) * T, tx = B.x + this.sx + (fim ? 40 : 0), ty = lim(meio + this.oy + this.sy, meio - 116, meio + 116); let ax = B.v + (tx - this.x) * .013, ay = (ty - this.y) * .03; if (this.susto) { ax += .9; ay = this.ladoS * 2.4; }
    this.vx += (lim(ax, 1.1, 5) - this.vx) * .06; this.vy += (lim(ay, -2, 2) - this.vy) * .09;
    for (const q of B.g) { if (q === this) continue; const dx = this.x - q.x, dy = this.y - q.y; if (Math.abs(dx) < 46 && Math.abs(dy) < 17) { this.vy += (dy || this.i - q.i > 0 ? Math.sign(dy || 1) : -1) * .13; this.vx += Math.sign(dx) * .035; } } // cada um no seu espaço
    const ux = this.x - u.x, uy = this.y - u.y; if (Math.abs(ux) < 78 && Math.abs(uy) < 44) { this.vy += (uy >= 0 ? 1 : -1) * .42; if (Math.abs(ux) < 46 && Math.abs(uy) < 17 && !this.pulo) { this.salta(); Som.fx("micro", .8); } } // ninguém é atropelado: pula de lado
    for (const o of B.obst) if (o.aviso === "pulo") { const d = o.x - this.x; if (d > 0 && d < this.vx * 11 + 6 && this.y > o.y0 - 8 && this.y < o.y1 + 8 && o.foi !== 1) this.salta(); } else if (o.aviso === "pedra" && !o.morto && o.x > this.x - 16 && o.x - this.x < 96 && Math.abs(o.y - this.y) < 34) this.vy += this.y >= o.y ? .42 : -.42;
    this.x += this.vx; this.y = lim(this.y + this.vy, meio - 128, meio + 128); this.passoT += this.pulo ? .04 : this.vx * .085; if ((this.t + this.i * 3) % 8 === 0 && !this.pulo && J.naTela(this, 30)) J.fx(J.mapa.t(this.x, this.y) === RASO ? 12 : 14, this.x - 16, this.y + 3, { vida: 15, esc: J.mapa.t(this.x, this.y) === RASO ? .5 : .3 * this.esc + .06 });
  }
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y, e = this.esc, c = V.c, z = this.pulo ? Math.sin(this.pulo / 26 * Math.PI) * 23 : 0; if (x < -90 || x > V.W + 90 || y < -30 || y > V.H + 90) return; if (!z && J.mapa.t(this.x, this.y) === RASO) onda(x, y + 1, 20 * e, this.t); else sombra(x, y + 2, (25 - z * .3) * e, (7 - z * .1) * e);
    if (this.lider) { const p = 1 + Math.sin(this.t * .16) * .12; c.lineWidth = 2; c.strokeStyle = this.t & 8 ? "#ffd23c" : "#fff2a8"; c.beginPath(); c.ellipse(Math.round(x), Math.round(y + 2), 32 * p, 13 * p, 0, 0, 7); c.stroke(); c.lineWidth = 1; }
    const u = J.utv, tapa = u.dono && !J.fimT && this.y > u.y && this.y - u.y < 52 && Math.abs(this.x - u.x) < 60; spr("gali", this.pulo ? 2 : Math.floor(this.passoT) & 3, x, y + 5 - z, false, this.piscaT > 3 ? { tinta: "#ffffff", esc: e } : tapa ? { esc: e, alfa: .5 } : e !== 1 ? { esc: e } : null); // quem passa na frente do carro fica meio transparente
    if (this.marca) { const a = Math.round(x + 30), b = Math.round(y - 50 - z); c.fillStyle = "#000010"; c.fillRect(a - 3, b - 3, 7, 7); c.fillStyle = this.t & 16 ? "#74ff57" : "#1f7434"; c.fillRect(a - 2, b - 2, 5, 5); }
  }
}
SETOR.manada = {
  olha: [22, 0], ambiente: () => "#fff0d2", semFocos: () => true, lanterna: 90, mira: b => b.lider,
  montar(J) {
    const { P: volta, A, B } = LIGA, W = 704, m = J.mapa = new Mapa(W, 68, "vale", { semente: 53 }), mt = [MATA], q = 6.2832 / volta, janela = x => x >= A && x < B, ondeVai = [GRAMA, FOLHA, TERRA, AREIA, CAPIM, MATA]; Object.assign(J, { fuga: 0, livres: 0, fechou: 0, rex: null, marco: 0, obst: [], chuvaLava: null, voltas: 0 });
    J.rua = x => 34 + Math.sin(x * q * 3) * 5 + Math.sin(x * q * 5 + 1) * 3; J.inicio = b2(16, J.rua(16)); J.pontos = [16, 190, 330, 470].map(x => x * T);
    // ------------------------------------------------ campo largo: trilha de terra no meio, grama dos dois lados e a mata fechando
    Fuga.estrada(m, 3, W - 3, 7.4, x => 5.2 + Math.sin(x * q * 9) * .9, [TERRA, AREIA, GRAMA, FOLHA]); m.mancha(GRAMA, 15, J.rua(15), 13, 11, .16, mt); m.mancha(TERRA, 14, J.rua(14), 8, 4.4, .2, [GRAMA, FOLHA, AREIA]);
    const past = []; for (let x = 100, i = 0; x < 540; x += 25, i++) { const s = i & 1 ? 1 : -1, y = J.rua(x) + s * 13.6; m.mancha(GRAMA, x, y, 11, 6.6, .22, mt); if (i % 3 === 1) m.mancha(FOLHA, x + 2, y, 6, 3, .3, [GRAMA]); past.push([x, y, s]); }
    for (let x = 96, i = 0; x < 546; x += 17, i++) m.mancha(CAPIM, x, J.rua(x) + (i % 3 - 1) * 5.8 + (i % 2 ? .8 : -.8), 4.6, 1.7, .3, [GRAMA, FOLHA]);
    const rios = [214, 398]; for (const x of rios) { const p = [[x - 7, -2], [x - 3, J.rua(x) - 14], [x, J.rua(x)], [x + 4, J.rua(x) + 13], [x + 1, 70]]; m.trilha(AREIA, p, 8, 1, ondeVai); m.trilha(RASO, p, 5, .9, [...ondeVai]); }
    for (let y = 0; y < m.h; y++) for (let x = A; x < B; x++) m.g[m.i(x + volta, y)] = m.g[m.i(x, y)]; // a emenda: chão igual nas duas pontas
    // ------------------------------------------------ o que vem pela frente
    const passo = [25, 21, 18][J.dif], roda = ["pedra", "tronco", "item", "muro", "tronco", "zigue", "pedra", "tronco", "item", "muro"], F = [-5.6, -2.8, 0, 2.8, 5.6]; let l = 2, i = 0;
    for (let x = 92; x < volta + 22; x += passo, i++) {
      if (rios.some(r => Math.abs(r - x) < 9)) x += 9; const k = roda[i % roda.length], y = J.rua(x), pedra = (px, d) => J.obst.push(Object.assign(m.obj((i + J.obst.length) % 4 === 3 ? "cica" : "rocha", px, J.rua(px) + d, { r: 14, fixo: 0 }), { aviso: "pedra" })); l = (l + 1 + (m.r() * 3 | 0)) % 5;
      if (k === "pedra") { pedra(x, F[l]); if (J.dif) pedra(x + 7, F[(l + 2) % 5]); } else if (k === "muro") F.forEach((d, n) => { if (Math.abs(n - l) > 1 && (J.dif || n & 1)) pedra(x + (n & 1) * .8, d); }); else if (k === "zigue") for (let n = 0; n < 3; n++) pedra(x + n * 8, n & 1 ? -2.6 : 2.6);
      else if (k === "tronco") { const c = (l - 2) * 1.5; J.obst.push(J.novo(new Atravessado(x * T, (y + c - 5.2) * T, (y + c + 5.2) * T, { arte: ["obj_vale", 5] }))); } else { const o = J.novo(new Item(i % 20 === 2 ? "kit" : "emblema", x * T, (y + F[l]) * T)); o.aviso = "item"; J.obst.push(o); J.novo(new Item("emblema", (x + 6) * T, (J.rua(x + 6) + F[(l + 2) % 5]) * T)); }
    }
    // ------------------------------------------------ enfeites: beirada florida, árvores de copa larga e quem mora no vale
    const poe = (n, x, y, o) => { if (janela(x)) m.obj(n, x + volta, y, o); m.obj(n, x, y, o); }, flor = ["campo", "dourado", "frutas", "campo", "dourado", "cica", "campo", "rocha"]; const fora = x => x > volta + A - 4 && x < volta + B || x > W - 5; for (let x = 6; x < W; x += 2.3) for (const s of fora(x) ? [] : [-1, 1]) { const y = J.rua(x) + s * (7.7 + m.r() * 2.2), t = m.g[m.i(x | 0, lim(y | 0, 1, 66))]; if (t === GRAMA || t === FOLHA || t === CAPIM) poe(flor[m.r() * flor.length | 0], x, y, { r: 0 }); else m.r(); }
    for (let x = 10; x < W; x += 14.5) { if (fora(x)) continue; const s = Math.sin(x * 7.3) > 0 ? 1 : -1, y = J.rua(x) + s * 9.6; if (!rios.some(r => Math.abs(r - x) < 8)) poe(Math.sin(x * 3.1) > .2 ? "araucaria" : "guarda", x, y, { r: 0 }); } for (let x = 92; x < 548; x += 3.1) { const y = J.rua(x) + (m.r() - .5) * 13; if (m.g[m.i(x | 0, y | 0)] === CAPIM) m.obj("dourado", x, y, { r: 0 }); else if (m.r() < .4 && m.g[m.i(x | 0, y | 0)] === GRAMA) m.obj("campo", x, y, { r: 0 }); }
    const mora = ["braquio", "trike", "para", "braquio", "estego", "ourano", "apato"]; past.forEach(([x, y, s], n) => { m.espalha("campo", 5, x, y, 9, 5, [GRAMA], 0); m.espalha("dourado", 4, x, y, 9, 5, [GRAMA, FOLHA], 0); m.espalha("frutas", 1, x, y, 8, 4, [GRAMA], 0); const e = mora[n % mora.length]; J.novo(new Bicho(e, x * T, (y + s * (s < 0 && e === "braquio" ? -1 : 1.4)) * T, { raio: 18 })); if (e !== "braquio" && e !== "apato") J.novo(new Bicho(e, (x + 5.4) * T, (y + s * 2.6) * T, { raio: 18 })); });
    for (const x of [262, 452]) m.obj("ossos", x, J.rua(x) - 9.4, { r: 0 }); m.obj("torre", 8, J.rua(8) - 6); m.obj("placa", 23, J.rua(23) - 5.4); m.obj("feno", 10, J.rua(10) + 6); m.obj("feno", 12, J.rua(12) + 6.6); J.novo(new Posto(...b2(12, J.rua(12) - 5))).liga(true); J.novo(new Natureza({ prox: 60 }));
    m.plantar = function () { Mapa.prototype.plantar.call(this); const d = volta * T, a = A * T, b = B * T; this.objs = this.objs.filter(o => !(o.mata && o.x - d >= a && o.x - d < b)); for (const o of this.objs.slice()) if (o.mata && o.x >= a && o.x < b) this.objs.push(Object.assign({}, o, { x: o.x + d })); this.fixos = this.objs.filter(o => o.fixo).sort((p, r) => p.y - r.y); this.vivos = this.objs.filter(o => !o.fixo); return this; }; // e a mesma mata
    // ------------------------------------------------ o bando chega por trás e passa pelo carro
    J.utv = J.novo(new UtvFuga(...b2(16, J.rua(16)), {})); const u = J.utv; J.rebanho = { x: u.x - 230, v: 2.7, lado: 1, vira: 520, espera: 250, obst: [], g: [] }; for (let n = 0; n < 17; n++) { const g = new GaliCorre(n, 0, 0); g.x = J.rebanho.x + g.sx; g.y = J.rua(g.x / T) * T + g.sy; J.rebanho.g.push(J.novo(g)); }
    J.missoes = [{ id: "lideres", total: 8, nome: P("MARCAR OITO LÍDERES DA MANADA", "TAG EIGHT HERD LEADERS"), curto: P("MARQUE OS LÍDERES", "TAG THE LEADERS"), txt: P("OS GALIMIMOS CORREM EM VOLTA DO UTV. A SETA AMARELA MOSTRA QUEM ESTÁ NA LIDERANÇA: ACERTE O DARDO NELE. DESVIE DAS PEDRAS E PULE OS TRONCOS COM A AÇÃO.", "THE GALLIMIMUS ARE RUNNING ALL AROUND THE UTV. THE YELLOW ARROW SHOWS WHO IS LEADING: HIT THAT ONE WITH A DART. DODGE THE ROCKS AND JUMP THE LOGS WITH ACTION."), alvos: () => J.rebanho.g.filter(g => g.lider).map(g => ({ x: g.x, y: g.y, alt: 72 })) }];
  },
  abertura(J) { J.fuga = 1; Fuga.embarca(J); J.fala("wul", P("ELES CORREM A SESSENTA POR HORA! SIGA A SETA AMARELA E ACERTE OS LÍDERES COM O DARDO.", "THEY RUN AT FORTY MILES AN HOUR! FOLLOW THE YELLOW ARROW AND TAG THE LEADERS WITH DARTS.")); J.fala("wul", P("PEDRA, DESVIE. TRONCO CAÍDO, PULE COM A AÇÃO. ELES TAMBÉM VÃO PULAR.", "ROCKS, DODGE. FALLEN LOGS, JUMP WITH ACTION. THEY WILL BE JUMPING TOO.")); },
  volta(J) { Fuga.volta(J); this.junta(J, J.utv.x - 60); },
  junta(J, x) { const B = J.rebanho, d = x - B.x; B.x += d; for (const g of B.g) { g.x += d; g.y = J.rua(g.x / T) * T + g.sy; } },
  // de novo no começo do campo, sem ninguém perceber: tudo o que se mexe volta junto com a câmera
  emenda(J) {
    const d = LIGA.P * T, u = J.utv; J.voltas++; for (const e of J.ents) if (e === u || e instanceof GaliCorre || e instanceof Dardo || e instanceof Jogado || e instanceof Ave && e.est === "voa") { e.x -= d; if (e instanceof Jogado) for (const k of ["x0", "x1", "tx"]) if (typeof e[k] === "number") e[k] -= d; } for (const j of J.jogs) j.x -= d; for (const l of [J.fxs, J.zs]) for (const f of l) f.x -= d; J.rebanho.x -= d; J.cx -= d; J.cam.x -= d; J.rastro = []; J.rastroB = 0; J.campo = J.campo2 = J.alvo = null;
    J.marco = 0; J.obst = J.obst.map(o => { if (o.aviso === "item") { if (!o.morto || o.q !== "kit") return o; const n = J.novo(new Item(o.q, o.x, o.y)); n.aviso = "item"; return n; } o.foi = 0; if (o.aviso === "pedra") o.morto = o.inv = 0; return o; });
  },
  lidera(J) { const B = J.rebanho, u = J.utv, l = B.g.filter(g => !g.marca && !g.cria && J.naTela(g, 10) && g.x > u.x - 90 && Math.hypot(g.x - u.x, g.y - u.y) > 90); if (!l.length) return; const g = l[Math.random() * l.length | 0]; g.lider = 1; g.muda = 0; Som.fx("radio"); },
  passo(J) {
    const u = J.utv, B = J.rebanho, fim = J.fimT > 0; B.obst = J.obst.filter(o => Math.abs(o.x - u.x) < 460); if (J.t % 12 === 0) Som.fx("passo", .15); B.v += ((fim ? 3.5 : J.jogs[0].caidoT ? 2.2 : 2.62 + lim((u.x + 44 - B.x) * .007, -1.05, 1)) - B.v) * .05; B.x += B.v; if (fim) { u.vx *= .985; if (J.fimT < 220) J.olhaPara = { x: B.x + 50, y: J.rua(B.x / T) * T - 14 }; return; } // a câmera acompanha o bando indo embora com os sinais piscando if (J.seg < 0) J.seg = 0;
    if (!u.dono && !J.jogs[0].caidoT) Fuga.embarca(J); Fuga.marcos(J); const fora = u.y / T - J.rua(u.x / T); if (Math.abs(fora) > 8.4) u.vy -= Math.sign(fora) * .5; // o campo é largo, mas a corrida é na trilha
    if (--B.vira <= 0) { B.vira = sorte(420, 700) | 0; B.lado *= -1; Som.fx("micro"); J.dica("vira", P("OLHA ISSO! O BANDO INTEIRO MUDA DE LADO JUNTO, FEITO CARDUME.", "LOOK AT THAT! THE WHOLE HERD CHANGES SIDES TOGETHER, LIKE A SCHOOL OF FISH.")); } if (B.g.some(g => g.lider)) B.espera = 0; else if (--B.espera <= 0) this.lidera(J);
    if (u.x > (LIGA.S + LIGA.P) * T) this.emenda(J);
  },
  frente(J, cam) { if (!J.fimT) Aviso.desenhar(cam); },
  fim(J) { J.fuga = 0; for (const g of J.rebanho.g) g.lider = 0; J.fala("wul", P("OITO SINAIS NO MAPA! AGORA DÁ PARA SABER ONDE ELES DORMEM. E O RESORT É LOGO ALI NA FRENTE.", "EIGHT SIGNALS ON THE MAP! NOW WE KNOW WHERE THEY SLEEP. AND THE RESORT IS JUST AHEAD.")); }
};
