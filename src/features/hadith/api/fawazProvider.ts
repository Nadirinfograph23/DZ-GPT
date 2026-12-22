import { cachedJson } from '../utils/hadithCache'
import { normalizeFawazBook, type HadithRecord } from '../utils/normalizeHadith'
const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1'
const ARABIC_BOOK_NAMES: Record<string, string> = { bukhari: 'صحيح البخاري', muslim: 'صحيح مسلم', abudawud: 'سنن أبي داود', tirmidhi: 'جامع الترمذي', nasai: 'سنن النسائي', ibnmajah: 'سنن ابن ماجه', malik: 'موطأ مالك', ahmad: 'مسند أحمد', darimi: 'سنن الدارمي' }
type Edition = { name: string; book: string; language: string; has_sections?: boolean; link?: string; linkmin?: string }

export async function getFawazBooks(): Promise<Edition[]> {
  const data = await cachedJson<Record<string, { collection?: Edition[] }>>('fawaz:editions', `${BASE}/editions.json`)
  return Object.values(data).flatMap(book => book.collection || [])
    .filter(item => item.language?.toLowerCase() === 'arabic' && item.name?.startsWith('ara-') && Boolean(ARABIC_BOOK_NAMES[item.book]))
}
export async function getFawazBook(edition: Edition): Promise<HadithRecord[]> {
  const urls = [edition.linkmin, edition.link].filter(Boolean) as string[]
  let lastError: unknown
  for (const url of urls) {
    try {
      const data = await cachedJson<any>(`fawaz:book:${edition.name}`, url)
      return normalizeFawazBook(data, edition.book, ARABIC_BOOK_NAMES[edition.book] || 'كتاب الحديث')
    } catch (error) { lastError = error }
  }
  throw lastError instanceof Error ? lastError : new Error('تعذر تحميل كتاب الحديث من المصدر الأساسي.')
}
