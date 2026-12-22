export type HadithRecord = {
  id: string; number: string; bookId: string; bookName: string
  chapterId: string; chapterName: string; text: string; sanad: string
  narrator: string; grade: string; source: 'fawaz' | 'ahmed'
}
const clean = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const first = (...values: unknown[]) => values.map(clean).find(Boolean) || ''
const toArabicGrade = (value: string) => { const v = value.toLowerCase(); if (/[\u0600-\u06FF]/.test(value)) return value; if (v.includes('sahih')) return 'صحيح'; if (v.includes('hasan')) return 'حسن'; if (v.includes('daif') || v.includes("da'if") || v.includes('weak')) return 'ضعيف'; if (v.includes('fabricated') || v.includes('mawdu')) return 'موضوع'; return value }

export function normalizeFawazBook(data: any, bookId: string, bookName: string): HadithRecord[] {
  const sections = data?.metadata?.sections || {}
  const rows = Array.isArray(data?.hadiths) ? data.hadiths : []
  return rows.map((row: any, index: number) => {
    const sectionId = String(row?.sectionId ?? row?.section ?? row?.reference?.book ?? '')
    const grades = Array.isArray(row?.grades) ? row.grades : []
    const grade = (grades.map((item: any) => toArabicGrade(first(item?.grade, item?.name))).filter(Boolean).join('، ') || toArabicGrade(first(row?.grade, row?.grading)))
    return {
      id: `fawaz:${bookId}:${row?.hadithnumber ?? row?.number ?? index + 1}`,
      number: String(row?.hadithnumber ?? row?.number ?? index + 1),
      bookId, bookName, chapterId: sectionId,
      chapterName: first(sections[sectionId]).match(/[\u0600-\u06FF]/) ? first(sections[sectionId]) : (sectionId ? `الباب رقم ${sectionId}` : first(row?.chapterName, row?.chapter)),
      text: first(row?.text, row?.arabic, row?.hadith),
      sanad: first(row?.sanad, row?.isnad), narrator: first(row?.narrator, row?.rawi),
      grade, source: 'fawaz' as const,
    }
  }).filter((item: HadithRecord) => item.text)
}

export function normalizeAhmedBook(data: any, bookId: string, bookName: string): HadithRecord[] {
  const chapters = Array.isArray(data?.chapters) ? data.chapters : []
  const chapterNames = new Map<string, string>(chapters.map((chapter: any) => [String(chapter.id), clean(chapter.arabic)] as [string, string]))
  const rows = Array.isArray(data?.hadiths) ? data.hadiths : []
  return rows.map((row: any) => ({
    id: `ahmed:${bookId}:${row.id}`, number: String(row.idInBook ?? row.id ?? ''),
    bookId, bookName, chapterId: String(row.chapterId ?? ''),
    chapterName: chapterNames.get(String(row.chapterId)) || '',
    // Prefer explicit fields when supplied; otherwise preserve the original combined Arabic text.
    text: first(row?.matn, row.arabic), sanad: first(row?.sanad, row?.isnad), narrator: first(row?.narratorArabic, row?.narrator),
    grade: first(row.grade, row.hukm, row.grading), source: 'ahmed' as const,
  })).filter((item: HadithRecord) => item.text)
}
