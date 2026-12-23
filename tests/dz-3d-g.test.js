import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DZ_3D_GAMES, DZ_3D_CATEGORIES, DZ_3D_FEATURED_IDS } from '../src/lib/dz-3d-games.js';

assert.ok(DZ_3D_GAMES.length >= 20, 'the browser game library should start with a meaningful curated catalogue');
assert.equal(new Set(DZ_3D_GAMES.map((game) => game.id)).size, DZ_3D_GAMES.length, 'game IDs must be unique');
assert.ok(DZ_3D_GAMES.every((game) => /^https:\/\//.test(game.url)), 'every game must have a secure direct browser URL');
assert.ok(DZ_3D_GAMES.every((game) => game.title && game.description && game.gradient), 'every game needs complete display metadata');
assert.ok(DZ_3D_GAMES.some((game) => game.id === 'ghostrun-arcade' && game.url.startsWith('https://kdcyberdude.github.io/ghostrun-arcade/')), 'GhostRun Arcade must be included');
assert.ok(DZ_3D_GAMES.some((game) => game.id === 'nfs-most-wanted-online' && game.category === 'racing' && game.url === 'https://web.nfsmwo.com/'), 'Need for Speed Most Wanted Online must retain its official launch URL');
assert.ok(DZ_3D_GAMES.filter((game) => game.source === 'Quenq').length >= 5, 'Quenq browser games should be included');
assert.ok(DZ_3D_GAMES.filter((game) => game.source === 'Quenq').every((game) => /^https:\/\//.test(game.url)), 'Quenq games should use secure official source URLs');
assert.ok(DZ_3D_GAMES.some((game) => game.id === 'quenq-arcade-library' && game.url === 'https://quenq.com/arcade/' && !game.embedUrl), 'the Quenq Arcade directory should remain available through its official page until its player frame is verified');
assert.ok(['quenq-minecraft','quenq-dr-driving','quenq-hill-climb','quenq-diamond-rush','quenq-angry-birds'].every((id) => DZ_3D_GAMES.some((game) => game.id === id)), 'all additional playable Quenq apps must be listed');
assert.ok(['quenq-san-andreas','quenq-vice-city','quenq-gta-3'].every((id) => DZ_3D_FEATURED_IDS.includes(id)), 'the complete GTA trilogy should be prioritized in featured games');
assert.ok(DZ_3D_GAMES.every((game) => !game.embedUrl), 'all games must launch from their original source pages, without internal iframe playback');

assert.ok(['quenq-project-igi','quenq-zuma','quenq-diamond-rush','quenq-arcade-library'].every((id) => !DZ_3D_GAMES.find((game) => game.id === id)?.embedUrl), 'unverified Quenq player URLs must not be guessed or embedded');
assert.ok(DZ_3D_GAMES.some((game) => game.id === 'quenq-gta-v-external' && !game.embedUrl && /غير رسمي/.test(game.description)), 'GTA V external listing must be clearly marked as unofficial and not embedded');
assert.ok(DZ_3D_GAMES.some((game) => game.aiBuilt && game.aiLabel), 'the catalogue should identify AI-created games');
const requestedBrowserGames = [
  ['krunker-io', 'https://krunker.io/'],
  ['shell-shockers', 'https://shellshock.io/'],
  ['deadshot-io', 'https://deadshot.io/'],
  ['war-brokers', 'https://warbrokers.io/'],
  ['flyff-universe', 'https://universe.flyff.com/'],
  ['zombs-royale', 'https://zombsroyale.io/'],
  ['diep-io', 'https://diep.io/'],
  ['agar-io', 'https://agar.io/'],
  ['slow-roads', 'https://slowroads.io/'],
  ['drift-hunters', 'https://drifthunters.io/'],
  ['forge-of-empires', 'https://www.forgeofempires.com/'],
  ['catan-universe', 'https://catanuniverse.com/en/game/'],
  ['fortnite-xbox-cloud', 'https://www.xbox.com/play/games/fortnite/BT5P2X999VH2'],
];
for (const [id, url] of requestedBrowserGames) {
  assert.ok(DZ_3D_GAMES.some((game) => game.id === id && game.url === url), `requested browser game ${id} must be listed with its direct URL`);
}
assert.ok(['rpg', 'survival', 'strategy', 'cloud'].every((id) => DZ_3D_CATEGORIES.some((category) => category.id === id)), 'RPG, survival, strategy, and cloud categories must exist');
assert.ok(!DZ_3D_GAMES.some((game) => game.id === 'old-school-runescape'), 'do not list the discontinued legacy Java browser client as a modern browser game');
assert.ok(DZ_3D_CATEGORIES.some((category) => category.id === 'racing') && DZ_3D_CATEGORIES.some((category) => category.id === 'horror'), 'expected game categories should exist');

const page = fs.readFileSync(new URL('../src/pages/DZ3DG.tsx', import.meta.url), 'utf8');
const styles = fs.readFileSync(new URL('../src/styles/dz-3d-g.css', import.meta.url), 'utf8');
const appStyles = fs.readFileSync(new URL('../src/App.css', import.meta.url), 'utf8');
const routes = fs.readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
const home = fs.readFileSync(new URL('../src/pages/DZHome.tsx', import.meta.url), 'utf8');
const quickNav = fs.readFileSync(new URL('../src/components/QuickNav.tsx', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const certificatePage = fs.readFileSync(new URL('../src/pages/DZCertificate.tsx', import.meta.url), 'utf8');
const certificate = fs.readFileSync(new URL('../public/dz-agent-certificate.html', import.meta.url), 'utf8');
assert.match(certificate, /id="tab-replit"/, 'certificate page should provide a Replit assessment tab');
assert.match(certificate, /id="tab-openai"/, 'certificate page should provide a ChatGPT assessment tab');
assert.match(certificate, /id="panel-replit"/, 'Replit assessment panel should exist');
assert.match(certificate, /id="panel-openai"/, 'ChatGPT assessment panel should exist');
assert.match(certificate, /id="tab-openai" href="#panel-openai"/, 'OpenAI tab should retain a native fragment link when embedded JavaScript is unavailable');
assert.match(certificate, /<div class="certificate-panel" id="panel-replit"[\s\S]*?<\/div>\s*<\/div>\s*<div class="certificate-panel" id="panel-openai"/, 'Replit and OpenAI panels must be sibling panels so hiding Replit cannot hide OpenAI');
assert.match(certificate, /function switchCertificate\(name\)[\s\S]*?panel-openai[\s\S]*?hidden=replit/, 'tab switching should explicitly reveal the selected OpenAI panel');
assert.match(certificate, /id="certificateBackTop"/, 'certificate should use the standard floating back-to-top control');
assert.match(certificate, /window\.scrollTo\(\{ top: 0, behavior: 'smooth' \}\)/, 'floating arrow should smoothly scroll the certificate to the top');
assert.match(certificate, /id="qnavCertFab"/, 'standalone certificate should expose the site quick-navigation floating button');
assert.match(certificate, /id="qnavCertDrawer"/, 'standalone certificate should include the quick-navigation drawer');
assert.match(certificate, /window\.self !== window\.top/, 'embedded certificate should defer to the shared app-shell QuickNav to avoid duplicate floating buttons');
assert.match(certificate, /dz-qnav-fab-position/, 'certificate quick-navigation position should share the site preference key');
assert.match(certificate, /pointermove/, 'certificate quick-navigation button should support touch and pointer dragging');
assert.match(certificate, /dzagent\.app\/dz-3d-g/, 'certificate quick navigation should include DZ 3D G');
assert.match(certificate, /OpenAI assessment — unmistakable premium redesign/, 'OpenAI certificate should include its dedicated premium redesign layer');
assert.match(certificate, /#panel-openai \.oa-hero h1/, 'OpenAI hero typography must be explicitly restyled within its panel');
assert.match(certificate, /#panel-openai \.oa-card:hover/, 'OpenAI assessment cards should receive the premium interaction treatment');
assert.match(certificate, /#qnavCertRoot\[hidden\] \{ display:none !important; \}/, 'standalone quick navigation must remain hidden when embedded in the app shell');
assert.match(certificate, /window\.self !== window\.top/, 'embedded certificate should defer to the app-shell quick navigation');
assert.match(certificate, /DZAG-CHATGPT-2026-1222/, 'ChatGPT assessment should carry a visible reference number');
assert.match(certificate, /ChatGPT · GPT-6/, 'the assessment issuer must be clearly identified as ChatGPT');
assert.match(certificate, /بعد مراجعة بنية DZ AGENT ووظائفه ومسارات استخدامه أثناء التطوير/, 'ChatGPT assessment should include the approved direct project review');
assert.match(certificate, /لا تمثل شهادة رسمية صادرة عن Replit/, 'the Replit review must not imply official Replit certification');
assert.match(certificate, /@media\s*\(max-width:\s*600px\)/, 'certificate must include mobile layout rules');
assert.match(certificate, /@media\s*\(min-width:\s*601px\)\s*and\s*\(max-width:\s*860px\)/, 'certificate must include tablet layout rules');
assert.match(certificate, /@media\s+print/, 'certificate must include print layout rules');
assert.doesNotMatch(certificate, /RSA-4096|SHA256:\s*[a-f0-9]{16,}/i, 'certificate must not display fabricated cryptographic signatures');
assert.doesNotMatch(certificate, /dz-gpt\.vercel\.app/, 'certificate navigation must use the current production hostname');

assert.doesNotMatch(page, /<iframe|embeddedGame|onPlayEmbedded|embedUrl/, 'games must launch externally without an in-page player');
assert.match(page, /target="_blank"/, 'games should retain direct launch links');
assert.match(page, /DZ_3D_CATEGORIES/, 'page should render data-driven categories');
assert.match(page, /dz3dg-carousel-viewport/, 'featured games should use a dedicated swipeable carousel');
assert.match(appStyles, /body:has\(\.dz3dg-root\)[\s\S]*?overflow-y:\s*auto/, 'DZ 3D G must opt out of the global body overflow lock so the page can scroll vertically');
assert.match(appStyles, /body:has\(\.dz3dg-root\)[\s\S]*?-webkit-overflow-scrolling:\s*touch/, 'DZ 3D G page scrolling should retain native touch momentum');
assert.match(styles, /-webkit-overflow-scrolling:touch/, 'horizontal sections should support native momentum scrolling on touch devices');
assert.match(styles, /touch-action:pan-x pan-y/, 'touch scrolling should preserve both horizontal carousel and vertical page gestures');
assert.match(page, /setInterval\(\(\) =>/, 'featured carousel should advance automatically');
assert.match(page, /setActiveSlide\(\(value\) => \(value \+ 1\)/, 'featured carousel should have manual next navigation');
assert.match(page, /aria-label=\"أفضل الألعاب\"/, 'featured carousel should be accessible');

assert.match(routes, /path="\/dz-3d-g"/, 'the new page route should be registered');
assert.match(home, /DZ 3D G/, 'the home page should expose the new section');
assert.ok(home.indexOf("id: 'le3ba'") < home.indexOf("id: 'dz-3d-g'"), 'DZ 3D G should appear immediately after DZ LE3BA');
assert.ok(quickNav.indexOf("path: '/le3ba'") < quickNav.indexOf("path: '/dz-3d-g'"), 'floating navigation should place DZ 3D G immediately after DZ LE3BA');
assert.match(quickNav, /path: '\/dz-3d-g'[\s\S]*?label: 'DZ 3D G'[\s\S]*?<Box size=\{18\}/, 'floating navigation should show a dedicated DZ 3D G icon');
assert.match(routes, /path="\/certificate"[\s\S]*?<DZCertificate \/>/, 'certificate should have an in-app route');
assert.match(certificatePage, /import certificateHtml from ['"]\.\.\/\.\.\/public\/dz-agent-certificate\.html\?raw['"]/, 'certificate HTML should be bundled into the page so it cannot be lost behind SPA fallback');
assert.match(certificatePage, /srcDoc=\{certificateHtml\}/, 'certificate should render from bundled HTML without a separate static-file request');
assert.match(certificatePage, /height: '100dvh'/, 'certificate frame should use the full viewport without a duplicate header');
assert.doesNotMatch(certificatePage, /navigate\(-1\)|ArrowRight|aria-label="العودة"/, 'certificate route should not render a second back button above the in-page scroll-to-top arrow');
assert.match(m.result.content, /<QuickNav \/>/, 'certificate route should use the single shared app-shell floating quick-navigation control');
assert.match(app, /navigate\('\/certificate'\)/, 'header certificate badge should navigate in-app without opening a new tab');
console.log('DZ 3D G browser game library tests passed');
