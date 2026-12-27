// The HTML generator and the browser share the same price validation.
'use strict'
function isAmount(n) {
  return Number.isFinite(n) && n > 0 && n <= 99999999.99 && Number(n.toFixed(2)) === n
}
function money(n) {
  return (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.',',')) + ' BYN'
}
function isDay(day) {
  return typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) && day >= '1900-01-01' &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10) === day
}
function parseRates(rows) {
  if (!Array.isArray(rows) || rows.length !== 28) throw Error('Expected 28 prices')
  const rates = new Map()
  for (const row of rows) {
    // Accept an old cached price list during a deployment, with no discounts.
    if (!Array.isArray(row) || ![4,6].includes(row.length)) throw Error('Invalid rate structure')
    const [label, value, kind, key, special = null, until = null] = row
    if (typeof key !== 'string' || !/^LC(0[1-9]|1[0-9]|2[0-8])$/.test(key) || rates.has(key))
      throw Error('Missing, unknown or repeated code')
    if (typeof label !== 'string' || !label.trim() || [...label.trim()].length > 160 ||
        /[\u0000-\u001f\u007f-\u009f<>]/.test(label) || /^[=+@]/.test(label.trim()))
      throw Error('Invalid title for '+key)
    const ask = kind === 'по запросу'
    if (ask ? value !== null : !['от','фиксированная'].includes(kind) || !isAmount(value))
      throw Error('Invalid price for '+key)
    if (special !== null && (!isAmount(special) || ask || special >= value))
      throw Error('Invalid promotional price for '+key)
    if (until !== null && (special === null || !isDay(until)))
      throw Error('Invalid promotion date for '+key)
    const amount = ask ? 'По запросу' : (kind === 'от' ? 'от ' : '') + money(value)
    rates.set(key, {key, name:label.trim(), amount, value, special, until})
  }
  return rates
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = parseRates
} else {
  const source = new URL('rates.json', document.currentScript.src)
  const fields = [...document.querySelectorAll('[data-rate]')].map(row=>({
    row, code:row.dataset.rate, label:row.querySelector('[data-rate-name]'), price:row.querySelector('[data-rate-price]')
  }))
  const minsk = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Minsk',year:'numeric',month:'2-digit',day:'2-digit'})
  const today = () => minsk.format(new Date())
  let pending = false, lastRead = 0, current, renderedDay, midnight
  function node(tag, text, cls) {
    const el = document.createElement(tag)
    el.textContent = text
    if (cls) el.className = cls
    return el
  }
  function endDate(day, prefix = 'До ') {
    const date = node('time',prefix+day.split('-').reverse().join('.')+' включительно','promo-until')
    date.dateTime = day
    return date
  }
  function render() {
    if (!current) return
    renderedDay = today()
    for (const {row,code,label,price} of fields) {
      const rate = current.get(code)
      const active = rate.special !== null && (!rate.until || rate.until >= renderedDay)
      label.textContent = rate.name
      price.textContent = rate.amount
      if (row.classList.contains('iso-offer')) {
        const special = row.querySelector('.iso-special')
        const comparison = row.querySelector('.iso-comparison')
        comparison.querySelector('time')?.remove()
        special.textContent = active ? money(rate.special) : ''
        if (active && rate.until) comparison.append(endDate(rate.until,'Акция до '))
        row.hidden = !active
        continue
      }
      if (active) {
        const box = node('span','','promo-price')
        const regular = node('del',rate.amount)
        regular.setAttribute('aria-label','Обычная цена '+rate.amount)
        box.append(node('span','Акция','promo-tag'),node('span',money(rate.special),'promo-value'),regular)
        if (rate.until) box.append(endDate(rate.until))
        price.replaceChildren(box)
      }
    }
    document.dispatchEvent(new Event('ratesupdated'))
    // Re-evaluate offers locally at midnight, even when a refresh is offline.
    clearTimeout(midnight)
    const tomorrow = Date.parse(renderedDay+'T00:00:00+03:00') + 86400000
    midnight = setTimeout(render,Math.max(1000,tomorrow-Date.now()+50))
  }
  async function refresh() {
    if (pending || !fields.length || document.hidden) return
    pending = true
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(),8000)
    try {
      const url = new URL(source)
      url.searchParams.set('v',Math.floor(Date.now()/60000))
      const response = await fetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit'})
      if (!response.ok) throw Error('HTTP '+response.status)
      const rates = parseRates(await response.json())
      if (!fields.every(({code,label,price})=>label && price && rates.has(code))) throw Error('Unknown service')
      current = rates
      lastRead = Date.now()
      render()
    } catch {
      console.warn('Не удалось обновить прайс. Показаны сохранённые цены.')
    } finally {
      clearTimeout(timer)
      pending = false
    }
  }
  function resume() {
    if (document.hidden) return
    if (renderedDay !== today()) render()
    if (Date.now()-lastRead > 60000) refresh()
  }
  refresh()
  window.addEventListener('pageshow',e=>{ if (e.persisted) resume() })
  document.addEventListener('visibilitychange',resume)
  setInterval(refresh,300000)
}
