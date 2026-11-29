(function () {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const cities = window.PANCHANG_CITIES || [];
  const labels = {
    en: {
      calculate:'Calculate timing',calculating:'Calculating…',date:'Date',city:'City',sunrise:'Sunrise',sunset:'Sunset',
      duration:'Duration',weekday:'Weekday',segment:'Day segment',nextSunrise:'Next sunrise',day:'Day',night:'Night',
      time:'Local time',period:'Period',quality:'Traditional category',auspicious:'Auspicious',neutral:'Neutral / travel',avoid:'Traditionally avoided',
      noResult:'Choose a city and date, then calculate to see the result.',invalidCity:'Choose a city from the suggestions, or use your current location.',
      locError:'Location could not be accessed. Allow location access or choose a city.',
      sunriseMissing:'Sunrise or sunset could not be calculated for this location and date. Try another date or a city at a lower latitude.',
      daySlots:'Day Choghadiya',nightSlots:'Night Choghadiya',hour:'Hora',planet:'Planet',segmentText:'part of the daylight period',
      calculation:'Calculation details', based:'Based on local sunrise and sunset',notAdvice:'These timings reflect traditional Panchang conventions. They are cultural information, not scientific predictions or a substitute for personal or professional advice.',
      chooseAnother:'Choose another city or date to recalculate.',useLocation:'Use my location',locationLabel:'My location',
      brahmaNote:'This page uses the commonly followed 48-minute Brahma Muhurat window beginning 96 minutes before sunrise. Traditions can vary.',
      abhijitNote:'This page treats Abhijit as the 8th of 15 equal daytime muhurtas. In traditions that exclude Wednesday, do not treat this calculated interval as an auspicious window. Other local Panchang rules may also apply.',
      solarNote:'Sunrise and sunset are approximate calculations for the selected city-centre coordinates. Local terrain and atmospheric conditions can shift observed times.',
      rahuNote:'Daylight is divided into eight equal parts. The weekday determines which part is assigned to Rahu Kaal.',
      choghadiyaNote:'Day and night are each divided into eight equal parts. This site follows the Drik-style classification in which Char is treated as Good (auspicious); some traditions describe it as changeable or especially suitable for movement. Regional conventions can vary.',
      horaNote:'Daylight and night are each divided into 12 unequal planetary hours. The first daytime Hora is assigned to the weekday lord.',
      copy:'Copy result',copied:'Copied',
      dayMeaning:'From sunrise to sunset',nightMeaning:'From sunset to the next sunrise',
      hours:'Hours',minutes:'Minutes'
    },
    hi: {
      calculate:'समय की गणना करें',calculating:'गणना हो रही है…',date:'तारीख',city:'शहर',sunrise:'सूर्योदय',sunset:'सूर्यास्त',
      duration:'अवधि',weekday:'वार',segment:'दिन का भाग',nextSunrise:'अगला सूर्योदय',day:'दिन',night:'रात',
      time:'स्थानीय समय',period:'समय अवधि',quality:'परंपरागत श्रेणी',auspicious:'शुभ',neutral:'सामान्य / यात्रा',avoid:'परंपरा अनुसार वर्जित',
      noResult:'समय देखने के लिए शहर और तारीख चुनकर गणना करें।',invalidCity:'सूची से शहर चुनें या अपने वर्तमान स्थान का उपयोग करें।',
      locError:'स्थान प्राप्त नहीं हो सका। लोकेशन अनुमति दें या शहर चुनें।',
      sunriseMissing:'इस स्थान और तारीख के लिए सूर्योदय या सूर्यास्त की गणना नहीं हो सकी। दूसरी तारीख या शहर चुनें।',
      daySlots:'दिन का चौघड़िया',nightSlots:'रात का चौघड़िया',hour:'होरा',planet:'ग्रह',segmentText:'दिन के प्रकाश का भाग',
      calculation:'गणना का तरीका',based:'स्थानीय सूर्योदय और सूर्यास्त पर आधारित',notAdvice:'ये समय पारंपरिक पंचांग मान्यताओं पर आधारित हैं। इन्हें वैज्ञानिक भविष्यवाणी या व्यक्तिगत/पेशेवर सलाह न समझें।',
      chooseAnother:'दोबारा गणना के लिए शहर या तारीख बदलें।',useLocation:'मेरा स्थान उपयोग करें',locationLabel:'मेरा स्थान',
      brahmaNote:'यहाँ ब्रह्म मुहूर्त के लिए प्रचलित 48 मिनट की अवधि ली गई है, जो सूर्योदय से 96 मिनट पहले शुरू होती है। परंपराओं में अंतर हो सकता है।',
      abhijitNote:'यहाँ अभिजित मुहूर्त को दिन के 15 समान मुहूर्तों में आठवाँ मुहूर्त माना गया है। स्थानीय पंचांग पद्धति अलग हो सकती है।',
      solarNote:'सूर्योदय और सूर्यास्त चुने गए शहर के केंद्रीय निर्देशांकों से अनुमानित हैं। स्थानीय भूभाग और मौसम से वास्तविक समय में अंतर हो सकता है।',
      rahuNote:'सूर्योदय से सूर्यास्त तक के समय को आठ बराबर भागों में बाँटा जाता है। वार के अनुसार एक भाग राहु काल होता है।',
      choghadiyaNote:'दिन और रात को अलग-अलग आठ बराबर भागों में बाँटा जाता है। नाम प्रचलित वार-क्रम पर आधारित हैं; क्षेत्रीय परंपराओं में अंतर संभव है।',
      horaNote:'दिन और रात को 12-12 ग्रह होरा में बाँटा जाता है। दिन की पहली होरा उस वार के स्वामी ग्रह की होती है।',
      copy:'परिणाम कॉपी करें',copied:'कॉपी हो गया',
      dayMeaning:'सूर्योदय से सूर्यास्त तक',nightMeaning:'सूर्यास्त से अगले सूर्योदय तक',
      hours:'घंटे',minutes:'मिनट'
    }
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function dateInIndia() {
    const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const m = Object.fromEntries(parts.map(p => [p.type,p.value]));
    return `${m.year}-${m.month}-${m.day}`;
  }
  function time(value, tz, locale) {
    return new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {timeZone:tz,hour:'numeric',minute:'2-digit',hour12:true}).format(value);
  }
  function dateLabel(iso, locale) {
    const [y,m,d] = iso.split('-').map(Number);
    const date = new Date(Date.UTC(y,m-1,d,12));
    return new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(date);
  }
  function duration(start, end) {
    const mins = Math.max(0, Math.round((end-start)/60000));
    const h = Math.floor(mins/60), m = mins%60;
    return h ? `${h}h ${m}m` : `${m}m`;
  }
  function getCity(input) {
    const value = (input || '').trim().toLowerCase();
    return cities.find(c => `${c.name}, ${c.state}`.toLowerCase() === value || c.name.toLowerCase() === value);
  }
  function cityDisplay(city, locale) {
    if (city.label) return city.label;
    return city.state && city.state.toLowerCase() !== city.name.toLowerCase() ? `${city.name}, ${city.state}` : city.name;
  }
  function localWeekday(iso, locale) {
    const [y,m,d] = iso.split('-').map(Number);
    const index = new Date(Date.UTC(y,m-1,d)).getUTCDay();
    return window.PanchangCalculations.weekdays[locale][index];
  }
  function resultCard(title, start, end, city, iso, locale, extra='') {
    const t = labels[locale];
    return `<div class="calc-result-card">
      <div class="result-heading"><span>${escapeHtml(title)}</span><span>${escapeHtml(dateLabel(iso,locale))}</span></div>
      <div class="big-time">${escapeHtml(time(start,city.tz,locale))} – ${escapeHtml(time(end,city.tz,locale))}</div>
      <div class="result-sub">${escapeHtml(cityDisplay(city,locale))} · ${escapeHtml(localWeekday(iso,locale))}</div>
      <div class="calc-stats">
        <div class="calc-stat"><small>${t.sunrise}</small><b>${escapeHtml(time(new Date(extraSunrise || start),city.tz,locale))}</b></div>
        <div class="calc-stat"><small>${t.duration}</small><b>${escapeHtml(duration(start,end))}</b></div>
        <div class="calc-stat"><small>${t.sunset}</small><b>${escapeHtml(time(new Date(extraSunset || end),city.tz,locale))}</b></div>
      </div>
    </div>`;
  }
  let extraSunrise = null, extraSunset = null;
  function tableHtml(title, rows, city, locale, type) {
    const t = labels[locale];
    const heading = type === 'choghadiya'
      ? `<tr><th>#</th><th>${locale==='hi'?'चौघड़िया':'Choghadiya'}</th><th>${t.time}</th><th>${t.quality}</th></tr>`
      : `<tr><th>#</th><th>${t.hour}</th><th>${t.time}</th></tr>`;
    const body = rows.map(row => {
      if (type === 'choghadiya') {
        const name = locale === 'hi' ? window.PanchangCalculations.choghadiyaHindi[row.name] : row.name;
        const quality = t[row.quality];
        return `<tr><td>${row.number}</td><td><strong>${escapeHtml(name)}</strong></td><td>${escapeHtml(time(row.start,city.tz,locale))} – ${escapeHtml(time(row.end,city.tz,locale))}</td><td><span class="quality ${row.quality}">${quality}</span></td></tr>`;
      }
      const planet = locale === 'hi' ? window.PanchangCalculations.planetHindi[row.planet] : row.planet;
      return `<tr><td>${row.number}</td><td><strong>${escapeHtml(planet)}</strong></td><td>${escapeHtml(time(row.start,city.tz,locale))} – ${escapeHtml(time(row.end,city.tz,locale))}</td></tr>`;
    }).join('');
    return `<h3 class="table-section-title">${title}</h3><div class="calc-table-wrap"><table class="calc-table"><thead>${heading}</thead><tbody>${body}</tbody></table></div>`;
  }
  function renderResult(calc, city, iso, locale) {
    const t = labels[locale];
    const result = calc.result;
    extraSunrise = calc.events.sunrise.toISOString();
    extraSunset = calc.events.sunset.toISOString();
    const stats = `<div class="calc-stats">
      <div class="calc-stat"><small>${t.sunrise}</small><b>${time(calc.events.sunrise,city.tz,locale)}</b></div>
      <div class="calc-stat"><small>${t.sunset}</small><b>${time(calc.events.sunset,city.tz,locale)}</b></div>
      <div class="calc-stat"><small>${t.weekday}</small><b>${localWeekday(iso,locale)}</b></div>
    </div>`;
    if (calc.kind === 'choghadiya') {
      return `<div class="calc-result-card"><div class="result-heading"><span>${escapeHtml(cityDisplay(city,locale))}</span><span>${escapeHtml(dateLabel(iso,locale))}</span></div>${stats}
        ${tableHtml(t.daySlots,result.day,city,locale,'choghadiya')}
        ${tableHtml(t.nightSlots,result.night,city,locale,'choghadiya')}
        <p class="small-note">${t.choghadiyaNote}</p></div>`;
    }
    if (calc.kind === 'hora') {
      return `<div class="calc-result-card"><div class="result-heading"><span>${escapeHtml(cityDisplay(city,locale))}</span><span>${escapeHtml(dateLabel(iso,locale))}</span></div>${stats}
        ${tableHtml(t.daySlots,result.day,city,locale,'hora')}
        ${tableHtml(t.nightSlots,result.night,city,locale,'hora')}
        <p class="small-note">${t.horaNote}</p></div>`;
    }
    if (calc.kind === 'sunrise') {
      return `<div class="calc-result-card"><div class="result-heading"><span>${escapeHtml(cityDisplay(city,locale))}</span><span>${escapeHtml(dateLabel(iso,locale))}</span></div>
        <div class="calc-stats">
          <div class="calc-stat"><small>${t.sunrise}</small><b>${time(result.sunrise,city.tz,locale)}</b></div>
          <div class="calc-stat"><small>${t.sunset}</small><b>${time(result.sunset,city.tz,locale)}</b></div>
          <div class="calc-stat"><small>${t.nextSunrise}</small><b>${time(result.nextSunrise,city.tz,locale)}</b></div>
        </div><p class="small-note">${t.solarNote}</p></div>`;
    }
    let note = t.rahuNote;
    let detail = '';
    if (calc.kind === 'brahma') note = t.brahmaNote;
    if (calc.kind === 'abhijit') note = t.abhijitNote;
    const abhijitWarning = calc.kind === 'abhijit' && result.traditionalWednesdayExclusion ? `<div class="notice" role="note"><span>ⓘ</span><div>${locale==='hi'?'आज बुधवार है। कुछ प्रचलित पंचांग परंपराओं में बुधवार को अभिजित मुहूर्त वर्जित माना जाता है। इस समय को शुभ मुहूर्त न मानें।':'Today is Wednesday. Some commonly followed Panchang traditions exclude Abhijit Muhurat on Wednesday. Do not interpret this calculated interval as an auspicious muhurta.'}</div></div>` : '';
    if (calc.kind === 'yamaganda' || calc.kind === 'gulika') note = t.rahuNote;
    if (result.segmentNumber) detail = `<div class="calc-stat"><small>${t.segment}</small><b>${result.segmentNumber} / 8</b></div>`;
    return `${abhijitWarning}<div class="calc-result-card">
      <div class="result-heading"><span>${escapeHtml(result.name)}</span><span>${escapeHtml(dateLabel(iso,locale))}</span></div>
      <div class="big-time">${escapeHtml(time(result.start,city.tz,locale))} – ${escapeHtml(time(result.end,city.tz,locale))}</div>
      <div class="result-sub">${escapeHtml(cityDisplay(city,locale))} · ${escapeHtml(localWeekday(iso,locale))}</div>
      <div class="calc-stats">
        <div class="calc-stat"><small>${t.sunrise}</small><b>${time(calc.events.sunrise,city.tz,locale)}</b></div>
        <div class="calc-stat"><small>${t.duration}</small><b>${duration(result.start,result.end)}</b></div>
        ${detail}
      </div><p class="small-note" style="margin-top:14px">${note}</p>
    </div>`;
  }
  function setupCalculator(root) {
    const locale = root.dataset.locale === 'hi' ? 'hi' : 'en';
    const kind = root.dataset.calculator;
    const t = labels[locale];
    const cityInput = $('[data-city]',root);
    const dateInput = $('[data-date]',root);
    const resultNode = $('[data-result]',root);
    const calcButton = $('[data-calculate]',root);
    const locationButton = $('[data-use-location]',root);
    if (!cityInput || !dateInput || !resultNode || !calcButton) return;
    if (!dateInput.value) { const base = new Date(dateInIndia() + 'T12:00:00Z'); base.setUTCDate(base.getUTCDate() + Number(root.dataset.dateOffset || 0)); dateInput.value = base.toISOString().slice(0,10); }
    if (!cityInput.value) cityInput.value = 'Chandigarh, Chandigarh';
    let selectedOverride = null;

    function run(cityOverride) {
      resultNode.innerHTML = '';
      const city = cityOverride || selectedOverride || getCity(cityInput.value);
      if (!city) { resultNode.innerHTML = `<div class="error-state">${t.invalidCity}</div>`; return; }
      if (!dateInput.value) { resultNode.innerHTML = `<div class="error-state">${t.date}: —</div>`; return; }
      calcButton.disabled = true;
      calcButton.textContent = t.calculating;
      try {
        const calc = window.PanchangCalculations.calculate(kind,city,dateInput.value);
        resultNode.innerHTML = renderResult(calc,city,dateInput.value,locale);
      } catch (error) {
        resultNode.innerHTML = `<div class="error-state">${escapeHtml(error.message || t.sunriseMissing)}</div>`;
      } finally {
        calcButton.disabled = false;
        calcButton.textContent = t.calculate;
      }
    }
    calcButton.addEventListener('click', () => run());
    dateInput.addEventListener('change', () => { if (resultNode.innerHTML) run(); });
    cityInput.addEventListener('change', () => { selectedOverride = null; if (resultNode.innerHTML) run(); });
    if (locationButton && navigator.geolocation) {
      locationButton.addEventListener('click', () => {
        locationButton.disabled = true;
        navigator.geolocation.getCurrentPosition(position => {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
          const current = {name:t.locationLabel,state:'',label:t.locationLabel,lat:position.coords.latitude,lon:position.coords.longitude,tz};
          cityInput.value = t.locationLabel;
          selectedOverride = current;
          run(current);
          locationButton.disabled = false;
        }, () => {
          resultNode.innerHTML = `<div class="error-state">${t.locError}</div>`;
          locationButton.disabled = false;
        }, {enableHighAccuracy:false,timeout:9000,maximumAge:300000});
      });
    } else if (locationButton) {
      locationButton.hidden = true;
    }
    // Static HTML is a fallback snapshot. If its displayed date is not today,
    // refresh it immediately so a delayed/failed daily build cannot show yesterday's result.
    const renderedDate = $('.result-heading span:last-child', resultNode);
    const today = dateInIndia();
    if (!root.dataset.dateOffset && renderedDate && renderedDate.textContent.trim() !== dateLabel(today, locale)) {
      dateInput.value = today;
      run();
    } else if (root.dataset.autoCalculate === 'true') {
      run();
    }
  }

  function setupNav() {
    const button = $('[data-menu-button]');
    const nav = $('[data-mobile-nav]');
    if (button && nav) button.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
    });
  }
  function setupDatalist() {
    const list = $('#city-suggestions');
    if (list && !list.children.length) {
      list.innerHTML = cities.map(city => `<option value="${escapeHtml(city.name+', '+city.state)}"></option>`).join('');
    }
  }
  function setupCopy() {
    document.addEventListener('click', async event => {
      const button = event.target.closest('[data-copy-result]');
      if (!button) return;
      const panel = button.closest('[data-calculator]');
      const result = $('[data-result]',panel);
      try {
        await navigator.clipboard.writeText(result.innerText);
        const original = button.textContent;
        button.textContent = labels[panel.dataset.locale === 'hi' ? 'hi':'en'].copied;
        setTimeout(() => { button.textContent = original; }, 1600);
      } catch (_) { /* Clipboard access may be unavailable on non-HTTPS origins. */ }
    });
  }
  document.addEventListener('DOMContentLoaded', () => {
    setupNav(); setupDatalist(); setupCopy();
    $$('[data-calculator]').forEach(setupCalculator);
  });
})();
