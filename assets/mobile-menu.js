// Enhance the generated navigation in place. Keep all URLs, active states and
// contact details in the site's shared header template.
const icons = {
  'Главная': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.3 12 3l9 7.3v9.2c0 .9-.7 1.5-1.5 1.5H15v-7H9v7H4.5A1.5 1.5 0 0 1 3 19.5Z"/></svg>',
  'Услуги': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.3" y="6.8" width="19.4" height="14.2" rx="2.5"/><path d="M8 6.8v-2A1.8 1.8 0 0 1 9.8 3H14a1.8 1.8 0 0 1 1.8 1.8v2M2.5 12a32 32 0 0 0 19 0M12 12.8v2.5"/></svg>',
  'Прайс-лист': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 13.7 13.5 3.6c.4-.4 1-.6 1.6-.6h4.1A1.8 1.8 0 0 1 21 4.8V9c0 .6-.2 1.2-.6 1.6L10.3 20.7a2.1 2.1 0 0 1-3 0l-3.9-4a2.1 2.1 0 0 1 0-3Z"/><circle cx="16.8" cy="7.3" r="1.1"/></svg>',
  'Отзывы': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.6 18.3H5a2.5 2.5 0 0 1-2.5-2.5V6.9A2.9 2.9 0 0 1 5.4 4h13.2a2.9 2.9 0 0 1 2.9 2.9v8.5a2.9 2.9 0 0 1-2.9 2.9H10L5.6 22Z"/><path d="M7.5 11.1h.05m4.45 0h.05m4.45 0h.05" stroke-width="2.7"/></svg>',
  'Новости': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.7 20.5h12.9c1.6 0 2.9-1.3 2.9-2.9V7.5H18m0 10.3V4H3v13.8a2.7 2.7 0 0 0 2.7 2.7M6.8 8.6h7.3m-7.3 4h7.3M6.8 16.4h4.3"/><path d="M18 17.8q0 2.7 1.5 2.5"/></svg>',
  'Контакты': '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#lc-icon-phone"/></svg>',
  'О нас': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11.1v5.6M12 7.2v.2" stroke-width="2.1"/></svg>',
}
const markup = `
<svg class="lc-symbols" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<symbol id="lc-icon-close" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>
<symbol id="lc-icon-phone" viewBox="0 0 24 24"><path d="M6 3h2l2.5 5-2.4 2.2a14 14 0 0 0 5.7 5.7l2.2-2.4 5 2.5v2c0 2.4-1.9 3.5-4.2 3C10 19.7 4.3 14 3 7.2 2.5 4.9 3.6 3 6 3Z"/></symbol>
<symbol id="lc-icon-mail" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></symbol>
<symbol id="lc-icon-telegram" viewBox="0 0 24 24"><path d="M1.9 10.8C7.8 8.2 14 5.5 19.7 3.3c2.4-.9 3.4-.5 2.9 2.4l-2.5 14c-.3 1.7-1.1 2.1-2.5 1.4L11 16.6c-1.3-.9-1.1-1.4-.4-2.1 2.2-2.2 5.3-4.9 7.1-6.7.7-.7.2-.9-.4-.5L7.8 13.6c-.9.6-1.6.6-2.6.3L1.6 12.7C.4 12.3.5 11.4 1.9 10.8Z"/></symbol>
<symbol id="lc-icon-viber" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M4.6 19C2.3 17.9 1 15.5 1 10.5 1 4 3 1 11.8 1 20.7 1 23 3.7 23 10.4 23 18.1 20.3 20.2 11.8 20.2c-.9 0-1.8 0-2.6-.1L6.4 23c-.9 1-1.8.5-1.8-.6Zm1.9-1.3v3.3l2.9-3c.8.1 1.5.2 2.4.2 7.8 0 9.2-1.9 9.2-7.8C21 4.9 19.6 3 11.9 3 4.5 3 3 5.1 3 10.5c0 4.1 1 6.4 3.5 7.2Z"/><path d="M7.1 6.2c.8-.7 1.5-.7 2.1-.1l1.4 2c.4.6.2 1-.3 1.5l-.6.6c.5 1.4 1.7 2.5 3 3l.7-.8c.4-.3.8-.4 1.3-.2l2.1 1.5c.5.4.5 1.1.1 1.7l-.6.7c-.5.7-1.2.8-2 .5C10.5 15.4 7 12 5.9 8.3c-.2-.7.1-1.5 1.2-2.1Z"/><path fill="none" stroke="currentColor" stroke-width="1.22" d="M12.4 5.5a5.65 5.65 0 0 1 5.7 5.6m-5.7-3.3a3.3 3.3 0 0 1 3.3 3.3"/></symbol>
</svg>
<div class="lc-panel">
<div class="lc-layout">
<div class="lc-map-area">
<svg class="lc-plan" width="360" height="420" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 420" preserveAspectRatio="none" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<path d="M398.2 397.9 393.6 395.4 381.7 389.4 370.3 384.3 356.5 378.6 352.6 376.9 350.5 376 333.8 369.1 299.2 354.9 283.7 350.3 268.1 346.9 246.6 344.8 194.9 341.9 180.9 341.2 174.7 340.8 175.2 334.6 176.2 321.8 176.3 319.4 176.7 314.3 177 306.4 177.2 305.8 177.9 304.1 178.9 303.4 180.1 302.1 184.4 299 187.2 296.9 188.1 296.2 189.5 295.2 195.3 290.7 196.2 290 197.5 289 198.1 288.5 202 285.6 204.8 283.4 206.7 282 212.2 277.4 221.6 269.7 223.6 268 227.3 264.6 230.4 261.4 233.8 258.3 252.9 239.8 254 238.7 256.3 236.5 266.3 225.9 263 224.5 261.9 224.3 250.3 221.4" stroke="white" stroke-width="6.6"/>
<path class="lc-route-line" pathLength="1" d="M398.2 397.9 393.6 395.4 381.7 389.4 370.3 384.3 356.5 378.6 352.6 376.9 350.5 376 333.8 369.1 299.2 354.9 283.7 350.3 268.1 346.9 246.6 344.8 194.9 341.9 180.9 341.2 174.7 340.8 175.2 334.6 176.2 321.8 176.3 319.4 176.7 314.3 177 306.4 177.2 305.8 177.9 304.1 178.9 303.4 180.1 302.1 184.4 299 187.2 296.9 188.1 296.2 189.5 295.2 195.3 290.7 196.2 290 197.5 289 198.1 288.5 202 285.6 204.8 283.4 206.7 282 212.2 277.4 221.6 269.7 223.6 268 227.3 264.6 230.4 261.4 233.8 258.3 252.9 239.8 254 238.7 256.3 236.5 266.3 225.9 263 224.5 261.9 224.3 250.3 221.4" stroke="#ff7007" stroke-width="3.6"/>
<path class="lc-finish" d="M250.3 221.4 251.3 220.2 255.4 215.5 253 207" stroke="#f16b06" stroke-width="3.3" stroke-dasharray=".3 5"/>
<g class="lc-turn" stroke="#ff7107" stroke-width="2.3" fill="#fff"><circle cx="174.7" cy="340.8" r="3.8"/></g>
<path class="lc-go" transform="translate(216.9 273.6) rotate(-39)" d="M-5 -5 6 0-5 5-2 0Z" fill="#ff7007" stroke="#fff" stroke-width="1.3"/>
<g class="lc-end"><circle cx="253" cy="207" r="9.5" fill="#ff7509" fill-opacity=".23"/><circle cx="253" cy="207" r="3.2" fill="#fa7007" stroke="white" stroke-width="1.1"/></g>
</svg>
<a href="https://yandex.by/maps/157/minsk/?rtext=~53.935161%2C27.494700" target="_blank" rel="noopener noreferrer" class="lc-marker" aria-label="Построить маршрут к офису LE’CODE в Минске, проспект Победителей, 103, офис 207">
<span class="lc-tag"><b>LE’CODE <small>· Минск</small></b><span>пр. Победителей, 103</span></span>
<svg viewBox="0 0 36 44" class="lc-pin" aria-hidden="true"><path d="M18 42C16 40 2 26.7 2 17.7A16 16 0 0 1 34 17.7C34 26.7 20 40 18 42Z" stroke="#fff" fill="#fc6e08" stroke-width="2"/><circle cx="18" cy="17.8" r="6.2" fill="#fff" stroke="none"/></svg>
</a>
<a class="lc-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" aria-label="Данные карты © OpenStreetMap contributors">© OpenStreetMap</a>
</div>
<header class="lc-head"><h2 id="lc-menu-name">Меню</h2><button aria-label="Закрыть меню" class="lc-dismiss lc-round" autofocus><svg aria-hidden="true"><use href="#lc-icon-close"/></svg></button></header>
<nav class="lc-menu" aria-label="Меню">
</nav>

<footer class="lc-reach">
<div class="lc-connections">
<div class="lc-direct"></div>
<div class="lc-socials">
<button class="lc-tg lc-round" aria-label="Написать в Telegram" data-show="Telegram" aria-haspopup="dialog"><svg aria-hidden="true"><use href="#lc-icon-telegram"/></svg></button>
<button class="lc-vb lc-round" aria-label="Написать в Viber" data-show="Viber" aria-haspopup="dialog"><svg aria-hidden="true"><use href="#lc-icon-viber"/></svg></button>
</div>
</div>
<button type="button" class="lc-cta" data-show="Консультация" aria-haspopup="dialog">Получить консультацию<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2.5 12H21M13.5 4.5 21 12l-7.5 7.5"/></svg></button>
</footer>
</div>
</div>
<dialog class="lc-sheet" aria-labelledby="lc-channel"><div class="lc-head"><h2 id="lc-channel">Консультация</h2><button class="lc-round lc-cancel" aria-label="Закрыть"><svg aria-hidden="true"><use href="#lc-icon-close"/></svg></button></div><div class="lc-channels"></div></dialog>`

function loadStyles() {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = new URL('./mobile-menu.css', import.meta.url)
    link.onload = resolve
    link.onerror = reject
    document.head.append(link)
  })
}

export async function install(source, burger) {
  await loadStyles()
  const overlay = document.createElement('dialog')
  overlay.id = source.id
  overlay.className = 'lc-overlay'
  overlay.setAttribute('aria-labelledby', 'lc-menu-name')
  overlay.innerHTML = markup
  const find = selector => overlay.querySelector(selector)
  const panel = find('.lc-panel')
  const sheet = find('.lc-sheet')
  const nav = find('.lc-menu')
  const links = [...source.querySelectorAll(':scope > a')]
  for (const link of links) {
    const label = link.textContent.trim()
    const item = link.cloneNode(false)
    const text = document.createElement('span')
    text.textContent = label
    item.innerHTML = icons[label] || ''
    item.append(text)
    nav.append(item)
  }

  const phone = source.querySelector('a.tel').cloneNode(true)
  const email = source.querySelector('a[href^="mailto:"]').cloneNode(true)
  phone.className = 'lc-land'
  email.className = 'lc-email'
  find('.lc-direct').append(phone, email)
  const numbers = [...source.querySelectorAll('.mobile-line')]
  const contacts = document.querySelector('#consult .underline')
  const channels = {
    'Консультация': [
      ['Позвонить', null, 'phone'], ['Telegram', null, 'telegram'], ['Viber', null, 'viber'],
      [email.textContent, email.href, 'mail'], [contacts.textContent, contacts.href]
    ],
    'Позвонить': [phone, ...numbers.map(row => row.querySelector('.tel'))].map(a => [a.textContent, a.href])
  }
  for (const name of ['Telegram', 'Viber']) {
    channels[name] = numbers.map(row => [
      row.querySelector('.tel').textContent, row.querySelector('a[aria-label^="'+name+'"]').href
    ])
  }

  function show(name) {
    find('#lc-channel').textContent = name
    const list = find('.lc-channels')
    list.replaceChildren()
    for (const [label, href, icon] of channels[name]) {
      const item = document.createElement(href ? 'a' : 'button')
      if (href) item.href = href
      else item.onclick = () => show(label)
      if (icon) {
        const cls = icon === 'telegram' ? 'lc-tg' : icon === 'viber' ? 'lc-vb' : ''
        item.innerHTML = '<svg aria-hidden="true" class="'+cls+'"><use href="#lc-icon-'+icon+'"/></svg>'
      }
      item.append(label)
      list.append(item)
    }
    if (name !== 'Консультация') {
      const back = document.createElement('button')
      back.className = 'lc-back'
      back.textContent = 'Все способы связи'
      back.onclick = () => show('Консультация')
      list.append(back)
    }
    if (!sheet.open) sheet.showModal()
    sheet.scrollTop = 0
    find('.lc-cancel').focus({preventScroll: true})
  }

  for (const button of overlay.querySelectorAll('[data-show]')) {
    button.onclick = () => show(button.dataset.show)
  }
  find('.lc-cancel').onclick = () => sheet.close()
  sheet.onclick = event => {
    if (event.target !== sheet) return
    const rect = sheet.getBoundingClientRect()
    if (event.clientY < rect.top || event.clientY > rect.bottom ||
        event.clientX < rect.left || event.clientX > rect.right) sheet.close()
  }

  function dismiss() {
    if (sheet.open || overlay.classList.contains('lc-leaving')) return
    overlay.classList.add('lc-leaving')
    const exit = panel.getAnimations().find(animation => animation.animationName === 'lc-hide')
    if (exit) exit.finished.then(() => overlay.close(), () => overlay.close())
    else overlay.close()
  }
  find('.lc-dismiss').onclick = dismiss
  overlay.onclick = event => { if (event.target === overlay) dismiss() }
  overlay.oncancel = event => { event.preventDefault(); dismiss() }
  overlay.onclose = () => {
    if (sheet.open) sheet.close()
    overlay.classList.remove('lc-leaving')
    panel.scrollTop = 0
    burger.setAttribute('aria-expanded', 'false')
  }
  nav.onclick = event => {
    const anchor = event.target.closest('a')
    if (!anchor) return
    if (anchor.href === location.href && !event.metaKey && !event.ctrlKey) event.preventDefault()
    overlay.close()
  }
  let start
  panel.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && panel.scrollHeight <= panel.clientHeight + 1 ? event.touches[0] : null
  }, {passive: true})
  panel.addEventListener('touchend', event => {
    if (!start) return
    const end = event.changedTouches[0]
    if (end.clientY - start.clientY < -76 && Math.abs(end.clientX - start.clientX) < 42) dismiss()
    start = null
  }, {passive: true})

  const wasOpen = !source.hidden
  source.replaceWith(overlay)
  burger.setAttribute('aria-haspopup', 'dialog')
  burger.setAttribute('aria-label', 'Открыть меню')
  if (wasOpen) overlay.showModal()
}
