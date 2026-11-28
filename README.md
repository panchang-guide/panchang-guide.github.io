# Panchang Guide — GitHub Pages release

Panchang Guide is a bilingual (English/Hindi) static website for daily Panchang, traditional timing tools and educational guides. It is designed for the root GitHub Pages URL `https://panchang-guide.github.io/` and requires no server, database or build framework.

## What's included

- English and Hindi homepages, legal pages and topic library.
- Daily Panchang with Tithi, Nakshatra, Nitya Yoga, Karana, sunrise, sunset and estimated moonrise.
- Daily, tomorrow, weekly and monthly Panchang views.
- City pages for 30 Indian cities, with pre-rendered Panchang data in the HTML.
- Rahu Kaal and Choghadiya tools with raw HTML results, plus city-specific English/Hindi timing pages.
- Rahu Kaal, Choghadiya, Yamaganda, Gulika Kaal, Brahma Muhurat, Abhijit Muhurat, Hora and sunrise/sunset calculators.
- Ekadashi, Purnima, Amavasya, Pradosh and Sankashti astronomical Tithi-marker explorers.
- 2027 Vivah Muhurat monthly Panchang screening pages. These are not confirmed lists of auspicious wedding dates.
- 2026–2035 precomputed daily Panchang data for 30 cities (300 city/year JSON files).
- Responsive layouts, page metadata, breadcrumb and WebApplication structured data, English/Hindi hreflang, canonical URLs and XML sitemap.

## Panchang calculation policy

The five-limb daily dataset uses geocentric Sun/Moon positions, Lahiri (Chitrapaksha) sidereal mode and the Moshier ephemeris calculation. Tithi uses 12-degree Moon–Sun separation intervals; Nakshatra uses 27 equal divisions of sidereal Moon longitude; Nitya Yoga uses 27 equal divisions of the sum of sidereal Sun and Moon longitudes; Karana uses 6-degree half-Tithi intervals. Daily values are sampled at local sunrise and transition times are rounded to the nearest minute.

The packaged data covers 1 January 2026 through 31 December 2035. Results use the city-centre coordinates in `assets/js/cities.js` and India Standard Time. The data is an independent calculation and is not the official IMD Rashtriya Panchang. IMD's publication may use different astronomical conventions and ayanamsa values.

Vrat/festival markers are not final observance assignments. The event explorer uses sunrise Tithi for Ekadashi/Purnima/Amavasya, an evening Trayodashi marker for Pradosh, and Chaturthi at local moonrise for Sankashti. Smarta/Vaishnava rules, Dwadashi Parana, Kshaya/Vriddhi Tithi, regional calendars and festival-specific criteria can change the date observed. The monthly Vivah pages are Panchang screening tables, not auspicious-date recommendations.

Sunrise and sunset use an approximate 90.833-degree zenith convention for the apparent upper limb, including standard refraction and solar semidiameter. Observer elevation and local horizon are not separately modelled. Moonrise is also an estimate. Use a trusted local Panchang for important ritual decisions.

## Publish on GitHub Pages

1. Create or use the repository `panchang-guide` under the GitHub account that owns `panchang-guide.github.io`.
2. Upload the **contents** of this release ZIP into the repository root (not the enclosing folder and not the ZIP file itself).
3. In **Settings → Pages**, select **GitHub Actions** as the build/deployment source.
4. Push to `main`. The workflow validates the packaged data, runs calculator tests, creates daily raw HTML snapshots, generates the city-specific Rahu Kaal/Choghadiya pages, writes canonical/hreflang tags and sitemap, then deploys.
5. The workflow also refreshes the raw daily data every day at approximately 00:45 IST.

## Indexing is intentionally disabled for this release

Every HTML page is shipped with `noindex,follow`. This allows the site to be tested without asking Google to index the in-progress release. `robots.txt` permits crawling; it does not block Google from seeing the noindex directive. Do not submit the sitemap in Search Console yet.

After you have reviewed the live website and decided that the content, data and policies are final, run:

```bash
node tools/set-indexing.cjs enable
```

Commit and push the changed HTML files. The next deployment will publish `index,follow`. Then submit `https://panchang-guide.github.io/sitemap.xml` in Google Search Console. To return to development mode, run `node tools/set-indexing.cjs disable` and redeploy.

## Files and maintenance

- `assets/js/calculations.js` — browser-side solar/daylight timing calculators.
- `assets/js/panchang.js` — bilingual Panchang data viewer.
- `assets/js/cities.js` — city names and approximate centre coordinates.
- `assets/data/panchang/<city>/<year>.json` — daily precomputed five-limb dataset.
- `tools/render-daily-timing-pages.cjs` — raw HTML timing pages and snapshots.
- `tools/render_daily_snapshots.py` — raw HTML daily Panchang snapshots.
- `tools/validate-panchang-data.py` — dataset integrity and sample reference validation.
- `tools/test-calculations.cjs` — 720 existing deterministic regression cases for solar/daylight calculators.
- `tools/generate-seo-files.cjs` — canonical, hreflang, sitemap and robots generation.
- `tools/set-indexing.cjs` — explicit indexing switch for the final launch.

## Sources and references

- IMD Rashtriya Panchang explanation: https://packolkata.imd.gov.in/panchang/en/explanation
- IMD Rashtriya Panchang information: https://mausam.imd.gov.in/responsive/rashtriyPanchang.php
- NOAA Solar Calculator calculation details: https://gml.noaa.gov/grad/solcalc/calcdetails.html
- Choghadiya regional tradition notes: https://epandit.in/en/learn/panchang/choghadiya and https://udyogjyotish.com/en/learn/choghadiya

The site is independently prepared and is not affiliated with or endorsed by the above sources.
