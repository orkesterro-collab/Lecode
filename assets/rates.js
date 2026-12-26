// Both the HTML generator and the browser validate the same self-contained price list.
'use strict'
function parseRates(rows) {
  if (!Array.isArray(rows) || rows.length !== 28) throw Error('Expected 28 prices')
  const rates = new Map()
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 4) throw Error('Invalid rate structure')
    const [label, value, kind, key] = row
    if (typeof key !== 'string' || !/^LC(0[1-9]|1[0-9]|2[0-8])$/.test(key) || rates.has(key))
      throw Error('Missing, unknown or repeated code')
    if (typeof label !== 'string' || !label.trim() || label.length > 160 || /[\u0000-\u001f<>]/.test(label) || /^[=+@]/.test(label.trim()))
      throw Error('Invalid title for '+key)
    const ask = kind === 'по запросу'
    if (ask ? value !== null :
      !['от','фиксированная'].includes(kind) || !Number.isFinite(value) || value <= 0 ||
      value > 99999999.99 || Number(value.toFixed(2)) !== value)
      throw Error('Invalid price for '+key)
    const number = ask ? '' : (Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.',','))
    const amount = ask ? 'По запросу' : (kind === 'от' ? 'от ' : '') + number + ' BYN'
    rates.set(key, {key, name:label.trim(), amount, value})
  }
  return rates
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = parseRates
} else {
  const source = new URL('rates.json', document.currentScript.src)
  const fields = [...document.querySelectorAll('[data-rate]')].map(row=>({
    code:row.dataset.rate, label:row.querySelector('[data-rate-name]'), price:row.querySelector('[data-rate-price]')
  }))
  let pending = false, lastRead = 0
  async function refresh() {
    if (pending || !fields.length || document.hidden) return
    pending = true
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(),8000)
    try {
      const url = new URL(source)
      url.searchParams.set('v', Math.floor(Date.now()/60000))
      const response = await fetch(url, {signal:controller.signal,cache:'no-store',credentials:'omit'})
      if (!response.ok) throw Error('HTTP '+response.status)
      const rates = parseRates(await response.json())
      if (!fields.every(({code,label,price})=>label && price && rates.has(code))) throw Error('Unknown service')
      for (const {code,label,price} of fields) {
        const rate = rates.get(code)
        label.textContent = rate.name
        price.textContent = rate.amount
        // Only compare a published regular price with a lower promotional price.
        const comparison = price.closest('[data-promo-price]')
        if (comparison) comparison.hidden = !(rate.value > Number(comparison.dataset.promoPrice))
      }
      lastRead = Date.now()
      document.dispatchEvent(new Event('ratesupdated'))
    } catch {
      // Keep all server-rendered values together if the data cannot be verified.
      console.warn('Не удалось обновить прайс. Показаны сохранённые цены.')
    } finally {
      clearTimeout(timer)
      pending = false
    }
  }
  refresh()
  window.addEventListener('pageshow',e=>{ if (e.persisted) refresh() })
  document.addEventListener('visibilitychange',()=>{ if (Date.now()-lastRead>60000) refresh() })
  setInterval(refresh, 300000)
}
