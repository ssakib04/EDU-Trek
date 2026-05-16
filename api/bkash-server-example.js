/**
 * bKash Payment API — Example server (Node.js + Express)
 *
 * bKash requires a SECURE BACKEND — never put app_secret in frontend code.
 * Deploy this to Vercel, Railway, Render, or any Node host (free tiers available).
 *
 * Setup:
 * 1. Apply for bKash Merchant API: https://www.bkash.com/business/merchant
 * 2. Copy .env.example to .env and fill credentials
 * 3. npm install express cors dotenv
 * 4. node api/bkash-server-example.js
 *
 * Docs: https://developer.bka.sh/docs/checkout-api
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));
app.use(express.json());

const BKASH_BASE =
  process.env.BKASH_MODE === 'live'
    ? 'https://tokenized.pay.bka.sh/v1.2.0-beta'
    : 'https://tokenized.sandbox.bka.sh/v1.2.0-beta';

let cachedToken = null;
let tokenExpiry = 0;

async function getBkashToken() {
  if (cachedToken && Date.now() < tokenExpiry) return cachedToken;

  const res = await fetch(`${BKASH_BASE}/tokenized/checkout/token/grant`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      username: process.env.BKASH_USERNAME,
      password: process.env.BKASH_PASSWORD,
    },
    body: JSON.stringify({
      app_key: process.env.BKASH_APP_KEY,
      app_secret: process.env.BKASH_APP_SECRET,
    }),
  });

  const data = await res.json();
  if (!data.id_token) throw new Error(data.statusMessage || 'Token grant failed');

  cachedToken = data.id_token;
  tokenExpiry = Date.now() + (data.expires_in || 3600) * 1000 - 60000;
  return cachedToken;
}

// POST /api/bkash/create-payment
app.post('/api/bkash/create-payment', async (req, res) => {
  try {
    const { amount, callbackUrl, payerReference, merchantInvoiceNumber } = req.body;
    const token = await getBkashToken();

    const createRes = await fetch(`${BKASH_BASE}/tokenized/checkout/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
        'X-APP-Key': process.env.BKASH_APP_KEY,
      },
      body: JSON.stringify({
        mode: '0011',
        payerReference: payerReference || 'EDU Trek Customer',
        callbackURL: callbackUrl,
        amount: String(amount),
        currency: 'BDT',
        intent: 'sale',
        merchantInvoiceNumber: merchantInvoiceNumber || `EDU-${Date.now()}`,
      }),
    });

    const payment = await createRes.json();
    if (!payment.bkashURL) {
      return res.status(400).json({ message: payment.statusMessage || 'Create payment failed' });
    }

    res.json({ bkashURL: payment.bkashURL, paymentID: payment.paymentID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/bkash/execute — call after user returns from bKash
app.post('/api/bkash/execute', async (req, res) => {
  try {
    const { paymentID } = req.body;
    const token = await getBkashToken();

    const execRes = await fetch(`${BKASH_BASE}/tokenized/checkout/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
        'X-APP-Key': process.env.BKASH_APP_KEY,
      },
      body: JSON.stringify({ paymentID }),
    });

    const result = await execRes.json();
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`bKash API running on port ${PORT}`));
