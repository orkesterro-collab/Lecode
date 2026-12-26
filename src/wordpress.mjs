import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const records=[1,2,3,4,5].flatMap(n=>read('../data/wordpress/part-'+n+'.json'))
export const redirects=read('../deploy/redirects.json')
export const byId=new Map(records.map(item=>[item.id,item]))
// Keep the retired page and duplicate reviews in the source archive only.
const archivedIds = new Set([20,1949])
export const atPath=new Map(records.filter(item=>!archivedIds.has(item.id)).map(item=>[item.path,item]))
if(byId.size!==98 || atPath.size!==96)throw Error('Incomplete WordPress dataset')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function restore(services,details,news,reviews){
  const servicePaths=new Set()
  for(const s of [...services,...details]){
    s.path=new URL(s.source).pathname
    s.original=atPath.get(s.path)
    servicePaths.add(s.path)
  }
  for(const n of news){
    n.path=n.slug==='svarka-2016'?'/news/svarka-2016/':new URL(n.source).pathname
    n.original=atPath.get(n.path)
    n.date=n.original.date
    n.sharesPage=servicePaths.has(n.path)
  }
  reviews.forEach((r,i)=>{r.title=byId.get(943).captions[i]})
}
export function originalBlock(r){
  if(!r.html)throw Error('No text for '+r.id)
  return `<div class="original" data-original="${r.id}">${r.html}</div>`
}
export function originalHome(services){
  const {paragraphs,offers}=byId.get(30)
  const order=[2,10,6,4,1,1,0,8,9,15,6,2,2,7,3,11,5,17,13,16,16]
  return `<div class="wrap original-home" data-original="30">
  <p>${esc(paragraphs[0])}</p>
  <ul>${offers.map((t,i)=>`<li><a href="${services[order[i]].path}">${esc(t)}</a></li>`).join('')}</ul>
  <p>${esc(paragraphs[1])}</p><p>${esc(paragraphs[2])}</p></div>`
}
export function wpPrices(prices) {
  const {table,notes}=byId.get(76)
  const blocks=[]
  let label=''
  for(const [index,cells] of table.entries()){
    if(index===0)continue
    if(cells.length===1){
      blocks.push({label:cells[0],rows:[]})
      continue
    }
    const rows=blocks.at(-1).rows
    if(index===22){
      // The old single row holds two labels and two separate prices.
      const [mchs,rent]=cells[0].split(/ (?=Аренда)/)
      const [,fee,hire]=cells[2].match(/^(\d+)\s+(от\s+\d+)$/)
      rows.push({title:mchs,desc:cells[1],amount:fee,sub:rent},{title:rent,desc:'',amount:hire})
    }else{
      const parts=[...cells]
      if(index===18)parts.push('По запросу')
      const repeat=parts.length===2
      if(!repeat)label=parts.shift()
      const [desc,amount]=parts
      rows.push({title:label,desc,amount,repeat})
    }
  }
  blocks.forEach((b,i)=>{
    if(b.rows.length!==prices[i].rows.length)throw Error('Price structure changed')
    b.rows.forEach((r,j)=>{
      const [service,shortTitle,,price]=prices[i].rows[j]
      if(r.amount.replace(/\s/g,'')!==price.replace(/\s/g,''))throw Error('Check price '+shortTitle)
      Object.assign(r,{service,shortTitle})
    })
  })
  return {titles:table[0],notes,blocks}
}

// GitHub Pages has no server-side redirects. Production uses deploy/ rules.
export function previewQueryScript(){
  const {p,page_id,cat}=redirects.query
  return `'use strict'
{
 const params=new URLSearchParams(location.search)
 const keys=[...params.keys()].filter(key=>['p','page_id','cat'].includes(key))
 if(keys.length===1){
  const key=keys[0],id=params.get(key)
  const pages=${JSON.stringify({...p,...page_id})}
  const categories=${JSON.stringify(cat)}
  const target=/^\\d+$/.test(id)?(key==='cat'?categories:pages)[id]:null
  if(target){
   params.delete(key)
   const next=new URL('./'+target.slice(1),location.href)
   next.search=params.toString()
   next.hash=location.hash
   location.replace(next.href)
  }
 }
}`
}
