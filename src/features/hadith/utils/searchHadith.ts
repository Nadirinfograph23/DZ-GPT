import type { HadithRecord } from './normalizeHadith'
const normalizeArabic = (value: string) => value.normalize('NFD')
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا')
  .replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().trim()
export function filterHadith(records: HadithRecord[], filters: { query?: string; bookId?: string; chapterId?: string; grade?: string }): HadithRecord[] {
  const query = normalizeArabic(filters.query || '')
  return records.filter(item => {
    if (filters.bookId && item.bookId !== filters.bookId) return false
    if (filters.chapterId && item.chapterId !== filters.chapterId) return false
    if (filters.grade && !normalizeArabic(item.grade).includes(normalizeArabic(filters.grade))) return false
    if (!query) return true
    return normalizeArabic([item.text, item.sanad, item.narrator, item.bookName, item.chapterName, item.number].join(' ')).includes(query)
  })
}
