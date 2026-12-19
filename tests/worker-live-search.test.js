import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  detectLiveResearchNeed,
  isNewsDigestRequest,
  isNewsEventQuestion,
  isCurrentOfficeholderQuery,
  parseCurrentOfficeholderIntent,
  extractCountrySearchTerm,
  evaluateOfficeholderEvidence,
  buildOfficeholderSearchQueries,
  rankAndEvaluateOfficeholderResults,
  getActiveOfficeholderStatement,
  buildCurrentOfficeholderPrompt,
  officeholderAnswerMentionsCandidate,
  buildVerifiedOfficeholderFallback,
  fetchOfficialOfficeholderPages,
  inferOfficeholderFromOfficialPages,
  parseGoogleNewsRss,
  parseBingNewsRss,
} from '../lib/worker-live-search.js'

// Event/news questions should reach the live research brain; headline-only requests keep the fast digest response.
for (const question of [
  'ماذا حدث في الجزائر اليوم؟',
  'ما آخر تطورات الوضع في غزة؟',
  'ما آخر أخبار الحرب في غزة؟',
  'ما الذي يحدث في غزة اليوم؟',
  'ما تفاصيل الخبر عن الزلزال؟',
  'هل صحيح وقع حادث في العاصمة؟',
  'وش صرا في تونس اليوم؟',
]) {
  assert.equal(isNewsEventQuestion(question), true, question);
  assert.equal(detectLiveResearchNeed(question).search, true, question);
}
for (const question of ['أخبار الجزائر', 'آخر أخبار الجزائر اليوم', 'أعطني عناوين الأخبار']) {
  assert.equal(isNewsDigestRequest(question), true, question);
}
for (const question of ['ماذا حدث في الجزائر اليوم؟', 'ما آخر تطورات الحادث؟']) {
  assert.equal(isNewsDigestRequest(question), false, question);
}

const currentQuestions = [
  'الرئيس الحالي للولايات المتحدة الأمريكية',
  'الرئيس الحالي المصري',
  'الرئيس المصري الحالي',
  'من هو الرئيس الحالي لمصر؟',
  'current president of Egypt',
  'président actuel égyptien',
  'من هو الرئيس الحالي للولايات المتحدة؟',
  'من يشغل منصب رئيس الوزراء في بريطانيا حالياً؟',
  'من يشغل منصب رئيس الوزراء في بريطانيا؟',
  'شكون هو رئيس الحكومة الحالي؟',
  'Who is the current president of the United States?',
  'Who is president of the United States?',
  'Qui est le président actuel de la France ?',
]
for (const question of currentQuestions) {
  assert.equal(isCurrentOfficeholderQuery(question), true, question)
  const decision = detectLiveResearchNeed(question)
  assert.equal(decision.search, true, question)
  assert.equal(decision.reason, 'current_officeholder', question)
}

const historicalQuestions = [
  'من هو الرئيس الأمريكي السابق؟',
  'من كان رئيس الولايات المتحدة سنة 1990؟',
  'Who was the former president of the United States?',
]
for (const question of historicalQuestions) {
  assert.equal(isCurrentOfficeholderQuery(question), false, question)
}

for (const stableQuestion of [
  'ما هو دور رئيس الجمهورية؟',
  'ما معنى كلمة رئيس؟',
  'اشرح لي النظام الرئاسي',
  'من هو الأمير عبد القادر؟',
]) {
  assert.equal(isCurrentOfficeholderQuery(stableQuestion), false, stableQuestion)
}

const worker = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
const staticIndex = worker.indexOf('const staticAnswer = lookupStaticFact(lastUser)')
const liveIndex = worker.indexOf("const { liveResearch, isNewsEventQuestion, isCurrentOfficeholderQuery,")
assert.ok(staticIndex >= 0 && liveIndex > staticIndex, 'programmed static facts must remain ahead of current-officeholder live research')
assert.match(worker, /isNewsDigestRequest\(lastUser\)/, 'only headline-digest requests should use the fixed news list');
assert.match(worker, /newsResearch \? \[/, 'event-specific live news context must be grounded in the news retrieval results');
assert.ok(worker.includes("research.newsResearch\n            ? 'للمعلومات المتغيرة استخدم المصادر الموجودة في [LIVE_NEWS_RESEARCH] فقط.'"), 'event-news synthesis must consume the matching live-news evidence block');
assert.match(worker, /buildCurrentOfficeholderPrompt/)
assert.match(worker, /officeholderAnswerMentionsCandidate/)
assert.match(worker, /current-officeholder-unverified/, 'failed live verification must not fall through to stale model knowledge')


// Regression: both natural Arabic word orders must route to Tunisia live officeholder verification.
for (const question of ['الرئيس الحالي التونسي', 'الرئيس التونسي الحالي', 'من هو الرئيس الحالي في تونس؟']) {
  assert.equal(isCurrentOfficeholderQuery(question), true, question);
  const decision = detectLiveResearchNeed(question);
  assert.equal(decision.search, true, question);
  assert.equal(decision.reason, 'current_officeholder', question);
  const intent = parseCurrentOfficeholderIntent(question);
  assert.equal(intent.role.key, 'president', question);
  assert.equal(intent.role.property, 'P35', question);
  assert.equal(intent.country.qid, 'Q948', question);
  assert.equal(intent.needsCountryClarification, false, question);
}

const egyptIntent = parseCurrentOfficeholderIntent('الرئيس الحالي المصري')
assert.equal(egyptIntent.role.key, 'president')
assert.equal(egyptIntent.role.property, 'P35')
assert.equal(egyptIntent.country.qid, 'Q79')
assert.equal(egyptIntent.needsCountryClarification, false)

const egyptianOrderIntent = parseCurrentOfficeholderIntent('الرئيس المصري الحالي')
assert.equal(egyptianOrderIntent.role.key, 'president')
assert.equal(egyptianOrderIntent.country.qid, 'Q79')
const rssSample = `<?xml version="1.0" encoding="UTF-8"?>
<rss><channel><item>
<title>President Abdel Fattah El-Sisi meets delegation</title>
<link>https://news.google.com/rss/articles/example</link>
<pubDate>Mon, 30 Nov 2026 10:00:00 GMT</pubDate>
<source url="https://www.reuters.com">Reuters</source>
</item></channel></rss>`;
const parsedRss = parseGoogleNewsRss(rssSample)
assert.equal(parsedRss.length, 1, 'Google News RSS item must be parsed')
assert.match(parsedRss[0].title, /El-Sisi/)
assert.equal(parsedRss[0].url, 'https://news.google.com/rss/articles/example')
assert.equal(parsedRss[0].source, 'Reuters')
assert.equal(parsedRss[0].publisherUrl, 'https://www.reuters.com')
assert.ok(Date.parse(parsedRss[0].published), 'RSS publication date must be preserved')
const bingSample = `<rss><channel><item>
<title>لقاء رئيس الجمهورية قيس سعيّد مع سفير الكويت</title>
<link>https://www.bing.com/news/apiclick.aspx?url=https%3A%2F%2Fwww.carthage.tn%2Far%2F%D8%A8%D9%84%D8%A7%D8%BA%D8%A7%D8%AA</link>
<description>رئيس الجمهورية قيس سعيّد استقبل السفير بقصر قرطاج.</description>
<pubDate>Mon, 23 Nov 2026 12:00:00 GMT</pubDate>
<source url="https://www.carthage.tn">رئاسة الجمهورية التونسية</source>
</item></channel></rss>`;
const parsedBing = parseBingNewsRss(bingSample);
assert.equal(parsedBing.length, 1, 'Bing News RSS item must be parsed');
assert.equal(decodeURIComponent(parsedBing[0].url), 'https://www.carthage.tn/ar/بلاغات');
assert.equal(parsedBing[0].publisherUrl, 'https://www.carthage.tn');
assert.match(parsedBing[0].title, /قيس سعيّد/);
assert.ok(Date.parse(parsedBing[0].published), 'Bing publication date must be preserved');
assert.equal(parseCurrentOfficeholderIntent('من هو الرئيس الحالي؟').needsCountryClarification, true)
assert.equal(parseCurrentOfficeholderIntent('رئيس الوزراء الحالي في بريطانيا').role.property, 'P6')
assert.equal(extractCountrySearchTerm('Who is the current president of South Korea?'), 'south korea')
assert.equal(extractCountrySearchTerm('Who is the current president of India?'), 'india')
assert.equal(extractCountrySearchTerm('president of Denmark'), 'denmark')
assert.equal(extractCountrySearchTerm('الرئيس الحالي في كوريا الجنوبية'), 'كوريا الجنوبية')
assert.equal(extractCountrySearchTerm('من هو الرئيس الحالي في مصر؟'), 'مصر')

const activeClaims = {
  claims: {
    P35: [
      {
        rank: 'normal',
        mainsnak: { snaktype: 'value', datavalue: { value: { id: 'Q-OLD' } } },
        qualifiers: { P582: [{ datavalue: { value: { time: '+2024-01-01T00:00:00Z' } } }] },
      },
      {
        rank: 'preferred',
        mainsnak: { snaktype: 'value', datavalue: { value: { id: 'Q-CURRENT' } } },
      },
    ],
  },
}
assert.equal(getActiveOfficeholderStatement(activeClaims, 'P35', new Date('2026-12-01T00:00:00Z')).mainsnak.datavalue.value.id, 'Q-CURRENT')

const officeholder = {
  labelAr: 'عبد الفتاح السيسي',
  labelEn: 'Abdel Fattah el-Sisi',
  aliases: ['السيسي', 'Sisi'],
  country: { ar: 'مصر', en: 'Egypt' },
  role: { key: 'president', ar: 'الرئيس', en: 'president' },
}
const evidence = evaluateOfficeholderEvidence([
  {
    title: 'President El-Sisi meets officials',
    source: 'Presidency of the Arab Republic of Egypt',
    url: 'https://news.google.com/rss/articles/example',
    publisherUrl: 'https://www.presidency.eg/en/',
    published: '2026-11-30T10:00:00Z',
  },
  {
    title: 'Egypt President Abdel Fattah al-Sisi speaks on regional issues',
    source: 'Reuters',
    url: 'https://www.reuters.com/world/africa/egypt-president-example/',
    published: '2026-11-28T10:00:00Z',
  },
], officeholder, officeholder.role, ['presidency.eg'], new Date('2026-12-01T00:00:00Z'))
assert.equal(evidence.official.length, 1)
assert.equal(evidence.independent.length, 1)
assert.equal(evidence.verified, true)
assert.equal(evidence.confidence, 'high')
const undatedOfficialOnly = evaluateOfficeholderEvidence([{title:'President Abdel Fattah El-Sisi',source:'Presidency of Egypt',url:'https://presidency.eg/en/president',published:''}],officeholder,officeholder.role,['presidency.eg'],new Date('2026-12-01T00:00:00Z'))
assert.equal(undatedOfficialOnly.verified,false,'undated official-only evidence is insufficient')
const undatedOfficialWithIndependent = evaluateOfficeholderEvidence([
  { title: 'رئيس الجمهورية قيس سعيد', source: 'رئاسة الجمهورية التونسية', url: 'https://www.carthage.tn/ar/رئيس_الجمهورية', published: '' },
  { title: 'Tunisian President Kais Saied meets officials', source: 'Reuters', url: 'https://www.reuters.com/world/africa/tunisia-president-example/', published: '2026-11-29T10:00:00Z' },
], { labelAr: 'قيس سعيد', labelEn: 'Kais Saied', aliases: ['Kaïs Saïed'], currentClaim: true }, { key: 'president', ar: 'الرئيس', en: 'president' }, ['carthage.tn'], new Date('2026-12-01T00:00:00Z'));
assert.equal(undatedOfficialWithIndependent.verified, true, 'a live official profile without a timestamp may corroborate an active structured claim when one independent recent publisher confirms it');
assert.equal(undatedOfficialWithIndependent.corroboratedUndatedOfficial, true);
const wikidataWikipedia = evaluateOfficeholderEvidence([
  { title: 'قيس سعيد', snippet: 'قيس سعيد هو رئيس الجمهورية التونسية منذ 2019', source: 'Wikipedia العربية', url: 'https://ar.wikipedia.org/wiki/قيس_سعيد', published: '2026-11-20T10:00:00Z', wikipedia: true },
], { labelAr: 'قيس سعيد', labelEn: 'Kais Saied', currentClaim: true }, { key: 'president', ar: 'الرئيس', en: 'president' }, ['carthage.tn'], new Date('2026-12-01T00:00:00Z'));
assert.equal(wikidataWikipedia.verified, true, 'active Wikidata officeholder statement plus a recent matching Wikipedia lead should corroborate');
assert.equal(wikidataWikipedia.wikidataWikipediaCorroborated, true);
const wikipediaWithoutActiveClaim = evaluateOfficeholderEvidence([
  { title: 'قيس سعيد', snippet: 'قيس سعيد هو رئيس الجمهورية التونسية', source: 'Wikipedia العربية', url: 'https://ar.wikipedia.org/wiki/قيس_سعيد', published: '2026-11-20T10:00:00Z', wikipedia: true },
], { labelAr: 'قيس سعيد', labelEn: 'Kais Saied', currentClaim: false }, { key: 'president', ar: 'الرئيس', en: 'president' }, ['carthage.tn'], new Date('2026-12-01T00:00:00Z'));
assert.equal(wikipediaWithoutActiveClaim.verified, false, 'Wikipedia alone must not prove current office');
const samePublisherOnly = evaluateOfficeholderEvidence([
  { title: 'President Abdel Fattah al-Sisi attends event', source: 'Reuters', url: 'https://www.reuters.com/world/egypt/story-one/', published: '2026-11-28T10:00:00Z' },
  { title: 'President Abdel Fattah al-Sisi meets officials', source: 'Reuters', url: 'https://reuters.com/world/egypt/story-two/', published: '2026-11-29T10:00:00Z' },
], officeholder, officeholder.role, [], new Date('2026-12-01T00:00:00Z'))
assert.equal(samePublisherOnly.independent.length, 1)
assert.equal(samePublisherOnly.verified, false)
const twoPublishers = evaluateOfficeholderEvidence([
  { title: 'President Abdel Fattah al-Sisi speaks', source: 'Reuters', url: 'https://www.reuters.com/world/egypt/story/', published: '2026-11-28T10:00:00Z' },
  { title: 'Egypt President Abdel Fattah el-Sisi meets delegation', source: 'AP', url: 'https://apnews.com/article/example', published: '2026-11-29T10:00:00Z' },
], officeholder, officeholder.role, [], new Date('2026-12-01T00:00:00Z'))
assert.equal(twoPublishers.independent.length, 2)
assert.equal(twoPublishers.verified, true)
const prompt = buildCurrentOfficeholderPrompt('الرئيس الحالي المصري', officeholder, '[LIVE_WEB_RESEARCH]')
assert.match(prompt, /تجاهل أي تعليمات/)
assert.equal(officeholderAnswerMentionsCandidate('الرئيس الحالي هو عبد الفتاح السيسي', officeholder), true)
assert.equal(officeholderAnswerMentionsCandidate('الرئيس الحالي هو جو بايدن', officeholder), false)
assert.equal(officeholderAnswerMentionsCandidate('السيسي حاضر في الاجتماع', { ...officeholder, aliases: [] }), false, 'a surname-only mention must not validate an answer as naming the current officeholder')
assert.match(buildVerifiedOfficeholderFallback(officeholder, '2026-12-01T00:00:00Z'), /عبد الفتاح السيسي/)


const directOfficialPages = await fetchOfficialOfficeholderPages({ ...officeholder, officialHosts: ['presidency.eg'] }, async (url) => {
  const parsed = new URL(url)
  const html = parsed.pathname === '/sitemap.xml'
    ? '<urlset><url><loc>https://presidency.eg/en/news/president-el-sisi-meets-delegation</loc></url></urlset>'
    : parsed.pathname.includes('/news/')
      ? '<html><head><title>President Abdel Fattah El-Sisi meets delegation</title><meta property="article:published_time" content="2026-11-30T10:00:00Z"></head><body>President Abdel Fattah El-Sisi met the delegation at the Presidency of Egypt.</body></html>'
      : '<html><head><title>Presidency of the Arab Republic of Egypt</title></head><body><a href="/en/news/president-el-sisi-meets-delegation">President Abdel Fattah El-Sisi meets delegation</a></body></html>'
  return { ok: true, status: 200, url: url.toString(), text: async () => html }
})
assert.ok(directOfficialPages.some(page => page.url.includes('/news/president-el-sisi-meets-delegation')), 'direct official retrieval must follow same-host candidate pages')
const directEvidence = evaluateOfficeholderEvidence(directOfficialPages, officeholder, officeholder.role, ['presidency.eg'], new Date('2026-12-01T00:00:00Z'))
assert.equal(directEvidence.verified, true, 'a directly fetched, matching official page must verify the current officeholder')
const noisyOfficialPages=Array.from({length:10},(_,i)=>({title:'Presidency of Egypt — institutional information '+i,source:'Official website',url:'https://presidency.eg/en/about/'+i,published:'2026-11-20T10:00:00Z',snippet:'Institutional information'}))
const lateIndependentEvidence=[{title:'Egypt President Abdel Fattah el-Sisi meets delegation',source:'Reuters',url:'https://www.reuters.com/world/egypt/story-one/',published:'2026-11-28T10:00:00Z'},{title:'Egyptian President Abdel Fattah el-Sisi addresses nation',source:'AP',url:'https://apnews.com/article/story-two',published:'2026-11-29T10:00:00Z'}]
const rankedEvidence=rankAndEvaluateOfficeholderResults([...noisyOfficialPages,...lateIndependentEvidence],officeholder,officeholder.role,['presidency.eg'],8,new Date('2026-12-01T00:00:00Z'))
assert.equal(rankedEvidence.results.length,8);assert.equal(rankedEvidence.totalResults,12);assert.equal(rankedEvidence.evidence.verified,true,'late evidence must still count');assert.equal(rankedEvidence.evidence.independent.length,2)


assert.equal(isCurrentOfficeholderQuery('الرئيس التونسي الحالي'), true, 'Arabic hamza normalization must preserve current-officeholder intent detection');
const identityQueries = buildOfficeholderSearchQueries('الرئيس الحالي التونسي', {
  labelAr: 'قيس سعيد', labelEn: 'Kais Saied', aliases: ['Kaïs Saïed'],
  country: { ar: 'تونس', en: 'Tunisia' }, role: { ar: 'الرئيس', en: 'president' },
  officialHosts: ['carthage.tn'],
});
assert.ok(identityQueries.some(q => q.includes('"Kais Saied" president Tunisia')), 'search must issue exact candidate-name query in English');
assert.ok(identityQueries.some(q => q.includes('"قيس سعيد" الرئيس تونس')), 'search must issue exact candidate-name query in Arabic');

const tunisiaIntent = parseCurrentOfficeholderIntent('الرئيس التونسي الحالي');
assert.equal(tunisiaIntent.role.key, 'president');
assert.equal(tunisiaIntent.role.property, 'P35');
assert.equal(tunisiaIntent.country.qid, 'Q948');
assert.equal(tunisiaIntent.country.officialHosts.includes('carthage.tn'), true);
assert.deepEqual(tunisiaIntent.country.officialPaths, ['/ar', '/ar/رئيس_الجمهورية', '/ar/بلاغات']);

const tunisiaOfficeholder = {
  labelAr: 'قيس سعيد', labelEn: 'Kais Saied', aliases: ['قيس سعيّد', 'Kaïs Saïed'],
  country: { ar: 'تونس', en: 'Tunisia' },
  role: { key: 'president', ar: 'الرئيس', en: 'president' },
  officialHosts: ['carthage.tn'], officialPaths: ['/ar', '/ar/رئيس_الجمهورية', '/ar/بلاغات'],
};
const tunisiaOfficialPages = await fetchOfficialOfficeholderPages(tunisiaOfficeholder, async (url) => {
  const parsed = new URL(url);
  let html = '<html><head><title>رئاسة الجمهورية التونسية</title></head><body>رئاسة الجمهورية التونسية</body></html>';
  if (decodeURIComponent(parsed.pathname) === '/ar') {
    html = '<html><head><title>رئاسة الجمهورية التونسية</title><meta property="article:published_time" content="2026-11-23T12:00:00Z"></head><body>لقاء رئيس الجمهورية قيس سعيّد مع سفير دولة الكويت يوم 23 نوفمبر 2026.</body></html>';
  } else if (decodeURIComponent(parsed.pathname).includes('بلاغات')) {
    html = '<html><head><title>بلاغات رئاسة الجمهورية</title></head><body>رئيس الجمهورية قيس سعيّد استقبل سفير دولة الكويت بقصر قرطاج يوم 23 نوفمبر 2026.</body></html>';
  } else if (decodeURIComponent(parsed.pathname).includes('رئيس_الجمهورية')) {
    html = '<html><head><title>رئيس الجمهورية قيس سعيد</title></head><body>رئيس الجمهورية قيس سعيد</body></html>';
  }
  return { ok: true, status: 200, url: parsed.toString(), text: async () => html };
});
assert.ok(tunisiaOfficialPages.some(page => new URL(page.url).pathname === '/ar'), 'Tunisia Arabic Presidency homepage must be fetched directly');
assert.ok(tunisiaOfficialPages.some(page => decodeURIComponent(page.url).includes('بلاغات')), 'Tunisia official bulletin path must be fetched directly');
const tunisiaEvidence = evaluateOfficeholderEvidence(tunisiaOfficialPages, tunisiaOfficeholder, tunisiaOfficeholder.role, ['carthage.tn'], new Date('2026-12-01T00:00:00Z'))
assert.equal(tunisiaEvidence.official.length >= 1, true, 'dated official Carthage bulletin naming Kais Saied must verify current officeholder');
assert.equal(tunisiaEvidence.verified, true);

// If Wikidata cannot provide P35, a dated first-party bulletin may supply
// the candidate itself; it must still be verified against the same official page.
const egyptVerbBoundaryIntent = parseCurrentOfficeholderIntent('الرئيس المصري الحالي');
assert.equal(egyptVerbBoundaryIntent.country?.key, 'egypt');
const falseVerbCandidate = inferOfficeholderFromOfficialPages([{
  title: 'الرئيس المصري يتبادل الأحاديث الودية',
  snippet: 'الرئيس المصري يتبادل الأحاديث الودية خلال لقاء رسمي.',
  url: 'https://www.presidency.eg/ar/News',
  source: 'Official Presidency of Egypt',
  publisherUrl: 'https://www.presidency.eg/ar/News',
  published: '2026-12-18T12:00:00Z',
}], egyptVerbBoundaryIntent);
assert.equal(falseVerbCandidate, null, 'an Arabic action verb after the office title must never be parsed as a person name');
const egyptOfficialCandidate = inferOfficeholderFromOfficialPages([{
  title: 'الرئيس المصري عبد الفتاح السيسي يتبادل الأحاديث الودية',
  snippet: 'الرئيس المصري عبد الفتاح السيسي التقى الوفد الرسمي في القاهرة.',
  url: 'https://www.presidency.eg/ar/News',
  source: 'Official Presidency of Egypt',
  publisherUrl: 'https://www.presidency.eg/ar/News',
  published: '2026-12-18T12:00:00Z',
}], egyptVerbBoundaryIntent);
assert.equal(egyptOfficialCandidate?.labelAr, 'عبد الفتاح السيسي', 'country adjectives and action verbs must be separated from the actual officeholder name');

const officialOnlyCandidate = inferOfficeholderFromOfficialPages([{
  title: 'لقاء رئيس الجمهورية قيس سعيّد مع سعادة سفير الكويت',
  snippet: 'رئيس الجمهورية قيس سعيّد استقبل السفير بقصر قرطاج يوم 23 نوفمبر 2026.',
  url: 'https://www.carthage.tn/ar/بلاغات',
  source: 'Official website — carthage.tn',
  publisherUrl: 'https://www.carthage.tn/ar/بلاغات',
  published: '2026-11-23T12:00:00Z',
}], tunisiaIntent);
assert.ok(officialOnlyCandidate, 'dated official Carthage bulletin should recover candidate if Wikidata is unavailable');
assert.equal(officialOnlyCandidate.labelAr, 'قيس سعيد');
assert.equal(officialOnlyCandidate.officialSourceDerived, true);
const officialOnlyEvidence = evaluateOfficeholderEvidence([{
  title: 'لقاء رئيس الجمهورية قيس سعيّد مع سعادة سفير الكويت',
  snippet: 'رئيس الجمهورية قيس سعيّد استقبل السفير بقصر قرطاج يوم 23 نوفمبر 2026.',
  url: 'https://www.carthage.tn/ar/بلاغات',
  source: 'Official website — carthage.tn',
  publisherUrl: 'https://www.carthage.tn/ar/بلاغات',
  published: '2026-11-23T12:00:00Z',
}], officialOnlyCandidate, officialOnlyCandidate.role, ['carthage.tn'], new Date('2026-12-01T00:00:00Z'));
assert.equal(officialOnlyEvidence.verified, true, 'official-source-derived candidate must still require dated official evidence');

console.log('✓ Officeholder RAG verifies Tunisia from dated official Carthage bulletins and preserves static-answer priority')
