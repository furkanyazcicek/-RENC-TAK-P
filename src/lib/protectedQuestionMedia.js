import { supabase } from './supabaseClient.js'

const BUCKETS = new Set(['question-images', 'academic-question-images'])
const SIGNED_URL_SECONDS = 900

/** Kalıcı adreslerden yalnız bu projeye ait özel medya yolunu çıkarır. */
export function protectedQuestionReference(value, client = supabase) {
  if (!value || typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (url.origin !== new URL(client.supabaseUrl).origin) return null
    const match = url.pathname.match(/^\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/(.*)$/)
    if (!match || !BUCKETS.has(match[1])) return null
    const reference = { bucket: match[1], path: null }
    try {
      const segments = match[2].split('/').map(decodeURIComponent)
      if (segments.every((part) => part && part !== '.' && part !== '..' && !part.includes('/') && !part.includes('\\'))) {
        reference.path = segments.join('/')
      }
    } catch {
      // Bu projedeki geçersiz özel dosya adresi açık URL olarak kullanılmaz.
    }
    return reference
  } catch {
    return null
  }
}

/** İmzalı adresler görüntüleme içindir; tabloya veya tahtaya kaydedilmez. */
export async function signQuestionMediaPath(bucket, path, client = supabase) {
  if (!path || !BUCKETS.has(bucket)) return null
  try {
    const { data, error } = await client.storage.from(bucket).createSignedUrl(path, SIGNED_URL_SECONDS)
    return error ? null : data?.signedUrl ?? null
  } catch {
    return null
  }
}

export async function resolveProtectedQuestionMedia(value, client = supabase) {
  const reference = protectedQuestionReference(value, client)
  if (!reference) return value || null
  return signQuestionMediaPath(reference.bucket, reference.path, client)
}
