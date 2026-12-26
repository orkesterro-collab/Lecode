'use strict'
const one = (selector, root = document) => root.querySelector(selector)
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector))
const controls=all('.head button[aria-controls]')
function collapse(except) {
  for (const btn of controls) {
    if (btn===except) continue
    btn.setAttribute('aria-expanded','false')
    document.getElementById(btn.getAttribute('aria-controls')).hidden=true
  }
  one('.burger').setAttribute('aria-label','Открыть меню')
}
for (const btn of controls) {
  const panel=document.getElementById(btn.getAttribute('aria-controls'))
  btn.addEventListener('click',()=>{
    collapse(btn)
    panel.hidden=!panel.hidden
    btn.setAttribute('aria-expanded',String(!panel.hidden))
    if(btn.matches('.burger')) btn.setAttribute('aria-label',panel.hidden?'Открыть меню':'Закрыть меню')
    if(!panel.hidden && btn.matches(':focus-visible')) one('a',panel)?.focus()
  })
}
document.addEventListener('click',e=>{
  if(!e.target.closest('.head button[aria-controls],.drawer,.mega') || e.target.closest('.drawer a')) collapse()
})
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.header')) collapse()
})
document.addEventListener('keydown',e=>{
  if (e.key==='Escape'){
    const open = controls.find(c=>c.getAttribute('aria-expanded')==='true')
    open?.focus()
    collapse()
  }
})
for (const width of [760,1010]) matchMedia('(max-width:'+width+'px)').addEventListener('change',()=>collapse())
window.addEventListener('pageshow',()=>collapse())
const consultation=one('#consult')
all('[data-consult]').forEach(btn=>btn.addEventListener('click',()=>{
  if(btn.closest('.drawer')) one('.burger').focus()
  collapse()
  consultation.showModal()
}))
for (const dialog of all('dialog')) {
  one('[data-close]',dialog).addEventListener('click',()=>dialog.close())
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const rect = dialog.getBoundingClientRect()
    if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)dialog.close()
  })
}
function swipe(node,handler,canStart=()=>true) {
  let start
  node.addEventListener('touchstart',e=>{
    start=e.touches.length===1 && canStart()? e.touches[0]:null
  },{passive:true})
  node.addEventListener('touchend',e=>{
    if(!start)return
    const dx=e.changedTouches[0].clientX-start.clientX
    const dy=e.changedTouches[0].clientY-start.clientY
    if(Math.abs(dx)>60 && Math.abs(dx)>1.7*Math.abs(dy))handler(dx<0?1:-1)
    start=null
  },{passive:true})
}
const hero=one('.hero')
if(hero){
  let current=0
  const slides=all('.slide'), dots=all('[data-slide]')
  function show(i) {
    current=(i+slides.length)%slides.length
    slides.forEach((slide,k)=>{
      slide.hidden=k!==current
      dots[k].setAttribute('aria-pressed',String(k===current))
    })
    one('[data-position]').textContent=String(current+1).padStart(2,'0')
  }
  dots.forEach((button,i)=>button.addEventListener('click',()=>show(i)))
  all('[data-step]').forEach(btn=>btn.addEventListener('click',()=>show(current+Number(btn.dataset.step))))
  swipe(hero,direction=>show(current+direction))
  hero.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      show(current+(e.key==='ArrowRight'?1:-1))
      dots[current].focus({preventScroll:true})
    }
  })
}
const directory=one('[data-filter]')
if(directory){
  const items=all('[data-filter-item]',directory)
  const search=one('input',directory), select=one('select',directory)
  const normalize = s => s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-яі0-9]+/g,' ').trim()
  const makeIndex=()=>items.map(item=>normalize(item.textContent+' '+(item.dataset.keywords||'')))
  let index=makeIndex()
  document.addEventListener('ratesupdated',()=>{ index=makeIndex(); update() })
  function update(){
    const group=select?.value
    const query=normalize(search.value).split(' ')
    let count=0
    items.forEach((item,i)=>{
      const match=(!group || item.dataset.group.split(' ').includes(group)) && query.every(word=>index[i].includes(word))
      item.hidden=!match
      if(match)count++
    })
    for(const block of all('[data-section]')) block.hidden = !one('[data-filter-item]:not([hidden])',block)
    one('.empty',directory).hidden=count>0
    one('.counter',directory).textContent='Показано '+count+' из '+items.length
  }
  search.addEventListener('input',update)
  select?.addEventListener('change',update)
  one('[data-reset]',directory).addEventListener('click',()=>{
    search.value=''
    if(select) select.value=''
    update()
    search.focus()
  })
  window.addEventListener('pageshow',update)
  update()
}
one('[data-print]')?.addEventListener('click',()=>window.print())
const copy=one('[data-copy]')
if(copy)copy.addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText(copy.dataset.copy)
    one('span',copy).textContent='Адрес скопирован'
    setTimeout(()=>{one('span',copy).textContent='Скопировать адрес'},2500)
  }catch{
    window.prompt('Скопируйте адрес',copy.dataset.copy)
  }
})
const viewer=one('.viewer')
if(viewer){
  const paper=one('.scan'), image=one('img',paper), zoom=one('[data-zoom]')
  let visible=[], current=0
  function magnify(active){
    paper.classList.toggle('zoomed',active)
    zoom.setAttribute('aria-pressed',String(active))
    paper.scrollTo(0,0)
  }
  function turn(offset){
    current=(current+offset+visible.length)%visible.length
    const target=visible[current]
    magnify(false)
    image.src=one('img',target).src
    one('#letter-title').textContent=target.textContent
    one('.viewer-nav span').textContent=(current+1)+' / '+visible.length
    for(const btn of all('.viewer-nav button'))btn.hidden=visible.length<2
  }
  all('[data-letter]').forEach(letter=>letter.addEventListener('click',()=>{
    visible=all('[data-letter]:not([hidden])')
    current=visible.indexOf(letter)
    turn(0)
    viewer.showModal()
  }))
  for(const el of [zoom,image]) el.addEventListener('click',()=>magnify(!paper.classList.contains('zoomed')))
  one('[data-back]').addEventListener('click',()=>turn(-1))
  one('[data-forward]').addEventListener('click',()=>turn(1))
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')turn(-1)
    if(e.key==='ArrowRight')turn(1)
  })
  swipe(paper,turn,()=>!paper.classList.contains('zoomed'))
}
