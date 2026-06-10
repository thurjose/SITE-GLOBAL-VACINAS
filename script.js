/* ================================================================
   GLOBAL VACINAS — script.js
   ================================================================ */

/* ── Referências DOM ── */
const header    = document.getElementById('header');
const hamburger = document.getElementById('hamburger');
const nav       = document.getElementById('nav');
const dropItems = document.querySelectorAll('.nav__item--dropdown');

/* ================================================================
   1. HAMBURGER — abre/fecha o menu mobile
   ================================================================ */
hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('is-open');
  nav.classList.toggle('is-open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

/* Fecha o menu ao clicar em qualquer link que não seja dropdown-toggle */
nav.querySelectorAll('a.nav__link, .dropdown__link').forEach(link => {
  link.addEventListener('click', closeNav);
});

function closeNav() {
  hamburger.classList.remove('is-open');
  nav.classList.remove('is-open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}


/* ================================================================
   2. DROPDOWNS — toggle no mobile, hover no desktop via CSS
   ================================================================ */
dropItems.forEach(item => {
  const toggle = item.querySelector('.nav__dropdown-toggle');

  toggle.addEventListener('click', e => {
    /* No desktop com hover, o CSS já cuida — só usamos JS no mobile */
    if (window.innerWidth <= 768) {
      e.stopPropagation();
      const isOpen = item.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));

      /* Fecha os outros dropdowns abertos */
      dropItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('is-open');
          other.querySelector('.nav__dropdown-toggle')
            ?.setAttribute('aria-expanded', 'false');
        }
      });
    }
  });

  /* No desktop, adiciona is-open no hover para acessibilidade por teclado */
  if (window.innerWidth > 768) {
    item.addEventListener('mouseenter', () => item.classList.add('is-open'));
    item.addEventListener('mouseleave', () => item.classList.remove('is-open'));
  }
});

/* Fecha dropdowns ao clicar fora */
document.addEventListener('click', e => {
  if (!e.target.closest('.nav__item--dropdown')) {
    dropItems.forEach(item => {
      item.classList.remove('is-open');
      item.querySelector('.nav__dropdown-toggle')
        ?.setAttribute('aria-expanded', 'false');
    });
  }
});

/* Fecha dropdowns ao pressionar Escape */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    dropItems.forEach(item => item.classList.remove('is-open'));
    closeNav();
  }
});


/* ================================================================
   3. HEADER — sombra ao rolar a página
   ================================================================ */
function handleScroll() {
  header.classList.toggle('header--scrolled', window.scrollY > 10);
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll(); /* executa uma vez ao carregar */


/* ================================================================
   4. RESIZE — fecha menu e reinicia dropdowns ao ampliar tela
   ================================================================ */
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    closeNav();
    dropItems.forEach(item => {
      item.classList.remove('is-open');

      /* Re-adiciona listeners de hover para desktop após resize */
      item.addEventListener('mouseenter', () => item.classList.add('is-open'));
      item.addEventListener('mouseleave', () => item.classList.remove('is-open'));
    });
  }
});


/* ================================================================
   5. SCROLL SUAVE — fallback para navegadores sem suporte nativo
   ================================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const id = anchor.getAttribute('href').slice(1);
    if (!id) return;

    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});


/* ================================================================
   6. ANIMAÇÃO DE ENTRADA — elementos aparecem ao rolar (opcional)
      Remove a classe 'fade-in' para desabilitar
   ================================================================ */
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

/* Aplica a animação nas seções e cards */
document.querySelectorAll(
  '.card, .servico-card, .parceiro, .convenio, .humanizar__item, .section-header'
).forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});


/* ================================================================
   7. HERO — alternância de imagens de fundo
   ================================================================ */
const heroSlides = document.querySelectorAll('.hero__slide');
if (heroSlides.length) {
  let activeIdx = 0;
  heroSlides[0].classList.add('active');

  setInterval(() => {
    heroSlides[activeIdx].classList.remove('active');
    activeIdx = (activeIdx + 1) % heroSlides.length;
    heroSlides[activeIdx].classList.add('active');
  }, 6000);
}

/* ================================================================
   8. FORMULÁRIO DE CONTATO — envia pelo WhatsApp
   ================================================================ */
const formContato = document.getElementById('form-contato');
if (formContato) {
  const feedback = document.getElementById('form-feedback');

  formContato.addEventListener('submit', e => {
    e.preventDefault();

    const campos = {
      nome:     document.getElementById('nome'),
      email:    document.getElementById('email'),
      telefone: document.getElementById('telefone'),
      mensagem: document.getElementById('mensagem'),
    };

    /* Validação simples campo a campo */
    let primeiroErro = null;
    Object.values(campos).forEach(el => el.classList.remove('invalid'));

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.email.value.trim());

    Object.entries(campos).forEach(([nome, el]) => {
      const vazio = el.value.trim() === '';
      const invalido = vazio || (nome === 'email' && !emailOk);
      if (invalido) {
        el.classList.add('invalid');
        if (!primeiroErro) primeiroErro = el;
      }
    });

    if (primeiroErro) {
      feedback.textContent = 'Por favor, preencha todos os campos corretamente.';
      feedback.className = 'form-feedback is-error';
      primeiroErro.focus();
      return;
    }

    /* Tudo certo — monta a mensagem e abre o WhatsApp */
    const texto = `Olá, vim pelo site!\n\n*Nome:* ${campos.nome.value}\n*E-mail:* ${campos.email.value}\n*Telefone:* ${campos.telefone.value}\n\n*Mensagem:* ${campos.mensagem.value}`;
    const url = `https://wa.me/554131502828?text=${encodeURIComponent(texto)}`;

    feedback.textContent = 'Tudo certo! Abrindo o WhatsApp…';
    feedback.className = 'form-feedback is-success';
    window.open(url, '_blank');
    formContato.reset();
  });
}

/* ================================================================
   9. NOSSAS VACINAS — expansão dos cards
   ================================================================ */
const vacinasGrid  = document.getElementById('vacinasGrid');
if (vacinasGrid) {
  const vacinaCards = vacinasGrid.querySelectorAll('.vacina-card');

  vacinaCards.forEach(card => {
    card.addEventListener('click', e => {
      /* Impede que o clique "vaze" para o document (que fecharia tudo) */
      e.stopPropagation();

      const jaEstaAberto = card.classList.contains('is-expanded');

      /* Fecha qualquer card que esteja aberto antes de abrir o novo */
      vacinaCards.forEach(c => c.classList.remove('is-expanded'));

      /* Se o card clicado não era o que estava aberto, abre ele.
         (Se já estava aberto, ele só fecha — efeito toggle.)        */
      if (!jaEstaAberto) {
        card.classList.add('is-expanded');
      }
    });

    /* Acessibilidade: abrir/fechar com Enter ou Espaço */
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  /* Clicar fora (no fundo da tela) fecha o card aberto */
  document.addEventListener('click', () => {
    vacinaCards.forEach(c => c.classList.remove('is-expanded'));
  });
}


/* ================================================================
   10. VOLTAR AO TOPO — aparece após rolar a página
   ================================================================ */
const backToTop = document.getElementById('backToTop');
if (backToTop) {
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('is-visible', window.scrollY > 400);
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


/* ================================================================
   11. LINK ATIVO NO MENU — destaca a página atual
   ================================================================ */
(() => {
  const atual = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link, .dropdown__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === atual) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();


/* ================================================================
   12. CONTADOR ANIMADO — números da página Quem Somos
   ================================================================ */
const numeros = document.querySelectorAll('.qs-numero__valor');
if (numeros.length) {
  const animar = el => {
    const texto = el.textContent.trim();
    const alvo = parseInt(texto.replace(/\D/g, ''), 10);
    if (!alvo) return;                      // ex.: valores não numéricos
    const sufixo = texto.replace(/[0-9]/g, ''); // mantém "+", "%", etc.
    const duracao = 1400;
    const inicio = performance.now();

    const passo = agora => {
      const p = Math.min((agora - inicio) / duracao, 1);
      const valor = Math.floor(p * alvo);
      el.textContent = valor + sufixo;
      if (p < 1) requestAnimationFrame(passo);
      else el.textContent = alvo + sufixo;
    };
    requestAnimationFrame(passo);
  };

  const obsNum = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animar(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  numeros.forEach(n => obsNum.observe(n));
}


/* ================================================================
   13. CIDADES ATENDIDAS — busca/filtro em tempo real
   ================================================================ */
const cidadeBusca = document.getElementById('cidadeBusca');
if (cidadeBusca) {
  const lista    = document.getElementById('cidadesLista');
  const itens    = Array.from(lista.querySelectorAll('.cidade-item'));
  const contador = document.getElementById('cidadeContador');
  const vazio    = document.getElementById('cidadesVazio');
  const total    = itens.length;

  /* guarda o nome "puro" de cada cidade (sem o SVG) */
  itens.forEach(li => {
    li.dataset.nome = li.textContent.trim();
  });

  /* remove acentos para a busca ser mais tolerante */
  const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const atualizarContador = visiveis => {
    if (cidadeBusca.value.trim() === '') {
      contador.textContent = `${total} cidades atendidas`;
    } else {
      contador.textContent =
        visiveis === 0 ? 'Nenhuma cidade encontrada'
        : visiveis === 1 ? '1 cidade encontrada'
        : `${visiveis} cidades encontradas`;
    }
  };

  const filtrar = () => {
    const termo = normalizar(cidadeBusca.value.trim());
    let visiveis = 0;

    itens.forEach(li => {
      const nome = li.dataset.nome;
      const combina = normalizar(nome).includes(termo);
      li.hidden = !combina;
      if (combina) visiveis++;
    });

    vazio.hidden = visiveis !== 0;
    atualizarContador(visiveis);
  };

  cidadeBusca.addEventListener('input', filtrar);
  atualizarContador(total);   /* estado inicial */
}


/* ================================================================
   14. COOKIE BANNER (LGPD)
   ================================================================ */
(() => {
  const STORAGE_KEY = 'gv_cookies_accepted';
  if (localStorage.getItem(STORAGE_KEY)) return;

  const banner = document.getElementById('cookieBanner');
  if (!banner) return;

  /* Mostra após 800ms para não bloquear o carregamento */
  setTimeout(() => banner.classList.add('is-visible'), 800);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, '1');
    banner.classList.remove('is-visible');
  };

  document.getElementById('cookieAccept')?.addEventListener('click', accept);
  document.getElementById('cookieEssential')?.addEventListener('click', accept);
})();