import { cachedJson } from '../utils/hadithCache'
import { normalizeAhmedBook, type HadithRecord } from '../utils/normalizeHadith'
const BASE = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/by_book/the_9_books'
export const NINE_BOOKS = [
  { id: 'bukhari', name: 'صحيح البخاري' }, { id: 'muslim', name: 'صحيح مسلم' },
  { id: 'abudawud', name: 'سنن أبي داود' }, { id: 'tirmidhi', name: 'جامع الترمذي' },
  { id: 'nasai', name: 'سنن النسائي' }, { id: 'ibnmajah', name: 'سنن ابن ماجه' },
  { id: 'malik', name: 'موطأ مالك' }, { id: 'ahmad', name: 'مسند أحمد' },
  { id: 'darimi', name: 'سنن الدارمي' },
] as const
export async function getAhmedBook(bookId: string): Promise<HadithRecord[]> {
  const book = NINE_BOOKS.find(item => item.id === bookId)
  if (!book) throw new Error('الكتاب المحدد غير موجود في المصدر الثانوي.')
  const data = await cachedJson<any>(`ahmed:book:${bookId}`, `${BASE}/${bookId}.json`)
  return normalizeAhmedBook(data, book.id, book.name)
}
