# Connector wiring — Vision / vison-os (branch `feat/connector-wiring`)

Built Dec 30, 2026 under Tony's direct orders (Dec 29 ~23:46–23:57 CST and
Dec 30 ~00:07–00:17 CST). **Nothing in this branch is deployed or merged,
and nothing here is wired into `server.js`.** Vision's seat is UNPROVEN —
she has never answered — so every house lane below is SPEC-ONLY for Vision
until it is seated via the Secure Vault flow and proof-called from her own
runtime. Listing is not connection (this repo's own registry header says
the same).

## What already existed in this repo

A real connector subsystem: `api/_lib/connectors/registry.js` (30.7KB
declarative catalog, Lane B, Dec 25, 2026 — OAuth endpoints, full scope
sets, env-var NAMES, action allowlists; 47 provider entries extracted by
id: Google suite, Microsoft suite, Meta socials, GitHub/GitLab, Vercel,
Supabase, Atlassian, Hugging Face, Notion, Slack, Discord, Zoom, Calendly,
Todoist, Asana, HubSpot, Typeform, Airtable, Dropbox, Box, Figma, Canva,
Shopify, Stripe, Square, Gumroad, Twilio, SendGrid, ...) and
`api/_lib/connectors/core.js` (20.9KB), exposed through
`api/connectors/index.js`, `api/connectors/status.js`,
`api/connectors/[id]/` routes and `api/connector/mcp.js`, under her
permission model (Allow/Deny only, Ask only for money/credit, secrets
human-only). This branch fits that shape instead of inventing a parallel
one.

## What this branch adds

| File | What it is |
|---|---|
| `api/_lib/connectors/house-registry.js` | Extension registry in registry.js's declarative style: the house lanes her catalog lacks (LLM lanes, ElevenLabs, MCP/keyless lanes, Instaport, WebCAD), the BLOCKED set with blockers named, and the EXCLUDED set (cursor-grok, xai — removed by owner order Nov 5, 2026; kdp — no API exists). NOT yet imported by registry.js — the merge is a separate reviewable step. |
| `api/_lib/connectors/voice-elevenlabs.js` | **Priority item.** Dedicated voice module for Vision: `speak()` (TTS) + `transcribe()` (STT) + `voiceStatus()`, Jarvis-style spoken interaction for her chat/task surfaces, natural conversational voice settings, sentence-chunking guidance in the header. Header states SPEC/UNPROVEN plainly; env name `ELEVENLABS_API_KEY` only. Audiobooks never route to ElevenLabs (owner ruling, Nov 4, 2026). |
| `api/_lib/connectors/house-health.js` | Health companion to `api/connectors/status.js` for the house extension entries: real read for Kraken, reachability ping for the Instaport MCP, env-presence (names only) for API-key lanes, NOT-PROBED-HERE for house-seat MCP lanes. |
| `api/_lib/connectors/user-connect.js` | User-connect SPEC: her OAuth registry entries are per-user-connectable by design through the existing authorize/callback routes; every house extension lane is classified house-account-only. |
| `docs/CONNECTOR-WIRING.md` | This file. |

## Team access (Secure Vault pattern)

Per Tony's Dec 30, 2026 order, the whole team gets these connectors on the
backend through the house Secure Vault so each teammate can update their
own systems and the big-four apps with the same set. Repos hold env NAMES
and status only; values move exclusively through vault flows — the same
rule registry.js already states for its token store.

## Remaining gaps for Vision

- **Her answering proof is the standing gate**: nothing can be verified
  "in Vision" until her seat answers. No state in the house registry may
  rise above SPEC-ONLY before that.
- Merge decisions are Tony's: importing `house-registry.js` into
  `registry.js`, wiring `voice-elevenlabs.js` into `server.js`, and any
  deploy are separate approved steps. (House serving law: house domains
  serve through Obsidian City; this branch changes no deploy config.)
- Instaport app-side auth arrangement does not exist on record;
  portfolio side unproven.
- 23 connectors stay BLOCKED house-wide for the reasons named in the
  house registry.
