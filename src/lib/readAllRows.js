// PostgREST'in yanıt sınırından bağımsız, sabit sırada tam liste okuması.
// Sorgu fabrikası her sayfada aynı filtreleri ve benzersiz son sıralamayı kurar.
export async function readAllRows(createQuery) {
  const pageSize = 500
  const rows = []

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await createQuery().range(from, from + pageSize - 1)
    if (error) return { data: null, error }
    rows.push(...data)
    if (data.length < pageSize) return { data: rows, error: null }
  }
}
