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
function cur(){try{return localStorage.getItem("vision_lang")||"en"}catch(e){return "en"}}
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
  try{localStorage.setItem("vision_lang",c)}catch(e){}
  setCookie(c);
  document.documentElement.lang=c;
  document.documentElement.dir=RTL[c]?"rtl":"ltr";
  var b=document.getElementById("vision-lang-btn");
  if(b)b.querySelector(".vl-name").textContent=nameOf(c)[1];
  if(reload)location.reload();}
function build(){
  var host=document.querySelector(".navright");if(!host||document.getElementById("vision-lang-btn"))return;
  var wrap=document.createElement("span");wrap.className="vl-wrap notranslate";
  wrap.innerHTML='<button type=button id=vision-lang-btn class=ghcat aria-haspopup=listbox aria-expanded=false '
    +'title="Language — '+LANGS.length+' languages">🌐 <span class=vl-name>'+nameOf(cur())[1]+'</span> ▾</button>'
    +'<div id=vision-lang-menu role=listbox aria-label="Choose language" hidden>'
    +'<div class=vl-head><b>🌐 Language</b><span>'+LANGS.length+' languages</span></div>'
    +'<input id=vision-lang-search type=search placeholder="Search language…" aria-label="Search language">'
    +'<div class=vl-pop></div><div class=vl-grid></div></div>';
  var get=host.querySelector(".get");host.insertBefore(wrap,get||null);
  var btn=wrap.querySelector("#vision-lang-btn"),menu=wrap.querySelector("#vision-lang-menu"),
      search=wrap.querySelector("#vision-lang-search"),pop=wrap.querySelector(".vl-pop"),grid=wrap.querySelector(".vl-grid");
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
  if(cur()!=="en"){document.documentElement.lang=cur();
    document.documentElement.dir=RTL[cur()]?"rtl":"ltr";loadTranslator();}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
window.VisionLang={count:LANGS.length,list:LANGS,apply:apply,current:cur};
})();
