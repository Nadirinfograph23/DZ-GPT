import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component = readFileSync(new URL('../src/components/QuickNav.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/quick-nav.css', import.meta.url), 'utf8')

assert.match(component, /display-mode:\s*standalone/, 'installed PWA must use app navigation')
assert.match(component, /Capacitor\?\.isNativePlatform/, 'native Capacitor builds must use app navigation')
assert.match(component, /dzapp.*android/, 'Android preview mode must be available')
assert.match(component, /qnav-app-bar/, 'app mode must render persistent navigation')
assert.match(component, /qnav-app-services/, 'all-services list must be reachable without a floating button')
assert.match(component, /qnav-app-drawer/, 'service catalogue must use the app bottom-sheet layout')
assert.match(component, /className=\{\`qnav-fab/, 'website floating navigation must remain available outside app mode')
for (const route of ['/', '/dz-agent', '/dz-cinema', '/tools']) {
  assert.ok(component.includes(`path: '${route}'`), `missing primary app destination: ${route}`)
}
assert.match(styles, /\.qnav-app-bar[\s\S]*grid-template-columns:\s*repeat\(5/, 'app bar must expose five touch targets')
assert.match(styles, /\.qnav-app-drawer[\s\S]*bottom-sheet|\.qnav-app-drawer/, 'service catalogue must have app-specific styling')
assert.match(styles, /env\(safe-area-inset-bottom/, 'Android safe-area insets must be respected')

console.log('Android app navigation UX checks passed')
