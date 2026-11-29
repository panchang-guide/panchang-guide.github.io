# Panchang Guide — content, data and release audit

## Current feature coverage

### Daily Panchang engine

- Daily Tithi, Nakshatra, Nitya Yoga and Karana at local sunrise, plus their next calculated boundary times.
- Sunrise, sunset and estimated moonrise.
- 30 Indian city datasets covering 1 January 2026 through 31 December 2035 (300 city/year JSON files; 109,560 daily records).
- Daily, tomorrow, weekly and monthly Panchang views, with raw HTML snapshots and interactive city/date controls.
- English and Hindi pages, including a daily Panchang landing page for each supported city.

### Traditional daily timing calculators

- Rahu Kaal, Yamaganda and Gulika use weekday-specific eighths of daylight.
- Choghadiya uses separate eight-part day and night cycles. Char is classified as Good (Drik-style convention); the methodology discloses that regional conventions can differ.
- Brahma Muhurat uses the explicitly selected 48-minute window from 96 to 48 minutes before sunrise.
- Abhijit is the eighth of fifteen daytime divisions. Wednesday displays a caution for traditions that exclude it.
- Hora divides day and night into twelve planetary periods.
- Sunrise/sunset use a 90.833-degree zenith approximation for the apparent upper limb with standard refraction and solar semidiameter. Observer elevation and exact local horizon are not modelled.
- Rahu Kaal and Choghadiya results are rendered into raw HTML daily; separate city pages cover 30 cities in English and Hindi.

### Calendar and observance tools

- Interactive Tithi-marker explorers for Ekadashi, Purnima, Amavasya, Pradosh and Sankashti, in English and Hindi.
- Raw HTML 2027 marker tables and annual landing pages for those five event types. The tables are astronomical signals only, not final observance decisions.
- 2027 Vivah Muhurat month pages show daily Panchang screening columns. No date is labelled auspicious and the pages are not a confirmed marriage-Muhurat calendar.
- Educational guides cover all five Panchang limbs, Paksha, Adhik Maas, Panchak, Bhadra, Sankranti and other Muhurat topics.

## Calculation method and boundaries

The packaged lunar dataset was calculated using geocentric Sun/Moon positions, Lahiri (Chitrapaksha) sidereal mode and the Moshier ephemeris. Tithi uses 12-degree Moon–Sun separation intervals; Nakshatra uses 27 equal divisions of sidereal Moon longitude; Nitya Yoga uses 27 equal divisions of the sum of sidereal Sun and Moon longitudes; Karana uses 6-degree half-Tithi intervals. Transition moments are rounded to the nearest minute and displayed in IST.

The packaged dataset is an independent calculation, not the official IMD Rashtriya Panchang. The IMD daily publication reports geocentric Panchang transition moments in IST, while sunrise-based local sampling depends on the selected city. The IMD publication may use a different ayanamsa or other calculation conventions.

Vrat/festival markers are not final observance assignments. The event explorer uses sunrise Tithi for Ekadashi/Purnima/Amavasya, Trayodashi 48 minutes after sunset for Pradosh, and Chaturthi at calculated local moonrise for Sankashti. Smarta/Vaishnava rules, Dwadashi Parana, Kshaya/Vriddhi Tithi, regional calendars and festival-specific criteria may change the observed date. The monthly Vivah pages are Panchang screening tables, not auspicious-date recommendations.

## Validation performed

- 300 city/year JSON files checked for complete consecutive dates (2026–2035).
- 109,560 daily rows checked for complete dates, valid index ranges and transition timestamps.
- Published IMD Rashtriya Panchang daily entries for 27, 28 and 29 November 2026 checked against the Chandigarh dataset for Tithi, Nakshatra, Yoga and Karana transition moments; all are within one minute (often exact to the minute).
- 720 deterministic solar/daylight regression cases run across 30 cities and 3 dates. These verify regression consistency, not a broad published-reference solar validation set.
- JavaScript syntax checks run for the calculator, Panchang UI and daily renderers.
- A static-site audit checks 328 HTML pages for titles, descriptions, language, indexing, canonical links, structured data and local links/assets; the current sitemap has 326 non-legacy URLs.

The three-day published reference check is a useful spot-check, not proof that all 109,560 rows or every regional observance assignment are certified. City coordinates are approximate centre points. Confirm important ritual timing against the regional Panchang followed by the family.

## SEO and indexing controls

- All page titles in this package are 60 characters or fewer. Search-result display can still vary by device and Google rewriting.
- Canonical and English/Hindi hreflang pairs are generated during the GitHub Pages workflow.
- BreadcrumbList and WebApplication structured data are present on relevant pages.
- Sitemap and robots.txt are regenerated during deployment.
- Canonical public pages use `index,follow`; the 404 page and legacy redirect stubs remain `noindex`. Submit the sitemap after checking the live release.

## Remaining boundaries (disclosed, not hidden)

- The astronomical data window ends on 31 December 2035.
- The 30 city coordinates are approximate centre points, not a user's exact site, altitude or horizon.
- Event explorer outputs are Tithi signals, not definitive festival/fast dates or Parana schedules.
- The site does not yet publish a fully verified all-India annual festival/vrat calendar or a comprehensive personalised ceremony-Muhurat engine.
- Vivah monthly pages are screening calendars, not personalised or confirmed auspicious Muhurats.
