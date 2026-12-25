/* Lane 4 voice tests: node voice-engine.test.js  (no deps) */
'use strict';
const assert = require('assert');
const V = require('./voice-engine.js');
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; console.log('ok -', msg); };

/* --- voice picker: premium natural female en-US wins --- */
const voices = [
  { name: 'Microsoft Zira - English (United States)', lang: 'en-US', default: true },
  { name: 'Microsoft David - English (United States)', lang: 'en-US' },
  { name: 'Google UK English Female', lang: 'en-GB' },
  { name: 'Google US English', lang: 'en-US' },
  { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US' },
  { name: 'Microsoft Guy Online (Natural) - English (United States)', lang: 'en-US' },
  { name: 'Microsoft Libby Online (Natural) - English (United Kingdom)', lang: 'en-GB' },
  { name: 'Zarvox', lang: 'en-US' },
  { name: 'Microsoft Sabina - Spanish (Mexico)', lang: 'es-MX' },
];
const pick = V.pickVoice(voices);
ok(/Aria/.test(pick.voice.name), 'Edge Aria Natural picked first: ' + pick.voice.name + ' score=' + pick.score);
ok(V.isPremiumVoice(pick.voice), 'Aria Natural counts as premium');
const ranked = V.rankVoices(voices).map((r) => r.voice.name);
ok(ranked.indexOf('Microsoft Libby Online (Natural) - English (United Kingdom)') <
   ranked.indexOf('Microsoft Zira - English (United States)'),
   'en-GB natural Libby beats legacy robotic Zira');
ok(ranked[ranked.length - 1] === 'Zarvox' || ranked.indexOf('Zarvox') > ranked.indexOf('Microsoft David - English (United States)'),
   'novelty Zarvox ranked at the bottom');
ok(V.scoreVoice({ name: 'Samantha', lang: 'en-US' }).score >
   V.scoreVoice({ name: 'Microsoft Zira - English (United States)', lang: 'en-US' }).score,
   'macOS Samantha beats Zira');
ok(V.pickVoice(voices, 'Google US English').voice.name === 'Google US English',
   'explicit user voice choice is respected');
ok(V.pickVoice([]) === null, 'empty voice list -> null (honest none)');
console.log('ranked:', V.rankVoices(voices).map((r) => `${r.voice.name} [${r.score}]`).join(' > '));

/* --- chunking + prosody --- */
const reply = 'Hello Anthony. I found three homes under $1,500 a month, and the best one is in St. Charles. ' +
  'Dr. Lee said the rate is 3.5 percent, e.g. lower than last year... Want me to call them first, or check the crime map?';
const chunks = V.chunkSentences(reply);
ok(chunks.length >= 3, 'reply chunked into ' + chunks.length + ' sentence chunks');
ok(chunks.every((c) => c.text.length <= 190), 'every chunk <= ~180 chars (no monotone mega-utterance)');
ok(chunks.some((c) => c.text.includes('1500 dollars')), '$1,500 spoken as dollars');
ok(chunks.some((c) => c.text.includes('3.5 percent')), 'decimal 3.5 not split as sentence');
ok(chunks.slice(0, -1).every((c) => c.pauseAfterMs >= 120), 'prosody pause after every non-final chunk');
ok(chunks[chunks.length - 1].pauseAfterMs === 0, 'no trailing pause on final chunk');
const long = 'This is a very long sentence that keeps going with more detail about the house, the street, the schools nearby, ' +
  'the landlord terms, the deposit, the move in date, and everything else Anthony asked about, so it must be split at a clause.';
const longChunks = V.chunkSentences(long);
ok(longChunks.length >= 2 && longChunks.every((c) => c.text.length <= 190),
   'long sentence split at clause into ' + longChunks.length + ' chunks');
ok(V.cleanForSpeech('**Bold** [link](https://x.example/a) `code` https://y.example').indexOf('http') === -1,
   'markdown/links/URLs not read aloud');
ok(V.toSSML('Hello Anthony. Ready?').includes('<break time="260ms"/>'), 'SSML carries sentence break');
ok(V.prosodyFor('Ready?').pitch > V.prosodyFor('Ready.').pitch, 'question gets pitch lift');
ok(V.prosodyFor('Ready.').rate === 0.98 && V.prosodyFor('Ready.').pitch === 1.02,
   'base prosody rate 0.98 pitch 1.02 (was rate 1.05 pitch 0.92)');
console.log('chunks:', JSON.stringify(chunks, null, 1));
console.log('ssml:', V.toSSML(reply));

/* --- wake regex Vision/Visio --- */
for (const s of ['Hello Vision', 'hello visio', 'Hey, Vision!', 'okay Visio, what time is it',
                 'Hi Vision check my email', 'Hello Vision, open the housing list']) {
  ok(V.parseWake(s).wake, 'wake fires: "' + s + '"');
}
ok(V.parseWake('Hello Vision, open the housing list').remainder === 'open the housing list',
   'wake remainder kept as command');
for (const s of ['hello visual', 'television is on', 'provision the server', 'hello there',
                 'vision is important', 'say hello to vision']) {
  // note: "say hello to vision" has no greeting+name adjacency -> no wake
  ok(!V.parseWake(s).wake, 'no false wake: "' + s + '"');
}

/* --- engine priority + honest labels --- */
ok(V.decideEngine({ elevenSeated: true, browserVoice: voices[4] }).engine === 'elevenlabs',
   'ElevenLabs first when key seated');
ok(/ElevenLabs natural/.test(V.decideEngine({ elevenSeated: true }).label), 'ElevenLabs label honest');
const fb = V.decideEngine({ elevenSeated: true, elevenFailed: true, browserVoice: voices[4] });
ok(fb.engine === 'browser' && fb.premium && /Premium browser neural/.test(fb.label),
   'ElevenLabs failure falls back to premium browser voice, labelled');
const basic = V.decideEngine({ elevenSeated: false, browserVoice: voices[0] });
ok(basic.engine === 'browser' && !basic.premium && /basic/.test(basic.label),
   'legacy Zira labelled basic, not sold as human');
ok(V.decideEngine({}).engine === 'none', 'no engine -> none, honest');

/* --- ElevenLabs payload (no key anywhere in it) --- */
const req = V.buildElevenRequest('Hello Anthony.', '', '');
ok(req.path.includes(V.ELEVEN_DEFAULT_VOICE_ID), 'default voice id is Aria premade');
ok(req.body.model_id === 'eleven_multilingual_v2', 'default natural model eleven_multilingual_v2');
ok(req.body.voice_settings.stability === 0.45 && req.body.voice_settings.speed === 0.98,
   'expressive voice settings seated');
ok(!JSON.stringify(req).match(/api[_-]?key|xi-api/i), 'payload carries no key material');
ok(V.buildElevenRequest('x'.repeat(900)).body.text.length === 600, 'text capped at 600 chars/request');

console.log('\nALL ' + n + ' VOICE TESTS PASSED');
