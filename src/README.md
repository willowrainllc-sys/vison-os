# src/

Source for the live Vision app — React + TanStack Router + Vite + Tailwind +
shadcn-style primitives (`components/ui/`) + Framer Motion springs.

- `App.jsx` — shell, grouped sidebar, all 34 pages, desks
- `widgets.jsx` — widget components (chart, order book, execution, news)
- `market.js` — WebSocket pipeline (real socket when `VISION_WS_URL` is set)
- `data.js` — pages, agents, connectors data
- `styles.css` — obsidian glass / neon design system
- `main.jsx` — entry

## Live-preservation rule
Live `index.html` loads the built bundle at repo root
(`vision-tanstack.js` / `vision-tanstack.css`). This `src/` is the source
that bundle is built from. Do not repoint `index.html` at `src/` until a
Vite build step is seated in deploy and verified — editing source here does
not change the live site until a new bundle is built, pushed, and deployed
(one production deploy, stop on Vercel 402).

Trading is paper-first; Anthony signs any live trade. No secrets in src/.
