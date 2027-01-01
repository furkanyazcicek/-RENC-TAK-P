import { linkedQuestion } from './lib/communityQuestionLink'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { homePathForRole } from './lib/navigation'
import { isProductCapture } from './lib/productCapture'
import ModuleBoundary from './components/ModuleBoundary'
import { isLessonPreview } from './lib/liveLesson/preview'
const LandingPage = lazy(() => import('./pages/LandingPage'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const UpdatePassword = lazy(() => import('./pages/UpdatePassword'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const ParentDashboard = lazy(() => import('./pages/ParentDashboard'))
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'))
const StudentDetail = lazy(() => import('./pages/StudentDetail'))
const Home = lazy(() => import('./pages/Home'))
const Profile = lazy(() => import('./pages/Profile'))
const Analytics = lazy(() => import('./pages/Analytics'))
const DailyTracking = lazy(() => import('./pages/DailyTracking'))
const Homeworks = lazy(() => import('./pages/Homeworks'))
const MockExams = lazy(() => import('./pages/MockExams'))
const Questions = lazy(() => import('./pages/Questions'))
const Messages = lazy(() => import('./pages/Messages'))
const Library = lazy(() => import('./pages/Library'))
const LibraryGateway = lazy(() => import('./pages/LibraryGateway'))
const AICoach = lazy(() => import('./pages/AICoach'))
const AISolve = lazy(() => import('./pages/AISolve'))
const AISolveHistory = lazy(() => import('./pages/AISolveHistory'))
const LessonReader = lazy(() => import('./components/lessons/LessonReader'))

import { PageLoader } from './components/ui'
import { StudentTheme } from './components/ui/studentTheme'

const ReelsDrkocUygulamaTanitim = import.meta.env.DEV && lazy(() => import('./pages/ReelsDrkocUygulamaTanitim'))

/**
 * Canlı Ders Stüdyosu ayrı pakete alındı: tahta motoru, canlı bağlantı
 * katmanı ve materyal görüntüleyicisi ana uygulama paketine girmesin diye
 * yalnızca canlı ders adreslerine girildiğinde yükleniyor. Dersi hiç
 * kullanmayan öğrenci bu kodu indirmez.
 */
const TeacherLessons = lazy(() => import('./pages/liveLesson/TeacherLessons'))
const LessonForm = lazy(() => import('./pages/liveLesson/LessonForm'))
const StudentLessons = lazy(() => import('./pages/liveLesson/StudentLessons'))
const LessonLobby = lazy(() => import('./pages/liveLesson/LessonLobby'))
const LessonStudio = lazy(() => import('./pages/liveLesson/LessonStudio'))
const LessonSummaryPage = lazy(() => import('./pages/liveLesson/LessonSummaryPage'))
const TeacherInvitePage = lazy(() => import('./pages/liveLesson/TeacherInvitePage'))


/** Kişisel defter yalnız açıldığında yüklenir. */
const PrivateLessons = lazy(() => import('./pages/PrivateLessons'))
const Defterim = lazy(() => import('./pages/Defterim'))

/**
 * Soru bankaları binlerce paketli soru içerir. Bu ekranlar ana uygulama
 * kabuğuna katılırsa her PWA güncellemesinde öğrenci kullanmayacağı yaklaşık
 * 15 MB veriyi de yeniden indirmek zorunda kalır. Yalnız ilgili rota
 * açıldığında yüklenirler.
 */
const QuestionLibrary = lazy(() => import('./pages/QuestionLibrary'))
const TopicTestSolve = lazy(() => import('./pages/TopicTestSolve'))
const TopicTestResult = lazy(() => import('./pages/TopicTestResult'))

/** Öğretmenlerin örnek öğrenci verileriyle inceleyebildiği ürün deneyimi. */
const ExperienceRoutes = lazy(() => import('./pages/experience/ExperienceRoutes'))
const CommunityLivePage = lazy(() => import('./pages/community/CommunityLivePage'))
const CommunityDesignPreview = import.meta.env.DEV ? lazy(() => import('./pages/community/CommunityDesignPreview')) : null


/** Route geçişlerinde gösterilen tam sayfa yükleyici (tasarım sisteminden). */
function FullPageLoader() {
  return <PageLoader />
}

function ProtectedRoute({ children, allow, questionLinks = false }) {
  const { session, role, loading } = useAuth()
  // Geliştirici önizlemeleri (yalnız `npm run dev`) rota korumasını atlar;
  // üretim paketinde her ikisi de sabit `false` olur.
  const preview = isProductCapture() || isLessonPreview()
  const [params] = useSearchParams()
  if (!preview) {
    if (loading) return <FullPageLoader />
    if (!session && questionLinks && linkedQuestion(params)) return <Login stayOnPage />
    if (!session) return <Navigate to="/login" replace />
    if (allow && !(Array.isArray(allow) ? allow.includes(role) : role === allow)) {
      return <Navigate to={homePathForRole(role)} replace />
    }
  }
  return <StudentTheme.Provider value={role === 'student'}>{children}</StudentTheme.Provider>
}

// Eski paylaşılmış bağlantılar not/test içeriğini kaybetmeden yeni, ayrışmış
// adreslerine taşınır. Bu yalnızca geçiş uyumluluğudur; yeni bağlantılar
// doğrudan `/kutuphane/*` altında üretilir.
function LegacyNoteRedirect() {
  const { lessonId } = useParams()
  return <Navigate to={`/kutuphane/notlar/ders/${lessonId}`} replace />
}

function LegacyTestRedirect() {
  const { topicSlug, testId } = useParams()
  return <Navigate to={`/kutuphane/sorular/test/${topicSlug}/${testId}`} replace />
}

function StudentHome() {
  const [params] = useSearchParams()
  return params.get('gorunum') === 'calisma' ? <Home /> : <CommunityLivePage />
}

export default function App() {
  const { session, role, loading } = useAuth()

  return (
    <ModuleBoundary><Suspense fallback={<FullPageLoader />}><Routes>
      <Route path="/defterim/:defterId?" element={<ProtectedRoute allow={['student', 'teacher']}><Suspense fallback={<FullPageLoader />}><Defterim /></Suspense></ProtectedRoute>} />
      {import.meta.env.DEV && <Route path="/defterim-onizleme/:defterId?" element={<Suspense fallback={<FullPageLoader />}><Defterim preview /></Suspense>} />}
      {import.meta.env.DEV && <Route path="/topluluk-onizleme" element={<CommunityDesignPreview />} />}
      <Route path="/topluluk" element={<ProtectedRoute allow={['student','teacher']}><CommunityLivePage /></ProtectedRoute>} />
      <Route
        path="/"
        element={
          loading ? (
            <FullPageLoader />
          ) : session ? (
            <Navigate to={homePathForRole(role)} replace />
          ) : (
            <LandingPage />
          )
        }
      />
      <Route
        path="/login"
        element={
          loading ? (
            <FullPageLoader />
          ) : session ? (
            <Navigate to={homePathForRole(role)} replace />
          ) : (
            <Login />
          )
        }
      />
      <Route
        path="/deneyim/*"
        element={<Suspense fallback={<FullPageLoader />}><ExperienceRoutes /></Suspense>}
      />
      
      {/* YENİ EKLENEN SAYFALAR BAŞLANGIÇ */}
      <Route
        path="/register"
        element={
          loading ? (
            <FullPageLoader />
          ) : session ? (
            <Navigate to={homePathForRole(role)} replace />
          ) : (
            <Register />
          )
        }
      />
      
      <Route path="/update-password" element={<UpdatePassword />} />

      {/* Gizlilik politikası HERKESE AÇIK olmalı — giriş arkasına
          koyulamaz. Google Play ve App Store inceleme ekipleri bu adrese
          hesapsız bakıyor ve erişemezlerse başvuru reddediliyor. */}
      <Route path="/gizlilik" element={<PrivacyPolicy />} />
      {ReelsDrkocUygulamaTanitim && (
        <Route
          path="/sosyal/reels/drkoc-uygulama-tanitimi"
          element={<Suspense fallback={<FullPageLoader />}><ReelsDrkocUygulamaTanitim /></Suspense>}
        />
      )}
      <Route
        path="/veli"
        element={
          <ProtectedRoute allow="parent">
            <ParentDashboard />
          </ProtectedRoute>
        }
      />
      {/* YENİ EKLENEN SAYFALAR BİTİŞ */}

      {/* Eski "Genel Durum" sayfası kaldırıldı — eski bağlantı/yer imleri
          artık Anasayfa'ya yönlendirilir. */}
      <Route path="/ogrenci" element={<Navigate to="/anasayfa" replace />} />

      {/* Profil — sekme listesinde değil, sağ üstteki isim düğmesinde.
          Her rol kendi profilini görebilir. */}
      <Route
        path="/profil"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ogretmen"
        element={
          <ProtectedRoute allow="teacher">
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ogretmen/ogrenci/:studentId"
        element={
          <ProtectedRoute allow="teacher">
            <StudentDetail />
          </ProtectedRoute>
        }
      />

      {/* ---------------- CANLI DERS STÜDYOSU ----------------
          Öğretmen ve öğrenci yetkileri ayrı: planlama ekranları yalnız
          öğretmene açık, ders odası ve özeti iki tarafa da. Odanın içine
          kimin gireceğini son olarak Supabase RLS belirler; buradaki rol
          koruması yalnızca yanlış ekranı açmayı engeller. */}
      <Route
        path="/ogretmen/canli-dersler"
        element={
          <ProtectedRoute allow="teacher">
            <Suspense fallback={<FullPageLoader />}><TeacherLessons /></Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/ogretmen/canli-dersler/yeni"
        element={
          <ProtectedRoute allow="teacher">
            <Suspense fallback={<FullPageLoader />}><LessonForm /></Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/ogretmen/canli-dersler/:sessionId/duzenle"
        element={
          <ProtectedRoute allow="teacher">
            <Suspense fallback={<FullPageLoader />}><LessonForm /></Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/canli-dersler"
        element={
          <ProtectedRoute allow="student">
            <Suspense fallback={<FullPageLoader />}><StudentLessons /></Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/ders-gecmisi"
        element={<ProtectedRoute allow="student"><Suspense fallback={<FullPageLoader />}><StudentLessons archiveOnly /></Suspense></ProtectedRoute>}
      />
      <Route
        path="/ders-gecmisi/:sessionId"
        element={<ProtectedRoute allow="student"><Suspense fallback={<FullPageLoader />}><LessonSummaryPage archiveOnly /></Suspense></ProtectedRoute>}
      />
      <Route
        path="/canli-ders/:sessionId"
        element={
          <ProtectedRoute allow={['student', 'teacher']}>
            <Suspense fallback={<FullPageLoader />}><LessonLobby /></Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/canli-ders/:sessionId/studyo"
        element={
          <ProtectedRoute allow={['student', 'teacher']}>
            <Suspense fallback={<FullPageLoader />}><LessonStudio /></Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/canli-ders/:sessionId/ozet"
        element={
          <ProtectedRoute allow={['student', 'teacher']}>
            <Suspense fallback={<FullPageLoader />}><LessonSummaryPage /></Suspense>
          </ProtectedRoute>
        }
      />
      {/* Davet ekranı giriş yapılmadan da AÇILIR: öğrenci bağlantıyı
          görebilmeli, girişe yönlendirmeyi sayfanın kendisi yapar. */}
      <Route
        path="/davet/ogretmen/:token"
        element={<Suspense fallback={<FullPageLoader />}><TeacherInvitePage /></Suspense>}
      />

      {/* Sadece öğrenciye özel sekmeler */}
      <Route
        path="/anasayfa"
        element={
          <ProtectedRoute allow="student" questionLinks>
            <StudentHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analiz"
        element={
          <ProtectedRoute allow="student">
            <Analytics key="analysis" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analiz/denemeler"
        element={
          <ProtectedRoute allow="student">
            <Analytics key="exam-analysis" initialTab="exams" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gunluk-takip/denemeler"
        element={
          <ProtectedRoute allow="student">
            <MockExams />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gunluk-takip"
        element={
          <ProtectedRoute allow="student">
            <DailyTracking />
          </ProtectedRoute>
        }
      />
      <Route path="/denemeler" element={<Navigate to="/analiz/denemeler" replace />} />
      <Route path="/ozel-ders" element={<ProtectedRoute allow="student"><PrivateLessons /></ProtectedRoute>} />
      {/* AI Koç — ilk sürümde yalnızca öğrenci deneyimi (sunucu tarafında da
          `role !== 'student'` reddedilir, bkz. api/_lib/auth.js) */}
      <Route
        path="/ai-koc"
        element={
          <ProtectedRoute allow="student">
            <AICoach />
          </ProtectedRoute>
        }
      />
      {/* AI Soru Çözüm Merkezi — AI Koç gibi yalnızca öğrenci deneyimi.
          Sunucu tarafında da `role !== 'student'` reddedilir
          (bkz. api/_lib/auth.js). */}
      <Route
        path="/soru-coz"
        element={
          <ProtectedRoute allow="student">
            <AISolve />
          </ProtectedRoute>
        }
      />
      <Route
        path="/soru-coz/gecmis"
        element={
          <ProtectedRoute allow="student">
            <AISolveHistory />
          </ProtectedRoute>
        }
      />

      {/* Her iki rolün de erişebildiği yeni sekmeler */}
      <Route
        path="/odevler"
        element={
          <ProtectedRoute>
            <Homeworks />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sorular"
        element={
          <ProtectedRoute allow="teacher">
            <Questions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mesajlar"
        element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kutuphane"
        element={
          <ProtectedRoute>
            <LibraryGateway />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kutuphane/notlar"
        element={<ProtectedRoute><Library /></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/notlar/:examType"
        element={<ProtectedRoute><Library /></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/notlar/:examType/:subjectSlug"
        element={<ProtectedRoute><Library /></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/notlar/:examType/:subjectSlug/:topicSlug"
        element={<ProtectedRoute><Library /></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/sorular"
        element={<ProtectedRoute><Suspense fallback={<FullPageLoader />}><QuestionLibrary /></Suspense></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/sorular/:examType"
        element={<ProtectedRoute><Suspense fallback={<FullPageLoader />}><QuestionLibrary /></Suspense></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/sorular/:examType/:subjectSlug"
        element={<ProtectedRoute><Suspense fallback={<FullPageLoader />}><QuestionLibrary /></Suspense></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/sorular/:examType/:subjectSlug/:topicSlug"
        element={<ProtectedRoute><Suspense fallback={<FullPageLoader />}><QuestionLibrary /></Suspense></ProtectedRoute>}
      />
      <Route
        path="/kutuphane/notlar/ders/:lessonId"
        element={
          <ProtectedRoute allow={['student', 'teacher']}>
            <LessonReader />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kutuphane/sorular/test/:topicSlug/:testId"
        element={
          <ProtectedRoute allow={['student', 'teacher']}>
            <Suspense fallback={<FullPageLoader />}><TopicTestSolve /></Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/kutuphane/sorular/test/:topicSlug/:testId/result"
        element={
          <ProtectedRoute allow={['student', 'teacher']}>
            <Suspense fallback={<FullPageLoader />}><TopicTestResult /></Suspense>
          </ProtectedRoute>
        }
      />
      {/* Eski yer imleri kütüphane seçimine düşer; eski not/test içerikleri
          yeni ayrılmış rotalara taşındı. */}
      <Route path="/notlar" element={<Navigate to="/kutuphane/notlar" replace />} />
      <Route path="/notlar/ders/:lessonId" element={<LegacyNoteRedirect />} />
      <Route path="/notlar/test/:topicSlug/:testId" element={<LegacyTestRedirect />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></Suspense></ModuleBoundary>
  )
}
