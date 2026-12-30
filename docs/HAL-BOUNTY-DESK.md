# HAL bounty desk — Vision / vison-os

Built Dec 30, 2026 under Tony's direct order: wire the house bounty
system (HAL pipeline) into Vision as a backend desk/service, Immunefi
first, so end users can also do bounties through the app with their OWN
accounts. **Nothing here is deployed.** Vision's seat is UNPROVEN — she
has never answered — so everything below is wired-in-repo, not live.

Design source: `launch-ops/hal-clone/VISION-INTEGRATION.md` (house
seat). Where this repo's <MASKED_USER_ID_001>ucture contradicted the spec, the repo
won; divergences are listed at the bottom.

## What this adds

| File | What it is |
|---|---|
| `api/_lib/connectors/bounty-immunefi.js` | Immunefi entry in the house-registry pattern (same H() shape: id, name, group, auth, env NAMES, houseState, note) + its user-connect classification. Does NOT edit `registry.js`/`house-registry.js` — merging the entry in is a separate reviewable step, the Dec 30 connector-wiring convention. |
| `api/_lib/hal-desk.js` | The desk backend: the 7 `hal.*` task types, entry filters, consolidated pipeline-state normalization, stage rail / desk view, the two notification events, run spawning into `os-task-store`, and a `handle()` for `server.js` mounting (same pattern as `os-task-store`). No submission function exists in this module. |
| `api/bounty/state.js` | `GET /api/bounty/state` — desk view: programs in intake, hunts in progress, READY_TO_FILE packages at the Governor gate, stage rail, task types. |
| `api/bounty/tasks.js` | `GET /api/bounty/tasks` (task types + HAL tasks in the store) and `POST /api/bounty/tasks` (spawn a run; intake rejection spawns no children). |
| `vision-hal-desk.js` | Client binding: polls `/api/bounty/state`, dispatches `hal-desk-state`, renders stage rail / queue / Governor gate into `[data-hal-desk]` containers when a page provides them. No submit button, no submission call. |

## Immunefi connect surface — the truth

Immunefi offers **no third-party OAuth flow and no end-user account
API** for apps to connect a user's account with, so no authorize/token
endpoints are declared — inventing them would be a fake OAuth. The
connect form is **link-out / spec-only** (the same form
`house-registry.js` uses for lanes with no app-side route):

- Public program data flows through the HAL pipeline with **no
  credentials**.
- End users sign in on **immunefi.com** with **their own** account.
  Vision never collects, stores, or proxies an Immunefi credential,
  and the house Immunefi seat is never shared with end users.
- Filing happens on Immunefi by the account holder, after the
  Governor gate — never from Vision.

## House law, in code

- **No submission path anywhere**: no submit function, no submit
  route, no submit button. `hal.gate` is the Governor's filing
  decision; filing itself is out-of-band (spec §2/§5.5).
- **`hal.gate` needsApproval = true**, hard-coded in
  `HAL_TASK_TYPES` and forced via `requiresApproval`/`bodyGate`/
  `gate:'owner'` on the spawned task body, so the task store's
  approval policy parks it at `awaiting-approval` even under the
  routine auto-approve policy.
- **Entry filters at intake** (`ENTRY_FILTERS` + `evaluateProgram`):
  no pay-to-submit, no AI-ban platforms/programs, winner-take-all
  excluded, $50+ max-bounty floor. A rejected program ends the run —
  only `hal.intake` is created, no child tasks.
- **`scope.json` stays the scope authority**: this module consumes
  the pipeline state the house HAL run produced; it never widens
  scope and never probes a live target (lab proof is local-lab only,
  per the spec).
- **Notifications**: exactly the spec §3 two events — a run completes
  with ≥1 AWAITING_GOVERNOR package, and a run is scope-REJECTED.

## API shape

`GET /api/bounty/state` returns the desk view over the consolidated
pipeline JSON the house HAL pipeline produces:

```json
{ "updated_at": "…",
  "programs": [{ "slug": "…", "project": "…", "platform": "immunefi",
                 "max_bounty_usd": 0, "kyc": "…",
                 "filters_verdict": "PASS",
                 "assets_count": 0, "impacts_count": 0 }],
  "hunts":    [{ "run_id": "…", "slug": "…", "stage": "reasoning",
                 "status": "…", "candidates": 0, "survivors": 0,
                 "started_at": "…" }],
  "packages": [{ "package_id": "…", "run_id": "…", "slug": "…",
                 "class": "…", "severity": "…",
                 "status": "READY_TO_FILE" }] }
```

Ingest: `POST /api/bounty/state` with that JSON (via the `server.js`
mount), or seat `HAL_PIPELINE_STATE_JSON` on the host. Native home:
the same state is also projected from `os-task-store` tasks carrying
`halType`/`halRunId` in their detail — the desk reads both.

## Remaining steps (not in this change)

1. `server.js` mount (2 lines, pattern in `hal-desk.js` header) so the
   local server — not just the `api/` route files — serves
   `/api/bounty/*`. `server.js` is a large hand-maintained file; the
   mount lands as its own reviewable edit.
2. Page-shell include of `vision-hal-desk.js` in `command.html` / the
   bounty page shell, plus `[data-hal-desk]` containers in the deck
   markup. Until then the client module is present but not loaded by
   any page: **backend + API bound, page spec'd-not-bound**.
3. Import `IMMUNEFI_ENTRY` into `house-registry.js` (and classify it
   in `user-connect.js`) — separate reviewable merge, per the
   connector-wiring convention.
4. Add a `red-hat-team-desk` bounty entry update in `house-desks.js`
   pointing at this module (its current entry cites the aegis chain
   handler via `/api/status?aegis=1`).

## Divergences from VISION-INTEGRATION.md

- **§5.2 durable store**: the spec says HAL binding "waits on, or
  ships with" the durable task store. This change ships against the
  existing in-memory `os-task-store` and labels the store honestly
  (`resets on restart`) in every desk response, instead of blocking
  the whole desk on Phase-3 work. Restart-survival acceptance test
  (§7.5) is therefore NOT met yet.
- **§5.1 task-type regi<MASKED_USER_ID_001>ation**: the task store has no regi<MASKED_USER_ID_001>y
  API — task types are free-form. The 7 `hal.*` types are registered
  as data in `hal-desk.js` and carried on each task (`halType` in
  detail), which is the closest native binding the store supports.
- **§5.3 HAL runner bridge**: not built. The desk consumes pipeline
  state produced by the house HAL pipeline; invoking `hal.py` from
  the Vision host is a host-seating step, not repo code.
- **§4 desk UI**: stage rail / queue / gate are implemented in
  `vision-hal-desk.js` against the API, but the deck pages
  (`vision-bounty.js`, 221KB generated deck; `command.html`) are not
  edited in this change — see Remaining steps #2.
