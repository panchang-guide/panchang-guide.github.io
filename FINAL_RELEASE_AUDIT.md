# Panchang Guide — Final release package audit

**Package date:** 28 November 2026  
**Target URL:** https://panchang-guide.github.io/  
**Deployment:** GitHub Pages via GitHub Actions  
**Indexing state:** `index,follow` on canonical public pages; legacy redirects and 404 remain `noindex`

## Included in the release

- English and Hindi website pages.
- Daily, tomorrow, weekly and monthly Panchang views.
- Daily Tithi, Nakshatra, Nitya Yoga and Karana at local sunrise, with transition times.
- Sunrise, sunset and estimated moonrise for 30 Indian cities.
- Precomputed daily Panchang dataset from 1 January 2026 through 31 December 2035: 300 city/year JSON files and 109,560 daily records.
- Server-rendered HTML daily snapshots for the homepage, Panchang pages and city pages.
- Rahu Kaal and Choghadiya raw-HTML daily results, plus 120 city-specific English/Hindi timing pages.
- Existing Rahu Kaal, Choghadiya, Yamaganda, Gulika Kaal, Brahma Muhurat, Abhijit Muhurat, Hora and Sunrise/Sunset tools.
- Ekadashi, Purnima, Amavasya, Pradosh and Sankashti Tithi-marker explorers and 2027 annual landing pages in both languages.
- Twelve 2027 Vivah Muhurat monthly screening pages in both languages.
- Methodology, limitations, educational guides, legal pages and contact page.
- BreadcrumbList and relevant WebApplication schema, canonical/hreflang metadata, robots.txt and sitemap.xml.
- Scheduled GitHub Actions workflow to refresh the daily raw-HTML timing and Panchang snapshots.

## Final checks run

| Check | Result |
|---|---:|
| HTML pages | 328 checked |
| Sitemap URLs | 326 (legacy redirects excluded) |
| Page titles | All at or below 60 characters |
| Meta descriptions / HTML language | Present and validated |
| Canonical URL | Absolute target-domain canonical on all pages |
| Robots metadata | `index,follow` on canonical pages; redirects/404 are `noindex` |
| Structured data | Valid JSON-LD; BreadcrumbList on all pages; WebApplication on tool/app pages |
| Internal local links, assets and anchors | Passed |
| City/year Panchang files | 300 checked |
| Daily Panchang records | 109,560 checked for continuous dates and valid index ranges |
| IMD reference comparison | Chandigarh, 27–29 Nov 2026; Tithi/Nakshatra/Yoga/Karana transition boundaries within 1 minute |
| Timing calculator regression suite | 720 cases passed across 30 cities and 3 dates |
| JavaScript syntax | Passed for calculator, Panchang UI and renderer scripts |
| Daily render pipeline | Completed for 30 cities, bilingual pages, weekly/monthly and 2027 Vivah pages |

The published IMD comparison is a three-day spot-check, not certification of every date, city or regional observance rule. The 720 calculator cases test deterministic regression consistency and are not a large published-sunrise reference set.

## Calculation conventions and important limitations

- Lunar positions are geocentric, calculated with the Moshier ephemeris and Lahiri (Chitrapaksha) sidereal mode.
- Tithi uses 12-degree Moon–Sun separation intervals; Nakshatra uses 27 equal sidereal lunar divisions; Nitya Yoga uses 27 equal divisions of the sum of sidereal Sun and Moon longitudes; Karana uses 6-degree half-Tithi intervals.
- Values are sampled at local sunrise; transition moments are rounded to the nearest minute.
- The dataset is independent and must not be represented as the official IMD Rashtriya Panchang. IMD publications and regional calendars can differ by astronomical conventions, ayanamsa, location and observance rules.
- Sunrise/sunset use an approximate 90.833-degree zenith convention for the apparent upper limb, with standard refraction and solar semidiameter. Observer elevation and local horizon are not modelled. Moonrise is an estimate.
- Ekadashi/Purnima/Amavasya, Pradosh and Sankashti pages show astronomical Tithi markers, not final vrat/festival assignments, Parana schedules or all-region observance dates.
- Vivah Muhurat monthly pages are Panchang screening tables, not lists of certified or auspicious wedding dates.
- The data window ends on 31 December 2035 and the 30 city points are approximate city-centre coordinates.

## Launch/indexing sequence

1. Upload the **contents** of this ZIP into the repository root; do not upload the ZIP file itself and do not nest the files inside an extra folder.
2. In GitHub Pages settings choose **GitHub Actions** as the deployment source.
3. The workflow publishes canonical pages with `index,follow`; legacy redirect stubs and the 404 page stay `noindex`. Test desktop and mobile, city/date changes, bilingual switching, and sample Panchang values.
4. After reviewing the live site, submit `https://panchang-guide.github.io/sitemap.xml` in Google Search Console.

For further methodology or feature details, read `README.md`, `CONTENT_AUDIT.md` and `RELEASE_NOTES_2026-11-28.md` in the package.
