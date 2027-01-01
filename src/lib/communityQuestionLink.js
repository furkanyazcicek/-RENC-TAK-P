export function linkedQuestion(params) {
  const id = params.get('soru')
  return /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) ? id : null
}

export function questionLink(id, preview = false) {
  const origin = import.meta.env.DEV || location.protocol === 'https:' && location.hostname !== 'localhost'
    ? location.origin : 'https://www.drkoc.com.tr'
  const url = new URL(preview ? '/topluluk-onizleme' : '/anasayfa', origin)
  if (preview) url.searchParams.set('ekran', 'cozumler')
  url.searchParams.set('soru', id)
  return url.href
}
