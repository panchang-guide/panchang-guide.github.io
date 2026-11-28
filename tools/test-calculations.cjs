const fs = require('fs');
const vm = require('vm');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync('assets/js/cities.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('assets/js/calculations.js', 'utf8'), context);
const api = context.window.PanchangCalculations;
const cities = context.window.PANCHANG_CITIES;
const dates = ['2026-11-28', '2027-03-20', '2027-06-21'];
const kinds = ['rahu', 'yamaganda', 'gulika', 'choghadiya', 'brahma', 'abhijit', 'hora', 'sunrise'];
let total = 0;
for (const city of cities) {
  for (const date of dates) {
    for (const kind of kinds) {
      const value = api.calculate(kind, city, date);
      if (!value.events.sunrise || !value.events.sunset || value.events.nextSunrise <= value.events.sunset) {
        throw new Error(`${kind} failed for ${city.name} ${date}`);
      }
      if (['rahu', 'yamaganda', 'gulika'].includes(kind)) {
        const duration = value.result.end - value.result.start;
        const expected = (value.events.sunset - value.events.sunrise) / 8;
        if (Math.abs(duration - expected) > 1) throw new Error(`${kind} duration mismatch for ${city.name} ${date}`);
      }
      if (kind === 'choghadiya') {
        if (value.result.day.length !== 8 || value.result.night.length !== 8) throw new Error(`Choghadiya slot count failed for ${city.name}`);
        if (value.result.day[0].start.getTime() !== value.events.sunrise.getTime()) throw new Error('Choghadiya day start mismatch');
        if (value.result.night[7].end.getTime() !== value.events.nextSunrise.getTime()) throw new Error('Choghadiya night end mismatch');
      }
      if (kind === 'hora' && (value.result.day.length !== 12 || value.result.night.length !== 12)) throw new Error('Hora slot count mismatch');
      total++;
    }
  }
}
console.log(`PASS: ${total} calculations across ${cities.length} cities and ${dates.length} dates.`);
const sampleCity = cities.find(c => c.name === 'Chandigarh');
const sample = api.calculate('rahu', sampleCity, '2026-11-28').result;
console.log(`Sample Chandigarh Rahu Kaal (UTC): ${sample.start.toISOString()} – ${sample.end.toISOString()}`);
console.log('Choghadiya Saturday daytime:', api.calculate('choghadiya', sampleCity, '2026-11-28').result.day.map(x => x.name).join(' → '));
console.log('Choghadiya Saturday nighttime:', api.calculate('choghadiya', sampleCity, '2026-11-28').result.night.map(x => x.name).join(' → '));
