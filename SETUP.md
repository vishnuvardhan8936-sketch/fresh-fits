# Fresh Fits — Production Setup Guide

## 1. Local Development (Demo Mode)
Fresh Fits runs out-of-the-box without Firebase credentials using the built-in local Demo Mode (8 curated menswear products, localStorage persistence, and demo admin access).

```bash
npm install
npm run dev
```

Demo Admin credentials:
- URL: `/admin`
- Email: `owner@freshfits.in`
- Password: Any 6+ character password (local demo session only).

---

## 2. Connecting Firebase (Production)
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication** -> **Email/Password** provider.
   - Manually create your store owner user (e.g. `owner@freshfits.in`) and verify the email. Do **not** enable public signup.
3. Enable **Cloud Firestore** and deploy `firestore.rules`:
   - Update `owner@freshfits.in` in `firestore.rules` to match your `VITE_ADMIN_EMAIL`.
   - Deploy rules via Firebase CLI: `firebase deploy --only firestore:rules`.
4. Enable **Firebase Storage** for product WebP images.
5. Copy `.env.example` to `.env` and fill in your `VITE_FIREBASE_*` keys.

---

## 3. Firebase App Check & Abuse Prevention (Recommended)
To protect public `inquiries` creation from automated spam:
- Enable **Firebase App Check** with **reCAPTCHA v3** (or Cloudflare Turnstile) in the Firebase Console.
- Enforce App Check on Cloud Firestore and Cloud Storage.
- Rate-limit inquiry submissions at your CDN/WAF edge (e.g., Cloudflare Rate Limiting on POST requests).

---

## 4. Product Deep-Link Social Previews (`/?product=PRODUCT_ID`)
Because WhatsApp and social crawlers do not execute client-side JavaScript in a Vite SPA:
- Static Open Graph tags in `index.html` serve `/og-image.jpg` for the main storefront.
- For unique per-product WhatsApp previews on `/?product=PRODUCT_ID`, deploy a lightweight edge function (e.g., Cloudflare Workers or Vercel Edge Middleware) or Firebase Hosting Cloud Function that intercepts bot User-Agents (`WhatsApp`, `facebookexternalhit`, `Twitterbot`) and injects product-specific `<meta property="og:title">` and `<meta property="og:image">` from Firestore before returning `index.html`.
