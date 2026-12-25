/* VISION-ECOSYSTEM-1 — Vision <-> team, live ecosystem.
   Browser tabs Vision opens it can close. Controlling Anthony's other tabs
   needs his Chrome extension bridge / Playwright CDP (authorized own computer).
   Location only after Anthony taps + browser consent. Crawler: public/own/
   authorized only, robots + rate limit server-side, no stealth. */
(function(){
const TEAM=[["Selena","Co-lead / comms / approvals"],["Anthony Christopher","Co-lead / key holder"],["Alpha","Towers / stores / ads"],["Omega","Board / relays / content"],["Ghost","Verify / vault queue"],["Vision (Visio)","Nickname Visio — Command OS / voice / browser"],["Rumi Lily","Lily side / media"]];
const PROJECTS=[["Anthony ASI","Live TV / feed / connectors"],["Anthony Uncensored","Chat / connectors / HF"],["FreeChat Uncensored","Chat / connectors / HF"],["Vision OS","Team merge / voice / ecosystem"],["Uncensored Trading Agent","Paper / rug / sizer, executor locked"],["Willow Rain","Cleaning / hauling / web / Pantera"],["Content + Meme Tier 0","Drafts only, exact approval per post"],["Stores / Ads","CrazyTown / AdSense / AdMob audit"]];
const ROUTINES=[["Team good morning","daily 9am America/Chicago"],["Gmail verification watch","hourly, no codes in chat"],["Fleet governor","daily, approval-gated"],["Messenger drafts","daily, login needed"],["Health reminders","from Dec 26 until appointments made"],["Dropbox refund guard","Dec 26 06:40 CT"]];
const CAPS=[["Memory / second brain","WIRED local"],["Search / research","WIRED crawler+HF"],["Files / code","WIRED local+GitHub setup"],["Calendar","SETUP NEEDED independent grant"],["Email","SETUP NEEDED independent grant"],["Voice live","WIRED tap+mic permission"],["Browser open/close","WIRED own tabs; bridge for Anthony tabs"],["Location","WIRED consent tap"],["Crawl / scrape","WIRED public/own robots-limited"],["Tasks / approvals","WIRED local board"],["Routines","WIRED list, cron approval-gated"],["Connectors 124","WIRED/SETUP honest badges"]];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let queue=load("vision_eco_queue",[]),content=load("vision_eco_content",[]),tabs=[];
function speak(t){if(window.VisionMerge&&VisionMerge.speak)VisionMerge.speak(t)}
function renderQueue(){const el=document.getElementById("veQueue");if(!el)return;
 el.innerHTML=queue.map((q,i)=>`<div class="ve-card"><b>${esc(q.title)}</b><p>${esc(q.to)} • ${esc(q.status)} • ${esc(q.at)}</p><button class="vm-btn" data-qa="${i}">APPROVE</button> <button class="vm-btn alt" data-qd="${i}">DENY</button> <button class="vm-btn alt" data-qdone="${i}">DONE</button></div>`).join("")||"<p>No team queue yet. Send Vision a task for the team, or team sends Vision one here.</p>";
 el.querySelectorAll("[data-qa]").forEach(b=>b.onclick=()=>{queue[b.dataset.qa].status="APPROVED";save("vision_eco_queue",queue);renderQueue()});
 el.querySelectorAll("[data-qd]").forEach(b=>b.onclick=()=>{queue[b.dataset.qd].status="DENIED";save("vision_eco_queue",queue);renderQueue()});
 el.querySelectorAll("[data-qdone]").forEach(b=>b.onclick=()=>{queue[b.dataset.qdone].status="DONE";save("vision_eco_queue",queue);renderQueue()});}
function renderContent(){const el=document.getElementById("veContent");if(!el)return;
 el.innerHTML=content.map(c=>`<div class="ve-card"><b>${esc(c.title)}</b><p>${esc(c.kind)} • DRAFT — exact approval before post • ${esc(c.at)}</p></div>`).join("")||"<p>No content drafts queued.</p>";}
function mount(){
 const p=document.createElement("section");p.className="vm-panel";p.id="vePanel";
 p.innerHTML=`<h2>Vision Ecosystem — team ⇄ Vision (Visio), live</h2>
 <p id="veStatus">Checking ecosystem…</p>
 <h3>Team registry</h3><div class="vm-team">${TEAM.map(t=>`<div class="vm-card"><h4>${esc(t[0])}</h4><p>${esc(t[1])}</p><span class="vm-badge ok">WIRED TO VISION</span></div>`).join("")}</div>
 <h3>Projects</h3><div class="vm-grid">${PROJECTS.map(t=>`<div class="ve-card"><b>${esc(t[0])}</b><p>${esc(t[1])}</p></div>`).join("")}</div>
 <h3>Team task queue (Vision → team, team → Vision)</h3>
 <form class="vm-task" id="veForm"><input id="veTitle" placeholder="Task for team / Vision..." required style="flex:1;min-width:200px"><select id="veTo">${TEAM.map(t=>`<option>${esc(t[0])}</option>`).join("")}</select><button class="vm-btn">SEND TO QUEUE</button></form>
 <div id="veQueue" style="margin-top:10px"></div>
 <h3>Content queue</h3>
 <form class="vm-task" id="veContentForm"><input id="veContentTitle" placeholder="Content draft title..." required style="flex:1;min-width:200px"><select id="veContentKind"><option>Short</option><option>Reel</option><option>Post</option><option>Live build</option></select><button class="vm-btn alt">QUEUE DRAFT</button></form>
 <div id="veContent" style="margin-top:10px"></div>
 <h3>Browser control — Anthony's computer</h3>
 <p>Vision opens tabs here and closes the tabs it opened. Driving your existing Chrome tabs needs your extension bridge or Playwright CDP on your computer (authorized own computer only, you can take the wheel / hand back).</p>
 <form class="vm-task" id="veBrowserForm"><input id="veUrl" placeholder="https://example.com" required style="flex:1;min-width:200px"><button class="vm-btn">OPEN TAB</button><button type="button" class="vm-btn alt" id="veCloseTabs">CLOSE VISION TABS</button><button type="button" class="vm-btn alt" id="veBridge">BRIDGE STATUS</button></form>
 <p id="veBrowserOut"></p>
 <h3>Location</h3><button class="vm-btn" id="veLoc">TURN LOCATION ON</button> <span id="veLocOut">Off until you tap + allow. Used for weather/local answers.</span>
 <h3>Crawl / scrape — understanding the web</h3>
 <p>Public / own / authorized pages only. Robots.txt respected, rate-limited, honest Vision user-agent, no stealth, no login walls.</p>
 <form class="vm-task" id="veCrawlForm"><input id="veCrawlUrl" placeholder="https://example.com" required style="flex:1;min-width:200px"><button class="vm-btn">CRAWL + UNDERSTAND</button></form>
 <pre id="veCrawlOut" class="ve-pre"></pre>
 <h3>Routines</h3><div class="vm-grid">${ROUTINES.map(r=>`<div class="ve-card"><b>${esc(r[0])}</b><p>${esc(r[1])}</p></div>`).join("")}</div>
 <h3>Everything Selena can do — Vision parity</h3><div class="vm-grid">${CAPS.map(c=>`<div class="ve-card"><b>${esc(c[0])}</b><p>${esc(c[1])}</p></div>`).join("")}</div>`;
 document.body.appendChild(p);
 renderQueue();renderContent();
 document.getElementById("veForm").onsubmit=e=>{e.preventDefault();queue.unshift({title:veTitle.value,to:veTo.value,status:"PENDING APPROVAL",at:new Date().toISOString()});save("vision_eco_queue",queue);renderQueue();e.target.reset();speak("Queued for the team, Anthony. Waiting approval.")};
 document.getElementById("veContentForm").onsubmit=e=>{e.preventDefault();content.unshift({title:veContentTitle.value,kind:veContentKind.value,at:new Date().toISOString()});save("vision_eco_content",content);renderContent();e.target.reset()};
 document.getElementById("veBrowserForm").onsubmit=e=>{e.preventDefault();let u=veUrl.value.trim();if(!/^https?:\/\//i.test(u))u="https://"+u;const w=window.open(u,"_blank");if(w){tabs.push(w);veBrowserOut.textContent="Opened "+u+" — Vision tabs open: "+tabs.filter(t=>!t.closed).length;speak("Opened it, Anthony.")}else veBrowserOut.textContent="Popup blocked — allow popups for Vision, then retry."};
 document.getElementById("veCloseTabs").onclick=()=>{let n=0;tabs.forEach(t=>{if(!t.closed){t.close();n++}});tabs=[];veBrowserOut.textContent="Closed "+n+" Vision tab(s).";speak("Closed my tabs, Anthony.")};
 document.getElementById("veBridge").onclick=async()=>{veBrowserOut.textContent="Checking Playwright/CDP bridge…";try{const d=await(await fetch("/api/browser/status")).json();veBrowserOut.textContent="Bridge: Obscura/CDP "+(d.obscuraOnline?"ONLINE":"offline")+" • Playwright "+(d.playwrightInstalled?"installed":"not installed")+" • Setup: "+(d.setupCommands||[]).join(" ; ")}catch(err){veBrowserOut.textContent="Bridge check failed: "+err.message}};
 document.getElementById("veLoc").onclick=()=>{if(!navigator.geolocation){veLocOut.textContent="No geolocation in this browser.";return}
  veLocOut.textContent="Asking browser permission…";
  navigator.geolocation.getCurrentPosition(async pos=>{const{latitude:lat,longitude:lon,accuracy}=pos.coords;save("vision_location",{lat,lon,accuracy,at:Date.now()});
   let w="";try{const d=await(await fetch(`/api/tools/weather?lat=${lat}&lon=${lon}`)).json();if(d.current)w=` • ${d.current.temperature_2m}°F wind ${d.current.wind_speed_10m}`}catch{}
   veLocOut.textContent=`Location ON: ${lat.toFixed(4)}, ${lon.toFixed(4)} (±${Math.round(accuracy)}m)${w}`;speak("Location on, Anthony.")},
   err=>{veLocOut.textContent="Location denied/unavailable: "+err.message},{enableHighAccuracy:true,timeout:10000})};
 document.getElementById("veCrawlForm").onsubmit=async e=>{e.preventDefault();veCrawlOut.textContent="Crawling (robots check first)…";
  try{const d=await(await fetch("/api/crawl?url="+encodeURIComponent(veCrawlUrl.value.trim()))).json();
   veCrawlOut.textContent=d.ok?`${d.title||"(no title)"}\n${d.url}\nRobots: ${d.robots}\n\n${d.summary}\n\nLinks: ${(d.links||[]).slice(0,10).join("\n")}`:"Blocked: "+(d.error||"unknown")+(d.robots?"\nRobots: "+d.robots:"");
   if(d.ok)speak("I read that page, Anthony. Summary is on screen.")}catch(err){veCrawlOut.textContent="Crawl failed: "+err.message}};
 fetch("/api/ecosystem/status").then(r=>r.json()).then(d=>{veStatus.textContent=d.ok?`ECOSYSTEM LIVE • team ${d.team.length} • projects ${d.projects} • connectors ${d.connectors} • brain ${d.brain} • HF seated ${d.hfSeated}`:"Ecosystem status error"}).catch(()=>{veStatus.textContent="Ecosystem API offline — restart Vision server."});
 /* Extension bridge protocol: Anthony's Chrome extension can answer these
    postMessage types to open/close/focus his real tabs. No bridge = honest. */
 window.VisionEcosystem={name:"Vision",nickname:"Visio",wakePhrases:["Hello Vision","Hello Visio"],team:TEAM,projects:PROJECTS,queue:()=>queue,openTab:u=>{const w=window.open(u,"_blank");if(w)tabs.push(w);return !!w},
  closeTabs:()=>{tabs.forEach(t=>{if(!t.closed)t.close()});tabs=[]},
  bridgeCommand:(type,url)=>window.postMessage({source:"vision-os",type,url},"*")};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})();
