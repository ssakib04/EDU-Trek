/**
 * EDU Trek — Site Configuration
 * Update these values when you have your credentials ready.
 */

const EDU_TREK_CONFIG = {
  // ——— Brand ———
  siteName: 'EDU Trek Travel',
  tagline: 'Your Vision, Our Direction',
  adminEmail: 'info@edutrek.com', // Replace with your real admin email

  // ——— Registration fee (BDT) ———
  registrationFee: 500,

  // ——— bKash Payment Gateway ———
  // Get credentials from: https://www.bkash.com/business/merchant
  bkash: {
  enabled: false, // Set to true when you have merchant credentials
  mode: 'sandbox', // 'sandbox' | 'live'
  appKey: '', // Your bKash App Key
  appSecret: '', // Your bKash App Secret
  username: '', // bKash API username
  password: '', // bKash API password
  merchantId: '', // Your merchant ID / wallet number for display
  // Backend URL that creates payment & handles callback (see README)
  paymentApiUrl: '/api/bkash/create-payment',
  callbackUrl: '/register.html?payment=success',
  },

  // ——— Admin notifications (FREE options) ———
  // Option 1: Web3Forms — https://web3forms.com (recommended, free, no backend)
  // Sign up, get access key, paste below. Emails go directly to your inbox.
  web3forms: {
  enabled: true,
  accessKey: 'ebb45462-70fc-4df0-bef9-0ba8c66c96cf', // Replace after signing up at web3forms.com
  },

  // Option 2: Formspree — https://formspree.io (50 submissions/month free)
  formspree: {
  enabled: false,
  formId: 'YOUR_FORMSPREE_FORM_ID',
  },

  // Demo mode: simulates payment when bKash is not configured yet
  demoPayment: true,
};
