import json, re, datetime as dt, calendar
from pathlib import Path
from zoneinfo import ZoneInfo
ROOT=Path(__file__).resolve().parent.parent
DATA=ROOT/'assets/data/panchang'
T_EN=['Shukla Pratipada','Shukla Dwitiya','Shukla Tritiya','Shukla Chaturthi','Shukla Panchami','Shukla Shashthi','Shukla Saptami','Shukla Ashtami','Shukla Navami','Shukla Dashami','Shukla Ekadashi','Shukla Dwadashi','Shukla Trayodashi','Shukla Chaturdashi','Purnima','Krishna Pratipada','Krishna Dwitiya','Krishna Tritiya','Krishna Chaturthi','Krishna Panchami','Krishna Shashthi','Krishna Saptami','Krishna Ashtami','Krishna Navami','Krishna Dashami','Krishna Ekadashi','Krishna Dwadashi','Krishna Trayodashi','Krishna Chaturdashi','Amavasya']
T_HI=['शुक्ल प्रतिपदा','शुक्ल द्वितीया','शुक्ल तृतीया','शुक्ल चतुर्थी','शुक्ल पंचमी','शुक्ल षष्ठी','शुक्ल सप्तमी','शुक्ल अष्टमी','शुक्ल नवमी','शुक्ल दशमी','शुक्ल एकादशी','शुक्ल द्वादशी','शुक्ल त्रयोदशी','शुक्ल चतुर्दशी','पूर्णिमा','कृष्ण प्रतिपदा','कृष्ण द्वितीया','कृष्ण तृतीया','कृष्ण चतुर्थी','कृष्ण पंचमी','कृष्ण षष्ठी','कृष्ण सप्तमी','कृष्ण अष्टमी','कृष्ण नवमी','कृष्ण दशमी','कृष्ण एकादशी','कृष्ण द्वादशी','कृष्ण त्रयोदशी','कृष्ण चतुर्दशी','अमावस्या']
N_EN=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati']
N_HI=['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्वा फाल्गुनी','उत्तरा फाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वाभाद्रपद','उत्तराभाद्रपद','रेवती']
Y_EN=['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyana','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti']
Y_HI=['विष्कम्भ','प्रीति','आयुष्मान','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान','परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','इन्द्र','वैधृति']
K_EN=['Kimstughna','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Shakuni','Chatushpada','Naga']
K_HI=['किंस्तुघ्न','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि','शकुनि','चतुष्पद','नाग']

def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def read(city,year):
 p=DATA/city/f'{year}.json'
 return {r[0]:r for r in json.loads(p.read_text())['rows']}
def t(mins,lang):
 if not mins:return '—'
 return dt.datetime.fromtimestamp(mins*60,dt.timezone.utc).astimezone(dt.timezone(dt.timedelta(hours=5,minutes=30))).strftime('%-I:%M %p' if lang=='en' else '%-I:%M %p')
MONTHS_HI=['जनवरी','फरवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर']
def datefmt(iso,lang):
 d=dt.date.fromisoformat(iso)
 return d.strftime('%d %B %Y') if lang=='en' else f'{d.day} {MONTHS_HI[d.month-1]} {d.year}'
def snapshot(rows,city_name,lang,title=''):
 hi=lang=='hi'; tithi=T_HI if hi else T_EN; nak=N_HI if hi else N_EN; yoga=Y_HI if hi else Y_EN; kar=K_HI if hi else K_EN
 if not rows:return ''
 first=rows[0]
 if len(rows)==1:
  r=first
  labels=['तिथि','नक्षत्र','योग','करण'] if hi else ['Tithi','Nakshatra','Yoga','Karana']
  vals=[tithi[r[4]],nak[r[6]],yoga[r[8]],kar[r[10]]]
  ends=[r[5],r[7],r[9],r[11]]
  labs=['सूर्योदय','सूर्यास्त','चंद्रोदय'] if hi else ['Sunrise','Sunset','Moonrise']
  solar=[t(r[1],lang),t(r[2],lang),t(r[14],lang) if r[14] else ('उपलब्ध नहीं' if hi else 'Not available')]
  rowhtml=''.join(f'<tr><th>{lab}</th><td>{v}</td><td>{"समाप्ति " if hi else "Ends "}{t(end,lang)}</td></tr>' for lab,v,end in zip(labels,vals,ends))
  solarhtml=''.join(f'<div><small>{lab}</small><strong>{v}</strong></div>' for lab,v in zip(labs,solar))
  return f'''<div class="panchang-snapshot" data-static-snapshot="{r[0]}"><h2>{html_escape(title or ("Panchang for " if not hi else "पंचांग: ")+datefmt(r[0],lang))}</h2><div class="panchang-solar-grid">{solarhtml}</div><div class="table-scroll"><table class="content-table"><thead><tr><th>{'पंचांग अंग' if hi else 'Panchang element'}</th><th>{'सूर्योदय पर' if hi else 'At sunrise'}</th><th>{'समाप्ति' if hi else 'Ends'}</th></tr></thead><tbody>{rowhtml}</tbody></table></div><p class="small-note">{'यह स्थिर HTML स्नैपशॉट है; इंटरैक्टिव नियंत्रण में शहर/तारीख बदल सकते हैं।' if hi else 'This is a server-rendered HTML snapshot. Use the interactive controls below to change city or date.'}</p></div>'''
 # monthly / weekly table
 body=[]
 for r in rows:
  wd=dt.date.fromisoformat(r[0]).weekday(); wk=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][wd] if not hi else ['सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार','रविवार'][wd]
  body.append(f'<tr><td>{datefmt(r[0],lang)}</td><td>{wk}</td><td>{tithi[r[4]]}</td><td>{nak[r[6]]}</td><td>{yoga[r[8]]}</td><td>{kar[r[10]]}</td><td>{t(r[1],lang)}</td><td>{t(r[2],lang)}</td></tr>')
 return f'''<div class="panchang-snapshot"><h2>{html_escape(title)}</h2><div class="table-scroll"><table class="content-table panchang-table"><thead><tr><th>{'तारीख' if hi else 'Date'}</th><th>{'वार' if hi else 'Weekday'}</th><th> Tithi </th><th>Nakshatra</th><th>{'योग' if hi else 'Yoga'}</th><th>{'करण' if hi else 'Karana'}</th><th>{'सूर्योदय' if hi else 'Sunrise'}</th><th>{'सूर्यास्त' if hi else 'Sunset'}</th></tr></thead><tbody>{''.join(body)}</tbody></table></div><p class="small-note">{'तिथि और नक्षत्र स्थानीय सूर्योदय पर लिए गए हैं।' if hi else 'Tithi and Nakshatra are sampled at local sunrise.'}</p></div>'''
def html_escape(x): return str(x).replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

def patch_app(path,html_block):
 text=path.read_text(encoding='utf-8')
 pat=r'(<section class="calculator-card" data-panchang-app[^>]*>)(.*?)(</section>)'
 m=re.search(pat,text,re.S)
 if not m: return False
 text=text[:m.start()]+m.group(1)+'<!-- SNAPSHOT_START -->'+html_block+'<!-- SNAPSHOT_END -->'+m.group(3)+text[m.end():]
 path.write_text(text,encoding='utf-8'); return True

# Refresh dynamic pages with raw HTML snapshots. The GitHub Actions daily workflow repeats this before deploying.
today=dt.datetime.now(dt.timezone.utc).astimezone(ZoneInfo('Asia/Kolkata')).date().isoformat()
if today<'2026-01-01' or today>'2035-12-31': today='2026-11-28'
city_data={}
# Main selected city defaults to Chandigarh.
for c in json.loads((ROOT/'assets/js/cities.json').read_text()) if (ROOT/'assets/js/cities.json').exists() else []: pass
# read names from JS source
text=(ROOT/'assets/js/cities.js').read_text(); block=text.split('window.PANCHANG_CITIES =',1)[1].split('];',1)[0]+']'
cities=[]
for m in re.finditer(r"\{name:'([^']+)', state:'([^']+)', lat:([0-9.-]+), lon:([0-9.-]+), tz:'([^']+)'\}",block):
 name,state,lat,lon,tz=m.groups(); cities.append({'name':name,'state':state,'slug':slug(name)})
for c in cities: city_data[c['slug']]=read(c['slug'],int(today[:4]))
for c in cities:
 for lang in ['en','hi']:
  path=ROOT/(('panchang/'+c['slug']) if lang=='en' else ('hi/panchang/'+c['slug']))/'index.html'
  row=city_data[c['slug']].get(today)
  if row and path.exists(): patch_app(path,snapshot([row],c['name'],lang))
# General today/tomorrow and weekly and current-month pages use Chandigarh raw snapshots.
ch=city_data['chandigarh']
for slugname,lang in [('panchang-today','en'),('panchang-today','hi'),('panchang-tomorrow','en'),('panchang-tomorrow','hi')]:
 path=ROOT/(slugname if lang=='en' else 'hi/'+slugname)/'index.html'
 d=dt.date.fromisoformat(today)+(dt.timedelta(days=1) if slugname=='panchang-tomorrow' else dt.timedelta())
 row=read('chandigarh',d.year).get(d.isoformat())
 if path.exists() and row: patch_app(path,snapshot([row],'Chandigarh',lang))
for lang in ['en','hi']:
 p=ROOT/('weekly-panchang' if lang=='en' else 'hi/weekly-panchang')/'index.html'
 if p.exists():
  rows=[]
  for i in range(7):
   d=dt.date.fromisoformat(today)+dt.timedelta(days=i)
   if 2026<=d.year<=2035: rows.append(read('chandigarh',d.year).get(d.isoformat()))
  rows=[r for r in rows if r]
  if rows: patch_app(p,snapshot(rows,'Chandigarh',lang,'Weekly Panchang · Chandigarh' if lang=='en' else 'साप्ताहिक पंचांग · चंडीगढ़'))
 p=ROOT/('monthly-panchang' if lang=='en' else 'hi/monthly-panchang')/'index.html'
 if p.exists():
  y,m=map(int,today[:7].split('-')); last=calendar.monthrange(y,m)[1]; rows=[read('chandigarh',y).get(f'{y}-{m:02d}-{d:02d}') for d in range(1,last+1)]; rows=[r for r in rows if r]
  if rows: patch_app(p,snapshot(rows,'Chandigarh',lang,f'{calendar.month_name[m]} {y} · Chandigarh' if lang=='en' else f'{m} {y} · चंडीगढ़'))
# Monthly 2027 pages are archival: include the full default-city month table directly in source HTML.
for mi,ms in enumerate(['january','february','march','april','may','june','july','august','september','october','november','december'],1):
 last=calendar.monthrange(2027,mi)[1]; rows=[read('chandigarh',2027).get(f'2027-{mi:02d}-{d:02d}') for d in range(1,last+1)]; rows=[r for r in rows if r]
 for lang in ['en','hi']:
  p=ROOT/('vivah-muhurat-2027' if lang=='en' else 'hi/vivah-muhurat-2027')/ms/'index.html'
  if p.exists() and rows: patch_app(p,snapshot(rows,'Chandigarh',lang,f'Chandigarh · {calendar.month_name[mi]} 2027'))

# Add homepage daily raw HTML snapshot (same server-rendered data as the tool page).
home=ROOT/'index.html'; tx=home.read_text(encoding='utf-8')
row=ch.get(today)
if row:
 block=snapshot([row],'Chandigarh','en','Today’s Panchang · Chandigarh')
 section=f'<section class="section"><div class="container"><div class="section-head"><div><div class="section-kicker">DAILY PANCHANG</div><h2 class="section-title">Today’s Panchang in Chandigarh</h2><p class="section-subtitle">Tithi, Nakshatra, Yoga and Karana at local sunrise. Choose another city or date for a live view.</p></div><a href="/panchang-today/">Open daily Panchang →</a></div>{block}</div></section>'
 if '<!-- HOME_PANCHANG_SNAPSHOT -->' in tx: tx=re.sub(r'<!-- HOME_PANCHANG_SNAPSHOT -->.*?<!-- /HOME_PANCHANG_SNAPSHOT -->',f'<!-- HOME_PANCHANG_SNAPSHOT -->{section}<!-- /HOME_PANCHANG_SNAPSHOT -->',tx,flags=re.S)
 else: tx=tx.replace('</main>',f'<!-- HOME_PANCHANG_SNAPSHOT -->{section}<!-- /HOME_PANCHANG_SNAPSHOT --></main>')
 home.write_text(tx,encoding='utf-8')
# Raw-HTML 2027 event-marker snapshots for crawlable annual date intent.
# These are astronomical markers only, not final fast/festival observance assignments.
EVENTS={
 'ekadashi': {'en':('Ekadashi Tithi markers in 2027 · Chandigarh','dates when Shukla or Krishna Ekadashi is present at local sunrise','Sunrise'), 'hi':('2027 में एकादशी तिथि संकेत · चंडीगढ़','जिन तारीखों में स्थानीय सूर्योदय पर शुक्ल या कृष्ण एकादशी तिथि मौजूद है','सूर्योदय')},
 'purnima': {'en':('Purnima Tithi markers in 2027 · Chandigarh','dates when Purnima Tithi is present at local sunrise','Sunrise'), 'hi':('2027 में पूर्णिमा तिथि संकेत · चंडीगढ़','जिन तारीखों में स्थानीय सूर्योदय पर पूर्णिमा तिथि मौजूद है','सूर्योदय')},
 'amavasya': {'en':('Amavasya Tithi markers in 2027 · Chandigarh','dates when Amavasya Tithi is present at local sunrise','Sunrise'), 'hi':('2027 में अमावस्या तिथि संकेत · चंडीगढ़','जिन तारीखों में स्थानीय सूर्योदय पर अमावस्या तिथि मौजूद है','सूर्योदय')},
 'pradosh': {'en':('Pradosh Trayodashi markers in 2027 · Chandigarh','dates when Trayodashi is present 48 minutes after sunset','After sunset'), 'hi':('2027 में प्रदोष त्रयोदशी संकेत · चंडीगढ़','जिन तारीखों में सूर्यास्त के 48 मिनट बाद त्रयोदशी मौजूद है','सूर्यास्त के बाद')},
 'sankashti': {'en':('Sankashti Chaturthi markers in 2027 · Chandigarh','dates when Chaturthi is present at the calculated local moonrise','Moonrise'), 'hi':('2027 में संकष्टी चतुर्थी संकेत · चंडीगढ़','जिन तारीखों में गणना किए गए स्थानीय चंद्रोदय पर चतुर्थी मौजूद है','चंद्रोदय')}
}
def event_snapshot(rows,event,lang):
 rows=list(rows)
 hi=lang=='hi'; title,explain,time_label=EVENTS[event][lang]; hits=[]
 for i,r in enumerate(rows):
  if event in ('ekadashi','purnima','amavasya'):
   targets={'ekadashi':(10,25),'purnima':(14,),'amavasya':(29,)}[event]
   if r[4] in targets:
    hits.append((r,r[1],(T_HI if hi else T_EN)[r[4]],datefmt(r[0],lang),'At local sunrise' if not hi else 'स्थानीय सूर्योदय पर'))
   # If a target Tithi is skipped between consecutive sunrise samples, show the
   # bounded two-date interval instead of silently dropping it. Exact transition
   # moments are not part of this sunrise-sampled table, so do not invent a time.
   if i+1<len(rows):
    nxt=rows[i+1]; prev_idx=r[4]; next_idx=nxt[4]; delta=(next_idx-prev_idx)%30
    if 1<delta<15:
     for step in range(1,delta):
      skipped=(prev_idx+step)%30
      if skipped in targets:
       label=(T_HI if hi else T_EN)[skipped]
       span=f"{dt.date.fromisoformat(r[0]).day}–{dt.date.fromisoformat(nxt[0]).day} {MONTHS_HI[dt.date.fromisoformat(r[0]).month-1]} {dt.date.fromisoformat(r[0]).year}" if hi else f"{dt.date.fromisoformat(r[0]).day}–{dt.date.fromisoformat(nxt[0]).day} {dt.date.fromisoformat(r[0]).strftime('%B %Y')}"
       basis='Between consecutive sunrises' if not hi else 'दो सूर्योदय के बीच'
       hits.append((r,None,label,span,basis))
   continue
  if event=='pradosh' and r[13] not in (12,27): continue
  if event=='sankashti' and (r[15] not in (3,18) or not r[14]): continue
  stamp=r[2]+48 if event=='pradosh' else r[14]
  idx=r[13] if event=='pradosh' else r[15]
  names=T_HI if hi else T_EN
  hits.append((r,stamp,names[idx],datefmt(r[0],lang),time_label))
 rows_html=''.join(f'<tr><td>{date_label}</td><td>{name}</td><td>{t(stamp,lang) if stamp is not None else ("—" if hi else "—")}</td><td>{basis}</td></tr>' for r,stamp,name,date_label,basis in hits)
 headers=['तारीख','तिथि','समय','समय का आधार'] if hi else ['Date','Tithi','Time','Time basis']
 disclaimer=('ये खगोलीय तिथि-संकेत हैं, अंतिम व्रत या पर्व पालन-तिथि नहीं। क्षेत्रीय नियम, दो दिन की तिथि, पारण और परंपरा के कारण तारीख बदल सकती है।' if hi else 'These are astronomical Tithi markers, not final fasting or festival observance dates. Regional rules, two-day Tithis, Parana and tradition can change the observed date.')
 city=('शहर: चंडीगढ़।' if hi else 'City: Chandigarh.')
 return f"""<div class=\"panchang-snapshot event-snapshot\"><h2>{html_escape(title)}</h2><p>{html_escape(explain)}। {city}</p><div class=\"table-scroll\"><table class=\"content-table panchang-table\"><thead><tr>{''.join('<th>'+h+'</th>' for h in headers)}</tr></thead><tbody>{rows_html}</tbody></table></div><p class=\"small-note\">{disclaimer}</p></div>"""
ANNUAL_SLUG={'ekadashi':'ekadashi-2027-dates','purnima':'purnima-2027-dates','amavasya':'amavasya-2027-dates','pradosh':'pradosh-vrat-2027-dates','sankashti':'sankashti-chaturthi-2027-dates'}
for event in EVENTS:
 for lang in ['en','hi']:
  snapshot_html=event_snapshot(read('chandigarh',2027).values(),event,lang)
  page=ROOT/('date-explorer' if lang=='en' else 'hi/date-explorer')/event/'index.html'
  if page.exists(): patch_app(page,snapshot_html)
  annual=ROOT/(ANNUAL_SLUG[event] if lang=='en' else 'hi/'+ANNUAL_SLUG[event])/'index.html'
  if annual.exists(): patch_app(annual,snapshot_html)

print(f'Rendered daily Panchang snapshots for {len(cities)} cities, bilingual pages, weekly/monthly pages and 2027 Vivah monthly pages for {today}.')
