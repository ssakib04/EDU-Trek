/**
 * EDU Trek — Shared UI & animations
 */

(function () {
  'use strict';

  // ——— Intro splash (first visit per session) ———
  const INTRO_KEY = 'edutrek_intro_seen';

  function initIntroSplash() {
    const splash = document.getElementById('intro-splash');
    if (!splash) return;

    // Briefly cycle through services/site functions during splash
    const linesEl = splash.querySelector('[data-intro-lines]');
    const items = [
      'Study Abroad Consultancy',
      'Visa & Documentation',
      'Travel Packages & Ticketing',
      'Free Consultation',
      'Register & Pay (bKash)',
      'Browse Portfolio & Contact Us',
    ];
    let i = 0;
    if (linesEl) {
      linesEl.textContent = items[0];
      const interval = setInterval(() => {
        i = (i + 1) % items.length;
        linesEl.classList.remove('intro-splash__lines--in');
        // force reflow for animation restart
        void linesEl.offsetWidth;
        linesEl.textContent = items[i];
        linesEl.classList.add('intro-splash__lines--in');
      }, 420);
      setTimeout(() => clearInterval(interval), 2600);
    }

    if (sessionStorage.getItem(INTRO_KEY)) {
      splash.remove();
      return;
    }

    document.body.classList.add('no-scroll');

    const duration = 2800;
    setTimeout(() => {
      splash.classList.add('hidden');
      document.body.classList.remove('no-scroll');
      sessionStorage.setItem(INTRO_KEY, '1');
      setTimeout(() => splash.remove(), 900);
    }, duration);
  }

  // ——— Navbar scroll & mobile menu ———
  function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const toggle = document.querySelector('.navbar__toggle');
    const links = document.querySelector('.navbar__links');

    if (!navbar) return;

    // Always visible navy bar; solidify slightly on scroll
    navbar.classList.add('navbar--ready');
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
    if (window.scrollY > 20) navbar.classList.add('scrolled');

    if (toggle && links) {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('open');
        links.classList.toggle('open');
        document.body.classList.toggle('no-scroll');
      });

      links.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          toggle.classList.remove('open');
          links.classList.remove('open');
          document.body.classList.remove('no-scroll');
        });
      });
    }

    // Highlight only the page the visitor is on.
    // Compare filenames so links like ../about.html still match about.html,
    // and treat a directory URL (GitHub Pages /EDU-Trek/) as the homepage.
    const pathName = (window.location.pathname.split('/').pop() || '').split('?')[0];
    const currentPage = !pathName || !pathName.includes('.') ? 'index.html' : pathName.toLowerCase();
    links?.querySelectorAll('a').forEach((a) => {
      const href = (a.getAttribute('href') || '').split('?')[0].split('#')[0];
      if (/^(https?:|mailto:|tel:)/i.test(href)) return;
      const hrefName = (href.split('/').pop() || '').toLowerCase();
      const isHomeLink = hrefName === '' || hrefName === '.' || hrefName === 'index.html';
      const isCurrent = hrefName === currentPage || (currentPage === 'index.html' && isHomeLink);
      a.classList.toggle('active', isCurrent);
    });
  }

  // ——— Scroll reveal ———
  function initReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // ——— Portfolio filters ———
  function initPortfolioFilter() {
    const filters = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('.portfolio-item');

    if (!filters.length || !items.length) return;

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.filter;

        filters.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        items.forEach((item) => {
          const match = category === 'all' || item.dataset.category === category;
          item.style.display = match ? '' : 'none';
          if (match) {
            item.style.animation = 'fadeUp 0.5s ease both';
          }
        });
      });
    });
  }

  // ——— Counter animation ———
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const suffix = el.dataset.suffix || '';
          let current = 0;
          const step = Math.ceil(target / 60);

          const tick = () => {
            current += step;
            if (current >= target) {
              el.textContent = target + suffix;
              return;
            }
            el.textContent = current + suffix;
            requestAnimationFrame(tick);
          };
          tick();
          observer.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((c) => observer.observe(c));
  }

  // ——— Smooth scroll animations ———
  function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href !== '#') {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  // ——— Enhanced button hover effects ———
  function initButtonHovers() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach((btn) => {
      btn.addEventListener('mouseenter', function() {
        this.style.transition = 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
      });
    });
  }

  // ——— Card entrance animations ———
  function initCardAnimations() {
    const cards = document.querySelectorAll('.card');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.animation = 'cardEntrance 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    cards.forEach((card) => observer.observe(card));
  }

  // ——— Inject card entrance keyframes ———
  function injectStyleKeyframes() {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes cardEntrance {
        0% {
          opacity: 0;
          transform: translateY(30px) scale(0.95);
        }
        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `;
    document.head.appendChild(style);
  }

  // ——— Enhanced page transition ———
  function initPageTransitions() {
    // Fade in on page load
    document.body.style.opacity = '0';
    setTimeout(() => {
      document.body.style.transition = 'opacity 0.6s ease';
      document.body.style.opacity = '1';
    }, 50);
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectStyleKeyframes();
    initPageTransitions();
    initIntroSplash();
    initNavbar();
    initReveal();
    initPortfolioFilter();
    initCounters();
    initSmoothScroll();
    initButtonHovers();
    initCardAnimations();
  });
})();
