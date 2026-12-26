#!/usr/bin/env python3
"""Compare public WordPress REST content, captured HTML and the rendered LE’CODE site.
Run: python3 src/compare_source.py /path/to/extracted-backup [--source-only] [--dist dist]
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
SPECIAL = {30,76,943,1949,18}
AD_PARAGRAPHS = {18:'doctor-increases.com', 540:'wissen-ist-respekt.com'}
DEST_OVERRIDE = {1224:'/news/svarka-2016/', 1949:'/otzyivyi/'}
BLOCKS = 'address article aside blockquote br div dl dd dt figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section table tbody td th tr ul'.split()


def html(value):
    return BeautifulSoup(value, 'html.parser')


def plain(node, wp_id=None):
    """Preserve inline words, split structural elements and fold Unicode whitespace."""
    for el in node.select('script,style,iframe'):
        el.decompose()
    if wp_id in AD_PARAGRAPHS:
        host = AD_PARAGRAPHS[wp_id]
        selected = [el for el in node.select('a[href]') if urlsplit(el['href']).hostname == host]
        if len(selected) != 1 or selected[0].parent.name != 'p':
            raise ValueError('Unexpected excluded paragraph for WP %s' % wp_id)
        selected[0].parent.decompose()
    for element in node.find_all(BLOCKS):
        element.insert_before(' ')
        element.insert_after(' ')
    return ' '.join(node.get_text().split())


def split(text):
    return re.findall(r'\w+|[^\s\w]',text)


def words(tokens):
    return [t for t in tokens if re.match(r'\w',t)]


def digest(tokens):
    return hashlib.sha256('\x1f'.join(tokens).encode()).hexdigest()


def missing_at(original, copy, allow_extras=False):
    """None means fully equal, or an ordered subsequence for special layouts."""
    j = 0
    for i,token in enumerate(original):
        if allow_extras:
            while j<len(copy) and copy[j]!=token:
                j += 1
        if j >= len(copy) or copy[j] != token:
            return (i,j)
        j += 1
    return None if allow_extras or j == len(copy) else (len(original),j)


def compare(a,b,allow_extras=False):
    pos = missing_at(a,b,allow_extras)
    if pos is None:
        return None
    i,j = pos
    def snippet(seq,idx):
        return ' '.join(seq[max(0,idx-4):idx])+' | '+' '.join(seq[idx:idx+6])
    return f'{i}/{len(a)} source {snippet(a,i)!r}; {j}/{len(b)} target {snippet(b,j)!r}'


def run():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('backup',type=Path)
    ap.add_argument('--dist',type=Path,default=ROOT/'dist')
    ap.add_argument('--source-only',action='store_true')
    ap.add_argument('--report',type=Path)
    opts=ap.parse_args()
    data = [item for typ in ('posts','pages') for item in json.loads((opts.backup/'wp-json'/(typ+'.json')).read_text())]
    byid = {item['id']:item for item in data}
    assert len(data)==len(byid)==98 and Counter(s['type'] for s in data)=={'post':80,'page':18}
    assert byid[943]['content']['rendered']==byid[1949]['content']['rendered']
    assert byid[1224]['link']==byid[1230]['link']
    service_titles = {entry['slug']: entry['title'] for filename in ('services','service-details')
                      for entry in json.loads((ROOT/'data'/(filename+'.json')).read_text())}
    archive = {r['id']: r for part in (ROOT/'data/wordpress').glob('part-*.json')
               for r in json.loads(part.read_text())}
    rates = json.loads((opts.dist/'assets/rates.json').read_text()) if not opts.source_only else []
    results=[]
    errors=[]
    statuses=Counter()
    for post in data:
        uid=post['id']
        url=urlsplit(post['link']).path
        target=DEST_OVERRIDE.get(uid,url)
        source_text=plain(html(post['content']['rendered']),uid)
        original=split(source_text)
        title=split(plain(html(post['title']['rendered'])))
        entry={'id':uid, 'url':url,'target':target,'tokens':len(original),'words':len(words(original)),
               'source_sha256':digest(original)}
        results.append(entry)
        def fail(kind,reason):
            errors.append((uid,kind,reason))
            entry[kind]=str(reason)
        def ok(kind):
            statuses[kind]+=1
            entry[kind]=True
        old_path=opts.backup/'html'/url.strip('/')/'index.html'
        if not old_path.is_file():
            old_path = old_path.with_suffix('.html.txt')
        old=html(old_path.read_text(encoding='utf-8'))
        body=old.select_one(f'article#post-{uid} .single-entry-content')
        if uid==1224 and not body and old.select_one('article#post-1230'):
            ok('shared_wp_slug')
        elif not body:
            fail('old_html','missing article body')
        else:
            rest_title=old.select_one('article h1')
            if not rest_title or split(plain(rest_title))!=title:
                fail('old_title','title mismatch')
            parsed=split(plain(body,uid))
            diff=compare(original,parsed)
            if diff:
                fail('old_html',diff)
            else:
                ok('old_html')
        if opts.source_only:
            continue
        page=opts.dist/target.strip('/')/'index.html'
        if uid==20:
            entry['target']=None
            if page.exists():
                fail('retired_page','retired partner page is still published')
            else:
                ok('retired_page')
            continue
        if not page.is_file():
            fail('new_page','file missing '+str(page))
            continue
        document=html(page.read_text())
        if any(host in str(document) for host in AD_PARAGRAPHS.values()):
            fail('ads','spam link present')
        h=document.select_one('main h1')
        if not h:
            fail('new_title','missing h1')
        elif uid not in SPECIAL:
            candidate=split(plain(h))
            if target.strip('/') in service_titles and document.select_one('[data-source-title]'):
                archived=split(plain(document.select_one('[data-source-title]')))
                if archived != title or candidate != split(service_titles[target.strip('/')]):
                    fail('new_title','service heading or original title mismatch')
                else:
                    ok('new_title')
            elif uid==1224 and candidate[:len(title)]==title:
                ok('new_title_with_suffix')
            elif title!=candidate:
                fail('new_title',compare(title,candidate))
            else:
                ok('new_title')
        if uid in SPECIAL:
            body=document.select_one('main')
            if not body:
                fail('special_words','missing main')
                continue
            parsed=split(plain(body))
            expected=original
            # These two page layouts have been rewritten. Check the WordPress
            # snapshot separately from the rendered service links and live rates.
            if uid in (30,76):
                archived=archive[uid]
                fingerprint=hashlib.sha256(re.sub(r'\s+', '', source_text).encode()).hexdigest()
                if fingerprint != archived['text_sha256']:
                    fail('archive_text','WordPress text changed')
                else:
                    ok('archive_text')
                if uid == 30:
                    services=json.loads((ROOT/'data/services.json').read_text())
                    urls={urlsplit(s['source']).path for s in services}
                    links=[urlsplit(a['href']).path.removeprefix('.') for a in body.select('a.service-entry')]
                    if len(links)!=len(urls) or set(links)!=urls or not body.select_one('a.case-scan'):
                        fail('home_directory','Check service directory and client letter')
                    else:
                        ok('home_directory')
                else:
                    amounts={}
                    for label,price,kind,code in rates:
                        amount='По запросу'
                        if price is not None:
                            num=(str(int(price)) if int(price)==price else f'{price:.2f}'.replace('.',','))
                            amount=('от ' if kind=='от' else '')+num+' BYN'
                        amounts[code]=(label.strip(),amount)
                    rows=body.select('.price-row[data-rate]')
                    visible={r['data-rate']:(plain(r.select_one('[data-rate-name]')),plain(r.select_one('[data-rate-price]'))) for r in rows}
                    if len(rows)!=28 or visible!=amounts or not body.select_one('.fees'):
                        fail('current_prices','Check prices, names and separate fees')
                    else:
                        ok('current_prices')
                continue
            if uid==18:
                expected=split(source_text.replace('СХЕМА РАСПОЛОЖЕНИЯ','Схема расположения'))
            diff=compare(words(expected),words(parsed),True)
            if diff:
                fail('special_words',diff)
            else:
                ok('special_words')
            entry['special_punctuation_in_order']=missing_at(expected,parsed,True) is None
            if entry['special_punctuation_in_order']:
                statuses['special_punctuation_in_order']+=1
            else:
                fail('special_punctuation_in_order',compare(expected,parsed,True))
            continue
        bodies=document.select(f'main [data-original="{uid}"]')
        if len(bodies)!=1:
            fail('new_body','expected one data-original, found '+str(len(bodies)))
            continue
        parsed=split(plain(bodies[0]))
        entry.update({'target_sha256':digest(parsed),'target_tokens':len(parsed)})
        diff=compare(original,parsed)
        if diff:
            if ''.join(parsed)==''.join(original):
                diff='Word boundaries only: '+diff
            fail('new_body',diff)
        else:
            ok('new_body')
    print(f'WP: {len(data)} ({len({s["link"] for s in data})} distinct original URLs); {sum(r["words"] for r in results)} word/number tokens; {sum(r["words"] for r in results if r["id"]!=1949)} excluding test review copy.')
    print('Matches:',dict(statuses))
    print('Differences:', len(errors))
    for uid,field,description in errors:
        print(uid,field,description)
    if opts.report:
        opts.report.write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
    return int(bool(errors))


if __name__=='__main__':
    raise SystemExit(run())
