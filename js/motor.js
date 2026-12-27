// Motor: tela, letras, sprites, controles para 1 ou 2 jogadores
"use strict";
const V = { W: 426, H: 240, cv: null, c: null, escala: 1 };
const IM = {}; // imagens carregadas
const lim = (v, a, b) => v < a ? a : v > b ? b : v, sorte = (a, b) => a + Math.random() * (b - a), escolha = a => a[Math.random() * a.length | 0], aprox = (v, a, p) => v < a ? Math.min(a, v + p) : Math.max(a, v - p), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const novaTela = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; };
// sorteio com semente: o mapa sai sempre igual
const semente = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- carregar
function carregar(nome, src, vez = 0) { return new Promise(r => { const i = new Image(); i.onload = () => { IM[nome] = i; r(true); }; i.onerror = () => { if (vez < 3) return setTimeout(() => carregar(nome, src, vez + 1).then(r), 250 + vez * 400); console.warn("sem arte:", src); r(false); }; i.src = src; }); }
async function carregarTudo(prog) {
  const L = [], s = window.ARTE;
  for (const n in s.spr) L.push([n, n.startsWith("obj_") ? `img/cen/${n}.png` : `img/spr/${n}.png`]);
  for (const n in s.chao) L.push(["chao_" + n, `img/cen/chao_${n}.png`]);
  for (const n in s.cen) L.push([n, /^(fundo|meio|raio)/.test(n) ? `img/cen/${n}.png` : `img/tela/${n}.png`]);
  let f = 0; await Promise.all(L.map(([n, a]) => carregar(n, a + "?v=" + (window.VERSAO || 1)).then(() => { f++; prog && prog(f / L.length); })));
}

// ---------------------------------------------------------------- letras 5x7 (maiúsculas + acentos)
const Letra = (() => {
  const F = "0000000000|00005F0000|0007000700|147F147F14|242A7F2A12|2313086462|3649562050|0008070300|001C224100|0041221C00|2A1C7F1C2A|08083E0808|0080703000|0808080808|0000606000|2010080402|3E5149453E|00427F4000|7249494946|2141494D33|1814127F10|2745454539|3C4A494931|4121110907|3649494936|464949291E|0000140000|0040340000|0008142241|1414141414|0041221408|0201590906|3E415D594E|7C1211127C|7F49494936|3E41414122|7F4141413E|7F49494941|7F09090901|3E41415173|7F0808087F|00417F4100|2040413F01|7F08142241|7F40404040|7F021C027F|7F0408107F|3E4141413E|7F09090906|3E4151215E|7F09192946|2649494932|03017F0103|3F4040403F|1F2040201F|3F4038403F|6314081463|0304780403|6159494D43".split("|");
  const AC = { "\u0301": [[3, -2], [2, -1]], "\u0300": [[1, -2], [2, -1]], "\u0302": [[2, -2], [1, -1], [3, -1]], "\u0303": [[1, -1], [2, -2], [3, -1], [4, -2]], "\u0327": [[2, 7], [3, 8]] };
  const cache = new Map();
  const COR = { branco: ["#ffffff", "#acacce"], ouro: ["#ffeea8", "#ffac34", "#ce7400"], azul: ["#cef0ff", "#74ace8"], verm: ["#ffce90", "#ff5734", "#ac1f1f"], verde: ["#eaffac", "#74ce57", "#349034"], cinza: ["#90909c", "#74747f"], preto: ["#000", "#000"] };
  function fazer(s, cor, grosso) {
    const cs = [...s.toUpperCase().normalize("NFD")], pt = []; let x = 1, base = 1; const av = grosso ? 8 : 6;
    for (const ch of cs) {
      if (AC[ch]) { for (const [a, b] of AC[ch]) { pt.push([base + a, b]); if (grosso) pt.push([base + a + 1, b]); } continue; }
      if (ch.charCodeAt(0) >= 0x300 && ch.charCodeAt(0) < 0x370) continue;
      const g = F[ch.charCodeAt(0) - 32]; base = x; if (g) for (let i = 0; i < 5; i++) { const b = parseInt(g.substr(i * 2, 2), 16); for (let y = 0; y < 8; y++) if (b >> y & 1) { pt.push([x + i, y]); if (grosso) pt.push([x + i + 1, y]); } } x += av;
    }
    const [c, k] = novaTela(x + 1, 13), C = COR[cor] || COR.branco; k.fillStyle = "#000010";
    for (const [a, b] of pt) k.fillRect(a - 1, b + 2, 3, 3);
    for (const [a, b] of pt) { k.fillStyle = C[lim(Math.floor((b + 1) / 8 * C.length), 0, C.length - 1)]; k.fillRect(a, b + 3, 1, 1); }
    return c;
  }
  return {
    larg: (s, g) => [...s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")].length * (g ? 8 : 6) + 2,
    pôr(s, x, y, cor, g, alinha) { s = String(s); const id = s + "|" + cor + "|" + (g ? 1 : 0); let c = cache.get(id); if (!c) { if (cache.size > 500) cache.clear(); c = fazer(s, cor || "branco", g); cache.set(id, c); } if (alinha === "c") x -= c.width / 2; else if (alinha === "d") x -= c.width; V.c.drawImage(c, Math.round(x), Math.round(y) - 3); return c.width; },
    quebra(s, n) { const r = []; let l = ""; for (const p of s.split(" ")) { if ((l + " " + p).trim().length > n) { r.push(l); l = p; } else l = (l + " " + p).trim(); } if (l) r.push(l); return r; }
  };
})();
const txt = (s, x, y, cor, g, a) => Letra.pôr(T_(s), x, y, cor, g, a);

// ---------------------------------------------------------------- sprites
const tintas = {};
// imagem inteira refeita: "cor" pinta tudo; "*cor" multiplica (noite, pôr do sol); "~cor" filtro de água
function tinta(nome, cor) {
  const id = nome + "|" + cor; if (tintas[id]) return tintas[id]; const i = IM[nome]; if (!i) return null; const [c, x] = novaTela(i.width, i.height); x.drawImage(i, 0, 0);
  if (cor[0] === "*") { x.globalCompositeOperation = "multiply"; x.fillStyle = cor.slice(1); x.fillRect(0, 0, i.width, i.height); x.globalCompositeOperation = "destination-in"; x.drawImage(i, 0, 0); }
  else { x.globalCompositeOperation = cor[0] === "~" ? "source-atop" : "source-in"; x.fillStyle = cor[0] === "~" ? cor.slice(1) : cor; x.fillRect(0, 0, i.width, i.height); }
  return tintas[id] = c;
}
const arte = n => V.tom ? tinta(n, "*" + V.tom) : IM[n];
// x,y = pés. o: {tinta, alfa, giro, esc, corta (pixels de baixo que somem), topo}
function spr(nome, q, x, y, vira, o) {
  const A = window.ARTE.spr[nome]; if (!A || !A[q]) return; const f = A[q], im = V.tinta ? tinta(nome, V.tinta) : o && o.tinta ? tinta(nome, o.tinta) : arte(nome); if (!im) return;
  const c = V.c; x = Math.round(x); y = Math.round(y); const h = f[3] - (o && o.corta || 0), oy = o && o.topo ? 0 : f[5]; if (h <= 0) return;
  if (!vira && !(o && (o.giro || o.alfa != null || o.esc))) { c.drawImage(im, f[0], f[1], f[2], h, x - f[4], y - oy, f[2], h); return; }
  c.save(); if (o && o.alfa != null) c.globalAlpha = o.alfa; c.translate(x, y);
  if (o && o.giro) { c.translate(0, -f[3] / 2); c.rotate(o.giro); c.translate(0, f[3] / 2); } if (o && o.esc) c.scale(o.esc, o.esc); if (vira) c.scale(-1, 1);
  c.drawImage(im, f[0], f[1], f[2], h, -f[4], -oy, f[2], h); c.restore();
}
const tam = (nome, q) => { const f = window.ARTE.spr[nome] && window.ARTE.spr[nome][q]; return f ? [f[2], f[3]] : [16, 16]; };
function sombra(x, y, rx, ry) { const c = V.c; c.fillStyle = "rgba(4,10,16,.36)"; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, 7); c.fill(); }
function caixa(x, y, w, h, cor, borda) { const c = V.c; c.fillStyle = cor || "#000820"; c.fillRect(x, y, w, h); c.fillStyle = borda || "#ce9034"; c.fillRect(x, y, w, 1); c.fillRect(x, y + h - 1, w, 1); c.fillRect(x, y, 1, h); c.fillRect(x + w - 1, y, 1, h); }
const XADREZ = {}, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function xadrez(n, cor) { const id = n + cor; if (XADREZ[id]) return XADREZ[id]; const [c, x] = novaTela(4, 4); x.fillStyle = cor; for (let i = 0; i < 16; i++) if (BAY[i] < n) x.fillRect(i % 4, i >> 2, 1, 1); return XADREZ[id] = V.c.createPattern(c, "repeat"); }
const HALOS = {}; function halo(x, y, r, cor) { const id = r + (cor || ""); let h = HALOS[id]; if (!h) { const [c, k] = novaTela(r * 2, r * 2); k.fillStyle = cor || "#ffee90"; for (let b = 0; b < r * 2; b++) for (let a = 0; a < r * 2; a++) { const d = 1 - Math.hypot(a - r, b - r) / r; if (d > 0 && BAY[(a & 3) + (b & 3) * 4] < d * d * 13) k.fillRect(a, b, 1, 1); } h = HALOS[id] = c; } V.c.drawImage(h, Math.round(x - r), Math.round(y - r)); }

// ---------------------------------------------------------------- direções: 0 leste, 1 sudeste, 2 sul... no sentido do relógio
const DIR = [[1, 0], [.707, .707], [0, 1], [-.707, .707], [-1, 0], [-.707, -.707], [0, -1], [.707, -.707]];
const dir8 = (dx, dy) => ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
const dirBicho = (dx, dy) => Math.abs(dx) * 1.15 >= Math.abs(dy) ? (dx >= 0 ? 0 : 4) : dy > 0 ? 2 : 6; // bichos têm 4 vistas

// ---------------------------------------------------------------- controles
const T1 = { KeyA: "esq", KeyD: "dir", KeyW: "cima", KeyS: "baixo", KeyJ: "tiro", KeyE: "acao", KeyK: "acao", KeyQ: "arma", KeyL: "arma", ShiftLeft: "corre", Space: "acao" };
const TSOLO = { ArrowLeft: "esq", ArrowRight: "dir", ArrowUp: "cima", ArrowDown: "baixo", KeyX: "tiro", KeyC: "acao", KeyZ: "arma", ShiftRight: "corre" };
const T2 = { ArrowLeft: "esq", ArrowRight: "dir", ArrowUp: "cima", ArrowDown: "baixo", Period: "tiro", Numpad1: "tiro", Numpad0: "tiro", Slash: "acao", IntlRo: "acao", Numpad2: "acao", Comma: "arma", Numpad3: "arma", ShiftRight: "corre", NumpadDecimal: "corre", ControlRight: "corre" };
const TSIS = { Enter: "st", Escape: "st", KeyP: "st", KeyM: "mapa", Tab: "mapa", KeyR: "supr", Digit1: "n1", Digit2: "n2", Digit3: "n3", Digit4: "n4", Digit5: "n5", Digit6: "n6", Digit7: "n7" };
const zeroCtl = () => ({ esq: 0, dir: 0, cima: 0, baixo: 0, tiro: 0, acao: 0, arma: 0, corre: 0 });
const Ctl = {
  k: [zeroCtl(), zeroCtl()], ap: [{}, {}], sis: {}, sAnt: {}, m: {}, mAnt: {}, tec: {}, toque: {}, pulso: {}, robo: [null, null], ultimo: "tec", dois: false,
  mouse: { x: 0, y: 0, visto: 0, esq: 0, dir: 0, pe: 0, pd: 0, roda: 0 },
  iniciar() {
    addEventListener("keydown", e => { if (e.ctrlKey && e.code !== "ControlRight" || e.metaKey || e.altKey) return; if (!(e.code in T1 || e.code in TSOLO || e.code in T2 || e.code in TSIS)) return; this.tec[e.code] = 1; if (!e.repeat) this.pulso[e.code] = 1; this.ultimo = "tec"; e.preventDefault(); Som.iniciar(); });
    addEventListener("keyup", e => { delete this.tec[e.code]; }); addEventListener("blur", () => { this.tec = {}; this.toque = {}; });
  },
  ler() {
    const n = [zeroCtl(), zeroCtl()], s = { st: 0, mapa: 0, supr: 0, n1: 0, n2: 0, n3: 0, n4: 0, n5: 0, n6: 0, n7: 0 }, M = this.mouse, ts = new Set([...Object.keys(this.tec), ...Object.keys(this.pulso)]); this.pulso = {};
    for (const t of ts) { if (T1[t]) n[0][T1[t]] = 1; if (TSIS[t]) s[TSIS[t]] = 1; if (this.dois) { if (T2[t]) n[1][T2[t]] = 1; } else if (TSOLO[t]) n[0][TSOLO[t]] = 1; }
    for (const t in this.toque) if (this.toque[t]) { if (t in s) s[t] = 1; else n[0][t] = 1; }
    let ps = []; if (!this.semPad) try { ps = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected) : []; } catch (e) { this.semPad = 1; }
    ps.slice(0, 2).forEach((g, i) => { const w = this.dois && ps.length === 1 ? 1 : this.dois ? i : 0, q = n[w], b = k => g.buttons[k] && g.buttons[k].pressed, x = g.axes[0] || 0, y = g.axes[1] || 0; if (b(14) || x < -.4) q.esq = 1; if (b(15) || x > .4) q.dir = 1; if (b(12) || y < -.4) q.cima = 1; if (b(13) || y > .4) q.baixo = 1; if (b(2) || b(7)) q.tiro = 1; if (b(0)) q.acao = 1; if (b(3) || b(5)) q.arma = 1; if (b(1) || b(6)) q.corre = 1; if (b(9)) s.st = 1; if (b(8)) s.mapa = 1; if (b(4)) s.supr = 1; });
    n[0].mouse = 0; if (M.visto > 0) M.visto--; if (J.ativo && (M.esq || M.pe)) { n[0].tiro = 1; n[0].mouse = 1; } if (J.ativo && (M.dir || M.pd)) n[0].arma = 1; M.pe = M.pd = 0;
    for (const i of [0, 1]) { if (this.robo[i]) Object.assign(n[i], this.robo[i]); if (n[i].esq && n[i].dir) n[i].esq = n[i].dir = 0; if (n[i].cima && n[i].baixo) n[i].cima = n[i].baixo = 0; for (const t in n[i]) this.ap[i][t] = n[i][t] && !this.k[i][t] ? 1 : 0; }
    for (const t in s) { const v = s[t] && !this.sAnt[t] ? 1 : 0; this.sAnt[t] = s[t]; this.sis[t] = v; }
    // menus: qualquer um dos dois manda
    const u = { esq: 0, dir: 0, cima: 0, baixo: 0, ok: 0, volta: 0 }; for (const i of [0, 1]) { for (const t of ["esq", "dir", "cima", "baixo"]) if (n[i][t]) u[t] = 1; if (n[i].tiro && !n[i].mouse || n[i].acao) u.ok = 1; if (n[i].arma && !M.dir) u.volta = 1; }
    if (ts.has("Enter")) u.ok = 1; if (ts.has("Escape")) u.volta = 1; if (this.sis.st && !ts.has("Enter") && !ts.has("Escape") && !ts.has("KeyP")) u.ok = 1; for (const t in u) { this.m[t] = u[t] && !this.mAnt[t] ? 1 : 0; this.mAnt[t] = u[t]; }
    this.k = n; return n;
  },
  ligarMouse(cv, jogando) {
    const M = this.mouse, onde = e => { const r = cv.getBoundingClientRect(); M.x = (e.clientX - r.left) / r.width * V.W; M.y = (e.clientY - r.top) / r.height * V.H; M.visto = 600; }; let soma = 0, ult = -999, ant = 0;
    addEventListener("pointermove", e => { if (e.pointerType !== "touch") onde(e); });
    cv.addEventListener("pointerdown", e => { if (e.pointerType === "touch" || !jogando()) return; onde(e); this.ultimo = "tec"; if (e.button === 0) M.esq = M.pe = 1; else if (e.button === 2) M.dir = M.pd = 1; });
    const solta = e => { if (!e || e.type !== "pointerup") M.esq = M.dir = 0; else if (e.button === 0) M.esq = 0; else if (e.button === 2) M.dir = 0; }; addEventListener("pointerup", solta); addEventListener("pointercancel", solta); addEventListener("blur", solta);
    cv.addEventListener("mousedown", e => { if (jogando() && e.buttons === 3) { if (e.button === 0) M.esq = M.pe = 1; else if (e.button === 2) M.dir = M.pd = 1; } }); addEventListener("mouseup", e => { if (e.button === 0) M.esq = 0; else if (e.button === 2) M.dir = 0; });
    cv.addEventListener("contextmenu", e => e.preventDefault());
    cv.addEventListener("wheel", e => { if (!jogando()) return; e.preventDefault(); const n = e.timeStamp; if (n - ult < 140) return; if (n - ant > 300) soma = 0; ant = n; soma += e.deltaMode ? e.deltaY * 40 : e.deltaY; if (Math.abs(soma) >= 50) { M.roda = Math.sign(soma); soma = 0; ult = n; } }, { passive: false });
  },
  qualquer() { return this.m.ok || this.sis.st; },
  vibra(ms) { if (OPC.vibrar && this.ultimo === "toque" && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
};

// ---------------------------------------------------------------- tela
function ajustar() {
  const cx = V.caixa, w = cx.clientWidth || innerWidth, h = cx.clientHeight || innerHeight; let W = 320;
  if (!OPC.tela) W = lim(Math.round(V.H * w / h / 2) * 2, 320, 480);
  V.W = W; V.cv.width = W; V.cv.height = V.H; V.c.imageSmoothingEnabled = false;
  let e = Math.min(w / W, h / V.H); if (!window.CELULAR && e >= 2 && Math.floor(e) / e > .93) e = Math.floor(e); V.escala = e;
  V.cv.style.width = Math.round(W * e) + "px"; V.cv.style.height = Math.round(V.H * e) + "px"; V.caixa.classList.toggle("crt", !!OPC.crt); V.caixa.style.setProperty("--px", e + "px");
}
