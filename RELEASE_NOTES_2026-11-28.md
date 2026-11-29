# Panchang Guide — complete release candidate (28 November 2026)

## Included in this release

- 2026–2035 Lahiri-based daily Panchang dataset for 30 Indian cities: Tithi, Nakshatra, Nitya Yoga, Karana, sunrise, sunset and estimated moonrise.
- Interactive daily, tomorrow, weekly and monthly Panchang views, plus raw HTML snapshots for crawler-visible first-page content.
- English/Hindi city Panchang pages for all 30 supported cities.
- Interactive Ekadashi, Purnima, Amavasya, Pradosh and Sankashti date-marker explorers; raw HTML 2027 tables and annual 2027 landing pages are included.
- 2027 month-wise Vivah Muhurat Panchang screening pages; they deliberately do not mark dates as auspicious.
- Rahu Kaal and Choghadiya daily results rendered as raw HTML, with city-specific English/Hindi pages for 30 cities.
- Existing Rahu Kaal, Choghadiya, Yamaganda, Gulika, Brahma Muhurat, Abhijit Muhurat, Hora and sunrise/sunset calculators.
- Screenshot-driven CSS adjustments for form widths, responsive cards and long time ranges.
- Choghadiya `Char` classified as Good using the disclosed Drik-style convention.
- Abhijit Wednesday caution shown for traditions that exclude Wednesday.
- Brahma Muhurat convention explicitly documented as 96 to 48 minutes before sunrise.
- Sunrise method documented as apparent upper limb with standard refraction/semidiameter (90.833° zenith); no elevation correction.
- Page titles shortened to 60 characters or fewer; BreadcrumbList and WebApplication structured data added where relevant.
- Preferred `/rahu-kaal/` paths retained; old `/rahukaal/` paths are noindex redirects.
- Canonical URLs, English/Hindi hreflang, sitemap and robots files generated during deployment.
- Daily GitHub Actions workflow refreshes raw HTML date/timing snapshots.
- Canonical public pages are `index,follow`; legacy redirects and the 404 page remain `noindex`.

## Calculation and editorial boundaries

The daily dataset uses geocentric Sun/Moon positions, Lahiri (Chitrapaksha) sidereal mode and the Moshier ephemeris. Tithi, Nakshatra, Nitya Yoga and Karana follow their astronomical angular definitions. Results cover the 30 listed city centres and dates from 2026 through 2035; they are an independent calculation, not official IMD values.

Published IMD Rashtriya Panchang boundary times for 27–29 November 2026 have been cross-checked for the four lunar Panchang limbs; the tested transition times agree within one minute. This is a three-day spot-check, not certification of the whole ten-year dataset.

Event explorers show astronomical Tithi markers only. They do not determine all Smarta/Vaishnava fasting assignments, Parana windows or regional festival decisions. Vivah month pages are screening calendars, not verified auspicious wedding-date recommendations. The site does not yet offer a fully verified all-India annual vrat/festival calendar or personalised ceremony-Muhurat engine.

## Automated checks included

- `python tools/validate-panchang-data.py` — checks 300 datasets, 109,560 date rows and three published IMD sample dates.
- `node tools/test-calculations.cjs` — runs 720 deterministic daylight timing regressions.
- `python tools/validate-site.py` — checks 328 HTML pages, metadata, indexing directives, canonical URLs, structured data and local links/assets.
- Node syntax checks run in GitHub Actions for all browser-side scripts and timing renderers.

See `CONTENT_AUDIT.md` and `README.md` for the exact methodology, publishing steps and known limitations.

## Follow-up fixes (2026-11-29)
- Daily Rahu Kaal and Choghadiya calculators now detect an outdated pre-rendered result on page load and recalculate for the current India date. This protects visitors when the scheduled daily build is delayed or fails.
- Ekadashi, Purnima and Amavasya event lists now identify skipped Tithis between consecutive local sunrises and show the bounded date/time window instead of an em dash. Exact ingress/egress clock times are not present in the current event dataset, so the UI clearly labels the sunrise-to-sunrise bounds rather than inventing exact times.
- Shortened the Date Explorer and Vara meta descriptions.
- City/state labels now avoid repeating identical values (for example, “Chandigarh, Chandigarh”). The daily-page generator includes the same rule for future builds.
