/**
 * EDU Trek Travel — On-site helper chatbot (no backend)
 * Answers: where to find things, contact details, registration help.
 */

(function () {
  'use strict';

  const cfg = typeof EDU_TREK_CONFIG !== 'undefined' ? EDU_TREK_CONFIG : {};

  const CONTACT = {
    city: 'Dhaka, Bangladesh',
    email: 'info@edutrek.com',
    phoneDisplay: '+880 1XXX-XXXXXX',
    phoneTel: '+8801000000000',
    whatsappWa: 'https://wa.me/8801000000000',
  };

  const SUGGESTIONS = [
    'How do I register?',
    'How do I contact you?',
    'Where is your address?',
    'What services do you offer?',
    'Where is the portfolio?',
    'How does payment work?',
  ];

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') node.className = v;
      else if (k === 'html') node.innerHTML = v;
      else node.setAttribute(k, v);
    });
    children.forEach((c) => node.appendChild(c));
    return node;
  }

  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^\w\s?]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Pages under /destinations/ (and GitHub Pages /EDU-Trek/) need a relative prefix.
  function sitePrefix() {
    const script = document.querySelector('script[src*="chatbot.js"]');
    const src = script ? script.getAttribute('src') || '' : '';
    return src.replace(/js\/chatbot\.js(?:\?.*)?$/, '');
  }

  const page = (file) => sitePrefix() + file;

  function routeAnswer(qRaw) {
    const q = normalize(qRaw);

    const go = (label, href) =>
      `You can find this on the <a href="${page(href)}">${label}</a> page.`;

    // Contact
    if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('whatsapp')) {
      return `
        You can reach us anytime:
        <br><strong>Email:</strong> <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>
        <br><strong>Phone/WhatsApp:</strong> <a href="tel:${CONTACT.phoneTel}">${CONTACT.phoneDisplay}</a>
        <br><strong>Location:</strong> ${CONTACT.city}
        <br><a href="${CONTACT.whatsappWa}" target="_blank" rel="noopener">Open WhatsApp</a> or ${go('Contact', 'contact.html')}
      `;
    }

    if (q.includes('address') || q.includes('location') || q.includes('office')) {
      return `Our office is in <strong>${CONTACT.city}</strong>. Full address details will be added soon. ${go('Contact', 'contact.html')}`;
    }

    // Register
    if (q.includes('register') || q.includes('apply') || q.includes('appointment') || q.includes('consultation')) {
      return `
        To register:
        <br>1) Open <a href="${page('register.html')}">Register</a>
        <br>2) Fill the form
        <br>3) Complete payment (bKash demo is currently enabled)
        <br>4) Submit — we’ll contact you within 24 hours.
      `;
    }

    if (q.includes('payment') || q.includes('bkash') || q.includes('b-kash')) {
      const fee = typeof cfg.registrationFee === 'number' ? cfg.registrationFee : 500;
      return `
        Payment is handled via <strong>bKash</strong>.
        <br><strong>Fee:</strong> ৳${fee}
        <br>For now the site uses <em>demo mode</em> until merchant credentials are enabled.
        <br>${go('Register', 'register.html')}
      `;
    }

    // Pages
    if (q.includes('portfolio')) return go('Portfolio', 'portfolio.html');
    if (q.includes('about')) return go('About', 'about.html');
    if (q.includes('home')) return go('Home', 'index.html');

    // Services
    if (q.includes('service') || q.includes('offer') || q.includes('visa') || q.includes('travel') || q.includes('study')) {
      return `
        We offer:
        <ul>
          <li><strong>Study Abroad Consultancy</strong> (admission & guidance)</li>
          <li><strong>Visa & Documentation</strong> (student & tourist)</li>
          <li><strong>Travel Services</strong> (packages & ticketing)</li>
          <li><strong>Free Consultation</strong></li>
        </ul>
        ${go('About', 'about.html')}
      `;
    }

    return `
      I can help you navigate the site. Try one of these:
      <ul>${SUGGESTIONS.slice(0, 5).map((s) => `<li>${s}</li>`).join('')}</ul>
      Or ask in your own words (example: “Where do I register?”).
    `;
  }

  function addMessage(list, who, html) {
    const item = el('div', { class: `chatbot__msg chatbot__msg--${who}` });
    item.innerHTML = html;
    list.appendChild(item);
    list.scrollTop = list.scrollHeight;
  }

  function mount() {
    // Avoid double-mount
    if (document.getElementById('chatbot-root')) return;

    const root = el('div', { id: 'chatbot-root', class: 'chatbot' });
    const btn = el('button', { class: 'chatbot__fab', type: 'button', 'aria-label': 'Open chat help' });
    btn.innerHTML = `<span class="chatbot__fab-dot"></span>Help`;

    const panel = el('div', { class: 'chatbot__panel', role: 'dialog', 'aria-label': 'Site help chatbot', 'aria-modal': 'false' });
    panel.innerHTML = `
      <div class="chatbot__header">
        <div>
          <div class="chatbot__title">EDU Trek Help</div>
          <div class="chatbot__subtitle">Ask anything about using this website</div>
        </div>
        <button class="chatbot__close" type="button" aria-label="Close chat">×</button>
      </div>
      <div class="chatbot__body">
        <div class="chatbot__messages" id="chatbot-messages"></div>
        <div class="chatbot__suggestions" id="chatbot-suggestions"></div>
      </div>
      <form class="chatbot__composer" id="chatbot-form">
        <input class="chatbot__input" id="chatbot-input" type="text" placeholder="Type a question… (e.g. how to register?)" autocomplete="off" />
        <button class="chatbot__send" type="submit">Send</button>
      </form>
    `;

    root.appendChild(btn);
    root.appendChild(panel);
    document.body.appendChild(root);

    const messages = panel.querySelector('#chatbot-messages');
    const suggestions = panel.querySelector('#chatbot-suggestions');
    const form = panel.querySelector('#chatbot-form');
    const input = panel.querySelector('#chatbot-input');
    const close = panel.querySelector('.chatbot__close');

    function open() {
      root.classList.add('open');
      input.focus();
    }
    function hide() {
      root.classList.remove('open');
    }

    btn.addEventListener('click', () => (root.classList.contains('open') ? hide() : open()));
    close.addEventListener('click', hide);

    // Greeting
    addMessage(messages, 'bot', `Hi! I can help you find anything on this site. Try a quick question below.`);

    SUGGESTIONS.forEach((s) => {
      const chip = el('button', { type: 'button', class: 'chatbot__chip' });
      chip.textContent = s;
      chip.addEventListener('click', () => {
        addMessage(messages, 'user', s);
        addMessage(messages, 'bot', routeAnswer(s));
      });
      suggestions.appendChild(chip);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      addMessage(messages, 'user', q);
      addMessage(messages, 'bot', routeAnswer(q));
      input.value = '';
    });

    // ESC closes
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hide();
    });
  }

  document.addEventListener('DOMContentLoaded', mount);
})();

