# TradeX Terminal — Demo

A clean rebuild of the TradeX trading terminal UI, same stack as the original:

- **React 19** + **Vite** (dev server / bundler)
- **Tailwind CSS v4** (styling, with custom `@theme` colors)
- **Framer Motion** (modal transitions, list animations)
- **lucide-react** (icons)

> ⚠️ This is a **demo / mockup**. All trades, P&L, win rates, and arbitrage spreads
> are simulated with `Math.random()`. No real market data, no real money.

## Run it

You need **Node.js 18+** installed. From this folder:

```bash
npm install
npm run dev
```

Vite will print a local URL (usually `http://localhost:5173`) — open it in your browser.

## Build for production

```bash
npm run build
npm run preview
```

`npm run build` outputs a static site to `dist/` — that's the same shape as the
bundle you saw in devtools on the original page. You can deploy `dist/` to any
static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, an S3 bucket, etc.).

## Project layout

```
apps/terminal/
├── index.html          ← HTML shell (just a #root div + script tag)
├── package.json        ← deps + scripts
├── vite.config.js      ← React + Tailwind v4 plugins
└── src/
    ├── main.jsx        ← React entry point
    ├── App.jsx         ← the whole TradeX dashboard component
    └── index.css       ← Tailwind import + custom theme colors
```

## Why your devtools-grabbed code didn't show an `index.html`

What you saw in devtools was the **compiled JS bundle** that Vite produces from
`src/App.jsx`. The actual `index.html` for that site is tiny — just a `<div id="root">`
and a `<script src="...bundle.js">` tag. React renders the entire UI from JS into
that empty div. Open `index.html` in this project to see exactly what the original
was.

## Customizing

- **Change the brand color**: edit `--color-brand` in `src/index.css`.
- **Change the simulated trade frequency**: in `src/App.jsx`, look for the
  `setInterval(..., 2000)` and the `Math.random() < 0.3` threshold.
- **Hook up real data**: replace the simulation `useEffect` in `src/App.jsx` with
  a WebSocket to e.g. Binance: `wss://stream.binance.com:9443/ws/btcusdt@trade`.
