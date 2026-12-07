import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component = readFileSync(new URL('../src/components/BookAccessPanel.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/book-pdf-viewer.css', import.meta.url), 'utf8')

assert.match(component, /اسحب لليسار.*التالي/, 'The first-use hint must explain that the next page is to the left')
assert.match(component, /اسحب لليمين.*السابق/, 'The first-use hint must explain that the previous page is to the right')
assert.match(component, /pinchStartRef/, 'The reader must track a two-finger pinch gesture')
assert.match(component, /setZoom\(Math\.round\(nextZoom \* 100\) \/ 100\)/, 'Pinch gestures must update the PDF page zoom')
assert.match(component, /zoom > 1\.02/, 'An enlarged page must pan instead of turning pages')
assert.match(component, /fitScale \* zoom/, 'Zoom must be applied to the rendered PDF page, not the reader shell')
assert.match(styles, /touch-action:pan-y/, 'The reader must retain vertical scrolling while handling pinch itself')
assert.match(styles, /max-width:none/, 'The PDF canvas must be allowed to grow beyond the viewport when zoomed')
assert.match(styles, /touch-action:pan-y/, 'Pinch gestures must be captured by the PDF canvas')

console.log('PDF reader touch guidance and page zoom tests passed')
