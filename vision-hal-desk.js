/* VISION HAL DESK — Red Hat Team Desk client binding.
   Lane: HAL -> Vision integration, Dec 30, 2026.

   Binds the Bounty/Security surface (vision-bounty.js deck) to the real
   HAL desk API instead of static rows:
     GET /api/bounty/state  -> { programs, hunts, packages(gate),
                                 stageRail, updated_at, ... }
   Behaviour:
     - Polls the API and dispatches a `hal-desk-state` CustomEvent with
       the desk view on every successful read (any desk renderer can
       listen; vision-bounty.js included, once it opts in).
     - If the page carries [data-hal-desk] containers, renders the stage
       rail (7 hal.* stages), the program/hunt queue, and the Governor
       gate panel into them. Empty stages render "no runs yet" — never
       simulated items (empty-state honesty).
     - The gate panel has NO submit button and this file contains no
       submission call: READY_TO_FILE packages are shown as
       AWAITING_GOVERNOR for the Governor's out-of-band filing decision.
   Loading: this module is inert until a page includes it
   (<script src="/vision-hal-desk.js">). The deck pages are large
   generated files; including this script in command.html / the bounty
   page shell is the one-line page-shell step recorded in
   docs/HAL-BOUNTY-DESK.md. */
(function () {
  'use <MASKED_USER_ID_001>ict';
  if (window.__visionHalDesk) return;
  window.__visionHalDesk = 1;

  var POLL_MS = 15000;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render(view) {
    window.__halDeskState = view;
    try { window.dispatchEvent(new CustomEvent('hal-desk-state', { detail: view })); } catch (e) {}

    var rail = document.querySelector('[data-hal-desk="stage-rail"]');
    if (rail && Array.isArray(view.stageRail)) {
      rail.innerHTML = view.stageRail.map(function (col) {
        var items = (col.hunts || []).map(function (h) {
          return '<div class="hal-task"><span>' + esc(h.run_id) + '</span> <span>' + esc(h.status) +
            '</span> <span>' + esc(h.candidates) + ' candidates / ' + esc(h.survivors) + ' survivors</span></div>';
        }).join('');
        return '<section class="hal-stage" data-stage="' + esc(col.stage) + '"><h3>' + esc(col.type) +
          (col.needsApproval ? ' (Governor gate)' : '') + '</h3>' +
          (items || '<p class="hal-empty">no runs yet</p>') + '</section>';
      }).join('');
    }

    var queue = document.querySelector('[data-hal-desk="queue"]');
    if (queue && Array.isArray(view.programs)) {
      var progs = view.programs.map(function (p) {
        return '<div class="hal-program"><span>' + esc(p.project || p.slug) + '</span> <span>' + esc(p.platform) +
          '</span> <span>' + (p.max_bounty_usd == null ? '' : '$' + esc(p.max_bounty_usd)) +
          '</span> <span>' + esc(p.filters_verdict) + '</span></div>';
      }).join('');
      queue.innerHTML = progs || '<p class="hal-empty">no runs yet</p>';
    }

    var gate = document.querySelector('[data-hal-desk="gate"]');
    if (gate && view.gate) {
      var pkgs = (view.gate.packages || []).map(function (k) {
        return '<div class="hal-package"><span>' + esc(k.package_id) + '</span> <span>' + esc(k.class) +
          '</span> <span>' + esc(k.severity) + '</span> <span>AWAITING_GOVERNOR</span></div>';
      }).join('');
      gate.innerHTML = (pkgs || '<p class="hal-empty">no runs yet</p>') +
        '<p class="hal-gate-note">' + esc(view.gate.note || '') + '</p>';
    }
  }

  function poll() {
    fetch('/api/bounty/state', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (view) { if (view && view.ok) render(view); })
      .catch(function () { /* desk keeps last honest state; no fake data */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poll);
  else poll();
  setInterval(poll, POLL_MS);
})();
