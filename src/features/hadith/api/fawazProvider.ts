import { cachedJson } from '../utils/hadithCache'
import { normalizeFawazBook, type HadithRecord } from '../utils/normalizeHadith'
const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1'
type Edition = { name: string; book: string; language: string; has_sections?: boolean; link?: string; linkmin?: string }

export async function getFawazBooks(): Promise<Edition[]> {
  const data = await cachedJson<Record<string, { collection?: Edition[] }>>('fawaz:editions', `${BASE}/editions.json`)
  return Object.values(data).flatMap(book => book.collection || [])
    .filter(item => item.language?.toLowerCase() === 'arabic' && item.name?.startsWith('ara-'))
}
export async function getFawazBook(edition: Edition): Promise<HadithRecord[]> {
  const urls = [edition.linkmin, edition.link].filter(Boolean) as string[]
  let lastError: unknown
  for (const url of urls) {
    try {
      const data = await cachedJson<any>(`fawaz:book:${edition.name}`, url)
      return normalizeFawazBook(data, edition.book, edition.name)
    } catch (error) { lastError = error }
  }
  throw lastError instanceof Error ? lastError : new Error('تعذر تحميل كتاب الحديث من المصدر الأساسي.')
}
