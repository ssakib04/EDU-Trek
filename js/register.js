/**
 * EDU Trek — Registration form + bKash payment + admin notification
 */

(function () {
  'use strict';

  const cfg = typeof EDU_TREK_CONFIG !== 'undefined' ? EDU_TREK_CONFIG : {};
  let paymentConfirmed = false;
  let paymentReference = '';

  const form = document.getElementById('registration-form');
  const payBtn = document.getElementById('btn-pay-bkash');
  const submitBtn = document.getElementById('btn-submit-registration');
  const statusEl = document.getElementById('payment-status');
  const amountEl = document.getElementById('payment-amount');
  const steps = document.querySelectorAll('.payment-step');

  if (!form) return;

  if (amountEl) {
    amountEl.textContent = `৳${(cfg.registrationFee || 500).toLocaleString('en-BD')}`;
  }

  function setStep(index) {
    steps.forEach((s, i) => {
      s.classList.remove('active', 'done');
      if (i < index) s.classList.add('done');
      if (i === index) s.classList.add('active');
    });
  }

  function showStatus(type, message) {
    if (!statusEl) return;
    statusEl.className = `payment-status visible payment-status--${type}`;
    statusEl.textContent = message;
  }

  function validateForm() {
    if (!form.checkValidity()) {
      form.reportValidity();
      return false;
    }
    return true;
  }

  function getFormData() {
    const fd = new FormData(form);
    const data = {};
    fd.forEach((value, key) => {
      data[key] = value;
    });
    data.payment_reference = paymentReference;
    data.payment_amount = cfg.registrationFee || 500;
    data.payment_status = paymentConfirmed ? 'confirmed' : 'pending';
    data.submitted_at = new Date().toISOString();
    return data;
  }

  async function sendToAdmin(data) {
    const subject = `[EDU Trek] New Registration — ${data.full_name || 'Applicant'}`;

    // Web3Forms (free, recommended)
    if (cfg.web3forms?.enabled && cfg.web3forms.accessKey !== 'YOUR_WEB3FORMS_ACCESS_KEY') {
      const body = {
        access_key: cfg.web3forms.accessKey,
        subject,
        from_name: 'EDU Trek Website',
        email: cfg.adminEmail,
        ...data,
      };

      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to send notification');
      return { method: 'web3forms' };
    }

    // Formspree fallback
    if (cfg.formspree?.enabled && cfg.formspree.formId !== 'YOUR_FORMSPREE_FORM_ID') {
      const res = await fetch(`https://formspree.io/f/${cfg.formspree.formId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Formspree submission failed');
      return { method: 'formspree' };
    }

    // No provider configured — log for development
    console.warn('No notification provider configured. Registration data:', data);
    if (cfg.demoPayment) {
      return { method: 'console', demo: true };
    }
    throw new Error(
      'Admin notification is not configured. Please add your Web3Forms access key in js/config.js'
    );
  }

  async function initiateBkashPayment() {
    if (!validateForm()) return;

    setStep(1);
    payBtn.disabled = true;
    showStatus('pending', 'Initiating bKash payment…');

    const formData = getFormData();

    // Live bKash: call your backend API
    if (cfg.bkash?.enabled && cfg.bkash.appKey) {
      try {
        const res = await fetch(cfg.bkash.paymentApiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: cfg.registrationFee,
            callbackUrl: window.location.origin + cfg.bkash.callbackUrl,
            payerReference: formData.email || formData.phone,
            merchantInvoiceNumber: `EDU-${Date.now()}`,
            customer: formData,
          }),
        });

        const json = await res.json();
        if (json.bkashURL) {
          sessionStorage.setItem('edutrek_pending_registration', JSON.stringify(formData));
          window.location.href = json.bkashURL;
          return;
        }
        throw new Error(json.message || 'Could not create payment');
      } catch (err) {
        showStatus('error', err.message);
        payBtn.disabled = false;
        setStep(0);
        return;
      }
    }

    // Demo / sandbox simulation
    if (cfg.demoPayment) {
      showStatus('pending', 'Demo mode: Simulating bKash payment (replace with real credentials later)…');
      await new Promise((r) => setTimeout(r, 2200));
      paymentReference = `DEMO-BK${Date.now().toString(36).toUpperCase()}`;
      paymentConfirmed = true;
      setStep(2);
      showStatus('success', `Payment confirmed! Reference: ${paymentReference}`);
      submitBtn.disabled = false;
      payBtn.textContent = 'Payment Complete ✓';
      return;
    }

    showStatus('error', 'bKash is not configured. Add merchant credentials in js/config.js');
    payBtn.disabled = false;
    setStep(0);
  }

  async function submitRegistration(e) {
    e.preventDefault();

    if (!paymentConfirmed) {
      showStatus('error', 'Please complete bKash payment before submitting.');
      return;
    }

    if (!validateForm()) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';

    try {
      const data = getFormData();
      await sendToAdmin(data);
      setStep(3);
      form.reset();
      paymentConfirmed = false;
      paymentReference = '';
      payBtn.disabled = false;
      payBtn.textContent = 'Pay with bKash';
      submitBtn.disabled = true;

      showStatus('success', 'Registration submitted successfully! We will contact you shortly.');

      const successBox = document.getElementById('registration-success');
      if (successBox) {
        successBox.hidden = false;
        successBox.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      showStatus('error', err.message || 'Submission failed. Please try again.');
      submitBtn.disabled = false;
    } finally {
      submitBtn.textContent = 'Submit Registration';
    }
  }

  // Return from bKash callback
  function handlePaymentReturn() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'success') return;

    const pending = sessionStorage.getItem('edutrek_pending_registration');
    const trxId = params.get('paymentID') || params.get('trxID') || `BK${Date.now()}`;

    if (pending) {
      try {
        const data = JSON.parse(pending);
        Object.entries(data).forEach(([key, val]) => {
          const input = form.querySelector(`[name="${key}"]`);
          if (input) input.value = val;
        });
      } catch (_) { /* ignore */ }
      sessionStorage.removeItem('edutrek_pending_registration');
    }

    paymentReference = trxId;
    paymentConfirmed = true;
    setStep(2);
    showStatus('success', `bKash payment received! Transaction ID: ${trxId}`);
    submitBtn.disabled = false;
    window.history.replaceState({}, '', 'register.html');
  }

  payBtn?.addEventListener('click', initiateBkashPayment);
  form.addEventListener('submit', submitRegistration);
  handlePaymentReturn();

  function prefillFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const service = params.get('service_type') || params.get('service');
    const destination = params.get('destination');
    const field = params.get('field');
    const level = params.get('level');

    if (service) {
      const sel = form.querySelector('[name="service_type"]');
      if (sel) sel.value = service;
    }
    if (destination) {
      const dest = form.querySelector('[name="destination"]');
      if (dest) dest.value = destination;
    }
    if (field || level) {
      const msg = form.querySelector('[name="message"]');
      const parts = [field, level].filter(Boolean).join(' — ');
      if (msg && !msg.value) msg.value = `Interested in: ${parts}`;
    }
  }

  prefillFromUrl();
  setStep(0);
})();
