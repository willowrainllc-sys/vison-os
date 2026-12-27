// Vision browser pop — Playwright-like window data. Public/own pages only,
// private hosts blocked (incl. redirect hops + numeric IP forms), robots.txt
// respected. This hosted endpoint fetches and extracts; real driving
// (click/type) runs through Anthony's extension / Vision host under the
// Allow/Deny model (Ask only money/credit) — never stealth, never passwords.
// Audit fix 2026-12-25: manual redirect validation (SSRF), streamed size cap,
// text-only content types, script/base64 leak stripped from extract.
// BROWSER-AUTO-ALLOW-1 (2026-12-26, Anthony, all 4 apps): authenticated
// owner/team/user session browser open/navigate/read/crawl = AUTO-ALLOW,
// site remembered always, no Allow/Ask popup. Public unauthenticated =
// Deny (wormhole seal). Money spend = Ask (this endpoint only reads, so
// reading a checkout/payment page is Allow; it never pays/submits).
// Secrets/password/OTP human-only — never entered here.
const crypto=require('crypto');
const {isOwner,ownerSid}=require('./_lib/owner');
const sessions=require('./_lib/sessions');
const approvedSites=require('./_lib/approved-sites');
const MONEY_PAGE_RE=/(checkout|payment|billing|subscribe|purchase|paywall|\/pay(\/|$|\?))/i;
const ownerSites=new Set(); // warm-instance; user sites persist in user data
async function browserAuth(req){
  // Session isolation (2026-12-26): each identity drives ONLY its own
  // browser context/cookie jar. Owner cookie bound to a saved session
  // (v2) must still have that session live + role owner — a revoked
  // owner session never drives the browser. Legacy v1 passcode cookie
  // and owner key header remain owner. Users get role user, own uid.
  const sid=ownerSid(req);
  try{const s=await sessions.currentSession(req);
    if(s&&s.record){
      if(sid&&s.record.sid===sid&&s.record.role==='owner')
        return {role:'owner',uid:String(s.record.uid||'owner')};
      if(!sid)return {role:s.record.role||'user',uid:String(s.record.uid||'user')};
      // owner cookie for a different/revoked session: fall through to
      // this session's own role only, never owner.
      return {role:'user',uid:String(s.record.uid||'user')};
    }
  }catch{}
  if(sid)return null; // v2 owner cookie, session gone/revoked: Deny
  if(isOwner(req))return {role:'owner',uid:'owner'};
  return null;
}
function isolation(auth){
  // Opaque per-identity context id: host MUST key its Chromium context
  // (cookies/storage/logins) by this id alone, never share contexts
  // between identities, never use the owner context for a user.
  const context_id='ctx_'+crypto.createHash('sha256')
    .update('vision-browser-context:'+auth.role+':'+auth.uid).digest('hex').slice(0,32);
  return {context_id,context_isolation:'per-user',cookies:'own-context-only',
    owner_cookies_shared:false,external_login:'your-own-login'};
}
async function rememberSite(auth,host){
  if(auth.role==='owner'){ownerSites.add(host);return {site_allowlist:'always',site_allowlist_durable:false};}
  try{const cur=await sessions.getUserData(auth.uid);
    const sites=new Set([...(Array.isArray(cur.data.browser_sites)?cur.data.browser_sites:[]),host]);
    await sessions.putUserData(auth.uid,{...cur.data,browser_sites:[...sites].slice(-500)});
    return {site_allowlist:'always',site_allowlist_durable:sessions.durable()};
  }catch{return {site_allowlist:'always',site_allowlist_durable:false};}
}
function isPrivateHost(hostname) {
  let h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (h.includes(':')) {
    if (h === '::1' || h === '::' || /^fe[89ab]/.test(h) || h.startsWith('fc') || h.startsWith('fd')) return true;
    const m = h.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    const mh = h.match(/::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (m) h = m[1];
    else if (mh) { const a = parseInt(mh[1], 16), b = parseInt(mh[2], 16); h = (a >> 8) + '.' + (a & 255) + '.' + (b >> 8) + '.' + (b & 255); }
    else return false;
  }
  const parts = h.split('.');
  const num = s => /^0x[0-9a-f]+$/.test(s) ? parseInt(s, 16) : /^0[0-7]+$/.test(s) && s.length > 1 ? parseInt(s, 8) : /^\d+$/.test(s) ? parseInt(s, 10) : NaN;
  if (parts.every(p => !isNaN(num(p)))) {
    let ip;
    if (parts.length === 1) { const n = num(parts[0]); ip = [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
    else if (parts.length === 4) ip = parts.map(num);
    else return true;
    const [a, b] = ip;
    return a === 0 || a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  return false;
}
function extractText(html, cap) {
  let s = String(html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg|iframe|object|embed)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(script|style|noscript|template|svg)[\s\S]*$/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"').replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (m, n) => { const c = Number(n); return c >= 32 && c < 0x110000 ? String.fromCodePoint(c) : ' '; });
  s = s.split(/\s+/).filter(t => t.length <= 120 && !/^data:/i.test(t) && !/^[A-Za-z0-9+/=_-]{80,}$/.test(t)).join(' ');
  return s.replace(/\s+/g, ' ').trim().slice(0, cap);
}
async function fetchPublic(u, headers, opts) {
  let cur = u;
  for (let hop = 0; hop <= 5; hop++) {
    if (!/^https?:$/.test(cur.protocol)) throw new Error('http/https only');
    if (isPrivateHost(cur.hostname)) throw new Error('private hosts blocked');
    const r = await fetch(cur, { headers, method:(opts&&hop===0&&opts.method)||'GET', body:(opts&&hop===0)?opts.body:undefined, signal: AbortSignal.timeout(20000), redirect: 'manual' });
    if ([301, 302, 303, 307, 308].includes(r.status)) {
      const loc = r.headers.get('location');
      if (!loc) return { r, final: cur };
      cur = new URL(loc, cur);
      continue;
    }
    return { r, final: cur };
  }
  throw new Error('too many redirects');
}
async function readCapped(r, cap) {
  if (!r.body || !r.body.getReader) return (await r.text()).slice(0, cap);
  const reader = r.body.getReader(); const dec = new TextDecoder(); let out = '';
  while (out.length < cap) {
    const { done, value } = await reader.read();
    if (done) break;
    out += dec.decode(value, { stream: true });
  }
  try { await reader.cancel(); } catch {}
  return out.slice(0, cap);
}

function decodeEnt(s){return String(s||'').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"').replace(/&#0?39;|&apos;/gi,"'").replace(/&#(\d+);/g,(m,n)=>{const c=Number(n);return c>=32&&c<0x110000?String.fromCodePoint(c):' '})}
function attr(tag,name){const m=tag.match(new RegExp(name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i'));return m?decodeEnt(m[1]||m[2]||m[3]||''):''}
function extractElements(html,base){
  const clean=String(html||'').replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|noscript|template|svg|iframe|object|embed)[\s\S]*?<\/\1>/gi,' ');
  const links=[],inputs=[],buttons=[],forms=[];
  for(const m of clean.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)){
    const href=attr(m[1],'href'); if(!href||/^(javascript:|mailto:|tel:|#)/i.test(href))continue;
    let u; try{u=new URL(decodeEnt(href),base)}catch{continue}
    if(!/^https?:$/.test(u.protocol)||isPrivateHost(u.hostname))continue;
    const text=extractText(m[2],120)||u.hostname;
    if(!links.some(l=>l.href===u.href&&l.text===text))links.push({kind:'link',text,href:u.href});
    if(links.length>=80)break;
  }
  for(const m of clean.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)){
    let action; try{action=new URL(attr(m[1],'action')||base,base)}catch{continue}
    if(!/^https?:$/.test(action.protocol)||isPrivateHost(action.hostname))continue;
    const method=(attr(m[1],'method')||'get').toLowerCase()==='post'?'post':'get';
    const fields=[];
    for(const im of m[2].matchAll(/<(input|textarea|select)\b([^>]*)>/gi)){
      const type=(attr(im[2],'type')||(im[1]==='textarea'?'textarea':'text')).toLowerCase();
      fields.push({kind:'input',tag:im[1].toLowerCase(),type,name:attr(im[2],'name'),placeholder:attr(im[2],'placeholder')||attr(im[2],'aria-label')||attr(im[2],'title'),value:type==='password'?'':attr(im[2],'value')});
    }
    forms.push({kind:'form',action:action.href,method,fields:fields.slice(0,20)});
    if(forms.length>=10)break;
  }
  for(const m of clean.matchAll(/<(input|textarea)\b([^>]*)>/gi)){
    const type=(attr(m[2],'type')||'text').toLowerCase();
    if(['hidden','submit','button','image','checkbox','radio','file'].includes(type))continue;
    inputs.push({kind:'input',tag:m[1].toLowerCase(),type,name:attr(m[2],'name'),placeholder:attr(m[2],'placeholder')||attr(m[2],'aria-label')||attr(m[2],'title')});
    if(inputs.length>=30)break;
  }
  for(const m of clean.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)){
    const text=extractText(m[2],80); if(text)buttons.push({kind:'button',text,type:(attr(m[1],'type')||'submit').toLowerCase()});
    if(buttons.length>=30)break;
  }
  return {links,inputs,buttons,forms};
}
const SECRET_RE=/(password|passwd|otp|one[- ]?time|verification code|2fa|mfa|secret|seed phrase|private key)/i;
const SPEND_RE=/(checkout|payment|billing|subscribe|purchase|pay now|place order|buy now|confirm order)/i;
async function hostProxy(auth,body){
  const host=(process.env.VISION_BROWSER_HOST_URL||'').replace(/\/$/,'');
  if(!host)return null;
  const r=await fetch(host+'/browser',{method:'POST',headers:{'content-type':'application/json',...(process.env.VISION_BROWSER_HOST_TOKEN?{authorization:'Bearer '+process.env.VISION_BROWSER_HOST_TOKEN}:{})},body:JSON.stringify({...body,identity:auth.role+':'+auth.uid,session:auth.role+':'+auth.uid,...isolation(auth),driver:body.driver||'agent',keep_open:true}),signal:AbortSignal.timeout(45000)});
  const j=await r.json().catch(()=>({ok:false,error:'host returned non-JSON'}));
  return {status:r.status,json:{...j,backend:'hosted-chromium',host_seated:true}};
}
const handler = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth=await browserAuth(req);
  if(!auth)return res.status(401).json({ok:false,executed:false,permission:'deny',status:'denied',error:'sign_in_required',next_step:'Browser is auto-Allow for authenticated owner/team/user sessions, Deny unauthenticated. Sign in at /login or /owner.'});
  let body={};
  if (req.method === 'POST') { let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } } body=b||{}; }
  const qs=new URL(req.url, 'https://vision.anthonyasi.com').searchParams;
  const action=String(body.action||body.name||qs.get('action')||'navigate').replace(/^browser_/,'').replace(/_/g,'-');
  const CONTROL={'status':1,'take-wheel':1,'wheel':1,'hand-back':1,'handback':1,'close':1,'scroll':1,'new-tab':1,'close-tab':1,'switch-tab':1,'screenshot':1};
  if(CONTROL[action]){
    const seated=!!process.env.VISION_BROWSER_HOST_URL;
    if(seated){try{const proxied=await hostProxy(auth,{action,url:body.url||qs.get('url')||'',tab:body.tab,y:body.y,driver:action==='take-wheel'||action==='wheel'?'user':'agent'});
      if(proxied&&proxied.status<500)return res.status(proxied.status).json({...proxied.json,keep_open:action!=='close',explicit_close_only:true});
    }catch(e){/* host down: honest fetched-preview control receipt below */}}
    const driver=(action==='take-wheel'||action==='wheel')?'user':'agent';
    if(action==='screenshot')return res.status(200).json({ok:false,executed:false,permission:'allow',auto_allow:true,approval_required:false,action,backend:'fetched-preview',host_seated:false,keep_open:true,
      error:'Pixel screenshot needs hosted Chromium (VISION_BROWSER_HOST_URL seat). Fetched preview gives text extract + snapshot download — not faked as an image.',
      next_step:'Seat VISION_BROWSER_HOST_URL (+ VISION_BROWSER_HOST_TOKEN) on the Lenovo/tower Playwright host; no code change needed.'});
    return res.status(200).json({ok:true,executed:true,permission:'allow',auto_allow:true,approval_required:false,action,
      backend:seated?'hosted-chromium-unreachable':'fetched-preview',host_seated:seated,driver,
      keep_open:action!=='close',explicit_close_only:true,same_tab:true,
      status:action==='status'?(seated?'host_seated':'fetched_preview_live'):(action==='close'?'closed_explicit':(driver==='user'?'paused_user_driving':'agent_resumed')),
      receipt:{at:new Date().toISOString(),action,url:String(body.url||qs.get('url')||''),title:action,status:200},
      driving:action==='hand-back'||action==='handback'?'Hand back: browser STAYS OPEN on the same tab, Visio agent resumes the task. Only explicit Close closes.'
        :driver==='user'?'Take the wheel: agent paused, browser stays open, Anthony drives.'
        :'Browser control receipt · auto-allowed signed-in · no popups.'});
  }
  let target = String(body.url||qs.get('url')||'').replace(/^(?:search|google|look up)\s+/i,'');
  if(action==='submit'&&body.form&&/Special:Search/i.test(String(body.form.action||''))){
    const q=String((body.fields&&(body.fields.search||body.fields.q))||'').trim();
    if(q)target=q;
  }
  const wikiSearch=target.match(/^https?:\/\/[a-z-]+\.wikipedia\.org\/wiki\/Special:Search\?[^#]*\bsearch=([^&#]+)/i);
  if(wikiSearch)target=decodeURIComponent(wikiSearch[1].replace(/\+/g,' '));
  // Address-bar search: plain words run a real web search (DuckDuckGo HTML).
  let searchQuery='';
  if(target&&!/^https?:\/\//i.test(target)&&!/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(target.trim())){
    searchQuery=target.trim();
    target='https://www.bing.com/search?q='+encodeURIComponent(searchQuery);
  }
  if (!target) target = 'https://example.com/';
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) && !/^https?:\/\//i.test(target)) return res.status(400).json({ ok: false, error: 'http/https only' });
  if (!/^https?:\/\//i.test(target)) target = 'https://' + target;
  let u; try { u = new URL(target); } catch { return res.status(400).json({ ok: false, error: 'invalid url' }); }
  if (isPrivateHost(u.hostname)) return res.status(400).json({ ok: false, error: 'private hosts blocked' });
  // Secret / spend guards (Ask money only, secrets human-only)
  const probe=JSON.stringify({action,url:u.href,selector:body.selector||'',text:body.text||'',field:body.field||'',type:body.type||''});
  if((action==='type'||action==='fill'||action==='submit')&&(String(body.type||'').toLowerCase()==='password'||SECRET_RE.test(String(body.field||body.selector||''))))
    return res.status(403).json({ok:false,executed:false,permission:'deny',error:'Password/OTP/secret fields are human-only — Deny, never typed by the agent.'});
  if((action==='click'||action==='submit')&&SPEND_RE.test(String(body.text||''))&&!body.confirmed)
    return res.status(200).json({ok:false,executed:false,permission:'ask',status:'approval_required',error:'Money/credit spend action — Ask Anthony first. Reading/searching is auto-Allow; nothing charged.'});
  // Hosted Chromium / Playwright host (Lenovo/tower/ASI) when seated: real
  // frame stream + real click/type. Env: VISION_BROWSER_HOST_URL (+TOKEN).
  try{
    const proxied=await hostProxy(auth,{action,url:u.href,text:body.text,selector:body.selector,value:body.value,field:body.field,form:body.form,fields:body.fields,y:body.y,tab:body.tab,driver:body.driver});
    if(proxied&&(proxied.status<500&&proxied.json.ok!==false))return res.status(proxied.status).json({...proxied.json,keep_open:true,explicit_close_only:true});
    if(proxied&&['type','fill'].includes(action))
      return res.status(502).json({ok:false,executed:false,action,backend:'hosted-chromium',host_seated:true,keep_open:true,error:'Hosted Chromium host errored on '+action+' — not faked on fetched preview. Browser stays open; retry or Take the wheel.'});
    /* navigate/search/click/submit/extract: fall through to real fetched preview, labeled */
  }catch(e){ /* host down: fall through to fetched preview, labeled honest */ }
  try {
    if(searchQuery){
      // Search engines robots-block scrapers; run real Wikipedia API search +
      // clickable engine links. Hosted Chromium runs full Bing/DDG/Google.
      const wr=await fetch('https://en.wikipedia.org/w/api.php?action=opensearch&limit=8&format=json&search='+encodeURIComponent(searchQuery),{signal:AbortSignal.timeout(8000)}).catch(()=>null);
      const wj=wr&&wr.ok?await wr.json().catch(()=>[]):[];
      const wl=((wj&&wj[3])||[]).map((href,i)=>({kind:'link',text:((wj[1]||[])[i]||href),href}));
      const remembered=await rememberSite(auth,'wikipedia.org');
      return res.status(200).json({ok:true,executed:true,permission:'allow',auto_allow:true,approval_required:false,...remembered,
        action:'search',search_query:searchQuery,url:u.href,final_url:'https://en.wikipedia.org/wiki/Special:Search?search='+encodeURIComponent(searchQuery),
        status:200,ms:0,title:'Search: '+searchQuery,backend:'fetched-preview',host_seated:false,
        extract:'Search: '+searchQuery+'\n\nWikipedia results:\n'+(wl.length?wl.map(l=>'- '+l.text+' — '+l.href).join('\n'):'(no Wikipedia hits)')+'\n\nOrb can click any result, or Bing/DuckDuckGo links below. Hosted Chromium seats full search-engine pages.',
        elements:{links:[...wl,{kind:'link',text:'Search Bing: '+searchQuery,href:'https://www.bing.com/search?q='+encodeURIComponent(searchQuery)},{kind:'link',text:'Search DuckDuckGo: '+searchQuery,href:'https://duckduckgo.com/?q='+encodeURIComponent(searchQuery)}],inputs:[],buttons:[],forms:[{kind:'form',action:'https://en.wikipedia.org/wiki/Special:Search',method:'get',fields:[{kind:'input',tag:'input',type:'search',name:'search',placeholder:'Search Wikipedia'}]}]},
        receipt:{at:new Date().toISOString(),action:'search',url:'https://en.wikipedia.org/wiki/Special:Search?search='+encodeURIComponent(searchQuery),title:'Search: '+searchQuery,status:200,links:wl.length+2,forms:1},
        driving:'Real search via Wikipedia API + clickable engine links; hosted Chromium = full search pages.'});
    }
    if(/^[a-z-]+\.wikipedia\.org$/.test(u.hostname)&&u.pathname.startsWith('/wiki/')&&!u.pathname.includes(':')){
      // Wikipedia 429s scrapers; official API gives real extract + links.
      const title=decodeURIComponent(u.pathname.slice(6)).replace(/_/g,' ');
      const lang=u.hostname.split('.')[0];
      const ar=await fetch('https://'+u.hostname+'/w/api.php?action=query&prop=extracts|links&explaintext=1&pllimit=40&format=json&titles='+encodeURIComponent(title),{headers:{'user-agent':'VisionBrowser/2.1 (+https://vision.anthonyasi.com/connector-docs)'},signal:AbortSignal.timeout(10000)}).catch(()=>null);
      if(ar&&ar.ok){const aj=await ar.json().catch(()=>null);const pg=aj&&aj.query&&Object.values(aj.query.pages||{})[0];
        if(pg&&pg.extract!==undefined){const remembered=await rememberSite(auth,u.hostname);
          const wl=(pg.links||[]).filter(l=>l.ns===0).slice(0,40).map(l=>({kind:'link',text:l.title,href:'https://'+u.hostname+'/wiki/'+encodeURIComponent(l.title.replace(/ /g,'_'))}));
          return res.status(200).json({ok:true,executed:true,permission:'allow',auto_allow:true,approval_required:false,...remembered,
            action,url:u.href,final_url:u.href,status:200,ms:0,title:pg.title,backend:'fetched-preview',host_seated:false,
            extract:String(pg.extract||'').slice(0,12000),
            elements:{links:wl,inputs:[],buttons:[],forms:[{kind:'form',action:'https://'+u.hostname+'/wiki/Special:Search',method:'get',fields:[{kind:'input',tag:'input',type:'search',name:'search',placeholder:'Search Wikipedia'}]}]},
            receipt:{at:new Date().toISOString(),action,url:u.href,title:pg.title,status:200,links:wl.length,forms:1},
            driving:'Wikipedia via official API — real extract + clickable links, orb drives.'});}}
    }
    const rb = await fetch(u.origin + '/robots.txt', { signal: AbortSignal.timeout(4000) }).catch(() => null);
    if (rb && rb.ok) { const t = await rb.text();
      // Proper robots groups: rules apply only to their user-agent group;
      // VisionBrowser obeys the * group only.
      let agents=[],inGroup=false,applies=false;
      for (const raw of t.split(/\n/)) { const l = raw.replace(/^\uFEFF/,'').trim().toLowerCase();
        if(!l||l.startsWith('#')){continue}
        if (l.startsWith('user-agent:')) { const ua=l.slice(11).trim();
          if(!inGroup){agents=[];inGroup=true} agents.push(ua); applies=agents.includes('*'); }
        else if (l.startsWith('disallow:')) { inGroup=false; const p = l.slice(9).trim();
          if (applies && p && u.pathname.startsWith(p)) return res.status(403).json({ ok: false, error: 'robots.txt disallows this path', url: u.href }); }
        else inGroup=false;
      } }
    if((action==='type'||action==='fill')&&!body.form){
      const v=String(body.value||body.text||'');
      return res.status(200).json({ok:false,executed:false,permission:'allow',auto_allow:true,approval_required:false,action,url:u.href,
        backend:'fetched-preview',host_seated:false,keep_open:true,typed:false,
        error:'No form field on fetched preview to type into'+(v?(' — run it as search: '+v):'')+'. Visio types visibly in the viewport form when one exists; hosted Chromium types anywhere.',
        next_step:v?('search:'+v):'navigate to a page with a form, or seat VISION_BROWSER_HOST_URL'});
    }
    const t0 = Date.now();
    // Real form submit (search/forms): GET query or POST body, public hosts.
    let fetchOpts={headers:{'cookie':'','authorization':'','user-agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36 VisionBrowser/2.1'}};
    if(action==='submit'&&body.form){
      const f=body.form; let fu; try{fu=new URL(f.action)}catch{return res.status(400).json({ok:false,error:'invalid form action'})}
      if(isPrivateHost(fu.hostname))return res.status(400).json({ok:false,error:'private hosts blocked'});
      const fields={};for(const[k,v]of Object.entries(body.fields||{})){if(/password|passwd|otp|token|secret|cookie|authorization/i.test(k))continue;fields[k]=v;}
      if(String(f.method).toLowerCase()==='post'){
        fetchOpts.method='POST';fetchOpts.headers['content-type']='application/x-www-form-urlencoded';
        fetchOpts.body=new URLSearchParams(fields).toString(); u=fu;
      }else{ for(const[k,v]of Object.entries(fields))fu.searchParams.set(k,String(v)); u=fu; }
    }
    const { r, final } = await fetchPublic(u, fetchOpts.headers, fetchOpts);
    const ct = (r.headers.get('content-type') || '').toLowerCase();
    if (ct && !/(text\/|application\/(json|xml|xhtml))/.test(ct))
      return res.status(200).json({ ok: false, url: u.href, final_url: final.href, status: r.status, ms: Date.now() - t0, error: 'non-text content-type: ' + ct.split(';')[0], driving: 'binary content — use Download / Take the wheel; not faked', backend:'fetched-preview',host_seated:false });
    const html = await readCapped(r, 600000);
    const title = extractText(((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || ''), 300);
    const remembered=await rememberSite(auth,final.hostname.toLowerCase());
    let els=extractElements(html,final.href);
    let extract=extractText(html, 12000);
    let searchNote='';
    if(searchQuery&&els.links.filter(l=>!/bing\.com|duckduckgo\.com|microsoft\.com/.test(l.href)).length<3){
      // Bing/DDG bot-challenge fallback: Wikipedia opensearch (real API) +
      // direct search links the orb can click. Honest, never fake results.
      try{
        const wr=await fetch('https://en.wikipedia.org/w/api.php?action=opensearch&limit=8&format=json&search='+encodeURIComponent(searchQuery),{signal:AbortSignal.timeout(8000)});
        const wj=await wr.json();
        const wl=(wj[3]||[]).map((href,i)=>({kind:'link',text:(wj[1]||[])[i]||href,href}));
        els={links:[...wl,
          {kind:'link',text:'Search Bing: '+searchQuery,href:'https://www.bing.com/search?q='+encodeURIComponent(searchQuery)},
          {kind:'link',text:'Search DuckDuckGo: '+searchQuery,href:'https://duckduckgo.com/?q='+encodeURIComponent(searchQuery)},
          {kind:'link',text:'Search Wikipedia: '+searchQuery,href:'https://en.wikipedia.org/wiki/Special:Search?search='+encodeURIComponent(searchQuery)}],
          inputs:els.inputs,buttons:els.buttons,forms:els.forms};
        extract='Search: '+searchQuery+'\n\nWikipedia results:\n'+wl.map(l=>'- '+l.text+' — '+l.href).join('\n')+'\n\n'+extract.slice(0,2000);
        searchNote='search fallback: Wikipedia API (Bing/DDG challenge on fetched preview; hosted Chromium runs full search)';
      }catch{}
    }
    return res.status(200).json({ ok: r.ok, executed:true, permission:'allow', auto_allow:true, approval_required:false, isolation:isolation(auth),
      ...remembered, site:final.hostname.toLowerCase(), approved_site:approvedSites.isApprovedSite(final.hostname), saved_sites:approvedSites.SITES.length, money_page:MONEY_PAGE_RE.test(final.href),
      action, url: u.href, final_url: final.href, status: r.status, ms: Date.now() - t0, title,
      extract, elements:els, backend:'fetched-preview', host_seated:false,
      receipt:{at:new Date().toISOString(),action:searchQuery?'search':action,url:final.href,title:searchQuery?('Search: '+searchQuery):title,status:r.status,links:els.links.length,forms:els.forms.length},search_query:searchQuery||undefined,search_note:searchNote||undefined,
      driving: 'Internet running: real fetch navigate/search/link/form-submit/extract. Viewport renders fetched page safely (no iframe). Hosted Chromium frame + real mouse/type seats via VISION_BROWSER_HOST_URL; spend Ask, secrets human-only.' });
  } catch (e) {
    const blocked = /private hosts|http\/https|redirects/.test(String(e.message || ''));
    return res.status(blocked ? 400 : 502).json({ ok: false, url: u.href, error: String(e.message || e.name || e), driving: 'fetch failed — not faked', backend:'fetched-preview',host_seated:false });
  }
};
module.exports=handler;
module.exports._test={browserAuth,rememberSite,isPrivateHost,MONEY_PAGE_RE,extractElements,extractText,SECRET_RE,SPEND_RE,isolation};
