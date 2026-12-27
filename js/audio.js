// Som: trilha tribal (instrumentos.js + musicas.js), efeitos sintetizados e vozes dos bichos gravadas (sons_dados.js).
"use strict";
const Som = (() => {
  let ctx = null, gM, gS, ruido, atual = null, timer = 0, passo = 0, prox = 0, silencio = false;
  function chiado(quando, dur, vol, tipo, f0, f1, q, dest) {
    const s = ctx.createBufferSource(); s.buffer = ruido; s.loop = true; const fi = ctx.createBiquadFilter(), g = ctx.createGain();
    fi.type = tipo; fi.Q.value = q || 1; fi.frequency.setValueAtTime(f0, quando); fi.frequency.exponentialRampToValueAtTime(Math.max(30, f1), quando + dur);
    g.gain.setValueAtTime(vol, quando); g.gain.exponentialRampToValueAtTime(.0005, quando + dur); s.connect(fi); fi.connect(g); g.connect(dest || gS); s.start(quando, Math.random()); s.stop(quando + dur + .02);
  }
  function tom(quando, dur, vol, f0, f1, tipo, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(f0, quando); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), quando + dur);
    g.gain.setValueAtTime(vol, quando); g.gain.exponentialRampToValueAtTime(.0005, quando + dur); o.connect(g); g.connect(dest || gS); o.start(quando); o.stop(quando + dur + .02);
  }
  // ---------------------------------------------------------------- música: amostras de instrumentos.js tocadas pela partitura de musicas.js
  const bufs = {}; let mu = null, mesa = null, fila = [], previsto = [], abre = [], oper = null, ocupado = "", desde = 0;
  const guarda1 = (id, b, l) => { const a = ctx.createBuffer(1, b.length, Instr.SR); a.getChannelData(0).set(b); bufs[id] = { a, l }; };
  const chaves = m => m.usa.map(([i, k]) => [Instr.chave(i, k), i, k]);
  function operario() { // quem calcula as amostras: uma linha separada, para o jogo não engasgar no celular. Onde o navegador não deixa, volta para cá
    if (oper !== null) return oper; try { const u = URL.createObjectURL(new Blob(["const I=(" + fazInstr + ")();onmessage=e=>{const a=I.pega(e.data[0],e.data[1]);I.larga(a.id);postMessage([a.id,a.b,a.laco],[a.b.buffer])}"], { type: "text/javascript" })); oper = new Worker(u); oper.onmessage = e => { guarda1(...e.data); ocupado = ""; pede(); }; oper.onerror = () => { oper = false; ocupado = ""; }; } catch (e) { oper = false; } return oper;
  }
  function pede() { // primeiro o que a música de agora precisa, na ordem em que vai tocar; depois o que vem a seguir
    if (!ctx) return; if (ocupado) { if (Date.now() - desde < 6000) return; if (oper) oper.terminate(); oper = false; ocupado = ""; }
    const t = Date.now(); for (;;) { while (fila.length && bufs[fila[0][0]]) fila.shift(); while (previsto.length && bufs[previsto[0][0]]) previsto.shift(); const q = fila[0] || previsto[0]; if (!q) return; if (operario()) { ocupado = q[0]; desde = t; oper.postMessage([q[1], q[2]]); return; } const a = Instr.pega(q[1], q[2]); guarda1(q[0], a.b, a.laco); Instr.larga(q[0]); if (Date.now() - t > 12) return; }
  }
  function novaMesa(m) { // volume da música, lados e eco: cada música tem a sua, e a anterior some aos poucos
    const g = ctx.createGain(), d = ctx.createDelay(2), f = ctx.createGain(), w = ctx.createGain(), so = ctx.createBiquadFilter(); g.gain.value = m.ganho; d.delayTime.value = Math.min(1.9, m.eco[0] * m.dt); f.gain.value = m.eco[1]; w.gain.value = m.eco[2]; so.type = "lowpass"; so.frequency.value = 3200; const eg = ctx.createBiquadFilter(), ea = ctx.createBiquadFilter(); eg.type = "lowshelf"; eg.frequency.value = 150; eg.gain.value = -4; ea.type = "highshelf"; ea.frequency.value = 1500; ea.gain.value = 6; g.connect(eg); eg.connect(ea); ea.connect(gM); g.connect(so); // menos grave e mais brilho: aparece também no alto-falante do celular
     so.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(gM); return { g, w, lados: {} };
  }
  function calar(m) { if (!m) return; const t = ctx.currentTime; for (const n of [m.g, m.w]) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0, t, .07); } setTimeout(() => { m.g.disconnect(); m.w.disconnect(); }, 900); }
  function comecar(n) { // troca a música: começa assim que os dois primeiros compassos estão prontos, e o resto vai chegando enquanto toca
    mu = Trilha.monta(n); if (!ctx) return; calar(mesa); mesa = null; if (!mu) return; fila = chaves(mu); const usa = new Set([...fila, ...previsto].map(q => q[0])); if (Object.keys(bufs).length > 220) for (const id in bufs) if (!usa.has(id)) delete bufs[id];
    abre = []; for (let p = 0; p < 32 && p < mu.tam; p++) for (const [i, m] of mu.passos[p] || []) abre.push(Instr.chave(i, m)); passo = 0; prox = 0; mesa = novaMesa(mu); pede();
  }
  function bater([i, m, d, v, pan], q) {
    const am = bufs[Instr.chave(i, m)]; if (!am) return; const s = ctx.createBufferSource(), g = ctx.createGain(), a = Instr.info(i, m); s.buffer = am.a; s.playbackRate.value = a.vel; g.gain.value = v * a.v; let l = mesa.lados[pan]; if (!l) { if (ctx.createStereoPanner) { l = ctx.createStereoPanner(); l.pan.value = pan; l.connect(mesa.g); } else l = mesa.g; mesa.lados[pan] = l; } s.connect(g); g.connect(l); s.start(q);
    if (a.segura) { const f = q + d * mu.dt * .96; if (am.l) { s.loop = true; s.loopStart = am.l[0] / Instr.SR; s.loopEnd = am.l[1] / Instr.SR; } g.gain.setValueAtTime(v * a.v, f); g.gain.setTargetAtTime(0, f, .035); s.stop(f + .25); }
  }
  // perigo por perto: uma segunda roda de tambores entra por cima da trilha, no mesmo compasso, e sai devagar quando passa
  let tens = 0, tensAlvo = 0; const GRAVE = [1, 0, 0, .7, 0, 0, .9, 0, 1, 0, .5, .7, 0, .6, .9, 0], AGUDO = [0, 0, .5, 0, .8, .3, 0, .5, 0, .5, .8, 0, .7, 0, .5, .8];
  function tambores(q, p) { tens += (tensAlvo - tens) * (tensAlvo > tens ? .2 : .03); if (tens < .05) return; const g = GRAVE[p] * tens, a = AGUDO[p] * tens; if (g) { tom(q, .24, .85 * g, 118, 46, "sine", gM); chiado(q, .05, .3 * g, "lowpass", 900, 200, 1, gM); } if (a) { tom(q, .09, .34 * a, 330, 190, "triangle", gM); chiado(q, .035, .22 * a, "bandpass", 2400, 1200, 1.4, gM); } }
  function agenda() {
    if (!ctx) return; pede(); if (!mu || !mesa) return; if (abre.length) { if (abre.some(id => !bufs[id])) return; abre = []; }
    if (prox < ctx.currentTime - .5) prox = ctx.currentTime + .06;
    while (prox < ctx.currentTime + .18) { if (passo >= mu.tam) { if (mu.uma) { mu = null; return; } passo = mu.volta; } const l = mu.passos[passo]; if (l) for (const e of l) bater(e, prox); tambores(prox, passo & 15); prox += mu.dt; passo++; }
  }
  const urro = (q, v, f0, f1, dur) => { // rugido: ruído grave + serra modulada
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = "sawtooth"; o2.type = "square"; o2.frequency.value = 27; g2.gain.value = f0 * .35; o2.connect(g2); g2.connect(o.frequency);
    o.frequency.setValueAtTime(f0 * .8, q); o.frequency.linearRampToValueAtTime(f0, q + dur * .25); o.frequency.exponentialRampToValueAtTime(f1, q + dur); f.type = "lowpass"; f.frequency.setValueAtTime(f0 * 9, q); f.frequency.exponentialRampToValueAtTime(f1 * 5, q + dur); f.Q.value = 5;
    g.gain.setValueAtTime(.0001, q); g.gain.linearRampToValueAtTime(v, q + dur * .15); g.gain.exponentialRampToValueAtTime(.001, q + dur); o.connect(f); f.connect(g); g.connect(gS); o.start(q); o2.start(q); o.stop(q + dur + .05); o2.stop(q + dur + .05);
    chiado(q, dur, v * .8, "bandpass", f0 * 6, f1 * 5, 1.2);
  };
  const FX = {
    menu: q => tom(q, .06, .25, 660, 660, "square"), ok: q => { tom(q, .07, .25, 660, 660, "square"); tom(q + .07, .14, .25, 990, 990, "square"); }, nao: q => tom(q, .18, .28, 180, 120, "square"),
    pulo: q => tom(q, .13, .2, 210, 420, "triangle"), pouso: q => chiado(q, .07, .25, "lowpass", 700, 200, 1), dardo: q => { chiado(q, .09, .4, "highpass", 2500, 900, 1); tom(q, .06, .2, 1300, 500, "square"); },
    acerto: q => { tom(q, .09, .3, 520, 180, "square"); chiado(q, .06, .3, "bandpass", 1800, 700, 1); }, choque: q => { for (let i = 0; i < 6; i++) tom(q + i * .025, .022, .22, 1600 + Math.random() * 1400, 300, "sawtooth"); chiado(q, .16, .25, "highpass", 5000, 3000, 1); }, carga: q => tom(q, .09, .1, 300, 1200, "sawtooth"),
    lanca: q => chiado(q, .14, .25, "bandpass", 500, 1500, 2), gas: q => chiado(q, .8, .3, "bandpass", 2600, 900, .8), luz: q => { chiado(q, .5, .55, "highpass", 1200, 6000, .7); tom(q, .4, .3, 2400, 300, "square"); }, rede: q => { chiado(q, .16, .35, "bandpass", 900, 2600, 1.4); tom(q, .1, .25, 180, 420, "triangle"); },
    item: q => { tom(q, .06, .22, 880, 880, "square"); tom(q + .06, .12, .22, 1320, 1320, "square"); }, vida: q => { [523, 659, 784, 1047].forEach((f, i) => tom(q + i * .08, .12, .25, f, f, "square")); }, kit: q => { [440, 554, 659].forEach((f, i) => tom(q + i * .07, .12, .22, f, f, "triangle")); },
    dor: q => { tom(q, .2, .4, 320, 120, "sawtooth"); chiado(q, .1, .3, "bandpass", 900, 400, 1); }, morre: q => { tom(q, .8, .35, 420, 50, "sawtooth"); }, alavanca: q => { tom(q, .05, .4, 160, 90, "square"); tom(q + .09, .05, .4, 240, 200, "square"); }, porta: q => { chiado(q, .7, .35, "lowpass", 500, 160, 3); tom(q + .65, .15, .5, 90, 45, "sine"); },
    splash: q => { chiado(q, .5, .45, "bandpass", 1400, 400, .7); }, pedra: q => { chiado(q, .35, .5, "lowpass", 600, 90, 2); tom(q, .25, .5, 90, 40, "sine"); }, passo: q => { tom(q, .25, .75, 70, 30, "sine"); chiado(q, .15, .3, "lowpass", 260, 80, 1); }, trovao: q => { chiado(q, 1.6, .55, "lowpass", 420, 60, 1); },
    compy: q => { tom(q, .05, .16, 1900, 2700, "square"); tom(q + .07, .06, .16, 2300, 1700, "square"); }, raptor: q => { urro(q, .3, 520, 210, .45); }, raptor2: q => { tom(q, .3, .16, 900, 1500, "sawtooth"); chiado(q, .3, .2, "bandpass", 2600, 3600, 2); }, trex: q => { urro(q, .62, 185, 62, 1.5); }, hibrido: q => { urro(q, .5, 330, 80, 1.2); tom(q, .8, .12, 1100, 420, "sawtooth"); },
    ptera: q => tom(q, .35, .2, 1500, 800, "sawtooth"), paqui: q => urro(q, .25, 260, 140, .35), trike: q => urro(q, .35, 150, 80, .7), glow: q => { tom(q, .9, .22, 240, 330, "triangle"); tom(q + .1, .9, .12, 480, 660, "sine"); }, inseto: q => { for (let i = 0; i < 5; i++) tom(q + i * .03, .025, .08, 210, 190, "sawtooth"); }, terizino: q => urro(q, .35, 420, 130, .7),
    guarda: q => { tom(q, .12, .25, 240, 330, "square"); }, morde: q => { chiado(q, .06, .5, "bandpass", 1200, 400, 1); tom(q + .05, .05, .35, 200, 90, "square"); }, chute: q => { tom(q, .12, .5, 170, 60, "sine"); chiado(q, .08, .35, "bandpass", 800, 300, 1); }, comer: q => { chiado(q, .07, .4, "bandpass", 900, 500, 2); chiado(q + .1, .07, .4, "bandpass", 700, 400, 2); }, motor: q => { tom(q, .18, .1, 85, 95, "sawtooth"); }, posto: q => { tom(q, .09, .2, 1000, 1000, "square"); tom(q + .12, .09, .2, 1000, 1000, "square"); tom(q + .24, .2, .2, 1500, 1500, "square"); }, dorme: q => { tom(q, .5, .16, 400, 160, "sine"); }, caixa: q => chiado(q, .1, .22, "lowpass", 500, 300, 2), quebra: q => { chiado(q, .3, .5, "bandpass", 1600, 300, .8); }
  };
  // vozes gravadas: [volume, variação de tom, abaixa a música]. Se a gravação não carregar, toca a versão sintetizada
  const VOZ = { trex: [1, .05, 1], deino: [1, .05, 1], hibrido: [.95, .05, 1], raptor: [.75, .07], raptor2: [.6, .08], compy: [.4, .12], ptera: [.55, .08], paqui: [.8, .08], trike: [.9, .05], glow: [.65, .06], terizino: [.8, .06], dunkle: [.95, .06], dorme: [.55, .1],
    // bichos das fases novas: as mesmas gravações, mais graves ou mais agudas conforme o tamanho [.., de quem é a gravação, velocidade]
    troodon: [.6, .08, 0, "raptor", 1.38], troodon2: [.5, .08, 0, "raptor2", 1.32], cerato: [1, .05, 1, "trike", .7], amarga: [.75, .05, 0, "glow", .68], nodo: [.75, .06, 0, "paqui", .78], braq: [.9, .05, 0, "glow", .42], mosa: [1, .05, 1, "deino", .62], archelon: [.6, .05, 0, "glow", .55], dodo: [.55, .1, 0, "compy", .6], micro: [.4, .12, 0, "compy", .78], estego: [.8, .06, 0, "trike", .82], estiraco: [.95, .06, 1, "trike", 1.06], para: [.4, .1, 0, "glow", 1.05], arara: [.5, .07], tucano: [.42, .06], paquirrino: [.85, .06, 0, "paqui", .74], barionix: [.9, .06, 1, "deino", 1.22], carno: [.95, .06, 1, "terizino", .8], alberto: [.95, .05, 1, "trex", 1.24], anquilo: [.9, .06, 0, "trike", .78], dilofo: [.7, .08, 0, "raptor2", 1.12], kosmo: [.9, .06, 0, "trike", 1.18] };
  FX.deino = FX.mosa = FX.trex; FX.dunkle = FX.splash; FX.troodon = FX.raptor; FX.troodon2 = FX.raptor2; FX.cerato = FX.trike; FX.amarga = FX.braq = FX.archelon = FX.glow; FX.nodo = FX.paqui; FX.dodo = FX.micro = FX.compy; FX.estego = FX.estiraco = FX.trike; FX.para = FX.glow; FX.paquirrino = FX.paqui; FX.barionix = FX.carno = FX.alberto = FX.trex; FX.anquilo = FX.kosmo = FX.trike; FX.dilofo = FX.raptor2; FX.arara = q => { chiado(q, .45, .2, "bandpass", 2300, 1300, 4); tom(q, .45, .1, 760, 430, "sawtooth"); }; FX.tucano = q => { for (let i = 0; i < 3; i++) tom(q + i * .28, .12, .14, 360, 290, "sawtooth"); };
  FX.buzina = q => { for (const [a, d] of [[0, .13], [.18, .3]]) { tom(q + a, d, .16, 392, 388, "square"); tom(q + a, d, .14, 494, 490, "square"); } }; FX.helice = q => { for (let i = 0; i < 3; i++) { chiado(q + i * .09, .07, .3, "lowpass", 340, 120, 1.5); tom(q + i * .09, .06, .2, 78, 55, "sine"); } }; FX.radio = q => { chiado(q, .05, .12, "bandpass", 2600, 2200, 2); tom(q + .05, .05, .1, 1180, 1180, "square"); }; FX.vitoria = q => { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { const a = q + [0, .1, .2, .3, .46, .56, .66][i]; tom(a, i === 6 ? .5 : .13, .2, f, f, "square"); tom(a, i === 6 ? .5 : .13, .16, f / 2, f / 2, "triangle"); }); [0, .3, .66].forEach(a => { tom(q + a, .3, .6, 110, 45, "sine"); chiado(q + a, .1, .3, "lowpass", 900, 200, 1); }); };
  FX.rola = q => { chiado(q, .16, .16, "lowpass", 320, 220, 2); tom(q, .14, .07, 130, 150, "triangle"); }; FX.trilho = q => { chiado(q, .22, .1, "bandpass", 1400, 1200, 3); tom(q, .2, .05, 220, 224, "triangle"); }; FX.bolha = q => { for (let i = 0; i < 4; i++) tom(q + i * .045, .05, .12, 380 + Math.random() * 300, 900, "sine"); }; FX.nada = q => { chiado(q, .28, .28, "lowpass", 900, 260, 1.4); };
   const vozes = {}, tocam = {}, volM = () => silencio ? 0 : OPC.musica / 10 * .5;
  function prepara() { const S = window.SONS || {}; for (const n in S) S[n].forEach(b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); ctx.decodeAudioData(u.buffer, a => { (vozes[n] = vozes[n] || []).push(a); }, () => {}); }); for (const n in GritoAve.JEITOS) GritoAve.JEITOS[n].forEach((_, i) => { const w = GritoAve.faz(n, i, 22050), a = ctx.createBuffer(1, w.length, 22050); a.getChannelData(0).set(w); (vozes[n] = vozes[n] || []).push(a); }); }
  function voz(n, t) {
    const v = VOZ[n], l = v && vozes[v[3] || n]; if (!l || !v) return false; const a = tocam[n]; let i = Math.floor(Math.random() * l.length); if (a) { if (l.length > 1 && i === a.i) i = (i + 1) % l.length; a.g.gain.setTargetAtTime(0, t, .03); a.s.stop(t + .2); } // o mesmo bicho não fala por cima de si
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = l[i]; s.playbackRate.value = (v[4] || 1) * (1 + (Math.random() * 2 - 1) * v[1]); g.gain.value = v[0]; s.connect(g); g.connect(gS); s.start(t); const eu = tocam[n] = { s, g, i }; s.onended = () => { if (tocam[n] === eu) tocam[n] = null; };
    if (v[2]) { gM.gain.cancelScheduledValues(t); gM.gain.setTargetAtTime(volM() * .4, t, .05); gM.gain.setTargetAtTime(volM(), t + 1, .45); } return true;
  }
  const ultimo = {};
  return {
    iniciar() {
      if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination); gM = ctx.createGain(); gS = ctx.createGain(); gM.connect(comp); gS.connect(comp);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.volume(); prepara(); timer = setInterval(agenda, 40); if (atual) comecar(atual);
    },
    volume() { if (!ctx) return; gM.gain.cancelScheduledValues(ctx.currentTime); gM.gain.value = volM(); gS.gain.value = OPC.som / 10 * .75; },
    musica(n) { if (atual === n) return; if (!Trilha.dados[n]) { console.warn("sem música:", n); return; } atual = n; comecar(n); },
    prever(l) { previsto = l.flatMap(n => Trilha.dados[n] ? chaves(Trilha.monta(n)) : []); }, // já deixa pronto o que a próxima fase vai tocar
    jingle(n) { atual = null; comecar("v_" + n); },
    fx(n, espera) { if (!ctx || !FX[n] || OPC.som === 0) return; const t = ctx.currentTime; if (ultimo[n] && t - ultimo[n] < (espera || .05)) return; ultimo[n] = t; try { if (!voz(n, t)) FX[n](t); } catch (e) {} },
    tensao(v) { tensAlvo = v; },
    pausar(v) { silencio = v; this.volume(); if (ctx) (v && document.hidden) ? ctx.suspend() : ctx.resume(); },
    tocando: () => atual, estado: () => ({ musica: mu && mu.nome, passo, prontas: Object.keys(bufs).length, fila: fila.length, previsto: previsto.length, separado: !!oper, audio: ctx && ctx.state }), lista: () => ({ musicas: Trilha.lista, fx: Object.keys(FX), vozes: Object.keys(vozes).map(n => n + vozes[n].length) })
  };
})();
