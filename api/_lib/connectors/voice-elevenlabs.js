// Vision voice — ElevenLabs backend voice interface.
// Wiring branch feat/connector-wiring, Dec 30, 2026. Tony's order: Vision
// "actually speaks to you in its agentic OS and it's supposed to be able to
// be like Jarvis and speak to you like you do Muse" — smooth, natural
// spoken interaction, not robotic TTS bolted onto a chat box.
//
// STATE: SPEC / UNPROVEN. Vision's seat has never answered and
// ELEVENLABS_API_KEY is not seated in Vision's env. This module is NOT
// wired into server.js and must not be described as active anywhere. It
// becomes real only when (a) the key is seated via the house Secure Vault
// flow (env NAME only in code — never a value), and (b) a proof call is
// read back from Vision's own runtime.
//
// HOUSE FACTS: the house ElevenLabs lane is SEATED-PROVEN on the Muse
// side (custom.elevenlabs connector; seated into Anthony Asi's env with an
// app-side proof PASS, Dec 26, 2026). Audiobooks NEVER route to ElevenLabs
// (owner ruling, Nov 4, 2026) — this module is conversational voice only.
//
// Interface (for her chat / task / command surfaces):
//   speak(text, opts)      -> Promise<Buffer>  MP3 audio of Vision's reply
//   transcribe(audioBuf)   -> Promise<string> speech input via Scribe STT
//   voiceStatus()          -> { configured, envName, state } names only
// The spoken-reply path is streaming-friendly: speak() accepts the reply
// text the chat/task surface already produced; surfaces should chunk long
// replies sentence-by-sentence so she starts talking fast (Jarvis feel),
// instead of waiting for a whole paragraph to render.
'use strict';

const TTS_BASE = 'https://api.elevenlabs.io/v1/text-to-speech';
const STT_URL = 'https://api.elevenlabs.io/v1/speech-to-text';
const ENV_NAME = 'ELEVENLABS_API_KEY';
// Config values (not secrets): override per deployment.
const DEFAULT_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';
const DEFAULT_MODEL = process.env.ELEVENLABS_TTS_MODEL || 'eleven_turbo_v2_5';

function voiceStatus() {
  return {
    configured: Boolean(process.env[ENV_NAME]),
    envName: ENV_NAME,
    state: 'SPEC-UNPROVEN', // until seated + proof-called from Vision's runtime
    note: 'House lane is seated-proven on the Muse side; Vision-side seating is owed via the Secure Vault flow.',
  };
}

function requireKey() {
  const key = process.env[ENV_NAME];
  if (!key) {
    const err = new Error('backend_not_seated: ELEVENLABS_API_KEY is not seated in Vision\u2019s env');
    err.code = 'backend_not_seated';
    throw err;
  }
  return key;
}

async function speak(text, opts = {}) {
  const apiKey = requireKey();
  const voiceId = opts.voiceId || DEFAULT_VOICE_ID;
  const res = await fetch(`${TTS_BASE}/${voiceId}`, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({
      text: String(text || '').slice(0, 5000),
      model_id: opts.modelId || DEFAULT_MODEL,
      // Natural conversational tuning: lower stability + style on, so she
      // sounds like she's talking, not reading.
      voice_settings: { stability: 0.45, similarity_boost: 0.75, style: 0.35, use_speaker_boost: true },
    }),
  });
  if (!res.ok) throw new Error(`ElevenLabs TTS answered HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function transcribe(audioBuffer, opts = {}) {
  const apiKey = requireKey();
  const form = new FormData();
  form.append('model_id', 'scribe_v1');
  form.append(
    'file',
    new Blob([audioBuffer], { type: opts.mimeType || 'audio/webm' }),
    opts.filename || 'audio.webm'
  );
  const res = await fetch(STT_URL, { method: 'POST', headers: { 'xi-api-key': apiKey }, body: form });
  if (!res.ok) throw new Error(`ElevenLabs STT answered HTTP ${res.status}`);
  const json = await res.json().catch(() => null);
  return (json && json.text) || '';
}

module.exports = { speak, transcribe, voiceStatus, ENV_NAME };

// ---------------------------------------------------------------------------
// TRACED WIRING (Dec 30, 2026, code-level audit of vison-os@main —
// see ~/workspace/launch-ops/vision-rebuild/TEST-RECORD.md):
//   - server.js already exposes POST /api/voice/tts and GET
//     /api/voice/status, with ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID /
//     ELEVENLABS_MODEL_ID read from the host env (names only in repo).
//   - app.js (the local face) already calls /api/voice/tts and /api/chat,
//     so spoken replies have a real client path on the local face.
//   - vision-voice.js (deck client) uses browser speechSynthesis +
//     SpeechRecognition — that is the no-key fallback face, not this lane.
//   - This module is the Vision-side interface the chat/task surfaces bind
//     to for the ElevenLabs lane. It stays SPEC/UNPROVEN until Vision's
//     seat answers a spoken round-trip — a code path existing is not her
//     seat answering.
// ---------------------------------------------------------------------------
