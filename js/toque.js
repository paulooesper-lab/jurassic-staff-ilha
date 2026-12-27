// Controle na tela para celular: direcional à esquerda; à direita B (atira) grande, A (ação), C (corre) e D (arma)
"use strict";
const Toque = (() => {
  const el = id => document.getElementById(id), dedos = new Map(); let dir, letras = {}; const NOME = { a: "acao", b: "tiro", c: "corre", d: "arma" };
  const liga = k => { if (!Ctl.toque[k]) Ctl.toque[k] = 1; }, zera = (...ks) => ks.forEach(k => { Ctl.toque[k] = 0; });
  function direcional(x, y) { // 8 direções iguais, com zona morta no meio
    const r = dir.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy); zera("esq", "dir", "cima", "baixo"); let n = ""; if (d > r.width * .11) { const q = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8; if (q === 7 || q <= 1) { liga("dir"); n += "d"; } if (q >= 3 && q <= 5) { liga("esq"); n += "e"; } if (q >= 5) { liga("cima"); n += "c"; } if (q >= 1 && q <= 3) { liga("baixo"); n += "b"; } }
    if (dir.dataset.v !== n) { dir.dataset.v = n; if (n && OPC.vibrar && navigator.vibrate) try { navigator.vibrate(4); } catch (e) {} }
  }
  function botaoEm(x, y) { let m = null, md = 1e9; for (const k in letras) { const r = letras[k].getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / r.width; if (d < .72 && d < md) { md = d; m = k; } } return m; }
  function atualiza() { const on = { a: 0, b: 0, c: 0, d: 0 }; for (const d of dedos.values()) if (d.z === "b" && d.k) on[d.k] = 1; for (const k in on) { Ctl.toque[NOME[k]] = on[k]; letras[k].classList.toggle("on", !!on[k]); } }
  const vib = () => { if (OPC.vibrar && navigator.vibrate) try { navigator.vibrate(8); } catch (e) {} };
  function desce(e) { Ctl.ultimo = "toque"; Som.iniciar(); const z = e.currentTarget.dataset.zona; e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} const d = { z }; dedos.set(e.pointerId, d); if (z === "d") direcional(e.clientX, e.clientY); else if (z === "b") { d.k = botaoEm(e.clientX, e.clientY); if (d.k) vib(); atualiza(); } else { liga(z); vib(); } }
  function mexe(e) { const d = dedos.get(e.pointerId); if (!d) return; e.preventDefault(); if (d.z === "d") direcional(e.clientX, e.clientY); else if (d.z === "b") { const k = botaoEm(e.clientX, e.clientY); if (k && d.k !== k) { d.k = k; vib(); atualiza(); } } }
  function sobe(e) { const d = dedos.get(e.pointerId); if (!d) return; dedos.delete(e.pointerId); if (d.z === "d") { zera("esq", "dir", "cima", "baixo"); dir.dataset.v = ""; } else if (d.z === "b") atualiza(); else Ctl.toque[d.z] = 0; }
  function rotulos() { const en = OPC.idioma === "en", s = J.quem === "raptor" && J.ativo ? { bA: en ? "LEAP" : "SALTA", bB: en ? "BITE" : "MORDE", bC: en ? "RUN" : "CORRE", bD: en ? "ROAR" : "RUGE" } : { bA: en ? "ACTION" : "AÇÃO", bB: en ? "SHOOT" : "ATIRA", bC: en ? "RUN" : "CORRE", bD: en ? "GEAR" : "ARMA" }; for (const k in s) el(k).dataset.n = s[k]; el("mapaB").textContent = en ? "MAP" : "MAPA"; el("supB").textContent = J.quem === "raptor" && J.ativo ? en ? "SNIFF" : "FARO" : "SUP"; el("start").textContent = en ? "PAUSE" : "PAUSA"; }
  function tamanho() { document.body.dataset.botao = OPC.botao; rotulos(); ajustar(); }
  function iniciar() {
    dir = el("dir"); letras = { a: el("bA"), b: el("bB"), c: el("bC"), d: el("bD") }; for (const z of document.querySelectorAll("[data-zona]")) { z.addEventListener("pointerdown", desce); z.addEventListener("pointermove", mexe); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) z.addEventListener(n, sobe); }
    document.addEventListener("contextmenu", e => e.preventDefault()); document.addEventListener("gesturestart", e => e.preventDefault()); document.addEventListener("touchmove", e => e.preventDefault(), { passive: false }); let ult = 0; document.addEventListener("touchend", e => { const n = Date.now(); if (n - ult < 320) e.preventDefault(); ult = n; }, { passive: false });
    addEventListener("blur", () => { dedos.clear(); atualiza(); }); window.aoOpcao = tamanho; window.aoTrocarTela = t => { document.body.dataset.tela = t; rotulos(); }; tamanho();
    const tc = el("cheia"), f = document.documentElement.requestFullscreen; if (!f || matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches) tc.hidden = true; else tc.addEventListener("click", () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen({ navigationUI: "hide" }).then(() => { try { screen.orientation.lock("landscape").catch(() => {}); } catch (e) {} }).catch(() => { tc.hidden = true; }); });
  }
  return { iniciar };
})();
