# Vision OS — 34 Designs, Code Map, and Gaps (Team Brief)

> Public team brief. **No secrets in this repo:** no API keys, tokens, passwords,
> passcodes, session secrets, private backend URLs, or login info. Seat every
> credential server-side in the host vault / environment only. `.env.example`
> files carry names with blank values only. If a secret is ever committed,
> rotate it first, then purge history — deleting the line is not enough.

## The rule that caused the last failure

Anthony is the designer. The 34 chosen designs are the spec. Code must turn
**his** pages into a real app: real components, real inputs, real 3D buttons,
widgets and toggles working **in** the design. A poster / baked image of a UI,
a flat 2D redesign, a cartoon variant, invented popups/word boxes, a bottom
deck pill/footer, random hotspot boxes, or internal status text on screen are
all defects — not interpretations. No new page or look ships without
Anthony approving the page and the look first.

## The 34 chosen designs (in order)

1. Download — Anthony + Lily center, Mac/phone/computers/GitHub repo; standalone page 1 (exact animated GIF design, not a poster substitute)
2. Login — just VISION, typeable username/password, Google/GitHub + owner entry, no phone/SMS, no internal text
3. Age Verification
4. Account Setup / Workspace Style — animated guide girl moves, points, speaks, animated captions match speech
5. Permissions / Agent Permissions & Privacy — real toggles in the design
6. Splash / Loading
7. Overview — fuller-eye crystal orb dead-center, live widgets
8. All Systems
9. Team
10. Studio — chat with studio agents, render image/video with in-house/open models
11. Brains
12. Bot Farm — people moving/walking, everything lighting up
13. Agents (Page 07) — left roster scrollable, all agent face cards in hierarchy
14. Infrastructure (Page 08)
15. Bounty / Security (Page 09) — authorized scope only
16. Browser (Page 11) — in-chat browser, agent bubbles first, Take Control, Hand Back keeps window open, Saved Sites, no orb overlay
17. Code (Page 12)
18. Connectors (Page 13) — real logos, real grants, no fake connected state
19. Tasks (Page 13) — Upcoming / Earlier / Suggested, receipts
20. Trading (Page 14) — real desk, ticker header, chart/order book/positions
21. Stores (Page 15) — clothing/designs scroll, in-app checkout
22. Content (Page 16) — viral-video make page wired to systems/tasks/automations
23. Towers (Page 19)
24. Location (Page 21)
25. Forever Ecosystem / Live Log (Page 22)
26. Metrics (Page 23)
27. Settings (Page 24)
28. Automation (Page 25)
29. Security (Page 31)
30. Memecoin Trading (Page 33) — paper first, guardian checks, owner signs live
31. Towers Two (Page 34) — UI band only, no phone void
32. Agent Swarm
33. News Live Media — embedded/native live media, never fullscreen/YouTube-channel jump
34. Control Panel — connectors hub

Plus the trading-desk references Anthony added 2026-12-29: mobile
TradeLocker/MT5-style agent desk (pairs drawer, chart, volume, TP/SL/trailing
stop, open positions, edit position, history) for crypto/memecoins/forex/
stocks/commodities/indices, and desktop TradingView/Superchart-style desk
(multi-chart grid, watchlist, indicators, execution panel).

Design standard: hyper-realistic depth, never flat; obsidian/onyx night
background (not blue), ultra-white text, highlighter/lime, purple/violet,
magenta, cyan/teal, gold; layered glass, machined tactile 3D buttons
(specular top glint, inset bevel, press physics), real logos, board-lock
widgets (move/resize pushes neighbours, never detach/overlay), full-screen
fit/resize, sidebar tabs change pages, animation is part of the design
(everything moving/lighting up, people walking). Mobile is a standalone
portrait app in the same style — not the web deck shrunk down.

## Stack Anthony specified

React + TanStack Start/Router bundled with Vite; Tailwind CSS + shadcn/ui-style
primitives; Framer Motion spring physics; component architecture (chart,
order book, bot list, terminal are self-contained modules); dynamic state
bound to WebSockets; modular CSS-grid layout; universal command bar
(Ctrl/Cmd+K); inter-widget event bus (chart click filters news); z-index
window layering with minimizable taskbar; serverless functions + managed
database + WebSocket push for chat/notifications/state. In-house agents/LLMs
wire to each market/button/widget — no signup/token/API wall for Anthony's
own systems. External providers still use each owner's own account, grant,
and vault; never fake a grant, never pool keys/limits.

## What the code is today (honest state, 2026-12-29)

- `vison-os` (this repo) live at vision.anthonyasi.com: TanStack React app
  replaced the static poster deck (head `f7c7d43`). Sidebar is grouped
  ENTRY/COMMAND/BRAIN & AGENTS/WORK/COMMS/DESKS. Login inputs type, widgets
  press, Trading shows LONG/SHORT + inputs. **Anthony's eye check is still
  the gate** — code passing a click test is not design approval.
- `anthony-asi`: in-chat browser window live as UI (tabs, agent bubbles,
  Take Control, Hand Back keeps open); hosted Chromium/login-grade remote
  still needs its host seated server-side.
- `anthony-uncensored` (Anthony + FreeChat): browser fix not yet pushed there;
  landing/sign-in work, signed-in surfaces need the same browser + design pass.

## Known gaps — fix these, in this order

1. **Design fidelity per page.** Every one of the 34 pages must match its
   chosen design (layout, sidebar, widgets, colors, avatars, text) as real
   components — not hero art with panels on top. Garbled pseudo-text, tofu
   icons, soft/low-res art, and static News are open defects.
2. **Download page** must be Anthony's exact animated design (Anthony + Lily
   center) with working Mac/phone/computer/GitHub download actions.
3. **Login / everyone-login.** Google/GitHub OAuth must actually sign people
   in (real logos, callbacks seated server-side, separate persistent
   revocable sessions, owner deck vs others' workspace). Typeable fields
   alone are not login. No phone/SMS. No internal/personal text on login.
4. **Animated guide girl** (Workspace Style): natural movement, points at the
   exact controls, speaks in a smooth clean voice, animated captions match
   her speech word-for-word. Browser voice + CSS motion is a placeholder.
5. **Real backends behind widgets.** Wake/chat, bell/notifications, language
   auto-match + switcher, date/time, Saved Sites, tasks/workflows/schedules
   with receipts — every widget clickable and connected, or it is a defect.
   Own-host model is the uncensored default; if it is down, say so plainly —
   no silent commercial fallback, no relabelling another model as Anthony's.
6. **Trading desks are real desks.** Live WebSocket order book/trades/
   portfolio, desktop Superchart + mobile MT5/TradeLocker desk, positions/
   history/edit TP-SL-trailing. Paper/backtest first; live only with funded
   wallet, exact owner approval, risk limits, owner signs. Agents never hold
   keys. No pump-and-dump, fake volume, or profit promises. Delayed free
   data must be labelled delayed, never LIVE.
7. **Studio / viral-video page** wired to the systems/tasks/automations that
   make Vision autonomous; render with in-house/open models, exact model
   name shown; paid generation needs exact owner approval + estimate first.
8. **Browser on all four apps** (Vision, ASI, Anthony, FreeChat): same
   in-chat window, per-app skin, Take Control for human sign-in/codes,
   Hand Back never closes, only close/minimize Anthony approved. Hosted
   Chromium seated on a tower; no fake remote screenshots.
9. **Connectors:** real provider grants per app/account with real logos;
   grants do not copy between apps. Connector counts are not wiring.
10. **Mobile standalone app** (Play Store): all 34 pages portrait, sidebar
    tab rail, no bottom deck bar, MT5-style trading desk.
11. **Deploy discipline:** never redeploy a SHA already live; compare head vs
    live; one changed-site production deploy at a time; stop on provider
    rate-limit/402. Same-SHA redeploys burned the cap repeatedly.
12. **Security pass on the now-public repos:** enable secret scanning + push
    protection, scan full git history, rotate anything ever committed,
    keep `.env*` (except blank examples), keys, and passcodes out forever.

## Acceptance test for every fix

Anthony can repeat it on his laptop/phone: open the page, it matches his
design full-screen, every button/widget/toggle presses and does the real
thing, inputs accept typing, no poster art, no invented popups, no internal
text, and the receipt/status shown is true. Screenshot desktop + phone for
his eye before calling anything done, live, or approved.

## Related repos

- Vision OS: https://github.com/willowrainllc-sys/vison-os
- Anthony ASI: https://github.com/willowrainllc-sys/anthony-asi
- Anthony / FreeChat Uncensored: https://github.com/willowrainllc-sys/anthony-uncensored

Public means anyone can view/fork/copy. Nobody can change Anthony's originals
without write access. Forks are copies, not edits to his designs.
