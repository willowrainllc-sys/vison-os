/* NEWS LIVE — live widgets with their live platforms/channels playing.
   Official YouTube live embeds only (channel live_stream), muted autoplay on
   the main stage, tap-to-play facades elsewhere, broken channel auto-replaced
   by next in its switcher. TradingView ticker+chart, RSS auto-refresh,
   location-tailored local (permission, St. Charles MO fallback, coords stay
   in this browser — never sent to Vision/public; weather/map providers get
   rounded coords only because that is how weather/maps work). */
(function(){
'use strict';
var CH={
 bloomberg:{n:'Bloomberg TV',id:'UCIALMKvObZNtJ6AmdCLP7Lg'},
 cnbc:{n:'CNBC',id:'UCvJJ_dzjViJCoLf5uKUTwoA'},
 yahoo:{n:'Yahoo Finance',id:'UCEAZeUIeJs0IjQiqTCdVSIg'},
 schwab:{n:'Schwab Network',id:'UCqoSrYgusd8ZddtMoWhjHYA'},
 livenow:{n:'LiveNOW from FOX',id:'UCJg9wBPyKMNA5sRDnvzmkdg'},
 foxnews:{n:'Fox News',id:'UCXIJgqnII2ZOINSWNOGFThA'},
 sky:{n:'Sky News',id:'UCoMdktPbSTixAyNGwb-UYkQ'},
 abc:{n:'ABC News',id:'UCBi2mrWuNuyYy4gbM6fU18Q'},
 dw:{n:'DW News',id:'UCknLrEdhRCp1aegoMqRaCZg'},
 aljazeera:{n:'Al Jazeera English',id:'UCNye-wNBqNL5ZzHSJj3l8Bg'},
 nasa:{n:'NASA Live',id:'UCLA_DiR1FfKNvjuUpBHmylQ'},
 foxweather:{n:'FOX Weather',id:'UC1FbPiXx59_ltnFVx7IxWow'}
};
var WIDGETS=[
 {key:'stage',title:'📺 LIVE STAGE',src:'OFFICIAL YOUTUBE LIVE · MUTED AUTOPLAY · TAP 🔊 FOR SOUND',
  chans:['bloomberg','livenow','sky','cnbc','abc'],autoplay:true,feed:null},
 {key:'stocks',title:'📈 STOCKS LIVE',src:'CNBC MARKETS RSS · LIVE BUSINESS TV',
  chans:['bloomberg','cnbc','yahoo','schwab'],feed:'stocks'},
 {key:'political',title:'🏛 POLITICAL LIVE',src:'FOX NEWS POLITICS RSS · REPUBLICAN-LEANING · LIVE TV',
  chans:['livenow','foxnews','sky'],feed:'political'},
 {key:'tech',title:'🤖 TECH / AI LIVE',src:'BBC TECHNOLOGY RSS · LIVE SPACE/TECH TV',
  chans:['nasa','dw','sky','aljazeera'],feed:'tech'}
];
var FALLBACK={lat:38.79,lon:-90.50,city:'St. Charles',region:'MO',label:'St. Charles, MO',tailored:false};
var loc=FALLBACK;
try{var saved=JSON.parse(localStorage.getItem('vision-news-loc')||'null');
 if(saved&&saved.lat&&saved.lon)loc=saved;}catch(e){}
var players={},timers=[],mounted=false,ytReady=false,ytQueue=[];
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
var liveIds={};
function embedSrc(chanKey){
 var vid=liveIds[chanKey];
 var base=vid?'https://www.youtube-nocookie.com/embed/'+vid
   :'https://www.youtube-nocookie.com/embed/live_stream?channel='+CH[chanKey].id;
 return base+(vid?'?':'&')+'autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin);
}
function resolveLiveIds(){
 return Promise.race([fetch('/api/status?news=live',{cache:'no-store'}),new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'));},15000);})])
  .then(function(r){return r.ok?r.json():null;})
  .then(function(d){if(d&&d.channels)Object.keys(d.channels).forEach(function(k){
    if(d.channels[k]&&d.channels[k].videoId)liveIds[k]=d.channels[k].videoId;});})
  .catch(function(){})
  .then(function(){if(!Object.keys(liveIds).length&&!resolveLiveIds._retried){
    resolveLiveIds._retried=true;
    return new Promise(function(r){setTimeout(r,1500);}).then(resolveLiveIds);}});
}
function loadYT(){
 if(window.YT&&window.YT.Player){ytReady=true;ytQueue.splice(0).forEach(function(f){f();});return;}
 if(document.getElementById('yt-iframe-api'))return;
 var s=document.createElement('script');s.id='yt-iframe-api';s.src='https://www.youtube.com/iframe_api';
 s.onload=function(){var t=setInterval(function(){if(window.YT&&window.YT.Player){clearInterval(t);ytReady=true;
   ytQueue.splice(0).forEach(function(f){f();});}},150);setTimeout(function(){clearInterval(t);},8000);};
 document.head.appendChild(s);
}
function whenYT(f){if(ytReady||(window.YT&&window.YT.Player))f();else{ytQueue.push(f);loadYT();}}

function playerHTML(w){
 return '<div class="nl-chans" role="tablist" aria-label="'+esc(w.title)+' channels">'+
  w.chans.map(function(c,i){return '<button type="button" class="nl-chan'+(i===0?' on':'')+'" data-nl-chan="'+w.key+':'+c+'">'+esc(CH[c].n)+'</button>';}).join('')+'</div>'+
  '<div class="nl-player" id="nl-player-'+w.key+'"></div>'+
  '<div class="nl-pbar"><button type="button" class="nl-btn" data-nl-sound="'+w.key+'">🔊 SOUND</button>'+
  '<button type="button" class="nl-btn" data-nl-open="'+w.key+'">OPEN CHANNEL ↗</button>'+
  '<span class="nl-state" id="nl-state-'+w.key+'">ready</span></div>';
}
function setState(key,txt,cls){
 var s=document.getElementById('nl-state-'+key);if(s)s.textContent=txt;
 var b=document.querySelector('[data-nl-badge="'+key+'"]');
 if(b){b.textContent=txt.indexOf('PLAYING')===0?'● LIVE PLAYING':txt.indexOf('TAP')===0?'▶ TAP TO PLAY':'● LIVE';
  b.className='nl-live'+(cls?' '+cls:'');}
}
function facade(w,chanKey){
 var p=document.getElementById('nl-player-'+w.key);if(!p)return;
 var vid=liveIds[chanKey];
 p.innerHTML='<button type="button" class="nl-facade" data-nl-play="'+w.key+'" '+(vid?'style="background-image:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.65)),url(https://i.ytimg.com/vi/'+vid+'/hqdefault.jpg);background-size:cover;background-position:center"':'')+'><span><span class="play">▶</span>'+
  '<b>'+esc(CH[chanKey].n)+' — live</b><small>Official YouTube live channel · plays here, muted first</small></span></button>';
 setState(w.key,'TAP TO PLAY — '+CH[chanKey].n,'tap');
}
function play(w,chanKey,tried){
 tried=tried||[];
 var p=document.getElementById('nl-player-'+w.key);if(!p)return;
 players[w.key]={chan:chanKey,muted:true};
 document.querySelectorAll('[data-nl-chan^="'+w.key+':"]').forEach(function(b){
   b.classList.toggle('on',b.dataset.nlChan===w.key+':'+chanKey);});
 p.innerHTML='<iframe id="nl-iframe-'+w.key+'" title="'+esc(CH[chanKey].n)+' live" '+
  'allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen data-vision-embed="trusted" referrerpolicy="strict-origin-when-cross-origin" src="'+embedSrc(chanKey)+'"></iframe>';
 setState(w.key,'LOADING — '+CH[chanKey].n+'…');
 var settled=false;
 var failTimer=setTimeout(function(){if(!settled){settled=true;replaceBroken(w,chanKey,tried,'no play signal');}},14000);
 timers.push(failTimer);
 whenYT(function(){
   var fr=document.getElementById('nl-iframe-'+w.key);if(!fr)return;
   try{
     players[w.key].yt=new YT.Player(fr,{
       events:{
         onStateChange:function(e){
           if(e.data===YT.PlayerState.PLAYING){settled=true;clearTimeout(failTimer);
             var t='';try{t=players[w.key].yt.getVideoData().title||'';}catch(x){}
             setState(w.key,'PLAYING — '+(t?t.slice(0,64):CH[chanKey].n));}
           if(e.data===YT.PlayerState.PAUSED)setState(w.key,'PAUSED — tap player to resume','tap');
         },
         onError:function(e){if(!settled){settled=true;clearTimeout(failTimer);
           replaceBroken(w,chanKey,tried,'embed error '+e.data);}}
       }});
   }catch(x){/* iframe still plays muted via autoplay param */}
 });
}
function replaceBroken(w,chanKey,tried,why){
 tried=tried.concat(chanKey);
 var next=w.chans.filter(function(c){return tried.indexOf(c)<0;})[0];
 if(next){setState(w.key,CH[chanKey].n+' unavailable ('+why+') → '+CH[next].n,'tap');play(w,next,tried);}
 else{facade(w,w.chans[0]);setState(w.key,'ALL CHANNELS UNAVAILABLE — tap to retry','off');}
}
function widgetShell(key,title,src,inner){
 return '<section class="nl-w" data-nl-widget="'+key+'"><div class="nl-whead" data-nl-drag="'+key+'" title="Drag to move">'+
  '<span class="nl-live" data-nl-badge="'+key+'">● LIVE</span><h4>'+esc(title)+'</h4><span aria-hidden="true">⠿</span></div>'+
  '<div class="nl-src">'+esc(src)+'</div>'+inner+'<div class="nl-grip" data-nl-resize="'+key+'" title="Drag corner to resize"></div></section>';
}
function tickerSrc(){
 var cfg={symbols:[{proName:'FOREXCOM:SPXUSD',title:'S&P 500'},{proName:'FOREXCOM:NSXUSD',title:'Nasdaq 100'},
  {proName:'BITSTAMP:BTCUSD',title:'BTC'},{proName:'BITSTAMP:ETHUSD',title:'ETH'},
  {proName:'FX_IDC:EURUSD',title:'EUR/USD'},{proName:'NASDAQ:AAPL',title:'AAPL'},
  {proName:'NASDAQ:NVDA',title:'NVDA'},{proName:'NASDAQ:TSLA',title:'TSLA'}],
  showSymbolLogo:true,isTransparent:true,displayMode:'adaptive',colorTheme:'dark',locale:'en'};
 return 'https://www.tradingview.com/embed-widget/ticker-tape/?locale=en#'+encodeURIComponent(JSON.stringify(cfg));
}
function chartSrc(sym){
 return 'https://www.tradingview.com/widgetembed/?symbol='+encodeURIComponent(sym)+
  '&interval=15&theme=dark&style=1&locale=en&hide_side_toolbar=0';
}
function mapSrc(){
 var d=0.14;
 return 'https://www.openstreetmap.org/export/embed.html?bbox='+(loc.lon-d)+'%2C'+(loc.lat-d*0.7)+'%2C'+
  (loc.lon+d)+'%2C'+(loc.lat+d*0.7)+'&layer=mapnik&marker='+loc.lat+'%2C'+loc.lon;
}
function localLinks(){
 var q=encodeURIComponent(loc.city+(loc.region?' '+loc.region:''));
 return '<div class="nl-links">'+
  '<a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s" href="https://www.google.com/maps/@'+loc.lat+','+loc.lon+',11z/data=!5m1!1e1">🚦 Traffic near '+esc(loc.city)+' ↗</a>'+
  '<a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s" href="https://news.google.com/search?q='+q+'%20local%20news&hl=en-US&gl=US&ceid=US:en">'+esc(loc.city)+' headlines ↗</a>'+
  '<a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s" href="https://www.eventbrite.com/d/'+q+'/events/">🎟 Events in '+esc(loc.city)+' ↗</a>'+
  '<a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s" href="https://www.ticketmaster.com/search?q='+q+'">🎤 Concerts/games ↗</a>'+
  '<a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s" href="https://www.openstreetmap.org/?mlat='+loc.lat+'&mlon='+loc.lon+'#map=12/'+loc.lat+'/'+loc.lon+'">🗺 Open map ↗</a></div>';
}
function localHTML(){
 return widgetShell('local','📍 LOCAL LIVE — '+loc.label.toUpperCase(),
  (loc.tailored?'TAILORED TO YOUR LOCATION (THIS BROWSER ONLY)':'FALLBACK: ST. CHARLES, MO · TAP USE MY LOCATION TO TAILOR'),
  '<div class="nl-chans"><button type="button" class="nl-btn hot" id="nlUseLoc">◎ USE MY LOCATION</button>'+
  (loc.tailored?'<button type="button" class="nl-btn" id="nlClearLoc">CLEAR LOCATION</button>':'')+
  '<span class="nl-state" id="nlLocState">'+(loc.tailored?'tailored · coords stay in this browser':'showing St. Charles, MO')+'</span></div>'+
  '<div class="nl-wx" id="nlWx"><span class="big">--°</span><span><span class="cond">Loading weather…</span><small>Open-Meteo live</small></span></div>'+
  '<div class="nl-hours" id="nlHours"></div>'+
  '<div class="nl-map"><iframe id="nlMap" title="Local map" loading="lazy" data-vision-embed="trusted" referrerpolicy="strict-origin-when-cross-origin" src="'+mapSrc()+'"></iframe></div>'+
  '<div id="nlLocalLinks">'+localLinks()+'</div>'+
  '<ul class="nl-headlines" id="hy-local"><li>Loading local headlines…</li></ul>'+
  '<div class="nl-note">Privacy: location is asked only when you tap, rounded to ~1 km, kept in this browser (localStorage), never sent to Vision or made public. Weather/map providers receive the rounded coordinates to answer. Clear anytime.</div>');
}
function buildHTML(){
 var stage=WIDGETS[0],rest=WIDGETS.slice(1);
 return '<div class="nl-wrap" id="visionNewsLive">'+
  '<div class="nl-headline-ticker" id="hyTicker">● NEWS LIVE — live channels playing + publisher RSS headlines</div>'+
  '<div class="nl-tickerbar"><iframe title="TradingView ticker tape" loading="lazy" data-vision-embed="trusted" referrerpolicy="strict-origin-when-cross-origin" src="'+tickerSrc()+'"></iframe></div>'+
  '<div class="nl-grid"><div class="nl-col">'+
   widgetShell(stage.key,stage.title,stage.src,playerHTML(stage))+
   widgetShell('chart','📊 MARKET CHART LIVE','TRADINGVIEW EMBED · DELAYED DATA MAY APPLY',
     '<div class="nl-chans">'+[['FOREXCOM:SPXUSD','S&P 500'],['NASDAQ:NDX','Nasdaq'],['BITSTAMP:BTCUSD','BTC'],['NASDAQ:NVDA','NVDA']]
       .map(function(s,i){return '<button type="button" class="nl-chan'+(i===0?' on':'')+'" data-nl-sym="'+s[0]+'">'+s[1]+'</button>';}).join('')+'</div>'+
     '<div class="nl-pbar"><a class="nl-btn" href="#page/trading" style="text-decoration:none">OPEN IN VISION TRADING →</a></div><div class="nl-chart"><iframe id="hyTv" title="TradingView chart" loading="lazy" data-vision-embed="trusted" referrerpolicy="strict-origin-when-cross-origin" src="'+chartSrc('FOREXCOM:SPXUSD')+'"></iframe></div>')+
   rest.map(function(w){return widgetShell(w.key,w.title,w.src,playerHTML(w)+
     '<ul class="nl-headlines" id="hy-'+w.feed+'"><li>Loading real headlines…</li></ul>');}).join('')+
  '</div><div class="nl-col">'+localHTML()+
   widgetShell('world','🌍 WORLD LIVE','OFFICIAL INTERNATIONAL LIVE CHANNELS',
     playerHTML({key:'world',title:'World',chans:['sky','dw','aljazeera','abc']}))+
   widgetShell('weather','🌦 WEATHER LIVE','FOX WEATHER OFFICIAL LIVE · LOCAL WEATHER IN LOCAL WIDGET',
     playerHTML({key:'weather',title:'Weather',chans:['foxweather','sky']}))+
  '</div></div>'+
  '<div class="nl-pbar"><button type="button" class="nl-btn hot" id="nlUpdateNow">↻ UPDATE NOW</button><button type="button" class="nl-btn" id="nlResetLayout">RESET WIDGET LAYOUT</button>'+
  '<span class="nl-state" id="nlRssState">Relevant headlines + article images · updates every 2 hours · drag headers · corner resize</span></div></div>';
}
/* RSS — relevant headlines w/ matching article thumbnails, 2h cycle */
function relTime(d){var t=Date.parse(d);if(!t)return d;var m=Math.max(0,Math.round((Date.now()-t)/60000));
 if(m<60)return m+'m ago';var h=Math.round(m/60);if(h<48)return h+'h ago';return Math.round(h/24)+'d ago';}
function loadNews(){
 fetch('/api/status?news=1',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
  var first='';
  Object.keys(d.feeds||{}).forEach(function(k){
   var el=document.getElementById('hy-'+k);if(!el)return;
   var f=d.feeds[k];
   if(!f.ok||!f.items.length){el.innerHTML='<li>Feed unavailable right now — honest empty, auto-retry on the 2-hour cycle.</li>';return;}
   if(!first)first=f.items[0].title;
   el.innerHTML=f.items.map(function(it){
    var when=it.date?relTime(it.date):'';
    var thumb=it.image?'<img class="nl-thumb" loading="lazy" referrerpolicy="no-referrer" alt="" src="'+esc(it.image)+'" onerror="this.remove()">'
      :'<span class="nl-thumb nl-thumb-none" aria-hidden="true">●</span>';
    return '<li><a class="nl-story" href="'+esc(it.link)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="External site — your own login, never Anthony’s/team’s">'+thumb+
     '<span class="nl-story-t">'+esc(it.title)+'<small>'+esc(f.label)+(when?' · '+esc(when):'')+'</small></span></a></li>';}).join('');
  });
  var t=document.getElementById('hyTicker');
  if(t&&first)t.textContent='● NEWS LIVE — '+first+' · updated '+new Date(d.fetched_at||Date.now()).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Chicago'})+' CT · refreshes every 2 hours';
  var rs=document.getElementById('nlRssState');
  var ct=function(x){return new Date(x).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Chicago'})+' CT'};
  if(rs)rs.textContent='Updated '+ct(Date.now())+' · next relevant update '+(d.next_update_at?ct(d.next_update_at):'in 2h')+' · images + live channels · drag headers · corner resize';
 }).catch(function(){
  ['stocks','political','tech','local'].forEach(function(k){var el=document.getElementById('hy-'+k);
   if(el)el.innerHTML='<li>News API unreachable — honest empty, auto-retry on the 2-hour cycle.</li>';});
 });
}
/* Weather (Open-Meteo, no key) */
var WX={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog',51:'Drizzle',53:'Drizzle',
 55:'Drizzle',61:'Rain',63:'Rain',65:'Heavy rain',66:'Freezing rain',67:'Freezing rain',71:'Snow',73:'Snow',
 75:'Heavy snow',77:'Snow grains',80:'Showers',81:'Showers',82:'Heavy showers',85:'Snow showers',
 86:'Snow showers',95:'Thunderstorm',96:'Storm + hail',99:'Storm + hail'};
function loadWeather(){
 var url='https://api.open-meteo.com/v1/forecast?latitude='+loc.lat+'&longitude='+loc.lon+
  '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m'+
  '&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max'+
  '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=2';
 fetch(url).then(function(r){return r.json();}).then(function(d){
  var c=d.current||{},el=document.getElementById('nlWx');if(!el)return;
  var day=d.daily||{};
  el.innerHTML='<span class="big">'+Math.round(c.temperature_2m)+'°F</span><span><span class="cond">'+
   esc(WX[c.weather_code]||'—')+' · '+esc(loc.label)+'</span><small>Feels '+Math.round(c.apparent_temperature)+
   '° · wind '+Math.round(c.wind_speed_10m)+' mph · H '+Math.round((day.temperature_2m_max||[])[0])+
   '° / L '+Math.round((day.temperature_2m_min||[])[0])+'° · precip '+
   ((day.precipitation_probability_max||[])[0]||0)+'%</small><small>Open-Meteo live · '+
   esc(String(c.time||'').replace('T',' '))+' local</small></span>';
  var h=document.getElementById('nlHours'),now=Date.now(),out=[];
  (d.hourly&&d.hourly.time||[]).forEach(function(t,i){
   if(out.length>=8)return;
   if(new Date(t).getTime()>=now-3600000)
    out.push('<div class="nl-hour">'+esc(t.slice(11,16))+'<b>'+Math.round(d.hourly.temperature_2m[i])+'°</b>'+
     esc(WX[d.hourly.weather_code[i]]||'')+'</div>');
  });
  if(h)h.innerHTML=out.join('');
 }).catch(function(){var el=document.getElementById('nlWx');
  if(el)el.innerHTML='<span class="big">--°</span><span><span class="cond">Weather unavailable</span><small>honest empty — retry on reopen</small></span>';});
}
function refreshLocal(){
 var wrap=document.querySelector('[data-nl-widget="local"]');
 if(wrap){var tmp=document.createElement('div');tmp.innerHTML=localHTML();
  wrap.replaceWith(tmp.firstChild);bindLocal();applySavedRect('local');}
 loadWeather();loadNews();
}
function bindLocal(){
 var b=document.getElementById('nlUseLoc');
 if(b)b.onclick=function(){
  var st=document.getElementById('nlLocState');
  if(!navigator.geolocation){if(st)st.textContent='geolocation not supported — St. Charles fallback';return;}
  if(st)st.textContent='asking location permission…';
  navigator.geolocation.getCurrentPosition(function(pos){
   var lat=Math.round(pos.coords.latitude*100)/100,lon=Math.round(pos.coords.longitude*100)/100;
   loc={lat:lat,lon:lon,city:'Your area',region:'',label:'Your area',tailored:true};
   /* reverse geocode in-browser; rounded coords go to OpenStreetMap Nominatim only */
   fetch('https://nominatim.openstreetmap.org/reverse?lat='+lat+'&lon='+lon+'&format=jsonv2&zoom=10')
    .then(function(r){return r.json();}).then(function(g){
      var a=(g&&g.address)||{};
      var city=a.city||a.town||a.village||a.county;
      if(city){loc.city=city;loc.region=a.state||'';
        loc.label=city+(loc.region?', '+loc.region:'');}
    }).catch(function(){}).then(function(){
      try{localStorage.setItem('vision-news-loc',JSON.stringify(loc));}catch(e){}
      refreshLocal();
    });
  },function(err){
   if(st)st.textContent='location '+(err&&err.code===1?'denied':'unavailable')+' — St. Charles, MO fallback stays';
  },{timeout:10000,maximumAge:600000});
 };
 var c=document.getElementById('nlClearLoc');
 if(c)c.onclick=function(){try{localStorage.removeItem('vision-news-loc');}catch(e){}loc=FALLBACK;refreshLocal();};
}
/* move/resize (news widgets only; orb/sidebar untouched) */
function savedRects(){try{return JSON.parse(localStorage.getItem('vision-news-layout')||'{}');}catch(e){return{};}}
function saveRect(key,r){var all=savedRects();all[key]=r;
 try{localStorage.setItem('vision-news-layout',JSON.stringify(all));}catch(e){}}
function applySavedRect(key){
 var r=savedRects()[key],el=document.querySelector('[data-nl-widget="'+key+'"]');
 if(!r||!el)return;
 el.classList.add('nl-free');
 el.style.left=r.x+'px';el.style.top=r.y+'px';el.style.width=r.w+'px';el.style.height=r.h+'px';
}
function bindDragResize(root){
 root.addEventListener('pointerdown',function(e){
  var drag=e.target.closest('[data-nl-drag]'),grip=e.target.closest('[data-nl-resize]');
  if(!drag&&!grip)return;
  if(e.target.closest('button,a'))return;
  var key=(drag||grip).dataset.nlDrag||(grip||drag).dataset.nlResize;
  var el=root.querySelector('[data-nl-widget="'+key+'"]');if(!el)return;
  var r=el.getBoundingClientRect();
  if(!el.classList.contains('nl-free')){
    el.classList.add('nl-free');
    el.style.left=r.left+'px';el.style.top=r.top+'px';el.style.width=r.width+'px';el.style.height=r.height+'px';
    r=el.getBoundingClientRect();
  }
  el.style.zIndex=70+Math.floor(Date.now()/1000)%20;
  var sx=e.clientX,sy=e.clientY,orig={x:r.left,y:r.top,w:r.width,h:r.height};
  e.preventDefault();
  function move(ev){
   if(drag){el.style.left=Math.max(0,orig.x+ev.clientX-sx)+'px';
     el.style.top=Math.max(0,orig.y+ev.clientY-sy)+'px';}
   else{el.style.width=Math.max(280,orig.w+ev.clientX-sx)+'px';
     el.style.height=Math.max(160,orig.h+ev.clientY-sy)+'px';}
  }
  function up(){
   removeEventListener('pointermove',move);removeEventListener('pointerup',up);
   var b=el.getBoundingClientRect();
   saveRect(key,{x:Math.round(b.left),y:Math.round(b.top),w:Math.round(b.width),h:Math.round(b.height)});
  }
  addEventListener('pointermove',move);addEventListener('pointerup',up);
 });
}
function mount(){
 var host=document.getElementById('visionNewsLiveHost');if(!host)return;
 if(host.querySelector('#visionNewsLive'))return;
 timers.forEach(clearInterval);timers=[];players={};mounted=true;host.innerHTML=buildHTML();
 var root=host;
 var autoAll=WIDGETS.concat([{key:'world',chans:['sky','dw','aljazeera','abc']},
   {key:'weather',chans:['foxweather','sky']}]);
 autoAll.forEach(function(w){setState(w.key,'LOADING — '+CH[w.chans[0]].n+'…');});
 resolveLiveIds().then(function(){
   autoAll.forEach(function(w,i){
     timers.push(setTimeout(function(){if(!document.getElementById('nl-player-'+w.key))return;if(w.key==='stage')play(w,w.chans[0]);else facade(w,w.chans[0]);},i*300));
   });
 });
 var all=WIDGETS.concat([{key:'world',chans:['sky','dw','aljazeera','abc']},
   {key:'weather',chans:['foxweather','sky']}]);
 root.addEventListener('click',function(e){
  var ch=e.target.closest('[data-nl-chan]');
  if(ch){var parts=ch.dataset.nlChan.split(':');
    var w=all.filter(function(x){return x.key===parts[0];})[0];if(w)play(w,parts[1]);return;}
  var pl=e.target.closest('[data-nl-play]');
  if(pl){var w2=all.filter(function(x){return x.key===pl.dataset.nlPlay;})[0];
    if(w2)play(w2,(players[w2.key]&&players[w2.key].chan)||w2.chans[0]);return;}
  var so=e.target.closest('[data-nl-sound]');
  if(so){var k=so.dataset.nlSound,p=players[k];
    if(p&&p.yt){try{if(p.muted){p.yt.unMute();p.yt.setVolume(80);p.muted=false;so.textContent='🔇 MUTE';}
      else{p.yt.mute();p.muted=true;so.textContent='🔊 SOUND';}}catch(x){}}
    else setState(k,'TAP TO PLAY first, then SOUND','tap');return;}
  var op=e.target.closest('[data-nl-open]');
  if(op){var p2=players[op.dataset.nlOpen];
    var ck=(p2&&p2.chan)||'bloomberg';
    if(window.__visionOpenInApp)window.__visionOpenInApp('https://www.youtube.com/channel/'+CH[ck].id+'/live','● '+CH[ck].n+' LIVE · IN-APP');return;}
  var sym=e.target.closest('[data-nl-sym]');
  if(sym){document.querySelectorAll('[data-nl-sym]').forEach(function(b){b.classList.toggle('on',b===sym);});
    var tv=document.getElementById('hyTv');if(tv)tv.src=chartSrc(sym.dataset.nlSym);return;}
  if(e.target.id==='nlUpdateNow'){loadNews();loadWeather();return;}
  if(e.target.id==='nlResetLayout'){
    try{localStorage.removeItem('vision-news-layout');}catch(x){}
    root.querySelectorAll('.nl-w.nl-free').forEach(function(el){el.classList.remove('nl-free');
      el.style.cssText='';});}
 });
 bindDragResize(root);bindLocal();
 Object.keys(savedRects()).forEach(applySavedRect);
 loadNews();loadWeather();
 timers.push(setInterval(function(){if(!document.hidden&&document.getElementById('visionNewsLive'))loadNews();},7200000)); /* 2h relevant cycle */
 timers.push(setInterval(function(){if(!document.hidden&&document.getElementById('visionNewsLive'))loadWeather();},900000));
}
function unmount(){mounted=false;players={};timers.forEach(clearInterval);timers=[];}
setInterval(function(){var h=document.getElementById('visionNewsLiveHost');
 if(h&&!h.querySelector('#visionNewsLive'))mount();},700);
addEventListener('hashchange',function(){setTimeout(mount,120);});
window.__visionNewsLive={mount:mount,unmount:unmount,channels:CH,
 state:function(){return {mounted:mounted,loc:loc.label,tailored:loc.tailored,
   players:Object.keys(players).map(function(k){return k+':'+players[k].chan;})};}};
})();
