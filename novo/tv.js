// Tela da TV: sala, desenho do museu, corrida do modo individual, sons e os controles de todos os celulares.
(function () {
  var $ = function (i) { return document.getElementById(i); }, cv = $('jogo'), cx = cv.getContext('2d'), E = window.ESCAPE, EL = window.ELENCO, JG = window.JOGAVEIS, img = {};
  var BICHO = ['caramelo', 'bip', 'coruja', 'laranjinha', 'fantasminha'];
  function contorno(i) {                                   // borda clara em volta do boneco, para destacar do cenário
    var c = document.createElement('canvas'), g = c.getContext('2d'), r = 3, a; c.width = i.width; c.height = i.height;
    for (a = 0; a < 16; a++) g.drawImage(i, Math.round(Math.cos(a * Math.PI / 8) * r), Math.round(Math.sin(a * Math.PI / 8) * r));
    g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; g.drawImage(i, 0, 0); return c;
  }
  function foto(n) { if (img[n]) return; img[n] = 1; var i = new Image(); i.onload = function () { img[n] = n.slice(0, 2) === 'j_' ? contorno(i) : i; if (n === f.fase) fundo(); }; i.src = n.slice(0, 2) === 'j_' ? '../../turma/corpo/' + n.slice(2) + '.webp?v=1' : 'img/' + n + '.webp?v=3'; }
  function tem(n) { return img[n] && img[n] !== 1 ? img[n] : null; }
  var posto = ''; function fundo() { foto(f.fase); if (posto !== f.fase && tem(f.fase)) { posto = f.fase; $('fundo').getContext('2d').drawImage(img[f.fase], 0, 0); } }

  // ---- som
  var ac = null; function liga() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(function () { }); } catch (e) { } } liga();
  function nota(f, t, d, v, tp, f2) { var o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = tp || 'sine'; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(v, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g); g.connect(ac.destination); o.start(a); o.stop(a + d + .03); }
  var SONS = { pega: function () { nota(420, 0, .1, .16, 'triangle', 720); nota(880, .1, .14, .13, 'triangle'); }, poe: function () { nota(300, 0, .11, .16, 'triangle', 190); }, lixo: function () { nota(180, 0, .2, .18, 'triangle', 70); }, pronto: function () { [523, 659, 784, 1047].forEach(function (f, i) { nota(f, i * .09, .22, .15, 'triangle'); }); }, erro: function () { nota(220, 0, .16, .16, 'square', 180); nota(165, .16, .26, .16, 'square', 120); }, dinheiro: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { nota(f, i * .1, .32, .15, 'triangle'); }); }, tique: function () { nota(880, 0, .07, .1, 'square'); }, luz: function () { [392, 523, 659, 784].forEach(function (f, i) { nota(f, i * .06, .25, .14, 'triangle'); }); }, apaga: function () { nota(400, 0, 1, .2, 'sawtooth', 40); }, toca: function () { nota(988, 0, .16, .13); nota(740, .16, .3, .13); }, gato: function () { nota(196, 0, .3, .14, 'sawtooth', 220); nota(147, .34, .5, .14, 'sawtooth', 130); } };
  var f = new window.Jogo(function (n) { if (ac && ac.state === 'running' && SONS[n]) SONS[n](); }); window.__jogo = f; ['sarcofago', 'rostos'].forEach(foto); fundo();

  // ---- música: uma trilha por ambiente (e uma para a corrida). No último minuto ela acelera aos poucos.
  var MUS = { on: true, b: {}, src: null, g: null, n: '', vol: .5 }, DUR = { museu: 55.384626, submarino: 63.157891, casa: 57.142857, trem: 53.333333, corrida: 55.652177 }; try { MUS.on = localStorage.getItem('es_musica') !== '0'; } catch (e) { } window.__mus = MUS;
  function trilha() { return f.mo === 'solo' ? 'corrida' : f.fase; }
  function baixa(n) { if (!ac || MUS.b[n]) return; MUS.b[n] = 1; var x = new XMLHttpRequest(), falha = function () { setTimeout(function () { MUS.b[n] = null; }, 8000); }; x.open('GET', 'som/' + n + '.mp3?v=1'); x.responseType = 'arraybuffer'; x.onload = function () { if (x.status !== 200) return falha(); ac.decodeAudioData(x.response, function (b) { MUS.b[n] = b; }, falha); }; x.onerror = falha; x.send(); }
  function cala(s) { if (!MUS.src) return; var a = ac.currentTime, g = MUS.g.gain; g.cancelScheduledValues(a); g.setValueAtTime(g.value, a); g.linearRampToValueAtTime(0, a + s); try { MUS.src.stop(a + s + .05); } catch (e) { } MUS.src = null; MUS.n = ''; }
  function musica() {
    if (!ac) return; var n = trilha(), toca = MUS.on && f.etapa === 'jogo' && f.ativos().length; if (MUS.on && (toca || f.ativos().length)) baixa(n);
    if (!toca || MUS.n && MUS.n !== n) return cala(f.etapa === 'fim' ? 1.2 : .5); var b = MUS.b[n]; if (!b || b === 1 || ac.state !== 'running') return;
    if (!MUS.src) { var s = MUS.src = ac.createBufferSource(), g = MUS.g = ac.createGain(), a = ac.currentTime; s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + DUR[n]; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(MUS.vol, a + 1.5); s.connect(g); g.connect(ac.destination); s.start(a, .5); MUS.n = n; }
    MUS.src.playbackRate.value = f.resta >= 60 ? 1 : 1 + .14 * (1 - Math.max(0, f.resta) / 60);
  }
  setInterval(musica, 200);

  // ---- sala
  var rede, quem = {}, tec = {}, rec = 0; try { rec = +localStorage.getItem('es_rec') || 0; } catch (e) { }
  function pessoa(b) { return JG.filter(function (e) { return e[0] === b; })[0] || JG[0]; }
  function pessoaNP(b) { return EL.filter(function (e) { return e[0] === b; })[0] || EL[0]; }
  function pos(b) { return 'style="background-position:' + turmaPos(pessoa(b)[0]) + '"'; }
  // nome de quem está com cada boneco
  var NM = {}; function chama(b) { return NM[b] || pessoa(b)[1]; } function nomeH(b) { return chama(b).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function recebe(uid, b) {
    var n = window.Sessao.limpaNome(b.nm), i = n.toLowerCase(), d = pessoa(b.b)[0]; if (n && f.ativos().concat(f.esp).some(function (x) { return x.uid !== uid && chama(x.b).toLowerCase() === i; })) return { erro: 'Já tem alguém com o nome ' + n + '. Escolha outro.' };
    var r = f.entra(uid, d); if (r.ok) NM[d] = n; return r;
  }
  function rosto(b, t) { return '<span class="ros"><i ' + pos(b) + '></i><u>' + t + '</u></span>'; }
  function hora(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function estrela(c) { return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.500-9 8 2.500 12L20 29.500 9.500 35.500 12 23.500l-9-8L15 14Z" fill="' + c + '" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/></svg>'; }
  // QR code no canto, pedido pelo administrador no meio da partida: some sozinho
  var qrT = 0; function canto(on) { clearTimeout(qrT); qrT = on ? setTimeout(function () { canto(false); }, 45000) : 0; $('canto').hidden = !on; }
  function sala() {
    if (f.etapa !== 'jogo') canto(false);
    var a = f.ativos(), jogo = f.etapa === 'jogo', fim = f.etapa === 'fim', S = f.mo === 'solo', vivo = jogo && a.length; $('entra').hidden = $('menu').hidden = !!vivo; $('hud').hidden = $('info').hidden = !jogo; $('solo').hidden = !(S && (jogo || fim)); if (!jogo) $('msg').hidden = true; if (vivo) { $('menu').blur(); return; }
    var rk = fim && S ? f.ranque() : []; $('est').hidden = !(fim && f.ganhou && !S);
    $('tit').textContent = jogo ? 'Jogo em pausa' : !fim ? (a.length ? (S ? 'Corrida de ' + E.PORTAS_S + ' portas' : f.F.nome) : 'Escape') : S ? (f.ordemCh.length ? chama(rk[0].b) + ' escapou primeiro!' : 'Ninguém escapou') : f.ganhou ? 'Vocês escaparam!' : 'O tempo acabou';
    if (fim && f.ganhou && !S) $('est').innerHTML = [1, 2, 3].map(function (n) { return estrela(n <= f.estrelas() ? '#ffb703' : '#dcd9ea'); }).join('');
    $('txt').textContent = jogo ? 'Todos saíram. Aponte a câmera para voltar ao jogo.' : fim ? (S ? '' : f.ganhou ? 'Sobraram ' + hora(f.resta) + (rec ? '. Recorde desta TV: ' + hora(rec) : '') + '.' : 'Vocês resolveram ' + Object.keys(f.ab).length + ' de ' + f.F.trancas.length + ' enigmas. Na próxima, tudo muda.') : a.length ? (S ? 'Cada um por si: quem abrir as ' + E.PORTAS_S + ' portas primeiro ganha.' : 'Cada celular vê uma parte das pistas: conversem!') : 'Aponte a câmera do celular para o código e escolha seu boneco.';
    $('gente').innerHTML = rk.length ? rk.map(function (p, i) { return rosto(p.b, '<b>' + (i + 1) + 'º ' + nomeH(p.b) + '</b>' + (p.solo.fim ? hora(p.solo.fim) : p.solo.p + ' de ' + E.PORTAS_S + ' portas')); }).join('') : a.map(function (p, i) { return rosto(p.b, '<b>' + nomeH(p.b) + '</b>' + (i ? '' : 'administrador')); }).join('');
  }
  function sai() { var v = function () { location.href = location.hostname.indexOf('github.io') > 0 ? '/' : '../'; }; if (rede) rede.fecha().then(v); else v(); }
  $('menu').onclick = sai; var tMenu = null;
  function mostraMenu() { $('menu').hidden = false; $('menu').focus(); clearTimeout(tMenu); if (f.etapa === 'jogo' && $('entra').hidden) tMenu = setTimeout(function () { if (f.etapa === 'jogo' && f.ativos().length) { $('menu').hidden = true; $('menu').blur(); } }, 6000); }
  // a partida acabou (ou todos saíram e ela parou): quem estava esperando entra
  function libera() { if (f.esp.length && (f.etapa !== 'jogo' || !f.ativos().length)) { f.libera(); sala(); } }
  function comeca() { if (!f.ativos().length) return; var u = f.js.map(function (p) { return p.b; }); f.comeca(0, EL.filter(function (e) { return u.indexOf(e[0]) < 0; }).map(function (e) { return [e[0], e[1].replace(' Carmela', '')]; })); (f.np || []).forEach(function (x) { foto('b_' + x[0]); }); fundo(); sala(); }
  function estado(uid, o) {                                // comandos numerados: cada um vale uma vez só, na ordem, mesmo que o pacote chegue atrasado ou repetido
    var p = f.j(uid), q = quem[uid]; if (!p && q && q.ss === o.ss && f.espera(uid)) { q.pg = o.pg; return; } if (!p || !q || q.ss !== o.ss) return; p.atraso = o.r || 0; q.pg = o.pg; (o.cm || []).forEach(function (c) { if (c[0] > q.n) { q.n = c[0]; comando(uid, p, c[1], c[2]); } });
  }
  function comando(uid, p, k, x) {
    if (f.etapa === 'jogo') { if (k === 'vai') return f.vai(uid, x); if (k === 'r') return f.responde(uid, x[0], x[1]); if (k === 'x') { p.pn = null; return; } if (k === 'dica') return f.pedeDica(uid); }
    if (f.ativos()[0] !== p) return; if (k === 'qr') { if (f.etapa === 'jogo') canto(!qrT); return; } if (k === 'sai') return sai(); if (f.etapa === 'jogo') { if (k === 'para') { f.etapa = 'sala'; f.zera(1); } return sala(); }
    if (k === 'musica') { MUS.on = x === '1'; try { localStorage.setItem('es_musica', x); } catch (e) { } } if (k === 'mo') f.mo = x === 'solo' ? 'solo' : 'junto'; if (k === 'dif') f.dif = x === 'dificil' ? 'dificil' : 'normal'; if (k === 'fase' && E.FASES[x]) { f.fase = x; f.etapa = 'sala'; f.np = null; f.zera(1); fundo(); } if (k === 'comeca') return comeca(); sala();
  }
  function ordena(uid) { var O = window.Sessao.ordem; O(uid); if (f.etapa !== 'jogo') f.js.sort(function (a, b) { return O(a.uid) - O(b.uid); }); }      // quem chegou primeiro na sessão é o administrador, em todos os jogos
  if (window.Rede) {
    rede = window.Rede.TV({
      sala: function (cod) { var u = new URL('celular.html', location.href); u.search = '?sala=' + cod; var q = window.qrcode(0, 'M'); q.addData(u.href); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('cod').textContent = cod.slice(1); var ent = new URL('../../entrar', location.href).href.replace(/^https?:\/\//, ''), q2 = window.qrcode(0, 'L'); q2.addData(u.href); q2.make(); $('canto').innerHTML = q2.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '<b>' + cod.slice(1) + '</b><span>' + ent + '</span>'; $('url').textContent = 'Ou abra ' + ent + ' e digite o código'; sala(); },
      entra: function (uid, b) { var r = recebe(uid, b); if (r.ok) { if (!quem[uid] || quem[uid].ss !== b.ss) quem[uid] = { ss: b.ss, n: +b.c || 0 }; foto('j_' + pessoa(b.b)[0]); ordena(uid); if (r.esp) f.diz(chama(b.b) + ' entra na próxima partida', 'pedido'); sala(); } return r; },
      saiu: function (uid) { f.sai(uid); delete quem[uid]; libera(); sala(); }, estado: estado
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
  // só o primeiro nome cabe embaixo do boneco; se dois começam igual, vai o nome todo
  function curto(b) { var n = NM[b], g = function (x) { var w = x.split(' '); return w[0].length < 3 && w[1] ? w[0] + ' ' + w[1] : w[0]; }; if (!n) return ''; var c = g(n); return f.ativos().some(function (x) { return x.b !== b && NM[x.b] && g(NM[x.b]) === c; }) ? n : c; }
  function plaquinha(p) { var n = curto(p.b); if (!n) return; cx.font = '600 23px Outfit'; var w = cx.measureText(n).width + 24; cx.fillStyle = 'rgba(29,22,56,.82)'; cantos(p.x - w / 2, p.y + 13, w, 31, 15.5); cx.fill(); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.fillText(n, p.x, p.y + 36); }
  function gente(p, t) {
    var i = tem('j_' + p.b), c = pessoa(p.b)[2]; if (!i) foto('j_' + p.b); oval(p.x, p.y + 2, 46, 15, 'rgba(10,6,24,.42)'); cx.lineWidth = 6; cx.strokeStyle = c; cx.beginPath(); cx.ellipse(p.x, p.y, 40, 11, 0, 0, 7); cx.stroke(); plaquinha(p); if (!i) return;
    var l = p.dir === 'frente' ? 0 : p.dir === 'lado' ? 1 : 2, k = BICHO.indexOf(p.b) >= 0 ? .85 : 1.1; cx.save(); if (p.esq && l === 1) { cx.translate(p.x * 2, 0); cx.scale(-1, 1); } cx.translate(p.x, p.y); cx.scale(k, k); quadro(i, l, p.passo, 0, 0); cx.restore();
    if (p.pn) { caixa(p.x - 30, p.y - 226, 60, 40, 18, '#fff'); for (var k = 0; k < 3; k++) oval(p.x - 15 + k * 15, p.y - 206 + Math.sin(t / 160 - k) * 3, 5, 5, '#4b3fe0'); }
  }
  function lupa(x, y, c, t) { var r = 21 + Math.sin(t / 320 + x) * 1.6; oval(x, y, r + 4, r + 4, '#fff'); oval(x, y, r, r, c); cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.arc(x - 3, y - 3, 8, 0, 7); cx.stroke(); linha([x + 4, y + 4, x + 11, y + 11], '#fff', 5); }
  var EXTRA = {                                            // o que muda em cada fase: antes (embaixo dos bonecos)
    museu: function (t) {
      var A = f.ab, i, K = f.K, os = A.dino ? 3 : f.us.esqueleto || 0; if (A.egito && (i = tem('sarcofago'))) cx.drawImage(i, 300, 210);
      [[910, 240], [952, 230], [994, 230]].forEach(function (c, n) { if (os > n) linha([c[0], c[1], c[0], 350], '#fffaf0', 11); else { cx.setLineDash([2, 16]); linha([c[0], c[1], c[0], 350], 'rgba(255,255,255,.75)', 8); cx.setLineDash([]); } });
      if ((i = tem('rostos'))) K.P.ordem.w.o.forEach(function (q, n) { var e = EL.indexOf(pessoaNP(q[1])), x = [262, 396, 530, 664][n]; cx.save(); cx.beginPath(); cx.rect(x - 48, 622, 96, 92); cx.clip(); cx.drawImage(i, e * 96, 0, 96, 96, x - 48, 620, 96, 96); cx.restore(); caixa(x - 15, 606, 30, 28, 8, '#1b1740'); texto(n + 1, x, 628, 23, '#fff'); });
      if (!A.galeria) { cx.globalAlpha = .75 + Math.sin(t / 130) * .2; [[40, 830, 330, 830], [330, 830, 330, 1038], [40, 900, 330, 1000], [40, 1000, 330, 880]].forEach(function (l) { linha(l, '#ff2d55', 6); }); cx.globalAlpha = 1; [[330, 830], [330, 1036], [330, 880], [330, 1000]].forEach(function (q) { oval(q[0], q[1], 10, 10, '#fff'); }); }
      if (!f.vis.lanterna) { cx.save(); cx.translate(185, 884); cx.fillStyle = '#3a4360'; cx.fillRect(-32, -10, 42, 18); cx.beginPath(); cx.moveTo(10, -10); cx.lineTo(26, -19); cx.lineTo(26, 17); cx.lineTo(10, 8); cx.fill(); cx.fillStyle = '#ffe066'; cx.fillRect(26, -19, 8, 36); cx.restore(); }
      if (!A.cofre) { caixa(1372, 326, 46, 118, 8, '#2b3048'); caixa(1380, 336, 30, 98, 6, '#59657f'); cadeado(1395, 376, .62); } saidaChao(1020, 1034, 140, A.saida);
      if (!f.us.disjuntores) escuro(5, 'Falta uma lanterna acesa');
    },
    submarino: function (t) {
      [['baterias', 514], ['radio', 612]].forEach(function (d) { if (!f.ab[d[0]]) caixa(286, d[1], 118, 44, 8, '#b3132c'); }); if (f.etapa !== 'jogo' || f.ab.escotilha) return;
      var q = 1 - f.resta / f.total, X = 96 + (f.ab.valvulas ? .25 : .9 * q) * 900, y; cx.save(); cantos(96, 164, 1728, 842, 266); cx.clip(); cx.fillStyle = 'rgba(47,159,224,.45)'; cx.beginPath(); cx.moveTo(96, 164); for (y = 164; y <= 1006; y += 30) cx.lineTo(X + Math.sin(y / 70 + t / 700) * 22, y); cx.lineTo(96, 1006); cx.fill(); cx.restore();
    },
    casa: function () { if (f.ab.estante) { caixa(390, 552, 100, 140, 4, '#14113a'); for (var i = 0; i < 5; i++) caixa(396, 560 + i * 26, 88, 18, 4, '#a8703f'); } saidaChao(846, 1034, 160, f.ab.porta); if (!f.us.espelho && !f.us.cama) escuro(5, 'Falta uma vela acesa'); },
    trem: function (t) {
      if (f.etapa === 'jogo' && f.np) f.np.forEach(function (n, i) { var L = f.F.lug['susp' + (i + 1)], s = tem('b_' + n[0]), x = L[4], y = L[5] + 62; oval(x, y, 46, 14, 'rgba(255,201,61,.9)'); if (s) quadro(s, 0, 0, x, y); else foto('b_' + n[0]); });
      if (!f.ab.caldeira) caixa(1712, 676, 106, 100, 10, '#3a1a14'); var q = f.etapa === 'jogo' ? 1 - f.resta / f.total : 0; caixa(330, 1000, 1260, 62, 30, '#fff'); caixa(370, 1026, 1020, 10, 5, '#d5d0ea'); caixa(370, 1026, 1020 * q + 10, 10, 5, '#e0304a'); caixa(352 + 1020 * q, 1012, 48, 32, 10, '#b3263a'); texto('Fim da linha', 1482, 1040, 26, '#231b58');
    }
  };
  function saidaChao(x, y, w, ab) { caixa(x, y, w / 2 - 4, 26, 5, ab ? '#2fb866' : '#6b4226'); caixa(x + w / 2 + 4, y, w / 2 - 4, 26, 5, ab ? '#2fb866' : '#6b4226'); }
  function escuro(i, s) { var a = f.F.salas[i]; cx.fillStyle = 'rgba(15,13,43,.8)'; cx.fillRect(a[1], a[2], a[3], a[4]); if (f.etapa === 'jogo') { texto('Escuro demais', a[1] + a[3] / 2, a[2] + a[4] - 130, 32, '#d9d3ff'); texto(s, a[1] + a[3] / 2, a[2] + a[4] - 92, 26, '#d9d3ff'); } }
  function desenha(t) {
    cx.setTransform(Q, 0, 0, Q, 0, 0); cx.clearRect(0, 0, 1920, 1080); if (f.mo === 'solo' && f.etapa !== 'sala') return; var jogo = f.etapa === 'jogo', k, S = f.F.salas; EXTRA[f.fase](t);
    S.forEach(function (a, i) { if (!a[0] || f.salaAberta(i)) return; cx.save(); if (f.fase === 'submarino') { cantos(96, 164, 1728, 842, 266); cx.clip(); } cx.fillStyle = 'rgba(15,13,43,.72)'; cx.fillRect(a[1], a[2], a[3], a[4]); cx.restore(); cadeado(a[1] + a[3] / 2, a[2] + a[4] * .42, 1.5); if (jogo) { var d = f.F.portas.filter(function (p) { return p[6] && (p[0] === i || p[1] === i); })[0]; texto('Falta resolver: ' + f.K.nome[d[6]], a[1] + a[3] / 2, a[2] + a[4] * .42 + 100, a[3] < 400 ? 22 : 26, '#d9d3ff'); } });
    if (jogo) for (k in f.F.lug) { var L = f.F.lug[k], P = f.K.P[k]; if (f.pronto(k) || !f.salaAberta(L[1]) || /^susp/.test(k)) continue; lupa(L[4], L[5], P.k === 'busca' ? '#c2410c' : P.k === 'info' ? '#4b3fe0' : '#14663a', t); }
    f.ativos().map(function (p) { return [p.y, function () { gente(p, t); }]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (a) { a[1](); });
    if (jogo) f.ativos().forEach(function (p) { if (p.rota && p.rota.l.length) { var q = p.rota.l[p.rota.l.length - 1]; cx.lineWidth = 6; cx.strokeStyle = pessoa(p.b)[2]; cx.beginPath(); cx.ellipse(q[0], q[1], 32 + Math.sin(t / 120) * 4, 11, 0, 0, 7); cx.stroke(); } });
  }

  // ---- textos
  var ult = {}; function poe(id, h) { if (ult[id] !== h) { ult[id] = h; $(id).innerHTML = h; } }
  function textos() {
    if (f.etapa !== 'jogo') return; var S = f.mo === 'solo', at = f.ativos(); poe('tempo', hora(f.resta)); $('tempo').className = f.resta <= 60 ? 'fim' : '';
    if (S) { $('cads').hidden = $('bolsa').hidden = true; $('sob').hidden = false; corrida(); } else {
      $('cads').hidden = false; $('sob').hidden = true; poe('cads', f.F.trancas.map(function (q) { var n = q[1], ab = f.ab[q[0]], d = f.dono[q[0]] && f.j(f.dono[q[0]]); return '<div class="cad' + (ab ? ' ab' : '') + '">' + (d ? '<i ' + pos(d.b) + '></i>' : '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M12 26V18a12 12 0 0 1 24 0' + (ab ? '' : 'v8') + '" fill="none" stroke="currentColor" stroke-width="6"/><rect x="5" y="25" width="38" height="28" rx="7" fill="currentColor"/></svg>') + '<span>' + n + '</span></div>'; }).join(''));
      var c = {}; f.bolsa.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); var b = Object.keys(c).map(function (x) { return E.ITEM[x] + (c[x] > 1 ? ' ×' + c[x] : ''); }).join(', '); $('bolsa').hidden = false; poe('bolsa', 'Mochila: <b>' + (b || 'vazia') + '</b>');
    }
    $('msg').hidden = !f.msg; if (f.msg) { $('msg').className = f.msg.k; poe('msg', f.msg.t); } var ms = Math.max.apply(null, at.map(function (p) { return p.atraso || 0; }).concat(0)); poe('info', 'atraso ' + ms + ' ms' + (ac && ac.state !== 'running' ? ' · aperte uma seta na TV para ligar o som' : ''));
  }
  function corrida() {
    poe('solo', f.js.filter(function (p) { return p.on; }).map(function (p) { var o = p.solo, h = ''; for (var i = 0; i < E.PORTAS_S; i++) h += '<div class="po' + (i < o.p ? ' ab' : i === o.p ? ' ag' : '') + '"></div>'; return '<div class="pista"><i class="bo" style="background-image:url(img/b_' + p.b + '.webp?v=1);left:' + (o.fim ? 89.8 : 17 + o.p * 9.3) + '%"></i><b>' + nomeH(p.b) + '</b>' + h + '<em>' + (o.fim ? (f.ordemCh.indexOf(p.uid) + 1) + 'º' : '') + '</em></div>'; }).join('')); $('solo').className = 'n' + f.ativos().length;
  }
  var a0 = 0, soma = 0, qd = 0, n = 0, lentos = 0;
  function quadroTela(t) {
    requestAnimationFrame(quadroTela); var dt = Math.min(.05, (t - a0) / 1000 || .016); if (a0) { soma += t - a0; qd++; } a0 = t;
    if (qd === 90) { if (soma / qd > 24 && Q > .5 && document.visibilityState === 'visible' && ++lentos > 1) { tam(Q > .7 ? .667 : .5); lentos = 0; } window.__fps = Math.round(1000 * qd / soma); soma = qd = 0; }
    var antes = f.etapa; f.anda(dt);
    if (antes === 'jogo' && f.etapa === 'fim') { if (f.ganhou && f.mo !== 'solo' && f.resta > rec) { rec = f.resta; try { localStorage.setItem('es_rec', rec); } catch (e) { } } sala(); }
    libera(); desenha(t); if (++n % 4 === 0) textos(); if (rede) f.ativos().concat(f.esp).forEach(function (p) { var v = f.ve(p.uid); v.qr = qrT ? 1 : 0; v.nm = NM; if (f.etapa !== 'jogo') v.mu = MUS.on ? 1 : 0; rede.envia(p.uid, v, quem[p.uid] ? quem[p.uid].pg : 0); });
  }
  requestAnimationFrame(quadroTela);
})();
