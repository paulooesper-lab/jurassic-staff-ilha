// Veículos: entra e sai com a AÇÃO. O UTV é firme e lento o bastante para dar tempo de reagir
"use strict";
// 16 ângulos: 9 fotos do giro (0 = direita, 4 = de frente, 8 = de costas) e as mesmas espelhadas para o outro lado
const GIRO = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [3, 1], [2, 1], [1, 1], [0, 1], [5, 1], [6, 1], [7, 1], [8, 0], [7, 0], [6, 0], [5, 0]];
const curto = a => Math.atan2(Math.sin(a), Math.cos(a)); // diferença de ângulo pelo caminho mais curto
class Utv {
  constructor(x, y, o) { Object.assign(this, { x, y, r: 13, modo: "carro", dir: 0, ang: 0, vx: 0, vy: 0, t: 0, dono: null, carona: null, motor: 0, veiculo: true, corpo: [26, 12] }, o || {}); }
  acaoPara(j) {
    if (j.veic === this) return this.desce && !this.desce() ? null : { txt: this.textos[1], x: this.x, y: this.y, faz: () => this.sai(j) };
    if (j.veic || j.monta || this.fora || dist(this, j) > (this.porta || 34)) return null; if (!this.dono) return { txt: this.textos[0], x: this.x, y: this.y, faz: () => this.entra(j) }; if (!this.carona) return { txt: P("IR DE CARONA", "RIDE ALONG"), x: this.x, y: this.y, faz: () => this.entra(j) }; return null;
  }
  get textos() { return [P("ENTRAR NO UTV", "GET IN THE UTV"), P("SAIR DO UTV", "LEAVE UTV")]; }
  get arte() { return "utv"; }
  veloc(t) { return t === TERRA || t === CALC || t === PISO ? 2.9 : t === RASO || t === LAMA ? 1.6 : 2.3; }
  entra(j) { if (!this.dono) this.dono = j; else this.carona = j; j.veic = this; j.dx = j.dy = 0; Som.fx("porta"); if (this.aoEntrar) this.aoEntrar(j); if (J.fila.length && this.dono === j && !this.leva) J.fala("wul", P("SEU GRUPO NÃO CABE NO UTV! ELES VÊM ATRÁS, VÁ DEVAGAR.", "YOUR GROUP WILL NOT FIT IN THE UTV! THEY FOLLOW ON FOOT, GO SLOW.")); }
  sai(j) { const lado = j === this.dono ? 1 : -1; for (const [a, b] of [[0, 20 * lado], [0, -20 * lado], [32, 0], [-32, 0], [24, 18], [-24, -18]]) if (J.mapa.cabe(this.x + a, this.y + b, 5, PASSA.pe)) { j.x = this.x + a; j.y = this.y + b; break; } j.veic = null; j.inv = Math.max(j.inv, 20); if (j === this.dono) { this.dono = null; if (this.carona && !this.carona.robo) { this.dono = this.carona; this.carona = null; } else if (this.carona) { const c = this.carona; this.carona = null; c.veic = null; c.x = j.x + 8; c.y = j.y; } } else this.carona = null; Som.fx("porta"); }
  dirige(j, k, ap) {
    j.x = this.x; j.y = this.y; j.dx = this.vx; j.dy = this.vy; if (j !== this.dono) { if (k.tiro) this.atira(j, k, ap); return; }
    let mx = k.dir - k.esq, my = k.baixo - k.cima; if (mx && my) { mx *= .7071; my *= .7071; } const t = J.mapa.t(this.x, this.y), mv = this.veloc(t) * (j.quem === "andrea" ? 1.08 : 1), a = mx || my, gira = this.volante || .078;
    let fx = 0, fy = 0; if (a) { // o volante gira aos poucos e o carro anda para onde o bico aponta
      const g = curto(Math.atan2(my, mx) - this.ang), f = mv * Math.max(.16, Math.cos(g)); this.ang = curto(this.ang + lim(g, -gira, gira)); fx = Math.cos(this.ang) * f; fy = Math.sin(this.ang) * f; if (Math.abs(g) < .5) { fx = fx * .5 + mx * mv * .5; fy = fy * .5 + my * mv * .5; } this.dir = Math.round(this.ang / (Math.PI / 4)) + 8 & 7; j.dir = this.dir; if (!k.tiro) j.mira = Math.atan2(my, mx); }
    this.vx += (fx - this.vx) * (a ? .06 : .075); this.vy += (fy - this.vy) * (a ? .06 : .075);
    if (k.tiro) this.atira(j, k, ap); if (ap.corre) this.buzina();
  }
  atira(j, k, ap) { if (k.mouse) j.mira = Math.atan2(Ctl.mouse.y + J.cam.y - (j.y - 14), Ctl.mouse.x + J.cam.x - j.x); j.usar(k, ap); }
  buzina() { Som.fx("buzina"); J.fx(9, this.x, this.y - 26, { vida: 8, esc: .4 }); for (const b of J.bichos()) if (dist(b, this) < 150 && !b.quieto && b.e.tipo !== "cacador" && !b.segue) b.assusta(this, 120); }
  bater(d) { if (this.t - (this.ultB || -99) < 50) return false; this.ultB = this.t; J.trem(5); Som.fx("caixa"); const j = this.dono; if (j) { j.vida -= d * J.dano * .5; j.inv = 40; if (j.vida <= 0) { this.sai(j); j.vida = 0; j.caidoT = 1; } } return true; }
  passo() {
    this.t++; if (!this.dono) { this.vx *= .9; this.vy *= .9; } const v = Math.hypot(this.vx, this.vy); if (v < .05) return; const b = mover(this, this.vx, this.vy); if (b & 1) this.vx *= -.25; if (b & 2) this.vy *= -.25; if (b & 4) { this.vx *= .7; this.vy *= .7; } if (b && v > 1.6) { J.trem(3); Som.fx("caixa", .3); if (this.fragil && b & 4) this.bater(9); }
    if (this.t % 13 === 0 && this.dono) Som.fx(this.ronco || "motor", .1); const t = J.mapa.t(this.x, this.y); if (this.esteira) this.esteira(v); else if (v > 1 && this.t % 6 === 0) J.fx(t === RASO ? 12 : 14, this.x - this.vx * 8, this.y - this.vy * 6 + 4, { vida: 16, esc: t === RASO ? .55 : .3, vy: -.1 });
    let toca = 0; if (this.solto > 0) this.solto--; for (const c of J.bichos()) { if (c.quieto || c.some || c.e.alt > 150 || c.modo === "voa" || c.modo === "aqua" && !this.agua) continue; const d = Math.hypot(c.x - this.x, (c.y - this.y) * 1.3), m = 24 + c.corpo[1]; if (d < m + c.corpo[0] * .5) { if (c.e.peso >= 3) { if (this.solto > 0) continue; toca = 1; let g = Math.atan2(this.y - c.y, this.x - c.x); const q = [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.14].find(q => J.mapa.cabe(this.x + Math.cos(g + q) * 8, this.y + Math.sin(g + q) * 8, this.r, PASSA[this.modo])); g += q || 0; /* contra a água ou o muro, sai pelo lado livre */ this.vx = Math.cos(g) * 1.6; this.vy = Math.sin(g) * 1.6; } else c.assusta(this, 70); } }
    if (!toca || Math.hypot(this.x - this.ancX, this.y - this.ancY) > 26 || this.ancX == null) { this.aperto = toca ? 1 : Math.max(0, (this.aperto || 0) - 1); if (toca || !this.aperto) { this.ancX = this.x; this.ancY = this.y; } } else if (++this.aperto > 50) { this.aperto = 0; this.solto = 70; } // prensado por um bicho grande: o empurrão dá um tempo e quem dirige escapa
    // ninguém é atropelado: os pequenos pulam para o lado, o carro para nos grandes
  }
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y, [q, v] = GIRO[Math.round(this.ang / (Math.PI / 8)) + 16 & 15], co = Math.abs(Math.cos(this.ang)), se = Math.abs(Math.sin(this.ang)), d = this.dono ? 1 + RANGERS.indexOf(this.dono.quem) : 0, tr = this.dono && this.t & 4 ? 1 : 0, A = window.ARTE.spr[this.arte]; sombra(x, y, 17 + 15 * co, 11 + 9 * se); const n = A && A[d * 9 + q] ? d * 9 + q : q; spr(this.arte, n, x, y + 11 + Math.round(9 * se) - (Math.hypot(this.vx, this.vy) > .4 ? tr : 0), v); if (!this.dono && this.convida) J.seta(x, y - 52);
  }
}

// bote inflável: escorrega na água, leva quem está ilhado e só deixa descer perto da margem
class Bote extends Utv {
  constructor(x, y, o) { super(x, y, Object.assign({ modo: "bote", r: 14, agua: 1, volante: .052, porta: 52, ronco: "motor", bordo: [], max: 2, leva: 1 }, o || {})); }
  get textos() { return [P("ENTRAR NO BOTE", "GET IN THE BOAT"), P("DESCER DO BOTE", "LEAVE THE BOAT")]; }
  get arte() { return "bote"; }
  veloc(t) { return t === FUNDO ? 2.5 : 1.9; }
  terra(r = 48) { let m = null, md = 1e9; for (let a = 0; a < 16; a++) for (const d of [26, 36, r]) { const x = this.x + Math.cos(a * .3927) * d, y = this.y + Math.sin(a * .3927) * d * .9, t = J.mapa.t(x, y); if (t === FUNDO || t === RASO || !J.mapa.cabe(x, y, 5, PASSA.pe)) continue; if (d < md) { md = d; m = [x, y]; } } return m; }
  desce() { return !!this.terra(); }
  sai(j) { const p = this.terra(), carona = this.carona; super.sai(j); if (p) { j.x = p[0]; j.y = p[1]; if (carona && carona.robo) { carona.x = p[0] + 8; carona.y = p[1]; } } }
  esteira(v) { if (v > .7 && this.t % 5 === 0) J.fx(12, this.x - Math.cos(this.ang) * 34 + sorte(-5, 5), this.y - Math.sin(this.ang) * 24 + 5, { vida: 20, esc: .5, alfa: .8 }); }
  buzina() {} // no bote, o outro botão não faz barulho: assustaria quem está embaixo
  bater(d, ang) { if (this.t - (this.ultB || -99) < 70) return false; if (ang != null) { this.vx = Math.cos(ang) * 3.4; this.vy = Math.sin(ang) * 2.8; } const r = super.bater(d * .8); if (r) { Som.fx("splash"); for (let i = 0; i < 4; i++) J.fx(12, this.x + sorte(-30, 30), this.y + sorte(-14, 14), { vida: 20, esc: .7 }); } return r; }
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y, bal = Math.sin(this.t * .06) > .3 ? 1 : 0, [q, v] = GIRO[Math.round(this.ang / (Math.PI / 8)) + 16 & 15], co = Math.cos(this.ang), se = Math.sin(this.ang), d = this.dono ? 1 + RANGERS.indexOf(this.dono.quem) : 0, A = window.ARTE.spr.bote; V.c.fillStyle = "rgba(4,30,44,.4)"; V.c.beginPath(); V.c.ellipse(Math.round(x), Math.round(y + 7), 26 + 16 * Math.abs(co), 14 + 12 * Math.abs(se), 0, 0, 7); V.c.fill(); onda(x, y + 6, 30 + 14 * Math.abs(co), this.t);
    const n = A && A[d * 9 + q] ? d * 9 + q : q, gente = () => this.bordo.forEach((p, i) => { const k = 6 + i * 15; spr(p.atlas, p.b + 5, x + co * k, y + se * k * .75 + 5 - bal); }); if (se < -.3) gente(); spr("bote", n, x, y + 11 + Math.round(9 * Math.abs(se)) - bal, v); if (se >= -.3) gente(); if (!this.dono && this.convida) J.seta(x, y - 46);
  }
}

// ônibus do parque: pesado, gira aberto e recolhe grupos de visitantes nos pontos
class Onibus extends Utv {
  constructor(x, y, o) { super(x, y, Object.assign({ r: 20, volante: .036, porta: 74, corpo: [58, 22], leva: 1, dentro: 0 }, o || {})); }
  get textos() { return [P("DIRIGIR O ÔNIBUS", "DRIVE THE BUS"), P("DESCER DO ÔNIBUS", "LEAVE THE BUS")]; }
  get arte() { return "onibus"; }
  veloc(t) { return t === CALC || t === PISO || t === TERRA ? 2.35 : 1.5; }
  sai(j) { const eu = j === this.dono; super.sai(j); if (eu) for (const [a, b] of [[0, 44], [0, -40], [70, 10], [-70, 10], [50, 40], [-50, 40]]) if (J.mapa.cabe(this.x + a, this.y + b, 5, PASSA.pe)) { j.x = this.x + a; j.y = this.y + b; break; } }
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y, [q, v] = GIRO[Math.round(this.ang / (Math.PI / 8)) + 16 & 15], co = Math.abs(Math.cos(this.ang)), se = Math.abs(Math.sin(this.ang)), tr = this.dono && this.t & 4 ? 1 : 0; sombra(x, y + 2, 34 + 40 * co, 20 + 26 * se); spr("onibus", q, x, y + 20 + Math.round(26 * se) - tr, v); if (!this.dono && this.convida) J.seta(x, y - 92);
  }
}

// girosfera: rola com embalo, quica nas paredes e protege quem está dentro
class Esfera extends Utv {
  constructor(x, y, o) { super(x, y, Object.assign({ r: 11, porta: 34, corpo: [20, 14], ronco: "rola", rola: 0 }, o || {})); }
  get textos() { return this.presa ? [P("SOLTAR A GIROSFERA DA LAMA", "PULL THE GYROSPHERE OUT"), ""] : [P("ENTRAR NA GIROSFERA", "GET IN THE GYROSPHERE"), P("SAIR DA GIROSFERA", "LEAVE THE GYROSPHERE")]; }
  get arte() { return "esfera"; }
  veloc(t) { return t === RASO || t === LAMA ? 1.7 : t === GRAMA || t === CAPIM ? 2.9 : 3.2; }
  acaoPara(j) { if (this.presa && !j.veic && !j.monta && dist(this, j) < 36) return { txt: this.textos[0], x: this.x, y: this.y, tempo: 60, faz: () => { this.presa = 0; this.entra(j); J.fx(12, this.x, this.y, { vida: 16, esc: .8 }); } }; return this.guardada ? null : super.acaoPara(j); }
  dirige(j, k, ap) {
    j.x = this.x; j.y = this.y; j.dx = this.vx; j.dy = this.vy; if (j !== this.dono) return; let mx = k.dir - k.esq, my = k.baixo - k.cima; if (mx && my) { mx *= .7071; my *= .7071; } const v = this.veloc(J.mapa.t(this.x, this.y)) * (k.corre ? 1.22 : 1); this.vx += (mx * v - this.vx) * (mx || my ? .034 : .02); this.vy += (my * v - this.vy) * (mx || my ? .034 : .02); if (Math.hypot(this.vx, this.vy) > .2) this.ang = Math.atan2(this.vy, this.vx); if (mx || my) j.dir = dir8(mx, my);
  }
  bater(d, ang) { if (this.t - (this.ultB || -99) < 40) return false; this.ultB = this.t; if (ang != null) { this.vx = Math.cos(ang) * 4; this.vy = Math.sin(ang) * 3.4; } J.trem(4); Som.fx("caixa"); return true; } // o vidro aguenta
  desenhar(cam) {
    const x = this.x - cam.x, y = this.y - cam.y, v = Math.hypot(this.vx, this.vy); this.rola += v * .3; sombra(x, y, 17, 7); if (this.presa) { spr("esfera_obj", 2, x, y + 8); if (this.convida) J.seta(x, y - 44); return; } const a = this.ang, lado = Math.abs(Math.cos(a)) > .5, q = lado ? 0 : Math.sin(a) > 0 ? 4 : 8, pula = v > .4 && (this.rola | 0) % 3 === 0 ? 1 : 0;
    if (this.dono) spr("esfera", q + Math.max(0, RANGERS.indexOf(this.dono.quem)), x, y + 7 - pula, lado && Math.cos(a) < 0); else spr("esfera_obj", lado ? 0 : 1, x, y + 7 - pula, lado && Math.cos(a) < 0);
    if (v > .3 && this.dono) { const c = V.c; c.strokeStyle = "rgba(255,255,255,.35)"; c.beginPath(); const f = this.rola * .3 % 6.28; c.ellipse(Math.round(x), Math.round(y - 14), 19, Math.abs(Math.cos(f)) * 19 + 1, lado ? 1.57 : 0, 0, 7); c.stroke(); } if (!this.dono && this.convida && !this.guardada) J.seta(x, y - 44);
  }
}
