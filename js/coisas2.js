// Coisas do vale, do aviário e da avenida: o que se carrega nas mãos, girosferas, cristais, ventiladores, ônibus, canhões de rede e pteranodontes
"use strict";
// figuras pequenas, desenhadas ponto a ponto
const FIGURA = {
  ovo: [{ o: "#3a2a1c", a: "#f4e8cc", b: "#d8c098", c: "#a07c50" }, ["...ooo...", "..oaaao..", ".oaaaaao.", ".oaacaabo", "oaaaaaabo", "oacaaabbo", "oaaaacbbo", ".oabbbbo.", "..ooooo.."]],
  pipoca: [{ o: "#2a1a1a", a: "#fff4d0", b: "#ffd870", r: "#d83a2a", w: "#f4f0f0", d: "#a02418" }, ["..oaoao..", ".oabaabo.", "oabaaabao", "orwrwrwdo", "orwrwrwdo", ".owrwrwo.", ".orwrwro.", ".owrwrdo.", "..ooooo.."]],
  peixe: [{ o: "#1c2430", a: "#cfe0ea", b: "#7f9fb4", c: "#8a5a30", d: "#5e3a1e" }, ["..oo...oo..", ".oabo.oabo.", "oaabooaaboo", "occcccccccco", "ocdcdcdcdcdo", "occcccccccco", "ocdcdcdcdcdo", ".oooooooooo."]],
  carne: [{ o: "#2a1210", a: "#e88070", b: "#b8402e", w: "#f4ecd8" }, ["......ooo", "..oooowwo", ".obaaaowo", "obaaaaboo", "obaaabbo.", ".obbbbo..", "..oooo..."]]
}, FIG_ = {};
const figura = (n, x, y) => { let c = FIG_[n]; if (!c) { const [cor, l] = FIGURA[n], [cv, k] = novaTela(Math.max(...l.map(s => s.length)), l.length); l.forEach((s, b) => [...s].forEach((q, a) => { if (cor[q]) { k.fillStyle = cor[q]; k.fillRect(a, b, 1, 1); } })); c = FIG_[n] = cv; } V.c.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); };

const CARGA = {
  ovo: { nome: P("PEGAR O OVO", "PICK UP THE EGG"), peso: .86, cai: 1, mis: "ovos" },
  peixe: { nome: P("PEGAR OS PEIXES", "PICK UP THE FISH"), peso: .9, cai: 1, mis: "comedouros" },
  pipoca: { nome: P("PEGAR PIPOCA", "GET POPCORN"), peso: 1, mis: "dodos" }
};
class Carga { // coisa que se leva nas mãos; se quem leva tromba, cai no chão (e não quebra)
  constructor(tipo, x, y, o) { Object.assign(this, { tipo, x, y, x0: x, y0: y, t: Math.random() * 60 | 0, dono: null }, CARGA[tipo], o || {}); }
  acaoPara(j) { return this.dono || this.ladrao || j.leva || j.veic || j.monta || dist(this, j) > 28 ? null : { txt: this.nome, x: this.x, y: this.y, alt: 26, faz: () => this.sobe(j) }; }
  sobe(j) { this.dono = j; j.leva = this; Som.fx("item"); J.foca(this.mis); if (this.aoPegar) this.aoPegar(this); }
  larga() { const j = this.dono; if (!j) return; j.leva = null; this.dono = null; this.x = j.x; this.y = j.y + 3; if (J.mapa.t(this.x, this.y) === FUNDO) { this.x = this.x0; this.y = this.y0; } }
  passo() { this.t++; const l = this.ladrao; if (this.dono) { this.x = this.dono.x; this.y = this.dono.y; } else if (l) { this.x = l.x; this.y = l.y + .4; if (l.quieto) { this.ladrao = null; this.x0 = this.x; this.y0 = this.y += 5; Som.fx("item"); J.dica("ovoSolto", P("O OVO ESTÁ INTEIRO! PEGUE COM A AÇÃO E LEVE ATÉ O NINHO.", "THE EGG IS FINE! PICK IT UP WITH ACTION AND TAKE IT TO THE NEST.")); } } }
  naMao(x, y, dir) { if (this.arte) return spr(this.arte[0], this.arte[1], x + (dir === 0 || dir === 1 || dir === 7 ? 8 : dir > 2 && dir < 6 ? -8 : 0), y - 6, false, { esc: .8 }); figura(this.tipo, x + (dir === 0 || dir === 1 || dir === 7 ? 6 : dir > 2 && dir < 6 ? -6 : 0), y - 11); }
  desenhar(cam) { if (this.dono) return; const x = this.x - cam.x, y = this.y - cam.y, l = this.ladrao; if (!l) sombra(x, y, 6, 2.5); if (this.arte) return spr(this.arte[0], this.arte[1], x, y); figura(this.tipo, x, y - (l ? (this.colo || 15) + (l.passoT & 1) : 0)); }
}
class Lugar { // onde a coisa carregada tem de ser entregue
  constructor(tipo, x, y, o) { Object.assign(this, { tipo, x, y, n: 0, t: 0, perto: 46, total: 1, txt: P("COLOCAR AQUI", "PLACE IT HERE") }, o || {}); if (this.r) solido(x, y - 4, this.r, 30); }
  acaoPara(j) { return j.leva && j.leva.tipo === this.tipo && this.n < this.total && !j.veic && dist(this, j) < this.perto ? { txt: this.txt, x: this.x, y: this.y, alt: this.alt || 40, tempo: 24, faz: () => { const c = j.leva; if (!c) return; j.leva = null; c.dono = null; c.morto = true; this.n++; Som.fx("ok"); if (this.aoPor) this.aoPor(this, j); J.conta(this.mis); } } : null; }
  passo() { this.t++; } desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; spr(this.f, this.qual ? this.qual(this) : this.n ? this.q1 : this.q0, x, y); if (this.depois) this.depois(this, x, y); }
}

// ---------------------------------------------------------------- vale: girosferas, plantas, braquiossauro gripado, cristais
class Berco { // onde a girosfera encaixa na estação
  constructor(x, y) { Object.assign(this, { x, y, cheio: 0, t: 0 }); }
  passo() { this.t++; if (this.cheio) return; for (const e of J.ents) if (e instanceof Esfera && !e.guardada && !e.morto && dist(e, this) < 44 && Math.hypot(e.vx, e.vy) < 2.2) { const g = [e.dono, e.carona].filter(q => q && q.veic === e); e.dono = e.carona = null; g.forEach((q, i) => { q.veic = null; q.inv = Math.max(q.inv, 20); q.x = this.x + i * 14; q.y = this.y + 34; }); if (g.length) Som.fx("porta"); e.guardada = 1; e.morto = true; this.cheio = 1; Som.fx("posto"); J.fx(5, this.x, this.y - 30, { vida: 26 }); J.conta("girosferas"); return; } }
  desenhar(cam) { spr("esfera_obj", this.cheio ? 5 : 4, this.x - cam.x, this.y - cam.y + 8); }
}
class Erva { // planta de remédio
  constructor(x, y) { Object.assign(this, { x, y, t: Math.random() * 90 | 0, on: true }); }
  acaoPara(j) { return this.on && !j.veic && !j.monta && dist(this, j) < 32 ? { txt: P("COLHER A PLANTA", "PICK THE PLANT"), x: this.x, y: this.y, alt: 38, tempo: 40, faz: () => { this.on = false; Som.fx("item"); J.conta("remedio"); J.ervas = (J.ervas || 0) + 1; if (J.ervas === 3) J.fala("wul", P("AS TRÊS PLANTAS! AGORA MISTURE NO CARRINHO, AO LADO DO BRAQUIOSSAURO.", "ALL THREE PLANTS! NOW MIX THEM AT THE CART, NEXT TO THE BRACHIOSAURUS.")); } } : null; }
  passo() { this.t++; } desenhar(cam) { if (!this.on) return; const x = this.x - cam.x, y = this.y - cam.y; sombra(x, y, 14, 5); spr("obj_vale", 7, x, y); if (this.t % 50 < 10) spr("fx", 5, x + Math.sin(this.t) * 10, y - 20, false, { esc: .3 }); }
}
class Cristal { // apagado: escuridão. aceso: luz que os raptores vermelhos não aguentam
  constructor(x, y, o) { Object.assign(this, { x, y, on: false, t: 0, r: 104, cor: "#48c8f0" }, o || {}); solido(x, y - 5, 14, 50); }
  acaoPara(j) { return !this.on && !j.veic && !j.monta && dist(this, j) < 40 ? { txt: P("ACENDER O CRISTAL", "LIGHT THE CRYSTAL"), x: this.x, y: this.y, alt: 60, tempo: 50, faz: () => { this.liga(); J.conta(this.mis || "cristais"); } } : null; }
  liga(ja) { this.on = true; if (ja) return; Som.fx("carga"); Som.fx("vida"); for (let i = 0; i < 8; i++) J.fx(5, this.x + sorte(-24, 24), this.y - sorte(6, 50), { vida: 20 + i * 4, esc: .5 }); }
  brilho() { return this.on ? [{ x: this.x, y: this.y - 22, r: this.r + 40, cor: this.cor }, { x: this.x, y: this.y - 22, r: 48, cor: "#a0e8ff" }] : { x: this.x, y: this.y - 20, r: 24, cor: "#20405a" }; }
  passo() { this.t++; } desenhar(cam) { spr("obj_caverna", this.on ? 1 : 2, this.x - cam.x, this.y - cam.y); if (this.on && this.t % 40 === 0) J.fx(5, this.x + sorte(-20, 20), this.y - sorte(10, 50), { vida: 18, esc: .3 }); }
}

// ---------------------------------------------------------------- aviário
class Ventilador {
  constructor(x, y, o) { Object.assign(this, { x, y, on: false, t: 0 }, o || {}); solido(x, y - 6, 15, 60); }
  acaoPara(j) { return !this.on && !j.veic && dist(this, j) < 38 ? { txt: P("LIGAR O VENTILADOR", "TURN ON THE FAN"), x: this.x, y: this.y, alt: 80, tempo: 60, faz: () => { this.liga(); J.conta("ventiladores"); } } : null; }
  liga(ja) { this.on = true; if (!ja) { Som.fx("alavanca"); Som.fx("helice"); J.trem(3); } }
  passo() { this.t++; if (this.on && J.naTela(this, 60)) { if (this.t % 10 === 0) J.fx(6 + (this.t / 10 | 0) % 3, this.x + sorte(-20, 20), this.y - sorte(10, 50), { vida: 40, esc: .5, vx: sorte(-1.4, 1.4), vy: sorte(-.4, .3), alfa: .35 }); if (this.t % 120 === 0) Som.fx("helice"); } }
  desenhar(cam) { spr("obj_aviario", this.on ? 3 : 2, this.x - cam.x, this.y - cam.y, this.on && this.t >> 2 & 1); }
}
const Nevoa = { // neblina do domo: some em volta de quem anda e perto dos ventiladores ligados
  tela: null, nuvem: null,
  faz() { const N = 256, [c, x] = novaTela(N, N), im = x.createImageData(N, N), d = im.data, v = (a, b) => { const u = a / N, w = b / N, f = (p, q) => Ruido(p * 6 + 3, q * 6 + 8) * .65 + Ruido(p * 15 + 9, q * 15 + 2) * .35; return f(u, w) * (1 - u) * (1 - w) + f(u - 1, w) * u * (1 - w) + f(u, w - 1) * (1 - u) * w + f(u - 1, w - 1) * u * w; }; for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const n = lim((v(a, b) - .24) * 2.4, 0, 1) * 5, q = Math.floor(n) + ((n % 1) * 16 > BAY[(a & 3) + (b & 3) * 4] ? 1 : 0), i = (b * N + a) * 4; d[i] = 196; d[i + 1] = 214; d[i + 2] = 206; d[i + 3] = 60 + q * 33; } x.putImageData(im, 0, 0); this.nuvem = c; },
  desenhar(cam, forca, furos) {
    if (forca < .04) return; if (!this.nuvem) this.faz(); if (!this.tela || this.tela[0].width !== V.W) this.tela = novaTela(V.W, V.H); const [cv, x] = this.tela, N = 256; x.globalCompositeOperation = "copy"; x.fillStyle = "rgba(0,0,0,0)"; x.fillRect(0, 0, V.W, V.H); x.globalCompositeOperation = "source-over"; for (const [vx, vy, e] of [[.22, .05, 1], [-.12, .09, 1]]) { const ox = -(((cam.x * e + J.t * vx) % N + N) % N), oy = -(((cam.y * e + J.t * vy) % N + N) % N); x.globalAlpha = e === 1 && vx < 0 ? .6 : .9; for (let b = oy; b < V.H; b += N) for (let a = ox; a < V.W; a += N) x.drawImage(this.nuvem, Math.round(a), Math.round(b)); } x.globalAlpha = 1; x.globalCompositeOperation = "destination-out"; for (const f of furos) { const g = Nevoa.furo(f.r); x.drawImage(g, Math.round(f.x - cam.x - g.width / 2), Math.round(f.y - cam.y - g.height / 2)); } x.globalCompositeOperation = "source-over"; const c = V.c; c.globalAlpha = forca; c.drawImage(cv, 0, 0); c.globalAlpha = 1;
  },
  furos: {}, furo(r) { r = Math.round(r / 8) * 8; if (this.furos[r]) return this.furos[r]; const [c, x] = novaTela(r * 2, r * 2), im = x.createImageData(r * 2, r * 2), d = im.data; for (let b = 0; b < r * 2; b++) for (let a = 0; a < r * 2; a++) { const v = lim((1 - Math.hypot(a - r, b - r) / r) * 1.9, 0, 1) * 6, q = Math.floor(v) + ((v % 1) * 16 > BAY[(a & 3) + (b & 3) * 4] ? 1 : 0); d[(b * r * 2 + a) * 4 + 3] = Math.min(255, q * 42); } x.putImageData(im, 0, 0); return this.furos[r] = c; }
};
// pteranodonte: circula lá em cima, a sombra no chão avisa, mergulha, pousa um instante (hora do dardo) e volta a voar
class Ptera extends Bicho {
  constructor(x, y, o) { super("ptera", x, y, Object.assign({ modo: "voa", z: 96, est: "voa", ang: Math.random() * 6.28, raio: 120, giro: Math.random() < .5 ? 1 : -1, espera: sorte(160, 420) | 0, alto: 1, valente: 1 }, o || {})); this.cx = x; this.cy = y; }
  get quieto() { return this.est === "dorme" || this.est === "ok"; }
  get noChao() { return this.z < 6; }
  acerta(x, y, r) { return this.z < 34 && super.acerta(x, y, r + (this.z > 6 ? 5 : 0)); }
  levar(tipo, f, ang, quem, extra) { if (this.est === "ok" || this.est === "dorme") return false; if (this.presa) this.solta(1); if (tipo === "rede") f = 1.5, tipo = "dardo"; const r = super.levar(tipo, f, ang, quem, extra); if (this.est === "dorme") { this.z = 0; this.alto = 0; } else if (tipo === "dardo" && this.est === "come") { this.est = "pousa"; this.recT = 60; } this.vx = this.vy = 0; return r; }
  assusta() { if (this.est === "pousa" || this.est === "come") this.recT = Math.min(this.recT || 0, 10); } acorda() {}
  solta(ja) { const j = this.presa; this.presa = null; if (!j) return; j.preso = null; j.inv = 90; j.alt0 = 0; j.dorT = 10; j.kx = this.vx * .4; j.ky = this.vy * .4; for (let i = 0; i < 90 && !J.mapa.cabe(j.x, j.y, 6, PASSA.pe); i++) { const a = i * 2.4; j.x += Math.cos(a) * i * .5; j.y += Math.sin(a) * i * .5; } Som.fx("pouso"); }
  livre(x, y) { return J.mapa.cabe(x, y, 14, PASSA.seco); }
  passo() {
    this.t++; if (this.piscaT > 0) this.piscaT--; const e = this.e; if (this.sonoT > 0) this.sonoT--; else if (this.sono > 0 && this.est !== "dorme") this.sono = Math.max(0, this.sono - .004); this.alto = this.z > 14 ? 1 : 0; if (this.est === "ok") { this.z = Math.max(0, this.z - 1); return; }
    if (this.est === "dorme") { if (this.t % 46 === 0) J.zzz(this.x + sorte(-6, 6), this.y - 18); if (--this.dormeT <= 0) { this.est = "sobe"; this.sono = 0; } return; } if (this.tontoT > 0) { this.tontoT--; this.vx *= .85; this.vy *= .85; if (this.z > 0) this.z = Math.max(0, this.z - 1.6); return; }
    this.passoT += .1; const voaPara = (x, y, v, g = .06) => { const a = Math.atan2(y - this.y, x - this.x); this.vx += (Math.cos(a) * v - this.vx) * g; this.vy += (Math.sin(a) * v - this.vy) * g; this.x += this.vx; this.y += this.vy; };
    if (this.est === "voa") {
      this.z += (this.zv || 92 + Math.sin(this.t * .01 + this.cx) * 16 - this.z) * .03; this.ang += .011 * this.giro; const m = J.comeAqui && J.comeAqui.find(c => (c.fregues || 0) < 3 && dist(c, this) < 900); if (m && this.valente !== 2 && this.t % 40 === 0 && Math.random() < .5) { m.fregues = (m.fregues || 0) + 1; this.comida = m; this.pi = m.fregues; this.est = "desce"; return; }
      voaPara(this.cx + Math.cos(this.ang) * this.raio, this.cy + Math.sin(this.ang) * this.raio * .7, e.vel); if (this.t % 400 === 0 && J.naTela(this, 40)) Som.fx("ptera", .5);
      if (--this.espera <= 0 && J.t > (J.boteLivre || 0)) { const q = this.quemPerto(e.visao); if (q && !q.preso && !J.fimT && this.valente) { this.est = "mira"; this.alvo = q; this.miraT = [96, 78, 62][J.dif]; J.boteLivre = J.t + [260, 190, 130][J.dif]; if (J.naTela(this, 60)) Som.fx("ptera"); } else this.espera = 60; } return;
    }
    if (this.est === "mira") { const q = this.alvo; this.mx = q.x; this.my = q.y; voaPara(q.x - Math.cos(this.ang) * 80, q.y - 60, 2.6, .05); this.z += (112 - this.z) * .04; if (--this.miraT <= 0) { this.est = "mergulha"; this.mT = 0; this.sx = this.x; this.sy = this.y; this.sz = this.z; Som.fx("ptera"); } return; }
    if (this.est === "mergulha") { const n = 34, u = ++this.mT / n; const ax = this.x, ay = this.y; this.x = this.sx + (this.mx - this.sx) * u; this.y = this.sy + (this.my - this.sy) * u; this.z = this.sz * (1 - u * u); this.vx = this.x - ax; this.vy = this.y - ay; if (u >= 1) { this.z = 0; for (const j of J.jogs) if (Math.hypot(j.x - this.x, (j.y - this.y) * 1.2) < 24) { const pode = !j.veic && !j.monta && j.inv <= 0 && !j.caidoT; if (j.levar(e.dano, Math.atan2(this.vy, this.vx), 2)) { if (pode && !j.caidoT && J.dif) { this.presa = j; j.preso = this; j.dorT = 0; this.est = "carrega"; this.cT = 74; const a = Math.atan2(this.vy, this.vx); this.ca = a; return; } } } this.est = "pousa"; this.recT = [250, 200, 160][J.dif]; Som.fx("pouso"); J.fx(14, this.x, this.y, { esc: .6 }); if (!this.livre(this.x, this.y)) this.est = "sobe"; J.dica("pousou", P("ELE POUSOU! É AGORA: DARDO NELE ANTES QUE LEVANTE VOO.", "IT LANDED! NOW: DART IT BEFORE IT TAKES OFF.")); } return; }
    if (this.est === "carrega") { const j = this.presa; if (!j) { this.est = "sobe"; return; } this.z += ((this.cT > 26 ? 40 : 8) - this.z) * .09; let x = this.x + Math.cos(this.ca) * 2, y = this.y + Math.sin(this.ca) * 1.6; if (!J.mapa.em(x >> 4, y >> 4) || x < 40 || y < 60 || J.mapa.t(x, y) === PAREDE) { this.ca += 1.2; x = this.x; y = this.y; } this.vx = x - this.x; this.vy = y - this.y; this.x = x; this.y = y; j.x = x; j.y = y + 2; j.inv = 4; if (--this.cT <= 0 && J.mapa.cabe(x, y, 6, PASSA.pe) || this.cT < -80) { this.solta(); this.est = "sobe"; } return; }
    if (this.est === "desce") { const m = this.comida, a = this.pi * 2.1, x = m.x + Math.cos(a) * 42, y = m.y + 14 + Math.sin(a) * 20; voaPara(x, y, 2.2, .08); this.z = Math.max(0, this.z - .8); if (Math.hypot(x - this.x, y - this.y) < 8) { this.vx = this.vy = 0; if (this.z <= 1) { this.z = 0; this.est = "come"; this.recT = 900; this.dir = m.x > this.x ? 0 : 4; } } return; }
    if (this.est === "come") { this.vx = this.vy = 0; const q = this.quemPerto(54); if (q && q.correndo) this.recT = 0; if (--this.recT <= 0) { this.est = "sobe"; if (this.comida) this.comida.fregues--; this.comida = null; } return; }
    if (this.est === "pousa") { this.vx *= .8; this.vy *= .8; if (--this.recT <= 0) { this.est = "sobe"; Som.fx("ptera", .4); } return; }
    if (this.est === "sobe") { this.z += 1.5; voaPara(this.cx, this.cy, 2, .04); if (this.z > 84) { this.est = "voa"; this.espera = sorte(260, 560) | 0; } }
  }
  quadro() {
    const d = dirBicho(this.vx || .1, this.vy), v = this.vx < 0, b = Math.floor(this.passoT) & 3, e = this.est; if (e === "dorme") return [21, 0]; if (e === "ok") return [this.t % 300 < 40 ? 18 : 16, 0]; if (e === "come") return [this.t >> 5 & 1 ? 19 : 16, this.dir === 4]; if (e === "pousa") return this.tontoT > 0 ? [20, 0] : [this.recT % 90 < 30 ? 18 : this.recT % 90 < 60 ? 16 : 20, v]; if (e === "carrega") return [23, v]; if (e === "sobe" && this.z < 26) return [22, v]; if (e === "mergulha") return [this.vy > Math.abs(this.vx) ? 15 : 3, v]; if (d === 2) return [12 + (b === 3 ? 1 : b), 0]; const bate = this.z > 90 && this.t % 200 > 90 ? 1 : b; return d === 6 ? [8 + bate, v] : Math.abs(this.vy) > Math.abs(this.vx) * .45 ? [this.vy > 0 ? 4 + bate : 8 + bate, v] : [bate === 3 ? 1 : bate, v];
  }
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y; if (x < -120 || x > V.W + 120 || y < -60 || y > V.H + 220) return; const c = V.c, k = 1 - Math.min(1, this.z / 150);
    if (this.z > 4) { const mx = this.est === "mira" ? this.mx - cam.x : x, my = this.est === "mira" ? this.my - cam.y : y, u = this.est === "mira" ? 1 - this.miraT / 96 : k * .6; const r = 12 + u * 14; c.fillStyle = this.est === "mira" || this.est === "mergulha" ? `rgba(20,6,10,${.3 + u * .3})` : "rgba(4,10,16,.3)"; c.beginPath(); c.ellipse(Math.round(mx), Math.round(my), r * 1.5, r * .5, 0, 0, 7); c.ellipse(Math.round(mx), Math.round(my), r * .5, r * .62, 0, 0, 7); c.fill(); if (this.est === "mira") { c.strokeStyle = this.t & 8 ? "#ff5734" : "#ffd23c"; c.beginPath(); c.ellipse(Math.round(mx), Math.round(my), 40 - u * 18, 17 - u * 7, 0, 0, 7); c.stroke(); txt("!", mx, my - 52, "verm", 1, "c"); } } else sombra(x, y, 22, 7);
    const [q, v] = this.quadro(), A = window.ARTE.spr.ptera, n = A && A[q] ? q : q > 15 ? 1 : q & 7; spr("ptera", n, x, y - this.z - (this.presa ? 50 : 0) + (this.z > 4 ? (A && A[n] ? A[n][3] * .5 : 14) : 4), v, this.piscaT > 3 ? { tinta: "#ffffff" } : null);
    if (this.sono > 0 && this.est !== "ok") barraMini(x, y - this.z - 40, this.est === "dorme" ? this.dormeT / 620 : this.sono / this.sonoMax, this.est === "dorme" ? "#74ceff" : "#c08aff", 26); if (this.est === "ok") { c.fillStyle = "#000010"; c.fillRect(x - 3, y - 48, 7, 7); c.fillStyle = this.t & 16 ? "#74ff57" : "#1f7434"; c.fillRect(x - 2, y - 47, 5, 5); } else if (this.colar && this.est === "dorme") J.seta(x, y - 50);
  }
}

// ---------------------------------------------------------------- avenida: pontos de ônibus, dodôs, canhões de rede, holofotes
class Parada {
  constructor(x, y, grupo, o) { Object.assign(this, { x, y, t: 0, gente: grupo.map((q, i) => ({ q, atlas: "gente" + (q > 3 ? (q >> 2) + 1 : ""), b: (q & 3) * 6, x: x + (i - (grupo.length - 1) / 2) * 24, y: y + (i % 2) * 9, t: q * 40 })), vazia: false }, o || {}); }
  passo() { this.t++; const b = J.onibus; if (this.vazia || !b || !b.dono) return; if (!this.vai && dist(b, this) < 128 && Math.hypot(b.vx, b.vy) < .8) { this.vai = 1; Som.fx("porta"); if (this.fala) J.fala("tur" + this.gente[0].q, this.fala); } if (this.vai) { let n = 0; for (const p of this.gente) { if (p.foi) continue; n++; const a = b.x - p.x, c = b.y + 14 - p.y, d = Math.hypot(a, c); if (d < 22 || this.vai > 220) { p.foi = 1; b.dentro.push(p); Som.fx("item"); } else { p.x += a / d * 1.7; p.y += c / d * 1.7; p.dx = a; } } this.vai++; if (!n) { this.vazia = true; J.foca("visitantes"); J.fala("wul", P("TODOS A BORDO! LEVE ATÉ A ENTRADA DO CENTRO DE VISITANTES E PARE.", "ALL ABOARD! DRIVE TO THE VISITOR CENTER ENTRANCE AND STOP.")); } } }
  desenhar(cam) { for (const p of this.gente) if (!p.foi) { p.t++; const x = p.x - cam.x, y = p.y - cam.y; sombra(x, y, 8, 3.5); if (this.vai) spr(p.atlas, p.b + 2 + (p.t >> 3 & 1), x, y, p.dx < 0); else { const s = p.t % 260; spr(p.atlas, p.b + (s < 150 ? 0 : 5), x, y + (s < 150 && s & 8 ? -1 : 0)); if (p.t & 32) txt("!", x, y - 46, "ouro", 1, "c"); } } }
}
class Entrada { // onde o ônibus descarrega
  constructor(x, y, px, py) { Object.assign(this, { x, y, px, py, t: 0, saindo: [], chao: 1 }); }
  passo() { this.t++; const b = J.onibus; if (b && b.dentro.length && dist(b, this) < 120 && Math.hypot(b.vx, b.vy) < .8 && this.t % 16 === 0) { const p = b.dentro.shift(); p.x = b.x; p.y = b.y - 10; this.saindo.push(p); if (!b.dentro.length) { this.fecha = 1; } } for (const p of this.saindo) { const a = this.px - p.x, c = this.py - p.y, d = Math.hypot(a, c); p.t++; p.dx = a; p.dy = c; if (d < 6) p.foi = 2; else { p.x += a / d * 1.7; p.y += c / d * 1.7; } } this.saindo = this.saindo.filter(p => p.foi !== 2); if (this.fecha && !this.saindo.length) { this.fecha = 0; J.conta("visitantes"); } }
  desenhar(cam) { const b = J.onibus, x = this.x - cam.x, y = this.y - cam.y; if (b && b.dentro.length) { V.c.strokeStyle = this.t & 16 ? "rgba(255,220,90,.9)" : "rgba(255,220,90,.35)"; V.c.beginPath(); V.c.ellipse(Math.round(x), Math.round(y), 70 + (this.t >> 3 & 3), 26, 0, 0, 7); V.c.stroke(); } for (const p of this.saindo) spr(p.atlas, p.b + (Math.abs(p.dx) > Math.abs(p.dy) ? 2 + (p.t >> 3 & 1) : 4), p.x - cam.x, p.y - cam.y, p.dx < 0); }
}
class Pipoqueira { constructor(x, y) { Object.assign(this, { x, y, t: 0 }); solido(x, y - 4, 13, 50); } acaoPara(j) { return !j.leva && !j.veic && dist(this, j) < 36 ? { txt: P("PEGAR PIPOCA", "GET POPCORN"), x: this.x, y: this.y, alt: 58, tempo: 20, faz: () => { const c = J.novo(new Carga("pipoca", j.x, j.y)); c.sobe(j); J.dica("pipoca", P("AGORA CHEGUE PERTO DE UM DODÔ. ELE VEM ATRÁS DA PIPOCA ATÉ O CERCADO!", "NOW WALK UP TO A DODO. IT WILL FOLLOW THE POPCORN ALL THE WAY TO THE PEN!")); } } : null; } passo() { this.t++; if (this.t % 26 === 0 && J.naTela(this, 20)) this.pop = { x: sorte(-6, 6), t: 0 }; } desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; spr("obj_avenida2", 5, x, y); if (this.pop && this.pop.t < 16) { const p = this.pop; p.t++; V.c.fillStyle = "#fff4d0"; V.c.fillRect(Math.round(x + p.x + p.t * .3), Math.round(y - 34 - Math.sin(p.t / 16 * 3.14) * 9), 2, 2); } } brilho() { return { x: this.x, y: this.y - 30, r: 48, cor: "#a08040" }; } }
class Dodo extends Bicho { // segue quem tem pipoca, em fila
  constructor(x, y, o) { super("dodo", x, y, o); }
  pensa(e) { if (this.casa) return this.pasta(e); const j = J.jogs.find(q => q.leva && q.leva.tipo === "pipoca" && !q.veic && dist(q, this) < (this.gosta ? 420 : 120)); if (j) { if (!this.gosta) { this.gosta = 1; Som.fx("dodo"); J.fx(5, this.x, this.y - 22, { vida: 20, esc: .5 }); } this.come = false; const d = dist(j, this); if (d > 420) { this.gosta = 0; return; } if (d > 60 && Math.hypot(this.x - (this.ex || 0), this.y - (this.ey || 0)) < 10) this.emperra = (this.emperra || 0) + 1; else { this.emperra = 0; this.ex = this.x; this.ey = this.y; } if (this.emperra > 50 && this.emperra % 50 < 24) return this.anda(this.rumoLivre(Math.atan2(j.y - this.y, j.x - this.x) + (this.emperra % 100 < 50 ? 1.5 : -1.5), 18), 1.5); if (d > 30) { const ve = J.mapa.linha(this.x, this.y, j.x, j.y, PASSA.bicho), r = !ve && J.campo ? J.campo.rumo(this.x, this.y) : null; this.anda(r ? Math.atan2(r[1], r[0]) : this.rumoLivre(Math.atan2(j.y - this.y, j.x - this.x), 14), d > 80 ? 1.75 : 1.35); } else { this.vx *= .7; this.vy *= .7; } return; } this.gosta = 0; return this.pasta(e); }
  passo() { const c = J.cercado; if (c && !this.casa && this.x > c.x0 && this.x < c.x1 && this.y > c.y0 && this.y < c.y1) { this.casa = 1; this.x0 = (c.x0 + c.x1) / 2; this.y0 = (c.y0 + c.y1) / 2; this.raio = 46; Som.fx("dodo"); J.fx(5, this.x, this.y - 20, { vida: 24, esc: .6 }); J.conta("dodos"); } super.passo(); if (this.casa) { this.x = lim(this.x, c.x0 + 8, c.x1 - 8); this.y = lim(this.y, c.y0 + 8, c.y1 - 6); } }
}
class CanhaoRede { // só funciona com o Ceratops tonto ou bem na frente; recarrega sozinho
  constructor(x, y, o) { Object.assign(this, { x, y, t: 0, carga: 0, ang: 0 }, o || {}); solido(x, y - 4, 13, 44); }
  acaoPara(j) { if (this.carga > 0 || this.fora || j.veic || dist(this, j) > 40) return null; const b = J.alvoCanhao; if (!b || b.quieto || dist(b, this) > 330) return null; return { txt: b.tontoT > 0 ? P("DISPARAR A REDE!", "FIRE THE NET!") : P("ESPERE ELE FICAR TONTO", "WAIT UNTIL IT IS DIZZY"), x: this.x, y: this.y, alt: 48, faz: () => { if (b.tontoT <= 0) { Som.fx("nao"); J.dica("canhao", P("AINDA NÃO! FAÇA ELE BATER NUMA PEDRA. TONTO, A REDE PEGA.", "NOT YET! MAKE IT HIT A ROCK. ONCE DIZZY, THE NET HOLDS.")); return; } this.carga = 540; Som.fx("rede"); J.trem(4); J.novo(new RedeGrande(this.x, this.y, b)); } }; }
  passo() { this.t++; if (this.carga > 0) this.carga--; const b = J.alvoCanhao; if (b) this.vira = b.x < this.x; }
  desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; spr("obj_avenida2", 6, x, y, this.vira); if (this.carga > 0) barraMini(x, y - 50, 1 - this.carga / 540, "#74ceff"); else if (J.alvoCanhao && J.alvoCanhao.tontoT > 0 && !J.alvoCanhao.quieto && dist(J.alvoCanhao, this) < 330) J.seta(x, y - 50); }
}
class RedeGrande { constructor(x, y, alvo) { Object.assign(this, { x, y, x0: x, y0: y, alvo, t: 0, alto: 1 }); } passo() { const u = ++this.t / 20, a = this.alvo; this.x = this.x0 + (a.x - this.x0) * u; this.y = this.y0 + (a.y - this.y0) * u; if (u >= 1) { this.morto = true; a.levar("rede2", 1, 0, J.jogs[0]); } } desenhar(cam) { spr("fx", 11, this.x - cam.x, this.y - cam.y - 20 - Math.sin(this.t / 20 * 3.14) * 40, false, { esc: .6 + this.t * .09, giro: this.t * .2 }); } }
class Holofote {
  constructor(x, y, o) { Object.assign(this, { x, y, on: false, t: 0, r: 150, luz: 1 }, o || {}); solido(x, y - 4, 12, 58); }
  acaoPara(j) { return !this.on && !j.veic && dist(this, j) < 38 ? { txt: P("LIGAR O HOLOFOTE", "TURN ON THE FLOODLIGHT"), x: this.x, y: this.y, alt: 64, tempo: 50, faz: () => { this.liga(); J.conta("holofotes"); } } : null; }
  liga(ja) { this.on = true; if (!ja) { Som.fx("alavanca"); Som.fx("carga"); for (const b of J.bichos()) if (b.e.medoLuz && dist(b, this) < this.r + 30) b.assusta(this, 200); } }
  brilho() { return this.on ? [{ x: this.x, y: this.y - 10, r: this.r + 30, cor: "#d8d8c0" }] : null; }
  passo() { this.t++; } desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; spr("obj_avenida2", this.on ? 1 : 0, x, y); }
}