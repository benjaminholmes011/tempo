// Board letters and numbers outside the board. Loaded after app.js and before engine-ui.js.

// Letters and numbers sit outside the board. The one-time step also moves them
// for anyone whose browser saved the older setting.
AP_DEFAULT.coordPosition = 'outside'
if (!localStorage.getItem('tempo.coords.outside.v1')) {
  store.appearance.coordPosition = 'outside'
  save()
  try { localStorage.setItem('tempo.coords.outside.v1', '1') } catch {}
}

// Add the same labels to the small diagrams on the opening cards.
const plainBanner = diagramBanner
diagramBanner = function (l) {
  const ranks = [...'87654321'], files = [...'abcdefgh']
  if (l.side !== 'w') { ranks.reverse(); files.reverse() }
  const labels = (name, list) => `<div class="${name}" aria-hidden="true">${list.map(t => `<span>${t}</span>`).join('')}</div>`
  return plainBanner(l)
    .replace('<div class="line-preview', `<div class="labeled-diagram">${labels('diagram-ranks', ranks)}<div class="line-preview`)
    .replace(/<\/div><\/div>$/, `</div>${labels('diagram-files', files)}</div></div>`)
}
