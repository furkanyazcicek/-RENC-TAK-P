const MISSING_SCHEMA_CODES = new Set(['42P01', '42883', 'PGRST202', 'PGRST205'])

export function isQuestionLibrarySchemaMissing(error) {
  return MISSING_SCHEMA_CODES.has(String(error?.code ?? ''))
}

// Şema eksikliği beklenen bir uyumluluk durumudur. Diğer hatalar arayüze bildirilir.
export function resolveQuestionLibraryRemoteData(results = []) {
  const responses = [0, 1, 2].map((index) => {
    const result = results[index]
    if (result?.status === 'fulfilled') return result.value ?? { data: [], error: null }
    if (result?.status === 'rejected') return { data: [], error: result.reason }
    return { data: [], error: null }
  })
  const errors = responses.map((response) => response.error).filter(Boolean)

  return {
    subjects: responses[0].data ?? [],
    topics: responses[1].data ?? [],
    questionSets: responses[2].data ?? [],
    errors,
    hasUnexpectedError: errors.some((error) => !isQuestionLibrarySchemaMissing(error)),
  }
}
