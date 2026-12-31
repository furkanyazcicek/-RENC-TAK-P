import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import sharp from 'sharp'
import { authenticate, authenticateTeacher } from './_lib/auth.js'
import { config } from './_lib/config.js'

const BUCKET = 'community-media'
const MAX_BYTES = 2_000_000
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function encodeCommunityPhoto(input) {
  if (!Buffer.isBuffer(input) || input.length === 0 || input.length > MAX_BYTES) {
    throw new Error('Görsel en çok 2 MB olabilir.')
  }
  const decoder = sharp(input, { limitInputPixels: 24_000_000, failOn: 'error', animated: false })
  const meta = await decoder.metadata()
  if (!['jpeg', 'png', 'webp'].includes(meta.format) || (meta.pages ?? 1) !== 1) {
    throw new Error('Tek kare JPG, PNG veya WebP görseli seç.')
  }
  // Yeniden kodlama EXIF, konum ve diğer kaynak üst bilgilerini taşımaz.
  const output = await decoder.rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#ffffff' }).jpeg({ quality: 85, mozjpeg: true }).toBuffer()
  if (output.length > MAX_BYTES) throw new Error('Görseli daha küçük bir boyutta tekrar seç.')
  return output
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ error: 'Geçersiz istek.' })
  const student = await authenticate(req)
  const auth = student.ok ? student : req.method === 'GET' ? await authenticateTeacher(req) : student
  if (!auth.ok) return res.status(auth.status).json({ error: 'Oturum veya erişim yetkisi gerekli.' })
  const mediaSecret = process.env.COMMUNITY_MEDIA_SUPABASE_SECRET
  if (!mediaSecret) return res.status(503).json({ error: 'Görsel hizmeti şu anda kullanılamıyor.' })
  const admin = createClient(config.supabaseUrl, mediaSecret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const storage = admin.storage.from(BUCKET)
  const input = req.method === 'GET' ? req.query : req.body
  if (req.method === 'GET' && input?.health === '1') {
    const {data: status,error: statusError}=await auth.supabase.rpc('community_pilot_status')
    if(statusError||!status?.mediaEnabled||!(status.moderator||status.emailConfirmed&&status.role==='student'))return res.status(403).json({error:'Görsel erişimi yok.'})
    const bucket=await admin.storage.getBucket(BUCKET)
    if(bucket.error||bucket.data?.public!==false)return res.status(503).json({error:'Görsel hizmeti şu anda kullanılamıyor.'})
    return res.status(200).json({available:true})
  }
  const questionId = input?.questionId
  const solutionId = input?.solutionId || null
  if (typeof questionId !== 'string' || !UUID.test(questionId) || (solutionId && (typeof solutionId !== 'string' || !UUID.test(solutionId)))) {
    return res.status(400).json({ error: 'Geçersiz içerik kimliği.' })
  }
  const { data: access, error } = await auth.supabase.rpc('community_media_access', {
    p_question: questionId, p_solution: solutionId, p_upload: req.method === 'POST',
  })
  if (error || !access) return res.status(403).json({ error: 'Bu görsele erişim yok.' })
  if (req.method === 'GET') {
    if (!access.ready || !access.path) return res.status(404).json({ error: 'Görsel hazır değil.' })
    const signed = await storage.createSignedUrl(access.path, 60)
    if (signed.error || !signed.data?.signedUrl) return res.status(503).json({ error: 'Görsel yüklenemedi.' })
    return res.status(200).json({ url: signed.data.signedUrl })
  }
  // Aynı gönderinin tekrar denenmesi yeni bir görsel oluşturmaz.
  if (access.ready) return res.status(200).json({ ready: true, status: access.status })
  const encoded = input?.photo
  if (typeof encoded !== 'string' || encoded.length > Math.ceil(MAX_BYTES / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    return res.status(400).json({ error: 'Geçersiz görsel.' })
  }
  let output
  try { output = await encodeCommunityPhoto(Buffer.from(encoded, 'base64')) }
  catch { return res.status(400).json({ error: 'Görsel okunamadı. En çok 2 MB, tek kare JPG, PNG veya WebP seç.' }) }
  const path = randomUUID() + '.jpg'
  const upload = await storage.upload(path, output, { contentType: 'image/jpeg', upsert: false })
  if (upload.error) return res.status(503).json({ error: 'Görsel kaydedilemedi. Tekrar dene.' })
  const attached = await admin.rpc('community_media_attach', {
    p_actor: auth.user.id, p_question: questionId, p_solution: solutionId, p_path: path,
  })
  if (attached.error) {
    // Bağlama sonrası ağ hatasında önce sunucudan sonucu doğrula.
    const check = await auth.supabase.rpc('community_media_access', { p_question: questionId, p_solution: solutionId, p_upload: true })
    if (check.data?.path === path) return res.status(200).json({ ready: true, status: check.data.status })
    if (!check.error) await storage.remove([path])
    if (check.data?.ready) return res.status(200).json({ ready: true, status: check.data.status })
    return res.status(503).json({ error: 'Görsel bağlanamadı. Tekrar dene.' })
  }
  return res.status(200).json({ ready: true, status: attached.data?.status })
}
