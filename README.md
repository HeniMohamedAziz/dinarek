# Dinarek

A mobile-first personal budget and expense tracker PWA built with React and Vite. Designed for Tunisian Dinar (TND) with 3-decimal millime precision, while also supporting USD and EUR.

Live app: [dinarek.mohamedazizheni.tn](https://dinarek.mohamedazizheni.tn)

## Features

- **Cashflow & Ledger**: Log income, expenses, and transfers between accounts with categories, notes, and dates.
- **Multi-Wallet Balances**: Track running balances across Cash Wallet, Bank Card, D17 / Flouci, and Savings.
- **Monthly & Category Limits**: Set an overall monthly spending cap and per-category limits with 80% warning and over-limit alerts.
- **Recurring Bills**: Define monthly bills and subscriptions and post them to any month in one tap.
- **Month Navigation & Analytics**: Browse spending history month by month with category donut charts, income vs. expense bar charts, savings rate, and daily burn rate.
- **Local-First & Offline PWA**: All data stays in `localStorage` with full offline support via service worker. Installable on iOS and Android home screens.
- **JSON & Telegram Backup**: Export/import backups as JSON files or sync backups directly to a private Telegram bot chat with auto-pinning for cross-device restore.
- **Dark & Light Themes**: High-contrast dark and light modes.

## Tech Stack

- React 19 + Vite 6
- React Router 7
- Recharts
- Lucide React
- `vite-plugin-pwa` (Workbox service worker)

## Local Development

```bash
git clone https://github.com/HeniMohamedAziz/dinarek.git
cd dinarek
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deployment

The project includes `netlify.toml` and `public/_redirects` for single-page app routing on Netlify, and builds to a static `dist/` folder compatible with any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages).

## License

MIT License. See [LICENSE](./LICENSE) for details.
