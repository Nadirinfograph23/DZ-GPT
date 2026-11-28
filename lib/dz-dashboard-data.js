// Shared parsers for DZ Agent dashboard data sources.
function numeric(value) {
  const normalized = String(value ?? '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  const match = normalized.match(/-?\d+/)
  return match ? Number(match[0]) : 0
}

export function parse365ScoresStandings(markdown) {
  if (typeof markdown !== 'string' || !markdown.trim()) return []
  const rows = []
  const seen = new Set()
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.includes('|')) continue
    const cells = line.split('|').map(cell => cell.trim()).filter(Boolean)
    if (cells.length < 9 || !/^\d{1,2}$/.test(cells[0])) continue
    const team = cells[1].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim()
    if (!team || team.length < 2 || /^(team|club|الفريق)$/i.test(team)) continue
    const key = team.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    rows.push({
      rank: numeric(cells[0]),
      team,
      played: numeric(cells[2]),
      wins: numeric(cells[6]),
      draws: numeric(cells[7]),
      losses: numeric(cells[8]),
      points: numeric(cells[5]),
    })
  }
  return rows.sort((a, b) => a.rank - b.rank).map((row, index) => ({ ...row, rank: index + 1 }))
}
