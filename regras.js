// Escape: regras puras (sem tela nem rede). A TV roda o jogo; o celular usa só gera() e solo() para desenhar os enigmas a partir da mesma semente.
(function (G) {
  var R = 22, VEL = 400, ALC = 84, MAX = 8, ERRO = 30, DICA = 60;
  function sorte(s) { var a = s >>> 0; return function (n) { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; var r = ((t ^ t >>> 14) >>> 0) / 4294967296; return n === undefined ? r : Math.floor(r * n); }; }
  function mistura(L, r) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = r(i + 1), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
  function faixa(n) { var o = []; for (var i = 0; i < n; i++) o.push(i); return o; }

  // ---- o museu. salas [x, y, largura, altura]; portas = retângulos por onde se passa; moveis = onde não se anda
  var SALAS = [['Egito', 40, 136, 600, 410], ['Dinossauros', 676, 136, 700, 410], ['Cofre', 1412, 136, 468, 410], ['Galeria', 40, 600, 720, 440], ['Entrada', 796, 600, 580, 440], ['Energia', 1412, 600, 468, 440]];
  var PORTAS = [['v', 630, 330, 56, 110], ['v', 750, 800, 56, 110], ['v', 1366, 800, 56, 110], ['h', 1000, 530, 110, 140], ['v', 1366, 330, 56, 110, 'cofre']];
  var MOVEIS = [[300, 200, 450, 440], [58, 200, 122, 342], [158, 200, 222, 342], [528, 200, 592, 342], [760, 200, 1230, 430], [694, 200, 746, 300], [1270, 200, 1330, 300], [816, 660, 966, 790], [1320, 664, 1368, 712], [1640, 664, 1840, 800], [1560, 200, 1740, 372], [480, 870, 640, 930]];
  var LASER = [40, 830, 330, 1040];
  var LUG = {
    sarcofago: ['Sarcófago', 0, 375, 478], vaso1: ['Vaso da esquerda', 0, 90, 378], vaso2: ['Vaso do meio', 0, 190, 378], vaso3: ['Vaso da direita', 0, 560, 378],
    esqueleto: ['Esqueleto', 1, 940, 470], planta1: ['Planta da esquerda', 1, 722, 336], planta2: ['Planta da direita', 1, 1290, 336], cofre: ['Porta do cofre', 1, 1330, 400],
    livro: ['Livro antigo', 2, 1650, 408],
    ordem: ['Painel dos lasers', 3, 120, 745], quadro1: ['Quadro 1', 3, 262, 745], quadro2: ['Quadro 2', 3, 396, 745], quadro3: ['Quadro 3', 3, 530, 745], quadro4: ['Quadro 4', 3, 664, 745], banco: ['Banco', 3, 560, 966], lanterna: ['Pedestal', 3, 185, 950],
    monitor: ['Monitor do balcão', 4, 891, 826], guia: ['Guia do Egito', 4, 1215, 745], lixeira: ['Lixeira', 4, 1344, 748], saida: ['Saída', 4, 1090, 1004],
    disjuntores: ['Quadro de energia', 5, 1530, 745]
  };
  var BUSCA = ['vaso1', 'vaso2', 'vaso3', 'planta1', 'planta2', 'lixeira', 'banco'], SALA_L = ['Egito', 'Galeria', 'Dinossauros', 'Energia'];
  var GENTE = [['nonna', 'Nonna'], ['sol', 'Sol'], ['bigode', 'Bigode'], ['kika', 'Kika'], ['yumi', 'Yumi'], ['re', 'Rê'], ['mel', 'Mel'], ['dino', 'Dino'], ['fatia', 'Fatia'], ['et', 'Zuzu'], ['tonhao', 'Tonhão'], ['capi', 'Capivara']];
  var SIMB = ['Sol', 'Pirâmide', 'Joia', 'Lua', 'Estrela', 'Onda'], ITEM = { osso: 'Osso', lanterna: 'Lanterna', pilha: 'Pilha', luz: 'Lanterna acesa' };

  function quadros(r) {                                    // 4 retratos; um tem a data, os outros dizem quantos anos antes ou depois
    var q = mistura(GENTE, r).slice(0, 4), y = 1840 + r(40), an = [y]; for (var i = 1; i < 4; i++) an.push(an[i - 1] + 4 + r(26)); an = mistura(an, r);
    var c = mistura([0, 1, 2, 3], r), txt = []; txt[c[0]] = 'Pintado em ' + an[c[0]] + '.';
    for (i = 1; i < 4; i++) { var ref = c[r(i)], d = an[c[i]] - an[ref]; txt[c[i]] = 'Pintado ' + Math.abs(d) + ' anos ' + (d > 0 ? 'depois' : 'antes') + ' do quadro de ' + q[ref][1] + '.'; }
    return { q: q, anos: an, txt: txt, ordem: [0, 1, 2, 3].sort(function (a, b) { return an[a] - an[b]; }) };
  }
  function simbolos(r) { var d = mistura([1, 2, 3, 4, 5, 6, 7, 8, 9], r).slice(0, 6), o = mistura(faixa(6), r).slice(0, 4); return { guia: d, ordem: o, resp: o.map(function (i) { return d[i]; }).join('') }; }
  function chaves(r) { var n = 4 + r(2); return mistura(faixa(9), r).map(function (v) { return v < n ? 1 : 0; }).join(''); }
  function gera(sd) {
    var r = sorte(sd), K = { s: simbolos(r), q: quadros(r), dj: chaves(r) }, b = mistura(BUSCA, r); K.ossos = b.slice(0, 3); K.relogio = b[3];
    K.num = [r(10), r(10), r(10), r(10)]; K.vagas = mistura([0, 1, 2, 3], r); K.cofre = K.vagas.map(function (i) { return K.num[i]; }).join('');
    var ini = K.q.ordem.slice().reverse().map(function (i) { return K.q.q[i][1].charAt(0); }); K.saida = ini.join('');
    K.letras = mistura(ini.concat(mistura('AEGHILOPUV'.split(''), r).slice(0, 4)), r); return K;
  }

  // ---- individual: 6 portas, do mesmo tipo para todos, com respostas diferentes
  function placar(c, t) { var a = 0, b = 0; for (var i = 0; i < 3; i++) if (c[i] === t[i]) a++; else if (c.indexOf(t[i]) >= 0) b++; return [a, b]; }
  function senha(r) {
    var T = [], i, j, k; for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) for (k = 0; k < 10; k++) if (i !== j && j !== k && i !== k) T.push('' + i + j + k);
    var c = T[r(T.length)], L = T, d = []; while (L.length > 1 && d.length < 5) { var t = T[r(T.length)], p = placar(c, t); if (t === c || p[0] === 2) continue; var N = L.filter(function (x) { var q = placar(x, t); return q[0] === p[0] && q[1] === p[1]; }); if (N.length >= L.length * .8) continue; L = N; d.push([t, p[0], p[1]]); }
    return L.length > 1 ? senha(r) : { c: c, d: d };
  }
  function solo(sd) {
    var r = sorte(sd ^ 0x5bd1e995), S = {}, p = r(2) ? 1 : -1, a = p > 0 ? 3 + r(2) : 6 + r(2), cor = mistura(faixa(6), r), seq = [0, 1, 2].map(function (i) { return [a + i * p, cor[i % 2]]; }), f = [a + 3 * p, cor[1]];
    var op = [f, [f[0], cor[0]], [seq[2][0], cor[1]], [f[0] + (f[0] > 3 ? p : 1) + (f[0] + p === seq[2][0] ? p : 0), cor[1]]]; if (f[0] === 3) op[3] = [5, cor[1]]; S.f = { seq: seq, op: mistura(op, r) }; S.r1 = '' + S.f.op.indexOf(f);
    S.s = simbolos(r); S.q = quadros(r); S.dj = chaves(r); S.giro = S.dj.split('').map(function (x, i) { var l = Math.floor(i / 3), c = i % 3; return S.dj[(2 - c) * 3 + l]; }).join('');
    S.b = mistura(faixa(12), r).slice(0, 3); S.n = senha(r); return S;
  }
  function vizinhos(S, i) { var n = 0; S.b.forEach(function (b) { if (b !== i && Math.abs(b % 4 - i % 4) <= 1 && Math.abs(Math.floor(b / 4) - Math.floor(i / 4)) <= 1) n++; }); return n; }

  function Jogo(som) { this.som = som || function () { }; this.modo = 'dificil'; this.mo = 'junto'; this.etapa = 'sala'; this.js = []; this.t = 0; this.msgN = 0; this.zera(1); }
  var F = Jogo.prototype;
  F.j = function (u) { return this.js.filter(function (p) { return p.uid === u; })[0]; };
  F.ativos = function () { return this.js.filter(function (p) { return p.on; }); };
  F.zera = function (sd) {
    var s = this; this.sd = sd; this.K = gera(sd); this.ab = [0, 0, 0, 0, 0, 0]; this.dono = [null, null, null, null]; this.bolsa = []; this.vis = {}; this.ossos = 0; this.claro = false; this.livro = false; this.msg = null; this.fuga = 0; this.ganhou = false; this.dicaT = null;
    this.js = this.js.filter(function (p) { return p.on; }); this.js.forEach(function (p, i) { s.nasce(p, i); }); this.vig = { x: 1240, y: 490, i: 19, dx: -1, dy: .2, pausa: 30, passo: 0, dorme: true }; this.ordemCh = [];
  };
  F.nasce = function (p, i) { p.x = 900 + (i % 4) * 105; p.y = i < 4 ? 900 : 975; p.vx = p.vy = p.passo = 0; p.dir = 'frente'; p.esq = false; p.rota = null; p.pn = null; p.msg = null; p.susto = 0; p.imune = 0; p.solo = { p: 0, trava: 0, ab: [], sd: (this.sd + (i + 1) * 7919) >>> 0, fim: 0 }; p.S = null; };
  F.entra = function (u, b) {
    var p = this.j(u), o = this.ativos().filter(function (x) { return x.uid !== u; }); if (o.some(function (x) { return x.b === b; })) return { erro: 'Esse boneco já foi escolhido. Pegue outro.', oc: o.map(function (x) { return x.b; }) };
    if (!p && o.length >= MAX) return { erro: 'A sala está cheia: são 8 pessoas no máximo.' }; if (!p) { p = { uid: u }; this.js.push(p); this.nasce(p, this.js.length - 1); } p.b = b; p.on = true; p.c = null; return { ok: true };
  };
  F.sai = function (u) {
    var p = this.j(u), s = this; if (!p) return; p.on = false; p.c = null; p.rota = null; p.pn = null; if (this.etapa !== 'jogo') this.js = this.js.filter(function (x) { return x !== p; });
    var a = this.ativos()[0]; if (a) this.dono.forEach(function (d, i) { if (d === u) { s.dono[i] = a.uid; s.avisa(a, 'Você herdou o número: ' + SALA_L[i], 'bom'); } });   // ninguém leva um número embora
  };
  F.comeca = function (sd) { var n = this.ativos().length; if (!n) return; this.zera(sd || 1 + Math.floor(Math.random() * 2e9)); this.total = this.mo === 'solo' ? 600 : n === 1 ? 960 : n === 2 ? 840 : 720; this.resta = this.total; this.etapa = 'jogo'; this.diz(this.mo === 'solo' ? 'Valendo! Abra as 6 portas' : 'Valendo! Procurem pistas em todas as salas', 'pedido'); this.som('luz'); };
  F.diz = function (t, k, s) { this.msg = { n: ++this.msgN, t: t, k: k || '', ate: this.t + (s || 3.2) }; };
  F.avisa = function (p, t, k) { p.msg = { n: ++this.msgN, t: t, k: k || 'ruim', ate: this.t + 3.2 }; };

  // ---- chão e caminhos
  F.portaAberta = function (p) { return p[5] !== 'cofre' || this.ab[4]; };
  F.bate = function (x, y) {
    var s = this, ok = SALAS.some(function (a) { return x >= a[1] + 26 && x <= a[1] + a[3] - 26 && y >= a[2] + 96 && y <= a[2] + a[4] - 8; }) || PORTAS.some(function (a) { return s.portaAberta(a) && (a[0] === 'v' ? x >= a[1] - 30 && x <= a[1] + a[3] + 30 && y >= a[2] + 26 && y <= a[2] + a[4] - 4 : x >= a[1] + 24 && x <= a[1] + a[3] - 24 && y >= a[2] - 20 && y <= a[2] + a[4] + 40); });
    if (!ok) return true; function dentro(m) { var dx = x - Math.max(m[0], Math.min(x, m[2])), dy = y - Math.max(m[1], Math.min(y, m[3])); return dx * dx + dy * dy < R * R; }
    return MOVEIS.some(dentro) || !this.ab[1] && dentro(LASER);
  };
  F.livre = function (a, b) { var d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 9); for (var i = 1; i < n; i++) if (this.bate(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  var NOS = [[618, 392], [700, 392], [738, 862], [820, 862], [1352, 862], [1438, 862], [1055, 508], [1055, 712], [1352, 392], [1438, 392], [480, 470], [270, 470], [740, 470], [1260, 470], [256, 250], [486, 250], [350, 790], [360, 1000], [450, 840], [670, 840], [450, 960], [670, 960], [1000, 826], [1600, 840], [1780, 420], [1520, 420], [350, 800]];
  F.caminho = function (de, ate) {
    if (this.bate(ate[0], ate[1])) return null; if (this.livre(de, ate)) return [ate]; var P = [de, ate].concat(NOS), i, j, s = this, d = P.map(function () { return 1e9; }), vem = [], feito = P.map(function (q, i) { return i > 1 && s.bate(q[0], q[1]); }); d[0] = 0;
    for (;;) { var m = -1; for (i = 0; i < P.length; i++) if (!feito[i] && d[i] < 1e9 && (m < 0 || d[i] < d[m])) m = i; if (m < 0) return null; if (m === 1) break; feito[m] = true; for (j = 1; j < P.length; j++) if (!feito[j]) { var g = d[m] + Math.hypot(P[m][0] - P[j][0], P[m][1] - P[j][1]); if (g < d[j] && this.livre(P[m], P[j])) { d[j] = g; vem[j] = m; } } }
    var l = []; for (i = 1; i; i = vem[i]) l.unshift(P[i]); return l;
  };
  function salaDe(x, y) { for (var i = 0; i < SALAS.length; i++) { var a = SALAS[i]; if (x >= a[1] - 18 && x <= a[1] + a[3] + 18 && y >= a[2] - 18 && y <= a[2] + a[4] + 18) return i; } return -1; }

  // ---- o que dá para fazer em cada lugar: [texto, função]
  F.tem = function (i) { return this.bolsa.indexOf(i) >= 0; };
  F.tira = function (i) { this.bolsa.splice(this.bolsa.indexOf(i), 1); };
  F.acao = function (p, id) {
    var s = this, ver = function (t) { return [t || 'Examinar', function () { p.pn = id; s.som('poe'); }]; };
    if (BUSCA.indexOf(id) >= 0) return this.vis[id] ? null : ['Procurar', function () {
      s.vis[id] = 1; if (s.K.ossos.indexOf(id) >= 0) { s.bolsa.push('osso'); s.som('pega'); s.diz('Acharam um osso!', 'bom'); s.avisa(p, 'Achou um osso! Foi para a mochila', 'bom'); } else if (s.K.relogio === id) { s.resta += 30; s.som('luz'); s.diz('Um relógio! Mais 30 segundos', 'bom'); } else { s.som('lixo'); s.avisa(p, 'Nada aqui', 'nada'); }
    }];
    if (id === 'lanterna') return this.ab[1] && !this.vis.lanterna ? ['Pegar lanterna', function () { s.vis.lanterna = 1; s.bolsa.push('lanterna'); s.som('pega'); s.diz('A lanterna está sem pilha', 'pedido'); }] : null;
    if (id === 'esqueleto') return this.ab[2] ? null : this.tem('osso') ? ['Montar osso', function () { while (s.tem('osso')) { s.tira('osso'); s.ossos++; } s.som('poe'); if (s.ossos >= 3) s.abre(2, p); else s.avisa(p, 'Encaixou! Faltam ' + (3 - s.ossos), 'bom'); }] : ver();
    if (id === 'disjuntores') return this.ab[3] ? null : this.claro ? ver('Abrir quadro') : this.tem('luz') ? ['Iluminar', function () { s.claro = true; s.som('luz'); s.diz('Agora dá para enxergar!', 'bom'); p.pn = id; }] : ['Está escuro', function () { s.avisa(p, 'Escuro demais. Precisa de uma lanterna acesa'); }];
    if (id === 'cofre') return this.ab[4] ? null : ver('Digitar código'); if (id === 'sarcofago') return this.ab[0] ? null : ver(); if (id === 'ordem') return this.ab[1] ? null : ver(); if (id === 'saida') return this.ab[5] ? null : ver('Abrir saída');
    return ver();
  };
  F.perto = function (p) { var m = null, md = ALC; for (var k in LUG) { var l = LUG[k], d = Math.hypot(p.x - l[2], (p.y - l[3]) * 1.1); if (salaDe(p.x, p.y) !== l[1] && k !== 'cofre') continue; if (!this.acao(p, k)) d += 45; if (d < md) { md = d; m = k; } } return m; };
  F.aperta = function (u) { var p = this.j(u); if (!p || this.etapa !== 'jogo' || this.mo === 'solo' || p.susto > 0 || p.pn) return; var k = this.perto(p), a = k && this.acao(p, k); if (a) a[1](); };
  F.vai = function (u, id) {
    var p = this.j(u), l = LUG[id]; if (!p || !l || this.etapa !== 'jogo' || this.mo === 'solo') return; p.pn = null; var c = this.caminho([p.x, p.y], [l[2], l[3]]);
    if (c) p.rota = { id: id, l: c }; else this.avisa(p, id === 'lanterna' ? 'Os lasers não deixam passar' : 'Ainda não dá para chegar lá');
  };
  F.para = function (u) { var p = this.j(u); if (p) p.rota = null; };
  F.abre = function (i, p) {
    if (this.ab[i]) return; this.ab[i] = 1; p.pn = null; this.som('pronto'); if (i < 4) { this.dono[i] = p.uid; this.avisa(p, 'Você ganhou um número! Veja em Pistas', 'bom'); }
    if (i === 0) { this.bolsa.push('pilha'); this.diz('O sarcófago abriu! Tem uma pilha dentro', 'bom', 4); } else if (i === 1) this.diz('Os lasers desligaram!', 'bom', 4); else if (i === 2) this.diz('O esqueleto está completo!', 'bom', 4); else if (i === 3) this.diz('A energia do cofre voltou!', 'bom', 4); else if (i === 4) this.diz('O cofre abriu! Tem um livro lá dentro', 'bom', 4); else { this.fuga = this.t; this.diz('A saída abriu! Todos para a Entrada', 'bom', 30); }
  };
  F.errou = function (p, t) { this.resta = Math.max(1, this.resta - ERRO); this.som('erro'); this.avisa(p, t || 'Errado! Menos ' + ERRO + ' segundos'); this.diz('Resposta errada: menos ' + ERRO + ' segundos', 'ruim'); };
  F.responde = function (u, txt) {
    var p = this.j(u), K = this.K, s = this; if (!p || this.etapa !== 'jogo') return; if (this.mo === 'solo') return this.respondeSolo(p, txt); var id = p.pn, certo = { sarcofago: [0, K.s.resp], ordem: [1, K.q.ordem.join('')], disjuntores: [3, K.dj], cofre: [4, K.cofre], saida: [5, K.saida] }[id]; if (!certo || this.ab[certo[0]]) return;
    if (id === 'cofre' && !this.ab[3]) return this.avisa(p, 'O cofre está sem energia'); if (String(txt) === certo[1]) this.abre(certo[0], p); else this.errou(p);
  };
  F.junta = function (u, a, b) { var p = this.j(u), x = [a, b].sort().join(); if (!p || !this.tem(a) || !this.tem(b)) return; if (x === 'lanterna,pilha') { this.tira('lanterna'); this.tira('pilha'); this.bolsa.push('luz'); this.som('luz'); this.diz('A lanterna acendeu!', 'bom'); } else this.avisa(p, 'Esses dois não combinam', 'nada'); };
  F.pedeDica = function (u) {
    var p = this.j(u), a = this.ab, K = this.K, t; if (!p || this.etapa !== 'jogo') return;
    if (this.mo === 'solo') { if (p.solo.trava > 0 || p.solo.fim) return; p.solo.trava = 40; t = ['Conte os lados de cada forma e repare nas cores.', 'Troque cada símbolo pelo número do guia, na ordem de cima.', 'Comece pelo quadro que tem a data e faça as contas.', 'Vire a planta um quarto de volta para a direita.', 'O número no vaso diz quantos ossos há em volta dele.', 'Comece pela tentativa em que nada acertou ou quase tudo acertou.'][p.solo.p]; p.solo.dica = t; this.avisa(p, t, 'dica'); return; }
    if (this.resta < DICA + 5) return this.avisa(p, 'Não há tempo para dica'); var falta = K.ossos.filter(function (k) { return !this.vis[k]; }, this);
    t = !a[1] && !this.dicaT ? 'Os lasers pedem os quadros do mais antigo ao mais novo.' : !a[0] ? 'O guia na Entrada traduz os símbolos do sarcófago em números.' : !a[1] ? 'Um quadro tem a data. A partir dele dá para calcular os outros.' : !a[2] ? (falta.length ? 'Procurem melhor em: ' + LUG[falta[0]][0] + ' (' + SALAS[LUG[falta[0]][1]][0] + ').' : 'Levem os ossos ao esqueleto.') : !a[3] ? (this.claro ? 'O monitor do balcão mostra quais chaves ficam ligadas.' : this.tem('luz') ? 'Levem a lanterna acesa para a sala de Energia.' : !this.vis.lanterna ? 'A lanterna está no pedestal da Galeria.' : 'Juntem a lanterna e a pilha na mochila.') : !a[4] ? 'Cada número está no celular de uma pessoa. A porta do cofre mostra a ordem das salas.' : 'O livro fala das iniciais dos quadros, do mais novo ao mais antigo.';
    this.dicaT = t; this.resta -= DICA; this.som('toca'); this.diz('Dica: ' + t, 'dica', 12);
  };
  F.respondeSolo = function (p, txt) {
    var o = p.solo, S = p.S || (p.S = solo(o.sd)), q = o.p; if (o.trava > 0 || o.fim) return; txt = String(txt);
    if (q === 4) { var i = +txt; if (!(i >= 0 && i < 12) || o.ab.indexOf(i) >= 0) return; o.ab.push(i); var n = o.ab.filter(function (x) { return S.b.indexOf(x) >= 0; }).length; this.som('poe'); if (n === 3) return this.passa(p); if (o.ab.length - n >= 5) { o.trava = 12; o.ab = []; this.avisa(p, 'Muitos vasos vazios. Comece de novo'); } return; }
    if (txt === [S.r1, S.s.resp, S.q.ordem.join(''), S.giro, '', S.n.c][q]) this.passa(p); else { o.trava = 8; this.som('erro'); this.avisa(p, 'Errado! Espere 8 segundos'); }
  };
  F.passa = function (p) { var o = p.solo; o.p++; o.ab = []; o.dica = ''; this.som('pronto'); if (o.p >= 6) { o.fim = this.total - this.resta; this.ordemCh.push(p.uid); this.diz(this.ordemCh.length + 'º a escapar!', 'bom', 4); this.quem = p.b; } };
  F.ranque = function () { return this.ativos().slice().sort(function (a, b) { return (a.solo.fim || 1e9) - (b.solo.fim || 1e9) || b.solo.p - a.solo.p; }); };

  // ---- andamento
  F.move = function (p, dt) {
    var c = p.c || {}, ix = c.x || 0, iy = c.y || 0, m = Math.hypot(ix, iy), x0 = p.x, y0 = p.y; if (m > 1) { ix /= m; iy /= m; m = 1; } if (p.imune > 0) p.imune -= dt; if (p.susto > 0) { p.susto -= dt; p.vx = p.vy = p.passo = 0; return; }
    if (m > .05) { p.rota = null; p.pn = null; }
    if (p.rota) {
      var r = p.rota, f = VEL * dt; while (r.l.length && f > 0) { var q = r.l[0], dx = q[0] - p.x, dy = q[1] - p.y, d = Math.hypot(dx, dy); if (d <= f) { p.x = q[0]; p.y = q[1]; f -= d; r.l.shift(); } else { p.x += dx / d * f; p.y += dy / d * f; f = 0; } }
      if (!r.l.length) { p.rota = null; p.dir = r.id === 'saida' ? 'frente' : 'costas'; var a = this.acao(p, r.id); if (a) a[1](); else this.avisa(p, 'Nada mais para fazer aqui', 'nada'); }
    } else if (m > .05) {
      var v = VEL * (.35 + .65 * m), n = Math.ceil(v * dt / 6) || 1; dx = ix * v * dt / n; dy = iy * v * dt / n;
      for (var i = 0; i < n; i++) {
        if (!this.bate(p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; continue; } var foi = false; if (dx && !this.bate(p.x + dx, p.y)) { p.x += dx; foi = Math.abs(ix) > .3; } else if (dy && !this.bate(p.x, p.y + dy)) { p.y += dy; foi = Math.abs(iy) > .3; } if (foi) continue;
        var hz = Math.abs(ix) > Math.abs(iy), k, e = v * dt / n;                                      // perto de uma porta ou quina: escorrega para o lado que passa
        for (k = 14; k <= 70; k += 14) { if (hz ? !this.bate(p.x + Math.sign(dx) * 14, p.y + k) && !this.bate(p.x, p.y + e) : !this.bate(p.x + k, p.y + Math.sign(dy) * 14) && !this.bate(p.x + e, p.y)) { if (hz) p.y += e; else p.x += e; break; } if (hz ? !this.bate(p.x + Math.sign(dx) * 14, p.y - k) && !this.bate(p.x, p.y - e) : !this.bate(p.x - k, p.y + Math.sign(dy) * 14) && !this.bate(p.x - e, p.y)) { if (hz) p.y -= e; else p.x -= e; break; } }
      }
    }
    p.vx = (p.x - x0) / dt; p.vy = (p.y - y0) / dt; var vel = Math.hypot(p.vx, p.vy); if (vel > 30) { p.passo += vel * dt / 62; if (Math.abs(p.vx) > Math.abs(p.vy) * .8) { p.dir = 'lado'; p.esq = p.vx < 0; } else p.dir = p.vy < 0 ? 'costas' : 'frente'; } else p.passo = 0;
  };
  var RONDA = [[1250, 960], [880, 960, 2], [820, 862], [738, 862], [400, 800, 2], [690, 820, 1], [738, 862], [820, 862], [1055, 862], [1055, 712], [1055, 508], [740, 490, 1], [700, 392], [618, 392], [500, 500, 2], [618, 392], [700, 392], [740, 490], [1240, 490, 2], [1055, 508], [1055, 712], [1055, 862]];
  F.ronda = function (dt) {                                // o vigia só percebe quem está se mexendo: quem fica parado passa por estátua
    var v = this.vig, s = this; v.passoAnda = false; if (v.pausa > 0) v.pausa -= dt; else { if (v.dorme) { v.dorme = false; this.som('gato'); this.diz('O vigia acordou! Ele só vê quem se mexe', 'ruim', 5); } var a = RONDA[v.i], dx = a[0] - v.x, dy = a[1] - v.y, d = Math.hypot(dx, dy), e = 125 * dt; if (d <= e) { v.x = a[0]; v.y = a[1]; v.pausa = a[2] || 0; v.i = (v.i + 1) % RONDA.length; } else { v.x += dx / d * e; v.y += dy / d * e; v.dx += (dx / d - v.dx) * Math.min(1, dt * 7); v.dy += (dy / d - v.dy) * Math.min(1, dt * 7); v.passo += e / 48; v.passoAnda = true; } }
    if (this.fuga || v.dorme) return; var c = salaDe(v.x, v.y);
    this.ativos().forEach(function (p) { if (p.imune > 0 || p.susto > 0 || Math.hypot(p.vx, p.vy) < 60 || salaDe(p.x, p.y) !== c) return; var x = p.x - v.x, y = p.y - v.y, d = Math.hypot(x, y), h = Math.hypot(v.dx, v.dy) || 1; if (d > 300 || d > 30 && (x * v.dx + y * v.dy) / (d * h) < .88) return; p.susto = 1.8; p.imune = 6; s.resta = Math.max(1, s.resta - 15); v.pausa = 1.6; s.som('erro'); s.avisa(p, 'O vigia viu você! Fique parado quando ele olhar'); s.diz('Pego em movimento: menos 15 segundos', 'ruim'); });
  };
  F.termina = function (ok) { this.etapa = 'fim'; this.ganhou = ok; this.msg = null; this.js.forEach(function (p) { p.rota = null; p.pn = null; p.msg = null; p.vx = p.vy = p.passo = 0; }); this.som(ok ? 'dinheiro' : 'apaga'); };
  F.estrelas = function () { return !this.ganhou ? 0 : this.resta > this.total * .4 ? 3 : this.resta > this.total * .15 ? 2 : 1; };
  F.anda = function (dt) {
    this.t += dt; if (this.etapa !== 'jogo') return; var a = this.ativos(), s = this; if (!a.length) return; if (this.msg && this.t > this.msg.ate) this.msg = null; a.forEach(function (p) { if (p.msg && s.t > p.msg.ate) p.msg = null; if (p.solo.trava > 0) p.solo.trava = Math.max(0, p.solo.trava - dt); });
    var r0 = this.resta; this.resta -= dt; if (this.resta <= 0) { this.resta = 0; return this.termina(this.mo === 'solo' && this.ordemCh.length > 0); } if (this.resta < 30 && Math.floor(r0) !== Math.floor(this.resta)) this.som('tique');
    if (this.mo === 'solo') { if (a.every(function (p) { return p.solo.fim; })) this.termina(true); return; }
    a.forEach(function (p) { s.move(p, dt); }); this.ronda(dt);
    if (this.fuga && (a.every(function (p) { return salaDe(p.x, p.y) === 4; }) || this.t - this.fuga > 30)) this.termina(true);
  };

  F.ve = function (u) {                                    // o que cada celular precisa saber
    var p = this.j(u), s = this, a = this.ativos(); if (!p) return null; var o = { et: this.etapa, md: this.modo, mo: this.mo, adm: a[0] === p, js: a.map(function (x) { return x.b; }) };
    if (this.etapa === 'sala') return o; if (this.etapa === 'fim') { o.ok = this.ganhou; o.es = this.estrelas(); o.t = Math.round(this.resta); if (this.mo === 'solo') { o.rk = this.ranque().map(function (x) { return [x.b, Math.round(x.solo.fim), x.solo.p]; }); } return o; }
    var g = p.msg || (this.msg && this.mo !== 'solo' ? this.msg : null); o.t = Math.ceil(this.resta); o.g = g ? [g.n, g.t, g.k] : null;
    if (this.mo === 'solo') { var q = p.solo; o.sd = q.sd; o.p = q.p; o.tr = Math.ceil(q.trava); o.fim = Math.round(q.fim); o.po = this.ranque().indexOf(p) + 1; o.dc = q.dica || ''; if (q.p === 4) { var S = p.S || (p.S = solo(q.sd)); o.vs = q.ab.map(function (i) { return [i, S.b.indexOf(i) >= 0 ? -1 : vizinhos(S, i)]; }); } return o; }
    var k = p.rota ? p.rota.id : this.perto(p), ac = k && !p.rota ? this.acao(p, k) : null; o.sd = this.sd; o.ab = this.ab.join(''); o.bg = this.bolsa; o.pn = p.pn; o.lg = k; o.al = ac ? ac[0] : ''; o.r = p.rota ? p.rota.id : null; o.sa = salaDe(p.x, p.y); o.vz = Object.keys(this.vis); o.os = this.ossos; o.lu = this.claro ? 1 : 0;
    o.nu = this.dono.map(function (d, i) { return d === u ? s.K.num[i] : d ? (s.j(d) || {}).b : null; }); return o;
  };
  G.Jogo = Jogo; G.ESCAPE = { gera: gera, solo: solo, SALAS: SALAS, PORTAS: PORTAS, LUG: LUG, BUSCA: BUSCA, MOVEIS: MOVEIS, SALA_L: SALA_L, SIMB: SIMB, ITEM: ITEM, MAX: MAX, LASER: LASER, salaDe: salaDe, RONDA: RONDA };
})(typeof window !== 'undefined' ? window : globalThis);
