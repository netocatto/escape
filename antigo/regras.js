// Escape: regras puras (sem tela nem rede). A TV roda o jogo; o celular usa gera() e solo() para desenhar os mesmos enigmas a partir da mesma semente.
(function (G) {
  var VEL = 720, MAX = 8, ALAV = 4;
  function sorte(s) { var a = s >>> 0; return function (n) { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; var r = ((t ^ t >>> 14) >>> 0) / 4294967296; return n === undefined ? r : Math.floor(r * n); }; }
  function mistura(L, r) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = r(i + 1), x = L[i]; L[i] = L[j]; L[j] = x; } return L; }
  function faixa(n, d) { var o = []; for (var i = 0; i < n; i++) o.push(i + (d || 0)); return o; }
  function perms(L) { if (L.length < 2) return [L]; var o = []; L.forEach(function (x, i) { perms(L.slice(0, i).concat(L.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)); }); }); return o; }

  // ==================================================================== enigmas. Cada um devolve { d: blocos de texto/desenho, w: controle, r: resposta em texto }
  var GENTE = [['nonna', 'Nonna'], ['sol', 'Sol'], ['bigode', 'Bigode'], ['kika', 'Kika'], ['yumi', 'Yumi'], ['re', 'Rê'], ['mel', 'Mel'], ['dino', 'Dino'], ['fatia', 'Fatia'], ['et', 'Zuzu'], ['tonhao', 'Tonhão'], ['capi', 'Capivara']];
  var SIMB = ['Sol', 'Pirâmide', 'Joia', 'Lua', 'Estrela', 'Onda'], COR = ['vermelho', 'azul', 'verde', 'amarelo', 'roxo', 'branco'];
  var MORSE = { A: '.-', D: '-..', E: '.', G: '--.', I: '..', K: '-.-', M: '--', N: '-.', O: '---', R: '.-.', S: '...', T: '-', U: '..-', W: '.--' };

  // símbolos com valores: parte do guia vem pronta, parte em conta
  function simbolos(r, n, contas) {
    var v = mistura(faixa(9, 1), r).slice(0, 6), o = mistura(faixa(6), r), certos = o.slice(contas), g = [];
    o.forEach(function (i, k) { if (k >= contas) { g[i] = [i, SIMB[i], '' + v[i]]; return; } var ref = k + 1 < contas ? o[k + 1] : certos[r(certos.length)], d = v[i] - v[ref]; g[i] = [i, SIMB[i], SIMB[ref] + (d > 0 ? ' + ' : ' − ') + Math.abs(d)]; });
    var s = mistura(faixa(6), r).slice(0, n); if (contas && s.indexOf(o[0]) < 0) s[r(n)] = o[0];
    return { guia: g, s: s, r: s.map(function (i) { return v[i]; }).join('') };
  }
  function quadros(r) {                                    // 4 retratos; um tem a data, os outros dizem quantos anos antes ou depois
    var q = mistura(GENTE, r).slice(0, 4), y = 1840 + r(40), an = [y], i; for (i = 1; i < 4; i++) an.push(an[i - 1] + 4 + r(26)); an = mistura(an, r);
    var c = mistura([0, 1, 2, 3], r), txt = []; txt[c[0]] = 'Pintado em ' + an[c[0]] + '.';
    for (i = 1; i < 4; i++) { var ref = c[r(i)], d = an[c[i]] - an[ref]; txt[c[i]] = 'Pintado ' + Math.abs(d) + ' anos ' + (d > 0 ? 'depois' : 'antes') + ' do quadro de ' + q[ref][1] + '.'; }
    return { q: q, txt: txt, ordem: [0, 1, 2, 3].sort(function (a, b) { return an[a] - an[b]; }) };
  }
  function chaves(r) { var n = 4 + r(2); return mistura(faixa(9), r).map(function (v) { return v < n ? 1 : 0; }).join(''); }
  function gira(b, q) { while (q-- > 0) b = b.split('').map(function (x, i) { var l = Math.floor(i / 3), c = i % 3; return b[(2 - c) * 3 + l]; }).join(''); return b; }   // um quarto de volta para a direita
  // ordem por pistas: sorteia frases verdadeiras até sobrar uma só ordem possível e depois tira as que sobram
  function logica(n, r, fr) {
    var P = perms(faixa(n)), c = mistura(faixa(n), r), T = [], i, j;
    for (i = 0; i < n; i++) { T.push({ t: fr.nao(i, (c.indexOf(i) + 1 + r(n - 1)) % n), f: (function (i, k) { return function (p) { return p.indexOf(i) !== k; }; })(i, 0), k: 0 }); for (j = 0; j < n; j++) if (i !== j) { var a = c.indexOf(i), b = c.indexOf(j); if (a < b) T.push({ t: fr.antes(i, j), f: (function (i, j) { return function (p) { return p.indexOf(i) < p.indexOf(j); }; })(i, j) }); if (a + 1 === b) T.push({ t: fr.logo(i, j), f: (function (i, j) { return function (p) { return p.indexOf(i) + 1 === p.indexOf(j); }; })(i, j) }); if (i < j && Math.abs(a - b) > 1) T.push({ t: fr.longe(i, j), f: (function (i, j) { return function (p) { return Math.abs(p.indexOf(i) - p.indexOf(j)) > 1; }; })(i, j) }); } }
    T = T.filter(function (x) { return x.k === undefined; }); for (i = 0; i < n; i++) { var k = r(n); if (c[k] !== i) T.push({ t: fr.nao(i, k), f: (function (i, k) { return function (p) { return p[k] !== i; }; })(i, k) }); }
    T = mistura(T, r); var S = [], L = P; T.some(function (x) { var N = L.filter(x.f); if (N.length < L.length) { S.push(x); L = N; } return L.length === 1; });
    for (i = S.length - 1; i >= 0; i--) { var M = S.slice(0, i).concat(S.slice(i + 1)); if (P.filter(function (p) { return M.every(function (x) { return x.f(p); }); }).length === 1) S = M; }
    return { r: c.join(''), t: S.map(function (x) { return x.t; }) };
  }
  function fios(r, n) {
    var L = logica(n, r, { nao: function (i, k) { return 'O fio ' + COR[i] + ' não vai no ' + (k + 1) + '.'; }, antes: function (i, j) { return 'O ' + COR[i] + ' vem antes do ' + COR[j] + '.'; }, logo: function (i, j) { return 'O ' + COR[i] + ' vem logo antes do ' + COR[j] + '.'; }, longe: function (i, j) { return 'O ' + COR[i] + ' e o ' + COR[j] + ' não são vizinhos.'; } });
    return { t: L.t, w: { k: 'ord', n: n, o: faixa(n).map(function (i) { return ['cor', i, COR[i]]; }) }, r: L.r };
  }
  function barris(r, n) {
    var N = mistura(['Vinho', 'Azeite', 'Mel', 'Sal', 'Café', 'Arroz'], r).slice(0, n), b = function (i) { return 'O de ' + N[i].toLowerCase(); }, d = function (i) { return 'o de ' + N[i].toLowerCase(); };
    var L = logica(n, r, { nao: function (i, k) { return b(i) + (k === 0 ? ' não é o mais leve.' : k === n - 1 ? ' não é o mais pesado.' : ' não é o ' + (k + 1) + 'º mais leve.'); }, antes: function (i, j) { return b(i) + ' pesa menos que ' + d(j) + '.'; }, logo: function (i, j) { return b(j) + ' é o próximo mais pesado depois d' + d(i) + '.'; }, longe: function (i, j) { return 'Entre ' + d(i) + ' e ' + d(j) + ' há pelo menos um barril.'; } });
    return { t: L.t, w: { k: 'ord', n: n, o: N.map(function (x, i) { return ['bar', i, x]; }) }, r: L.r };
  }
  function placar(c, t) { var a = 0, b = 0; for (var i = 0; i < 3; i++) if (c[i] === t[i]) a++; else if (c.indexOf(t[i]) >= 0) b++; return [a, b]; }
  function senha(r) {
    var T = [], i, j, k; for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) for (k = 0; k < 10; k++) if (i !== j && j !== k && i !== k) T.push('' + i + j + k);
    var c = T[r(T.length)], L = T, d = []; while (L.length > 1 && d.length < 5) { var t = T[r(T.length)], p = placar(c, t); if (t === c || p[0] === 2) continue; var N = L.filter(function (x) { var q = placar(x, t); return q[0] === p[0] && q[1] === p[1]; }); if (N.length >= L.length * .8) continue; L = N; d.push([t, p[0], p[1]]); }
    return L.length > 1 ? senha(r) : { d: [['p', 'São 3 números diferentes. Descubra pelas tentativas de quem já errou:'], ['tent', d]], w: { k: 'num', n: 3 }, r: c };
  }
  function sonar(r) {                                      // a coluna vem de um ponto, a linha vem de outro
    var M = ['Farol', 'Ilha', 'Baleia', 'Naufrágio', 'Porto'], DE = ['do Farol', 'da Ilha', 'da Baleia', 'do Naufrágio', 'do Porto'], cel = mistura(faixa(36), r), pos = cel.slice(0, 5), a = r(5), b = (a + 1 + r(4)) % 5, alvo, i; for (i = 5; i < 36; i++) { alvo = cel[i]; if (alvo % 6 !== pos[a] % 6 && Math.floor(alvo / 6) !== Math.floor(pos[b] / 6)) break; }
    var dx = alvo % 6 - pos[a] % 6, dy = Math.floor(alvo / 6) - Math.floor(pos[b] / 6), c = function (n) { n = Math.abs(n); return n + (n > 1 ? ' casas ' : ' casa '); };
    return { t: ['A saída segura fica ' + c(dx) + (dx > 0 ? 'à direita' : 'à esquerda') + ' da coluna ' + DE[a] + '.', 'E ' + c(dy) + (dy > 0 ? 'abaixo' : 'acima') + ' da linha ' + DE[b] + '.'], w: { k: 'mapa', m: pos.map(function (p, i) { return [p, M[i]]; }) }, r: '' + alvo };
  }
  function luzes(r, n) {                                   // tocar vira a casa e as vizinhas; a resposta é ficar tudo aceso
    var b = faixa(9).map(function () { return 1; }), t = mistura(faixa(9), r).slice(0, n); t.forEach(function (i) { vira(b, i); }); return b.every(Boolean) ? luzes(r, n) : { w: { k: 'luz', b: b.join('') }, r: '111111111' };
  }
  function vira(b, i) { [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var x = i % 3 + d[0], y = Math.floor(i / 3) + d[1]; if (x >= 0 && x < 3 && y >= 0 && y < 3) b[y * 3 + x] ^= 1; }); }
  function valvulas(r) {
    var v = [1 + r(8), 1 + r(8), 1 + r(8)], N = ['vermelha', 'amarela', 'azul'], o = mistura([0, 1, 2], r), a = o[0], b = o[1], c = o[2], d = v[a] - v[c];
    return { t: ['A ' + N[a] + ' e a ' + N[b] + ' somam ' + (v[a] + v[b]) + '.', 'A ' + N[b] + ' e a ' + N[c] + ' somam ' + (v[b] + v[c]) + '.', 'As três juntas somam ' + (v[0] + v[1] + v[2]) + '.'], w: { k: 'dial', n: 3, c: [0, 3, 1], rot: ['Vermelha', 'Amarela', 'Azul'] }, r: v.join('') };
  }
  function conta(r) {                                      // três preços por sistema; pede um pedido novo
    var p = mistura(faixa(9, 2), r).slice(0, 3), N = mistura(['café', 'bolo', 'suco', 'pão', 'chá'], r).slice(0, 3), q = function (n, i) { return n + ' ' + N[i] + (n > 1 ? N[i] === 'pão' ? '' : 's' : ''); }; N = N.map(function (x) { return x; });
    function ped(L) { return L.map(function (x) { return q(x[0], x[1]).replace(/(\d) pão/, function (m, d) { return d + (d > 1 ? ' pães' : ' pão'); }); }).join(' + '); } function tot(L) { return L.reduce(function (s, x) { return s + x[0] * p[x[1]]; }, 0); }
    var a = [[2, 0]], b = [[1, 0], [2, 1]], c = [[1, 1], [1, 2]], f = [[1 + r(2), 0], [1 + r(2), 1], [2, 2]], t = ('0' + tot(f)).slice(-2);
    return { t: [a, b, c].map(function (L) { return ped(L) + ' = R$ ' + tot(L); }), f: ped(f), w: { k: 'num', n: 2 }, r: t };
  }
  function hora(r) {
    var h = 13 + r(6), m = 5 * r(12), t = h * 60 + m, a = 5 * (3 + r(12)), b = 5 * (4 + r(14)), c = 5 * (2 + r(6)), f = t + a + b - c, H = function (x) { return Math.floor(x / 60) % 24 + 'h' + ('0' + x % 60).slice(-2); }, D = function (x) { return x < 60 ? x + ' minutos' : x === 60 ? '1 hora' : '1 hora e ' + (x - 60) + ' minutos'; };
    return { t: ['Cheguei em casa às ' + H(t) + '.', 'Li por ' + D(a) + '.', 'Depois cozinhei por ' + D(b) + ' e fui jantar.', 'O relógio do hall parou ' + D(c) + ' antes do jantar.'], w: { k: 'hora' }, r: ('0' + Math.floor(f / 60) % 12).slice(-2) + ('0' + f % 60).slice(-2) };
  }
  function formas(r) {
    var p = r(2) ? 1 : -1, a = p > 0 ? 3 + r(2) : 6 + r(2), cor = mistura(faixa(5), r), seq = [0, 1, 2].map(function (i) { return [a + i * p, cor[i % 2]]; }), f = [a + 3 * p, cor[1]], op = [f, [f[0], cor[0]], [seq[2][0], cor[1]], [f[0] === 3 ? 5 : f[0] + p, cor[1]]]; op = mistura(op, r);
    return { d: [['seq', seq], ['p', 'Qual vem agora?']], w: { k: 'op', o: op }, r: '' + op.indexOf(f) };
  }
  function caso(r, np) {                                   // quem, onde e com o quê: só uma combinação fecha
    var L = ['Bagagem', 'Cabines', 'Restaurante'], O = ['chapéu', 'guarda-chuva', 'cachecol'], em = ['na Bagagem', 'nas Cabines', 'no Restaurante'], P3 = perms([0, 1, 2]), l = P3[r(6)], o = P3[r(6)], T = [], S = [], W = [], i, j;
    P3.forEach(function (a) { P3.forEach(function (b) { W.push([a, b]); }); });
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) (function (i, j) {
      if (l[i] !== j) T.push([np[i][1] + ' não estava ' + em[j] + '.', function (w) { return w[0][i] !== j; }]); if (o[i] !== j) T.push([np[i][1] + ' não usava ' + O[j] + '.', function (w) { return w[1][i] !== j; }]);
      var q = l.indexOf(i); if (o[q] === j) T.push(['Quem estava ' + em[i] + ' usava ' + O[j] + '.', function (w) { return w[1][w[0].indexOf(i)] === j; }]); else T.push(['Quem estava ' + em[i] + ' não usava ' + O[j] + '.', function (w) { return w[1][w[0].indexOf(i)] !== j; }]);
    })(i, j);
    var R = W; mistura(T, r).some(function (x) { var N = R.filter(x[1]); if (N.length < R.length) { S.push(x); R = N; } return R.length === 1; });
    for (i = S.length - 1; i >= 0; i--) { var M = S.slice(0, i).concat(S.slice(i + 1)); if (W.filter(function (w) { return M.every(function (x) { return x[1](w); }); }).length === 1) S = M; }
    var k = r(3), t = S.map(function (x) { return x[0]; }); t.push(r(2) ? 'Quem pegou a chave estava ' + em[l[k]] + '.' : 'Quem pegou a chave usava ' + O[o[k]] + '.');
    return { t: t, w: { k: 'caso', a: [np.map(function (x) { return x[1]; }), L, O] }, r: '' + k + l[k] + o[k] };
  }
  function reparte(t, n) { var o = faixa(n).map(function () { return []; }); t.forEach(function (x, i) { o[i % n].push(x); }); return o; }
  function lista(t) { return ['lista', t]; }

  // ==================================================================== as fases
  // salas: [nome, x, y, largura, altura, y do corredor livre]; portas: [sala, sala, x, y, x, y, tranca]; lug: [nome, sala, onde o boneco para (x, y), onde fica o marcador (x, y)]
  var F0 = {
    museu: {
      nome: 'Museu à noite', sub: 'Para começar', tempo: 720, ini: 4, saida: 'saida', fim: 'A saída do museu abriu!',
      salas: [['Egito', 40, 136, 600, 410, 500], ['Dinossauros', 676, 136, 700, 410, 495], ['Cofre', 1412, 136, 468, 410, 440], ['Galeria', 40, 600, 720, 440, 805], ['Entrada', 796, 600, 580, 440, 860], ['Energia', 1412, 600, 468, 440, 870]],
      portas: [[0, 1, 618, 400, 698, 400], [3, 4, 738, 862, 820, 862], [4, 5, 1352, 862, 1438, 862], [1, 4, 1055, 510, 1055, 712], [1, 2, 1352, 400, 1438, 400, 'cofre']],
      lug: { sarcofago: ['Sarcófago', 0, 375, 482, 375, 380], vaso1: ['Vaso da esquerda', 0, 90, 385, 90, 300], vaso2: ['Vaso do meio', 0, 190, 385, 190, 300], vaso3: ['Vaso da direita', 0, 560, 385, 560, 300], esqueleto: ['Esqueleto', 1, 960, 480, 972, 320], planta1: ['Planta da esquerda', 1, 722, 345, 720, 262], planta2: ['Planta da direita', 1, 1290, 345, 1300, 262], cofre: ['Porta do cofre', 1, 1320, 440, 1330, 400], livro: ['Livro antigo', 2, 1650, 415, 1650, 330], ordem: ['Painel dos lasers', 3, 120, 755, 120, 668], quadro1: ['Quadro 1', 3, 262, 755, 262, 750], quadro2: ['Quadro 2', 3, 396, 755, 396, 750], quadro3: ['Quadro 3', 3, 530, 755, 530, 750], quadro4: ['Quadro 4', 3, 664, 755, 664, 750], banco: ['Banco', 3, 560, 970, 560, 890], lanterna: ['Pedestal', 3, 185, 975, 185, 900], monitor: ['Monitor do balcão', 4, 891, 826, 891, 690], guia: ['Guia do Egito', 4, 1215, 745, 1215, 660], lixeira: ['Lixeira', 4, 1330, 760, 1344, 690], saida: ['Saída', 4, 1090, 985, 1090, 1010], disjuntores: ['Quadro de energia', 5, 1530, 760, 1530, 664] },
      trancas: [['egito', 'Egito'], ['galeria', 'Galeria'], ['dino', 'Dinos'], ['energia', 'Energia'], ['cofre', 'Cofre'], ['saida', 'Saída']],
      gera: function (r, D) {
        var s = simbolos(r, D ? 5 : 4, D ? 4 : 2), q = quadros(r), dj = chaves(r), b = mistura(['vaso1', 'vaso2', 'vaso3', 'planta1', 'planta2', 'lixeira', 'banco'], r), P = {}, I = {};
        b.forEach(function (k, i) { P[k] = { k: 'busca' }; I[k] = i < 3 ? 'osso' : i === 3 ? 'tempo' : null; }); var volta = r(2), ini = (volta ? q.ordem.slice().reverse() : q.ordem).map(function (i) { return q.q[i][1].charAt(0); });
        P.sarcofago = { k: 'tranca', f: 'egito', num: 1, da: 'pilha', msg: 'O sarcófago abriu! Tem uma pilha dentro', d: [['p', 'Símbolos na tampa, nesta ordem:'], ['tiras', s.s]], w: { k: 'num', n: s.s.length }, r: s.r, h: ['O cartaz da Entrada diz quanto vale cada símbolo.', 'No cartaz, comece pelos símbolos que já têm número e use esses números nas contas.'] };
        P.guia = { k: 'info', d: [['p', 'Quanto vale cada símbolo:'], ['guia', s.guia]] };
        q.q.forEach(function (x, i) { P['quadro' + (i + 1)] = { k: 'info', d: [['ret', x[0], 'Retrato de ' + x[1]], ['pista', q.txt[i]]] }; });
        P.ordem = { k: 'tranca', f: 'galeria', num: 1, msg: 'Os lasers desligaram!', d: [['p', 'Toque do quadro pintado primeiro até o pintado por último.']], w: { k: 'ord', n: 4, o: q.q.map(function (x) { return ['ret', x[0], x[1]]; }) }, r: q.ordem.join(''), h: ['Um dos quadros tem a data. Os outros dizem quantos anos antes ou depois.', 'O primeiro a ser pintado foi o de ' + q.q[q.ordem[0]][1] + '.'] };
        P.lanterna = { k: 'pega', da: 'lanterna', precisa: 'galeria', sem: 'Os lasers não deixam passar' };
        P.esqueleto = { k: 'usa', f: 'dino', num: 1, item: 'osso', n: 3, msg: 'O esqueleto está completo!', d: [['p', 'Alguém escondeu 3 ossos pelo museu. Procurem nos vasos, nas plantas, na lixeira e no banco.']], h: ['Faltam ossos do dinossauro. Procurem nos marcadores laranja.'] };
        P.monitor = { k: 'info', d: [['pista', D ? 'O monitor caiu de lado: gire o desenho um quarto de volta para a direita.' : 'O monitor está de cabeça para baixo!'], ['grade', D ? gira(dj, 3) : gira(dj, 2)]] };
        P.disjuntores = { k: 'tranca', f: 'energia', num: 1, item: 'luz', sem: 'Escuro demais. Falta uma lanterna acesa', msg: 'A energia do cofre voltou!', d: [['p', 'Ligue as chaves certas. O desenho está em algum monitor.']], w: { k: 'gra' }, r: dj, h: ['O monitor do balcão mostra as chaves, mas está virado.', 'Desenhem num papel o que o monitor mostra e virem o papel.'] };
        P.cofre = { k: 'tranca', f: 'cofre', precisa: 'energia', sem: 'O cofre está sem energia', msg: 'O cofre abriu! Tem um livro lá dentro', d: [['p', 'Cada sala resolvida deu um número para alguém. A porta quer nesta ordem, da esquerda para a direita:']], nums: 1, h: ['Cada número está no celular de quem resolveu a sala.', 'Digitem seguindo o nome embaixo de cada casa, não a ordem em que resolveram.'] };
        P.livro = { k: 'info', d: [['pista', '“A saída abre com a primeira letra do nome de cada retrato da Galeria.”'], ['pista', volta ? '“Comece pelo quadro pintado por último e volte até o pintado primeiro.”' : '“Comece pelo quadro pintado primeiro e vá até o pintado por último.”']] };
        P.saida = { k: 'tranca', f: 'saida', precisa: 'cofre', sem: 'A senha da saída está no cofre', d: [['p', 'A porta pede uma senha de 4 letras.']], w: { k: 'let', n: 4, l: mistura(ini.concat(mistura('AEGHILOPUV'.split(''), r).slice(0, 4)), r) }, r: ini.join(''), h: ['O livro do cofre explica a senha.', volta ? 'É a mesma ordem dos lasers, só que ao contrário.' : 'É a mesma ordem dos lasers.'] };
        return { P: P, I: I, num: ['egito', 'galeria', 'dino', 'energia'] };
      }
    },
    submarino: {
      nome: 'Submarino furado', sub: 'Difícil', tempo: 840, ini: 2, saida: 'escotilha', fim: 'A escotilha abriu! Todos para cima',
      salas: [['Máquinas', 96, 164, 430, 360, 400], ['Cozinha', 544, 164, 410, 360, 440], ['Dormitório', 972, 164, 410, 360, 440], ['Ponte', 1400, 164, 424, 360, 430], ['Baterias', 96, 646, 430, 360, 775], ['Carga', 544, 646, 410, 360, 945], ['Rádio', 972, 646, 410, 360, 880], ['Torpedos', 1400, 646, 424, 360, 795], ['', 96, 538, 1728, 92, 590]],
      portas: [[0, 8, 345, 490, 345, 590, 'baterias'], [1, 8, 785, 490, 785, 590], [2, 8, 1215, 490, 1215, 590], [3, 8, 1635, 490, 1635, 590], [4, 8, 345, 690, 345, 590, 'radio'], [5, 8, 785, 690, 785, 590], [6, 8, 1215, 690, 1215, 590], [7, 8, 1635, 690, 1635, 590]],
      lug: { valvulas: ['Válvulas', 0, 385, 345, 385, 262], alav1: ['Alavanca das máquinas', 0, 250, 400, 200, 360], fogao: ['Fogão', 1, 700, 400, 700, 270], avisos: ['Quadro de avisos', 1, 880, 300, 880, 200], tabela: ['Tabela na parede', 2, 1260, 385, 1260, 200], cama1: ['Cama da esquerda', 2, 1080, 385, 1080, 300], cama2: ['Cama da direita', 2, 1330, 385, 1255, 305], sonar: ['Sonar', 3, 1575, 370, 1575, 290], manual: ['Manual de bordo', 3, 1450, 420, 1446, 400], escotilha: ['Escotilha', 3, 1755, 400, 1755, 320], fios: ['Baterias', 4, 420, 790, 400, 868], caixa1: ['Caixa de cima', 5, 660, 815, 622, 762], caixa2: ['Caixa do meio', 5, 735, 815, 718, 762], caixa3: ['Caixa da direita', 5, 892, 820, 892, 762], caixa4: ['Caixa de baixo', 5, 622, 920, 622, 850], manometro: ['Painel de pressão', 5, 815, 750, 815, 680], radio: ['Rádio', 6, 1085, 840, 1085, 764], carta: ['Carta náutica', 7, 1560, 760, 1540, 682], alav2: ['Alavanca dos torpedos', 7, 1720, 790, 1755, 750] },
      trancas: [['radio', 'Rádio'], ['baterias', 'Baterias'], ['valvulas', 'Válvulas'], ['rota', 'Sonar'], ['pressao', 'Pressão'], ['escotilha', 'Escotilha']], cor: 1,
      gera: function (r, D) {
        var P = {}, I = {}, b = mistura(['caixa1', 'caixa2', 'caixa3', 'caixa4', 'cama1', 'cama2', 'fogao'], r), L = mistura(Object.keys(MORSE), r), pal = L.slice(0, D ? 5 : 4), f = fios(r, D ? 6 : 5), v = valvulas(r), s = sonar(r), fp = reparte(f.t, 2), vp = v.t;
        b.forEach(function (k, i) { P[k] = { k: 'busca' }; I[k] = ['fusivel', 'manivela', 'tempo'][i] || null; });
        P.tabela = { k: 'info', d: [['p', 'Código Morse. Ponto é curto, traço é comprido.'], ['tab', L.slice(0, 10).sort().map(function (x) { return [x, MORSE[x]]; })]] };
        P.radio = { k: 'tranca', f: 'radio', num: 1, item: 'fusivel', gasta: 1, sem: 'O rádio está sem fusível', msg: 'Mensagem entendida! A porta das Baterias abriu', d: [['p', 'A mesma mensagem se repete sem parar:'], ['morse', pal.map(function (x) { return MORSE[x]; })]], w: { k: 'let', n: pal.length, l: L.slice(0, 10).sort() }, r: pal.join(''), h: ['No Dormitório há uma tabela com as letras do rádio.', 'Quem está no rádio fala “ponto, traço…” e quem está na tabela diz a letra.'] };
        P.avisos = { k: 'info', d: [['p', 'Recado do eletricista, parte 1:'], lista(fp[0])] }; P.manual = { k: 'info', d: [['p', 'Recado do eletricista, parte 2:'], lista(fp[1])] };
        P.fios = { k: 'tranca', f: 'baterias', num: 1, msg: 'Energia! As Máquinas abriram e o sonar ligou', d: [['p', 'Ligue os fios na ordem certa, do 1 ao ' + f.w.n + '.']], w: f.w, r: f.r, h: ['O recado do eletricista está dividido: metade na Cozinha, metade na Ponte.', 'O fio número 1 é o ' + COR[+f.r[0]] + '.'] };
        P.manometro = { k: 'info', d: [['p', 'Pressão certa das válvulas:'], lista(vp)] };
        P.valvulas = { k: 'tranca', f: 'valvulas', num: 1, item: 'manivela', sem: 'Falta uma manivela para girar', msg: 'A água parou de subir!', d: [['p', 'Gire cada válvula até a pressão certa.']], w: v.w, r: v.r, h: ['O painel de pressão fica na Carga.', 'As três juntas menos duas delas dá a que falta.'] };
        P.carta = { k: 'info', d: [['p', 'Anotado na carta:'], lista(s.t)] };
        P.sonar = { k: 'tranca', f: 'rota', num: 1, precisa: 'baterias', sem: 'O sonar está sem energia', msg: 'Rota traçada!', d: [['p', 'Marque a saída segura.']], w: s.w, r: s.r, h: ['A carta náutica fica na sala dos Torpedos.', 'Ache primeiro a coluna, depois a linha.'] };
        P.alav1 = { k: 'alav', f: 'pressao', num: 1, precisa: 'valvulas', sem: 'Travada. Primeiro acertem as válvulas', msg: 'A pressão igualou!', h: ['Há duas alavancas: uma nas Máquinas e outra nos Torpedos. Puxem ao mesmo tempo.'] }; P.alav2 = P.alav1;
        P.escotilha = { k: 'tranca', f: 'escotilha', d: [['p', 'Cada conserto acendeu uma luz no celular de alguém. A escotilha quer as cores nesta ordem, da esquerda para a direita:']], nums: 1, h: ['Cada cor está no celular de quem fez o conserto.'] };
        return { P: P, I: I, num: ['radio', 'baterias', 'valvulas', 'rota', 'pressao'], fotos: {} };
      }
    },
    casa: {
      nome: 'Casa do professor', sub: 'Mais difícil', tempo: 900, ini: 4, saida: 'porta', fim: 'A porta da frente abriu!',
      salas: [['Biblioteca', 40, 136, 620, 430, 515], ['Sala de jantar', 696, 136, 620, 430, 515], ['Estufa', 1352, 136, 528, 430, 392], ['Porão', 40, 620, 460, 420, 770], ['Hall', 536, 620, 780, 420, 835], ['Quarto', 1352, 620, 528, 420, 930]],
      portas: [[0, 1, 638, 400, 720, 400], [1, 2, 1296, 400, 1372, 400], [1, 4, 965, 530, 965, 712], [4, 5, 1296, 862, 1380, 862], [0, 3, 440, 530, 440, 712, 'estante']],
      lug: { estante1: ['Estante da esquerda', 0, 320, 345, 320, 205], estante: ['Estante da direita', 0, 520, 345, 520, 205], diario: ['Diário na mesa', 0, 195, 505, 182, 430], mesa: ['Mesa posta', 1, 1006, 505, 1006, 395], bilhete: ['Bilhete na parede', 1, 1240, 290, 1240, 172], planta1: ['Vaso da esquerda', 2, 1440, 375, 1440, 290], planta2: ['Vaso do meio', 2, 1540, 375, 1540, 290], planta3: ['Vaso da direita', 2, 1800, 375, 1800, 290], flores: ['Canteiro de flores', 2, 1670, 375, 1670, 290], barris: ['Barris', 3, 205, 785, 205, 860], adega: ['Anotações da adega', 3, 330, 750, 330, 660], relogio: ['Relógio de pé', 4, 755, 800, 755, 725], armario: ['Armário', 4, 1195, 810, 1195, 700], tapete: ['Tapete', 4, 850, 900, 926, 900], porta: ['Porta da frente', 4, 926, 985, 926, 1015], cama: ['Cama', 5, 1535, 915, 1535, 800], espelho: ['Espelho', 5, 1805, 850, 1805, 745] },
      trancas: [['relogio', 'Relógio'], ['estante', 'Estante'], ['armario', 'Armário'], ['flores', 'Flores'], ['barris', 'Barris'], ['porta', 'Porta']],
      gera: function (r, D) {
        var P = {}, I = {}, b = mistura(['estante1', 'planta1', 'planta2', 'planta3', 'tapete'], r), h = hora(r), liv = mistura(faixa(6), r), pr = mistura(faixa(6), r).slice(0, 4), c0 = r(4), sen = r(2) ? 1 : 3, esp = faixa(4).map(function () { return 1 + r(8); }), dif = r(2) ? 1 : -1, l = luzes(r, D ? 4 : 3), w = barris(r, D ? 6 : 5), wp = reparte(w.t, 2), LADO = ['de cima', 'da direita', 'de baixo', 'da esquerda'];
        b.forEach(function (k, i) { P[k] = { k: 'busca' }; I[k] = ['vela', 'tempo'][i] || null; });
        P.diario = { k: 'info', d: [['p', 'Última página do diário:'], lista(h.t)] };
        P.relogio = { k: 'tranca', f: 'relogio', num: 1, da: 'fosforo', msg: 'O relógio abriu! Tinha fósforos dentro', d: [['p', 'O relógio parou. Acerte a hora em que ele parou.']], w: h.w, r: h.r, h: ['O diário na Biblioteca conta o que o professor fez naquele dia.', 'Some os tempos até o jantar e depois volte o quanto o relógio parou antes.'] };
        P.mesa = { k: 'info', d: [['p', 'Quatro pratos, cada um com um desenho:'], ['pratos', pr]] };
        P.bilhete = { k: 'info', d: [['pista', '“Sirva primeiro o prato ' + LADO[c0] + ' e siga no sentido ' + (sen === 1 ? 'do relógio' : 'contrário ao do relógio') + '. Os livros gostam da mesma ordem.”']] };
        P.estante = { k: 'tranca', f: 'estante', num: 1, msg: 'A estante girou! Abriu uma passagem para o Porão', d: [['p', 'Puxe 4 livros na ordem certa.']], w: { k: 'ord', n: 4, o: liv.map(function (s, i) { return ['liv', s, SIMB[s], i]; }) }, r: faixa(4).map(function (i) { return liv.indexOf(pr[(c0 + i * sen) % 4]); }).join(''), h: ['Os desenhos dos livros também aparecem nos pratos da Sala de jantar.', 'O bilhete na parede da Sala de jantar diz por qual prato começar.'] };
        P.espelho = { k: 'info', item: 'velac', sem: 'Escuro demais. Falta uma vela acesa', d: [['p', 'Alguém escreveu ao contrário no vidro:'], ['espelho', esp.join(' ') + '|' + (dif > 0 ? 'mais 1 em cada' : 'menos 1 em cada')]] };
        P.armario = { k: 'tranca', f: 'armario', num: 1, da: 'regador', msg: 'O armário abriu! Tem um regador', d: [['p', 'Cadeado de 4 números.']], w: { k: 'num', n: 4 }, r: esp.map(function (x) { return x + dif; }).join(''), h: ['O número está no espelho do Quarto, mas lá está escuro.', 'Leia o espelho da direita para a esquerda e faça a conta em cada número.'] };
        P.flores = { k: 'tranca', f: 'flores', num: 1, item: 'regador', sem: 'As flores estão secas. Falta um regador', msg: 'As flores abriram!', d: [['p', 'Regar uma flor muda ela e as vizinhas de cima, de baixo e dos lados. Deixe as 9 abertas.']], w: l.w, r: l.r, livre: 1, h: ['Tocar duas vezes na mesma flor não muda nada. Dá para resolver com ' + (D ? 4 : 3) + ' toques.'] };
        P.adega = { k: 'info', d: [['p', 'Pesos dos barris, parte 1:'], lista(wp[0])] }; P.cama = { k: 'info', item: 'velac', sem: 'Escuro demais. Falta uma vela acesa', d: [['p', 'Embaixo do travesseiro. Pesos dos barris, parte 2:'], lista(wp[1])] };
        P.barris = { k: 'tranca', f: 'barris', num: 1, msg: 'Os barris rolaram para o lugar!', d: [['p', 'Toque nos barris do mais leve ao mais pesado.']], w: w.w, r: w.r, h: ['Os pesos estão anotados em dois lugares: no Porão e embaixo do travesseiro no Quarto.', 'O mais leve é o de ' + w.w.o[+w.r[0]][2].toLowerCase() + '.'] };
        P.porta = { k: 'tranca', f: 'porta', d: [['p', 'A porta quer o número de cada enigma, nesta ordem, da esquerda para a direita:']], nums: 1, h: ['Cada número está no celular de quem resolveu.'] };
        return { P: P, I: I, num: ['relogio', 'estante', 'armario', 'flores', 'barris'] };
      }
    },
    trem: {
      nome: 'Trem noturno', sub: 'O mais difícil', tempo: 900, ini: 0, saida: 'freio', fim: 'O trem parou! Vocês escaparam',
      salas: [['Bagagem', 30, 232, 336, 708, 622], ['Cabines', 402, 232, 336, 708, 655], ['Restaurante', 774, 232, 336, 708, 685], ['Salão', 1146, 232, 336, 708, 640], ['Locomotiva', 1518, 232, 336, 708, 580]],
      portas: [[0, 1, 345, 615, 422, 615], [1, 2, 716, 615, 790, 615], [2, 3, 1090, 615, 1166, 615], [3, 4, 1462, 615, 1536, 615, 'caso']],
      lug: { mala: ['Mala roxa', 0, 130, 800, 130, 866], mala1: ['Mala marrom', 0, 190, 440, 120, 372], mala2: ['Mala azul', 0, 265, 440, 265, 380], mala3: ['Mala vermelha', 0, 110, 545, 110, 470], mala4: ['Mala verde', 0, 285, 570, 285, 495], cama1: ['Cama de cima', 1, 655, 420, 510, 372], cama2: ['Cama do meio', 1, 655, 560, 510, 522], cama3: ['Cama de baixo', 1, 655, 840, 510, 822], susp1: ['Suspeito', 1, 620, 735, 690, 715], mesa1: ['Mesa da frente', 2, 950, 480, 870, 385], mesa2: ['Mesa do meio', 2, 950, 600, 870, 565], mesa3: ['Mesa do fundo', 2, 870, 755, 870, 818], balcao: ['Balcão', 2, 1040, 510, 1035, 400], susp2: ['Suspeito', 2, 985, 830, 1055, 810], piano: ['Piano', 3, 1255, 455, 1255, 372], poltrona: ['Poltrona', 3, 1405, 530, 1405, 415], caderno: ['Mesa verde', 3, 1300, 735, 1300, 800], susp3: ['Suspeito', 3, 1370, 690, 1440, 690], freio: ['Painel do trem', 4, 1685, 455, 1685, 368], caldeira: ['Caldeira', 4, 1655, 730, 1765, 705] },
      trancas: [['mala', 'Mala'], ['piano', 'Piano'], ['conta', 'Conta'], ['caso', 'Culpado'], ['caldeira', 'Caldeira'], ['freio', 'Freio']], npc: 1,
      gera: function (r, D, np) {
        var P = {}, I = {}, b = mistura(['mala1', 'mala2', 'mala3', 'mala4', 'cama1', 'cama3'], r), s = senha(r), c = conta(r), k = caso(r, np), kp = reparte(k.t, 5), N = ['dó', 'ré', 'mi', 'fá', 'sol', 'lá', 'si'], mel = faixa(D ? 7 : 5).map(function () { return r(7); }).join('');
        b.forEach(function (q, i) { P[q] = { k: 'busca' }; I[q] = ['carvao', 'carvao', 'carvao', 'tempo'][i] || null; });
        P.mala = { k: 'tranca', f: 'mala', num: 1, msg: 'A mala abriu!', d: s.d, w: s.w, r: s.r, h: ['“Fora do lugar” quer dizer que o número existe, mas em outra posição.', 'Comecem pela tentativa com menos acertos e risquem os números dela.'] };
        P.cama2 = { k: 'info', d: [['p', 'Uma partitura esquecida na cama:'], ['pauta', mel.split('').map(Number)]] };
        P.piano = { k: 'tranca', f: 'piano', num: 1, msg: 'O piano destravou uma gaveta!', d: [['p', 'Toque a música da partitura: ' + mel.length + ' notas.'], ['legenda', 1]], w: { k: 'piano', n: mel.length, rot: N }, r: mel, h: ['A partitura está na cama do meio das Cabines.', 'A linha de baixo da partitura é a nota mi. Cada passo para cima é a próxima tecla.'] };
        c.t.forEach(function (t, i) { P['mesa' + (i + 1)] = { k: 'info', d: [['p', 'Comanda esquecida na mesa:'], ['pista', t]] }; });
        P.balcao = { k: 'tranca', f: 'conta', num: 1, msg: 'Conta paga!', d: [['p', 'Quanto custa este pedido?'], ['pista', c.f]], w: c.w, r: c.r, h: ['As comandas das três mesas mostram os preços.', 'Comecem pela comanda que só tem um tipo de coisa.'] };
        np.forEach(function (x, i) { P['susp' + (i + 1)] = { k: 'info', t: x[1], d: [['ret', x[0], x[1]], ['pista', kp[i].length ? '“' + kp[i].join(' ') + '”' : '“Eu não vi nada.”']] }; });
        P.poltrona = { k: 'info', d: [['p', 'Bilhetes do maquinista:'], lista(kp[3].concat(kp[4]).concat('Cada um estava num vagão diferente, com um objeto diferente.'))] };
        P.caderno = { k: 'tranca', f: 'caso', msg: 'Caso resolvido! A Locomotiva abriu', d: [['p', 'Quem pegou a chave da Locomotiva? Todos dizem a verdade.']], w: k.w, r: k.r, h: ['Conversem com os três suspeitos e leiam os bilhetes na poltrona.', 'Façam uma tabela: pessoa, vagão e objeto. Risquem o que não pode.'] };
        P.caldeira = { k: 'usa', f: 'caldeira', num: 1, item: 'carvao', n: 3, msg: 'A caldeira pegou fogo!', d: [['p', 'A caldeira apagou. Tragam 3 pedaços de carvão. Procurem nas malas e nas camas.']], h: ['Procurem carvão nos marcadores laranja.'] };
        P.freio = { k: 'tranca', f: 'freio', precisa: 'caldeira', sem: 'Sem vapor o freio não anda', d: [['p', 'Cada enigma deu um número para alguém. O freio quer nesta ordem, da esquerda para a direita:']], nums: 1, h: ['Cada número está no celular de quem resolveu.'] };
        return { P: P, I: I, num: ['mala', 'piano', 'conta', 'caldeira'] };
      }
    }
  };
  var ORDEM = ['museu', 'submarino', 'casa', 'trem'];
  function gera(fase, sd, D, np) {
    var r = sorte(sd), F = F0[fase], K = F.gera(r, D, np || [['nonna', 'Nonna'], ['nelson', 'Nelson'], ['chico', 'Chico']]), n = K.num.length, vg = mistura(faixa(n), r); K.val = F.cor ? faixa(n).map(function () { return r(5); }) : faixa(n).map(function () { return r(10); });
    var s = K.P[F.nums || (fase === 'museu' ? 'cofre' : F.saida)], N = {}; F.trancas.forEach(function (t) { N[t[0]] = t[1]; }); s.w = { k: F.cor ? 'cores' : 'num', n: n, rot: vg.map(function (i) { return N[K.num[i]]; }) }; s.r = vg.map(function (i) { return K.val[i]; }).join(''); K.nome = N; return K;
  }

  // ---- individual: 8 portas, as mesmas para todos no tipo, com respostas diferentes
  var SOLO = [['Qual vem agora?', formas], ['Símbolos', function (r) { var s = simbolos(r, 4, 3); return { d: [['tiras', s.s], ['guia', s.guia]], w: { k: 'num', n: 4 }, r: s.r }; }], ['Quadros', function (r) { var q = quadros(r); return { d: [lista(q.txt.map(function (x, i) { return q.q[i][1] + ': ' + x; })), ['p', 'Do primeiro a ser pintado ao último:']], w: { k: 'ord', n: 4, o: q.q.map(function (x) { return ['ret', x[0], x[1]]; }) }, r: q.ordem.join('') }; }], ['Planta girada', function (r) { var d = chaves(r); return { d: [['p', 'Gire este desenho um quarto de volta para a direita e ligue as chaves assim:'], ['grade', d]], w: { k: 'gra' }, r: gira(d, 1) }; }], ['Conta do restaurante', function (r) { var c = conta(r); return { d: [lista(c.t), ['p', 'Quanto custa: ' + c.f + '?']], w: c.w, r: c.r }; }], ['Sonar', function (r) { var s = sonar(r); return { d: [lista(s.t)], w: s.w, r: s.r }; }], ['Que horas são?', function (r) { var h = hora(r); return { d: [lista(h.t), ['p', 'Em que hora o relógio parou?']], w: h.w, r: h.r }; }], ['Fios', function (r) { var f = fios(r, 5); return { d: [lista(f.t)], w: f.w, r: f.r }; }], ['Barris', function (r) { var f = barris(r, 5); return { d: [lista(f.t), ['p', 'Do mais leve ao mais pesado:']], w: f.w, r: f.r }; }], ['Flores', function (r) { var l = luzes(r, 3); return { d: [['p', 'Tocar numa flor muda ela e as vizinhas de cima, de baixo e dos lados. Abra as 9.']], w: l.w, r: l.r }; }], ['Senha', senha]], PORTAS_S = 8;
  function solo(tipos, sd, i) { var t = SOLO[tipos[i]], E = t[1](sorte((sd + i * 104729) >>> 0)); E.t = t[0]; return E; }

  // ==================================================================== o jogo
  var JUNTA = [['lanterna', 'pilha', 'luz', 'Lanterna e pilha: agora temos luz!'], ['vela', 'fosforo', 'velac', 'Vela e fósforo: agora temos luz!']];
  var ITEM = { osso: 'Osso', lanterna: 'Lanterna', pilha: 'Pilha', luz: 'Lanterna acesa', fusivel: 'Fusível', manivela: 'Manivela', vela: 'Vela', fosforo: 'Fósforos', velac: 'Vela acesa', regador: 'Regador', carvao: 'Carvão' };
  function Jogo(som) { this.som = som || function () { }; this.fase = 'museu'; this.dif = 'normal'; this.mo = 'junto'; this.etapa = 'sala'; this.js = []; this.t = 0; this.msgN = 0; this.np = null; this.esp = []; this.zera(1); }
  var F = Jogo.prototype;
  F.j = function (u) { return this.js.filter(function (p) { return p.uid === u; })[0]; };
  F.ativos = function () { return this.js.filter(function (p) { return p.on; }); };
  F.zera = function (sd) {
    var s = this; this.sd = sd; this.F = F0[this.fase]; this.K = gera(this.fase, sd, this.dif === 'dificil', this.np); this.ab = {}; this.us = {}; this.vis = {}; this.dono = {}; this.bolsa = []; this.msg = null; this.fuga = 0; this.ganhou = false; this.dk = {}; this.puxou = {}; this.feito = {};
    this.tipos = [0].concat(mistura(faixa(SOLO.length - 1, 1), sorte(sd ^ 77)).slice(0, PORTAS_S - 1).sort(function (a, b) { return a - b; })); this.js = this.js.filter(function (p) { return p.on; }); this.js.forEach(function (p, i) { s.nasce(p, i); }); this.ordemCh = [];
  };
  F.nasce = function (p, i) { p.novo = false; var S = this.F.salas[this.F.ini], n = i % 4; p.lug = i; p.x = S[1] + S[3] / 2 + (n - 1.5) * Math.min(105, S[3] / 5); p.y = S[5] + (i > 3 ? 62 : 0); p.sala = this.F.ini; p.vx = p.vy = p.passo = 0; p.dir = 'frente'; p.esq = false; p.rota = null; p.pn = null; p.pnN = p.pnN || 0; p.msg = null; p.solo = { p: 0, trava: 0, sd: (this.sd + (i + 1) * 7919) >>> 0, fim: 0 }; };
  // quem chega no meio da partida espera e entra quando ela acaba; quem só caiu da internet volta na hora
  F.espera = function (u) { return this.esp.filter(function (x) { return x.uid === u; })[0]; };
  F.libera = function () { var s = this, l = this.esp; this.esp = []; this.soltando = true; l.forEach(function (x) { s.entra(x.uid, x.b); }); this.soltando = false; };
  F.entra = function (u, b) {
    var p = this.j(u), o = this.ativos().concat(this.esp).filter(function (x) { return x.uid !== u; }); if (o.some(function (x) { return x.b === b; })) return { erro: 'Esse boneco já foi escolhido. Pegue outro.', oc: o.map(function (x) { return x.b; }) };
    var E = this.espera(u); if (!p && this.etapa === 'jogo' && !this.soltando && (E || this.ativos().length)) { if (!E && this.js.length + this.esp.length >= MAX) return { erro: 'A sala está cheia: são 8 pessoas no máximo.' }; if (!E) this.esp.push(E = { uid: u }); E.b = b; return { ok: true, esp: true }; }
    if (!p && o.length >= MAX) return { erro: 'A sala está cheia: são 8 pessoas no máximo.' }; var novo = !p; if (!p) { p = { uid: u }; this.js.push(p); this.nasce(p, this.js.length - 1); } p.b = b; p.on = true; if (this.etapa === 'fim' && novo) p.novo = true; return { ok: true };
  };
  F.sai = function (u) {
    this.esp = this.esp.filter(function (x) { return x.uid !== u; }); var p = this.j(u), s = this; if (!p) return; p.on = false; p.rota = null; p.pn = null; if (this.etapa !== 'jogo') this.js = this.js.filter(function (x) { return x !== p; });
    var a = this.ativos()[0]; if (a) Object.keys(this.dono).forEach(function (k) { if (s.dono[k] === u) { s.dono[k] = a.uid; s.avisa(a, 'Você herdou: ' + s.K.nome[k], 'bom'); } });   // ninguém leva um número embora
  };
  F.comeca = function (sd, livres) {
    var n = this.ativos().length; if (!n) return; sd = sd || 1 + Math.floor(Math.random() * 2e9); this.np = null; if (F0[this.fase].npc && livres) this.np = mistura(livres, sorte(sd)).slice(0, 3);
    this.zera(sd); var D = this.dif === 'dificil'; this.total = this.mo === 'solo' ? 720 : Math.round(this.F.tempo * (D ? .8 : 1) * (n === 1 ? 1.35 : n === 2 ? 1.15 : 1)); this.resta = this.total; this.erro = D ? 30 : 15; this.custo = D ? 90 : 45; this.etapa = 'jogo'; this.diz(this.mo === 'solo' ? 'Valendo! Abra as ' + PORTAS_S + ' portas' : 'Valendo! Espalhem-se e contem o que acharem', 'pedido'); this.som('luz');
  };
  F.diz = function (t, k, s) { this.msg = { n: ++this.msgN, t: t, k: k || '', ate: this.t + (s || 3.2) }; };
  F.avisa = function (p, t, k, s) { p.msg = { n: ++this.msgN, t: t, k: k || 'ruim', ate: this.t + (s || 3.2) }; };

  // ---- caminhos: cada sala tem um corredor livre (linha horizontal); as portas ligam os corredores
  F.portaAberta = function (p) { return !p[6] || !!this.ab[p[6]]; };
  F.salaAberta = function (i) { var s = this; return this.rotaSalas(this.F.ini, i) !== null; };
  F.rotaSalas = function (a, b) { var s = this, vem = {}, fila = [a], i; vem[a] = -1; while (fila.length) { var x = fila.shift(); if (x === b) { var l = []; while (x !== a) { l.unshift(vem[x]); var d = this.F.portas[vem[x]]; x = d[0] === x ? d[1] : d[0]; } return l; } this.F.portas.forEach(function (d, k) { if (!s.portaAberta(d)) return; var y = d[0] === x ? d[1] : d[1] === x ? d[0] : -1; if (y >= 0 && vem[y] === undefined) { vem[y] = k; fila.push(y); } }); } return null; };
  F.vai = function (u, id) {
    var p = this.j(u); if (!p || this.etapa !== 'jogo' || this.mo === 'solo' || this.fuga) return; var S = this.F.salas, m = /^sala:(\d)$/.exec(id), L = this.F.lug[id], para = m ? +m[1] : L ? L[1] : -1; if (!S[para] || !S[para][0]) return; p.pn = null;
    if (L) { var P0 = this.K.P[id]; if (P0 && P0.k === 'pega' && P0.precisa && !this.ab[P0.precisa]) { this.som('erro'); return this.avisa(p, P0.sem); } }
    var R = this.rotaSalas(p.sala, para), x = p.x, sala = p.sala, l = [], s = this; if (!R) return this.avisa(p, 'A porta está trancada: ' + S[para][0]); if (m && !R.length) return; if (!R.length && Math.abs(p.x - L[2]) < 8 && Math.abs(p.y - L[3]) < 40) { p.rota = null; return this.chega(p, id); }
    l.push([x, S[sala][5], sala]); R.forEach(function (k) { var d = s.F.portas[k], ida = d[0] === sala, a = ida ? [d[2], d[3]] : [d[4], d[5]], b = ida ? [d[4], d[5]] : [d[2], d[3]], n = ida ? d[1] : d[0]; l.push([a[0], S[sala][5], sala], [a[0], a[1], sala], [b[0], b[1], n], [b[0], S[n][5], n]); sala = n; });
    var f = (p.lug % 4 - 1.5) * 26; if (m) l.push([S[para][1] + S[para][3] / 2 + f * 2, S[para][5], para]); else l.push([L[2] + f * .7, S[para][5], para], [L[2] + f * .7, L[3], para]);
    if (!m && !R.length && Math.abs(p.y - L[3]) < 30) l = [[L[2] + f * .7, L[3], para]]; p.rota = { id: id, l: l };
  };
  F.para = function (u) { var p = this.j(u); if (p) { p.rota = null; p.pn = null; } };
  F.tem = function (i) { return this.bolsa.filter(function (x) { return x === i; }).length; };
  F.ganha = function (i) { var s = this; this.bolsa.push(i); JUNTA.forEach(function (j) { if (s.tem(j[0]) && s.tem(j[1])) { s.tira(j[0]); s.tira(j[1]); s.bolsa.push(j[2]); s.som('luz'); s.diz(j[3], 'bom', 4); } }); };
  F.tira = function (i) { var k = this.bolsa.indexOf(i); if (k >= 0) this.bolsa.splice(k, 1); };
  F.pronto = function (id) { var P = this.K.P[id]; return !P || (P.k === 'busca' || P.k === 'pega' ? !!this.vis[id] : P.f ? !!this.ab[P.f] : false); };
  F.abrePn = function (p, id) { p.pn = id; p.pnN++; this.som('poe'); };
  F.chega = function (p, id) {                             // o boneco chegou no lugar
    var P = this.K.P[id], s = this; if (!P) return; if (this.pronto(id)) return this.avisa(p, 'Nada mais para fazer aqui', 'nada');
    if (P.precisa && !this.ab[P.precisa]) { this.som('erro'); return this.avisa(p, P.sem); }
    if (P.k === 'usa') { if (!this.tem(P.item)) return this.abrePn(p, id); while (this.tem(P.item) && (this.us[id] || 0) < P.n) { this.tira(P.item); this.us[id] = (this.us[id] || 0) + 1; } this.som('poe'); if (this.us[id] >= P.n) this.abre(p, P); else this.avisa(p, 'Faltam ' + (P.n - this.us[id]), 'bom'); return; }
    if (P.item && !this.us[id]) { if (!this.tem(P.item)) { this.som('erro'); return this.avisa(p, P.sem); } this.us[id] = 1; if (P.gasta) this.tira(P.item); this.som('luz'); }
    if (P.k === 'busca') { this.vis[id] = 1; var I = this.K.I[id]; if (I === 'tempo') { this.resta += 30; this.som('luz'); this.diz('Um relógio! Mais 30 segundos', 'bom'); } else if (I) { this.som('pega'); this.diz('Acharam: ' + ITEM[I], 'bom'); this.avisa(p, 'Achou: ' + ITEM[I], 'bom'); this.ganha(I); } else { this.som('lixo'); this.avisa(p, 'Nada aqui', 'nada'); } return; }
    if (P.k === 'pega') { this.vis[id] = 1; this.som('pega'); this.diz('Acharam: ' + ITEM[P.da], 'bom'); return this.ganha(P.da); }
    if (P.k === 'alav') { var n = this.ativos().length, o = id === 'alav1' ? 'alav2' : 'alav1', q = this.puxou[o]; this.puxou[id] = { t: this.t, u: p.uid }; this.som('poe'); if (q && this.t - q.t < (n > 1 ? ALAV : 12) && (n < 2 || q.u !== p.uid)) return this.abre(p, P); this.diz(n > 1 ? 'Alavanca puxada! Puxem a outra já' : 'Alavanca puxada! Corra até a outra', 'pedido', n > 1 ? ALAV : 12); return; }
    this.abrePn(p, id);
  };
  F.abre = function (p, P) {
    var f = P.f, s = this; if (this.ab[f]) return; this.ab[f] = 1; this.som('pronto'); this.ativos().forEach(function (x) { if (x.pn && s.K.P[x.pn].f === f) x.pn = null; }); this.diz(P.msg || this.F.fim, 'bom', 4);
    if (P.num) { this.dono[f] = p.uid; this.avisa(p, this.F.cor ? 'Você ganhou uma cor! Guarde bem' : 'Você ganhou o número ' + this.K.val[this.K.num.indexOf(f)] + '!', 'bom', 5); } if (P.da) this.ganha(P.da);
    if (f === this.F.trancas[this.F.trancas.length - 1][0]) { this.fuga = this.t; var L = this.F.lug[this.F.saida], S = this.F.salas; this.ativos().forEach(function (x) { var R = s.rotaSalas(x.sala, L[1]); s.fuga = 0; s.vai(x.uid, 'sala:' + L[1]); s.fuga = s.t; }); }
  };
  F.responde = function (u, id, txt) {
    var p = this.j(u), P; if (!p || this.etapa !== 'jogo') return; txt = String(txt); if (this.mo === 'solo') return this.respondeSolo(p, id, txt); P = this.K.P[id]; if (!P || !P.r || P.k !== 'tranca' || this.fuga) return; if (this.ab[P.f]) return this.avisa(p, 'Já está aberto', 'nada');
    if (P.precisa && !this.ab[P.precisa] || P.item && !this.us[id]) return this.avisa(p, P.sem); if (txt === P.r) return this.abre(p, P); if (P.livre) return;
    this.resta = Math.max(1, this.resta - this.erro); this.som('erro'); var k = P.w.k, n = 0, i; for (i = 0; i < P.r.length; i++) if (txt[i] === P.r[i]) n++;
    this.avisa(p, 'Não é essa: menos ' + this.erro + ' segundos.' + (this.dif === 'dificil' || ['num', 'let', 'ord', 'cores', 'dial', 'piano'].indexOf(k) < 0 ? '' : n ? ' ' + n + ' de ' + P.r.length + ' no lugar certo.' : ' Nada no lugar certo.'), 'ruim', 6); this.diz('Resposta errada: menos ' + this.erro + ' segundos', 'ruim');
  };
  F.pedeDica = function (u) {
    var p = this.j(u), K = this.K, s = this; if (!p || this.etapa !== 'jogo' || this.fuga) return;
    if (this.mo === 'solo') { var o = p.solo; if (o.trava > 0 || o.fim || o.pulou) return this.avisa(p, o.pulou ? 'Você já pulou uma porta' : 'Espere um pouco'); o.pulou = 1; this.avisa(p, 'Porta pulada! Só vale uma vez', 'bom'); o.trava = 30; return this.passa(p); }
    if (this.resta < this.custo + 5) return this.avisa(p, 'Não há tempo para dica'); var id = null, t = ''; this.F.trancas.some(function (x) { if (s.ab[x[0]]) return false; return Object.keys(K.P).some(function (k) { var P = K.P[k]; if (P.f !== x[0]) return false; if (P.precisa && !s.ab[P.precisa] || !s.salaAberta(s.F.lug[k][1])) return false; id = k; return true; }); }); if (!id) return; var P = K.P[id];
    var falta = P.item && !s.us[id] && !s.tem(P.item) || P.k === 'usa' ? Object.keys(K.I).filter(function (k) { return !s.vis[k] && K.I[k] && (K.I[k] === P.item || JUNTA.some(function (j) { return j[2] === P.item && (j[0] === K.I[k] || j[1] === K.I[k]); })); })[0] : null;
    if (falta && this.dk[id]) { var L = this.F.lug[falta]; t = 'Procurem em: ' + L[0] + ' (' + this.F.salas[L[1]][0] + ').'; } else t = P.h[Math.min(this.dk[id] || 0, P.h.length - 1)]; this.dk[id] = (this.dk[id] || 0) + 1; this.resta -= this.custo; this.som('toca'); this.diz('Dica: ' + t, 'dica', 12);
  };
  F.portaSolo = function (p) { var o = p.solo; if (o.c !== o.p) { o.c = o.p; o.E = solo(this.tipos, o.sd, o.p); } return o.E; };
  F.respondeSolo = function (p, id, txt) { var o = p.solo; if (o.trava > 0 || o.fim || id !== 's' + o.p) return; if (txt === this.portaSolo(p).r) this.passa(p); else { o.trava = 8; this.som('erro'); this.avisa(p, 'Não é essa. Espere 8 segundos'); } };
  F.passa = function (p) { var o = p.solo; o.p++; this.som('pronto'); if (o.p >= PORTAS_S) { o.trava = 0; o.fim = this.total - this.resta; this.ordemCh.push(p.uid); this.diz(this.ordemCh.length + 'º a escapar!', 'bom', 4); } };
  F.ranque = function () { return this.ativos().filter(function (p) { return !p.novo; }).sort(function (a, b) { return (a.solo.fim || 1e9) - (b.solo.fim || 1e9) || b.solo.p - a.solo.p; }); };

  // ---- andamento
  F.move = function (p, dt) {
    var x0 = p.x, y0 = p.y, r = p.rota; if (r) { var f = VEL * dt; while (r.l.length && f > 0) { var q = r.l[0], dx = q[0] - p.x, dy = q[1] - p.y, d = Math.hypot(dx, dy); if (d <= f) { p.x = q[0]; p.y = q[1]; p.sala = q[2]; f -= d; r.l.shift(); } else { p.x += dx / d * f; p.y += dy / d * f; f = 0; } } }
    p.vx = (p.x - x0) / dt; p.vy = (p.y - y0) / dt; var vel = Math.hypot(p.vx, p.vy); if (vel > 30) { p.passo += vel * dt / 80; if (Math.abs(p.vx) > Math.abs(p.vy) * .8) { p.dir = 'lado'; p.esq = p.vx < 0; } else p.dir = p.vy < 0 ? 'costas' : 'frente'; } else p.passo = 0;
    if (r && !r.l.length) { p.rota = null; p.vx = p.vy = p.passo = 0; var L = this.F.lug[r.id]; p.dir = L && L[5] < L[3] ? 'costas' : 'frente'; if (L) this.chega(p, r.id); }
  };
  F.termina = function (ok) { this.etapa = 'fim'; this.ganhou = ok; this.msg = null; this.js.forEach(function (p) { p.rota = null; p.pn = null; p.msg = null; p.vx = p.vy = p.passo = 0; }); this.som(ok ? 'dinheiro' : 'apaga'); };
  F.estrelas = function () { return !this.ganhou ? 0 : this.resta > this.total * .4 ? 3 : this.resta > this.total * .15 ? 2 : 1; };
  F.anda = function (dt) {
    this.t += dt; if (this.etapa !== 'jogo') return; var a = this.ativos(), s = this; if (!a.length) return; if (this.msg && this.t > this.msg.ate) this.msg = null; a.forEach(function (p) { if (p.msg && s.t > p.msg.ate) p.msg = null; if (p.solo.trava > 0) p.solo.trava = Math.max(0, p.solo.trava - dt); });
    if (this.mo !== 'solo') a.forEach(function (p) { s.move(p, dt); }); if (this.fuga) { if (this.t - this.fuga > 4) this.termina(true); return; }
    var r0 = this.resta; this.resta -= dt; if (this.resta <= 0) { this.resta = 0; return this.termina(this.mo === 'solo' && this.ordemCh.length > 0); } if (this.resta < 30 && Math.floor(r0) !== Math.floor(this.resta)) this.som('tique');
    if (this.mo === 'solo' && a.every(function (p) { return p.solo.fim; })) this.termina(true);
  };
  F.ve = function (u) {                                    // o que cada celular precisa saber
    var p = this.j(u), s = this, a = this.ativos(); if (this.espera(u)) return { et: 'espera' }; if (!p) return null; var o = { et: this.etapa, fa: this.fase, di: this.dif, mo: this.mo, adm: a[0] === p, js: a.map(function (x) { return x.b; }) };
    if (this.etapa === 'sala') return o; if (this.etapa === 'fim') { o.ok = this.ganhou; o.es = this.estrelas(); o.t = Math.round(this.resta); if (this.mo === 'solo') o.rk = this.ranque().map(function (x) { return [x.b, Math.round(x.solo.fim), x.solo.p]; }); return o; }
    var g = p.msg || (this.msg && this.mo !== 'solo' ? this.msg : null); o.t = Math.ceil(this.resta); o.g = g ? [g.n, g.t, g.k] : null;
    if (this.mo === 'solo') { var q = p.solo; o.sd = q.sd; o.tp = this.tipos; o.p = q.p; o.tr = Math.ceil(q.trava); o.fim = Math.round(q.fim); o.po = this.ranque().indexOf(p) + 1; o.pu = q.pulou ? 1 : 0; return o; }
    o.sd = this.sd; o.np = this.np; o.ab = Object.keys(this.ab); o.vz = Object.keys(this.vis); o.us = this.us; o.bg = this.bolsa; o.pn = p.pn ? [p.pnN, p.pn] : null; o.r = p.rota ? p.rota.id : null; o.sa = p.rota ? p.sala : p.sala; o.gs = a.map(function (x) { return x.sala; }); o.cu = this.custo;
    o.nu = this.K.num.map(function (k, i) { var d = s.dono[k]; return d === u ? s.K.val[i] : d ? (s.j(d) || {}).b : null; }); return o;
  };
  G.Jogo = Jogo; G.ESCAPE = { gera: gera, solo: solo, vira: vira, FASES: F0, ORDEM: ORDEM, SIMB: SIMB, COR: COR, ITEM: ITEM, MAX: MAX, PORTAS_S: PORTAS_S, GENTE: GENTE };
})(typeof window !== 'undefined' ? window : globalThis);
