import { Link, useSearchParams } from 'react-router-dom'
import { useContext, useEffect, useState } from 'react'
import { StudentColorMode } from '../components/ui/studentTheme'
import { ChevronDown } from 'lucide-react'
import { Award, Bell, BellOff, BellRing, HomeIcons, LogOut } from '../components/ui/ArtIcon.js'

import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import useAcademicActivity from '../hooks/useAcademicActivity'
import { academicStatusMessage } from '../lib/learning/academicActivity/client'
import { buildAnalyticsCaptureData, isProductCapture } from '../lib/productCapture'
import { buildStudyAchievements } from '../lib/studyAchievements'
import { communityRpc } from '../lib/communityClient'
import { communityBadges } from '../lib/communityBadges'
import StudyBadgeCollection, { BadgeDetails } from '../components/study/StudyBadgeCollection'
import {
  getPushStatus,
  isPushSupported,
  subscribeToPush,
  unsubscribeFromPush,
} from '../lib/push'
import { hasPrivateLessonAccess } from '../lib/productScope'
import { hasStudentLessonHistory } from '../lib/liveLesson/api'
import { readStudentStudyRecords } from '../lib/studentStudyRecords'
import { ROLE_LABELS, ROLE_TONES } from '../lib/navigation'
import { formatMinutes } from '../lib/insights'
import {
  defaultExamYear,
  gradeLabel,
  MIGRATION_HINT,
  resolveExamCountdown,
} from '../lib/examProfile'
import ExamProfileFields from '../components/ExamProfileFields'
import StudentParentLinkPanel from '../components/parent/StudentParentLinkPanel'
import { AppShell, Alert, Badge, Button, Field, Input, useToast } from '../components/ui'
import { CountdownRing, DashboardHero } from '../components/dashboard'

function SettingsIcon({ name, className, size = 20 }) {
  return (
    <img
      src={`/images/interface/account-settings/${name}.webp`}
      width={size}
      height={size}
      className={className}
      alt=""
      draggable={false}
    />
  )
}

function EmailIcon({ className }) {
  return <SettingsIcon name="email" className={className} />
}

function PasswordIcon({ className }) {
  return <SettingsIcon name="password" className={className} />
}

function ContributionBadges() {
  const [badges, setBadges] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    async function load() {
      const status = await communityRpc('community_pilot_status')
      if (!current || status?.status !== 'active' || !status.readEnabled) return []
      const stats = await communityRpc('community_own_summary')
      return communityBadges(stats, stats.earnedPoints)
    }
    load().then(items => { if (current) setBadges(items) })
      .catch(() => { if (current) setBadges(false) })
    return () => { current = false }
  }, [attempt])
  if (badges === null) return <p role="status">Katkı rozetleri yükleniyor…</p>
  if (badges === false) return <Button variant="secondary" onClick={() => { setBadges(null); setAttempt(n => n + 1) }}>Katkı rozetlerini yeniden yükle</Button>
  if (!badges.length) return null
  return <section>
    <h3 className="mb-2 text-sm font-semibold">Katkı rozetlerim</h3>
    <ul>{badges.map(badge => <BadgeDetails key={badge.id} id={badge.id} title={badge.name} earned={badge.earned} description={badge.requirement}>
      <p className="text-xs text-ink/70">{badge.progress}</p>
    </BadgeDetails>)}</ul>
  </section>
}

function NightModeSetting() {
  const [dark, toggleTheme] = useContext(StudentColorMode)
  return <button type="button" role="switch" aria-checked={dark} onClick={toggleTheme}
    className="focus-ring flex min-h-16 w-full items-center gap-3 border-b border-line px-4 py-2 text-left">
    <HomeIcons.Moon size={44} aria-hidden="true" />
    <strong className="flex-1 text-sm font-semibold text-ink">Gece modu</strong>
    <span aria-hidden="true" className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 ${dark ? 'bg-brand-500' : 'bg-ink/50'}`}>
      <span className={`h-5 w-5 rounded-full bg-white motion-safe:transition-transform ${dark ? 'translate-x-5' : ''}`} />
    </span>
  </button>
}

function SettingsRow({ title, icon, children, onToggle, open }) {
  return <details open={open} onToggle={onToggle} className="group border-b border-line last:border-b-0">
    <summary className="focus-ring flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-2 marker:hidden [&::-webkit-details-marker]:hidden">
      {icon === 'award' ? <Award size={44} aria-hidden="true" /> : <SettingsIcon name={icon} size={44} className="h-11 w-11 shrink-0 object-contain" />}
      <strong className="min-w-0 flex-1 text-sm font-semibold text-ink">{title}</strong>
      <ChevronDown size={19} className="shrink-0 text-ink/55 transition-transform group-open:rotate-180" aria-hidden="true" />
    </summary>
    <div className="space-y-4 px-4 pb-5 pt-1">
      {children}
    </div>
  </details>
}

/**
 * Profil — hesaba ait her şey tek sayfada.
 *
 * Gezinme çubuğunda YER ALMAZ; sağ üstteki isim düğmesinden açılır
 * (bkz. components/ProfileMenu.jsx). Sekmeler günlük işe aittir — ad,
 * şifre ve bildirim ayarı günde bir kez bile açılmaz, orada yer kaplamasın.
 *
 * Rolden bağımsız çalışır; yalnızca "Hesap özeti" bölümü öğrenciye özeldir
 * (öğretmen/velinin kendi çalışma kaydı yoktur).
 */
export default function Profile() {
  const { user, profile, role, refreshProfile, signOut } = useAuth()
  const toast = useToast()
  const academic = useAcademicActivity()

  const [fullName, setFullName] = useState('')
  const [savingName, setSavingName] = useState(false)

  const [password, setPassword] = useState('')
  const [passwordAgain, setPasswordAgain] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const [pushStatus, setPushStatus] = useState({
    supported: isPushSupported(),
    permission: 'default',
    subscribed: false,
  })
  const [pushBusy, setPushBusy] = useState(false)

  const [stats, setStats] = useState(null)
  const [statsRefresh, setStatsRefresh] = useState(0)

  const [exam, setExam] = useState({})
  const [savingExam, setSavingExam] = useState(false)
  const [examError, setExamError] = useState('')

  const [params] = useSearchParams()
  const [showBadges, setShowBadges] = useState(() => params.get('bolum') === 'rozetler')
  const isStudent = role === 'student'
  const [privateLessonAccount, setPrivateLessonAccount] = useState(null)
  const [lessonArchiveAccount, setLessonArchiveAccount] = useState(null)
  useEffect(() => {
    if (!isStudent || !user?.id || isProductCapture()) return
    let current = true
    supabase.rpc('student_teacher_list').then(({ data, error }) => {
      if (current) setPrivateLessonAccount(!error && hasPrivateLessonAccess(data) ? user.id : null)
    }).catch(() => { if (current) setPrivateLessonAccount(null) })
    hasStudentLessonHistory(user.id).then((hasHistory) => {
      if (current) setLessonArchiveAccount(hasHistory ? user.id : null)
    }).catch(() => { if (current) setLessonArchiveAccount(null) })
    return () => { current = false }
  }, [isStudent, user?.id])

  useEffect(() => {
    setFullName(profile?.full_name ?? '')
  }, [profile?.full_name])

  // Sınav alanları profil yüklendiğinde forma kopyalanır. `exam_date`
  // <input type="date"> için 'YYYY-MM-DD' olmalı; Supabase zaten bu
  // biçimde döndürür ama null gelebilir.
  useEffect(() => {
    setExam({
      grade: profile?.grade ?? null,
      target_exam: profile?.target_exam ?? '',
      is_exam_year: profile?.is_exam_year ?? null,
      exam_year: profile?.exam_year ?? null,
      exam_date: profile?.exam_date ?? '',
    })
  }, [
    profile?.grade,
    profile?.target_exam,
    profile?.is_exam_year,
    profile?.exam_year,
    profile?.exam_date,
  ])

  useEffect(() => {
    getPushStatus().then(setPushStatus).catch(() => {})
  }, [])

  const studentId = user?.id
  useEffect(() => {
    if (!studentId || !isStudent) return
    const controller = new AbortController()
    const { signal } = controller
    setStats(null)
    async function loadStats() {
      try {
        const data = isProductCapture() ? buildAnalyticsCaptureData() : await readStudentStudyRecords(studentId, signal)
        if (signal.aborted) return
        setStats({
          studentId,
          logCount: data.dailyLogs.length,
          minutes: data.dailyLogs.reduce((sum, log) => sum + (log.duration_minutes || 0), 0),
          examCount: data.mockExams.length + data.branchExams.length,
          achievements: buildStudyAchievements(data),
        })
      } catch {
        if (!signal.aborted) setStats({ studentId, error: true })
      }
    }
    loadStats()
    return () => controller.abort()
  }, [studentId, isStudent, statsRefresh])
  const ownStats = stats?.studentId === studentId ? stats : null

  /* ---- İşlemler ---- */

  async function handleSaveName(e) {
    e.preventDefault()
    const trimmed = fullName.trim()
    if (!trimmed) {
      toast.error('Ad soyad boş bırakılamaz')
      return
    }
    setSavingName(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: trimmed })
      .eq('id', user.id)
    setSavingName(false)

    if (error) {
      toast.error('Ad soyad güncellenemedi', { description: error.message })
      return
    }
    await refreshProfile()
    toast.success('Ad soyad güncellendi')
  }

  async function handleSaveExam(e) {
    e.preventDefault()
    setExamError('')
    setSavingExam(true)

    const noExam = exam.target_exam === 'YOK'
    const payload = {
      grade: exam.grade || null,
      target_exam: exam.target_exam || null,
      is_exam_year: exam.is_exam_year,
      exam_year: noExam
        ? null
        : (exam.exam_year ??
          defaultExamYear(exam.grade, exam.target_exam, exam.is_exam_year)),
      exam_date: noExam ? null : exam.exam_date || null,
    }

    const response = await academic.perform('profile_goal', payload)
    setSavingExam(false)

    if (response.status !== 'saved') {
      setExamError(response.status === 'unavailable' ? MIGRATION_HINT : academicStatusMessage(response.status))
      return
    }
    await refreshProfile()
    toast.success('Sınav bilgin güncellendi')
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    setPasswordError('')

    if (password.length < 6) {
      setPasswordError('Şifre en az 6 karakter olmalı.')
      return
    }
    if (password !== passwordAgain) {
      setPasswordError('İki şifre birbirinden farklı.')
      return
    }

    setSavingPassword(true)
    const { error } = await supabase.auth.updateUser({ password })
    setSavingPassword(false)

    if (error) {
      setPasswordError('Şifre güncellenemedi: ' + error.message)
      return
    }
    setPassword('')
    setPasswordAgain('')
    toast.success('Şifren güncellendi')
  }

  async function handleTogglePush() {
    setPushBusy(true)
    try {
      if (pushStatus.subscribed) {
        await unsubscribeFromPush()
        toast.success('Bildirimler kapatıldı', {
          description: 'Tarayıcı iznini tamamen kaldırmak için site ayarlarını kullanabilirsin.',
        })
      } else {
        await subscribeToPush(user.id)
        toast.success('Bildirimler açıldı')
      }
      setPushStatus(await getPushStatus())
    } catch (err) {
      toast.error('Bildirim ayarı değiştirilemedi', { description: err.message })
    } finally {
      setPushBusy(false)
    }
  }

  const countdown = resolveExamCountdown(profile)

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null

  const avatarInitials =
    profile?.full_name
      ?.split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toLocaleUpperCase('tr-TR') || '?'

  return (
    <AppShell title="Profilim" width="narrow" showPageIntro={false}>
      <DashboardHero
        asPageHeader
        eyebrow="Profil"
        title={profile?.full_name || 'Profilim'}
        subtitle={user?.email}
        avatar={avatarInitials}
        badge={{ label: ROLE_LABELS[role] ?? 'Öğrenci', tone: 'glass' }}
        highlights={memberSince ? [{ label: 'Üyelik', value: memberSince }] : []}
      />

      {/* ---------- HESAP ÖZETİ (yalnızca öğrenci) ---------- */}
      {isStudent && ownStats && !ownStats.error && (
        <dl className="study-account-summary" aria-label="Çalışma özeti">
          <div><dt>Toplam süre</dt><dd>{formatMinutes(ownStats.minutes)}</dd></div>
          <div><dt>Günlük kayıt</dt><dd>{ownStats.logCount}</dd></div>
          <div><dt>Deneme</dt><dd>{ownStats.examCount}</dd></div>
        </dl>
      )}

      <h2 className="font-display text-lg font-bold text-ink">Hesap ayarları</h2>
      <section className="overflow-hidden rounded-card border border-line bg-surface" aria-label="Hesap ayarları">
      <SettingsRow title="Hesap bilgileri" icon="identity">
        <form className="flex flex-col gap-4" onSubmit={handleSaveName}>
          <Field label="Ad Soyad" required>
            {({ id }) => (
              <Input
                id={id}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ad Soyad"
                autoComplete="name"
                maxLength={80}
              />
            )}
          </Field>

          <Field label="E-posta">
            {({ id }) => (
              <Input id={id} value={user?.email ?? ''} icon={EmailIcon} readOnly disabled />
            )}
          </Field>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-ink/60">Rol:</span>
              <Badge tone={ROLE_TONES[role] ?? 'brand'} size="sm" dot>
                {ROLE_LABELS[role] ?? 'Öğrenci'}
              </Badge>
            </div>
            {memberSince && (
              <span className="text-xs text-ink/55">Üyelik başlangıcı: {memberSince}</span>
            )}
          </div>

          <div>
            <Button
              type="submit"
              loading={savingName}
              disabled={savingName || fullName.trim() === (profile?.full_name ?? '')}
            >
              Değişiklikleri kaydet
            </Button>
          </div>
        </form>

        <form className="flex flex-col gap-4 border-t border-line pt-4" aria-labelledby="account-password-title" onSubmit={handleChangePassword}>
          <h3 id="account-password-title" className="text-sm font-semibold text-ink">Şifre değiştir</h3>
          {passwordError && <Alert tone="danger">{passwordError}</Alert>}

          <Field label="Yeni Şifre" hint="En az 6 karakter" required>
            {({ id }) => (
              <Input
                id={id}
                type="password"
                icon={PasswordIcon}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            )}
          </Field>

          <Field label="Yeni Şifre (tekrar)" required>
            {({ id }) => (
              <Input
                id={id}
                type="password"
                icon={PasswordIcon}
                autoComplete="new-password"
                value={passwordAgain}
                onChange={(e) => setPasswordAgain(e.target.value)}
                placeholder="••••••"
              />
            )}
          </Field>

          <div>
            <Button
              type="submit"
              loading={savingPassword}
              disabled={savingPassword || !password || !passwordAgain}
            >
              Şifreyi güncelle
            </Button>
          </div>
        </form>
      </SettingsRow>

      {/* ---------- SINAV BİLGİLERİ (yalnızca öğrenci) ---------- */}
      {isStudent && (
        <SettingsRow title="Sınav bilgilerin" icon="exam">
          <form className="flex flex-col gap-4" onSubmit={handleSaveExam}>
            {examError && <Alert tone="danger">{examError}</Alert>}

            {countdown && (
              <div className="flex flex-wrap items-center gap-5 rounded-card border border-line bg-surface-muted p-4">
                <CountdownRing countdown={countdown} size={124} stroke={10} compact />
                <p className="min-w-0 flex-1 text-sm font-semibold text-ink">
                  {gradeLabel(profile?.grade) ?? 'Sınıf belirtilmedi'}
                  {profile?.is_exam_year === false ? ' · ara sınıf' : ''}
                  {profile?.is_exam_year === true ? ' · sınav senesi' : ''}
                </p>
              </div>
            )}

            <ExamProfileFields value={exam} onChange={setExam} showExamDate />

            <div>
              <Button type="submit" loading={savingExam} disabled={savingExam}>
                Sınav bilgisini kaydet
              </Button>
            </div>
          </form>
        </SettingsRow>
      )}

      {isStudent && <NightModeSetting />}

      {isStudent && <SettingsRow title="Rozetlerim" icon="award" open={showBadges} onToggle={event => setShowBadges(event.currentTarget.open)}>
        {showBadges && <>
          <h3 className="text-sm font-semibold">Çalışma rozetlerim</h3>
          {!ownStats ? <p role="status">Rozetlerin hazırlanıyor…</p> : ownStats.error ? (
            <div className="space-y-3"><Alert tone="warning">Çalışma rozetlerin yüklenemedi.</Alert><Button variant="secondary" onClick={() => setStatsRefresh(value => value + 1)}>Yeniden dene</Button></div>
          ) : <StudyBadgeCollection key={studentId} stats={ownStats.achievements} />}
          <ContributionBadges key={studentId} />
        </>}
      </SettingsRow>}

      {isStudent && (
        <SettingsRow title="Topluluk" icon="community">
          <Button as={Link} to="/topluluk" variant="secondary">Topluluğu aç</Button>
        </SettingsRow>
      )}
      {isStudent && (
        <SettingsRow title="Veli doğrula" icon="parent">
          <StudentParentLinkPanel />
        </SettingsRow>
      )}
      {isStudent && privateLessonAccount !== user?.id && lessonArchiveAccount === user?.id && (
        <SettingsRow title="Geçmiş dersler" icon="archive">
          <Button as={Link} to="/ders-gecmisi" variant="secondary">Ders geçmişimi aç</Button>
        </SettingsRow>
      )}

      {/* ---------- BİLDİRİMLER ---------- */}
      <SettingsRow title="Bildirimler" icon="notifications">
        {!pushStatus.supported ? (
          <Alert tone="info">Bu tarayıcı push bildirimlerini desteklemiyor.</Alert>
        ) : pushStatus.permission === 'denied' ? (
          <Alert tone="warning">
            Bildirimler tarayıcı ayarlarından engellenmiş. Açmak için adres çubuğundaki kilit
            simgesinden bu siteye bildirim izni ver.
          </Alert>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={
                  pushStatus.subscribed
                    ? 'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-success-500/10 text-success-600'
                    : 'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600'
                }
              >
                {pushStatus.subscribed ? (
                  <BellRing className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                ) : (
                  <Bell className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                )}
              </span>
              <p className="text-sm font-semibold text-ink">
                {pushStatus.subscribed ? 'Bildirimler açık' : 'Bildirimler kapalı'}
              </p>
            </div>
            <Button
              variant={pushStatus.subscribed ? 'secondary' : 'primary'}
              icon={pushStatus.subscribed ? BellOff : Bell}
              loading={pushBusy}
              onClick={handleTogglePush}
            >
              {pushStatus.subscribed ? 'Bildirimleri kapat' : 'Bildirimleri aç'}
            </Button>
          </div>
        )}
      </SettingsRow>

      {/* ---------- OTURUM ---------- */}
      <SettingsRow title="Oturum" icon="session">
        <Button variant="danger" icon={LogOut} onClick={signOut}>
          Çıkış yap
        </Button>
      </SettingsRow>
      </section>
    </AppShell>
  )
}
