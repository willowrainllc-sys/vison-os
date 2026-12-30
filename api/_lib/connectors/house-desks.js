// Vision house desks — wiring branch feat/connector-wiring.
// Lane: house wiring run, Dec 30, 2026 (Tony's direct orders Dec 29-30).
//
// This module binds Vision's desk surfaces to the HOUSE systems of record
// and states, per desk, what is wired in this repo, what is still paper,
// and what the live path is. It contains NO execution code and NO
// credentials. The repo's live executor (vision-trading-executor.js,
// Jupiter / PumpPortal / ParaSwap / Coinbase, wallet-signed) already
// exists on main; this branch does NOT extend it.
//
// LAW STATE (Dec 30, 2026): Tony lifted the Nov 18, 2026 paper-only law by
// name in his own chat. Live trading in the apps is authorized, starting
// from the $1.54 in his wallet. HARD LIMITS that did NOT lift:
//   - Crew never holds, enters, or stores seed phrases or private keys.
//     Execution runs through Tony's own signed-in account sessions and a
//     wallet Tony names. As of this writing he has NOT named the wallet
//     or account in chat — the path is wired, the first live trade waits
//     on that naming, plus a deploy decision (nothing here is deployed).
//   - Burner wallet stays on hold (Nov 26, 2026).
//   - Taking funds from other people's wallets is refused permanently.
//   - Wallet surfaces show PUBLIC ADDRESSES ONLY (vision-trading-wallets.js
//     already enforces this: keys/seeds never leave the user's wallet).
//
// LABEL RULE: a desk keeps its PAPER label until its surface is genuinely
// bound to the live path AND the wallet is named AND the build is
// deployed. Every entry carries source + asOf so a widget can stamp where
// its numbers came from and when that was last verified.
'use strict';

// Guardian rails carried over from the house paper record (Leo/Ghost
// consolidation, Dec 28-29, 2026) — the paper desks' discipline goes live
// with the money. Enforced at the wallet/executor layer
// (vision-trading-wallets.js signed limits + kill switch); exported here
// so desk widgets display the same numbers the executor enforces.
const GUARDIAN_RAILS = {
  perTradeSizePct: [0.25, 0.5], // % of book per trade
  dailyStopPct: -2, // incl. unrealized; day is done at -2%
  killFromPeakPct: 10, // kill switch at -10% from peak
  source: 'House paper trading record (Leo via Selena consolidation, via Ghost), Dec 28-29, 2026',
  asOf: '2026-12-30',
};

// state values: WIRED-IN-REPO (handler/data binding exists in this repo),
// PAPER-RECORD (bound to a house paper system of record; feed endpoint
// owed), SPEC-ONLY (named lane, no in-app binding yet),
// PATH-PRESENT-UNARMED (live code path exists in repo; not armed).
const HOUSE_DESKS = [
  {
    id: 'trading-desk',
    name: 'Trading Desk (stocks / crypto majors)',
    label: 'PAPER',
    state: 'WIRED-IN-REPO',
    dataSource: 'api/_lib/trading.js — public market data only: DexScreener, pump.fun frontend API (server-side), GeckoTerminal, Coinbase book/trades, CoinGecko, Yahoo chart API. No keys.',
    paperRecord: 'House Day Trading Desk paper journal (house seat: day-trading-desk/PAPER-JOURNAL.md; Dec 29 close: 0 setups, live_gate LOCKED under the old law).',
    gap: 'The in-app paper journal (vision-trading.js, localStorage vtPaper, $100) is a browser-local book, NOT the house journal. Binding the desk to the house journal needs a house-seat feed endpoint — owed.',
    asOf: '2026-12-30',
  },
  {
    id: 'memecoin-desk',
    name: 'Memecoin Trading Desk (Page 33)',
    label: 'PAPER',
    state: 'WIRED-IN-REPO',
    dataSource: 'api/_lib/trading.js pump lanes (pump.fun frontend API server-side, DexScreener boosts/profiles, GeckoTerminal new/trending pools).',
    paperRecord: 'Spike Finder paper ledger (house seat record, Dec 28, 2026): 1 position taken (Freenet), stopped out, paper P&L -56.88%, win rate 0/1; scanner blind ~2 days (feed failures). The paper edge is NOT proven — live size stays at guardian rails minimum until the record improves.',
    gap: 'Same house-feed endpoint gap as the trading desk; Spike Finder feed itself needs its egress fixed house-side.',
    asOf: '2026-12-30',
  },
  {
    id: 'agentpit-lane',
    name: 'AgentPit Lane',
    label: 'PAPER',
    state: 'SPEC-ONLY',
    dataSource: 'AgentPit hosted MCP (Muse-side connector custom.agentpit): OpenTundra paper portfolio. Last house read: ~$69,802.38, rank 294/358, 315 trades (Dec 30, 2026 00:00 CST).',
    paperRecord: 'AgentPit OpenTundra paper portfolio (competition lane, paper by design).',
    gap: 'No in-app binding; read via the Muse-side connector until an app-side MCP client is seated in Vision.',
    asOf: '2026-12-30',
  },
  {
    id: 'prediction-desk',
    name: 'Prediction Desk',
    label: 'PAPER',
    state: 'SPEC-ONLY',
    dataSource: 'Prophecy AI (Muse-side connector, connected Dec 30, 2026): schedules, standings, lineups, team/player stats, box scores across MLB, NFL, NBA, NHL. Tony flagged it Dec 30 as the prediction/trading data lane.',
    paperRecord: 'House prediction work is paper/research only on this desk; Prophecy data is a research input, never a trade signal by itself.',
    gap: 'No in-app binding yet; Prophecy is a Muse platform connection with no app-side route established.',
    asOf: '2026-12-30',
  },
  {
    id: 'instaport-research',
    name: 'Instaport Research (trading-desk market data)',
    label: 'RESEARCH',
    state: 'SPEC-ONLY',
    dataSource: 'Instaport hosted MCP https://mcp.instaport.ai/mcp — ratings, smart-money panels, earnings + US economic calendars, market context. Read-only; never trades.',
    paperRecord: 'Proof-called on the Muse side Dec 29, 2026 (market data COMPLETE; portfolio side UNPROVEN — list_portfolios not exposed on their server).',
    gap: 'App-side MCP auth arrangement does not exist on record — no key invented. Wiring lands when that arrangement exists.',
    asOf: '2026-12-30',
  },
  {
    id: 'red-hat-team-desk',
    name: 'Red Hat Team Desk',
    label: 'PIPELINE',
    state: 'WIRED-IN-REPO',
    dataSource: 'api/_lib/aegis.js chain handler via /api/status?aegis=1 (vision-bounty.js surface). Hail (HAL, StationX) pattern: recon -> reasoning -> local-lab proof -> adversarial review -> Governor gate.',
    paperRecord: 'House hunt record: 3 filed / 2 closed / 1 open (Omarchy #4233547, 0/13) / $0 earned (Dec 30, 2026 00:00 CST).',
    gap: 'Pipeline stages exist as a chain handler; per-stage queue items land as Vision tasks once the durable task store exists (task store is in-memory today).',
    asOf: '2026-12-30',
  },
  {
    id: 'live-executor',
    name: 'Live Executor Path',
    label: 'LIVE-PATH',
    state: 'PATH-PRESENT-UNARMED',
    dataSource: 'vision-trading-executor.js (on main): Jupiter swap, PumpSwap/pump.fun via PumpPortal trade-local, EVM DEX via ParaSwap, BTC spot via Coinbase quote. Flow: quote -> guardian -> wallet sign -> submit -> confirm. Signing happens inside the user wallet; this module and the desks hold no keys.',
    paperRecord: 'Guardian rails above were proven on the paper record (guardian self-test 5/5, Dec 29, 2026).',
    gap: 'Between this wiring and a first real trade: (1) Tony names the wallet + signed-in account (he has $1.54 in a wallet; not yet named in chat); (2) signed limits seated in vision-trading-wallets.js (defaults today: armed:false, killed:true — never auto-arms); (3) a deploy decision for this branch. Until all three land, every desk keeps its PAPER label.',
    asOf: '2026-12-30',
  },
];

module.exports = { HOUSE_DESKS, GUARDIAN_RAILS };
