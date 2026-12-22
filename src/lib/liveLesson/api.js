/**
 * Canlı Ders — veri erişim katmanı.
 *
 * Bütün Supabase sorguları burada toplanır. Sebebi tek: hangi ekranın
 * hangi kolonu okuduğu tek dosyadan görülebilsin. Özellikle
 * `lesson_private_notes` (öğretmenin özel notu) yalnızca öğretmen
 * fonksiyonlarında geçer; öğrenci ekranlarının çağırdığı hiçbir
 * fonksiyon o tabloya dokunmaz.
 *
 * GÖÇ UYGULANMADIYSA NE OLUR
 * --------------------------
 * `supabase/migration_live_lessons.sql` canlı veritabanına uygulanana
 * kadar bu tablolar yoktur. O durumda sorgular "relation does not exist"
 * hatası döner. `isSchemaMissing()` bunu tanır ve arayüz "veritabanı
 * kurulumu bekleniyor" ekranını gösterir — beyaz ekran veya anlamsız
 * İngilizce hata yerine.
 */
import { supabase } from '../supabaseClient'
import { readAllRows } from '../readAllRows'
import { CLOSED_STATUSES } from './status'
import {
  joinLessonWithCompatibility,
  leaveLessonWithCompatibility,
} from './attendanceCompatibility'
import {
  saveLessonSummaryWithCompatibility,
  submitLessonFeedbackWithCompatibility,
} from './summaryCompatibility'
import {
  isLessonPreview,
  previewBoardPages,
  previewEndLink,
  previewHomeworks,
  previewInvites,
  previewLesson,
  previewLibrary,
  previewMaterials,
  previewSaveBoardPage,
  previewParticipants,
  previewStudentLessons,
  previewStudents,
  previewSummary,
  previewTeacherLessons,
  previewUnlinkedStudents,
} from './preview'

/**
 * GELİŞTİRİCİ ÖNİZLEMESİ
 * ----------------------
 * `isLessonPreview()` yalnızca `npm run dev` altında ve adreste
 * `?onizleme=canli-ders` varken true döner; üretim paketinde
 * `import.meta.env.DEV` sabit `false` olduğu için aşağıdaki dallar ölü
 * koda düşer. Amaç: göç canlı veritabanına uygulanmadan önce ekranların
 * gerçek tarayıcıda görsel olarak doğrulanabilmesi.
 */

/* ------------------------------------------------------------------ */
/*  Hata sınıflandırma                                                 */
/* ------------------------------------------------------------------ */

/** Tablo/fonksiyon henüz veritabanında yok mu? (göç uygulanmamış) */
export function isSchemaMissing(error) {
  if (!error) return false
  const code = error.code ?? ''
  if (code === '42P01' || code === '42883' || code === 'PGRST202' || code === 'PGRST205') return true
  const message = `${error.message ?? ''}`
  return /does not exist|schema cache/i.test(message) && /lesson|teacher_student|teacher_invite/i.test(message)
}

/** Supabase hatasını kullanıcıya gösterilecek Türkçe cümleye çevirir. */
export function humanError(error, fallback = 'İşlem tamamlanamadı.') {
  if (!error) return fallback
  if (isSchemaMissing(error)) {
    return 'Canlı ders altyapısı veritabanında henüz kurulu değil.'
  }
  const message = `${error.message ?? ''}`
  if (/row-level security|permission denied|42501/i.test(message)) {
    return 'Bu işlem için yetkiniz yok.'
  }
  if (/Failed to fetch|NetworkError/i.test(message)) {
    return 'İnternet bağlantısı kurulamadı. Bağlantınızı kontrol edip tekrar deneyin.'
  }
  // RPC'lerimiz zaten Türkçe mesaj atıyor; onları olduğu gibi göster.
  return message || fallback
}

function unwrap({ data, error }, fallback) {
  if (error) throw Object.assign(new Error(humanError(error, fallback)), { cause: error })
  return data
}

/* ------------------------------------------------------------------ */
/*  Öğretmen–öğrenci bağı                                              */
/* ------------------------------------------------------------------ */

export async function fetchMyStudents() {
  if (isLessonPreview()) return previewStudents()
  return unwrap(await supabase.rpc('teacher_student_list'), 'Öğrenci listesi alınamadı.') ?? []
}

export async function fetchMyTeachers() {
  return unwrap(await supabase.rpc('student_teacher_list'), 'Öğretmen listesi alınamadı.') ?? []
}

/**
 * ONAY KUYRUĞU — henüz hiçbir bağı olmayan öğrenciler.
 *
 * Kayıt sayfasından kaydolan bir öğrenci davet bağlantısı kullanmadıysa
 * `teacher_students` tablosunda satırı olmaz ve öğretmen panelinde hiç
 * görünmezdi. Bu liste onları "yeni kayıt" olarak yüzeye çıkarır;
 * öğretmen onaylayana kadar öğrencinin hiçbir verisi açılmaz.
 * Bkz. supabase/migration_yeni_ogrenci_onayi.sql
 */
export async function fetchUnlinkedStudents() {
  if (isLessonPreview()) return previewUnlinkedStudents()
  return unwrap(await supabase.rpc('teacher_unlinked_students'), 'Yeni kayıtlar alınamadı.') ?? []
}

/** Kuyruktaki öğrenciyi listeye al — bağ anında aktifleşir. */
export async function addStudent(studentId) {
  if (isLessonPreview()) return
  unwrap(
    await supabase.rpc('teacher_add_student', { p_student_id: studentId }),
    'Öğrenci listene eklenemedi.'
  )
}

/** "Bana ait değil" — kayıt kuyruktan düşer, veri açılmaz. */
export async function dismissStudent(studentId) {
  if (isLessonPreview()) return
  unwrap(
    await supabase.rpc('teacher_dismiss_student', { p_student_id: studentId }),
    'Kayıt gizlenemedi.'
  )
}

export async function fetchOpenInvites() {
  if (isLessonPreview()) return previewInvites()
  const data = unwrap(
    await supabase
      .from('teacher_invites')
      .select('id, label, token_hint, created_at, expires_at, used_at, used_by, revoked_at')
      .order('created_at', { ascending: false })
      .limit(30),
    'Davetler alınamadı.'
  )
  return data ?? []
}

export async function createInvite({ label, validHours = 72 } = {}) {
  const rows = unwrap(
    await supabase.rpc('teacher_create_invite', { p_label: label ?? null, p_valid_hours: validHours }),
    'Davet bağlantısı oluşturulamadı.'
  )
  return Array.isArray(rows) ? rows[0] : rows
}

export async function revokeInvite(inviteId) {
  unwrap(await supabase.rpc('teacher_revoke_invite', { p_invite_id: inviteId }), 'Davet iptal edilemedi.')
}

export async function endLink(linkId) {
  if (isLessonPreview()) return previewEndLink(linkId)
  unwrap(await supabase.rpc('end_teacher_student_link', { p_link_id: linkId }), 'Bağlantı sonlandırılamadı.')
}

export async function previewInvite(token) {
  if (isLessonPreview()) {
    return { ok: true, code: null, message: null, teacher_name: 'Furkan Talha Yazçiçek', already_linked: false }
  }
  const rows = unwrap(await supabase.rpc('teacher_invite_preview', { p_token: token }), 'Davet okunamadı.')
  return Array.isArray(rows) ? rows[0] : rows
}

export async function respondInvite(token, accept) {
  const rows = unwrap(
    await supabase.rpc('student_respond_teacher_invite', { p_token: token, p_accept: accept }),
    'Davet yanıtlanamadı.'
  )
  return Array.isArray(rows) ? rows[0] : rows
}

/* ------------------------------------------------------------------ */
/*  Dersler                                                            */
/* ------------------------------------------------------------------ */

/**
 * Ders satırının ORTAK alanları. `teacher_note` diye bir kolon YOKTUR —
 * öğretmenin özel notu ayrı tabloda durur (bkz. migration §4b).
 */
const SESSION_COLUMNS = `
  id, teacher_id, student_id, title, subject, topic,
  scheduled_start, scheduled_end, time_zone, status, agenda, prep_note,
  provider, provider_room_id, started_at, ended_at, cancel_reason,
  created_at, updated_at
`

/** Öğretmenin dersleri; karşı taraf öğrencinin adıyla birlikte. */
export async function fetchTeacherLessons({ from, to, limit = 100 } = {}) {
  if (isLessonPreview()) return previewTeacherLessons()
  return fetchLessonList('student', from, to, limit)
}

export async function fetchStudentLessons({ from, to, limit = 100 } = {}) {
  if (isLessonPreview()) return previewStudentLessons()
  return fetchLessonList('teacher', from, to, limit)
}

async function fetchLessonList(counterpart, from, to, limit) {
  const createQuery = () => {
    let query = supabase.from('lesson_sessions')
      .select(`${SESSION_COLUMNS}, ${counterpart}:profiles!lesson_sessions_${counterpart}_id_fkey(id, full_name)`)
      .order('scheduled_start', { ascending: true }).order('id')
    if (from) query = query.gte('scheduled_start', from)
    if (to) query = query.lte('scheduled_start', to)
    return query
  }
  const result = limit === null ? await readAllRows(createQuery) : await createQuery().limit(limit)
  return unwrap(result, 'Dersler alınamadı.') ?? []
}

export async function hasStudentLessonHistory(studentId) {
  const cutoff = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const rows = unwrap(await supabase.from('lesson_sessions').select('id')
    .eq('student_id', studentId)
    .or(`status.in.(${CLOSED_STATUSES.join(',')}),scheduled_end.lte.${cutoff}`)
    .limit(1), 'Ders geçmişi alınamadı.')
  return Boolean(rows?.length)
}

export async function hasLessonBoardPages(sessionId) {
  if (isLessonPreview()) return Boolean(previewBoardPages(sessionId)?.length)
  const { count, error } = await supabase.from('lesson_board_pages')
    .select('page_index', { count: 'exact', head: true }).eq('lesson_session_id', sessionId)
  if (error) throw error
  return count > 0
}

/** Tek ders — her iki rol de çağırabilir, RLS zaten sınırlar. */
export async function fetchLesson(sessionId) {
  if (isLessonPreview()) return previewLesson(sessionId)
  const { data, error } = await supabase
    .from('lesson_sessions')
    .select(`
      ${SESSION_COLUMNS},
      teacher:profiles!lesson_sessions_teacher_id_fkey(id, full_name),
      student:profiles!lesson_sessions_student_id_fkey(id, full_name)
    `)
    .eq('id', sessionId)
    .maybeSingle()

  if (error) throw Object.assign(new Error(humanError(error, 'Ders alınamadı.')), { cause: error })
  return data
}

export async function createLesson(payload) {
  const data = unwrap(
    await supabase
      .from('lesson_sessions')
      // provider_room_id sunucudaki tetikleyici tarafından üretilir; buraya
      // yazdığımız değer yok sayılır. NOT NULL kısıtı için yer tutucu geçiyoruz.
      .insert({ ...payload, provider_room_id: 'server-generated' })
      .select(SESSION_COLUMNS)
      .single(),
    'Ders oluşturulamadı.'
  )
  return data
}

/**
 * "Hemen ders başlat" — Zoom'daki anlık toplantının karşılığı.
 *
 * Planlama formundan geçmez: dersi ŞİMDİ başlatır ve odayı doğrudan
 * açar (`lobby_open`). Öğrenci bağlantıya dokunduğu anda girebilsin
 * diye durum `scheduled` bırakılmaz — aksi hâlde öğrenci "oda henüz
 * açılmadı" duvarına çarpardı.
 */
export async function createInstantLesson({ teacherId, studentId, title, minutes = 60, subject = null }) {
  if (isLessonPreview()) return previewLesson('onizleme')
  const start = new Date()
  const end = new Date(start.getTime() + Math.max(15, minutes) * 60000)
  return createLesson({
    teacher_id: teacherId,
    student_id: studentId,
    title: title?.trim() || 'Hızlı ders',
    subject,
    scheduled_start: start.toISOString(),
    scheduled_end: end.toISOString(),
    status: 'lobby_open',
  })
}

export async function updateLesson(sessionId, patch) {
  return unwrap(
    await supabase.from('lesson_sessions').update(patch).eq('id', sessionId).select(SESSION_COLUMNS).single(),
    'Ders güncellenemedi.'
  )
}

export async function deleteLesson(sessionId) {
  unwrap(await supabase.from('lesson_sessions').delete().eq('id', sessionId), 'Ders silinemedi.')
}

export async function setLessonStatus(sessionId, status, reason = null) {
  if (isLessonPreview()) return status
  return unwrap(
    await supabase.rpc('lesson_set_status', { p_session: sessionId, p_status: status, p_reason: reason }),
    'Ders durumu değiştirilemedi.'
  )
}

/** Öğretmenin ve öğrencinin takviminde çakışma var mı? */
export async function checkConflicts({ studentId, start, end, excludeId = null }) {
  const rows = unwrap(
    await supabase.rpc('lesson_conflicts', {
      p_student: studentId,
      p_start: start,
      p_end: end,
      p_exclude: excludeId,
    }),
    'Çakışma kontrolü yapılamadı.'
  )
  const row = Array.isArray(rows) ? rows[0] : rows
  return { teacherBusy: Boolean(row?.teacher_busy), studentBusy: Boolean(row?.student_busy) }
}

/* ------------------------------------------------------------------ */
/*  Öğretmenin özel notu — YALNIZCA öğretmen çağırır                    */
/* ------------------------------------------------------------------ */

export async function fetchPrivateNote(sessionId) {
  if (isLessonPreview()) return { lesson_session_id: sessionId, prep_note: 'Sınav kaygısı yüksek, tempoyu yükseltme.', outcome_note: '' }
  const { data, error } = await supabase
    .from('lesson_private_notes')
    .select('lesson_session_id, prep_note, outcome_note, updated_at')
    .eq('lesson_session_id', sessionId)
    .maybeSingle()
  if (error) throw Object.assign(new Error(humanError(error, 'Özel not alınamadı.')), { cause: error })
  return data
}

export async function savePrivateNote(sessionId, teacherId, patch) {
  unwrap(
    await supabase
      .from('lesson_private_notes')
      .upsert(
        { lesson_session_id: sessionId, teacher_id: teacherId, ...patch, updated_at: new Date().toISOString() },
        { onConflict: 'lesson_session_id' }
      ),
    'Özel not kaydedilemedi.'
  )
}

/* ------------------------------------------------------------------ */
/*  Katılım                                                            */
/* ------------------------------------------------------------------ */

function durableLessonAction(kind, sessionId) {
  const key = `drkoc:academic-lesson-action:v1:${kind}:${sessionId}`
  try {
    const existing = localStorage.getItem(key)
    if (existing) return { key, id: existing }
    const id = crypto.randomUUID(); localStorage.setItem(key, id); return { key, id }
  } catch { return { key: null, id: crypto.randomUUID() } }
}

function clearLessonAction(action) {
  if (action.key) try { localStorage.removeItem(action.key) } catch { /* depolama kapalı olabilir */ }
}

export async function joinLesson(sessionId) {
  if (isLessonPreview()) return { participant_role: 'teacher', lesson_status: 'live' }
  const action = durableLessonAction('join', sessionId)
  const result = unwrap(
    await joinLessonWithCompatibility(
      (name, params) => supabase.rpc(name, params),
      sessionId,
      action.id
    ),
    'Derse katılınamadı.'
  )
  if (!['created', 'duplicate', 'no_change'].includes(result?.status)) throw new Error('Derse katılınamadı.')
  clearLessonAction(action)
  return result
}

export async function leaveLesson(sessionId, seconds) {
  if (isLessonPreview()) return
  // Ayrılış kaydı en iyi çabadır: sekme kapanırken hata çıkarsa kullanıcıya
  // gösterecek ekran zaten yok, ama süre kaydı da kritik değil.
  const action = durableLessonAction('leave', sessionId)
  const safeSeconds = Math.max(0, Math.round(seconds || 0))
  const { data, error } = await leaveLessonWithCompatibility(
    (name, params) => supabase.rpc(name, params),
    sessionId,
    safeSeconds,
    action.id
  )
  // Eski RPC void döner; hatasız tamamlanması da kalıcı eylemi temizler.
  if (!error && (!data || ['created', 'duplicate', 'no_change'].includes(data?.status))) clearLessonAction(action)
  if (error) console.warn('Ders ayrılış kaydı yazılamadı:', error.message)
}

export async function fetchParticipants(sessionId) {
  if (isLessonPreview()) return previewParticipants()
  const data = unwrap(
    await supabase
      .from('lesson_participants')
      .select('id, user_id, role, first_joined_at, last_left_at, total_seconds, reconnect_count, attended')
      .eq('lesson_session_id', sessionId),
    'Katılım bilgisi alınamadı.'
  )
  return data ?? []
}

/* ------------------------------------------------------------------ */
/*  Materyaller                                                        */
/* ------------------------------------------------------------------ */

export async function fetchMaterials(sessionId) {
  if (isLessonPreview()) return previewMaterials()
  const data = unwrap(
    await supabase
      .from('lesson_materials')
      .select('id, kind, title, ref_id, ref_slug, url, meta, order_index, visible_to_student, added_by, created_at')
      .eq('lesson_session_id', sessionId)
      .order('order_index', { ascending: true }),
    'Materyaller alınamadı.'
  )
  return data ?? []
}

export async function addMaterial(sessionId, userId, material) {
  return unwrap(
    await supabase
      .from('lesson_materials')
      .insert({ lesson_session_id: sessionId, added_by: userId, ...material })
      .select('id, kind, title, ref_id, ref_slug, url, meta, order_index, visible_to_student, added_by, created_at')
      .single(),
    'Materyal eklenemedi.'
  )
}

export async function updateMaterial(materialId, patch) {
  unwrap(await supabase.from('lesson_materials').update(patch).eq('id', materialId), 'Materyal güncellenemedi.')
}

export async function removeMaterial(materialId) {
  unwrap(await supabase.from('lesson_materials').delete().eq('id', materialId), 'Materyal kaldırılamadı.')
}

/* ------------------------------------------------------------------ */
/*  Öğretmen materyal kitaplığı (kalıcı, derse bağlı değil)            */
/* ------------------------------------------------------------------ */

const LIBRARY_COLUMNS = 'id, kind, title, url, subject, topic, meta, pinned, last_used_at, created_at'

export async function fetchTeacherLibrary({ search = '', limit = 60 } = {}) {
  if (isLessonPreview()) return previewLibrary()
  let query = supabase
    .from('teacher_materials')
    .select(LIBRARY_COLUMNS)
    .order('pinned', { ascending: false })
    .order('last_used_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(limit)
  if (search.trim()) query = query.ilike('title', `%${search.trim()}%`)
  return unwrap(await query, 'Kitaplık alınamadı.') ?? []
}

export async function addToTeacherLibrary(teacherId, material) {
  return unwrap(
    await supabase
      .from('teacher_materials')
      .insert({ teacher_id: teacherId, ...material })
      .select(LIBRARY_COLUMNS)
      .single(),
    'Materyal kitaplığa eklenemedi.'
  )
}

export async function updateLibraryMaterial(id, patch) {
  unwrap(await supabase.from('teacher_materials').update(patch).eq('id', id), 'Materyal güncellenemedi.')
}

export async function removeLibraryMaterial(id) {
  unwrap(await supabase.from('teacher_materials').delete().eq('id', id), 'Materyal silinemedi.')
}

/** Derste kullanılınca listenin başına gelsin. */
export async function touchLibraryMaterial(id) {
  const { error } = await supabase
    .from('teacher_materials')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', id)
  if (error) console.warn('Kitaplık kullanım zamanı yazılamadı:', error.message)
}

/* ------------------------------------------------------------------ */
/*  Tahta                                                              */
/* ------------------------------------------------------------------ */

export async function fetchBoardPages(sessionId) {
  if (isLessonPreview()) return previewBoardPages(sessionId)
  const data = unwrap(
    await supabase
      .from('lesson_board_pages')
      .select('page_index, background, content, updated_at, updated_by')
      .eq('lesson_session_id', sessionId)
      .order('page_index', { ascending: true }),
    'Tahta yüklenemedi.'
  )
  return data ?? []
}

export async function saveBoardPage(sessionId, pageIndex, content, background = {}) {
  if (isLessonPreview()) return previewSaveBoardPage(sessionId, pageIndex, content, background)
  unwrap(
    await supabase.rpc('lesson_board_save', {
      p_session: sessionId,
      p_page: pageIndex,
      p_content: content,
      p_background: background,
    }),
    'Tahta kaydedilemedi.'
  )
}

/* ------------------------------------------------------------------ */
/*  Ders sonu özeti                                                    */
/* ------------------------------------------------------------------ */

const SUMMARY_COLUMNS = `
  lesson_session_id, teacher_id, student_id, covered_topics, public_note,
  next_goal, board_image_url, student_feedback, student_feedback_at,
  shared_with_student, completed_at, updated_at
`

export async function fetchSummary(sessionId) {
  if (isLessonPreview()) return previewSummary(sessionId)
  const { data, error } = await supabase
    .from('lesson_summaries')
    .select(SUMMARY_COLUMNS)
    .eq('lesson_session_id', sessionId)
    .maybeSingle()
  if (error) throw Object.assign(new Error(humanError(error, 'Ders özeti alınamadı.')), { cause: error })
  return data
}

export async function saveSummary(sessionId, { teacherId, studentId, ...patch }) {
  if (isLessonPreview()) return { lesson_session_id: sessionId, teacher_id: teacherId, student_id: studentId, ...patch }
  const legacyRow = {
    lesson_session_id: sessionId,
    teacher_id: teacherId,
    student_id: studentId,
    ...patch,
    updated_at: new Date().toISOString(),
  }
  const response = await saveLessonSummaryWithCompatibility(
    () => supabase.rpc('save_academic_lesson_summary', {
      p_session_id: sessionId,p_covered_topics: patch.covered_topics ?? null,p_public_note: patch.public_note ?? null,
      p_next_goal: patch.next_goal ?? null,p_board_image_url: patch.board_image_url ?? null,
      p_board_snapshot: patch.board_snapshot ?? null,p_shared_with_student: patch.shared_with_student === true,
      p_client_action_id: crypto.randomUUID(),
    }),
    () => supabase
      .from('lesson_summaries')
      .upsert(legacyRow, { onConflict: 'lesson_session_id' })
      .select(SUMMARY_COLUMNS)
      .single()
  )
  const result = unwrap(response, 'Ders özeti kaydedilemedi.')
  if (!['created', 'duplicate', 'no_change'].includes(result?.status)) throw new Error('Ders özeti kaydedilemedi.')
  return result.record ?? { lesson_session_id: sessionId, ...patch }
}

export async function submitStudentFeedback(sessionId, feedback) {
  const result = unwrap(
    await submitLessonFeedbackWithCompatibility(
      () => supabase.rpc('feedback_academic_lesson_summary', {
        p_session_id: sessionId,
        p_feedback: feedback,
        p_client_action_id: crypto.randomUUID(),
      }),
      () => supabase.rpc('lesson_student_feedback', { p_session: sessionId, p_feedback: feedback })
    ),
    'Geri bildirim kaydedilemedi.'
  )
  if (!['created', 'duplicate', 'no_change'].includes(result?.status)) throw new Error('Geri bildirim kaydedilemedi.')
}

/** Öğrencinin ders geçmişi — paylaşılmış özetler. */
export async function fetchStudentSummaries(limit = 20) {
  const data = unwrap(
    await supabase
      .from('lesson_summaries')
      .select(`${SUMMARY_COLUMNS}, lesson:lesson_sessions!inner(id, title, subject, topic, scheduled_start, status)`)
      .eq('shared_with_student', true)
      .order('updated_at', { ascending: false })
      .limit(limit),
    'Ders özetleri alınamadı.'
  )
  return data ?? []
}

/* ------------------------------------------------------------------ */
/*  Derse bağlı ödevler                                                */
/* ------------------------------------------------------------------ */

export async function fetchLessonHomeworks(sessionId) {
  if (isLessonPreview()) return previewHomeworks(sessionId)
  const data = unwrap(
    await supabase
      .from('homeworks')
      .select('id, title, description, due_date, status')
      .eq('lesson_session_id', sessionId)
      .order('created_at', { ascending: false }),
    'Ödevler alınamadı.'
  )
  return data ?? []
}

export async function createLessonHomework({ sessionId, studentId, teacherId, title, description, dueDate }) {
  const result = unwrap(await supabase.rpc('assign_academic_homework', {
    p_student_id: studentId,p_title: title,p_description: description || null,p_due_date: dueDate || null,
    p_lesson_session_id: sessionId,p_client_action_id: crypto.randomUUID(),
  }), 'Ödev oluşturulamadı.')
  if (!['created', 'duplicate', 'no_change'].includes(result?.status)) throw new Error('Ödev oluşturulamadı.')
  return result
}
