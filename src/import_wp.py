"""Offline importer. Run with the path to extracted old/wp-json from the dated backup.
Requires Python 3 and Beautiful Soup 4. No requests to the live site.
"""
from pathlib import Path
from bs4 import BeautifulSoup, Comment
from urllib.parse import urlsplit, parse_qs, urljoin
import sys, re, json, hashlib, html

root = Path(__file__).resolve().parent.parent
source = Path(sys.argv[1])
data = root / 'data'
def read(p):
    return json.loads(p.read_text(encoding='utf-8'))
def save(name, value):
    (data / name).write_text(json.dumps(value, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
media = read(data / 'inline-images.json')
dimensions = read(data / 'image-size.json')
routes = read(root / 'deploy/redirects.json')
pages = read(source/'pages.json')
posts = read(source/'posts.json')
ids = {x['id']: x for x in pages+posts}
assert len(ids)==98 and ids[1949]['content']==ids[943]['content']
allow = set('p strong li br a div img b em ul tr i u ol sup h3 table tbody td h2 hr blockquote sub'.split())
def canon(s):
    return re.sub(r'\s+', '', s)
def fingerprint(s):
    return hashlib.sha256(canon(s).encode()).hexdigest()
def link(href):
    if href in media:
        return '/assets/content/'+media[href]
    if not href or href.startswith(('file:', '134849.htm', '264040.htm')): return ''
    if href.startswith(('#_edn','mailto:', 'tel:')): return href
    u=urlsplit(urljoin('https://lecode.by/',href))
    if u.scheme not in ('http','https'): return ''
    if u.hostname in ('lecode.by','www.lecode.by'):
        for key,values in parse_qs(u.query).items():
            if key in routes['query']:return routes['query'][key][values[0]]
        return routes['paths'].get(u.path,u.path)
    if u.hostname not in {'city-brest.gov.by','pravo.by','www.pravo.by','www.fincom.lt',
            'www.tehkarta.by','att.bsc.by','info-center.by','registry.belgiss.by',
            'standartno.by','www.gb.by','belstat.gov.by','www.belstat.gov.by'}:
        raise ValueError('Unreviewed third-party host '+str(u.hostname))
    if u.hostname=='city-brest.gov.by':return ''
    return href

def cleaned(entry):
    key=entry['id']
    doc=BeautifulSoup(entry['content']['rendered'],'html.parser')
    for tag in doc.select('script,style,iframe'): tag.decompose()
    for c in doc.find_all(string=lambda s:isinstance(s,Comment)): c.extract()
    # Only remove two confirmed foreign pharmaceutical ads. The surrounding
    # layout ID also occurs on legitimate text, so do not remove by ID.
    if key in (18,540):
        dead=doc.select('a[href*="doctor-increases.com"],a[href*="wissen-ist-respekt.com"]')
        assert len(dead)==1
        dead[0].find_parent('p').decompose()
    text=doc.get_text()
    record=dict(id=key, title=html.unescape(entry['title']['rendered']).strip(),
                date=entry['date'][:10], path=urlsplit(entry['link']).path,
                text_sha256=fingerprint(text))
    if key==1224: record['path']='/news/svarka-2016/'
    if key==1949: record['path']='/otzyivyi/'
    if key in (943,1949):
        record['captions']=[el.get_text(' ',strip=True) for el in doc.select('li')]
        assert len(record['captions'])==46
        return record
    if key==76:
        table=[[c.get_text(' ',strip=True) for c in row.select('td')] for row in doc.select('tr') if row.get_text(strip=True)]
        record.update(table=table,notes=[p.get_text(' ',strip=True) for p in doc.find_all('p',recursive=False)])
        return record
    if key==30:
        record['benefits']=[li.get_text(' ',strip=True) for li in doc.select('.why_we li')]
        doc.select_one('.why_we').decompose()
        group=doc.select('p')[1]
        record['offers']=[s.strip() for s in re.split('(?=—)',group.get_text(' ',strip=True)) if s.strip()]
        assert len(record['offers'])==21
        record['paragraphs']=[p.get_text('',strip=False).strip() for p in doc.select('p') if p!=group]
        return record
    if key==18:
        record['lines']=[doc.td.get_text(' ',strip=True),'СХЕМА РАСПОЛОЖЕНИЯ']
        return record
    for t in list(doc.find_all(True)):
        old=t.attrs.copy()
        t.attrs={}
        if t.name=='pre': t.name='p'
        if t.name=='span':
            t.unwrap()
            continue
        if t.name not in allow: raise ValueError((key,t.name))
        anchor=old.get('id') or old.get('name')
        if anchor in ('_edn1','_ednref1'): t['id']=anchor
        if t.name=='img':
            f=media[old['src']]
            size=dimensions[f]
            t.attrs=dict(src='/assets/content/'+f,alt=old.get('alt',''),loading='lazy',decoding='async',
                         width=size['width'],height=size['height'])
            if 'alignleft' in old.get('class',[]): t['class']='inline-image'
        if t.name=='a':
            h=link(old.get('href','').strip())
            if not h:
                if anchor in ('_edn1','_ednref1'): t.name='span'
                else: t.unwrap()
                continue
            t['href']=h
            if h.startswith(('https://','http://')): t['rel']='noopener noreferrer'
        for prop in ('rowspan','colspan','start'):
            if prop in old and re.fullmatch('[0-9]{1,3}',old[prop]): t[prop]=old[prop]
    for t in list(doc.select('p,div,strong,b,em,i,u')):
        if t.attrs is not None and not t.get_text(strip=True) and not t.select_one('img,hr') and not t.get('id'):
            if t.name in ('strong','b','em','i','u'): t.unwrap()
            else: t.decompose()
    for t in doc.select('p'):
        if len(t.get_text(strip=True))<130 and t.find(['strong','b']) and not t.find(['img','a','br']):
            if canon(t.get_text())==canon(''.join(k.get_text() for k in t.find_all(['strong','b']))):
                if t.get_text(strip=True).endswith(('?',':')): t.name='h2'
    assert fingerprint(doc.get_text())==record['text_sha256'],key
    record['html']=str(doc)
    return record
records=[cleaned(x) for x in pages+posts]
for n in range(0,len(records),20):
    save('wordpress/part-'+str(n//20+1)+'.json',records[n:n+20])
print('Imported',len(records),'published WordPress objects')
