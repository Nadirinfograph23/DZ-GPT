import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  detectLiveSearchIntent,
  buildLiveSearchQueries,
  rankTrustedSearchResults,
  searchLangSearch,
  searchLiveWeb,
} from '../lib/skills/live-search-adapter.js';

for (const query of ['وش صرا في الجزائر اليوم؟','آخر تطورات غزة هذا الأسبوع','سعر اليورو اليوم في الجزائر','ابحث عن آخر قرارات الحكومة']) {
  assert.equal(detectLiveSearchIntent(query).search,true,query);
}
assert.equal(detectLiveSearchIntent('من يشغل منصب رئيس الوزراء في بريطانيا؟').search,true,'current officeholder questions route to live research');
assert.equal(detectLiveSearchIntent('من هو الرئيس؟').search,true,'direct incumbent questions route to live research');
assert.equal(detectLiveSearchIntent('من هو رئيس الجمهورية؟').search,true,'Arabic presidential titles route to live research');
assert.equal(detectLiveSearchIntent('من هو الرئيس السابق؟').search,false,'historical officeholder questions stay out of live-current routing');
assert.equal(detectLiveSearchIntent('ما الجديد في React اليوم؟').search,true,'technology release questions still trigger live search');
assert.equal(detectLiveSearchIntent('أخبار الجزائر').search,true,'headline requests route to live search');
assert.equal(detectLiveSearchIntent('ما معنى الخبر؟').search,false,'static definitions do not become news searches');
for (const query of ['مرحبا','ما معنى الذكاء الاصطناعي؟','اكتب دالة JavaScript للفرز','ابحث عن طبيب أسنان في عنابة','حمّل هذا الفيديو https://youtu.be/abcdefghijk']) {
  assert.equal(detectLiveSearchIntent(query).search,false,query);
}
assert.equal(buildLiveSearchQueries('وش صرا في الجزائر اليوم؟',new Date('2026-12-19T09:00:00Z')).freshness,'oneDay');
assert.equal(buildLiveSearchQueries('آخر تطورات غزة هذا الأسبوع',new Date('2026-12-19T09:00:00Z')).freshness,'oneWeek');
const arabicPlan=buildLiveSearchQueries('وش صرا في الجزائر اليوم؟',new Date('2026-12-19T09:00:00Z'));
assert.match(arabicPlan.queries[0],/ماذا حدث/);
assert.match(arabicPlan.queries[0],/2026-12-19/);

const ranked=rankTrustedSearchResults([
  {name:'Local Blog',url:'https://randomblog.example/news',snippet:'blog'},
  {name:'Reuters report',url:'https://www.reuters.com/world/report',snippet:'wire',datePublished:'2026-12-19T08:00:00Z'},
  {name:'Social post',url:'https://www.facebook.com/post/123',snippet:'social'},
  {name:'Old report',url:'https://www.aps.dz/old',datePublished:'2026-12-01T08:00:00Z'},
  {name:'Duplicate title',url:'https://news.example/dup'},
  {name:'Duplicate title',url:'https://other.example/dup'},
],{freshness:'oneWeek',now:Date.parse('2026-12-19T09:00:00Z'),limit:8});
assert.equal(ranked.length,3,'social and dated-old results are excluded; duplicate titles collapse');
assert.equal(ranked[0].source,'reuters.com');
assert.equal(ranked[0].trusted,true,'trusted wire services rank before unverified publishers');

const originalFetch=globalThis.fetch;
let requestCount=0;
globalThis.fetch=async (url,options={})=>{
  requestCount++;
  assert.equal(String(url),'https://api.langsearch.com/v1/web-search');
  assert.equal(options.headers.Authorization,'Bearer test-secret');
  const body=JSON.parse(options.body);
  assert.equal(body.freshness,'oneDay');
  assert.ok(Array.isArray(body.excludeDomains));
  return new Response(JSON.stringify({code:'200',data:{webPages:{value:[
    {name:'APS latest update',url:'https://www.aps.dz/news/1',text:'تفاصيل الخبر',datePublished:'2026-12-19T08:00:00Z'},
  ]}}}),{status:200,headers:{'content-type':'application/json'}});
};
try {
  const live=await searchLangSearch('خبر عاجل في الجزائر', {LANGSEARCH_API_KEY:'test-secret'}, {now:new Date('2026-12-19T09:00:00Z')});
  assert.equal(live.results.length,1);
  assert.equal(live.provider,'langsearch');
  assert.equal(live.results[0].trusted,true);
  const before=requestCount;
  await searchLangSearch('خبر عاجل في الجزائر', {LANGSEARCH_API_KEY:'test-secret'}, {now:new Date('2026-12-19T09:00:00Z')});
  assert.equal(requestCount,before,'public queries use a short process-local TTL cache');
  await searchLangSearch('خبر عاجل في الجزائر', {LANGSEARCH_API_KEY:'test-secret'}, {now:new Date('2026-12-19T09:00:00Z'),privateChat:true});
  assert.equal(requestCount,before+1,'private sessions bypass cache');
} finally { globalThis.fetch=originalFetch; }

const fallback=await searchLiveWeb('خبر عاجل',{}, {}, async()=>({results:[
  {title:'Fallback source',url:'https://www.reuters.com/world/fallback',snippet:'fallback'}
]}));
assert.equal(fallback.provider,'fallback');
assert.equal(fallback.results[0].trusted,true);

let corroborationCalls=0;
const priorFetch=globalThis.fetch;
globalThis.fetch=async()=>new Response(JSON.stringify({code:'200',data:{webPages:{value:[
  {name:'APS urgent bulletin',url:'https://www.aps.dz/news/urgent',text:'APS details',datePublished:'2026-12-19T08:00:00Z'},
]}}}),{status:200});
try {
  const corroborated=await searchLiveWeb('خبر عاجل جديد حول حدث دولي', {LANGSEARCH_API_KEY:'test-corroboration'}, {
    now:new Date('2026-12-19T09:00:00Z'),alwaysFallback:true,
  },async()=>{corroborationCalls++;return {results:[
    {title:'Reuters independent report',url:'https://www.reuters.com/world/urgent',snippet:'Independent confirmation'},
  ]};});
  assert.equal(corroborationCalls,1,'urgent news should query fallback feeds even when LangSearch returned a trusted source');
  assert.equal(corroborated.provider,'langsearch+fallback');
  assert.equal(corroborated.results.length,2);
} finally { globalThis.fetch=priorFetch; }


const liveSearchModule=readFileSync(new URL('../lib/worker-live-search.js',import.meta.url),'utf8');
assert.match(liveSearchModule,/if\(!liveResults\.length\)return null/,'Wikipedia-only context must not masquerade as live evidence');

const worker=readFileSync(new URL('../workers/entry.js',import.meta.url),'utf8');
const staticIndex=worker.indexOf('const staticAnswer = lookupStaticFact(lastUser)');
const liveIndex=worker.indexOf("const { liveResearch, isNewsEventQuestion, isCurrentOfficeholderQuery,");
assert.ok(staticIndex>=0 && liveIndex>staticIndex,'hardcoded static answers must precede live search');
assert.match(worker,/handleWorkerDoctorSearch\(messages/,'specialist doctor routing remains in the Worker');
assert.match(worker,/handleWorkerLiveSearchSkill/,'isolated server-side live-search endpoint exists');
assert.match(worker,/url\.pathname === '\/api\/skills\/live-search'/,'endpoint is routed only through the Worker');
assert.match(worker,/privateChat: payload\?\.privateChat === true \|\| payload\?\.privateSession === true/,'private chat state bypasses search cache');
for (const specialistMarker of [
  'handleWorkerDoctorSearch(messages',
  'isAndroidAppSearchIntent(lastUser)',
  'handleMapQuery(lastUser,',
  'extractYouTubeUrl',
  'isYouTubeDownloadIntent',
  'handleWorkerAlgerianTTS',
  'callAIRouter',
  'injectEnv(env)',
]) {
  assert.ok(worker.includes(specialistMarker), 'existing specialist/AI route remains present: '+specialistMarker);
}
const chatUi=readFileSync(new URL('../src/components/DZChatBox.tsx',import.meta.url),'utf8');
assert.doesNotMatch(chatUi,/LANGSEARCH_API_KEY/,'LangSearch credentials must never enter the browser bundle');
const workerConfig=readFileSync(new URL('../wrangler.toml',import.meta.url),'utf8');
assert.doesNotMatch(workerConfig,/LANGSEARCH_API_KEY\s*=/,'the LangSearch secret must not be committed in Worker config');


const packageJson=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
assert.match(packageJson.scripts.build,/live-search-adapter\.test\.js/,'adapter regression tests run in build');

console.log('✓ Live-search adapter: intent routing, LangSearch, trusted ranking, freshness, fallback and private-session isolation');
