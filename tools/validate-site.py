#!/usr/bin/env python3
"""Pre-publish validation for Panchang Guide static HTML, SEO and local assets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
from html import unescape
import json, re, sys, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parent.parent
SITE='https://panchang-guide.netlify.app'
errors=[]; pages=list(ROOT.rglob('index.html'))
class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.lang=''; self.title=''; self.in_title=False; self.meta={}; self.links=[]; self.ids=set(); self.schemas=[]; self.in_json=False; self.json_buf=[]; self.has_app=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='html': self.lang=a.get('lang','')
        if tag=='title': self.in_title=True
        if tag=='meta' and a.get('name'): self.meta[a.get('name').lower()]=a.get('content','')
        if tag=='meta' and a.get('http-equiv','').lower()=='refresh': self.meta['refresh']=a.get('content','')
        if tag=='link' and a.get('rel') and a.get('href'):
            rel=' '.join(a.get('rel')) if isinstance(a.get('rel'),list) else a.get('rel')
            if 'canonical' in rel.lower(): self.meta['canonical']=a['href']
            if a.get('href','').startswith(('/','../','./')): self.links.append(a['href'])
        if tag in ('a','script','img','source'):
            for key in ('href','src'):
                v=a.get(key)
                if v and v.startswith(('/','../','./')): self.links.append(v)
        if a.get('id'): self.ids.add(a['id'])
        if tag=='script' and a.get('type','').lower()=='application/ld+json': self.in_json=True; self.json_buf=[]
        if a.get('data-panchang-app') is not None or a.get('data-calculator') is not None: self.has_app=True
    def handle_endtag(self,tag):
        if tag=='title': self.in_title=False
        if tag=='script' and self.in_json:
            raw=''.join(self.json_buf).strip()
            try: self.schemas.append(json.loads(raw))
            except Exception as e: errors.append(f'{self.current}: invalid JSON-LD: {e}')
            self.in_json=False; self.json_buf=[]
    def handle_data(self,data):
        if self.in_title: self.title+=data
        if self.in_json: self.json_buf.append(data)

def add_error(s): errors.append(s)
def walk_types(obj,out):
    if isinstance(obj,dict):
        typ=obj.get('@type')
        if isinstance(typ,str): out.append(typ)
        elif isinstance(typ,list): out.extend(typ)
        for v in obj.values(): walk_types(v,out)
    elif isinstance(obj,list):
        for x in obj: walk_types(x,out)
def breadcrumb_lengths(obj,out):
    if isinstance(obj,dict):
        if obj.get('@type')=='BreadcrumbList':
            items=obj.get('itemListElement',[])
            out.append(len(items) if isinstance(items,list) else 0)
        for value in obj.values(): breadcrumb_lengths(value,out)
    elif isinstance(obj,list):
        for value in obj: breadcrumb_lengths(value,out)
def resolve(page, href):
    u=urlparse(unescape(href)); raw=unquote(u.path)
    if not raw or raw.startswith('//'): return None,None
    target=(ROOT/raw.lstrip('/')) if raw.startswith('/') else (page.parent/raw)
    if raw.endswith('/') or (target.exists() and target.is_dir()): target=target/'index.html'
    elif not target.suffix and not target.exists():
        candidate=target/'index.html'
        if candidate.exists(): target=candidate
    try: rel=target.resolve().relative_to(ROOT.resolve())
    except Exception: return None,u.fragment
    return ROOT/rel,u.fragment

for p in pages:
    rel=p.relative_to(ROOT).as_posix(); parser=PageParser(); parser.current=rel
    raw=p.read_text(encoding='utf-8')
    try: parser.feed(raw); parser.close()
    except Exception as e: add_error(f'{rel}: HTML parser error: {e}')
    title=' '.join(parser.title.split())
    if not title: add_error(f'{rel}: missing title')
    elif len(title)>60: add_error(f'{rel}: title is {len(title)} chars (>60): {title}')
    if len(parser.meta.get('description','').strip())<40: add_error(f'{rel}: missing/short meta description')
    if not parser.lang: add_error(f'{rel}: missing html lang')
    robots=parser.meta.get('robots','').lower()
    if 'noindex' in robots and not parser.meta.get('refresh'): add_error(f'{rel}: expected index,follow for launch page')
    if 'index' not in robots and 'noindex' not in robots: add_error(f'{rel}: missing robots directive')
    can=parser.meta.get('canonical','')
    if not can.startswith(SITE+'/'): add_error(f'{rel}: missing or incorrect absolute canonical')
    types=[]
    for schema in parser.schemas: walk_types(schema,types)
    if 'BreadcrumbList' not in types: add_error(f'{rel}: missing BreadcrumbList schema')
    breadcrumb_counts=[]
    for schema in parser.schemas: breadcrumb_lengths(schema,breadcrumb_counts)
    if breadcrumb_counts and max(breadcrumb_counts)<2: add_error(f'{rel}: BreadcrumbList must contain at least two ListItems')
    # App pages should explicitly describe the tool application.
    if parser.has_app and 'WebApplication' not in types: add_error(f'{rel}: app/calculator missing WebApplication schema')
    # Check relative assets and local navigation targets.
    for href in parser.links:
        target,fragment=resolve(p,href)
        if target is None: continue
        if not target.exists(): add_error(f'{rel}: broken local target {href}')
        elif fragment and target.suffix.lower() in ('.html',''):
            try:
                target_parser=PageParser(); target_parser.current=str(target); target_parser.feed(target.read_text(encoding='utf-8'))
                if fragment not in target_parser.ids and f'name="{fragment}"' not in target.read_text(encoding='utf-8'):
                    add_error(f'{rel}: missing anchor #{fragment} in {href}')
            except Exception: pass
# Sitemap sanity: should list real current pages only.
sitemap=ROOT/'sitemap.xml'
if not sitemap.exists(): add_error('sitemap.xml missing')
else:
    try:
        tree=ET.parse(sitemap); urls=[x.text for x in tree.findall('.//{*}loc')]
        if not urls: add_error('sitemap.xml has no URLs')
        for url in urls:
            if not url.startswith(SITE+'/'): add_error(f'sitemap has non-site URL: {url}')
        if len(urls)>len(pages): add_error('sitemap has more URLs than HTML pages')
    except Exception as e: add_error(f'sitemap.xml invalid: {e}')
# Verify the expected packaged dataset and app runtime files.
data_files=list((ROOT/'assets/data/panchang').glob('*/*.json'))
if len(data_files)!=300: add_error(f'expected 300 city/year data files; found {len(data_files)}')
for rel in ['assets/js/panchang.js','assets/js/calculations.js','assets/js/cities.js','tools/render_daily_snapshots.py','tools/render-daily-timing-pages.cjs','tools/set-indexing.cjs']:
    if not (ROOT/rel).exists(): add_error(f'missing required runtime/tool: {rel}')
if errors:
    print(f'FAIL: {len(errors)} site validation issue(s) across {len(pages)} pages:')
    for x in errors[:200]: print(' -',x)
    if len(errors)>200: print(f' - ... {len(errors)-200} additional issues')
    sys.exit(1)
print(f'PASS: {len(pages)} HTML pages; titles, descriptions, lang, indexing, canonical and schema checks.')
print(f'PASS: internal links/assets and anchors checked; sitemap has {len(urls)} URLs; {len(data_files)} city/year data files present.')
