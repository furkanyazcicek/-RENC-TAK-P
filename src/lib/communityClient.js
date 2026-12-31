import { supabase } from './supabaseClient'

export async function communityRpc(name, parameters = {}) {
  const { data, error } = await supabase.rpc(name, parameters)
  if (!error) return data
  const known = [
    'Topluluk erişimi yok.', 'Katılım şu anda kullanılamıyor.', 'Katılım bilgilerini kontrol et.',
    'Kişisel iletişim bilgisi ve dış bağlantı paylaşma.', 'Günlük soru sınırı doldu.',
    'Günlük çözüm sınırı doldu.', 'Günlük oy sınırı doldu.', 'Günlük mesaj sınırı doldu.',
    'Günlük arkadaşlık isteği sınırı doldu.', 'Önce topluluk profilini aç.',
    'Bu ödül için yeterli soru puanın yok.', 'Geçersiz çözüm ödülü.',
    'Görsel henüz hazır değil.', 'Soru yayında değil.', 'Kendi içeriğini geri çekebilirsin.', 'Günlük bildirim sınırı doldu.', 'Sohbet erişimi yok.',
    'Bağlantı kullanılamıyor.', 'Sosyal bağlantılar kapalı.', 'Moderasyon yetkisi yok.',
  ]
  const message = known.includes(error.message) ? error.message
    : error.code === '23505' ? 'Bu kullanıcı adı veya işlem zaten kullanılmış.'
      : error.code === '42501' ? 'Bu işleme erişimin yok veya içerik artık görünür değil.'
        : 'İşlem tamamlanamadı. Lütfen tekrar dene.'
  throw new Error(message)
}

export const communityWrite = (action, payload, request = crypto.randomUUID()) =>
  communityRpc('community_write', { p_action: action, p_request: request, p_payload: payload })
export const socialWrite = (action, payload, request = crypto.randomUUID()) =>
  communityRpc('community_social_write', { p_action: action, p_request: request, p_payload: payload })
export const socialRead = (kind, alias = null, query = null, limit = 50) =>
  communityRpc('community_social_read', { p_kind: kind, p_alias: alias, p_query: query, p_limit: limit })

async function mediaRequest(method, input) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Oturumun sona erdi. Yeniden giriş yap.')
  const url = method === 'GET' ? '/api/community-media?' + new URLSearchParams(Object.fromEntries(Object.entries(input).filter(([, value]) => value))) : '/api/community-media'
  const response = await fetch(url, {
    method,
    headers: { Authorization: 'Bearer ' + session.access_token, ...(method === 'POST' && { 'Content-Type': 'application/json' }) },
    ...(method === 'POST' && { body: JSON.stringify(input) }),
    cache: 'no-store',
  })
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(result?.error || 'Görsel hizmetine ulaşılamadı.')
  return result
}

export function communityMediaReady() {
  return mediaRequest('GET', { health: '1' }).then(result => result.available === true)
}

export function communityPhotoUrl(questionId, solutionId) {
  return mediaRequest('GET', { questionId, solutionId }).then(result => result.url)
}

export async function prepareCommunityPhoto(file) {
  if (!file || file.size > 10_000_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('En çok 10 MB boyutunda JPG, PNG veya WebP seç.')
  }
  const url = URL.createObjectURL(file)
  try {
    const source = new Image()
    source.src = url
    await source.decode()
    if (source.naturalWidth * source.naturalHeight > 40_000_000) throw new Error('Fotoğraf çözünürlüğü çok büyük.')
    const scale = Math.min(1, 2000 / Math.max(source.naturalWidth, source.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(source.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(source.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Fotoğraf hazırlanamadı.')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source, 0, 0, canvas.width, canvas.height)
    const photo = canvas.toDataURL('image/jpeg', .84).split(',')[1]
    if (!photo || photo.length > 2_666_664) throw new Error('Fotoğrafı daha küçük bir boyutta seç.')
    return photo
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function uploadCommunityPhoto(questionId, solutionId, photo) {
  return mediaRequest('POST', { questionId, solutionId, photo })
}
