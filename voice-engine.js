/* ==========================================================================
   Vision/Visio smooth-human voice engine (Lane 4, 2026-12-25)
   Priority: 1) ElevenLabs natural voice (server-side key, Aria-like female)
             2) Premium browser neural/natural female en-US voice
             3) Any browser voice, honestly labelled basic
   Shared by browser (window.VisionVoice) and Node (module.exports, tests +
   server payload builder). No secrets in this file: the ElevenLabs key only
   ever lives in the host env (ELEVENLABS_API_KEY) and is used by server.js.
   Why the old voice sounded computery: one giant utterance for the whole
   reply, rate 1.05, Vision pitch 0.92, and first-match voice picking that
   let legacy voices (Microsoft Zira / Google UK) win over neural ones.
   ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.VisionVoice = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  // ElevenLabs defaults (verified 2026-12-25: Aria = American female premade
  // voice; eleven_multilingual_v2 = highest-quality natural model,
  // eleven_flash_v2_5 = ultra-low-latency alternative). Both overridable via
  // host env ELEVENLABS_VOICE_ID / ELEVENLABS_MODEL_ID — never in browser code.
  const ELEVEN_DEFAULT_VOICE_ID = '9BWtsMINqrJLrRacOk9x'; // Aria
  const ELEVEN_DEFAULT_VOICE_NAME = 'Aria';
  const ELEVEN_DEFAULT_MODEL_ID = 'eleven_multilingual_v2';

  // Tuned human defaults. Slightly under 1.0 rate reads calm, not rushed;
  // pitch just above 1.0 keeps a female voice warm without chipmunking.
  const BASE_RATE = 0.98;
  const BASE_PITCH = 1.02;

  /* ---------------- text cleanup for speech ---------------- */
  function cleanForSpeech(text) {
    let t = String(text == null ? '' : text);
    t = t.replace(/```[\s\S]*?```/g, ' Code block omitted. ');
    t = t.replace(/`([^`]*)`/g, '$1');
    t = t.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');          // images -> alt
    t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');           // links -> label
    t = t.replace(/https?:\/\/\S+/gi, 'link');               // bare URLs
    t = t.replace(/\bwww\.\S+/gi, 'link');
    t = t.replace(/^\s{0,3}#{1,6}\s+/gm, '');                // headings
    t = t.replace(/^\s*[-*+]\s+/gm, '');                     // bullets
    t = t.replace(/[*_~>|#•]/g, ' ');
    t = t.replace(/\$([\d,]+(?:\.\d{1,2})?)/g, (m, amt) => amt.replace(/,/g, '') + ' dollars');
    t = t.replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 percent');
    t = t.replace(/\bvs\./gi, 'versus');
    t = t.replace(/\bapprox\./gi, 'approximately');
    t = t.replace(/\s+/g, ' ').trim();
    return t;
  }

  /* ---------------- sentence chunking + prosody pauses ----------------
     Short chunks = natural intonation resets, no Chrome long-utterance
     cutoff/monotone, and barge-in can stop between sentences. Each chunk
     carries the pause to leave after it, sized by its ending punctuation. */
  const ABBREV = /\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|Ave|Blvd|vs|etc|approx|e\.g|i\.e|U\.S|a\.m|p\.m)\.$/i;

  function pauseAfter(chunk) {
    if (/\.\.\.$|…$/.test(chunk)) return 450;
    if (/[?!]["')\]]?$/.test(chunk)) return 340;
    if (/\.$/.test(chunk)) return 260;
    if (/[;:]$/.test(chunk)) return 180;
    if (/,$/.test(chunk)) return 140;
    if (/[—–-]$/.test(chunk)) return 160;
    return 120;
  }

  function splitLong(sentence, maxChars) {
    const parts = [];
    let rest = sentence;
    while (rest.length > maxChars) {
      const window_ = rest.slice(0, maxChars + 1);
      // Prefer breaking at clause punctuation, then at a space.
      let cut = Math.max(window_.lastIndexOf(', '), window_.lastIndexOf('; '),
        window_.lastIndexOf(' — '), window_.lastIndexOf(' – '));
      if (cut < maxChars * 0.4) cut = window_.lastIndexOf(' ');
      if (cut <= 0) cut = maxChars;
      parts.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) parts.push(rest);
    return parts;
  }

  function chunkSentences(text, maxChars) {
    const max = maxChars || 180;
    const clean = cleanForSpeech(text);
    if (!clean) return [];
    // Sentence split that respects abbreviations and decimals (3.5 stays).
    const raw = [];
    let buf = '';
    const tokens = clean.split(/(?<=[.!?…])\s+(?=[A-Z0-9"“'(])/);
    for (const tok of tokens) {
      buf = buf ? buf + ' ' + tok : tok;
      if (ABBREV.test(buf.trim())) continue; // "Dr." etc: not a real ending
      raw.push(buf.trim()); buf = '';
    }
    if (buf.trim()) raw.push(buf.trim());

    const chunks = [];
    for (const sentence of raw) {
      for (const piece of splitLong(sentence, max)) {
        // Merge tiny fragments ("Yes.") into the previous chunk so the
        // voice does not stutter through one-word utterances.
        const prev = chunks[chunks.length - 1];
        if (prev && piece.length < 24 && !/[?!]$/.test(piece) && !/[?!]$/.test(prev.text) && (prev.text.length + piece.length + 1) <= max) {
          prev.text += ' ' + piece;
          prev.pauseAfterMs = pauseAfter(prev.text);
        } else {
          chunks.push({ text: piece, pauseAfterMs: pauseAfter(piece) });
        }
      }
    }
    if (chunks.length) chunks[chunks.length - 1].pauseAfterMs = 0;
    return chunks;
  }

  function escapeXml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // SSML proof of the prosody plan (browser TTS ignores SSML; this documents
  // exactly where the pauses land and is what a SSML-capable engine receives).
  function toSSML(text) {
    const chunks = chunkSentences(text);
    const body = chunks.map((c) =>
      escapeXml(c.text) + (c.pauseAfterMs ? ` <break time="${c.pauseAfterMs}ms"/>` : '')
    ).join(' ');
    return `<speak><prosody rate="${Math.round(BASE_RATE * 100)}%" pitch="+2%">${body}</prosody></speak>`;
  }

  // Deterministic per-chunk prosody: questions lift slightly and slow a
  // touch, long chunks ease off, short replies stay at base. No randomness,
  // so the same reply always sounds the same.
  function prosodyFor(chunkText, baseRate, basePitch) {
    let rate = baseRate == null ? BASE_RATE : baseRate;
    let pitch = basePitch == null ? BASE_PITCH : basePitch;
    const t = String(chunkText || '').trim();
    if (/\?$/.test(t)) { pitch += 0.03; rate -= 0.02; }
    else if (/!$/.test(t)) { pitch += 0.02; }
    if (t.length > 140) rate -= 0.02;
    if (/\.\.\.$|…$/.test(t)) rate -= 0.03;
    rate = Math.min(1.15, Math.max(0.8, Math.round(rate * 100) / 100));
    pitch = Math.min(1.2, Math.max(0.8, Math.round(pitch * 100) / 100));
    return { rate, pitch };
  }

  /* ---------------- premium browser voice picker ----------------
     Scored, not first-match. Edge/Chrome neural female en-US (Microsoft
     Aria/Jenny/Ava/Emma Natural) tops the list — closest free match to
     Selena's Aria. Legacy formant voices (Zira, eSpeak, novelty voices)
     and male voices are pushed down; non-English is last resort. */
  const FEMALE_PREMIUM = ['aria', 'jenny', 'ava', 'emma', 'michelle', 'ana',
    'samantha', 'karen', 'moira', 'tessa', 'fiona', 'veena', 'libby', 'sonia',
    'natasha', 'clara', 'amber', 'ashley', 'cora', 'elizabeth', 'jane', 'sara'];
  const MALE_NAMES = ['david', 'mark', 'guy', 'christopher', 'eric', 'ryan',
    'brian', 'george', 'daniel', 'alex', 'fred', 'thomas', 'james', 'william',
    'richard', 'roger', 'steffan', 'andrew', 'brandon', 'jason', 'tony'];
  const NOVELTY = ['zarvox', 'trinoids', 'bad news', 'good news', 'bells',
    'boing', 'bubbles', 'cellos', 'deranged', 'hysterical', 'pipe organ',
    'whisper', 'albert', 'bahh', 'jester', 'superstar', 'wobble', 'espeak'];

  function scoreVoice(voice) {
    if (!voice || !voice.name) return -Infinity;
    const name = String(voice.name).toLowerCase();
    const lang = String(voice.lang || '').toLowerCase().replace('_', '-');
    let score = 0;
    const reasons = [];
    if (lang === 'en-us') { score += 40; reasons.push('en-US'); }
    else if (lang.startsWith('en-')) { score += 22; reasons.push('English (' + lang + ')'); }
    else if (lang.startsWith('en')) { score += 18; reasons.push('English'); }
    else { score -= 60; reasons.push('non-English'); }

    if (/natural|neural/.test(name)) { score += 50; reasons.push('neural/natural'); }
    if (/online/.test(name)) { score += 10; reasons.push('online neural'); }
    if (/google us english/.test(name)) { score += 45; reasons.push('Google US English'); }
    else if (/google/.test(name)) { score += 25; reasons.push('Google voice'); }
    if (/microsoft/.test(name) && /natural|neural|online/.test(name)) { score += 8; reasons.push('Microsoft neural'); }
    if (/\bsamantha\b/.test(name)) { score += 35; reasons.push('Samantha (macOS/iOS natural female)'); }

    const female = FEMALE_PREMIUM.find((n) => new RegExp('\\b' + n + '\\b').test(name));
    if (female) { score += 30; reasons.push('female voice (' + female + ')'); }
    if (/\bfemale\b/.test(name)) { score += 15; reasons.push('labelled female'); }
    const male = MALE_NAMES.find((n) => new RegExp('\\b' + n + '\\b').test(name));
    if (male) { score -= 60; reasons.push('male voice (' + male + ')'); }
    if (/\bmale\b/.test(name) && !/\bfemale\b/.test(name)) { score -= 30; reasons.push('labelled male'); }
    if (/\bzira\b/.test(name)) { score -= 25; reasons.push('legacy Zira (robotic)'); }
    const novelty = NOVELTY.find((n) => name.includes(n));
    if (novelty) { score -= 80; reasons.push('novelty/robotic (' + novelty + ')'); }
    if (voice.default) { score += 2; reasons.push('system default'); }
    return { score, reasons };
  }

  function rankVoices(voices) {
    return (voices || [])
      .map((voice) => ({ voice, ...scoreVoice(voice) }))
      .sort((a, b) => b.score - a.score || String(a.voice.name).localeCompare(String(b.voice.name)));
  }

  function pickVoice(voices, preferredName) {
    const list = voices || [];
    if (!list.length) return null;
    if (preferredName) {
      const chosen = list.find((v) => v.name === preferredName);
      if (chosen) return { voice: chosen, ...scoreVoice(chosen), preferred: true };
    }
    const ranked = rankVoices(list);
    return ranked.length ? { ...ranked[0], preferred: false } : null;
  }

  function isPremiumVoice(voice) {
    if (!voice) return false;
    return scoreVoice(voice).score >= 90;
  }

  /* ---------------- engine priority + honest labels ---------------- */
  function decideEngine(opts) {
    const o = opts || {};
    if (o.elevenSeated && !o.elevenFailed) {
      return { engine: 'elevenlabs',
        label: 'ElevenLabs natural voice (' + (o.elevenVoiceName || ELEVEN_DEFAULT_VOICE_NAME) + ', Aria-like female)' };
    }
    if (o.browserVoice) {
      const premium = isPremiumVoice(o.browserVoice);
      return { engine: 'browser', premium,
        label: premium
          ? 'Premium browser neural voice: ' + o.browserVoice.name
          : 'Browser voice (basic): ' + o.browserVoice.name +
            ' — for a human voice seat ElevenLabs or use Edge/Chrome neural voices' };
    }
    if (o.hasBrowserTTS) {
      return { engine: 'browser', premium: false,
        label: 'Browser voice (basic, no voice list yet) — seat ElevenLabs or use Edge/Chrome for a human voice' };
    }
    return { engine: 'none', label: 'No voice engine available in this browser' };
  }

  /* ---------------- ElevenLabs request (server-side only) ----------------
     Builds path+body; the xi-api-key header is added by server.js from the
     host env and never passes through here or the browser. */
  function buildElevenRequest(text, voiceId, modelId) {
    const vid = String(voiceId || ELEVEN_DEFAULT_VOICE_ID).trim();
    return {
      path: '/v1/text-to-speech/' + encodeURIComponent(vid) + '?output_format=mp3_44100_128',
      body: {
        text: String(text || '').slice(0, 600),
        model_id: String(modelId || ELEVEN_DEFAULT_MODEL_ID),
        voice_settings: {
          stability: 0.45,        // expressive, not monotone
          similarity_boost: 0.75, // stay recognisably Aria
          style: 0.35,            // a little warmth, not theatrical
          use_speaker_boost: true,
          speed: 0.98,
        },
      },
    };
  }

  /* ---------------- wake word (STT) ---------------- */
  const WAKE_RE = /\b(hello|hey|hi|ok|okay)[,.\s]+(vision|visio)\b[,.!\s]*/i;
  function parseWake(transcript) {
    const clean = String(transcript || '').trim();
    const m = clean.match(WAKE_RE);
    if (!m) return { wake: false, remainder: clean };
    return { wake: true, name: m[2].toLowerCase(),
      remainder: clean.replace(WAKE_RE, '').trim() };
  }

  return {
    ELEVEN_DEFAULT_VOICE_ID, ELEVEN_DEFAULT_VOICE_NAME, ELEVEN_DEFAULT_MODEL_ID,
    BASE_RATE, BASE_PITCH,
    cleanForSpeech, chunkSentences, pauseAfter, toSSML, prosodyFor,
    scoreVoice, rankVoices, pickVoice, isPremiumVoice,
    decideEngine, buildElevenRequest, WAKE_RE, parseWake,
  };
});
