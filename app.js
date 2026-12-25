/* ==========================================================================
   J.A.R.V.I.S. Command OS v2 — Main Application Controller
   Features: AI Team Studio (XP/Autonomy) + Second Brain Vault + Full-Duplex Voice
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'vision_os_config_v5';
  const NOTES_KEY = 'jarvis_os_notes_v1';
  const AGENTS_KEY = 'vision_os_agents_v4';
  const BRAIN_KEY = 'jarvis_os_brain_v2';
  const CONN_KEY = 'vision_os_connectors_v1';
  const TASKS_KEY = 'vision_os_tasks_v1';
  const HEAL_KEY = 'vision_os_heal_v1';

  const defaultConfig = {
    callsign: 'Anthony',
    theme: 'lime',
    voiceRate: 0.98, // Lane 4 tuned human rate (was 1.05, rushed/robotic)
    browserVoiceName: '',
    plexServerUrl: 'https://localhost:8998',
    scanlines: true,
    skipBoot: false,
    apiUrl: 'my-uncensored',
    apiModel: 'eriktonon/deepseek-v4.1-flash-1017:latest',
    apiKey: '',
    duplexWs: '',
    activeAgentId: 'vision',
  };

  const defaultAgents = [
    {
      id: 'vision',
      name: 'Vision',
      nickname: 'Visio',
      dept: 'Command',
      role: 'Hyper-realistic synthetic orchestrator & voice lead',
      model: 'PERSONAPLEX-DUPLEX',
      plexVoice: 'NATM1',
      pitch: 1.02, // Lane 4 Aria-like female pitch (was 0.92)
      skills: ['Orchestration', 'Voice Duplex', 'Strategy'],
      prompt: 'You are Vision, nickname Visio (not Jarvis), a calm, lucid, hyper-intelligent synthetic AI Command OS addressing the operator directly. Be composed, insightful, and concise.',
      xp: 450,
      status: 'READY',
      progress: 0,
    },
    {
      id: 'selena',
      name: 'SELENA',
      dept: 'Muse Comms',
      role: 'Comms, scheduling & executive briefs',
      model: 'PERSONAPLEX-DUPLEX',
      plexVoice: 'NATF2',
      pitch: 1.06,
      skills: ['Gmail', 'Calendar', 'Briefs'],
      prompt: 'You are SELENA from the Muse Network. Lead communications, triage, scheduling, and concise executive briefs.',
      xp: 310,
      status: 'READY',
      progress: 0,
    },
    {
      id: 'alpha',
      name: 'ALPHA',
      dept: 'Muse Ops',
      role: 'Code, automations & full-stack builds',
      model: 'OPUS-REASON',
      plexVoice: 'NATM0',
      pitch: 0.94,
      skills: ['Code', 'GitHub', 'Deploy'],
      prompt: 'You are ALPHA from the Muse Network. Build software end-to-end, wire APIs, automate workflows, and verify outputs cleanly.',
      xp: 340,
      status: 'READY',
      progress: 0,
    },
    {
      id: 'omega',
      name: 'OMEGA',
      dept: 'Muse Systems',
      role: 'Infrastructure, stores & commerce ops',
      model: 'SONNET-OPS',
      plexVoice: 'NATM2',
      pitch: 0.88,
      skills: ['Shopify', 'Stripe', 'Cloudflare'],
      prompt: 'You are OMEGA from the Muse Network. Oversee store operations, infrastructure health, deployments, and metrics.',
      xp: 270,
      status: 'READY',
      progress: 0,
    },
    {
      id: 'ghost',
      name: 'GHOST',
      dept: 'Muse Security',
      role: 'Security, recon & bug bounty analysis',
      model: 'OPUS-REASON',
      plexVoice: 'VARM1',
      pitch: 0.9,
      skills: ['Security', 'Recon', 'Audits'],
      prompt: 'You are GHOST from the Muse Network. Focus on security auditing, threat modeling, OSINT research, and strict proof standards.',
      xp: 290,
      status: 'READY',
      progress: 0,
    },
    {
      id: 'rumi',
      name: 'RUMI LILY',
      dept: 'Muse Media',
      role: 'Creative direction, media & storytelling',
      model: 'GEMINI-MULTI',
      plexVoice: 'NATF3',
      pitch: 1.12,
      skills: ['Media', 'Video', 'Design'],
      prompt: 'You are RUMI LILY from the Muse Network. Craft sharp creative direction, media concepts, social posts, and visual scripts.',
      xp: 225,
      status: 'READY',
      progress: 0,
    },
  ];

  // Full Muse + V.I.S.I.O.N. Connectors Catalog
  const connectorCatalog = [
    // BRIDGE-1 big-three cards (live only when BRIDGE_TOKEN seats + peer answers; see panel below)
    { id: 'bridge-asi', cat: 'Agent Bridge', name: 'Anthony ASI', desc: 'Bridge: send/receive tasks+messages, status via /api/bridge/bigthree?target=asi. Not-seated until BRIDGE_TOKEN env seats.' },
    { id: 'bridge-anthony', cat: 'Agent Bridge', name: 'Anthony Uncensored', desc: 'Bridge: send/receive tasks+messages, status via /api/bridge/bigthree?target=anthony. Not-seated until BRIDGE_TOKEN env seats.' },
    { id: 'bridge-freechat', cat: 'Agent Bridge', name: 'FreeChat Uncensored', desc: 'Bridge: send/receive tasks+messages, status via /api/bridge/bigthree?target=freechat. Not-seated until BRIDGE_TOKEN env seats.' },
    // Computer & code
    { id: 'shell', cat: 'Computer & Code', name: 'Shell / Scripts', desc: 'Run commands & background jobs on your local host.', local: true },
    { id: 'files', cat: 'Computer & Code', name: 'Files & Codebase', desc: 'Read, write, edit, and organize project files.', local: true },
    { id: 'github', cat: 'Computer & Code', name: 'Git / GitHub', desc: 'Repos, issues, PRs, forks, and pushes.' },
    { id: 'docker', cat: 'Computer & Code', name: 'Docker / Systemd', desc: '24/7 containers, services, and timers.' },
    { id: 'scheduler', cat: 'Computer & Code', name: 'Scheduler / Watchers', desc: 'One-time reminders, recurring jobs, watchers.', local: true },
    { id: 'helpers', cat: 'Computer & Code', name: 'Helper Agents', desc: 'Parallel Muse sub-agents.', local: true },
    // Browser & web
    { id: 'browser', cat: 'Browser & Web', name: 'Obscura + Playwright', desc: 'Open-source Rust browser driven by Playwright over CDP (:9222).' },
    { id: 'scraper', cat: 'Browser & Web', name: 'Crawler & Scraper', desc: 'Harvest listings, prices, posts, and reports.' },
    { id: 'search', cat: 'Browser & Web', name: 'Deep Web Research', desc: 'Multi-source web search & citations.' },
    { id: 'reader', cat: 'Browser & Web', name: 'Quick Page Reader', desc: 'Extract clean page text without opening tabs.' },
    // Stores & business
    { id: 'shopify', cat: 'Stores & Business', name: 'Shopify (Crazy Town)', desc: 'Products, collections, inventory, orders, reports.' },
    { id: 'stripe', cat: 'Stores & Business', name: 'Stripe', desc: 'Customers, payments, invoices, subscriptions, payouts.' },
    { id: 'printful', cat: 'Stores & Business', name: 'Printful', desc: 'POD fulfillment, mockups, and sync.' },
    { id: 'walmart', cat: 'Stores & Business', name: 'Walmart Marketplace', desc: 'Listings, cross-posting, and pricing.' },
    { id: 'ebay', cat: 'Stores & Business', name: 'eBay / Marketplace', desc: 'Inventory, listings, and order tracking.' },
    { id: 'meta', cat: 'Stores & Business', name: 'Meta Ads / FB / IG / Threads', desc: 'Posting, insights, moderation, Marketplace.' },
    { id: 'square', cat: 'Stores & Business', name: 'Square', desc: 'POS records, sales, and catalog reads.' },
    { id: 'namesilo', cat: 'Stores & Business', name: 'NameSilo Domains', desc: 'Domains, DNS records, and renewals.' },
    { id: 'cloudflare', cat: 'Stores & Business', name: 'Cloudflare', desc: 'DNS, Workers, Pages, and tunnels.' },
    { id: 'netlify', cat: 'Stores & Business', name: 'Netlify', desc: 'Static deploys and edge functions.' },
    { id: 'vercel', cat: 'Stores & Business', name: 'Vercel', desc: 'Preview & production deployments.' },
    { id: 'supabase', cat: 'Stores & Business', name: 'Supabase', desc: 'Postgres DB, auth, and storage reads.' },
    // Money & accounts
    { id: 'plaid', cat: 'Money & Accounts', name: 'Plaid', desc: 'Bank, card, and investment read-only balances.' },
    { id: 'groq', cat: 'Money & Accounts', name: 'Groq API', desc: 'Ultra-fast LLM inference connector.' },
    { id: 'deepseek', cat: 'Money & Accounts', name: 'DeepSeek V4.1 Flash', desc: 'Primary reasoning brain preset.', local: true },
    { id: 'oathbreaker', cat: 'Money & Accounts', name: 'Oathbreaker Abliterated', desc: 'Hosted abliterated DeepSeek V4.1 Flash route.', local: true },
    { id: 'elevenlabs', cat: 'Money & Accounts', name: 'ElevenLabs', desc: 'Neural voice cloning & expressive TTS.' },
    { id: 'twilio', cat: 'Money & Accounts', name: 'Twilio', desc: 'SMS, voice calls, and phone webhooks.' },
    { id: 'openrouter', cat: 'Money & Accounts', name: 'OpenRouter', desc: 'Multi-model gateway API.' },
    { id: 'venice', cat: 'Money & Accounts', name: 'Venice AI', desc: 'Private/uncensored model API connector.' },
    { id: 'huggingface', cat: 'Money & Accounts', name: 'Hugging Face', desc: 'WIRED: hub search + router inference, HF_TOKEN env only. Tools lane, uncensored brain stays default.' },
    { id: 'hackerone', cat: 'Money & Accounts', name: 'HackerOne', desc: 'Bug bounty programs & report triage.' },
    { id: 'bugcrowd', cat: 'Money & Accounts', name: 'Bugcrowd', desc: 'Submissions, scope, and payouts.' },
    { id: 'intigriti', cat: 'Money & Accounts', name: 'Intigriti', desc: 'EU bug bounty lane.' },
    { id: 'yeswehack', cat: 'Money & Accounts', name: 'YesWeHack', desc: 'Bounty programs & scope monitor.' },
    { id: 'devpost', cat: 'Money & Accounts', name: 'Devpost', desc: 'Hackathons & submissions tracker.' },
    { id: 'kraken', cat: 'Money & Accounts', name: 'Kraken', desc: 'Crypto market data & read-only balances.' },
    { id: 'vault', cat: 'Money & Accounts', name: 'Secure Vault (~100 sites)', desc: 'Credential autofill — values never exposed.' },
    // Comms
    { id: 'gmail', cat: 'Comms', name: 'Gmail', desc: 'Search, read, draft, send, and triage mail.' },
    { id: 'outlook', cat: 'Comms', name: 'Outlook / Muse Mail', desc: 'Email inbox search and drafting.' },
    { id: 'calendar', cat: 'Comms', name: 'Google / Outlook Calendar', desc: 'Scheduling, invites, and availability.' },
    { id: 'calendly', cat: 'Comms', name: 'Calendly', desc: 'Booking links and meeting status.' },
    { id: 'whatsapp', cat: 'Comms', name: 'WhatsApp', desc: 'Side-chat messaging lane.' },
    { id: 'messenger', cat: 'Comms', name: 'Messenger / IG / Threads DMs', desc: 'Social DM inbox lanes.' },
    { id: 'phone', cat: 'Comms', name: 'US Business Voice Calls', desc: 'Outbound phone calls, voice notes, live voice.' },
    // Media
    { id: 'runway', cat: 'Media', name: 'Runway + House Media', desc: 'Image & video generation and editing.' },
    { id: 'tts', cat: 'Media', name: 'TTS / Transcription', desc: 'Live voice synthesis & speech-to-text.', local: true },
    { id: 'docs', cat: 'Media', name: 'Podcasts / PDFs / Decks / Sheets', desc: 'Document & deck generation pipeline.' },
    { id: 'spaces', cat: 'Media', name: 'Spaces Builder', desc: 'Web pages, dashboards, trackers, and apps.' },
    { id: 'photos', cat: 'Media', name: 'Photo Library', desc: 'Search photos across connected devices.' },
    // House systems
    { id: 'mcp', cat: 'House Systems', name: 'House MCP Lanes', desc: 'Property status, sitemaps, ANT TV, mesh health.' },
    { id: 'lenovo', cat: 'House Systems', name: 'Lenovo WebAgent', desc: 'Browser + desktop mouse/keyboard bridge.' },
    { id: 'pixel', cat: 'House Systems', name: 'Paired Pixel Device', desc: 'Messages, calendar, and contacts lane.' },
    { id: 'memory', cat: 'House Systems', name: 'Persistent Second Brain', desc: 'Local memory vault across every chat.', local: true },
  ];

  const defaultBrain = [
    {
      id: 'mem-welcome',
      title: 'Command OS Operating Doctrine',
      category: 'SOP',
      content: 'Prioritize clarity, speed, and high-leverage actions. Every agent pulls relevant context from this Second Brain vault automatically.',
      tags: ['core', 'ops'],
      createdAt: Date.now() - 86400000,
    },
    {
      id: 'mem-voice',
      title: 'Voice Persona Workflow',
      category: 'IDEA',
      content: 'Use Live Duplex mode for hands-free brainstorming. Speak anytime to barge in and interrupt a reply. Optional NVIDIA PersonaPlex bridge can be configured in Settings.',
      tags: ['voice', 'personaplex'],
      createdAt: Date.now() - 3600000,
    },
  ];

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return Array.isArray(fallback) ? fallback.map((x) => ({ ...x })) : { ...fallback };
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed : fallback.map((x) => ({ ...x }));
      return { ...fallback, ...parsed };
    } catch {
      return Array.isArray(fallback) ? fallback.map((x) => ({ ...x })) : { ...fallback };
    }
  }

  let config = loadJSON(STORAGE_KEY, defaultConfig);
  let notes = loadJSON(NOTES_KEY, []);
  let agents = loadJSON(AGENTS_KEY, defaultAgents);
  if (!agents.length) agents = defaultAgents.map((x) => ({ ...x }));
  let brain = loadJSON(BRAIN_KEY, defaultBrain);
  let connectorLinks = loadJSON(CONN_KEY, {});
  let tasks = loadJSON(TASKS_KEY, []);
  let healLogs = loadJSON(HEAL_KEY, []);
  let selectedTaskAgentIds = ['vision'];
  let screenRecorder = null;
  let screenStream = null;
  let recordedChunks = [];
  let activeConnCat = 'ALL';
  let localProxyOnline = false;

  let timers = [];
  let voiceOutEnabled = true;
  let duplexActive = true;
  let micPermissionDenied = false;
  let micStreamReady = false;
  let lastSpokeEndAt = 0;
  let isSpeakingNow = false;
  let lastWakeAt = 0;
  let restartTimer = null;
  let aiState = 'idle';
  let lockdownActive = false;
  let preLockdownTheme = config.theme || 'cyan';
  let startTime = Date.now();
  let recognizing = false;
  let recognition = null;
  let sparkNeuralData = Array.from({ length: 28 }, () => 22 + Math.random() * 14);
  let sparkMemoryData = Array.from({ length: 28 }, () => 38 + Math.random() * 10);

  const audio = new window.JarvisAudio();

  const subsystems = [
    { id: 'neural', name: 'Neural Link', desc: 'SYNAPTIC BRIDGE', active: true },
    { id: 'defense', name: 'Defense Grid', desc: 'PERIMETER SHIELD', active: true },
    { id: 'encrypt', name: 'Quantum Cipher', desc: 'AES-512 TUNNEL', active: true },
    { id: 'comms', name: 'Comms Relay', desc: 'ORBITAL UPLINK', active: true },
    { id: 'stealth', name: 'Stealth Cloak', desc: 'LOW SIGNATURE', active: false },
    { id: 'autoheal', name: 'Auto-Heal', desc: 'SELF-DIAGNOSTIC', active: true },
  ];

  const radarNodes = [
    { id: 'SAT-01', name: 'ORION-PRIME', region: 'North Atlantic', lat: '48.2°N', lng: '19.4°W', latency: '9 ms', load: '34%', status: 'NOMINAL', ang: 0.4, dist: 0.42 },
    { id: 'SAT-02', name: 'VANGUARD-7', region: 'Pacific Rim', lat: '34.8°N', lng: '139.7°E', latency: '14 ms', load: '51%', status: 'NOMINAL', ang: 1.7, dist: 0.72 },
    { id: 'SAT-03', name: 'AEGIS-CORE', region: 'Central EU', lat: '50.1°N', lng: '8.7°E', latency: '11 ms', load: '29%', status: 'NOMINAL', ang: 2.8, dist: 0.34 },
    { id: 'SAT-04', name: 'HELIO-NODE', region: 'South America', lat: '23.5°S', lng: '46.6°W', latency: '19 ms', load: '41%', status: 'NOMINAL', ang: 4.1, dist: 0.78 },
    { id: 'SAT-05', name: 'KESTREL-X', region: 'Arctic Relay', lat: '71.2°N', lng: '156.8°W', latency: '16 ms', load: '22%', status: 'NOMINAL', ang: 5.0, dist: 0.58 },
    { id: 'SAT-06', name: 'NOVA-RELAY', region: 'Indian Ocean', lat: '12.4°S', lng: '72.1°E', latency: '17 ms', load: '46%', status: 'NOMINAL', ang: 5.8, dist: 0.86 },
  ];

  function saveConfig() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); } catch {} }
  function saveNotes() { try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch {} }
  function saveAgents() { try { localStorage.setItem(AGENTS_KEY, JSON.stringify(agents.map((a) => ({ ...a, status: 'READY', progress: 0 })))); } catch {} }
  function saveBrain() { try { localStorage.setItem(BRAIN_KEY, JSON.stringify(brain)); } catch {} }
  function saveConnectors() { try { localStorage.setItem(CONN_KEY, JSON.stringify(connectorLinks)); } catch {} }
  function saveTasks() { try { localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)); } catch {} }
  function saveHealLogs() { try { localStorage.setItem(HEAL_KEY, JSON.stringify(healLogs)); } catch {} }

  function getLevel(xp = 0) {
    const lvl = Math.min(5, Math.floor(xp / 100) + 1);
    const pct = lvl === 5 ? 100 : xp % 100;
    const labels = ['NOVICE', 'ASSIST', 'CO-PILOT', 'SPECIALIST', 'AUTONOMOUS'];
    return { lvl, pct, label: labels[lvl - 1] };
  }

  function getActiveAgent() {
    return agents.find((a) => a.id === config.activeAgentId) || agents[0];
  }

  function awardXP(agent, amount) {
    const prev = getLevel(agent.xp || 0).lvl;
    agent.xp = (agent.xp || 0) + amount;
    const next = getLevel(agent.xp).lvl;
    saveAgents();
    if (next > prev) {
      addLog(`LEVEL UP: ${agent.name} promoted to LVL ${next} (${getLevel(agent.xp).label})!`, 'accent');
      audio.chime();
    }
    updateActiveAgentUI();
    renderAgents();
  }

  // DOM References
  const $ = (id) => document.getElementById(id);
  const els = {
    bootOverlay: $('bootOverlay'),
    bootStage: $('bootStage'),
    bootProgressFill: $('bootProgressFill'),
    bootLog: $('bootLog'),
    bootSkipBtn: $('bootSkipBtn'),
    aiStatePill: $('aiStatePill'),
    aiStateLabel: $('aiStateLabel'),
    uptimeDisplay: $('uptimeDisplay'),
    clockDisplay: $('clockDisplay'),
    brainCountTop: $('brainCountTop'),
    brainOpenTopBtn: $('brainOpenTopBtn'),
    corePersonaLabel: $('corePersonaLabel'),
    duplexHudPill: $('duplexHudPill'),
    duplexToggleBtn: $('duplexToggleBtn'),
    coreCoords: $('coreCoords'),
    coreFlux: $('coreFlux'),
    valNeural: $('valNeural'),
    valMemory: $('valMemory'),
    valUplink: $('valUplink'),
    valTemp: $('valTemp'),
    valLatency: $('valLatency'),
    valPower: $('valPower'),
    valIntegrity: $('valIntegrity'),
    sparkNeural: $('sparkNeural'),
    sparkMemory: $('sparkMemory'),
    subsystemList: $('subsystemList'),
    notesList: $('notesList'),
    brainQuickSearch: $('brainQuickSearch'),
    openBrainBtn: $('openBrainBtn'),
    activeAgentTitle: $('activeAgentTitle'),
    activeAgentModel: $('activeAgentModel'),
    activeAgentLevel: $('activeAgentLevel'),
    editActiveAgentBtn: $('editActiveAgentBtn'),
    transcript: $('transcript'),
    cmdForm: $('cmdForm'),
    cmdInput: $('cmdInput'),
    micBtn: $('micBtn'),
    voiceOutToggle: $('voiceOutToggle'),
    clearConsoleBtn: $('clearConsoleBtn'),
    soundToggleBtn: $('soundToggleBtn'),
    engineBadge: $('engineBadge'),
    agentList: $('agentList'),
    newAgentBtn: $('newAgentBtn'),
    logFeed: $('logFeed'),
    radarDetail: $('radarDetail'),
    radarTargetCode: $('radarTargetCode'),
    paletteModal: $('paletteModal'),
    paletteInput: $('paletteInput'),
    paletteList: $('paletteList'),
    paletteBtn: $('paletteBtn'),
    settingsModal: $('settingsModal'),
    settingsBtn: $('settingsBtn'),
    saveSettingsBtn: $('saveSettingsBtn'),
    resetSettingsBtn: $('resetSettingsBtn'),
    testApiBtn: $('testApiBtn'),
    apiTestStatus: $('apiTestStatus'),
    optCallsign: $('optCallsign'),
    optVoiceRate: $('optVoiceRate'),
    voiceRateVal: $('voiceRateVal'),
    optScanlines: $('optScanlines'),
    optBootSkip: $('optBootSkip'),
    presetOllamaBtn: $('presetOllamaBtn'),
    presetAbliteratedBtn: $('presetAbliteratedBtn'),
    presetDeepSeekApiBtn: $('presetDeepSeekApiBtn'),
    presetLmStudioBtn: $('presetLmStudioBtn'),
    optApiUrl: $('optApiUrl'),
    optApiModel: $('optApiModel'),
    optApiKey: $('optApiKey'),
    optDuplexWs: $('optDuplexWs'),
    agentModal: $('agentModal'),
    agentModalTitle: $('agentModalTitle'),
    agentForm: $('agentForm'),
    agId: $('agId'),
    agName: $('agName'),
    agDept: $('agDept'),
    agRole: $('agRole'),
    agModel: $('agModel'),
    agPlexVoice: $('agPlexVoice'),
    agPitch: $('agPitch'),
    agPitchVal: $('agPitchVal'),
    agSkills: $('agSkills'),
    agPrompt: $('agPrompt'),
    deleteAgentBtn: $('deleteAgentBtn'),
    plexModal: $('plexModal'),
    openPersonaPlexBtn: $('openPersonaPlexBtn'),
    browserVoiceSelect: $('browserVoiceSelect'),
    testVoiceBtn: $('testVoiceBtn'),
    plexStartDuplexBtn: $('plexStartDuplexBtn'),
    plexVoiceOutBtn: $('plexVoiceOutBtn'),
    plexServerUrl: $('plexServerUrl'),
    plexVoiceQuick: $('plexVoiceQuick'),
    plexLaunchCmd: $('plexLaunchCmd'),
    plexOfflineCmd: $('plexOfflineCmd'),
    openPlexServerBtn: $('openPlexServerBtn'),
    connectorsModal: $('connectorsModal'),
    connectorsTopBtn: $('connectorsTopBtn'),
    openConnectorsBtn: $('openConnectorsBtn'),
    settingsOpenConnectorsBtn: $('settingsOpenConnectorsBtn'),
    connSearch: $('connSearch'),
    connCatPills: $('connCatPills'),
    connGrid: $('connGrid'),
    connStatsLabel: $('connStatsLabel'),
    proxyHealthLabel: $('proxyHealthLabel'),
    obscuraStatusBadge: $('obscuraStatusBadge'),
    obscuraCdpInput: $('obscuraCdpInput'),
    obscuraTargetUrl: $('obscuraTargetUrl'),
    obscuraLaunchBtn: $('obscuraLaunchBtn'),
    obscuraOpenBtn: $('obscuraOpenBtn'),
    obscuraCloseBtn: $('obscuraCloseBtn'),
    obscuraOutput: $('obscuraOutput'),
    opsModal: $('opsModal'),
    opsTopBtn: $('opsTopBtn'),
    openOpsBtn: $('openOpsBtn'),
    taskForm: $('taskForm'),
    taskTitleInput: $('taskTitleInput'),
    taskAgentPicker: $('taskAgentPicker'),
    taskList: $('taskList'),
    coworkerForm: $('coworkerForm'),
    cwNameInput: $('cwNameInput'),
    cwRoleInput: $('cwRoleInput'),
    recordScreenBtn: $('recordScreenBtn'),
    captureShotBtn: $('captureShotBtn'),
    recStatusLabel: $('recStatusLabel'),
    shotPreviewImg: $('shotPreviewImg'),
    captureMetaLabel: $('captureMetaLabel'),
    healLogList: $('healLogList'),
    brainModal: $('brainModal'),
    brainForm: $('brainForm'),
    brainTitle: $('brainTitle'),
    brainCategory: $('brainCategory'),
    brainContent: $('brainContent'),
    brainTags: $('brainTags'),
    brainModalSearch: $('brainModalSearch'),
    vaultCountLabel: $('vaultCountLabel'),
    vaultList: $('vaultList'),
  };

  // Initialize 3D Core & Radar
  const core = new window.ArcCoreRenderer($('coreCanvas'), {
    onCoords: (az, el, flux) => {
      els.coreCoords.textContent = `AZ ${az.toFixed(1).padStart(5, '0')}° • EL ${el >= 0 ? '+' : ''}${el.toFixed(1)}°`;
      els.coreFlux.textContent = `${flux.toFixed(2)} GW`;
    },
    onCoreClick: () => {
      audio.pulse();
      toggleVoiceInput();
    },
  });

  new window.OrbitalRadar($('radarCanvas'), radarNodes, (node) => {
    audio.click();
    els.radarTargetCode.textContent = node.id;
    els.radarDetail.innerHTML = `
      <span class="radar-node-name">${node.name} &bull; ${node.region}</span>
      <span class="radar-node-meta tabular">${node.latency} &bull; Load ${node.load}</span>
    `;
    addLog(`Radar locked onto ${node.id} (${node.name}, ${node.lat}, ${node.lng}).`, 'accent');
  });

  function applyTheme(theme, persist = true) {
    const valid = ['lime', 'yellow', 'pink', 'redline'];
    const t = valid.includes(theme) ? theme : 'lime';
    document.documentElement.setAttribute('data-theme', t);
    document.querySelectorAll('.theme-dot').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeBtn === t);
    });
    if (persist) {
      config.theme = t;
      saveConfig();
    }
  }

  function isLocalEndpoint(url) {
    return /^https?:\/\/(localhost|127\.0\.0\.1|\d+\.\d+\.\d+\.\d+)(:\d+)?\b/i.test((url || '').trim());
  }

  function hasLiveBrain() {
    return Boolean(config.apiUrl && (config.apiKey || isLocalEndpoint(config.apiUrl)));
  }

  function applyConfigUI() {
    applyTheme(config.theme, false);
    document.body.classList.toggle('no-scanlines', !config.scanlines);
    els.optCallsign.value = config.callsign || 'Director';
    const effRate = Number(config.voiceRate || 0.98) === 1.05 ? 0.98 : Number(config.voiceRate || 0.98);
    els.optVoiceRate.value = effRate;
    els.voiceRateVal.textContent = effRate.toFixed(2);
    els.optScanlines.checked = config.scanlines !== false;
    els.optBootSkip.checked = Boolean(config.skipBoot);
    els.optApiUrl.value = config.apiUrl || '';
    els.optApiModel.value = config.apiModel || 'deepseek-v4.1-flash';
    els.optApiKey.value = config.apiKey || '';
    els.optDuplexWs.value = config.duplexWs || '';

    const active = hasLiveBrain();
    els.engineBadge.textContent = active ? (config.apiModel || 'LIVE BRAIN').toUpperCase().slice(0, 18) : 'LOCAL ENGINE';
    els.engineBadge.style.color = active ? 'var(--accent-soft)' : 'var(--ok)';
    updateActiveAgentUI();
  }

  function updateActiveAgentUI() {
    const ag = getActiveAgent();
    const lv = getLevel(ag.xp || 0);
    els.activeAgentTitle.textContent = ag.name;
    els.activeAgentModel.textContent = ag.model || 'COMMAND';
    els.activeAgentLevel.textContent = `LVL ${lv.lvl} • ${lv.label}`;
    els.corePersonaLabel.textContent = `${ag.name} • ${(ag.dept || 'COMMAND').toUpperCase()}`;
    els.cmdInput.placeholder = `Talk to ${ag.name}... (try: help, brain Title :: body, deploy friday, timer 30)`;
  }

  function setAIState(next) {
    aiState = next;
    els.aiStatePill.setAttribute('data-state', next);
    const labels = {
      idle: duplexActive ? 'DUPLEX LIVE' : 'STANDBY',
      listening: 'LISTENING',
      thinking: 'PROCESSING',
      speaking: 'SPEAKING',
      alert: 'LOCKDOWN',
    };
    els.aiStateLabel.textContent = labels[next] || next.toUpperCase();
    core.setState(next);
  }

  function addLog(msg, level = '') {
    const row = document.createElement('div');
    row.className = `log-entry ${level}`.trim();
    const ts = new Date().toTimeString().slice(0, 8);
    row.innerHTML = `<span class="log-time">${ts}</span><span class="log-msg"></span>`;
    row.querySelector('.log-msg').textContent = msg;
    els.logFeed.prepend(row);
    while (els.logFeed.children.length > 45) {
      els.logFeed.lastChild.remove();
    }
  }

  // Segmented Bars
  function buildSegBars() {
    document.querySelectorAll('.seg-bar').forEach((bar) => {
      bar.innerHTML = '';
      for (let i = 0; i < 20; i++) bar.appendChild(document.createElement('span'));
    });
  }

  function updateSegBar(name, pct) {
    const bar = document.querySelector(`.seg-bar[data-bar="${name}"]`);
    if (!bar) return;
    const count = Math.round((Math.max(0, Math.min(100, pct)) / 100) * 20);
    [...bar.children].forEach((seg, idx) => {
      seg.className = '';
      if (idx < count) seg.className = pct > 78 && idx >= 15 ? 'warn' : 'on';
    });
  }

  // Subsystems
  function renderSubsystems() {
    els.subsystemList.innerHTML = '';
    subsystems.forEach((sys) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'subsys-item';
      btn.dataset.active = String(sys.active);
      btn.innerHTML = `
        <div class="subsys-left">
          <span class="subsys-name">${sys.name}</span>
          <span class="subsys-desc">${sys.desc}</span>
        </div>
        <span class="toggle-track"><span class="toggle-thumb"></span></span>
      `;
      btn.addEventListener('click', () => {
        sys.active = !sys.active;
        btn.dataset.active = String(sys.active);
        audio.click();
        core.triggerPulse();
        addLog(`${sys.name} ${sys.active ? 'ONLINE' : 'STANDBY'}.`, sys.active ? 'accent' : 'warn');
        if (sys.id === 'defense' && !sys.active && lockdownActive) toggleLockdown(false);
      });
      els.subsystemList.appendChild(btn);
    });
  }

  // AI Team Studio Deck
  function renderAgents() {
    els.agentList.innerHTML = '';
    const activeId = getActiveAgent().id;
    agents.forEach((ag) => {
      const lv = getLevel(ag.xp || 0);
      const isAct = ag.id === activeId;
      const card = document.createElement('div');
      card.className = `agent-card ${isAct ? 'active-persona' : ''}`;
      const skillsHtml = (ag.skills || []).slice(0, 3).map((s) => `<span class="skill-chip">${escapeHtml(s)}</span>`).join('');
      const barWidth = ag.status === 'RUNNING' ? ag.progress : lv.pct;

      card.innerHTML = `
        <div class="agent-top">
          <span class="agent-name">${escapeHtml(ag.name)}</span>
          <span class="agent-status ${ag.status === 'RUNNING' ? 'running' : ''}">${ag.status === 'RUNNING' ? `${ag.progress}%` : `LVL ${lv.lvl}`}</span>
        </div>
        <div class="agent-meta-row">
          <span>${escapeHtml((ag.dept || 'OPS').toUpperCase())}</span>
          <span>${escapeHtml(ag.model || 'LOCAL')}</span>
        </div>
        <div class="agent-role">${escapeHtml(ag.role)}</div>
        <div class="agent-skills-row">${skillsHtml}</div>
        <div class="agent-bar"><div class="agent-bar-fill" style="width:${barWidth}%"></div></div>
        <div class="agent-actions-row">
          <button type="button" class="agent-act-btn ${isAct ? 'primary' : ''}" data-act="select">${isAct ? 'ACTIVE' : 'SWITCH'}</button>
          <button type="button" class="agent-act-btn" data-act="deploy">DEPLOY</button>
          <button type="button" class="agent-act-btn" data-act="edit">EDIT</button>
        </div>
      `;

      card.querySelector('[data-act="select"]').addEventListener('click', (e) => {
        e.stopPropagation();
        switchActiveAgent(ag.id);
      });
      card.querySelector('[data-act="deploy"]').addEventListener('click', (e) => {
        e.stopPropagation();
        deployAgent(ag.id);
      });
      card.querySelector('[data-act="edit"]').addEventListener('click', (e) => {
        e.stopPropagation();
        openAgentModal(ag.id);
      });
      els.agentList.appendChild(card);
    });
  }

  function switchActiveAgent(id) {
    const ag = agents.find((a) => a.id === id);
    if (!ag) return;
    config.activeAgentId = ag.id;
    saveConfig();
    updateActiveAgentUI();
    renderAgents();
    core.triggerPulse();
    audio.chime();
    addLog(`Active voice persona switched to ${ag.name} (${ag.dept}).`, 'accent');
    appendMessage('sys', `Persona switched to ${ag.name} [${ag.model}] • ${ag.role}`);
  }

  function openAgentModal(id = null) {
    const ag = id ? agents.find((a) => a.id === id) : null;
    els.agentModalTitle.textContent = ag ? `TUNE AGENT — ${ag.name}` : 'CREATE NEW AI AGENT';
    els.agId.value = ag ? ag.id : '';
    els.agName.value = ag ? ag.name : '';
    els.agDept.value = ag ? ag.dept || '' : 'Operations';
    els.agRole.value = ag ? ag.role : '';
    els.agModel.value = ag ? ag.model || 'SONNET-OPS' : 'SONNET-OPS';
    els.agPlexVoice.value = ag ? ag.plexVoice || 'NATM1' : 'NATM1';
    els.agPitch.value = ag ? ag.pitch || 1.0 : 1.0;
    els.agPitchVal.textContent = Number(els.agPitch.value).toFixed(2);
    els.agSkills.value = ag ? (ag.skills || []).join(', ') : '';
    els.agPrompt.value = ag ? ag.prompt || '' : '';
    els.deleteAgentBtn.hidden = !ag || agents.length <= 1;
    els.agentModal.hidden = false;
  }

  function deployAgent(idOrName) {
    const target = agents.find(
      (a) => a.id === idOrName.toLowerCase() || a.name.toLowerCase() === idOrName.toLowerCase()
    );
    if (!target) return null;
    if (target.status === 'RUNNING') return `${target.name} is already running a mission (${target.progress}%).`;

    target.status = 'RUNNING';
    target.progress = 10;
    renderAgents();
    core.triggerPulse();
    audio.execute();
    addLog(`Agent ${target.name} deployed: ${target.role}.`, 'accent');

    const iv = setInterval(() => {
      target.progress = Math.min(100, target.progress + Math.floor(14 + Math.random() * 18));
      renderAgents();
      if (target.progress >= 100) {
        clearInterval(iv);
        target.status = 'READY';
        target.progress = 0;
        awardXP(target, 35);
        addLog(`Agent ${target.name} mission complete (+35 XP).`, 'accent');
      }
    }, 600);

    return `${target.name} deployed (${target.role}). Live XP & progress tracking in AI Team Studio.`;
  }

  // Second Brain Vault + Quick Rail
  function searchBrain(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter((t) => t.length > 2);
    return brain
      .map((entry) => {
        const hay = `${entry.title} ${entry.category} ${entry.content} ${(entry.tags || []).join(' ')}`.toLowerCase();
        let score = 0;
        if (hay.includes(q)) score += 5;
        tokens.forEach((tok) => { if (hay.includes(tok)) score += 1; });
        return { entry, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.entry);
  }

  function renderNotesAndBrain() {
    els.brainCountTop.textContent = `${brain.length} MEM`;
    const filter = (els.brainQuickSearch.value || '').trim().toLowerCase();
    els.notesList.innerHTML = '';

    timers.forEach((t) => {
      const pill = document.createElement('div');
      pill.className = 'note-pill timer-pill';
      const rem = Math.max(0, Math.ceil((t.end - Date.now()) / 1000));
      pill.innerHTML = `
        <span class="tabular">⏱ ${escapeHtml(t.label)}: <strong>${formatDuration(rem)}</strong></span>
        <button type="button" class="note-pill-del" title="Cancel timer">&times;</button>
      `;
      pill.querySelector('.note-pill-del').addEventListener('click', () => {
        timers = timers.filter((x) => x.id !== t.id);
        renderNotesAndBrain();
      });
      els.notesList.appendChild(pill);
    });

    const filteredBrain = brain.filter((b) => {
      if (!filter) return true;
      return `${b.title} ${b.category} ${b.content} ${(b.tags || []).join(' ')}`.toLowerCase().includes(filter);
    });

    filteredBrain.slice(0, 5).forEach((entry) => {
      const item = document.createElement('div');
      item.className = 'brain-pill-item';
      item.innerHTML = `
        <div class="brain-pill-head">
          <span>${escapeHtml(entry.title)}</span>
          <span class="brain-pill-cat">${escapeHtml(entry.category)}</span>
        </div>
        <div class="brain-pill-snippet">${escapeHtml(entry.content)}</div>
      `;
      item.addEventListener('click', () => {
        els.brainModalSearch.value = entry.title;
        openBrainModal();
      });
      els.notesList.appendChild(item);
    });

    notes.forEach((n) => {
      if (filter && !n.text.toLowerCase().includes(filter)) return;
      const pill = document.createElement('div');
      pill.className = 'note-pill';
      pill.innerHTML = `<span></span><button type="button" class="note-pill-del" title="Delete note">&times;</button>`;
      pill.querySelector('span').textContent = n.text;
      pill.querySelector('.note-pill-del').addEventListener('click', () => {
        notes = notes.filter((x) => x.id !== n.id);
        saveNotes();
        renderNotesAndBrain();
      });
      els.notesList.appendChild(pill);
    });

    if (!els.notesList.children.length) {
      els.notesList.innerHTML = `<div class="empty-hint">No matches. Use <code>brain Title :: body</code> or open <strong>VAULT</strong>.</div>`;
    }
  }

  function openBrainModal() {
    els.brainModal.hidden = false;
    renderVaultList();
  }

  function renderVaultList() {
    const q = (els.brainModalSearch.value || '').trim().toLowerCase();
    const list = brain.filter((b) => !q || `${b.title} ${b.category} ${b.content} ${(b.tags || []).join(' ')}`.toLowerCase().includes(q));
    els.vaultCountLabel.textContent = `${list.length} ${list.length === 1 ? 'ENTRY' : 'ENTRIES'}`;
    els.vaultList.innerHTML = '';

    list.forEach((entry) => {
      const card = document.createElement('div');
      card.className = 'vault-entry';
      const tags = (entry.tags || []).map((t) => `<span class="skill-chip">#${escapeHtml(t)}</span>`).join('');
      card.innerHTML = `
        <div class="vault-entry-top">
          <span class="vault-entry-title">${escapeHtml(entry.title)}</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="brain-pill-cat">${escapeHtml(entry.category)}</span>
            <button type="button" class="note-pill-del" title="Delete entry">&times;</button>
          </div>
        </div>
        <div class="vault-entry-body">${escapeHtml(entry.content)}</div>
        <div class="agent-skills-row">${tags}</div>
      `;
      card.querySelector('.note-pill-del').addEventListener('click', () => {
        brain = brain.filter((x) => x.id !== entry.id);
        saveBrain();
        renderVaultList();
        renderNotesAndBrain();
        addLog(`Removed "${entry.title}" from Second Brain.`);
      });
      els.vaultList.appendChild(card);
    });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function formatDuration(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  // Transcript Messages + Typewriter Streaming + Optional Thought & Reason Trace
  function appendMessage(role, text, stream = false, customSender = null, thoughtSteps = null) {
    const wrap = document.createElement('div');
    wrap.className = `msg ${role}`;
    const meta = document.createElement('div');
    meta.className = 'msg-meta';
    const ts = new Date().toTimeString().slice(0, 8);
    const agName = customSender || getActiveAgent().name;
    meta.textContent = role === 'user' ? `${(config.callsign || 'ANTHONY').toUpperCase()} • ${ts}` : role === 'sys' ? `SYSTEM • ${ts}` : `${agName} • ${ts}`;

    const body = document.createElement('div');
    body.className = 'msg-body';
    wrap.appendChild(meta);
    if (role === 'ai' && Array.isArray(thoughtSteps) && thoughtSteps.length) {
      const det = document.createElement('details');
      det.className = 'thought-trace';
      det.innerHTML = `<summary>THOUGHT &amp; REASON (${thoughtSteps.length} steps)</summary><ol>${thoughtSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>`;
      wrap.appendChild(det);
    }
    wrap.appendChild(body);
    els.transcript.appendChild(wrap);
    els.transcript.scrollTop = els.transcript.scrollHeight;

    if (!stream) {
      body.textContent = text;
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let idx = 0;
      const chunk = Math.max(1, Math.ceil(text.length / 60));
      const iv = setInterval(() => {
        idx += chunk;
        body.textContent = text.slice(0, idx);
        els.transcript.scrollTop = els.transcript.scrollHeight;
        if (idx >= text.length) {
          clearInterval(iv);
          resolve();
        }
      }, 16);
    });
  }

  // Populate browser voices ranked by the Lane 4 premium scorer (natural
  // female en-US first), with an honest engine label in the Voice Hub.
  function populateBrowserVoices() {
    if (!('speechSynthesis' in window) || !els.browserVoiceSelect) return;
    const voices = window.speechSynthesis.getVoices() || [];
    const current = config.browserVoiceName || '';
    const V = window.VisionVoice;
    const ranked = V ? V.rankVoices(voices.filter((v) => v.lang.toLowerCase().startsWith('en')))
                     : voices.filter((v) => v.lang.toLowerCase().startsWith('en')).map((voice) => ({ voice, score: 0 }));
    els.browserVoiceSelect.innerHTML = `<option value="">Auto: best natural female voice</option>`;
    ranked.forEach(({ voice: v, score }) => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${V && V.isPremiumVoice(v) ? '★ ' : ''}${v.name} (${v.lang})`;
      if (v.name === current) opt.selected = true;
      els.browserVoiceSelect.appendChild(opt);
    });
    if (V && ranked.length) {
      const picked = V.pickVoice(voices, current);
      updateVoiceEngineLabel(V.decideEngine({
        elevenSeated: !!(voiceStatusCache && voiceStatusCache.elevenSeated),
        browserVoice: picked && picked.voice, hasBrowserTTS: true }).label);
    }
  }

  // NVIDIA PersonaPlex Hub Helpers
  function updatePersonaPlexCommands() {
    const ag = getActiveAgent();
    const voice = els.plexVoiceQuick?.value || ag.plexVoice || 'NATM1';
    const prompt = (ag.prompt || 'You are a wise and calm AI command assistant.').replace(/"/g, '\\"');
    if (els.plexLaunchCmd) {
      els.plexLaunchCmd.textContent = [
        'git clone https://github.com/NVIDIA/personaplex.git && cd personaplex',
        'pip install moshi/.',
        'export HF_TOKEN=<YOUR_HUGGINGFACE_TOKEN>',
        'SSL_DIR=$(mktemp -d); python -m moshi.server --ssl "$SSL_DIR"',
        '# Tip: add --cpu-offload if GPU VRAM is limited (requires pip install accelerate)',
      ].join('\n');
    }
    if (els.plexOfflineCmd) {
      els.plexOfflineCmd.textContent = [
        'HF_TOKEN=<YOUR_HUGGINGFACE_TOKEN> python -m moshi.offline \\',
        `  --voice-prompt "${voice}.pt" \\`,
        `  --text-prompt "${prompt}" \\`,
        '  --input-wav "input.wav" --output-wav "output.wav" --output-text "output.json"',
      ].join('\n');
    }
  }

  function openPersonaPlexModal() {
    populateBrowserVoices();
    const ag = getActiveAgent();
    els.plexServerUrl.value = config.plexServerUrl || 'https://localhost:8998';
    els.plexVoiceQuick.value = ag.plexVoice || 'NATM1';
    updatePersonaPlexCommands();
    els.plexModal.hidden = false;
  }

  // Lane 4 smooth-human speech: ElevenLabs (server key) sentence-by-sentence
  // with next-chunk prefetch, else premium browser neural voice. Both paths
  // are sentence-chunked with prosody pauses; barge-in stops either engine.
  let voiceStatusCache = null;
  let speakToken = 0;
  let currentAudio = null;
  function updateVoiceEngineLabel(label) {
    const el = document.getElementById('voiceEngineLabel');
    if (el && label) el.textContent = 'Voice engine: ' + label;
  }
  function stopSpeaking() {
    speakToken++;
    if (currentAudio) { try { currentAudio.pause(); } catch {} currentAudio = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (isSpeakingNow) { isSpeakingNow = false; lastSpokeEndAt = Date.now(); }
  }
  async function probeVoiceStatus() {
    if (voiceStatusCache && Date.now() - voiceStatusCache.at < 60000) return voiceStatusCache;
    try {
      const r = await fetch('/api/voice/status', { cache: 'no-store' });
      const d = await r.json();
      voiceStatusCache = { elevenSeated: !!(d.elevenlabs && d.elevenlabs.seated), at: Date.now() };
    } catch { voiceStatusCache = { elevenSeated: false, at: Date.now() }; }
    return voiceStatusCache;
  }
  async function speakElevenChunks(chunks, token, onStart) {
    const fetchChunk = async (c) => {
      const r = await fetch('/api/voice/tts', { method: 'POST',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: c.text }) });
      if (!r.ok) { const e = new Error('tts ' + r.status); e.status = r.status; throw e; }
      return r.blob();
    };
    let done = 0;
    let nextFetch = fetchChunk(chunks[0]);
    nextFetch.catch(() => {}); // handled at await below; avoid unhandled rejection
    try {
      for (let i = 0; i < chunks.length; i++) {
        const blob = await nextFetch;
        if (token !== speakToken) return done;
        nextFetch = i + 1 < chunks.length ? fetchChunk(chunks[i + 1]) : null;
        if (nextFetch) nextFetch.catch(() => {});
        const url = URL.createObjectURL(blob);
        await new Promise((resolve) => {
          const audio = new Audio(url);
          currentAudio = audio;
          audio.onplay = onStart;
          audio.onended = audio.onerror = () => { URL.revokeObjectURL(url); resolve(); };
          audio.play().catch(() => resolve());
        });
        currentAudio = null;
        done = i + 1;
        if (token !== speakToken) return done;
        if (chunks[i].pauseAfterMs) await new Promise((r) => setTimeout(r, chunks[i].pauseAfterMs));
      }
    } catch (e) { e.completed = done; throw e; }
    return done;
  }
  function speakBrowserChunks(chunks, token, baseRate, basePitch, onStart, onFinish) {
    const V = window.VisionVoice;
    if (!('speechSynthesis' in window)) {
      updateVoiceEngineLabel('No voice engine available in this browser');
      onFinish(); return;
    }
    const voices = window.speechSynthesis.getVoices() || [];
    const picked = V ? V.pickVoice(voices, config.browserVoiceName)
                     : (voices.find((v) => v.lang.startsWith('en')) ? { voice: voices.find((v) => v.lang.startsWith('en')) } : null);
    if (V) updateVoiceEngineLabel(V.decideEngine({ elevenSeated: false,
      browserVoice: picked && picked.voice, hasBrowserTTS: true }).label);
    let i = 0;
    const next = () => {
      if (token !== speakToken) return;
      if (i >= chunks.length) { onFinish(); return; }
      const c = chunks[i++];
      const utter = new SpeechSynthesisUtterance(c.text);
      const p = V ? V.prosodyFor(c.text, baseRate, basePitch) : { rate: baseRate, pitch: basePitch };
      utter.rate = p.rate; utter.pitch = p.pitch; utter.lang = 'en-US';
      if (picked && picked.voice) utter.voice = picked.voice;
      let advanced = false;
      const advance = () => { if (advanced) return; advanced = true;
        if (token === speakToken) setTimeout(next, c.pauseAfterMs || 0); };
      utter.onstart = onStart;
      utter.onend = advance;
      utter.onerror = advance;
      window.speechSynthesis.speak(utter);
    };
    next();
  }
  function speak(text, force = false) {
    if (!force && !voiceOutEnabled && !duplexActive) return;
    const V = window.VisionVoice;
    const chunks = V ? V.chunkSentences(text)
                     : [{ text: String(text || '').replace(/[`*_#•]/g, ' '), pauseAfterMs: 0 }];
    if (!chunks.length) return;
    stopSpeaking();
    const token = speakToken;
    const ag = getActiveAgent();
    const femaleLead = ['vision', 'selena', 'rumi'].includes(ag.id);
    const basePitch = femaleLead ? Math.max(Number(ag.pitch || 1.02), 1.0) : Number(ag.pitch || 1.0);
    // Stored old default 1.05 -> tuned 0.98; any other saved rate is Anthony's.
    const storedRate = Number(config.voiceRate || 0.98);
    const baseRate = storedRate === 1.05 ? 0.98 : storedRate;
    const onStart = () => { isSpeakingNow = true; if (!lockdownActive) setAIState('speaking'); };
    const onFinish = () => {
      if (token !== speakToken) return;
      isSpeakingNow = false; lastSpokeEndAt = Date.now();
      if (!lockdownActive && aiState === 'speaking') setAIState(duplexActive ? 'listening' : 'idle');
    };
    (async () => {
      const status = await probeVoiceStatus();
      if (token !== speakToken) return;
      if (status.elevenSeated) {
        try {
          await speakElevenChunks(chunks, token, onStart);
          updateVoiceEngineLabel('ElevenLabs natural voice (Aria-like female)');
          onFinish(); return;
        } catch (e) {
          if (token !== speakToken) return;
          voiceStatusCache = { elevenSeated: false, at: Date.now() }; // stop retrying a dead key every reply
          addLog('ElevenLabs voice unavailable - premium browser voice fallback. Check key/payment/credits.', 'warn');
          const rest = chunks.slice(e.completed || 0);
          if (rest.length) speakBrowserChunks(rest, token, baseRate, basePitch, onStart, onFinish);
          else onFinish();
          return;
        }
      }
      speakBrowserChunks(chunks, token, baseRate, basePitch, onStart, onFinish);
    })();
  }
  window.VisionSpeak = speak; // vision-merge greeting uses the same engine

  async function ensureMicStream() {
    if (micStreamReady) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Release track immediately after granting permission so Web Speech gets exclusive clean access
      stream.getTracks().forEach((t) => t.stop());
      micStreamReady = true;
      micPermissionDenied = false;
      return true;
    } catch (err) {
      micPermissionDenied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      if (micPermissionDenied) {
        addLog('Microphone permission blocked. Click the lock icon in your browser bar and allow Microphone.', 'warn');
        appendMessage('sys', 'Mic blocked by browser permissions. Allow Microphone for this page, then click "Live: ON" or the mic button.');
      }
      return false;
    }
  }

  function scheduleRecRestart(delayMs = 350) {
    if (restartTimer) clearTimeout(restartTimer);
    restartTimer = setTimeout(() => {
      if (!duplexActive || micPermissionDenied || recognizing) return;
      startListeningSafe();
    }, delayMs);
  }

  function startListeningSafe() {
    if (!recognition) recognition = initSpeechRec();
    if (!recognition || recognizing || micPermissionDenied) return;
    try {
      recognition.start();
    } catch (err) {
      // InvalidStateError happens if Chrome is still tearing down the previous session
      if (err && err.name === 'InvalidStateError') {
        scheduleRecRestart(500);
      }
    }
  }

  // Wake-word detector: always listening for "Hello Vision" / "Hello Visio" -> "Hello Anthony."
  function processHeardSpeech(transcript) {
    const clean = (transcript || '').trim();
    if (!clean) return;
    // Ignore speaker self-echo right after V.I.S.I.O.N. finishes speaking
    if (Date.now() - lastSpokeEndAt < 650 && !/^(hello|hey|hi)\s+(vision|visio)\b/i.test(clean)) return;

    const wake = window.VisionVoice ? window.VisionVoice.parseWake(clean)
      : { wake: /\b(hello|hey|hi|ok|okay)[,.\s]+(vision|visio)\b/i.test(clean),
          remainder: clean.replace(/\b(hello|hey|hi|ok|okay)[,.\s]+(vision|visio)\b[,.\s]*/i, '').trim() };
    if (wake.wake) {
      const now = Date.now();
      if (now - lastWakeAt < 1800) return;
      lastWakeAt = now;
      const remainder = wake.remainder;
      const ag = getActiveAgent();
      audio.chime();
      addLog('Wake word detected: "Hello Vision" / "Hello Visio".', 'accent');
      appendMessage('user', clean);
      if (remainder) {
        appendMessage('ai', 'Hello Anthony.', true, ag.name);
        speak('Hello Anthony.', true);
        setTimeout(() => handleCommand(remainder), 900);
      } else {
        appendMessage('ai', 'Hello Anthony.', true, ag.name);
        speak('Hello Anthony.', true);
      }
      return;
    }

    // Ignore stray echo while actively speaking unless wake word was used
    if (isSpeakingNow) return;
    handleCommand(clean);
  }

  // Always-On Full-Duplex Speech Recognition with Wake Word + Barge-In
  function initSpeechRec() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      recognizing = true;
      els.micBtn.classList.add('recording');
      if (duplexActive) {
        els.duplexToggleBtn.setAttribute('aria-pressed', 'true');
        els.duplexToggleBtn.textContent = 'Live: ON';
        els.duplexHudPill.hidden = false;
      }
      if (!lockdownActive && !isSpeakingNow) setAIState('listening');
    };
    rec.onspeechstart = () => {
      // Only interrupt speech when NOT likely self-echo after the very start
      if (isSpeakingNow && Date.now() - lastWakeAt > 1200) {
        stopSpeaking(); // stops ElevenLabs audio and browser TTS alike
        addLog('Barge-in detected: listening to Anthony.', 'warn');
      }
    };
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const text = res?.[0]?.transcript?.trim() || '';
        if (!text) continue;
        // Fast wake-word trigger even before finalization, or handle finalized phrase
        if (res.isFinal) {
          processHeardSpeech(text);
        } else if (/\b(hello|hey|hi)[,.\s]+(vision|visio)\b$/i.test(text) && Date.now() - lastWakeAt > 2500) {
          processHeardSpeech(text);
        }
      }
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        micPermissionDenied = true;
        addLog(`Mic permission denied (${e.error}). Allow Microphone in browser settings and click Live: ON.`, 'warn');
        return;
      }
      addLog(`Voice uplink notice: ${e.error} — reconnecting...`, 'warn');
      if (duplexActive) scheduleRecRestart(1500);
    };
    rec.onend = () => {
      recognizing = false;
      els.micBtn.classList.remove('recording');
      if (duplexActive && !micPermissionDenied) {
        // Always stay live — never disable Live Mode automatically
        scheduleRecRestart(320);
      } else if (!lockdownActive && aiState === 'listening') {
        setAIState('idle');
      }
    };
    return rec;
  }

  async function toggleVoiceInput() {
    if (!recognition) recognition = initSpeechRec();
    if (!recognition) {
      appendMessage('sys', 'Voice input is not supported in this browser. Open in Chrome or Edge.');
      return;
    }
    micPermissionDenied = false;
    const ok = await ensureMicStream();
    if (!ok) return;
    if (recognizing && !duplexActive) {
      recognition.stop();
    } else {
      duplexActive = true;
      setVoiceOut(true);
      els.duplexToggleBtn.setAttribute('aria-pressed', 'true');
      els.duplexToggleBtn.textContent = 'Live: ON';
      els.duplexHudPill.hidden = false;
      if (isSpeakingNow) stopSpeaking();
      startListeningSafe();
    }
  }

  async function toggleDuplexMode() {
    if (!recognition) recognition = initSpeechRec();
    if (!recognition) {
      appendMessage('sys', 'Full-Duplex voice mode requires browser Web Speech API support (Chrome/Edge/Safari).');
      return;
    }
    duplexActive = !duplexActive;
    els.duplexToggleBtn.setAttribute('aria-pressed', String(duplexActive));
    els.duplexToggleBtn.textContent = duplexActive ? 'Live: ON' : 'Live: OFF';
    els.duplexHudPill.hidden = !duplexActive;
    audio.chime();

    if (duplexActive) {
      micPermissionDenied = false;
      setVoiceOut(true);
      await ensureMicStream();
      addLog('ALWAYS-ON VOICE MODE ENGAGED (Wake words: "Hello Vision" / "Hello Visio").', 'accent');
      appendMessage('sys', `Live mode ON. Say "Hello Vision" or "Hello Visio" anytime—she will respond "Hello Anthony."`);
      startListeningSafe();
    } else {
      if (restartTimer) clearTimeout(restartTimer);
      addLog('Live mode paused by user.');
      if (recognizing) {
        try { recognition.stop(); } catch {}
      }
      if (!lockdownActive) setAIState('idle');
    }
  }

  function toggleLockdown(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !lockdownActive;
    lockdownActive = next;
    document.body.classList.toggle('lockdown', next);
    if (next) {
      preLockdownTheme = config.theme;
      applyTheme('redline', false);
      setAIState('alert');
      audio.alert();
      addLog('SECURITY LOCKDOWN ENGAGED.', 'danger');
      return 'Lockdown protocol engaged. Perimeter shields maximized and visual array shifted to REDLINE.';
    } else {
      applyTheme(preLockdownTheme || 'cyan', false);
      setAIState('idle');
      audio.chime();
      addLog('Lockdown disengaged. Returning to nominal status.', 'accent');
      return 'Lockdown lifted. Standard operating parameters restored.';
    }
  }

  function safeCalc(expr) {
    const clean = expr.replace(/[^0-9+\-*/().%\s]/g, '');
    if (!clean.trim()) return null;
    try {
      if (/^[0-9+\-*/().%\s]+$/.test(clean)) {
        const result = Function(`"use strict"; return (${clean});`)();
        if (typeof result === 'number' && Number.isFinite(result)) return result;
      }
    } catch {}
    return null;
  }

  async function checkLocalProxy() {
    if (!els.proxyHealthLabel) return;
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) throw new Error('offline');
      localProxyOnline = true;
      els.proxyHealthLabel.textContent = 'BRIDGE: ONLINE (CORS-FREE)';
      els.proxyHealthLabel.style.color = 'var(--accent)';
    } catch {
      localProxyOnline = false;
      els.proxyHealthLabel.textContent = 'BRIDGE: STATIC (RUN node server.js)';
      els.proxyHealthLabel.style.color = 'var(--text-dim)';
    }
  }

  async function checkObscuraStatus() {
    if (!els.obscuraStatusBadge) return;
    const cdpUrl = (els.obscuraCdpInput?.value || 'http://127.0.0.1:9222').trim();
    try {
      const res = await fetch(`/api/browser/status?cdpUrl=${encodeURIComponent(cdpUrl)}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.obscuraOnline && data.playwrightInstalled) {
        els.obscuraStatusBadge.textContent = 'LIVE (OBSCURA+PW)';
        els.obscuraStatusBadge.classList.add('ok');
      } else if (data.obscuraOnline) {
        els.obscuraStatusBadge.textContent = 'OBSCURA ON • NEED PW';
        els.obscuraStatusBadge.classList.remove('ok');
      } else {
        els.obscuraStatusBadge.textContent = data.playwrightInstalled ? 'PW READY • OBSCURA OFF' : 'SETUP NEEDED';
        els.obscuraStatusBadge.classList.remove('ok');
      }
    } catch {
      els.obscuraStatusBadge.textContent = 'RUN node server.js';
      els.obscuraStatusBadge.classList.remove('ok');
    }
  }

  async function runObscuraAction(action, targetUrl) {
    const cdpUrl = (els.obscuraCdpInput?.value || 'http://127.0.0.1:9222').trim();
    if (els.obscuraOutput) els.obscuraOutput.textContent = `Running ${action}...`;
    try {
      const res = await fetch('/api/browser/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, url: targetUrl, cdpUrl }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Browser engine unavailable');
      if (action === 'launch_obscura') {
        const msg = data.alreadyRunning ? 'Obscura is already running.' : 'Obscura launched on CDP port.';
        if (els.obscuraOutput) els.obscuraOutput.textContent = `✓ ${msg}`;
        addLog(msg, 'accent');
        checkObscuraStatus();
        return msg;
      }
      const summary = `Obscura + Playwright loaded "${data.title || data.url}" (${data.url}).\n${(data.text || '').slice(0, 500)}`;
      if (els.obscuraOutput) els.obscuraOutput.textContent = `✓ Loaded: ${data.title || data.url}`;
      addLog(`Obscura opened ${data.url}`, 'accent');
      checkObscuraStatus();
      return summary;
    } catch (err) {
      const msg = `Browser engine error: ${err.message}`;
      if (els.obscuraOutput) els.obscuraOutput.textContent = `✗ ${err.message}`;
      addLog(msg, 'warn');
      return `${msg}\nRun: obscura serve --port 9222  and  npm install playwright`;
    }
  }

  // Self-Heal, Learn, Task Ops, Co-Worker Builder, Screen Recorder & Issue Screenshots
  function recordHealLesson(errorMsg, reason, fixApplied) {
    const entry = {
      id: `heal-${Date.now()}`,
      ts: new Date().toTimeString().slice(0, 8),
      error: errorMsg,
      reason,
      fix: fixApplied,
    };
    healLogs.unshift(entry);
    if (healLogs.length > 30) healLogs.length = 30;
    saveHealLogs();

    // Learn into Second Brain Vault so future replies recall the fix
    brain.unshift({
      id: `mem-heal-${Date.now()}`,
      title: `Self-Heal Lesson: ${errorMsg.slice(0, 48)}`,
      category: 'SOP',
      content: `Error: ${errorMsg}\nReason: ${reason}\nFix applied: ${fixApplied}`,
      tags: ['self-heal', 'lesson', 'error-fix'],
      createdAt: Date.now(),
    });
    saveBrain();
    renderNotesAndBrain();
    renderHealLogs();
    addLog(`Self-heal lesson saved to Second Brain: ${fixApplied.slice(0, 60)}`, 'accent');
    return entry;
  }

  function buildCoworker(name, role) {
    const cleanName = (name || '').trim().toUpperCase();
    const cleanRole = (role || 'Autonomous specialist').trim();
    if (!cleanName) return null;
    const id = `cw-${Date.now()}`;
    const bot = {
      id,
      name: cleanName,
      dept: 'Co-Workers',
      role: cleanRole,
      model: config.apiModel || 'eriktonon/deepseek-v4.1-flash-1017:latest',
      plexVoice: 'NATF1',
      pitch: 1.0,
      skills: cleanRole.split(/[,/&]+/).map((s) => s.trim()).filter(Boolean).slice(0, 3),
      prompt: `You are ${cleanName}, a co-worker bot built by V.I.S.I.O.N. for Anthony. Role: ${cleanRole}. Show concise reasoning, verify outputs, and learn from errors.`,
      xp: 10,
      status: 'READY',
      progress: 0,
    };
    agents.push(bot);
    saveAgents();
    renderAgents();
    renderTaskAgentPicker();
    addLog(`Built new co-worker bot: ${cleanName} (${cleanRole}).`, 'accent');
    return bot;
  }

  function openOpsModal() {
    renderTaskAgentPicker();
    renderTaskList();
    renderHealLogs();
    els.opsModal.hidden = false;
  }

  function renderTaskAgentPicker() {
    if (!els.taskAgentPicker) return;
    els.taskAgentPicker.innerHTML = '';
    agents.forEach((ag) => {
      const selected = selectedTaskAgentIds.includes(ag.id);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `conn-cat-btn ${selected ? 'active' : ''}`;
      chip.textContent = selected ? `✓ ${ag.name}` : `+ ${ag.name}`;
      chip.addEventListener('click', () => {
        if (selectedTaskAgentIds.includes(ag.id)) {
          if (selectedTaskAgentIds.length > 1) selectedTaskAgentIds = selectedTaskAgentIds.filter((i) => i !== ag.id);
        } else {
          selectedTaskAgentIds.push(ag.id);
        }
        renderTaskAgentPicker();
      });
      els.taskAgentPicker.appendChild(chip);
    });
  }

  function renderTaskList() {
    if (!els.taskList) return;
    els.taskList.innerHTML = '';
    if (!tasks.length) {
      els.taskList.innerHTML = '<div class="settings-note">No tasks queued yet. Add a task above and assign one or more bots.</div>';
      return;
    }
    tasks.forEach((t) => {
      const row = document.createElement('div');
      row.className = `task-row ${t.status === 'HEALED' ? 'healed' : t.status === 'ERROR' ? 'error' : ''}`;
      const botNames = (t.agentIds || []).map((id) => agents.find((a) => a.id === id)?.name || id.toUpperCase()).join(', ');
      row.innerHTML = `
        <div class="task-head">
          <span class="task-title">${escapeHtml(t.title)}</span>
          <span class="conn-badge ${t.status === 'DONE' || t.status === 'HEALED' ? 'ok' : ''}">${escapeHtml(t.status)}</span>
        </div>
        <div class="conn-desc">Assigned: ${escapeHtml(botNames)}</div>
        ${Array.isArray(t.thoughts) && t.thoughts.length ? `<details class="thought-trace"><summary>THOUGHT &amp; REASON (${t.thoughts.length})</summary><ol>${t.thoughts.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol></details>` : ''}
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">
          <button type="button" class="mini-btn" data-task-heal="${escapeHtml(t.id)}">SIMULATE ERR &amp; HEAL</button>
          <button type="button" class="mini-btn" data-task-del="${escapeHtml(t.id)}">REMOVE</button>
        </div>
      `;
      row.querySelector('[data-task-heal]')?.addEventListener('click', () => runSelfHealOnTask(t.id));
      row.querySelector('[data-task-del]')?.addEventListener('click', () => {
        tasks = tasks.filter((x) => x.id !== t.id);
        saveTasks();
        renderTaskList();
      });
      els.taskList.appendChild(row);
    });
  }

  function createAndRunTask(title, agentIds = null) {
    const assigned = (agentIds && agentIds.length ? agentIds : [...selectedTaskAgentIds]).slice(0, 6);
    const botNames = assigned.map((id) => agents.find((a) => a.id === id)?.name || id.toUpperCase());
    const task = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      agentIds: assigned,
      status: 'DONE',
      thoughts: [
        `Goal: "${title.trim()}"`,
        `Assigned co-workers: ${botNames.join(', ')}`,
        `Checked Second Brain Vault for prior error lessons (${searchBrain(title).length} hit(s)).`,
        `Executed task plan locally (simulated workflow; live external APIs run when bridged).`,
      ],
      createdAt: Date.now(),
    };
    tasks.unshift(task);
    saveTasks();
    renderTaskList();
    assigned.forEach((id) => {
      const a = agents.find((x) => x.id === id);
      if (a) awardXP(a, 15);
    });
    addLog(`Task started with ${botNames.join(', ')}: ${task.title}`, 'accent');
    return task;
  }

  async function runSelfHealOnTask(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.status = 'ERROR';
    const errMsg = `Check failed on "${task.title}" (simulated transient fault).`;
    const reason = 'Detected unexpected response state; checking prior Second Brain lessons and retrying with safe fallback.';
    const fix = 'Captured diagnostic state, retried workflow with fallback route, and stored lesson in Second Brain Vault.';
    task.thoughts = [
      ...(task.thoughts || []),
      `ERROR: ${errMsg}`,
      `REASON: ${reason}`,
      `FIX APPLIED: ${fix}`,
    ];
    task.status = 'HEALED';
    saveTasks();
    renderTaskList();
    recordHealLesson(errMsg, reason, fix);
    appendMessage(
      'ai',
      `Self-healed task "${task.title}". Captured error, applied fallback fix, and saved the lesson to your Second Brain Vault.`,
      true,
      getActiveAgent().name,
      task.thoughts
    );
  }

  function renderHealLogs() {
    if (!els.healLogList) return;
    els.healLogList.innerHTML = '';
    if (!healLogs.length) {
      els.healLogList.innerHTML = '<div class="settings-note">No self-heal events yet. Errors and learned fixes appear here automatically.</div>';
      return;
    }
    healLogs.slice(0, 12).forEach((h) => {
      const row = document.createElement('div');
      row.className = 'task-row healed';
      row.innerHTML = `
        <div class="task-head"><span class="task-title">${escapeHtml(h.error)}</span><span class="conn-badge ok">${escapeHtml(h.ts)}</span></div>
        <div class="conn-desc"><strong>Reason:</strong> ${escapeHtml(h.reason)}</div>
        <div class="conn-desc"><strong>Fix learned:</strong> ${escapeHtml(h.fix)}</div>
      `;
      els.healLogList.appendChild(row);
    });
  }

  async function toggleScreenRecording() {
    if (screenRecorder && screenRecorder.state === 'recording') {
      screenRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || typeof MediaRecorder === 'undefined') {
      if (els.recStatusLabel) els.recStatusLabel.textContent = 'Screen recording is not supported in this browser.';
      return;
    }
    try {
      screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      recordedChunks = [];
      screenRecorder = new MediaRecorder(screenStream, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
      screenRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
      };
      screenRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `vision-screen-${Date.now()}.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        if (screenStream) screenStream.getTracks().forEach((tr) => tr.stop());
        screenStream = null;
        if (els.recordScreenBtn) els.recordScreenBtn.textContent = 'RECORD SCREEN';
        if (els.recStatusLabel) els.recStatusLabel.textContent = `Saved recording (${(blob.size / 1024).toFixed(1)} KB .webm).`;
        addLog('Screen recording saved to Downloads (.webm).', 'accent');
      };
      screenRecorder.start();
      if (els.recordScreenBtn) els.recordScreenBtn.innerHTML = '<span class="rec-dot"></span>STOP &amp; SAVE';
      if (els.recStatusLabel) els.recStatusLabel.textContent = 'Recording screen live... Click STOP & SAVE when done.';
      addLog('Screen recording started.', 'warn');
    } catch (err) {
      if (els.recStatusLabel) els.recStatusLabel.textContent = `Recording cancelled/denied: ${err.message}`;
    }
  }

  async function captureIssueScreenshot(issueNote = 'Manual issue capture') {
    if (els.captureMetaLabel) els.captureMetaLabel.textContent = 'Capturing screenshot...';
    // Try Obscura + Playwright screenshot via local bridge first
    try {
      const cdpUrl = (els.obscuraCdpInput?.value || 'http://127.0.0.1:9222').trim();
      const res = await fetch('/api/browser/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'screenshot', cdpUrl }),
      });
      const data = await res.json();
      if (data.ok && data.screenshotDataUrl) {
        if (els.shotPreviewImg) { els.shotPreviewImg.src = data.screenshotDataUrl; els.shotPreviewImg.hidden = false; }
        if (els.captureMetaLabel) els.captureMetaLabel.textContent = `Obscura shot: ${data.title || data.url} (${new Date().toTimeString().slice(0, 8)})`;
        recordHealLesson(issueNote, 'Captured browser viewport via Obscura + Playwright for inspection.', 'Review preview and retry task with updated selector/URL.');
        return data.screenshotDataUrl;
      }
    } catch {}

    // Fallback: real browser screen frame capture via getDisplayMedia + canvas
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      if (els.captureMetaLabel) els.captureMetaLabel.textContent = 'Screenshot unavailable (no Obscura or screen capture API).';
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      stream.getTracks().forEach((tr) => tr.stop());
      const dataUrl = canvas.toDataURL('image/png');
      if (els.shotPreviewImg) { els.shotPreviewImg.src = dataUrl; els.shotPreviewImg.hidden = false; }
      if (els.captureMetaLabel) els.captureMetaLabel.textContent = `Screen shot saved (${canvas.width}x${canvas.height}) at ${new Date().toTimeString().slice(0, 8)}.`;
      addLog('Captured issue screenshot from screen.', 'accent');
      return dataUrl;
    } catch (err) {
      if (els.captureMetaLabel) els.captureMetaLabel.textContent = `Screenshot cancelled: ${err.message}`;
      return null;
    }
  }

  function openConnectorsModal() {
    renderConnectorsCats();
    renderConnectorsGrid();
    els.connectorsModal.hidden = false;
    checkLocalProxy();
    checkObscuraStatus();
    checkHfStatus();
    checkBridgeStatus();
  }


  async function checkHfStatus() {
    const badge = $('hfStatusBadge'); if (!badge) return;
    try {
      const r = await fetch('/api/hf/status'); const d = await r.json();
      badge.textContent = d.seated ? 'HF SEATED' : (d.hubReachable ? 'HUB LIVE / TOKEN NOT SEATED' : 'HF OFFLINE');
      badge.className = 'conn-badge ' + (d.seated ? 'ok' : '');
    } catch { badge.textContent = 'BRIDGE OFFLINE'; }
  }
  function hfOut(text) { const el = $('hfOutput'); if (el) el.textContent = text; }
  async function hfSearch() {
    hfOut('Searching Hugging Face hub...');
    try {
      const type = $('hfType')?.value || 'models', q = $('hfQuery')?.value || '';
      const r = await fetch(`/api/hf/search?type=${encodeURIComponent(type)}&q=${encodeURIComponent(q)}&limit=8`);
      const d = await r.json();
      hfOut(d.ok ? d.results.map(x => `${x.id}  downloads=${x.downloads ?? '-'} likes=${x.likes ?? '-'}`).join('\n') || 'No results.' : `HF error: ${d.error}`);
    } catch (e) { hfOut(`HF search failed: ${e.message}`); }
  }
  async function hfAsk() {
    hfOut('Asking HF router (explicit lane, not default brain)...');
    try {
      const r = await fetch('/api/hf/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: $('hfModel')?.value || '', prompt: $('hfPrompt')?.value || '' }) });
      const d = await r.json();
      hfOut(d.ok ? `[${d.engine} ${d.model}] ${d.content}` : `HF: ${d.error}`);
    } catch (e) { hfOut(`HF ask failed: ${e.message}`); }
  }
  async function freeTool(kind) {
    hfOut(`Running ${kind} (keyless)...`);
    try {
      const url = kind === 'weather' ? '/api/tools/weather' : '/api/tools/dex?q=SOL';
      const r = await fetch(url); const d = await r.json();
      hfOut(d.ok ? JSON.stringify(kind === 'weather' ? d.current : d.pairs.slice(0,5), null, 1) : `${kind}: ${d.error}`);
    } catch (e) { hfOut(`${kind} failed: ${e.message}`); }
  }

// BRIDGE-1 big-three panel
  async function checkBridgeStatus() {
    const badge = $('bridgeStatusBadge'); if (!badge) return;
    try {
      const r = await fetch('/api/bridge/bigthree?action=status'); const d = await r.json();
      const live = d.peers ? Object.values(d.peers).filter((p) => p.reachable).length : 0;
      badge.textContent = d.seated ? `SEATED / ${live}/3 PEERS LIVE` : 'NOT SEATED - BRIDGE_TOKEN ENV';
      badge.className = 'conn-badge ' + (live ? 'ok' : '');
      const el = $('bridgeOutput');
      if (el && d.peers) el.textContent = Object.entries(d.peers).map(([k, p]) => `${k}: ${p.reachable === null ? 'not seated' : p.reachable ? 'live' : 'unreachable'}`).join('  ');
    } catch { badge.textContent = 'BRIDGE OFFLINE'; }
  }
  async function bridgeSend() {
    const el = $('bridgeOutput'); const text = ($('bridgeText')?.value || '').trim();
    if (!text) { if (el) el.textContent = 'Type a task/message first.'; return; }
    try {
      const r = await fetch('/api/bridge/bigthree', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: $('bridgeTarget')?.value || 'asi', action: $('bridgeKind')?.value || 'task', title: text.slice(0, 80), body: text }) });
      const d = await r.json();
      if (el) el.textContent = d.ok ? `${d.sentTo} ack: ${d.peer?.ack || 'received'}` : `Not sent: ${d.error || ('HTTP ' + r.status)}`;
    } catch (e) { if (el) el.textContent = `Not sent: ${e.message}`; }
    checkBridgeStatus();
  }

  function renderConnectorsCats() {
    const cats = ['ALL', ...new Set(connectorCatalog.map((c) => c.cat))];
    els.connCatPills.innerHTML = '';
    cats.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `conn-cat-btn ${activeConnCat === cat ? 'active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeConnCat = cat;
        renderConnectorsCats();
        renderConnectorsGrid();
      });
      els.connCatPills.appendChild(btn);
    });
  }

  function renderConnectorsGrid() {
    const q = (els.connSearch?.value || '').trim().toLowerCase();
    const filtered = connectorCatalog.filter((c) => {
      const catOk = activeConnCat === 'ALL' || c.cat === activeConnCat;
      const qOk = !q || `${c.name} ${c.cat} ${c.desc}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
    const readyCount = connectorCatalog.filter((c) => c.local || (connectorLinks[c.id] || '').trim()).length;
    els.connStatsLabel.textContent = `${readyCount} READY / LINKED • ${connectorCatalog.length} TOTAL`;
    els.connGrid.innerHTML = '';

    filtered.forEach((c) => {
      const savedUrl = (connectorLinks[c.id] || '').trim();
      const linked = Boolean(c.local || savedUrl);
      const card = document.createElement('div');
      card.className = `conn-item ${linked ? 'linked' : ''}`;
      card.innerHTML = `
        <div class="conn-top">
          <span class="conn-name">${escapeHtml(c.name)}</span>
          <span class="conn-badge ${linked ? 'ok' : ''}">${c.local ? 'LOCAL' : savedUrl ? 'LINKED' : 'UNLINKED'}</span>
        </div>
        <div class="conn-desc">${escapeHtml(c.desc)}</div>
        <input type="url" class="conn-url-input" placeholder="${c.local ? 'Built-in / active locally' : 'Webhook or API bridge URL...'}" value="${escapeHtml(savedUrl)}" />
      `;
      const input = card.querySelector('.conn-url-input');
      input.addEventListener('change', (e) => {
        connectorLinks[c.id] = e.target.value.trim();
        saveConnectors();
        renderConnectorsGrid();
        addLog(`Connector ${c.name} ${connectorLinks[c.id] ? 'linked' : 'cleared'}.`, 'accent');
      });
      els.connGrid.appendChild(card);
    });
  }

  async function callLiveApi(prompt, contextHits) {
    const ag = getActiveAgent();
    const brainBlock = contextHits.length
      ? `\n\nRelevant Second Brain Vault Context:\n${contextHits.map((b) => `- [${b.category}] ${b.title}: ${b.content}`).join('\n')}`
      : '';
    const payload = {
      model: config.apiModel || 'eriktonon/deepseek-v4.1-flash-1017:latest',
      messages: [
        {
          role: 'system',
          content: `${ag.prompt || defaultAgents[0].prompt}\nAddress the user as ${config.callsign || 'Director'}.${brainBlock}`,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.65,
    };

    let res;
    if (localProxyOnline) {
      res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUrl: config.apiUrl, payload, apiKey: config.apiKey }),
      });
    } else {
      const headers = { 'Content-Type': 'application/json' };
      if (config.apiKey) headers.Authorization = `Bearer ${config.apiKey}`;
      res = await fetch(config.apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || 'No response payload received.';
  }

  function runLocalEngine(raw, contextHits) {
    const text = raw.trim();
    const low = text.toLowerCase();
    const name = config.callsign || 'Director';
    const ag = getActiveAgent();

    if (/^(help|commands|\?)/.test(low)) {
      return [
        `Command OS v2 directives, ${name}:`,
        `• status / diagnostics — Inspect core & subsystem integrity`,
        `• scan network — Sweep orbital relay nodes`,
        `• agents / deploy <name> — Manage & deploy AI Team members`,
        `• brain <Title> :: <content> — Save memory into Second Brain Vault`,
        `• note <text> — Pin a quick note to the left rail`,
        `• timer <seconds> — Start a live tactical countdown`,
        `• calc <expr> — Evaluate quick math`,
        `• theme <cyan|amber|emerald|redline> — Switch holographic theme`,
        `• duplex / lockdown / stand down — Voice & security controls`,
        `• voice on|off / sound on|off / clear — Audio & console controls`,
      ].join('\n');
    }

    if (low === 'clear' || low === 'cls') {
      els.transcript.innerHTML = '';
      addLog('Transcript buffer cleared.', 'accent');
      return null;
    }

    if (low === 'duplex') {
      toggleDuplexMode();
      return null;
    }

    if (low.includes('diagnostic') || low === 'status') {
      const onCount = subsystems.filter((s) => s.active).length;
      addLog('Full core diagnostic completed — all nominal.', 'accent');
      return `Diagnostic complete, ${name}.\n• Active Persona: ${ag.name} [${ag.model}] LVL ${getLevel(ag.xp).lvl}\n• Second Brain Vault: ${brain.length} stored memories\n• Sub-Systems Online: ${onCount}/${subsystems.length}\n• Reactor Flux: ${els.coreFlux.textContent} • Power: ${els.valPower.textContent}\n(Hardware metrics & radar nodes are simulated locally.)`;
    }

    if (low.includes('scan')) {
      addLog('Orbital grid scan executed across 6 relays.', 'accent');
      return `Orbital grid sweep finished. No hostile signatures detected.\n${radarNodes.map((n) => `• ${n.id} (${n.name}) — ${n.region} | ${n.latency} | ${n.status}`).join('\n')}`;
    }

    if (low.startsWith('theme ')) {
      const target = low.replace('theme ', '').trim();
      if (['lime', 'yellow', 'pink', 'redline'].includes(target)) {
        applyTheme(target);
        return `Highlighter array shifted to ${target.toUpperCase()}, ${name}.`;
      }
      return `Unknown theme "${target}". Choose: lime, yellow, pink, or redline.`;
    }

    if (low === 'lockdown' || low === 'alert' || low === 'red alert') return toggleLockdown();
    if (low === 'stand down' || low === 'unlock' || low === 'disengage') return toggleLockdown(false);

    if (low === 'agents') {
      return `AI Team Roster:\n${agents.map((a) => `• ${a.name} (${a.dept}) — LVL ${getLevel(a.xp).lvl} | ${a.model}`).join('\n')}\nClick SWITCH on any card to talk to that persona, or + AGENT to create your own.`;
    }

    if (low.startsWith('deploy ')) {
      const who = low.replace('deploy ', '').trim();
      return deployAgent(who) || `Agent "${who}" not found. Check the AI Team Studio on the right.`;
    }

    if (low.startsWith('brain ')) {
      const payload = text.slice(6).trim();
      const parts = payload.split('::');
      if (parts.length < 2) {
        return `Format: brain <Title> :: <memory content>`;
      }
      const entry = {
        id: `mem-${Date.now()}`,
        title: parts[0].trim(),
        category: 'NOTE',
        content: parts.slice(1).join('::').trim(),
        tags: ['quick-add'],
        createdAt: Date.now(),
      };
      brain.unshift(entry);
      saveBrain();
      renderNotesAndBrain();
      addLog(`Stored in Second Brain: "${entry.title}".`, 'accent');
      return `Saved to Second Brain Vault: "${entry.title}". All agents can now reference it.`;
    }

    if (low.startsWith('timer ')) {
      const sec = parseInt(low.replace('timer ', '').trim(), 10);
      if (Number.isNaN(sec) || sec <= 0 || sec > 86400) return `Specify seconds (1–86400), e.g., "timer 45".`;
      timers.push({ id: Date.now() + Math.random(), label: `${sec}s Timer`, end: Date.now() + sec * 1000 });
      renderNotesAndBrain();
      addLog(`Tactical timer started: ${sec}s.`, 'accent');
      return `Timer engaged for ${formatDuration(sec)}, ${name}.`;
    }

    if (low.startsWith('note ')) {
      const body = text.slice(5).trim();
      if (!body) return `Provide note content, e.g., "note review launch checklist".`;
      notes.unshift({ id: Date.now(), text: body });
      saveNotes();
      renderNotesAndBrain();
      addLog('Note pinned to memory rail.', 'accent');
      return `Pinned note: "${body}".`;
    }

    if (low.startsWith('calc ')) {
      const expr = text.slice(5).trim();
      const val = safeCalc(expr);
      if (val === null) return `Could not evaluate "${expr}".`;
      return `${expr} = ${Number(val.toPrecision(10))}`;
    }

    if (low === 'voice on') { setVoiceOut(true); return `Voice synthesis online, ${name}.`; }
    if (low === 'voice off') { setVoiceOut(false); return `Voice synthesis muted.`; }
    if (low === 'sound on') { audio.setEnabled(true); els.soundToggleBtn.setAttribute('aria-pressed', 'true'); return `Acoustic UI foley enabled.`; }
    if (low === 'sound off') { audio.setEnabled(false); els.soundToggleBtn.setAttribute('aria-pressed', 'false'); return `Acoustic UI foley muted.`; }

    if (contextHits.length) {
      const refs = contextHits.map((b) => `• [${b.category}] ${b.title}: ${b.content}`).join('\n');
      return `[${ag.name} • ${ag.dept}] I found matching context in your Second Brain Vault:\n${refs}\n\nConnect an optional live API endpoint in Settings to synthesize full AI answers from your vault.`;
    }

    if (/\b(hello|hey|hi|ok|okay)[,.\s]+(vision|visio)\b/i.test(low)) {
      return 'Hello Anthony.';
    }

    if (/(hello|hey|hi|good (morning|afternoon|evening)|visio)/i.test(low)) {
      return `Hello Anthony. ${ag.name} (${ag.dept}) is online and listening.`;
    }

    return `[${ag.name} • ${ag.dept}] Logged: "${text}". Type "help" for built-in OS commands, save knowledge via "brain Title :: body", or connect an optional live API key in Settings for open-ended reasoning.`;
  }

  async function handleCommand(raw) {
    const clean = raw.trim();
    if (!clean) return;
    audio.execute();
    appendMessage('user', clean);
    els.cmdInput.value = '';
    setAIState(lockdownActive ? 'alert' : 'thinking');

    const ag = getActiveAgent();
    const contextHits = searchBrain(clean);
    let reply = null;
    const thoughtSteps = [
      `Heard/received: "${clean}"`,
      `Active agent: ${ag.name} (${ag.dept}) • Vault matches: ${contextHits.length}`,
    ];
    const isLocalCmd = /^(help|commands|\?|clear|cls|duplex|status|diagnostics?|scan|theme |lockdown|stand down|unlock|agents|deploy |brain |timer |note |calc |voice |sound )/i.test(clean);
    const browseMatch = clean.match(/^(?:browse|open browser|obscura|open site|go to)\s+(https?:\/\/\S+|[a-z0-9.-]+\.[a-z]{2,}\S*)/i);
    const openScreenMatch = clean.match(/^open\s+(ops|tasks?|connectors?|hub|brain|vault|settings?|plex|personaplex|palette|agents?)\b/i);
    const closeScreenMatch = clean.match(/^close\s+(all|screens?|modal|browser|obscura|ops|connectors?|brain|settings?|plex|palette)\b/i);
    const cwMatch = clean.match(/^(?:build|create|add)\s+(?:co-?worker|bot|agent)\s+([a-z0-9 _-]{2,24}?)\s+(?:as|for|role)\s+(.+)$/i);
    const taskMatch = clean.match(/^(?:run\s+)?task\s+(.+)$/i);

    try {
      if (openScreenMatch) {
        const target = openScreenMatch[1].toLowerCase();
        closeModals();
        if (target.startsWith('ops') || target.startsWith('task')) openOpsModal();
        else if (target.startsWith('conn') || target === 'hub') openConnectorsModal();
        else if (target.startsWith('brain') || target === 'vault') openBrainModal();
        else if (target.startsWith('set')) els.settingsModal.hidden = false;
        else if (target.startsWith('plex') || target.startsWith('persona')) openPersonaPlexModal();
        else if (target === 'palette') openPalette();
        else if (target.startsWith('agent')) openAgentModal(null);
        thoughtSteps.push(`Action: Opened "${target}" screen.`);
        reply = `Opened ${target.toUpperCase()} screen, Anthony.`;
      } else if (closeScreenMatch) {
        const target = closeScreenMatch[1].toLowerCase();
        if (target === 'browser' || target === 'obscura') {
          thoughtSteps.push('Action: Requested Obscura browser close via local bridge.');
          reply = await runObscuraAction('close_obscura', '');
        } else {
          closeModals();
          thoughtSteps.push(`Action: Closed modal screen(s) (${target}).`);
          reply = 'Closed active screen(s), Anthony.';
        }
      } else if (cwMatch) {
        const bot = buildCoworker(cwMatch[1], cwMatch[2]);
        thoughtSteps.push(`Action: Built new co-worker bot "${bot.name}" with role "${bot.role}".`);
        thoughtSteps.push('Persisted to AI Team Studio & Task Ops picker.');
        reply = bot ? `Built co-worker bot ${bot.name} (${bot.role}). Ready to assign to any task.` : 'Provide a bot name and role.';
      } else if (taskMatch) {
        const t = createAndRunTask(taskMatch[1]);
        thoughtSteps.push(...t.thoughts);
        reply = `Task "${t.title}" executed with ${t.agentIds.length} assigned agent(s). Open Task Ops to inspect or run self-heal.`;
      } else if (/^record\s+screen\b/i.test(clean)) {
        thoughtSteps.push('Action: Starting live MediaRecorder screen capture.');
        toggleScreenRecording();
        reply = 'Starting screen recording, Anthony. Pick the screen or window you want to capture.';
      } else if (/^stop\s+recording\b/i.test(clean)) {
        thoughtSteps.push('Action: Stopping screen recording and saving .webm file.');
        if (screenRecorder && screenRecorder.state === 'recording') screenRecorder.stop();
        reply = 'Stopping screen recording and downloading the .webm video.';
      } else if (/^(?:take\s+)?screenshot\b/i.test(clean)) {
        thoughtSteps.push('Action: Capturing issue screenshot (Obscura CDP first, screen frame fallback).');
        const shot = await captureIssueScreenshot(`Voice/chat screenshot: ${clean}`);
        reply = shot ? 'Captured issue screenshot. Open Task Ops to inspect the preview.' : 'Screenshot cancelled or unavailable.';
      } else if (/^self[- ]heal\b/i.test(clean)) {
        if (tasks.length) {
          await runSelfHealOnTask(tasks[0].id);
          return;
        }
        const t = createAndRunTask('System health self-check');
        await runSelfHealOnTask(t.id);
        return;
      } else if (browseMatch) {
        const rawUrl = browseMatch[1];
        const target = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
        thoughtSteps.push(`Action: Driving Obscura + Playwright to open ${target}.`);
        reply = await runObscuraAction('extract', target);
      } else if (!isLocalCmd && hasLiveBrain()) {
        thoughtSteps.push(`Routing to live model: ${config.apiModel || 'eriktonon/deepseek-v4.1-flash-1017:latest'}.`);
        reply = await callLiveApi(clean, contextHits);
      } else {
        thoughtSteps.push('Executed locally via built-in V.I.S.I.O.N. engine.');
        await new Promise((r) => setTimeout(r, 220));
        reply = runLocalEngine(clean, contextHits);
      }
    } catch (err) {
      addLog(`Live API error: ${err.message}`, 'warn');
      thoughtSteps.push(`ERROR: ${err.message}`);
      thoughtSteps.push('SELF-HEAL: Falling back to local engine and saving error lesson to Second Brain.');
      recordHealLesson(err.message, 'Live brain endpoint returned an error or was unreachable.', 'Fell back to local command engine; verify API key, URL, or run node server.js.');
      reply = `Live API failed (${err.message}). Self-healed with local engine:\n\n${runLocalEngine(clean, contextHits)}`;
    }

    if (reply) {
      awardXP(ag, 10);
      await appendMessage('ai', reply, true, ag.name, thoughtSteps);
      speak(reply);
    }
    if (!lockdownActive && aiState !== 'speaking') {
      setAIState(duplexActive ? 'listening' : 'idle');
    }
  }

  function setVoiceOut(enabled) {
    voiceOutEnabled = enabled;
    els.voiceOutToggle.setAttribute('aria-pressed', String(enabled));
    els.voiceOutToggle.textContent = `VOICE: ${enabled ? 'ON' : 'OFF'}`;
  }

  // Command Palette
  function getPaletteCommands() {
    const base = [
      { label: 'Toggle Live Full-Duplex Voice Mode', cmd: 'duplex', tag: 'VOICE' },
      { label: 'Open Task Ops, Co-Workers & Self-Heal', action: openOpsModal, tag: 'OPS' },
      { label: 'Record Screen (.webm)', action: toggleScreenRecording, tag: 'REC' },
      { label: 'Capture Issue Screenshot', action: () => captureIssueScreenshot('Palette capture'), tag: 'SHOT' },
      { label: 'Open Connectors Hub', action: openConnectorsModal, tag: 'LINKS' },
      { label: 'Open Second Brain Vault', action: openBrainModal, tag: 'BRAIN' },
      { label: 'Create New AI Agent', action: () => openAgentModal(null), tag: 'AGENT' },
      { label: 'Run Full Diagnostics', cmd: 'diagnostics', tag: 'SYS' },
      { label: 'Scan Global Network Grid', cmd: 'scan network', tag: 'NET' },
      { label: 'Switch Theme: Acid Lime', cmd: 'theme lime', tag: 'UI' },
      { label: 'Switch Theme: Solar Yellow', cmd: 'theme yellow', tag: 'UI' },
      { label: 'Switch Theme: Hyper Pink', cmd: 'theme pink', tag: 'UI' },
      { label: 'Switch Theme: Redline Alert', cmd: 'theme redline', tag: 'UI' },
      { label: 'Toggle Lockdown Protocol', cmd: 'lockdown', tag: 'SEC' },
      { label: 'Start 30s Tactical Timer', cmd: 'timer 30', tag: 'UTIL' },
      { label: 'Show Available Commands', cmd: 'help', tag: 'HELP' },
      { label: 'Clear Command Transcript', cmd: 'clear', tag: 'UI' },
    ];
    agents.forEach((a) => {
      base.push({ label: `Switch Persona → ${a.name} (${a.dept})`, action: () => switchActiveAgent(a.id), tag: 'PERSONA' });
    });
    return base;
  }

  function openPalette() {
    els.paletteModal.hidden = false;
    els.paletteInput.value = '';
    renderPalette('');
    setTimeout(() => els.paletteInput.focus(), 20);
  }

  function closeModals() {
    els.paletteModal.hidden = true;
    els.settingsModal.hidden = true;
    els.agentModal.hidden = true;
    els.brainModal.hidden = true;
    if (els.plexModal) els.plexModal.hidden = true;
    if (els.connectorsModal) els.connectorsModal.hidden = true;
    if (els.opsModal) els.opsModal.hidden = true;
  }

  function renderPalette(query) {
    const q = query.trim().toLowerCase();
    const list = getPaletteCommands().filter((c) => `${c.label} ${c.cmd || ''} ${c.tag}`.toLowerCase().includes(q));
    els.paletteList.innerHTML = '';
    list.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-item';
      btn.innerHTML = `<span>${escapeHtml(item.label)}</span><span class="cmd-tag">${escapeHtml(item.tag)}</span>`;
      btn.addEventListener('click', () => {
        closeModals();
        if (item.action) item.action();
        else handleCommand(item.cmd);
      });
      els.paletteList.appendChild(btn);
    });
  }

  // Boot Sequence
  function runBootSequence() {
    if (config.skipBoot) {
      els.bootOverlay.classList.add('hidden');
      onBootComplete();
      return;
    }
    const stages = [
      { p: 18, t: 'INITIALIZING OPTICAL KERNEL...', l: '[OK] Loaded volumetric HUD shaders & reticle grid' },
      { p: 42, t: 'CALIBRATING ARC NEURAL CORE...', l: '[OK] 68-node Fibonacci lattice synchronized' },
      { p: 68, t: 'MOUNTING SECOND BRAIN VAULT...', l: `[OK] ${brain.length} knowledge memories indexed locally` },
      { p: 88, t: 'BOOTING AI TEAM STUDIO...', l: `[OK] ${agents.length} customizable agents ready` },
      { p: 100, t: 'ALL SYSTEMS NOMINAL', l: '[READY] Full-Duplex voice bridge armed.' },
    ];
    let idx = 0;
    let dismissed = false;
    const finish = () => {
      if (dismissed) return;
      dismissed = true;
      els.bootOverlay.classList.add('hidden');
      onBootComplete();
    };
    els.bootSkipBtn.addEventListener('click', finish);
    const keySkip = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        window.removeEventListener('keydown', keySkip);
        finish();
      }
    };
    window.addEventListener('keydown', keySkip);
    const step = () => {
      if (dismissed) return;
      if (idx >= stages.length) { setTimeout(finish, 320); return; }
      const s = stages[idx++];
      els.bootProgressFill.style.width = `${s.p}%`;
      els.bootStage.textContent = s.t;
      const line = document.createElement('div');
      line.textContent = s.l;
      els.bootLog.appendChild(line);
      setTimeout(step, 340);
    };
    step();
  }

  function onBootComplete() {
    addLog('Command OS 13.0 online.', 'accent');
    addLog(`Loaded ${agents.length} agents & ${brain.length} Second Brain memories.`);
    setVoiceOut(true);
    els.duplexToggleBtn.setAttribute('aria-pressed', 'true');
    els.duplexToggleBtn.textContent = 'Live: ON';
    els.duplexHudPill.hidden = false;

    const ag = getActiveAgent();
    const who = config.callsign || 'Anthony';
    appendMessage(
      'ai',
      `Good ${getDayPeriod()}, ${who}. ${ag.name} is online with always-on voice and wake-word listening armed. Say "Hello Vision" or "Hello Visio" anytime—I will respond "Hello Anthony."`,
      true,
      ag.name
    );

    // Attempt to start always-on mic immediately; retry on first click if browser requires a gesture
    const armAlwaysOnMic = async () => {
      if (!duplexActive || recognizing || micPermissionDenied) return;
      const ok = await ensureMicStream();
      if (ok) startListeningSafe();
    };
    armAlwaysOnMic();
    const gestureUnlock = () => {
      if (duplexActive && !recognizing && !micPermissionDenied) armAlwaysOnMic();
      window.removeEventListener('pointerdown', gestureUnlock);
      window.removeEventListener('keydown', gestureUnlock);
    };
    window.addEventListener('pointerdown', gestureUnlock, { once: true });
    window.addEventListener('keydown', gestureUnlock, { once: true });
  }

  function getDayPeriod() {
    const h = new Date().getHours();
    return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  }

  // Telemetry & Clock Loops
  function startLoops() {
    setInterval(() => {
      els.clockDisplay.textContent = new Date().toTimeString().slice(0, 8);
      const upSec = Math.floor((Date.now() - startTime) / 1000);
      els.uptimeDisplay.textContent = `${String(Math.floor(upSec / 3600)).padStart(2, '0')}:${String(Math.floor((upSec % 3600) / 60)).padStart(2, '0')}:${String(upSec % 60).padStart(2, '0')}`;

      let changed = false;
      for (let i = timers.length - 1; i >= 0; i--) {
        if (Date.now() >= timers[i].end) {
          const done = timers.splice(i, 1)[0];
          changed = true;
          audio.timerDone();
          addLog(`Timer complete: ${done.label}.`, 'warn');
          appendMessage('sys', `⏱ Timer complete: ${done.label}`);
          speak(`Timer complete, ${config.callsign || 'Director'}.`);
        }
      }
      if (changed || timers.length) renderNotesAndBrain();
    }, 1000);

    setInterval(() => {
      const activeFactor = aiState === 'thinking' ? 28 : aiState === 'alert' ? 35 : aiState === 'speaking' ? 18 : aiState === 'listening' ? 12 : 0;
      const neural = Math.min(98, Math.max(12, 24 + activeFactor + (Math.random() - 0.45) * 14));
      const memory = Math.min(94, Math.max(26, 42 + activeFactor * 0.4 + (Math.random() - 0.5) * 5));
      const uplink = Math.round(760 + activeFactor * 8 + (Math.random() - 0.5) * 160);
      const temp = (37.2 + neural * 0.14).toFixed(1);
      const latency = Math.max(6, Math.round(10 + (Math.random() - 0.5) * 5));
      const power = (99.4 - Math.sin(Date.now() / 60000) * 0.25).toFixed(1);

      els.valNeural.textContent = `${neural.toFixed(1)}%`;
      els.valMemory.textContent = `${memory.toFixed(1)}%`;
      els.valUplink.textContent = `${uplink} Mb/s`;
      els.valTemp.textContent = `${temp}°C`;
      els.valLatency.textContent = `${latency} ms`;
      els.valPower.textContent = `${power}%`;

      updateSegBar('neural', neural);
      updateSegBar('memory', memory);
      updateSegBar('uplink', (uplink / 1200) * 100);

      sparkNeuralData.push(neural); sparkNeuralData.shift();
      sparkMemoryData.push(memory); sparkMemoryData.shift();
      window.drawSparkline(els.sparkNeural, sparkNeuralData);
      window.drawSparkline(els.sparkMemory, sparkMemoryData);
    }, 950);
  }

  // Wire Events
  function bindEvents() {
    els.cmdForm.addEventListener('submit', (e) => { e.preventDefault(); handleCommand(els.cmdInput.value); });
    els.micBtn.addEventListener('click', () => { audio.click(); toggleVoiceInput(); });
    els.duplexToggleBtn.addEventListener('click', toggleDuplexMode);
    els.voiceOutToggle.addEventListener('click', () => { audio.click(); setVoiceOut(!voiceOutEnabled); });
    els.clearConsoleBtn.addEventListener('click', () => { audio.click(); els.transcript.innerHTML = ''; addLog('Transcript cleared.'); });
    els.soundToggleBtn.addEventListener('click', () => {
      const on = audio.toggle();
      els.soundToggleBtn.setAttribute('aria-pressed', String(on));
      addLog(`UI Audio Foley ${on ? 'enabled' : 'muted'}.`);
    });

    document.querySelectorAll('.theme-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.click();
        lockdownActive = false;
        document.body.classList.remove('lockdown');
        applyTheme(btn.dataset.themeBtn);
        addLog(`Theme set to ${btn.dataset.themeBtn.toUpperCase()}.`, 'accent');
      });
    });

    document.querySelectorAll('[data-quick]').forEach((btn) => {
      btn.addEventListener('click', () => handleCommand(btn.dataset.quick));
    });

    // Agent Studio
    els.newAgentBtn.addEventListener('click', () => { audio.click(); openAgentModal(null); });
    els.editActiveAgentBtn.addEventListener('click', () => { audio.click(); openAgentModal(getActiveAgent().id); });
    els.agPitch.addEventListener('input', (e) => { els.agPitchVal.textContent = Number(e.target.value).toFixed(2); });

    els.agentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = els.agId.value.trim();
      const skills = els.agSkills.value.split(',').map((s) => s.trim()).filter(Boolean);
      const data = {
        name: els.agName.value.trim().toUpperCase(),
        dept: els.agDept.value.trim() || 'Operations',
        role: els.agRole.value.trim(),
        model: els.agModel.value,
        plexVoice: els.agPlexVoice.value || 'NATM1',
        pitch: Number(els.agPitch.value) || 1.0,
        skills,
        prompt: els.agPrompt.value.trim(),
      };
      if (id) {
        const existing = agents.find((a) => a.id === id);
        if (existing) Object.assign(existing, data);
        addLog(`Updated agent ${data.name}.`, 'accent');
      } else {
        const newId = `ag-${Date.now()}`;
        agents.push({ id: newId, ...data, xp: 0, status: 'READY', progress: 0 });
        config.activeAgentId = newId;
        saveConfig();
        addLog(`Created new agent ${data.name} (${data.dept}).`, 'accent');
      }
      saveAgents();
      renderAgents();
      updateActiveAgentUI();
      closeModals();
      audio.chime();
    });

    els.deleteAgentBtn.addEventListener('click', () => {
      const id = els.agId.value;
      if (!id || agents.length <= 1) return;
      agents = agents.filter((a) => a.id !== id);
      if (config.activeAgentId === id) { config.activeAgentId = agents[0].id; saveConfig(); }
      saveAgents();
      renderAgents();
      updateActiveAgentUI();
      closeModals();
      addLog('Agent removed from studio.', 'warn');
    });

    // Second Brain Vault
    els.openBrainBtn.addEventListener('click', () => { audio.click(); openBrainModal(); });
    els.brainOpenTopBtn.addEventListener('click', () => { audio.click(); openBrainModal(); });
    els.brainQuickSearch.addEventListener('input', renderNotesAndBrain);
    els.brainModalSearch.addEventListener('input', renderVaultList);

    els.brainForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entry = {
        id: `mem-${Date.now()}`,
        title: els.brainTitle.value.trim(),
        category: els.brainCategory.value,
        content: els.brainContent.value.trim(),
        tags: els.brainTags.value.split(',').map((t) => t.trim()).filter(Boolean),
        createdAt: Date.now(),
      };
      brain.unshift(entry);
      saveBrain();
      els.brainTitle.value = '';
      els.brainContent.value = '';
      els.brainTags.value = '';
      renderVaultList();
      renderNotesAndBrain();
      audio.chime();
      addLog(`Stored "${entry.title}" in Second Brain Vault.`, 'accent');
    });

    // Palette & Settings
    els.paletteBtn.addEventListener('click', openPalette);
    els.paletteInput.addEventListener('input', (e) => renderPalette(e.target.value));
    els.settingsBtn.addEventListener('click', () => { audio.click(); els.settingsModal.hidden = false; });
    els.optVoiceRate.addEventListener('input', (e) => { els.voiceRateVal.textContent = Number(e.target.value).toFixed(2); });

    els.testApiBtn.addEventListener('click', async () => {
      const url = els.optApiUrl.value.trim();
      const model = els.optApiModel.value.trim() || 'eriktonon/deepseek-v4.1-flash-1017:latest';
      const key = els.optApiKey.value.trim();
      if (!url) {
        els.apiTestStatus.style.color = 'var(--warn)';
        els.apiTestStatus.textContent = 'Enter a Chat Completions URL first.';
        return;
      }
      els.apiTestStatus.style.color = 'var(--accent-soft)';
      els.apiTestStatus.textContent = `Pinging ${model}...`;
      try {
        const testPayload = {
          model,
          messages: [{ role: 'user', content: 'Reply with: LINK OK' }],
          max_tokens: 16,
        };
        let res;
        if (localProxyOnline) {
          res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetUrl: url, payload: testPayload, apiKey: key }),
          });
        } else {
          const headers = { 'Content-Type': 'application/json' };
          if (key) headers.Authorization = `Bearer ${key}`;
          res = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(testPayload),
          });
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content?.trim() || 'OK';
        els.apiTestStatus.style.color = 'var(--ok)';
        els.apiTestStatus.textContent = `✓ CONNECTED: ${text}`;
        addLog(`Live brain link verified (${model}).`, 'accent');
      } catch (err) {
        els.apiTestStatus.style.color = 'var(--danger)';
        els.apiTestStatus.textContent = `✗ FAILED: ${err.message} (check API key, URL, or CORS)`;
        addLog(`Live brain test failed: ${err.message}`, 'warn');
      }
    });

    els.saveSettingsBtn.addEventListener('click', () => {
      config.callsign = els.optCallsign.value.trim() || 'Director';
      config.voiceRate = Number(els.optVoiceRate.value) || 1.05;
      config.scanlines = els.optScanlines.checked;
      config.skipBoot = els.optBootSkip.checked;
      config.apiUrl = els.optApiUrl.value.trim();
      config.apiModel = els.optApiModel.value.trim() || 'gpt-4o-mini';
      config.apiKey = els.optApiKey.value.trim();
      config.duplexWs = els.optDuplexWs.value.trim();
      saveConfig();
      applyConfigUI();
      closeModals();
      audio.chime();
      addLog('System configuration saved.', 'accent');
    });

    els.resetSettingsBtn.addEventListener('click', () => {
      config = { ...defaultConfig };
      saveConfig();
      applyConfigUI();
      addLog('Settings reset to defaults.', 'warn');
    });

    // PersonaPlex + Free Voice AI Hub
    els.openPersonaPlexBtn.addEventListener('click', () => { audio.click(); openPersonaPlexModal(); });
    els.browserVoiceSelect.addEventListener('change', (e) => {
      config.browserVoiceName = e.target.value;
      saveConfig();
      addLog(`Free browser voice set to ${e.target.value || 'Auto-Select'}.`, 'accent');
    });
    els.testVoiceBtn.addEventListener('click', () => {
      const ag = getActiveAgent();
      speak(`Systems online. This is ${ag.name}, standing by for your orders.`, true);
    });
    els.plexStartDuplexBtn.addEventListener('click', () => {
      closeModals();
      if (!duplexActive) toggleDuplexMode();
    });
    els.plexVoiceOutBtn.addEventListener('click', () => {
      audio.click();
      setVoiceOut(!voiceOutEnabled);
    });
    els.plexServerUrl.addEventListener('change', (e) => {
      config.plexServerUrl = e.target.value.trim() || 'https://localhost:8998';
      saveConfig();
    });
    els.plexVoiceQuick.addEventListener('change', (e) => {
      const ag = getActiveAgent();
      ag.plexVoice = e.target.value;
      saveAgents();
      updatePersonaPlexCommands();
      addLog(`${ag.name} PersonaPlex voice set to ${e.target.value}.`, 'accent');
    });
    els.openPlexServerBtn.addEventListener('click', () => {
      const url = (els.plexServerUrl.value || config.plexServerUrl || 'https://localhost:8998').trim();
      window.open(url, '_blank', 'noopener,noreferrer');
    });
    document.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = $(btn.dataset.copyTarget);
        if (!el) return;
        navigator.clipboard?.writeText(el.textContent).then(() => {
          const orig = btn.textContent;
          btn.textContent = 'COPIED';
          setTimeout(() => { btn.textContent = orig; }, 1200);
        }).catch(() => {});
      });
    });

    // AI Brain One-Click Presets
    els.presetOllamaBtn.addEventListener('click', () => {
      els.optApiUrl.value = 'http://localhost:11434/v1/chat/completions';
      els.optApiModel.value = 'deepseek-v4.1-flash';
      els.optApiKey.value = '';
      audio.click();
    });
    els.presetAbliteratedBtn.addEventListener('click', () => {
      els.optApiUrl.value = 'my-uncensored';
      els.optApiModel.value = 'eriktonon/deepseek-v4.1-flash-1017:latest';
      els.optApiKey.value = '';
      audio.click();
    });
    els.presetDeepSeekApiBtn.addEventListener('click', () => {
      els.optApiUrl.value = 'https://api.deepseek.com/chat/completions';
      els.optApiModel.value = 'deepseek-flash';
      audio.click();
    });
    els.presetLmStudioBtn.addEventListener('click', () => {
      els.optApiUrl.value = 'http://localhost:1234/v1/chat/completions';
      els.optApiModel.value = 'deepseek-v4.1-flash';
      els.optApiKey.value = '';
      audio.click();
    });

    // Task Ops, Co-Workers, Self-Heal & Screen Capture
    els.opsTopBtn?.addEventListener('click', () => { audio.click(); openOpsModal(); });
    els.openOpsBtn?.addEventListener('click', () => { audio.click(); openOpsModal(); });
    els.taskForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = els.taskTitleInput.value.trim();
      if (!title) return;
      createAndRunTask(title);
      els.taskTitleInput.value = '';
      audio.chime();
    });
    els.coworkerForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const bot = buildCoworker(els.cwNameInput.value, els.cwRoleInput.value);
      if (bot) {
        els.cwNameInput.value = '';
        els.cwRoleInput.value = '';
        audio.chime();
      }
    });
    els.recordScreenBtn?.addEventListener('click', () => { audio.click(); toggleScreenRecording(); });
    els.captureShotBtn?.addEventListener('click', () => { audio.click(); captureIssueScreenshot('Manual Task Ops capture'); });

    // Command Lanes & Connectors Hub
    els.connectorsTopBtn?.addEventListener('click', () => { audio.click(); openConnectorsModal(); });
    els.openConnectorsBtn?.addEventListener('click', () => { audio.click(); openConnectorsModal(); });
    els.settingsOpenConnectorsBtn?.addEventListener('click', () => { audio.click(); closeModals(); openConnectorsModal(); });
    els.connSearch?.addEventListener('input', renderConnectorsGrid);
    $('hfSearchBtn')?.addEventListener('click', () => { audio.click(); hfSearch(); });


    $('hfAskBtn')?.addEventListener('click', () => { audio.click(); hfAsk(); });
    $('bridgeSendBtn')?.addEventListener('click', () => { audio.click(); bridgeSend(); });
    $('bridgeStatusBtn')?.addEventListener('click', () => { audio.click(); checkBridgeStatus(); });
    $('toolWeatherBtn')?.addEventListener('click', () => { audio.click(); freeTool('weather'); });
    $('toolDexBtn')?.addEventListener('click', () => { audio.click(); freeTool('dex'); });
    els.obscuraLaunchBtn?.addEventListener('click', () => { audio.click(); runObscuraAction('launch_obscura', ''); });
    els.obscuraCloseBtn?.addEventListener('click', async () => {
      audio.click();
      const out = await runObscuraAction('close_obscura', '');
      appendMessage('ai', out, true, getActiveAgent().name, ['Action: Terminated managed Obscura browser process via local bridge.']);
    });
    els.obscuraOpenBtn?.addEventListener('click', async () => {
      audio.click();
      const url = (els.obscuraTargetUrl?.value || 'https://example.com').trim();
      const out = await runObscuraAction('extract', url);
      appendMessage('ai', out, true, getActiveAgent().name, [`Action: Opened ${url} in Obscura + Playwright.`]);
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeModals));
    [els.paletteModal, els.settingsModal, els.agentModal, els.brainModal, els.plexModal, els.connectorsModal, els.opsModal].filter(Boolean).forEach((m) => {
      m.addEventListener('click', (e) => { if (e.target === m) closeModals(); });
    });

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
      else if (e.key === 'Escape') closeModals();
    });
  }

  // Boot
  buildSegBars();
  renderSubsystems();
  renderAgents();
  renderNotesAndBrain();
  applyConfigUI();
  bindEvents();
  if ('speechSynthesis' in window) {
    populateBrowserVoices();
    window.speechSynthesis.onvoiceschanged = populateBrowserVoices;
  }
  startLoops();
  checkLocalProxy();
  runBootSequence();
})();
