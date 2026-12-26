// All stories are readable before enhancement and in print.
{
  const root = document.getElementById('history')
  const years = root.querySelector('.history-years')
  const tabs = Array.from(years.querySelectorAll('[role=tab]'))
  const slides = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))
  const stories = root.querySelector('.history-stories')
  const prev = root.querySelector('[data-history-prev]')
  const next = root.querySelector('[data-history-next]')
  let current = 0

  function show(index, focus = false) {
    current = Math.max(0, Math.min(tabs.length - 1, index))
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === current))
      tab.tabIndex = i === current ? 0 : -1
      slides[i].hidden = i !== current
    })
    years.style.setProperty('--progress', (100 * current / (tabs.length - 1)) + '%')
    prev.disabled = current === 0
    next.disabled = current === tabs.length - 1
    if (focus) tabs[current].focus({preventScroll:true})
  }

  tabs.forEach((tab, i) => {
    slides[i].setAttribute('role','tabpanel')
    slides[i].setAttribute('aria-labelledby',tab.id)
    slides[i].tabIndex = 0
    tab.addEventListener('click', () => show(i))
  })
  years.addEventListener('keydown', e => {
    const target = {ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:tabs.length-1}[e.key]
    if (typeof target !== 'number' || e.altKey || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    show(target, true)
  })
  prev.addEventListener('click', () => show(current-1))
  next.addEventListener('click', () => show(current+1))
  let start
  stories.addEventListener('pointerdown', e => {
    start = e.pointerType === 'touch' && e.isPrimary ? e : null
  })
  stories.addEventListener('pointercancel', () => { start = null })
  stories.addEventListener('pointerup', e => {
    if (!start || start.pointerId !== e.pointerId) return
    const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY
    start = null
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) show(current + (dx < 0 ? 1 : -1))
  })
  show(0)
  stories.setAttribute('aria-live','polite')
  years.hidden = root.querySelector('.history-controls').hidden = false
}
