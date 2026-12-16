// Celular do Escape: escolha do boneco, sala, controle do boneco e os enigmas (só este celular mostra a pista).
(function () {
  var $ = function (i) { return document.getElementById(i); }, app = $('app'), par = new URLSearchParams(location.search), EL = window.ELENCO;
  var mem = function (k, v) { try { if (v === undefined) return localStorage.getItem('es_' + k); localStorage.setItem('es_' + k, v); } catch (e) { } return null; };
  var vibra = function (p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var boneco = mem('boneco') || 'bigode', cod = (par.get('sala') || '').toUpperCase(), st = { a: 0, cm: 0, dn: 0 }, v = {}, tela = '', gira = false, inv = mem('inv') === '1', msgN = 0, tmsg = 0, dentro = false, solta = null;
  if (!EL.some(function (e) { return e[0] === boneco; })) boneco = 'bigode';
  var C = window.Rede.Celular({ view: function (x) { v = x; mostra(); }, rede: function (t) { aviso(t, 'ruim', !t); }, fora: function (m) { dentro = false; escolha(m); } });
  window.__cel = C;

  function escolha(erro, oc) {
    tela = '';
    app.innerHTML = '<form class="esc" id="f"><h1>Escolha seu boneco</h1><div' + (cod.length === 4 && (!erro || oc) ? ' hidden' : '') + '><label for="cod">Código que aparece na TV</label><input id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" value="' + esc(cod) + '"></div><p class="erro" role="alert" id="er">' + esc(erro || '') + '</p><div class="bon">' +
      EL.map(function (e, i) { return '<button type="button" data-b="' + e[0] + '" aria-pressed="' + (e[0] === boneco) + '"' + (oc && oc.indexOf(e[0]) >= 0 ? ' disabled' : '') + '><i style="background-position:-' + i * 72 + 'px 0"></i>' + e[1].replace(' Carmela', '') + '</button>'; }).join('') + '</div><button class="vai">Entrar</button></form>';
    app.querySelector('.bon').onclick = function (e) { var b = e.target.closest('[data-b]'); if (!b) return; boneco = b.dataset.b; mem('boneco', boneco); [].forEach.call(app.querySelectorAll('[data-b]'), function (x) { x.setAttribute('aria-pressed', x === b); }); };
    $('f').onsubmit = function (e) {
      e.preventDefault(); cod = $('cod').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (cod.length !== 4) { $('er').textContent = 'Digite o código de 4 letras que aparece na TV.'; return; }
      var b = app.querySelector('.vai'); b.disabled = true; b.textContent = 'Entrando…'; $('er').textContent = ''; trava();
      C.entra(cod, boneco).then(function () { dentro = true; try { history.replaceState(null, '', '?sala=' + cod + (par.has('aba') ? '&aba=1' : '')); } catch (x) { } C.poe({ a: 0, cm: [0], d: [0, ''], x: 0, y: 0, u: 0 }); st = { a: 0, cm: 0, dn: 0 }; v = {}; tela = ''; app.innerHTML = '<p class="adm">Entrando…</p>';  }, function (x) { if (x.oc && x.oc.indexOf(boneco) >= 0) boneco = (EL.filter(function (e) { return x.oc.indexOf(e[0]) < 0; })[0] || EL[0])[0]; escolha(x.message, x.oc); });
    };
  }
  function trava() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } }
  document.addEventListener('visibilitychange', function () { if (dentro && document.visibilityState === 'visible') trava(); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { if (dentro && tela.indexOf('jogo') === 0 && !(e.target.closest && e.target.closest('.rola'))) e.preventDefault(); }, { passive: false });

  function manda(c, x) { C.poe({ cm: [++st.cm, c, x === undefined ? '' : x] }); }

  // ---- sala
  var E = window.ESCAPE, assina = '';
  function nomeDe(b) { var e = EL.filter(function (x) { return x[0] === b; })[0]; return e ? e[1] : ''; }
  function estr(n) { var h = ''; for (var i = 0; i < 3; i++) h += '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.500-9 8 2.500 12L20 29.500 9.500 35.500 12 23.500l-9-8L15 14Z" fill="' + (i < n ? '#ffb703' : '#d5d0ea') + '"/></svg>'; return '<span class="estr" role="img" aria-label="' + n + ' de 3 estrelas">' + h + '</span>'; }
  function hora(x) { x = Math.max(0, x); return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
  function cara(b, t) { var i = EL.findIndex(function (e) { return e[0] === b; }); return '<span' + (b === boneco ? ' class="eu"' : '') + '><i style="background-position:-' + i * 52 + 'px 0"></i>' + (t || (b === boneco ? 'Você' : nomeDe(b).replace(' Carmela', ''))) + '</span>'; }
  function sala() {
    var a = JSON.stringify([v.et, v.adm, v.md, v.mo, v.js, v.ok]); if (a === assina) return; assina = a; var fim = v.et === 'fim', n = v.js.length, S = v.mo === 'solo', rk = v.rk || [], eu = rk.findIndex(function (x) { return x[0] === boneco; });
    var h = '<div class="adm"><h1>' + (!fim ? (v.adm ? 'Você é o administrador' : 'Tudo pronto!') : S ? (rk[eu] && rk[eu][1] ? 'Você escapou em ' + (eu + 1) + 'º!' : 'O tempo acabou') : v.ok ? 'Vocês escaparam! ' + estr(v.es) : 'O tempo acabou') + '</h1>' + (fim && !S ? '<p>' + (v.ok ? 'Sobraram ' + hora(v.t) + '.' : 'Na próxima, os códigos mudam.') + '</p>' : '') + '<div class="turma">' + (rk.length ? rk.map(function (x, i) { return cara(x[0], (i + 1) + 'º ' + (x[1] ? hora(x[1]) : x[2] + '/6')); }) : v.js.map(function (b) { return cara(b); })).join('') + '</div>';
    if (v.adm) h += '<h2>Jeito de jogar</h2><div class="par"><button class="modo" data-mo="junto" aria-pressed="' + !S + '"><b>Todos juntos</b>Fujam do museu em equipe.</button><button class="modo" data-mo="solo" aria-pressed="' + S + '"><b>Cada um por si</b>Corrida de 6 portas.</button></div>' +
      (S ? '' : '<h2>Controle</h2><div class="par"><button class="modo" data-m="facil" aria-pressed="' + (v.md === 'facil') + '"><b>Fácil</b>Toque no lugar e o boneco vai.</button><button class="modo" data-m="dificil" aria-pressed="' + (v.md === 'dificil') + '"><b>Difícil</b>Joystick e botão.</button></div>') + '<button class="vai">' + (fim ? 'Jogar de novo' : n === 1 ? 'Começar sozinho' : 'Começar com ' + n) + '</button><button class="leve">Voltar ao menu na TV</button>';
    else h += '<p>' + nomeDe(v.js[0]) + ' começa a partida.</p>';
    if (!fim && !S) h += '<div class="modo"><b>Como escapar</b>Cada celular vê uma parte das pistas: conversem! Errar tira 30 segundos. O vigia só vê quem está andando: se ele olhar, fique parado.</div>';
    app.innerHTML = h + '</div>'; if (!v.adm) return; [].forEach.call(app.querySelectorAll('[data-m],[data-mo]'), function (b) { b.onclick = function () { vibra(12); if (b.dataset.m) manda('modo', b.dataset.m); else manda('mo', b.dataset.mo); }; });
    app.querySelector('.vai').onclick = function () { this.disabled = true; trava(); manda('comeca'); }; app.querySelector('.leve').onclick = function () { manda('sai'); };
  }

  // ---- desenhos das pistas
  var SV = function (d, vb) { return '<svg viewBox="' + (vb || '0 0 48 48') + '" aria-hidden="true">' + d + '</svg>'; };
  var SIM = [
    '<circle cx="24" cy="24" r="10" fill="currentColor"/><path d="M24 3v7M24 38v7M3 24h7M38 24h7M9 9l5 5M34 34l5 5M39 9l-5 5M14 34l-5 5" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>', '<path d="M24 6l20 35H4Z" fill="currentColor"/>', '<path d="M14 7h20l10 12-20 23L4 19Z" fill="currentColor"/>', '<path d="M32 6a19 19 0 1 0 8 29A16 16 0 0 1 32 6Z" fill="currentColor"/>', '<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z" fill="currentColor"/>', '<path d="M4 18q7-9 14 0t14 0 12 0M4 33q7-9 14 0t14 0 12 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>'].map(function (d) { return SV(d); });
  var ITS = { osso: SV('<path d="M13 12a6 6 0 0 1 10 5l9 9a6 6 0 1 1 5 8 6 6 0 1 1-9-4l-9-9a6 6 0 1 1-8-5 6 6 0 0 1 2-4Z" fill="#e6dcc0" stroke="#a89a70" stroke-width="2"/>'), lanterna: SV('<path d="M4 18h24l10-6v24l-10-6H4Z" fill="#3a4360"/><path d="M38 10h6v28h-6Z" fill="#98a3ba"/>'), luz: SV('<path d="M2 19h18l8-5v20l-8-5H2Z" fill="#3a4360"/><path d="M28 14L47 5v38L28 34Z" fill="#ffd84d"/>'), pilha: SV('<rect x="14" y="8" width="20" height="36" rx="4" fill="#2fb866"/><rect x="14" y="8" width="20" height="10" rx="4" fill="#23283b"/><rect x="20" y="3" width="8" height="6" rx="2" fill="#98a3ba"/>') };
  var CORF = ['#e0304a', '#2f66e8', '#1b8f4f', '#e08a00', '#8b3fd9', '#0b8494'];
  function forma(l, c, r) { var p = [], R0 = r || 20; for (var j = 0; j < l; j++) p.push((24 + R0 * Math.sin(2 * Math.PI * j / l)).toFixed(1) + ' ' + (25 - R0 * Math.cos(2 * Math.PI * j / l)).toFixed(1)); return SV('<path d="M' + p.join('L') + 'Z" fill="' + CORF[c] + '"/>'); }
  function retrato(b, n) { var i = EL.findIndex(function (e) { return e[0] === b; }); return '<i class="ret" style="background-position:' + i / (EL.length - 1) * 100 + '% 0">' + (n ? '<em>' + n + '</em>' : '') + '</i>'; }
  // peças que aparecem em vários enigmas; cada uma devolve a resposta em texto
  var R = '';                                              // resposta em montagem
  function teclas(n, rot, letras) { return '<div class="vis">' + Array(n + 1).join('0').split('').map(function (_, i) { return '<div><b></b>' + (rot ? '<small>' + rot[i] + '</small>' : '') + '</div>'; }).join('') + '</div><div class="tec' + (letras ? ' let' : '') + '">' + (letras || '123456789'.split('')).map(function (k) { return '<button data-k="' + k + '">' + k + '</button>'; }).join('') + '<button data-k="<" class="esp">Apagar</button>' + (letras ? '' : '<button data-k="0">0</button>') + '<button data-k="!" class="ok">Abrir</button></div>'; }
  function ligaTeclas(X, n) { R = ''; var m = function () { [].forEach.call(X.querySelectorAll('.vis b'), function (b, i) { b.textContent = R[i] || ''; }); X.querySelector('.ok').disabled = R.length < n; }; m(); X.querySelector('.tec').onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; vibra(10); var k = b.dataset.k; if (k === '<') R = R.slice(0, -1); else if (k === '!') { if (R.length === n) { manda('r', R); R = ''; } } else if (R.length < n) R += k; m(); }; }
  function guia(s) { return '<div class="guia">' + E.SIMB.map(function (n, i) { return '<div>' + SIM[i] + '<span>' + n + '</span><b>' + s.guia[i] + '</b></div>'; }).join('') + '</div>'; }
  function tiras(s) { return '<div class="tiras">' + s.ordem.map(function (i) { return '<div>' + SIM[i] + '</div>'; }).join('') + '</div>'; }
  function ordena(q) { return '<div class="ord">' + q.map(function (x, i) { return '<button data-i="' + i + '">' + retrato(x[0], i + 1) + '<span>' + x[1] + '</span><u></u></button>'; }).join('') + '</div><div class="dois"><button class="b2" data-z="1">Limpar</button><button class="b1 ok">Confirmar</button></div>'; }
  function ligaOrdem(X) { R = ''; var m = function () { [].forEach.call(X.querySelectorAll('.ord button'), function (b, i) { var k = R.indexOf(i); b.classList.toggle('on', k >= 0); b.querySelector('u').textContent = k < 0 ? '' : (k + 1) + 'º'; }); X.querySelector('.ok').disabled = R.length < 4; }; m(); X.querySelector('.ord').onclick = function (e) { var b = e.target.closest('[data-i]'); if (!b) return; vibra(10); if (R.indexOf(b.dataset.i) < 0) R += b.dataset.i; else R = R.replace(b.dataset.i, ''); m(); }; X.querySelector('[data-z]').onclick = function () { R = ''; m(); }; X.querySelector('.ok').onclick = function () { manda('r', R); R = ''; m(); }; }
  function grade(b, viva) { return '<div class="gra">' + b.split('').map(function (x, i) { return viva ? '<button data-i="' + i + '" aria-pressed="false" aria-label="Chave ' + (i + 1) + '"><i></i></button>' : '<div class="' + (x === '1' ? 'on' : '') + '"><i></i></div>'; }).join('') + '</div>'; }
  function ligaGrade(X) { var g = '000000000'.split(''); X.querySelector('.viva .gra').onclick = function (e) { var b = e.target.closest('[data-i]'); if (!b) return; vibra(10); g[b.dataset.i] = g[b.dataset.i] === '1' ? '0' : '1'; b.setAttribute('aria-pressed', g[b.dataset.i] === '1'); }; X.querySelector('.ok').onclick = function () { manda('r', g.join('')); }; }

  // ---- painéis do museu
  var K = null, kSd = 0, so = null, local = null, aberta = '';
  function painel(id) {
    var q = /^quadro(\d)/.exec(id), so1 = '<p class="so">Só o seu celular mostra isto</p>';
    if (id === 'sarcofago') return ['Sarcófago', '<div class="lado"><p>Quatro símbolos na tampa, nesta ordem:</p>' + tiras(K.s) + so1 + '<p>Alguém precisa achar o que eles valem.</p></div><div class="lado">' + teclas(4) + '</div>', function (X) { ligaTeclas(X, 4); }];
    if (id === 'guia') return ['Guia do Egito', '<div class="lado"><p>Quanto vale cada símbolo:</p>' + so1 + '</div><div class="lado">' + guia(K.s) + '</div>'];
    if (q) { var n = q[1] - 1, x = K.q.q[n]; return ['Quadro ' + q[1], '<div class="lado">' + '<div class="mold">' + retrato(x[0]) + '</div><h3>Retrato de ' + x[1] + '</h3></div><div class="lado"><p class="pista">' + K.q.txt[n] + '</p>' + so1 + '</div>']; }
    if (id === 'ordem') return ['Painel dos lasers', '<div class="lado"><p>Toque nos quadros, do <b>mais antigo</b> ao <b>mais novo</b>. A data de cada um está na parede, ao lado dele.</p></div><div class="lado">' + ordena(K.q.q) + '</div>', ligaOrdem];
    if (id === 'esqueleto') return ['Esqueleto', '<div class="lado"><p class="pista">Faltam ' + (3 - v.os) + (v.os === 2 ? ' osso.' : ' ossos.') + '</p></div><div class="lado"><p>Alguém escondeu os ossos pelo museu. Procurem nos vasos, nas plantas, na lixeira e no banco, e tragam aqui.</p></div>'];
    if (id === 'monitor') return ['Monitor do balcão', '<div class="lado"><p>Planta elétrica do cofre. Verde fica ligada:</p>' + so1 + '</div><div class="lado">' + grade(K.dj) + '</div>'];
    if (id === 'disjuntores') return ['Quadro de energia', '<div class="lado"><p>Ligue as chaves certas. O desenho está em algum monitor do museu.</p></div><div class="lado viva">' + grade(K.dj, 1) + '<button class="b1 ok">Ligar a energia</button></div>', ligaGrade];
    if (id === 'cofre') return ['Porta do cofre', v.ab[3] !== '1' ? '<div class="lado"><p class="pista">Sem energia.</p><p>O visor está apagado. Liguem a energia na sala ao lado da Entrada.</p></div>' : '<div class="lado"><p>Cada sala resolvida deu um número para alguém. A porta pede nesta ordem:</p></div><div class="lado">' + teclas(4, K.vagas.map(function (i) { return E.SALA_L[i].replace('Dinossauros', 'Dinos'); })) + '</div>', v.ab[3] === '1' && function (X) { ligaTeclas(X, 4); }];
    if (id === 'livro') return ['Livro antigo', '<div class="lado"><p class="pista">“A saída abre com a primeira letra de cada retrato da Galeria.”</p></div><div class="lado"><p class="pista">“Comece pelo mais novo e termine no mais antigo.”</p>' + so1 + '</div>'];
    if (id === 'saida') return ['Saída', '<div class="lado"><p>A porta pede uma senha de 4 letras.' + (v.ab[4] === '1' ? '' : ' Talvez a resposta esteja no cofre.') + '</p></div><div class="lado">' + teclas(4, null, K.letras) + '</div>', function (X) { ligaTeclas(X, 4); }];
    if (id === '+bolsa') { R = ''; var L = v.bg; return ['Mochila da equipe', '<div class="lado"><p>' + (L.length ? 'Toque em dois objetos para juntar.' : 'Vazia. Procurem objetos pelo museu.') + '</p></div><div class="lado"><div class="its">' + L.map(function (x, i) { return '<button data-i="' + i + '" data-o="' + x + '">' + ITS[x] + '<span>' + E.ITEM[x] + '</span></button>'; }).join('') + '</div></div>', function (X) { var s = null; X.querySelector('.its').onclick = function (e) { var b = e.target.closest('[data-o]'); if (!b) return; vibra(10); if (!s) { s = b; b.classList.add('on'); } else if (s === b) { s = null; b.classList.remove('on'); } else { manda('j', s.dataset.o + ',' + b.dataset.o); s.classList.remove('on'); s = null; } }; }]; }
    if (id === '+pistas') return ['Números do cofre', '<div class="lado"><p>Cada sala resolvida dá um número. Só quem resolveu vê.</p></div><div class="lado"><div class="nums">' + E.SALA_L.map(function (n, i) { var x = v.nu[i]; return '<div><span>' + n + '</span>' + (x === null ? '<b class="nao">?</b>' : typeof x === 'number' ? '<b>' + x + '</b>' : '<b class="com">' + (x ? 'com ' + nomeDe(x) : '') + '</b>') + '</div>'; }).join('') + '</div></div>'];
    return ['', ''];
  }
  function painelSolo() {
    var S = so, n = v.p, t = ['Qual vem agora?', 'Símbolos', 'Quadros', 'Planta girada', 'Ossos nos vasos', 'Senha final'][n];
    if (n === 0) return [t, '<div class="lado"><div class="seq">' + S.f.seq.map(function (x) { return forma(x[0], x[1]); }).join('') + '<b>?</b></div></div><div class="lado"><div class="ops">' + S.f.op.map(function (x, i) { return '<button data-r="' + i + '" aria-label="Opção ' + (i + 1) + '">' + forma(x[0], x[1]) + '</button>'; }).join('') + '</div></div>', function (X) { X.querySelector('.ops').onclick = function (e) { var b = e.target.closest('[data-r]'); if (b) { vibra(10); manda('r', b.dataset.r); } }; }];
    if (n === 1) return [t, '<div class="lado">' + tiras(S.s) + guia(S.s) + '</div><div class="lado">' + teclas(4) + '</div>', function (X) { ligaTeclas(X, 4); }];
    if (n === 2) return [t, '<div class="lado"><ol class="dats">' + S.q.txt.map(function (x, i) { return '<li><b>' + (i + 1) + '. ' + S.q.q[i][1] + ':</b> ' + x + '</li>'; }).join('') + '</ol></div><div class="lado"><p>Do mais antigo ao mais novo:</p>' + ordena(S.q.q) + '</div>', ligaOrdem];
    if (n === 3) return [t, '<div class="lado peq"><p>Gire esta planta <b>um quarto de volta para a direita</b> e ligue as chaves assim:</p>' + grade(S.dj) + '</div><div class="lado viva">' + grade(S.dj, 1) + '<button class="b1 ok">Ligar</button></div>', ligaGrade];
    if (n === 4) return [t, '<div class="lado"><p>Ache os 3 ossos. O número diz quantos ossos há <b>em volta</b> do vaso, contando as diagonais. Com 5 vasos errados, tudo recomeça.</p></div><div class="lado"><div class="vasos">' + E0(12).map(function (i) { var x = (v.vs || []).filter(function (y) { return y[0] === i; })[0]; return '<button data-r="' + i + '"' + (x ? ' disabled class="' + (x[1] < 0 ? 'osso' : 'vz') + '">' + (x[1] < 0 ? ITS.osso : x[1]) : '><i></i>') + '</button>'; }).join('') + '</div></div>', function (X) { X.querySelector('.vasos').onclick = function (e) { var b = e.target.closest('[data-r]'); if (b) { vibra(10); manda('r', b.dataset.r); } }; }];
    return [t, '<div class="lado"><p>3 números diferentes. Descubra pelas tentativas:</p><div class="tent">' + S.n.d.map(function (d) { return '<div><b>' + d[0].split('').join(' ') + '</b><span>' + (d[1] || d[2] ? [d[1] ? d[1] + (d[1] > 1 ? ' certos no lugar' : ' certo no lugar') : '', d[2] ? d[2] + (d[2] > 1 ? ' fora do lugar' : ' fora do lugar') : ''].filter(Boolean).join(', ') : 'nenhum certo') + '</span></div>'; }).join('') + '</div></div><div class="lado">' + teclas(3) + '</div>', function (X) { ligaTeclas(X, 3); }];
  }
  function E0(n) { var o = []; for (var i = 0; i < n; i++) o.push(i); return o; }
  function mostraPainel() {
    var S = v.mo === 'solo', id = S ? 's' + v.p : v.pn || local, X = $('painel'); if (!X) return; if (S && v.fim) { if (aberta !== 'fim') { aberta = 'fim'; X.hidden = false; $('trava').hidden = true; X.innerHTML = '<div class="rola fimz"><h2>Você escapou!</h2><p>Tempo: ' + hora(v.fim) + '</p><p>Veja a corrida na TV.</p></div>'; } return; }
    var ch = !id ? '' : id + '|' + (S ? JSON.stringify(v.vs || 0) : id === '+bolsa' ? v.bg.join() : id === '+pistas' ? JSON.stringify(v.nu) : id === 'esqueleto' ? v.os : id === 'cofre' ? v.ab[3] : ''); if (ch !== aberta) { aberta = ch; X.hidden = !id; if (id) { var p = S ? painelSolo() : painel(id); X.innerHTML = '<div class="cabp"><h2>' + (S ? '<small>Porta ' + (v.p + 1) + ' de 6</small>' : '') + p[0] + '</h2>' + (S ? '' : '<button id="fp" aria-label="Fechar">Fechar</button>') + '</div><div class="corpo rola">' + p[1] + '</div>'; if (p[2]) p[2](X); if ($('fp')) $('fp').onclick = function () { vibra(10); if (v.pn) manda('x'); else { local = null; mostraPainel(); } }; } }
    $('jg').classList.toggle('pnl', !X.hidden); if (S) { var t = $('trava'); t.hidden = !v.tr; if (v.tr) poe('trava', '<b>' + v.tr + '</b>' + (v.dc ? '<p>' + v.dc + '</p>' : '<p>Espere um pouco</p>')); }
  }

  // ---- jogo
  var IC = function (d) { return '<svg viewBox="0 0 28 28" aria-hidden="true">' + d + '</svg>'; };
  var I_INV = IC('<path d="M9 5L3 11l6 6M3 11h14M19 11l6 6-6 6M25 17H11"/>'), I_PAR = IC('<rect x="6" y="6" width="16" height="16" rx="3" fill="currentColor"/>');
  var I_DEIT = IC('<rect x="3" y="3" width="10" height="17" rx="2.500" opacity=".45"/><rect x="9" y="16" width="17" height="10" rx="2.500" fill="#fff"/><path d="M17 4q6 0 6 7M20 8.500l3 3 3-3"/>'), I_PE = IC('<rect x="2" y="15" width="17" height="10" rx="2.500" opacity=".45"/><rect x="15" y="8" width="10" height="17" rx="2.500" fill="#fff"/><path d="M4 11q0-7 7-7M8 1l3 3-3 3"/>');
  var arruma = null, vendo = -1;
  function controle() {
    arruma = null; ult = {}; aberta = '?'; local = null; vendo = -1; var S = v.mo === 'solo', D = !S && v.md === 'dificil';
    app.innerHTML = '<div class="jogo' + (S ? ' solo' : '') + '" id="jg"><div class="cima"><div class="topo">' + (D ? '<button id="inv" aria-label="Trocar o botão de lado">' + I_INV + '<span>Inverter</span></button>' : '') + '<button id="vira"></button>' + (v.adm ? '<button id="parar">' + I_PAR + '<span>Parar</span></button>' : '') + '</div><div class="abas">' + (S ? '<div id="lug"></div>' : '<button id="bmo"></button><button id="bpi"></button>') + '<button id="bdi">Dica</button><div id="tmp"></div></div></div><div id="av" role="status"></div><div id="area"></div><div id="painel" hidden></div><div id="trava" hidden></div></div>';
    if ($('inv')) $('inv').onclick = function () { inv = !inv; mem('inv', inv ? '1' : '0'); vibra(12); posicao(); };
    $('vira').onclick = function () { gira = !gira; posicao(); }; duas($('parar'), 'para', 'Parar'); duas($('bdi'), 'dica', 'Dica', S ? '−40 s?' : '−1 min?');
    if (!S) { $('bmo').onclick = function () { abreLocal('+bolsa'); }; $('bpi').onclick = function () { abreLocal('+pistas'); }; (D ? deslizar : toque)($('area')); } posicao();
  }
  function abreLocal(x) { vibra(10); if (v.pn) manda('x'); local = local === x ? null : x; v.pn = null; mostraPainel(); }
  function duas(b, c, t, q) { if (!b) return; var ts = null, e = b.lastElementChild || b; b.onclick = function () { if (ts) { clearTimeout(ts); ts = null; e.textContent = t; manda(c); vibra(20); return; } e.textContent = q || 'Certeza?'; ts = setTimeout(function () { ts = null; e.textContent = t; }, 2500); }; }
  function posicao() { var j = $('jg'); if (!j) return; var W = innerWidth, H = innerHeight, deit = (W > H) !== gira; j.className = 'jogo' + (deit ? ' deit' : '') + (gira ? ' gira' : '') + (inv ? ' inv' : ''); j.style.width = (gira ? H : W) + 'px'; j.style.height = (gira ? W : H) + 'px'; $('vira').innerHTML = (deit ? I_PE : I_DEIT) + '<span>' + (deit ? 'Em pé' : 'Deitar') + '</span>'; if (arruma) arruma(); ult = {}; mostra(); }
  var larg = innerWidth > innerHeight; addEventListener('resize', function () { var l = innerWidth > innerHeight; if (l !== larg) { larg = l; gira = false; } posicao(); });   // girou o aparelho: volta ao natural
  function ponto(A, e) { var r = A.getBoundingClientRect(); return gira ? [e.clientY - r.top, r.right - e.clientX] : [e.clientX - r.left, e.clientY - r.top]; }
  function pega() { C.poe({ a: ++st.a }); vibra(18); }
  
  function anda(x, y) { C.poe({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }); }
  function botao(b, on, off) { var i = null; b.onpointerdown = function (e) { e.preventDefault(); e.stopPropagation(); if (i !== null) return; i = e.pointerId; try { b.setPointerCapture(i); } catch (x) { } b.classList.add('ap'); on(); }; b.onpointerup = b.onpointercancel = function (e) { if (e.pointerId !== i) return; i = null; b.classList.remove('ap'); if (off) off(); }; b.onkeydown = function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { on(); if (off) setTimeout(off, 1400); } }; }

  // joystick fixo, como o de um controle: a base nunca sai do lugar e a alavanca aponta para o dedo
  function deslizar(A) {
    A.innerHTML = '<div class="joy"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5.500l6 7.500H44ZM50 94.500l6-7.500H44ZM5.500 50l7.500-6v12ZM94.500 50l-7.500-6v12Z"/></svg><div class="pino"></div></div><div class="bts"><button class="bt peg" id="peg"><span></span></button></div>';
    var joy = A.querySelector('.joy'), pino = A.querySelector('.pino'), bts = A.querySelector('.bts'), id = null, M = 54, c = [0, 0];
    arruma = function () {                                 // tamanhos conforme a tela: celular ou tablet, em pé ou deitado
      var W = A.clientWidth, H = A.clientHeight, g = Math.max(80, Math.min(180, W * .34, H * .5)), t = Math.max(140, Math.min(270, W * .46, H - 16)), pe = Math.max(10, Math.min(H * .12, 110, H - g - 12)), meio = H - pe - g / 2;
      A.style.setProperty('--g', Math.round(g) + 'px'); A.style.setProperty('--t', Math.round(t) + 'px'); bts.style.bottom = pe + 'px'; M = t * .29;
      var x = Math.max(t / 2 + 10, Math.min(W * .22, 210)); c = [inv ? W - x : x, Math.max(t / 2 + 8, Math.min(H - t / 2 - 8, meio))]; joy.style.left = c[0] + 'px'; joy.style.top = c[1] + 'px';
    }; arruma();
    function move(e) {
      var p = ponto(A, e), dx = p[0] - c[0], dy = p[1] - c[1], d = Math.hypot(dx, dy), l = d > M ? M / d : 1, k = d * l / M;   // k: 0 no centro, 1 na borda
      pino.style.transform = 'translate(' + (dx * l).toFixed(1) + 'px,' + (dy * l).toFixed(1) + 'px)'; if (k < .18) return anda(0, 0);
      var f = Math.min(1, .45 + .55 * (k - .18) / .45); anda(dx / d * f, dy / d * f);                                        // velocidade cheia a uns 2/3 do curso
    }
    A.onpointerdown = function (e) { e.preventDefault(); if (id !== null) return; var x = ponto(A, e)[0], W = A.clientWidth; if ((inv ? W - x : x) > Math.max(W * .58, 0)) return; id = e.pointerId; try { A.setPointerCapture(id); } catch (z) { } joy.classList.add('on'); vibra(8); move(e); };
    A.onpointermove = function (e) { if (e.pointerId === id) move(e); };
    A.onpointerup = A.onpointercancel = function (e) { if (e.pointerId !== id) return; id = null; pino.style.transform = ''; joy.classList.remove('on'); anda(0, 0); };
    botao($('peg'), pega);
  }

  // fácil: escolhe a sala e depois o lugar
  function toque(A) {
    A.innerHTML = '<div class="plan" id="plan"></div><div class="lugs" id="lugs"></div><button id="est" class="b2">Ficar parado</button>';
    $('plan').onclick = function (e) { var b = e.target.closest('[data-s]'); if (b) { vibra(8); vendo = +b.dataset.s; mostra(); } }; $('lugs').onclick = function (e) { var b = e.target.closest('[data-l]'); if (b) { vibra(15); local = null; C.poe({ d: [++st.dn, b.dataset.l] }); } }; $('est').onclick = function () { vibra(15); manda('estatua'); };
  }

  // ---- o que a TV manda de volta
  var ult = {};
  function poe(id, h) { var e = $(id); if (e && ult[id] !== h) { ult[id] = h; e.innerHTML = h; } }
  function aviso(t, k, limpa) { var a = $('av'); if (!a) return; if (limpa && a.className !== 'ruim') return; a.textContent = t; a.className = k || ''; tmsg = Date.now(); }
  function mostra() {
    if (!dentro || !v.et) return; var S = v.mo === 'solo', q = v.et === 'jogo' ? 'jogo' + v.md + v.mo + (v.adm ? 1 : 0) + v.sd : v.et; if (q !== tela) { tela = q; assina = ''; C.poe({ x: 0, y: 0, u: 0 }); if (v.et === 'jogo') { if (S) so = E.solo(v.sd); else K = E.gera(v.sd); controle(); } else sala(); return; }
    if (v.et !== 'jogo') return sala(); poe('tmp', hora(v.t)); $('tmp').className = v.t <= 60 ? 'fim' : '';
    if (v.g && v.g[0] !== msgN) { msgN = v.g[0]; aviso(v.g[1], v.g[2]); if (v.g[2] === 'bom') vibra([30, 40, 60]); else if (v.g[2] === 'ruim') vibra(90); } else if (!v.g && Date.now() - tmsg > 3200) aviso('');
    mostraPainel(); if (S) { poe('lug', v.po + 'º lugar'); return; }
    var nu = v.nu.filter(function (x) { return typeof x === 'number'; }).length; poe('bmo', 'Mochila' + (v.bg.length ? ' <b>' + v.bg.length + '</b>' : '')); poe('bpi', 'Números' + (nu ? ' <b>' + nu + '</b>' : ''));
    if (v.md === 'dificil') { var p = $('peg'); p.firstChild.textContent = v.al || 'Examinar'; p.classList.toggle('nada', !v.al); return; }
    if (vendo < 0 || v.sa >= 0 && v.sa !== mostra.sa) vendo = v.sa < 0 ? 4 : v.sa; mostra.sa = v.sa;
    poe('plan', E.SALAS.map(function (s, i) { return '<button data-s="' + i + '" class="' + (i === vendo ? 'on' : '') + (i === 2 && v.ab[4] !== '1' ? ' tr' : '') + '">' + s[0] + (i === v.sa ? '<small>você</small>' : '') + '</button>'; }).join(''));
    poe('lugs', Object.keys(E.LUG).filter(function (k) { return E.LUG[k][1] === vendo; }).map(function (k) { var ok = v.vz.indexOf(k) >= 0 || { sarcofago: 0, ordem: 1, esqueleto: 2, disjuntores: 3, cofre: 4, saida: 5 }[k] !== undefined && v.ab[{ sarcofago: 0, ordem: 1, esqueleto: 2, disjuntores: 3, cofre: 4, saida: 5 }[k]] === '1'; return '<button data-l="' + k + '" class="' + (v.r === k ? 'indo' : '') + (ok ? ' feito' : '') + '">' + E.LUG[k][0] + '</button>'; }).join(''));
  }
  setInterval(mostra, 700);
  escolha('');
})();
