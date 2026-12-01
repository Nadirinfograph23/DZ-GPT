/** Worker-native live research. Existing fixed answers stay upstream. */
const DEFAULT_SEARX_INSTANCES=['https://searx.be','https://search.bus-hit.me','https://search.sapti.me','https://searx.tiekoetter.com'];
const TIMEOUT=6500, MAX_RESULTS=8;
function cleanText(v=''){return String(v).replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim()}
function normalize(v=''){return cleanText(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[؟?!.,،:;()[\]{}"']/g,' ').replace(/\s+/g,' ').trim()}
const STRONG=[/\b(?:ابحث|دورلي|فتش|فتّش|قلبلي|google it|search for|look up|find out|recherche)\b/i,/(?:ابحث|قلب|دور|فتش).*(?:الانترنت|الويب|google|internet|web)/i,/(?:تحقق|تاكد|تأكد|verify|fact.?check).*(?:من|هذا|المعلومة|خبر)/i,/(?:احدث|آخر|الجديد|latest|recent|today|now|currently|maintenant)/i,/(?:اليوم|الان|الآن|درك|هذا الاسبوع|هذا الشهر|مؤخرا|مؤخراً|حالياً|حاليا)/i,/(?:السعر|اسعار|سعر الصرف|cours|prix|price).*(?:اليوم|الان|الحالي|current)/i,/(?:ما الجديد|وش الجديد|شنو الجديد|واش الجديد|what.?s new|what happened)/i];
const WEAK=[/(?:هل|واش|هل صحيح|is it true|est.?ce vrai)/i,/(?:مقارنة|قارن|compare|comparison)/i,/(?:افضل|أفضل|best|top).*(?:حالياً|حاليا|today|current)/i,/(?:مواصفات|specs|specifications).*(?:الجديد|الاحدث|الأحدث|2026)/i];
const STATIC_SHIELD=[/^(?:ما هو|ما هي|ما معنى|ما المقصود ب|اشرح|عرف|عرّف|define|what is)\s+/i,/^(?:من هو|من هي|who is)\s+[^?]+$/i];

// Current officeholders are mutable facts even when the question does not say
// "today". This detector runs only after Worker-native fixed answers have had
// their existing first chance in workers/entry.js.
const CURRENT_OFFICE_TERMS=/(?:الرئيس|رئيس الدولة|رئيس الوزراء|رئيس الحكومة|الوزير الأول|الوزير|وزير|الحاكم|ملك|ملكة|امير|أمير|عمدة|محافظ|رئيس البرلمان|رئيس مجلس|الأمين العام|رئيس تنفيذي|مدير عام|سفير|president|head of state|prime minister|premier ministre|minister|governor|king|queen|monarch|chancellor|mayor|speaker|secretary of state|chief executive|\bceo\b|ambassador)/i;
const CURRENT_MARKERS=/(?:الحالي|الحالية|الحاليه|حاليا|حالياً|الآن|درك|دروك|ضرك|الراهن|الراهنة|في الوقت الحالي|يشغل|يتولى|يتقلد|يتبوأ|currently|current|incumbent|now|serving|in office|actuel|actuelle|actuellement|en fonction|en exercice|maintenant|aujourd'hui)/i;
const PAST_ROLE_MARKERS=/(?:السابق|السابقة|سابق|سابقة|الأسبق|former|previous|past president|ex-president|ancien|ancienne|était|was president|used to be|في عام 19\d{2}|سنة 19\d{2}|عام 19\d{2})/i;

export function isCurrentOfficeholderQuery(query=''){
  const n=normalize(query).normalize('NFC');
  if(!n || !CURRENT_OFFICE_TERMS.test(n) || PAST_ROLE_MARKERS.test(n)) return false;
  const directWhoQuestion=/(?:^|\s)(?:من|شكون)\s+(?:(?:هو|هي)\s+)?(?:الرئيس|رئيس الدولة|رئيس الوزراء|رئيس الحكومة|الوزير الأول|الوزير|ملك|حاكم|عمدة|محافظ|رئيس البرلمان)(?:\s|$)/i.test(n)
    || /\bwho is (?:the )?(?:president|prime minister|premier|minister|governor|king|queen|mayor|chancellor|head of state)\b/i.test(n)
    || /\bqui est (?:le |la |l')?(?:president|premier ministre|ministre|roi|reine|gouverneur|maire)\b/i.test(n);
  return CURRENT_MARKERS.test(n) || directWhoQuestion;
}

export function detectLiveResearchNeed(query=''){
  const q=String(query).trim();
  if(q.length<4)return{search:false,score:0,reason:'too_short'};
  const n=normalize(q);
  if(isCurrentOfficeholderQuery(n)) return {search:true,score:5,reason:'current_officeholder'};
  if(STATIC_SHIELD.some(r=>r.test(n))&&!STRONG.some(r=>r.test(n)))return{search:false,score:0,reason:'static_knowledge_candidate'};
  let score=STRONG.some(r=>r.test(n))?3:0;
  for(const r of WEAK)if(r.test(n))score++;
  if(/(?:2026|2027|2028|هذا العام|السنة الحالية|current year)/i.test(n))score+=2;
  return{search:score>=3,score,reason:score>=3?'time_sensitive_or_research_intent':'general_knowledge'}
}
async function fetchJson(url,timeout=TIMEOUT){const c=new AbortController(),t=setTimeout(()=>c.abort(),timeout);try{const r=await fetch(url,{headers:{Accept:'application/json','User-Agent':'DZ-Agent/LiveResearch'},signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
function getInstances(env={}){const configured=String(env?.SEARXNG_INSTANCES||'').split(',').map(s=>s.trim().replace(/\/$/,'')).filter(Boolean);return[...new Set([...configured,...DEFAULT_SEARX_INSTANCES])]}
async function searchSearx(query,env={}){for(const instance of getInstances(env).slice(0,4)){try{const u=new URL(instance+'/search');u.searchParams.set('q',query);u.searchParams.set('format','json');u.searchParams.set('language','all');u.searchParams.set('safesearch','1');const d=await fetchJson(u.toString());const rs=Array.isArray(d?.results)?d.results:[];const out=rs.slice(0,MAX_RESULTS).map(v=>({title:cleanText(v.title||''),url:v.url||'',snippet:cleanText(v.content||v.snippet||''),source:cleanText(v.engine||instance),published:v.publishedDate||v.published||''})).filter(v=>v.title&&v.url);if(out.length)return out}catch{}}return[]}
function parseRss(xml,source){const out=[],re=/<item[^>]*>([\s\S]*?)<\/item>/gi;let m;while((m=re.exec(xml))&&out.length<MAX_RESULTS){const block=m[1],get=tag=>{const x=block.match(new RegExp('<'+tag+'[^>]*>([\\s\\S]*?)<\\/'+tag+'>','i'));return x?cleanText(x[1]):''},title=get('title'),link=get('link');if(title&&link)out.push({title,url:link,snippet:'',source,published:get('pubDate')})}return out}
async function searchGoogleNews(query){try{const u='https://news.google.com/rss/search?q='+encodeURIComponent(query)+'&hl=ar&gl=DZ&ceid=DZ:ar',c=new AbortController(),t=setTimeout(()=>c.abort(),TIMEOUT),r=await fetch(u,{headers:{Accept:'application/rss+xml,application/xml','User-Agent':'DZ-Agent/LiveResearch'},signal:c.signal});clearTimeout(t);return r.ok?parseRss(await r.text(),'Google News RSS'):[]}catch{return[]}}
async function searchWikipedia(query){try{const u='https://ar.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',list:'search',srsearch:query,srlimit:'5',format:'json',origin:'*'});const d=await fetchJson(u);return(d?.query?.search||[]).slice(0,5).map(v=>({title:cleanText(v.title),url:'https://ar.wikipedia.org/wiki/'+encodeURIComponent(String(v.title).replace(/ /g,'_')),snippet:cleanText(v.snippet),source:'Wikipedia العربية',published:''}))}catch{return[]}}
function dedupe(rs){const s=new Set();return rs.filter(v=>{const k=v.url||v.title;if(!k||s.has(k))return false;s.add(k);return true})}
function officialDomain(url=''){
  try {
    const host=new URL(url).hostname.toLowerCase();
    return /(?:^|\.)gov(?:\.|$)|\.gov\.[a-z]{2,}$|\.gouv\.[a-z]{2,}$|(?:^|\.)whitehouse\.gov$|(?:^|\.)usa\.gov$|(?:^|\.)elysee\.fr$|(?:^|\.)el-mouradia\.dz$|(?:^|\.)pm\.gc\.ca$|(?:^|\.)bundesregierung\.de$|(?:^|\.)presidency\./.test(host);
  } catch { return false; }
}
function currentOfficeholderSourceRank(result){
  if(officialDomain(result?.url)) return 0;
  let host='';
  try { host=new URL(result?.url||'').hostname.toLowerCase(); } catch {}
  if(/(?:^|\.)(?:reuters\.com|apnews\.com|bbc\.com|bbc\.co\.uk|afp\.com|france24\.com|dw\.com|aps\.dz|radioalgerie\.dz)$/.test(host)) return 1;
  if(/wikipedia\.org$/.test(host)) return 3;
  return 2;
}
export async function liveResearch(query,env={},opts={}){
  const decision=detectLiveResearchNeed(query);
  if(!decision.search)return null;
  const[searx,news,wiki]=await Promise.all([searchSearx(query,env),searchGoogleNews(query),searchWikipedia(query)]);
  let results=dedupe([...searx,...news,...wiki]);
  const currentOfficeholder=decision.reason==='current_officeholder';
  if(currentOfficeholder) results=results.sort((a,b)=>currentOfficeholderSourceRank(a)-currentOfficeholderSourceRank(b));
  results=results.slice(0,opts.maxResults||MAX_RESULTS);
  if(!results.length)return null;
  const verifiedAt=new Date().toISOString();
  const hasAuthoritativeEvidence=currentOfficeholder&&results.some(r=>officialDomain(r.url)||currentOfficeholderSourceRank(r)===1);
  const currentRolePolicy=currentOfficeholder?[
    'هذه مهمة تحقق من شاغل منصب حالي؛ لا تعتمد على ذاكرة النموذج أو معلومات محفوظة.',
    'قدّم الموقع الحكومي/المؤسسي الرسمي أولاً، ثم أكّد بمصدر إخباري مستقل موثوق إن توفر.',
    'تحقق أن الدليل يثبت شَغل المنصب الآن فعلاً، وليس منصباً سابقاً أو ترشيحاً أو فوزاً قبل تاريخ التنصيب.',
    'ميّز تاريخ النشر عن تاريخ التحقق الحالي. إذا لم يظهر دليل حديث مباشر أو تعارضت المصادر، قل بوضوح إنك لم تتمكن من التحقق ولا تخمّن.',
    'لا تعتبر ويكيبيديا وحدها دليلاً كافياً لإثبات شاغل المنصب الحالي.',
    'وقت التحقق: '+verifiedAt,
  ]:[];
  const context=['[LIVE_WEB_RESEARCH]','تم إجراء بحث حي الآن. استخدم المصادر أدناه فقط للحقائق الزمنية أو المتغيرة.',...currentRolePolicy,'السؤال: '+query,'',...results.map((r,i)=>['['+(i+1)+'] '+r.title,'المصدر: '+r.source+(officialDomain(r.url)?' (نطاق حكومي/رسمي)':''),'الرابط: '+r.url,r.published?'تاريخ النشر: '+r.published:'',r.snippet?'المقتطف: '+r.snippet:''].filter(Boolean).join('\n')),'[/LIVE_WEB_RESEARCH]'].join('\n');
  return{decision,results,context,verifiedAt,hasAuthoritativeEvidence,sources:results.map(r=>({title:r.title,url:r.url,source:r.source,published:r.published,official:officialDomain(r.url)}))}
}
export default liveResearch
