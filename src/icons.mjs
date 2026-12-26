const paths = {
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  phone: '<path d="M6 3h2l2.5 5-2.4 2.2a14 14 0 0 0 5.7 5.7l2.2-2.4 5 2.5v2c0 2.4-1.9 3.5-4.2 3C10 19.7 4.3 14 3 7.2 2.5 4.9 3.6 3 6 3Z"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.8"/>',
  message: '<path d="M20.5 11.3a8.6 8.6 0 0 1-12 8L3 21l1.8-5A8.6 8.6 0 1 1 20.5 11.3Z"/><path d="M8 10h8m-8 4h5"/>',
  send: '<path d="M2 10 22 3l-5 18-7-6-4 3V13l11-6-9 7"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>', menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
  down:'<path d="m6 9 6 6 6-6"/>', next:'<path d="m9 5 7 7-7 7"/>', prev:'<path d="m15 5-7 7 7 7"/>',
  find:'<circle cx="10.4" cy="10.4" r="7.4"/><path d="m16 16 5 5"/>',
  zoom:'<circle cx="10.4" cy="10.4" r="7.4"/><path d="m16 16 5 5M7 10.4h7M10.5 7v7"/>',
  print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/>',
  file:'<path d="M4 2h10l6 6v14H4ZM14 2v6h6M8 12h8M8 16h6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>'
}
export function icon(key) {
  return `<svg class="i i-${key}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`
}

// A single two-colour drawing for each service, in menu order.
const drawings = [
  '<path d="M28 40H8V5h29v16M14 13h16m-16 6h10m-10 6h7"/><path fill="var(--accent)" d="M27 35v10l6-4 6 4V35"/><circle cx="33" cy="30" r="9" fill="white"/><path d="m29 30 3 3 5-6"/>',
  '<path d="M4 34h40v6H4zM8 34v-4q0-14 11-17M40 34v-4q0-14-11-17M14 24v8m20-8v8"/><path fill="var(--accent)" d="m20 26-2-16h12l-2 16z"/>',
  '<path d="m4 13 18-9 18 9-18 9zM4 13v20l18 10 7-4m-7 4V22m18-9v9M13 9l18 9v5"/><circle fill="var(--accent)" cx="35" cy="32" r="10"/><path d="m30 32 4 4 6-8"/>',
  '<path fill="var(--accent)" d="M11 9h28l-3 25-13 9-13-9L7 13Z"/><path d="M14 16h18v9H14z" fill="white"/><path d="m18 30 5 4 5-4M38 6l2-3m2 7 4-1M6 33l-3 4"/>',
  '<path d="M9 41V6h30v17M15 14h17m-17 7h9m-9 7h5M9 41h14"/><path fill="var(--accent)" d="M34 22q3 3 10 4 0 13-10 18-10-5-10-18 7-1 10-4Z"/><path d="m30 32 3 3 6-7"/>',
  '<circle cx="17" cy="14" r="8"/><path d="M3 40v-3a14 14 0 0 1 22-12m3-18a8 8 0 0 1 3 14"/><circle fill="var(--accent)" cx="31" cy="32" r="9"/><path d="m37 39 6 6"/>',
  '<circle cx="23" cy="23" r="19"/><ellipse cx="23" cy="23" rx="9" ry="19"/><path d="M5 18h36M5 28h20"/><path fill="var(--accent)" d="M29 25h15v19H29z"/><path d="m33 35 3 3 5-7"/>',
  '<path d="m24 4 17 7q0 25-17 33Q7 36 7 11Z"/><path fill="var(--accent)" d="M20 13h8v6h6v8h-6v6h-8v-6h-6v-8h6Z"/>',
  '<path d="M4 43h40M8 43V18h11v25M19 43V6h16v37m-10-29h4m-4 7h4m-4 7h4"/><path fill="var(--accent)" d="M35 23h8v20h-8z"/>',
  '<path d="M16 5h16m-12 0v14L7 40q0 3 3 3h28q3 0 3-3L28 19V5"/><path fill="var(--accent)" d="M14 29h20l7 11q0 3-3 3H10q-3 0-3-3Z"/><path d="M20 36h1m6-3h1"/>',
  '<path d="M11 40 8 5h30v23M14 13h16m-15 7h12m-12 7h5"/><circle cx="32" cy="34" r="11" fill="var(--accent)"/><path d="m27 34 4 4 6-8"/>',
  '<path d="M4 42V21l13-8v8l12-8v8h13v21zM10 30h4m6 0h4M10 36h4m6 0h4"/><path fill="var(--accent)" d="m32 21 2-17h6l1 17zm0 10h6v11h-6Z"/>',
  '<path d="M6 42V5h25v15M12 13h12m-12 7h9M6 42h16"/><path fill="var(--accent)" d="m17 32 15-14 12 12-15 15z"/><path d="m27 24 4 4m-9 1 4 4m-5 4 3 3"/>',
  '<path d="M20 11a13 13 0 1 0 0 26M43 11a13 13 0 1 0 0 26"/><path stroke="var(--accent)" stroke-width="5" d="M30 24h11"/>',
  '<path d="M5 8h37v23H5zM5 14h37M12 14v17m8-17v17m8-17v17m8-17v17"/><path fill="var(--accent)" d="M3 31h42l-5 8H8Z"/><path d="M4 43h40"/>',
  '<path fill="var(--accent)" d="M9 16h30l-3 27H12Z"/><path d="M5 10h38M18 10V5h12v5m-6 14v11m-6-11v11m12-11v11"/>',
  '<path d="M17 14V7h14v7M4 14h40v28H4ZM4 22l16 5m24-5-16 5"/><path fill="var(--accent)" d="M20 24h8v8h-8Z"/>',
  '<path d="M7 6h25v35H7zM12 12h15v10H12zM13 29h2m7 0h3m-12 6h2m7 0h3M32 34q9 10 9-3V13"/><path fill="var(--accent)" d="M38 10h6v12h-6Z"/>'
]
export function drawing(i){
  return `<svg class="drawing" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[i]}</svg>`
}
