# Third-party notices — Vision

## OpenUltron (architecture reference only)
Vision's Ultron omnipresent layer (`api/_lib/ultron.js`, `vision-omnipresent.js`)
implements, in original Vision code, architecture patterns dissected from
OpenUltron (github.com/codeWithNitish01/OpenUltron @
f412cac82da8606dc847585bc82100722e0edec4): prepared-action approval gates,
redaction before storage/cloud, Pilot stop switch and step cap, instant
local commands, skill capability trust tiers, and the subsystem map.
No OpenUltron source code was copied into Vision.

OpenUltron is licensed under the Apache License, Version 2.0.
Ultron (Open Ultron), Copyright 2026 Nitish. It is a derivative work based
on OpenJarvis (github.com/open-jarvis/OpenJarvis), Copyright The OpenJarvis
Authors and contributors, developed at Hazy Research and the Scaling
Intelligence Lab, Stanford University, used under Apache-2.0 with the
license and original copyright notices retained. Open Ultron is an
independent project, not affiliated with or endorsed by the OpenJarvis
authors or Stanford University. Vision is likewise not affiliated with or
endorsed by OpenUltron, OpenJarvis, or Stanford.

NOT used in Vision: the "Lee Perry-Smith" humanoid head scan
(CC-BY 3.0, Infinite Realities, via three.js examples, MIT) and the
WeSpeaker ResNet34 speaker model trained on VoxCeleb (CC-BY 4.0).
No CC-BY assets are included in this site.

## modelscope/ultron (architecture reference only)
Memory Hub / Skill Hub / Harness Hub collective-intelligence architecture,
Apache-2.0. No code copied.

## Frontend naming rule (Anthony, 2026-12-26 21:30 CST)
No third-party app names in the Vision / big-three frontend. Panels use
Vision/Visio names only (Visio Task Computer, Vision Memory Engine,
Visio Omnipresent, Visio Grouped Computer-Use, Visio Scope Guard,
Studio Engine, Ledger Sniper, Vision Hi-Tech). Attribution lives here,
backend/legal only. Connector/wallet/brains catalog entries Anthony
explicitly requested with logos remain integration catalog, not branding.

## Architecture references (no code copied into frontend)
- Khoj (AGPL-3.0): headless second-brain service pattern; run only as a
  separate self-hosted service, zero Khoj code in Vision. Env seat names:
  KHOJ_BASE_URL / KHOJ_API_KEY (secure env only).
- ComfyUI (GPL-3.0, comfy-org/ComfyUI): generation gateway on own GPU
  tower when seated; frontend name is "Studio Engine".
- OpenCut (MIT, opencut-app/opencut): Studio timeline editor fork lane;
  frontend name is "Vision Studio Editor". Keep LICENSE in the fork.
- Manus / KINOS, Hermes Agent, Agent-Venus, Meme Sniper: feature-pattern
  references only (task computer, grouped computer-use + SSH machines,
  permission-scope guard, paper-first sniper). No code, assets, colors or
  names used in the frontend.
- Other OSS engine lanes (licenses in vision-oss.js data, names removed
  from frontend): LosslessCut GPL-2.0, Kdenlive GPL-3.0, Lightweight
  Charts Apache-2.0, ECharts Apache-2.0, Playwright Apache-2.0, Monaco
  MIT, code-server MIT, xterm.js MIT, Leaflet BSD-2, MapLibre BSD-3,
  Plane AGPL-3.0, Uptime Kuma MIT, Grafana AGPL-3.0, Whisper MIT,
  Piper MIT, Logseq AGPL-3.0, Excalidraw MIT, Medusa MIT, Saleor BSD-3,
  Hoppscotch MIT, Bruno MIT, Ollama MIT, llama.cpp MIT, RustDesk
  AGPL-3.0, yt-dlp Unlicense, PocketBase MIT. Self-host AGPL lanes keep
  their license duties; creators are never stripped.

## Jan (architecture reference only)
Vision Offline Engine (`api/_lib/localengine.js`, `vision-localengine.js`)
implements, in original Vision code, architecture patterns inspected from
Jan (github.com/janhq/jan @ 49a84bdeaebdfc0f36c00f252eb638f516a48432,
46,916 stars at inspection 2026-12-26): offline local-model chat, model
Hub hardware-fit labels, router load/unload + max-concurrent, custom
assistants/projects/threads, OpenAI-compatible local API server
(127.0.0.1:1337/v1) with Trusted Hosts + origin check, MCP host inline
tool approvals, cloud providers by own key, subagents, CLI serve lane.
No Jan source code, assets, models, colors or names were copied into Vision;
frontend name is "Visio Offline Engine" (Anthony naming rule).

Jan is licensed under the Apache License, Version 2.0, Copyright Menlo
Research, with an attribution request in user-facing documentation where
appropriate — this notice is that attribution. (GitHub's license detector
shows NOASSERTION because the LICENSE file opens with the copyright header;
the text is standard Apache 2.0 and the README confirms it.) Jan builds on
llama.cpp (MIT) and Tauri (MIT/Apache-2.0). Vision is not affiliated with
or endorsed by Jan or Menlo Research.


## AmethystMiner / XMRig (architecture reference only)
Vision Miner (`api/_lib/miner.js`, `vision-miner.js`) implements, in
original Vision code, patterns inspected from AmethystMiner
(github.com/C-Yassin/AmethystMiner @ f9114047c1f7, MIT License,
Copyright (c) 2026 Yassin): wallet/pool/threads/priority config,
idle mining pause-on-activity, time schedule, tray/background state,
pool balance stats, 1% dev fee transparency note. AmethystMiner wraps
XMRig (GPL-3.0); no AmethystMiner or XMRig code, binaries (bundled
xmrig.exe / WinRing0 driver not used), assets or names were copied into
Vision. Engine install on Anthony's own tower must use an official
signed release or source build with checksum verification, GPL-3.0
terms applying to that separate program. Frontend name is
"Vision Miner" (Anthony naming rule). Vision is not affiliated with
or endorsed by AmethystMiner, Yassin, or XMRig.

## Tauri (desktop shell framework, architecture reference only)
Vision Desktop (`api/_lib/desktop.js`, `vision-desktop.js`) wires, in
original Vision code, the native desktop shell Vision will ship on the
Tauri framework, inspected text-only from Anthony's fork
github.com/willowrainllc-sys/tauri-vision-os @ 3da58562fd5bf671610d2d71d169665b44710498
(2026-12-23): tiny native binaries, system webview (WKWebView / WebView2 /
WebKitGTK / Android System WebView), app bundler (.app/.dmg/.deb/.rpm/
.AppImage/.exe NSIS/.msi WiX), signed self-updater (desktop), system tray,
native notifications, native webview protocol (no localhost UI server).
No framework code was executed, built, or copied into Vision in this lane
(clone failed an execution-risk check; README text only). The Vision app
itself will be original code in its own repo depending on the framework;
the fork stays upstream-clean.

Tauri code is (c) 2015–Present The Tauri Programme within The Commons
Conservancy, licensed MIT or MIT/Apache-2.0 where applicable
(LICENSE-MIT / LICENSE-APACHE-2.0 in the repo). The Tauri logo is
CC-BY-NC-ND (Alve Larsson, Daniel Thompson-Yvetot, Guillaume Chau) and is
NOT used anywhere in Vision; frontend name is "Vision Desktop" (Anthony
naming rule). Vision is not affiliated with or endorsed by Tauri or the
Commons Conservancy.

## Desktop plugin catalog (architecture reference only, vetted manifest)
Vision Desktop Plugins (`api/_lib/desktop-plugins.js`,
`vision-desktop-plugins.js`) catalogs, in original Vision code, the 99
desktop capabilities Anthony listed 2026-12-26 22:21 CST from the Tauri
features/plugins page (32 official plugins, 51 community plugins, 16
community integrations). NOTHING was cloned, executed, or installed in
this lane — it is a vetted manifest: each capability is ours-named for
frontend, assigned to an ecosystem lane/face, guardian-tiered, and given
a verdict (adopt official at desktop build with exact version pin +
checksum + capability allowlist; evaluate community only after license
verification + code audit + pin; refuse never — arbitrary shell, external
opener, localhost production server, remote-UI exposure, Cloudflare
updater route). Official Tauri plugins are MIT OR Apache-2.0 (Tauri
Programme / Commons Conservancy, plugins workspace; verify per-plugin at
pin time). Community plugin/integration licenses are NOT yet verified —
each is marked LICENSE VERIFY OWED in the manifest and must be verified
from its own repo before any install; no community code, assets, or names
are used in Vision frontend. Vision is not affiliated with or endorsed
by Tauri, the Commons Conservancy, or any community plugin author.

## Desktop update server (architecture reference only, NO license)
Vision Desktop Updater (`api/_lib/updater.js`, `vision-updater.js`) was
wired in original Vision code after Anthony sent
git.kaki87.net/KaKi87/tauri-update-server @ fd07fd3d66dcf3b9340ccf7b0574c9e065da9431
(2023-12-14) on 2026-12-26. That repository contains NO license file, so
default copyright applies (all rights reserved): NO code, assets, or
names from it were copied, executed, or installed — text inspection
only. Only the public desktop-updater manifest format (version / notes /
pub_date / per-platform signature + url, 204 = no update) is used, which
is the framework's documented updater protocol. Ours differs: served
from vision.anthonyasi.com, no public repo registration, no open CORS,
asset-host allowlist, signature mandatory, downgrade refused, staged
rollout. Frontend name is "Vision Desktop Updater" (Anthony naming
rule). Vision is not affiliated with or endorsed by KaKi87.

## Screenshots capability (MIT, architecture reference; not yet installed)
Vision Screenshots (`api/_lib/desktop-plugins.js` catalog id `screenshots`,
Skills page, registry Vision Desktop Senses + Visio Pilot lanes) was wired
2026-12-26 after Anthony sent github.com/ayangweb/tauri-plugin-screenshots
@ 321a36863c748b724e972141a60149d04fa9b8b4 (148 stars, 17 commits).
License: MIT License (repo LICENSE + GitHub metadata, verified 2026-12-26).
Methods inspected from README only (nothing cloned/executed/installed):
list screenshotable windows/monitors, capture window/monitor to a local
PNG path, remove window/monitor captures, clear all captures; desktop
framework v2 only; capability permission `screenshots:default`; capture
engine dependency (xcap, per README Thanks) license + code audit owed at
exact version pin + checksum before any install. Ours differs: consent
confirm tier on every capture, local-only storage, 24h auto-clear with
the content-retention rule, skills-log receipt per use, never external,
never hidden/continuous capture. Frontend name is "Vision Screenshots"
(Anthony naming rule). Vision is not affiliated with or endorsed by
ayangweb.

## Vision Claw channel gateway (MIT, architecture reference; not installed)
Vision Claw (`api/_lib/claw.js` + `api/_lib/gateway.js`, registry + Skills page + panel)
was wired 2026-12-26 after Anthony sent github.com/openclaw/openclaw
@ d3b5122272fffbe5ec222192be993c01b0959481 (396,885 stars, 83,308
forks). License: MIT License (GitHub metadata + repo LICENSE, verified
2026-12-26), stewarded by the OpenClaw Foundation. Deep scan 2026-12-26 (README + docs architecture: gateway, channels,
multi-agent bindings, sessions, tool groups/policy, exec sandbox,
browser, canvas, nodes, voice, memory workspace, skills platform +
hub, plugins SDK, MCP client/server, hooks/webhooks, cron/heartbeat,
model failover, context engine, usage guard, control UI/CLI/TUI,
companion apps, security audit, multiplayer) — nothing executed or
installed into the product; no code, assets, or names copied. Pattern referenced: one local gateway as control plane for
sessions/tools/events/channel connections, assistant in existing chats
(20+ channels), companion device nodes (voice/canvas/camera/screen),
swappable model/harness plugins, state on own hardware, unknown DM
senders pair-approved. Ours differs: inbound untrusted always, tools
sandboxed by default (never host by default), telemetry/update-check
OFF by default, nothing external, money/secrets/outbound-send =
Anthony tap, skills-log receipt per use. Frontend name is "Vision Claw"
(Anthony naming rule, 2026-12-26 22:34 CST). Vision is not affiliated with
or endorsed by the OpenClaw Foundation or its contributors.

## Vision Claw Forge coding skills stack (MIT, architecture reference; not installed)
Vision Claw Forge (`api/_lib/clawforge.js`, registry + Skills page + panel,
under Vision Claw) was wired 2026-12-26 after Anthony sent
github.com/garrytan/gstack @ 34db7fa2473e1a5584b733b066e6e01972c12a36
(145,957 stars, 21,543 forks; upstream v1.115.0.0 checked Dec 25, 2026).
License: MIT License (GitHub metadata, verified 2026-12-26), by Garry Tan.
Inspected from repo page/README + root skill directory listing only —
nothing cloned, executed, or installed; no code, assets, or names copied.
Pattern referenced: interrogate the idea before building, plan reviews,
proven-bug code review, ship PRs carrying evidence + undo, destructive-
command guard, edit freeze, honest benchmark losses. Ours differs: guard
is refuse-tier in code (force-push to main refused, destructive =
confirm, never warn-only unattended), telemetry OFF, nothing external
(push/PR/deploy = confirm, merge = Anthony), skills-log hash-chained
receipt per use, token-free lanes first. Frontend name is
"Vision Claw Forge" (Anthony naming rule). Vision is not affiliated with
or endorsed by Garry Tan or Y Combinator.

## Vision Aegis authorized-only security checks (architecture reference; not installed)
Vision Aegis (`api/_lib/aegis.js`, registry + Skills page + panel) was
wired 2026-12-26 after Anthony sent security-tool screenshots
(2026-12-26 22:54 CST). Reference tools and licenses (checked
2026-12-26): OWASP ZAP (Apache-2.0), ffuf (MIT), ProjectDiscovery
httpx / subfinder / Nuclei / Katana (MIT per project pages; some
third-party license lists now show AGPL-3.0 — verify at exact pin
before any install, separate-service only either way), OWASP Amass
(Apache-2.0), sqlmap (GPL-2.0 — separate service only, never linked
into Vision code). Burp Suite and Caido are commercial/proprietary
and are EXCLUDED — not used, not referenced as components. Nothing
was cloned, executed, or installed; no code, assets, or names copied.
Pattern referenced: intercepting proxy + active scan, content/parameter
fuzz discovery, host probing/fingerprinting, passive subdomain
enumeration, template-based vulnerability checks, JS-aware crawling,
attack-surface mapping, SQL-injection detection. Ours differs:
AUTHORIZED ONLY in code — every run needs a scope record (Anthony's
own system or written-permission reference, exact hosts, expiry, rate
cap); no scope / expired / out-of-scope = refused with no override;
passive = confirm, active = Anthony tap; credential attacks, data
dumping/exfiltration, stealth/evasion and denial-of-service refused;
detect + fix guidance only, findings to the owner, nothing external,
skills-log receipt per use. Frontend name is "Vision Aegis" (Anthony
naming rule). Vision is not affiliated with or endorsed by OWASP,
ProjectDiscovery, or the sqlmap project.

## Vision Claw Nano lightweight container lane (MIT, architecture reference; not installed)
Vision Claw Nano (`api/_lib/clawnano.js`, registry + Skills page + panel,
under Vision Claw) was wired 2026-12-26 after Anthony sent
github.com/nanocoai/nanoclaw @ 61638d9713c4f532ed0cf6b34236d7b05e8643be
(31,351 stars, 12,531 forks, checked 2026-12-26). License: MIT License
(GitHub metadata + LICENSE file; copyright (c) 2026 Gavriel per the
LICENSE text). Inspected from repo page/README + LICENSE only — nothing
cloned, executed, or installed; no code, assets, or names copied.
Pattern referenced: one small host process, each agent in its own Linux
container with only explicitly mounted folders, skills-over-features
(channel/provider adapters installed as skills, trunk stays lean),
per-agent workspace/memory, credential gateway injecting keys at
request time so raw keys never enter the container, scheduled tasks
with script gates, agent templates without secrets, isolation modes
per channel. Ours differs: token-free lanes first (own-host 9B exact /
free only, paid refused in the claw lane), diagnostics/telemetry OFF
by default (upstream is opt-out), no account/portal/perks, nothing
external, unknown senders pair first, money/secrets = Anthony
tap/human only, skills-log hash-chained receipt per use. Frontend name
is "Vision Claw Nano" (Anthony naming rule). Vision is not affiliated
with or endorsed by NanoCo or the upstream contributors.

## Visio Evolve self-improving agent (MIT, architecture reference; not installed)
Visio Evolve (`api/_lib/evolve.js`, registry + Skills page + panel) was
wired 2026-12-26 after Anthony sent github.com/NousResearch/hermes-agent
@ 03425d7634dfdbb7975386bcf4d44bbd205a4d08 (276,493 stars, 63,504
forks, checked 2026-12-26). License: MIT License, Copyright (c) 2025
Nous Research (LICENSE file + README badge; GitHub metadata shows
NOASSERTION because the LICENSE appends a Third-Party Credentials and
Fork Notice: forks/redistributions must register their own Google Cloud
OAuth client and must not reuse Nous Research's client ID — the MIT
grant covers source code, not registered credentials). Inspected from
repo page/README + LICENSE only — nothing cloned, executed, or
installed; no code, assets, or names copied. Pattern referenced:
closed learning loop (agent-curated memory with nudges, autonomous
skill creation after complex tasks, skills self-improve during use,
full-text session search with summarization, dialectic user modeling),
subagent delegation, RPC tool scripts, natural-language cron
automations, any-model switching, six terminal backends, messaging
gateway with voice-memo transcription, trajectory generation/compression
for training. Ours differs: skill creation/self-improvement is
test-gated with rollback (never silent prod mutation), token-free lanes
only (paid portal/subscription refused in this lane), own OAuth client
for any fork, sandbox-default terminal, unattended cron + outbound send
= confirm, money/secrets = Anthony tap/human only, telemetry OFF,
nothing external, skills-log hash-chained receipt per use. Frontend
name is "Visio Evolve" (Anthony naming rule). Vision is not affiliated
with or endorsed by Nous Research.


## Authorised pen-test framework pattern (reference only)
StationX HAL (Nathan House) — private single-user system, not for sale, no source obtained or copied. Architecture patterns only: egress allowlist locked to authorised target, scanner-alert triage to ranked proof, hooks outside the model, second-model review, human decision gates. Vision Aegis framework is original code.
