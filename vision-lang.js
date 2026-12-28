/* Vision professional language picker — every language, one button.
   Custom menu; full-page translation via Google Translate element (public page text only).
   Choice persists (localStorage + googtrans cookie). RTL languages flip direction. */
(function(){
"use strict";
var LANGS=[["en","English","English"],["es","Español","Spanish"],["fr","Français","French"],["de","Deutsch","German"],
["it","Italiano","Italian"],["pt","Português","Portuguese"],["nl","Nederlands","Dutch"],["ru","Русский","Russian"],
["uk","Українська","Ukrainian"],["pl","Polski","Polish"],["cs","Čeština","Czech"],["sk","Slovenčina","Slovak"],
["hu","Magyar","Hungarian"],["ro","Română","Romanian"],["bg","Български","Bulgarian"],["hr","Hrvatski","Croatian"],
["sr","Српски","Serbian"],["bs","Bosanski","Bosnian"],["sl","Slovenščina","Slovenian"],["mk","Македонски","Macedonian"],
["sq","Shqip","Albanian"],["el","Ελληνικά","Greek"],["tr","Türkçe","Turkish"],["ar","العربية","Arabic"],
["he","עברית","Hebrew"],["fa","فارسی","Persian"],["ur","اردو","Urdu"],["ps","پښتو","Pashto"],
["ku","Kurdî","Kurdish"],["hi","हिन्दी","Hindi"],["bn","বাংলা","Bengali"],["pa","ਪੰਜਾਬੀ","Punjabi"],
["gu","ગુજરાતી","Gujarati"],["mr","मराठी","Marathi"],["kn","ಕನ್ನಡ","Kannada"],["ml","മലയാളം","Malayalam"],
["ta","தமிழ்","Tamil"],["te","తెలుగు","Telugu"],["or","ଓଡ଼ିଆ","Odia"],["as","অসমীয়া","Assamese"],
["ne","नेपाली","Nepali"],["si","සිංහල","Sinhala"],["my","မြန်မာ","Burmese"],["km","ខ្មែរ","Khmer"],
["lo","ລາວ","Lao"],["th","ไทย","Thai"],["vi","Tiếng Việt","Vietnamese"],["id","Bahasa Indonesia","Indonesian"],
["ms","Bahasa Melayu","Malay"],["fil","Filipino","Filipino"],["jv","Basa Jawa","Javanese"],["su","Basa Sunda","Sundanese"],
["sw","Kiswahili","Swahili"],["ha","Hausa","Hausa"],["yo","Yorùbá","Yoruba"],["ig","Igbo","Igbo"],
["am","አማርኛ","Amharic"],["so","Soomaali","Somali"],["zu","isiZulu","Zulu"],["xh","isiXhosa","Xhosa"],
["af","Afrikaans","Afrikaans"],["st","Sesotho","Sesotho"],["mg","Malagasy","Malagasy"],["haw","ʻŌlelo Hawaiʻi","Hawaiian"],
["mi","Te Reo Māori","Maori"],["sm","Gagana Sāmoa","Samoan"],["to","Lea Faka-Tonga","Tongan"],["fj","Vosa Vakaviti","Fijian"],
["zh-CN","简体中文","Chinese (Simplified)"],["zh-TW","繁體中文","Chinese (Traditional)"],["ja","日本語","Japanese"],["ko","한국어","Korean"],
["mn","Монгол","Mongolian"],["kk","Қазақша","Kazakh"],["uz","Oʻzbekcha","Uzbek"],["az","Azərbaycanca","Azerbaijani"],
["ka","ქართული","Georgian"],["hy","Հայերեն","Armenian"],["be","Беларуская","Belarusian"],["lt","Lietuvių","Lithuanian"],
["lv","Latviešu","Latvian"],["et","Eesti","Estonian"],["fi","Suomi","Finnish"],["sv","Svenska","Swedish"],
["no","Norsk","Norwegian"],["da","Dansk","Danish"],["is","Íslenska","Icelandic"],["ga","Gaeilge","Irish"],
["cy","Cymraeg","Welsh"],["eu","Euskara","Basque"],["ca","Català","Catalan"],["gl","Galego","Galician"],
["mt","Malti","Maltese"],["lb","Lëtzebuergesch","Luxembourgish"],["fy","Frysk","Frisian"],["eo","Esperanto","Esperanto"],
["la","Latina","Latin"],["sa","संस्कृतम्","Sanskrit"],["yi","ייִדיש","Yiddish"],["ht","Kreyòl Ayisyen","Haitian Creole"],
["qu","Runasimi","Quechua"],["ay","Aymar Aru","Aymara"],["gn","Avañeʼẽ","Guarani"],["wo","Wolof","Wolof"],
["ln","Lingála","Lingala"],["rw","Ikinyarwanda","Kinyarwanda"],["ug","ئۇيغۇرچە","Uyghur"],["bo","བོད་སྐད","Tibetan"],
["dz","རྫོང་ཁ","Dzongkha"],["tg","Тоҷикӣ","Tajik"],["tk","Türkmençe","Turkmen"],["ky","Кыргызча","Kyrgyz"],
["tt","Татарча","Tatar"],["ba","Башҡортса","Bashkir"],["ce","Нохчийн","Chechen"],["cv","Чӑвашла","Chuvash"],
["mhr","Марий йылме","Mari"],["udm","Удмурт","Udmurt"],["sah","Саха тыла","Yakut"],["tyv","Тыва дыл","Tuvan"],
["alt","Алтай тил","Altai"],["bxr","Буряад","Buryat"],["xal","Хальмг","Kalmyk"],["kbd","Адыгэбзэ","Kabardian"],
["ady","Адыгабзэ","Adyghe"],["av","Авар","Avar"],["lez","Лезги","Lezgin"],["dar","Даргин","Dargin"],
["lbe","Лакку","Lak"],["tab","Табасаран","Tabasaran"],["nog","Ногай","Nogai"],["krc","Къарачай","Karachay"],
["crh","Qırımtatarca","Crimean Tatar"],["gag","Gagauzça","Gagauz"],["kdr","Къырымчах","Krymchak"]];
var RTL={ar:1,he:1,fa:1,ur:1,ps:1,ug:1,yi:1};
var POPULAR=["en","es","fr","de","pt","ar","hi","zh-CN","ja","ko","ru","it"];
function saved(){try{return localStorage.getItem("vision_lang_manual")==="1"?localStorage.getItem("vision_lang"):null}catch(e){return null}}
function detect(){
  var prefs=[];try{prefs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"])}catch(e){prefs=["en"]}
  var codes={};LANGS.forEach(function(l){codes[l[0].toLowerCase()]=l[0]});
  var alias={tl:"fil","zh-hans":"zh-CN","zh-hant":"zh-TW","zh-hk":"zh-TW","zh-mo":"zh-TW",nb:"no",nn:"no","pt-br":"pt","es-419":"es","in":"id",iw:"he",ji:"yi"};
  for(var i=0;i<prefs.length;i++){var raw=String(prefs[i]||"").toLowerCase().replace("_","-");if(!raw)continue;
    if(codes[raw])return codes[raw];
    if(alias[raw])return alias[raw];
    var base=raw.split("-")[0];
    if(base==="zh")return /-(tw|hk|mo|hant)/.test(raw)?"zh-TW":"zh-CN";
    if(codes[base])return codes[base];
    if(alias[base])return alias[base];}
  return "en";}
function cur(){return saved()||detect()}
function nameOf(c){for(var i=0;i<LANGS.length;i++)if(LANGS[i][0]===c)return LANGS[i];return LANGS[0]}
function setCookie(c){var v=c==="en"?"":("/en/"+c);
  document.cookie="googtrans="+v+";path=/;max-age="+(c==="en"?0:31536000);
  document.cookie="googtrans=;path=/;domain=.anthonyasi.com;max-age=0";/* isolation: never share cookies across subdomains */}
function loadTranslator(){
  if(document.getElementById("vision-gt-script"))return;
  var d=document.createElement("div");d.id="vision-gt";d.style.display="none";document.body.appendChild(d);
  window.googleTranslateElementInit=function(){
    new google.translate.TranslateElement({pageLanguage:"en",autoDisplay:false},"vision-gt");};
  var s=document.createElement("script");s.id="vision-gt-script";
  s.src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  document.body.appendChild(s);}
function apply(c,reload){
  if(c==="auto"){try{localStorage.removeItem("vision_lang");localStorage.removeItem("vision_lang_manual")}catch(e){}
    c=detect();}
  else{try{localStorage.setItem("vision_lang",c);localStorage.setItem("vision_lang_manual","1")}catch(e){}}
  setCookie(c);
  document.documentElement.lang=c;
  document.documentElement.dir=RTL[c]?"rtl":"ltr";
  var b=document.getElementById("vision-lang-btn");
  if(b)b.querySelector(".vl-name").textContent=nameOf(c)[1];
  if(reload)location.reload();}
function injectCss(){
  if(document.getElementById("vision-lang-css"))return;
  var st=document.createElement("style");st.id="vision-lang-css";
  st.textContent=[
   ".vl-wrap{position:relative;display:inline-block;font-family:system-ui,sans-serif}",
   ".vl-fixed{position:fixed;left:18px;bottom:18px;z-index:2147482999}",
   "#vision-lang-btn{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:10px 14px;border-radius:99px;border:2px solid #d8ff3d!important;background:radial-gradient(circle at 30% 25%,#3b2a6e,#050607 75%);color:#f7f8f2;font:800 14px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 30px rgba(0,0,0,.7),0 0 22px rgba(139,61,255,.55),inset 0 1px 0 rgba(255,255,255,.6)}",
   "#vision-lang-btn .vl-globe{font-size:17px}#vision-lang-btn:focus-visible{outline:3px solid #22d3ee;outline-offset:3px}",
   "#vision-lang-menu{position:absolute;left:0;bottom:calc(100% + 10px);width:min(340px,calc(100vw - 36px));max-height:min(70dvh,560px);overflow:auto;border-radius:22px;padding:14px;color:#f7f8f2;background:linear-gradient(165deg,rgba(34,20,72,.98),rgba(5,6,7,.99) 65%);border:1px solid rgba(216,255,61,.55);box-shadow:0 30px 80px rgba(0,0,0,.8),0 0 36px rgba(139,61,255,.45);backdrop-filter:blur(20px) saturate(1.4)}",
   ".navright #vision-lang-menu{left:auto;right:0;top:calc(100% + 10px);bottom:auto}",
   ".vl-head{display:flex;justify-content:space-between;align-items:center;color:#f7f8f2;font-size:15px;margin-bottom:10px}.vl-head span{color:#dbe2ef;font-size:11px;font-weight:800}",
   "#vision-lang-search{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:13px;border:1px solid rgba(255,255,255,.35);background:rgba(5,6,7,.92);color:#f7f8f2;font-size:14px;margin-bottom:10px}",
   "#vision-lang-search::placeholder{color:#dbe2ef;opacity:1}",
   ".vl-auto{width:100%;text-align:left;padding:12px 13px;margin-bottom:10px;border-radius:14px;border:1px solid #d8ff3d;background:linear-gradient(90deg,rgba(216,255,61,.22),rgba(20,224,200,.16));color:#f7f8f2;cursor:pointer;font:800 13.5px system-ui,sans-serif}",
   ".vl-auto small{display:block;color:#dbe2ef;font-weight:700;margin-top:2px}",
   ".vl-pop,.vl-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}.vl-grid{margin-top:7px}",
   ".vl-item{text-align:left;padding:9px 11px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#f7f8f2;cursor:pointer;font-family:system-ui,sans-serif}",
   ".vl-item b{display:block;font-size:13.5px}.vl-item small{display:block;color:#c9d2e4;font-size:11px;margin-top:1px}",
   ".vl-item.on{border-color:#d8ff3d;background:rgba(216,255,61,.18)}",
   "@media(max-width:520px){.vl-fixed{left:12px;bottom:12px}#vision-lang-btn{min-height:42px;padding:9px 12px;font-size:13px}}"
  ].join("");
  document.head.appendChild(st);}
function build(){
  injectCss();
  if(document.getElementById("vision-lang-btn"))return;
  var host=document.querySelector(".navright");
  var wrap=document.createElement("span");wrap.className="vl-wrap notranslate";
  wrap.innerHTML='<button type=button id=vision-lang-btn class=ghcat aria-haspopup=listbox aria-expanded=false '
    +'title="Language — auto matches your phone/computer, or pick"> <span class=vl-globe aria-hidden=true>🌐</span> <span class=vl-name>'+nameOf(cur())[1]+'</span> v</button>'
    +'<div id=vision-lang-menu role=listbox aria-label="Choose language" hidden>'
    +'<div class=vl-head><b>🌐 Language</b><span>'+LANGS.length+' languages</span></div>'
    +'<button type=button class=vl-auto id=vision-lang-auto>Auto — match my phone / computer<small>Detected: '+nameOf(detect())[1]+' ('+detect()+')'+(saved()?' · manual choice saved':' · active now')+'</small></button>'
    +'<input id=vision-lang-search type=search placeholder="Search language…" aria-label="Search language">'
    +'<div class=vl-pop></div><div class=vl-grid></div></div>';
  if(host){var get=host.querySelector(".get");host.insertBefore(wrap,get||null);}
  else{wrap.classList.add("vl-fixed");document.body.appendChild(wrap);}
  var btn=wrap.querySelector("#vision-lang-btn"),menu=wrap.querySelector("#vision-lang-menu"),
      search=wrap.querySelector("#vision-lang-search"),pop=wrap.querySelector(".vl-pop"),grid=wrap.querySelector(".vl-grid");
  wrap.querySelector("#vision-lang-auto").onclick=function(){apply("auto",true)};
  function item(l){var b=document.createElement("button");b.type="button";b.className="vl-item"+(l[0]===cur()?" on":"");
    b.setAttribute("role","option");b.dataset.code=l[0];
    b.innerHTML="<b>"+l[1]+"</b><small>"+l[2]+(l[0]===cur()?" ✓":"")+"</small>";
    b.onclick=function(){apply(l[0],true)};return b;}
  POPULAR.forEach(function(c){pop.appendChild(item(nameOf(c)))});
  LANGS.forEach(function(l){grid.appendChild(item(l))});
  function toggle(open){menu.hidden=!open;btn.setAttribute("aria-expanded",String(open));
    if(open)setTimeout(function(){search.focus()},30);}
  btn.onclick=function(e){e.stopPropagation();toggle(menu.hidden)};
  menu.onclick=function(e){e.stopPropagation()};
  document.addEventListener("click",function(){toggle(false)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")toggle(false)});
  search.oninput=function(){var q=search.value.trim().toLowerCase();
    grid.querySelectorAll(".vl-item").forEach(function(b){var l=nameOf(b.dataset.code);
      b.style.display=(!q||l[1].toLowerCase().includes(q)||l[2].toLowerCase().includes(q)||l[0].toLowerCase()===q)?"":"none";});
    pop.style.display=q?"none":"";};
  var c0=cur();
  document.documentElement.lang=c0;
  document.documentElement.dir=RTL[c0]?"rtl":"ltr";
  if(c0!=="en"){setCookie(c0);loadTranslator();}
  else if(!saved()){setCookie("en");}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
window.VisionLang={count:LANGS.length,list:LANGS,apply:apply,current:cur,detect:detect,saved:saved};
})();
