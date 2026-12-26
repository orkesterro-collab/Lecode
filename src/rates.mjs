import {readFileSync} from 'node:fs'
import parseRates from '../dist/assets/rates.js'

// The WordPress archive defines the original order and scopes. Managed labels and
// prices are joined by permanent code, never by name or the order in the sheet.
export const rates = parseRates(JSON.parse(readFileSync(new URL('../dist/assets/rates.json', import.meta.url),'utf8')))
const primary = [
  [1,2,3], [10,9,11], [6,14,15], [7], [19,20,22,4], [28], [5], [16], [27,26],
  [13,12], [18], [8], [], [], [23,24,25], [17], [], [21]
]
const details = [[10,9],[],[20,21],[19],[5],[5],[5],[5],[5],[5],[],[]]
export const code = n=>'LC'+String(n).padStart(2,'0')
export function ratesFor(page, services, children) {
  const ids = page.parent == null ? primary[services.indexOf(page)] : details[children.indexOf(page)]
  if (!ids) throw Error('Missing rate mapping for '+page.path)
  return ids.map(n=>rates.get(code(n)))
}

// Keep existing anchors for bookmarks and assign unique ones to the other rows.
const legacy = {1:0,5:6,6:2,7:3,8:11,9:1,12:9,16:7,17:15,18:10,19:4,21:17,23:14,26:8,28:5}
export function anchor(key) {
  const n = Number(key.slice(2))
  if(n===20) return 'mchs'
  return legacy[n] == null ? 'price-'+key.toLowerCase() : 'service-'+legacy[n]
}
export function priceTarget(row, services) {
  if (row.key==='LC20') return '/litsenziya-mchs/'
  if (row.key==='LC19') return '/litsenziya-mvd/'
  return services[row.service].path
}
