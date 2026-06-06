/**
 * EDU Trek — Journey pathway: route users to the right page/section
 */
(function () {
  'use strict';

  const ROUTES = {
    study: { href: '#programs-carousel', label: 'Explore programs below' },
    visa: { href: 'register.html', query: '?service_type=visa', label: 'Start visa registration' },
    travel: { href: 'portfolio.html?filter=travel', label: 'View travel portfolio' },
    register: { href: 'register.html', label: 'Open registration form' },
    stories: { href: '#testimonials-carousel', label: 'Read success stories' },
    consult: { href: 'contact.html', label: 'Contact our team' },
    events: { href: 'portfolio.html?filter=events', label: 'See upcoming events' },
    about: { href: 'about.html', label: 'Meet our team' },
  };

  function initPathwayCards() {
    document.querySelectorAll('[data-pathway]').forEach((card) => {
      card.addEventListener('click', (e) => {
        const key = card.dataset.pathway;
        const route = ROUTES[key];
        if (!route) return;

        if (route.href.startsWith('#')) {
          e.preventDefault();
          const el = document.querySelector(route.href);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            el.classList.add('pathway-highlight');
            setTimeout(() => el.classList.remove('pathway-highlight'), 2200);
          }
          return;
        }

        window.location.href = route.href + (route.query || '');
      });
    });
  }

  function initPathFinderCTA() {
    const resultEl = document.getElementById('path-finder-result');
    const cta = document.getElementById('path-finder-cta');
    if (!cta) return;

    document.addEventListener('pathfinder:complete', (e) => {
      const { region, field, level } = e.detail || {};
      if (resultEl) {
        const params = new URLSearchParams({
          destination: region,
          field,
          level,
        });
        cta.href = `register.html?${params.toString()}`;
        cta.textContent = 'Continue to registration →';
        cta.classList.add('btn--primary');
        cta.classList.remove('btn--outline');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPathwayCards();
    initPathFinderCTA();
  });
})();
