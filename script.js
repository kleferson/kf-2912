(() => {
  'use strict';

  const raiz = document.documentElement;
  raiz.classList.add('js');

  const $ = (seletor, escopo = document) => escopo.querySelector(seletor);
  const $$ = (seletor, escopo = document) => Array.from(escopo.querySelectorAll(seletor));
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* =====================================================
     Céu estrelado
     ===================================================== */
  const ceu = $('#ceu');
  const ctx = ceu.getContext('2d');
  const coresEstrela = ['#ffffff', '#fff3d6', '#ffe6bd', '#ffd9e2', '#dfe8ff'];
  let estrelas = [];
  let larguraCeu = 0;
  let alturaCeu = 0;
  let rafCeu = null;
  let inicioCeu = 0;
  let ultimoTempo = 0;

  function redimensionarCeu() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    larguraCeu = window.innerWidth;
    alturaCeu = window.innerHeight;
    ceu.width = Math.round(larguraCeu * dpr);
    ceu.height = Math.round(alturaCeu * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const quantidade = Math.min(170, Math.max(60, Math.round((larguraCeu * alturaCeu) / 8500)));
    estrelas = Array.from({ length: quantidade }, () => ({
      x: Math.random() * larguraCeu,
      y: Math.random() * alturaCeu,
      r: 0.35 + Math.random() * 1.25,
      a: 0.22 + Math.random() * 0.55,
      v: 0.25 + Math.random() * 0.85,
      f: Math.random() * Math.PI * 2,
      cor: coresEstrela[Math.floor(Math.random() * coresEstrela.length)],
      brilho: Math.random() < 0.08,
    }));
  }

  function desenharCeu(segundos) {
    ctx.clearRect(0, 0, larguraCeu, alturaCeu);

    for (const e of estrelas) {
      const cintilar = reduzirMovimento.matches ? 0.85 : 0.62 + 0.38 * Math.sin(segundos * e.v + e.f);
      ctx.globalAlpha = e.a * cintilar;
      ctx.fillStyle = e.cor;
      if (e.brilho) {
        ctx.shadowBlur = 7;
        ctx.shadowColor = e.cor;
      }
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Estrela cadente de vez em quando
    if (!reduzirMovimento.matches) {
      const ciclo = segundos % 13;
      if (ciclo > 8.6 && ciclo < 9.7) {
        const p = (ciclo - 8.6) / 1.1;
        const x0 = larguraCeu * 0.78;
        const y0 = alturaCeu * 0.12;
        const dx = -larguraCeu * 0.32;
        const dy = alturaCeu * 0.16;
        const x = x0 + dx * p;
        const y = y0 + dy * p;
        const caudaX = x - dx * 0.18;
        const caudaY = y - dy * 0.18;
        const grad = ctx.createLinearGradient(x, y, caudaX, caudaY);
        grad.addColorStop(0, 'rgba(255, 246, 220, ' + (0.85 * Math.sin(Math.PI * p)).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 246, 220, 0)');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(caudaX, caudaY);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function animarCeu(tempo) {
    ultimoTempo = Math.max(0, (tempo - inicioCeu) / 1000);
    desenharCeu(ultimoTempo);
    if (!reduzirMovimento.matches) {
      rafCeu = requestAnimationFrame(animarCeu);
    } else {
      rafCeu = null;
    }
  }

  function iniciarCeu() {
    redimensionarCeu();
    if (rafCeu !== null) {
      cancelAnimationFrame(rafCeu);
      rafCeu = null;
    }
    if (reduzirMovimento.matches) {
      desenharCeu(0);
    } else {
      inicioCeu = performance.now();
      rafCeu = requestAnimationFrame(animarCeu);
    }
  }

  let tempoResize = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(tempoResize);
    tempoResize = window.setTimeout(() => {
      redimensionarCeu();
      if (rafCeu === null) {
        desenharCeu(ultimoTempo);
      }
    }, 180);
  });

  if (typeof reduzirMovimento.addEventListener === 'function') {
    reduzirMovimento.addEventListener('change', iniciarCeu);
  }

  iniciarCeu();

  /* =====================================================
     Música
     ===================================================== */
  const trilha = $('#trilha');
  const btnMusica = $('#btnMusica');

  function atualizarBotaoMusica() {
    const tocando = !trilha.paused && !trilha.ended;
    btnMusica.classList.toggle('tocando', tocando);
    btnMusica.setAttribute('aria-pressed', String(tocando));
    btnMusica.setAttribute('aria-label', tocando ? 'Pausar música' : 'Tocar música');
  }

  const VOLUME_MUSICA = 0.85;
  let fadeMusica = null;

  function tocarMusica() {
    window.clearInterval(fadeMusica);
    if (trilha.currentTime < 0.05) {
      trilha.volume = 0;
      fadeMusica = window.setInterval(() => {
        if (trilha.paused) {
          window.clearInterval(fadeMusica);
          return;
        }
        trilha.volume = Math.min(VOLUME_MUSICA, trilha.volume + 0.04);
        if (trilha.volume >= VOLUME_MUSICA) window.clearInterval(fadeMusica);
      }, 70);
    } else {
      trilha.volume = VOLUME_MUSICA;
    }
    const tentativa = trilha.play();
    if (tentativa && typeof tentativa.then === 'function') {
      tentativa.then(atualizarBotaoMusica).catch(() => {
        window.clearInterval(fadeMusica);
        trilha.volume = VOLUME_MUSICA;
        atualizarBotaoMusica();
      });
    } else {
      atualizarBotaoMusica();
    }
  }

  btnMusica.addEventListener('click', () => {
    if (trilha.paused) {
      tocarMusica();
    } else {
      trilha.pause();
      atualizarBotaoMusica();
    }
  });
  trilha.addEventListener('play', atualizarBotaoMusica);
  trilha.addEventListener('pause', atualizarBotaoMusica);
  trilha.addEventListener('ended', atualizarBotaoMusica);
  atualizarBotaoMusica();

  /* =====================================================
     Abertura
     ===================================================== */
  const corpo = document.body;
  const abertura = $('#abertura');
  const btnAbrir = $('#btnAbrir');
  const trilhaProgresso = $('#barraProgresso');
  const principal = $('#conteudo');

  // Enquanto a abertura está na frente, o conteúdo atrás não recebe foco nem clique
  principal.setAttribute('inert', '');

  let observador = null;

  function revelarVisiveis() {
    const alvos = $$('.revelar');
    if (reduzirMovimento.matches || !('IntersectionObserver' in window)) {
      alvos.forEach((el) => el.classList.add('visivel'));
      return;
    }
    observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('visivel');
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );
    alvos.forEach((el) => observador.observe(el));
  }

  let paginaAberta = false;

  function abrirPagina() {
    if (paginaAberta) return;
    paginaAberta = true;

    // A música começa ainda dentro do clique (liberado pelos navegadores)
    tocarMusica();

    abertura.classList.add('saindo');
    abertura.setAttribute('aria-hidden', 'true');

    window.setTimeout(() => {
      corpo.classList.remove('travado');
      corpo.classList.add('aberto');
      principal.removeAttribute('inert');
      window.scrollTo(0, 0);
      revelarVisiveis();
    }, 380);

    window.setTimeout(() => {
      abertura.hidden = true;
      btnAbrir.blur();
    }, 1000);
  }

  btnAbrir.addEventListener('click', abrirPagina);

  /* =====================================================
     Trilha de progresso (topo)
     ===================================================== */
  let progressoAgendado = false;

  function atualizarProgresso() {
    progressoAgendado = false;
    const maximo = raiz.scrollHeight - window.innerHeight;
    const p = maximo > 0 ? Math.min(1, Math.max(0, window.scrollY / maximo)) : 0;
    trilhaProgresso.style.setProperty('--p', p.toFixed(4));
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!progressoAgendado) {
        progressoAgendado = true;
        requestAnimationFrame(atualizarProgresso);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', atualizarProgresso);

  /* =====================================================
     Fotos — carrossel
     ===================================================== */
  const trilhaFotos = $('#fotosTrilha');
  const cards = $$('.polaroide', trilhaFotos);
  const pontos = $('#pontosFotos');
  const setaAntes = $('#setaAntes');
  const setaDepois = $('#setaDepois');
  let indiceAtual = 0;
  let atualizacaoFotos = null;

  cards.forEach((card, i) => {
    const ponto = document.createElement('button');
    ponto.type = 'button';
    ponto.className = 'ponto';
    ponto.setAttribute('aria-label', 'Ver foto ' + (i + 1) + ' de ' + cards.length);
    ponto.addEventListener('click', () => irParaFoto(i));
    pontos.appendChild(ponto);
  });
  const botoesPonto = $$('.ponto', pontos);

  function irParaFoto(indice, suave = true) {
    const i = Math.max(0, Math.min(cards.length - 1, indice));
    const card = cards[i];
    const retCard = card.getBoundingClientRect();
    const retTrilha = trilhaFotos.getBoundingClientRect();
    const alvo =
      trilhaFotos.scrollLeft +
      (retCard.left - retTrilha.left) -
      (trilhaFotos.clientWidth - retCard.width) / 2;
    trilhaFotos.scrollTo({
      left: alvo,
      behavior: suave && !reduzirMovimento.matches ? 'smooth' : 'auto',
    });
  }

  function atualizarFotoAtual() {
    atualizacaoFotos = null;
    const retTrilha = trilhaFotos.getBoundingClientRect();
    const centro = retTrilha.left + retTrilha.width / 2;
    let melhor = 0;
    let menorDistancia = Infinity;
    cards.forEach((card, i) => {
      const ret = card.getBoundingClientRect();
      const distancia = Math.abs(ret.left + ret.width / 2 - centro);
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        melhor = i;
      }
    });
    if (melhor !== indiceAtual) {
      indiceAtual = melhor;
      botoesPonto.forEach((b, i) =>
        b.setAttribute('aria-current', i === indiceAtual ? 'true' : 'false')
      );
      setaAntes.disabled = indiceAtual === 0;
      setaDepois.disabled = indiceAtual === cards.length - 1;
    }
  }

  trilhaFotos.addEventListener(
    'scroll',
    () => {
      if (atualizacaoFotos === null) {
        atualizacaoFotos = requestAnimationFrame(atualizarFotoAtual);
      }
    },
    { passive: true }
  );

  setaAntes.addEventListener('click', () => irParaFoto(indiceAtual - 1));
  setaDepois.addEventListener('click', () => irParaFoto(indiceAtual + 1));

  trilhaFotos.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowRight') {
      evento.preventDefault();
      irParaFoto(indiceAtual + 1);
    } else if (evento.key === 'ArrowLeft') {
      evento.preventDefault();
      irParaFoto(indiceAtual - 1);
    }
  });

  let tempoResizeFotos = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(tempoResizeFotos);
    tempoResizeFotos = window.setTimeout(() => irParaFoto(indiceAtual, false), 160);
  });

  botoesPonto.forEach((b, i) => b.setAttribute('aria-current', i === 0 ? 'true' : 'false'));
  setaAntes.disabled = true;

  /* =====================================================
     Bolo e velas
     ===================================================== */
  const velas = $$('.vela');
  const btnSoprar = $('#btnSoprar');
  const statusVelas = $('#statusVelas');
  const parabens = $('#parabens');
  const confetes = $('#confetes');
  const palcoBolo = $('#boloPalco');
  let comemorou = false;
  let temporizadorConfete = null;
  let ctxSom = null;

  function velasAcesas() {
    return velas.filter((v) => !v.classList.contains('apagada')).length;
  }

  function atualizarStatusVelas() {
    const acesas = velasAcesas();
    statusVelas.classList.toggle('feito', acesas === 0);

    if (acesas === velas.length) {
      statusVelas.textContent = 'Duas velinhas acesas. Toque nas velas para apagar.';
      btnSoprar.textContent = 'Assoprar as velas';
    } else if (acesas === 0) {
      statusVelas.textContent = 'Pedido feito! Que ele se realize. ✨';
      btnSoprar.textContent = 'Acender as velas de novo';
    } else if (acesas === 1) {
      statusVelas.textContent = 'Falta uma velinha...';
      btnSoprar.textContent = 'Assoprar as velas';
    } else {
      statusVelas.textContent = 'Faltam ' + acesas + ' velinhas...';
      btnSoprar.textContent = 'Assoprar as velas';
    }

    palcoBolo.classList.toggle('sem-luz', acesas === 0);
  }

  function somDeSopro() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!ctxSom) ctxSom = new Ctx();
      if (ctxSom.state === 'suspended') ctxSom.resume();

      const duracao = 0.42;
      const buffer = ctxSom.createBuffer(1, Math.floor(ctxSom.sampleRate * duracao), ctxSom.sampleRate);
      const dados = buffer.getChannelData(0);
      for (let i = 0; i < dados.length; i++) {
        const x = i / dados.length;
        dados[i] = (Math.random() * 2 - 1) * Math.pow(1 - x, 2.2);
      }

      const fonte = ctxSom.createBufferSource();
      fonte.buffer = buffer;

      const filtro = ctxSom.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.Q.value = 0.7;
      const agora = ctxSom.currentTime;
      filtro.frequency.setValueAtTime(950, agora);
      filtro.frequency.exponentialRampToValueAtTime(240, agora + duracao);

      const ganho = ctxSom.createGain();
      ganho.gain.setValueAtTime(0.0001, agora);
      ganho.gain.exponentialRampToValueAtTime(0.16, agora + 0.05);
      ganho.gain.exponentialRampToValueAtTime(0.0001, agora + duracao);

      fonte.connect(filtro).connect(ganho).connect(ctxSom.destination);
      fonte.start();
    } catch (erro) {
      // O sopro é só um detalhe: se o som não puder tocar, o resto continua funcionando.
      void erro;
    }
  }

  function soltarConfetes() {
    if (reduzirMovimento.matches) return;
    const quantidade = window.innerWidth < 480 ? 46 : 78;
    const cores = ['#e6bd77', '#f8e5b9', '#e9a8b6', '#f6f0e4', '#d98f73', '#9fb4ea'];
    const fragmento = document.createDocumentFragment();

    confetes.replaceChildren();
    for (let i = 0; i < quantidade; i++) {
      const confete = document.createElement('span');
      confete.className = 'confete';
      const tamanho = 6 + Math.random() * 8;
      const cor = cores[i % cores.length];
      confete.style.setProperty('--x', (Math.random() * 100).toFixed(2) + 'vw');
      confete.style.setProperty('--cor', cor);
      confete.style.setProperty('--dur', (2.8 + Math.random() * 2.2).toFixed(2) + 's');
      confete.style.setProperty('--atraso', (Math.random() * 0.45).toFixed(2) + 's');
      confete.style.setProperty('--deriva', (Math.random() * 200 - 100).toFixed(0) + 'px');
      confete.style.setProperty('--giro', (Math.random() * 900 - 450).toFixed(0) + 'deg');
      confete.style.setProperty('--tam', tamanho.toFixed(1) + 'px');
      confete.style.borderRadius = Math.random() < 0.35 ? '50%' : '2px';
      fragmento.appendChild(confete);
    }
    confetes.appendChild(fragmento);

    window.clearTimeout(temporizadorConfete);
    temporizadorConfete = window.setTimeout(() => confetes.replaceChildren(), 6000);
  }

  function comemorar() {
    if (comemorou) return;
    comemorou = true;
    parabens.hidden = false;
    soltarConfetes();
  }

  function esconderComemoracao() {
    comemorou = false;
    parabens.hidden = true;
    if (temporizadorConfete !== null) {
      window.clearTimeout(temporizadorConfete);
      temporizadorConfete = null;
    }
    confetes.replaceChildren();
  }

  function apagarVela(vela) {
    if (vela.classList.contains('apagada')) return;
    vela.classList.add('apagada');
    vela.setAttribute('aria-pressed', 'true');
    vela.setAttribute('aria-label', 'Vela de número ' + vela.dataset.numero + ' apagada. Toque para acender.');
    atualizarStatusVelas();
    if (velasAcesas() === 0) comemorar();
  }

  function acenderVela(vela) {
    if (!vela.classList.contains('apagada')) return;
    vela.classList.remove('apagada');
    // Reinicia a animação da fumaça para a próxima vez que for apagada
    const fumaca = $('.fumaca', vela);
    if (fumaca) {
      fumaca.style.animation = 'none';
      void fumaca.offsetWidth;
      fumaca.style.animation = '';
    }
    vela.setAttribute('aria-pressed', 'false');
    vela.setAttribute('aria-label', 'Vela de número ' + vela.dataset.numero + ' acesa. Toque para apagar.');
    if (comemorou) esconderComemoracao();
    atualizarStatusVelas();
  }

  velas.forEach((vela) => {
    vela.addEventListener('click', () => {
      if (vela.classList.contains('apagada')) {
        acenderVela(vela);
      } else {
        apagarVela(vela);
      }
    });
  });

  btnSoprar.addEventListener('click', () => {
    const acesas = velas.filter((v) => !v.classList.contains('apagada'));
    if (acesas.length > 0) {
      somDeSopro();
      acesas.forEach((vela, i) => {
        window.setTimeout(() => apagarVela(vela), i * 260);
      });
    } else {
      esconderComemoracao();
      velas.forEach((vela) => acenderVela(vela));
    }
  });

  atualizarStatusVelas();

  /* =====================================================
     Cartinha
     ===================================================== */
  const cenaEnvelope = $('#envelopeCena');
  const btnEnvelope = $('#btnEnvelope');
  const cartaPapel = $('#cartaPapel');

  btnEnvelope.addEventListener('click', () => {
    if (btnEnvelope.getAttribute('aria-expanded') === 'true') return;
    btnEnvelope.setAttribute('aria-expanded', 'true');
    cenaEnvelope.classList.add('abrindo');

    window.setTimeout(() => {
      btnEnvelope.hidden = true;
      cartaPapel.hidden = false;
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          cartaPapel.classList.add('visivel');
          cartaPapel.focus({ preventScroll: true });
          cartaPapel.scrollIntoView({
            behavior: reduzirMovimento.matches ? 'auto' : 'smooth',
            block: 'center',
          });
        });
      });
    }, 620);
  });

  atualizarProgresso();
})();
