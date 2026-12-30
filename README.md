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
- **Always-On Voice & Wake Word:** Live mode and voice output default ON. Say **"Hello Vision"** or **"Hello Visio"** and Vision (nickname **Visio**, not Jarvis) responds **"Hello Anthony."** (Allow Microphone access in the browser.)
- **AI Brain Presets (Settings):** Pre-wired to `oathbreaker-deepseek-v4.1-flash` (`https://oathbreaker.ai/v1/chat/completions`), plus presets for Ollama (`deepseek-v4.1-flash`), DeepSeek API, and LM Studio. API keys stay only in browser `localStorage`—never commit keys.
- **CORS-Free Local Proxy (`server.js`):** Serves static files on port `8787`, `GET /api/health`, `POST /api/chat`, `GET /api/browser/status`, and `POST /api/browser/run`.
- **Obscura + Playwright Browser Engine:** Optional live automation via Chrome DevTools Protocol (`obscura serve --port 9222` + `npm install playwright`). Standalone CLI example in `browser-runner.js`.
- **Muse Network Roster & Co-Worker Builder:** Includes `Vision (Visio)`, `SELENA`, `ALPHA`, `OMEGA`, `GHOST`, and `RUMI LILY`, plus on-the-fly co-worker creation (`build coworker <name> as <role>`).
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

## My-model slots (VISION-OS-MY-1214-1)
Default brain `my-uncensored` tries Anthony's own slots in order, env-seated where `server.js` runs (see `.env.example`, values never in repo/UI/chat):
1. **MY_1214 slot first when seated:** `MY_1214_BASE_URL` + `MY_1214_MODEL` (+ `MY_1214_TOKEN` if the host requires it; optional `MY_1214_PROXY_URL` for a private/tailnet route).
2. **OWN_OLLAMA gen-x 9B exact:** `OWN_OLLAMA_BASE_URL` (+ `OWN_OLLAMA_MODEL=eriktonon/deepseek-v4.1-flash-1017:latest`, `OWN_GATEWAY_TOKEN`, optional `OWN_OLLAMA_PROXY_URL`).
- Base URLs may be host root, `.../v1`, or full `.../chat/completions`.
- `GET /api/my-model` discloses slot order/seated/model/env names (booleans only for base/token/proxy, values never returned).
- Chat receipt carries `engine`, `slot`, `model`, `elapsedMs`, and per-slot `attempts`. If no seated slot answers: honest `502`, **no HF/commercial/hosted fallback** (HF stays explicit lane only).


## VISION-MERGE-1 (Dec 25, 2026)
Everyone merged into Vision: 12 team lanes, task save/approve/deny, 125 connectors (124 big-three-parity + Muse Network) with logos + honest WIRED/SETUP NEEDED, real browser voice (TTS natural voice + STT continuous/wake/barge-in/auto-restart; mic tap+permission required), `GET /api/vision/status`. Default brain Anthony uncensored gen-x 9B exact, HF explicit lane. Clean-room ideas from Atlas/Jarvis/Ultron/InfiniBot research; no GPL/AGPL/FSL code copied.

## VISION-ECOSYSTEM-1 (Dec 25, 2026)
Vision ⇄ team live ecosystem: team registry (Selena, Anthony Christopher, Alpha, Omega, Ghost, V.I.S.I.O.N., Rumi Lily), projects board, team task queue approve/deny/done, content draft queue (exact approval before post), routines, Selena-parity capability board.
- Browser: Vision opens tabs and closes tabs it opened; Anthony's existing Chrome tabs via his extension bridge (`window.VisionEcosystem.bridgeCommand` postMessage protocol) or Playwright CDP (`/api/browser/status`, `/api/browser/run`) — authorized own computer, take-wheel/hand-back.
- Location: geolocation only after Anthony taps TURN LOCATION ON + browser consent; weather via Open-Meteo.
- Crawler `GET /api/crawl?url=`: public/own/authorized only, private/local hosts blocked, robots.txt respected, 1 req/2s, honest Vision-OS UA, no stealth/login bypass. Returns title/summary/links.
- `GET /api/ecosystem/status`: team/projects/connectors/brain/HF honest status.


## Name / nickname (VISION-NICKNAME-1, Dec 25, 2026)
- Name: **Vision**. Nickname: **Visio** (not Jarvis).
- Wake phrases: **"Hello Vision"** and **"Hello Visio"** (both kept; hey/hi/ok variants too).
- Team registry lists her as **Vision (Visio)**; `/api/vision/status` and `/api/ecosystem/status` return `name`, `nickname`, and `wakePhrases`.

## MUSE-NETWORK-1 (Dec 25, 2026)
Muse Network connector card at the top of the Vision connectors hub (inline SVG logo, no hotlinked image) with a Connect flow and a local approval-gated bridge protocol in `server.js`:
- Status is honest **REVIEW PENDING / SETUP NEEDED**: big-three Muse connector submissions were submitted Dec 24, 2026 and are awaiting review (not approved); Vision itself has not been submitted. There is no live Muse Network connection yet and nothing is fake-connected.
- `GET /api/muse-network/status` — connector/review/bridge status, `connected:false`.
- `POST /api/muse-network/tasks {title,target?,detail?}` — creates a `PENDING_APPROVAL` task (in-memory, not durable). `GET /api/muse-network/tasks`, `GET /api/muse-network/tasks/:id`.
- `POST /api/muse-network/tasks/:id/approve|deny` — approve marks `APPROVED_NOT_SENT` (still not sent while review pending); deny marks `DENIED`.
- `POST /api/muse-network/tasks/:id/share` — `403` before approval, `503` after approval while review pending. Nothing is shared or executed without approval, and no secrets are stored.

## VISION-CONNECTORS-FIXED-1 + BRIDGE-1 (Dec 25, 2026)
Vision (Visio) is the computer system / OS layer over desktop, browser, code
and agents — not a chatbot app. Operator: Anthony Maestas (phone + desktop,
same user). Merged lanes, model source untouched, additive:
- Connectors hub = VISION OS CONTROL PANEL: 125 connectors incl. Muse
  Network (REVIEW PENDING / SETUP NEEDED, catalog preserved from
  MUSE-NETWORK-1), logos, Connect/Details, honest WIRED vs SETUP NEEDED.
- Command OS home: voice orb, 12 agent branches, operator panel (measured
  metrics), Playwright/code/pipeline windows, live activity log
  (`/api/command-os/status|log|event`).
- Autonomous OS: plan->act->verify tasks, approval/body gates, routines,
  own-tab browser, crawl/research v2 (`/api/os/*`, `/api/research`,
  `/api/crawl`). Native desktop control NOT SEATED (host agent needed).
- Voice: ElevenLabs Aria-like first (`ELEVENLABS_API_KEY` host .env only),
  premium browser neural fallback, chunked/prosody, wake Hello Vision/Visio,
  barge-in (`/api/voice/status|tts`). No key = honest browser fallback.
- Phone terminal `/phone`: shared task store + completion receipt under
  `/api/phone/*` (lane3 engine owns `/api/os/*`). Mic needs HTTPS
  (tailscale serve) + Anthony tap/permission.
- Big-three bridge BRIDGE-1: `/api/bridge/bigthree` (outbound, origin-guarded)
  + `/api/bridge/vision` (inbound Bearer). Env-only `BRIDGE_TOKEN`; honest
  503 BRIDGE_NOT_SEATED until seated on Vision host + each Vercel project,
  with `VISION_BRIDGE_URL` there = Vision tunnel base. Inbox in-memory
  (`durable:false`).
Tests: `node voice-engine.test.js`, `node test-lane3.js`, `node test-lane6.js`
(phone routes namespaced). Freecode: pull before pushing; restart Vision.
Security: server binds 127.0.0.1 only. Mutating API routes refuse cross-origin
drive-by calls; inbound bridge is Bearer-only; peer URLs must be https.
Never expose :8787 raw to the internet — phone/bridge access via Tailscale
serve or an authenticated tunnel only, because local UI routes trust the
same-origin page (no per-user login in Vision OS yet).

## Team brief: 34 designs, code map, and gaps

Anthony's 34 chosen Vision designs are the spec; code must match them as a
real app, not a poster. Full brief: [docs/34-DESIGNS-AND-CODE-GAPS.md](docs/34-DESIGNS-AND-CODE-GAPS.md).
Open gaps are tracked in Issues. No secrets in this repo — credentials live
server-side in the host vault only.
