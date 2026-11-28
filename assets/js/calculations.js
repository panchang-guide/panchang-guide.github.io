/*
 * Panchang Guide timing calculations.
 * Solar event calculations use a compact NOAA-style sunrise/sunset approximation.
 * Sunrise/sunset and traditional muhurta conventions can differ slightly by source.
 */
(function (global) {
  'use strict';

  const DAY_MS = 86400000;
  const MINUTE_MS = 60000;
  const CHOGHADIYA_CYCLE = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'];
  const CHOGHADIYA_DAY_START = [0, 3, 6, 2, 5, 1, 4]; // Sun..Sat
  const RAHU_SEGMENT = [7, 1, 6, 4, 5, 3, 2];       // zero-based eighths
  const YAMA_SEGMENT = [4, 3, 2, 1, 0, 6, 5];
  const GULIKA_SEGMENT = [6, 5, 4, 3, 2, 1, 0];
  const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const CHOGHADIYA_HI = {
    Udveg: 'उद्वेग', Char: 'चर', Labh: 'लाभ', Amrit: 'अमृत',
    Kaal: 'काल', Shubh: 'शुभ', Rog: 'रोग'
  };
  const QUALITY = {
    Amrit: 'auspicious', Shubh: 'auspicious', Labh: 'auspicious',
    Char: 'auspicious', Udveg: 'avoid', Kaal: 'avoid', Rog: 'avoid'
  };
  const PLANETS = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
  const PLANET_HI = {
    Saturn: 'शनि', Jupiter: 'गुरु', Mars: 'मंगल', Sun: 'सूर्य',
    Venus: 'शुक्र', Mercury: 'बुध', Moon: 'चंद्र'
  };
  const WEEKDAY_PLANET_INDEX = [3, 6, 2, 5, 1, 4, 0];

  function normalizeDegrees(value) {
    return ((value % 360) + 360) % 360;
  }

  function solarEventUtc(year, month, day, latitude, longitude, isSunrise) {
    // NOAA-style approximate sunrise/sunset method; zenith 90.833° includes standard refraction.
    const date = new Date(Date.UTC(year, month - 1, day));
    const dayOfYear = Math.floor((date - Date.UTC(year, 0, 0)) / DAY_MS);
    const longitudeHour = longitude / 15;
    const t = dayOfYear + (((isSunrise ? 6 : 18) - longitudeHour) / 24);
    const meanAnomaly = (0.9856 * t) - 3.289;
    const trueLongitude = normalizeDegrees(
      meanAnomaly + 1.916 * Math.sin(meanAnomaly * Math.PI / 180) +
      0.020 * Math.sin(2 * meanAnomaly * Math.PI / 180) + 282.634
    );
    let rightAscension = normalizeDegrees(
      Math.atan(0.91764 * Math.tan(trueLongitude * Math.PI / 180)) * 180 / Math.PI
    );
    const longitudeQuadrant = Math.floor(trueLongitude / 90) * 90;
    const rightAscensionQuadrant = Math.floor(rightAscension / 90) * 90;
    rightAscension = (rightAscension + longitudeQuadrant - rightAscensionQuadrant) / 15;

    const sinDeclination = 0.39782 * Math.sin(trueLongitude * Math.PI / 180);
    const cosDeclination = Math.cos(Math.asin(sinDeclination));
    const latitudeRad = latitude * Math.PI / 180;
    const cosHourAngle = (
      Math.cos(90.833 * Math.PI / 180) - sinDeclination * Math.sin(latitudeRad)
    ) / (cosDeclination * Math.cos(latitudeRad));

    if (cosHourAngle > 1 || cosHourAngle < -1 || !Number.isFinite(cosHourAngle)) return null;

    let hourAngle = isSunrise
      ? 360 - Math.acos(cosHourAngle) * 180 / Math.PI
      : Math.acos(cosHourAngle) * 180 / Math.PI;
    hourAngle /= 15;
    const localMeanTime = hourAngle + rightAscension - (0.06571 * t) - 6.622;
    const universalTime = ((localMeanTime - longitudeHour) % 24 + 24) % 24;
    return new Date(Date.UTC(year, month - 1, day) + universalTime * 3600000);
  }

  function parseDateParts(isoDate) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
    if (!match) throw new Error('Choose a valid date.');
    return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  }

  function nextDateIso(isoDate) {
    const p = parseDateParts(isoDate);
    const d = new Date(Date.UTC(p.year, p.month - 1, p.day) + DAY_MS);
    return [d.getUTCFullYear(), String(d.getUTCMonth() + 1).padStart(2, '0'), String(d.getUTCDate()).padStart(2, '0')].join('-');
  }

  function localDateKey(instant, timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(instant);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  function alignEventToLocalDate(instant, targetDate, timeZone) {
    if (!instant) return null;
    const currentDate = localDateKey(instant, timeZone || 'Asia/Kolkata');
    if (currentDate > targetDate) return new Date(instant.getTime() - DAY_MS);
    if (currentDate < targetDate) return new Date(instant.getTime() + DAY_MS);
    return instant;
  }

  function baseEvents(location, isoDate) {
    const p = parseDateParts(isoDate);
    const sunrise = alignEventToLocalDate(solarEventUtc(p.year, p.month, p.day, location.lat, location.lon, true), isoDate, location.tz);
    const sunset = alignEventToLocalDate(solarEventUtc(p.year, p.month, p.day, location.lat, location.lon, false), isoDate, location.tz);
    const nextIso = nextDateIso(isoDate);
    const nextParts = parseDateParts(nextIso);
    const nextSunrise = alignEventToLocalDate(solarEventUtc(nextParts.year, nextParts.month, nextParts.day, location.lat, location.lon, true), nextIso, location.tz);
    if (!sunrise || !sunset || !nextSunrise || sunset <= sunrise || nextSunrise <= sunset) {
      throw new Error('Sunrise or sunset could not be calculated for this location and date. Please try another city or date.');
    }
    const weekday = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
    return { sunrise, sunset, nextSunrise, weekday, date: isoDate };
  }

  function splitPeriod(start, end, count) {
    const duration = (end.getTime() - start.getTime()) / count;
    return Array.from({ length: count }, (_, index) => ({
      start: new Date(start.getTime() + index * duration),
      end: new Date(start.getTime() + (index + 1) * duration)
    }));
  }

  function calculateRahuFamily(kind, events) {
    const indexes = { rahu: RAHU_SEGMENT, yamaganda: YAMA_SEGMENT, gulika: GULIKA_SEGMENT };
    const names = { rahu: 'Rahu Kaal', yamaganda: 'Yamaganda Kaal', gulika: 'Gulika Kaal' };
    const segmentIndex = indexes[kind][events.weekday];
    const segment = splitPeriod(events.sunrise, events.sunset, 8)[segmentIndex];
    return { name: names[kind], ...segment, segmentNumber: segmentIndex + 1, sunrise: events.sunrise, sunset: events.sunset };
  }

  function calculateChoghadiya(events) {
    const startIndex = CHOGHADIYA_DAY_START[events.weekday];
    const daySlots = splitPeriod(events.sunrise, events.sunset, 8).map((period, index) => {
      const name = CHOGHADIYA_CYCLE[(startIndex + index) % 7];
      return { ...period, name, quality: QUALITY[name], number: index + 1 };
    });
    const nightStartIndex = (startIndex + 5) % 7;
    const nightSlots = splitPeriod(events.sunset, events.nextSunrise, 8).map((period, index) => {
      const name = CHOGHADIYA_CYCLE[(nightStartIndex + index * 5) % 7];
      return { ...period, name, quality: QUALITY[name], number: index + 1 };
    });
    return { day: daySlots, night: nightSlots, sunrise: events.sunrise, sunset: events.sunset, nextSunrise: events.nextSunrise };
  }

  function calculateBrahma(events) {
    return {
      name: 'Brahma Muhurat',
      start: new Date(events.sunrise.getTime() - 96 * MINUTE_MS),
      end: new Date(events.sunrise.getTime() - 48 * MINUTE_MS),
      sunrise: events.sunrise
    };
  }

  function calculateAbhijit(events) {
    const duration = (events.sunset.getTime() - events.sunrise.getTime()) / 15;
    return {
      name: 'Abhijit Muhurat',
      start: new Date(events.sunrise.getTime() + 7 * duration),
      end: new Date(events.sunrise.getTime() + 8 * duration),
      sunrise: events.sunrise,
      sunset: events.sunset,
      weekday: events.weekday,
      traditionalWednesdayExclusion: events.weekday === 3
    };
  }

  function calculateHora(events) {
    const dayPeriods = splitPeriod(events.sunrise, events.sunset, 12);
    const nightPeriods = splitPeriod(events.sunset, events.nextSunrise, 12);
    const firstPlanet = WEEKDAY_PLANET_INDEX[events.weekday];
    const day = dayPeriods.map((period, index) => ({
      ...period, planet: PLANETS[(firstPlanet + index) % 7], number: index + 1
    }));
    const nightStart = (firstPlanet + 12) % 7;
    const night = nightPeriods.map((period, index) => ({
      ...period, planet: PLANETS[(nightStart + index) % 7], number: index + 1
    }));
    return { day, night, sunrise: events.sunrise, sunset: events.sunset, nextSunrise: events.nextSunrise };
  }

  function calculate(kind, location, isoDate) {
    const events = baseEvents(location, isoDate);
    switch (kind) {
      case 'rahu': return { kind, events, result: calculateRahuFamily('rahu', events) };
      case 'yamaganda': return { kind, events, result: calculateRahuFamily('yamaganda', events) };
      case 'gulika': return { kind, events, result: calculateRahuFamily('gulika', events) };
      case 'choghadiya': return { kind, events, result: calculateChoghadiya(events) };
      case 'brahma': return { kind, events, result: calculateBrahma(events) };
      case 'abhijit': return { kind, events, result: calculateAbhijit(events) };
      case 'hora': return { kind, events, result: calculateHora(events) };
      case 'sunrise': return { kind, events, result: { sunrise: events.sunrise, sunset: events.sunset, nextSunrise: events.nextSunrise } };
      default: throw new Error('This calculator is not available yet.');
    }
  }

  global.PanchangCalculations = {
    calculate,
    solarEventUtc,
    weekdays: { en: WEEKDAYS_EN, hi: WEEKDAYS_HI },
    choghadiyaHindi: CHOGHADIYA_HI,
    planetHindi: PLANET_HI,
    quality: QUALITY
  };
})(window);
