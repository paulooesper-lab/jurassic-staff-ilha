// Vida do ambiente: araras e tucanos, borboletas, libélulas gigantes, pteranodonte no céu e a disputa dos cabeçudos. Nada aqui machuca nem atrapalha
"use strict";
const AVE = { arara: 0, azul: 1, tucano: 2 }, BATE = [0, 1, 2, 1];
class Ave { // pousada na copa (sai voando quando alguém chega perto) ou cruzando o céu em bando
  constructor(k, x, y, z, o) { Object.assign(this, { k, x, y, z, vx: 0, vy: 0, vz: 0, t: Math.random() * 90 | 0, est: "voa", dir: 1, alto: 1, ritmo: 5 + (Math.random() * 2 | 0) }, o || {}); }
  decola(j) { this.est = "voa"; this.alto = 1; this.t = Math.random() * 6 | 0; this.dir = this.x >= j.x ? 1 : -1; if (Math.random() < .25) this.dir = -this.dir; this.vx = this.dir * sorte(1.7, 2.4); this.vy = sorte(-.7, .1); this.vz = sorte(.5, .9); }
  passo() {
    this.t++; if (this.est === "pousa") { if (this.t % 9 === 0) for (const j of J.jogs) if (Math.hypot(this.x - j.x, this.y - j.y) < (j.correndo || j.veic || j.monta ? 120 : 78)) { for (const e of J.ents) if (e instanceof Ave && e.est === "pousa" && dist(e, this) < 70) e.decola(j); Som.fx(this.k === 2 ? "tucano" : "arara", .8); break; } if (this.t % 170 === 0 && Math.random() < .5) this.dir = -this.dir; return; }
    this.x += this.vx; this.y += this.vy; if (this.vz > 0 && this.z < 170) { this.z += this.vz; } this.y += Math.sin(this.t * .05 + this.k) * .12; if (!J.naTela(this, 330)) this.morto = true;
  }
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y, v = this.dir < 0; if (x < -60 || x > V.W + 60) return; if (this.est === "pousa") return spr("aves", this.k * 5 + 4, x, y - this.z + (this.t % 120 < 8 ? 1 : 0), v);
    const plana = this.t % 150 > 105, q = plana ? 1 : BATE[Math.floor(this.t / this.ritmo) & 3]; sombra(x, y, 5, 2); spr("aves", this.k * 5 + q, x, y - this.z + (plana ? 0 : q === 0 ? 1 : q === 2 ? -2 : 0), v);
  }
}
class Inseto { // borboleta nas flores, libélula gigante sobre a água
  constructor(k, x, y) { Object.assign(this, { k, x, y, x0: x, y0: y, t: Math.random() * 900 | 0, f: sorte(.7, 1.3), v: false, z: 16 }); }
  passo() { this.t++; if (!J.naTela(this, 60)) return; const t = this.t * this.f, x = this.x, para = this.k ? 0 : t % 420 > 330; if (para) { this.pousada = true; return; } this.pousada = false; if (this.k) { const s = Math.floor(t / 70), a = Math.sin(s * 12.9) * 40, b = Math.cos(s * 7.7) * 22; this.x += (this.x0 + a - this.x) * .06; this.y += (this.y0 + b - this.y) * .06; } else { this.x = this.x0 + Math.sin(t * .021) * 26 + Math.sin(t * .13) * 5; this.y = this.y0 + Math.cos(t * .017) * 15; } this.z = 16 + Math.sin(t * .11) * 6; if (Math.abs(this.x - x) > .15) this.v = this.x < x; }
  desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; if (x < -20 || x > V.W + 20 || y < 0 || y > V.H + 40) return; if (this.k) { sombra(x, y, 5, 2); return spr("aves", 15 + (this.t >> 1 & 1), x, y - this.z, this.v); } if (this.pousada) return spr("aves", 19, x, y - 13, this.v); spr("aves", 17 + (this.t >> 2 & 1), x, y - this.z, this.v); }
}
class Disputa { // dois paquicefalossauros medem força: preparam, correm e batem cabeça. Param quando alguém chega perto
  constructor(x, y) { this.x = x; this.y = y; this.t = 0; this.f = "pasta"; this.p = [0, 1].map(i => J.novo(new Bicho("paqui", x + (i ? 46 : -46), y, { raio: 40, x0: x + (i ? 40 : -40) }))); }
  livre() { return this.p.every(b => !b.quieto && b.est === "calmo" && !b.tontoT) && !J.jogs.some(j => dist(j, this) < 74); }
  passo() {
    if (!J.naTela(this, 200)) return; this.t++; const [a, b] = this.p; if (this.f !== "pasta" && !this.livre()) { this.fim(); return; }
    if (this.f === "pasta") { if (this.t > 170 && this.livre()) { this.f = "posicao"; this.t = 0; } return; } let ok = true;
    this.p.forEach((q, i) => { const s = i ? 1 : -1; q.cena = 1; q.come = false; q.fixo = null; if (this.f === "posicao") { const dx = this.x + s * 58 - q.x, dy = this.y - q.y, n = Math.hypot(dx, dy); if (n > 4) { ok = false; q.anda(Math.atan2(dy, dx), .8); } else { q.vx = q.vy = 0; q.dir = i ? 4 : 0; } } if (this.f === "raspa") { q.vx = q.vy = 0; q.dir = i ? 4 : 0; q.fixo = this.t > 20 ? 12 : 0; } if (this.f === "corre") { q.dir = i ? 4 : 0; q.vx = -s * 2.7; q.vy = 0; q.fixo = 12; } if (this.f === "volta") { q.dir = i ? 4 : 0; q.vx = s * 1.5 * Math.max(0, 1 - this.t / 22); q.vy = 0; q.fixo = this.t < 40 ? 0 : 1; } });
    if (this.f === "posicao" && (ok || this.t > 260)) { if (ok) { this.f = "raspa"; this.t = 0; this.n = (this.n || 0) + 1; } else this.fim(); } else if (this.f === "raspa" && this.t > 52) { this.f = "corre"; this.t = 0; } else if (this.f === "corre" && (Math.abs(a.x - b.x) < 46 || this.t > 40)) { this.f = "volta"; this.t = 0; if (J.naTela(this, 20)) { Som.fx("pedra"); Som.fx("paqui"); J.trem(2); } J.fx(5, this.x, this.y - 26, { vida: 16, esc: .8 }); J.fx(14, this.x, this.y, { esc: .5 }); } else if (this.f === "volta" && this.t > 90) { if (this.n % 3 === 0) this.fim(); else { this.f = "posicao"; this.t = 0; } }
  }
  fim() { this.f = "pasta"; this.t = -260; for (const q of this.p) { q.cena = 0; q.fixo = null; } }
  desenhar() {}
}
class Travessia { // o bando está pastando; quando alguém chega perto da estrada, cruza correndo para o outro lado
  constructor(n, pontos, raio = 215) { this.p = pontos.map(q => ({ x: q[0] * T, y: q[1] * T })); const [a] = this.p; this.raio = raio; this.x = this.p[1].x; this.y = this.p[1].y; this.t = -1; this.b = []; for (let i = 0; i < n; i++) this.b.push(J.novo(new Bicho("gali", a.x + (i % 3 - 1) * 42, a.y + (i > 2 ? 26 : -14), { casaX: a.x, casaY: a.y, raio: 46, passoT: i, lateral: (i % 3 - 1) * 20 }))); }
  passo() {
    if (this.t < 0) { if (J.t % 10 === 0 && J.jogs.some(j => dist(j, this) < this.raio)) { this.t = 0; Som.fx("micro"); J.dica("gali", P("OLHA OS GALIMIMOS! ELES SÓ ESTÃO COM PRESSA. DEIXE O BANDO PASSAR.", "LOOK, GALLIMIMUS! THEY ARE JUST IN A HURRY. LET THE FLOCK GO BY.")); } return; }
    this.t++; const fim = this.p[this.p.length - 1]; let vivos = 0; this.b.forEach((b, i) => { if (b.fez || b.quieto || this.t < i * 13) return; b.et = b.et || 1; b.est = "calmo"; b.cena = 1; b.come = false; const q = this.p[b.et], ult = b.et === this.p.length - 1, dx = q.x + b.lateral - b.x, dy = q.y + (ult ? (i > 2 ? 26 : -14) : 0) - b.y; vivos++; if (Math.hypot(dx, dy) < 26) { if (ult) { b.fez = 1; b.cena = 0; b.casaX = b.x0 = fim.x; b.casaY = b.y0 = fim.y; b.espera = 60; return; } b.et++; } b.anda(b.rumoLivre(Math.atan2(dy, dx), 24), 2.7); if ((this.t + i * 5) % 12 === 0) J.fx(14, b.x, b.y, { vida: 14, esc: .28 }); if ((b.preso2 = Math.hypot(b.vx, b.vy) < .5 ? (b.preso2 || 0) + 1 : 0) > 90) { b.fez = 1; b.cena = 0; } });
    if (vivos && this.t % 16 === 0 && J.naTela(this.b[0], 80)) Som.fx("passo", .2); if (!vivos && this.t > 90) this.morto = true;
  }
  desenhar() {}
}
class Natureza { // solta os bandos e povoa copas, flores e margens
  constructor(o) { Object.assign(this, { t: 0, prox: 150, copas: 16, borboletas: 26, libelulas: 9, x: 0, y: 0 }, o || {}); }
  povoa() {
    const m = J.mapa, r = semente(91), beira = (o, n) => { for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const x = (o.x >> 4) + a, y = (o.y >> 4) + b; if (m.em(x, y) && m.g[m.i(x, y)] !== MATA && m.g[m.i(x, y)] !== PAREDE) return true; } return false; }, pega = (l, n, longe, f) => { const u = []; for (let k = 0; k < 500 && u.length < n && l.length; k++) { const o = l[r() * l.length | 0]; if (u.some(p => Math.hypot(p.x - o.x, p.y - o.y) < longe)) continue; u.push(o); f(o); } };
    const COPA = { arvore: [78, 1], palma: [92, 0], coqueiro: [94, 0], imperial: [100, 0], guarda: [100, 1], araucaria: [118, 0] }; pega(m.vivos.filter(o => COPA[o.nome] && beira(o, 5)), this.copas, 210, o => { const [z, larga] = COPA[o.nome], k = r() * 3 | 0, n = k === 2 ? 1 : 1 + (r() * 3 | 0); for (let i = 0; i < n; i++) J.novo(new Ave(k, o.x + (larga ? (i - (n - 1) / 2) * 17 : 0), o.y + .4 + i * .1, larga ? z + (r() * 22 | 0) : z, { est: "pousa", alto: 0, dir: r() < .5 ? 1 : -1 })); });
    pega(m.vivos.filter(o => /^(flor|hibisco|campo|frutas|jardineira)$/.test(o.nome) && beira(o, 1)), this.borboletas, 90, o => J.novo(new Inseto(0, o.x, o.y + 3))); const agua = []; for (let y = 2; y < m.h - 2; y += 2) for (let x = 2; x < m.w - 2; x += 2) if (m.g[m.i(x, y)] === RASO || m.g[m.i(x, y)] === FUNDO) agua.push({ x: x * T, y: y * T }); pega(agua, this.libelulas, 190, o => J.novo(new Inseto(1, o.x, o.y)));
  }
  passo() {
    if (++this.t === 2) this.povoa(); if (--this.prox <= 0) { this.prox = sorte(300, 620) | 0; const k = Math.random() * 3 | 0, n = k === 2 ? 1 + (Math.random() * 2 | 0) : 2 + (Math.random() * 3 | 0), d = Math.random() < .5 ? 1 : -1, y = J.cam.y + sorte(90, V.H + 50), v = sorte(1.8, 2.5), vy = sorte(-.35, .25); for (let i = 0; i < n; i++) J.novo(new Ave(k, J.cam.x + (d > 0 ? -30 : V.W + 30) - d * i * 19, y + (i & 1 ? 13 : -9) * Math.ceil(i / 2), 84 + (i % 3) * 5, { dir: d, vx: d * v, vy })); if (Math.random() < .7) Som.fx(k === 2 ? "tucano" : "arara", 1.5); }
  }
  desenhar() {}
}