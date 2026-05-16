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

    // Highlight active page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    links?.querySelectorAll('a').forEach((a) => {
      const href = a.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        a.classList.add('active');
      }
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

  document.addEventListener('DOMContentLoaded', () => {
    initIntroSplash();
    initNavbar();
    initReveal();
    initPortfolioFilter();
    initCounters();
  });
})();
