/* SAVED SITES panel — same list in all 4 apps (Vision/ASI/Anthony/FreeChat).
   Anthony 2026-12-26: approved sites saved in every dashboard, same bridges.
   Generated list mirrors registry.json (sync.mjs guards drift). No secrets.
   Muse "Always allow" cards still owner-tap in Muse — not transferable. */
(function(){
'use strict';
var SITES=[
 ['yahoo.com','Yahoo Finance','query1.finance.yahoo.com','trading-data'],
 ['coinbase.com','Coinbase','api.exchange.coinbase.com','trading-data'],
 ['coingecko.com','CoinGecko','api.coingecko.com','trading-data'],
 ['dexscreener.com','DexScreener','api.dexscreener.com','trading-data'],
 ['geckoterminal.com','GeckoTerminal','api.geckoterminal.com','trading-data'],
 ['pump.fun','pump.fun','frontend-api-v3.pump.fun','trading-data'],
 ['tradingview.com','TradingView','www.tradingview.com','trading-data'],
 ['solana.com','Solana RPC','api.mainnet-beta.solana.com','chain'],
 ['paraswap.io','ParaSwap','apiv5.paraswap.io','swap'],
 ['solscan.io','Solscan','solscan.io','explorer'],
 ['etherscan.io','Etherscan','etherscan.io','explorer'],
 ['youtube.com','YouTube','www.youtube.com','news-video'],
 ['google.com','Google News','news.google.com','news'],
 ['open-meteo.com','Open-Meteo','api.open-meteo.com','weather'],
 ['openstreetmap.org','OpenStreetMap','nominatim.openstreetmap.org','location'],
 ['ticketmaster.com','Ticketmaster','www.ticketmaster.com','events'],
 ['eventbrite.com','Eventbrite','www.eventbrite.com','events'],
 ['binance.com','Binance','api.binance.com','trading-data'],
 ['kraken.com','Kraken','api.kraken.com','trading-data'],
 ['robinhood.com','Robinhood','agent.robinhood.com','trading'],
 ['jup.ag','Jupiter','quote-api.jup.ag','swap'],
 ['raydium.io','Raydium','api-v3.raydium.io','swap'],
 ['birdeye.so','Birdeye','public-api.birdeye.so','trading-data'],
 ['coinmarketcap.com','CoinMarketCap','pro-api.coinmarketcap.com','trading-data'],
 ['blockchain.com','Blockchain.com','api.blockchain.info','explorer'],
 ['mempool.space','mempool.space','mempool.space','explorer'],
 ['phantom.app','Phantom','phantom.app','wallet'],
 ['metamask.io','MetaMask','metamask.io','wallet'],
 ['solflare.com','Solflare','solflare.com','wallet'],
 ['xverse.app','Xverse','xverse.app','wallet'],
 ['unisat.io','UniSat','unisat.io','wallet'],
 ['cash.app','Cash App','cash.app','payments'],
 ['stripe.com','Stripe','api.stripe.com','payments'],
 ['squareup.com','Square','connect.squareup.com','payments'],
 ['paypal.com','PayPal','api-m.paypal.com','payments'],
 ['facebook.com','Facebook','graph.facebook.com','social'],
 ['instagram.com','Instagram','graph.instagram.com','social'],
 ['tiktok.com','TikTok','open.tiktokapis.com','social'],
 ['x.com','X','api.x.com','social'],
 ['threads.net','Threads','graph.threads.net','social'],
 ['reddit.com','Reddit','oauth.reddit.com','social'],
 ['discord.com','Discord','discord.com','social'],
 ['telegram.org','Telegram','api.telegram.org','social'],
 ['whatsapp.com','WhatsApp','graph.facebook.com','social'],
 ['linkedin.com','LinkedIn','api.linkedin.com','social'],
 ['pinterest.com','Pinterest','api.pinterest.com','social'],
 ['snapchat.com','Snapchat','businessapi.snapchat.com','social'],
 ['twitch.tv','Twitch','api.twitch.tv','video'],
 ['github.com','GitHub','api.github.com','dev'],
 ['gitlab.com','GitLab','gitlab.com','dev'],
 ['vercel.com','Vercel','api.vercel.com','hosting'],
 ['netlify.com','Netlify','api.netlify.com','hosting'],
 ['cloudflare.com','Cloudflare','api.cloudflare.com','hosting'],
 ['supabase.com','Supabase','api.supabase.com','backend'],
 ['firebase.google.com','Firebase','firebase.googleapis.com','backend'],
 ['huggingface.co','Hugging Face','huggingface.co','ai-models'],
 ['replicate.com','Replicate','api.replicate.com','ai-models'],
 ['ollama.com','Ollama','ollama.com','ai-models'],
 ['docker.com','Docker','hub.docker.com','dev'],
 ['npmjs.com','npm','registry.npmjs.org','dev'],
 ['pypi.org','PyPI','pypi.org','dev'],
 ['stackoverflow.com','Stack Overflow','api.stackexchange.com','dev'],
 ['replit.com','Replit','replit.com','dev'],
 ['lovable.dev','Lovable','lovable.dev','dev'],
 ['figma.com','Figma','api.figma.com','design'],
 ['canva.com','Canva','api.canva.com','design'],
 ['openai.com','OpenAI','api.openai.com','ai-models'],
 ['anthropic.com','Anthropic','api.anthropic.com','ai-models'],
 ['groq.com','Groq','api.groq.com','ai-models'],
 ['openrouter.ai','OpenRouter','openrouter.ai','ai-models'],
 ['elevenlabs.io','ElevenLabs','api.elevenlabs.io','ai-media'],
 ['runwayml.com','Runway','api.dev.runwayml.com','ai-media'],
 ['midjourney.com','Midjourney','www.midjourney.com','ai-media'],
 ['stability.ai','Stability AI','api.stability.ai','ai-media'],
 ['deepseek.com','DeepSeek','api.deepseek.com','ai-models'],
 ['venice.ai','Venice','api.venice.ai','ai-models'],
 ['together.ai','Together AI','api.together.xyz','ai-models'],
 ['bbc.com','BBC','www.bbc.com','news'],
 ['cnn.com','CNN','www.cnn.com','news'],
 ['foxnews.com','Fox News','www.foxnews.com','news'],
 ['bloomberg.com','Bloomberg','www.bloomberg.com','news'],
 ['cnbc.com','CNBC','www.cnbc.com','news'],
 ['wsj.com','WSJ','www.wsj.com','news'],
 ['nytimes.com','NYT','api.nytimes.com','news'],
 ['apnews.com','AP News','apnews.com','news'],
 ['reuters.com','Reuters','www.reuters.com','news'],
 ['wikipedia.org','Wikipedia','en.wikipedia.org','knowledge'],
 ['duckduckgo.com','DuckDuckGo','duckduckgo.com','search'],
 ['bing.com','Bing','www.bing.com','search'],
 ['amazon.com','Amazon','www.amazon.com','commerce'],
 ['ebay.com','eBay','api.ebay.com','commerce'],
 ['etsy.com','Etsy','openapi.etsy.com','commerce'],
 ['shopify.com','Shopify','{store}.myshopify.com','commerce'],
 ['walmart.com','Walmart','www.walmart.com','commerce'],
 ['target.com','Target','www.target.com','commerce'],
 ['bestbuy.com','Best Buy','api.bestbuy.com','commerce'],
 ['mac.bid','MAC.BID','www.mac.bid','commerce'],
 ['printful.com','Printful','api.printful.com','commerce'],
 ['printify.com','Printify','api.printify.com','commerce'],
 ['notion.so','Notion','api.notion.com','productivity'],
 ['slack.com','Slack','slack.com','comms'],
 ['zoom.us','Zoom','api.zoom.us','comms'],
 ['dropbox.com','Dropbox','api.dropboxapi.com','storage'],
 ['microsoft.com','Microsoft','graph.microsoft.com','productivity'],
 ['apple.com','Apple','api.apple-cloudkit.com','productivity'],
 ['atlassian.com','Atlassian','api.atlassian.com','productivity'],
 ['trello.com','Trello','api.trello.com','productivity'],
 ['asana.com','Asana','app.asana.com','productivity'],
 ['airtable.com','Airtable','api.airtable.com','productivity'],
 ['zapier.com','Zapier','zapier.com','automation'],
 ['make.com','Make','www.make.com','automation'],
 ['brevo.com','Brevo','api.brevo.com','email'],
 ['mailchimp.com','Mailchimp','us1.api.mailchimp.com','email'],
 ['sendgrid.com','SendGrid','api.sendgrid.com','email'],
 ['resend.com','Resend','api.resend.com','email'],
 ['activecampaign.com','ActiveCampaign','{account}.api-us1.com','email'],
 ['hubspot.com','HubSpot','api.hubapi.com','crm'],
 ['ahrefs.com','Ahrefs','api.ahrefs.com','seo'],
 ['semrush.com','Semrush','api.semrush.com','seo'],
 ['zillow.com','Zillow','www.zillow.com','housing'],
 ['realtor.com','Realtor.com','www.realtor.com','housing'],
 ['apartments.com','Apartments.com','www.apartments.com','housing'],
 ['hotpads.com','HotPads','hotpads.com','housing'],
 ['indeed.com','Indeed','www.indeed.com','jobs'],
 ['craigslist.org','Craigslist','www.craigslist.org','local'],
 ['menards.com','Menards','www.menards.com','local'],
 ['homedepot.com','Home Depot','www.homedepot.com','local'],
 ['lowes.com','Lowe\'s','www.lowes.com','local'],
 ['weather.gov','NWS Weather.gov','api.weather.gov','weather'],
 ['weather.com','Weather.com','api.weather.com','weather'],
 ['accuweather.com','AccuWeather','dataservice.accuweather.com','weather'],
 ['mapquest.com','MapQuest','www.mapquestapi.com','location'],
 ['waze.com','Waze','www.waze.com','location'],
 ['uber.com','Uber','api.uber.com','transport'],
 ['doordash.com','DoorDash','www.doordash.com','food'],
 ['grubhub.com','Grubhub','www.grubhub.com','food'],
 ['instacart.com','Instacart','connect.instacart.com','food'],
 ['airbnb.com','Airbnb','www.airbnb.com','travel'],
 ['expedia.com','Expedia','www.expedia.com','travel'],
 ['booking.com','Booking.com','www.booking.com','travel'],
 ['bugcrowd.com','Bugcrowd','api.bugcrowd.com','security'],
 ['hackerone.com','HackerOne','api.hackerone.com','security'],
 ['kaggle.com','Kaggle','www.kaggle.com','ai-models'],
 ['producthunt.com','Product Hunt','api.producthunt.com','launch'],
 ['fiverr.com','Fiverr','www.fiverr.com','gigs'],
 ['upwork.com','Upwork','www.upwork.com','gigs'],
 ['godaddy.com','GoDaddy','api.godaddy.com','domains'],
 ['namecheap.com','Namecheap','api.namecheap.com','domains'],
 ['namesilo.com','NameSilo','www.namesilo.com','domains'],
 ['tailscale.com','Tailscale','api.tailscale.com','network'],
 ['oracle.com','Oracle Cloud','cloud.oracle.com','hosting'],
 ['amazonaws.com','AWS','aws.amazon.com','hosting'],];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function render(mount){
  if(!mount||mount.querySelector('.saved-sites-panel'))return;
  var el=document.createElement('div');el.className='saved-sites-panel';
  el.setAttribute('data-saved-sites',SITES.length);
  el.style.cssText='margin-top:12px;border:1px solid rgba(216,255,61,.35);border-radius:14px;padding:12px;background:rgba(10,14,10,.55);color:inherit;font:inherit';
  el.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">'
    +'<b style="letter-spacing:.08em">SAVED SITES · '+SITES.length+'</b>'
    +'<span style="opacity:.75;font-size:11px">ecosystem registry · Vision · ASI · Anthony · FreeChat · team — same bridges</span></div>'
    +'<input class="ss-q" type="search" placeholder="Search saved sites…" aria-label="Search saved sites" '
    +'style="width:100%;margin:10px 0;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.25);color:inherit">'
    +'<div class="ss-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">'
    +SITES.map(function(s){
      return '<div class="ss-item" data-q="'+esc((s[0]+' '+s[1]).toLowerCase())+'" '
        +'style="display:flex;gap:8px;align-items:center;padding:8px;border-radius:10px;background:rgba(255,255,255,.05)">'
        +'<img width="22" height="22" alt="" loading="lazy" src="'+(window.BrandLogos?BrandLogos.forDomain(s[0]):'')+'">'
        +'<span style="min-width:0"><b style="display:block;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(s[1])+'</b>'
        +'<small style="opacity:.7;font-size:10px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(s[0])+' · '+esc(s[2])+'</small></span>'
        +'<span style="margin-left:auto;font-size:9px;font-weight:700;color:#0a0f05;background:#d8ff3d;border-radius:99px;padding:2px 7px">AUTO ✓</span></div>';
    }).join('')
    +'</div><p style="opacity:.7;font-size:11px;margin:10px 0 0">Signed-in open/read auto-allow, no popups. Money = Ask. '
    +'Muse “Always allow this site” cards still need your tap in Muse — they don’t transfer between apps.</p>';
  mount.appendChild(el);
  var q=el.querySelector('.ss-q');
  q.addEventListener('input',function(){
    var v=q.value.toLowerCase();
    el.querySelectorAll('.ss-item').forEach(function(i){i.style.display=i.dataset.q.includes(v)?'':'none';});
  });
}
function mountAll(){
  /* Vision: Connectors page mount handled by vision-live-faults.js (reachable, attached) */
  render(document.querySelector('#connectors .sheet')||document.querySelector('#connectors')); // ASI
  document.querySelectorAll('[data-saved-sites-mount]').forEach(render); // Anthony/FreeChat
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountAll);else mountAll();
window.SAVED_SITES=SITES;window.renderSavedSites=render;
})();
