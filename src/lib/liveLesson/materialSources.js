/**
 * Canlı derste açılabilecek MATERYAL KAYNAKLARI.
 *
 * Hepsi mevcut DRKOÇ verisidir; canlı ders için yeni bir içerik deposu
 * kurulmadı. Öğretmen dersin ortasında "şu soruyu açalım" dediğinde
 * öğrencinin gerçek sorusu gelir.
 *
 * VERİ SIZINTISI KORUMASI
 * -----------------------
 * Öğrenciye özel kaynaklar (`questions`, `exams`) DAİMA
 * `.eq('student_id', studentId)` ile çekilir ve `studentId` her zaman
 * DERSİN öğrencisidir. Başka bir öğrencinin sorusunu bu derse taşımak
 * mümkün değildir; RLS de aynı sınırı bağımsız uygular.
 */
import { supabase } from '../supabaseClient'

/** Etkileşimli atlaslar — kod içinde tanımlı, veritabanında değil. */
export const ATLAS_MATERIALS = [
  { slug: 'tarih-atlasi', title: 'Etkileşimli Tarih Atlası', subject: 'Tarih', url: '/tarih-atlasi' },
  { slug: 'kimya-atlasi', title: 'Kimya Atlası', subject: 'Kimya', url: '/kimya-atlasi' },
  { slug: 'fizik-atlasi', title: 'Fizik Atlası', subject: 'Fizik', url: '/fizik-atlasi' },
  { slug: 'biyoloji-atlasi', title: 'Biyoloji Atlası', subject: 'Biyoloji', url: '/biyoloji-atlasi' },
  { slug: 'cografya-atlasi', title: 'Coğrafya Atlası', subject: 'Coğrafya', url: '/cografya-atlasi' },
  { slug: 'osmanli-padisahlari', title: 'Osmanlı Padişahları Geçidi', subject: 'Tarih', url: '/osmanli-padisahlari' },
]

/** Öğrencinin öğretmene gönderdiği, henüz çözülmemiş sorular. */
export async function fetchStudentQuestions(studentId, { limit = 40 } = {}) {
  const columns = 'id, content, image_url, subject, topic, status, created_at'
  const load = (selection) => supabase
    .from('questions')
    .select(selection)
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(limit)
  let { data, error } = await load(`${columns}, image_path`)
  if (error?.code === '42703' || error?.code === 'PGRST204') {
    ;({ data, error } = await load(columns))
  }
  if (error) throw error
  return (data ?? []).map((q) => {
    const imageUrl = q.image_path
      ? supabase.storage.from('academic-question-images').getPublicUrl(q.image_path).data.publicUrl
      : q.image_url ?? null
    return {
      key: `question:${q.id}`,
      kind: 'question',
      refId: q.id,
      title: q.content?.slice(0, 90) || 'Görselli soru',
      subtitle: [q.subject, q.topic].filter(Boolean).join(' · ') || 'Konu belirtilmemiş',
      badge: q.status,
      url: imageUrl,
      imageUrl,
    }
  })
}

/** Öğrencinin branş denemelerindeki yanlış yaptığı konular. */
export async function fetchStudentMistakes(studentId, { limit = 40 } = {}) {
  const { data, error } = await supabase
    .from('exams')
    .select('id, subject, topic, correct, incorrect, empty, exam_date')
    .eq('student_id', studentId)
    .order('exam_date', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? [])
    .filter((e) => (e.incorrect ?? 0) > 0)
    .map((e) => ({
      key: `exam_mistake:${e.id}`,
      kind: 'exam_mistake',
      refId: e.id,
      title: `${e.topic}${e.subject ? ` (${e.subject})` : ''}`,
      subtitle: `${e.incorrect} yanlış · ${e.correct ?? 0} doğru`,
      badge: new Date(e.exam_date).toLocaleDateString('tr-TR'),
      meta: { correct: e.correct, incorrect: e.incorrect, empty: e.empty, date: e.exam_date },
    }))
}

/** Ders kütüphanesindeki notlar. */
export async function fetchLibraryNotes({ search = '', limit = 40 } = {}) {
  let query = supabase
    .from('library_notes')
    .select('id, title, file_url, file_type, topic:library_topics(name, subject:library_subjects(name, exam_type))')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (search.trim()) query = query.ilike('title', `%${search.trim()}%`)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map((n) => ({
    key: `library:${n.id}`,
    kind: n.file_type === 'pdf' ? 'pdf' : n.file_type === 'image' ? 'image' : 'library',
    refId: n.id,
    title: n.title,
    subtitle: [n.topic?.subject?.exam_type, n.topic?.subject?.name, n.topic?.name].filter(Boolean).join(' · '),
    url: n.file_url ?? `/kutuphane/notlar/ders/${n.id}`,
    imageUrl: n.file_type === 'image' ? n.file_url : null,
  }))
}

export function atlasMaterials(search = '') {
  const q = search.trim().toLocaleLowerCase('tr-TR')
  return ATLAS_MATERIALS.filter((a) => !q || a.title.toLocaleLowerCase('tr-TR').includes(q)).map((a) => ({
    key: `atlas:${a.slug}`,
    kind: 'atlas',
    refSlug: a.slug,
    title: a.title,
    subtitle: a.subject,
    url: a.url,
  }))
}

/**
 * Öğretmenin bilgisayarından tahtaya/derse görsel veya PDF yüklemesi.
 * Mevcut `question-images` kovası kullanılır. Canlı ders dosyaları kendi klasörüne
 * konur ki soru fotoğraflarıyla karışmasın.
 */
/**
 * Yükleme sınırı.
 *
 * Supabase'in ücretsiz planında dosya başına üst sınır 50 MB'dır; bunun
 * üzerini istemcide engellemek, kullanıcıyı 40 MB yükledikten sonra
 * sunucudan gelen İngilizce bir hatayla karşılaşmaktan kurtarır.
 * Plan yükseltilir veya kovaya ayrı bir sınır tanımlanırsa bu sayı da
 * güncellenmelidir (bkz. docs/canli-ders.md).
 */
export const MAX_UPLOAD_MB = 50

export function formatFileSize(bytes) {
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${mb.toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export async function uploadLessonFile(sessionId, file) {
  const extension = (file.name.split('.').pop() ?? 'bin').toLowerCase()
  const path = `canli-ders/${sessionId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`
  const { error } = await supabase.storage.from('question-images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  })

  if (error) {
    // Sunucunun İngilizce hatası kullanıcıya gösterilmez; ne olduğunu ve
    // ne yapması gerektiğini Türkçe söyleyen bir hata fırlatılır.
    const raw = `${error.message ?? ''} ${error.statusCode ?? ''}`
    if (/413|exceeded the maximum|too large/i.test(raw)) {
      throw new Error(
        `Dosya sunucunun kabul ettiği boyutu aşıyor (üst sınır ${MAX_UPLOAD_MB} MB). ` +
          'PDF’i sıkıştırıp tekrar deneyin.'
      )
    }
    if (/Bucket not found|NoSuchBucket/i.test(raw)) {
      throw new Error('Dosya deposu bulunamadı. Bu bir kurulum eksiği; geliştiriciye bildirin.')
    }
    if (/row-level security|Unauthorized|403/i.test(raw)) {
      throw new Error('Dosya yükleme yetkiniz yok. Oturumunuz düşmüş olabilir, sayfayı yenileyin.')
    }
    throw new Error('Dosya yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.')
  }

  const { data } = supabase.storage.from('question-images').getPublicUrl(path)
  return data.publicUrl
}
