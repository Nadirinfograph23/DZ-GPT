const TEXT_EXTENSIONS = new Set(['.js','.jsx','.ts','.tsx','.mjs','.cjs','.json','.html','.css','.scss','.sass','.md','.mdx','.yml','.yaml','.toml','.xml','.svg','.py','.go','.rs','.java','.kt','.swift','.php','.rb','.sql','.sh'])
const SKIP_SEGMENTS = new Set(['node_modules','dist','build','coverage','.next','.git','vendor','out'])
const SENSITIVE_PATH = /(^|\\/)(\\.env(?:\\.|$)|secrets?\\.|.*\\.pem$|.*\\.key$|id_rsa|credentials?\\.)/i
export function isSafeGitHubEditPath(path) {
  if (typeof path !== 'string' || !path.trim() || path.length > 240) return false
  if (path.startsWith('/') || path.includes('\\\\') || path.includes(String.fromCharCode(0))) return false
  const parts = path.split('/')
  if (parts.some(part => !part || part === '.' || part === '..' || SKIP_SEGMENTS.has(part))) return false
  if (SENSITIVE_PATH.test(path) || /^(\\.git|\\.github\\/workflows\\/.*secret)/i.test(path)) return false
  return true
}
export function selectGitHubEditFiles(entries, request, limit = 14) {
  const words = String(request || '').toLowerCase().match(/[a-z0-9_/-]{3,}|[\\u0600-\\u06ff]{3,}/g) || []
  return (Array.isArray(entries) ? entries : []).filter(entry => entry && entry.type === 'blob' && isSafeGitHubEditPath(entry.path))
    .filter(entry => { const i = entry.path.lastIndexOf('.'); return TEXT_EXTENSIONS.has(i >= 0 ? entry.path.slice(i).toLowerCase() : '') && Number(entry.size || 0) <= 18000 })
    .map(entry => { const path = entry.path.toLowerCase(); let score = 0; for (const word of words) if (path.includes(word)) score += 8; if (/^(src|app|pages|components|lib)\\//.test(path)) score += 4; if (/(^|\\/)(package\\.json|tsconfig\\.json|vite\\.config\\.[^/]+|next\\.config\\.[^/]+|README\\.md)$/.test(path)) score += 5; if (/\\.(tsx?|jsx?)$/.test(path)) score += 3; if (/\\.(lock|map|min\\.)/.test(path)) score -= 20; return { ...entry, score } })
    .sort((a,b) => b.score - a.score || a.path.localeCompare(b.path)).slice(0, Math.max(1, Math.min(limit, 20)))
}
function extractJsonObject(raw) {
  const text = String(raw || '').replace(/^\\s*```(?:json)?\\s*/i, '').replace(/\\s*```\\s*$/, '').trim(); const start = text.indexOf('{'); if (start < 0) return null
  let depth = 0, quoted = false, escaped = false
  for (let i = start; i < text.length; i++) { const ch = text[i]; if (quoted) { if (escaped) escaped = false; else if (ch === '\\\\') escaped = true; else if (ch === '"') quoted = false; continue } if (ch === '"') quoted = true; else if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { try { return JSON.parse(text.slice(start, i + 1)) } catch { return null } } }
  return null
}
export function parseGitHubEditPayload(raw) { const parsed = extractJsonObject(raw); if (!parsed || !Array.isArray(parsed.files)) return { ok: false, reason: 'لم يُرجع النموذج قائمة ملفات صالحة بصيغة JSON.' }; return { ok: true, summary: typeof parsed.summary === 'string' ? parsed.summary.slice(0,1200) : '', files: parsed.files } }
export function validateGitHubEditFiles(files, maxFiles = 8) {
  if (!Array.isArray(files) || files.length === 0) return { ok: false, reason: 'لم يتم إنشاء أي تعديل.' }; if (files.length > maxFiles) return { ok: false, reason: 'عدد الملفات المعدّلة تجاوز الحد الآمن (' + maxFiles + ').' }
  const seen = new Set(); let total = 0
  for (const file of files) { if (!file || !isSafeGitHubEditPath(file.path)) return { ok: false, reason: 'يتضمن التعديل مسار ملف غير آمن.' }; if (seen.has(file.path)) return { ok: false, reason: 'تكرر مسار الملف: ' + file.path }; seen.add(file.path); if (typeof file.content !== 'string' || !file.content.trim()) return { ok: false, reason: 'محتوى الملف فارغ: ' + file.path }; if (file.content.length > 100000) return { ok: false, reason: 'الملف كبير جداً للتعديل الآمن: ' + file.path }; total += file.content.length; if (file.path === 'package.json') { try { JSON.parse(file.content) } catch { return { ok: false, reason: 'ملف package.json الناتج ليس JSON صالحاً.' } } } }
  if (total > 350000) return { ok: false, reason: 'حجم التعديلات الإجمالي تجاوز الحد الآمن.' }; return { ok: true }
}
export const GITHUB_AGENT_ARABIC_EDIT_PROMPT = 'أنت مهندس برمجيات خبير داخل مستودع GitHub. افهم العربية الفصحى والدارجة الجزائرية والفرنسية والإنجليزية حتى عند مزجها. افهم السياق لا مطابقة الكلمات فقط. فسّر أفعال عدّل، بدّل، زيد، نحّي، احذف، صحّح، رتّب، خلّي، اربط، فعّل، أصلح، دمج ومرادفاتها. إذا كان الطلب واضحاً نفّذه مباشرة. افهم إطار العمل والاعتماديات من الملفات. عدّل الملفات اللازمة فقط وحافظ على الوظائف غير المطلوبة. لا تضع أسراراً أو مفاتيح API. لا تضف خدمات مدفوعة. في React/TypeScript راعِ الأنواع والاستيرادات والـ hooks. في Node/Express راعِ async والتحقق من المدخلات ومعالجة الأخطاء. في CSS راعِ responsive وRTL وإمكانية الوصول. إذا طلب المستخدم إزالة عنصر فاحذف العنصر وسلوكه المرتبط به مع الحفاظ على بقية المكونات. أعد المحتوى الكامل لكل ملف تم تغييره، لا مقتطفات ولا diff ولا placeholders. افحص اتساق الملفات. لا تدّعِ تشغيل اختبارات أو نشر لم يحدث. أعد JSON صالحاً فقط بالشكل: {"summary":"ملخص عربي موجز","files":[{"path":"path/to/file","content":"full file content"}]}. لا تضف Markdown أو نصاً خارج JSON.'