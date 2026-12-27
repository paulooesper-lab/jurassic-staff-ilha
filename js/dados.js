// JURASSIC STAFF: ILHA SEM CERCAS — textos (PT/EN), personagens, equipamento, setores e senhas
"use strict";
const P = (pt, en) => ({ pt, en });
const guarda = {
  ler(k, d) { try { const v = localStorage.getItem("jsi_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  pôr(k, v) { try { localStorage.setItem("jsi_" + k, JSON.stringify(v)); } catch (e) {} }
};
const OPC = Object.assign({ idioma: (typeof navigator !== "undefined" && !/^pt/i.test(navigator.language || "pt")) ? "en" : "pt", dif: 1, musica: 7, som: 8, tela: 0, crt: 0, vibrar: 1, botao: 1 }, guarda.ler("opc", {}));
const T_ = o => (o == null ? "" : typeof o === "string" ? o : o[OPC.idioma] || o.pt);

const TX = {
  aperte: P("APERTE ENTER", "PRESS ENTER"), toque: P("TOQUE PARA COMEÇAR", "TAP TO START"),
  iniciar: P("JOGO NOVO", "NEW GAME"), continuar: P("CONTINUAR", "CONTINUE"), opcoes: P("OPÇÕES", "OPTIONS"), senha: P("SENHA", "PASSWORD"), controles: P("CONTROLES", "CONTROLS"),
  dif: P("DIFICULDADE", "DIFFICULTY"), difs: [P("FÁCIL", "EASY"), P("NORMAL", "NORMAL"), P("DIFÍCIL", "HARD")],
  musica: P("MÚSICA", "MUSIC"), som: P("EFEITOS", "SOUND FX"), idioma: P("IDIOMA", "LANGUAGE"), lingua: P("PORTUGUÊS", "ENGLISH"), tela: P("TELA", "SCREEN"), telas: [P("LARGA", "WIDE"), P("ORIGINAL 4:3", "ORIGINAL 4:3")],
  crt: P("TV DE TUBO", "CRT TV"), sim: P("SIM", "YES"), nao: P("NÃO", "NO"), vibrar: P("VIBRAR", "VIBRATE"), botao: P("BOTÕES", "BUTTONS"), botoes: [P("PEQUENOS", "SMALL"), P("MÉDIOS", "MEDIUM"), P("GRANDES", "LARGE")],
  voltar: P("VOLTAR", "BACK"), escolha: P("ESCOLHA QUEM VAI", "CHOOSE WHO GOES"), escolha2: P("JOGADOR 2: ESCOLHA", "PLAYER 2: CHOOSE"), sair: P("SAIR", "QUIT"),
  senhaE: P("SENHA", "PASSWORD"), senhaRuim: P("SENHA INVÁLIDA", "INVALID PASSWORD"), apagar: P("APAGA", "ERASE"),
  fim: P("FIM DO TURNO", "SHIFT OVER"), tentar: P("TENTAR DE NOVO?", "TRY AGAIN?"), missaoOk: P("MISSÃO CUMPRIDA!", "MISSION COMPLETE!"), setor: P("SETOR", "SECTOR"),
  carregando: P("CARREGANDO", "LOADING"), fimTudo: P("OBRIGADO POR JOGAR", "THANKS FOR PLAYING"),
  radio: P("COMUNICADOR", "COMMUNICATOR"), missoes: P("MISSÕES", "MISSIONS"), mapa: P("MAPA", "MAP"), bichos: P("BICHOS", "ANIMALS"), suprimento: P("SUPRIMENTO", "SUPPLIES"), feita: P("FEITA", "DONE"), seguir: P("SEGUIR", "TRACK"),
  posto: P("POSTO DE RÁDIO: PONTO DE RETORNO", "RADIO POST: CHECKPOINT"), semmuni: P("ACABOU", "EMPTY"), cansou: P("SEM FÔLEGO", "OUT OF BREATH")
};
const TECLA_ACAO = () => window.CELULAR ? "A" : "E";

const ARMAS = [
  { id: "dazul", nome: P("DARDO AZUL", "BLUE DART"), item: 0, max: 8 }, // carregador de 8, recarrega sozinho: nunca acaba
  { id: "dverm", nome: P("DARDO VERMELHO", "RED DART"), item: 1, max: 24 },
  { id: "choque", nome: P("BASTÃO DE CHOQUE", "STUN BATON"), item: 2, max: 99 },
  { id: "gas", nome: P("GRANADA DE GÁS", "GAS GRENADE"), item: 3, max: 9 },
  { id: "flash", nome: P("GRANADA DE LUZ", "FLASH GRENADE"), item: 4, max: 9 },
  { id: "rede", nome: P("REDE", "NET"), item: 5, max: 12 },
  { id: "isca", nome: P("SORVETE (ISCA)", "ICE CREAM (BAIT)"), item: 6, max: 12 }
];

const GENTE = {
  dyia: { nome: "DYIA", vel: 1, vida: 100, sono: 1.6, folego: 1, muni: [8, 6, 99, 1, 1, 3, 3], barras: [5, 5, 5], hab: P("VOZ CALMA: OS BICHOS DORMEM POR MAIS TEMPO", "CALM VOICE: ANIMALS SLEEP LONGER") },
  andrea: { nome: "ANDREA", vel: 1.1, vida: 100, sono: 1, folego: 1.3, muni: [8, 6, 99, 1, 1, 4, 2], barras: [7, 7, 5], hab: P("DISPARADA: CORRE MAIS E CANSA MENOS", "SPRINT: RUNS FASTER, TIRES LESS") },
  juan: { nome: "JUAN", vel: 1.02, vida: 100, sono: 1, folego: 1, muni: [8, 6, 99, 2, 2, 3, 7], barras: [5, 5, 5], hab: P("BOM DE ISCA: LEVA MAIS SORVETE E GRANADAS", "BAIT EXPERT: MORE ICE CREAM AND GRENADES") },
  robert: { nome: "ROBERT", vel: .97, vida: 145, sono: 1, folego: .9, muni: [8, 9, 99, 1, 1, 3, 2], barras: [4, 4, 8], hab: P("CABEÇA-DURA: AGUENTA MAIS TROMBADA", "HARD HEAD: TAKES MORE HITS") },
  raptor: { nome: "RAPTORIOUS", vel: 1.25, vida: 110, sono: 1, folego: 1.5, muni: [0, 0, 0, 0, 0, 0, 0], barras: [8, 8, 5], hab: P("MORDE, SALTA E SE ESCONDE NO CAPIM ALTO", "BITES, LEAPS AND HIDES IN TALL GRASS") }
};
const RANGERS = ["dyia", "andrea", "juan", "robert"];
const RETRATO = { dyia: 0, andrea: 1, juan: 2, robert: 3, raptor: 4, acu: 5, wul: 6, hibrido: 7, tur0: 20, tur1: 21, tur2: 22, tur3: 23, feliz0: 24, feliz1: 25, feliz2: 26, feliz3: 27 }; for (let q = 4; q < 20; q++) { RETRATO["tur" + q] = 20 + (q >> 2) * 8 + (q & 3); RETRATO["feliz" + q] = RETRATO["tur" + q] + 4; } // visitantes: com medo e aliviados

// cada setor: pino no mapa da ilha (fração do desenho), cena e texto antes de começar, fase especial que vem depois
const SETORES = {
  selva: { nome: P("SELVA DO ACAMPAMENTO", "CAMP JUNGLE"), musica: "selva", pino: [.165, .46], cena: "cena_intro1", texto: P("AS CERCAS CAÍRAM E OS BICHOS DESCOBRIRAM QUE A PORTA ESTÁ ABERTA. O PLANTÃO COMEÇA NO ACAMPAMENTO.", "THE FENCES ARE DOWN AND THE ANIMALS FOUND THE DOOR OPEN. THE SHIFT STARTS AT CAMP."), especial: "manada" },
  resort: { nome: P("RIO E RESORT ALAGADO", "RIVER AND FLOODED RESORT"), musica: "resort", pino: [.14, .67], cena: "cena_resort", texto: P("O RIO SUBIU E O RESORT VIROU LAGOA. TEM HÓSPEDE NO TELHADO E UM DEINOSUCHUS NA PISCINA.", "THE RIVER ROSE AND THE RESORT BECAME A LAGOON. GUESTS ON THE ROOFS, A DEINOSUCHUS IN THE POOL."), especial: "corredeira" },
  vale: { nome: P("VALE E CAVERNA", "VALLEY AND CAVE"), musica: "vale", pino: [.28, .25], cena: "cena_vale", texto: P("NO VALE, OS GIGANTES PASTAM AO PÔR DO SOL. EMBAIXO DA SERRA, A CAVERNA BRILHA. E TEM ALGUÉM LÁ DENTRO.", "IN THE VALLEY, GIANTS GRAZE AT SUNSET. UNDER THE RIDGE, THE CAVE GLOWS. AND SOMEONE IS IN THERE."), especial: "rex" },
  aviario: { nome: P("AVIÁRIO DOS PTERANODONTES", "PTERANODON AVIARY"), musica: "arena", pino: [.49, .14], cena: "cena_aviario", texto: P("O DOMO GIGANTE ENCHEU DE NEBLINA. LÁ EM CIMA, ASAS DE SEIS METROS. AQUI EMBAIXO, SÓ AS SOMBRAS.", "THE GIANT DOME FILLED WITH MIST. UP THERE, SIX METER WINGS. DOWN HERE, ONLY THEIR SHADOWS."), especial: null },
  avenida: { nome: P("AVENIDA DO PARQUE", "PARK AVENUE"), musica: "avenida", pino: [.81, .74], cena: "cena_avenida", texto: P("NOITE, CHUVA E NEON. OS ÚLTIMOS VISITANTES ESPERAM NA AVENIDA, E ALGUMA COISA GRANDE ANDA PELA ARENA.", "NIGHT, RAIN AND NEON. THE LAST VISITORS WAIT ON THE AVENUE, AND SOMETHING BIG WALKS THE ARENA."), especial: "final" },
  planicie: { nome: P("PLANÍCIE DAS MANADAS", "HERD PLAINS"), musica: "girosfera", pino: [.72, .19], cena: "cena_planicie", texto: P("A TEMPESTADE VEM DO MAR E A MANADA DE PAQUIRRINOSSAUROS ESTÁ DO LADO ERRADO DA CERCA. O MELHOR CACHORRO PASTOR DA ILHA TEM RODAS DE VIDRO.", "THE STORM IS ROLLING IN FROM THE SEA AND THE PACHYRHINOSAUR HERD IS ON THE WRONG SIDE OF THE FENCE. THE BEST SHEEPDOG ON THE ISLAND IS MADE OF GLASS."), especial: "vulcao" },
  pantano: { nome: P("PÂNTANO DOS BARIONIX", "BARYONYX SWAMP"), musica: "lagoa", pino: [.87, .39], cena: "cena_pantano", texto: P("O CAMINHO CONTINUA DO OUTRO LADO DO PÂNTANO. A NEBLINA NÃO DEIXA VER NADA, E OS DONOS DO LUGAR ESTÃO PESCANDO.", "THE ROAD GOES ON ACROSS THE SWAMP. THE FOG HIDES EVERYTHING, AND THE LOCALS ARE FISHING."), especial: null },
  centro: { nome: P("O ANTIGO CENTRO", "THE OLD VISITOR CENTER"), musica: "centro", pino: [.42, .43], cena: "cena_centro", texto: P("O PRIMEIRO PARQUE FECHOU HÁ TRINTA ANOS E A MATA FICOU COM O PRÉDIO. ALGUÉM ENTROU LÁ PARA FILMAR E NÃO SAIU.", "THE FIRST PARK CLOSED THIRTY YEARS AGO AND THE JUNGLE KEPT THE BUILDING. SOMEONE WENT IN TO FILM AND DID NOT COME OUT."), especial: null },
  lab: { nome: P("LABORATÓRIO DE INCUBAÇÃO", "HATCHERY LAB"), musica: "usina", pino: [.625, .37], cena: "cena_lab", texto: P("SEM ENERGIA, OS OVOS ESFRIAM. E ALGUÉM DEIXOU A PORTA DOS DUTOS ABERTA PARA UM BANDO MUITO PEQUENO E COM MUITA FOME.", "WITHOUT POWER, THE EGGS ARE GETTING COLD. AND SOMEONE LEFT THE VENTS OPEN FOR A VERY SMALL, VERY HUNGRY PACK."), especial: null },
  aquatica: { nome: P("ARENA AQUÁTICA", "AQUATIC ARENA"), musica: "rio", pino: [.64, .67], cena: "cena_aquatica", texto: P("O TANQUE CENTRAL PERDEU AS BOMBAS E DUAS CÁPSULAS DE VISITANTES ESTÃO NO FUNDO. O MOSASSAURO MORA LÁ. VISTA A ROUPA DE MERGULHO.", "THE MAIN TANK LOST ITS PUMPS AND TWO VISITOR CAPSULES ARE AT THE BOTTOM. THE MOSASAURUS LIVES THERE. PUT ON THE WETSUIT."), especial: null },
  piscina: { nome: P("PISCINAS DO RESORT", "RESORT WATER PARK"), musica: "resort", pino: [.39, .65], cena: "cena_piscina", texto: P("UM KOSMOCERATOPS INVADIU O PARQUE DE TOBOÁGUAS E SE APAIXONOU POR UMA BOIA. OS HÓSPEDES SUBIRAM NAS TORRES E NÃO PRETENDEM DESCER.", "A KOSMOCERATOPS BROKE INTO THE WATER PARK AND FELL IN LOVE WITH A POOL FLOAT. THE GUESTS CLIMBED THE TOWERS AND WILL NOT COME DOWN."), especial: null },
  // campanha do Raptorious
  r_selva: { base: "selva", nome: P("RAPTORIOUS: A JAULA ABERTA", "RAPTORIOUS: THE OPEN CAGE"), musica: "cacada", pino: [.165, .46], cena: "cena_intro3", texto: P("A LUZ ACABOU E A TRANCA ABRIU. RAPTORIOUS NÃO PENSOU DUAS VEZES: LÁ FORA TEM CHEIRO DE SORVETE.", "THE POWER WENT OUT AND THE LOCK OPENED. RAPTORIOUS DID NOT THINK TWICE: IT SMELLS LIKE ICE CREAM OUT THERE.") },
  r_resort: { base: "resort", nome: P("RAPTORIOUS: HOTEL TUDO INCLUÍDO", "RAPTORIOUS: ALL INCLUSIVE"), musica: "resort", pino: [.14, .67], cena: "cena_raptor", texto: P("A GUARDA MONTOU ANTENAS PARA ACHAR O RAPTOR. O RAPTOR ACHOU AS ANTENAS PRIMEIRO.", "THE GUARDS SET UP ANTENNAS TO FIND THE RAPTOR. THE RAPTOR FOUND THE ANTENNAS FIRST.") },
  r_vale: { base: "vale", nome: P("RAPTORIOUS: OS PRIMOS DA CAVERNA", "RAPTORIOUS: THE CAVE COUSINS"), musica: "caverna", pino: [.28, .25], cena: "cena_caverna", texto: P("OS PRIMOS VERMELHOS ESTÃO PRESOS EM REDES DENTRO DA SERRA. FAMÍLIA É FAMÍLIA.", "THE RED COUSINS ARE CAUGHT IN NETS INSIDE THE RIDGE. FAMILY IS FAMILY.") },
  r_avenida: { base: "avenida", nome: P("RAPTORIOUS: RUMO AO CAIS", "RAPTORIOUS: TO THE DOCK"), musica: "noite", pino: [.81, .74], cena: "cena_avenida", texto: P("UM BARCO VAZIO, UMA ILHA INTEIRA DO OUTRO LADO. SÓ FALTA ATRAVESSAR A AVENIDA.", "AN EMPTY BOAT, A WHOLE ISLAND ACROSS THE WATER. ONLY THE AVENUE STANDS IN THE WAY.") },
  // só aparecem como fase especial
  manada: { nome: P("CORRIDA COM A MANADA", "RUNNING WITH THE HERD"), musica: "girosfera", pino: [.29, .42], cena: null },
  corredeira: { nome: P("DESCIDA DA CORREDEIRA", "RAPIDS RUN"), musica: "rio", pino: [.23, .56], cena: null },
  rex: { nome: P("ELA CORRE MAIS QUE A CHUVA", "FASTER THAN THE RAIN"), musica: "noite", pino: [.45, .27], cena: null },
  vulcao: { nome: P("DESCIDA DO VULCÃO", "VOLCANO RUN"), musica: "cacada", pino: [.89, .14], cena: null },
  final: { nome: P("A NOITE DO HÍBRIDO", "NIGHT OF THE HYBRID"), musica: "chefe", pino: [.87, .57], cena: "cena_duelo" }
};
const CAMPANHA = { ranger: ["selva", "resort", "vale", "aviario", "planicie", "pantano", "centro", "lab", "piscina", "aquatica", "avenida"], raptor: ["r_selva", "r_resort", "r_vale", "r_avenida"] };
// fases especiais entre os setores: todas jogam no mapa de cima
const ESPECIAL = {
  manada: { nome: P("CORRIDA COM A MANADA", "RUNNING WITH THE HERD"), setor: "manada", musica: "girosfera", pino: [.29, .42], cena: "cena_manada", texto: P("A MANADA DE GALIMIMOS DISPAROU RUMO AO RESORT. ALCANCE O BANDO COM O UTV E MARQUE OITO LÍDERES COM O DARDO.", "THE GALLIMIMUS HERD IS RUNNING FOR THE RESORT. CATCH UP IN THE UTV AND TAG EIGHT LEADERS WITH DARTS.") },
  corredeira: { nome: P("DESCIDA DA CORREDEIRA", "RAPIDS RUN"), setor: "corredeira", musica: "rio", pino: [.23, .56], cena: "cena_resort", texto: P("COM AS COMPORTAS ABERTAS, O RIO VIROU UMA CORREDEIRA. É O CAMINHO MAIS RÁPIDO PARA O VALE. SEGURE FIRME NO BOTE.", "WITH THE GATES OPEN, THE RIVER BECAME RAPIDS. IT IS THE FASTEST WAY TO THE VALLEY. HOLD ON TO THE BOAT.") },
  rex: { nome: P("ELA CORRE MAIS QUE A CHUVA", "FASTER THAN THE RAIN"), setor: "rex", musica: "noite", pino: [.45, .27], cena: "cena_rex", texto: P("A CERCA DO RECINTO DA T. REX CAIU COM A TEMPESTADE. OS PAINÉIS FICAM DO LADO DE DENTRO, E ELA ESTÁ DORMINDO. ENTRE, RELIGUE E SAIA.", "THE STORM TOOK DOWN THE T. REX PADDOCK FENCE. THE PANELS ARE ON THE INSIDE, AND SHE IS ASLEEP. GET IN, SWITCH IT ON, GET OUT.") },
  vulcao: { nome: P("DESCIDA DO VULCÃO", "VOLCANO RUN"), setor: "vulcao", musica: "cacada", pino: [.89, .14], cena: "cena_vulcao", texto: P("O VULCÃO ACORDOU E OS CARNOTAUROS CORREM ENCOSTA ABAIXO. SÓ TEM UMA ESTRADA, E VOCÊ ESTÁ NELA.", "THE VOLCANO WOKE UP AND THE CARNOTAURS ARE RUNNING DOWNHILL. THERE IS ONLY ONE ROAD, AND YOU ARE ON IT.") },
  final: { nome: P("A NOITE DO HÍBRIDO", "NIGHT OF THE HYBRID"), setor: "final", musica: "chefe", pino: [.87, .57], cena: "cena_duelo", texto: P("O HÍBRIDO ESTÁ NA PRAÇA DO CENTRO DE VISITANTES. O HELICÓPTERO CHEGA EM CINCO MINUTOS. SEGURE AS PONTAS ATÉ LÁ.", "THE HYBRID IS AT THE VISITOR CENTER PLAZA. THE HELICOPTER ARRIVES IN FIVE MINUTES. HOLD ON UNTIL THEN.") }
};
const CREDITOS = [
  P("JURASSIC STAFF: ILHA SEM CERCAS", "JURASSIC STAFF: NO FENCES"), P("CRIAÇÃO: DRAGON ARTIFACT", "CREATED BY DRAGON ARTIFACT"), "",
  P("ARTES: CHATGPT", "ART: CHATGPT"), P("MÚSICA E CÓDIGO: CLAUDE", "MUSIC AND CODE: CLAUDE"), "",
  P("VOZES DOS BICHOS: GRAVAÇÕES REAIS", "CREATURE VOICES: REAL RECORDINGS"), P("JACARÉ, ALCE, ÁGUIA E MOBELHA: DOMÍNIO PÚBLICO", "ALLIGATOR, MOOSE, EAGLE, LOON: PUBLIC DOMAIN"), P("GAVIÃO: PSYCHOBIRD (CC BY 3.0)", "HAWK: PSYCHOBIRD (CC BY 3.0)"), P("GANSOS: XENO-CANTO XC62259 (CC BY-SA 3.0)", "GEESE: XENO-CANTO XC62259 (CC BY-SA 3.0)"), "",
  P("HOMENAGEM AOS JOGOS DE", "A TRIBUTE TO THE TOP-DOWN"), P("AVENTURA DOS ANOS 90", "ADVENTURE GAMES OF THE 90S")
];

// ---------------------------------------------------------------- senhas: campanha, setor, missões feitas, personagem, dificuldade
const LETRAS = "BCDFGHJKLMNPRSTVWXZ23456789";
const Senha = {
  TAM: 2 * 5 * 16 * 4 * 3, // campanha, setor, 4 missões, ranger, dificuldade
  // código fixo de cada setor: a ordem da campanha pode mudar que as senhas antigas continuam abrindo a mesma fase
  COD: { ranger: ["selva", "resort", "vale", "aviario", "avenida", "planicie", "pantano", "centro", "lab", "piscina", "aquatica"], raptor: ["r_selva", "r_resort", "r_vale", "r_avenida"] },
  fazer(camp, setor, feitas, quem, dif) {
    const cod = Math.max(0, this.COD[camp].indexOf(CAMPANHA[camp][setor])), leva = Math.floor(cod / 5); let n = (camp === "raptor" ? 1 : 0) + 2 * (cod % 5 + 5 * (feitas + 16 * (Math.max(0, RANGERS.indexOf(quem)) + 4 * dif))); const chk = (n * 7 + 11 + leva * 5) % 27, r = (n * 11 + 5 + leva * 8) % 27; n = n + this.TAM * (r + 27 * leva);
    return [(n % 27 + chk) % 27, (Math.floor(n / 27) % 27 + r * 2) % 27, (Math.floor(n / 729) % 27 + chk * 3) % 27, (Math.floor(n / 19683) + r) % 27, r, chk].map(i => LETRAS[i]).join("");
  },
  ler(s) {
    for (const camp of ["ranger", "raptor"]) for (let f = 0; f < CAMPANHA[camp].length; f++) for (let b = 0; b < 16; b++) for (const q of camp === "raptor" ? ["dyia"] : RANGERS) for (let d = 0; d < 3; d++)
      if (this.fazer(camp, f, b, q, d) === s) return { camp, setor: f, feitas: b, quem: camp === "raptor" ? "raptor" : q, dif: d };
    return null;
  }
};
