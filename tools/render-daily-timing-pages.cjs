/* Render current-day Rahu Kaal and Choghadiya into raw HTML for fast first paint and crawlers. */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
global.window = global;
eval(fs.readFileSync(path.join(root, 'assets/js/cities.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'assets/js/calculations.js'), 'utf8'));
const CITIES = global.PANCHANG_CITIES;
const HI_CH = global.PanchangCalculations.choghadiyaHindi;
const dateParts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
const dparts = Object.fromEntries(dateParts.map(x => [x.type, x.value]));
const today = `${dparts.year}-${dparts.month}-${dparts.day}`;
function addDays(iso, n) { const [y,m,d]=iso.split('-').map(Number); const x=new Date(Date.UTC(y,m-1,d+n,12)); return x.toISOString().slice(0,10); }
function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function time(d, hi) { return new Intl.DateTimeFormat(hi?'hi-IN':'en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true}).format(d); }
function dateLabel(iso, hi) { return new Intl.DateTimeFormat(hi?'hi-IN':'en-IN',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(`${iso}T12:00:00Z`)); }
function weekday(iso, hi) { const [y,m,d]=iso.split('-').map(Number); return global.PanchangCalculations.weekdays[hi?'hi':'en'][new Date(Date.UTC(y,m-1,d)).getUTCDay()]; }
function duration(a,b,hi) { const mins=Math.round((b-a)/60000); const h=Math.floor(mins/60),m=mins%60; return `${h?`${h} ${hi?'घंटे':'h'} `:''}${m} ${hi?'मिनट':'min'}`; }
function labels(hi) { return hi ? {city:'शहर',date:'तारीख',calculate:'समय की गणना करें',sunrise:'सूर्योदय',sunset:'सूर्यास्त',weekday:'वार',duration:'अवधि',day:'दिन का चौघड़िया',night:'रात का चौघड़िया',quality:'परंपरागत श्रेणी',good:'शुभ',avoid:'परंपरा अनुसार वर्जित',note:'दिन और रात को अलग-अलग आठ बराबर भागों में बाँटा जाता है। यह वेबसाइट चर को शुभ मानने वाली Drik-style श्रेणी अपनाती है; क्षेत्रीय परंपराओं में अंतर हो सकता है।',rahuNote:'दिन के प्रकाश को आठ बराबर भागों में बाँटकर वार के अनुसार राहु काल चुना जाता है।'} : {city:'City',date:'Date',calculate:'Calculate timing',sunrise:'Sunrise',sunset:'Sunset',weekday:'Weekday',duration:'Duration',day:'Day Choghadiya',night:'Night Choghadiya',quality:'Traditional category',good:'Auspicious',avoid:'Traditionally avoided',note:'Day and night are each divided into eight equal parts. This site follows the Drik-style classification that treats Char as Good; regional conventions can vary.',rahuNote:'Daylight is divided into eight equal parts. The weekday determines which part is assigned to Rahu Kaal.'}; }
function cityLabel(city){return city.state.toLowerCase()===city.name.toLowerCase()?city.name:`${city.name}, ${city.state}`;}
function rahuHtml(calc, city, iso, hi) {
 const t=labels(hi), r=calc.result, e=calc.events;
 return `<div class="calc-result-card"><div class="result-heading"><span>Rahu Kaal${hi?' (राहु काल)':''}</span><span>${esc(dateLabel(iso,hi))}</span></div><div class="big-time">${esc(time(r.start,hi))} – ${esc(time(r.end,hi))}</div><div class="result-sub">${esc(cityLabel(city))} · ${esc(weekday(iso,hi))}</div><div class="calc-stats"><div class="calc-stat"><small>${t.sunrise}</small><b>${esc(time(e.sunrise,hi))}</b></div><div class="calc-stat"><small>${t.duration}</small><b>${esc(duration(r.start,r.end,hi))}</b></div><div class="calc-stat"><small>${hi?'दिन का भाग':'Day segment'}</small><b>${r.segmentNumber} / 8</b></div></div><p class="small-note" style="margin-top:14px">${t.rahuNote}</p></div>`;
}
function choghadiyaHtml(calc, city, iso, hi) {
 const t=labels(hi), result=calc.result, e=calc.events;
 const rowHtml=(rows)=>rows.map(r=>`<tr><td>${r.number}</td><td><strong>${esc(hi?(HI_CH[r.name]||r.name):r.name)}</strong></td><td>${esc(time(r.start,hi))} – ${esc(time(r.end,hi))}</td><td><span class="quality ${r.quality}">${r.quality==='auspicious'?t.good:t.avoid}</span></td></tr>`).join('');
 const table=(title,rows)=>`<h3 class="table-section-title">${title}</h3><div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>#</th><th>${hi?'चौघड़िया':'Choghadiya'}</th><th>${hi?'समय':'Local time'}</th><th>${t.quality}</th></tr></thead><tbody>${rowHtml(rows)}</tbody></table></div>`;
 return `<div class="calc-result-card"><div class="result-heading"><span>${esc(cityLabel(city))}</span><span>${esc(dateLabel(iso,hi))}</span></div><div class="calc-stats"><div class="calc-stat"><small>${t.sunrise}</small><b>${esc(time(e.sunrise,hi))}</b></div><div class="calc-stat"><small>${t.sunset}</small><b>${esc(time(e.sunset,hi))}</b></div><div class="calc-stat"><small>${t.weekday}</small><b>${esc(weekday(iso,hi))}</b></div></div>${table(t.day,result.day)}${table(t.night,result.night)}<p class="small-note">${t.note}</p></div>`;
}
function pageHtml(city,kind,hi,iso) {
 const citySlug=slug(city.name), kindLabel=kind==='rahu'?'Rahu Kaal':'Choghadiya';
 const cityName=city.state.toLowerCase()===city.name.toLowerCase()?city.name:`${city.name}, ${city.state}`;
 const title=hi ? (kind==='rahu'?`${city.name} में आज का राहु काल | समय`:`${city.name} चौघड़िया आज | दिन और रात का समय`) : (kind==='rahu'?`Rahu Kaal Today in ${city.name} | Local Timing`:`Choghadiya Today in ${city.name} | Day & Night Slots`);
 const description=hi ? (kind==='rahu'?`${city.name} में आज का राहु काल, स्थानीय सूर्योदय, सूर्यास्त और दिन के आठवें भाग के आधार पर देखें।`:`${city.name} में आज का दिन और रात का चौघड़िया, सभी आठ समय खंड और पारंपरिक श्रेणियाँ देखें।`) : (kind==='rahu'?`Check today’s Rahu Kaal in ${city.name}, calculated from local sunrise, sunset and the weekday segment.`:`See all daytime and nighttime Choghadiya slots for ${city.name}, using local sunrise, sunset and the next sunrise.`);
 const prefix=hi?'../../../':'../../';
 const base=hi?`/hi/${kind==='rahu'?'rahu-kaal':'choghadiya'}/${citySlug}/`:`/${kind==='rahu'?'rahu-kaal':'choghadiya'}/${citySlug}/`;
 const calcKind=kind==='rahu'?'rahu':'choghadiya';
 const calc=global.PanchangCalculations.calculate(calcKind,city,iso);
 const result=kind==='rahu'?rahuHtml(calc,city,iso,hi):choghadiyaHtml(calc,city,iso,hi);
 const calcName=hi?(kind==='rahu'?'राहु काल':'चौघड़िया'):kindLabel;
 const cityPanchang=hi?`/hi/panchang/${citySlug}/`:`/panchang/${citySlug}/`;
 const mainTool=hi?(kind==='rahu'?'/hi/rahu-kaal/':'/hi/choghadiya/'):(kind==='rahu'?'/rahu-kaal/':'/choghadiya/');
 const crumbHome=hi?'<a href="/hi/">मुखपृष्ठ</a>':'<a href="/">Home</a>';
 const para=hi?`${cityName} के अनुमानित शहर-केंद्र निर्देशांकों से स्थानीय सूर्योदय और सूर्यास्त निकाले गए हैं। राहु काल या चौघड़िया समय हर तारीख और स्थान के साथ बदलता है। नीचे दिया गया परिणाम इस पृष्ठ की तारीख के लिए पहले से HTML में मौजूद है; शहर या तारीख बदलने पर कैलकुलेटर से दोबारा गणना करें।`:`The times below are pre-rendered in the page HTML for ${cityName}, using approximate city-centre coordinates. ${kind==='rahu'?'Rahu Kaal is selected from the weekday-specific eighth of daylight.':'The day and night are each divided into eight Choghadiya slots.'} Change the city or date to calculate another result.`;
 const fields=`<div class="form-grid"><label>${hi?'शहर':'City'}<input data-city list="city-suggestions" value="${esc(cityLabel(city))}" autocomplete="off"></label><label>${hi?'तारीख':'Date'}<input data-date type="date" value="${iso}"></label></div><div class="button-row"><button class="primary-button" data-calculate type="button">${hi?'समय की गणना करें':'Calculate timing'}</button><button class="secondary-button" data-use-location type="button">${hi?'मेरा स्थान उपयोग करें':'Use my location'}</button></div><datalist id="city-suggestions">${CITIES.map(c=>`<option value="${esc(c.state.toLowerCase()===c.name.toLowerCase()?c.name:`${c.name}, ${c.state}`)}"></option>`).join('')}</datalist><div class="calc-result" data-result aria-live="polite"><h2 class="table-section-title">${hi?'आज के समय खंड':'Today’s timing slots'}</h2>${result}</div>`;
 const faq=kind==='rahu'?(hi?'<h2>राहु काल कैसे निकाला जाता है?</h2><p>स्थानीय सूर्योदय से सूर्यास्त तक के समय को आठ बराबर भागों में बाँटा जाता है। वार के अनुसार एक भाग राहु काल होता है।</p>':'<h2>How is Rahu Kaal calculated?</h2><p>Local daylight is divided into eight equal intervals. The weekday determines which interval is assigned to Rahu Kaal. Because daylight length changes, the clock time changes by city and date.</p>'):(hi?'<h2>चौघड़िया कैसे पढ़ें?</h2><p>दिन और रात के समय को अलग-अलग आठ बराबर भागों में बाँटा जाता है। इस वेबसाइट में चर को शुभ श्रेणी में रखा गया है; अलग पंचांग परंपराएँ अलग अर्थ दे सकती हैं।</p>':'<h2>How to read Choghadiya?</h2><p>Daytime and nighttime are divided separately into eight equal slots. This site follows a Drik-style classification and labels Char as Good; regional traditions may interpret it differently.</p>');
 return `<!doctype html><html lang="${hi?'hi':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#fbf8f2"><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(title)}</title><link rel="stylesheet" href="${prefix}assets/css/styles.css"><link rel="icon" href="${prefix}assets/images/favicon.svg" type="image/svg+xml"><script defer src="${prefix}assets/js/cities.js"></script><script defer src="${prefix}assets/js/calculations.js"></script><script defer src="${prefix}assets/js/site.js"></script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem',position:1,name:hi?'मुखपृष्ठ':'Home',item:'https://panchang-guide.netlify.app'+(hi?'/hi/':'/')},{'@type':'ListItem',position:2,name:kindLabel,item:'https://panchang-guide.netlify.app'+mainTool},{'@type':'ListItem',position:3,name:city.name,item:'https://panchang-guide.netlify.app'+base}]})}</script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebApplication','name':title,'url':'https://panchang-guide.netlify.app'+base,'applicationCategory':'UtilitiesApplication','operatingSystem':'Any','offers':{'@type':'Offer','price':'0','priceCurrency':'INR'},'inLanguage':hi?'hi':'en'})}</script></head><body><a class="skip-link" href="#main">${hi?'मुख्य सामग्री पर जाएँ':'Skip to content'}</a><header class="site-header"><div class="container header-inner"><a class="brand" href="${hi?'/hi/':'/'}"><span class="brand-mark">☀</span><span>Panchang Guide<small>Daily timings &amp; traditional calendar</small></span></a><nav class="main-nav"><a href="${hi?'/hi/':'/'}">${hi?'मुखपृष्ठ':'Home'}</a><a href="${hi?'/hi/panchang-today/':'/panchang-today/'}">${hi?'आज का पंचांग':'Daily Panchang'}</a><a href="${hi?'/hi/topics/':'/topics/'}">${hi?'पंचांग विषय':'Panchang Topics'}</a><a href="${hi?'/hi/methodology/':'/methodology/'}">${hi?'गणना पद्धति':'Methodology'}</a></nav><div class="header-actions"><div class="lang-switch"><a href="${hi?base.replace('/hi/','/'):base}">EN</a><a href="${hi?base:base.replace(/^\//,'/hi/')}">हिंदी</a></div></div></div></header><main class="page-main" id="main"><section class="page-hero"><div class="container"><div class="breadcrumb">${crumbHome} / <a href="${mainTool}">${esc(kindLabel)}</a> / ${esc(city.name)}</div><span class="eyebrow">${hi?'शहर-आधारित दैनिक समय':'City-based daily timing'}</span><h1>${esc(title)}</h1><p>${esc(description)}</p></div></section><div class="container"><article class="article-card" style="margin-bottom:24px"><p class="lead">${esc(para)}</p><div class="calculator-card" data-calculator="${calcKind}" data-locale="${hi?'hi':'en'}" data-auto-calculate="false">${fields}</div>${faq}<h2>${hi?'इस शहर के अन्य पंचांग टूल':'More Panchang tools for this city'}</h2><p><a href="${cityPanchang}">${hi?city.name+' का दैनिक पंचांग':'Daily Panchang for '+city.name}</a> · <a href="${mainTool}">${hi?'मुख्य कैलकुलेटर':'Main calculator'}</a></p><p class="small-note">${hi?'समय अनुमानित शहर-केंद्र निर्देशांकों और मानक 90.833° सूर्योदय पर आधारित हैं। स्थानीय क्षितिज, ऊँचाई और मौसम से अंतर हो सकता है।':'Times use approximate city-centre coordinates and the standard 90.833° solar zenith approximation. Local horizon, elevation and weather can shift observed times.'}</p></article></div></main><footer class="site-footer"><div class="container"><div class="footer-bottom"><span>© 2026 Panchang Guide</span><span>${hi?'पारंपरिक समय की जानकारी':'Traditional timing information'}</span></div></div></footer></body></html>`;
}
function defaultCalculatorHtml(calc, city, iso, hi) {
 const e=calc.events, r=calc.result, cityName=city.state.toLowerCase()===city.name.toLowerCase()?city.name:`${city.name}, ${city.state}`;
 const date=esc(dateLabel(iso,hi)), day=esc(weekday(iso,hi));
 const sunrise=esc(time(e.sunrise,hi)), sunset=esc(time(e.sunset,hi));
 const stat=(label,value)=>`<div class="calc-stat"><small>${label}</small><b>${value}</b></div>`;
 const head=`<div class="result-heading"><span>${esc(cityLabel(city))}</span><span>${date}</span></div>`;
 if(calc.kind==='sunrise') return `<div class="calc-result-card">${head}<div class="calc-stats">${stat(hi?'सूर्योदय':'Sunrise',esc(time(r.sunrise,hi)))}${stat(hi?'सूर्यास्त':'Sunset',esc(time(r.sunset,hi)))}${stat(hi?'अगला सूर्योदय':'Next sunrise',esc(time(r.nextSunrise,hi)))}</div><p class="small-note">${hi?'सूर्योदय और सूर्यास्त शहर-केंद्र निर्देशांकों से अनुमानित हैं। स्थानीय भूभाग और मौसम से वास्तविक समय में अंतर हो सकता है।':'Sunrise and sunset are approximate calculations for city-centre coordinates. Local terrain and atmospheric conditions can shift observed times.'}</p></div>`;
 if(calc.kind==='hora') {
  const table=(title,rows)=>`<h3 class="table-section-title">${title}</h3><div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>#</th><th>${hi?'होरा ग्रह':'Hora planet'}</th><th>${hi?'स्थानीय समय':'Local time'}</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${x.number}</td><td><strong>${esc(hi?(global.PanchangCalculations.planetHindi[x.planet]||x.planet):x.planet)}</strong></td><td>${esc(time(x.start,hi))} – ${esc(time(x.end,hi))}</td></tr>`).join('')}</tbody></table></div>`;
  return `<div class="calc-result-card">${head}<div class="calc-stats">${stat(hi?'सूर्योदय':'Sunrise',sunrise)}${stat(hi?'सूर्यास्त':'Sunset',sunset)}${stat(hi?'वार':'Weekday',day)}</div>${table(hi?'दिन की होरा':'Daytime Hora',r.day)}${table(hi?'रात की होरा':'Nighttime Hora',r.night)}<p class="small-note">${hi?'दिन और रात को 12-12 ग्रह होरा में बाँटा जाता है। दिन की पहली होरा उस वार के स्वामी ग्रह की होती है।':'Daylight and night are each divided into 12 unequal planetary hours. The first daytime Hora is assigned to the weekday lord.'}</p></div>`;
 }
 const isAbhijit=calc.kind==='abhijit';
 const name=hi?(isAbhijit?'अभिजित मुहूर्त':'ब्रह्म मुहूर्त'):(isAbhijit?'Abhijit Muhurat':'Brahma Muhurat');
 const note=hi?(isAbhijit?'यह समय दिन के 15 समान भागों में आठवें भाग से निकाला गया है। स्थानीय पंचांग में अतिरिक्त नियम लागू हो सकते हैं।':'यहाँ 48 मिनट की अवधि सूर्योदय से 96 मिनट पहले शुरू होती है। परंपराओं में अंतर हो सकता है।'):(isAbhijit?'This interval is the eighth of fifteen equal daytime muhurtas. Local Panchang traditions may apply additional rules.':'This 48-minute window begins 96 minutes before sunrise. Traditions can vary.');
 const warning=isAbhijit&&r.traditionalWednesdayExclusion?`<div class="notice" role="note">${hi?'आज बुधवार है। कुछ पंचांग परंपराएँ बुधवार को अभिजित मुहूर्त वर्जित मानती हैं।':'Today is Wednesday. Some Panchang traditions exclude Abhijit Muhurat on Wednesday.'}</div>`:'';
 const mins=Math.round((r.end-r.start)/60000),dur=`${Math.floor(mins/60)?`${Math.floor(mins/60)} ${hi?'घंटे':'h'} `:''}${mins%60} ${hi?'मिनट':'min'}`;
 return `${warning}<div class="calc-result-card">${`<div class="result-heading"><span>${name}</span><span>${date}</span></div>`}<div class="big-time">${esc(time(r.start,hi))} – ${esc(time(r.end,hi))}</div><div class="result-sub">${esc(cityLabel(city))} · ${day}</div><div class="calc-stats">${stat(hi?'सूर्योदय':'Sunrise',sunrise)}${stat(hi?'अवधि':'Duration',dur)}</div><p class="small-note">${note}</p></div>`;
}
// Render default city/date results into the raw HTML of the four remaining daily calculators.
for (const [rel,kind,lang] of [
 ['abhijit-muhurat/index.html','abhijit','en'],['brahma-muhurat/index.html','brahma','en'],['hora/index.html','hora','en'],['sunrise-sunset/index.html','sunrise','en'],
 ['hi/abhijit-muhurat/index.html','abhijit','hi'],['hi/brahma-muhurat/index.html','brahma','hi'],['hi/hora/index.html','hora','hi'],['hi/sunrise-sunset/index.html','sunrise','hi']
]) {
 const file=path.join(root,rel); if(!fs.existsSync(file)) continue;
 const city=CITIES.find(c=>c.name==='Chandigarh'); const calc=global.PanchangCalculations.calculate(kind,city,today);
 const result=defaultCalculatorHtml(calc,city,today,lang==='hi');
 let page=fs.readFileSync(file,'utf8');
 page=page.replace(/(<div[^>]*data-result=""[^>]*>)[\s\S]*?(<\/div>\s*<\/section>)/,`$1${result}$2`);
 page=page.replace(/(<input[^>]*data-date=""[^>]*type="date")[^>]*>/,`$1 value="${today}"/>`);
 page=page.replace(/data-auto-calculate="false"/g,'data-auto-calculate="true"');
 fs.writeFileSync(file,page);
}

// Update source HTML result containers on the main timing pages and the generic tomorrow Rahu page.
for (const pair of [
 ['index.html','rahu','en',0],['rahu-kaal/index.html','rahu','en',0],['hi/rahu-kaal/index.html','rahu','hi',0],
 ['choghadiya/index.html','choghadiya','en',0],['hi/choghadiya/index.html','choghadiya','hi',0],
 ['rahu-kaal-tomorrow/index.html','rahu','en',1],['hi/rahu-kaal-tomorrow/index.html','rahu','hi',1]
]) {
 const [rel,kind,lang,offset]=pair, f=path.join(root,rel); if(!fs.existsSync(f)) continue;
 const iso=addDays(today,offset), city=CITIES.find(c=>c.name==='Chandigarh');
 const calc=global.PanchangCalculations.calculate(kind,city,iso);
 const result=kind==='rahu'?rahuHtml(calc,city,iso,lang==='hi'):choghadiyaHtml(calc,city,iso,lang==='hi');
 let page=fs.readFileSync(f,'utf8');
 page=page.replace(/(<div[^>]*data-result=""[^>]*>)[\s\S]*?(<\/div>\s*<\/section>)/,`$1${result}$2`);
 fs.writeFileSync(f,page);
}
// Create daily city landing pages for each city in the selector, in both languages.
let count=0;
for (const city of CITIES) {
 const citySlug=slug(city.name);
 for (const lang of ['en','hi']) {
  for (const kind of ['rahu','choghadiya']) {
   const dir=path.join(root,lang==='hi'?'hi':'',kind==='rahu'?'rahu-kaal':'choghadiya',citySlug);
   fs.mkdirSync(dir,{recursive:true});
   fs.writeFileSync(path.join(dir,'index.html'),pageHtml(city,kind,lang==='hi',today));
   count++;
  }
 }
}
console.log(`Rendered raw HTML timing results for ${today}; generated ${count} city timing pages.`);
