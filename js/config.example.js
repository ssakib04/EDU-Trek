/**
 * Copy to config.js and fill in your values.
 */
const EDU_TREK_CONFIG = {
  siteName: 'EDU Trek Travel',
  tagline: 'Your Vision, Our Direction',
  adminEmail: 'info@edutrek.com',
  registrationFee: 500,
  bkash: { enabled: false, mode: 'sandbox', appKey: '', appSecret: '', username: '', password: '', merchantId: '', paymentApiUrl: '/api/bkash/create-payment', callbackUrl: '/register.html?payment=success' },
  web3forms: { enabled: true, accessKey: 'YOUR_WEB3FORMS_ACCESS_KEY' },
  formspree: { enabled: false, formId: 'YOUR_FORMSPREE_FORM_ID' },
  demoPayment: true,
};
