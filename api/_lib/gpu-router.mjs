// Vision own-GPU queue router — deploy-ready, zero deps, Node >=18 / Workers-adaptable.
// Anthony rules hard-coded: NO hourly bills, NO Brev, no silent commercial fallback.
// Split = pipeline/frame-chunk split across lanes (WAN tensor-parallel is a lie:
// latency kills it). LLM expand on gen-x -> ComfyUI batch lane -> stitch on
// Selena VM/AWS proxy -> receipt. Every job: idempotency key + lease + receipt.
import { randomUUID } from 'node:crypto';

export const BILLING_OK = new Set(['owned', 'free-quota', 'credits-capped']);
export const KINDS = {
  llm:            { caps: ['llm'],            split: 'none' },
  'llm-explicit': { caps: ['llm-explicit'],   split: 'none', explicit: true },
  image:          { caps: ['image', 'comfyui-batch', 'comfyui-cpu'], split: 'batch' },
  video:          { caps: ['video-batch', 'comfyui-batch'],          split: 'frame-chunks' },
  embed:          { caps: ['embed', 'embed-small'],                   split: 'batch' },
  stitch:         { caps: ['stitch', 'render-local'],                 split: 'none' },
  queue:          { caps: ['queue', 'control', 'proxy'],              split: 'none' },
};
const HEALTH_SCORE = { up: 3, connected: 3, intermittent: 1, 'running-unverified-ssh': 1,
  'explicit-only': 1, 'not-seated': 0, 'blocked-no-vm': -9, 'blocked-quota-0': -9, excluded: -99 };

export function laneEligible(lane, job, now = Date.now()) {
  if (!BILLING_OK.has(lane.billing)) return { ok: false, why: `billing:${lane.billing} rejected (no hourly bills)` };
  if (/brev/i.test(lane.id + lane.name)) return { ok: false, why: 'brev excluded by Anthony' };
  const spec = KINDS[job.kind];
  if (!spec) return { ok: false, why: `unknown kind ${job.kind}` };
  if (spec.explicit && !job.explicit_opt_in) return { ok: false, why: 'explicit lane needs explicit_opt_in' };
  if (!spec.caps.some(c => (lane.capabilities || []).includes(c)))
    return { ok: false, why: `no capability for ${job.kind}` };
  if ((job.min_vram_gb || 0) > (lane.vram_gb || 0) && lane.gpu !== 'unverified')
    return { ok: false, why: `vram ${lane.vram_gb || 0} < ${job.min_vram_gb}` };
  if ((HEALTH_SCORE[lane.health] ?? 0) < 0) return { ok: false, why: `health:${lane.health}` };
  const q = lane.quota || {};
  if (q.gpu_hours_per_week != null) {
    const used = (job.usage?.[lane.id]?.gpu_hours_this_week) || 0;
    if (used + (job.est_gpu_hours || 0) > q.gpu_hours_per_week)
      return { ok: false, why: `quota: ${used}+${job.est_gpu_hours} > ${q.gpu_hours_per_week}h/week` };
  }
  if (q.session_hours_max != null && (job.est_gpu_hours || 0) > q.session_hours_max)
    return { ok: false, why: `session ceiling ${q.session_hours_max}h` };
  if (lane.billing === 'credits-capped' && job.credits_ack !== true)
    return { ok: false, why: 'credits-capped lane needs credits_ack (AWS credits burn)' };
  return { ok: true };
}

export function scoreLane(lane, job) {
  let s = (HEALTH_SCORE[lane.health] ?? 0) * 10;
  if (lane.billing === 'owned') s += 30;               // own towers first
  if (lane.billing === 'free-quota') s += 20;
  if (lane.billing === 'credits-capped') s += 5;       // credits last
  if ((lane.vram_gb || 0) >= (job.min_vram_gb || 0) && lane.vram_gb) s += Math.min(16, lane.vram_gb);
  if (lane.health === 'not-seated') s -= 25;            // seatable, but not live
  return s;
}

export function planJob(lanes, job) {
  const spec = KINDS[job.kind] || { split: 'none' };
  const ranked = lanes.map(l => ({ lane: l, ...laneEligible(l, job), score: scoreLane(l, job) }))
    .sort((a, b) => b.score - a.score);
  const ok = ranked.filter(r => r.ok);
  const live = ok.filter(r => r.lane.health !== 'not-seated');
  // Frame-chunk / batch split: one chunk per eligible GPU lane, stitch step appended.
  let steps = [];
  if ((spec.split === 'frame-chunks' || spec.split === 'batch') && ok.length) {
    const n = Math.max(1, Math.min(job.chunks || ok.length, ok.length));
    steps = ok.slice(0, n).map((r, i) => ({ step: i + 1, lane: r.lane.id, part: `${i + 1}/${n}`,
      status: r.lane.health === 'not-seated' ? 'seat-owed' : 'ready' }));
    if (spec.split === 'frame-chunks')
      steps.push({ step: n + 1, lane: 'selena-vm', part: 'stitch+captions', status: 'ready' });
  } else if (ok.length) {
    steps = [{ step: 1, lane: ok[0].lane.id, part: 'whole',
      status: ok[0].lane.health === 'not-seated' ? 'seat-owed' : 'ready' }];
  }
  return { job_id: job.id || randomUUID(), kind: job.kind, split: spec.split,
    chosen: ok[0]?.lane.id || null, live_now: live.length > 0,
    steps, rejected: ranked.filter(r => !r.ok).map(r => ({ lane: r.lane.id, why: r.why })),
    seat_owed: ok.filter(r => r.lane.health === 'not-seated').map(r => r.lane.id),
    honest: live.length ? 'a live lane can take this now'
      : ok.length ? 'eligible lanes exist but seat owed — queued, not running'
      : 'no eligible lane — blocked, no hourly/commercial fallback used' };
}

export class GpuQueue {
  constructor(lanes, { perUserCap = 2, leaseMs = 15 * 60e3 } = {}) {
    this.lanes = lanes; this.perUserCap = perUserCap; this.leaseMs = leaseMs;
    this.jobs = new Map(); this.byIdem = new Map();
  }
  submit(job) {
    if (!job?.kind || !KINDS[job.kind]) return { ok: false, error: 'unknown kind' };
    if (job.idempotency_key && this.byIdem.has(job.idempotency_key))
      return { ok: true, deduped: true, receipt: this.receipt(this.jobs.get(this.byIdem.get(job.idempotency_key))) };
    const mine = [...this.jobs.values()].filter(j => j.uid === job.uid && ['queued','leased'].includes(j.status));
    if (mine.length >= this.perUserCap) return { ok: false, error: 'queue_cap_per_user' };
    const plan = planJob(this.lanes, job);
    const rec = { ...job, id: plan.job_id, plan, status: plan.chosen ? 'queued' : 'blocked',
      created: new Date().toISOString(), attempts: 0, lease_until: null, result: null };
    this.jobs.set(rec.id, rec);
    if (job.idempotency_key) this.byIdem.set(job.idempotency_key, rec.id);
    return { ok: !!plan.chosen, receipt: this.receipt(rec) };
  }
  lease(id, laneId) {
    const j = this.jobs.get(id); if (!j || j.status !== 'queued') return { ok: false, error: 'not queued' };
    j.status = 'leased'; j.lane = laneId; j.attempts++;
    j.lease_until = new Date(Date.now() + this.leaseMs).toISOString();
    return { ok: true, receipt: this.receipt(j) };
  }
  complete(id, result) {
    const j = this.jobs.get(id); if (!j) return { ok: false, error: 'not found' };
    j.status = result?.filename || result?.text ? 'done' : 'blocked';
    j.result = result || null; j.lease_until = null;
    return { ok: j.status === 'done', receipt: this.receipt(j) };
  }
  reapExpired(now = Date.now()) { // dead lane -> requeue, never fake-done
    let n = 0;
    for (const j of this.jobs.values())
      if (j.status === 'leased' && Date.parse(j.lease_until) < now) { j.status = 'queued'; j.lease_until = null; n++; }
    return n;
  }
  receipt(j) {
    return { id: j.id, kind: j.kind, status: j.status, lane: j.lane || j.plan.chosen,
      split: j.plan.split, steps: j.plan.steps, live_now: j.plan.live_now,
      honest: j.plan.honest, attempts: j.attempts, result: j.result,
      billing: 'owned/free-quota/credits-capped only — no hourly, no Brev' };
  }
}
