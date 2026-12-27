import {rates, ratesFor, anchor} from './rates.mjs'
import {restore, redirects, byId, atPath} from './wordpress.mjs'
const demo = process.argv.includes('--pages')
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
const errors = new Map()
function check(ok, where, problem) {
  if (ok) return
  if (!errors.has(problem)) errors.set(problem, new Set())
  errors.get(problem).add(where)
}

const nonempty = s => typeof s === 'string' && Boolean(s.trim())
const data = (name, min) => {
  const path = 'data/' + name + '.json'
  const rows = JSON.parse(read(path))
  if (!Array.isArray(rows)) throw Error(path + ' — ожидался массив')
  check(rows.length >= min, path, 'Число записей меньше ' + min)
  return rows
}
const services = data('services', 18), details = data('service-details', 12)
const news = data('news', 64), reviews = data('reviews', 46), prices = data('prices', 4)
restore(services, details, news, reviews)
const validIndex = i => Number.isInteger(i) && i >= 0 && i < services.length
const articles = [...services, ...details, ...news]
const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d)
for (const item of articles) {
  const {slug, title, intro, source, related} = item
  check([title, intro, source, slug].every(nonempty) && /^[\w-]+$/.test(slug) && URL.canParse(source), slug, 'Проверьте заголовок, описание, источник и адрес')
  if (news.includes(item)) {
    check(validDate(item.date), slug, 'Неверная дата публикации')
  } else {
    check(item.sections?.length && related?.every(validIndex), slug, 'Проверьте разделы и связи услуг')
    if (details.includes(item)) check(validIndex(item.parent), slug, 'Неизвестная родительская услуга')
  }
  for (const block of item.sections ?? [item]) {
    const text = [...block.paragraphs, ...block.items]
    check(text.length && text.every(nonempty) && (block === item || nonempty(block.title)), slug, 'Пустой раздел')
    check(block.links.every(l => nonempty(l.title) && URL.canParse(l.url)), slug, 'Некорректная ссылка в данных')
  }
}
const rows = prices.flatMap(group => group.rows)
check(rows.length >= 28, 'data/prices.json', 'Пропущены строки прайса')
for (const [i, name, description, price] of rows) {
  check(validIndex(i) && [name, description, price].every(nonempty), name, 'Некорректная строка прайса')
}
check(new Set(reviews.map(r => r.file)).size === reviews.length, 'data/reviews.json', 'Повторяется скан письма')

const files = new Set()
function scan(folder) {
  for (const f of readdirSync('dist' + folder, {withFileTypes: true})) {
    const path = folder + f.name
    if (f.isDirectory()) scan(path + '/')
    else if (f.isFile()) {
      files.add(path)
      check(statSync('dist' + path).size > 0, path, 'Пустой файл')
    }
  }
}
scan('/')
const previews = ['/mobile/', '/desktop/']
const main = ['/', '/category/services/', '/category/news_laws/', '/otzyivyi/', '/prays-list/', '/kontakti/']
const origin = new URL(read('dist/robots.txt').match(/^Sitemap:\s*(\S+)/mi)?.[1]).origin
const pages = new Map(), titles = new Map(), descriptions = new Map(), headings = new Map()
const decode = s => s.replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&')
const text = s => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
const route = path => path.replace(/\/index\.html$/, '/')
function unique(map, path, key, label) {
  check(Boolean(key), path, 'Отсутствует ' + label)
  check(!map.has(key), path, 'Повтор ' + label + ' со страницы ' + map.get(key))
  map.set(key, path)
}

// Генератор выпускает HTML с кавычками вокруг значений атрибутов.
for (const file of files) {
  if (!file.endsWith('.html')) continue
  const path = route(file), html = read('dist' + file)
  const tags = [], ids = new Set(), links = new Set()
  for (const [, name, raw] of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) {
    const attrs = {tag: name}
    for (const [, key, quoted, single] of raw.matchAll(/\s+([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'))?/g)) {
      attrs[key] = decode(quoted ?? single ?? '')
    }
    if ('id' in attrs) {
      check(nonempty(attrs.id) && !ids.has(attrs.id), path, 'Пустой или повторный id #' + attrs.id)
      ids.add(attrs.id)
    }
    tags.push(attrs)
  }
  pages.set(path, {tags, ids, links, html})
  const byTag = name => tags.filter(t => t.tag === name)
  const meta = name => byTag('meta').filter(t => t.name === name)
  const titlesHere = [...html.matchAll(/<title>(.*?)<\/title>/gis)]
  check(titlesHere.length === 1 && meta('viewport').length === 1, path, 'Проверьте title и viewport')
  const noindex = meta('robots').some(m => m.content?.includes('noindex'))
  if (redirects.paths[path]) {
    const target = origin + redirects.paths[path]
    const refresh = byTag('meta').find(t => t['http-equiv'] === 'refresh')?.content
    check(noindex && byTag('link').some(t => t.rel === 'canonical' && t.href === target)
      && refresh?.startsWith('0; url=') && new URL(refresh.slice(7), origin+path).href === target
      && byTag('a').some(t => new URL(t.href, origin+path).href === target), path, 'Проверьте перенос старого адреса')
    continue
  }
  check(noindex === (demo || previews.includes(path)), path, 'Неверный режим индексации')
  unique(titles, path, text(titlesHere[0]?.[1] ?? ''), 'title')
  const descriptionsHere = meta('description')
  if (!previews.includes(path) || descriptionsHere.length) {
    check(descriptionsHere.length === 1, path, 'Ожидается один meta description')
    unique(descriptions, path, descriptionsHere[0]?.content?.trim(), 'meta description')
  }
  if (previews.includes(path)) {
    const frames = byTag('iframe')
    check(meta('robots').some(m => m.content?.includes('noindex')) && frames.length === 1 &&
      new URL(frames[0].src, origin + path).href === origin + '/', path, 'Проверьте noindex и iframe главной страницы')
    continue
  }
  const logos = byTag('img').filter(img => new URL(img.src, origin + path).pathname === '/assets/lecode/logo.gif')
  check(logos.length === 2 && logos.every(img => img.width === '2884' && img.height === '1016' && img.alt === 'LE’CODE'),
    path, 'Проверьте оригинальный логотип в шапке и подвале')
  if (path === '/') {
    const benefits = byTag('img').filter(img => /\/lecode\/ico_m[1-5]\.png$/.test(img.src))
    check(benefits.length === 4 && benefits.every((img,i) => img.src.endsWith('/ico_m'+(i+1)+'.png')),
      path, 'Проверьте четыре преимущества компании')
    check(byTag('img').some(img=>img.src.endsWith('/lecode/minsk.webp')) && !tags.some(t=>'data-slide' in t),
      path, 'Проверьте статичную панораму Минска')
    const offers = tags.filter(t=>'data-rate' in t)
    check(offers.length===1 && offers[0]['data-rate']==='LC18' && html.includes('/assets/rates.js"'),
      path, 'На главной нужен один тариф ISO 9001 с обновлением цен')
    const banner = html.slice(html.indexOf('<div class="minsk">'),html.indexOf('<section class="wrap iso-offer"'))
    check(banner.includes('<h1>Лекод&nbsp;— аттестация и&nbsp;сертификация в&nbsp;Беларуси</h1>') &&
      !/<(?:button|a)\b/.test(banner),path,'Проверьте заголовок и отсутствие кнопок на панораме')
    check(html.includes('Спецпредложение') && html.includes('<h2 id="iso-title">') &&
      html.includes('<del data-rate-price>') && html.includes('<strong class="iso-special"></strong>') &&
      html.includes('<section class="wrap iso-offer" hidden') && !html.includes('data-promo-price'),
      path,'Проверьте акционную и обычную цену ISO 9001')
  }
  const canonical = byTag('link').filter(t => t.rel === 'canonical')
  const primary = path === byId.get(1224).path ? byId.get(1230).path : path
  check(canonical.length === 1 && canonical[0].href === origin + primary, path, 'Неверный canonical')
  check(['header', 'main', 'h1', 'footer'].every(t => byTag(t).length === 1), path, 'Нужны header, main, h1 и footer в одном экземпляре')
  check(['main', 'mega', 'drawer', 'phones', 'consult'].every(id => ids.has(id)), path, 'Пропущены меню, контакты или окно консультации')
  check(byTag('link').filter(t => t.rel === 'stylesheet').length >= 2 && byTag('script').some(t => t.src), path, 'Проверьте подключение стилей и сценария')
  check(byTag('img').every(t => 'alt' in t), path, 'Пропущен alt у изображения')
  check(byTag('a').every(t => !/^https?:\/\/(?:www\.)?lecode\.by(?:\/|$)/i.test(t.href)), path, 'Неперенесённая внутренняя ссылка')
  check(byTag('a').every(t => nonempty(t.href)), path, 'Пропущен href у ссылки')
  check(byTag('a').some(t => t.href?.startsWith('tel:')) && byTag('a').some(t => t.href?.startsWith('mailto:')), path, 'Нет телефона или почты')
  unique(headings, path, text(html.match(/<h1\b[^>]*>(.*?)<\/h1>/is)?.[1] ?? ''), 'h1')
  for (const [, body] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(body) } catch { check(false, path, 'Некорректный JSON-LD') }
  }
}

// Адреса разрешаются относительно страницы или таблицы стилей, без сетевых запросов.
let checked = 0
function reference(path, value, anchor = false) {
  const base = origin + path
  if (!nonempty(value) || !URL.canParse(value, base)) return check(false, path, 'Некорректный URL ' + value)
  const url = new URL(value, base)
  if (url.origin !== origin) {
    check(['https:', 'http:', 'tel:', 'mailto:', 'viber:', 'data:'].includes(url.protocol), path, 'Неожиданная схема ' + value)
    return
  }
  let target, id
  try {
    target = route(decodeURIComponent(url.pathname))
    id = decodeURIComponent(url.hash.slice(1))
  } catch { return check(false, path, 'Неверная кодировка URL ' + value) }
  checked++
  check(files.has(target) || pages.has(target), path, 'Не найден файл ' + target)
  if (id && pages.has(target)) check(pages.get(target).ids.has(id), path, 'Нет фрагмента ' + target + '#' + id)
  if (anchor && pages.has(target)) pages.get(path).links.add(target)
}
for (const [path, {tags, ids}] of pages) {
  for (const tag of tags) {
    for (const k of ['href', 'src', 'poster', 'action']) if (k in tag) reference(path, tag[k], tag.tag === 'a')
    if (tag.property === 'og:image') reference(path, tag.content)
    if (tag.srcset) for (const entry of tag.srcset.split(',')) reference(path, entry.trim().split(/\s+/)[0])
    for (const k of ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby']) {
      if (tag[k]) for (const id of tag[k].split(/\s+/)) check(ids.has(id), path, 'Нет элемента ' + k + '="' + id + '"')
    }
  }
}
for (const file of files) {
  if (!file.endsWith('.css')) continue
  const css = read('dist' + file).replace(/\/\*.*?\*\//gs, '')
  for (const [, url] of css.matchAll(/url\(\s*['"]?([^"'()\s]+)['"]?\s*\)/gi)) reference(file, url)
}

const sitemap = [...read('dist/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1]))
const publicPaths = [...pages.keys()].filter(p => !previews.includes(p) && !redirects.paths[p])
const expected = new Set([...atPath.keys(), '/category/services/', '/category/news_laws/'])
check(publicPaths.length === expected.size && publicPaths.every(p => expected.has(p)), 'dist', 'Число страниц не совпадает с данными')
for (const [path, target] of Object.entries(redirects.paths))
  check(pages.has(path) && expected.has(target), path, 'Нет страницы перенаправления или её цели')
for (const group of Object.values(redirects.query)) for (const [id,target] of Object.entries(group))
  check(expected.has(target) && (!byId.has(+id) || target === byId.get(+id).path), id, 'Некорректная ссылка WordPress')
const indexable = publicPaths.filter(p => p !== byId.get(1224).path)
check(sitemap.length === indexable.length && indexable.every(p => sitemap.includes(origin + p)), 'sitemap.xml', 'Есть лишние, пропущенные или повторные адреса')
const reachable = new Set(['/'])
const teamPaths = ['/o-nas/', '/kontakti/']
const roster = demo ? data('team-demo', 12) : []
if (demo) check(roster.length === 12 && roster.every(row => Array.isArray(row) &&
  row.length === 4 && row.every(nonempty) && row.slice(1,3).every(name => /^[А-Яа-яЁё -]+$/u.test(name))),
  'data/team-demo.json', 'Проверьте номер фото, фамилию, имя и должность каждого сотрудника')
const aboutPath = '/o-nas/'
const aboutTags = pages.get(aboutPath)?.tags ?? []
const sections = demo ? ['team', 'history', 'company-info'] : ['history', 'company-info']
const positions = sections.map(id => aboutTags.findIndex(t => t.id === id))
check(positions.every((p, i) => p >= 0 && (!i || p > positions[i - 1])), aboutPath, 'Проверьте порядок разделов страницы «О нас»')
const years = aboutTags.filter(t => t.role === 'tab').map(t => t['aria-controls'])
const events = aboutTags.filter(t => t.class === 'milestone').map(t => t.id)
check(years.length === events.length && years.length > 1 &&
  years.every((id, i) => /^story-\d{4}$/.test(id) && id === events[i] && (!i || id > years[i-1])),
  aboutPath, 'Проверьте связь дат с событиями и хронологию')
for (const [path, {tags,ids,html}] of pages) {
  const visible = demo && teamPaths.includes(path)
  check(ids.has('team') === visible, path, 'Проверьте видимость демонстрационной команды')
  const note = html.match(/<p class="team-note">([\s\S]*?)<\/p>/)?.[1]
  check(note === (visible ? 'Демоверсия. Все сотрудники вымышлены.' : undefined),
    path, 'Проверьте пометку о вымышленных сотрудниках')
  if (visible) {
    const labels = [...html.matchAll(/<li class="team-card">([\s\S]*?)<\/li>/g)].map(m => text(m[1]))
    check(roster.every((row,i) => labels[i] === row.slice(1).join(' ')), path, 'Проверьте подписи к портретам')
  }
  const portraits = tags.filter(t => t.tag === 'img' && t.src?.includes('/assets/team/'))
  const count = visible ? roster.length : 0
  check(portraits.length === count && tags.filter(t => t.class === 'team-card').length === count &&
    new Set(portraits.map(t => t.src)).size === count &&
    portraits.every((t,i) => new URL(t.src, origin+path).pathname === '/assets/team/'+roster[i][0]+'.webp'),
    path, 'Проверьте карточки команды и порядок портретов')
}
for (const p of reachable) for (const next of pages.get(p)?.links ?? []) reachable.add(next)
for (const p of publicPaths) check(reachable.has(p), p, 'Нет пути от главной по ссылкам')
for (const p of [...main, ...previews]) check(pages.has(p), p, 'Не создан обязательный раздел')
for (const [p, attributes] of [
  ['/', ['data-rate-name', 'data-rate-price', 'data-consult']],
  ['/prays-list/', ['data-print']],
  ['/otzyivyi/', ['data-letter', 'data-zoom', 'data-back', 'data-forward']],
  ['/kontakti/', ['data-copy']]
]) {
  const tags = pages.get(p)?.tags ?? []
  for (const key of attributes) check(tags.some(t => key in t), p, 'Пропущен элемент ' + key)
}
for (const item of articles) {
  const {title,id} = item.original
  const source = item.sharesPage ? articles.find(a => a.path === item.path && a.sections) : item
  const normal = v=>v.replace(/\s+/g,' ').trim()
  const path = headings.get(normal(source.sections ? source.title : title) + (id === 1224 ? ' — 2016 год' : ''))
  if (source.sections && path) {
    const {html,ids} = pages.get(path)
    const original = html.match(/<h2 data-source-title>(.*?)<\/h2>/s)?.[1]
    check(original && text(original)===normal(title),path,'Пропущен исходный заголовок')
    check(['stoimost','dokumenty','etapy','otzyvy','zayavka','voprosy','opisanie'].every(v=>ids.has(v)),path,'Пропущен раздел лендинга')
    check(html.includes('id="opisanie" open') && html.includes(source.original.html.replace(/(href|src|poster)="\/(?!\/)/g,'$1="../').replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'')),path,'Изменился или скрыт исходный материал услуги')
  }
  check(path && path === item.path && descriptions.get(source.intro) === path && pages.get(path)?.html.includes('data-original="'+id+'"'), item.slug, 'Проверьте адрес, h1 и описание материала')
  if (item.date) check(pages.get(path)?.html.includes('datetime="' + item.date + '"'), item.slug, 'Нет даты публикации')
}
// Both directories must lead to every primary service once, in the same groups.
function directory(path) {
  const groups=[]
  for(const t of pages.get(path).tags){
    if(t.class==='service-group') groups.push({id:t['aria-labelledby'],links:[],art:[]})
    if(t.tag==='img' && t.src?.includes('/assets/groups/')){
      groups.at(-1)?.art.push(new URL(t.src,origin+path).pathname)
    }
    if(t.class!=='service-entry') continue
    const group=groups.at(-1)
    group.links.push(new URL(t.href,origin+path).pathname)
    if(path===main[1]) check('data-filter-item' in t && group.id==='group-'+t['data-group'],path,'Услуга не соответствует фильтру')
  }
  const urls=groups.flatMap(g=>g.links)
  check(groups.length===6 && groups.every(g=>g.links.length && pages.get(path).ids.has(g.id)),path,'Проверьте разделы услуг')
  check(groups.every(g=>g.art.length===1 && g.art[0]==='/assets/groups/'+g.id.slice(6)+'.webp'),path,'Проверьте иллюстрации групп услуг')
  check(urls.length===services.length && services.every(s=>urls.includes(s.path)),path,'Пропущена или повторяется услуга')
  return groups
}
check(JSON.stringify(directory('/'))===JSON.stringify(directory(main[1])),main[1],'На главной и в каталоге разные группы услуг')
for (const [path, count] of [[main[1], services.length], [main[2], news.length], [main[3], reviews.length], [main[4], rows.length]]) {
  const tags = pages.get(path)?.tags ?? []
  check(tags.filter(t => 'data-filter-item' in t).length === count && tags.some(t => t.type === 'search'), path, 'Проверьте число записей и поиск')
}
for (const r of reviews) {
  check(nonempty(r.title) && URL.canParse(r.source) && files.has('/assets/letters/' + r.file) &&
    pages.get('/otzyivyi/')?.html.includes('/assets/letters/' + r.file + '"'), r.file, 'Проверьте скан и данные отзыва')
}
// The service pages and list must address the same rates even after sheet sorting.
const displayed = new Set()
for (const item of [...services,...details,null]) {
  const path = item?.path || main[4]
  const expected = item ? ratesFor(item,services,details) : [...rates.values()]
  const {tags,html}=pages.get(path)
  const mapped=tags.filter(t=>'data-rate' in t)
  check(mapped.length===expected.length && new Set(mapped.map(t=>t['data-rate'])).size===mapped.length, path, 'Проверьте число тарифов')
  for (const rate of expected) {
    const row=mapped.find(t=>t['data-rate']===rate.key)
    check(row && (item ? row.href.endsWith('/prays-list/#'+anchor(rate.key)) : row.id===anchor(rate.key)), path, 'Привязка тарифа '+rate.key)
    if(item)displayed.add(rate.key)
  }
  for(const field of ['data-rate-name','data-rate-price'])
    check(tags.filter(t=>field in t).length===mapped.length,path,'Пропущено поле тарифа '+field)
  check(Boolean(mapped.length)===html.includes('/assets/rates.js"'),path,'Проверьте обновление цен')
}
for(const key of rates.keys())check(displayed.has(key),key,'В прайсе есть позиция без страницы услуги')
if (errors.size) {
  for (const [problem, places] of errors) {
    console.error(problem, '—', [...places].slice(0, 4).join(', '), places.size > 4 ? '(всего ' + places.size + ')' : '')
  }
  process.exitCode = 1
} else {
  console.log('Проверено страниц:', publicPaths.length, '• превью:', previews.length, '• локальных ссылок и ресурсов:', checked)
}
