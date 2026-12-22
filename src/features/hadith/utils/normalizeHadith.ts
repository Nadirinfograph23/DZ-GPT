export type HadithRecord = {
  id: string
  number: string
  bookId: string
  bookName: string
  chapterId: string
  chapterName: string
  text: string
  sanad: string
  narrator: string
  grade: string
  source: 'fawaz' | 'ahmed'
}

const clean = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const first = (...values: unknown[]) => values.map(clean).find(Boolean) || ''
const isArabic = (value: string) => /[\u0600-\u06FF]/.test(value)

const toArabicGrade = (value: string) => {
  const normalized = value.toLowerCase()
  if (isArabic(value)) return value
  if (normalized.includes('sahih')) return 'صحيح'
  if (normalized.includes('hasan')) return 'حسن'
  if (normalized.includes('daif') || normalized.includes("da'if") || normalized.includes('weak')) return 'ضعيف'
  if (normalized.includes('fabricated') || normalized.includes('mawdu')) return 'موضوع'
  return value
}

export function normalizeFawazBook(data: any, bookId: string, bookName: string): HadithRecord[] {
  const sections = data?.metadata?.sections || {}
  const rows = Array.isArray(data?.hadiths) ? data.hadiths : []
  return rows.map((row: any, index: number) => {
    const sectionId = String(row?.sectionId ?? row?.section ?? row?.reference?.book ?? '')
    const grades = Array.isArray(row?.grades) ? row.grades : []
    const grade = grades.map((item: any) => toArabicGrade(first(item?.grade, item?.name))).filter(Boolean).join('، ')
      || toArabicGrade(first(row?.grade, row?.grading))
    const sectionName = first(sections[sectionId], row?.chapterName, row?.chapter)
    return {
      id: `fawaz:${bookId}:${row?.hadithnumber ?? row?.number ?? index + 1}`,
      number: String(row?.hadithnumber ?? row?.number ?? index + 1),
      bookId,
      bookName,
      chapterId: sectionId,
      chapterName: isArabic(sectionName) ? sectionName : (sectionId ? `الباب رقم ${sectionId}` : ''),
      text: first(row?.matn, row?.text, row?.arabic, row?.hadith),
      sanad: first(row?.sanad, row?.isnad),
      narrator: first(row?.narratorArabic, row?.narrator, row?.rawi),
      grade,
      source: 'fawaz' as const,
    }
  }).filter((item: HadithRecord) => item.text)
}

export function normalizeAhmedBook(data: any, bookId: string, bookName: string): HadithRecord[] {
  const chapters = Array.isArray(data?.chapters) ? data.chapters : []
  const chapterNames = new Map<string, string>(chapters.map((chapter: any) => [String(chapter.id), clean(chapter.arabic)] as [string, string]))
  const rows = Array.isArray(data?.hadiths) ? data.hadiths : []
  return rows.map((row: any) => ({
    id: `ahmed:${bookId}:${row.id}`,
    number: String(row.idInBook ?? row.id ?? ''),
    bookId,
    bookName,
    chapterId: String(row.chapterId ?? ''),
    chapterName: chapterNames.get(String(row.chapterId)) || '',
    // Preserve combined Arabic text when the source does not expose separate fields.
    text: first(row?.matn, row?.arabic),
    sanad: first(row?.sanad, row?.isnad),
    narrator: first(row?.narratorArabic, row?.narrator),
    grade: toArabicGrade(first(row?.grade, row?.hukm, row?.grading)),
    source: 'ahmed' as const,
  })).filter((item: HadithRecord) => item.text)
}
