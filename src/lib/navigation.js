import { moduleForPath, studentModuleEnabled } from './productScope.js'
import {
  BookOpenText,
  CalendarCheck2,
  ChartNoAxesCombined,
  CircleHelp,
  ClipboardCheck,
  Crosshair,
  House,
  Languages,
  LayoutDashboard,
  MessageSquareText,
  NotebookPen,
  RadioTower,
  ScanSearch,
  Users,
  WandSparkles,
} from 'lucide-react'

/**
 * Uygulamanın gezinme haritası — TEK KAYNAK.
 *
 * Sidebar (masaüstü), alt gezinme çubuğu (mobil) ve profil menüsü aynı
 * listeden beslenir; bir sekme eklendiğinde üç yerde birden güncellemek
 * gerekmez. Rotalar değiştirilmedi, yalnızca tek yerde toplandı.
 *
 * `short` alanı mobil alt çubuk içindir: orada 1–2 kelimeden uzun etiket
 * taşar. `primary: true` olanlar alt çubukta doğrudan görünür, kalanlar
 * "Menü" çekmecesine düşer.
 */

export const ALL_STUDENT_NAV = [
  // Anasayfa kasten ilk sırada: öğrenci girişte grafik duvarına değil,
  // "bugün ne yapmalıyım" sorusunun yanıtına düşer. Grafikler /analiz'de.
  { to: '/anasayfa', label: 'Anasayfa', short: 'Anasayfa', Icon: House, tone: 'coral', primary: true },
  { to: '/soru-coz', label: 'AI Soru Çöz', short: 'Soru Çöz', Icon: ScanSearch, tone: 'sky', primary: true },
  { to: '/ai-koc', label: 'AI Koç', short: 'AI Koç', Icon: WandSparkles, tone: 'amber', primary: true },
  { to: '/analiz', label: 'Analiz', short: 'Analiz', Icon: ChartNoAxesCombined, tone: 'teal', primary: true },
  {
    to: '/gunluk-takip',
    label: 'Günlük Çalışma Takibi',
    short: 'Takip',
    Icon: CalendarCheck2,
    tone: 'sage',
  },
  { to: '/canli-dersler', sectionPaths: ['/canli-ders'], label: 'Canlı Derslerim', short: 'Canlı Ders', Icon: RadioTower, tone: 'rose' },
  { to: '/denemeler', label: 'Denemeler', short: 'Deneme', Icon: Crosshair, tone: 'orange' },
  { to: '/odevler', label: 'Ödevler', short: 'Ödev', Icon: ClipboardCheck, tone: 'mint' },
  { to: '/kutuphane', label: 'Kütüphane', short: 'Kütüphane', Icon: BookOpenText, tone: 'indigo' },
  { to: '/kutuphane/notlar', label: 'Ders Kütüphanesi', short: 'Dersler', Icon: BookOpenText, tone: 'indigo' },
  { to: '/kutuphane/sorular', label: 'Soru Kütüphanesi', short: 'Testler', Icon: CircleHelp, tone: 'sky' },
  { to: '/tarih-atlasi', label: 'Tarih Atlası', Icon: BookOpenText, tone: 'indigo' },
  { to: '/osmanli-padisahlari', label: 'Osmanlı Padişahları', Icon: BookOpenText, tone: 'indigo' },
  { to: '/geometri-pilot', label: 'Geometri Pilotu', Icon: BookOpenText, tone: 'indigo' },
  { to: '/kimya-atlasi', label: 'Kimya Atlası', Icon: BookOpenText, tone: 'indigo' },
  { to: '/fizik-atlasi', label: 'Fizik Atlası', Icon: BookOpenText, tone: 'indigo' },
  { to: '/biyoloji-atlasi', label: 'Biyoloji Atlası', Icon: BookOpenText, tone: 'indigo' },
  { to: '/cografya-atlasi', label: 'Coğrafya Atlası', Icon: BookOpenText, tone: 'indigo' },
  { to: '/deneyim', label: 'Etkileşimli Deneyim', Icon: BookOpenText, tone: 'indigo' },
  { to: '/defterim', label: 'Defterim', short: 'Defterim', Icon: NotebookPen, tone: 'sage' },
  // Diller arama ve rota erişimi için bu kaynakta ayrı kalır; menü
  // sunumunda `navGroup` ile tek bir "Diller" açılır başlığında toplanır.
  // Bayrak yerine dile özgü kısa işaretler kullanılır: dil tek bir ülkeye
  // indirgenmez ve dört rota küçük ölçüde bile birbirinden ayrılır.
  { to: '/ingilizce', label: 'İngilizce', short: 'İngilizce', mark: 'Hi', tone: 'peach', navGroup: 'languages' },
  { to: '/almanca', label: 'Almanca', short: 'Almanca', mark: 'ß', tone: 'sun', navGroup: 'languages' },
  { to: '/fransizca', label: 'Fransızca', short: 'Fransızca', mark: 'é', tone: 'raspberry', navGroup: 'languages' },
  { to: '/ispanyolca', label: 'İspanyolca', short: 'İspanyolca', mark: 'ñ', tone: 'amber', navGroup: 'languages' },
  { to: '/sorular', label: 'Sorunlu Sorular', short: 'Sorular', Icon: CircleHelp, tone: 'raspberry' },
  { to: '/mesajlar', label: 'Mesajlar', short: 'Mesaj', Icon: MessageSquareText, tone: 'aqua' },
]

const STUDENT_CORE_PATHS = ['/anasayfa', '/gunluk-takip', '/analiz', '/sorular', '/defterim']
const studentCore = STUDENT_CORE_PATHS.map(to => ({
  ...ALL_STUDENT_NAV.find(item => item.to === to),
  primary: true,
  ...(to === '/analiz' ? { sectionPaths: ['/denemeler'] } : {}),
}))

// Tek modülün kapsamı açıldığında, mevcut çekirdek sırasını değiştirmeden
// gezinmeye ikincil öğe olarak eklenir. Denemeler Analiz altında kalır.
export const STUDENT_NAV = [
  ...studentCore,
  ...ALL_STUDENT_NAV.filter(item => !STUDENT_CORE_PATHS.includes(item.to) && item.to !== '/denemeler')
    .map(item => ({ ...item, primary: false })),
].filter(item => studentModuleEnabled(moduleForPath(item.to)))

export const TEACHER_NAV = [
  { to: '/topluluk', label: 'Topluluk moderasyonu', short: 'Topluluk', Icon: Users, tone: 'teal' },
  { to: '/ogretmen', label: 'Öğrencilerim', short: 'Öğrenci', Icon: Users, tone: 'teal', primary: true },
  { to: '/defterim', label: 'Defterim', short: 'Defterim', Icon: NotebookPen, tone: 'sage' },
  { to: '/odevler', label: 'Ödevler', short: 'Ödev', Icon: ClipboardCheck, tone: 'mint', primary: true },
  { to: '/sorular', label: 'Sorunlu Sorular', short: 'Sorular', Icon: CircleHelp, tone: 'raspberry', primary: true },
  { to: '/mesajlar', label: 'Mesajlar', short: 'Mesaj', Icon: MessageSquareText, tone: 'aqua', primary: true },
  // Öğretmenin dört primary öğesi zaten dolu; Canlı Dersler "Menü"
  // çekmecesine düşüyor. Sıradaki ders öğretmen panelinin en üstünde
  // katılım düğmesiyle birlikte durduğu için akış bozulmuyor.
  { to: '/ogretmen/canli-dersler', label: 'Canlı Dersler', short: 'Canlı Ders', Icon: RadioTower, tone: 'rose' },
  { to: '/kutuphane', label: 'Ders Kütüphanesi', short: 'Kütüphane', Icon: BookOpenText, tone: 'indigo' },
]

export const PARENT_NAV = [
  { to: '/veli', label: 'Veli Paneli', short: 'Panel', Icon: LayoutDashboard, tone: 'sage', primary: true },
]

const BY_ROLE = {
  student: STUDENT_NAV,
  teacher: TEACHER_NAV,
  parent: PARENT_NAV,
}

export function navForRole(role) {
  return BY_ROLE[role] ?? STUDENT_NAV
}

export function activeNavPath(items, pathname) {
  let best = { path: null, length: 0 }
  for (const { to, sectionPaths = [] } of items) {
    for (const path of [to, ...sectionPaths]) {
      if (path.length > best.length && (pathname === path || pathname.startsWith(`${path}/`))) {
        best = { path: to, length: path.length }
      }
    }
  }
  return best.path
}

/** Menüleri masaüstü sidebar ve mobil çekmecede aynı bölümlere ayırır. */
export function groupNavItems(items, role) {
  if (role === 'parent') return [{ label: 'Takip', items }]
  if (role === 'student') {
    const core = items.filter(item => STUDENT_CORE_PATHS.includes(item.to))
    const extra = items.filter(item => !STUDENT_CORE_PATHS.includes(item.to))
    return [{ label: 'Çalışma alanı', items: core }, ...(extra.length ? [{ label: 'Diğer araçlar', items: extra }] : [])]
  }

  const sections = role === 'teacher'
    ? [
        { label: 'Öğretmen alanı', paths: ['/ogretmen', '/odevler', '/sorular', '/mesajlar'] },
        { label: 'Ders araçları', paths: ['/ogretmen/canli-dersler', '/kutuphane', '/defterim', '/topluluk'] },
      ]
    : [
        { label: 'Öğrenme alanı', paths: ['/anasayfa', '/soru-coz', '/ai-koc', '/analiz', '/gunluk-takip'] },
        { label: 'Kaynaklar', paths: ['/canli-dersler', '/denemeler', '/odevler', '/kutuphane', '/defterim', '/ingilizce', '/almanca', '/fransizca', '/ispanyolca'] },
        { label: 'İletişim', paths: ['/sorular', '/mesajlar'] },
      ]

  const used = new Set()
  const grouped = sections.map((section) => {
    const sectionItems = section.paths
      .map((path) => items.find((item) => item.to === path))
      .filter((item) => {
        if (!item) return false
        used.add(item.to)
        return true
      })

    const compactItems = []
    sectionItems.forEach((item) => {
      if (item.navGroup !== 'languages') {
        compactItems.push(item)
        return
      }

      if (!compactItems.some((entry) => entry.id === 'languages')) {
        compactItems.push({
          id: 'languages',
          label: 'Diller',
          Icon: Languages,
          tone: 'indigo',
          children: sectionItems.filter((entry) => entry.navGroup === 'languages'),
        })
      }
    })

    return { label: section.label, items: compactItems }
  }).filter((section) => section.items.length)

  const remaining = items.filter((item) => !used.has(item.to))
  if (remaining.length) grouped.push({ label: 'Diğer', items: remaining })
  return grouped
}

/**
 * Rolün açılış sayfası — girişte, yetkisiz yönlendirmede ve logo
 * bağlantısında kullanılır. Dört ayrı yerde tekrarlanan üçlü koşul
 * yerine tek kaynak.
 */
export const HOME_PATHS = {
  student: '/anasayfa',
  teacher: '/ogretmen',
  parent: '/veli',
}

export function homePathForRole(role) {
  return HOME_PATHS[role] ?? HOME_PATHS.student
}

/**
 * Profil sayfası gezinme listesinde YOKTUR — sağ üstteki isim düğmesinden
 * açılır (bkz. components/ProfileMenu.jsx). Sekme çubuğu günlük işe,
 * profil hesaba aittir; ikisi karışmasın.
 */
export const PROFILE_PATH = '/profil'

/** Rolün insan okunur adı — rozet ve profil menüsünde kullanılır. */
export const ROLE_LABELS = {
  student: 'Öğrenci',
  teacher: 'Öğretmen',
  parent: 'Veli',
}

/** Rol rozetinin tonu — Badge bileşeninin `tone` değerleriyle aynı dil. */
export const ROLE_TONES = {
  student: 'brand',
  teacher: 'accent',
  parent: 'aqua',
}
