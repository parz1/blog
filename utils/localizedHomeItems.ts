export function localizedHomeItems<T extends { lang?: string }>(
  rows: T[],
  locale: string,
  key: (row: T) => string,
) {
  const selected = new Map<string, T>()
  const priority = (lang?: string) =>
    lang?.toLowerCase() === locale ? 2 : lang?.toLowerCase() === 'en' ? 1 : 0
  for (const row of rows) {
    const id = key(row)
    if (!id) continue
    const previous = selected.get(id)
    if (!previous || priority(row.lang) > priority(previous.lang))
      selected.set(id, row)
  }
  return Array.from(selected.values())
}
