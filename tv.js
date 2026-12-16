// Tela da TV: sala, desenho do museu, corrida do modo individual, sons e os controles de todos os celulares.
(function () {
  var $ = function (i) { return document.getElementById(i); }, cv = $('jogo'), cx = cv.getContext('2d'), E = window.ESCAPE, EL = window.ELENCO, img = {};
  function foto(n) { if (img[n]) return; img[n] = 1; var i = new Image(); i.onload = function () { img[n] = i; if (n === 'museu') $('fundo').getContext('2d').drawImage(i, 0, 0); }; i.src = 'img/' + n + '.webp?v=1'; }
  function tem(n) { return img[n] && img[n] !== 1 ? img[n] : null; }
  ['museu', 'sarcofago', 'vigia', 'rostos'].forEach(foto);

  // ---- som
  var ac = null; function liga() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(function () { }); } catch (e) { } } liga();
  function nota(f, t, d, v, tp, f2) { var o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = tp || 'sine'; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(v, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g); g.connect(ac.destination); o.start(a); o.stop(a + d + .03); }
  var SONS = { pega: function () { nota(420, 0, .1, .16, 'triangle', 720); nota(880, .1, .14, .13, 'triangle'); }, poe: function () { nota(300, 0, .11, .16, 'triangle', 190); }, lixo: function () { nota(180, 0, .2, .18, 'triangle', 70); }, pronto: function () { [523, 659, 784, 1047].forEach(function (f, i) { nota(f, i * .09, .22, .15, 'triangle'); }); }, erro: function () { nota(220, 0, .16, .16, 'square', 180); nota(165, .16, .26, .16, 'square', 120); }, dinheiro: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { nota(f, i * .1, .32, .15, 'triangle'); }); }, tique: function () { nota(880, 0, .07, .1, 'square'); }, luz: function () { [392, 523, 659, 784].forEach(function (f, i) { nota(f, i * .06, .25, .14, 'triangle'); }); }, apaga: function () { nota(400, 0, 1, .2, 'sawtooth', 40); }, toca: function () { nota(988, 0, .16, .13); nota(740, .16, .3, .13); }, gato: function () { nota(196, 0, .3, .14, 'sawtooth', 220); nota(147, .34, .5, .14, 'sawtooth', 130); } };
  var f = new window.Jogo(function (n) { if (ac && ac.state === 'running' && SONS[n]) SONS[n](); }); window.__jogo = f;

  // ---- sala
  var rede, quem = {}, tec = {}, rec = 0; try { rec = +localStorage.getItem('es_rec') || 0; } catch (e) { }
  function pessoa(b) { return EL.filter(function (e) { return e[0] === b; })[0] || EL[0]; }
  function pos(b) { return 'style="background-position:' + EL.indexOf(pessoa(b)) / (EL.length - 1) * 100 + '% 0"'; }
  function rosto(b, t) { return '<span class="ros"><i ' + pos(b) + '></i><u>' + t + '</u></span>'; }
  function hora(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function estrela(c) { return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.500-9 8 2.500 12L20 29.500 9.500 35.500 12 23.500l-9-8L15 14Z" fill="' + c + '" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/></svg>'; }
  function sala() {
    var a = f.ativos(), jogo = f.etapa === 'jogo', fim = f.etapa === 'fim', S = f.mo === 'solo', vivo = jogo && a.length; $('entra').hidden = $('menu').hidden = !!vivo; $('hud').hidden = $('info').hidden = !jogo; $('solo').hidden = !(S && (jogo || fim)); if (!jogo) $('msg').hidden = true; if (vivo) { $('menu').blur(); return; }
    var rk = fim && S ? f.ranque() : []; $('est').hidden = !(fim && f.ganhou && !S);
    $('tit').textContent = jogo ? 'Jogo em pausa' : !fim ? (a.length ? 'Museu à noite' : 'Escape') : S ? (f.ordemCh.length ? pessoa(rk[0].b)[1] + ' escapou primeiro!' : 'Ninguém escapou') : f.ganhou ? 'Vocês escaparam!' : 'O tempo acabou';
    if (fim && f.ganhou && !S) $('est').innerHTML = [1, 2, 3].map(function (n) { return estrela(n <= f.estrelas() ? '#ffb703' : '#dcd9ea'); }).join('');
    $('txt').textContent = jogo ? 'Todos saíram. Aponte a câmera para voltar ao jogo.' : fim ? (S ? '' : f.ganhou ? 'Sobraram ' + hora(f.resta) + (rec ? '. Recorde desta TV: ' + hora(rec) : '') + '.' : 'Vocês abriram ' + f.ab.filter(Boolean).length + ' de 6 cadeados. Na próxima, os códigos mudam.') : a.length ? (S ? 'Cada um por si: quem abrir as 6 portas primeiro ganha.' : 'Vocês ficaram presos no museu. Cada celular vê uma parte: conversem!') : 'Aponte a câmera do celular para o código e escolha seu boneco.';
    $('gente').innerHTML = rk.length ? rk.map(function (p, i) { return rosto(p.b, '<b>' + (i + 1) + 'º ' + pessoa(p.b)[1] + '</b>' + (p.solo.fim ? hora(p.solo.fim) : p.solo.p + ' de 6 portas')); }).join('') : a.map(function (p, i) { return rosto(p.b, '<b>' + pessoa(p.b)[1] + '</b>' + (i ? '' : 'administrador')); }).join('');
  }
  function sai() { var v = function () { location.href = location.hostname.indexOf('github.io') > 0 ? '/' : '../'; }; if (rede) rede.fecha().then(v); else v(); }
  $('menu').onclick = sai; var tMenu = null;
  function mostraMenu() { $('menu').hidden = false; $('menu').focus(); clearTimeout(tMenu); if (f.etapa === 'jogo' && $('entra').hidden) tMenu = setTimeout(function () { if (f.etapa === 'jogo' && f.ativos().length) { $('menu').hidden = true; $('menu').blur(); } }, 6000); }
  function comeca() { if (!f.ativos().length) return; f.comeca(); f.js.forEach(function (p) { p.c = null; }); sala(); }
  function estado(uid, o) {
    var p = f.j(uid), q = quem[uid]; if (!p || !q || q.ss !== o.ss) return; p.c = { x: o.x || 0, y: o.y || 0 }; p.atraso = o.r || 0; q.pg = o.pg;
    if ((o.a || 0) > q.a && f.modo === 'dificil') f.aperta(uid); q.a = o.a || 0; if (o.d && o.d[0] !== q.dn) { q.dn = o.d[0]; if (f.modo === 'facil') f.vai(uid, o.d[1]); }
    if (!o.cm || o.cm[0] === q.cm) return; q.cm = o.cm[0]; var k = o.cm[1], x = o.cm[2], par = f.etapa !== 'jogo';
    if (!par) { if (k === 'r') return f.responde(uid, x); if (k === 'x') { p.pn = null; return; } if (k === 'j') return f.junta(uid, String(x).split(',')[0], String(x).split(',')[1]); if (k === 'dica') return f.pedeDica(uid); if (k === 'estatua') return f.para(uid); }
    if (f.ativos()[0] !== p) return; if (k === 'sai') return sai(); if (par && k === 'mo') f.mo = x === 'solo' ? 'solo' : 'junto'; if (par && k === 'modo') f.modo = x === 'facil' ? 'facil' : 'dificil'; if (par && k === 'comeca') return comeca(); if (!par && k === 'para') { f.etapa = 'sala'; f.zera(1); } sala();
  }
  var ordem = { c: '', u: [] }; try { ordem = JSON.parse(localStorage.getItem('es_ordem')) || ordem; } catch (e) { }       // se a TV recarregar, o administrador continua o mesmo
  function ordena(uid) { var c = $('cod').textContent; if (ordem.c !== c) ordem = { c: c, u: [] }; if (ordem.u.indexOf(uid) < 0) ordem.u.push(uid); if (f.etapa !== 'jogo') f.js.sort(function (a, b) { return ordem.u.indexOf(a.uid) - ordem.u.indexOf(b.uid); }); try { localStorage.setItem('es_ordem', JSON.stringify(ordem)); } catch (e) { } }
  if (window.Rede) {
    rede = window.Rede.TV({
      sala: function (cod) { var u = new URL('celular.html', location.href); u.search = '?sala=' + cod; var q = window.qrcode(0, 'M'); q.addData(u.href); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('cod').textContent = cod; $('url').textContent = 'Ou abra ' + u.href.replace(/^https?:\/\//, '').split('?')[0]; sala(); },
      entra: function (uid, b) { var r = f.entra(uid, pessoa(b.b)[0]); if (r.ok) { var c = b.c || [0, 0, 0]; if (!quem[uid] || quem[uid].ss !== b.ss) quem[uid] = { ss: b.ss, a: c[0], cm: c[1], dn: c[2] }; foto('b_' + f.j(uid).b); ordena(uid); sala(); } return r; },
      saiu: function (uid) { f.sai(uid); ordem.u = ordem.u.filter(function (x) { return x !== uid; }); delete quem[uid]; sala(); }, estado: estado
    });
    rede.abre().catch(function (e) { $('txt').textContent = e.message || 'Não consegui abrir a sala.'; });
  }
  addEventListener('keydown', function (e) { liga(); if (e.key === 'Escape' || e.key === 'Backspace' || /^Arrow/.test(e.key)) { mostraMenu(); e.preventDefault(); } }); addEventListener('pointerdown', liga);

  // ---- desenho do museu
  var Q = 1; function tam(q) { Q = q; cv.width = 1920 * q; cv.height = 1080 * q; }
  function oval(x, y, a, b, c) { cx.fillStyle = c; cx.beginPath(); cx.ellipse(x, y, a, b, 0, 0, 7); cx.fill(); }
  function cantos(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function caixa(x, y, w, h, r, c) { cx.fillStyle = c; cantos(x, y, w, h, r); cx.fill(); }
  function linha(p, c, l) { cx.strokeStyle = c; cx.lineWidth = l; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) cx.lineTo(p[i], p[i + 1]); cx.stroke(); }
  function texto(t, x, y, s, c) { cx.font = '600 ' + s + 'px Outfit'; cx.textAlign = 'center'; cx.fillStyle = c; cx.fillText(t, x, y); }
  function cadeado(x, y, s, ab) { cx.save(); cx.translate(x, y); cx.scale(s, s); cx.strokeStyle = '#c3ccdd'; cx.lineWidth = 7; cx.beginPath(); cx.moveTo(-15, 0); cx.lineTo(-15, -16); cx.arc(0, -16, 15, Math.PI, 0); if (!ab) cx.lineTo(15, 0); cx.stroke(); caixa(-24, -2, 48, 40, 9, ab ? '#2fb866' : '#ffc93d'); oval(0, 15, 6, 6, '#3a2600'); cx.fillRect(-3, 15, 6, 13); cx.restore(); }
  function quadro(i, lin, pas, x, y) { var col = pas ? [1, 0, 2, 0][Math.floor(pas) % 4] : 0; cx.drawImage(i, col * 160, lin * 190, 160, 190, x - 80, y - 179, 160, 190); }
  function gente(p, t) {
    var i = tem('b_' + p.b), c = pessoa(p.b)[2]; if (!i) foto('b_' + p.b); oval(p.x, p.y, 40, 12, 'rgba(27,18,64,.2)'); cx.lineWidth = 6; cx.strokeStyle = c; cx.beginPath(); cx.ellipse(p.x, p.y, 40, 11, 0, 0, 7); cx.stroke(); if (!i) return;
    var l = p.dir === 'frente' ? 0 : p.dir === 'lado' ? 1 : 2; cx.save(); if (p.esq && l === 1) { cx.translate(p.x * 2, 0); cx.scale(-1, 1); } quadro(i, l, p.passo, p.x, p.y); cx.restore();
    if (p.susto > 0) { caixa(p.x - 22, p.y - 236, 44, 52, 16, '#e0304a'); texto('!', p.x, p.y - 196, 40, '#fff'); } else if (p.pn) { caixa(p.x - 30, p.y - 226, 60, 40, 18, '#fff'); for (var k = 0; k < 3; k++) oval(p.x - 15 + k * 15, p.y - 206 + Math.sin(t / 160 - k) * 3, 5, 5, '#4b3fe0'); }
  }
  var ICONE = { sarcofago: [450, 222], vaso1: [90, 214], vaso2: [190, 214], vaso3: [560, 214], esqueleto: [822, 250], planta1: [764, 226], planta2: [1344, 226], cofre: [1330, 318], livro: [1742, 284], ordem: [162, 632], quadro1: [318, 632], quadro2: [452, 632], quadro3: [586, 632], quadro4: [720, 632], banco: [640, 872], lanterna: [185, 846], monitor: [966, 668], guia: [1278, 622], lixeira: [1344, 646], saida: [1172, 1000], disjuntores: [1594, 622] };
  function lupa(x, y, c, t) { var r = 21 + Math.sin(t / 320 + x) * 1.6; oval(x, y, r + 4, r + 4, '#fff'); oval(x, y, r, r, c); cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.arc(x - 3, y - 3, 8, 0, 7); cx.stroke(); linha([x + 4, y + 4, x + 11, y + 11], '#fff', 5); }
  function desenha(t) {
    cx.setTransform(Q, 0, 0, Q, 0, 0); cx.clearRect(0, 0, 1920, 1080); if (f.mo === 'solo' && f.etapa !== 'sala') return; var K = f.K, A = f.ab, i, k, jogo = f.etapa === 'jogo';
    if (A[0] && (i = tem('sarcofago'))) cx.drawImage(i, 300, 210);
    [[910, 240], [952, 230], [994, 230]].forEach(function (c, n) { if (f.ossos > n) linha([c[0], c[1], c[0], 350], '#fffaf0', 11); else { cx.setLineDash([2, 16]); linha([c[0], c[1], c[0], 350], 'rgba(255,255,255,.75)', 8); cx.setLineDash([]); } });
    if ((i = tem('rostos'))) K.q.q.forEach(function (q, n) { var e = EL.indexOf(pessoa(q[0])); cx.save(); cx.beginPath(); cx.rect([262, 396, 530, 664][n] - 48, 622, 96, 92); cx.clip(); cx.drawImage(i, e * 96, 0, 96, 96, [262, 396, 530, 664][n] - 48, 620, 96, 96); cx.restore(); caixa([262, 396, 530, 664][n] - 15, 606, 30, 28, 8, '#1b1740'); texto(n + 1, [262, 396, 530, 664][n], 628, 23, '#fff'); });
    if (!A[1]) { var b = .75 + Math.sin(t / 130) * .2; cx.globalAlpha = b; [[40, 830, 330, 830], [330, 830, 330, 1038], [40, 900, 330, 1000], [40, 1000, 330, 880]].forEach(function (l) { linha(l, '#ff2d55', 6); }); cx.globalAlpha = 1; [[330, 830], [330, 1036], [330, 880], [330, 1000]].forEach(function (q) { oval(q[0], q[1], 10, 10, '#fff'); }); }
    if (!f.vis.lanterna) { cx.save(); cx.translate(185, 884); cx.fillStyle = '#3a4360'; cx.fillRect(-32, -10, 42, 18); cx.beginPath(); cx.moveTo(10, -10); cx.lineTo(26, -19); cx.lineTo(26, 17); cx.lineTo(10, 8); cx.fill(); cx.fillStyle = '#ffe066'; cx.fillRect(26, -19, 8, 36); cx.restore(); }
    if (!A[4]) { caixa(1372, 326, 46, 118, 8, '#2b3048'); caixa(1380, 336, 30, 98, 6, '#59657f'); cadeado(1395, 376, .62); }
    caixa(1292, 150, 76, 48, 10, '#2b3048'); caixa(1300, 158, 60, 32, 6, A[3] ? '#0d5c4a' : '#3a4360'); texto(A[4] ? 'OK' : A[3] ? '????' : '––––', 1330, 182, 22, A[3] ? '#4dffb8' : '#8d9ab5');
    caixa(1022, 1034, 64, 26, 5, A[5] ? '#2fb866' : '#6b4226'); caixa(1094, 1034, 64, 26, 5, A[5] ? '#2fb866' : '#6b4226'); if (A[5] && jogo) { var s = Math.sin(t / 150) * 8; linha([1090, 930 + s, 1090, 985 + s], '#1b7f4b', 12); linha([1066, 962 + s, 1090, 986 + s, 1114, 962 + s], '#1b7f4b', 12); }
    if (jogo) for (k in ICONE) if (k !== 'saida' || A[4]) { var L = E.LUG[k], ac = !f.vis[k] && !(k === 'sarcofago' && A[0] || k === 'ordem' && A[1] || k === 'esqueleto' && A[2] || k === 'disjuntores' && (A[3] || !f.claro) || k === 'cofre' && A[4] || k === 'saida' && A[5] || L[1] === 2 && !A[4] || /^quadro/.test(k) && A[5]); if (ac) lupa(ICONE[k][0], ICONE[k][1], E.BUSCA.indexOf(k) >= 0 ? '#c2410c' : '#4b3fe0', t); }
    var D = f.ativos().map(function (p) { return [p.y, function () { gente(p, t); }]; }), v = f.vig; if (jogo) D.push([v.y, function () { if (!(i = tem('vigia'))) return; oval(v.x, v.y, 40, 12, 'rgba(27,18,64,.25)'); var la = Math.abs(v.dx) > Math.abs(v.dy) * .8, l = la ? 1 : v.dy < 0 ? 2 : 0; cx.save(); if (la && v.dx < 0) { cx.translate(v.x * 2, 0); cx.scale(-1, 1); } quadro(i, l, v.passoAnda ? v.passo : 0, v.x, v.y); cx.restore(); if (v.dorme) texto('z z z', v.x + 30, v.y - 178 + Math.sin(t / 400) * 6, 34, '#fff'); }]);
    if (jogo && !v.dorme) { var h = Math.atan2(v.dy, v.dx); cx.save(); var m = E.salaDe(v.x, v.y); if (m >= 0) { var a = E.SALAS[m]; cx.beginPath(); cx.rect(a[1], a[2] + 64, a[3], a[4] - 64); cx.clip(); } cx.fillStyle = f.fuga ? 'rgba(255,243,176,.15)' : 'rgba(255,240,150,.42)'; cx.beginPath(); cx.moveTo(v.x, v.y - 18); cx.arc(v.x, v.y - 18, 300, h - .49, h + .49); cx.fill(); cx.restore(); }
    D.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (a) { a[1](); });
    if (!f.claro) { cx.fillStyle = 'rgba(15,13,43,.8)'; cx.fillRect(1412, 600, 468, 440); if (jogo) { texto('Escuro demais', 1646, 905, 32, '#d9d3ff'); texto('Falta uma lanterna acesa', 1646, 945, 26, '#d9d3ff'); } }
    if (!A[4]) { cx.fillStyle = 'rgba(15,13,43,.8)'; cx.fillRect(1412, 136, 468, 410); cadeado(1646, 320, 1.7); if (jogo) texto(A[3] ? 'Código de 4 números' : 'Sem energia', 1646, 430, 28, '#d9d3ff'); }
    if (jogo) f.ativos().forEach(function (p) { if (p.rota && p.rota.l.length) { var q = p.rota.l[p.rota.l.length - 1]; cx.lineWidth = 6; cx.strokeStyle = pessoa(p.b)[2]; cx.beginPath(); cx.ellipse(q[0], q[1], 32 + Math.sin(t / 120) * 4, 11, 0, 0, 7); cx.stroke(); } });
  }

  // ---- textos
  var ult = {}; function poe(id, h) { if (ult[id] !== h) { ult[id] = h; $(id).innerHTML = h; } }
  var CADS = ['Egito', 'Galeria', 'Dinossauro', 'Energia', 'Cofre', 'Saída'];
  function textos() {
    if (f.etapa !== 'jogo') return; var S = f.mo === 'solo', at = f.ativos(); poe('tempo', hora(f.resta)); $('tempo').className = f.resta <= 60 ? 'fim' : '';
    if (S) { $('cads').hidden = $('bolsa').hidden = true; $('sob').hidden = false; corrida(); } else {
      $('cads').hidden = false; $('sob').hidden = true; poe('cads', CADS.map(function (n, i) { var d = i < 4 && f.dono[i] && f.j(f.dono[i]); return '<div class="cad' + (f.ab[i] ? ' ab' : '') + '">' + (d ? '<i ' + pos(d.b) + '></i>' : '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M12 26V18a12 12 0 0 1 24 0' + (f.ab[i] ? '' : 'v8') + '" fill="none" stroke="currentColor" stroke-width="6"/><rect x="5" y="25" width="38" height="28" rx="7" fill="currentColor"/></svg>') + '<span>' + n + '</span></div>'; }).join(''));
      var c = {}; f.bolsa.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); var b = Object.keys(c).map(function (x) { return E.ITEM[x] + (c[x] > 1 ? ' ×' + c[x] : ''); }).join(', '); $('bolsa').hidden = false; poe('bolsa', 'Mochila: <b>' + (b || 'vazia') + '</b>');
    }
    $('msg').hidden = !f.msg; if (f.msg) { $('msg').className = f.msg.k; poe('msg', f.msg.t); } var ms = Math.max.apply(null, at.map(function (p) { return p.atraso || 0; }).concat(0)); poe('info', 'atraso ' + ms + ' ms' + (ac && ac.state !== 'running' ? ' · aperte uma seta na TV para ligar o som' : ''));
  }
  function corrida() {
    poe('solo', f.js.filter(function (p) { return p.on; }).map(function (p) { var o = p.solo, h = ''; for (var i = 0; i < 6; i++) h += '<div class="po' + (i < o.p ? ' ab' : i === o.p ? ' ag' : '') + '"></div>'; return '<div class="pista"><i class="bo" style="background-image:url(img/b_' + p.b + '.webp?v=1);left:' + (o.fim ? 89.8 : 17 + o.p * 12.4) + '%"></i><b>' + pessoa(p.b)[1] + '</b>' + h + '<em>' + (o.fim ? (f.ordemCh.indexOf(p.uid) + 1) + 'º' : '') + '</em></div>'; }).join('')); $('solo').className = 'n' + f.ativos().length;
  }
  var a0 = 0, soma = 0, qd = 0, n = 0, lentos = 0;
  function quadroTela(t) {
    requestAnimationFrame(quadroTela); var dt = Math.min(.05, (t - a0) / 1000 || .016); if (a0) { soma += t - a0; qd++; } a0 = t;
    if (qd === 90) { if (soma / qd > 24 && Q > .5 && document.visibilityState === 'visible' && ++lentos > 1) { tam(Q > .7 ? .667 : .5); lentos = 0; } window.__fps = Math.round(1000 * qd / soma); soma = qd = 0; }
    f.ativos().forEach(function (p) { if (rede && rede.parado(p.uid)) p.c = null; }); var antes = f.etapa; f.anda(dt);
    if (antes === 'jogo' && f.etapa === 'fim') { if (f.ganhou && f.mo !== 'solo' && f.resta > rec) { rec = f.resta; try { localStorage.setItem('es_rec', rec); } catch (e) { } } sala(); }
    desenha(t); if (++n % 4 === 0) textos(); if (rede) f.ativos().forEach(function (p) { rede.envia(p.uid, f.ve(p.uid), quem[p.uid] ? quem[p.uid].pg : 0); });
  }
  requestAnimationFrame(quadroTela);
})();
