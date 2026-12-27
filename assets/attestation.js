'use strict'
;(() => {
  // The main price list owns all live values, including the hero's starting price.
  const syncPrice = () => {
    const target = document.querySelector('[data-start-price]')
    const firstRate = document.querySelector('.att-rate [data-rate-price]')
    if (target && firstRate) target.replaceChildren(...Array.from(firstRate.childNodes, child=>child.cloneNode(true)))
  }
  syncPrice()
  document.addEventListener('ratesupdated', syncPrice)

  // Native links still open the full scans without the site's shared viewer.
  document.querySelector('.att-cases').addEventListener('click', event => {
    if (event.target.closest('.att-letter') && document.querySelector('.viewer[open]')) event.preventDefault()
  })
  function revealTopic() {
    const item = document.getElementById(location.hash.slice(1))
    if (!item?.matches('.att-fold')) return
    item.open = true
    item.scrollIntoView({block:'start'})
  }
  window.addEventListener('hashchange',revealTopic)
  revealTopic()

  const form = document.querySelector('.att-form')
  const select = form.querySelector('select')
  const text = form.querySelector('textarea')
  const status = form.querySelector('output')
  const mail = form.querySelector('[data-channel="mail"]')
  const telegram = form.querySelector('[data-channel="telegram"]')
  const emailLink = mail.href
  const chatLink = telegram.href
  const service = form.closest('[data-service]').dataset.service
  const subject = encodeURIComponent(service)
  const topic = () => {
    const option = select.selectedOptions[0].textContent
    return option.charAt(0).toLowerCase() + option.slice(1)
  }
  const draft = () => [
    'Здравствуйте! Меня интересует услуга «' + service + '».',
    'Задача — ' + topic() + '.',
    text.value.trim()
  ].filter(Boolean).join('\n')

  // Create a draft only on an explicit action. No website submission or storage.
  form.addEventListener('submit',event=>event.preventDefault())
  for (const action of document.querySelectorAll('.att-task .att-choose')) {
    action.addEventListener('click', () => {
      select.value = action.closest('details').id
      status.textContent = ''
    })
  }
  form.addEventListener('input',()=>{ status.textContent='' })
  for(const link of [mail,telegram]) {
    link.addEventListener('click', () => {
      const message = encodeURIComponent(draft())
      link.href = link === mail ? emailLink+'?subject='+subject+'&body='+message : chatLink+'?text='+message
      setTimeout(()=>{ link.href = link === mail ? emailLink : chatLink },0)
    })
  }
  form.querySelector('button').addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(draft())
      status.textContent = 'Текст скопирован. Вставьте его в сообщение.'
    } catch {
      window.prompt('Скопируйте текст заявки', draft())
    }
  })
  form.hidden = false
})()
