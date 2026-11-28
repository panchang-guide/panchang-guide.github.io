"""Validate the packaged 2026–2035 Lahiri Panchang data and an IMD published-day sample."""
import datetime as dt, json, re, calendar
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
DATA=ROOT/'assets'/'data'/'panchang'
text=(ROOT/'assets'/'js'/'cities.js').read_text(encoding='utf-8')
block=text.split('window.PANCHANG_CITIES =',1)[1].split('];',1)[0]+']'
cities=[]
for m in re.finditer(r"\{name:'([^']+)', state:'([^']+)', lat:([0-9.-]+), lon:([0-9.-]+), tz:'([^']+)'\}",block):
    name,state,lat,lon,tz=m.groups(); slug=re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-'); cities.append((name,slug))
assert len(cities)==30, f'Expected 30 cities, found {len(cities)}'
files=0; rows_total=0
for name,slug in cities:
    for year in range(2026,2036):
        p=DATA/slug/f'{year}.json'
        assert p.exists(), f'Missing dataset: {p}'
        obj=json.loads(p.read_text(encoding='utf-8'))
        rows=obj['rows']; expected=366 if calendar.isleap(year) else 365
        assert len(rows)==expected, f'{slug} {year}: {len(rows)} != {expected}'
        assert obj['timezone']=='Asia/Kolkata', f'Wrong timezone: {p}'
        for i,r in enumerate(rows):
            assert len(r)>=16, f'Bad row shape in {p}: {r}'
            assert r[0]==(dt.date(year,1,1)+dt.timedelta(days=i)).isoformat(), f'Date gap in {p}: row {i}'
            assert 0<=r[4]<30 and 0<=r[6]<27 and 0<=r[8]<27 and 0<=r[10]<60, f'Invalid index in {p}: {r}'
            assert r[1] and r[2] and r[3] and r[5]>=r[1] and r[7]>=r[1] and r[9]>=r[1] and r[11]>=r[1], f'Invalid event timestamp in {p}: {r}'
        files+=1; rows_total+=len(rows)
# Independent published reference checks: IMD daily Panchang for 27–29 Nov 2026.
# Panchang transition moments are geocentric and published in IST, so the boundary
# instants are location-independent; sunrise sampling itself remains city-specific.
sample=json.loads((DATA/'chandigarh'/'2026.json').read_text(encoding='utf-8'))
def ist(minute):
    return dt.datetime.fromtimestamp(minute*60,dt.timezone.utc).astimezone(dt.timezone(dt.timedelta(hours=5,minutes=30)))
rows_by_date={r[0]:r for r in sample['rows']}
expected_by_date={
 '2026-11-27': {'tithi':'2026-11-27 09:49','nakshatra':'2026-11-27 15:09','yoga':'2026-11-27 23:52','karana':'2026-11-27 09:49'},
 '2026-11-28': {'tithi':'2026-11-29 03:58','nakshatra':'2026-11-28 12:51','yoga':'2026-11-28 20:18','karana':'2026-11-28 17:16'},
 '2026-11-29': {'tithi':'2026-11-30 01:47','nakshatra':'2026-11-29 11:00','yoga':'2026-11-29 17:09','karana':'2026-11-29 14:48'},
}
# The values above are taken from the IMD Positional Astronomy Centre daily text.
for day, expected in expected_by_date.items():
    row=rows_by_date[day]
    actuals={'tithi':row[5],'nakshatra':row[7],'yoga':row[9],'karana':row[11]}
    for label,actual in actuals.items():
        got=ist(actual).strftime('%Y-%m-%d %H:%M')
        a=dt.datetime.strptime(got,'%Y-%m-%d %H:%M'); b=dt.datetime.strptime(expected[label],'%Y-%m-%d %H:%M')
        assert abs((a-b).total_seconds())<=60, f'{day} {label} IMD sample mismatch: {got} != {expected[label]}'
print(f'PASS: {files} city-year files; {rows_total:,} daily rows; complete dates and index ranges.')
print('PASS: Chandigarh 27–29 Nov 2026 sample agrees with published IMD Tithi/Nakshatra/Yoga/Karana boundaries to within 1 minute.')
