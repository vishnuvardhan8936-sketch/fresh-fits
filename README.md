# Fresh Fits — Refined Everyday Menswear

A mobile-first, production-ready boutique menswear catalog platform built with **React, Vite, Tailwind CSS, Framer Motion, and Firebase** (with a complete local Demo Mode fallback).

## Key Features
- **Custom Brand Identity**: Original geometric `F` monogram (`BrandMonogram.jsx`, `BrandLogo.jsx`) with SVG stroke-drawing animation and 5 responsive variants.
- **Public Boutique Storefront**: Announcement bar, sticky frosted header, parallax hero, dynamic category pills, live search, multi-filter catalog, swipeable Product Detail Drawer with deep-linking (`/?product=ID`), dynamic size charts, Style Lookbook, Wishlist, Recently Viewed, and Testimonials.
- **WhatsApp Inquiry Flow**: Persistent Inquiry Bag (`localStorage`), Zod-validated customer lead form, Firestore `inquiries` persistence, animated SVG checkmark, and formatted WhatsApp order handoff.
- **Secure Owner Studio (`/admin`)**: Firebase Email/Password authentication, real-time overview analytics & 7-day activity chart, Product CRUD with Canvas WebP compression (`< 250KB`), searchable Inquiries CRM with CSV export & pagination, and live Store Settings (`settings/store`).

See [SETUP.md](./SETUP.md) for Firebase deployment, `firestore.rules`, and App Check instructions.
