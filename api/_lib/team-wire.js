// Team VPN + GitHub sign-in shared wire — all 4 apps (2026-12-26).
// Vision (CJS) copy lives at site/api/_lib/team-wire.js; big-three use team-wire.ts.
// Rules: owner = verified Willow Gmail OR GitHub login willowrainllc-sys OR
// seated owner GitHub numeric id / phone. Unverified email NEVER owner.
// Everyone else = separate per-app session/workspace. No IPs, no secrets here.
'use strict';

const OWNER_EMAILS_DEFAULT = ['willow.rain.llc@gmail.com'];
const OWNER_GITHUB_LOGINS_DEFAULT = ['willowrainllc-sys'];

const TEAM_MACHINES = [
  { name: 'selena', kind: 'muse', current: 'selena-muse', target: 'selena' },
  { name: 'anthony-christopher', kind: 'muse', current: 'anthony-christopher-muse', target: 'anthony-christopher' },
  { name: 'alpha', kind: 'muse', current: null, target: 'alpha' },
  { name: 'omega', kind: 'muse', current: null, target: 'omega' },
  { name: 'ghost', kind: 'muse', current: 'ghost-muse-api-custom', target: 'ghost' },
  { name: 'rumi-lily', kind: 'muse', current: null, target: 'rumi-lily' },
  { name: 'vision', kind: 'app', current: null, target: 'vision' },
  { name: 'anthony-asi', kind: 'app+machine', current: 'anthony-asi', target: 'anthony-asi' },
  { name: 'anthony-uncensored', kind: 'app', current: null, target: 'anthony-uncensored' },
  { name: 'freechat', kind: 'app', current: null, target: 'freechat' },
  { name: 'gen-x', kind: 'host', current: null, target: 'gen-x' },
];

const envList = (env, name) => String(env[name] || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);

function ownerAllowlist(env = process.env) {
  return {
    emails: [...new Set([...OWNER_EMAILS_DEFAULT, ...envList(env, 'VISION_OWNER_EMAILS'), ...envList(env, 'OWNER_EMAILS')])],
    githubLogins: [...new Set([...OWNER_GITHUB_LOGINS_DEFAULT, ...envList(env, 'VISION_OWNER_GITHUB_LOGINS'), ...envList(env, 'OWNER_GITHUB_LOGINS')])],
    githubIds: [...envList(env, 'VISION_OWNER_GITHUB_IDS'), ...envList(env, 'OWNER_GITHUB_IDS')],
    phones: [...envList(env, 'VISION_OWNER_PHONES'), ...envList(env, 'OWNER_PHONES')],
  };
}

// user: {provider:'google'|'github'|'firebase-phone', email, emailVerified, login, githubId}
// phone: normalized E.164 or null. Email counts ONLY when emailVerified === true.
function isOwnerIdentity(user, phone, env = process.env) {
  const a = ownerAllowlist(env);
  if (phone) return a.phones.includes(String(phone).trim());
  if (!user) return false;
  if (user.email && user.emailVerified === true && a.emails.includes(String(user.email).toLowerCase())) return true;
  if (user.provider === 'github' && user.login && a.githubLogins.includes(String(user.login).toLowerCase())) return true;
  if (user.provider === 'github' && user.githubId && a.githubIds.includes(String(user.githubId))) return true;
  return false;
}

// Server-side gateway to gen-x. Vercel apps cannot reach the tailnet; they
// call the authenticated Tailscale Funnel gateway URL seated in env.
function gatewayConfig(env = process.env) {
  const base = String(env.OWN_OLLAMA_BASE_URL || env.VISION_OWN_HOST_URL || '')
    .replace(/\/$/, '').replace(/\/v1$/, '');
  const token = env.OWN_GATEWAY_TOKEN || env.VISION_HOST_BRIDGE_TOKEN || '';
  return { base, token, seated: !!(base && token), funnel: /\.ts\.net($|\/)/.test(base) };
}

// Honest per-machine health: only gen-x is probed (via gateway /health).
// Every other machine = 'not-probed' until a tailnet-side reporter seats;
// never claim online from a registry row or a green dot.
async function probeTeamHealth(env = process.env, fetchFn = fetch) {
  const gw = gatewayConfig(env);
  let genx = { name: 'gen-x', status: gw.seated ? 'seated-not-answering' : 'needs-host', probed: false };
  if (gw.base) {
    const t0 = Date.now();
    try {
      const r = await fetchFn(gw.base + '/health', {
        headers: gw.token ? { authorization: 'Bearer ' + gw.token } : {},
        signal: AbortSignal.timeout(8000),
      });
      genx = { name: 'gen-x', status: r.ok ? 'answering' : 'seated-not-answering', probed: true, http: r.status, ms: Date.now() - t0 };
    } catch (e) {
      genx = { name: 'gen-x', status: 'seated-not-answering', probed: true, http: 0, ms: Date.now() - t0, error: String((e && e.name) || 'fetch_failed') };
    }
  }
  return TEAM_MACHINES.map(m => m.name === 'gen-x'
    ? { ...m, ...genx }
    : { ...m, status: m.current ? 'registered-not-probed' : 'mapping-unknown', probed: false });
}

// Public-safe registry: names/kinds/targets only, no IPs, no current-name map.
const publicRegistry = () => TEAM_MACHINES.map(({ name, kind, target }) => ({ name, kind, target }));

module.exports = { TEAM_MACHINES, ownerAllowlist, isOwnerIdentity, gatewayConfig, probeTeamHealth, publicRegistry };
