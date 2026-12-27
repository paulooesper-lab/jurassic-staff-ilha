// Luz e tempo: um mapa de luz multiplica o cenário (pôr do sol, noite, caverna) e as lâmpadas abrem clareiras em degraus, como num console de 16 bits
"use strict";
const Luz = {
  cache: {}, tela: null,
  // foco de luz em faixas pontilhadas; a cor diz quanto cada canal clareia
  foco(r, cor) {
    r = Math.max(8, Math.round(r / 8) * 8); const id = r + cor; let k = this.cache[id]; if (k) return k; const [cv, x] = novaTela(r * 2, r * 2), im = x.createImageData(r * 2, r * 2), d = im.data, p = [1, 3, 5].map(i => parseInt(cor.substr(i, 2), 16));
    for (let b = 0; b < r * 2; b++) for (let a = 0; a < r * 2; a++) { let v = 1 - Math.hypot(a - r + .5, (b - r + .5)) / r; if (v <= 0) continue; v = Math.min(1, v * 1.35); const n = v * 6, f = Math.floor(n) + ((n % 1) * 16 > BAY[(a & 3) + (b & 3) * 4] ? 1 : 0), u = Math.min(1, f / 6), q = (b * r * 2 + a) * 4; d[q] = p[0] * u; d[q + 1] = p[1] * u; d[q + 2] = p[2] * u; d[q + 3] = 255; }
    x.putImageData(im, 0, 0); return this.cache[id] = cv;
  },
  // ambiente: cor que multiplica tudo. J.focos: luzes paradas do setor; o resto entra pelo método luz() de cada coisa
  aplicar(cam, amb, focos) {
    if (!amb) return; if (!this.tela || this.tela[0].width !== V.W) this.tela = novaTela(V.W, V.H); const [cv, x] = this.tela, c = V.c; x.globalCompositeOperation = "source-over"; x.fillStyle = amb; x.fillRect(0, 0, V.W, V.H); x.globalCompositeOperation = "lighter";
    const põe = (px, py, r, cor) => { const a = px - cam.x, b = py - cam.y; if (a < -r || b < -r || a > V.W + r || b > V.H + r) return; const f = this.foco(r, cor); x.drawImage(f, Math.round(a - f.width / 2), Math.round(b - f.height / 2)); };
    for (const l of focos || []) if (l.on !== false) põe(l.x, l.y, l.r + (l.treme ? Math.round(Math.sin(J.t * .2 + l.x) * 1.2) * 8 : 0), l.cor);
    c.globalCompositeOperation = "multiply"; c.drawImage(cv, 0, 0); c.globalCompositeOperation = "source-over";
  },
  // coisas que brilham por cima da escuridão
  brilho(px, py, r, cor, alfa = .5) { const c = V.c, f = this.foco(r, cor); c.globalCompositeOperation = "lighter"; c.globalAlpha = alfa; c.drawImage(f, Math.round(px - f.width / 2), Math.round(py - f.height / 2)); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
};

// chuva vista de cima: riscos na frente e pingos que abrem no chão. Raio aqui é só som e um brilho leve nas poças
const Chuva = {
  g: null, p: [], prox: 200,
  passo(forca = 1) { if (!this.g) this.g = Array.from({ length: 110 }, () => ({ x: Math.random() * 520, y: Math.random() * 260, v: sorte(7, 10) })); this.n = Math.min(110, Math.round(110 * forca)); if (--this.prox <= 0) { this.prox = sorte(420, 900) | 0; Som.fx("trovao"); } for (let i = 0; i < 3 * forca; i++) this.p.push({ x: J.cam.x + Math.random() * V.W, y: J.cam.y + Math.random() * V.H, t: 0 }); for (const q of this.p) q.t++; this.p = this.p.filter(q => q.t < 14); for (const q of this.g) { q.y += q.v; q.x -= q.v * .26; if (q.y > V.H) { q.y = -14; q.x = Math.random() * 560; } } },
  desenhar(cam) { const c = V.c; c.strokeStyle = "rgba(190,214,255,.5)"; for (const q of this.p) { const r = 1 + q.t * .28; c.beginPath(); c.ellipse(Math.round(q.x - cam.x), Math.round(q.y - cam.y), r, r * .45, 0, 0, 7); c.stroke(); } if (!this.g) return; c.fillStyle = "rgba(170,200,250,.55)"; for (let i = 0; i < this.n; i++) { const q = this.g[i], x = q.x | 0, y = q.y | 0; c.fillRect(x, y, 1, 4); c.fillRect(x - 1, y + 4, 1, 4); } }
};
