import assert from 'node:assert/strict'
import { extractWorkerNewsArticle, isAllowedNewsArticleUrl } from '../lib/worker-news-article.js'

assert.equal(isAllowedNewsArticleUrl('https://www.aps.dz/ar/story/1'), true)
assert.equal(isAllowedNewsArticleUrl('https://news.google.com/rss/articles/abc'), true)
assert.equal(isAllowedNewsArticleUrl('https://evil.example/aps.dz'), false)
assert.equal(isAllowedNewsArticleUrl('javascript:alert(1)'), false)
assert.equal(isAllowedNewsArticleUrl('http://127.0.0.1/admin'), false)

const html = [
  '<!doctype html><html lang="ar"><head>',
  '<meta property="og:title" content="عنوان المقال الجزائري">',
  '<meta name="description" content="ملخص قصير للخبر">',
  '<meta property="article:published_time" content="2026-12-07T08:00:00Z">',
  '<meta name="author" content="هيئة التحرير">',
  '<meta property="og:image" content="/media/story.jpg">',
  '<link rel="canonical" href="https://www.aps.dz/ar/story/1">',
  '</head><body><nav>القائمة</nav><article><h1>عنوان المقال</h1>',
  '<div class="article-content">',
  '<p>هذا نص صحفي تجريبي يحتوي على تفاصيل الخبر ومعلوماته الأساسية ليتأكد الاختبار من استخراج فقرات المقال بشكل صحيح وآمن.</p>',
  '<p>فقرة ثانية تشرح خلفية الخبر وتفاصيله وتبقي النص العربي سليماً عند عرضه في نافذة القراءة داخل التطبيق.</p>',
  '<script>window.secret = true</script></div></article></body></html>',
].join('')
const article = extractWorkerNewsArticle(html, 'https://www.aps.dz/ar/story/1')
assert.equal(article.title, 'عنوان المقال الجزائري')
assert.equal(article.description, 'ملخص قصير للخبر')
assert.match(article.content, /تفاصيل الخبر/)
assert.match(article.content, /فقرة ثانية/)
assert.doesNotMatch(article.content, /window\.secret|القائمة/)
assert.equal(article.author, 'هيئة التحرير')
assert.equal(article.canonicalUrl, 'https://www.aps.dz/ar/story/1')
assert.equal(article.image, 'https://www.aps.dz/media/story.jpg')
console.log('Worker news article extraction tests passed')
