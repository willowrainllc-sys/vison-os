# Vison OS (V.I.S.I.O.N. Command Center)

Standalone Command OS AI Center web app with a zero-dependency Node.js server/CORS proxy, always-on wake-word voice, Muse Network AI Team Studio, Second Brain Vault, 54-item Connectors Hub, Task Ops & Self-Heal engine, Screen Recorder, and Obscura + Playwright browser automation bridge.

## Quick Start

```powershell
# Start on http://localhost:8787
npm start
# or on Windows (auto-opens browser)
./start-vision.ps1
```

Then open **http://localhost:8787** in Chrome or Edge.

## Included Features
- **Always-On Voice & Wake Word:** Live mode and voice output default ON. Say **"Hello Vision"** and V.I.S.I.O.N. responds **"Hello Anthony."** (Allow Microphone access in the browser.)
- **AI Brain Presets (Settings):** Pre-wired to `oathbreaker-deepseek-v4.1-flash` (`https://oathbreaker.ai/v1/chat/completions`), plus presets for Ollama (`deepseek-v4.1-flash`), DeepSeek API, and LM Studio. API keys stay only in browser `localStorage`—never commit keys.
- **CORS-Free Local Proxy (`server.js`):** Serves static files on port `8787`, `GET /api/health`, `POST /api/chat`, `GET /api/browser/status`, and `POST /api/browser/run`.
- **Obscura + Playwright Browser Engine:** Optional live automation via Chrome DevTools Protocol (`obscura serve --port 9222` + `npm install playwright`). Standalone CLI example in `browser-runner.js`.
- **Muse Network Roster & Co-Worker Builder:** Includes `V.I.S.I.O.N.`, `SELENA`, `ALPHA`, `OMEGA`, `GHOST`, and `RUMI LILY`, plus on-the-fly co-worker creation (`build coworker <name> as <role>`).
- **Task Ops, Self-Heal & Thought Trace:** Multi-agent task assignment, collapsible `THOUGHT & REASON` traces, error recovery with lessons saved to the Second Brain Vault, `.webm` screen recording, and issue screenshot capture.
- **Connectors Hub & Body Gates:** 54 connectors across 7 categories with local webhook URLs and honest `LOCAL` / `LINKED` / `UNLINKED` status badges.

## Optional Live Browser Setup
```powershell
obscura serve --port 9222
npm install playwright
```

## Pushing to Your Team's Remote (GitHub / GitLab)
```powershell
git remote add origin https://github.com/<your-org>/vison-os.git
git push -u origin main
```

## Notes
- Hardware telemetry, orbital radar nodes, and local task simulations are simulated locally until connected to real bridges/APIs.
- Do not commit API keys or `.env` files to this repository.

## Hugging Face + free tools (VISION-OS-HF-1)
Anthony's uncensored own-host model remains default brain (`my-uncensored`). Hugging Face is an explicit tools/models lane, never a silent fallback.
- Seat token server-side only: `HF_TOKEN=<token>` env where `server.js` runs (never UI/code/chat/repo), restart.
- `GET /api/hf/status` seated/hub honest; `GET /api/hf/search?type=models|datasets|spaces&q=` hub search (keyless); `POST /api/hf/chat {model,prompt}` router.huggingface.co inference (needs HF_TOKEN, honest 502 if not seated).
- Keyless tools: `GET /api/tools/weather`, `GET /api/tools/dex?q=`, `GET /api/tools/rug?mint=`.
