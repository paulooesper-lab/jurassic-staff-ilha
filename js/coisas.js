// Coisas do mapa: geradores, caixas, postos de rádio, cercas, portões, van, suprimento, garças e peixes
"use strict";
const solido = (x, y, r, h) => J.mapa.obj("nada", x / T, y / T, { r, h: h || 20 });

class Gerador {
  constructor(x, y, o) { Object.assign(this, { x, y, on: false, t: 0, corpo: [14, 8] }, o || {}); solido(x, y - 6, 13, 40); }
  acaoPara(j) { return !this.on && !j.monta && Math.hypot(this.x - j.x, (this.y - j.y) * 1.2) < 34 ? { txt: P("LIGAR O GERADOR", "TURN ON GENERATOR"), x: this.x, y: this.y, alt: 46, tempo: 56, faz: () => this.liga() } : null; }
  liga() { this.on = true; Som.fx("alavanca"); Som.fx("choque"); for (let i = 0; i < 5; i++) J.fx(2, this.x + sorte(-14, 14), this.y - sorte(6, 36), { vida: 12 + i * 5, esc: .45 }); J.conta(this.mis || "geradores"); }
  passo() { this.t++; if (this.on && this.t % 50 === 0 && J.naTela(this, 20)) Som.fx("carga", 1.5); }
  desenhar(cam) { spr("obj_parque", this.on ? 1 : 0, this.x - cam.x, this.y - cam.y); }
}

const PREMIO = { kit: 7, dverm: 1, rede: 5, gas: 3, flash: 4, isca: 6, emblema: 11 }, NOMEP = { kit: P("PRIMEIROS SOCORROS", "FIRST AID KIT"), dverm: P("DARDOS VERMELHOS +6", "RED DARTS +6"), rede: P("REDES +3", "NETS +3"), gas: P("GRANADAS DE GÁS +2", "GAS GRENADES +2"), flash: P("GRANADAS DE LUZ +2", "FLASH GRENADES +2"), isca: P("SORVETES +3", "ICE CREAM +3"), emblema: P("EMBLEMA DO PARQUE", "PARK EMBLEM") };
class Item {
  constructor(q, x, y, vx = 0, vy = 0) { Object.assign(this, { q, x, y, vx, vy, z: 1, vz: vx || vy ? 2.6 : 0, t: 0 }); }
  passo() { this.t++; if (this.z > 0) { this.z += this.vz; this.vz -= .18; if (J.mapa.cabe(this.x + this.vx, this.y + this.vy, 4, PASSA.bicho)) { this.x += this.vx; this.y += this.vy; } if (this.z <= 0) { this.z = 0; this.vx = this.vy = 0; } return; } for (const j of J.jogs) if (!j.robo && !j.caidoT && Math.hypot(j.x - this.x, j.y - this.y) < (j.veic || j.monta ? 34 : 15)) return this.pega(j); }
  pega(j) { if (this.q === "kit") { if (j.vida >= j.vidaMax) { if (this.t % 80 === 0) J.aviso(P("VIDA JÁ ESTÁ CHEIA", "HEALTH ALREADY FULL"), 40); return; } j.vida = Math.min(j.vidaMax, j.vida + 60); Som.fx("kit"); } else if (this.q === "emblema") { J.emblemas++; Som.fx("vida"); if (J.emblemas % 5 === 0) { J.vidas++; J.aviso(P("VIDA EXTRA!", "EXTRA LIFE!"), 90); } } else { const i = ARMAS.findIndex(a => a.id === this.q); j.muni[i] = Math.min(ARMAS[i].max, Math.floor(j.muni[i]) + { dverm: 6, rede: 3, gas: 2, flash: 2, isca: 3 }[this.q]); Som.fx("item"); } this.morto = true; J.aviso(NOMEP[this.q], 60); if (this.aoPegar) this.aoPegar(); }
  desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; sombra(x, y, 6, 2.5); spr("itens", PREMIO[this.q], x, y - this.z - (this.z ? 0 : 2 + Math.sin(this.t * .08) * 1.6)); }
}
class Caixote {
  constructor(x, y, dentro, o) { Object.assign(this, { x, y, dentro, aberto: false }, o || {}); solido(x, y - 4, 9, 26); }
  acaoPara(j) { return !this.aberto && !j.veic && !j.monta && Math.hypot(this.x - j.x, (this.y - j.y) * 1.2) < 26 ? { txt: P("ABRIR A CAIXA", "OPEN THE CRATE"), x: this.x, y: this.y, alt: 32, tempo: 22, faz: () => this.abre() } : null; }
  abre() { this.aberto = true; Som.fx("quebra", .1); J.fx(17, this.x, this.y - 10, { vida: 16, esc: .5 }); this.dentro.forEach((q, i) => J.novo(new Item(q, this.x, this.y + 6, (i - (this.dentro.length - 1) / 2) * 1.1, .8))); }
  passo() {} desenhar(cam) { spr("obj_parque", this.aberto ? 3 : 2, this.x - cam.x, this.y - cam.y); }
}
// posto de rádio: ponto de retorno, mostra o mapa em volta e recupera um pouco
class Posto {
  constructor(x, y, o) { Object.assign(this, { x, y, on: false, t: 0, posto: true }, o || {}); solido(x, y - 4, 10, 118); }
  passo() { this.t++; for (const j of J.jogs) if (!j.robo && dist(j, this) < 46) { if (J.postoAtual !== this) { const novo = !this.on; J.postoAtual = this; J.ponto = [this.x, this.y + 22]; if (novo) this.liga(); } if (this.on && this.t % 20 === 0 && j.vida < j.vidaMax && !J.perigo) { j.vida = Math.min(j.vidaMax, j.vida + 3); } } }
  liga(quieto) { this.on = true; J.mapa.revela(this.x, this.y, 30); if (quieto) return; Som.fx("posto"); J.aviso(TX.posto, 110); J.fx(5, this.x, this.y - 90, { vida: 40 }); }
  desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y, j = J.jogs[0], atras = j && j.y < this.y && j.y > this.y - 100 && Math.abs(j.x - this.x) < 20; spr("obj_parque", 5, x, y, false, atras ? { alfa: .55 } : null); if (this.on) { if (this.t >> 4 & 1) halo(x, y - 114, 14, "#74ff90"); const r = this.t % 70; if (r < 34 && J.postoAtual === this) { V.c.strokeStyle = `rgba(116,255,144,${1 - r / 34})`; V.c.beginPath(); V.c.arc(Math.round(x), Math.round(y - 114), 4 + r * .5, 0, 7); V.c.stroke(); } } }
}
// cerca elétrica: postes e fios. O chão embaixo é CERCA, que ninguém atravessa
class Cerca {
  constructor(x0, y0, x1, y1) { Object.assign(this, { x0, y0, x1, y1, x: (x0 + x1) / 2, y: Math.max(y0, y1), vert: x0 === x1, t: Math.random() * 90 | 0 }); }
  static linha(bx0, by0, bx1, by1) { // em blocos; quebra em vãos de 3 blocos para a ordem de desenho sair certa
    const m = J.mapa, n = Math.max(Math.abs(bx1 - bx0), Math.abs(by1 - by0)), sx = Math.sign(bx1 - bx0), sy = Math.sign(by1 - by0); for (let i = 0; i <= n; i++) m.g[m.i(bx0 + sx * i, by0 + sy * i)] = CERCA; for (let i = 0; i < n; i += 3) { const k = Math.min(3, n - i); J.novo(new Cerca((bx0 + sx * i + .5) * T, (by0 + sy * i + .8) * T, (bx0 + sx * (i + k) + .5) * T, (by0 + sy * (i + k) + .8) * T)); }
  }
  passo() { this.t++; } desenhar(cam) {
    const c = V.c, a = this.x0 - cam.x, b = this.y0 - cam.y, d = this.x1 - cam.x, e = this.y1 - cam.y, on = J.cercaOn; if (Math.max(a, d) < -20 || Math.min(a, d) > V.W + 20 || Math.max(b, e) < -20 || Math.min(b, e) > V.H + 50) return;
    const primeiro = this.vert && b > e ? 1 : 0; spr("obj_parque", 6, primeiro ? d : a, primeiro ? e : b); for (const h of [11, 19, 27]) { const n = Math.max(Math.abs(d - a), Math.abs(e - b)); for (let i = 0; i <= n; i++) { const u = i / n, s = Math.sin(u * Math.PI) * 1.5; const x = Math.round(a + (d - a) * u), y = Math.round(b + (e - b) * u - h + s); c.fillStyle = "#1a1a22"; c.fillRect(x, y + 1, 1, 1); c.fillStyle = on ? "#ffe474" : "#a8a8b0"; c.fillRect(x, y, 1, 1); } }
    if (on && this.t % 97 < 6) { const u = (this.t * 7 % 100) / 100; spr("fx", 2, a + (d - a) * u, b + (e - b) * u - 14, false, { esc: .3 }); } spr("obj_parque", 6, primeiro ? a : d, primeiro ? b : e);
  }
}
class Portao {
  constructor(bx, by) { Object.assign(this, { x: (bx + 3.5) * T, y: (by + .8) * T, bx, by, aberto: false, t: 0 }); for (let i = 0; i < 7; i++) J.mapa.g[J.mapa.i(bx + i, by)] = PORTA; }
  abre(v) { if (this.aberto === v) return; this.aberto = v; const m = J.mapa; for (let i = 1; i < 6; i++) m.g[m.i(this.bx + i, this.by)] = v ? TERRA : PORTA; m.mini = null; m.versao = (m.versao || 0) + 1; Som.fx("porta"); J.trem(2); J.fx(14, this.x - 30, this.y, { esc: .4 }); J.fx(14, this.x + 30, this.y, { esc: .4 }); }
  passo() { this.t++; } desenhar(cam) { spr("obj_base", this.aberto ? 4 : 3, this.x - cam.x, this.y - cam.y + 1); if (this.convida) J.seta(this.x - cam.x, this.y - cam.y - (this.aberto ? 40 : 82)); }
}
class Van {
  constructor(x, y, o) { Object.assign(this, { x, y, t: 0 }, o || {}); for (const d of [-34, 0, 34]) solido(x + d, y - 6, 15, 40); }
  passo() { this.t++; if (J.fila.length && this.t % 20 === 0) { const l = J.jogs[0]; if (dist(l, this) < 96) { for (const p of J.fila) { p.est = "sobe"; p.alvo = { x: this.x - 8, y: this.y + 12 }; p.chegou = () => { J.conta(p.mis || "turistas"); this.pulo = 10; }; } J.fila = []; J.fala("wul", P("PODE SUBIR, PESSOAL! CUIDADO COM O DEGRAU.", "ALL ABOARD, FOLKS! MIND THE STEP.")); } } if (this.pulo > 0) this.pulo--; }
  desenhar(cam) { spr("obj_base", 1, this.x - cam.x, this.y - cam.y - (this.pulo > 5 ? 1 : 0)); }
}
class Suprimento { // cai de paraquedas perto de quem chamou
  constructor(x, y, dentro) { Object.assign(this, { x, y, dentro, z: 250, t: 0 }); }
  passo() { this.t++; this.z -= 1.25; if (this.z <= 0) { this.morto = true; Som.fx("pouso"); J.trem(3); J.fx(14, this.x - 10, this.y, { esc: .6 }); J.fx(15, this.x + 10, this.y, { esc: .6 }); this.dentro.forEach((q, i) => { const a = i / this.dentro.length * 6.28; J.novo(new Item(q, this.x, this.y, Math.cos(a) * 1.2, Math.sin(a) * .9)); }); } }
  desenhar(cam) { const c = V.c, x = this.x - cam.x + Math.sin(this.t * .04) * 7, y = this.y - cam.y, k = 1 - this.z / 300, yc = y - this.z; sombra(this.x - cam.x, y, 12 * k + 4, 5 * k + 2); c.strokeStyle = "#e8e0d0"; c.beginPath(); for (const d of [-26, -12, 12, 26]) { c.moveTo(Math.round(x + d) + .5, Math.round(yc - 48)); c.lineTo(Math.round(x + Math.sign(d) * 5) + .5, Math.round(yc - 20)); } c.stroke(); spr("obj_base", 0, x, yc); }
}

// ---------------------------------------------------------------- vida da ilha: garças e peixes
class Garca {
  constructor(x, y) { Object.assign(this, { x, y, x0: x, y0: y, t: Math.random() * 300 | 0, est: "chao", dir: Math.random() < .5 ? 1 : -1, z: 0 }); }
  passo() { this.t++; if (this.est === "chao") { if (this.t % 7 === 0) for (const j of J.jogs) if (dist(j, this) < (j.veic || j.correndo ? 110 : 62)) { this.est = "voa"; this.dir = this.x >= j.x ? 1 : -1; this.vz = 1.2; this.t = 0; break; } } else { this.z = Math.min(150, this.z + this.vz); this.x += this.dir * Math.min(2.6, this.t * .06); this.y += this.sobe || -.35; if (this.t > 420) { this.est = "chao"; this.z = 0; this.x = this.x0; this.y = this.y0; if (J.naTela(this, 60)) { this.est = "voa"; this.t = 300; this.x = -999; } } } }
  desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; if (x < -60 || x > V.W + 60) return; if (this.est === "chao") { sombra(x, y, 5, 2); spr("garca", this.t % 260 > 190 ? 5 : 4, x, y, this.dir < 0); } else { const q = this.t < 10 ? 6 : [0, 1, 2, 3][(this.t >> 3) & 3]; sombra(x, y, 6, 2.5); spr("garca", q, x, y - this.z + (q === 2 ? 9 : 0), this.dir < 0); } }
}
class Peixe { // nada embaixo da água, com o filtro da cor do rio
  constructor(x, y, q = 0) { Object.assign(this, { x, y, q, t: Math.random() * 200 | 0, a: Math.random() * 6.28, chao: 1 }); }
  passo() { this.t++; const v = this.q > 5 ? .4 : .6, m = J.mapa, x = this.x + Math.cos(this.a) * 14, y = this.y + Math.sin(this.a) * 10, g = m.t(x, y); if (g !== FUNDO && (this.q > 5 || g !== RASO)) this.a += .16 * (this.lado || 1); else { this.x += Math.cos(this.a) * v; this.y += Math.sin(this.a) * v * .7; if (this.t % 90 === 0) this.a += sorte(-.8, .8); if (this.t % 400 === 0) this.lado = -(this.lado || 1); } }
  desenhar(cam) { const x = this.x - cam.x, y = this.y - cam.y; if (x < -60 || x > V.W + 60 || y < -20 || y > V.H + 20) return; const g = J.mapa.t(this.x, this.y); if (g !== FUNDO && g !== RASO) return; spr("peixes", this.q + (this.t >> 4 & 1), x, y, Math.cos(this.a) < 0, { tinta: "~rgba(28,92,118,.5)", alfa: .72 }); }
}

// ---------------------------------------------------------------- resort: hóspedes ilhados, píer, comportas
class Hospede extends Turista { // espera no telhado; só sai dali de bote
  constructor(q, x, y, o) { super(q, x, y, Object.assign({ mis: "hospedes", deBordo: 1, z: 0 }, o || {})); }
  acaoPara(j) {
    if (this.est !== "espera" || dist(this, j) > (j.veic ? 84 : 60)) return null; const b = j.veic; if (!b || !b.bordo) { if (J.t % 30 === 0) J.dica("semBote", P("ELES NÃO SABEM NADAR! TRAGA O BOTE ATÉ PERTO DO TELHADO.", "THEY CANNOT SWIM! BRING THE BOAT CLOSE TO THE ROOF.")); return null; }
    if (b.bordo.length >= b.max) return { txt: P("BOTE CHEIO: VOLTE AO PÍER", "BOAT FULL: BACK TO THE PIER"), x: this.x, y: this.y, alt: 60, faz: () => Som.fx("nao") }; return { txt: P("PULA NO BOTE!", "JUMP IN!"), x: this.x, y: this.y, alt: 60 + this.z, faz: () => { this.est = "bordo"; b.bordo.push(this); J.foca(this.mis); Som.fx("vida"); J.fx(12, b.x, b.y, { vida: 18, esc: .8 }); J.fala("feliz" + this.q, this.fala); J.dica("pier", P("CABEM DOIS POR VIAGEM. LEVE ATÉ O PÍER, PERTO DA VAN, E PARE.", "TWO PER TRIP. TAKE THEM TO THE PIER, BY THE VAN, AND STOP.")); } };
  }
  passo() { if (this.est === "bordo") return; super.passo(); }
  desenhar(cam) { if (this.est !== "bordo") super.desenhar(cam); }
}
const outroBote = (b, pier) => { const c = [J.bote, J.bote2].find(q => q && q !== b && q.bordo.length); return c ? [c.dono ? pier : { x: c.x, y: c.y, alt: 46 }] : []; }; // os passageiros estão no bote do outro jogador
class Pier { // quando o bote encosta, quem está a bordo desce e vai para a van
  constructor(x, y, van) { Object.assign(this, { x, y, van, t: 0, chao: 1 }); }
  passo() {
    this.t++; if (this.t % 12) return; const bs = J.ents.filter(b => b.bordo); // bote largado com gente dentro: encostou, todo mundo pula para o seu
    for (const c of bs) if (!c.dono && c.bordo.length) for (const b of bs) if (b.dono && b.bordo.length < b.max && c.bordo.length && dist(b, c) < 74) { b.bordo.push(c.bordo.shift()); Som.fx("vida"); J.fx(12, b.x, b.y, { vida: 18, esc: .8 }); }
    for (const b of J.ents) if (b.bordo && b.bordo.length && dist(b, this) < 92 && Math.hypot(b.vx, b.vy) < 1.5) { b.bordo.forEach((p, i) => { p.x = b.x; p.y = b.y - i * 6; p.z = 0; p.est = "sobe"; p.alvo = { x: this.van.x - 8, y: this.van.y + 12 }; p.chegou = () => { J.conta(p.mis); this.van.pulo = 10; }; }); b.bordo = []; Som.fx("vida"); } }
  desenhar(cam) { if (J.ents.some(b => b.bordo && b.bordo.length)) { const x = this.x - cam.x, y = this.y - cam.y; V.c.strokeStyle = this.t & 16 ? "rgba(255,220,90,.9)" : "rgba(255,220,90,.35)"; V.c.beginPath(); V.c.ellipse(Math.round(x), Math.round(y), 34 + (this.t >> 3 & 3), 16, 0, 0, 7); V.c.stroke(); } }
}
class Comporta { // portão de aço no rio; bx = primeiro bloco da água, n = largura
  constructor(bx, by, n) { Object.assign(this, { bx, by, n, x: (bx + n / 2) * T, y: (by + 1) * T, aberta: false, t: 0 }); for (let i = 0; i < n; i++) J.mapa.g[J.mapa.i(bx + i, by)] = PORTA; for (const d of [-1, 1]) solido(this.x + d * 60, this.y - 6, 12, 120); }
  abre(ja) { this.aberta = true; const m = J.mapa; for (let i = 1; i < this.n - 1; i++) m.g[m.i(this.bx + i, this.by)] = FUNDO; m.refaz(this.bx, this.by - 1, this.n, 3); m.versao = (m.versao || 0) + 1; if (ja) return; Som.fx("porta"); Som.fx("splash"); J.trem(5); for (let i = 0; i < 14; i++) J.fx(12, this.x + sorte(-50, 50), this.y + sorte(0, 50), { vida: 34, esc: sorte(.6, 1.3), vy: .6 }); }
  passo() { this.t++; if (this.aberta && this.t % 7 === 0 && J.naTela(this, 40)) J.fx(12, this.x + sorte(-36, 36), this.y + sorte(2, 20), { vida: 26, esc: .6, vy: .7 }); }
  desenhar(cam) { const atras = J.jogs.some(j => j.y < this.y && j.y > this.y - 130 && Math.abs(j.x - this.x) < 76); spr("obj_resort2", this.aberta ? 1 : 0, this.x - cam.x, this.y - cam.y + 4, false, atras ? { alfa: .6 } : null); }
}
class Volante { // a roda vermelha que abre a comporta
  constructor(x, y, gate, o) { Object.assign(this, { x, y, gate, on: false, t: 0, deBordo: 1 }, o || {}); solido(x, y - 4, 9, 30); }
  acaoPara(j) { return !this.on && !j.monta && dist(this, j) < (j.veic ? j.veic.agua ? 70 : 0 : 34) ? { txt: P("GIRAR O VOLANTE", "TURN THE WHEEL"), x: this.x, y: this.y, alt: 40, tempo: 90, faz: () => { this.liga(); J.conta(this.mis || "comportas"); } } : null; }
  liga(ja) { this.on = true; if (!ja) Som.fx("alavanca"); if (this.gate) this.gate.abre(ja); }
  passo() { this.t++; } desenhar(cam) { spr("obj_resort2", this.on ? 3 : 2, this.x - cam.x, this.y - cam.y); }
}
// enfeite que entra na ordem de desenho e pode ficar transparente quando alguém passa atrás
class Predio {
  constructor(f, q, x, y, o) { Object.assign(this, { f, q, x, y, base: 0 }, o || {}); const m = J.mapa; if (this.w) m.ret(MURO, Math.round(x / T - this.w / 2), Math.round(y / T - this.h) , this.w, this.h); }
  passo() {} desenhar(cam) { const [w, h] = tam(this.f, this.q), x = this.x - cam.x, y = this.y - cam.y; if (x < -w || x > V.W + w || y < 0 || y > V.H + h) return; const atras = J.jogs.some(j => j.y < this.y - 8 && j.y > this.y - h + 14 && Math.abs(j.x - this.x) < w * .46); spr(this.f, this.q, x, y + this.base, this.vira, atras ? { alfa: .5 } : null); }
}
