// Coisas das fases novas: chaves que ligam, cestas de maçã, registro de bichos, raios da tempestade, pescadores e quem segue a girosfera
"use strict";
Object.assign(CARGA, {
  macas: { nome: P("PEGAR A CESTA DE MAÇÃS", "PICK UP THE APPLE BASKET"), peso: .92, cai: 1, mis: "wuerho", arte: ["obj_planicie", 1] },
  ovog: { nome: P("PEGAR O OVO", "PICK UP THE EGG"), peso: .86, cai: 1, mis: "ovos", arte: null },
  fita: { nome: P("PEGAR AS FITAS", "PICK UP THE TAPES"), peso: 1, cai: 0, mis: "fitas", arte: ["obj_centro2", 3] }
});
// o que se liga com a ação: painel, para-raios, bomba, aquecedor, lampião
class Chave {
  constructor(x, y, o) { Object.assign(this, { x, y, on: false, t: Math.random() * 60 | 0, f: "obj_parque", q0: 0, q1: 1, txt: P("LIGAR", "TURN ON"), tempo: 50, alt: 50, alc: 40, alcV: 84, r: 12, som: "alavanca" }, o || {}); if (this.r) solido(x, y - 5, this.r, 40); }
  acaoPara(j) { if (this.on || j.monta || j.veic && !this.deBordo || dist(this, j) > (j.veic ? this.alcV : this.alc)) return null; const f = this.falta && this.falta(j), b = { x: this.x, y: this.y, alt: this.alt }; return f ? Object.assign(b, { txt: f, faz: () => Som.fx("nao") }) : Object.assign(b, { txt: this.txt, tempo: this.tempo, faz: () => this.liga() }); }
  liga(ja) { this.on = true; if (!ja) { Som.fx(this.som); if (this.faisca !== 0) { Som.fx("carga"); for (let i = 0; i < 5; i++) J.fx(2, this.x + sorte(-12, 12), this.y - sorte(6, this.alt), { vida: 12 + i * 5, esc: .4 }); } } if (this.aoLigar) this.aoLigar(ja); if (!ja && this.mis) J.conta(this.mis); }
  brilho() { const c = this.on ? this.cor1 : this.cor0; return c ? { x: this.x, y: this.y - (this.luzY || this.alt * .7), r: this.on ? this.r1 || 60 : 34, cor: c } : null; }
  passo() { this.t++; } desenhar(cam) { spr(this.f, this.on ? this.q1 : this.q0, this.x - cam.x, this.y - cam.y, this.vira); if (this.depois) this.depois(this, this.x - cam.x, this.y - cam.y); }
}
// chega perto e fica um instante: o comunicador reconhece o bicho
class Registro {
  constructor(b, o) { Object.assign(this, { b, p: 0, t: 0, feito: 0, alto: 1, x: b.x, y: b.y, perto: 122 }, o || {}); }
  passo() { this.t++; const b = this.b; this.x = b.x; this.y = b.y; if (this.feito) { if (this.feito++ > 90) this.morto = true; return; } const j = J.jogs.find(q => !q.caidoT && dist(q, b) < this.perto); this.p = lim(this.p + (j ? 1 / 85 : -1 / 160), 0, 1); if (j && this.t % 22 === 0) Som.fx("radio", .3); if (this.p >= 1) { this.feito = 1; Som.fx("posto"); for (let i = 0; i < 6; i++) J.fx(5, b.x + sorte(-40, 40), b.y - sorte(10, 60), { vida: 24 + i * 4, esc: .6 }); J.aviso(T_(b.e.nome) + T_(P(" REGISTRADO!", " LOGGED!")), 90); J.conta(this.mis); if (this.aoFim) this.aoFim(b); } }
  desenhar(cam) { if (this.p <= .02 && !this.feito) return; const c = V.c, b = this.b, L = Math.min(70, b.corpo[0]), x = Math.round(b.x - cam.x), y = Math.round(b.y - cam.y), h = Math.min(110, b.e.alt), k = this.feito ? 0 : (1 - this.p) * 14; if (this.feito && this.t & 4) return; c.fillStyle = this.feito ? "#74ff57" : "#ffd23c"; for (const [a, d] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const px = x + a * (L + k), py = d ? y + 12 + k : y - h - k; c.fillRect(a < 0 ? px : px - 9, py, 10, 2); c.fillRect(px, d ? py - 8 : py, 2, 10); } if (!this.feito) barraMini(x, y - h - k - 10, this.p, "#74ff57", 46); }
}
// raio da tempestade: o círculo no chão avisa; para-raios armado puxa quase todos
class Raio {
  constructor(x, y, o) { Object.assign(this, { x, y, t: 0, n: [84, 70, 58][J.dif], chao: 0, dano: 20 }, o || {}); }
  passo() { if (++this.t === this.n) { Som.fx("trovao"); J.trem(6); J.clarT = 8; for (let i = 0; i < 7; i++) J.fx(2, this.x + sorte(-16, 16), this.y - sorte(0, 14), { vida: 14 + i * 2, esc: .6 }); if (!this.alvo) for (const j of J.jogs) if (Math.hypot(j.x - this.x, (j.y - this.y) * 1.3) < 28) { if (j.veic) j.veic.bater(this.dano, Math.atan2(j.y - this.y, j.x - this.x)); else j.levar(this.dano, Math.atan2(j.y - this.y, j.x - this.x), 4); } } if (this.t > this.n + 12) this.morto = true; }
  desenhar(cam) { const c = V.c, x = Math.round(this.x - cam.x), y = Math.round(this.y - cam.y), u = this.t / this.n; if (this.t < this.n) { if (this.alvo) return; c.strokeStyle = this.t & 4 ? "#f0f4ff" : "#ffd23c"; c.beginPath(); c.ellipse(x, y, 40 - u * 14, 20 - u * 7, 0, 0, 7); c.stroke(); c.fillStyle = `rgba(220,230,255,${u * .35})`; c.beginPath(); c.ellipse(x, y, 26 * u, 13 * u, 0, 0, 7); c.fill(); return; } const alto = this.alvo ? 66 : 0; for (const [w, cor] of [[5, "#7f9fff"], [2, "#ffffff"]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); let a = x + 30; c.moveTo(a, -10); for (let b = 0; b < y - alto; b += 22) { a += (x - a) * .3 + (Ruido(b * .7 + this.x, this.t >> 1) - .5) * 40; c.lineTo(Math.round(a), b); } c.lineTo(x, y - alto); c.stroke(); } c.lineWidth = 1; }
  brilho() { return this.t >= this.n ? { x: this.x, y: this.y - 20, r: 170, cor: "#e0e8ff" } : null; }
}
// o wuerhossauro deita onde não deve e só levanta por maçã
class Dorminhoco extends Bicho {
  constructor(x, y, o) { super("wuerho", x, y, Object.assign({ cena: 1, fixo: 13, dir: 0, sempre: 1, deitado: 1, deBordo: 0 }, o || {})); this.peca = [-34, -12, 12, 34].map(d => solido(x + d, y - 2, 15, 40)); }
  levar(t) { if (this.deitado) { if (t === "dardo") J.dica("wudardo", P("ELE JÁ ESTÁ DORMINDO! O QUE FALTA É FOME.", "IT IS ALREADY ASLEEP! WHAT IT NEEDS IS AN APPETITE.")); this.piscaT = 4; return true; } return super.levar(...arguments); }
  assusta() { if (!this.deitado) super.assusta(...arguments); }
  acaoPara(j) { if (!this.deitado || j.veic || dist(this, j) > 74) return null; const tem = j.leva && j.leva.tipo === "macas"; return { txt: tem ? P("OFERECER AS MAÇÃS", "OFFER THE APPLES") : P("ACORDA, DORMINHOCO!", "WAKE UP, SLEEPYHEAD!"), x: this.x, y: this.y, alt: 66, tempo: tem ? 30 : 12, faz: () => { if (!tem) { Som.fx("nao"); Som.fx("estego", 1); J.dica("wuerho", P("ELE NEM ABRIU O OLHO. WUERHOSSAURO SÓ SE MEXE POR MAÇÃ: PROCURE UMA MACIEIRA.", "IT DIDN'T EVEN OPEN AN EYE. WUERHOSAURUS ONLY MOVES FOR APPLES: FIND AN APPLE TREE.")); return; } const c = j.leva; j.leva = null; c.dono = null; c.morto = true; this.levanta(); } }; }
  levanta(ja) { this.deitado = 0; for (const p of this.peca) p.morto = 1; J.mapa.versao = (J.mapa.versao || 0) + 1; if (ja) { this.x = this.x0 = this.vai[0]; this.y = this.y0 = this.vai[1]; this.cena = 0; this.fixo = null; return; } this.fixo = 14; this.lt = 50; Som.fx("estego"); Som.fx("comer"); J.fx(5, this.x, this.y - 60, { vida: 30 }); J.conta("wuerho"); }
  passo() { if (this.lt > 0) { this.t++; if (--this.lt === 0) { this.fixo = null; this.andaT = 400; } return; } if (this.andaT > 0) { this.t++; const [x, y] = this.vai, d = Math.hypot(x - this.x, y - this.y); if (d < 14 || --this.andaT <= 0) { this.andaT = 0; this.cena = 0; this.x0 = this.x; this.y0 = this.y; this.raio = 40; this.come = true; this.espera = 400; this.vx = this.vy = 0; return; } this.anda(this.rumoLivre(Math.atan2(y - this.y, x - this.x), 24), 1); mover(this, this.vx, this.vy); this.passoT += .05; this.viraPara(this.vx, this.vy); return; } super.passo(); }
}
// manada que respeita a girosfera: anda para longe dela, em grupo, até o cercado
class Tocado extends Bicho {
  constructor(esp, x, y, o) { super(esp, x, y, Object.assign({ raio: 40, sempre: 1 }, o || {})); }
  assusta(q, n) { if (!this.casa) super.assusta(q, Math.min(n, 60)); }
  passo() { const c = J.curral; if (c && !this.casa && this.x > c.x0 && this.x < c.x1 && this.y > c.y0 && this.y < c.y1) { this.casa = 1; this.x0 = lim(this.x + 40, c.x0 + 90, c.x1 - 50); this.y0 = lim(this.y, c.y0 + 40, c.y1 - 40); this.raio = 34; this.est = "calmo"; this.metaT = 0; this.espera = 0; Som.fx(this.e.som); J.fx(5, this.x, this.y - 40, { vida: 26, esc: .7 }); J.conta("manada"); } super.passo(); if (this.casa) { this.x = Math.max(this.x, Math.min(c.x0 + 30, this.x + 1.2)); this.y = lim(this.y, c.y0 + 14, c.y1 - 10); } }
  pensa(e) {
    if (this.casa) return this.pasta(e); const u = J.jogs.map(j => j.veic).find(v => v instanceof Esfera && v.dono && dist(v, this) < 136); if (u) { let vx = this.x - u.x, vy = this.y - u.y; const d = Math.hypot(vx, vy) || 1, c = J.curral; if (!c.campo || c.v !== J.mapa.versao) { c.campo = J.mapa.campo(c.px, c.py, 120, PASSA.bicho); c.v = J.mapa.versao; } const ru = c.campo.rumo(this.x, this.y) || [c.px - this.x, c.py - this.y], gx = ru[0], gy = ru[1], dg = Math.hypot(gx, gy) || 1, k = (vx * gx + vy * gy) / d / dg > -.35 ? .85 : .3; // o caminho do portão puxa um pouco: eles conhecem a casa
      vx = vx / d + gx / dg * k; vy = vy / d + gy / dg * k; this.come = false; this.tocaT = 40; this.anda(this.rumoLivre(Math.atan2(vy, vx), 30), d < 84 ? 2 : 1.45); if (this.t % 150 === 0) Som.fx(e.som, 1); return; }
    if (this.tocaT > 0) { this.tocaT--; this.vx *= .94; this.vy *= .94; this.x0 = this.x; this.y0 = this.y; this.metaT = 0; return; } if (this.est === "foge") return this.foge(e); this.pasta(e);
  }
}
// barionix: pesca em paz até alguém fazer barulho
class Pescador extends Bicho {
  constructor(x, y, o) { super("barionix", x, y, Object.assign({ fome: 0, dir: x % 32 < 16 ? 0 : 4 }, o || {})); this.nx = x; this.ny = y; }
  get pesca() { return this.est === "calmo" && !this.exc && Math.hypot(this.x - this.nx, this.y - this.ny) < 26; }
  levar(tipo, f, ang, quem, extra) { if (this.pesca && tipo === "dardo") { f *= 2; J.aviso(P("PESCANDO: DARDO EM DOBRO!", "FISHING: DOUBLE DART!"), 40); } return super.levar(tipo, f, ang, quem, extra); }
  pensa(e) {
    if (/caca|arma|bote|recupera|foge/.test(this.est)) { if (Math.hypot(this.x - this.nx, this.y - this.ny) > 300 && this.est === "caca") { this.est = "calmo"; this.descansa = 300; return; } return this.caca(e); } if (this.descansa > 0) this.descansa--;
    const q = this.descansa > 0 ? null : this.quemPerto(e.visao + 40), v = q && (q.veic ? Math.hypot(q.veic.vx, q.veic.vy) > 1.7 : q.correndo), d = q ? dist(q, this) : 1e9; if (q && (v && d < e.visao + 30 || d < 52)) { this.barulho = (this.barulho || 0) + 1; if (this.barulho > [70, 46, 30][J.dif]) { this.barulho = 0; this.est = "caca"; this.alvo = q; this.exc = 44; this.fixo = null; Som.fx(e.som); J.dica("espantou", P("VOCÊ ESPANTOU O PEIXE DELE! VÁ PARA A ÁGUA FUNDA, LÁ ELE NÃO ENTRA.", "YOU SCARED ITS FISH! GO TO DEEP WATER, IT WON'T FOLLOW THERE.")); } return; } this.barulho = Math.max(0, (this.barulho || 0) - 1);
    const dx = this.nx - this.x, dy = this.ny - this.y; if (Math.hypot(dx, dy) > 14) { this.anda(this.rumoLivre(Math.atan2(dy, dx), 26), e.vel * 1.4); return; } this.vx = this.vy = 0; if (this.t % 260 === 100) { J.fx(12, this.x + (this.dir ? -46 : 46), this.y + 6, { vida: 20, esc: .8 }); if (J.naTela(this, 10)) Som.fx("splash", 1); }
  }
  quadro() { if (this.pesca && !this.quieto && !this.tontoT) { const t = this.t % 260; return [t < 100 ? 12 : t < 190 ? 15 : 0, this.dir === 4]; } return super.quadro(); }
  desenhar(cam) { super.desenhar(cam); if (this.barulho > 6 && this.pesca) { txt("?", this.x - cam.x, this.y - cam.y - 78, this.t & 8 ? "verm" : "ouro", 1, "c"); } }
}
// libélula gigante: só a rede pega. Chegue devagar
class Mega extends Bicho {
  constructor(x, y, o) { super("mega", x, y, Object.assign({ modo: "voa", z: 24, deBordo: 1, sempre: 1, fx0: sorte(.7, 1.3) }, o || {})); this.cx = x; this.cy = y; }
  get quieto() { return this.est === "ok"; }
  acerta(x, y, r) { return this.est !== "ok" && Math.hypot(x - this.x, y - this.y + this.z * .5) < 20 + r; }
  levar(tipo) { if (this.est === "ok") return false; if (tipo === "rede" || tipo === "gas") { this.pega(); return true; } this.piscaT = 5; this.foge0(J.jogs[0]); J.dica("sorede", P("DARDO NÃO SERVE: ELA DESVIA. USE A REDE, OU CHEGUE BEM DEVAGAR.", "DARTS WON'T DO: SHE DODGES. USE THE NET, OR GET CLOSE VERY SLOWLY.")); return true; }
  assusta(q) { this.foge0(q); }
  foge0(q) { if (this.fogeT > 0 || this.est === "ok") return; this.fogeT = 70; const a = Math.atan2(this.y - q.y, this.x - q.x) + sorte(-.7, .7); this.fa = a; Som.fx("nada", .5); }
  pega() { this.est = "ok"; this.t = 0; Som.fx("rede"); Som.fx("vida"); J.fx(11, this.x, this.y - this.z, { vida: 30, esc: 1 }); J.conta("libelulas"); }
  acaoPara(j) { return this.est !== "ok" && dist(this, j) < (j.veic ? 62 : 38) ? { txt: P("PEGAR COM A REDE", "CATCH WITH THE NET"), x: this.x, y: this.y, alt: 48, tempo: 14, faz: () => this.pega() } : null; }
  passo() { this.t++; if (this.piscaT > 0) this.piscaT--; if (this.est === "ok") { this.z += .6; if (this.t > 60) this.morto = true; return; } const q = J.jogs[0], d = dist(q, this), v = q.veic ? Math.hypot(q.veic.vx, q.veic.vy) : q.correndo ? 3 : 0; if (d < 84 && v > 1.75 && !(this.fogeT > 0)) this.foge0(q); if (this.fogeT > 0) { this.fogeT--; const u = this.fogeT / 70; this.x += Math.cos(this.fa) * 4.2 * u; this.y += Math.sin(this.fa) * 3.2 * u; if (Math.hypot(this.x - this.cx, this.y - this.cy) > 190) this.fa = Math.atan2(this.cy - this.y, this.cx - this.x); return; } const s = Math.floor(this.t / 80), a = this.cx + Math.sin(s * 12.9 + this.cx) * 46, b = this.cy + Math.cos(s * 7.7 + this.cx) * 26, x = this.x; this.x += (a - this.x) * .045; this.y += (b - this.y) * .045; if (Math.abs(this.x - x) > .1) this.v = this.x < x; }
  desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; if (x < -40 || x > V.W + 40 || y < 0 || y > V.H + 60) return; sombra(x, y, 11, 4); spr("aves", 15 + (this.t >> 1 & 1), x, y - this.z + Math.sin(this.t * .1) * 2, this.v, { esc: 2 }); if (this.est === "ok") spr("fx", 11, x, y - this.z + 10, false, { esc: .8 }); }
}
