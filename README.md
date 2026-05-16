# EDU Trek — Travel & Education Consultancy Website

A modern, responsive multi-page website for EDU Trek — study abroad consultancy and premium travel services.

## Pages

| Page | File | Description |
|------|------|-------------|
| Home | `index.html` | Hero, services, destinations, testimonials |
| About | `about.html` | Company story, values, team |
| Portfolio | `portfolio.html` | Success stories with filters |
| Register | `register.html` | Application form + bKash payment |
| Contact | `contact.html` | Contact form and office info |

## Quick Start

1. Open the folder in VS Code / Cursor
2. Replace `assets/logo.svg` with your company logo (PNG/SVG)
3. Edit `js/config.js` with your settings
4. Preview with Live Server or any static server:

```bash
cd "EDU Trek"
npx serve .
# or: python3 -m http.server 5500
```

Visit `http://localhost:3000` (or the port shown).

## Admin Notifications (Free — Recommended)

**Web3Forms** — no backend, emails go to your inbox.

1. Sign up at [web3forms.com](https://web3forms.com)
2. Copy your Access Key
3. Open `js/config.js` and set:

```js
web3forms: {
  enabled: true,
  accessKey: 'your-key-here',
},
adminEmail: 'your@email.com',
```

Registration and contact forms will email you automatically after payment + submit.

**Alternative:** [Formspree](https://formspree.io) — 50 free submissions/month.

## bKash Payment

bKash **cannot** run securely from static HTML alone — you need a small backend for API keys.

### Until you have merchant credentials

- **Demo mode** is ON (`demoPayment: true` in `js/config.js`)
- Click "Pay with bKash" to simulate payment, then submit

### When you have bKash merchant API

1. Apply at [bkash.com/business](https://www.bkash.com/business/merchant)
2. Deploy `api/bkash-server-example.js` (see `api/.env.example`)
3. Update `js/config.js`:

```js
bkash: {
  enabled: true,
  mode: 'sandbox', // then 'live'
  appKey: '...',
  paymentApiUrl: 'https://your-api.com/api/bkash/create-payment',
  callbackUrl: '/register.html?payment=success',
},
demoPayment: false,
```

4. Free hosting for the API: [Render](https://render.com), [Railway](https://railway.app), or [Vercel serverless](https://vercel.com)

## Customization

- **Colors & fonts:** `css/styles.css` (`:root` variables)
- **Registration fee:** `registrationFee` in `js/config.js`
- **Content:** Edit each HTML file — placeholder text is ready for your details
- **Intro animation:** Shows once per browser session; edit `js/main.js`

## File Structure

```
EDU Trek/
├── index.html
├── about.html
├── portfolio.html
├── register.html
├── contact.html
├── css/styles.css
├── js/
│   ├── config.js      ← Your settings
│   ├── main.js        ← UI & animations
│   └── register.js    ← Form + payment flow
├── assets/logo.svg    ← Replace with your logo
└── api/               ← bKash backend (when ready)
```

## Logo

Replace `assets/logo.svg` with your uploaded logo. If using PNG:

```html
<img src="assets/logo.png" alt="EDU Trek">
```

Update all pages or search-replace `assets/logo.svg`.

---

Built for EDU Trek. Share your logo, company details, and bKash credentials when ready — we'll plug them in.
