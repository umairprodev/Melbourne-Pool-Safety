/* =============================================
   MELBOURNE POOL SAFETY — JAVASCRIPT
   ============================================= */

(function () {
  'use strict';

  /* ===== NAVBAR SCROLL ===== */
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  function onScroll() {
    const scrollY = window.scrollY;
    navbar.classList.toggle('scrolled', scrollY > 40);
    backToTop.classList.toggle('visible', scrollY > 400);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ===== BACK TO TOP ===== */
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ===== MOBILE MENU ===== */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ===== SMOOTH SCROLL for nav links ===== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ===== SCROLL REVEAL ===== */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  /* ===== FAQ ACCORDION ===== */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all
      faqItems.forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      // Toggle clicked
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ===== COMPLIANCE CHECKLIST ===== */
  const checklistItems = document.querySelectorAll('.checklist-item');
  const scoreCircle = document.getElementById('score-circle');
  const scoreNum = document.getElementById('score-num');
  const scoreTitle = document.getElementById('score-title');
  const scoreDesc = document.getElementById('score-desc');
  const TOTAL = checklistItems.length;
  const CIRCUMFERENCE = 314; // 2 * PI * r (r=50)

  const scoreMessages = [
    { min: 0, max: 0, title: 'Start Checking', desc: 'Tap each item above to check it off and see your estimated compliance score.' },
    { min: 1, max: 3, title: 'Just Getting Started', desc: 'Keep going — check all items to see how your barrier measures up against Victorian requirements.' },
    { min: 4, max: 6, title: 'Looking Promising', desc: 'A good start! Make sure you check remaining items — every requirement must be met for compliance.' },
    { min: 7, max: 9, title: 'Nearly There!', desc: 'Almost compliant. Even a single failed item means a non-compliance notice. Book an inspection to be certain.' },
    { min: 10, max: 10, title: 'Looks Compliant!', desc: 'Great job! However, only a licensed inspector can officially certify your pool. Book now to get your Form 23.' },
  ];

  function updateScore() {
    const checked = document.querySelectorAll('.checklist-item.checked').length;
    const pct = checked / TOTAL;
    const offset = CIRCUMFERENCE - (pct * CIRCUMFERENCE);

    scoreCircle.style.strokeDashoffset = offset;

    // Color change
    if (pct === 0) scoreCircle.style.stroke = '#CBD5E0';
    else if (pct < 0.5) scoreCircle.style.stroke = '#FF7A00';
    else if (pct < 0.85) scoreCircle.style.stroke = '#00A8A8';
    else scoreCircle.style.stroke = '#22C55E';

    scoreNum.textContent = checked;

    const msg = scoreMessages.find(m => checked >= m.min && checked <= m.max) || scoreMessages[0];
    scoreTitle.textContent = msg.title;
    scoreDesc.textContent = msg.desc;
  }

  checklistItems.forEach(item => {
    item.addEventListener('click', () => {
      item.classList.toggle('checked');
      const isChecked = item.classList.contains('checked');
      item.setAttribute('aria-checked', isChecked);
      updateScore();
    });

    // Keyboard support
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });

  updateScore();

  /* ===== FORM VALIDATION & SUBMISSION ===== */
  const form = document.getElementById('bookingForm');
  const formSuccess = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');

  function validateField(input) {
    const id = input.id;
    const errorEl = document.getElementById(id + '-error');
    let error = '';

    if (input.hasAttribute('required') && !input.value.trim()) {
      error = 'This field is required.';
    } else if (id === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      error = 'Please enter a valid email address.';
    } else if (id === 'phone' && input.value && !/^[\d\s\+\-\(\)]{8,}$/.test(input.value)) {
      error = 'Please enter a valid phone number.';
    } else if (input.tagName === 'SELECT' && input.hasAttribute('required') && !input.value) {
      error = 'Please select an option.';
    }

    if (errorEl) errorEl.textContent = error;
    input.classList.toggle('error', !!error);
    return !error;
  }

  // Live validation on blur
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const fields = form.querySelectorAll('input[required], select[required]');
    let isValid = true;

    fields.forEach(field => {
      if (!validateField(field)) isValid = false;
    });

    if (!isValid) {
      const firstError = form.querySelector('.error');
      if (firstError) firstError.focus();
      return;
    }

    // Simulate submission
    submitBtn.disabled = true;
    const btnText = submitBtn.querySelector('span');
    btnText.textContent = 'Sending…';
    submitBtn.style.opacity = '0.75';

    setTimeout(() => {
      form.style.display = 'none';
      formSuccess.style.display = 'block';

      // Scroll into view
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1200);
  });

  /* ===== COUNTER ANIMATION for stats ===== */
  const stats = document.querySelectorAll('.stat strong');
  let statsAnimated = false;

  function animateStat(el) {
    const text = el.textContent;
    const num = parseFloat(text);
    if (isNaN(num)) return;

    const suffix = text.replace(/[\d.]/g, '');
    const duration = 1200;
    const start = performance.now();
    const isDecimal = text.includes('.');

    function update(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const value = num * eased;
      el.textContent = (isDecimal ? value.toFixed(1) : Math.round(value)) + suffix;
      if (elapsed < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const heroObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !statsAnimated) {
      statsAnimated = true;
      stats.forEach(s => animateStat(s));
    }
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) heroObserver.observe(heroStats);

  /* ===== Active nav link highlighting ===== */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === '#' + id ? 'var(--navy)' : '';
          a.style.fontWeight = a.getAttribute('href') === '#' + id ? '600' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

  /* ===== Staggered card animations ===== */
  function addStagger(selector, delay = 100) {
    const cards = document.querySelectorAll(selector);
    cards.forEach((card, i) => {
      card.style.transitionDelay = `${i * delay}ms`;
    });
  }

  addStagger('.service-card', 80);
  addStagger('.why-card', 80);
  addStagger('.legal-card', 100);
  addStagger('.step', 120);

  /* ===== Prefers reduced motion ===== */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.reveal').forEach(el => {
      el.classList.add('visible');
      el.style.transition = 'none';
    });
    document.querySelectorAll('[style*="transition-delay"]').forEach(el => {
      el.style.transitionDelay = '0ms';
    });
  }

})();
