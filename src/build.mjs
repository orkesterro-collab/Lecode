import {serviceLanding, pagePhoto} from './service-landing.mjs'
import {companyStory} from './about.mjs'
import {rates, code, ratesFor, anchor, priceTarget} from './rates.mjs'
import { restore, redirects, byId, atPath, originalBlock, wpPrices, previewQueryScript } from './wordpress.mjs'
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {icon as ic} from './icons.mjs'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = name => JSON.parse(readFileSync(`data/${name}.json`, 'utf8'))
const services = read('services'), details = read('service-details'), reviews = read('reviews'), prices = read('prices')
const news = read('news'), menu = read('menu')
if (menu.length !== services.length) throw Error('Service menu mismatch')
const SITE = 'https://lecode.by'
const demo = process.argv.includes('--pages')
// Fictional profiles are only for the GitHub Pages preview.
const team = demo ? read('team-demo') : []
function portraitUrl(id) {
  if (!/^\d{2}$/.test(id)) throw Error('Неизвестный номер портрета')
  const path = `/assets/team/${id}.webp`
  const version = createHash('sha256').update(readFileSync('dist'+path)).digest('hex').slice(0,10)
  return `${path}?v=${version}`
}
const assetBase = demo ? 'https://orkesterro-collab.github.io/Lecode' : SITE
const home = '/', catalog = '/category/services/', archive = '/category/news_laws/', price = '/prays-list/', contact = '/kontakti/', letters = '/otzyivyi/'
const navigation = [[home,'Главная'],[catalog,'Услуги'],[price,'Прайс-лист'],[letters,'Отзывы'],[archive,'Новости'],[contact,'Контакты']]
const escape = t => String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const list = (arr,fn) => arr.map(fn).join('')
const date = d => d ? new Date(d+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}) : 'Архив'
const phone = '+375 (17) 308-70-91', email = 'mail@lecode.by', mobile = ['+375 (29) 170-47-04','+375 (29) 130-99-00']
const dial = n => 'tel:+'+n.replace(/[^0-9]/g,'')
const tel = n => `<a class="tel" href="${dial(n)}">${n}</a>`
const telegram = i => 'https://t.me/LECODE_office'+(i?'2':'')
const viber = i => 'viber://chat?number=%2B'+dial(mobile[i]).slice(5)
const btn = (url, label, symbol='',type='') => `<a class="btn ${type}" href="${escape(url)}">${symbol?ic(symbol):''}${label}</a>`
const consult = (label='Получить консультацию') => `<button class="btn primary" type="button" data-consult>${label}</button>`
const logoPath = '/assets/lecode/logo.gif'
const brand = `<a class="brand" href="/" aria-label="LE’CODE — главная"><img width="2884" height="1016" src="${logoPath}" alt="LE’CODE"></a>`
// The 2016 post had the same URL as the service page and largely repeats it.
const canonicalPath = path => path === byId.get(1224).path ? byId.get(1230).path : path
const pages = new Set()
restore(services,details,news,reviews)
const about = '/o-nas/'
const secondary = [[about,'О нас']]
const teamLink = team.length ? `<a class="text-link team-link" href="#team">Макет команды${ic('down')}</a>` : ''
const teamSection = team.length ? `
  <section id="team" aria-labelledby="team-title" data-nosnippet>
    <details class="team-preview">
    <summary><span id="team-title">Макет раздела «Команда»</span>
      <span class="team-note">Вымышленные имена и портреты</span>${ic('down')}</summary>
    <ul class="team-grid" role="list">${list(team, ([id, surname, name, role]) => `
      <li class="team-card">
        <img src="${portraitUrl(id)}" alt="" width="544" height="680" loading="lazy" decoding="async">
        <h3><span>${escape(surname)}</span> ${escape(name)}</h3>
        <p class="team-role">${escape(role)}</p>
      </li>`)}
    </ul>
    </details>
  </section>` : ''
const destinations = new Map([...news,...services,...details].map(s=>[new URL(s.source).pathname,s.path]))
for (const [p] of [...navigation,...secondary]) destinations.set(p,p)
destinations.set('/20-08-2012-novyie-pravila-sertifikatsiya-rabot-i-uslug-v-stroitelstve/',services[2].path)
function local(url){
  const resolved = new URL(url,SITE)
  if (/^(www\.)?lecode\.by$/.test(resolved.hostname) && !resolved.search && destinations.has(resolved.pathname)) return destinations.get(resolved.pathname)+resolved.hash
  return /^(https?:|mailto:|tel:|viber:)/.test(resolved.protocol)? resolved.href : contact
}
function links(data){
  if(!data?.length) return ''
  return `<div class="related-links">${list(data,l=>`<a href="${escape(local(l.url))}"${/^https?:/.test(local(l.url))?' target="_blank" rel="noopener"':''}>${escape(l.title)}${ic('next')}</a>`)}</div>`
}
// One directory for the home page, the detailed catalogue and its filter.
// Indices refer to the same service and illustration order as the price list.
const groups = [
  {id:'construction', title:'Строительство', items:[1,2,12]},
  {id:'production', title:'Производство и контроль', items:[0,3,9]},
  {id:'licensing', title:'Лицензии и кадры', items:[4,17,5]},
  {id:'standards', title:'Сертификация и ISO', items:[10,6,13]},
  {id:'trade', title:'ВЭД и работа за рубежом', items:[14,11,8]},
  {id:'business', title:'Сопровождение бизнеса', items:[16,7,15]}
]
const mobileLines = list(mobile,(n,i)=>`<div class="mobile-line">
  <a href="${telegram(i)}" aria-label="Telegram ${n}"><img width="22" height="22" src="/assets/lecode/icon_telegram.png" alt=""></a>
  <a href="${viber(i)}" aria-label="Viber ${n}"><img width="22" height="22" src="/assets/lecode/icon_viber.png" alt=""></a>
  ${tel(n)}
</div>`)
function header(active) {
  const nav = list(navigation,([url,label])=>`<div class="nav-item"><a href="${url}" ${url===active?'aria-current="page"':''}>${label}</a>${url===catalog?`<button type="button" class="more" aria-expanded="false" aria-label="Направления услуг" aria-controls="mega">${ic('down')}</button>`:''}</div>`)
  return `<a class="skip" href="#main">Перейти к содержанию</a>
<header class="header"><div class="wrap head">
  ${brand}
  <div class="quick" id="phones">
    <div class="office-contacts">${tel(phone)}<a href="mailto:${email}">${email}</a></div>
    <div class="mobile-lines">${mobileLines}</div>
  </div>
  <nav class="nav" aria-label="Навигация">${nav}</nav>
  <div class="mini-nav"><a href="${dial(phone)}" aria-label="Позвонить в LE’CODE">${ic('phone')}</a><button aria-label="Открыть меню" aria-controls="drawer" aria-expanded="false" class="burger">${ic('menu')}${ic('close')}</button></div>
</div>
<div id="mega" class="mega" hidden><div class="wrap"><div class="section-title"><a href="${catalog}">Все услуги</a></div>
  <div class="mega-list">${list(services,(s,i)=>`<a href="${s.path}">${escape(menu[i])}</a>`)}</div></div></div>
<nav class="drawer" id="drawer" hidden aria-label="Мобильное меню">
  ${list([...navigation,...secondary],([u,l])=>`<a href="${u}" ${u===active?'aria-current="page"':''}>${l}${ic('next')}</a>`)}
  <div>${tel(phone)}${mobileLines}<a href="mailto:${email}">${email}</a>${consult()}</div>
</nav></header>`
}
function footer() {
  return `<footer><div class="wrap">
  <div class="foot-main"><div>${brand}<p>Консалтинговая компания</p></div>
  <nav aria-label="Нижнее меню">${list([...secondary,...navigation.slice(1)],([u,l])=>`<a href="${u}">${l}</a>`)}</nav>
  <div><a href="${contact}">Минск, пр. Победителей, 103<br>БЦ «Виктория Олимп»<br>2-й этаж, офис 207</a></div>
  <div class="foot-links"><span class="fax">Тел/Факс:</span>${tel(phone)}<a href="mailto:${email}">${email}</a><div><a href="${telegram(0)}">Telegram</a><a href="${viber(0)}">Viber</a></div></div></div>
  <div class="copyright"><span>© ООО «ЛЕКОД», 2013–2026</span><span>УНП 191900744</span><a href="#top">Вверх</a></div>
</div></footer>
<dialog class="consult" id="consult" aria-labelledby="ask-title">
 <button type="button" aria-label="Закрыть" class="dismiss" data-close>${ic('close')}</button>
 <h2 id="ask-title">Консультация</h2>
 <p>Расскажите, чем занимается ваша компания и какие документы вам нужны.</p>
 <a class="call" href="${dial(phone)}">${ic('phone')}${phone}</a>
 <div class="contact-methods">${btn(telegram(0),'Telegram','send')+btn(viber(0),'Viber','message')}</div>
 <a class="mail" href="mailto:${email}?subject=${encodeURIComponent('Консультация LE’CODE')}">${ic('mail')}${email}</a>
 <a class="underline" href="${contact}">Все контакты и схема проезда</a>
</dialog>`
}
function output(path,html) {
  if (pages.has(path)) throw Error('Duplicate page '+path)
  pages.add(path)
  const folder = 'dist'+path
  mkdirSync(folder,{recursive:true})
  const prefix = '../'.repeat(path.split('/').filter(Boolean).length) || './'
  const relative = html.replace(/(href|src|poster)="\/(?!\/)/g,`$1="${prefix}`)
  writeFileSync(folder+'index.html',relative.replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,''))
}
function page(path,title,description,active,body,photo){
  const extra = photo ? '<link rel="stylesheet" href="/assets/attestation.css"><script defer src="/assets/attestation.js"></script>' : ''
  const headline = title+" | LE'CODE"
  const org={'@context':'https://schema.org','@type':'Organization',name:'ООО «ЛЕКОД»',url:SITE,logo:assetBase+logoPath,telephone:phone,email, address:{'@type':'PostalAddress',streetAddress:'пр. Победителей, 103, офис 207',postalCode:'220020',addressLocality:'Минск',addressCountry:'BY'}}
  const schema = photo ? {'@context':'https://schema.org','@type':'Service',name:title,description,url:SITE+path,
    image:assetBase+'/assets/'+photo+'.webp', provider:org} : org
  output(path,`<!DOCTYPE html>
<html lang="ru" id="top"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${demo?'<meta name="robots" content="noindex, follow">':''}
${demo&&path==='/'?'<script defer src="/assets/legacy-query.js"></script>':''}
<title>${escape(headline)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${SITE+canonicalPath(path)}"><meta property="og:title" content="${escape(headline)}"><meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${assetBase}/assets/${photo||(path===home?'lecode/minsk':'architecture')}.webp"><meta property="og:locale" content="ru_BY">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="preload" href="/assets/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/mobile.css" media="(max-width: 760px)">
<link rel="stylesheet" href="/assets/reading.css">${extra}${team.length && [about,contact].includes(path) ? '<link rel="stylesheet" href="/assets/team.css">' : ''}${path === about ? '<link rel="stylesheet" href="/assets/about.css"><script defer src="/assets/about.js"></script>' : ''}
<script type="application/ld+json">${JSON.stringify(schema)}</script><script defer src="/assets/site.js"></script>${body.includes('data-rate="')?'<script defer src="/assets/rates.js"></script>':''}</head>
<body>${header(active)}<main id="main">${body}</main>${footer()}</body></html>`)
}
const crumbs = (...pairs) => `<nav aria-label="Хлебные крошки" class="crumbs"><a href="/">Главная</a>${list(pairs,([u,l])=>ic('next')+(u?`<a href="${u}">${escape(l)}</a>`:`<span>${escape(l)}</span>`))}</nav>`
function top(t,desc='',action=''){
  return `<div class="page-intro wrap">${crumbs(['',t])}<div class="between"><h1>${escape(t)}</h1>${action}</div>${desc?`<p>${desc}</p>`:''}</div>`
}
function heading(title,url,txt,symbol=''){
  return `<div class="section-title"><h2>${title}</h2><a class="text-link" href="${url}">${ic(symbol||'grid')}${txt}</a></div>`
}
function cta(){
  return `<section class="cta"><div class="wrap between"><div><h2>Нужна консультация?</h2><p>Уточним, какие документы понадобятся и сколько будет стоить подготовка.</p></div>${consult('Связаться с нами')}</div></section>`
}
const terms=['СТК СПК','Белстройцентр ИТР','ТУ ТР строительные материалы','сварка WPS WPQR','МВД МЧС Госпромнадзор','ИТР подбор кадров','ТР ТС ТР ЕАЭС ЕАС','ИСО 45001 СУОТ','НОСТРОЙ НОПРИЗ РФ','ISO ИСО 17025','ИСО 9001 СМК','СТ1 происхождение','ТС оценка пригодности','СЕ маркировка Европа','ВЭД импорт экспорт Китай','экология','сопровождение бизнеса','СИ приборы МЧС']
function serviceEntry(i,group,full){
  const s=services[i]
  const name=escape(s.title)+(s.slug==='litsenzirovanie-sertifikatsiya'
    ? '<small>МЧС, МВД, Госпромнадзор</small>' : '')

  const keywords=[group.title,terms[i],menu[i],s.original.title,
    ...ratesFor(s,services,details).map(r=>r.name),
    ...s.sections.flatMap(c=>[c.title,...c.items])].join(' ')
  if(!full) return `<a class="service-entry" href="${s.path}" data-filter-item data-keywords="${escape(keywords)}"><span>${name}</span>${ic('next')}</a>`
  const intro=s.intro.split('. ')[0]+(s.intro.includes('. ')?'.':'')
  return `<a class="service-entry" href="${s.path}" data-filter-item data-group="${group.id}" data-keywords="${escape(keywords)}">
    <div><h3>${name}</h3><p>${escape(intro)}</p></div>${ic('next')}</a>`
}
function serviceDirectory(full=false){
  const tag=full?'h2':'h3'
  return `<div class="service-directory${full?' detailed':''}">${list(groups,g=>`
    <section class="service-group" aria-labelledby="group-${g.id}" data-section>
      <${tag} class="group-title" id="group-${g.id}">${escape(g.title)}</${tag}>
      ${list(g.items,i=>serviceEntry(i,g,full))}
    </section>`)}</div>`
}
function newsCard(n,filter=false) {
  const tag=filter?'h2':'h3'
  return `<a href="${n.path}" class="news-card" ${filter?`data-filter-item data-group="${n.date.slice(0,4)}" data-keywords="${escape(n.original.title)}"`:''}><time datetime="${n.date}">${date(n.date)}</time><${tag}>${escape(n.title)}</${tag}><p>${escape(n.intro)}</p>${ic('next')}</a>`
}
function filterBar(name,options){
  return `<div class="filters"><label class="search">${ic('find')}<input type="search" aria-label="${name}" placeholder="${name}" autocomplete="off"></label>
   ${options.length?`<label class="select"><select aria-label="${options[0][1]}">${list(options,([v,t])=>`<option value="${v}">${escape(t)}</option>`)}</select>${ic('down')}</label>`:''}
   <span class="counter" aria-live="polite"></span></div>`
}
const empty = '<div class="empty" hidden><p>По этому запросу ничего не найдено.</p><button class="btn" data-reset>Сбросить фильтры</button></div>'


const panorama = `<div class="minsk">
  <picture>
    <source media="(max-width: 760px)" srcset="./assets/lecode/minsk-portrait.webp" width="887" height="1774">
    <img src="/assets/lecode/minsk.webp" width="1774" height="887" alt="Панорама Минска с Национальной библиотекой Беларуси на рассвете" fetchpriority="high">
  </picture>
  <div class="wrap skyline-copy">
    <h1>Аттестация и&nbsp;сертификация в&nbsp;Беларуси</h1>
    <p>Готовим документы для строительных компаний, производителей и&nbsp;импортёров.</p>
    <div class="skyline-actions">
      <a class="btn primary" href="#services">Выбрать услугу${ic('down')}</a>
      <a class="text-link" href="${price}">Сравнить цены${ic('next')}</a>
    </div>
  </div>
</div>`

const iso = services.find(s=>s.slug==='vnedrenie-iso-9001')
const [isoRate] = ratesFor(iso, services, details)
const offer = `<section class="iso-offer" aria-labelledby="iso-title" data-rate="${isoRate.key}">
  <div class="wrap iso-layout">
    <div><h2 id="iso-title"><a href="${iso.path}" data-rate-name>${escape(isoRate.name)}</a></h2>
      <p>Разработаем документы, проведём аудит и поможем пройти сертификацию.</p>
    </div>
    <div class="iso-terms">
      <a href="${price}#${anchor(isoRate.key)}" aria-describedby="iso-title"><strong data-rate-price>${escape(isoRate.amount)}</strong></a>
      <span>7–15 дней с учётом сертификации</span>
    </div>
    <a class="text-link" href="${iso.path}">Как внедрить ISO 9001${ic('next')}</a>
  </div>
</section>`

const letterViewer = `<dialog class="viewer" aria-labelledby="letter-title">
   <div class="viewer-bar"><span id="letter-title"></span><button data-zoom aria-label="Изменить масштаб" aria-pressed="false">${ic('zoom')}</button>
   <button data-close aria-label="Закрыть">${ic('close')}</button></div>
   <div class="scan"><img alt="Письмо клиента"></div>
   <div class="viewer-nav"><button data-back aria-label="Предыдущее письмо">${ic('prev')}</button><span aria-live="polite"></span><button data-forward aria-label="Следующее письмо">${ic('next')}</button></div>
  </dialog>`
const caseLetter = reviews.find(r=>r.file==='29.webp')
page(home,'Аттестация и сертификация в Беларуси','Сертификация, аттестация и лицензирование в Беларуси. Помогаем подрядчикам, производителям и импортёрам с 2013 года. Минск, проспект Победителей, 103.',home,
  panorama+`<section class="wrap services" aria-labelledby="services" data-filter>
  <div class="between">
    <h2 id="services" tabindex="-1">Услуги</h2>
    ${filterBar('Найти услугу',[])}
    <a class="text-link" href="${catalog}">Каталог с описаниями${ic('next')}</a>
  </div>
  ${serviceDirectory()}${empty}
</section>`+offer+`
<section class="wrap client-story">
  <div><h2>Как мы помогли Витебскому мясокомбинату</h2>
    <p>Предприятию нужны были два документа для строительных работ. Мы помогли подготовить материалы для <a href="${services[0].path}">свидетельства о технической компетентности</a> и <a href="${services[1].path}">аттестата соответствия</a>.</p>
    <a class="text-link" href="${letters}">Все письма клиентов${ic('next')}</a>
  </div>
  <a class="case-scan" href="/assets/letters/${caseLetter.file}" data-letter="0">
    <img src="/assets/letters/${caseLetter.file}" width="510" height="720" alt="" loading="lazy">
    <span>${ic('zoom')}Читать отзыв <span>${escape(caseLetter.title)}</span></span>
  </a>
</section>
<div class="wrap company-links">
  <p>С 2013 года помогаем компаниям в строительстве и производстве.</p>
  <a class="text-link" href="${about}#history">История компании${ic('next')}</a>
  <a class="text-link" href="${about}">О компании${ic('next')}</a>
</div>
<section class="wrap block news">${heading('Новости и законодательство',archive,'Все новости','file')}
  <div class="news-grid">${list(news.slice(0,3),n=>newsCard(n))}</div>
</section>`+letterViewer+cta())
page(catalog,'Услуги','18 направлений консалтинга для строительных и производственных организаций, импортёров и экспортёров.',catalog,
  top('Услуги','Ищите по названию, виду работ или сокращению. Например, «сварка», «МЧС» или «СТК».',`<a class="text-link" href="${price}">${ic('file')}Прайс-лист</a>`)+
  `<div class="wrap inside service-catalog" data-filter>${filterBar('Найти услугу',[['','Все направления'],...groups.map(g=>[g.id,g.title])])}
    ${serviceDirectory(true)}${empty}</div>`+cta())
{
  const [path,label]=secondary[0]
  const r=atPath.get(path)
  const desc='История LE’CODE с 2013 года, проекты и направления работы. Консалтинг для строительных и производственных компаний.'
  const shortcut = team.length ? '#history' : '#company-info'
  page(path,r.title,desc,path,`<div class="wrap inside company-page">${crumbs(['',label])}
    <div class="company-intro"><h1>${escape(r.title)}</h1>
      <a class="text-link" href="${shortcut}">${team.length ? 'История компании' : 'LE’CODE сегодня'}${ic('down')}</a>
    </div>
    ${teamSection}
    ${companyStory(r,services,catalog,contact,consult)}
  </div>`)
}
const descriptions = new Map(prices.flatMap(group=>group.rows).map(([symbol,,text],k)=>[code(k+1),[symbol,text]]))
for(const s of [...services,...details]){
  const r=s.original, i=s.parent??services.indexOf(s), parent=services[i]
  const targetPrices=ratesFor(s,services,details)
  const related=(s.related||[]).filter(j=>services[j]&&j!==i).map(j=>({url:services[j].path,title:services[j].title}))
  if(s.parent!=null) related.unshift({url:parent.path,title:parent.title})
  const subpages=details.filter(d=>d.parent===i&&s.parent==null).map(x=>({title:x.title,url:x.path}))
  const priceLink = targetPrices.length ? price+'#'+anchor(targetPrices[0].key) : price
  const pres = s.parent!=null?[[parent.path,parent.title]]:[]
  const photo = pagePhoto(r.id)
  const shared = news.some(n=>n.path===s.path)
  const title = s.title + (r.id===798?' — стоимость и сроки':'')
  const body = serviceLanding({
    s, photo, breadcrumbs:crumbs([catalog,'Услуги'],...pres,['',s.title]),
    rows:targetPrices, price, priceLink, descriptions, escape, reviews, letters, letterViewer,
    related:links(related), children:links(subpages), original:originalBlock(r),
    stamp:shared?`<time datetime="${r.date}">${date(r.date)}</time>`:'',
    phoneLink:tel(phone), telegram:telegram(0), email
  })
  page(s.path,title,s.intro,catalog,body,photo)
}
const priceData=wpPrices(prices)
let position=0
const priceAliases = {
  LC01:'СТК СПК', LC02:'СТК СПК', LC03:'СТК СПК', LC05:'ТР ТС ЕАЭС ЕАС',
  LC07:'сварка WPS WPQR', LC08:'СТ1 СТ-1', LC11:'ИТР Белстройцентр',
  LC12:'ISO ИСО 17025', LC13:'ISO ИСО 17025', LC14:'ТУ', LC15:'ТР',
  LC16:'СУОТ ISO 45001', LC17:'экология', LC18:'ИСО СМК', LC19:'охрана',
  LC20:'пожарная безопасность', LC21:'приборы СИ', LC22:'лицензия',
  LC23:'ВЭД', LC24:'ВЭД', LC25:'ВЭД', LC26:'РФ', LC27:'РФ', LC28:'ИТР кадры'
}
function priceLine(row,group) {
  const {key,name,amount}=rates.get(code(++position))
  const [,summary]=descriptions.get(key)
  const keywords=[priceAliases[key],row.title,row.desc,prices[group].title].join(' ')
  const scope = {LC06:'ТР 2009/013/BY',LC18:'СТБ ИСО 9001-2015 / ISO 9001:2015',LC23:'Россия и Китай'}[key]
  return `<div class="price-row" data-filter-item data-group="${group}" data-keywords="${escape(keywords)}" data-rate="${key}" id="${anchor(key)}">
     <div><a data-rate-name href="${priceTarget({...row,key},services)}">${escape(name)}</a>
       ${scope?`<small class="rate-scope">${scope}</small>`:''}
       ${row.sub?`<small class="rent">${escape(row.sub)} оплачивается отдельно</small>`:''}</div>
     <p>${escape(summary)}</p>
     <strong data-rate-price>${escape(amount)}</strong></div>`
}
page(price,'Прайс-лист','Стоимость услуг ООО «ЛЕКОД» в белорусских рублях. Сертификация, лицензирование, ВЭД, подбор персонала.',price,
  top('Прайс-лист','«От» — начальная цена. Без «от» — фиксированная.',`<button class="btn outline" data-print>${ic('print')}Распечатать</button>`)+
  `<div class="wrap inside rate-directory" data-filter>
  <p class="fees">Отдельно оплачиваются пошлины, выдача документов, услуги нотариуса, переводчика и госорганов.</p>
  ${filterBar('Поиск по прайсу',[['','Все разделы'],...prices.map((g,i)=>[i,g.title])])}
  <div class="price-labels">${priceData.titles.map(t=>`<span>${escape(t)}</span>`).join(" ")}</div>
  ${list(priceData.blocks,(g,k)=>`<section class="prices" data-section><h2>${escape(prices[k].title)}</h2>
    <div class="price-list">${list(g.rows,row=>priceLine(row,k))}</div>
   </section>`)}
  ${empty}</div>`+cta())
page(archive,'Новости и законодательство','Архив новостей и изменений законодательства Беларуси в сфере строительства, сертификации и производства за 2013–2026 годы.',archive,
  top('Новости и законодательство','Информация отражает положение дел на дату каждой публикации.')+
  `<div class="wrap inside" data-filter>${filterBar('Поиск по новостям',[['','Все годы'],...Array.from(new Set(news.map(n=>n.date.slice(0,4))),y=>[y,y])])}
  <div class="news-grid">${list(news,n=>newsCard(n,true))}</div>${empty}</div>`+cta())
for(const [index,n] of news.entries()){
  if(n.sharesPage)continue
  const r=n.original, heading=r.title+(r.id===1224?" — 2016 год":"")
  const more=news.slice(index+1,index+4)
  if(more.length<3) more.push(...news.slice(0,3-more.length))
  page(n.path,heading,n.intro,archive,`<div class="wrap inside">${crumbs([archive,'Новости'],['',n.title])}
  <div class="article-layout"><article><time datetime="${n.date}">${date(n.date)}</time>
    <h1>${escape(heading)}</h1>
    <p class="notice">Архивная публикация. Нормы и требования приведены на дату публикации и могли измениться.</p>
    ${r.id===1224?`<p class="current-service"><a class="underline" href="${byId.get(1230).path}">Перейти к описанию услуги</a></p>`:''}
    ${originalBlock(r)}
    ${btn(archive,'Все новости','file','outline')}</article>
    <aside class="other"><h2>Другие публикации</h2>${list(more,x=>newsCard(x))}</aside>
  </div></div>`+cta())
}
page(letters,'Отзывы клиентов','46 благодарственных писем клиентов LE’CODE. Оригиналы отзывов о сопровождении аттестации, сертификации и лицензирования.',letters,
  top('Отзывы клиентов','Письма клиентов можно открыть и увеличить.')+
  `<div class="wrap inside" data-filter>${filterBar('Найти компанию',[])}
  <div class="letters">${list(reviews,(r,i)=>`<button class="letter" data-filter-item data-letter="${i}"><span class="paper"><img loading="lazy" src="/assets/letters/${r.file}" alt="">${ic('zoom')}</span><span>${escape(r.title)}</span></button>`)}</div>${empty}</div>
  ${letterViewer}`+cta())
const location = '220020, г. Минск, пр. Победителей, 103, офис 207'
const route='https://yandex.by/maps/?rtext=~53.93514%2C27.49469'
page(contact,'Контакты',location+'. ООО «ЛЕКОД». Телефоны, электронная почта, мессенджеры и схема проезда.',contact,
  top('Контакты','',teamLink)+`<div class="wrap inside">
  <div class="contact-grid">
   <div><h2>ООО «ЛЕКОД»</h2><p>220020, г. Минск, пр. Победителей, д. 103, офис 207<br>Бизнес-центр «Виктория Олимп», 2 этаж</p>
    <div class="contact-block">${ic('phone')}<div><span class="contact-kind">тел/факс:</span> ${tel('+375 (17) 308 70 91')} <span class="extra-numbers">(${['92','93','94'].map(n=>`<a href="tel:+3751730870${n}" aria-label="+375 (17) 308 70 ${n}">${n}</a>`).join(', ')})</span></div></div>
    <div class="contact-block">${ic('phone')}<div><span class="contact-kind">тел:</span> ${tel('+375 (17) 308 72 93')} <span class="extra-numbers">(${['94','95'].map(n=>`<a href="tel:+3751730872${n}" aria-label="+375 (17) 308 72 ${n}">${n}</a>`).join(', ')})</span></div></div>
    ${list(['+375 (29) 1 704 704','+375 (29) 130 99 00'],(n,i)=>`<div class="contact-block">${ic('message')}<div><span class="contact-kind">моб:</span> ${tel(n)}<div class="channels"><a href="${telegram(i)}">Telegram</a><a href="${viber(i)}">Viber</a></div></div></div>`)}
    <div class="contact-block">${ic('mail')}<div><span class="contact-kind">e-mail:</span> <a href="mailto:${email}">${email}</a></div></div>
    <p>УНП 191900744</p>
   </div>
   <div><img class="office" alt="Вход в бизнес-центр «Виктория Олимп»" src="/assets/office.webp" width="608" height="391">
    <div class="route">${btn(route,'Маршрут в Яндекс Картах','pin','primary')}<button class="btn outline" data-copy="${location}">${ic('copy')}<span>Скопировать адрес</span></button></div>
   </div>
  </div>
  <h2 class="map-heading">Схема расположения офиса</h2>
  <iframe title="Офис LE’CODE на Яндекс Картах" loading="lazy" class="map" src="https://yandex.ru/map-widget/v1/?scroll=false&amp;source=constructor-api&amp;um=constructor%3A_eDpn6NEyuQHIlsBGXF5wdEFh-6t_SSy"></iframe>
  ${teamSection}</div>`)
const urls=[...pages].filter(path=>canonicalPath(path)===path).map(p=>`<url><loc>${SITE+p}</loc></url>`).join('\n')
writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`)
writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`Generated ${pages.size} public pages`)
for(const [path,width,label] of [['/mobile/',390,'Мобильная версия'],['/desktop/',1440,'Версия для компьютера']]){
  output(path,`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${label} — LE’CODE</title>
  <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
  <style>*{box-sizing:border-box}body{margin:0;background:#dfe1e3;overflow:hidden}iframe{position:absolute;top:0;left:50%;display:block;transform-origin:top left;border:none;background:white;box-shadow:0 0 36px #18213222}</style>
  </head><body><iframe title="${label}" src="/"></iframe>
  <script>const frame=document.querySelector('iframe');function fit(){const w=${width}===390?Math.min(390,innerWidth):Math.max(1440,innerWidth);const scale=Math.min(1,innerWidth/w);Object.assign(frame.style,{width:w+'px',height:(innerHeight/scale)+'px',transform:'scale('+scale+') translateX(-50%)'})}fit();window.addEventListener('resize',fit)</script></body></html>`)
}


// Preserve previews and old shared URLs without adding aliases to the sitemap.
for (const [path,target] of Object.entries(redirects.paths)) {
  if (!pages.has(target)) throw Error('Missing redirect target '+target)
  const dest='../'.repeat(path.split('/').filter(Boolean).length)+target.slice(1)
  output(path,`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex, follow">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${SITE+target}">
<meta http-equiv="refresh" content="0; url=${dest}"><title>Страница переехала — LE’CODE</title></head>
<body><main><a href="${dest}">Перейти на новую страницу</a></main></body></html>`)
}
writeFileSync('dist/assets/legacy-query.js',previewQueryScript())
