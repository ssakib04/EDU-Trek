/**
 * EDU Trek — Animated ambient background (stronger on home page)
 */
(function () {
  'use strict';

  function initAmbient() {
    if (document.getElementById('ambient-bg')) return;

    const isHome = document.body.classList.contains('page-home');
    const layer = document.createElement('div');
    layer.id = 'ambient-bg';
    layer.className = 'ambient-bg' + (isHome ? ' ambient-bg--vivid' : '');
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <div class="ambient-bg__mesh"></div>
      <div class="ambient-bg__mesh ambient-bg__mesh--2"></div>
      <span class="ambient-bg__orb ambient-bg__orb--1"></span>
      <span class="ambient-bg__orb ambient-bg__orb--2"></span>
      <span class="ambient-bg__orb ambient-bg__orb--3"></span>
      <span class="ambient-bg__orb ambient-bg__orb--4"></span>
      <span class="ambient-bg__orb ambient-bg__orb--5"></span>
      <span class="ambient-bg__orb ambient-bg__orb--6"></span>
      <span class="ambient-bg__ring ambient-bg__ring--1"></span>
      <span class="ambient-bg__ring ambient-bg__ring--2"></span>
      <svg class="ambient-bg__arcs" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <path class="ambient-bg__arc" d="M-50 400 Q300 200 600 400 T1250 400" />
        <path class="ambient-bg__arc ambient-bg__arc--2" d="M-80 520 Q400 320 700 500 T1280 480" />
        <path class="ambient-bg__arc ambient-bg__arc--3" d="M0 200 Q400 100 800 250 T1200 180" />
      </svg>
      <div class="ambient-bg__dots"></div>
      <div class="ambient-bg__sparkles"></div>
    `;
    document.body.prepend(layer);

    const dotsHost = layer.querySelector('.ambient-bg__dots');
    const sparkHost = layer.querySelector('.ambient-bg__sparkles');
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = prefersReducedMotion ? 0 : (isMobile ? 12 : 48);

    for (let i = 0; i < count; i++) {
      const d = document.createElement('span');
      d.className = 'ambient-bg__dot';
      d.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation-delay: ${Math.random() * 10}s;
        animation-duration: ${8 + Math.random() * 14}s;
      `;
      dotsHost.appendChild(d);
    }

    if (isHome && !prefersReducedMotion) {
      const sparkleCount = isMobile ? 4 : 12;
      for (let i = 0; i < sparkleCount; i++) {
        const s = document.createElement('span');
        s.className = 'ambient-bg__sparkle';
        s.style.cssText = `
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
          animation-delay: ${Math.random() * 6}s;
          animation-duration: ${3 + Math.random() * 4}s;
        `;
        sparkHost.appendChild(s);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', initAmbient);
})();
