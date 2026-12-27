// Pessoas: rangers (jogador 1, jogador 2 e parceiro do computador), turistas e o que elas atiram
"use strict";
// por direção: [primeiro quadro da corrida, vira, quadro mirando]
const VISTA = [[4, 0, 22], [12, 0, 21], [0, 0, 20], [12, 1, 21], [4, 1, 22], [16, 1, 23], [8, 0, 24], [16, 0, 23]];
const RECUO = [.55, .55, .55]; // quanto a dificuldade alivia o dano (fácil, normal, difícil) — ver J.dano

class Ranger {
  constructor(quem, x, y, i) {
    const g = GENTE[quem]; Object.assign(this, { quem, g, x, y, i, r: 5, modo: "pe", jogador: true, dir: 2, mira: Math.PI / 2, passoT: 0, t: 0, inv: 0, dorT: 0, kx: 0, ky: 0, vidaMax: g.vida, vida: g.vida, folego: 100, arma: 0, muni: g.muni.slice(), tiroT: 0, miraT: 0, recarga: 0, carga: 0, ocupado: 0, veic: null, monta: null, caidoT: 0, dx: 0, dy: 0, alt: 34, cansado: 0, travado: 0, bipe: 0 });
  }
  get nada() { return J.mapa.t(this.x, this.y) === FUNDO && !this.veic && !this.monta; }
  get escondido() { return this.noCapim && !this.correndo && this.miraT <= 0; }
  olho() { return [this.x, this.y - 14]; }
  passo(k, ap) {
    this.t++; if (this.inv > 0) this.inv--; if (this.tiroT > 0) this.tiroT--; if (this.miraT > 0) this.miraT--; if (this.muni[2] < 99) this.muni[2] = Math.min(99, this.muni[2] + .12);
    if (this.recarga > 0 && --this.recarga === 0) { this.muni[0] = ARMAS[0].max; Som.fx("ok", .2); }
    if (this.tubo) { this.tubo.leva(this, k); return; } if (this.preso) { this.dx = this.dy = 0; this.alvoAcao = null; return; } if (this.caidoT > 0) { this.caidoT++; return; } // desmaiado: espera ajuda ou o ponto de retorno
    if (this.dorT > 0) { this.dorT--; mover(this, this.kx, this.ky); this.kx *= .86; this.ky *= .86; return; }
    if (this.ocupado > 0) { if (k.esq || k.dir || k.cima || k.baixo) { if (this.ocupado < this.ocupMax - 12) { this.ocupado = 0; return; } } if (--this.ocupado === 0 && this.aoFim) { const f = this.aoFim; this.aoFim = null; f(); } return; }
    this.acoes(k, ap);
    if (this.veic) { this.veic.dirige(this, k, ap); return; } if (this.monta) { this.monta.cavalga(this, k, ap); return; }
    let mx = k.dir - k.esq, my = k.baixo - k.cima; const anda = mx || my, m = J.mapa, t = m.t(this.x, this.y), n = t === FUNDO; if (mx && my) { mx *= .7071; my *= .7071; }
    if (J.sub) return Mergulho.nada(this, k, ap, mx, my); // fase debaixo d'água
    this.noCapim = t === CAPIM || m.perto(this.x, this.y).some(o => o.mole && Math.hypot(o.x - this.x, (o.y - 5 - this.y) * 1.4) < 15);
    let v = 1.42 * this.g.vel; this.correndo = false; if (k.corre && anda && !n && !this.cansado) { v = 2.15 * this.g.vel; this.folego -= .62 / this.g.folego; this.correndo = true; if (this.folego <= 0) { this.folego = 0; this.cansado = 90; J.aviso(TX.cansou, 50); } } else this.folego = Math.min(100, this.folego + (anda ? .28 : .6)); if (this.cansado > 0) this.cansado--;
    if (this.leva && this.leva.peso) v *= this.leva.peso; if (n) v *= .56; else if (t === RASO) v *= .8; else if (t === LAMA) v *= .72;
    if (this.empurra > 0) this.empurra--;
    const mm = this.i === 0 && Ctl.mouse.visto > 0 && !window.CELULAR; if (mm && (k.mouse || this.miraT > 0)) { const [ox, oy] = this.olho(); this.mira = Math.atan2(Ctl.mouse.y + J.cam.y - oy, Ctl.mouse.x + J.cam.x - ox); }
    const trava = k.tiro && !n; if (anda) { this.dx = mx * v; this.dy = my * v; const ox = this.x, oy = this.y; mover(this, this.dx, this.dy); this.andou = Math.hypot(this.x - ox, this.y - oy); if (!trava) { this.dir = dir8(mx, my); this.mira = Math.atan2(my, mx); } this.passoT += this.andou * (this.correndo ? .078 : .088); if (this.andou > .3 && (this.t % (this.correndo ? 13 : 19)) === 0) { if (n || t === RASO) { J.fx(12, this.x, this.y, { esc: .35, vida: 12 }); Som.fx("nada", .3); } else if (this.correndo) J.fx(14, this.x, this.y, { esc: .22, vida: 14, vy: -.1 }); } } else { this.dx = this.dy = 0; this.passoT = 0; }
    if (trava && mm && k.mouse || this.miraT > 0 && mm) this.dir = dir8(Math.cos(this.mira), Math.sin(this.mira)); this.adx = Math.cos(this.mira); this.ady = Math.sin(this.mira);
    if (n) return; if (k.tiro) this.usar(k, ap); else this.carga = 0;
  }
  acoes(k, ap) { // troca de arma e botão de ação valem a pé, montado e no veículo
    if (ap.arma || (this.i === 0 && Ctl.mouse.roda)) { const d = this.i === 0 && Ctl.mouse.roda ? Ctl.mouse.roda : 1; Ctl.mouse.roda = 0; let a = this.arma; for (let i = 0; i < 7; i++) { a = (a + d + 7) % 7; if (a === 0 || this.muni[a] >= 1) break; } this.arma = a; J.mostraArma = 90; Som.fx("menu"); }
    this.alvoAcao = J.acaoPara(this); if (ap.acao) { const a = this.alvoAcao; if (a) { if (a.tempo) this.trabalha(a.tempo, J.jogs.length < 2 ? a.faz : () => { const q = J.acaoPara(this); if (q && T_(q.txt) === T_(a.txt)) q.faz(); }, a.x); else a.faz(); } else if (!this.veic && !this.monta) Som.fx("nao", .2); }
  }
  trabalha(n, f, x) { this.ocupado = this.ocupMax = n; this.aoFim = f; if (x != null) this.dir = x >= this.x ? 0 : 4; Som.fx("caixa"); }
  // mira automática suave para teclado e toque: o bicho mais perto do lado para onde se olha
  anguloTiro(k, alc) { if (k.mouse) return this.mira; const b = J.alvoPerto(this.x, this.y, this.mira, .62, alc); return b ? Math.atan2(b.y - (b.altTiro || 6) - (this.y - 14), b.x - this.x) : this.mira; }
  usar(k, ap) {
    if (this.tiroT > 0) return; const a = this.arma, id = ARMAS[a].id, [ox, oy] = this.olho(), alc = 210;
    if (id === "choque") { if (this.muni[2] < 20) { if (ap.tiro) Som.fx("nao"); return; } const g = this.anguloTiro(k, 60); this.muni[2] -= 20; this.tiroT = 24; this.miraT = 16; this.golpeT = 14; this.mira = g; this.dir = dir8(Math.cos(g), Math.sin(g)); const x = this.x + Math.cos(g) * 24, y = this.y + Math.sin(g) * 20; J.fx(2, x, y - 12, { vida: 10, esc: .8 }); Som.fx("choque"); for (const b of J.bichos()) if (b.acerta(x, y, 14)) { b.levar("choque", 1, g, this); break; } J.acionaPerto(x, y, 20, "choque"); return; }
    if (a === 0 && this.muni[0] <= 0) { if (!this.recarga) this.recarga = 46; return; }
    if (this.muni[a] < 1) { if (ap.tiro) { Som.fx("nao"); J.aviso(TX.semmuni, 40); this.arma = 0; } return; }
    const solto = id === "gas" || id === "flash" || id === "isca"; if (solto && !ap.tiro) return;
    const g = this.anguloTiro(k, alc); this.mira = g; this.dir = dir8(Math.cos(g), Math.sin(g)); this.miraT = 26; this.muni[a]--; if (a === 0 && this.muni[0] <= 0) this.recarga = 46;
    if (solto) { let d = 96; if (k.mouse) d = lim(Math.hypot(Ctl.mouse.x + J.cam.x - this.x, Ctl.mouse.y + J.cam.y - this.y), 20, 150); J.novo(new Jogado(id, this.x, this.y, this.x + Math.cos(g) * d, this.y + Math.sin(g) * d * .9, this)); this.tiroT = 26; this.lanca = 14; Som.fx("lanca"); return; }
    const fora = this.veic ? 26 : 12; J.novo(new Dardo(id, ox + Math.cos(g) * fora, oy + Math.sin(g) * fora * .7, g, this)); this.tiroT = id === "rede" ? 34 : id === "dverm" ? 22 : 13; Som.fx(id === "rede" ? "rede" : "dardo");
  }
  levar(d, ang, forca = 3.4) {
    if (this.inv > 0 || this.caidoT || this.tubo || J.fimT || J.cena) return false; if (this.veic) return this.veic.bater ? this.veic.bater(d, ang) : false; d *= J.dano; if (this.monta) this.monta.solta();
    this.vida -= d; this.inv = 80; this.dorT = 16; this.kx = Math.cos(ang) * forca; this.ky = Math.sin(ang) * forca; this.ocupado = 0; J.trem(4); Som.fx("dor"); Ctl.vibra(40); if (this.leva && this.leva.cai) this.leva.larga(); J.levou += d; if (this.vida <= 0) { this.vida = 0; this.caidoT = 1; this.dorT = 0; Som.fx("morre"); } return true;
  }
  levanta(v) { this.caidoT = 0; this.vida = Math.max(this.vida, v); this.inv = 140; Som.fx("vida"); }
  // jogador caído pode ser ajudado pelo parceiro
  acaoPara(j) { return this.caidoT > 0 && j !== this && dist(this, j) < 26 ? { txt: P("AJUDAR A LEVANTAR", "HELP UP"), x: this.x, y: this.y, tempo: 50, faz: () => this.levanta(45) } : null; }
  quadro() { // [quadro, vira]
    const [w, v, m] = VISTA[this.dir], p = Math.floor(this.passoT) & 3, reto = this.dir === 2 || this.dir === 6;
    if (this.caidoT > 0) return this.caidoT < 16 ? [28, this.kx > 0] : [29, 0]; if (this.dorT > 0) return [28, this.kx > 0]; if (this.ocupado > 0) return [26, this.dir > 2 && this.dir < 6];
    if (this.golpeT > 0) return [this.dir === 2 ? 20 : this.dir === 6 ? 24 : 27, this.dir > 2 && this.dir < 6]; if (this.lanca > 0) return [25, this.dir > 2 && this.dir < 6];
    if (this.miraT > 0 && !this.nada) return [m, v]; if (!this.dx && !this.dy) return this.parado > 200 && this.dir === 2 ? [30, 0] : [w + (reto ? 1 : this.dir % 4 === 0 ? 1 : 3), v];
    return reto && p === 2 ? [w, 1] : [w + p, v]; // de frente e de costas, o outro pé é o mesmo quadro espelhado
  }
  desenhar(cam) {
    if (this.golpeT > 0) this.golpeT--; if (this.lanca > 0) this.lanca--; this.parado = this.dx || this.dy || this.miraT > 0 ? 0 : (this.parado || 0) + 1; if (this.some || this.veic || this.monta || this.tubo) return; if (this.inv > 0 && !this.caidoT && !this.preso && this.inv & 4) return;
    if (J.sub) return Mergulho.desenha(this, cam); const x = this.x - cam.x, y = this.y - cam.y; if (this.preso) return spr(this.quem, 28, x, y - this.preso.z + 4, this.preso.vx < 0); const t = J.mapa.t(this.x, this.y), [q, v] = this.quadro(); let c = 0; if (t === FUNDO) c = 15 + (Math.sin(this.t * .1) > 0 ? 1 : 0); else if (t === RASO) c = 4; else if (this.noCapim) c = 5; if (!c) { sombra(x, y, 9, 4); if (!this.robo) { V.c.strokeStyle = this.i ? "rgba(116,206,255,.6)" : "rgba(255,224,110,.6)"; V.c.beginPath(); V.c.ellipse(Math.round(x), Math.round(y), 10, 4.6, 0, 0, 7); V.c.stroke(); } } else if (t !== CAPIM && !this.noCapim || t === RASO || t === FUNDO) onda(x, y - (t === FUNDO ? 1 : 0), t === FUNDO ? 13 : 9, this.t);
    spr(this.quem, q, x, y + (c > 6 ? 0 : 0), v, c ? { corta: c, alfa: null } : null);
    if (this.leva && !this.caidoT) this.leva.naMao(x, y - (t === FUNDO ? 4 : 0), this.dir);
    if (this.caidoT > 30) { const s = this.t >> 3 & 1; spr("fx", 5, x, y - 26 + s, false, { esc: .6 }); }
    if (this.ocupado > 0) barraMini(x, y - 42, 1 - this.ocupado / this.ocupMax, "#74ceff");
    if (J.jogs.length > 1 && this.t < 260) txt(this.i ? (this.robo ? this.g.nome : "2") : "1", x, y - 50, this.i ? "azul" : "ouro", 0, "c");
  }
}
function onda(x, y, r, t) { const c = V.c, k = (t >> 3) % 3; c.strokeStyle = "rgba(214,244,238,.75)"; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), r + k, (r + k) * .4, 0, 0, 7); c.stroke(); }
function barraMini(x, y, v, cor, w = 24) { const c = V.c; x = Math.round(x - w / 2); y = Math.round(y); c.fillStyle = "#000010"; c.fillRect(x - 1, y - 1, w + 2, 5); c.fillStyle = "#2a3350"; c.fillRect(x, y, w, 3); c.fillStyle = cor; c.fillRect(x, y, Math.round(w * lim(v, 0, 1)), 3); }

// parceiro do computador: segue a trilha do jogador 1, atira dardos e ajuda a levantar
const Parceiro = {
  pensa(j, lider) {
    const k = zeroCtl(); if (j.caidoT || j.dorT) return k; const alvo = J.jogs.find(o => o !== j && o.caidoT > 40);
    if (lider.veic && !j.veic) { if (dist(j, lider) > 40 && !lider.veic.carona) { j.x = lider.x; j.y = lider.y; } } // entra junto de carona (J cuida)
    let tx, ty; if (alvo) { tx = alvo.x; ty = alvo.y; if (dist(j, alvo) < 22) { k.acao = j.t % 20 === 0 ? 1 : 0; return k; } } else { const p = J.rastroEm(26); tx = p.x; ty = p.y; const d = dist(j, lider); if (d > 420) { j.x = tx; j.y = ty; } if (d < 34) { tx = j.x; ty = j.y; } k.corre = d > 110 ? 1 : 0; }
    const b = J.alvoPerto(j.x, j.y, 0, 3.2, 130, true); if (b && !lider.escondido) { j.arma = 0; const g = Math.atan2(b.y - 6 - (j.y - 14), b.x - j.x); j.mira = g; if (j.t % 34 < 4) k.tiro = 1; if (dist(j, b) < 46 && !alvo) { tx = j.x - (b.x - j.x); ty = j.y - (b.y - j.y); } }
    let dx = tx - j.x, dy = ty - j.y; if (Math.hypot(dx, dy) > 7) { const r = J.campo2 && !J.mapa.linha(j.x, j.y, tx, ty, PASSA.bicho) ? J.campo2.rumo(j.x, j.y) : null; if (r) { dx = r[0]; dy = r[1]; } const a = dir8(dx, dy); const [x, y] = DIR[a]; if (x > .3) k.dir = 1; if (x < -.3) k.esq = 1; if (y > .3) k.baixo = 1; if (y < -.3) k.cima = 1; }
    return k;
  }
};

// ---------------------------------------------------------------- dardos, rede e o que é jogado com a mão
class Dardo {
  constructor(tipo, x, y, a, dono) { Object.assign(this, { tipo, x, y, a, dono, t: 0, vx: Math.cos(a) * (tipo === "rede" ? 4.2 : 6.2), vy: Math.sin(a) * (tipo === "rede" ? 4.2 : 6.2), z: 12 }); this.y += this.z; } // y é a posição no chão; z a altura do voo
  passo() {
    const lim_ = this.tipo === "rede" ? 26 : 36; for (let s = 0; s < 2; s++) { this.x += this.vx / 2; this.y += this.vy / 2; const t = J.mapa.t(this.x, this.y - 4); if (t === PAREDE || t === MURO || t === MATA) return this.fim(); for (const o of J.mapa.perto(this.x, this.y)) if (o.r > 7 && !o.baixo && Math.hypot(o.x - this.x, (o.y - this.y) * 1.4) < o.r) return this.fim(); for (const b of J.bichos()) if (b.acerta(this.x, this.y - 4, this.tipo === "rede" ? 10 : 3)) { const p = this.dono && this.dono.g ? this.dono.g.sono : 1; if (b.levar(this.tipo === "rede" ? "rede" : "dardo", this.tipo === "dverm" ? 3 : 1, this.a, this.dono, p)) { J.acertos++; return this.fim(b); } } if (J.acionaPerto(this.x, this.y, 8, "dardo")) return this.fim(); }
    if (++this.t > lim_) this.fim();
  }
  fim(b) { this.morto = true; if (b) { Som.fx("acerto"); J.fx(5, this.x, this.y - this.z, { vida: 12, esc: .5 }); } else J.fx(14, this.x, this.y - this.z, { vida: 9, esc: .18 }); }
  desenhar(cam) { const c = V.c, x = this.x - cam.x, y = this.y - cam.y; sombra(x, y, 3, 1.5); if (this.tipo === "rede") { spr("fx", 11, x, y - this.z + 14, false, { esc: lim(.3 + this.t * .04, .3, .9), giro: this.t * .2 }); return; } const cx = Math.cos(this.a), cy = Math.sin(this.a), cor = this.tipo === "dverm" ? "#ff5734" : "#57aaff"; for (let i = -4; i <= 3; i++) { c.fillStyle = i < -1 ? cor : i > 2 ? "#ffffff" : "#d8d8e4"; c.fillRect(Math.round(x + cx * i), Math.round(y - this.z + cy * i), i < -1 ? 2 : 1, i < -1 ? 2 : 1); } }
}
class Jogado {
  constructor(id, x, y, tx, ty, dono) { Object.assign(this, { id, x, y, x0: x, y0: y, tx, ty, dono, t: 0, n: 30, z: 14 }); }
  passo() { const u = ++this.t / this.n; this.x = this.x0 + (this.tx - this.x0) * u; this.y = this.y0 + (this.ty - this.y0) * u; this.z = 14 * (1 - u) + Math.sin(u * Math.PI) * 26; if (J.mapa.t(this.x, this.y) === PAREDE) { this.tx = this.x0 = this.x -= (this.tx - this.x0) / this.n * 2; this.ty = this.y0 = this.y; } if (u >= 1) { this.morto = true; if (this.id === "gas") { J.novo(new Gas(this.x, this.y)); Som.fx("gas"); } else if (this.id === "flash") J.luz(this.x, this.y, 92); else J.novo(new Isca(this.x, this.y)); } }
  desenhar(cam) { sombra(this.x - cam.x, this.y - cam.y, 4, 2); spr("itens", { gas: 3, flash: 4, isca: 6 }[this.id], this.x - cam.x, this.y - cam.y - this.z, false, { esc: .6, giro: this.t * .3 }); }
}
class Gas { constructor(x, y) { Object.assign(this, { x, y, t: 0, chaoFx: 1 }); } passo() { this.t++; if (this.t % 9 === 0) for (const b of J.bichos()) if (Math.hypot(b.x - this.x, (b.y - this.y) * 1.3) < 52 + b.corpo[0] * .5) b.levar("gas", .34, 0, null); if (this.t % 7 === 0) J.fx(6 + (Math.random() * 3 | 0), this.x + sorte(-38, 38), this.y + sorte(-26, 20), { vida: 44, esc: sorte(.6, 1), vy: -.12, vx: sorte(-.2, .2), alfa: .7 }); if (this.t > 230) this.morto = true; } desenhar() {} }
class Isca { constructor(x, y) { Object.assign(this, { x, y, t: 0, isca: 1, comido: 0 }); if (J.mapa.t(x, y) === FUNDO) this.morto = true; } passo() { if (++this.t > 1500 || this.comido > 160) { this.morto = true; J.fx(14, this.x, this.y, { esc: .3 }); } } desenhar(cam) { sombra(this.x - cam.x, this.y - cam.y, 6, 2.5); spr("itens", 6, this.x - cam.x, this.y - cam.y + 2); } }

// ---------------------------------------------------------------- turistas perdidos: seguem o ranger que os encontrou
class Turista {
  constructor(q, x, y, o) { Object.assign(this, { q, atlas: "gente" + (q > 3 ? (q >> 2) + 1 : ""), b: (q & 3) * 6, x, y, r: 4, modo: "bicho", t: q * 40, dir: 2, passoT: 0, est: "espera", turista: true, dx: 0, dy: 0 }, o || {}); }
  acaoPara(j) { return this.est === "espera" && dist(this, j) < 30 && !j.veic && !j.monta ? { txt: P("VEM COMIGO!", "COME WITH ME!"), x: this.x, y: this.y, faz: () => { this.est = "segue"; this.lider = j; J.fila.push(this); J.foca(this.mis || "turistas"); Som.fx("vida"); J.fala("feliz" + this.q, this.fala || P("AINDA BEM QUE VOCÊ CHEGOU!", "THANK GOODNESS YOU ARE HERE!")); } } : null; }
  passo() {
    this.t++; this.dx = this.dy = 0; if (this.est === "espera" && this.pede && !this.pediu && this.t % 10 === 0 && dist(this, J.jogs[0]) < 125) { this.pediu = 1; J.fala("tur" + this.q, this.pede); } if (this.est === "segue") { const i = J.fila.indexOf(this), l = this.lider, p = J.rastroEm(14 + i * 12), d = Math.hypot(p.x - this.x, p.y - this.y); let v = d > 90 ? 2.3 : 1.55; if (d > 520) { this.x = p.x; this.y = p.y; } if (d > 5 && dist(this, l) > 20) { let a = p.x - this.x, b = p.y - this.y; const n = Math.hypot(a, b); if (d > 60 && J.campo2 && !J.mapa.linha(this.x, this.y, p.x, p.y, PASSA.bicho)) { const r = J.campo2.rumo(this.x, this.y); if (r) { a = r[0] * n; b = r[1] * n; } } const ox = this.x, oy = this.y; this.dx = a / n * v; this.dy = b / n * v; mover(this, this.dx, this.dy); this.perdido = d > 60 && Math.hypot(this.x - ox, this.y - oy) < .5 ? (this.perdido || 0) + 1 : 0; if (this.perdido > 80) { this.perdido = 0; this.x = p.x; this.y = p.y; } /* a volta é longa demais: reaparece na trilha */ this.passoT += .13 * v / 1.5; this.dir = dir8(this.dx, this.dy); } }
    else if (this.est === "sobe") { const a = this.alvo.x - this.x, b = this.alvo.y - this.y, n = Math.hypot(a, b); if (n < 6) { this.morto = true; Som.fx("item"); if (this.chegou) this.chegou(); if (this.tchau) J.fala("feliz" + this.q, this.tchau); return; } this.dx = a / n * 1.5; this.dy = b / n * 1.5; this.x += this.dx; this.y += this.dy; this.passoT += .13; this.dir = dir8(this.dx, this.dy); }
  }
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y - (this.z || 0), b = this.b, G = this.atlas; if (!this.z) sombra(x, y, 8, 3.5); if (this.est === "espera") { const s = this.t % 260; spr(G, b + (s < 150 ? 0 : 5), x, y + (s < 150 && s & 8 ? -1 : 0)); if (this.t & 32) txt("!", x, y - 46, "ouro", 1, "c"); return; }
    const p = Math.floor(this.passoT * 1.3) & 1, d = this.dir, par = !this.dx && !this.dy; if (par) { spr(G, b + 3, x, y, this.lider && this.lider.x < this.x); return; } if (d === 2) spr(G, b + 1, x, y, p); else if (d === 6) spr(G, b + 4, x, y, p); else spr(G, b + 2 + p, x, y, d > 2 && d < 6);
  }
}
