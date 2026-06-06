/**
 * EDU Trek — Home: path finder & hero search
 */
(function () {
  'use strict';

  const PATH_DATA = {
    regions: {
      Australia: {
        fields: ['IT & Computer Science', 'Engineering', 'Business & MBA', 'Health & Nursing'],
        blurb: 'Strong post-study pathways and world-class universities.',
      },
      'United Kingdom': {
        fields: ['Law & Humanities', 'Business', 'Engineering', 'Creative Arts'],
        blurb: 'Shorter degrees and prestigious institutions.',
      },
      Canada: {
        fields: ['Engineering', 'Healthcare', 'Business', 'Environmental Science'],
        blurb: 'Quality education and welcoming policies.',
      },
      USA: {
        fields: ['STEM', 'Business', 'Liberal Arts', 'Research Programs'],
        blurb: 'Top-ranked universities nationwide.',
      },
      Europe: {
        fields: ['Hospitality', 'Design', 'Engineering', 'Languages'],
        blurb: 'Affordable options with vibrant student life.',
      },
      Malaysia: {
        fields: ['Business', 'IT', 'Hospitality', 'Medicine'],
        blurb: 'Cost-effective English-medium degrees.',
      },
    },
    levels: ['Foundation / Pathway', "Bachelor's", "Master's", 'PhD / Research'],
  };

  function initPathFinder() {
    const chipsEl = document.getElementById('path-finder-chips');
    const labelEl = document.getElementById('path-finder-label');
    const resultEl = document.getElementById('path-finder-result');
    const dots = document.querySelectorAll('[data-pf-dot]');
    if (!chipsEl || !labelEl || !resultEl) return;

    let step = 0;
    let region = '';
    let field = '';
    let level = '';

    function setDots() {
      dots.forEach((d, i) => {
        d.classList.remove('is-active', 'is-done');
        if (i < step) d.classList.add('is-done');
        if (i === step) d.classList.add('is-active');
      });
    }

    function renderChips(items, onSelect) {
      chipsEl.innerHTML = '';
      items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'path-chip';
        btn.textContent = item;
        btn.addEventListener('click', () => {
          chipsEl.querySelectorAll('.path-chip').forEach((c) => c.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          onSelect(item);
        });
        chipsEl.appendChild(btn);
      });
    }

    function emitComplete() {
      document.dispatchEvent(
        new CustomEvent('pathfinder:complete', {
          detail: { region, field, level },
        })
      );
    }

    function showStep0() {
      step = 0;
      region = field = level = '';
      setDots();
      labelEl.textContent = 'Step 1 — Choose a region';
      resultEl.innerHTML = 'Select a region to see recommended focus areas.';
      renderChips(Object.keys(PATH_DATA.regions), (r) => {
        region = r;
        showStep1();
      });
    }

    function showStep1() {
      step = 1;
      setDots();
      labelEl.textContent = `Step 2 — Field of study (${region})`;
      const data = PATH_DATA.regions[region];
      resultEl.innerHTML = `<strong>${region}:</strong> ${data.blurb}`;
      renderChips(data.fields, (f) => {
        field = f;
        showStep2();
      });
    }

    function showStep2() {
      step = 2;
      setDots();
      labelEl.textContent = 'Step 3 — Study level';
      renderChips(PATH_DATA.levels, (l) => {
        level = l;
        resultEl.innerHTML = `
          <strong>Your path:</strong> ${level} in <em>${field}</em> (${region}).<br>
          <span style="font-size:0.88rem;margin-top:0.35rem;display:block">
            Ready to apply? Continue to registration — we handle admissions &amp; visa support.
          </span>
        `;
        emitComplete();
      });
    }

    showStep0();
  }

  function initHeroSearch() {
    const input = document.getElementById('hero-search');
    const btn = document.getElementById('hero-search-btn');
    const go = () => {
      const q = (input?.value || '').trim().toLowerCase();
      if (!q) {
        document.getElementById('path-finder-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const match = Object.keys(PATH_DATA.regions).find((r) => r.toLowerCase().includes(q));
      if (match) {
        document.getElementById('path-finder-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.location.href = `contact.html?interest=${encodeURIComponent(q)}`;
      }
    };
    btn?.addEventListener('click', go);
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        go();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPathFinder();
    initHeroSearch();
  });
})();
