/**
 * EDU Trek — Continuous flowing carousel (smooth pixel scroll, seamless loop)
 */
(function () {
  'use strict';

  const GAP = 20;

  function getVisible(root) {
    const visible = parseInt(root.dataset.visible, 10) || 3;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return Math.min(2, visible);
    return visible;
  }

  function setSlideWidths(slides, viewport, vis) {
    const w = `calc((100% - ${(vis - 1) * GAP}px) / ${vis})`;
    slides.forEach((s) => {
      s.style.flex = `0 0 ${w}`;
    });
    return viewport.clientWidth;
  }

  function measureSetWidth(slides, count) {
    let total = 0;
    for (let i = 0; i < count; i++) {
      total += slides[i].offsetWidth;
      if (i < count - 1) total += GAP;
    }
    return total;
  }

  function initFlowCarousel(root) {
    const viewport = root.querySelector('.premium-carousel__viewport');
    const track = root.querySelector('.premium-carousel__track');
    if (!viewport || !track) return;

    root.classList.add('premium-carousel--flow');

    const originals = [...track.querySelectorAll('.premium-carousel__slide')];
    if (originals.length < 2) return;

    const speed = parseFloat(root.dataset.speed) || 52;

    originals.forEach((slide) => {
      track.appendChild(slide.cloneNode(true));
    });

    let slides = [...track.querySelectorAll('.premium-carousel__slide')];
    const originalCount = originals.length;

    let position = 0;
    let paused = false;
    let rafId = null;
    let lastTs = 0;
    let setWidth = 0;

    function layout() {
      const vis = getVisible(root);
      setSlideWidths(slides, viewport, vis);
      void track.offsetHeight;
      setWidth = measureSetWidth(slides, originalCount);
      if (position >= setWidth) position = position % setWidth;
      track.style.transform = `translate3d(-${position}px, 0, 0)`;
    }

    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const delta = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      if (!paused && setWidth > 0) {
        position += speed * delta;
        while (position >= setWidth) position -= setWidth;
        track.style.transform = `translate3d(-${position}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    }

    root.addEventListener('mouseenter', () => { paused = true; });
    root.addEventListener('mouseleave', () => { paused = false; });

    root.querySelector('.premium-carousel__prev')?.addEventListener('click', () => {
      position = Math.max(0, position - 280);
    });
    root.querySelector('.premium-carousel__next')?.addEventListener('click', () => {
      position += 280;
    });

    let resizeT;
    window.addEventListener('resize', () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(layout, 100);
    });

    layout();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);

    root._carouselCleanup = () => cancelAnimationFrame(rafId);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-carousel]').forEach((root) => {
      if (root.dataset.flowReady) return;
      root.dataset.flowReady = '1';
      initFlowCarousel(root);
    });
  });
})();
