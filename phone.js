'use strict';
/* Vision phone terminal (Lane 6). Phone = remote voice/control terminal into
   the Vision OS layer; all state lives in the server task store (/api/phone/*),
   shared with desktop. Voice: Lane 4 window.VisionVoice hook if present
   (pickVoice/chunkSentences/prosodyFor/parseWake), else built-in natural
   female browser-TTS picker. Mic/STT only after Anthony's tap + permission,
   HTTPS or localhost. No secrets, model untouched. */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let pendingVoiceApprove = null;
let inCall = false, muted = false, callStarted = 0, timerInt = null, recog = null;
let lastReceiptId = null, pendingSpeech = null, state = null;

/* ---------- voice out ---------- */
function fallbackPickVoice() {
  const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  const score = (v) => {
    const n = (v.name + ' ' + v.lang).toLowerCase(); let s = 0;
    if (/en[-_]us/.test(n)) s += 40; else if (/^en/.test(v.lang || '')) s += 20;
    if (/natural|neural/.test(n)) s += 50;
    if (/aria|jenny|ava|emma|samantha|zira|google us english/.test(n)) s += 30;
    if (/david|mark|guy|daniel|male/.test(n)) s -= 45;
    return s;
  };
  return vs.slice().sort((a, b) => score(b) - score(a))[0] || null;
}
function voiceLabel() {
  if (window.VisionVoice && window.VisionVoice.pickVoice) {
    const p = window.VisionVoice.pickVoice((window.speechSynthesis && speechSynthesis.getVoices()) || []);
    return 'voice: Lane 4 smooth engine' + (p && p.voice ? ' — ' + p.voice.name : '');
  }
  const v = fallbackPickVoice();
  return 'voice: browser TTS natural female' + (v ? ' — ' + v.name : ' (no voice list yet)');
}
function speak(text) {
  if (!window.speechSynthesis) { pendingSpeech = text; return false; }
  speechSynthesis.cancel();
  const chunks = (window.VisionVoice && window.VisionVoice.chunkSentences)
    ? window.VisionVoice.chunkSentences(text).map((c) => c.text)
    : [text];
  const picked = (window.VisionVoice && window.VisionVoice.pickVoice)
    ? (window.VisionVoice.pickVoice(speechSynthesis.getVoices()) || {}).voice
    : fallbackPickVoice();
  $('orb').className = 'orb speaking';
  chunks.forEach((chunk, i) => {
    const u = new SpeechSynthesisUtterance(chunk);
    if (picked) u.voice = picked;
    const pr = (window.VisionVoice && window.VisionVoice.prosodyFor) ? window.VisionVoice.prosodyFor(chunk) : { rate: 0.98, pitch: 1.02 };
    u.rate = pr.rate; u.pitch = pr.pitch;
    if (i === chunks.length - 1) u.onend = () => { $('orb').className = inCall ? 'orb live' : 'orb idle'; };
    speechSynthesis.speak(u);
  });
  return true;
}

/* ---------- server state: SSE + poll fallback ---------- */
async function api(path, opts) {
  const r = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  return r.json().catch(() => ({ ok: false }));
}
async function refresh() {
  try { const s = await api('/api/phone/state'); if (s.ok) { state = s; render(); $('conn').textContent = '● OS connected'; $('conn').className = 'conn'; } }
  catch { $('conn').textContent = '○ reconnecting'; $('conn').className = 'conn off'; }
}
function connectSSE() {
  if (!window.EventSource) return;
  const es = new EventSource('/api/phone/events');
  es.addEventListener('hello', (e) => { state = JSON.parse(e.data).state; render(); $('conn').textContent = '● OS connected (live)'; $('conn').className = 'conn'; });
  es.addEventListener('task.completed', (e) => { const d = JSON.parse(e.data); onReceipt(d.receipt); refresh(); });
  ['task.created', 'task.updated', 'activity', 'transcript'].forEach((t) => es.addEventListener(t, refresh));
  es.onerror = () => { $('conn').textContent = '○ polling'; $('conn').className = 'conn off'; }; // poll keeps state honest
}
setInterval(refresh, 3000);

/* ---------- receipt: card + spoken completion ---------- */
function onReceipt(receipt) {
  if (!receipt || receipt.id === lastReceiptId) return;
  lastReceiptId = receipt.id;
  const secs = Math.round((receipt.durationMs || 0) / 1000);
  $('receiptCard').hidden = false;
  $('receiptCard').innerHTML =
    '<div class="check">✅</div><h3>Task complete</h3><b>' + esc(receipt.title) + '</b>' +
    '<p>' + esc(receipt.result) + '</p><ul>' +
    receipt.checklist.map((c) => '<li>' + (c.ok ? '✓ ' : '✗ ') + esc(c.step) + '</li>').join('') + '</ul>' +
    '<p class="meta">Receipt ' + esc(receipt.id) + ' · lane ' + esc(receipt.lane) + ' · ' + secs + 's · ' + esc(receipt.completedAt) + '</p>' +
    '<button id="hearBtn" type="button">🔊 Hear completion</button>';
  $('hearBtn').onclick = () => speak(receipt.spokenText);
  postLine('vision', receipt.spokenText);
  // Browsers block speech without a user gesture: speak now only if Anthony
  // already tapped into a call; otherwise the Hear button is the honest path.
  if (inCall && !muted) speak(receipt.spokenText); else pendingSpeech = receipt.spokenText;
}

/* ---------- render ---------- */
function render() {
  if (!state) return;
  $('pipeline').innerHTML = state.pipeline.map((p) =>
    '<span class="chip ' + p.status + '">' + esc(p.lane) + ' · ' + p.status + (p.running ? ' (' + p.running + ')' : '') + '</span>').join('');
  $('tasks').innerHTML = state.tasks.length ? state.tasks.map((t) =>
    '<div class="task"><span class="status">' + esc(t.status) + '</span><b>' + esc(t.title) + '</b>' +
    '<span class="meta">' + esc(t.lane) + ' · from ' + esc(t.source) + ' · ' + esc(t.createdAt) + (t.result ? '<br>' + esc(t.result) : '') + '</span>' +
    (t.status === 'awaiting-approval'
      ? '<div class="row"><button class="ok" data-act="approve" data-id="' + t.id + '">Approve</button><button class="no" data-act="deny" data-id="' + t.id + '">Deny</button></div>' : '') +
    (t.status === 'queued' ? '<div class="row"><button data-act="start" data-id="' + t.id + '">Start on OS</button></div>' : '') +
    (t.status === 'running' ? '<div class="row"><button class="ok" data-act="complete" data-id="' + t.id + '">Mark done ✓</button></div>' : '') +
    '</div>').join('') : '<div class="empty">No tasks yet. Desktop or phone can queue one.</div>';
  document.querySelectorAll('[data-act]').forEach((b) => b.onclick = async () => {
    const body = { source: 'phone' };
    if (b.dataset.act === 'complete') body.result = 'Marked done from phone terminal';
    const r = await api('/api/phone/tasks/' + b.dataset.id + '/' + b.dataset.act, { method: 'POST', body: JSON.stringify(body) });
    if (r.receipt) onReceipt(r.receipt);
    refresh();
  });
  $('transcript').innerHTML = state.transcript.length ? state.transcript.slice(-20).map((l) =>
    '<div><span class="who">' + esc(l.role) + ':</span> ' + esc(l.text) + '</div>').join('') : '<div class="empty">No call transcript yet.</div>';
  $('activity').innerHTML = state.activity.length ? state.activity.slice(-20).reverse().map((a) =>
    '<div>' + esc(a.at.slice(11, 19)) + ' · ' + esc(a.text) + '</div>').join('') : '<div class="empty">No activity yet.</div>';
  const latest = state.receipts && state.receipts[0];
  if (latest && latest.id !== lastReceiptId && $('receiptCard').hidden) onReceipt(latest);
}

/* ---------- call ---------- */
async function postLine(role, text) { await api('/api/phone/transcript', { method: 'POST', body: JSON.stringify({ role, text, source: 'phone' }) }); }
function fmtTimer() { const s = Math.floor((Date.now() - callStarted) / 1000); $('timer').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function startCall(greeting) {
  if (inCall) return;
  inCall = true; muted = false; callStarted = Date.now();
  $('orb').className = 'orb live'; $('callState').textContent = 'On call with Vision (Visio)';
  $('callBtn').disabled = true; $('endBtn').disabled = false; $('muteBtn').disabled = false; $('muteBtn').textContent = 'Mute'; $('muteBtn').className = 'ctl';
  timerInt = setInterval(fmtTimer, 500); fmtTimer();
  const hi = greeting || 'Hello Anthony. Vision OS is listening. Your desktop, browser, code and agents are under my control. What should I run?';
  postLine('vision', hi); speak(hi);
  if (pendingSpeech) { const p = pendingSpeech; pendingSpeech = null; setTimeout(() => speak(p), 2500); }
  startListening();
}
function endCall() {
  inCall = false; clearInterval(timerInt); $('timer').textContent = '00:00';
  $('orb').className = 'orb idle'; $('callState').textContent = 'Call ended — say “Hello Vision” or tap Call';
  $('callBtn').disabled = false; $('endBtn').disabled = true; $('muteBtn').disabled = true;
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (recog) { try { recog.stop(); } catch {} recog = null; }
  postLine('system', 'Call ended by Anthony');
}
function startListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $('callState').textContent = 'On call — mic speech not supported here, type commands below'; return; }
  recog = new SR(); recog.continuous = true; recog.interimResults = false; recog.lang = 'en-US';
  recog.onresult = (e) => {
    if (muted) return;
    const text = e.results[e.results.length - 1][0].transcript.trim();
    if (text) handleCommand(text, true);
  };
  recog.onerror = (e) => { $('callState').textContent = 'Mic: ' + e.error + ' — check permission/HTTPS, or type below'; };
  recog.onend = () => { if (inCall && !muted) { try { recog.start(); } catch {} } };
  try { recog.start(); } catch {}
}
async function handleCommand(raw, spoken) {
  let text = raw.trim();
  const wake = (window.VisionVoice && window.VisionVoice.parseWake)
    ? window.VisionVoice.parseWake(text)
    : (() => { const m = text.match(/\b(hello|hey|hi|ok|okay)[,.\s]+(vision|visio)\b[,.!\s]*/i); return m ? { wake: true, remainder: text.replace(m[0], '').trim() } : { wake: false, remainder: text }; })();
  if (wake.wake) { text = wake.remainder; if (!inCall) { startCall(); if (!text) return; } }
  if (!text) return;
  await postLine('anthony', raw);
  const laneMatch = text.match(/\b(agents?|browser|code|docker|desktop)\b/i);
  const lane = laneMatch ? laneMatch[1].toLowerCase().replace(/s$/, '') : 'agents';
  if (/^(status|report|what.*running)/i.test(text)) {
    const running = state ? state.tasks.filter((t) => t.status === 'running').length : 0;
    const waiting = state ? state.tasks.filter((t) => t.status === 'awaiting-approval').length : 0;
    const msg = 'OS status: ' + running + ' task running, ' + waiting + ' waiting for your approval.';
    await postLine('vision', msg); if (inCall) speak(msg);
  } else if (/^approve\b/i.test(text) && !/\bconfirm\b/i.test(text)) {
    const t = state && state.tasks.find((x) => x.status === 'awaiting-approval');
    if (t) { pendingVoiceApprove = t.id; const m = 'Say "approve confirm" to approve: ' + t.title; await postLine('vision', m); if (inCall) speak(m); }
  } else if (/^approve\s+confirm\b/i.test(text)) {
    const t = state && state.tasks.find((x) => x.id === pendingVoiceApprove && x.status === 'awaiting-approval');
    pendingVoiceApprove = null;
    if (t) { await api('/api/phone/tasks/' + t.id + '/approve', { method: 'POST', body: JSON.stringify({ source: 'phone' }) }); const m = 'Approved: ' + t.title; await postLine('vision', m); if (inCall) speak(m); }
  } else {
    const title = text.replace(/^(run\s+)?task[:\s]+/i, '');
    const r = await api('/api/phone/tasks', { method: 'POST', body: JSON.stringify({ title, lane, source: 'phone' }) });
    const msg = r.ok ? 'Queued on the ' + lane + ' lane, waiting for your approval: ' + title : 'Could not queue that task.';
    await postLine('vision', msg); if (inCall) speak(msg);
  }
  refresh();
}
$('callBtn').onclick = () => startCall();
$('endBtn').onclick = endCall;
$('muteBtn').onclick = () => {
  muted = !muted;
  $('muteBtn').textContent = muted ? 'Unmute' : 'Mute'; $('muteBtn').className = 'ctl' + (muted ? ' muted' : '');
  if (muted) { if (window.speechSynthesis) speechSynthesis.cancel();
    if (recog) { try { recog.stop(); } catch {} recog = null; } // mic actually off
  } else if (inCall) startListening();
  $('callState').textContent = muted ? 'Muted' : 'On call with Vision (Visio)';
};
$('cmdForm').onsubmit = (e) => { e.preventDefault(); const v = $('cmdInput').value; $('cmdInput').value = ''; if (v.trim()) handleCommand(v, false); };
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { $('voiceLabel').textContent = voiceLabel(); };
$('voiceLabel').textContent = voiceLabel();
if (!new URLSearchParams(location.search).has('nosse')) connectSSE(); // ?nosse=1 for screenshots/tests
refresh();
