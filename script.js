/**
 * JESICA LUSA — PSICOPEDAGOGA
 * script.js — JavaScript principal
 *
 * Módulos:
 * 1. Inicialização dos ícones Feather
 * 2. Header (scroll + scroll-spy)
 * 3. Menu mobile (hambúrguer)
 * 4. Scroll suave (links internos)
 * 5. Animações de reveal ao rolar
 * 6. Contador de estatísticas
 * 7. Validação e envio do formulário
 * 8. Botão "Voltar ao topo"
 * 9. Ano dinâmico no footer
 */

/* ================================================================
   1. FEATHER ICONS — inicializa todos os ícones da página
================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof feather !== 'undefined') {
    feather.replace({ 'stroke-width': 2, 'class': '' });
  }

  // Inicializa os demais módulos após carregar o DOM
  initHeader();
  initMobileMenu();
  initSmoothScroll();
  initReveal();
  initCounters();
  initForm();
  initScrollTop();
  setFooterYear();
});

/* ================================================================
   2. HEADER — adiciona classe 'scrolled' ao rolar
================================================================ */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // executa na carga para caso a página já esteja scrollada
}

/* ================================================================
   3. MENU MOBILE — hambúrguer abre/fecha o overlay
================================================================ */
function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuLinks  = document.querySelectorAll('.mobile-menu__link');

  if (!hamburger || !mobileMenu) return;

  const openMenu = () => {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // impede scroll do body
  };

  const closeMenu = () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    hamburger.classList.contains('open') ? closeMenu() : openMenu();
  });

  // Fecha ao clicar em qualquer link do menu
  menuLinks.forEach(link => link.addEventListener('click', closeMenu));

  // Fecha ao pressionar Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMenu();
  });
}

/* ================================================================
   4. SCROLL SUAVE — para todos os links âncora internos
================================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      // Offset para compensar o header fixo
      const headerHeight = document.getElementById('header')?.offsetHeight || 70;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ================================================================
   5. REVEAL — animação ao rolar (IntersectionObserver)
================================================================ */
function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  // Usa IntersectionObserver para melhor performance
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Para de observar após animar (evita re-animação)
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,      // dispara quando 12% do elemento está visível
      rootMargin: '0px 0px -40px 0px', // margem inferior para antecipar
    }
  );

  elements.forEach(el => observer.observe(el));
}

/* ================================================================
   6. CONTADORES — animação dos números nas estatísticas
================================================================ */
function initCounters() {
  const counters = document.querySelectorAll('.stat__number[data-target]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target  = parseInt(el.dataset.target, 10);
    const duration = 1800; // ms
    const startTime = performance.now();

    // Função de easing (ease-out)
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const update = (currentTime) => {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.round(easeOut(progress) * target);

      el.textContent = value;

      if (progress < 1) requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  };

  // Inicia o contador apenas quando a seção entra na viewport
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
}

/* ================================================================
   7. FORMULÁRIO — validação e simulação de envio
================================================================ */
function initForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  // Mapeamento: campo → id do elemento de erro → mensagem de erro
  const validations = [
    {
      fieldId: 'nome',
      errorId: 'nomeError',
      validate: (val) => val.trim().length >= 2,
      message: 'Por favor, informe seu nome completo.',
    },
    {
      fieldId: 'email',
      errorId: 'emailError',
      validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
      message: 'Por favor, informe um e-mail válido.',
    },
    {
      fieldId: 'crianca',
      errorId: 'criancaError',
      validate: (val) => val !== '',
      message: 'Por favor, selecione a faixa etária da criança.',
    },
    {
      fieldId: 'mensagem',
      errorId: 'mensagemError',
      validate: (val) => val.trim().length >= 10,
      message: 'Por favor, descreva um pouco a situação (mínimo 10 caracteres).',
    },
  ];

  /**
   * Valida um campo individual
   * @returns {boolean} true se válido
   */
  const validateField = ({ fieldId, errorId, validate, message }) => {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);
    if (!field || !error) return true;

    const isValid = validate(field.value);

    if (!isValid) {
      field.classList.add('error');
      error.textContent = message;
    } else {
      field.classList.remove('error');
      error.textContent = '';
    }

    return isValid;
  };

  // Validação em tempo real ao sair de cada campo (blur)
  validations.forEach(rule => {
    const field = document.getElementById(rule.fieldId);
    if (field) {
      field.addEventListener('blur', () => validateField(rule));
      field.addEventListener('input', () => {
        // Limpa erro enquanto digita, se campo já tiver sido tocado
        if (field.classList.contains('error')) validateField(rule);
      });
    }
  });

  // Envio do formulário
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Valida todos os campos
    const results = validations.map(validateField);
    const isFormValid = results.every(Boolean);

    if (!isFormValid) {
      // Foca no primeiro campo inválido
      const firstErrorField = validations.find(r => {
        const field = document.getElementById(r.fieldId);
        return field && field.classList.contains('error');
      });
      if (firstErrorField) document.getElementById(firstErrorField.fieldId)?.focus();
      return;
    }

    // Simula envio (substitua por fetch real para seu backend)
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> Enviando...';

    await simulateFormSubmission();

    // Exibe mensagem de sucesso
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;

    const successEl = document.getElementById('formSuccess');
    if (successEl) {
      successEl.removeAttribute('hidden');
      successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    form.reset();

    // Reinicializa ícones feather no botão após reset
    if (typeof feather !== 'undefined') feather.replace({ 'stroke-width': 2 });
  });
}

/**
 * Simula um delay de envio de formulário
 * Substitua por uma chamada fetch() real ao seu backend/serviço de e-mail
 */
function simulateFormSubmission() {
  return new Promise(resolve => setTimeout(resolve, 1500));
}

/* ================================================================
   8. BOTÃO VOLTAR AO TOPO
================================================================ */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.removeAttribute('hidden');
    } else {
      btn.setAttribute('hidden', '');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ================================================================
   9. ANO DINÂMICO NO FOOTER
================================================================ */
function setFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ================================================================
   10. SCROLL-SPY — destaca link do menu ativo (nav desktop)
================================================================ */
(() => {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link:not(.nav__link--cta)');

  if (!sections.length || !navLinks.length) return;

  const setActive = () => {
    const scrollY     = window.scrollY;
    const headerH     = document.getElementById('header')?.offsetHeight || 70;
    let current       = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop - headerH - 60;
      if (scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('nav__link--active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('nav__link--active');
      }
    });
  };

  // Adiciona estilo para link ativo (injeta via JS para não poluir CSS)
  const style = document.createElement('style');
  style.textContent = `.nav__link--active { color: var(--clr-primary) !important; background: var(--clr-accent-light) !important; }`;
  document.head.appendChild(style);

  window.addEventListener('scroll', setActive, { passive: true });
  setActive(); // executa na carga
})();
