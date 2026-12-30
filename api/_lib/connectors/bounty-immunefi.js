// Vision house connector extension — Immunefi (HAL bounty desk).
// Lane: HAL -> Vision integration, Dec 30, 2026 (Tony's direct order:
// wire the house bounty system into Vision, Immunefi first, so end
// users can also do bounties through the app with their OWN accounts).
//
// This file follows the house-registry.js pattern exactly: a declarative
// entry in the same H() shape (id, name, group, auth, env NAMES only,
// houseState, note). It does NOT edit registry.js or house-registry.js —
// importing/merging this entry is a separate reviewable step, the same
// convention the Dec 30 connector-wiring merge used.
//
// HONESTY RULE (matches registry.js / house-registry.js): listing !=
// connected. For Vision this lane is SPEC-ONLY: nothing is seated in
// Vision and her seat is UNPROVEN.
//
// CONNECT-SURFACE TRUTH — read before claiming anything more:
// Immunefi offers NO third-party OAuth flow and NO documented end-user
// account API that this app can use to connect a user's Immunefi
// account (no authorize/token endpoints exist to declare, so none are
// declared here — inventing them would be a fake OAuth). The user-connect
// form is therefore LINK-OUT / SPEC-ONLY, the same form house-registry.js
// uses for lanes with no app-side route (e.g. webcad, prophecy_ai):
//   - Public program data (program list, scope, max bounty) is public
//     web data and flows through the HAL pipeline with NO credentials.
//   - An end user who wants to hunt signs in on Immunefi's OWN site
//     (https://immunefi.com/) with THEIR OWN account. Vision never
//     collects, stores, or proxies an Immunefi credential, and Tony's
//     house Immunefi seat is NEVER shared with end users.
//   - Filing a report happens on Immunefi by the account holder, after
//     the Governor gate (see api/_lib/hal-desk.js) — never from Vision.
'use <MASKED_USER_ID_001>ict';

// Same field shape as house-registry.js's H() helper.
const IMMUNEFI_ENTRY = {
  id: 'immunefi',
  name: 'Immunefi',
  group: 'security',
  // 'link-out' is deliberate: NOT 'oauth2' (no OAuth exists to run) and
  // NOT 'api-key' (the pipeline needs no key for public program data,
  // and no house credential may be used for end-user accounts).
  auth: 'link-out',
  env: [], // no env names: no credential is read for this lane
  houseState: 'SPEC-ONLY',
  note: 'Public program data only, no credentials. End users connect their OWN Immunefi account by signing in on immunefi.com (link-out); Immunefi offers no third-party OAuth / end-user account API, so no authorize/token flow is declared. House HAL pipeline reads public program/scope data; filing is by the account holder on Immunefi after the Governor gate — Vision never submits. See api/_lib/hal-desk.js.',
};

// Classification for the user-connect surface (user-connect.js pattern):
// this lane IS user-facing, but as link-out, not as an in-app OAuth.
const IMMUNEFI_USER_CONNECT = {
  id: 'immunefi',
  perUserConnectable: false, // not via the registry authorize/callback routes
  form: 'link-out/spec-only',
  providerHome: 'https://immunefi.com/',
  why: 'Immunefi has no third-party OAuth or end-user account API for apps to connect accounts with. The user signs in on Immunefi itself with their own account; Vision shows public program data and HAL pipeline state only, and never touches the user\'s Immunefi credential.',
  houseAccountShared: false, // Tony's house seat is never an end-user account
};

module.exports = { IMMUNEFI_ENTRY, IMMUNEFI_USER_CONNECT };
