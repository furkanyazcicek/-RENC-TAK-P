// Aşama 1: merkezi ürün kapsamı. Bu karar bir erişim/paket yetkisi değil;
// gerçek kayıt erişimini mevcut Supabase RLS ve oturum doğrulaması korur.
export const MODULES = Object.freeze({
  home: { paths: ['/anasayfa'], student: true },
  tracking: { paths: ['/gunluk-takip'], student: true },
  analysis: { paths: ['/analiz', '/denemeler'], student: true },
  questions: { paths: ['/sorular'], student: true },
  notebooks: { paths: ['/defterim'], student: true },
  account: { paths: ['/profil', '/update-password'], student: true },
  aiSolve: { paths: ['/soru-coz'], student: false, api: false },
  aiCoach: { paths: ['/ai-koc', '/ucretsiz-koc'], student: false, api: false },
  lessonLibrary: { paths: ['/kutuphane/notlar', '/notlar', '/ders-notu-onizleme'], student: false, teacher: true },
  questionLibrary: { paths: ['/kutuphane/sorular', '/notlar/test', '/soru-bankasi-onizleme'], student: false, teacher: true },
  library: { paths: ['/kutuphane'], student: false, teacher: true },
  english: { paths: ['/ingilizce'], student: false, teacher: true },
  german: { paths: ['/almanca'], student: false, teacher: true },
  french: { paths: ['/fransizca'], student: false, teacher: true },
  spanish: { paths: ['/ispanyolca'], student: false, teacher: true },
  historyAtlas: { paths: ['/tarih-atlasi'], student: false, teacher: true },
  geometryPilot: { paths: ['/geometri-pilot'], student: false, teacher: true },
  chemistryAtlas: { paths: ['/kimya-atlasi'], student: false, teacher: true },
  physicsAtlas: { paths: ['/fizik-atlasi'], student: false, teacher: true },
  biologyAtlas: { paths: ['/biyoloji-atlasi'], student: false, teacher: true },
  geographyAtlas: { paths: ['/cografya-atlasi'], student: false, teacher: true },
  sultanAtlas: { paths: ['/osmanli-padisahlari'], student: false, teacher: true },
  liveLessons: { paths: ['/canli-dersler', '/canli-ders'], student: false, teacher: true, privateLesson: true },
  lessonArchive: { paths: ['/ders-gecmisi'], student: true },
  homework: { paths: ['/odevler'], student: false, teacher: true, parent: true, privateLesson: true },
  messages: { paths: ['/mesajlar'], student: false, teacher: true, parent: true, privateLesson: true },
  privateLessons: { paths: ['/ozel-ders'], student: false, privateLesson: true },
  experience: { paths: ['/deneyim'], student: false, teacher: true },
  social: { paths: ['/sosyal'], student: false, teacher: true },
  community: { paths: ['/topluluk'], student: true, teacher: true },
  communityPreview: { paths: ['/topluluk-onizleme'], student: false },
  narration: { paths: [], api: false },
  lessonGeneration: { paths: [], api: false },
})

const matches = (path, pathname) => path === pathname || pathname.startsWith(path + '/')
export function moduleForPath(pathname) {
  // React Router çözümlenmiş rota parçalarını eşleştirir; kodlanmış
  // karakterler kapsam denetimini atlayamamalı.
  let decoded = pathname
  try { decoded = pathname.split('/').map(segment => decodeURIComponent(segment).replaceAll('/', '%2F')).join('/') } catch { /* geçersiz URL normal rota eşleşmesine bırakılır */ }
  const path = decoded.toLowerCase().replace(/\/+$/, '') || '/'
  let match = null
  let length = 0
  for (const [id, module] of Object.entries(MODULES)) {
    for (const prefix of module.paths) {
      if (prefix.length > length && matches(prefix, path)) {
        match = id
        length = prefix.length
      }
    }
  }
  return match
}

export function studentModuleEnabled(id) {
  return MODULES[id]?.student === true
}

export function hasPrivateLessonAccess(rows) {
  return Array.isArray(rows) && rows.some(row => row?.status === 'active' && Boolean(row.teacher_id))
}

export function lessonArchiveRedirect(pathname) {
  if (/^\/canli-dersler\/?$/i.test(pathname)) return '/ders-gecmisi'
  const summary = pathname.match(/^\/canli-ders\/([^/]+)\/ozet\/?$/i)
  return summary ? `/ders-gecmisi/${summary[1]}` : null
}

// Bilinmeyen yol bir modül hakkı değildir; normal rota/rol koruması çalışır.
// Ayrı özel ders kapsamı yalnız sunucudan doğrulanan ilişkiyle açılır.
export function moduleAccess(id, role, linked = false) {
  if (!id || !MODULES[id]) return 'normal'
  const module = MODULES[id]
  if (role === 'student') {
    if (module.student) return 'normal'
    if (module.privateLesson) return linked ? 'normal' : 'private'
    return 'blocked'
  }
  if (role === 'teacher' && (module.teacher || module.student)) return 'normal'
  if (role === 'parent' && (module.parent || id === 'account')) return 'normal'
  // Core rotalar kendi ProtectedRoute bileşenlerinde giriş doğrular.
  if (!role && module.student) return 'normal'
  return 'blocked'
}

export function moduleApiEnabled(id) {
  return MODULES[id]?.api === true
}

// Öğrenci çekirdeğinde gerçek öğretmen çözümü bildirimi korunur.
// Özel ders alanında öğretmen mesajı ve ödev bildirimi de açılır.
export function studentNotificationKinds(privateArea = false) {
  return privateArea ? ['question_replied', 'message', 'homework_assigned'] : ['question_replied']
}
